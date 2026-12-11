import { useState } from 'react';
import { Plus } from 'lucide-react';
import LineSymbol from './LineSymbol';
import TiposVinculoLista from './TiposVinculoLista';
import PersonSymbol from './PersonSymbol';
import { SUBTIPOS_EMOCIONAL } from '@/lib/genogram/constants';
import { nombreCorto } from '@/lib/genogram/labels';

function PersonaMini({ persona, palette }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
      <svg width={30} height={30} viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
        {persona ? <PersonSymbol persona={persona} palette={palette} compact /> : null}
      </svg>
      <span className="w-full truncate text-center text-[11.5px] font-medium text-[#1F2D2C]">
        {persona ? nombreCorto(persona) : ''}
      </span>
    </div>
  );
}

/** Contenido del selector de relación emocional (hoja inferior o panel flotante). */
export default function SelectorVinculo({ personaA, personaB, palette, onConfirmar }) {
  const [seleccion, setSeleccion] = useState(null);
  const [nota, setNota] = useState('');
  const color = palette?.contorno || '#1F2D2C';

  return (
    <div className="p-4">
      <h2 className="text-[17px] font-semibold text-[#1F2D2C]">Relación emocional</h2>
      <p className="mt-0.5 text-[12.5px] text-[#55655F]">
        Elige el tipo de vínculo y revisa la línea antes de agregarla.
      </p>

      <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] p-2.5">
        <PersonaMini persona={personaA} palette={palette} />
        <div className="shrink-0 rounded-lg border border-[#D3DCDA] bg-white px-1 py-0.5">
          {seleccion ? (
            <LineSymbol subtipo={seleccion} color={color} />
          ) : (
            <svg width={84} height={36} aria-hidden="true" focusable="false">
              <line
                x1={6}
                y1={18}
                x2={78}
                y2={18}
                stroke="#C3CFCC"
                strokeWidth={2.2}
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
        <PersonaMini persona={personaB} palette={palette} />
      </div>

      <div className="mt-3">
        <TiposVinculoLista
          opciones={SUBTIPOS_EMOCIONAL}
          valor={seleccion}
          onSeleccionar={setSeleccion}
          color={color}
        />
      </div>

      <div className="mt-3">
        <label htmlFor="nota-vinculo" className="text-[12.5px] font-semibold text-[#1F2D2C]">
          Nota breve (opcional)
        </label>
        <input
          id="nota-vinculo"
          value={nota}
          maxLength={120}
          onChange={(e) => setNota(e.target.value)}
          placeholder="Ej.: sin contacto desde 2023"
          className="mt-1 h-11 w-full rounded-xl border border-[#7D8E8B] bg-white px-3 text-[13px] text-[#1F2D2C] outline-none placeholder:text-[#7D8E8B] focus:border-[#0F6E68]"
        />
      </div>

      <button
        type="button"
        disabled={!seleccion}
        onClick={() => onConfirmar(seleccion, nota.trim())}
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F6E68] text-[14px] font-semibold text-white transition-colors hover:bg-[#0B5651] disabled:cursor-not-allowed disabled:bg-[#B4C0BE]"
      >
        <Plus className="h-4 w-4" />
        Agregar relación
      </button>
    </div>
  );
}