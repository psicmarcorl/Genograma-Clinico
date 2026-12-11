import { useMemo, useState } from 'react';
import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, ShieldAlert, Sparkles } from 'lucide-react';
import PropuestaDiagrama from './PropuestaDiagrama';
import { AVISO_IA } from './AjustesDialog';
import { PERSONA_BASE } from '@/lib/genogram/sampleData';
import { nombreIdentidad, nombreSubtipo, notasCondiciones } from '@/lib/genogram/labels';

const EJEMPLO =
  'A.L., hombre trans de 24 años, paciente identificado. Su madre P.G., de 52 años, con diabetes, se separó en 2014 de su padre R.L., de 55. Tiene una hermana, S.L., de 29. Relación cercana con su hermana, distante con su padre.';

const ETIQUETA = 'text-[12px] font-semibold uppercase tracking-wide text-[#7D8E8B]';

/** Asistente de IA: describe la familia, revisa la propuesta y agrégala al genograma. */
export default function AsistenteIA({
  abierto,
  onOpenChange,
  personas,
  relaciones,
  paleta,
  onAgregar,
  onConsumido,
  usadas,
  limite,
}) {
  const [texto, setTexto] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [propuesta, setPropuesta] = useState(null);
  const [aceptadas, setAceptadas] = useState({});

  const nombreDe = useMemo(() => {
    const mapa = {};
    personas.forEach((p) => { mapa[p.id] = p.iniciales || 'Sin iniciales'; });
    (propuesta?.personas || []).forEach((p) => { mapa[p.ref] = p.iniciales || '?'; });
    return (ref) => mapa[ref] || '?';
  }, [personas, propuesta]);

  const nuevasAceptadas = (propuesta?.personas || []).filter((p) => aceptadas[`p:${p.ref}`]);

  const propuestaFiltrada = useMemo(() => {
    const aceptadasRefs = new Set(nuevasAceptadas.map((p) => p.ref));
    const existentes = new Set(personas.map((p) => p.id));
    const disponible = (ref) => existentes.has(ref) || aceptadasRefs.has(ref);
    return {
      personas: nuevasAceptadas,
      parejas: (propuesta?.parejas || []).filter(
        (r, i) => aceptadas[`c:${i}`] && disponible(r.a) && disponible(r.b),
      ),
      emocionales: (propuesta?.emocionales || []).filter(
        (r, i) => aceptadas[`e:${i}`] && disponible(r.a) && disponible(r.b),
      ),
    };
  }, [propuesta, aceptadas, nuevasAceptadas, personas]);

  const previsualizacion = useMemo(() => {
    const nuevas = propuestaFiltrada.personas.map((p) => ({
      ...PERSONA_BASE,
      ...p,
      id: p.ref,
      iniciales: p.iniciales || '?',
    }));
    const rels = [
      ...relaciones,
      ...propuestaFiltrada.parejas.map((r, i) => ({ ...r, id: `pp-${i}`, tipo: 'pareja', persona_a: r.a, persona_b: r.b })),
      ...propuestaFiltrada.emocionales.map((r, i) => ({ ...r, id: `pe-${i}`, tipo: 'emocional', persona_a: r.a, persona_b: r.b })),
    ];
    return { personas: [...personas, ...nuevas], relaciones: rels };
  }, [personas, relaciones, propuestaFiltrada]);

  const cerrar = (valor) => {
    if (!valor) setError('');
    onOpenChange(valor);
  };

  const generar = async () => {
    setError('');
    setCargando(true);
    try {
      const respuesta = await api.functions.invoke('generarGenograma', {
        descripcion: texto,
        personas: personas.map((p) => ({
          id: p.id,
          iniciales: p.iniciales,
          ano_nacimiento: p.ano_nacimiento,
          identidad: p.identidad,
        })),
        relaciones: relaciones.map((r) => ({
          persona_a: r.persona_a,
          persona_b: r.persona_b,
          tipo: r.tipo,
          subtipo: r.subtipo,
        })),
      });
      const datos = respuesta?.data || {};
      if (!datos.ok) {
        setError(datos.mensaje || 'No se pudo generar la propuesta.');
        return;
      }
      setPropuesta(datos.propuesta);
      const marcas = {};
      datos.propuesta.personas.forEach((p) => { marcas[`p:${p.ref}`] = true; });
      datos.propuesta.parejas.forEach((r, i) => { marcas[`c:${i}`] = true; });
      datos.propuesta.emocionales.forEach((r, i) => { marcas[`e:${i}`] = true; });
      setAceptadas(marcas);
      if (onConsumido) onConsumido(datos.usadas);
    } catch (err) {
      setError(
        'No pudimos generar la propuesta. Revisa tu conexión e inténtalo otra vez: tu texto no se pierde.',
      );
    } finally {
      setCargando(false);
    }
  };

  const agregar = () => {
    onAgregar(propuestaFiltrada.personas, [
      ...propuestaFiltrada.parejas.map((r) => ({ ...r, tipo: 'pareja' })),
      ...propuestaFiltrada.emocionales.map((r) => ({ ...r, tipo: 'emocional' })),
    ]);
    setPropuesta(null);
    setTexto('');
    onOpenChange(false);
  };

  const alternar = (clave) => (valor) => setAceptadas((prev) => ({ ...prev, [clave]: !!valor }));

  return (
    <Dialog open={abierto} onOpenChange={cerrar}>
      <DialogContent className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-[#D3DCDA] p-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[18px] text-[#1F2D2C]">
            <Sparkles className="h-4 w-4 text-[#0F6E68]" />
            Construir con IA
          </DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#55655F]">
            La IA solo propone: nada se guarda hasta que lo aceptes.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] p-3">
          <p className="flex gap-2 text-[11.5px] leading-snug text-[#55655F]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6E68]" />
            {AVISO_IA}
          </p>
        </div>

        {!propuesta ? (
          <div>
            <label htmlFor="descripcion-ia" className="mb-1.5 block text-[13px] font-semibold text-[#1F2D2C]">
              Describe a la familia
            </label>
            <textarea
              id="descripcion-ia"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={EJEMPLO}
              rows={7}
              className="min-h-[150px] w-full resize-y rounded-xl border border-[#7D8E8B] bg-white p-3 text-[13.5px] leading-relaxed text-[#1F2D2C] outline-none placeholder:text-[#9AA8A5] focus:border-[#0F6E68]"
            />
            <p className="mt-1.5 text-[11.5px] leading-snug text-[#55655F]">
              Puedes pedir ampliaciones del genograma abierto, por ejemplo «agrega a la tía materna».
            </p>

            {error && (
              <div className="mt-3 rounded-xl bg-[#FBEDF1] px-3 py-2 text-[12.5px] text-[#8A2E4A]">{error}</div>
            )}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[12px] text-[#55655F]">
                Hoy: <span className="font-semibold text-[#1F2D2C]">{usadas} de {limite}</span>
              </span>
              <Button
                onClick={generar}
                disabled={cargando || texto.trim().length < 10}
                className="h-11 rounded-xl bg-[#0F6E68] px-5 text-white hover:bg-[#0B5651] disabled:bg-[#B4C0BE]"
              >
                {cargando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {cargando ? 'Generando propuesta…' : 'Generar propuesta'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-56 w-full overflow-hidden rounded-xl border border-[#D3DCDA] bg-white sm:h-64">
              <PropuestaDiagrama
                personas={previsualizacion.personas}
                relaciones={previsualizacion.relaciones}
                paleta={paleta}
              />
            </div>

            {propuesta.personas.length > 0 && (
              <div className="space-y-1.5">
                <p className={ETIQUETA}>Personas</p>
                {propuesta.personas.map((p) => {
                  const notas = notasCondiciones(p);
                  const edad = p.ano_nacimiento
                    ? `${p.estado === 'fallecido' && p.ano_fallecimiento ? p.ano_fallecimiento - p.ano_nacimiento : new Date().getFullYear() - p.ano_nacimiento} años`
                    : 'edad ?';
                  return (
                    <label
                      key={p.ref}
                      className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-[#D3DCDA] px-2.5 py-2"
                    >
                      <Checkbox
                        checked={!!aceptadas[`p:${p.ref}`]}
                        onCheckedChange={alternar(`p:${p.ref}`)}
                        className="mt-0.5 border-[#0F6E68] data-[state=checked]:bg-[#0F6E68]"
                      />
                      <span className="min-w-0 text-[12.5px] leading-snug text-[#1F2D2C]">
                        <span className="font-semibold">{p.iniciales || '?'}</span>
                        {` · ${nombreIdentidad(p)} · ${edad}`}
                        {p.estado === 'fallecido' ? ' · fallecido/a' : ''}
                        {notas ? ` · ${notas}` : ''}
                        {p.duda ? (
                          <span className="ml-1.5 rounded-full bg-[#E3F1EF] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0B5651]">
                            ? por confirmar
                          </span>
                        ) : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {propuesta.parejas.length > 0 && (
              <div className="space-y-1.5">
                <p className={ETIQUETA}>Parejas</p>
                {propuesta.parejas.map((r, i) => (
                  <label
                    key={`c-${i}`}
                    className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3DCDA] px-2.5 py-2 text-[12.5px] text-[#1F2D2C]"
                  >
                    <Checkbox
                      checked={!!aceptadas[`c:${i}`]}
                      onCheckedChange={alternar(`c:${i}`)}
                      className="border-[#0F6E68] data-[state=checked]:bg-[#0F6E68]"
                    />
                    <span>
                      {`${nombreDe(r.a)} — ${nombreDe(r.b)} · ${nombreSubtipo({ tipo: 'pareja', subtipo: r.subtipo })}`}
                      {r.ano_inicio ? ` · ${r.ano_inicio}` : ''}
                      {r.ano_fin ? `–${r.ano_fin}` : ''}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {propuesta.emocionales.length > 0 && (
              <div className="space-y-1.5">
                <p className={ETIQUETA}>Relaciones emocionales</p>
                {propuesta.emocionales.map((r, i) => (
                  <label
                    key={`e-${i}`}
                    className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3DCDA] px-2.5 py-2 text-[12.5px] text-[#1F2D2C]"
                  >
                    <Checkbox
                      checked={!!aceptadas[`e:${i}`]}
                      onCheckedChange={alternar(`e:${i}`)}
                      className="border-[#0F6E68] data-[state=checked]:bg-[#0F6E68]"
                    />
                    <span>
                      {`${nombreDe(r.a)} — ${nombreDe(r.b)} · ${nombreSubtipo({ tipo: 'emocional', subtipo: r.subtipo })}`}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2 border-t border-[#D3DCDA] pt-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => { setPropuesta(null); setError(''); }}
                className="h-11 rounded-xl border-[#7D8E8B]"
              >
                Volver al texto
              </Button>
              <Button
                onClick={agregar}
                disabled={!propuestaFiltrada.personas.length && !propuestaFiltrada.parejas.length && !propuestaFiltrada.emocionales.length}
                className="h-11 rounded-xl bg-[#0F6E68] px-5 text-white hover:bg-[#0B5651] disabled:bg-[#B4C0BE]"
              >
                Agregar al genograma
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}