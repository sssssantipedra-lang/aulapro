/**
 * Las manos de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4, cambio 3): **la mano siempre se
 * puede resolver**. Para cada equipo, el código fabrica primero una frase válida que cumple la consigna (la semilla),
 * añade uno o dos vagones compatibles (sitio para la creatividad) y dos o tres trampas, que son las confusiones reales:
 * el determinante de otro género o número, el verbo en otro número, otra persona u otro tiempo, el adjetivo que no
 * concuerda, «tu» por «tú», el complemento de persona sin «a», el modo equivocado tras un nexo.
 *
 * - **Ninguna trampa puede formar una frase correcta**: antes de dar la mano, `fraseConTrampa` prueba todos los trenes
 *   posibles con sus vagones (hasta la longitud máxima, cortando en cuanto hay un error, que ya no se va) y, si alguno
 *   con una trampa sale bien o a «¿Pasa?», la mano se rehace con otras palabras.
 * - **Que nadie copie**: los dos equipos reciben la misma forma (`Molde`: las mismas categorías, las mismas clases de
 *   trampa, la misma longitud; `firma`) con palabras distintas.
 * - En 1.º y 2.º, 3.º y 4.º y 5.º y 6.º las frases salen de reglas con el banco de palabras
 *   (`bancos/castellano/tren-primaria.ts`); en ESO, de oraciones y pares de proposiciones escritos a mano
 *   (`tren-e12.ts`, `tren-e34.ts`), con las trampas fabricadas por el código.
 * Puro y con semilla: el azar llega de quien llama.
 */
import { barajar, unoDe, type Azar } from './azar';
import { CAMBIOS, IRREGULARES, conjugar, personaDe, PERSONAS, type Persona, type Tiempo } from './conjugar';
import type { Tramo } from './tramos';
import {
  adjConcuerda, analizar, cumpleConsigna, detEn, formaAdj, NEXOS, CONSIGNAS,
  type IdConsigna, type Locomotora, type Reglas, type Vagon,
} from './trenFrase';
import {
  ADJETIVOS_TREN, ADVERBIOS_TREN, DETERMINANTES_TREN, NOMBRES_TREN, PRONOMBRES_TREN, SINTAGMAS_TREN, VERBOS_TREN, MUY,
} from './bancos/castellano/tren-primaria';
import { ORACIONES_E12, VALENCIAS_E12, ADJETIVOS_E12 } from './bancos/castellano/tren-e12';
import { PARES_E34 } from './bancos/castellano/tren-e34';
import type { AdjetivoTren, AdverbioTren, DeterminanteTren, Genero, NombreTren, Numero, OracionE12, ParE34, SintagmaE12, VerboTren } from './bancos/castellano/tren-tipos';

/** La longitud máxima del tren en cada tramo (vagones, sintagmas o piezas). */
export const LARGO_MAX: Readonly<Record<Tramo, number>> = { p12: 5, p34: 7, p56: 8, e12: 6, e34: 3 };

export interface Mano {
  /** Los vagones en el orden de la mano (barajados). */
  vagones: Vagon[];
  /** La frase buena (uids en su orden). */
  semilla: number[];
  reglas: Reglas;
  consigna: IdConsigna;
  firma: string;
  max: number;
  /** Lo que identifica la frase (para no repetirla y para la revancha). */
  id: string;
}

export type TipoTrampa =
  | 'detGenero' | 'detNumero' | 'nomNumero' | 'verNumero' | 'verTiempo' | 'verPersona' | 'adjConcord' | 'tilde'
  | 'atrConcord' | 'cdSinA' | 'ciSinA' | 'modo';

export interface Molde {
  tramo: Tramo;
  consigna: IdConsigna;
  /** Las clases de trampa (las mismas para los dos equipos). */
  trampas: TipoTrampa[];
  extras: number;
  /** Lo propio del tramo: número del sujeto, si lleva objeto, lugar, adjetivos… */
  forma: Record<string, string | number | boolean | null>;
  firma: string;
}

/* ── La búsqueda: ¿alguna trampa forma una frase? ── */

/**
 * Un tren con alguna trampa que el puente aceptaría (bien o a «¿Pasa?»), o `null` si no hay ninguno. Prueba todos los
 * órdenes de todos los subconjuntos hasta `max` vagones y corta en cuanto el principio tiene un error. Si la búsqueda
 * pasa de `limite` pasos, responde como si hubiera uno (la mano se rehace: mejor de más que de menos).
 */
export function fraseConTrampa(vs: readonly Vagon[], r: Reglas, max: number, limite = 400_000): number[] | null {
  if (!vs.some(x => x.trampa) || SIN_BUSQUEDA.activa) return null;
  const usados = vs.map(() => false);
  const seq: Vagon[] = [];
  let pasos = 0;
  const rec = (): number[] | null => {
    if (++pasos > limite) return seq.map(x => x.uid);
    if (seq.length > 0) {
      const a = analizar(seq, r);
      if (a.estado === 'error') return null;
      if ((a.estado === 'ok' || a.estado === 'duda') && seq.some(x => x.trampa)) return seq.map(x => x.uid);
    }
    if (seq.length >= max) return null;
    for (let i = 0; i < vs.length; i++) {
      if (usados[i]) continue;
      usados[i] = true;
      seq.push(vs[i]);
      const res = rec();
      seq.pop();
      usados[i] = false;
      if (res) return res;
    }
    return null;
  };
  return rec();
}

/** Solo para las pruebas de miles de semillas (`OpcionesRonda.sinBusqueda`). */
const SIN_BUSQUEDA = { activa: false };

/* ── Los vagones desde el banco ── */

let siguienteUid = 1;
const uid = () => siguienteUid++;

const vNombre = (x: NombreTren & { comun?: boolean }, n: Numero): Vagon => ({
  uid: uid(), cat: 'nom', texto: n === 'p' ? x.pl : x.sg, g: x.g, n, ser: x.ser, usos: x.usos, masa: x.masa, dibujo: x.dibujo, sg: x.sg, pl: x.pl, lema: x.id,
  ...(x.comun ? { comun: true } : {}), ...(x.adjs ? { adjs: x.adjs } : {}),
});
const vDet = (d: DeterminanteTren): Vagon => ({ uid: uid(), cat: 'det', texto: d.texto, g: d.g, n: d.n, tipoDet: d.tipo });
const vAdj = (a: AdjetivoTren, g: Genero | null, n: Numero): Vagon => {
  const f = { ms: a.ms, fs: a.fs, mp: a.mp, fp: a.fp };
  return { uid: uid(), cat: 'adj', texto: formaAdj(f, g ?? 'm', n), formas: f, lema: a.id, g, n, para: a.para, ...(COLORES.has(a.id) ? { color: true } : {}) };
};
const vVerbo = (x: VerboTren, t: Tiempo, p: Persona): Vagon => ({
  uid: uid(), cat: 'ver', texto: conjugar(x.lema, t, p), lema: x.lema, tiempo: t, pers: Number(p[0]) as 1 | 2 | 3, n: p[1] === 'p' ? 'p' : 's',
  cdP: x.cd, cdOblig: !!x.cdOblig, anim: x.anim,
});

