/**
 * «Efecto dominó» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 10), el segundo juego de Ciencias: la partida como
 * reductor puro con semilla. Cada paso de un proceso natural o de una época es una ficha de dominó: el equipo las pone
 * en pie en orden y empuja. Si el orden es el bueno, cae la cadena entera; si no, la cadena se para justo en el eslabón
 * roto y las fichas de detrás no se delatan. Lo que se aprende es la mecánica: una cadena de causas cae porque cada
 * ficha está antes que la siguiente.
 *
 * - **Una cadena por ronda** para cada equipo, de la misma familia (misma longitud, intrusas y dificultad) y distinta
 *   (rojo, la rana; azul, el gusano de seda), o la misma con «Mismo proceso para los dos». La última es la **Gran
 *   cadena**: la más larga del tramo, la arena un 30 % más rápida y las estrellas dobles. Ninguna cadena se repite en
 *   la partida (`planificar`, `maxCadenas`).
 * - **El reloj de arena** de cada equipo baja mientras coloca (no mientras cae la cadena); cada empujón fallido le quita
 *   un 8 %. Vacío, el personaje da el **empujón final** solo: cae lo que esté bien y la cadena acaba. Cuando un equipo
 *   completa su cadena limpia (`acabaLimpia`), al otro le quedan 15 s como mucho (apartado 2.3; 30 s en Primaria); si
 *   la completó a fuerza de empujones, el otro conserva su arena: colocar a lo loco no gana a pensar.
 * - **El empujón**: cae una ficha cada 450 ms (650 en 1.º y 2.º). En la primera mal puesta, la cadena se para: esa
 *   ficha vuelve a la bandeja (o, si era una intrusa, sale tachada con su porqué) y el equipo espera 1,2 s. El siguiente
 *   empujón sigue desde la última ficha caída. Primer fallo en un sitio: la pista causal; segundo: la ficha buena se
 *   mueve (en 1.º y 2.º, desde el primero) y, en Historia, las fichas enseñan su siglo.
 * - **Estrellas** de cada cadena: completa al primer empujón, 3; al segundo, 2; después, 1. Sin completar: 1 si cayó la
 *   mitad o más. «¡Primero!», +1 a quien la completa antes y limpia. La ficha dorada (escondida en la misma posición
 *   para los dos), +1 si cae sin que la cadena se haya parado antes en ella ni delante (`doradaVale`). Nadie quita nada
 *   al otro.
 * - Entre cadenas, el repaso de las dos cadenas completas; al final, el recuento y, con empate, hasta 2 cadenas de
 *   desempate con el mismo proceso para los dos (la pantalla tapa la mesa de quien acaba hasta que acabe el otro).
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla, barajar, type Azar } from './azar';
import type { IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';
import type { CadenaJuego } from './bancos/ciencias/cadenasTipos';

export type { IndiceEquipo } from './equipos';

/** Lo que tarda en caer cada ficha (ms). */
export const CAIDA: Readonly<Record<Tramo, number>> = { p12: 650, p34: 450, p56: 450, e12: 450, e34: 450 };
/** La ficha mal puesta se tambalea y se queda en pie. */
export const TAMBALEO = 900;
/** Lo que suena la campana al final de una cadena completa. */
export const CAMPANA = 700;
/** Lo que espera el equipo tras un fallo. */
export const ESPERA_FALLO = 1200;
/** El reloj de arena de cada tramo (ms). */
export const ARENA: Readonly<Record<Tramo, number>> = { p12: 75_000, p34: 75_000, p56: 90_000, e12: 90_000, e34: 100_000 };
/** La Gran cadena: la arena, un 30 % más rápida. */
export const RAPIDEZ_GRAN = 1.3;
/** «Toda la clase»: la arena, un 50 % más lenta. */
export const LENTITUD_CLASE = 1.5;
/** Lo que quita cada empujón fallido. */
export const CASTIGO = 0.08;
/**
 * Lo que le queda como mucho a un equipo cuando el otro ha completado su cadena limpia (`acabaLimpia`): 15 s, lo que
 * dice el apartado 2.3; en Primaria, 30 s, porque en 3 o 4 fichas un orden al azar acierta alguna vez y no puede dejar
 * sin tiempo a quien piensa. Mientras, quien ha acabado lee su cadena con todas sus frases (es repaso).
 */
export const TOPE_ESPERA: Readonly<Record<Tramo, number>> = { p12: 30_000, p34: 30_000, p56: 30_000, e12: 15_000, e34: 15_000 };
/** El cartel de cada cadena. */
export const INTRO = 2200;
export const INTRO_GRAN = 3400;
/** Desde que acaban los dos hasta el repaso: que se vea la última ficha y suene la campana. */
export const CIERRE = 1500;
export const MAX_DESEMPATES = 2;
/** Las cadenas por partida que se pueden elegir; la de partida es 4. */
export const CADENAS_POR_PARTIDA = [3, 4, 6] as const;

export type EstadoMesa = 'colocando' | 'cayendo' | 'hecha' | 'agotada';

/**
 * Un empujón en marcha: caen las fichas `desde`..`hasta − 1`; si `para`, esa ficha se tambalea y la cadena se para.
 * `final`: el empujón que da solo el personaje cuando se acaba la arena (cuenta lo que caiga bien y la cadena acaba).
 */
