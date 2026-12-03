/**
 * El banco de «Encaixa!» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6): los encargos de 1.º a 4.º de Primaria,
 * **generados por reglas** (`lib/juegos/encaixaRegles.ts`) desde datos escritos a mano:
 *
 * - **1.º y 2.º, «Article»**: un dibujo del diccionario de los juegos (`lib/juegos/dibujos.ts`, sin las palabras
 *   `dubtosa` ni las de más de una palabra) con su palabra y el hueco del artículo: «___ ÀNEC».
 * - **1.º y 2.º, «Dígrafs»**: una palabra con dibujo y el hueco del dígrafo (`digrafs.ts`): «CAVA__».
 * - **3.º y 4.º, «Articles»**: un nombre de `noms.ts` (con su contexto, si lo tiene): «___ hora de dinar».
 * - **3.º y 4.º, «Contraccions»**: una frase de `frases.ts` con su preposición: «Done pa ___ ànecs».
 *
 * Cada encargo dice las piezas que valen, las que suelen confundirse (las trampas, que pasan por la cinta), cómo se
 * escribe entero, su regla de una línea y si suele fallarse. Por qué no vale otra pieza lo dice `explica`. Se carga
 * solo con el juego.
 */
import type { ItemBanco } from '../../bancos';
import { DIBUJOS, type Dibujo } from '../../dibujos';
import {
  REGLA_DIGRAF, TRAMPES_DIGRAF, ambArticle, articleDe, contraccio, explicaArticle, explicaDigraf,
  explicaPrep, iniciDe, iuInicial, motiuArticle, reglaArticle, reglaPrep, trampesArticle, trampesPrep,
  type Article, type Digraf, type MotiuArticle, type Nom, type Prep,
} from '../../encaixaRegles';
import {
  clauDecisio, contacteEncl, contacteProcl, esIncompleta, explicaPronom, formes, reglaPronom, trampesPronom,
  type Forat, type InfoPronom, type Pronom, type Substitut,
} from '../../encaixaPronoms';
import { DIGRAF_PARAULES, partsDigraf } from './digrafs';
import { PLANTILLES } from './frases';
import { NOMS, nomPerId } from './noms';
import { PLANTILLES_PRONOMS, type FocoPronom, type PlantillaPronom } from './pronoms';

export type TipusEncarrec = 'article' | 'prep' | 'digraf' | 'pronom';
export type FocoEncaixa = 'article' | 'digrafs' | 'articles' | 'contraccions' | FocoPronom;

export interface EncarrecEncaixa extends ItemBanco {
  tipus: TipusEncarrec;
  foco: FocoEncaixa;
  /** Lo que se escribe antes y después del hueco. En los pronombres, con sus espacios tal cual (`abans` «Sí, »,
   * `despres` « conec.»; detrás del verbo, pegado: «Agafa» y «.»), y en una perífrasis, `mig` entre los dos huecos. */
  abans: string;
  despres: string;
  mig?: string;
  /** Pronombres: la frase de arriba, con lo que se sustituye en `refRang`. */
  context?: string;
  refRang?: readonly [number, number];
  /** Pronombres: lo que la explicación de un fallo necesita saber (qué sustituye, los huecos y sus formas). */
  pron?: InfoPronom;
  /** Pronombres: dónde está la letra que decide (la del verbo) para resaltarla tras un fallo. */
  resaltaEn?: 'abans' | 'mig' | 'despres';
  /** Las piezas que encajan. */
  bones: readonly string[];
  /** Las que suelen confundirse con la buena: pasan por la cinta. */
  trampes: readonly string[];
  /** Bien escrito entero: «l'illa del tresor», «Done pa als ànecs». */
  frase: string;
  /** La regla de una línea (en valenciano). */
  regla: string;
  /** El dibujo del catálogo. */
  dibuix?: string;
  /** Suele fallarse: el acierto lo dice con una tarjeta pequeña. */
  trampa?: boolean;
  /** Puede ser un encargo dorado (las excepciones). */
  daurable?: boolean;
  /** Las letras de `frase` que deciden, para resaltarlas: [desde, hasta). */
  decideix?: readonly [number, number];
  /** Lo mismo dentro de `despres` (lo que se ve detrás del hueco): para resaltarlo en el encargo tras un fallo. */
  resalta?: readonly [number, number];
  /** La palabra que dice la voz (sin el hueco). */
  veu: string;
  nom?: Nom;
  prep?: Prep;
  digraf?: Digraf;
  paraula?: string;
}

