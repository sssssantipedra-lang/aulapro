/**
 * «El ahorcado» (rehecho el 4-12-2026, petición del dueño: «quita esos globos, haz solo la versión de 1 jugador, una
 * línea (la horca) y con dos opciones: que alguien escriba la palabra y el resto la tenga que adivinar o que salga la
 * definición y la tengan que adivinar; un botón de pista; fondo blanco»): la partida como reductor puro con semilla,
 * para un solo panel (toda la clase o un alumno). Sin equipos, sin tiempos y sin puntos: un marcador sencillo.
 *
 * - **Dos modos**: «Escribe la palabra» (`escrita`), donde alguien escribe la palabra secreta (y, si quiere, una pista
 *   de una frase) y el resto la adivina, palabra a palabra y sin final; y «Adivina por la definición» (`definicion`),
 *   con las palabras del banco (`bancos/ahorcado/`), sin repetir en la partida, y un final con el marcador.
 * - **La horca**: `TRAZOS` trazos (base, poste, viga, refuerzo, cuerda, cabeza, cuerpo, dos brazos y dos piernas). Con
 *   `fallosPermitidos` (6, 8 o 10) se empieza con los primeros `trazosIniciales(n)` ya dibujados y cada fallo añade uno;
 *   con el último, la palabra se pierde.
 * - **Letra que está**: se descubren todas sus casillas, también con tilde o diéresis (la A descubre «á» y «à»; la U,
 *   «ü»). Lo que sale solo (espacio, guion, apóstrofo y el punt volat de la l·l) ya se ve.
 * - **Letra que no está**: un trazo más. Sin espera (un solo jugador).
 * - **«Resolver»**: se escribe la palabra entera; bien, se acierta; mal, un trazo más (uno, no dos).
 * - **«Pista»**: descubre una letra que aún no está (todas sus casillas), al azar con la semilla; en el modo
 *   `escrita`, la primera enseña la pista de texto de quien escribió la palabra, si la hay. Como mucho
 *   `maxPistasDeLetra(palabra)` letras por palabra y nunca la última que falta. No dibuja trazo; se cuenta.
 *
 * No hay tiempo dentro: ninguna acción depende del reloj. El azar va en `semilla` (y en `reparto.semilla`).
 */
import { azarConSemilla } from './azar';
import { nuevoReparto, siguienteItem, type Reparto } from './bancos';
import type { Tramo } from './tramos';
import { SALEN_SOLOS, TECLADO, letraBase, letrasDe, type EntradaAhorcado, type LenguaAhorcado } from './bancos/ahorcado/tipos';

export const ID_AHORCADO = 'ahorcado';

/* ── La horca y los fallos ── */

/** Los trazos de la horca: base, poste, viga, refuerzo, cuerda, cabeza, cuerpo, dos brazos y dos piernas. */
export const TRAZOS = 11;

/** Los fallos permitidos que se pueden elegir. */
export const FALLOS_PERMITIDOS = [6, 8, 10] as const;

const fallosValidos = (n: number): number => Math.max(1, Math.min(TRAZOS, Math.round(n)));

/** Los trazos ya dibujados al empezar una palabra: con 6 fallos permitidos, 5; con 8, 3; con 10, 1. */
export const trazosIniciales = (fallosPermitidos: number): number => TRAZOS - fallosValidos(fallosPermitidos);

/* ── La palabra escrita a mano (modo «Escribe la palabra») ── */

/** Letras de la palabra escrita (`letrasDe`), como mínimo y como mucho. */
export const MIN_LETRAS_ESCRITA = 2;
export const MAX_LETRAS_ESCRITA = 24;
/** Caracteres de la palabra escrita como mucho (con espacios, guiones y apóstrofos). */
export const MAX_CARACTERES_ESCRITA = 40;
/** Caracteres de la pista opcional como mucho. */
export const MAX_PISTA_ESCRITA = 120;

export type MotivoPalabraNoValida =
  /** No hay nada escrito. */
  | 'vacia'
  /** Menos de `MIN_LETRAS_ESCRITA` letras. */
  | 'corta'
  /** Más de `MAX_LETRAS_ESCRITA` letras o de `MAX_CARACTERES_ESCRITA` caracteres. */
  | 'larga'
  /** Lleva una cifra (`caracter`). */
  | 'numero'
  /** Lleva una letra que el teclado de esa lengua no tiene: la Ñ en valenciano o en inglés, la Ç en castellano… (`caracter`). */
  | 'otroTeclado'
  /** Lleva un signo que no es una letra, un espacio, un guion, un apóstrofo ni el punt volat (`caracter`). */
  | 'simbolo'
  /** Empieza o acaba por un espacio, un guion o un apóstrofo, o lleva dos seguidos. */
  | 'separadores'
  /** El punt volat solo va entre dos eles (l·l). */
  | 'puntVolat';

