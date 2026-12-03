/**
 * Los tipos del banco de «El avión de las frases» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8). Cada frase es una
 * frase inglesa que el avión tiene que coger globo a globo **en su orden**, con sus trampas (formas casi iguales que
 * no van: «is» si en el billete hay dos gatos) y, a veces, una palabra dorada opcional.
 *
 * Cómo se escribe una frase: trozos separados por «|», cada uno con su función delante («s:the book | v:is |
 * l:under the bed»). Las palabras van como se ven en los globos: en minúscula, salvo «I» (la primera mayúscula la
 * pone el código al colgarla de la pancarta). `otras` son **todas** las demás ordenaciones válidas, con el mismo
 * formato y las mismas palabras: si falta una válida, el juego castiga lo correcto (riesgo 1 del apartado 8).
 *
 * El contenido es inglés británico (decisión de partida del apartado 13). Las reglas van en los tres idiomas de la
 * interfaz y se cargan con el juego (`avion-reglas.ts`), nunca desde `i18n`. Sin nombres de personas (regla 7 de
 * CLAUDE.md): «my sister», «the dog».
 */
import type { ItemBanco } from '../../bancos';

/**
 * El papel de cada palabra, para «Colores de función»: quién (`s`, azul con círculo), hace (`v`, rojo con flecha),
 * qué (`o`, verde con cuadrado), dónde (`l`, naranja con chincheta), cuándo (`t`, morado con reloj) y el resto (`x`:
 * cómo, con quién, la palabra de una pregunta), sin color.
 */
export type Funcion = 's' | 'v' | 'o' | 'l' | 't' | 'x';

export const FUNCIONES: readonly Funcion[] = ['s', 'v', 'o', 'l', 't', 'x'];

/** Dónde está una cosa en la escena del billete. */
export type Prep = 'in' | 'on' | 'under' | 'next to' | 'behind' | 'in front of';

/** Un dibujo del billete: el del catálogo (`public/ilustraciones/<id>.webp`), cuántos y, en 1.º y 2.º, si es grande o pequeño. */
export interface DibujoBillete { id: string; n?: number; tam?: 'grande' | 'pequeno' }

/** Cuándo pasa lo que dice la frase: un icono en el billete. */
export type Cuando =
  | 'ayer' | 'ahora' | 'manana' | 'siempre' | 'nunca' | 'normalmente' | 'cada-dia'
  /** ESO: lo que empezó antes y sigue (presente perfecto), lo que se hacía antes y ya no (used to), lo que puede pasar
   * (primer condicional) y lo que se imagina (segundo condicional). */
  | 'hasta-ahora' | 'antes' | 'puede' | 'imagina';

/**
 * El billete: lo que la frase tiene que decir. Decide las trampas que dependen del sentido (cuántos gatos, encima o
 * debajo, si gusta o no, ayer o ahora). `marca`: afirmación (o negación, que se ve en las palabras) o pregunta.
 */
export interface Billete {
  /** Sin marca (`''`): un grupo nominal de 1.º y 2.º («three apples»), que cierra con una estrella. */
  marca: '.' | '?' | '';
  dibujos?: readonly DibujoBillete[];
  /** Una escena: `cosa` está `prep` `sitio` («the book is under the bed»). */
  lugar?: { cosa: DibujoBillete; sitio: string; prep: Prep };
  /** Cara sonriente (le gusta) o triste (no le gusta). */
  cara?: 'si' | 'no';
  cuando?: Cuando;
  /** Una línea en inglés que pone en situación (una pregunta que la frase contesta, o la respuesta de una pregunta). */
  pista?: string;
}

/** Una trampa: una palabra que no va en la frase, con su regla (`avion-reglas.ts`) y la palabra buena a la que imita. */
export interface Trampa { palabra: string; regla: string; bien?: string; ej?: string }

/** La regla del patrón de la frase (adjetivo delante, pregunta con auxiliar): sale si se coge fuera de sitio una de `claves`. */
export interface Patron { regla: string; claves: readonly string[]; ej?: string }

/** En 1.º y 2.º, la señal de cada globo: su dibujo, puntos para el número, una mancha para el color, una cara. */
export type Senal =
  | { tipo: 'dibujo'; id: string; n?: number }
  | { tipo: 'puntos'; n: number }
  | { tipo: 'color'; css: string }
  | { tipo: 'cara'; si: boolean }
  | { tipo: 'tam'; grande: boolean };

