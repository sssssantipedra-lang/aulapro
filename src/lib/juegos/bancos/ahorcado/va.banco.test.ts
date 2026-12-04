/**
 * Pruebas del banco en valenciano de «El ahorcado» («El penjat», docs/JUEGOS_DISENO.md, apartado 16.10): 1.º y 2.º
 * salen de los dibujos (`va-p12.ts`) y de 3.º de Primaria a 4.º de ESO están escritos a mano (`va-p34.ts` a
 * `va-e34.ts`), con las reglas de la AVL en `reglas-va.ts`.
 */
import { describe, expect, it } from 'vitest';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { dibujoPorId } from '../../dibujos';
import { silabesVa } from '../../silabesVa';
import type { Tramo } from '../../tramos';
import { pareceCastellano } from '../ciencias/sinCastellano';
import { esAcceptada } from '../valenciano/formesAcceptades';
import {
  CATEGORIAS, LIMITES, MIN_POR_REGLA, MIN_REGLAS_POR_TRAMO, MINIMO_BANCO, REGLAS_VA, SALEN_SOLOS, TECLADO,
  firmaAhorcado, leerEscrita, letraBase, letrasDe, maxDefDe, type BancoEscrito, type EntradaAhorcado, type ReglaVa,
} from './tipos';
import { entradasP12Va, EXCLUIDAS_P12_VA, REGLAS_P12_VA } from './va-p12';
import { VA_P34 } from './va-p34';
import { VA_P56 } from './va-p56';
import { VA_E12 } from './va-e12';
import { VA_E34 } from './va-e34';
import { REGLAS_TEXTO_VA } from './reglas-va';

const ESCRITOS: readonly BancoEscrito<'va'>[] = [VA_P34, VA_P56, VA_E12, VA_E34];
const P12 = entradasP12Va();
const LEIDOS: { tramo: Tramo; entradas: EntradaAhorcado[] }[] = [
  { tramo: 'p12', entradas: P12 },
  ...ESCRITOS.map(b => ({ tramo: b.tramo as Tramo, entradas: b.entradas.map(e => leerEscrita('va', b.tramo, e)) })),
];
const TODAS = LEIDOS.flatMap(b => b.entradas);

/** Sin accents, sin dièresi, sin punt volat y en minúscula: «Col·legi» y «collegi» son la misma palabra. */
const normal = (s: string): string =>
  s.toLocaleLowerCase('ca').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/·/g, '');
/**
 * Palabras que `pareceCastellano` señala porque el castellano también las tiene, pero que son valenciano normativo en
 * su frase (la tela d’una manta, no té por, en forma de con, unes peces, hi ha, els pares, ella…). Una nueva entra aquí
 * solo después de comprobar en el DNV que es la forma valenciana en esa definición.
 */
const VALENCIANES = new Set(['tela', 'ha', 'por', 'pares', 'flota', 'con', 'peces', 'ven', 'autobús', 'ella', 'regla']);
/** Los nombres de las letras, que salen en el texto de las reglas («davant e, i»). */
const LLETRES = new Set(['a', 'e', 'i', 'o', 'u']);