export type PalabraValidada =
  | { ok: true; palabra: string }
  | { ok: false; motivo: MotivoPalabraNoValida; caracter?: string };

const localeDe = (l: LenguaAhorcado): string => (l === 'en' ? 'en' : 'es');
const esSeparador = (c: string): boolean => SALEN_SOLOS.includes(c) && c !== '·';

/**
 * Lo escrito a mano (la palabra secreta o «Resolver»), como se compara: NFC, minúscula, sin espacios en los extremos
 * (y uno solo entre palabras), los puntos que parecen el punt volat (‧, ∙, •) como «·», y la ela geminada escrita
 * como se puede sin un teclado catalán («l.l», o la «ŀ» de un solo carácter) como «l·l». Lo último, solo en
 * valenciano o sin lengua (en «Resolver», que compara con la palabra: allí no cambia nada en castellano ni en inglés,
 * porque ninguna palabra válida lleva punto ni «ŀ»); una palabra castellana escrita con «l.l» no vale.
 */
export function normalizarEscrito(texto: string, lengua?: LenguaAhorcado): string {
  const s = (texto ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim().toLocaleLowerCase(localeDe(lengua ?? 'va'))
    .replace(/‧|∙|•/g, '·');
  return lengua === undefined || lengua === 'va' ? s.replace(/l\.l/g, 'l·l').replace(/ŀ/g, 'l·') : s;
}

/**
 * Comprueba la palabra secreta que alguien escribe: quita los espacios de los extremos (y deja uno solo entre
 * palabras), la pasa a minúscula y mira que tenga de 2 a 24 letras del teclado de la lengua, con espacios, guiones,
 * apóstrofos y el punt volat de la l·l (en valenciano, «l.l» y «ŀl» se leen como «l·l»). Las tildes y las diéresis se aceptan
 * (se descubren con la vocal sola). Si no vale, dice por qué.
 */
export function validarPalabraEscrita(texto: string, lengua: LenguaAhorcado): PalabraValidada {
  const s = normalizarEscrito(texto, lengua);
  if (!s) return { ok: false, motivo: 'vacia' };
  const chars = [...s];
  for (const c of chars) {
    if (SALEN_SOLOS.includes(c)) continue;
    if (/\p{N}/u.test(c)) return { ok: false, motivo: 'numero', caracter: c };
    const t = letraBase(c);
    if (t !== null && TECLADO[lengua].includes(t)) continue;
    return { ok: false, motivo: /\p{L}/u.test(c) ? 'otroTeclado' : 'simbolo', caracter: c };
  }
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === '·' && !(chars[i - 1] === 'l' && chars[i + 1] === 'l')) return { ok: false, motivo: 'puntVolat' };
    if (esSeparador(c) && (i === 0 || i === chars.length - 1 || esSeparador(chars[i - 1]))) return { ok: false, motivo: 'separadores' };
  }
  const n = letrasDe(s).length;
  if (n < MIN_LETRAS_ESCRITA) return { ok: false, motivo: 'corta' };
  if (n > MAX_LETRAS_ESCRITA || chars.length > MAX_CARACTERES_ESCRITA) return { ok: false, motivo: 'larga' };
  return { ok: true, palabra: s };
}

export type PistaValidada =
  | { ok: true; pista: string | null }
  | { ok: false; motivo: 'larga' | 'contienePalabra' };

/** Las palabras de un texto, con sus letras como teclas («La cigüeña» → [«LA», «CIGUEÑA»]), para comparar sin tildes. */
const palabrasEnTeclas = (s: string): string[] =>
  s.split(/[^\p{L}·]+/u).map(w => letrasDe(w).join('')).filter(Boolean);

/**
 * Los trozos cortos seguidos de la pista, juntos: así se ve la palabra deletreada o partida en sílabas («G-A-T-O»,
 * «g a t o», «ga-to», «ma-ri-po-sa»). Solo se juntan trozos de 3 letras o menos: juntar toda la pista daría por
 * buenas coincidencias que cruzan dos palabras («es olvido» lleva «sol»).
 */
function trozosCortosJuntos(palabras: readonly string[]): string[] {
  const juntos: string[] = [];
  let ahora = '';
  for (const w of palabras) {
    if (w.length <= 3) { ahora += w; continue; }
    if (ahora) juntos.push(ahora);
    ahora = '';
  }
  if (ahora) juntos.push(ahora);
  return juntos;
}

