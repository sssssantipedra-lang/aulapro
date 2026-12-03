/**
 * El banco de Ciencias de «¡Al cajón!» por tramos (docs/JUEGOS_DISENO.md, apartado 9). Se carga solo con el juego.
 * Un tramo sin colecciones no se puede elegir en los ajustes («Próximamente en este tramo»). Cada colección lleva su
 * valenciano en el campo `va` (de `valencia-*.ts`, 1-12-2026); para jugar en una lengua, `coleccionEn` (`lengua.ts`).
 */
import type { Tramo } from '../../tramos';
import { COLECCIONES_E12 } from './ejemplares-e12';
import { COLECCIONES_E34 } from './ejemplares-e34';
import { COLECCIONES_P12 } from './ejemplares-p12';
import { COLECCIONES_P34 } from './ejemplares-p34';
import { COLECCIONES_P56 } from './ejemplares-p56';
import { ambValencia, type ColeccionBanco, type TraduccionVa } from './tipos';
import { VA_E12 } from './valencia-e12';
import { VA_E34 } from './valencia-e34';
import { VA_P12 } from './valencia-p12';
import { VA_P34 } from './valencia-p34';
import { VA_P56 } from './valencia-p56';

export type { CajaBanco, ColeccionBanco, CriterioBanco, DoradaBanco, EjemplarBanco, TraduccionVa } from './tipos';
export { coleccionEn, nombreEjemplar, teValencia, tieneLengua } from './lengua';

/** El valenciano de cada colección, por su id (las pruebas comprueban que no sobra ni falta nada). */
export const VALENCIA: Readonly<Record<string, TraduccionVa>> = { ...VA_P12, ...VA_P34, ...VA_P56, ...VA_E12, ...VA_E34 };

const conVa = (cs: readonly ColeccionBanco[]) => cs.map(c => ambValencia(c, VALENCIA[c.id]));

export const COLECCIONES: Readonly<Record<Tramo, readonly ColeccionBanco[]>> = {
  p12: conVa(COLECCIONES_P12),
  p34: conVa(COLECCIONES_P34),
  p56: conVa(COLECCIONES_P56),
  e12: conVa(COLECCIONES_E12),
  e34: conVa(COLECCIONES_E34),
};

export const TODAS_LAS_COLECCIONES: readonly ColeccionBanco[] = Object.values(COLECCIONES).flat();

export const coleccionPorId = (id: string): ColeccionBanco | undefined => TODAS_LAS_COLECCIONES.find(c => c.id === id);
