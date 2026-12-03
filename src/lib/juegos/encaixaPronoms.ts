/**
 * Los pronombres débiles de «Encaixa!» (2-12-2026, tanda 3, docs/JUEGOS_DISENO.md, apartado 6): 5.º y 6.º de Primaria y
 * ESO. Como los artículos de `encaixaRegles.ts`, **la forma buena la calcula este código** desde lo que el banco dice
 * de cada frase (qué sustituye el pronombre y dónde va), y las pruebas lo comprueban contra los ejemplos de la
 * Gramàtica normativa valenciana (AVL, 2006, capítulo 22) y la Gramàtica valenciana bàsica (AVL, 2016, capítulo 26).
 *
 * Lo que dice la norma (taules 22.3 a 22.11 de la GNV):
 * - **Posición**: delante del verbo conjugado (proclítico); detrás del imperativo, el infinitivo y el gerundio
 *   (enclítico); en las perífrasis de infinitivo y de gerundio y en el pasado perifrástico, en los dos sitios.
 * - **Forma** (`forma`): delante de verbo que empieza por consonante, la reforzada (em, et, en, el, els, ens); delante
 *   de vocal o de h, la elidida (m', t', n', l'), salvo `la` delante de i o u átonas (la invite, la utilitze); detrás de
 *   verbo que acaba en consonante o en diptongo con u (comprar, agafeu, escriu), la plena con guion (-me, -ne, -lo,
 *   -los, -nos); detrás de vocal, la reducida con apóstrofo ('m, 'n, 'l, 'ls, 'ns). `la`, `les`, `li`, `ho` e `hi` no
 *   cambian, y detrás del verbo van siempre con guion.
 * - **Combinaciones** (`COMBINACIONS`): el orden es fijo (te, me, li, lo, ne, hi) y cada pareja tiene su forma en
 *   cada contexto; aquí solo están las que juega el banco. Fuera, a propósito: `li` con `lo` o `la` (li'l, li la),
 *   porque en los parlares del norte la AVL recoge también «l'hi» y «la hi».
 * - **Lo que la AVL también acepta** nunca sale como error: `us` y `vos` (us hi, vos hi), `'ns` y `-nos` detrás de
 *   vocal (envia'ns-la, envia-nos-la), y no se usan como pieza las formas plenas `me`, `te`, `se`, `ne`, `lo` y `los`
 *   delante del verbo, que la GNV recoge en algunos parlares (revisión del 3-12-2026: antes `lo` y `los` salían como
 *   trampa). Tampoco se juega `el`, `els` ni `en` detrás de un infinitivo en -re (veure'l o veure-lo): el banco solo
 *   pone ahí `la` y `les`, que no cambian.
 *
 * Las explicaciones (`explicaPronom`) y las reglas de una línea (`reglaPronom`) van en valenciano, de 15 palabras como
 * mucho y sin rayas largas.
 */
import { iuDavantDeVocal, iuInicial, primeraVocalTonica } from './encaixaRegles';

export type Pronom = 'me' | 'te' | 'nos' | 'vos' | 'lo' | 'la' | 'los' | 'les' | 'li' | 'ho' | 'ne' | 'hi';
export type Lloc = 'procl' | 'encl';
/** Delante del verbo: si empieza por consonante, por vocal (o h y vocal) o por i o u átonas. Detrás: si acaba en
 * consonante (o en diptongo con u) o en vocal. */
export type Contacte = 'cons' | 'vocal' | 'iu';

/** Lo que sustituye el pronombre: decide cuál es y la explicación de un fallo. */
export type Funcio =
  | 'cd' // complemento directo con artículo o posesivo: el, la, els, les
  | 'part' // complemento directo sin artículo: en (Vols pa? En vull)
  | 'quant' // con un número detrás: en (En vull dues)
  | 'loc' // un lugar: hi
  | 'regEn' // complemento con «en»: hi (Penses en el viatge? Hi pense)
  | 'regDe' // complemento con «de»: en (Parles de futbol? En parle)
  | 'neutre' // açò, això o una oración: ho
  | 'atribut' // el atributo de ser, estar o paréixer: ho
  | 'ci' // complemento indirecto: li, els
  | 'persona'; // me, te, ens, vos

