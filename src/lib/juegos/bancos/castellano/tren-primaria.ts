/**
 * El banco de Primaria de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4): las palabras con sus
 * rasgos, escritas a mano. Las frases no se escriben una a una: el tren las fabrica por reglas con estas palabras
 * (`lib/juegos/tren.ts`), y la comprobación del puente solo mira los rasgos.
 *
 * - **Nombres**: los seres (sujetos, casi todos con su dibujo del catálogo) y las cosas (complementos directos, con lo
 *   que pueden ser: comida, bebida, lectura, cosa, algo que se construye o un sitio que se visita). Singular y plural a
 *   mano. Los de género común («el pirata», «la pirata») llevan `comun` y nunca salen con una trampa de género.
 * - **Determinantes**, **adjetivos** (sus cuatro formas), **verbos** (con lo que admiten y su animación; la
 *   conjugación la hace `conjugar.ts`), **sintagmas con preposición** de un solo vagón («en la playa», «a tu abuelo»),
 *   **adverbios** (si admiten «muy») y **pronombres**.
 * Sin nombres de personas: «mi abuela», «la maestra», «los vecinos». Sin verbos violentos ni combinaciones
 * desagradables: ningún ser es complemento directo (solo las cosas), y los adjetivos de los seres no hablan del cuerpo.
 */
import type { Tramo } from '../../tramos';
import type {
  AdjetivoTren, AdverbioTren, AnimVerbo, DeterminanteTren, FuncionSP, Genero, NombreTren, PronombreTren, SintagmaPrep, UsoCD, VerboTren,
} from './tren-tipos';

const P12: readonly Tramo[] = ['p12', 'p34', 'p56'];
const P34: readonly Tramo[] = ['p34', 'p56'];
const P56: readonly Tramo[] = ['p56'];

/* ── Nombres ── */

/** Un ser: singular, plural (si no es el regular), género y dibujo. */
const ser = (sg: string, g: Genero, dibujo: string | null, o: { pl?: string; tramos?: readonly Tramo[]; comun?: boolean } = {}): NombreTren & { comun?: boolean } => ({
  id: `ser-${sg}`, sg, pl: o.pl ?? `${sg}s`, g, ser: true, usos: [], ...(dibujo ? { dibujo } : {}),
  tramos: o.tramos ?? (dibujo ? P12 : P34), ...(o.comun ? { comun: true } : {}), ...(PERSONAS.has(sg) ? { persona: true } : {}),
});

/** Las personas: con ellas no salen los adjetivos de color («los niños grises»). */
const PERSONAS = new Set(['princesa', 'bruja', 'mago', 'rey', 'abuela', 'abuelo', 'niña', 'niño', 'caballero', 'vikingo', 'pirata', 'astronauta', 'cocinero', 'bombero', 'pintor', 'panadero', 'pescador', 'cartero', 'agricultor', 'veterinario', 'hermana', 'hermano', 'prima', 'primo', 'vecina', 'vecino', 'amiga', 'amigo', 'maestra', 'maestro', 'marinero', 'exploradora', 'jugadora']);

/** Una cosa: lo que puede ser como complemento directo. */
const cosa = (sg: string, pl: string, g: Genero, usos: readonly UsoCD[], dibujo: string | null, o: { masa?: boolean; tramos?: readonly Tramo[] } = {}): NombreTren => ({
  id: `cosa-${sg}`, sg, pl, g, ser: false, usos, ...(dibujo ? { dibujo } : {}), ...(o.masa ? { masa: true } : {}),
  tramos: o.tramos ?? (dibujo ? P12 : P34), ...(ADJS_COMIDA[sg] ? { adjs: ADJS_COMIDA[sg].map(x => `adj-${x}`) } : {}),
});

/**
 * Los adjetivos de cada comida y bebida, nombre a nombre: «la sopa caliente», «el pan crujiente», «el helado frío»;
 * nunca «el helado caliente», «la sopa crujiente» ni «la leche redonda».
 */
