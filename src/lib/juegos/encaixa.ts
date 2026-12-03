/**
 * La partida de «Encaixa!» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6): un reductor puro con semilla que recibe el
 * tiempo de juego de `useBucle` (`{ tipo: 'tick', ahora }`), sin `Date.now()` ni `Math.random()`.
 *
 * - **La cinta compartida** es una fila de bandejas que avanzan (`avance`, en bandejas): la bandeja n.º i entra cuando
 *   `avance` llega a i y sale cuando llega a i + `safates`. Cada bandeja que entra trae una pieza: primero las que
 *   vuelven (soltadas fuera de un hueco cuando su bandeja ya ha salido, o del cajón a los 20 s), después la que toca
 *   por el **suministro**: la pieza buena de cada encargo abierto de los dos equipos pasa al menos una vez por vuelta,
 *   y las demás son, casi siempre, piezas buenas de otro encargo o sus trampas (todo lo que pasa sirve a alguien).
 *   Acelera un 10 % cada minuto, hasta 1,4 veces. Con «cinta parada», las bandejas no se mueven y se rellenan.
 *   Con los pronombres, una bandeja vacía de la primera mitad se rellena si hay pocas piezas libres (`recarregaPronoms`).
 * - **Cualquiera coge cualquier pieza** (`coger`; si dos dedos la tocan a la vez, se la queda el primero: eso lo hace
 *   `useArrastre`, y aquí una pieza cogida no se puede volver a coger). Soltarla fuera de un hueco la devuelve
 *   (`soltar`); en un hueco (`colocar`), encaja o rebota; en el cajón (`guardar`), se la guarda el equipo 20 s.
 * - **Acierto**: el encargo se cierra en una caja que va al camión (1,2 s) y entra otro. **Fallo**: la pieza vuelve a
 *   la cinta y el taller queda bloqueado **mientras el encargo enseña el porqué** (en valenciano, `explica`): 2 s
 *   (2,6 s en 1.º y 2.º), un cuarto de segundo más con cada fallo seguido, hasta medio segundo más (revisión del
 *   1-12-2026: con un bloqueo más corto que el porqué, soltar piezas al azar ganaba a pensar). Al segundo fallo en
 *   el mismo encargo, la pieza buena se marca en la cinta (lo pinta la pantalla).
 * - **Nadie frena al otro** (apartado 2.3): la pantalla dice de qué lado ha cogido el dedo la pieza (`des`). Una pieza
 *   mala que un dedo del otro lado suelta en un encargo no le cuenta como fallo a ese equipo: rebota y el encargo
 *   enseña el porqué, sin bloqueo, sin error y sin repaso. Una buena encaja igual (no frena a nadie). Al cajón de un
 *   equipo solo van piezas cogidas desde su lado.
 * - **La mitad buena** de un encargo de dos pronombres («Sí, ho he dit» por «li ho he dit») tampoco es un fallo: la
 *   frase es correcta, aunque no diga todo. Vuelve con «Bé, però incomplet» y sin bloqueo (`incompleta`).
 * - **Pieza dorada** (desde 3.º, cada 40 s): un encargo dorado a la vez en los dos talleres, con la misma pieza buena
 *   y frases distintas; por la cinta pasa una sola pieza dorada (dos veces como mucho) y la caja vale 2.
 * - **Encàrrec exprés**: el equipo que va 3 cajas por detrás recibe un encargo que vale 2, con su pieza en los 4 s
 *   siguientes. Nadie quita nada al otro.
 * - **Final**: gana quien llega a la meta o lleva más cajas al acabar el tiempo (empate: el primero que cierre otra).
 * Nada del alumnado: lo fallado se guarda solo para el repaso y la revancha.
 */
