/**
 * El personaje de cada equipo en los juegos para la clase (30-11-2026). Antes de jugar, cada equipo elige el suyo
 * (`components/juegos/ElegirPersonajes.tsx`); la elección se recuerda en el dispositivo y vale para todos los juegos
 * que usan personajes. Los dos equipos no pueden llevar el mismo. El manifiesto es `lib/juegos/personajes.ts`.
 * Nada del alumnado: solo dos identificadores de personaje.
 */
import { PERSONAJES, personajePorId } from './personajes';

/** El personaje del equipo rojo (0) y el del azul (1). */
export type EleccionPersonajes = readonly [string, string];

/** De partida: el zorro de fuego para el rojo y la criatura estelar para el azul, que pegan con su color. */
export const ELECCION_DE_PARTIDA: EleccionPersonajes = ['zorro', 'criatura'];

export const CLAVE_PERSONAJES = 'aulapro_juegos_personajes';

/**
 * Una elección que se puede usar a partir de cualquier cosa guardada: un id que ya no existe vuelve al de partida de
 * su equipo y, si los dos coinciden, el azul pasa a otro (el de partida o, si tampoco puede, el primero libre).
 */
export function normalizarEleccion(v: unknown): EleccionPersonajes {
  const lista = Array.isArray(v) ? v : [];
  const valido = (x: unknown): x is string => typeof x === 'string' && !!personajePorId(x);
  const rojoGuardado = valido(lista[0]);
  let rojo = rojoGuardado ? lista[0] as string : ELECCION_DE_PARTIDA[0];
  let azul = valido(lista[1]) ? lista[1] as string : ELECCION_DE_PARTIDA[1];
  if (rojo === azul) {
    // Cede el que no venía guardado; con los dos guardados, el azul
    const libre = (otro: string) => [ELECCION_DE_PARTIDA[1], ELECCION_DE_PARTIDA[0], ...PERSONAJES.map(p => p.id)].find(id => id !== otro)!;
    if (!rojoGuardado) rojo = libre(azul);
    else azul = libre(rojo);
  }
  return [rojo, azul];
}

/** Lo que eligió un equipo: no cambia si el personaje no existe o ya lo lleva el otro equipo. */
export function elegirPersonaje(e: EleccionPersonajes, equipo: 0 | 1, id: string): EleccionPersonajes {
  if (!personajePorId(id) || e[equipo === 0 ? 1 : 0] === id || e[equipo] === id) return e;
  return equipo === 0 ? [id, e[1]] : [e[0], id];
}

/** Lo guardado tal cual (o `null`): sirve de instantánea estable para `useSyncExternalStore`. */
export function leerEleccionGuardada(): string | null {
  try { return localStorage.getItem(CLAVE_PERSONAJES); } catch { return null; }
}

/** La elección a partir de lo guardado (`leerEleccionGuardada`). */
export function eleccionDeTexto(texto: string | null): EleccionPersonajes {
  try { return normalizarEleccion(JSON.parse(texto ?? 'null')); } catch { return ELECCION_DE_PARTIDA; }
}

export const leerEleccion = (): EleccionPersonajes => eleccionDeTexto(leerEleccionGuardada());

const AVISO = 'aulapro-juegos-personajes';

export function guardarEleccion(e: EleccionPersonajes) {
  const texto = JSON.stringify(e);
  if (leerEleccionGuardada() === texto) return;
  try { localStorage.setItem(CLAVE_PERSONAJES, texto); } catch { /* sin almacenamiento */ }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(AVISO));
}

/**
 * Avisa cuando cambia la elección guardada, en esta pestaña o en otra: la portada de la galería sigue montada debajo
 * del juego y tiene que enseñar los personajes que se acaban de elegir.
 */
export function suscribirEleccion(alCambiar: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const almacen = (e: StorageEvent) => { if (e.key === null || e.key === CLAVE_PERSONAJES) alCambiar(); };
  window.addEventListener(AVISO, alCambiar);
  window.addEventListener('storage', almacen);
  return () => { window.removeEventListener(AVISO, alCambiar); window.removeEventListener('storage', almacen); };
}
