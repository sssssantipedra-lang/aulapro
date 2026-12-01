/**
 * «Monstruos glotones», 3.º y 4.º de Primaria (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7): desde aquí la cosa
 * lleva la palabra escrita (y el dibujo, si el catálogo lo tiene). Cuatro menús: a / an por el sonido; el plural con
 * +s, +es u otra forma; Food, Clothes y School; y Days, Months y Seasons. Inglés británico (jumper, rubber, wellies,
 * autumn). Escrito a mano y revisado dos veces; las trampas llevan su nota.
 */
import { T3, cosa, type MenuMonstruo, type Texto3 } from './tipos';

const P34 = ['p34'] as const;

/* ── a / an ── */

const AAN = 'p34-aan';
const notaUnicorn = T3(
  'unicorn empieza por el sonido «iu», como you: a unicorn.',
  'unicorn comença amb el so «iu», com you: a unicorn.',
  'unicorn starts with a «you» sound: a unicorn.');
const notaUmbrella = T3(
  'En umbrella la u suena «a», un sonido de vocal: an umbrella.',
  'En umbrella la u sona «a», un so de vocal: an umbrella.',
  'In umbrella the u sounds like «uh», a vowel sound: an umbrella.');
const notaH = (w: string): Texto3 => T3(
  `La h de ${w} suena: a ${w}.`, `La h de ${w} sona: a ${w}.`, `The h in ${w} is pronounced: a ${w}.`);

const an = (texto: string, dibujo?: string, nota?: Texto3) => cosa(AAN, 'an', texto, { dibujo, resuelto: `an ${texto}`, nota });
const a = (texto: string, dibujo?: string, nota?: Texto3) => cosa(AAN, 'a', texto, { dibujo, resuelto: `a ${texto}`, nota });

const aan: MenuMonstruo = {
  id: AAN, tramos: P34, tipo: 'palabras', nombre: 'a / an', ejemplo: 'an apple, a horse',
  categorias: [
    {
      id: 'an', cartel: 'an ___', antojo: 'I only eat things that go with AN!', ejemplo: 'an ant', ejemploId: `${AAN}-ant`,
      regla: T3('«an» va delante de un sonido de vocal: an apple.', '«an» va davant d’un so de vocal: an apple.', 'Use «an» before a vowel sound: an apple.'),
    },
    {
      id: 'a', cartel: 'a ___', antojo: 'I only eat things that go with A!', ejemplo: 'a dog', ejemploId: `${AAN}-dog`,
      regla: T3('«a» va delante de un sonido de consonante: a dog.', '«a» va davant d’un so de consonant: a dog.', 'Use «a» before a consonant sound: a dog.'),
    },
  ],
  cosas: [
    an('apple', 'com-manzana'), an('egg', 'com-huevo'), an('elephant', 'ani-elefante'), an('umbrella', 'tie-paraguas', notaUmbrella),
    an('octopus', 'ani-pulpo'), an('orange', 'com-naranja'), an('ant', 'ani-hormiga'), an('ice cream', 'com-helado'),
    an('island', 'nat-isla'), an('eye', 'cue-ojo'), an('ear', 'cue-oreja'), an('owl', 'ani-buho'), an('astronaut', 'esp-astronauta'),
    an('ambulance', 'tra-ambulancia'), an('onion'), an('insect'),
    a('horse', 'ani-caballo', notaH('horse')), a('pear', 'com-pera'), a('dog', 'ani-perro'), a('banana', 'com-platano'),
    a('bus', 'tra-autobus'), a('cat', 'ani-gato'), a('house', 'lug-casa', notaH('house')), a('unicorn', 'cue-unicornio', notaUnicorn),
    a('ball', 'jue-pelota'), a('kite', 'jue-cometa'), a('rabbit', 'ani-conejo'), a('lemon', 'com-limon'), a('monkey', 'ani-mono'),
    a('car', 'tra-coche'), a('guitar', 'mus-guitarra'), a('zebra', 'ani-cebra'),
  ],
};

/* ── El plural ── */

