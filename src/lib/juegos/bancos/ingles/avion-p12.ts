/**
 * «El avión de las frases», 1.º y 2.º de Primaria (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8): grupos nominales y
 * frases de 2 a 4 palabras, **generados por plantillas** desde dibujos del diccionario (`lib/juegos/dibujos.ts`) con
 * nombre inglés inequívoco. Cada globo lleva su señal (el dibujo, puntos para el número, una mancha para el color, una
 * cara para like y don't) y el billete enseña lo que la frase tiene que decir, así que las trampas se deciden mirando.
 *
 * Cuatro focos:
 * - **Números**: «three apples» (trampas: apple y el número de al lado, «four»).
 * - **¿Cómo es?**: «a big elephant» (trampa: small; el billete lo enseña grande) y «the frog is green» (trampa: otro
 *   color; el dibujo es de un solo color).
 * - **a / an**: «it's a cat» (trampa: an) e «it's an egg» (trampa: a); con dos trampas, también el plural.
 * - **Me gusta**: «I like bananas» con la cara sonriente (trampa: don't) e «I don't like carrots» con la cara triste
 *   (trampa: likes; con animales que no se comen, el singular: «I don't like cat»).
 * Las listas de dibujos están escritas a mano y una prueba comprueba que existen y que su nombre inglés no es ambiguo.
 */
import { dibujoPorId } from '../../dibujos';
import type { FraseAvion, Senal, Trampa } from './avion-tipos';

const P12 = ['p12'] as const;

export const NUMEROS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'] as const;

/** La palabra inglesa (singular y plural) de un dibujo del diccionario. */
function nombre(id: string): { s: string; p: string; vocal: boolean } {
  const d = dibujoPorId(id);
  if (!d) throw new Error(`Avión: el dibujo ${id} no está en el diccionario`);
  return { s: d.en.palabra, p: d.en.pluralDe, vocal: d.en.sonidoVocal };
}

/** Los dibujos de cada plantilla: contables, de una sola palabra y con un nombre inglés que nadie duda. */
export const DIBUJOS_NUMEROS: readonly string[] = [
  'com-manzana', 'com-platano', 'com-pera', 'com-limon', 'com-fresa', 'com-tomate', 'com-huevo', 'com-zanahoria',
  'ani-gato', 'ani-perro', 'ani-pato', 'ani-abeja', 'ani-rana', 'esp-estrella', 'jue-pelota', 'tra-coche', 'obj-llave', 'nat-flor',
];
export const DIBUJOS_TAMANO: readonly string[] = [
  'ani-elefante', 'ani-caracol', 'ani-perro', 'ani-gato', 'ani-ballena', 'ani-hormiga', 'ani-pulpo', 'ani-rana',
  'jue-pelota', 'nat-arbol', 'lug-casa', 'tra-coche', 'com-manzana', 'com-huevo', 'esp-cohete', 'his-dinosaurio',
  'nat-flor', 'his-castillo', 'ani-abeja', 'ani-pato',
];
/** Dibujos de casi un solo color (los mismos que miden los colores de «Monstruos glotones»). */
export const DIBUJOS_COLOR: readonly (readonly [string, 'red' | 'yellow' | 'green' | 'blue'])[] = [
  ['com-fresa', 'red'], ['com-tomate', 'red'], ['com-manzana', 'red'], ['tra-coche', 'red'], ['rop-abrigo', 'red'], ['mus-tambor', 'red'],
  ['nat-sol', 'yellow'], ['com-limon', 'yellow'], ['com-platano', 'yellow'], ['ani-pato', 'yellow'], ['esp-estrella', 'yellow'], ['obj-campana', 'yellow'],
  ['ani-rana', 'green'], ['nat-arbol', 'green'], ['ani-cocodrilo', 'green'], ['ani-serpiente', 'green'], ['his-dinosaurio', 'green'], ['cue-dragon', 'green'],
  ['ani-ballena', 'blue'], ['tra-autobus', 'blue'], ['hog-lampara', 'blue'], ['mus-piano', 'blue'],
];
export const DIBUJOS_A: readonly string[] = [
  // Sin «esc-libro»: el dibujo es una pila de libros y la frase dice «a book»
  'ani-gato', 'ani-perro', 'ani-rana', 'com-tarta', 'ani-abeja', 'ani-pato', 'lug-casa', 'tra-coche',
  'jue-cometa', 'ani-caballo', 'com-pera', 'com-platano', 'cue-unicornio',
];
export const DIBUJOS_AN: readonly string[] = [
  'com-manzana', 'com-naranja', 'com-huevo', 'ani-elefante', 'ani-buho', 'ani-pulpo', 'cue-ojo', 'cue-oreja',
  'nat-isla', 'tie-paraguas', 'esp-astronauta', 'ani-hormiga',
];
/**
 * Los animales que no se comen: con ellos, «I like cat» siempre está mal y el singular puede ser trampa. Con comida
 * (y con pato o conejo, que también son carne), el singular es inglés correcto («I don't like tomato», el sabor), así
 * que su trampa es «likes» (revisión del 1-12-2026).
 */
