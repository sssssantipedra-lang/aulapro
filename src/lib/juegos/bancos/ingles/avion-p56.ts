/**
 * «El avión de las frases», 5.º y 6.º de Primaria (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8): frases escritas a
 * mano en inglés británico, con **todas** sus ordenaciones válidas (`otras`), sus trampas con su regla
 * (`avion-reglas.ts`) y, en algunas, la palabra dorada (`dorada`: opcional; la frase vale con ella y sin ella, y `en`
 * son todas las ordenaciones con ella). Cinco focos: rutinas (presente con -s y adverbios de frecuencia), do y does,
 * el pasado, did, was y were, y comparar.
 *
 * Lo que se ha evitado a propósito: los complementos que pueden ir en tres sitios (sometimes, often) y las
 * comparaciones que valen al revés con las mismas palabras («a horse is bigger than an elephant» es inglés correcto);
 * donde quedan, el billete dice el orden (los dibujos en fila) y el patrón «empieza-billete» lo explica. Sin nombres de
 * personas.
 */
import { escribirFrase, type Billete, type FraseAvion, type TrampaCorta } from './avion-tipos';

const P56 = ['p56'] as const;
const F = (foco: string, id: string, frase: string, trampas: readonly TrampaCorta[], billete: Billete, extra: Parameters<typeof escribirFrase>[6] = {}) =>
  escribirFrase(P56, `p56-${foco}`, `p56-${id}`, frase, trampas, billete, extra);

const A = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '.', ...o });
const Q = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '?', ...o });
const AYER: Omit<Billete, 'marca'> = { cuando: 'ayer' };
/** Quién hace la frase, cuando es «he» o «she» (o un chico o una chica): el billete lo dice, sin nombres de personas. */
const NINO = 'per-nino', NINA = 'per-nina';
const freq = (adv: string, ej: string) => ({ regla: 'freq-antes', claves: [adv], ej });

/* ── Rutinas: presente con -s y adverbios de frecuencia ── */

