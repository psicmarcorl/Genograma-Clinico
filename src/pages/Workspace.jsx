import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus } from 'lucide-react';
import { api } from '@/api/client';
import { useGenogramStore } from '@/hooks/useGenogramStore';
import { useAuth } from '@/lib/AuthContext';
import EliminarCuentaDialog from '@/components/genogram/EliminarCuentaDialog';
import AjustesDialog from '@/components/genogram/AjustesDialog';
import AsistenteIA from '@/components/genogram/AsistenteIA';
import { useAjustesIA } from '@/hooks/useAjustesIA';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import TopBar from '@/components/genogram/TopBar';
import MobileHeader from '@/components/genogram/MobileHeader';
import Sidebar from '@/components/genogram/Sidebar';
import Canvas from '@/components/genogram/Canvas';
import Toolbar from '@/components/genogram/Toolbar';
import PersonCard from '@/components/genogram/PersonCard';
import AddSheet from '@/components/genogram/AddSheet';
import AddFab from '@/components/genogram/AddFab';
import CondicionDialog from '@/components/genogram/CondicionDialog';
import ColorsPanel from '@/components/genogram/ColorsPanel';
import LegendSheet from '@/components/genogram/LegendSheet';
import ExportDialog from '@/components/genogram/ExportDialog';
import NewGenogramDialog from '@/components/genogram/NewGenogramDialog';
import LineEditorDialog from '@/components/genogram/LineEditorDialog';
import DeletePersonDialog from '@/components/genogram/DeletePersonDialog';
import VinculoDialog from '@/components/genogram/VinculoDialog';
import EmptyState from '@/components/genogram/EmptyState';
import PrintArea from '@/components/genogram/PrintArea';
import FreeModeBar from '@/components/genogram/FreeModeBar';
import AcomodarDialog from '@/components/genogram/AcomodarDialog';
import { ACCIONES_ESCRITORIO, BotonRelacion } from '@/components/genogram/RelationButtons';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { paletaDe } from '@/lib/genogram/export';
import { nombreCorto } from '@/lib/genogram/labels';
import { buscarHueco } from '@/lib/genogram/drag';

