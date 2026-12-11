import { Check, Printer, Wifi } from 'lucide-react';
import CuentaMenu from './CuentaMenu';

export function LogoGenograma({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 26 26" className={className} aria-hidden="true">
      <rect x="1.5" y="6" width="13" height="13" rx="3" fill="none" stroke="#0F6E68" strokeWidth="2" />
      <circle cx="17" cy="11" r="6.5" fill="none" stroke="#0F6E68" strokeWidth="2" />
    </svg>
  );
}

export default function TopBar({ genograma, estadoGuardado, usuario, onSalir, onAjustes, onImprimir, onExportar }) {
  return (
    <header className="hidden h-14 shrink-0 items-center gap-3 border-b border-[#D3DCDA] bg-white px-4 md:flex">
      <LogoGenograma />
      <span className="text-[15px] font-semibold text-[#1F2D2C]">Genograma</span>
      {genograma && (
        <span className="max-w-[280px] truncate text-[13px] text-[#55655F]">
          {genograma.titulo}
          {genograma.codigo_caso ? ` · ${genograma.codigo_caso}` : ''}
        </span>
      )}
      <span className="ml-2 flex items-center gap-1.5 text-[12px] text-[#55655F]">
        {estadoGuardado === 'saving' ? (
          <Wifi className="h-3.5 w-3.5 text-[#0F6E68]" />
        ) : (
          <Check className="h-3.5 w-3.5 text-[#0F6E68]" />
        )}
        {estadoGuardado === 'saving' ? 'Guardando…' : 'Guardado'}
      </span>

      <div className="ml-auto flex items-center gap-3">
        <CuentaMenu usuario={usuario} onSalir={onSalir} onAjustes={onAjustes} />
        <button
          onClick={onImprimir}
          disabled={!genograma}
          className="flex items-center gap-2 rounded-xl border border-[#7D8E8B] px-4 py-2.5 text-[13px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5] disabled:opacity-40"
        >
          <Printer className="h-4 w-4" />
          Imprimir
        </button>
        <button
          onClick={onExportar}
          disabled={!genograma}
          className="rounded-xl bg-[#0F6E68] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0B5651] disabled:opacity-40"
        >
          Exportar PNG / PDF
        </button>
      </div>
    </header>
  );
}