/** Lo que decide, dentro de la palabra: la vocal o la h y vocal del principio, la i o la u, la s del plural… */
function decideixEnNom(n: Nom, motiu: MotiuArticle): readonly [number, number] | null {
  const w = n.nom;
  if (motiu === 'masc-vocal' || motiu === 'fem-vocal') return iniciDe(w) === 'h' ? [0, 2] : [0, 1];
  if (motiu === 'fem-iu-atona' || motiu === 'fem-iu-tonica') { const k = w.startsWith('h') ? 1 : 0; return [k, k + 1]; }
  if (motiu === 'semi') { const k = w.startsWith('h') ? 1 : 0; return [k, k + 2]; }
  if (motiu === 'lletra' || motiu === 'una') return [0, w.length];
  if (motiu === 'plural' && w.endsWith('s')) return [w.length - 1, w.length];
  return null;
}

const desplaca = (r: readonly [number, number] | null, d: number): readonly [number, number] | undefined => (r ? [r[0] + d, r[1] + d] : undefined);

/* ── 1.º y 2.º: «Article», desde el diccionario de dibujos ── */

const nomDeDibuix = (d: Dibujo, g = d.va.genero): Nom => ({
  id: d.id, nom: d.va.palabra, g, pl: d.va.plural,
  ...(iuInicial(d.va.palabra) && d.va.inicio !== 'consonant' ? { iu: d.va.iuAtona ? 'atona' as const : 'tonica' as const } : {}),
});

/**
 * Fuera de 1.º y 2.º, a propósito: las palabras que no cambian en plural (el globus y els globus, el llapis y els
 * llapis, el cactus): con la palabra sola valdrían los dos artículos. El pescado, que es «peix» como el pez. Y
 * «pilot», que hoy es de género común (el pilot, la pilot): con el dibujo solo valdrían «el» y «la».
 */
const FORA_P12 = new Set(['tra-globo', 'fes-globos', 'esc-lapices', 'nat-cactus', 'com-pescado', 'pro-piloto']);

function encarrecsArticleP12(): EncarrecEncaixa[] {
  return DIBUJOS
    .filter(d => !d.va.dubtosa && !d.va.palabra.includes(' ') && !FORA_P12.has(d.id))
    .map(d => {
      const n = nomDeDibuix(d);
      const art = articleDe(n);
      const motiu = motiuArticle(n);
      const frase = ambArticle(art, n.nom);
      // Suele fallarse si con el género del castellano saldría otro artículo («LA NAS»)
      const castella = articleDe({ ...n, g: d.es.genero, pl: d.es.plural });
      return {
        id: `p12a-${d.id}`, tramos: ['p12'], foco: 'article', firma: `a|${art}`, tipus: 'article',
        abans: '', despres: n.nom, bones: [art], trampes: trampesArticle(n), frase, regla: reglaArticle(n),
        dibuix: d.id, veu: n.nom, nom: n,
        ...(castella !== art ? { trampa: true } : {}),
        decideix: desplaca(decideixEnNom(n, motiu), frase.length - n.nom.length),
        resalta: desplaca(decideixEnNom(n, motiu), 0),
      } satisfies EncarrecEncaixa;
    });
}

/* ── 1.º y 2.º: «Dígrafs» ── */

