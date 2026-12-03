/**
 * El banco entero de «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5): 1.º y 2.º desde el diccionario
 * de dibujos (`caca-p12.ts`) y los demás tramos escritos a mano (`caca-p34.ts` a `caca-e34.ts`). Se carga solo con el
 * juego, nunca desde `i18n`.
 */
import type { Tramo } from '../../tramos';
import { lotsDeFiles, type LotCaca } from './caca';
import { lotsP12 } from './caca-p12';
import { FILES_P34 } from './caca-p34';
import { FILES_P56 } from './caca-p56';
import { FILES_E12 } from './caca-e12';
import { FILES_E34 } from './caca-e34';

export const BANC_CACA: readonly LotCaca[] = [
  ...lotsP12(),
  ...lotsDeFiles('p34', FILES_P34),
  ...lotsDeFiles('p56', FILES_P56),
  ...lotsDeFiles('e12', FILES_E12),
  ...lotsDeFiles('e34', FILES_E34),
];

/** Los lotes de un tramo. */
export const lotsDelTram = (t: Tramo): LotCaca[] => BANC_CACA.filter(l => l.tramo === t);
