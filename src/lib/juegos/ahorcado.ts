/**
 * «El ahorcado» (3-12-2026, docs/JUEGOS_DISENO.md, apartado 16): la partida como reductor puro con semilla. Cada equipo
 * descubre su palabra letra a letra a partir de su pista (un dibujo o una definición), colgado de un racimo de globos:
 *
 * - **Letra que está**: se descubren a la vez todas sus casillas, también las que llevan tilde o diéresis (la A
 *   descubre «á» y «à»; la U, «ü»). Lo que sale solo (espacio, guion, apóstrofo y el punt volat de la l·l) ya está.
 * - **Letra que no está**: revienta un globo y el teclado de ese equipo espera (`bloqueoTras`: el del tramo, el doble y
 *   el triple con fallos seguidos). Sin globos, el personaje aterriza en paracaídas y la palabra no da puntos.
 * - **«¡Lo sé!»**: el equipo escribe los huecos que faltan, en orden. Bien: puntos extra por las letras distintas que
 *   faltaban (como mucho `MAX_EXTRA_LO_SE`). Mal: dos globos y `BLOQUEO_LO_SE`. Cancelar no cuesta nada.
 * - **Puntos** de una palabra resuelta: `PUNTOS_PALABRA`, uno por globo que queda, lo de «¡Lo sé!», uno por «¡Primero!»
 *   y `PUNTOS_RACHA` en la tercera palabra seguida perfecta. Una palabra sin resolver, 0.
 * - **El tope del otro**: si un equipo resuelve, al otro le quedan `TOPE_RESUELVE` (20 s en Primaria, 15 s en ESO); si
 *   aterriza o se salta su palabra, `TOPE_ATERRIZA` (30 s y 25 s), más largo a propósito: dejarse caer no mete prisa.
 *   Si ya corría uno, se queda el más corto.
 * - **Remontada amable**: quien va `REMONTADA` puntos o más por detrás recibe su siguiente palabra con un globo más.
 * - **Final**: más puntos; si empatan, más palabras resueltas; si siguen, hasta `MAX_DESEMPATE` palabras de desempate a
 *   la vez, sin tope, y gana la primera que se resuelva.
 * - **Que nadie copie**: la palabra n.º k de cada equipo tiene la misma firma (`firmaAhorcado`) y nunca es la misma.
 * - **Individual** (`solo`): un panel, sin tope ni «¡Primero!», contra el récord del dispositivo (`ahorcadoAjustes.ts`).
 *
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`, que no corre en pausa): nada de
 * `Date.now()` aquí dentro.
 */
import { azarConSemilla } from './azar';
import { nuevoReparto, siguienteItem, type Reparto } from './bancos';
import { otroEquipo, type IndiceEquipo } from './equipos';
import { esEso, type Tramo } from './tramos';
import { TECLADO, letraBase, letrasDe, type EntradaAhorcado, type LenguaAhorcado } from './bancos/ahorcado/tipos';

export type { IndiceEquipo } from './equipos';

export const ID_AHORCADO = 'ahorcado';

/* ── Los tiempos y los puntos (se cambian aquí) ── */

