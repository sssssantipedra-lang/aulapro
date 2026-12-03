/**
 * «Monstruos glotones» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7): la lógica de la partida, como un reductor
 * puro con semilla. La pantalla es `components/juegos/MonstruosGlotones.tsx` y el banco, `bancos/ingles/`.
 *
 * Llega un monstruo con un antojo («I only eat things that go with AN!»), hay una despensa de cosas y cada equipo pone
 * en el plato **todo lo que le gusta y nada más**. Al servir (o al acabarse la paciencia) el monstruo se come lo
 * bueno, escupe lo que no era y señala lo que faltaba. Cada equipo va a su paso; gana quien tenga más puntos al acabar
 * el tiempo (empate: un monstruo más a muerte súbita, con el mismo antojo para los dos).
 *
 * - **Puntos**: +1 por cosa buena, −1 por intrusa (el plato nunca baja de 0); plato perfecto, +2 y, si se sirvió en la
 *   primera mitad de la paciencia, +1 de propina. Tres platos perfectos seguidos traen un **monstruo dorado** (todo
 *   vale doble). El último minuto es la **hora punta**: todo vale doble. El dorado y la hora punta **no se
 *   multiplican entre sí** (×2 como mucho) y, en la hora punta, el plato perfecto vale +1 en vez de +2: con ×4 el
 *   último minuto decidía la partida (revisión del 1-12-2026). **Remontada**: al equipo que va 10 puntos o más por
 *   detrás le llega un monstruo dorado de regalo, como mucho uno de cada tres (no depende de los platos perfectos,
 *   que es justo lo que no consigue quien va detrás).
 * - **Que nadie copie**: el monstruo n.º k de los dos equipos tiene el mismo antojo y la despensa la misma forma
 *   (cuántas buenas y cuántas cosas), con cosas distintas (`moldes`).
 * - **«Revancha con las difíciles»**: uno de cada tres monstruos trae en su despensa lo que se falló la partida
 *   anterior (de los dos equipos).
 * - **Toda la clase**: con un solo equipo, la misma partida contra el récord del dispositivo.
 * El tiempo llega en las acciones (`tick`, `alternar`, `servir`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla, barajar, entre, type Azar } from './azar';
import { dibujoPorId } from './dibujos';
import type { IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';
import { MENUS_MONSTRUOS, type CategoriaMonstruo, type CosaMonstruo, type MenuMonstruo } from './bancos/ingles';
import { NUMEROS_EN } from './bancos/ingles/menus-p12';

export type { CategoriaMonstruo, CosaMonstruo, MenuMonstruo } from './bancos/ingles';
export { NUMEROS_EN };

export const MEZCLA = 'mezcla';

/* ── Medidas de la partida ── */

/** La paciencia de cada monstruo (ms), por tramo. */
export const PACIENCIA: Record<Tramo, number> = { p12: 30000, p34: 25000, p56: 22000, e12: 20000, e34: 20000 };
/** Cuántas cosas hay en la despensa y cuántas le gustan, por tramo (los dos, entre un mínimo y un máximo). */
export const DESPENSA: Record<Tramo, { cosas: readonly [number, number]; buenas: readonly [number, number] }> = {
  p12: { cosas: [6, 6], buenas: [2, 3] },
  p34: { cosas: [8, 8], buenas: [2, 4] },
  p56: { cosas: [9, 9], buenas: [3, 4] },
  e12: { cosas: [9, 10], buenas: [3, 4] },
  e34: { cosas: [9, 10], buenas: [3, 4] },
};
export type NivelPaciencia = 'tranquila' | 'normal' | 'exigente';
export const FACTOR_PACIENCIA: Record<NivelPaciencia, number> = { tranquila: 1.3, normal: 1, exigente: 0.8 };
/** Lo que tarda en llegar el monstruo (sin contar para la paciencia). */
export const LLEGADA = 800;
/** El banquete: el monstruo se come lo bueno, escupe lo malo y señala lo que faltaba. */
export const BANQUETE = 2500;
/**
 * Con algo mal (de más o de menos), un poco más: es la espera del equipo que falla (apartado 2.5) y el tiempo de leer
 * por qué. La especificación pedía 2,5 s en todos los casos; jugado en el navegador, no daba para leer la nota.
 */
