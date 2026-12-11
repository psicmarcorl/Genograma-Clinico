import { useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { PALETAS_PREDEF, PALETA_BASE } from '@/lib/genogram/constants';
import { contraste } from '@/lib/genogram/color';
import { useIsDesktop } from '@/hooks/useIsDesktop';

const CAMPOS = [
  { etiqueta: 'Contorno (símbolos y líneas)', clave: 'contorno', dato: 'paleta_contorno' },
  { etiqueta: 'Relleno (interior de los símbolos)', clave: 'relleno', dato: 'paleta_relleno' },
  { etiqueta: 'Sombreado de condiciones', clave: 'sombreado', dato: 'paleta_sombreado' },
];

export default function ColorsPanel({ genograma, onChange, variant = 'bar' }) {
  const esEscritorio = useIsDesktop();
  const [abierto, setAbierto] = useState(false);

  const paleta = {
    contorno: genograma?.paleta_contorno || PALETA_BASE.contorno,
    relleno: genograma?.paleta_relleno || PALETA_BASE.relleno,
    sombreado: genograma?.paleta_sombreado || PALETA_BASE.sombreado,
  };
  const pocoContraste = contraste(paleta.contorno, '#F3F6F5') < 2.5;

  const contenido = (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        {PALETAS_PREDEF.map((p) => (
          <button
            key={p.id}
            title={p.nombre}
            aria-label={p.nombre}
            onClick={() => onChange({ paleta_contorno: p.contorno, paleta_sombreado: p.sombreado })}
            className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-105 ${
              paleta.contorno === p.contorno ? 'border-[#0F6E68] ring-2 ring-[#E3F1EF]' : 'border-[#D3DCDA]'
            }`}
            style={{ background: p.contorno }}
          />
        ))}
      </div>

      <div className="space-y-2">
        {CAMPOS.map((c) => (
          <label key={c.dato} className="flex items-center justify-between gap-3 text-[12.5px] text-[#1F2D2C]">
            <span>{c.etiqueta}</span>
            <input
              type="color"
              value={paleta[c.clave]}
              onChange={(e) => onChange({ [c.dato]: e.target.value })}
              className="h-9 w-12 shrink-0 rounded-lg border border-[#7D8E8B] bg-white p-0.5"
            />
          </label>
        ))}
      </div>

      {pocoContraste && (
        <p className="rounded-lg bg-[#E3F1EF] p-2 text-[12px] leading-snug text-[#0B5651]">
          El color de contorno es muy claro para el fondo: elige uno con más contraste.
        </p>
      )}

      <button
        onClick={() =>
          onChange({
            paleta_contorno: PALETA_BASE.contorno,
            paleta_relleno: PALETA_BASE.relleno,
            paleta_sombreado: PALETA_BASE.sombreado,
          })
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#7D8E8B] py-2.5 text-[13px] font-medium text-[#1F2D2C] hover:bg-[#F3F6F5]"
      >
        <RotateCcw className="h-4 w-4" />
        Restablecer
      </button>
    </div>
  );

  const disparador =
    variant === 'icon' ? (
      <button
        onClick={() => setAbierto(true)}
        aria-label="Colores de los símbolos"
        className="flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-[#D3DCDA] bg-white shadow-sm"
      >
        <Palette className="h-5 w-5 text-[#0F6E68]" />
      </button>
    ) : (
      <button className="flex h-11 items-center gap-2 rounded-full border border-[#D3DCDA] bg-white px-4 text-[13px] font-medium text-[#1F2D2C] shadow-sm hover:bg-[#F3F6F5]">
        <Palette className="h-4 w-4 text-[#0F6E68]" />
        Colores
      </button>
    );

  if (!esEscritorio) {
    return (
      <>
        {disparador}
        <Sheet open={abierto} onOpenChange={setAbierto}>
          <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto pb-8">
            <SheetHeader className="text-left">
              <SheetTitle className="text-[17px] text-[#1F2D2C]">Colores de los símbolos</SheetTitle>
            </SheetHeader>
            <div className="pt-4">{contenido}</div>
          </SheetContent>
        </Sheet>
      </>
    );
  }

  if (variant === 'icon') {
    return (
      <>
        {disparador}
        <Sheet open={abierto} onOpenChange={setAbierto}>
          <SheetContent side="right" className="w-[320px] overflow-y-auto">
            <SheetHeader className="text-left">
              <SheetTitle className="text-[17px] text-[#1F2D2C]">Colores de los símbolos</SheetTitle>
            </SheetHeader>
            <div className="pt-4">{contenido}</div>
          </SheetContent>
        </Sheet>
      </>
    );
  }

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>{disparador}</PopoverTrigger>
      <PopoverContent align="start" className="w-80 rounded-2xl border-[#D3DCDA]">
        <p className="mb-3 text-[13px] font-semibold text-[#1F2D2C]">Colores de los símbolos</p>
        {contenido}
      </PopoverContent>
    </Popover>
  );
}