export interface Cascada { inicio: number; desde: number; hasta: number; para: number | null; intrusa: boolean; fin: number; paso: number; final: boolean }

/** La pista tras un fallo: el hueco, el nivel (1, la frase; 2, además la ficha buena se mueve) y, si fue, la intrusa. */
export interface Pista { hueco: number; nivel: 1 | 2; intrusa: number | null; n: number }

export type TipoEventoDomino = 'coloca' | 'quita' | 'empuja' | 'final' | 'roto' | 'intrusa' | 'completa' | 'agotada' | 'tope';

/** Lo último que le ha pasado a un equipo, para la pantalla (sonidos, sellos, el personaje). */
export interface EventoDomino { n: number; tipo: TipoEventoDomino; en: number; hueco?: number; uid?: number; primero?: boolean }

export interface ResultadoCadena {
  cadena: string;
  completa: boolean;
  empujones: number;
  caidas: number;
  /** 3, 2, 1 o 0 (sin la dorada ni «¡Primero!»). */
  base: number;
  dorada: boolean;
  primero: boolean;
  gran: boolean;
  /** Lo que suma: (base + dorada + primero), doble en la Gran cadena. */
  estrellas: number;
}

/** Un fallo para el «Repaso»: el hueco donde se paró la cadena y, si fue una intrusa, cuál. */
export interface Fallada { cadena: string; hueco: number; intrusa: number | null }

/**
 * La mesa de un equipo en una cadena. Las fichas son números: el paso k es la ficha k; la intrusa j, la ficha N + j.
 * Un hueco k está bien si tiene la ficha k.
 */
export interface MesaDomino {
  cadena: CadenaJuego;
  huecos: (number | null)[];
  bandeja: number[];
  /** Las intrusas que ya salieron tachadas. */
  fuera: number[];
  /** Los huecos fijos del principio (1 en los ciclos). */
  fijas: number;
  /** Las fichas caídas (siempre las primeras). */
  caidas: number;
  empujones: number;
  arena: number;
  arenaTotal: number;
  estado: EstadoMesa;
  cascada: Cascada | null;
  bloqueadoHasta: number;
  /** Los fallos en cada hueco. */
  fallosEn: number[];
  pista: Pista | null;
  /** En Historia, tras dos fallos en un sitio, las fichas enseñan su siglo. */
  siglos: boolean;
  primero: boolean;
  terminoEn: number | null;
  /** Ya se le ha puesto el tope de 15 s porque el otro acabó. */
  tope: boolean;
}

export interface EquipoDomino {
  mesa: MesaDomino;
  total: number;
  resultados: ResultadoCadena[];
  falladas: Fallada[];
  evento: EventoDomino | null;
}

/** Una cadena de la partida: la familia, la cadena de cada equipo, si es la Gran cadena o un desempate y la dorada. */
export interface RondaDomino { familia: string; cadenas: [string, string]; gran: boolean; desempate: boolean; dorada: number }

export type FaseDomino = 'intro' | 'jugando' | 'cierre' | 'repaso' | 'recuento' | 'fin';

export interface PartidaDomino {
  tramo: Tramo;
  /** «Toda la clase»: juega solo el equipo 0, contra el récord del dispositivo. */
  solo: boolean;
  /** «Mismo proceso para los dos». */
  mismo: boolean;
  semilla: number;
  ahora: number;
  fase: FaseDomino;
  finFase: number;
  /** Las cadenas que se pueden jugar (del tramo y el tema, en la lengua de las tarjetas). */
  pool: readonly CadenaJuego[];
  plan: RondaDomino[];
  /** La cadena que se juega (índice de `plan`). */
  ronda: number;
  /** Las cadenas de la partida sin contar los desempates. */
  nCadenas: number;
  equipos: [EquipoDomino, EquipoDomino];
  /** Alguien ha completado ya la cadena de esta ronda (para «¡Primero!»). */
  completada: boolean;
  ganador: IndiceEquipo[] | null;
}

export type AccionDomino =
  | { tipo: 'tick'; ahora: number }
  /** Pone una ficha (de la bandeja o de otro hueco) en un hueco; si estaba ocupado, se intercambian. */
  | { tipo: 'colocar'; equipo: IndiceEquipo; ficha: number; hueco: number }
  /** Pone una ficha en el primer hueco libre (tecla S o ↓; doble toque). */
  | { tipo: 'colocarPrimero'; equipo: IndiceEquipo; ficha: number }
  /** Devuelve una ficha de un hueco a la bandeja. */
  | { tipo: 'quitar'; equipo: IndiceEquipo; ficha: number }
  /** Quita la última ficha puesta en la mesa (tecla Q u O). */
  | { tipo: 'quitarUltima'; equipo: IndiceEquipo }
  | { tipo: 'empujar'; equipo: IndiceEquipo }
  /** Del repaso a la cadena siguiente (o al recuento). */
  | { tipo: 'seguir' }
  /** El docente termina la cadena. */
  | { tipo: 'terminarCadena' }
  /** Del recuento al final. */
  | { tipo: 'fin' };

/* ── Consultas ── */

