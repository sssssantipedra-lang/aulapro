/**
 * El azar con semilla de los juegos (sale de `lib/juegos/cuerda.ts` el 30-11-2026, sin cambiar lo que hace): las
 * partidas son reductores puros y el azar va dentro del estado, como una semilla. Un módulo pequeño, para que los
 * juegos nuevos no carguen el código de la cuerda.
 */

export type Azar = () => number;

/** Mulberry32: un azar pequeño y repetible. Devuelve el azar y la semilla con la que seguir. */
export function azarConSemilla(semilla: number): { azar: Azar; semilla: () => number } {
  let s = semilla >>> 0;
  return {
    azar: () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    semilla: () => s,
  };
}

/** Un entero entre `min` y `max`, los dos incluidos. */
export const entre = (azar: Azar, min: number, max: number): number => min + Math.floor(azar() * (max - min + 1));

/** Uno de la lista, al azar. */
export const unoDe = <T>(azar: Azar, xs: readonly T[]): T => xs[Math.floor(azar() * xs.length)];

/** Una copia barajada (Fisher-Yates). */
export function barajar<T>(azar: Azar, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Una semilla nueva para una partida (fuera de los reductores: es lo único que no es puro). */
export const semillaNueva = (): number => (Math.random() * 2 ** 32) >>> 0;