const RUTINAS: FraseAvion[] = [
  F('rutinas', 'walks-school', 's:he | t:always | v:walks | l:to school', [['walk', '3sg', 'walks', 'he walks']], A({ dibujos: [{ id: NINO }, { id: 'esc-mochila' }], cuando: 'siempre' }),
    { patron: freq('always', 'he always walks') }),
  F('rutinas', 'breakfast', "s:I | t:usually | v:have | o:breakfast | t:at eight o'clock", [['has', 'no-3sg', 'have', 'I have']], A({ dibujos: [{ id: 'mat-reloj' }, { id: 'com-pan' }], cuando: 'normalmente' }),
    { otras: ["t:usually | s:I | v:have | o:breakfast | t:at eight o'clock", "t:at eight o'clock | s:I | t:usually | v:have | o:breakfast"], patron: freq('usually', 'I usually have') }),
  F('rutinas', 'never-meat', 's:she | t:never | v:eats | o:meat', [['eat', '3sg', 'eats', 'she eats'], ['eating', 'presente-cuando', 'eats']], A({ dibujos: [{ id: NINA }], cuando: 'nunca' }),
    { patron: freq('never', 'she never eats') }),
  F('rutinas', 'brother-saturdays', 's:my brother | v:plays | o:football | t:on Saturdays', [['play', '3sg', 'plays', 'my brother plays']], A({ dibujos: [{ id: NINO }, { id: 'dep-futbol' }] }),
    {
      otras: ['t:on Saturdays | s:my brother | v:plays | o:football'],
      dorada: { palabra: 'always', en: ['s:my brother | t:always | v:plays | o:football | t:on Saturdays', 't:on Saturdays | s:my brother | t:always | v:plays | o:football'] },
    }),
  F('rutinas', 'cinema', 's:we | t:often | v:go | l:to the cinema', [['goes', 'no-3sg', 'go', 'we go']], A({ dibujos: [{ id: 'val-amigos' }] }),
    { otras: ['s:we | v:go | l:to the cinema | t:often', 't:often | s:we | v:go | l:to the cinema'], patron: freq('often', 'we often go') }),
  F('rutinas', 'shop-opens', "s:the shop | v:opens | t:at nine o'clock", [['open', '3sg', 'opens', 'the shop opens']], A({ dibujos: [{ id: 'lug-tienda' }, { id: 'mat-reloj' }] }),
    { otras: ["t:at nine o'clock | s:the shop | v:opens"] }),
  F('rutinas', 'always-happy', 's:she | v:is | t:always | o:happy', [['are', 'be-persona', 'is']], A({ dibujos: [{ id: NINA }], cuando: 'siempre' }),
    { patron: { regla: 'freq-be', claves: ['always'], ej: 'she is always happy' } }),
  F('rutinas', 'never-late', 's:I | v:am | t:never | o:late | l:for school', [['is', 'be-persona', 'am']], A({ dibujos: [{ id: 'mat-reloj' }, { id: 'esc-mochila' }], cuando: 'nunca' }),
    { patron: { regla: 'freq-be', claves: ['never'], ej: 'I am never late' } }),
  F('rutinas', 'cat-sleeps', 's:my cat | v:sleeps | t:all day', [['sleep', '3sg', 'sleeps', 'my cat sleeps'], ['sleeping', 'presente-cuando', 'sleeps']], A({ dibujos: [{ id: 'ani-gato' }] }),
    { otras: ['t:all day | s:my cat | v:sleeps'] }),
  F('rutinas', 'watches-tv', 's:he | v:watches | o:TV | t:every evening', [['watch', '3sg', 'watches', 'he watches']], A({ dibujos: [{ id: NINO }, { id: 'tie-noche' }] }),
    { otras: ['t:every evening | s:he | v:watches | o:TV'] }),
  F('rutinas', 'bus-late', 's:the bus | t:usually | v:arrives | x:late', [['arrive', '3sg', 'arrives', 'the bus arrives']], A({ dibujos: [{ id: 'tra-autobus' }], cuando: 'normalmente' }),
    { otras: ['t:usually | s:the bus | v:arrives | x:late'], patron: freq('usually', 'the bus usually arrives') }),
  F('rutinas', 'fish-mondays', 's:we | t:never | v:eat | o:fish | t:on Mondays', [['eats', 'no-3sg', 'eat', 'we eat']], A({ dibujos: [{ id: 'com-pescado' }], cuando: 'nunca' }),
    { otras: ['t:on Mondays | s:we | t:never | v:eat | o:fish'], patron: freq('never', 'we never eat') }),
  F('rutinas', 'dad-bus', 's:my dad | v:goes | l:to work | x:by bus', [['go', '3sg', 'goes', 'my dad goes']], A({ dibujos: [{ id: 'tra-autobus' }] }),
    {
      otras: ['s:my dad | v:goes | x:by bus | l:to work'],
      dorada: {
        palabra: 'usually',
        en: [
          's:my dad | t:usually | v:goes | l:to work | x:by bus', 't:usually | s:my dad | v:goes | l:to work | x:by bus',
          's:my dad | t:usually | v:goes | x:by bus | l:to work', 't:usually | s:my dad | v:goes | x:by bus | l:to work',
        ],
      },
    }),
  F('rutinas', 'teeth', 's:she | v:brushes | o:her teeth | t:twice a day', [['brush', '3sg', 'brushes', 'she brushes']], A({ dibujos: [{ id: 'cue-dientes' }] }),
    { otras: ['t:twice a day | s:she | v:brushes | o:her teeth'], dorada: { palabra: 'always', en: ['s:she | t:always | v:brushes | o:her teeth | t:twice a day'] } }),
  F('rutinas', 'snows', 's:it | t:usually | v:snows | t:in winter', [['snow', '3sg', 'snows', 'it snows']], A({ dibujos: [{ id: 'nat-copo' }], cuando: 'normalmente' }),
    { otras: ['t:in winter | s:it | t:usually | v:snows', 't:usually | s:it | v:snows | t:in winter'], patron: freq('usually', 'it usually snows') }),
  F('rutinas', 'homework', 's:I | t:always | v:do | o:my homework', [['does', 'no-3sg', 'do', 'I do'], ['doing', 'presente-cuando', 'do']], A({ dibujos: [{ id: 'esc-cuaderno' }], cuando: 'siempre' }),
    { patron: freq('always', 'I always do') }),
  F('rutinas', 'teacher-shouts', 's:the teacher | t:never | v:shouts', [['shout', '3sg', 'shouts', 'the teacher shouts'], ['shouting', 'presente-cuando', 'shouts']], A({ dibujos: [{ id: 'pro-docente' }], cuando: 'nunca' }),
    { patron: freq('never', 'the teacher never shouts') }),
  F('rutinas', 'lunch', 's:he | t:usually | v:has | o:lunch | l:at school', [['have', '3sg', 'has', 'he has']], A({ dibujos: [{ id: NINO }, { id: 'hog-cubiertos' }], cuando: 'normalmente' }),
    { otras: ['t:usually | s:he | v:has | o:lunch | l:at school'], patron: freq('usually', 'he usually has') }),
  F('rutinas', 'tennis-sunday', 's:my friends | v:play | o:tennis | t:every Sunday', [['plays', 'no-3sg', 'play', 'my friends play']], A({ dibujos: [{ id: 'val-amigos' }, { id: 'dep-tenis' }] }),
    { otras: ['t:every Sunday | s:my friends | v:play | o:tennis'] }),
  F('rutinas', 'cat-milk', 's:my cat | v:drinks | o:milk | t:every morning', [['drink', '3sg', 'drinks', 'my cat drinks']], A({ dibujos: [{ id: 'ani-gato' }], cuando: 'cada-dia' }),
    { otras: ['t:every morning | s:my cat | v:drinks | o:milk'] }),
];

