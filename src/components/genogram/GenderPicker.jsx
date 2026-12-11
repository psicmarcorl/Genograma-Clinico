import { IDENTIDADES } from '@/lib/genogram/constants';
import PersonSymbol from './PersonSymbol';

const BASE = {
  estado: 'vive',
  cond_fisica: false,
  cond_mental: false,
  cond_adicciones: false,
  evento_embarazo: false,
  evento_aborto: false,
  adoptado: false,
  paciente_identificado: false,
};

export default function GenderPicker({ persona, palette, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {IDENTIDADES.map((opcion) => {
        const activo = persona.identidad === opcion.id;
        const demo = {
          ...BASE,
          id: `muestra-${opcion.id}`,
          identidad: opcion.id,
          forma_personalizada:
            opcion.id === 'personalizada' ? persona.forma_personalizada || 'hexagono' : 'cuadrado',
          etiqueta_personalizada: 'X',
        };
        return (
          <button
            key={opcion.id}
            type="button"
            onClick={() => onChange({ identidad: opcion.id })}
            className={`flex min-h-[52px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
              activo ? 'border-[#0F6E68] bg-[#E3F1EF]' : 'border-[#7D8E8B] bg-white hover:bg-[#F3F6F5]'
            }`}
          >
            <svg viewBox="-50 -32 100 64" className="h-8 w-11 shrink-0">
              <PersonSymbol persona={demo} palette={palette} compact />
            </svg>
            <span className={`text-[12.5px] font-medium leading-tight ${activo ? 'text-[#0B5651]' : 'text-[#1F2D2C]'}`}>
              {opcion.nombre}
            </span>
          </button>
        );
      })}
    </div>
  );
}