/**
 * Pruebas del banco en inglés de «El ahorcado» («Hangman», docs/JUEGOS_DISENO.md, apartado 16.10): 1.º y 2.º salen de
 * los dibujos (`en-p12.ts`) y de 3.º de Primaria a 4.º de ESO están escritos a mano (`en-p34.ts` a `en-e34.ts`), con el
 * texto de cada regla en los tres idiomas de la interfaz en `reglas-en.ts`. Inglés británico.
 */
import { describe, expect, it } from 'vitest';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { dibujoPorId, dibujosPara } from '../../dibujos';
import type { Tramo } from '../../tramos';
import {
  CATEGORIAS, LIMITES, MIN_POR_REGLA, MIN_REGLAS_POR_TRAMO, MINIMO_BANCO, REGLAS_EN, SALEN_SOLOS, TECLADO,
  firmaAhorcado, leerEscrita, letraBase, letrasDe, maxDefDe, type BancoEscrito, type EntradaAhorcado, type ReglaEn,
} from './tipos';
import { entradasP12En, EXCLUIDAS_P12_EN, REGLAS_P12_EN } from './en-p12';
import { EN_P34 } from './en-p34';
import { EN_P56 } from './en-p56';
import { EN_E12 } from './en-e12';
import { EN_E34 } from './en-e34';
import { REGLAS_TEXTO_EN } from './reglas-en';

const ESCRITOS: readonly BancoEscrito<'en'>[] = [EN_P34, EN_P56, EN_E12, EN_E34];
const P12 = entradasP12En();
const LEIDOS: { tramo: Tramo; entradas: EntradaAhorcado[] }[] = [
  { tramo: 'p12', entradas: P12 },
  ...ESCRITOS.map(b => ({ tramo: b.tramo as Tramo, entradas: b.entradas.map(e => leerEscrita('en', b.tramo, e)) })),
];
const TODAS = LEIDOS.flatMap(b => b.entradas);
const ESCRITAS = ESCRITOS.flatMap(b => b.entradas.map(e => ({ tramo: b.tramo, e })));

const palabrasDe = (s: string): string[] => s.toLowerCase().split(/\s+/).map(t => t.replace(/[^a-z]/g, '')).filter(Boolean);

