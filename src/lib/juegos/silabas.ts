/**
 * Sílabas, sílaba tónica y tilde en castellano (30-11-2026, docs/JUEGOS_DISENO.md, apartado 3), para «Saltasílabas»
 * y para quien lo necesite (las fichas, otros juegos). Puro, sin datos: todo se calcula de la palabra **bien escrita**.
 *
 * - `silabear`: separa en sílabas con las reglas de la Ortografía de la RAE (2010): los dígrafos (ch, ll, rr, qu, gu
 *   delante de e o i) no se separan; los grupos de consonante con l o r que pueden empezar sílaba (pl, br, tr…) van
 *   juntos; una vocal cerrada átona junto a otra vocal forma diptongo (o triptongo) y dos abiertas, o una cerrada con
 *   tilde, hiato; la h no separa ni une (se trata como consonante, que es lo que da «bú-ho», «a-hí», «pro-hí-be»); la y
 *   final es vocal («rey», «es-toy»). No sabe de prefijos («sub-ur-ba-no», «des-a-mor»): esas palabras no van en los
 *   bancos (la prueba de los bancos lo vigila), ni la «tl» («at-las» o «a-tlas»).
 * - `analizar`: la sílaba tónica (la de la tilde o, sin tilde, por la regla general), si es aguda, llana, esdrújula o
 *   sobresdrújula, en qué acaba, si lleva tilde y en qué vocal, y si tiene diptongo o hiato.
 * - `tildePorRegla`: si una palabra debe llevar tilde según las reglas generales y la del hiato, a partir de su forma
 *   sin tildes y de dónde suena fuerte. Las pruebas de los bancos lo comparan con cómo está escrita cada palabra.
 * - `reglaDe`: la regla de una línea que explica la palabra, en castellano (es lo que se enseña), con su id.
 */

export type TipoAcento = 'monosilaba' | 'aguda' | 'llana' | 'esdrujula' | 'sobresdrujula';
export type FinalPalabra = 'vocal' | 'n' | 's' | 'y' | 'consonante';

const ABIERTAS = 'aeoáéóíú'; // las cerradas con tilde se comportan como abiertas (hiato)
const VOCALES = 'aeiouáéíóúü';
const CON_TILDE = 'áéíóú';
const SIN: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };

/** La palabra sin tildes (conserva la ü y la ñ): lo que se ve en las piedras. */
export const quitarTildes = (s: string): string => s.replace(/[áéíóúÁÉÍÓÚ]/g, c => SIN[c]);

/** Grupos de dos consonantes que pueden empezar sílaba (la «tl» no entra: no va en los bancos). */
const INSEPARABLES = new Set(['pl', 'pr', 'bl', 'br', 'fl', 'fr', 'cl', 'cr', 'gl', 'gr', 'kl', 'kr', 'dr', 'tr']);

/** Una letra (o un dígrafo) de la palabra: vocal o consonante, con dónde empieza y dónde acaba. */
interface Unidad { v: boolean; desde: number; hasta: number; txt: string }

/** Las letras de la palabra en minúscula, agrupadas: dígrafos juntos, la u muda con su q o su g, la y final vocal. */
function unidades(palabra: string): Unidad[] {
  const p = palabra.toLowerCase();
  const out: Unidad[] = [];
  let i = 0;
  while (i < p.length) {
    const c = p[i], d = p[i + 1] ?? '', e = p[i + 2] ?? '';
    // q y g con su u muda delante de e o i: una sola consonante
    if ((c === 'q' || c === 'g') && d === 'u' && /[eiéí]/.test(e)) { out.push({ v: false, desde: i, hasta: i + 2, txt: c + d }); i += 2; continue; }
    if ((c === 'c' && d === 'h') || (c === 'l' && d === 'l') || (c === 'r' && d === 'r')) { out.push({ v: false, desde: i, hasta: i + 2, txt: c + d }); i += 2; continue; }
    if (c === 'y') {
      // La y es vocal al final de palabra o delante de consonante («rey», «muy»); si no, consonante («ma-yo»)
      const vocal = i === p.length - 1 || !VOCALES.includes(d);
      out.push({ v: vocal && i > 0, desde: i, hasta: i + 1, txt: c });
      i++;
      continue;
    }
    out.push({ v: VOCALES.includes(c), desde: i, hasta: i + 1, txt: c });
    i++;
  }
  return out;
}

