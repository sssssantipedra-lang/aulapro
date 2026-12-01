/**
 * «Puzlabras» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 15): la partida como reductor puro con semilla. Cada equipo
 * tiene su mesa con las piezas buenas de una palabra y unas **gemelas** casi iguales que engañan, y monta la palabra de
 * la pista (un dibujo o una definición) en su tira. Al pulsar «¡Ya está!» se comprueba **la secuencia de piezas**
 * (`comprobar` de `puzlePiezas.ts`), nunca pieza a pieza: el personaje «lee» la tira y se para en la primera pieza que
 * no va.
 *
 * - **Acierto**: la palabra va al marco del equipo; sin ningún fallo, con ★. Tres ★ seguidas dan «¡Combo!» y la
 *   siguiente vale dos huecos (un fallo lo corta). La última del marco es la **pieza maestra**, la del centro: una
 *   palabra larga con una gemela más, la misma regla para los dos equipos.
 * - **Fallo**: lo de delante de la primera pieza que no va se queda fijo; esa pieza y lo de detrás vuelven a la mesa, y
 *   el equipo espera, cada vez más (`bloqueoTras`: el del tramo, el doble, el triple). En el 2.º fallo salen las
 *   ranuras y la regla con la forma buena de la pieza (nunca la palabra entera); en el 3.º, el código monta la palabra
 *   despacio y la desmonta (`modelo`) y el equipo la vuelve a montar, con la primera pieza brillando. **Lo que se monta
 *   tras el modelado no llena hueco** con dos equipos (revisión del 1-12-2026: con ayuda gratis, fallar a propósito salía
 *   más a cuenta que leer); con «Toda la clase» cuenta, sin ★.
 * - **Remontada amable**: el equipo que va 3 huecos por detrás recibe su siguiente palabra con «Bordes que ayudan».
 * - Gana quien completa antes su marco; con tiempo, quien lleve más huecos; si empatan, más ★; si siguen empatados,
 *   hasta tres palabras de desempate a la vez, y gana el primero que acierte.
 * - **Que nadie copie**: la palabra n.º k de cada equipo tiene la misma firma y nunca es la misma (`bancos.ts`).
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla } from './azar';
import { nuevoReparto, siguienteItem, type Reparto } from './bancos';
import { otroEquipo, type IndiceEquipo } from './equipos';
import { comprobar, mesaDe, type IdRegla, type PalabraPuzle, type PiezaMesa, type Veredicto } from './puzlePiezas';
import type { Tramo } from './tramos';

export type { IndiceEquipo } from './equipos';

export const ID_PUZLE = 'puzle';

/* ── Los tiempos (se cambian aquí) ── */

/** Lo que tarda el personaje en «leer» cada pieza al pulsar «¡Ya está!». */
export const LEER_PIEZA = 300;
/** El acierto: las piezas se encienden una a una (`ARPEGIO` cada una) y la palabra va al marco. */
export const ARPEGIO = 230;
export const BIEN_BASE = 1700;
/** Lo que espera la mesa tras el primer fallo, por tramo; tras el segundo, el doble (`bloqueoTras`). */
export const BLOQUEO: Readonly<Record<Tramo, number>> = { p12: 2500, p34: 2000, p56: 2000, e12: 1500, e34: 1500 };
/** Lo que espera la mesa tras `fallos` fallos en la palabra (y tras saltar una, lo del primero). */
export const bloqueoTras = (t: Tramo, fallos: number): number => BLOQUEO[t] * Math.max(1, Math.min(3, fallos));
/** «¡Ya está!» no se puede pulsar con menos piezas que la palabra más corta (no gasta un intento). */
export const MIN_PIEZAS = 2;
/** El modelado del tercer fallo: monta cada pieza a este ritmo y, al final, la desmonta. */
export const MODELO_PIEZA = 550;
export const MODELO_FIN = 900;
/** Desde que alguien completa el marco hasta el final. */
export const CIERRE = 2800;
/** Cuántas palabras de desempate como mucho. */
export const MAX_DESEMPATE = 3;
/** Los ítems recientes que se evitan. */
export const RECIENTES = 40;
/** Cuántos huecos por detrás activan la remontada. */
export const REMONTADA = 3;
/** Cuántas ★ seguidas dan el combo. */
export const COMBO = 3;

