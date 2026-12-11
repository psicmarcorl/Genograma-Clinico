import { ChevronLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import PersonSymbol from './PersonSymbol';
import GenderPicker from './GenderPicker';
import ConditionsEditor from './ConditionsEditor';
import EventsEditor from './EventsEditor';
import { ESTADOS, FORMAS } from '@/lib/genogram/constants';
import { edadTexto, nombreCorto } from '@/lib/genogram/labels';

const CAMPO = 'h-11 rounded-xl border-[#7D8E8B] text-[14px] text-[#1F2D2C]';
const ETIQUETA = 'text-[13px] font-semibold text-[#1F2D2C]';

export default function PersonCard({ persona, palette, onChange, onPaciente, onEliminar, onCerrar, onSoltarPosicion }) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center border-b border-[#D3DCDA] px-3 py-1.5 md:hidden">
        <button
          onClick={onCerrar}
          className="flex min-h-[44px] items-center gap-1 text-[14px] font-medium text-[#0F6E68]"
        >
          <ChevronLeft className="h-5 w-5" />
          Lienzo
        </button>
        <span className="ml-auto pr-1 text-[12.5px] font-semibold text-[#55655F]">Ficha de persona</span>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <div className="flex items-center gap-3">
          <svg viewBox="-50 -34 100 68" className="h-16 w-20 shrink-0">
            <PersonSymbol persona={persona} palette={palette} compact />
          </svg>
          <div className="min-w-0">
            <div className="truncate text-[16px] font-semibold text-[#1F2D2C]">{nombreCorto(persona)}</div>
            <div className="text-[12.5px] text-[#55655F]">{edadTexto(persona)}</div>
            {persona.paciente_identificado && (
              <span className="mt-1 inline-block rounded-full bg-[#E3F1EF] px-2 py-0.5 text-[11px] font-semibold text-[#0B5651]">
                Paciente identificado
              </span>
            )}
          </div>
        </div>

        {(persona.pos_x != null || persona.pos_y != null) && onSoltarPosicion && (
          <button
            onClick={onSoltarPosicion}
            className="min-h-[44px] w-full rounded-xl border border-[#D3DCDA] px-3 text-left text-[12.5px] font-medium text-[#0F6E68] hover:bg-[#F3F6F5]"
          >
            Volver a su lugar automático
          </button>
        )}

        <div className="space-y-1.5">
          <label className={ETIQUETA} htmlFor="f-iniciales">Iniciales o seudónimo</label>
          <Input
            id="f-iniciales"
            value={persona.iniciales || ''}
            onChange={(e) => onChange({ iniciales: e.target.value })}
            placeholder="A.L."
            className={CAMPO}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className={ETIQUETA} htmlFor="f-nac">Año de nacimiento</label>
            <Input
              id="f-nac"
              inputMode="numeric"
              value={persona.ano_nacimiento ?? ''}
              onChange={(e) => onChange({ ano_nacimiento: e.target.value ? Number(e.target.value) : null })}
              placeholder="2002"
              className={CAMPO}
            />
          </div>
          <div className="space-y-1.5">
            <span className={ETIQUETA}>Estado</span>
            <div className="flex rounded-xl border border-[#7D8E8B] p-0.5">
              {ESTADOS.map((e) => (
                <button
                  key={e.id}
                  onClick={() => onChange({ estado: e.id, ...(e.id === 'vive' ? { ano_fallecimiento: null } : {}) })}
                  className={`min-h-[40px] flex-1 rounded-lg text-[12.5px] font-medium transition-colors ${
                    persona.estado === e.id ? 'bg-[#E3F1EF] text-[#0B5651]' : 'text-[#55655F]'
                  }`}
                >
                  {e.nombre}
                </button>
              ))}
            </div>
          </div>
        </div>

        {persona.estado === 'fallecido' && (
          <div className="space-y-1.5">
            <label className={ETIQUETA} htmlFor="f-fall">Año de fallecimiento</label>
            <Input
              id="f-fall"
              inputMode="numeric"
              value={persona.ano_fallecimiento ?? ''}
              onChange={(e) => onChange({ ano_fallecimiento: e.target.value ? Number(e.target.value) : null })}
              placeholder="2009"
              className={CAMPO}
            />
          </div>
        )}

        <div className="space-y-2">
          <span className={ETIQUETA}>Identidad de género</span>
          <GenderPicker persona={persona} palette={palette} onChange={onChange} />
        </div>

        {persona.identidad === 'personalizada' && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className={ETIQUETA}>Forma</span>
              <Select
                value={persona.forma_personalizada || 'cuadrado'}
                onValueChange={(v) => onChange({ forma_personalizada: v })}
              >
                <SelectTrigger className="h-11 rounded-xl border-[#7D8E8B]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FORMAS.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className={ETIQUETA} htmlFor="f-etiqueta">Etiqueta corta</label>
              <Input
                id="f-etiqueta"
                value={persona.etiqueta_personalizada || ''}
                onChange={(e) => onChange({ etiqueta_personalizada: e.target.value })}
                placeholder="X"
                maxLength={4}
                className={CAMPO}
              />
            </div>
          </div>
        )}

        <div className="space-y-2 rounded-2xl border border-[#D3DCDA] p-3">
          <div className="flex items-center justify-between gap-3">
            <span className={ETIQUETA}>Registrar sexo asignado al nacer</span>
            <Switch
              checked={!!persona.sexo_al_nacer}
              onCheckedChange={(v) =>
                onChange(
                  v
                    ? { sexo_al_nacer: 'sin especificar' }
                    : { sexo_al_nacer: '', mostrar_sexo_lienzo: false },
                )
              }
              className="data-[state=checked]:bg-[#0F6E68]"
            />
          </div>
          <p className="text-[11.5px] leading-snug text-[#55655F]">
            Opcional. Solo si es clínicamente relevante.
          </p>
          {!!persona.sexo_al_nacer && (
            <div className="space-y-2 pt-1">
              <Input
                value={persona.sexo_al_nacer === 'sin especificar' ? '' : persona.sexo_al_nacer}
                onChange={(e) => onChange({ sexo_al_nacer: e.target.value })}
                placeholder="Ej. mujer, hombre, intersex"
                className={CAMPO}
              />
              <label className="flex items-center gap-3">
                <Switch
                  checked={!!persona.mostrar_sexo_lienzo}
                  onCheckedChange={(v) => onChange({ mostrar_sexo_lienzo: !!v })}
                  className="data-[state=checked]:bg-[#0F6E68]"
                />
                <span className="text-[12.5px] text-[#55655F]">Mostrar este dato en el lienzo y la exportación</span>
              </label>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className={ETIQUETA}>Paciente identificado</span>
          <Switch
            checked={!!persona.paciente_identificado}
            onCheckedChange={(v) => (v ? onPaciente() : onChange({ paciente_identificado: false }))}
            className="data-[state=checked]:bg-[#0F6E68]"
          />
        </div>

        <div className="space-y-2">
          <span className={ETIQUETA}>Condiciones</span>
          <ConditionsEditor persona={persona} onChange={onChange} />
        </div>

        <div className="space-y-2">
          <span className={ETIQUETA}>Eventos</span>
          <EventsEditor persona={persona} onChange={onChange} />
        </div>

        <div className="space-y-2">
          <span className={ETIQUETA}>Color de este símbolo</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onChange({ color_propio: '' })}
              className={`rounded-full border px-3 py-2 text-[12.5px] font-medium ${
                persona.color_propio
                  ? 'border-[#7D8E8B] text-[#55655F]'
                  : 'border-[#0F6E68] bg-[#E3F1EF] text-[#0B5651]'
              }`}
            >
              Paleta del genograma
            </button>
            <input
              type="color"
              value={persona.color_propio || palette.contorno}
              onChange={(e) => onChange({ color_propio: e.target.value })}
              className="h-10 w-14 rounded-lg border border-[#7D8E8B] bg-white p-0.5"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className={ETIQUETA} htmlFor="f-notas">Notas</label>
          <Textarea
            id="f-notas"
            value={persona.notas || ''}
            onChange={(e) => onChange({ notas: e.target.value })}
            placeholder="Notas clínicas (no se dibujan en el lienzo)"
            className="min-h-[96px] rounded-xl border-[#7D8E8B] text-[13.5px]"
          />
        </div>

        <button
          onClick={onEliminar}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#8A2E4A] py-2.5 text-[13px] font-medium text-[#8A2E4A] hover:bg-[#F3F6F5]"
        >
          <Trash2 className="h-4 w-4" />
          Eliminar persona
        </button>
      </div>

      <div className="border-t border-[#D3DCDA] p-3 md:hidden">
        <Button onClick={onCerrar} className="h-12 w-full rounded-xl bg-[#0F6E68] text-white hover:bg-[#0B5651]">
          Guardar cambios
        </Button>
      </div>
    </div>
  );
}