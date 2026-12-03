/**
 * Los ajustes de «¡Al cajón!» (docs/JUEGOS_DISENO.md, apartado 9, «Pantallas propias»), con la pieza común de
 * `lib/juegos/ajustes.ts`: tramo, **colección** (o «Al azar»), lo que dura cada ronda, la velocidad (multiplica los
 * tiempos por 1,4, 1 o 0,8), el **Desafío** (de partida, sí desde 3.º; en 1.º y 2.º no existe) y, desde el 1-12-2026,
 * la **lengua de las tarjetas** (castellano o valenciano, `lenguaContenido.ts`). Se guardan en `aulapro_cajon`. Un
 * tramo sin colecciones sale como «Próximamente en este tramo».
 */
import { MEZCLA, type AjustesJuego, type DefinicionAjustes } from './ajustes';
import { DURACIONES, duracionDeTramo } from './cajon';
import { COLECCIONES, coleccionEn, coleccionPorId, teValencia, tieneLengua, type ColeccionBanco } from './bancos/ciencias';
import { langDe, lenguaPosible, opcionLengua, type LenguaContenido } from './lenguaContenido';
import { TRAMOS, type Tramo } from './tramos';

export const ID_CAJON = 'cajon';

/** «Qué come» → «qué come» (sin tocar «°C» ni las siglas). */
const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Los tramos con banco (hoy, los cinco; docs/JUEGOS.md). */
const TRAMOS_CON_BANCO: readonly Tramo[] = TRAMOS.map(x => x.id).filter(t => COLECCIONES[t].length > 0);

/** Los tramos con todas sus colecciones en valenciano: en ellos se ofrece la lengua de las tarjetas. */
const TRAMOS_CON_VALENCIA: readonly Tramo[] = TRAMOS_CON_BANCO.filter(t => COLECCIONES[t].every(teValencia));

/**
 * La lengua en que se juega de verdad en un tramo: la elegida si todas sus colecciones la tienen; si no, castellano
 * (`lenguaPosible`). Es la de la voz y la de los nombres de los ajustes; la partida la vuelve a mirar por colección
 * (`coleccionEn`).
 */
export const lenguaDeTramo = (tramo: Tramo, elegida: LenguaContenido): LenguaContenido =>
  lenguaPosible(elegida, l => COLECCIONES[tramo].length > 0 && COLECCIONES[tramo].every(c => tieneLengua(c, l)));

/** El nombre de una colección en los ajustes, en la lengua de las tarjetas: con sus criterios si su nombre no los dice. */
function nombreEnAjustes(c: ColeccionBanco, lengua: LenguaContenido): string {
  const x = coleccionEn(c, lengua);
  return x.criterios.length > 1 && !x.nombre.includes(':')
    ? `${x.nombre}: ${x.criterios.map(cr => minuscula(cr.nombre.replace(/^¿|\?$/g, ''))).join(' · ')}`
    : x.nombre;
}

/**
 * Los ajustes del juego: tramo, colección (o «Al azar»), duración de cada ronda, la lengua de las tarjetas, velocidad,
 * quién juega y el Desafío. Una colección con dos criterios dice los dos («Animales: qué come · cómo nace»), salvo si
 * su nombre ya los dice («Materiales: la corriente y el imán»); con uno, solo su nombre. Los nombres de las colecciones
 * van en la lengua de las tarjetas (`lengua`, la efectiva del tramo: `lenguaDeTramo`); `dePartida` es la lengua
 * cuando no hay nada guardado (la de la app).
 */
