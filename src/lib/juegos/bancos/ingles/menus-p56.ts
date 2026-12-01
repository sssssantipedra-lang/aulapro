/**
 * «Monstruos glotones», 5.º y 6.º de Primaria (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7). Cuatro menús:
 * contables e incontables (How many / How much); el pasado con -ed o irregular; el comparativo con -er, con more o
 * irregular; y a / an con trampas (hour, uniform, one-way, X-ray). Inglés británico (travelled, rubbish). Escrito a
 * mano y revisado dos veces; las trampas llevan su nota.
 */
import { T3, cosa, type MenuMonstruo, type Texto3 } from './tipos';

const P56 = ['p56'] as const;

/* ── Contables e incontables ── */

const CO = 'p56-contables';
const notaPluralDe = (p: string, s: string) => T3(
  `${p} es el plural de ${s}: How many ${p}?`, `${p} és el plural de ${s}: How many ${p}?`, `${p} is the plural of ${s}: How many ${p}?`);
const notaNoSeCuenta = (w: string, es: string, ca: string) => T3(
  `${w} (${es}) no se cuenta en inglés: How much ${w}?`, `${w} (${ca}) no es compta en anglès: How much ${w}?`, `${w} is uncountable in English: How much ${w}?`);

const many = (w: string, dibujo?: string, nota?: Texto3) => cosa(CO, 'many', w, { dibujo, resuelto: `How many ${w}?`, nota });
const much = (w: string, dibujo?: string, nota?: Texto3) => cosa(CO, 'much', w, { dibujo, resuelto: `How much ${w}?`, nota });

const contables: MenuMonstruo = {
  id: CO, tramos: ['p56'], tipo: 'palabras', nombre: 'Contables e incontables', ejemplo: 'How many apples? How much water?',
  categorias: [
    {
      id: 'many', cartel: 'MANY', antojo: 'I only eat things you can count: How MANY?', ejemplo: 'How many cats?',
      regla: T3('Se pueden contar: How many apples?', 'Es poden comptar: How many apples?', 'You can count them: How many apples?'),
    },
    {
      id: 'much', cartel: 'MUCH', antojo: 'I only eat things you can’t count: How MUCH?', ejemplo: 'How much milk?', ejemploId: `${CO}-milk`,
      regla: T3('No se cuentan: How much water?', 'No es compten: How much water?', 'You can’t count it: How much water?'),
    },
  ],
  cosas: [
    many('apples', 'com-manzana'), many('chairs'), many('books', 'esc-libro'), many('eggs', 'com-huevo'), many('pencils', 'esc-lapices'),
    many('friends'), many('biscuits'), many('cars', 'tra-coche'), many('oranges', 'com-naranja'), many('students'), many('coins', 'mat-monedas'),
    many('dogs', 'ani-perro'), many('cups'), many('games'), many('bananas', 'com-platano'), many('tomatoes', 'com-tomate'),
    many('children', undefined, notaPluralDe('children', 'child')), many('people', undefined, notaPluralDe('people', 'person')),
    many('teeth', undefined, notaPluralDe('teeth', 'tooth')), many('mice', undefined, notaPluralDe('mice', 'mouse')),
    many('sheep', 'ani-oveja', T3('sheep es igual en singular y en plural: How many sheep?', 'sheep és igual en singular i en plural: How many sheep?', 'sheep is the same in the plural: How many sheep?')),
    much('water', 'com-agua'), much('milk'), much('juice'), much('bread', 'com-pan'), much('rice'),
    much('money', undefined, T3('Contamos monedas, pero money no se cuenta: How much money?', 'Comptem monedes, però money no es compta: How much money?', 'We count coins, but money is uncountable: How much money?')),
    much('homework', undefined, notaNoSeCuenta('homework', 'deberes', 'deures')),
    much('information', undefined, notaNoSeCuenta('information', 'información', 'informació')),
    much('advice', undefined, notaNoSeCuenta('advice', 'consejos', 'consells')),
    much('furniture', undefined, notaNoSeCuenta('furniture', 'muebles', 'mobles')),
    much('news', undefined, T3('news acaba en s, pero no se cuenta: How much news?', 'news acaba en s, però no es compta: How much news?', 'news ends in s, but it is uncountable: How much news?')),
    much('luggage', undefined, notaNoSeCuenta('luggage', 'equipaje', 'equipatge')),
    much('sugar'), much('salt'), much('music'), much('traffic'), much('rubbish'), much('butter'),
  ],
};

