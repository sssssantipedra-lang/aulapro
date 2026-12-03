/**
 * Los ajustes comunes de los juegos para la clase (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.2): un
 * esqueleto igual en todos, siempre en este orden: **tramo** (de partida, el de la clase activa), **qué se trabaja**
 * (el foco del tramo o «Mezcla»), **duración** y lo propio de cada juego, con dos casillas comunes abajo, «Letra para
 * dislexia» y «Leer en voz alta». La pantalla es `components/juegos/AjustesJuego.tsx`.
 *
 * Cada juego describe los suyos con una `DefinicionAjustes`. Se recuerdan en el dispositivo en `aulapro_<juego>`; un
 * valor recordado que ya no existe (un foco que el tramo no tiene, una duración quitada) vuelve a «Mezcla» o al de
 * partida, como `tipoParaNivel` de la cuerda. Un tramo que el juego aún no tiene (sin banco revisado) sale en los
 * ajustes como «Próximamente en este tramo», sin poderse elegir (decisión de partida del apartado 13).
 * Nada del alumnado: solo preferencias del dispositivo.
 */
import { TRAMOS, esTramo, type Tramo } from './tramos';
import type { IdiomaVoz } from './voz';

export const MEZCLA = 'mezcla';

export type ValorAjuste = string | number | boolean;

/**
 * Una opción de un grupo de ajustes, con su ejemplo (un «7 + 9», «ca-MIÓN»). `nombre` va en castellano, para `t()`.
 * `linea`: lo que la explica, en una línea (solo se ve en las tarjetas, `OpcionPropia.tarjetas`), también para `t()`.
 */
export interface OpcionAjuste<V extends ValorAjuste = ValorAjuste> { id: V; nombre: string; ejemplo?: string; linea?: string }

/** Lo que se trabaja en un tramo: el foco. */
export type Foco = OpcionAjuste<string>;

/** Un ajuste propio del juego (orillas, Turbo, velocidad). `soloEn`: los tramos donde existe. */
export interface OpcionPropia {
  clave: string;
  titulo: string;
  opciones: readonly OpcionAjuste[];
  /** El de partida en cada tramo; sin él, `dePartida` o la primera opción. */
  deTramo?: (t: Tramo) => ValorAjuste;
  /**
   * El de partida en todos los tramos, si no es la primera opción (la lengua de las tarjetas, que sigue a la de la
   * app). Como no depende del tramo, lo elegido se conserva al cambiar de tramo.
   */
  dePartida?: ValorAjuste;
  soloEn?: readonly Tramo[];
  /**
   * Opcional (2-12-2026, «Quién juega» de «Saltasílabas»): las opciones como tarjetas grandes, cada una con su dibujo
   * (lo pinta quien monta `AjustesJuego`, con `dibujo`), su nombre y su `linea`. Van justo después de la duración,
   * antes de lo demás propio del juego. Sin él, una fila de botones como siempre.
   */
  tarjetas?: boolean;
  /**
   * Opcional (revisión del 2-12-2026): una línea bajo el título que dice qué hace el ajuste en ese tramo (para `t()`).
   */
  ayuda?: (t: Tramo) => string | undefined;
  /**
   * Opcional: el grupo plegable al que va (`DefinicionAjustes.grupos`). Los de un grupo salen juntos, donde iría el
   * primero, plegados en una línea con lo elegido en cada uno; se despliegan con un toque.
   */
  grupo?: string;
}

/** Un grupo plegable de ajustes propios: su título (para `t()`). */
export interface GrupoAjustes { titulo: string }

