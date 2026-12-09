import { useEffect, useState, type RefObject } from 'react';

/**
 * El tamaño en píxeles de un elemento, al día con `ResizeObserver`, para que las herramientas en ventana (grupo A:
 * recta, marco, tabla, ábaco, reloj y geoplano) dibujen a la medida de la ventana, pequeña o de proyector. Sin
 * `ResizeObserver` (las pruebas), se queda en `inicial`.
 */
export function useTamanoA(ref: RefObject<HTMLElement | null>, inicial = { w: 480, h: 300 }): { w: number; h: number } {
  const [tam, setTam] = useState(inicial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(entradas => {
      const r = entradas[0]?.contentRect;
      if (!r || r.width <= 0 || r.height <= 0) return;
      setTam(prev => (Math.abs(prev.w - r.width) < 0.5 && Math.abs(prev.h - r.height) < 0.5 ? prev : { w: r.width, h: r.height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return tam;
}