const ADJS_COMIDA: Readonly<Record<string, readonly string[]>> = {
  pan: ['delicioso', 'sabroso', 'caliente', 'crujiente', 'fresco'],
  queso: ['delicioso', 'sabroso', 'fresco'],
  helado: ['delicioso', 'sabroso', 'dulce', 'frío'],
  tarta: ['delicioso', 'sabroso', 'dulce'],
  pescado: ['delicioso', 'sabroso', 'fresco', 'jugoso'],
  brócoli: ['sabroso', 'fresco', 'caliente'],
  manzana: ['delicioso', 'dulce', 'jugoso', 'crujiente', 'fresco'],
  fresa: ['delicioso', 'dulce', 'jugoso', 'fresco'],
  uva: ['delicioso', 'dulce', 'jugoso', 'fresco'],
  zanahoria: ['crujiente', 'fresco'],
  plátano: ['delicioso', 'dulce'],
  naranja: ['delicioso', 'dulce', 'jugoso', 'fresco'],
  pera: ['delicioso', 'dulce', 'jugoso', 'fresco'],
  sandía: ['delicioso', 'dulce', 'jugoso', 'fresco', 'frío'],
  huevo: ['fresco'],
  bocadillo: ['delicioso', 'sabroso'],
  pizza: ['delicioso', 'sabroso', 'caliente', 'crujiente'],
  sopa: ['delicioso', 'sabroso', 'caliente'],
  hoja: ['fresco'],
  leche: ['frío', 'caliente', 'fresco'],
  zumo: ['frío', 'fresco', 'dulce'],
};