/* ── El pasado: -ed o irregular ── */

const PA = 'p56-pasado';
const ed = (v: string, p: string, nota?: Texto3) => cosa(PA, 'ed', v, { resuelto: `${v} → ${p}`, nota });
const irr = (v: string, p: string, nota?: Texto3) => cosa(PA, 'irr', v, { resuelto: `${v} → ${p}`, nota });
const notaSoloD = (p: string) => T3(`Acaba en e: solo se añade -d, ${p}.`, `Acaba en e: només s’afegeix -d, ${p}.`, `It ends in e, so just add -d: ${p}.`);
const notaIed = (p: string) => T3(`Consonante + y: la y cambia a -ied, ${p}.`, `Consonant + y: la y canvia a -ied, ${p}.`, `Consonant + y: the y changes to -ied, ${p}.`);

const pasado: MenuMonstruo = {
  id: PA, tramos: P56, tipo: 'palabras', nombre: 'Pasado: -ed o irregular', ejemplo: 'played, went',
  categorias: [
    {
      id: 'ed', cartel: '-ED', antojo: 'I only eat regular verbs: past with -ed!', ejemplo: 'jump → jumped', ejemploId: `${PA}-jump`,
      regla: T3('Regulares: el pasado se forma con -ed, play → played.', 'Regulars: el passat es fa amb -ed, play → played.', 'Regular verbs add -ed: play → played.'),
    },
    {
      id: 'irr', cartel: 'IRREGULAR', antojo: 'I only eat irregular verbs!', ejemplo: 'go → went', ejemploId: `${PA}-go`,
      regla: T3('Irregulares: el pasado cambia, go → went.', 'Irregulars: el passat canvia, go → went.', 'Irregular verbs change: go → went.'),
    },
  ],
  cosas: [
    ed('play', 'played', T3('Vocal + y: solo se añade -ed, played.', 'Vocal + y: només s’afegeix -ed, played.', 'Vowel + y: just add -ed, played.')),
    ed('watch', 'watched'), ed('walk', 'walked'), ed('jump', 'jumped'), ed('help', 'helped'), ed('cook', 'cooked'), ed('clean', 'cleaned'),
    ed('listen', 'listened'), ed('open', 'opened'), ed('want', 'wanted'), ed('like', 'liked', notaSoloD('liked')), ed('dance', 'danced', notaSoloD('danced')),
    ed('visit', 'visited'), ed('finish', 'finished'), ed('start', 'started'), ed('climb', 'climbed'),
    ed('study', 'studied', notaIed('studied')), ed('try', 'tried', notaIed('tried')),
    ed('stop', 'stopped', T3('Vocal corta y consonante final: se dobla, stopped.', 'Vocal curta i consonant final: es duplica, stopped.', 'Short vowel + consonant: double it, stopped.')),
    ed('travel', 'travelled', T3('En inglés británico la l se dobla: travelled.', 'En anglès britànic la l es duplica: travelled.', 'In British English the l doubles: travelled.')),
    irr('go', 'went'), irr('buy', 'bought'), irr('eat', 'ate'), irr('have', 'had'), irr('see', 'saw'), irr('make', 'made'), irr('take', 'took'),
    irr('come', 'came'), irr('drink', 'drank'), irr('swim', 'swam'), irr('run', 'ran'), irr('write', 'wrote'),
    irr('read', 'read', T3('Se escribe igual, pero en pasado suena «red».', 'S’escriu igual, però en passat sona «red».', 'Same spelling, but the past sounds like «red».')),
    irr('give', 'gave'), irr('sleep', 'slept'), irr('sing', 'sang'), irr('get', 'got'), irr('fly', 'flew'), irr('find', 'found'),
    irr('put', 'put', T3('Es igual en presente y en pasado: put → put.', 'És igual en present i en passat: put → put.', 'Present and past are the same: put → put.')),
    irr('think', 'thought'), irr('teach', 'taught'),
  ],
};

/* ── El comparativo: -er, more o irregular ── */

