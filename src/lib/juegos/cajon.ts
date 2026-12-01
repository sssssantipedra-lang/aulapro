/**
 * «¡Al cajón!» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 9), el primer juego de Ciencias: la partida como reductor
 * puro con semilla. Caen tarjetas (seres vivos, materiales, ríos, oficios…) cada vez más deprisa y cada equipo las
 * manda a su caja antes de que aterricen. En la tercera ronda **cambia el criterio con las mismas tarjetas** (la
 * ballena, que iba con los mamíferos, ahora va con las vivíparas): clasificar es aplicar un criterio, y no hay una caja
 * «verdadera». Con una colección de un solo criterio, la tercera es la «Ronda dorada», con el doble de doradas.
 *
 * - **Cada equipo tiene su propio reloj de caída** (`EquipoCajon.reloj`), que no corre mientras está parado tras un
 *   fallo (1,2 s): su caída se congela y las tarjetas nuevas esperan. El reloj de la ronda (`Partida.ahora`) es común.
 * - **Que nadie copie**: las dos mitades reciben las mismas tarjetas barajadas por bloques de 4 (cada tarjeta sale a
 *   los dos más o menos a la vez, y las doradas en la misma franja) y las cajas en distinto orden.
 * - **Puntos**: 1 por acierto; con racha de 5 o más, 2; dorada, 3; en el turbo (los últimos 10 s), el doble. La
 *   tarjeta fallada vuelve dos tarjetas después con una lupa y vale 1, sin racha. Una racha de 6 enciende el Desafío:
 *   la siguiente tarjeta del rival es una dorada; si la acierta, 3 para él, y si no, 3 para quien la mandó. Nadie
 *   pierde puntos.
 * - Entre rondas, el repaso (hasta 4 tarjetas, primero las que fallaron los dos); al final, la balanza y, si empatan,
 *   una ronda relámpago de 30 s.
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla, barajar, type Azar } from './azar';
import { otroEquipo, type IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';
import type { CajaBanco, ColeccionBanco, CriterioBanco, EjemplarBanco } from './bancos/ciencias/tipos';

export type { IndiceEquipo } from './equipos';

/**
 * El ritmo de cada tramo (apartado 9, «La caída»): una tarjeta nueva cada `cadaIni` ms al empezar la ronda, que baja
 * de forma lineal hasta `cadaFin` al acabar; lo que tarda en caer entera; cuántas puede haber en el aire a la vez.
 */
export const RITMO: Readonly<Record<Tramo, { cadaIni: number; cadaFin: number; caida: number; maxAire: number }>> = {
  p12: { cadaIni: 3500, cadaFin: 2800, caida: 10000, maxAire: 3 },
  p34: { cadaIni: 3000, cadaFin: 2200, caida: 8000, maxAire: 4 },
  p56: { cadaIni: 2600, cadaFin: 1900, caida: 7000, maxAire: 4 },
  e12: { cadaIni: 2400, cadaFin: 1700, caida: 7000, maxAire: 5 },
  e34: { cadaIni: 2200, cadaFin: 1600, caida: 6500, maxAire: 5 },
};

/** La velocidad de los ajustes: multiplica los tiempos. */
export const VELOCIDADES = { lenta: 1.4, normal: 1, rapida: 0.8 } as const;
export type Velocidad = keyof typeof VELOCIDADES;

/** Duración de cada ronda (s): 75 en 1.º y 2.º, 60 en los demás. */
export const DURACIONES = [45, 60, 75, 90] as const;
export const duracionDeTramo = (t: Tramo): number => (t === 'p12' ? 75 : 60);

export const TURBO = 10_000;
export const PARADA_FALLO = 1200;
export const RACHA_DOBLE = 5;
export const RACHA_DESAFIO = 6;
export const PUNTOS_DORADA = 3;
export const PUNTOS_DESAFIO = 3;
export const RELAMPAGO = 30_000;
/**
 * Lo más que una tarjeta se queda parada en la mano (sumando todas las veces que se coge): da para arrastrarla con
 * calma, pero sujetarla no la salva de aterrizar (ni anula un Desafío).
 */
