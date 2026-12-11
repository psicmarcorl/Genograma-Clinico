import { useEffect, useState } from 'react';

export function useMediaQuery(consulta) {
  const [coincide, setCoincide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(consulta).matches,
  );

  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const manejar = (e) => setCoincide(e.matches);
    mq.addEventListener('change', manejar);
    return () => mq.removeEventListener('change', manejar);
  }, [consulta]);

  return coincide;
}