export const BANQUETE_FALLO = 3800;
/** Si se va con hambre, más corto. */
export const SE_VA = 1600;
/** El último minuto, la hora punta: todo vale doble. */
export const HORA_PUNTA = 60000;
/** Platos perfectos seguidos para el monstruo dorado. */
export const RACHA_DORADA = 3;
/** Quien va tantos puntos por detrás recibe un monstruo dorado de regalo, como mucho uno de cada `CADA_REGALO`. */
export const REMONTADA = 10;
export const CADA_REGALO = 3;
/** Monstruos de desempate como mucho; después, empate. */
export const MAX_MUERTE = 3;
/** Cuántas formas de monstruo hay (redondo, cuadrado, triangular) y cuántos colores. */
export const FORMAS = 3;
export const TONOS = 6;
/** Cada cuántos monstruos entra uno de la revancha (el 3.º, el 6.º…). */
export const CADA_REVANCHA = 3;

/* ── El banco ── */

const POR_ID = new Map<string, { cosa: CosaMonstruo; menu: MenuMonstruo }>();
for (const m of MENUS_MONSTRUOS) for (const c of m.cosas) POR_ID.set(c.id, { cosa: c, menu: m });

export const cosaPorId = (id: string): CosaMonstruo | undefined => POR_ID.get(id)?.cosa;
export const menuDeCosa = (id: string): MenuMonstruo | undefined => POR_ID.get(id)?.menu;
export const menuPorId = (id: string, menus: readonly MenuMonstruo[] = MENUS_MONSTRUOS): MenuMonstruo | undefined => menus.find(m => m.id === id);
export const categoriaDe = (m: MenuMonstruo, cat: string): CategoriaMonstruo | undefined => m.categorias.find(c => c.id === cat);

/** Los menús de un tramo. Los que piden voz (cómo suena -ed), solo si hay voz en inglés. */
export const menusDelTramo = (tramo: Tramo, conVoz: boolean, menus: readonly MenuMonstruo[] = MENUS_MONSTRUOS): MenuMonstruo[] =>
  menus.filter(m => m.tramos.includes(tramo) && (conVoz || !m.conVoz));

/** Los menús de una partida: el foco elegido o, con «Menús variados», todos los del tramo. */
export function menusDePartida(tramo: Tramo, foco: string, conVoz: boolean, menus: readonly MenuMonstruo[] = MENUS_MONSTRUOS): MenuMonstruo[] {
  const del = menusDelTramo(tramo, conVoz, menus);
  const uno = del.filter(m => m.id === foco);
  return uno.length > 0 ? uno : del;
}

/* ── La partida ── */

export interface Monstruo {
  /** El n.º del monstruo del equipo (desde 0); en la muerte súbita, el que toque. */
  k: number;
  menu: string;
  cat: string;
  /** Las cosas de la despensa, en su orden. */
  despensa: string[];
  /** Las que le gustan. */
  buenas: string[];
  dorado: boolean;
  /** En los colores y los números de 1.º y 2.º: las dos primeras veces, el cartel lleva el color o la cifra. */
  ayuda: boolean;
  forma: number;
  tono: number;
  /** Cuando empezó a llegar y cuando empieza a contar la paciencia (tiempo de juego, ms). */
  llegada: number;
  desde: number;
  paciencia: number;
  /** Uno de desempate. */
  muerte?: boolean;
}

/** Lo que pasó con un plato. */
export interface Resultado {
  k: number;
  menu: string;
  cat: string;
  bien: string[];
  sobran: string[];
  faltan: string[];
  /** Puntos antes del multiplicador: buenas menos intrusas (desde 0), +2 de plato perfecto y +1 de propina. */
  base: number;
  perfecto: boolean;
  propina: boolean;
  /** Se fue con el plato vacío (por la paciencia). */
  hambre: boolean;
  /** Se acabó el tiempo de la partida. */
  porTiempo: boolean;
  factor: number;
  dorado: boolean;
  horaPunta: boolean;
  puntos: number;
  /** Tiempo de juego al servir. */
  servido: number;
}

export type FaseEquipo = 'llegando' | 'eligiendo' | 'banquete' | 'listo';

/** Lo fallado: una cosa puesta de más (`sobra`) o dejada en la despensa (`falta`). */
export interface Fallo { id: string; tipo: 'sobra' | 'falta'; k: number }

export interface EquipoMonstruos {
  puntos: number;
  /** Platos perfectos seguidos. */
  racha: number;
  perfectos: number;
  platos: number;
  fase: FaseEquipo;
  monstruo: Monstruo | null;
  plato: string[];
  /** Cuándo acaba el banquete. */
  hasta: number;
  resultado: Resultado | null;
  /** Todo lo que ha estado en su despensa en la partida (para no repetir). */
  dadas: string[];
  fallos: Fallo[];
  /** Por categoría (`menu:cat`), lo bien decidido y lo mal: para «Lo que mejor se os da». */
  porCategoria: Record<string, { bien: number; mal: number }>;
  /** Cuántos monstruos de cada categoría ha tenido (la ayuda del cartel, las dos primeras). */
  vistasCat: Record<string, number>;
  doradoPendiente: boolean;
  /** Cuántos monstruos ha tenido (el n.º del siguiente). */
  siguiente: number;
  /** El n.º del último monstruo dorado de regalo (remontada), o -99. */
  regalo: number;
}

