/**
 * Funciones en la pizarra (7-12-2026): cómo se dibuja la gráfica de una función en «Ejes de coordenadas» (cortada
 * donde no existe o salta) y la «Máquina de funciones», una regla de hasta tres pasos que transforma un número.
 * Todo puro, sin pantalla.
 */

import type { Punto } from './tipos';

/* ════════════════════════════════════════════════════════════
   GRÁFICAS
   ════════════════════════════════════════════════════════════ */

export interface Ventana { xmin: number; xmax: number; ymin: number; ymax: number }

/**
 * Los trozos de la gráfica de `f` dentro de la ventana, como listas de puntos en coordenadas del plano. Se corta:
 *  - donde la función no existe (NaN o infinito: √x con x < 0, 1/x en 0);
 *  - donde salta (una asíntota de 1/x o de tan x): entre dos muestras seguidas que se alejan mucho, se mira el
 *    punto de en medio y, si no queda entre las dos, es un salto y no una subida empinada.
 * Lo que se sale mucho por arriba o por abajo se recorta para no dar números enormes al dibujo.
 */
export function trozosDeGrafica(f: (x: number) => number, v: Ventana, muestras = 480): Punto[][] {
  const alto = v.ymax - v.ymin;
  const techo = v.ymax + alto, suelo = v.ymin - alto;
  const trozos: Punto[][] = [];
  let actual: Punto[] = [];
  let anterior: { x: number; y: number } | null = null;
  const cortar = () => { if (actual.length > 1) trozos.push(actual); actual = []; };
  const recorte = (y: number) => Math.max(suelo, Math.min(techo, y));

  for (let i = 0; i <= muestras; i++) {
    const x = v.xmin + (v.xmax - v.xmin) * (i / muestras);
    const y = f(x);
    if (!Number.isFinite(y)) { cortar(); anterior = null; continue; }
    if (anterior && saltaEntre(f, anterior.x, anterior.y, x, y, alto)) cortar();
    actual.push({ x, y: recorte(y) });
    anterior = { x, y };
  }
  cortar();
  return trozos.filter(t => t.some(p => p.y >= v.ymin && p.y <= v.ymax));
}

/** Si entre (x1, y1) y (x2, y2) hay un salto (una asíntota) en vez de una subida o bajada empinada. */
function saltaEntre(f: (x: number) => number, x1: number, y1: number, x2: number, y2: number, alto: number): boolean {
  if (Math.abs(y2 - y1) < alto * 0.5) return false;
  let a = { x: x1, y: y1 }, b = { x: x2, y: y2 };
  for (let n = 0; n < 6; n++) {
    const xm = (a.x + b.x) / 2;
    const ym = f(xm);
    if (!Number.isFinite(ym)) return true;
    const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
    const holgura = (hi - lo) * 0.02;
    if (ym < lo - holgura || ym > hi + holgura) return true;
    // Se sigue por la mitad que más cambia: allí estaría el salto.
    if (Math.abs(ym - a.y) > Math.abs(b.y - ym)) b = { x: xm, y: ym };
    else a = { x: xm, y: ym };
    if (Math.abs(b.y - a.y) < alto * 0.5) return false;
  }
  return Math.abs(b.y - a.y) > alto;
}

/* ════════════════════════════════════════════════════════════
   MÁQUINA DE FUNCIONES
   ════════════════════════════════════════════════════════════ */

export type OperacionPaso = 'mul' | 'div' | 'sum' | 'res' | 'cuad';
export const OPERACIONES: readonly OperacionPaso[] = ['mul', 'div', 'sum', 'res', 'cuad'];
/** Un paso de la regla. `n` es un entero de 0 a `MAX_N` (en «²» no se usa). */
export interface Paso { op: OperacionPaso; n: number }
export const MAX_N = 100;
export const MAX_PASOS = 3;
export const SIGNO: Record<OperacionPaso, string> = { mul: '×', div: '÷', sum: '+', res: '−', cuad: '²' };

