/**
 * Las tres partes de Recursos (2-12-2026, petición del dueño): la portada con las tarjetas «Fichas» y «Juegos», las
 * fichas (crear y «Mis fichas») y la galería de juegos. Cada una es una pantalla con su dirección (`lib/ruta.ts`); las
 * dos partes cuelgan de la portada en el menú (`DENTRO_DE` y `PARTES` en `lib/navigation.ts`).
 */
import type { Section } from '../types';

export type VistaRecursos = 'portada' | 'fichas' | 'juegos';

/** La pantalla (y la dirección) de cada parte. */
export const SECCION_DE_VISTA = { portada: 'resources', fichas: 'recursos-fichas', juegos: 'recursos-juegos' } as const satisfies Record<VistaRecursos, Section>;

/** La parte de Recursos de una pantalla, o `null` si no es de Recursos. */
export function vistaDeSeccion(section: Section): VistaRecursos | null {
  for (const v of Object.keys(SECCION_DE_VISTA) as VistaRecursos[]) if (SECCION_DE_VISTA[v] === section) return v;
  return null;
}
