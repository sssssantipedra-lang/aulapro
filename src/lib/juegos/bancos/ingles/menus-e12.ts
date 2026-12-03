/**
 * «Monstruos glotones», 1.º y 2.º de ESO (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7). Cuatro menús, solo
 * palabras: IN, ON o AT con el tiempo; adjetivo + preposición (AT, IN u OF); cómo suena -ed (/t/, /d/, /ɪd/), que
 * **solo sale si el navegador tiene voz en inglés** (decisión del dueño: sin oírlo sería aprender una regla escrita
 * sobre sonidos); y cómo se escribe -ing (se dobla la consonante, se va la e o solo se añade), que no estaba en la
 * especificación y se añade para que el tramo tenga cuatro menús aunque no haya voz. Inglés británico (at the
 * weekend, travelling). Escrito a mano y revisado dos veces; las trampas llevan su nota. El de adjetivo + preposición
 * se queda en A2 (revisión del 1-12-2026: aware of, capable of, fluent in o absorbed in eran de B1 o B2), así que OF
 * es siempre miedo, orgullo, cansancio o lleno, como dice su regla.
 */
import { T3, cosa, type MenuMonstruo, type Texto3 } from './tipos';

const E12 = ['e12'] as const;

/* ── IN, ON o AT (tiempo) ── */

const TI = 'e12-tiempo';
const tm = (cat: 'in' | 'on' | 'at', w: string, nota?: Texto3) => cosa(TI, cat, `… ${w}`, { id: w, resuelto: `${cat} ${w}`, nota });
const notaDiaDelante = (w: string, contra: string) => T3(
  `Con el día delante, ON: on ${w} (pero ${contra}).`, `Amb el dia davant, ON: on ${w} (però ${contra}).`, `With a day in front, ON: on ${w} (but ${contra}).`);

const tiempo: MenuMonstruo = {
  id: TI, tramos: E12, tipo: 'palabras', nombre: 'IN, ON o AT (tiempo)', ejemplo: 'in July, on Monday, at night',
  categorias: [
    {
      id: 'in', cartel: 'IN', antojo: 'I only eat times that go with IN!', ejemplo: 'in June',
      regla: T3('IN con meses, años, estaciones, siglos y partes del día.', 'IN amb mesos, anys, estacions, segles i parts del dia.', 'IN for months, years, seasons, centuries and parts of the day.'),
    },
    {
      id: 'on', cartel: 'ON', antojo: 'I only eat times that go with ON!', ejemplo: 'on Friday',
      regla: T3('ON con días y fechas: on Monday, on 5th May.', 'ON amb dies i dates: on Monday, on 5th May.', 'ON for days and dates: on Monday, on 5th May.'),
    },
    {
      id: 'at', cartel: 'AT', antojo: 'I only eat times that go with AT!', ejemplo: 'at seven o’clock',
      regla: T3('AT con horas y momentos concretos: at six o’clock.', 'AT amb hores i moments concrets: at six o’clock.', 'AT for clock times and exact moments: at six o’clock.'),
    },
  ],
  cosas: [
    tm('in', 'July'), tm('in', 'the morning'), tm('in', '2025'), tm('in', 'winter'), tm('in', 'the afternoon'), tm('in', 'the evening'),
    tm('in', 'the 1990s'), tm('in', 'December'), tm('in', 'spring'), tm('in', 'the 21st century'), tm('in', 'autumn'), tm('in', 'the past'),
    tm('on', 'Monday'), tm('on', 'my birthday'), tm('on', '5th May'), tm('on', 'Friday night', notaDiaDelante('Friday night', 'at night')),
    tm('on', 'Christmas Day', T3('Un día concreto: on Christmas Day (pero at Christmas).', 'Un dia concret: on Christmas Day (però at Christmas).', 'One particular day: on Christmas Day (but at Christmas).')),
    tm('on', 'Tuesday morning', notaDiaDelante('Tuesday morning', 'in the morning')), tm('on', 'New Year’s Day'), tm('on', 'Saturdays'),
    tm('on', 'Valentine’s Day'), tm('on', '1st January'), tm('on', 'Sunday afternoon', notaDiaDelante('Sunday afternoon', 'in the afternoon')),
    tm('on', 'the first day of school'),
    tm('at', 'night', T3('Se dice at night, pero in the morning.', 'Es diu at night, però in the morning.', 'We say at night, but in the morning.')),
    tm('at', 'six o’clock'),
    tm('at', 'the weekend', T3('En inglés británico, at the weekend.', 'En anglès britànic, at the weekend.', 'In British English: at the weekend.')),
    tm('at', 'Christmas', T3('Las fiestas: at Christmas (pero on Christmas Day).', 'Les festes: at Christmas (però on Christmas Day).', 'The holiday season: at Christmas (but on Christmas Day).')),
    tm('at', 'midnight'), tm('at', 'lunchtime'), tm('at', 'half past three'), tm('at', 'the moment'), tm('at', 'noon'), tm('at', 'Easter'),
    tm('at', 'sunset'), tm('at', 'the end of the lesson'),
  ],
};

