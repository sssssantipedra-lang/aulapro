/**
 * El banco de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.12), construido una vez al abrir el juego: lee las líneas
 * de cada tramo y lengua, comprueba las sílabas con el código (`silabasDe`), reúne el inventario de piezas de cada
 * lengua (las sílabas de todas las palabras del banco, del diccionario de dibujos y de `SILABAS_*`) y, con él, elige las
 * gemelas de cada palabra (`gemelasPorRegla`); las de morfemas son las escritas a mano. Se carga solo con el juego.
 */
import { dibujoPorId, dibujosPara } from '../../dibujos';
import { quitarTildes } from '../../silabas';
import {
  esInversa, esTrabada, gemelasPorRegla, leerLinea, letrasDe, partesDeSilaba, silabasDe, unir,
  type Gemela, type IdRegla, type Inventario, type LenguaPuzle, type PalabraPuzle,
} from '../../puzlePiezas';
import type { Tramo } from '../../tramos';
import { ES_P12 } from './es-p12';
import { ES_P34 } from './es-p34';
import { ES_P56 } from './es-p56';
import { VA_P12 } from './va-p12';
import { VA_P34 } from './va-p34';
import { VA_P56 } from './va-p56';
import { LEXICO_ES, LEXICO_VA, SILABAS_ES, SILABAS_VA } from './lexico';
import type { GrupoBanco } from './tipos';

export const GRUPOS: readonly GrupoBanco[] = [...ES_P12, ...ES_P34, ...ES_P56, ...VA_P12, ...VA_P34, ...VA_P56];

/** Una línea que no se pudo leer o cuyas sílabas no son las del código: no sale (y las pruebas la señalan). */
export interface ErrorBanco { lengua: LenguaPuzle; tramo: Tramo; linea: string; motivo: string }

const palabrasDe = (s: string): string[] => s.split(/[\s,]+/).filter(Boolean);

/** Las palabras de un grupo, ya leídas, con su línea. */
function lineasDe(g: GrupoBanco) {
  return g.palabras.split('\n').map(l => l.trim()).filter(Boolean).map(l => ({ linea: l, ...leerLinea(l) }));
}

/** El inventario de piezas de una lengua: las de todas sus palabras (banco, dibujos y extra), en minúscula. */
function inventarioDe(lengua: LenguaPuzle): Set<string> {
  const inv = new Set<string>();
  const anadir = (palabra: string) => { for (const s of silabasDe(palabra.toLowerCase(), lengua)) inv.add(s); };
  for (const g of GRUPOS) {
    if (g.lengua !== lengua) continue;
    for (const l of lineasDe(g)) {
      for (const p of l.piezas) inv.add(p.toLowerCase());
    }
  }
  for (const d of dibujosPara(lengua)) for (const w of d[lengua].palabra.split(' ')) if (!w.includes("'")) anadir(w);
  // Las palabras de `SILABAS_*` cuentan también enteras («cua», gemela de «qua»)
  for (const w of palabrasDe(lengua === 'es' ? SILABAS_ES : SILABAS_VA)) { anadir(w); inv.add(w); }
  return inv;
}

/** La familia de la regla de una gemela de morfema escrita a mano. */
function reglaMorfema(buena: string, gemela: string, parte: string | undefined): IdRegla {
  if (parte === 'palabra') return 'compuesta';
  if (parte === 'sufijo') return 'sufijo';
  if (/^i[nm]$/.test(buena) && /^i[nm]$/.test(gemela)) return 'im-pb';
  return 'prefijo';
}

/**
 * La regla de una gemela de sílaba escrita a mano (`gri-fo [gir]`): las mismas letras de una pieza en otro orden son la
 * trabada o la mixta desordenadas (o la inversa al revés); la pieza sin su consonante final, la de la coda; la misma
 * pieza con otra vocal, la de la vocal. Lo demás no se sabe explicar: error en el banco.
 */
export function gemelaManualDeSilaba(piezas: readonly string[], texto: string, imita?: number): { imita: number; regla: IdRegla } | null {
  const ordenadas = (x: string) => [...letrasDe(x)].sort().join('');
  const t = texto.toLowerCase();
  const posiciones = imita !== undefined ? [imita] : piezas.map((_, j) => j);
  for (const j of posiciones) {
    const p = piezas[j]?.toLowerCase();
    if (!p || p === t) continue;
    if (ordenadas(p) === ordenadas(t)) {
      const pt = partesDeSilaba(p);
      if (esTrabada(p)) return { imita: j, regla: 'trabada' };
      if (/^[lr]$/.test(pt.coda)) return { imita: j, regla: 'mixta' };
      if (esInversa(p)) return { imita: j, regla: 'inversa' };
    }
    if (t === p.slice(0, -1) && partesDeSilaba(p).coda.length === 1) return { imita: j, regla: 'coda' };
    const a = letrasDe(p), b = letrasDe(t);
    if (a.length === b.length && [...a].filter((c, k) => c !== b[k]).length === 1 && [...a].every((c, k) => c === b[k] || /[aeiou]/.test(c) && /[aeiou]/.test(b[k]))) {
      return { imita: j, regla: 'vocal' };
    }
  }
  return null;
}