const PL = 'p34-plural';
const notaE = (w: string, p: string) => T3(
  `Acaba en e: solo se añade -s, ${p}.`, `Acaba en e: només s’afegeix -s, ${p}.`, `${w} ends in e, so just add -s: ${p}.`);
const notaOS = (p: string) => T3(
  `Acaba en o, pero solo añade -s: ${p}.`, `Acaba en o, però només afegeix -s: ${p}.`, `It ends in o but just adds -s: ${p}.`);
const notaOES = (p: string) => T3(
  `Acaba en o y añade -es: ${p}.`, `Acaba en o i afegeix -es: ${p}.`, `It ends in o and adds -es: ${p}.`);
const notaIgual = (w: string) => T3(
  `Es igual en singular y en plural: one ${w}, two ${w}.`, `És igual en singular i en plural: one ${w}, two ${w}.`, `Singular and plural are the same: one ${w}, two ${w}.`);
const notaVes = (w: string, p: string) => T3(
  `La f cambia a -ves: ${w} → ${p}.`, `La f canvia a -ves: ${w} → ${p}.`, `The f changes to -ves: ${w} → ${p}.`);

const pl = (cat: 's' | 'es' | 'otra', w: string, p: string, dibujo?: string, nota?: Texto3) => cosa(PL, cat, w, { dibujo, resuelto: `${w} → ${p}`, nota });

const plural: MenuMonstruo = {
  id: PL, tramos: P34, tipo: 'palabras', nombre: 'Plurales', ejemplo: 'cats, boxes, mice',
  categorias: [
    {
      id: 's', cartel: '+S', antojo: 'I only eat words that make their plural with -s!', ejemplo: 'cat → cats', ejemploId: `${PL}-cat`,
      regla: T3('La mayoría forman el plural con -s: cat → cats.', 'La majoria fan el plural amb -s: cat → cats.', 'Most words add -s: cat → cats.'),
    },
    {
      id: 'es', cartel: '+ES', antojo: 'I only eat words that make their plural with -es!', ejemplo: 'box → boxes', ejemploId: `${PL}-box`,
      regla: T3('Si acaba en s, x, ch o sh, se añade -es: box → boxes.', 'Si acaba en s, x, ch o sh, s’afegeix -es: box → boxes.', 'Words ending in s, x, ch or sh add -es: box → boxes.'),
    },
    {
      id: 'otra', cartel: 'IRREGULAR', antojo: 'I only eat words with an irregular plural!', ejemplo: 'mouse → mice', ejemploId: `${PL}-mouse`,
      regla: T3('No siguen la regla: cambian de forma, mouse → mice.', 'No segueixen la regla: canvien de forma, mouse → mice.', 'They don’t follow the rule: mouse → mice.'),
    },
  ],
  cosas: [
    pl('s', 'cat', 'cats', 'ani-gato'), pl('s', 'dog', 'dogs', 'ani-perro'), pl('s', 'book', 'books', 'esc-libro'), pl('s', 'car', 'cars', 'tra-coche'),
    pl('s', 'apple', 'apples', 'com-manzana'), pl('s', 'horse', 'horses', 'ani-caballo', notaE('horse', 'horses')),
    pl('s', 'house', 'houses', 'lug-casa', notaE('house', 'houses')), pl('s', 'cake', 'cakes', 'com-tarta'), pl('s', 'tree', 'trees', 'nat-arbol'),
    pl('s', 'star', 'stars', 'esp-estrella'), pl('s', 'ball', 'balls', 'jue-pelota'), pl('s', 'kite', 'kites', 'jue-cometa'),
    pl('s', 'frog', 'frogs', 'ani-rana'), pl('s', 'duck', 'ducks', 'ani-pato'), pl('s', 'banana', 'bananas', 'com-platano'),
    pl('s', 'piano', 'pianos', 'mus-piano', notaOS('pianos')),
    pl('es', 'box', 'boxes'), pl('es', 'bus', 'buses', 'tra-autobus'), pl('es', 'fox', 'foxes', 'ani-zorro'), pl('es', 'dress', 'dresses', 'rop-vestido'),
    pl('es', 'witch', 'witches', 'cue-bruja'), pl('es', 'watch', 'watches'), pl('es', 'brush', 'brushes'), pl('es', 'sandwich', 'sandwiches'),
    pl('es', 'beach', 'beaches', 'lug-playa'), pl('es', 'match', 'matches'), pl('es', 'potato', 'potatoes', 'com-patata', notaOES('potatoes')),
    pl('es', 'tomato', 'tomatoes', 'com-tomate', notaOES('tomatoes')), pl('es', 'peach', 'peaches'), pl('es', 'glass', 'glasses'),
    pl('es', 'class', 'classes'), pl('es', 'princess', 'princesses', 'cue-princesa'),
    pl('otra', 'mouse', 'mice'), pl('otra', 'child', 'children'), pl('otra', 'sheep', 'sheep', 'ani-oveja', notaIgual('sheep')),
    pl('otra', 'man', 'men'), pl('otra', 'woman', 'women'), pl('otra', 'foot', 'feet'), pl('otra', 'tooth', 'teeth'),
    pl('otra', 'fish', 'fish', 'ani-pez', notaIgual('fish')), pl('otra', 'person', 'people'), pl('otra', 'goose', 'geese'),
    pl('otra', 'wolf', 'wolves', 'cue-lobo', notaVes('wolf', 'wolves')), pl('otra', 'knife', 'knives', undefined, notaVes('knife', 'knives')),
    pl('otra', 'leaf', 'leaves', undefined, notaVes('leaf', 'leaves')),
  ],
};

