/**
 * La «Balanza» de la pizarra (7-12-2026): dos platillos con pesas de 1 y cajas de x, y globos de −1 y −x que tiran
 * hacia arriba. La balanza se inclina según lo que pesa cada lado con un valor de x que fija el docente y que la
 * clase no ve. Debajo se escribe la ecuación. Todo puro, sin pantalla.
 */

export type ClasePieza = 'uno' | 'x' | 'menosUno' | 'menosX';
export const CLASES_PIEZA: readonly ClasePieza[] = ['x', 'uno', 'menosX', 'menosUno'];

export interface Platillo { uno: number; x: number; menosUno: number; menosX: number }
export type Lado = 'izq' | 'der';

export interface EstadoBalanza {
  izq: Platillo;
  der: Platillo;
  /** El valor de x, entero de `MIN_X` a `MAX_X`. */
  valorX: number;
  mostrarX: boolean;
}

export const MAX_POR_CLASE = 10;
export const MIN_X = -10;
export const MAX_X = 20;
/** Lo más que se inclina, en grados. */
export const GIRO_MAX = 16;

export const PLATILLO_VACIO: Platillo = { uno: 0, x: 0, menosUno: 0, menosX: 0 };

/** Un ejemplo para empezar: 2x + 3 = 7 con x = 2 (la balanza, equilibrada). */
export const BALANZA_INICIAL: EstadoBalanza = {
  izq: { uno: 3, x: 2, menosUno: 0, menosX: 0 },
  der: { uno: 7, x: 0, menosUno: 0, menosX: 0 },
  valorX: 2,
  mostrarX: false,
};

const entero = (n: unknown, min: number, max: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

function esPlatillo(x: unknown): x is Platillo {
  if (!x || typeof x !== 'object') return false;
  const p = x as Platillo;
  return CLASES_PIEZA.every(c => entero(p[c], 0, MAX_POR_CLASE));
}

export function esEstadoBalanza(x: unknown): x is EstadoBalanza {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoBalanza;
  return esPlatillo(e.izq) && esPlatillo(e.der) && entero(e.valorX, MIN_X, MAX_X) && typeof e.mostrarX === 'boolean';
}

/** Lo que tiene un platillo, reducido a a·x + b. */
export function coeficientes(p: Platillo): { a: number; b: number } {
  return { a: p.x - p.menosX, b: p.uno - p.menosUno };
}

/** Lo que pesa un platillo con ese valor de x (los globos restan). */
export const peso = (p: Platillo, x: number): number => p.uno + p.x * x - p.menosUno - p.menosX * x;

/**
 * El giro de la barra en grados: positivo si baja el platillo derecho. Crece con la diferencia y se frena cerca de
 * `GIRO_MAX`, así que una diferencia pequeña ya se ve y una grande no la tumba.
 */
export function inclinacion(e: EstadoBalanza): number {
  const dif = peso(e.der, e.valorX) - peso(e.izq, e.valorX);
  if (dif === 0) return 0;
  return Math.round(GIRO_MAX * Math.tanh(dif / 4) * 10) / 10;
}

export const equilibrada = (e: EstadoBalanza): boolean => peso(e.izq, e.valorX) === peso(e.der, e.valorX);

/** Un lado de la ecuación escrito con el signo menos de verdad: «2x + 3», «−x − 1», «x», «0». */
export function ladoEnTexto(p: Platillo): string {
  const { a, b } = coeficientes(p);
  const partes: string[] = [];
  if (a !== 0) partes.push(`${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}x`);
  if (b !== 0) partes.push(partes.length ? `${b < 0 ? '−' : '+'} ${Math.abs(b)}` : `${b < 0 ? '−' : ''}${Math.abs(b)}`);
  return partes.length ? partes.join(' ') : '0';
}

export const ecuacionEnTexto = (e: EstadoBalanza): string => `${ladoEnTexto(e.izq)} = ${ladoEnTexto(e.der)}`;

/** Pone o quita una pieza de una clase en un platillo, sin pasar de 0 ni de `MAX_POR_CLASE`. */
export function cambiarPieza(e: EstadoBalanza, lado: Lado, clase: ClasePieza, delta: number): EstadoBalanza {
  const p = e[lado];
  const n = Math.max(0, Math.min(MAX_POR_CLASE, p[clase] + delta));
  if (n === p[clase]) return e;
  return { ...e, [lado]: { ...p, [clase]: n } };
}

/** Si se puede quitar una pieza de esa clase de los dos lados a la vez (hay al menos una en cada uno). */
export const sePuedeQuitarDeLosDos = (e: EstadoBalanza, clase: ClasePieza): boolean => e.izq[clase] > 0 && e.der[clase] > 0;

/** Quita una pieza de esa clase de los dos lados: la balanza sigue igual de inclinada (o equilibrada). */
export function quitarDeLosDos(e: EstadoBalanza, clase: ClasePieza): EstadoBalanza {
  if (!sePuedeQuitarDeLosDos(e, clase)) return e;
  return { ...e, izq: { ...e.izq, [clase]: e.izq[clase] - 1 }, der: { ...e.der, [clase]: e.der[clase] - 1 } };
}

/** Si en algún platillo hay una pesa y un globo que se anulan (1 y −1, o x y −x). */
export const hayParejasQueSeAnulan = (e: EstadoBalanza): boolean =>
  [e.izq, e.der].some(p => (p.uno > 0 && p.menosUno > 0) || (p.x > 0 && p.menosX > 0));

/** Quita, en cada platillo, las parejas que se anulan: no cambia lo que pesa ninguno. */
export function anularParejas(e: EstadoBalanza): EstadoBalanza {
  const limpia = (p: Platillo): Platillo => {
    const u = Math.min(p.uno, p.menosUno), x = Math.min(p.x, p.menosX);
    return { uno: p.uno - u, menosUno: p.menosUno - u, x: p.x - x, menosX: p.menosX - x };
  };
  return { ...e, izq: limpia(e.izq), der: limpia(e.der) };
}

/**
 * Si la x ya está sola: un lado con una sola caja de x y nada más, y el otro solo con pesas o solo con globos de 1.
 * Devuelve el valor que queda al otro lado (que es x si la balanza está equilibrada).
 */
export function xDespejada(e: EstadoBalanza): { lado: Lado; valor: number } | null {
  const solo = (p: Platillo) => p.x === 1 && p.uno === 0 && p.menosUno === 0 && p.menosX === 0;
  const numeros = (p: Platillo) => p.x === 0 && p.menosX === 0 && (p.uno === 0 || p.menosUno === 0);
  if (solo(e.izq) && numeros(e.der)) return { lado: 'izq', valor: e.der.uno - e.der.menosUno };
  if (solo(e.der) && numeros(e.izq)) return { lado: 'der', valor: e.izq.uno - e.izq.menosUno };
  return null;
}

/** Vacía los dos platillos (el valor de x se queda). */
export const vaciarBalanza = (e: EstadoBalanza): EstadoBalanza => ({ ...e, izq: PLATILLO_VACIO, der: PLATILLO_VACIO });

export const cambiarValorX = (e: EstadoBalanza, x: number): EstadoBalanza =>
  ({ ...e, valorX: Math.max(MIN_X, Math.min(MAX_X, Math.round(x))) });
