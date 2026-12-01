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