export const MAX_COGIDA = 2500;
/** Lo que dura el cartel de una ronda nueva y el de «¡Cambio de regla!». */
export const INTRO = 1800;
export const INTRO_CAMBIO = 4000;
/** Cuántas tarjetas salen en el repaso entre rondas. */
export const MAX_ENTRE = 4;
/** Las tarjetas se barajan por bloques de este tamaño para cada equipo. */
export const BLOQUE = 4;

/** Una tarjeta que aún no ha salido. `desafio`: el equipo que la ha mandado. */
export interface Pendiente { ej: string; crit: string; dorada: boolean; lupa: boolean; desafio: IndiceEquipo | null }

/**
 * Una tarjeta en el aire. `nace` y `dura`, en el reloj del equipo; `carril`, de 0 a `carriles - 1`. `retenida`: lo
 * que lleva parada en la mano (como mucho `MAX_COGIDA`; después sigue cayendo aunque se sujete).
 */
export interface Tarjeta extends Pendiente { uid: number; nace: number; dura: number; carril: number; cogida: boolean; retenida: number }

export interface Acierto { ej: string; crit: string; puntos: number; dorada: boolean }
/** Un fallo: `elegida` es la caja que tocó, o `null` si aterrizó sin clasificar (al cubo de dudas). */
export interface Fallo { ej: string; crit: string; elegida: string | null; ronda: number }

export type TipoEvento = 'acierto' | 'fallo' | 'aterriza' | 'desafioEnviado' | 'desafioRecibido' | 'desafioCobrado';

/** Lo último que le ha pasado a un equipo, para la pantalla (sonidos, sellos, la tarjeta «por qué»). */
export interface Evento {
  /** Sube con cada evento del equipo: la pantalla lo usa como clave. */
  n: number;
  tipo: TipoEvento;
  /** En la ronda, cuándo (tiempo de juego). */
  en: number;
  ej?: string;
  crit?: string;
  /** La caja que tocó (en un fallo, la equivocada). */
  caja?: string | null;
  /** La caja buena. */
  correcta?: string;
  puntos?: number;
  dorada?: boolean;
  lupa?: boolean;
  /** Quién mandó la tarjeta, si era un desafío. */
  desafio?: IndiceEquipo | null;
  /** Dónde estaba la tarjeta al tocarla: lo que había caído (0 a 1) y su carril. */
  progreso?: number;
  carril?: number;
  /** Con este acierto se ha encendido el Desafío. */
  desafioListo?: boolean;
  /** Era el primer acierto del turbo o la racha llegó al doble. */
  racha?: number;
}

export interface EquipoCajon {
  reloj: number;
  paradoHasta: number;
  proxima: number;
  cola: Pendiente[];
  aire: Tarjeta[];
  puntos: number;
  racha: number;
  mejorRacha: number;
  aciertos: Acierto[];
  fallos: Fallo[];
  desafioListo: boolean;
  /** «ej|crit» de lo que ya le ha caído (para no repetir la dorada de un desafío). */
  vistas: string[];
  /** El orden de las cajas de cada criterio en su mitad (índices de `criterio.cajas`). */
  ordenes: Record<string, number[]>;
  /** Los últimos carriles, para no soltar dos seguidas en el mismo. */
  carriles: number[];
  evento: Evento | null;
}

export type FaseCajon = 'intro' | 'cayendo' | 'entre' | 'balanza' | 'fin';

/** Una tarjeta del repaso entre rondas. `veces`: cuántos equipos la fallaron. */
export interface ItemEntre { ej: string; crit: string; veces: 1 | 2 }

export interface PartidaCajon {
  coleccion: ColeccionBanco;
  tramo: Tramo;
  velocidad: Velocidad;
  /** El Desafío está encendido (no existe en 1.º y 2.º ni con toda la clase). */
  desafio: boolean;
  /** «Toda la clase»: juega solo el equipo 0, contra el récord del dispositivo; sin balanza ni relámpago. */
  solo: boolean;
  /** Lo que dura cada ronda (ms). */
  duracion: number;
  carriles: number;
  semilla: number;
  ahora: number;
  /** 1, 2 y 3; 4 es la ronda relámpago. */
  ronda: number;
  fase: FaseCajon;
  /** Cuándo acaba el cartel de la ronda (`intro`). */
  finFase: number;
  inicioRonda: number;
  uid: number;
  equipos: [EquipoCajon, EquipoCajon];
  /** «col|ej|crit» de las difíciles de la partida anterior («Revancha con las difíciles»). */
  revancha: string[];
  /** El repaso entre rondas. */
  entre: ItemEntre[];
  ganador: IndiceEquipo[] | null;
}