/** Una fracción exacta (numerador y denominador enteros, denominador positivo). */
export interface Frac { n: number; d: number }

const mcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function frac(n: number, d = 1): Frac {
  if (d < 0) { n = -n; d = -d; }
  const g = mcd(n, d);
  return { n: n / g, d: d / g };
}
const seguro = (f: Frac) => Number.isSafeInteger(f.n) && Number.isSafeInteger(f.d) && Math.abs(f.n) < 1e15 && f.d < 1e15;

/** Lee un número escrito con coma o punto («2,5», «−3», «0.25») como fracción exacta; `null` si no lo es. */
export function leerNumero(texto: string): Frac | null {
  const s = texto.trim().replace(/[−–]/g, '-').replace(',', '.');
  if (!/^-?\d{1,9}(\.\d{1,6})?$/.test(s)) return null;
  const [ent, dec = ''] = s.replace('-', '').split('.');
  const d = 10 ** dec.length;
  const n = Number(ent) * d + (dec ? Number(dec) : 0);
  return frac(s.startsWith('-') ? -n : n, d);
}

export type Resultado =
  | { ok: true; valor: Frac; numero: number }
  | { ok: false; motivo: 'dividir_cero' | 'grande' };

/** Pasa `x` por los pasos, de uno en uno; los valores intermedios sirven para la animación. */
export function aplicarPasos(x: Frac, pasos: readonly Paso[]): { intermedios: Resultado[]; final: Resultado } {
  const intermedios: Resultado[] = [];
  let v: Frac = x;
  for (const p of pasos) {
    let sig: Frac;
    switch (p.op) {
      case 'mul': sig = frac(v.n * p.n, v.d); break;
      case 'div':
        if (p.n === 0) { const r: Resultado = { ok: false, motivo: 'dividir_cero' }; intermedios.push(r); return { intermedios, final: r }; }
        sig = frac(v.n, v.d * p.n);
        break;
      case 'sum': sig = frac(v.n + p.n * v.d, v.d); break;
      case 'res': sig = frac(v.n - p.n * v.d, v.d); break;
      case 'cuad': sig = frac(v.n * v.n, v.d * v.d); break;
    }
    if (!seguro(sig)) { const r: Resultado = { ok: false, motivo: 'grande' }; intermedios.push(r); return { intermedios, final: r }; }
    v = sig;
    intermedios.push({ ok: true, valor: v, numero: v.n / v.d });
  }
  const final: Resultado = { ok: true, valor: v, numero: v.n / v.d };
  return { intermedios, final };
}

/** Si la fracción tiene expresión decimal exacta (el denominador solo tiene doses y cincos). */
export function esDecimalExacto(f: Frac): boolean {
  let d = f.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

const conComa = (s: string, lang: string) => (lang === 'en' ? s : s.replace('.', ','));
const conMenos = (s: string) => s.replace(/^-/, '−');

/**
 * El número escrito como en clase: exacto si tiene pocos decimales («2,5», «0,125») y, si no, redondeado a dos
 * decimales y marcado como aproximado («≈ 0,33»). Con coma en castellano y catalán y con punto en inglés.
 */
export function escribirNumero(f: Frac, lang: string): { texto: string; aproximado: boolean } {
  const v = f.n / f.d;
  if (esDecimalExacto(f)) {
    const t = Number(v.toFixed(6)).toString();
    if (!t.includes('e') && (t.split('.')[1]?.length ?? 0) <= 6) return { texto: conMenos(conComa(t, lang)), aproximado: false };
  }
  const r = Math.round(v * 100) / 100;
  const t = (Object.is(r, -0) ? 0 : r).toFixed(2);
  return { texto: conMenos(conComa(t, lang)), aproximado: true };
}

/** Un número suelto (de un paso) escrito con coma o punto según el idioma. */
export function escribirDecimal(n: number, lang: string): string {
  const t = Number(n.toFixed(6)).toString();
  return conMenos(conComa(t, lang));
}

/** La regla en pasos, como se ve en la máquina: «× 3, + 2». */
export function reglaEnPasos(pasos: readonly Paso[], lang: string): string {
  return pasos.map(p => p.op === 'cuad' ? 'x²' : `${SIGNO[p.op]} ${escribirDecimal(p.n, lang)}`).join(', ');
}

/* La regla como fórmula: un polinomio en x con coeficientes exactos («y = 3x + 6»). Con tres pasos como mucho y
   «²» como única potencia, el grado no pasa de 8. */

type Poli = Frac[]; // coeficiente de x^i en la posición i

const sumaF = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const prodF = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);