export const NOMBRES_TREN: readonly (NombreTren & { comun?: boolean })[] = [
  /* Seres con dibujo (desde 1.º) */
  ser('abeja', 'f', 'ani-abeja'),
  ser('ardilla', 'f', 'ani-ardilla'),
  ser('ballena', 'f', 'ani-ballena'),
  ser('búho', 'm', 'ani-buho'),
  ser('caballo', 'm', 'ani-caballo'),
  ser('caracol', 'm', 'ani-caracol', { pl: 'caracoles' }),
  ser('cebra', 'f', 'ani-cebra'),
  ser('cerdo', 'm', 'ani-cerdo'),
  ser('cocodrilo', 'm', 'ani-cocodrilo'),
  ser('conejo', 'm', 'ani-conejo'),
  ser('delfín', 'm', 'ani-delfin', { pl: 'delfines' }),
  ser('elefante', 'm', 'ani-elefante'),
  ser('gallina', 'f', 'ani-gallina'),
  ser('gato', 'm', 'ani-gato'),
  ser('hipopótamo', 'm', 'ani-hipopotamo'),
  ser('hormiga', 'f', 'ani-hormiga'),
  ser('jirafa', 'f', 'ani-jirafa'),
  ser('león', 'm', 'ani-leon', { pl: 'leones' }),
  ser('mariposa', 'f', 'ani-mariposa'),
  ser('mono', 'm', 'ani-mono'),
  ser('oso', 'm', 'ani-oso'),
  ser('oveja', 'f', 'ani-oveja'),
  ser('pájaro', 'm', 'ani-pajaro'),
  ser('pato', 'm', 'ani-pato'),
  ser('perro', 'm', 'ani-perro'),
  ser('pez', 'm', 'ani-pez', { pl: 'peces' }),
  ser('pingüino', 'm', 'ani-pinguino'),
  ser('pulpo', 'm', 'ani-pulpo'),
  ser('rana', 'f', 'ani-rana'),
  ser('serpiente', 'f', 'ani-serpiente'),
  ser('tiburón', 'm', 'ani-tiburon', { pl: 'tiburones' }),
  ser('tortuga', 'f', 'ani-tortuga'),
  ser('vaca', 'f', 'ani-vaca'),
  ser('zorro', 'm', 'ani-zorro'),
  ser('lobo', 'm', 'cue-lobo'),
  ser('dinosaurio', 'm', 'his-dinosaurio'),
  ser('mamut', 'm', 'his-mamut'),
  ser('dragón', 'm', 'cue-dragon', { pl: 'dragones' }),
  ser('sirena', 'f', 'cue-sirena'),
  ser('unicornio', 'm', 'cue-unicornio'),
  ser('princesa', 'f', 'cue-princesa'),
  ser('bruja', 'f', 'cue-bruja'),
  ser('mago', 'm', 'cue-mago'),
  ser('rey', 'm', 'cue-rey', { pl: 'reyes' }),
  ser('duende', 'm', 'cue-duende'),
  ser('abuela', 'f', 'per-abuela'),
  ser('abuelo', 'm', 'per-abuelo'),
  ser('niña', 'f', 'per-nina'),
  ser('niño', 'm', 'per-nino'),
  ser('caballero', 'm', 'his-caballero'),
  ser('vikingo', 'm', 'his-vikingo'),
  /* Seres desde 3.º (con dibujo o sin él) */
  ser('pirata', 'm', 'his-pirata', { tramos: P34, comun: true }),
  ser('astronauta', 'm', 'esp-astronauta', { tramos: P34, comun: true }),
  ser('cocinero', 'm', 'pro-cocinero', { tramos: P34 }),
  ser('bombero', 'm', 'pro-bombero', { tramos: P34 }),
  ser('pintor', 'm', 'pro-pintor', { pl: 'pintores', tramos: P34 }),
  ser('panadero', 'm', 'pro-panadero', { tramos: P34 }),
  ser('pescador', 'm', 'pro-pescador', { pl: 'pescadores', tramos: P34 }),
  ser('cartero', 'm', 'pro-cartero', { tramos: P34 }),
  ser('agricultor', 'm', 'pro-agricultor', { pl: 'agricultores', tramos: P34 }),
  ser('veterinario', 'm', 'pro-veterinario', { tramos: P34 }),
  ser('hermana', 'f', null),
  ser('hermano', 'm', null),
  ser('prima', 'f', null),
  ser('primo', 'm', null),
  ser('vecina', 'f', null),
  ser('vecino', 'm', null),
  ser('amiga', 'f', null),
  ser('amigo', 'm', null),
  ser('maestra', 'f', null),
  ser('maestro', 'm', null),
  ser('gigante', 'm', null, { comun: true }),
  ser('marinero', 'm', null),
  ser('exploradora', 'f', null),
  ser('jugadora', 'f', null),

  /* Cosas (complementos directos) */
  cosa('pan', 'panes', 'm', ['comida'], 'com-pan', { masa: true }),
  cosa('queso', 'quesos', 'm', ['comida'], 'com-queso', { masa: true }),
  cosa('helado', 'helados', 'm', ['comida', 'cocina'], 'com-helado', { masa: true }),
  cosa('tarta', 'tartas', 'f', ['comida', 'cocina'], 'com-tarta', { masa: true }),
  cosa('pescado', 'pescados', 'm', ['comida', 'cocina'], 'com-pescado', { masa: true }),
  cosa('brócoli', 'brócolis', 'm', ['comida', 'cocina'], 'com-brocoli', { masa: true }),
  cosa('manzana', 'manzanas', 'f', ['comida'], 'com-manzana'),
  cosa('fresa', 'fresas', 'f', ['comida'], 'com-fresa'),
  cosa('uva', 'uvas', 'f', ['comida'], 'com-uvas'),
  cosa('zanahoria', 'zanahorias', 'f', ['comida'], 'com-zanahoria'),
  cosa('plátano', 'plátanos', 'm', ['comida'], 'com-platano'),
  cosa('naranja', 'naranjas', 'f', ['comida'], 'com-naranja'),
  cosa('pera', 'peras', 'f', ['comida'], 'com-pera'),
  cosa('sandía', 'sandías', 'f', ['comida'], 'com-sandia'),
  cosa('huevo', 'huevos', 'm', ['comida', 'cocina'], 'com-huevo'),
  cosa('bocadillo', 'bocadillos', 'm', ['comida', 'cocina'], 'idi-bocadillo'),
  cosa('pizza', 'pizzas', 'f', ['comida', 'cocina'], 'mat-pizza'),
  cosa('sopa', 'sopas', 'f', ['comida', 'cocina'], null, { masa: true }),
  cosa('hoja', 'hojas', 'f', ['comida', 'dibujo'], null),
  cosa('leche', 'leches', 'f', ['bebida'], null, { masa: true, tramos: P12 }),
  cosa('zumo', 'zumos', 'm', ['bebida'], null, { masa: true, tramos: P12 }),
  cosa('libro', 'libros', 'm', ['lectura', 'escritura', 'cosa'], 'esc-libro'),
  cosa('carta', 'cartas', 'f', ['lectura', 'escritura'], 'idi-carta'),
  cosa('periódico', 'periódicos', 'm', ['lectura'], 'obj-periodico'),
  cosa('cuento', 'cuentos', 'm', ['lectura', 'escritura'], null, { tramos: P12 }),
  cosa('poema', 'poemas', 'm', ['lectura', 'escritura'], null),
  cosa('pelota', 'pelotas', 'f', ['cosa', 'lanzar'], 'jue-pelota'),
  cosa('cometa', 'cometas', 'f', ['cosa', 'dibujo'], 'jue-cometa'),
  cosa('tesoro', 'tesoros', 'm', ['cosa', 'dibujo'], 'his-tesoro'),
  cosa('llave', 'llaves', 'f', ['cosa'], 'obj-llave'),
  cosa('regalo', 'regalos', 'm', ['cosa'], 'val-regalo'),
  cosa('globo', 'globos', 'm', ['cosa', 'lanzar', 'dibujo'], 'fes-globos'),
  cosa('corona', 'coronas', 'f', ['cosa', 'dibujo'], 'his-corona'),
  cosa('linterna', 'linternas', 'f', ['cosa'], 'obj-linterna'),
  cosa('mochila', 'mochilas', 'f', ['cosa'], 'esc-mochila'),
  cosa('flor', 'flores', 'f', ['cosa', 'dibujo'], 'nat-flor'),
  cosa('estrella', 'estrellas', 'f', ['dibujo'], 'esp-estrella'),
  cosa('castillo', 'castillos', 'm', ['construir', 'dibujo', 'visita', 'exploracion'], 'his-castillo'),
  cosa('cohete', 'cohetes', 'm', ['construir', 'dibujo'], 'esp-cohete'),
  cosa('robot', 'robots', 'm', ['construir', 'dibujo'], 'cie-robot'),
  cosa('casa', 'casas', 'f', ['construir', 'dibujo'], 'lug-casa'),
  cosa('puente', 'puentes', 'm', ['construir', 'dibujo'], 'lug-puente'),
  cosa('cueva', 'cuevas', 'f', ['visita', 'exploracion'], 'nat-cueva'),
  cosa('isla', 'islas', 'f', ['visita', 'exploracion', 'dibujo'], 'nat-isla'),
  cosa('bosque', 'bosques', 'm', ['exploracion'], 'lug-bosque'),
  cosa('ciudad', 'ciudades', 'f', ['visita'], 'lug-ciudad'),
  cosa('montaña', 'montañas', 'f', ['exploracion', 'dibujo'], 'nat-montana'),
  cosa('granja', 'granjas', 'f', ['visita'], 'lug-granja'),
  cosa('museo', 'museos', 'm', ['visita'], null),
  cosa('biblioteca', 'bibliotecas', 'f', ['visita'], 'lug-biblioteca'),
];

