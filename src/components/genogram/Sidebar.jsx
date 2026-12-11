import { LogOut, MoreVertical, Plus, Search, Settings, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AVISO_PRIVACIDAD } from '@/lib/genogram/constants';
import { editadoTexto } from '@/lib/genogram/labels';

export default function Sidebar({
  genogramas,
  activoId,
  onSelect,
  onNuevo,
  onDuplicar,
  onEliminar,
  busqueda,
  setBusqueda,
  contarPersonas,
  usuario,
  mostrarCuenta = false,
  onSalir,
  onAjustes,
  onEliminarCuenta,
}) {
  const filtrados = genogramas.filter((g) => {
    if (!busqueda) return true;
    return `${g.titulo || ''} ${g.codigo_caso || ''}`.toLowerCase().includes(busqueda.toLowerCase());
  });

  return (
    <div className="flex h-full w-full flex-col border-r border-[#D3DCDA] bg-white">
      <div className="p-3">
        <button
          onClick={onNuevo}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F6E68] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B5651]"
        >
          <Plus className="h-4 w-4" />
          Nuevo genograma
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55655F]" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar en mis genogramas"
            className="h-10 w-full rounded-xl border border-[#7D8E8B] bg-white pl-9 pr-3 text-[13px] text-[#1F2D2C] outline-none placeholder:text-[#7D8E8B] focus:border-[#0F6E68]"
          />
        </div>
      </div>

      <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#55655F]">
        Mis genogramas
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {filtrados.map((g) => {
          const esActivo = String(g.id) === String(activoId);
          const cuantas = contarPersonas(g.id);
          return (
            <div
              key={g.id}
              className={`mb-1 flex items-start rounded-xl transition-colors ${
                esActivo ? 'bg-[#E3F1EF]' : 'hover:bg-[#F3F6F5]'
              }`}
            >
              <button onClick={() => onSelect(g.id)} className="min-h-[56px] flex-1 px-3 py-2 text-left">
                <div className={`truncate text-[14px] font-semibold ${esActivo ? 'text-[#0B5651]' : 'text-[#1F2D2C]'}`}>
                  {g.titulo || 'Sin nombre'}
                </div>
                <div className="truncate text-[12px] text-[#55655F]">
                  {editadoTexto(g)}
                  {cuantas ? ` · ${cuantas} personas` : ' · vacío'}
                </div>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Opciones del genograma"
                    className="mr-1 mt-2 flex h-9 w-9 items-center justify-center rounded-lg text-[#55655F] hover:bg-white"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => onDuplicar(g.id)}>Duplicar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEliminar(g.id)} className="text-[#8A2E4A]">
                    Eliminar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
        {!filtrados.length && (
          <p className="px-3 py-8 text-center text-[13px] text-[#55655F]">
            {genogramas.length ? 'Sin resultados' : 'Aún no tienes genogramas'}
          </p>
        )}
      </div>

      <div className="m-3 rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] p-3">
        <p className="text-[11.5px] leading-snug text-[#55655F]">
          <span className="font-semibold text-[#1F2D2C]">Privacidad: </span>
          {AVISO_PRIVACIDAD}
        </p>
      </div>

      {mostrarCuenta && (
        <div className="mx-3 mb-3 rounded-xl border border-[#D3DCDA] bg-white p-1.5">
          <p className="truncate px-2 py-1 text-[11.5px] text-[#55655F]">{usuario?.email || 'Mi cuenta'}</p>
          <button
            onClick={onAjustes}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-left text-[13px] font-medium text-[#1F2D2C] hover:bg-[#F3F6F5]"
          >
            <Settings className="h-4 w-4 text-[#0F6E68]" />
            Ajustes
          </button>
          <button
            onClick={onSalir}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-left text-[13px] font-medium text-[#1F2D2C] hover:bg-[#F3F6F5]"
          >
            <LogOut className="h-4 w-4 text-[#0F6E68]" />
            Cerrar sesión
          </button>
          <button
            onClick={onEliminarCuenta}
            className="flex w-full items-start gap-2 rounded-lg px-2 py-2.5 text-left text-[13px] font-medium text-[#8A2E4A] hover:bg-[#F3F6F5]"
          >
            <Trash2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">Eliminar mi cuenta y todos mis datos</span>
          </button>
        </div>
      )}
    </div>
  );
}