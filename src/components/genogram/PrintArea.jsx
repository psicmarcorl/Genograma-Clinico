import { useMemo } from 'react';
import { buildSvgString } from '@/lib/genogram/export';

/** Vista de impresión limpia: solo título, código, fecha, diagrama y leyenda opcional. */
export default function PrintArea({ genograma, personas, relaciones, paleta, pos }) {
  const svg = useMemo(
    () =>
      buildSvgString({
        genograma,
        persons: personas,
        relationships: relaciones,
        palette: paleta,
        pos,
        incluirLeyenda: !!genograma?.incluir_leyenda,
        fondo: false,
      }),
    [genograma, personas, relaciones, paleta, pos],
  );

  return <div className="print-area" dangerouslySetInnerHTML={{ __html: svg }} />;
}