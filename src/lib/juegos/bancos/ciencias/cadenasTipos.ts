/**
 * El banco de «Efecto dominó» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 10): cadenas de causas y consecuencias, o de
 * épocas, que se ordenan como fichas de dominó. Cada cadena tiene sus pasos en orden (N), las frases que unen un paso
 * con el siguiente (N − 1, se ven al caer la ficha), las pistas causales del paso que falta (N − 1: la pista k ayuda a
 * encontrar el paso k + 1 sin nombrarlo), las intrusas (fichas que no son de la cadena, con su porqué) y, si hace
 * falta, la pista del primer paso (`inicio`).
 *
 * - **Familias**: los dos equipos reciben dos cadenas de la misma familia, con la misma longitud, las mismas intrusas y
 *   la misma dificultad (rojo, la metamorfosis de la rana; azul, la del gusano de seda). Las pruebas lo exigen.
 * - **Ciclos** (el agua, las estaciones, la Luna, la circulación): el primer paso está puesto y fijo («Aquí empieza»),
 *   así un ciclo tiene un solo orden correcto.
 * - **Lineales**: lo que no lo es se recorta a un tramo lineal y la pregunta lo dice.
 * - **Fechas**: en Historia, la fecha va aparte del texto (`fecha`, antes de Cristo en negativo) y solo se enseña al
 *   caer la ficha: así se construye la línea del tiempo sin regalar el orden.
 *
 * Contenido en castellano y en valenciano desde el principio (decisión del dueño, 1-12-2026, apartado 13): a
 * diferencia de «¡Al cajón!», cada texto se escribe con su valenciano al lado (`[castellano, valenciano]`), porque una
 * cadena es una secuencia y separar las dos lenguas en dos archivos haría fácil desalinear un paso. Valenciano estándar
 * de la AVL (DNV y GNV), el de los libros de texto de la Comunitat Valenciana. Una cadena con un valenciano por revisar
 * lleva `vaDubtosa` y no sale en valenciano. La partida juega con la cadena ya en su lengua (`cadenaEn`). Se carga
 * solo con el juego (nunca desde `i18n`). Lo revisan un docente de Ciencias y, el valenciano, uno de valenciano.
 */
import type { LenguaContenido } from '../../lenguaContenido';
import type { Tramo } from '../../tramos';

/** Un texto en castellano y en valenciano. */
export type TextoDoble = readonly [es: string, va: string];

/** «Naturaleza» o «Historia y sociedad» (el foco de los ajustes). */
export type TemaCadena = 'natural' | 'social';

/**
 * Un paso del banco: el texto en las dos lenguas, el dibujo (un id del catálogo de la app, «ani-rana»; un emoji; o
 * `svg:<nombre>`, un dibujo de código de `DominoPiezas.tsx`), la fecha (Historia) y el hueco de imagen
 * (`public/juegos/ciencias/<hueco>.webp`), que manda sobre el dibujo si el dueño lo pone.
 */
export interface PasoBanco { texto: TextoDoble; imagen?: string; fecha?: number; hueco?: string }

export interface IntrusaBanco { texto: TextoDoble; porque: TextoDoble }

export interface CadenaBanco {
  id: string;
  tramo: Tramo;
  familia: string;
  tema: TemaCadena;
  dificultad: 1 | 2 | 3;
  /** El primer paso está puesto y fijo. */
  ciclo: boolean;
  pregunta: TextoDoble;
  pasos: readonly PasoBanco[];
  uniones: readonly TextoDoble[];
  pistas: readonly TextoDoble[];
  /** La pista del primer paso, si no es evidente (sin ella, una genérica que pone el juego). */
  inicio?: TextoDoble;
  intrusas: readonly IntrusaBanco[];
  /** El valenciano de esta cadena está por revisar: no sale en valenciano. */
  vaDubtosa?: boolean;
}

/* ── La cadena en una lengua, para jugar ── */

export interface PasoJuego { texto: string; imagen?: string; fecha?: number; hueco?: string }
export interface IntrusaJuego { texto: string; porque: string }

/** Una cadena con los textos ya en una lengua (`cadenaEn`): lo que lee la partida. */
export interface CadenaJuego {
  id: string;
  tramo: Tramo;
  familia: string;
  tema: TemaCadena;
  dificultad: 1 | 2 | 3;
  ciclo: boolean;
  pregunta: string;
  pasos: readonly PasoJuego[];
  uniones: readonly string[];
  pistas: readonly string[];
  inicio?: string;
  intrusas: readonly IntrusaJuego[];
  lengua: LenguaContenido;
}

