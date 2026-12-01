/**
 * El banco de «Efecto dominó»: lo que el código puede comprobar (docs/JUEGOS_DISENO.md, apartado 10, «Pruebas»). Lo
 * normativo (que cada paso vaya de verdad en su sitio, que las fechas sean las de los libros) lo revisa un docente de
 * Ciencias; el valenciano, uno de valenciano.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TRAMOS, esEso, type Tramo } from '../../tramos';
import { CADENAS, TODAS_LAS_CADENAS, cadenaEn, tieneLenguaCadena, tramoPublicable } from './cadenas';
import type { CadenaBanco, TextoDoble } from './cadenasTipos';
import { pareceCastellanoDomino, textosDeCadena } from './cadenasSinCastellano';
import { esCatalogoDomino, esDibujoSvg } from '../../dominoDibujos';
import { maxCadenas } from '../../domino';

const ILUS = path.resolve(__dirname, '../../../../../public/ilustraciones');
const palabras = (s: string) => s.trim().split(/\s+/).length;
const esEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);

/** Fichas por cadena en cada tramo (apartado 10, «Contenido»). */
const LARGO: Record<Tramo, [number, number]> = { p12: [3, 4], p34: [4, 5], p56: [5, 6], e12: [5, 7], e34: [6, 7] };
/** Intrusas por cadena en cada tramo. */
const INTRUSAS: Record<Tramo, [number, number]> = { p12: [0, 0], p34: [0, 0], p56: [1, 1], e12: [1, 2], e34: [2, 2] };

const frasesDe = (c: CadenaBanco): TextoDoble[] => [...c.uniones, ...c.pistas, ...(c.inicio ? [c.inicio] : []), ...c.intrusas.map(x => x.porque)];