/* ── do y does: preguntas y negaciones en presente ── */

const pDo = (claves: string[], ej: string) => ({ regla: 'pregunta-do', claves, ej });
const pWh = (claves: string[], ej: string) => ({ regla: 'pregunta-wh', claves, ej });

const DO: FraseAvion[] = [
  F('do', 'brother-football', 'v:does | s:your brother | v:play | o:football', [['plays', 'does-base', 'play', 'does your brother play']], Q({ dibujos: [{ id: NINO }, { id: 'dep-futbol' }] }),
    { patron: pDo(['your', 'brother'], 'Does your brother play football?') }),
  F('do', 'milk', "s:she | v:doesn't like | o:milk", [['likes', 'does-base', 'like', "she doesn't like"]], A({ dibujos: [{ id: NINA }], cara: 'no' }),
    { dorada: { palabra: 'really', en: ["s:she | x:really | v:doesn't like | o:milk", "s:she | v:doesn't | x:really | v:like | o:milk"] } }),
  F('do', 'big-house', 'v:do | s:they | v:live | l:in a big house', [['does', 'do-does', 'do']], Q({ dibujos: [{ id: 'lug-casa' }] }),
    { patron: pDo(['they'], 'Do they live in a big house?') }),
  F('do', 'where-live', 'x:where | v:does | s:he | v:live', [['lives', 'does-base', 'live', 'where does he live']], Q({ dibujos: [{ id: NINO }] }),
    { patron: pWh(['does', 'he'], 'Where does he live?') }),
  F('do', 'film-start', 'x:what time | v:does | s:the film | v:start', [['starts', 'does-base', 'start', 'does the film start']], Q({ dibujos: [{ id: 'mat-reloj' }] }),
    { patron: pWh(['does'], 'What time does the film start?') }),
  F('do', 'no-meat', "s:I | v:don't eat | o:meat", [["doesn't", 'do-does', "don't"]], A({ cara: 'no' })),
  F('do', 'chocolate', 'v:do | s:you | v:like | o:chocolate', [['does', 'do-does', 'do']], Q({ dibujos: [{ id: 'com-tarta' }] }),
    { patron: pDo(['you'], 'Do you like chocolate?'), dorada: { palabra: 'really', en: ['v:do | s:you | x:really | v:like | o:chocolate'] } }),
  F('do', 'dog-bedroom', "s:my dog | v:doesn't sleep | l:in my bedroom", [['sleeps', 'does-base', 'sleep', "doesn't sleep"]], A({ dibujos: [{ id: 'ani-perro' }] })),
  F('do', 'rain-winter', 'v:does | s:it | v:rain | x:a lot | t:in winter', [['rains', 'does-base', 'rain', 'does it rain']], Q({ dibujos: [{ id: 'nat-lluvia' }] }),
    { otras: ['t:in winter | v:does | s:it | v:rain | x:a lot'], patron: pDo(['it'], 'Does it rain a lot in winter?') }),
  F('do', 'sundays', "s:we | v:don't go | l:to school | t:on Sundays", [["doesn't", 'do-does', "don't"]], A({ dibujos: [{ id: 'esc-mochila' }] }),
    { otras: ["t:on Sundays | s:we | v:don't go | l:to school"] }),
  F('do', 'how-school', 'x:how | v:do | s:you | v:get | l:to school', [['does', 'do-does', 'do']], Q({ dibujos: [{ id: 'esc-autobus' }] }),
    { patron: pWh(['do', 'you'], 'How do you get to school?') }),
  F('do', 'guitar', "s:he | v:doesn't play | o:the guitar", [['plays', 'does-base', 'play', "he doesn't play"]], A({ dibujos: [{ id: NINO }, { id: 'mus-guitarra' }] })),
  F('do', 'mum-hospital', 'v:does | s:your mum | v:work | l:in a hospital', [['works', 'does-base', 'work', 'does your mum work']], Q({ dibujos: [{ id: 'lug-hospital' }] }),
    { patron: pDo(['your', 'mum'], 'Does your mum work in a hospital?') }),
  F('do', 'spiders', "s:they | v:don't like | o:spiders", [["doesn't", 'do-does', "don't"], ['likes', 'does-base', 'like', "they don't like"]], A({ dibujos: [{ id: 'val-amigos' }], cara: 'no' }),
    { dorada: { palabra: 'really', en: ["s:they | x:really | v:don't like | o:spiders", "s:they | v:don't | x:really | v:like | o:spiders"] } }),
  F('do', 'panda', 'x:what | v:does | s:a panda | v:eat', [['eats', 'does-base', 'eat', 'does a panda eat']], Q(),
    { patron: pWh(['does'], 'What does a panda eat?') }),
  F('do', 'piano', 'v:do | s:you | v:play | o:the piano', [['plays', 'does-base', 'play', 'do you play'], ['does', 'do-does', 'do']], Q({ dibujos: [{ id: 'mus-piano' }] }),
    { patron: pDo(['you'], 'Do you play the piano?') }),
  F('do', 'shop-sundays', "s:the shop | v:doesn't open | t:on Sundays", [['opens', 'does-base', 'open', "doesn't open"]], A({ dibujos: [{ id: 'lug-tienda' }] }),
    { otras: ["t:on Sundays | s:the shop | v:doesn't open"] }),
  F('do', 'french', 'v:does | s:she | v:speak | o:French', [['speaks', 'does-base', 'speak', 'does she speak'], ['do', 'do-does', 'does']], Q({ dibujos: [{ id: NINA }] }),
    { patron: pDo(['she'], 'Does she speak French?') }),
  F('do', 'answer', "s:I | v:don't know | o:the answer", [["doesn't", 'do-does', "don't"], ['knows', 'does-base', 'know', "I don't know"]], A({ dibujos: [{ id: 'esc-pizarra' }] })),
  F('do', 'penguins', 'x:where | v:do | s:penguins | v:live', [['does', 'do-does', 'do'], ['lives', 'does-base', 'live', 'where do penguins live']], Q({ dibujos: [{ id: 'ani-pinguino' }] }),
    { patron: pWh(['do', 'penguins'], 'Where do penguins live?') }),
];