/**
 * Las terminaciones de diminutivo o de familia que delatan una palabra corta por su raíz («gat» + «ito»). Con una raíz
 * de 4 letras o más vale cualquier terminación («maripos» + «illa», «perr» + «era»); con una de 3, solo estas, para
 * no tomar «caso» o «casco» por «casa».
 */
const TERMINACIONES_DE_FAMILIA = [
  'ITO', 'ITA', 'ITOS', 'ITAS', 'ICO', 'ICA', 'ILLO', 'ILLA', 'ILLOS', 'ILLAS', 'IN', 'INA', 'INES', 'INAS',
  'ETE', 'ETA', 'ETES', 'ETAS', 'ET', 'ETS', 'ETO', 'ETOS', 'ONA', 'ONES', 'AZO', 'AZA', 'OTA', 'OTE',
];

const VOCAL_FINAL = /[AEIOU]$/;

/**
 * Si una palabra de la pista delata la palabra secreta `p` (sus letras juntas): la contiene, en plural o compuesta
 * («gatos», «mariposas», «icecream»), o es de su familia por la raíz («gatito», «mariposilla»). Con palabras secretas
 * de 2 letras solo cuenta la palabra suelta: «pa» está dentro de muchas.
 */
function delata(w: string, p: string): boolean {
  if (p.length < 3) return w === p;
  if (w.includes(p)) return true;
  if (!VOCAL_FINAL.test(p)) return false;
  const raiz = p.slice(0, -1);
  if (raiz.length >= 4) return w.startsWith(raiz) && w.length > raiz.length;
  return raiz.length === 3 && TERMINACIONES_DE_FAMILIA.some(x => w === raiz + x);
}

/**
 * Comprueba la pista opcional de quien escribe la palabra: sin espacios en los extremos (vacía, `null`), de
 * `MAX_PISTA_ESCRITA` caracteres como mucho y sin la palabra dentro: ni sin tildes ni en mayúsculas, ni en plural, de
 * su familia («gatito»), deletreada o en sílabas («G-A-T-O», «ga-to»), con las palabras juntas («icecream» por «ice
 * cream») ni, en valenciano, sin el artículo o la preposición apostrofados («aigua» por «l'aigua»).
 */
export function validarPistaEscrita(texto: string | null | undefined, palabra: string): PistaValidada {
  const s = (texto ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim();
  if (!s) return { ok: true, pista: null };
  if ([...s].length > MAX_PISTA_ESCRITA) return { ok: false, motivo: 'larga' };
  const secreta = palabrasEnTeclas(palabra);
  if (secreta.length === 0) return { ok: true, pista: s };
  const enPista = palabrasEnTeclas(s);
  // La palabra entera (también de varias palabras), como palabras sueltas de la pista
  if (` ${enPista.join(' ')} `.includes(` ${secreta.join(' ')} `)) return { ok: false, motivo: 'contienePalabra' };
  // Lo que se busca: la palabra con sus letras juntas y, con un artículo o una preposición apostrofados delante
  // («l'aigua», «d'or»), también sin ellos
  const buscadas = [secreta.join('')];
  const sinApostrofo = /^\p{L}['’]/u.test(palabra) ? palabrasEnTeclas(palabra.replace(/^\p{L}['’]/u, '')).join('') : '';
  if (sinApostrofo.length >= 3) buscadas.push(sinApostrofo);
  const trozos = [...enPista, ...trozosCortosJuntos(enPista)];
  if (buscadas.some(p => trozos.some(w => delata(w, p)))) return { ok: false, motivo: 'contienePalabra' };
  return { ok: true, pista: s };
}

/**
 * Si lo escrito en «Resolver» es la palabra: las mismas letras en el mismo orden, sin mirar tildes, diéresis,
 * mayúsculas, espacios, guiones ni apóstrofos («cigueña» vale por «cigüeña»; «ice-cream», por «ice cream»). Una
 * cifra o un signo la hacen distinta.
 */
export function esLaPalabra(intento: string, palabra: string): boolean {
  const teclas = [...normalizarEscrito(intento)]
    .filter(c => !SALEN_SOLOS.includes(c) && !/\s/u.test(c))
    .map(c => letraBase(c) ?? '#');
  const buena = letrasDe(palabra);
  return teclas.length > 0 && teclas.length === buena.length && teclas.every((t, k) => t === buena[k]);
}

