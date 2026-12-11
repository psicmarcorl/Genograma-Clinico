import { Hand, Link2, MousePointer2, Redo2, Stethoscope, Undo2 } from 'lucide-react';
import AddMenu from './AddMenu';

const HERRAMIENTAS = [
  { id: 'seleccionar', etiqueta: 'Seleccionar', Icono: MousePointer2 },
  { id: 'mover', etiqueta: 'Mover libre', Icono: Hand },
  { id: 'vinculo', etiqueta: 'Vínculo', Icono: Link2 },
  { id: 'condicion', etiqueta: 'Condición', Icono: Stethoscope },
];

export default function Toolbar({
  herramienta,
  setHerramienta,
  undo,
  redo,
  canUndo,
  canRedo,
  personaSeleccionada,
  onPersonaNueva,
  onAccionRelacion,
  onRelacionEmocional,
  onCondicion,
  onConstruirIA,
}) {
  return (
    <div className="absolute left-1/2 top-3 z-20 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-[#D3DCDA] bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur md:flex">
      <AddMenu
        persona={personaSeleccionada}
        onPersonaNueva={onPersonaNueva}
        onAccionRelacion={onAccionRelacion}
        onRelacionEmocional={onRelacionEmocional}
        onCondicion={onCondicion}
        onConstruirIA={onConstruirIA}
      />
      <span className="mx-0.5 h-5 w-px bg-[#D3DCDA]" />
      {HERRAMIENTAS.map(({ id, etiqueta, Icono }) => (
        <button
          key={id}
          onClick={() => setHerramienta(id)}
          className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors ${
            herramienta === id ? 'bg-[#E3F1EF] text-[#0B5651]' : 'text-[#55655F] hover:bg-[#F3F6F5]'
          }`}
        >
          <Icono className="h-4 w-4" />
          {etiqueta}
        </button>
      ))}
      <span className="mx-0.5 h-5 w-px bg-[#D3DCDA]" />
      <button
        onClick={undo}
        disabled={!canUndo}
        aria-label="Deshacer"
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#55655F] hover:bg-[#F3F6F5] disabled:opacity-30"
      >
        <Undo2 className="h-4 w-4" />
      </button>
      <button
        onClick={redo}
        disabled={!canRedo}
        aria-label="Rehacer"
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#55655F] hover:bg-[#F3F6F5] disabled:opacity-30"
      >
        <Redo2 className="h-4 w-4" />
      </button>
    </div>
  );
}