import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

/** Eliminación de la cuenta con doble confirmación. */
export default function EliminarCuentaDialog({ abierto, onOpenChange, onConfirmar }) {
  const [paso, setPaso] = useState(1);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!abierto) {
      setPaso(1);
      setCargando(false);
    }
  }, [abierto]);

  const confirmar = async () => {
    setCargando(true);
    try {
      await onConfirmar();
    } finally {
      setCargando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[17px] text-[#1F2D2C]">
            {paso === 1 ? 'Eliminar mi cuenta y todos mis datos' : 'Confirmación final'}
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-[#55655F]">
            {paso === 1
              ? 'Se borrarán de forma permanente todos tus genogramas, personas y vínculos. Esta acción no se puede deshacer.'
              : '¿Seguro? Al continuar se borra todo tu contenido y se cierra la sesión.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-xl border-[#7D8E8B]"
          >
            Cancelar
          </Button>
          {paso === 1 ? (
            <Button
              onClick={() => setPaso(2)}
              className="h-11 flex-1 rounded-xl bg-[#8A2E4A] text-white hover:bg-[#742540]"
            >
              Continuar
            </Button>
          ) : (
            <Button
              onClick={confirmar}
              disabled={cargando}
              className="h-11 flex-1 rounded-xl bg-[#8A2E4A] text-white hover:bg-[#742540]"
            >
              {cargando ? 'Eliminando…' : 'Sí, eliminar todo'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}