/**
 * Cómo se escribe el banco de «El ahorcado» (3-12-2026, docs/JUEGOS_DISENO.md, apartado 16.13). Un banco por lengua y
 * tramo, cada uno en su archivo (`es-p34.ts`, `va-e12.ts`, `en-p56.ts`…), con las entradas escritas a mano como objetos
 * (`EntradaEscrita`), para que el compilador compruebe la categoría y la regla. 1.º y 2.º de Primaria no se escriben:
 * salen del diccionario de dibujos (`lib/juegos/dibujos.ts`, `p12.ts`). `index.ts` lo junta todo en `EntradaAhorcado`
 * con su id, su foco y su firma (`firmaAhorcado`), y las pruebas del banco (`ahorcado.banco.test.ts`) comprueban lo
 * que dice este archivo.
 *
 *   { palabra: 'hormiga', cat: 'animal', def: 'Insecto pequeño que vive en grupo bajo tierra.', regla: 'h-uso', dibujo: 'ani-hormiga' }
 *
 * - `palabra`: bien escrita, en minúscula, con sus tildes, su diéresis, su ç, su ñ y su punt volat (`col·legi`). Sin
 *   nombres propios, siglas ni cifras. Puede llevar un guion o un apóstrofo (salen solos); un espacio solo desde 5.º.
 * - `def`: la pista, en la lengua de la palabra, de `maxDefDe(lengua, tramo)` palabras como mucho, sin la palabra ni una
 *   de su familia (las cinco primeras letras), sin rayas largas y acabada en punto.
 * - `cat`: la categoría (`CATEGORIAS`), que se enseña encima de la pista.
 * - `dibujo`: opcional, el id del catálogo (`public/ilustraciones/`) cuando el dibujo dice la palabra. En inglés de
 *   Primaria, siempre que exista.
 * - `regla`: opcional. La palabra tiene una dificultad de ortografía con regla de una línea (`IdReglaDe`); con regla,
 *   la entrada es del foco «Ortografía difícil», y sin ella, de «Vocabulario».
 * - `ojo`: opcional, la palabra suele escribirse mal: al acertarla sale la tarjeta pequeña de la regla.
 *
 * Nada de nombres de personas, nada malsonante ni violento. El texto de cada regla vive en `reglas-es.ts`,
 * `reglas-va.ts` y `reglas-en.ts` (`reglas.ts` las junta).
 */
import type { ItemBanco } from '../../bancos';
import type { Tramo } from '../../tramos';

/* ── Las lenguas y los teclados ── */

/** La lengua de las palabras: la del área desde la que se abre el juego. */
export type LenguaAhorcado = 'es' | 'va' | 'en';

export const LENGUAS_AHORCADO: readonly LenguaAhorcado[] = ['es', 'va', 'en'];

export const esLenguaAhorcado = (v: unknown): v is LenguaAhorcado => v === 'es' || v === 'va' || v === 'en';

/**
 * El teclado en pantalla de cada lengua, en orden alfabético (en filas de 9: 9, 9 y 9 o 9, 9 y 8). Castellano con Ñ y
 * valenciano con Ç; inglés, de la A a la Z. Las vocales con tilde o diéresis no tienen tecla: se descubren con la suya.
 */
export const TECLADO: Readonly<Record<LenguaAhorcado, readonly string[]>> = {
  es: [...'ABCDEFGHIJKLMN', 'Ñ', ...'OPQRSTUVWXYZ'],
  va: [...'ABC', 'Ç', ...'DEFGHIJKLMNOPQRSTUVWXYZ'],
  en: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
};

/** Las filas del teclado en pantalla: de 9 en 9 o, en una mitad estrecha (el móvil cara a cara), de 7 en 7. */
export const filasDeTeclado = (l: LenguaAhorcado, porFila: 7 | 9 = 9): string[][] => {
  const t = TECLADO[l];
  const filas: string[][] = [];
  for (let i = 0; i < t.length; i += porFila) filas.push(t.slice(i, i + porFila));
  return filas;
};

/** Lo que sale solo en el panel, sin tecla: el espacio, el guion, el apóstrofo y el punt volat de la l·l. */
export const SALEN_SOLOS: readonly string[] = [' ', '-', '\'', '’', '·'];

/**
 * La tecla que descubre un carácter de la palabra, en mayúscula: «á», «à» y «ä» son la A; «ü» y «ú», la U; «ï», la I.
 * La Ñ y la Ç son teclas propias. Lo que sale solo (`SALEN_SOLOS`) no tiene tecla: `null`.
 */