/** La familia de la trampa de una palabra (la regla de su primera gemela que no es de vocal), para la firma. */
const FAMILIA_FIRMA: Partial<Record<IdRegla, string>> = {
  qu: 'qu', qua: 'qu', gu: 'gu', 'gu-dieresis': 'gü', 'm-pb': 'm', h: 'h', 'rr-vocales': 'rr', 'corte-rr-es': 'rr', 'corte-rr-va': 'rr',
  'corte-ss': 'ss', 'corte-tx': 'tx', 'corte-tg': 'tg', ny: 'ny', ll: 'll',
};

/**
 * La firma (el molde): cuántas piezas, el foco, si la pista es un dibujo o una definición, si es un anagrama o
 * cuántos grupos de gemelas tiene (hasta dos: la mesa sale de un tamaño parecido) y, en la ortografía, la familia de
 * su trampa (la n.º k de un equipo no puede ser de la h y la del otro, de la gü).
 */
function firmaDe(n: number, foco: string, dibujo: boolean, anagrama: boolean, gemelas: readonly Gemela[]): string {
  const grupos = new Set(gemelas.map(g => g.grupo)).size;
  const fam = foco === 'ortografia' ? FAMILIA_FIRMA[gemelas.find(g => g.regla !== 'vocal')?.regla ?? 'vocal'] ?? '-' : '-';
  return [Math.min(n, 5), foco, dibujo ? 'd' : 't', anagrama ? 'a' : `g${Math.min(grupos, 2)}`, fam].join('|');
}

/** Lo que se parecen dos firmas del mismo foco (más, mejor), para emparejar una que se ha quedado sola. */
function parecido(a: string, b: string): number {
  const [n1, foco1, p1, t1, f1] = a.split('|');
  const [n2, foco2, p2, t2, f2] = b.split('|');
  if (foco1 !== foco2) return -Infinity;
  return (p1 === p2 ? 20 : 0) + (t1 === t2 ? 8 : t1 === 'a' || t2 === 'a' ? -8 : 0) + (f1 === f2 ? 6 : 0) - Math.abs(Number(n1) - Number(n2)) * 5;
}

/**
 * Que cada firma tenga pareja: una sola toma la más parecida de su foco (`parecido`). Las maestras van aparte (su
 * reparto es otro), así que se emparejan entre ellas.
 */
function emparejar(items: PalabraPuzle[]): PalabraPuzle[] {
  const cuenta = new Map<string, number>();
  const clave = (x: PalabraPuzle, f = x.firma) => `${x.maestra ? 'M' : ''}${f}`;
  for (const x of items) cuenta.set(clave(x), (cuenta.get(clave(x)) ?? 0) + 1);
  return items.map(x => {
    if ((cuenta.get(clave(x)) ?? 0) > 1) return x;
    let mejor: string | null = null, nota = -Infinity;
    for (const [fm, k] of cuenta) {
      if (k < 2 || fm.startsWith('M') !== x.maestra) continue;
      const f = fm.replace(/^M/, '');
      const puntos = parecido(x.firma, f);
      if (puntos > nota || (puntos === nota && mejor !== null && f < mejor)) { nota = puntos; mejor = f; }
    }
    return mejor && nota > -Infinity ? { ...x, firma: mejor } : x;
  });
}

export interface BancoPuzle {
  /** Las palabras de cada lengua y tramo. */
  items: Readonly<Record<LenguaPuzle, Partial<Record<Tramo, readonly PalabraPuzle[]>>>>;
  errores: readonly ErrorBanco[];
  inventario: Readonly<Record<LenguaPuzle, Inventario>>;
}

let cache: BancoPuzle | null = null;