/* ── Adjetivo + preposición ── */

const AP = 'e12-adjprep';
const ap = (cat: 'at' | 'in' | 'of', adj: string, resto: string, nota?: Texto3) =>
  cosa(AP, cat, `${adj} … ${resto}`, { id: `${adj} ${resto}`, resuelto: `${adj} ${cat} ${resto}`, nota });

const adjprep: MenuMonstruo = {
  id: AP, tramos: E12, tipo: 'palabras', nombre: 'Adjetivo + preposición', ejemplo: 'good at, interested in, afraid of',
  categorias: [
    {
      id: 'at', cartel: 'AT', antojo: 'I only eat adjectives that go with AT!', ejemplo: 'good at maths', ejemploId: `${AP}-good-maths`,
      regla: T3('AT con lo que se te da bien o mal: good at, bad at.', 'AT amb el que se’t dona bé o malament: good at, bad at.', 'AT for what you are good or bad at: good at, bad at.'),
    },
    {
      id: 'in', cartel: 'IN', antojo: 'I only eat adjectives that go with IN!', ejemplo: 'interested in music', ejemploId: `${AP}-interested-music`,
      regla: T3('IN con interés, ropa, idiomas y lo que contiene algo.', 'IN amb interès, roba, idiomes i el que conté una cosa.', 'IN for interest, clothes, languages and what something contains.'),
    },
    {
      id: 'of', cartel: 'OF', antojo: 'I only eat adjectives that go with OF!', ejemplo: 'afraid of spiders', ejemploId: `${AP}-afraid-spiders`,
      regla: T3('OF con miedo, orgullo, cansancio o lleno de algo.', 'OF amb por, orgull, cansament o ple d’alguna cosa.', 'OF for fear, pride, being tired of or full of something.'),
    },
  ],
  cosas: [
    ap('at', 'good', 'maths', T3('En castellano «bueno en», pero en inglés good AT.', 'En català «bo en», però en anglès good AT.', 'Not good in: good AT maths.')),
    ap('at', 'bad', 'sport'), ap('at', 'brilliant', 'chess'), ap('at', 'terrible', 'singing'), ap('at', 'excellent', 'drawing'),
    ap('at', 'good', 'swimming'), ap('at', 'great', 'football'), ap('at', 'better', 'English'), ap('at', 'worse', 'tennis'),
    ap('at', 'amazing', 'dancing'), ap('at', 'bad', 'cooking'),
    ap('in', 'interested', 'music'), ap('in', 'interested', 'history'), ap('in', 'interested', 'animals'),
    ap('in', 'dressed', 'black', T3('En castellano «vestido de», pero en inglés dressed IN.', 'En català «vestit de», però en anglès dressed IN.', 'Not dressed of: dressed IN black.')),
    ap('in', 'dressed', 'a uniform'), ap('in', 'rich', 'vitamins'), ap('in', 'high', 'sugar'), ap('in', 'low', 'fat'),
    ap('in', 'covered', 'mud', T3('En castellano «cubierto de», pero en inglés covered IN.', 'En català «cobert de», però en anglès covered IN.', 'Not covered of: covered IN mud.')),
    ap('in', 'covered', 'snow'),
    ap('of', 'afraid', 'spiders'), ap('of', 'proud', 'my team'), ap('of', 'tired', 'waiting'), ap('of', 'scared', 'the dark'),
    ap('of', 'full', 'water'), ap('of', 'terrified', 'snakes'), ap('of', 'frightened', 'ghosts'), ap('of', 'afraid', 'dogs'),
    ap('of', 'scared', 'heights'), ap('of', 'proud', 'you'), ap('of', 'full', 'people'), ap('of', 'tired', 'homework'),
  ],
};

/* ── Cómo suena -ed (solo con voz) ── */

const ED = 'e12-ed';
const so = (cat: 't' | 'd' | 'id', w: string, nota?: Texto3) =>
  cosa(ED, cat, w, { resuelto: `${w} → /${cat === 'id' ? 'ɪd' : cat}/`, nota });