const esVocal = (c: string) => c !== '' && VOCALES.includes(c.toLowerCase());
const esCerrada = (c: string) => c === 'i' || c === 'u' || c === 'ü' || c === 'y';
const esAbierta = (c: string) => ABIERTAS.includes(c);

/** Si dos vocales seguidas van en la misma sílaba (diptongo). */
function diptongo(a: string, b: string): boolean {
  if (esCerrada(a) && esCerrada(b)) return a !== b && !(a === 'y' && b === 'y');
  return (esCerrada(a) && esAbierta(b)) || (esAbierta(a) && esCerrada(b));
}

/** Separa en sílabas. Las sílabas, unidas, son la palabra tal cual (mayúsculas y tildes incluidas). */
export function silabear(palabra: string): string[] {
  const u = unidades(palabra);
  // Los núcleos: grupos de vocales de la misma sílaba
  const nucleos: number[][] = [];
  let actual: number[] = [];
  for (let k = 0; k < u.length; k++) {
    if (!u[k].v) { if (actual.length) { nucleos.push(actual); actual = []; } continue; }
    if (actual.length === 0) { actual = [k]; continue; }
    const prev = u[actual[actual.length - 1]].txt;
    const fuertes = actual.filter(x => esAbierta(u[x].txt)).length;
    if (diptongo(prev, u[k].txt) && !(fuertes > 0 && esAbierta(u[k].txt))) actual.push(k);
    else { nucleos.push(actual); actual = [k]; }
  }
  if (actual.length) nucleos.push(actual);
  if (nucleos.length <= 1) return [palabra];

  // Dónde se corta entre un núcleo y el siguiente: en qué unidad empieza la sílaba siguiente
  const cortes: number[] = [];
  for (let n = 0; n + 1 < nucleos.length; n++) {
    const fin = nucleos[n][nucleos[n].length - 1];
    const ini = nucleos[n + 1][0];
    const cons = u.slice(fin + 1, ini);
    const k = cons.length;
    let antes: number; // cuántas consonantes se quedan en la sílaba de antes
    if (k === 0) antes = 0;
    else if (k === 1) antes = 0;
    else if (k === 2) antes = INSEPARABLES.has(cons[0].txt + cons[1].txt) ? 0 : 1;
    else if (k === 3) antes = INSEPARABLES.has(cons[1].txt + cons[2].txt) ? 1 : 2;
    else antes = k - 2;
    cortes.push(u[fin + 1 + antes]?.desde ?? u[ini].desde);
  }
  const out: string[] = [];
  let desde = 0;
  for (const c of cortes) { out.push(palabra.slice(desde, c)); desde = c; }
  out.push(palabra.slice(desde));
  return out;
}

/** Las posiciones (dentro de la sílaba) de sus vocales de verdad: sin la u muda de «que», «gui», ni la y. */
export function vocalesDe(silaba: string): number[] {
  const s = silaba.toLowerCase();
  const out: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (!VOCALES.includes(s[i])) continue;
    if (s[i] === 'u' && i > 0 && (s[i - 1] === 'q' || s[i - 1] === 'g') && /[eiéí]/.test(s[i + 1] ?? '')) continue;
    out.push(i);
  }
  return out;
}

export interface Analisis {
  palabra: string;
  silabas: string[];
  /** La sílaba que suena fuerte (índice). */
  tonica: number;
  tipo: TipoAcento;
  final: FinalPalabra;
  /** La última letra (para decir «acabada en z»). */
  letraFinal: string;
  /** Si está escrita con tilde. */
  tilde: boolean;
  /** Dónde va la tilde dentro de su sílaba (índice de letra), o -1. */
  vocalTilde: number;
  /** Alguna sílaba con dos o tres vocales (diptongo o triptongo); y si es la tónica. */
  diptongo: boolean;
  diptongoTonica: boolean;
  /** Dos vocales seguidas en sílabas distintas; y si una de ellas es una cerrada con tilde («ma-íz»). */
  hiato: boolean;
  hiatoTilde: boolean;
}

/** Si acaba en n o s detrás de otra consonante («bíceps», «robots»): para la tilde cuenta como consonante. */
function grupoFinal(p: string): boolean {
  const s = p.toLowerCase();
  return s.length > 1 && (s.at(-1) === 'n' || s.at(-1) === 's') && !VOCALES.includes(s.at(-2) ?? '') && s.at(-2) !== 'y';
}