export interface DefinicionAjustes {
  /** El id del juego: se guarda en `aulapro_<juego>`. */
  juego: string;
  /** Los tramos que tienen banco revisado y se pueden elegir. */
  tramos: readonly Tramo[];
  /** Los focos de cada tramo. */
  focos: Partial<Record<Tramo, readonly Foco[]>>;
  /** Si se ofrece «Mezcla». De partida, en los tramos con más de un foco. */
  mezcla?: boolean;
  /** Los tramos donde se ofrece «Mezcla» (sin él, en todos los que tienen más de un foco). */
  mezclaEn?: readonly Tramo[];
  /** Cómo se llama «Mezcla» en este juego («Al azar» en «¡Al cajón!»). De partida, «Mezcla» con 🔀. */
  nombreMezcla?: { nombre: string; ejemplo?: string };
  /** El título del foco en los ajustes («Colección»). De partida, «Qué se trabaja». */
  tituloFoco?: string;
  /**
   * La duración: rondas, orillas, minutos… `0` puede ser «sin límite». `disponible` (opcional): si una opción se puede
   * elegir con los demás ajustes (las cadenas que caben sin repetir en «Efecto dominó»); si no, sale apagada.
   */
  duracion: {
    titulo: string; opciones: readonly OpcionAjuste<number>[]; deTramo?: (t: Tramo) => number;
    disponible?: (a: AjustesJuego, id: number) => boolean;
  };
  /**
   * Opcional: los focos que el tramo aún no puede llenar (sin banco suficiente). Salen apagados, como «Próximamente en
   * este tramo». Quien lo use se encarga de no dejar elegido uno de ellos.
   */
  focoPronto?: (t: Tramo, foco: string) => boolean;
  propias?: readonly OpcionPropia[];
  /** Los grupos plegables de `propias` (`OpcionPropia.grupo`), por su clave. */
  grupos?: Readonly<Record<string, GrupoAjustes>>;
  /**
   * Los nombres de los focos son contenido en esta lengua (el atributo `lang`: «ca-ES-valencia»): se enseñan tal cual,
   * sin `t()` y con su `lang` («Mezcla» sí se traduce). Sin él, los nombres van en castellano y se traducen.
   */
  langFocos?: string;
  /** El idioma del contenido, para «Leer en voz alta»; sin él, la casilla no sale. */
  idiomaVoz?: IdiomaVoz | null;
}

export interface AjustesJuego {
  tramo: Tramo;
  foco: string;
  duracion: number;
  /** Letra Lexend, más espaciada. */
  dislexia: boolean;
  /** Leer en voz alta (solo vale si el navegador tiene una voz del idioma del contenido). */
  voz: boolean;
  propias: Record<string, ValorAjuste>;
}

export const claveAjustes = (juego: string): string => `aulapro_${juego}`;

/** Si el juego tiene ese tramo (con banco). */
export const tramoDisponible = (def: DefinicionAjustes, t: Tramo): boolean => def.tramos.includes(t);

/** Los tramos que aún no tiene, para «Próximamente en este tramo». */
export const tramosPronto = (def: DefinicionAjustes): Tramo[] => TRAMOS.map(x => x.id).filter(t => !tramoDisponible(def, t));

const conMezcla = (def: DefinicionAjustes, focos: readonly Foco[], t: Tramo): boolean =>
  (def.mezcla ?? true) && focos.length > 1 && (!def.mezclaEn || def.mezclaEn.includes(t));

/** Los focos que se ofrecen en un tramo, con «Mezcla» al final si toca. */
export function focosDe(def: DefinicionAjustes, t: Tramo): Foco[] {
  const f = def.focos[t] ?? [];
  const mezcla = def.nombreMezcla ?? { nombre: 'Mezcla', ejemplo: '🔀' };
  return conMezcla(def, f, t) ? [...f, { id: MEZCLA, ...mezcla }] : [...f];
}

/** El foco, si existe en el tramo; si no, «Mezcla» (o el único foco, si el tramo no tiene mezcla). */
export function focoParaTramo(def: DefinicionAjustes, t: Tramo, foco: unknown): string {
  const f = focosDe(def, t);
  if (f.some(x => x.id === foco)) return foco as string;
  return f.some(x => x.id === MEZCLA) ? MEZCLA : f[0]?.id ?? MEZCLA;
}

