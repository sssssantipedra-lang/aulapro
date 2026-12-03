/**
 * La partida de «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5): un reductor puro con semilla. El
 * tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, el tiempo de juego de `useBucle`), nunca de `Date.now()`.
 *
 * Cada ronda, cada equipo recibe su lote (una frase o, en 1.º y 2.º, un dibujo con una palabra) del mismo molde que el
 * del otro (la misma categoría) y nunca el mismo; si tiene error o no se decide por separado para cada equipo y al
 * azar, lote a lote (con un mínimo de dos de cada clase: nadie puede contar cuántos quedan). Desde 3.º, cada equipo
 * recibe al menos dos lotes buenos con una forma genuina. El equipo decide: toca el trozo malo y elige su ficha, o «Tot correcte», y apuesta 1, 2
 * o 3 bloques, que fija la respuesta (en 1.º y 2.º, «Sí» o «No» y «Llest!», sin apuesta). Cuando los dos han fijado o
 * se acaba el tiempo, se revela a la vez:
 *
 * - **Perfecte** (juicio bien y, si había error, trozo y ficha bien): +s bloques; con s = 3, se lleva el pozo.
 * - **Quasi** (vio que había error, pero no el trozo o la ficha): nada.
 * - **Fallo** («Tot correcte» con error, o corrigió una frase buena): −s bloques, que ruedan al pozo.
 * - Sin fijar: nada.
 *
 * Con la torre a cero se apuesta un «bloc de fusta» prestado que, si se pierde, no cuenta. La ronda final, «Lot
 * d'or», cuenta doble en los dos sentidos, y el pozo es de quien sea perfecto, apueste lo que apueste. Con empate,
 * hasta tres rondas de desempate. Cuando un equipo fija, al otro le quedan como mucho 15 s (10 en ESO): nadie espera
 * mucho. Responder siempre «error» o al azar sale a cuenta cero o negativa (la prueba lo simula).
 * «Toda la clase»: un solo equipo, que empieza en 0, contra «la torre de l'error», que crece con cada fallo.
 */
import { azarConSemilla, barajar, type Azar } from './azar';
import { esDeRevancha, itemsDe, nuevoReparto, siguienteItem, type Reparto } from './bancos';
import { otroEquipo, type IndiceEquipo } from './equipos';
import { esEso, type Tramo } from './tramos';
import { candidatsDe, type LotCaca } from './bancos/valenciano/caca';
import { variantsDe } from './cacaFitxes';

export type { IndiceEquipo } from './equipos';

/** Lo que tarda la cortinilla antes de revelar. */
export const CORTINA = 500;
/** Lo que se queda la revelación antes de pasar sola de ronda. */
export const REVELACIO = 7000;
/** Lo mínimo que se ve la revelación antes de poder pasar con «Següent». */
export const REVELACIO_MIN = 1500;
/** Cuánto espera como mucho el otro equipo cuando uno ha fijado. */
export const TOPE_PRIMARIA = 15000;
export const TOPE_ESO = 10000;
/** Bloques de partida. */
export const BLOCS_INICI = 10;
export const BLOCS_INICI_P12 = 6;
/** Rondas de desempate como mucho. */
export const MAX_DESEMPAT = 3;
/** Lo que se ve el cartel del «Lot d'or» o de un desempate: mientras, no se decide ni corre el tiempo. */
export const CARTELL = 2400;
/** Lotes buenos con una forma genuina que recibe cada equipo como mínimo (desde 3.º). */
export const MIN_GENUINS = 2;

export type Resultat = 'perfecte' | 'gairebe' | 'fallo' | 'nofix';
export type FaseCaca = 'decidir' | 'cortina' | 'revelat' | 'fi';
/** Lo que el equipo ha decidido: un trozo (su índice), «Tot correcte» o nada aún. En 1.º y 2.º, sí (`ok`) o no. */
export type Triat = number | 'ok' | 'no' | null;