/**
 * La tecla del teclado de una lengua que corresponde a una tecla del ordenador: «a», «á» o la tecla muerta con la A
 * dan la A; la Ñ, solo en castellano, y la Ç, solo en valenciano. Lo demás, `null`.
 */
export function letraDeTeclado(lengua: LenguaAhorcado, key: string): string | null {
  if ([...key].length !== 1) return null;
  const t = letraBase(key);
  return t && TECLADO[lengua].includes(t) ? t : null;
}

/* ── La partida ── */

export type ModoAhorcado = 'escrita' | 'definicion';
export const MODOS_AHORCADO: readonly ModoAhorcado[] = ['escrita', 'definicion'];
export const esModoAhorcado = (v: unknown): v is ModoAhorcado => v === 'escrita' || v === 'definicion';

/** La palabra que se juega: del banco (`entrada`) o escrita a mano (`pistaTexto`, opcional). */
export interface PalabraAhorcado {
  /** El id de la entrada del banco o, escrita a mano, `escrita-<n>`. */
  id: string;
  /** Bien escrita, en minúscula. */
  palabra: string;
  /** La entrada del banco (modo `definicion`); `null` si la escribió alguien. */
  entrada: EntradaAhorcado | null;
  /** La pista de una frase de quien escribió la palabra (modo `escrita`), o `null`. */
  pistaTexto: string | null;
}

export type EstadoPalabra = 'jugando' | 'acertada' | 'perdida';

/**
 * `escribir`: la pantalla «Escribe la palabra secreta» (solo en el modo `escrita`). `juego`: la palabra en juego o,
 * con `estado` distinto de `jugando`, la tarjeta «La palabra». `fin`: el resumen (solo en el modo `definicion`).
 */
export type FaseAhorcado = 'escribir' | 'juego' | 'fin';

/** Lo que quedó de cada palabra jugada, para el resumen y el repaso. */
export interface ResultadoPalabra {
  palabra: PalabraAhorcado;
  acertada: boolean;
  /** Si se acertó con «Resolver». */
  conResolver: boolean;
  /** Las letras que se dijeron y no estaban, en orden. */
  noEstan: string[];
  /** Los fallos (letras que no estaban y «Resolver» fallados). */
  fallos: number;
  /** Las pistas usadas (la de texto y las letras). */
  pistas: number;
}

export type TipoEvento =
  | 'nueva' | 'acierto' | 'fallo' | 'pistaLetra' | 'pistaTexto' | 'resolverMal' | 'acertada' | 'perdida' | 'fin';

/**
 * Lo que la pantalla anima o dice (`aria-live`): la tecla (`acierto`, `fallo`, `pistaLetra`), cuántas casillas
 * descubrió (`cuantas`) y los fallos que quedan (`quedan`, en `fallo` y `resolverMal`). Nunca lleva la palabra.
 */
export interface Evento { n: number; tipo: TipoEvento; tecla?: string; cuantas?: number; quedan?: number }

export interface PartidaAhorcado {
  modo: ModoAhorcado;
  lengua: LenguaAhorcado;
  /** El tramo y el foco (solo cuentan en el modo `definicion`). */
  tramo: Tramo;
  foco: string;
  fallosPermitidos: number;
  /** Las palabras de la partida en el modo `definicion`; `null` en el modo `escrita` (sin final). */
  objetivo: number | null;
  items: readonly EntradaAhorcado[];
  reparto: Reparto;
  /** El azar de las pistas. */
  semilla: number;
  fase: FaseAhorcado;
  /** La palabra n.º (desde 1); 0 antes de la primera. */
  numero: number;
  actual: PalabraAhorcado | null;
  estado: EstadoPalabra;
  /** Las letras que se han dicho, en orden (las que estaban y las que no; sin las de la pista). */
  dichas: string[];
  /** Las letras que se dijeron y no estaban, en orden. */
  noEstan: string[];
  /** Las letras descubiertas con «Pista». */
  porPista: string[];
  /** Lo escrito en «Resolver» que no era la palabra. */
  intentos: string[];
  /** Los fallos de la palabra (letras que no están y «Resolver» fallados). */
  fallos: number;
  /** Las pistas usadas en la palabra (la de texto y las letras). */
  pistas: number;
  /** Si ya se enseñó la pista de texto de quien escribió la palabra. */
  pistaTextoVista: boolean;
  /** Si se acertó con «Resolver». */
  conResolver: boolean;
  /** El marcador: las palabras acertadas y las terminadas (de la partida o, en `escrita`, de la sesión). */
  acertadas: number;
  jugadas: number;
  historial: ResultadoPalabra[];
  eventos: Evento[];
  nEvento: number;
}

