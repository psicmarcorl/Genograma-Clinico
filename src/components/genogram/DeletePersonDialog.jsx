import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { nombreCorto } from '@/lib/genogram/labels';

export default function DeletePersonDialog({ persona, hijos, abierto, onOpenChange, onConfirmar }) {
  if (!persona) return null;
  const tieneHijos = hijos.length > 0;

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[17px] text-[#1F2D2C]">
            Eliminar a {nombreCorto(persona)}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            {tieneHijos
              ? `Esta persona es progenitor/a de ${hijos.length} ${hijos.length === 1 ? 'persona' : 'personas'}. ¿Qué hacemos con sus hijos?`
              : 'Se eliminará del lienzo junto con sus vínculos.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 pt-1">
          <button
            onClick={() => {
              onConfirmar('desvincular');
              onOpenChange(false);
            }}
            className="min-h-[48px] w-full rounded-xl border border-[#7D8E8B] px-4 text-left text-[13px] font-medium text-[#1F2D2C] hover:bg-[#F3F6F5]"
          >
            Eliminar solo a esta persona
            <span className="block text-[11.5px] font-normal text-[#55655F]">
              Sus hijos se mantienen, sin este progenitor
            </span>
          </button>

          {tieneHijos && (
            <button
              onClick={() => {
                onConfirmar('cascada');
                onOpenChange(false);
              }}
              className="min-h-[48px] w-full rounded-xl border border-[#8A2E4A] px-4 text-left text-[13px] font-medium text-[#8A2E4A] hover:bg-[#F3F6F5]"
            >
              Eliminar también a sus hijos
              <span className="block text-[11.5px] font-normal text-[#55655F]">
                Se borran la persona, sus descendientes y todos sus vínculos
              </span>
            </button>
          )}

          <button
            onClick={() => onOpenChange(false)}
            className="min-h-[44px] w-full rounded-xl px-4 text-[13px] font-medium text-[#55655F] hover:bg-[#F3F6F5]"
          >
            Cancelar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}