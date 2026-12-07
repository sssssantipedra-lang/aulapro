import { describe, it, expect } from 'vitest';
import { analizarExpresion } from './expresion';
import {
  trozosDeGrafica, aplicarPasos, leerNumero, escribirNumero, reglaEnFormula, reglaEnPasos, esPaso,
  esEstadoEjes, EJES_INICIAL, ventanaDeEjes, ajustarARejilla, letraDePunto, idLibre, pantallaASvg, pasoDeEtiquetas,
  type Paso,
} from './funciones';

const f = (t: string) => { const r = analizarExpresion(t); if (!r.ok) throw new Error(t); return r.f; };
const V = { xmin: -10, xmax: 10, ymin: -10, ymax: 10 };

describe('trozosDeGrafica', () => {
  it('una recta es un solo trozo', () => {
    const t = trozosDeGrafica(f('2x + 1'), V);
    expect(t).toHaveLength(1);
    expect(t[0][0].x).toBe(-10);
  });
  it('corta 1/x en la asíntota', () => {
    expect(trozosDeGrafica(f('1/x'), V)).toHaveLength(2);
  });
  it('corta tan x en cada asíntota', () => {
    expect(trozosDeGrafica(f('tan(x)'), V).length).toBeGreaterThanOrEqual(6);
  });
  it('no corta una recta muy empinada', () => {
    expect(trozosDeGrafica(f('100x'), V)).toHaveLength(1);
  });
  it('no dibuja donde no existe', () => {
    const t = trozosDeGrafica(f('sqrt(x)'), V);
    expect(t).toHaveLength(1);
    expect(Math.min(...t[0].map(p => p.x))).toBeGreaterThanOrEqual(0);
  });
  it('recorta lo que se sale mucho', () => {
    const t = trozosDeGrafica(f('x^4'), V);
    for (const tr of t) for (const p of tr) expect(p.y).toBeLessThanOrEqual(30);
  });
  it('sin nada a la vista no devuelve trozos', () => {
    expect(trozosDeGrafica(f('x + 100'), V)).toHaveLength(0);
  });
});

describe('máquina de funciones', () => {
  const pasos: Paso[] = [{ op: 'mul', n: 3 }, { op: 'sum', n: 2 }];
  it('lee números con coma y con punto', () => {
    expect(leerNumero('2,5')).toEqual({ n: 5, d: 2 });
    expect(leerNumero('−3')).toEqual({ n: -3, d: 1 });
    expect(leerNumero('0.25')).toEqual({ n: 1, d: 4 });
    expect(leerNumero('abc')).toBeNull();
    expect(leerNumero('')).toBeNull();
    expect(leerNumero('2,')).toBeNull();
  });
  it('aplica los pasos en orden, con los intermedios', () => {
    const r = aplicarPasos({ n: 4, d: 1 }, pasos);
    expect(r.final).toMatchObject({ ok: true, numero: 14 });
    expect(r.intermedios.map(i => i.ok && i.numero)).toEqual([12, 14]);
  });
  it('es exacto con los decimales', () => {
    const r = aplicarPasos(leerNumero('0,1')!, [{ op: 'sum', n: 0 }, { op: 'mul', n: 3 }]);
    expect(r.final.ok && escribirNumero(r.final.valor, 'es')).toEqual({ texto: '0,3', aproximado: false });
  });
  it('una división que no es exacta se da con dos decimales', () => {
    const r = aplicarPasos({ n: 1, d: 1 }, [{ op: 'div', n: 3 }]);
    expect(r.final.ok && escribirNumero(r.final.valor, 'es')).toEqual({ texto: '0,33', aproximado: true });
    expect(r.final.ok && escribirNumero(r.final.valor, 'en')).toEqual({ texto: '0.33', aproximado: true });
    const s = aplicarPasos({ n: -2, d: 1 }, [{ op: 'div', n: 3 }]);
    expect(s.final.ok && escribirNumero(s.final.valor, 'es').texto).toBe('−0,67');
  });
  it('no divide entre cero', () => {
    expect(aplicarPasos({ n: 1, d: 1 }, [{ op: 'div', n: 0 }]).final).toEqual({ ok: false, motivo: 'dividir_cero' });
  });
  it('avisa si el número se hace enorme', () => {
    const r = aplicarPasos({ n: 999999999, d: 1 }, [{ op: 'cuad', n: 0 }, { op: 'cuad', n: 0 }, { op: 'cuad', n: 0 }]);
    expect(r.final).toEqual({ ok: false, motivo: 'grande' });
  });
  it('escribe la regla en pasos y como fórmula', () => {
    expect(reglaEnPasos(pasos, 'es')).toBe('× 3, + 2');
    expect(reglaEnFormula(pasos, 'es')).toBe('3x + 2');
    expect(reglaEnFormula([{ op: 'sum', n: 2 }, { op: 'mul', n: 3 }], 'es')).toBe('3x + 6');
    expect(reglaEnFormula([{ op: 'sum', n: 1 }, { op: 'cuad', n: 0 }], 'es')).toBe('x² + 2x + 1');
    expect(reglaEnFormula([{ op: 'res', n: 5 }], 'es')).toBe('x − 5');
    expect(reglaEnFormula([{ op: 'div', n: 2 }], 'es')).toBe('0,5x');
    expect(reglaEnFormula([{ op: 'div', n: 2 }], 'en')).toBe('0.5x');
    expect(reglaEnFormula([{ op: 'div', n: 3 }, { op: 'res', n: 1 }], 'es')).toBe('(1/3)x − 1');
    expect(reglaEnFormula([], 'es')).toBe('x');
    expect(reglaEnFormula([{ op: 'mul', n: 0 }], 'es')).toBe('0');
    expect(reglaEnFormula([{ op: 'div', n: 0 }], 'es')).toBeNull();
  });
  it('valida los pasos guardados', () => {
    expect(esPaso({ op: 'mul', n: 3 })).toBe(true);
    expect(esPaso({ op: 'mul', n: 1.5 })).toBe(false);
    expect(esPaso({ op: 'pot', n: 3 })).toBe(false);
    expect(esPaso({ op: 'sum', n: 1000 })).toBe(false);
  });
});

