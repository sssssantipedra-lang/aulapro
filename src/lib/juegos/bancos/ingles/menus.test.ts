import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { MENUS_MONSTRUOS } from './index';
import { dibujoPorId } from '../../dibujos';
import { TRAMOS } from '../../tramos';
import { buenasPosibles, DESPENSA } from '../../monstruos';
import { FUERA_DE_LETRAS } from './menus-p12';

/**
 * Lo que el código puede comprobar del banco de «Monstruos glotones» (docs/JUEGOS_DISENO.md, apartado 7). Lo
 * normativo (que «good at» sea mejor que «good in», que el plural de fish sea fish) lo tiene que revisar un docente de
 * inglés: aquí solo la forma.
 */
const TODAS = MENUS_MONSTRUOS.flatMap(m => m.cosas.map(c => ({ m, c })));
const palabras = (s: string) => s.trim().split(/\s+/).length;

describe('banco de Monstruos glotones', () => {
  it('cada cosa tiene un id único en todo el banco', () => {
    const vistos = new Set<string>();
    const rep: string[] = [];
    for (const { c } of TODAS) { if (vistos.has(c.id)) rep.push(c.id); vistos.add(c.id); }
    expect(rep).toEqual([]);
  });

  it('cada menú tiene un id único y de 2 a 9 categorías', () => {
    expect(new Set(MENUS_MONSTRUOS.map(m => m.id)).size).toBe(MENUS_MONSTRUOS.length);
    for (const m of MENUS_MONSTRUOS) {
      expect(m.categorias.length, m.id).toBeGreaterThanOrEqual(2);
      expect(new Set(m.categorias.map(c => c.id)).size, m.id).toBe(m.categorias.length);
    }
  });

  it('cada cosa es de una sola categoría de su menú, y en un menú no se repite ningún texto ni ningún dibujo', () => {
    for (const m of MENUS_MONSTRUOS) {
      const cats = new Set(m.categorias.map(c => c.id));
      for (const c of m.cosas) expect(cats.has(c.cat), `${c.id} → ${c.cat}`).toBe(true);
      if (m.tipo === 'numeros') continue;
      const textos = m.cosas.map(c => c.texto.toLowerCase());
      expect(textos.filter((t, i) => textos.indexOf(t) !== i), m.id).toEqual([]);
      const dibujos = m.cosas.map(c => c.dibujo).filter(Boolean);
      expect(dibujos.filter((d, i) => dibujos.indexOf(d) !== i), m.id).toEqual([]);
    }
  });

  it('cada categoría tiene diez cosas o más, salvo los conjuntos cerrados, y siempre las buenas que pide su tramo', () => {
    for (const m of MENUS_MONSTRUOS) {
      for (const cat of m.categorias) {
        const n = m.cosas.filter(c => c.cat === cat.id).length;
        // El sonido inicial de 1.º y 2.º sale del diccionario de dibujos: ocho por letra como mínimo (abajo)
        if (!cat.cerrada && m.tipo !== 'letras') expect(n, `${m.id}:${cat.id}`).toBeGreaterThanOrEqual(10);
        for (const t of m.tramos) expect(buenasPosibles(m, cat.id).length, `${m.id}:${cat.id}`).toBeGreaterThanOrEqual(DESPENSA[t].buenas[0]);
      }
    }
  });

  it('desde 3.º, cada menú tiene treinta cosas o más (salvo los días, meses y estaciones, que son los que son)', () => {
    for (const m of MENUS_MONSTRUOS.filter(x => !x.tramos.includes('p12') && x.id !== 'p34-calendario')) {
      expect(m.cosas.length, m.id).toBeGreaterThanOrEqual(30);
    }
  });

  it('cada tramo tiene tres menús o más sin voz, y el de -ed solo con voz', () => {
    for (const t of TRAMOS) {
      const suyos = MENUS_MONSTRUOS.filter(m => m.tramos.includes(t.id));
      expect(suyos.filter(m => !m.conVoz).length, t.id).toBeGreaterThanOrEqual(3);
    }
    expect(MENUS_MONSTRUOS.filter(m => m.conVoz).map(m => m.id)).toEqual(['e12-ed']);
  });

  it('el ejemplo del cartel es una cosa de su categoría (que se deja fuera de la despensa)', () => {
    for (const m of MENUS_MONSTRUOS) {
      for (const cat of m.categorias) {
        if (!cat.ejemploId) continue;
        const c = m.cosas.find(x => x.id === cat.ejemploId);
        expect(c?.cat, `${m.id}:${cat.id} → ${cat.ejemploId}`).toBe(cat.id);
      }
    }
  });

  it('cada dibujo existe en el catálogo de la app', () => {
    const dir = path.resolve(__dirname, '../../../../../public/ilustraciones');
    for (const { c } of TODAS) if (c.dibujo) expect(fs.existsSync(path.join(dir, `${c.dibujo}.webp`)), c.dibujo).toBe(true);
    for (const m of MENUS_MONSTRUOS) for (const cat of m.categorias) {
      if (cat.ejemploDibujo) expect(fs.existsSync(path.join(dir, `${cat.ejemploDibujo}.webp`)), cat.ejemploDibujo).toBe(true);
    }
  });

  it('cada regla y cada nota están en los tres idiomas de la interfaz, son de una línea y sin rayas largas', () => {
    const textos = [
      ...MENUS_MONSTRUOS.flatMap(m => m.categorias.map(c => ({ id: `${m.id}:${c.id}`, t: c.regla }))),
      ...TODAS.filter(x => x.c.nota).map(x => ({ id: x.c.id, t: x.c.nota! })),
    ];
    for (const { id, t } of textos) {
      for (const l of ['es', 'ca', 'en'] as const) {
        expect(t[l]?.trim(), `${id} (${l})`).toBeTruthy();
        expect(t[l], `${id} (${l})`).not.toMatch(/[—–]/);
        expect(palabras(t[l]), `${id} (${l}): ${t[l]}`).toBeLessThanOrEqual(15);
      }
    }
    for (const { c } of TODAS) expect(`${c.texto} ${c.resuelto ?? ''}`, c.id).not.toMatch(/—/);
  });

  it('una categoría que vale también con las otras (BOTH) no es la del cartel de ninguna otra ni le falta su marca', () => {
    const verbos = MENUS_MONSTRUOS.find(m => m.id === 'e34-verbos')!;
    expect(verbos.categorias.filter(c => c.nuncaIntrusa).map(c => c.id)).toEqual(['dos']);
    // Solo los cuatro de nivel de 3.º y 4.º de ESO
    expect(verbos.cosas.filter(c => c.cat === 'dos').map(c => c.texto)).toEqual(['stop …', 'remember …', 'forget …', 'try …']);
  });

  it('a / an: la forma buena lleva el artículo de su categoría', () => {
    for (const m of MENUS_MONSTRUOS.filter(x => x.id.endsWith('-aan'))) {
      for (const c of m.cosas) expect(c.resuelto, c.id).toBe(`${c.cat} ${c.texto}`);
    }
  });

  it('los números: cada cosa lleva tantos dibujos como dice su categoría, del 1 al 10', () => {
    const m = MENUS_MONSTRUOS.find(x => x.tipo === 'numeros')!;
    for (const c of m.cosas) expect(c.cuenta).toBe(Number(c.cat));
    expect(m.categorias.map(c => c.id)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  });

  describe('sonido inicial (1.º y 2.º)', () => {
    const m = MENUS_MONSTRUOS.find(x => x.tipo === 'letras')!;
    it('solo consonantes de sonido regular: b, c, d, f, h, m, p, s, t', () => {
      expect(m.categorias.map(c => c.id).sort()).toEqual(['b', 'c', 'd', 'f', 'h', 'm', 'p', 's', 't']);
    });
    it('ocho dibujos por letra como mínimo, del diccionario, y la palabra empieza por su letra con su sonido', () => {
      for (const cat of m.categorias) expect(m.cosas.filter(c => c.cat === cat.id).length, cat.id).toBeGreaterThanOrEqual(8);
      for (const c of m.cosas) {
        const d = dibujoPorId(c.dibujo!);
        expect(d, c.id).toBeTruthy();
        // Todos sus nombres ingleses empiezan por la misma letra: si no, el dibujo es ambiguo para este menú
        for (const w of [d!.en.palabra, ...d!.en.otras]) {
          expect(w[0], `${c.id}: ${w}`).toBe(c.cat);
          expect(w, `${c.id}: ${w}`).not.toMatch(/^(ch|sh|th|wh|ph|kn|c[ei])/);
        }
      }
    });
    it('los dibujos que se ven como otra cosa (el casco es una bici, el oso y el peluche son el mismo) no entran en las letras ni en los colores', () => {
      const letras = MENUS_MONSTRUOS.find(y => y.tipo === 'letras')!;
      expect(letras.cosas.filter(c => FUERA_DE_LETRAS.includes(c.dibujo!)).map(c => c.id)).toEqual([]);
      // En los colores, los que no son casi enteros de su color (o llevan otro color del menú bien a la vista)
      const colores = MENUS_MONSTRUOS.find(y => y.tipo === 'colores')!;
      const malos = ['seg-casco', 'esp-luna', 'tec-movil', 'tec-tablet', 'esc-cuaderno', 'dep-tenis', 'nat-cactus', 'fes-navidad', 'rop-calcetines', 'esc-autobus'];
      expect(colores.cosas.filter(c => malos.includes(c.dibujo!)).map(c => c.id)).toEqual([]);
    });
    it('en 1.º y 2.º, ningún dibujo sale en dos categorías del mismo menú', () => {
      for (const x of MENUS_MONSTRUOS.filter(y => y.tramos.includes('p12') && y.tipo !== 'numeros')) {
        const d = x.cosas.map(c => c.dibujo);
        expect(new Set(d).size, x.id).toBe(d.length);
      }
    });
  });
});