/** El cartel «Palabra 3 de 7», con la pista ya a la vista y el teclado quieto. */
export const PREVIA = 1500;
/** Lo que espera el teclado de un equipo tras una letra que no está, por tramo. */
export const BLOQUEO_LETRA: Readonly<Record<Tramo, number>> = { p12: 1500, p34: 1200, p56: 1200, e12: 1000, e34: 1000 };
/** Tras `seguidos` letras falladas seguidas: el del tramo, el doble y el triple como mucho. */
export const bloqueoTras = (t: Tramo, seguidos: number): number => BLOQUEO_LETRA[t] * Math.max(1, Math.min(3, seguidos));
/** Lo que espera el teclado tras un «¡Lo sé!» fallado. */
export const BLOQUEO_LO_SE = 2500;
/** Los globos que cuesta un «¡Lo sé!» fallado. */
export const GLOBOS_LO_SE = 2;
/** Lo que le queda al otro equipo cuando uno resuelve su palabra (Primaria y ESO). */
export const TOPE_RESUELVE = { primaria: 20_000, eso: 15_000 } as const;
/** Lo que le queda al otro cuando uno aterriza o se salta su palabra: más, para que dejarse caer no meta prisa. */
export const TOPE_ATERRIZA = { primaria: 30_000, eso: 25_000 } as const;
export const topeResuelve = (t: Tramo): number => (esEso(t) ? TOPE_RESUELVE.eso : TOPE_RESUELVE.primaria);
export const topeAterriza = (t: Tramo): number => (esEso(t) ? TOPE_ATERRIZA.eso : TOPE_ATERRIZA.primaria);
/** Lo que se ven las tarjetas «La palabra» al acabar la ronda (o hasta «Seguir»). */
export const LA_PALABRA = 7000;
/** Lo que tarda el paracaídas en llegar al charco (para la pantalla). */
export const CAIDA = 1200;
/** Desde que se decide la partida hasta el final. */
export const CIERRE = 2500;
export const MAX_DESEMPATE = 3;
/** Los ítems recientes que se evitan. */
export const RECIENTES = 40;
export const PUNTOS_PALABRA = 3;
export const MAX_EXTRA_LO_SE = 5;
export const PUNTO_PRIMERO = 1;
/** Palabras seguidas perfectas (sin letra fallada ni «¡Lo sé!» fallado) para la racha, y lo que vale. */
export const RACHA = 3;
export const PUNTOS_RACHA = 2;
/** Puntos por detrás para el globo de ayuda. */
export const REMONTADA = 6;

/* ── La partida ── */

/**
 * El estado de la palabra de un equipo: `jugando` (tocando letras), `escribiendo` (dentro de «¡Lo sé!»), `resuelta`,
 * `aterriza` (sin globos), `cortada` (se acabó el tope) o `saltada` (la saltó el docente).
 */
export type EstadoPalabra = 'jugando' | 'escribiendo' | 'resuelta' | 'aterriza' | 'cortada' | 'saltada';

export const terminada = (s: EstadoPalabra): boolean => s !== 'jugando' && s !== 'escribiendo';

/** Una casilla del panel: el carácter tal como se escribe, la tecla que lo descubre (`null`: sale solo) y si se ve. */
export interface Casilla { char: string; tecla: string | null; visible: boolean }

export interface EquipoAhorcado {
  item: EntradaAhorcado | null;
  /** Los globos con que empezó la palabra (con el de ayuda) y los que quedan. */
  globosMax: number;
  globos: number;
  /** Las teclas probadas en esta palabra, en orden, y las que no estaban. */
  probadas: string[];
  falladas: string[];
  estado: EstadoPalabra;
  /** Lo escrito en «¡Lo sé!»: una tecla por hueco que falta, en orden. */
  escrito: string[];
  /** Hasta cuándo espera el teclado y cuánto dura esa espera (para la barra que se vacía). */
  bloqueoHasta: number;
  bloqueoMs: number;
  /** Letras falladas seguidas (una que está lo pone a 0). */
  seguidos: number;
  /** Cuándo cambió de estado por última vez (para la caída, la subida y las animaciones). */
  desde: number;
  /** «¡Lo sé!» fallados en esta palabra. */
  loSeMal: number;
  /** Si se resolvió con «¡Lo sé!»: las letras distintas que faltaban entonces. */
  conLoSe: number | null;
  /** Si la resolvió antes que el otro equipo. */
  primero: boolean;
  /** Si la palabra lleva el globo de ayuda (la remontada). */
  ayuda: boolean;
  /** Si esta palabra ha cerrado una racha. */
  conRacha: boolean;
  puntos: number;
  /** Lo que ha dado la palabra de esta ronda. */
  puntosPalabra: number;
  resueltas: number;
  /** Palabras perfectas seguidas. */
  racha: number;
  dados: string[];
  noResueltas: string[];
  /** Las letras que no estaban, por id de palabra (para el repaso). */
  fallosPorPalabra: Record<string, string[]>;
  /** En el desempate: si ha resuelto su palabra. */
  exito: boolean | null;
}

export type FaseAhorcado = 'previa' | 'juego' | 'palabra' | 'desempate' | 'cierre' | 'fin';

export type TipoEvento =
  | 'nueva' | 'acierto' | 'fallo' | 'loSe' | 'loSeMal' | 'resuelta' | 'primero' | 'racha' | 'aterriza' | 'cortada'
  | 'saltada' | 'tope' | 'ayuda' | 'desempate' | 'fin';

