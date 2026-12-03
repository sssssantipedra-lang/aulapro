/**
 * «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4), el tercer juego de Lengua castellana: la
 * partida como reductor puro con semilla. Cada equipo engancha vagones con palabras detrás de su locomotora y los lanza
 * por el puente; los enganches que no concuerdan se sueltan y lo de detrás cae al barranco. La frase que llega a la
 * estación se convierte en una escena. Lo que se aprende es la mecánica: elegir entre «come» y «comen», «los» y «las»,
 * «cocinó» y «cocinará» con «Mañana», **es** la concordancia.
 *
 * - **La comprobación por rasgos** está en `trenFrase.ts` (`analizar`, `explicar`, las consignas); **las manos**, en
 *   `trenManos.ts` (la semilla, los vagones compatibles y las trampas, que nunca forman una frase correcta).
 * - **Una ronda**: el cartel con la consigna (la misma para los dos), construir (45, 60 o 90 s), salir con «¡Vámonos!»
 *   (o al acabar el tiempo), el puente (los dos trenes a la vez) y la estación. Cuando un equipo sale con una frase
 *   buena y completa, al otro le quedan como mucho 15 s (20 s en 1.º a 4.º); si sale con cualquier cosa, el otro
 *   conserva su tiempo: salir a lo loco no le quita tiempo a quien piensa.
 * - **«¿Pasa?»**: si el puente no reconoce el orden pero no hay ningún error de concordancia, el tren espera a que el
 *   docente decida con ✓ o ✗. En la estación, el docente puede «Dar por buena» una frase que el puente ha partido.
 * - **Billetes**: 1 por vagón que cruza si lo que cruza es oración completa (el dorado, 3); +2 si cruza entero y cumple
 *   la consigna; «Frase más divertida», +1 (una vez por ronda, a un equipo). La última ronda, «Tren expreso», vale el
 *   doble; si antes de ella un equipo va 6 o más por detrás, su mano trae dos dorados. Empate: una ronda más de 45 s.
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla, unoDe, type Azar } from './azar';
import type { IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';
import {
  analizar, cumpleConsigna, explicar, fraseEscrita, notaConsigna, textoFalta,
  type Analisis, type EstadoFrase, type IdConsigna, type Vagon,
} from './trenFrase';
import { consignasDe, idsDeMano, manosDeRonda, type Mano } from './trenManos';

export type { IndiceEquipo } from './equipos';
export { analizar, explicar } from './trenFrase';

/** El cartel de cada ronda (la consigna). */
export const INTRO = 2600;
/** Lo que le queda como mucho a un equipo cuando el otro sale con una frase buena y completa. */
export const TOPE: Readonly<Record<Tramo, number>> = { p12: 20_000, p34: 20_000, p56: 15_000, e12: 15_000, e34: 15_000 };
/** Lo que tarda cada vagón en cruzar el puente. */
export const PASO_PUENTE: Readonly<Record<Tramo, number>> = { p12: 450, p34: 330, p56: 300, e12: 380, e34: 600 };
/** Antes de cruzar (la locomotora silba) y después (lo de detrás cae, la estación se prepara). */
export const ANTES_PUENTE = 700;
export const DESPUES_PUENTE = 1500;
/** Lo que espera «Seguir» en la estación: que se lea la frase y se vea la escena. */
export const ESTACION_MIN = 2500;
/** El tiempo de la ronda de desempate. */
export const TIEMPO_DESEMPATE = 45_000;
/** Cuánto vale el vagón dorado. */
export const VALOR_DORADO = 3;
/** Lo que hay que ir por detrás para la remontada (dos dorados en el Tren expreso). */
export const REMONTADA = 6;
export const RONDAS = [3, 5, 7] as const;
export const TIEMPOS = [45_000, 60_000, 90_000] as const;

export type FaseTren = 'intro' | 'construir' | 'puente' | 'estacion' | 'fin';
export type EstadoEquipo = 'construyendo' | 'salido' | 'duda';