export interface EquipCaca {
  torre: number;
  lot: LotCaca;
  /** Las tres fichas de cada trozo que se toca, ya barajadas. */
  fitxes: Readonly<Record<number, readonly string[]>>;
  triat: Triat;
  fitxa: string | null;
  aposta: number | null;
  fixat: boolean;
  /** Si la apuesta era el bloc de fusta prestado (torre a cero). */
  fusta: boolean;
  resultat: Resultat | null;
  /** Lo que ha cambiado la torre en la ronda (para el dibujo) y lo que se ha llevado del pozo. */
  canvi: number;
  dePou: number;
  /** El tiempo que le queda como mucho (cuando el otro ya ha fijado), en tiempo de juego. */
  fins: number | null;
  /** Los lotes que ha fallado (fallo o gairebé), con lo que puso. */
  fallats: { lot: LotCaca; triat: Triat; fitxa: string | null; resultat: Resultat }[];
  /** Para el lector de pantalla y los sonidos: lo último que ha pasado. */
  evento: { tipo: 'acierto' | 'casi' | 'fallo' | 'nofix' | 'pou' | 'fixat'; n: number } | null;
  perfectes: number;
}

export interface PartidaCaca {
  tramo: Tramo;
  foco: string;
  solo: boolean;
  /** Rondas normales (sin contar el «Lot d'or» ni el desempate). */
  rondes: number;
  /** La ronda en curso, desde 0. `rondes` es el «Lot d'or»; más allá, desempate. */
  ronda: number;
  /** Tiempo por ronda (ms); 0, sin límite. */
  limit: number;
  fase: FaseCaca;
  ahora: number;
  /** Cuándo empezó (o empieza, tras el cartel) la ronda, la cortinilla o la revelación. */
  des: number;
  equips: [EquipCaca, EquipCaca];
  pou: number;
  /** «Toda la clase»: la torre de l'error. */
  torreError: number;
  /** Si cada ronda de cada equipo tiene error (`true`) o no. */
  plans: [boolean[], boolean[]];
  reparto: Reparto;
  semilla: number;
  items: readonly LotCaca[];
  ganador: IndiceEquipo[] | null;
  /** Cuántas rondas se han revelado (para los efectos). */
  revelades: number;
}

export type AccionCaca =
  | { tipo: 'tick'; ahora: number }
  /** Tocar un trozo (su índice) o «Tot correcte» (`ok`). En 1.º y 2.º, `ok` es «Sí, es diu així» y `no`, «No». */
  | { tipo: 'triar'; equipo: IndiceEquipo; triat: number | 'ok' | 'no' }
  | { tipo: 'fitxa'; equipo: IndiceEquipo; fitxa: string }
  /** Apostar (fija la respuesta). En 1.º y 2.º, «Llest!» con `n` = 1. */
  | { tipo: 'apostar'; equipo: IndiceEquipo; n: number }
  | { tipo: 'seguent' };

export const esP12 = (t: Tramo): boolean => t === 'p12';
export const tope = (t: Tramo): number => (esEso(t) ? TOPE_ESO : TOPE_PRIMARIA);
/** Si la ronda es el «Lot d'or». */
export const esLotDor = (p: Pick<PartidaCaca, 'ronda' | 'rondes'>): boolean => p.ronda === p.rondes;
/** Si la ronda es de desempate. */
export const esDesempat = (p: Pick<PartidaCaca, 'ronda' | 'rondes'>): boolean => p.ronda > p.rondes;
/** La apuesta más alta que puede hacer un equipo (al menos 1: el bloc de fusta). */
export const apostaMaxima = (torre: number): number => Math.max(1, Math.min(3, torre));
/** Los índices de los equipos que juegan. */
const quiJuga = (p: Pick<PartidaCaca, 'solo'>): IndiceEquipo[] => (p.solo ? [0] : [0, 1]);

/* ── El reparto: lo que recibe cada equipo cada ronda ── */

/** Si el lote n.º k de un equipo tiene error: el plan barajado, y al azar más allá (Lot d'or, desempate). */
function ambError(plans: boolean[], k: number, az: Azar): boolean {
  return k < plans.length ? plans[k] : az() < 0.5;
}

/** Las tres fichas de cada trozo que se toca, barajadas. */
export function fitxesDe(lot: LotCaca, az: Azar): Record<number, string[]> {
  const out: Record<number, string[]> = {};
  if (esP12(lot.tramo)) return out;
  for (const i of candidatsDe(lot)) {
    const t = lot.trossos[i];
    const f = i === lot.error ? [lot.bona!, ...(lot.distractors ?? [])] : [...(t.variants ?? variantsDe(t.text))];
    out[i] = barajar(az, f.slice(0, 3));
  }
  return out;
}