/** La forma del monstruo n.º k, la misma para los dos equipos. */
export interface Molde { menu: string; cat: string; buenas: number; cosas: number; forma: number; tono: number }

export type EstadoPartida = 'jugando' | 'muerte' | 'fin';

export interface PartidaMonstruos {
  tramo: Tramo;
  foco: string;
  /** Los menús de la partida. */
  menus: string[];
  semilla: number;
  /** Lo que dura (ms). */
  duracion: number;
  factorPaciencia: number;
  equipos: EquipoMonstruos[];
  moldes: Molde[];
  /** Lo que tuvo el primer equipo en su despensa n.º k: el otro no recibe lo mismo. */
  parejas: string[][];
  /** Lo que se falló la partida anterior (revancha) y lo visto en el dispositivo. */
  revancha: string[];
  vistos: string[];
  estado: EstadoPartida;
  /** Monstruos de desempate jugados. */
  muertes: number;
  ganador: IndiceEquipo[] | null;
}

export interface OpcionesPartida {
  tramo: Tramo;
  foco: string;
  /** Minutos. */
  minutos: number;
  paciencia: NivelPaciencia;
  semilla: number;
  /** Si hay voz en inglés (para el menú de -ed). */
  conVoz: boolean;
  /** 2 equipos o 1 («Toda la clase»). */
  equipos?: 1 | 2;
  revancha?: readonly string[];
  vistos?: readonly string[];
}

const equipoNuevo = (): EquipoMonstruos => ({
  puntos: 0, racha: 0, perfectos: 0, platos: 0, fase: 'listo', monstruo: null, plato: [], hasta: 0, resultado: null,
  dadas: [], fallos: [], porCategoria: {}, vistasCat: {}, doradoPendiente: false, siguiente: 0, regalo: -99,
});

const menu = (id: string): MenuMonstruo => menuPorId(id)!;

export function nuevaPartidaMonstruos(o: OpcionesPartida): PartidaMonstruos {
  const menus = menusDePartida(o.tramo, o.foco, o.conVoz).map(m => m.id);
  let p: PartidaMonstruos = {
    tramo: o.tramo, foco: o.foco, menus, semilla: o.semilla >>> 0, duracion: Math.max(1, o.minutos) * 60000,
    factorPaciencia: FACTOR_PACIENCIA[o.paciencia] ?? 1,
    equipos: Array.from({ length: o.equipos ?? 2 }, equipoNuevo), moldes: [], parejas: [],
    revancha: [...(o.revancha ?? [])].filter(id => POR_ID.has(id)),
    vistos: [...(o.vistos ?? [])], estado: 'jugando', muertes: 0, ganador: null,
  };
  for (let i = 0; i < p.equipos.length; i++) p = conMonstruo(p, i as IndiceEquipo, 0);
  return p;
}

const conEquipo = (p: PartidaMonstruos, i: number, e: EquipoMonstruos): PartidaMonstruos =>
  ({ ...p, equipos: p.equipos.map((x, j) => (j === i ? e : x)) });

/* ── Elegir las cosas ── */

/** Las cosas de una categoría que pueden salir como buenas con un monstruo de esa categoría (sin la del cartel). */
export function buenasPosibles(m: MenuMonstruo, cat: string): CosaMonstruo[] {
  const c = categoriaDe(m, cat);
  return m.cosas.filter(x => x.cat === cat && x.id !== c?.ejemploId);
}

/** Elige `n` de `pool` por preferencia: primero las que puntúan más, al azar entre iguales. */
function elegir<T>(az: Azar, pool: readonly T[], n: number, nota: (x: T) => number): T[] {
  const conNota = barajar(az, pool).map(x => ({ x, n: nota(x) }));
  conNota.sort((a, b) => b.n - a.n);
  return conNota.slice(0, n).map(y => y.x);
}

