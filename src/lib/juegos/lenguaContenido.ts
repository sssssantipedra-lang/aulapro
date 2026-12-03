/**
 * La lengua del contenido de un juego (1-12-2026, petición del dueño: «Ciencias que se pueda poner en valencià
 * también»): el ajuste «Lengua de las tarjetas», castellano o valenciano, para los juegos cuyo contenido no es de una
 * lengua concreta (los de Ciencias: «¡Al cajón!» y, cuando se haga, «Efecto dominó»).
 *
 * - **De partida**, valenciano si la app está en catalán y castellano si no; se recuerda con los demás ajustes del
 *   juego (`propias.lengua` en `aulapro_<juego>`) y, como no depende del tramo, se conserva al cambiar de tramo.
 *   Pendiente de decisión del dueño: con la app en catalán, el profesorado de Cataluña también recibe de partida las
 *   tarjetas en valenciano (no hay «Català» aparte).
 * - **Si el contenido no está en valenciano** (una colección sin terminar), se juega en castellano: `lenguaPosible`,
 *   que da la lengua efectiva (la de la voz, la de los nombres de los ajustes y la de la partida).
 * - **La pantalla de la partida va en la lengua de las tarjetas** (`idiomaDeLaPartida`): lo que ve el alumnado no
 *   mezcla lenguas. Con las tarjetas en valenciano, carteles, marcador, repaso y final salen con la traducción
 *   catalana de la app (con las formas valencianas de los juegos); con las tarjetas en castellano y la app en catalán,
 *   en castellano. Con la app en inglés y las tarjetas en castellano, como antes, en inglés. Los ajustes, antes de
 *   empezar, siguen en el idioma de la app.
 * - El contenido en valenciano lleva `lang="ca-ES-valencia"` y, en voz alta, la voz catalana (`voz.ts`); sin voz, el
 *   juego funciona igual.
 * Nada del alumnado: es una preferencia del dispositivo.
 */
import type { Lang } from '../../i18n/core';
import type { AjustesJuego, OpcionPropia } from './ajustes';
import type { Tramo } from './tramos';
import { LANG_CONTENIDO } from './voz';

export type LenguaContenido = 'es' | 'va';

export const LENGUAS_CONTENIDO: readonly LenguaContenido[] = ['es', 'va'];

/** La clave del ajuste en `propias`. */
export const CLAVE_LENGUA = 'lengua';

export const esLenguaContenido = (v: unknown): v is LenguaContenido => v === 'es' || v === 'va';

/** La de partida: valenciano con la app en catalán; castellano con la app en castellano o en inglés. */
export const lenguaDePartida = (idiomaApp: string | null | undefined): LenguaContenido => (idiomaApp === 'ca' ? 'va' : 'es');

/** El atributo `lang` del contenido: `es-ES` o `ca-ES-valencia`. */
export const langDe = (l: LenguaContenido): string => LANG_CONTENIDO[l];

/**
 * El ajuste «Lengua de las tarjetas» para la `DefinicionAjustes` de un juego, con el ejemplo de cada lengua (la misma
 * palabra: «Ballena» y «Balena»). `soloEn`: los tramos que tienen el contenido en valenciano (en los demás no sale y
 * se juega en castellano).
 */
export function opcionLengua(o: {
  dePartida: LenguaContenido; ejemplos: Readonly<Record<LenguaContenido, string>>; soloEn?: readonly Tramo[];
}): OpcionPropia {
  return {
    clave: CLAVE_LENGUA,
    titulo: 'Lengua de las tarjetas',
    opciones: [
      { id: 'es', nombre: 'Castellano', ejemplo: o.ejemplos.es },
      { id: 'va', nombre: 'Valenciano', ejemplo: o.ejemplos.va },
    ],
    dePartida: o.dePartida,
    ...(o.soloEn ? { soloEn: o.soloEn } : {}),
  };
}

/** La lengua elegida en los ajustes (lo guardado que no es una lengua, la de partida). */
export function lenguaDeAjustes(a: Pick<AjustesJuego, 'propias'>, dePartida: LenguaContenido): LenguaContenido {
  const v = a.propias[CLAVE_LENGUA];
  return esLenguaContenido(v) ? v : dePartida;
}

/** La lengua en que se juega de verdad: la pedida si el contenido la tiene entera; si no, castellano. */
export const lenguaPosible = (pedida: LenguaContenido, tiene: (l: LenguaContenido) => boolean): LenguaContenido =>
  (pedida === 'es' || tiene(pedida) ? pedida : 'es');

/**
 * El idioma de la interfaz durante la partida: el de las tarjetas (en valenciano, el catalán de la app, `ca`), salvo
 * con la app en inglés y las tarjetas en castellano, que se queda en inglés.
 */
export function idiomaDeLaPartida(lengua: LenguaContenido, idiomaApp: Lang): Lang {
  if (lengua === 'va') return 'ca';
  return idiomaApp === 'en' ? 'en' : 'es';
}