const detDe = (texto: string): DeterminanteTren => DETERMINANTES_TREN.find(d => d.texto === texto)!;

/** Las formas de un verbo con el mismo texto (cantamos: presente y pasado). */
function lecturas(lema: string, texto: string): { t: Tiempo; p: Persona }[] {
  const out: { t: Tiempo; p: Persona }[] = [];
  for (const t of ['pres', 'pret', 'fut', 'impf'] as const) for (const p of PERSONAS) if (conjugar(lema, t, p) === texto) out.push({ t, p });
  return out;
}

/**
 * Una forma de verbo que sirve de trampa: su texto no puede leerse como otra forma que fuera correcta en la ronda (con
 * «Mañana», «visitamos» es pasado y también presente, y el presente vale: no sirve).
 */
function trampaVerbalSegura(lema: string, texto: string, persona: Persona, loc: Locomotora | null, conSujeto: boolean): boolean {
  return lecturas(lema, texto).every(({ t, p }) => {
    const tiempoVale = loc === 'ayer' ? t === 'pret' || t === 'impf' || t === 'pres' : loc === 'manana' ? t === 'fut' || t === 'pres' : true;
    const personaVale = !conSujeto || p === persona;
    return !(tiempoVale && personaVale);
  });
}

/**
 * Los adverbios que encajan en una frase: los de modo, con sus verbos; los de lugar, sin otro lugar ni complemento
 * directo; los de cantidad, «siempre» y «también», sin complemento directo; los de tiempo, sin la locomotora.
 */
function advsPara(lema: string | undefined, obj: boolean, sp: boolean, loc: boolean, soloGradables: boolean): AdverbioTren[] {
  return ADVERBIOS_TREN.filter(a => {
    if (soloGradables && !a.gradable) return false;
    if (a.con && (!lema || !a.con.includes(lema))) return false;
    if (a.clase === 'lugar' && (sp || obj)) return false;
    if ((a.clase === 'cantidad' || a.texto === 'siempre' || a.texto === 'también') && obj) return false;
    if (a.clase === 'tiempo' && loc) return false;
    return true;
  });
}

/** Los adjetivos de color: no van con las personas («los niños grises»). */
const COLORES = new Set(['verde', 'azul', 'amarillo', 'rojo', 'blanco', 'negro', 'marrón', 'gris'].map(x => `adj-${x}`));
/** Los adjetivos que encajan con un ser (sin colores si es una persona). */
const adjsDeSer = (t: Tramo, n: NombreTren | undefined) =>
  de(ADJETIVOS_TREN, t).filter(a => a.para.includes('ser') && !(n?.persona && COLORES.has(a.id)));
const nombrePorId = (id: string | undefined) => NOMBRES_TREN.find(x => x.id === id);
/** Los adjetivos que encajan con una cosa: los de su clase (cosa, comida o bebida) y, si la tiene, los de su lista. */
const adjsDeCosa = (t: Tramo, c: { usos?: readonly string[]; adjs?: readonly string[] }) => {
  const clase = c.usos?.includes('bebida') ? 'bebida' : c.usos?.includes('comida') ? 'comida' : 'cosa';
  return de(ADJETIVOS_TREN, t).filter(a => a.para.includes(clase) && (!c.adjs || c.adjs.includes(a.id)));
};

/* ── Primaria: los moldes ── */

const de = <T extends { tramos: readonly Tramo[] }>(xs: readonly T[], t: Tramo) => xs.filter(x => x.tramos.includes(t));
const otroN = (n: Numero): Numero => (n === 's' ? 'p' : 's');
const otroG = (g: Genero): Genero => (g === 'm' ? 'f' : 'm');

/**
 * Las clases de trampa del molde. Nunca a la vez el determinante, el nombre y el verbo en el otro número: juntas
 * formarían la frase en el otro número («el perro come» con «los perros comen»).
 */
function elegirTrampas(azar: Azar, posibles: TipoTrampa[], obligadas: TipoTrampa[], cuantas: number): TipoTrampa[] {
  const resto = barajar(azar, posibles.filter(x => !obligadas.includes(x)));
  const out = [...obligadas, ...resto].slice(0, Math.max(obligadas.length, cuantas));
  if (['detNumero', 'nomNumero', 'verNumero'].every(x => out.includes(x as TipoTrampa))) return out.filter(x => x !== 'nomNumero');
  return out;
}

