import { Input } from '@/components/ui/input';
import { CONDICIONES } from '@/lib/genogram/constants';

const CAMPO = { fisica: 'cond_fisica', mental: 'cond_mental', adicciones: 'cond_adicciones' };
const CAMPO_NOTA = {
  fisica: 'cond_fisica_nota',
  mental: 'cond_mental_nota',
  adicciones: 'cond_adicciones_nota',
};

export default function ConditionsEditor({ persona, onChange }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {CONDICIONES.map((c) => {
          const activo = !!persona[CAMPO[c.id]];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() =>
                onChange({
                  [CAMPO[c.id]]: !activo,
                  ...(activo ? { [CAMPO_NOTA[c.id]]: '' } : {}),
                })
              }
              className={`min-h-[44px] rounded-full border px-4 text-[13px] font-medium transition-colors ${
                activo
                  ? 'border-[#0F6E68] bg-[#E3F1EF] text-[#0B5651]'
                  : 'border-[#7D8E8B] bg-white text-[#55655F] hover:bg-[#F3F6F5]'
              }`}
            >
              {c.nombre}
            </button>
          );
        })}
      </div>
      {CONDICIONES.filter((c) => persona[CAMPO[c.id]]).map((c) => (
        <Input
          key={c.id}
          value={persona[CAMPO_NOTA[c.id]] || ''}
          onChange={(e) => onChange({ [CAMPO_NOTA[c.id]]: e.target.value })}
          placeholder={`Nota breve (ej. ${c.ejemplo})`}
          className="h-11 rounded-xl border-[#7D8E8B] text-[13px]"
        />
      ))}
    </div>
  );
}