export const largo = (m: MesaDomino): number => m.cadena.pasos.length;
export const esIntrusa = (m: MesaDomino, ficha: number): boolean => ficha >= largo(m);
export const rondaActual = (p: PartidaDomino): RondaDomino => p.plan[p.ronda];
export const esGran = (p: PartidaDomino): boolean => !!p.plan[p.ronda]?.gran;
/** Un hueco que se puede tocar: ni fijo ni caído. */
export const movible = (m: MesaDomino, hueco: number): boolean => hueco >= m.fijas && hueco >= m.caidas && hueco < largo(m);
/** Dónde está una ficha: el hueco, la bandeja (-1) o fuera (null). */
export function huecoDe(m: MesaDomino, ficha: number): number | -1 | null {
  const k = m.huecos.indexOf(ficha);
  if (k >= 0) return k;
  return m.bandeja.includes(ficha) ? -1 : null;
}
export const llena = (m: MesaDomino): boolean => m.huecos.every(x => x !== null);
export const acabada = (m: MesaDomino): boolean => m.estado === 'hecha' || m.estado === 'agotada';
/** Si el equipo puede tocar su mesa ahora (no está cayendo, ni esperando tras un fallo, ni acabado). */
export const puedeTocar = (p: PartidaDomino, i: IndiceEquipo): boolean =>
  p.fase === 'jugando' && p.equipos[i].mesa.estado === 'colocando' && p.ahora >= p.equipos[i].mesa.bloqueadoHasta && (!p.solo || i === 0);
/** Si puede empujar: puede tocar y no hay huecos libres. */
export const puedeEmpujar = (p: PartidaDomino, i: IndiceEquipo): boolean => puedeTocar(p, i) && llena(p.equipos[i].mesa);
/** Los equipos que juegan. */
export const jugadores = (p: PartidaDomino): IndiceEquipo[] => (p.solo ? [0] : [0, 1]);

/** Las fichas que ya han caído en este instante, contando las de la cascada en marcha. */
export function caidasAhora(m: MesaDomino, ahora: number): number {
  const c = m.cascada;
  if (!c) return m.caidas;
  return Math.min(c.hasta, c.desde + Math.max(0, Math.floor((ahora - c.inicio) / c.paso) + 1));
}
/** Si la ficha mal puesta se está tambaleando (la cascada llegó a ella). */
export function tambaleando(m: MesaDomino, ahora: number): boolean {
  const c = m.cascada;
  return !!c && c.para !== null && ahora >= c.inicio + (c.hasta - c.desde) * c.paso;
}

/** El texto de una ficha (paso o intrusa). */
export const textoFicha = (c: CadenaJuego, f: number): string => (f < c.pasos.length ? c.pasos[f].texto : c.intrusas[f - c.pasos.length]?.texto ?? '');

/**
 * La pista de un fallo, en la lengua de la cadena: la intrusa con su porqué o la pista causal del paso que falta (en
 * el primer hueco, la de `inicio` o, sin ella, la genérica que da quien llama, ya traducida).
 */
export function textoPista(c: CadenaJuego, hueco: number, intrusa: number | null, generica: string): string {
  if (intrusa !== null) {
    const x = c.intrusas[intrusa];
    return x ? `${x.texto}: ${x.porque}` : '';
  }
  if (hueco === 0) return c.inicio ?? generica;
  return c.pistas[hueco - 1] ?? '';
}

/** El siglo de una fecha, en números romanos («XV», «III a. C.»). */
export function siglo(fecha: number, lengua: 'es' | 'va' = 'es'): string {
  const n = Math.ceil(Math.abs(fecha) / 100);
  const romanos: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = '', x = n;
  for (const [v, s] of romanos) while (x >= v) { r += s; x -= v; }
  return fecha < 0 ? `${r} ${lengua === 'va' ? 'aC' : 'a. C.'}` : r;
}
/** Una fecha como se escribe («1492», «218 a. C.», «218 aC»). */
export const fechaEnTexto = (fecha: number, lengua: 'es' | 'va' = 'es'): string =>
  (fecha < 0 ? `${-fecha} ${lengua === 'va' ? 'aC' : 'a. C.'}` : String(fecha));

/* ── Las estrellas ── */

/**
 * La ficha dorada vale si cae sin que la cadena se haya parado antes en ella ni en ningún hueco anterior: así es una
 * sorpresa para quien ordena bien, no un regalo para quien acaba la cadena a fuerza de empujones.
 */
export const doradaVale = (m: Pick<MesaDomino, 'fallosEn'>, caidas: number, dorada: number): boolean =>
  caidas > dorada && m.fallosEn.slice(0, dorada + 1).every(x => x === 0);

/** Las estrellas de una mesa al acabar su cadena. */
export function puntuar(m: MesaDomino, dorada: number, gran: boolean): ResultadoCadena {
  const n = largo(m);
  const completa = m.estado === 'hecha' || m.caidas >= n;
  const base = completa ? (m.empujones <= 1 ? 3 : m.empujones === 2 ? 2 : 1) : (m.caidas * 2 >= n ? 1 : 0);
  const doradaCaida = doradaVale(m, m.caidas, dorada);
  const suma = base + (doradaCaida ? 1 : 0) + (m.primero ? 1 : 0);
  return {
    cadena: m.cadena.id, completa, empujones: m.empujones, caidas: m.caidas, base, dorada: doradaCaida, primero: m.primero,
    gran, estrellas: suma * (gran ? 2 : 1),
  };
}

/* ── El plan de la partida ── */

interface Familia { f: string; cs: CadenaJuego[]; largo: number }

