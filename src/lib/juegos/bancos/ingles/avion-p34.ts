/**
 * «El avión de las frases», 3.º y 4.º de Primaria (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8): frases escritas a
 * mano en inglés británico, con **todas** sus ordenaciones válidas (`otras`) y sus trampas con su regla
 * (`avion-reglas.ts`). Cinco focos: have got y has got, can y can't, there is y there are, lo que pasa ahora (presente
 * continuo) y dónde está (preposiciones de lugar, con la escena dibujada en el billete).
 *
 * Cómo se leen: «s:she | v:has got | o:a dog» son los trozos con su función (quién, hace, qué, dónde, cuándo); las
 * trampas, `[palabra, regla, buena, ejemplo]`. Una trampa nunca forma otra frase válida con las demás palabras, o el
 * billete la descarta (cuántos hay, dónde está). Sin nombres de personas.
 */
import { escribirFrase, type Billete, type FraseAvion, type TrampaCorta } from './avion-tipos';

const P34 = ['p34'] as const;
const F = (foco: string, id: string, frase: string, trampas: readonly TrampaCorta[], billete: Billete, extra: Parameters<typeof escribirFrase>[6] = {}) =>
  escribirFrase(P34, `p34-${foco}`, `p34-${id}`, frase, trampas, billete, extra);

const Q = (dibujos?: Billete['dibujos']): Billete => ({ marca: '?', ...(dibujos ? { dibujos } : {}) });
const A = (dibujos?: Billete['dibujos']): Billete => ({ marca: '.', ...(dibujos ? { dibujos } : {}) });
const adj = (a: string, n: string, ej: string) => ({ patron: { regla: 'adj-antes', claves: [a, n], ej } });
/** «a book»: el dibujo de un solo libro (el de «esc-libro» es una pila, y con «there is» diría lo contrario). */
const LIBRO = 'cue-libro-magico';

/* ── have got y has got ── */

const HAVE: FraseAvion[] = [
  F('have', 'she-dog', 's:she | v:has got | o:a dog', [['have', 'has-got', 'has']], A([{ id: 'ani-perro' }])),
  F('have', 'i-cats', 's:I | v:have got | o:two cats', [['has', 'have-got', 'have'], ['cat', 'plural-s', 'cats', 'two cats']], A([{ id: 'ani-gato', n: 2 }])),
  F('have', 'he-bike', 's:he | v:has got | o:a red bike', [['have', 'has-got', 'has'], ['bikes', 'singular', 'bike', 'a red bike']], A([{ id: 'tra-bicicleta' }]), adj('red', 'bike', 'a red bike')),
  F('have', 'we-house', 's:we | v:have got | o:a big house', [['has', 'have-got', 'have']], A([{ id: 'lug-casa' }]), adj('big', 'house', 'a big house')),
  F('have', 'they-rabbits', 's:they | v:have got | o:three rabbits', [['has', 'have-got', 'have'], ['rabbit', 'plural-s', 'rabbits', 'three rabbits']], A([{ id: 'ani-conejo', n: 3 }])),
  F('have', 'it-legs', 's:it | v:has got | o:four legs', [['have', 'has-got', 'has'], ['leg', 'plural-s', 'legs', 'four legs']], A([{ id: 'ani-perro' }])),
  F('have', 'has-she-cat', 'v:has | s:she | v:got | o:a cat', [['have', 'has-got', 'has']], Q([{ id: 'ani-gato' }]),
    { patron: { regla: 'pregunta-has', claves: ['has', 'she'], ej: 'Has she got a cat?' } }),
  F('have', 'have-you-case', 'v:have | s:you | v:got | o:a pencil case', [['has', 'have-got', 'have']], Q([{ id: 'esc-estuche' }]),
    { patron: { regla: 'pregunta-has', claves: ['have', 'you'], ej: 'Have you got a pencil case?' } }),
  F('have', 'has-sister-bike', 'v:has | s:your sister | v:got | o:a bike', [['have', 'has-got', 'has']], Q([{ id: 'tra-bicicleta' }]),
    { patron: { regla: 'pregunta-has', claves: ['has', 'your', 'sister'], ej: 'Has your sister got a bike?' } }),
  F('have', 'i-computer', "s:I | v:haven't got | o:a computer", [["hasn't", 'have-got', "haven't"]], A()),
  F('have', 'she-brother', "s:she | v:hasn't got | o:a brother", [["haven't", 'has-got', "hasn't"]], A()),
  F('have', 'he-eyes', 's:he | v:has got | o:blue eyes', [['have', 'has-got', 'has'], ['eye', 'plural-s', 'eyes', 'blue eyes']], A([{ id: 'cue-ojo', n: 2 }]), adj('blue', 'eyes', 'blue eyes')),
  // Lo que dice la frase se ve en el dibujo: las orejas grandes del perro y la cola larga del gato
  F('have', 'dog-ears', 's:my dog | v:has got | o:big ears', [['have', 'has-got', 'has'], ['ear', 'plural-s', 'ears', 'big ears']], A([{ id: 'ani-perro' }]), adj('big', 'ears', 'big ears')),
  F('have', 'we-pet', "s:we | v:haven't got | o:a pet", [["hasn't", 'have-got', "haven't"]], A()),
  F('have', 'have-they-garden', 'v:have | s:they | v:got | o:a garden', [['has', 'have-got', 'have']], Q(),
    { patron: { regla: 'pregunta-has', claves: ['have', 'they'], ej: 'Have they got a garden?' } }),
  F('have', 'cat-tail', 's:the cat | v:has got | o:a long tail', [['have', 'has-got', 'has'], ['tails', 'singular', 'tail', 'a long tail']], A([{ id: 'ani-gato' }]), adj('long', 'tail', 'a long tail')),
  F('have', 'i-new-bike', 's:I | v:have got | o:a new bike', [['has', 'have-got', 'have'], ['an', 'a-consonante', 'a', 'a new bike']], A([{ id: 'tra-bicicleta' }]), adj('new', 'bike', 'a new bike')),
  F('have', 'has-it-wings', 'v:has | s:it | v:got | o:wings', [['have', 'has-got', 'has'], ['wing', 'plural-s', 'wings', 'has it got wings']], Q([{ id: 'ani-pajaro' }]),
    { patron: { regla: 'pregunta-has', claves: ['has', 'it'], ej: 'Has it got wings?' } }),
  F('have', 'we-garden', 's:we | v:have got | o:a small garden', [['has', 'have-got', 'have']], A(), adj('small', 'garden', 'a small garden')),
  F('have', 'he-hasnt-car', "s:he | v:hasn't got | o:a car", [["haven't", 'has-got', "hasn't"], ['cars', 'singular', 'car', 'a car']], A()),
];

