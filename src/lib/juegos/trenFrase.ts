/**
 * La comprobación del puente de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4): cada vagón
 * lleva sus rasgos (categoría, género, número, persona, tiempo, modo; en ESO, lo que admite cada verbo) y el puente solo
 * mira esos rasgos. Es la mecánica del juego: elegir entre «come» y «comen» **es** la concordancia.
 *
 * - `analizar` lee el tren de izquierda a derecha y da uno de cuatro estados: **ok** (la frase es correcta y completa),
 *   **error** (dos vagones que no casan: el arco rojo une los dos y el tren se parte por el segundo), **incompleta**
 *   (no hay error, pero falta algo: quién, el verbo, qué) y **duda** (no hay ningún error de concordancia, pero el
 *   orden no es uno de los que conoce: el docente decide con «¿Pasa?»). Un error, una vez que sale, ya no se va al
 *   añadir vagones (la búsqueda de `trenManos.ts` lo aprovecha).
 * - Admite el complemento circunstancial delante («En el parque saltan las ranas») y el sujeto pospuesto.
 * - `explicar` escribe el globo de la explicación desde los rasgos, con la forma buena (la conjugación sale de
 *   `conjugar.ts`), en castellano (es lo que se enseña) y en 15 palabras como mucho.
 * - Las consignas de cada tramo y si un tren la cumple (`cumpleConsigna`); y lo que se rotula al cruzar: sujeto y
 *   predicado (5.º y 6.º), la función de cada sintagma (1.º y 2.º de ESO) y la relación entre proposiciones (3.º y 4.º).
 * Todo es puro: sin azar ni reloj.
 */
import { conjugar, personaDe, type Persona, type Tiempo } from './conjugar';
import type { Tramo } from './tramos';
import type {
  AnimVerbo, FuncionSP, Genero, Numero, ParE34, Relacion, TipoDet, UsoCD, ValenciaE12,
} from './bancos/castellano/tren-tipos';

export type { Genero, Numero, Relacion } from './bancos/castellano/tren-tipos';

/* ── Los vagones ── */

export type CatVagon = 'det' | 'nom' | 'adj' | 'ver' | 'pro' | 'adv' | 'sp' | 'sn' | 'a' | 'cc' | 'atr' | 'prop' | 'nexo';

export interface FormasAdj { ms: string; fs: string; mp: string; fp: string }

/** Un vagón con sus rasgos. `uid` es único en la mano. */
export interface Vagon {
  uid: number;
  texto: string;
  cat: CatVagon;
  g?: Genero | null;
  n?: Numero;
  pers?: 1 | 2 | 3;
  tiempo?: Tiempo;
  lema?: string;
  /* nombre */
  ser?: boolean;
  usos?: readonly UsoCD[];
  masa?: boolean;
  /** Nombre de género común («el pirata», «la pirata»): concuerda con el determinante de los dos géneros. */
  comun?: boolean;
  /** Los adjetivos que encajan con el nombre (sin la lista, todos los de su clase: ser, cosa, comida o bebida). */
  adjs?: readonly string[];
  dibujo?: string;
  sg?: string;
  pl?: string;
  /* determinante */
  tipoDet?: TipoDet;
  /* adjetivo (y atributo de ESO) */
  formas?: FormasAdj;
  /** A qué clase de nombre acompaña el adjetivo (ser, cosa, comida, bebida). */
  para?: readonly ParaAdj[];
  /** Adjetivo de color: va detrás del nombre («el dragón verde»; «el verde dragón», al docente). */
  color?: boolean;
  /* verbo de Primaria */
  cdP?: UsoCD | null;
  cdOblig?: boolean;
  anim?: AnimVerbo;
  /* verbo de ESO */
  val?: ValenciaE12;
  /* adverbio */
  gradable?: boolean;
  /* sintagma con preposición */
  funcion?: FuncionSP | 'instrumento' | 'causa';
  fondo?: string;
  /* oración compuesta */
  clausula?: 'x' | 'y';
  modo?: string;
  /* el juego */
  dorado?: boolean;
  /** Vagón trampa (no se enseña: solo para las pruebas y la explicación). */
  trampa?: boolean;
  /** El complemento de persona sin su «a» (la trampa de ESO): la forma buena, con ella. */
  sinA?: string;
  /** En una trampa: el vagón de la semilla al que imita (su uid). */
  de?: number;
}

export type ParaAdj = 'ser' | 'cosa' | 'comida' | 'bebida';

/** La clase de un nombre para sus adjetivos: un ser, una bebida, una comida o una cosa. */
export const claseDeNombre = (n: Vagon): ParaAdj =>
  (n.ser ? 'ser' : n.usos?.includes('bebida') ? 'bebida' : n.usos?.includes('comida') ? 'comida' : 'cosa');

/** Si un adjetivo encaja con un nombre (lo mismo que mira el generador: «la isla juguetona», «el helado caliente», no). */
export function adjEncaja(a: Vagon, n: Vagon): boolean {
  if (!a.para) return true;
  if (!a.para.includes(claseDeNombre(n))) return false;
  return !n.adjs || !a.lema || n.adjs.includes(a.lema);
}

export const formaAdj = (f: FormasAdj, g: Genero | null | undefined, n: Numero | undefined): string =>
  (n === 'p' ? (g === 'f' ? f.fp : f.mp) : (g === 'f' ? f.fs : f.ms));

/** Si un adjetivo concuerda con un género y un número (sin género, vale cualquiera del número). */
export function adjConcuerda(a: Vagon, g: Genero | null | undefined, n: Numero | undefined): boolean {
  if (!a.formas) return true;
  if (g === null || g === undefined) return a.texto === formaAdj(a.formas, 'm', n) || a.texto === formaAdj(a.formas, 'f', n);
  return a.texto === formaAdj(a.formas, g, n);
}

/* ── Las reglas de la ronda ── */

export type Locomotora = 'ayer' | 'hoy' | 'manana';

export interface Reglas {
  tramo: Tramo;
  /** La palabra de tiempo que lleva la locomotora («Ayer…»): no es un vagón. */
  loc: Locomotora | null;
  /** «Sin decir quién»: la frase no dice el sujeto (y no hace falta). */
  sinSujeto: boolean;
  /** 3.º y 4.º de ESO: las dos proposiciones y sus uniones válidas. */
  par?: ParE34;
}

export const TEXTO_LOC: Readonly<Record<Locomotora, string>> = { ayer: 'Ayer', hoy: 'Hoy', manana: 'Mañana' };

/* ── El análisis ── */

export type TipoError =
  | 'detGenero' | 'detNumero' | 'detSinNombre' | 'adjConcord' | 'sujetoVerbo' | 'tiempo' | 'faltaDet' | 'dosVerbos'
  | 'dosQuien' | 'sobraQuien' | 'muy' | 'tuTilde' | 'elTilde' | 'predConcord'
  | 'cdSinA' | 'noLlevaCD' | 'noLlevaA' | 'atrConcord' | 'cdDelante' | 'dosCD'
  | 'modo' | 'principalSubj' | 'nexoDelante' | 'faltaNexo' | 'dosNexos' | 'repite';

/** Un error: el vagón por el que se parte el tren (`en`) y el otro de la pareja (`con`; -1, la locomotora). */
export interface ErrorTren { en: number; con: number | null; tipo: TipoError }

export type Falta = 'verbo' | 'sujeto' | 'cd' | 'atributo' | 'nombre' | 'adverbio' | 'oracion' | 'nexo';