function polinomio(pasos: readonly Paso[]): Poli | null {
  let p: Poli = [frac(0), frac(1)];
  for (const s of pasos) {
    switch (s.op) {
      case 'mul': p = p.map(c => prodF(c, frac(s.n))); break;
      case 'div': if (s.n === 0) return null; p = p.map(c => prodF(c, frac(1, s.n))); break;
      case 'sum': p = [sumaF(p[0], frac(s.n)), ...p.slice(1)]; break;
      case 'res': p = [sumaF(p[0], frac(-s.n)), ...p.slice(1)]; break;
      case 'cuad': {
        const q: Poli = Array.from({ length: p.length * 2 - 1 }, () => frac(0));
        p.forEach((a, i) => p.forEach((b, j) => { q[i + j] = sumaF(q[i + j], prodF(a, b)); }));
        p = q;
        break;
      }
    }
    if (!p.every(seguro)) return null;
  }
  return p;
}

function coeficiente(f: Frac, lang: string): string {
  if (f.d === 1) return String(Math.abs(f.n));
  if (esDecimalExacto(f)) return escribirNumero(frac(Math.abs(f.n), f.d), lang).texto;
  return `${Math.abs(f.n)}/${f.d}`;
}

const SUPER: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** La fórmula de la regla: «3x + 6», «x² − 1», «(1/3)x». `null` si no se puede escribir (dividir entre cero). */
export function reglaEnFormula(pasos: readonly Paso[], lang: string): string | null {
  const p = polinomio(pasos);
  if (!p) return null;
  const partes: string[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i];
    if (c.n === 0) continue;
    const neg = c.n < 0;
    const fraccion = c.d !== 1 && !esDecimalExacto(c);
    let txt: string;
    if (i === 0) txt = coeficiente(c, lang);
    else {
      const potencia = i === 1 ? 'x' : `x${String(i).split('').map(d => SUPER[d]).join('')}`;
      const uno = c.d === 1 && Math.abs(c.n) === 1;
      txt = uno ? potencia : fraccion ? `(${coeficiente(c, lang)})${potencia}` : `${coeficiente(c, lang)}${potencia}`;
    }
    if (partes.length === 0) partes.push(neg ? `−${txt}` : txt);
    else partes.push(neg ? `− ${txt}` : `+ ${txt}`);
  }
  return partes.length ? partes.join(' ') : '0';
}

/** Valida un paso leído de lo guardado. */
export function esPaso(x: unknown): x is Paso {
  if (!x || typeof x !== 'object') return false;
  const p = x as Paso;
  return OPERACIONES.includes(p.op) && Number.isInteger(p.n) && p.n >= 0 && p.n <= MAX_N;
}

/* ════════════════════════════════════════════════════════════
   EJES DE COORDENADAS
   ════════════════════════════════════════════════════════════ */

/** Los rangos que se ofrecen: de −r a r en los dos ejes (o de 0 a r con solo el primer cuadrante). */
export const RANGOS = [5, 10, 20] as const;
export type Rango = typeof RANGOS[number];
export const MAX_PUNTOS = 26;
export const MAX_FUNCIONES = 4;
export const MAX_TEXTO_FUNCION = 60;
/** Colores de las gráficas: tonos medios que se leen en fondo claro y oscuro. */
export const COLORES_FUNCION: readonly string[] = ['#e0436b', '#2f8fe0', '#2fa868', '#e08a1f'];