/**
 * Lo que la pantalla anima o dice: `equipo` (`null`, los dos), la tecla (`acierto`, `fallo`) y cuántas casillas
 * descubrió o cuántos globos reventaron (`cuantas`).
 */
export interface Evento { n: number; equipo: IndiceEquipo | null; tipo: TipoEvento; tecla?: string; cuantas?: number }

export interface PartidaAhorcado {
  lengua: LenguaAhorcado;
  tramo: Tramo;
  /** Las palabras de la partida. */
  objetivo: number;
  /** Los globos de cada palabra (sin el de ayuda). */
  globos: number;
  solo: boolean;
  items: readonly EntradaAhorcado[];
  reparto: Reparto;
  semilla: number;
  equipos: [EquipoAhorcado, EquipoAhorcado];
  /** La palabra de la partida (desde 1). En el desempate se queda en `objetivo`. */
  ronda: number;
  /**
   * `previa` (cartel, teclado quieto), `juego` (la ronda), `palabra` (las tarjetas «La palabra»), `desempate` (una
   * palabra de desempate en juego), `cierre` y `fin`.
   */
  fase: FaseAhorcado;
  desde: number;
  /** Cuándo se acaba el tope que corre (tiempo de juego) y por qué. */
  tope: number | null;
  topeMotivo: 'resuelve' | 'aterriza' | null;
  ahora: number;
  /** La palabra de desempate (0, ninguna). */
  desempate: number;
  ganador: IndiceEquipo[] | null;
  eventos: Evento[];
  nEvento: number;
}

export type AccionAhorcado =
  | { tipo: 'tick'; ahora: number }
  /** Una tecla del teclado del equipo: en `jugando`, prueba la letra; en `escribiendo`, la escribe en el siguiente hueco. */
  | { tipo: 'letra'; equipo: IndiceEquipo; tecla: string }
  | { tipo: 'loSe'; equipo: IndiceEquipo }
  | { tipo: 'borrar'; equipo: IndiceEquipo }
  | { tipo: 'cancelar'; equipo: IndiceEquipo }
  | { tipo: 'comprobar'; equipo: IndiceEquipo }
  /** Del docente (la franja del centro): la palabra de ese equipo queda sin resolver. */
  | { tipo: 'saltar'; equipo: IndiceEquipo }
  /** Del docente: pasa las tarjetas «La palabra» (Intro). */
  | { tipo: 'seguir' };

export interface OpcionesAhorcado {
  lengua: LenguaAhorcado;
  tramo: Tramo;
  /** Las palabras del tramo y del foco (`itemsDe(bancoAhorcado(lengua, tramo), tramo, foco)`). */
  items: readonly EntradaAhorcado[];
  semilla: number;
  /** Palabras por partida (5, 7 o 10). */
  palabras: number;
  /** Globos por palabra (5, 6 u 8). */
  globos: number;
  solo?: boolean;
  /** Lo visto en partidas anteriores (`leerVistos(ID_AHORCADO)`). */
  vistos?: readonly string[];
  /** «Revancha con las difíciles» (`dificilesDe(ID_AHORCADO)`). */
  revancha?: readonly string[];
}

const equipoNuevo = (): EquipoAhorcado => ({
  item: null, globosMax: 0, globos: 0, probadas: [], falladas: [], estado: 'jugando', escrito: [], bloqueoHasta: 0, bloqueoMs: 0,
  seguidos: 0, desde: 0, loSeMal: 0, conLoSe: null, primero: false, ayuda: false, conRacha: false, puntos: 0,
  puntosPalabra: 0, resueltas: 0, racha: 0, dados: [], noResueltas: [], fallosPorPalabra: {}, exito: null,
});

export function nuevaPartidaAhorcado(o: OpcionesAhorcado): PartidaAhorcado {
  const az = azarConSemilla(o.semilla);
  const p: PartidaAhorcado = {
    lengua: o.lengua, tramo: o.tramo, objetivo: Math.max(1, o.palabras), globos: Math.max(1, o.globos), solo: !!o.solo,
    items: o.items, reparto: nuevoReparto(az.semilla(), { vistos: o.vistos, revancha: o.revancha, recientes: RECIENTES }),
    semilla: az.semilla(), equipos: [equipoNuevo(), equipoNuevo()], ronda: 0, fase: 'previa', desde: 0, tope: null,
    topeMotivo: null, ahora: 0, desempate: 0, ganador: null, eventos: [], nEvento: 0,
  };
  return nuevaRonda(p);
}

