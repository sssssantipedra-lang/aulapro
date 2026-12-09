/**
 * Fichas de álgebra de «Pizarra y herramientas» (7-12-2026): la lógica, sin pantalla.
 *
 * Seis clases de ficha: la unidad (40 × 40), x (40 × 160), y (40 × 104, a propósito no múltiplo de la unidad ni
 * igual que x, para que no se confundan), x² (160 × 160), y² (104 × 104) y xy (160 × 104). Cada ficha tiene un
 * signo. Como las fichas de verdad, que llevan el negativo en la otra cara, **darle la vuelta cambia el signo**: el
 * signo que vale es `datos.signo` por −1 si está volteada (`signoDe`). La acción «Cambiar el signo» cambia
 * `datos.signo`; voltear desde la barra de la pieza hace lo mismo a la vista.
 *
 * «Quitar pares nulos»: una positiva y una negativa de la misma clase que se tocan o están cerca (menos de 20 entre
 * sus bordes) suman cero y se quitan. Se quitan todos los pares nulos de la pizarra, empezando por el de la ficha
 * pulsada y siguiendo por los más cercanos; cada ficha forma un solo par.
 */

import type { Pieza, Punto, Tam, ValorDato } from './tipos';

export const TIPO_FICHA_ALGEBRA = 'alg-ficha';

export const CLASES_ALGEBRA = ['1', 'x', 'y', 'x2', 'y2', 'xy'] as const;
export type ClaseAlgebra = typeof CLASES_ALGEBRA[number];

/** Medidas de cada clase sin girar (ancho × alto). */
export const MEDIDAS_ALGEBRA: Record<ClaseAlgebra, Tam> = {
  '1': { ancho: 40, alto: 40 },
  x: { ancho: 40, alto: 160 },
  y: { ancho: 40, alto: 104 },
  x2: { ancho: 160, alto: 160 },
  y2: { ancho: 104, alto: 104 },
  xy: { ancho: 160, alto: 104 },
};

/** Lo que se escribe en la ficha, sin el signo. */
export const TEXTO_CLASE: Record<ClaseAlgebra, string> = {
  '1': '1', x: 'x', y: 'y', x2: 'x²', y2: 'y²', xy: 'xy',
};

/** Distancia entre bordes por debajo de la cual dos fichas opuestas forman un par nulo. */
export const CERCA_PAR_NULO = 20;

export function esClaseAlgebra(v: unknown): v is ClaseAlgebra {
  return typeof v === 'string' && (CLASES_ALGEBRA as readonly string[]).includes(v);
}

export function claseDe(p: Pieza): ClaseAlgebra {
  const c = p.datos?.clase;
  return esClaseAlgebra(c) ? c : '1';
}

/** El signo que se ve: el guardado, cambiado si la ficha está dada la vuelta. */
export function signoDe(p: Pieza): 1 | -1 {
  const s = p.datos?.signo === -1 ? -1 : 1;
  return (p.volteada ? -s : s) as 1 | -1;
}

/** «x», «−x», «x²»… con el signo menos de verdad (U+2212). */
export function textoFicha(p: Pieza): string {
  return (signoDe(p) < 0 ? '−' : '') + TEXTO_CLASE[claseDe(p)];
}

export function datosFichaValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { clase: esClaseAlgebra(d?.clase) ? d.clase : '1', signo: d?.signo === -1 ? -1 : 1 };
}

export function tamFicha(p: Pieza): Tam {
  return MEDIDAS_ALGEBRA[claseDe(p)];
}

/** Las cuatro esquinas de un rectángulo con el centro en (0, 0). */
export function rectangulo({ ancho, alto }: Tam): Punto[] {
  const a = ancho / 2, b = alto / 2;
  return [{ x: -a, y: -b }, { x: a, y: -b }, { x: a, y: b }, { x: -a, y: b }];
}

/** Caja alineada con los ejes que ocupa un rectángulo girado. */
export function cajaGirada(p: Pieza, tam: Tam): { x0: number; y0: number; x1: number; y1: number } {
  const r = (p.rot * Math.PI) / 180;
  const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  const w = (tam.ancho * c + tam.alto * s) / 2;
  const h = (tam.ancho * s + tam.alto * c) / 2;
  return { x0: p.x - w, y0: p.y - h, x1: p.x + w, y1: p.y + h };
}

/** Distancia entre los bordes de dos fichas (0 si se tocan o se pisan). */
export function distanciaEntreFichas(a: Pieza, b: Pieza): number {
  const ca = cajaGirada(a, tamFicha(a)), cb = cajaGirada(b, tamFicha(b));
  const dx = Math.max(0, ca.x0 - cb.x1, cb.x0 - ca.x1);
  const dy = Math.max(0, ca.y0 - cb.y1, cb.y0 - ca.y1);
  return Math.hypot(dx, dy);
}

function esFicha(p: Pieza): boolean {
  return p.tipo === TIPO_FICHA_ALGEBRA;
}

