/**
 * La tabla del 100 de «Pizarra y herramientas» (7-12-2026, manipulativos): del 1 al 100 o del 0 al 99, con casillas
 * que se colorean (cuatro colores), números que se ocultan y se destapan de uno en uno y los múltiplos de un número
 * resaltados. La pantalla es `components/live/herramientas/TablaDel100.tsx`.
 */

export const CASILLAS = 100;
export const NUM_COLORES = 4;

export interface EstadoTabla100 {
  /** 1: del 1 al 100; 0: del 0 al 99. */
  inicio: 0 | 1;
  /** El color de cada casilla: 0, ninguno; de 1 a 4, el de la paleta. */
  colores: number[];
  ocultos: boolean;
  /** Las casillas destapadas mientras los números están ocultos. */
  destapadas: number[];
  /** Resaltar los múltiplos de este número (2 a 10), o ninguno. */
  multiplos: number | null;
}

export const ESTADO_INICIAL_TABLA: EstadoTabla100 = {
  inicio: 1, colores: Array(CASILLAS).fill(0), ocultos: false, destapadas: [], multiplos: null,
};

export const numeroDeCasilla = (i: number, inicio: 0 | 1) => i + inicio;

/** Si `n` es múltiplo de `m` (el 0 lo es de todos). */
export const esMultiplo = (n: number, m: number) => m > 0 && n % m === 0;

/**
 * Pintar una casilla con el color elegido (0 borra). Si ya tenía ese color, se le quita: tocar dos veces deshace.
 */
export function pintar(colores: readonly number[], i: number, color: number): number[] {
  if (i < 0 || i >= colores.length) return [...colores];
  const nuevo = color === 0 || colores[i] === color ? 0 : color;
  return colores.map((c, j) => (j === i ? nuevo : c));
}

export function destapar(destapadas: readonly number[], i: number): number[] {
  return destapadas.includes(i) ? [...destapadas] : [...destapadas, i];
}

/** Al tocar una casilla: con los números ocultos, primero se destapa; si ya se ve, se pinta. */
export function tocarCasilla(e: EstadoTabla100, i: number, color: number): EstadoTabla100 {
  if (e.ocultos && !e.destapadas.includes(i)) return { ...e, destapadas: destapar(e.destapadas, i) };
  return { ...e, colores: pintar(e.colores, i, color) };
}

export function esEstadoTabla100(x: unknown): x is EstadoTabla100 {
  if (typeof x !== 'object' || x === null) return false;
  const e = x as Record<string, unknown>;
  return (e.inicio === 0 || e.inicio === 1) && typeof e.ocultos === 'boolean'
    && (e.multiplos === null || (Number.isInteger(e.multiplos) && (e.multiplos as number) >= 2 && (e.multiplos as number) <= 10))
    && Array.isArray(e.colores) && e.colores.length === CASILLAS
    && e.colores.every(c => Number.isInteger(c) && (c as number) >= 0 && (c as number) <= NUM_COLORES)
    && Array.isArray(e.destapadas) && e.destapadas.length <= CASILLAS
    && e.destapadas.every(i => Number.isInteger(i) && (i as number) >= 0 && (i as number) < CASILLAS);
}
