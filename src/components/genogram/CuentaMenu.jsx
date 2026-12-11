import { ChevronDown, Lock, LogOut, Settings } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** Menú de cuenta de la barra superior de escritorio. */
export default function CuentaMenu({ usuario, onSalir, onAjustes }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-xl border border-[#D3DCDA] px-3 py-2 text-[12.5px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5]"
        >
          <Lock className="h-3.5 w-3.5 text-[#0F6E68]" />
          Mi cuenta · privada
          <ChevronDown className="h-3.5 w-3.5 text-[#55655F]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <span className="block truncate text-[13px] font-semibold text-[#1F2D2C]">
            {usuario?.full_name || 'Mi cuenta'}
          </span>
          <span className="block truncate text-[11.5px] font-normal text-[#55655F]">{usuario?.email || ''}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onAjustes} className="text-[#1F2D2C]">
          <Settings className="mr-2 h-4 w-4" />
          Ajustes
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onSalir} className="text-[#0F6E68]">
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}