function encarrecsDigrafs(): EncarrecEncaixa[] {
  return DIGRAF_PARAULES.map(p => {
    const d = partsDigraf(p);
    return {
      // IX y TX comparten molde (los dos llevan la x): con una sola palabra de IX, no tendría pareja
      id: `p12d-${p.id}`, tramos: ['p12'], foco: 'digrafs', firma: `d|${d.digraf === 'ix' || d.digraf === 'tx' ? 'x' : d.digraf}`, tipus: 'digraf',
      abans: d.abans, despres: d.despres, bones: [d.digraf], trampes: TRAMPES_DIGRAF[d.digraf], frase: d.paraula,
      regla: REGLA_DIGRAF[d.digraf], dibuix: p.dibuix, veu: d.paraula, digraf: d.digraf, paraula: d.paraula,
      decideix: [d.abans.length, d.abans.length + 2],
      // El castellano escribe otra cosa (coche, mochila, montaña): suele fallarse
      ...(d.digraf === 'tx' || d.digraf === 'ny' ? { trampa: true } : {}),
    } satisfies EncarrecEncaixa;
  });
}

/* ── 3.º y 4.º: «Articles» ── */

const EXCEPCIONS: readonly MotiuArticle[] = ['fem-iu-atona', 'fem-iu-tonica', 'lletra', 'una', 'semi'];

function encarrecsArticlesP34(): EncarrecEncaixa[] {
  return NOMS.filter(n => !n.nomesFrases && !n.dubtosa).map(n => {
    const art = articleDe(n);
    const motiu = motiuArticle(n);
    const nomAmb = ambArticle(art, n.nom);
    const frase = n.context ? `${nomAmb} ${n.context}` : nomAmb;
    const excepcio = EXCEPCIONS.includes(motiu);
    return {
      id: `p34a-${n.id}`, tramos: ['p34'], foco: 'articles', firma: `a|${motiu}`, tipus: 'article',
      abans: '', despres: n.context ? `${n.nom} ${n.context}` : n.nom, bones: [art], trampes: trampesArticle(n), frase,
      regla: reglaArticle(n), veu: n.nom, nom: n,
      ...(n.dibuix ? { dibuix: n.dibuix } : {}),
      ...(excepcio || n.trampa ? { trampa: true } : {}),
      ...(excepcio ? { daurable: true } : {}),
      decideix: desplaca(decideixEnNom(n, motiu), nomAmb.length - n.nom.length),
      resalta: desplaca(decideixEnNom(n, motiu), 0),
    } satisfies EncarrecEncaixa;
  });
}

/* ── 3.º y 4.º: «Contraccions» ── */

function encarrecsContraccions(): EncarrecEncaixa[] {
  const out: EncarrecEncaixa[] = [];
  for (const pl of PLANTILLES) {
    const [abans, despresText] = pl.text.split('___').map(x => x.trim());
    for (const id of pl.noms) {
      const n = nomPerId(id);
      if (!n) throw new Error(`Nom desconegut a la plantilla ${pl.id}: ${id}`);
      const art: Article = articleDe(n);
      const motiu = motiuArticle(n);
      const bona = contraccio(pl.prep, art);
      // La primera es la que se escribe en la frase; la de `tambe`, si la hay, encaja también
      const bones = pl.tambe ? [bona, contraccio(pl.tambe, art)] : [bona];
      const tros = ambArticle(bona, n.nom);
      const frase = [abans, tros, despresText].filter(Boolean).join(' ');
      const posNom = (abans ? abans.length + 1 : 0) + tros.length - n.nom.length;
      const excepcio = EXCEPCIONS.includes(motiu);
      // «del arbre» es el error de siempre: con l' masculino, el acierto lo dice
      const trampa = excepcio || n.trampa || (art === "l'" && n.g === 'm');
      out.push({
        // También en 5.º y 6.º (especificación, apartado 6: «Mescla; Contraccions; Pronoms»)
        id: `p34c-${pl.id}-${n.id}`, tramos: ['p34', 'p56'], foco: 'contraccions', firma: `p|${bona}`, tipus: 'prep',
        abans, despres: [n.nom, despresText].filter(Boolean).join(' '), bones, trampes: trampesPrep(pl.prep, n).filter(x => !bones.includes(x)),
        frase, regla: reglaPrep(pl.prep, art, motiu), veu: n.nom, nom: n, prep: pl.prep,
        ...(n.dibuix ? { dibuix: n.dibuix } : {}),
        ...(trampa ? { trampa: true } : {}),
        ...(excepcio || art === "l'" ? { daurable: true } : {}),
        decideix: desplaca(decideixEnNom(n, motiu), posNom),
        resalta: desplaca(decideixEnNom(n, motiu), 0),
      });
    }
  }
  return out;
}

