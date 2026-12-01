/**
 * La vista de los juegos de dos equipos en la misma pantalla (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md): sale de
 * `lib/juegos/cuerda.ts` sin cambiar lo que hace, para que la usen todos los juegos a través de
 * `components/juegos/DosEquipos.tsx`.
 *
 * - En horizontal, `columnas`: dos mitades (rojo a la izquierda, azul a la derecha) o tres columnas si el juego tiene
 *   algo compartido en medio.
 * - En vertical, `cara`: cara a cara, con el azul arriba y girado 180°.
 * El botón de cambiar la vista solo sale si la otra cabe (`vistasPosibles`), y lo elegido a mano vale mientras no se
 * gire la pantalla (`vistaFinal`).
 */

export type Vista = 'columnas' | 'cara';

/** En vertical, cara a cara (el equipo azul arriba y girado); en horizontal, en columnas. */
export const vistaPara = (ancho: number, alto: number): Vista => (alto > ancho ? 'cara' : 'columnas');

/**
 * Las vistas que caben: en tres columnas hace falta ancho (tres tarjetas con teclas de 44 px), y cara a cara, alto
 * (dos tarjetas una encima de otra). En un móvil solo cabe la suya, y el botón de cambiar la vista no sale.
 */
export function vistasPosibles(ancho: number, alto: number): Vista[] {
  const v: Vista[] = [];
  if (ancho >= 640 && alto >= 340) v.push('columnas');
  if (alto >= 560 && ancho >= 300) v.push('cara');
  return v.length > 0 ? v : [vistaPara(ancho, alto)];
}

/** Lo elegido a mano: la vista y la que tocaba sola cuando se eligió (al girar la pantalla, deja de valer). */
export interface VistaElegida { vista: Vista; desde: Vista }

/** La vista que se usa: la elegida a mano mientras no se gire la pantalla y quepa; si no, la que toca sola. */
export function vistaFinal(ancho: number, alto: number, elegida: VistaElegida | null): Vista {
  const auto = vistaPara(ancho, alto);
  const posibles = vistasPosibles(ancho, alto);
  if (elegida && elegida.desde === auto && posibles.includes(elegida.vista)) return elegida.vista;
  return posibles.includes(auto) ? auto : posibles[0];
}

/**
 * La forma de un panel de equipo, para elegir el fondo ancho o alto: cara a cara, cada panel va de lado a lado (más
 * ancho que alto); en dos mitades, más alto salvo en pantallas muy apaisadas.
 */
export const formaDePanel = (vista: Vista, ancho: number, alto: number): 'ancho' | 'alto' =>
  (vista === 'cara' || ancho / 2 > alto * 0.9 ? 'ancho' : 'alto');
