import { Check } from 'lucide-react';
import LineSymbol from './LineSymbol';

/** Lista de tipos de vínculo con su símbolo de línea a la izquierda. */
export default function TiposVinculoLista({ opciones, valor, onSeleccionar, color = '#1F2D2C' }) {
  return (
    <div className="space-y-1.5">
      {opciones.map((opcion) => {
        const activo = opcion.id === valor;
        return (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={activo}
            onClick={() => onSeleccionar(opcion.id)}
            className={`flex min-h-[64px] w-full items-center gap-2.5 rounded-xl border px-2.5 text-left transition-colors ${
              activo
                ? 'border-[#0F6E68] bg-[#E3F1EF]'
                : 'border-[#D3DCDA] bg-white hover:bg-[#F3F6F5]'
            }`}
          >
            <LineSymbol subtipo={opcion.id} color={color} />
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-[13.5px] font-semibold ${
                  activo ? 'text-[#0B5651]' : 'text-[#1F2D2C]'
                }`}
              >
                {opcion.nombre}
              </span>
              {opcion.descripcion && (
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[#55655F]">
                  {opcion.descripcion}
                </span>
              )}
            </span>
            {activo && <Check className="mr-1 h-4 w-4 shrink-0 text-[#0F6E68]" />}
          </button>
        );
      })}
    </div>
  );
}