/**
 * Genograma de ejemplo "Práctica de clase": 10 personas ficticias, 3 generaciones.
 */
export const EJEMPLO = {
  titulo: 'Práctica de clase',
  codigo_caso: 'CASO-EJEMPLO',
  personas: [
    { key: 'JL', iniciales: 'J.L.', ano_nacimiento: 1941, ano_fallecimiento: 2009, estado: 'fallecido', identidad: 'hombre' },
    { key: 'MR', iniciales: 'M.R.', ano_nacimiento: 1941, identidad: 'mujer' },
    { key: 'EG', iniciales: 'E.G.', ano_nacimiento: 1943, identidad: 'hombre', cond_adicciones: true, cond_adicciones_nota: 'alcohol' },
    { key: 'CP', iniciales: 'C.P.', ano_nacimiento: 1945, identidad: 'mujer' },
    { key: 'LL', iniciales: 'L.L.', ano_nacimiento: 1968, identidad: 'mujer_trans' },
    { key: 'RL', iniciales: 'R.L.', ano_nacimiento: 1971, identidad: 'hombre' },
    { key: 'PG', iniciales: 'P.G.', ano_nacimiento: 1974, identidad: 'mujer', cond_fisica: true, cond_fisica_nota: 'diabetes' },
    { key: 'TG', iniciales: 'T.G.', ano_nacimiento: 1979, identidad: 'no_binario' },
    { key: 'SL', iniciales: 'S.L.', ano_nacimiento: 1997, identidad: 'mujer' },
    { key: 'AL', iniciales: 'A.L.', ano_nacimiento: 2002, identidad: 'hombre_trans', paciente_identificado: true },
  ],
  filiaciones: [
    { hijo: 'LL', a: 'JL', b: 'MR' },
    { hijo: 'RL', a: 'JL', b: 'MR' },
    { hijo: 'PG', a: 'EG', b: 'CP' },
    { hijo: 'TG', a: 'EG', b: 'CP' },
    { hijo: 'SL', a: 'RL', b: 'PG' },
    { hijo: 'AL', a: 'RL', b: 'PG' },
  ],
  parejas: [
    { a: 'JL', b: 'MR', subtipo: 'matrimonio', ano_inicio: 1968 },
    { a: 'EG', b: 'CP', subtipo: 'matrimonio', ano_inicio: 1972 },
    { a: 'RL', b: 'PG', subtipo: 'separacion', ano_inicio: 1995, ano_fin: 2014 },
  ],
  emocionales: [
    { a: 'SL', b: 'AL', subtipo: 'cercana' },
    { a: 'LL', b: 'RL', subtipo: 'cercana' },
    { a: 'PG', b: 'TG', subtipo: 'distante' },
  ],
};

export const DATOS_GENOGRAMA = {
  notas: '',
  paleta_contorno: '#1F2D2C',
  paleta_relleno: '#FFFFFF',
  paleta_sombreado: '#1F2D2C',
  incluir_leyenda: false,
  modo: 'guiado',
};

export const PERSONA_BASE = {
  iniciales: '',
  ano_nacimiento: null,
  ano_fallecimiento: null,
  estado: 'vive',
  identidad: 'no_especificado',
  forma_personalizada: 'cuadrado',
  etiqueta_personalizada: '',
  sexo_al_nacer: '',
  mostrar_sexo_lienzo: false,
  paciente_identificado: false,
  cond_fisica: false,
  cond_fisica_nota: '',
  cond_mental: false,
  cond_mental_nota: '',
  cond_adicciones: false,
  cond_adicciones_nota: '',
  evento_embarazo: false,
  evento_aborto: false,
  adoptado: false,
  progenitor_a_id: null,
  progenitor_b_id: null,
  pos_x: null,
  pos_y: null,
  color_propio: '',
  notas: '',
};

/** Construye las personas y vínculos del ejemplo con ids temporales del genograma dado. */
export function materializarEjemplo(genogramId, crearId) {
  const ids = {};
  const personas = EJEMPLO.personas.map((p) => {
    const { key, ...resto } = p;
    const id = crearId();
    ids[key] = id;
    return { ...PERSONA_BASE, ...resto, id, genogram_id: genogramId };
  });

  EJEMPLO.filiaciones.forEach((f) => {
    const persona = personas.find((p) => p.id === ids[f.hijo]);
    persona.progenitor_a_id = ids[f.a] || null;
    persona.progenitor_b_id = ids[f.b] || null;
  });

  const parejas = EJEMPLO.parejas.map((r) => ({
    id: crearId(),
    genogram_id: genogramId,
    persona_a: ids[r.a],
    persona_b: ids[r.b],
    tipo: 'pareja',
    subtipo: r.subtipo,
    ano_inicio: r.ano_inicio ?? null,
    ano_fin: r.ano_fin ?? null,
  }));

  const emocionales = EJEMPLO.emocionales.map((r) => ({
    id: crearId(),
    genogram_id: genogramId,
    persona_a: ids[r.a],
    persona_b: ids[r.b],
    tipo: 'emocional',
    subtipo: r.subtipo,
    ano_inicio: null,
    ano_fin: null,
  }));

  return { personas, relaciones: [...parejas, ...emocionales] };
}