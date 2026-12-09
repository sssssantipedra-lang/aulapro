/**
 * El geoplano de «Pizarra y herramientas» (7-12-2026, manipulativos): una rejilla de clavijas (de 5 × 5 a 11 × 11)
 * donde se tienden gomas. Tocar clavijas seguidas va tendiendo la goma; tocar la primera la cierra (un polígono). De
 * la goma elegida se ven el perímetro (exacto, con raíces, y aproximado) y el área (fórmula del zapatero), en
 * unidades de la rejilla. La pantalla es `components/live/herramientas/Geoplano.tsx`.
 *
 * Una clavija se guarda como su índice `fila * n + columna`.
 */

export const MIN_LADO = 5;
export const MAX_LADO = 11;
export const MAX_GOMAS = 24;
export const MAX_PUNTOS = 40;
export const NUM_COLORES_GOMA = 6;

export interface Goma {
  puntos: number[];
  cerrada: boolean;
  /** Índice de la paleta. */
  color: number;
}

export interface EstadoGeoplano {
  n: number;
  gomas: Goma[];
  /** La goma que se está tendiendo (abierta) o la elegida para ver sus medidas; -1, ninguna. */
  sel: number;
  /** Si la goma elegida aún se está tendiendo: tocar clavijas le añade puntos. */
  tendiendo: boolean;
  color: number;
  medidas: boolean;
}

export const ESTADO_INICIAL_GEOPLANO: EstadoGeoplano = { n: 7, gomas: [], sel: -1, tendiendo: false, color: 0, medidas: false };

export const fila = (p: number, n: number) => Math.floor(p / n);
export const columna = (p: number, n: number) => p % n;

/** Tocar una clavija: empieza una goma, le añade un punto o, si es la primera y ya hay tres, la cierra. */
export function tocarClavija(e: EstadoGeoplano, p: number): EstadoGeoplano {
  if (p < 0 || p >= e.n * e.n) return e;
  const actual = e.tendiendo ? e.gomas[e.sel] : undefined;
  if (!actual) {
    if (e.gomas.length >= MAX_GOMAS) return e;
    const gomas = [...e.gomas, { puntos: [p], cerrada: false, color: e.color }];
    return { ...e, gomas, sel: gomas.length - 1, tendiendo: true };
  }
  const pts = actual.puntos;
  if (p === pts[0] && pts.length >= 3) return terminar({ ...e, gomas: cambiarGoma(e.gomas, e.sel, { ...actual, cerrada: true }) });
  // Una clavija que ya está en la goma no se repite (la goma se cruzaría consigo misma)
  if (pts.includes(p) || pts.length >= MAX_PUNTOS) return e;
  return { ...e, gomas: cambiarGoma(e.gomas, e.sel, { ...actual, puntos: [...pts, p] }) };
}

const cambiarGoma = (gs: readonly Goma[], i: number, g: Goma) => gs.map((x, j) => (j === i ? g : x));

/** Dejar de tender la goma: si solo tiene una clavija, no queda nada (una goma necesita dos puntos). */
export function terminar(e: EstadoGeoplano): EstadoGeoplano {
  if (!e.tendiendo) return e;
  const g = e.gomas[e.sel];
  if (g && g.puntos.length < 2) {
    const gomas = e.gomas.filter((_, j) => j !== e.sel);
    return { ...e, gomas, sel: -1, tendiendo: false };
  }
  return { ...e, tendiendo: false };
}

export function elegirGoma(e: EstadoGeoplano, i: number): EstadoGeoplano {
  const t = terminar(e);
  if (i < 0 || i >= t.gomas.length) return { ...t, sel: -1 };
  return { ...t, sel: i };
}

export function deshacerUltima(e: EstadoGeoplano): EstadoGeoplano {
  if (e.gomas.length === 0) return e;
  return { ...e, gomas: e.gomas.slice(0, -1), sel: -1, tendiendo: false };
}

export function quitarTodas(e: EstadoGeoplano): EstadoGeoplano {
  return { ...e, gomas: [], sel: -1, tendiendo: false };
}

/** Elegir un color: es el de las gomas nuevas y, si hay una elegida, también el suyo. */
export function ponerColor(e: EstadoGeoplano, color: number): EstadoGeoplano {
  const gomas = e.sel >= 0 && e.gomas[e.sel] ? cambiarGoma(e.gomas, e.sel, { ...e.gomas[e.sel], color }) : e.gomas;
  return { ...e, color, gomas };
}