export const duracionBien = (n: number): number => BIEN_BASE + n * ARPEGIO;
export const duracionModelo = (n: number): number => n * MODELO_PIEZA + MODELO_FIN;
export const duracionLeer = (piezas: number): number => Math.max(1, piezas) * LEER_PIEZA;

/* ── La partida ── */

export type FaseEquipo = 'montar' | 'leer' | 'bien' | 'fallo' | 'modelo' | 'espera';

export type TipoEvento =
  | 'nueva' | 'maestra' | 'encaja' | 'mueve' | 'quita' | 'comprobar' | 'bien' | 'estrella' | 'combo' | 'fallo'
  | 'modelo' | 'remontada' | 'salta' | 'completo' | 'repasada';
export interface Evento { n: number; equipo: IndiceEquipo; tipo: TipoEvento; pos?: number }

export interface HuecoMarco { id: string; estrella: boolean; doble: boolean; maestra: boolean }

export interface Fallada { id: string; gemela: string | null; k: number; regla: IdRegla | null; cuantas?: number }

export interface EquipoPuzle {
  item: PalabraPuzle | null;
  /** Si la palabra es la pieza maestra. */
  maestra: boolean;
  mesa: PiezaMesa[];
  /** Las piezas de la tira (ids de la mesa), en orden. */
  tira: number[];
  /** Cuántas piezas del principio de la tira han quedado fijas tras un fallo. */
  fijas: number;
  /** Fallos en esta palabra. */
  fallos: number;
  fase: FaseEquipo;
  desde: number;
  /** Con las ranuras contadas (siempre en 1.º y 2.º; desde el 2.º fallo, en el resto). */
  ranuras: boolean;
  /** Con «Bordes que ayudan» en esta palabra. */
  bordes: boolean;
  remontada: boolean;
  /** Lo que salió al comprobar, y lo que había en la tira entonces (los textos). */
  veredicto: Veredicto | null;
  /** Lo que había en la tira al comprobar (los textos) y lo que el personaje lee de ello. */
  montado: string[];
  leido: string[];
  /** Los huecos del marco ocupados. */
  marco: HuecoMarco[];
  estrellas: number;
  /** ★ seguidas. */
  combo: number;
  /** La palabra actual vale dos huecos (por el combo). */
  vale2: boolean;
  aciertos: number;
  dados: string[];
  falladas: Fallada[];
  /** En el desempate: si ha acertado su palabra. */
  exito: boolean | null;
  /** Cuándo completó el marco (para el récord de «Toda la clase»). */
  completo: number | null;
  /** La palabra acertada no ha llenado hueco: se montó tras el modelado (con dos equipos, sirve para repasar). */
  sinHueco: boolean;
}

export interface PartidaPuzle {
  tramo: Tramo;
  objetivo: number;
  /** El tiempo máximo (ms); 0, sin límite. */
  limite: number;
  /** Grupos de gemelas por palabra (0 a 3). */
  gemelas: number;
  bordes: boolean;
  solo: boolean;
  items: readonly PalabraPuzle[];
  maestras: readonly PalabraPuzle[];
  reparto: Reparto;
  repartoM: Reparto;
  semilla: number;
  equipos: [EquipoPuzle, EquipoPuzle];
  ahora: number;
  fase: 'juego' | 'desempate' | 'cierre' | 'fin';
  desempate: number;
  cierreDesde: number;
  ganador: IndiceEquipo[] | null;
  eventos: Evento[];
  nEvento: number;
  /** Si una palabra (en minúscula) existe en la lengua (para «BOLO existe…»). */
  existe: (palabra: string) => boolean;
}

export type AccionPuzle =
  | { tipo: 'tick'; ahora: number }
  | { tipo: 'poner'; equipo: IndiceEquipo; pieza: number; en?: number }
  | { tipo: 'quitar'; equipo: IndiceEquipo; pieza: number }
  | { tipo: 'comprobar'; equipo: IndiceEquipo }
  | { tipo: 'saltar'; equipo: IndiceEquipo };