export const ANIMALES_GUSTOS: ReadonlySet<string> = new Set([
  'ani-gato', 'ani-perro', 'ani-serpiente', 'ani-rana', 'ani-abeja', 'ani-caballo', 'ani-mono', 'ani-tiburon',
]);
export const DIBUJOS_GUSTOS: readonly string[] = [
  'com-manzana', 'com-platano', 'com-zanahoria', 'com-tomate', 'com-fresa', 'com-pera', 'com-naranja', 'com-huevo',
  'com-limon', 'ani-gato', 'ani-perro', 'ani-serpiente', 'ani-rana', 'ani-abeja', 'ani-caballo',
  'ani-conejo', 'ani-mono', 'ani-pato', 'ani-tiburon',
];

export const COLORES: Readonly<Record<'red' | 'yellow' | 'green' | 'blue', string>> = {
  red: '#dc2626', yellow: '#facc15', green: '#16a34a', blue: '#2563eb',
};
const COLORES_LISTA = Object.keys(COLORES) as ('red' | 'yellow' | 'green' | 'blue')[];

/** Una frase con su firma: foco, número de palabras y número de trampas. */
function frase(id: string, foco: string, texto: string, trampas: Trampa[], f: Omit<FraseAvion, 'id' | 'tramos' | 'foco' | 'firma' | 'frase' | 'trampas'>): FraseAvion {
  const palabras = texto.split('|').flatMap(t => t.replace(/^\s*[a-z]:/, '').trim().split(/\s+/));
  // Solo las señales de los globos que salen (la de una trampa que esta vez no está, fuera)
  const salen = new Set([...palabras, ...trampas.map(t => t.palabra)]);
  const senales = f.senales ? Object.fromEntries(Object.entries(f.senales).filter(([w]) => salen.has(w))) : undefined;
  return { id, tramos: P12, foco, firma: `${foco}|${palabras.length}|${trampas.length}`, frase: texto, trampas, ...f, ...(senales ? { senales } : {}) };
}

/* ── Números: «three apples» ── */

function numeros(): FraseAvion[] {
  const out: FraseAvion[] = [];
  DIBUJOS_NUMEROS.forEach((id, k) => {
    const w = nombre(id);
    for (let n = 1; n <= 5; n++) {
      const num = NUMEROS_EN[n];
      const cosa = n === 1 ? w.s : w.p;
      // Con uno, la trampa es el plural; con varios, el singular
      const t1: Trampa = n === 1
        ? { palabra: w.p, regla: 'singular', bien: w.s, ej: `one ${w.s}` }
        : { palabra: w.s, regla: 'plural-s', bien: w.p, ej: `${num} ${w.p}` };
      // Siempre también el número de al lado: con una sola trampa, tocar globos al azar acababa la frase antes que
      // pensarla (revisión del 1-12-2026)
      const otro = n === 1 ? 2 : n === 5 ? 4 : k % 2 === 0 ? n + 1 : n - 1;
      const trampas = [t1, { palabra: NUMEROS_EN[otro], regla: 'contar', bien: num }];
      const senales: Record<string, Senal> = {
        [num]: { tipo: 'puntos', n }, [cosa]: { tipo: 'dibujo', id, n: n === 1 ? 1 : 2 },
        [t1.palabra]: { tipo: 'dibujo', id, n: n === 1 ? 2 : 1 }, [NUMEROS_EN[otro]]: { tipo: 'puntos', n: otro },
      };
      out.push(frase(`p12-num-${n}-${id}`, 'p12-numeros', `o:${num} ${cosa}`, trampas, {
        billete: { marca: '', dibujos: [{ id, n }] }, senales,
      }));
    }
  });
  return out;
}

/* ── ¿Cómo es?: «a big elephant» y «the frog is green» ── */

