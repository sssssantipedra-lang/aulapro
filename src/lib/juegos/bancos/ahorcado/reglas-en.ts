/**
 * «El ahorcado», inglés: el texto de cada regla de ortografía (docs/JUEGOS_DISENO.md, apartado 16.6), de una línea
 * (15 palabras como mucho), en los tres idiomas de la interfaz (castellano, catalán e inglés), como las reglas de
 * «Monstruos glotones» y de «El avión de las frases»: con la partida en inglés, la interfaz sigue en el idioma de la
 * app. Sale en «La palabra» al resolver o perder una palabra con dificultad y en la tarjeta pequeña de las que llevan
 * `ojo`. Los ejemplos van en inglés británico.
 */
import type { ReglaEn } from './tipos';

export interface TextoReglaEn { es: string; ca: string; en: string }

export const REGLAS_TEXTO_EN: Readonly<Record<ReglaEn, TextoReglaEn>> = {
  'silent-k': {
    es: 'Delante de n, la k no suena: knee, knife.',
    ca: 'Davant de n, la k no sona: knee, knife.',
    en: 'Before n, the k is silent: knee, knife.',
  },
  'silent-w': {
    es: 'Delante de r, y en answer y two, la w no suena: write, wrong.',
    ca: 'Davant de r, i en answer i two, la w no sona: write, wrong.',
    en: 'Before r, and in answer and two, the w is silent: write, wrong.',
  },
  'silent-b': {
    es: 'Después de m o delante de t, la b no suena: thumb, doubt.',
    ca: 'Després de m o davant de t, la b no sona: thumb, doubt.',
    en: 'After m or before t, the b is silent: thumb, doubt.',
  },
  'silent-h': {
    es: 'En algunas palabras la h no suena: hour, honest, rhythm.',
    ca: 'En algunes paraules la h no sona: hour, honest, rhythm.',
    en: 'In some words the h is silent: hour, honest, rhythm.',
  },
  'silent-gh': {
    es: 'Las letras gh a menudo no suenan: eight, daughter, through.',
    ca: 'Les lletres gh sovint no sonen: eight, daughter, through.',
    en: 'The letters gh are often silent: eight, daughter, through.',
  },
  'silent-l': {
    es: 'En alk, alf, alm, olk y ould la l no suena: walk, half, could.',
    ca: 'En alk, alf, alm, olk i ould la l no sona: walk, half, could.',
    en: 'In alk, alf, alm, olk and ould the l is silent: walk, half, could.',
  },
  'silent-t': {
    es: 'En stle, sten y ften la t no suena: castle, listen, soften.',
    ca: 'En stle, sten i ften la t no sona: castle, listen, soften.',
    en: 'In stle, sten and ften the t is silent: castle, listen, soften.',
  },
  'magic-e': {
    es: 'La e final no suena, pero hace que la vocal diga su nombre: cake.',
    ca: 'La e final no sona, però fa que la vocal digui el seu nom: cake.',
    en: 'The final e is silent, but it makes the vowel say its name: cake.',
  },
  'double-consonant': {
    es: 'Después de una vocal corta, la consonante suele ir doble: rabbit, summer.',
    ca: 'Després d’una vocal curta, la consonant sol anar doble: rabbit, summer.',
    en: 'After a short vowel, the consonant is often doubled: rabbit, summer.',
  },
  ck: {
    es: 'Después de una vocal corta, el sonido k se escribe ck: duck, black.',
    ca: 'Després d’una vocal curta, el so k s’escriu ck: duck, black.',
    en: 'After a short vowel, the k sound is spelt ck: duck, black.',
  },
  tch: {
    es: 'Después de una vocal corta, el sonido ch suele escribirse tch: watch.',
    ca: 'Després d’una vocal curta, el so ch sol escriure’s tch: watch.',
    en: 'After a short vowel, the ch sound is usually spelt tch: watch.',
  },
  ph: {
    es: 'Las letras ph suenan como una f: phone, dolphin.',
    ca: 'Les lletres ph sonen com una f: phone, dolphin.',
    en: 'The letters ph sound like f: phone, dolphin.',
  },
  wh: {
    es: 'Muchas palabras empiezan por wh y la h casi no suena: white, wheel.',
    ca: 'Moltes paraules comencen per wh i la h gairebé no sona: white, wheel.',
    en: 'Many words start with wh, and the h is hardly heard: white, wheel.',
  },
  igh: {
    es: 'Las letras igh suenan «ai»: night, light.',
    ca: 'Les lletres igh sonen «ai»: night, light.',
    en: 'The letters igh make a long i sound: night, light.',
  },
  'ee-ea': {
    es: 'El sonido de la i larga se escribe a menudo ee o ea: tree, sea.',
    ca: 'El so de la i llarga sovint s’escriu ee o ea: tree, sea.',
    en: 'The long e sound is often spelt ee or ea: tree, sea.',
  },
  'ai-ay': {
    es: 'El sonido «ei» se escribe ai en medio y ay al final: rain, play.',
    ca: 'El so «ei» s’escriu ai al mig i ay al final: rain, play.',
    en: 'The long a sound is spelt ai inside a word and ay at the end.',
  },
  'oa-ow': {
    es: 'El sonido «ou» se escribe a menudo oa u ow: boat, snow.',
    ca: 'El so «ou» sovint s’escriu oa o ow: boat, snow.',
    en: 'The long o sound is often spelt oa or ow: boat, snow.',
  },
  'c-soft': {
    es: 'Delante de e, i o y, la c suena como una s: city, ice.',
    ca: 'Davant de e, i o y, la c sona com una s: city, ice.',
    en: 'Before e, i or y, the letter c sounds like s: city, ice.',
  },
  'g-soft': {
    es: 'Delante de e, i o y, la g suele sonar como la j inglesa: giant.',
    ca: 'Davant de e, i o y, la g sol sonar com la j anglesa: giant.',
    en: 'Before e, i or y, the letter g often sounds like j: giant.',
  },
  qu: {
    es: 'La q siempre lleva u detrás, y suelen sonar «cu»: queen.',
    ca: 'La q sempre porta u darrere, i solen sonar «cu»: queen.',
    en: 'The letter q is always followed by u, usually sounding kw: queen.',
  },
  'le-ending': {
    es: 'Muchas palabras acaban en le, que suena «el»: apple, table.',
    ca: 'Moltes paraules acaben en le, que sona «el»: apple, table.',
    en: 'Many words end in le, which sounds like «ul»: apple, table.',
  },
};