function equipNou(torre: number, lot: LotCaca, fitxes: Record<number, string[]>, antic?: EquipCaca): EquipCaca {
  return {
    torre, lot, fitxes, triat: null, fitxa: null, aposta: null, fixat: false, fusta: false, resultat: null, canvi: 0, dePou: 0,
    fins: null, fallats: antic?.fallats ?? [], evento: antic?.evento ?? null, perfectes: antic?.perfectes ?? 0,
  };
}

/**
 * Si el plan del equipo es al azar lote a lote: cada lote, con error o sin él a cara o cruz, con al menos dos (o la
 * quinta parte) de cada clase. Si la tirada se sale, se vuelve a tirar con la misma semilla que sigue.
 */
function planAlAzar(rondes: number, az: Azar): boolean[] {
  const min = Math.min(Math.floor(rondes / 2), Math.max(2, Math.floor(rondes / 5)));
  for (let intent = 0; intent < 50; intent++) {
    const pla = Array.from({ length: rondes }, () => az() < 0.5);
    const n = pla.filter(Boolean).length;
    if (n >= min && rondes - n >= min) return pla;
  }
  const meitat = Math.floor(rondes / 2);
  return barajar(az, [...Array<boolean>(meitat).fill(true), ...Array<boolean>(rondes - meitat).fill(false)]);
}

const esGenui = (x: LotCaca): boolean => x.error === null && x.trossos.some(t => t.genui);

/** Los lotes de la ronda para los dos equipos (del mismo molde, nunca el mismo, sin repetir lo de cada equipo). */
function lotsDeRonda(p: Pick<PartidaCaca, 'reparto' | 'items' | 'plans' | 'solo' | 'semilla' | 'tramo'>, k: number, usats: [Set<string>, Set<string>]):
  { lots: [LotCaca, LotCaca]; reparto: Reparto; semilla: number } {
  const az = azarConSemilla(p.semilla);
  let reparto = p.reparto;
  const lots: LotCaca[] = [];
  for (const i of [0, 1] as const) {
    if (i === 1 && p.solo) { lots.push(lots[0]); break; }
    const error = ambError(p.plans[i], k, az.azar);
    const altre = lots[0]?.grup;
    // Los de su tipo (con error o sin), sin repetir lo que ya tuvo (ni la forma que se trabaja) ni lo del otro equipo
    const filtra = (conError: boolean) => p.items.filter(x => (x.error !== null) === conError && !usats[i].has(x.grup) && x.grup !== altre);
    let pool = filtra(error);
    if (pool.length === 0) pool = filtra(!error);
    if (pool.length === 0) pool = p.items.filter(x => (x.error !== null) === error);
    // Desde 3.º, al menos dos lotes buenos con una forma genuina: si ya no quedan más rondas buenas que las que faltan
    if (!error && !esP12(p.tramo) && k < p.plans[i].length) {
      const per = new Set(reparto.dados[i]);
      const tinc = p.items.filter(x => per.has(x.id) && esGenui(x)).length;
      const queden = p.plans[i].slice(k).filter(x => !x).length;
      const genuins = pool.filter(esGenui);
      if (tinc < MIN_GENUINS && queden <= MIN_GENUINS - tinc && genuins.length > 0) pool = genuins;
    }
    // En los números de la revancha, `siguienteItem` busca entre los difíciles: que estén en el pool si son del tipo
    if (esDeRevancha(reparto, reparto.dados[i].length)) {
      const dif = new Set(reparto.revancha);
      const extra = p.items.filter(x => dif.has(x.id) && (x.error !== null) === error && x.grup !== altre && !pool.includes(x));
      pool = [...pool, ...extra];
    }
    const r = siguienteItem(reparto, pool, i)!;
    reparto = r.reparto;
    lots.push(r.item);
    usats[i].add(r.item.grup);
  }
  return { lots: [lots[0], lots[1]], reparto, semilla: az.semilla() };
}

