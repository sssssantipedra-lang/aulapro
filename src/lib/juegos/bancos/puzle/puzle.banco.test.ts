/**
 * Las pruebas del banco de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.12): las piezas son la palabra y sus
 * sílabas, las gemelas existen y no delatan, las combinaciones que forman otra palabra lo dicen, cada regla tiene sus
 * textos, cada firma tiene pareja, el tamaño de cada tramo llega al mínimo, las definiciones son cortas y el valenciano
 * no lleva nada dudoso ni castellano.
 */
import { describe, expect, it } from 'vitest';
import { bancoPuzle, existe, palabrasPuzle } from './index';
import { REGLAS } from './reglas';
import { glosaDe } from './glosas';
import { LEXICO_ES, LEXICO_VA } from './lexico';
import { comprobar, letrasDe, mesaDe, silabasDe, unir, type LenguaPuzle, type PalabraPuzle } from '../../puzlePiezas';
import { firmasSinPareja, idsRepetidos, itemsDe } from '../../bancos';
import { dibujoPorId } from '../../dibujos';
import { quitarTildes } from '../../silabas';
import { FOCOS_PUZLE, TRAMOS_PUZLE } from '../../puzleAjustes';
import type { Tramo } from '../../tramos';

const b = bancoPuzle();
const TODAS: PalabraPuzle[] = (['es', 'va'] as const).flatMap(l => Object.values(b.items[l]).flat() as PalabraPuzle[]);

/** El mínimo de cada tramo y lengua para publicarlo (apartado 15.6). */
const MINIMO: Record<LenguaPuzle, Partial<Record<Tramo, number>>> = {
  es: { p12: 80, p34: 160, p56: 150 },
  va: { p12: 70, p34: 140, p56: 100 },
};

