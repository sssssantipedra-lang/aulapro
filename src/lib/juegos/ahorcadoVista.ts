/**
 * Lo que la pantalla de «El ahorcado» calcula sin pintar (components/juegos/ElAhorcado.tsx): el dibujo de la horca
 * trazo a trazo, si la pista lleva dibujo, lo que lee la voz, cómo se escribe cada letra y las sílabas de la tarjeta
 * «La palabra». Va aparte de los componentes para que el refresco en caliente de Vite siga funcionando con ellos.
 */
import { TRAZOS, type Casilla } from './ahorcado';
import { CATEGORIAS, type EntradaAhorcado, type LenguaAhorcado } from './bancos/ahorcado/tipos';
import { silabear } from './silabas';
import { silabesVa } from './silabesVa';

/* ── La horca, con líneas (petición del dueño, 4-12-2026) ── */

/** Un trazo de la horca, en un lienzo de `LIENZO_HORCA` (SVG de trazo, sin relleno). */
export type TrazoHorca =
  | { id: string; tipo: 'linea'; x1: number; y1: number; x2: number; y2: number }
  | { id: string; tipo: 'circulo'; cx: number; cy: number; r: number };

/** El lienzo de la horca (`viewBox="0 0 200 240"`). */
export const LIENZO_HORCA = { ancho: 200, alto: 240 } as const;

/**
 * Los `TRAZOS` trazos, en el orden en que se dibujan: base, poste, viga, refuerzo, cuerda, cabeza, cuerpo, brazo
 * izquierdo, brazo derecho, pierna izquierda y pierna derecha. Una figura de palotes neutra, sin cara.
 */
export const TRAZOS_HORCA: readonly TrazoHorca[] = [
  { id: 'base', tipo: 'linea', x1: 20, y1: 225, x2: 130, y2: 225 },
  { id: 'poste', tipo: 'linea', x1: 50, y1: 225, x2: 50, y2: 20 },
  { id: 'viga', tipo: 'linea', x1: 50, y1: 20, x2: 140, y2: 20 },
  { id: 'refuerzo', tipo: 'linea', x1: 50, y1: 55, x2: 85, y2: 20 },
  { id: 'cuerda', tipo: 'linea', x1: 140, y1: 20, x2: 140, y2: 50 },
  { id: 'cabeza', tipo: 'circulo', cx: 140, cy: 68, r: 18 },
  { id: 'cuerpo', tipo: 'linea', x1: 140, y1: 86, x2: 140, y2: 150 },
  { id: 'brazoIzquierdo', tipo: 'linea', x1: 140, y1: 100, x2: 115, y2: 130 },
  { id: 'brazoDerecho', tipo: 'linea', x1: 140, y1: 100, x2: 165, y2: 130 },
  { id: 'piernaIzquierda', tipo: 'linea', x1: 140, y1: 150, x2: 118, y2: 190 },
  { id: 'piernaDerecha', tipo: 'linea', x1: 140, y1: 150, x2: 162, y2: 190 },
];

if (TRAZOS_HORCA.length !== TRAZOS) throw new Error('La horca tiene que tener un trazo por fallo');

/** La longitud de un trazo, para animarlo con `stroke-dasharray` y `stroke-dashoffset`. */
export const longitudTrazo = (t: TrazoHorca): number =>
  (t.tipo === 'circulo' ? 2 * Math.PI * t.r : Math.hypot(t.x2 - t.x1, t.y2 - t.y1));

/* ── La pista ── */

/** Si la pista lleva el dibujo del catálogo: en 1.º y 2.º, siempre (allí no hay definición). Desde 3.º, la definición. */
export const conDibujo = (it: EntradaAhorcado): boolean => !!it.dibujo && it.tramo === 'p12';

/** Lo que lee la voz de la pista (nunca la palabra): la definición o, sin ella, la categoría. */
export const textoDePista = (it: EntradaAhorcado): string => it.definicion ?? CATEGORIAS[it.categoria][it.lengua];

/** Un carácter en mayúscula o minúscula (la ß no sale: el teclado no la tiene). */
export const enLetra = (c: string, minusculas: boolean): string => (minusculas ? c.toLocaleLowerCase('es') : c.toLocaleUpperCase('es'));

/* ── Las sílabas de «La palabra» ── */

/**
 * Las palabras castellanas de los bancos que `silabear` parte mal: la h intercalada no impide el diptongo (Ortografía
 * de la lengua española de 2010 y DPD), así que es «ahu-ma-do» y «prohi-bir», no «a-hu-ma-do» (`silabear`, que es de
 * «Saltasílabas», trata la h como consonante). «prehistoria» queda «pre-his-to-ria»: con prefijo, se admite partir
 * por él. Una palabra nueva del banco con vocal, h y vocal cerrada (o al revés) sin tilde se mira y, si hace falta, va
 * aquí (una prueba lo vigila).
 */
export const SILABAS_H_INTERCALADA: Readonly<Record<string, readonly string[]>> = {
  ahumado: ['ahu', 'ma', 'do'],
  ahuyentar: ['ahu', 'yen', 'tar'],
  buhardilla: ['buhar', 'di', 'lla'],
  cohibir: ['cohi', 'bir'],
  prohibir: ['prohi', 'bir'],
};

/**
 * Las sílabas de la palabra para «La palabra» y el repaso, en minúscula (la pantalla las pone en la letra elegida,
 * como las casillas, con `enLetra`): en castellano, `silabear` (salvo las de
 * `SILABAS_H_INTERCALADA`); en valenciano, `silabesVa` (la ela geminada se parte «col-le-gi»); en inglés no se enseñan
 * (las sílabas inglesas no se parten por escrito igual). Vale también para una palabra escrita a mano.
 */
export function silabasDe(palabra: string, lengua: LenguaAhorcado): string | null {
  if (lengua === 'en') return null;
  const parte = (x: string): readonly string[] =>
    (lengua === 'es' ? SILABAS_H_INTERCALADA[x.toLocaleLowerCase('es')] ?? silabear(x) : silabesVa(x));
  const trozos = palabra.split(/([\s-]+)/);
  return trozos.map(x => (/^[\s-]+$/.test(x) || !x ? x : parte(x).join('-'))).join('');
}

/* ── La palabra para el lector de pantalla ── */

type Traducir = (texto: string, vars?: Record<string, string | number>) => string;

/**
 * Lo que dice el lector de pantalla de las casillas en juego: lo mismo que se ve, casilla a casilla («M, hueco, R,
 * hueco, hueco, O, hueco, A»), con lo que sale solo por su nombre (guion, apóstrofo, punt volat) y «espacio» entre
 * palabras, y cuántas faltan. Sin el patrón no se puede jugar con lector de pantalla; con él no se dice nada que no
 * esté a la vista (los huecos nunca dicen su letra).
 */
export function lecturaDeCasillas(casillas: readonly Casilla[], t: Traducir): string {
  const n = casillas.filter(c => c.tecla !== null).length;
  const h = casillas.filter(c => !c.visible).length;
  const patron = casillas.map(c => {
    if (c.char === ' ') return t('espacio');
    if (c.tecla === null) return c.char === '-' ? t('guion') : c.char === '·' ? t('punt volat') : /['’]/.test(c.char) ? t('apóstrofo') : c.char;
    return c.visible ? c.char.toLocaleUpperCase('es') : t('hueco');
  }).join(', ');
  return h === 1 ? t('La palabra, de {n} letras, falta 1: {patron}', { n, patron }) : t('La palabra, de {n} letras, faltan {h}: {patron}', { n, h, patron });
}