export type AccionCajon =
  | { tipo: 'tick'; ahora: number }
  /** Manda una tarjeta a una caja: la de delante, o la que se arrastra (`uid`). */
  | { tipo: 'clasificar'; equipo: IndiceEquipo; caja: string; uid?: number }
  | { tipo: 'coger'; equipo: IndiceEquipo; uid: number }
  | { tipo: 'soltar'; equipo: IndiceEquipo; uid: number }
  | { tipo: 'desafiar'; equipo: IndiceEquipo }
  /** Del repaso a la ronda siguiente (o a la balanza). */
  | { tipo: 'seguir' }
  /** El docente termina la ronda. */
  | { tipo: 'terminarRonda' }
  /** De la balanza al final. */
  | { tipo: 'fin' };

/* ── Consultas ── */

export const claveDe = (ej: string, crit: string): string => `${ej}|${crit}`;

/** Los ejemplares de cada colección por su id (se consultan en cada fotograma). */
const INDICES = new WeakMap<ColeccionBanco, Map<string, EjemplarBanco>>();

export function ejemplarDe(c: ColeccionBanco, id: string): EjemplarBanco {
  let indice = INDICES.get(c);
  if (!indice) { indice = new Map(c.ejemplares.map(x => [x.id, x])); INDICES.set(c, indice); }
  const e = indice.get(id);
  if (!e) throw new Error(`«${c.id}» no tiene el ejemplar «${id}»`);
  return e;
}

export function criterioDe(c: ColeccionBanco, id: string): CriterioBanco {
  const cr = c.criterios.find(x => x.id === id);
  if (!cr) throw new Error(`«${c.id}» no tiene el criterio «${id}»`);
  return cr;
}

export const esDorada = (c: ColeccionBanco, ej: string, crit: string): boolean => c.doradas.some(d => d.ejemplar === ej && d.criterio === crit);

/** El criterio de una ronda: el primero en las rondas 1 y 2; el segundo (o, si no hay, el mismo) en la 3 y la relámpago. */
export const criterioDeRonda = (c: ColeccionBanco, ronda: number): CriterioBanco => (ronda <= 2 ? c.criterios[0] : c.criterios[1] ?? c.criterios[0]);

export const criterioActual = (p: PartidaCajon): CriterioBanco => criterioDeRonda(p.coleccion, p.ronda);

/** Con un solo criterio, la ronda 3 es la «Ronda dorada». */
export const esRondaDorada = (c: ColeccionBanco, ronda: number): boolean => ronda === 3 && c.criterios.length === 1;

/** Las cajas de un equipo para un criterio, en el orden de su mitad. */
export function cajasDe(p: PartidaCajon, equipo: IndiceEquipo, crit: CriterioBanco = criterioActual(p)): CajaBanco[] {
  const orden = p.equipos[equipo].ordenes[crit.id] ?? crit.cajas.map((_, k) => k);
  return orden.map(k => crit.cajas[k]);
}

/** Lo que ha caído una tarjeta: de 0 (arriba) a 1 (en el suelo). */
export const progresoDe = (e: EquipoCajon, t: Tarjeta): number => Math.min(1, Math.max(0, (e.reloj - t.nace) / t.dura));

/** La tarjeta «de delante»: la más baja que nadie tiene cogida. */
export function delantera(e: EquipoCajon): Tarjeta | null {
  let mejor: Tarjeta | null = null;
  for (const t of e.aire) if (!t.cogida && (!mejor || t.nace < mejor.nace || (t.nace === mejor.nace && t.uid < mejor.uid))) mejor = t;
  return mejor;
}

/** Por qué una tarjeta va en su caja: la caja buena, su rasgo y, en una dorada, su nota. */
export function porQue(c: ColeccionBanco, ej: string, crit: string): { caja: CajaBanco; rasgo: string; nota: string | null } {
  const cr = criterioDe(c, crit);
  const valor = ejemplarDe(c, ej).rasgos[crit];
  const caja = cr.cajas.find(x => x.valor === valor);
  if (!caja) throw new Error(`«${ej}» no va en ninguna caja de «${crit}»`);
  return { caja, rasgo: caja.rasgo, nota: c.doradas.find(d => d.ejemplar === ej && d.criterio === crit)?.nota ?? null };
}