function comoEs(): FraseAvion[] {
  const out: FraseAvion[] = [];
  DIBUJOS_TAMANO.forEach((id, k) => {
    const w = nombre(id);
    for (const grande of [true, false]) {
      const adj = grande ? 'big' : 'small';
      const otro = grande ? 'small' : 'big';
      const trampas: Trampa[] = [{ palabra: otro, regla: grande ? 'grande' : 'pequeno', bien: adj }];
      // Con el nombre que empieza por vocal, también «an»: va «a» porque el adjetivo empieza por consonante
      if (w.vocal && (k % 2 === 0 || !grande)) trampas.push({ palabra: 'an', regla: 'a-consonante', bien: 'a', ej: `a ${adj} ${w.s}` });
      out.push(frase(`p12-tam-${adj}-${id}`, 'p12-como', `o:a ${adj} ${w.s}`, trampas, {
        billete: { marca: '', dibujos: [{ id, tam: grande ? 'grande' : 'pequeno' }] },
        patron: { regla: 'adj-antes', claves: [adj, w.s], ej: `a ${adj} ${w.s}` },
        senales: { [adj]: { tipo: 'tam', grande }, [otro]: { tipo: 'tam', grande: !grande }, [w.s]: { tipo: 'dibujo', id } },
      }));
    }
  });
  DIBUJOS_COLOR.forEach(([id, color], k) => {
    const w = nombre(id);
    const otros = COLORES_LISTA.filter(c => c !== color);
    const t = [otros[k % 3], otros[(k + 1) % 3]];
    const trampas: Trampa[] = t.slice(0, k % 2 === 0 ? 1 : 2).map(c => ({ palabra: c, regla: 'color', bien: color }));
    const senales: Record<string, Senal> = { [w.s]: { tipo: 'dibujo', id }, [color]: { tipo: 'color', css: COLORES[color] } };
    for (const x of trampas) senales[x.palabra] = { tipo: 'color', css: COLORES[x.palabra as keyof typeof COLORES] };
    out.push(frase(`p12-col-${id}`, 'p12-como', `s:the ${w.s} | v:is | o:${color}`, trampas, {
      billete: { marca: '.', dibujos: [{ id }] }, senales,
      patron: { regla: 'sujeto-primero', claves: ['is', color], ej: `the ${w.s} is ${color}` },
    }));
  });
  return out;
}

/* ── a / an: «it's a cat» e «it's an egg» ── */

function aAn(): FraseAvion[] {
  const out: FraseAvion[] = [];
  [...DIBUJOS_A, ...DIBUJOS_AN].forEach((id, k) => {
    const w = nombre(id);
    const art = w.vocal ? 'an' : 'a';
    const trampas: Trampa[] = [w.vocal
      ? { palabra: 'a', regla: 'an-vocal', bien: 'an', ej: `an ${w.s}` }
      : { palabra: 'an', regla: 'a-consonante', bien: 'a', ej: `a ${w.s}` }];
    if (k % 2 === 1) trampas.push({ palabra: w.p, regla: 'singular', bien: w.s, ej: `${art} ${w.s}` });
    out.push(frase(`p12-aan-${id}`, 'p12-a-an', `v:it's | o:${art} ${w.s}`, trampas, {
      billete: { marca: '.', dibujos: [{ id }] },
      patron: { regla: 'its-a', claves: ["it's"] },
      senales: { [w.s]: { tipo: 'dibujo', id }, [w.p]: { tipo: 'dibujo', id, n: 2 } },
    }));
  });
  return out;
}

/* ── Me gusta: «I like bananas» e «I don't like carrots» ── */

function gustos(): FraseAvion[] {
  const out: FraseAvion[] = [];
  DIBUJOS_GUSTOS.forEach((id, k) => {
    const w = nombre(id);
    const senales: Record<string, Senal> = {
      like: { tipo: 'cara', si: true }, likes: { tipo: 'cara', si: true }, "don't": { tipo: 'cara', si: false },
      [w.p]: { tipo: 'dibujo', id, n: 2 }, [w.s]: { tipo: 'dibujo', id },
    };
    const animal = ANIMALES_GUSTOS.has(id);
    // La segunda trampa: el singular con un animal; con comida, «likes» (el singular sería correcto)
    const segunda = (ej: string): Trampa => (animal
      ? { palabra: w.s, regla: 'gusta-plural', bien: w.p, ej }
      : { palabra: 'likes', regla: 'like-i', bien: 'like', ej: ej.replace(/ \S+$/, '') });
    // Le gusta: la trampa es «don't» (y una de cada dos, la segunda)
    out.push(frase(`p12-gus-si-${id}`, 'p12-gustos', `s:I | v:like | o:${w.p}`,
      k % 2 === 0 ? [{ palabra: "don't", regla: 'gusta-si', bien: 'like' }] : [{ palabra: "don't", regla: 'gusta-si', bien: 'like' }, segunda(`I like ${w.p}`)],
      { billete: { marca: '.', dibujos: [{ id, n: 2 }], cara: 'si' }, senales, patron: { regla: 'sujeto-primero', claves: ['I', 'like'], ej: `I like ${w.p}` } }));
    // No le gusta: la trampa es la segunda. «like» va sin cara (la sonriente diría lo contrario que el billete)
    const { like: _sonrie, likes: _sonrie2, ...senalesNo } = senales;
    void _sonrie; void _sonrie2;
    out.push(frase(`p12-gus-no-${id}`, 'p12-gustos', `s:I | v:don't like | o:${w.p}`,
      [segunda(`I don't like ${w.p}`)],
      { billete: { marca: '.', dibujos: [{ id, n: 2 }], cara: 'no' }, senales: senalesNo, patron: { regla: 'sujeto-primero', claves: ['I', "don't"], ej: `I don't like ${w.p}` } }));
  });
  return out;
}

export const FRASES_P12: readonly FraseAvion[] = [...numeros(), ...comoEs(), ...aAn(), ...gustos()];