function finalDe(p: string): FinalPalabra {
  const c = p.toLowerCase().at(-1) ?? '';
  if (c === 'y') return 'y';
  if (VOCALES.includes(c)) return 'vocal';
  if (grupoFinal(p)) return 'consonante';
  if (c === 'n') return 'n';
  if (c === 's') return 's';
  return 'consonante';
}

const TIPOS: readonly TipoAcento[] = ['aguda', 'llana', 'esdrujula', 'sobresdrujula'];
function tipoDe(n: number, tonica: number): TipoAcento {
  if (n === 1) return 'monosilaba';
  return TIPOS[Math.min(3, n - 1 - tonica)];
}

/** La sílaba tónica por la regla general (sin tilde): llana si acaba en vocal, n o s; aguda si no. */
function tonicaSinTilde(silabas: readonly string[], final: FinalPalabra): number {
  if (silabas.length === 1) return 0;
  return final === 'vocal' || final === 'n' || final === 's' ? silabas.length - 2 : silabas.length - 1;
}

export function analizar(palabra: string): Analisis {
  const silabas = silabear(palabra);
  const final = finalDe(palabra);
  let tonica = silabas.findIndex(s => /[áéíóú]/i.test(s));
  const tilde = tonica >= 0;
  if (!tilde) tonica = tonicaSinTilde(silabas, final);
  const vocalTilde = tilde ? [...silabas[tonica].toLowerCase()].findIndex(c => CON_TILDE.includes(c)) : -1;
  const diptongoEn = silabas.map(s => vocalesDe(s).length + (/y$/i.test(s) && s.length > 1 && vocalesDe(s).length > 0 ? 1 : 0) > 1);
  // Hiato: una sílaba acaba en vocal y la siguiente empieza en vocal (o en h y vocal)
  let hiato = false, hiatoTilde = false;
  for (let k = 0; k + 1 < silabas.length; k++) {
    const a = silabas[k].toLowerCase(), b = silabas[k + 1].toLowerCase().replace(/^h/, '');
    const fa = a.at(-1) ?? '', ib = b[0] ?? '';
    if (esVocal(fa) && esVocal(ib)) {
      hiato = true;
      if ('íú'.includes(fa) || 'íú'.includes(ib)) hiatoTilde = true;
    }
  }
  return {
    palabra, silabas, tonica, tipo: tipoDe(silabas.length, tonica), final,
    letraFinal: palabra.toLowerCase().slice(grupoFinal(palabra) ? -2 : -1),
    tilde, vocalTilde, diptongo: diptongoEn.some(Boolean), diptongoTonica: diptongoEn[tonica], hiato, hiatoTilde,
  };
}

/**
 * Si la palabra debe llevar tilde por las reglas (generales y del hiato), mirando dónde suena fuerte. Sin las
 * diacríticas: los monosílabos de los bancos no la llevan.
 */
export function tildePorRegla(a: Analisis): boolean {
  if (a.hiatoTilde) return true;
  switch (a.tipo) {
    case 'monosilaba': return false;
    case 'aguda': return a.final === 'vocal' || a.final === 'n' || a.final === 's';
    case 'llana': return !(a.final === 'vocal' || a.final === 'n' || a.final === 's');
    default: return true;
  }
}

/** La palabra en mayúsculas con la sílaba tónica destacada y guiones: «ca-MIÓN». */
export function conTonica(a: Analisis): string {
  return a.silabas.map((s, k) => (k === a.tonica ? s.toUpperCase() : s.toLowerCase())).join('-');
}

/** Las vocales de la sílaba tónica entre las que hay que elegir dónde va la tilde (5.º y 6.º): más de una. */
export function vocalesParaElegir(a: Analisis): number[] {
  const v = vocalesDe(a.silabas[a.tonica]);
  return v.length > 1 ? v : [];
}

/* ── Las reglas de una línea ── */

export type IdRegla =
  | 'mono' | 'mono-dip'
  | 'aguda-vocal' | 'aguda-n' | 'aguda-s' | 'aguda-cons' | 'aguda-y'
  | 'llana-vocal' | 'llana-n' | 'llana-s' | 'llana-cons' | 'llana-y'
  | 'esdrujula' | 'sobresdrujula'
  | 'hiato-cerrada' | 'hiato-abiertas'
  | 'dip-abierta' | 'dip-cerradas' | 'dip-sin'
  | 'plural-pierde' | 'plural-gana' | 'singular-pierde';

