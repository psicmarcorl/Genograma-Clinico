/** Umbral (px de pantalla) antes de considerar que un toque es un arrastre. */
export const UMBRAL_ARRASTRE = 6;
/** Paso del imán a cuadrícula. */
export const PASO_CUADRICULA = 22;
/** Distancia (px de diagrama) para mostrar guías de alineación. */
export const TOLERANCIA_GUIA = 6;

/** Convierte coordenadas del puntero a coordenadas del diagrama (zoom + desplazamiento). */
export function aCoordenadasMundo(clientX, clientY, rect, vista) {
  const k = vista?.k || 1;
  return {
    x: (clientX - rect.left - (vista?.x || 0)) / k,
    y: (clientY - rect.top - (vista?.y || 0)) / k,
  };
}

/**
 * Posición final de un arrastre: aplica el imán a cuadrícula y después las
 * guías de alineación (misma altura o mismo eje vertical de otro símbolo).
 */
export function ajustarPosicion(
  x,
  y,
  { iman = false, otros = [], paso = PASO_CUADRICULA, tolerancia = TOLERANCIA_GUIA } = {},
) {
  let nx = iman ? Math.round(x / paso) * paso : x;
  let ny = iman ? Math.round(y / paso) * paso : y;
  const guias = [];

  const ejeX = otros.find((o) => Math.abs(o.x - nx) <= tolerancia);
  const ejeY = otros.find((o) => Math.abs(o.y - ny) <= tolerancia);
  if (ejeX) {
    nx = ejeX.x;
    guias.push({ eje: 'x', valor: ejeX.x });
  }
  if (ejeY) {
    ny = ejeY.y;
    guias.push({ eje: 'y', valor: ejeY.y });
  }

  return { x: Math.round(nx), y: Math.round(ny), guias };
}

const DIRECCIONES = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [-1, 1], [1, -1], [-1, -1],
];

/**
 * Primer hueco libre cerca del punto preferido, sin encimarse con otros símbolos.
 * Recorre anillos de candidatos alrededor del punto hasta encontrar espacio.
 */
export function buscarHueco(preferido, ocupados = [], radio = { x: 88, y: 96 }) {
  const libre = (x, y) =>
    !ocupados.some((o) => Math.abs(o.x - x) < radio.x && Math.abs(o.y - y) < radio.y);
  const redondo = (x, y) => ({ x: Math.round(x), y: Math.round(y) });

  if (libre(preferido.x, preferido.y)) return redondo(preferido.x, preferido.y);

  for (let anillo = 1; anillo <= 10; anillo += 1) {
    for (const [dx, dy] of DIRECCIONES) {
      const x = preferido.x + dx * radio.x * anillo;
      const y = preferido.y + dy * radio.y * anillo;
      if (libre(x, y)) return redondo(x, y);
    }
  }
  return redondo(preferido.x, preferido.y);
}