/** El molde del monstruo n.º k: si el otro equipo ya lo tuvo, el mismo; si no, uno nuevo. */
function moldeNuevo(p: PartidaMonstruos, az: Azar, k: number, anterior: Molde | undefined): Molde {
  const menus = p.menus.map(menu);
  const d = DESPENSA[p.tramo];
  // Revancha: uno de cada tres monstruos con una cosa de las difíciles como buena (si alguna es de estos menús)
  if (p.revancha.length > 0 && k % CADA_REVANCHA === CADA_REVANCHA - 1) {
    const dificiles = p.revancha.map(id => ({ id, m: menus.find(m => m.cosas.some(c => c.id === id)) })).filter(x => x.m);
    if (dificiles.length > 0) {
      const { id, m } = dificiles[Math.floor(az() * dificiles.length)];
      const cat = m!.cosas.find(c => c.id === id)!.cat;
      return molde(az, m!, cat, d);
    }
  }
  // Variado: ni la categoría de los dos últimos monstruos, primero el menú que menos ha salido y, en él, la categoría
  const opciones = menus.flatMap(m => m.categorias.filter(c => buenasPosibles(m, c.id).length >= d.buenas[0]).map(c => ({ m, cat: c.id })));
  const recientes = new Set([...p.moldes.slice(-2), ...(anterior ? [anterior] : [])].map(x => `${x.menu}:${x.cat}`));
  const distintas = opciones.filter(o => !recientes.has(`${o.m.id}:${o.cat}`));
  const lista = distintas.length > 0 ? distintas : opciones;
  const usos = (f: (x: Molde) => boolean) => p.moldes.filter(f).length;
  const menosUsadas = <T,>(xs: readonly T[], uso: (x: T) => number): T[] => {
    const min = Math.min(...xs.map(uso));
    return xs.filter(x => uso(x) === min);
  };
  const idsMenu = menosUsadas([...new Set(lista.map(o => o.m.id))], id => usos(x => x.menu === id));
  const idMenu = idsMenu[Math.floor(az() * idsMenu.length)];
  const deEse = menosUsadas(lista.filter(o => o.m.id === idMenu), o => usos(x => x.menu === o.m.id && x.cat === o.cat));
  const o = deEse[Math.floor(az() * deEse.length)];
  return molde(az, o.m, o.cat, d);
}

function molde(az: Azar, m: MenuMonstruo, cat: string, d: { cosas: readonly [number, number]; buenas: readonly [number, number] }): Molde {
  const posibles = buenasPosibles(m, cat).length;
  const otras = m.cosas.filter(c => c.cat !== cat && !categoriaDe(m, c.cat)?.nuncaIntrusa).length;
  // En un conjunto pequeño (las estaciones, BOTH) caben pocas buenas distintas para los dos equipos: como mucho, la
  // mitad, aunque sean menos de las que pide el tramo (si no, los dos equipos tendrían las mismas)
  const tope = Math.max(1, Math.floor(posibles / 2));
  const buenas = Math.max(1, Math.min(entre(az, d.buenas[0], d.buenas[1]), posibles, tope));
  // Y pocas intrusas distintas (los días, meses y estaciones): la despensa encoge antes que repetir las del otro
  const cosas = Math.max(buenas + 1, Math.min(entre(az, d.cosas[0], d.cosas[1]), buenas + Math.floor(otras / 2)));
  return { menu: m.id, cat, buenas, cosas, forma: Math.floor(az() * FORMAS), tono: Math.floor(az() * TONOS) };
}

/** La primera letra de una palabra, sin tilde. */
const inicial = (w: string) => w.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toLowerCase();

/**
 * Las cosas de la despensa de un equipo para un molde: las buenas de su categoría y el resto de las otras categorías
 * del mismo menú, repartidas. Nunca las del otro equipo en ese mismo monstruo; si se puede, ni las que el equipo ya ha
 * tenido ni las vistas hace poco en el dispositivo. Con revancha, primero las difíciles. Las de una categoría
 * `nuncaIntrusa` (BOTH: valen también con las otras) nunca son intrusas.
 */
