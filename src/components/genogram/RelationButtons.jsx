import { Heart, Baby, Users, UserPlus, UserRound, HeartHandshake, Activity } from 'lucide-react';

export const ACCIONES_ESCRITORIO = [
  { id: 'pareja', label: '+ Pareja', Icono: Heart },
  { id: 'hijo', label: '+ Hijo/a', Icono: Baby },
  { id: 'padres', label: '+ Padres', Icono: Users },
  { id: 'hermano', label: '+ Hermano/a', Icono: UserPlus },
];

export const ACCIONES_MOVIL = [
  { id: 'pareja', label: '+ Pareja', Icono: Heart },
  { id: 'hijo', label: '+ Hijo o hija', Icono: Baby },
  { id: 'padre', label: '+ Madre o padre', Icono: UserRound },
  { id: 'hermano', label: '+ Hermano o hermana', Icono: UserPlus },
  { id: 'hijo_adoptivo', label: '+ Hijo adoptivo', Icono: HeartHandshake },
  { id: 'embarazo', label: '+ Embarazo o pérdida', Icono: Activity },
];

export function BotonRelacion({ accion, onClick, alto = 44 }) {
  const { Icono } = accion;
  return (
    <button
      type="button"
      onClick={() => onClick(accion.id)}
      style={{ minHeight: alto }}
      className="flex items-center justify-center gap-2 rounded-2xl border border-[#D3DCDA] bg-white px-3 text-[13px] font-medium text-[#1F2D2C] transition-colors active:bg-[#E3F1EF] hover:bg-[#F3F6F5]"
    >
      <Icono className="h-4 w-4 shrink-0 text-[#0F6E68]" />
      <span className="truncate">{accion.label}</span>
    </button>
  );
}