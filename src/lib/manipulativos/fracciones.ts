/**
 * Piezas libres de «Fracciones» (7-12-2026): barras y porciones de círculo. Lógica pura: qué denominadores hay, sus
 * colores, la etiqueta en fracción, decimal o porcentaje (con coma o punto según el idioma), partir una barra, el
 * contorno de una porción y los muros. Los dibujos y las definiciones están en
 * `components/pizarra/piezas/fracciones.tsx`.
 *
 * Denominadores: de 1 a 12. Se dejaron fuera 16, 20, 24 y 100: con el entero de 480, un dieciseisavo mide 30 y un
 * centésimo 4,8, y su etiqueta no se lee al 70 % del móvil.
 *
 * **El centro de una porción de círculo es el centro del círculo** (su vértice), no el centro de su dibujo: así
 * «Girar» la mueve alrededor del círculo, las porciones de un mismo círculo comparten centro (encaje `sector`, centro
 * con centro, tal como dice el contrato) y un círculo entero son `den` porciones en el mismo punto con giros
 * `k · 360 / den`. Su `tam` es el cuadrado del círculo entero (240 × 240), que la contiene gire como gire; el
 * contorno exacto es el arco.
 */

import type { Pieza, PiezaNueva, Punto, ValorDato } from './tipos';
import { aPizarra, conDatos } from './numeros';

export const DEN_MAX = 12;
export const DENOMINADORES = Array.from({ length: DEN_MAX }, (_, i) => i + 1);

export const ANCHO_ENTERO = 480;
export const ALTO_BARRA = 44;
export const RADIO_CIRCULO = 120;

export const anchoBarra = (den: number) => ANCHO_ENTERO / den;

/**
 * Un color por denominador, el mismo en barras y círculos, para que «los cuartos» se reconozcan de un vistazo. Doce
 * tonos repartidos por el círculo cromático con saturación y luz parecidas: coral, naranja, mostaza, verde, turquesa,
 * azul, añil, violeta, fucsia, canela, gris azulado y oliva.
 */
export const COLOR_FRACCION: Record<number, string> = {
  1: '#D9534F', 2: '#F28C28', 3: '#E3B428', 4: '#6BAA3B', 5: '#1FA38A', 6: '#2E8BC0',
  7: '#4F63C9', 8: '#8457C2', 9: '#C9509B', 10: '#A9744F', 11: '#5E7A8C', 12: '#A8992F',
};

export const MODOS_ETIQUETA = ['fraccion', 'decimal', 'porcentaje', 'nada'] as const;
export type ModoEtiqueta = typeof MODOS_ETIQUETA[number];

export const siguienteModo = (m: ModoEtiqueta): ModoEtiqueta =>
  MODOS_ETIQUETA[(MODOS_ETIQUETA.indexOf(m) + 1) % MODOS_ETIQUETA.length];

export interface DatosFraccion { den: number; modo: ModoEtiqueta }

export function datosFraccion(d: Record<string, ValorDato> | undefined): DatosFraccion {
  const n = typeof d?.den === 'number' && Number.isFinite(d.den) ? Math.round(d.den) : NaN;
  const modo = (MODOS_ETIQUETA as readonly string[]).includes(d?.modo as string) ? (d!.modo as ModoEtiqueta) : 'fraccion';
  return { den: n >= 1 && n <= DEN_MAX ? n : 1, modo };
}

type Idioma = 'es' | 'en' | 'ca';

/** Un número con hasta `dec` decimales, sin ceros de sobra, con coma (es, ca) o punto (en). */
function conDecimales(v: number, dec: number, lang: Idioma): string {
  const s = String(Number(v.toFixed(dec)));
  return lang === 'en' ? s : s.replace('.', ',');
}

/** ¿Es exacto con `dec` decimales? */
const exacto = (v: number, dec: number) => Math.abs(Number(v.toFixed(dec)) - v) < 1e-9;

/** 1/4 → «0,25»; 1/3 → «≈0,33» (lo que no acaba en tres decimales se redondea a dos y se avisa). */
export function textoDecimal(num: number, den: number, lang: Idioma): string {
  const v = num / den;
  return exacto(v, 3) ? conDecimales(v, 3, lang) : `≈${conDecimales(v, 2, lang)}`;
}

