/**
 * Las reglas de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.7), en la lengua de las palabras: las elige el código
 * por la etiqueta de la gemela usada, por la falta o la sobra de piezas o por el orden, nunca una explicación por
 * palabra. Cada una tiene dos textos: el de la primera vez, **sin la solución** (la segunda vez la aplica el equipo), y
 * el de la segunda, con la forma buena. Como mucho 15 palabras, sin rayas largas. Las variables:
 *
 * - `{p}`: la palabra en piezas (QUE·SO); `{pal}`: la palabra entera; `{asi}`: lo montado (TO·GA·TO);
 * - `{otra}`: la palabra que sí existe; `{bien}` y `{mal}`: la pieza buena y la gemela puesta en su sitio;
 * - `{gbien}` y `{gmal}`: sus glosas (prefijos y sufijos); `{partes}`: las dos palabras de una compuesta (saca + puntas);
 * - `{n}`: cuántas piezas tiene.
 */
import type { IdRegla, LenguaPuzle } from '../../puzlePiezas';

export interface TextoRegla { uno: string; dos: string }

export const REGLAS: Readonly<Record<LenguaPuzle, Partial<Record<IdRegla, TextoRegla>>>> = {
  es: {
    existe: { uno: '{otra} existe, pero la pista es otra. Lee de izquierda a derecha.', dos: 'Es {pal}: {p}.' },
    orden: { uno: 'Así pone {asi}. Lee de izquierda a derecha.', dos: 'El orden es {p}.' },
    falta: { uno: 'Falta una pieza.', dos: '{p} tiene {n} piezas.' },
    sobra: { uno: 'Sobra una pieza.', dos: '{p} tiene {n} piezas.' },
    vocal: { uno: 'Mira bien la vocal de cada pieza.', dos: '{p}: va {bien}, no {mal}.' },
    inversa: { uno: 'En una sílaba inversa, la vocal va delante.', dos: '{p}: va {bien}, no {mal}.' },
    trabada: { uno: 'En una trabada, la l o la r va pegada a la consonante.', dos: '{p}: va {bien}, no {mal}.' },
    qu: { uno: 'Delante de e o i, el sonido de casa se escribe qu.', dos: '{p}: va {bien}, no {mal}.' },
    gu: { uno: 'Delante de e o i, para que suene como en gato, va gu.', dos: '{p}: va {bien}, no {mal}.' },
    'gu-dieresis': { uno: 'Para que suene la u entre g y e o i, lleva diéresis.', dos: '{p}: va {bien}, con diéresis.' },
    'm-pb': { uno: 'Delante de p y de b se escribe m.', dos: '{p}: va {bien}, no {mal}.' },
    h: { uno: 'Esta palabra empieza por h, aunque la h no suena.', dos: '{p}: va {bien}, con h.' },
    'rr-vocales': { uno: 'Entre vocales, el sonido fuerte se escribe rr.', dos: '{p}: va {bien}, con rr.' },
    'corte-rr-es': { uno: 'En castellano, la rr no se separa: va entera en una sílaba.', dos: '{p}: la rr, entera.' },
    diptongo: { uno: 'Dos vocales en diptongo van en la misma sílaba.', dos: '{p}: {bien} va junto.' },
    hiato: { uno: 'Estas dos vocales van en sílabas distintas.', dos: '{p}: las vocales, separadas.' },
    prefijo: { uno: '{mal}- significa «{gmal}». Mira bien la definición.', dos: '{pal}: {bien}- significa «{gbien}».' },
    sufijo: { uno: '-{mal} significa «{gmal}». Mira bien la definición.', dos: '{pal}: -{bien} significa «{gbien}».' },
    'im-pb': { uno: 'Delante de p y de b, el prefijo es im-; si no, in-.', dos: '{pal}: {bien}-.' },
    compuesta: { uno: 'Así pone {asi}. ¿Qué hace este objeto?', dos: '{pal}: {partes}.' },
  },
  va: {
    existe: { uno: '{otra} existix, però la pista és una altra. Llig d\'esquerra a dreta.', dos: 'És {pal}: {p}.' },
    orden: { uno: 'Posa {asi}. Llig d\'esquerra a dreta.', dos: 'L\'ordre és {p}.' },
    falta: { uno: 'Falta una peça.', dos: '{p} té {n} peces.' },
    sobra: { uno: 'Sobra una peça.', dos: '{p} té {n} peces.' },
    vocal: { uno: 'Mira bé la vocal de cada peça.', dos: '{p}: va {bien}, no {mal}.' },
    inversa: { uno: 'En una síl·laba inversa, la vocal va davant.', dos: '{p}: va {bien}, no {mal}.' },
    trabada: { uno: 'En una trabada, la l o la r va enganxada a la consonant.', dos: '{p}: va {bien}, no {mal}.' },
    qu: { uno: 'Davant de e o i, el so de casa s\'escriu qu.', dos: '{p}: va {bien}, no {mal}.' },
    qua: { uno: 'Quan la u sona i fa diftong amb la a, s\'escriu qua.', dos: '{p}: va {bien}, no {mal}.' },
    gu: { uno: 'Davant de e o i, perquè sone com en gat, va gu.', dos: '{p}: va {bien}, no {mal}.' },
    'gu-dieresis': { uno: 'Perquè sone la u entre g i e o i, porta dièresi.', dos: '{p}: va {bien}, amb dièresi.' },
    'm-pb': { uno: 'Davant de p i de b s\'escriu m.', dos: '{p}: va {bien}, no {mal}.' },
    'corte-rr-va': { uno: 'En valencià, la rr es parteix entre les dues síl·labes.', dos: '{p}: una r en cada síl·laba.' },
    'corte-ss': { uno: 'La ss es parteix entre les dues síl·labes.', dos: '{p}: una s en cada síl·laba.' },
    'corte-tx': { uno: 'La tx es parteix: la t va amb la síl·laba d\'abans.', dos: '{p}: la t, amb la síl·laba d\'abans.' },
    'corte-tg': { uno: 'La tg i la tj es parteixen: la t va amb la síl·laba d\'abans.', dos: '{p}: la t, amb la síl·laba d\'abans.' },
    ny: { uno: 'La ny no es parteix: és un sol so.', dos: '{p}: la ny, sencera.' },
    ll: { uno: 'La ll no es parteix: partida, seria una ela geminada.', dos: '{p}: la ll, sencera.' },
    diftong: { uno: 'Ai, ei, oi, ui, au, eu, iu i ou van en una síl·laba.', dos: '{p}: {bien} va junt.' },
    hiat: { uno: 'Aquestes vocals van en síl·labes diferents.', dos: '{p}: les vocals, separades.' },
    dieresi: { uno: 'La dièresi separa la vocal: va en una altra síl·laba.', dos: '{p}: la vocal amb dièresi, a part.' },
    ix: { uno: 'La i de ix va amb la vocal d\'abans.', dos: '{p}: {bien} va junt.' },
  },
};

