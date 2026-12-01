/**
 * «Monstruos glotones», 3.º y 4.º de ESO (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7). Cuatro menús, solo
 * palabras: verbo + -ing o to (y los que admiten los dos cambiando el significado); FOR o SINCE; MAKE, DO o TAKE; y
 * SAY o TELL, que no estaba en la especificación y se añade para que el tramo tenga cuatro menús. Inglés británico
 * (practise, do the washing-up, tell the time).
 *
 * **Fuera, por ambiguas** (valen dos de las opciones del mismo menú y el monstruo no sabría cuál quiere): do o take
 * an exam, a course o a quiz; make o take a decision; make o take notes; make o take a phone call; do o take
 * exercise; los verbos que admiten -ing y to sin cambiar el significado (like, love, hate, prefer, start, begin) y
 * need (need to do, need doing). Escrito a mano y revisado dos veces.
 */
import { T3, cosa, type MenuMonstruo, type Texto3 } from './tipos';

const E34 = ['e34'] as const;

/* ── Verbo + -ing o to ── */

const VE = 'e34-verbos';
const vIng = (v: string, ej: string) => cosa(VE, 'ing', `${v} …`, { id: v, resuelto: ej });
const vTo = (v: string, ej: string) => cosa(VE, 'to', `${v} …`, { id: v, resuelto: ej });
const vDos = (v: string, ej: string, nota: Texto3) => cosa(VE, 'dos', `${v} …`, { id: v, resuelto: ej, nota });

const verbos: MenuMonstruo = {
  id: VE, tramos: E34, tipo: 'palabras', nombre: 'Verbo + -ing o to', ejemplo: 'enjoy reading, want to go',
  categorias: [
    {
      id: 'ing', cartel: '+ -ING', antojo: 'I only eat verbs followed by -ing!', ejemplo: 'enjoy reading', ejemploId: `${VE}-enjoy`,
      regla: T3('Estos verbos van seguidos de -ing: enjoy reading.', 'Aquests verbs van seguits de -ing: enjoy reading.', 'These verbs are followed by -ing: enjoy reading.'),
    },
    {
      id: 'to', cartel: '+ TO', antojo: 'I only eat verbs followed by TO!', ejemplo: 'want to go', ejemploId: `${VE}-want`,
      regla: T3('Estos van seguidos de to + infinitivo: want to go.', 'Aquests van seguits de to + infinitiu: want to go.', 'These are followed by to + infinitive: want to go.'),
    },
    {
      id: 'dos', cartel: 'BOTH', antojo: 'I only eat verbs that take both, with a different meaning!', ejemplo: 'stop talking / stop to talk', ejemploId: `${VE}-stop`, cerrada: true,
      regla: T3('Admiten los dos, pero cambia el significado.', 'Admeten totes dues formes, però canvia el significat.', 'They take both, but the meaning changes.'),
    },
  ],
  cosas: [
    vIng('enjoy', 'enjoy reading'), vIng('avoid', 'avoid eating late'), vIng('finish', 'finish writing'), vIng('mind', 'mind waiting'),
    vIng('suggest', 'suggest going'), vIng('keep', 'keep trying'), vIng('practise', 'practise speaking'), vIng('imagine', 'imagine living'),
    vIng('consider', 'consider moving'), vIng('miss', 'miss playing'), vIng('admit', 'admit cheating'), vIng('deny', 'deny breaking it'),
    vIng('can’t stand', 'can’t stand waiting'), vIng('give up', 'give up trying'), vIng('risk', 'risk losing'), vIng('dislike', 'dislike getting up early'),
    vIng('fancy', 'fancy going out'),
    vTo('want', 'want to go'), vTo('decide', 'decide to stay'), vTo('hope', 'hope to win'), vTo('promise', 'promise to help'),
    vTo('agree', 'agree to meet'), vTo('refuse', 'refuse to answer'), vTo('plan', 'plan to travel'), vTo('learn', 'learn to swim'),
    vTo('offer', 'offer to help'), vTo('manage', 'manage to finish'), vTo('expect', 'expect to pass'), vTo('afford', 'afford to buy'),
    vTo('pretend', 'pretend to sleep'), vTo('seem', 'seem to know'), vTo('would like', 'would like to come'),
    vDos('stop', 'stop talking / stop to talk', T3(
      'stop talking: dejar de hablar. stop to talk: pararse para hablar.', 'stop talking: deixar de parlar. stop to talk: aturar-se per parlar.', 'stop talking: not talk any more. stop to talk: stop in order to talk.')),
    vDos('remember', 'remember doing / remember to do', T3(
      'remember doing: recordar lo hecho. remember to do: no olvidarse de hacerlo.', 'remember doing: recordar el que s’ha fet. remember to do: no oblidar-se de fer-ho.', 'remember doing: recall the past. remember to do: not forget to do it.')),
    vDos('forget', 'forget doing / forget to do', T3(
      'forget doing: olvidar lo que pasó. forget to do: olvidarse de hacerlo.', 'forget doing: oblidar el que va passar. forget to do: oblidar-se de fer-ho.', 'forget doing: forget a past event. forget to do: not do it.')),
    vDos('try', 'try doing / try to do', T3(
      'try doing: probar algo. try to do: intentar hacerlo.', 'try doing: provar una cosa. try to do: intentar fer-ho.', 'try doing: experiment with it. try to do: make an effort.')),
    vDos('regret', 'regret doing / regret to tell', T3(
      'regret doing: arrepentirse de lo hecho. regret to tell: lamentar decir algo.', 'regret doing: penedir-se del que s’ha fet. regret to tell: lamentar dir una cosa.', 'regret doing: be sorry about the past. regret to tell: be sorry to give news.')),
    vDos('go on', 'go on doing / go on to do', T3(
      'go on doing: seguir haciendo. go on to do: pasar a hacer otra cosa.', 'go on doing: continuar fent. go on to do: passar a fer una altra cosa.', 'go on doing: continue. go on to do: do something next.')),
    vDos('mean', 'mean doing / mean to do', T3(
      'mean doing: implicar. mean to do: tener la intención.', 'mean doing: implicar. mean to do: tenir la intenció.', 'mean doing: involve. mean to do: intend to.')),
  ],
};

