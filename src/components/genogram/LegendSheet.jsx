import { useState } from 'react';
import { Info } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { LEGEND_SECTIONS, NOTAS_USO } from '@/lib/genogram/legend';
import { LegendItemArt } from './LegendArt';
import { useIsDesktop } from '@/hooks/useIsDesktop';

export default function LegendSheet({ genograma, palette, onCambiar, variant = 'bar' }) {
  const [abierto, setAbierto] = useState(false);
  const esEscritorio = useIsDesktop();

  const disparador =
    variant === 'icon' ? (
      <button
        onClick={() => setAbierto(true)}
        aria-label="Leyenda de símbolos"
        className="flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-[#D3DCDA] bg-white shadow-sm"
      >
        <Info className="h-5 w-5 text-[#0F6E68]" />
      </button>
    ) : (
      <button
        onClick={() => setAbierto(true)}
        className="flex h-11 items-center gap-2 rounded-full border border-[#D3DCDA] bg-white px-4 text-[13px] font-medium text-[#1F2D2C] shadow-sm hover:bg-[#F3F6F5]"
      >
        <Info className="h-4 w-4 text-[#0F6E68]" />
        Leyenda de símbolos
      </button>
    );

  return (
    <>
      {disparador}
      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent
          side={esEscritorio ? 'right' : 'bottom'}
          className={`overflow-y-auto pb-8 ${esEscritorio ? 'w-full sm:max-w-2xl' : 'max-h-[88vh]'}`}
        >
          <SheetHeader className="text-left">
            <SheetTitle className="text-[17px] text-[#1F2D2C]">Leyenda de símbolos</SheetTitle>
          </SheetHeader>

          <div className="space-y-6 pt-4">
            {LEGEND_SECTIONS.map((seccion) => (
              <section key={seccion.titulo}>
                <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[#55655F]">
                  {seccion.titulo}
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                  {seccion.items.map((item) => (
                    <div key={item.art} className="flex items-center gap-2">
                      <svg viewBox="-46 -30 92 60" className="h-12 w-[74px] shrink-0">
                        <LegendItemArt art={item.art} palette={palette} markerId={`lg-hoja-${item.art}`} />
                      </svg>
                      <span className="text-[12px] leading-tight text-[#1F2D2C]">{item.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <section className="rounded-2xl border border-[#D3DCDA] bg-[#F3F6F5] p-4">
              <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[#55655F]">
                Notas de uso
              </h3>
              <ul className="space-y-1.5 text-[12.5px] leading-snug text-[#55655F]">
                {NOTAS_USO.map((nota) => (
                  <li key={nota}>• {nota}</li>
                ))}
              </ul>
            </section>

            <label className="flex items-center gap-3 rounded-2xl border border-[#D3DCDA] bg-white p-4">
              <Checkbox
                checked={!!genograma?.incluir_leyenda}
                onCheckedChange={(v) => onCambiar({ incluir_leyenda: !!v })}
              />
              <span className="text-[13.5px] font-medium text-[#1F2D2C]">Incluir leyenda al exportar</span>
            </label>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}