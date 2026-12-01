/**
 * Una pieza de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.3): **todas iguales**. Un solo trazado SVG, con la
 * muesca a la izquierda y la lengüeta a la derecha, del mismo ancho para todas las piezas de una palabra (el texto se
 * ajusta dentro); con «Bordes que ayudan», el borde de la primera es recto a la izquierda y el de la última, a la
 * derecha (las gemelas copian el de la pieza a la que imitan). Sin color por tipo: cartón claro con texto oscuro (7:1
 * o más) hasta acertar; nunca una imagen. El trazado sale de `trazadoPieza`, que una prueba compara entre piezas.
 */
import type { Borde } from '../../lib/juegos/puzlePiezas';
import { ALTO_PIEZA, ANCHO_PIEZA, ASOMA, trazadoPieza } from '../../lib/juegos/puzleForma';

/** El dibujo de la pieza (el botón y el texto los pone quien la usa). */
export function FormaPieza({ izq, der, className }: { izq: Borde; der: Borde; className?: string }) {
  return (
    <svg className={`pzl-forma${className ? ` ${className}` : ''}`} viewBox={`-2 -2 ${ANCHO_PIEZA + ASOMA + 4} ${ALTO_PIEZA + 4}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="pzl-carton" d={trazadoPieza(izq, der)} />
      <path className="pzl-brillo" d={`M 6 6 L ${ANCHO_PIEZA - 6} 6`} />
    </svg>
  );
}