export interface ResultadoRonda {
  /** Lo que suma la ronda (con el expreso y la frase más divertida). */
  billetes: number;
  /** Cuántos vagones cruzan el puente. */
  cruzan: number;
  /** Cruza entero y es una frase buena. */
  entero: boolean;
  /** Lo que cruza cuenta (es oración completa). */
  cuenta: boolean;
  consigna: boolean;
  dorados: number;
  graciosa: boolean;
  porBuena: boolean;
  /** La frase que cruza, escrita (con mayúscula y punto), si cuenta. */
  frase: string;
  estado: EstadoFrase | 'rechazada' | 'vacio';
  expreso: boolean;
}

/** Un enganche que se soltó, para el «Repaso»: lo que estaba mal, lo bueno y la regla. */
export interface FalladaTren { id: string; mala: string; buena: string; regla: string }

export type TipoEventoTren = 'engancha' | 'suelta' | 'mueve' | 'sale' | 'tope' | 'duda' | 'decidido' | 'buena' | 'graciosa' | 'lleno';
export interface EventoTren { n: number; tipo: TipoEventoTren; en: number; uid?: number }

export interface EquipoTren {
  mano: Mano;
  /** Los vagones del tren, en orden (uids). */
  tren: number[];
  estado: EstadoEquipo;
  /** Cuándo se acaba su tiempo de construir. */
  limite: number;
  salioEn: number | null;
  /** Ya se le ha puesto el tope porque el otro salió con una frase buena. */
  tope: boolean;
  analisis: Analisis | null;
  /** La decisión del docente en «¿Pasa?». */
  decision: boolean | null;
  resultado: ResultadoRonda | null;
  total: number;
  resultados: ResultadoRonda[];
  falladas: FalladaTren[];
  evento: EventoTren | null;
}

export interface PartidaTren {
  tramo: Tramo;
  /** «Toda la clase»: juega solo el equipo 0, contra el récord del dispositivo. */
  solo: boolean;
  semilla: number;
  ahora: number;
  fase: FaseTren;
  finFase: number;
  /** El foco elegido («mezcla» o una consigna). */
  foco: string;
  /** La consigna de cada ronda. */
  consignas: IdConsigna[];
  ronda: number;
  nRondas: number;
  /** El tiempo para construir (ms). */
  tiempo: number;
  /** La ronda que se juega es la de desempate. */
  desempate: boolean;
  /** La «Frase más divertida» está encendida; `graciosa`, a quién se le dio en esta ronda. */
  conGraciosa: boolean;
  graciosa: IndiceEquipo | null;
  equipos: [EquipoTren, EquipoTren];
  /** Lo que ya ha salido (no se repite). */
  evitar: string[];
  /** «Revancha con las difíciles»: lo que se prefiere, una ronda de cada tres. */
  revancha: string[];
  ganador: IndiceEquipo[] | null;
}

export type AccionTren =
  | { tipo: 'tick'; ahora: number }
  /** De la mano al final del tren. */
  | { tipo: 'enganchar'; equipo: IndiceEquipo; uid: number }
  /** Del tren a la mano. */
  | { tipo: 'soltar'; equipo: IndiceEquipo; uid: number }
  /** Mueve un vagón del tren a otro sitio del tren (o lo engancha en ese sitio, si estaba en la mano). */
  | { tipo: 'mover'; equipo: IndiceEquipo; uid: number; a: number }
  | { tipo: 'vamonos'; equipo: IndiceEquipo }
  /** El docente, en «¿Pasa?». */
  | { tipo: 'decidir'; equipo: IndiceEquipo; vale: boolean }
  /** El docente, en la estación: da por buena una frase que el puente ha partido o rechazado. */
  | { tipo: 'darPorBuena'; equipo: IndiceEquipo }
  /** El docente: «Frase más divertida» (+1, una vez por ronda). */
  | { tipo: 'graciosa'; equipo: IndiceEquipo }
  /** De la estación a la ronda siguiente (o al final). */
  | { tipo: 'seguir' }
  /** El docente termina la construcción: todos salen con lo que tienen. */
  | { tipo: 'terminarRonda' };

/* ── Consultas ── */

