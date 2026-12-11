import { useId } from 'react';

const X1 = 6;
const X2 = 78;
const Y = 18;
const GROSOR = 2.2;

const tramo = (t0, t1) =>
  `M ${(X1 + (X2 - X1) * t0).toFixed(1)} ${Y} L ${(X1 + (X2 - X1) * t1).toFixed(1)} ${Y}`;

function zigzag(pasos = 10, amplitud = 5) {
  const puntos = [];
  for (let i = 0; i <= pasos; i += 1) {
    const t = i / pasos;
    const desvio = i === 0 || i === pasos ? 0 : i % 2 === 0 ? amplitud : -amplitud;
    puntos.push(`${(X1 + (X2 - X1) * t).toFixed(1)} ${(Y + desvio).toFixed(1)}`);
  }
  return `M ${puntos.join(' L ')}`;
}

/**
 * Símbolo de línea de un vínculo, dibujado en SVG de 84 × 36 px
 * con el mismo trazo que el lienzo.
 */
export default function LineSymbol({ subtipo, color = '#1F2D2C', width = 84, height = 36 }) {
  const sufijo = useId().replace(/[^a-zA-Z0-9]/g, '');
  const flechaId = `flecha-${sufijo}`;
  const trazo = { fill: 'none', stroke: color, strokeWidth: GROSOR, strokeLinecap: 'round' };

  let dibujo;
  switch (subtipo) {
    case 'union_libre':
      dibujo = <path d={tramo(0, 1)} {...trazo} strokeDasharray="7 5" />;
      break;
    case 'separacion':
      dibujo = (
        <>
          <path d={tramo(0, 1)} {...trazo} />
          <path d={`M 38 ${Y + 8} L 46 ${Y - 8}`} {...trazo} />
        </>
      );
      break;
    case 'divorcio':
      dibujo = (
        <>
          <path d={tramo(0, 1)} {...trazo} />
          <path d={`M 33 ${Y + 8} L 41 ${Y - 8}`} {...trazo} />
          <path d={`M 43 ${Y + 8} L 51 ${Y - 8}`} {...trazo} />
        </>
      );
      break;
    case 'cercana':
      dibujo = (
        <>
          <path d={`M ${X1} ${Y - 3} L ${X2} ${Y - 3}`} {...trazo} />
          <path d={`M ${X1} ${Y + 3} L ${X2} ${Y + 3}`} {...trazo} />
        </>
      );
      break;
    case 'fusionada':
      dibujo = (
        <>
          <path d={`M ${X1} ${Y - 5.5} L ${X2} ${Y - 5.5}`} {...trazo} />
          <path d={`M ${X1} ${Y} L ${X2} ${Y}`} {...trazo} />
          <path d={`M ${X1} ${Y + 5.5} L ${X2} ${Y + 5.5}`} {...trazo} />
        </>
      );
      break;
    case 'distante':
      dibujo = (
        <path
          d={tramo(0, 1)}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="0.6 7"
        />
      );
      break;
    case 'conflictiva':
      dibujo = <path d={zigzag()} {...trazo} />;
      break;
    case 'violenta':
      dibujo = (
        <>
          <defs>
            <marker
              id={flechaId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 Z" fill={color} />
            </marker>
          </defs>
          <path d={zigzag()} {...trazo} markerEnd={`url(#${flechaId})`} />
        </>
      );
      break;
    case 'ruptura':
      dibujo = (
        <>
          <path d={tramo(0, 0.37)} {...trazo} />
          <path d={tramo(0.45, 0.55)} {...trazo} />
          <path d={tramo(0.63, 1)} {...trazo} />
        </>
      );
      break;
    default:
      dibujo = <path d={tramo(0, 1)} {...trazo} />;
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 84 36"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      {dibujo}
    </svg>
  );
}