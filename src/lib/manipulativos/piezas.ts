/**
 * Las piezas libres de «Pizarra y herramientas» (7-12-2026, ver `lib/manipulativos/tipos.ts`): el estado de la capa
 * de piezas, con su historial para deshacer y rehacer, como un reductor puro (sin `Date.now` ni `Math.random`).
 *
 * El historial guarda la lista entera de piezas antes de cada cambio (hasta `MAX_HISTORIAL`). Lo que se hace en vivo
 * con el dedo (arrastrar, girar con el asa o con dos dedos) no se apunta en cada movimiento: la capa manda `empezar`
 * al empezar el gesto (se guarda una foto de cómo estaba), `mover` o `transformar` mientras dura, sin historial, y
 * `confirmar` al acabar, que apunta esa foto (solo si algo cambió).
 */
import type { DefinicionPieza, Pieza, PiezaNueva, Punto, ValorDato } from './tipos';
import { cajaDe, cajaDeGrupo, centroDeGrupo, contornoDe, girarPunto, limitarDesplazamiento, normalizarGrados } from './geometria';

/** Cuántas piezas caben en la pizarra a la vez. */
export const MAX_PIEZAS = 300;
/** Cuántos pasos se pueden deshacer. */
export const MAX_HISTORIAL = 60;
/** Donde se guardan las piezas en el dispositivo. */
export const CLAVE_PIEZAS = 'aulapro_pizarra_piezas';
/** Cuánto se separa una copia de su original al duplicar. */
export const DESPLAZAMIENTO_COPIA = 24;

export interface EstadoPiezas {
  piezas: Pieza[];
  pasado: Pieza[][];
  futuro: Pieza[][];
  /** La foto de las piezas al empezar un gesto en vivo (`empezar`), que `confirmar` apunta en el historial. */
  inicio?: Pieza[] | null;
}

export interface Area { width: number; height: number }
type Defs = Readonly<Record<string, DefinicionPieza>>;

export type AccionPiezas =
  /**
   * Pone piezas nuevas alrededor de `punto` (cada una en `punto + (dx, dy)`). `ids`, si se dan, son los de las piezas
   * nuevas, en orden (para poder seleccionarlas); si faltan, se crean con `nuevoIdPieza`. Con `area` (y `defs`), el
   * grupo se mete entero en el área. Lo que pase de `MAX_PIEZAS` no se pone.
   */
  | { tipo: 'anadir'; nuevas: readonly PiezaNueva[]; punto: Punto; ids?: readonly string[]; area?: Area; defs?: Defs }
  /** Guarda la foto de cómo están las piezas antes de un gesto en vivo. Si ya hay una (otro dedo), la conserva. */
  | { tipo: 'empezar' }
  /** Mueve piezas. Sin historial, salvo con `historial: true` (las flechas del teclado). */
  | { tipo: 'mover'; ids: readonly string[]; dx: number; dy: number; historial?: boolean }
  /** Mueve y gira piezas en vivo, sin historial: primero se trasladan y después giran `grados` alrededor de `centro` (de partida, el centro del grupo ya movido). */
  | { tipo: 'transformar'; ids: readonly string[]; dx: number; dy: number; grados?: number; centro?: Punto }
  /** Apunta en el historial la foto de `empezar`, si las piezas cambiaron desde entonces. */
  | { tipo: 'confirmar' }
  /** Gira piezas `grados`; varias, alrededor del centro del grupo. */
  | { tipo: 'girar'; ids: readonly string[]; grados: number }
  /** Pone el giro de cada pieza a `rot` (sin moverlas). */
  | { tipo: 'ponerGiro'; ids: readonly string[]; rot: number }
  /** Les da la vuelta en horizontal (espejo de la pantalla); varias, alrededor del centro del grupo. */
  | { tipo: 'voltear'; ids: readonly string[] }
  /** Copia piezas, desplazadas `dx`, `dy` (de partida, 24 y 24), con los `ids` dados o nuevos. Las copias van al frente. */
  | { tipo: 'duplicar'; ids: readonly string[]; nuevosIds?: readonly string[]; dx?: number; dy?: number }
  | { tipo: 'color'; ids: readonly string[]; color: number }
  /** Fusiona `datos` con los de cada pieza. */
  | { tipo: 'datos'; ids: readonly string[]; datos: Record<string, ValorDato> }
  | { tipo: 'borrar'; ids: readonly string[] }
  | { tipo: 'borrarTipo'; tipoPieza: string }
  | { tipo: 'borrarTodas' }
  /** Las pone encima de las demás, en el orden en que estaban. */
  | { tipo: 'alFrente'; ids: readonly string[] }
  /** Las pone debajo de las demás, en el orden en que estaban. */
  | { tipo: 'alFondo'; ids: readonly string[] }
  /** Bloquea o desbloquea piezas: una bloqueada no se mueve, no gira, no se voltea ni se borra. */
  | { tipo: 'bloquear'; ids: readonly string[]; bloqueada: boolean }
  /** Pone copias de `piezas` (de otro momento: lo copiado), desplazadas `dx`, `dy`, con los `ids` dados o nuevos, al frente. */
  | { tipo: 'pegar'; piezas: readonly Pieza[]; nuevosIds?: readonly string[]; dx: number; dy: number }
  /** Cambia la lista entera, con historial (lo que devuelve una `AccionPieza`). */
  | { tipo: 'reemplazar'; piezas: readonly Pieza[] }
  /** Cambia la lista entera desde una escena guardada, con historial. */
  | { tipo: 'cargar'; piezas: readonly Pieza[] }
  | { tipo: 'deshacer' }
  | { tipo: 'rehacer' };

