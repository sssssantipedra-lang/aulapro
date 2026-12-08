/**
 * Colores de las regletas a gusto del docente (8-12-2026, petición del dueño: «que se pueda personalizar el color
 * de las regletas»).
 *
 * El color sigue siendo el valor: se elige el color de cada número (todas las regletas de 3, del color del 3), no el
 * de una regleta suelta, para que la clase no confunda una de 3 con una de 4. Es una preferencia del dispositivo
 * (`localStorage`, como la ruleta o el panel de recursos), no del perfil ni de las escenas, y no lleva nada del
 * alumnado. Sin nada guardado, los de siempre (`COLORES_REGLETA`).
 */

import { useSyncExternalStore } from 'react';
import { COLORES_REGLETA } from './numeros';

export const CLAVE_COLORES_REGLETA = 'aulapro_regletas_colores';

export type ColoresRegleta = Readonly<Record<number, string>>;

/** Colores para elegir: los de siempre y otros que se distinguen bien sobre la pizarra clara y la oscura. */
export const MUESTRAS_REGLETA: readonly string[] = [
  '#EFE3CC', '#FFFFFF', '#C9372F', '#E86A5F', '#F28A26', '#F4C430', '#FFE66D', '#8CC152',
  '#2F7D3A', '#3BB5A8', '#7FD1E8', '#2A6FD6', '#1E3A8A', '#8E5CC9', '#E987B4', '#8B5A2B',
  '#9AA3AE', '#3B3B40',
];

const HEX = /^#[0-9a-f]{6}$/i;

/** Lo guardado, completo y limpio: cada número del 1 al 10 con un color válido (si falta, el de siempre). */
export function coloresDe(raw: unknown): ColoresRegleta {
  const out: Record<number, string> = { ...COLORES_REGLETA };
  if (raw && typeof raw === 'object') {
    for (let n = 1; n <= 10; n++) {
      const c = (raw as Record<string, unknown>)[n];
      if (typeof c === 'string' && HEX.test(c)) out[n] = c.toUpperCase();
    }
  }
  return out;
}

/** Si son los de siempre (para no guardar nada y para el botón «Volver a los de siempre»). */
export const sonLosDeSiempre = (c: ColoresRegleta): boolean =>
  Object.keys(COLORES_REGLETA).every(k => c[Number(k)] === COLORES_REGLETA[Number(k)]);

function leer(): ColoresRegleta {
  try {
    const raw = localStorage.getItem(CLAVE_COLORES_REGLETA);
    return coloresDe(raw ? JSON.parse(raw) : null);
  } catch {
    return coloresDe(null);
  }
}

let actuales: ColoresRegleta | null = null;
const oyentes = new Set<() => void>();

export function coloresRegleta(): ColoresRegleta {
  if (!actuales) actuales = leer();
  return actuales;
}

/** Cambia los colores (todos, o el de un número) y avisa a todas las regletas pintadas. */
export function ponerColoresRegleta(nuevos: ColoresRegleta): void {
  actuales = coloresDe(nuevos);
  try {
    if (sonLosDeSiempre(actuales)) localStorage.removeItem(CLAVE_COLORES_REGLETA);
    else localStorage.setItem(CLAVE_COLORES_REGLETA, JSON.stringify(actuales));
  } catch { /* sin almacenamiento: vale mientras dure la visita */ }
  for (const o of oyentes) o();
}

export const ponerColorDe = (n: number, color: string): void =>
  ponerColoresRegleta({ ...coloresRegleta(), [n]: color });

function suscribir(o: () => void): () => void {
  oyentes.add(o);
  const alGuardarEnOtra = (e: StorageEvent) => {
    if (e.key === CLAVE_COLORES_REGLETA) { actuales = leer(); o(); }
  };
  window.addEventListener('storage', alGuardarEnOtra);
  return () => { oyentes.delete(o); window.removeEventListener('storage', alGuardarEnOtra); };
}

/** Los colores de las regletas, que se vuelven a pintar cuando cambian. */
export function useColoresRegleta(): ColoresRegleta {
  return useSyncExternalStore(suscribir, coloresRegleta, coloresRegleta);
}

/** Para las pruebas: olvida lo leído. */
export function _reiniciarColoresRegleta(): void {
  actuales = null;
}