const duracionDe = (def: DefinicionAjustes, t: Tramo): number => def.duracion.deTramo?.(t) ?? def.duracion.opciones[0]?.id ?? 0;
const propiaDe = (o: OpcionPropia, t: Tramo): ValorAjuste => o.deTramo?.(t) ?? (o.opciones.some(x => x.id === o.dePartida) ? o.dePartida! : o.opciones[0].id);
const valeEn = (o: OpcionPropia, t: Tramo): boolean => !o.soloEn || o.soloEn.includes(t);

/** El tramo de partida: el de la clase si el juego lo tiene; si no, el guardado; si no, 3.º y 4.º o el primero. */
function tramoInicial(def: DefinicionAjustes, clase: Tramo | null, guardado: unknown): Tramo {
  if (clase && tramoDisponible(def, clase)) return clase;
  if (esTramo(guardado) && tramoDisponible(def, guardado)) return guardado;
  return tramoDisponible(def, 'p34') ? 'p34' : def.tramos[0] ?? 'p34';
}

/**
 * Los ajustes a partir de lo guardado (lo que sea, aunque venga de una versión anterior o esté roto) y el tramo de la
 * clase activa. Lo del tramo (foco, duración y propias de partida) solo se conserva si lo guardado era del mismo tramo.
 */
export function sanearAjustes(def: DefinicionAjustes, guardado: unknown, tramoClase: Tramo | null): AjustesJuego {
  const g = guardado && typeof guardado === 'object' ? guardado as Record<string, unknown> : {};
  const tramo = tramoInicial(def, tramoClase, g.tramo);
  const mismo = g.tramo === tramo;
  const duraciones = def.duracion.opciones.map(o => o.id);
  const duracion = typeof g.duracion === 'number' && duraciones.includes(g.duracion) && (mismo || !def.duracion.deTramo)
    ? g.duracion : duracionDe(def, tramo);
  const gp = g.propias && typeof g.propias === 'object' ? g.propias as Record<string, unknown> : {};
  const propias: Record<string, ValorAjuste> = {};
  for (const o of def.propias ?? []) {
    const v = gp[o.clave];
    propias[o.clave] = o.opciones.some(x => x.id === v) && (mismo || !o.deTramo) ? v as ValorAjuste : propiaDe(o, tramo);
  }
  return {
    tramo,
    foco: mismo ? focoParaTramo(def, tramo, g.foco) : focoParaTramo(def, tramo, MEZCLA),
    duracion,
    dislexia: g.dislexia === true,
    voz: g.voz === true,
    propias,
  };
}

/**
 * Al cambiar de tramo: el foco vuelve a «Mezcla» si el nuevo no lo tiene, y la duración y lo propio que dependen del
 * tramo pasan a los suyos de partida. Un tramo sin banco no se puede elegir: los ajustes no cambian.
 */
export function cambiarTramo(def: DefinicionAjustes, a: AjustesJuego, tramo: Tramo): AjustesJuego {
  if (!tramoDisponible(def, tramo) || tramo === a.tramo) return a;
  const propias: Record<string, ValorAjuste> = { ...a.propias };
  for (const o of def.propias ?? []) if (o.deTramo) propias[o.clave] = propiaDe(o, tramo);
  return {
    ...a, tramo, foco: focoParaTramo(def, tramo, a.foco),
    duracion: def.duracion.deTramo ? duracionDe(def, tramo) : a.duracion, propias,
  };
}

/** Las opciones propias que existen en el tramo. */
export const propiasDe = (def: DefinicionAjustes, t: Tramo): OpcionPropia[] => (def.propias ?? []).filter(o => valeEn(o, t));

export function leerAjustesJuego(def: DefinicionAjustes, tramoClase: Tramo | null): AjustesJuego {
  let guardado: unknown = null;
  try { guardado = JSON.parse(localStorage.getItem(claveAjustes(def.juego)) ?? 'null'); } catch { /* roto o sin almacenamiento */ }
  return sanearAjustes(def, guardado, tramoClase);
}

export function guardarAjustesJuego(def: DefinicionAjustes, a: AjustesJuego): void {
  try { localStorage.setItem(claveAjustes(def.juego), JSON.stringify(a)); } catch { /* sin almacenamiento */ }
}