export const jugadores = (p: PartidaTren): IndiceEquipo[] => (p.solo ? [0] : [0, 1]);
export const vagonDe = (m: Mano, uid: number): Vagon => m.vagones.find(v => v.uid === uid)!;
export const vagonesDelTren = (e: EquipoTren): Vagon[] => e.tren.map(u => vagonDe(e.mano, u));
export const enLaMano = (e: EquipoTren): Vagon[] => e.mano.vagones.filter(v => !e.tren.includes(v.uid));
/** El Tren expreso: la última ronda (sin contar el desempate), que vale el doble. */
export const esExpreso = (p: PartidaTren): boolean => !p.desempate && p.ronda === p.nRondas - 1;
/** Si el equipo puede tocar su tren ahora. */
export const puedeConstruir = (p: PartidaTren, i: IndiceEquipo): boolean =>
  p.fase === 'construir' && p.equipos[i].estado === 'construyendo' && (!p.solo || i === 0);
/** El momento en que cruza el último vagón de un equipo (desde el principio del puente). */
export const duracionPuente = (p: PartidaTren): number => {
  const largo = Math.max(1, ...jugadores(p).map(i => p.equipos[i].tren.length));
  return ANTES_PUENTE + largo * PASO_PUENTE[p.tramo] + DESPUES_PUENTE;
};

/* ── Los billetes ── */

/** Lo que vale un vagón que cruza. */
const valor = (v: Vagon) => (v.dorado ? VALOR_DORADO : 1);

/** El resultado de un equipo al cruzar: lo que cruza, si cuenta y los billetes. */
export function puntuar(e: EquipoTren, p: Pick<PartidaTren, 'tramo'> & { expreso: boolean }, porBuena = false): ResultadoRonda {
  const vs = vagonesDelTren(e);
  const a = e.analisis ?? analizar(vs, e.mano.reglas);
  const base: ResultadoRonda = {
    billetes: 0, cruzan: 0, entero: false, cuenta: false, consigna: false, dorados: 0, graciosa: false, porBuena,
    frase: '', estado: a.estado, expreso: p.expreso,
  };
  if (vs.length === 0) return { ...base, estado: 'vacio' };
  // Entero; partido (cruza lo de delante, que cuenta si es oración completa); incompleto (cruza, pero no es frase)
  const entero = porBuena || a.estado === 'ok' || (a.estado === 'duda' && e.decision === true);
  if (!entero && a.estado !== 'error' && a.estado !== 'incompleta') return { ...base, estado: 'rechazada' };
  const cruzan = entero || a.estado === 'incompleta' ? vs.length : a.error!.en;
  const cuenta = entero || (a.estado === 'error' && cruzan > 0 && analizar(vs.slice(0, cruzan), e.mano.reglas).estado === 'ok');
  const pasan = vs.slice(0, cruzan);
  // La consigna se mira siempre en el tren, también si el docente lo da por bueno: dar por buena una frase no regala
  // los dos billetes de la consigna (si no, engancharlo todo y esperar a que el docente la acepte ganaba a pensar)
  const comoBuena = porBuena && a.estado !== 'ok' && a.estado !== 'duda' ? { ...a, estado: 'duda' as const } : a;
  const consigna = entero && cumpleConsigna(e.mano.consigna, vs, comoBuena, e.mano.reglas);
  const suma = cuenta ? pasan.reduce((n, v) => n + valor(v), 0) + (consigna ? 2 : 0) : 0;
  return {
    ...base, cruzan, entero, cuenta, consigna, dorados: cuenta ? pasan.filter(v => v.dorado).length : 0,
    billetes: suma * (p.expreso ? 2 : 1), frase: cuenta ? fraseEscrita(pasan, e.mano.reglas) : '',
  };
}

/* ── La partida ── */

export interface OpcionesTren {
  tramo: Tramo;
  /** «mezcla» o una consigna del tramo. */
  foco: string;
  rondas: number;
  /** El tiempo para construir (ms). */
  tiempo: number;
  semilla: number;
  solo?: boolean;
  graciosa?: boolean;
  /** Lo visto hace poco en el dispositivo (se evita). */
  vistos?: readonly string[];
  /** «Revancha con las difíciles». */
  revancha?: readonly string[];
}

