import { describe, it, expect } from 'vitest';
import type { Pieza } from './tipos';
import {
  TIPO_FICHA_ALGEBRA, signoDe, textoFicha, datosFichaValidos, distanciaEntreFichas, formanParNulo, parejaNula,
  paresNulos, quitarParesNulos, cambiarSigno, expresion, tamFicha, MEDIDAS_ALGEBRA, type ClaseAlgebra,
} from './algebra';

const f = (id: string, clase: ClaseAlgebra, signo: 1 | -1, x: number, y: number, extra: Partial<Pieza> = {}): Pieza =>
  ({ id, tipo: TIPO_FICHA_ALGEBRA, x, y, rot: 0, datos: { clase, signo }, ...extra });

describe('fichas de álgebra', () => {
  it('tienen las medidas acordadas, y no confunde x con y', () => {
    expect(MEDIDAS_ALGEBRA['1']).toEqual({ ancho: 40, alto: 40 });
    expect(MEDIDAS_ALGEBRA.x).toEqual({ ancho: 40, alto: 160 });
    expect(MEDIDAS_ALGEBRA.x2).toEqual({ ancho: 160, alto: 160 });
    expect(MEDIDAS_ALGEBRA.xy).toEqual({ ancho: 160, alto: 104 });
    expect(MEDIDAS_ALGEBRA.y.alto % 40).not.toBe(0);
  });

  it('el signo es el guardado, cambiado al darle la vuelta', () => {
    expect(signoDe(f('a', 'x', 1, 0, 0))).toBe(1);
    expect(signoDe(f('a', 'x', -1, 0, 0))).toBe(-1);
    expect(signoDe(f('a', 'x', 1, 0, 0, { volteada: true }))).toBe(-1);
    expect(signoDe(f('a', 'x', -1, 0, 0, { volteada: true }))).toBe(1);
    expect(textoFicha(f('a', 'x2', -1, 0, 0))).toBe('−x²');
    expect(textoFicha(f('a', '1', 1, 0, 0))).toBe('1');
  });

  it('valida los datos', () => {
    expect(datosFichaValidos(undefined)).toEqual({ clase: '1', signo: 1 });
    expect(datosFichaValidos({ clase: 'z', signo: 7 })).toEqual({ clase: '1', signo: 1 });
    expect(datosFichaValidos({ clase: 'xy', signo: -1 })).toEqual({ clase: 'xy', signo: -1 });
  });

  it('mide la distancia entre bordes, también giradas', () => {
    expect(distanciaEntreFichas(f('a', '1', 1, 0, 0), f('b', '1', -1, 40, 0))).toBe(0);
    expect(distanciaEntreFichas(f('a', '1', 1, 0, 0), f('b', '1', -1, 70, 0))).toBe(30);
    // Una x tumbada mide 160 de ancho.
    const xt = f('a', 'x', 1, 0, 0, { rot: 90 });
    expect(tamFicha(xt).alto).toBe(160);
    expect(distanciaEntreFichas(xt, f('b', 'x', -1, 0, 50))).toBe(0);
  });

  it('un par nulo es de la misma clase, de signo contrario y cerca', () => {
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'x', -1, 50, 0))).toBe(true);
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'x', -1, 59, 0))).toBe(true);
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'x', -1, 61, 0))).toBe(false);
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'x', 1, 40, 0))).toBe(false);
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'y', -1, 40, 0))).toBe(false);
    expect(formanParNulo(f('a', 'x', 1, 0, 0), f('b', 'x', 1, 40, 0, { volteada: true }))).toBe(true);
  });

  it('quita todos los pares nulos, empezando por el de la ficha pulsada', () => {
    const a = f('a', '1', 1, 0, 0);
    const b = f('b', '1', -1, 45, 0);
    const c = f('c', '1', -1, -45, 0);
    const d = f('d', 'x', 1, 300, 0);
    const e = f('e', 'x', -1, 340, 0);
    const lejos = f('g', '1', -1, 900, 900);
    const todas = [a, b, c, d, e, lejos];
    expect(parejaNula(a, todas)?.id).toBe('b');
    expect(paresNulos(todas, c).map(p => p.map(q => q.id).sort().join())).toEqual(['a,c', 'd,e']);
    expect(quitarParesNulos(a, todas).map(p => p.id)).toEqual(['c', 'g']);
    expect(parejaNula(lejos, todas)).toBeUndefined();
  });

  it('cambiar el signo es puro y solo toca esa ficha', () => {
    const a = f('a', 'x', 1, 0, 0), b = f('b', 'x', 1, 0, 0);
    const todas = [a, b];
    const despues = cambiarSigno(a, todas);
    expect(signoDe(despues[0])).toBe(-1);
    expect(despues[1]).toBe(b);
    expect(signoDe(a)).toBe(1);
  });

  it('escribe la expresión de la pizarra', () => {
    expect(expresion([])).toBe('0');
    expect(expresion([f('a', 'x2', 1, 0, 0), f('b', 'x', 1, 0, 0), f('c', 'x', 1, 0, 0), f('d', '1', -1, 0, 0)]))
      .toBe('x² + 2x − 1');
    expect(expresion([f('a', 'x', -1, 0, 0), f('b', '1', 1, 0, 0), f('c', '1', -1, 0, 0)])).toBe('−x');
  });
});