export function moldePrimaria(tramo: Tramo, consigna: IdConsigna, azar: Azar): Molde {
  const forma: Molde['forma'] = {};
  let trampas: TipoTrampa[];
  let extras = azar() < 0.5 ? 1 : 2;
  const cuantas = azar() < 0.5 ? 2 : 3;
  if (tramo === 'p12') {
    forma.n = consigna === 'uno' ? 's' : consigna === 'muchos' ? 'p' : azar() < 0.5 ? 's' : 'p';
    forma.lug = consigna === 'lugar' || (consigna !== 'objeto' && azar() < 0.45);
    forma.obj = consigna === 'objeto' || (!forma.lug && azar() < 0.35);
    if (forma.obj && forma.lug) extras = 1;
    trampas = elegirTrampas(azar, ['detGenero', 'detNumero', 'nomNumero', 'verNumero'], [], cuantas);
  } else if (tramo === 'p34') {
    forma.loc = consigna === 'ayer' ? 'ayer' : consigna === 'manana' ? 'manana' : azar() < 0.3 ? 'hoy' : null;
    forma.n = azar() < 0.55 ? 'p' : 's';
    forma.det = consigna === 'demostrativo' ? 'dem' : unoDe(azar, ['art', 'art', 'pos', 'dem', 'ind']);
    forma.obj = azar() < 0.6;
    forma.adjSuj = consigna === 'adjetivo' ? azar() < 0.6 : azar() < 0.25;
    forma.adjObj = !!forma.obj && (consigna === 'adjetivo' && !forma.adjSuj ? true : azar() < 0.25);
    forma.lug = !forma.obj || azar() < 0.3;
    const obligadas: TipoTrampa[] = [];
    if (forma.loc === 'ayer' || forma.loc === 'manana') obligadas.push('verTiempo');
    if (consigna === 'adjetivo') obligadas.push('adjConcord');
    if (consigna === 'demostrativo') obligadas.push('detGenero');
    const posibles: TipoTrampa[] = ['verNumero', 'detGenero', 'detNumero', 'nomNumero'];
    if (forma.adjSuj || forma.adjObj) posibles.push('adjConcord');
    trampas = elegirTrampas(azar, posibles, obligadas, cuantas);
  } else {
    // 5.º y 6.º
    forma.suj = consigna === 'pronombre' ? 'pro' : consigna === 'sinQuien' ? 'omitido' : consigna === 'tilde' ? (azar() < 0.5 ? 'pro' : 'sn') : unoDe(azar, ['pro', 'pro', 'sn']);
    forma.persona = forma.suj === 'sn' ? (azar() < 0.5 ? '3s' : '3p') : consigna === 'tilde' ? (azar() < 0.5 ? '2s' : '3s') : unoDe(azar, PERSONAS);
    if (consigna === 'tilde' && forma.suj === 'sn') forma.persona = '3s';
    forma.loc = consigna === 'futuro' ? 'manana' : azar() < 0.2 ? 'ayer' : null;
    forma.adv = consigna === 'adverbio' ? (azar() < 0.4 ? 'muy' : 'uno') : azar() < 0.3 ? 'uno' : 'no';
    forma.obj = consigna === 'sinQuien' || azar() < 0.45;
    forma.sp = azar() < 0.75;
    const obligadas: TipoTrampa[] = [];
    if (consigna === 'tilde') obligadas.push('tilde');
    if (consigna === 'pronombre' || consigna === 'adverbio') obligadas.push('verPersona');
    if (consigna === 'futuro') obligadas.push('verTiempo');
    const posibles: TipoTrampa[] = consigna === 'sinQuien' ? ['detGenero', 'detNumero', 'nomNumero', 'adjConcord'] : ['verPersona', 'detGenero', 'detNumero'];
    if (consigna === 'sinQuien') forma.adjObj = azar() < 0.5;
    trampas = elegirTrampas(azar, posibles, obligadas, cuantas);
    // Con un pronombre de sujeto, las trampas del determinante van en el complemento directo: tiene que haberlo
    if (forma.suj !== 'sn' && trampas.some(x => x === 'detGenero' || x === 'detNumero')) forma.obj = true;
  }
  // Lo que cada trampa necesita: el nombre en plural (la trampa es su singular) y el adjetivo que no concuerde
  if (trampas.includes('nomNumero')) {
    const enObjeto = tramo === 'p56' && forma.suj !== 'sn';
    if (enObjeto) { forma.obj = true; forma.objN = 'p'; }
    else if (consigna === 'uno') trampas = trampas.filter(x => x !== 'nomNumero');
    else if (tramo === 'p56') forma.persona = '3p';
    else forma.n = 'p';
  }
  if (trampas.includes('adjConcord') && tramo === 'p56') { forma.obj = true; forma.adjObj = true; }
  const firma = `${tramo}|${consigna}|${Object.entries(forma).map(([k, x]) => `${k}=${x}`).join(',')}|${trampas.join('+')}|${extras}`;
  return { tramo, consigna, trampas, extras, forma, firma };
}

/* ── Primaria: la semilla y las trampas ── */

interface Pieza { v: Vagon; papel: string }

function hayUso(v: VerboTren, t: Tramo, obj: boolean): boolean {
  if (!obj) return !v.cdOblig;
  return !!v.cd && de(NOMBRES_TREN, t).some(x => !x.ser && x.usos.includes(v.cd!));
}