/** Otro tamaño de rejilla: las gomas no caben en las clavijas nuevas, así que se quitan. */
export function conLado(e: EstadoGeoplano, n: number): EstadoGeoplano {
  const m = Math.min(MAX_LADO, Math.max(MIN_LADO, Math.round(n)));
  if (m === e.n) return e;
  return { ...e, n: m, gomas: [], sel: -1, tendiendo: false };
}

/* ── Medidas ── */

/** `√k` simplificada: `a√b` con `b` sin cuadrados. */
export function simplificarRaiz(k: number): { a: number; b: number } {
  let a = 1, b = k;
  for (let f = 2; f * f <= b; f++) while (b % (f * f) === 0) { b /= f * f; a *= f; }
  return { a, b };
}

/** Los lados de la goma (cerrada, con el de vuelta) como cuadrados de su longitud. */
function lados(g: Goma, n: number): number[] {
  const pts = g.puntos;
  const out: number[] = [];
  const total = g.cerrada ? pts.length : pts.length - 1;
  for (let i = 0; i < total; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = columna(a, n) - columna(b, n), dy = fila(a, n) - fila(b, n);
    out.push(dx * dx + dy * dy);
  }
  return out;
}

export interface Perimetro {
  /** Los términos de la suma exacta, por raíz: `{ coef: 4, raiz: 1 }` es 4 y `{ coef: 2, raiz: 2 }` es 2√2. */
  terminos: { coef: number; raiz: number }[];
  valor: number;
}

/** La longitud de la goma (perímetro si está cerrada), exacta y en número. */
export function perimetro(g: Goma, n: number): Perimetro {
  const por = new Map<number, number>();
  let valor = 0;
  for (const d2 of lados(g, n)) {
    const { a, b } = simplificarRaiz(d2);
    por.set(b, (por.get(b) ?? 0) + a);
    valor += Math.sqrt(d2);
  }
  const terminos = [...por.entries()].sort((x, y) => x[0] - y[0]).map(([raiz, coef]) => ({ coef, raiz }));
  return { terminos, valor };
}

/** Área de una goma cerrada en unidades cuadradas (fórmula del zapatero); 0 si está abierta. */
export function area(g: Goma, n: number): number {
  if (!g.cerrada || g.puntos.length < 3) return 0;
  let s = 0;
  const pts = g.puntos;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += columna(a, n) * fila(b, n) - columna(b, n) * fila(a, n);
  }
  return Math.abs(s) / 2;
}

/** «4 + 2√2» (sin decimales: los coeficientes son enteros). */
export function textoPerimetroExacto(p: Perimetro): string {
  if (p.terminos.length === 0) return '0';
  return p.terminos.map(({ coef, raiz }) => (raiz === 1 ? String(coef) : `${coef === 1 ? '' : coef}√${raiz}`)).join(' + ');
}

/** ¿La suma exacta lleva alguna raíz? Entonces se añade el valor aproximado. */
export const llevaRaices = (p: Perimetro) => p.terminos.some(x => x.raiz !== 1);

/** Un número con dos decimales como mucho, con coma o punto según el idioma. */
export function numeroCorto(x: number, lang: 'es' | 'en' | 'ca'): string {
  const s = String(Math.round(x * 100) / 100);
  return lang === 'en' ? s : s.replace('.', ',');
}

export function esEstadoGeoplano(x: unknown): x is EstadoGeoplano {
  if (typeof x !== 'object' || x === null) return false;
  const e = x as Record<string, unknown>;
  if (!Number.isInteger(e.n) || (e.n as number) < MIN_LADO || (e.n as number) > MAX_LADO) return false;
  const n = e.n as number;
  if (!Array.isArray(e.gomas) || e.gomas.length > MAX_GOMAS) return false;
  const gomasBien = e.gomas.every(g => {
    if (typeof g !== 'object' || g === null) return false;
    const gg = g as Record<string, unknown>;
    return typeof gg.cerrada === 'boolean' && Number.isInteger(gg.color) && (gg.color as number) >= 0 && (gg.color as number) < NUM_COLORES_GOMA
      && Array.isArray(gg.puntos) && gg.puntos.length >= 1 && gg.puntos.length <= MAX_PUNTOS
      && gg.puntos.every(p => Number.isInteger(p) && (p as number) >= 0 && (p as number) < n * n)
      && (!gg.cerrada || gg.puntos.length >= 3);
  });
  if (!gomasBien) return false;
  return Number.isInteger(e.sel) && (e.sel as number) >= -1 && (e.sel as number) < e.gomas.length
    && typeof e.tendiendo === 'boolean' && (!e.tendiendo || (e.sel as number) >= 0)
    && Number.isInteger(e.color) && (e.color as number) >= 0 && (e.color as number) < NUM_COLORES_GOMA
    && typeof e.medidas === 'boolean';
}
