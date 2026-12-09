/**
 * El azar de «Lanzar monedas» y de la «Ruleta de colores» (7-12-2026). Puro y repetible: la semilla va en el
 * estado y cada tirada devuelve la siguiente (Mulberry32, el mismo de los juegos). La primera semilla la pone la
 * pantalla al pulsar (fuera de aquí, que es lo único que no es puro).
 */

import { azarConSemilla } from '../juegos/azar';

const entero = (n: unknown, min: number, max: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

/* ════════════════════════════════════════════════════════════
   MONEDAS
   ════════════════════════════════════════════════════════════ */

export type Cara = 'cara' | 'cruz';
export const MAX_MONEDAS = 10;

export interface EstadoMonedas {
  cantidad: number;
  /** 0 hasta la primera tirada. */
  semilla: number;
  /** Lo que salió en la última tirada, moneda a moneda. */
  ultima: Cara[];
  caras: number;
  cruces: number;
  tiradas: number;
}

export const MONEDAS_INICIAL: EstadoMonedas = { cantidad: 1, semilla: 0, ultima: [], caras: 0, cruces: 0, tiradas: 0 };

export function esEstadoMonedas(x: unknown): x is EstadoMonedas {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoMonedas;
  return entero(e.cantidad, 1, MAX_MONEDAS) && entero(e.semilla, 0, 2 ** 32 - 1)
    && Array.isArray(e.ultima) && e.ultima.length <= MAX_MONEDAS && e.ultima.every(c => c === 'cara' || c === 'cruz')
    && entero(e.caras, 0, Number.MAX_SAFE_INTEGER) && entero(e.cruces, 0, Number.MAX_SAFE_INTEGER)
    && entero(e.tiradas, 0, Number.MAX_SAFE_INTEGER);
}

/** Lanza `cantidad` monedas. `semillaInicial` solo se usa si aún no hay semilla (la primera tirada). */
export function lanzarMonedas(e: EstadoMonedas, semillaInicial: number): EstadoMonedas {
  const { azar, semilla } = azarConSemilla(e.semilla || (semillaInicial >>> 0) || 1);
  const ultima: Cara[] = Array.from({ length: e.cantidad }, () => (azar() < 0.5 ? 'cara' : 'cruz'));
  const caras = ultima.filter(c => c === 'cara').length;
  return {
    ...e,
    semilla: semilla() || 1,
    ultima,
    caras: e.caras + caras,
    cruces: e.cruces + (ultima.length - caras),
    tiradas: e.tiradas + 1,
  };
}

/** Cambia cuántas monedas se lanzan (lo contado se queda). */
export const cambiarCantidadMonedas = (e: EstadoMonedas, n: number): EstadoMonedas =>
  ({ ...e, cantidad: Math.max(1, Math.min(MAX_MONEDAS, n)), ultima: [] });

/** Empieza de nuevo: borra lo contado y conserva cuántas monedas y la semilla (el azar sigue, no se repite). */
export const reiniciarMonedas = (e: EstadoMonedas): EstadoMonedas => ({ ...e, ultima: [], caras: 0, cruces: 0, tiradas: 0 });

/** La frecuencia relativa de caras y de cruces (0 a 1), o `null` si aún no se ha lanzado. */
export function frecuencias(e: EstadoMonedas): { cara: number; cruz: number } | null {
  const total = e.caras + e.cruces;
  if (total === 0) return null;
  return { cara: e.caras / total, cruz: e.cruces / total };
}

/* ════════════════════════════════════════════════════════════
   RULETA DE COLORES
   ════════════════════════════════════════════════════════════ */

/** Colores de los sectores: saturación media, que se leen en fondo claro y oscuro, con el texto que contrasta. */
export const COLORES_RULETA: readonly { hex: string; texto: string; nombre: string }[] = [
  { hex: '#c9363b', texto: '#ffffff', nombre: 'Rojo' },
  { hex: '#2f6be0', texto: '#ffffff', nombre: 'Azul' },
  { hex: '#f5c542', texto: '#1f1a05', nombre: 'Amarillo' },
  { hex: '#2fa868', texto: '#0b1f13', nombre: 'Verde' },
  { hex: '#f08a3e', texto: '#1f1206', nombre: 'Naranja' },
  { hex: '#7b45cc', texto: '#ffffff', nombre: 'Morado' },
  { hex: '#e86fb0', texto: '#2a0a1b', nombre: 'Rosa@@color' },
  { hex: '#2bb5c2', texto: '#062226', nombre: 'Turquesa' },
  { hex: '#8a5a3b', texto: '#ffffff', nombre: 'Marrón' },
  { hex: '#9aa3b2', texto: '#111827', nombre: 'Gris' },
  { hex: '#a3cf3e', texto: '#1a2405', nombre: 'Lima' },
  { hex: '#1f3a8a', texto: '#ffffff', nombre: 'Azul marino' },
];

export const MIN_SECTORES = 2;
export const MAX_SECTORES = 12;
export const MAX_PESO = 6;
export const MAX_ETIQUETA = 16;

export interface Sector {
  id: string;
  /** Índice en `COLORES_RULETA`. */
  color: number;
  etiqueta: string;
  /** Cuánto sitio ocupa (1 a `MAX_PESO`): con todos a 1, los sectores son iguales. */
  peso: number;
}

export interface EstadoRuleta {
  sectores: Sector[];
  /** Cuántas veces ha salido cada sector, por id. */
  cuenta: Record<string, number>;
  /** El último que salió. */
  ultimo: string | null;
  /** El giro acumulado de la rueda, en grados (siempre crece, para que la animación vaya hacia delante). */
  giro: number;
  semilla: number;
}

export const RULETA_INICIAL: EstadoRuleta = {
  sectores: [
    { id: 's1', color: 0, etiqueta: '', peso: 1 },
    { id: 's2', color: 1, etiqueta: '', peso: 1 },
    { id: 's3', color: 2, etiqueta: '', peso: 1 },
    { id: 's4', color: 3, etiqueta: '', peso: 1 },
  ],
  cuenta: {},
  ultimo: null,
  giro: 0,
  semilla: 0,
};

function esSector(x: unknown): x is Sector {
  if (!x || typeof x !== 'object') return false;
  const s = x as Sector;
  return typeof s.id === 'string' && s.id.length > 0 && s.id.length < 40 && entero(s.color, 0, COLORES_RULETA.length - 1)
    && typeof s.etiqueta === 'string' && s.etiqueta.length <= MAX_ETIQUETA && entero(s.peso, 1, MAX_PESO);
}

export function esEstadoRuleta(x: unknown): x is EstadoRuleta {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoRuleta;
  if (!Array.isArray(e.sectores) || e.sectores.length < MIN_SECTORES || e.sectores.length > MAX_SECTORES || !e.sectores.every(esSector)) return false;
  if (new Set(e.sectores.map(s => s.id)).size !== e.sectores.length) return false;
  if (!e.cuenta || typeof e.cuenta !== 'object' || Array.isArray(e.cuenta)) return false;
  if (!Object.values(e.cuenta).every(v => entero(v, 0, Number.MAX_SAFE_INTEGER))) return false;
  return (e.ultimo === null || typeof e.ultimo === 'string') && typeof e.giro === 'number' && Number.isFinite(e.giro)
    && entero(e.semilla, 0, 2 ** 32 - 1);
}

/** Dónde empieza y acaba cada sector, en grados desde arriba y en el sentido de las agujas del reloj. */
export function geometriaRuleta(sectores: readonly Sector[]): { id: string; desde: number; hasta: number }[] {
  const total = sectores.reduce((a, s) => a + s.peso, 0) || 1;
  let acum = 0;
  return sectores.map(s => {
    const desde = (acum / total) * 360;
    acum += s.peso;
    return { id: s.id, desde, hasta: (acum / total) * 360 };
  });
}

/** La probabilidad de un sector como fracción simplificada («2/7»). */
export function probabilidad(sectores: readonly Sector[], id: string): { n: number; d: number } {
  const total = sectores.reduce((a, s) => a + s.peso, 0);
  const s = sectores.find(x => x.id === id);
  if (!s || total === 0) return { n: 0, d: 1 };
  let a = s.peso, b = total;
  while (b) [a, b] = [b, a % b];
  return { n: s.peso / a, d: total / a };
}

/**
 * Gira la ruleta: elige un sector según lo que ocupa y calcula el giro para que la aguja (arriba) quede en un punto
 * al azar de ese sector, tras 5 a 7 vueltas. La cuenta se suma ya; la pantalla espera a que pare para enseñarla.
 */
export function girarRuleta(e: EstadoRuleta, semillaInicial: number): EstadoRuleta {
  const { azar, semilla } = azarConSemilla(e.semilla || (semillaInicial >>> 0) || 1);
  const geo = geometriaRuleta(e.sectores);
  const r = azar() * 360;
  const elegido = geo.find(g => r >= g.desde && r < g.hasta) ?? geo[geo.length - 1];
  // Un punto del sector sin tocar sus bordes, para que nadie dude de dónde ha caído.
  const ancho = elegido.hasta - elegido.desde;
  const punto = elegido.desde + ancho * (0.15 + azar() * 0.7);
  // La rueda gira `giro` grados: queda bajo la aguja lo que estaba en `-giro`. Se busca el giro final ≡ −punto.
  const vueltas = 5 + Math.floor(azar() * 3);
  const actual = ((e.giro % 360) + 360) % 360;
  const objetivo = ((360 - punto) % 360 + 360) % 360;
  const avance = vueltas * 360 + ((objetivo - actual + 360) % 360);
  return {
    ...e,
    semilla: semilla() || 1,
    giro: e.giro + avance,
    ultimo: elegido.id,
    cuenta: { ...e.cuenta, [elegido.id]: (e.cuenta[elegido.id] ?? 0) + 1 },
  };
}

/** El sector que queda bajo la aguja con un giro dado (para comprobar el dibujo). */
export function sectorBajoLaAguja(sectores: readonly Sector[], giro: number): string {
  const a = ((-giro % 360) + 360) % 360;
  const geo = geometriaRuleta(sectores);
  return (geo.find(g => a >= g.desde && a < g.hasta) ?? geo[geo.length - 1]).id;
}

const siguienteId = (sectores: readonly Sector[]) => {
  const max = sectores.reduce((m, s) => Math.max(m, Number(/^s(\d+)$/.exec(s.id)?.[1] ?? 0)), 0);
  return `s${max + 1}`;
};

/** Añade un sector con el primer color que no se esté usando. */
export function anadirSector(e: EstadoRuleta): EstadoRuleta {
  if (e.sectores.length >= MAX_SECTORES) return e;
  const usados = new Set(e.sectores.map(s => s.color));
  const color = COLORES_RULETA.findIndex((_, i) => !usados.has(i));
  return { ...e, sectores: [...e.sectores, { id: siguienteId(e.sectores), color: color < 0 ? 0 : color, etiqueta: '', peso: 1 }] };
}

export function quitarSector(e: EstadoRuleta, id: string): EstadoRuleta {
  if (e.sectores.length <= MIN_SECTORES) return e;
  const cuenta = { ...e.cuenta };
  delete cuenta[id];
  return { ...e, sectores: e.sectores.filter(s => s.id !== id), cuenta, ultimo: e.ultimo === id ? null : e.ultimo };
}

export function cambiarSector(e: EstadoRuleta, id: string, cambio: Partial<Omit<Sector, 'id'>>): EstadoRuleta {
  return {
    ...e,
    sectores: e.sectores.map(s => {
      if (s.id !== id) return s;
      const n = { ...s, ...cambio };
      return {
        ...n,
        color: Math.max(0, Math.min(COLORES_RULETA.length - 1, Math.round(n.color))),
        peso: Math.max(1, Math.min(MAX_PESO, Math.round(n.peso))),
        etiqueta: n.etiqueta.slice(0, MAX_ETIQUETA),
      };
    }),
  };
}

/** Todos los sectores del mismo tamaño. */
export const sectoresIguales = (e: EstadoRuleta): EstadoRuleta => ({ ...e, sectores: e.sectores.map(s => ({ ...s, peso: 1 })) });

/** Borra la cuenta de resultados. */
export const vaciarCuentaRuleta = (e: EstadoRuleta): EstadoRuleta => ({ ...e, cuenta: {}, ultimo: null });