export function defCajon({ lengua = 'es', dePartida = 'es' }: { lengua?: LenguaContenido; dePartida?: LenguaContenido } = {}): DefinicionAjustes {
  return {
    juego: ID_CAJON,
    tramos: TRAMOS_CON_BANCO,
    tituloFoco: 'Colección',
    nombreMezcla: { nombre: 'Al azar', ejemplo: '🎲' },
    focos: Object.fromEntries(TRAMOS_CON_BANCO.map(t => [t, COLECCIONES[t].map(c => ({ id: c.id, nombre: nombreEnAjustes(c, lengua), ejemplo: c.ejemplo }))])),
    duracion: {
      titulo: 'Cada ronda',
      opciones: DURACIONES.map(s => ({ id: s, nombre: `${s} s` })),
      deTramo: duracionDeTramo,
    },
    propias: [
      opcionLengua({ dePartida, ejemplos: { es: 'Ballena', va: 'Balena' }, soloEn: TRAMOS_CON_VALENCIA }),
      {
        clave: 'velocidad', titulo: 'Velocidad',
        opciones: [{ id: 'lenta', nombre: 'Lenta', ejemplo: '🐢' }, { id: 'normal', nombre: 'Normal@@cajon', ejemplo: '🚶' }, { id: 'rapida', nombre: 'Rápida', ejemplo: '🐇' }],
        deTramo: () => 'normal',
      },
      {
        clave: 'modo', titulo: 'Quién juega',
        opciones: [{ id: 'equipos', nombre: 'Dos equipos', ejemplo: '🔴🔷' }, { id: 'clase', nombre: 'Toda la clase', ejemplo: '🏫' }],
        deTramo: () => 'equipos',
      },
      {
        clave: 'desafio', titulo: 'Desafío al otro equipo',
        opciones: [{ id: true, nombre: 'Sí@@juego' }, { id: false, nombre: 'No@@juego' }],
        deTramo: () => true,
        soloEn: ['p34', 'p56', 'e12', 'e34'],
      },
    ],
    // Los nombres de las colecciones son contenido: van en su lengua, sin traducir
    langFocos: langDe(lengua),
    // «Leer en voz alta» con la voz de la lengua de las tarjetas
    idiomaVoz: lengua,
  };
}

/** Los ajustes con las tarjetas en castellano (lo de antes del 1-12-2026, y lo que usan las pruebas). */
export const DEF_CAJON: DefinicionAjustes = defCajon();

/**
 * La colección de una partida nueva: la elegida en los ajustes o, con «Al azar», una del tramo (`azar`, de 0 a 1). En
 * la «Revancha con las difíciles» (`revancha`, «col|ej|crit»), la colección de esas difíciles si es del tramo, aunque
 * los ajustes digan «Al azar»: sortear otra dejaría la revancha sin ninguna de ellas.
 */
export function coleccionDePartida(ajustes: Pick<AjustesJuego, 'tramo' | 'foco'>, azar: number, revancha: readonly string[] = []): ColeccionBanco {
  // La colección del banco (en castellano, con su `va`): la lengua la pone quien la juega, con `coleccionEn`
  const lista = COLECCIONES[ajustes.tramo];
  const deRevancha = revancha.map(k => coleccionPorId(k.split('|')[0])).find(c => c && c.tramo === ajustes.tramo);
  if (deRevancha) return deRevancha;
  if (ajustes.foco === MEZCLA) return lista[Math.min(lista.length - 1, Math.floor(azar * lista.length))];
  const elegida = coleccionPorId(ajustes.foco);
  return elegida && elegida.tramo === ajustes.tramo ? elegida : lista[0];
}

/* ── El récord de «Toda la clase»: los puntos de cada colección, en el dispositivo (nada del alumnado) ── */
const CLAVE_RECORD = 'aulapro_cajon_record';

export function leerRecordCajon(coleccion: string): number {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    return typeof r[coleccion] === 'number' ? r[coleccion] as number : 0;
  } catch { return 0; }
}

/** Apunta los puntos si superan el récord; devuelve el récord de antes. */
export function apuntarRecordCajon(coleccion: string, puntos: number): number {
  const antes = leerRecordCajon(coleccion);
  if (puntos > antes) {
    try {
      const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, number>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...r, [coleccion]: puntos }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