export interface Substitut {
  p: Pronom;
  funcio: Funcio;
  /** Lo que sustituye, tal como se lee en la frase de arriba: «la pilota», «a València», «que plourà». */
  ref: string;
  g?: 'm' | 'f';
  pl?: boolean;
}

/* ── El contacto con el verbo ── */

const VOCALS = 'aeiouàèéíòóúïü';
const esVocal = (c: string | undefined): boolean => !!c && VOCALS.includes(c.toLowerCase());

/** Cómo empieza el verbo que va detrás de un pronombre proclítico. */
export function contacteProcl(verb: string): Contacte {
  const w = verb.toLowerCase();
  const vocal = esVocal(w[0]) || (w[0] === 'h' && esVocal(w[1]));
  if (!vocal) return 'cons';
  if (iuInicial(w) && !iuDavantDeVocal(w) && !primeraVocalTonica(w)) return 'iu';
  return 'vocal';
}

/** Cómo acaba el verbo que va delante de un pronombre enclítico: en vocal, o en consonante o diptongo con u. */
export function contacteEncl(verb: string): Contacte {
  const w = verb.toLowerCase();
  const u = w[w.length - 1];
  if (!esVocal(u)) return 'cons';
  if (u === 'u' && esVocal(w[w.length - 2])) return 'cons';
  return 'vocal';
}

/* ── Las formas de cada pronombre (taules 22.4 a 22.9) ── */

/** [delante de consonante, delante de vocal, detrás de consonante, detrás de vocal]; la primera de cada una, la que
 * se escribe; si hay más, también valen. */
type Quatre = readonly [readonly string[], readonly string[], readonly string[], readonly string[]];

const SIMPLES: Record<Pronom, Quatre> = {
  me: [['em'], ["m'"], ['-me'], ["'m"]],
  te: [['et'], ["t'"], ['-te'], ["'t"]],
  ne: [['en'], ["n'"], ['-ne'], ["'n"]],
  lo: [['el'], ["l'"], ['-lo'], ["'l"]],
  los: [['els'], ['els'], ['-los'], ["'ls"]],
  // Detrás de vocal, 'ns y también -nos, que en valenciano es la habitual (envia'ns, envia-nos): valen las dos
  nos: [['ens'], ['ens'], ['-nos'], ["'ns", '-nos']],
  vos: [['vos', 'us'], ['vos', 'us'], ['-vos'], ['-vos', '-us']],
  la: [['la'], ["l'"], ['-la'], ['-la']],
  les: [['les'], ['les'], ['-les'], ['-les']],
  li: [['li'], ['li'], ['-li'], ['-li']],
  ho: [['ho'], ['ho'], ['-ho'], ['-ho']],
  hi: [['hi'], ['hi'], ['-hi'], ['-hi']],
};

/**
 * Las combinaciones que juega el banco, de la taula 22.11 de la GNV. Con `la` delante de i o u átonas, la plena (la*
 * de la tabla), que se pone en `formes` y no aquí.
 */