import { azarConSemilla, barajar } from './azar';
import { nuevoReparto, siguienteItem, type Reparto } from './bancos';
import { explica, incompleta, pesFirma, type EncarrecEncaixa } from './bancos/valenciano';
import type { IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';

export type { IndiceEquipo } from './equipos';

/* ── Los tiempos ── */

/** Una vuelta de la cinta en cada tramo (lo que tarda una pieza en cruzarla), con la velocidad normal. */
/** En 5.º, 6.º y ESO (los pronombres, tanda 3), un segundo más que en la especificación (10 y 9 s): cada encargo tiene
 * dos frases que leer (la de partida y la respuesta). */
export const VUELTA: Record<Tramo, number> = { p12: 14000, p34: 12000, p56: 11000, e12: 10000, e34: 10000 };
export type VelocitatCinta = 'lenta' | 'normal' | 'rapida' | 'parada';
/** Lo que se multiplica la vuelta con cada velocidad. */
export const VELOCITATS: Record<VelocitatCinta, number> = { lenta: 1.4, normal: 1, rapida: 0.8, parada: 1 };
export const ACCEL_PER_MINUT = 0.1;
export const ACCEL_MAX = 1.4;
/** Lo que el encargo enseña el porqué tras un fallo (en 1.º y 2.º, un poco más): el taller queda bloqueado lo mismo. */
export const MOTIU = 2000;
export const MOTIU_P12 = 2600;
/** Con los pronombres (5.º, 6.º y ESO) el porqué es más largo (el verbo, la forma y el ejemplo): se ve 2,8 s. */
export const MOTIU_PRONOMS = 2800;
/** El bloqueo tras un fallo, sin fallos seguidos (el del porqué de 3.º y 4.º). */
export const BLOQUEIG = MOTIU;
/** Lo que se alarga el bloqueo con cada fallo más del mismo equipo en los últimos 20 s, y lo más que se alarga. */
export const BLOQUEIG_PAS = 750;
export const BLOQUEIG_MAX_EXTRA = 2250;
/** El aviso de que ahí solo va la pieza dorada (sin fallo). */
export const AVIS_DAURADA = 1500;
export const FINESTRA_FALLOS = 20000;
/** Lo que tarda la caja en llegar al camión, y el encargo nuevo en aparecer. */
export const LLIURAMENT = 1200;
export const NOU_ENCARREC = 1500;
export const CADA_DAURADA = 40000;
export const DURA_DAURADA = 22000;
/** El primer encargo dorado. */
export const PRIMERA_DAURADA = 30000;
/** Lo que una pieza se queda en el cajón. */
export const TORNA_CAJO = 20000;
/** Lo más que se puede tener una pieza en la mano: después vuelve a la cinta (nadie la acapara). */
export const MAX_COGIDA = 8000;
export const GARANTIA_EXPRES = 4000;
export const ENTRE_EXPRES = 30000;
export const DIFERENCIA_EXPRES = 3;
/** Lo que dura la carrera de los camiones al final. */
export const FINAL_CAMIONS = 2600;
/** Con la cinta parada: cada cuánto se rellena una bandeja vacía. */
export const RECARREGA_PARADA = 700;
/** «Toda la clase»: la meta y el tiempo. */
export const META_SOLO = 8;
export const LIMIT_SOLO = 240000;

/* ── El estado ── */

export type LlocPeca =
  | { tipo: 'cinta'; safata: number }
  | { tipo: 'cajo'; equip: IndiceEquipo; fins: number }
  | { tipo: 'cua' };

export interface Peca {
  uid: number;
  /** Las veces que se ha soltado sola por tenerla demasiado en la mano: el dedo que la tenía ya no la mueve. */
  solta?: number;
  forma: string;
  daurada?: boolean;
  lloc: LlocPeca;
  /** Desde cuándo está en una mano (`null`: en ningún dedo). */
  cogida: number | null;
  /** Las veces que ha cruzado la cinta entera (la dorada pasa dos como mucho). */
  passades: number;
}

export interface Encarrec {
  uid: number;
  /** Su sitio en el taller: el encargo nuevo ocupa el del que se ha cerrado (las tarjetas no se mueven mientras se apunta). */
  pos: number;
  item: EncarrecEncaixa;
  valor: 1 | 2;
  daurat?: boolean;
  /** Encàrrec exprés: su pieza llega antes de `garantia`. */
  expres?: boolean;
  garantia?: number;
  fallos: number;
  desde: number;
  /** Cerrado: cuándo y con qué pieza. */
  fet?: { en: number; forma: string };
  /** El último porqué de un fallo, hasta `fins`; `info`: no es un fallo, solo que ahí va la pieza dorada o que la pieza
   * era buena pero falta el otro pronombre (`incompleta`). */
  motiu?: { text: string; forma: string; fins: number; n: number; info?: 'daurada' | 'incompleta' };
  /** El dorado que se ha llevado el otro equipo (o se ha acabado). */
  perdut?: number;
}

export type TipusEvento = 'acierto' | 'fallo' | 'rebot' | 'incompleta' | 'bloqueado' | 'noDaurada' | 'perdida' | 'guardar' | 'expres' | 'daurada';

export interface EventoEncaixa {
  n: number;
  tipo: TipusEvento;
  encarrec?: number;
  forma?: string;
  puntos?: number;
  texto?: string;
  /** El acierto era de los que suelen fallarse. */
  trampa?: boolean;
}

export interface EquipEncaixa {
  encarrecs: Encarrec[];
  daurat: Encarrec | null;
  caixes: number;
  /** Bloqueado hasta (tiempo de juego), desde `bloqueigDes`. */
  bloquejat: number;
  bloqueigDes: number;
  /** Cuándo fueron los fallos de los últimos `FINESTRA_FALLOS` ms: muchos seguidos alargan el bloqueo. */
  recents: number[];
  /** Lo fallado (id del encargo y la pieza puesta), sin repetir encargo. */
  fallats: { id: string; forma: string }[];
  encerts: number;
  errors: number;
  evento: EventoEncaixa | null;
  ultimExpres: number;
}

export type FaseEncaixa = 'jugant' | 'mortSubita' | 'final' | 'fi';
export type MetaEncaixa = { tipo: 'caixes'; n: number } | { tipo: 'temps'; ms: number };

export interface PartidaEncaixa {
  tramo: Tramo;
  foco: string;
  items: readonly EncarrecEncaixa[];
  meta: MetaEncaixa;
  velocitat: VelocitatCinta;
  /** La vuelta en ms con la velocidad elegida, sin acelerar, con todas las bandejas del tramo (6 u 8). */
  vuelta: number;
  /** Lo que tarda en entrar cada bandeja: la vuelta entre las bandejas del tramo. Con menos bandejas (un móvil), las
   * piezas cruzan antes, pero entran igual de seguidas. */
  msSafata: number;
  /** Cuántas bandejas se ven a la vez (6 u 8; menos en una pantalla pequeña). */
  safates: number;
  /** Cuántos encargos tiene a la vista cada taller. */
  maxEnc: number;
  cajo: boolean;
  daurades: boolean;
  solo: boolean;
  semilla: number;
  reparto: Reparto;
  ahora: number;
  avance: number;
  ultimaSafata: number;
  peces: Peca[];
  uid: number;
  n: number;
  /** Cuándo entró por última vez cada forma (en bandejas). */
  darrera: Record<string, number>;
  ultimes: string[];
  equips: [EquipEncaixa, EquipEncaixa];
  proximaDaurada: number;
  dauradaFins: number | null;
  ultimaRecarrega: number;
  fase: FaseEncaixa;
  finalDes: number | null;
  /** Cuándo empezó la muerte súbita (el cartel). */
  mortDes: number | null;
  ganador: IndiceEquipo[] | null;
  /** «Toda la clase»: cuándo se llegó a la meta. */
  temps: number | null;
}

export type AccionEncaixa =
  | { tipo: 'tick'; ahora: number }
  | { tipo: 'coger'; uid: number }
  | { tipo: 'soltar'; uid: number }
  /** `des`: el equipo del lado desde el que se cogió la pieza (sin él, el del taller: el teclado, las pruebas). */
  | { tipo: 'colocar'; uid: number; equipo: IndiceEquipo; encarrec: number; des?: IndiceEquipo }
  | { tipo: 'guardar'; uid: number; equipo: IndiceEquipo; des?: IndiceEquipo }
  | { tipo: 'disposicio'; safates: number; maxEnc: number };

/* ── Ayudas de lectura ── */

export const equipBuit = (): EquipEncaixa => ({
  encarrecs: [], daurat: null, caixes: 0, bloquejat: 0, bloqueigDes: 0, recents: [], fallats: [], encerts: 0, errors: 0, evento: null, ultimExpres: -Infinity,
});

/** Si una bandeja está en la cinta. */
export const safataVisible = (p: PartidaEncaixa, s: number): boolean => p.avance - s >= 0 && p.avance - s < p.safates;

/** Dónde va una pieza de la cinta, de 0 (entra) a 1 (sale). Con `saltar` (reducir movimiento), a saltos de bandeja. */
export function posicioCinta(p: PartidaEncaixa, peca: Peca, saltar = false): number | null {
  if (peca.lloc.tipo !== 'cinta') return null;
  const u = p.avance - peca.lloc.safata;
  if (u < 0 || u >= p.safates) return null;
  return (saltar ? Math.floor(u) + 0.5 : u) / p.safates;
}

/** Si una pieza se puede coger: está en la cinta (en una bandeja a la vista) o en un cajón, y nadie la tiene. */
export function pecaDisponible(p: PartidaEncaixa, uid: number): boolean {
  if (p.fase !== 'jugant' && p.fase !== 'mortSubita') return false;
  const x = p.peces.find(y => y.uid === uid);
  if (!x || x.cogida !== null) return false;
  if (x.lloc.tipo === 'cinta') return safataVisible(p, x.lloc.safata);
  return x.lloc.tipo === 'cajo';
}

/** Los encargos abiertos de un equipo (los normales y el dorado). */
export function obertsDe(e: EquipEncaixa): Encarrec[] {
  const x = e.encarrecs.filter(c => !c.fet);
  if (e.daurat && !e.daurat.fet && e.daurat.perdut === undefined) x.push(e.daurat);
  return x;
}

/** Lo que se ha fallado de un equipo: el encargo (bien escrito) y la pieza que se puso, hasta cinco, los últimos. */
export function falladesDe(p: PartidaEncaixa, i: IndiceEquipo): { item: EncarrecEncaixa; forma: string }[] {
  const out: { item: EncarrecEncaixa; forma: string }[] = [];
  for (const f of [...p.equips[i].fallats].reverse()) {
    const item = p.items.find(x => x.id === f.id);
    if (item && !out.some(o => o.item.id === item.id)) out.push({ item, forma: f.forma });
    if (out.length >= 5) break;
  }
  return out;
}

/** Lo fallado por los dos equipos, para «Revancha con las difíciles». */
export const dificilesDePartida = (p: PartidaEncaixa): string[] => [...new Set([...p.equips[0].fallats, ...p.equips[1].fallats].map(f => f.id))];

/** Lo que queda de tiempo (meta por tiempo o «Toda la clase»); `null` sin límite. */
export function restante(p: PartidaEncaixa): number | null {
  if (p.solo) return Math.max(0, LIMIT_SOLO - p.ahora);
  if (p.meta.tipo === 'temps') return Math.max(0, p.meta.ms - p.ahora);
  return null;
}

/** El porqué de un fallo en cada tramo. */
export const motiuDe = (tramo: Tramo): number => (tramo === 'p12' ? MOTIU_P12 : tramo === 'p34' ? MOTIU : MOTIU_PRONOMS);
/** El bloqueo tras un fallo, si es el n.º `seguits` de los últimos 20 s (1, el único): el porqué y, con cada fallo
 * más, un poco más. Quien piensa casi nunca pasa del primero; quien suelta piezas al azar, sí. */
export const bloqueigDe = (tramo: Tramo, seguits: number): number => motiuDe(tramo) + Math.min(BLOQUEIG_MAX_EXTRA, BLOQUEIG_PAS * Math.max(0, seguits - 1));

/** Si el encargo enseña ahora su porqué (o el aviso de la dorada). */
export const motiuVisible = (c: Encarrec, ahora: number): boolean => !!c.motiu && ahora < c.motiu.fins;

/** La velocidad de la cinta ahora (acelera un 10 % cada minuto, hasta 1,4 veces). */
export const acceleracio = (ahora: number): number => Math.min(ACCEL_MAX, 1 + ACCEL_PER_MINUT * Math.max(0, ahora) / 60000);

/* ── Crear la partida ── */

export interface OpcionsEncaixa {
  tramo: Tramo;
  foco: string;
  items: readonly EncarrecEncaixa[];
  semilla: number;
  meta: MetaEncaixa;
  velocitat: VelocitatCinta;
  safates: number;
  maxEnc: number;
  cajo: boolean;
  solo?: boolean;
  /** Los recientes de partidas anteriores (no se repiten si se puede) y los de la revancha. */
  vistos?: readonly string[];
  revancha?: readonly string[];
}

export function nuevaPartidaEncaixa(o: OpcionsEncaixa): PartidaEncaixa {
  const solo = !!o.solo;
  const p0: PartidaEncaixa = {
    tramo: o.tramo, foco: o.foco, items: o.items,
    meta: solo ? { tipo: 'caixes', n: META_SOLO } : o.meta,
    velocitat: o.velocitat, vuelta: VUELTA[o.tramo] * VELOCITATS[o.velocitat],
    msSafata: (VUELTA[o.tramo] * VELOCITATS[o.velocitat]) / (o.tramo === 'p12' ? 6 : 8),
    safates: Math.max(3, o.safates), maxEnc: o.maxEnc, cajo: o.cajo && o.tramo !== 'p12' && !solo,
    daurades: o.tramo !== 'p12' && !solo && o.items.some(x => x.daurable), solo,
    semilla: o.semilla >>> 0, reparto: nuevoReparto(o.semilla ^ 0x5bd1e995, { vistos: o.vistos, revancha: o.revancha }),
    ahora: 0, avance: Math.max(3, o.safates) - 0.5, ultimaSafata: -1, peces: [], uid: 1, n: 1, darrera: {}, ultimes: [],
    equips: [equipBuit(), equipBuit()], proximaDaurada: PRIMERA_DAURADA, dauradaFins: null, ultimaRecarrega: 0,
    fase: 'jugant', finalDes: null, mortDes: null, ganador: null, temps: null,
  };
  // Los encargos de los dos equipos, y la cinta llena desde el principio
  let p = omplirEncarrecs(p0);
  while (p.ultimaSafata < Math.floor(p.avance)) p = entraSafata(p);
  return p;
}

/* ── El reductor ── */

export function reducirEncaixa(p: PartidaEncaixa, a: AccionEncaixa): PartidaEncaixa {
  switch (a.tipo) {
    case 'tick': return tick(p, a.ahora);
    case 'coger': {
      if (!pecaDisponible(p, a.uid)) return p;
      return { ...p, peces: p.peces.map(x => (x.uid === a.uid ? { ...x, cogida: p.ahora } : x)) };
    }
    case 'soltar': return deixar(p, a.uid);
    case 'colocar': return colocar(p, a.uid, a.equipo, a.encarrec, a.des ?? a.equipo);
    case 'guardar': return guardar(p, a.uid, a.equipo, a.des ?? a.equipo);
    case 'disposicio': {
      const safates = Math.max(3, a.safates);
      if (safates === p.safates && a.maxEnc === p.maxEnc) return p;
      const equips = p.equips.map(e => {
        const oberts = e.encarrecs.filter(c => !c.fet);
        if (oberts.length <= a.maxEnc) return e;
        const fora = new Set([...oberts].sort((x, y) => x.pos - y.pos).slice(a.maxEnc).map(c => c.uid));
        return { ...e, encarrecs: e.encarrecs.filter(c => !fora.has(c.uid)) };
      }) as [EquipEncaixa, EquipEncaixa];
      return { ...p, safates, maxEnc: a.maxEnc, equips };
    }
  }
}

/** Una pieza que nadie tiene ya: se queda en su bandeja si aún se ve, o vuelve a la cola. */
function deixar(p: PartidaEncaixa, uid: number): PartidaEncaixa {
  const x = p.peces.find(y => y.uid === uid);
  if (!x) return p;
  return { ...p, peces: alliberades(p, p.peces, uid) };
}

function alliberar(p: PartidaEncaixa, x: Peca): Peca | null {
  // La dorada que ya no tiene encargo desaparece al soltarla
  if (x.daurada && p.dauradaFins === null) return null;
  if (x.lloc.tipo === 'cinta' && !safataVisible(p, x.lloc.safata)) return { ...x, cogida: null, lloc: { tipo: 'cua' } };
  return { ...x, cogida: null };
}

const alliberades = (p: PartidaEncaixa, peces: readonly Peca[], uid: number): Peca[] =>
  peces.flatMap(y => { if (y.uid !== uid) return [y]; const z = alliberar(p, y); return z ? [z] : []; });

const conEvento = (p: PartidaEncaixa, i: IndiceEquipo, ev: Omit<EventoEncaixa, 'n'>, cambio: Partial<EquipEncaixa> = {}): PartidaEncaixa => {
  const equips = [...p.equips] as [EquipEncaixa, EquipEncaixa];
  equips[i] = { ...equips[i], ...cambio, evento: { ...ev, n: p.n } };
  return { ...p, equips, n: p.n + 1 };
};

function colocar(p: PartidaEncaixa, uid: number, i: IndiceEquipo, encUid: number, des: IndiceEquipo): PartidaEncaixa {
  if (p.fase !== 'jugant' && p.fase !== 'mortSubita') return deixar(p, uid);
  const x = p.peces.find(y => y.uid === uid);
  if (!x) return p;
  // Del cajón del otro equipo, no; de la cinta, solo si su bandeja se ve o la tiene un dedo
  if (x.lloc.tipo === 'cajo' && x.lloc.equip !== i) return deixar(p, uid);
  if (x.lloc.tipo === 'cua') return p;
  if (x.lloc.tipo === 'cinta' && x.cogida === null && !safataVisible(p, x.lloc.safata)) return p;
  const e = p.equips[i];
  const enc = obertsDe(e).find(c => c.uid === encUid);
  if (!enc) return deixar(p, uid);
  const alie = des !== i;
  // Bloqueado: la pieza vuelve (si viene del otro lado, sin avisar a nadie)
  if (p.ahora < e.bloquejat) return alie ? deixar(p, uid) : conEvento(deixar(p, uid), i, { tipo: 'bloqueado', encarrec: encUid });
  const ambMotiu = (q: PartidaEncaixa, motiu: NonNullable<Encarrec['motiu']>, fallo: boolean): Partial<EquipEncaixa> => {
    const canvia = (c: Encarrec): Encarrec => (c.uid === enc.uid ? { ...c, motiu, ...(fallo ? { fallos: c.fallos + 1 } : {}) } : c);
    const eq = q.equips[i];
    return { encarrecs: eq.encarrecs.map(canvia), daurat: eq.daurat ? canvia(eq.daurat) : null };
  };
  // La pieza dorada solo va en el encargo dorado, y el dorado solo con ella: sin fallo, vuelve
  if (!!x.daurada !== !!enc.daurat) {
    const q = deixar(p, uid);
    const motiu = { text: '', forma: x.forma, fins: p.ahora + AVIS_DAURADA, n: p.n, info: 'daurada' as const };
    return conEvento(q, i, { tipo: 'noDaurada', encarrec: encUid, forma: x.forma }, ambMotiu(q, motiu, false));
  }

  if (enc.item.bones.includes(x.forma)) return encert(p, x, i, enc);

  const q = deixar(p, uid);
  const text = explica(enc.item, x.forma);
  // La mitad buena de un encargo de dos pronombres («Sí, ho he dit»): la frase es correcta, aunque incompleta; vuelve
  // con su porqué, sin fallo ni bloqueo (revisión del 3-12-2026: en la «Mescla» de 3.º y 4.º de ESO pasan piezas
  // de un pronombre que son buenas en el otro taller o en otro encargo)
  if (incompleta(enc.item, x.forma)) {
    const motiu = { text, forma: x.forma, fins: p.ahora + motiuDe(p.tramo), n: p.n, info: 'incompleta' as const };
    return conEvento(q, i, { tipo: 'incompleta', encarrec: enc.uid, forma: x.forma, texto: text }, ambMotiu(q, motiu, false));
  }
  // Del otro lado: rebota con su porqué, sin fallo, sin bloqueo y sin repaso (nadie frena al otro)
  if (alie) {
    const motiu = { text, forma: x.forma, fins: p.ahora + motiuDe(p.tramo), n: p.n };
    return conEvento(q, i, { tipo: 'rebot', encarrec: enc.uid, forma: x.forma, texto: text }, ambMotiu(q, motiu, false));
  }
  // Fallo: la pieza vuelve y el taller queda bloqueado mientras el encargo enseña el porqué
  const recents = [...e.recents.filter(t => p.ahora - t < FINESTRA_FALLOS), p.ahora];
  const bloquejat = p.ahora + bloqueigDe(p.tramo, recents.length);
  const motiu = { text, forma: x.forma, fins: bloquejat, n: p.n };
  const fallats = e.fallats.some(f => f.id === enc.item.id) ? e.fallats : [...e.fallats, { id: enc.item.id, forma: x.forma }];
  return conEvento(q, i, { tipo: 'fallo', encarrec: enc.uid, forma: x.forma, texto: text }, {
    ...ambMotiu(q, motiu, true), bloquejat, bloqueigDes: p.ahora, recents, fallats, errors: e.errors + 1,
  });
}

function encert(p: PartidaEncaixa, x: Peca, i: IndiceEquipo, enc: Encarrec): PartidaEncaixa {
  const e = p.equips[i];
  const fet = { en: p.ahora, forma: x.forma };
  const caixes = e.caixes + enc.valor;
  let q: PartidaEncaixa = { ...p, peces: p.peces.filter(y => y.uid !== x.uid) };
  q = conEvento(q, i, { tipo: 'acierto', encarrec: enc.uid, forma: x.forma, puntos: enc.valor, trampa: !!enc.item.trampa }, {
    encarrecs: e.encarrecs.map(c => (c.uid === enc.uid ? { ...c, fet } : c)),
    daurat: enc.daurat && e.daurat ? { ...e.daurat, fet } : e.daurat,
    caixes, encerts: e.encerts + 1,
  });
  if (enc.daurat) {
    // El otro equipo pierde su dorado: se lo ha llevado este
    const o: IndiceEquipo = i === 0 ? 1 : 0;
    const od = q.equips[o].daurat;
    if (od && !od.fet) q = conEvento(q, o, { tipo: 'perdida', encarrec: od.uid }, { daurat: { ...od, perdut: p.ahora } });
    q = { ...q, dauradaFins: null, proximaDaurada: p.ahora + CADA_DAURADA };
  }
  // ¿Se acaba?
  if (q.meta.tipo === 'caixes' && caixes >= q.meta.n) return acabar(q, [i]);
  if (q.fase === 'mortSubita') return acabar(q, [i]);
  return q;
}

function guardar(p: PartidaEncaixa, uid: number, i: IndiceEquipo, des: IndiceEquipo): PartidaEncaixa {
  const x = p.peces.find(y => y.uid === uid);
  // Al cajón de un equipo solo van piezas cogidas desde su lado
  if (!x || !p.cajo || x.daurada || des !== i || (p.fase !== 'jugant' && p.fase !== 'mortSubita')) return x ? deixar(p, uid) : p;
  if (x.lloc.tipo === 'cajo') return deixar(p, uid);
  if (x.lloc.tipo === 'cinta' && x.cogida === null && !safataVisible(p, x.lloc.safata)) return p;
  if (p.peces.some(y => y.lloc.tipo === 'cajo' && y.lloc.equip === i)) return deixar(p, uid);
  const q = { ...p, peces: p.peces.map(y => (y.uid === uid ? { ...y, cogida: null, lloc: { tipo: 'cajo' as const, equip: i, fins: p.ahora + TORNA_CAJO } } : y)) };
  return conEvento(q, i, { tipo: 'guardar', forma: x.forma });
}

function acabar(p: PartidaEncaixa, ganador: IndiceEquipo[]): PartidaEncaixa {
  return {
    ...p, fase: 'final', finalDes: p.ahora, ganador, temps: p.solo ? p.ahora : null,
    peces: p.peces.map(x => ({ ...x, cogida: null })),
  };
}

/* ── El tiempo ── */

function tick(p0: PartidaEncaixa, ahora: number): PartidaEncaixa {
  if (ahora <= p0.ahora) return p0;
  if (p0.fase === 'fi') return { ...p0, ahora };
  if (p0.fase === 'final') return ahora - (p0.finalDes ?? ahora) >= FINAL_CAMIONS ? { ...p0, ahora, fase: 'fi' } : { ...p0, ahora };
  const dt = ahora - p0.ahora;
  let p: PartidaEncaixa = { ...p0, ahora };
  const parada = p.velocitat === 'parada';
  if (!parada) p.avance = p0.avance + (dt / p.msSafata) * acceleracio(ahora);

  // Piezas que salen de la cinta, que se han tenido demasiado en la mano o que vuelven del cajón
  const peces: Peca[] = [];
  let daurdaPerduda = false;
  for (const x of p.peces) {
    if (x.cogida !== null && ahora - x.cogida > MAX_COGIDA) {
      // `solta` cambia: el dedo que la tenía ya no la mueve ni la suelta en ningún sitio (la pantalla lo mira)
      const y = alliberar(p, x);
      if (y) peces.push({ ...y, solta: (x.solta ?? 0) + 1 });
      continue;
    }
    if (x.lloc.tipo === 'cinta' && x.cogida === null && p.avance - x.lloc.safata >= p.safates) {
      if (x.daurada) {
        if (x.passades < 1 && p.dauradaFins !== null) peces.push({ ...x, lloc: { tipo: 'cua' }, passades: x.passades + 1 });
        else daurdaPerduda = true;
      }
      continue;
    }
    if (x.lloc.tipo === 'cajo' && ahora >= x.lloc.fins && x.cogida === null) { peces.push({ ...x, lloc: { tipo: 'cua' } }); continue; }
    peces.push(x);
  }
  p.peces = peces;

  // Los encargos cerrados dejan su sitio a otros; el dorado acabado se va
  p = renovarEncarrecs(p);

  // La pieza dorada: cada 40 s; se acaba a los 22 s o si sale dos veces de la cinta sin que nadie la coja
  if (p.daurades && p.dauradaFins !== null && (ahora >= p.dauradaFins || daurdaPerduda)) p = acabarDaurada(p);
  else if (p.daurades && p.dauradaFins === null && ahora >= p.proximaDaurada && !p.equips[0].daurat && !p.equips[1].daurat) p = novaDaurada(p);

  // Bandejas nuevas
  if (!parada) {
    while (p.ultimaSafata < Math.floor(p.avance)) p = entraSafata(p);
    if (PRONOMS.has(p.tramo) && ahora - p.ultimaRecarrega >= RECARREGA_PARADA) p = recarregaPronoms(p);
  } else if (ahora - p.ultimaRecarrega >= RECARREGA_PARADA) {
    p = recarregaParada(p);
  }

  // El tiempo
  if (p.solo && ahora >= LIMIT_SOLO) return acabar(p, [0]);
  if (!p.solo && p.meta.tipo === 'temps' && p.fase === 'jugant' && ahora >= p.meta.ms) {
    const [a, b] = [p.equips[0].caixes, p.equips[1].caixes];
    if (a === b) return { ...p, fase: 'mortSubita', mortDes: ahora, n: p.n + 1 };
    return acabar(p, [a > b ? 0 : 1]);
  }
  return p;
}

/* ── Los encargos ── */

function nouUid(p: PartidaEncaixa): [number, PartidaEncaixa] {
  return [p.uid, { ...p, uid: p.uid + 1 }];
}

/** El siguiente encargo de un equipo: el mismo molde que el n.º k del otro y, si es el primero en llegar, una firma por su peso. */
function seguentItem(p: PartidaEncaixa, i: IndiceEquipo): [EncarrecEncaixa | null, PartidaEncaixa] {
  const k = p.reparto.dados[i].length;
  let pool: readonly EncarrecEncaixa[] = p.items;
  // Que no repita lo que el equipo tiene a la vista
  const aVista = new Set(p.equips[i].encarrecs.filter(c => !c.fet).map(c => c.item.frase));
  const lliures = pool.filter(x => !aVista.has(x.frase));
  if (lliures.length > 0) pool = lliures;
  let semilla = p.semilla;
  if (!p.reparto.moldes[k]) {
    const firmes = [...new Set(pool.map(x => x.firma))].sort();
    const az = azarConSemilla(semilla);
    const total = firmes.reduce((s, f) => s + pesFirma(f), 0);
    let r = az.azar() * total;
    let firma = firmes[firmes.length - 1];
    for (const f of firmes) { r -= pesFirma(f); if (r <= 0) { firma = f; break; } }
    semilla = az.semilla();
    pool = pool.filter(x => x.firma === firma);
  }
  const s = siguienteItem(p.reparto, pool, i);
  if (!s) return [null, p];
  return [s.item, { ...p, semilla, reparto: s.reparto }];
}

function nouEncarrec(p0: PartidaEncaixa, i: IndiceEquipo): PartidaEncaixa {
  const [item, p1] = seguentItem(p0, i);
  if (!item) return p0;
  const [uid, p] = nouUid(p1);
  const e = p.equips[i];
  const o = p.equips[i === 0 ? 1 : 0];
  const expres = !p.solo && o.caixes - e.caixes >= DIFERENCIA_EXPRES && p.ahora - e.ultimExpres >= ENTRE_EXPRES
    && !e.encarrecs.some(c => c.expres && !c.fet);
  const usats = new Set(e.encarrecs.map(c => c.pos));
  let pos = 0;
  while (usats.has(pos)) pos++;
  const enc: Encarrec = {
    uid, pos, item, valor: expres ? 2 : 1, fallos: 0, desde: p.ahora,
    ...(expres ? { expres: true, garantia: p.ahora + GARANTIA_EXPRES } : {}),
  };
  const equips = [...p.equips] as [EquipEncaixa, EquipEncaixa];
  equips[i] = { ...e, encarrecs: [...e.encarrecs, enc], ...(expres ? { ultimExpres: p.ahora } : {}) };
  const q = { ...p, equips };
  return expres ? conEvento(q, i, { tipo: 'expres', encarrec: uid }) : q;
}

/** Hasta `maxEnc` encargos abiertos en cada taller («Toda la clase»: solo el primero). */
function omplirEncarrecs(p0: PartidaEncaixa): PartidaEncaixa {
  let p = p0;
  for (const i of (p.solo ? [0] : [0, 1]) as IndiceEquipo[]) {
    let guard = 0;
    while (p.equips[i].encarrecs.length < p.maxEnc && guard++ < 10) {
      const antes = p.equips[i].encarrecs.length;
      p = nouEncarrec(p, i);
      if (p.equips[i].encarrecs.length === antes) break;
    }
  }
  return p;
}

/** Los encargos cerrados se van cuando la caja llega al camión, y entra otro un poco después. */
function renovarEncarrecs(p0: PartidaEncaixa): PartidaEncaixa {
  let canvi = false;
  const equips = p0.equips.map(e => {
    const encarrecs = e.encarrecs.filter(c => !c.fet || p0.ahora - c.fet.en < NOU_ENCARREC);
    let daurat = e.daurat;
    if (daurat && ((daurat.fet && p0.ahora - daurat.fet.en >= NOU_ENCARREC) || (daurat.perdut !== undefined && p0.ahora - daurat.perdut >= NOU_ENCARREC))) daurat = null;
    if (encarrecs.length !== e.encarrecs.length || daurat !== e.daurat) { canvi = true; return { ...e, encarrecs, daurat }; }
    return e;
  }) as [EquipEncaixa, EquipEncaixa];
  const p = canvi ? { ...p0, equips } : p0;
  return p.equips.some((e, i) => (i === 0 || !p.solo) && e.encarrecs.length < p.maxEnc) ? omplirEncarrecs(p) : p;
}

/* ── La pieza dorada ── */

function novaDaurada(p0: PartidaEncaixa): PartidaEncaixa {
  const daurables = p0.items.filter(x => x.daurable);
  if (daurables.length < 2) return { ...p0, proximaDaurada: p0.ahora + CADA_DAURADA };
  const az = azarConSemilla(p0.semilla);
  const firmes = [...new Set(daurables.map(x => x.firma))].sort();
  const total = firmes.reduce((s, f) => s + pesFirma(f), 0);
  let r = az.azar() * total;
  let firma = firmes[0];
  for (const f of firmes) { r -= pesFirma(f); if (r <= 0) { firma = f; break; } }
  const mateixa = barajar(az.azar, daurables.filter(x => x.firma === firma));
  const a = mateixa[0];
  // El otro, con la misma pieza buena y otra frase
  const b = barajar(az.azar, daurables.filter(x => x.id !== a.id && x.bones[0] === a.bones[0] && x.frase !== a.frase))
    .sort((x, y) => Number(y.firma === firma) - Number(x.firma === firma))[0];
  if (!b) return { ...p0, semilla: az.semilla(), proximaDaurada: p0.ahora + CADA_DAURADA };
  let p: PartidaEncaixa = { ...p0, semilla: az.semilla() };
  const equips = [...p.equips] as [EquipEncaixa, EquipEncaixa];
  for (const [i, item] of [[0, a], [1, b]] as const) {
    const [uid, q] = nouUid(p);
    p = q;
    equips[i] = { ...equips[i], daurat: { uid, pos: -1, item, valor: 2, daurat: true, fallos: 0, desde: p.ahora } };
  }
  const [uidPeca, q] = nouUid({ ...p, equips });
  p = { ...q, dauradaFins: p.ahora + DURA_DAURADA, proximaDaurada: p.ahora + CADA_DAURADA };
  p = { ...p, peces: [...p.peces, { uid: uidPeca, forma: a.bones[0], daurada: true, lloc: { tipo: 'cua' }, cogida: null, passades: 0 }] };
  p = conEvento(p, 0, { tipo: 'daurada' });
  return conEvento(p, 1, { tipo: 'daurada' });
}

function acabarDaurada(p: PartidaEncaixa): PartidaEncaixa {
  const equips = p.equips.map(e => (e.daurat && !e.daurat.fet && e.daurat.perdut === undefined ? { ...e, daurat: { ...e.daurat, perdut: p.ahora } } : e)) as [EquipEncaixa, EquipEncaixa];
  // La pieza dorada desaparece (si está en un dedo, al soltarla)
  const peces = p.peces.filter(x => !x.daurada || x.cogida !== null).map(x => (x.daurada ? { ...x, passades: 99 } : x));
  return { ...p, equips, peces, dauradaFins: null, proximaDaurada: p.ahora + CADA_DAURADA };
}

/* ── El suministro de la cinta ── */

/** Lo que necesitan los encargos abiertos: cuántos de cada forma (la primera buena de cada uno). */
function necessitats(p: PartidaEncaixa): { forma: string; garantia?: number }[] {
  const out: { forma: string; garantia?: number }[] = [];
  for (const [i, e] of p.equips.entries()) {
    if (p.solo && i === 1) continue;
    for (const c of e.encarrecs) if (!c.fet && c.item.bones.length > 0) out.push({ forma: c.item.bones[0], ...(c.garantia !== undefined && c.garantia >= p.ahora ? { garantia: c.garantia } : {}) });
  }
  return out;
}

function presents(p: PartidaEncaixa): Map<string, number> {
  const m = new Map<string, number>();
  for (const x of p.peces) {
    if (x.daurada) continue;
    const ok = x.cogida === null && ((x.lloc.tipo === 'cinta' && safataVisible(p, x.lloc.safata)) || x.lloc.tipo === 'cua');
    if (ok) m.set(x.forma, (m.get(x.forma) ?? 0) + 1);
  }
  return m;
}

/** La forma de la pieza que entra ahora (pura: devuelve la semilla nueva). */
export function triarForma(p: PartidaEncaixa): { forma: string; semilla: number } {
  const az = azarConSemilla(p.semilla);
  const nec = necessitats(p);
  const hi = presents(p);
  const falta = new Map<string, number>();
  for (const n of nec) falta.set(n.forma, (falta.get(n.forma) ?? 0) + 1);
  for (const [f, k] of hi) if (falta.has(f)) falta.set(f, falta.get(f)! - k);
  const des = (f: string) => p.avance - (p.darrera[f] ?? -Infinity);
  const repetida = (f: string) => p.ultimes.length >= 2 && p.ultimes[p.ultimes.length - 1] === f && p.ultimes[p.ultimes.length - 2] === f;
  const fi = (forma: string) => ({ forma, semilla: az.semilla() });

  // 1. La pieza de un encàrrec exprés, si aún no está
  const expres = nec.find(n => n.garantia !== undefined && (hi.get(n.forma) ?? 0) === 0);
  if (expres) return fi(expres.forma);
  // 2. Lo que falta y hace media vuelta que no pasa: la buena de cada encargo pasa al menos una vez por vuelta
  const urgents = [...falta].filter(([f, k]) => k > 0 && des(f) >= p.safates * 0.5 && !repetida(f)).sort((a, b) => b[1] - a[1] || des(b[0]) - des(a[0]));
  if (urgents.length > 0) return fi(urgents[0][0]);
  // 3. Al azar: lo que falta, una trampa (casi siempre buena para otro encargo) o algo que se necesita
  const r = az.azar();
  const faltes = [...falta].filter(([f, k]) => k > 0 && !repetida(f)).map(([f]) => f);
  const trampes = [...new Set(p.equips.flatMap((e, i) => (p.solo && i === 1 ? [] : e.encarrecs.filter(c => !c.fet).flatMap(c => c.item.trampes))))].filter(f => !repetida(f));
  const totes = [...new Set(nec.map(n => n.forma))].filter(f => !repetida(f));
  const tria = (xs: readonly string[]) => xs[Math.floor(az.azar() * xs.length)];
  if (r < 0.5 && faltes.length > 0) return fi(tria(faltes.sort()));
  if (r < 0.85 && trampes.length > 0) return fi(tria(trampes.sort()));
  if (totes.length > 0) return fi(tria(totes.sort()));
  if (trampes.length > 0) return fi(tria(trampes.sort()));
  // Sin encargos (no debería pasar): una pieza buena cualquiera del banco
  return fi(p.items[Math.floor(az.azar() * p.items.length)]?.bones[0] ?? 'el');
}

/** Entra la bandeja siguiente con su pieza: primero la dorada, después las que vuelven y, si no, la del suministro. */
function entraSafata(p0: PartidaEncaixa): PartidaEncaixa {
  const safata = p0.ultimaSafata + 1;
  const cua = p0.peces.filter(x => x.lloc.tipo === 'cua' && x.cogida === null);
  const torna = cua.find(x => x.daurada) ?? cua[0];
  if (torna) {
    const p = { ...p0, ultimaSafata: safata, peces: p0.peces.map(x => (x.uid === torna.uid ? { ...x, lloc: { tipo: 'cinta' as const, safata } } : x)) };
    return { ...p, darrera: { ...p.darrera, [torna.forma]: safata }, ultimes: [...p.ultimes, torna.forma].slice(-3) };
  }
  const { forma, semilla } = triarForma(p0);
  const [uid, p] = nouUid({ ...p0, semilla });
  return {
    ...p, ultimaSafata: safata,
    peces: [...p.peces, { uid, forma, lloc: { tipo: 'cinta', safata }, cogida: null, passades: 0 }],
    darrera: { ...p.darrera, [forma]: safata }, ultimes: [...p.ultimes, forma].slice(-3),
  };
}

/** Los tramos de los pronombres (5.º, 6.º y ESO), con las piezas más largas y menos bandejas. */
const PRONOMS: ReadonlySet<Tramo> = new Set(['p56', 'e12', 'e34']);

/**
 * Con los pronombres, la cinta no se queda medio vacía (revisión del 3-12-2026: en ESO, con 4 o 5 bandejas, un
 * equipo esperaba la pieza que necesitaba): si en la cinta hay menos piezas libres que encargos abiertos más dos, una
 * bandeja vacía de la primera mitad (la que acaba de entrar) recibe la siguiente pieza del suministro.
 */
function recarregaPronoms(p0: PartidaEncaixa): PartidaEncaixa {
  const p = { ...p0, ultimaRecarrega: p0.ahora };
  const lliures = p.peces.filter(x => x.lloc.tipo === 'cinta' && x.cogida === null && !x.daurada && safataVisible(p, x.lloc.safata)).length;
  const oberts = p.equips.reduce((s, e, i) => s + (p.solo && i === 1 ? 0 : e.encarrecs.filter(c => !c.fet).length), 0);
  if (lliures >= oberts + 2) return p;
  const ocupades = new Set(p.peces.filter(x => x.lloc.tipo === 'cinta').map(x => (x.lloc as { safata: number }).safata));
  let buida: number | undefined;
  for (let s = Math.floor(p.avance); s >= 0 && p.avance - s < p.safates / 2; s--) if (!ocupades.has(s)) { buida = s; break; }
  if (buida === undefined) return p;
  const cua = p.peces.filter(x => x.lloc.tipo === 'cua' && x.cogida === null);
  const torna = cua.find(x => x.daurada) ?? cua[0];
  if (torna) return { ...p, peces: p.peces.map(x => (x.uid === torna.uid ? { ...x, lloc: { tipo: 'cinta' as const, safata: buida! } } : x)) };
  const { forma, semilla } = triarForma(p);
  const [uid, q] = nouUid({ ...p, semilla });
  return {
    ...q, peces: [...q.peces, { uid, forma, lloc: { tipo: 'cinta', safata: buida }, cogida: null, passades: 0 }],
    darrera: { ...q.darrera, [forma]: buida }, ultimes: [...q.ultimes, forma].slice(-3),
  };
}

/** Cinta parada: rellena una bandeja vacía y, si falta la pieza de un encargo, cambia una que no sirve a nadie. */
function recarregaParada(p0: PartidaEncaixa): PartidaEncaixa {
  const p = { ...p0, ultimaRecarrega: p0.ahora };
  const ocupades = new Set(p.peces.filter(x => x.lloc.tipo === 'cinta').map(x => (x.lloc as { safata: number }).safata));
  const visibles: number[] = [];
  for (let s = Math.ceil(p.avance - p.safates + 1e-9); s <= Math.floor(p.avance); s++) visibles.push(s);
  const buida = visibles.find(s => !ocupades.has(s));
  if (buida !== undefined) {
    const cua = p.peces.filter(x => x.lloc.tipo === 'cua' && x.cogida === null);
    const torna = cua.find(x => x.daurada) ?? cua[0];
    if (torna) return { ...p, peces: p.peces.map(x => (x.uid === torna.uid ? { ...x, lloc: { tipo: 'cinta' as const, safata: buida } } : x)) };
    const { forma, semilla } = triarForma(p);
    const [uid, q] = nouUid({ ...p, semilla });
    return { ...q, peces: [...q.peces, { uid, forma, lloc: { tipo: 'cinta', safata: buida }, cogida: null, passades: 0 }], ultimes: [...q.ultimes, forma].slice(-3) };
  }
  // Todas llenas: si a un encargo le falta su pieza, se cambia una que no necesita nadie
  const nec = necessitats(p);
  const hi = presents(p);
  const falta = nec.find(n => (hi.get(n.forma) ?? 0) === 0);
  if (!falta) return p;
  const formesNec = new Set(nec.map(n => n.forma));
  const sobra = p.peces.find(x => x.lloc.tipo === 'cinta' && x.cogida === null && !x.daurada && !formesNec.has(x.forma));
  if (!sobra) return p;
  return { ...p, peces: p.peces.map(x => (x.uid === sobra.uid ? { ...x, uid: p.uid, forma: falta.forma } : x)), uid: p.uid + 1 };
}