function familiasDe(pool: readonly CadenaJuego[]): Familia[] {
  const m = new Map<string, CadenaJuego[]>();
  for (const c of pool) m.set(c.familia, [...(m.get(c.familia) ?? []), c]);
  return [...m].map(([f, cs]) => ({ f, cs, largo: cs[0].pasos.length }));
}

export interface OpcionesPlan {
  /** Las cadenas vistas hace poco en el dispositivo: se evitan si se puede. */
  vistos?: readonly string[];
  /** Las cadenas difíciles de la partida anterior («Revancha con las difíciles»). */
  revancha?: readonly string[];
  mismo?: boolean;
}

/** La posición de la ficha dorada: una al azar, ni la primera ni un hueco fijo. */
const doradaPara = (c: CadenaJuego, azar: Azar): number => 1 + Math.floor(azar() * (c.pasos.length - 1));

function elegirRonda(fam: Familia, azar: Azar, o: { vistos: Set<string>; dif: Set<string>; prefDif: boolean; mismo: boolean; gran: boolean; desempate: boolean }): RondaDomino {
  const nota = (c: CadenaJuego) => (o.prefDif && o.dif.has(c.id) ? 4 : 0) + (o.vistos.has(c.id) ? 0 : 2) + azar();
  const orden = [...fam.cs].sort((a, b) => nota(b) - nota(a));
  const a = orden[0];
  const b = o.mismo || orden.length < 2 ? a : orden[1];
  const cadenas: [string, string] = azar() < 0.5 ? [a.id, b.id] : [b.id, a.id];
  return { familia: fam.f, cadenas, gran: o.gran, desempate: o.desempate, dorada: doradaPara(a, azar) };
}

/** Las familias de la Gran cadena (las más largas) y las de las demás (las más cortas; en 1.º y 2.º, todas). */
function repartoFamilias(pool: readonly CadenaJuego[], tramo: Tramo): { granF: Familia[]; normF: Familia[] } {
  const fams = familiasDe(pool);
  if (fams.length === 0) return { granF: [], normF: [] };
  const maxL = Math.max(...fams.map(x => x.largo));
  const cortas = fams.filter(x => x.largo < maxL);
  return { granF: fams.filter(x => x.largo === maxL), normF: tramo === 'p12' || cortas.length === 0 ? fams : cortas };
}

/** Las cadenas que caben en una ronda de una familia: dos distintas o, con «Mismo proceso», una. */
const porRonda = (mismo: boolean): number => (mismo ? 1 : 2);

/**
 * Cuántas cadenas puede tener una partida sin repetir ninguna (la Gran cadena, de las familias más largas, y las
 * demás, de las otras). Es lo que decide qué «Cadenas por partida» se ofrecen en cada tramo y tema.
 */
export function maxCadenas(pool: readonly CadenaJuego[], tramo: Tramo, mismo = false): number {
  const { granF, normF } = repartoFamilias(pool, tramo);
  const k = porRonda(mismo);
  const rondas = (fs: readonly Familia[]) => fs.reduce((n, f) => n + Math.floor(f.cs.length / k), 0);
  if (granF.length === 0) return 0;
  // En 1.º y 2.º (o con todas de la misma longitud) las familias son las mismas para todas las rondas
  if (normF.some(f => granF.includes(f))) return rondas(normF);
  return rondas(normF) + (rondas(granF) > 0 ? 1 : 0);
}

/**
 * Las `n` cadenas de una partida, con la Gran cadena al final (de las familias más largas del tramo; las demás, de las
 * más cortas, salvo en 1.º y 2.º, donde valen todas). **Ninguna cadena se repite en la partida**: entre cadenas se
 * enseña la solución, y una cadena repetida se resolvería de memoria. Si no hay bastantes (los ajustes solo ofrecen lo
 * que cabe, `maxCadenas`), la partida es más corta. Se prefieren las familias aún no jugadas; en la revancha, las
 * familias de las difíciles van primero y una de cada tres después.
 */
export function planificar(pool: readonly CadenaJuego[], n: number, tramo: Tramo, azar: Azar, o: OpcionesPlan = {}): RondaDomino[] {
  const { granF, normF } = repartoFamilias(pool, tramo);
  if (granF.length === 0) return [];
  const k = porRonda(!!o.mismo);
  const usadas = new Set<string>(), familiasUsadas = new Set<string>();
  const vistos = new Set(o.vistos ?? []), dif = new Set(o.revancha ?? []);
  const libres = (x: Familia): Familia => ({ ...x, cs: x.cs.filter(c => !usadas.has(c.id)) });
  // La Gran cadena se elige primero, para que las demás no se lleven su familia
  const nGran = Math.min(1, n);
  const elegir = (cands: readonly Familia[], gran: boolean, prefDif: boolean): RondaDomino | null => {
    const vivas = cands.map(libres).filter(x => x.cs.length >= k);
    if (vivas.length === 0) return null;
    const nota = (x: Familia) => (familiasUsadas.has(x.f) ? 0 : 100) + (prefDif && x.cs.some(c => dif.has(c.id)) ? 50 : 0) + (x.cs.some(c => !vistos.has(c.id)) ? 10 : 0) + azar();
    const fam = [...vivas].sort((a, b) => nota(b) - nota(a))[0];
    const ronda = elegirRonda(fam, azar, { vistos, dif, prefDif, mismo: !!o.mismo, gran, desempate: false });
    familiasUsadas.add(fam.f);
    for (const id of ronda.cadenas) usadas.add(id);
    return ronda;
  };
  const gran = nGran > 0 ? elegir(granF, true, dif.size > 0) : null;
  const plan: RondaDomino[] = [];
  for (let j = 0; j < n - nGran; j++) {
    const ronda = elegir(normF, false, dif.size > 0 && j % 3 === 0);
    if (!ronda) break;
    plan.push(ronda);
  }
  if (gran) plan.push(gran);
  return plan;
}