/* ── Food, Clothes y School ── */

const GR = 'p34-grupos';
const g = (cat: 'food' | 'clothes' | 'school', texto: string, dibujo?: string, nota?: Texto3) => cosa(GR, cat, texto, { dibujo, nota });

const grupos: MenuMonstruo = {
  id: GR, tramos: P34, tipo: 'palabras', nombre: 'Comida, ropa y escuela', ejemplo: 'Food, Clothes, School',
  categorias: [
    {
      id: 'food', cartel: 'FOOD', antojo: 'I only eat FOOD!', ejemplo: 'pizza', ejemploId: `${GR}-pizza`,
      regla: T3('FOOD: cosas que se comen.', 'FOOD: coses que es mengen.', 'FOOD: things we eat.'),
    },
    {
      id: 'clothes', cartel: 'CLOTHES', antojo: 'I only eat CLOTHES!', ejemplo: 'socks', ejemploId: `${GR}-socks`,
      regla: T3('CLOTHES: ropa, lo que nos ponemos.', 'CLOTHES: roba, el que ens posem.', 'CLOTHES: things we wear.'),
    },
    {
      id: 'school', cartel: 'SCHOOL', antojo: 'I only eat SCHOOL things!', ejemplo: 'ruler', ejemploId: `${GR}-ruler`,
      regla: T3('SCHOOL: lo que usamos en clase.', 'SCHOOL: el que fem servir a classe.', 'SCHOOL: things we use in class.'),
    },
  ],
  cosas: [
    g('food', 'apple', 'com-manzana'), g('food', 'banana', 'com-platano'), g('food', 'bread', 'com-pan'), g('food', 'cheese', 'com-queso'),
    g('food', 'egg', 'com-huevo'), g('food', 'carrot', 'com-zanahoria'), g('food', 'pizza', 'mat-pizza'), g('food', 'cake', 'com-tarta'),
    g('food', 'orange', 'com-naranja'), g('food', 'tomato', 'com-tomate'), g('food', 'potato', 'com-patata'), g('food', 'pear', 'com-pera'),
    g('food', 'strawberry', 'com-fresa'), g('food', 'lemon', 'com-limon'), g('food', 'grapes', 'com-uvas'), g('food', 'ice cream', 'com-helado'),
    g('food', 'watermelon', 'com-sandia'), g('food', 'rice'), g('food', 'biscuit', undefined, T3('biscuit es una galleta (en inglés británico).', 'biscuit és una galeta (en anglès britànic).', 'A biscuit is British English for a cookie.')),
    g('food', 'sandwich'),
    g('clothes', 'coat', 'rop-abrigo'), g('clothes', 'dress', 'rop-vestido'), g('clothes', 'socks', 'rop-calcetines'), g('clothes', 'shoes', 'rop-zapatos'),
    g('clothes', 'scarf'), g('clothes', 'hat'), g('clothes', 'T-shirt'),
    g('clothes', 'jumper', undefined, T3('jumper es un jersey (en inglés británico).', 'jumper és un jersei (en anglès britànic).', 'A jumper is British English for a sweater.')),
    g('clothes', 'trousers'), g('clothes', 'skirt'), g('clothes', 'gloves'), g('clothes', 'jacket'), g('clothes', 'shorts'),
    g('clothes', 'wellies', 'tie-botas', T3('wellies son las botas de agua.', 'wellies són les botes d’aigua.', 'Wellies are rubber rain boots.')),
    g('clothes', 'cap'), g('clothes', 'pyjamas'),
    g('school', 'book', 'esc-libro'), g('school', 'scissors', 'esc-tijeras'), g('school', 'pencil case', 'esc-estuche'), g('school', 'notebook', 'esc-cuaderno'),
    g('school', 'glue', 'esc-pegamento'), g('school', 'calculator', 'esc-calculadora'), g('school', 'ruler'),
    g('school', 'rubber', undefined, T3('rubber es la goma de borrar (en inglés británico).', 'rubber és la goma d’esborrar (en anglès britànic).', 'A rubber is British English for an eraser.')),
    g('school', 'pencil'), g('school', 'pen'), g('school', 'crayon'), g('school', 'sharpener'), g('school', 'school bag', 'esc-mochila'),
    g('school', 'blackboard', 'esc-pizarra'), g('school', 'desk'), g('school', 'paintbrush'),
  ],
};

