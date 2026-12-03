/**
 * La tilde dentro de una frase, para el ESO de «Saltasílabas» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 3,
 * «Frases»): de una frase **bien escrita** saca sus palabras, cuáles llevan tilde y en qué vocal, y la regla de una
 * línea que explica cada una (en castellano, que es lo que se enseña). Puro, sin datos del banco.
 *
 * - `analizarFrase`: las palabras, una por piedra (con sus signos pegados: «¿Tú», «sí.»), la frase sin tildes (lo que
 *   se ve en las piedras), cuántas tildes lleva, la **familia** de su regla (diacrítica, pregunta o exclamación,
 *   -mente, general o ninguna) y la palabra trampa que el banco marca entre corchetes («[tu] libro»).
 * - `reglaDePalabra`: por qué esa palabra lleva tilde o no la lleva **en esa frase**: las diacríticas (tú y tu, él y
 *   el, mí y mi, sí y si, sé y se, té y te, dé y de, más, aún y aun), los interrogativos y exclamativos (directos o
 *   indirectos, por los signos de la frase), «por qué», «porque» y «porqué», los adverbios en -mente (conservan la
 *   tilde del adjetivo), «ti» y los demostrativos neutros, y para lo demás, la regla general de `silabas.ts`.
 * - Las palabras compuestas y los adverbios en -mente sueltos (la «Mezcla» de 3.º y 4.º de ESO): `reglaCompuesto` y
 *   `reglaMente`.
 */
import { analizar, conTonica, nombreTipo, quitarTildes, reglaDe, type Analisis } from './silabas';

/** De qué va la regla principal de la frase: con ella se emparejan las de los dos equipos (el molde). */
export type FamiliaFrase = 'mente' | 'pregunta' | 'diacritica' | 'general' | 'ninguna';

export interface PalabraFrase {
  /** Como está escrita en la frase, con sus signos: «¿Tú». */
  texto: string;
  /** Solo las letras: «Tú». */
  limpia: string;
  /** Lo que se ve en la piedra: el texto sin tildes («¿Tu»). */
  sinTilde: string;
  /** Si lleva tilde. */
  tilde: boolean;
  /** Dónde va la tilde dentro de `texto` (índice de letra), o -1. */
  vocal: number;
  /** La palabra que el banco marca como trampa (de las que suelen fallarse). */
  trampa: boolean;
}

export interface FraseAnalizada {
  /** La frase bien escrita, sin las marcas del banco. */
  texto: string;
  palabras: readonly PalabraFrase[];
  tildes: number;
  familia: FamiliaFrase;
  /** El índice de la palabra trampa, o -1. */
  trampa: number;
}

export interface ReglaFrase { id: string; texto: string }

