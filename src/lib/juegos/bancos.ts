/**
 * El motor de los bancos de contenido de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md). Generaliza lo que
 * «Tirar de la cuerda» hace con sus preguntas (`Partida.moldes` y `Partida.textos`) para cualquier banco escrito a mano:
 *
 * - **Tramo y foco**: `itemsDe` deja los del tramo y lo que se trabaja («Mezcla», todos los del tramo).
 * - **Que nadie copie**: el ítem n.º k de cada equipo tiene la misma `firma` (la misma forma y dificultad) que el n.º k
 *   del otro, y nunca es el mismo (`siguienteItem`).
 * - **No repetir**: ni lo que el equipo ya ha tenido en la partida ni, si se puede, los últimos de los dos equipos y
 *   de las partidas anteriores en este dispositivo (`leerVistos`, `guardarVistos`: solo ids del banco, nada del
 *   alumnado).
 * - **«Revancha con las difíciles»**: la partida siguiente mete en cada equipo, una de cada tres veces, lo que se falló
 *   (de los dos equipos, para que sea justo). Se guarda solo en la memoria de la sesión (`apuntarDificiles`), nunca
 *   en el perfil ni en el dispositivo.
 * Todo es puro y con semilla (`Reparto.semilla`), para que la partida de cada juego siga siendo un reductor puro.
 */
import { azarConSemilla } from './azar';
import { MEZCLA } from './ajustes';
import type { Tramo } from './tramos';

import type { IndiceEquipo } from './equipos';

export type { IndiceEquipo } from './equipos';

/** Lo mínimo que tiene un ítem de un banco. */
export interface ItemBanco {
  /** Único en el banco y estable (se recuerda como visto o difícil). */
  id: string;
  tramos: readonly Tramo[];
  /** Lo que se trabaja (el foco del tramo en los ajustes). */
  foco: string;
  /** La forma: dos ítems con la misma firma tienen la misma dificultad y se pueden dar a la vez a los dos equipos. */
  firma: string;
}

/** Los ítems de un tramo y un foco («Mezcla»: todos los del tramo). */
export function itemsDe<T extends ItemBanco>(banco: readonly T[], tramo: Tramo, foco: string): T[] {
  return banco.filter(x => x.tramos.includes(tramo) && (foco === MEZCLA || x.foco === foco));
}

/** Las firmas de un conjunto que solo tienen un ítem (no se pueden emparejar sin repetir): para las pruebas de un banco. */
export function firmasSinPareja(items: readonly ItemBanco[]): string[] {
  const n = new Map<string, number>();
  for (const x of items) n.set(x.firma, (n.get(x.firma) ?? 0) + 1);
  return [...n].filter(([, k]) => k < 2).map(([f]) => f);
}

/** Los ids repetidos de un banco (deberían ser ninguno). */
export function idsRepetidos(banco: readonly ItemBanco[]): string[] {
  const vistos = new Set<string>(), rep = new Set<string>();
  for (const x of banco) { if (vistos.has(x.id)) rep.add(x.id); vistos.add(x.id); }
  return [...rep];
}

/* ── El reparto de una partida ── */

/** Cuántos ítems recientes se evitan de partida. */
export const RECIENTES = 40;
/** Cada cuántos ítems entra uno de la revancha (el 3.º, el 6.º…). */
export const CADA_REVANCHA = 3;

export interface Reparto {
  semilla: number;
  /** La firma del ítem n.º k: el n.º k del otro equipo tiene la misma. */
  moldes: string[];
  /** El id del ítem n.º k del primer equipo que lo tuvo: el otro no recibe el mismo. */
  parejas: string[];
  /** Lo que ha recibido cada equipo en la partida, en orden. */
  dados: [string[], string[]];
  /** Los últimos que han salido (de los dos equipos y de partidas anteriores): se evitan si se puede. */
  recientes: string[];
  /** Los difíciles de la partida anterior («Revancha con las difíciles»); vacío, sin revancha. */
  revancha: string[];
  maxRecientes: number;
}

export function nuevoReparto(semilla: number, opciones: { vistos?: readonly string[]; revancha?: readonly string[]; recientes?: number } = {}): Reparto {
  const maxRecientes = opciones.recientes ?? RECIENTES;
  return {
    semilla: semilla >>> 0, moldes: [], parejas: [], dados: [[], []],
    recientes: (opciones.vistos ?? []).slice(-maxRecientes), revancha: [...(opciones.revancha ?? [])], maxRecientes,
  };
}