/** Una semilla de Primaria con el molde y palabras al azar (sin las de `evitar`). */
function semillaPrimaria(m: Molde, azar: Azar, evitar: ReadonlySet<string>, prefer: ReadonlySet<string>): { piezas: Pieza[]; loc: Locomotora | null; sinSujeto: boolean; nombre: NombreTren | null; verbo: VerboTren } | null {
  const t = m.tramo, f = m.forma;
  const obj = !!f.obj;
  const verbos = de(VERBOS_TREN, t).filter(v => hayUso(v, t, obj) && !evitar.has(`v:${v.lema}`));
  if (verbos.length === 0) return null;
  const preferidos = verbos.filter(v => prefer.has(`v:${v.lema}`));
  const verbo = unoDe(azar, preferidos.length > 0 && azar() < 0.7 ? preferidos : verbos);
  const loc = (f.loc as Locomotora | null) ?? null;
  const tiempo: Tiempo = loc === 'ayer' ? 'pret' : loc === 'manana' ? 'fut' : 'pres';
  const piezas: Pieza[] = [];
  let nombre: NombreTren | null = null;
  let persona: Persona;
  let sinSujeto = false;

  // El sujeto
  if (t === 'p56' && f.suj === 'omitido') {
    persona = f.persona as Persona;
    sinSujeto = true;
  } else if (t === 'p56' && f.suj === 'pro') {
    persona = f.persona as Persona;
    const cands = PRONOMBRES_TREN.filter(p => personaDe(p.pers, p.n === 'p') === persona);
    const pr = unoDe(azar, cands);
    piezas.push({ v: { uid: uid(), cat: 'pro', texto: pr.texto, pers: pr.pers, n: pr.n, g: pr.g }, papel: 'suj' });
  } else {
    const n: Numero = t === 'p56' ? (f.persona === '3p' ? 'p' : 's') : (f.n as Numero);
    persona = personaDe(3, n === 'p');
    const conGenero = m.trampas.includes('detGenero') || m.trampas.includes('tilde');
    let tipoDet = t === 'p12' ? 'art' : t === 'p34' ? (f.det as string) : unoDe(azar, ['art', 'pos', 'dem']);
    if (t === 'p56' && m.consigna === 'tilde') tipoDet = azar() < 0.5 ? 'tu' : 'el';
    const seres = de(NOMBRES_TREN, t).filter(x => x.ser && (t === 'p12' ? !!x.dibujo : true) && !evitar.has(`n:${x.id}`)
      && !(conGenero && (x as { comun?: boolean }).comun) && (tipoDet !== 'el' || x.g === 'm'));
    const pref = seres.filter(x => prefer.has(`n:${x.id}`));
    nombre = unoDe(azar, pref.length > 0 && azar() < 0.7 ? pref : seres);
    const dets = tipoDet === 'tu' ? [detDe(n === 'p' ? 'tus' : 'tu')]
      : tipoDet === 'el' ? [detDe(nombre.g === 'm' ? (n === 'p' ? 'los' : 'el') : (n === 'p' ? 'las' : 'la'))]
      : DETERMINANTES_TREN.filter(d => d.tipo === tipoDet && d.n === n && (d.g === null || d.g === nombre!.g) && d.tramos.includes(t));
    if (tipoDet === 'el' && n === 'p') return null;
    const d = unoDe(azar, dets);
    piezas.push({ v: vDet(d), papel: 'det' });
    piezas.push({ v: vNombre(nombre, n), papel: 'nom' });
    if (f.adjSuj) piezas.push({ v: vAdj(unoDe(azar, adjsDeSer(t, nombre)), nombre.g, n), papel: 'adjSuj' });
  }
  if (t === 'p56' && f.suj === 'pro' && m.consigna === 'tilde' && !['2s', '3s'].includes(persona)) return null;
  if (t === 'p56' && m.consigna === 'tilde' && f.suj === 'pro') {
    // El pronombre de la consigna de la tilde: «tú» o «él»
    const quiere = persona === '2s' ? 'tú' : 'él';
    piezas[0] = { v: { uid: uid(), cat: 'pro', texto: quiere, pers: persona === '2s' ? 2 : 3, n: 's', g: persona === '2s' ? null : 'm' }, papel: 'suj' };
  }

  // Adverbio delante del verbo, a veces («Nosotros siempre…»): no; el adverbio va detrás, que es lo corriente
  piezas.push({ v: vVerbo(verbo, tiempo, persona), papel: 'ver' });

  // El complemento directo
  if (obj && verbo.cd) {
    const cosas = de(NOMBRES_TREN, t).filter(x => !x.ser && x.usos.includes(verbo.cd!) && (t !== 'p12' || !!x.dibujo || x.masa) && (f.objN !== 'p' || !x.masa));
    if (cosas.length === 0) return null;
    const c = unoDe(azar, cosas);
    if (t === 'p12') {
      // En 1.º y 2.º, el objeto va sin determinante: de masa en singular («come pan») o en plural («comen fresas»)
      piezas.push({ v: vNombre(c, c.masa ? 's' : 'p'), papel: 'obj' });
    } else {
      const nO: Numero = c.masa ? 's' : f.objN === 'p' ? 'p' : azar() < 0.5 ? 's' : 'p';
      const tipos = c.masa ? ['art'] : t === 'p56' && m.consigna === 'sinQuien' ? ['art', 'ind', 'pos', 'dem'] : ['art', 'ind', 'art'];
      const tipoO = unoDe(azar, tipos);
      const dO = DETERMINANTES_TREN.filter(d => d.tipo === tipoO && d.n === nO && (d.g === null || d.g === c.g) && d.tramos.includes(t));
      piezas.push({ v: vDet(unoDe(azar, dO)), papel: 'detObj' });
      piezas.push({ v: vNombre(c, nO), papel: 'obj' });
      if (f.adjObj) {
        const adjs = adjsDeCosa(t, c);
        if (adjs.length === 0) return null;
        piezas.push({ v: vAdj(unoDe(azar, adjs), c.g, nO), papel: 'adjObj' });
      }
    }
  } else if (obj) return null;

  // Adverbio
  if (t === 'p56' && f.adv !== 'no') {
    // «Mucho», «poco», «demasiado» y «bastante», solo sin complemento directo («corréis demasiado»)
    const advs = advsPara(verbo.lema, !!obj, !!(f.lug || f.sp), !!loc, f.adv === 'muy');
    if (advs.length === 0) return null;
    if (f.adv === 'muy') piezas.push({ v: { uid: uid(), cat: 'adv', texto: MUY, gradable: false }, papel: 'muy' });
    const a = unoDe(azar, advs);
    piezas.push({ v: { uid: uid(), cat: 'adv', texto: a.texto, gradable: a.gradable }, papel: 'adv' });
  }

  // El lugar (o, en 5.º y 6.º, otro complemento)
  if (f.lug || (t === 'p56' && f.sp)) {
    const objeto = piezas.find(x => x.papel === 'obj')?.v;
    const sps = de(SINTAGMAS_TREN, t).filter(s => {
      if (s.solo && !s.solo.includes(verbo.lema)) return false;
      // Ni «unos castillos en el castillo» ni «Mañana… por la tarde»
      if (objeto && (s.texto.includes(objeto.sg!) || s.texto.includes(objeto.pl!))) return false;
      if (loc && s.funcion === 'tiempo') return false;
      if (t !== 'p56') return s.funcion === 'lugar';
      if (s.funcion === 'direccion') return !!(verbo as { mov?: boolean }).mov;
      if (s.funcion === 'destinatario') return !!(verbo as { destinatario?: boolean }).destinatario;
      return true;
    });
    const s = unoDe(azar, sps);
    piezas.push({ v: { uid: uid(), cat: 'sp', texto: s.texto, funcion: s.funcion, dibujo: s.dibujo, fondo: s.fondo }, papel: 'sp' });
  }
  return { piezas, loc, sinSujeto, nombre, verbo };
}

/** Los rasgos (género y número) de los nombres y pronombres de la mano: una trampa no puede concordar con ninguno. */
// Un nombre común en cuanto al género («el astronauta», «la astronauta») concuerda con los dos: su género es nulo
const rasgosDe = (mano: readonly Vagon[]) => mano.filter(x => x.cat === 'nom' || x.cat === 'pro')
  .map(x => ({ g: x.comun ? null : x.g ?? null, n: x.n ?? 's', pers: x.pers ?? 3, cat: x.cat }));

/**
 * La trampa de una clase para una semilla, o `null` si no se puede. Se elige la forma que no concuerda con nada de la
 * mano (si el determinante trampa casara con el nombre del complemento, formaría otra frase buena): `fraseConTrampa`
 * lo comprueba después de todas formas.
 */