export type AccionAhorcado =
  /** Una tecla del teclado en pantalla o del ordenador (la A, la «á»…): prueba la letra. */
  | { tipo: 'letra'; tecla: string }
  /** «Resolver»: la palabra entera. Vacío, no hace nada. */
  | { tipo: 'resolver'; texto: string }
  | { tipo: 'pista' }
  /** Tras la tarjeta «La palabra»: la siguiente, el final (`definicion`) o «Escribe la palabra secreta» (`escrita`). */
  | { tipo: 'siguiente' }
  /** Desde «Escribe la palabra secreta»: empieza esa palabra (si no vale, no hace nada: antes, `validarPalabraEscrita`). */
  | { tipo: 'nuevaPalabraEscrita'; palabra: string; pista?: string | null }
  /** «Jugar otra vez»: la misma configuración, otra semilla, el marcador a cero y sin repetir lo de esta partida. */
  | { tipo: 'reiniciar'; semilla: number };

export interface OpcionesAhorcado {
  modo: ModoAhorcado;
  lengua: LenguaAhorcado;
  tramo: Tramo;
  /** El foco elegido (solo para recordarlo; las palabras ya llegan filtradas en `items`). */
  foco?: string;
  /** Las palabras del tramo y del foco (`itemsDe(bancoAhorcado(lengua, tramo), tramo, foco)`); en `escrita`, ninguna. */
  items?: readonly EntradaAhorcado[];
  /** Palabras por partida en el modo `definicion` (5, 7 o 10). */
  palabras?: number;
  /** 6, 8 o 10. */
  fallosPermitidos: number;
  semilla: number;
  /** Lo visto en partidas anteriores (`leerVistos(ID_AHORCADO)`): se evita si se puede. */
  vistos?: readonly string[];
  /** «Revancha con las difíciles» (`dificilesDe(ID_AHORCADO)`), opcional. */
  revancha?: readonly string[];
}

const MAX_EVENTOS = 24;
const RECIENTES = 40;

const sinPalabra = {
  actual: null, estado: 'jugando' as EstadoPalabra, dichas: [], noEstan: [], porPista: [], intentos: [], fallos: 0, pistas: 0,
  pistaTextoVista: false, conResolver: false,
};

export function nuevaPartidaAhorcado(o: OpcionesAhorcado): PartidaAhorcado {
  const az = azarConSemilla(o.semilla);
  const definicion = o.modo === 'definicion';
  const p: PartidaAhorcado = {
    modo: o.modo, lengua: o.lengua, tramo: o.tramo, foco: o.foco ?? '', fallosPermitidos: fallosValidos(o.fallosPermitidos),
    objetivo: definicion ? Math.max(1, Math.round(o.palabras ?? 7)) : null, items: definicion ? o.items ?? [] : [],
    reparto: nuevoReparto(az.semilla(), { vistos: o.vistos, revancha: o.revancha, recientes: RECIENTES }),
    semilla: az.semilla(), fase: definicion ? 'juego' : 'escribir', numero: 0, ...sinPalabra,
    acertadas: 0, jugadas: 0, historial: [], eventos: [], nEvento: 0,
  };
  return definicion ? palabraDelBanco(p) : p;
}

/* ── Lo que se lee de la partida ── */

/**
 * Una casilla del panel: el carácter tal como se escribe, la tecla que lo descubre (`null`: sale solo), si se ve y si
 * se descubrió (con una letra o con la pista). Al acabar la palabra todo se ve; `descubierta` dice lo que faltaba.
 */
export interface Casilla { char: string; tecla: string | null; visible: boolean; descubierta: boolean }

/** Las teclas descubiertas (las dichas que estaban y las de la pista). */
const descubiertas = (p: PartidaAhorcado): Set<string> => new Set([...p.dichas, ...p.porPista]);

export function casillasDe(p: PartidaAhorcado): Casilla[] {
  if (!p.actual) return [];
  const ya = descubiertas(p);
  const fin = p.estado !== 'jugando';
  return [...p.actual.palabra].map(char => {
    const tecla = letraBase(char);
    const descubierta = tecla === null || ya.has(tecla);
    return { char, tecla, visible: descubierta || fin, descubierta };
  });
}

/** Las letras distintas que faltan por descubrir. */
export const letrasQueFaltan = (p: PartidaAhorcado): string[] =>
  [...new Set(casillasDe(p).filter(c => !c.descubierta).map(c => c.tecla!))];