/** Un estado sin historial con estas piezas. */
export function estadoPiezas(piezas: readonly Pieza[] = []): EstadoPiezas {
  return { piezas: limpiarLista(piezas), pasado: [], futuro: [], inicio: null };
}

/* ── Identificadores ── */

const NUM_ID = /^p(\d+)$/;

/** Un identificador libre: `p1`, `p2`…, el siguiente al mayor que ya se usa. Sin reloj ni azar. */
export function nuevoIdPieza(existentes: Iterable<string | { id: string }>): string {
  return generadorIds(existentes)();
}

/** Un generador de identificadores libres seguidos (para crear varias piezas de una vez). */
export function generadorIds(existentes: Iterable<string | { id: string }>): () => string {
  let mayor = 0;
  const usados = new Set<string>();
  for (const e of existentes) {
    const id = typeof e === 'string' ? e : e.id;
    usados.add(id);
    const m = NUM_ID.exec(id);
    if (m) mayor = Math.max(mayor, Number(m[1]));
  }
  return () => {
    let id: string;
    do id = `p${++mayor}`; while (usados.has(id));
    usados.add(id);
    return id;
  };
}

/* ── Ayudas puras ── */

/** Gira las piezas `ids` `grados` alrededor de `centro` (de partida, el centro del grupo). */
export function girarPiezas(piezas: readonly Pieza[], ids: readonly string[], grados: number, centro?: Punto): Pieza[] {
  const set = new Set(ids);
  const elegidas = piezas.filter(p => set.has(p.id));
  if (!elegidas.length || !grados) return piezas as Pieza[];
  const c = centro ?? centroDeGrupo(elegidas);
  return piezas.map(p => {
    if (!set.has(p.id)) return p;
    const q = girarPunto(p, grados, c);
    return { ...p, x: q.x, y: q.y, rot: normalizarGrados(p.rot + grados) };
  });
}

function moverPiezas(piezas: Pieza[], ids: readonly string[], dx: number, dy: number): Pieza[] {
  if (!dx && !dy) return piezas;
  const set = new Set(ids);
  let cambio = false;
  const out = piezas.map(p => {
    if (!set.has(p.id)) return p;
    cambio = true;
    return { ...p, x: p.x + dx, y: p.y + dy };
  });
  return cambio ? out : piezas;
}

function cambiar(piezas: Pieza[], ids: readonly string[], f: (p: Pieza) => Pieza): Pieza[] {
  const set = new Set(ids);
  let cambio = false;
  const out = piezas.map(p => {
    if (!set.has(p.id)) return p;
    const q = f(p);
    if (q !== p) cambio = true;
    return q;
  });
  return cambio ? out : piezas;
}

/** Ids únicos y como mucho `MAX_PIEZAS`. */
function limpiarLista(piezas: readonly Pieza[]): Pieza[] {
  const vistos = new Set<string>();
  const out: Pieza[] = [];
  for (const p of piezas) {
    if (!p || typeof p.id !== 'string' || vistos.has(p.id)) continue;
    vistos.add(p.id);
    out.push(p);
    if (out.length >= MAX_PIEZAS) break;
  }
  return out;
}

