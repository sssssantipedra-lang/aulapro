/**
 * Moneda, dado y dominó de «Pizarra y herramientas» (7-12-2026): la lógica, sin pantalla.
 *
 * Lanzar tiene que ser puro (la capa apunta cada acción en el historial para poder deshacerla), así que el azar
 * viaja en la propia pieza: `datos.semilla` es el estado de un generador (mulberry32) que avanza un paso en cada
 * lanzamiento, mezclado con el identificador de la pieza para que dos monedas puestas a la vez no caigan igual.
 * `datos.tiradas` cuenta los lanzamientos: el dibujo lo usa para animar cada uno.
 */

import type { Pieza, Punto, ValorDato } from './tipos';

export const TIPO_MONEDA_AZAR = 'azar-moneda';
export const TIPO_DADO = 'azar-dado';
export const TIPO_DOMINO = 'azar-domino';

export const CARAS_DADO = [4, 6, 8, 10, 12, 20] as const;
export type CarasDado = typeof CARAS_DADO[number];

/** Semilla de partida de las piezas nuevas (cada pieza la mezcla con su id). */
export const SEMILLA_INICIAL = 20261207;

/** Un paso de mulberry32: el estado siguiente y un número en [0, 1). */
export function pasoAzar(estado: number): { estado: number; r: number } {
  const s = (estado + 0x6d2b79f5) | 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { estado: s, r };
}

/** Un número de 32 bits a partir del id (FNV-1a). */
export function hashId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h | 0;
}

function semillaDe(p: Pieza): number {
  const s = Number(p.datos?.semilla);
  return Number.isFinite(s) ? s | 0 : SEMILLA_INICIAL;
}

function tiradasDe(p: Pieza): number {
  const n = Number(p.datos?.tiradas);
  return Number.isInteger(n) && n >= 0 ? n : 0;
}

/** El azar de un lanzamiento: el número y la semilla que queda guardada. */
function tirar(p: Pieza): { r: number; semilla: number } {
  const { estado } = pasoAzar(semillaDe(p));
  // El número sale del estado mezclado con el id; el estado que se guarda avanza sin mezclar.
  const { r } = pasoAzar(estado ^ hashId(p.id));
  return { r, semilla: estado };
}

function cambiar(p: Pieza, todas: readonly Pieza[], datos: Record<string, ValorDato>): Pieza[] {
  return todas.map(q => q.id === p.id ? { ...q, datos } : q);
}

/* ── Moneda ── */

export type LadoMoneda = 'cara' | 'cruz';

export function ladoDe(p: Pieza): LadoMoneda {
  return p.datos?.lado === 'cruz' ? 'cruz' : 'cara';
}

export function datosMonedaAzarValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  const s = Number(d?.semilla), n = Number(d?.tiradas);
  return {
    lado: d?.lado === 'cruz' ? 'cruz' : 'cara',
    semilla: Number.isFinite(s) ? s | 0 : SEMILLA_INICIAL,
    tiradas: Number.isInteger(n) && n >= 0 ? n : 0,
  };
}

export function lanzarMoneda(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  const { r, semilla } = tirar(p);
  return cambiar(p, todas, { lado: r < 0.5 ? 'cara' : 'cruz', semilla, tiradas: tiradasDe(p) + 1 });
}

/* ── Dado ── */

export function carasDe(p: Pieza): CarasDado {
  const c = Number(p.datos?.caras);
  return (CARAS_DADO as readonly number[]).includes(c) ? c as CarasDado : 6;
}

export function valorDado(p: Pieza): number {
  const v = Number(p.datos?.valor), c = carasDe(p);
  return Number.isInteger(v) && v >= 1 && v <= c ? v : 1;
}

export function datosDadoValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  const c = (CARAS_DADO as readonly number[]).includes(Number(d?.caras)) ? Number(d?.caras) : 6;
  const v = Number(d?.valor), s = Number(d?.semilla), n = Number(d?.tiradas);
  return {
    caras: c,
    valor: Number.isInteger(v) && v >= 1 && v <= c ? v : 1,
    semilla: Number.isFinite(s) ? s | 0 : SEMILLA_INICIAL,
    tiradas: Number.isInteger(n) && n >= 0 ? n : 0,
  };
}

export function lanzarDado(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  const c = carasDe(p);
  const { r, semilla } = tirar(p);
  return cambiar(p, todas, { caras: c, valor: 1 + Math.floor(r * c), semilla, tiradas: tiradasDe(p) + 1 });
}