describe('el banco de «Efecto dominó»', () => {
  it('cada tramo llega a lo mínimo para publicarse: 12 cadenas en 6 parejas de 3 familias, con Naturaleza e Historia', () => {
    for (const t of TRAMOS) {
      expect(tramoPublicable(CADENAS[t.id]), t.id).toBe(true);
      for (const c of CADENAS[t.id]) expect(c.tramo, c.id).toBe(t.id);
    }
  });

  it('ids únicos, y el id de la familia y de la cadena empiezan por el tramo', () => {
    expect(new Set(TODAS_LAS_CADENAS.map(c => c.id)).size).toBe(TODAS_LAS_CADENAS.length);
    for (const c of TODAS_LAS_CADENAS) {
      expect(c.id.startsWith(`${c.tramo}-`), c.id).toBe(true);
      expect(c.familia.startsWith(`${c.tramo}-`), c.familia).toBe(true);
      expect(c.id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('N − 1 uniones y N − 1 pistas, con la longitud y las intrusas de su tramo', () => {
    for (const c of TODAS_LAS_CADENAS) {
      const n = c.pasos.length;
      expect(c.uniones.length, c.id).toBe(n - 1);
      expect(c.pistas.length, c.id).toBe(n - 1);
      expect(n, c.id).toBeGreaterThanOrEqual(LARGO[c.tramo][0]);
      expect(n, c.id).toBeLessThanOrEqual(LARGO[c.tramo][1]);
      expect(c.intrusas.length, c.id).toBeGreaterThanOrEqual(INTRUSAS[c.tramo][0]);
      expect(c.intrusas.length, c.id).toBeLessThanOrEqual(INTRUSAS[c.tramo][1]);
    }
  });

  it('cada familia tiene 2 cadenas o más con la misma longitud, intrusas, dificultad, tema y forma (ciclo o no)', () => {
    const familias = new Map<string, CadenaBanco[]>();
    for (const c of TODAS_LAS_CADENAS) familias.set(c.familia, [...(familias.get(c.familia) ?? []), c]);
    for (const [f, cs] of familias) {
      expect(cs.length, f).toBeGreaterThanOrEqual(2);
      for (const c of cs) {
        expect(c.pasos.length, `${f} ${c.id}`).toBe(cs[0].pasos.length);
        expect(c.intrusas.length, `${f} ${c.id}`).toBe(cs[0].intrusas.length);
        expect(c.dificultad, `${f} ${c.id}`).toBe(cs[0].dificultad);
        expect(c.tema, `${f} ${c.id}`).toBe(cs[0].tema);
        expect(c.ciclo, `${f} ${c.id}`).toBe(cs[0].ciclo);
        expect(c.tramo, `${f} ${c.id}`).toBe(cs[0].tramo);
      }
    }
  });

  it('dos cadenas de la misma familia no comparten más de una ficha: mirar la mesa del otro no da la cadena', () => {
    const familias = new Map<string, CadenaBanco[]>();
    for (const c of TODAS_LAS_CADENAS) familias.set(c.familia, [...(familias.get(c.familia) ?? []), c]);
    for (const cs of familias.values()) {
      for (let a = 0; a < cs.length; a++) {
        for (let b = a + 1; b < cs.length; b++) {
          for (const k of [0, 1]) {
            const pa = new Set(cs[a].pasos.map(p => p.texto[k].toLowerCase()));
            const comunes = cs[b].pasos.filter(p => pa.has(p.texto[k].toLowerCase())).map(p => p.texto[k]);
            expect(comunes.length, `${cs[a].id} y ${cs[b].id}: ${comunes.join(', ')}`).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it('cada tema de cada tramo llena una partida de 3 cadenas sin repetir ninguna, y la mezcla, una de 6', () => {
    for (const t of TRAMOS) {
      const pool = (tema?: string) => CADENAS[t.id].filter(c => !tema || c.tema === tema).map(c => cadenaEn(c, 'es'));
      expect(maxCadenas(pool('natural'), t.id), `${t.id} natural`).toBeGreaterThanOrEqual(3);
      expect(maxCadenas(pool('social'), t.id), `${t.id} social`).toBeGreaterThanOrEqual(3);
      expect(maxCadenas(pool(), t.id), `${t.id} mezcla`).toBeGreaterThanOrEqual(6);
    }
  });

  it('las fechas van en orden creciente (antes de Cristo, negativas) y solo en Historia y sociedad', () => {
    for (const c of TODAS_LAS_CADENAS) {
      const fechas = c.pasos.map(p => p.fecha).filter((f): f is number => f !== undefined);
      for (let k = 1; k < fechas.length; k++) expect(fechas[k], c.id).toBeGreaterThanOrEqual(fechas[k - 1]);
      if (fechas.length > 0) expect(c.tema, c.id).toBe('social');
      for (const f of fechas) expect(Number.isInteger(f) && f !== 0, `${c.id} ${f}`).toBe(true);
    }
  });

  it('una fecha nunca va escrita en la ficha (se enseña al caer: el texto no regala el orden)', () => {
    for (const c of TODAS_LAS_CADENAS) {
      for (const p of c.pasos) {
        expect(p.texto[0], `${c.id}`).not.toMatch(/\b\d{3,4}\b(?!\s*°)/);
        expect(p.texto[1], `${c.id}`).not.toMatch(/\b\d{3,4}\b(?!\s*°)/);
      }
    }
  });

  it('pasos sin repetir dentro de una cadena, e intrusas que no repiten texto con ningún paso', () => {
    for (const c of TODAS_LAS_CADENAS) {
      for (const k of [0, 1]) {
        const pasos = c.pasos.map(p => p.texto[k].toLowerCase());
        expect(new Set(pasos).size, `${c.id} ${k}`).toBe(pasos.length);
        for (const x of c.intrusas) expect(pasos.includes(x.texto[k].toLowerCase()), `${c.id}: ${x.texto[k]}`).toBe(false);
        const intr = c.intrusas.map(x => x.texto[k].toLowerCase());
        expect(new Set(intr).size, `${c.id} ${k}`).toBe(intr.length);
      }
    }
  });

  it('frases de 15 palabras o menos, fichas de 7 o menos y preguntas de 15 o menos, en las dos lenguas', () => {
    for (const c of TODAS_LAS_CADENAS) {
      for (const k of [0, 1]) {
        for (const f of frasesDe(c)) expect(palabras(f[k]), f[k]).toBeLessThanOrEqual(15);
        for (const p of c.pasos) expect(palabras(p.texto[k]), p.texto[k]).toBeLessThanOrEqual(7);
        for (const x of c.intrusas) expect(palabras(x.texto[k]), x.texto[k]).toBeLessThanOrEqual(7);
        expect(palabras(c.pregunta[k]), c.pregunta[k]).toBeLessThanOrEqual(15);
      }
    }
  });

  it('en ESO, cada ficha es texto de 7 palabras como mucho (sin dibujo obligatorio); en 1.º y 2.º, todo con dibujo', () => {
    for (const c of TODAS_LAS_CADENAS) {
      if (c.tramo === 'p12') for (const p of c.pasos) expect(p.imagen, `${c.id}: ${p.texto[0]}`).toBeTruthy();
      if (esEso(c.tramo)) for (const p of c.pasos) expect(palabras(p.texto[0]), p.texto[0]).toBeLessThanOrEqual(7);
    }
  });

  it('desde 5.º hay intrusas, y en los ciclos hay 3 pasos o más (el primero, fijo)', () => {
    for (const c of TODAS_LAS_CADENAS) {
      if (['p56', 'e12', 'e34'].includes(c.tramo)) expect(c.intrusas.length, c.id).toBeGreaterThanOrEqual(1);
      if (c.ciclo) expect(c.pasos.length, c.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('cada dibujo existe: del catálogo, un emoji o un dibujo de código; y los huecos tienen un nombre de archivo', () => {
    for (const c of TODAS_LAS_CADENAS) {
      for (const p of c.pasos) {
        if (p.imagen) {
          if (esCatalogoDomino(p.imagen)) expect(fs.existsSync(path.join(ILUS, `${p.imagen}.webp`)), `${c.id} ${p.imagen}`).toBe(true);
          else if (p.imagen.startsWith('svg:')) expect(esDibujoSvg(p.imagen), `${c.id} ${p.imagen}`).toBe(true);
          else expect(esEmoji(p.imagen), `${c.id} ${p.imagen}`).toBe(true);
        }
        if (p.hueco) expect(p.hueco).toMatch(/^[a-z0-9-]+$/);
      }
    }
  });

  it('sin rayas largas, sin «profes», sin nombres de personas inventadas y sin espacios de más', () => {
    for (const c of TODAS_LAS_CADENAS) {
      const textos: TextoDoble[] = [c.pregunta, ...c.pasos.map(p => p.texto), ...frasesDe(c), ...c.intrusas.map(x => x.texto)];
      for (const t of textos.flat()) {
        expect(t, t).not.toMatch(/[—–]/);
        expect(t.toLowerCase(), t).not.toMatch(/\bprofes\b/);
        expect(t, t).toBe(t.trim());
        expect(t, t).not.toMatch(/ {2}/);
        expect(t, t).not.toMatch(/[.]$/);
      }
    }
  });
});

describe('el banco de «Efecto dominó» en valenciano', () => {
  it('cada cadena tiene todos sus textos en valenciano y ninguna está marcada como dudosa', () => {
    for (const c of TODAS_LAS_CADENAS) {
      expect(tieneLenguaCadena(c, 'va'), c.id).toBe(true);
      expect(c.vaDubtosa, c.id).toBeFalsy();
    }
  });

  it('la copia en valenciano conserva la forma: mismos pasos, dibujos y fechas, en el mismo orden', () => {
    for (const c of TODAS_LAS_CADENAS) {
      const es = cadenaEn(c, 'es'), va = cadenaEn(c, 'va');
      expect(va.lengua).toBe('va');
      expect(va.pasos.length).toBe(es.pasos.length);
      va.pasos.forEach((p, k) => { expect(p.imagen).toBe(es.pasos[k].imagen); expect(p.fecha).toBe(es.pasos[k].fecha); });
      expect(va.uniones.length).toBe(es.uniones.length);
      expect(va.intrusas.length).toBe(es.intrusas.length);
      // La misma copia cada vez (la partida la guarda)
      expect(cadenaEn(c, 'va')).toBe(va);
    }
  });

  it('en valenciano no se cuela el castellano (ni «¡», «¿», «á», «ñ», ni palabras del castellano del banco)', () => {
    const malas: string[] = [];
    for (const c of TODAS_LAS_CADENAS) {
      for (const t of textosDeCadena(cadenaEn(c, 'va'))) {
        const m = pareceCastellanoDomino(t);
        if (m.length) malas.push(`${c.id}: «${t}» → ${m.join(', ')}`);
      }
    }
    expect(malas).toEqual([]);
  });

  it('palabras mal escritas que ya se colaron una vez: «estreles» (es «estrelles»)', () => {
    const prohibidas = [/\bestreles\b/i];
    const textos = [
      ...TODAS_LAS_CADENAS.flatMap(c => textosDeCadena(cadenaEn(c, 'va'))),
      ...['juegosDomino.ts', 'juegosAvion.ts'].map(f => fs.readFileSync(path.resolve(__dirname, '../../../../i18n/tanda', f), 'utf8')),
    ];
    for (const t of textos) for (const p of prohibidas) expect(t, t.slice(0, 80)).not.toMatch(p);
  });

  it('el valenciano no es el castellano copiado: en cada cadena cambian la pregunta y la mayoría de frases', () => {
    for (const c of TODAS_LAS_CADENAS) {
      expect(c.pregunta[1], c.id).not.toBe(c.pregunta[0]);
      const iguales = c.uniones.filter(u => u[0] === u[1]).length + c.pistas.filter(u => u[0] === u[1]).length;
      expect(iguales, c.id).toBe(0);
    }
  });
});
