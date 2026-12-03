/**
 * Los ajustes de «El tren de las frases» (docs/JUEGOS_DISENO.md, apartado 4, «Pantallas propias»), con la pieza común de
 * `lib/juegos/ajustes.ts`: tramo, **consigna** (la de cada tramo o «Mezcla»), **rondas** (3, 5 o 7), el **tiempo para
 * construir** (45, 60 o 90 s), **«Frase más divertida»** (el docente da un billete; encendida en Primaria y apagada en
 * ESO), **«Ayuda: colores por categoría»** (apagada: encendida regalaría la categoría) y quién juega. Se guardan en
 * `aulapro_tren`. El récord de «Toda la clase», en `aulapro_tren_record` (billetes por tramo, consigna y rondas, nada del
 * alumnado).
 */
import type { DefinicionAjustes, AjustesJuego } from './ajustes';
import { TRAMOS, esEso, type Tramo } from './tramos';
import { CONSIGNAS } from './trenFrase';
import { RONDAS, TIEMPOS } from './tren';

export const ID_TREN = 'tren';

/** Los tramos con banco (hoy, los cinco: docs/JUEGOS.md, «El tren de las frases»). */
export const TRAMOS_TREN: readonly Tramo[] = TRAMOS.map(x => x.id);

export const DEF_TREN: DefinicionAjustes = {
  juego: ID_TREN,
  tramos: TRAMOS_TREN,
  tituloFoco: 'Consigna',
  focos: Object.fromEntries(TRAMOS_TREN.map(t => [t, CONSIGNAS[t].map(c => ({ id: c.id, nombre: c.nombre, ejemplo: c.ejemplo }))])),
  duracion: {
    titulo: 'Rondas',
    opciones: RONDAS.map(n => ({ id: n, nombre: String(n) })),
    deTramo: () => 5,
  },
  propias: [
    {
      clave: 'tiempo', titulo: 'Tiempo para construir',
      opciones: TIEMPOS.map(ms => ({ id: ms, nombre: `${ms / 1000} s`, ejemplo: ms === 45_000 ? '🐇' : ms === 60_000 ? '🚂' : '🐢' })),
      deTramo: () => 60_000,
    },
    {
      clave: 'graciosa', titulo: 'Frase más divertida',
      opciones: [{ id: true, nombre: 'Sí@@juego', ejemplo: '😂 +1' }, { id: false, nombre: 'No@@juego', ejemplo: '🎫' }],
      deTramo: t => !esEso(t),
    },
    {
      clave: 'colores', titulo: 'Ayuda: colores por categoría',
      opciones: [{ id: false, nombre: 'No@@juego', ejemplo: '⬜⬜' }, { id: true, nombre: 'Sí@@juego', ejemplo: '🟦🟩' }],
      deTramo: () => false,
    },
    {
      clave: 'modo', titulo: 'Quién juega',
      opciones: [{ id: 'equipos', nombre: 'Dos equipos', ejemplo: '🔴🔷' }, { id: 'clase', nombre: 'Toda la clase', ejemplo: '🏫' }],
      deTramo: () => 'equipos',
    },
  ],
  idiomaVoz: 'es',
};

/* ── El récord de «Toda la clase»: los billetes por tramo, consigna y rondas, en el dispositivo (nada del alumnado) ── */
const CLAVE_RECORD = 'aulapro_tren_record';
export const claveRecordTren = (a: Pick<AjustesJuego, 'tramo' | 'foco' | 'duracion'>): string => `${a.tramo}|${a.foco}|${a.duracion}`;

export function leerRecordTren(clave: string): number {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    return typeof r[clave] === 'number' ? r[clave] as number : 0;
  } catch { return 0; }
}

/** Apunta los billetes si superan el récord; devuelve el récord de antes. */
export function apuntarRecordTren(clave: string, billetes: number): number {
  const antes = leerRecordTren(clave);
  if (billetes > antes) {
    try {
      const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, number>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...r, [clave]: billetes }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
