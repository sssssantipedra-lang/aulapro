/**
 * Las piezas de «Puzlabras» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 15): todo lo de una palabra, sin la partida.
 *
 * - **El banco** se escribe a mano, una palabra por línea (`leerLinea`): las piezas separadas por `-` (sílabas), `>`
 *   (detrás de un prefijo), `<` (delante de un sufijo) o `+` (entre las dos palabras de una compuesta), el dibujo
 *   (`@id`), `!` si es pieza maestra, las gemelas escritas a mano entre corchetes y, al final, la definición (`= …`).
 * - **Las gemelas** de las reglas de sílaba (vocal, inversa, trabada, qu, gu, gü, m antes de p y b, h, rr, los cortes
 *   del valenciano, diptongos e hiatos) las propone el código por regla (`gemelasPorRegla`), solo si la pieza existe
 *   en otra palabra de la misma lengua (`inventario`) o es un corte de las mismas letras; las de prefijos, sufijos y
 *   compuestas se escriben a mano. Nunca una gemela igual a una pieza buena ni que se diferencie solo en la tilde.
 * - **Unir** (`unir`): en valenciano, una l al final de una pieza y otra al principio de la siguiente dan l·l.
 * - **La mesa** (`mesaDe`): las buenas y las gemelas de los grupos pedidos, como mucho 8, barajadas con semilla; con
 *   «Bordes que ayudan», la primera pieza lleva el borde izquierdo recto y la última el derecho, y cada gemela copia
 *   los bordes de la pieza a la que imita.
 * - **Comprobar** (`comprobar`): la **secuencia de piezas**, no la palabra unida (gui-ta-rra y gui-tar-ra tienen las
 *   mismas letras). Dice la primera pieza que no va, qué queda fijo delante y la regla, que se elige por la etiqueta
 *   de la gemela usada, por la falta o la sobra de piezas o por el orden; si lo montado es otra palabra que existe,
 *   también lo dice.
 * Todo es puro. Las sílabas, las comprueba el código (`silabear` y `silabesVa`), pero el banco manda.
 */
import { azarConSemilla } from './azar';
import type { ItemBanco } from './bancos';
import { quitarTildes, silabear } from './silabas';
import { silabesVa } from './silabesVa';

export type LenguaPuzle = 'es' | 'va';
export type ClasePuzle = 'silabas' | 'morfemas';
export type ParteMorfema = 'prefijo' | 'raiz' | 'sufijo' | 'palabra';

export type IdRegla =
  | 'existe' | 'orden' | 'falta' | 'sobra' | 'sitio'
  | 'vocal' | 'inversa' | 'trabada' | 'mixta' | 'coda'
  | 'qu' | 'qua' | 'gu' | 'gu-dieresis' | 'm-pb' | 'h' | 'rr-vocales' | 'corte-rr-es'
  | 'corte-rr-va' | 'corte-ss' | 'corte-tx' | 'corte-tg' | 'ny' | 'll'
  | 'diptongo' | 'hiato' | 'diftong' | 'hiat' | 'dieresi' | 'ix'
  | 'prefijo' | 'sufijo' | 'im-pb' | 'compuesta';

export interface Gemela {
  /** Como se ve en la pieza. */
  texto: string;
  regla: IdRegla;
  /** La pieza buena a la que imita (copia sus bordes). */
  imita: number;
  /** El grupo: las gemelas de un corte van juntas (TA y RRA, para montar «gui-ta-rra»). */
  grupo: number;
  /** En las de morfemas, el sentido de la glosa («ero*»: lo que guarda algo). */
  sentido?: string;
}

export interface PalabraPuzle extends ItemBanco {
  lengua: LenguaPuzle;
  /** Bien escrita, como queda al final (en valenciano, con la l·l). */
  palabra: string;
  /** Las buenas, en orden, como se ven. */
  piezas: readonly string[];
  clase: ClasePuzle;
  partes?: readonly ParteMorfema[];
  /** El sentido de cada pieza para su glosa («ero*»), en morfemas. */
  sentidos?: readonly string[];
  dibujo?: string;
  definicion?: string;
  gemelas: readonly Gemela[];
  maestra: boolean;
  /** Anagrama: sin gemelas, la trampa es el orden y solo decide la pista. */
  anagrama: boolean;
  /** De las que suelen fallarse: tarjeta al acertar a la primera. */
  trampa: boolean;
}

