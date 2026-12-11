import { IDENTIDADES, SUBTIPOS_PAREJA, SUBTIPOS_EMOCIONAL } from './constants';

export const anoActual = () => new Date().getFullYear();

/** Edad calculada, o años de vida si falleció (ej. "1941–2009"). */
export function edadCorta(persona) {
  if (!persona) return '';
  if (persona.estado === 'fallecido' && persona.ano_fallecimiento) {
    return `${persona.ano_nacimiento || '—'}–${persona.ano_fallecimiento}`;
  }
  if (persona.ano_nacimiento) return String(anoActual() - persona.ano_nacimiento);
  return '';
}

export function edadTexto(persona) {
  if (!persona) return '';
  if (persona.estado === 'fallecido') {
    const rango = edadCorta(persona);
    if (!rango) return 'Fallecido/a';
    return `${rango} (años de vida)`;
  }
  if (persona.ano_nacimiento) return `${edadCorta(persona)} años`;
  return 'Edad sin registrar';
}

/** Edad que se dibuja dentro del símbolo (edad al fallecer si murió). */
export function edadCentro(persona) {
  if (!persona) return '';
  if (!persona.ano_nacimiento) return '?';
  if (persona.estado === 'fallecido') {
    if (!persona.ano_fallecimiento) return '?';
    return String(Math.max(0, persona.ano_fallecimiento - persona.ano_nacimiento));
  }
  return String(Math.max(0, anoActual() - persona.ano_nacimiento));
}

/** Años de vida para el pie del símbolo: «1941–2009». */
export function aniosVida(persona) {
  if (!persona || persona.estado !== 'fallecido' || !persona.ano_fallecimiento) return '';
  return `${persona.ano_nacimiento || '—'}–${persona.ano_fallecimiento}`;
}

export function notasCondiciones(persona) {
  if (!persona) return '';
  const notas = [];
  if (persona.cond_fisica && persona.cond_fisica_nota) notas.push(persona.cond_fisica_nota);
  if (persona.cond_mental && persona.cond_mental_nota) notas.push(persona.cond_mental_nota);
  if (persona.cond_adicciones && persona.cond_adicciones_nota) notas.push(persona.cond_adicciones_nota);
  return notas.join(', ');
}

export function nombreCorto(persona) {
  return persona?.iniciales?.trim() || 'Sin iniciales';
}

export function nombreIdentidad(persona) {
  if (!persona) return '';
  if (persona.identidad === 'personalizada') {
    return persona.etiqueta_personalizada?.trim() || 'Personalizada';
  }
  return IDENTIDADES.find((i) => i.id === persona.identidad)?.nombre || 'No especificado';
}

/** Datos de vínculo sobre la línea de pareja: "m. 1995 · s. 2014". */
export function etiquetaVinculo(rel) {
  if (!rel) return '';
  const partes = [];
  if (rel.subtipo === 'matrimonio') {
    if (rel.ano_inicio) partes.push(`m. ${rel.ano_inicio}`);
  } else if (rel.subtipo === 'union_libre') {
    if (rel.ano_inicio) partes.push(`u. ${rel.ano_inicio}`);
  } else if (rel.subtipo === 'separacion') {
    if (rel.ano_inicio) partes.push(`m. ${rel.ano_inicio}`);
    if (rel.ano_fin) partes.push(`s. ${rel.ano_fin}`);
  } else if (rel.subtipo === 'divorcio') {
    if (rel.ano_inicio) partes.push(`m. ${rel.ano_inicio}`);
    if (rel.ano_fin) partes.push(`d. ${rel.ano_fin}`);
  }
  return partes.join(' · ');
}

export function nombreSubtipo(rel) {
  if (!rel) return '';
  return rel.tipo === 'pareja'
    ? SUBTIPOS_PAREJA.find((s) => s.id === rel.subtipo)?.nombre || ''
    : SUBTIPOS_EMOCIONAL.find((s) => s.id === rel.subtipo)?.nombre || '';
}

export function editadoTexto(genograma) {
  const fecha = genograma?.updated_date;
  if (!fecha) return 'Sin ediciones';
  const dias = Math.floor((Date.now() - new Date(fecha).getTime()) / 86400000);
  if (dias <= 0) return 'Editado hoy';
  if (dias === 1) return 'Editado ayer';
  if (dias < 30) return `Editado hace ${dias} días`;
  return `Editado el ${new Date(fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}`;
}