/** Cómo está una tecla del teclado: sin decir, dicha y está (también si la descubrió la pista) o dicha y no está. */
export type EstadoTecla = 'libre' | 'esta' | 'noEsta';

export function estadoTecla(p: PartidaAhorcado, tecla: string): EstadoTecla {
  if (p.noEstan.includes(tecla)) return 'noEsta';
  return descubiertas(p).has(tecla) ? 'esta' : 'libre';
}

/** Si la palabra está en juego (se pueden tocar letras, «Resolver» y «Pista»). */
export const enJuego = (p: PartidaAhorcado): boolean => p.fase === 'juego' && !!p.actual && p.estado === 'jugando';

/** Los trazos de la horca dibujados ahora. */
export const trazosDe = (p: PartidaAhorcado): number => Math.min(TRAZOS, trazosIniciales(p.fallosPermitidos) + p.fallos);

/** Los fallos que quedan. */
export const fallosQueQuedan = (p: PartidaAhorcado): number => Math.max(0, p.fallosPermitidos - p.fallos);

/** Las letras que puede descubrir «Pista» en una palabra: una por cada tres letras distintas, y al menos una. */
export const maxPistasDeLetra = (palabra: string): number => Math.max(1, Math.floor(new Set(letrasDe(palabra)).size / 3));

/** Las letras que aún puede descubrir «Pista»: las del límite que quedan, sin la última que falta. */
export function pistasDeLetraQueQuedan(p: PartidaAhorcado): number {
  if (!enJuego(p)) return 0;
  const porLimite = maxPistasDeLetra(p.actual!.palabra) - p.porPista.length;
  return Math.max(0, Math.min(porLimite, letrasQueFaltan(p).length - 1));
}

/** Si la siguiente pulsación de «Pista» enseña la pista de texto de quien escribió la palabra. */
export const tocaPistaTexto = (p: PartidaAhorcado): boolean => enJuego(p) && !!p.actual!.pistaTexto && !p.pistaTextoVista;

/** Las pulsaciones de «Pista» que quedan (la de texto, si no se ha visto, y las letras). 0: «Ya no quedan pistas». */
export const pistasQueQuedan = (p: PartidaAhorcado): number => (tocaPistaTexto(p) ? 1 : 0) + pistasDeLetraQueQuedan(p);

export const puedePista = (p: PartidaAhorcado): boolean => pistasQueQuedan(p) > 0;

/** Si la palabra en juego (o ya acabada) es la última de la partida (modo `definicion`). */
export const esUltima = (p: PartidaAhorcado): boolean => p.objetivo !== null && p.numero >= p.objetivo;

/** Los eventos posteriores al n.º `visto` (para el aviso del lector de pantalla: se dicen todos, en orden). */
export const eventosDesde = (p: PartidaAhorcado, visto: number): Evento[] => p.eventos.filter(e => e.n > visto);

/* ── El reductor ── */

function conEvento(p: PartidaAhorcado, tipo: TipoEvento, extra: Omit<Evento, 'n' | 'tipo'> = {}): PartidaAhorcado {
  const n = p.nEvento + 1;
  return { ...p, nEvento: n, eventos: [...p.eventos, { n, tipo, ...extra }].slice(-MAX_EVENTOS) };
}

function empezar(p: PartidaAhorcado, actual: PalabraAhorcado): PartidaAhorcado {
  const q: PartidaAhorcado = { ...p, ...sinPalabra, actual, fase: 'juego', numero: p.numero + 1 };
  return conEvento(q, 'nueva', { cuantas: letrasDe(actual.palabra).length });
}

/** La palabra siguiente del banco, sin repetir lo de la partida (si el banco no se acaba). */
function palabraDelBanco(p: PartidaAhorcado): PartidaAhorcado {
  const r = siguienteItem(p.reparto, p.items, 0);
  if (!r) return conEvento({ ...p, ...sinPalabra, fase: 'fin' }, 'fin');
  return empezar({ ...p, reparto: r.reparto }, { id: r.item.id, palabra: r.item.palabra, entrada: r.item, pistaTexto: null });
}

/** La palabra acaba: al marcador y al historial. */
function acabar(p: PartidaAhorcado, acertada: boolean): PartidaAhorcado {
  const q: PartidaAhorcado = {
    ...p, estado: acertada ? 'acertada' : 'perdida', acertadas: p.acertadas + (acertada ? 1 : 0), jugadas: p.jugadas + 1,
    historial: [...p.historial, {
      palabra: p.actual!, acertada, conResolver: p.conResolver, noEstan: p.noEstan, fallos: p.fallos, pistas: p.pistas,
    }],
  };
  return conEvento(q, acertada ? 'acertada' : 'perdida');
}

