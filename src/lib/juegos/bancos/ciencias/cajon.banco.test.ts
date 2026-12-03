/**
 * El banco de Ciencias de «¡Al cajón!»: lo que el código puede comprobar (docs/JUEGOS_DISENO.md, apartado 9,
 * «Pruebas»). Lo normativo (que cada ejemplar vaya de verdad en su caja) lo revisa un docente de Ciencias.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TRAMOS, esEso } from '../../tramos';
import { COLECCIONES, TODAS_LAS_COLECCIONES, VALENCIA, coleccionEn, nombreEjemplar, teValencia } from './index';
import { pareceCastellano, textosDeColeccion } from './sinCastellano';

const ILUS = path.resolve(__dirname, '../../../../../public/ilustraciones');
const SVG = ['svg:cabeza', 'svg:tronco', 'svg:extremidades'];
const palabras = (s: string) => s.trim().split(/\s+/).length;
const esEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);
const esCatalogo = (s: string) => /^[a-z]{3}-[a-z0-9-]+$/.test(s);

describe('el banco de «¡Al cajón!»', () => {
  it('cada tramo tiene 4 colecciones o más, 2 o más con dos criterios, y su tramo es el suyo', () => {
    for (const t of TRAMOS) {
      const cs = COLECCIONES[t.id];
      expect(cs.length, t.id).toBeGreaterThanOrEqual(4);
      expect(cs.filter(c => c.criterios.length >= 2).length, t.id).toBeGreaterThanOrEqual(2);
      for (const c of cs) expect(c.tramo, c.id).toBe(t.id);
    }
  });

  it('las colecciones tienen 12 ejemplares o más en 1.º y 2.º y 20 o más en los demás tramos', () => {
    for (const c of TODAS_LAS_COLECCIONES) expect(c.ejemplares.length, c.id).toBeGreaterThanOrEqual(c.tramo === 'p12' ? 12 : 20);
    expect(TODAS_LAS_COLECCIONES.reduce((n, c) => n + c.ejemplares.length, 0)).toBeGreaterThanOrEqual(370);
  });

  it('sin ids ni nombres repetidos', () => {
    expect(new Set(TODAS_LAS_COLECCIONES.map(c => c.id)).size).toBe(TODAS_LAS_COLECCIONES.length);
    for (const c of TODAS_LAS_COLECCIONES) {
      expect(new Set(c.ejemplares.map(e => e.id)).size, c.id).toBe(c.ejemplares.length);
      expect(new Set(c.ejemplares.map(e => e.nombre.es.toLowerCase())).size, c.id).toBe(c.ejemplares.length);
      expect(new Set(c.criterios.map(e => e.id)).size, c.id).toBe(c.criterios.length);
      for (const cr of c.criterios) {
        expect(new Set(cr.cajas.map(x => x.valor)).size, `${c.id} ${cr.id}`).toBe(cr.cajas.length);
        expect(new Set(cr.cajas.map(x => x.etiqueta)).size, `${c.id} ${cr.id}`).toBe(cr.cajas.length);
      }
    }
  });

  it('cada valor existe entre las cajas de su criterio y cada caja tiene 3 ejemplares o más, su rasgo y su icono', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      for (const cr of c.criterios) {
        expect(cr.cajas.length, `${c.id} ${cr.id}`).toBeGreaterThanOrEqual(2);
        expect(cr.cajas.length, `${c.id} ${cr.id}`).toBeLessThanOrEqual(5);
        for (const e of c.ejemplares) {
          const v = e.rasgos[cr.id];
          expect(v === null || cr.cajas.some(x => x.valor === v), `${c.id} ${e.id} ${cr.id}: ${v}`).toBe(true);
        }
        for (const x of cr.cajas) {
          expect(c.ejemplares.filter(e => e.rasgos[cr.id] === x.valor).length, `${c.id} ${cr.id} ${x.valor}`).toBeGreaterThanOrEqual(3);
          expect(x.rasgo.trim().length, `${c.id} ${x.valor}`).toBeGreaterThan(0);
          expect(palabras(x.rasgo), `${c.id} ${x.valor}: ${x.rasgo}`).toBeLessThanOrEqual(15);
          expect(x.icono.trim().length, `${c.id} ${x.valor}`).toBeGreaterThan(0);
          if (x.ilus) expect(SVG.includes(x.ilus) || fs.existsSync(path.join(ILUS, `${x.ilus}.webp`)), x.ilus).toBe(true);
        }
      }
    }
  });

  it('cada criterio tiene 3 doradas o más, cada una de un ejemplar que entra en él y con su nota de 15 palabras o menos', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      for (const cr of c.criterios) expect(c.doradas.filter(d => d.criterio === cr.id).length, `${c.id} ${cr.id}`).toBeGreaterThanOrEqual(3);
      for (const d of c.doradas) {
        const e = c.ejemplares.find(x => x.id === d.ejemplar);
        expect(e, `${c.id} ${d.ejemplar}`).toBeDefined();
        expect(c.criterios.some(x => x.id === d.criterio), `${c.id} ${d.criterio}`).toBe(true);
        expect(e!.rasgos[d.criterio], `${c.id} ${d.ejemplar} ${d.criterio}`).not.toBeNull();
        expect(palabras(d.nota), d.nota).toBeLessThanOrEqual(15);
      }
      const claves = c.doradas.map(d => `${d.ejemplar}|${d.criterio}`);
      expect(new Set(claves).size, c.id).toBe(claves.length);
    }
  });

  it('cada dibujo existe: un dibujo del catálogo o un emoji; en 1.º y 2.º, todos los ejemplares tienen dibujo', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      for (const e of c.ejemplares) {
        if (e.imagen) {
          if (esCatalogo(e.imagen)) expect(fs.existsSync(path.join(ILUS, `${e.imagen}.webp`)), `${c.id} ${e.imagen}`).toBe(true);
          else expect(esEmoji(e.imagen), `${c.id} ${e.id}: ${e.imagen}`).toBe(true);
        } else expect(c.tramo, `${c.id} ${e.id} sin dibujo`).not.toBe('p12');
        // El id es también el nombre del hueco de imagen (`public/juegos/ciencias/<id>.webp`)
        expect(e.id, e.id).toMatch(/^[a-z0-9-]+$/);
      }
    }
  });

  it('en ESO, las tarjetas son de seis palabras como mucho', () => {
    for (const c of TODAS_LAS_COLECCIONES.filter(x => esEso(x.tramo))) {
      for (const e of c.ejemplares) expect(palabras(e.nombre.es), e.nombre.es).toBeLessThanOrEqual(6);
    }
  });

  it('sin rayas largas, sin «profes» y sin espacios de más, en castellano y en valenciano', () => {
    const textos = TODAS_LAS_COLECCIONES.flatMap(c => [...textosDeColeccion(c), ...textosDeColeccion(coleccionEn(c, 'va'))]);
    for (const t of textos) {
      expect(t, t).not.toMatch(/[—–]/);
      expect(t.toLowerCase(), t).not.toMatch(/\bprofes\b/);
      expect(t, t).toBe(t.trim());
      expect(t, t).not.toMatch(/ {2}/);
    }
  });
});

/*
 * El valenciano (1-12-2026, decisión del dueño): todo el contenido tiene su redacción valenciana en `valencia-*.ts`,
 * y en valenciano no sale ni una palabra en castellano. Lo normativo (DNV y GNV de la AVL) lo revisa un docente.
 */
