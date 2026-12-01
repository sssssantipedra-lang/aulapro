/**
 * Los dibujos de «Efecto dominó» (docs/JUEGOS.md, «Efecto dominó», «Huecos de imagen»): dónde busca el juego los del
 * dueño y qué dibujos de código hay. Los componentes que los pintan están en `components/juegos/DominoPiezas.tsx`.
 */

/** Un hueco del juego: portada, fondos, fichas y campana. */
export const HUECO_DOMINO = (n: string) => `juegos/domino/${n}.webp`;
/** Los dibujos de pasos que no están en el catálogo, compartidos con «¡Al cajón!». */
export const HUECO_CIENCIAS_DOMINO = (id: string) => `juegos/ciencias/${id}.webp`;

/** Los dibujos hechos con código (`svg:<nombre>` en el banco): lo que no está en el catálogo y no tiene emoji. */
export const DIBUJOS_SVG = [
  'semilla', 'crisalida', 'capullo', 'huevos-hoja', 'huevos-agua', 'renacuajo', 'renacuajo-patas', 'saco',
  'luna-nueva', 'luna-creciente', 'luna-llena', 'luna-menguante',
] as const;
export type DibujoSvg = (typeof DIBUJOS_SVG)[number];

export const esDibujoSvg = (s: string): s is `svg:${DibujoSvg}` => s.startsWith('svg:') && (DIBUJOS_SVG as readonly string[]).includes(s.slice(4));

/** Un id del catálogo de la app («ani-rana»); lo demás es un emoji o un dibujo de código. */
export const esCatalogoDomino = (s: string) => /^[a-z]{3}-[a-z0-9-]+$/.test(s);

/** El hueco de un paso: el suyo, o el nombre de su dibujo de código. */
export function huecoDePaso(p: { imagen?: string; hueco?: string }): string | null {
  if (p.hueco) return p.hueco;
  if (p.imagen?.startsWith('svg:')) return p.imagen.slice(4);
  return null;
}

/**
 * Dónde va cada hueco en la mesa (fila y columna de la rejilla): una fila, con una columna libre al principio para el
 * personaje y la campana al final; o dos en zigzag, la segunda de derecha a izquierda, con la campana al final de ella.
 */
export function colocacion(n: number, filas: 1 | 2): { columnas: number; hueco: (k: number) => { fila: number; col: number; vuelta: boolean }; meta: { fila: number; col: number } } {
  if (filas === 1) return { columnas: n + 2, hueco: k => ({ fila: 1, col: k + 2, vuelta: false }), meta: { fila: 1, col: n + 2 } };
  const cols = Math.ceil(n / 2);
  return {
    columnas: cols + 1,
    hueco: k => (k < cols ? { fila: 1, col: k + 2, vuelta: false } : { fila: 2, col: cols + 1 - (k - cols), vuelta: true }),
    meta: { fila: 2, col: 2 * cols + 1 - n },
  };
}
