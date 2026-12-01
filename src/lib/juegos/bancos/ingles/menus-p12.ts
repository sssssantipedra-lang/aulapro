/**
 * «Monstruos glotones», 1.º y 2.º de Primaria (30-11-2026): solo dibujos, sin leer. Tres menús, como pide el
 * apartado 7 de docs/JUEGOS_DISENO.md:
 *
 * - **Sonido inicial**: las palabras salen del diccionario de dibujos (`lib/juegos/dibujos.ts`), con su palabra
 *   inglesa. Solo consonantes de sonido regular (b, c, d, f, h, m, p, s, t; nada de c ante e o i, ni ch, sh, th, wh,
 *   kn o ph). Un dibujo con dos nombres ingleses solo entra si los dos empiezan igual (fish de pez y pescado: solo el
 *   pez; turtle y tortoise; bicycle y bike; hippo e hippopotamus; motorbike y motorcycle). El primero de cada letra es
 *   el del cartel («b» con la abeja) y no sale en la despensa con ese monstruo. **Fuera los dibujos que se ven como
 *   otra cosa que empieza por otra letra del menú** (`FUERA_DE_LETRAS`, revisión del 1-12-2026): el casco (es una
 *   bici), el oso y el peluche (el mismo osito: bear y teddy), el pan (con un vaso de leche delante), la seta (una
 *   amanita: toadstool) y la moto (una Vespa: scooter). El pájaro (bird) y la granja (farm) se quedan: son las
 *   palabras que se enseñan en 1.º y 2.º.
 * - **Colores**: red, yellow, green y blue, con dibujos de un color claro (mirados uno a uno y medidos: el color pedido
 *   ocupa casi todo el dibujo y no se ve otro color del menú; fuera la luna, el móvil, la tableta, el cuaderno, la
 *   raqueta, el cactus de maceta azul, el árbol de Navidad, los calcetines de rayas y el autobús escolar americano).
 * - **Números**: del one al ten; el código pinta N copias de un dibujo, en filas de cinco (como un marco de diez).
 */
import { dibujoPorId } from '../../dibujos';
import { T3, type CategoriaMonstruo, type CosaMonstruo, type MenuMonstruo } from './tipos';

const P12 = ['p12'] as const;

/**
 * Los dibujos que no pueden ir en el sonido inicial ni en los colores: se ven como otra cosa (una prueba lo vigila).
 * Si se redibujan, se pueden volver a usar.
 */
export const FUERA_DE_LETRAS: readonly string[] = ['seg-casco', 'ani-oso', 'jue-peluche', 'com-pan', 'nat-seta', 'tra-moto'];

/* ── Sonido inicial ── */

/** Por letra, los dibujos; el primero es el del cartel. */
const POR_LETRA: Record<string, readonly string[]> = {
  b: ['ani-abeja', 'ani-pajaro', 'com-platano', 'jue-pelota', 'tra-autobus', 'hog-cama', 'esc-libro', 'obj-campana', 'ani-mariposa', 'tra-bicicleta', 'com-brocoli', 'fes-globos'],
  c: ['ani-gato', 'ani-vaca', 'tra-coche', 'com-tarta', 'com-zanahoria', 'ani-cocodrilo', 'his-castillo', 'his-corona', 'rop-abrigo', 'obj-vela', 'nat-cactus', 'tec-camara', 'tec-ordenador'],
  d: ['ani-perro', 'ani-pato', 'mus-tambor', 'ani-delfin', 'his-dinosaurio', 'cue-dragon', 'pro-medico', 'rop-vestido'],
  f: ['ani-pez', 'ani-rana', 'ani-zorro', 'nat-flor', 'cue-hada', 'lug-granja', 'pro-agricultor', 'pro-bombero'],
  h: ['ani-caballo', 'lug-casa', 'cue-mano', 'cue-corazon', 'tra-helicoptero', 'ani-hipopotamo', 'lug-hospital', 'tec-auriculares'],
  m: ['ani-mono', 'esp-luna', 'tec-raton', 'cue-sirena', 'esc-medalla', 'nat-montana', 'cie-iman', 'obj-microfono'],
  p: ['ani-cerdo', 'ani-pinguino', 'com-pera', 'mat-pizza', 'mus-piano', 'com-patata', 'esc-lapices', 'fes-calabaza', 'cue-princesa', 'his-piramide', 'pro-piloto', 'pro-pintor'],
  s: ['nat-sol', 'ani-serpiente', 'esp-estrella', 'ani-caracol', 'rop-calcetines', 'esc-tijeras', 'com-fresa', 'tra-submarino', 'ani-ardilla', 'cue-esqueleto', 'nat-copo'],
  t: ['nat-arbol', 'tra-tren', 'hog-mesa', 'com-tomate', 'ani-tortuga', 'hog-grifo', 'mus-trompeta', 'tec-tablet'],
};

/** La palabra inglesa de un dibujo del diccionario. */
const ingles = (id: string): string => {
  const d = dibujoPorId(id);
  if (!d) throw new Error(`Monstruos: el dibujo ${id} no está en el diccionario`);
  return d.en.palabra;
};