/* ── FOR o SINCE ── */

const FS = 'e34-forsince';
const fs = (cat: 'for' | 'since', w: string, nota?: Texto3) => cosa(FS, cat, `… ${w}`, { id: w, resuelto: `${cat} ${w}`, nota });

const forSince: MenuMonstruo = {
  id: FS, tramos: E34, tipo: 'palabras', nombre: 'FOR o SINCE', ejemplo: 'for three years, since 2019',
  categorias: [
    {
      id: 'for', cartel: 'FOR', antojo: 'I only eat periods of time: FOR!', ejemplo: 'for a week',
      regla: T3('FOR + cuánto tiempo dura: for three years.', 'FOR + quant de temps dura: for three years.', 'FOR + how long it lasts: for three years.'),
    },
    {
      id: 'since', cartel: 'SINCE', antojo: 'I only eat starting points: SINCE!', ejemplo: 'since 2010',
      regla: T3('SINCE + cuándo empezó: since 2019.', 'SINCE + quan va començar: since 2019.', 'SINCE + when it started: since 2019.'),
    },
  ],
  cosas: [
    fs('for', 'three years'), fs('for', 'ages', T3('ages es un periodo (muchísimo tiempo): for ages.', 'ages és un període (moltíssim de temps): for ages.', 'ages is a period of time: for ages.')),
    fs('for', 'two weeks'), fs('for', 'a long time'), fs('for', 'ten minutes'), fs('for', 'a month'), fs('for', 'five days'),
    fs('for', 'an hour'), fs('for', 'a while', T3('a while es un rato, un periodo: for a while.', 'a while és una estona, un període: for a while.', 'a while is a period of time: for a while.')),
    fs('for', 'centuries'), fs('for', 'two hours'), fs('for', 'six months'), fs('for', 'a fortnight'), fs('for', 'half an hour'),
    fs('for', 'the whole day'),
    fs('since', '2019'), fs('since', 'Monday'),
    fs('since', 'last summer', T3('last summer es un momento, no cuánto dura: since last summer.', 'last summer és un moment, no quant dura: since last summer.', 'last summer is a point in time, not a length: since last summer.')),
    fs('since', 'I was a child', T3('Desde que pasó algo: since + una frase.', 'Des que va passar una cosa: since + una frase.', 'From when something happened: since + a clause.')),
    fs('since', 'Christmas'), fs('since', 'this morning'), fs('since', '8 o’clock'), fs('since', 'my birthday'), fs('since', 'January'),
    fs('since', 'yesterday'), fs('since', 'the start of term'), fs('since', 'we met'), fs('since', 'last week'),
    fs('since', 'lunchtime'), fs('since', 'I was born'),
  ],
};

/* ── MAKE, DO o TAKE ── */

const MD = 'e34-makedo';
const md = (cat: 'make' | 'do' | 'take', w: string, nota?: Texto3) => cosa(MD, cat, `… ${w}`, { id: w, resuelto: `${cat} ${w}`, nota });
const notaHacer = (es: string, ca: string, frase: string) => T3(
  `En castellano «${es}», pero en inglés ${frase}.`, `En català «${ca}», però en anglès ${frase}.`, `Not with make: ${frase}.`);