/** Un fallo más; con el último, la palabra se pierde. */
function conFallo(p: PartidaAhorcado): PartidaAhorcado {
  return p.fallos >= p.fallosPermitidos ? acabar(p, false) : p;
}

function probarLetra(p: PartidaAhorcado, tecla: string): PartidaAhorcado {
  if (descubiertas(p).has(tecla) || p.noEstan.includes(tecla)) return p;
  const cuantas = letrasDe(p.actual!.palabra).filter(x => x === tecla).length;
  const dichas = [...p.dichas, tecla];
  if (cuantas > 0) {
    const q = conEvento({ ...p, dichas }, 'acierto', { tecla, cuantas });
    return letrasQueFaltan(q).length === 0 ? acabar(q, true) : q;
  }
  const fallos = p.fallos + 1;
  const q = conEvento({ ...p, dichas, noEstan: [...p.noEstan, tecla], fallos }, 'fallo', {
    tecla, quedan: Math.max(0, p.fallosPermitidos - fallos),
  });
  return conFallo(q);
}

function resolver(p: PartidaAhorcado, texto: string): PartidaAhorcado {
  const limpio = (texto ?? '').replace(/\s+/gu, ' ').trim();
  if (!limpio) return p;
  if (esLaPalabra(limpio, p.actual!.palabra)) return acabar({ ...p, conResolver: true }, true);
  const fallos = p.fallos + 1;
  const q = conEvento({ ...p, fallos, intentos: [...p.intentos, limpio] }, 'resolverMal', {
    quedan: Math.max(0, p.fallosPermitidos - fallos),
  });
  return conFallo(q);
}

function darPista(p: PartidaAhorcado): PartidaAhorcado {
  if (tocaPistaTexto(p)) return conEvento({ ...p, pistaTextoVista: true, pistas: p.pistas + 1 }, 'pistaTexto');
  if (pistasDeLetraQueQuedan(p) <= 0) return p;
  const faltan = letrasQueFaltan(p);
  const az = azarConSemilla(p.semilla);
  const tecla = faltan[Math.floor(az.azar() * faltan.length)];
  const cuantas = letrasDe(p.actual!.palabra).filter(x => x === tecla).length;
  return conEvento(
    { ...p, semilla: az.semilla(), porPista: [...p.porPista, tecla], pistas: p.pistas + 1 },
    'pistaLetra', { tecla, cuantas },
  );
}

function siguiente(p: PartidaAhorcado): PartidaAhorcado {
  if (p.fase !== 'juego' || !p.actual || p.estado === 'jugando') return p;
  if (p.modo === 'escrita') return { ...p, ...sinPalabra, fase: 'escribir' };
  if (esUltima(p)) return conEvento({ ...p, fase: 'fin' }, 'fin');
  return palabraDelBanco(p);
}

function nuevaPalabraEscrita(p: PartidaAhorcado, palabra: string, pista: string | null | undefined): PartidaAhorcado {
  if (p.modo !== 'escrita' || p.fase !== 'escribir') return p;
  const v = validarPalabraEscrita(palabra, p.lengua);
  if (!v.ok) return p;
  const pv = validarPistaEscrita(pista, v.palabra);
  return empezar(p, { id: `escrita-${p.numero + 1}`, palabra: v.palabra, entrada: null, pistaTexto: pv.ok ? pv.pista : null });
}

function reiniciar(p: PartidaAhorcado, semilla: number): PartidaAhorcado {
  return nuevaPartidaAhorcado({
    modo: p.modo, lengua: p.lengua, tramo: p.tramo, foco: p.foco, items: p.items, palabras: p.objetivo ?? undefined,
    fallosPermitidos: p.fallosPermitidos, semilla, vistos: [...p.reparto.recientes],
  });
}

export function reducirAhorcado(p: PartidaAhorcado, a: AccionAhorcado): PartidaAhorcado {
  switch (a.tipo) {
    case 'letra': {
      if (!enJuego(p)) return p;
      const tecla = letraBase(a.tecla);
      if (!tecla || !TECLADO[p.lengua].includes(tecla)) return p;
      return probarLetra(p, tecla);
    }
    case 'resolver':
      return enJuego(p) ? resolver(p, a.texto) : p;
    case 'pista':
      return enJuego(p) ? darPista(p) : p;
    case 'siguiente':
      return siguiente(p);
    case 'nuevaPalabraEscrita':
      return nuevaPalabraEscrita(p, a.palabra, a.pista);
    case 'reiniciar':
      return reiniciar(p, a.semilla);
    default:
      return p;
  }
}