/** Todo el banco, construido una vez. */
export function bancoPuzle(): BancoPuzle {
  if (cache) return cache;
  const inventario = { es: inventarioDe('es'), va: inventarioDe('va') };
  const items: Record<LenguaPuzle, Partial<Record<Tramo, PalabraPuzle[]>>> = { es: {}, va: {} };
  const errores: ErrorBanco[] = [];
  for (const g of GRUPOS) {
    const lista = (items[g.lengua][g.tramo] ??= []);
    for (const l of lineasDe(g)) {
      const err = (motivo: string) => errores.push({ lengua: g.lengua, tramo: g.tramo, linea: l.linea, motivo });
      const palabra = unir(l.piezas, g.lengua);
      const clase = l.partes ? 'morfemas' : 'silabas';
      if (l.piezas.length < 2 || l.piezas.some(p => !p)) { err('menos de dos piezas'); continue; }
      if (clase === 'silabas') {
        const cod = silabasDe(palabra, g.lengua);
        if (cod.join('-') !== l.piezas.join('-')) { err(`el código parte ${cod.join('-')}`); continue; }
      }
      if (l.dibujo && !dibujoPorId(l.dibujo)) { err(`no existe el dibujo ${l.dibujo}`); continue; }
      if (!l.dibujo && !l.definicion) { err('sin dibujo ni definición'); continue; }
      if (g.lengua === 'va' && l.dibujo && dibujoPorId(l.dibujo)!.va.dubtosa) { err('dibujo con la palabra dudosa'); continue; }
      let gemelas: Gemela[];
      if (clase === 'morfemas') {
        gemelas = l.manuales.map((m, grupo) => {
          const quien = (p: string) => (m.parte === 'prefijo' ? p === 'prefijo' : m.parte === 'sufijo' ? p === 'sufijo' : p === 'palabra');
          // En una compuesta, `+puntas` imita a la segunda palabra
          const imita = m.imita ?? Math.max(0, m.segunda ? l.partes!.map(quien).lastIndexOf(true) : l.partes!.findIndex(quien));
          return { texto: m.texto, regla: reglaMorfema(l.piezas[imita], m.texto, m.parte), imita, grupo, ...(m.sentido ? { sentido: m.sentido } : {}) };
        });
      } else if (l.anagrama) {
        gemelas = [];
      } else {
        // Las escritas a mano van primero, cada una en su grupo; después, las de las reglas que no las repitan
        const manuales: Gemela[] = [];
        for (const m of l.manuales) {
          const r = gemelaManualDeSilaba(l.piezas, m.texto, m.imita);
          if (!r) { err(`no se sabe explicar la gemela ${m.texto}`); continue; }
          manuales.push({ texto: m.texto, regla: r.regla, imita: r.imita, grupo: manuales.length });
        }
        const usadas = new Set(manuales.map(m => m.texto));
        const auto = gemelasPorRegla(l.piezas, g.lengua, g.foco, inventario[g.lengua], 3);
        const grupos = [...new Set(auto.map(x => x.grupo))].filter(gr => !auto.some(x => x.grupo === gr && usadas.has(x.texto)));
        gemelas = [...manuales];
        for (const gr of grupos) {
          if (new Set(gemelas.map(x => x.grupo)).size >= 3) break;
          const nuevo = new Set(gemelas.map(x => x.grupo)).size;
          for (const x of auto.filter(y => y.grupo === gr)) gemelas.push({ ...x, grupo: nuevo });
        }
      }
      const id = `pz-${g.lengua}-${g.tramo}-${g.foco}-${quitarTildes(palabra.toLowerCase()).replace(/[^a-zñçü·]/g, '')}`;
      lista.push({
        id, tramos: [g.tramo], foco: g.foco, firma: firmaDe(l.piezas.length, g.foco, !!l.dibujo, l.anagrama, gemelas),
        lengua: g.lengua, palabra, piezas: l.piezas, clase,
        ...(l.partes ? { partes: l.partes, sentidos: l.sentidos } : {}),
        ...(l.dibujo ? { dibujo: l.dibujo } : {}), ...(l.definicion ? { definicion: l.definicion } : {}),
        gemelas, maestra: l.maestra, anagrama: l.anagrama,
        trampa: gemelas.some(x => x.grupo === 0 && x.regla !== 'vocal'),
      });
    }
  }
  for (const lengua of ['es', 'va'] as const) {
    for (const t of Object.keys(items[lengua]) as Tramo[]) items[lengua][t] = emparejar(items[lengua][t]!);
  }
  cache = { items, errores, inventario };
  return cache;
}

/** Las palabras de una lengua y un tramo. */
export const palabrasPuzle = (lengua: LenguaPuzle, tramo: Tramo): readonly PalabraPuzle[] => bancoPuzle().items[lengua][tramo] ?? [];

let lexicos: Record<LenguaPuzle, Set<string>> | null = null;

/** Si una palabra (en minúscula) existe en la lengua: el banco, los dibujos y el léxico generado. */
export function existe(lengua: LenguaPuzle, palabra: string): boolean {
  if (!lexicos) {
    const hacer = (l: LenguaPuzle, extra: string) => {
      const s = new Set(palabrasDe(extra));
      for (const t of Object.values(bancoPuzle().items[l])) for (const x of t ?? []) s.add(x.palabra.toLowerCase());
      for (const d of dibujosPara(l)) s.add(d[l].palabra.toLowerCase());
      return s;
    };
    lexicos = { es: hacer('es', LEXICO_ES), va: hacer('va', LEXICO_VA) };
  }
  return lexicos[lengua].has(palabra.toLowerCase());
}