const makeDoTake: MenuMonstruo = {
  id: MD, tramos: E34, tipo: 'palabras', nombre: 'MAKE, DO o TAKE', ejemplo: 'make a mistake, do homework, take a photo',
  categorias: [
    {
      id: 'make', cartel: 'MAKE', antojo: 'I only eat things you MAKE!', ejemplo: 'make a sandwich',
      regla: T3('MAKE: crear o producir algo: make a cake, make a noise.', 'MAKE: crear o produir una cosa: make a cake, make a noise.', 'MAKE: create or produce something: make a cake, make a noise.'),
    },
    {
      id: 'do', cartel: 'DO', antojo: 'I only eat things you DO!', ejemplo: 'do the dishes',
      regla: T3('DO: tareas y actividades: do homework, do the shopping.', 'DO: tasques i activitats: do homework, do the shopping.', 'DO: tasks and activities: do homework, do the shopping.'),
    },
    {
      id: 'take', cartel: 'TAKE', antojo: 'I only eat things you TAKE!', ejemplo: 'take a taxi',
      regla: T3('TAKE: coger, tomar o llevarse: take a photo, take a break.', 'TAKE: agafar, prendre o endur-se: take a photo, take a break.', 'TAKE: get, have or use: take a photo, take a break.'),
    },
  ],
  cosas: [
    md('make', 'a mistake', T3('Cometer un error: make a mistake.', 'Cometre un error: make a mistake.', 'Not do a mistake: make a mistake.')),
    md('make', 'friends'), md('make', 'a cake'), md('make', 'a noise'), md('make', 'money'), md('make', 'a plan'), md('make', 'an effort'),
    md('make', 'progress'), md('make', 'a mess'), md('make', 'the bed'), md('make', 'a promise'), md('make', 'an excuse'), md('make', 'a wish'),
    md('make', 'a suggestion'),
    md('do', 'homework', T3('Los deberes: do homework (nunca make).', 'Els deures: do homework (mai make).', 'Not make homework: do homework.')),
    md('do', 'me a favour', notaHacer('hacer un favor', 'fer un favor', 'do me a favour')),
    md('do', 'the washing-up'), md('do', 'the shopping'), md('do', 'your best'), md('do', 'the housework'), md('do', 'research'),
    md('do', 'nothing'), md('do', 'damage'), md('do', 'the cooking'), md('do', 'the ironing'),
    md('take', 'a photo', notaHacer('hacer una foto', 'fer una foto', 'take a photo')),
    md('take', 'a break', notaHacer('hacer una pausa', 'fer una pausa', 'take a break')),
    md('take', 'a shower'), md('take', 'a bus'), md('take', 'a seat'), md('take', 'care'), md('take', 'a risk'), md('take', 'part'),
    md('take', 'place'), md('take', 'medicine'), md('take', 'your time'), md('take', 'a look'), md('take', 'turns'),
  ],
};

/* ── SAY o TELL ── */

const ST = 'e34-saytell';
const st = (cat: 'say' | 'tell', w: string, nota?: Texto3) => cosa(ST, cat, `… ${w}`, { id: w, resuelto: `${cat} ${w}`, nota });

const sayTell: MenuMonstruo = {
  id: ST, tramos: E34, tipo: 'palabras', nombre: 'SAY o TELL', ejemplo: 'say sorry, tell a story',
  categorias: [
    {
      id: 'say', cartel: 'SAY', antojo: 'I only eat things you SAY!', ejemplo: 'say good morning',
      regla: T3('SAY + las palabras que se dicen: say hello, say sorry.', 'SAY + les paraules que es diuen: say hello, say sorry.', 'SAY + the words you say: say hello, say sorry.'),
    },
    {
      id: 'tell', cartel: 'TELL', antojo: 'I only eat things you TELL!', ejemplo: 'tell a fairy tale',
      regla: T3('TELL + a quién, o una historia, la verdad, un chiste…', 'TELL + a qui, o una història, la veritat, un acudit…', 'TELL + a person, or a story, the truth, a joke…'),
    },
  ],
  cosas: [
    st('say', 'hello'), st('say', 'goodbye'), st('say', 'sorry'), st('say', 'thank you'), st('say', 'yes'), st('say', 'no'), st('say', 'please'),
    st('say', 'nothing'), st('say', 'a word'), st('say', 'a prayer'), st('say', 'goodnight'), st('say', 'well done'),
    st('say', 'happy birthday'), st('say', 'a few words'), st('say', 'excuse me'),
    st('say', 'cheese', T3('say cheese: lo que se dice al hacer una foto.', 'say cheese: el que es diu quan es fa una foto.', 'say cheese: what you say for a photo.')),
    st('tell', 'a story'),
    st('tell', 'the truth', T3('«Decir la verdad» es tell the truth (nunca say).', '«Dir la veritat» és tell the truth (mai say).', 'Not say the truth: tell the truth.')),
    st('tell', 'a lie', T3('«Decir una mentira» es tell a lie.', '«Dir una mentida» és tell a lie.', 'Not say a lie: tell a lie.')),
    st('tell', 'a joke'), st('tell', 'the time'), st('tell', 'the difference'), st('tell', 'a secret'),
    st('tell', 'me', T3('Con la persona detrás, tell: tell me (nunca say me).', 'Amb la persona darrere, tell: tell me (mai say me).', 'With a person after it, tell: tell me (never say me).')),
    st('tell', 'the class'), st('tell', 'your parents'), st('tell', 'someone'), st('tell', 'us'), st('tell', 'the teacher'),
    st('tell', 'a riddle'), st('tell', 'your friends'),
  ],
};

export const MENUS_E34: readonly MenuMonstruo[] = [verbos, forSince, makeDoTake, sayTell];
