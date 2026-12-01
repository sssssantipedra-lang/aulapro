/**
 * El banco de Ciencias de «¡Al cajón!»: lo que el código puede comprobar (docs/JUEGOS_DISENO.md, apartado 9,
 * «Pruebas»). Lo normativo (que cada ejemplar vaya de verdad en su caja) lo revisa un docente de Ciencias.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TRAMOS, esEso } from '../../tramos';
import { COLECCIONES, TODAS_LAS_COLECCIONES } from './index';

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

  it('sin rayas largas, sin «profes» y sin el campo valenciano a medias', () => {
    const textos = TODAS_LAS_COLECCIONES.flatMap(c => [
      c.nombre, ...c.criterios.flatMap(cr => [cr.nombre, cr.regla, ...cr.cajas.flatMap(x => [x.etiqueta, x.rasgo])]),
      ...c.ejemplares.map(e => e.nombre.es), ...c.doradas.map(d => d.nota),
    ]);
    for (const t of textos) {
      expect(t, t).not.toMatch(/[—–]/);
      expect(t.toLowerCase(), t).not.toMatch(/\bprofes\b/);
      expect(t, t).toBe(t.trim());
    }
    // El valenciano está preparado y vacío: o todo el ejemplar o nada
    for (const c of TODAS_LAS_COLECCIONES) for (const e of c.ejemplares) expect(e.nombre.va ?? null).toBeNull();
  });
});