function trampaPrimaria(tipo: TipoTrampa, piezas: readonly Pieza[], mano: readonly Vagon[], loc: Locomotora | null, sinSujeto: boolean, azar: Azar): Vagon | null {
  const p = (papel: string) => piezas.find(x => x.papel === papel)?.v;
  // Las del sintagma del sujeto o, si no lo hay (un pronombre, sin decir quién), las del complemento directo
  const conObjeto = sinSujeto || !p('det');
  const det = conObjeto ? p('detObj') : p('det'), nom = conObjeto ? p('obj') : p('nom');
  const verbo = p('ver')!;
  const persona = personaDe(verbo.pers ?? 3, verbo.n === 'p');
  const rasgos = rasgosDe(mano);
  const dets = mano.filter(x => x.cat === 'det');
  const tr = (v: Vagon | null, de: Vagon | undefined): Vagon | null => (v ? { ...v, uid: uid(), trampa: true, dorado: false, de: de?.uid } : null);
  const casaDet = (texto: string) => {
    const d = detDe(texto);
    return rasgos.some(r => r.cat === 'nom' && (d.g === null || r.g === null || d.g === r.g) && d.n === r.n);
  };
  switch (tipo) {
    case 'detGenero':
    case 'detNumero': {
      if (!det) return null;
      const g = det.g ?? null, n = det.n ?? 's';
      const cands = tipo === 'detGenero'
        ? (g ? [detEn(det.texto, otroG(g), n), detEn(det.texto, otroG(g), otroN(n))] : [])
        : [detEn(det.texto, g, otroN(n)), ...(g ? [detEn(det.texto, otroG(g), otroN(n))] : [])];
      const otro = cands.find(x => x !== det.texto && !casaDet(x));
      return otro ? tr(vDet(detDe(otro)), det) : null;
    }
    case 'nomNumero': {
      // Solo del plural al singular: un plural sin determinante puede ser una frase buena («En la nieve juegan pájaros»,
      // «Comen fresas»); un singular que se cuenta, nunca
      if (!nom || !nom.sg || det === undefined || nom.n !== 'p' || nom.masa) return null;
      const n = otroN(nom.n ?? 's');
      if (dets.some(d => (d.g === null || d.g === nom.g) && d.n === n)) return null;
      return tr({ ...nom, texto: n === 'p' ? nom.pl! : nom.sg, n }, nom);
    }
    case 'verNumero':
    case 'verPersona': {
      if (sinSujeto) return null;
      const otras = tipo === 'verNumero'
        ? [personaDe(verbo.pers ?? 3, verbo.n !== 'p')]
        : barajar(azar, PERSONAS.filter(x => x !== persona)).sort((a, b) => (a[1] === persona[1] ? -1 : 0) - (b[1] === persona[1] ? -1 : 0));
      // Ninguna persona que pueda tener un sujeto de la mano (otro nombre, otro pronombre)
      const ocupadas = new Set(rasgos.map(r => personaDe(r.pers, r.n === 'p')));
      for (const q of otras) {
        if (ocupadas.has(q)) continue;
        const texto = conjugar(verbo.lema!, verbo.tiempo!, q);
        if (texto === verbo.texto || !trampaVerbalSegura(verbo.lema!, texto, persona, loc, true)) continue;
        return tr({ ...verbo, texto, pers: Number(q[0]) as 1 | 2 | 3, n: q[1] === 'p' ? 'p' : 's' }, verbo);
      }
      return null;
    }
    case 'verTiempo': {
      const quiere: Tiempo | null = loc === 'ayer' ? 'fut' : loc === 'manana' ? 'pret' : null;
      if (!quiere) return null;
      const texto = conjugar(verbo.lema!, quiere, persona);
      if (!trampaVerbalSegura(verbo.lema!, texto, persona, loc, !sinSujeto)) return null;
      return tr({ ...verbo, texto, tiempo: quiere }, verbo);
    }
    case 'adjConcord': {
      const a = p('adjSuj') ?? p('adjObj');
      if (!a?.formas) return null;
      const g = a.g ?? 'm', n = a.n ?? 's';
      // Primero el otro género (si cambia la forma) y, si no, el otro número; nunca una forma que concuerde con algo
      // Sin sujeto («Lanzáis…»), el número del verbo: la trampa, en el otro
      const vn = verbo.n ?? 's';
      const cands = [formaAdj(a.formas, otroG(g), n), formaAdj(a.formas, g, otroN(n)), formaAdj(a.formas, otroG(g), otroN(n))]
        .filter(x => x !== a.texto && !rasgos.some(r => adjConcuerda({ ...a, texto: x }, r.g, r.n)))
        .filter(x => !sinSujeto || !adjConcuerda({ ...a, texto: x }, null, vn));
      if (cands.length === 0) return null;
      return tr({ ...a, texto: cands[0] }, a);
    }
    case 'tilde': {
      const suj = piezas[0]?.v;
      if (!suj) return null;
      if (suj.cat === 'pro' && suj.texto === 'tú') return tr(vDet(detDe('tu')), suj);
      if (suj.cat === 'pro' && suj.texto === 'él') return tr(vDet(detDe('el')), suj);
      if (suj.cat === 'det' && suj.texto === 'tu') return tr({ uid: 0, cat: 'pro', texto: 'tú', pers: 2, n: 's', g: null }, suj);
      if (suj.cat === 'det' && suj.texto === 'el') return tr({ uid: 0, cat: 'pro', texto: 'él', pers: 3, n: 's', g: 'm' }, suj);
      return null;
    }
    default:
      return null;
  }
}

/** Los vagones de más que encajan: un lugar, un adjetivo que concuerda, un adverbio, otro complemento. */
function extrasPrimaria(m: Molde, piezas: readonly Pieza[], azar: Azar, cuantos: number): Vagon[] {
  const t = m.tramo;
  const out: Vagon[] = [];
  const hay = (papel: string) => piezas.some(x => x.papel === papel);
  const nom = piezas.find(x => x.papel === 'nom')?.v;
  const obj = piezas.find(x => x.papel === 'obj')?.v;
  const verbo = piezas.find(x => x.papel === 'ver')!.v;
  const textos = new Set(piezas.map(x => x.v.texto));
  const opciones: (() => Vagon | null)[] = [];
  if (!hay('sp')) {
    opciones.push(() => {
      const s = unoDe(azar, de(SINTAGMAS_TREN, t).filter(x => x.funcion === 'lugar' && (!x.solo || x.solo.includes(verbo.lema!)) && !(obj && (x.texto.includes(obj.sg!) || x.texto.includes(obj.pl!)))));
      return { uid: uid(), cat: 'sp', texto: s.texto, funcion: s.funcion, dibujo: s.dibujo, fondo: s.fondo };
    });
  }
  if (t !== 'p12' && nom && !hay('adjSuj')) {
    opciones.push(() => vAdj(unoDe(azar, adjsDeSer(t, nombrePorId(nom.lema))), nom.g ?? null, nom.n ?? 's'));
  }
  if (t !== 'p12' && obj && hay('detObj') && !hay('adjObj')) {
    const adjs = adjsDeCosa(t, obj);
    if (adjs.length > 0) opciones.push(() => vAdj(unoDe(azar, adjs), obj.g ?? null, obj.n ?? 's'));
  }
  if (t === 'p12' && !obj && verbo.cdP) {
    const cosas = de(NOMBRES_TREN, t).filter(x => !x.ser && x.usos.includes(verbo.cdP!) && (!!x.dibujo || x.masa));
    if (cosas.length > 0) opciones.push(() => { const c = unoDe(azar, cosas); return vNombre(c, c.masa ? 's' : 'p'); });
  }
  if (t === 'p56' && !hay('adv')) {
    const advs = advsPara(verbo.lema, !!obj, hay('sp'), !!m.forma.loc, false);
    if (advs.length > 0) opciones.push(() => { const a = unoDe(azar, advs); return { uid: uid(), cat: 'adv', texto: a.texto, gradable: a.gradable }; });
  }
  if (t === 'p56' && hay('sp')) {
    opciones.push(() => {
      const s = unoDe(azar, de(SINTAGMAS_TREN, t).filter(x => ((x.funcion === 'tiempo' && !m.forma.loc) || x.funcion === 'compania' || x.funcion === 'modo') && !x.solo));
      return { uid: uid(), cat: 'sp', texto: s.texto, funcion: s.funcion };
    });
  }
  for (const o of barajar(azar, opciones)) {
    if (out.length >= cuantos) break;
    const v = o();
    if (v && !textos.has(v.texto)) { out.push(v); textos.add(v.texto); }
  }
  return out;
}