const sonidoEd: MenuMonstruo = {
  id: ED, tramos: E12, tipo: 'palabras', nombre: 'Cómo suena -ed', ejemplo: 'walked /t/, played /d/, wanted /ɪd/', conVoz: true,
  categorias: [
    {
      id: 't', cartel: '/t/', antojo: 'I only eat words where -ed sounds /t/!', ejemplo: 'walked', ejemploId: `${ED}-walked`,
      regla: T3('Tras los sonidos p, k, f, s, sh, ch o x, -ed suena /t/.', 'Després dels sons p, k, f, s, sh, ch o x, -ed sona /t/.', 'After p, k, f, s, sh, ch or x sounds, -ed sounds /t/.'),
    },
    {
      id: 'd', cartel: '/d/', antojo: 'I only eat words where -ed sounds /d/!', ejemplo: 'played', ejemploId: `${ED}-played`,
      regla: T3('Tras vocal o sonido sonoro (l, n, v, b, z…), -ed suena /d/.', 'Després de vocal o so sonor (l, n, v, b, z…), -ed sona /d/.', 'After vowels and voiced sounds (l, n, v, b, z…), -ed sounds /d/.'),
    },
    {
      id: 'id', cartel: '/ɪd/', antojo: 'I only eat words where -ed sounds /ɪd/!', ejemplo: 'wanted', ejemploId: `${ED}-wanted`,
      regla: T3('Si el verbo acaba en sonido t o d, -ed suena /ɪd/.', 'Si el verb acaba en so t o d, -ed sona /ɪd/.', 'If the verb ends in a t or d sound, -ed sounds /ɪd/.'),
    },
  ],
  cosas: [
    so('t', 'watched'), so('t', 'stopped'),
    so('t', 'laughed', T3('gh suena /f/: por eso -ed suena /t/.', 'gh sona /f/: per això -ed sona /t/.', 'gh sounds /f/, so -ed sounds /t/.')),
    so('t', 'washed'), so('t', 'cooked'), so('t', 'helped'), so('t', 'kissed'), so('t', 'finished'), so('t', 'walked'), so('t', 'jumped'),
    so('t', 'worked'), so('t', 'looked'), so('t', 'missed'),
    so('t', 'fixed', T3('La x suena «ks»: por eso -ed suena /t/.', 'La x sona «ks»: per això -ed sona /t/.', 'x sounds «ks», so -ed sounds /t/.')),
    so('t', 'danced', T3('La e no suena; antes hay sonido s: /t/.', 'La e no sona; abans hi ha so s: /t/.', 'The e is silent; before it there is an s sound: /t/.')),
    so('t', 'liked', T3('La e no suena; antes hay sonido k: /t/.', 'La e no sona; abans hi ha so k: /t/.', 'The e is silent; before it there is a k sound: /t/.')),
    so('d', 'played'), so('d', 'cleaned'), so('d', 'opened'), so('d', 'called'), so('d', 'lived'), so('d', 'loved'), so('d', 'rained'),
    so('d', 'listened'), so('d', 'travelled'), so('d', 'enjoyed'),
    so('d', 'closed', T3('La s de close suena «z», sonora: /d/.', 'La s de close sona «z», sonora: /d/.', 'The s in close sounds like z, a voiced sound: /d/.')),
    so('d', 'cried'), so('d', 'studied'), so('d', 'tried'), so('d', 'smiled'), so('d', 'arrived'),
    so('id', 'wanted'), so('id', 'decided'), so('id', 'visited'), so('id', 'needed'), so('id', 'started'), so('id', 'waited'),
    so('id', 'painted'), so('id', 'ended'), so('id', 'invited'), so('id', 'shouted'), so('id', 'hated'), so('id', 'added'),
    so('id', 'landed'), so('id', 'counted'), so('id', 'collected'),
  ],
};

/* ── Cómo se escribe -ing ── */

const IN = 'e12-ing';
const ing = (cat: 'doble' | 'sine' | 'solo', v: string, f: string, nota?: Texto3) => cosa(IN, cat, v, { resuelto: `${v} → ${f}`, nota });
const notaAcentoInicio = (s: string, f: string) => T3(
  `El acento va al principio (${s}): ${f}, sin doblar.`, `L’accent va al principi (${s}): ${f}, sense duplicar.`, `The stress is on the first syllable (${s}): ${f}, no doubling.`);
const notaEe = (f: string) => T3(`Con ee no se quita nada: ${f}.`, `Amb ee no es lleva res: ${f}.`, `With ee nothing is dropped: ${f}.`);