export interface OpcionesPuzle {
  tramo: Tramo;
  items: readonly PalabraPuzle[];
  maestras?: readonly PalabraPuzle[];
  semilla: number;
  objetivo: number;
  /** En minutos; 0, sin límite. */
  minutos: number;
  gemelas: number;
  bordes: boolean;
  solo?: boolean;
  vistos?: readonly string[];
  revancha?: readonly string[];
  existe?: (palabra: string) => boolean;
}

const equipoNuevo = (): EquipoPuzle => ({
  item: null, maestra: false, mesa: [], tira: [], fijas: 0, fallos: 0, fase: 'espera', desde: 0, ranuras: false, bordes: false,
  remontada: false, veredicto: null, montado: [], leido: [], marco: [], estrellas: 0, combo: 0, vale2: false, aciertos: 0, dados: [],
  falladas: [], exito: null, completo: null, sinHueco: false,
});

/** Las maestras de una lista: las marcadas o, si no hay, las de más piezas. */
export function maestrasDe(items: readonly PalabraPuzle[]): PalabraPuzle[] {
  const m = items.filter(x => x.maestra);
  if (m.length >= 2) return m;
  const max = Math.max(...items.map(x => x.piezas.length));
  return items.filter(x => x.piezas.length >= max - 1);
}

export function nuevaPartidaPuzle(o: OpcionesPuzle): PartidaPuzle {
  const az = azarConSemilla(o.semilla);
  const normales = o.items.filter(x => !x.maestra);
  let p: PartidaPuzle = {
    tramo: o.tramo, objetivo: o.objetivo, limite: Math.max(0, o.minutos) * 60_000,
    gemelas: Math.max(0, Math.min(3, o.gemelas)), bordes: o.bordes, solo: !!o.solo,
    items: normales.length >= 2 ? normales : o.items, maestras: o.maestras?.length ? o.maestras : maestrasDe(o.items),
    reparto: nuevoReparto(az.semilla(), { vistos: o.vistos, revancha: o.revancha, recientes: RECIENTES }),
    repartoM: nuevoReparto(az.semilla(), { vistos: o.vistos, recientes: RECIENTES }),
    semilla: az.semilla(),
    equipos: [equipoNuevo(), equipoNuevo()], ahora: 0, fase: 'juego', desempate: 0, cierreDesde: 0, ganador: null,
    eventos: [], nEvento: 0, existe: o.existe ?? (() => false),
  };
  p = siguientePalabra(p, 0);
  if (!p.solo) p = siguientePalabra(p, 1);
  return p;
}

/* ── Lo que se lee de la partida ── */

/** El tiempo que queda (ms), o `null` sin límite. */
export const restante = (p: PartidaPuzle): number | null => (p.limite > 0 ? Math.max(0, p.limite - p.ahora) : null);

/** Los huecos ocupados del marco (una palabra doble ocupa dos). */
export const huecosDe = (e: EquipoPuzle): number => e.marco.reduce((s, h) => s + (h.doble ? 2 : 1), 0);

/** Las piezas que están en la mesa (no en la tira), en su orden de mesa. */
export const enMesa = (e: EquipoPuzle): PiezaMesa[] => e.mesa.filter(x => !e.tira.includes(x.id));

/** Las piezas en el orden del teclado: primero las de la mesa (en su orden) y después las de la tira. */
export const ordenTeclado = (e: EquipoPuzle): number[] => [...enMesa(e).map(x => x.id), ...e.tira];

/** Si se ha acabado el tiempo (con límite): ya no se toca nada; lo que se está leyendo, se acaba de leer. */
export const sinTiempo = (p: PartidaPuzle): boolean => p.fase === 'juego' && p.limite > 0 && p.ahora >= p.limite;