const SIGNOS = /[¿?¡!,.;:«»"()]/g;
const CON_TILDE = /[áéíóúÁÉÍÓÚ]/;

/** Minúsculas y sin signos: la palabra para buscarla en las tablas. */
export const normal = (s: string): string => s.replace(SIGNOS, '').toLocaleLowerCase('es');

/** Las diacríticas de una sílaba: la forma con tilde, la que no la lleva y por qué. */
export const DIACRITICAS: Readonly<Record<string, { con: string; sin: string; porCon: string; porSin: string }>> = {
  tu: { con: 'tú', sin: 'tu', porCon: '«tú» es pronombre personal: lleva tilde.', porSin: '«tu» es posesivo (tu libro): sin tilde.' },
  el: { con: 'él', sin: 'el', porCon: '«él» es pronombre personal: lleva tilde.', porSin: '«el» es artículo (el libro): sin tilde.' },
  mi: { con: 'mí', sin: 'mi', porCon: '«mí» es pronombre (para mí, a mí): lleva tilde.', porSin: '«mi» es posesivo (mi casa): sin tilde.' },
  si: { con: 'sí', sin: 'si', porCon: '«sí» afirma (o es pronombre: en sí): lleva tilde.', porSin: '«si» es condicional o pregunta (si quieres): sin tilde.' },
  se: { con: 'sé', sin: 'se', porCon: '«sé» es del verbo saber (o ser: sé amable): lleva tilde.', porSin: '«se» es pronombre (se lo dije): sin tilde.' },
  te: { con: 'té', sin: 'te', porCon: '«té» es la bebida: lleva tilde.', porSin: '«te» es pronombre (te llamo): sin tilde.' },
  de: { con: 'dé', sin: 'de', porCon: '«dé» es del verbo dar: lleva tilde.', porSin: '«de» es preposición (de casa): sin tilde.' },
  mas: { con: 'más', sin: 'mas', porCon: '«más» indica cantidad o comparación: lleva tilde.', porSin: '«mas» significa «pero»: sin tilde.' },
  aun: { con: 'aún', sin: 'aun', porCon: '«aún» significa «todavía»: lleva tilde.', porSin: '«aun» significa «incluso»: sin tilde.' },
};

/** Los interrogativos y exclamativos (sin tilde, la forma que no pregunta). */
export const INTERROGATIVOS: ReadonlySet<string> = new Set([
  'que', 'quien', 'quienes', 'como', 'cuando', 'donde', 'adonde', 'cual', 'cuales', 'cuanto', 'cuanta', 'cuantos', 'cuantas',
]);

/** Los que nunca llevan tilde aunque se parezcan a otros. */
const NUNCA: Readonly<Record<string, string>> = {
  ti: '«ti» nunca lleva tilde: no hay otro «ti» del que distinguirlo.',
  esto: '«esto» nunca lleva tilde.',
  eso: '«eso» nunca lleva tilde.',
  aquello: '«aquello» nunca lleva tilde.',
};

/** Si es un adverbio en -mente (su adjetivo tiene al menos tres letras). */
export const esMente = (palabra: string): boolean => /^[a-záéíóúüñ]{3,}mente$/i.test(palabra.replace(SIGNOS, '')) && !/^(de|cle)mente$/i.test(palabra.replace(SIGNOS, ''));

/** El adjetivo de un adverbio en -mente. */
export const adjetivoDe = (adverbio: string): string => adverbio.replace(SIGNOS, '').replace(/mente$/i, '');

/** La regla de un adverbio en -mente: conserva la tilde del adjetivo, o no la lleva. */
export function reglaMente(adverbio: string): ReglaFrase {
  const adj = adjetivoDe(adverbio).toLocaleLowerCase('es');
  const a = analizar(adj);
  const T = `${conTonica(a)}-mente`;
  return a.tilde
    ? { id: 'mente-con', texto: `${T}: «${adj}» lleva tilde (${nombreTipo(a.tipo)}); el adverbio la conserva.` }
    : { id: 'mente-sin', texto: `${T}: «${adj}» no lleva tilde; el adverbio en -mente, tampoco.` };
}

/** El tipo con su tilde, corto: «llana acabada en vocal, sin tilde», «esdrújula, siempre con tilde». */
function breve(a: Analisis): string {
  if (a.tipo === 'esdrujula' || a.tipo === 'sobresdrujula') return `${nombreTipo(a.tipo)}, siempre con tilde`;
  const fin = a.final === 'consonante' ? a.letraFinal : a.final;
  return `${nombreTipo(a.tipo)} acabada en ${fin}, ${a.tilde ? 'con' : 'sin'} tilde`;
}

/**
 * La regla de una palabra compuesta, con la palabra de la que sale: se acentúa como una sola palabra, así que la
 * primera pierde su tilde («balón» → «baloncesto») o el compuesto la gana («dos» → «veintidós»). Sin `origen`, la
 * regla general.
 */
export function reglaCompuesto(palabra: string, origen?: string): ReglaFrase {
  const a = analizar(palabra);
  if (!origen) return reglaDe(a);
  const o = analizar(origen);
  const T = conTonica(a);
  if (o.tilde && !a.tilde) return { id: 'compuesto-pierde', texto: `${T}: ${breve(a)}. «${origen}» pierde la suya al unirse.` };
  if (o.tilde && a.tilde) return { id: 'compuesto-pierde', texto: `${T}: ${breve(a)}. «${origen}» pierde la suya al unirse.` };
  if (!o.tilde && a.tilde) return { id: 'compuesto-gana', texto: `${T}: ${breve(a)}, aunque «${origen}» no la lleve.` };
  return reglaDe(a);
}

/** Si la palabra n.º k va dentro de una pregunta (¿…?) o de una exclamación (¡…!) de la frase. */
function dentroDe(palabras: readonly { texto: string }[], k: number): 'pregunta' | 'exclamacion' | null {
  let abre: '¿' | '¡' | null = null;
  for (let j = 0; j <= k; j++) {
    const t = palabras[j].texto;
    if (t.includes('¿')) abre = '¿';
    if (t.includes('¡')) abre = '¡';
    if (j < k && (t.includes('?') || t.includes('!'))) abre = null;
  }
  return abre === '¿' ? 'pregunta' : abre === '¡' ? 'exclamacion' : null;
}

/** Las palabras de una frase del banco: separa por espacios y quita los corchetes de la trampa. */
export function analizarFrase(cruda: string): FraseAnalizada {
  const trozos = cruda.trim().split(/\s+/);
  let trampa = -1;
  const palabras: PalabraFrase[] = trozos.map((t, k) => {
    const marcada = /\[.+\]/.test(t);
    if (marcada && trampa === -1) trampa = k;
    const texto = t.replace(/[[\]]/g, '');
    const limpia = texto.replace(SIGNOS, '');
    const vocal = texto.search(CON_TILDE);
    return { texto, limpia, sinTilde: quitarTildes(texto), tilde: vocal >= 0, vocal, trampa: marcada };
  });
  const tildes = palabras.filter(p => p.tilde).length;
  return { texto: palabras.map(p => p.texto).join(' '), palabras, tildes, familia: familiaDe(palabras), trampa };
}

function familiaDe(palabras: readonly PalabraFrase[]): FamiliaFrase {
  const con = palabras.filter(p => p.tilde).map(p => normal(quitarTildes(p.limpia)));
  if (palabras.some(p => esMente(p.limpia))) return 'mente';
  if (con.some(w => INTERROGATIVOS.has(w) || w === 'porque')) return 'pregunta';
  if (con.some(w => w in DIACRITICAS)) return 'diacritica';
  return con.length ? 'general' : 'ninguna';
}

/** La palabra en mayúscula al principio («Él»): la tilde también va en mayúscula. */
const conMayuscula = (p: PalabraFrase): boolean => p.tilde && p.texto[p.vocal] !== p.texto[p.vocal].toLocaleLowerCase('es');

/**
 * Por qué la palabra n.º k lleva tilde o no la lleva **en esta frase**, en una línea. Lo diacrítico y lo
 * interrogativo primero; después, -mente, «ti» y los neutros, y la regla general de la palabra.
 */
export function reglaDePalabra(f: FraseAnalizada, k: number): ReglaFrase {
  const r = reglaSinMayuscula(f, k);
  // La tilde de una mayúscula («Él», «Últimamente»): se dice, si cabe en la línea
  if (conMayuscula(f.palabras[k]) && !r.texto.includes('mayúscula') && palabrasDe(r.texto) <= 12) return { ...r, texto: `${r.texto} También en mayúscula.` };
  return r;
}

/** Cuántas palabras tiene un texto (para no pasar de 15 en una regla). */
export const palabrasDe = (s: string): number => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;

function reglaSinMayuscula(f: FraseAnalizada, k: number): ReglaFrase {
  const p = f.palabras[k];
  const w = normal(p.limpia);
  const base = quitarTildes(w);
  const anterior = k > 0 ? normal(f.palabras[k - 1].limpia) : '';
  // «por qué», «porque», «porqué»
  if (base === 'que' && anterior === 'por') {
    return p.tilde
      ? { id: 'por-que', texto: '«por qué» pregunta la causa: «qué» lleva tilde.' }
      : { id: 'por-que-sin', texto: '«por que» no pregunta: sin tilde.' };
  }
  if (base === 'porque') {
    return w === 'porqué'
      ? { id: 'porque-nombre', texto: '«el porqué» es un nombre (la causa): lleva tilde, aguda acabada en vocal.' }
      : { id: 'porque', texto: '«porque» explica la causa: junto y sin tilde.' };
  }
  const d = DIACRITICAS[base];
  if (d && (w === d.con || w === d.sin)) {
    return { id: `dia-${base}-${p.tilde ? 'con' : 'sin'}`, texto: p.tilde ? d.porCon : d.porSin };
  }
  if (INTERROGATIVOS.has(base)) {
    const signos = dentroDe(f.palabras, k);
    const palabra = `«${w}»`;
    if (!p.tilde) return { id: 'relativo', texto: `${palabra} no pregunta ni exclama: sin tilde.` };
    if (signos === 'pregunta') return { id: 'pregunta', texto: `${palabra} pregunta: lleva tilde.` };
    if (signos === 'exclamacion') return { id: 'exclamacion', texto: `${palabra} exclama: lleva tilde.` };
    return { id: 'indirecta', texto: `${palabra} pregunta o exclama, aunque no haya signos: lleva tilde.` };
  }
  if (NUNCA[w]) return { id: `nunca-${w}`, texto: NUNCA[w] };
  if (esMente(p.limpia)) return reglaMente(w);
  const a = analizar(w);
  // En las frases se enseñan los monosílabos que sí llevan tilde: la regla de los que no la llevan lo dice
  if (a.tipo === 'monosilaba' && !a.tilde) {
    return a.diptongoTonica
      ? { id: 'mono-dip', texto: `${conTonica(a)}: monosílabo, aunque tenga dos vocales: sin tilde, salvo la diacrítica (tú, él…).` }
      : { id: 'mono', texto: `${conTonica(a)}: monosílabo, sin tilde salvo la diacrítica (tú, él…).` };
  }
  return reglaDe(a);
}

/** La frase sin tildes, como se ve en las piedras. */
export const fraseSinTildes = (f: FraseAnalizada): string => f.palabras.map(p => p.sinTilde).join(' ');
