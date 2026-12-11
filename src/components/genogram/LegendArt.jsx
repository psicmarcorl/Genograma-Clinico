import PersonSymbol from './PersonSymbol';
import { CoupleLine, EmotionalLine } from './RelationshipLines';
import { LEGEND_SECTIONS, NOTAS_USO } from '@/lib/genogram/legend';

const BASE = {
  estado: 'vive',
  identidad: 'hombre',
  cond_fisica: false,
  cond_mental: false,
  cond_adicciones: false,
  evento_embarazo: false,
  evento_aborto: false,
  adoptado: false,
  paciente_identificado: false,
};

const FUENTE = 'Figtree, Helvetica, Arial, sans-serif';

function personaMuestra(extra) {
  return { ...BASE, ...extra };
}

/** Dibujo de una muestra de la leyenda (mismo trazo que el lienzo). */
export function LegendItemArt({ art, palette, markerId = 'legend-arrow' }) {
  const color = palette.contorno;
  const eje = { x1: -26, y1: 0, x2: 26, y2: 0, stroke: color, strokeWidth: 2, strokeLinecap: 'round' };

  switch (art) {
    case 'hombre':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-hombre', identidad: 'hombre' })} palette={palette} compact />;
    case 'mujer':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-mujer', identidad: 'mujer' })} palette={palette} compact />;
    case 'hombre_trans':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ht', identidad: 'hombre_trans' })} palette={palette} compact />;
    case 'mujer_trans':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-mt', identidad: 'mujer_trans' })} palette={palette} compact />;
    case 'no_binario':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-nb', identidad: 'no_binario' })} palette={palette} compact />;
    case 'intersex':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ix', identidad: 'intersex' })} palette={palette} compact />;
    case 'no_especificado':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ne', identidad: 'no_especificado' })} palette={palette} compact />;
    case 'personalizada':
      return (
        <PersonSymbol
          persona={personaMuestra({ id: 'lg-pz', identidad: 'personalizada', forma_personalizada: 'rombo', etiqueta_personalizada: 'X' })}
          palette={palette}
          compact
        />
      );
    case 'fallecido':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-fa', identidad: 'hombre', estado: 'fallecido' })} palette={palette} compact />;
    case 'paciente':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-pi', identidad: 'mujer', paciente_identificado: true })} palette={palette} compact />;
    case 'embarazo':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-em', evento_embarazo: true })} palette={palette} compact />;
    case 'aborto':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ab', evento_aborto: true })} palette={palette} compact />;
    case 'adopcion':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ad', identidad: 'mujer', adoptado: true })} palette={palette} compact />;
    case 'cond_fisica':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-cf', identidad: 'mujer', cond_fisica: true })} palette={palette} compact />;
    case 'cond_mental':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-cm', identidad: 'mujer', cond_mental: true })} palette={palette} compact />;
    case 'cond_adicciones':
      return <PersonSymbol persona={personaMuestra({ id: 'lg-ca', identidad: 'mujer', cond_adicciones: true })} palette={palette} compact />;
    case 'cond_multi':
      return (
        <PersonSymbol
          persona={personaMuestra({ id: 'lg-cx', identidad: 'mujer', cond_fisica: true, cond_adicciones: true })}
          palette={palette}
          compact
        />
      );
    case 'matrimonio':
      return <CoupleLine rel={{ id: 'lg-mat', subtipo: 'matrimonio', persona_a: 'a', persona_b: 'b' }} pos={{ a: { x: -30, y: 0 }, b: { x: 30, y: 0 } }} color={color} pad={0} />;
    case 'union_libre':
      return <CoupleLine rel={{ id: 'lg-un', subtipo: 'union_libre', persona_a: 'a', persona_b: 'b' }} pos={{ a: { x: -30, y: 0 }, b: { x: 30, y: 0 } }} color={color} pad={0} />;
    case 'separacion':
      return <CoupleLine rel={{ id: 'lg-sep', subtipo: 'separacion', persona_a: 'a', persona_b: 'b' }} pos={{ a: { x: -30, y: 0 }, b: { x: 30, y: 0 } }} color={color} pad={0} />;
    case 'divorcio':
      return <CoupleLine rel={{ id: 'lg-div', subtipo: 'divorcio', persona_a: 'a', persona_b: 'b' }} pos={{ a: { x: -30, y: 0 }, b: { x: 30, y: 0 } }} color={color} pad={0} />;
    case 'hijo':
      return <line {...eje} />;
    case 'hijo_adoptivo':
      return <line {...eje} strokeDasharray="6 5" />;
    case 'cercana':
    case 'fusionada':
    case 'distante':
    case 'conflictiva':
    case 'violenta':
    case 'ruptura':
      return (
        <>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 Z" fill={color} />
            </marker>
          </defs>
          <EmotionalLine
            rel={{ id: `lg-${art}`, subtipo: art, persona_a: 'a', persona_b: 'b' }}
            pos={{ a: { x: -30, y: 0 }, b: { x: 30, y: 0 } }}
            color={color}
            markerId={markerId}
            pad={0}
          />
        </>
      );
    default:
      return null;
  }
}

/** Leyenda completa como SVG (para exportación y vista de impresión). */
export function LegendSvgContent({ palette, width = 1080 }) {
  const columnas = 3;
  const colAncho = width / columnas;
  const altoFila = 58;
  const elementos = [];
  let y = 26;

  LEGEND_SECTIONS.forEach((seccion, si) => {
    elementos.push(
      <text key={`t-${si}`} x={0} y={y} fontSize={15} fontWeight={700} fill="#1F2D2C" fontFamily={FUENTE}>
        {seccion.titulo}
      </text>,
    );
    y += 20;
    seccion.items.forEach((item, ii) => {
      const col = ii % columnas;
      const fila = Math.floor(ii / columnas);
      const x = col * colAncho;
      const yy = y + fila * altoFila;
      elementos.push(
        <g key={`i-${si}-${ii}`} transform={`translate(${x}, ${yy})`}>
          <svg x={0} y={0} width={92} height={altoFila} viewBox="-46 -30 92 60">
            <LegendItemArt art={item.art} palette={palette} markerId={`lg-arrow-${si}-${ii}`} />
          </svg>
          <text x={98} y={6} fontSize={12.5} fill="#1F2D2C" fontFamily={FUENTE}>
            {item.label}
          </text>
        </g>,
      );
    });
    y += Math.ceil(seccion.items.length / columnas) * altoFila + 14;
  });

  elementos.push(
    <line key="sep" x1={0} y1={y} x2={width} y2={y} stroke="#D3DCDA" strokeWidth={1} />,
  );
  y += 24;
  elementos.push(
    <text key="titulo-notas" x={0} y={y} fontSize={13} fontWeight={700} fill="#1F2D2C" fontFamily={FUENTE}>
      Notas de uso
    </text>,
  );
  y += 20;
  NOTAS_USO.forEach((nota, i) => {
    elementos.push(
      <text key={`n-${i}`} x={0} y={y + i * 17} fontSize={11.5} fill="#55655F" fontFamily={FUENTE}>
        {`• ${nota}`}
      </text>,
    );
  });
  y += NOTAS_USO.length * 17 + 10;

  return (
    <g>
      {elementos}
      <desc>{`Alto: ${y}`}</desc>
    </g>
  );
}

export function altoLeyenda() {
  const columnas = 3;
  let y = 46;
  LEGEND_SECTIONS.forEach((seccion) => {
    y += Math.ceil(seccion.items.length / columnas) * 58 + 14;
  });
  return y + 24 + 20 + NOTAS_USO.length * 17 + 10;
}