/* ── Unir y partir ── */

/** Une las piezas: en valenciano, l + l entre dos piezas da l·l. */
export function unir(piezas: readonly string[], lengua: LenguaPuzle): string {
  let out = '';
  for (const p of piezas) {
    if (lengua === 'va' && /l$/i.test(out) && /^l/i.test(p)) out += '·';
    out += p;
  }
  return out;
}

/** Las sílabas de una palabra en su lengua (el código comprueba la columna escrita a mano). */
export const silabasDe = (palabra: string, lengua: LenguaPuzle): string[] => (lengua === 'es' ? silabear(palabra) : silabesVa(palabra));

/** Las letras de unas piezas, sin tildes ni punto volat, para saber si un corte usa las mismas. */
export const letrasDe = (s: string): string => quitarTildes(s.toLowerCase()).replace(/[·\-<>+]/g, '').replace(/[àè]/g, c => (c === 'à' ? 'a' : 'e')).replace(/ò/g, 'o');

/* ── Leer el banco ── */

export interface LineaBanco {
  piezas: string[];
  partes?: ParteMorfema[];
  sentidos?: string[];
  dibujo?: string;
  definicion?: string;
  maestra: boolean;
  anagrama: boolean;
  /** Las gemelas escritas a mano: su texto, si es de prefijo (`im>`), de sufijo (`<ista`) o de compuesta (`lava+`). */
  manuales: { texto: string; parte?: ParteMorfema; sentido?: string; imita?: number; segunda?: boolean }[];
}

/** Una línea del banco: `gui-ta-rra @mus-guitarra ! [gi] = Instrumento de cuerda.` */
export function leerLinea(linea: string): LineaBanco {
  let resto = linea.trim();
  let definicion: string | undefined;
  const igual = resto.indexOf('=');
  if (igual >= 0) { definicion = resto.slice(igual + 1).trim(); resto = resto.slice(0, igual).trim(); }
  const manuales: LineaBanco['manuales'] = [];
  resto = resto.replace(/\[([^\]]*)\]/g, (_, dentro: string) => {
    for (const g of dentro.split(/\s+/).filter(Boolean)) {
      const [cuerpo, imita] = g.split('@');
      const parte: ParteMorfema | undefined = cuerpo.endsWith('>') ? 'prefijo' : cuerpo.startsWith('<') ? 'sufijo' : cuerpo.endsWith('+') ? 'palabra' : cuerpo.startsWith('+') ? 'palabra' : undefined;
      const limpio = cuerpo.replace(/[<>+]/g, '');
      const [texto, sentido] = limpio.split('*');
      manuales.push({
        texto, ...(parte ? { parte } : {}), ...(limpio.includes('*') ? { sentido: `${texto}*${sentido}` } : {}),
        ...(imita !== undefined ? { imita: Number(imita) } : {}), ...(cuerpo.startsWith('+') ? { segunda: true } : {}),
      });
    }
    return ' ';
  });
  const fichas = resto.split(/\s+/).filter(Boolean);
  const espec = fichas[0] ?? '';
  const dibujo = fichas.find(f => f.startsWith('@'))?.slice(1);
  const maestra = fichas.includes('!');
  const anagrama = fichas.includes('~');
  // Las piezas y, en morfemas, de qué tipo es cada una
  const trozos = espec.split(/([-<>+])/);
  const piezas: string[] = [];
  const seps: string[] = [];
  for (let k = 0; k < trozos.length; k++) {
    if (k % 2 === 0) piezas.push(trozos[k]); else seps.push(trozos[k]);
  }
  const morfemas = seps.some(x => x !== '-');
  let partes: ParteMorfema[] | undefined;
  let sentidos: string[] | undefined;
  if (morfemas) {
    partes = piezas.map((_, k) => {
      const antes = seps[k - 1], despues = seps[k];
      if (despues === '>') return 'prefijo';
      if (antes === '<') return 'sufijo';
      if (antes === '+' || despues === '+') return 'palabra';
      return 'raiz';
    });
    sentidos = piezas.map(p => p);
    for (let k = 0; k < piezas.length; k++) {
      if (piezas[k].includes('*')) { sentidos[k] = piezas[k]; piezas[k] = piezas[k].replace(/\*.*$/, ''); }
    }
  }
  return { piezas, ...(partes ? { partes, sentidos } : {}), ...(dibujo ? { dibujo } : {}), ...(definicion ? { definicion } : {}), maestra, anagrama, manuales };
}