function conHistorial(e: EstadoPiezas, piezas: Pieza[]): EstadoPiezas {
  if (piezas === e.piezas) return e;
  return { piezas, pasado: [...e.pasado, e.piezas].slice(-MAX_HISTORIAL), futuro: [], inicio: null };
}

function mismasPiezas(a: readonly Pieza[], b: readonly Pieza[]): boolean {
  return a.length === b.length && a.every((p, i) => p === b[i]);
}

/** Los ids de `ids` que no están bloqueados (lo bloqueado no se mueve, no gira, no se voltea ni se borra). */
function libres(piezas: readonly Pieza[], ids: readonly string[]): string[] {
  const bloqueadas = new Set(piezas.filter(p => p.bloqueada).map(p => p.id));
  return bloqueadas.size ? ids.filter(id => !bloqueadas.has(id)) : [...ids];
}

/** Copias de `originales` desplazadas, con ids libres (los pedidos si están libres) y sin el bloqueo. */
function copiasDe(e: EstadoPiezas, originales: readonly Pieza[], dx: number, dy: number, pedidos?: readonly string[]): Pieza[] {
  const gen = generadorIds(e.piezas);
  const usados = new Set(e.piezas.map(p => p.id));
  return originales.slice(0, Math.max(0, MAX_PIEZAS - e.piezas.length)).map((p, i) => {
    const pedido = pedidos?.[i];
    const id = pedido && !usados.has(pedido) ? pedido : gen();
    usados.add(id);
    const copia: Pieza = { ...p, id, x: p.x + dx, y: p.y + dy, ...(p.datos ? { datos: { ...p.datos } } : {}) };
    delete copia.bloqueada;
    return copia;
  });
}

/* ── El reductor ── */