/* ── Para el final, el repaso y lo que se recuerda ── */

/**
 * El repaso: hasta `max` palabras, primero las perdidas (la última primero) y, si faltan, las acertadas con fallos o
 * con pistas (las de más fallos primero).
 */
export function repasoDe(p: PartidaAhorcado, max = 10): ResultadoPalabra[] {
  const perdidas = p.historial.filter(r => !r.acertada).reverse();
  const conAyuda = p.historial.filter(r => r.acertada && (r.fallos > 0 || r.pistas > 0))
    .sort((a, b) => b.fallos - a.fallos || b.pistas - a.pistas);
  return [...perdidas, ...conAyuda].slice(0, max);
}

/** Los ids del banco que salieron en la partida (para `guardarVistos`). En el modo `escrita`, ninguno. */
export const dadosDePartida = (p: PartidaAhorcado): string[] =>
  p.historial.filter(r => r.palabra.entrada).map(r => r.palabra.id);

/** Los ids del banco que se perdieron (para «Revancha con las difíciles», si se usa). */
export const dificilesDePartida = (p: PartidaAhorcado): string[] =>
  p.historial.filter(r => !r.acertada && r.palabra.entrada).map(r => r.palabra.id);

/* ── El aviso del lector de pantalla ── */

/**
 * El texto de un evento para `aria-live`, en castellano para `t()` (todos están en `TEXTOS_AVISO_AHORCADO`), con sus
 * variables. Nunca dice la palabra: al acabar la palabra, la pantalla la dice aparte («La palabra era…»). Con
 * `pistaTexto` (la de la palabra en juego), el evento `pistaTexto` la lee.
 */
export function avisoDeEvento(ev: Evento, pistaTexto?: string | null): { texto: string; vars: Record<string, string | number> } {
  const letra = ev.tecla ?? '';
  const n = ev.cuantas ?? 0;
  const quedan = ev.quedan ?? 0;
  switch (ev.tipo) {
    case 'nueva': return { texto: 'Palabra nueva, de {n} letras.', vars: { n } };
    case 'acierto': return n > 1 ? { texto: 'La {letra} está, {n} veces.', vars: { letra, n } } : { texto: 'La {letra} está.', vars: { letra } };
    case 'fallo':
      return quedan === 0 ? { texto: 'La {letra} no está.', vars: { letra } }
        : quedan === 1 ? { texto: 'La {letra} no está. Queda 1 fallo.', vars: { letra } }
          : { texto: 'La {letra} no está. Quedan {n} fallos.', vars: { letra, n: quedan } };
    case 'resolverMal':
      return quedan === 0 ? { texto: 'No es esa palabra.', vars: {} }
        : quedan === 1 ? { texto: 'No es esa palabra. Queda 1 fallo.', vars: {} }
          : { texto: 'No es esa palabra. Quedan {n} fallos.', vars: { n: quedan } };
    case 'pistaLetra': return n > 1 ? { texto: 'Pista: la {letra}, {n} veces.', vars: { letra, n } } : { texto: 'Pista: la {letra}.', vars: { letra } };
    case 'pistaTexto': return pistaTexto ? { texto: 'Pista: {pista}', vars: { pista: pistaTexto } } : { texto: 'Pista de quien ha escrito la palabra.', vars: {} };
    case 'acertada': return { texto: '¡Palabra acertada!', vars: {} };
    case 'perdida': return { texto: 'Se han acabado los fallos.', vars: {} };
    case 'fin': return { texto: 'Fin de la partida.', vars: {} };
    default: return { texto: '', vars: {} };
  }
}

/** Todos los textos de `avisoDeEvento`, para el archivo de traducciones. */
export const TEXTOS_AVISO_AHORCADO: readonly string[] = [
  'Palabra nueva, de {n} letras.', 'La {letra} está, {n} veces.', 'La {letra} está.', 'La {letra} no está.',
  'La {letra} no está. Queda 1 fallo.', 'La {letra} no está. Quedan {n} fallos.', 'No es esa palabra.',
  'No es esa palabra. Queda 1 fallo.', 'No es esa palabra. Quedan {n} fallos.', 'Pista: la {letra}, {n} veces.',
  'Pista: la {letra}.', 'Pista: {pista}', 'Pista de quien ha escrito la palabra.', '¡Palabra acertada!', 'Se han acabado los fallos.',
  'Fin de la partida.',
];