/** Las consignas de la partida: la elegida en todas, o de la mezcla, sin repetir seguidas. */
function planConsignas(tramo: Tramo, foco: string, n: number, azar: Azar): IdConsigna[] {
  const todas = consignasDe(tramo);
  if (todas.includes(foco as IdConsigna)) return Array(n).fill(foco);
  const out: IdConsigna[] = [];
  let bolsa: IdConsigna[] = [];
  while (out.length < n) {
    if (bolsa.length === 0) bolsa = [...todas];
    const posibles = bolsa.filter(c => c !== out[out.length - 1]);
    const c = unoDe(azar, posibles.length > 0 ? posibles : bolsa);
    bolsa = bolsa.filter(x => x !== c);
    out.push(c);
  }
  return out;
}

const equipoVacio = (mano: Mano): EquipoTren => ({
  mano, tren: [], estado: 'construyendo', limite: 0, salioEn: null, tope: false, analisis: null, decision: null,
  resultado: null, total: 0, resultados: [], falladas: [], evento: null,
});

export function nuevaPartidaTren(o: OpcionesTren): PartidaTren {
  const { azar, semilla } = azarConSemilla(o.semilla);
  const consignas = planConsignas(o.tramo, o.foco, o.rondas, azar);
  const p0: PartidaTren = {
    tramo: o.tramo, solo: !!o.solo, semilla: semilla(), ahora: 0, fase: 'intro', finFase: INTRO, foco: o.foco, consignas,
    ronda: 0, nRondas: o.rondas, tiempo: o.tiempo, desempate: false, conGraciosa: !!o.graciosa, graciosa: null,
    equipos: [equipoVacio(null as unknown as Mano), equipoVacio(null as unknown as Mano)],
    evitar: [...(o.vistos ?? [])], revancha: [...(o.revancha ?? [])], ganador: null,
  };
  return empezarRonda(p0, 0, false);
}

/** Reparte las manos de una ronda y pone el cartel. */
function empezarRonda(p: PartidaTren, ronda: number, desempate: boolean): PartidaTren {
  const { azar, semilla } = azarConSemilla(p.semilla);
  const ultima = !desempate && ronda === p.nRondas - 1;
  // La remontada: en el Tren expreso, dos dorados para quien va 6 o más por detrás
  const [a, b] = [p.equipos[0].total, p.equipos[1].total];
  const dorados: [number, number] = ultima && !p.solo ? [b - a >= REMONTADA ? 2 : 1, a - b >= REMONTADA ? 2 : 1] : [1, 1];
  const consigna = desempate ? unoDe(azar, consignasDe(p.tramo)) : p.consignas[ronda];
  const prefer = p.revancha.length > 0 && ronda % 3 === 0 ? new Set(p.revancha) : new Set<string>();
  const [m0, m1] = manosDeRonda(p.tramo, consigna, azar, { evitar: new Set(p.evitar), prefer, dorados });
  const nuevo = (e: EquipoTren, mano: Mano): EquipoTren => ({
    ...e, mano, tren: [], estado: 'construyendo', limite: 0, salioEn: null, tope: false, analisis: null, decision: null, resultado: null,
  });
  const equipos: [EquipoTren, EquipoTren] = [nuevo(p.equipos[0], m0), nuevo(p.equipos[1], m1)];
  const evitar = [...p.evitar, ...idsDeMano(m0), ...idsDeMano(m1)].slice(-80);
  return {
    ...p, semilla: semilla(), ronda, desempate, equipos, evitar, graciosa: null,
    consignas: desempate ? [...p.consignas, m0.consigna] : p.consignas.map((c, k) => (k === ronda ? m0.consigna : c)),
    fase: 'intro', finFase: p.ahora + INTRO,
  };
}

const conEvento = (e: EquipoTren, ev: Omit<EventoTren, 'n'>): EquipoTren => ({ ...e, evento: { n: (e.evento?.n ?? 0) + 1, ...ev } });

