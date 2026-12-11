import { useEffect, useRef, useState } from 'react';
import { HeartHandshake, Plus, Sparkles, Stethoscope, UserPlus } from 'lucide-react';

const ACCIONES = [
  { id: 'persona', label: 'Persona nueva', Icono: UserPlus, accion: 'onPersonaNueva' },
  { id: 'ia', label: 'Construir con IA', Icono: Sparkles, accion: 'onConstruirIA' },
  { id: 'emocional', label: 'Relación emocional', Icono: HeartHandshake, accion: 'onRelacionEmocional' },
  { id: 'condicion', label: 'Condición o evento', Icono: Stethoscope, accion: 'onCondicion' },
];

/**
 * Botón flotante del lienzo (celular): despliega hacia arriba las acciones
 * que no dependen de una persona seleccionada.
 */
export default function AddFab({ onPersonaNueva, onRelacionEmocional, onCondicion, onConstruirIA }) {
  const [abierto, setAbierto] = useState(false);
  const cajaRef = useRef(null);

  const manejadores = { onPersonaNueva, onRelacionEmocional, onCondicion, onConstruirIA };
  const acciones = ACCIONES.filter((a) => a.accion !== 'onConstruirIA' || onConstruirIA);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => {
      if (cajaRef.current && !cajaRef.current.contains(e.target)) setAbierto(false);
    };
    const tecla = (e) => {
      if (e.key === 'Escape') setAbierto(false);
    };
    document.addEventListener('pointerdown', fuera, true);
    document.addEventListener('keydown', tecla, true);
    return () => {
      document.removeEventListener('pointerdown', fuera, true);
      document.removeEventListener('keydown', tecla, true);
    };
  }, [abierto]);

  return (
    <div ref={cajaRef} className="absolute bottom-4 left-4 z-30 flex flex-col items-start md:hidden">
      {abierto && (
        <div
          role="menu"
          aria-label="Agregar al genograma"
          className="mb-2 flex flex-col items-start gap-2"
        >
          {acciones.map(({ id, label, Icono, accion }) => (
            <button
              key={id}
              role="menuitem"
              type="button"
              onClick={() => {
                setAbierto(false);
                manejadores[accion]();
              }}
              className="flex h-12 items-center gap-2 rounded-full border border-[#D3DCDA] bg-white px-4 text-[13.5px] font-medium text-[#1F2D2C] shadow-sm active:bg-[#E3F1EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E68]/40"
            >
              <Icono className="h-4 w-4 shrink-0 text-[#0F6E68]" />
              {label}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
        className="flex h-12 items-center gap-1.5 rounded-full bg-[#0F6E68] px-5 text-[14px] font-semibold text-white shadow-md transition-colors active:bg-[#0B5651] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E68]/40"
      >
        <Plus className="h-4 w-4" />
        Agregar
      </button>
    </div>
  );
}