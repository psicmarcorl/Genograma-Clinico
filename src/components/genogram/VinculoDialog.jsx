import { useEffect } from 'react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import SelectorVinculo from './SelectorVinculo';

/**
 * Selector de relación emocional: hoja inferior en celular con el lienzo
 * atenuado detrás y panel flotante en escritorio.
 */
export default function VinculoDialog({ par, personas, palette, abierto, onOpenChange, onCrear }) {
  const esEscritorio = useIsDesktop();

  useEffect(() => {
    if (!abierto || !esEscritorio) return undefined;
    const alTeclear = (evento) => {
      if (evento.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
  }, [abierto, esEscritorio, onOpenChange]);

  if (!par) return null;

  const personaA = personas.find((p) => String(p.id) === String(par.a)) || null;
  const personaB = personas.find((p) => String(p.id) === String(par.b)) || null;

  const contenido = (
    <SelectorVinculo
      personaA={personaA}
      personaB={personaB}
      palette={palette}
      onConfirmar={(subtipo, nota) => {
        onCrear({ subtipo, nota });
        onOpenChange(false);
      }}
    />
  );

  if (!esEscritorio) {
    return (
      <Sheet open={abierto} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="max-h-[88dvh] overflow-y-auto rounded-t-2xl border-[#D3DCDA] p-0"
        >
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#D3DCDA]" />
          {contenido}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="fixed inset-0 z-50" onPointerDown={() => onOpenChange(false)}>
      <div
        role="dialog"
        aria-label="Relación emocional"
        onPointerDown={(evento) => evento.stopPropagation()}
        className="absolute bottom-6 right-6 max-h-[82vh] w-[430px] overflow-y-auto rounded-2xl border border-[#D3DCDA] bg-white shadow-xl"
      >
        {contenido}
      </div>
    </div>
  );
}