/* ── can y can't ── */

const CAN: FraseAvion[] = [
  F('can', 'you-swim', 'v:can | s:you | v:swim', [['swimming', 'can-base', 'swim', 'can you swim']], Q(),
    { patron: { regla: 'pregunta-can', claves: ['can', 'you'], ej: 'Can you swim?' } }),
  F('can', 'i-bike', 's:I | v:can ride | o:a bike', [['riding', 'can-base', 'ride', 'can ride']], A([{ id: 'tra-bicicleta' }])),
  F('can', 'she-piano', "s:she | v:can't play | o:the piano", [['plays', 'can-base', 'play', "can't play"]], A([{ id: 'mus-piano' }])),
  F('can', 'birds-fly', 's:birds | v:can fly', [['flying', 'can-base', 'fly', 'can fly'], ['bird', 'plural-s', 'birds', 'birds can fly']], A([{ id: 'ani-pajaro', n: 3 }])),
  F('can', 'fish-trees', "s:fish | v:can't climb | o:trees", [['climbing', 'can-base', 'climb', "can't climb"]], A([{ id: 'ani-pez' }, { id: 'nat-arbol' }])),
  F('can', 'he-guitar', 'v:can | s:he | v:play | o:the guitar', [['plays', 'can-base', 'play', 'can he play']], Q([{ id: 'mus-guitarra' }]),
    { patron: { regla: 'pregunta-can', claves: ['can', 'he'], ej: 'Can he play the guitar?' } }),
  F('can', 'we-football', 's:we | v:can play | o:football | l:in the park', [['playing', 'can-base', 'play', 'can play']], A([{ id: 'dep-futbol' }, { id: 'lug-parque' }]),
    { otras: ['l:in the park | s:we | v:can play | o:football'] }),
  F('can', 'penguins', "s:penguins | v:can swim | x:but | s:they | v:can't fly", [['swimming', 'can-base', 'swim', 'can swim']], A([{ id: 'ani-pinguino' }]),
    { otras: ["s:penguins | v:can't fly | x:but | s:they | v:can swim"] }),
  F('can', 'dog-jump', 'v:can | s:your dog | v:jump', [['jumps', 'can-base', 'jump', 'can your dog jump'], ['jumping', 'can-base', 'jump', 'can your dog jump']], Q([{ id: 'ani-perro' }]),
    { patron: { regla: 'pregunta-can', claves: ['can', 'your', 'dog'], ej: 'Can your dog jump?' } }),
  F('can', 'brother-swim', "s:my brother | v:can't swim", [['swims', 'can-base', 'swim', "can't swim"]], A()),
  F('can', 'they-english', 'v:can | s:they | v:speak | o:English', [['speaking', 'can-base', 'speak', 'can they speak']], Q(),
    { patron: { regla: 'pregunta-can', claves: ['can', 'they'], ej: 'Can they speak English?' } }),
  F('can', 'i-find', "s:I | v:can't find | o:my pencil case", [['finding', 'can-base', 'find', "can't find"]], A([{ id: 'esc-estuche' }])),
  F('can', 'frogs-jump', 's:frogs | v:can jump | x:very high', [['jumping', 'can-base', 'jump', 'can jump']], A([{ id: 'ani-rana', n: 2 }])),
  F('can', 'monkeys-climb', 's:monkeys | v:can climb | o:trees', [['climbs', 'can-base', 'climb', 'can climb'], ['tree', 'plural-s', 'trees', 'climb trees']], A([{ id: 'ani-mono', n: 2 }, { id: 'nat-arbol', n: 2 }])),
  F('can', 'see-moon', 'v:can | s:you | v:see | o:the moon', [['seeing', 'can-base', 'see', 'can you see']], Q([{ id: 'esp-luna' }]),
    { patron: { regla: 'pregunta-can', claves: ['can', 'you'], ej: 'Can you see the moon?' } }),
  F('can', 'snail-run', "s:a snail | v:can't run | x:fast", [['runs', 'can-base', 'run', "can't run"], ['running', 'can-base', 'run', "can't run"]], A([{ id: 'ani-caracol' }])),
  F('can', 'she-draw', 's:she | v:can draw | o:a beautiful horse', [['draws', 'can-base', 'draw', 'can draw']], A([{ id: 'ani-caballo' }]), adj('beautiful', 'horse', 'a beautiful horse')),
  F('can', 'fish-fly', 'v:can | s:a fish | v:fly', [['flying', 'can-base', 'fly', 'can a fish fly']], Q([{ id: 'ani-pez' }]),
    { patron: { regla: 'pregunta-can', claves: ['can', 'a', 'fish'], ej: 'Can a fish fly?' } }),
  F('can', 'elephants', "s:elephants | v:can't jump", [['jumps', 'can-base', 'jump', "can't jump"]], A([{ id: 'ani-elefante', n: 2 }])),
  F('can', 'we-outside', "s:we | v:can't play | l:outside | t:today", [['playing', 'can-base', 'play', "can't play"]], A([{ id: 'nat-lluvia' }]),
    { otras: ["t:today | s:we | v:can't play | l:outside"] }),
];