export function letraBase(c: string): string | null {
  if (SALEN_SOLOS.includes(c)) return null;
  const m = c.toLocaleUpperCase('es');
  if (m === 'Ñ' || m === 'Ç') return m;
  const base = m.normalize('NFD').replace(/\p{M}/gu, '');
  return /^\p{L}$/u.test(base) ? base : null;
}

/** Las teclas que hay que descubrir de una palabra, en orden y con repeticiones («cigüeña»: C I G U E Ñ A). */
export const letrasDe = (palabra: string): string[] =>
  [...palabra].map(letraBase).filter((x): x is string => x !== null);

/** Los trozos de la palabra que separa un espacio o un guion («para-sol»: 2). */
export const partesDe = (palabra: string): number => palabra.split(/[\s-]+/).filter(Boolean).length;

/**
 * La firma de una palabra (`ItemBanco.firma`): cuántas letras hay que descubrir, cuántas teclas distintas y cuántos
 * trozos. La palabra n.º k de cada equipo tiene la misma firma y nunca es la misma (`bancos.ts`), así que los dos
 * juegan una palabra igual de difícil sin poder copiarse.
 */
export function firmaAhorcado(palabra: string): string {
  const l = letrasDe(palabra);
  return `${l.length}.${new Set(l).size}.${partesDe(palabra)}`;
}

/* ── Los tramos: longitudes y pistas ── */

export interface LimitesTramo {
  /** Letras que hay que descubrir (`letrasDe`), como mínimo y como mucho. */
  min: number;
  max: number;
  /** Palabras de la definición, como mucho (0: sin definición, la pista es el dibujo). */
  maxDef: number;
  /** Si se admiten palabras con espacio. */
  espacios: boolean;
}

export const LIMITES: Readonly<Record<Tramo, LimitesTramo>> = {
  p12: { min: 3, max: 8, maxDef: 0, espacios: false },
  p34: { min: 4, max: 9, maxDef: 12, espacios: false },
  p56: { min: 5, max: 11, maxDef: 14, espacios: true },
  e12: { min: 6, max: 13, maxDef: 16, espacios: true },
  e34: { min: 7, max: 15, maxDef: 16, espacios: true },
};

/** En inglés de 3.º y 4.º, la definición es más corta (vocabulario de A1): 8 palabras como mucho. */
export const MAX_DEF_EN_P34 = 8;

/** Las palabras que puede tener la definición de una entrada de esa lengua y ese tramo. */
export const maxDefDe = (lengua: LenguaAhorcado, tramo: Tramo): number =>
  (lengua === 'en' && tramo === 'p34' ? MAX_DEF_EN_P34 : LIMITES[tramo].maxDef);

/** Donde se admiten espacios, como mucho esta parte del banco los lleva (1 de cada 10). */
export const MAX_CON_ESPACIO = 0.1;

/** En 1.º y 2.º: «Palabras cortas», de 3 a 5 letras (1.º), y «Palabras más largas», de 6 a 8 (2.º). */
export const CORTAS_HASTA = 5;

/* ── Los focos («Qué se trabaja») ── */

/**
 * En 1.º y 2.º, por la longitud (las palabras salen de los dibujos). Desde 3.º, «Vocabulario» (sin regla) y
 * «Ortografía difícil» (con regla). Con «Mezcla», todas las del tramo.
 */
export type FocoAhorcado = 'cortas' | 'largas' | 'vocabulario' | 'ortografia';

export interface FocoNombrado { id: FocoAhorcado; nombre: string; ejemplo: string }

const FOCOS_P12 = (cortas: string, largas: string, ejC: string, ejL: string): readonly FocoNombrado[] => [
  { id: 'cortas', nombre: cortas, ejemplo: ejC }, { id: 'largas', nombre: largas, ejemplo: ejL },
];

/**
 * Los focos de cada lengua y tramo. En castellano y en valenciano, los nombres son contenido en esa lengua
 * (`langFocos`, sin `t()`, como «Puzlabras»); en inglés, van en castellano y se traducen con `t()` al idioma de la app
 * (como «Monstruos glotones»), con el ejemplo en inglés.
 */
