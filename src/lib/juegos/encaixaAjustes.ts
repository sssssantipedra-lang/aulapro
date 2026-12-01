/**
 * Los ajustes de «Encaixa!» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6, «Pantallas propias»), con el esqueleto
 * común de `ajustes.ts` (`aulapro_encaixa`): tramo (1.º a 4.º de Primaria; 5.º, 6.º y ESO, los pronombres, «Próximamente
 * en este tramo»), qué se trabaja (1.º y 2.º: «Article» o «Dígrafs», sin mezcla; 3.º y 4.º: «Mescla», «Articles» o
 * «Contraccions»), la meta (6, 8 o 10 cajas, o 3, 4 o 5 minutos), la velocidad de la cinta (lenta, normal, rápida o
 * parada), el cajón (desde 3.º), la letra en 1.º y 2.º (MAYÚSCULAS o minúsculas) y quién juega. Los nombres de lo que
 * se trabaja son contenido en valenciano (`langFocos`). Y el récord de «Toda la clase», en el dispositivo.
 */
import type { DefinicionAjustes } from './ajustes';
import type { Tramo } from './tramos';

export const ID_ENCAIXA = 'encaixa';

/** Los tramos con banco (los pronombres de 5.º, 6.º y ESO, en la tanda 3). */
export const TRAMOS_ENCAIXA: readonly Tramo[] = ['p12', 'p34'];

/** La duración: positiva, cajas; negativa, minutos. */
export const metaDe = (d: number): { tipo: 'caixes'; n: number } | { tipo: 'temps'; ms: number } =>
  (d > 0 ? { tipo: 'caixes', n: d } : { tipo: 'temps', ms: -d * 60000 });

export const DEF_ENCAIXA: DefinicionAjustes = {
  juego: ID_ENCAIXA,
  tramos: TRAMOS_ENCAIXA,
  focos: {
    p12: [
      { id: 'article', nombre: 'Article', ejemplo: "L'ÀNEC" },
      { id: 'digrafs', nombre: 'Dígrafs', ejemplo: 'CAVA·LL' },
    ],
    p34: [
      { id: 'articles', nombre: 'Articles', ejemplo: 'la història' },
      { id: 'contraccions', nombre: 'Contraccions', ejemplo: 'al cinema' },
    ],
  },
  mezclaEn: ['p34'],
  langFocos: 'ca-ES-valencia',
  duracion: {
    titulo: 'Meta',
    opciones: [
      { id: 6, nombre: '6 cajas' }, { id: 8, nombre: '8 cajas' }, { id: 10, nombre: '10 cajas' },
      { id: -3, nombre: '3 minutos' }, { id: -4, nombre: '4 minutos' }, { id: -5, nombre: '5 minutos' },
    ],
    deTramo: t => (t === 'p12' ? 6 : 8),
  },
  propias: [
    {
      clave: 'velocitat', titulo: 'Velocidad de la cinta',
      opciones: [
        { id: 'lenta', nombre: 'Lenta' }, { id: 'normal', nombre: 'Normal@@encaixa' }, { id: 'rapida', nombre: 'Rápida@@encaixa' },
        { id: 'parada', nombre: 'Cinta parada' },
      ],
      dePartida: 'normal',
    },
    { clave: 'cajo', titulo: 'El cajón', opciones: [{ id: true, nombre: 'Sí@@encaixa' }, { id: false, nombre: 'No@@encaixa' }], soloEn: ['p34', 'p56', 'e12', 'e34'] },
    { clave: 'letra', titulo: 'Letra', opciones: [{ id: 'maj', nombre: 'MAYÚSCULAS' }, { id: 'min', nombre: 'minúsculas' }], soloEn: ['p12'] },
    { clave: 'modo', titulo: 'Quién juega', opciones: [{ id: 'equipos', nombre: 'Dos equipos' }, { id: 'clase', nombre: 'Toda la clase' }] },
  ],
  idiomaVoz: 'va',
};

/* ── El récord de «Toda la clase»: el mejor tiempo para llegar a 8 cajas, por tramo y foco ── */

const CLAVE_RECORD = 'aulapro_encaixa_record';

export function leerRecordEncaixa(tramo: Tramo, foco: string): number | null {
  try {
    const v = (JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>)[`${tramo}|${foco}`];
    return typeof v === 'number' && v > 0 ? v : null;
  } catch { return null; }
}

/** Apunta un tiempo y devuelve el récord de antes (`null` si no había). Solo se guarda si es mejor. */
export function apuntarRecordEncaixa(tramo: Tramo, foco: string, ms: number): number | null {
  const antes = leerRecordEncaixa(tramo, foco);
  if (antes === null || ms < antes) {
    try {
      const todo = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
      todo[`${tramo}|${foco}`] = ms;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify(todo));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
