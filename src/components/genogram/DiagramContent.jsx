import PersonSymbol from './PersonSymbol';
import { CoupleLine, EmotionalLine, FilialLines } from './RelationshipLines';
import { filialGroups, lineaRecta } from '@/lib/genogram/lines';
import { geometriaPareja, nivelesDesvio } from '@/lib/genogram/couples';

/**
 * Contenido del lienzo en SVG puro: sirve tanto para la app
 * como para la exportación (PNG, PDF e impresión).
 */
export default function DiagramContent({
  persons,
  relationships,
  palette,
  pos,
  selectedId,
  interactive = false,
  onPersonDown,
  onLineTap,
  vinculoFirst,
  markerId = 'rel-arrow',
  libre = false,
  draggingId = null,
  cursorPersona = 'grab',
}) {
  const color = palette.contorno;
  const parejas = (relationships || []).filter((r) => r.tipo === 'pareja' && pos[r.persona_a] && pos[r.persona_b]);
  const emocionales = (relationships || []).filter((r) => r.tipo === 'emocional' && pos[r.persona_a] && pos[r.persona_b]);
  const niveles = libre ? {} : nivelesDesvio(parejas, pos);
  const grupos = filialGroups(persons, pos, relationships, niveles, libre);

  return (
    <>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 Z" fill={color} />
        </marker>
      </defs>

      <FilialLines groups={grupos} pos={pos} color={color} />
      {parejas.map((r) => (
        <CoupleLine key={r.id} rel={r} pos={pos} color={color} niveles={niveles} libre={libre} />
      ))}
      {emocionales.map((r) => (
        <EmotionalLine key={r.id} rel={r} pos={pos} color={color} markerId={markerId} />
      ))}

      {interactive && (
        <g>
          {[...parejas, ...emocionales].map((r) => (
            <path
              key={`golpe-${r.id}`}
              d={r.tipo === 'pareja'
                ? (geometriaPareja(r, pos, niveles, undefined, libre) || { d: lineaRecta(pos[r.persona_a], pos[r.persona_b]) }).d
                : lineaRecta(pos[r.persona_a], pos[r.persona_b])}
              stroke="transparent"
              strokeWidth={18}
              fill="none"
              style={{ cursor: 'pointer' }}
              onPointerDown={(e) => { e.stopPropagation(); onLineTap && onLineTap(r); }}
            />
          ))}
        </g>
      )}

      {persons.map((persona) => {
        const p = pos[persona.id];
        if (!p) return null;
        return (
          <g key={persona.id} transform={`translate(${p.x},${p.y})`}>
            <PersonSymbol
              persona={persona}
              palette={palette}
              selected={String(selectedId) === String(persona.id)}
              dragging={String(draggingId) === String(persona.id)}
            />
            {String(vinculoFirst) === String(persona.id) && (
              <rect x={-40} y={-68} width={80} height={140} rx={16} fill="none" stroke="#0F6E68" strokeWidth={2} strokeDasharray="3 5" />
            )}
            {interactive && (
              <rect
                x={-40}
                y={-34}
                width={80}
                height={92}
                fill="none"
                pointerEvents="all"
                data-testid={`persona-${persona.id}`}
                style={{ cursor: cursorPersona }}
                onPointerDown={(e) => onPersonDown && onPersonDown(e, persona.id)}
              />
            )}
          </g>
        );
      })}
    </>
  );
}