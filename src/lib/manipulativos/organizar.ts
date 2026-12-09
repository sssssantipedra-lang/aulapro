/**
 * Ordenar piezas como en Canva (9-12-2026, petición del dueño): alinear varias entre sí (o una con la pizarra),
 * repartirlas con el mismo hueco y elegirlas con un recuadro. Todo en medidas de la pizarra y sin pantalla.
 */
import { cajaDeGrupo, limitarDesplazamiento, type Caja } from './geometria';
import type { Area } from './piezas';
import type { DefinicionPieza, Pieza } from './tipos';

type Defs = Readonly<Record<string, DefinicionPieza>>;

export const MODOS_ALINEAR = ['izquierda', 'centroH', 'derecha', 'arriba', 'centroV', 'abajo'] as const;
export type ModoAlinear = typeof MODOS_ALINEAR[number];
export type EjeRepartir = 'horizontal' | 'vertical';

const cajaDe = (p: Pieza, defs: Defs) => cajaDeGrupo([p], defs);

/**
 * Alinea las piezas `ids`: varias, con la caja que las contiene a todas; una sola, con la pizarra (como en Canva).
 * Lo bloqueado no se mueve. Devuelve la lista nueva (la misma si nada cambia).
 */
export function alinearPiezas(piezas: readonly Pieza[], ids: readonly string[], modo: ModoAlinear, defs: Defs, area: Area): Pieza[] {
  const set = new Set(ids);
  const elegidas = piezas.filter(p => set.has(p.id));
  if (!elegidas.length) return piezas as Pieza[];
  const ref: Caja | null = elegidas.length > 1 ? cajaDeGrupo(elegidas, defs) : { minX: 0, minY: 0, maxX: area.width, maxY: area.height };
  if (!ref) return piezas as Pieza[];
  let cambio = false;
  const out = piezas.map(p => {
    if (!set.has(p.id) || p.bloqueada) return p;
    const c = cajaDe(p, defs);
    if (!c) return p;
    let dx = 0, dy = 0;
    if (modo === 'izquierda') dx = ref.minX - c.minX;
    else if (modo === 'derecha') dx = ref.maxX - c.maxX;
    else if (modo === 'centroH') dx = (ref.minX + ref.maxX) / 2 - (c.minX + c.maxX) / 2;
    else if (modo === 'arriba') dy = ref.minY - c.minY;
    else if (modo === 'abajo') dy = ref.maxY - c.maxY;
    else dy = (ref.minY + ref.maxY) / 2 - (c.minY + c.maxY) / 2;
    const lim = limitarDesplazamiento(c, dx, dy, area);
    if (Math.abs(lim.x) < 1e-9 && Math.abs(lim.y) < 1e-9) return p;
    cambio = true;
    return { ...p, x: p.x + lim.x, y: p.y + lim.y };
  });
  return cambio ? out : piezas as Pieza[];
}

/**
 * Reparte tres piezas o más con el mismo hueco entre ellas, de la primera a la última en ese eje (que no se mueven).
 * Lo bloqueado no se mueve, pero cuenta para el reparto.
 */
export function repartirPiezas(piezas: readonly Pieza[], ids: readonly string[], eje: EjeRepartir, defs: Defs): Pieza[] {
  const set = new Set(ids);
  const conCaja = piezas.filter(p => set.has(p.id)).map(p => ({ p, c: cajaDe(p, defs) })).filter((x): x is { p: Pieza; c: Caja } => !!x.c);
  if (conCaja.length < 3) return piezas as Pieza[];
  const h = eje === 'horizontal';
  const ini = (c: Caja) => (h ? c.minX : c.minY), fin = (c: Caja) => (h ? c.maxX : c.maxY);
  conCaja.sort((a, b) => ini(a.c) + fin(a.c) - ini(b.c) - fin(b.c));
  const total = fin(conCaja[conCaja.length - 1].c) - ini(conCaja[0].c);
  const ocupado = conCaja.reduce((s, x) => s + fin(x.c) - ini(x.c), 0);
  const hueco = (total - ocupado) / (conCaja.length - 1);
  const mov = new Map<string, number>();
  let cursor = fin(conCaja[0].c) + hueco;
  for (const x of conCaja.slice(1, -1)) {
    const d = cursor - ini(x.c);
    if (Math.abs(d) > 1e-9 && !x.p.bloqueada) mov.set(x.p.id, d);
    cursor += fin(x.c) - ini(x.c) + hueco;
  }
  if (!mov.size) return piezas as Pieza[];
  return piezas.map(p => {
    const d = mov.get(p.id);
    return d === undefined ? p : h ? { ...p, x: p.x + d } : { ...p, y: p.y + d };
  });
}

/** Las piezas que toca un recuadro (en medidas de la pizarra), en el orden de la lista. */
export function piezasEnRecuadro(piezas: readonly Pieza[], marco: Caja, defs: Defs): string[] {
  return piezas.filter(p => {
    const c = cajaDe(p, defs);
    return !!c && c.minX <= marco.maxX && c.maxX >= marco.minX && c.minY <= marco.maxY && c.maxY >= marco.minY;
  }).map(p => p.id);
}