/** Si el ítem n.º k (desde 0) de un equipo es de la revancha. */
export const esDeRevancha = (r: Reparto, k: number): boolean => r.revancha.length > 0 && k % CADA_REVANCHA === CADA_REVANCHA - 1;

/**
 * El siguiente ítem de un equipo y el reparto con él apuntado. Primero, que no sea el que tiene el otro equipo en ese
 * mismo número; después, que el equipo no lo haya tenido ya; después, la misma firma que el del otro equipo (si ya lo
 * tuvo); al final, que no haya salido hace poco. Entre los que más cumplen, uno al azar. En los números de la revancha
 * se elige entre los difíciles (si queda alguno que cumpla lo primero). Con `items` vacío, `null`.
 */
export function siguienteItem<T extends ItemBanco>(r: Reparto, items: readonly T[], equipo: IndiceEquipo): { item: T; reparto: Reparto } | null {
  if (items.length === 0) return null;
  const k = r.dados[equipo].length;
  const molde = r.moldes[k];
  const pareja = r.parejas[k];
  const mios = new Set(r.dados[equipo]);
  const recientes = new Set(r.recientes);
  let pool: readonly T[] = items;
  if (esDeRevancha(r, k)) {
    const dificiles = new Set(r.revancha);
    const suyos = items.filter(x => dificiles.has(x.id) && x.id !== pareja && !mios.has(x.id));
    if (suyos.length > 0) pool = suyos;
  }
  const nota = (x: T) => (x.id === pareja ? 0 : 16) + (mios.has(x.id) ? 0 : 8) + (!molde || x.firma === molde ? 4 : 0) + (recientes.has(x.id) ? 0 : 2);
  let mejor = -1;
  let mejores: T[] = [];
  for (const x of pool) {
    const n = nota(x);
    if (n > mejor) { mejor = n; mejores = [x]; } else if (n === mejor) mejores.push(x);
  }
  const az = azarConSemilla(r.semilla);
  const item = mejores[Math.floor(az.azar() * mejores.length)];
  const dados: [string[], string[]] = equipo === 0 ? [[...r.dados[0], item.id], r.dados[1]] : [r.dados[0], [...r.dados[1], item.id]];
  return {
    item,
    reparto: {
      ...r, semilla: az.semilla(), dados,
      moldes: molde ? r.moldes : [...r.moldes, item.firma],
      parejas: molde ? r.parejas : [...r.parejas, item.id],
      recientes: [...r.recientes.filter(id => id !== item.id), item.id].slice(-r.maxRecientes),
    },
  };
}

/* ── Los vistos en el dispositivo ── */

/** Cuántos ids de cada juego se recuerdan como vistos. */
export const MAX_VISTOS = 200;
const claveVistos = (juego: string) => `aulapro_${juego}_vistos`;

export function leerVistos(juego: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(claveVistos(juego)) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(-MAX_VISTOS) : [];
  } catch { return []; }
}

/** Añade a los vistos lo que ha salido en una partida (los dos equipos). */
export function guardarVistos(juego: string, ids: readonly string[]): void {
  const nuevos = new Set(ids);
  const todo = [...leerVistos(juego).filter(id => !nuevos.has(id)), ...nuevos].slice(-MAX_VISTOS);
  try { localStorage.setItem(claveVistos(juego), JSON.stringify(todo)); } catch { /* sin almacenamiento */ }
}

/** Lo que ha salido en un reparto, de los dos equipos. */
export const dadosDe = (r: Reparto): string[] => [...r.dados[0], ...r.dados[1]];

/* ── «Revancha con las difíciles», en la memoria de la sesión ── */

/** Cuántos difíciles de un juego se recuerdan como mucho. */
export const MAX_DIFICILES = 30;
const DIFICILES = new Map<string, string[]>();

/** Apunta lo que se ha fallado en una partida (de los dos equipos). Sustituye a lo de la partida anterior. */
export function apuntarDificiles(juego: string, ids: readonly string[]): void {
  const unicos = [...new Set(ids)].slice(-MAX_DIFICILES);
  if (unicos.length === 0) DIFICILES.delete(juego); else DIFICILES.set(juego, unicos);
}

export const dificilesDe = (juego: string): string[] => [...(DIFICILES.get(juego) ?? [])];
export const hayDificiles = (juego: string): boolean => (DIFICILES.get(juego)?.length ?? 0) > 0;
export function olvidarDificiles(juego?: string): void {
  if (juego) DIFICILES.delete(juego); else DIFICILES.clear();
}