/** Si dos fichas suman cero estando juntas. */
export function formanParNulo(a: Pieza, b: Pieza): boolean {
  return a.id !== b.id && esFicha(a) && esFicha(b) && claseDe(a) === claseDe(b)
    && signoDe(a) !== signoDe(b) && distanciaEntreFichas(a, b) < CERCA_PAR_NULO;
}

/** La ficha opuesta más cercana a `p` con la que forma un par nulo, si la hay. */
export function parejaNula(p: Pieza, todas: readonly Pieza[]): Pieza | undefined {
  let mejor: Pieza | undefined, dMejor = Infinity;
  for (const q of todas) {
    if (!formanParNulo(p, q)) continue;
    const d = distanciaEntreFichas(p, q);
    if (d < dMejor) { mejor = q; dMejor = d; }
  }
  return mejor;
}

/** Los pares nulos de la pizarra: primero el de `primera` (si lo tiene) y después los más cercanos. */
export function paresNulos(todas: readonly Pieza[], primera?: Pieza): [Pieza, Pieza][] {
  const usadas = new Set<string>();
  const pares: [Pieza, Pieza][] = [];
  if (primera) {
    const q = parejaNula(primera, todas);
    if (q) { pares.push([primera, q]); usadas.add(primera.id); usadas.add(q.id); }
  }
  const candidatos: { a: Pieza; b: Pieza; d: number }[] = [];
  const fichas = todas.filter(esFicha);
  for (let i = 0; i < fichas.length; i++) {
    for (let j = i + 1; j < fichas.length; j++) {
      const a = fichas[i], b = fichas[j];
      if (formanParNulo(a, b)) candidatos.push({ a, b, d: distanciaEntreFichas(a, b) });
    }
  }
  candidatos.sort((u, v) => u.d - v.d);
  for (const { a, b } of candidatos) {
    if (usadas.has(a.id) || usadas.has(b.id)) continue;
    pares.push([a, b]);
    usadas.add(a.id); usadas.add(b.id);
  }
  return pares;
}

/** Quita todos los pares nulos, empezando por el de `p`. */
export function quitarParesNulos(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  const fuera = new Set<string>();
  for (const [a, b] of paresNulos(todas, p)) { fuera.add(a.id); fuera.add(b.id); }
  return todas.filter(q => !fuera.has(q.id));
}

/** Cambia el signo guardado de la ficha `p`. */
export function cambiarSigno(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  return todas.map(q => q.id === p.id
    ? { ...q, datos: { ...datosFichaValidos(q.datos), signo: q.datos?.signo === -1 ? 1 : -1 } }
    : q);
}

/** La expresión que forman las fichas de la pizarra, p. ej. «x² + 2x − 3» (sin contar pares nulos aparte). */
export function expresion(todas: readonly Pieza[]): string {
  const cuenta: Record<ClaseAlgebra, number> = { '1': 0, x: 0, y: 0, x2: 0, y2: 0, xy: 0 };
  for (const p of todas) if (esFicha(p)) cuenta[claseDe(p)] += signoDe(p);
  const orden: ClaseAlgebra[] = ['x2', 'xy', 'y2', 'x', 'y', '1'];
  let s = '';
  for (const c of orden) {
    const n = cuenta[c];
    if (n === 0) continue;
    const abs = Math.abs(n);
    const cuerpo = c === '1' ? String(abs) : (abs === 1 ? '' : String(abs)) + TEXTO_CLASE[c];
    if (!s) s = (n < 0 ? '−' : '') + cuerpo;
    else s += (n < 0 ? ' − ' : ' + ') + cuerpo;
  }
  return s || '0';
}

/** Colores de cada ficha: relleno, contorno (más oscuro, del mismo tono) y texto (contraste ≥ 4,5:1). */
export interface ColoresFicha { relleno: string; contorno: string; texto: string }

export const COLORES_ALGEBRA: Record<ClaseAlgebra, ColoresFicha> = {
  '1': { relleno: '#F5CB4A', contorno: '#9C7A0C', texto: '#3A2C00' },
  x: { relleno: '#6CC070', contorno: '#2F7A34', texto: '#0C2B0E' },
  y: { relleno: '#B993DB', contorno: '#6A3F90', texto: '#261038' },
  x2: { relleno: '#6EA8DE', contorno: '#2C5F91', texto: '#0B2036' },
  y2: { relleno: '#86D0C9', contorno: '#2C7B74', texto: '#0A2E2B' },
  xy: { relleno: '#F2A86A', contorno: '#A45D1E', texto: '#371A02' },
};

/** Las negativas, todas en rojo (se distinguen por la medida y la etiqueta). */
export const COLOR_NEGATIVA: ColoresFicha = { relleno: '#E46B6B', contorno: '#A12E2E', texto: '#2E0606' };

export function coloresDe(p: Pieza): ColoresFicha {
  return signoDe(p) < 0 ? COLOR_NEGATIVA : COLORES_ALGEBRA[claseDe(p)];
}
