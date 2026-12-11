import { TAM } from './constants';
import { SEP, comparadorAntiguedad, ladoParejas } from './couples';

const HUECO = 34; // separación mínima entre ramas hermanas
const HOLGURA = TAM.simbolo / 2 + 8; // medio símbolo + margen
const H = TAM.fila;

/**
 * Acomodo automático del modo Guiado.
 *
 * - Cada unidad reúne a una persona con todas sus parejas, actuales y anteriores.
 *   El miembro con más parejas (a igualdad, el primero agregado) es el ancla.
 * - Todas las parejas de una persona se dibujan de un mismo lado según su
 *   identidad: a la derecha si es hombre u hombre trans, a la izquierda si es
 *   mujer o mujer trans; cualquier otra identidad usa la derecha.
 * - Se ordenan por antigüedad hacia afuera: la más antigua queda pegada a la
 *   persona y la más reciente queda en el extremo.
 * - Los hijos de cada pareja cuelgan del punto medio de la línea de esa pareja,
 *   cada rama reserva el ancho de su subárbol y los padres se recentran sobre
 *   sus hijos.
 */
export function computeLayout(persons, relationships) {
  const posiciones = {};
  if (!persons || !persons.length) return posiciones;

  const porId = Object.fromEntries(persons.map((p) => [p.id, p]));
  const parejas = (relationships || []).filter(
    (r) => r.tipo === 'pareja' && porId[r.persona_a] && porId[r.persona_b],
  );

  /* ---------------- 1. Generaciones ---------------- */
  const gen = {};
  persons.forEach((p) => { gen[p.id] = 0; });
  for (let vuelta = 0; vuelta < persons.length + 2; vuelta += 1) {
    let cambio = false;
    persons.forEach((p) => {
      let g = 0;
      [p.progenitor_a_id, p.progenitor_b_id].forEach((pid) => {
        if (pid && porId[pid]) g = Math.max(g, gen[pid] + 1);
      });
      if (g > gen[p.id]) { gen[p.id] = g; cambio = true; }
    });
    parejas.forEach((r) => {
      const g = Math.max(gen[r.persona_a], gen[r.persona_b]);
      if (g > gen[r.persona_a] || g > gen[r.persona_b]) {
        gen[r.persona_a] = g;
        gen[r.persona_b] = g;
        cambio = true;
      }
    });
    if (!cambio) break;
  }

  /* ---------------- 2. Unidades (parejas conectadas) ---------------- */
  const raiz = {};
  persons.forEach((p) => { raiz[p.id] = p.id; });
  const buscar = (x) => (raiz[x] === x ? x : (raiz[x] = buscar(raiz[x])));
  parejas.forEach((r) => { raiz[buscar(r.persona_a)] = buscar(r.persona_b); });

  const unidad = {};
  const miembros = {};
  persons.forEach((p) => {
    const u = buscar(p.id);
    unidad[p.id] = u;
    (miembros[u] = miembros[u] || []).push(p);
  });


  /* ------ 3. Ancla, lado y antigüedad de las parejas de cada persona ------ */
  const ordenPersonas = Object.fromEntries(persons.map((p, i) => [p.id, i]));
  const ordenRelaciones = Object.fromEntries((relationships || []).map((r, i) => [r.id, i]));
  const antiguedad = comparadorAntiguedad(ordenRelaciones);

  const parejasDe = {};
  persons.forEach((p) => { parejasDe[p.id] = []; });
  parejas.forEach((r) => {
    parejasDe[r.persona_a].push({ otro: r.persona_b, rel: r });
    parejasDe[r.persona_b].push({ otro: r.persona_a, rel: r });
  });
  Object.values(parejasDe).forEach((lista) => {
    lista.sort((x, y) => antiguedad(x.rel, y.rel));
  });

  const desfase = {};
  Object.entries(miembros).forEach(([, lista]) => {
    const conPadres = lista.filter((m) =>
      [m.progenitor_a_id, m.progenitor_b_id].some((pid) => pid && porId[pid]),
    );
    // Coloca a las parejas de cada miembro en el lado que le corresponde,
    // por antigüedad y hacia afuera, partiendo de la persona ancla.
    const acomodar = (anclaId, reservar) => {
      const ranuras = { [anclaId]: 0 };
      const ocupadas = { 0: anclaId };
      const puestas = new Set([anclaId]);
      const siguiente = {}; // distancia mínima por la que sigue cada persona
      const cola = [anclaId];

      const libresEntre = (desde, hasta) => {
        const dir = Math.sign(hasta - desde);
        let libres = 0;
        for (let s = desde + dir; s !== hasta; s += dir) {
          if (ocupadas[s] === undefined) libres += 1;
        }
        return libres;
      };

      while (cola.length) {
        cola.sort((x, y) => parejasDe[y].length - parejasDe[x].length || ranuras[x] - ranuras[y]);
        const actual = cola.shift();
        const lado = ladoParejas(porId[actual]);

        parejasDe[actual].forEach(({ otro }) => {
          if (puestas.has(otro)) return;
          const haciaDentro = ladoParejas(porId[otro]) === -lado;
          const propias = parejasDe[otro].filter((p) => !puestas.has(p.otro)).length;
          const reserva = reservar && haciaDentro ? propias : 0;

          let desde = siguiente[actual] || 1;
          let elegida = null;
          let primeroLibre = null;
          const limite = desde + lista.length + reserva + 4;
          for (let paso = desde; paso <= limite && !elegida; paso += 1) {
            const s = ranuras[actual] + lado * paso;
            if (ocupadas[s] !== undefined) continue;
            if (!primeroLibre) primeroLibre = { ranura: s, paso };
            if (libresEntre(ranuras[actual], s) >= reserva) elegida = { ranura: s, paso };
          }
          if (!elegida) elegida = primeroLibre;

          ranuras[otro] = elegida.ranura;
          ocupadas[elegida.ranura] = otro;
          puestas.add(otro);
          cola.push(otro);
          siguiente[actual] = elegida.paso + 1 + (reservar && !haciaDentro ? propias : 0);
        });
      }
      return ranuras;
    };

    // Costo del acomodo: parejas del lado equivocado y antigüedad alterada,
    // pesando más a quien tiene más parejas.
    const costo = (ranuras) => {
      let total = 0;
      lista.forEach((m) => {
        const lado = ladoParejas(m);
        const serie = parejasDe[m.id]
          .filter(({ otro }) => ranuras[otro] !== undefined)
          .map(({ otro, rel }) => ({
            distancia: Math.abs(ranuras[otro] - ranuras[m.id]),
            desviada: Math.sign(ranuras[otro] - ranuras[m.id]) !== lado,
            rel,
          }))
          .sort((a, b) => a.distancia - b.distancia);
        serie.forEach((s) => { if (s.desviada) total += 100; });
        for (let i = 0; i < serie.length; i += 1) {
          for (let j = i + 1; j < serie.length; j += 1) {
            if (antiguedad(serie[i].rel, serie[j].rel) > 0) total += 1 + serie.length;
          }
        }
      });
      return total;
    };

    const candidatos = conPadres.length ? conPadres : lista;
    // Manda quien tiene más parejas; a igualdad, la primera persona agregada.
    // En una pareja del mismo género el ancla es la primera persona agregada.
    const mismoLado = candidatos.length > 1 &&
      candidatos.every((c) => ladoParejas(c) === ladoParejas(candidatos[0]));
    const porLlegada = (a, b) => (ordenPersonas[a.id] ?? 0) - (ordenPersonas[b.id] ?? 0) ||
      String(a.id).localeCompare(String(b.id));
    const porPrioridad = (a, b) => parejasDe[b.id].length - parejasDe[a.id].length || porLlegada(a, b);
    const ordenCandidatos = mismoLado
      ? [...candidatos].sort(porLlegada).slice(0, 1)
      : [...candidatos].sort(porPrioridad);

    let ranuras = null;
    let mejorCosto = Infinity;
    ordenCandidatos.slice(0, 4).forEach((c) => {
      [false, true].forEach((reservar) => {
        const propuesta = acomodar(c.id, reservar);
        const valor = costo(propuesta);
        if (valor < mejorCosto) { ranuras = propuesta; mejorCosto = valor; }
      });
    });

    const columnas = Object.keys(ranuras).map(Number);
    lista.forEach((m) => {
      if (ranuras[m.id] === undefined) {
        const final = Math.max(...columnas) + 1;
        ranuras[m.id] = final;
        columnas.push(final);
      }
      desfase[m.id] = ranuras[m.id] * SEP;
    });
  });

  /* ------------- 4. Grupos de hijos por pareja de progenitores ------------- */
  const grupos = {};
  persons.forEach((p) => {
    const padres = [p.progenitor_a_id, p.progenitor_b_id].filter((pid) => pid && porId[pid]);
    if (!padres.length) return;
    const clave = [...new Set(padres)].sort().join('|');
    const dueno = unidad[padres[0]];
    const lista = (grupos[dueno] = grupos[dueno] || []);
    let g = lista.find((x) => x.clave === clave);
    if (!g) {
      g = { clave, padres: [...new Set(padres)], dueno, hijos: [], unidades: [], union: 0 };
      lista.push(g);
    }
    g.hijos.push(p);
  });
  Object.values(grupos).forEach((lista) => {
    lista.forEach((g) => {
      g.hijos.sort(
        (a, b) => (a.ano_nacimiento || 9999) - (b.ano_nacimiento || 9999) ||
          String(a.id).localeCompare(String(b.id)),
      );
      g.hijos.forEach((h) => {
        const u = unidad[h.id];
        if (!g.unidades.includes(u)) g.unidades.push(u);
      });
      const propios = g.padres.filter((pid) => unidad[pid] === g.dueno);
      const base = propios.length ? propios : g.padres;
      g.union = base.reduce((s, pid) => s + (desfase[pid] ?? 0), 0) / base.length;
    });
    lista.sort((a, b) => a.union - b.union);
  });

  /* ---------------- 5. Colocación ---------------- */
  const filaOcupada = {};
  const colocada = {};
  const inicio = (y) => (filaOcupada[y] === undefined ? 0 : filaOcupada[y] + HUECO);
  const ocupar = (x, y) => {
    filaOcupada[y] = Math.max(filaOcupada[y] ?? -Infinity, x + HOLGURA);
  };
  const filaDe = (u) => Math.max(...miembros[u].map((m) => gen[m.id] || 0)) * H;

  const colocar = (u) => {
    if (colocada[u]) return colocada[u];
    const y = filaDe(u);
    const gs = grupos[u] || [];
    const desfases = miembros[u].map((m) => desfase[m.id]);
    const dMin = Math.min(...desfases);

    // (a) descendientes primero: así los padres pueden centrarse sobre ellos
    let izqH = Infinity;
    let derH = -Infinity;
    let cursor = inicio(y + H);
    const hijosColocados = [];
    const ajenos = [];
    gs.forEach((g) => {
      g.unidades.forEach((cu) => {
        if (colocada[cu]) {
          cursor = Math.max(cursor, colocada[cu].der + HUECO);
          return;
        }
        const sub = colocar(cu);
        cursor = Math.max(cursor, sub.der + HUECO);
        hijosColocados.push(sub);
      });
      g.hijos.forEach((h) => {
        const p = posiciones[h.id];
        if (!p) return;
        izqH = Math.min(izqH, p.x);
        derH = Math.max(derH, p.x);
      });
    });
    gs.forEach((g) => {
      g.unidades.forEach((cu) => {
        if (colocada[cu] && !hijosColocados.includes(colocada[cu])) ajenos.push(cu);
      });
    });

    // (b) el ancla queda bajo el centro de los hijos
    const union = gs.length ? gs.reduce((s, g) => s + g.union, 0) / gs.length : 0;
    const centroHijos = izqH === Infinity ? null : (izqH + derH) / 2;
    const minimo = inicio(y) + HOLGURA - dMin;
    let anclaX = centroHijos === null ? minimo : centroHijos - union;
    let corrimiento = 0;
    if (anclaX < minimo) {
      corrimiento = minimo - anclaX;
      anclaX = minimo;
    }
    if (corrimiento) {
      hijosColocados.forEach((sub) => {
        sub.ids.forEach((id) => { if (posiciones[id]) posiciones[id].x += corrimiento; });
        sub.izq += corrimiento;
        sub.der += corrimiento;
      });
    }

    miembros[u].forEach((m) => {
      posiciones[m.id] = { x: Math.round(anclaX + desfase[m.id]), y };
    });

    const ids = [];
    miembros[u].forEach((m) => {
      const p = posiciones[m.id];
      ocupar(p.x, p.y);
      ids.push(m.id);
    });
    hijosColocados.forEach((sub) => {
      sub.ids.forEach((id) => {
        const p = posiciones[id];
        if (!p) return;
        ocupar(p.x, p.y);
        ids.push(id);
      });
    });
    ajenos.forEach(() => {});

    let izq = Infinity;
    let der = -Infinity;
    ids.forEach((id) => {
      izq = Math.min(izq, posiciones[id].x - HOLGURA);
      der = Math.max(der, posiciones[id].x + HOLGURA);
    });
    colocada[u] = { izq, der, ids };
    return colocada[u];
  };

  const esRaiz = (u) => !miembros[u].some((m) =>
    [m.progenitor_a_id, m.progenitor_b_id].some((pid) => pid && porId[pid]));
  const edad = (u) => Math.min(...miembros[u].map((m) => m.ano_nacimiento || 9999));

  const unidades = Object.keys(miembros);
  unidades.filter(esRaiz).sort((a, b) => edad(a) - edad(b)).forEach((u) => colocar(u));
  unidades.filter((u) => !colocada[u]).forEach((u) => colocar(u));

  return posiciones;
}