/* ── 5.º, 6.º y ESO: los pronombres débiles, desde las plantillas escritas a mano ── */

type GenNum = 'ms' | 'fs' | 'mp' | 'fp';
const ARTICLE_GN: Record<string, GenNum> = { el: 'ms', la: 'fs', els: 'mp', les: 'fp', al: 'ms', als: 'mp', del: 'ms', dels: 'mp', pel: 'ms', pels: 'mp' };

/** El texto de un ref y su género y número: escritos detrás («aigua|fs») o, si no, por su artículo («la pilota»). */
export function llegirRef(r: string): { text: string; gn?: GenNum } {
  const [text, marca] = r.split('|');
  if (marca) return { text, gn: marca as GenNum };
  const w = text.toLowerCase().split(' ');
  const k = ['a', 'de', 'en', 'per'].includes(w[0]) ? 1 : 0;
  return { text, gn: ARTICLE_GN[w[k]] };
}

const pronomCd = (gn: GenNum): Pronom => (gn === 'ms' ? 'lo' : gn === 'fs' ? 'la' : gn === 'mp' ? 'los' : 'les');
const AMB_ARTICLE = /^((el|la|els|les) |l')/i;

function substitutDe(f: PlantillaPronom['pron'][number], r: { text: string; gn?: GenNum }, id: string): Substitut {
  if (typeof f === 'object') return { ...f };
  const g = r.gn ? (r.gn[0] as 'm' | 'f') : undefined;
  const pl = r.gn ? r.gn[1] === 'p' : undefined;
  const base = { ref: r.text, ...(g ? { g } : {}), ...(pl ? { pl } : {}) };
  const funcio = f === 'cdPart' ? (AMB_ARTICLE.test(r.text) ? 'cd' : 'part') : f;
  if (funcio === 'cd') {
    if (!r.gn) throw new Error(`${id}: sense gènere ni nombre: ${r.text}`);
    return { p: pronomCd(r.gn), funcio, ...base };
  }
  if (funcio === 'ci') return { p: pl ? 'los' : 'li', funcio, ...base };
  const p: Pronom = funcio === 'loc' || funcio === 'regEn' ? 'hi' : funcio === 'neutre' || funcio === 'atribut' ? 'ho' : 'ne';
  return { p, funcio, ...base };
}

const slug = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ultimaParaula = (s: string): string => (s.match(/([\p{L}·]+)[^\p{L}·]*$/u)?.[1] ?? '');
const primeraParaula = (s: string): string => (s.match(/^[^\p{L}·]*([\p{L}·]+)/u)?.[1] ?? '');
const Majuscula = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Las claves que suelen fallarse (el castellano no las tiene o las tiene al revés): el acierto lo dice. */
const CLAUS_TRAMPA = new Set(['la-iu', 'ci-pl', 'ci-pl-f', 'atribut', 'encl-u', 'part', 'regDe', 'regEn', 'encl-reduida']);
/** Las que pueden ser un encargo dorado (las excepciones). */
const CLAUS_DAURADES = new Set(['la-iu', 'ci-pl-f', 'atribut', 'encl-u', 'combo-ne-procl']);
/** Y en, hi delante de vocal o de h: en se apostrofa (n'he) y hi no (hi he). */
const CLAUS_CONTACTE = new Set(['loc', 'regEn', 'regDe', 'part']);

function encarrecsPronoms(): EncarrecEncaixa[] {
  const out: EncarrecEncaixa[] = [];
  for (const pl of PLANTILLES_PRONOMS) {
    for (const r0 of pl.refs) {
      const r = llegirRef(r0);
      const id = `pr-${pl.tramo}-${pl.id}-${slug(r.text)}`;
      const subs = pl.pron.map(f => substitutDe(f, r, id));
      const pronoms = subs.map(x => x.p);
      // La concordancia: la del que lleva género y número (el complemento directo o el número)
      const gn = r.gn;
      const resposta = pl.resposta.replace(/\{([^}]+)\}/g, (_, a: string) => {
        const op = a.split('|');
        if (!gn) throw new Error(`${id}: concordança sense gènere ni nombre`);
        return op[['ms', 'fs', 'mp', 'fp'].indexOf(gn)];
      });
      const parts = resposta.split('___');
      if (parts.length < 2 || parts.length > 3) throw new Error(`${id}: un forat o dos`);
      // Cada hueco: pegado al verbo de delante, enclítico; si no, proclítico
      const forats: Forat[] = [];
      for (let k = 0; k < parts.length - 1; k++) {
        const davant = parts[k];
        const darrere = parts[k + 1];
        const encl = /[\p{L}]$/u.test(davant);
        const verb = encl ? ultimaParaula(davant) : primeraParaula(darrere);
        const c = encl ? contacteEncl(verb) : contacteProcl(verb);
        // Delante del verbo, el ejemplo lleva lo que sigue (l'he comprat, n'hi ha vint), hasta cuatro palabras
        const cua = encl ? undefined : darrere.replace(/[.,?!]+\s*$/, '').trim().split(/\s+/).slice(0, 4).join(' ');
        forats.push({ lloc: encl ? 'encl' : 'procl', verb, c, bones: formes(pronoms, encl ? 'encl' : 'procl', c), ...(cua ? { cua } : {}) });
      }
      const info: InfoPronom = { subs, forats };
      // Bien escrito, con la primera forma buena en el primer hueco (y sin el otro)
      const bona = forats[0].bones[0];
      const omple = (davant: string, darrere: string): [string, string] => (bona.endsWith("'") ? [davant, darrere.replace(/^ /, '')] : [davant, darrere]);
      let frase: string;
      let posPeca: number;
      if (parts.length === 2) {
        const [a, d] = omple(parts[0], parts[1]);
        frase = `${a}${bona}${d}`;
        posPeca = a.length;
      } else {
        const [a, m] = omple(parts[0], parts[1]);
        frase = `${a}${bona}${m}${parts[2]}`;
        posPeca = a.length;
      }
      const sencera = Majuscula(frase);
      const ctx = pl.context.replace('{r}', r.text);
      const ri = pl.context.indexOf('{r}');
      const clau = clauDecisio(info);
      // Qué letra del verbo decide (la de su lado del hueco), cuando decide la forma
      const decideixForma = !['part', 'loc', 'regEn', 'regDe', 'neutre', 'atribut', 'ci-sg', 'ci-pl', 'ci-pl-f'].includes(clau);
      const f0 = forats[0];
      const resaltaEn: EncarrecEncaixa['resaltaEn'] = f0.lloc === 'encl' ? 'abans' : parts.length === 3 ? 'mig' : 'despres';
      const textLloc = f0.lloc === 'encl' ? parts[0] : parts[1];
      const posVerb = f0.lloc === 'encl' ? textLloc.lastIndexOf(f0.verb) : textLloc.indexOf(f0.verb);
      const resalta: readonly [number, number] | undefined = decideixForma && posVerb >= 0
        ? (f0.lloc === 'encl' ? [posVerb + f0.verb.length - (/[aeiou]u$/i.test(f0.verb) ? 2 : 1), posVerb + f0.verb.length] : [posVerb, posVerb + (/^h/i.test(f0.verb) ? 2 : 1)])
        : undefined;
      out.push({
        id, tramos: [pl.tramo], foco: pl.foco, firma: `pr|${clau}`, tipus: 'pronom',
        abans: parts[0], despres: parts[parts.length - 1], ...(parts.length === 3 ? { mig: parts[1] } : {}),
        context: ctx, refRang: [ri, ri + r.text.length], pron: info,
        bones: [...new Set(forats.flatMap(h => h.bones))], trampes: trampesPronom(info),
        frase: sencera, regla: reglaPronom(info), veu: `${ctx} ${sencera}`,
        decideix: [posPeca, posPeca + bona.length],
        ...(resalta ? { resalta, resaltaEn } : {}),
        ...(CLAUS_TRAMPA.has(clau) || subs.length === 2 ? { trampa: true } : {}),
        ...(CLAUS_DAURADES.has(clau) || (CLAUS_CONTACTE.has(clau) && f0.lloc === 'procl' && f0.c !== 'cons') ? { daurable: true } : {}),
      });
    }
  }
  // Una dorada necesita pareja: otro encargo del tramo con la misma pieza buena y otra frase
  return out.map(e => (e.daurable && !out.some(b => b.daurable && b.id !== e.id && b.tramos[0] === e.tramos[0] && b.bones[0] === e.bones[0] && b.frase !== e.frase)
    ? { ...e, daurable: undefined } : e));
}

