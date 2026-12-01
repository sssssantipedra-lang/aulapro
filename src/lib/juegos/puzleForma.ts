/**
 * El trazado único de las piezas de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.3): muesca a la izquierda y
 * lengüeta a la derecha, o borde recto con «Bordes que ayudan». Todas las piezas de una palabra salen de aquí con el
 * mismo tamaño; lo dibuja `components/juegos/PiezaPuzle.tsx`.
 */
import type { Borde } from './puzlePiezas';

/** El ancho del cuerpo de la pieza en el `viewBox` (sin la lengüeta) y su alto. */
export const ANCHO_PIEZA = 100;
export const ALTO_PIEZA = 72;
/** El radio de la lengüeta y de la muesca, y cuánto asoma la lengüeta. */
export const RADIO = 11;
export const ASOMA = 18;

/** El trazado de una pieza con sus dos bordes (recto o de encaje). */
export function trazadoPieza(izq: Borde, der: Borde): string {
  const W = ANCHO_PIEZA, H = ALTO_PIEZA, m = H / 2, r = RADIO;
  const derecha = der === 'recto'
    ? `L ${W} ${H}`
    : `L ${W} ${m - r} C ${W + 4} ${m - r - 4} ${W + ASOMA} ${m - r - 6} ${W + ASOMA} ${m} C ${W + ASOMA} ${m + r + 6} ${W + 4} ${m + r + 4} ${W} ${m + r} L ${W} ${H}`;
  const izquierda = izq === 'recto'
    ? `L 0 0`
    : `L 0 ${m + r} C 4 ${m + r + 4} ${ASOMA} ${m + r + 6} ${ASOMA} ${m} C ${ASOMA} ${m - r - 6} 4 ${m - r - 4} 0 ${m - r} L 0 0`;
  return `M 0 0 L ${W} 0 ${derecha} L 0 ${H} ${izquierda} Z`;
}