/** Cuánto se tarda en dar con una mano válida (intentos con otras palabras). */
const INTENTOS = 40;

function manoPrimaria(m: Molde, azar: Azar, evitar: ReadonlySet<string>, prefer: ReadonlySet<string>, dorados: number): Mano | null {
  const max = LARGO_MAX[m.tramo];
  for (let intento = 0; intento < INTENTOS; intento++) {
    // Tras muchos intentos, una trampa menos (nunca menos de una)
    const trampasMolde = intento < INTENTOS - 10 ? m.trampas : m.trampas.slice(0, Math.max(1, m.trampas.length - 1));
    const s = semillaPrimaria(m, azar, evitar, prefer);
    if (!s) continue;
    const reglas: Reglas = { tramo: m.tramo, loc: s.loc, sinSujeto: s.sinSujeto };
    const seed = s.piezas.map(x => x.v);
    if (seed.length > max) continue;
    const a = analizar(seed, reglas);
    if (a.estado !== 'ok' || !cumpleConsigna(m.consigna, seed, a, reglas)) continue;
    const extras = extrasPrimaria(m, s.piezas, azar, m.extras);
    const trampas: Vagon[] = [];
    let mal = false;
    for (const tipo of trampasMolde) {
      const x = trampaPrimaria(tipo, s.piezas, [...seed, ...extras, ...trampas], s.loc, s.sinSujeto, azar);
      if (!x) { mal = true; break; }
      if ([...seed, ...extras, ...trampas].some(y => y.texto === x.texto)) { mal = true; break; }
      trampas.push(x);
    }
    if (mal) continue;
    const todos = [...seed, ...extras, ...trampas];
    if (fraseConTrampa(todos, reglas, max)) continue;
    marcarDorados(seed, dorados);
    const idNombre = s.nombre ? s.nombre.id : seed.find(x => x.cat === 'pro')?.texto ?? 'omitido';
    return {
      vagones: barajar(azar, todos), semilla: seed.map(x => x.uid), reglas, consigna: m.consigna, firma: m.firma, max,
      id: `${m.tramo}|${m.consigna}|${idNombre}|${s.verbo.lema}`,
    };
  }
  return null;
}

/** El vagón dorado: la palabra más difícil de concordar de la semilla (un verbo irregular, un adjetivo, un plural en -es). */
function marcarDorados(seed: Vagon[], cuantos: number): void {
  const nota = (v: Vagon): number => {
    if (v.cat === 'ver' && v.lema && (IRREGULARES[v.lema]?.[v.tiempo ?? 'pres'] || (CAMBIOS[v.lema] && v.tiempo === 'pres'))) return 5;
    if (v.cat === 'ver') return 3;
    if (v.cat === 'adj' || v.cat === 'atr') return 4;
    if (v.cat === 'pro' || v.cat === 'nexo') return 4;
    if (v.cat === 'nom' && v.n === 'p' && /es$/.test(v.texto)) return 4;
    if (v.cat === 'prop' && (v.modo === 'subj' || v.modo === 'subjp')) return 6;
    if (v.cat === 'nom') return 2;
    return 0;
  };
  const orden = [...seed].filter(v => nota(v) > 0).sort((a, b) => nota(b) - nota(a));
  for (const v of orden.slice(0, cuantos)) v.dorado = true;
}

/* ── 1.º y 2.º de ESO ── */

/** El vagón de un sintagma de ESO (con su verbo conjugado y sus rasgos). */
export function vSintagma(s: SintagmaE12): Vagon {
  switch (s.cat) {
    case 'sn': return { uid: uid(), cat: 'sn', texto: s.texto, g: s.g, n: s.n, ser: s.ser, pers: s.pers ?? 3 };
    case 'a': return { uid: uid(), cat: 'a', texto: s.texto, g: s.g, n: s.n, ser: true };
    case 'cc': return { uid: uid(), cat: 'cc', texto: s.texto, funcion: s.funcion };
    case 'atr': {
      const f = ADJETIVOS_E12[s.adj];
      if (!f) throw new Error(`Falta el adjetivo «${s.adj}» en ADJETIVOS_E12`);
      return { uid: uid(), cat: 'atr', texto: formaAdj(f, s.g, s.n), formas: f, g: s.g, n: s.n, lema: s.adj };
    }
    case 'ver': {
      const val = VALENCIAS_E12[s.lema];
      if (!val) throw new Error(`Falta el verbo «${s.lema}» en VALENCIAS_E12`);
      const p = personaDe(s.pers, s.n === 'p');
      return { uid: uid(), cat: 'ver', texto: conjugar(s.lema, s.tiempo, p), lema: s.lema, tiempo: s.tiempo, pers: s.pers, n: s.n, val };
    }
  }
}

const TRAMPAS_E12: Readonly<Record<string, TipoTrampa[]>> = {
  ci: ['verNumero', 'ciSinA'], cdPersona: ['cdSinA', 'verNumero'], atributo: ['atrConcord', 'verNumero'],
  predicativo: ['atrConcord', 'verNumero'], cclugar: ['verNumero'],
};

/**
 * Las trampas de una oración de ESO. El complemento sin «a» nunca va con el verbo en el otro número: juntos podrían
 * formar otra oración correcta («Los alumnos explicaron el problema»).
 */
export function moldeE12(consigna: IdConsigna, azar: Azar): Molde {
  const posibles = TRAMPAS_E12[consigna] ?? ['verNumero'];
  // Siempre dos trampas (con una sola, se veía a la primera): el verbo en otra persona sirve en todas las consignas
  let trampas: TipoTrampa[] = consigna === 'cclugar' ? ['verNumero', 'verPersona'] : barajar(azar, [...posibles, 'verPersona' as TipoTrampa]).slice(0, 2);
  if (trampas.includes('verNumero') && (trampas.includes('ciSinA') || trampas.includes('cdSinA'))) {
    trampas = [...new Set(trampas.map(x => (x === 'verNumero' ? 'verPersona' as TipoTrampa : x)))];
  }
  const extras = azar() < 0.6 ? 1 : 0;
  return { tramo: 'e12', consigna, trampas, extras, forma: {}, firma: `e12|${consigna}|${[...trampas].sort().join('+')}|${extras}` };
}