/* ── Las sílabas por dentro ── */

const VOCAL = /[aeiouàèéíòóúïüáé]/;
const esV = (c: string | undefined) => !!c && VOCAL.test(c);

/** Ataque, núcleo y coda de una sílaba en minúscula (qu, gu, gü y ny, ll, ch, rr cuentan como una consonante). */
export function partesDeSilaba(s: string): { ataque: string; nucleo: string; coda: string } {
  const m = s.toLowerCase().match(/^((?:qu|gu(?=[eiéíè])|gü|q|ch|ll|rr|ny|[^aeiouàèéíòóúïüáé])*)([aeiouàèéíòóúïüáé]*)(.*)$/);
  if (!m) return { ataque: s, nucleo: '', coda: '' };
  // «qua», «gua»: la u forma parte del ataque (diptongo creciente tras q o g)
  let [, ataque, nucleo] = m;
  if (/^(q|g)$/.test(ataque) && /^[uü][aoàò]/.test(nucleo)) { ataque += nucleo[0]; nucleo = nucleo.slice(1); }
  return { ataque, nucleo, coda: m[3] };
}

/** Una sílaba directa: consonante (una) y una vocal, o una vocal sola. */
export function esDirecta(s: string): boolean {
  const p = partesDeSilaba(s);
  return p.coda === '' && p.nucleo.length === 1 && !/^(..)/.test(p.ataque.replace(/^(qu|gu|gü|ch|ll|rr|ny)$/, 'x'));
}

const GRUPOS = new Set(['pl', 'bl', 'cl', 'gl', 'fl', 'pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr']);
/** Trabada: empieza por dos consonantes que van juntas (pla, bri). */
export const esTrabada = (s: string): boolean => GRUPOS.has(s.toLowerCase().slice(0, 2));
/** Inversa: vocal y una consonante (al, is, en). */
export const esInversa = (s: string): boolean => /^[aeiouàèéíòóú][bcdfgjklmnprstvxz]$/i.test(s);

/* ── Las gemelas por regla ── */

const VOCALES_CAMBIO = ['a', 'e', 'i', 'o', 'u'];
const CON_TILDE: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
const TILDE_VA: Record<string, string> = { a: 'à', e: 'è', i: 'í', o: 'ò', u: 'ú' };

/**
 * Una propuesta de gemela antes de elegir: el grupo de piezas y su regla. Una pieza del grupo puede llevar su propia
 * regla (la «ro» de per + ro: sola, con pe, es la de la rr entre vocales).
 */
export interface Propuesta { piezas: { texto: string; imita: number; regla?: IdRegla }[]; regla: IdRegla }

