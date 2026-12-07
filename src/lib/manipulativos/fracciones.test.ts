import { describe, it, expect } from 'vitest';
import type { Pieza } from './tipos';
import { contraste, textoSobre } from './numeros';
import {
  ANCHO_ENTERO, COLOR_FRACCION, DENOMINADORES, anchoBarra, cambiarEtiqueta, circuloEn, contornoSector, datosFraccion,
  etiquetaDe, girarUnaPorcion, muro, partirBarra, partirSector, puedePartir, siguienteModo, textoDecimal,
  textoPorcentaje, unitarias, caminoSector,
} from './fracciones';

const ids = () => { let n = 0; return () => `n${++n}`; };
const barra = (den: number, extra: Partial<Pieza> = {}): Pieza =>
  ({ id: 'b', tipo: 'fr-barra', x: 0, y: 0, rot: 0, datos: { den, modo: 'fraccion' }, ...extra });

describe('datos', () => {
  it('valida el denominador y el modo', () => {
    expect(datosFraccion(undefined)).toEqual({ den: 1, modo: 'fraccion' });
    expect(datosFraccion({ den: 13, modo: 'raro' })).toEqual({ den: 1, modo: 'fraccion' });
    expect(datosFraccion({ den: 4, modo: 'porcentaje' })).toEqual({ den: 4, modo: 'porcentaje' });
  });
  it('rota los cuatro modos', () => {
    expect(siguienteModo('fraccion')).toBe('decimal');
    expect(siguienteModo('nada')).toBe('fraccion');
  });
  it('cada denominador tiene color y su texto se lee a 4,5:1', () => {
    for (const d of DENOMINADORES) {
      expect(COLOR_FRACCION[d]).toMatch(/^#[0-9A-F]{6}$/);
      expect(contraste(textoSobre(COLOR_FRACCION[d]), COLOR_FRACCION[d]), String(d)).toBeGreaterThanOrEqual(4.5);
    }
    expect(new Set(Object.values(COLOR_FRACCION)).size).toBe(12);
  });
});

describe('etiquetas', () => {
  it('decimal con coma en castellano y catalán y punto en inglés', () => {
    expect(textoDecimal(1, 4, 'es')).toBe('0,25');
    expect(textoDecimal(1, 8, 'ca')).toBe('0,125');
    expect(textoDecimal(1, 4, 'en')).toBe('0.25');
    expect(textoDecimal(1, 3, 'es')).toBe('≈0,33');
    expect(textoDecimal(1, 1, 'es')).toBe('1');
  });
  it('porcentaje', () => {
    expect(textoPorcentaje(1, 4, 'es')).toBe('25 %');
    expect(textoPorcentaje(1, 8, 'es')).toBe('12,5 %');
    expect(textoPorcentaje(1, 8, 'en')).toBe('12.5%');
    expect(textoPorcentaje(1, 3, 'ca')).toBe('≈33,3 %');
  });
  it('fracción, entero y nada', () => {
    expect(etiquetaDe(1, 4, 'fraccion', 'es')).toEqual({ clase: 'fraccion', num: 1, den: 4 });
    expect(etiquetaDe(1, 1, 'fraccion', 'es')).toEqual({ clase: 'texto', texto: '1' });
    expect(etiquetaDe(1, 4, 'nada', 'es')).toBeNull();
  });
  it('cambiar la etiqueta pasa al modo siguiente', () => {
    const [r] = cambiarEtiqueta(barra(3), [barra(3)]);
    expect(datosFraccion(r.datos).modo).toBe('decimal');
  });
});

describe('partir', () => {
  it('1/3 en dos da dos sextos que llenan su sitio', () => {
    const b = barra(3, { x: 100, y: 50 });
    const r = partirBarra(b, [b], 2, ids());
    expect(r).toHaveLength(2);
    expect(r.every(q => datosFraccion(q.datos).den === 6)).toBe(true);
    expect(r[0].x).toBeCloseTo(100 - anchoBarra(6) / 2);
    expect(r[1].x).toBeCloseTo(100 + anchoBarra(6) / 2);
  });
  it('no pasa de doceavos', () => {
    expect(puedePartir(barra(6), 2)).toBe(true);
    expect(puedePartir(barra(7), 2)).toBe(false);
    expect(puedePartir(barra(4), 3)).toBe(true);
    expect(puedePartir(barra(5), 3)).toBe(false);
    expect(partirBarra(barra(7), [barra(7)], 2, ids())).toEqual([barra(7)]);
  });
  it('una porción partida llena el mismo hueco', () => {
    const s: Pieza = { id: 's', tipo: 'fr-sector', x: 5, y: 6, rot: 90, datos: { den: 4, modo: 'fraccion' } };
    const r = partirSector(s, [s], 2, ids());
    expect(r.map(q => q.rot)).toEqual([90, 135]);
    expect(r.every(q => q.x === 5 && q.y === 6 && datosFraccion(q.datos).den === 8)).toBe(true);
  });
});

describe('muros', () => {
  it('cada fila mide lo mismo que el entero y nada se pisa', () => {
    const m = muro(DENOMINADORES);
    expect(m).toHaveLength(78);
    const filas = new Map<number, typeof m>();
    for (const p of m) filas.set(p.dy, [...(filas.get(p.dy) ?? []), p]);
    expect(filas.size).toBe(12);
    for (const fila of filas.values()) {
      const den = fila[0].datos!.den as number;
      const izq = Math.min(...fila.map(p => p.dx - anchoBarra(den) / 2));
      const der = Math.max(...fila.map(p => p.dx + anchoBarra(den) / 2));
      expect(der - izq).toBeCloseTo(ANCHO_ENTERO);
    }
  });
  it('las unitarias van de 1/2 a 1/12 alineadas a la izquierda', () => {
    const u = unitarias();
    expect(u.map(p => p.datos!.den)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const p of u) expect(p.dx - anchoBarra(p.datos!.den as number) / 2).toBeCloseTo(-ANCHO_ENTERO / 2);
  });
});

describe('porciones de círculo', () => {
  it('el contorno sigue el convenio del encaje: centro, inicio a las 12, final', () => {
    const c = contornoSector(4);
    expect(c[0]).toEqual({ x: 0, y: 0 });
    expect(c[1].x).toBeCloseTo(0);
    expect(c[1].y).toBeCloseTo(-120);
    expect(c[c.length - 1].x).toBeCloseTo(120);
    expect(c[c.length - 1].y).toBeCloseTo(0);
    expect(contornoSector(1)[0]).toEqual({ x: 0, y: 0 });
  });
  it('un círculo son den porciones en el mismo centro que lo cubren', () => {
    const c = circuloEn(8);
    expect(c.map(p => p.rot)).toEqual([0, 45, 90, 135, 180, 225, 270, 315]);
    expect(c.every(p => p.dx === 0 && p.dy === 0)).toBe(true);
  });
  it('girar una porción la lleva al sitio de la siguiente', () => {
    const s: Pieza = { id: 's', tipo: 'fr-sector', x: 0, y: 0, rot: 300, datos: { den: 3, modo: 'fraccion' } };
    expect(girarUnaPorcion(s, [s])[0].rot).toBe(60);
  });
  it('el camino se puede dibujar', () => {
    expect(caminoSector(1)).toMatch(/^M 0 -120 A/);
    expect(caminoSector(2)).toBe('M 0 0 L 0 -120 A 120 120 0 0 1 0.000 120.000 Z');
  });
});
