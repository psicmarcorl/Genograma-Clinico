import { useMemo } from 'react';
import DiagramContent from './DiagramContent';
import { computeLayout } from '@/lib/genogram/layout';

/** Vista previa de una propuesta de la IA: mismo dibujo que el lienzo, ajustado al ancho. */
export default function PropuestaDiagrama({ personas, relaciones, paleta }) {
  const { pos, viewBox } = useMemo(() => {
    const calculado = computeLayout(personas, relaciones);
    const puntos = Object.values(calculado);
    if (!puntos.length) return { pos: calculado, viewBox: '0 0 100 100' };
    const xs = puntos.map((p) => p.x);
    const ys = puntos.map((p) => p.y);
    const x0 = Math.min(...xs) - 60;
    const x1 = Math.max(...xs) + 60;
    const y0 = Math.min(...ys) - 76;
    const y1 = Math.max(...ys) + 110;
    return {
      pos: calculado,
      viewBox: `${x0} ${y0} ${Math.max(x1 - x0, 60)} ${Math.max(y1 - y0, 60)}`,
    };
  }, [personas, relaciones]);

  return (
    <svg viewBox={viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <DiagramContent
        persons={personas}
        relationships={relaciones}
        palette={paleta}
        pos={pos}
        markerId="propuesta-arrow"
      />
    </svg>
  );
}