export const duracionDeRonda = (p: PartidaCajon): number => (p.ronda === 4 ? RELAMPAGO : p.duracion);
export const restante = (p: PartidaCajon): number => (p.fase === 'cayendo' ? Math.max(0, duracionDeRonda(p) - (p.ahora - p.inicioRonda)) : 0);
export const enTurbo = (p: PartidaCajon): boolean => p.fase === 'cayendo' && restante(p) <= TURBO;
export const parado = (p: PartidaCajon, equipo: IndiceEquipo): boolean => p.ahora < p.equipos[equipo].paradoHasta;

/** Lo que vale un acierto (sin el turbo): dorada, 3; con racha de 5 o más, 2; si no, 1. */
export const puntosDeAcierto = (dorada: boolean, racha: number): number => (dorada ? PUNTOS_DORADA : racha >= RACHA_DOBLE ? 2 : 1);

/* ── La partida ── */

function ordenesPara(c: ColeccionBanco, azar: Azar): [Record<string, number[]>, Record<string, number[]>] {
  const a: Record<string, number[]> = {}, b: Record<string, number[]> = {};
  for (const cr of c.criterios) {
    const base = cr.cajas.map((_, k) => k);
    a[cr.id] = barajar(azar, base);
    // El otro equipo, en otro orden (si hay más de una caja): copiar dónde toca el otro no sirve
    let o = barajar(azar, base);
    for (let k = 0; k < 8 && base.length > 1 && o.join() === a[cr.id].join(); k++) o = barajar(azar, base);
    if (base.length > 1 && o.join() === a[cr.id].join()) o = [...a[cr.id]].reverse();
    b[cr.id] = o;
  }
  return [a, b];
}

function equipoNuevo(ordenes: Record<string, number[]>): EquipoCajon {
  return {
    reloj: 0, paradoHasta: 0, proxima: 0, cola: [], aire: [], puntos: 0, racha: 0, mejorRacha: 0, aciertos: [], fallos: [],
    desafioListo: false, vistas: [], ordenes, carriles: [], evento: null,
  };
}

export interface OpcionesCajon {
  coleccion: ColeccionBanco;
  velocidad?: Velocidad;
  desafio?: boolean;
  /** Segundos por ronda. */
  duracion?: number;
  semilla: number;
  /** «col|ej|crit» de las difíciles («Revancha con las difíciles»). */
  revancha?: readonly string[];
  /** «Toda la clase»: un solo panel. */
  solo?: boolean;
}

export function nuevaPartidaCajon(o: OpcionesCajon): PartidaCajon {
  const tramo = o.coleccion.tramo;
  const { azar, semilla } = azarConSemilla(o.semilla);
  const [a, b] = ordenesPara(o.coleccion, azar);
  const p: PartidaCajon = {
    coleccion: o.coleccion, tramo, velocidad: o.velocidad ?? 'normal', desafio: tramo !== 'p12' && !o.solo && (o.desafio ?? true), solo: !!o.solo,
    duracion: (o.duracion ?? duracionDeTramo(tramo)) * 1000, carriles: RITMO[tramo].maxAire + 1, semilla: semilla(),
    ahora: 0, ronda: 1, fase: 'cayendo', finFase: 0, inicioRonda: 0, uid: 0, equipos: [equipoNuevo(a), equipoNuevo(b)],
    revancha: (o.revancha ?? []).filter(k => k.startsWith(`${o.coleccion.id}|`)), entre: [], ganador: null,
  };
  return empezarRonda(p);
}

/**
 * Las tarjetas de una ronda para los dos equipos: una lista común (los ejemplares que entran en el criterio, barajados
 * una y otra vez; en la ronda dorada, las doradas el doble; en la revancha, una de cada tres de las difíciles) que
 * cada equipo recibe barajada por bloques de `BLOQUE`.
 */
