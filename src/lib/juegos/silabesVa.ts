/**
 * La partición ortográfica del valenciano (1-12-2026, docs/JUEGOS_DISENO.md, apartado 15.10), para «Puzlabras»: cómo
 * se parte una palabra **al escribirla** (GNV de la AVL, «La divisió sil·làbica»), que no siempre coincide con cómo se
 * dice. Es puro y sin datos: todo se calcula de la palabra **bien escrita**. **El juego nunca silabea solo**: la columna
 * de sílabas de los bancos se escribe a mano y esta función la comprueba (como `silabear` en «Saltasílabas»).
 *
 * Reglas (una prueba por regla en `silabesVa.test.ts`):
 * - Grupos que no se separan: pl, bl, cl, gl, fl, pr, br, tr, dr, cr, gr, fr (po-ble, ca-bra).
 * - Dígrafos que no se separan: ll, ny, qu y gu delante de e o i (que, gui), ig final (es-toig) e ix tras vocal, que va
 *   con la vocal (cai-xa: la i es semivocal del diptongo).
 * - Dígrafos que se separan: rr, ss, l·l (con el punt volat), sc, xc, tz, tg, tj y tx (ter-ra, pas-sar, col-le-gi,
 *   pis-ci-na, dot-ze, met-ge, plat-ja, cot-xe). La l·l se vuelve dos l: el punt volat lo pone quien une las piezas.
 * - Diptongos decrecientes en una sílaba: ai, ei, oi, ui, au, eu, iu, ou (cai-xa, ciu-tat, bou).
 * - Diptongos crecientes solo tras q o g: qua, gua, quo, guo, qüe, güe, qüi, güi (qua-dern, ai-gua, pin-güí).
 * - La i o la u entre vocales va con la vocal de detrás (jo-ia, no-ia), y a principio de palabra delante de vocal,
 *   también (io-gurt).
 * - La diéresis separa (ra-ïm, cre-ï-lla), como la vocal cerrada con acento (ve-í, pa-ís).
 * - Las demás vocales juntas, hiato: sín-dri-a, his-tò-ri-a, lle-ó, pi-a-no.
 * No sabe de prefijos (des-a-mor, sub-ur-bà) ni de las terminaciones que pierden la diéresis (lluir, egoisme): esas
 * palabras no van a los bancos, y la prueba de los bancos lo vigila.
 */

const VOCALS = 'aeiouàèéíòóúïü';
const AMB_ACCENT = 'àèéíòóú';
const INSEPARABLES = new Set(['pl', 'bl', 'cl', 'gl', 'fl', 'pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr']);

/** Una letra o un dígrafo de la palabra: vocal o consonante, con dónde empieza y dónde acaba dentro de la palabra. */
interface Unitat { v: boolean; desde: number; fins: number; txt: string }

const esVocal = (c: string): boolean => c !== '' && VOCALS.includes(c);
/** i o u sin acento ni diéresis: puede ser semivocal. */
const esFeble = (c: string): boolean => c === 'i' || c === 'u';

/**
 * Las unidades de la palabra (en minúscula, sin el punt volat): la u de qu y gu (muda o pronunciada delante de vocal)
 * va con la consonante; ll y ny son una sola consonante; la l·l son dos l.
 */
function unitats(paraula: string): Unitat[] {
  const p = paraula.toLowerCase();
  const out: Unitat[] = [];
  let i = 0;
  while (i < p.length) {
    const c = p[i], d = p[i + 1] ?? '', e = p[i + 2] ?? '';
    if (c === '·') { i++; continue; }
    // qu y gu (también qü y gü) delante de vocal: la u forma parte del ataque
    if ((c === 'q' || c === 'g') && (d === 'u' || d === 'ü') && esVocal(e)) { out.push({ v: false, desde: i, fins: i + 2, txt: c + d }); i += 2; continue; }
    if ((c === 'l' && d === 'l') || (c === 'n' && d === 'y')) { out.push({ v: false, desde: i, fins: i + 2, txt: c + d }); i += 2; continue; }
    out.push({ v: esVocal(c), desde: i, fins: i + 1, txt: c });
    i++;
  }
  return out;
}

/** Si la vocal de la unidad `k` es una i o una u que hace de consonante (entre vocales o al principio delante de vocal). */
function semiconsonant(u: readonly Unitat[], k: number): boolean {
  if (!u[k].v || !esFeble(u[k].txt)) return false;
  const seg = u[k + 1];
  if (!seg?.v) return false;
  const ant = u[k - 1];
  return !ant || ant.v;
}

/**
 * Parte en sílabas ortográficas. Las sílabas, unidas, son la palabra sin el punt volat (`unir` de los bancos lo vuelve a
 * poner entre dos l).
 */
export function silabesVa(paraula: string): string[] {
  const neta = paraula.replace(/·/g, '');
  const u = unitats(paraula);
  // Las vocales que hacen de consonante pasan a ser consonantes
  const marca = u.map((x, k) => ({ ...x, v: x.v && !semiconsonant(u, k) }));
  // Los núcleos: grupos de vocales de la misma sílaba (vocal + semivocal decreciente)
  const nuclis: number[][] = [];
  let actual: number[] = [];
  for (let k = 0; k < marca.length; k++) {
    if (!marca[k].v) { if (actual.length) { nuclis.push(actual); actual = []; } continue; }
    if (actual.length === 0) { actual = [k]; continue; }
    const prev = marca[actual[actual.length - 1]].txt;
    const ara = marca[k].txt;
    // Diptongo decreciente: vocal (que no sea ella misma semivocal) + i/u débiles que no van delante de vocal
    const decreixent = actual.length === 1 && esFeble(ara) && !(prev === ara) && !AMB_ACCENT.includes(ara) && prev !== 'ï' && prev !== 'ü' && !marca[k + 1]?.v;
    if (decreixent) actual.push(k);
    else { nuclis.push(actual); actual = [k]; }
  }
  if (actual.length) nuclis.push(actual);
  if (nuclis.length <= 1) return [neta];

  // Dónde se corta entre un núcleo y el siguiente: en qué unidad empieza la sílaba siguiente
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
  // Las posiciones son de la palabra con el punt volat: se corta sobre ella y se quita después
  const out: string[] = [];
  let desde = 0;
  for (const t of talls) { out.push(paraula.slice(desde, t).replace(/·/g, '')); desde = t; }
  out.push(paraula.slice(desde).replace(/·/g, ''));
  return out;
}
