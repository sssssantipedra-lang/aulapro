/**
 * Piezas libres de «Números» (7-12-2026): fichas de números, signos, regletas, bloques multibase y contadores. Aquí
 * solo va la lógica pura (validar datos, partir y agrupar bloques, colores y contraste); los dibujos y las
 * definiciones están en `components/pizarra/piezas/numeros.tsx`. Medidas, las del brief común: unidad de regleta
 * 40 × 40; base 10, cubito 24, barra 240 × 24, placa 240 × 240 y cubo en perspectiva de unos 290 × 290.
 */

import type { Pieza, PiezaNueva, Punto, Tam, ValorDato } from './tipos';

/* ── Colores y contraste (también los usa `fracciones.ts`) ── */

function aRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const c = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
  const n = parseInt(c, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function aHex([r, g, b]: [number, number, number]): string {
  const p = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`.toUpperCase();
}

/** Luminancia relativa (WCAG 2). */
export function luminancia(hex: string): number {
  const [r, g, b] = aRgb(hex).map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre dos colores (de 1 a 21). */
export function contraste(a: string, b: string): number {
  const la = luminancia(a), lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mezcla con negro: `cuanto` 0 deja el color, 1 lo vuelve negro. */
export function oscurecer(hex: string, cuanto: number): string {
  return aHex(aRgb(hex).map(v => v * (1 - cuanto)) as [number, number, number]);
}

/** Mezcla con blanco. */
export function aclarar(hex: string, cuanto: number): string {
  return aHex(aRgb(hex).map(v => v + (255 - v) * cuanto) as [number, number, number]);
}

/**
 * El color del texto sobre un relleno: un tono muy oscuro del propio color si llega a 4,5:1 (queda más elegante que
 * el negro), si no blanco, y si tampoco, el que más contraste dé.
 */
export function textoSobre(relleno: string): string {
  const candidatos = [oscurecer(relleno, 0.78), '#FFFFFF', '#111111'];
  for (const c of candidatos) if (contraste(c, relleno) >= 4.5) return c;
  return candidatos.reduce((m, c) => (contraste(c, relleno) > contraste(m, relleno) ? c : m));
}

/** El contorno de una pieza: su color, más oscuro (no depende del fondo de la pizarra). */
export const contornoDe = (relleno: string) => oscurecer(relleno, 0.32);

/* ── Geometría común ── */

/** Gira (y voltea antes, si hace falta) un desplazamiento local para llevarlo a la pizarra. */
export function aPizarra(p: Pick<Pieza, 'x' | 'y' | 'rot' | 'volteada'>, local: Punto): Punto {
  const lx = p.volteada ? -local.x : local.x;
  const a = (p.rot * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x + lx * c - local.y * s, y: p.y + lx * s + local.y * c };
}

/** Las cuatro esquinas de un rectángulo centrado en (0, 0). */
export function rectangulo({ ancho, alto }: Tam): Punto[] {
  const w = ancho / 2, h = alto / 2;
  return [{ x: -w, y: -h }, { x: w, y: -h }, { x: w, y: h }, { x: -w, y: h }];
}

const entero = (v: ValorDato | undefined): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null;

/** Cambia los datos de una pieza en la lista (devuelve una lista nueva). */
export function conDatos(todas: readonly Pieza[], id: string, datos: Record<string, ValorDato>): Pieza[] {
  return todas.map(q => (q.id === id ? { ...q, datos: { ...q.datos, ...datos } } : q));
}

/* ── Fichas de números ── */

export const VALOR_MIN = -999;
export const VALOR_MAX = 9999;
export const LADO_FICHA = 64;

export const limitarValor = (n: number) => Math.max(VALOR_MIN, Math.min(VALOR_MAX, Math.round(n)));

export interface DatosFicha { valor: number; blanca: boolean }

export function datosFicha(d: Record<string, ValorDato> | undefined): DatosFicha {
  const v = entero(d?.valor);
  return { valor: v === null ? 0 : limitarValor(v), blanca: d?.blanca === true };
}

/** El número escrito, con el signo menos de verdad (−) y no el guion. */
export const textoValor = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Suma a una ficha (una ficha en blanco empieza en 0). */
export function sumarAFicha(p: Pieza, todas: readonly Pieza[], cuanto: number): Pieza[] {
  const { valor, blanca } = datosFicha(p.datos);
  return conDatos(todas, p.id, { valor: limitarValor((blanca ? 0 : valor) + cuanto), blanca: false });
}

/** Tamaño de la letra de una ficha según cuántos caracteres lleva. */
export function letraFicha(texto: string): number {
  const n = texto.length;
  return n <= 1 ? 36 : n === 2 ? 32 : n === 3 ? 25 : 19;
}

/* ── Signos ── */

export const SIGNOS = ['+', '−', '×', '÷', '=', '<', '>', '(', ')'] as const;
export type Signo = typeof SIGNOS[number];

/** Nombre accesible de cada signo (clave en castellano). */
export const NOMBRE_SIGNO: Record<Signo, string> = {
  '+': 'Signo más', '−': 'Signo menos', '×': 'Signo por', '÷': 'Signo entre', '=': 'Signo igual',
  '<': 'Signo menor que', '>': 'Signo mayor que', '(': 'Abre paréntesis', ')': 'Cierra paréntesis',
};

export function datosSigno(d: Record<string, ValorDato> | undefined): { signo: Signo } {
  const s = d?.signo === '-' ? '−' : d?.signo;
  return { signo: (SIGNOS as readonly string[]).includes(s as string) ? (s as Signo) : '+' };
}

export function siguienteSigno(s: Signo): Signo {
  return SIGNOS[(SIGNOS.indexOf(s) + 1) % SIGNOS.length];
}

/* ── Regletas ── */

export const UNIDAD_REGLETA = 40;

/**
 * Colores de las regletas, el convenio escolar de siempre (no es de ninguna marca): 1 madera clara, 2 roja, 3 verde
 * claro, 4 rosa, 5 amarilla, 6 verde oscuro, 7 negra, 8 marrón, 9 azul y 10 naranja. El color ES el valor: la
 * regleta no ofrece «Color» suelto, sino «Colores de las regletas», que cambia el de cada número
 * (`coloresRegleta.ts`; estos son los de partida).
 */
export const COLORES_REGLETA: Record<number, string> = {
  1: '#EFE3CC', 2: '#C9372F', 3: '#8CC152', 4: '#E987B4', 5: '#F4C430',
  6: '#2F7D3A', 7: '#3B3B40', 8: '#8B5A2B', 9: '#2A6FD6', 10: '#F28A26',
};

export interface DatosRegleta { n: number; numero: boolean }

export function datosRegleta(d: Record<string, ValorDato> | undefined): DatosRegleta {
  const n = entero(d?.n);
  return { n: n !== null && n >= 1 && n <= 10 ? n : 1, numero: d?.numero === true };
}

export const tamRegleta = (n: number): Tam => ({ ancho: UNIDAD_REGLETA * n, alto: UNIDAD_REGLETA });

/* ── Bloques multibase ── */

export const ORDENES_MB = ['unidad', 'decena', 'centena', 'millar'] as const;
export type OrdenMB = typeof ORDENES_MB[number];
export const tipoMB = (o: OrdenMB) => `num-mb-${o}`;

export function ordenDeTipo(tipo: string): OrdenMB | null {
  const o = tipo.startsWith('num-mb-') ? tipo.slice(7) : '';
  return (ORDENES_MB as readonly string[]).includes(o) ? (o as OrdenMB) : null;
}

export const CUBITO = 24;
/** Lo que asoma la cara de arriba y la lateral del millar dibujado en perspectiva. */
export const FONDO_MILLAR = 50;

export const TAM_MB: Record<OrdenMB, Tam> = {
  unidad: { ancho: CUBITO, alto: CUBITO },
  decena: { ancho: CUBITO * 10, alto: CUBITO },
  centena: { ancho: CUBITO * 10, alto: CUBITO * 10 },
  millar: { ancho: CUBITO * 10 + FONDO_MILLAR, alto: CUBITO * 10 + FONDO_MILLAR },
};

/** Contorno del millar en perspectiva: la cara de delante abajo a la izquierda y el fondo arriba a la derecha. */
export function contornoMillar(): Punto[] {
  const L = CUBITO * 10, f = FONDO_MILLAR, w = (L + f) / 2;
  return [
    { x: -w, y: -w + f }, { x: -w + f, y: -w }, { x: w, y: -w },
    { x: w, y: w - f }, { x: w - f, y: w }, { x: -w, y: w },
  ];
}

/** Separación entre las piezas que salen al descomponer, para que se vea que ya son sueltas. */
export const HUECO_DESCOMPONER = 4;
const HUECO_PLACAS = 10;

/** Dónde quedan las diez piezas de una descomposición, en las coordenadas de la que se descompone. */
export function posicionesDescomponer(orden: OrdenMB): Punto[] {
  const g = HUECO_DESCOMPONER;
  const fila = (paso: number) => Array.from({ length: 10 }, (_, k) => (k - 4.5) * paso);
  if (orden === 'decena') return fila(CUBITO + g).map(x => ({ x, y: 0 }));
  if (orden === 'centena') return fila(CUBITO + g).map(y => ({ x: 0, y }));
  if (orden === 'millar') {
    // Diez placas en dos filas de cinco: es lo más compacto sin que se pisen (unos 1240 × 490).
    const paso = CUBITO * 10 + HUECO_PLACAS;
    return Array.from({ length: 10 }, (_, k) => ({ x: ((k % 5) - 2) * paso, y: (Math.floor(k / 5) - 0.5) * paso }));
  }
  return [];
}

/** Cambia un bloque por diez del orden de abajo, en su sitio y con su giro. La unidad no se descompone. */
export function descomponer(p: Pieza, todas: readonly Pieza[], nuevoId: () => string): Pieza[] {
  const o = ordenDeTipo(p.tipo);
  if (!o || o === 'unidad') return [...todas];
  const abajo = ORDENES_MB[ORDENES_MB.indexOf(o) - 1];
  const nuevas: Pieza[] = posicionesDescomponer(o).map(l => {
    const c = aPizarra(p, l);
    return { id: nuevoId(), tipo: tipoMB(abajo), x: c.x, y: c.y, rot: p.rot };
  });
  const i = todas.findIndex(q => q.id === p.id);
  if (i < 0) return [...todas];
  return [...todas.slice(0, i), ...nuevas, ...todas.slice(i + 1)];
}

/** Las nueve del mismo tipo más cercanas a `p` (sin ella), de la más cercana a la más lejana. */
function nueveCercanas(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  return todas
    .filter(q => q.tipo === p.tipo && q.id !== p.id)
    .map(q => ({ q, d: (q.x - p.x) ** 2 + (q.y - p.y) ** 2 }))
    .sort((a, b) => a.d - b.d || (a.q.id < b.q.id ? -1 : a.q.id > b.q.id ? 1 : 0))
    .slice(0, 9)
    .map(e => e.q);
}

/** Si se puede hacer «Agrupar diez»: hay diez del mismo tipo (contando esta) y no es un millar. */
export function puedeAgrupar(p: Pieza, todas: readonly Pieza[]): boolean {
  const o = ordenDeTipo(p.tipo);
  if (!o || o === 'millar') return false;
  return todas.filter(q => q.tipo === p.tipo).length >= 10 && todas.some(q => q.id === p.id);
}

/** Cambia esta y las nueve más cercanas de su tipo por una del orden de arriba, en el centro de las diez. */
export function agruparDiez(p: Pieza, todas: readonly Pieza[], nuevoId: () => string): Pieza[] {
  if (!puedeAgrupar(p, todas)) return [...todas];
  const o = ordenDeTipo(p.tipo) as OrdenMB;
  const diez = [p, ...nueveCercanas(p, todas)];
  const quitar = new Set(diez.map(q => q.id));
  const x = diez.reduce((s, q) => s + q.x, 0) / 10;
  const y = diez.reduce((s, q) => s + q.y, 0) / 10;
  const arriba = ORDENES_MB[ORDENES_MB.indexOf(o) + 1];
  return [...todas.filter(q => !quitar.has(q.id)), { id: nuevoId(), tipo: tipoMB(arriba), x, y, rot: p.rot }];
}

/* ── Contadores de dos caras ── */

export const DIAMETRO_CONTADOR = 40;
export const CARAS = ['amarilla', 'roja'] as const;
export type Cara = typeof CARAS[number];
export const COLOR_CARA: Record<Cara, string> = { amarilla: '#F5C330', roja: '#DE4A3F' };

export interface DatosContador { cara: Cara; signo: boolean }

export function datosContador(d: Record<string, ValorDato> | undefined): DatosContador {
  return { cara: d?.cara === 'roja' ? 'roja' : 'amarilla', signo: d?.signo === true };
}

export function darLaVuelta(p: Pieza, todas: readonly Pieza[]): Pieza[] {
  const { cara } = datosContador(p.datos);
  return conDatos(todas, p.id, { cara: cara === 'roja' ? 'amarilla' : 'roja' });
}

/* ── Recursos del menú (sin dibujo) ── */

/** Una fila de piezas iguales separadas `paso`, centrada en el punto donde se suelta. */
export function enFila(n: number, paso: number, crear: (k: number) => Omit<PiezaNueva, 'dx' | 'dy'>): PiezaNueva[] {
  return Array.from({ length: n }, (_, k) => ({ ...crear(k), dx: (k - (n - 1) / 2) * paso, dy: 0 }));
}

/** Las diez regletas en escalera, alineadas a la izquierda, de la 1 arriba a la 10 abajo. */
export function escaleraRegletas(): PiezaNueva[] {
  const paso = UNIDAD_REGLETA + 4;
  return Array.from({ length: 10 }, (_, k) => ({
    tipo: 'num-regleta',
    dx: -5 * UNIDAD_REGLETA + (UNIDAD_REGLETA * (k + 1)) / 2,
    dy: (k - 4.5) * paso,
    datos: { n: k + 1, numero: false },
  }));
}

/* ── Colores fijos de fichas y signos ── */

/** Fichas de números: amarillo suave para los positivos y el cero, rojo suave para los negativos. */
export const COLOR_FICHA = { positivo: '#FFDB7A', negativo: '#F5A49B', blanca: '#F3EFE6' } as const;
export const COLOR_SIGNO = '#D3DEF4';

/** Bloques multibase: un color por orden, para distinguirlos de lejos (el tamaño es lo que cuenta). */
export const COLOR_MB: Record<OrdenMB, string> = {
  unidad: '#F2C14E', decena: '#4F93D8', centena: '#5DAE6B', millar: '#E58A4E',
};