/** Una partida nueva. `rondes`: 6, 8 o 10 (sin el «Lot d'or»). `limit`: ms por ronda (0, sin límite). */
export function nuevaPartidaCaca(o: {
  tramo: Tramo; foco: string; banc: readonly LotCaca[]; semilla: number; rondes: number; limit: number; solo?: boolean;
  vistos?: readonly string[]; revancha?: readonly string[];
}): PartidaCaca {
  const items = itemsDe(o.banc, o.tramo, o.foco);
  const az = azarConSemilla(o.semilla);
  // Con error o sin él, lote a lote y por separado para cada equipo
  const plans: [boolean[], boolean[]] = [planAlAzar(o.rondes, az.azar), planAlAzar(o.rondes, az.azar)];
  const base = {
    tramo: o.tramo, reparto: nuevoReparto(az.semilla(), { vistos: o.vistos, revancha: o.revancha }), items, plans, solo: !!o.solo, semilla: az.semilla(),
  };
  const usats: [Set<string>, Set<string>] = [new Set(), new Set()];
  const r = lotsDeRonda(base, 0, usats);
  const az2 = azarConSemilla(r.semilla);
  const inici = o.solo ? 0 : esP12(o.tramo) ? BLOCS_INICI_P12 : BLOCS_INICI;
  return {
    tramo: o.tramo, foco: o.foco, solo: !!o.solo, rondes: o.rondes, ronda: 0, limit: o.limit, fase: 'decidir', ahora: 0, des: 0,
    equips: [equipNou(inici, r.lots[0], fitxesDe(r.lots[0], az2.azar)), equipNou(inici, r.lots[1], fitxesDe(r.lots[1], az2.azar))],
    pou: 0, torreError: 0, plans, reparto: r.reparto, semilla: az2.semilla(), items, ganador: null, revelades: 0,
  };
}

/* ── Las acciones de cada equipo ── */

const conEquip = (p: PartidaCaca, i: IndiceEquipo, e: EquipCaca): PartidaCaca =>
  ({ ...p, equips: i === 0 ? [e, p.equips[1]] : [p.equips[0], e] });

/** Si el equipo puede tocar aún (la ronda está abierta para él y no ha fijado). */
export function potDecidir(p: PartidaCaca, i: IndiceEquipo): boolean {
  if (p.fase !== 'decidir' || (p.solo && i === 1)) return false;
  const e = p.equips[i];
  return p.ahora >= p.des && !e.fixat && (e.fins === null || p.ahora < e.fins);
}

/** Si la apuesta (o «Llest!») está lista para pulsarse: hay un juicio y, si se tocó un trozo, una ficha. */
export function potApostar(p: PartidaCaca, i: IndiceEquipo): boolean {
  if (!potDecidir(p, i)) return false;
  const e = p.equips[i];
  if (esP12(p.tramo)) return e.triat === 'ok' || e.triat === 'no';
  return e.triat === 'ok' || (typeof e.triat === 'number' && e.fitxa !== null);
}

/** El final del tiempo de la ronda (o `null`, sin límite). */
export const limitDeRonda = (p: Pick<PartidaCaca, 'limit' | 'des'>): number | null => (p.limit > 0 ? p.des + p.limit : null);

/** Lo que le queda a un equipo (ms) o `null` si no tiene límite. */
export function queda(p: PartidaCaca, i: IndiceEquipo): number | null {
  if (p.fase !== 'decidir') return null;
  const lim = limitDeRonda(p);
  const fins = p.equips[i].fins;
  const t = lim === null ? fins : fins === null ? lim : Math.min(lim, fins);
  return t === null ? null : Math.max(0, t - Math.max(p.ahora, p.des));
}

function triar(p: PartidaCaca, i: IndiceEquipo, triat: number | 'ok' | 'no'): PartidaCaca {
  if (!potDecidir(p, i)) return p;
  const e = p.equips[i];
  if (esP12(p.tramo)) {
    if (triat !== 'ok' && triat !== 'no') return p;
  } else {
    if (triat === 'no') return p;
    if (typeof triat === 'number' && !candidatsDe(e.lot).includes(triat)) return p;
  }
  // Volver a tocar el mismo trozo lo deja como estaba (la ficha elegida se conserva)
  if (e.triat === triat) return p;
  return conEquip(p, i, { ...e, triat, fitxa: null });
}

