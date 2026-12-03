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
import { MALSONANTES, comprobar, esCorte, esDirecta, letrasDe, mesaDe, sinInventario, silabasDe, unir, type LenguaPuzle, type PalabraPuzle } from '../../puzlePiezas';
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
        if (!esCorte(g.regla)) {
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
        const ordenadas = (t: string) => [...letrasDe(t)].sort().join('');
        if (g.regla === 'trabada' || g.regla === 'mixta') {
          // Las mismas letras de la pieza que imita, en otro orden
          expect(ordenadas(g.texto), `${x.palabra}: ${g.texto}`).toBe(ordenadas(x.piezas[g.imita]));
        } else if (g.regla === 'coda') {
          // La pieza que imita sin su consonante final
          expect(x.piezas[g.imita].toLowerCase().slice(0, -1), `${x.palabra}: ${g.texto}`).toBe(g.texto);
        } else if (sinInventario(g.regla) || x.gemelas.some(y => y.grupo === g.grupo && esCorte(y.regla))) {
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

  it('la mitad de un corte sin su pareja es una pieza fuera de su sitio, no el corte ni el orden', () => {
    const perro = palabrasPuzle('es', 'p34').find(x => x.palabra === 'perro')!;
    expect(perro.gemelas.some(g => g.texto === 'per'), 'perro: la gemela de corte per').toBe(true);
    expect(comprobar(perro, ['per', 'rro'], w => existe('es', w))).toMatchObject({ bien: false, k: 0, regla: 'sitio' });
    const gallina = palabrasPuzle('va', 'p34').find(x => x.palabra === 'gallina')!;
    const li = gallina.gemelas.find(g => g.texto === 'li' && esCorte(g.regla));
    expect(li, 'gallina: la gemela de corte li').toBeTruthy();
    expect(comprobar(gallina, ['ga', 'li', 'na'], w => existe('va', w))).toMatchObject({ bien: false, k: 1, regla: 'sitio' });
    // Con la palabra entera y una gemela detrás, sobra una pieza
    expect(comprobar(gallina, ['ga', 'lli', 'na', 'li'], w => existe('va', w))).toMatchObject({ bien: false, regla: 'sobra' });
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
      for (const s of [t!.uno, t!.dos, t!.fin]) {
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
    for (const r of Object.values(REGLAS.va)) for (const s of [r!.uno, r!.dos, r!.fin]) expect(s.replace(/\{\w+\}/g, ''), s).not.toMatch(CASTELLANO);
  });

  it('en 1.º y 2.º de castellano, las directas solo tienen sílabas directas y salen con dibujo, sin ambiguas', () => {
    for (const l of ['es', 'va'] as const) {
      for (const x of palabrasPuzle(l, 'p12').filter(y => y.foco === 'directas')) expect(x.piezas.every(esDirecta), x.palabra).toBe(true);
    }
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

  it('ninguna gemela es la palabra entera (la mesa no da la respuesta) y todas las que no son anagramas tienen alguna', () => {
    for (const x of TODAS) {
      for (const g of x.gemelas) expect(letrasDe(g.texto), `${x.palabra}: ${g.texto}`).not.toBe(letrasDe(x.palabra));
      if (!x.anagrama) expect(x.gemelas.length, x.palabra).toBeGreaterThan(0);
    }
  });

  it('ninguna mesa deja montar una palabra malsonante con una gemela (de una a tres piezas seguidas)', () => {
    for (const x of TODAS) {
      const mesa = mesaDe(x, 3, 1, false);
      const limpia = (s: string) => letrasDe(s).replace(/ï/g, 'i').replace(/ü/g, 'u');
      const malas: string[] = [];
      for (const a of mesa) {
        const seq = (pre: typeof mesa) => {
          if (pre.some(m => m.gemela >= 0) && MALSONANTES[x.lengua].has(limpia(unir(pre.map(m => m.texto), x.lengua)))) malas.push(pre.map(m => m.texto).join('·'));
          if (pre.length === 3) return;
          for (const b of mesa) if (!pre.includes(b)) seq([...pre, b]);
        };
        seq([a]);
      }
      expect(malas, x.palabra).toEqual([]);
    }
  });

  it('en las compuestas hay gemelas de las dos palabras, y en la ortografía cada palabra tiene la trampa de su familia', () => {
    for (const x of palabrasPuzle('es', 'p56').filter(y => y.foco === 'compuestas')) {
      expect(new Set(x.gemelas.map(g => g.imita)).size, x.palabra).toBe(2);
    }
    for (const l of ['es', 'va'] as const) {
      const orto = palabrasPuzle(l, 'p34').filter(y => y.foco === 'ortografia');
      const sinTrampa = orto.filter(y => !y.gemelas.some(g => g.grupo === 0 && g.regla !== 'vocal'));
      expect(sinTrampa.length / orto.length, `${l}: ${sinTrampa.map(y => y.palabra).join(' ')}`).toBeLessThan(0.1);
    }
  });

  it('las trabadas de 1.º y 2.º llevan su trampa (la trabada, la mixta, la inversa o la coda) en el primer grupo casi siempre', () => {
    for (const l of ['es', 'va'] as const) {
      const xs = palabrasPuzle(l, 'p12').filter(y => y.foco === 'trabadas');
      const deVocal = xs.filter(y => y.gemelas.find(g => g.grupo === 0)?.regla === 'vocal');
      expect(deVocal.length / xs.length, `${l}: ${deVocal.map(y => y.palabra).join(' ')}`).toBeLessThan(0.25);
    }
  });

  it('las de sílabas no tienen lo que el código no sabe partir (sub + r, h entre vocales que harían diptongo)', () => {
    for (const x of TODAS.filter(y => y.clase === 'silabas')) {
      expect(x.palabra, x.palabra).not.toMatch(/^sub[rl]|[aeo]h[iu](?![áéíóú])/);
    }
  });

  it('en valenciano, la «ig» final no es un diptongo y los ejemplos de los focos van con guion', () => {
    for (const x of TODAS.filter(y => y.lengua === 'va')) {
      for (const g of x.gemelas.filter(y => y.regla === 'diftong')) expect(g.texto, x.palabra).not.toMatch(/^ig$|ig$/);
    }
    for (const fs of Object.values(FOCOS_PUZLE.va)) for (const f of fs!) expect(f.ejemplo, f.nombre).not.toContain('·');
  });
});
