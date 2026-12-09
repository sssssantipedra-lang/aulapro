/**
 * Guías de alineación al arrastrar una pieza (9-12-2026, petición del dueño: «para mover algo, el modelo del lienzo
 * de Canva para tableta»). Mientras se arrastra, los bordes y el centro de lo que se mueve se pegan al centro de la
 * pizarra y a los bordes y centros de las demás piezas cuando pasan cerca, y se enseña la línea con la que coinciden.
 * Todo en medidas de la pizarra (las del ordenador), sin pantalla.
 */
import type { Caja } from './geometria';

/** Las líneas a las que se puede pegar algo: verticales (x) y horizontales (y). */
export interface Guias { xs: number[]; ys: number[] }
/** Las líneas con las que coincide ahora lo que se mueve. */
export interface Coincidencias { v: number[]; h: number[] }

const sinRepetir = (v: number[]) => [...new Set(v.map(n => Math.round(n * 100) / 100))];

/** Las guías: el centro de la pizarra y el borde izquierdo, el centro y el derecho (y lo mismo en vertical) de cada caja. */
export function guiasDe(otras: readonly Caja[], area: { width: number; height: number }): Guias {
  const xs = [area.width / 2], ys = [area.height / 2];
  for (const c of otras) {
    xs.push(c.minX, (c.minX + c.maxX) / 2, c.maxX);
    ys.push(c.minY, (c.minY + c.maxY) / 2, c.maxY);
  }
  return { xs: sinRepetir(xs), ys: sinRepetir(ys) };
}

const puntosX = (c: Caja) => [c.minX, (c.minX + c.maxX) / 2, c.maxX];
const puntosY = (c: Caja) => [c.minY, (c.minY + c.maxY) / 2, c.maxY];

/** Lo que hay que mover de más en un eje para pegar el punto más cercano a una guía (0 si ninguno está cerca). */
function pegar(puntos: number[], lineas: readonly number[], umbral: number): number {
  let mejor = 0, dist = umbral;
  for (const p of puntos) for (const g of lineas) {
    const d = g - p;
    if (Math.abs(d) <= dist) { dist = Math.abs(d); mejor = d; }
  }
  return mejor;
}

/** El desplazamiento (`dx`, `dy`) de la caja, corregido para que se pegue a las guías que tenga a menos de `umbral`. */
export function ajustarAGuias(caja: Caja, dx: number, dy: number, guias: Guias, umbral: number): { dx: number; dy: number } {
  const movida = { minX: caja.minX + dx, maxX: caja.maxX + dx, minY: caja.minY + dy, maxY: caja.maxY + dy };
  return { dx: dx + pegar(puntosX(movida), guias.xs, umbral), dy: dy + pegar(puntosY(movida), guias.ys, umbral) };
}

/** Las guías con las que coincide de verdad la caja ya movida (para dibujarlas). */
export function coincidencias(caja: Caja, guias: Guias): Coincidencias {
  const casi = (a: number, b: number) => Math.abs(a - b) < 0.5;
  const px = puntosX(caja), py = puntosY(caja);
  return {
    v: guias.xs.filter(g => px.some(p => casi(p, g))),
    h: guias.ys.filter(g => py.some(p => casi(p, g))),
  };
}
