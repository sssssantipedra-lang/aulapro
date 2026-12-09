/**
 * Piezas libres de Medida de «Pizarra y herramientas» (7-12-2026): regla, transportador, escuadra, cartabón y
 * ángulo. Aquí solo hay cuentas puras (escalas, marcas, contornos y límites); el dibujo está en
 * `components/pizarra/piezas/medida.tsx`.
 *
 * Escala común: 1 cm = 20 (medidas del ordenador). El transportador tiene radio 170.
 */

import type { Punto, Tam, ValorDato } from './tipos';

/** Un centímetro en medidas de la pizarra. */
export const CM = 20;

/* ── Regla ── */

export const LARGOS_REGLA = [10, 20, 30] as const;
export type LargoRegla = typeof LARGOS_REGLA[number];
/** Margen a cada lado del 0 y del último número, para que no queden en el borde. */
export const MARGEN_REGLA = 10;
export const ALTO_REGLA = 64;

export function largoRegla(v: unknown): LargoRegla {
  return (LARGOS_REGLA as readonly unknown[]).includes(v) ? (v as LargoRegla) : 20;
}

export function tamRegla(cm: number): Tam {
  return { ancho: cm * CM + 2 * MARGEN_REGLA, alto: ALTO_REGLA };
}

/** Una marca de la escala: dónde está (x local), cuánto mide y, si es un centímetro entero, su número. */
export interface MarcaRegla { x: number; largo: number; numero?: number }

/**
 * Las marcas de una regla de `cm` centímetros: una por milímetro (corta), las de medio centímetro algo más largas y
 * las de centímetro largas y con su número. Van desde el borde de arriba hacia abajo.
 */
export function marcasRegla(cm: number): MarcaRegla[] {
  const t = tamRegla(cm);
  const x0 = -t.ancho / 2 + MARGEN_REGLA;
  const out: MarcaRegla[] = [];
  for (let mm = 0; mm <= cm * 10; mm++) {
    const x = Math.round((x0 + (mm * CM) / 10) * 1000) / 1000;
    if (mm % 10 === 0) out.push({ x, largo: 22, numero: mm / 10 });
    else if (mm % 5 === 0) out.push({ x, largo: 15 });
    else out.push({ x, largo: 9 });
  }
  return out;
}

/* ── Transportador ── */

export const RADIO_TRANSPORTADOR = 170;
/** La franja de abajo, debajo de la línea del 0 al 180. */
export const BASE_TRANSPORTADOR = 22;
/** Cuánto sobresale la franja de abajo a cada lado del arco. */
const SOBRANTE = 6;

export function tamTransportador(): Tam {
  return { ancho: 2 * (RADIO_TRANSPORTADOR + SOBRANTE), alto: RADIO_TRANSPORTADOR + BASE_TRANSPORTADOR };
}

/**
 * Dónde queda el centro del transportador (el punto que se pone en el vértice del ángulo) en coordenadas locales.
 * La pieza se centra por su rectángulo envolvente, así que el centro está algo por debajo del (0, 0).
 */
export function centroTransportador(): Punto {
  const t = tamTransportador();
  return { x: 0, y: t.alto / 2 - BASE_TRANSPORTADOR };
}

/** Un punto del transportador a `grados` (0 a la derecha, 90 arriba) y a `radio` del centro. */
export function puntoTransportador(grados: number, radio: number): Punto {
  const c = centroTransportador();
  const a = (grados * Math.PI) / 180;
  return { x: c.x + radio * Math.cos(a), y: c.y - radio * Math.sin(a) };
}

/** El contorno del transportador: el arco (un punto cada 5°) y la franja de abajo. */
export function contornoTransportador(): Punto[] {
  const t = tamTransportador();
  const pts: Punto[] = [{ x: -t.ancho / 2, y: t.alto / 2 }, { x: t.ancho / 2, y: t.alto / 2 }, { x: t.ancho / 2, y: centroTransportador().y }];
  for (let g = 0; g <= 180; g += 5) pts.push(puntoTransportador(g, RADIO_TRANSPORTADOR));
  pts.push({ x: -t.ancho / 2, y: centroTransportador().y });
  return pts;
}

export interface MarcaTransportador {
  grados: number;
  /** Largo de la marca hacia dentro desde el borde. */
  largo: number;
  /** Cada 10°: el número de fuera (de derecha a izquierda, 0 a 180) y el de dentro (al revés). */
  fuera?: number;
  dentro?: number;
}

/** Una marca por grado; las de cada 5°, más largas, y las de cada 10°, largas y con los dos números. */
export function marcasTransportador(): MarcaTransportador[] {
  const out: MarcaTransportador[] = [];
  for (let g = 0; g <= 180; g++) {
    if (g % 10 === 0) out.push({ grados: g, largo: 18, fuera: g, dentro: 180 - g });
    else if (g % 5 === 0) out.push({ grados: g, largo: 12 });
    else out.push({ grados: g, largo: 7 });
  }
  return out;
}

/* ── Escuadra y cartabón ── */

/** Los catetos de la escuadra (45°, 45°, 90°): 12 cm. */
export const CATETO_ESCUADRA = 12 * CM;
/** El cateto largo del cartabón (30°, 60°, 90°): 14 cm; el corto sale de él. */
export const CATETO_CARTABON = 14 * CM;

/**
 * Los vértices de un cartabón o una escuadra con el ángulo recto abajo a la izquierda, el cateto `base` sobre la
 * línea de abajo y el otro de pie, centrado por su rectángulo envolvente. El primer vértice es el del ángulo recto.
 */