export const COMBINACIONS: Record<string, Quatre> = {
  'me+lo': [["me'l"], ["me l'"], ["-me'l"], ["-me'l"]],
  'me+la': [['me la'], ["me l'"], ['-me-la'], ['-me-la']],
  'me+los': [["me'ls"], ["me'ls"], ["-me'ls"], ["-me'ls"]],
  'me+les': [['me les'], ['me les'], ['-me-les'], ['-me-les']],
  'me+ho': [["m'ho"], ["m'ho"], ["-m'ho"], ["-m'ho"]],
  'me+ne': [["me'n"], ["me n'"], ["-me'n"], ["-me'n"]],
  'me+hi': [["m'hi"], ["m'hi"], ["-m'hi"], ["-m'hi"]],
  'te+lo': [["te'l"], ["te l'"], ["-te'l"], ["-te'l"]],
  'te+la': [['te la'], ["te l'"], ['-te-la'], ['-te-la']],
  'te+los': [["te'ls"], ["te'ls"], ["-te'ls"], ["-te'ls"]],
  'te+les': [['te les'], ['te les'], ['-te-les'], ['-te-les']],
  'te+ho': [["t'ho"], ["t'ho"], ["-t'ho"], ["-t'ho"]],
  'te+ne': [["te'n"], ["te n'"], ["-te'n"], ["-te'n"]],
  'te+hi': [["t'hi"], ["t'hi"], ["-t'hi"], ["-t'hi"]],
  'li+ho': [['li ho'], ['li ho'], ['-li-ho'], ['-li-ho']],
  'li+ne': [["li'n"], ["li n'"], ["-li'n"], ["-li'n"]],
  'ne+hi': [["n'hi"], ["n'hi"], ["-n'hi"], ["-n'hi"]],
  // Detrás de vocal, con 'ns o con -nos (envia'ns-la, envia-nos-la): valen las dos, como con un pronombre solo
  'nos+lo': [['ens el'], ["ens l'"], ['-nos-el'], ["'ns-el", '-nos-el']],
  'nos+la': [['ens la'], ["ens l'"], ['-nos-la'], ["'ns-la", '-nos-la']],
  'nos+los': [['ens els'], ['ens els'], ['-nos-els'], ["'ns-els", '-nos-els']],
  'nos+les': [['ens les'], ['ens les'], ['-nos-les'], ["'ns-les", '-nos-les']],
  'nos+ne': [['ens en'], ["ens n'"], ['-nos-en'], ["'ns-en", '-nos-en']],
  // «vos» o «us», los dos (taula 22.7)
  'vos+hi': [['vos hi', 'us hi'], ['vos hi', 'us hi'], ['-vos-hi'], ['-vos-hi']],
};

const index = (lloc: Lloc, c: Contacte): 0 | 1 | 2 | 3 => (lloc === 'procl' ? (c === 'cons' ? 0 : 1) : c === 'cons' ? 2 : 3);

/** Las formas buenas de un pronombre o una combinación en un sitio (la primera, la que se escribe). */
export function formes(pronoms: readonly Pronom[], lloc: Lloc, c: Contacte): readonly string[] {
  if (pronoms.length === 1) {
    const p = pronoms[0];
    if (p === 'la' && lloc === 'procl' && c === 'iu') return ['la'];
    return SIMPLES[p][index(lloc, c)];
  }
  const clau = pronoms.join('+');
  const t = COMBINACIONS[clau];
  if (!t) throw new Error(`Combinació fora del banc: ${clau}`);
  // La de la tabla con asterisco: la plena delante de i o u átonas (te la invite)
  if (lloc === 'procl' && c === 'iu' && pronoms[1] === 'la') return [`${t[0][0]}`];
  return t[index(lloc, c)];
}

