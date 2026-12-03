/**
 * «El avión de las frases» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8): la partida como reductor puro con semilla.
 * Cada equipo pilota su avioneta por su cielo y coge los globos **en el orden de la frase**: cada globo cogido se
 * cuelga de la pancarta y ya no se quita. Si la palabra puede ir ahí (la pancarta más ella es el principio de alguna
 * ordenación aceptada), «pop»; si no, el globo revienta, el avión se marea y se gasta una gota de combustible, con el
 * porqué en el sitio. Con la frase completa sale el globo del punto (o de la interrogación): al cogerlo, rizo y a la
 * frase siguiente. Sin combustible, el avión planea y la pancarta se completa en fantasma.
 *
 * Todo lo que se mueve (los globos con el viento, el avión) sale del tiempo de juego, que llega con `{ tipo: 'tick',
 * ahora }`, y del tamaño del cielo de cada equipo en píxeles (`{ tipo: 'cielo' }`): así la pantalla y el reductor ven
 * los globos en el mismo sitio (`disposicion`, `posicionGlobo`) y la partida se puede probar sin navegador.
 * Nada de `Date.now()` ni `Math.random()` aquí: el azar va en la semilla.
 */
import { azarConSemilla, barajar } from './azar';
import { MEZCLA } from './ajustes';
import { itemsDe, nuevoReparto, siguienteItem, type Reparto } from './bancos';
import { otroEquipo, type IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';
import { conComa, fichasDe, normal, type Ficha, type FraseAvion, type Trampa } from './bancos/ingles/avion-tipos';

export type { IndiceEquipo } from './equipos';
export type { Ficha, FraseAvion, Funcion } from './bancos/ingles/avion-tipos';

/* ── Tiempos y reglas ── */

/** Lo que tarda en salir el avión al empezar cada frase (los globos se inflan). */
export const DESPEGA = 900;
/** El rizo de la frase completa: la pancarta se lee entera y el avión se va al aeródromo siguiente. */
export const RIZO = 2600;
/** Sin combustible: el avión planea y la pancarta se completa en fantasma. */
export const PLANEA = 3200;
/** «Saltar esta frase» (el docente): la frase buena en fantasma, un poco más corto. */
export const SALTA = 2000;
/** El mareo tras coger un globo que no iba: no se puede pilotar. */
export const MAREO = 1200;
/**
 * El mareo crece con los fallos seguidos (sin un acierto en medio, también de una frase a otra): 1,2 s, 2 s y 2,5 s,
 * dentro del margen de la regla 2.5.2. Tocar globos al azar no compensa.
 */
export const MAREOS: readonly number[] = [MAREO, 2000, 2500];
export const mareoDe = (seguidos: number): number => MAREOS[Math.min(MAREOS.length, Math.max(1, seguidos)) - 1];
/** Lo que tarda en volver una palabra buena cogida fuera de sitio. */
export const HUYE = 1500;
/** Lo que se ve el porqué de un fallo y la tarjeta de un acierto con trampa. */
export const PORQUE = 2800;
export const ACIERTO = 1900;
/** La ayuda (desde el segundo fallo en la frase): el globo que va después brilla un momento, tras el porqué. */
export const AYUDA_DESDE = 1300;
export const AYUDA_HASTA = 3900;
/**
 * Cuando un equipo acaba el recorrido, al otro le quedan 30 s como mucho: puede acabar la frase en curso y seguir con
 * otras mientras quede plazo (lo que tenga a medias al acabarse no cuenta, como cuando se juega por tiempo).
 */
export const LIMITE_FIN = 30000;
/**
 * El recorrido se acaba con las frases **hechas** (con alguna estrella): una sin combustible o saltada no acerca el
 * final, así que tocar globos al azar no termina la partida antes. Para que nunca se alargue sin fin, un equipo que
 * intenta tres veces más frases que el recorrido deja de volar; eso no pone el plazo de 30 s al otro.
 */
export const TOPE_INTENTOS = 3;
/** Con tiempo, las frases que empiezan en el último minuto valen doble (el vuelo final). */
export const VUELO_FINAL = 60000;
/** Con 3 estrellas o más por detrás, la frase siguiente lleva una trampa menos (y el globo dorado si lo hay). */
export const REMONTADA = 3;
/** «Toda la clase»: 5 minutos contra el récord. */
export const MINUTOS_CLASE = 5;

export const gotasDe = (t: Tramo): number => (t === 'p12' ? 4 : 3);

export type Viento = 'suave' | 'normal' | 'fuerte';
/** Lo fuerte que es el viento (0 a 1): cuánto se mecen los globos a los lados y lo deprisa que van y vuelven. */
export const VIENTOS: Readonly<Record<Viento, number>> = { suave: 0.35, normal: 0.7, fuerte: 1 };
/** Cada carril, a su paso: así los globos de dos carriles no van a la vez. */
const FACTOR_CARRIL = [1, 0.78, 1.22, 0.9, 1.1];

/* ── Las ordenaciones de una frase ── */

/** Todas las ordenaciones válidas, con la dorada o sin ella. */
export function ordenaciones(f: FraseAvion): { fichas: Ficha[]; dorada: boolean }[] {
  return [
    ...[f.frase, ...(f.otras ?? [])].map(o => ({ fichas: fichasDe(o), dorada: false })),
    ...(f.dorada?.en ?? []).map(o => ({ fichas: fichasDe(o), dorada: true })),
  ];
}

const mismas = (a: readonly string[], b: readonly Ficha[]): boolean => a.every((w, k) => normal(w) === normal(b[k]?.palabra ?? ''));

/** Si la pancarta más `w` es el principio de alguna ordenación: la ficha que ocupa ese sitio (con su función), o `null`. */
export function encaja(f: FraseAvion, pancarta: readonly string[], w: string): Ficha | null {
  for (const o of ordenaciones(f)) {
    if (o.fichas.length <= pancarta.length || !mismas(pancarta, o.fichas)) continue;
    const sig = o.fichas[pancarta.length];
    if (normal(sig.palabra) === normal(w)) return sig;
  }
  return null;
}

/** Si la pancarta es ya una ordenación entera. */
export const completa = (f: FraseAvion, pancarta: readonly string[]): boolean =>
  ordenaciones(f).some(o => o.fichas.length === pancarta.length && mismas(pancarta, o.fichas));

/** Las palabras que pueden ir a continuación (para la ayuda). */
export function siguientes(f: FraseAvion, pancarta: readonly string[]): string[] {
  const out = new Set<string>();
  for (const o of ordenaciones(f)) {
    if (o.fichas.length > pancarta.length && mismas(pancarta, o.fichas)) out.add(normal(o.fichas[pancarta.length].palabra));
  }
  return [...out];
}

/** Una palabra tal como se cuelga de la pancarta: la primera, con mayúscula. */
export const enPancarta = (w: string, k: number): string => (k === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w);

/** Lo colgado, para el lector de pantalla (con las comas que pone la app: «If it rains, we»). */
export const textoPancarta = (pancarta: readonly Ficha[]): string => pancarta.map((f, k) => enPancarta(conComa(f), k)).join(' ');

/**
 * La frase escrita para leerla: la primera mayúscula y su marca («He always walks to school.»). Las palabras pueden
 * llevar ya su coma (`conComa`).
 */
export function fraseEscrita(palabras: readonly string[], marca: '.' | '?' | ''): string {
  const t = palabras.join(' ');
  return (t.charAt(0).toUpperCase() + t.slice(1)) + marca;
}

/**
 * La ordenación que sigue a lo colgado: la principal si encaja y, si no, la primera que empieza igual (para completar
 * la pancarta en fantasma sin cambiar lo que ya está colgado).
 */
export function ordenacionDesde(f: FraseAvion, pancarta: readonly string[]): Ficha[] {
  const os = ordenaciones(f).filter(o => !o.dorada || pancarta.some(w => normal(w) === normal(f.dorada?.palabra ?? '')));
  return (os.find(o => o.fichas.length >= pancarta.length && mismas(pancarta, o.fichas)) ?? os[0]).fichas;
}

/** La frase buena entera (la ordenación principal). */
export const fraseBuena = (f: FraseAvion): string => fraseEscrita(fichasDe(f.frase).map(conComa), f.billete.marca);

/* ── Los globos y dónde están ── */

export type TipoGlobo = 'buena' | 'trampa' | 'dorada' | 'punto';
/**
 * `libre`: se puede coger; `cogido`: está en la pancarta; `tachado`: trampa reventada (no vuelve); `huye`: palabra
 * buena cogida fuera de sitio, que se va y vuelve; `fuera`: no se ve (el del punto hasta que la frase está entera; las
 * trampas que quedan cuando se completa).
 */
export type EstadoGlobo = 'libre' | 'cogido' | 'tachado' | 'huye' | 'fuera';

export interface GloboAvion {
  id: string;
  palabra: string;
  tipo: TipoGlobo;
  estado: EstadoGlobo;
  /** Cuándo empezó el estado (para las animaciones y para volver tras `huye`). */
  desde: number;
  trampa?: Trampa;
  /** Ya se enseñó la tarjeta de acierto de esta trampa. */
  avisada?: boolean;
}

export interface Cielo { w: number; h: number }
export const CIELO_INICIAL: Cielo = { w: 800, h: 480 };

/** La franja de los carriles de globos (fracción del alto); debajo, la pista del avión. */
export const CARRILES_ARRIBA = 0.02;
export const CARRILES_ABAJO = 0.84;

const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** El tamaño de un globo en píxeles: más grande en 1.º y 2.º (88 px o más) que en el resto (64 o más). */
export function medidaGlobo(palabra: string, tramo: Tramo, cielo: Cielo, escala = 1): { bw: number; bh: number; letra: number } {
  const p12 = tramo === 'p12';
  const bh = (p12 ? entre(cielo.h * 0.24, 88, 150) : entre(cielo.h * 0.17, 64, 118)) * escala;
  const letra = bh * (p12 ? 0.22 : 0.3);
  const larga = palabra.length <= 1 ? 1 : palabra.length;
  const bw = Math.max(bh * (p12 ? 0.92 : 0.86), larga * letra * 0.6 + bh * 0.46);
  return { bw, bh, letra };
}

/**
 * Dónde va cada globo: su carril, su sitio en el carril y cuánto se mece. Igual para el reductor y la pantalla.
 * `d` es lo que se mece a cada lado (px) y `w`, lo deprisa (rad/ms); todos los globos de un carril se mecen a la vez,
 * así que nunca se pisan, y nunca se salen del cielo.
 */
export interface SitioGlobo { carril: number; x0: number; cy: number; bw: number; bh: number; letra: number; d: number; w: number; fase: number; faseY: number }

export interface Disposicion { sitios: Record<string, SitioGlobo>; carriles: number; altoCarril: number; escala: number; amplitud: number }

/** El hueco entre dos globos del mismo carril (una parte de su alto). */
const HUECO_GLOBO = 0.28;

/**
 * Reparte los globos en carriles: los menos posibles para que quepan a lo ancho sin encogerlos (como mucho 5), y si
 * no caben, un poco más pequeños (hasta el 70 %). Con viento, cada carril se mece de lado a lado con lo que le sobra
 * de ancho (con pocos globos, mucho; con el carril lleno, casi nada) y todos los globos se ven siempre enteros: el
 * alumnado de 6 años no tiene que esperar a que vuelva un globo por el otro lado. Sin viento («Reducir movimiento»,
 * toda la clase), se quedan quietos.
 */
export function disposicion(globos: readonly { id: string; palabra: string }[], tramo: Tramo, cielo: Cielo, viento: number): Disposicion {
  const n = globos.length;
  const arriba = cielo.h * CARRILES_ARRIBA, abajo = cielo.h * CARRILES_ABAJO;
  const base = globos.map(g => medidaGlobo(g.palabra, tramo, cielo));
  const ideal = Math.min(4, Math.max(1, Math.ceil(n / (tramo === 'p12' ? 3 : 4))));
  let mejor = { carriles: 1, escala: 0, nota: -Infinity };
  for (let c = 1; c <= 5; c++) {
    const alto = (abajo - arriba) / c;
    let peor = 0, maxBh = 0;
    for (let l = 0; l < c; l++) {
      let suma = 0;
      for (let k = l; k < n; k += c) { suma += base[k].bw + base[k].bh * HUECO_GLOBO; maxBh = Math.max(maxBh, base[k].bh); }
      peor = Math.max(peor, suma);
    }
    const esc = Math.min(1, peor > 0 ? cielo.w / peor : 1, maxBh > 0 ? alto / (maxBh * 1.12) : 1);
    const nota = esc - Math.abs(c - ideal) * 0.004;
    if (nota > mejor.nota) mejor = { carriles: c, escala: esc, nota };
  }
  const carriles = mejor.carriles;
  const escala = Math.max(0.7, mejor.escala);
  const altoCarril = (abajo - arriba) / carriles;
  const medidas = globos.map(g => medidaGlobo(g.palabra, tramo, cielo, escala));
  const fuerza = Math.max(0, Math.min(1, viento));
  const sitios: Record<string, SitioGlobo> = {};
  for (let l = 0; l < carriles; l++) {
    const suyos: number[] = [];
    for (let k = l; k < n; k += carriles) suyos.push(k);
    if (suyos.length === 0) continue;
    const total = suyos.reduce((s, k) => s + medidas[k].bw + medidas[k].bh * HUECO_GLOBO, 0);
    const libre = Math.max(0, cielo.w - total);
    // Lo que se mece a cada lado: una parte de lo que sobra, más con más viento
    const d = fuerza > 0 ? Math.min(libre * 0.42, cielo.w * 0.2) * (0.45 + 0.55 * fuerza) : 0;
    // Lo que queda, repartido entre los globos (y a los lados, el sitio para mecerse)
    const extra = suyos.length > 0 ? Math.max(0, libre - 2 * d) / suyos.length : 0;
    let acum = d;
    const periodo = (9500 - 5000 * fuerza) * FACTOR_CARRIL[l % FACTOR_CARRIL.length];
    for (const k of suyos) {
      const m = medidas[k];
      const ancho = m.bw + m.bh * HUECO_GLOBO + extra;
      sitios[globos[k].id] = {
        carril: l, x0: acum + ancho / 2, cy: arriba + (l + 0.5) * altoCarril, bw: m.bw, bh: m.bh, letra: m.letra,
        d, w: (Math.PI * 2) / periodo, fase: l * 1.9, faseY: (k * 1.7) % (Math.PI * 2),
      };
      acum += ancho;
    }
  }
  return { sitios, carriles, altoCarril, escala, amplitud: fuerza > 0 ? altoCarril * 0.07 : altoCarril * 0.04 };
}

const modulo = (a: number, m: number) => ((a % m) + m) % m;

/** El centro de un globo en el instante `ahora` (px desde la esquina del cielo de su equipo). */
export function posicionGlobo(s: SitioGlobo, _cielo: Cielo, ahora: number, amplitud: number, quieto: boolean): { x: number; y: number } {
  const x = s.x0 + (quieto ? 0 : s.d * Math.sin(ahora * s.w + s.fase));
  const y = s.cy + (quieto ? 0 : amplitud * Math.sin((ahora / 1700) * Math.PI + s.faseY));
  return { x, y };
}

/* ── El avión ── */

export type Ruta = { tipo: 'punto'; x: number; y: number } | { tipo: 'globo'; id: string };

export interface Avioneta {
  x: number;
  y: number;
  /** Hacia dónde mira: 1 a la derecha, -1 a la izquierda. */
  mira: 1 | -1;
  /** Hacia dónde va: un punto (el dedo) o un globo (lo persigue). Sin ruta, planea quieto. */
  ruta: Ruta | null;
  /** Hasta cuándo está mareado. */
  mareo: number;
  /** Si se movió en el último fotograma (para inclinarlo y para la estela). */
  movio: boolean;
}

export const pistaDe = (c: Cielo): { x: number; y: number } => ({ x: c.w * 0.09, y: c.h * 0.92 });
/** La velocidad del avión, en px/s: cruza el cielo en algo más de un segundo y medio. */
export const velocidadDe = (c: Cielo): number => 0.5 * Math.hypot(c.w, c.h);
/** Persiguiendo un globo (lo que hace quien toca un globo) va algo más despacio: pilotar compensa. */
export const FACTOR_PERSEGUIR = 0.85;
/** El radio de la punta del avión con el que coge globos. */
const RADIO_AVION = 0.14;

/* ── El estado de cada equipo ── */

export type FaseEquipo = 'despega' | 'vuela' | 'rizo' | 'planea' | 'listo';

export interface ResultadoFrase {
  id: string;
  k: number;
  estrellas: number;
  fallos: number;
  dorada: boolean;
  sinGasolina: boolean;
  saltada: boolean;
  doble: boolean;
}

/** Un fallo, para el repaso: la frase, la palabra cogida y la regla que lo explica. */
export interface FalloAvion { k: number; frase: string; palabra: string; regla: string; bien?: string; ej?: string }

/** El porqué en pantalla: tras un fallo o tras acertar donde había trampa. */
export interface PorQueAvion { tipo: 'fallo' | 'acierto'; regla: string; palabra: string; bien?: string; ej?: string; desde: number; hasta: number }

export type TipoEvento = 'nueva' | 'pop' | 'dorada' | 'revienta' | 'completa' | 'rizo' | 'sinGasolina' | 'saltada' | 'listo';
export interface EventoAvion { n: number; tipo: TipoEvento; palabra?: string; t: number }

export interface EquipoAvion {
  /** El número de la frase (desde 0). */
  k: number;
  frase: FraseAvion;
  globos: GloboAvion[];
  /** Lo colgado, en orden, con su función. */
  pancarta: Ficha[];
  gotas: number;
  fallos: number;
  doradaCogida: boolean;
  /** Esta frase vale doble (el vuelo final). */
  doble: boolean;
  /** Esta frase va con remontada (una trampa menos). */
  remontada: boolean;
  avion: Avioneta;
  fase: FaseEquipo;
  finFase: number;
  cielo: Cielo;
  estrellas: number;
  fallosTotales: number;
  resultados: ResultadoFrase[];
  falladas: FalloAvion[];
  porque: PorQueAvion | null;
  ayuda: { ids: string[]; desde: number; hasta: number } | null;
  evento: EventoAvion | null;
  /** El globo elegido con el teclado. */
  cursor: string | null;
  /** Fallos seguidos sin un acierto en medio (el mareo crece con ellos). */
  seguidos: number;
}

export type EstadoPartida = 'jugando' | 'fin';

export interface PartidaAvion {
  tramo: Tramo;
  foco: string;
  /** Las frases del tramo y del foco. */
  banco: readonly FraseAvion[];
  reparto: Reparto;
  semilla: number;
  /** Frases del recorrido (0: por tiempo). */
  recorrido: number;
  /** Tiempo de la partida en ms (0: por recorrido). */
  duracion: number;
  /** Lo fuerte que es el viento, de 0 a 1 (0: sin viento). */
  viento: number;
  /** «Reducir movimiento»: los globos quietos y el avión salta al globo sin volar. */
  quieto: boolean;
  solo: boolean;
  ahora: number;
  equipos: [EquipoAvion, EquipoAvion];
  /** Cuando un equipo acaba el recorrido: hasta cuándo puede seguir el otro. */
  limite: number | null;
  estado: EstadoPartida;
  ganador: IndiceEquipo[] | null;
  nEvento: number;
}

/* ── Empezar ── */

export interface OpcionesAvion {
  tramo: Tramo;
  foco: string;
  /** El banco entero (se filtra por tramo y foco). */
  frases: readonly FraseAvion[];
  semilla: number;
  /** Frases del recorrido; 0 si va por tiempo. */
  recorrido: number;
  /** Minutos; 0 si va por recorrido. */
  minutos: number;
  viento: Viento;
  quieto?: boolean;
  solo?: boolean;
  revancha?: readonly string[];
  vistos?: readonly string[];
  cielos?: readonly [Cielo, Cielo];
}

export function nuevaPartidaAvion(o: OpcionesAvion): PartidaAvion {
  const banco = itemsDe(o.frases, o.tramo, o.foco);
  const lista = banco.length > 0 ? banco : itemsDe(o.frases, o.tramo, MEZCLA);
  const solo = !!o.solo;
  const minutos = solo ? MINUTOS_CLASE : o.minutos;
  let p: PartidaAvion = {
    tramo: o.tramo, foco: o.foco, banco: lista,
    reparto: nuevoReparto(o.semilla ^ 0x9e3779b9, { vistos: o.vistos, revancha: o.revancha }),
    semilla: o.semilla >>> 0,
    recorrido: minutos > 0 ? 0 : Math.max(1, o.recorrido), duracion: minutos > 0 ? minutos * 60000 : 0,
    viento: solo || o.quieto ? 0 : VIENTOS[o.viento] * (o.tramo === 'p12' ? 0.8 : 1),
    quieto: !!o.quieto, solo, ahora: 0, limite: null, estado: 'jugando', ganador: null, nEvento: 0,
    equipos: [null, null] as unknown as [EquipoAvion, EquipoAvion],
  };
  for (const i of [0, 1] as const) p = empezarFrase(p, i, 0, o.cielos?.[i] ?? CIELO_INICIAL, true);
  return p;
}

const conEquipo = (p: PartidaAvion, i: IndiceEquipo, e: EquipoAvion): PartidaAvion =>
  ({ ...p, equipos: i === 0 ? [e, p.equipos[1]] : [p.equipos[0], e] });

function evento(p: PartidaAvion, tipo: TipoEvento, t: number, palabra?: string): { p: PartidaAvion; ev: EventoAvion } {
  const n = p.nEvento + 1;
  return { p: { ...p, nEvento: n }, ev: { n, tipo, t, ...(palabra ? { palabra } : {}) } };
}

/** El valor del final de una frase: «.», «?» o la estrella de un grupo nominal. */
export const PALABRA_PUNTO: Readonly<Record<'.' | '?' | '', string>> = { '.': '.', '?': '?', '': '★' };

/**
 * La frase n.º k de un equipo: la misma firma que la n.º k del otro y nunca la misma (`siguienteItem`). Con remontada
 * (3 estrellas o más por detrás), una con globo dorado si hay y con una trampa menos. Los globos se barajan con la
 * semilla de la partida.
 */
function empezarFrase(p: PartidaAvion, i: IndiceEquipo, ahora: number, cielo: Cielo, primera = false): PartidaAvion {
  const antes = primera ? null : p.equipos[i];
  const k = antes ? antes.k + 1 : 0;
  const otro = primera ? null : p.equipos[otroEquipo(i)];
  const remontada = !p.solo && !!antes && !!otro && otro.estrellas - antes.estrellas >= REMONTADA;
  const conDorada = remontada && p.banco.some(x => x.dorada);
  const pool = conDorada ? p.banco.filter(x => x.dorada) : p.banco;
  const r = siguienteItem(p.reparto, pool, i) ?? siguienteItem(p.reparto, p.banco, i)!;
  const f = r.item;
  const az = azarConSemilla(p.semilla);
  const trampas = remontada && f.trampas.length > 0 ? f.trampas.slice(0, f.trampas.length - 1) : f.trampas;
  const mostrarDorada = !!f.dorada && (p.tramo === 'p56' || p.tramo.startsWith('e') || conDorada);
  const crudos: Omit<GloboAvion, 'id'>[] = [
    ...fichasDe(f.frase).map(x => ({ palabra: x.palabra, tipo: 'buena' as const, estado: 'libre' as const, desde: ahora })),
    ...(mostrarDorada ? [{ palabra: f.dorada!.palabra, tipo: 'dorada' as const, estado: 'libre' as const, desde: ahora }] : []),
    ...trampas.map(t => ({ palabra: t.palabra, tipo: 'trampa' as const, estado: 'libre' as const, desde: ahora, trampa: t })),
    { palabra: PALABRA_PUNTO[f.billete.marca], tipo: 'punto' as const, estado: 'fuera' as const, desde: ahora },
  ];
  const globos = barajar(az.azar, crudos).map((g, n) => ({ ...g, id: `g${k}-${n}` }));
  const pista = pistaDe(cielo);
  const hechas = antes ? antes.resultados.filter(x => x.estrellas > 0).length : 0;
  const doble = p.recorrido > 0 ? hechas === p.recorrido - 1 : p.duracion - ahora <= VUELO_FINAL;
  const { p: p2, ev } = evento({ ...p, reparto: r.reparto, semilla: az.semilla() }, 'nueva', ahora);
  const e: EquipoAvion = {
    k, frase: f, globos, pancarta: [], gotas: gotasDe(p.tramo), fallos: 0, doradaCogida: false, doble, remontada,
    avion: { x: pista.x, y: pista.y, mira: 1, ruta: null, mareo: 0, movio: false },
    fase: 'despega', finFase: ahora + DESPEGA, cielo,
    estrellas: antes?.estrellas ?? 0, fallosTotales: antes?.fallosTotales ?? 0, resultados: antes?.resultados ?? [],
    falladas: antes?.falladas ?? [], porque: null, ayuda: null, evento: ev, cursor: null, seguidos: antes?.seguidos ?? 0,
  };
  return conEquipo(p2, i, e);
}

/* ── Lo que hace la pantalla ── */

export type AccionAvion =
  | { tipo: 'tick'; ahora: number }
  | { tipo: 'cielo'; equipo: IndiceEquipo; w: number; h: number }
  /** El dedo (o el ratón) en un punto del cielo: el avión vuela hacia él y coge lo que toca. */
  | { tipo: 'apuntar'; equipo: IndiceEquipo; x: number; y: number }
  /** Tocar un globo: el avión va a por él (solo coge ese). */
  | { tipo: 'perseguir'; equipo: IndiceEquipo; globo: string }
  /** El teclado: elegir el globo de al lado (de izquierda a derecha) y volar a por él. */
  | { tipo: 'cursor'; equipo: IndiceEquipo; paso: 1 | -1 }
  | { tipo: 'ir'; equipo: IndiceEquipo }
  /** «Saltar esta frase» (el docente, con dos toques): no puntúa y sale al final para revisar el banco. */
  | { tipo: 'saltar'; equipo: IndiceEquipo; ahora: number }
  | { tipo: 'terminar' };

export function reducirAvion(p: PartidaAvion, a: AccionAvion): PartidaAvion {
  if (p.estado === 'fin' && a.tipo !== 'cielo') return p;
  switch (a.tipo) {
    case 'tick': return tick(p, a.ahora);
    case 'cielo': {
      const e = p.equipos[a.equipo];
      if (a.w <= 0 || a.h <= 0 || (Math.abs(e.cielo.w - a.w) < 1 && Math.abs(e.cielo.h - a.h) < 1)) return p;
      // El avión sigue en el mismo sitio relativo
      const fx = e.avion.x / e.cielo.w, fy = e.avion.y / e.cielo.h;
      const ruta = e.avion.ruta?.tipo === 'punto' ? { tipo: 'punto' as const, x: e.avion.ruta.x / e.cielo.w * a.w, y: e.avion.ruta.y / e.cielo.h * a.h } : e.avion.ruta;
      return conEquipo(p, a.equipo, { ...e, cielo: { w: a.w, h: a.h }, avion: { ...e.avion, x: fx * a.w, y: fy * a.h, ruta } });
    }
    case 'apuntar': {
      const e = p.equipos[a.equipo];
      if (!puedePilotar(e, p.ahora)) return p;
      const x = entre(a.x, 0, e.cielo.w), y = entre(a.y, 0, e.cielo.h * 0.96);
      return conEquipo(p, a.equipo, { ...e, avion: { ...e.avion, ruta: { tipo: 'punto', x, y } } });
    }
    case 'perseguir': {
      const e = p.equipos[a.equipo];
      const g = e.globos.find(x => x.id === a.globo);
      if (!puedePilotar(e, p.ahora) || !g || g.estado !== 'libre') return p;
      return conEquipo(p, a.equipo, { ...e, cursor: g.id, avion: { ...e.avion, ruta: { tipo: 'globo', id: g.id } } });
    }
    case 'cursor': {
      const e = p.equipos[a.equipo];
      const lista = elegibles(p, e);
      if (lista.length === 0) return p;
      const k = lista.indexOf(e.cursor ?? '');
      const sig = k < 0 ? (a.paso > 0 ? 0 : lista.length - 1) : modulo(k + a.paso, lista.length);
      return conEquipo(p, a.equipo, { ...e, cursor: lista[sig] });
    }
    case 'ir': {
      const e = p.equipos[a.equipo];
      const lista = elegibles(p, e);
      const id = e.cursor && lista.includes(e.cursor) ? e.cursor : lista[0];
      if (!id) return p;
      return reducirAvion({ ...p, equipos: p.equipos }, { tipo: 'perseguir', equipo: a.equipo, globo: id });
    }
    case 'saltar': {
      const e = p.equipos[a.equipo];
      if (e.fase !== 'vuela' && e.fase !== 'despega') return p;
      const t = Math.max(a.ahora, p.ahora);
      const res: ResultadoFrase = { id: e.frase.id, k: e.k, estrellas: 0, fallos: e.fallos, dorada: false, sinGasolina: false, saltada: true, doble: e.doble };
      const { p: p2, ev } = evento(p, 'saltada', t);
      return conEquipo(p2, a.equipo, { ...e, fase: 'planea', finFase: t + SALTA, resultados: [...e.resultados, res], evento: ev, porque: null, ayuda: null, avion: { ...e.avion, ruta: null } });
    }
    case 'terminar': return terminar(p);
  }
}

const puedePilotar = (e: EquipoAvion, ahora: number): boolean => (e.fase === 'vuela' || e.fase === 'despega') && e.avion.mareo <= ahora;

/** Los globos que se pueden elegir con el teclado, de izquierda a derecha según se ven ahora. */
export function elegibles(p: PartidaAvion, e: EquipoAvion): string[] {
  const d = disposicion(e.globos, p.tramo, e.cielo, p.viento);
  return e.globos
    .filter(g => g.estado === 'libre')
    .map(g => ({ id: g.id, x: posicionGlobo(d.sitios[g.id], e.cielo, p.ahora, d.amplitud, p.quieto).x }))
    .sort((a, b) => a.x - b.x)
    .map(x => x.id);
}

/* ── El paso del tiempo ── */

function tick(p0: PartidaAvion, ahora: number): PartidaAvion {
  if (ahora < p0.ahora) return p0;
  const dt = Math.min(100, ahora - p0.ahora);
  let p: PartidaAvion = { ...p0, ahora };
  for (const i of (p.solo ? [0] : [0, 1]) as IndiceEquipo[]) p = tickEquipo(p, i, ahora, dt);
  // Por tiempo: se acaba para los dos a la vez (lo que está a medias no cuenta)
  if (p.duracion > 0 && ahora >= p.duracion) return terminar(p);
  // Por recorrido: los dos han acabado, o se acabó el plazo del que iba detrás
  const activos = (p.solo ? [p.equipos[0]] : p.equipos);
  if (p.recorrido > 0 && activos.every(e => e.fase === 'listo')) return terminar(p);
  if (p.limite !== null && ahora >= p.limite) return terminar(p);
  return p;
}

function tickEquipo(p: PartidaAvion, i: IndiceEquipo, ahora: number, dt: number): PartidaAvion {
  let e = p.equipos[i];
  if (e.fase === 'listo') return p;
  // Lo que vuelve tras huir
  if (e.globos.some(g => g.estado === 'huye' && ahora >= g.desde + HUYE)) {
    e = { ...e, globos: e.globos.map(g => (g.estado === 'huye' && ahora >= g.desde + HUYE ? { ...g, estado: 'libre', desde: ahora } : g)) };
  }
  if (e.porque && ahora >= e.porque.hasta) e = { ...e, porque: null };
  if (e.ayuda && ahora >= e.ayuda.hasta) e = { ...e, ayuda: null };
  if (e.fase === 'despega') {
    if (ahora >= e.finFase) e = { ...e, fase: 'vuela' };
    return conEquipo(p, i, e);
  }
  if (e.fase === 'rizo' || e.fase === 'planea') {
    if (ahora < e.finFase) return conEquipo(p, i, e);
    const p2 = conEquipo(p, i, e);
    // Acaba el recorrido (con las frases hechas): al otro le quedan 30 s, en los que puede seguir haciendo frases (lo
    // que tenga a medias cuando se acaben no cuenta). Con el tope de intentos deja de volar, sin poner plazo al otro
    const hecho = p.recorrido > 0 && frasesHechas(e) >= p.recorrido;
    const tope = p.recorrido > 0 && e.resultados.length >= p.recorrido * TOPE_INTENTOS;
    if (hecho || tope) {
      const { p: p3, ev } = evento(p2, 'listo', ahora);
      const limite = p3.solo || !hecho ? p3.limite : p3.limite ?? ahora + LIMITE_FIN;
      return { ...conEquipo(p3, i, { ...e, fase: 'listo', evento: ev, porque: null, ayuda: null }), limite };
    }
    return empezarFrase(p2, i, ahora, e.cielo);
  }
  // Vuela
  return volar(conEquipo(p, i, e), i, ahora, dt);
}

function volar(p: PartidaAvion, i: IndiceEquipo, ahora: number, dt: number): PartidaAvion {
  const e = p.equipos[i];
  const av = e.avion;
  if (av.mareo > ahora || !av.ruta) return av.movio ? conEquipo(p, i, { ...e, avion: { ...av, movio: false } }) : p;
  const d = disposicion(e.globos, p.tramo, e.cielo, p.viento);
  const pos = (g: GloboAvion) => posicionGlobo(d.sitios[g.id], e.cielo, ahora, d.amplitud, p.quieto);
  const radio = (g: GloboAvion) => d.sitios[g.id];
  const toca = (x: number, y: number, g: GloboAvion) => {
    const s = radio(g), c = pos(g);
    const pr = s.bh * RADIO_AVION;
    const ax = s.bw / 2 + pr, ay = s.bh / 2 + pr;
    return ((x - c.x) / ax) ** 2 + ((y - c.y) / ay) ** 2 <= 1;
  };

  if (av.ruta.tipo === 'globo') {
    const id = av.ruta.id;
    const g = e.globos.find(x => x.id === id);
    if (!g || g.estado !== 'libre') return conEquipo(p, i, { ...e, avion: { ...av, ruta: null, movio: false } });
    const c = pos(g);
    const paso = velocidadDe(e.cielo) * FACTOR_PERSEGUIR * (dt / 1000);
    const dist = Math.hypot(c.x - av.x, c.y - av.y);
    // Con «Reducir movimiento», salta al globo sin volar
    if (p.quieto || dist <= paso || toca(av.x, av.y, g)) {
      const llega = { ...av, x: c.x, y: c.y, ruta: null, movio: true, mira: (c.x >= av.x ? 1 : -1) as 1 | -1 };
      return coger(conEquipo(p, i, { ...e, avion: llega }), i, g.id, ahora);
    }
    const nx = av.x + ((c.x - av.x) / dist) * paso, ny = av.y + ((c.y - av.y) / dist) * paso;
    return conEquipo(p, i, { ...e, avion: { ...av, x: nx, y: ny, movio: true, mira: c.x >= av.x ? 1 : -1 } });
  }

  // Hacia un punto: coge lo primero que toque por el camino
  const r = av.ruta;
  const dist = Math.hypot(r.x - av.x, r.y - av.y);
  if (dist < 1) return conEquipo(p, i, { ...e, avion: { ...av, ruta: null, movio: false } });
  const paso = p.quieto ? dist : Math.min(dist, velocidadDe(e.cielo) * (dt / 1000));
  const libres = e.globos.filter(g => g.estado === 'libre');
  const muestras = p.quieto ? 1 : 3;
  for (let s = 1; s <= muestras; s++) {
    const f = (paso / dist) * (s / muestras);
    const x = av.x + (r.x - av.x) * f, y = av.y + (r.y - av.y) * f;
    const g = libres.find(gg => toca(x, y, gg));
    if (g) {
      const llega = { ...av, x, y, movio: true, mira: (r.x >= av.x ? 1 : -1) as 1 | -1 };
      return coger(conEquipo(p, i, { ...e, avion: llega }), i, g.id, ahora);
    }
  }
  const llegado = paso >= dist;
  return conEquipo(p, i, {
    ...e,
    avion: { ...av, x: av.x + (r.x - av.x) * (paso / dist), y: av.y + (r.y - av.y) * (paso / dist), movio: true, mira: r.x >= av.x ? 1 : -1, ruta: llegado ? null : av.ruta },
  });
}

/* ── Coger un globo ── */

/** Las estrellas de una frase: 3 sin fallos, 2 con uno, 1 con más; 0 sin combustible; +1 con la dorada; ×2 el vuelo final. */
export function estrellasDe(fallos: number, dorada: boolean, doble: boolean, sinGasolina = false): number {
  if (sinGasolina) return 0;
  const base = (fallos === 0 ? 3 : fallos === 1 ? 2 : 1) + (dorada ? 1 : 0);
  return base * (doble ? 2 : 1);
}

function coger(p: PartidaAvion, i: IndiceEquipo, id: string, ahora: number): PartidaAvion {
  let e = p.equipos[i];
  const g = e.globos.find(x => x.id === id);
  if (!g || g.estado !== 'libre') return p;
  const palabras = e.pancarta.map(x => x.palabra);
  const conGlobos = (cambia: (x: GloboAvion) => GloboAvion) => e.globos.map(x => (x.id === id ? cambia(x) : x));

  /* El globo del punto: la frase entera, el rizo y la frase siguiente */
  if (g.tipo === 'punto') {
    const estrellas = estrellasDe(e.fallos, e.doradaCogida, e.doble);
    const res: ResultadoFrase = { id: e.frase.id, k: e.k, estrellas, fallos: e.fallos, dorada: e.doradaCogida, sinGasolina: false, saltada: false, doble: e.doble };
    const { p: p2, ev } = evento(p, 'rizo', ahora, g.palabra);
    return conEquipo(p2, i, {
      ...e, globos: conGlobos(x => ({ ...x, estado: 'cogido', desde: ahora })), fase: 'rizo', finFase: ahora + RIZO,
      estrellas: e.estrellas + estrellas, resultados: [...e.resultados, res], evento: ev, porque: null, ayuda: null,
      avion: { ...e.avion, ruta: null },
    });
  }

  const ficha = encaja(e.frase, palabras, g.palabra);
  // La dorada solo vale si se ve (y en su sitio); una buena, si encaja
  if (ficha) {
    const pancarta = [...e.pancarta, { palabra: g.palabra, funcion: ficha.funcion, ...(ficha.coma ? { coma: true as const } : {}) }];
    const nuevas = pancarta.map(x => x.palabra);
    const { p: p2, ev } = evento(p, g.tipo === 'dorada' ? 'dorada' : 'pop', ahora, g.palabra);
    let globos = conGlobos(x => ({ ...x, estado: 'cogido', desde: ahora }));
    // ¿Había una trampa que imitaba a esta? La tarjeta del acierto (una vez por trampa)
    const imitada = globos.find(x => x.tipo === 'trampa' && x.estado === 'libre' && !x.avisada && x.trampa?.bien && normal(x.trampa.bien) === normal(g.palabra));
    let porque = e.porque;
    if (imitada?.trampa) {
      porque = { tipo: 'acierto', regla: imitada.trampa.regla, palabra: g.palabra, bien: imitada.trampa.bien, ej: imitada.trampa.ej, desde: ahora, hasta: ahora + ACIERTO };
      globos = globos.map(x => (x.id === imitada.id ? { ...x, avisada: true } : x));
    } else if (porque?.tipo === 'fallo') porque = null;
    let evento2 = ev;
    let p3 = p2;
    if (completa(e.frase, nuevas)) {
      // Entera: se van las trampas, sale el punto; la dorada se queda si aún cabe detrás
      const aunCabe = (x: GloboAvion) => x.tipo === 'dorada' && !!encaja(e.frase, nuevas, x.palabra);
      globos = globos.map(x => {
        if (x.tipo === 'punto') return { ...x, estado: 'libre', desde: ahora };
        if (x.estado === 'libre' || x.estado === 'huye') return aunCabe(x) && x.estado === 'libre' ? x : { ...x, estado: 'fuera', desde: ahora };
        return x;
      });
      const r = evento(p2, 'completa', ahora, g.palabra);
      p3 = r.p; evento2 = r.ev;
    }
    e = { ...e, pancarta, globos, doradaCogida: e.doradaCogida || g.tipo === 'dorada', evento: evento2, porque, ayuda: null, cursor: null, seguidos: 0 };
    // Persiguiendo, se para; pilotando con el dedo, sigue hacia el dedo
    return conEquipo(p3, i, e);
  }

  /* No va ahí: revienta, mareo, una gota menos y el porqué */
  const porQue = porQueFallo(e.frase, palabras, g);
  const fallos = e.fallos + 1;
  const gotas = e.gotas - 1;
  const seguidos = e.seguidos + 1;
  const { p: p2, ev } = evento(p, 'revienta', ahora, g.palabra);
  const globos = conGlobos(x => ({ ...x, estado: g.tipo === 'trampa' ? 'tachado' : 'huye', desde: ahora }));
  const falladas = [...e.falladas, { k: e.k, frase: e.frase.id, palabra: g.palabra, regla: porQue.regla, bien: porQue.bien, ej: porQue.ej }];
  const base: EquipoAvion = {
    ...e, globos, fallos, gotas, fallosTotales: e.fallosTotales + 1, falladas, evento: ev, cursor: null, seguidos,
    porque: { tipo: 'fallo', ...porQue, palabra: g.palabra, desde: ahora, hasta: ahora + PORQUE },
    avion: { ...e.avion, ruta: null, mareo: ahora + mareoDe(seguidos), movio: false },
  };
  if (gotas <= 0) {
    const res: ResultadoFrase = { id: e.frase.id, k: e.k, estrellas: 0, fallos, dorada: false, sinGasolina: true, saltada: false, doble: e.doble };
    const r = evento(p2, 'sinGasolina', ahora);
    return conEquipo(r.p, i, { ...base, fase: 'planea', finFase: ahora + PLANEA, resultados: [...e.resultados, res], evento: r.ev, ayuda: null });
  }
  // Desde el segundo fallo, el globo que va después brilla un momento tras el porqué
  const ayuda = fallos >= 2 ? {
    ids: globos.filter(x => x.estado === 'libre' && siguientes(e.frase, palabras).includes(normal(x.palabra))).map(x => x.id),
    desde: ahora + AYUDA_DESDE, hasta: ahora + AYUDA_HASTA,
  } : null;
  return conEquipo(p2, i, { ...base, ayuda });
}

/**
 * El porqué de un globo que no iba ahí: la regla de la trampa; si era una palabra de la frase (o la dorada) fuera de
 * sitio, la del patrón de la frase si lo que se ha cogido o lo que tocaba es de sus palabras clave; si no, «Esta
 * palabra va más adelante» (o, la dorada, «va en otro sitio»).
 */
export function porQueFallo(f: FraseAvion, pancarta: readonly string[], g: Pick<GloboAvion, 'palabra' | 'tipo' | 'trampa'>): { regla: string; bien?: string; ej?: string } {
  if (g.tipo === 'trampa' && g.trampa) return { regla: g.trampa.regla, bien: g.trampa.bien, ej: g.trampa.ej };
  const tocaba = siguientes(f, pancarta);
  const claves = (f.patron?.claves ?? []).map(normal);
  // El patrón explica el fallo si tocaba una de sus palabras clave, o si se ha cogido una antes de tiempo; con todas
  // ya colgadas («Is the ball…» y ahora «the»), el patrón ya está bien y no es lo que ha fallado
  const colgadas = new Set(pancarta.map(normal));
  const pendiente = claves.some(c => !colgadas.has(c));
  if (f.patron && (tocaba.some(w => claves.includes(w)) || (pendiente && claves.includes(normal(g.palabra))))) return { regla: f.patron.regla, ej: f.patron.ej };
  return { regla: g.tipo === 'dorada' ? 'dorada-sitio' : 'mas-adelante' };
}

/* ── El final ── */

function terminar(p: PartidaAvion): PartidaAvion {
  if (p.estado === 'fin') return p;
  const [a, b] = p.equipos;
  let ganador: IndiceEquipo[];
  if (p.solo) ganador = [0];
  else if (a.estrellas !== b.estrellas) ganador = [a.estrellas > b.estrellas ? 0 : 1];
  else if (a.fallosTotales !== b.fallosTotales) ganador = [a.fallosTotales < b.fallosTotales ? 0 : 1];
  else ganador = [0, 1];
  return { ...p, estado: 'fin', ganador };
}

/* ── Para la pantalla y el final ── */

/** Las frases completas de un equipo (con alguna estrella). */
export const frasesHechas = (e: EquipoAvion): number => e.resultados.filter(r => r.estrellas > 0).length;

/** Lo que más ha costado a un equipo: las frases con fallos o sin combustible, la que más primero (5 como mucho). */
export function masCostaron(e: EquipoAvion, n = 5): { frase: string; id: string; fallos: number; regla: string; bien?: string; ej?: string; palabra: string }[] {
  const porFrase = new Map<string, FalloAvion[]>();
  for (const f of e.falladas) porFrase.set(`${f.k}|${f.frase}`, [...(porFrase.get(`${f.k}|${f.frase}`) ?? []), f]);
  return [...porFrase.entries()]
    .sort((x, y) => y[1].length - x[1].length || x[1][0].k - y[1][0].k)
    .slice(0, n)
    .map(([clave, fs]) => {
      const primero = fs.find(x => x.regla !== 'mas-adelante') ?? fs[0];
      return { frase: fs[0].frase, id: clave, fallos: fs.length, regla: primero.regla, bien: primero.bien, ej: primero.ej, palabra: primero.palabra };
    });
}

/**
 * La regla que sale en el repaso de una frase: la del fallo, salvo que fuera «va más adelante» (que fuera de la
 * partida no dice nada): entonces, la del patrón de la frase o la de su primera trampa, que es lo que la frase enseña.
 */
export function reglaDeRepaso(f: FraseAvion | undefined, c: { regla: string; bien?: string; ej?: string; palabra: string }): { regla: string; w: string; bien?: string; ej?: string } {
  if (c.regla !== 'mas-adelante' || !f) return { regla: c.regla, w: c.palabra, bien: c.bien, ej: c.ej };
  if (f.patron) return { regla: f.patron.regla, w: c.palabra, ej: f.patron.ej };
  const t = f.trampas[0];
  return t ? { regla: t.regla, w: t.palabra, bien: t.bien, ej: t.ej } : { regla: c.regla, w: c.palabra };
}

/** Las frases que se falló (de los dos equipos), para «Revancha con las difíciles». */
export const dificilesDePartida = (p: PartidaAvion): string[] =>
  [...new Set(p.equipos.flatMap(e => [...e.falladas.map(f => f.frase), ...e.resultados.filter(r => r.sinGasolina).map(r => r.id)]))];

/** Las saltadas por el docente: salen al final, «revisar el banco». */
export const saltadasDePartida = (p: PartidaAvion): string[] => [...new Set(p.equipos.flatMap(e => e.resultados.filter(r => r.saltada).map(r => r.id)))];

/** Lo que queda de partida (por tiempo) o del plazo del que va detrás. */
export function quedaDe(p: PartidaAvion): number | null {
  if (p.duracion > 0) return Math.max(0, p.duracion - p.ahora);
  if (p.limite !== null) return Math.max(0, p.limite - p.ahora);
  return null;
}