/**
 * Una cadena de desempate, con el mismo proceso para los dos: una que aún no haya salido en la partida (de una familia
 * aún no jugada, si queda). Si ya han salido todas, la que salió hace más tiempo.
 */
function rondaDeDesempate(p: PartidaDomino, azar: Azar): RondaDomino {
  const { normF, granF } = repartoFamilias(p.pool, p.tramo);
  const salidas = p.plan.flatMap(r => r.cadenas);
  const familias = new Set(p.plan.map(r => r.familia));
  const todas = [...new Map([...normF, ...granF].map(f => [f.f, f])).values()];
  const nota = (c: CadenaJuego, f: Familia) => (salidas.includes(c.id) ? -1000 + salidas.indexOf(c.id) : 0) + (familias.has(f.f) ? 0 : 100) + (normF.includes(f) ? 10 : 0) + azar();
  let mejor: { c: CadenaJuego; f: Familia } | null = null, mejorNota = -Infinity;
  for (const f of todas) for (const c of f.cs) { const x = nota(c, f); if (x > mejorNota) { mejorNota = x; mejor = { c, f }; } }
  const { c, f } = mejor!;
  return { familia: f.f, cadenas: [c.id, c.id], gran: false, desempate: true, dorada: doradaPara(c, azar) };
}

export const cadenaDe = (p: Pick<PartidaDomino, 'pool'>, id: string): CadenaJuego => {
  const c = p.pool.find(x => x.id === id);
  if (!c) throw new Error(`La partida no tiene la cadena «${id}»`);
  return c;
};

/* ── La mesa de una cadena ── */

/** Una bandeja barajada que no deje los pasos ya en su orden (sería regalar la cadena). */
function bandejaPara(c: CadenaJuego, fijas: number, azar: Azar): number[] {
  const n = c.pasos.length;
  const fichas = [...Array.from({ length: n - fijas }, (_, k) => k + fijas), ...c.intrusas.map((_, j) => n + j)];
  let b = barajar(azar, fichas);
  const enOrden = (x: number[]) => x.filter(f => f < n).every((f, k, a) => k === 0 || a[k - 1] < f);
  for (let k = 0; k < 12 && fichas.filter(f => f < n).length > 1 && enOrden(b); k++) b = barajar(azar, fichas);
  if (enOrden(b) && n - fijas > 1) b = [...b].reverse();
  return b;
}

export function mesaNueva(c: CadenaJuego, arenaTotal: number, azar: Azar): MesaDomino {
  const n = c.pasos.length;
  const fijas = c.ciclo ? 1 : 0;
  const huecos: (number | null)[] = Array.from({ length: n }, (_, k) => (k < fijas ? k : null));
  return {
    cadena: c, huecos, bandeja: bandejaPara(c, fijas, azar), fuera: [], fijas, caidas: 0, empujones: 0,
    arena: arenaTotal, arenaTotal, estado: 'colocando', cascada: null, bloqueadoHasta: 0, fallosEn: Array(n).fill(0),
    pista: null, siglos: false, primero: false, terminoEn: null, tope: false,
  };
}

/** La arena de una cadena: la del tramo, más rápida en la Gran cadena y más lenta con toda la clase. */
export const arenaDe = (tramo: Tramo, gran: boolean, solo: boolean): number =>
  Math.round(ARENA[tramo] * (solo ? LENTITUD_CLASE : 1) / (gran ? RAPIDEZ_GRAN : 1));

/* ── La partida ── */

export interface OpcionesDomino {
  pool: readonly CadenaJuego[];
  tramo: Tramo;
  /** Cuántas cadenas (3, 4 o 6). */
  cadenas?: number;
  semilla: number;
  solo?: boolean;
  mismo?: boolean;
  vistos?: readonly string[];
  revancha?: readonly string[];
}

const equipoVacio = (mesa: MesaDomino): EquipoDomino => ({ mesa, total: 0, resultados: [], falladas: [], evento: null });

export function nuevaPartidaDomino(o: OpcionesDomino): PartidaDomino {
  const { azar, semilla } = azarConSemilla(o.semilla);
  const n = o.cadenas ?? 4;
  const plan = planificar(o.pool, n, o.tramo, azar, { vistos: o.vistos, revancha: o.revancha, mismo: o.mismo });
  if (plan.length === 0) throw new Error('No hay cadenas para este tramo');
  const p: PartidaDomino = {
    tramo: o.tramo, solo: !!o.solo, mismo: !!o.mismo, semilla: semilla(), ahora: 0, fase: 'jugando', finFase: 0,
    pool: o.pool, plan, ronda: 0, nCadenas: n, equipos: [equipoVacio(mesaNueva(o.pool[0], 1, azar)), equipoVacio(mesaNueva(o.pool[0], 1, azar))],
    completada: false, ganador: null,
  };
  // La primera cadena empieza ya (la cuenta atrás hace de cartel); las siguientes, con su cartel
  return empezarRonda(p, 0, false);
}