export const FOCOS_AHORCADO: Readonly<Record<LenguaAhorcado, Readonly<Record<Tramo, readonly FocoNombrado[]>>>> = {
  es: {
    p12: FOCOS_P12('Palabras cortas', 'Palabras más largas', 'SOL', 'PLÁTANO'),
    p34: [{ id: 'vocabulario', nombre: 'Vocabulario', ejemplo: 'Animal con trompa' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'HORMIGA' }],
    p56: [{ id: 'vocabulario', nombre: 'Vocabulario', ejemplo: 'Lo contrario de valiente' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'CIGÜEÑA' }],
    e12: [{ id: 'vocabulario', nombre: 'Vocabulario de las áreas', ejemplo: 'Ciencia que estudia los seres vivos' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'EXHIBICIÓN' }],
    e34: [{ id: 'vocabulario', nombre: 'Vocabulario de las áreas', ejemplo: 'Gobierno del pueblo' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'AHUYENTAR' }],
  },
  va: {
    p12: FOCOS_P12('Paraules curtes', 'Paraules més llargues', 'SOL', 'PLÀTAN'),
    p34: [{ id: 'vocabulario', nombre: 'Vocabulari', ejemplo: 'Animal amb trompa' }, { id: 'ortografia', nombre: 'Ortografia difícil', ejemplo: 'MOTXILLA' }],
    p56: [{ id: 'vocabulario', nombre: 'Vocabulari', ejemplo: 'El contrari de valent' }, { id: 'ortografia', nombre: 'Ortografia difícil', ejemplo: 'COL·LEGI' }],
    e12: [{ id: 'vocabulario', nombre: 'Vocabulari de les àrees', ejemplo: 'Ciència que estudia els éssers vius' }, { id: 'ortografia', nombre: 'Ortografia difícil', ejemplo: 'PASSATGE' }],
    e34: [{ id: 'vocabulario', nombre: 'Vocabulari de les àrees', ejemplo: 'Govern del poble' }, { id: 'ortografia', nombre: 'Ortografia difícil', ejemplo: 'IL·LUSIÓ' }],
  },
  en: {
    p12: FOCOS_P12('Palabras cortas', 'Palabras más largas', 'CAT', 'RABBIT'),
    p34: [{ id: 'vocabulario', nombre: 'Vocabulario', ejemplo: 'It has a long trunk' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'KNIFE' }],
    p56: [{ id: 'vocabulario', nombre: 'Vocabulario', ejemplo: 'The opposite of brave' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'NIGHT' }],
    e12: [{ id: 'vocabulario', nombre: 'Vocabulario de las áreas', ejemplo: 'The study of living things' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'KNOWLEDGE' }],
    e34: [{ id: 'vocabulario', nombre: 'Vocabulario de las áreas', ejemplo: 'Government by the people' }, { id: 'ortografia', nombre: 'Ortografía difícil', ejemplo: 'COLLEAGUE' }],
  },
};

/** El foco de una entrada escrita a mano: con regla, «Ortografía difícil»; sin ella, «Vocabulario». */
export const focoDeEscrita = (e: { regla?: string }): FocoAhorcado => (e.regla ? 'ortografia' : 'vocabulario');

/** El foco de una palabra de 1.º y 2.º, por su longitud. */
export const focoDeP12 = (palabra: string): FocoAhorcado => (letrasDe(palabra).length <= CORTAS_HASTA ? 'cortas' : 'largas');

/* ── Las categorías (se enseñan encima de la pista, en la lengua de la palabra) ── */

export type CategoriaAhorcado =
  // Las de los dibujos (`TemaDibujo` de `dibujos.ts`), con el mismo id
  | 'animal' | 'comida' | 'cuerpo' | 'cuento' | 'escuela' | 'objeto' | 'casa' | 'tecnologia' | 'transporte'
  | 'naturaleza' | 'tiempo' | 'ropa' | 'juguete' | 'musica' | 'lugar' | 'profesion' | 'fiesta' | 'historia' | 'ciencia'
  // Las que no tienen dibujo
  | 'deporte' | 'arte' | 'geografia' | 'matematicas' | 'lengua' | 'emocion' | 'accion' | 'cualidad' | 'sociedad' | 'familia';

export interface Categoria { emoji: string; es: string; va: string; en: string }