/** Lo que se pone en los textos. */
export type VariablesRegla = Partial<Record<'p' | 'pal' | 'asi' | 'otra' | 'bien' | 'mal' | 'gbien' | 'gmal' | 'partes' | 'n', string>>;

/** El texto de una regla con sus variables, la primera vez (`segunda` falso) o la segunda. */
export function textoDeRegla(lengua: LenguaPuzle, regla: IdRegla, segunda: boolean, v: VariablesRegla): string {
  const r = REGLAS[lengua][regla] ?? REGLAS[lengua].orden!;
  return (segunda ? r.dos : r.uno).replace(/\{(\w+)\}/g, (_, k: string) => v[k as keyof VariablesRegla] ?? '');
}

/**
 * La tarjeta de un acierto trampa (a la primera, con una gemela de las que suelen fallarse): «¡Bien! QUE·SO.» con la
 * regla de esa gemela, ya con la forma buena.
 */
export const BIEN: Readonly<Record<LenguaPuzle, string>> = { es: '¡Bien!', va: 'Molt bé!' };

/** Delante de la regla de una gemela, si lo montado también es otra palabra que existe. */
export const EXISTE_CORTO: Readonly<Record<LenguaPuzle, string>> = {
  es: '{otra} existe, pero la pista es otra.',
  va: '{otra} existix, però la pista és una altra.',
};
