/**
 * La recta numérica en ventana de «Pizarra y herramientas» (7-12-2026, manipulativos): una recta con marcas y números
 * que el docente configura (enteros, decimales de una cifra o fracciones, con negativos) y donde se ponen marcadores
 * y se dibujan los saltos entre ellos. Aquí está todo lo que no es pantalla; la pantalla es
 * `components/live/herramientas/RectaNumerica.tsx`.
 *
 * Para que no haya errores de coma flotante, todo se cuenta en **unidades base** enteras (`k`): un entero en modo
 * «entero», una décima en modo «decimal» y un 1/den en modo «fracción». El valor de verdad es `k / unidadesPorEntero`.
 * `desde` y `hasta` son siempre enteros.
 */

export type ModoRecta = 'entero' | 'decimal' | 'fraccion';
export type Idioma = 'es' | 'en' | 'ca';

export interface ConfigRecta {
  modo: ModoRecta;
  desde: number;
  hasta: number;
  /** Cada cuántas unidades base va una marca (en «fracción», siempre 1). */
  paso: number;
  /** Denominador de las fracciones (2 a 12); en los otros modos no se usa. */
  den: number;
}

export interface Marcador { id: number; k: number }

export interface EstadoRecta {
  cfg: ConfigRecta;
  marcadores: Marcador[];
  /** El siguiente identificador libre de marcador. */
  sig: number;
  ocultos: boolean;
  saltos: boolean;
}

export const LIMITE_RECTA = 1000;
export const MAX_MARCAS = 200;
export const MAX_MARCADORES = 12;
export const PASOS_ENTERO = [1, 2, 5, 10, 20, 25, 50, 100] as const;
/** En décimas: 0,1, 0,2, 0,5 y 1. */
export const PASOS_DECIMAL = [1, 2, 5, 10] as const;
export const DEN_MIN = 2;
export const DEN_MAX = 12;
const MENOS = '−';

export const CONFIG_INICIAL: ConfigRecta = { modo: 'entero', desde: 0, hasta: 20, paso: 1, den: 4 };
export const ESTADO_INICIAL: EstadoRecta = { cfg: CONFIG_INICIAL, marcadores: [], sig: 1, ocultos: false, saltos: false };

export function unidadesPorEntero(cfg: ConfigRecta): number {
  return cfg.modo === 'entero' ? 1 : cfg.modo === 'decimal' ? 10 : cfg.den;
}

export function rango(cfg: ConfigRecta): { kMin: number; kMax: number } {
  const u = unidadesPorEntero(cfg);
  return { kMin: cfg.desde * u, kMax: cfg.hasta * u };
}

export function numeroDeMarcas(cfg: ConfigRecta): number {
  const { kMin, kMax } = rango(cfg);
  return Math.floor((kMax - kMin) / cfg.paso) + 1;
}

const entero = (n: unknown, def: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : def);
const acotar = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/**
 * Deja una configuración válida: enteros dentro de los límites, `hasta` mayor que `desde`, un paso de la lista del
 * modo y, si salieran más de `MAX_MARCAS` marcas, el paso más pequeño de la lista que no pasa (en «fracción», se
 * acorta `hasta`).
 */
export function normalizarConfig(c: Partial<ConfigRecta>): ConfigRecta {
  const modo: ModoRecta = c.modo === 'decimal' || c.modo === 'fraccion' ? c.modo : 'entero';
  const desde = acotar(entero(c.desde, 0), -LIMITE_RECTA, LIMITE_RECTA - 1);
  let hasta = acotar(entero(c.hasta, desde + 10), desde + 1, LIMITE_RECTA);
  const den = acotar(entero(c.den, 4), DEN_MIN, DEN_MAX);
  if (modo === 'fraccion') {
    const maxEnteros = Math.max(1, Math.floor((MAX_MARCAS - 1) / den));
    hasta = Math.min(hasta, desde + maxEnteros);
    return { modo, desde, hasta, paso: 1, den };
  }
  const pasos: readonly number[] = modo === 'entero' ? PASOS_ENTERO : PASOS_DECIMAL;
  const pedido = entero(c.paso, pasos[0]);
  let paso = pasos.includes(pedido) ? pedido : pasos[0];
  const base: ConfigRecta = { modo, desde, hasta, paso, den };
  if (numeroDeMarcas(base) > MAX_MARCAS) {
    const cabe = pasos.find(p => numeroDeMarcas({ ...base, paso: p }) <= MAX_MARCAS);
    if (cabe !== undefined) paso = cabe;
    else {
      // Ni con el paso más grande: se acorta la recta
      paso = pasos[pasos.length - 1];
      const u = modo === 'decimal' ? 10 : 1;
      hasta = desde + Math.floor(((MAX_MARCAS - 1) * paso) / u);
    }
  }
  return { modo, desde, hasta, paso, den };
}

export interface Marca {
  k: number;
  /** Marca larga (enteros en decimales y fracciones; cada 5 o 10 pasos en enteros). */
  mayor: boolean;
  /** Si lleva su número escrito. */
  etiqueta: boolean;
}

/** Las marcas de la recta: los múltiplos del paso dentro del rango, más los dos extremos. */
export function marcas(cfg: ConfigRecta): Marca[] {
  const { kMin, kMax } = rango(cfg);
  const u = unidadesPorEntero(cfg);
  const ks = new Set<number>([kMin, kMax]);
  const primero = Math.ceil(kMin / cfg.paso) * cfg.paso;
  for (let k = primero; k <= kMax; k += cfg.paso) ks.add(k);
  const lista = [...ks].sort((a, b) => a - b);
  const mayorCada = cfg.modo === 'entero' ? cfg.paso * (lista.length > 40 ? 10 : 5) : u;
  const todas = lista.length <= 26;
  return lista.map(k => {
    const extremo = k === kMin || k === kMax;
    const mayor = k % mayorCada === 0 || extremo;
    return { k, mayor, etiqueta: todas || mayor };
  });
}

