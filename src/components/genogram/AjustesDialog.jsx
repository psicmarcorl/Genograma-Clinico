import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ShieldAlert, Sparkles } from 'lucide-react';

export const AVISO_IA =
  'El texto se envía a un servicio de IA para generar la propuesta. Usa solo iniciales o seudónimo; no escribas nombres completos, direcciones, teléfonos ni otros datos que identifiquen al consultante.';

/** Pantalla de ajustes del usuario: hoy solo el asistente de IA. */
export default function AjustesDialog({ abierto, onOpenChange, ia }) {
  const [pendiente, setPendiente] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cambiarInterruptor = async (valor) => {
    if (valor && !ia.consentimiento) {
      setPendiente(true);
      setAcepta(false);
      return;
    }
    setGuardando(true);
    try {
      await ia.guardar({ asistente_ia: valor });
      setPendiente(false);
    } finally {
      setGuardando(false);
    }
  };

  const activar = async () => {
    setGuardando(true);
    try {
      await ia.guardar({ asistente_ia: true, consentimiento_ia: true });
      setPendiente(false);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-[#D3DCDA] p-5">
        <DialogHeader>
          <DialogTitle className="text-[18px] text-[#1F2D2C]">Ajustes</DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#55655F]">
            Preferencias de tu cuenta. Se guardan solo para ti.
          </DialogDescription>
        </DialogHeader>

        <section className="rounded-2xl border border-[#D3DCDA] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1F2D2C]">
                <Sparkles className="h-4 w-4 text-[#0F6E68]" />
                Asistente de IA
              </h3>
              <p className="mt-1 text-[12px] leading-snug text-[#55655F]">
                Describe a la familia y la IA propone personas y vínculos. Nunca escribe directo en el
                genograma: siempre revisas y aceptas antes de agregar.
              </p>
            </div>
            <Switch
              checked={!!ia.ajustes?.asistente_ia && ia.consentimiento}
              disabled={guardando || ia.cargando || !ia.disponible}
              onCheckedChange={cambiarInterruptor}
              className="mt-0.5 data-[state=checked]:bg-[#0F6E68]"
              aria-label="Habilitar construcción con IA"
            />
          </div>

          <p className="mt-2 text-[12.5px] font-semibold text-[#0B5651]">
            Habilitar construcción con IA
          </p>

          {!ia.disponible && (
            <div className="mt-3 rounded-xl border border-[#D3DCDA] bg-[#F3F6F5] px-3 py-2 text-[12px] text-[#55655F]">
              El asistente de IA necesita un servicio aparte que aún no está configurado en esta versión.
            </div>
          )}

          <div className="mt-3 rounded-xl bg-[#F3F6F5] px-3 py-2 text-[12px] text-[#55655F]">
            Hoy: <span className="font-semibold text-[#1F2D2C]">{ia.usadas} de {ia.limite}</span> solicitudes de IA
          </div>

          {pendiente && (
            <div className="mt-3 rounded-xl border border-[#0F6E68] bg-[#E3F1EF] p-3">
              <label htmlFor="consentimiento-ia" className="flex items-start gap-2.5">
                <Checkbox
                  id="consentimiento-ia"
                  checked={acepta}
                  onCheckedChange={(v) => setAcepta(!!v)}
                  className="mt-0.5 border-[#0F6E68] data-[state=checked]:bg-[#0F6E68]"
                />
                <span className="text-[12.5px] font-medium leading-snug text-[#0B5651]">
                  Entiendo cómo se usan mis datos
                </span>
              </label>
              <p className="mt-2 text-[11.5px] leading-snug text-[#55655F]">{AVISO_IA}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPendiente(false)}
                  className="h-10 flex-1 rounded-xl border-[#7D8E8B]"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={activar}
                  disabled={!acepta || guardando}
                  className="h-10 flex-1 rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]"
                >
                  Activar asistente
                </Button>
              </div>
            </div>
          )}

          <div className="mt-3 rounded-xl border border-[#D3DCDA] bg-white p-3">
            <p className="flex gap-2 text-[11.5px] leading-snug text-[#55655F]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6E68]" />
              {AVISO_IA}
            </p>
          </div>

          {ia.iaActiva && (
            <p className="mt-3 text-[11.5px] leading-snug text-[#55655F]">
              La opción «Construir con IA» aparece dentro del menú «+ Agregar» del lienzo.
            </p>
          )}
        </section>

        <div className="flex justify-end">
          <Button
            onClick={() => onOpenChange(false)}
            className="h-11 rounded-xl bg-[#0F6E68] px-5 text-white hover:bg-[#0B5651]"
          >
            Listo
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}