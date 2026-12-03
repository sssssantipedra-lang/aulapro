/**
 * «La recta numérica», mejoras del 30-11-2026 (docs/JUEGOS_DISENO.md, apartado 11.3): en 1.º y 2.º solo llevan número
 * las referencias (0, 5, 10…), salvo con «Todas las marcas con número»; y el «Repaso» del final, con las rondas en que
 * cada equipo quedó más lejos y la referencia que ayudaba.
 */
import { describe, it, expect } from 'vitest';
import {
  DIANA, conTodasLasEtiquetas, generarObjetivo, marcasDe, referenciaDe, rondasDelRepaso, tieneMarcasSinNumero,
  type Recta, type RondaJugada,
} from './recta';
import { azarConSemilla } from './azar';

const DIEZ: Recta = { min: 0, max: 10, menor: 1, mayor: 5, etiquetas: 'entero', iman: 1 };

describe('1.º y 2.º: numerar solo las referencias', () => {
  it('las rectas del 0 al 10 y del 0 al 20 tienen una marca en cada número y número solo en las referencias', () => {
    const { azar } = azarConSemilla(5);
    const diez = generarObjetivo('p12', 'diez', azar).recta;
    const veinte = generarObjetivo('p12', 'veinte', azar).recta;
    expect(marcasDe(diez)).toHaveLength(11);
    expect(marcasDe(diez).filter(m => m.mayor).map(m => m.x)).toEqual([0, 5, 10]);
    expect(marcasDe(veinte).filter(m => m.mayor).map(m => m.x)).toEqual([0, 5, 10, 15, 20]);
    expect(diez.iman).toBe(1);
    expect(tieneMarcasSinNumero(diez)).toBe(true);
  });

  it('«Todas las marcas con número» las numera todas; una recta sin marcas pequeñas se queda igual', () => {
    expect(marcasDe(conTodasLasEtiquetas(DIEZ)).every(m => m.mayor)).toBe(true);
    const pct: Recta = { min: 0, max: 100, menor: 0, mayor: 25, etiquetas: 'porcentaje' };
    expect(conTodasLasEtiquetas(pct)).toBe(pct);
    expect(tieneMarcasSinNumero(pct)).toBe(false);
    expect(tieneMarcasSinNumero(conTodasLasEtiquetas(DIEZ))).toBe(false);
  });
});

describe('el «Repaso» de la recta', () => {
  it('la referencia que ayudaba: entre qué marcas está y a cuál está más cerca', () => {
    expect(referenciaDe(DIEZ, 7)).toEqual({ tipo: 'entre', a: 5, b: 10, cerca: 5 });
    expect(referenciaDe(DIEZ, 9)).toEqual({ tipo: 'entre', a: 5, b: 10, cerca: 10 });
    expect(referenciaDe(DIEZ, 5)).toEqual({ tipo: 'marca', x: 5 });
    const mil: Recta = { min: 0, max: 1000, menor: 100, mayor: 100, etiquetas: 'entero' };
    expect(referenciaDe(mil, 730)).toEqual({ tipo: 'entre', a: 700, b: 800, cerca: 700 });
    expect(referenciaDe(mil, 750)).toEqual({ tipo: 'entre', a: 700, b: 800, cerca: null });
    const neg: Recta = { min: -20, max: 20, menor: 1, mayor: 5, etiquetas: 'entero' };
    expect(referenciaDe(neg, -13)).toEqual({ tipo: 'entre', a: -15, b: -10, cerca: -15 });
  });

  it('las tres rondas en que cada equipo quedó más lejos, sin las dianas; sin marcador cuenta como la más lejana', () => {
    const ronda = (d0: number | null, d1: number | null, valor: number): RondaJugada => ({
      objetivo: { valor, recta: DIEZ, muestra: { tipo: 'numero', n: valor, decimales: 0 }, clave: `n${valor}` },
      pos: [null, null], distancias: [d0, d1], ganadores: [],
    });
    const h = [ronda(0.1, 0.3, 1), ronda(DIANA / 2, 0.2, 2), ronda(0.4, null, 3), ronda(0.05, 0, 4), ronda(0.2, 0.1, 5)];
    expect(rondasDelRepaso(h, 0).map(r => r.objetivo.valor)).toEqual([3, 5, 1]);
    expect(rondasDelRepaso(h, 1).map(r => r.objetivo.valor)).toEqual([3, 1, 2]);
    expect(rondasDelRepaso(h, 1, 1)).toHaveLength(1);
    expect(rondasDelRepaso([], 0)).toEqual([]);
  });
});
