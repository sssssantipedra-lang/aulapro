/**
 * Los ajustes de «El ahorcado» (docs/JUEGOS_DISENO.md, apartado 16.1), con la pieza común de `lib/juegos/ajustes.ts`,
 * en este orden: tramo, **lengua de las palabras** (castellano, valenciano o inglés), qué se trabaja (los focos del
 * tramo), **palabras por partida** (la duración: 5, 7 o 10), **quién juega** (en dos tarjetas: «En parejas» e
 * «Individual»), **globos** (5, 6 u 8), en 1.º y 2.º la **letra**, y las casillas comunes «Letra para dislexia» y
 * «Leer en voz alta» (lee la pista, nunca la palabra antes de acabarla). Se guardan en `aulapro_ahorcado`.
 *
 * - **La lengua de partida** es la del área desde la que se abre (Lengua castellana, Valenciano o Inglés); desde
 *   «Todas» o la pizarra, la recordada o la de la app (castellano, valenciano con la app en catalán, inglés con la app
 *   en inglés). Un tramo sin banco en esa lengua sale como «Próximamente en este tramo»: en un juego de lengua no se
 *   juega en otra.
 * - **La pantalla de la partida**: en castellano y en valenciano, en la lengua de las palabras (`idiomaDeLaPartida`,
 *   como «Puzlabras»); en inglés, en el idioma de la app, con el contenido en inglés (como «Monstruos glotones»).
 * - **El récord de «Individual»** (`aulapro_ahorcado_record`): los puntos y las palabras resueltas, por lengua, tramo,
 *   foco, globos y palabras. Nada del alumnado: son preferencias y marcas del dispositivo.
 */
import type { Lang } from '../../i18n/core';
import type { DefinicionAjustes, AjustesJuego } from './ajustes';
import { ID_AHORCADO } from './ahorcado';
import type { AreaJuego } from './catalogo';
import { idiomaDeLaPartida, langDe } from './lenguaContenido';
import type { Tramo } from './tramos';
import { TRAMOS } from './tramos';
import { FOCOS_AHORCADO, esLenguaAhorcado, type LenguaAhorcado } from './bancos/ahorcado/tipos';

const TODOS: readonly Tramo[] = TRAMOS.map(x => x.id);

/**
 * Los tramos con banco en cada lengua (los cinco en las tres, decisión del dueño). Tiene que coincidir con `tramosEn`
 * del catálogo, y un banco por debajo de `MINIMO_BANCO` saca su tramo de aquí (lo vigila `ahorcado.banco.test.ts`).
 */
export const TRAMOS_AHORCADO: Readonly<Record<LenguaAhorcado, readonly Tramo[]>> = { es: TODOS, va: TODOS, en: TODOS };

/** La clave de la lengua en `propias`. */
export const CLAVE_LENGUA_AHORCADO = 'lengua';

/** La lengua de las palabras de un área: Lengua castellana, Valenciano o Inglés; otra, `null`. */
export function lenguaDeArea(area: AreaJuego | string | null | undefined): LenguaAhorcado | null {
  return area === 'castellano' ? 'es' : area === 'valenciano' ? 'va' : area === 'ingles' ? 'en' : null;
}

/** La lengua de partida por el idioma de la app: castellano, valenciano con la app en catalán, inglés con la app en inglés. */
export const lenguaAppAhorcado = (idiomaApp: Lang | string | null | undefined): LenguaAhorcado =>
  (idiomaApp === 'ca' ? 'va' : idiomaApp === 'en' ? 'en' : 'es');

/**
 * La lengua con que se abren los ajustes: la del área desde la que se abre; si no (desde «Todas» o la pizarra), la
 * recordada; si no, la de la app.
 */
export function lenguaInicialAhorcado(o: { area?: AreaJuego | string | null; guardada?: unknown; idiomaApp: Lang | string }): LenguaAhorcado {
  return lenguaDeArea(o.area) ?? (esLenguaAhorcado(o.guardada) ? o.guardada : lenguaAppAhorcado(o.idiomaApp));
}

/** La lengua elegida en los ajustes (lo guardado que no es una lengua, la de partida). */
export function lenguaDeAjustesAhorcado(a: Pick<AjustesJuego, 'propias'>, dePartida: LenguaAhorcado): LenguaAhorcado {
  const v = a.propias[CLAVE_LENGUA_AHORCADO];
  return esLenguaAhorcado(v) ? v : dePartida;
}

/**
 * El idioma de la interfaz durante la partida: en castellano y valenciano, el de las palabras (en valenciano, el
 * catalán de la app; en castellano con la app en inglés, inglés); en inglés, el de la app.
 */
export function idiomaPartidaAhorcado(lengua: LenguaAhorcado, idiomaApp: Lang): Lang {
  return lengua === 'en' ? idiomaApp : idiomaDeLaPartida(lengua, idiomaApp);
}

/** El atributo `lang` del contenido: `es-ES`, `ca-ES-valencia` o `en-GB`. */
export const langAhorcado = (l: LenguaAhorcado): string => (l === 'en' ? 'en-GB' : langDe(l));