export interface Regla { id: IdRegla; texto: string }

const NOMBRE_TIPO: Record<TipoAcento, string> = {
  monosilaba: 'monosílaba', aguda: 'aguda', llana: 'llana', esdrujula: 'esdrújula', sobresdrujula: 'sobresdrújula',
};
const SUENA: Record<TipoAcento, string> = {
  monosilaba: 'la única', aguda: 'la última', llana: 'la penúltima', esdrujula: 'la antepenúltima', sobresdrujula: 'antes de la antepenúltima',
};

/** La primera letra en minúscula (después de dos puntos). */
const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Lo que sale sobre la orilla tras un salto bueno: «¡Aguda! Última sílaba». */
export const CARTEL_TIPO: Record<TipoAcento, { titulo: string; sub: string }> = {
  monosilaba: { titulo: '¡Monosílaba!', sub: 'Una sola sílaba' },
  aguda: { titulo: '¡Aguda!', sub: 'Última sílaba' },
  llana: { titulo: '¡Llana!', sub: 'Penúltima sílaba' },
  esdrujula: { titulo: '¡Esdrújula!', sub: 'Antepenúltima sílaba' },
  sobresdrujula: { titulo: '¡Sobresdrújula!', sub: 'Antes de la antepenúltima' },
};

export const nombreTipo = (t: TipoAcento): string => NOMBRE_TIPO[t];

/** La regla general de la tilde de su tipo y su final, sin el «suena fuerte». */
function reglaGeneral(a: Analisis): Regla {
  const fin = a.final === 'consonante' ? a.letraFinal : a.final;
  switch (a.tipo) {
    case 'monosilaba':
      return a.diptongoTonica
        ? { id: 'mono-dip', texto: 'Una sola sílaba, aunque tenga dos vocales: los monosílabos no llevan tilde.' }
        : { id: 'mono', texto: 'Una sola sílaba: los monosílabos no llevan tilde.' };
    case 'aguda':
      if (a.final === 'vocal') return { id: 'aguda-vocal', texto: 'Aguda acabada en vocal: lleva tilde.' };
      if (a.final === 'n') return { id: 'aguda-n', texto: 'Aguda acabada en n: lleva tilde.' };
      if (a.final === 's') return { id: 'aguda-s', texto: 'Aguda acabada en s: lleva tilde.' };
      if (a.final === 'y') return { id: 'aguda-y', texto: 'Aguda acabada en y: no lleva tilde (la y final cuenta como consonante).' };
      return { id: 'aguda-cons', texto: `Aguda acabada en ${fin}: no lleva tilde.` };
    case 'llana':
      if (a.final === 'vocal') return { id: 'llana-vocal', texto: 'Llana acabada en vocal: no lleva tilde.' };
      if (a.final === 'n') return { id: 'llana-n', texto: 'Llana acabada en n: no lleva tilde.' };
      if (a.final === 's') return { id: 'llana-s', texto: 'Llana acabada en s: no lleva tilde.' };
      if (a.final === 'y') return { id: 'llana-y', texto: 'Llana acabada en y: lleva tilde (la y final cuenta como consonante).' };
      return { id: 'llana-cons', texto: `Llana acabada en ${fin}: lleva tilde.` };
    case 'esdrujula': return { id: 'esdrujula', texto: 'Las esdrújulas llevan tilde siempre.' };
    default: return { id: 'sobresdrujula', texto: 'Las sobresdrújulas llevan tilde siempre.' };
  }
}

/** El tipo con su tilde, corto: «aguda acabada en n, con tilde», «esdrújula, siempre con tilde». */
function breve(a: Analisis): string {
  if (a.tipo === 'esdrujula' || a.tipo === 'sobresdrujula') return `${NOMBRE_TIPO[a.tipo]}, siempre con tilde`;
  const fin = a.final === 'consonante' ? a.letraFinal : a.final;
  return `${NOMBRE_TIPO[a.tipo]} acabada en ${fin}, ${a.tilde ? 'con' : 'sin'} tilde`;
}

/** Dos vocales de un diptongo o un hiato, en minúscula y sin tilde: «io», «ui». */
const sinTildeMin = (s: string) => quitarTildes(s).toLowerCase();

