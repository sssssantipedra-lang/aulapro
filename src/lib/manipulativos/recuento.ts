/**
 * «Recuento y gráfico» de la pizarra (7-12-2026): hasta ocho categorías con su nombre, se cuentan con + y −, se
 * dibujan las marcas de recuento de cinco en cinco y, al lado, el gráfico de barras. Todo puro, sin pantalla.
 */

export const MAX_CATEGORIAS = 8;
export const MIN_CATEGORIAS = 1;
export const MAX_NOMBRE = 20;
export const MAX_CUENTA = 999;

/** Colores de las barras (los mismos tonos medios que leen bien en fondo claro y oscuro). */
export const COLORES_RECUENTO: readonly string[] = ['#2f6be0', '#c9363b', '#2fa868', '#f08a3e', '#7b45cc', '#2bb5c2', '#e86fb0', '#b8922a'];

export interface Categoria { id: string; nombre: string; n: number }
export interface EstadoRecuento {
  categorias: Categoria[];
  orientacion: 'vertical' | 'horizontal';
}

export const RECUENTO_INICIAL: EstadoRecuento = {
  categorias: [
    { id: 'c1', nombre: '', n: 0 },
    { id: 'c2', nombre: '', n: 0 },
    { id: 'c3', nombre: '', n: 0 },
  ],
  orientacion: 'vertical',
};

const entero = (n: unknown, min: number, max: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

export function esEstadoRecuento(x: unknown): x is EstadoRecuento {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoRecuento;
  if (e.orientacion !== 'vertical' && e.orientacion !== 'horizontal') return false;
  if (!Array.isArray(e.categorias) || e.categorias.length < MIN_CATEGORIAS || e.categorias.length > MAX_CATEGORIAS) return false;
  const ok = e.categorias.every(c => c && typeof c === 'object' && typeof c.id === 'string' && c.id.length > 0 && c.id.length < 40
    && typeof c.nombre === 'string' && c.nombre.length <= MAX_NOMBRE && entero(c.n, 0, MAX_CUENTA));
  return ok && new Set(e.categorias.map(c => c.id)).size === e.categorias.length;
}

/** Suma o resta a una categoría, sin bajar de 0 ni pasar de `MAX_CUENTA`. */
export function contar(e: EstadoRecuento, id: string, delta: number): EstadoRecuento {
  return { ...e, categorias: e.categorias.map(c => c.id === id ? { ...c, n: Math.max(0, Math.min(MAX_CUENTA, c.n + delta)) } : c) };
}

export const renombrar = (e: EstadoRecuento, id: string, nombre: string): EstadoRecuento =>
  ({ ...e, categorias: e.categorias.map(c => c.id === id ? { ...c, nombre: nombre.slice(0, MAX_NOMBRE) } : c) });

export function anadirCategoria(e: EstadoRecuento): EstadoRecuento {
  if (e.categorias.length >= MAX_CATEGORIAS) return e;
  const max = e.categorias.reduce((m, c) => Math.max(m, Number(/^c(\d+)$/.exec(c.id)?.[1] ?? 0)), 0);
  return { ...e, categorias: [...e.categorias, { id: `c${max + 1}`, nombre: '', n: 0 }] };
}

export function quitarCategoria(e: EstadoRecuento, id: string): EstadoRecuento {
  if (e.categorias.length <= MIN_CATEGORIAS) return e;
  return { ...e, categorias: e.categorias.filter(c => c.id !== id) };
}

/** Pone todas las cuentas a cero (los nombres se quedan). */
export const vaciarRecuento = (e: EstadoRecuento): EstadoRecuento => ({ ...e, categorias: e.categorias.map(c => ({ ...c, n: 0 })) });

export const totalRecuento = (e: EstadoRecuento): number => e.categorias.reduce((a, c) => a + c.n, 0);

/** Las marcas de recuento de un número: cuántos grupos de cinco (cuatro palotes y uno cruzado) y cuántos sueltos. */
export function marcasDeRecuento(n: number): { grupos: number; sueltas: number } {
  const m = Math.max(0, Math.floor(n));
  return { grupos: Math.floor(m / 5), sueltas: m % 5 };
}

/**
 * Las marcas del eje del gráfico: de 0 a un tope redondo que cubre el máximo, con un paso de 1, 2, 5, 10, 20, 50…
 * y como mucho unas seis marcas, para que se lean en una ventana pequeña.
 */
export function marcasDelEje(maximo: number): { tope: number; paso: number; marcas: number[] } {
  const m = Math.max(1, Math.ceil(maximo));
  const pasos = [1, 2, 5];
  let paso = 0;
  for (let escala = 1; !paso; escala *= 10) paso = pasos.map(p => p * escala).find(p => Math.ceil(m / p) <= 6) ?? 0;
  const tope = Math.ceil(m / paso) * paso;
  const marcas: number[] = [];
  for (let v = 0; v <= tope; v += paso) marcas.push(v);
  return { tope, paso, marcas };
}