const palabrasDe = (s: string): string[] =>
  s.split(/[\s’']+/).map(t => normal(t.replace(/[^\p{L}·]/gu, ''))).filter(Boolean);

describe('El penjat, banco en valenciano: forma', () => {
  it('los ids no se repiten', () => {
    expect(idsRepetidos(TODAS)).toEqual([]);
  });

  it('ninguna palabra sale en dos tramos ni dos veces en el mismo, ni dos que solo cambian por el accent', () => {
    const visto = new Map<string, string>();
    const dobles: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      for (const e of entradas) {
        const k = normal(e.palabra);
        if (visto.has(k)) dobles.push(`${e.palabra} (${visto.get(k)} y ${tramo})`);
        else visto.set(k, tramo);
      }
    }
    expect(dobles).toEqual([]);
  });

  it('cada palabra va en minúscula, con letras del teclado valenciano y del largo de su tramo', () => {
    const mal: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      const { min, max } = LIMITES[tramo];
      for (const e of entradas) {
        const p = e.palabra;
        if (p !== p.toLocaleLowerCase('ca')) mal.push(`${p}: mayúscula`);
        if (/\s|-/.test(p)) mal.push(`${p}: espacio o guion`);
        for (const c of p) {
          if (SALEN_SOLOS.includes(c)) continue;
          if (!/^\p{L}$/u.test(c)) mal.push(`${p}: «${c}» no es una letra`);
          const t = letraBase(c);
          if (!t || !TECLADO.va.includes(t)) mal.push(`${p}: «${c}» sin tecla`);
          if (/[áñìùâêîôû]/.test(c)) mal.push(`${p}: «${c}» no es valenciano`);
        }
        if (p.includes('·') && !/l·l/.test(p)) mal.push(`${p}: punt volat fuera de l·l`);
        if (/(?<!n)y/.test(p)) mal.push(`${p}: «y» fuera de ny`);
        const n = letrasDe(p).length;
        if (n < min || n > max) mal.push(`${p}: ${n} letras en ${tramo}`);
        if (e.firma !== firmaAhorcado(p)) mal.push(`${p}: firma`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('ninguna palabra es de las que la AVL acepta también escritas de otra manera', () => {
    // Con dos formas buenas, el equipo que escribe la otra no ha fallado: se buscaría una sin saber cuál
    expect(TODAS.filter(e => esAcceptada(e.palabra)).map(e => e.palabra)).toEqual([]);
    // Las que el DNV recoge con dos grafías y aún no están en `formesAcceptades.ts` (tisores y estisores, bròquil y
    // bròcoli, xemeneia y ximenera)
    const DOBLES_DNV = ['tisores', 'estisores', 'bròquil', 'bròcoli', 'xemeneia', 'ximenera'];
    expect(TODAS.filter(e => DOBLES_DNV.includes(e.palabra)).map(e => e.palabra)).toEqual([]);
  });

  it('ninguna palabra con u e i en hiato sin dièresi (construir, lluir, egoisme): silabesVa no la parte bien', () => {
    // La GNV no pone dièresi en los infinitivos en -uir y sus formas (-uint, -uiré, -uiria) ni en -isme, -ista detrás de
    // vocal, pero la u y la i siguen en hiato (cons-tru-ir); detrás de g o q, la u no suena (seguir)
    const HIAT = /([^gq]u(ir|int|iré|iria)|[aeiou](isme|ista))$/;
    expect(TODAS.filter(e => HIAT.test(e.palabra)).map(e => e.palabra)).toEqual([]);
  });

  it('la categoría existe y el dibujo, si lo hay, también', () => {
    const mal = TODAS.filter(e => !(e.categoria in CATEGORIAS) || (e.dibujo !== null && !dibujoPorId(e.dibujo))).map(e => e.palabra);
    expect(mal).toEqual([]);
  });

  it('1.º y 2.º no tienen definición (la pista es el dibujo) y cada palabra dice su dibujo', () => {
    for (const e of P12) {
      expect(e.definicion).toBeNull();
      expect(e.dibujo).not.toBeNull();
      expect(normal(dibujoPorId(e.dibujo!)!.va.palabra)).toBe(normal(e.palabra));
    }
    for (const x of EXCLUIDAS_P12_VA) expect(P12.some(e => e.palabra === x), x).toBe(false);
    // Una regla de 1.º y 2.º que no llega a salir es una errata en la lista
    expect(Object.keys(REGLAS_P12_VA).filter(p => !P12.some(e => e.palabra === p))).toEqual([]);
  });
});

describe('El penjat, banco en valenciano: definiciones', () => {
  it('cada definición cabe en su tramo, empieza en mayúscula, acaba en punto y no lleva rayas', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      const max = maxDefDe('va', b.tramo);
      for (const e of b.entradas) {
        const d = e.def.trim();
        const n = d.split(/\s+/).length;
        if (!d) mal.push(`${e.palabra}: sin definición`);
        if (n > max) mal.push(`${e.palabra}: ${n} palabras (${max} como mucho)`);
        if (!d.endsWith('.')) mal.push(`${e.palabra}: sin punto final`);
        if (d[0] !== d[0].toLocaleUpperCase('ca')) mal.push(`${e.palabra}: minúscula al principio`);
        if (/[—–]/.test(d)) mal.push(`${e.palabra}: raya larga`);
        if (/'/.test(d)) mal.push(`${e.palabra}: apóstrofo recto (va ’)`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('ninguna definición dice la palabra ni una de su familia (sus cinco primeras letras, o la palabra dentro de otra)', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      for (const e of b.entradas) {
        const p = normal(e.palabra);
        const raiz = p.slice(0, 5);
        // «Comprovar» lleva «provar» dentro: la pista daría la respuesta
        const delatan = palabrasDe(e.def).filter(t => t.startsWith(raiz) || t === p || (p.length >= 4 && t.includes(p)));
        if (delatan.length) mal.push(`${e.palabra}: ${delatan.join(', ')}`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('las definiciones no llevan castellano', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      for (const e of b.entradas) {
        const malas = pareceCastellano(e.def).filter(x => !VALENCIANES.has(x));
        if (malas.length) mal.push(`${e.palabra}: ${malas.join(', ')}`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('nada de nombres de personas ni de muerte, violencia, armas, enfermedades, religión o política de partido', () => {
    const NOMBRES = ['lucia', 'marta', 'joan', 'maria', 'josep', 'anna', 'carles', 'laura', 'pere', 'sofia', 'hugo', 'daniel', 'paula', 'mario', 'julia', 'pep', 'vicent', 'jordi', 'nuria', 'toni', 'merce', 'neus'];
    const PROHIBIDES = ['mort', 'morts', 'morir', 'mor', 'matar', 'guerra', 'guerres', 'batalla', 'arma', 'armes', 'pistola', 'fusell', 'malaltia', 'malalties', 'cancer', 'esglesia', 'religio', 'droga', 'droges', 'preso', 'cadaver', 'assassi', 'veri', 'partit', 'partits'];
    // «Déu» se mira con su accent: «deu» es el número
    const AMB_ACCENT = ['déu', 'déus'];
    const mal: string[] = [];
    for (const e of TODAS) {
      for (const t of [normal(e.palabra), ...palabrasDe(e.definicion ?? '')]) {
        if (NOMBRES.includes(t) || PROHIBIDES.includes(t)) mal.push(`${e.palabra}: ${t}`);
      }
      for (const t of (e.definicion ?? '').toLocaleLowerCase('ca').split(/[^\p{L}]+/u)) if (AMB_ACCENT.includes(t)) mal.push(`${e.palabra}: ${t}`);
    }
    expect(mal).toEqual([]);
  });
});

describe('El penjat, banco en valenciano: los dos equipos', () => {
  it('cada tramo llega al mínimo en cada foco', () => {
    for (const { tramo, entradas } of LEIDOS) {
      const focos = tramo === 'p12' ? ['cortas', 'largas'] : ['vocabulario', 'ortografia'];
      for (const f of focos) {
        const n = entradas.filter(e => e.foco === f).length;
        expect(n, `${tramo} ${f}`).toBeGreaterThanOrEqual(MINIMO_BANCO[tramo].porFoco);
      }
    }
  });

  it('cada palabra tiene pareja de firma en su tramo y su foco', () => {
    for (const { tramo, entradas } of LEIDOS) {
      for (const f of new Set(entradas.map(e => e.foco))) {
        expect(firmasSinPareja(entradas.filter(e => e.foco === f)), `${tramo} ${f}`).toEqual([]);
      }
    }
  });
});

describe('El penjat, banco en valenciano: ortografía', () => {
  it('cada regla tiene su texto, de una línea, y no hay textos de reglas que no existen', () => {
    expect(Object.keys(REGLAS_TEXTO_VA).sort()).toEqual([...REGLAS_VA].sort());
    for (const r of REGLAS_VA) {
      const t = REGLAS_TEXTO_VA[r];
      expect(t.split(/\s+/).length, r).toBeLessThanOrEqual(15);
      expect(t.endsWith('.'), r).toBe(true);
      expect(/[—–\n']/.test(t), r).toBe(false);
      expect(pareceCastellano(t).filter(x => !LLETRES.has(x) && !VALENCIANES.has(x)), r).toEqual([]);
    }
  });

  it('en los tramos escritos, cada regla sale 3 veces o más y cada tramo tiene 6 reglas o más', () => {
    for (const { tramo, entradas } of LEIDOS.filter(b => b.tramo !== 'p12')) {
      const cuenta = new Map<string, number>();
      for (const e of entradas) if (e.regla) cuenta.set(e.regla, (cuenta.get(e.regla) ?? 0) + 1);
      expect(cuenta.size, tramo).toBeGreaterThanOrEqual(MIN_REGLAS_POR_TRAMO);
      for (const [r, n] of cuenta) expect(n, `${tramo} ${r}`).toBeGreaterThanOrEqual(MIN_POR_REGLA);
    }
  });

  const V = '[aeiouàèéíòóúïü]';
  /** Lo que tiene que tener la palabra (tal cual, con sus accents) para que su regla venga a cuento. */
  const PATRON: Record<ReglaVa, RegExp> = {
    // z: a principio de palabra o detrás de consonante (nunca la de tz, que es otro sonido)
    ss: new RegExp(`${V}ss${V}`), 's-sonora': new RegExp(`${V}s${V}`), z: /(^|[bcdfgjklmnpqrsvx])z/,
    tz: new RegExp(`${V}tz`), 'c-cedilla': /ç/, 'c-ce-ci': /c[eèéiíï]/,
    qu: /qu/, gu: /gu/, dieresi: /[üï]/,
    // tx entre vocales; a final de palabra, -ig y, en pocas (despatx), -tx, que explica la regla de ig
    'g-ge-gi': /g[eèéiíï]/, 'j-ja-jo-ju': /j/, 'tg-tj': new RegExp(`${V}t[gj]`), tx: new RegExp(`${V}tx${V}`), ig: /(ig|tx)s?$/,
    'l-geminada': /l·l/, ll: /ll/, ny: /ny/, ix: /ix/, 'x-inicial': /^x/,
    h: /h/, 'h-prefix': /^h(idr|ex[aà]|ept|emi|ip|eter|omo)/, 'b-v-diferent': /[bv]/, 'b-v-uso': /[bv]/, 'mp-mb': /m[pb]/,
    'consonant-final': /(nt|nc|ng|mp|rt|rd|lt|ld|d)s?$/, rr: new RegExp(`${V}rr${V}`),
  };

  it('la palabra tiene lo que dice su regla', () => {
    const mal = TODAS.filter(e => e.regla && !PATRON[e.regla as ReglaVa].test(e.palabra)).map(e => `${e.palabra} (${e.regla})`);
    expect(mal).toEqual([]);
  });

  it('la ç nunca va delante de e o i, y la regla de la g no se pone a una palabra con j', () => {
    const mal = TODAS.filter(e =>
      (/ç[eèéiíï]/.test(e.palabra)) || (e.regla === 'g-ge-gi' && /j/.test(e.palabra)),
    ).map(e => e.palabra);
    expect(mal).toEqual([]);
  });

  it('la h de un prefijo griego lleva su regla, no la de «no segueix cap regla»', () => {
    expect(TODAS.filter(e => e.regla === 'h' && PATRON['h-prefix'].test(e.palabra)).map(e => e.palabra)).toEqual([]);
  });
});

describe('El penjat, banco en valenciano: sílabas', () => {
  it('cada palabra se parte en sílabas que vuelven a formarla, todas con vocal', () => {
    const mal: string[] = [];
    for (const e of TODAS) {
      const s = silabesVa(e.palabra);
      if (s.join('') !== e.palabra.replace(/·/g, '')) mal.push(`${e.palabra}: ${s.join('-')}`);
      if (s.some(x => !/[aeiouàèéíòóúïü]/.test(x))) mal.push(`${e.palabra}: ${s.join('-')}`);
    }
    expect(mal).toEqual([]);
  });

  it('las palabras con dígrafo, dièresi o ela geminada se parten bien', () => {
    const CASOS: [string, string][] = [
      ['pingüí', 'pin-güí'], ['raïm', 'ra-ïm'], ['cotxe', 'cot-xe'], ['metge', 'met-ge'], ['abella', 'a-be-lla'],
      ['muntanya', 'mun-ta-nya'], ['guitarra', 'gui-tar-ra'], ['col·lectiu', 'col-lec-tiu'], ['aigua', 'ai-gua'],
    ];
    const enBanco = new Set(TODAS.map(e => e.palabra));
    for (const [p, s] of CASOS) {
      if (!enBanco.has(p)) continue;
      expect(silabesVa(p).join('-'), p).toBe(s);
    }
    expect(CASOS.filter(([p]) => enBanco.has(p)).length).toBeGreaterThanOrEqual(5);
  });
});