function empezarRonda(p: PartidaDomino, ronda: number, conCartel: boolean): PartidaDomino {
  const { azar, semilla } = azarConSemilla(p.semilla);
  const r = p.plan[ronda];
  const arena = arenaDe(p.tramo, r.gran, p.solo);
  const equipos = ([0, 1] as const).map(i => ({ ...p.equipos[i], mesa: mesaNueva(cadenaDe(p, r.cadenas[i]), arena, azar), evento: p.equipos[i].evento })) as [EquipoDomino, EquipoDomino];
  return {
    ...p, semilla: semilla(), ronda, equipos, completada: false,
    fase: conCartel ? 'intro' : 'jugando', finFase: conCartel ? p.ahora + (r.gran ? INTRO_GRAN : INTRO) : 0,
  };
}

const conEvento = (e: EquipoDomino, ev: Omit<EventoDomino, 'n'>): EquipoDomino => ({ ...e, evento: { n: (e.evento?.n ?? 0) + 1, ...ev } });

function conEquipo(p: PartidaDomino, i: IndiceEquipo, e: EquipoDomino): PartidaDomino {
  const equipos: [EquipoDomino, EquipoDomino] = i === 0 ? [e, p.equipos[1]] : [p.equipos[0], e];
  return { ...p, equipos };
}

/* ── Colocar fichas ── */

function colocar(m: MesaDomino, ficha: number, hueco: number): MesaDomino | null {
  if (!movible(m, hueco)) return null;
  const desde = huecoDe(m, ficha);
  if (desde === null || desde === hueco) return null;
  if (desde >= 0 && !movible(m, desde)) return null;
  const ocupante = m.huecos[hueco];
  const huecos = [...m.huecos];
  huecos[hueco] = ficha;
  let bandeja = m.bandeja;
  if (desde >= 0) huecos[desde] = ocupante;
  else {
    // De la bandeja: el que estaba en el hueco ocupa su sitio en la bandeja
    const k = m.bandeja.indexOf(ficha);
    bandeja = ocupante === null ? m.bandeja.filter(x => x !== ficha) : m.bandeja.map((x, j) => (j === k ? ocupante : x));
  }
  return { ...m, huecos, bandeja };
}

function quitar(m: MesaDomino, ficha: number): MesaDomino | null {
  const k = m.huecos.indexOf(ficha);
  if (k < 0 || !movible(m, k)) return null;
  const huecos = [...m.huecos];
  huecos[k] = null;
  return { ...m, huecos, bandeja: [...m.bandeja, ficha] };
}

/* ── El empujón ── */

/** Hasta dónde caería la cadena si se empujara ahora (la primera ficha que no está en su sitio, o el final). */
function hastaDonde(m: MesaDomino): number {
  const n = largo(m);
  let j = m.caidas;
  while (j < n && m.huecos[j] === j) j++;
  return j;
}

function empujar(m: MesaDomino, ahora: number, paso: number, final = false): MesaDomino {
  const n = largo(m);
  const desde = m.caidas;
  const j = hastaDonde(m);
  const para = j < n ? j : null;
  // En el empujón final la mesa puede tener huecos libres: la cadena se para en el primero
  const intrusa = para !== null && (m.huecos[para] ?? 0) >= n;
  const fin = ahora + (j - desde) * paso + (para === null ? CAMPANA : TAMBALEO);
  return { ...m, empujones: m.empujones + 1, estado: 'cayendo', cascada: { inicio: ahora, desde, hasta: j, para, intrusa, fin, paso, final }, pista: null };
}

/** Lo que pasa al acabar de caer: la cadena completa o la ficha que se tambalea vuelve (o sale, si era intrusa). */
function resolver(e: EquipoDomino, ahora: number, tramo: Tramo, siglosSi: boolean): EquipoDomino {
  const m = e.mesa;
  const c = m.cascada;
  if (!c) return e;
  const base: MesaDomino = { ...m, caidas: c.hasta, cascada: null };
  if (c.para === null) {
    const mesa: MesaDomino = { ...base, estado: 'hecha', terminoEn: ahora };
    return conEvento({ ...e, mesa }, { tipo: 'completa', en: ahora });
  }
  const k = c.para;
  const ficha = m.huecos[k];
  if (c.final) {
    // El empujón final: cuenta lo que ha caído bien y la cadena acaba (la ficha mal puesta va al «Repaso»)
    const mesa: MesaDomino = { ...base, estado: 'agotada', arena: 0, terminoEn: ahora };
    const falladas = ficha === null ? e.falladas : [...e.falladas, { cadena: m.cadena.id, hueco: k, intrusa: c.intrusa ? ficha - largo(m) : null }];
    return conEvento({ ...e, mesa, falladas }, { tipo: 'agotada', en: ahora, hueco: k });
  }
  if (ficha === null) return { ...e, mesa: { ...base, estado: 'colocando' } };
  const huecos = [...m.huecos];
  huecos[k] = null;
  const fallosEn = m.fallosEn.map((x, j) => (j === k ? x + 1 : x));
  const arena = Math.max(0, m.arena - CASTIGO * m.arenaTotal);
  const nivel: 1 | 2 = fallosEn[k] >= 2 || tramo === 'p12' ? 2 : 1;
  const intrusa = c.intrusa ? ficha - largo(m) : null;
  const mesa: MesaDomino = {
    ...base, huecos,
    bandeja: c.intrusa ? m.bandeja : [...m.bandeja, ficha],
    fuera: c.intrusa ? [...m.fuera, ficha] : m.fuera,
    fallosEn, arena,
    pista: { hueco: k, nivel, intrusa, n: (m.pista?.n ?? 0) + 1 },
    siglos: m.siglos || (siglosSi && fallosEn[k] >= 2),
    bloqueadoHasta: ahora + ESPERA_FALLO,
    estado: arena > 0 ? 'colocando' : 'agotada',
    terminoEn: arena > 0 ? null : ahora,
  };
  const falladas = [...e.falladas, { cadena: m.cadena.id, hueco: k, intrusa }];
  return conEvento({ ...e, mesa, falladas }, { tipo: c.intrusa ? 'intrusa' : 'roto', en: ahora, hueco: k, uid: ficha });
}