/** 1/4 → «25 %» (en inglés, «25%»); 1/3 → «≈33,3 %». Espacio fino sin corte entre número y signo. */
export function textoPorcentaje(num: number, den: number, lang: Idioma): string {
  const v = (100 * num) / den;
  const cifra = exacto(v, 1) ? conDecimales(v, 1, lang) : `≈${conDecimales(v, 1, lang)}`;
  return lang === 'en' ? `${cifra}%` : `${cifra}\u202F%`;
}

export type Etiqueta =
  | { clase: 'fraccion'; num: number; den: number }
  | { clase: 'texto'; texto: string }
  | null;

/** Lo que se escribe en la pieza. El entero en modo fracción es «1», no «1/1». */
export function etiquetaDe(num: number, den: number, modo: ModoEtiqueta, lang: Idioma): Etiqueta {
  if (modo === 'nada') return null;
  if (modo === 'decimal') return { clase: 'texto', texto: textoDecimal(num, den, lang) };
  if (modo === 'porcentaje') return { clase: 'texto', texto: textoPorcentaje(num, den, lang) };
  if (den === 1) return { clase: 'texto', texto: String(num) };
  return { clase: 'fraccion', num, den };
}

/** Nombre en palabras de 1/den (clave en castellano), para lectores de pantalla y para el menú. */
export const NOMBRE_UNITARIA: Record<number, string> = {
  1: 'la unidad', 2: 'un medio', 3: 'un tercio', 4: 'un cuarto', 5: 'un quinto', 6: 'un sexto', 7: 'un séptimo',
  8: 'un octavo', 9: 'un noveno', 10: 'un décimo', 11: 'un onceavo', 12: 'un doceavo',
};

/**
 * Tamaño de letra para que un texto quepa en `ancho` (anchura media de un carácter, 0,6 de la letra), entre `min` y
 * `max`.
 */
export function letraQueCabe(caracteres: number, ancho: number, max: number, min = 10): number {
  return Math.max(min, Math.min(max, (ancho - 6) / (Math.max(1, caracteres) * 0.6)));
}

/* ── Barras ── */

/** «Partir en dos» o «en tres»: 1/n se cambia por `partes` barras de 1/(partes·n), en su sitio. */
export const puedePartir = (p: Pieza, partes: number) => datosFraccion(p.datos).den * partes <= DEN_MAX;

export function partirBarra(p: Pieza, todas: readonly Pieza[], partes: number, nuevoId: () => string): Pieza[] {
  const { den, modo } = datosFraccion(p.datos);
  const i = todas.findIndex(q => q.id === p.id);
  if (den * partes > DEN_MAX || i < 0) return [...todas];
  const nuevoDen = den * partes;
  const w = anchoBarra(nuevoDen);
  const nuevas: Pieza[] = Array.from({ length: partes }, (_, k) => {
    const c = aPizarra(p, { x: (k - (partes - 1) / 2) * w, y: 0 });
    return { id: nuevoId(), tipo: p.tipo, x: c.x, y: c.y, rot: p.rot, datos: { den: nuevoDen, modo } };
  });
  return [...todas.slice(0, i), ...nuevas, ...todas.slice(i + 1)];
}

export function cambiarEtiqueta(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  return conDatos(todas, p.id, { modo: siguienteModo(datosFraccion(p.datos).modo) });
}

/** Filas de barras, cada una completa (de `den` piezas), alineadas a la izquierda y centradas en el punto. */
export function muro(dens: readonly number[], modo: ModoEtiqueta = 'fraccion'): PiezaNueva[] {
  const paso = ALTO_BARRA + 4;
  return dens.flatMap((den, fila) =>
    Array.from({ length: den }, (_, k) => ({
      tipo: 'fr-barra',
      dx: -ANCHO_ENTERO / 2 + anchoBarra(den) * (k + 0.5),
      dy: (fila - (dens.length - 1) / 2) * paso,
      datos: { den, modo },
    })),
  );
}

/** Una barra de cada denominador (de 1/2 a 1/12), una debajo de otra y alineadas a la izquierda, para compararlas. */
export function unitarias(): PiezaNueva[] {
  const paso = ALTO_BARRA + 4;
  return DENOMINADORES.slice(1).map((den, fila) => ({
    tipo: 'fr-barra',
    dx: -ANCHO_ENTERO / 2 + anchoBarra(den) / 2,
    dy: (fila - (DEN_MAX - 2) / 2) * paso,
    datos: { den, modo: 'fraccion' },
  }));
}