/** Cada categoría, con su emoji y su nombre en las tres lenguas de las palabras (es contenido: sin `t()`). */
export const CATEGORIAS: Readonly<Record<CategoriaAhorcado, Categoria>> = {
  animal: { emoji: '🐾', es: 'Animal', va: 'Animal', en: 'Animal' },
  comida: { emoji: '🍎', es: 'Comida', va: 'Menjar', en: 'Food' },
  cuerpo: { emoji: '🖐️', es: 'El cuerpo', va: 'El cos', en: 'The body' },
  cuento: { emoji: '📖', es: 'Cuentos', va: 'Contes', en: 'Stories' },
  escuela: { emoji: '✏️', es: 'La escuela', va: 'L’escola', en: 'School' },
  objeto: { emoji: '📦', es: 'Objeto', va: 'Objecte', en: 'Object' },
  casa: { emoji: '🏠', es: 'La casa', va: 'La casa', en: 'Home' },
  tecnologia: { emoji: '💻', es: 'Tecnología', va: 'Tecnologia', en: 'Technology' },
  transporte: { emoji: '🚗', es: 'Transporte', va: 'Transport', en: 'Transport' },
  naturaleza: { emoji: '🌳', es: 'Naturaleza', va: 'Natura', en: 'Nature' },
  tiempo: { emoji: '☀️', es: 'El tiempo', va: 'El temps', en: 'Weather and time' },
  ropa: { emoji: '👕', es: 'Ropa', va: 'Roba', en: 'Clothes' },
  juguete: { emoji: '🧸', es: 'Juguete', va: 'Joguet', en: 'Toy' },
  musica: { emoji: '🎵', es: 'Música', va: 'Música', en: 'Music' },
  lugar: { emoji: '📍', es: 'Lugar', va: 'Lloc', en: 'Place' },
  profesion: { emoji: '👷', es: 'Profesión', va: 'Professió', en: 'Job' },
  fiesta: { emoji: '🎉', es: 'Fiesta', va: 'Festa', en: 'Celebration' },
  historia: { emoji: '🏛️', es: 'Historia', va: 'Història', en: 'History' },
  ciencia: { emoji: '🔬', es: 'Ciencia', va: 'Ciència', en: 'Science' },
  deporte: { emoji: '⚽', es: 'Deporte', va: 'Esport', en: 'Sport' },
  arte: { emoji: '🎨', es: 'Arte', va: 'Art', en: 'Art' },
  geografia: { emoji: '🗺️', es: 'Geografía', va: 'Geografia', en: 'Geography' },
  matematicas: { emoji: '➗', es: 'Matemáticas', va: 'Matemàtiques', en: 'Maths' },
  lengua: { emoji: '🔤', es: 'Lengua', va: 'Llengua', en: 'Language' },
  emocion: { emoji: '😊', es: 'Emociones', va: 'Emocions', en: 'Feelings' },
  accion: { emoji: '🏃', es: 'Acción (verbo)', va: 'Acció (verb)', en: 'Action (verb)' },
  cualidad: { emoji: '✨', es: 'Cómo es (adjetivo)', va: 'Com és (adjectiu)', en: 'Describing word (adjective)' },
  sociedad: { emoji: '🤝', es: 'Sociedad', va: 'Societat', en: 'Society' },
  familia: { emoji: '👪', es: 'Familia', va: 'Família', en: 'Family' },
};

/* ── Las reglas de ortografía (el texto de cada una, en `reglas.ts`) ── */

/** Castellano: las dificultades con regla de una línea (b y v, h, g y j, ll e y, c, z y qu, x, r y rr, m). */
export const REGLAS_ES = [
  'b-mb', 'b-bl-br', 'b-bu-bur-bus', 'b-bir', 'b-aba', 'b-bilidad', 'b-uso',
  'v-nv', 'v-adjetivo', 'v-uso',
  'h-hue-hie', 'h-hum', 'h-prefijo', 'h-intercalada', 'h-uso',
  'g-gen-geo', 'g-gue-gui', 'g-dieresis', 'j-aje-jero', 'j-uso',
  'll-illo', 'y-final', 'y-uso', 'll-uso',
  'c-ce-ci', 'z-za-zo-zu', 'z-plural', 'qu', 'cc', 'x-ex', 'x-uso',
  'rr', 'r-tras-nls', 'm-pb',
] as const;

/** Valenciano: ss, s, z, tz y ç, tx, ig, tg y tj, g y j, l·l, ll, ny, ix y x, h, dièresi, b y v, m, qu y gu, consonants finals. */
export const REGLAS_VA = [
  'ss', 's-sonora', 'z', 'tz', 'c-cedilla', 'c-ce-ci', 'qu', 'gu', 'dieresi',
  'g-ge-gi', 'j-ja-jo-ju', 'tg-tj', 'tx', 'ig',
  'l-geminada', 'll', 'ny', 'ix', 'x-inicial',
  'h', 'h-prefix', 'b-v-diferent', 'b-v-uso', 'mp-mb', 'consonant-final', 'rr',
] as const;

