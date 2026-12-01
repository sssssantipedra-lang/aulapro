/**
 * Las reglas de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.7), en la lengua de las palabras: las elige el código
 * por la etiqueta de la gemela usada, por la falta o la sobra de piezas o por el orden, nunca una explicación por
 * palabra. Cada una tiene tres textos, de 15 palabras como mucho y sin rayas largas:
 *
 * - `uno`: el del primer fallo, **sin la solución** (la segunda vez la aplica el equipo);
 * - `dos`: el del segundo fallo, con la forma buena **de esa pieza**, pero nunca la palabra entera (revisión del
 *   1-12-2026: con la palabra en el mensaje, fallar a propósito salía más a cuenta que leer);
 * - `fin`: el del repaso y la tarjeta de un acierto trampa, con la palabra ya resuelta.
 *
 * Las variables: `{p}`, la palabra en piezas (QUE·SO, en valenciano PA-PA-LLO-NA); `{pal}`, la palabra entera; `{asi}`,
 * lo montado; `{otra}`, la palabra que sí existe; `{bien}` y `{mal}`, la pieza buena y la gemela puesta en su sitio;
 * `{gbien}` y `{gmal}`, sus glosas (prefijos y sufijos); `{partes}`, las dos palabras de una compuesta; `{n}`, cuántas
 * piezas tiene, y `{f}`, cuántas faltan o sobran.
 */
import type { IdRegla, LenguaPuzle } from '../../puzlePiezas';

export interface TextoRegla { uno: string; dos: string; fin: string }

