/**
 * El banco de «Efecto dominó» por tramos (docs/JUEGOS_DISENO.md, apartado 10). Se carga solo con el juego. Un tramo sin
 * cadenas no se puede elegir en los ajustes («Próximamente en este tramo»). Tipos y ayudas en `cadenasTipos.ts`.
 */
import type { Tramo } from '../../tramos';
import type { CadenaBanco } from './cadenasTipos';
import { CADENAS_E12 } from './cadenas-e12';
import { CADENAS_E34 } from './cadenas-e34';
import { CADENAS_P12 } from './cadenas-p12';
import { CADENAS_P34 } from './cadenas-p34';
import { CADENAS_P56 } from './cadenas-p56';

export type { CadenaBanco, CadenaJuego, IntrusaJuego, PasoJuego, TemaCadena, TextoDoble } from './cadenasTipos';
export { cadenaEn, tieneLenguaCadena } from './cadenasTipos';

export const CADENAS: Readonly<Record<Tramo, readonly CadenaBanco[]>> = {
  p12: CADENAS_P12,
  p34: CADENAS_P34,
  p56: CADENAS_P56,
  e12: CADENAS_E12,
  e34: CADENAS_E34,
};

export const TODAS_LAS_CADENAS: readonly CadenaBanco[] = Object.values(CADENAS).flat();

export const cadenaPorId = (id: string): CadenaBanco | undefined => TODAS_LAS_CADENAS.find(c => c.id === id);

/**
 * Lo mínimo para publicar un tramo (apartado 10, «Tamaño»): 12 cadenas en 6 parejas de 3 familias o más, que mezclen
 * Naturaleza e Historia y sociedad. Un tramo que no llega sale como «Próximamente en este tramo».
 */
export function tramoPublicable(cs: readonly CadenaBanco[]): boolean {
  const familias = new Map<string, number>();
  for (const c of cs) familias.set(c.familia, (familias.get(c.familia) ?? 0) + 1);
  const parejas = [...familias.values()].reduce((n, k) => n + Math.floor(k / 2), 0);
  return cs.length >= 12 && parejas >= 6 && familias.size >= 3 && cs.some(c => c.tema === 'natural') && cs.some(c => c.tema === 'social');
}
