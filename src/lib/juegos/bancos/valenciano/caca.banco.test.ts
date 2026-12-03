/**
 * Pruebas del banco de «Caça l'error» (docs/JUEGOS_DISENO.md, apartado 5, «Banco»): lo que el código puede comprobar.
 * Lo normativo (que cada forma sea la del DNV y la GNV) lo revisa un docente de valenciano.
 */
import { describe, expect, it } from 'vitest';
import { DIBUJOS } from '../../dibujos';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { TRAMOS } from '../../tramos';
import { CASTELLA, PER_PARAULA, VALIDES, hibrid, tonica, variantsDe } from '../../cacaFitxes';
import { BANC_CACA, lotsDelTram } from './cacaBanc';
import { candidatsDe, llegirFrase, textCorrecte, textDe, unir, type LotCaca } from './caca';
import { P12 } from './caca-p12';
import { FORMES_ACCEPTADES, altresFormes, esAcceptada, grupDe, liniaGenuina, normalitza } from './formesAcceptades';

const paraules = (s: string) => s.trim().split(/\s+/).length;
const LLOCS = new Set(['València', 'Gandia', 'Alacant', 'Castelló', 'Oceanogràfic', 'França']);

describe('el banco de «Caça l’error»', () => {
  it('cada tramo tiene al menos 120 lotes, la mitad buenos, y desde 3.º, 40 trampas genuinas entre los buenos', () => {
    for (const { id } of TRAMOS) {
      const ls = lotsDelTram(id);
      const bons = ls.filter(l => l.error === null);
      expect(ls.length, id).toBeGreaterThanOrEqual(120);
      expect(bons.length / ls.length, id).toBeGreaterThan(0.42);
      expect(bons.length / ls.length, id).toBeLessThan(0.58);
      if (id !== 'p12') expect(bons.filter(l => l.trossos.some(t => t.genui)).length, id).toBeGreaterThanOrEqual(40);
    }
  });

  it('cada «qué se trabaja» de cada tramo tiene al menos 11 lotes con error y 11 sin, y se puede emparejar', () => {
    for (const { id } of TRAMOS) {
      const ls = lotsDelTram(id);
      for (const f of new Set(ls.map(l => l.foco))) {
        const d = ls.filter(l => l.foco === f);
        expect(d.filter(l => l.error === null).length, `${id} ${f}`).toBeGreaterThanOrEqual(11);
        expect(d.filter(l => l.error !== null).length, `${id} ${f}`).toBeGreaterThanOrEqual(11);
      }
      expect(firmasSinPareja(ls)).toEqual([]);
    }
    expect(idsRepetidos(BANC_CACA)).toEqual([]);
    // El registro, solo en ESO
    expect(BANC_CACA.filter(l => l.foco === 'registre' && !l.tramo.startsWith('e'))).toEqual([]);
  });

  it('desde 3.º, cada frase tiene tres trozos que se tocan, un error como mucho, bien puntuada y sin espacios de más', () => {
    for (const l of BANC_CACA.filter(x => x.tramo !== 'p12')) {
      expect(candidatsDe(l), l.id).toHaveLength(3);
      if (l.error !== null) expect(l.trossos[l.error].candidat, l.id).toBe(true);
      for (const s of [textDe(l), textCorrecte(l)]) {
        expect(s, l.id).not.toMatch(/\s{2}|\s[.,?!:]|^\s|\s$/);
        expect(s, l.id).toMatch(/[.?!]$/);
        expect(s[0], l.id).toBe(s[0].toLocaleUpperCase('ca'));
      }
      // Sin nombres de personas: las mayúsculas de dentro de la frase son lugares
      for (const w of textCorrecte(l).split(/[\s’']+/).slice(1)) {
        if (/^\p{Lu}/u.test(w) && !/^(Hui|Este|Esta)$/.test(w)) expect(LLOCS.has(w.replace(/[.,?!:]+$/, '')), `${l.id}: ${w}`).toBe(true);
      }
    }
  });

  it('la forma mala, los distractores y las variantes nunca son una forma que la AVL acepta', () => {
    for (const l of BANC_CACA) {
      if (l.error !== null) {
        const mal = l.trossos[l.error].text;
        const ds = l.distractors ?? [];
        expect(l.bona, l.id).toBeTruthy();
        expect(normalitza(l.bona!), l.id).not.toBe(normalitza(mal));
        expect(new Set([l.bona, ...ds].map(x => normalitza(x ?? ''))).size, l.id).toBe(l.tramo === 'p12' ? 1 : 3);
        for (const x of [mal, ...ds]) {
          expect(esAcceptada(x), `${l.id}: ${x}`).toBe(false);
          expect((grupDe(l.bona!) ?? []).includes(normalitza(x)), `${l.id}: ${x}`).toBe(false);
          expect(l.alternatives.map(normalitza).includes(normalitza(x)), `${l.id}: ${x}`).toBe(false);
        }
      }
      if (l.tramo === 'p12') continue;
      for (const i of candidatsDe(l)) {
        if (i === l.error) continue;
        const t = l.trossos[i];
        const v = t.variants ?? variantsDe(t.text);
        expect(v, `${l.id}: ${t.text}`).toHaveLength(3);
        expect(new Set(v.map(normalitza)).size, `${l.id}: ${t.text}`).toBe(3);
        for (const x of v) {
          expect(normalitza(x), `${l.id}: ${t.text}`).not.toBe(normalitza(t.text));
          expect(esAcceptada(x), `${l.id}: ${t.text} → ${x}`).toBe(false);
          expect(altresFormes(t.text).includes(normalitza(x)), `${l.id}: ${t.text} → ${x}`).toBe(false);
          const net = normalitza(t.text).split(' ').pop()!.replace(/^[a-z]'/, '');
          if (!t.variants && !PER_PARAULA[net]) expect(VALIDES.has(normalitza(x)), `${l.id}: ${t.text} → ${x}`).toBe(false);
        }
      }
    }
  });

  it('las reglas van en valenciano, de 14 palabras como mucho y sin rayas; cada trozo genuino tiene su línea', () => {
    for (const l of BANC_CACA) {
      expect(l.regla.length, l.id).toBeGreaterThan(5);
      expect(paraules(l.regla), `${l.id}: ${l.regla}`).toBeLessThanOrEqual(14);
      expect(l.regla, l.id).not.toMatch(/[—–]/);
      for (const t of l.trossos) if (t.genui && l.tramo !== 'p12') expect(liniaGenuina(t.text), `${l.id}: ${t.text}`).toBeTruthy();
    }
    for (const g of Object.values(FORMES_ACCEPTADES)) expect(g.length).toBeGreaterThan(0);
  });

  it('1.º y 2.º: dibujos que existen y no son dudosos, y ninguna forma aceptada sale como mala', () => {
    for (const l of lotsDelTram('p12')) {
      const d = DIBUJOS.find(x => x.id === l.dibuix);
      expect(d, l.id).toBeTruthy();
      expect(d!.va.dubtosa || d!.va.ambigua, l.id).toBeFalsy();
      if (l.error !== null) {
        const mal = normalitza(l.trossos[0].text);
        expect([d!.va.palabra, ...d!.va.acceptades].map(normalitza).includes(mal), l.id).toBe(false);
      }
    }
    // Lo que la AVL acepta (CA, PATATA, TOMÀQUET…) sale como bueno, nunca como malo
    for (const [, p] of P12.ACCEPTADES) expect(lotsDelTram('p12').some(l => l.error !== null && normalitza(l.trossos[0].text) === normalitza(p))).toBe(false);
    expect(lotsDelTram('p12').some(l => l.error === null && l.trossos[0].text === 'CA')).toBe(true);
  });

  it('los ejemplos de la especificación que se quedan, y lo que está fuera', () => {
    const tot = BANC_CACA.map(l => normalitza(textCorrecte(l)));
    expect(tot).toContain(normalitza('Hui menjarem creïlles amb tomaca.'));
    expect(tot).toContain(normalitza('Malgrat que estava cansada, va acabar el treball.'));
    const err = (s: string) => BANC_CACA.find(l => l.error !== null && normalitza(textDe(l)) === normalitza(s));
    expect(err('Vaig al colegi amb el meu germà major.')?.bona).toBe('col·legi');
    expect(err('No em vaig donar compte de l’error fins ahir.')?.bona).toBe('adonar');
    expect(err('Tinc que acabar els deures abans de sopar.')?.alternatives).toEqual(["haig d'"]);
    // Fuera hasta que lo revise un docente de valenciano
    const text = BANC_CACA.map(l => `${textDe(l)} ${textCorrecte(l)} ${(l.distractors ?? []).join(' ')}`).join(' ').toLocaleLowerCase('ca');
    for (const fora of ['senyal', 'despedir', 'en casa', 'postres', 'atés que', 'degut a', 'calor', 'costum', 'front']) expect(text, fora).not.toContain(fora);
  });

  it('la notación: se lee bien y junta el apóstrofo', () => {
    const f = llegirFrase('[Tinc que>He d’|Hi ha que,Tinc a] acabar els [deures*] de [ciències~a,b,c].');
    expect(f.error).toBe(0);
    expect(f.bona).toBe('He d’');
    expect(f.trossos[2]).toMatchObject({ text: 'deures', genui: true });
    expect(f.trossos[4].variants).toEqual(['a', 'b', 'c']);
    expect(unir(['He d’', ' acabar'])).toBe('He d’acabar');
    expect(unir(['Tinc que', ' acabar'])).toBe('Tinc que acabar');
    expect(() => llegirFrase('[a>b|c]')).toThrow();
  });
});

/** La distancia de edición entre dos textos (en minúsculas). */
function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

/** Lo que nadie escribiría: una letra final doblada, una «o» añadida a una consonante final, una «h» o una «k» puestas. */
function absurda(tros: string, fitxa: string): boolean {
  const t = normalitza(tros), f = normalitza(fitxa);
  if (CASTELLA[t] === f) return false;
  return f === t + t[t.length - 1] || (/[^aeiou]$/.test(t) && f === `${t}o`) || f === `h${t}` || (f.includes('k') && !t.includes('k'))
    || /(.)\1\1/.test(f) || / \S+(\S)\1$/.test(` ${f}`) && !/(ll|ss|rr|nn)$/.test(f);
}

describe('las fichas de un trozo bueno son tan creíbles como las del trozo con el error (revisión del 3-12-2026)', () => {
  const fitxes = (l: LotCaca, i: number) => (i === l.error ? [l.bona!, ...(l.distractors ?? [])] : [...(l.trossos[i].variants ?? variantsDe(l.trossos[i].text))]);
  const lots = BANC_CACA.filter(l => l.tramo !== 'p12');

  it('ninguna ficha de un trozo bueno es una deformación que nadie escribiría', () => {
    for (const l of lots) {
      for (const i of candidatsDe(l)) {
        if (i === l.error) continue;
        for (const f of fitxes(l, i)) expect(absurda(l.trossos[i].text, f), `${l.id}: ${l.trossos[i].text} → ${f}`).toBe(false);
      }
    }
  });

  it('las fichas no delatan el trozo: cuántas se parecen al trozo que se ve es casi igual en los buenos y en el malo', () => {
    // Si las de los trozos buenos fueran todas el trozo con una letra cambiada y las del malo otras palabras, bastaría
    // mirar qué trozo tiene fichas distintas para encontrar el error sin saber la norma.
    const prop = { bo: [0, 0], mal: [0, 0] };
    for (const l of lots) {
      for (const i of candidatsDe(l)) {
        const t = normalitza(l.trossos[i].text);
        const prop1 = fitxes(l, i).filter(f => distancia(normalitza(f), t) <= 2).length / 3;
        const k = i === l.error ? 'mal' : 'bo';
        prop[k][0] += prop1;
        prop[k][1] += 1;
      }
    }
    const bo = prop.bo[0] / prop.bo[1], mal = prop.mal[0] / prop.mal[1];
    expect(bo - mal, `buenos ${bo.toFixed(2)}, malo ${mal.toFixed(2)}`).toBeLessThan(0.25);
  });

  it('la tónica y el castellano valencianizado', () => {
    expect(['porta', 'matí', 'caràcter', 'blau', 'examen', 'cantes', 'dormir'].map(p => tonica(p))).toEqual([1, 3, 3, 2, 2, 1, 4]);
    expect(hibrid('niño')).toBe('ninyo');
    expect(hibrid('pequeño')).toBe('pequenyo');
    expect(hibrid('hoy')).toBe('hoi');
    expect(hibrid('cuchara')).toBe('cutxara');
    expect(variantsDe('porta')).toEqual(['puerta', 'pòrta', 'pórta']);
  });
});