export const REGLAS: Readonly<Record<LenguaPuzle, Partial<Record<IdRegla, TextoRegla>>>> = {
  es: {
    existe: { uno: '{otra} existe, pero la pista es otra. Vuelve a mirar la pista.', dos: '{otra} no es: la pista es otra palabra.', fin: 'Es {pal}: {p}.' },
    orden: { uno: 'Así pone {asi}. Lee de izquierda a derecha.', dos: 'Lee cada pieza en voz alta, de izquierda a derecha.', fin: 'El orden es {p}.' },
    sitio: { uno: 'La pieza {mal} no va en ese sitio.', dos: 'Ahí va {bien}, no {mal}.', fin: '{p}: ahí va {bien}, no {mal}.' },
    falta: { uno: 'Faltan {f} piezas.', dos: 'La palabra tiene {n} piezas.', fin: '{p} tiene {n} piezas.' },
    sobra: { uno: 'Sobran {f} piezas.', dos: 'La palabra tiene {n} piezas.', fin: '{p} tiene {n} piezas.' },
    vocal: { uno: 'Mira bien la vocal de cada pieza.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    inversa: { uno: 'En una sílaba inversa, la vocal va delante.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    trabada: { uno: 'En una trabada, la l o la r va pegada a la consonante.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    mixta: { uno: 'Escucha el orden: aquí la r o la l va detrás de la vocal.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    coda: { uno: 'Escucha el final de cada sílaba: alguna acaba en consonante.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    qu: { uno: 'Delante de e o i, el sonido de casa se escribe qu.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    gu: { uno: 'Delante de e o i, para que suene como en gato, va gu.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    'gu-dieresis': { uno: 'Para que suene la u entre g y e o i, lleva diéresis.', dos: 'Va {bien}, con diéresis.', fin: '{p}: va {bien}, con diéresis.' },
    'm-pb': { uno: 'Delante de p y de b se escribe m.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    h: { uno: 'Esta palabra empieza por h, aunque la h no suena.', dos: 'Va {bien}, con h.', fin: '{p}: va {bien}, con h.' },
    'rr-vocales': { uno: 'Entre vocales, el sonido fuerte se escribe rr.', dos: 'Va {bien}, con rr.', fin: '{p}: va {bien}, con rr.' },
    'corte-rr-es': { uno: 'En castellano, la rr no se separa: va entera en una sílaba.', dos: 'La rr, entera en la misma pieza.', fin: '{p}: la rr, entera.' },
    diptongo: { uno: 'Dos vocales en diptongo van en la misma sílaba.', dos: '{bien} va junto.', fin: '{p}: {bien} va junto.' },
    hiato: { uno: 'Estas dos vocales van en sílabas distintas.', dos: 'Las dos vocales, en piezas distintas.', fin: '{p}: las vocales, separadas.' },
    prefijo: { uno: '{mal}- significa «{gmal}». Mira bien la definición.', dos: '{bien}- significa «{gbien}».', fin: '{pal}: {bien}- significa «{gbien}».' },
    sufijo: { uno: '-{mal} significa «{gmal}». Mira bien la definición.', dos: '-{bien} significa «{gbien}».', fin: '{pal}: -{bien} significa «{gbien}».' },
    'im-pb': { uno: 'Delante de p y de b, el prefijo es im-; si no, in-.', dos: 'Va {bien}-: delante de p y b, im-; si no, in-.', fin: '{pal}: va {bien}-. Delante de p y b, im-; si no, in-.' },
    compuesta: { uno: 'Así pone {asi}. Vuelve a leer la definición: ¿qué es o qué hace?', dos: 'Va {bien}, no {mal}.', fin: '{pal}: {partes}.' },
  },
  va: {
    existe: { uno: '{otra} existix, però la pista és una altra. Torna a mirar la pista.', dos: '{otra} no és: la pista és una altra paraula.', fin: 'És {pal}: {p}.' },
    orden: { uno: 'Hi posa {asi}. Llig d’esquerra a dreta.', dos: 'Llig cada peça en veu alta, d’esquerra a dreta.', fin: 'L’ordre és {p}.' },
    sitio: { uno: 'La peça {mal} no va en eixe lloc.', dos: 'Ací va {bien}, no {mal}.', fin: '{p}: ací va {bien}, no {mal}.' },
    falta: { uno: 'Falten {f} peces.', dos: 'La paraula té {n} peces.', fin: '{p} té {n} peces.' },
    sobra: { uno: 'Sobren {f} peces.', dos: 'La paraula té {n} peces.', fin: '{p} té {n} peces.' },
    vocal: { uno: 'Mira bé la vocal de cada peça.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    inversa: { uno: 'En una síl·laba inversa, la vocal va davant.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    trabada: { uno: 'En un grup consonàntic, la l o la r va enganxada a la consonant.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    mixta: { uno: 'Escolta l’ordre: ací la r o la l va darrere de la vocal.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    coda: { uno: 'Escolta el final de cada síl·laba: alguna acaba en consonant.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    qu: { uno: 'Davant de la e i de la i, el so de casa s’escriu qu.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    qua: { uno: 'Quan la u sona i fa diftong amb la a, s’escriu qua.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    gu: { uno: 'Davant de la e i de la i, perquè sone com en gat, s’escriu gu.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    'gu-dieresis': { uno: 'Perquè la u sone en gue i gui, s’escriu amb dièresi: güe, güi.', dos: 'Va {bien}, amb dièresi.', fin: '{p}: va {bien}, amb dièresi.' },
    'm-pb': { uno: 'Davant de p i de b s’escriu m.', dos: 'Va {bien}, no {mal}.', fin: '{p}: va {bien}, no {mal}.' },
    'corte-rr-va': { uno: 'En valencià, la rr es parteix entre les dues síl·labes.', dos: 'Una r en cada síl·laba.', fin: '{p}: una r en cada síl·laba.' },
    'corte-ss': { uno: 'La ss es parteix entre les dues síl·labes.', dos: 'Una s en cada síl·laba.', fin: '{p}: una s en cada síl·laba.' },
    'corte-tx': { uno: 'La tx es parteix: la t va amb la síl·laba d’abans.', dos: 'La t, amb la síl·laba d’abans.', fin: '{p}: la t, amb la síl·laba d’abans.' },
    'corte-tg': { uno: 'La tg i la tj es parteixen: la t va amb la síl·laba d’abans.', dos: 'La t, amb la síl·laba d’abans.', fin: '{p}: la t, amb la síl·laba d’abans.' },
    ny: { uno: 'La ny no es parteix: és un sol so.', dos: 'La ny, sencera en la mateixa peça.', fin: '{p}: la ny, sencera.' },
    ll: { uno: 'La ll no es parteix: partida, seria una ela geminada.', dos: 'La ll, sencera en la mateixa peça.', fin: '{p}: la ll, sencera.' },
    diftong: { uno: 'Ai, ei, oi, ui, au, eu, iu i ou van en una síl·laba.', dos: '{bien} va junt.', fin: '{p}: {bien} va junt.' },
    hiat: { uno: 'Aquestes vocals van en síl·labes diferents.', dos: 'Les dues vocals, en peces diferents.', fin: '{p}: les vocals, separades.' },
    dieresi: { uno: 'La dièresi separa la vocal: va en una altra síl·laba.', dos: 'La vocal amb dièresi, en una altra peça.', fin: '{p}: la vocal amb dièresi, a part.' },
    ix: { uno: 'La i de ix va amb la vocal d’abans.', dos: '{bien} va junt.', fin: '{p}: {bien} va junt.' },
  },
};

/** Con una sola pieza de más o de menos, el texto en singular. */
const UNA: Readonly<Record<LenguaPuzle, Partial<Record<IdRegla, string>>>> = {
  es: { falta: 'Falta una pieza.', sobra: 'Sobra una pieza.' },
  va: { falta: 'Falta una peça.', sobra: 'Sobra una peça.' },
};

/** Cuando lo montado sería malsonante, el texto del orden sin repetirlo. */
export const SIN_REPETIR: Readonly<Record<LenguaPuzle, string>> = {
  es: 'Lee de izquierda a derecha.',
  va: 'Llig d’esquerra a dreta.',
};

/** Lo que se pone en los textos. */
export type VariablesRegla = Partial<Record<'p' | 'pal' | 'asi' | 'otra' | 'bien' | 'mal' | 'gbien' | 'gmal' | 'partes' | 'n' | 'f', string>>;

export type NivelRegla = keyof TextoRegla;

/** El texto de una regla con sus variables: el del primer fallo, el del segundo o el del repaso. */
export function textoDeRegla(lengua: LenguaPuzle, regla: IdRegla, nivel: NivelRegla, v: VariablesRegla): string {
  const r = REGLAS[lengua][regla] ?? REGLAS[lengua].orden!;
  const texto = nivel === 'uno' && v.f === '1' && UNA[lengua][regla] ? UNA[lengua][regla]! : r[nivel];
  return texto.replace(/\{(\w+)\}/g, (_, k: string) => v[k as keyof VariablesRegla] ?? '');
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