describe('ejes de coordenadas', () => {
  it('valida lo guardado', () => {
    expect(esEstadoEjes(EJES_INICIAL)).toBe(true);
    expect(esEstadoEjes({ ...EJES_INICIAL, rango: 7 })).toBe(false);
    expect(esEstadoEjes({ ...EJES_INICIAL, puntos: [{ id: 'p1', x: 1.5, y: 0 }] })).toBe(false);
    expect(esEstadoEjes({ ...EJES_INICIAL, puntos: [{ id: 'p1', x: 1, y: 0 }, { id: 'p1', x: 2, y: 0 }] })).toBe(false);
    expect(esEstadoEjes(null)).toBe(false);
  });
  it('da la ventana y ajusta a la rejilla sin salirse', () => {
    expect(ventanaDeEjes(5, true)).toEqual({ xmin: 0, xmax: 5, ymin: 0, ymax: 5 });
    expect(ajustarARejilla(2.4, -7.6, ventanaDeEjes(5, false))).toEqual({ x: 2, y: -5 });
    expect(ajustarARejilla(-0.2, 0.1, ventanaDeEjes(5, false))).toEqual({ x: 0, y: 0 });
    expect(Object.is(ajustarARejilla(-0.2, 0, ventanaDeEjes(5, false)).x, -0)).toBe(false);
    expect(pasoDeEtiquetas(5, false)).toBe(1);
    expect(pasoDeEtiquetas(10, false)).toBe(2);
    expect(pasoDeEtiquetas(20, false)).toBe(5);
  });
  it('pone letras e identificadores libres', () => {
    expect([0, 1, 25].map(letraDePunto)).toEqual(['A', 'B', 'Z']);
    expect(idLibre('p', [{ id: 'p1' }, { id: 'p4' }])).toBe('p5');
    expect(idLibre('f', [])).toBe('f1');
  });
  it('pasa de la pantalla al dibujo con las bandas de «meet»', () => {
    // Un dibujo cuadrado de 100 en una caja de 300 × 200: escala 2, banda de 50 a cada lado.
    const p = pantallaASvg({ left: 0, top: 0, width: 300, height: 200 }, { x: 0, y: 0, w: 100, h: 100 }, 150, 100);
    expect(p).toEqual({ x: 50, y: 50 });
    expect(pantallaASvg({ left: 10, top: 10, width: 300, height: 200 }, { x: -5, y: -5, w: 100, h: 100 }, 60, 10)).toEqual({ x: -5, y: -5 });
  });
});