/* ── El pasado: lo que pasó ── */

const PASADO: FraseAvion[] = [
  F('pasado', 'beach', 's:we | v:went | l:to the beach | t:yesterday', [['goed', 'pasado-irr', 'went', 'go, went'], ['go', 'pasado-cuando', 'went']], A({ ...AYER, dibujos: [{ id: 'lug-playa' }] }),
    { otras: ['t:yesterday | s:we | v:went | l:to the beach'] }),
  F('pasado', 'tennis', 's:she | v:played | o:tennis | t:last Saturday', [['plays', 'pasado-cuando', 'played']], A({ ...AYER, dibujos: [{ id: NINA }, { id: 'dep-tenis' }] }),
    { otras: ['t:last Saturday | s:she | v:played | o:tennis'] }),
  F('pasado', 'grandparents', 's:I | v:visited | o:my grandparents | t:last summer', [['visit', 'pasado-cuando', 'visited']], A({ ...AYER, dibujos: [{ id: 'per-abuela' }, { id: 'per-abuelo' }] }),
    { otras: ['t:last summer | s:I | v:visited | o:my grandparents'] }),
  F('pasado', 'pizza', 's:they | v:ate | o:pizza | x:for dinner', [['eated', 'pasado-irr', 'ate', 'eat, ate'], ['eat', 'pasado-cuando', 'ate']], A({ ...AYER, dibujos: [{ id: 'mat-pizza' }] }),
    {
      otras: ['x:for dinner | s:they | v:ate | o:pizza'],
      dorada: {
        palabra: 'yesterday',
        en: [
          't:yesterday | s:they | v:ate | o:pizza | x:for dinner', 's:they | v:ate | o:pizza | x:for dinner | t:yesterday',
          'x:for dinner | s:they | v:ate | o:pizza | t:yesterday', 't:yesterday | x:for dinner | s:they | v:ate | o:pizza',
        ],
      },
    }),
  F('pasado', 'shark', 's:he | v:saw | o:a big shark', [['see', 'pasado-cuando', 'saw']], A({ ...AYER, dibujos: [{ id: 'ani-tiburon' }] }),
    { patron: { regla: 'adj-antes', claves: ['big', 'shark'], ej: 'a big shark' } }),
  F('pasado', 'dog-ran', 's:my dog | v:ran | l:in the park', [['runned', 'pasado-irr', 'ran', 'run, ran']], A({ ...AYER, dibujos: [{ id: 'ani-perro' }, { id: 'lug-parque' }] })),
  F('pasado', 'film', 's:we | v:watched | o:a film | t:last night', [['watch', 'pasado-cuando', 'watched']], A({ ...AYER, dibujos: [{ id: 'tie-noche' }] }),
    { otras: ['t:last night | s:we | v:watched | o:a film'] }),
  F('pasado', 'baby', 's:the baby | v:cried | t:all night', [['cries', 'pasado-cuando', 'cried']], A({ ...AYER, dibujos: [{ id: 'tie-noche' }] }),
    { otras: ['t:all night | s:the baby | v:cried'] }),
  F('pasado', 'bike', 's:I | v:bought | o:a new bike', [['buyed', 'pasado-irr', 'bought', 'buy, bought'], ['buy', 'pasado-cuando', 'bought']], A({ ...AYER, dibujos: [{ id: 'tra-bicicleta' }] }),
    { patron: { regla: 'adj-antes', claves: ['new', 'bike'], ej: 'a new bike' } }),
  F('pasado', 'letter', 's:she | v:wrote | o:a letter | x:to her friend', [['writed', 'pasado-irr', 'wrote', 'write, wrote'], ['write', 'pasado-cuando', 'wrote']], A({ ...AYER, dibujos: [{ id: 'idi-carta' }] })),
  F('pasado', 'station', 's:they | v:arrived | l:at the station', [['arrive', 'pasado-cuando', 'arrived']], A({ ...AYER, dibujos: [{ id: 'tra-tren' }] })),
  F('pasado', 'great-time', 's:we | v:had | o:a great time', [['haved', 'pasado-irr', 'had', 'have, had'], ['have', 'pasado-cuando', 'had']], A({ ...AYER, dibujos: [{ id: 'val-amigos' }] }),
    { dorada: { palabra: 'really', en: ['s:we | v:had | o:a really great time', 's:we | x:really | v:had | o:a great time'] } }),
  F('pasado', 'keys', 's:he | v:found | o:his keys | l:under the bed', [['finded', 'pasado-irr', 'found', 'find, found'], ['find', 'pasado-cuando', 'found']], A({ ...AYER, dibujos: [{ id: 'obj-llave', n: 2 }] }),
    { otras: ['l:under the bed | s:he | v:found | o:his keys'] }),
  F('pasado', 'swam', 's:I | v:swam | l:in the sea | t:last summer', [['swimmed', 'pasado-irr', 'swam', 'swim, swam'], ['swim', 'pasado-cuando', 'swam']], A(AYER),
    { otras: ['t:last summer | s:I | v:swam | l:in the sea'] }),
  F('pasado', 'dinosaurs', 's:the dinosaurs | v:lived | t:a long time ago', [['live', 'pasado-cuando', 'lived']], A({ ...AYER, dibujos: [{ id: 'his-dinosaurio', n: 2 }] }),
    { otras: ['t:a long time ago | s:the dinosaurs | v:lived'] }),
  F('pasado', 'drank-milk', 's:my sister | v:drank | o:all the milk', [['drinked', 'pasado-irr', 'drank', 'drink, drank']], A({ ...AYER, dibujos: [{ id: NINA }] })),
  F('pasado', 'football', 's:we | v:played | o:football | t:after school', [['play', 'pasado-cuando', 'played']], A({ ...AYER, dibujos: [{ id: 'dep-futbol' }] }),
    { otras: ['t:after school | s:we | v:played | o:football'] }),
  F('pasado', 'photos', 's:she | v:took | o:a lot of photos', [['taked', 'pasado-irr', 'took', 'take, took']], A({ ...AYER, dibujos: [{ id: 'tec-camara' }] })),
  F('pasado', 'cake', 's:I | v:made | o:a cake | t:yesterday', [['maked', 'pasado-irr', 'made', 'make, made'], ['make', 'pasado-cuando', 'made']], A({ ...AYER, dibujos: [{ id: 'com-tarta' }] }),
    { otras: ['t:yesterday | s:I | v:made | o:a cake'] }),
];

