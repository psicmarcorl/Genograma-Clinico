import { geometriaPareja, nivelesDesvio } from './couples';

const clavePar = (a, b) => [a, b].sort().join('|');

/**
 * Grupo de hermanos que comparten los mismos progenitores.
 * La bajada sale del medio de la línea de esa pareja concreta: si la línea
 * esquiva otras parejas, arranca del tramo horizontal, ya por debajo de los símbolos.
 */
export function filialGroups(persons, pos, relationships = [], niveles, recto = false) {
  const porId = Object.fromEntries(persons.map((p) => [p.id, p]));
  const parejas = (relationships || []).filter((r) => r.tipo === 'pareja');
  const mapaPareja = {};
  parejas.forEach((r) => { mapaPareja[clavePar(r.persona_a, r.persona_b)] = r; });
  const nivelesFinal = niveles || nivelesDesvio(parejas, pos);

  const grupos = {};
  persons.forEach((hijo) => {
    const padres = [hijo.progenitor_a_id, hijo.progenitor_b_id].filter((pid) => pid && porId[pid] && pos[pid]);
    if (!padres.length) return;
    const clave = [...new Set(padres)].sort().join('|');
    if (!grupos[clave]) grupos[clave] = [];
    grupos[clave].push(hijo);
  });

  return Object.entries(grupos).map(([clave, hijos]) => {
    const ids = clave.split('|');
    const puntos = ids.map((id) => pos[id]);
    const rel = ids.length === 2 ? mapaPareja[clave] : null;
    const geo = rel ? geometriaPareja(rel, pos, nivelesFinal, undefined, recto) : null;
    let px = geo ? geo.mx : puntos[0].x;
    const py = geo ? geo.my : puntos[0].y;

    // Si el medio de la línea cae sobre otro símbolo de la fila, se corre a un
    // costado para que la bajada no parezca colgar de esa persona.
    if (geo && geo.desvio) {
      const enFila = Object.entries(pos)
        .filter(([id, p]) => !ids.includes(id) && Math.abs(p.y - geo.fila) < 1)
        .map(([, p]) => p.x);
      const cerca = (x) => enFila.some((cx) => Math.abs(cx - x) < 14);
      if (cerca(px)) {
        const opciones = [px + 34, px - 34];
        const libre = opciones.find((x) => !cerca(x) &&
          x > Math.min(...puntos.map((p) => p.x)) + 8 &&
          x < Math.max(...puntos.map((p) => p.x)) - 8);
        if (libre !== undefined) px = libre;
      }
    }
    const ordenados = [...hijos].sort(
      (a, b) => (a.ano_nacimiento || 0) - (b.ano_nacimiento || 0),
    );
    const ejeX = ordenados.map((h) => pos[h.id].x);
    const busY = Math.min(...ordenados.map((h) => pos[h.id].y)) - 42;
    return {
      clave,
      px,
      py,
      busY,
      minX: Math.min(...ejeX),
      maxX: Math.max(...ejeX),
      children: ordenados,
    };
  });
}

export function lineaRecta(a, b) {
  return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
}

/** Trazos de las relaciones emocionales. */
export function emotionalPaths(rel, a, b, pad = 32) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const largo = Math.hypot(dx, dy) || 1;
  const ux = dx / largo;
  const uy = dy / largo;
  const px = -uy;
  const py = ux;
  const x1 = a.x + ux * pad;
  const y1 = a.y + uy * pad;
  const x2 = b.x - ux * pad;
  const y2 = b.y - uy * pad;
  const desplazada = (off) =>
    `M ${(x1 + px * off).toFixed(1)} ${(y1 + py * off).toFixed(1)} L ${(x2 + px * off).toFixed(1)} ${(y2 + py * off).toFixed(1)}`;

  switch (rel.subtipo) {
    case 'cercana':
      return [{ d: desplazada(-3.5) }, { d: desplazada(3.5) }];
    case 'fusionada':
      return [{ d: desplazada(-5.5) }, { d: desplazada(0) }, { d: desplazada(5.5) }];
    case 'distante':
      return [{ d: desplazada(0), dash: '0.6 7', width: 3, cap: 'round' }];
    case 'conflictiva':
    case 'violenta': {
      const pasos = 10;
      const amp = 5;
      const puntos = [];
      for (let i = 0; i <= pasos; i += 1) {
        const t = i / pasos;
        const off = i === 0 || i === pasos ? 0 : (i % 2 === 0 ? amp : -amp);
        puntos.push([
          x1 + (x2 - x1) * t + px * off,
          y1 + (y2 - y1) * t + py * off,
        ]);
      }
      const d = `M ${puntos.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')}`;
      return [{ d, arrow: rel.subtipo === 'violenta' }];
    }
    case 'ruptura': {
      const tramos = [[0, 0.37], [0.45, 0.55], [0.63, 1]];
      return tramos.map(([t0, t1]) => ({
        d: `M ${(x1 + (x2 - x1) * t0).toFixed(1)} ${(y1 + (y2 - y1) * t0).toFixed(1)} L ${(x1 + (x2 - x1) * t1).toFixed(1)} ${(y1 + (y2 - y1) * t1).toFixed(1)}`,
      }));
    }
    default:
      return [{ d: desplazada(0) }];
  }
}