function secuencias(p: PartidaCajon, crit: CriterioBanco, azar: Azar): [Pendiente[], Pendiente[]] {
  const c = p.coleccion;
  const items = c.ejemplares.filter(e => e.rasgos[crit.id] != null).map(e => e.id);
  const doradas = items.filter(id => esDorada(c, id, crit.id));
  const pool = esRondaDorada(c, p.ronda) ? [...items, ...doradas] : items;
  const { cadaFin } = RITMO[p.tramo];
  const cuantas = Math.ceil(duracionDeRonda(p) / (cadaFin * VELOCIDADES[p.velocidad])) + 2 * BLOQUE;
  const base: string[] = [];
  while (base.length < cuantas) {
    let tanda = barajar(azar, pool);
    if (tanda.length > 1 && tanda[0] === base[base.length - 1]) tanda = [...tanda.slice(1), tanda[0]];
    base.push(...tanda);
  }
  const dificiles = p.revancha.map(k => k.split('|')).filter(([, , cr]) => cr === crit.id).map(([, ej]) => ej).filter(ej => items.includes(ej));
  if (dificiles.length > 0) {
    let j = 0;
    for (let k = 2; k < base.length; k += 3) base[k] = dificiles[j++ % dificiles.length];
  }
  const pendiente = (ej: string): Pendiente => ({ ej, crit: crit.id, dorada: esDorada(c, ej, crit.id), lupa: false, desafio: null });
  const porEquipo = (): Pendiente[] => {
    const out: Pendiente[] = [];
    for (let k = 0; k < base.length; k += BLOQUE) out.push(...barajar(azar, base.slice(k, k + BLOQUE)).map(pendiente));
    return out;
  };
  return [porEquipo(), porEquipo()];
}

function empezarRonda(p: PartidaCajon): PartidaCajon {
  const { azar, semilla } = azarConSemilla(p.semilla);
  const [s0, s1] = secuencias(p, criterioActual(p), azar);
  const nuevo = (e: EquipoCajon, cola: Pendiente[]): EquipoCajon => ({ ...e, cola, aire: [], proxima: e.reloj, paradoHasta: 0, desafioListo: false });
  const equipos: [EquipoCajon, EquipoCajon] = [nuevo(p.equipos[0], s0), nuevo(p.equipos[1], s1)];
  return { ...p, semilla: semilla(), fase: 'cayendo', inicioRonda: p.ahora, equipos, entre: [] };
}

/** El intervalo entre tarjetas en este momento de la ronda (lineal del principio al final). */
function intervalo(p: PartidaCajon, ahora: number): number {
  const { cadaIni, cadaFin } = RITMO[p.tramo];
  const f = Math.min(1, Math.max(0, (ahora - p.inicioRonda) / duracionDeRonda(p)));
  return (cadaIni + (cadaFin - cadaIni) * f) * VELOCIDADES[p.velocidad];
}

function sacar(p: PartidaCajon, e: EquipoCajon, azar: Azar, uid: number, ahora: number): EquipoCajon {
  const [sig, ...resto] = e.cola;
  // Un carril que no sea ninguno de los dos últimos (si se puede)
  const libres = Array.from({ length: p.carriles }, (_, k) => k).filter(k => !e.carriles.slice(-2).includes(k));
  const carril = libres[Math.floor(azar() * libres.length)] ?? 0;
  const t: Tarjeta = { ...sig, uid, nace: e.reloj, dura: RITMO[p.tramo].caida * VELOCIDADES[p.velocidad], carril, cogida: false, retenida: 0 };
  return {
    ...e, cola: resto, aire: [...e.aire, t], proxima: e.reloj + intervalo(p, ahora), carriles: [...e.carriles.slice(-3), carril],
    vistas: e.vistas.includes(claveDe(sig.ej, sig.crit)) ? e.vistas : [...e.vistas, claveDe(sig.ej, sig.crit)],
  };
}

function evento(e: EquipoCajon, ev: Omit<Evento, 'n'>): EquipoCajon {
  return { ...e, evento: { ...ev, n: (e.evento?.n ?? 0) + 1 } };
}

