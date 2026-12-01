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
import { DIGRAF_PARAULES, partsDigraf } from './digrafs';
import { PLANTILLES } from './frases';
import { NOMS, nomPerId } from './noms';

export type TipusEncarrec = 'article' | 'prep' | 'digraf';
export type FocoEncaixa = 'article' | 'digrafs' | 'articles' | 'contraccions';

export interface EncarrecEncaixa extends ItemBanco {
  tipus: TipusEncarrec;
  foco: FocoEncaixa;
  /** Lo que se escribe antes y después del hueco. */
  abans: string;
  despres: string;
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
        id: `p34c-${pl.id}-${n.id}`, tramos: ['p34'], foco: 'contraccions', firma: `p|${bona}`, tipus: 'prep',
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

/** Todo el banco. */
export const BANC_ENCAIXA: readonly EncarrecEncaixa[] = [
  ...encarrecsArticleP12(), ...encarrecsDigrafs(), ...encarrecsArticlesP34(), ...encarrecsContraccions(),
];

const PER_ID = new Map(BANC_ENCAIXA.map(e => [e.id, e]));
export const encarrecPerId = (id: string): EncarrecEncaixa | undefined => PER_ID.get(id);

/** Por qué una pieza no encaja en un encargo (en valenciano, de 15 palabras como mucho). */
export function explica(e: EncarrecEncaixa, posat: string): string {
  if (e.tipus === 'digraf') return explicaDigraf(e.paraula!, e.digraf!, posat);
  if (e.tipus === 'prep') return explicaPrep(e.prep!, e.nom!, posat);
  if ((['el', 'la', "l'", 'els', 'les'] as string[]).includes(posat)) return explicaArticle(e.nom!, posat as Article, e.frase);
  return `Ací només va l'article: ${e.frase}.`;
}

/** Lo que pesa cada firma al elegir el molde del siguiente encargo: las excepciones salen menos, pero salen. */
export function pesFirma(firma: string): number {
  const [tipo, x] = firma.split('|');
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