/** Medida del dado según sus caras (el de 20, algo mayor para que quepa el número). */
export function ladoDado(c: CarasDado): number {
  return c === 6 ? 88 : c === 20 ? 108 : 100;
}

/* ── Dominó ── */

export function puntosDomino(p: Pieza): { a: number; b: number } {
  const n = (v: ValorDato | undefined) => {
    const x = Number(v);
    return Number.isInteger(x) && x >= 0 && x <= 6 ? x : 0;
  };
  return { a: n(p.datos?.a), b: n(p.datos?.b) };
}

export function datosDominoValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return puntosDomino({ id: '', tipo: TIPO_DOMINO, x: 0, y: 0, rot: 0, datos: d });
}

/** Suma uno (cíclico, de 6 vuelve a 0) a la mitad de arriba (`a`) o a la de abajo (`b`). */
export function cambiarMitad(p: Pieza, todas: readonly Pieza[], mitad: 'a' | 'b'): Pieza[] {
  const d = puntosDomino(p);
  return cambiar(p, todas, { ...d, [mitad]: (d[mitad] + 1) % 7 });
}

/**
 * Dónde van los puntos de 0 a 6 (y de 1 a 6 en el dado), en una casilla de -1 a 1: la disposición de siempre.
 */
export function posicionesPuntos(n: number): { x: number; y: number }[] {
  const C = { x: 0, y: 0 }, TL = { x: -1, y: -1 }, TR = { x: 1, y: -1 }, BL = { x: -1, y: 1 }, BR = { x: 1, y: 1 };
  const ML = { x: -1, y: 0 }, MR = { x: 1, y: 0 };
  switch (n) {
    case 1: return [C];
    case 2: return [TR, BL];
    case 3: return [TR, C, BL];
    case 4: return [TL, TR, BL, BR];
    case 5: return [TL, TR, C, BL, BR];
    case 6: return [TL, ML, BL, TR, MR, BR];
    default: return [];
  }
}

/** Colores: relleno, contorno y texto (contraste ≥ 4,5:1 sobre el relleno). */
export interface ColoresAzar { relleno: string; contorno: string; texto: string }

export const COLOR_MONEDA_AZAR: ColoresAzar = { relleno: '#A8CFCA', contorno: '#3F7A73', texto: '#0B2724' };

export const COLORES_DADO: Record<CarasDado, ColoresAzar> = {
  4: { relleno: '#F4A29B', contorno: '#B24A41', texto: '#2E0A06' },
  6: { relleno: '#F7F3E8', contorno: '#8A8170', texto: '#1F1B16' },
  8: { relleno: '#9EC1F7', contorno: '#3F6DB8', texto: '#0B1E3D' },
  10: { relleno: '#94D2A4', contorno: '#3D8A52', texto: '#0B2914' },
  12: { relleno: '#FBDB76', contorno: '#A98A1C', texto: '#2E2300' },
  20: { relleno: '#CFA4F7', contorno: '#7A44B0', texto: '#230B3A' },
};

export const COLOR_DOMINO: ColoresAzar = { relleno: '#F7F3E8', contorno: '#6B6255', texto: '#1F1B16' };

/** Diámetro de la moneda de cara o cruz (grande: es para lanzarla delante de toda la clase). */
export const DIAMETRO_MONEDA_AZAR = 120;

/** Medidas de una ficha de dominó (dos casillas de 80). */
export const MEDIDA_DOMINO = { ancho: 80, alto: 160 } as const;

/** El contorno de cada dado, centrado en (0, 0): el de 6 es un cuadrado; los demás, la silueta de su sólido. */
export function contornoDado(c: CarasDado): Punto[] {
  const h = ladoDado(c) / 2;
  const regular = (n: number, r: number) => Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  switch (c) {
    case 4: return [{ x: 0, y: -h * 0.95 }, { x: h * 0.95, y: h * 0.7 }, { x: -h * 0.95, y: h * 0.7 }];
    case 8: return [{ x: 0, y: -h }, { x: h * 0.86, y: 0 }, { x: 0, y: h }, { x: -h * 0.86, y: 0 }];
    case 10: return [{ x: 0, y: -h }, { x: h * 0.85, y: -h * 0.12 }, { x: 0, y: h * 0.95 }, { x: -h * 0.85, y: -h * 0.12 }];
    case 12: return regular(5, h);
    case 20: return regular(6, h);
    default: return [{ x: -h, y: -h }, { x: h, y: -h }, { x: h, y: h }, { x: -h, y: h }];
  }
}