function conEquipo(p: PartidaTren, i: IndiceEquipo, e: EquipoTren): PartidaTren {
  const equipos: [EquipoTren, EquipoTren] = i === 0 ? [e, p.equipos[1]] : [p.equipos[0], e];
  return { ...p, equipos };
}

/** Un equipo sale: se mira su tren y, si es una frase buena, al otro le queda el tope. */
function salir(p: PartidaTren, i: IndiceEquipo): PartidaTren {
  const e = p.equipos[i];
  if (e.estado !== 'construyendo') return p;
  const analisis = analizar(vagonesDelTren(e), e.mano.reglas);
  const estado: EstadoEquipo = analisis.estado === 'duda' ? 'duda' : 'salido';
  let q = conEquipo(p, i, conEvento({ ...e, estado, salioEn: p.ahora, analisis }, { tipo: analisis.estado === 'duda' ? 'duda' : 'sale', en: p.ahora }));
  const o: IndiceEquipo = i === 0 ? 1 : 0;
  const otro = q.equipos[o];
  if (!p.solo && analisis.estado === 'ok' && otro.estado === 'construyendo' && !otro.tope) {
    const limite = Math.min(otro.limite, p.ahora + TOPE[p.tramo]);
    q = conEquipo(q, o, conEvento({ ...otro, limite, tope: true }, { tipo: 'tope', en: p.ahora }));
  }
  return alPuente(q);
}

/** Cuando han salido todos (y el docente ha decidido los «¿Pasa?»), los trenes cruzan. */
function alPuente(p: PartidaTren): PartidaTren {
  if (p.fase !== 'construir' || !jugadores(p).every(i => p.equipos[i].estado === 'salido')) return p;
  const expreso = esExpreso(p);
  const equipos = ([0, 1] as const).map(i => {
    const e = p.equipos[i];
    if (p.solo && i === 1) return e;
    const resultado = puntuar(e, { tramo: p.tramo, expreso });
    return { ...e, resultado, falladas: [...e.falladas, ...falladasDe(e)] };
  }) as [EquipoTren, EquipoTren];
  const q = { ...p, equipos };
  return { ...q, fase: 'puente', finFase: p.ahora + duracionPuente(q) };
}

/** Lo que se ha fallado en un tren (el enganche que se soltó, o lo que falta), para el «Repaso». */
function falladasDe(e: EquipoTren): FalladaTren[] {
  const vs = vagonesDelTren(e);
  const a = e.analisis;
  if (!a || vs.length === 0) return [];
  if (a.estado === 'error') {
    const x = explicar(vs, a, e.mano.reglas);
    return x ? [{ id: `${e.mano.id}|${a.error!.tipo}|${x.mala}`, mala: x.mala, buena: x.buena, regla: x.regla }] : [];
  }
  if (a.estado === 'incompleta') {
    // Sin punto y con el hueco marcado: «En el río la …», no «En el río la.»
    const mala = `${fraseEscrita(vs, e.mano.reglas).replace(/[.?]$/, '')} …`;
    return [{ id: `${e.mano.id}|falta|${a.falta}`, mala, buena: '', regla: textoFalta(a.falta, vs) }];
  }
  return [];
}

/** Al acabar la estación: la ronda suma y se pasa a la siguiente, al desempate o al final. */
function seguir(p: PartidaTren): PartidaTren {
  if (p.fase !== 'estacion' || p.ahora < p.finFase) return p;
  const equipos = ([0, 1] as const).map(i => {
    const e = p.equipos[i];
    const r = e.resultado;
    if (!r || (p.solo && i === 1)) return e;
    return { ...e, total: e.total + r.billetes, resultados: [...e.resultados, r] };
  }) as [EquipoTren, EquipoTren];
  const q = { ...p, equipos };
  if (!q.desempate && q.ronda + 1 < q.nRondas) return empezarRonda(q, q.ronda + 1, false);
  if (!q.solo && !q.desempate && q.equipos[0].total === q.equipos[1].total) {
    return empezarRonda({ ...q, tiempo: Math.min(q.tiempo, TIEMPO_DESEMPATE) }, q.ronda + 1, true);
  }
  return { ...q, fase: 'fin', ganador: ganadorDe(q) };
}