/** Todo el banco. */
export const BANC_ENCAIXA: readonly EncarrecEncaixa[] = [
  ...encarrecsArticleP12(), ...encarrecsDigrafs(), ...encarrecsArticlesP34(), ...encarrecsContraccions(), ...encarrecsPronoms(),
];

const PER_ID = new Map(BANC_ENCAIXA.map(e => [e.id, e]));
export const encarrecPerId = (id: string): EncarrecEncaixa | undefined => PER_ID.get(id);

/** Por qué una pieza no encaja en un encargo (en valenciano, de 15 palabras como mucho). */
export function explica(e: EncarrecEncaixa, posat: string): string {
  if (e.tipus === 'pronom') return explicaPronom(e.pron!, posat);
  if (e.tipus === 'digraf') return explicaDigraf(e.paraula!, e.digraf!, posat);
  if (e.tipus === 'prep') return explicaPrep(e.prep!, e.nom!, posat);
  if ((['el', 'la', "l'", 'els', 'les'] as string[]).includes(posat)) return explicaArticle(e.nom!, posat as Article, e.frase);
  return `Ací només va l'article: ${e.frase}.`;
}

/** Si la pieza es la mitad buena de un encargo de dos pronombres (correcta, pero sin el otro): no cuenta como fallo. */
export const incompleta = (e: EncarrecEncaixa, posat: string): boolean => e.tipus === 'pronom' && esIncompleta(e.pron!, posat);