const letras: MenuMonstruo = {
  id: 'p12-letras', tramos: P12, tipo: 'letras', nombre: 'Sonido inicial', ejemplo: 'b: bee, bus',
  categorias: Object.entries(POR_LETRA).map(([l, ids]): CategoriaMonstruo => ({
    id: l, cartel: l, antojo: `I only eat things that start with ${l}!`, ejemplo: `like ${ingles(ids[0])}`,
    ejemploId: `p12-letras-${ids[0]}`, ejemploDibujo: ids[0],
    regla: T3(`Empiezan por el sonido de la ${l}.`, `Comencen amb el so de la ${l}.`, `They start with the ${l} sound.`),
  })),
  cosas: Object.entries(POR_LETRA).flatMap(([l, ids]) => ids.map((id): CosaMonstruo => ({
    id: `p12-letras-${id}`, texto: ingles(id), dibujo: id, cat: l,
  }))),
};

/* ── Colores ── */

const POR_COLOR: { id: string; css: string; nombre: [string, string, string]; dibujos: [string, string][] }[] = [
  { id: 'red', css: '#dc2626', nombre: ['rojo', 'vermell', 'red'], dibujos: [
    ['com-fresa', 'strawberry'], ['com-tomate', 'tomato'], ['com-manzana', 'apple'], ['tra-coche', 'car'], ['rop-abrigo', 'coat'],
    ['tra-helicoptero', 'helicopter'], ['tra-moto', 'scooter'], ['val-corazon', 'heart'], ['mus-tambor', 'drum'],
    ['tec-auriculares', 'headphones'], ['cie-iman', 'magnet'],
  ] },
  { id: 'yellow', css: '#facc15', nombre: ['amarillo', 'groc', 'yellow'], dibujos: [
    ['nat-sol', 'sun'], ['com-limon', 'lemon'], ['com-platano', 'banana'], ['com-queso', 'cheese'], ['ani-pato', 'duck'],
    ['esp-estrella', 'star'], ['obj-campana', 'bell'], ['tie-botas', 'wellies'], ['tra-submarino', 'submarine'], ['mus-trompeta', 'trumpet'],
  ] },
  { id: 'green', css: '#16a34a', nombre: ['verde', 'verd', 'green'], dibujos: [
    ['ani-rana', 'frog'], ['com-brocoli', 'broccoli'], ['nat-arbol', 'tree'], ['ani-cocodrilo', 'crocodile'], ['ani-serpiente', 'snake'],
    ['his-dinosaurio', 'dinosaur'], ['ani-tortuga', 'turtle'], ['cue-dragon', 'dragon'], ['lug-bosque', 'forest'], ['esc-pizarra', 'board'],
  ] },
  { id: 'blue', css: '#2563eb', nombre: ['azul', 'blau', 'blue'], dibujos: [
    ['ani-ballena', 'whale'], ['tra-autobus', 'bus'], ['obj-linterna', 'torch'], ['rop-zapatos', 'shoes'], ['hog-lampara', 'lamp'],
    ['mat-cubo', 'cube'], ['tec-raton', 'mouse'], ['hog-grifo', 'tap'], ['mus-piano', 'piano'], ['obj-microfono', 'microphone'],
  ] },
];

const colores: MenuMonstruo = {
  id: 'p12-colores', tramos: P12, tipo: 'colores', nombre: 'Colores', ejemplo: 'red, yellow, green, blue',
  categorias: POR_COLOR.map((c): CategoriaMonstruo => ({
    id: c.id, cartel: c.id, antojo: `I only eat ${c.id.toUpperCase()} things!`, ejemplo: `like ${c.dibujos[0][1]}`,
    ejemploId: `p12-colores-${c.dibujos[0][0]}`, ejemploDibujo: c.dibujos[0][0], color: c.css,
    regla: T3(`${c.id} es el ${c.nombre[0]}.`, `${c.id} és el ${c.nombre[1]}.`, `It is ${c.nombre[2]}.`),
  })),
  cosas: POR_COLOR.flatMap(c => c.dibujos.map(([id, en]): CosaMonstruo => ({ id: `p12-colores-${id}`, texto: en, dibujo: id, cat: c.id }))),
};

/* ── Números ── */

export const NUMEROS_EN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'] as const;

/** Los dibujos que se cuentan: sencillos, que se distinguen bien aunque sean pequeños. */
const PARA_CONTAR: [string, string, string][] = [
  ['com-manzana', 'apple', 'apples'], ['esp-estrella', 'star', 'stars'], ['jue-pelota', 'ball', 'balls'], ['ani-pato', 'duck', 'ducks'],
  ['ani-pez', 'fish', 'fish'], ['nat-flor', 'flower', 'flowers'], ['com-fresa', 'strawberry', 'strawberries'], ['ani-abeja', 'bee', 'bees'],
  ['tra-coche', 'car', 'cars'], ['com-platano', 'banana', 'bananas'], ['ani-gato', 'cat', 'cats'], ['ani-mariposa', 'butterfly', 'butterflies'],
];

const numeros: MenuMonstruo = {
  id: 'p12-numeros', tramos: P12, tipo: 'numeros', nombre: 'Números', ejemplo: 'three, five, seven',
  categorias: NUMEROS_EN.map((w, k): CategoriaMonstruo => ({
    id: String(k + 1), cartel: w, antojo: `I only eat ${w.toUpperCase()} things!`, ejemplo: '',
    regla: T3(`${w} es el ${k + 1}.`, `${w} és el ${k + 1}.`, `${w} is ${k + 1}.`),
  })),
  cosas: NUMEROS_EN.flatMap((w, k) => PARA_CONTAR.map(([id, uno, varios]): CosaMonstruo => ({
    id: `p12-numeros-${k + 1}-${id}`, texto: k === 0 ? `one ${uno}` : `${w} ${varios}`, dibujo: id, cat: String(k + 1), cuenta: k + 1,
  }))),
};

export const MENUS_P12: readonly MenuMonstruo[] = [letras, colores, numeros];