export interface FraseAvion extends ItemBanco {
  /** La ordenación principal, con sus funciones: «s:the book | v:is | l:under the bed». */
  frase: string;
  /** Todas las demás ordenaciones válidas, con las mismas palabras. */
  otras?: readonly string[];
  /** La palabra dorada (desde 5.º): opcional; `en` son las ordenaciones válidas con ella, en el mismo formato. */
  dorada?: { palabra: string; en: readonly string[] };
  trampas: readonly Trampa[];
  billete: Billete;
  patron?: Patron;
  /** En 1.º y 2.º, la señal de algunas palabras (también de las trampas). */
  senales?: Readonly<Record<string, Senal>>;
}

/** Un texto en los tres idiomas de la interfaz. */
export interface Texto3 { es: string; ca: string; en: string }
export const T3 = (es: string, ca: string, en: string): Texto3 => ({ es, ca, en });

/* ── Leer el formato de las frases ── */

/** Una palabra de una ordenación. `coma`: en esta ordenación lleva una coma detrás («If it rains, we…»). */
export interface Ficha { palabra: string; funcion: Funcion; coma?: true }

/**
 * Las palabras de una ordenación escrita con trozos: «s:the book | v:is» → the (s), book (s), is (v). Una palabra
 * escrita con una coma detrás («x:if it rains, | s:we…») lleva la coma en esa ordenación: la pone la app en la
 * pancarta, el globo es la palabra sola (docs/JUEGOS_DISENO.md, apartado 8: «La app pone las comas»).
 */
export function fichasDe(orden: string): Ficha[] {
  const out: Ficha[] = [];
  for (const trozo of orden.split('|')) {
    const t = trozo.trim();
    if (!t) continue;
    const m = /^([svoltx]):\s*(.+)$/.exec(t);
    if (!m) throw new Error(`Avión: trozo sin función: «${t}» en «${orden}»`);
    for (const w of m[2].trim().split(/\s+/)) {
      if (w.length > 1 && w.endsWith(',')) out.push({ palabra: w.slice(0, -1), funcion: m[1] as Funcion, coma: true });
      else out.push({ palabra: w, funcion: m[1] as Funcion });
    }
  }
  return out;
}

/** Las palabras de una ordenación, sin funciones. */
export const palabrasDe = (orden: string): string[] => fichasDe(orden).map(f => f.palabra);

/** Una palabra con su coma, si la lleva en esa ordenación: así se escribe en la pancarta y en la frase. */
export const conComa = (f: Ficha): string => f.palabra + (f.coma ? ',' : '');

/** La forma de comparar dos palabras: sin distinguir mayúsculas ni el apóstrofo curvo. */
export const normal = (w: string): string => w.toLowerCase().replace(/[’`]/g, "'");

/* ── Para escribir los bancos a mano ── */

/** Corta (hasta 5 palabras) o larga: la firma de dos frases emparejadas tiene la misma. */
export const largoDe = (orden: string): 'c' | 'l' => (palabrasDe(orden).length <= 5 ? 'c' : 'l');

/** Una trampa escrita en una línea: palabra, regla, palabra buena y ejemplo. */
export type TrampaCorta = readonly [palabra: string, regla: string, bien?: string, ej?: string];

/**
 * Una frase escrita a mano, con su firma (foco, largo y número de trampas): `F(['p34'], 'p34-can', 'can-swim',
 * 'v:can | s:you | v:swim', [['swimming', 'can-base', 'swim', 'can you swim']], { marca: '?' })`.
 */
export function escribirFrase(
  tramos: FraseAvion['tramos'], foco: string, id: string, frase: string, trampas: readonly TrampaCorta[], billete: Billete,
  extra: Pick<FraseAvion, 'otras' | 'dorada' | 'patron'> = {},
): FraseAvion {
  const t: Trampa[] = trampas.map(([palabra, regla, bien, ej]) => ({ palabra, regla, ...(bien ? { bien } : {}), ...(ej ? { ej } : {}) }));
  return { id, tramos, foco, firma: `${foco}|${largoDe(frase)}|${t.length}`, frase, trampas: t, billete, ...extra };
}
