/**
 * Lo que la pantalla de «El ahorcado» calcula sin pintar (components/juegos/ElAhorcado.tsx, AhorcadoPanel.tsx y
 * AhorcadoPiezas.tsx): los huecos de imagen, si la pista lleva dibujo, lo que lee la voz, el estado del personaje en el
 * cielo, dónde aterriza, cómo se escribe cada letra y las sílabas de la tarjeta «La palabra». Va aparte de los
 * componentes para que el refresco en caliente de Vite siga funcionando con ellos.
 */
import { CAIDA, terminada, type EquipoAhorcado, type Evento, type IndiceEquipo, type PartidaAhorcado } from './ahorcado';
import { CATEGORIAS, type EntradaAhorcado, type LenguaAhorcado } from './bancos/ahorcado/tipos';
import { silabear } from './silabas';
import { silabesVa } from './silabesVa';
import { esEso } from './tramos';

/** Un hueco de imagen del juego (`public/juegos/ahorcado/`, docs/JUEGOS.md). */
export const HUECO_AHORCADO = (nombre: string): string => `juegos/ahorcado/${nombre}.webp`;

/** Si la pista lleva el dibujo: en 1.º y 2.º siempre; en inglés de Primaria, también si lo tiene. */
export const conDibujo = (it: EntradaAhorcado): boolean =>
  !!it.dibujo && (it.tramo === 'p12' || (it.lengua === 'en' && !esEso(it.tramo)));

/** Lo que lee la voz de la pista (nunca la palabra): la definición o, sin ella, la categoría. */
export const textoDePista = (it: EntradaAhorcado): string => it.definicion ?? CATEGORIAS[it.categoria][it.lengua];

/** Las poses que usa el juego (las mismas de `PosePersonaje`, components/juegos/Personaje.tsx). */
export type PoseAhorcado = 'quieto' | 'celebra' | 'triste';

/** El estado del personaje en el cielo y su pose, de lo que le pasa a su palabra. */
export function figuraDe(p: PartidaAhorcado, e: EquipoAhorcado): { estado: 'cuelga' | 'cae' | 'abajo' | 'sube'; pose: PoseAhorcado } {
  if (e.estado === 'resuelta') return { estado: 'sube', pose: 'celebra' };
  if (e.estado === 'aterriza') return p.ahora - e.desde < CAIDA ? { estado: 'cae', pose: 'quieto' } : { estado: 'abajo', pose: 'triste' };
  if (e.globos <= 0) return { estado: 'abajo', pose: 'triste' };
  return { estado: 'cuelga', pose: !terminada(e.estado) && p.ahora < e.bloqueoHasta ? 'triste' : 'quieto' };
}

/**
 * Lo último que le ha pasado a un equipo, para el aviso del lector de pantalla: un evento suyo o una palabra nueva de
 * los dos (`nueva` o `desempate`). Sin el desempate, el aviso cogía lo último de la palabra anterior («¡resuelta! Era
 * …») y lo decía con la palabra de desempate, que se leía en voz alta antes de tocar una letra.
 */
export const ultimoEventoDe = (p: PartidaAhorcado, i: IndiceEquipo): Evento | undefined =>
  [...p.eventos].reverse().find(ev => ev.equipo === i || (ev.equipo === null && (ev.tipo === 'nueva' || ev.tipo === 'desempate')));

/** Dónde aterriza: el charco o el montón de hojas (sale por el id de la palabra, siempre el mismo para la misma). */
export const sueloDe = (id: string): 'charco' | 'hojas' => ([...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 2 === 0 ? 'charco' : 'hojas');

/** Un carácter en mayúscula o minúscula (la ß no sale: no hay ninguna en los bancos). */
export const enLetra = (c: string, minusculas: boolean): string => (minusculas ? c.toLocaleLowerCase('es') : c.toLocaleUpperCase('es'));

/**
 * Las palabras castellanas de los bancos que `silabear` parte mal: la h intercalada no impide el diptongo (Ortografía
 * de la lengua española de 2010 y DPD), así que es «ahu-ma-do» y «prohi-bir», no «a-hu-ma-do» (`silabear`, que es de
 * «Saltasílabas», trata la h como consonante). «prehistoria» queda «pre-his-to-ria»: con prefijo, se admite partir
 * por él. Una palabra nueva del banco con vocal, h y vocal cerrada (o al revés) sin tilde se mira y, si hace falta, va
 * aquí (una prueba lo vigila).
 */
export const SILABAS_H_INTERCALADA: Readonly<Record<string, readonly string[]>> = {
  ahumado: ['ahu', 'ma', 'do'],
  ahuyentar: ['ahu', 'yen', 'tar'],
  buhardilla: ['buhar', 'di', 'lla'],
  cohibir: ['cohi', 'bir'],
  prohibir: ['prohi', 'bir'],
};

/**
 * Las sílabas de la palabra para «La palabra» y el repaso: en castellano, `silabear` (salvo las de
 * `SILABAS_H_INTERCALADA`); en valenciano, `silabesVa` (la ela geminada se parte «col-le-gi»); en inglés no se enseñan
 * (las sílabas inglesas no se parten por escrito igual).
 */
export function silabasDe(palabra: string, lengua: LenguaAhorcado): string | null {
  if (lengua === 'en') return null;
  const parte = (x: string): readonly string[] =>
    (lengua === 'es' ? SILABAS_H_INTERCALADA[x.toLocaleLowerCase('es')] ?? silabear(x) : silabesVa(x));
  const trozos = palabra.split(/([\s-]+)/);
  return trozos.map(x => (/^[\s-]+$/.test(x) || !x ? x : parte(x).join('-'))).join('').toLocaleUpperCase('es');
}
