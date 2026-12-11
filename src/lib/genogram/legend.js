export const LEGEND_SECTIONS = [
  {
    titulo: 'Personas y género',
    items: [
      { art: 'hombre', label: 'Hombre' },
      { art: 'mujer', label: 'Mujer' },
      { art: 'hombre_trans', label: 'Hombre trans' },
      { art: 'mujer_trans', label: 'Mujer trans' },
      { art: 'no_binario', label: 'No binario' },
      { art: 'intersex', label: 'Intersex' },
      { art: 'no_especificado', label: 'No especificado' },
      { art: 'personalizada', label: 'Personalizada (forma y etiqueta a elección)' },
    ],
  },
  {
    titulo: 'Eventos y estados',
    items: [
      { art: 'fallecido', label: 'Fallecido/a' },
      { art: 'paciente', label: 'Paciente identificado' },
      { art: 'embarazo', label: 'Embarazo' },
      { art: 'aborto', label: 'Aborto espontáneo' },
      { art: 'adopcion', label: 'Persona adoptada' },
    ],
  },
  {
    titulo: 'Condiciones',
    items: [
      { art: 'cond_fisica', label: 'Enfermedad física (mitad izquierda)' },
      { art: 'cond_mental', label: 'Salud mental (mitad derecha)' },
      { art: 'cond_adicciones', label: 'Adicciones (mitad inferior)' },
      { art: 'cond_multi', label: 'Se pueden combinar' },
    ],
  },
  {
    titulo: 'Vínculos de pareja y filiación',
    items: [
      { art: 'matrimonio', label: 'Matrimonio' },
      { art: 'union_libre', label: 'Unión libre' },
      { art: 'separacion', label: 'Separación' },
      { art: 'divorcio', label: 'Divorcio' },
      { art: 'hijo', label: 'Hijo/a biológico/a (línea continua)' },
      { art: 'hijo_adoptivo', label: 'Hijo/a adoptivo/a (línea discontinua)' },
    ],
  },
  {
    titulo: 'Relaciones emocionales',
    items: [
      { art: 'cercana', label: 'Cercana' },
      { art: 'fusionada', label: 'Fusionada' },
      { art: 'distante', label: 'Distante' },
      { art: 'conflictiva', label: 'Conflictiva' },
      { art: 'violenta', label: 'Violencia (flecha hacia quien la recibe)' },
      { art: 'ruptura', label: 'Ruptura' },
    ],
  },
];

export const NOTAS_USO = [
  'Notación basada en McGoldrick y Gerson, con ajustes para visibilizar identidades trans, no binarias e intersex.',
  'No existe un estándar único para esas identidades, por eso los símbolos de género son editables.',
  'El sexo asignado al nacer es un dato opcional y viene oculto por defecto.',
];