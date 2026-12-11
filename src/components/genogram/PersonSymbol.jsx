import { TAM } from '@/lib/genogram/constants';
import { aniosVida, edadCentro, notasCondiciones } from '@/lib/genogram/labels';

export function formaDeSimbolo(persona) {
  if (persona.evento_embarazo) return 'triangulo';
  if (persona.evento_aborto) return 'circulo';
  const identidad = persona.identidad;
  if (identidad === 'personalizada') return persona.forma_personalizada || 'cuadrado';
  if (identidad === 'hombre' || identidad === 'hombre_trans') return 'cuadrado';
  if (identidad === 'mujer' || identidad === 'mujer_trans') return 'circulo';
  if (identidad === 'no_binario') return 'rombo';
  if (identidad === 'intersex') return 'hexagono';
  return 'cuadrado';
}

export function shapeD(forma) {
  switch (forma) {
    case 'circulo':
      return 'M -28 0 A 28 28 0 1 0 28 0 A 28 28 0 1 0 -28 0 Z';
    case 'rombo':
      return 'M 0 -31 L 31 0 L 0 31 L -31 0 Z';
    case 'hexagono':
      return 'M 30 0 L 15 -25 L -15 -25 L -30 0 L -15 25 L 15 25 Z';
    case 'triangulo':
      return 'M 0 -32 L 30 25 L -30 25 Z';
    default:
      return 'M -21 -27 L 21 -27 A 7 7 0 0 1 28 -20 L 28 20 A 7 7 0 0 1 21 27 L -21 27 A 7 7 0 0 1 -28 20 L -28 -20 A 7 7 0 0 1 -21 -27 Z';
  }
}

/**
 * Símbolo SVG de una persona. Todo se dibuja en SVG para que la exportación sea nítida.
 * Base 56 px, trazo 2.5 px. La edad va dentro del símbolo, con halo blanco.
 */
export default function PersonSymbol({ persona, palette, selected = false, compact = false, dragging = false }) {
  const contorno = persona.color_propio || palette.contorno;
  const relleno = palette.relleno || '#FFFFFF';
  const sombreado = palette.sombreado || contorno;
  const forma = formaDeSimbolo(persona);
  const idClip = `clip-${persona.id}`;
  const d = shapeD(forma);
  const esPerdida = !!persona.evento_aborto;
  const punteado = persona.identidad === 'no_especificado' && !persona.evento_embarazo && !persona.evento_aborto;
  const conTriangulo = persona.identidad === 'hombre_trans' || persona.identidad === 'mujer_trans';
  const etiqueta = persona.identidad === 'personalizada' ? (persona.etiqueta_personalizada || '').slice(0, 4) : '';
  const edad = edadCentro(persona);
  const edadVisible = persona.ano_nacimiento || !compact ? edad : '';
  const vida = aniosVida(persona);
  const nota = notasCondiciones(persona);
  const mostrarSexo = !!(persona.sexo_al_nacer && persona.mostrar_sexo_lienzo);

  const yNombre = 48;
  const yVida = vida ? 62 : null;
  const yNota = yVida ? 76 : 62;
  const ySexo = nota ? yNota + 14 : yNota;

  return (
    <g>
      <defs>
        <clipPath id={idClip}>
          <path d={d} />
        </clipPath>
      </defs>

      {dragging && (
        <rect x={-44} y={-44} width={88} height={88} rx={16} fill="#0F6E68" fillOpacity={0.1} stroke="#0F6E68" strokeWidth={2} />
      )}

      {esPerdida ? (
        <circle r={12} fill={contorno} />
      ) : (
        <>
          {persona.paciente_identificado && (
            <path
              d={d}
              fill="none"
              stroke={contorno}
              strokeWidth={TAM.stroke}
              strokeLinejoin="round"
              transform="scale(1.15)"
            />
          )}
          <path d={d} fill={relleno} stroke="none" />
          {persona.cond_fisica && (
            <rect x={-60} y={-60} width={60} height={120} fill={sombreado} clipPath={`url(#${idClip})`} />
          )}
          {persona.cond_mental && (
            <rect x={0} y={-60} width={60} height={120} fill={sombreado} clipPath={`url(#${idClip})`} />
          )}
          {persona.cond_adicciones && (
            <rect x={-60} y={0} width={120} height={60} fill={sombreado} clipPath={`url(#${idClip})`} />
          )}
          <path
            d={d}
            fill="none"
            stroke={contorno}
            strokeWidth={TAM.stroke}
            strokeLinejoin="round"
            strokeDasharray={punteado ? '4 4' : undefined}
          />
          {conTriangulo && (
            <path
              d="M 0 9 L 5.5 21 L -5.5 21 Z"
              fill="none"
              stroke={contorno}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          )}
          {etiqueta && (
            <text
              x={edadVisible ? -14 : 0}
              y={edadVisible ? -13 : 5}
              textAnchor="middle"
              fontSize={edadVisible ? 11 : 15}
              fontWeight={600}
              fill={contorno}
              stroke="#FFFFFF"
              strokeWidth={2.6}
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {etiqueta}
            </text>
          )}
          {persona.estado === 'fallecido' && (
            <>
              <line x1={-27} y1={-27} x2={27} y2={27} stroke={contorno} strokeWidth={TAM.stroke} strokeLinecap="round" />
              <line x1={27} y1={-27} x2={-27} y2={27} stroke={contorno} strokeWidth={TAM.stroke} strokeLinecap="round" />
            </>
          )}
          {edadVisible ? (
            <text
              y={5}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill={contorno}
              stroke="#FFFFFF"
              strokeWidth={3.4}
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {edadVisible}
            </text>
          ) : (
            persona.identidad === 'no_especificado' && (
              <text y={6} textAnchor="middle" fontSize={18} fontWeight={600} fill={contorno}>?</text>
            )
          )}
        </>
      )}

      {persona.adoptado && (
        <>
          <path d="M -40 -25 L -47 -25 L -47 25 L -40 25" fill="none" stroke={contorno} strokeWidth={2} strokeLinecap="round" />
          <path d="M 40 -25 L 47 -25 L 47 25 L 40 25" fill="none" stroke={contorno} strokeWidth={2} strokeLinecap="round" />
        </>
      )}

      {selected && (
        <rect x={-42} y={-42} width={84} height={84} rx={14} fill="none" stroke="#0F6E68" strokeWidth={2} strokeDasharray="5 4" />
      )}

      {!compact && (
        <>
          <text y={yNombre} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1F2D2C">
            {persona.iniciales}
          </text>
          {vida && (
            <text y={yVida} textAnchor="middle" fontSize={11.5} fill="#7D8E8B">{vida}</text>
          )}
          {nota && (
            <text y={yNota} textAnchor="middle" fontSize={11.5} fontStyle="italic" fill="#55655F">{nota}</text>
          )}
          {mostrarSexo && (
            <text y={ySexo} textAnchor="middle" fontSize={10.5} fill="#55655F">
              {`Sexo al nacer: ${persona.sexo_al_nacer}`}
            </text>
          )}
        </>
      )}
    </g>
  );
}