const CM = 'p56-comparativo';
const er = (w: string, c: string, nota?: Texto3) => cosa(CM, 'er', w, { resuelto: `${w} → ${c}`, nota });
const more = (w: string, nota?: Texto3) => cosa(CM, 'more', w, { resuelto: `${w} → more ${w}`, nota });
const irrC = (w: string, c: string) => cosa(CM, 'irr', w, { resuelto: `${w} → ${c}` });
const notaDobla = (c: string) => T3(`Vocal corta y consonante final: se dobla, ${c}.`, `Vocal curta i consonant final: es duplica, ${c}.`, `Short vowel + consonant: double it, ${c}.`);
const notaIer = (c: string) => T3(`Acaba en -y: la y cambia a -ier, ${c}.`, `Acaba en -y: la y canvia a -ier, ${c}.`, `It ends in -y: the y changes to -ier, ${c}.`);
const notaR = (c: string) => T3(`Acaba en e: solo se añade -r, ${c}.`, `Acaba en e: només s’afegeix -r, ${c}.`, `It ends in e, so just add -r: ${c}.`);

const comparativo: MenuMonstruo = {
  id: CM, tramos: P56, tipo: 'palabras', nombre: 'Comparativos', ejemplo: 'taller, more beautiful, better',
  categorias: [
    {
      id: 'er', cartel: '-ER', antojo: 'I only eat adjectives that add -er!', ejemplo: 'fast → faster', ejemploId: `${CM}-fast`,
      regla: T3('Adjetivos cortos: se añade -er, tall → taller.', 'Adjectius curts: s’afegeix -er, tall → taller.', 'Short adjectives add -er: tall → taller.'),
    },
    {
      id: 'more', cartel: 'MORE', antojo: 'I only eat adjectives that go with MORE!', ejemplo: 'more beautiful', ejemploId: `${CM}-beautiful`,
      regla: T3('Adjetivos largos: more delante, more interesting.', 'Adjectius llargs: more davant, more interesting.', 'Long adjectives use more: more interesting.'),
    },
    {
      id: 'irr', cartel: 'IRREGULAR', antojo: 'I only eat irregular adjectives!', ejemplo: 'good → better', ejemploId: `${CM}-good`, cerrada: true,
      regla: T3('Irregulares: cambian del todo, bad → worse.', 'Irregulars: canvien del tot, bad → worse.', 'Irregular: they change completely, bad → worse.'),
    },
  ],
  cosas: [
    er('tall', 'taller'), er('short', 'shorter'), er('small', 'smaller'), er('fast', 'faster'), er('slow', 'slower'), er('old', 'older'),
    er('young', 'younger'), er('long', 'longer'), er('cold', 'colder'), er('cheap', 'cheaper'), er('strong', 'stronger'),
    er('big', 'bigger', notaDobla('bigger')), er('hot', 'hotter', notaDobla('hotter')), er('thin', 'thinner', notaDobla('thinner')),
    er('sad', 'sadder', notaDobla('sadder')), er('happy', 'happier', notaIer('happier')), er('easy', 'easier', notaIer('easier')),
    er('funny', 'funnier', notaIer('funnier')), er('heavy', 'heavier', notaIer('heavier')), er('nice', 'nicer', notaR('nicer')),
    er('large', 'larger', notaR('larger')),
    more('beautiful'), more('interesting'), more('expensive'), more('difficult'), more('important'), more('dangerous'), more('exciting'),
    more('comfortable'), more('popular'), more('delicious'), more('intelligent'), more('famous'),
    more('careful', T3('Acaba en -ful: va con more, more careful.', 'Acaba en -ful: va amb more, more careful.', 'Adjectives ending in -ful use more: more careful.')),
    more('boring', T3('Acaba en -ing: va con more, more boring.', 'Acaba en -ing: va amb more, more boring.', 'Adjectives ending in -ing use more: more boring.')),
    irrC('good', 'better'), irrC('bad', 'worse'), irrC('far', 'further / farther'), irrC('many', 'more'), irrC('much', 'more'), cosa(CM, 'irr', 'little (not much)', { id: 'little', resuelto: 'little → less', nota: T3(
      'little como «poco»: little → less (si es «pequeño», smaller).', 'little com a «poc»: little → less (si és «petit», smaller).', 'little meaning «not much»: little → less (meaning small: smaller).') }),
  ],
};

/* ── a / an con trampas ── */