/** Dónde cae `k` en la recta, de 0 (el principio) a 1 (el final). */
export function posicion(cfg: ConfigRecta, k: number): number {
  const { kMin, kMax } = rango(cfg);
  return (k - kMin) / (kMax - kMin);
}

/** La unidad base más cercana a un punto de la recta (`f` de 0 a 1). */
export function kMasCercano(cfg: ConfigRecta, f: number): number {
  const { kMin, kMax } = rango(cfg);
  return acotar(Math.round(kMin + acotar(f, 0, 1) * (kMax - kMin)), kMin, kMax);
}

/** Un valor como se escribe en el aula: «−3», «2,5» (o «2.5» en inglés), «3/4». */
export interface ValorEscrito {
  signo: '' | '−';
  /** La parte entera o, en una fracción, el numerador (sin signo). */
  num: string;
  /** El denominador, si es una fracción que no da entero. */
  den?: string;
}

export function escribir(cfg: ConfigRecta, k: number, lang: Idioma): ValorEscrito {
  const signo = k < 0 ? MENOS : '';
  const a = Math.abs(k);
  if (cfg.modo === 'entero') return { signo: signo as ValorEscrito['signo'], num: String(a) };
  if (cfg.modo === 'decimal') {
    const coma = lang === 'en' ? '.' : ',';
    const num = a % 10 === 0 ? String(a / 10) : `${Math.floor(a / 10)}${coma}${a % 10}`;
    return { signo: signo as ValorEscrito['signo'], num };
  }
  if (a % cfg.den === 0) return { signo: signo as ValorEscrito['signo'], num: String(a / cfg.den) };
  return { signo: signo as ValorEscrito['signo'], num: String(a), den: String(cfg.den) };
}

/** En una línea: «−3/4», «2,5». */
export function textoValor(cfg: ConfigRecta, k: number, lang: Idioma): string {
  const v = escribir(cfg, k, lang);
  return `${v.signo}${v.num}${v.den ? `/${v.den}` : ''}`;
}

/** El salto de un marcador a otro, con su signo: «+3», «−2», «+3/4», «0». */
export function textoSalto(cfg: ConfigRecta, desdeK: number, hastaK: number, lang: Idioma): string {
  const d = hastaK - desdeK;
  if (d === 0) return '0';
  return `${d > 0 ? '+' : ''}${textoValor(cfg, d, lang)}`;
}

/* ── Marcadores ── */

export function ponerMarcador(e: EstadoRecta, k: number): EstadoRecta {
  if (e.marcadores.length >= MAX_MARCADORES) return e;
  const { kMin, kMax } = rango(e.cfg);
  return { ...e, marcadores: [...e.marcadores, { id: e.sig, k: acotar(Math.round(k), kMin, kMax) }], sig: e.sig + 1 };
}

export function moverMarcador(e: EstadoRecta, id: number, k: number): EstadoRecta {
  const { kMin, kMax } = rango(e.cfg);
  const kk = acotar(Math.round(k), kMin, kMax);
  if (!e.marcadores.some(m => m.id === id && m.k !== kk)) return e;
  return { ...e, marcadores: e.marcadores.map(m => (m.id === id ? { ...m, k: kk } : m)) };
}

export function quitarMarcador(e: EstadoRecta, id: number): EstadoRecta {
  return { ...e, marcadores: e.marcadores.filter(m => m.id !== id) };
}

/** Cambiar la recta quita los marcadores: sus unidades ya no significan lo mismo. */
export function cambiarConfig(e: EstadoRecta, c: Partial<ConfigRecta>): EstadoRecta {
  const cfg = normalizarConfig({ ...e.cfg, ...c });
  const igual = cfg.modo === e.cfg.modo && cfg.desde === e.cfg.desde && cfg.hasta === e.cfg.hasta
    && cfg.paso === e.cfg.paso && cfg.den === e.cfg.den;
  if (igual) return e;
  const mismaUnidad = cfg.modo === e.cfg.modo && (cfg.modo !== 'fraccion' || cfg.den === e.cfg.den);
  const { kMin, kMax } = rango(cfg);
  const marcadores = mismaUnidad ? e.marcadores.filter(m => m.k >= kMin && m.k <= kMax) : [];
  return { ...e, cfg, marcadores };
}

/* ── Lo guardado ── */

const esObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export function esEstadoRecta(x: unknown): x is EstadoRecta {
  if (!esObj(x) || !esObj(x.cfg)) return false;
  const c = x.cfg;
  if (!['entero', 'decimal', 'fraccion'].includes(c.modo as string)) return false;
  for (const campo of ['desde', 'hasta', 'paso', 'den'] as const) if (!Number.isInteger(c[campo])) return false;
  const cfg = c as unknown as ConfigRecta;
  const n = normalizarConfig(cfg);
  if (n.desde !== cfg.desde || n.hasta !== cfg.hasta || n.paso !== cfg.paso || n.den !== cfg.den) return false;
  if (!Number.isInteger(x.sig) || typeof x.ocultos !== 'boolean' || typeof x.saltos !== 'boolean') return false;
  if (!Array.isArray(x.marcadores) || x.marcadores.length > MAX_MARCADORES) return false;
  const { kMin, kMax } = rango(cfg);
  return x.marcadores.every(m => esObj(m) && Number.isInteger(m.id) && Number.isInteger(m.k)
    && (m.k as number) >= kMin && (m.k as number) <= kMax && (m.id as number) < (x.sig as number));
}
