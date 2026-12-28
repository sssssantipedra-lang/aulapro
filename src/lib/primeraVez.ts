/**
 * La primera vez, guiada (28-12-2026, petición del dueño: «que el usuario apenas tenga que configurar nada»). Tras crear
 * el perfil, `pages/PrimeraVez.tsx` pregunta una cosa por pantalla y deja hecho lo demás: las clases con su materia
 * oficial, las categorías del cuaderno, la IA y el horario desde una foto. Todo se puede dejar para después.
 *
 * Por dónde va se recuerda en el dispositivo: en un móvil, ir a la página de Google a por la clave puede recargar la app.
 * Aquí van los pasos; las clases y las categorías, en `clasesDeGuia.ts`, que abre el currículo y no puede cargarse al arrancar.
 */
import type { ComunidadId } from './curriculum/comunidades';

export type PasoGuia = 'clase' | 'alumnado' | 'ia' | 'horario' | 'listo';
const PASOS: readonly PasoGuia[] = ['clase', 'alumnado', 'ia', 'horario', 'listo'];

/** Los pasos de cada docente: PT y AL no tiene clases propias, y sin la IA no hay foto del horario que leer. */
export function pasosDe({ apoyo, hayIA }: { apoyo: boolean; hayIA: boolean }): PasoGuia[] {
  if (apoyo) return ['ia', 'listo'];
  return PASOS.filter(p => p !== 'horario' || hayIA);
}

/** El que va detrás de `paso`; saltar la clase salta también su alumnado y su horario. */
export function pasoSiguiente(paso: PasoGuia, pasos: readonly PasoGuia[], hayClases: boolean): PasoGuia {
  const orden = PASOS.indexOf(paso);
  return pasos.find(p => PASOS.indexOf(p) > orden && (hayClases || (p !== 'alumnado' && p !== 'horario'))) ?? 'listo';
}

const clave = (perfil: string) => `aulapro_guia_${perfil}`;

export function guardarPaso(perfil: string, paso: PasoGuia | null) {
  try { if (paso) localStorage.setItem(clave(perfil), paso); else localStorage.removeItem(clave(perfil)); } catch { /* sin almacenamiento */ }
}
/** El paso en el que se quedó, o `null` si la guía está hecha, saltada o nunca se empezó (los perfiles de antes). */
export function pasoGuardado(perfil: string): PasoGuia | null {
  try { const p = localStorage.getItem(clave(perfil)) as PasoGuia | null; return p && PASOS.includes(p) ? p : null; } catch { return null; }
}

/** El nombre de la cuenta con la que ha entrado, si es un nombre (sin él, algunas cuentas traen el correo). */
export const nombreDeCuenta = (nombre: string | undefined): string => (nombre && !nombre.includes('@') ? nombre.trim() : '');

/** La comunidad que se sabe sin preguntar: la hora de Canarias es solo suya. Sin mirar la ubicación. */
export function comunidadPorHora(zona = Intl.DateTimeFormat().resolvedOptions().timeZone): ComunidadId | '' {
  return zona === 'Atlantic/Canary' ? 'canarias' : '';
}