function despensaPara(p: PartidaMonstruos, az: Azar, e: EquipoMonstruos, mo: Molde, prohibidas: ReadonlySet<string>, conRevancha: boolean): { despensa: string[]; buenas: string[] } {
  const m = menu(mo.menu);
  const c = categoriaDe(m, mo.cat);
  const dadas = new Set(e.dadas);
  const vistos = new Set(p.vistos);
  const dificiles = new Set(conRevancha ? p.revancha : []);
  const nota = (x: CosaMonstruo) => (prohibidas.has(x.id) ? -100 : 0) + (dificiles.has(x.id) ? 40 : 0) + (dadas.has(x.id) ? 0 : 8) + (vistos.has(x.id) ? 0 : 2);
  const buenas = elegir(az, buenasPosibles(m, mo.cat), mo.buenas, nota);
  // Los dibujos ya usados no se repiten en la despensa (los números usan los mismos dibujos con otra cantidad)
  const dibujos = new Set(buenas.map(x => x.dibujo).filter(Boolean));
  const objetivo = m.tipo === 'numeros' ? Number(mo.cat) : 0;
  const otrasCats = barajar(az, m.categorias.filter(x => x.id !== mo.cat && !x.nuncaIntrusa).map(x => x.id));
  const malas: CosaMonstruo[] = [];
  const faltan = mo.cosas - buenas.length;
  // Una trampa (con nota) entre las intrusas, si la hay: es lo que más enseña
  let trampas = 0;
  // Primero sin las del otro equipo; solo si no hay más remedio (un menú pequeño), con ellas
  for (let vuelta = 0; malas.length < faltan && vuelta < faltan * 3 * otrasCats.length; vuelta++) {
    const estricta = vuelta < faltan * otrasCats.length * 2;
    const cat = otrasCats[vuelta % otrasCats.length];
    const pool = m.cosas.filter(x => x.cat === cat && x.id !== c?.ejemploId && !malas.includes(x) && !(x.dibujo && dibujos.has(x.dibujo))
      && (!estricta || !prohibidas.has(x.id)));
    if (pool.length === 0) continue;
    const [x] = elegir(az, pool, 1, y => nota(y)
      + (trampas === 0 && y.nota ? 3 : 0)
      // En los números, las cantidades cercanas al antojo: hay que contar de verdad
      + (objetivo && y.cuenta ? Math.max(0, 4 - Math.abs(y.cuenta - objetivo)) : 0));
    malas.push(x);
    if (x.nota) trampas++;
    if (x.dibujo) dibujos.add(x.dibujo);
  }
  return { despensa: barajar(az, [...buenas, ...malas]).map(x => x.id), buenas: buenas.map(x => x.id) };
}

/** Pone en marcha el siguiente monstruo de un equipo, que llega en `ahora`. */
function conMonstruo(p: PartidaMonstruos, i: IndiceEquipo, ahora: number, muerte?: Molde): PartidaMonstruos {
  const az = azarConSemilla(p.semilla);
  const e = p.equipos[i];
  const k = e.siguiente;
  let moldes = p.moldes, parejas = p.parejas;
  let mo: Molde;
  let prohibidas = new Set<string>();
  if (muerte) {
    mo = muerte;
    const otro = p.equipos[i === 0 ? 1 : 0]?.monstruo;
    if (otro?.muerte) prohibidas = new Set(otro.despensa);
  } else if (moldes[k]) {
    mo = moldes[k];
    prohibidas = new Set(parejas[k] ?? []);
  } else {
    mo = moldeNuevo(p, az.azar, k, moldes[k - 1]);
    moldes = [...moldes, mo];
  }
  const revancha = !muerte && p.revancha.length > 0 && k % CADA_REVANCHA === CADA_REVANCHA - 1;
  const { despensa, buenas } = despensaPara(p, az.azar, e, mo, prohibidas, revancha);
  if (!muerte && !p.parejas[k]) parejas = [...parejas, despensa];
  const m = menu(mo.menu);
  const claveCat = `${mo.menu}:${mo.cat}`;
  const vistas = e.vistasCat[claveCat] ?? 0;
  const regalo = !muerte && !e.doradoPendiente && vaMuyPorDetras(p, i) && k - e.regalo >= CADA_REGALO;
  const monstruo: Monstruo = {
    k, menu: mo.menu, cat: mo.cat, despensa, buenas, dorado: (e.doradoPendiente || regalo) && !muerte,
    ayuda: (m.tipo === 'colores' || m.tipo === 'numeros') && vistas < 2,
    forma: mo.forma, tono: mo.tono, llegada: ahora, desde: ahora + LLEGADA,
    paciencia: Math.round(PACIENCIA[p.tramo] * p.factorPaciencia), ...(muerte ? { muerte: true } : {}),
  };
  const nuevo: EquipoMonstruos = {
    ...e, fase: 'llegando', monstruo, plato: [], hasta: ahora + LLEGADA, resultado: null,
    dadas: [...e.dadas, ...despensa], vistasCat: { ...e.vistasCat, [claveCat]: vistas + 1 },
    doradoPendiente: muerte ? e.doradoPendiente : false, siguiente: k + 1, regalo: regalo ? k : e.regalo,
  };
  return { ...conEquipo(p, i, nuevo), semilla: az.semilla(), moldes, parejas };
}

/* ── Servir ── */

/** Si el tiempo de juego `ahora` es de la hora punta (el último minuto; no en el desempate). */
export const esHoraPunta = (p: PartidaMonstruos, ahora: number): boolean =>
  p.estado === 'jugando' && ahora >= p.duracion - HORA_PUNTA && ahora < p.duracion;

/** Si un equipo va `REMONTADA` puntos o más por detrás del otro (con dos equipos). */
function vaMuyPorDetras(p: PartidaMonstruos, i: number): boolean {
  if (p.equipos.length < 2) return false;
  return p.equipos[i === 0 ? 1 : 0].puntos - p.equipos[i].puntos >= REMONTADA;
}