/* ── there is y there are ── */

const THERE: FraseAvion[] = [
  F('there', 'two-cats-park', 'v:there are | o:two cats | l:in the park', [['is', 'there-are', 'are']],
    { marca: '.', lugar: { cosa: { id: 'ani-gato', n: 2 }, sitio: 'lug-parque', prep: 'in' } },
    { otras: ['l:in the park | v:there are | o:two cats'] }),
  F('there', 'dog-garden', 'v:there is | o:a dog | l:in the garden', [['are', 'there-is', 'is']], A([{ id: 'ani-perro' }]),
    { otras: ['l:in the garden | v:there is | o:a dog'] }),
  F('there', 'is-there-dog', 'v:is there | o:a dog | l:in the house', [['are', 'there-is', 'is']],
    { marca: '?', lugar: { cosa: { id: 'ani-perro' }, sitio: 'lug-casa', prep: 'in' } },
    { patron: { regla: 'pregunta-there', claves: ['is', 'there'], ej: 'Is there a dog in the house?' } }),
  F('there', 'any-apples', 'v:are there | o:any apples', [['is', 'there-are', 'are']], Q([{ id: 'com-manzana', n: 3 }]),
    { patron: { regla: 'pregunta-there', claves: ['are', 'there'], ej: 'Are there any apples?' } }),
  F('there', 'book-table', 'v:there is | o:a book | l:on the table', [['are', 'there-is', 'is'], ['under', 'prep-on', 'on']],
    { marca: '.', lugar: { cosa: { id: LIBRO }, sitio: 'hog-mesa', prep: 'on' } },
    { otras: ['l:on the table | v:there is | o:a book'] }),
  F('there', 'three-ducks', 'v:there are | o:three ducks', [['is', 'there-are', 'are'], ['duck', 'plural-s', 'ducks', 'three ducks']], A([{ id: 'ani-pato', n: 3 }])),
  F('there', 'no-lamp', "v:there isn't | o:a lamp | l:in my bedroom", [["aren't", 'there-is', "isn't"]], A(),
    { otras: ["l:in my bedroom | v:there isn't | o:a lamp"] }),
  F('there', 'no-bananas', "v:there aren't | o:any bananas", [["isn't", 'there-are', "aren't"]], A()),
  F('there', 'is-there-lamp', 'v:is there | o:a lamp | l:on the table', [['are', 'there-is', 'is'], ['under', 'prep-on', 'on']],
    { marca: '?', lugar: { cosa: { id: 'hog-lampara' }, sitio: 'hog-mesa', prep: 'on' } },
    { patron: { regla: 'pregunta-there', claves: ['is', 'there'], ej: 'Is there a lamp on the table?' } }),
  F('there', 'two-beds', 'v:are there | o:two beds | l:in the room', [['is', 'there-are', 'are']], Q([{ id: 'hog-cama', n: 2 }]),
    { patron: { regla: 'pregunta-there', claves: ['are', 'there'], ej: 'Are there two beds in the room?' } }),
  F('there', 'apple-tree', 'v:there is | o:an apple | l:under the tree', [['are', 'there-is', 'is'], ['on', 'prep-under', 'under']],
    { marca: '.', lugar: { cosa: { id: 'com-manzana' }, sitio: 'nat-arbol', prep: 'under' } },
    { otras: ['l:under the tree | v:there is | o:an apple'] }),
  F('there', 'five-stars', 'v:there are | o:five stars', [['is', 'there-are', 'are'], ['star', 'plural-s', 'stars', 'five stars']], A([{ id: 'esp-estrella', n: 5 }])),
  F('there', 'a-cat', 'v:there is | o:a cat', [['are', 'there-is', 'is']], A([{ id: 'ani-gato' }])),
  F('there', 'a-key', 'v:there is | o:a key', [['are', 'there-is', 'is']], A([{ id: 'obj-llave' }])),
  F('there', 'there-frog-flower', 'v:there is | o:a frog | l:next to the flower', [['are', 'there-is', 'is'], ['behind', 'prep-next', 'next']],
    { marca: '.', lugar: { cosa: { id: 'ani-rana' }, sitio: 'nat-flor', prep: 'next to' } },
    { otras: ['l:next to the flower | v:there is | o:a frog'] }),
  F('there', 'balls-bed', 'v:there are | o:two balls | l:under the bed', [['is', 'there-are', 'are'], ['on', 'prep-under', 'under']],
    { marca: '.', lugar: { cosa: { id: 'jue-pelota', n: 2 }, sitio: 'hog-cama', prep: 'under' } },
    { otras: ['l:under the bed | v:there are | o:two balls'] }),
  F('there', 'there-monkey-tree', 'v:is there | o:a monkey | l:in the tree', [['are', 'there-is', 'is']],
    { marca: '?', lugar: { cosa: { id: 'ani-mono' }, sitio: 'nat-arbol', prep: 'in' } },
    { patron: { regla: 'pregunta-there', claves: ['is', 'there'], ej: 'Is there a monkey in the tree?' } }),
  F('there', 'four-eggs', 'v:there are | o:four eggs', [['is', 'there-are', 'are'], ['egg', 'plural-s', 'eggs', 'four eggs']], A([{ id: 'com-huevo', n: 4 }])),
  F('there', 'any-sharks', 'v:are there | o:any sharks', [['is', 'there-are', 'are'], ['shark', 'plural-s', 'sharks', 'any sharks']], Q([{ id: 'ani-tiburon', n: 2 }]),
    { patron: { regla: 'pregunta-there', claves: ['are', 'there'], ej: 'Are there any sharks?' } }),
];