/* ── Lo que se lee de la partida ── */

/** Los equipos que juegan: el rojo y, con dos equipos, el azul. */
export const jugadores = (p: PartidaAhorcado): IndiceEquipo[] => (p.solo ? [0] : [0, 1]);

/** El panel de un equipo, casilla a casilla. Resuelta, todo se ve; aterrizada o cortada, solo lo descubierto. */
export function casillasDe(e: EquipoAhorcado): Casilla[] {
  if (!e.item) return [];
  const probadas = new Set(e.probadas);
  return [...e.item.palabra].map(char => {
    const tecla = letraBase(char);
    return { char, tecla, visible: tecla === null || probadas.has(tecla) || e.estado === 'resuelta' };
  });
}

/** Las teclas de los huecos que faltan, en orden y con repeticiones (lo que se escribe en «¡Lo sé!»). */
export const huecosDe = (e: EquipoAhorcado): string[] => casillasDe(e).filter(c => !c.visible).map(c => c.tecla!);

/** Las letras distintas que faltan por descubrir. */
export const letrasQueFaltan = (e: EquipoAhorcado): string[] => [...new Set(huecosDe(e))];

/** Si el equipo puede tocar su teclado ahora (en juego, con su palabra a medias y sin esperar). */
export function puedeTocar(p: PartidaAhorcado, i: IndiceEquipo): boolean {
  if (p.fase !== 'juego' && p.fase !== 'desempate') return false;
  if (p.solo && i === 1) return false;
  const e = p.equipos[i];
  return !!e.item && !terminada(e.estado) && p.ahora >= e.bloqueoHasta;
}

/** Lo que queda de espera del teclado de un equipo, de 0 (nada) a 1 (acaba de empezar), para la barra que se vacía. */
export function esperaDe(p: PartidaAhorcado, i: IndiceEquipo): number {
  const e = p.equipos[i];
  const queda = Math.max(0, e.bloqueoHasta - p.ahora);
  return e.bloqueoMs > 0 ? Math.min(1, queda / e.bloqueoMs) : 0;
}

/** Lo que queda del tope (ms), o `null` si no corre. */
export const restanteTope = (p: PartidaAhorcado): number | null =>
  (p.tope === null || p.fase !== 'juego' ? null : Math.max(0, p.tope - p.ahora));

/** Lo que queda de las tarjetas «La palabra» (ms), o `null` fuera de ellas. */
export const restantePalabra = (p: PartidaAhorcado): number | null =>
  (p.fase === 'palabra' ? Math.max(0, LA_PALABRA - (p.ahora - p.desde)) : null);

/** La altura del personaje, de 0 (en el charco) a 1 (con todos sus globos). */
export const alturaDe = (e: EquipoAhorcado): number => (e.globosMax > 0 ? Math.max(0, Math.min(1, e.globos / e.globosMax)) : 0);

/** Si «Comprobar» se puede pulsar: dentro de «¡Lo sé!» y con todos los huecos escritos. */
export const puedeComprobar = (p: PartidaAhorcado, i: IndiceEquipo): boolean =>
  puedeTocar(p, i) && p.equipos[i].estado === 'escribiendo' && p.equipos[i].escrito.length === huecosDe(p.equipos[i]).length;

/** Si la palabra resuelta merece la tarjeta del acierto trampa: suele escribirse mal y salió sin fallar nada. */
export const aciertoTrampa = (e: EquipoAhorcado): boolean =>
  !!e.item?.ojo && e.estado === 'resuelta' && e.falladas.length === 0 && e.loSeMal === 0;

/** Los puntos de una palabra resuelta (16.4 del diseño). */
export function puntosDeResolver(o: { globos: number; faltabanConLoSe: number; primero: boolean; racha: boolean }): number {
  return PUNTOS_PALABRA + Math.max(0, o.globos) + Math.min(MAX_EXTRA_LO_SE, Math.max(0, o.faltabanConLoSe))
    + (o.primero ? PUNTO_PRIMERO : 0) + (o.racha ? PUNTOS_RACHA : 0);
}

/**
 * La tecla del teclado de una lengua que corresponde a una tecla del ordenador («Individual»): «a», «á» o la tecla
 * muerta con la A dan la A; la Ñ, solo en castellano, y la Ç, solo en valenciano. Lo demás, `null`.
 */