/* ── Determinantes ── */

const det = (texto: string, tipo: DeterminanteTren['tipo'], g: Genero | null, n: 's' | 'p', tramos = P34): DeterminanteTren => ({ texto, tipo, g, n, tramos });

export const DETERMINANTES_TREN: readonly DeterminanteTren[] = [
  det('el', 'art', 'm', 's', P12), det('la', 'art', 'f', 's', P12), det('los', 'art', 'm', 'p', P12), det('las', 'art', 'f', 'p', P12),
  det('un', 'ind', 'm', 's'), det('una', 'ind', 'f', 's'), det('unos', 'ind', 'm', 'p'), det('unas', 'ind', 'f', 'p'),
  det('este', 'dem', 'm', 's'), det('esta', 'dem', 'f', 's'), det('estos', 'dem', 'm', 'p'), det('estas', 'dem', 'f', 'p'),
  det('ese', 'dem', 'm', 's'), det('esa', 'dem', 'f', 's'), det('esos', 'dem', 'm', 'p'), det('esas', 'dem', 'f', 'p'),
  det('aquel', 'dem', 'm', 's'), det('aquella', 'dem', 'f', 's'), det('aquellos', 'dem', 'm', 'p'), det('aquellas', 'dem', 'f', 'p'),
  det('mi', 'pos', null, 's'), det('mis', 'pos', null, 'p'), det('tu', 'pos', null, 's'), det('tus', 'pos', null, 'p'),
  det('su', 'pos', null, 's'), det('sus', 'pos', null, 'p'),
];

/* ── Adjetivos ── */

type ParaAdj = AdjetivoTren['para'];
/** Variable en -o / -a. */
const adjO = (ms: string, para: ParaAdj, tramos = P34): AdjetivoTren => {
  const r = ms.slice(0, -1);
  return { id: `adj-${ms}`, ms, fs: `${r}a`, mp: `${ms}s`, fp: `${r}as`, para, tramos };
};
/** Invariable en el género (verde, feliz, azul): el plural, a mano si no es en -s. */
const adjI = (s: string, p: string, para: ParaAdj, tramos = P34): AdjetivoTren => ({ id: `adj-${s}`, ms: s, fs: s, mp: p, fp: p, para, tramos });
/** Las cuatro formas a mano (juguetón, juguetona, juguetones, juguetonas). */
const adj4 = (ms: string, fs: string, mp: string, fp: string, para: ParaAdj, tramos = P34): AdjetivoTren => ({ id: `adj-${ms}`, ms, fs, mp, fp, para, tramos });

