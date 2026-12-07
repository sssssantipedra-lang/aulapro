/**
 * El marco de diez de «Pizarra y herramientas» (7-12-2026, manipulativos): uno de 10 o dos (20 casillas) con fichas
 * de dos colores, para contar y para sumar. La pantalla es `components/live/herramientas/MarcoDeDiez.tsx`.
 */

export interface EstadoMarco {
  tam: 10 | 20;
  /** Siempre 20 casillas: 0, vacía; 1 o 2, el color de la ficha. Con `tam` 10 solo se usan las 10 primeras. */
  celdas: number[];
  color: 1 | 2;
  verCuenta: boolean;
}

export const ESTADO_INICIAL_MARCO: EstadoMarco = { tam: 10, celdas: Array(20).fill(0), color: 1, verCuenta: true };

/** Tocar una casilla: vacía, pone una ficha del color elegido; con ficha de ese color, la quita; de otro, la cambia. */
export function tocarCasilla(celdas: readonly number[], i: number, color: 1 | 2): number[] {
  if (i < 0 || i >= celdas.length) return [...celdas];
  return celdas.map((c, j) => (j === i ? (c === color ? 0 : color) : c));
}

/** Cuántas fichas hay de cada color, solo en las casillas que se ven. */
export function recuento(celdas: readonly number[], tam: 10 | 20): { uno: number; dos: number; total: number } {
  const vis = celdas.slice(0, tam);
  const uno = vis.filter(c => c === 1).length;
  const dos = vis.filter(c => c === 2).length;
  return { uno, dos, total: uno + dos };
}

/** Pasar a un marco: lo de las casillas 11 a 20 se quita, para que no aparezca al volver a dos marcos. */
export function conTamano(e: EstadoMarco, tam: 10 | 20): EstadoMarco {
  if (tam === e.tam) return e;
  return { ...e, tam, celdas: tam === 10 ? e.celdas.map((c, i) => (i < 10 ? c : 0)) : [...e.celdas] };
}

export function esEstadoMarco(x: unknown): x is EstadoMarco {
  if (typeof x !== 'object' || x === null) return false;
  const e = x as Record<string, unknown>;
  return (e.tam === 10 || e.tam === 20) && (e.color === 1 || e.color === 2) && typeof e.verCuenta === 'boolean'
    && Array.isArray(e.celdas) && e.celdas.length === 20 && e.celdas.every(c => c === 0 || c === 1 || c === 2);
}