function trampaE12(tipo: TipoTrampa, seed: readonly Vagon[], azar: Azar): Vagon | null {
  const tr = (v: Vagon, de: Vagon): Vagon => ({ ...v, uid: uid(), trampa: true, dorado: false, de: de.uid });
  switch (tipo) {
    case 'verNumero': {
      const V = seed.find(x => x.cat === 'ver')!;
      const q = personaDe(V.pers ?? 3, V.n !== 'p');
      const texto = conjugar(V.lema!, V.tiempo!, q);
      if (texto === V.texto || !trampaVerbalSegura(V.lema!, texto, personaDe(V.pers ?? 3, V.n === 'p'), null, true)) return null;
      return tr({ ...V, texto, n: q[1] === 'p' ? 'p' : 's' }, V);
    }
    case 'verPersona': {
      // El verbo en primera o segunda persona: con un sujeto de tercera nunca concuerda
      const V = seed.find(x => x.cat === 'ver')!;
      const q = personaDe(azar() < 0.5 ? 1 : 2, V.n === 'p');
      const texto = conjugar(V.lema!, V.tiempo!, q);
      if (texto === V.texto || !trampaVerbalSegura(V.lema!, texto, personaDe(V.pers ?? 3, V.n === 'p'), null, true)) return null;
      return tr({ ...V, texto, pers: Number(q[0]) as 1 | 2, n: q[1] === 'p' ? 'p' : 's' }, V);
    }
    case 'atrConcord': {
      const A = seed.find(x => x.cat === 'atr');
      if (!A?.formas) return null;
      const g = A.g ?? 'm', n = A.n ?? 's';
      const cands = barajar(azar, [formaAdj(A.formas, otroG(g), n), formaAdj(A.formas, g, otroN(n))]).filter(x => x !== A.texto);
      return cands.length ? tr({ ...A, texto: cands[0] }, A) : null;
    }
    case 'cdSinA':
    case 'ciSinA': {
      const V = seed.find(x => x.cat === 'ver')!;
      const esCD = V.val?.cd === 'persona' || V.val?.cd === 'ambos';
      if ((tipo === 'cdSinA') !== esCD) return null;
      const A = seed.find(x => x.cat === 'a');
      if (!A || (A.n === V.n && (V.pers ?? 3) === 3)) return null;
      const texto = A.texto.replace(/^a /, '').replace(/^al /, 'el ');
      return tr({ ...A, cat: 'sn', texto, ser: true, pers: 3, sinA: A.texto }, A);
    }
    default:
      return null;
  }
}

function manoE12(m: Molde, azar: Azar, evitar: ReadonlySet<string>, prefer: ReadonlySet<string>, dorados: number, pareja: OracionE12 | null): Mano | null {
  const max = LARGO_MAX.e12;
  const todas = ORACIONES_E12.filter(o => o.consigna === m.consigna && o.id !== pareja?.id && o.sintagmas.length <= max);
  const libres = todas.filter(o => !evitar.has(o.id));
  const pool = libres.length > 0 ? libres : todas;
  const pref = pool.filter(o => prefer.has(o.id));
  const candidatas = barajar(azar, pref.length > 0 && azar() < 0.7 ? pref : pool);
  // Con pareja, la misma forma: el mismo número de sintagmas
  candidatas.sort((a, b) => (pareja ? Math.abs(a.sintagmas.length - pareja.sintagmas.length) - Math.abs(b.sintagmas.length - pareja.sintagmas.length) : 0));
  const reglas: Reglas = { tramo: 'e12', loc: null, sinSujeto: false };
  for (const o of candidatas.slice(0, 12)) {
    const seed = o.sintagmas.map(vSintagma);
    const a = analizar(seed, reglas);
    if (a.estado !== 'ok' || !cumpleConsigna(m.consigna, seed, a, reglas)) continue;
    const trampas: Vagon[] = [];
    const sinA = m.trampas.includes('ciSinA') || m.trampas.includes('cdSinA');
    // Si una trampa no sale con esta oración, otra del verbo ocupa su sitio: las dos manos llevan las mismas
    for (const tipo of [...m.trampas, 'verPersona' as TipoTrampa, ...(sinA ? [] : ['verNumero' as TipoTrampa])]) {
      if (trampas.length >= m.trampas.length) break;
      const x = trampaE12(tipo, seed, azar);
      if (x && ![...seed, ...trampas].some(y => y.texto === x.texto)) trampas.push(x);
    }
    if (trampas.length < m.trampas.length) continue;
    const extras = (o.extra ?? []).slice(0, m.extras).map(vSintagma).filter(x => seed.length < max && !seed.some(y => y.texto === x.texto));
    const todos = [...seed, ...extras, ...trampas];
    if (fraseConTrampa(todos, reglas, max)) continue;
    if (o.dorado !== undefined && dorados > 0) seed[o.dorado].dorado = true;
    marcarDorados(seed.filter(x => !x.dorado), dorados - (o.dorado !== undefined ? 1 : 0));
    return { vagones: barajar(azar, todos), semilla: seed.map(x => x.uid), reglas, consigna: m.consigna, firma: m.firma, max, id: o.id };
  }
  return null;
}

/* ── 3.º y 4.º de ESO ── */

/** Los nexos que pueden ir de señuelo: rechazan las formas trampa en cualquier sitio. */
const SENUELOS = ['si', 'para que', 'cuando', 'porque', 'así que', 'pero', 'y', 'o', 'antes de que', 'ya que'];

/**
 * Cuántas formas trampa caben en cada relación: las que tiene la proposición introducida y que el nexo no admite, en
 * el par que menos tiene (así los dos equipos reciben siempre la misma forma).
 */
const TRAMPAS_E34: ReadonlyMap<string, number> = (() => {
  const m = new Map<string, number>();
  for (const p of PARES_E34) {
    const u = p.uniones[0];
    const malas = Object.keys(p[u.introduce]).filter(k => !NEXOS[u.nexo].admite.includes(k)).length;
    m.set(p.relacion, Math.min(m.get(p.relacion) ?? Infinity, malas));
  }
  return m;
})();

export function moldeE34(consigna: IdConsigna, azar: Azar): Molde {
  // Dos formas trampa donde el banco las tiene y siempre un nexo de señuelo: con una sola trampa, se veía a la primera
  void azar;
  const n = Math.max(1, Math.min(2, TRAMPAS_E34.get(consigna) ?? 1));
  const trampas: TipoTrampa[] = Array.from({ length: n }, () => 'modo');
  const extras = 1;
  return { tramo: 'e34', consigna, trampas, extras, forma: {}, firma: `e34|${consigna}|${trampas.length}|${extras}` };
}

/** El vagón de una proposición de ESO, en una de sus formas. */
export function vProp(par: ParE34, c: 'x' | 'y', modo: string): Vagon {
  return { uid: uid(), cat: 'prop', texto: par[c][modo], clausula: c, modo };
}

