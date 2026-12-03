/**
 * Lo que «El avión de las frases» pinta con color (1-12-2026): los colores y las formas de «Colores de función», para
 * que la estructura de la frase se vea antes de leerse (docs/JUEGOS_DISENO.md, apartado 8, «La respuesta que enseña»).
 * Nunca solo el color: cada función lleva su forma.
 */
import type { Funcion } from './bancos/ingles/avion-tipos';

/** Quién, azul; hace, rojo; qué, verde; dónde, naranja; cuándo, morado; el resto, sin color. */
export const COLOR_FUNCION: Readonly<Record<Funcion, string | null>> = {
  s: '#0369a1', v: '#dc2626', o: '#15803d', l: '#d97706', t: '#7e22ce', x: null,
};
/** Quién ●, hace ➜, qué ■, dónde ⌖, cuándo ◷. */
export const FORMA_FUNCION: Readonly<Record<Funcion, string>> = { s: '●', v: '➜', o: '■', l: '⌖', t: '◷', x: '' };
