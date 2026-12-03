/**
 * Los tipos del banco de «Monstruos glotones» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7). Cada menú es un juego de
 * categorías que se contrastan entre sí (a / an; +s, +es u otra forma; IN, ON o AT): cada monstruo pide una categoría
 * y la despensa mezcla cosas de esa categoría con cosas de las otras del mismo menú, así que el contraste es lo que
 * se aprende.
 *
 * El contenido es inglés británico (decisión de partida del apartado 13). Las reglas y las notas de las trampas van en
 * los tres idiomas de la interfaz (castellano, catalán e inglés): se cargan con el juego, nunca desde `i18n`.
 * Sin nombres de personas (regla 7 de CLAUDE.md).
 */
import type { Tramo } from '../../tramos';

/** Un texto en los tres idiomas de la interfaz. */
export interface Texto3 { es: string; ca: string; en: string }

export const T3 = (es: string, ca: string, en: string): Texto3 => ({ es, ca, en });

/** Cómo se pinta una cosa: un dibujo solo (1.º y 2.º), un color, unos cuantos dibujos para contar, o la palabra. */
export type TipoMenu = 'letras' | 'colores' | 'numeros' | 'palabras';

export interface CosaMonstruo {
  /** Único en todo el banco y estable (se recuerda como vista o difícil). */
  id: string;
  /** Lo que se ve en la despensa, en inglés: «apple», «… July», «good … maths». */
  texto: string;
  /** El dibujo del catálogo (`public/ilustraciones/<dibujo>.webp`), si lo tiene. */
  dibujo?: string;
  /** La categoría de su menú. */
  cat: string;
  /** La forma buena, entera: «an apple», «boxes», «in July», «good at maths». Sin ella, `texto`. */
  resuelto?: string;
  /** Si es de las que se suelen fallar: por qué (en los tres idiomas de la interfaz). */
  nota?: Texto3;
  /** En los números: cuántos dibujos lleva. */
  cuenta?: number;
}

export interface CategoriaMonstruo {
  id: string;
  /** Lo grande del cartel: «b», «AN», «+ES», «MUCH», «IN», «/t/». */
  cartel: string;
  /** El antojo, en inglés, para leerlo y oírlo: «I only eat AN things!». */
  antojo: string;
  /** Un ejemplo de lo que le gusta, que no sale en la despensa con este monstruo: «an ant», «like bee». */
  ejemplo: string;
  /** El id de la cosa del ejemplo (se deja fuera de la despensa) o el dibujo del cartel. */
  ejemploId?: string;
  ejemploDibujo?: string;
  /** La regla de una línea (15 palabras como mucho), en los tres idiomas de la interfaz. */
  regla: Texto3;
  /** Un color de CSS (los colores de 1.º y 2.º). */
  color?: string;
  /** Un conjunto cerrado (los días, las estaciones, los irregulares): puede tener menos de diez cosas. */
  cerrada?: boolean;
  /**
   * Sus cosas nunca entran como intrusas con otro monstruo del menú: valen también con las otras categorías (los
   * verbos que admiten -ing y to, como remember, irían bien con el monstruo de -ing y con el de to).
   */
  nuncaIntrusa?: boolean;
}

export interface MenuMonstruo {
  /** Único en el banco; es el foco de los ajustes. */
  id: string;
  tramos: readonly Tramo[];
  tipo: TipoMenu;
  /** El nombre en los ajustes, en castellano (se traduce con `t()`, `i18n/tanda/juegosMonstruos.ts`). */
  nombre: string;
  /** El ejemplo de los ajustes: «an apple, a horse». */
  ejemplo: string;
  /** Solo sale si el navegador tiene voz en inglés (la pronunciación de -ed). */
  conVoz?: boolean;
  categorias: readonly CategoriaMonstruo[];
  cosas: readonly CosaMonstruo[];
}

/* ── Para escribir los bancos ── */

/** Una cosa de un menú de palabras: id `<menu>-<texto>`, con su dibujo, su forma buena y su nota si las tiene. */
export function cosa(menu: string, cat: string, texto: string, o: { dibujo?: string; resuelto?: string; nota?: Texto3; id?: string } = {}): CosaMonstruo {
  const slug = (o.id ?? texto).toLowerCase().replace(/…/g, '').replace(/[^a-z0-9ɪ]+/g, '-').replace(/^-|-$/g, '');
  return {
    id: `${menu}-${slug}`, texto, cat,
    ...(o.dibujo ? { dibujo: o.dibujo } : {}), ...(o.resuelto ? { resuelto: o.resuelto } : {}), ...(o.nota ? { nota: o.nota } : {}),
  };
}