/* ── Days, Months y Seasons ── */

const CAL = 'p34-calendario';
const dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const meses = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const estaciones: [string, string][] = [['spring', 'est-primavera'], ['summer', 'est-verano'], ['autumn', 'est-otono'], ['winter', 'est-invierno']];

const calendario: MenuMonstruo = {
  id: CAL, tramos: P34, tipo: 'palabras', nombre: 'Días, meses y estaciones', ejemplo: 'Monday, July, winter',
  categorias: [
    {
      id: 'days', cartel: 'DAYS', antojo: 'I only eat DAYS of the week!', ejemplo: 'Monday', ejemploId: `${CAL}-monday`, cerrada: true,
      regla: T3('DAYS: los días de la semana, con mayúscula: Monday.', 'DAYS: els dies de la setmana, amb majúscula: Monday.', 'DAYS: the days of the week, with a capital letter.'),
    },
    {
      id: 'months', cartel: 'MONTHS', antojo: 'I only eat MONTHS of the year!', ejemplo: 'January', ejemploId: `${CAL}-january`,
      regla: T3('MONTHS: los meses del año, con mayúscula: July.', 'MONTHS: els mesos de l’any, amb majúscula: July.', 'MONTHS: the months of the year, with a capital letter.'),
    },
    {
      id: 'seasons', cartel: 'SEASONS', antojo: 'I only eat SEASONS!', ejemplo: 'summer', ejemploId: `${CAL}-summer`, cerrada: true,
      regla: T3('SEASONS: las cuatro estaciones, en minúscula: winter.', 'SEASONS: les quatre estacions, en minúscula: winter.', 'SEASONS: the four seasons, with a small letter.'),
    },
  ],
  cosas: [
    ...dias.map(d => cosa(CAL, 'days', d)),
    ...meses.map(m => cosa(CAL, 'months', m)),
    ...estaciones.map(([e, dib]) => cosa(CAL, 'seasons', e, {
      dibujo: dib,
      nota: e === 'autumn' ? T3('autumn es el otoño (en inglés británico).', 'autumn és la tardor (en anglès britànic).', 'autumn is British English for fall.') : undefined,
    })),
  ],
};

export const MENUS_P34: readonly MenuMonstruo[] = [aan, plural, grupos, calendario];