function manoE34(m: Molde, azar: Azar, evitar: ReadonlySet<string>, prefer: ReadonlySet<string>, dorados: number, pareja: ParE34 | null): Mano | null {
  const todas = PARES_E34.filter(p => p.relacion === m.consigna && p.id !== pareja?.id);
  const libres = todas.filter(p => !evitar.has(p.id));
  const pool = libres.length > 0 ? libres : todas;
  const pref = pool.filter(p => prefer.has(p.id));
  const max = LARGO_MAX.e34;
  for (const par of barajar(azar, pref.length > 0 && azar() < 0.7 ? pref : pool).slice(0, 12)) {
    const reglas: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par };
    const u = par.uniones[0];
    const intro = u.introduce, otra: 'x' | 'y' = intro === 'x' ? 'y' : 'x';
    const principal = vProp(par, otra, Object.keys(par[otra])[0]);
    const sub = vProp(par, intro, u.forma);
    const nexo: Vagon = { uid: uid(), cat: 'nexo', texto: u.nexo };
    const seed = [principal, nexo, sub];
    const a = analizar(seed, reglas);
    if (a.estado !== 'ok' || !cumpleConsigna(m.consigna, seed, a, reglas)) continue;
    // Las trampas: la proposición introducida en las formas que el nexo no admite
    const malas = barajar(azar, Object.keys(par[intro]).filter(k => !NEXOS[u.nexo].admite.includes(k)));
    const trampas = malas.slice(0, m.trampas.length).map(k => ({ ...vProp(par, intro, k), trampa: true, de: sub.uid }));
    if (trampas.length < m.trampas.length) continue;
    // Señuelos y otras uniones válidas, si la mano sigue sin trampa que forme frase
    let todos = [...seed, ...trampas];
    if (fraseConTrampa(todos, reglas, max)) continue;
    if (m.extras > 0) {
      const otras = barajar(azar, [...par.uniones.slice(1).map(x => x.nexo), ...SENUELOS]).filter(x => x !== u.nexo);
      for (const x of [...new Set(otras)]) {
        const prueba = [...todos, { uid: uid(), cat: 'nexo' as const, texto: x }];
        if (!fraseConTrampa(prueba, reglas, max)) { todos = prueba; break; }
      }
      // Sin señuelo, la mano no tendría la forma de la del otro equipo
      if (todos.length < seed.length + trampas.length + m.extras) continue;
    }
    if (dorados > 0) {
      if (sub.modo === 'subj' || sub.modo === 'subjp') sub.dorado = true; else nexo.dorado = true;
      if (dorados > 1) (sub.dorado ? nexo : principal).dorado = true;
    }
    return { vagones: barajar(azar, todos), semilla: seed.map(x => x.uid), reglas, consigna: m.consigna, firma: m.firma, max, id: par.id };
  }
  return null;
}

/** Los uids de la mano, de 1 en adelante (no dependen de lo que se haya generado antes: la partida es pura). */
function numerar(m: Mano): Mano {
  const nuevo = new Map(m.vagones.map((v, k) => [v.uid, k + 1]));
  return {
    ...m, vagones: m.vagones.map(v => ({ ...v, uid: nuevo.get(v.uid)!, ...(v.de !== undefined ? { de: nuevo.get(v.de) } : {}) })),
    semilla: m.semilla.map(u => nuevo.get(u)!),
  };
}

/* ── La ronda: un molde y dos manos ── */

export interface OpcionesRonda {
  /** Lo que ya ha salido (ids `n:<nombre>`, `v:<lema>` y de oraciones del banco): se evita. */
  evitar?: ReadonlySet<string>;
  /** Lo que se prefiere (la revancha). */
  prefer?: ReadonlySet<string>;
  /** Dorados de cada equipo (1; 2 con la remontada). */
  dorados?: readonly [number, number];
  /**
   * Sin la búsqueda de trenes con trampa (solo para las pruebas de miles de semillas, que comprueban la semilla y cada
   * trampa sola; la búsqueda entera se prueba aparte). En el juego, siempre con ella.
   */
  sinBusqueda?: boolean;
}

/** Las consignas de un tramo. */
export const consignasDe = (t: Tramo): IdConsigna[] => CONSIGNAS[t].map(c => c.id);

/**
 * Las dos manos de una ronda: el mismo molde y palabras distintas (la de un equipo no puede salir en la del otro). Si
 * una consigna no da manos (no debería: las pruebas lo vigilan), se prueba otra del tramo.
 */
export function manosDeRonda(tramo: Tramo, consigna: IdConsigna, azar: Azar, o: OpcionesRonda = {}): [Mano, Mano] {
  SIN_BUSQUEDA.activa = !!o.sinBusqueda;
  try { return manosDeRondaSin(tramo, consigna, azar, o); } finally { SIN_BUSQUEDA.activa = false; }
}

function manosDeRondaSin(tramo: Tramo, consigna: IdConsigna, azar: Azar, o: OpcionesRonda): [Mano, Mano] {
  const dorados = o.dorados ?? [1, 1];
  const prefer = o.prefer ?? new Set<string>();
  const orden = [consigna, ...barajar(azar, consignasDe(tramo).filter(c => c !== consigna))];
  for (const c of orden) {
    for (let k = 0; k < 6; k++) {
      const evitar = new Set(o.evitar ?? []);
      if (tramo === 'e12') {
        const m = moldeE12(c, azar);
        const a = manoE12(m, azar, evitar, prefer, dorados[0], null);
        if (!a) continue;
        const b = manoE12(m, azar, new Set([...evitar, a.id]), prefer, dorados[1], ORACIONES_E12.find(x => x.id === a.id) ?? null);
        if (b) return [numerar(a), numerar(b)];
        continue;
      }
      if (tramo === 'e34') {
        const m = moldeE34(c, azar);
        const a = manoE34(m, azar, evitar, prefer, dorados[0], null);
        if (!a) continue;
        const b = manoE34(m, azar, new Set([...evitar, a.id]), prefer, dorados[1], PARES_E34.find(x => x.id === a.id) ?? null);
        if (b) return [numerar(a), numerar(b)];
        continue;
      }
      const m = moldePrimaria(tramo, c, azar);
      const a = manoPrimaria(m, azar, evitar, prefer, dorados[0]);
      if (!a) continue;
      // El otro equipo, sin el mismo ser ni el mismo verbo
      const [, , nombre, verbo] = a.id.split('|');
      const b = manoPrimaria(m, azar, new Set([...evitar, `n:${nombre}`, `v:${verbo}`]), prefer, dorados[1]);
      if (b) return [numerar(a), numerar(b)];
    }
  }
  throw new Error(`No hay manos para ${tramo}`);
}

/** Lo que se evita en las rondas siguientes después de una mano (su ser, su verbo o su oración). */
export function idsDeMano(m: Mano): string[] {
  if (m.reglas.tramo === 'e12' || m.reglas.tramo === 'e34') return [m.id];
  const [, , nombre, verbo] = m.id.split('|');
  return [`n:${nombre}`, `v:${verbo}`];
}

/** Los vagones de la semilla, en orden. */
export const semillaDe = (m: Mano): Vagon[] => m.semilla.map(u => m.vagones.find(v => v.uid === u)!);