/* ── Porciones de círculo ── */

/** Ángulo de una porción, en grados. */
export const anguloSector = (den: number) => 360 / den;

/**
 * Contorno de una porción sin girar, con el vértice (el centro del círculo) en (0, 0): empieza en las 12 y avanza
 * en el sentido de las agujas del reloj, con un punto cada 6° como mucho.
 */
export function contornoSector(den: number): Punto[] {
  const total = anguloSector(den);
  const pasos = Math.max(2, Math.ceil(total / 6));
  const arco: Punto[] = [];
  for (let k = 0; k <= pasos; k++) {
    const a = ((-90 + (total * k) / pasos) * Math.PI) / 180;
    arco.push({ x: RADIO_CIRCULO * Math.cos(a), y: RADIO_CIRCULO * Math.sin(a) });
  }
  // Convenio de `encaje.ts`: el primer punto es el centro del círculo, el segundo el borde de inicio y el último el
  // borde final. En el círculo entero, inicio y final coinciden a las 12.
  return [{ x: 0, y: 0 }, ...arco];
}

/**
 * Dónde va la etiqueta de una porción (local, sin girar): en la bisectriz, más lejos del vértice cuanto más estrecha
 * es la porción; el círculo entero, en el centro.
 */
export function sitioEtiquetaSector(den: number): Punto {
  if (den === 1) return { x: 0, y: 0 };
  const r = RADIO_CIRCULO * (den === 2 ? 0.5 : den <= 4 ? 0.58 : 0.66);
  const a = ((-90 + anguloSector(den) / 2) * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
}

/** Lo que cabe de ancho para la etiqueta de una porción (la cuerda a la altura de la etiqueta). */
export function anchoEtiquetaSector(den: number): number {
  if (den <= 2) return RADIO_CIRCULO * 1.4;
  const { x, y } = sitioEtiquetaSector(den);
  const r = Math.hypot(x, y);
  return Math.min(RADIO_CIRCULO, 2 * r * Math.sin(((anguloSector(den) / 2) * Math.PI) / 180));
}

/** «Girar una porción»: la lleva al sitio de la siguiente porción del círculo. */
export function girarUnaPorcion(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  const rot = (p.rot + anguloSector(datosFraccion(p.datos).den)) % 360;
  return todas.map(q => (q.id === p.id ? { ...q, rot } : q));
}

/** Un círculo entero partido en `den` porciones: todas en el mismo centro, cada una girada a su sitio. */
export function circuloEn(den: number, modo: ModoEtiqueta = 'fraccion'): PiezaNueva[] {
  return Array.from({ length: den }, (_, k) => ({
    tipo: 'fr-sector', dx: 0, dy: 0, rot: (k * 360) / den, datos: { den, modo },
  }));
}

/** El camino de una porción: del centro a las 12, arco en el sentido de las agujas del reloj y vuelta al centro. */
export function caminoSector(den: number): string {
  const R = RADIO_CIRCULO;
  if (den === 1) return `M 0 ${-R} A ${R} ${R} 0 1 1 0 ${R} A ${R} ${R} 0 1 1 0 ${-R} Z`;
  const a = ((-90 + anguloSector(den)) * Math.PI) / 180;
  const fx = R * Math.cos(a), fy = R * Math.sin(a);
  return `M 0 0 L 0 ${-R} A ${R} ${R} 0 0 1 ${fx.toFixed(3)} ${fy.toFixed(3)} Z`;
}

/** «Partir» una porción: 1/n se cambia por `partes` porciones de 1/(partes·n) que llenan su mismo hueco. */
export function partirSector(p: Pieza, todas: readonly Pieza[], partes: number, nuevoId: () => string): Pieza[] {
  const { den, modo } = datosFraccion(p.datos);
  const i = todas.findIndex(q => q.id === p.id);
  if (den * partes > DEN_MAX || i < 0) return [...todas];
  const nuevoDen = den * partes;
  const nuevas: Pieza[] = Array.from({ length: partes }, (_, k) => ({
    id: nuevoId(), tipo: p.tipo, x: p.x, y: p.y, rot: (p.rot + k * anguloSector(nuevoDen)) % 360,
    datos: { den: nuevoDen, modo },
  }));
  return [...todas.slice(0, i), ...nuevas, ...todas.slice(i + 1)];
}