/** Si el equipo puede tocar piezas ahora. */
export const puedeMontar = (p: PartidaPuzle, i: IndiceEquipo): boolean =>
  (p.fase === 'juego' || p.fase === 'desempate') && !sinTiempo(p) && !(p.solo && i === 1) && p.equipos[i].fase === 'montar' && !!p.equipos[i].item;

/**
 * Si «¡Ya está!» se puede pulsar: al menos `MIN_PIEZAS` en la tira (con una sola, el intento no se gasta) y, con
 * ranuras en 1.º y 2.º, todas llenas.
 */
export function puedeComprobar(p: PartidaPuzle, i: IndiceEquipo): boolean {
  if (!puedeMontar(p, i)) return false;
  const e = p.equipos[i];
  if (e.tira.length < Math.min(MIN_PIEZAS, e.item!.piezas.length)) return false;
  if (p.tramo === 'p12' && e.tira.length !== e.item!.piezas.length) return false;
  return true;
}

/**
 * La pieza de la mesa que brilla: solo tras el modelado (el tercer fallo) y solo la primera, mientras la tira está
 * vacía. Se compara por el texto: en PA·TA·TA cualquiera de las dos TA vale.
 */
export function brillaDe(e: EquipoPuzle): number | null {
  if (!e.item || e.fallos < 3 || e.fase !== 'montar' || e.tira.length > 0) return null;
  const libre = e.mesa.find(x => x.texto === e.item!.piezas[0] && !e.tira.includes(x.id));
  return libre ? libre.id : null;
}

/** Cuántas piezas lleva leídas el personaje (en `leer`). */
export function leidas(p: PartidaPuzle, e: EquipoPuzle): number {
  if (e.fase !== 'leer') return 0;
  return Math.min(e.leido.length, 1 + Math.floor((p.ahora - e.desde) / LEER_PIEZA));
}

/** Las piezas que lee al comprobar: hasta la primera que no va (incluida) o todas si está bien. */
const aLeer = (v: Veredicto, n: number): number => (v.bien ? n : Math.min(n + 1, v.k + 1));

/* ── El reductor ── */

const MAX_EVENTOS = 24;

function conEvento(p: PartidaPuzle, equipo: IndiceEquipo, tipo: TipoEvento, pos?: number): PartidaPuzle {
  const n = p.nEvento + 1;
  return { ...p, nEvento: n, eventos: [...p.eventos, { n, equipo, tipo, ...(pos !== undefined ? { pos } : {}) }].slice(-MAX_EVENTOS) };
}

function conEquipo(p: PartidaPuzle, i: IndiceEquipo, cambio: Partial<EquipoPuzle>): PartidaPuzle {
  const equipos: [EquipoPuzle, EquipoPuzle] = [p.equipos[0], p.equipos[1]];
  equipos[i] = { ...equipos[i], ...cambio };
  return { ...p, equipos };
}

/** La palabra siguiente de un equipo: la maestra si toca, con la remontada si va muy por detrás. */
function siguientePalabra(p: PartidaPuzle, i: IndiceEquipo, desempate = false): PartidaPuzle {
  const e = p.equipos[i];
  const maestra = !desempate && huecosDe(e) >= p.objetivo - 1;
  const yaDados = new Set(e.dados);
  const pool = maestra ? p.maestras : p.items;
  const libres = pool.filter(x => !yaDados.has(x.id));
  const r = siguienteItem(maestra ? p.repartoM : p.reparto, libres.length ? libres : pool, i);
  if (!r) return conEquipo(p, i, { fase: 'espera', item: null });
  const otro = p.equipos[otroEquipo(i)];
  const remontada = !p.solo && !desempate && huecosDe(otro) - huecosDe(e) >= REMONTADA;
  const bordes = p.bordes || remontada;
  const az = azarConSemilla(p.semilla);
  const semillaMesa = Math.floor(az.azar() * 4294967296);
  const grupos = Math.min(3, p.gemelas + (maestra ? 1 : 0));
  const mesa = mesaDe(r.item, grupos, semillaMesa, bordes);
  let q: PartidaPuzle = maestra ? { ...p, repartoM: r.reparto, semilla: az.semilla() } : { ...p, reparto: r.reparto, semilla: az.semilla() };
  q = conEquipo(q, i, {
    item: r.item, maestra, mesa, tira: [], fijas: 0, fallos: 0, fase: 'montar', desde: p.ahora,
    ranuras: p.tramo === 'p12', bordes, remontada, veredicto: null, montado: [], leido: [], exito: desempate ? null : e.exito,
    dados: [...e.dados, r.item.id], sinHueco: false,
  });
  q = conEvento(q, i, maestra ? 'maestra' : 'nueva');
  return remontada ? conEvento(q, i, 'remontada') : q;
}