/** Lo que pesa cada firma al elegir el molde del siguiente encargo: las excepciones salen menos, pero salen. */
export function pesFirma(firma: string): number {
  const [tipo, x] = firma.split('|');
  // Pronombres: las excepciones (la invite, els a les cosines, ho atributo, escriu-lo) salen menos, pero salen
  if (tipo === 'pr') return CLAUS_DAURADES.has(x) ? 0.6 : x === 'dos' ? 1.4 : 1;
  if (tipo === 'd') return x === 'll' ? 2.5 : 1.5;
  if (tipo === 'a') {
    // 1.º y 2.º: por el artículo
    if (x === 'el' || x === 'la' || x === "l'") return 3;
    if (x === 'els' || x === 'les') return 1.5;
    // 3.º y 4.º: por el motivo
    const p: Partial<Record<MotiuArticle, number>> = {
      consonant: 2, 'masc-vocal': 2, 'fem-vocal': 2, plural: 2, 'fem-iu-atona': 2, 'fem-iu-tonica': 1.2,
      lletra: 1, una: 0.4, semi: 0.6,
    };
    return p[x as MotiuArticle] ?? 1;
  }
  // Contracciones: las que se juntan y las del apóstrofo, más
  if (/^(al|als|del|dels|pel|pels)$/.test(x)) return 1.2;
  if (x.endsWith("'")) return 1.2;
  return x.endsWith('les') ? 0.6 : 0.8;
}
