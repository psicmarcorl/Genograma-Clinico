import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import DiagramContent from './DiagramContent';
import { COLORS } from '@/lib/genogram/constants';
import { UMBRAL_ARRASTRE, ajustarPosicion } from '@/lib/genogram/drag';

const MIN_K = 0.35;
const MAX_K = 2.6;

/**
 * Lienzo interactivo: pan arrastrando el fondo, zoom con rueda y pellizco,
 * arrastre de cada símbolo (con imán y guías de alineación) y selección.
 */
export default function Canvas({
  persons,
  relationships,
  palette,
  pos,
  selectedId,
  vinculoFirst,
  setVinculoFirst,
  modo,
  tool,
  resetKey,
  iman = false,
  onSelect,
  onEmptyTap,
  onMovePerson,
  onDragState,
  onNecesitaLibre,
  onLineTap,
  onVinculoPair,
  centerRef,
  children,
  overlay,
}) {
  const wrapRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const pointers = useRef(new Map());
  const panRef = useRef(null);
  const pinchRef = useRef(null);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const didFit = useRef(false);
  const guiasFirmaRef = useRef('');
  const [arrastrandoId, setArrastrandoId] = useState(null);
  const [guias, setGuias] = useState([]);

  useEffect(() => {
    didFit.current = false;
  }, [resetKey]);

  useEffect(() => {
    if (didFit.current) return;
    const el = wrapRef.current;
    if (!el) return;
    const ids = persons.map((p) => p.id).filter((id) => pos[id]);
    if (!ids.length) return;
    const xs = ids.map((id) => pos[id].x);
    const ys = ids.map((id) => pos[id].y);
    const minX = Math.min(...xs) - 90;
    const maxX = Math.max(...xs) + 90;
    const minY = Math.min(...ys) - 120;
    const maxY = Math.max(...ys) + 150;
    const w = el.clientWidth || 800;
    const h = el.clientHeight || 600;
    const k = Math.max(MIN_K, Math.min(1.1, Math.min(w / (maxX - minX), h / (maxY - minY))));
    setView({ k, x: (w - (minX + maxX) * k) / 2, y: (h - (minY + maxY) * k) / 2 });
    didFit.current = true;
  }, [persons, pos]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const v = viewRef.current;
      const factor = Math.exp(-e.deltaY * 0.0018);
      const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
      setView({ k, x: cx - (cx - v.x) * (k / v.k), y: cy - (cy - v.y) * (k / v.k) });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const toWorld = (clientX, clientY) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const v = viewRef.current;
    return { x: (clientX - rect.left - v.x) / v.k, y: (clientY - rect.top - v.y) / v.k };
  };

  // Permite crear símbolos en el centro de la vista visible.
  if (centerRef) {
    centerRef.current = () => {
      const el = wrapRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      return toWorld(rect.left + el.clientWidth / 2, rect.top + el.clientHeight / 2);
    };
  }

  const inicioPinza = () => {
    const [p1, p2] = [...pointers.current.values()];
    const rect = wrapRef.current.getBoundingClientRect();
    const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    const v = viewRef.current;
    return {
      dist: Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
      k: v.k,
      wp: { x: (mid.x - rect.left - v.x) / v.k, y: (mid.y - rect.top - v.y) / v.k },
    };
  };

  const finalizarArrastre = () => {
    const arrastre = dragRef.current;
    dragRef.current = null;
    guiasFirmaRef.current = '';
    setArrastrandoId(null);
    setGuias([]);
    if (arrastre?.activo && onDragState) onDragState(false);
    return arrastre;
  };

  // Red de seguridad: si el puntero se suelta fuera del lienzo (ratón o móvil).
  useEffect(() => {
    const fin = () => {
      if (dragRef.current) finalizarArrastre();
      pointers.current.clear();
      pinchRef.current = null;
      panRef.current = null;
      movedRef.current = false;
    };
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);
    return () => {
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBgDown = (e) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (wrapRef.current.setPointerCapture) wrapRef.current.setPointerCapture(e.pointerId);
    if (pointers.current.size === 2) {
      pinchRef.current = inicioPinza();
      panRef.current = null;
    } else if (pointers.current.size === 1) {
      panRef.current = { cx: e.clientX, cy: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y };
      movedRef.current = false;
    }
  };

  const handlePersonDown = (e, id) => {
    e.stopPropagation();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (wrapRef.current.setPointerCapture) wrapRef.current.setPointerCapture(e.pointerId);

    if (pointers.current.size === 2) {
      if (dragRef.current) finalizarArrastre();
      pinchRef.current = inicioPinza();
      return;
    }

    // Con las herramientas de vínculo o condición el toque solo selecciona.
    if (tool === 'vinculo' || tool === 'condicion') {
      dragRef.current = { id, activo: false };
      movedRef.current = false;
      return;
    }

    const base = pos[id] || { x: 0, y: 0 };
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      base: { x: base.x, y: base.y },
      off: null,
      ultimo: null,
      activo: false,
    };
    movedRef.current = false;
  };

  const handleMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size >= 2 && pinchRef.current) {
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const rect = wrapRef.current.getBoundingClientRect();
      const mid = { x: (p1.x + p2.x) / 2 - rect.left, y: (p1.y + p2.y) / 2 - rect.top };
      const k = Math.min(MAX_K, Math.max(MIN_K, pinchRef.current.k * (dist / pinchRef.current.dist)));
      setView({ k, x: mid.x - pinchRef.current.wp.x * k, y: mid.y - pinchRef.current.wp.y * k });
      return;
    }

    const arrastre = dragRef.current;
    if (arrastre) {
      if (!arrastre.activo) {
        const recorrido = Math.hypot(e.clientX - arrastre.startX, e.clientY - arrastre.startY);
        if (recorrido < UMBRAL_ARRASTRE) return;
        // Al arrastrar en modo Guiado se pasa a Libre conservando las posiciones.
        if (modo !== 'libre' && onNecesitaLibre) onNecesitaLibre();
        const w0 = toWorld(arrastre.startX, arrastre.startY);
        arrastre.off = { x: w0.x - arrastre.base.x, y: w0.y - arrastre.base.y };
        arrastre.activo = true;
        movedRef.current = true;
        setArrastrandoId(arrastre.id);
        if (onDragState) onDragState(true);
      }

      const w = toWorld(e.clientX, e.clientY);
      const otros = persons
        .filter((p) => String(p.id) !== String(arrastre.id) && pos[p.id])
        .map((p) => pos[p.id]);
      const ajuste = ajustarPosicion(w.x - arrastre.off.x, w.y - arrastre.off.y, { iman, otros });
      const firma = ajuste.guias.map((g) => `${g.eje}${g.valor}`).join(',');
      if (firma !== guiasFirmaRef.current) {
        guiasFirmaRef.current = firma;
        setGuias(ajuste.guias);
      }
      const ultimo = arrastre.ultimo;
      if (!ultimo || ultimo.x !== ajuste.x || ultimo.y !== ajuste.y) {
        arrastre.ultimo = { x: ajuste.x, y: ajuste.y };
        onMovePerson(arrastre.id, ajuste.x, ajuste.y);
      }
      return;
    }

    if (panRef.current) {
      const p = panRef.current;
      if (!movedRef.current && Math.hypot(e.clientX - p.cx, e.clientY - p.cy) > 4) movedRef.current = true;
      setView((v) => ({ ...v, x: p.vx + (e.clientX - p.cx), y: p.vy + (e.clientY - p.cy) }));
    }
  };

  const handleTapPersona = (id) => {
    if (tool === 'vinculo') {
      if (!vinculoFirst) setVinculoFirst(id);
      else if (String(vinculoFirst) !== String(id)) {
        onVinculoPair(vinculoFirst, id);
        setVinculoFirst(null);
      } else setVinculoFirst(null);
      return;
    }
    onSelect(id);
  };

  const handleUp = (e) => {
    const teniaPuntero = pointers.current.has(e.pointerId);
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;

    const arrastre = dragRef.current;
    finalizarArrastre();

    if (arrastre) {
      if (!arrastre.activo) handleTapPersona(arrastre.id);
    } else if (teniaPuntero && !movedRef.current && panRef.current) {
      if (onEmptyTap) onEmptyTap();
    }
    panRef.current = null;
    movedRef.current = false;
  };

  const zoom = (factor) => {
    const el = wrapRef.current;
    if (!el) return;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    const v = viewRef.current;
    const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
    setView({ k, x: cx - (cx - v.x) * (k / v.k), y: cy - (cy - v.y) * (k / v.k) });
  };

  const puntos = Object.values(pos || {});
  const caja = puntos.length
    ? {
        minX: Math.min(...puntos.map((p) => p.x)) - 90,
        maxX: Math.max(...puntos.map((p) => p.x)) + 90,
        minY: Math.min(...puntos.map((p) => p.y)) - 110,
        maxY: Math.max(...puntos.map((p) => p.y)) + 170,
      }
    : { minX: 0, maxX: 0, minY: 0, maxY: 0 };

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 touch-none select-none overflow-hidden bg-[#F3F6F5]"
      onPointerDown={handleBgDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
    >
      <svg className="block h-full w-full">
        <defs>
          <pattern id="gridDots" width={22} height={22} patternUnits="userSpaceOnUse">
            <circle cx={1.6} cy={1.6} r={1.1} fill={COLORS.grid} />
          </pattern>
        </defs>
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          <rect x={-8000} y={-8000} width={20000} height={20000} fill="url(#gridDots)" />
          {guias.map((g) => (
            g.eje === 'x' ? (
              <line
                key={`gx-${g.valor}`}
                x1={g.valor}
                y1={caja.minY}
                x2={g.valor}
                y2={caja.maxY}
                stroke="#0F6E68"
                strokeWidth={1.4}
                strokeDasharray="7 6"
                opacity={0.65}
              />
            ) : (
              <line
                key={`gy-${g.valor}`}
                x1={caja.minX}
                y1={g.valor}
                x2={caja.maxX}
                y2={g.valor}
                stroke="#0F6E68"
                strokeWidth={1.4}
                strokeDasharray="7 6"
                opacity={0.65}
              />
            )
          ))}
          <DiagramContent
            persons={persons}
            relationships={relationships}
            palette={palette}
            pos={pos}
            selectedId={selectedId}
            interactive
            libre={modo === 'libre'}
            draggingId={arrastrandoId}
            cursorPersona={tool === 'vinculo' || tool === 'condicion' ? 'pointer' : arrastrandoId ? 'grabbing' : 'grab'}
            onPersonDown={handlePersonDown}
            onLineTap={onLineTap}
            vinculoFirst={vinculoFirst}
            markerId="diagram-arrow"
          />
        </g>
      </svg>

      <div
        className="contents"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
      >
        {children}
        <div className="absolute bottom-4 right-4 z-20 hidden items-center gap-1 rounded-full border border-[#D3DCDA] bg-white px-1.5 py-1.5 shadow-sm md:flex">
          <button onClick={() => zoom(0.8)} aria-label="Alejar" className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2D2C] hover:bg-[#F3F6F5]">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-[12px] font-medium text-[#55655F]">
            {Math.round(view.k * 100)}%
          </span>
          <button onClick={() => zoom(1.25)} aria-label="Acercar" className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2D2C] hover:bg-[#F3F6F5]">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {overlay}
      </div>
    </div>
  );
}