function triarFitxa(p: PartidaCaca, i: IndiceEquipo, fitxa: string): PartidaCaca {
  if (!potDecidir(p, i)) return p;
  const e = p.equips[i];
  if (typeof e.triat !== 'number' || !(e.fitxes[e.triat] ?? []).includes(fitxa)) return p;
  return conEquip(p, i, { ...e, fitxa });
}

function apostar(p: PartidaCaca, i: IndiceEquipo, n: number): PartidaCaca {
  if (!potApostar(p, i)) return p;
  const e = p.equips[i];
  const p12 = esP12(p.tramo);
  if (!p12 && (n < 1 || n > apostaMaxima(e.torre))) return p;
  const fusta = !p12 && !p.solo && e.torre === 0;
  let q = conEquip(p, i, { ...e, aposta: p12 ? 1 : n, fixat: true, fusta, evento: { tipo: 'fixat', n: (e.evento?.n ?? 0) + 1 } });
  // Al otro le quedan como mucho 15 s (10 en ESO)
  const o = otroEquipo(i);
  if (!p.solo && !q.equips[o].fixat) {
    const fins = q.ahora + tope(p.tramo);
    const actual = q.equips[o].fins;
    q = conEquip(q, o, { ...q.equips[o], fins: actual === null ? fins : Math.min(actual, fins) });
  }
  return comprovarFi(q);
}

/** Si ya han fijado todos los que juegan, o se acabó el tiempo de todos, pasa a la cortinilla. */
function comprovarFi(p: PartidaCaca): PartidaCaca {
  if (p.fase !== 'decidir') return p;
  const acabat = quiJuga(p).every(i => p.equips[i].fixat || queda(p, i) === 0);
  return acabat ? { ...p, fase: 'cortina', des: p.ahora } : p;
}

/* ── La revelación ── */

/** El resultado de un equipo con su lote y lo que puso. */
export function resultatDe(e: Pick<EquipCaca, 'lot' | 'triat' | 'fitxa' | 'fixat'>): Resultat {
  if (!e.fixat) return 'nofix';
  const l = e.lot;
  const hiHaError = l.error !== null;
  if (esP12(l.tramo)) return (e.triat === 'no') === hiHaError ? 'perfecte' : 'fallo';
  if (e.triat === 'ok') return hiHaError ? 'fallo' : 'perfecte';
  if (!hiHaError) return 'fallo';
  return e.triat === l.error && e.fitxa === l.bona ? 'perfecte' : 'gairebe';
}

function revelar(p: PartidaCaca): PartidaCaca {
  const lotDor = esLotDor(p);
  const factor = lotDor ? 2 : 1;
  const p12 = esP12(p.tramo);
  let pou = p.pou;
  let torreError = p.torreError;
  const equips = p.equips.map((e, k) => {
    if (p.solo && k === 1) return e;
    const resultat = resultatDe(e);
    const s = e.aposta ?? 0;
    let canvi = 0;
    if (resultat === 'perfecte') canvi = p12 ? factor : s * factor;
    else if (resultat === 'fallo') {
      if (p12) {
        if (p.solo) torreError += factor;
      } else if (p.solo) {
        canvi = -Math.min(e.torre, s * factor);
        torreError += s * factor;
      } else if (!e.fusta) {
        canvi = -Math.min(e.torre, s * factor);
        pou += -canvi;
      }
    }
    const fallats = resultat === 'fallo' || resultat === 'gairebe'
      ? [...e.fallats.filter(f => f.lot.id !== e.lot.id), { lot: e.lot, triat: e.triat, fitxa: e.fitxa, resultat }] : e.fallats;
    const tipo = resultat === 'perfecte' ? 'acierto' : resultat === 'gairebe' ? 'casi' : resultat;
    return {
      ...e, resultat, canvi, dePou: 0, torre: e.torre + canvi, fallats, perfectes: e.perfectes + (resultat === 'perfecte' ? 1 : 0),
      evento: { tipo, n: (e.evento?.n ?? 0) + 1 },
    } as EquipCaca;
  }) as [EquipCaca, EquipCaca];
  // El pozo: con s = 3 (o en el «Lot d'or», con cualquier apuesta), para quien sea perfecto; dos, a medias
  if (!p12 && !p.solo && pou > 0) {
    const guanyen = ([0, 1] as const).filter(i => equips[i].resultat === 'perfecte' && (lotDor || equips[i].aposta === 3));
    if (guanyen.length > 0) {
      const part = Math.floor(pou / guanyen.length);
      for (const i of guanyen) {
        equips[i] = { ...equips[i], torre: equips[i].torre + part, dePou: part, evento: { tipo: 'pou', n: (equips[i].evento?.n ?? 0) + 1 } };
      }
      pou -= part * guanyen.length;
    }
  }
  return { ...p, equips, pou, torreError, fase: 'revelat', des: p.ahora, revelades: p.revelades + 1 };
}