export function reducirPiezas(e: EstadoPiezas, a: AccionPiezas): EstadoPiezas {
  // Lo bloqueado no se toca: se quita de los ids de lo que mueve, gira, voltea o borra.
  if ((a.tipo === 'mover' || a.tipo === 'transformar' || a.tipo === 'girar' || a.tipo === 'ponerGiro' || a.tipo === 'voltear' || a.tipo === 'borrar') && e.piezas.some(p => p.bloqueada)) {
    const ids = libres(e.piezas, a.ids);
    if (!ids.length) return e;
    if (ids.length !== a.ids.length) a = { ...a, ids };
  }
  switch (a.tipo) {
    case 'anadir': {
      const sitio = MAX_PIEZAS - e.piezas.length;
      if (sitio <= 0 || !a.nuevas.length) return e;
      const gen = generadorIds(e.piezas);
      const usados = new Set(e.piezas.map(p => p.id));
      let nuevas: Pieza[] = a.nuevas.slice(0, sitio).map((n, i) => {
        const pedido = a.ids?.[i];
        const id = pedido && !usados.has(pedido) ? pedido : gen();
        usados.add(id);
        return {
          id, tipo: n.tipo, x: a.punto.x + n.dx, y: a.punto.y + n.dy, rot: normalizarGrados(n.rot ?? 0),
          ...(n.volteada ? { volteada: true } : {}),
          ...(n.color !== undefined ? { color: n.color } : {}),
          ...(n.datos ? { datos: { ...n.datos } } : {}),
        };
      });
      if (a.area) {
        const caja = a.defs ? cajaDeGrupo(nuevas, a.defs) : cajaDe(nuevas);
        if (caja) {
          const d = limitarDesplazamiento(caja, 0, 0, a.area);
          if (d.x || d.y) nuevas = nuevas.map(p => ({ ...p, x: p.x + d.x, y: p.y + d.y }));
        }
      }
      return conHistorial(e, [...e.piezas, ...nuevas]);
    }
    case 'empezar':
      return e.inicio ? e : { ...e, inicio: e.piezas };
    case 'mover': {
      const piezas = moverPiezas(e.piezas, a.ids, a.dx, a.dy);
      if (a.historial) return conHistorial(e, piezas);
      return piezas === e.piezas ? e : { ...e, piezas };
    }
    case 'transformar': {
      let piezas = moverPiezas(e.piezas, a.ids, a.dx, a.dy);
      if (a.grados) piezas = girarPiezas(piezas, a.ids, a.grados, a.centro);
      return piezas === e.piezas ? e : { ...e, piezas };
    }
    case 'confirmar': {
      const inicio = e.inicio;
      if (!inicio) return e;
      if (mismasPiezas(inicio, e.piezas)) return { ...e, inicio: null };
      return { piezas: e.piezas, pasado: [...e.pasado, inicio].slice(-MAX_HISTORIAL), futuro: [], inicio: null };
    }
    case 'girar':
      return conHistorial(e, girarPiezas(e.piezas, a.ids, a.grados));
    case 'ponerGiro': {
      const rot = normalizarGrados(a.rot);
      return conHistorial(e, cambiar(e.piezas, a.ids, p => (p.rot === rot ? p : { ...p, rot })));
    }
    case 'voltear': {
      const set = new Set(a.ids);
      const elegidas = e.piezas.filter(p => set.has(p.id));
      if (!elegidas.length) return e;
      const cx = centroDeGrupo(elegidas).x;
      return conHistorial(e, cambiar(e.piezas, a.ids, p => {
        const { volteada, ...resto } = p;
        return { ...resto, x: 2 * cx - p.x, rot: normalizarGrados(-p.rot), ...(volteada ? {} : { volteada: true }) };
      }));
    }
    case 'duplicar': {
      const set = new Set(a.ids);
      const copias = copiasDe(e, e.piezas.filter(p => set.has(p.id)), a.dx ?? DESPLAZAMIENTO_COPIA, a.dy ?? DESPLAZAMIENTO_COPIA, a.nuevosIds);
      return copias.length ? conHistorial(e, [...e.piezas, ...copias]) : e;
    }
    case 'pegar': {
      const copias = copiasDe(e, a.piezas, a.dx, a.dy, a.nuevosIds);
      return copias.length ? conHistorial(e, [...e.piezas, ...copias]) : e;
    }
    case 'color':
      return conHistorial(e, cambiar(e.piezas, a.ids, p => (p.color === a.color ? p : { ...p, color: a.color })));
    case 'datos':
      return conHistorial(e, cambiar(e.piezas, a.ids, p => ({ ...p, datos: { ...p.datos, ...a.datos } })));
    case 'borrar': {
      const set = new Set(a.ids);
      const piezas = e.piezas.filter(p => !set.has(p.id));
      return piezas.length === e.piezas.length ? e : conHistorial(e, piezas);
    }
    case 'borrarTipo': {
      const piezas = e.piezas.filter(p => p.tipo !== a.tipoPieza);
      return piezas.length === e.piezas.length ? e : conHistorial(e, piezas);
    }
    case 'borrarTodas':
      return e.piezas.length ? conHistorial(e, []) : e;
    case 'alFrente': {
      const set = new Set(a.ids);
      const delante = e.piezas.filter(p => set.has(p.id));
      if (!delante.length) return e;
      const piezas = [...e.piezas.filter(p => !set.has(p.id)), ...delante];
      return mismasPiezas(piezas, e.piezas) ? e : conHistorial(e, piezas);
    }
    case 'alFondo': {
      const set = new Set(a.ids);
      const detras = e.piezas.filter(p => set.has(p.id));
      if (!detras.length) return e;
      const piezas = [...detras, ...e.piezas.filter(p => !set.has(p.id))];
      return mismasPiezas(piezas, e.piezas) ? e : conHistorial(e, piezas);
    }
    case 'bloquear':
      return conHistorial(e, cambiar(e.piezas, a.ids, p => {
        if (!!p.bloqueada === a.bloqueada) return p;
        if (a.bloqueada) return { ...p, bloqueada: true };
        const libre = { ...p };
        delete libre.bloqueada;
        return libre;
      }));
    case 'reemplazar':
    case 'cargar': {
      const piezas = limpiarLista(a.piezas);
      return mismasPiezas(piezas, e.piezas) ? e : conHistorial(e, piezas);
    }
    case 'deshacer': {
      if (!e.pasado.length) return e;
      const anterior = e.pasado[e.pasado.length - 1];
      return { piezas: anterior, pasado: e.pasado.slice(0, -1), futuro: [e.piezas, ...e.futuro].slice(0, MAX_HISTORIAL), inicio: null };
    }
    case 'rehacer': {
      if (!e.futuro.length) return e;
      const [siguiente, ...resto] = e.futuro;
      return { piezas: siguiente, pasado: [...e.pasado, e.piezas].slice(-MAX_HISTORIAL), futuro: resto, inicio: null };
    }
  }
}