/** Un número estable a partir de un texto (para ordenar las propuestas sin azar). */
function huella(s: string): number {
  let h = 2166136261;
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/**
 * Las gemelas de vocal cambiada de una sílaba (sin tocar c, g, qu ni gu delante de e o i: cambiaría el sonido). En la
 * última sílaba no se cambian a, o y e entre ellas: daría el femenino o el masculino de la misma palabra (pe-rro y
 * pe-rra, co-ci-ne-ro y co-ci-ne-ra), que el dibujo no distingue.
 */
function deVocal(s: string, j: number, lengua: LenguaPuzle, ultima = false): Propuesta[] {
  const p = partesDeSilaba(s);
  if (p.nucleo.length !== 1) return [];
  const v = quitarTildes(p.nucleo).replace(/[àè]/, c => (c === 'à' ? 'a' : 'e')).replace('ò', 'o');
  const tilde = p.nucleo !== v;
  if (/^(qu|gu|gü|q)$/.test(p.ataque)) return [];
  // Con c y g, solo dentro de a, o, u (o de e, i): cambiar de grupo cambiaría el sonido (ca y ce)
  const fuerte = /^[cg]$/.test(p.ataque);
  const out: Propuesta[] = [];
  for (const w of VOCALES_CAMBIO) {
    if (w === v) continue;
    if (fuerte && /[ei]/.test(w) !== /[ei]/.test(v)) continue;
    if (ultima && /[aoe]/.test(w) && /[aoe]/.test(v)) continue;
    const nueva = tilde ? (lengua === 'es' ? CON_TILDE : TILDE_VA)[w] : w;
    out.push({ piezas: [{ texto: p.ataque + nueva + p.coda, imita: j }], regla: 'vocal' });
  }
  return out;
}

/**
 * Las propuestas de gemela de una palabra, por regla (aún sin mirar si existen): cada una con su grupo de piezas. El
 * orden es el de la familia del foco primero y la vocal al final.
 */
export function propuestasDe(piezas: readonly string[], lengua: LenguaPuzle): Propuesta[] {
  const out: Propuesta[] = [];
  const low = piezas.map(x => x.toLowerCase());
  const n = low.length;
  for (let j = 0; j < n; j++) {
    const s = low[j], sig = low[j + 1], ant = low[j - 1];
    // Trabada desordenada: pla → pal (solo trabada con una vocal y sin coda); el error típico, con las mismas letras
    const pt = partesDeSilaba(s);
    if (esTrabada(s) && pt.nucleo.length === 1 && pt.coda === '') out.push({ piezas: [{ texto: s[0] + pt.nucleo + s[1], imita: j }], regla: 'trabada' });
    // Mixta al revés: car → cra, tor → tro (la r o la l va detrás de la vocal, no pegada a la consonante)
    if (pt.coda.length === 1 && /^[lr]$/.test(pt.coda) && pt.nucleo.length === 1 && pt.ataque.length === 1 && GRUPOS.has(pt.ataque + pt.coda)) {
      out.push({ piezas: [{ texto: pt.ataque + pt.coda + pt.nucleo, imita: j }], regla: 'mixta' });
    }
    // Sílaba mixta sin su consonante final: bot → bo, lot → lo (se oye; hay que escribirla)
    if (pt.coda.length === 1 && /^[bcdfgjklmnprstxz]$/.test(pt.coda) && pt.nucleo.length === 1 && pt.ataque.length > 0) {
      out.push({ piezas: [{ texto: s.slice(0, -1), imita: j }], regla: 'coda' });
    }
    // Inversa: is → si
    if (esInversa(s)) out.push({ piezas: [{ texto: s[1] + s[0], imita: j }], regla: 'inversa' });
    // qu → c delante de e o i; qua → cua
    if (/^qu[eiéíè]/.test(s)) out.push({ piezas: [{ texto: `c${s.slice(2)}`, imita: j }], regla: 'qu' });
    if (lengua === 'va' && /^qua/.test(s)) out.push({ piezas: [{ texto: `cua${s.slice(3)}`, imita: j }], regla: 'qua' });
    // gu → g delante de e o i; gü → gu
    if (/^gu[eiéíè]/.test(s)) out.push({ piezas: [{ texto: `g${s.slice(2)}`, imita: j }], regla: 'gu' });
    if (/^gü[eiéíè]/.test(s)) out.push({ piezas: [{ texto: `gu${s.slice(2)}`, imita: j }], regla: 'gu-dieresis' });
    // m delante de p y b: cam → can
    if (/m$/.test(s) && sig && /^[pb]/.test(sig)) out.push({ piezas: [{ texto: `${s.slice(0, -1)}n`, imita: j }], regla: 'm-pb' });
    // h que no suena: he → e (solo en castellano)
    if (lengua === 'es' && j === 0 && /^h[aeiouáéíóú]/.test(s)) out.push({ piezas: [{ texto: s.slice(1), imita: j }], regla: 'h' });
    if (lengua === 'es' && /^rr/.test(s) && ant) {
      // pe-rro: el corte per + ro, en un grupo (las dos mitades a la vista); la «ro», con pe, da «pero»
      out.push({ piezas: [{ texto: `${ant}r`, imita: j - 1 }, { texto: s.slice(1), imita: j, regla: 'rr-vocales' }], regla: 'corte-rr-es' });
      out.push({ piezas: [{ texto: s.slice(1), imita: j }], regla: 'rr-vocales' });
    }
    if (lengua === 'va' && sig) {
      // Los dígrafos que se separan: tar-ra → ta-rra, bas-sa → ba-ssa, cot-xe → co-txe, met-ge → me-tge, plat-ja → pla-tja
      const corte = (fin: RegExp, ini: RegExp, regla: IdRegla) => {
        if (fin.test(s) && ini.test(sig)) out.push({ piezas: [{ texto: s.slice(0, -1), imita: j }, { texto: s.slice(-1) + sig, imita: j + 1 }], regla });
      };
      corte(/r$/, /^r/, 'corte-rr-va');
      corte(/s$/, /^s/, 'corte-ss');
      corte(/t$/, /^x/, 'corte-tx');
      corte(/t$/, /^[gj]/, 'corte-tg');
      // ny y ll que no se separan: ta-nya → tan-ya; u-lle → ul-le
      if (/^ny/.test(sig) && !/[^aeiouàèéíòóú]$/.test(s)) out.push({ piezas: [{ texto: `${s}n`, imita: j }, { texto: sig.slice(1), imita: j + 1 }], regla: 'ny' });
      if (/^ll/.test(sig) && !/[^aeiouàèéíòóú]$/.test(s)) out.push({ piezas: [{ texto: `${s}l`, imita: j }, { texto: sig.slice(1), imita: j + 1 }], regla: 'll' });
    }
    // Diptongo partido: vión → vi + ón (castellano); tau → ta + u, ai → a + i (valenciano). En valenciano, la «ig» final
    // es un dígrafo (es-toig: un solo so), no un diptongo: no se parte
    const nuc = pt.nucleo;
    if (nuc.length === 2 && !(lengua === 'va' && /i$/.test(nuc) && pt.coda === 'g')) {
      const corteEn = s.indexOf(nuc) + 1;
      const regla: IdRegla = lengua === 'es' ? 'diptongo' : /i$/.test(nuc) && (sig?.startsWith('x') || /^x/.test(pt.coda)) ? 'ix' : 'diftong';
      out.push({ piezas: [{ texto: s.slice(0, corteEn), imita: j }, { texto: s.slice(corteEn), imita: j }], regla });
    }
    // Hiato juntado: le + ón → león; dri + a → dria; cre + ï → creï. Nunca en una palabra de dos piezas (le-ón, rí-o,
    // ve-í): la pieza juntada sería la palabra entera bien escrita, y la mesa daría la respuesta
    if (sig && n > 2 && esV(s[s.length - 1]) && esV(sig[0])) {
      const regla: IdRegla = lengua === 'es' ? 'hiato' : /^[ïü]/.test(sig) ? 'dieresi' : 'hiat';
      out.push({ piezas: [{ texto: s + sig, imita: j }], regla });
    }
  }
  // La vocal cambiada, al final y de sílabas distintas
  const vocales: Propuesta[] = [];
  for (let j = 0; j < n; j++) vocales.push(...deVocal(low[j], j, lengua, j === n - 1));
  vocales.sort((a, b) => huella(low.join('') + a.piezas[0].texto) - huella(low.join('') + b.piezas[0].texto));
  return [...out, ...vocales];
}

/** Las familias de regla que trabaja cada foco: las gemelas de esas reglas van primero. */
export const FAMILIAS: Readonly<Record<string, readonly IdRegla[]>> = {
  directas: ['vocal'],
  trabadas: ['trabada', 'mixta', 'inversa', 'coda', 'vocal'],
  largas: ['trabada', 'mixta', 'inversa', 'vocal'],
  ortografia: ['qu', 'qua', 'gu', 'gu-dieresis', 'm-pb', 'h', 'corte-rr-es', 'rr-vocales', 'corte-rr-va', 'corte-ss', 'corte-tx', 'corte-tg', 'ny', 'll', 'vocal'],
  vocales: ['diptongo', 'hiato', 'diftong', 'hiat', 'dieresi', 'ix', 'vocal'],
};

/** Si la pieza «existe» en la lengua: está en el inventario (sílabas o morfemas de otras palabras). */
export type Inventario = ReadonlySet<string>;

/** Las reglas cuyas gemelas son un corte de las mismas letras (gui-tar-ra, pe-on, vi-ón): no se mira el inventario. */
export const esCorte = (r: IdRegla): boolean => /^corte|^(ny|ll|diptongo|hiato|diftong|hiat|dieresi|ix)$/.test(r);
/**
 * Las que no necesitan existir en otra palabra: los cortes, la trabada o la mixta desordenadas (las mismas letras) y la
 * sílaba sin su consonante final (bot y bo: siempre se puede decir).
 */
export const sinInventario = (r: IdRegla): boolean => esCorte(r) || r === 'trabada' || r === 'mixta' || r === 'coda';

/**
 * Las palabras malsonantes que una mesa nunca puede formar (revisión del 1-12-2026, castellano y valenciano): con las
 * gemelas de vocal se podían montar MA·RI·CAS (maracas), PU·TOS (zapatos), PE·NE (peine), ZO·RRA (pizarra) o CO-NYA
 * (canya). Se comparan sin tildes y en minúscula con cada tramo seguido de piezas (de una a tres).
 */
export const MALSONANTES: Readonly<Record<LenguaPuzle, ReadonlySet<string>>> = {
  es: new Set(`porro porros porra porras zorra zorras puto puta putos putas puton marica maricas maricon pene penes teta
    tetas culo culos pedo pedos mierda mierdas cono conos polla pollas cojon cojones cojone cabron cabrona capullo idiota
    imbecil gilipollas subnormal caga cago cagar meo mear follar`.split(/\s+/).filter(Boolean)),
  va: new Set(`conya cony conys cul culs merda merdes puta puto putes putos polla pollas collons collo pet pets cagar caga
    cague pixa pixar pixo fotre cabro cabrona idiota imbecil gilipolles`.split(/\s+/).filter(Boolean)),
};

const sinMarcas = (s: string): string => letrasDe(s).replace(/ï/g, 'i').replace(/ü/g, 'u');

/** Si alguna secuencia seguida de piezas (de una a tres) forma una palabra malsonante. */
export function tieneMalsonante(piezas: readonly string[], lengua: LenguaPuzle): boolean {
  const lista = MALSONANTES[lengua];
  for (let a = 0; a < piezas.length; a++) {
    for (let b = a + 1; b <= Math.min(piezas.length, a + 3); b++) {
      if (lista.has(sinMarcas(piezas.slice(a, b).join('')))) return true;
    }
  }
  return false;
}

/** Si con estas piezas, en cualquier orden y de una a tres seguidas, se puede montar una malsonante con alguna de `nuevas`. */
export function formaMalsonante(todas: readonly string[], nuevas: readonly string[], lengua: LenguaPuzle): boolean {
  const lista = MALSONANTES[lengua];
  const n = todas.length;
  const usa = (xs: readonly string[]) => xs.some(x => nuevas.includes(x));
  for (let a = 0; a < n; a++) {
    if (usa([todas[a]]) && lista.has(sinMarcas(todas[a]))) return true;
    for (let b = 0; b < n; b++) {
      if (b === a) continue;
      if (usa([todas[a], todas[b]]) && lista.has(sinMarcas(todas[a] + todas[b]))) return true;
      for (let c = 0; c < n; c++) {
        if (c === a || c === b) continue;
        if (usa([todas[a], todas[b], todas[c]]) && lista.has(sinMarcas(todas[a] + todas[b] + todas[c]))) return true;
      }
    }
  }
  return false;
}

/**
 * Elige las gemelas de una palabra de sílabas: primero las de la familia de su foco, después las de vocal; solo las
 * que existen en otra palabra (salvo las de las mismas letras: cortes, trabadas y mixtas desordenadas), sin repetir
 * pieza ni pisar una buena, sin que con las de la mesa se pueda montar una palabra malsonante, y como mucho `max`
 * grupos.
 */
export function gemelasPorRegla(piezas: readonly string[], lengua: LenguaPuzle, foco: string, inventario: Inventario, max = 3): Gemela[] {
  const familia = FAMILIAS[foco] ?? ['vocal'];
  const buenas = new Set(piezas.map(p => p.toLowerCase()));
  const buenasSinTilde = new Set(piezas.map(p => letrasDe(p)));
  const props = propuestasDe(piezas, lengua).filter(x => familia.includes(x.regla));
  const orden = [...props].sort((a, b) => familia.indexOf(a.regla) - familia.indexOf(b.regla));
  const out: Gemela[] = [];
  const usadas = new Set<string>();
  const posiciones = new Set<number>();
  let grupo = 0;
  // Primero, una por posición; después, lo que quede
  for (const vuelta of [0, 1]) {
    for (const p of orden) {
      if (grupo >= max) break;
      const textos = p.piezas.map(x => x.texto);
      if (textos.some(t => buenas.has(t) || usadas.has(t))) continue;
      if (p.piezas.some(x => buenasSinTilde.has(letrasDe(x.texto)) && !buenas.has(x.texto) && x.texto.length > 1 && !esCorte(p.regla))) continue;
      // Que exista en otra palabra de la lengua (las de las mismas letras, no hace falta)
      if (!sinInventario(p.regla) && textos.some(t => !inventario.has(t))) continue;
      if (formaMalsonante([...buenas, ...usadas, ...textos], textos, lengua)) continue;
      const pos = p.piezas[0].imita;
      if (vuelta === 0 && posiciones.has(pos) && p.regla === 'vocal') continue;
      posiciones.add(pos);
      for (const x of p.piezas) { out.push({ texto: x.texto, regla: x.regla ?? p.regla, imita: x.imita, grupo }); usadas.add(x.texto); }
      grupo++;
    }
  }
  return out;
}

/* ── La mesa ── */

export type Borde = 'recto' | 'encaje';

export interface PiezaMesa {
  /** Su número en la mesa (estable durante la palabra). */
  id: number;
  texto: string;
  /** La posición que ocupa si es buena; -1, gemela. */
  buena: number;
  /** El índice de la gemela en `item.gemelas`; -1, buena. */
  gemela: number;
  izq: Borde;
  der: Borde;
  /** Un poco girada en la mesa (grados). */
  giro: number;
}

/** Cuántos grupos de gemelas como mucho caben: la mesa tiene 8 piezas. */
export const MAX_MESA = 8;

/**
 * La mesa de una palabra: las buenas y las gemelas de los primeros `grupos` grupos (las que quepan en 8), barajadas
 * con la semilla. Con `bordes`, solo la primera buena y lo que la imita llevan el borde izquierdo recto: con el derecho
 * de la última también recto, en las palabras de dos y tres piezas el orden saldría de la forma, sin leer.
 */
export function mesaDe(item: Pick<PalabraPuzle, 'piezas' | 'gemelas' | 'anagrama'>, grupos: number, semilla: number, bordes: boolean): PiezaMesa[] {
  const n = item.piezas.length;
  const elegidas: number[] = [];
  let total = n;
  for (let g = 0; g < grupos; g++) {
    const suyas = item.gemelas.map((x, k) => [x, k] as const).filter(([x]) => x.grupo === g);
    if (suyas.length === 0 || total + suyas.length > MAX_MESA) break;
    for (const [, k] of suyas) elegidas.push(k);
    total += suyas.length;
  }
  // Sin gemelas (un anagrama), los bordes darían la respuesta: no se ponen
  const conBordes = bordes && elegidas.length > 0 && !item.anagrama;
  const borde = (pos: number): [Borde, Borde] => [conBordes && pos === 0 ? 'recto' : 'encaje', 'encaje'];
  const piezas: Omit<PiezaMesa, 'id' | 'giro'>[] = [
    ...item.piezas.map((t, k) => { const [izq, der] = borde(k); return { texto: t, buena: k, gemela: -1, izq, der }; }),
    ...elegidas.map(k => { const g = item.gemelas[k]; const [izq, der] = borde(g.imita); return { texto: g.texto, buena: -1, gemela: k, izq, der }; }),
  ];
  const az = azarConSemilla(semilla);
  // Barajar, y que la buena no quede en su orden
  for (let intento = 0; intento < 6; intento++) {
    for (let k = piezas.length - 1; k > 0; k--) { const j = Math.floor(az.azar() * (k + 1)); [piezas[k], piezas[j]] = [piezas[j], piezas[k]]; }
    const enOrden = piezas.filter(p => p.buena >= 0).every((p, k, xs) => k === 0 || xs[k - 1].buena < p.buena);
    if (!enOrden || n < 2) break;
  }
  return piezas.map((p, id) => ({ ...p, id, giro: Math.round((az.azar() * 2 - 1) * 7) }));
}

/* ── Comprobar ── */

export interface Veredicto {
  bien: boolean;
  /** La primera pieza que no va (o el largo de la tira si solo falta algo). */
  k: number;
  regla: IdRegla | null;
  /** Lo montado es otra palabra que existe. */
  otra: string | null;
  /** La gemela que se puso en `k`, si fue una gemela. */
  gemela: Gemela | null;
  /** Con `falta` o `sobra`: cuántas piezas faltan o sobran. */
  cuantas?: number;
}

/**
 * Comprueba la tira (los textos de sus piezas, en orden) contra las buenas: la secuencia, no las letras. `existe`
 * dice si una palabra (en minúscula) existe en la lengua.
 *
 * - Una gemela en el sitio que imita da la regla de su etiqueta; en otro sitio, la regla `sitio` (TI·LO·TA por
 *   PE·LO·TA: «ahí va PE», no la vocal de TA).
 * - La mitad de un corte sin su pareja al lado no es el corte: es una pieza fuera de su sitio, regla `sitio` (PER·RRO
 *   no ha separado ninguna rr: «ahí va PE, no PER»; GA-LI-NA: «ací va LLI, no LI»).
 * - Una pieza de más detrás de la palabra entera es la sobra, aunque sea una gemela.
 */
export function comprobar(item: Pick<PalabraPuzle, 'piezas' | 'gemelas' | 'lengua' | 'palabra'>, tira: readonly string[], existe: (p: string) => boolean): Veredicto {
  const buenas = item.piezas;
  const n = buenas.length;
  let k = 0;
  while (k < tira.length && k < n && tira[k] === buenas[k]) k++;
  if (k === n && tira.length === n) return { bien: true, k: n, regla: null, otra: null, gemela: null };
  const unida = unir(tira, item.lengua).toLowerCase();
  const otra = tira.length > 0 && unida !== item.palabra.toLowerCase() && existe(unida) ? unida : null;
  const cuantas = Math.abs(tira.length - n);
  /** Si la gemela de un corte tiene a su pareja al lado, en su orden (las demás, siempre). */
  const conPareja = (g: Gemela, en: number): boolean => {
    if (!esCorte(g.regla)) return true;
    const grupo = item.gemelas.filter(x => x.grupo === g.grupo);
    if (grupo.length < 2) return true;
    const desde = en - grupo.indexOf(g);
    return grupo.every((x, j) => tira[desde + j] === x.texto);
  };
  const gemela = k < tira.length ? item.gemelas.find(g => g.texto === tira[k]) ?? null : null;
  if (gemela && k < n) {
    if (!conPareja(gemela, k)) return { bien: false, k, regla: otra ? 'existe' : 'sitio', otra, gemela };
    if (gemela.imita !== k && !esCorte(gemela.regla)) return { bien: false, k, regla: 'sitio', otra, gemela };
    return { bien: false, k, regla: gemela.regla, otra, gemela };
  }
  // Las mismas letras con otro corte (gui-tar-ra): la regla de una gemela de corte que esté en la tira con su pareja
  if (tira.length !== n || k < tira.length) {
    const j = tira.findIndex((t, jj) => jj >= k && item.gemelas.some(g => g.texto === t && esCorte(g.regla) && conPareja(g, jj)));
    const corte = j >= 0 ? item.gemelas.find(g => g.texto === tira[j]) ?? null : null;
    if (corte) return { bien: false, k, regla: corte.regla, otra, gemela: corte };
  }
  if (tira.length < n && k === tira.length) return { bien: false, k, regla: 'falta', otra, gemela: null, cuantas };
  if (tira.length > n && k === n) return { bien: false, k, regla: 'sobra', otra, gemela: null, cuantas };
  if (tira.length < n && tira.every(t => buenas.includes(t)) && otra === null) return { bien: false, k, regla: 'falta', otra, gemela: null, cuantas };
  if (tira.length > n && otra === null) return { bien: false, k, regla: 'sobra', otra, gemela: null, cuantas };
  return { bien: false, k, regla: otra ? 'existe' : 'orden', otra, gemela: null };
}

/**
 * Lo que se ve en «Así pone»: las piezas separadas por puntos medios (PAL·TA·NO) en castellano y por guiones en
 * valenciano (PA-PA-LLO-NA), donde el punt volat es ortográfico: solo forma la ela geminada (pel·lícula).
 */
export const asiPone = (tira: readonly string[], lengua: LenguaPuzle = 'es'): string => tira.join(lengua === 'va' ? '-' : '·');
