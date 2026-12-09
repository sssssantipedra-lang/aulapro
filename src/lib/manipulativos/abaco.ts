/**
 * El ábaco vertical de posición de «Pizarra y herramientas» (7-12-2026, manipulativos): de 3 a 6 varillas (unidades,
 * decenas, centenas…). Cada varilla admite 9 cuentas; con la décima, la pantalla ofrece «Llevar», que la cambia por
 * una cuenta de la varilla siguiente (y «Cambiar 1 por 10» hace lo contrario, para restar con préstamo). La pantalla
 * es `components/live/herramientas/Abaco.tsx`.
 *
 * `cuentas[0]` son las unidades, `cuentas[1]` las decenas, y así.
 */

export const MIN_VARILLAS = 3;
export const MAX_VARILLAS = 6;
/** Lo normal en una varilla; la décima solo está mientras se lleva. */
export const LIMITE_CUENTAS = 9;
export const MAX_CUENTAS = 10;

export interface EstadoAbaco {
  cuentas: number[];
  /** Si se ve el número que forma. */
  verNumero: boolean;
}

export const ESTADO_INICIAL_ABACO: EstadoAbaco = { cuentas: [0, 0, 0, 0], verNumero: true };

/** La inicial de cada varilla, de las unidades a las centenas de millar (clave de `t`, con contexto). */
export const INICIALES = ['U@@abaco', 'D@@abaco', 'C@@abaco', 'UM@@abaco', 'DM@@abaco', 'CM@@abaco'] as const;
/** El nombre entero de cada varilla (clave de `t`). */
export const NOMBRES = ['Unidades', 'Decenas', 'Centenas', 'Unidades de millar', 'Decenas de millar', 'Centenas de millar'] as const;

const cambiar = (c: readonly number[], i: number, v: number) => c.map((x, j) => (j === i ? v : x));

export function anadirCuenta(c: readonly number[], i: number): number[] {
  if (i < 0 || i >= c.length || c[i] >= MAX_CUENTAS) return [...c];
  return cambiar(c, i, c[i] + 1);
}

export function quitarCuenta(c: readonly number[], i: number): number[] {
  if (i < 0 || i >= c.length || c[i] <= 0) return [...c];
  return cambiar(c, i, c[i] - 1);
}

/** Se puede llevar si la varilla tiene diez y la siguiente existe y aún admite una cuenta. */
export function puedeLlevar(c: readonly number[], i: number): boolean {
  return c[i] === MAX_CUENTAS && i + 1 < c.length && c[i + 1] < MAX_CUENTAS;
}

export function llevar(c: readonly number[], i: number): number[] {
  if (!puedeLlevar(c, i)) return [...c];
  return c.map((x, j) => (j === i ? 0 : j === i + 1 ? x + 1 : x));
}

/** «Cambiar 1 por 10»: una cuenta de esta varilla pasa a ser diez de la anterior, que ha de estar vacía. */
export function puedeDesagrupar(c: readonly number[], i: number): boolean {
  return i > 0 && i < c.length && c[i] > 0 && c[i - 1] === 0;
}

export function desagrupar(c: readonly number[], i: number): number[] {
  if (!puedeDesagrupar(c, i)) return [...c];
  return c.map((x, j) => (j === i ? x - 1 : j === i - 1 ? MAX_CUENTAS : x));
}

export function valor(c: readonly number[]): number {
  return c.reduce((s, x, i) => s + x * 10 ** i, 0);
}

/** Más o menos varillas: las que se quitan son las de más valor. */
export function conVarillas(c: readonly number[], n: number): number[] {
  const m = Math.min(MAX_VARILLAS, Math.max(MIN_VARILLAS, Math.round(n)));
  return Array.from({ length: m }, (_, i) => c[i] ?? 0);
}

export function esEstadoAbaco(x: unknown): x is EstadoAbaco {
  if (typeof x !== 'object' || x === null) return false;
  const e = x as Record<string, unknown>;
  return typeof e.verNumero === 'boolean' && Array.isArray(e.cuentas)
    && e.cuentas.length >= MIN_VARILLAS && e.cuentas.length <= MAX_VARILLAS
    && e.cuentas.every(n => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= MAX_CUENTAS);
}
