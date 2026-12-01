/**
 * La partició ortogràfica del valencià (1-12-2026, docs/JUEGOS_DISENO.md, apartat 15.10), per a «Puzlabras»: com es
 * parteix una paraula **en escriure-la** (GNV de l'AVL, «La divisió sil·làbica»), que no sempre coincideix amb com es
 * diu. És pur i sense dades: tot es calcula de la paraula **ben escrita**. **El joc no silabeja mai sol**: la columna
 * de síl·labes dels bancs s'escriu a mà i aquesta funció la comprova (com `silabear` en «Saltasílabas»).
 *
 * Regles (una prova per regla en `silabesVa.test.ts`):
 * - Grups que no es separen: pl, bl, cl, gl, fl, pr, br, tr, dr, cr, gr, fr (po-ble, ca-bra).
 * - Dígrafs que no es separen: ll, ny, qu i gu davant de e o i (que, gui), ig final (es-toig) i ix després de vocal,
 *   que va amb la vocal (cai-xa: la i és semivocal del diftong).
 * - Dígrafs que es separen: rr, ss, l·l (amb el punt volat), sc, xc, tz, tg, tj i tx (ter-ra, pas-sar, col-le-gi,
 *   pis-ci-na, dot-ze, met-ge, plat-ja, cot-xe). La l·l es torna dues l: el punt volat el posa qui uneix les peces.
 * - Diftongs decreixents en una síl·laba: ai, ei, oi, ui, au, eu, iu, ou (cai-xa, ciu-tat, bou).
 * - Diftongs creixents només després de q o g: qua, gua, quo, guo, qüe, güe, qüi, güi (qua-dern, ai-gua, pin-güí).
 * - La i o la u entre vocals va amb la vocal que ve darrere (jo-ia, no-ia), i a principi de paraula davant de vocal,
 *   també (io-gurt).
 * - La dièresi separa (ra-ïm, cre-ï-lla), com la vocal tancada amb accent (ve-í, pa-ís).
 * - La resta de vocals juntes, hiat: sín-dri-a, his-tò-ri-a, lle-ó, pi-a-no.
 * No sap de prefixos (des-a-mor, sub-ur-bà) ni de les terminacions que perden la dièresi (lluir, egoisme): aquestes
 * paraules no van als bancs, i la prova dels bancs ho vigila.
 */

const VOCALS = 'aeiouàèéíòóúïü';
const AMB_ACCENT = 'àèéíòóú';
const INSEPARABLES = new Set(['pl', 'bl', 'cl', 'gl', 'fl', 'pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr']);

/** Una lletra o un dígraf de la paraula: vocal o consonant, amb on comença i on acaba dins de la paraula. */
interface Unitat { v: boolean; desde: number; fins: number; txt: string }

const esVocal = (c: string): boolean => c !== '' && VOCALS.includes(c);
/** i o u sense accent ni dièresi: pot ser semivocal. */
const esFeble = (c: string): boolean => c === 'i' || c === 'u';

/**
 * Les unitats de la paraula (en minúscula, sense el punt volat): la u de qu i gu (muda o pronunciada abans de vocal)
 * va amb la consonant; ll i ny són una sola consonant; la l·l són dues l.
 */
function unitats(paraula: string): Unitat[] {
  const p = paraula.toLowerCase();
  const out: Unitat[] = [];
  let i = 0;
  while (i < p.length) {
    const c = p[i], d = p[i + 1] ?? '', e = p[i + 2] ?? '';
    if (c === '·') { i++; continue; }
    // qu i gu (també qü i gü) davant de vocal: la u forma part de l'atac
    if ((c === 'q' || c === 'g') && (d === 'u' || d === 'ü') && esVocal(e)) { out.push({ v: false, desde: i, fins: i + 2, txt: c + d }); i += 2; continue; }
    if ((c === 'l' && d === 'l') || (c === 'n' && d === 'y')) { out.push({ v: false, desde: i, fins: i + 2, txt: c + d }); i += 2; continue; }
    out.push({ v: esVocal(c), desde: i, fins: i + 1, txt: c });
    i++;
  }
  return out;
}

/** Si la vocal de la unitat `k` és una i o una u que fa de consonant (entre vocals o a principi davant de vocal). */
function semiconsonant(u: readonly Unitat[], k: number): boolean {
  if (!u[k].v || !esFeble(u[k].txt)) return false;
  const seg = u[k + 1];
  if (!seg?.v) return false;
  const ant = u[k - 1];
  return !ant || ant.v;
}

/**
 * Parteix en síl·labes ortogràfiques. Les síl·labes, unides, són la paraula sense el punt volat (`unir` dels bancs el
 * torna a posar entre dues l).
 */
export function silabesVa(paraula: string): string[] {
  const neta = paraula.replace(/·/g, '');
  const u = unitats(paraula);
  // Les vocals que fan de consonant passen a ser consonants
  const marca = u.map((x, k) => ({ ...x, v: x.v && !semiconsonant(u, k) }));
  // Els nuclis: grups de vocals de la mateixa síl·laba (vocal + semivocal decreixent)
  const nuclis: number[][] = [];
  let actual: number[] = [];
  for (let k = 0; k < marca.length; k++) {
    if (!marca[k].v) { if (actual.length) { nuclis.push(actual); actual = []; } continue; }
    if (actual.length === 0) { actual = [k]; continue; }
    const prev = marca[actual[actual.length - 1]].txt;
    const ara = marca[k].txt;
    // Diftong decreixent: vocal (sense ser ella mateixa semivocal) + i/u febles que no van davant de vocal
    const decreixent = actual.length === 1 && esFeble(ara) && !(prev === ara) && !AMB_ACCENT.includes(ara) && prev !== 'ï' && prev !== 'ü' && !marca[k + 1]?.v;
    if (decreixent) actual.push(k);
    else { nuclis.push(actual); actual = [k]; }
  }
  if (actual.length) nuclis.push(actual);
  if (nuclis.length <= 1) return [neta];

  // On es talla entre un nucli i el següent: en quina unitat comença la síl·laba següent
  const talls: number[] = [];
  for (let n = 0; n + 1 < nuclis.length; n++) {
    const fi = nuclis[n][nuclis[n].length - 1];
    const ini = nuclis[n + 1][0];
    const cons = marca.slice(fi + 1, ini);
    const k = cons.length;
    let abans: number;
    if (k <= 1) abans = 0;
    else if (k === 2) abans = INSEPARABLES.has(cons[0].txt + cons[1].txt) ? 0 : 1;
    else abans = INSEPARABLES.has(cons[k - 2].txt + cons[k - 1].txt) ? k - 2 : k - 1;
    talls.push(marca[fi + 1 + abans]?.desde ?? marca[ini].desde);
  }
  // Les posicions són de la paraula amb el punt volat: es talla sobre ella i se'l lleva després
  const out: string[] = [];
  let desde = 0;
  for (const t of talls) { out.push(paraula.slice(desde, t).replace(/·/g, '')); desde = t; }
  out.push(paraula.slice(desde).replace(/·/g, ''));
  return out;
}