/** El reloj de cada equipo, lo que aterriza y lo que sale. */
function tick(p: PartidaCajon, ahora: number): PartidaCajon {
  if (!(ahora > p.ahora)) return p;
  if (p.fase === 'intro') {
    const q = { ...p, ahora };
    return ahora >= p.finFase ? empezarRonda(q) : q;
  }
  // Entre rondas, en la balanza o al final no pasa nada: la misma partida (la pantalla no se vuelve a pintar)
  if (p.fase !== 'cayendo') return p;
  const { azar, semilla } = azarConSemilla(p.semilla);
  let uid = p.uid;
  const equipos = [...p.equipos] as [EquipoCajon, EquipoCajon];
  const cobros: [number, number] = [0, 0];
  for (const i of (p.solo ? [0] : [0, 1]) as IndiceEquipo[]) {
    let e = equipos[i];
    const dt = Math.max(0, ahora - Math.max(p.ahora, e.paradoHasta));
    if (dt > 0) {
      const reloj = e.reloj + dt;
      // Las cogidas no caen mientras no pasen de `MAX_COGIDA` en la mano; después, siguen cayendo aunque se sujeten
      e = {
        ...e, reloj, aire: e.aire.map(t => {
          const quieta = t.cogida ? Math.min(dt, Math.max(0, MAX_COGIDA - t.retenida)) : 0;
          return quieta > 0 ? { ...t, nace: t.nace + quieta, retenida: t.retenida + quieta } : t;
        }),
      };
      const aterrizan = e.aire.filter(t => reloj - t.nace >= t.dura);
      for (const t of aterrizan) {
        e = { ...e, aire: e.aire.filter(x => x.uid !== t.uid), racha: 0, fallos: [...e.fallos, { ej: t.ej, crit: t.crit, elegida: null, ronda: p.ronda }] };
        e = evento(e, {
          tipo: 'aterriza', en: ahora, ej: t.ej, crit: t.crit, caja: null, correcta: ejemplarDe(p.coleccion, t.ej).rasgos[t.crit] ?? undefined,
          dorada: t.dorada, lupa: t.lupa, desafio: t.desafio, progreso: 1, carril: t.carril,
        });
        if (t.desafio !== null) cobros[t.desafio] += PUNTOS_DESAFIO;
      }
    }
    if (e.reloj >= e.proxima && e.aire.length < RITMO[p.tramo].maxAire && e.cola.length > 0) {
      e = sacar(p, e, azar, ++uid, ahora);
    }
    // Por si una ronda muy larga gastara la lista: otra tanda
    if (e.cola.length < BLOQUE) e = { ...e, cola: [...e.cola, ...secuencias(p, criterioActual(p), azar)[i]] };
    equipos[i] = e;
  }
  for (const i of [0, 1] as const) if (cobros[i] > 0) equipos[i] = cobrarDesafio(equipos[i], cobros[i], ahora);
  const q: PartidaCajon = { ...p, ahora, uid, semilla: semilla(), equipos };
  return ahora - q.inicioRonda >= duracionDeRonda(q) ? terminarRonda(q) : q;
}

function cobrarDesafio(e: EquipoCajon, puntos: number, ahora: number): EquipoCajon {
  return evento({ ...e, puntos: e.puntos + puntos }, { tipo: 'desafioCobrado', en: ahora, puntos });
}