export const ganadorDe = (p: PartidaTren): IndiceEquipo[] => {
  if (p.solo) return [0];
  const [a, b] = [p.equipos[0].total, p.equipos[1].total];
  return a === b ? [0, 1] : a > b ? [0] : [1];
};

/* ── El tiempo ── */

function tick(p0: PartidaTren, ahora: number): PartidaTren {
  let p: PartidaTren = { ...p0, ahora };
  if (p.fase === 'intro') {
    if (ahora < p.finFase) return p;
    const equipos = p.equipos.map(e => ({ ...e, limite: ahora + p.tiempo })) as [EquipoTren, EquipoTren];
    return { ...p, fase: 'construir', equipos };
  }
  if (p.fase === 'construir') {
    for (const i of jugadores(p)) if (p.equipos[i].estado === 'construyendo' && ahora >= p.equipos[i].limite) p = salir(p, i);
    return p;
  }
  if (p.fase === 'puente') return ahora >= p.finFase ? { ...p, fase: 'estacion', finFase: ahora + ESTACION_MIN } : p;
  return p;
}

/* ── El reductor ── */

export function reducirTren(p: PartidaTren, a: AccionTren): PartidaTren {
  switch (a.tipo) {
    case 'tick': return tick(p, a.ahora);
    case 'seguir': return seguir(p);
    case 'terminarRonda': {
      if (p.fase === 'intro') return reducirTren(tick({ ...p, finFase: p.ahora }, p.ahora), a);
      if (p.fase !== 'construir') return p;
      let q = p;
      for (const i of jugadores(p)) q = salir(q, i);
      return q;
    }
    case 'decidir': {
      const e = p.equipos[a.equipo];
      if (p.fase !== 'construir' || e.estado !== 'duda') return p;
      const q = conEquipo(p, a.equipo, conEvento({ ...e, estado: 'salido', decision: a.vale }, { tipo: 'decidido', en: p.ahora }));
      // Una frase que el docente da por buena cuenta como buena también para el tope del otro equipo
      const o: IndiceEquipo = a.equipo === 0 ? 1 : 0;
      const otro = q.equipos[o];
      if (a.vale && !p.solo && otro.estado === 'construyendo' && !otro.tope) {
        return alPuente(conEquipo(q, o, conEvento({ ...otro, limite: Math.min(otro.limite, p.ahora + TOPE[p.tramo]), tope: true }, { tipo: 'tope', en: p.ahora })));
      }
      return alPuente(q);
    }
    case 'darPorBuena': {
      const e = p.equipos[a.equipo];
      if (p.fase !== 'estacion' || !e.resultado || e.resultado.entero || e.tren.length === 0) return p;
      const r = puntuar(e, { tramo: p.tramo, expreso: e.resultado.expreso }, true);
      const resultado = { ...r, graciosa: e.resultado.graciosa, billetes: r.billetes + (e.resultado.graciosa ? 1 : 0) };
      return conEquipo(p, a.equipo, conEvento({ ...e, resultado }, { tipo: 'buena', en: p.ahora }));
    }
    case 'graciosa': {
      const e = p.equipos[a.equipo];
      if (p.fase !== 'estacion' || !p.conGraciosa || p.solo || p.graciosa !== null || !e.resultado?.cuenta) return p;
      const resultado = { ...e.resultado, graciosa: true, billetes: e.resultado.billetes + 1 };
      return { ...conEquipo(p, a.equipo, conEvento({ ...e, resultado }, { tipo: 'graciosa', en: p.ahora })), graciosa: a.equipo };
    }
    default: break;
  }
  const i = a.equipo;
  if (!puedeConstruir(p, i)) return p;
  const e = p.equipos[i];
  if (a.tipo === 'vamonos') return salir(p, i);
  if (!e.mano.vagones.some(v => v.uid === a.uid)) return p;
  if (a.tipo === 'enganchar') {
    if (e.tren.includes(a.uid)) return p;
    if (e.tren.length >= e.mano.max) return conEquipo(p, i, conEvento(e, { tipo: 'lleno', en: p.ahora, uid: a.uid }));
    return conEquipo(p, i, conEvento({ ...e, tren: [...e.tren, a.uid] }, { tipo: 'engancha', en: p.ahora, uid: a.uid }));
  }
  if (a.tipo === 'soltar') {
    if (!e.tren.includes(a.uid)) return p;
    return conEquipo(p, i, conEvento({ ...e, tren: e.tren.filter(u => u !== a.uid) }, { tipo: 'suelta', en: p.ahora, uid: a.uid }));
  }
  // mover
  const sin = e.tren.filter(u => u !== a.uid);
  if (!e.tren.includes(a.uid) && e.tren.length >= e.mano.max) return conEquipo(p, i, conEvento(e, { tipo: 'lleno', en: p.ahora, uid: a.uid }));
  const k = Math.max(0, Math.min(sin.length, a.a));
  const tren = [...sin.slice(0, k), a.uid, ...sin.slice(k)];
  if (tren.join() === e.tren.join()) return p;
  return conEquipo(p, i, conEvento({ ...e, tren }, { tipo: e.tren.includes(a.uid) ? 'mueve' : 'engancha', en: p.ahora, uid: a.uid }));
}