function cerrar(p: PartidaPuzle, ganador: IndiceEquipo[]): PartidaPuzle {
  return { ...p, fase: 'cierre', cierreDesde: p.ahora, ganador };
}

/**
 * El acierto: la palabra va al marco (doble con el combo), con ★ si salió sin fallos. Tras el modelado, con dos equipos,
 * no llena hueco. El combo solo se da si la palabra doble cabe antes de la maestra (si no, el cartel mentiría).
 */
function acertar(p: PartidaPuzle, i: IndiceEquipo): PartidaPuzle {
  const e = p.equipos[i];
  const item = e.item!;
  const estrella = e.fallos === 0;
  const huecos = huecosDe(e);
  const cuenta = p.solo || e.fallos < 3;
  // La maestra siempre es la última: el doble del combo no se la salta
  const doble = !e.maestra && e.vale2 && huecos + 2 <= p.objetivo - 1;
  const marco = p.fase === 'desempate' || !cuenta ? e.marco : [...e.marco, { id: item.id, estrella, doble, maestra: e.maestra }];
  let combo = estrella ? e.combo + 1 : 0;
  let vale2 = false;
  let q = p;
  if (combo >= COMBO) {
    combo = 0;
    const tras = marco.reduce((s, h) => s + (h.doble ? 2 : 1), 0);
    if (p.fase === 'juego' && tras + 2 <= p.objetivo - 1) { vale2 = true; q = conEvento(q, i, 'combo'); }
  }
  q = conEquipo(q, i, {
    fase: 'bien', desde: p.ahora, marco, estrellas: e.estrellas + (estrella ? 1 : 0), combo, vale2, aciertos: e.aciertos + 1,
    tira: item.piezas.map((_, k) => e.mesa.find(x => x.buena === k)!.id), fijas: item.piezas.length,
    exito: p.fase === 'desempate' ? true : e.exito, sinHueco: p.fase !== 'desempate' && !cuenta,
  });
  q = conEvento(q, i, cuenta ? 'bien' : 'repasada');
  if (estrella) q = conEvento(q, i, 'estrella');
  if (q.fase === 'desempate') return cerrar(q, [i]);
  if (q.fase === 'juego' && huecosDe(q.equipos[i]) >= q.objetivo) {
    q = conEquipo(q, i, { completo: p.ahora });
    q = conEvento(q, i, 'completo');
    const otro = q.equipos[otroEquipo(i)];
    q = cerrar(q, !q.solo && huecosDe(otro) >= q.objetivo ? [0, 1] : [i]);
  }
  return q;
}

/** El fallo: lo de delante se queda fijo y lo demás vuelve a la mesa; en el 3.º, el modelado. */
function fallar(p: PartidaPuzle, i: IndiceEquipo): PartidaPuzle {
  const e = p.equipos[i];
  const v = e.veredicto!;
  const n = e.item!.piezas.length;
  const fallos = e.fallos + 1;
  const fijas = Math.min(v.k, n - 1, e.tira.length);
  const fallada: Fallada = { id: e.item!.id, gemela: v.gemela?.texto ?? null, k: v.k, regla: v.regla, ...(v.cuantas !== undefined ? { cuantas: v.cuantas } : {}) };
  const falladas = [...e.falladas.filter(x => x.id !== fallada.id), fallada];
  let q = conEquipo(p, i, { fallos, combo: 0, vale2: false, falladas, tira: e.tira.slice(0, fijas), fijas, ranuras: e.ranuras || fallos >= 2 });
  q = conEvento(q, i, 'fallo');
  if (p.fase === 'desempate' && fallos >= 3) return conEquipo(q, i, { fase: 'espera', desde: p.ahora, exito: false });
  if (fallos === 3) return conEvento(conEquipo(q, i, { fase: 'modelo', desde: p.ahora }), i, 'modelo');
  return conEquipo(q, i, { fase: 'fallo', desde: p.ahora });
}

