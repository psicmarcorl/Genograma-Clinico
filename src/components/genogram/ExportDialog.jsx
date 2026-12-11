import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { exportarPDF, exportarPNG, fechaLarga, paletaDe } from '@/lib/genogram/export';

export default function ExportDialog({ abierto, onOpenChange, genograma, personas, relaciones, pos, onImprimir }) {
  const [formato, setFormato] = useState('png');
  const [fondo, setFondo] = useState('blanco');
  const [incluirLeyenda, setIncluirLeyenda] = useState(false);
  const [trabajando, setTrabajando] = useState(false);

  useEffect(() => {
    if (abierto) setIncluirLeyenda(!!genograma?.incluir_leyenda);
  }, [abierto, genograma?.incluir_leyenda]);

  const exportar = async () => {
    setTrabajando(true);
    try {
      const opciones = {
        genograma,
        persons: personas,
        relationships: relaciones,
        palette: paletaDe(genograma),
        pos,
        incluirLeyenda,
      };
      if (formato === 'pdf') await exportarPDF(opciones);
      else await exportarPNG({ ...opciones, fondo: fondo === 'blanco' });
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[18px] text-[#1F2D2C]">Exportar PNG / PDF</DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            {genograma?.titulo}
            {genograma?.codigo_caso ? ` · ${genograma.codigo_caso}` : ''} · {fechaLarga()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-[#1F2D2C]">Formato</span>
            <div className="flex rounded-xl border border-[#7D8E8B] p-0.5">
              {[
                { id: 'png', texto: 'PNG de alta resolución' },
                { id: 'pdf', texto: 'PDF carta horizontal' },
              ].map((op) => (
                <button
                  key={op.id}
                  onClick={() => setFormato(op.id)}
                  className={`min-h-[44px] flex-1 rounded-lg px-2 text-[12.5px] font-medium transition-colors ${
                    formato === op.id ? 'bg-[#E3F1EF] text-[#0B5651]' : 'text-[#55655F]'
                  }`}
                >
                  {op.texto}
                </button>
              ))}
            </div>
          </div>

          {formato === 'png' && (
            <div className="space-y-2">
              <span className="text-[13px] font-semibold text-[#1F2D2C]">Fondo</span>
              <div className="flex rounded-xl border border-[#7D8E8B] p-0.5">
                {[
                  { id: 'blanco', texto: 'Blanco' },
                  { id: 'transparente', texto: 'Transparente' },
                ].map((op) => (
                  <button
                    key={op.id}
                    onClick={() => setFondo(op.id)}
                    className={`min-h-[44px] flex-1 rounded-lg text-[12.5px] font-medium transition-colors ${
                      fondo === op.id ? 'bg-[#E3F1EF] text-[#0B5651]' : 'text-[#55655F]'
                    }`}
                  >
                    {op.texto}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-3 rounded-xl border border-[#D3DCDA] p-3">
            <Checkbox checked={incluirLeyenda} onCheckedChange={(v) => setIncluirLeyenda(!!v)} />
            <span className="text-[13px] font-medium text-[#1F2D2C]">Incluir leyenda de símbolos</span>
          </label>

          <p className="text-[11.5px] leading-snug text-[#55655F]">
            La exportación respeta la paleta de colores del genograma y se genera sin datos de terceros.
          </p>

          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onImprimir();
              }}
              className="h-11 rounded-xl border-[#7D8E8B]"
            >
              <Printer className="mr-1 h-4 w-4" />
              Imprimir
            </Button>
            <Button
              onClick={exportar}
              disabled={trabajando}
              className="h-11 flex-1 rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]"
            >
              <Download className="mr-1 h-4 w-4" />
              {trabajando ? 'Generando…' : `Exportar ${formato.toUpperCase()}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}