describe('el banco de «¡Al cajón!» en valenciano', () => {
  it('cada texto del banco tiene su valenciano, no vacío: nombre, criterios, reglas, cajas, rasgos, ejemplares y notas', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      expect(c.va?.nombre.trim(), c.id).toBeTruthy();
      for (const cr of c.criterios) {
        expect(cr.va?.nombre.trim(), `${c.id} ${cr.id}`).toBeTruthy();
        expect(cr.va?.regla.trim(), `${c.id} ${cr.id}`).toBeTruthy();
        for (const x of cr.cajas) {
          expect(x.va?.etiqueta.trim(), `${c.id} ${cr.id} ${x.valor}`).toBeTruthy();
          expect(x.va?.rasgo.trim(), `${c.id} ${cr.id} ${x.valor}`).toBeTruthy();
        }
      }
      // También los dudosos: tienen su propuesta, que no sale hasta que se revise
      for (const e of c.ejemplares) expect(e.nombre.va?.trim(), `${c.id} ${e.id}`).toBeTruthy();
      for (const d of c.doradas) expect(d.va?.trim(), `${c.id} ${d.ejemplar}|${d.criterio}`).toBeTruthy();
      expect(teValencia(c), c.id).toBe(true);
    }
  });

  it('el valenciano no tiene ids que no existan (una errata dejaría un texto sin traducir)', () => {
    expect(Object.keys(VALENCIA).sort()).toEqual(TODAS_LAS_COLECCIONES.map(c => c.id).sort());
    for (const c of TODAS_LAS_COLECCIONES) {
      const tr = VALENCIA[c.id];
      expect(Object.keys(tr.criterios).sort(), c.id).toEqual(c.criterios.map(x => x.id).sort());
      for (const cr of c.criterios) expect(Object.keys(tr.criterios[cr.id][2]).sort(), `${c.id} ${cr.id}`).toEqual(cr.cajas.map(x => x.valor).sort());
      expect(Object.keys(tr.ejemplares).sort(), c.id).toEqual(c.ejemplares.map(x => x.id).sort());
      expect(Object.keys(tr.doradas).sort(), c.id).toEqual(c.doradas.map(d => `${d.ejemplar}|${d.criterio}`).sort());
      for (const id of tr.dubtoses ?? []) expect(c.ejemplares.some(e => e.id === id), `${c.id} ${id}`).toBe(true);
    }
  });

  it('las palabras dudosas son las que se esperan y no salen en valenciano, ni sus doradas', () => {
    // Desde la revisión del 1-12-2026, ninguna: «Mussol» se da por buena y el peluche es «Ninot de peluix»
    const dudosas = TODAS_LAS_COLECCIONES.flatMap(c => c.ejemplares.filter(e => e.vaDubtosa).map(e => `${c.id}:${e.nombre.va}`));
    expect(dudosas.sort()).toEqual([]);
    for (const c of TODAS_LAS_COLECCIONES) {
      const va = coleccionEn(c, 'va');
      expect(va.ejemplares.some(e => e.vaDubtosa), c.id).toBe(false);
      const quedan = new Set(va.ejemplares.map(e => e.id));
      for (const d of va.doradas) expect(quedan.has(d.ejemplar), `${c.id} ${d.ejemplar}`).toBe(true);
    }
  });

  it('en valenciano, cada caja sigue con 3 ejemplares o más y cada criterio con 3 doradas o más; los mismos límites de palabras', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      const va = coleccionEn(c, 'va');
      expect(va.lengua, c.id).toBe('va');
      for (const cr of va.criterios) {
        expect(va.doradas.filter(d => d.criterio === cr.id).length, `${c.id} ${cr.id}`).toBeGreaterThanOrEqual(3);
        for (const x of cr.cajas) {
          expect(va.ejemplares.filter(e => e.rasgos[cr.id] === x.valor).length, `${c.id} ${cr.id} ${x.valor}`).toBeGreaterThanOrEqual(3);
          expect(palabras(x.rasgo), x.rasgo).toBeLessThanOrEqual(15);
        }
        expect(new Set(cr.cajas.map(x => x.etiqueta)).size, `${c.id} ${cr.id}`).toBe(cr.cajas.length);
      }
      for (const d of va.doradas) expect(palabras(d.nota), d.nota).toBeLessThanOrEqual(15);
      expect(new Set(va.ejemplares.map(e => nombreEjemplar(e, 'va').toLowerCase())).size, c.id).toBe(va.ejemplares.length);
      if (esEso(c.tramo)) for (const e of va.ejemplares) expect(palabras(nombreEjemplar(e, 'va')), nombreEjemplar(e, 'va')).toBeLessThanOrEqual(6);
    }
  });

  it('el detector de castellano reconoce el castellano del banco y deja pasar el valenciano', () => {
    expect(pareceCastellano('¡Ahora, por lo que comen!').length).toBeGreaterThan(0);
    expect(pareceCastellano('Come plantas y también animales')).toEqual(expect.arrayContaining(['come', 'plantas', 'y', 'también']));
    expect(pareceCastellano('Ballena')).toEqual(['ballena']);
    expect(pareceCastellano('Murciélago')).toEqual(['murciélago']);
    expect(pareceCastellano('Pequeña')).toEqual(['pequeña']);
    expect(pareceCastellano('Ara, pel que mengen!')).toEqual([]);
    expect(pareceCastellano('Atrapa insectes en la seua teranyina per a menjar-se’ls')).toEqual([]);
  });

  it('en valenciano no sale ni una palabra en castellano', () => {
    const malas = TODAS_LAS_COLECCIONES.flatMap(c => textosDeColeccion(coleccionEn(c, 'va')).flatMap(t => pareceCastellano(t).map(m => `${c.id}: «${t}» (${m})`)));
    expect(malas).toEqual([]);
  });

  it('ninguna tarjeta cambia de caja con la traducción: los mismos ejemplares, criterios, cajas y doradas', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      const va = coleccionEn(c, 'va');
      expect(va.ejemplares.map(e => [e.id, e.rasgos]), c.id).toEqual(c.ejemplares.map(e => [e.id, e.rasgos]));
      expect(va.criterios.map(cr => [cr.id, cr.cajas.map(x => x.valor)]), c.id).toEqual(c.criterios.map(cr => [cr.id, cr.cajas.map(x => x.valor)]));
      expect(va.doradas.map(d => `${d.ejemplar}|${d.criterio}`), c.id).toEqual(c.doradas.map(d => `${d.ejemplar}|${d.criterio}`));
    }
  });

  it('la misma copia en valenciano para la misma colección, y en castellano la de siempre', () => {
    const c = COLECCIONES.p34[0];
    expect(coleccionEn(c, 'va')).toBe(coleccionEn(c, 'va'));
    expect(coleccionEn(c, 'es')).toBe(c);
    expect(coleccionEn(coleccionEn(c, 'va'), 'va')).toBe(coleccionEn(c, 'va'));
  });
});