export default function Workspace() {
  const store = useGenogramStore();
  const { user, logout } = useAuth();
  const ajustesIA = useAjustesIA();
  const esMovil = !useIsDesktop();
  const pantallaAncha = useMediaQuery('(min-width: 1024px)');

  const [herramienta, setHerramienta] = useState('seleccionar');
  const [seleccionId, setSeleccionId] = useState(null);
  const [vinculoPrimero, setVinculoPrimero] = useState(null);
  const [menuMovil, setMenuMovil] = useState(false);
  const [hojaAgregar, setHojaAgregar] = useState(false);
  const [fichaAbierta, setFichaAbierta] = useState(false);
  const [nuevoAbierto, setNuevoAbierto] = useState(false);
  const [exportAbierto, setExportAbierto] = useState(false);
  const [lineaEditar, setLineaEditar] = useState(null);
  const [lineaAbierta, setLineaAbierta] = useState(false);
  const [vinculoPar, setVinculoPar] = useState(null);
  const [borrarPersona, setBorrarPersona] = useState(null);
  const [borrarGenograma, setBorrarGenograma] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [imprimiendo, setImprimiendo] = useState(false);
  const [condicionId, setCondicionId] = useState(null);
  const [borrarCuenta, setBorrarCuenta] = useState(false);
  const [ajustesAbierto, setAjustesAbierto] = useState(false);
  const [iaAbierto, setIaAbierto] = useState(false);
  const [imanCuadricula, setImanCuadricula] = useState(false);
  const [acomodarAbierto, setAcomodarAbierto] = useState(false);
  const vistaCentroRef = useRef(null);

  const { activo, personas, relaciones, pos, cargando } = store;
  const paleta = paletaDe(activo);
  const seleccionada = personas.find((p) => String(p.id) === String(seleccionId)) || null;

  // Al guardarse una persona nueva, su identificador temporal se sustituye por el real:
  // la selección y los diálogos siguen apuntando a la misma persona.
  useEffect(() => {
    const mapa = store.mapaIds || {};
    if (!Object.keys(mapa).length) return;
    const remapear = (id) => (id && mapa[id] ? mapa[id] : id);
    setSeleccionId((id) => remapear(id));
    setVinculoPrimero((id) => remapear(id));
    setBorrarPersona((persona) => (persona ? { ...persona, id: remapear(persona.id) } : persona));
    setLineaEditar((rel) =>
      rel ? { ...rel, id: remapear(rel.id), persona_a: remapear(rel.persona_a), persona_b: remapear(rel.persona_b) } : rel,
    );
  }, [store.mapaIds]);

  useEffect(() => {
    if (!imprimiendo) return undefined;
    const temporizador = setTimeout(() => window.print(), 120);
    const despues = () => setImprimiendo(false);
    window.addEventListener('afterprint', despues);
    return () => {
      clearTimeout(temporizador);
      window.removeEventListener('afterprint', despues);
    };
  }, [imprimiendo]);

  const parejaDe = (id) =>
    relaciones.find(
      (r) =>
        r.tipo === 'pareja' &&
        (String(r.persona_a) === String(id) || String(r.persona_b) === String(id)),
    );

  const seleccionarPersona = (id) => {
    setSeleccionId(id);
    setVinculoPrimero(null);
    if (herramienta === 'condicion') {
      setCondicionId(id);
      setHerramienta('seleccionar');
      return;
    }
    if (esMovil) setHojaAgregar(true);
  };

  const limpiarSeleccion = () => {
    setSeleccionId(null);
    setVinculoPrimero(null);
    setHojaAgregar(false);
  };

  const avisarLibre = () =>
    toast({ description: 'Modo Libre activado: ahora puedes mover a cada persona', duration: 3200 });

  // Al arrastrar en Guiado: se fijan las posiciones actuales y se pasa a Libre con un aviso.
  const activarLibreConAviso = () => {
    if (activo?.modo === 'libre') return;
    store.activarLibre();
    avisarLibre();
  };

  const moverSeleccion = (dx, dy) => {
    if (!seleccionId) return;
    const eraGuiado = activo?.modo !== 'libre';
    store.moverConTeclado(seleccionId, dx, dy);
    if (eraGuiado) avisarLibre();
  };

  // Personas nuevas en modo Libre: cerca de su familiar y en el primer hueco libre.
  const colocarEnLibre = (destinos) => {
    if (activo?.modo !== 'libre') return;
    const ocupados = Object.values(pos).map((q) => ({ x: q.x, y: q.y }));
    destinos
      .filter((d) => d.id)
      .forEach(({ id, x, y }) => {
        const hueco = buscarHueco({ x, y }, ocupados);
        ocupados.push(hueco);
        store.updatePerson(id, { pos_x: hueco.x, pos_y: hueco.y });
      });
  };

  const accionRelacion = (accion, subtipo) => {
    const id = seleccionId;
    if (!id) return;
    const vinculo = parejaDe(id);
    const otro = vinculo
      ? String(vinculo.persona_a) === String(id)
        ? vinculo.persona_b
        : vinculo.persona_a
      : null;
    const persona = personas.find((p) => String(p.id) === String(id));
    const ancla = pos[id];

    let nueva = null;
    let parejaNueva = [];
    if (accion === 'pareja') {
      nueva = store.addPerson({});
      store.addRelationship({ persona_a: id, persona_b: nueva, tipo: 'pareja', subtipo: subtipo || 'matrimonio' });
      parejaNueva = [nueva];
    } else if (accion === 'hijo') {
      nueva = store.addPerson({ progenitor_a_id: id, progenitor_b_id: otro });
    } else if (accion === 'hijo_adoptivo') {
      nueva = store.addPerson({ progenitor_a_id: id, progenitor_b_id: otro, adoptado: true });
    } else if (accion === 'embarazo') {
      nueva = store.addPerson({ progenitor_a_id: id, progenitor_b_id: otro, evento_embarazo: true });
    } else if (accion === 'padres') {
      const a = store.addPerson({});
      const b = store.addPerson({});
      store.updatePerson(id, { progenitor_a_id: a, progenitor_b_id: b });
      store.addRelationship({ persona_a: a, persona_b: b, tipo: 'pareja', subtipo: 'matrimonio' });
      nueva = a;
      parejaNueva = [a, b];
    } else if (accion === 'padre') {
      const nuevoPadre = store.addPerson({});
      const campo = persona?.progenitor_a_id ? 'progenitor_b_id' : 'progenitor_a_id';
      store.updatePerson(id, { [campo]: nuevoPadre });
      nueva = nuevoPadre;
    } else if (accion === 'hermano') {
      nueva = store.addPerson({
        progenitor_a_id: persona?.progenitor_a_id || null,
        progenitor_b_id: persona?.progenitor_b_id || null,
      });
    }

    if (activo?.modo === 'libre' && ancla) {
      const puntos = (ids, dx, dy) => ids.filter(Boolean).map((pid) => ({ id: pid, x: ancla.x + dx, y: ancla.y + dy }));
      if (accion === 'hijo' || accion === 'hijo_adoptivo' || accion === 'embarazo') {
        colocarEnLibre(puntos([nueva], 0, 150));
      } else if (accion === 'padres') {
        colocarEnLibre([...puntos([parejaNueva[0]], -100, -170), ...puntos([parejaNueva[1]], 100, -170)]);
      } else if (accion === 'padre') {
        colocarEnLibre(puntos([nueva], 0, -170));
      } else {
        colocarEnLibre(puntos([nueva], 100, 0));
      }
    }

    setHojaAgregar(false);
    if (nueva) {
      setSeleccionId(nueva);
      if (esMovil) setFichaAbierta(true);
    }
  };

  const agregarPrimeraPersona = () => {
    const id = store.addPerson({ paciente_identificado: true });
    setSeleccionId(id);
    setHojaAgregar(false);
    if (!pantallaAncha) setFichaAbierta(true);
  };

  // Símbolo suelto: aparece en el centro de la vista visible y abre su ficha.
  const personaLibre = () => {
    const centro = vistaCentroRef.current ? vistaCentroRef.current() : null;
    const punto = centro && activo?.modo === 'libre'
      ? buscarHueco(centro, Object.values(pos).map((q) => ({ x: q.x, y: q.y })))
      : centro;
    const id = store.addPerson({
      pos_x: punto ? Math.round(punto.x) : null,
      pos_y: punto ? Math.round(punto.y) : null,
    });
    setSeleccionId(id);
    setVinculoPrimero(null);
    setHojaAgregar(false);
    if (!pantallaAncha) setFichaAbierta(true);
  };

  const relacionEmocional = () => {
    setHojaAgregar(false);
    setVinculoPrimero(null);
    setHerramienta('vinculo');
  };

  const marcarCondicion = () => {
    setHojaAgregar(false);
    setHerramienta('condicion');
  };

  const atajosRef = useRef(null);
  atajosRef.current = {
    personaLibre,
    relacionEmocional,
    marcarCondicion,
    haySeleccion: !!seleccionId,
    moverSeleccion,
    bloqueado:
      nuevoAbierto ||
      exportAbierto ||
      lineaAbierta ||
      !!vinculoPar ||
      !!borrarPersona ||
      !!borrarGenograma ||
      !!condicionId ||
      menuMovil ||
      hojaAgregar ||
      iaAbierto ||
      acomodarAbierto ||
      ajustesAbierto ||
      fichaAbierta,
  };

  useEffect(() => {
    const alTeclear = (evento) => {
      if (evento.defaultPrevented || evento.metaKey || evento.ctrlKey || evento.altKey || evento.repeat) return;
      const objetivo = evento.target;
      const escribiendo =
        objetivo &&
        (objetivo.tagName === 'INPUT' ||
          objetivo.tagName === 'TEXTAREA' ||
          objetivo.tagName === 'SELECT' ||
          objetivo.isContentEditable);
      if (escribiendo) return;
      const atajos = atajosRef.current;
      const flecha = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[evento.key];
      if (flecha) {
        if (!atajos || atajos.bloqueado || !atajos.haySeleccion) return;
        evento.preventDefault();
        const paso = evento.shiftKey ? 32 : 8;
        atajos.moverSeleccion(flecha[0] * paso, flecha[1] * paso);
        return;
      }
      if (evento.repeat) return;
      const accion = { p: 'personaLibre', r: 'relacionEmocional', c: 'marcarCondicion' }[
        String(evento.key).toLowerCase()
      ];
      if (!accion || !atajos || atajos.bloqueado) return;
      evento.preventDefault();
      atajos[accion]();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, []);

  const eliminarPersonaConfirmado = (modo) => {
    if (!borrarPersona) return;
    store.deletePerson(borrarPersona.id, modo);
    if (String(seleccionId) === String(borrarPersona.id)) setSeleccionId(null);
    setFichaAbierta(false);
    setBorrarPersona(null);
  };

  const hijosDe = (id) =>
    personas.filter((p) => String(p.progenitor_a_id) === String(id) || String(p.progenitor_b_id) === String(id));

  const agregarPropuesta = (nuevasPersonas, nuevasRelaciones) => {
    const yaHayPaciente = personas.some((p) => p.paciente_identificado);
    store.agregarLote(
      yaHayPaciente
        ? nuevasPersonas.map((p) => ({ ...p, paciente_identificado: false }))
        : nuevasPersonas,
      nuevasRelaciones,
    );
  };

  const eliminarCuenta = async () => {
    const propios = { created_by_id: user?.id };
    await api.entities.relationship.deleteMany(propios);
    await api.entities.person.deleteMany(propios);
    await api.entities.genogram.deleteMany(propios);
    await api.entities.AjustesIA.deleteMany(propios);
    await api.auth.deleteMe();
    logout();
  };

  if (cargando) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[#F3F6F5]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#D3DCDA] border-t-[#0F6E68]" />
      </div>
    );
  }

  const sidebar = (mostrarCuenta) => (
    <Sidebar
      genogramas={store.genogramas}
      activoId={store.activoId}
      onSelect={(id) => {
        store.selectGenograma(id);
        setSeleccionId(null);
        setMenuMovil(false);
      }}
      onNuevo={() => {
        setNuevoAbierto(true);
        setMenuMovil(false);
      }}
      onDuplicar={store.duplicarGenograma}
      onEliminar={(id) => setBorrarGenograma(store.genogramas.find((g) => g.id === id))}
      busqueda={busqueda}
      setBusqueda={setBusqueda}
      contarPersonas={store.contarPersonas}
      usuario={user}
      mostrarCuenta={mostrarCuenta}
      onSalir={() => logout()}
      onAjustes={() => {
        setMenuMovil(false);
        setAjustesAbierto(true);
      }}
      onEliminarCuenta={() => {
        setMenuMovil(false);
        setBorrarCuenta(true);
      }}
    />
  );

  const ficha = seleccionada ? (
    <PersonCard
      persona={seleccionada}
      palette={paleta}
      onChange={(patch) => store.updatePerson(seleccionada.id, patch)}
      onPaciente={() => store.setPacienteUnico(seleccionada.id)}
      onEliminar={() => setBorrarPersona(seleccionada)}
      onCerrar={() => setFichaAbierta(false)}
    />
  ) : null;

  return (
    <div className="flex h-[100dvh] flex-col bg-[#F3F6F5]">
      <TopBar
        genograma={activo}
        estadoGuardado={store.estadoGuardado}
        usuario={user}
        onSalir={() => logout()}
        onAjustes={() => setAjustesAbierto(true)}
        onImprimir={() => setImprimiendo(true)}
        onExportar={() => setExportAbierto(true)}
      />
      <MobileHeader
        genograma={activo}
        estadoGuardado={store.estadoGuardado}
        onMenu={() => setMenuMovil(true)}
        onExportar={() => setExportAbierto(true)}
      />

      <div className="flex min-h-0 flex-1">
        {activo && <aside className="hidden w-[264px] shrink-0 md:block">{sidebar(false)}</aside>}

        <main className="relative min-w-0 flex-1">
          {activo ? (
            <Canvas
              persons={personas}
              relationships={relaciones}
              palette={paleta}
              pos={pos}
              selectedId={seleccionId}
              vinculoFirst={vinculoPrimero}
              setVinculoFirst={setVinculoPrimero}
              modo={activo.modo}
              tool={herramienta}
              resetKey={activo.id}
              iman={imanCuadricula}
              onNecesitaLibre={activarLibreConAviso}
              centerRef={vistaCentroRef}
              onSelect={seleccionarPersona}
              onEmptyTap={limpiarSeleccion}
              onMovePerson={store.moverPersona}
              onDragState={(iniciando) => {
                if (iniciando) store.iniciarArrastre();
                else store.terminarArrastre();
              }}
              onLineTap={(rel) => {
                setLineaEditar(rel);
                setLineaAbierta(true);
              }}
              onVinculoPair={(a, b) => setVinculoPar({ a, b })}
            >
              <Toolbar
                herramienta={herramienta}
                setHerramienta={setHerramienta}
                undo={store.undo}
                redo={store.redo}
                canUndo={store.canUndo}
                canRedo={store.canRedo}
                personaSeleccionada={seleccionada}
                onPersonaNueva={personaLibre}
                onAccionRelacion={accionRelacion}
                onRelacionEmocional={relacionEmocional}
                onCondicion={marcarCondicion}
                onConstruirIA={ajustesIA.iaActiva ? () => setIaAbierto(true) : undefined}
              />

              {herramienta === 'vinculo' && (
                <div className="pointer-events-none absolute left-1/2 top-20 z-20 hidden -translate-x-1/2 rounded-full bg-white/95 px-4 py-2 text-[12px] font-medium text-[#0B5651] shadow-sm md:block">
                  {vinculoPrimero ? 'Elige a la segunda persona' : 'Toca la primera persona'}
                </div>
              )}

              {herramienta === 'condicion' && (
                <div className="pointer-events-none absolute left-1/2 top-20 z-20 hidden -translate-x-1/2 rounded-full bg-white/95 px-4 py-2 text-[12px] font-medium text-[#0B5651] shadow-sm md:block">
                  Toca la persona para marcar condición o evento
                </div>
              )}

              <div className="absolute left-3 top-3 z-20 md:hidden">
                <div className="flex rounded-full border border-[#D3DCDA] bg-white p-0.5 shadow-sm">
                  {[
                    { id: 'guiado', texto: 'Guiado' },
                    { id: 'libre', texto: 'Libre' },
                  ].map((op) => (
                    <button
                      key={op.id}
                      onClick={() => store.actualizarGenograma({ modo: op.id })}
                      className={`min-h-[40px] rounded-full px-3.5 text-[12.5px] font-medium ${
                        activo.modo === op.id ? 'bg-[#E3F1EF] text-[#0B5651]' : 'text-[#55655F]'
                      }`}
                    >
                      {op.texto}
                    </button>
                  ))}
                </div>
              </div>

              <div className="absolute right-3 top-3 z-20 flex gap-2 md:hidden">
                <ColorsPanel genograma={activo} onChange={store.actualizarGenograma} variant="icon" />
                <LegendSheet
                  genograma={activo}
                  palette={paleta}
                  onCambiar={store.actualizarGenograma}
                  variant="icon"
                />
              </div>

              <div className="absolute bottom-4 left-4 z-20 hidden items-center gap-2 md:flex">
                <LegendSheet genograma={activo} palette={paleta} onCambiar={store.actualizarGenograma} />
                <ColorsPanel genograma={activo} onChange={store.actualizarGenograma} />
                {false && (
                  <button
                    onClick={() => store.actualizarGenograma({ modo: 'guiado' })}
                    className="flex h-11 items-center rounded-full border border-[#D3DCDA] bg-white px-4 text-[13px] font-medium text-[#1F2D2C] shadow-sm hover:bg-[#F3F6F5]"
                  >
                    Acomodar automáticamente
                  </button>
                )}
              </div>

              {!personas.length && (
                <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                  <button
                    onClick={agregarPrimeraPersona}
                    className="pointer-events-auto flex flex-col items-center rounded-2xl border-2 border-dashed border-[#0F6E68] bg-white/90 px-7 py-6 text-center shadow-sm"
                  >
                    <span className="flex items-center gap-1.5 text-[15px] font-semibold text-[#0B5651]">
                      <Plus className="h-4 w-4" />
                      Agregar a la primera persona
                    </span>
                    <span className="mt-1 block text-[12px] text-[#55655F]">
                      Suele ser el paciente identificado
                    </span>
                  </button>
                </div>
              )}

              <AddFab
                onPersonaNueva={personaLibre}
                onRelacionEmocional={relacionEmocional}
                onCondicion={marcarCondicion}
                onConstruirIA={ajustesIA.iaActiva ? () => setIaAbierto(true) : undefined}
              />

              {seleccionada && (
                <div className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-[#D3DCDA] bg-white p-1.5 shadow-sm md:flex lg:hidden">
                  {ACCIONES_ESCRITORIO.map((accion) => (
                    <BotonRelacion key={accion.id} accion={accion} onClick={accionRelacion} alto={40} />
                  ))}
                  <button
                    onClick={() => setFichaAbierta(true)}
                    className="h-10 rounded-full bg-[#0F6E68] px-4 text-[12.5px] font-semibold text-white"
                  >
                    Editar ficha
                  </button>
                </div>
              )}
            </Canvas>
          ) : (
            <EmptyState
              onNuevo={() => setNuevoAbierto(true)}
              onEjemplo={() => store.crearEjemplo()}
            />
          )}
        </main>

        {activo && seleccionada && pantallaAncha && (
          <aside className="hidden w-[312px] shrink-0 flex-col border-l border-[#D3DCDA] bg-white lg:flex">
            <div className="border-b border-[#D3DCDA] p-3">
              <div className="flex flex-wrap gap-2">
                {ACCIONES_ESCRITORIO.map((accion) => (
                  <BotonRelacion key={accion.id} accion={accion} onClick={accionRelacion} />
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1">{ficha}</div>
          </aside>
        )}
      </div>

      <Sheet open={menuMovil} onOpenChange={setMenuMovil}>
        <SheetContent side="left" className="w-[282px] p-0">
          {sidebar(true)}
        </SheetContent>
      </Sheet>

      <AddSheet
        abierto={hojaAgregar && esMovil}
        onOpenChange={setHojaAgregar}
        persona={seleccionada}
        onAccion={accionRelacion}
        onEditarFicha={() => {
          setHojaAgregar(false);
          setFichaAbierta(true);
        }}
      />

      {fichaAbierta && ficha && (
        <div className="fixed inset-0 z-40 bg-white md:inset-y-0 md:left-auto md:right-0 md:w-[440px] md:border-l md:border-[#D3DCDA] lg:hidden">
          {ficha}
        </div>
      )}

      <NewGenogramDialog
        abierto={nuevoAbierto}
        onOpenChange={setNuevoAbierto}
        onCrear={(datos) => {
          setSeleccionId(null);
          store.crearGenograma(datos);
          setNuevoAbierto(false);
        }}
      />

      <ExportDialog
        abierto={exportAbierto}
        onOpenChange={setExportAbierto}
        genograma={activo}
        personas={personas}
        relaciones={relaciones}
        pos={pos}
        onImprimir={() => setImprimiendo(true)}
      />

      <LineEditorDialog
        relacion={lineaEditar}
        personas={personas}
        palette={paleta}
        abierto={lineaAbierta}
        onOpenChange={setLineaAbierta}
        onGuardar={store.updateRelationship}
        onEliminar={store.deleteRelationship}
      />

      <VinculoDialog
        par={vinculoPar}
        personas={personas}
        palette={paleta}
        abierto={!!vinculoPar}
        onOpenChange={(v) => !v && setVinculoPar(null)}
        onCrear={({ subtipo, nota }) =>
          store.addRelationship({
            persona_a: vinculoPar.a,
            persona_b: vinculoPar.b,
            tipo: 'emocional',
            subtipo,
            nota,
          })
        }
      />

      <EliminarCuentaDialog
        abierto={borrarCuenta}
        onOpenChange={setBorrarCuenta}
        onConfirmar={eliminarCuenta}
      />

      <AjustesDialog abierto={ajustesAbierto} onOpenChange={setAjustesAbierto} ia={ajustesIA} />

      {ajustesIA.iaActiva && (
        <AsistenteIA
          abierto={iaAbierto}
          onOpenChange={setIaAbierto}
          personas={personas}
          relaciones={relaciones}
          paleta={paleta}
          onAgregar={agregarPropuesta}
          onConsumido={() => ajustesIA.recargar()}
          usadas={ajustesIA.usadas}
          limite={ajustesIA.limite}
        />
      )}

      <CondicionDialog
        persona={personas.find((p) => String(p.id) === String(condicionId)) || null}
        abierto={!!condicionId}
        onOpenChange={(v) => !v && setCondicionId(null)}
        onChange={(patch) => {
          if (condicionId) store.updatePerson(condicionId, patch);
        }}
      />

      <DeletePersonDialog
        persona={borrarPersona}
        hijos={borrarPersona ? hijosDe(borrarPersona.id) : []}
        abierto={!!borrarPersona}
        onOpenChange={(v) => !v && setBorrarPersona(null)}
        onConfirmar={eliminarPersonaConfirmado}
      />

      <Dialog open={!!borrarGenograma} onOpenChange={(v) => !v && setBorrarGenograma(null)}>
        <DialogContent className="max-w-sm rounded-2xl border-[#D3DCDA]">
          <DialogHeader>
            <DialogTitle className="text-[17px] text-[#1F2D2C]">
              Eliminar «{borrarGenograma?.titulo}»
            </DialogTitle>
            <DialogDescription className="text-[13px] text-[#55655F]">
              Se borran el genograma y todas sus personas. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setBorrarGenograma(null)}
              className="h-11 flex-1 rounded-xl border-[#7D8E8B]"
            >
              Cancelar
            </Button>
            <Button
              onClick={() => {
                store.eliminarGenograma(borrarGenograma.id);
                setBorrarGenograma(null);
                setSeleccionId(null);
              }}
              className="h-11 flex-1 rounded-xl bg-[#8A2E4A] text-white hover:bg-[#742540]"
            >
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {imprimiendo &&
        activo &&
        createPortal(
          <PrintArea
            genograma={activo}
            personas={personas}
            relaciones={relaciones}
            paleta={paleta}
            pos={pos}
          />,
          document.body,
        )}

      {seleccionada && esMovil && hojaAgregar && (
        <span className="sr-only">
          {`Opciones para ${nombreCorto(seleccionada)}`}
        </span>
      )}
    </div>
  );
}