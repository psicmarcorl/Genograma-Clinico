import { useEffect, useState } from 'react';

export function useIsDesktop() {
  const [esEscritorio, setEsEscritorio] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const manejar = (e) => setEsEscritorio(e.matches);
    mq.addEventListener('change', manejar);
    return () => mq.removeEventListener('change', manejar);
  }, []);

  return esEscritorio;
}