/** El tramo tiene banco en esa lengua. */
export const hayTramoAhorcado = (l: LenguaAhorcado, t: Tramo): boolean => TRAMOS_AHORCADO[l].includes(t);

/** Las palabras por partida de partida: 5 en 1.º y 2.º, 7 en el resto. */
export const palabrasDePartida = (t: Tramo): number => (t === 'p12' ? 5 : 7);
/** Los globos de partida: 8 en 1.º y 2.º, 6 en el resto. */
export const globosDePartida = (t: Tramo): number => (t === 'p12' ? 8 : 6);

export function defAhorcado({ lengua = 'es', dePartida = 'es', hayVoz = false }: {
  lengua?: LenguaAhorcado; dePartida?: LenguaAhorcado; hayVoz?: boolean;
} = {}): DefinicionAjustes {
  return {
    juego: ID_AHORCADO,
    tramos: TRAMOS_AHORCADO[lengua],
    focos: FOCOS_AHORCADO[lengua],
    duracion: {
      titulo: 'Palabras por partida',
      opciones: [5, 7, 10].map(n => ({ id: n, nombre: `${n} palabras` })),
      deTramo: palabrasDePartida,
    },
    propias: [
      {
        clave: CLAVE_LENGUA_AHORCADO, titulo: 'Lengua de las palabras',
        opciones: [
          { id: 'es', nombre: 'Castellano', ejemplo: 'MARIPOSA' },
          { id: 'va', nombre: 'Valenciano', ejemplo: 'PAPALLONA' },
          { id: 'en', nombre: 'Inglés', ejemplo: 'BUTTERFLY' },
        ],
        dePartida,
      },
      {
        clave: 'modo', titulo: 'Quién juega', tarjetas: true,
        opciones: [
          { id: 'equipos', nombre: 'En parejas@@ahorcado', linea: 'Dos equipos, o dos alumnos, uno contra otro, con la pantalla partida.' },
          { id: 'clase', nombre: 'Individual@@ahorcado', linea: 'Un solo panel contra el récord: juega un alumno o toda la clase a la vez, con un portavoz. Se puede escribir con el teclado del ordenador.' },
        ],
        dePartida: 'equipos',
      },
      {
        clave: 'globos', titulo: 'Globos',
        opciones: [5, 6, 8].map(n => ({ id: n, nombre: `${n} globos`, ejemplo: '🎈' })),
        deTramo: globosDePartida,
      },
      {
        clave: 'letra', titulo: 'Letra',
        opciones: [{ id: 'mayusculas', nombre: 'MAYÚSCULAS' }, { id: 'minusculas', nombre: 'minúsculas' }],
        deTramo: () => 'mayusculas',
        soloEn: ['p12'],
      },
    ],
    // En castellano y valenciano los focos son contenido de esa lengua; en inglés, se traducen al idioma de la app
    ...(lengua === 'en' ? {} : { langFocos: langDe(lengua) }),
    idiomaVoz: hayVoz ? lengua : null,
  };
}

/** Los ajustes que la partida necesita, leídos de lo elegido. */
export function opcionesDeAjustes(a: AjustesJuego, dePartida: LenguaAhorcado): {
  lengua: LenguaAhorcado; solo: boolean; globos: number; palabras: number; minusculas: boolean;
} {
  const g = a.propias.globos;
  return {
    lengua: lenguaDeAjustesAhorcado(a, dePartida),
    solo: a.propias.modo === 'clase',
    globos: typeof g === 'number' ? g : globosDePartida(a.tramo),
    palabras: a.duracion || palabrasDePartida(a.tramo),
    minusculas: a.tramo === 'p12' && a.propias.letra === 'minusculas',
  };
}

/* ── El récord de «Individual»: puntos y palabras resueltas, por lengua, tramo, foco, globos y palabras ── */
const CLAVE_RECORD = 'aulapro_ahorcado_record';

export interface RecordAhorcado { puntos: number; resueltas: number }

export const claveRecordAhorcado = (lengua: LenguaAhorcado, tramo: Tramo, foco: string, globos: number, palabras: number): string =>
  `${lengua}|${tramo}|${foco}|${globos}|${palabras}`;

export function leerRecordAhorcado(clave: string): RecordAhorcado | null {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    const v = r[clave] as Partial<RecordAhorcado> | undefined;
    return v && typeof v.puntos === 'number' && typeof v.resueltas === 'number' ? { puntos: v.puntos, resueltas: v.resueltas } : null;
  } catch { return null; }
}

/** Si el resultado es mejor: más puntos o los mismos con más palabras resueltas. */
export const mejorQueAhorcado = (a: RecordAhorcado, b: RecordAhorcado | null): boolean =>
  !b || a.puntos > b.puntos || (a.puntos === b.puntos && a.resueltas > b.resueltas);

/** Apunta el resultado si mejora el récord; devuelve el récord de antes. */
export function apuntarRecordAhorcado(clave: string, r: RecordAhorcado): RecordAhorcado | null {
  const antes = leerRecordAhorcado(clave);
  if (mejorQueAhorcado(r, antes)) {
    try {
      const todo = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, RecordAhorcado>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...todo, [clave]: r }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