export function letraDeTeclado(lengua: LenguaAhorcado, key: string): string | null {
  if ([...key].length !== 1) return null;
  const t = letraBase(key);
  return t && TECLADO[lengua].includes(t) ? t : null;
}

/* ── El reductor ── */

const MAX_EVENTOS = 24;

function conEvento(p: PartidaAhorcado, equipo: IndiceEquipo | null, tipo: TipoEvento, extra: { tecla?: string; cuantas?: number } = {}): PartidaAhorcado {
  const n = p.nEvento + 1;
  return { ...p, nEvento: n, eventos: [...p.eventos, { n, equipo, tipo, ...extra }].slice(-MAX_EVENTOS) };
}

function conEquipo(p: PartidaAhorcado, i: IndiceEquipo, cambio: Partial<EquipoAhorcado>): PartidaAhorcado {
  const equipos: [EquipoAhorcado, EquipoAhorcado] = [p.equipos[0], p.equipos[1]];
  equipos[i] = { ...equipos[i], ...cambio };
  return { ...p, equipos };
}

/** La palabra nueva de un equipo (del reparto: la misma firma que la del otro y nunca la misma). */
function palabraNueva(p: PartidaAhorcado, i: IndiceEquipo, pool: readonly EntradaAhorcado[], ayuda: boolean): PartidaAhorcado {
  const r = siguienteItem(p.reparto, pool, i);
  const e = p.equipos[i];
  if (!r) return conEquipo(p, i, { item: null, estado: 'saltada' });
  const globosMax = p.globos + (ayuda ? 1 : 0);
  return conEquipo({ ...p, reparto: r.reparto }, i, {
    item: r.item, globosMax, globos: globosMax, probadas: [], falladas: [], estado: 'jugando', escrito: [],
    bloqueoHasta: 0, bloqueoMs: 0, seguidos: 0, desde: p.ahora, loSeMal: 0, conLoSe: null, primero: false, ayuda, conRacha: false,
    puntosPalabra: 0, dados: [...e.dados, r.item.id],
  });
}

/**
 * Las palabras de una ronda (o de un desempate), una para cada equipo que juega, sin repetir nada de la partida: el
 * primer equipo elige entre las libres cuya firma aún tiene otra libre (la pareja del segundo) y el segundo, entre las
 * libres de esa misma firma. Así nadie recibe una palabra que el otro ya tuvo (ni en la revancha, que solo da difíciles
 * que caben en la firma) y las dos son siempre de la misma firma. Solo si el banco se acaba se repite.
 */
function palabrasDeRonda(p: PartidaAhorcado, ayudaDe: (q: PartidaAhorcado, i: IndiceEquipo) => boolean): PartidaAhorcado {
  const ya = new Set(dadosDePartida(p));
  const libres = p.items.filter(x => !ya.has(x.id));
  const cuenta = new Map<string, number>();
  for (const x of libres) cuenta.set(x.firma, (cuenta.get(x.firma) ?? 0) + 1);
  const conPareja = libres.filter(x => (cuenta.get(x.firma) ?? 0) >= 2);
  const primero = (xs: readonly EntradaAhorcado[][]) => xs.find(x => x.length > 0) ?? p.items;
  let q = p;
  for (const i of jugadores(q)) {
    let pool: readonly EntradaAhorcado[];
    if (i === 0) pool = q.solo ? primero([libres]) : primero([conPareja, libres]);
    else {
      const a = q.equipos[0].item;
      const misma = (xs: readonly EntradaAhorcado[]) => xs.filter(x => a !== null && x.firma === a.firma && x.id !== a.id);
      pool = primero([misma(libres), misma(p.items)]);
    }
    const ayuda = ayudaDe(q, i);
    q = palabraNueva(q, i, pool, ayuda);
    if (ayuda) q = conEvento(q, i, 'ayuda');
  }
  return q;
}

/** La ronda siguiente: una palabra para cada equipo, con el globo de ayuda a quien va muy por detrás. */
function nuevaRonda(p: PartidaAhorcado): PartidaAhorcado {
  const q: PartidaAhorcado = { ...p, ronda: p.ronda + 1, fase: 'previa', desde: p.ahora, tope: null, topeMotivo: null };
  const ayudaDe = (r: PartidaAhorcado, i: IndiceEquipo) => !r.solo && r.equipos[otroEquipo(i)].puntos - r.equipos[i].puntos >= REMONTADA;
  return conEvento(palabrasDeRonda(q, ayudaDe), null, 'nueva');
}

