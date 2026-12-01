/**
 * «Monstruos glotones», 1.º y 2.º de Primaria (30-11-2026): solo dibujos, sin leer. Tres menús, como pide el
 * apartado 7 de docs/JUEGOS_DISENO.md:
 *
 * - **Sonido inicial**: las palabras salen del diccionario de dibujos (`lib/juegos/dibujos.ts`), con su palabra
 *   inglesa. Solo consonantes de sonido regular (b, c, d, f, h, m, p, s, t; nada de c ante e o i, ni ch, sh, th, wh,
 *   kn o ph). Un dibujo con dos nombres ingleses solo entra si los dos empiezan igual (fish de pez y pescado: solo el
 *   pez; turtle y tortoise; bicycle y bike; hippo e hippopotamus; motorbike y motorcycle). El primero de cada letra es
 *   el del cartel («b» con la abeja) y no sale en la despensa con ese monstruo.
 * - **Colores**: red, yellow, green y blue, con dibujos de un color claro (mirados uno a uno: nada a medias, ni rayas
 *   de dos colores salvo los calcetines, azules y blancos).
 * - **Números**: del one al ten; el código pinta N copias de un dibujo, en filas de cinco (como un marco de diez).
 */
import { dibujoPorId } from '../../dibujos';
import { T3, type CategoriaMonstruo, type CosaMonstruo, type MenuMonstruo } from './tipos';

const P12 = ['p12'] as const;

/* ── Sonido inicial ── */

/** Por letra, los dibujos; el primero es el del cartel. */
const POR_LETRA: Record<string, readonly string[]> = {
  b: ['ani-abeja', 'ani-oso', 'ani-pajaro', 'com-platano', 'jue-pelota', 'tra-autobus', 'hog-cama', 'esc-libro', 'obj-campana', 'ani-mariposa', 'tra-bicicleta', 'com-pan', 'com-brocoli', 'fes-globos'],
  c: ['ani-gato', 'ani-vaca', 'tra-coche', 'com-tarta', 'com-zanahoria', 'ani-cocodrilo', 'his-castillo', 'his-corona', 'rop-abrigo', 'obj-vela', 'nat-cactus', 'tec-camara', 'tec-ordenador'],
  d: ['ani-perro', 'ani-pato', 'mus-tambor', 'ani-delfin', 'his-dinosaurio', 'cue-dragon', 'pro-medico', 'rop-vestido'],
  f: ['ani-pez', 'ani-rana', 'ani-zorro', 'nat-flor', 'cue-hada', 'lug-granja', 'pro-agricultor', 'pro-bombero'],
  h: ['ani-caballo', 'lug-casa', 'cue-mano', 'cue-corazon', 'tra-helicoptero', 'seg-casco', 'ani-hipopotamo', 'lug-hospital', 'tec-auriculares'],
  m: ['ani-mono', 'esp-luna', 'tec-raton', 'nat-seta', 'cue-sirena', 'tra-moto', 'esc-medalla', 'nat-montana', 'cie-iman', 'obj-microfono'],
  p: ['ani-cerdo', 'ani-pinguino', 'com-pera', 'mat-pizza', 'mus-piano', 'com-patata', 'esc-lapices', 'fes-calabaza', 'cue-princesa', 'his-piramide', 'pro-piloto', 'pro-pintor'],
  s: ['nat-sol', 'ani-serpiente', 'esp-estrella', 'ani-caracol', 'rop-calcetines', 'esc-tijeras', 'com-fresa', 'tra-submarino', 'ani-ardilla', 'cue-esqueleto', 'nat-copo'],
  t: ['nat-arbol', 'tra-tren', 'hog-mesa', 'com-tomate', 'ani-tortuga', 'jue-peluche', 'hog-grifo', 'mus-trompeta', 'tec-tablet'],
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
    ['tra-helicoptero', 'helicopter'], ['tra-moto', 'motorbike'], ['val-corazon', 'heart'], ['mus-tambor', 'drum'],
    ['tec-auriculares', 'headphones'], ['cie-iman', 'magnet'],
  ] },
  { id: 'yellow', css: '#facc15', nombre: ['amarillo', 'groc', 'yellow'], dibujos: [
    ['nat-sol', 'sun'], ['com-limon', 'lemon'], ['com-platano', 'banana'], ['com-queso', 'cheese'], ['ani-pato', 'duck'],
    ['esp-estrella', 'star'], ['obj-campana', 'bell'], ['tie-botas', 'wellies'], ['esp-luna', 'moon'], ['tra-submarino', 'submarine'],
    ['mus-trompeta', 'trumpet'], ['esc-autobus', 'school bus'],
  ] },
  { id: 'green', css: '#16a34a', nombre: ['verde', 'verd', 'green'], dibujos: [
    ['ani-rana', 'frog'], ['com-brocoli', 'broccoli'], ['nat-cactus', 'cactus'], ['nat-arbol', 'tree'], ['ani-cocodrilo', 'crocodile'],
    ['ani-serpiente', 'snake'], ['his-dinosaurio', 'dinosaur'], ['ani-tortuga', 'turtle'], ['cue-dragon', 'dragon'],
    ['fes-navidad', 'Christmas tree'], ['lug-bosque', 'forest'],
  ] },
  { id: 'blue', css: '#2563eb', nombre: ['azul', 'blau', 'blue'], dibujos: [
    ['ani-ballena', 'whale'], ['tra-autobus', 'bus'], ['rop-calcetines', 'socks'], ['seg-casco', 'helmet'], ['tec-movil', 'mobile phone'],
    ['obj-linterna', 'torch'], ['rop-zapatos', 'shoes'], ['hog-lampara', 'lamp'], ['tec-tablet', 'tablet'], ['esc-cuaderno', 'notebook'],
    ['dep-tenis', 'tennis racket'],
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
