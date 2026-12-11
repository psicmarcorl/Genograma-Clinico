import { useCallback, useEffect, useState } from 'react';
import { api, iaDisponible } from '@/api/client';

export const LIMITE_IA = 20;

const hoy = () => new Date().toISOString().slice(0, 10);

/**
 * Ajustes del asistente de IA del usuario (una fila por cuenta, privada).
 * El asistente está apagado hasta que el usuario lo activa y acepta el aviso.
 */
export function useAjustesIA() {
  const [ajustes, setAjustes] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const respuesta = await api.entities.AjustesIA.filter({}, { limit: 1 });
    const lista = Array.isArray(respuesta) ? respuesta : (respuesta?.items || []);
    setAjustes(lista[0] || null);
    return lista[0] || null;
  }, []);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        await cargar();
      } finally {
        if (vivo) setCargando(false);
      }
    })();
    return () => { vivo = false; };
  }, [cargar]);

  const guardar = useCallback(async (patch) => {
    if (ajustes?.id) {
      await api.entities.AjustesIA.update(ajustes.id, patch);
      setAjustes((prev) => ({ ...(prev || {}), ...patch }));
      return;
    }
    const nuevo = await api.entities.AjustesIA.create({
      asistente_ia: false,
      consentimiento_ia: false,
      solicitudes_fecha: '',
      solicitudes_hoy: 0,
      ...patch,
    });
    setAjustes(nuevo);
  }, [ajustes]);

  const usadas = ajustes?.solicitudes_fecha === hoy() ? Number(ajustes?.solicitudes_hoy) || 0 : 0;
  const consentimiento = !!ajustes?.consentimiento_ia;
  const iaActiva = iaDisponible && !!(ajustes?.asistente_ia && consentimiento);

  return {
    ajustes,
    cargando,
    disponible: iaDisponible,
    iaActiva,
    consentimiento,
    usadas,
    limite: LIMITE_IA,
    guardar,
    recargar: cargar,
  };
}