/* ── Lo que queda de la partida ── */

/** Las manos difíciles de la partida (las que se partieron o no llegaron enteras), para la revancha. */
export function dificilesDePartida(p: PartidaTren): string[] {
  const ids = new Set<string>();
  for (const i of jugadores(p)) for (const f of p.equipos[i].falladas) ids.add(f.id.split('|').slice(0, -2).join('|'));
  return [...ids].flatMap(id => (id.startsWith('e12') || id.startsWith('e34') ? [id] : idsDesdeId(id)));
}

/** Los ids de lo que se evita o se prefiere desde el id de una mano de Primaria («p34|ayer|ser-pirata|buscar»). */
function idsDesdeId(id: string): string[] {
  const [, , nombre, verbo] = id.split('|');
  return [...(nombre ? [`n:${nombre}`] : []), ...(verbo ? [`v:${verbo}`] : [])];
}

/** Lo que ha salido (para no repetirlo en las partidas siguientes del dispositivo). */
export const vistosDePartida = (p: PartidaTren): string[] => [...new Set(p.evitar)].slice(-40);

/** Lo fallado de un equipo para el «Repaso» (sin repetir, los últimos primero), hasta `max`. */
export function falladasDeEquipo(p: PartidaTren, i: IndiceEquipo, max = 5): FalladaTren[] {
  const vistos = new Set<string>();
  const out: FalladaTren[] = [];
  for (const f of [...p.equipos[i].falladas].reverse()) {
    const k = `${f.mala}|${f.regla}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    out.push(f);
    if (out.length >= max) break;
  }
  return out;
}

/** La frase de la partida: la más larga que cruzó entera (de los dos equipos). */
export function fraseDeLaPartida(p: PartidaTren): { equipo: IndiceEquipo; frase: string } | null {
  let mejor: { equipo: IndiceEquipo; frase: string; largo: number } | null = null;
  for (const i of jugadores(p)) {
    for (const r of p.equipos[i].resultados) {
      if (!r.entero || !r.cuenta) continue;
      const largo = r.cruzan * 100 + r.frase.length;
      if (!mejor || largo > mejor.largo) mejor = { equipo: i, frase: r.frase, largo };
    }
  }
  return mejor ? { equipo: mejor.equipo, frase: mejor.frase } : null;
}

/** La nota de la consigna en la estación (la frase está bien pero no la cumple), o `null`. */
export function notaDeEstacion(e: EquipoTren): string | null {
  const vs = vagonesDelTren(e);
  if (!e.analisis || !e.resultado?.entero) return null;
  return notaConsigna(e.mano.consigna, vs, e.analisis, e.mano.reglas);
}
