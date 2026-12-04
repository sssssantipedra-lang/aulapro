/**
 * Los ajustes de «El ahorcado» (rehecho el 4-12-2026: un solo jugador, la horca de líneas y dos modos), con la pieza
 * común de `lib/juegos/ajustes.ts`. Lo que se elige, en este orden: el **modo** (en dos tarjetas: «Escribe la
 * palabra» y «Adivina por la definición»), la **lengua de las palabras** (castellano, valenciano o inglés) y, solo en
 * el modo de la definición, el **nivel**, **qué se trabaja** y las **palabras por partida** (5, 7 o 10); después, los
 * **fallos permitidos** (6, 8 o 10; 10 en 1.º y 2.º, 8 en el resto), la **letra** (MAYÚSCULAS o minúsculas) y las
 * casillas comunes «Letra para dislexia» y «Leer en voz alta» (lee la definición, nunca la palabra antes de acabarla).
 * Se guardan en `aulapro_ahorcado`. Nada del alumnado: son preferencias del dispositivo.
 *
 * - **La lengua de partida** es la del área desde la que se abre (Lengua castellana, Valenciano o Inglés); desde
 *   «Todas» o la pizarra, la recordada o la de la app (castellano, valenciano con la app en catalán, inglés con la app
 *   en inglés). En el modo de la escrita, la lengua solo decide el teclado.
 * - **La pantalla de la partida**: en castellano y en valenciano, en la lengua de las palabras (`idiomaDeLaPartida`,
 *   como «Puzlabras»); en inglés, en el idioma de la app (como «Monstruos glotones»).
 */
import type { Lang } from '../../i18n/core';
import type { DefinicionAjustes, AjustesJuego } from './ajustes';
import { FALLOS_PERMITIDOS, ID_AHORCADO, esModoAhorcado, type ModoAhorcado } from './ahorcado';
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

/** Las claves de lo propio del juego en `propias`. */
export const CLAVE_MODO_AHORCADO = 'modo';
export const CLAVE_LENGUA_AHORCADO = 'lengua';
export const CLAVE_FALLOS_AHORCADO = 'fallos';
export const CLAVE_LETRA_AHORCADO = 'letra';

/** El modo de partida: «Escribe la palabra», el primero que nombró el dueño. */
export const MODO_DE_PARTIDA: ModoAhorcado = 'escrita';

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

/** El modo elegido en los ajustes (lo guardado que no es un modo, el de partida). */
export function modoDeAjustesAhorcado(a: Pick<AjustesJuego, 'propias'>): ModoAhorcado {
  const v = a.propias[CLAVE_MODO_AHORCADO];
  return esModoAhorcado(v) ? v : MODO_DE_PARTIDA;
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

/** Las palabras por partida de partida (modo de la definición): 5 en 1.º y 2.º, 7 en el resto. */
export const palabrasDePartida = (t: Tramo): number => (t === 'p12' ? 5 : 7);
/** Los fallos permitidos de partida: 10 en 1.º y 2.º, 8 en el resto. */
export const fallosDePartida = (t: Tramo): number => (t === 'p12' ? 10 : 8);

/**
 * Los ajustes propios que solo cuentan en el modo de la definición: el nivel, qué se trabaja y las palabras por
 * partida (`DefinicionAjustes.tramos`, `focos` y `duracion`). En el modo de la escrita la pantalla no los enseña.
 */
export const SOLO_EN_DEFINICION = ['tramo', 'foco', 'duracion'] as const;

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
        clave: CLAVE_MODO_AHORCADO, titulo: 'Cómo se juega', tarjetas: true,
        opciones: [
          { id: 'escrita', nombre: 'Escribe la palabra', linea: 'Alguien escribe la palabra secreta, sin que se vea, y el resto la adivina.' },
          { id: 'definicion', nombre: 'Adivina por la definición', linea: 'Sale la definición, o un dibujo en 1.º y 2.º, y hay que adivinar la palabra.' },
        ],
        dePartida: MODO_DE_PARTIDA,
      },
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
        clave: CLAVE_FALLOS_AHORCADO, titulo: 'Fallos permitidos',
        opciones: FALLOS_PERMITIDOS.map(n => ({ id: n, nombre: `${n} fallos` })),
        deTramo: fallosDePartida,
      },
      {
        clave: CLAVE_LETRA_AHORCADO, titulo: 'Letra',
        opciones: [{ id: 'mayusculas', nombre: 'MAYÚSCULAS' }, { id: 'minusculas', nombre: 'minúsculas' }],
        dePartida: 'mayusculas',
      },
    ],
    // En castellano y valenciano los focos son contenido de esa lengua; en inglés, se traducen al idioma de la app
    ...(lengua === 'en' ? {} : { langFocos: langDe(lengua) }),
    idiomaVoz: hayVoz ? lengua : null,
  };
}

/** Lo que la partida necesita, leído de lo elegido (`nuevaPartidaAhorcado` recibe además las palabras y la semilla). */
export interface OpcionesElegidasAhorcado {
  modo: ModoAhorcado;
  lengua: LenguaAhorcado;
  tramo: Tramo;
  foco: string;
  palabras: number;
  fallosPermitidos: number;
  minusculas: boolean;
}

export function opcionesDeAjustes(a: AjustesJuego, dePartida: LenguaAhorcado): OpcionesElegidasAhorcado {
  const f = a.propias[CLAVE_FALLOS_AHORCADO];
  return {
    modo: modoDeAjustesAhorcado(a),
    lengua: lenguaDeAjustesAhorcado(a, dePartida),
    tramo: a.tramo,
    foco: a.foco,
    palabras: a.duracion || palabrasDePartida(a.tramo),
    fallosPermitidos: typeof f === 'number' && (FALLOS_PERMITIDOS as readonly number[]).includes(f) ? f : fallosDePartida(a.tramo),
    minusculas: a.propias[CLAVE_LETRA_AHORCADO] === 'minusculas',
  };
}