/** Lo que hace cada vagón al rotular: sujeto y predicado; en ESO, la función; en la compuesta, la proposición. */
export type Funcion =
  | 'suj' | 'pred' | 'v' | 'cd' | 'ci' | 'atr' | 'pvo' | 'cc-lugar' | 'cc-tiempo' | 'cc-compania' | 'cc-modo' | 'cc-instrumento'
  | 'cc-causa' | 'cc-finalidad' | 'principal' | 'nexo' | 'subordinada' | 'coordinada' | 'proposicion';

export type EstadoFrase = 'ok' | 'duda' | 'error' | 'incompleta';

export interface Analisis {
  estado: EstadoFrase;
  error: ErrorTren | null;
  falta: Falta | null;
  funciones: Funcion[];
  /** El índice del sujeto (su núcleo), si lo hay. */
  sujeto: number | null;
  /** Sin sujeto en la frase: la persona del verbo («Escribes»: tú). */
  omitido: Persona | null;
  /** La relación de la compuesta (por el nexo). */
  relacion: Relacion | null;
}

const vacio = (n: number): Analisis => ({ estado: 'incompleta', error: null, falta: n === 0 ? 'oracion' : null, funciones: [], sujeto: null, omitido: null, relacion: null });

/** El tren, según el tramo. */
export function analizar(v: readonly Vagon[], r: Reglas): Analisis {
  if (v.length === 0) return vacio(0);
  if (r.tramo === 'e34') return analizarCompuesta(v, r);
  if (r.tramo === 'e12') return analizarSintagmas(v);
  return analizarPalabras(v, r);
}

/* ── Primaria: palabra a palabra ── */

interface SN {
  ini: number;
  fin: number;
  det: number | null;
  nom: number | null;
  head: number;
  pro: boolean;
  g: Genero | null;
  n: Numero;
  pers: 1 | 2 | 3;
  ser: boolean;
  usos: readonly UsoCD[];
  desnudo: boolean;
  /** Cuántos adjetivos lleva (uno por nombre; con dos, sin «y», decide el docente). */
  nAdj: number;
}

const esMuy = (w: Vagon | undefined) => !!w && w.cat === 'adv' && w.texto === 'muy';