/** Si la cadena tiene fechas (Historia): tras dos fallos en un sitio, las fichas enseñan su siglo. */
const conFechas = (c: CadenaJuego): boolean => c.pasos.some(x => x.fecha !== undefined);

/* ── El tiempo ── */

function tick(p0: PartidaDomino, ahora: number): PartidaDomino {
  const dt = Math.max(0, ahora - p0.ahora);
  let p: PartidaDomino = { ...p0, ahora };
  if (p.fase === 'intro') return ahora >= p.finFase ? { ...p, fase: 'jugando' } : p;
  if (p.fase === 'cierre') return ahora >= p.finFase ? cerrarRonda(p) : p;
  if (p.fase !== 'jugando') return p;

  for (const i of jugadores(p)) {
    let e = p.equipos[i];
    const m = e.mesa;
    if (m.estado === 'colocando') {
      const arena = m.arena - dt;
      if (arena <= 0) {
        // Se acabó la arena: el personaje empuja solo y cuenta lo que caiga bien (pensar no se castiga)
        const seco = { ...m, arena: 0 };
        e = hastaDonde(seco) > seco.caidas
          ? conEvento({ ...e, mesa: empujar(seco, ahora, CAIDA[p.tramo], true) }, { tipo: 'final', en: ahora })
          : conEvento({ ...e, mesa: { ...seco, estado: 'agotada', terminoEn: ahora } }, { tipo: 'agotada', en: ahora });
      } else if (arena !== m.arena) e = { ...e, mesa: { ...m, arena } };
    } else if (m.estado === 'cayendo' && m.cascada && ahora >= m.cascada.fin) {
      const final = m.cascada.final;
      e = resolver(e, ahora, p.tramo, conFechas(m.cadena));
      if (e.mesa.estado === 'hecha' && !p.solo && !p.completada && !final) {
        // «¡Primero!»: a quien la completa antes, solo si la completa limpia, en uno o dos empujones (en 1.º y 2.º, donde
        // la ficha buena se mueve desde el primer fallo, en uno): empujar a lo loco no compensa. Con el empujón final
        // (sin arena) no se gana
        const primero = acabaLimpia(e.mesa);
        e = { ...e, mesa: { ...e.mesa, primero }, evento: e.evento ? { ...e.evento, primero } : e.evento };
        p = { ...p, completada: true };
      } else if (e.mesa.estado === 'hecha') p = { ...p, completada: true };
    }
    if (e !== p.equipos[i]) p = conEquipo(p, i, e);
  }

  // Cuando un equipo completa su cadena limpia (en uno o dos empujones), al otro le quedan 15 s como mucho (nadie
  // espera más). Si la completó a fuerza de empujones o se quedó sin arena, el otro conserva la suya: colocar a lo loco
  // no puede dejar sin tiempo a quien piensa
  if (!p.solo) {
    for (const i of [0, 1] as const) {
      const otro = p.equipos[i === 0 ? 1 : 0].mesa, m = p.equipos[i].mesa;
      if (acabaLimpia(otro) && !acabada(m) && !m.tope) {
        const tope = TOPE_ESPERA[p.tramo];
        const recorta = m.arena > tope;
        const e = { ...p.equipos[i], mesa: { ...m, tope: true, arena: Math.min(m.arena, tope) } };
        p = conEquipo(p, i, recorta ? conEvento(e, { tipo: 'tope', en: ahora }) : e);
      }
    }
  }

  if (jugadores(p).every(i => acabada(p.equipos[i].mesa))) return { ...p, fase: 'cierre', finFase: ahora + CIERRE };
  return p;
}

/** Si una mesa ha completado su cadena en uno o dos empujones (lo que pone el tope al otro equipo). */
export const acabaLimpia = (m: MesaDomino): boolean => m.estado === 'hecha' && m.empujones <= (m.cadena.tramo === 'p12' ? 1 : 2);

/** Al acabar las dos cadenas: las estrellas de cada equipo y al repaso. */
function cerrarRonda(p: PartidaDomino): PartidaDomino {
  const r = rondaActual(p);
  const equipos = ([0, 1] as const).map(i => {
    const e = p.equipos[i];
    if (p.solo && i === 1) return e;
    const res = puntuar(e.mesa, r.dorada, r.gran);
    return { ...e, total: e.total + res.estrellas, resultados: [...e.resultados, res] };
  }) as [EquipoDomino, EquipoDomino];
  return { ...p, equipos, fase: 'repaso' };
}

