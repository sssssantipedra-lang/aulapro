// @vitest-environment jsdom
/**
 * El motor de los bancos (30-11-2026): tramo y foco, el ítem n.º k de los dos equipos con la misma firma y nunca el
 * mismo, sin repetir, la revancha con los difíciles una de cada tres y los vistos en el dispositivo.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  CADA_REVANCHA, MAX_VISTOS, apuntarDificiles, dadosDe, dificilesDe, firmasSinPareja, guardarVistos, hayDificiles, idsRepetidos,
  itemsDe, leerVistos, nuevoReparto, olvidarDificiles, siguienteItem, type ItemBanco, type Reparto,
} from './bancos';
import { MEZCLA } from './ajustes';

/** Un banco de prueba: 4 firmas («a1»…«a4»), 6 ítems de cada una, en dos focos. */
const BANCO: ItemBanco[] = Array.from({ length: 24 }, (_, i) => ({
  id: `x${i}`, tramos: i < 20 ? ['p34'] : ['p56'], foco: i % 2 ? 'tilde' : 'silabas', firma: `a${(i % 4) + 1}`,
}));

function tirar(r: Reparto, items: ItemBanco[], equipo: 0 | 1) {
  const s = siguienteItem(r, items, equipo)!;
  return { item: s.item, r: s.reparto };
}

beforeEach(() => { localStorage.clear(); olvidarDificiles(); });

describe('el motor de los bancos', () => {
  it('tramo y foco; «Mezcla», todos los del tramo', () => {
    expect(itemsDe(BANCO, 'p34', MEZCLA)).toHaveLength(20);
    expect(itemsDe(BANCO, 'p34', 'tilde').every(x => x.foco === 'tilde')).toBe(true);
    expect(itemsDe(BANCO, 'e12', MEZCLA)).toEqual([]);
    expect(siguienteItem(nuevoReparto(1), [], 0)).toBeNull();
  });

  it('el n.º k de cada equipo tiene la misma firma que el n.º k del otro, y nunca es el mismo', () => {
    const items = itemsDe(BANCO, 'p34', MEZCLA);
    for (let semilla = 1; semilla < 40; semilla++) {
      let r = nuevoReparto(semilla);
      const de: [ItemBanco[], ItemBanco[]] = [[], []];
      // Los equipos van a su paso: el rojo va por delante y luego el azul le alcanza
      for (const e of [0, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1] as const) { const t = tirar(r, items, e); r = t.r; de[e].push(t.item); }
      for (let k = 0; k < 6; k++) {
        expect(de[0][k].firma).toBe(de[1][k].firma);
        expect(de[0][k].id).not.toBe(de[1][k].id);
      }
      // Ninguno repite dentro de un equipo
      for (const e of [0, 1]) expect(new Set(de[e].map(x => x.id)).size).toBe(6);
    }
  });

  it('es puro y repetible con la misma semilla', () => {
    const items = itemsDe(BANCO, 'p34', MEZCLA);
    const jugar = () => { let r = nuevoReparto(7); const out: string[] = []; for (const e of [0, 1, 0, 1] as const) { const t = tirar(r, items, e); r = t.r; out.push(t.item.id); } return out; };
    expect(jugar()).toEqual(jugar());
  });

  it('evita los vistos hace poco (también de partidas anteriores) mientras quede otro', () => {
    const items = itemsDe(BANCO, 'p34', 'tilde');
    const vistos = items.slice(0, 8).map(x => x.id);
    const t = tirar(nuevoReparto(3, { vistos }), items, 0);
    expect(vistos).not.toContain(t.item.id);
  });

  it('«Revancha con las difíciles»: una de cada tres a cada equipo, de las falladas de los dos', () => {
    const items = itemsDe(BANCO, 'p34', MEZCLA);
    apuntarDificiles('saltasilabas', ['x1', 'x5', 'x9', 'x13', 'x1']);
    expect(hayDificiles('saltasilabas')).toBe(true);
    expect(dificilesDe('saltasilabas')).toEqual(['x1', 'x5', 'x9', 'x13']);
    let r = nuevoReparto(11, { revancha: dificilesDe('saltasilabas') });
    const de: [string[], string[]] = [[], []];
    for (let k = 0; k < 6; k++) for (const e of [0, 1] as const) { const t = tirar(r, items, e); r = t.r; de[e].push(t.item.id); }
    for (const e of [0, 1]) {
      de[e].forEach((id, k) => {
        if (k % CADA_REVANCHA === CADA_REVANCHA - 1) expect(['x1', 'x5', 'x9', 'x13']).toContain(id);
      });
    }
    // Las de la revancha se emparejan igual (misma firma, distintas)
    expect(de[0][2]).not.toBe(de[1][2]);
    olvidarDificiles('saltasilabas');
    expect(hayDificiles('saltasilabas')).toBe(false);
    expect(dadosDe(r)).toHaveLength(12);
  });

  it('los vistos se guardan en el dispositivo, sin repetir y con un tope', () => {
    guardarVistos('prueba', ['a', 'b']);
    guardarVistos('prueba', ['b', 'c']);
    expect(leerVistos('prueba')).toEqual(['a', 'b', 'c']);
    guardarVistos('prueba', Array.from({ length: MAX_VISTOS + 20 }, (_, i) => `n${i}`));
    expect(leerVistos('prueba')).toHaveLength(MAX_VISTOS);
    localStorage.setItem('aulapro_prueba_vistos', '{roto');
    expect(leerVistos('prueba')).toEqual([]);
  });

  it('las pruebas de un banco: firmas sin pareja e ids repetidos', () => {
    expect(firmasSinPareja([...BANCO, { id: 'solo', tramos: ['p34'], foco: 'x', firma: 'única' }])).toEqual(['única']);
    expect(idsRepetidos([...BANCO, { ...BANCO[0] }])).toEqual(['x0']);
    expect(idsRepetidos(BANCO)).toEqual([]);
  });
});
