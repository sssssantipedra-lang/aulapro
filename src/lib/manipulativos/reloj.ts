/**
 * El reloj de agujas de «Pizarra y herramientas» (7-12-2026, manipulativos): una esfera con las dos agujas, que se
 * arrastran. La hora se guarda como minutos desde la medianoche (0 a 1439): al mover el minutero, la aguja de las
 * horas avanza con él, y al pasar por las 12 cambia la hora (y, si toca, de la mañana a la tarde). La pantalla es
 * `components/live/herramientas/RelojAgujas.tsx`.
 */
import { azarConSemilla } from '../juegos/azar';

export const MINUTOS_DIA = 1440;
const MEDIO_DIA = 720;

/** De cuánto en cuánto sale la «Hora al azar»: en punto, y media, cuartos, de 5 en 5 o cualquier minuto. */
export const PRECISIONES = [60, 30, 15, 5, 1] as const;
export type Precision = typeof PRECISIONES[number];

export interface EstadoReloj {
  total: number;
  formato24: boolean;
  verDigital: boolean;
  verNumeros: boolean;
  precision: Precision;
  semilla: number;
}

export const ESTADO_INICIAL_RELOJ: EstadoReloj = {
  total: 10 * 60 + 10, formato24: false, verDigital: false, verNumeros: true, precision: 5, semilla: 20261207,
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

export const anguloMinutero = (total: number) => mod(total, 60) * 6;
export const anguloHorario = (total: number) => mod(total, MEDIO_DIA) / 2;

/** El ángulo de un punto respecto al centro, en grados desde las 12 y en el sentido de las agujas (y hacia abajo). */
export function anguloDePunto(dx: number, dy: number): number {
  return mod((Math.atan2(dx, -dy) * 180) / Math.PI, 360);
}

/**
 * Llevar el minutero a un ángulo. Se mueve por el camino más corto desde donde estaba: pasar de :55 a :05 adelanta la
 * hora, y de :05 a :55 la atrasa.
 */
export function moverMinutero(total: number, angulo: number): number {
  const nuevo = mod(Math.round(mod(angulo, 360) / 6), 60);
  let d = nuevo - mod(total, 60);
  if (d > 30) d -= 60;
  if (d < -30) d += 60;
  return mod(total + d, MINUTOS_DIA);
}

/**
 * Llevar la aguja de las horas a un ángulo, de 5 en 5 minutos (el minutero la sigue). De las dos horas del día con
 * ese ángulo, la más cercana a la de antes.
 */
export function moverHorario(total: number, angulo: number): number {
  const enMedioDia = mod(Math.round((mod(angulo, 360) * 2) / 5) * 5, MEDIO_DIA);
  const candidatos = [enMedioDia, enMedioDia + MEDIO_DIA];
  const dist = (a: number) => { const d = Math.abs(a - total); return Math.min(d, MINUTOS_DIA - d); };
  return candidatos.reduce((m, c) => (dist(c) < dist(m) ? c : m));
}

export const sumarMinutos = (total: number, n: number) => mod(total + n, MINUTOS_DIA);

export type Periodo = 'madrugada' | 'manana' | 'tarde' | 'noche';

/** La parte del día, para escribir la hora en formato de 12 horas. */
export function periodo(total: number): Periodo {
  const h = Math.floor(mod(total, MINUTOS_DIA) / 60);
  return h < 6 ? 'madrugada' : h < 12 ? 'manana' : h < 21 ? 'tarde' : 'noche';
}

/** Lo que se dice tras la hora en formato de 12 horas (clave de `t`). */
export const TEXTO_PERIODO: Record<Periodo, string> = {
  madrugada: 'de la madrugada', manana: 'de la mañana', tarde: 'de la tarde', noche: 'de la noche',
};

/** La hora en cifras: «14:05» en 24 horas, «2:05» en 12 (las 0:30 son las 12:30). */
export function horaEnCifras(total: number, formato24: boolean): string {
  const t = mod(total, MINUTOS_DIA);
  const h = Math.floor(t / 60), m = t % 60;
  const hh = formato24 ? String(h).padStart(2, '0') : String(h % 12 === 0 ? 12 : h % 12);
  return `${hh}:${String(m).padStart(2, '0')}`;
}

/** Una hora al azar con la precisión elegida, distinta de la que había, y la semilla con la que seguir. */
export function horaAlAzar(actual: number, semilla: number, precision: Precision): { total: number; semilla: number } {
  const r = azarConSemilla(semilla);
  const huecos = MINUTOS_DIA / precision;
  let total = actual;
  for (let i = 0; i < 20 && total === actual; i++) total = Math.floor(r.azar() * huecos) * precision;
  return { total, semilla: r.semilla() };
}

export function esEstadoReloj(x: unknown): x is EstadoReloj {
  if (typeof x !== 'object' || x === null) return false;
  const e = x as Record<string, unknown>;
  return Number.isInteger(e.total) && (e.total as number) >= 0 && (e.total as number) < MINUTOS_DIA
    && typeof e.formato24 === 'boolean' && typeof e.verDigital === 'boolean' && typeof e.verNumeros === 'boolean'
    && (PRECISIONES as readonly unknown[]).includes(e.precision) && Number.isInteger(e.semilla);
}
