/**
 * Piezas libres de Geometría de «Pizarra y herramientas» (7-12-2026): bloques de patrón, polígonos regulares,
 * tangram y pentominós. Aquí solo hay cuentas puras (vértices, contornos y cómo se colocan los juegos); el dibujo
 * está en `components/pizarra/piezas/geometria.tsx`.
 *
 * Todos los contornos van con el centro de su rectángulo envolvente en (0, 0) y el eje y hacia abajo, como pide el
 * contrato (`tipos.ts`): así `tam` y `contorno` dicen lo mismo.
 */

import type { Punto, Tam, ValorDato, PiezaNueva } from './tipos';

/** El lado de los bloques de patrón y de los polígonos regulares. */
export const LADO_GEO = 64;
/** El lado del cuadrado que forman las siete piezas del tangram. */
export const LADO_TANGRAM = 320;
/** La casilla de los pentominós. */
export const CASILLA_PENTOMINO = 40;

/* ── Ayudas ── */

/** El rectángulo envolvente de unos puntos. */
export function caja(puntos: readonly Punto[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of puntos) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/** Las medidas del rectángulo envolvente. */
export function tamDe(puntos: readonly Punto[]): Tam {
  const c = caja(puntos);
  return { ancho: c.maxX - c.minX, alto: c.maxY - c.minY };
}

/** Mueve unos puntos para que el centro de su rectángulo envolvente quede en (0, 0). */
export function centrar(puntos: readonly Punto[]): Punto[] {
  const c = caja(puntos);
  const cx = (c.minX + c.maxX) / 2, cy = (c.minY + c.maxY) / 2;
  return puntos.map(p => ({ x: limpio(p.x - cx), y: limpio(p.y - cy) }));
}

/** Quita el polvo de coma flotante (−0, 1e−14) para que las pruebas y el SVG queden limpios. */
function limpio(n: number): number {
  const r = Math.round(n * 1e6) / 1e6;
  return Object.is(r, -0) ? 0 : r;
}

/**
 * Lo mismo que hace la capa con una pieza: espejo horizontal (si está volteada), giro en el sentido de las agujas
 * del reloj (con el eje y hacia abajo) y traslado a su centro.
 */
export function colocar(puntos: readonly Punto[], x: number, y: number, rot: number, volteada = false): Punto[] {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return puntos.map(p => {
    const px = volteada ? -p.x : p.x;
    return { x: limpio(x + px * c - p.y * s), y: limpio(y + px * s + p.y * c) };
  });
}

/** Área de un polígono simple (fórmula del cordón), siempre positiva. */
export function area(puntos: readonly Punto[]): number {
  let s = 0;
  for (let i = 0; i < puntos.length; i++) {
    const a = puntos[i], b = puntos[(i + 1) % puntos.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

/** Oscurece un color hex (para el contorno de una pieza del mismo color). `f` es lo que queda: 0,6 = 60 %. */
export function oscurecer(hex: string, f = 0.62): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

/** Puntos de un polígono en un atributo `points` de SVG. */
export function puntosSvg(puntos: readonly Punto[]): string {
  return puntos.map(p => `${limpio(p.x)},${limpio(p.y)}`).join(' ');
}

/* ── Polígonos regulares ── */

export const LADOS_MIN = 3;
export const LADOS_MAX = 12;

/** Lados válidos (de 3 a 12, enteros). */
export function ladosValidos(v: unknown): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : 6;
  return Math.min(LADOS_MAX, Math.max(LADOS_MIN, n));
}

/**
 * Los vértices de un polígono regular de `lados` lados de longitud `lado`, con un lado horizontal abajo (como se
 * dibuja en el cuaderno), centrado por su rectángulo envolvente. Van en el sentido de las agujas del reloj.
 */
export function verticesPoligonoRegular(lados: number, lado = LADO_GEO): Punto[] {
  const n = ladosValidos(lados);
  const r = lado / (2 * Math.sin(Math.PI / n));
  // El lado de abajo va de (−lado/2, ·) a (lado/2, ·): sus vértices están a 90° ± 180°/n (eje y hacia abajo).
  const inicio = Math.PI / 2 + Math.PI / n;
  const pts: Punto[] = [];
  for (let i = 0; i < n; i++) {
    const a = inicio + (i * 2 * Math.PI) / n;
    pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
  }
  return centrar(pts);
}

/** Colores que se pueden elegir para un polígono regular (el primero, de partida). */
export const COLORES_POLIGONO = [
  '#3a7bd5', '#e0453a', '#3fae5a', '#f5c518', '#9b59b6', '#f28c28', '#1fa2a6', '#d6589a',
] as const;

/** El nombre de un polígono regular por su número de lados (clave en castellano para `t`). */
export const NOMBRE_POLIGONO: Record<number, string> = {
  3: 'Triángulo equilátero', 4: 'Cuadrado@@poligono', 5: 'Pentágono regular', 6: 'Hexágono regular',
  7: 'Heptágono regular', 8: 'Octógono regular', 9: 'Eneágono regular', 10: 'Decágono regular',
  11: 'Endecágono regular', 12: 'Dodecágono regular',
};

/** Cambia los lados de un polígono sin salirse de 3 a 12. */
export function cambiarLados(lados: number, delta: number): number {
  return ladosValidos(ladosValidos(lados) + delta);
}

/** Cuánto mide cada ángulo interior de un polígono regular, en grados. */
export function anguloInterior(lados: number): number {
  const n = ladosValidos(lados);
  return ((n - 2) * 180) / n;
}

/* ── Bloques de patrón ── */

export const FORMAS_PATRON = ['hexagono', 'trapecio', 'rombo', 'triangulo', 'cuadrado', 'estrecho'] as const;
export type FormaPatron = typeof FORMAS_PATRON[number];

/** Colores de aula de siempre para cada bloque (amarillo, rojo, azul, verde, naranja y beige). */
export const COLOR_PATRON: Record<FormaPatron, string> = {
  hexagono: '#f5c518',
  trapecio: '#e0453a',
  rombo: '#3a7bd5',
  triangulo: '#3fae5a',
  cuadrado: '#f28c28',
  estrecho: '#e3cfa4',
};

/** Nombre de cada bloque (clave en castellano para `t`). */
export const NOMBRE_PATRON: Record<FormaPatron, string> = {
  hexagono: 'Hexágono@@patron',
  trapecio: 'Trapecio',
  rombo: 'Rombo ancho',
  triangulo: 'Triángulo@@patron',
  cuadrado: 'Cuadrado@@patron',
  estrecho: 'Rombo estrecho',
};

export function formaPatron(v: unknown): FormaPatron {
  return (FORMAS_PATRON as readonly unknown[]).includes(v) ? (v as FormaPatron) : 'hexagono';
}

/** Un rombo de lado `l` con su ángulo agudo `grados`, con la diagonal larga horizontal. */
function rombo(l: number, grados: number): Punto[] {
  const a = (grados * Math.PI) / 180 / 2;
  const dx = l * Math.cos(a), dy = l * Math.sin(a);
  return [{ x: -dx, y: 0 }, { x: 0, y: -dy }, { x: dx, y: 0 }, { x: 0, y: dy }];
}

/**
 * El contorno de cada bloque de patrón, con lado 64. Encajan entre ellos como los de madera: dos trapecios hacen un
 * hexágono, tres rombos anchos también y seis triángulos, igual.
 */
export function verticesPatron(forma: FormaPatron, l = LADO_GEO): Punto[] {
  const h = (l * Math.sqrt(3)) / 2;
  switch (forma) {
    case 'hexagono': return verticesPoligonoRegular(6, l);
    case 'triangulo': return verticesPoligonoRegular(3, l);
    case 'cuadrado': return verticesPoligonoRegular(4, l);
    case 'trapecio': return centrar([{ x: -l, y: h }, { x: -l / 2, y: 0 }, { x: l / 2, y: 0 }, { x: l, y: h }]);
    case 'rombo': return centrar(rombo(l, 60));
    case 'estrecho': return centrar(rombo(l, 30));
  }
}

/** Un puñado de cada bloque para el recurso «Bloques de patrón». */
export const PUNADO_PATRON: Record<FormaPatron, number> = {
  hexagono: 2, trapecio: 3, rombo: 3, triangulo: 6, cuadrado: 3, estrecho: 3,
};

/**
 * El puñado de bloques, en filas por forma y sin pisarse, centrado en el punto donde se suelta. Cada fila deja
 * 16 de aire entre piezas.
 */
export function punadoPatron(): PiezaNueva[] {
  const aire = 16;
  const filas = FORMAS_PATRON.map(forma => {
    const t = tamDe(verticesPatron(forma));
    return { forma, n: PUNADO_PATRON[forma], t, ancho: PUNADO_PATRON[forma] * t.ancho + (PUNADO_PATRON[forma] - 1) * aire };
  });
  // Una fila por bloque, una debajo de otra: así cabe junto al menú de recursos abierto (unos 830 × 700).
  const columnas = [filas];
  const anchoCol = columnas.map(c => Math.max(...c.map(f => f.ancho)));
  const altoCol = columnas.map(c => c.reduce((s, f) => s + f.t.alto, 0) + (c.length - 1) * aire * 2);
  const separacion = 48;
  const anchoTotal = anchoCol.reduce((s, a) => s + a, 0) + (anchoCol.length - 1) * separacion;
  const out: PiezaNueva[] = [];
  let x0 = -anchoTotal / 2;
  columnas.forEach((col, ci) => {
    let y = -altoCol[ci] / 2;
    for (const f of col) {
      let x = x0;
      for (let i = 0; i < f.n; i++) {
        out.push({ tipo: 'geo-patron', dx: limpio(x + f.t.ancho / 2), dy: limpio(y + f.t.alto / 2), rot: 0, datos: { forma: f.forma } });
        x += f.t.ancho + aire;
      }
      y += f.t.alto + aire * 2;
    }
    x0 += anchoCol[ci] + separacion;
  });
  return out;
}

/* ── Tangram ── */

export const PIEZAS_TANGRAM = ['grande', 'mediano', 'pequeno', 'cuadrado', 'paralelogramo'] as const;
export type PiezaTangram = typeof PIEZAS_TANGRAM[number];

export const NOMBRE_TANGRAM: Record<PiezaTangram, string> = {
  grande: 'Triángulo grande',
  mediano: 'Triángulo mediano',
  pequeno: 'Triángulo pequeño',
  cuadrado: 'Cuadrado@@tangram',
  paralelogramo: 'Paralelogramo',
};

/** Colores de cada pieza en el juego (los dos grandes y los dos pequeños, distintos entre sí). */
export const COLORES_TANGRAM = ['#e0453a', '#3a7bd5', '#3fae5a', '#f5c518', '#9b59b6', '#f28c28', '#1fa2a6'] as const;

/** El color de partida de cada pieza (en `COLORES_TANGRAM`) si no se ha elegido otro. */
export const COLOR_TANGRAM_DE: Record<PiezaTangram, number> = { grande: 0, mediano: 2, pequeno: 3, cuadrado: 5, paralelogramo: 6 };

export function piezaTangram(v: unknown): PiezaTangram {
  return (PIEZAS_TANGRAM as readonly unknown[]).includes(v) ? (v as PiezaTangram) : 'grande';
}

/**
 * Cada pieza en su postura de partida (sin girar): los triángulos con la hipotenusa arriba y el ángulo recto abajo,
 * el cuadrado recto y el paralelogramo tumbado. Con el cuadrado entero de 320: los grandes tienen 320 de
 * hipotenusa; el mediano, 160 de cateto; los pequeños, 160 de hipotenusa; el cuadrado, 160 de diagonal, y el
 * paralelogramo, lados de 160 y de 80√2.
 */
export function verticesTangram(pieza: PiezaTangram, lado = LADO_TANGRAM): Punto[] {
  const u = lado / 4;
  const r2 = Math.SQRT2;
  switch (pieza) {
    case 'grande': return centrar([{ x: 0, y: 0 }, { x: 4 * u, y: 0 }, { x: 2 * u, y: 2 * u }]);
    case 'mediano': return centrar([{ x: 0, y: 0 }, { x: 2 * r2 * u, y: 0 }, { x: r2 * u, y: r2 * u }]);
    case 'pequeno': return centrar([{ x: 0, y: 0 }, { x: 2 * u, y: 0 }, { x: u, y: u }]);
    case 'cuadrado': return centrar([{ x: 0, y: 0 }, { x: r2 * u, y: 0 }, { x: r2 * u, y: r2 * u }, { x: 0, y: r2 * u }]);
    case 'paralelogramo': return centrar([{ x: 0, y: u }, { x: u, y: 0 }, { x: 3 * u, y: 0 }, { x: 2 * u, y: u }]);
  }
}

/**
 * Las siete piezas en el cuadrado de 320, en unidades de 80 (de 0 a 4) y con el eje y hacia abajo: dos grandes
 * arriba y a la izquierda, el mediano en la esquina de abajo a la derecha y el resto en medio.
 */
const CUADRADO_TANGRAM: readonly { pieza: PiezaTangram; color: number; v: readonly [number, number][] }[] = [
  { pieza: 'grande', color: 0, v: [[0, 0], [4, 0], [2, 2]] },
  { pieza: 'grande', color: 1, v: [[0, 0], [2, 2], [0, 4]] },
  { pieza: 'mediano', color: 2, v: [[4, 2], [4, 4], [2, 4]] },
  { pieza: 'pequeno', color: 3, v: [[3, 1], [4, 0], [4, 2]] },
  { pieza: 'pequeno', color: 4, v: [[2, 2], [3, 3], [1, 3]] },
  { pieza: 'cuadrado', color: 5, v: [[2, 2], [3, 1], [4, 2], [3, 3]] },
  { pieza: 'paralelogramo', color: 6, v: [[0, 4], [1, 3], [3, 3], [2, 4]] },
];

/** Si dos listas de puntos son el mismo conjunto (en cualquier orden), con tolerancia. */
function mismosPuntos(a: readonly Punto[], b: readonly Punto[], tol = 0.01): boolean {
  if (a.length !== b.length) return false;
  const usados = new Set<number>();
  for (const p of a) {
    const i = b.findIndex((q, j) => !usados.has(j) && Math.abs(p.x - q.x) < tol && Math.abs(p.y - q.y) < tol);
    if (i < 0) return false;
    usados.add(i);
  }
  return true;
}

/**
 * Busca el giro (de 45 en 45), el volteo y el centro con los que la pieza en su postura de partida cae justo sobre
 * `destino`. Devuelve `null` si no hay ninguno (no debería pasar con un tangram bien hecho).
 */
export function encajarEn(base: readonly Punto[], destino: readonly Punto[]): { x: number; y: number; rot: number; volteada: boolean } | null {
  for (const volteada of [false, true]) {
    for (let rot = 0; rot < 360; rot += 45) {
      const girada = colocar(base, 0, 0, rot, volteada);
      for (const q of girada) {
        const x = destino[0].x - q.x, y = destino[0].y - q.y;
        if (mismosPuntos(colocar(girada, x, y, 0), destino)) return { x: limpio(x), y: limpio(y), rot, volteada };
      }
    }
  }
  return null;
}

/** Las siete piezas formando el cuadrado de 320, centrado en el punto donde se suelta. */
export function tangramCuadrado(lado = LADO_TANGRAM): PiezaNueva[] {
  const u = lado / 4;
  return CUADRADO_TANGRAM.map(({ pieza, color, v }) => {
    const destino = v.map(([x, y]) => ({ x: x * u - lado / 2, y: y * u - lado / 2 }));
    const e = encajarEn(verticesTangram(pieza, lado), destino);
    if (!e) throw new Error(`El tangram no encaja: ${pieza}`);
    const p: PiezaNueva = { tipo: 'geo-tangram', dx: e.x, dy: e.y, rot: e.rot, color, datos: { pieza } };
    if (e.volteada) p.volteada = true;
    return p;
  });
}

/** Las siete piezas sueltas, sin girar y sin pisarse: dos filas centradas en el punto donde se suelta. */
export function tangramSuelto(lado = LADO_TANGRAM): PiezaNueva[] {
  const aire = 28;
  const filas: { pieza: PiezaTangram; color: number }[][] = [
    [{ pieza: 'grande', color: 0 }, { pieza: 'grande', color: 1 }, { pieza: 'mediano', color: 2 }],
    [{ pieza: 'pequeno', color: 3 }, { pieza: 'pequeno', color: 4 }, { pieza: 'cuadrado', color: 5 }, { pieza: 'paralelogramo', color: 6 }],
  ];
  const medidas = filas.map(f => f.map(p => tamDe(verticesTangram(p.pieza, lado))));
  const altos = medidas.map(m => Math.max(...m.map(t => t.alto)));
  const altoTotal = altos[0] + aire + altos[1];
  const out: PiezaNueva[] = [];
  let y = -altoTotal / 2;
  filas.forEach((fila, fi) => {
    const ancho = medidas[fi].reduce((s, t) => s + t.ancho, 0) + (fila.length - 1) * aire;
    let x = -ancho / 2;
    fila.forEach((p, i) => {
      const t = medidas[fi][i];
      out.push({ tipo: 'geo-tangram', dx: limpio(x + t.ancho / 2), dy: limpio(y + altos[fi] / 2), rot: 0, color: p.color, datos: { pieza: p.pieza } });
      x += t.ancho + aire;
    });
    y += altos[fi] + aire;
  });
  return out;
}

/* ── Pentominós ── */

export const FORMAS_PENTOMINO = ['F', 'I', 'L', 'N', 'P', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'] as const;
export type FormaPentomino = typeof FORMAS_PENTOMINO[number];

/** Las casillas de cada pentominó (columna, fila). */
export const CASILLAS_PENTOMINO: Record<FormaPentomino, readonly [number, number][]> = {
  F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  I: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
  N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]],
  P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],
  U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  V: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
  W: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
  X: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
  Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
  Z: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]],
};