/** Termina las cadenas en marcha: lo que estaba cayendo cae, y lo que no está completo se queda sin arena. */
function terminarCadena(p: PartidaDomino): PartidaDomino {
  if (p.fase === 'intro') p = { ...p, fase: 'jugando' };
  if (p.fase !== 'jugando') return p;
  let q = p;
  for (const i of jugadores(p)) {
    let e = q.equipos[i];
    if (e.mesa.estado === 'cayendo') e = resolver(e, q.ahora, q.tramo, conFechas(e.mesa.cadena));
    if (!acabada(e.mesa)) e = { ...e, mesa: { ...e.mesa, estado: 'agotada', arena: 0, terminoEn: q.ahora } };
    q = conEquipo(q, i, e);
  }
  return cerrarRonda(q);
}

export const ganadorDe = (p: PartidaDomino): IndiceEquipo[] => {
  if (p.solo) return [0];
  const [a, b] = [p.equipos[0].total, p.equipos[1].total];
  return a === b ? [0, 1] : a > b ? [0] : [1];
};

function seguir(p: PartidaDomino): PartidaDomino {
  if (p.fase !== 'repaso') return p;
  if (p.ronda + 1 < p.plan.length) return empezarRonda(p, p.ronda + 1, true);
  const desempates = p.plan.filter(r => r.desempate).length;
  if (!p.solo && p.equipos[0].total === p.equipos[1].total && desempates < MAX_DESEMPATES) {
    const { azar, semilla } = azarConSemilla(p.semilla);
    const r = rondaDeDesempate(p, azar);
    return empezarRonda({ ...p, semilla: semilla(), plan: [...p.plan, r] }, p.plan.length, true);
  }
  return p.solo ? { ...p, fase: 'fin', ganador: [0] } : { ...p, fase: 'recuento' };
}

/* ── El reductor ── */

export function reducirDomino(p: PartidaDomino, a: AccionDomino): PartidaDomino {
  switch (a.tipo) {
    case 'tick': return tick(p, a.ahora);
    case 'seguir': return seguir(p);
    case 'terminarCadena': return terminarCadena(p);
    case 'fin': return p.fase === 'recuento' ? { ...p, fase: 'fin', ganador: ganadorDe(p) } : p;
    default: break;
  }
  const i = a.equipo;
  if (!puedeTocar(p, i)) return p;
  const e = p.equipos[i];
  const m = e.mesa;
  if (a.tipo === 'empujar') {
    if (!llena(m)) return p;
    return conEquipo(p, i, conEvento({ ...e, mesa: empujar(m, p.ahora, CAIDA[p.tramo]) }, { tipo: 'empuja', en: p.ahora }));
  }
  let nueva: MesaDomino | null = null;
  let tipo: TipoEventoDomino = 'coloca';
  let ficha = -1;
  if (a.tipo === 'colocar') { nueva = colocar(m, a.ficha, a.hueco); ficha = a.ficha; }
  else if (a.tipo === 'colocarPrimero') {
    const libre = m.huecos.findIndex((x, k) => x === null && movible(m, k));
    if (libre >= 0) nueva = colocar(m, a.ficha, libre);
    ficha = a.ficha;
  } else if (a.tipo === 'quitar') { nueva = quitar(m, a.ficha); tipo = 'quita'; ficha = a.ficha; }
  else if (a.tipo === 'quitarUltima') {
    for (let k = m.huecos.length - 1; k >= 0 && !nueva; k--) {
      const f = m.huecos[k];
      if (f !== null && movible(m, k)) { nueva = quitar(m, f); ficha = f; }
    }
    tipo = 'quita';
  }
  if (!nueva) return p;
  return conEquipo(p, i, conEvento({ ...e, mesa: nueva }, { tipo, en: p.ahora, uid: ficha, hueco: nueva.huecos.indexOf(ficha) }));
}

/* ── Lo que queda de la partida ── */

/** Las cadenas difíciles de la partida (las que se fallaron o no se completaron), para la revancha. */
export function dificilesDePartida(p: PartidaDomino): string[] {
  const ids = new Set<string>();
  for (const i of jugadores(p)) {
    for (const f of p.equipos[i].falladas) ids.add(f.cadena);
    for (const r of p.equipos[i].resultados) if (!r.completa) ids.add(r.cadena);
  }
  return [...ids];
}

/** Las cadenas que han salido (para no repetirlas en las partidas siguientes del dispositivo). */
export const cadenasDePartida = (p: PartidaDomino): string[] => [...new Set(p.plan.slice(0, p.ronda + 1).flatMap(r => r.cadenas))];

/** Lo fallado de un equipo para el «Repaso» (sin repetir, los últimos primero), hasta `max`. */
export function falladasDe(p: PartidaDomino, i: IndiceEquipo, max = 5): Fallada[] {
  const vistos = new Set<string>();
  const out: Fallada[] = [];
  for (const f of [...p.equipos[i].falladas].reverse()) {
    const k = `${f.cadena}|${f.hueco}|${f.intrusa ?? ''}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    out.push(f);
    if (out.length >= max) break;
  }
  return out;
}