const EN_LENGUA = new WeakMap<CadenaBanco, Partial<Record<LenguaContenido, CadenaJuego>>>();

/** Si la cadena se puede jugar en esa lengua (en valenciano, si no es dudosa y tiene todos sus textos). */
export function tieneLenguaCadena(c: CadenaBanco, l: LenguaContenido): boolean {
  if (l === 'es') return true;
  if (c.vaDubtosa) return false;
  const textos: TextoDoble[] = [c.pregunta, ...c.pasos.map(p => p.texto), ...c.uniones, ...c.pistas, ...c.intrusas.flatMap(x => [x.texto, x.porque])];
  if (c.inicio) textos.push(c.inicio);
  return textos.every(t => t[1].trim().length > 0);
}

/** La cadena en una lengua (siempre la misma copia para la misma cadena). Sin el valenciano, la de castellano. */
export function cadenaEn(c: CadenaBanco, pedida: LenguaContenido): CadenaJuego {
  const l: LenguaContenido = tieneLenguaCadena(c, pedida) ? pedida : 'es';
  const k = l === 'es' ? 0 : 1;
  let cache = EN_LENGUA.get(c);
  if (!cache) { cache = {}; EN_LENGUA.set(c, cache); }
  const guardada = cache[l];
  if (guardada) return guardada;
  const j: CadenaJuego = {
    id: c.id, tramo: c.tramo, familia: c.familia, tema: c.tema, dificultad: c.dificultad, ciclo: c.ciclo,
    pregunta: c.pregunta[k],
    pasos: c.pasos.map(p => ({
      texto: p.texto[k],
      ...(p.imagen ? { imagen: p.imagen } : {}), ...(p.fecha !== undefined ? { fecha: p.fecha } : {}), ...(p.hueco ? { hueco: p.hueco } : {}),
    })),
    uniones: c.uniones.map(x => x[k]),
    pistas: c.pistas.map(x => x[k]),
    ...(c.inicio ? { inicio: c.inicio[k] } : {}),
    intrusas: c.intrusas.map(x => ({ texto: x.texto[k], porque: x.porque[k] })),
    lengua: l,
  };
  cache[l] = j;
  return j;
}

/* ── Para escribir el banco sin repetir tanto ── */

/** Un paso en una línea: castellano, valenciano, dibujo ('' sin dibujo), fecha y hueco. */
export type FilaPaso = readonly [es: string, va: string, imagen?: string, fecha?: number, hueco?: string];

/** Una intrusa en una línea: el texto y su porqué, cada uno en las dos lenguas. */
export type FilaIntrusa = readonly [texto: TextoDoble, porque: TextoDoble];

export interface DatosCadena {
  id: string;
  familia: string;
  tema: TemaCadena;
  dificultad: 1 | 2 | 3;
  ciclo?: boolean;
  pregunta: TextoDoble;
  pasos: readonly FilaPaso[];
  uniones: readonly TextoDoble[];
  pistas: readonly TextoDoble[];
  inicio?: TextoDoble;
  intrusas?: readonly FilaIntrusa[];
  vaDubtosa?: boolean;
}

/** Las cadenas de un tramo, a partir de sus datos. */
export function cadenasDe(tramo: Tramo, datos: readonly DatosCadena[]): CadenaBanco[] {
  return datos.map(d => ({
    id: d.id, tramo, familia: d.familia, tema: d.tema, dificultad: d.dificultad, ciclo: !!d.ciclo,
    pregunta: d.pregunta,
    pasos: d.pasos.map(([es, va, imagen, fecha, hueco]) => ({
      texto: [es, va] as const,
      ...(imagen ? { imagen } : {}), ...(fecha !== undefined ? { fecha } : {}), ...(hueco ? { hueco } : {}),
    })),
    uniones: d.uniones, pistas: d.pistas,
    ...(d.inicio ? { inicio: d.inicio } : {}),
    intrusas: (d.intrusas ?? []).map(([texto, porque]) => ({ texto, porque })),
    ...(d.vaDubtosa ? { vaDubtosa: true } : {}),
  }));
}