/** Doce colores de aula, uno por pentominó. */
export const COLORES_PENTOMINO = [
  '#e0453a', '#f28c28', '#f5c518', '#9ccc3c', '#3fae5a', '#1fa2a6',
  '#3a7bd5', '#5c6bc0', '#9b59b6', '#d6589a', '#a0785a', '#7f8c8d',
] as const;

export function formaPentomino(v: unknown): FormaPentomino {
  return (FORMAS_PENTOMINO as readonly unknown[]).includes(v) ? (v as FormaPentomino) : 'F';
}

/** Medidas de un pentominó en casillas. */
function dimensiones(celdas: readonly [number, number][]): { cols: number; filas: number } {
  return { cols: Math.max(...celdas.map(c => c[0])) + 1, filas: Math.max(...celdas.map(c => c[1])) + 1 };
}

/** Las casillas como cuadrados en coordenadas locales (centro en 0, 0), cada una con su esquina de arriba a la izquierda. */
export function casillasLocales(forma: FormaPentomino, c = CASILLA_PENTOMINO): Punto[] {
  const celdas = CASILLAS_PENTOMINO[forma];
  const d = dimensiones(celdas);
  return celdas.map(([x, y]) => ({ x: x * c - (d.cols * c) / 2, y: y * c - (d.filas * c) / 2 }));
}