function analizarPalabras(v: readonly Vagon[], r: Reglas): Analisis {
  const n = v.length;
  const fun: Funcion[] = Array(n).fill('pred');
  let error: ErrorTren | null = null;
  let duda = false;
  const err = (en: number, con: number | null, tipo: TipoError) => {
    if (!error || en < error.en) error = { en, con, tipo };
  };
  let actual: SN | null = null;
  let pendienteNom: number | null = null;
  let pendienteMuy: number | null = null;
  let verbo: number | null = null;
  const antes: SN[] = [];
  let sujeto: SN | null = null;
  let cd: SN | null = null;
  /** Los adjetivos sueltos que esperan a saber el sujeto. */
  const sueltos: number[] = [];
  /**
   * El orden: los neutros son S V (CD) (CC), CC S V (CD) y V S con un verbo sin complemento directo. Un complemento con
   * preposición entre el verbo y su complemento directo, o el sujeto detrás de un verbo con complemento directo, no es
   * un error de concordancia, pero no es lo que se juega: decide el docente («Come en la cama helado el cerdo»).
   */
  let ccTrasVerbo = false;
  let sujetoTras = false;
  /** Los adjetivos entre un determinante y su nombre («la pequeña rana»). */
  const antepuestos: number[] = [];
  const sueltoConSujeto = (a: number, s: SN) => {
    if (!adjConcuerda(v[a], s.g, s.n)) err(Math.max(a, s.head), Math.min(a, s.head), 'predConcord');
  };

  const marcar = (s: SN, f: Funcion) => { for (let k = s.ini; k <= s.fin; k++) fun[k] = f; };
  const concordar = (s: SN, en: number) => {
    const V = v[verbo!];
    if (V.pers !== s.pers || V.n !== s.n) err(en, en === s.head ? verbo! : s.head, 'sujetoVerbo');
  };
  const asignar = (s: SN) => {
    if (verbo === null) { antes.push(s); return; }
    const V = v[verbo];
    if (s.pro || s.ser) {
      if (sujeto) { err(s.head, sujeto.head, 'sobraQuien'); return; }
      sujeto = s;
      marcar(s, 'suj');
      concordar(s, s.head);
      for (const x of sueltos.splice(0)) sueltoConSujeto(x, s);
      // Detrás del verbo: un plural sin determinante («Nadan vacas») va al docente; «Comen pan los perros» es castellano
      if (s.desnudo) duda = true;
      sujetoTras = true;
      return;
    }
    // Una cosa después del verbo: el complemento directo, si el verbo lo lleva (y uno solo)
    if (V.cdP && cd) { err(s.head, (cd as SN).head, 'dosCD'); return; }
    if (V.cdP && !cd) {
      cd = s;
      if (!s.usos.includes(V.cdP) || ccTrasVerbo || sujetoTras) duda = true;
      return;
    }
    if (!V.cdP && !cd && !sujeto) {
      // Sujeto pospuesto que no es un ser («Salta la pelota»)
      sujeto = s;
      marcar(s, 'suj');
      concordar(s, s.head);
      for (const x of sueltos.splice(0)) sueltoConSujeto(x, s);
      if (s.desnudo) duda = true;
      sujetoTras = true;
      return;
    }
    duda = true;
  };
  const cerrar = () => {
    if (!actual) return;
    const s = actual;
    actual = null;
    asignar(s);
  };

  for (let k = 0; k < n; k++) {
    const w = v[k];
    if (pendienteNom !== null) {
      const d = pendienteNom;
      const D = v[d];
      if (w.cat === 'adj') {
        // Un adjetivo entre el determinante y el nombre («la pequeña rana»): concuerda con los dos. Un color delante
        // («la marrón mochila») o dos adjetivos seguidos no son lo que se juega aquí: decide el docente
        if (!adjConcuerda(w, D.g, D.n)) err(k, d, 'adjConcord');
        if (w.color || antepuestos.length > 0) duda = true;
        antepuestos.push(k);
        continue;
      }
      pendienteNom = null;
      const pre = antepuestos.splice(0);
      if (w.cat === 'nom') {
        // Un nombre de género común toma el género de su determinante («la pirata», «el pirata»; «mi pirata», sin él)
        const gN = w.comun ? (D.g ?? null) : (w.g ?? null);
        if (D.g && gN && D.g !== gN) err(k, d, 'detGenero');
        else if (D.n !== w.n) err(k, d, 'detNumero');
        for (const j of pre) {
          if (!adjConcuerda(v[j], gN, w.n)) err(k, j, 'adjConcord');
          else if (!adjEncaja(v[j], w)) duda = true;
        }
        actual = { ini: d, fin: k, det: d, nom: k, head: k, pro: false, g: gN, n: w.n ?? 's', pers: 3, ser: !!w.ser, usos: w.usos ?? [], desnudo: false, nAdj: pre.length };
        continue;
      }
      if (pre.length > 0) {
        // «El pequeño salta»: el adjetivo hace de nombre; puede ser castellano, pero decide el docente
        duda = true;
        actual = { ini: d, fin: pre[pre.length - 1], det: d, nom: null, head: pre[pre.length - 1], pro: false, g: D.g ?? null, n: D.n ?? 's', pers: 3, ser: true, usos: [], desnudo: false, nAdj: pre.length };
      } else {
        // Los vagones pequeños son determinantes: detrás va su nombre. «Las bebe» (con «las» de pronombre) también es
        // castellano, pero no es lo que se juega aquí (el docente puede darlo por bueno)
        // La tilde solo es el problema si detrás va un verbo («tu canta» por «tú cantas»); delante de otra cosa
        // («el en el parque») falta el nombre
        const tilde = w.cat === 'ver' ? (D.texto === 'tu' ? 'tuTilde' : D.texto === 'el' ? 'elTilde' : null) : null;
        err(k, d, tilde ?? 'detSinNombre');
        continue;
      }
    }
    if (pendienteMuy !== null) {
      const m = pendienteMuy;
      pendienteMuy = null;
      if (!(w.cat === 'adj' || (w.cat === 'adv' && w.gradable))) { err(k, m, 'muy'); continue; }
    }
    switch (w.cat) {
      case 'det':
        cerrar();
        pendienteNom = k;
        break;
      case 'nom': {
        const prev = v[k - 1];
        if (prev && prev.cat === 'pro' && (prev.texto === 'tú' || prev.texto === 'él') && k - 1 === (actual as SN | null)?.head) {
          err(k, k - 1, prev.texto === 'tú' ? 'tuTilde' : 'elTilde');
          actual = null;
          continue;
        }
        cerrar();
        if (!w.masa && w.n === 's') { err(k, null, 'faltaDet'); continue; }
        actual = { ini: k, fin: k, det: null, nom: k, head: k, pro: false, g: w.comun ? null : w.g ?? null, n: w.n ?? 's', pers: 3, ser: !!w.ser, usos: w.usos ?? [], desnudo: true, nAdj: 0 };
        break;
      }
      case 'adj': {
        const a = actual as SN | null;
        if (a && !a.pro && (a.fin === k - 1 || (esMuy(v[k - 1]) && a.fin === k - 2))) {
          if (!adjConcuerda(w, a.g, a.n)) err(k, a.head, 'adjConcord');
          // Un adjetivo por nombre, y que encaje con él («la isla juguetona», «los dragones antiguos», al docente)
          else if (a.nAdj > 0 || (a.nom !== null && !adjEncaja(w, v[a.nom]))) duda = true;
          a.nAdj++;
          a.fin = k;
          break;
        }
        cerrar();
        // Un adjetivo suelto (predicativo): concuerda con el sujeto, en cuanto se sabe cuál es; aunque concuerde, no es
        // lo que se enseña en Primaria y decide el docente
        if (sujeto) sueltoConSujeto(k, sujeto as SN); else sueltos.push(k);
        // Con el verbo delante, al menos el número: el del verbo es el del sujeto, se diga o no
        if (verbo !== null && !adjConcuerda(w, null, v[verbo].n)) err(k, verbo, 'predConcord');
        duda = true;
        break;
      }
      case 'ver': {
        if (verbo !== null) { err(k, verbo, 'dosVerbos'); break; }
        cerrar();
        verbo = k;
        fun[k] = 'pred';
        if (antes.length > 1) {
          if (antes.length === 2 && antes[0].pro) duda = true;
          else err(antes[1].head, antes[0].head, 'dosQuien');
        }
        const s = antes.length === 2 && antes[0].pro ? antes[0] : antes[antes.length - 1];
        // Una cosa delante de un verbo que la tiene como complemento («El pan come…»): no es quien hace la acción
        if (s && !s.ser && !s.pro && w.cdP && s.usos.includes(w.cdP)) err(k, s.head, 'cdDelante');
        if (s) {
          if (s.desnudo && !s.pro) err(s.head, null, 'faltaDet');
          sujeto = s;
          marcar(s, 'suj');
          if (w.pers !== s.pers || w.n !== s.n) err(k, s.head, 'sujetoVerbo');
          for (const x of sueltos.splice(0)) sueltoConSujeto(x, s);
        }
        for (const x of sueltos) if (!adjConcuerda(v[x], null, w.n)) err(k, x, 'predConcord');
        if (r.loc === 'ayer' && w.tiempo === 'fut') err(k, -1, 'tiempo');
        if (r.loc === 'ayer' && w.tiempo === 'pres') duda = true;
        if (r.loc === 'manana' && w.tiempo === 'pret') err(k, -1, 'tiempo');
        break;
      }
      case 'pro':
        cerrar();
        actual = { ini: k, fin: k, det: null, nom: null, head: k, pro: true, g: w.g ?? null, n: w.n ?? 's', pers: w.pers ?? 3, ser: true, usos: [], desnudo: false, nAdj: 0 };
        break;
      case 'adv':
        if (w.texto === 'muy') {
          const a = actual as SN | null;
          // «muy» dentro de un sintagma («las jirafas muy altas») no lo cierra
          if (!(a && a.fin === k - 1 && a.nom !== null)) cerrar();
          pendienteMuy = k;
          break;
        }
        cerrar();
        break;
      default:
        cerrar();
        if (w.cat === 'sp' && verbo !== null) ccTrasVerbo = true;
        break;
    }
  }
  cerrar();

  const base = { funciones: fun, sujeto: (sujeto as SN | null)?.head ?? null, omitido: null as Persona | null, relacion: null };
  if (error) return { ...base, estado: 'error', error, falta: null };
  let falta: Falta | null = null;
  if (pendienteNom !== null) falta = 'nombre';
  else if (pendienteMuy !== null) falta = 'adverbio';
  else if (verbo === null) falta = 'verbo';
  else if (!sujeto && !r.sinSujeto) falta = 'sujeto';
  else if (v[verbo].cdOblig && !cd) {
    // «Ella busca a tu abuelo»: un complemento directo de persona con «a» es castellano; lo decide el docente
    const vb = verbo;
    if (v.some((x, k) => k > vb && x.cat === 'sp' && x.funcion === 'destinatario')) duda = true;
    else falta = 'cd';
  }
  if (falta) return { ...base, estado: 'incompleta', error: null, falta };
  const omitido = !sujeto && verbo !== null ? personaDe(v[verbo].pers ?? 3, v[verbo].n === 'p') : null;
  return { ...base, omitido, estado: duda ? 'duda' : 'ok', error: null, falta: null };
}

/* ── 1.º y 2.º de ESO: sintagma a sintagma ── */

