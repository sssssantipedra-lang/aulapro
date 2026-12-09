/**
 * Dinero en euros de «Pizarra y herramientas» (7-12-2026): la lógica, sin pantalla.
 *
 * Monedas (`din-moneda`, `datos.cent`: 1, 2, 5, 10, 20, 50, 100 y 200) y billetes (`din-billete`, `datos.euros`: 5,
 * 10, 20, 50, 100, 200 y 500). Los tamaños son proporcionales a los reales (unas dos veces el milímetro). Desde el
 * 8-12-2026 se dibujan con su imagen real (`urlMoneda`, `urlBillete`): las condiciones de uso están en
 * `components/pizarra/piezas/dineroDibujos.tsx`.
 *
 * «Cambiar en monedas» cambia una pieza por el menor número de piezas de menos valor que suman lo mismo
 * (2 € por 1 € + 1 €; 5 € por 2 € + 2 € + 1 €). La serie del euro es canónica, así que basta con ir cogiendo la mayor
 * que cabe (una prueba lo compara con la búsqueda completa).
 */

import type { Pieza, PiezaNueva, Tam, ValorDato } from './tipos';

export const TIPO_MONEDA = 'din-moneda';
export const TIPO_BILLETE = 'din-billete';

export const CENTIMOS_MONEDAS = [1, 2, 5, 10, 20, 50, 100, 200] as const;
export const EUROS_BILLETES = [5, 10, 20, 50, 100, 200, 500] as const;

/** Todos los valores, en céntimos, de menor a mayor. */
export const VALORES_CENT: readonly number[] = [...CENTIMOS_MONEDAS, ...EUROS_BILLETES.map(e => e * 100)];

/** Diámetro de cada moneda (unas dos veces su medida en milímetros). */
export const DIAMETRO_MONEDA: Record<number, number> = {
  1: 33, 2: 38, 5: 43, 10: 40, 20: 45, 50: 49, 100: 47, 200: 52,
};

/** Medidas de cada billete. */
export const MEDIDA_BILLETE: Record<number, Tam> = {
  5: { ancho: 240, alto: 124 },
  10: { ancho: 254, alto: 134 },
  20: { ancho: 266, alto: 144 },
  50: { ancho: 280, alto: 154 },
  100: { ancho: 294, alto: 154 },
  200: { ancho: 306, alto: 154 },
  500: { ancho: 320, alto: 164 },
};

export function centDeMoneda(p: Pieza): number {
  const c = Number(p.datos?.cent);
  return (CENTIMOS_MONEDAS as readonly number[]).includes(c) ? c : 100;
}

export function eurosDeBillete(p: Pieza): number {
  const e = Number(p.datos?.euros);
  return (EUROS_BILLETES as readonly number[]).includes(e) ? e : 5;
}

export function datosMonedaValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  const c = Number(d?.cent);
  return { cent: (CENTIMOS_MONEDAS as readonly number[]).includes(c) ? c : 100 };
}

export function datosBilleteValidos(d: Record<string, ValorDato> | undefined): Record<string, ValorDato> {
  const e = Number(d?.euros);
  return { euros: (EUROS_BILLETES as readonly number[]).includes(e) ? e : 5 };
}

/** Lo que vale una pieza en céntimos (0 si no es dinero). */
export function valorEnCentimos(p: Pieza): number {
  if (p.tipo === TIPO_MONEDA) return centDeMoneda(p);
  if (p.tipo === TIPO_BILLETE) return eurosDeBillete(p) * 100;
  return 0;
}

/** Lo que suman todas las monedas y billetes de la lista. */
export function totalEnCentimos(piezas: readonly Pieza[]): number {
  return piezas.reduce((s, p) => s + valorEnCentimos(p), 0);
}

