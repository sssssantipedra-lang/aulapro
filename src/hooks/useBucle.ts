/**
 * El bucle de los juegos en tiempo real (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md): un solo
 * `requestAnimationFrame` por juego que da el tiempo de juego a quien lo pida (normalmente,
 * `ahora => despachar({ tipo: 'tick', ahora })`, para que el reductor de la partida siga siendo puro, sin `Date.now()`).
 *
 * `ahora` es el **tiempo de juego** en milisegundos: empieza en 0 al arrancar el bucle y no corre mientras está en
 * pausa (`activo` falso) ni con la pestaña oculta. Así, al volver de otra pestaña o de una pausa, nada da un salto (el
 * personaje no aparece al otro lado del río ni se acaba la paciencia de golpe). Entre dos fotogramas no pasan nunca
 * más de `MAX_PASO` ms, por si el navegador se queda parado un momento.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

/** Lo más que avanza el tiempo de juego entre dos fotogramas. */
export const MAX_PASO = 100;

/** El reloj de juego, sin navegador: suma lo que pasa entre fotogramas mientras corre (así se prueba). */
export interface RelojDeJuego { ahora: number; ultimo: number | null }

export const relojNuevo = (): RelojDeJuego => ({ ahora: 0, ultimo: null });

/** Un fotograma en el instante real `t` (ms): el reloj avanza lo que ha pasado, como mucho `MAX_PASO`. */
export function avanzarReloj(r: RelojDeJuego, t: number): RelojDeJuego {
  if (r.ultimo === null) return { ahora: r.ahora, ultimo: t };
  return { ahora: r.ahora + Math.min(MAX_PASO, Math.max(0, t - r.ultimo)), ultimo: t };
}

/** Parar (pausa o pestaña oculta): el siguiente fotograma vuelve a contar desde él, sin el tiempo parado. */
export const pararReloj = (r: RelojDeJuego): RelojDeJuego => ({ ahora: r.ahora, ultimo: null });

/**
 * Llama a `alTick(ahora)` en cada fotograma mientras `activo`, con el tiempo de juego. `reiniciar` (por ejemplo, el
 * número de la partida) vuelve a poner el reloj a 0. Devuelve una función que lee el tiempo de juego en cualquier
 * momento (para apuntar cuándo pasó algo fuera del bucle, como un toque).
 */
export function useBucle(alTick: (ahora: number) => void, activo: boolean, reiniciar: unknown = 0): () => number {
  const reloj = useRef<RelojDeJuego>(relojNuevo());
  const tick = useRef(alTick);
  useLayoutEffect(() => { tick.current = alTick; }, [alTick]);

  useEffect(() => { reloj.current = relojNuevo(); }, [reiniciar]);

  useEffect(() => {
    if (!activo || typeof requestAnimationFrame !== 'function') return;
    let id = 0;
    let oculta = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    const cuadro = (t: number) => {
      id = requestAnimationFrame(cuadro);
      if (oculta) return;
      reloj.current = avanzarReloj(reloj.current, t);
      tick.current(reloj.current.ahora);
    };
    const alCambiar = () => {
      oculta = document.visibilityState === 'hidden';
      reloj.current = pararReloj(reloj.current);
    };
    document.addEventListener('visibilitychange', alCambiar);
    id = requestAnimationFrame(cuadro);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', alCambiar);
      reloj.current = pararReloj(reloj.current);
    };
  }, [activo]);

  return useCallback(() => reloj.current.ahora, []);
}
