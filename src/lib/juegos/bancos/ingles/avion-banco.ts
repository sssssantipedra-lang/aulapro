/**
 * El banco de «El avión de las frases» (1-12-2026): las frases de 1.º a 6.º de Primaria. Se carga solo con el juego.
 * ESO llega en la tanda 3 (docs/JUEGOS_DISENO.md, apartado 12.2): hasta entonces sale como «Próximamente en este tramo».
 */
import { FRASES_P12 } from './avion-p12';
import { FRASES_P34 } from './avion-p34';
import { FRASES_P56 } from './avion-p56';
import type { FraseAvion } from './avion-tipos';

export type { Billete, Cuando, DibujoBillete, Ficha, FraseAvion, Funcion, Prep, Senal, Texto3, Trampa } from './avion-tipos';
export { fichasDe, normal, palabrasDe } from './avion-tipos';
export { REGLAS_AVION, textoRegla } from './avion-reglas';

export const FRASES_AVION: readonly FraseAvion[] = [...FRASES_P12, ...FRASES_P34, ...FRASES_P56];