const escribeIng: MenuMonstruo = {
  id: IN, tramos: E12, tipo: 'palabras', nombre: '-ing: cómo se escribe', ejemplo: 'swimming, making, playing',
  categorias: [
    {
      id: 'doble', cartel: '×2', antojo: 'I only eat verbs that double the last letter with -ing!', ejemplo: 'sit → sitting', ejemploId: `${IN}-sit`,
      regla: T3('Vocal corta y una consonante, con el acento ahí: se dobla.', 'Vocal curta i una consonant, amb l’accent allà: es duplica.', 'Stressed short vowel + one consonant: double it.'),
    },
    {
      id: 'sine', cartel: '−E', antojo: 'I only eat verbs that lose their e with -ing!', ejemplo: 'make → making', ejemploId: `${IN}-make`,
      regla: T3('Si acaba en e muda, la e se va: make → making.', 'Si acaba en e muda, la e cau: make → making.', 'A silent e at the end goes: make → making.'),
    },
    {
      id: 'solo', cartel: '+ING', antojo: 'I only eat verbs that just add -ing!', ejemplo: 'play → playing', ejemploId: `${IN}-play`,
      regla: T3('La mayoría solo añaden -ing: play → playing.', 'La majoria només afegeixen -ing: play → playing.', 'Most verbs just add -ing: play → playing.'),
    },
  ],
  cosas: [
    ing('doble', 'swim', 'swimming'), ing('doble', 'run', 'running'), ing('doble', 'stop', 'stopping'), ing('doble', 'sit', 'sitting'),
    ing('doble', 'get', 'getting'), ing('doble', 'shop', 'shopping'),
    ing('doble', 'begin', 'beginning', T3('El acento va al final (be-GIN): beginning.', 'L’accent va al final (be-GIN): beginning.', 'The stress is at the end (be-GIN): beginning.')),
    ing('doble', 'put', 'putting'), ing('doble', 'cut', 'cutting'), ing('doble', 'plan', 'planning'),
    ing('doble', 'travel', 'travelling', T3('En inglés británico la l se dobla: travelling.', 'En anglès britànic la l es duplica: travelling.', 'In British English the l doubles: travelling.')),
    ing('doble', 'win', 'winning'), ing('doble', 'hit', 'hitting'), ing('doble', 'jog', 'jogging'), ing('doble', 'dig', 'digging'),
    ing('sine', 'make', 'making'), ing('sine', 'write', 'writing'), ing('sine', 'dance', 'dancing'), ing('sine', 'ride', 'riding'),
    ing('sine', 'take', 'taking'), ing('sine', 'come', 'coming'), ing('sine', 'have', 'having'), ing('sine', 'give', 'giving'),
    ing('sine', 'smile', 'smiling'), ing('sine', 'drive', 'driving'), ing('sine', 'hope', 'hoping'), ing('sine', 'use', 'using'),
    ing('sine', 'close', 'closing'), ing('sine', 'live', 'living'),
    ing('solo', 'play', 'playing'), ing('solo', 'read', 'reading'), ing('solo', 'eat', 'eating'), ing('solo', 'watch', 'watching'),
    ing('solo', 'study', 'studying', T3('Con -ing la y se queda: studying.', 'Amb -ing la y es queda: studying.', 'With -ing the y stays: studying.')),
    ing('solo', 'go', 'going'), ing('solo', 'sleep', 'sleeping'), ing('solo', 'cook', 'cooking'),
    ing('solo', 'open', 'opening', notaAcentoInicio('O-pen', 'opening')),
    ing('solo', 'visit', 'visiting', notaAcentoInicio('VI-sit', 'visiting')),
    ing('solo', 'listen', 'listening'),
    ing('solo', 'fix', 'fixing', T3('La x nunca se dobla: fixing.', 'La x mai no es duplica: fixing.', 'x never doubles: fixing.')),
    ing('solo', 'see', 'seeing', notaEe('seeing')), ing('solo', 'agree', 'agreeing', notaEe('agreeing')),
    ing('solo', 'be', 'being', T3('be → being: aquí la e no es muda.', 'be → being: aquí la e no és muda.', 'be → being: here the e is not silent.')),
    ing('solo', 'snow', 'snowing', T3('La w nunca se dobla: snowing.', 'La w mai no es duplica: snowing.', 'w never doubles: snowing.')),
    ing('solo', 'enjoy', 'enjoying'),
  ],
};

export const MENUS_E12: readonly MenuMonstruo[] = [tiempo, adjprep, sonidoEd, escribeIng];