export function tamPentomino(forma: FormaPentomino, c = CASILLA_PENTOMINO): Tam {
  const d = dimensiones(CASILLAS_PENTOMINO[forma]);
  return { ancho: d.cols * c, alto: d.filas * c };
}

/**
 * El borde de fuera de unas casillas (sin agujeros), en el sentido de las agujas del reloj y sin vértices en
 * medio de un lado recto. Se juntan los lados de cada casilla que no comparte con otra y se encadenan.
 */
export function contornoCasillas(celdas: readonly [number, number][]): [number, number][] {
  const ocupada = new Set(celdas.map(([x, y]) => `${x},${y}`));
  // Lados dirigidos en el sentido de las agujas del reloj (eje y hacia abajo): arriba →, derecha ↓, abajo ←, izquierda ↑.
  const siguiente = new Map<string, [number, number]>();
  for (const [x, y] of celdas) {
    if (!ocupada.has(`${x},${y - 1}`)) siguiente.set(`${x},${y}`, [x + 1, y]);
    if (!ocupada.has(`${x + 1},${y}`)) siguiente.set(`${x + 1},${y}`, [x + 1, y + 1]);
    if (!ocupada.has(`${x},${y + 1}`)) siguiente.set(`${x + 1},${y + 1}`, [x, y + 1]);
    if (!ocupada.has(`${x - 1},${y}`)) siguiente.set(`${x},${y + 1}`, [x, y]);
  }
  // En un pentominó ningún vértice tiene dos lados que salen (no hay casillas que se toquen solo por una esquina
  // sin estar unidas por un lado de por medio), así que basta un mapa.
  const inicio = [...siguiente.keys()].sort()[0];
  const camino: [number, number][] = [];
  let k = inicio;
  for (let guarda = 0; guarda < 100; guarda++) {
    const [x, y] = k.split(',').map(Number);
    camino.push([x, y]);
    const s = siguiente.get(k);
    if (!s) break;
    k = `${s[0]},${s[1]}`;
    if (k === inicio) break;
  }
  // Fuera los vértices que están en medio de un lado recto.
  return camino.filter((p, i) => {
    const a = camino[(i - 1 + camino.length) % camino.length], b = camino[(i + 1) % camino.length];
    return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0;
  });
}

