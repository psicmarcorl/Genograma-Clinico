import { useEffect, useRef, useState } from 'react';
import { Baby, HeartHandshake, Plus, Sparkles, Stethoscope, UserPlus, Users } from 'lucide-react';
import LineSymbol from './LineSymbol';
import { SUBTIPOS_PAREJA } from '@/lib/genogram/constants';
import { nombreCorto } from '@/lib/genogram/labels';

const RELACIONES = [
  { id: 'hijo', label: 'Hijo o hija', Icono: Baby },
  { id: 'padre', label: 'Madre o padre', Icono: Users },
  { id: 'hermano', label: 'Hermano o hermana', Icono: UserPlus },
];

const ITEM =
  'flex min-h-[38px] w-full items-center gap-2 rounded-xl px-2.5 text-left text-[13px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5] focus-visible:bg-[#E3F1EF] focus-visible:outline-none';

/**
 * Botón principal del lienzo (escritorio): abre el menú para crear personas
 * y agregar vínculos o marcas sin depender de una selección previa.
 */
export default function AddMenu({
  persona,
  onPersonaNueva,
  onAccionRelacion,
  onRelacionEmocional,
  onCondicion,
  onConstruirIA,
}) {
  const [abierto, setAbierto] = useState(false);
  const cajaRef = useRef(null);
  const botonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => {
      if (cajaRef.current && !cajaRef.current.contains(e.target)) setAbierto(false);
    };
    const tecla = (e) => {
      if (e.key === 'Escape') {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', fuera, true);
    document.addEventListener('keydown', tecla, true);
    const primero = panelRef.current?.querySelector('[role="menuitem"]:not([disabled])');
    if (primero) primero.focus();
    return () => {
      document.removeEventListener('pointerdown', fuera, true);
      document.removeEventListener('keydown', tecla, true);
    };
  }, [abierto]);

  const elegir = (accion) => () => {
    setAbierto(false);
    accion();
  };

  return (
    <div ref={cajaRef} className="relative">
      <button
        ref={botonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
        className="flex h-9 items-center gap-1.5 rounded-full bg-[#0F6E68] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0B5651] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E68]/40"
      >
        <Plus className="h-4 w-4" />
        Agregar
      </button>

      {abierto && (
        <div
          ref={panelRef}
          role="menu"
          aria-label="Agregar al genograma"
          className="absolute left-0 top-[calc(100%+8px)] z-30 max-h-[min(80vh,640px)] w-[304px] overflow-y-auto rounded-2xl border border-[#D3DCDA] bg-white p-2 shadow-lg"
        >
          <p className="px-2.5 pb-1 pt-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#7D8E8B]">
            Personas
          </p>
          <button role="menuitem" type="button" onClick={elegir(onPersonaNueva)} className={ITEM}>
            <UserPlus className="h-4 w-4 shrink-0 text-[#0F6E68]" />
            <span>Persona nueva</span>
          </button>
          {onConstruirIA && (
            <button role="menuitem" type="button" onClick={elegir(onConstruirIA)} className={ITEM}>
              <Sparkles className="h-4 w-4 shrink-0 text-[#0F6E68]" />
              <span>Construir con IA</span>
            </button>
          )}

          <div className="mt-1.5 border-t border-[#EDF1F0] px-0.5 pt-2">
            <p className="px-2 pb-1.5 text-[11.5px] leading-snug text-[#55655F]">
              {persona
                ? `Relacionada con ${nombreCorto(persona)} (seleccionada):`
                : 'Selecciona primero a una persona'}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {RELACIONES.map(({ id, label, Icono }) => (
                <button
                  key={id}
                  role="menuitem"
                  type="button"
                  disabled={!persona}
                  onClick={elegir(() => onAccionRelacion(id))}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D3DCDA] px-2.5 text-left text-[12.5px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E68]/40 disabled:cursor-not-allowed disabled:border-[#E7ECEB] disabled:text-[#B4C0BE] disabled:hover:bg-transparent"
                >
                  <Icono className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>

            <p className="px-2 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-wide text-[#7D8E8B]">
              Pareja
            </p>
            <div className="rounded-xl border border-[#EDF1F0] p-1">
              {SUBTIPOS_PAREJA.map((subtipo) => (
                <button
                  key={subtipo.id}
                  role="menuitem"
                  type="button"
                  disabled={!persona}
                  onClick={elegir(() => onAccionRelacion('pareja', subtipo.id))}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-1.5 text-left text-[12.5px] font-medium text-[#1F2D2C] transition-colors hover:bg-[#F3F6F5] focus-visible:bg-[#E3F1EF] focus-visible:outline-none disabled:cursor-not-allowed disabled:text-[#B4C0BE] disabled:hover:bg-transparent"
                >
                  <LineSymbol subtipo={subtipo.id} color={persona ? '#1F2D2C' : '#B4C0BE'} />
                  <span className="truncate">{subtipo.nombre}</span>
                </button>
              ))}
            </div>
          </div>

          <span className="my-2 block h-px bg-[#D3DCDA]" />
          <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#7D8E8B]">
            Vínculos y marcas
          </p>
          <button role="menuitem" type="button" onClick={elegir(onRelacionEmocional)} className={ITEM}>
            <HeartHandshake className="h-4 w-4 shrink-0 text-[#0F6E68]" />
            <span className="leading-snug">Relación emocional entre dos personas</span>
          </button>
          <button role="menuitem" type="button" onClick={elegir(onCondicion)} className={ITEM}>
            <Stethoscope className="h-4 w-4 shrink-0 text-[#0F6E68]" />
            <span>Condición o evento</span>
          </button>
        </div>
      )}
    </div>
  );
}