function analizarSintagmas(v: readonly Vagon[]): Analisis {
  const n = v.length;
  const fun: Funcion[] = Array(n).fill('pred');
  let error: ErrorTren | null = null;
  let duda = false;
  const err = (en: number, con: number | null, tipo: TipoError) => { if (!error || en < error.en) error = { en, con, tipo }; };
  let verbo: number | null = null;
  const antes: number[] = [];
  let sujeto: number | null = null;
  let cd: number | null = null;
  let ci: number | null = null;
  const atrs: number[] = [];
  const pendientes: number[] = [];
  /** El orden (como en Primaria): un complemento circunstancial entre el verbo y su complemento, o el sujeto detrás. */
  let ccTras = false;
  // Verbo, sujeto y complementos («Regaló mi hermana un libro a su amiga») es castellano corriente; un complemento
  // circunstancial metido entre el verbo y su complemento directo, no tanto: decide el docente
  const enOrden = () => { if (ccTras) duda = true; };

  const checkAtr = (a: number) => {
    const s = v[sujeto!];
    if (adjConcuerda(v[a], s.g, s.n)) return;
    const V = v[verbo!];
    // ¿Predicativo del complemento directo? («Encontró la puerta abierta»)
    if (!V.val?.cop && cd !== null && v[cd].cat === 'sn' && adjConcuerda(v[a], v[cd].g, v[cd].n)) { duda = true; return; }
    err(Math.max(a, sujeto!), Math.min(a, sujeto!), V.val?.cop ? 'atrConcord' : 'predConcord');
  };
  const ponerSujeto = (k: number) => {
    sujeto = k;
    fun[k] = 'suj';
    const V = v[verbo!], s = v[k];
    if (V.pers !== (s.pers ?? 3) || V.n !== s.n) err(Math.max(k, verbo!), Math.min(k, verbo!), 'sujetoVerbo');
    for (const a of pendientes.splice(0)) checkAtr(a);
  };

  for (let k = 0; k < n; k++) {
    const w = v[k];
    switch (w.cat) {
      case 'sn': {
        if (verbo === null) {
          if (antes.length > 0) err(k, antes[0], 'dosQuien');
          antes.push(k);
          break;
        }
        const V = v[verbo].val!;
        // El sujeto detrás del verbo: con un complemento ya dicho, decide el docente
        const detras = () => { if (cd !== null || ci !== null || atrs.length > 0) duda = true; };
        if (V.cop) {
          if (sujeto === null) { ponerSujeto(k); detras(); } else duda = true;
          break;
        }
        if (w.ser) {
          if (sujeto === null) { ponerSujeto(k); detras(); break; }
          if (V.cd === 'persona' || V.cd === 'ambos') { err(k, verbo, 'cdSinA'); break; }
          err(k, sujeto, 'sobraQuien');
          break;
        }
        if (cd !== null) { duda = true; break; }
        if (V.cd === 'cosa' || V.cd === 'ambos') { cd = k; fun[k] = 'cd'; enOrden(); break; }
        if (V.cd === 'persona') { duda = true; break; }
        if (sujeto === null) { ponerSujeto(k); detras(); break; }
        if (V.intransitivo) { err(k, verbo, 'noLlevaCD'); break; }
        duda = true;
        break;
      }
      case 'a': {
        if (verbo === null) { duda = true; break; }
        const V = v[verbo].val!;
        if ((V.cd === 'persona' || V.cd === 'ambos') && cd === null) { cd = k; fun[k] = 'cd'; enOrden(); break; }
        if (V.ci) {
          if (ci !== null) duda = true;
          ci = k;
          fun[k] = 'ci';
          break;
        }
        if (V.cd === 'persona' || V.cd === 'ambos') { duda = true; break; }
        err(k, verbo, 'noLlevaA');
        break;
      }
      case 'cc':
        fun[k] = `cc-${w.funcion ?? 'lugar'}` as Funcion;
        if (verbo !== null) ccTras = true;
        break;
      case 'atr': {
        // Delante del verbo: concuerda con el sujeto en cuanto se sabe cuál es (y, aunque concuerde, decide el docente)
        if (verbo === null) { duda = true; pendientes.push(k); break; }
        const V = v[verbo].val!;
        atrs.push(k);
        fun[k] = V.cop ? 'atr' : 'pvo';
        enOrden();
        if (sujeto !== null) checkAtr(k); else pendientes.push(k);
        break;
      }
      case 'ver': {
        if (verbo !== null) { err(k, verbo, 'dosVerbos'); break; }
        verbo = k;
        fun[k] = 'v';
        const V = w.val!;
        const pideSer = !V.cop && (V.cd === 'persona' || V.cd === 'ambos' || !!V.ci);
        const deCosa = !V.cop && (V.cd === 'cosa' || V.cd === 'ambos');
        // Una cosa delante de un verbo que pide a alguien como sujeto («El pescado vendió…»): es su complemento directo
        if (antes.length > 0 && !v[antes[0]].ser && pideSer && deCosa) { err(k, antes[0], 'cdDelante'); ponerSujeto(antes[0]); break; }
        // Una cosa delante de un verbo con complemento directo de cosa («En primavera su nido construyeron las cigüeñas»):
        // es el complemento adelantado, nunca el sujeto; el sujeto, si lo hay, viene detrás, y decide el docente
        if (antes.length > 0 && !v[antes[0]].ser && deCosa) { cd = antes[0]; fun[antes[0]] = 'cd'; duda = true; break; }
        if (antes.length > 0) ponerSujeto(antes[0]);
        break;
      }
      default:
        duda = true;
    }
  }
  const base = { funciones: fun, sujeto, omitido: null, relacion: null };
  if (error) return { ...base, estado: 'error', error, falta: null };
  let falta: Falta | null = null;
  const V = verbo !== null ? v[verbo].val! : null;
  if (!V) falta = 'verbo';
  else if (sujeto === null) falta = 'sujeto';
  else if (V.cop && atrs.length === 0) falta = 'atributo';
  else if (V.cdOblig && cd === null) falta = 'cd';
  if (falta) return { ...base, estado: 'incompleta', error: null, falta };
  if (atrs.length > 1) duda = true;
  return { ...base, estado: duda ? 'duda' : 'ok', error: null, falta: null };
}

/* ── 3.º y 4.º de ESO: la oración compuesta ── */

/** Lo que pide cada nexo de la proposición que introduce (las formas que admite) y si puede ir delante. */
export const NEXOS: Readonly<Record<string, { admite: readonly string[]; delante: boolean | 'duda'; relacion: Relacion; coma?: 'antes' }>> = {
  'si': { admite: ['ind'], delante: true, relacion: 'condicional' },
  'para que': { admite: ['subj', 'subjp'], delante: true, relacion: 'final' },
  'cuando': { admite: ['ind', 'subj'], delante: true, relacion: 'temporal' },
  'antes de que': { admite: ['subj', 'subjp'], delante: true, relacion: 'temporal' },
  'porque': { admite: ['ind', 'fut'], delante: 'duda', relacion: 'causal' },
  'como': { admite: ['ind'], delante: true, relacion: 'causal' },
  'ya que': { admite: ['ind', 'fut'], delante: true, relacion: 'causal', coma: 'antes' },
  'así que': { admite: ['ind', 'fut'], delante: false, relacion: 'consecutiva', coma: 'antes' },
  'aunque': { admite: ['ind', 'subj', 'subjp', 'fut'], delante: true, relacion: 'concesiva' },
  'pero': { admite: ['ind', 'fut'], delante: false, relacion: 'adversativa', coma: 'antes' },
  'y': { admite: ['ind', 'fut'], delante: false, relacion: 'copulativa' },
  'o': { admite: ['ind', 'fut'], delante: false, relacion: 'disyuntiva' },
};

/** «Como» causal solo va delante («Como llovía, nos quedamos»): detrás sería otra cosa. */
const SOLO_DELANTE = new Set(['como']);

const esSubj = (modo: string | undefined) => modo === 'subj' || modo === 'subjp';

