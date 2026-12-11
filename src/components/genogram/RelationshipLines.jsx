import { etiquetaVinculo } from '@/lib/genogram/labels';
import { emotionalPaths } from '@/lib/genogram/lines';
import { geometriaPareja } from '@/lib/genogram/couples';

/**
 * Línea de pareja con su subtipo y datos de vínculo.
 * Si hay otras parejas en medio, la línea baja, corre por debajo de los
 * símbolos intermedios y sube al símbolo de la pareja, en su propio nivel.
 */
export function CoupleLine({ rel, pos, color, niveles = {}, pad, libre = false }) {
  const geo = geometriaPareja(rel, pos, niveles, libre ? undefined : pad, libre);
  if (!geo) return null;

  const discontinua = rel.subtipo === 'union_libre' ? '7 5' : undefined;
  const desplazamientos = rel.subtipo === 'separacion' ? [0] : rel.subtipo === 'divorcio' ? [-6, 6] : [];
  const marca = (d) => {
    const cx = geo.mx + geo.ux * d;
    const cy = geo.my + geo.uy * d;
    return `M ${cx + geo.px * 7} ${cy + geo.py * 7} L ${cx - geo.px * 7} ${cy - geo.py * 7}`;
  };
  const etiqueta = etiquetaVinculo(rel);

  return (
    <g>
      <path
        d={geo.d}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={discontinua}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {desplazamientos.map((d, i) => (
        <path key={i} d={marca(d)} stroke={color} strokeWidth={2} strokeLinecap="round" fill="none" />
      ))}
      {etiqueta && (
        <text
          x={geo.mx}
          y={geo.desvio ? geo.my - 7 : geo.my - 9}
          textAnchor="middle"
          fontSize={11}
          fill="#55655F"
          stroke="#FFFFFF"
          strokeWidth={3}
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          {etiqueta}
        </text>
      )}
    </g>
  );
}

/** Línea de filiación: baja de la pareja (o del progenitor) hasta la línea de hermanos. */
export function FilialLines({ groups, pos, color }) {
  return groups.map((g) => (
    <g key={g.clave}>
      <path d={`M ${g.px} ${g.py} V ${g.busY}`} stroke={color} strokeWidth={2} fill="none" />
      <path
        d={`M ${Math.min(g.px, g.minX)} ${g.busY} H ${Math.max(g.px, g.maxX)}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
      />
      {g.children.map((hijo) => (
        <path
          key={hijo.id}
          d={`M ${pos[hijo.id].x} ${g.busY} V ${pos[hijo.id].y - 30}`}
          stroke={color}
          strokeWidth={2}
          fill="none"
          strokeDasharray={hijo.adoptado ? '6 5' : undefined}
        />
      ))}
    </g>
  ));
}

/** Relación emocional entre dos personas. */
export function EmotionalLine({ rel, pos, color, markerId, pad = 36 }) {
  const a = pos[rel.persona_a];
  const b = pos[rel.persona_b];
  if (!a || !b) return null;
  if (rel.subtipo === 'ninguna') return null;
  const trazos = emotionalPaths(rel, a, b, pad);
  return (
    <g>
      {trazos.map((t, i) => (
        <path
          key={i}
          d={t.d}
          stroke={color}
          strokeWidth={t.width || 2}
          fill="none"
          strokeDasharray={t.dash}
          strokeLinecap={t.cap || 'round'}
          markerEnd={t.arrow ? `url(#${markerId})` : undefined}
        />
      ))}
    </g>
  );
}