const AA = 'p56-aan';
const notaHMuda = (w: string) => T3(`La h de ${w} no suena: an ${w}.`, `La h de ${w} no sona: an ${w}.`, `The h in ${w} is silent: an ${w}.`);
const notaHSuena = (w: string) => T3(`La h de ${w} sí suena: a ${w}.`, `La h de ${w} sí que sona: a ${w}.`, `The h in ${w} is pronounced: a ${w}.`);
const notaUA = (w: string) => T3(`Aquí la u suena «a», sonido de vocal: an ${w}.`, `Aquí la u sona «a», so de vocal: an ${w}.`, `Here the u sounds like «uh», a vowel sound: an ${w}.`);
const notaIu = (w: string) => T3(`Empieza por el sonido «iu», como you: a ${w}.`, `Comença amb el so «iu», com you: a ${w}.`, `It starts with a «you» sound: a ${w}.`);
const notaY = (w: string) => T3(`La y suena como consonante: a ${w}.`, `La y sona com una consonant: a ${w}.`, `The y is a consonant sound: a ${w}.`);
const an2 = (w: string, dibujo?: string, nota?: Texto3) => cosa(AA, 'an', w, { dibujo, resuelto: `an ${w}`, nota });
const a2 = (w: string, dibujo?: string, nota?: Texto3) => cosa(AA, 'a', w, { dibujo, resuelto: `a ${w}`, nota });

const aanTrampas: MenuMonstruo = {
  id: AA, tramos: P56, tipo: 'palabras', nombre: 'a / an con trampas', ejemplo: 'an hour, a uniform',
  categorias: [
    {
      id: 'an', cartel: 'an ___', antojo: 'I only eat things that go with AN!', ejemplo: 'an apple', ejemploId: `${AA}-apple`,
      regla: T3('«an» va delante de un sonido de vocal, aunque se escriba con h o u.', '«an» va davant d’un so de vocal, encara que s’escrigui amb h o u.', 'Use «an» before a vowel sound, even if it is spelt h or u.'),
    },
    {
      id: 'a', cartel: 'a ___', antojo: 'I only eat things that go with A!', ejemplo: 'a dog', ejemploId: `${AA}-dog`,
      regla: T3('«a» va delante de un sonido de consonante, aunque se escriba con vocal.', '«a» va davant d’un so de consonant, encara que s’escrigui amb vocal.', 'Use «a» before a consonant sound, even if it is spelt with a vowel.'),
    },
  ],
  cosas: [
    an2('hour', undefined, notaHMuda('hour')), an2('honest answer', undefined, notaHMuda('honest answer')),
    an2('umbrella', 'tie-paraguas', notaUA('umbrella')), an2('uncle', undefined, notaUA('uncle')), an2('ugly duck', undefined, notaUA('ugly duck')),
    an2('unusual day', undefined, notaUA('unusual day')), an2('ice cream', 'com-helado'), an2('idea'), an2('island', 'nat-isla'),
    an2('owl', 'ani-buho'), an2('orange', 'com-naranja'), an2('eye', 'cue-ojo'), an2('egg', 'com-huevo'), an2('elephant', 'ani-elefante'),
    an2('apple', 'com-manzana'),
    an2('X-ray', undefined, T3('La X se lee «eks», con sonido de vocal: an X-ray.', 'La X es llegeix «eks», amb so de vocal: an X-ray.', 'X is said «eks», a vowel sound: an X-ray.')),
    a2('uniform', undefined, notaIu('uniform')), a2('university', undefined, notaIu('university')), a2('unicorn', 'cue-unicornio', notaIu('unicorn')),
    a2('European city', undefined, notaIu('European city')), a2('useful tool', undefined, notaIu('useful tool')), a2('UFO', undefined, notaIu('UFO')),
    a2('one-way street', undefined, T3('one empieza por el sonido «w»: a one-way street.', 'one comença amb el so «w»: a one-way street.', 'one starts with a «w» sound: a one-way street.')),
    a2('year', undefined, notaY('year')), a2('yellow bag', undefined, notaY('yellow bag')),
    a2('hotel', undefined, notaHSuena('hotel')), a2('horse', 'ani-caballo', notaHSuena('horse')), a2('house', 'lug-casa'),
    a2('school'), a2('dog', 'ani-perro'), a2('cup'),
  ],
};

export const MENUS_P56: readonly MenuMonstruo[] = [contables, pasado, comparativo, aanTrampas];
