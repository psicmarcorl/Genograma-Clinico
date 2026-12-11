export const COLORS = {
  fondo: '#F3F6F5',
  panel: '#FFFFFF',
  borde: '#D3DCDA',
  campo: '#7D8E8B',
  texto: '#1F2D2C',
  texto2: '#55655F',
  teal: '#0F6E68',
  tealOsc: '#0B5651',
  seleccion: '#E3F1EF',
  grid: '#C3CFCC',
};

export const PALETA_BASE = { contorno: '#1F2D2C', relleno: '#FFFFFF', sombreado: '#1F2D2C' };

export const PALETAS_PREDEF = [
  { id: 'clasico', nombre: 'Clásico', contorno: '#1F2D2C', sombreado: '#1F2D2C' },
  { id: 'verde', nombre: 'Verde azulado', contorno: '#0F6E68', sombreado: '#0F6E68' },
  { id: 'indigo', nombre: 'Índigo', contorno: '#3B4BA8', sombreado: '#3B4BA8' },
  { id: 'vino', nombre: 'Vino', contorno: '#8A2E4A', sombreado: '#8A2E4A' },
  { id: 'ambar', nombre: 'Ámbar', contorno: '#A15C07', sombreado: '#A15C07' },
];

export const IDENTIDADES = [
  { id: 'hombre', nombre: 'Hombre' },
  { id: 'mujer', nombre: 'Mujer' },
  { id: 'hombre_trans', nombre: 'Hombre trans' },
  { id: 'mujer_trans', nombre: 'Mujer trans' },
  { id: 'no_binario', nombre: 'No binario' },
  { id: 'intersex', nombre: 'Intersex' },
  { id: 'no_especificado', nombre: 'No especificado' },
  { id: 'personalizada', nombre: 'Personalizada' },
];

export const FORMAS = [
  { id: 'cuadrado', nombre: 'Cuadrado' },
  { id: 'circulo', nombre: 'Círculo' },
  { id: 'rombo', nombre: 'Rombo' },
  { id: 'hexagono', nombre: 'Hexágono' },
];

export const CONDICIONES = [
  { id: 'fisica', nombre: 'Enfermedad física', ejemplo: 'diabetes' },
  { id: 'mental', nombre: 'Salud mental', ejemplo: 'depresión' },
  { id: 'adicciones', nombre: 'Adicciones', ejemplo: 'alcohol' },
];

export const ESTADOS = [
  { id: 'vive', nombre: 'Vive' },
  { id: 'fallecido', nombre: 'Fallecido/a' },
];

export const SUBTIPOS_PAREJA = [
  { id: 'matrimonio', nombre: 'Matrimonio', descripcion: 'Vínculo legal o religioso' },
  { id: 'union_libre', nombre: 'Unión libre', descripcion: 'Convivencia sin formalizar' },
  { id: 'separacion', nombre: 'Separación', descripcion: 'Separados sin divorcio' },
  { id: 'divorcio', nombre: 'Divorcio', descripcion: 'Divorcio legal' },
];

export const SUBTIPOS_EMOCIONAL = [
  { id: 'cercana', nombre: 'Cercana', descripcion: 'Apoyo y confianza' },
  { id: 'fusionada', nombre: 'Fusionada', descripcion: 'Muy dependiente, límites difusos' },
  { id: 'distante', nombre: 'Distante', descripcion: 'Poco contacto o comunicación' },
  { id: 'conflictiva', nombre: 'Conflictiva', descripcion: 'Discusiones o tensión frecuente' },
  { id: 'violenta', nombre: 'Violencia', descripcion: 'La flecha apunta a quien la recibe' },
  { id: 'ruptura', nombre: 'Ruptura', descripcion: 'Sin contacto desde un año' },
];

export const TAM = {
  simbolo: 56,
  stroke: 2.5,
  fila: 180,
  columna: 150,
  separacionPareja: 30,
  bajadaHermandad: 42,
};

export const AVISO_PRIVACIDAD =
  'Usa iniciales o seudónimo del consultante. No captures nombres completos.';