/** Una palabra de desempate: a la vez para los dos, de la misma firma, sin repetir lo de la partida si se puede. */
function rondaDeDesempate(p: PartidaAhorcado, n: number): PartidaAhorcado {
  const reparto = nuevoReparto(p.reparto.semilla, { vistos: p.reparto.recientes, recientes: p.reparto.maxRecientes });
  let q: PartidaAhorcado = { ...p, reparto, desempate: n, fase: 'previa', desde: p.ahora, tope: null, topeMotivo: null };
  q = palabrasDeRonda(q, () => false);
  for (const i of [0, 1] as const) q = conEquipo(q, i, { exito: null });
  return conEvento(q, null, 'desempate');
}

function cerrar(p: PartidaAhorcado, ganador: IndiceEquipo[]): PartidaAhorcado {
  return conEvento({ ...p, fase: 'cierre', desde: p.ahora, tope: null, ganador }, null, 'fin');
}

/** Pone en marcha el tope del otro equipo (o se queda el que corría, si es más corto). */
function conTope(p: PartidaAhorcado, i: IndiceEquipo, motivo: 'resuelve' | 'aterriza'): PartidaAhorcado {
  if (p.solo || p.fase !== 'juego' || terminada(p.equipos[otroEquipo(i)].estado)) return p;
  const fin = p.ahora + (motivo === 'resuelve' ? topeResuelve(p.tramo) : topeAterriza(p.tramo));
  if (p.tope !== null && p.tope <= fin) return p;
  return conEvento({ ...p, tope: fin, topeMotivo: motivo }, otroEquipo(i), 'tope');
}

/** La palabra no resuelta de un equipo: al repaso, sin puntos, y la racha a 0. */
function sinResolver(p: PartidaAhorcado, i: IndiceEquipo, estado: 'aterriza' | 'cortada' | 'saltada'): PartidaAhorcado {
  const e = p.equipos[i];
  const id = e.item!.id;
  let q = conEquipo(p, i, {
    estado, desde: p.ahora, escrito: [], racha: 0, puntosPalabra: 0,
    noResueltas: e.noResueltas.includes(id) ? e.noResueltas : [...e.noResueltas, id],
    exito: p.fase === 'desempate' ? false : e.exito,
  });
  q = conEvento(q, i, estado);
  return estado === 'cortada' ? q : conTope(q, i, 'aterriza');
}

/** La palabra resuelta: los puntos y, si es la primera, el tope del otro (en el desempate, gana). */
function resolver(p: PartidaAhorcado, i: IndiceEquipo, faltaban: number | null): PartidaAhorcado {
  const e = p.equipos[i];
  if (p.fase === 'desempate') {
    const q = conEvento(conEquipo(p, i, { estado: 'resuelta', desde: p.ahora, escrito: [], conLoSe: faltaban, exito: true }), i, 'resuelta');
    return cerrar(q, [i]);
  }
  const otro = p.equipos[otroEquipo(i)];
  const primero = !p.solo && !(otro.estado === 'resuelta');
  const perfecta = e.falladas.length === 0 && e.loSeMal === 0;
  let racha = perfecta ? e.racha + 1 : 0;
  const conRacha = racha >= RACHA;
  if (conRacha) racha = 0;
  const puntosPalabra = puntosDeResolver({ globos: e.globos, faltabanConLoSe: faltaban ?? 0, primero, racha: conRacha });
  let q = conEquipo(p, i, {
    estado: 'resuelta', desde: p.ahora, escrito: [], conLoSe: faltaban, primero, racha, conRacha, puntosPalabra,
    puntos: e.puntos + puntosPalabra, resueltas: e.resueltas + 1,
  });
  q = conEvento(q, i, 'resuelta');
  if (primero) q = conEvento(q, i, 'primero');
  if (conRacha) q = conEvento(q, i, 'racha');
  return conTope(q, i, 'resuelve');
}

/** Apunta la letra fallada de la palabra (para el repaso). */
function apuntarFallo(e: EquipoAhorcado, tecla: string): Record<string, string[]> {
  const id = e.item!.id;
  const antes = e.fallosPorPalabra[id] ?? [];
  return antes.includes(tecla) ? e.fallosPorPalabra : { ...e.fallosPorPalabra, [id]: [...antes, tecla] };
}