/* ── Lo que pasa ahora: el presente continuo ── */

const AHORA: FraseAvion[] = [
  F('ahora', 'he-football', 's:he | v:is playing | o:football', [['play', 'be-ing', 'playing', 'he is playing']], { marca: '.', dibujos: [{ id: 'dep-futbol' }], cuando: 'ahora' }),
  F('ahora', 'they-sea', 's:they | v:are swimming | l:in the sea', [['is', 'be-persona', 'are']], { marca: '.', dibujos: [{ id: 'dep-natacion', n: 2 }], cuando: 'ahora' }),
  F('ahora', 'you-book', 'v:are | s:you | v:reading | o:a book', [['is', 'be-persona', 'are'], ['read', 'be-ing', 'reading', 'are you reading']], { marca: '?', dibujos: [{ id: LIBRO }], cuando: 'ahora' },
    { patron: { regla: 'pregunta-be', claves: ['are', 'you'], ej: 'Are you reading a book?' } }),
  F('ahora', 'she-apple', 's:she | v:is eating | o:an apple', [['eats', 'be-ing', 'eating', 'she is eating'], ['a', 'an-vocal', 'an', 'an apple']], { marca: '.', dibujos: [{ id: 'com-manzana' }], cuando: 'ahora' }),
  F('ahora', 'i-horse', 's:I | v:am drawing | o:a horse', [['draw', 'be-ing', 'drawing', 'I am drawing'], ['is', 'be-persona', 'am']], { marca: '.', dibujos: [{ id: 'ani-caballo' }], cuando: 'ahora' }),
  F('ahora', 'we-film', 's:we | v:are watching | o:a film', [['watch', 'be-ing', 'watching', 'we are watching']], { marca: '.', cuando: 'ahora' }),
  F('ahora', 'dog-sleeping', 's:the dog | v:is sleeping', [['sleeps', 'be-ing', 'sleeping', 'the dog is sleeping']], { marca: '.', dibujos: [{ id: 'ani-perro' }], cuando: 'ahora' }),
  F('ahora', 'raining', 'v:is | s:it | v:raining', [['rain', 'be-ing', 'raining', 'is it raining']], { marca: '?', dibujos: [{ id: 'nat-lluvia' }], cuando: 'ahora' },
    { patron: { regla: 'pregunta-be', claves: ['is', 'it'], ej: 'Is it raining?' } }),
  F('ahora', 'birds-singing', 's:the birds | v:are singing', [['is', 'be-persona', 'are']], { marca: '.', dibujos: [{ id: 'ani-pajaro', n: 2 }], cuando: 'ahora' }),
  F('ahora', 'what-doing', 'x:what | v:are | s:you | v:doing', [['do', 'be-ing', 'doing', 'what are you doing']], { marca: '?', cuando: 'ahora' },
    { patron: { regla: 'pregunta-wh', claves: ['are', 'you'], ej: 'What are you doing?' } }),
  F('ahora', 'mum-cooking', 's:my mum | v:is cooking | o:dinner', [['cook', 'be-ing', 'cooking', 'my mum is cooking']], { marca: '.', cuando: 'ahora' }),
  F('ahora', 'not-listening', "s:they | v:aren't listening", [["isn't", 'be-persona', "aren't"]], { marca: '.', cuando: 'ahora' }),
  F('ahora', 'cat-milk', 's:the cat | v:is drinking | o:milk', [['drinks', 'be-ing', 'drinking', 'the cat is drinking'], ['are', 'be-persona', 'is']], { marca: '.', dibujos: [{ id: 'ani-gato' }], cuando: 'ahora' }),
  F('ahora', 'no-coat', "s:he | v:isn't wearing | o:a coat", [['wear', 'be-ing', 'wearing', "he isn't wearing"]], { marca: '.', cuando: 'ahora' }),
  F('ahora', 'they-ball', 'v:are | s:they | v:playing | x:with a ball', [['is', 'be-persona', 'are']], { marca: '?', dibujos: [{ id: 'jue-pelota' }], cuando: 'ahora' },
    { patron: { regla: 'pregunta-be', claves: ['are', 'they'], ej: 'Are they playing with a ball?' } }),
  F('ahora', 'snowman', 's:the children | v:are making | o:a big snowman', [['is', 'be-persona', 'are'], ['make', 'be-ing', 'making', 'the children are making']], { marca: '.', dibujos: [{ id: 'est-invierno' }], cuando: 'ahora' },
    adj('big', 'snowman', 'a big snowman')),
  F('ahora', 'letter', 's:I | v:am writing | o:a long letter', [['write', 'be-ing', 'writing', 'I am writing'], ['is', 'be-persona', 'am']], { marca: '.', cuando: 'ahora' },
    adj('long', 'letter', 'a long letter')),
  // El adjetivo dice lo que se ve en el dibujo: el caballo es marrón, la cometa, naranja, y el vestido, blanco
  F('ahora', 'brown-horse', 's:she | v:is riding | o:a brown horse', [['rides', 'be-ing', 'riding', 'she is riding']], { marca: '.', dibujos: [{ id: 'ani-caballo' }], cuando: 'ahora' },
    adj('brown', 'horse', 'a brown horse')),
  F('ahora', 'orange-kite', 's:we | v:are flying | o:an orange kite', [['fly', 'be-ing', 'flying', 'we are flying'], ['a', 'an-vocal', 'an', 'an orange kite']], { marca: '.', dibujos: [{ id: 'jue-cometa' }], cuando: 'ahora' },
    adj('orange', 'kite', 'an orange kite')),
  F('ahora', 'baby-crying', 'v:is | s:the baby | v:crying', [['cry', 'be-ing', 'crying', 'is the baby crying']], { marca: '?', cuando: 'ahora' },
    { patron: { regla: 'pregunta-be', claves: ['is', 'the', 'baby'], ej: 'Is the baby crying?' } }),
  F('ahora', 'white-dress', 's:my sister | v:is wearing | o:a white dress', [['wears', 'be-ing', 'wearing', 'my sister is wearing']], { marca: '.', dibujos: [{ id: 'rop-vestido' }], cuando: 'ahora' },
    adj('white', 'dress', 'a white dress')),
  F('ahora', 'big-orange', 's:he | v:is eating | o:a big orange', [['eats', 'be-ing', 'eating', 'he is eating'], ['an', 'a-consonante', 'a', 'a big orange']], { marca: '.', dibujos: [{ id: 'com-naranja' }], cuando: 'ahora' },
    adj('big', 'orange', 'a big orange')),
];

