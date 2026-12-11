import { api } from '@/api/client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computeLayout } from '@/lib/genogram/layout';
import { DATOS_GENOGRAMA, EJEMPLO, PERSONA_BASE, materializarEjemplo } from '@/lib/genogram/sampleData';

const nuevoId = () =>
  `tmp-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

const esTemporal = (id) => typeof id === 'string' && id.startsWith('tmp-');

const listaDe = (respuesta) => (Array.isArray(respuesta) ? respuesta : (respuesta?.items || []));

const CAMPOS_PERSONA = [
  'iniciales', 'ano_nacimiento', 'ano_fallecimiento', 'estado', 'identidad',
  'forma_personalizada', 'etiqueta_personalizada', 'sexo_al_nacer', 'mostrar_sexo_lienzo',
  'paciente_identificado', 'cond_fisica', 'cond_fisica_nota', 'cond_mental', 'cond_mental_nota',
  'cond_adicciones', 'cond_adicciones_nota', 'evento_embarazo', 'evento_aborto', 'adoptado',
  'progenitor_a_id', 'progenitor_b_id', 'pos_x', 'pos_y', 'color_propio', 'notas',
];

const CAMPOS_RELACION = ['persona_a', 'persona_b', 'tipo', 'subtipo', 'ano_inicio', 'ano_fin', 'nota'];

export function useGenogramStore() {
  const [genogramas, setGenogramas] = useState([]);
  const [activoId, setActivoId] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [relaciones, setRelaciones] = useState([]);
  const [conteos, setConteos] = useState({});
  const [estadoGuardado, setEstadoGuardado] = useState('saved');
  const [cargando, setCargando] = useState(true);
  const [histMeta, setHistMeta] = useState({ canUndo: false, canRedo: false });
  const [versionDatos, setVersionDatos] = useState(0);
  const [mapaIds, setMapaIds] = useState({});

  const datosRef = useRef({});
  const personasRef = useRef([]);
  const relacionesRef = useRef([]);
  const activoRef = useRef(null);
  const estadosRef = useRef([]);
  const indiceRef = useRef(-1);
  const arrastrandoRef = useRef(false);
  const ultimaSyncRef = useRef({ personas: [], relaciones: [] });
  const mapaIdsRef = useRef({});
  const genogramaPendienteRef = useRef(null);
  const guardadoEnCursoRef = useRef(false);
  const sembradoRef = useRef(false);
  const posRef = useRef({});

  const activo = useMemo(
    () => genogramas.find((g) => g.id === activoId) || null,
    [genogramas, activoId],
  );

  const empujarEstado = (snap) => {
    const actual = estadosRef.current[indiceRef.current];
    if (actual && actual.personas === snap.personas && actual.relaciones === snap.relaciones) return;
    if (actual && JSON.stringify(actual) === JSON.stringify(snap)) {
      estadosRef.current[indiceRef.current] = snap;
      return;
    }
    estadosRef.current = estadosRef.current.slice(0, indiceRef.current + 1);
    estadosRef.current.push(snap);
    if (estadosRef.current.length > 400) estadosRef.current.shift();
    indiceRef.current = estadosRef.current.length - 1;
    setHistMeta({ canUndo: indiceRef.current > 0, canRedo: false });
  };

  const reiniciarHistoria = (p, r) => {
    estadosRef.current = [{ personas: p, relaciones: r }];
    indiceRef.current = 0;
    setHistMeta({ canUndo: false, canRedo: false });
  };

  const mapearSnapshot = (snap) => ({
    personas: snap.personas.map((p) => ({
      ...p,
      id: mapaIdsRef.current[p.id] || p.id,
      progenitor_a_id: p.progenitor_a_id ? (mapaIdsRef.current[p.progenitor_a_id] || p.progenitor_a_id) : null,
      progenitor_b_id: p.progenitor_b_id ? (mapaIdsRef.current[p.progenitor_b_id] || p.progenitor_b_id) : null,
    })),
    relaciones: snap.relaciones.map((r) => ({
      ...r,
      id: mapaIdsRef.current[r.id] || r.id,
      persona_a: mapaIdsRef.current[r.persona_a] || r.persona_a,
      persona_b: mapaIdsRef.current[r.persona_b] || r.persona_b,
    })),
  });

  const abrirLocal = (id, ps, rs) => {
    activoRef.current = id;
    setActivoId(id);
    personasRef.current = ps;
    relacionesRef.current = rs;
    datosRef.current[id] = { personas: ps, relaciones: rs };
    setPersonas(ps);
    setRelaciones(rs);
    ultimaSyncRef.current = { personas: ps, relaciones: rs };
    reiniciarHistoria(ps, rs);
  };

  const aplicar = (nuevasPersonas, nuevasRelaciones, conHistoria = true) => {
    personasRef.current = nuevasPersonas;
    relacionesRef.current = nuevasRelaciones;
    setPersonas(nuevasPersonas);
    setRelaciones(nuevasRelaciones);
    setVersionDatos((v) => v + 1);
    const id = activoRef.current;
    if (id) {
      datosRef.current[id] = { personas: nuevasPersonas, relaciones: nuevasRelaciones };
      setGenogramas((prev) =>
        prev.map((g) => (g.id === id ? { ...g, updated_date: new Date().toISOString() } : g)),
      );
    }
    if (conHistoria && !arrastrandoRef.current) {
      empujarEstado({ personas: nuevasPersonas, relaciones: nuevasRelaciones });
    }
  };

  /* ------------------------- Carga inicial ------------------------- */

  const refrescarConteos = () => {
    api.entities.person.aggregate({ groupBy: 'genogram_id' })
      .then((res) => {
        const filas = res?.rows || [];
        setConteos(Object.fromEntries(filas.map((f) => [f.genogram_id, f.count])));
      })
      .catch(() => {});
  };

  const abrirGenograma = useCallback(async (id) => {
    const [ps, rs] = await Promise.all([
      api.entities.person.filter({ genogram_id: id }, { sort: 'created_date', limit: 500 }),
      api.entities.relationship.filter({ genogram_id: id }, { sort: 'created_date', limit: 500 }),
    ]);
    abrirLocal(id, listaDe(ps), listaDe(rs));
  }, []);

  // Primer ingreso: cada cuenta recibe su propia copia del ejemplo «Práctica de clase».
  const sembrarEjemplo = async () => {
    if (sembradoRef.current) return;
    sembradoRef.current = true;
    try {
      const usuario = await api.auth.me();
      if (!usuario || usuario.ejemplo_creado) return;
      await crearEjemplo();
      await api.auth.updateMe({ ejemplo_creado: true });
    } catch {
      // Si la siembra falla, la app sigue funcionando sin el ejemplo.
    }
  };

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const lista = listaDe(await api.entities.genogram.list({ sort: '-updated_date', limit: 200 }));
        if (!vivo) return;
        setGenogramas(lista);
        refrescarConteos();
        if (lista.length) await abrirGenograma(lista[0].id);
        else await sembrarEjemplo();
      } finally {
        if (vivo) setCargando(false);
      }
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------- Sincronización ------------------------- */

  const sincronizar = useCallback(async () => {
    const id = activoRef.current;
    if (!id || esTemporal(id)) return;
    const previo = ultimaSyncRef.current;
    const siguiente = { personas: personasRef.current, relaciones: relacionesRef.current };
    if (previo.personas === siguiente.personas && previo.relaciones === siguiente.relaciones) return;

    guardadoEnCursoRef.current = true;
    setEstadoGuardado('saving');

    const mapa = {};
    try {
      const idsPersonas = siguiente.personas.map((p) => p.id);
      const idsRel = siguiente.relaciones.map((r) => r.id);

      // 1. Borrar lo que ya no existe
      const relsBorrar = previo.relaciones.filter((r) => !esTemporal(r.id) && !idsRel.includes(r.id));
      await Promise.all(relsBorrar.map((r) => api.entities.relationship.delete(r.id)));
      const personasBorrar = previo.personas.filter((p) => !esTemporal(p.id) && !idsPersonas.includes(p.id));
      await Promise.all(personasBorrar.map((p) => api.entities.person.delete(p.id)));

      // 2. Crear personas nuevas (sin progenitores todavía)
      const nuevas = siguiente.personas.filter((p) => esTemporal(p.id));
      if (nuevas.length) {
        const creadas = listaDe(
          await api.entities.person.bulkCreate(
            nuevas.map(({ id: _id, ...resto }) => ({ ...resto, progenitor_a_id: null, progenitor_b_id: null })),
          ),
        );
        nuevas.forEach((p, i) => { if (creadas[i]?.id) mapa[p.id] = creadas[i].id; });
        Object.assign(mapaIdsRef.current, mapa);
        setMapaIds({ ...mapaIdsRef.current });
      }

      const mapear = (valor) => (valor ? (mapa[valor] || valor) : null);

      // 3. Actualizar personas existentes y enlazar progenitores
      const cambiosPersonas = [];
      siguiente.personas.forEach((p) => {
        const idReal = mapear(p.id);
        const antes = previo.personas.find((x) => (mapa[x.id] || x.id) === idReal);
        const campos = { id: idReal };
        CAMPOS_PERSONA.forEach((campo) => {
          let valor = p[campo];
          if (campo === 'progenitor_a_id' || campo === 'progenitor_b_id') valor = mapear(valor);
          campos[campo] = valor === undefined ? null : valor;
        });
        const iguales =
          !!antes &&
          CAMPOS_PERSONA.every((campo) => {
            let valorAntes = antes[campo];
            if (campo === 'progenitor_a_id' || campo === 'progenitor_b_id') valorAntes = mapear(valorAntes);
            return (valorAntes ?? null) === (campos[campo] ?? null);
          });
        if (!iguales) cambiosPersonas.push(campos);
      });
      if (cambiosPersonas.length) await api.entities.person.bulkUpdate(cambiosPersonas);

      // 4. Crear vínculos nuevos
      const nuevasRel = siguiente.relaciones.filter((r) => esTemporal(r.id));
      let relsCreadas = [];
      if (nuevasRel.length) {
        relsCreadas = listaDe(
          await api.entities.relationship.bulkCreate(
            nuevasRel.map(({ id: _id, ...resto }) => ({
              ...resto,
              persona_a: mapear(resto.persona_a),
              persona_b: mapear(resto.persona_b),
            })),
          ),
        );
        nuevasRel.forEach((r, i) => { if (relsCreadas[i]?.id) mapa[r.id] = relsCreadas[i].id; });
        Object.assign(mapaIdsRef.current, mapa);
        setMapaIds({ ...mapaIdsRef.current });
      }

      // 5. Actualizar vínculos existentes
      const cambiosRel = [];
      siguiente.relaciones.forEach((r) => {
        if (esTemporal(r.id)) return;
        const antes = previo.relaciones.find((x) => x.id === r.id);
        const campos = { id: r.id };
        CAMPOS_RELACION.forEach((campo) => {
          let valor = r[campo];
          if (campo === 'persona_a' || campo === 'persona_b') valor = mapear(valor);
          campos[campo] = valor === undefined ? null : valor;
        });
        const iguales =
          !!antes &&
          CAMPOS_RELACION.every((campo) => {
            let valorAntes = antes[campo];
            if (campo === 'persona_a' || campo === 'persona_b') valorAntes = mapa[valorAntes] || valorAntes;
            return (valorAntes ?? null) === (campos[campo] ?? null);
          });
        if (!iguales) cambiosRel.push(campos);
      });
      if (cambiosRel.length) await api.entities.relationship.bulkUpdate(cambiosRel);

      // 6. Marcar el genograma como editado
      const marca = new Date().toISOString();
      await api.entities.genogram.update(id, { ultima_edicion: marca });

      // 7. Reemplazar ids temporales en el estado
      const relsFinal = siguiente.relaciones.map((r) => ({
        ...r,
        id: mapa[r.id] || r.id,
        persona_a: mapa[r.persona_a] || r.persona_a,
        persona_b: mapa[r.persona_b] || r.persona_b,
      }));
      const personasFinal = siguiente.personas.map((p) => ({
        ...p,
        id: mapa[p.id] || p.id,
        progenitor_a_id: p.progenitor_a_id ? (mapa[p.progenitor_a_id] || p.progenitor_a_id) : null,
        progenitor_b_id: p.progenitor_b_id ? (mapa[p.progenitor_b_id] || p.progenitor_b_id) : null,
      }));

      ultimaSyncRef.current = { personas: personasFinal, relaciones: relsFinal };
      personasRef.current = personasFinal;
      relacionesRef.current = relsFinal;
      setPersonas(personasFinal);
      setRelaciones(relsFinal);
      datosRef.current[id] = { personas: personasFinal, relaciones: relsFinal };
      setConteos((prev) => ({ ...prev, [id]: personasFinal.length }));
      setGenogramas((prev) => prev.map((g) => (g.id === id ? { ...g, updated_date: marca } : g)));
      setEstadoGuardado('saved');
    } finally {
      guardadoEnCursoRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!activoId || cargando) return undefined;
    // Mientras se arrastra un símbolo no se guarda: el arrastre se guarda una sola vez al soltar.
    const temporizador = setTimeout(() => {
      if (arrastrandoRef.current) return;
      sincronizar();
    }, 700);
    return () => clearTimeout(temporizador);
  }, [personas, relaciones, activoId, cargando, sincronizar]);

  const guardarGenograma = useCallback((id, patch) => {
    clearTimeout(genogramaPendienteRef.current);
    genogramaPendienteRef.current = setTimeout(() => {
      api.entities.genogram.update(id, patch).catch(() => {});
    }, 600);
  }, []);

  /* ------------------------- Genogramas ------------------------- */

  const selectGenograma = async (id) => {
    await sincronizar();
    await abrirGenograma(id);
  };

  const crearGenograma = async ({ titulo, codigo_caso }) => {
    setEstadoGuardado('saving');
    const nuevo = await api.entities.genogram.create({
      ...DATOS_GENOGRAMA,
      titulo: titulo || 'Sin nombre',
      codigo_caso: codigo_caso || '',
      ultima_edicion: new Date().toISOString(),
    });
    setGenogramas((prev) => [nuevo, ...prev]);
    setConteos((prev) => ({ ...prev, [nuevo.id]: 0 }));
    abrirLocal(nuevo.id, [], []);
    setEstadoGuardado('saved');
    return nuevo.id;
  };

  const crearEjemplo = async () => {
    setEstadoGuardado('saving');
    const g = await api.entities.genogram.create({
      ...DATOS_GENOGRAMA,
      titulo: EJEMPLO.titulo,
      codigo_caso: EJEMPLO.codigo_caso,
      ultima_edicion: new Date().toISOString(),
    });
    const { personas: base, relaciones: relsBase } = materializarEjemplo(g.id, nuevoId);

    const creadas = listaDe(
      await api.entities.person.bulkCreate(
        base.map(({ id: _id, progenitor_a_id: _a, progenitor_b_id: _b, ...resto }) => ({
          ...resto,
          progenitor_a_id: null,
          progenitor_b_id: null,
        })),
      ),
    );
    const mapa = {};
    base.forEach((p, i) => { mapa[p.id] = creadas[i]?.id; });
    Object.assign(mapaIdsRef.current, mapa);

    const personas = base.map((p) => ({
      ...p,
      id: mapa[p.id],
      progenitor_a_id: p.progenitor_a_id ? (mapa[p.progenitor_a_id] || null) : null,
      progenitor_b_id: p.progenitor_b_id ? (mapa[p.progenitor_b_id] || null) : null,
    }));
    const enlaces = personas
      .filter((p) => p.progenitor_a_id || p.progenitor_b_id)
      .map((p) => ({ id: p.id, progenitor_a_id: p.progenitor_a_id, progenitor_b_id: p.progenitor_b_id }));
    if (enlaces.length) await api.entities.person.bulkUpdate(enlaces);

    const relsCreadas = listaDe(
      await api.entities.relationship.bulkCreate(
        relsBase.map(({ id: _id, persona_a, persona_b, ...resto }) => ({
          ...resto,
          persona_a: mapa[persona_a],
          persona_b: mapa[persona_b],
        })),
      ),
    );
    relsBase.forEach((r, i) => { if (relsCreadas[i]?.id) mapa[r.id] = relsCreadas[i].id; });

    setGenogramas((prev) => [g, ...prev]);
    abrirLocal(g.id, personas, relsCreadas);
    setConteos((prev) => ({ ...prev, [g.id]: personas.length }));
    setEstadoGuardado('saved');
  };

  const eliminarGenograma = async (id) => {
    if (activoRef.current === id) activoRef.current = null;
    await api.entities.relationship.deleteMany({ genogram_id: id });
    await api.entities.person.deleteMany({ genogram_id: id });
    await api.entities.genogram.delete(id);
    delete datosRef.current[id];
    const restantes = genogramas.filter((g) => g.id !== id);
    setConteos((prev) => {
      const copia = { ...prev };
      delete copia[id];
      return copia;
    });
    setGenogramas(restantes);
    if (activoId === id) {
      if (restantes.length) await abrirGenograma(restantes[0].id);
      else {
        setActivoId(null);
        personasRef.current = [];
        relacionesRef.current = [];
        setPersonas([]);
        setRelaciones([]);
        reiniciarHistoria([], []);
      }
    }
  };

  const duplicarGenograma = async (id) => {
    const origen = genogramas.find((g) => g.id === id);
    setEstadoGuardado('saving');
    const [psRes, rsRes] = await Promise.all([
      api.entities.person.filter({ genogram_id: id }, { limit: 500 }),
      api.entities.relationship.filter({ genogram_id: id }, { limit: 500 }),
    ]);
    const ps = listaDe(psRes);
    const rs = listaDe(rsRes);

    const copia = await api.entities.genogram.create({
      titulo: `${origen?.titulo || 'Genograma'} (copia)`,
      codigo_caso: origen?.codigo_caso || '',
      notas: origen?.notas || '',
      paleta_contorno: origen?.paleta_contorno,
      paleta_relleno: origen?.paleta_relleno,
      paleta_sombreado: origen?.paleta_sombreado,
      incluir_leyenda: !!origen?.incluir_leyenda,
      modo: origen?.modo || 'guiado',
      ultima_edicion: new Date().toISOString(),
    });

    const mapa = {};
    const creadas = ps.length
      ? listaDe(
          await api.entities.person.bulkCreate(
            ps.map(({ id: _id, progenitor_a_id: _a, progenitor_b_id: _b, ...resto }) => ({
              ...resto,
              genogram_id: copia.id,
              progenitor_a_id: null,
              progenitor_b_id: null,
            })),
          ),
        )
      : [];
    ps.forEach((p, i) => { mapa[p.id] = creadas[i]?.id; });

    const enlaces = ps
      .filter((p) => p.progenitor_a_id || p.progenitor_b_id)
      .map((p) => ({
        id: mapa[p.id],
        progenitor_a_id: mapa[p.progenitor_a_id] || null,
        progenitor_b_id: mapa[p.progenitor_b_id] || null,
      }))
      .filter((p) => p.id && (p.progenitor_a_id || p.progenitor_b_id));
    if (enlaces.length) await api.entities.person.bulkUpdate(enlaces);

    const relsNuevas = rs.length
      ? listaDe(
          await api.entities.relationship.bulkCreate(
            rs.map(({ id: _id, persona_a, persona_b, ...resto }) => ({
              ...resto,
              genogram_id: copia.id,
              persona_a: mapa[persona_a],
              persona_b: mapa[persona_b],
            })),
          ),
        )
      : [];

    const personasCopia = creadas.map((c, i) => ({
      ...c,
      progenitor_a_id: enlaces.find((e) => e.id === c.id)?.progenitor_a_id || null,
      progenitor_b_id: enlaces.find((e) => e.id === c.id)?.progenitor_b_id || null,
      pos_x: ps[i]?.pos_x ?? null,
      pos_y: ps[i]?.pos_y ?? null,
    }));

    setGenogramas((prev) => [copia, ...prev]);
    setConteos((prev) => ({ ...prev, [copia.id]: personasCopia.length }));
    abrirLocal(copia.id, personasCopia, relsNuevas);
    setEstadoGuardado('saved');
    return copia.id;
  };

  const actualizarGenograma = (patch) => {
    const id = activoRef.current;
    if (!id) return;
    setGenogramas((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...patch, updated_date: new Date().toISOString() } : g)),
    );
    guardarGenograma(id, patch);
  };

  /* ------------------------- Personas y vínculos ------------------------- */

  const addPerson = (attrs = {}) => {
    const id = nuevoId();
    const persona = { ...PERSONA_BASE, ...attrs, id, genogram_id: activoRef.current };
    aplicar([...personasRef.current, persona], relacionesRef.current);
    return id;
  };

  const updatePerson = (id, patch) =>
    aplicar(personasRef.current.map((p) => (p.id === id ? { ...p, ...patch } : p)), relacionesRef.current);

  const setPacienteUnico = (id) =>
    aplicar(personasRef.current.map((p) => ({ ...p, paciente_identificado: p.id === id })), relacionesRef.current);

  const deletePerson = (id, modo = 'desvincular') => {
    let ids = [id];
    if (modo === 'cascada') {
      ids = [];
      const pendientes = [id];
      while (pendientes.length) {
        const actual = pendientes.pop();
        if (ids.includes(actual)) continue;
        ids.push(actual);
        personasRef.current.forEach((p) => {
          if (p.progenitor_a_id === actual || p.progenitor_b_id === actual) pendientes.push(p.id);
        });
      }
    }
    const quedan = personasRef.current
      .filter((p) => !ids.includes(p.id))
      .map((p) => ({
        ...p,
        progenitor_a_id: ids.includes(p.progenitor_a_id) ? null : p.progenitor_a_id,
        progenitor_b_id: ids.includes(p.progenitor_b_id) ? null : p.progenitor_b_id,
      }));
    aplicar(quedan, relacionesRef.current.filter((r) => !ids.includes(r.persona_a) && !ids.includes(r.persona_b)));
  };

  const addRelationship = (attrs) => {
    const id = nuevoId();
    const rel = {
      id,
      genogram_id: activoRef.current,
      tipo: 'pareja',
      subtipo: 'matrimonio',
      ano_inicio: null,
      ano_fin: null,
      nota: '',
      ...attrs,
    };
    aplicar(personasRef.current, [...relacionesRef.current, rel]);
    return id;
  };

  const updateRelationship = (id, patch) =>
    aplicar(
      personasRef.current,
      relacionesRef.current.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );

  const deleteRelationship = (id) =>
    aplicar(personasRef.current, relacionesRef.current.filter((r) => r.id !== id));

  // Lote del asistente de IA: entra como un solo paso (deshacer disponible).
  const agregarLote = (nuevasPersonas = [], nuevasRelaciones = []) => {
    const mapa = {};
    const creadas = nuevasPersonas.map(({ ref, ...resto }) => {
      const id = nuevoId();
      if (ref) mapa[ref] = id;
      return { ...PERSONA_BASE, ...resto, id, genogram_id: activoRef.current };
    });
    const resolver = (valor) => (valor && mapa[valor] ? mapa[valor] : valor);
    const personasFinales = creadas.map((p) => ({
      ...p,
      progenitor_a_id: p.progenitor_a_id ? resolver(p.progenitor_a_id) : null,
      progenitor_b_id: p.progenitor_b_id ? resolver(p.progenitor_b_id) : null,
    }));
    const relacionesFinales = nuevasRelaciones
      .map(({ tipo, subtipo, a, b, ano_inicio, ano_fin, nota }) => ({
        id: nuevoId(),
        genogram_id: activoRef.current,
        persona_a: resolver(a),
        persona_b: resolver(b),
        tipo: tipo || 'pareja',
        subtipo: subtipo || 'matrimonio',
        ano_inicio: ano_inicio ?? null,
        ano_fin: ano_fin ?? null,
        nota: nota || '',
      }))
      .filter((r) => r.persona_a && r.persona_b && String(r.persona_a) !== String(r.persona_b));
    aplicar(
      [...personasRef.current, ...personasFinales],
      [...relacionesRef.current, ...relacionesFinales],
    );
    return { personas: personasFinales.length, relaciones: relacionesFinales.length };
  };

  const moverPersona = (id, x, y) => {
    const siguientes = personasRef.current.map((p) =>
      p.id === id ? { ...p, pos_x: Math.round(x), pos_y: Math.round(y) } : p,
    );
    aplicar(siguientes, relacionesRef.current, false);
  };

  const iniciarArrastre = () => { arrastrandoRef.current = true; };

  // Un arrastre = un paso de deshacer y un solo guardado.
  const terminarArrastre = () => {
    if (!arrastrandoRef.current) return;
    arrastrandoRef.current = false;
    empujarEstado({ personas: personasRef.current, relaciones: relacionesRef.current });
    sincronizar();
  };

  /** Fija el acomodo actual (guiado) como posiciones manuales para poder mover sin saltos. */
  const congelarPosiciones = (extra = {}) =>
    personasRef.current.map((p) => {
      const q = posRef.current[p.id];
      const destino = extra[p.id];
      if (destino) return { ...p, pos_x: Math.round(destino.x), pos_y: Math.round(destino.y) };
      if (!q) return p;
      return { ...p, pos_x: Math.round(q.x), pos_y: Math.round(q.y) };
    });

  /** Pasa a modo Libre guardando las posiciones actuales de todas las personas. */
  const activarLibre = () => {
    if (!activoRef.current || activo?.modo === 'libre') return;
    aplicar(congelarPosiciones(), relacionesRef.current);
    actualizarGenograma({ modo: 'libre' });
  };

  /** Mueve a una persona con el teclado (un solo paso de deshacer). */
  const moverConTeclado = (id, dx, dy) => {
    if (!id) return;
    const actual = posRef.current[id];
    if (!actual) return;
    const destino = { [id]: { x: actual.x + dx, y: actual.y + dy } };
    aplicar(congelarPosiciones(destino), relacionesRef.current);
    if (activo?.modo !== 'libre') actualizarGenograma({ modo: 'libre' });
  };

  /** Borra las posiciones manuales y vuelve al acomodo automático (Guiado). */
  const acomodarAutomatico = () => {
    aplicar(
      personasRef.current.map((p) => ({ ...p, pos_x: null, pos_y: null })),
      relacionesRef.current,
    );
    actualizarGenograma({ modo: 'guiado' });
  };

  /** Devuelve solo a esa persona a su lugar automático. */
  const soltarPosicion = (id) =>
    aplicar(
      personasRef.current.map((p) => (p.id === id ? { ...p, pos_x: null, pos_y: null } : p)),
      relacionesRef.current,
    );

  const undo = () => {
    if (indiceRef.current <= 0) return;
    indiceRef.current -= 1;
    const snap = mapearSnapshot(estadosRef.current[indiceRef.current]);
    aplicar(snap.personas, snap.relaciones, false);
    setHistMeta({ canUndo: indiceRef.current > 0, canRedo: indiceRef.current < estadosRef.current.length - 1 });
  };

  const redo = () => {
    if (indiceRef.current >= estadosRef.current.length - 1) return;
    indiceRef.current += 1;
    const snap = mapearSnapshot(estadosRef.current[indiceRef.current]);
    aplicar(snap.personas, snap.relaciones, false);
    setHistMeta({ canUndo: indiceRef.current > 0, canRedo: indiceRef.current < estadosRef.current.length - 1 });
  };

  const pos = useMemo(() => {
    const auto = computeLayout(personas, relaciones);
    if (activo?.modo === 'libre') {
      const salida = {};
      personas.forEach((p) => {
        const a = auto[p.id] || { x: 0, y: 0 };
        salida[p.id] = { x: p.pos_x ?? a.x, y: p.pos_y ?? a.y };
      });
      posRef.current = salida;
      return salida;
    }
    // Modo guiado: las personas sueltas (sin parentesco) conservan su posición manual.
    const conParentesco = new Set();
    personas.forEach((p) => {
      if (p.progenitor_a_id || p.progenitor_b_id) conParentesco.add(p.id);
      if (p.progenitor_a_id) conParentesco.add(p.progenitor_a_id);
      if (p.progenitor_b_id) conParentesco.add(p.progenitor_b_id);
    });
    relaciones.forEach((r) => {
      conParentesco.add(r.persona_a);
      conParentesco.add(r.persona_b);
    });
    const salida = { ...auto };
    personas.forEach((p) => {
      if (!conParentesco.has(p.id) && p.pos_x != null && p.pos_y != null) {
        salida[p.id] = { x: p.pos_x, y: p.pos_y };
      }
    });
    posRef.current = salida;
    return salida;
  }, [personas, relaciones, activo?.modo]);

  const contarPersonas = (id) =>
    datosRef.current[id] ? datosRef.current[id].personas.length : (conteos[id] || 0);

  return {
    genogramas,
    activo,
    activoId,
    personas,
    relaciones,
    pos,
    cargando,
    estadoGuardado,
    canUndo: histMeta.canUndo,
    canRedo: histMeta.canRedo,
    versionDatos,
    mapaIds,
    contarPersonas,
    selectGenograma,
    crearGenograma,
    crearEjemplo,
    eliminarGenograma,
    duplicarGenograma,
    actualizarGenograma,
    addPerson,
    updatePerson,
    setPacienteUnico,
    deletePerson,
    addRelationship,
    updateRelationship,
    deleteRelationship,
    agregarLote,
    moverPersona,
    iniciarArrastre,
    terminarArrastre,
    activarLibre,
    moverConTeclado,
    acomodarAutomatico,
    soltarPosicion,
    undo,
    redo,
  };
}