export interface PuntoEjes { id: string; x: number; y: number }
export interface FuncionEjes { id: string; texto: string }
export type Union = 'no' | 'abierta' | 'cerrada';

export interface EstadoEjes {
  rango: Rango;
  primerCuadrante: boolean;
  puntos: PuntoEjes[];
  union: Union;
  funciones: FuncionEjes[];
}

export const EJES_INICIAL: EstadoEjes = { rango: 10, primerCuadrante: false, puntos: [], union: 'no', funciones: [] };

export function esEstadoEjes(x: unknown): x is EstadoEjes {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoEjes;
  if (!(RANGOS as readonly number[]).includes(e.rango) || typeof e.primerCuadrante !== 'boolean') return false;
  if (e.union !== 'no' && e.union !== 'abierta' && e.union !== 'cerrada') return false;
  if (!Array.isArray(e.puntos) || e.puntos.length > MAX_PUNTOS) return false;
  if (!e.puntos.every(p => p && typeof p.id === 'string' && Number.isInteger(p.x) && Number.isInteger(p.y)
    && Math.abs(p.x) <= 20 && Math.abs(p.y) <= 20)) return false;
  if (new Set(e.puntos.map(p => p.id)).size !== e.puntos.length) return false;
  if (!Array.isArray(e.funciones) || e.funciones.length > MAX_FUNCIONES) return false;
  return e.funciones.every(f => f && typeof f.id === 'string' && typeof f.texto === 'string' && f.texto.length <= MAX_TEXTO_FUNCION);
}

/** La ventana del plano que se ve con ese rango. */
export function ventanaDeEjes(rango: number, primerCuadrante: boolean): Ventana {
  return primerCuadrante ? { xmin: 0, xmax: rango, ymin: 0, ymax: rango } : { xmin: -rango, xmax: rango, ymin: -rango, ymax: rango };
}

/** Cada cuántas unidades se escribe un número en los ejes (las líneas de la rejilla van siempre de 1 en 1). */
export const pasoDeEtiquetas = (rango: number, primerCuadrante: boolean): number => {
  const ancho = primerCuadrante ? rango : rango * 2;
  return ancho <= 10 ? 1 : ancho <= 20 ? 2 : 5;
};

/** El punto de la rejilla más cercano, dentro de la ventana. */
export function ajustarARejilla(x: number, y: number, v: Ventana): { x: number; y: number } {
  const r = (n: number, a: number, b: number) => {
    const m = Math.round(n);
    return Math.max(a, Math.min(b, Object.is(m, -0) ? 0 : m));
  };
  return { x: r(x, v.xmin, v.xmax), y: r(y, v.ymin, v.ymax) };
}

/** Las letras de los puntos, por orden: A, B, C… */
export const letraDePunto = (i: number): string => String.fromCharCode(65 + (i % 26));

/** Un identificador libre para un punto o una función nueva (`p1`, `p2`… o `f1`, `f2`…). */
export function idLibre(prefijo: string, usados: readonly { id: string }[]): string {
  const re = new RegExp(`^${prefijo}(\\d+)$`);
  const max = usados.reduce((m, u) => Math.max(m, Number(re.exec(u.id)?.[1] ?? 0)), 0);
  return `${prefijo}${max + 1}`;
}

/**
 * De la pantalla al dibujo: un punto del dedo (clientX, clientY) dentro de un SVG con `viewBox` y
 * `preserveAspectRatio="xMidYMid meet"`, que deja bandas a los lados o arriba y abajo si no tiene su misma forma.
 */
export function pantallaASvg(
  caja: { left: number; top: number; width: number; height: number },
  vb: { x: number; y: number; w: number; h: number },
  clientX: number, clientY: number,
): { x: number; y: number } {
  const escala = Math.min(caja.width / vb.w, caja.height / vb.h) || 1;
  const sobraX = (caja.width - vb.w * escala) / 2, sobraY = (caja.height - vb.h * escala) / 2;
  return { x: vb.x + (clientX - caja.left - sobraX) / escala, y: vb.y + (clientY - caja.top - sobraY) / escala };
}