/* ── Leer y guardar ── */

const finito = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** Lejos de cualquier pizarra: un número así es un dato roto, no una posición. */
const LIMITE_POSICION = 100_000;

function datosSimples(raw: unknown): Record<string, ValorDato> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, ValorDato> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' ? v.length <= 200 : typeof v === 'boolean' || finito(v)) out[k] = v as ValorDato;
  }
  return out;
}

/**
 * Lee una lista de piezas guardada (o de una escena) sin fiarse de nada: tipos que existen, números finitos, giro
 * de 0 a 359, ids únicos, datos validados por su definición, color dentro de su paleta y como mucho `MAX_PIEZAS`.
 */
export function leerPiezas(raw: unknown, defs: Defs): Pieza[] {
  if (!Array.isArray(raw)) return [];
  const vistos = new Set<string>();
  const out: Pieza[] = [];
  for (const v of raw) {
    if (!v || typeof v !== 'object') continue;
    const r = v as Record<string, unknown>;
    const { id, tipo, x, y, rot } = r;
    if (typeof id !== 'string' || !id || id.length > 64 || vistos.has(id)) continue;
    if (typeof tipo !== 'string' || !Object.prototype.hasOwnProperty.call(defs, tipo)) continue;
    if (!finito(x) || !finito(y) || Math.abs(x) > LIMITE_POSICION || Math.abs(y) > LIMITE_POSICION) continue;
    const def = defs[tipo];
    const pieza: Pieza = { id, tipo, x, y, rot: finito(rot) ? normalizarGrados(rot) : 0 };
    if (r.volteada === true) pieza.volteada = true;
    if (r.bloqueada === true) pieza.bloqueada = true;
    const n = def.colores?.length ?? 0;
    if (Number.isInteger(r.color) && (r.color as number) >= 0 && (r.color as number) < n) pieza.color = r.color as number;
    if (def.datosValidos) {
      let datos: Record<string, ValorDato> | undefined;
      try { datos = def.datosValidos(datosSimples(r.datos)); } catch { continue; }
      if (datos) pieza.datos = datos;
    }
    vistos.add(id);
    out.push(pieza);
    if (out.length >= MAX_PIEZAS) break;
  }
  return out;
}

/** Guarda las piezas en el dispositivo; si no se puede (navegación privada, sin sitio), no pasa nada. */
export function guardarPiezas(piezas: readonly Pieza[], clave = CLAVE_PIEZAS): void {
  try { localStorage.setItem(clave, JSON.stringify(piezas)); } catch { /* sin almacenamiento */ }
}

/** Las piezas guardadas en el dispositivo, ya validadas. */
export function leerPiezasGuardadas(defs: Defs, clave = CLAVE_PIEZAS): Pieza[] {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? leerPiezas(JSON.parse(raw), defs) : [];
  } catch {
    return [];
  }
}

/** Cuántas piezas hay de cada tipo (para el menú: «Regletas (12)» y «Retirar todas»). */
export function resumenPorTipo(piezas: readonly Pieza[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of piezas) out[p.tipo] = (out[p.tipo] ?? 0) + 1;
  return out;
}

/**
 * Devuelve dentro del área visible las piezas que se han quedado fuera (tras cambiar el tamaño de la ventana o al
 * cargar una escena hecha en una pantalla más grande). Con `defs`, cuenta la pieza entera; sin ellas, su centro.
 * Si no hay que mover ninguna, devuelve la misma lista.
 */
export function ajustarAlArea(piezas: readonly Pieza[], area: Area, defs?: Defs): Pieza[] {
  let cambio = false;
  const out = piezas.map(p => {
    const def = defs?.[p.tipo];
    const caja = def ? cajaDe(contornoDe(p, def)) : { minX: p.x, minY: p.y, maxX: p.x, maxY: p.y };
    const d = limitarDesplazamiento(caja, 0, 0, area);
    if (!d.x && !d.y) return p;
    cambio = true;
    return { ...p, x: p.x + d.x, y: p.y + d.y };
  });
  return cambio ? out : (piezas as Pieza[]);
}
