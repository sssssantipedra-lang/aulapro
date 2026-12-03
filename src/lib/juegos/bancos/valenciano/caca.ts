/**
 * El banco de «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5, «Banco»): por tramo, lotes de una frase
 * (o, en 1.º y 2.º, de un dibujo con una palabra) que tienen **un error o ninguno**. La mitad están bien, y de esas,
 * desde 3.º, la mayoría son **trampas genuinas**: llevan una forma valenciana que a quien habla castellano le suena
 * rara (hui, eixir, xiquet, les dents) y que no hay que corregir.
 *
 * Cada frase se escribe a mano con una notación corta (`frase`), que se lee al cargar el juego:
 * - `[trozo]`: un trozo que se puede tocar (todas las frases desde 3.º tienen tres);
 * - `[trozo*]`: un trozo genuino (el sello «Valencià genuí» al revelar, con su línea de `GENUINES`);
 * - `[mal>buena|distractor,distractor]`: el error, la forma buena y dos fichas malas;
 * - `[trozo~v1,v2,v3]`: las tres fichas malas de un trozo bueno, si no se quieren las de `cacaFitxes.ts`.
 * El resto de la frase es texto que no se toca. La regla de un error va escrita al lado (14 palabras como mucho).
 *
 * 1.º y 2.º se hace desde el diccionario de dibujos (`dibujos.ts`) con la lista de `caca-p12.ts`: cada dibujo da un
 * lote bueno (su nombre valenciano, o una forma que la AVL también acepta) y uno malo (el castellano, o una falta de
 * dígrafo, de b y v o de ss escrita a mano).
 * Lo que no se tiene seguro está fuera (docs/JUEGOS.md, «Caça l'error», «Fuera del banco»). Se carga solo con el juego.
 */
import type { ItemBanco } from '../../bancos';
import type { Tramo } from '../../tramos';
import { altresFormes, liniaGenuina } from './formesAcceptades';

export type CategoriaCaca = 'lexic' | 'genere' | 'ortografia' | 'gramatica' | 'registre';

/** Un trozo de la frase: texto suelto o un trozo que se puede tocar. */
export interface TrosCaca {
  text: string;
  /** Se puede tocar (y tiene sus tres fichas). */
  candidat: boolean;
  /** Forma valenciana genuina que no hay que corregir. */
  genui?: boolean;
  /** Las fichas malas escritas a mano (si no, las de `cacaFitxes.ts`). */
  variants?: readonly string[];
}

export interface LotCaca extends ItemBanco {
  foco: CategoriaCaca;
  tramo: Tramo;
  trossos: readonly TrosCaca[];
  /** El trozo con el error (índice en `trossos`), o `null` si la frase está bien. */
  error: number | null;
  /** La forma buena del trozo con el error. */
  bona?: string;
  /** Las dos fichas malas del error. */
  distractors?: readonly [string, string];
  /** Otras formas buenas del error que la AVL también acepta («També: haig d'»). */
  alternatives: readonly string[];
  /** La regla, en valenciano (14 palabras como mucho). */
  regla: string;
  /** El dibujo del catálogo (1.º y 2.º). */
  dibuix?: string;
  /** Lo que no puede salir a los dos equipos en la misma ronda ni dos veces al mismo (la forma que se trabaja). */
  grup: string;
}

/**
 * Junta los trozos de una frase: detrás de un trozo que acaba en apóstrofo («He d’») no va el espacio que le sigue
 * («He d’acabar»), y si el trozo de delante cambia por uno que no acaba en apóstrofo, el espacio vuelve.
 */
export function unir(parts: readonly string[]): string {
  let s = '';
  for (const p of parts) s += /[’']$/.test(s) && p.startsWith(' ') ? p.slice(1) : p;
  return s;
}

/** La frase tal como se ve. */
export const textDe = (l: Pick<LotCaca, 'trossos'>): string => unir(l.trossos.map(t => t.text));

/** La frase corregida (con la forma buena en el sitio del error). */
export const textCorrecte = (l: Pick<LotCaca, 'trossos' | 'error' | 'bona'>): string =>
  unir(l.trossos.map((t, i) => (i === l.error ? l.bona ?? t.text : t.text)));

/** Los índices de los trozos que se pueden tocar. */
export const candidatsDe = (l: Pick<LotCaca, 'trossos'>): number[] => l.trossos.flatMap((t, i) => (t.candidat ? [i] : []));

/** El primer trozo genuino, si lo hay. */
export const genuiDe = (l: Pick<LotCaca, 'trossos'>): number | null => {
  const i = l.trossos.findIndex(t => t.genui);
  return i < 0 ? null : i;
};

/** La línea «Valencià genuí» de un trozo genuino. */
export const liniaDe = (t: TrosCaca): string => liniaGenuina(t.text) ?? '';

/* ── La notación ── */

const CLAU = /\[([^\]]+)\]/g;

