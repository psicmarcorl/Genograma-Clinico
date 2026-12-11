import { Sparkles } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

/**
 * Ayudas del modo Libre: texto de ayuda, imán a cuadrícula (22 px)
 * y el regreso al acomodo automático.
 */
export default function FreeModeBar({ iman, onIman, onAcomodar }) {
  return (
    <div className="absolute bottom-4 left-3 z-20 md:left-auto md:right-4 md:top-20">
      <div className="flex flex-col gap-1.5 rounded-2xl border border-[#D3DCDA] bg-white/95 p-2 shadow-sm backdrop-blur">
        <p className="px-1 text-[11.5px] font-medium text-[#55655F]">Arrastra un símbolo para moverlo</p>
        <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3 px-1">
          <span className="text-[12.5px] text-[#1F2D2C]">Imán a cuadrícula</span>
          <Switch checked={iman} onCheckedChange={onIman} aria-label="Imán a cuadrícula" />
        </label>
        <button
          onClick={onAcomodar}
          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#D3DCDA] bg-white px-3 text-[12.5px] font-medium text-[#1F2D2C] hover:bg-[#F3F6F5]"
        >
          <Sparkles className="h-4 w-4" />
          Acomodar automáticamente
        </button>
      </div>
    </div>
  );
}