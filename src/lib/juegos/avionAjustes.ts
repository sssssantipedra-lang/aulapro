/**
 * Los ajustes de «El avión de las frases» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8, «Pantallas propias»), con el
 * esqueleto común (`lib/juegos/ajustes.ts`): tramo, qué se trabaja (o «Mezcla»), el recorrido (6, 8 o 10 frases, o 4,
 * 6 u 8 minutos), el viento, «Colores de función» y quién juega. Se recuerdan en `aulapro_avion`. Los cinco tramos
 * (ESO desde el 2-12-2026, tanda 3). También el récord de «Toda la clase», en el dispositivo
 * (`aulapro_avion_record`, por tramo y foco: frases hechas en 5 minutos), sin nada del alumnado.
 */
import type { DefinicionAjustes } from './ajustes';
import type { Tramo } from './tramos';

export const ID_AVION = 'avion';

/** Los tramos con banco: los cinco (ESO desde el 2-12-2026). */
export const TRAMOS_AVION: readonly Tramo[] = ['p12', 'p34', 'p56', 'e12', 'e34'];

/** Lo que se trabaja en cada tramo, con su ejemplo en inglés. Los nombres, en castellano para `t()`. */
export const FOCOS_AVION: Readonly<Partial<Record<Tramo, readonly { id: string; nombre: string; ejemplo: string }[]>>> = {
  p12: [
    { id: 'p12-numeros', nombre: 'Números', ejemplo: 'three apples' },
    { id: 'p12-como', nombre: '¿Cómo es?', ejemplo: 'a big elephant' },
    { id: 'p12-a-an', nombre: 'a / an', ejemplo: "It's an egg" },
    { id: 'p12-gustos', nombre: 'Me gusta', ejemplo: 'I like bananas' },
  ],
  p34: [
    { id: 'p34-have', nombre: 'have got', ejemplo: 'She has got a dog' },
    { id: 'p34-can', nombre: 'can', ejemplo: 'Can you swim?' },
    { id: 'p34-there', nombre: 'there is / there are', ejemplo: 'There are two cats' },
    { id: 'p34-ahora', nombre: 'Ahora mismo', ejemplo: 'He is playing' },
    { id: 'p34-lugar', nombre: '¿Dónde está?', ejemplo: 'under the bed' },
  ],
  p56: [
    { id: 'p56-rutinas', nombre: 'Rutinas', ejemplo: 'He always walks' },
    { id: 'p56-do', nombre: 'do / does', ejemplo: 'Does he play?' },
    { id: 'p56-pasado', nombre: 'El pasado', ejemplo: 'We went' },
    { id: 'p56-did', nombre: 'did, was y were', ejemplo: 'Did they visit?' },
    { id: 'p56-comparar', nombre: 'Comparar', ejemplo: 'bigger than' },
  ],
  e12: [
    { id: 'e12-pasado', nombre: 'Pasado: preguntas y negaciones', ejemplo: 'Did you watch…?' },
    { id: 'e12-continuo', nombre: 'Pasado continuo', ejemplo: 'He was reading when…' },
    { id: 'e12-futuro', nombre: 'going to y will', ejemplo: 'We are going to visit' },
    { id: 'e12-modales', nombre: 'should, must y have to', ejemplo: 'You should wear' },
    { id: 'e12-cantidad', nombre: 'much, many y How often', ejemplo: 'How often do you…?' },
    { id: 'e12-describir', nombre: 'Superlativos y adjetivos', ejemplo: 'a lovely little hotel' },
  ],
  e34: [
    { id: 'e34-perfecto', nombre: 'Presente perfecto', ejemplo: 'for five years' },
    { id: 'e34-pasiva', nombre: 'La pasiva', ejemplo: 'It was built in 1890' },
    { id: 'e34-condicional', nombre: 'Condicionales', ejemplo: 'If it rains, we will…' },
    { id: 'e34-relativos', nombre: 'Relativos', ejemplo: 'the woman who lives…' },
    { id: 'e34-indirecto', nombre: 'Estilo indirecto', ejemplo: 'She said that…' },
    { id: 'e34-phrasal', nombre: 'Phrasal verbs', ejemplo: 'Turn it off' },
    { id: 'e34-costumbre', nombre: 'used to y be used to', ejemplo: 'I used to play' },
  ],
};

/** El recorrido: hasta 59, frases; desde 60, segundos (4, 6 u 8 minutos). */
export const esTiempo = (duracion: number): boolean => duracion >= 60;
export const recorridoDe = (duracion: number): { recorrido: number; minutos: number } =>
  (esTiempo(duracion) ? { recorrido: 0, minutos: duracion / 60 } : { recorrido: duracion, minutos: 0 });

export const DEF_AVION: DefinicionAjustes = {
  juego: ID_AVION,
  tramos: TRAMOS_AVION,
  focos: FOCOS_AVION,
  langFocos: undefined,
  duracion: {
    titulo: 'Recorrido',
    opciones: [
      { id: 6, nombre: '6 frases' }, { id: 8, nombre: '8 frases' }, { id: 10, nombre: '10 frases' },
      { id: 240, nombre: '4 min' }, { id: 360, nombre: '6 min' }, { id: 480, nombre: '8 min' },
    ],
    deTramo: () => 8,
  },
  propias: [
    {
      clave: 'viento', titulo: 'Viento',
      opciones: [{ id: 'suave', nombre: 'Suave', ejemplo: '🍃' }, { id: 'normal', nombre: 'Normal', ejemplo: '💨' }, { id: 'fuerte', nombre: 'Fuerte', ejemplo: '🌪' }],
      deTramo: t => (t === 'p12' ? 'suave' : 'normal'),
    },
    {
      clave: 'colores', titulo: 'Colores de función',
      opciones: [{ id: true, nombre: 'Sí' }, { id: false, nombre: 'No' }],
      deTramo: t => !t.startsWith('e'),
    },
    { clave: 'modo', titulo: 'Quién juega', opciones: [{ id: 'equipos', nombre: 'Dos equipos' }, { id: 'clase', nombre: 'Toda la clase' }] },
  ],
  idiomaVoz: 'en',
};

/* ── El récord de «Toda la clase» ── */

const CLAVE_RECORD = 'aulapro_avion_record';
function leerRecords(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as unknown;
    return v && typeof v === 'object' ? v as Record<string, number> : {};
  } catch { return {}; }
}

/** Apunta las frases de una partida de toda la clase; devuelve el récord que había antes. */
export function apuntarRecordAvion(tramo: Tramo, foco: string, frases: number): number {
  const clave = `${tramo}|${foco}`;
  const r = leerRecords();
  const antes = typeof r[clave] === 'number' ? r[clave] : 0;
  if (frases > antes) {
    try { localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...r, [clave]: frases })); } catch { /* sin almacenamiento */ }
  }
  return antes;
}