/* ── did, was y were: preguntas y negaciones en pasado ── */

const pDid = (claves: string[], ej: string) => ({ regla: 'pregunta-did', claves, ej });
const pWas = (claves: string[], ej: string) => ({ regla: 'pregunta-was', claves, ej });

const DID: FraseAvion[] = [
  F('did', 'museum', 'v:did | s:they | v:visit | o:the museum', [['visited', 'did-base', 'visit', 'did they visit'], ['visits', 'did-base', 'visit', 'did they visit']], Q({ ...AYER, dibujos: [{ id: 'his-anfora' }] }),
    { patron: pDid(['they'], 'Did they visit the museum?') }),
  F('did', 'fridge', "v:there wasn't | o:any milk | l:in the fridge", [["weren't", 'there-was-nc', "wasn't", "there wasn't any milk"]], A(AYER),
    { otras: ["l:in the fridge | v:there wasn't | o:any milk"] }),
  F('did', 'see-film', "s:I | v:didn't see | o:the film", [['saw', 'did-base', 'see', "I didn't see"], ['sees', 'did-base', 'see', "I didn't see"]], A(AYER)),
  F('did', 'holiday', 'x:where | v:did | s:you | v:go | x:on holiday', [['went', 'did-base', 'go', 'where did you go']], Q({ ...AYER, dibujos: [{ id: 'est-verano' }] }),
    { patron: pWh(['did', 'you'], 'Where did you go on holiday?') }),
  F('did', 'at-home', 'v:were | s:you | l:at home | t:yesterday', [['was', 'was-were', 'were']], Q({ ...AYER, dibujos: [{ id: 'lug-casa' }] }),
    { patron: pWas(['you'], 'Were you at home yesterday?') }),
  F('did', 'cold', 's:it | v:was | o:cold | t:last night', [['were', 'was-were', 'was']], A({ ...AYER, dibujos: [{ id: 'est-invierno' }, { id: 'tie-noche' }] }),
    { otras: ['t:last night | s:it | v:was | o:cold'], dorada: { palabra: 'very', en: ['s:it | v:was | o:very cold | t:last night', 't:last night | s:it | v:was | o:very cold'] } }),
  F('did', 'three-dogs', 'v:there were | o:three dogs | l:in the garden', [['was', 'there-was', 'were']], A({ ...AYER, dibujos: [{ id: 'ani-perro', n: 3 }] }),
    { otras: ['l:in the garden | v:there were | o:three dogs'] }),
  F('did', 'school', "s:she | v:didn't go | l:to school", [['went', 'did-base', 'go', "she didn't go"]], A({ ...AYER, dibujos: [{ id: NINA }, { id: 'esc-mochila' }] })),
  F('did', 'like-film', 'v:did | s:you | v:like | o:the film', [['liked', 'did-base', 'like', 'did you like']], Q(AYER),
    { patron: pDid(['you'], 'Did you like the film?') }),
  F('did', 'tired', 's:we | v:were | o:very tired', [['was', 'was-were', 'were']], A({ ...AYER, dibujos: [{ id: 'val-amigos' }, { id: 'per-nino-durmiendo' }] })),
  F('did', 'cat-house', 'v:was there | o:a cat | l:in the house', [['were', 'there-was', 'was']], Q({ ...AYER, dibujos: [{ id: 'ani-gato' }] }),
    { patron: pWas(['there'], 'Was there a cat in the house?') }),
  F('did', 'dinner', "s:he | v:didn't eat | o:his dinner", [['ate', 'did-base', 'eat', "he didn't eat"], ['eats', 'did-base', 'eat', "he didn't eat"]], A({ ...AYER, dibujos: [{ id: NINO }, { id: 'hog-cubiertos' }] })),
  F('did', 'weekend', 'x:what | v:did | s:you | v:do | t:last weekend', [['done', 'did-base', 'do', 'what did you do']], Q(AYER),
    { patron: pWh(['did', 'you'], 'What did you do last weekend?') }),
  F('did', 'shops', "s:the shops | v:weren't | o:open", [["wasn't", 'was-were', "weren't"]], A({ ...AYER, dibujos: [{ id: 'lug-tienda', n: 2 }] })),
  F('did', 'rain', 'v:did | s:it | v:rain | t:yesterday', [['rained', 'did-base', 'rain', 'did it rain']], Q({ ...AYER, dibujos: [{ id: 'nat-lluvia' }] }),
    { patron: pDid(['it'], 'Did it rain yesterday?') }),
  F('did', 'monday', "s:I | v:wasn't | l:at school | t:on Monday", [["weren't", 'was-were', "wasn't"]], A({ ...AYER, dibujos: [{ id: 'esc-mochila' }] }),
    { otras: ["t:on Monday | s:I | v:wasn't | l:at school"] }),
  F('did', 'match', "s:they | v:didn't win | o:the match", [['won', 'did-base', 'win', "they didn't win"], ['wins', 'did-base', 'win', "they didn't win"]], A({ ...AYER, dibujos: [{ id: 'dep-futbol' }] })),
  F('did', 'angry', 'v:was | s:your teacher | o:angry', [['were', 'was-were', 'was']], Q({ ...AYER, dibujos: [{ id: 'pro-docente' }] }),
    { patron: pWas(['your', 'teacher'], 'Was your teacher angry?') }),
  F('did', 'children-park', "v:there weren't | o:any children | l:in the park", [["wasn't", 'there-was', "weren't"]], A({ ...AYER, dibujos: [{ id: 'lug-parque' }] }),
    { otras: ["l:in the park | v:there weren't | o:any children"] }),
];