function probarLetra(p: PartidaAhorcado, i: IndiceEquipo, tecla: string): PartidaAhorcado {
  const e = p.equipos[i];
  if (e.probadas.includes(tecla)) return p;
  const probadas = [...e.probadas, tecla];
  const cuantas = letrasDe(e.item!.palabra).filter(x => x === tecla).length;
  if (cuantas > 0) {
    let q = conEvento(conEquipo(p, i, { probadas, seguidos: 0 }), i, 'acierto', { tecla, cuantas });
    if (huecosDe(q.equipos[i]).length === 0) q = resolver(q, i, null);
    return q;
  }
  const seguidos = e.seguidos + 1;
  const globos = e.globos - 1;
  let q = conEquipo(p, i, {
    probadas, falladas: [...e.falladas, tecla], seguidos, globos, fallosPorPalabra: apuntarFallo(e, tecla),
    bloqueoHasta: p.ahora + bloqueoTras(p.tramo, seguidos), bloqueoMs: bloqueoTras(p.tramo, seguidos),
  });
  q = conEvento(q, i, 'fallo', { tecla, cuantas: 1 });
  return globos <= 0 ? sinResolver(q, i, 'aterriza') : q;
}

function comprobarLoSe(p: PartidaAhorcado, i: IndiceEquipo): PartidaAhorcado {
  const e = p.equipos[i];
  const huecos = huecosDe(e);
  if (huecos.every((t, k) => e.escrito[k] === t)) {
    const q = conEvento(p, i, 'loSe');
    return resolver(q, i, new Set(huecos).size);
  }
  const globos = Math.max(0, e.globos - GLOBOS_LO_SE);
  let q = conEquipo(p, i, {
    estado: 'jugando', escrito: [], globos, loSeMal: e.loSeMal + 1, bloqueoHasta: p.ahora + BLOQUEO_LO_SE, bloqueoMs: BLOQUEO_LO_SE,
    desde: p.ahora,
  });
  q = conEvento(q, i, 'loSeMal', { cuantas: e.globos - globos });
  return globos <= 0 ? sinResolver(q, i, 'aterriza') : q;
}

/** Al final de las palabras: más puntos; si empatan, más resueltas; si siguen, desempate. */
function decidir(p: PartidaAhorcado): PartidaAhorcado {
  if (p.solo) return cerrar(p, [0]);
  const [a, b] = p.equipos;
  if (a.puntos !== b.puntos) return cerrar(p, [a.puntos > b.puntos ? 0 : 1]);
  if (a.resueltas !== b.resueltas) return cerrar(p, [a.resueltas > b.resueltas ? 0 : 1]);
  return rondaDeDesempate(p, 1);
}

/** Tras «La palabra»: la siguiente, el final o la siguiente de desempate. */
function trasLaPalabra(p: PartidaAhorcado): PartidaAhorcado {
  if (p.desempate > 0) return p.desempate >= MAX_DESEMPATE ? cerrar(p, [0, 1]) : rondaDeDesempate(p, p.desempate + 1);
  return p.ronda >= p.objetivo ? decidir(p) : nuevaRonda(p);
}

/** Si la ronda ya se ha acabado (todos han terminado su palabra): las tarjetas «La palabra». */
function revisarRonda(p: PartidaAhorcado): PartidaAhorcado {
  if (p.fase !== 'juego' && p.fase !== 'desempate') return p;
  if (!jugadores(p).every(i => terminada(p.equipos[i].estado))) return p;
  return { ...p, fase: 'palabra', desde: p.ahora, tope: null };
}

function tick(p: PartidaAhorcado, ahora: number): PartidaAhorcado {
  if (p.fase === 'fin') return p;
  let q: PartidaAhorcado = { ...p, ahora: Math.max(p.ahora, ahora) };
  switch (q.fase) {
    case 'previa':
      if (q.ahora - q.desde < PREVIA) return q;
      q = { ...q, fase: q.desempate > 0 ? 'desempate' : 'juego', desde: q.desde + PREVIA };
      for (const i of jugadores(q)) q = conEquipo(q, i, { desde: q.desde });
      return q;
    case 'juego':
      if (q.tope !== null && q.ahora >= q.tope) {
        for (const i of jugadores(q)) if (!terminada(q.equipos[i].estado)) q = sinResolver(q, i, 'cortada');
      }
      return revisarRonda(q);
    case 'desempate':
      return revisarRonda(q);
    case 'palabra':
      return q.ahora - q.desde >= LA_PALABRA ? trasLaPalabra(q) : q;
    case 'cierre':
      return q.ahora - q.desde >= CIERRE ? { ...q, fase: 'fin' } : q;
    default:
      return q;
  }
}

