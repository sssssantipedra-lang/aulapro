/**
 * El banco de «El avión de las frases»: las frases de 1.º a 6.º de Primaria (1-12-2026) y de ESO (2-12-2026, tanda 3
 * de docs/JUEGOS_DISENO.md, apartado 12.2). Se carga solo con el juego.
 */
import { FRASES_P12 } from './avion-p12';
import { FRASES_P34 } from './avion-p34';
import { FRASES_P56 } from './avion-p56';
import { FRASES_E12 } from './avion-e12';
import { FRASES_E34 } from './avion-e34';
import type { FraseAvion } from './avion-tipos';

export type { Billete, Cuando, DibujoBillete, Ficha, FraseAvion, Funcion, Prep, Senal, Texto3, Trampa } from './avion-tipos';
export { conComa, fichasDe, normal, palabrasDe } from './avion-tipos';
export { REGLAS_AVION, textoRegla } from './avion-reglas';

export const FRASES_AVION: readonly FraseAvion[] = [...FRASES_P12, ...FRASES_P34, ...FRASES_P56, ...FRASES_E12, ...FRASES_E34];
