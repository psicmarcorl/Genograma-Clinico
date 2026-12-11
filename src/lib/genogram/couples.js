import { TAM } from './constants';

/** Distancia entre los centros de dos personas enlazadas como pareja. */
export const SEP = 82;

const MEDIO = TAM.simbolo / 2;
const NIVEL_BASE = 14; // primera línea de desvío por debajo del símbolo
const NIVEL_PASO = 10; // cada pareja adicional usa un nivel 10 px más abajo

/** Lado hacia el que se dibujan las parejas de una persona: 1 derecha, -1 izquierda. */
export function ladoParejas(persona) {
  const femenino = persona && (persona.identidad === 'mujer' || persona.identidad === 'mujer_trans');
  return femenino ? -1 : 1;
}

/** Vínculo vigente: sin año de fin y sin separación ni divorcio. */
export function esVigente(rel) {
  return !rel.ano_fin && rel.subtipo !== 'separacion' && rel.subtipo !== 'divorcio';
}

/**
 * Antigüedad del vínculo, del más antiguo al más reciente: primero el año de
 * inicio y, si falta, el orden en que se agregaron (`orden` = id → posición).
 * El vínculo vigente queda siempre al final, como el más reciente.
 */
export function comparadorAntiguedad(orden = {}) {
  return (a, b) => {
    const vigenteA = esVigente(a) ? 1 : 0;
    const vigenteB = esVigente(b) ? 1 : 0;
    if (vigenteA !== vigenteB) return vigenteA - vigenteB;

    const inicioA = a.ano_inicio == null ? 9999 : Number(a.ano_inicio);
    const inicioB = b.ano_inicio == null ? 9999 : Number(b.ano_inicio);
    if (inicioA !== inicioB) return inicioA - inicioB;

    const agregadoA = orden[a.id] ?? 0;
    const agregadoB = orden[b.id] ?? 0;
    if (agregadoA !== agregadoB) return agregadoA - agregadoB;

    return String(a.id || '').localeCompare(String(b.id || ''));
  };
}

/**
 * Nivel de desvío de cada vínculo de pareja que no es adyacente.
 * Los vínculos que tienen símbolos en medio se dibujan por debajo de la fila,
 * cada uno en un nivel propio, de modo que las líneas no se superpongan.
 */
export function nivelesDesvio(parejas, pos) {
  const necesitan = [];
  (parejas || []).forEach((r) => {
    const a = pos[r.persona_a];
    const b = pos[r.persona_b];
    if (!a || !b || Math.abs(a.y - b.y) > 1) return;
    const izq = Math.min(a.x, b.x);
    const der = Math.max(a.x, b.x);
    const enMedio = Object.entries(pos).some(([id, p]) => (
      id !== r.persona_a && id !== r.persona_b &&
      Math.abs(p.y - a.y) < 1 && p.x > izq + 1 && p.x < der - 1
    ));
    if (enMedio) necesitan.push({ rel: r, ancho: der - izq });
  });

  necesitan.sort((x, y) => x.ancho - y.ancho || String(x.rel.id).localeCompare(String(y.rel.id)));
  return Object.fromEntries(necesitan.map((n, i) => [n.rel.id, i]));
}

/**
 * Geometría de un vínculo de pareja.
 * Adyacente: recta entre los dos centros. Con parejas en medio: sale por debajo
 * del símbolo, corre horizontal por debajo de los intermedios y sube al otro símbolo.
 */
export function geometriaPareja(rel, pos, niveles = {}, pad = TAM.separacionPareja, recto = false) {
  const a = pos[rel.persona_a];
  const b = pos[rel.persona_b];
  if (!a || !b) return null;

  // Modo libre: la línea une los centros de las dos personas, sin desvíos.
  if (recto) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const largo = Math.hypot(dx, dy) || 1;
    const ux = dx / largo;
    const uy = dy / largo;
    return {
      desvio: false,
      fila: Math.min(a.y, b.y),
      mx: (a.x + b.x) / 2,
      my: (a.y + b.y) / 2,
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      ux,
      uy,
      px: -uy,
      py: ux,
      largo,
      d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
    };
  }

  const nivel = niveles[rel.id];

  if (nivel === undefined) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const largo = Math.hypot(dx, dy) || 1;
    const ux = dx / largo;
    const uy = dy / largo;
    const x1 = a.x + ux * pad;
    const y1 = a.y + uy * pad;
    const x2 = b.x - ux * pad;
    const y2 = b.y - uy * pad;
    return {
      desvio: false,
      fila: a.y,
      mx: (x1 + x2) / 2,
      my: (y1 + y2) / 2,
      x1, y1, x2, y2,
      ux, uy,
      px: -uy,
      py: ux,
      largo,
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
    };
  }

  const fila = Math.max(a.y, b.y);
  const my = fila + MEDIO + NIVEL_BASE + NIVEL_PASO * nivel;
  const ux = Math.sign(b.x - a.x) || 1;
  return {
    desvio: true,
    fila,
    mx: (a.x + b.x) / 2,
    my,
    x1: a.x,
    y1: a.y + MEDIO,
    x2: b.x,
    y2: b.y + MEDIO,
    ux,
    uy: 0,
    px: 0,
    py: ux,
    largo: Math.abs(b.x - a.x),
    d: `M ${a.x} ${a.y + MEDIO} V ${my} H ${b.x} V ${b.y + MEDIO}`,
  };
}