export function trianguloRecto(base: number, altura: number): Punto[] {
  return [
    { x: -base / 2, y: altura / 2 },
    { x: base / 2, y: altura / 2 },
    { x: -base / 2, y: -altura / 2 },
  ];
}

export function verticesEscuadra(): Punto[] {
  return trianguloRecto(CATETO_ESCUADRA, CATETO_ESCUADRA);
}

/** El cartabón, con el cateto largo abajo (14 cm) y el corto de pie (14 / √3 cm). */
export function verticesCartabon(): Punto[] {
  return trianguloRecto(CATETO_CARTABON, CATETO_CARTABON / Math.sqrt(3));
}

/**
 * El hueco de dentro de una escuadra o un cartabón (como las de plástico del aula): un triángulo semejante
 * metido `margen` hacia dentro desde cada lado. Se calcula con el incentro: cada vértice se acerca a él.
 */
export function huecoInterior(v: readonly Punto[], margen: number): Punto[] {
  const [a, b, c] = v;
  const la = Math.hypot(b.x - c.x, b.y - c.y), lb = Math.hypot(a.x - c.x, a.y - c.y), lc = Math.hypot(a.x - b.x, a.y - b.y);
  const per = la + lb + lc;
  const inc = { x: (la * a.x + lb * b.x + lc * c.x) / per, y: (la * a.y + lb * b.y + lc * c.y) / per };
  // Radio inscrito: área / semiperímetro.
  const areaT = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
  const r = areaT / (per / 2);
  const k = Math.max(0, (r - margen) / r);
  return v.map(p => ({ x: inc.x + (p.x - inc.x) * k, y: inc.y + (p.y - inc.y) * k }));
}

/** Marcas de centímetro y medio centímetro a lo largo del cateto de abajo, empezando en el ángulo recto. */
export function marcasCateto(base: number): MarcaRegla[] {
  const x0 = -base / 2;
  const cm = Math.floor(base / CM);
  const out: MarcaRegla[] = [];
  for (let mm = 0; mm <= cm * 10; mm += 5) {
    const x = x0 + (mm * CM) / 10;
    if (mm % 10 === 0) out.push({ x, largo: 14, numero: mm / 10 });
    else out.push({ x, largo: 8 });
  }
  return out;
}

/* ── Ángulo ── */

export const GRADOS_MIN = 1;
export const GRADOS_MAX = 359;
/** El largo de las dos semirrectas. */
export const RAYO_ANGULO = 150;
/** Cuánto mide la pieza (el círculo que barren las semirrectas y algo de aire). */
export const LADO_ANGULO = 2 * (RAYO_ANGULO + 10);

/** Los grados, enteros y entre 1 y 359. */
export function gradosValidos(v: unknown): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : 60;
  return Math.min(GRADOS_MAX, Math.max(GRADOS_MIN, n));
}

/** Abre (positivo) o cierra (negativo) un ángulo sin salirse de 1 a 359. */
export function cambiarGrados(grados: number, delta: number): number {
  return gradosValidos(gradosValidos(grados) + delta);
}

/** Cómo se llama un ángulo por su abertura (clave en castellano para `t`). */
export function claseDeAngulo(grados: number): string {
  const g = gradosValidos(grados);
  if (g < 90) return 'Agudo';
  if (g === 90) return 'Recto';
  if (g < 180) return 'Obtuso';
  if (g === 180) return 'Llano';
  return 'Cóncavo';
}

/** Punto a `grados` (0 a la derecha, abriendo hacia arriba, como en el cuaderno) y a `radio` del vértice. */
export function puntoAngulo(grados: number, radio: number): Punto {
  const a = (grados * Math.PI) / 180;
  return { x: radio * Math.cos(a), y: -radio * Math.sin(a) };
}

/**
 * El contorno para tocar el ángulo: el sector que abren las semirrectas con 10° de más a cada lado (para que un
 * ángulo de 1° se pueda coger), y el vértice. Si pasa de la vuelta entera, el círculo.
 */
export function contornoAngulo(grados: number): Punto[] {
  const g = gradosValidos(grados);
  const r = RAYO_ANGULO + 10;
  const desde = -10, hasta = g + 10;
  const pts: Punto[] = [];
  if (hasta - desde >= 360) {
    for (let a = 0; a < 360; a += 10) pts.push(puntoAngulo(a, r));
    return pts;
  }
  pts.push({ x: 0, y: 0 });
  const pasos = Math.max(2, Math.ceil((hasta - desde) / 10));
  for (let i = 0; i <= pasos; i++) pts.push(puntoAngulo(desde + ((hasta - desde) * i) / pasos, r));
  return pts;
}

/** El camino SVG del arco que marca el ángulo, de radio `r`, con el sector relleno hasta el vértice. */
export function sectorSvg(grados: number, r: number): string {
  const g = gradosValidos(grados);
  const a = puntoAngulo(0, r), b = puntoAngulo(g, r);
  const grande = g > 180 ? 1 : 0;
  // sweep 0: de 0° hacia arriba, en sentido contrario a las agujas del reloj en la pantalla.
  return `M0,0 L${r3(a.x)},${r3(a.y)} A${r},${r} 0 ${grande} 0 ${r3(b.x)},${r3(b.y)} Z`;
}

function r3(n: number): number {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

/* ── Validación de datos ── */

export function datosRegla(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { cm: largoRegla(d?.cm) };
}

export function datosAngulo(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  return { grados: gradosValidos(d?.grados) };
}