/**
 * La regla que explica la palabra, de una línea (15 palabras como mucho) y en castellano. `singular`: la palabra de
 * la que sale un plural que gana o pierde la tilde («camiones», de «camión»), escrita a mano en el banco.
 */
export function reglaDe(a: Analisis, singular?: string): Regla {
  const T = conTonica(a);
  if (singular) {
    const s = analizar(singular);
    if (a.tilde && !s.tilde) return { id: 'plural-gana', texto: `${T}: es ${NOMBRE_TIPO[a.tipo]}, con tilde. «${singular}» no la lleva.` };
    if (!a.tilde && s.tilde) {
      return a.silabas.length > s.silabas.length
        ? { id: 'plural-pierde', texto: `${T}: llana acabada en s, sin tilde. «${singular}» sí la lleva.` }
        : { id: 'singular-pierde', texto: `${T}: ${minus(reglaGeneral(a).texto)} «${singular}» sí la lleva.` };
    }
  }
  const general = reglaGeneral(a);
  if (a.hiatoTilde) {
    const sil = a.silabas[a.tonica];
    const v = sil[a.vocalTilde] ?? '';
    // La vocal de al lado: la última de la sílaba de antes, si la tónica empieza por la vocal con tilde (o por h y
    // ella), o la primera de la de después
    const antesEnSilaba = sil.slice(0, a.vocalTilde).replace(/h/gi, '');
    const antes = a.silabas[a.tonica - 1]?.at(-1) ?? '';
    const despues = (a.silabas[a.tonica + 1] ?? '').replace(/^h/i, '')[0] ?? '';
    const otra = antesEnSilaba === '' && esVocal(antes) ? antes : esVocal(despues) ? despues : antes;
    return { id: 'hiato-cerrada', texto: `${T}: la ${sinTildeMin(v)} suena fuerte y se separa de la ${sinTildeMin(otra)}. Hiato: lleva tilde.` };
  }
  if (a.tilde && a.diptongoTonica) {
    const sil = a.silabas[a.tonica];
    const vs = vocalesDe(sil).map(i => sil[i]);
    const par = sinTildeMin(vs.join(''));
    const cerradas = vs.every(c => esCerrada(sinTildeMin(c)));
    if (cerradas) return { id: 'dip-cerradas', texto: `${T}: ${NOMBRE_TIPO[a.tipo]}. En ${par}, la tilde va en la segunda vocal.` };
    const v = sinTildeMin(sil[a.vocalTilde] ?? '');
    return { id: 'dip-abierta', texto: `${T}: ${breve(a)}. Diptongo ${par}: la tilde va en la ${v}.` };
  }
  if (a.tipo === 'monosilaba') return { id: general.id, texto: `${T}: ${minus(general.texto)}` };
  if (a.final === 'y') return { id: general.id, texto: `${T}: ${breve(a)}. La y final cuenta como consonante.` };
  if (a.hiato) return { id: 'hiato-abiertas', texto: `${T}: hiato, las vocales se separan. ${general.texto}` };
  if (!a.tilde && a.diptongoTonica) return { id: 'dip-sin', texto: `${T}: diptongo en la sílaba fuerte. ${general.texto}` };
  const fuerte = a.silabas[a.tonica].toUpperCase();
  return { id: general.id, texto: `Suena fuerte ${fuerte}, ${SUENA[a.tipo]}: es ${NOMBRE_TIPO[a.tipo]}. ${general.texto}` };
}

/* ── Rasgos para 1.º y 2.º de Primaria: sílabas trabadas y diptongos ── */

/** Si alguna sílaba empieza por dos consonantes que van juntas (pla, bri, tra): «sílaba trabada». */
export function tieneTrabada(silabas: readonly string[]): boolean {
  return silabas.some(s => {
    const u = unidades(s);
    return u.length >= 3 && !u[0].v && !u[1].v && INSEPARABLES.has(u[0].txt + u[1].txt);
  });
}

/** Los diptongos de la palabra (las vocales de cada sílaba que tiene más de una): «ue», «ia». */
export function diptongosDe(silabas: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of silabas) {
    const v = vocalesDe(s).map(i => s[i].toLowerCase());
    if (/y$/i.test(s) && s.length > 1 && v.length > 0) v.push('y');
    if (v.length > 1) out.push(quitarTildes(v.join('')));
  }
  return out;
}