function clasificar(p: PartidaCajon, i: IndiceEquipo, valor: string, uid?: number): PartidaCajon {
  if (p.fase !== 'cayendo' || parado(p, i)) return p;
  let e = p.equipos[i];
  const t = uid !== undefined ? e.aire.find(x => x.uid === uid) : delantera(e);
  if (!t) return p;
  const crit = criterioDe(p.coleccion, t.crit);
  if (!crit.cajas.some(c => c.valor === valor)) return p;
  const correcta = ejemplarDe(p.coleccion, t.ej).rasgos[t.crit];
  if (correcta == null) return p;
  const progreso = progresoDe(e, t);
  e = { ...e, aire: e.aire.filter(x => x.uid !== t.uid) };
  const equipos = [...p.equipos] as [EquipoCajon, EquipoCajon];
  const base = { en: p.ahora, ej: t.ej, crit: t.crit, caja: valor, correcta, dorada: t.dorada, lupa: t.lupa, desafio: t.desafio, progreso, carril: t.carril };
  if (correcta === valor) {
    let puntos: number;
    let racha = e.racha;
    if (t.desafio !== null) { racha += 1; puntos = PUNTOS_DESAFIO; }
    else if (t.lupa) puntos = 1;
    else { racha += 1; puntos = puntosDeAcierto(t.dorada, racha) * (enTurbo(p) ? 2 : 1); }
    const listo = p.desafio && p.ronda <= 3 && !e.desafioListo && racha > e.racha && racha % RACHA_DESAFIO === 0;
    e = {
      ...e, racha, mejorRacha: Math.max(e.mejorRacha, racha), puntos: e.puntos + puntos, desafioListo: e.desafioListo || listo,
      aciertos: [...e.aciertos, { ej: t.ej, crit: t.crit, puntos, dorada: t.dorada }],
    };
    equipos[i] = evento(e, { ...base, tipo: 'acierto', puntos, desafioListo: listo, racha });
  } else {
    // La fallada vuelve dos tarjetas después, con una lupa (una sola vez; un desafío no vuelve)
    const cola = !t.lupa && t.desafio === null
      ? [...e.cola.slice(0, 1), { ej: t.ej, crit: t.crit, dorada: false, lupa: true, desafio: null }, ...e.cola.slice(1)]
      : e.cola;
    e = { ...e, racha: 0, paradoHasta: p.ahora + PARADA_FALLO, cola, fallos: [...e.fallos, { ej: t.ej, crit: t.crit, elegida: valor, ronda: p.ronda }] };
    equipos[i] = evento(e, { ...base, tipo: 'fallo' });
    if (t.desafio !== null) equipos[t.desafio] = cobrarDesafio(equipos[t.desafio], PUNTOS_DESAFIO, p.ahora);
  }
  return { ...p, equipos };
}

function desafiar(p: PartidaCajon, i: IndiceEquipo): PartidaCajon {
  if (p.fase !== 'cayendo' || !p.equipos[i].desafioListo) return p;
  const j = otroEquipo(i);
  const crit = criterioActual(p);
  const doradas = p.coleccion.doradas.filter(d => d.criterio === crit.id).map(d => d.ejemplar);
  if (doradas.length === 0) return p;
  const rival = p.equipos[j];
  const nuevas = doradas.filter(ej => !rival.vistas.includes(claveDe(ej, crit.id)));
  const { azar, semilla } = azarConSemilla(p.semilla);
  const lista = nuevas.length > 0 ? nuevas : doradas;
  const ej = lista[Math.floor(azar() * lista.length)];
  const equipos = [...p.equipos] as [EquipoCajon, EquipoCajon];
  equipos[i] = evento({ ...p.equipos[i], desafioListo: false }, { tipo: 'desafioEnviado', en: p.ahora, ej, crit: crit.id });
  equipos[j] = evento({ ...rival, cola: [{ ej, crit: crit.id, dorada: true, lupa: false, desafio: i }, ...rival.cola] }, { tipo: 'desafioRecibido', en: p.ahora, desafio: i });
  return { ...p, semilla: semilla(), equipos };
}

/** Las tarjetas del repaso entre rondas: las falladas o aterrizadas de esta ronda, primero las de los dos equipos. */
export function repasoDeRonda(p: PartidaCajon, ronda = p.ronda): ItemEntre[] {
  const de = (i: IndiceEquipo) => new Set(p.equipos[i].fallos.filter(f => f.ronda === ronda).map(f => claveDe(f.ej, f.crit)));
  const a = de(0), b = de(1);
  const todas = [...new Set([...a, ...b])];
  const items = todas.map(k => {
    const [ej, crit] = k.split('|');
    return { ej, crit, veces: (a.has(k) && b.has(k) ? 2 : 1) as 1 | 2 };
  });
  return items.sort((x, y) => y.veces - x.veces).slice(0, MAX_ENTRE);
}