export const ADJETIVOS_TREN: readonly AdjetivoTren[] = [
  /* De los seres (sin hablar del cuerpo) */
  adjO('pequeño', ['ser', 'cosa']), adjI('enorme', 'enormes', ['ser', 'cosa']), adjO('gigantesco', ['ser', 'cosa']),
  adjI('valiente', 'valientes', ['ser']), adjO('simpático', ['ser']), adjO('travieso', ['ser']),
  adj4('juguetón', 'juguetona', 'juguetones', 'juguetonas', ['ser']), adjO('hambriento', ['ser']), adjI('alegre', 'alegres', ['ser']),
  adjI('feliz', 'felices', ['ser']), adjO('contento', ['ser']), adjO('cansado', ['ser']), adjO('curioso', ['ser']),
  adjO('rápido', ['ser']), adjO('lento', ['ser']), adjI('veloz', 'veloces', ['ser']), adjI('elegante', 'elegantes', ['ser']),
  adjO('divertido', ['ser']), adjO('tranquilo', ['ser']), adjO('ruidoso', ['ser']), adjI('amable', 'amables', ['ser']),
  adj4('dormilón', 'dormilona', 'dormilones', 'dormilonas', ['ser']), adjO('presumido', ['ser']), adjI('fuerte', 'fuertes', ['ser']),
  adjO('distraído', ['ser']), adj4('trabajador', 'trabajadora', 'trabajadores', 'trabajadoras', ['ser']),
  /* Colores */
  adjI('verde', 'verdes', ['ser', 'cosa']), adjI('azul', 'azules', ['ser', 'cosa']), adjO('amarillo', ['ser', 'cosa']),
  adjO('rojo', ['ser', 'cosa']), adjO('blanco', ['ser', 'cosa']), adjO('negro', ['ser', 'cosa']),
  adjI('marrón', 'marrones', ['ser', 'cosa']), adjI('gris', 'grises', ['ser', 'cosa']),
  /* De las cosas */
  adjI('brillante', 'brillantes', ['cosa']), adjO('antiguo', ['cosa']), adjO('nuevo', ['cosa']), adjO('mágico', ['cosa']),
  adjO('precioso', ['cosa']), adjO('misterioso', ['cosa']), adjO('redondo', ['cosa']),
  /* De la comida y la bebida (cada una, con los suyos: `ADJS_COMIDA`) */
  adjO('delicioso', ['comida']), adjO('sabroso', ['comida']), adjI('dulce', 'dulces', ['comida', 'bebida']), adjO('fresco', ['comida', 'bebida']),
  adjI('caliente', 'calientes', ['comida', 'bebida']), adjO('jugoso', ['comida']), adjI('crujiente', 'crujientes', ['comida']),
  adjO('frío', ['comida', 'bebida']),
];

/* ── Verbos ── */

const ver = (lema: string, anim: AnimVerbo, cd: UsoCD | null, o: { oblig?: boolean; tramos?: readonly Tramo[]; destinatario?: boolean; mov?: boolean } = {}): VerboTren & { destinatario?: boolean; mov?: boolean } => ({
  lema, anim, cd, ...(o.oblig ? { cdOblig: true } : {}), tramos: o.tramos ?? P12,
  ...(o.destinatario ? { destinatario: true } : {}), ...(o.mov ? { mov: true } : {}),
});

