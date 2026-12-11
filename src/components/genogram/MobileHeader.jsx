import { Check, Download, Menu } from 'lucide-react';

export default function MobileHeader({ genograma, estadoGuardado, onMenu, onExportar }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[#D3DCDA] bg-white px-2 md:hidden">
      <button
        onClick={onMenu}
        aria-label="Mis genogramas"
        className="flex h-11 w-11 items-center justify-center rounded-xl text-[#1F2D2C]"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <div className="truncate text-[14px] font-semibold text-[#1F2D2C]">
          {genograma ? genograma.titulo : 'Genograma'}
        </div>
        <div className="flex items-center justify-center gap-1 text-[11px] text-[#55655F]">
          <Check className="h-3 w-3 text-[#0F6E68]" />
          {estadoGuardado === 'saving' ? 'Guardando…' : 'Guardado'}
        </div>
      </div>
      <button
        onClick={onExportar}
        aria-label="Exportar"
        disabled={!genograma}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D3DCDA] text-[#0F6E68] disabled:opacity-40"
      >
        <Download className="h-5 w-5" />
      </button>
    </header>
  );
}