describe('El ahorcado, banco en inglés: forma', () => {
  it('cada banco escrito es de su lengua y de su tramo', () => {
    expect(ESCRITOS.map(b => `${b.lengua}-${b.tramo}`)).toEqual(['en-p34', 'en-p56', 'en-e12', 'en-e34']);
  });

  it('los ids no se repiten', () => {
    expect(idsRepetidos(TODAS)).toEqual([]);
  });

  it('ninguna palabra sale en dos tramos ni dos veces en el mismo', () => {
    const visto = new Map<string, string>();
    const dobles: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      for (const e of entradas) {
        if (visto.has(e.palabra)) dobles.push(`${e.palabra} (${visto.get(e.palabra)} y ${tramo})`);
        else visto.set(e.palabra, tramo);
      }
    }
    expect(dobles).toEqual([]);
  });

  it('cada palabra va en minúscula, una sola, con letras de la A a la Z y del largo de su tramo', () => {
    const mal: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      const { min, max } = LIMITES[tramo];
      for (const e of entradas) {
        const p = e.palabra;
        // Sin espacios, guiones ni apóstrofos (nada de «don't» ni de «ice cream»), y sin tildes
        if (!/^[a-z]+$/.test(p)) mal.push(`${p}: solo letras minúsculas de la a a la z`);
        for (const c of p) {
          if (SALEN_SOLOS.includes(c)) continue;
          const t = letraBase(c);
          if (!t || !TECLADO.en.includes(t)) mal.push(`${p}: «${c}» sin tecla`);
        }
        const n = letrasDe(p).length;
        if (n < min || n > max) mal.push(`${p}: ${n} letras en ${tramo}`);
        if (e.firma !== firmaAhorcado(p)) mal.push(`${p}: firma`);
        if (e.lengua !== 'en' || e.tramo !== tramo || e.id !== `en-${tramo}-${p}`) mal.push(`${p}: id, lengua o tramo`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('la categoría existe y el dibujo, si lo hay, también y dice la palabra', () => {
    const mal: string[] = [];
    for (const e of TODAS) {
      if (!(e.categoria in CATEGORIAS)) mal.push(`${e.palabra}: categoría ${e.categoria}`);
      if (e.dibujo === null) continue;
      const d = dibujoPorId(e.dibujo);
      if (!d) mal.push(`${e.palabra}: no existe el dibujo ${e.dibujo}`);
      else if (d.en.palabra !== e.palabra) mal.push(`${e.palabra}: el dibujo ${e.dibujo} es «${d.en.palabra}»`);
    }
    expect(mal).toEqual([]);
  });

  it('en Primaria, la palabra lleva su dibujo siempre que el catálogo lo tenga', () => {
    const porPalabra = new Map<string, string[]>();
    for (const d of dibujosPara('en')) porPalabra.set(d.en.palabra, [...(porPalabra.get(d.en.palabra) ?? []), d.id]);
    const mal: string[] = [];
    for (const { tramo, entradas } of LEIDOS.filter(b => b.tramo === 'p34' || b.tramo === 'p56')) {
      for (const e of entradas) {
        const ids = porPalabra.get(e.palabra) ?? [];
        // Una palabra con dos dibujos («fish») no dice cuál: no se exige
        if (ids.length === 1 && e.dibujo !== ids[0]) mal.push(`${e.palabra} (${tramo}): falta ${ids[0]}`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('1.º y 2.º no tienen definición (la pista es el dibujo) y cada palabra dice su dibujo', () => {
    for (const e of P12) {
      expect(e.definicion).toBeNull();
      expect(e.dibujo).not.toBeNull();
      expect(dibujoPorId(e.dibujo!)!.en.palabra).toBe(e.palabra);
    }
    for (const x of EXCLUIDAS_P12_EN) expect(P12.some(e => e.palabra === x), x).toBe(false);
    // Una regla de 1.º y 2.º que no llega a salir es una errata en la lista
    for (const p of Object.keys(REGLAS_P12_EN)) expect(P12.some(e => e.palabra === p), p).toBe(true);
  });

  it('«ojo» solo en las palabras con regla de ortografía', () => {
    expect(TODAS.filter(e => e.ojo && !e.regla).map(e => e.palabra)).toEqual([]);
  });
});

describe('El ahorcado, banco en inglés: definiciones', () => {
  it('cada definición cabe en su tramo, empieza en mayúscula, acaba en punto y no lleva rayas', () => {
    const mal: string[] = [];
    for (const { tramo, e } of ESCRITAS) {
      const max = maxDefDe('en', tramo);
      const d = e.def.trim();
      const n = d.split(/\s+/).length;
      if (!d) mal.push(`${e.palabra}: sin definición`);
      if (n > max) mal.push(`${e.palabra}: ${n} palabras (${max} como mucho)`);
      if (!d.endsWith('.')) mal.push(`${e.palabra}: sin punto final`);
      if (d[0] !== d[0].toUpperCase()) mal.push(`${e.palabra}: minúscula al principio`);
      if (/[—–]/.test(d)) mal.push(`${e.palabra}: raya larga o media`);
    }
    expect(mal).toEqual([]);
  });

  it('en 3.º y 4.º, la definición es de 8 palabras como mucho (vocabulario de A1)', () => {
    expect(maxDefDe('en', 'p34')).toBe(8);
    expect(EN_P34.entradas.filter(e => e.def.trim().split(/\s+/).length > 8).map(e => e.palabra)).toEqual([]);
  });

  it('ninguna definición dice la palabra ni una de su familia (sus cinco primeras letras)', () => {
    const mal: string[] = [];
    for (const { e } of ESCRITAS) {
      const raiz = e.palabra.slice(0, 5);
      const delatan = palabrasDe(e.def).filter(t => t.startsWith(raiz) || t === e.palabra);
      if (delatan.length) mal.push(`${e.palabra}: ${delatan.join(', ')}`);
    }
    expect(mal).toEqual([]);
  });

  it('ninguna definición dice una parte de la palabra (room en bedroom, ball en football, knee en kneel)', () => {
    // Una palabra de la pista, o su forma sin -s, -es, -ed o -ing, dentro de la palabra: de 4 letras o más, en
    // cualquier sitio; de 3 (day en birthday, cup en cupboard), al principio o al final. No ve una familia que cambia
    // la raíz (frozen y freezer, thinking y thoughtful): eso sigue siendo cosa de quien escribe el banco
    const formas = (t: string): string[] => [t, t.replace(/(es|s|ed|ing)$/, ''), t.replace(/s$/, '')];
    const dentro = (p: string, t: string): boolean =>
      t !== p && (t.length >= 4 ? p.includes(t) : t.length === 3 && (p.startsWith(t) || p.endsWith(t)));
    const mal: string[] = [];
    for (const { e } of ESCRITAS) {
      const partes = palabrasDe(e.def).flatMap(formas).filter(t => dentro(e.palabra, t));
      if (partes.length) mal.push(`${e.palabra}: ${[...new Set(partes)].join(', ')}`);
    }
    expect(mal).toEqual([]);
  });

  it('inglés británico: ni en las palabras ni en las definiciones hay grafías ni palabras americanas', () => {
    const AMERICANAS = [
      'color', 'colors', 'colorful', 'favorite', 'center', 'centers', 'theater', 'neighbor', 'neighbors', 'neighborhood',
      'gray', 'honor', 'honorable', 'humor', 'jewelry', 'traveled', 'traveling', 'meter', 'meters', 'liter', 'catalog',
      'defense', 'mom', 'candy', 'cookie', 'cookies', 'truck', 'trucks', 'elevator', 'apartment', 'soccer', 'eraser',
      'flashlight', 'sidewalk', 'vacation', 'sneakers', 'pants', 'diaper', 'garbage', 'trash', 'math',
      'pajamas', 'yogurt', 'airplane', 'civilization', 'globalization', 'urbanization', 'organize', 'analyze',
    ];
    const mal: string[] = [];
    for (const e of TODAS) {
      for (const t of [e.palabra, ...palabrasDe(e.definicion ?? '')]) if (AMERICANAS.includes(t)) mal.push(`${e.palabra}: ${t}`);
    }
    expect(mal).toEqual([]);
  });

  it('nada de nombres de personas ni de muerte, violencia, armas, enfermedades, religión o política', () => {
    const NOMBRES = [
      'john', 'mary', 'peter', 'tom', 'anna', 'emma', 'james', 'lucy', 'sarah', 'david', 'jack', 'harry', 'oliver',
      'sophie', 'sam', 'kate', 'paul', 'lucia', 'pablo', 'marta', 'maria', 'jose', 'pedro', 'laura', 'hugo',
    ];
    const PROHIBIDAS = [
      'death', 'dead', 'die', 'dies', 'died', 'kill', 'kills', 'killed', 'murder', 'war', 'wars', 'battle', 'weapon',
      'weapons', 'gun', 'guns', 'sword', 'swords', 'bomb', 'blood', 'fight', 'attack', 'soldier', 'army', 'illness',
      'disease', 'sick', 'cancer', 'virus', 'drug', 'drugs', 'poison', 'prison', 'god', 'gods', 'church', 'religion',
      'pray', 'election', 'vote', 'government', 'politics',
    ];
    const mal: string[] = [];
    for (const e of TODAS) {
      for (const t of [e.palabra, ...palabrasDe(e.definicion ?? '')]) {
        if (NOMBRES.includes(t) || PROHIBIDAS.includes(t)) mal.push(`${e.palabra}: ${t}`);
      }
    }
    expect(mal).toEqual([]);
  });
});

describe('El ahorcado, banco en inglés: los dos equipos', () => {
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

describe('El ahorcado, banco en inglés: ortografía', () => {
  it('cada regla tiene su texto en los tres idiomas, de una línea, y no hay textos de reglas que no existen', () => {
    expect(Object.keys(REGLAS_TEXTO_EN).sort()).toEqual([...REGLAS_EN].sort());
    for (const r of REGLAS_EN) {
      for (const idioma of ['es', 'ca', 'en'] as const) {
        const t = REGLAS_TEXTO_EN[r][idioma];
        expect(t.split(/\s+/).length, `${r} ${idioma}`).toBeLessThanOrEqual(15);
        expect(t.endsWith('.'), `${r} ${idioma}`).toBe(true);
        expect(/[—–\n]/.test(t), `${r} ${idioma}`).toBe(false);
      }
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

  it('las reglas son del inglés', () => {
    const mal = TODAS.filter(e => e.regla && !(REGLAS_EN as readonly string[]).includes(e.regla)).map(e => `${e.palabra} (${e.regla})`);
    expect(mal).toEqual([]);
  });

  /** Lo que tiene que tener la palabra para que su regla venga a cuento. */
  const PATRON: Record<ReglaEn, RegExp> = {
    'silent-k': /kn/, 'silent-w': /wr|answ/, 'silent-b': /mb|bt/, 'silent-h': /^ho|rh|xh|eh|ph|sch/, 'silent-gh': /gh/,
    'silent-l': /al[kfm]|ould|olk/, 'silent-t': /stle|sten|ften/, 'magic-e': /[aeiouy][bcdfgklmnprstvz]e$/,
    'double-consonant': /([bcdfgklmnprstz])\1/, ck: /ck/, tch: /tch/, ph: /ph/, wh: /wh/, igh: /igh/, 'ee-ea': /ee|ea/,
    'ai-ay': /ai|ay/, 'oa-ow': /oa|ow/, 'c-soft': /c[eiy]/, 'g-soft': /g[eiy]/, qu: /qu/, 'le-ending': /[^aeiou]le$/,
  };

  it('la palabra tiene lo que dice su regla', () => {
    const mal = TODAS.filter(e => e.regla && !PATRON[e.regla as ReglaEn].test(e.palabra)).map(e => `${e.palabra} (${e.regla})`);
    expect(mal).toEqual([]);
  });
});