/** El contorno de un pentominó en coordenadas locales. */
export function verticesPentomino(forma: FormaPentomino, c = CASILLA_PENTOMINO): Punto[] {
  const celdas = CASILLAS_PENTOMINO[forma];
  const d = dimensiones(celdas);
  return contornoCasillas(celdas).map(([x, y]) => ({ x: x * c - (d.cols * c) / 2, y: y * c - (d.filas * c) / 2 }));
}

/** La forma canónica de unas casillas (la menor de sus ocho posturas), para saber si dos son la misma pieza. */
export function formaCanonica(celdas: readonly [number, number][]): string {
  const posturas: string[] = [];
  let actual = celdas.map(([x, y]) => [x, y] as [number, number]);
  for (let espejo = 0; espejo < 2; espejo++) {
    for (let g = 0; g < 4; g++) {
      const minX = Math.min(...actual.map(c => c[0])), minY = Math.min(...actual.map(c => c[1]));
      posturas.push(actual.map(([x, y]) => `${x - minX},${y - minY}`).sort().join(';'));
      actual = actual.map(([x, y]) => [-y, x]);
    }
    actual = actual.map(([x, y]) => [-x, y]);
  }
  return posturas.sort()[0];
}

/** Si unas casillas están unidas por sus lados. */
export function conectadas(celdas: readonly [number, number][]): boolean {
  if (celdas.length === 0) return false;
  const quedan = new Set(celdas.map(([x, y]) => `${x},${y}`));
  const pila = [celdas[0]];
  quedan.delete(`${celdas[0][0]},${celdas[0][1]}`);
  while (pila.length) {
    const [x, y] = pila.pop()!;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as [number, number][]) {
      if (quedan.delete(`${a},${b}`)) pila.push([a, b]);
    }
  }
  return quedan.size === 0;
}

/** Los doce pentominós repartidos en dos filas de seis, sin pisarse, centrados en el punto donde se suelta. */
export function pentominosRepartidos(c = CASILLA_PENTOMINO): PiezaNueva[] {
  // Seis por fila, lo bastante juntos para que quepan junto al menú de recursos abierto (unos 830 px)
  const hueco = { ancho: 3.3 * c, alto: 5.5 * c };
  const cols = 6;
  return FORMAS_PENTOMINO.map((forma, i) => {
    const col = i % cols, fila = Math.floor(i / cols);
    return {
      tipo: 'geo-pentomino',
      dx: (col - (cols - 1) / 2) * hueco.ancho,
      dy: (fila - 0.5) * hueco.alto,
      rot: 0,
      color: i,
      datos: { forma },
    };
  });
}

/* ── Validación de datos ── */

export function datosPatron(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { forma: formaPatron(d?.forma) };
}

export function datosPoligono(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { lados: ladosValidos(d?.lados) };
}

export function datosTangram(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { pieza: piezaTangram(d?.pieza) };
}

export function datosPentomino(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { forma: formaPentomino(d?.forma) };
}
