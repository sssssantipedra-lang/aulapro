/**
 * Geometría de las piezas libres de la pizarra (`lib/manipulativos/tipos.ts`): pasar el contorno de una pieza a la
 * pizarra, cajas, puntos dentro de polígonos y giros. Todo en las medidas del ordenador, con el eje y hacia abajo,
 * así que un giro positivo va en el sentido de las agujas del reloj (como `rotate()` de CSS y SVG).
 *
 * Orden de las transformaciones de una pieza (el mismo que la capa usa en CSS): primero el volteo (espejo en
 * horizontal, x → −x), después el giro y, al final, la traslación a su centro (`x`, `y`).
 */
import type { DefinicionPieza, Pieza, Punto } from './tipos';

export interface Caja { minX: number; minY: number; maxX: number; maxY: number }

const RAD = Math.PI / 180;

/** Normaliza un ángulo en grados a 0..360 (sin incluir 360). */
export function normalizarGrados(g: number): number {
  const r = ((g % 360) + 360) % 360;
  // Evita «-0» y el 359,9999999 que dejan los decimales.
  return 360 - r < 1e-9 ? 0 : r + 0;
}

/** Diferencia más corta entre dos ángulos, de −180 a 180. */
export function difAngulo(a: number, b: number): number {
  let d = normalizarGrados(a - b);
  if (d > 180) d -= 360;
  return d;
}

/** Gira un punto `grados` alrededor de `centro` (de partida, el origen). */
export function girarPunto(p: Punto, grados: number, centro: Punto = { x: 0, y: 0 }): Punto {
  if (!grados) return { x: p.x, y: p.y };
  const c = Math.cos(grados * RAD), s = Math.sin(grados * RAD);
  const dx = p.x - centro.x, dy = p.y - centro.y;
  return { x: centro.x + dx * c - dy * s, y: centro.y + dx * s + dy * c };
}

/** Un punto local de la pieza (centro en 0, 0) en la pizarra: volteo, giro y traslación. */
export function puntoAPizarra(p: Punto, pieza: Pick<Pieza, 'x' | 'y' | 'rot' | 'volteada'>): Punto {
  const v = pieza.volteada ? { x: -p.x, y: p.y } : p;
  const g = girarPunto(v, pieza.rot);
  return { x: g.x + pieza.x, y: g.y + pieza.y };
}

/** El contorno local (`DefinicionPieza.contorno`) en coordenadas de la pizarra. */
export function contornoEnPizarra(pieza: Pieza, contorno: readonly Punto[]): Punto[] {
  return contorno.map(p => puntoAPizarra(p, pieza));
}

/** El contorno de una pieza en la pizarra a partir de su definición. */
export function contornoDe(pieza: Pieza, def: DefinicionPieza): Punto[] {
  return contornoEnPizarra(pieza, def.contorno(pieza));
}

/** La caja que envuelve unos puntos. Sin puntos, una caja vacía en el origen. */
export function cajaDe(puntos: readonly Punto[]): Caja {
  if (!puntos.length) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of puntos) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/** Une dos cajas. */
export function unirCajas(a: Caja, b: Caja): Caja {
  return { minX: Math.min(a.minX, b.minX), minY: Math.min(a.minY, b.minY), maxX: Math.max(a.maxX, b.maxX), maxY: Math.max(a.maxY, b.maxY) };
}

/**
 * La caja de un grupo de piezas en la pizarra. Una pieza cuyo tipo no está en `defs` cuenta solo por su centro.
 * Sin piezas, `null`.
 */
export function cajaDeGrupo(piezas: readonly Pieza[], defs: Readonly<Record<string, DefinicionPieza>>): Caja | null {
  let caja: Caja | null = null;
  for (const p of piezas) {
    const def = defs[p.tipo];
    const c = def ? cajaDe(contornoDe(p, def)) : { minX: p.x, minY: p.y, maxX: p.x, maxY: p.y };
    caja = caja ? unirCajas(caja, c) : c;
  }
  return caja;
}

/** Si un punto está dentro de un polígono (regla del rayo; el borde puede contar o no). */
export function dentroDePoligono(p: Punto, poligono: readonly Punto[]): boolean {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const a = poligono[i], b = poligono[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
  }
  return dentro;
}

/** Distancia de un punto al segmento a-b. */
export function distanciaASegmento(p: Punto, a: Punto, b: Punto): number {
  const vx = b.x - a.x, vy = b.y - a.y;
  const l2 = vx * vx + vy * vy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / l2));
  return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
}

/** El centro de un grupo de piezas: el de la caja que envuelve sus centros. */
export function centroDeGrupo(piezas: readonly Pick<Pieza, 'x' | 'y'>[]): Punto {
  if (!piezas.length) return { x: 0, y: 0 };
  const c = cajaDe(piezas.map(p => ({ x: p.x, y: p.y })));
  return { x: (c.minX + c.maxX) / 2, y: (c.minY + c.maxY) / 2 };
}

/**
 * Cuánto se puede mover de verdad una caja (`dx`, `dy`) sin salirse del área (0, 0)-(ancho, alto). Si la caja es
 * más grande que el área en un eje, en ese eje se deja que su centro no salga.
 */
export function limitarDesplazamiento(caja: Caja, dx: number, dy: number, area: { width: number; height: number }): Punto {
  const eje = (min: number, max: number, d: number, lado: number) => {
    if (max - min <= lado) return Math.max(-min, Math.min(lado - max, d));
    const c = (min + max) / 2;
    return Math.max(-c, Math.min(lado - c, d));
  };
  return { x: eje(caja.minX, caja.maxX, dx, area.width), y: eje(caja.minY, caja.maxY, dy, area.height) };
}
