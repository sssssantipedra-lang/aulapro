/**
 * Las reglas de «El avión de las frases» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8, «La respuesta que enseña»):
 * una lista cerrada, de una línea (15 palabras como mucho, sin rayas largas), en los tres idiomas de la interfaz. Las
 * palabras inglesas van tal cual. El código elige la regla: la de la trampa cogida, la del patrón de la frase si se
 * coge fuera de sitio una de sus palabras clave, o «Esta palabra va más adelante».
 *
 * Huecos: `{w}` es la palabra cogida; `{bien}`, la buena a la que imitaba la trampa; `{ej}`, un ejemplo de la frase
 * (sin él, `{bien}`). Una prueba comprueba que cada regla usada en el banco existe y que cumple la longitud.
 */
import { T3, type Texto3 } from './avion-tipos';

export const REGLAS_AVION: Readonly<Record<string, Texto3>> = {
  /* ── Comunes ── */
  'mas-adelante': T3('Esta palabra es de la frase, pero va más adelante.', 'Aquesta paraula és de la frase, però va més endavant.', 'This word is in the sentence, but it comes later.'),
  'dorada-sitio': T3('La palabra dorada encaja en la frase, pero en otro sitio.', 'La paraula daurada encaixa en la frase, però en un altre lloc.', 'The golden word fits the sentence, but somewhere else.'),
  'sujeto-primero': T3('En inglés va primero quién lo hace y después el verbo.', 'En anglés va primer qui ho fa i després el verb.', 'In English, who does it comes first, then the verb.'),
  'empieza-billete': T3('Mira el billete: la frase empieza por lo que se ve primero.', 'Mira el bitllet: la frase comença per allò que es veu primer.', 'Look at the ticket: the sentence starts with what comes first.'),

  /* ── 1.º y 2.º ── */
  'plural-s': T3('Con dos o más, la palabra va en plural: {ej}.', 'Amb dos o més, la paraula va en plural: {ej}.', 'With two or more, the word is plural: {ej}.'),
  'singular': T3('Con uno solo, la palabra va sin -s: {ej}.', 'Amb un de sol, la paraula va sense -s: {ej}.', 'With only one, the word has no -s: {ej}.'),
  'contar': T3('Cuenta los dibujos del billete: son {bien}.', 'Compta els dibuixos del bitllet: són {bien}.', 'Count the pictures on the ticket: {bien}.'),
  'grande': T3('Mira el billete: es grande, big.', 'Mira el bitllet: és gran, big.', 'Look at the ticket: it is big.'),
  'pequeno': T3('Mira el billete: es pequeño, small.', 'Mira el bitllet: és xicotet, small.', 'Look at the ticket: it is small.'),
  'color': T3('Mira el billete: el color es {bien}.', 'Mira el bitllet: el color és {bien}.', 'Look at the ticket: the colour is {bien}.'),
  'an-vocal': T3('Delante de un sonido de vocal va an: {ej}.', 'Davant d’un so de vocal va an: {ej}.', 'Before a vowel sound, use an: {ej}.'),
  'a-consonante': T3('Delante de un sonido de consonante va a: {ej}.', 'Davant d’un so de consonant va a: {ej}.', 'Before a consonant sound, use a: {ej}.'),
  'gusta-si': T3('La cara sonríe: te gusta, I like.', 'La cara somriu: t’agrada, I like.', 'The face is smiling, so use like, not don’t like.'),
  'gusta-no': T3('La cara está triste: no te gusta, I don’t like.', 'La cara està trista: no t’agrada, I don’t like.', 'The face is sad: I don’t like.'),
  'gusta-plural': T3('Lo que te gusta o no, en general, va en plural: {ej}.', 'El que t’agrada o no, en general, va en plural: {ej}.', 'Likes and dislikes in general use the plural: {ej}.'),
  'like-i': T3('Con I, like va sin -s: {ej}.', 'Amb I, like va sense -s: {ej}.', 'With I, like has no -s: {ej}.'),
  'its-a': T3('Para decir qué es una cosa: It’s a… o It’s an…', 'Per a dir què és una cosa: It’s a… o It’s an…', 'To say what something is: It’s a… or It’s an…'),

  /* ── 3.º y 4.º ── */
  'have-got': T3('Con I, you, we o they va have got.', 'Amb I, you, we o they va have got.', 'With I, you, we or they, use have got.'),
  'has-got': T3('Con he, she o it va has got.', 'Amb he, she o it va has got.', 'With he, she or it, use has got.'),
  'got': T3('Tener se dice have got o has got: {ej}.', 'Tindre es diu have got o has got: {ej}.', 'We say have got or has got: {ej}.'),
  'can-base': T3('Después de can o can’t, el verbo va tal cual: {ej}.', 'Després de can o can’t, el verb va tal qual: {ej}.', 'After can or can’t, the verb stays as it is: {ej}.'),
  'be-ing': T3('Ahora mismo: am, is o are y verbo con -ing: {ej}.', 'Ara mateix: am, is o are i verb amb -ing: {ej}.', 'Right now: am, is or are plus the -ing verb: {ej}.'),
  'be-persona': T3('I: am; uno (he, the cat): is; you o varios (they, the keys): are.', 'I: am; un (he, the cat): is; you o diversos (they, the keys): are.', 'I: am; one (he, the cat): is; you or more (they, the keys): are.'),
  'there-is': T3('Hay uno solo: there is.', 'N’hi ha un de sol: there is.', 'There is only one: there is.'),
  'there-are': T3('Hay más de uno: there are.', 'N’hi ha més d’un: there are.', 'There is more than one: there are.'),
  'prep-in': T3('Mira el billete: está dentro, in.', 'Mira el bitllet: està dins, in.', 'Look at the ticket: it is inside, in.'),
  'prep-on': T3('Mira el billete: está encima, on.', 'Mira el bitllet: està damunt, on.', 'Look at the ticket: it is on top, on.'),
  'prep-under': T3('Mira el billete: está debajo, under.', 'Mira el bitllet: està davall, under.', 'Look at the ticket: it is below, under.'),
  'prep-next': T3('Mira el billete: está al lado, next to.', 'Mira el bitllet: està al costat, next to.', 'Look at the ticket: it is beside it, next to.'),
  'prep-behind': T3('Mira el billete: está detrás, behind.', 'Mira el bitllet: està darrere, behind.', 'Look at the ticket: it is behind it, not in front.'),
  'prep-front': T3('Mira el billete: está delante, in front of.', 'Mira el bitllet: està davant, in front of.', 'Look at the ticket: it is in front of it, not behind.'),
  'lugar-sujeto': T3('Primero la cosa, después dónde está: {ej}.', 'Primer la cosa, després on està: {ej}.', 'First the thing, then where it is: {ej}.'),
  'adj-antes': T3('En inglés el adjetivo va delante del nombre: {ej}.', 'En anglés l’adjectiu va davant del nom: {ej}.', 'In English the adjective comes before the noun: {ej}.'),
  'pregunta-be': T3('En la pregunta, am, is o are van delante: {ej}.', 'En la pregunta, am, is o are van davant: {ej}.', 'In a question, am, is or are come first: {ej}.'),
  'pregunta-can': T3('En la pregunta, can va delante: {ej}.', 'En la pregunta, can va davant: {ej}.', 'In a question, can comes first: {ej}.'),
  'pregunta-has': T3('Pregunta: have o has delante y got detrás: {ej}.', 'Pregunta: have o has davant i got darrere: {ej}.', 'Question: have or has first, got after: {ej}.'),
  'pregunta-there': T3('Pregunta: is o are, antes de there: {ej}.', 'Pregunta: is o are, abans de there: {ej}.', 'Question: is or are before there: {ej}.'),
  'pregunta-wh': T3('Primero what, where o how, y después el verbo: {ej}.', 'Primer what, where o how, i després el verb: {ej}.', 'First what, where or how, then the verb: {ej}.'),
  'like-ing': T3('Después de like o love, el verbo con -ing: {ej}.', 'Després de like o love, el verb amb -ing: {ej}.', 'After like or love, use the -ing verb: {ej}.'),
  'these-this': T3('This es para uno y these, para varios.', 'This és per a un i these, per a uns quants.', 'This is for one thing and these for more.'),
  'my-your': T3('Mira la frase: es mío (my) o tuyo (your).', 'Mira la frase: és meu (my) o teu (your).', 'Look at the sentence: is it mine (my) or yours (your)?'),

  /* ── 5.º y 6.º ── */
  '3sg': T3('Con he, she o it, el verbo lleva -s: {ej}.', 'Amb he, she o it, el verb porta -s: {ej}.', 'With he, she or it, the verb takes -s: {ej}.'),
  'no-3sg': T3('Con I, you, we o they, el verbo va sin -s: {ej}.', 'Amb I, you, we o they, el verb va sense -s: {ej}.', 'With I, you, we or they, the verb has no -s: {ej}.'),
  'do-does': T3('Con he, she o it, does y doesn’t; con los demás, do y don’t.', 'Amb he, she o it, does i doesn’t; amb els altres, do i don’t.', 'With he, she or it: does, doesn’t; with the others: do, don’t.'),
  'does-base': T3('Con do, don’t, does o doesn’t, el verbo va sin -s: {ej}.', 'Amb do, don’t, does o doesn’t, el verb va sense -s: {ej}.', 'After do, don’t, does or doesn’t, the verb has no -s: {ej}.'),
  'pasado-irr': T3('Este verbo es irregular: {ej}. No lleva -ed.', 'Aquest verb és irregular: {ej}. No porta -ed.', 'This verb is irregular: {ej}. No -ed.'),
  'pasado-ed': T3('Verbo regular: en pasado lleva -ed, {ej}.', 'Verb regular: en passat porta -ed, {ej}.', 'Regular verb: the past adds -ed, {ej}.'),
  'pasado-cuando': T3('Mira el billete: ya pasó, así que el verbo va en pasado.', 'Mira el bitllet: ja ha passat, així que el verb va en passat.', 'Look at the ticket: it has happened, so use the past.'),
  'presente-cuando': T3('Mira el billete: es lo de siempre, así que va en presente.', 'Mira el bitllet: és el de sempre, així que va en present.', 'Look at the ticket: it is a habit, so use the present.'),
  'did-base': T3('Con did o didn’t, el verbo va tal cual: {ej}.', 'Amb did o didn’t, el verb va tal qual: {ej}.', 'After did or didn’t, the verb stays as it is: {ej}.'),
  'did-pasado': T3('En pasado, la pregunta y la negación llevan did o didn’t.', 'En passat, la pregunta i la negació porten did o didn’t.', 'In the past, questions and negatives use did or didn’t.'),
  'was-were': T3('En pasado, I o uno solo va con was; you o varios, con were.', 'En passat, I o un de sol va amb was; you o diversos, amb were.', 'In the past, I or one thing takes was; you or more take were.'),
  'there-was': T3('En pasado, uno solo: there was; varios: there were.', 'En passat, un de sol: there was; uns quants: there were.', 'In the past, one: there was; more than one: there were.'),
  'there-was-nc': T3('Lo que no se cuenta va con was: {ej}.', 'El que no es compta va amb was: {ej}.', 'Things you can’t count take was: {ej}.'),
  'comp-er': T3('Adjetivo corto: se añade -er y than, {ej}. Sin more.', 'Adjectiu curt: s’afegeix -er i than, {ej}. Sense more.', 'Short adjective: add -er and than, {ej}. No more.'),
  'comp-y': T3('Si el adjetivo acaba en -y, la y pasa a i: {ej}.', 'Si l’adjectiu acaba en -y, la y passa a i: {ej}.', 'If the adjective ends in -y, change y to i: {ej}.'),
  'comp-doble': T3('Vocal corta y consonante al final: se dobla, {ej}.', 'Vocal curta i consonant al final: es duplica, {ej}.', 'One short vowel and one consonant at the end: double it, {ej}.'),
  'comp-more': T3('Adjetivo largo: more delante y than, {ej}.', 'Adjectiu llarg: more davant i than, {ej}.', 'Long adjective: more before it and than, {ej}.'),
  'comp-irr': T3('Comparativo irregular: good, better; bad, worse.', 'Comparatiu irregular: good, better; bad, worse.', 'Irregular comparative: good, better; bad, worse.'),
  'comp-than': T3('Para comparar dos cosas se usa than: {ej}.', 'Per a comparar dues coses s’usa than: {ej}.', 'To compare two things, use than: {ej}.'),
  'sup-est': T3('El que más de todos: the y -est, {ej}.', 'El que més de tots: the i -est, {ej}.', 'The most of all: the and -est, {ej}.'),
  'sup-most': T3('Adjetivo largo, el que más de todos: the most, {ej}.', 'Adjectiu llarg, el que més de tots: the most, {ej}.', 'Long adjective, the most of all: the most, {ej}.'),
  'sup-irr': T3('Superlativo irregular: good, the best; bad, the worst.', 'Superlatiu irregular: good, the best; bad, the worst.', 'Irregular superlative: good, the best; bad, the worst.'),
  'freq-antes': T3('Always, usually, often o never van delante del verbo: {ej}.', 'Always, usually, often o never van davant del verb: {ej}.', 'Always, usually, often or never go before the verb: {ej}.'),
  'freq-be': T3('Con am, is o are, el adverbio va detrás: {ej}.', 'Amb am, is o are, l’adverbi va darrere: {ej}.', 'With am, is or are, the adverb comes after: {ej}.'),
  'some-any': T3('En las negaciones y las preguntas se usa any: {ej}.', 'En les negacions i les preguntes s’usa any: {ej}.', 'In negatives and questions, use any: {ej}.'),
  'pregunta-do': T3('Pregunta: do o does, antes del sujeto: {ej}.', 'Pregunta: do o does, abans del subjecte: {ej}.', 'Question: do or does before the subject: {ej}.'),
  'pregunta-did': T3('Pregunta en pasado: did, antes del sujeto: {ej}.', 'Pregunta en passat: did, abans del subjecte: {ej}.', 'Past question: did before the subject: {ej}.'),
  'pregunta-was': T3('Pregunta: was o were, delante: {ej}.', 'Pregunta: was o were, davant: {ej}.', 'Question: was or were first: {ej}.'),
  'will-base': T3('Después de will o won’t, el verbo va tal cual: {ej}.', 'Després de will o won’t, el verb va tal qual: {ej}.', 'After will or won’t, use the bare verb: {ej}.'),
  'going-to': T3('Para un plan: am, is o are, going to y el verbo: {ej}.', 'Per a un pla: am, is o are, going to i el verb: {ej}.', 'For a plan: am, is or are, going to and the verb: {ej}.'),
  'futuro-cuando': T3('Mira el billete: es mañana, así que va en futuro.', 'Mira el bitllet: és demà, així que va en futur.', 'Look at the ticket: it is tomorrow, so use the future.'),
};

/** El texto de una regla en un idioma, con sus huecos. Una regla que no existe da la común. */
export function textoRegla(id: string, idioma: keyof Texto3, vars: { w?: string; bien?: string; ej?: string } = {}): string {
  const r = REGLAS_AVION[id] ?? REGLAS_AVION['mas-adelante'];
  return r[idioma]
    .replace(/\{w\}/g, vars.w ?? '')
    .replace(/\{bien\}/g, vars.bien ?? vars.w ?? '')
    .replace(/\{ej\}/g, vars.ej ?? vars.bien ?? vars.w ?? '')
    // Un ejemplo que ya acaba en «?» o «.» no lleva otro punto detrás
    .replace(/([.?!])\.$/, '$1');
}
