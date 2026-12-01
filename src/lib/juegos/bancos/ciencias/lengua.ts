/**
 * Las colecciones de «¡Al cajón!» en la lengua de las tarjetas (1-12-2026, `lib/juegos/lenguaContenido.ts`): la
 * partida juega con una copia de la colección con sus textos ya en esa lengua (nombre, criterios, reglas, cajas,
 * rasgos y notas de las doradas), así que nada de la partida compone frases en castellano. Los ejemplares guardan sus
 * dos nombres y se leen con `nombreEjemplar`.
 *
 * En valenciano no salen los ejemplares `vaDubtosa` (ni sus doradas) hasta que los revise un docente de valenciano.
 * Una colección sin el valenciano entero se juega en castellano (`teValencia`).
 */
import type { LenguaContenido } from '../../lenguaContenido';
import type { ColeccionBanco, EjemplarBanco } from './tipos';

/** Si la colección tiene en valenciano todo lo que sale en una partida (sin contar los ejemplares dudosos). */
export function teValencia(c: ColeccionBanco): boolean {
  if (!c.va?.nombre.trim()) return false;
  for (const cr of c.criterios) {
    if (!cr.va?.nombre.trim() || !cr.va.regla.trim()) return false;
    for (const x of cr.cajas) if (!x.va?.etiqueta.trim() || !x.va.rasgo.trim()) return false;
  }
  const fora = new Set(c.ejemplares.filter(e => e.vaDubtosa).map(e => e.id));
  if (c.ejemplares.some(e => !fora.has(e.id) && !e.nombre.va?.trim())) return false;
  return c.doradas.every(d => fora.has(d.ejemplar) || !!d.va?.trim());
}

/** Si la colección se puede jugar en esa lengua (en castellano, siempre). */
export const tieneLengua = (c: ColeccionBanco, l: LenguaContenido): boolean => l === 'es' || teValencia(c);

const EN_VALENCIA = new WeakMap<ColeccionBanco, ColeccionBanco>();

/**
 * La colección en una lengua, con los textos ya en ella. En valenciano, sin los ejemplares dudosos ni sus doradas;
 * si le falta el valenciano, la de castellano. La copia es siempre la misma para la misma colección (la partida
 * guarda índices por colección).
 */
export function coleccionEn(c: ColeccionBanco, l: LenguaContenido): ColeccionBanco {
  if (l === 'es' || c.lengua === 'va' || !teValencia(c)) return c;
  const guardada = EN_VALENCIA.get(c);
  if (guardada) return guardada;
  const ejemplares = c.ejemplares.filter(e => !e.vaDubtosa);
  const quedan = new Set(ejemplares.map(e => e.id));
  const va: ColeccionBanco = {
    ...c,
    lengua: 'va',
    nombre: c.va!.nombre,
    criterios: c.criterios.map(cr => ({
      ...cr, nombre: cr.va!.nombre, regla: cr.va!.regla,
      cajas: cr.cajas.map(x => ({ ...x, etiqueta: x.va!.etiqueta, rasgo: x.va!.rasgo })),
    })),
    ejemplares,
    doradas: c.doradas.filter(d => quedan.has(d.ejemplar)).map(d => ({ ...d, nota: d.va! })),
  };
  EN_VALENCIA.set(c, va);
  return va;
}

/** El nombre de un ejemplar en una lengua (en valenciano, si lo tiene). */
export const nombreEjemplar = (e: EjemplarBanco, l: LenguaContenido | undefined): string =>
  (l === 'va' && e.nombre.va ? e.nombre.va : e.nombre.es);
