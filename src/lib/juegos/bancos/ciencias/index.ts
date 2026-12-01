/**
 * El banco de Ciencias de «¡Al cajón!» por tramos (docs/JUEGOS_DISENO.md, apartado 9). Se carga solo con el juego.
 * Un tramo sin colecciones no se puede elegir en los ajustes («Próximamente en este tramo»).
 */
import type { Tramo } from '../../tramos';
import { COLECCIONES_E12 } from './ejemplares-e12';
import { COLECCIONES_E34 } from './ejemplares-e34';
import { COLECCIONES_P12 } from './ejemplares-p12';
import { COLECCIONES_P34 } from './ejemplares-p34';
import { COLECCIONES_P56 } from './ejemplares-p56';
import type { ColeccionBanco } from './tipos';

export type { CajaBanco, ColeccionBanco, CriterioBanco, DoradaBanco, EjemplarBanco } from './tipos';

export const COLECCIONES: Readonly<Record<Tramo, readonly ColeccionBanco[]>> = {
  p12: COLECCIONES_P12,
  p34: COLECCIONES_P34,
  p56: COLECCIONES_P56,
  e12: COLECCIONES_E12,
  e34: COLECCIONES_E34,
};

export const TODAS_LAS_COLECCIONES: readonly ColeccionBanco[] = Object.values(COLECCIONES).flat();

export const coleccionPorId = (id: string): ColeccionBanco | undefined => TODAS_LAS_COLECCIONES.find(c => c.id === id);