function servir(p: PartidaMonstruos, i: IndiceEquipo, ahora: number, porTiempo = false): PartidaMonstruos {
  const e = p.equipos[i];
  const m = e.monstruo;
  if (!m || e.fase !== 'eligiendo') return p;
  const buenas = new Set(m.buenas);
  const bien = e.plato.filter(id => buenas.has(id));
  const sobran = e.plato.filter(id => !buenas.has(id));
  const faltan = m.buenas.filter(id => !e.plato.includes(id));
  const hambre = e.plato.length === 0;
  const perfecto = !hambre && sobran.length === 0 && faltan.length === 0;
  const propina = perfecto && ahora - m.desde <= m.paciencia / 2;
  const horaPunta = esHoraPunta(p, ahora);
  // El dorado y la hora punta no se multiplican entre sí
  const factor = m.dorado || horaPunta ? 2 : 1;
  const base = Math.max(0, bien.length - sobran.length) + (perfecto ? (horaPunta ? 1 : 2) : 0) + (propina ? 1 : 0);
  const puntos = base * factor;
  const resultado: Resultado = {
    k: m.k, menu: m.menu, cat: m.cat, bien, sobran, faltan, base, perfecto, propina, hambre, porTiempo,
    factor, dorado: m.dorado, horaPunta, puntos, servido: ahora,
  };
  // Lo fallado (si se acabó el tiempo con el plato vacío no se ha decidido nada: no cuenta)
  const decidio = !(hambre && porTiempo);
  const fallos: Fallo[] = decidio ? [
    ...e.fallos, ...sobran.map(id => ({ id, tipo: 'sobra' as const, k: m.k })), ...faltan.map(id => ({ id, tipo: 'falta' as const, k: m.k })),
  ] : e.fallos;
  const clave = `${m.menu}:${m.cat}`;
  const antes = e.porCategoria[clave] ?? { bien: 0, mal: 0 };
  const porCategoria = decidio ? { ...e.porCategoria, [clave]: { bien: antes.bien + bien.length, mal: antes.mal + sobran.length + faltan.length } } : e.porCategoria;
  let racha = perfecto ? e.racha + 1 : 0;
  let doradoPendiente = e.doradoPendiente;
  if (perfecto && racha >= RACHA_DORADA) { doradoPendiente = true; racha = 0; }
  const nuevo: EquipoMonstruos = {
    ...e, puntos: e.puntos + puntos, racha, perfectos: e.perfectos + (perfecto ? 1 : 0), platos: e.platos + (hambre ? 0 : 1),
    fase: 'banquete', hasta: ahora + (hambre ? SE_VA : perfecto ? BANQUETE : BANQUETE_FALLO), resultado, fallos, porCategoria, doradoPendiente,
  };
  return conEquipo(p, i, nuevo);
}

/* ── El reductor ── */

export type AccionMonstruos =
  | { tipo: 'tick'; ahora: number }
  | { tipo: 'alternar'; equipo: IndiceEquipo; id: string; ahora: number }
  | { tipo: 'servir'; equipo: IndiceEquipo; ahora: number };

export function reducirMonstruos(p: PartidaMonstruos, a: AccionMonstruos): PartidaMonstruos {
  if (p.estado === 'fin') return p;
  switch (a.tipo) {
    case 'alternar': {
      const e = p.equipos[a.equipo];
      if (!e || e.fase !== 'eligiendo' || !e.monstruo?.despensa.includes(a.id)) return p;
      const plato = e.plato.includes(a.id) ? e.plato.filter(x => x !== a.id) : [...e.plato, a.id];
      return conEquipo(p, a.equipo, { ...e, plato });
    }
    case 'servir': {
      const e = p.equipos[a.equipo];
      if (!e || e.fase !== 'eligiendo' || e.plato.length === 0) return p;
      return servir(p, a.equipo, a.ahora);
    }
    case 'tick': return avanzar(p, a.ahora);
  }
}