export const VERBOS_TREN: readonly (VerboTren & { destinatario?: boolean; mov?: boolean })[] = [
  ver('saltar', 'saltar', null, { mov: true }),
  ver('correr', 'correr', null, { mov: true }),
  ver('volar', 'volar', null, { mov: true }),
  ver('nadar', 'nadar', null, { mov: true }),
  ver('dormir', 'dormir', null),
  ver('comer', 'comer', 'comida'),
  ver('bailar', 'bailar', null),
  ver('cantar', 'cantar', null, { destinatario: true }),
  ver('leer', 'leer', 'lectura', { destinatario: true }),
  ver('pintar', 'pintar', 'dibujo'),
  ver('jugar', 'saltar', null),
  ver('beber', 'comer', 'bebida'),
  ver('reír', 'reir', null),
  ver('caminar', 'caminar', null, { mov: true }),
  ver('descansar', 'dormir', null),
  ver('patinar', 'correr', null, { mov: true }),
  ver('dibujar', 'pintar', 'dibujo'),
  ver('pasear', 'caminar', null, { mov: true }),
  /* Desde 3.º */
  ver('cocinar', 'pintar', 'cocina', { tramos: P34, destinatario: true }),
  ver('buscar', 'buscar', 'cosa', { oblig: true, tramos: P34 }),
  ver('encontrar', 'buscar', 'cosa', { oblig: true, tramos: P34 }),
  ver('construir', 'pintar', 'construir', { oblig: true, tramos: P34 }),
  ver('escribir', 'leer', 'escritura', { tramos: P34, destinatario: true }),
  ver('preparar', 'pintar', 'cocina', { oblig: true, tramos: P34, destinatario: true }),
  ver('visitar', 'caminar', 'visita', { oblig: true, tramos: P34 }),
  ver('explorar', 'buscar', 'exploracion', { oblig: true, tramos: P34 }),
  ver('hacer', 'pintar', 'construir', { oblig: true, tramos: P34 }),
  ver('traer', 'caminar', 'cosa', { oblig: true, tramos: P34, destinatario: true }),
  ver('merendar', 'comer', 'comida', { tramos: P34 }),
  ver('lanzar', 'saltar', 'lanzar', { oblig: true, tramos: P34 }),
  ver('viajar', 'caminar', null, { tramos: P34, mov: true }),
  ver('flotar', 'volar', null, { tramos: P34, mov: true }),
];

/* ── Sintagmas con preposición (un vagón) ── */

const sp = (texto: string, funcion: FuncionSP, o: { dibujo?: string; fondo?: SintagmaPrep['fondo']; tramos?: readonly Tramo[]; solo?: readonly string[] } = {}): SintagmaPrep => ({
  texto, funcion, ...(o.dibujo ? { dibujo: o.dibujo } : {}), ...(o.fondo ? { fondo: o.fondo } : {}), ...(o.solo ? { solo: o.solo } : {}), tramos: o.tramos ?? P12,
});

/** Los verbos que tienen sentido con «para la fiesta», «para el concurso»… */
const PARA = ['cocinar', 'preparar', 'pintar', 'dibujar', 'cantar', 'bailar', 'escribir', 'hacer', 'construir', 'traer', 'buscar'];

