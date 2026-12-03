/**
 * Los dos equipos de los juegos (30-11-2026): sus índices, sus colores y sus formas. Rojo con círculo (●) y azul con
 * rombo (◆), en marcadores, anillos y avisos: nunca se distinguen solo por el color (docs/JUEGOS_DISENO.md, 2.3).
 * Los mismos colores están en `estilos/juegos.css` (`--eq-rojo`, `--eq-azul`).
 */
export type IndiceEquipo = 0 | 1;

export const COLOR_EQUIPO = ['#dc2626', '#2563eb'] as const;
export const FORMA_EQUIPO = ['●', '◆'] as const;

/** El otro equipo. */
export const otroEquipo = (i: IndiceEquipo): IndiceEquipo => (i === 0 ? 1 : 0);

/** El nombre que se escribe para un equipo, o `null` si se deja vacío (vuelve el de siempre). */
export const nombreFinal = (nombre: string): string | null => nombre.trim() || null;