/** El paso del tiempo: llegadas, paciencias, banquetes, el final y el desempate. */
function avanzar(p0: PartidaMonstruos, ahora: number): PartidaMonstruos {
  let p = p0;
  const acabado = p.estado === 'jugando' && ahora >= p.duracion;
  for (let i = 0; i < p.equipos.length; i++) {
    const eq = i as IndiceEquipo;
    let e = p.equipos[i];
    if (e.fase === 'llegando' && ahora >= e.hasta) {
      // Se acabó la partida mientras llegaba: se va sin más
      if (acabado) { p = conEquipo(p, i, { ...e, fase: 'listo', monstruo: null }); continue; }
      e = { ...e, fase: 'eligiendo' };
      p = conEquipo(p, i, e);
    }
    if (e.fase === 'eligiendo' && e.monstruo) {
      if (acabado) {
        // Se acabó el tiempo: come lo que haya en el plato; con el plato vacío, se va
        p = e.plato.length > 0 ? servir(p, eq, ahora, true) : conEquipo(p, i, { ...e, fase: 'listo', monstruo: null });
        continue;
      }
      if (ahora >= e.monstruo.desde + e.monstruo.paciencia) { p = servir(p, eq, ahora); continue; }
    }
    if (e.fase === 'banquete' && ahora >= e.hasta) {
      if (p.estado === 'jugando' && ahora < p.duracion) p = conMonstruo(p, eq, ahora);
      else p = conEquipo(p, i, { ...e, fase: 'listo' });
    }
  }
  if (acabado || p.estado === 'muerte') p = cerrar(p, ahora);
  // Sin nada nuevo, el mismo objeto: la pantalla no se vuelve a pintar en cada fotograma
  return p === p0 ? p0 : p;
}

/** Con todos los equipos ya servidos: el final o el desempate. */
function cerrar(p: PartidaMonstruos, ahora: number): PartidaMonstruos {
  if (!p.equipos.every(e => e.fase === 'listo')) return p;
  if (p.equipos.length < 2) return { ...p, estado: 'fin', ganador: [0] };
  const [a, b] = p.equipos;
  if (a.puntos !== b.puntos) return { ...p, estado: 'fin', ganador: [a.puntos > b.puntos ? 0 : 1] };
  if (p.muertes >= MAX_MUERTE) return { ...p, estado: 'fin', ganador: [0, 1] };
  // Muerte súbita: un monstruo más, con el mismo antojo y la misma forma de despensa para los dos
  const az = azarConSemilla(p.semilla);
  const anterior = p.moldes[p.moldes.length - 1];
  const mo = moldeNuevo({ ...p, revancha: [] }, az.azar, -1, anterior);
  let q: PartidaMonstruos = { ...p, estado: 'muerte', muertes: p.muertes + 1, semilla: az.semilla() };
  q = conMonstruo(q, 0, ahora, mo);
  q = conMonstruo(q, 1, ahora, mo);
  return q;
}

/* ── Para la pantalla: lo que se enseña ── */

export type IdiomaInterfaz = 'es' | 'ca' | 'en';

/** La forma buena de una cosa, entera: «an apple», «box → boxes», «duck → d», «7 → seven». */
export function formaBuena(c: CosaMonstruo, m: MenuMonstruo): string {
  if (m.tipo === 'letras') return `${c.texto} → ${c.cat}`;
  if (m.tipo === 'colores') return `${c.texto} → ${c.cat}`;
  if (m.tipo === 'numeros') return `${c.cuenta} → ${NUMEROS_EN[(c.cuenta ?? 1) - 1]}`;
  if (c.resuelto) return c.resuelto;
  const cat = categoriaDe(m, c.cat);
  return `${c.texto} → ${cat?.cartel ?? c.cat}`;
}

/**
 * La trampa del sonido inicial (1.º y 2.º): la palabra en la lengua del alumnado empieza por otra de las letras del
 * menú («pez» y fish). Se deriva del diccionario de dibujos, sin escribirla a mano.
 */
export function trampaDeLetra(c: CosaMonstruo, m: MenuMonstruo, lang: IdiomaInterfaz): string | null {
  if (m.tipo !== 'letras' || lang === 'en' || !c.dibujo) return null;
  const d = dibujoPorId(c.dibujo);
  if (!d) return null;
  // En catalán y valenciano solo si todas las formas aceptadas empiezan igual: «creïlla» y «patata», «safanòria» y
  // «pastanaga» cambian de un sitio a otro, y en un aula de Cataluña la nota no tendría sentido
  if (lang === 'ca' && (d.va.dubtosa || d.va.acceptades.some(x => inicial(x) !== inicial(d.va.palabra)))) return null;
  const propia = lang === 'es' ? d.es.palabra : d.va.palabra;
  if (!propia) return null;
  const l = inicial(propia);
  if (l === c.cat || !m.categorias.some(x => x.id === l)) return null;
  return lang === 'es'
    ? `En castellano es «${propia}», pero ${c.texto} empieza por ${c.cat}.`
    : `En català és «${propia}», però ${c.texto} comença per ${c.cat}.`;
}

/** Si una cosa es de las que se suelen fallar (tiene nota o es una trampa del sonido inicial). */
export const esTrampa = (c: CosaMonstruo, m: MenuMonstruo, lang: IdiomaInterfaz): boolean => !!c.nota || !!trampaDeLetra(c, m, lang);