export const SINTAGMAS_TREN: readonly SintagmaPrep[] = [
  /* Lugares con dibujo (desde 1.º) */
  sp('en la playa', 'lugar', { dibujo: 'lug-playa' }),
  sp('en el parque', 'lugar', { dibujo: 'lug-parque' }),
  sp('en el río', 'lugar', { dibujo: 'nat-rio', fondo: 'agua' }),
  sp('en el bosque', 'lugar', { dibujo: 'lug-bosque' }),
  sp('en la cama', 'lugar', { dibujo: 'hog-cama' }),
  sp('en la granja', 'lugar', { dibujo: 'lug-granja' }),
  sp('en el castillo', 'lugar', { dibujo: 'his-castillo' }),
  sp('en la montaña', 'lugar', { dibujo: 'nat-montana' }),
  sp('en la isla', 'lugar', { dibujo: 'nat-isla', fondo: 'mar' }),
  sp('en la cueva', 'lugar', { dibujo: 'nat-cueva' }),
  sp('en la nieve', 'lugar', { dibujo: 'nat-copo', fondo: 'nieve' }),
  sp('en el mar', 'lugar', { fondo: 'mar' }),
  sp('en la ciudad', 'lugar', { dibujo: 'lug-ciudad' }),
  sp('en el desierto', 'lugar', { dibujo: 'nat-desierto' }),
  sp('en la biblioteca', 'lugar', { dibujo: 'lug-biblioteca' }),
  sp('en el estadio', 'lugar', { dibujo: 'lug-estadio' }),
  /* Desde 3.º */
  sp('sobre el castillo', 'lugar', { dibujo: 'his-castillo', fondo: 'cielo', tramos: P34 }),
  sp('bajo la lluvia', 'lugar', { dibujo: 'nat-lluvia', tramos: P34 }),
  sp('sobre el puente', 'lugar', { dibujo: 'lug-puente', tramos: P34 }),
  sp('en el cielo', 'lugar', { fondo: 'cielo', tramos: P34 }),
  sp('junto al faro', 'lugar', { dibujo: 'lug-faro', fondo: 'mar', tramos: P34 }),
  sp('en el mercado', 'lugar', { dibujo: 'lug-mercado', tramos: P34 }),
  sp('entre los árboles', 'lugar', { dibujo: 'nat-arbol', tramos: P34 }),
  sp('en el jardín', 'lugar', { dibujo: 'nat-flor', tramos: P34 }),
  /* 5.º y 6.º: lugares */
  sp('en el coro', 'lugar', { dibujo: 'mus-clave', tramos: P56, solo: ['cantar'] }),
  sp('en la nave', 'lugar', { dibujo: 'esp-cohete', fondo: 'cielo', tramos: P56, solo: ['flotar', 'volar', 'dormir', 'comer', 'leer', 'viajar', 'descansar', 'jugar', 'escribir', 'dibujar', 'beber', 'reír'] }),
  sp('en el museo', 'lugar', { dibujo: 'art-marco', tramos: P56, solo: ['pintar', 'dibujar', 'pasear', 'caminar', 'escribir', 'leer'] }),
  sp('en la cocina', 'lugar', { dibujo: 'hog-olla', tramos: P56, solo: ['cocinar', 'preparar', 'comer', 'merendar', 'beber', 'cantar', 'bailar', 'reír'] }),
  sp('en el patio', 'lugar', { dibujo: 'jue-columpio', tramos: P56 }),
  sp('en el escenario', 'lugar', { dibujo: 'obj-microfono', tramos: P56, solo: ['cantar', 'bailar', 'saltar', 'reír', 'leer', 'pintar'] }),
  sp('en la piscina', 'lugar', { dibujo: 'dep-natacion', fondo: 'agua', tramos: P56, solo: ['nadar', 'saltar', 'jugar', 'descansar', 'reír'] }),
  sp('en casa', 'lugar', { dibujo: 'lug-casa', tramos: P56 }),
  sp('en el colegio', 'lugar', { dibujo: 'esc-pizarra', tramos: P56 }),
  sp('en el pueblo', 'lugar', { dibujo: 'lug-casa', tramos: P56 }),
  /* Compañía */
  sp('con la clase', 'compania', { tramos: P56 }),
  sp('con sus amigos', 'compania', { tramos: P56 }),
  sp('con mis primos', 'compania', { tramos: P56 }),
  sp('con su familia', 'compania', { tramos: P56 }),
  sp('con el equipo', 'compania', { tramos: P56 }),
  sp('con los vecinos', 'compania', { tramos: P56 }),
  sp('con tu hermana', 'compania', { tramos: P56 }),
  sp('con su abuelo', 'compania', { tramos: P56 }),
  /* Destinatario (a quién) */
  sp('a tu abuelo', 'destinatario', { tramos: P56 }),
  sp('a mi abuela', 'destinatario', { tramos: P56 }),
  sp('a sus amigas', 'destinatario', { tramos: P56 }),
  sp('a la maestra', 'destinatario', { tramos: P56 }),
  sp('a los vecinos', 'destinatario', { tramos: P56 }),
  sp('a su hermano', 'destinatario', { tramos: P56 }),
  sp('a vuestra prima', 'destinatario', { tramos: P56 }),
  sp('a nuestros primos', 'destinatario', { tramos: P56 }),
  /* Dirección (con los verbos de movimiento) */
  sp('hacia la meta', 'direccion', { tramos: P56 }),
  sp('hacia el puerto', 'direccion', { tramos: P56 }),
  sp('por el parque', 'direccion', { tramos: P56 }),
  sp('por la orilla', 'direccion', { tramos: P56 }),
  sp('por el camino', 'direccion', { tramos: P56 }),
  sp('hasta la cima', 'direccion', { tramos: P56 }),
  sp('hacia el castillo', 'direccion', { tramos: P56 }),
  sp('desde la ventana', 'direccion', { tramos: P56 }),
  /* Tiempo */
  sp('por la mañana', 'tiempo', { tramos: P56 }),
  sp('por la tarde', 'tiempo', { tramos: P56 }),
  sp('por la noche', 'tiempo', { tramos: P56 }),
  sp('durante el recreo', 'tiempo', { tramos: P56 }),
  sp('en verano', 'tiempo', { tramos: P56 }),
  sp('en invierno', 'tiempo', { tramos: P56 }),
  sp('después de comer', 'tiempo', { tramos: P56 }),
  sp('los domingos', 'tiempo', { tramos: P56 }),
  /* Modo y finalidad */
  sp('sin miedo', 'modo', { tramos: P56 }),
  sp('sin prisa', 'modo', { tramos: P56 }),
  sp('con cuidado', 'modo', { tramos: P56 }),
  sp('con alegría', 'modo', { tramos: P56 }),
  sp('para la fiesta', 'finalidad', { tramos: P56, solo: PARA }),
  sp('para el concurso', 'finalidad', { tramos: P56, solo: PARA }),
  sp('para la excursión', 'finalidad', { tramos: P56, solo: PARA }),
  sp('para el festival', 'finalidad', { tramos: P56, solo: PARA }),
];

