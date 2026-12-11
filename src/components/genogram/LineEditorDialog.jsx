import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';
import TiposVinculoLista from './TiposVinculoLista';
import { SUBTIPOS_EMOCIONAL, SUBTIPOS_PAREJA } from '@/lib/genogram/constants';
import { nombreCorto } from '@/lib/genogram/labels';

export default function LineEditorDialog({
  relacion,
  personas,
  palette,
  abierto,
  onOpenChange,
  onGuardar,
  onEliminar,
}) {
  const [borrador, setBorrador] = useState(relacion);

  useEffect(() => {
    setBorrador(relacion);
  }, [relacion]);

  if (!borrador) return null;

  const esPareja = borrador.tipo === 'pareja';
  const opciones = esPareja ? SUBTIPOS_PAREJA : SUBTIPOS_EMOCIONAL;
  const personaA = personas.find((p) => String(p.id) === String(borrador.persona_a));
  const personaB = personas.find((p) => String(p.id) === String(borrador.persona_b));

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-md overflow-y-auto rounded-2xl border-[#D3DCDA]">
        <DialogHeader>
          <DialogTitle className="text-[17px] text-[#1F2D2C]">
            {esPareja ? 'Vínculo de pareja' : 'Relación emocional'}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-[#55655F]">
            {nombreCorto(personaA)} y {nombreCorto(personaB)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label className="text-[13px] font-semibold text-[#1F2D2C]">Tipo de vínculo</Label>
            <TiposVinculoLista
              opciones={opciones}
              valor={borrador.subtipo}
              onSeleccionar={(valor) => setBorrador({ ...borrador, subtipo: valor })}
              color={palette?.contorno || '#1F2D2C'}
            />
          </div>

          {esPareja && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[13px] font-semibold text-[#1F2D2C]">Año de inicio</Label>
                <Input
                  inputMode="numeric"
                  value={borrador.ano_inicio ?? ''}
                  onChange={(e) =>
                    setBorrador({ ...borrador, ano_inicio: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="1995"
                  className="h-11 rounded-xl border-[#7D8E8B]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-semibold text-[#1F2D2C]">Año de fin</Label>
                <Input
                  inputMode="numeric"
                  value={borrador.ano_fin ?? ''}
                  onChange={(e) =>
                    setBorrador({ ...borrador, ano_fin: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="2014"
                  className="h-11 rounded-xl border-[#7D8E8B]"
                />
              </div>
            </div>
          )}

          {!esPareja && borrador.subtipo === 'violenta' && (
            <div className="space-y-2">
              <Label className="text-[13px] font-semibold text-[#1F2D2C]">
                ¿Hacia quién apunta la flecha?
              </Label>
              <div className="flex gap-2">
                {[
                  { id: 'b', texto: `${nombreCorto(personaA)} → ${nombreCorto(personaB)}` },
                  { id: 'a', texto: `${nombreCorto(personaB)} → ${nombreCorto(personaA)}` },
                ].map((op) => (
                  <button
                    key={op.id}
                    onClick={() =>
                      setBorrador({ ...borrador, invertida: op.id === 'a' })
                    }
                    className={`min-h-[44px] flex-1 rounded-xl border px-3 text-[12.5px] font-medium transition-colors ${
                      (borrador.invertida ? 'a' : 'b') === op.id
                        ? 'border-[#0F6E68] bg-[#E3F1EF] text-[#0B5651]'
                        : 'border-[#7D8E8B] text-[#55655F]'
                    }`}
                  >
                    {op.texto}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="nota-relacion" className="text-[13px] font-semibold text-[#1F2D2C]">
              Nota breve (opcional)
            </Label>
            <Input
              id="nota-relacion"
              value={borrador.nota ?? ''}
              maxLength={120}
              onChange={(e) => setBorrador({ ...borrador, nota: e.target.value })}
              placeholder="Ej.: sin contacto desde 2023"
              className="h-11 rounded-xl border-[#7D8E8B]"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              onClick={() => {
                onEliminar(borrador.id);
                onOpenChange(false);
              }}
              className="h-11 rounded-xl border-[#7D8E8B] text-[#8A2E4A]"
            >
              <Trash2 className="mr-1 h-4 w-4" />
              Eliminar
            </Button>
            <Button
              onClick={() => {
                const patch = { ...borrador };
                delete patch.invertida;
                if (borrador.invertida) {
                  onGuardar(borrador.id, {
                    ...patch,
                    persona_a: borrador.persona_b,
                    persona_b: borrador.persona_a,
                  });
                } else {
                  onGuardar(borrador.id, patch);
                }
                onOpenChange(false);
              }}
              className="h-11 flex-1 rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]"
            >
              Guardar vínculo
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}