/* ── Comparar: comparativos y superlativos ── */

/** Dos dibujos en el orden de la frase (el primero, el de quien habla la frase). */
const dos = (a: string, b: string): Billete => ({ marca: '.', dibujos: [{ id: a, tam: 'grande' }, { id: b, tam: 'pequeno' }] });
const empieza = (claves: string[], ej: string) => ({ regla: 'empieza-billete', claves, ej });

const COMPARAR: FraseAvion[] = [
  F('comparar', 'elephant-horse', 's:an elephant | v:is | o:bigger than a horse', [['more', 'comp-er', 'bigger', 'bigger than']], dos('ani-elefante', 'ani-caballo'),
    { patron: empieza(['a', 'horse'], 'an elephant is bigger than a horse'), dorada: { palabra: 'much', en: ['s:an elephant | v:is | o:much bigger than a horse'] } }),
  F('comparar', 'taller', 's:I | v:am | o:taller than my brother', [['more', 'comp-er', 'taller', 'taller than']], A()),
  F('comparar', 'careful', 's:my sister | v:is | o:more careful than me', [['carefuller', 'comp-more', 'more', 'more careful'], ['that', 'comp-than', 'than', 'more careful than me']], A()),
  F('comparar', 'older', 's:I | v:am | o:older than you', [['more', 'comp-er', 'older', 'older than'], ['that', 'comp-than', 'than', 'older than you']], A()),
  F('comparar', 'faster', 's:you | v:are | o:faster than me', [['more', 'comp-er', 'faster', 'faster than'], ['that', 'comp-than', 'than', 'faster than me']], A({ dibujos: [{ id: 'dep-zapatillas' }] })),
  F('comparar', 'whale', 's:the blue whale | v:is | o:the biggest animal', [['most', 'sup-est', 'biggest', 'the biggest']], A({ dibujos: [{ id: 'ani-ballena' }] }),
    { otras: ['o:the biggest animal | v:is | s:the blue whale'] }),
  F('comparar', 'best-player', 's:she | v:is | o:the best player | l:in the team', [['goodest', 'sup-irr', 'best']], A({ dibujos: [{ id: 'esc-medalla' }] })),
  F('comparar', 'expensive', 's:this | v:is | o:the most expensive car', [['expensivest', 'sup-most', 'most', 'the most expensive']], A({ dibujos: [{ id: 'tra-coche' }] })),
  F('comparar', 'heavier', 's:this box | v:is | o:heavier than me', [['heavyer', 'comp-y', 'heavier', 'heavier than'], ['more', 'comp-er', 'heavier', 'heavier than']], A({ dibujos: [{ id: 'mat-balanza' }] })),
  F('comparar', 'younger', 's:we | v:are | o:younger than them', [['more', 'comp-er', 'younger', 'younger than'], ['that', 'comp-than', 'than', 'younger than them']], A()),
  F('comparar', 'hotter', 's:today | v:is | o:hotter than yesterday', [['hoter', 'comp-doble', 'hotter', 'hotter than'], ['that', 'comp-than', 'than', 'hotter than yesterday']], A({ dibujos: [{ id: 'nat-sol' }] })),
  F('comparar', 'maths', 's:she | v:is | o:better | x:at maths | o:than me', [['gooder', 'comp-irr', 'better']], A({ dibujos: [{ id: 'esc-calculadora' }] }),
    { otras: ['s:she | v:is | o:better than me | x:at maths'] }),
  F('comparar', 'worst-day', 's:this | v:is | o:the worst day | x:of my life', [['baddest', 'sup-irr', 'worst']], A()),
  // El guepardo es el animal más rápido **en tierra** (el halcón peregrino, en el aire)
  F('comparar', 'cheetah', 's:the cheetah | v:is | o:the fastest land animal', [['most', 'sup-est', 'fastest', 'the fastest'], ['faster', 'sup-est', 'fastest', 'the fastest']], A(),
    { otras: ['o:the fastest land animal | v:is | s:the cheetah'] }),
  F('comparar', 'everest', 's:Everest | v:is | o:the highest mountain | l:in the world', [['most', 'sup-est', 'highest', 'the highest']], A({ dibujos: [{ id: 'nat-montana' }] }),
    { otras: ['o:the highest mountain | l:in the world | v:is | s:Everest'] }),
  F('comparar', 'careful-you', 's:I | v:am | o:more careful than you', [['carefuller', 'comp-more', 'more', 'more careful']], A()),
  F('comparar', 'snail-rabbit', 's:a snail | v:is | o:slower than a rabbit', [['more', 'comp-er', 'slower', 'slower than']], dos('ani-caracol', 'ani-conejo'),
    { patron: empieza(['rabbit'], 'a snail is slower than a rabbit'), dorada: { palabra: 'much', en: ['s:a snail | v:is | o:much slower than a rabbit'] } }),
  F('comparar', 'giraffe', 's:the giraffe | v:is | o:the tallest animal', [['most', 'sup-est', 'tallest', 'the tallest'], ['taller', 'sup-est', 'tallest', 'the tallest']], A({ dibujos: [{ id: 'ani-jirafa' }] }),
    { otras: ['o:the tallest animal | v:is | s:the giraffe'] }),
  F('comparar', 'funniest', 's:you | v:are | o:the funniest person | l:in my class', [['funnyest', 'comp-y', 'funniest', 'the funniest']], A()),
  F('comparar', 'bike-car', 's:a bike | v:is | o:cheaper than a car', [['more', 'comp-er', 'cheaper', 'cheaper than']], dos('tra-bicicleta', 'tra-coche'),
    { patron: empieza(['car'], 'a bike is cheaper than a car'), dorada: { palabra: 'much', en: ['s:a bike | v:is | o:much cheaper than a car'] } }),
];

export const FRASES_P56: readonly FraseAvion[] = [...RUTINAS, ...DO, ...PASADO, ...DID, ...COMPARAR];