function agrupar(entero: string, sep: string): string {
  return entero.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/**
 * Una cantidad en euros: «7,35 €» en castellano y en catalán (con espacio fijo), «€7.35» en inglés. En castellano
 * y en catalán los miles se separan con punto desde 10 000 («1250,00 €», «12.500,00 €»), como pide la RAE; en
 * inglés, con coma desde 1000.
 */
export function formatearEuros(cent: number, lang: 'es' | 'en' | 'ca'): string {
  const neg = cent < 0;
  const abs = Math.round(Math.abs(cent));
  const entero = String(Math.floor(abs / 100));
  const dec = String(abs % 100).padStart(2, '0');
  if (lang === 'en') return `${neg ? '-' : ''}€${agrupar(entero, ',')}.${dec}`;
  const e = entero.length > 4 ? agrupar(entero, '.') : entero;
  return `${neg ? '−' : ''}${e},${dec}\u00a0€`;
}

/** Lo que se escribe en una pieza: «50 c», «2 €» (en inglés, «50c», «€2»). */
export function textoValor(cent: number, lang: 'es' | 'en' | 'ca'): string {
  if (cent < 100) return lang === 'en' ? `${cent}c` : `${cent}\u00a0c`;
  const e = cent / 100;
  return lang === 'en' ? `€${e}` : `${e}\u00a0€`;
}

/**
 * El menor número de piezas de menos valor que `cent` que suman `cent`, de mayor a menor. Vacío si no se puede
 * cambiar (1 céntimo).
 */
export function cambioDe(cent: number): number[] {
  const menores = VALORES_CENT.filter(v => v < cent).sort((a, b) => b - a);
  const out: number[] = [];
  let resto = cent;
  for (const v of menores) {
    while (resto >= v) { out.push(v); resto -= v; }
  }
  return resto === 0 ? out : [];
}

/** La pieza nueva de un valor (moneda o billete), sin colocar. */
export function piezaDeValor(cent: number): Pick<PiezaNueva, 'tipo' | 'datos'> {
  return cent >= 500
    ? { tipo: TIPO_BILLETE, datos: { euros: cent / 100 } }
    : { tipo: TIPO_MONEDA, datos: { cent } };
}

/** La imagen de la cara común de una moneda, dentro de `public/`. */
export const urlMoneda = (cent: number): string => `pizarra/dinero/moneda-${cent}.webp`;

/** La imagen del billete («specimen» del BCE), dentro de `public/`. */
export const urlBillete = (euros: number): string => `pizarra/dinero/billete-${euros}.webp`;

/** Ancho de una pieza de un valor, para colocarlas en fila. */
export function anchoDeValor(cent: number): number {
  return cent >= 500 ? MEDIDA_BILLETE[cent / 100].ancho : DIAMETRO_MONEDA[cent];
}

/**
 * Cambia la pieza `p` por su cambio, en fila y centrado donde estaba (los billetes, en una fila; las monedas, en
 * otra debajo). Si no se puede cambiar, devuelve la lista igual.
 */
export function cambiarPieza(p: Pieza, todas: readonly Pieza[], nuevoId: () => string): Pieza[] {
  const cambio = cambioDe(valorEnCentimos(p));
  if (!cambio.length) return [...todas];
  const filas = [cambio.filter(v => v >= 500), cambio.filter(v => v < 500)].filter(f => f.length);
  const SEP = 8;
  const altoFila = (f: number[]) => Math.max(...f.map(v => v >= 500 ? MEDIDA_BILLETE[v / 100].alto : DIAMETRO_MONEDA[v]));
  const altoTotal = filas.reduce((s, f) => s + altoFila(f), 0) + SEP * (filas.length - 1);
  const nuevas: Pieza[] = [];
  let y = p.y - altoTotal / 2;
  for (const f of filas) {
    const h = altoFila(f);
    const ancho = f.reduce((s, v) => s + anchoDeValor(v), 0) + SEP * (f.length - 1);
    let x = p.x - ancho / 2;
    for (const v of f) {
      const w = anchoDeValor(v);
      nuevas.push({ id: nuevoId(), ...piezaDeValor(v), x: x + w / 2, y: y + h / 2, rot: 0 });
      x += w + SEP;
    }
    y += h + SEP;
  }
  const i = todas.findIndex(q => q.id === p.id);
  const resto = todas.filter(q => q.id !== p.id);
  resto.splice(i < 0 ? resto.length : i, 0, ...nuevas);
  return resto;
}

/** Colores de una moneda: relleno, borde y texto. */
export interface ColoresMoneda { relleno: string; borde: string; texto: string }

export const METAL: Record<'cobre' | 'oro' | 'plata', ColoresMoneda> = {
  cobre: { relleno: '#C98454', borde: '#8A4E25', texto: '#2A1206' },
  oro: { relleno: '#E6BE4A', borde: '#9C7A12', texto: '#2E2200' },
  plata: { relleno: '#CDD3DB', borde: '#7D8794', texto: '#1C2229' },
};

/** El metal del centro y del aro (las de 1 y 2 € son bimetálicas, al revés una de otra). */
export function metalesDe(cent: number): { centro: ColoresMoneda; aro: ColoresMoneda } {
  if (cent <= 5) return { centro: METAL.cobre, aro: METAL.cobre };
  if (cent <= 50) return { centro: METAL.oro, aro: METAL.oro };
  if (cent === 100) return { centro: METAL.plata, aro: METAL.oro };
  return { centro: METAL.oro, aro: METAL.plata };
}

/** Colores de cada billete: fondo (mientras carga la imagen), franja (borde y acento del menú) y texto. */
export interface ColoresBillete { fondo: string; franja: string; texto: string }

export const COLORES_BILLETE: Record<number, ColoresBillete> = {
  5: { fondo: '#CDD0D6', franja: '#8E949E', texto: '#1F242B' },
  10: { fondo: '#EFB3AA', franja: '#B4554A', texto: '#3A0F0A' },
  20: { fondo: '#B3CAEC', franja: '#4F75B4', texto: '#0E1E3A' },
  50: { fondo: '#F4C894', franja: '#C27632', texto: '#3A1D04' },
  100: { fondo: '#B2DDB2', franja: '#4C9A55', texto: '#0E2B10' },
  200: { fondo: '#EAD996', franja: '#A88A2C', texto: '#2E2406' },
  500: { fondo: '#D0BCE4', franja: '#7D57A8', texto: '#24113A' },
};