/** Por qué una cosa va (o no va) en su categoría: su nota de trampa o, si no tiene, la regla de su categoría. */
export function porQue(c: CosaMonstruo, m: MenuMonstruo, lang: IdiomaInterfaz): string {
  if (c.nota) return c.nota[lang];
  const trampa = trampaDeLetra(c, m, lang);
  if (trampa) return trampa;
  return categoriaDe(m, c.cat)?.regla[lang] ?? '';
}

/** Lo fallado de un equipo, de lo más fallado a lo menos (y, entre iguales, lo último primero). */
export function masFalladas(e: EquipoMonstruos, n = 5): { id: string; veces: number; sobra: number; falta: number }[] {
  const por = new Map<string, { id: string; veces: number; sobra: number; falta: number; ultimo: number }>();
  e.fallos.forEach((f, orden) => {
    const x = por.get(f.id) ?? { id: f.id, veces: 0, sobra: 0, falta: 0, ultimo: 0 };
    x.veces++; x[f.tipo]++; x.ultimo = orden;
    por.set(f.id, x);
  });
  return [...por.values()].sort((a, b) => b.veces - a.veces || b.ultimo - a.ultimo).slice(0, n)
    .map(x => ({ id: x.id, veces: x.veces, sobra: x.sobra, falta: x.falta }));
}

/** Decisiones como mínimo en una categoría para «Lo que mejor se os da». */
export const MIN_DECISIONES_MEJOR = 5;

/**
 * «Lo que mejor se os da»: la categoría con más acierto, con `MIN_DECISIONES_MEJOR` decisiones como mínimo y
 * ponderada por cuántas son (2 de 2 no gana a 20 de 21: se cuenta como si hubiera dos fallos más).
 */
export function loMejor(e: EquipoMonstruos): { menu: string; cat: string } | null {
  let mejor: { menu: string; cat: string; r: number; n: number } | null = null;
  for (const [clave, v] of Object.entries(e.porCategoria)) {
    if (v.bien + v.mal < MIN_DECISIONES_MEJOR || v.bien === 0) continue;
    const r = v.bien / (v.bien + v.mal + 2);
    if (!mejor || r > mejor.r || (r === mejor.r && v.bien > mejor.n)) {
      const [menu, cat] = clave.split(':');
      mejor = { menu, cat, r, n: v.bien };
    }
  }
  return mejor ? { menu: mejor.menu, cat: mejor.cat } : null;
}

/** Todo lo fallado en la partida (de los dos equipos), para «Revancha con las difíciles». */
export const falladasDePartida = (p: PartidaMonstruos): string[] => [...new Set(p.equipos.flatMap(e => e.fallos.map(f => f.id)))];

/** Todo lo que ha salido en la partida, para los vistos del dispositivo. */
export const dadasDePartida = (p: PartidaMonstruos): string[] => [...new Set(p.equipos.flatMap(e => e.dadas))];

/** Lo que queda de partida (ms), nunca menos de 0. */
export const quedaDePartida = (p: PartidaMonstruos, ahora: number): number => Math.max(0, p.duracion - ahora);

/** Lo que le queda de paciencia al monstruo (de 0 a 1). */
export function pacienciaQueda(m: Monstruo, ahora: number): number {
  if (ahora <= m.desde) return 1;
  return Math.max(0, Math.min(1, 1 - (ahora - m.desde) / m.paciencia));
}

/**
 * Cuántas columnas tiene la despensa para que las cosas salgan lo más grandes posible sin desplazar: los dibujos,
 * cuadrados; las palabras, más anchas que altas. `w` y `h`, lo que mide la despensa; `hueco`, el espacio entre cosas.
 */
export function distribucionDespensa(n: number, w: number, h: number, palabras: boolean, hueco = 8): { cols: number; tw: number; th: number } {
  if (n <= 0 || w <= 0 || h <= 0) return { cols: Math.max(1, Math.min(n, 3)), tw: 80, th: 80 };
  const prop = palabras ? 2.2 : 1;
  let mejor = { cols: 1, tw: 0, th: 0, nota: -1 };
  for (let cols = 1; cols <= n; cols++) {
    const filas = Math.ceil(n / cols);
    const cw = (w - hueco * (cols - 1)) / cols;
    const ch = (h - hueco * (filas - 1)) / filas;
    // Lo que cabe con la proporción buscada; un poco menos si sobran huecos en la última fila
    const alto = Math.min(ch, cw / prop);
    const nota = alto - (cols * filas - n) * 0.5;
    if (nota > mejor.nota) mejor = { cols, tw: palabras ? cw : Math.min(cw, ch), th: palabras ? Math.min(ch, Math.max(alto, cw / 4)) : Math.min(cw, ch), nota };
  }
  return { cols: mejor.cols, tw: Math.max(0, mejor.tw), th: Math.max(0, mejor.th) };
}
