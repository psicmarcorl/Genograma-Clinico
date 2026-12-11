import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ACCIONES_MOVIL, BotonRelacion } from './RelationButtons';
import { nombreCorto, nombreIdentidad } from '@/lib/genogram/labels';

export default function AddSheet({ abierto, onOpenChange, persona, onAccion, onEditarFicha }) {
  if (!persona) return null;
  return (
    <Sheet open={abierto} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl pb-6 md:hidden">
        <SheetHeader className="text-left">
          <div className="flex items-center justify-between gap-3 pr-6">
            <SheetTitle className="truncate text-[16px] text-[#1F2D2C]">
              Agregar a {nombreCorto(persona)}
            </SheetTitle>
            <span className="shrink-0 rounded-full bg-[#E3F1EF] px-2.5 py-1 text-[11.5px] font-semibold text-[#0B5651]">
              {nombreIdentidad(persona)}
            </span>
          </div>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-2 pt-4">
          {ACCIONES_MOVIL.map((accion) => (
            <BotonRelacion key={accion.id} accion={accion} onClick={onAccion} alto={52} />
          ))}
        </div>

        <button
          onClick={onEditarFicha}
          className="mt-3 h-12 w-full rounded-2xl bg-[#0F6E68] text-[14px] font-semibold text-white"
        >
          Editar ficha de {nombreCorto(persona)}
        </button>
      </SheetContent>
    </Sheet>
  );
}