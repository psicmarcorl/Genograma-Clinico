import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** Confirmación antes de borrar las posiciones manuales y volver al modo Guiado. */
export default function AcomodarDialog({ abierto, onOpenChange, onConfirmar }) {
  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[17px] text-[#1F2D2C]">Acomodar automáticamente</DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            Se borran todas las posiciones manuales y el genograma vuelve al acomodo automático (modo Guiado).
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-xl border-[#7D8E8B]"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onConfirmar();
              onOpenChange(false);
            }}
            className="h-11 flex-1 rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]"
          >
            Acomodar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}