function analizarCompuesta(v: readonly Vagon[], r: Reglas): Analisis {
  const n = v.length;
  const fun: Funcion[] = Array(n).fill('principal');
  let error: ErrorTren | null = null;
  const err = (en: number, con: number | null, tipo: TipoError) => { if (!error || en < error.en) error = { en, con, tipo }; };
  let nexo: number | null = null;
  const props: number[] = [];
  for (let k = 0; k < n; k++) {
    const w = v[k];
    if (w.cat === 'nexo') {
      if (nexo !== null) { err(k, nexo, 'dosNexos'); continue; }
      const info = NEXOS[w.texto];
      if (k === 0 && info && info.delante === false) err(k, null, 'nexoDelante');
      if (k > 0 && SOLO_DELANTE.has(w.texto)) err(k, null, 'nexoDelante');
      nexo = k;
      fun[k] = 'nexo';
      continue;
    }
    if (w.cat !== 'prop') { err(k, null, 'faltaNexo'); continue; }
    const otra = props.find(p => v[p].clausula === w.clausula);
    if (otra !== undefined) { err(k, otra, 'repite'); continue; }
    // Dos proposiciones seguidas solo si la primera va detrás de un nexo que está delante («Si …, …»)
    if (k > 0 && v[k - 1].cat === 'prop' && !(nexo === 0 && k === 2)) { err(k, k - 1, 'faltaNexo'); continue; }
    props.push(k);
    const introducida = nexo !== null && nexo === k - 1;
    if (introducida) {
      fun[k] = 'subordinada';
      const info = NEXOS[v[nexo!].texto];
      if (info && !info.admite.includes(w.modo ?? 'ind')) err(k, nexo, 'modo');
    } else if (esSubj(w.modo)) err(k, null, 'principalSubj');
  }
  const base = { funciones: fun, sujeto: null, omitido: null };
  const relacion = nexo !== null ? NEXOS[v[nexo].texto]?.relacion ?? null : null;
  if (error) return { ...base, relacion, estado: 'error', error, falta: null };
  if (props.length < 2) return { ...base, relacion, estado: 'incompleta', error: null, falta: props.length === 0 ? 'oracion' : 'oracion' };
  if (nexo === null) return { ...base, relacion, estado: 'incompleta', error: null, falta: 'nexo' };
  if (nexo === n - 1) return { ...base, relacion, estado: 'incompleta', error: null, falta: 'oracion' };
  // Las proposiciones coordinadas: las dos son del mismo rango
  if (relacion === 'copulativa' || relacion === 'disyuntiva' || relacion === 'adversativa') {
    for (const p of props) fun[p] = 'coordinada';
  }
  // «así que»: unas gramáticas la llaman coordinada y otras subordinada (ilativa); no se rotula como una ni otra
  if (relacion === 'consecutiva') for (const p of props) fun[p] = 'proposicion';
  const intro = v[nexo + 1];
  const nexoTxt = v[nexo].texto;
  const declarada = !!r.par?.uniones.some(u => u.nexo === nexoTxt && u.introduce === intro.clausula && r.par![intro.clausula!][u.forma] === intro.texto);
  const otra = v[props.find(p => p !== nexo + 1)!];
  const principalBuena = !!r.par && Object.values(r.par[otra.clausula!])[0] === otra.texto;
  const delanteDuda = nexo === 0 && NEXOS[nexoTxt]?.delante === 'duda';
  const ok = declarada && principalBuena && !delanteDuda;
  return { ...base, relacion, estado: ok ? 'ok' : 'duda', error: null, falta: null };
}

/* ── La explicación (el globo) ── */

const GENERO: Record<Genero, string> = { m: 'masculino', f: 'femenino' };
const NUMERO: Record<Numero, string> = { s: 'singular', p: 'plural' };

/** El determinante de un tipo con otro género y número («los» > «las»), del mismo tipo. */
export function detEn(texto: string, g: Genero | null, n: Numero): string {
  const fila = DETS.find(f => f.includes(texto));
  if (!fila) return texto;
  // [ms, fs, mp, fp] o, en los posesivos, [s, s, p, p]
  return fila[(n === 'p' ? 2 : 0) + (g === 'f' ? 1 : 0)];
}
const DETS: readonly (readonly [string, string, string, string])[] = [
  ['el', 'la', 'los', 'las'], ['un', 'una', 'unos', 'unas'], ['este', 'esta', 'estos', 'estas'], ['ese', 'esa', 'esos', 'esas'],
  ['aquel', 'aquella', 'aquellos', 'aquellas'], ['mi', 'mi', 'mis', 'mis'], ['tu', 'tu', 'tus', 'tus'], ['su', 'su', 'sus', 'sus'],
];

const PRON_PERSONA: Record<Persona, string> = {
  '1s': 'primera persona del singular', '2s': 'segunda persona del singular', '3s': 'tercera persona del singular',
  '1p': 'primera persona del plural', '2p': 'segunda persona del plural', '3p': 'tercera persona del plural',
};

/** El texto de un sintagma nominal entero (del determinante al último adjetivo), para citarlo. */
function textoSN(v: readonly Vagon[], head: number): string {
  if (head < 0) return '';
  const ini = head > 0 && v[head - 1].cat === 'det' ? head - 1 : head;
  let fin = head;
  for (;;) {
    if (v[fin + 1]?.cat === 'adj') fin++;
    else if (esMuy(v[fin + 1]) && v[fin + 2]?.cat === 'adj') fin += 2;
    else break;
  }
  return v.slice(ini, fin + 1).map(x => x.texto).join(' ');
}

/** El verbo en la persona de un sujeto (la forma buena). */
const verboPara = (V: Vagon, pers: 1 | 2 | 3, n: Numero): string => (V.lema && V.tiempo ? conjugar(V.lema, V.tiempo, personaDe(pers, n === 'p')) : V.texto);