/* ── Dónde está: preposiciones de lugar, con la escena en el billete ── */

const lugar = (cosa: string, prep: 'in' | 'on' | 'under' | 'next to' | 'behind' | 'in front of', sitio: string, n?: number): Billete =>
  ({ marca: '.', lugar: { cosa: { id: cosa, ...(n ? { n } : {}) }, sitio, prep } });
const lugarQ = (cosa: string, prep: 'in' | 'on' | 'under' | 'next to' | 'behind' | 'in front of', sitio: string, n?: number): Billete =>
  ({ ...lugar(cosa, prep, sitio, n), marca: '?' });
/** «Primero va la cosa»: si se coge antes lo que dice dónde. */
const primero = (sitio: string, ej: string) => ({ patron: { regla: 'lugar-sujeto', claves: [sitio], ej } });

const LUGAR: FraseAvion[] = [
  F('lugar', 'book-bed', 's:the book | v:is | l:under the bed', [['on', 'prep-under', 'under']], lugar(LIBRO, 'under', 'hog-cama'), primero('bed', 'the book is under the bed')),
  F('lugar', 'cat-bed', 's:the cat | v:is | l:on the bed', [['under', 'prep-on', 'on']], lugar('ani-gato', 'on', 'hog-cama'), primero('bed', 'the cat is on the bed')),
  F('lugar', 'ball-tree', 's:the ball | v:is | l:next to the tree', [['behind', 'prep-next', 'next']], lugar('jue-pelota', 'next to', 'nat-arbol'), primero('tree', 'the ball is next to the tree')),
  F('lugar', 'dog-house', 's:the dog | v:is | l:behind the house', [['under', 'prep-behind', 'behind']], lugar('ani-perro', 'behind', 'lug-casa'), primero('house', 'the dog is behind the house')),
  F('lugar', 'apple-table', 's:the apple | v:is | l:on the table', [['under', 'prep-on', 'on']], lugar('com-manzana', 'on', 'hog-mesa'), primero('table', 'the apple is on the table')),
  F('lugar', 'fish-river', 's:the fish | v:is | l:in the river', [['under', 'prep-in', 'in']], lugar('ani-pez', 'in', 'nat-rio'), primero('river', 'the fish is in the river')),
  F('lugar', 'car-house', 's:the car | v:is | l:in front of the house', [['behind', 'prep-front', 'front']], lugar('tra-coche', 'in front of', 'lug-casa'), primero('house', 'the car is in front of the house')),
  F('lugar', 'bike-car', 's:the bike | v:is | l:next to the car', [['on', 'prep-next', 'next']], lugar('tra-bicicleta', 'next to', 'tra-coche'), primero('car', 'the bike is next to the car')),
  F('lugar', 'bird-car', 's:the bird | v:is | l:on the car', [['in', 'prep-on', 'on']], lugar('ani-pajaro', 'on', 'tra-coche'), primero('car', 'the bird is on the car')),
  F('lugar', 'keys-bed', 's:the keys | v:are | l:under the bed', [['is', 'be-persona', 'are'], ['on', 'prep-under', 'under']], lugar('obj-llave', 'under', 'hog-cama', 2), primero('bed', 'the keys are under the bed')),
  F('lugar', 'shoes-bed', 's:the shoes | v:are | l:next to the bed', [['is', 'be-persona', 'are'], ['under', 'prep-next', 'next']], lugar('rop-zapatos', 'next to', 'hog-cama'), primero('bed', 'the shoes are next to the bed')),
  F('lugar', 'monkey-tree', 's:the monkey | v:is | l:in the tree', [['under', 'prep-in', 'in']], lugar('ani-mono', 'in', 'nat-arbol'), primero('tree', 'the monkey is in the tree')),
  F('lugar', 'lamp-table', 's:the lamp | v:is | l:on the table', [['under', 'prep-on', 'on']], lugar('hog-lampara', 'on', 'hog-mesa'), primero('table', 'the lamp is on the table')),
  F('lugar', 'frog-flower', 's:the frog | v:is | l:next to the flower', [['in', 'prep-next', 'next']], lugar('ani-rana', 'next to', 'nat-flor'), primero('flower', 'the frog is next to the flower')),
  F('lugar', 'dog-car', 's:the dog | v:is | l:in the car', [['on', 'prep-in', 'in']], lugar('ani-perro', 'in', 'tra-coche'), primero('car', 'the dog is in the car')),
  F('lugar', 'snake-tree', 's:the snake | v:is | l:under the tree', [['in', 'prep-under', 'under']], lugar('ani-serpiente', 'under', 'nat-arbol'), primero('tree', 'the snake is under the tree')),
  F('lugar', 'cats-bed', 's:the cats | v:are | l:on the bed', [['is', 'be-persona', 'are'], ['under', 'prep-on', 'on']], lugar('ani-gato', 'on', 'hog-cama', 2), primero('bed', 'the cats are on the bed')),
  F('lugar', 'ball-dog', 's:the ball | v:is | l:behind the dog', [['on', 'prep-behind', 'behind']], lugar('jue-pelota', 'behind', 'ani-perro'), primero('dog', 'the ball is behind the dog')),
  F('lugar', 'rabbit-tree', 's:the rabbit | v:is | l:in front of the tree', [['behind', 'prep-front', 'front']], lugar('ani-conejo', 'in front of', 'nat-arbol'), primero('tree', 'the rabbit is in front of the tree')),
  F('lugar', 'is-dog-car', 'v:is | s:the dog | l:in the car', [['are', 'be-persona', 'is'], ['on', 'prep-in', 'in']], lugarQ('ani-perro', 'in', 'tra-coche'),
    { patron: { regla: 'pregunta-be', claves: ['is', 'the', 'dog'], ej: 'Is the dog in the car?' } }),
  F('lugar', 'is-ball-bed', 'v:is | s:the ball | l:under the bed', [['are', 'be-persona', 'is']], lugarQ('jue-pelota', 'under', 'hog-cama'),
    { patron: { regla: 'pregunta-be', claves: ['is', 'the', 'ball'], ej: 'Is the ball under the bed?' } }),
  F('lugar', 'are-keys-table', 'v:are | s:the keys | l:on the table', [['is', 'be-persona', 'are'], ['under', 'prep-on', 'on']], lugarQ('obj-llave', 'on', 'hog-mesa', 2),
    { patron: { regla: 'pregunta-be', claves: ['are', 'the', 'keys'], ej: 'Are the keys on the table?' } }),
];

export const FRASES_P34: readonly FraseAvion[] = [...HAVE, ...CAN, ...THERE, ...AHORA, ...LUGAR];
