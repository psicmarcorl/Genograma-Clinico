import { IdCard, ShieldCheck, Sparkles } from 'lucide-react';
import { AVISO_PRIVACIDAD } from '@/lib/genogram/constants';

export default function EmptyState({ onNuevo, onEjemplo }) {
  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#F3F6F5] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#D3DCDA] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F1EF]">
          <IdCard className="h-7 w-7 text-[#0F6E68]" />
        </div>
        <h2 className="text-[22px] font-semibold text-[#1F2D2C]">Crea tu primer genograma</h2>
        <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-[#55655F]">
          Dibuja la estructura familiar de tu consultante en el lienzo, con símbolos, condiciones
          y vínculos listos para exportar a PNG o PDF.
        </p>

        <div className="mt-5 rounded-2xl border border-[#D3DCDA] bg-[#F3F6F5] p-3 text-left">
          <p className="text-[12px] leading-snug text-[#55655F]">
            <span className="font-semibold text-[#1F2D2C]">Privacidad: </span>
            {AVISO_PRIVACIDAD}
          </p>
        </div>

        <div className="mt-6 space-y-2">
          <button
            onClick={onNuevo}
            className="w-full rounded-xl bg-[#0F6E68] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B5651]"
          >
            Crear un genograma
          </button>
          <button
            onClick={onEjemplo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#7D8E8B] py-3 text-[14px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5]"
          >
            <Sparkles className="h-4 w-4 text-[#0F6E68]" />
            Explorar el ejemplo «Práctica de clase»
          </button>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11.5px] text-[#55655F]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Tus genogramas solo son visibles para tu cuenta.
        </p>
      </div>
    </div>
  );
}