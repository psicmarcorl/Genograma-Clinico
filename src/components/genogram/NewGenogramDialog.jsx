import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AVISO_PRIVACIDAD } from '@/lib/genogram/constants';

export default function NewGenogramDialog({ abierto, onOpenChange, onCrear }) {
  const [iniciales, setIniciales] = useState('');
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');

  const crear = () => {
    if (!iniciales.trim()) {
      setError('Escribe las iniciales o el seudónimo del consultante.');
      return;
    }
    onCrear({ titulo: iniciales.trim(), codigo_caso: codigo.trim() });
    setIniciales('');
    setCodigo('');
    setError('');
  };

  return (
    <Dialog
      open={abierto}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setError('');
      }}
    >
      <DialogContent className="max-w-md rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[18px] text-[#1F2D2C]">Nuevo genograma</DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            Se guardará en tu cuenta y solo tú podrás verlo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] p-3">
            <p className="text-[12.5px] leading-snug text-[#55655F]">
              <span className="font-semibold text-[#1F2D2C]">Privacidad: </span>
              {AVISO_PRIVACIDAD}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-[#1F2D2C]" htmlFor="nuevo-iniciales">
              Iniciales o seudónimo
            </label>
            <Input
              id="nuevo-iniciales"
              value={iniciales}
              onChange={(e) => setIniciales(e.target.value)}
              placeholder="A.L."
              className="h-11 rounded-xl border-[#7D8E8B] text-[14px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-[#1F2D2C]" htmlFor="nuevo-codigo">
              Código de caso <span className="font-normal text-[#55655F]">(opcional)</span>
            </label>
            <Input
              id="nuevo-codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Caso 014"
              className="h-11 rounded-xl border-[#7D8E8B] text-[14px]"
            />
          </div>

          {error && <p className="text-[12.5px] text-[#8A2E4A]">{error}</p>}

          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-11 flex-1 rounded-xl border-[#7D8E8B]"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Cancelar
            </Button>
            <Button onClick={crear} className="h-11 flex-1 rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]">
              Crear genograma
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}