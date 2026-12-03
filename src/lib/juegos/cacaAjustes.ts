/**
 * Los ajustes de «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5, «Pantallas propias»), con el esqueleto
 * común de `ajustes.ts` (`aulapro_caca`): tramo (los cinco), qué se trabaja (Paraules y Lletres en 1.º y 2.º; Lèxic,
 * Gènere, Ortografia y Gramàtica de 3.º a 2.º de ESO; en 3.º y 4.º de ESO, Registre en lugar de Gènere; con «Mescla»),
 * las rondas (6, 8 o 10, más el «Lot d'or»), el tiempo por ronda (15, 20, 25 o 30 s, o sin límite) y quién juega. Los
 * nombres de lo que se trabaja son contenido en valenciano (`langFocos`). Y el récord de «Toda la clase».
 */
import type { DefinicionAjustes } from './ajustes';
import type { Tramo } from './tramos';

export const ID_CACA = 'caca';

/** Los tramos con banco: los cinco. */
export const TRAMOS_CACA: readonly Tramo[] = ['p12', 'p34', 'p56', 'e12', 'e34'];

const QUATRE = [
  { id: 'lexic', nombre: 'Lèxic', ejemplo: 'hui, xiquet' },
  { id: 'genere', nombre: 'Gènere', ejemplo: 'les dents' },
  { id: 'ortografia', nombre: 'Ortografia', ejemplo: 'col·legi' },
  { id: 'gramatica', nombre: 'Gramàtica', ejemplo: 'he d’anar' },
] as const;

/** El tiempo de partida de cada tramo (s): 30 en 1.º y 2.º, 25 en el resto de Primaria y 20 en ESO. */
export const tempsDeTram = (t: Tramo): number => (t === 'p12' ? 30 : t.startsWith('e') ? 20 : 25);

export const DEF_CACA: DefinicionAjustes = {
  juego: ID_CACA,
  tramos: TRAMOS_CACA,
  focos: {
    p12: [{ id: 'lexic', nombre: 'Paraules', ejemplo: 'GOS' }, { id: 'ortografia', nombre: 'Lletres', ejemplo: 'CAVALL' }],
    p34: QUATRE, p56: QUATRE, e12: QUATRE,
    e34: [QUATRE[0], QUATRE[2], QUATRE[3], { id: 'registre', nombre: 'Registre', ejemplo: 'Benvolgut senyor' }],
  },
  langFocos: 'ca-ES-valencia',
  nombreMezcla: { nombre: 'Mezcla', ejemplo: '🔀' },
  duracion: {
    titulo: 'Rondas',
    opciones: [{ id: 6, nombre: '6 rondas' }, { id: 8, nombre: '8 rondas' }, { id: 10, nombre: '10 rondas' }],
    deTramo: () => 8,
  },
  propias: [
    {
      clave: 'temps', titulo: 'Tiempo por ronda',
      opciones: [
        { id: 15, nombre: '15 s' }, { id: 20, nombre: '20 s' }, { id: 25, nombre: '25 s' }, { id: 30, nombre: '30 s' },
        { id: 0, nombre: 'Sin límite' },
      ],
      deTramo: tempsDeTram,
    },
    { clave: 'modo', titulo: 'Quién juega', opciones: [{ id: 'equipos', nombre: 'Dos equipos' }, { id: 'clase', nombre: 'Toda la clase' }] },
  ],
  idiomaVoz: 'va',
};

/* ── El récord de «Toda la clase»: la torre más alta, por tramo y foco ── */

const CLAVE_RECORD = 'aulapro_caca_record';

export function leerRecordCaca(tramo: Tramo, foco: string): number | null {
  try {
    const v = (JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>)[`${tramo}|${foco}`];
    return typeof v === 'number' && v >= 0 ? v : null;
  } catch { return null; }
}

/** Apunta una torre y devuelve el récord de antes (`null` si no había). Solo se guarda si es mejor. */
export function apuntarRecordCaca(tramo: Tramo, foco: string, torre: number): number | null {
  const antes = leerRecordCaca(tramo, foco);
  if (antes === null || torre > antes) {
    try {
      const todo = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
      todo[`${tramo}|${foco}`] = torre;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify(todo));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