export function reducirAhorcado(p: PartidaAhorcado, a: AccionAhorcado): PartidaAhorcado {
  if (a.tipo === 'tick') return tick(p, a.ahora);
  if (a.tipo === 'seguir') return p.fase === 'palabra' ? trasLaPalabra(p) : p;
  const i = a.equipo;
  const e = p.equipos[i];
  let q: PartidaAhorcado;
  switch (a.tipo) {
    case 'letra': {
      if (!puedeTocar(p, i)) return p;
      const tecla = letraBase(a.tecla);
      if (!tecla || !TECLADO[p.lengua].includes(tecla)) return p;
      if (e.estado === 'escribiendo') {
        if (e.escrito.length >= huecosDe(e).length) return p;
        return conEquipo(p, i, { escrito: [...e.escrito, tecla] });
      }
      q = probarLetra(p, i, tecla);
      break;
    }
    case 'loSe':
      if (!puedeTocar(p, i) || e.estado !== 'jugando') return p;
      return conEquipo(p, i, { estado: 'escribiendo', escrito: [] });
    case 'borrar':
      if (!puedeTocar(p, i) || e.estado !== 'escribiendo' || e.escrito.length === 0) return p;
      return conEquipo(p, i, { escrito: e.escrito.slice(0, -1) });
    case 'cancelar':
      if (e.estado !== 'escribiendo' || (p.fase !== 'juego' && p.fase !== 'desempate')) return p;
      return conEquipo(p, i, { estado: 'jugando', escrito: [] });
    case 'comprobar':
      if (!puedeComprobar(p, i)) return p;
      q = comprobarLoSe(p, i);
      break;
    case 'saltar':
      if ((p.fase !== 'juego' && p.fase !== 'desempate') || (p.solo && i === 1) || !e.item || terminada(e.estado)) return p;
      q = sinResolver(p, i, 'saltada');
      break;
    default:
      return p;
  }
  return revisarRonda(q);
}

/* ── Para el final, el repaso y la revancha ── */

export interface PalabraDelRepaso {
  item: EntradaAhorcado;
  resuelta: boolean;
  /** Las letras que se probaron y no estaban («No estaban: R, S, T»). */
  noEstaban: string[];
}

/**
 * El repaso de un equipo: hasta `max` palabras, primero las no resueltas (la última primero) y, si faltan, las
 * resueltas con más letras falladas (con alguna).
 */
export function falladasDe(p: PartidaAhorcado, i: IndiceEquipo, max = 5): PalabraDelRepaso[] {
  const e = p.equipos[i];
  const porId = new Map(p.items.map(x => [x.id, x]));
  const no = new Set(e.noResueltas);
  const deId = (id: string, resuelta: boolean): PalabraDelRepaso | null => {
    const item = porId.get(id);
    return item ? { item, resuelta, noEstaban: e.fallosPorPalabra[id] ?? [] } : null;
  };
  const sinResolver = [...e.noResueltas].reverse().map(id => deId(id, false));
  const resueltas = [...new Set(e.dados)].filter(id => !no.has(id) && (e.fallosPorPalabra[id]?.length ?? 0) > 0)
    .sort((a, b) => (e.fallosPorPalabra[b]?.length ?? 0) - (e.fallosPorPalabra[a]?.length ?? 0))
    .map(id => deId(id, true));
  return [...sinResolver, ...resueltas].filter((x): x is PalabraDelRepaso => x !== null).slice(0, max);
}

/** Las no resueltas de los dos equipos, para «Revancha con las difíciles». */
export const dificilesDePartida = (p: PartidaAhorcado): string[] => [...p.equipos[0].noResueltas, ...p.equipos[1].noResueltas];

/** Lo que salió en la partida (los dos equipos), para no repetirlo en las siguientes. */
export const dadosDePartida = (p: PartidaAhorcado): string[] => [...p.equipos[0].dados, ...p.equipos[1].dados];