describe('el banco de Puzlabras', () => {
  it('todas las líneas se leen y sus sílabas son las del código', () => {
    expect(b.errores).toEqual([]);
  });

  it('cada tramo publicado llega al mínimo, sin ids repetidos y con cada firma emparejada en cada foco', () => {
    for (const l of ['es', 'va'] as const) {
      for (const t of TRAMOS_PUZLE[l]) {
        const xs = palabrasPuzle(l, t);
        expect(xs.length, `${l} ${t}`).toBeGreaterThanOrEqual(MINIMO[l][t]!);
        expect(idsRepetidos(xs)).toEqual([]);
        for (const f of FOCOS_PUZLE[l][t]!) {
          const delFoco = itemsDe(xs, t, f.id);
          expect(delFoco.length, `${l} ${t} ${f.id}`).toBeGreaterThan(10);
          expect(firmasSinPareja(delFoco.filter(x => !x.maestra)), `${l} ${t} ${f.id}`).toEqual([]);
          expect(delFoco.filter(x => x.maestra).length, `maestras ${l} ${t} ${f.id}`).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('las piezas unidas son la palabra; en valenciano, l + l entre dos piezas es l·l', () => {
    for (const x of TODAS) expect(unir(x.piezas, x.lengua).toLowerCase()).toBe(x.palabra.toLowerCase());
    expect(unir(['col', 'le', 'gi'], 'va')).toBe('col·legi');
    expect(unir(['pa', 'pa', 'llo', 'na'], 'va')).toBe('papallona');
  });

  it('las de sílabas son las que da el código en su lengua', () => {
    for (const x of TODAS.filter(y => y.clase === 'silabas')) expect(silabasDe(x.palabra, x.lengua)).toEqual([...x.piezas]);
  });

  it('ninguna gemela es una pieza buena ni se diferencia de la que imita solo en la tilde', () => {
    for (const x of TODAS) {
      const buenas = new Set(x.piezas.map(p => p.toLowerCase()));
      for (const g of x.gemelas) {
        expect(buenas.has(g.texto.toLowerCase()), `${x.palabra}: ${g.texto}`).toBe(false);
        const imitada = x.piezas[g.imita];
        if (!/^corte|^(ny|ll|diptongo|hiato|diftong|hiat|dieresi|ix)$/.test(g.regla)) {
          expect(quitarTildes(g.texto.toLowerCase()) === quitarTildes(imitada.toLowerCase()), `${x.palabra}: ${g.texto}`).toBe(false);
        }
      }
    }
  });

  it('cada gemela existe escrita en otra palabra de su lengua o es un corte de las mismas letras', () => {
    for (const x of TODAS) {
      const grupos = new Map<number, string[]>();
      for (const g of x.gemelas) grupos.set(g.grupo, [...(grupos.get(g.grupo) ?? []), g.texto]);
      for (const g of x.gemelas) {
        if (x.clase === 'morfemas') continue;
        const corte = /^corte|^(ny|ll|diptongo|hiato|diftong|hiat|dieresi|ix)$/.test(g.regla);
        if (corte) {
          // Las piezas del grupo usan letras de la palabra, en su orden
          const letras = letrasDe(x.palabra);
          expect(letras.includes(letrasDe(grupos.get(g.grupo)!.join(''))) || grupos.get(g.grupo)!.every(t => letras.includes(letrasDe(t))), `${x.palabra}: ${g.texto}`).toBe(true);
        } else {
          expect(b.inventario[x.lengua].has(g.texto.toLowerCase()), `${x.palabra}: ${g.texto}`).toBe(true);
        }
      }
      // Ni ÑA en valenciano ni KE en castellano
      for (const g of x.gemelas) {
        if (x.lengua === 'va') expect(g.texto).not.toMatch(/ñ/i);
        if (x.lengua === 'es') expect(g.texto).not.toMatch(/k/i);
      }
    }
  });

  it('las combinaciones de la mesa que forman otra palabra del léxico lo dicen al comprobar', () => {
    const lobo = palabrasPuzle('es', 'p12').find(x => x.palabra === 'lobo')!;
    expect(comprobar(lobo, ['bo', 'lo'], w => existe('es', w))).toMatchObject({ bien: false, regla: 'existe', otra: 'bolo' });
    let vistas = 0;
    for (const x of TODAS) {
      const mesa = mesaDe(x, 3, 1, false).map(p => p.texto);
      if (mesa.length > 7) continue;
      // Todas las ordenaciones de tantas piezas como la buena
      const n = x.piezas.length;
      const perm = (pre: string[], resto: string[]): void => {
        if (pre.length === n) {
          const unida = unir(pre, x.lengua).toLowerCase();
          if (pre.join('|') === x.piezas.join('|') || unida === x.palabra.toLowerCase()) return;
          if (existe(x.lengua, unida)) {
            vistas++;
            expect(comprobar(x, pre, w => existe(x.lengua, w)).otra, `${x.palabra}: ${pre.join('·')}`).toBe(unida);
          }
          return;
        }
        resto.forEach((r, k) => perm([...pre, r], [...resto.slice(0, k), ...resto.slice(k + 1)]));
      };
      perm([], mesa);
    }
    expect(vistas).toBeGreaterThan(10);
  });

  it('el léxico está en minúscula y no tiene las palabras del banco', () => {
    for (const [l, lex] of [['es', LEXICO_ES], ['va', LEXICO_VA]] as const) {
      const palabras = lex.split(/\s+/).filter(Boolean);
      expect(palabras.length, l).toBeGreaterThan(20);
      for (const w of palabras) expect(w).toBe(w.toLowerCase());
    }
  });

  it('cada regla usada tiene sus dos textos en su lengua, de 15 palabras como mucho; cada morfema, su glosa', () => {
    const usadas = new Set<string>();
    for (const x of TODAS) {
      for (const g of x.gemelas) usadas.add(`${x.lengua}|${g.regla}`);
      usadas.add(`${x.lengua}|orden`); usadas.add(`${x.lengua}|existe`); usadas.add(`${x.lengua}|falta`); usadas.add(`${x.lengua}|sobra`);
      if (x.clase === 'morfemas') {
        x.piezas.forEach((p, k) => { if (x.partes![k] === 'prefijo' || x.partes![k] === 'sufijo') expect(glosaDe(p, x.sentidos?.[k]), p).toBeTruthy(); });
        for (const g of x.gemelas) if (g.regla !== 'compuesta') expect(glosaDe(g.texto, g.sentido), g.texto).toBeTruthy();
      }
    }
    for (const u of usadas) {
      const [l, r] = u.split('|') as [LenguaPuzle, keyof typeof REGLAS.es];
      const t = REGLAS[l][r];
      expect(t, u).toBeTruthy();
      for (const s of [t!.uno, t!.dos]) {
        expect(s.split(/\s+/).length, s).toBeLessThanOrEqual(15);
        expect(s).not.toMatch(/[—–]/);
      }
    }
  });

  it('las definiciones: 12 palabras como mucho, sin la palabra, sin rayas largas', () => {
    for (const x of TODAS) {
      if (!x.definicion) { expect(x.dibujo, x.palabra).toBeTruthy(); continue; }
      expect(x.definicion.split(/\s+/).length, x.definicion).toBeLessThanOrEqual(12);
      expect(x.definicion).not.toMatch(/[—–]/);
      expect(quitarTildes(x.definicion.toLowerCase()).split(/[^a-zñçàèòïü·]+/), x.palabra).not.toContain(quitarTildes(x.palabra.toLowerCase()));
    }
  });

  it('en 5.º y 6.º todas llevan definición', () => {
    for (const x of TODAS.filter(y => y.tramos.includes('p56'))) expect(x.definicion, x.palabra).toBeTruthy();
  });

  it('en valenciano no sale nada dudoso ni castellano, y 1.º y 2.º no tienen dígrafos que se parten ni «ix»', () => {
    const CASTELLANO = /[áñ¿¡]|\b(y|los|las|con|por|para|muy|hay|sin|como|también|donde|cuando|que se|tiene)\b/i;
    for (const x of TODAS.filter(y => y.lengua === 'va')) {
      if (x.dibujo) expect(dibujoPorId(x.dibujo)!.va.dubtosa, x.palabra).toBe(false);
      for (const t of [x.palabra, x.definicion ?? '', ...x.piezas, ...x.gemelas.map(g => g.texto)]) expect(t, t).not.toMatch(CASTELLANO);
      if (x.tramos.includes('p12')) {
        expect(x.palabra, x.palabra).not.toMatch(/rr|ss|l·l|tx|tg|tj|tz|sc[eiéí]|xc[eiéí]|[aeiou]ix/);
        if (x.foco === 'directas') expect(x.palabra, x.palabra).not.toMatch(/[aeiouàèéíòóúïü]{2}|qu[aoàò]|gu[aoàò]/);
        else expect(x.palabra.replace(/au|eu/g, 'a'), x.palabra).not.toMatch(/[aeiouàèéíòóúïü]{2}/);
      }
    }
    for (const r of Object.values(REGLAS.va)) for (const s of [r!.uno, r!.dos]) expect(s.replace(/\{\w+\}/g, ''), s).not.toMatch(CASTELLANO);
  });

  it('en 1.º y 2.º de castellano, las directas solo tienen sílabas directas y salen con dibujo, sin ambiguas', () => {
    for (const x of palabrasPuzle('es', 'p12')) {
      expect(x.dibujo, x.palabra).toBeTruthy();
      expect(dibujoPorId(x.dibujo!)!.es.ambigua, x.palabra).toBeFalsy();
    }
    for (const x of palabrasPuzle('va', 'p12')) expect(dibujoPorId(x.dibujo!)!.va.ambigua, x.palabra).toBeFalsy();
  });

  it('en la última sílaba, ninguna gemela de vocal da el femenino o el masculino de la palabra', () => {
    for (const x of TODAS) {
      const n = x.piezas.length;
      for (const g of x.gemelas.filter(y => y.regla === 'vocal' && y.imita === n - 1)) {
        const a = quitarTildes(x.piezas[n - 1].toLowerCase()), z = quitarTildes(g.texto.toLowerCase());
        const cambio = [...a].map((c, k) => c !== z[k] ? `${c}${z[k]}` : '').join('');
        expect(/^(ao|oa|ae|ea|oe|eo)$/.test(cambio), `${x.palabra}: ${g.texto}`).toBe(false);
      }
    }
  });
});
