import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ConditionsEditor from './ConditionsEditor';
import EventsEditor from './EventsEditor';
import { nombreCorto } from '@/lib/genogram/labels';

export default function CondicionDialog({ persona, abierto, onOpenChange, onChange }) {
  if (!persona) return null;

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[17px] text-[#1F2D2C]">Condición o evento</DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            Marca lo que corresponda en {nombreCorto(persona)}. Se guarda al instante.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <ConditionsEditor persona={persona} onChange={onChange} />
          <div>
            <p className="pb-2 text-[11px] font-semibold uppercase tracking-wide text-[#55655F]">
              Embarazo, pérdida y adopción
            </p>
            <EventsEditor persona={persona} onChange={onChange} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}