/** Si una pieza va detrás del verbo (empieza por guion o por apóstrofo). */
export const esEnclitica = (forma: string): boolean => /^[-']/.test(forma);

/* ── Leer una pieza: qué pronombres lleva y con qué forma ── */

export type FormaTok = 'plena' | 'reforcada' | 'elidida' | 'reduida';
/** `lx`: la l' elidida, que puede ser `lo` o `la`. */
export interface Tok { p: Pronom | 'lx' | 'se'; forma: FormaTok; text: string }
export interface LecturaPeca { lloc: Lloc; toks: Tok[] }

const TOKS: Record<string, Omit<Tok, 'text'>> = {
  em: { p: 'me', forma: 'reforcada' }, me: { p: 'me', forma: 'plena' }, "m'": { p: 'me', forma: 'elidida' }, "'m": { p: 'me', forma: 'reduida' },
  et: { p: 'te', forma: 'reforcada' }, te: { p: 'te', forma: 'plena' }, "t'": { p: 'te', forma: 'elidida' }, "'t": { p: 'te', forma: 'reduida' },
  es: { p: 'se', forma: 'reforcada' }, se: { p: 'se', forma: 'plena' }, "s'": { p: 'se', forma: 'elidida' }, "'s": { p: 'se', forma: 'reduida' },
  en: { p: 'ne', forma: 'reforcada' }, ne: { p: 'ne', forma: 'plena' }, "n'": { p: 'ne', forma: 'elidida' }, "'n": { p: 'ne', forma: 'reduida' },
  el: { p: 'lo', forma: 'reforcada' }, lo: { p: 'lo', forma: 'plena' }, "l'": { p: 'lx', forma: 'elidida' }, "'l": { p: 'lo', forma: 'reduida' },
  els: { p: 'los', forma: 'reforcada' }, los: { p: 'los', forma: 'plena' }, "'ls": { p: 'los', forma: 'reduida' },
  ens: { p: 'nos', forma: 'reforcada' }, nos: { p: 'nos', forma: 'plena' }, "'ns": { p: 'nos', forma: 'reduida' },
  us: { p: 'vos', forma: 'reduida' }, vos: { p: 'vos', forma: 'plena' },
  // Mal escritas (sin el apóstrofo): se leen para poder explicarlas
  ns: { p: 'nos', forma: 'reduida' }, ls: { p: 'los', forma: 'reduida' },
  la: { p: 'la', forma: 'plena' }, les: { p: 'les', forma: 'plena' }, li: { p: 'li', forma: 'plena' }, ho: { p: 'ho', forma: 'plena' }, hi: { p: 'hi', forma: 'plena' },
};

/** Lee una pieza («-me'l», «te l'», «'ns-la», «n'hi»); `null` si no es de pronombres (al, de l', ll…). */
export function llegirPeca(forma: string): LecturaPeca | null {
  const lloc: Lloc = esEnclitica(forma) ? 'encl' : 'procl';
  const toks: Tok[] = [];
  for (const tros of forma.toLowerCase().replace(/^-/, '').split(/[- ]/)) {
    if (!tros) return null;
    const parts = tros.split("'");
    let txts: string[];
    if (parts.length === 1) txts = [tros];
    else if (parts.length === 2) {
      const [a, b] = parts;
      if (!a) txts = [`'${b}`];
      else if (!b) txts = [`${a}'`];
      // Una sola letra delante del apóstrofo es la elidida (m'ho, n'hi); si no, lo de detrás es la reducida (me'l)
      else if (a.length === 1) txts = [`${a}'`, b];
      else txts = [a, `'${b}`];
    } else return null;
    for (const x of txts) {
      const t = TOKS[x];
      if (!t) return null;
      toks.push({ ...t, text: x });
    }
  }
  return toks.length ? { lloc, toks } : null;
}

const coincideix = (esperat: Pronom, t: Tok): boolean => t.p === esperat || (t.p === 'lx' && (esperat === 'lo' || esperat === 'la'));

/* ── Los nombres que se escriben en las explicaciones ── */

/** El nombre de un pronombre en una explicación: el de delante de consonante (el, els, en, ens), que es el que se enseña. */
export const NOM_PRONOM: Record<Pronom, string> = {
  me: 'me', te: 'te', nos: 'ens', vos: 'vos', lo: 'el', la: 'la', los: 'els', les: 'les', li: 'li', ho: 'ho', ne: 'en', hi: 'hi',
};
const PERSONA: Partial<Record<Pronom, string>> = { me: 'a mi', te: 'a tu', nos: 'a nosaltres', vos: 'a vosaltres' };
const Maj = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const genNum = (s: Substitut): string => `${s.g === 'f' ? 'femení' : 'masculí'} ${s.pl ? 'plural' : 'singular'}`;
const NEUTRES = ['açò', 'això', 'allò'];

/* ── Lo que una explicación necesita saber del encargo ── */

/** Un sitio del encargo: el verbo de al lado, su contacto y las formas buenas ahí. `cua`, delante del verbo: lo que
 * sigue al hueco hasta el final de la frase o el otro hueco («he de comprar»), para los ejemplos. */
export interface Forat { lloc: Lloc; verb: string; c: Contacte; bones: readonly string[]; cua?: string }

export interface InfoPronom {
  subs: readonly Substitut[];
  /** Uno o dos sitios (en una perífrasis, delante y detrás). */
  forats: readonly Forat[];
}

/** El trozo corregido, para el final de una explicación: «agafa-la», «l'he», «en vull». */
export function tros(forat: Forat, forma = forat.bones[0]): string {
  const v = forat.verb.toLowerCase();
  if (forat.lloc === 'encl') return `${v}${forma}`;
  const cua = forat.cua ?? v;
  return forma.endsWith("'") ? `${forma}${cua}` : `${forma} ${cua}`;
}

/** Lo que pide el pronombre: los pronombres esperados en orden. */
export const pronomsDe = (info: InfoPronom): Pronom[] => info.subs.map(s => s.p);

/**
 * Por qué una pieza no encaja (en valenciano, de 15 palabras como mucho). El orden de lo que se mira: si es un
 * pronombre, si va en el sitio (delante o detrás), si son los pronombres que tocan (la función: qué sustituye) y,
 * al final, si la forma es la de ese contacto (elidida, reducida, plena) y el orden de la combinación.
 */
export function explicaPronom(info: InfoPronom, posat: string): string {
  const l = llegirPeca(posat);
  const pr = pronomsDe(info);
  // El sitio de la pieza: el suyo si el encargo lo tiene; si no, el único que hay
  const mateix = l ? info.forats.find(f => f.lloc === l.lloc) : undefined;
  const forat = mateix ?? info.forats[0];
  const t = tros(forat);
  if (!l) return `Ací va un pronom feble: ${t}.`;
  if (!mateix) {
    if (forat.lloc === 'encl') return `Darrere del verb, el pronom va amb guionet o apòstrof: ${t}.`;
    // Los pronombres buenos, pero con la forma de detrás del verbo: lo que falla es el apóstrofo o el guion
    const iguals = l.toks.length === pr.length && pr.every((p, k) => coincideix(p, l.toks[k]));
    if (iguals && /^'/.test(posat)) return `La forma amb apòstrof va darrere del verb. Davant: ${t}.`;
    return `Amb el verb conjugat, el pronom va davant: ${t}.`;
  }
  // Los pronombres
  const g = l.toks;
  if (g.length !== pr.length) {
    if (esIncompleta(info, posat)) return `Bé, però incomplet: calen ${NOM_PRONOM[pr[0]]} i ${NOM_PRONOM[pr[1]]}, ${t}.`;
    if (pr.length === 2 && g.length === 1) return `Calen dos pronoms, ${NOM_PRONOM[pr[0]]} i ${NOM_PRONOM[pr[1]]}: ${t}.`;
    return pr.length === 1 ? `Només cal un pronom: ${t}.` : `Calen dos pronoms: ${t}.`;
  }
  const iguals = pr.every((p, k) => coincideix(p, g[k]));
  const mateixosDesordenats = !iguals && pr.length === 2 && coincideix(pr[0], g[1]) && coincideix(pr[1], g[0]);
  if (mateixosDesordenats) return `L'orde és fix: ${NOM_PRONOM[pr[0]]} va abans que ${NOM_PRONOM[pr[1]]}, ${t}.`;
  if (!iguals) {
    const k = pr.findIndex((p, j) => !coincideix(p, g[j]));
    return explicaFuncio(info.subs[k], g[k], t);
  }
  // Los pronombres que tocan, con otra forma: el contacto
  return explicaForma(info, forat, g, t);
}

/**
 * Si una pieza es **la mitad buena** de un encargo de dos pronombres: uno solo de los dos, con la forma de ese sitio
 * («Has dit a la mestra on vas? Sí, ho he dit.»). La frase que forma es correcta, aunque no diga todo: no es un fallo
 * (revisión del 3-12-2026), el encargo dice que falta el otro y la pieza vuelve, sin bloqueo.
 */
export function esIncompleta(info: InfoPronom, posat: string): boolean {
  const pr = pronomsDe(info);
  if (pr.length !== 2) return false;
  const l = llegirPeca(posat);
  if (!l || l.toks.length !== 1) return false;
  const forat = info.forats.find(f => f.lloc === l.lloc);
  if (!forat) return false;
  const tok = l.toks[0];
  return pr.some(p => coincideix(p, tok) && formes([p], forat.lloc, forat.c).includes(posat));
}

/** Si una pieza lleva los pronombres que tocan, en su orden y en su sitio, pero con otra forma (l' por el, -lo por 'l):
 * entonces decide la letra del verbo, y la pantalla la resalta. */
export function esErradaDeForma(info: InfoPronom, posat: string): boolean {
  const l = llegirPeca(posat);
  if (!l || !info.forats.some(f => f.lloc === l.lloc)) return false;
  const pr = pronomsDe(info);
  return l.toks.length === pr.length && pr.every((p, k) => coincideix(p, l.toks[k]));
}

function explicaFuncio(s: Substitut, g: Tok, t: string): string {
  // Lo sustituido, entre comillas: es una mención («Galetes» va sense article), no el sujeto de la frase
  const Ref = `«${s.ref}»`;
  const gp = g.p;
  const definit = gp === 'lo' || gp === 'la' || gp === 'los' || gp === 'les' || gp === 'lx';
  switch (s.funcio) {
    case 'cd':
      if (definit) return `${Ref}: ${genNum(s)}, ${t}.`;
      if (gp === 'ne') return `${Ref} porta article: no és en, ${t}.`;
      if (gp === 'ho') return `Ho és per a açò o una oració; «${s.ref}»: ${t}.`;
      if (gp === 'hi') return `${Ref} no és un lloc: ${t}.`;
      return `${Ref} és complement directe: ${t}.`;
    case 'part': return `${Ref} va sense article: en, ${t}.`;
    case 'quant': return `Amb un número darrere, en: ${t}.`;
    case 'loc': return `${Ref} és un lloc: hi, ${t}.`;
    case 'regEn': return `${Ref} porta la preposició en: hi, ${t}.`;
    case 'regDe': return `${Ref} porta la preposició de: en, ${t}.`;
    case 'neutre': return NEUTRES.includes(s.ref) ? `${Ref} és neutre: ho, ${t}.` : `${Ref} és una oració: ho, ${t}.`;
    case 'atribut': return `${Ref} és atribut: ho, sense gènere ni nombre, ${t}.`;
    case 'ci':
      if (s.pl && gp === 'li') return `${Ref} és plural: els, ${t}.`;
      if (s.pl && gp === 'les') return `Complement indirecte plural: sempre els, ${t}.`;
      if (!s.pl && gp === 'los') return `${Ref} és singular: li, ${t}.`;
      return `${Ref} és complement indirecte: ${s.pl ? 'els' : 'li'}, ${t}.`;
    case 'persona': return `És ${PERSONA[s.p]}: ${NOM_PRONOM[s.p]}, ${t}.`;
  }
}

function explicaForma(info: InfoPronom, f: Forat, g: readonly Tok[], t: string): string {
  const Verb = Maj(f.verb.toLowerCase());
  const pr = pronomsDe(info);
  const u = /[aeiou]u$/i.test(f.verb);
  const llocText = f.lloc === 'procl'
    ? (f.c === 'cons' ? 'davant de consonant' : 'davant de vocal')
    : (f.c === 'cons' ? (u ? 'darrere de u' : 'darrere de consonant') : 'darrere de vocal');
  // En delante de hi se apostrofa siempre (hi empieza por h y vocal): el verbo no decide nada
  if (pr.length === 2 && pr[0] === 'ne' && pr[1] === 'hi') return `Amb hi, en sempre s'apostrofa: ${t}.`;
  if (pr.length === 2) return `Així s'escriu ${llocText}: ${t}.`;
  const tok = g[0];
  const p = pr[0];
  if (f.lloc === 'encl') {
    if (tok.forma === 'reforcada') return `Darrere del verb mai va ${tok.text}: ${t}.`;
    if (f.c === 'vocal') return `${Verb} acaba en vocal: forma reduïda, ${t}.`;
    return `${Verb} acaba en ${u ? 'u' : 'consonant'}: forma plena, ${t}.`;
  }
  // Delante del verbo
  // Una variante de algunos parlares (la GNV la recoge): no se juega, pero si llegara, se explica por el registro
  if (tok.forma === 'plena' && (p === 'lo' || p === 'los' || p === 'ne' || p === 'nos')) return `En registre formal, davant del verb va ${NOM_PRONOM[p]}, no ${tok.text}: ${t}.`;
  if (f.c === 'iu' && p === 'la') {
    const lletra = iuInicial(f.verb) ?? 'i';
    // «de» delante de vocal o de h se apostrofa: la i d'invite
    return `La ${lletra} d'${f.verb.toLowerCase()} és àtona: no s'apostrofa, ${t}.`;
  }
  if (f.c !== 'cons') return `${Verb} comença per ${/^h/i.test(f.verb) ? 'h i vocal' : 'vocal'}: s'apostrofa, ${t}.`;
  return `${Verb} comença per consonant: sense apòstrof, ${t}.`;
}

/* ── La regla de una línea de un encargo (repaso y aciertos difíciles) ── */

/** Qué decide el encargo: la forma por el contacto o el pronombre por lo que sustituye. Sirve también de molde. */
export function clauDecisio(info: InfoPronom): string {
  const s = info.subs;
  const f = info.forats;
  if (s.length === 2) return `combo-${s[0].p}-${f.length > 1 ? 'dos' : f[0].lloc}`;
  const x = s[0];
  if (x.funcio !== 'cd') return x.funcio === 'ci' ? `ci-${x.pl ? 'pl' : 'sg'}${x.pl && x.g === 'f' ? '-f' : ''}` : x.funcio === 'quant' ? 'part' : x.funcio;
  if (f.length > 1) return 'dos';
  const h = f[0];
  if (h.lloc === 'procl') {
    if (h.c === 'iu' && x.p === 'la') return 'la-iu';
    if (h.c === 'cons') return 'procl-cons';
    return x.p === 'los' || x.p === 'les' ? 'procl-pl' : 'procl-vocal';
  }
  if (x.p === 'la' || x.p === 'les') return 'encl-guio';
  return h.c === 'vocal' ? 'encl-reduida' : /[aeiou]u$/i.test(h.verb) ? 'encl-u' : 'encl-plena';
}

/** La regla de una línea: lo que decide, con el ejemplo del encargo. */
export function reglaPronom(info: InfoPronom): string {
  const s = info.subs;
  const t = tros(info.forats[0]);
  const clau = clauDecisio(info);
  if (s.length === 2) return `Dos pronoms en orde fix, ${NOM_PRONOM[s[0].p]} i ${NOM_PRONOM[s[1].p]}: ${t}.`;
  switch (clau) {
    case 'part': return `Sense article, o amb un número darrere: en, ${t}.`;
    case 'loc': return `Un lloc es canvia per hi: ${t}.`;
    case 'regEn': return `Un complement amb en es canvia per hi: ${t}.`;
    case 'regDe': return `Un complement amb de es canvia per en: ${t}.`;
    case 'neutre': return `Açò, això o una oració es canvien per ho: ${t}.`;
    case 'atribut': return `L'atribut es canvia per ho, sense gènere ni nombre: ${t}.`;
    case 'ci-sg': return `Complement indirecte singular: li, ${t}.`;
    case 'ci-pl': case 'ci-pl-f': return `Complement indirecte plural: sempre els, ${t}.`;
    case 'dos': return `En una perífrasi, davant o darrere: ${t} o ${tros(info.forats[1])}.`;
    case 'procl-pl': return `Els i les no s'apostrofen mai: ${t}.`;
    case 'la-iu': return `Davant de i o u àtones, la no s'apostrofa: ${t}.`;
    case 'procl-cons': return `Amb el verb conjugat, davant i sense guionet: ${t}.`;
    case 'procl-vocal': return `Davant de vocal o de h, s'apostrofa: ${t}.`;
    case 'encl-guio': return `Darrere del verb, ${NOM_PRONOM[s[0].p]} sempre amb guionet: ${t}.`;
    case 'encl-reduida': return `Darrere de vocal, forma reduïda amb apòstrof: ${t}.`;
    case 'encl-u': return `Darrere de u, forma plena amb guionet: ${t}.`;
    default: return `Darrere de consonant, forma plena amb guionet: ${t}.`;
  }
}

/* ── Las piezas trampa de un encargo: las que suelen confundirse con la buena ── */

/** La forma de un pronombre o combinación escrita mal a propósito (las que se ven en clase). */
function malescrites(pr: readonly Pronom[], f: Forat): string[] {
  const out: string[] = [];
  const altreC: Contacte = f.lloc === 'procl' ? (f.c === 'cons' ? 'vocal' : 'cons') : f.c === 'cons' ? 'vocal' : 'cons';
  // La forma del otro contacto (l' por el, 'l por -lo…)
  out.push(...formes(pr, f.lloc, altreC));
  // La del otro sitio, con la forma que tendría ahí (el por -lo, 'ls por els)
  if (pr.length === 1) {
    const p = pr[0];
    // Delante del verbo, ni «ne», ni «lo», ni «los»: la GNV los recoge en algunos parlares (ne du, lo conec); sí la
    // reducida con apóstrofo, que solo va detrás
    if (f.lloc === 'procl') {
      if (p === 'los') out.push("'ls");
    } else {
      if (p === 'lo') out.push('-el');
      if (p === 'los') out.push('-els');
      if (p === 'ne') out.push('-en');
    }
  } else {
    // El orden al revés (-la-te, -l'me), y la plena donde va la reducida
    const [a, b] = pr;
    if (!(a === 'ne' && b === 'hi')) {
      if (f.lloc === 'encl') out.push(a === 'nos' ? `-${NOM_PRONOM[b]}'ns` : `-${NOM_PRONOM[b]}-${a}`);
      else out.push(`${NOM_PRONOM[b]} ${NOM_PRONOM[a]}`);
    }
    if (f.lloc === 'encl') {
      if (b === 'lo') out.push(`-${a}-lo`, `-${a === 'me' ? "m'el" : a === 'te' ? "t'el" : 'ns-el'}`);
      if (a === 'nos' && f.c === 'vocal') out.push(`-ns-${NOM_PRONOM[b]}`);
    } else {
      if (b === 'lo' && f.c === 'cons') out.push(`${a} el`);
      if (a === 'ne' && b === 'hi') out.push("hi n'", 'en hi');
    }
  }
  return out;
}

/** Las trampas de un encargo: mal escritas (forma o sitio) y, por lo que sustituye, los pronombres que se confunden. */
export function trampesPronom(info: InfoPronom): string[] {
  const pr = pronomsDe(info);
  const f = info.forats[0];
  const t = new Set<string>(info.forats.flatMap(h => malescrites(pr, h)));
  if (pr.length === 1) {
    const s = info.subs[0];
    const al = (p: Pronom) => formes([p], f.lloc, f.c)[0];
    switch (s.funcio) {
      case 'cd': {
        // El otro género o el otro número
        const altre: Pronom = s.pl ? (s.g === 'f' ? 'los' : 'les') : s.g === 'f' ? 'lo' : 'la';
        t.add(al(altre));
        // Detrás del verbo, el otro género con las dos formas (agafa-la: 'l y -lo)
        if (f.lloc === 'encl') t.add(formes([altre], 'encl', f.c === 'cons' ? 'vocal' : 'cons')[0]);
        // El otro número del mismo género
        t.add(al(s.pl ? (s.g === 'f' ? 'la' : 'lo') : s.g === 'f' ? 'les' : 'los'));
        break;
      }
      case 'part': case 'quant': t.add(al('hi')); t.add(al(s.pl ? (s.g === 'f' ? 'les' : 'los') : s.g === 'f' ? 'la' : 'lo')); break;
      case 'loc': case 'regEn': t.add(al('ne')); t.add(al('ho')); break;
      case 'regDe': t.add(al('hi')); t.add(al('ho')); break;
      case 'neutre': t.add(al('lo')); t.add(al('ne')); break;
      // L'atribut: el castellano dice «lo es»; y concordar con el sujeto, «la és», «les són»
      case 'atribut': for (const p of ['lo', 'la', 'los', 'les'] as const) t.add(al(p)); break;
      case 'ci': t.add(al(s.pl ? 'li' : 'lo')); t.add(al(s.pl ? 'les' : 'la')); if (!s.pl) t.add(al('los')); break;
      default: break;
    }
  } else {
    // Sin un pronombre solo («Sí, el porte» se entiende, aunque no diga a quién): solo combinaciones mal hechas
    if (info.subs[1].funcio === 'cd') {
      const s = info.subs[1];
      const altre: Pronom = s.pl ? (s.g === 'f' ? 'los' : 'les') : s.g === 'f' ? 'lo' : 'la';
      if (COMBINACIONS[`${pr[0]}+${altre}`]) t.add(formes([pr[0], altre], f.lloc, f.c)[0]);
    }
  }
  // Nunca una buena de ningún sitio del encargo, ni lo que la AVL también da por bueno
  for (const h of info.forats) for (const b of h.bones) t.delete(b);
  return [...t];
}