export interface Explicacion {
  /** La regla, de una línea. */
  regla: string;
  /** La forma buena del enganche («los perros comen»). */
  buena: string;
  /** Lo que estaba mal («los perros come»). */
  mala: string;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** El globo de un error, desde los rasgos de los dos vagones. */
export function explicar(v: readonly Vagon[], a: Analisis, r: Reglas): Explicacion | null {
  const e = a.error;
  if (!e) return null;
  const A = e.con !== null && e.con >= 0 ? v[e.con] : null;
  const B = v[e.en];
  const par = (x: Vagon | null, y: Vagon) => (x ? (e.con! < e.en ? `${x.texto} ${y.texto}` : `${y.texto} ${x.texto}`) : y.texto);
  switch (e.tipo) {
    case 'detGenero':
    case 'detNumero': {
      const D = A!, N = B;
      // Si el nombre es la trampa (el singular de un plural de la mano), lo que hay que cambiar es el nombre: «los libro»
      // pide «los libros», no «el libro»
      if (e.tipo === 'detNumero' && N.trampa && !D.trampa && N.sg && N.pl) {
        const buenaN = `${D.texto} ${D.n === 'p' ? N.pl : N.sg}`;
        return { regla: `«${D.texto}» pide el nombre en ${NUMERO[D.n ?? 's']}: «${buenaN}».`, buena: buenaN, mala: par(D, N) };
      }
      const buena = `${detEn(D.texto, N.g ?? null, N.n ?? 's')} ${N.texto}`;
      const rasgoD = D.g ? `${GENERO[D.g]} ${NUMERO[D.n ?? 's']}` : NUMERO[D.n ?? 's'];
      return { regla: `«${D.texto}» es ${rasgoD} y «${N.texto}», ${GENERO[N.g ?? 'm']} ${NUMERO[N.n ?? 's']}: «${buena}».`, buena, mala: par(D, N) };
    }
    case 'adjConcord': {
      // El adjetivo y aquello con lo que no concuerda (su nombre o su determinante), estén en el orden que estén
      const J = B.cat === 'adj' || B.cat === 'atr' ? B : A!;
      const N = J === B ? A! : B;
      const g = N.cat === 'det' ? N.g : N.g, num = N.n;
      const buenaAdj = J.formas ? formaAdj(J.formas, g ?? 'm', num) : J.texto;
      const antes = v.indexOf(J) < v.indexOf(N);
      const buena = antes ? `${buenaAdj} ${N.texto}` : `${N.texto} ${buenaAdj}`;
      return { regla: `«${J.texto}» va con «${N.texto}», que es ${g ? `${GENERO[g]} ` : ''}${NUMERO[num ?? 's']}: «${buena}».`, buena, mala: antes ? `${J.texto} ${N.texto}` : `${N.texto} ${J.texto}` };
    }
    case 'sujetoVerbo': {
      const V = A?.cat === 'ver' ? A : B;
      const S = V === A ? B : A!;
      const sn = S.cat === 'pro' || S.cat === 'sn' ? S.texto : textoSN(v, v.indexOf(S));
      const buenaV = verboPara(V, S.pers ?? 3, S.n ?? 's');
      const pre = v.indexOf(S) < v.indexOf(V);
      const buena = pre ? `${sn} ${buenaV}` : `${buenaV} ${sn}`;
      const mala = pre ? `${sn} ${V.texto}` : `${V.texto} ${sn}`;
      // Primero la persona: si el verbo no está en la del sujeto, hablar del número sería falso («esa oveja exploro»: el
      // verbo ya está en singular; lo que falla es la persona)
      if (S.cat === 'pro' || (S.pers ?? 3) !== 3 || (V.pers ?? 3) !== (S.pers ?? 3)) {
        return { regla: `«${sn}» pide el verbo en ${PRON_PERSONA[personaDe(S.pers ?? 3, S.n === 'p')]}: «${buenaV}».`, buena, mala };
      }
      return { regla: `«${sn}» es ${NUMERO[S.n ?? 's']}: el verbo va en ${NUMERO[S.n ?? 's']}, «${buenaV}».`, buena, mala };
    }
    case 'tiempo': {
      const V = B;
      const quiere: Tiempo = r.loc === 'ayer' ? 'pret' : 'fut';
      const buenaV = V.lema ? conjugar(V.lema, quiere, personaDe(V.pers ?? 3, V.n === 'p')) : V.texto;
      const loc = TEXTO_LOC[r.loc ?? 'hoy'];
      return { regla: `Con «${loc}», el verbo va en ${quiere === 'pret' ? 'pasado' : 'futuro'}: «${buenaV}».`, buena: `${loc}… ${buenaV}`, mala: `${loc}… ${V.texto}` };
    }
    case 'detSinNombre':
      return { regla: `«${A!.texto}» va delante de un nombre: «${A!.texto} …».`, buena: `${A!.texto} + nombre`, mala: par(A, B) };
    case 'tuTilde': {
      if (A!.cat === 'pro') {
        const buena = `tu ${B.texto}`;
        return { regla: `«tú» con tilde dice quién; delante de un nombre va «tu»: «${buena}».`, buena, mala: par(A, B) };
      }
      return { regla: `«${A!.texto}» sin tilde va con un nombre. Para decir quién, «tú».`, buena: `tú ${B.texto}`, mala: par(A, B) };
    }
    case 'elTilde': {
      if (A!.cat === 'pro') {
        const buena = `el ${B.texto}`;
        return { regla: `«él» con tilde dice quién; delante de un nombre va «el»: «${buena}».`, buena, mala: par(A, B) };
      }
      return { regla: '«el» sin tilde va con un nombre. Para decir quién, «él».', buena: `él ${B.texto}`, mala: par(A, B) };
    }
    case 'faltaDet': {
      const N = B;
      const d = detEn('el', N.g ?? 'm', N.n ?? 's');
      return { regla: `Delante de «${N.texto}» falta una palabra como «${d}»: «${d} ${N.texto}».`, buena: `${d} ${N.texto}`, mala: N.texto };
    }
    case 'dosVerbos':
      return { regla: 'Esta frase lleva un solo verbo: sobra uno.', buena: A!.texto, mala: par(A, B) };
    case 'dosQuien': {
      // Una cosa delante del verbo no es otro «quién»: es lo que se hace, y va detrás
      const cosa = B.cat === 'sn' ? !B.ser : B.cat === 'nom' && !B.ser;
      const txt = B.cat === 'nom' ? textoSN(v, e.en) : B.texto;
      if (cosa) return { regla: `«${txt}» va detrás del verbo: dice qué.`, buena: `${A!.cat === 'nom' ? textoSN(v, e.con!) : A!.texto} + verbo + ${txt}`, mala: par(A, B) };
      return { regla: `Antes del verbo va un solo «quién»: sobra «${txt}».`, buena: A!.texto, mala: par(A, B) };
    }
    case 'sobraQuien':
      if (B.sinA) return { regla: `Este complemento de persona lleva «a»: «${B.sinA}».`, buena: B.sinA, mala: B.texto };
      return { regla: `La frase ya dice quién: «${A!.cat === 'sn' || A!.cat === 'pro' ? A!.texto : textoSN(v, e.con!)}».`, buena: A!.texto, mala: B.texto };
    case 'muy':
      if (B.cat === 'adv' && B.texto === 'mucho') return { regla: '«muy» no va con «mucho»: se dice «muchísimo».', buena: 'muchísimo', mala: par(A, B) };
      if (B.cat === 'adv') return { regla: `«muy» no va con «${B.texto}»: va delante de un adjetivo o de adverbios como «bien» o «deprisa».`, buena: B.texto, mala: par(A, B) };
      return { regla: '«muy» va delante de un adjetivo o de un adverbio: «muy bien».', buena: 'muy bien', mala: par(A, B) };
    case 'predConcord':
    case 'atrConcord': {
      // El adjetivo suelto frente al verbo: al menos el número del que hace la acción
      const verbo = A?.cat === 'ver' ? A : B.cat === 'ver' ? B : null;
      if (verbo) {
        const J = verbo === A ? B : A!;
        const buenaAdj = J.formas ? formaAdj(J.formas, J.g ?? 'm', verbo.n) : J.texto;
        return { regla: `«${J.texto}» dice cómo está quien hace la acción, que es ${NUMERO[verbo.n ?? 's']}: «${buenaAdj}».`, buena: buenaAdj, mala: J.texto };
      }
      const S = A!.cat === 'atr' || A!.cat === 'adj' ? B : A!;
      const J = S === A ? B : A!;
      const buenaAdj = J.formas ? formaAdj(J.formas, S.g ?? 'm', S.n) : J.texto;
      const sn = S.cat === 'sn' || S.cat === 'pro' ? S.texto : textoSN(v, v.indexOf(S));
      const que = e.tipo === 'atrConcord' ? 'El atributo' : 'El complemento predicativo';
      return { regla: `${que} concuerda con «${sn}»: «${buenaAdj}».`, buena: `${sn}… ${buenaAdj}`, mala: `${sn}… ${J.texto}` };
    }
    case 'cdSinA': {
      const V = A!;
      if (B.sinA) return { regla: `Con «${V.texto}», el complemento directo de persona lleva «a»: «${B.sinA}».`, buena: `${V.texto} ${B.sinA}`, mala: `${V.texto} ${B.texto}` };
      return { regla: `Con «${V.texto}», el complemento directo de persona lleva «a»: «a ${B.texto}».`, buena: `${V.texto} a ${B.texto}`, mala: `${V.texto} ${B.texto}` };
    }
    case 'cdDelante': {
      const sn = A!.cat === 'sn' ? A!.texto : textoSN(v, e.con!);
      return { regla: `«${sn}» no hace la acción: es el complemento, va detrás de «${B.texto}».`, buena: `${B.texto} ${sn}`, mala: `${sn} ${B.texto}` };
    }
    case 'dosCD':
      return { regla: `La frase ya dice qué: «${textoSN(v, e.con!)}». Sobra «${textoSN(v, e.en)}».`, buena: textoSN(v, e.con!), mala: textoSN(v, e.en) };
    case 'noLlevaCD':
      return { regla: `«${A!.texto}» no lleva complemento directo: sobra «${B.texto}».`, buena: A!.texto, mala: `${A!.texto} ${B.texto}` };
    case 'noLlevaA':
      return { regla: `«${A!.texto}» no lleva «${B.texto}»: no es su complemento.`, buena: A!.texto, mala: `${A!.texto} ${B.texto}` };
    case 'modo': {
      const N = A!.texto;
      const buena = formaParaNexo(r.par, B, N);
      const conBuena = buena ? `: «${N} ${buena}»` : '';
      const out = (regla: string) => ({ regla, buena: buena ? `${N} ${buena}` : N, mala: `${N} ${B.texto}` });
      // La regla según el nexo y el tiempo, no solo el modo: «cuando» va con subjuntivo en lo que aún no ha pasado y
      // «si», con el imperfecto de subjuntivo en las condiciones irreales; decir «no va con subjuntivo» sería falso
      if (N === 'cuando') {
        if (B.modo === 'fut') return out(`«cuando» no va con futuro: con lo que aún no ha pasado, subjuntivo${conBuena}.`);
        if (B.modo === 'subjp') {
          return out(esSubj(formaModo(r.par, B, buena)) ? `Con lo que aún no ha pasado, «cuando» va en presente de subjuntivo${conBuena}.`
            : `Con un hecho pasado o habitual, «cuando» va en indicativo${conBuena}.`);
        }
      }
      if (N === 'si') {
        if (B.modo === 'subj') return out(`«si» no va con presente de subjuntivo${conBuena}.`);
        if (B.modo === 'subjp') return out(`Aquí la otra oración no dice algo imaginado: «si» va en indicativo${conBuena}.`);
        if (B.modo === 'fut') return out(`«si» no va con futuro${conBuena}.`);
      }
      const pide = NEXOS[N]?.admite.includes('subj') && !NEXOS[N]?.admite.includes('ind') ? 'pide subjuntivo'
        : B.modo === 'fut' ? 'no va con futuro' : 'aquí va en indicativo';
      return out(`«${N}» ${pide}${conBuena}.`);
    }
    case 'principalSubj':
      return { regla: 'Sin nexo delante, este verbo no va en subjuntivo.', buena: B.texto, mala: B.texto };
    case 'nexoDelante':
      return { regla: B.texto === 'como' ? '«como» de causa va delante: «Como…, …».' : `«${B.texto}» va entre las dos oraciones.`, buena: B.texto, mala: B.texto };
    case 'faltaNexo':
      return { regla: 'Entre dos oraciones va un nexo que las une.', buena: '', mala: par(A, B) };
    case 'dosNexos':
      return { regla: 'Para unir dos oraciones basta un nexo.', buena: A!.texto, mala: par(A, B) };
    case 'repite':
      return { regla: 'Esa oración ya va en el tren: sobra una de las dos.', buena: A!.texto, mala: B.texto };
    default:
      return null;
  }
}

/** El modo de la forma buena de una proposición (la clave con la que está en el par). */
function formaModo(par: ParE34 | undefined, prop: Vagon, texto: string | null): string | undefined {
  if (!par || !prop.clausula || !texto) return undefined;
  return Object.entries(par[prop.clausula]).find(([, x]) => x === texto)?.[0];
}

/** La forma de una proposición que va con un nexo (la de una unión declarada o, si no, la del modo que pide). */
function formaParaNexo(par: ParE34 | undefined, prop: Vagon, nexo: string): string | null {
  if (!par || !prop.clausula) return null;
  const formas = par[prop.clausula];
  const u = par.uniones.find(x => x.nexo === nexo && x.introduce === prop.clausula);
  if (u) return formas[u.forma] ?? null;
  const admite = NEXOS[nexo]?.admite ?? [];
  const m = Object.keys(formas).find(k => admite.includes(k));
  return m ? formas[m] : null;
}

/** Lo que falta en un tren sin errores que no llega a ser frase. */
export function textoFalta(f: Falta | null, v: readonly Vagon[]): string {
  const verbo = v.find(x => x.cat === 'ver');
  switch (f) {
    case 'sujeto': return 'Falta decir quién.';
    case 'verbo': return 'Falta el verbo: qué hace.';
    case 'cd': return verbo ? `«${verbo.texto}» necesita decir qué.` : 'Falta decir qué.';
    case 'atributo': return verbo ? `«${verbo.texto}» necesita un atributo: cómo es.` : 'Falta el atributo.';
    case 'nombre': return 'El último vagón espera un nombre detrás.';
    case 'adverbio': return '«muy» espera algo detrás.';
    case 'nexo': return 'Falta el nexo que une las dos oraciones.';
    case 'oracion': return 'Falta una oración.';
    default: return '';
  }
}

/* ── La frase escrita: mayúscula, comas y punto ── */

/** El texto de la frase que cruza, con la locomotora delante y la puntuación puesta por el código. */
export function fraseEscrita(v: readonly Vagon[], r: Reglas): string {
  if (v.length === 0) return '';
  if (r.tramo === 'e34') return compuestaEscrita(v, r);
  const palabras = [...(r.loc ? [TEXTO_LOC[r.loc]] : []), ...v.map(x => x.texto)];
  return `${cap(palabras.join(' '))}.`;
}

function compuestaEscrita(v: readonly Vagon[], r: Reglas): string {
  const trozos: string[] = [];
  const nexo = v.findIndex(x => x.cat === 'nexo');
  v.forEach((x, k) => {
    let t = x.texto;
    // Subordinada delante: coma detrás de ella
    if (nexo === 0 && k === 1 && v.length > 2) t += ',';
    if (x.cat === 'nexo' && k > 0 && NEXOS[x.texto]?.coma === 'antes' && !trozos[trozos.length - 1].endsWith(',')) trozos[trozos.length - 1] += ',';
    trozos.push(t);
  });
  const frase = cap(trozos.join(' '));
  return r.par?.pregunta ? `¿${frase}?` : `${frase}.`;
}

/* ── Las consignas ── */

export type IdConsigna =
  | 'uno' | 'muchos' | 'lugar' | 'objeto'
  | 'ayer' | 'manana' | 'adjetivo' | 'demostrativo'
  | 'pronombre' | 'sinQuien' | 'adverbio' | 'tilde' | 'futuro'
  | 'ci' | 'cdPersona' | 'atributo' | 'predicativo' | 'cclugar' | 'cctiempo' | 'cccompania'
  | Relacion;

/** Las consignas de cada tramo (los nombres van en castellano para `t()`). */
export const CONSIGNAS: Readonly<Record<Tramo, readonly { id: IdConsigna; nombre: string; ejemplo: string }[]>> = {
  p12: [
    { id: 'uno', nombre: 'Que viaje uno', ejemplo: 'El gato duerme.' },
    { id: 'muchos', nombre: 'Que viajen muchos', ejemplo: 'Los perros comen pan.' },
    { id: 'lugar', nombre: 'Con un lugar', ejemplo: 'El pato nada en el río.' },
    { id: 'objeto', nombre: 'Di qué come, bebe, lee o pinta', ejemplo: 'La rana come fresas.' },
  ],
  p34: [
    { id: 'ayer', nombre: 'Ayer…', ejemplo: 'Ayer los piratas buscaron un tesoro.' },
    { id: 'manana', nombre: 'Mañana…', ejemplo: 'Mañana mi abuela cocinará una tarta.' },
    { id: 'adjetivo', nombre: 'Con un adjetivo', ejemplo: 'El dragón verde vuela sobre el castillo.' },
    { id: 'demostrativo', nombre: 'Con este, ese o aquel', ejemplo: 'Esas jirafas comen hojas.' },
  ],
  p56: [
    { id: 'pronombre', nombre: 'Con un pronombre', ejemplo: 'Nosotros cantamos en el coro.' },
    { id: 'sinQuien', nombre: 'Sin decir quién', ejemplo: 'Escribes cartas a tu abuelo.' },
    { id: 'adverbio', nombre: 'Con un adverbio', ejemplo: 'Vosotros corréis demasiado.' },
    { id: 'tilde', nombre: '¿«tu» o «tú»? ¿«el» o «él»?', ejemplo: 'Tu perro duerme. Él canta.' },
    { id: 'futuro', nombre: 'Mañana, en cualquier persona', ejemplo: 'Mañana visitaremos el museo.' },
  ],
  e12: [
    { id: 'ci', nombre: 'Con un complemento indirecto', ejemplo: 'Mi hermana regaló un libro a su amiga.' },
    { id: 'cdPersona', nombre: 'Con un complemento directo de persona', ejemplo: 'La directora felicitó a los ganadores.' },
    { id: 'atributo', nombre: 'Con un atributo', ejemplo: 'Este pastel parece delicioso.' },
    { id: 'predicativo', nombre: 'Con un complemento predicativo', ejemplo: 'Los alumnos llegaron cansados.' },
    { id: 'cclugar', nombre: 'Con un complemento de lugar', ejemplo: 'Mi abuelo lee el periódico en el parque.' },
  ],
  e34: [
    { id: 'condicional', nombre: 'Unidas por una condición', ejemplo: 'Te lo prestaré si me lo devuelves mañana.' },
    { id: 'final', nombre: 'Unidas por una finalidad', ejemplo: 'Te explico el ejercicio para que lo entiendas.' },
    { id: 'temporal', nombre: 'Unidas por el momento', ejemplo: 'Te llamaré cuando llegue a casa.' },
    { id: 'causal', nombre: 'Unidas por una causa', ejemplo: 'Nos quedamos en casa porque llovía mucho.' },
    { id: 'consecutiva', nombre: 'Unidas por una consecuencia', ejemplo: 'Estudió toda la semana, así que aprobó el examen.' },
    { id: 'adversativa', nombre: 'Unidas por una oposición', ejemplo: 'Llovía mucho, pero salimos a jugar.' },
    { id: 'copulativa', nombre: 'Una y otra', ejemplo: 'Sonó el timbre y salimos al patio.' },
    { id: 'disyuntiva', nombre: 'Una u otra', ejemplo: '¿Vienes al cine o te quedas en casa?' },
  ],
};

/** Si un tren correcto cumple la consigna de la ronda. */
export function cumpleConsigna(c: IdConsigna, v: readonly Vagon[], a: Analisis, r: Reglas): boolean {
  if (a.estado !== 'ok' && a.estado !== 'duda') return false;
  const suj = a.sujeto !== null ? v[a.sujeto] : null;
  const fn = a.funciones;
  switch (c) {
    case 'uno': return !!suj && suj.n === 's';
    case 'muchos': return !!suj && suj.n === 'p';
    case 'lugar': return v.some(x => x.cat === 'sp' && x.funcion === 'lugar');
    case 'objeto': {
      const V = v.find(x => x.cat === 'ver');
      return !!V?.cdP && v.some((x, k) => x.cat === 'nom' && !x.ser && k > v.indexOf(V));
    }
    case 'ayer': return r.loc === 'ayer' && v.some(x => x.cat === 'ver' && x.tiempo === 'pret');
    case 'manana': return r.loc === 'manana' && v.some(x => x.cat === 'ver' && x.tiempo === 'fut');
    case 'adjetivo': return v.some(x => x.cat === 'adj');
    case 'demostrativo': return v.some(x => x.cat === 'det' && x.tipoDet === 'dem');
    case 'pronombre': return !!suj && suj.cat === 'pro';
    case 'sinQuien': return a.sujeto === null && a.omitido !== null;
    case 'adverbio': return v.some(x => x.cat === 'adv' && x.texto !== 'muy');
    case 'tilde': return v.some(x => ['tu', 'tú', 'el', 'él', 'tus'].includes(x.texto));
    case 'futuro': return r.loc === 'manana' && v.some(x => x.cat === 'ver' && x.tiempo === 'fut');
    case 'ci': return fn.includes('ci');
    case 'cdPersona': return v.some((x, k) => x.cat === 'a' && fn[k] === 'cd');
    case 'atributo': return fn.includes('atr');
    case 'predicativo': return fn.includes('pvo');
    case 'cclugar': return fn.includes('cc-lugar');
    case 'cctiempo': return fn.includes('cc-tiempo');
    case 'cccompania': return fn.includes('cc-compania');
    // La oposición vale con «pero» y con «aunque» (concesiva): las dos dicen algo que va en contra
    case 'adversativa': return a.relacion === 'adversativa' || a.relacion === 'concesiva';
    default: return a.relacion === c;
  }
}

/**
 * La nota de una consigna que no se ha cumplido con una frase correcta («Con "felicitó", "a los ganadores" es
 * complemento directo, no indirecto»), o `null`.
 */
export function notaConsigna(c: IdConsigna, v: readonly Vagon[], a: Analisis, r: Reglas): string | null {
  if (cumpleConsigna(c, v, a, r) || (a.estado !== 'ok' && a.estado !== 'duda')) return null;
  const fn = a.funciones;
  if (c === 'ci') {
    const k = v.findIndex((x, j) => x.cat === 'a' && fn[j] === 'cd');
    const V = v.find(x => x.cat === 'ver');
    if (k >= 0 && V) return `Con «${V.texto}», «${v[k].texto}» es complemento directo, no indirecto.`;
  }
  if (c === 'muchos') return 'La consigna pedía que viajen muchos: el sujeto en plural.';
  if (c === 'uno') return 'La consigna pedía que viaje uno: el sujeto en singular.';
  if (c === 'sinQuien') return 'La consigna pedía no decir quién: sin sujeto.';
  if (c === 'pronombre') return 'La consigna pedía un pronombre de sujeto: yo, tú, él…';
  return 'La frase está bien, pero no cumple la consigna.';
}

/** El nombre de la relación, para rotular la compuesta. */
export const NOMBRE_RELACION: Readonly<Record<Relacion, string>> = {
  condicional: 'condicional', final: 'final', concesiva: 'concesiva', causal: 'causal', consecutiva: 'consecutiva (ilativa)',
  temporal: 'temporal', adversativa: 'adversativa', copulativa: 'copulativa', disyuntiva: 'disyuntiva',
};

/** Cómo se rotula cada función de ESO (los nombres del «Glosario de términos gramaticales»). */
export const NOMBRE_FUNCION: Readonly<Partial<Record<Funcion, string>>> = {
  suj: 'Sujeto', v: 'Verbo', cd: 'C. directo', ci: 'C. indirecto', atr: 'Atributo', pvo: 'C. predicativo',
  'cc-lugar': 'CC de lugar', 'cc-tiempo': 'CC de tiempo', 'cc-compania': 'CC de compañía', 'cc-modo': 'CC de modo',
  'cc-instrumento': 'CC de instrumento', 'cc-causa': 'CC de causa', 'cc-finalidad': 'CC de finalidad',
};
