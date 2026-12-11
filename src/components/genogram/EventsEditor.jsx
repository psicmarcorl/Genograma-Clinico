const EVENTOS = [
  { id: 'evento_embarazo', nombre: 'Embarazo' },
  { id: 'evento_aborto', nombre: 'Aborto espontáneo' },
  { id: 'adoptado', nombre: 'Persona adoptada' },
];

export default function EventsEditor({ persona, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {EVENTOS.map((e) => {
        const activo = !!persona[e.id];
        return (
          <button
            key={e.id}
            type="button"
            onClick={() => onChange({ [e.id]: !activo })}
            className={`min-h-[44px] rounded-full border px-4 text-[13px] font-medium transition-colors ${
              activo
                ? 'border-[#0F6E68] bg-[#E3F1EF] text-[#0B5651]'
                : 'border-[#7D8E8B] bg-white text-[#55655F] hover:bg-[#F3F6F5]'
            }`}
          >
            {e.nombre}
          </button>
        );
      })}
    </div>
  );
}