function avanzarEquipo(p: PartidaPuzle, i: IndiceEquipo): PartidaPuzle {
  const e = p.equipos[i];
  if (!e.item) return p;
  const t = p.ahora - e.desde;
  const n = e.item.piezas.length;
  switch (e.fase) {
    case 'leer':
      if (t < duracionLeer(e.leido.length)) return p;
      return e.veredicto!.bien ? acertar({ ...p, ahora: e.desde + duracionLeer(e.leido.length) }, i) : fallar(p, i);
    case 'bien':
      if (t < duracionBien(n)) return p;
      if (p.fase === 'desempate' || p.fase === 'cierre') return conEquipo(p, i, { fase: 'espera', desde: p.ahora });
      return siguientePalabra(p, i);
    case 'fallo':
      return t >= bloqueoTras(p.tramo, e.fallos) ? conEquipo(p, i, { fase: 'montar', desde: e.desde + bloqueoTras(p.tramo, e.fallos) }) : p;
    case 'modelo':
      // Montada a la vista y desmontada: el equipo la vuelve a montar con las ranuras y la buena brillando
      return t >= duracionModelo(n) ? conEquipo(p, i, { fase: 'montar', desde: p.ahora, tira: [], fijas: 0, ranuras: true }) : p;
    default:
      return p;
  }
}

/** El desempate: una palabra a la vez para los dos, de la misma firma (un reparto nuevo en cada ronda). */
function rondaDeDesempate(p: PartidaPuzle, ronda: number): PartidaPuzle {
  const reparto = nuevoReparto(p.reparto.semilla, { vistos: p.reparto.recientes, recientes: p.reparto.maxRecientes });
  let q: PartidaPuzle = { ...p, fase: 'desempate', desempate: ronda, reparto };
  for (const i of [0, 1] as const) q = siguientePalabra(q, i, true);
  return q;
}

/** Cuándo termina de leer un equipo (o nunca, si no está leyendo). */
const finDeLectura = (e: EquipoPuzle): number => (e.fase === 'leer' ? e.desde + duracionLeer(e.leido.length) : Infinity);

function tick(p: PartidaPuzle, ahora: number): PartidaPuzle {
  if (p.fase === 'fin') return p;
  let q: PartidaPuzle = { ...p, ahora: Math.max(p.ahora, ahora) };
  if (q.fase === 'cierre') return q.ahora - q.cierreDesde >= CIERRE ? { ...q, fase: 'fin' } : q;
  // Dos lecturas que acaban en el mismo fotograma: primero la que acabó antes (gana el desempate quien pulsó antes); si
  // acaban a la vez y las dos aciertan en el desempate, ganan las dos
  const [a, b] = [finDeLectura(q.equipos[0]), finDeLectura(q.equipos[1])];
  if (q.fase === 'desempate' && a === b && a <= q.ahora && q.equipos.every(e => e.veredicto?.bien)) return cerrar(q, [0, 1]);
  const orden: IndiceEquipo[] = b < a ? [1, 0] : [0, 1];
  for (const i of orden) {
    if (q.solo && i === 1) continue;
    const antes = q.ahora;
    q = avanzarEquipo(q, i);
    q = { ...q, ahora: antes };
    if (q.fase === 'cierre') return q;
  }
  // Se acaba el tiempo (cuando nadie está a medio leer: lo comprobado antes del final cuenta): más huecos; si no, más ★;
  // si no, desempate
  if (sinTiempo(q) && !q.equipos.some(e => e.fase === 'leer')) {
    if (q.solo) return cerrar(q, [0]);
    const [h0, h1] = [huecosDe(q.equipos[0]), huecosDe(q.equipos[1])];
    if (h0 !== h1) return cerrar(q, [h0 > h1 ? 0 : 1]);
    const [x, y] = [q.equipos[0].estrellas, q.equipos[1].estrellas];
    if (x !== y) return cerrar(q, [x > y ? 0 : 1]);
    return rondaDeDesempate(q, 1);
  }
  if (q.fase === 'desempate' && q.equipos.every(e => e.fase === 'espera')) {
    if (q.desempate >= MAX_DESEMPATE) return cerrar(q, [0, 1]);
    return rondaDeDesempate(q, q.desempate + 1);
  }
  return q;
}

