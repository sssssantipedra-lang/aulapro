/**
 * Todo lo que el menú lateral de la pizarra puede añadir, junto: las definiciones de las piezas libres de cada
 * familia, las herramientas nuevas en ventana y sus recursos del menú (`lib/manipulativos/tipos.ts`). La pantalla
 * (`pages/SecClassroom.tsx`) lo lee de aquí. Una familia nueva se añade a estas listas.
 */
import type { DefinicionPieza, ElementoRecurso } from '../../lib/manipulativos/tipos';
import type { DefinicionHerramienta } from '../live/herramientas/tipos';
import { DEFINICIONES_NUMEROS, RECURSOS_NUMEROS } from './piezas/numeros';
import { DEFINICIONES_FRACCIONES, RECURSOS_FRACCIONES } from './piezas/fracciones';
import { DEFINICIONES_GEOMETRIA, RECURSOS_GEOMETRIA } from './piezas/geometria';
import { DEFINICIONES_MEDIDA, RECURSOS_MEDIDA } from './piezas/medida';
import { DEFINICIONES_ALGEBRA, RECURSOS_ALGEBRA } from './piezas/algebra';
import { DEFINICIONES_AZAR, RECURSOS_AZAR } from './piezas/azar';
import { DEFINICIONES_DINERO, RECURSOS_DINERO } from './piezas/dinero';
import { HERRAMIENTAS_A, RECURSOS_A } from '../live/herramientas/grupoA';
import { HERRAMIENTAS_B, RECURSOS_B } from '../live/herramientas/grupoB';
import { RECURSOS_BASE } from './recursosBase';

const LISTA_PIEZAS: readonly DefinicionPieza[] = [
  ...DEFINICIONES_NUMEROS, ...DEFINICIONES_FRACCIONES, ...DEFINICIONES_GEOMETRIA, ...DEFINICIONES_MEDIDA,
  ...DEFINICIONES_ALGEBRA, ...DEFINICIONES_AZAR, ...DEFINICIONES_DINERO,
];

/** Las definiciones de las piezas libres, por tipo. */
export const DEFINICIONES_PIEZAS: Readonly<Record<string, DefinicionPieza>> = Object.fromEntries(LISTA_PIEZAS.map(d => [d.tipo, d]));

/** Las herramientas nuevas en ventana (recta numérica, geoplano, balanza…). */
export const HERRAMIENTAS_NUEVAS: readonly DefinicionHerramienta[] = [...HERRAMIENTAS_A, ...HERRAMIENTAS_B];

/** Todo el menú lateral: las herramientas de siempre, las nuevas y las piezas. */
export const RECURSOS_PIZARRA: readonly ElementoRecurso[] = [
  ...RECURSOS_BASE,
  ...RECURSOS_A, ...RECURSOS_B,
  ...RECURSOS_NUMEROS, ...RECURSOS_FRACCIONES, ...RECURSOS_GEOMETRIA, ...RECURSOS_MEDIDA,
  ...RECURSOS_ALGEBRA, ...RECURSOS_AZAR, ...RECURSOS_DINERO,
];