function terminarRonda(p: PartidaCajon): PartidaCajon {
  if (p.fase !== 'cayendo') return p;
  const vaciar = (e: EquipoCajon): EquipoCajon => ({ ...e, aire: [], cola: [], desafioListo: false, paradoHasta: 0, proxima: e.reloj });
  const equipos: [EquipoCajon, EquipoCajon] = [vaciar(p.equipos[0]), vaciar(p.equipos[1])];
  // Un Desafío que el rival ha cogido con el dedo y no ha clasificado antes del final, para quien lo mandó: sujetarlo
  // no lo anula. El que sigue cayendo sin tocar o aún no ha salido no cuenta para nadie (no ha tenido tiempo).
  for (const i of [0, 1] as const) {
    for (const t of p.equipos[i].aire) {
      if (t.desafio !== null && (t.cogida || t.retenida > 0)) equipos[t.desafio] = cobrarDesafio(equipos[t.desafio], PUNTOS_DESAFIO, p.ahora);
    }
  }
  const q: PartidaCajon = { ...p, equipos };
  // Tras la relámpago, directos a la balanza
  if (p.ronda === 4) return aLaBalanza(q);
  return { ...q, fase: 'entre', entre: repasoDeRonda(q) };
}

export const quienGana = (p: PartidaCajon): IndiceEquipo[] => {
  const [a, b] = [p.equipos[0].puntos, p.equipos[1].puntos];
  return a === b ? [0, 1] : a > b ? [0] : [1];
};

function aLaBalanza(p: PartidaCajon): PartidaCajon {
  return { ...p, fase: 'balanza', ganador: quienGana(p) };
}

function seguir(p: PartidaCajon): PartidaCajon {
  if (p.fase !== 'entre') return p;
  if (p.ronda >= 3) {
    // Toda la clase: sin balanza, al final
    if (p.solo) return { ...p, fase: 'fin', ganador: [0] };
    // Empate tras la tercera: ronda relámpago de 30 s, sin desafíos
    if (p.ronda === 3 && p.equipos[0].puntos === p.equipos[1].puntos) {
      return { ...p, ronda: 4, fase: 'intro', finFase: p.ahora + INTRO, entre: [] };
    }
    return aLaBalanza(p);
  }
  const ronda = p.ronda + 1;
  const cambio = ronda === 3 && p.coleccion.criterios.length > 1;
  return { ...p, ronda, fase: 'intro', finFase: p.ahora + (cambio ? INTRO_CAMBIO : INTRO), entre: [] };
}

function coger(p: PartidaCajon, i: IndiceEquipo, uid: number, si: boolean): PartidaCajon {
  if (p.fase !== 'cayendo') return p;
  const e = p.equipos[i];
  if (!e.aire.some(t => t.uid === uid)) return p;
  const equipos = [...p.equipos] as [EquipoCajon, EquipoCajon];
  equipos[i] = { ...e, aire: e.aire.map(t => (t.uid === uid ? { ...t, cogida: si } : t)) };
  return { ...p, equipos };
}

export function reducirCajon(p: PartidaCajon, a: AccionCajon): PartidaCajon {
  // Con toda la clase, el equipo 1 no juega
  if (p.solo && 'equipo' in a && a.equipo === 1) return p;
  switch (a.tipo) {
    case 'tick': return tick(p, a.ahora);
    case 'clasificar': return clasificar(p, a.equipo, a.caja, a.uid);
    case 'coger': return coger(p, a.equipo, a.uid, true);
    case 'soltar': return coger(p, a.equipo, a.uid, false);
    case 'desafiar': return desafiar(p, a.equipo);
    case 'seguir': return seguir(p);
    case 'terminarRonda': return terminarRonda(p);
    case 'fin': return p.fase === 'balanza' ? { ...p, fase: 'fin' } : p;
  }
}

/* ── Para el final ── */

/** Lo fallado de un equipo para el «Repaso» del final: las más recientes primero, sin repetir. */
export function falladasDe(p: PartidaCajon, i: IndiceEquipo, max = 5): { ej: string; crit: string }[] {
  const vistas = new Set<string>();
  const out: { ej: string; crit: string }[] = [];
  for (let k = p.equipos[i].fallos.length - 1; k >= 0 && out.length < max; k--) {
    const f = p.equipos[i].fallos[k];
    const clave = claveDe(f.ej, f.crit);
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    out.push({ ej: f.ej, crit: f.crit });
  }
  return out;
}

/** «col|ej|crit» de todo lo fallado por los dos equipos, para «Revancha con las difíciles». */
export function dificilesDePartida(p: PartidaCajon): string[] {
  const out = new Set<string>();
  for (const e of p.equipos) for (const f of e.fallos) out.add(`${p.coleccion.id}|${f.ej}|${f.crit}`);
  return [...out];
}
