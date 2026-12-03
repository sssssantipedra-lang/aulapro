/**
 * Leer en voz alta en los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.6): `speechSynthesis` del
 * navegador con la voz del idioma del contenido (castellano `es-ES`, valenciano `ca-ES`, inglés británico `en-GB`),
 * elegida por el código. Si el navegador no tiene ninguna voz de ese idioma, la casilla «Leer en voz alta» no sale y
 * el juego funciona igual: **nada depende de oír**. La voz del navegador en catalán suele ser de catalán central; en
 * valenciano es solo una ayuda.
 *
 * La voz es del propio dispositivo: no se envía nada a ningún sitio desde AulaPro.
 */
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type IdiomaVoz = 'es' | 'va' | 'en';

/** El idioma BCP 47 que se pide a la voz. */
export const LOCALE_VOZ: Record<IdiomaVoz, string> = { es: 'es-ES', va: 'ca-ES', en: 'en-GB' };

/** El atributo `lang` del contenido en pantalla (lector de pantalla y separación de palabras). */
export const LANG_CONTENIDO: Record<IdiomaVoz, string> = { es: 'es-ES', va: 'ca-ES-valencia', en: 'en-GB' };

/** Lo que importa de una voz (así se prueba sin navegador). */
export interface VozDisponible { lang: string; name: string; localService?: boolean; default?: boolean }

const norm = (l: string) => l.replace('_', '-').toLowerCase();

/**
 * La mejor voz para un idioma, o `null` si no hay ninguna de esa lengua: primero la de la variante buscada (en
 * valenciano, una que diga «valencia» antes que la de catalán central), después cualquiera de la lengua; entre
 * iguales, la del propio dispositivo (funciona sin conexión).
 */
export function elegirVoz<V extends VozDisponible>(voces: readonly V[], idioma: IdiomaVoz): V | null {
  const buscado = norm(LOCALE_VOZ[idioma]);
  const lengua = buscado.split('-')[0];
  const nota = (v: V): number => {
    const l = norm(v.lang);
    if (l.split('-')[0] !== lengua) return -1;
    let n = 0;
    if (idioma === 'va' && (l.includes('valencia') || /valenci/i.test(v.name))) n += 8;
    if (l === buscado || l.startsWith(`${buscado}-`)) n += 4;
    if (v.localService) n += 2;
    if (v.default) n += 1;
    return n;
  };
  let mejor: V | null = null, notaMejor = -1;
  for (const v of voces) { const n = nota(v); if (n > notaMejor) { mejor = v; notaMejor = n; } }
  return notaMejor >= 0 ? mejor : null;
}

const sintesis = (): SpeechSynthesis | null =>
  (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/** Las voces que tiene ahora el navegador (en algunos llegan un momento después de abrir: `useVoz` lo espera). */
export function vocesDelNavegador(): SpeechSynthesisVoice[] {
  try { return sintesis()?.getVoices() ?? []; } catch { return []; }
}

export const hayVoz = (idioma: IdiomaVoz): boolean => elegirVoz(vocesDelNavegador(), idioma) !== null;

/**
 * Si hay voz, guardado por idioma (revisión del 1-12-2026): `useVoz` lo pregunta en cada pintado y un juego repinta
 * a 10 Hz, con varias `useVoz` a la vez y, en Android, decenas de voces. Se vuelve a mirar cuando el navegador avisa
 * de que han cambiado sus voces y, mientras no haya, cada dos segundos (hay navegadores que no avisan).
 */
const cacheVoz = new Map<IdiomaVoz, { si: boolean; cuando: number }>();
const REMIRAR_SIN_VOZ = 2000;
function hayVozGuardada(idioma: IdiomaVoz): boolean {
  const c = cacheVoz.get(idioma);
  const ahora = Date.now();
  if (c && (c.si || ahora - c.cuando < REMIRAR_SIN_VOZ)) return c.si;
  const si = hayVoz(idioma);
  cacheVoz.set(idioma, { si, cuando: ahora });
  return si;
}

/** Lee un texto con la voz del idioma; lo que se estuviera leyendo se corta. Sin voz, no hace nada. */
export function decir(texto: string, idioma: IdiomaVoz, velocidad = 0.9): boolean {
  const s = sintesis();
  const v = elegirVoz(vocesDelNavegador(), idioma);
  if (!s || !v || typeof SpeechSynthesisUtterance === 'undefined' || !texto.trim()) return false;
  try {
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.voice = v;
    u.lang = v.lang;
    u.rate = velocidad;
    s.speak(u);
    return true;
  } catch { return false; }
}

export function callar(): void {
  try { sintesis()?.cancel(); } catch { /* sin voz */ }
}

/**
 * La voz de un idioma en un juego: si la hay (se vuelve a mirar cuando el navegador avisa de que han llegado sus
 * voces) y cómo leer. Al cerrar el juego se calla. Con `idioma` nulo, no hay voz.
 */
export function useVoz(idioma: IdiomaVoz | null): { disponible: boolean; decir: (texto: string) => void; callar: () => void } {
  const suscribir = useCallback((avisar: () => void) => {
    const s = sintesis();
    const cambio = () => { cacheVoz.clear(); avisar(); };
    s?.addEventListener?.('voiceschanged', cambio);
    return () => s?.removeEventListener?.('voiceschanged', cambio);
  }, []);
  const disponible = useSyncExternalStore(suscribir, () => (idioma ? hayVozGuardada(idioma) : false), () => false);
  // Al cerrar el juego (o cambiar de idioma), se calla
  useEffect(() => () => callar(), [idioma]);
  const leer = useCallback((texto: string) => { if (idioma) decir(texto, idioma); }, [idioma]);
  return { disponible, decir: leer, callar };
}