/** Inglés: letras que no suenan, consonantes dobles y grupos de letras con su sonido. */
export const REGLAS_EN = [
  'silent-k', 'silent-w', 'silent-b', 'silent-h', 'silent-gh', 'silent-l', 'silent-t', 'magic-e',
  'double-consonant', 'ck', 'tch', 'ph', 'wh', 'igh', 'ee-ea', 'ai-ay', 'oa-ow', 'c-soft', 'g-soft', 'qu', 'le-ending',
] as const;

export type ReglaEs = typeof REGLAS_ES[number];
export type ReglaVa = typeof REGLAS_VA[number];
export type ReglaEn = typeof REGLAS_EN[number];

export type IdReglaDe<L extends LenguaAhorcado> = L extends 'es' ? ReglaEs : L extends 'va' ? ReglaVa : ReglaEn;
export type IdReglaAhorcado = ReglaEs | ReglaVa | ReglaEn;

/** Los ids de las reglas de una lengua (para las pruebas: cada una tiene su texto en `reglas.ts`). */
export const REGLAS_DE: Readonly<Record<LenguaAhorcado, readonly IdReglaAhorcado[]>> = { es: REGLAS_ES, va: REGLAS_VA, en: REGLAS_EN };

/* ── Las entradas ── */

/** Una entrada tal como se escribe a mano en un banco de 3.º de Primaria a 4.º de ESO. */
export interface EntradaEscrita<L extends LenguaAhorcado> {
  palabra: string;
  cat: CategoriaAhorcado;
  /** La definición, en la lengua de la palabra. */
  def: string;
  /** El id del catálogo de dibujos, si el dibujo dice la palabra. */
  dibujo?: string;
  /** La regla de ortografía: con ella, la entrada es de «Ortografía difícil». */
  regla?: IdReglaDe<L>;
  /** Suele escribirse mal: al acertarla sale la tarjeta de la regla. */
  ojo?: boolean;
}

/** Un banco escrito a mano: las entradas de una lengua y un tramo. */
export interface BancoEscrito<L extends LenguaAhorcado> {
  lengua: L;
  tramo: Exclude<Tramo, 'p12'>;
  entradas: readonly EntradaEscrita<L>[];
}

/** Una entrada ya leída, como la usa la partida (`lib/juegos/ahorcado.ts`). */
export interface EntradaAhorcado extends ItemBanco {
  /** `${lengua}-${tramo}-${palabra}`. */
  id: string;
  lengua: LenguaAhorcado;
  tramo: Tramo;
  foco: FocoAhorcado;
  /** Bien escrita, en minúscula. */
  palabra: string;
  categoria: CategoriaAhorcado;
  /** La definición; `null` en 1.º y 2.º, donde la pista es el dibujo. */
  definicion: string | null;
  dibujo: string | null;
  regla: IdReglaAhorcado | null;
  ojo: boolean;
}

/** Cuántas entradas tiene que tener un banco para que su tramo se pueda elegir (`TRAMOS_AHORCADO`). */
export const MINIMO_BANCO: Readonly<Record<Tramo, { porFoco: number; objetivoPorFoco: number }>> = {
  // 1.º y 2.º salen de los dibujos: las que tienen pareja de firma en su foco
  p12: { porFoco: 40, objetivoPorFoco: 60 },
  p34: { porFoco: 60, objetivoPorFoco: 80 },
  p56: { porFoco: 60, objetivoPorFoco: 80 },
  e12: { porFoco: 60, objetivoPorFoco: 80 },
  e34: { porFoco: 60, objetivoPorFoco: 80 },
};

/** Cada regla que sale en un tramo, en 3 entradas o más; cada tramo, con 6 reglas distintas o más. */
export const MIN_POR_REGLA = 3;
export const MIN_REGLAS_POR_TRAMO = 6;

/** El id de una entrada. */
export const idAhorcado = (lengua: LenguaAhorcado, tramo: Tramo, palabra: string): string => `${lengua}-${tramo}-${palabra}`;

/** Una entrada escrita a mano, ya leída (sin comprobar: lo hacen las pruebas del banco). */
export function leerEscrita<L extends LenguaAhorcado>(lengua: L, tramo: Tramo, e: EntradaEscrita<L>): EntradaAhorcado {
  const palabra = e.palabra.toLocaleLowerCase(lengua === 'en' ? 'en' : 'es');
  return {
    id: idAhorcado(lengua, tramo, palabra), tramos: [tramo], foco: focoDeEscrita(e), firma: firmaAhorcado(palabra),
    lengua, tramo, palabra, categoria: e.cat, definicion: e.def, dibujo: e.dibujo ?? null, regla: e.regla ?? null, ojo: !!e.ojo,
  };
}