export function reducirPuzle(p: PartidaPuzle, a: AccionPuzle): PartidaPuzle {
  if (a.tipo === 'tick') return tick(p, a.ahora);
  const i = a.equipo;
  const e = p.equipos[i];
  switch (a.tipo) {
    case 'poner': {
      if (!puedeMontar(p, i) || !e.mesa[a.pieza]) return p;
      const ya = e.tira.indexOf(a.pieza);
      if (ya >= 0 && ya < e.fijas) return p;
      // Con ranuras, no caben más piezas que ranuras
      if (ya < 0 && e.ranuras && e.tira.length >= e.item!.piezas.length) return p;
      const sin = e.tira.filter(x => x !== a.pieza);
      const en = Math.max(e.fijas, Math.min(sin.length, a.en ?? sin.length));
      const tira = [...sin.slice(0, en), a.pieza, ...sin.slice(en)];
      if (ya === en) return p;
      return conEvento(conEquipo(p, i, { tira }), i, ya >= 0 ? 'mueve' : 'encaja', en);
    }
    case 'quitar': {
      if (!puedeMontar(p, i)) return p;
      const ya = e.tira.indexOf(a.pieza);
      if (ya < 0 || ya < e.fijas) return p;
      return conEvento(conEquipo(p, i, { tira: e.tira.filter(x => x !== a.pieza) }), i, 'quita');
    }
    case 'comprobar': {
      if (!puedeComprobar(p, i)) return p;
      const item = e.item!;
      const textos = e.tira.map(id => e.mesa[id].texto);
      const v = comprobar(item, textos, p.existe);
      return conEvento(conEquipo(p, i, { fase: 'leer', desde: p.ahora, veredicto: v, montado: textos, leido: textos.slice(0, aLeer(v, item.piezas.length)) }), i, 'comprobar');
    }
    case 'saltar': {
      // Del docente (la franja del centro), solo mientras se monta: saltarse el bloqueo o el modelado no vale, y la
      // palabra nueva empieza con la mesa bloqueada lo de un fallo
      if (p.fase !== 'juego' || sinTiempo(p) || (p.solo && i === 1) || !e.item || e.fase !== 'montar') return p;
      const q = siguientePalabra(conEquipo(p, i, { combo: 0, vale2: false }), i);
      const cambio: Partial<EquipoPuzle> = q.equipos[i].item ? { fase: 'fallo', desde: p.ahora } : {};
      return conEvento(conEquipo(q, i, cambio), i, 'salta');
    }
    default:
      return p;
  }
}

/* ── Para el final y la revancha ── */

/** Lo fallado de un equipo, lo último primero, sin repetir, con la gemela que se puso. */
export function falladasDe(p: PartidaPuzle, i: IndiceEquipo, max = 5): (Omit<Fallada, 'id'> & { item: PalabraPuzle })[] {
  const todos = new Map([...p.items, ...p.maestras].map(x => [x.id, x]));
  return [...p.equipos[i].falladas].reverse()
    .map(f => ({ item: todos.get(f.id)!, gemela: f.gemela, k: f.k, regla: f.regla, cuantas: f.cuantas }))
    .filter(x => !!x.item).slice(0, max);
}

export const dificilesDePartida = (p: PartidaPuzle): string[] => [...p.equipos[0].falladas, ...p.equipos[1].falladas].map(f => f.id);
export const dadosDePartida = (p: PartidaPuzle): string[] => [...p.equipos[0].dados, ...p.equipos[1].dados];