/** Después de revelar: la ronda siguiente, el «Lot d'or», el desempate o el final. */
function seguent(p: PartidaCaca): PartidaCaca {
  if (p.fase !== 'revelat') return p;
  const k = p.ronda + 1;
  const [a, b] = [p.equips[0].torre, p.equips[1].torre];
  if (k > p.rondes) {
    // Acabado el «Lot d'or» (o un desempate): gana quien tenga la torre más alta; si no, desempate (tres como mucho)
    if (p.solo) return { ...p, fase: 'fi', ganador: [0] };
    if (a !== b) return { ...p, fase: 'fi', ganador: [a > b ? 0 : 1] };
    if (k > p.rondes + MAX_DESEMPAT) return { ...p, fase: 'fi', ganador: [0, 1] };
  }
  const usats: [Set<string>, Set<string>] = [new Set(p.reparto.dados[0].map(id => grupDeId(p, id))), new Set(p.reparto.dados[1].map(id => grupDeId(p, id)))];
  const r = lotsDeRonda(p, k, usats);
  const az = azarConSemilla(r.semilla);
  const e0 = equipNou(p.equips[0].torre, r.lots[0], fitxesDe(r.lots[0], az.azar), p.equips[0]);
  const e1 = equipNou(p.equips[1].torre, r.lots[1], fitxesDe(r.lots[1], az.azar), p.equips[1]);
  // El «Lot d'or» y los desempates empiezan con su cartel: el tiempo de la ronda corre al quitarlo
  const des = p.ahora + (k >= p.rondes ? CARTELL : 0);
  return { ...p, ronda: k, equips: [e0, e1], reparto: r.reparto, semilla: az.semilla(), fase: 'decidir', des };
}

const grupDeId = (p: PartidaCaca, id: string): string => p.items.find(x => x.id === id)?.grup ?? id;

export function reducirCaca(p: PartidaCaca, a: AccionCaca): PartidaCaca {
  switch (a.tipo) {
    case 'tick': {
      const q = { ...p, ahora: Math.max(p.ahora, a.ahora) };
      if (q.fase === 'decidir') return comprovarFi(q);
      if (q.fase === 'cortina' && q.ahora >= q.des + CORTINA) return revelar(q);
      if (q.fase === 'revelat' && q.ahora >= q.des + REVELACIO) return seguent(q);
      return q.ahora === p.ahora ? p : q;
    }
    case 'triar': return triar(p, a.equipo, a.triat);
    case 'fitxa': return triarFitxa(p, a.equipo, a.fitxa);
    case 'apostar': return apostar(p, a.equipo, a.n);
    case 'seguent': return p.fase === 'revelat' && p.ahora >= p.des + REVELACIO_MIN ? seguent(p) : p;
  }
}

/* ── Lo de después ── */

/** Lo fallado de la partida (los dos equipos), para «Revancha con las difíciles». */
export const dificilesDePartida = (p: PartidaCaca): string[] => [...p.equips[0].fallats, ...(p.solo ? [] : p.equips[1].fallats)].map(f => f.lot.id);

/** Lo que han recibido los dos equipos (para los vistos del dispositivo). */
export const vistosDePartida = (p: PartidaCaca): string[] => [...p.reparto.dados[0], ...p.reparto.dados[1]];

/** El nombre de la ronda: el número, «Lot d'or» o desempate. */
export function nomRonda(p: Pick<PartidaCaca, 'ronda' | 'rondes'>): { tipo: 'normal' | 'or' | 'desempat'; n: number } {
  if (p.ronda < p.rondes) return { tipo: 'normal', n: p.ronda + 1 };
  if (p.ronda === p.rondes) return { tipo: 'or', n: 0 };
  return { tipo: 'desempat', n: p.ronda - p.rondes };
}