/** Lee una frase escrita con la notación de arriba. Lanza si está mal escrita (lo ven las pruebas del banco). */
export function llegirFrase(s: string): { trossos: TrosCaca[]; error: number | null; bona?: string; distractors?: [string, string] } {
  const trossos: TrosCaca[] = [];
  let error: number | null = null;
  let bona: string | undefined;
  let distractors: [string, string] | undefined;
  let des = 0;
  for (const m of s.matchAll(CLAU)) {
    if (m.index! > des) trossos.push({ text: s.slice(des, m.index), candidat: false });
    let dins = m[1];
    if (dins.includes('>')) {
      if (error !== null) throw new Error(`Dos errores: ${s}`);
      const [mal, resta] = dins.split('>');
      const [b, ds] = resta.split('|');
      const d = (ds ?? '').split(',').map(x => x.trim()).filter(Boolean);
      if (!b || d.length !== 2) throw new Error(`Error mal escrito: ${s}`);
      error = trossos.length;
      bona = b.trim();
      distractors = [d[0], d[1]];
      trossos.push({ text: mal.trim(), candidat: true });
    } else {
      let variants: string[] | undefined;
      if (dins.includes('~')) {
        const [a, vs] = dins.split('~');
        dins = a;
        variants = vs.split(',').map(x => x.trim()).filter(Boolean);
        if (variants.length !== 3) throw new Error(`Hacen falta tres variantes: ${s}`);
      }
      const genui = dins.endsWith('*');
      trossos.push({ text: genui ? dins.slice(0, -1) : dins, candidat: true, ...(genui ? { genui: true } : {}), ...(variants ? { variants } : {}) });
    }
    des = m.index! + m[0].length;
  }
  if (des < s.length) trossos.push({ text: s.slice(des), candidat: false });
  return { trossos, error, ...(bona ? { bona, distractors } : {}) };
}

/**
 * Una frase de un tramo: la categoría, la notación y, si tiene error, su regla. El cuarto, si está, sustituye a las
 * otras formas buenas que salen de `FORMES_ACCEPTADES` cuando el grupo no vale en esa frase (perquè de finalidad no es
 * «ja que»).
 */
export type FilaCaca = readonly [CategoriaCaca, string, string?, (readonly string[])?];

/** El grupo de un lote: la forma buena del error o el primer trozo genuino (en minúsculas y sin puntuación). */
function grupDe(l: { trossos: readonly TrosCaca[]; error: number | null; bona?: string }): string {
  const net = (x: string) => x.toLocaleLowerCase('ca').replace(/[.,;:!?]/g, '').trim();
  if (l.error !== null && l.bona) return net(l.bona);
  const g = l.trossos.find(t => t.genui);
  return g ? net(g.text) : '';
}

/** Los lotes de un tramo a partir de sus filas. */
export function lotsDeFiles(tramo: Tramo, files: readonly FilaCaca[]): LotCaca[] {
  return files.map(([foco, s, regla, altres], k) => {
    const f = llegirFrase(s);
    const g = f.trossos.find(t => t.genui);
    const r = f.error !== null ? regla ?? '' : regla ?? (g ? liniaDe(g) : 'No calia canviar res: la frase era correcta.');
    const grup = grupDe(f) || `${tramo}-${k}`;
    return {
      id: `caca-${tramo}-${k + 1}`, tramos: [tramo], tramo, foco, firma: foco,
      trossos: f.trossos, error: f.error, bona: f.bona, distractors: f.distractors,
      alternatives: altres ?? (f.bona ? altresFormes(f.bona) : []), regla: r, grup,
    };
  });
}