/* ── Adverbios (5.º y 6.º) ── */

const adv = (texto: string, clase: AdverbioTren['clase'], gradable: boolean, con?: string): AdverbioTren =>
  ({ texto, clase, gradable, tramos: P56, ...(con ? { con: con.split(' ') } : {}) });

/**
 * Los adverbios, con los verbos con los que van los de modo: el generador no junta «duermen deprisa» ni «flotan
 * cuidadosamente». Los de lugar no salen con un complemento de lugar ni con un complemento directo, y los de cantidad,
 * «siempre» y «también», sin complemento directo (`advsPara` en `trenManos.ts`).
 */
export const ADVERBIOS_TREN: readonly AdverbioTren[] = [
  adv('bien', 'modo', true, 'bailar cantar cocinar comer construir correr descansar dibujar dormir escribir jugar lanzar leer nadar patinar pintar preparar saltar'),
  adv('despacio', 'modo', true, 'beber caminar comer correr dibujar escribir leer nadar pasear patinar pintar viajar volar'),
  adv('deprisa', 'modo', true, 'beber buscar caminar comer correr escribir leer nadar patinar saltar volar'),
  adv('lentamente', 'modo', true, 'beber caminar comer escribir flotar leer nadar pasear patinar viajar volar'),
  adv('rápidamente', 'modo', true, 'beber buscar caminar comer construir correr escribir leer nadar patinar saltar volar'),
  adv('tranquilamente', 'modo', true, 'caminar comer descansar dormir flotar leer merendar nadar pasear viajar'),
  adv('alegremente', 'modo', true, 'bailar caminar cantar jugar pasear patinar reír saltar'),
  adv('cuidadosamente', 'modo', true, 'buscar cocinar construir dibujar escribir lanzar pintar preparar'),
  adv('silenciosamente', 'modo', true, 'buscar caminar comer dibujar escribir leer pintar'),
  adv('suavemente', 'modo', true, 'bailar cantar flotar lanzar pintar volar'),
  adv('mucho', 'cantidad', false), adv('poco', 'cantidad', true), adv('demasiado', 'cantidad', false), adv('bastante', 'cantidad', false),
  adv('siempre', 'tiempo', false), adv('a menudo', 'tiempo', true), adv('pronto', 'tiempo', true), adv('tarde', 'tiempo', true),
  adv('temprano', 'tiempo', true), adv('ahora', 'tiempo', false), adv('luego', 'tiempo', false),
  adv('aquí', 'lugar', false), adv('allí', 'lugar', false), adv('cerca', 'lugar', true), adv('lejos', 'lugar', true),
  adv('también', 'otro', false),
];

/** «muy»: va delante de un adjetivo o de un adverbio que lo admite. */
export const MUY = 'muy';

/* ── Pronombres personales de sujeto (5.º y 6.º) ── */

export const PRONOMBRES_TREN: readonly PronombreTren[] = [
  { texto: 'yo', pers: 1, n: 's', g: null }, { texto: 'tú', pers: 2, n: 's', g: null },
  { texto: 'él', pers: 3, n: 's', g: 'm' }, { texto: 'ella', pers: 3, n: 's', g: 'f' },
  { texto: 'nosotros', pers: 1, n: 'p', g: 'm' }, { texto: 'nosotras', pers: 1, n: 'p', g: 'f' },
  { texto: 'vosotros', pers: 2, n: 'p', g: 'm' }, { texto: 'vosotras', pers: 2, n: 'p', g: 'f' },
  { texto: 'ellos', pers: 3, n: 'p', g: 'm' }, { texto: 'ellas', pers: 3, n: 'p', g: 'f' },
];
