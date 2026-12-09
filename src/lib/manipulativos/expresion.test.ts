import { describe, it, expect } from 'vitest';
import { analizarExpresion, limpiarExpresion } from './expresion';

const valor = (texto: string, x: number): number => {
  const r = analizarExpresion(texto);
  if (!r.ok) throw new Error(`${texto}: ${r.error.codigo}`);
  return r.f(x);
};
const error = (texto: string) => {
  const r = analizarExpresion(texto);
  if (r.ok) throw new Error(`${texto} debía fallar`);
  return r.error;
};

describe('analizarExpresion', () => {
  it('quita «y =» y «f(x) =»', () => {
    expect(limpiarExpresion('  y = 2x + 1 ')).toBe('2x + 1');
    expect(limpiarExpresion('f(x)= x^2')).toBe('x^2');
    expect(valor('y = 2x + 1', 3)).toBe(7);
    expect(valor('F(X) = x - 1', 3)).toBe(2);
  });

  it('respeta la prioridad de las operaciones', () => {
    expect(valor('2 + 3 * 4', 0)).toBe(14);
    expect(valor('(2 + 3) * 4', 0)).toBe(20);
    expect(valor('10 - 4 - 3', 0)).toBe(3);
    expect(valor('12 / 3 / 2', 0)).toBe(2);
    expect(valor('2^3^2', 0)).toBe(512);
    expect(valor('-x^2', 3)).toBe(-9);
    expect(valor('(-x)^2', 3)).toBe(9);
    expect(valor('2^-1', 0)).toBe(0.5);
    expect(valor('--x', 4)).toBe(4);
    expect(valor('+x', 4)).toBe(4);
  });

  it('entiende la multiplicación sin signo', () => {
    expect(valor('2x', 5)).toBe(10);
    expect(valor('3(x+1)', 2)).toBe(9);
    expect(valor('(x+1)(x-1)', 3)).toBe(8);
    expect(valor('x(x+1)', 3)).toBe(12);
    expect(valor('2x^2', 3)).toBe(18);
    expect(valor('2sin(x)', Math.PI / 2)).toBeCloseTo(2);
    expect(valor('xx', 3)).toBe(9);
    expect(valor('2pi', 0)).toBeCloseTo(2 * Math.PI);
    expect(valor('2|x|', -3)).toBe(6);
  });

  it('lee la coma y el punto decimales', () => {
    expect(valor('2,5x', 2)).toBe(5);
    expect(valor('0.5x + 1', 4)).toBe(3);
    expect(valor(',5', 0)).toBe(0.5);
  });

  it('entiende los signos de libro y de teclado', () => {
    expect(valor('x² − 3', 2)).toBe(1);
    expect(valor('x³', 2)).toBe(8);
    expect(valor('2·x', 3)).toBe(6);
    expect(valor('2×x', 3)).toBe(6);
    expect(valor('6÷x', 3)).toBe(2);
    expect(valor('√x', 9)).toBe(3);
    expect(valor('π', 0)).toBeCloseTo(Math.PI);
    expect(valor('[x+1]*2', 1)).toBe(4);
  });

  it('tiene las funciones de clase, también con su nombre en castellano', () => {
    expect(valor('sin(x)', 0)).toBe(0);
    expect(valor('sen(x)', Math.PI / 2)).toBeCloseTo(1);
    expect(valor('cos(0)', 0)).toBe(1);
    expect(valor('tg(x)', Math.PI / 4)).toBeCloseTo(1);
    expect(valor('tan x', Math.PI / 4)).toBeCloseTo(1);
    expect(valor('sqrt(x)', 16)).toBe(4);
    expect(valor('raiz(x)', 16)).toBe(4);
    expect(valor('raíz(x)', 16)).toBe(4);
    expect(valor('abs(x)', -2)).toBe(2);
    expect(valor('|x - 5|', 2)).toBe(3);
    expect(valor('log(100)', 0)).toBeCloseTo(2);
    expect(valor('ln(e)', 0)).toBeCloseTo(1);
    expect(valor('exp(0)', 0)).toBe(1);
    expect(valor('e^x', 1)).toBeCloseTo(Math.E);
    expect(valor('sin(x)^2 + cos(x)^2', 1.2)).toBeCloseTo(1);
  });

  it('da NaN donde la función no existe, sin romperse', () => {
    expect(valor('1/x', 0)).toBeNaN();
    expect(valor('sqrt(x)', -1)).toBeNaN();
    expect(valor('ln(x)', -1)).toBeNaN();
  });

  it('saca las raíces impares de un negativo', () => {
    expect(valor('x^(1/3)', -8)).toBeCloseTo(-2);
    expect(valor('x^(2/3)', -8)).toBeCloseTo(4);
    expect(valor('x^0.5', -4)).toBeNaN();
  });

  it('dice qué no ha entendido', () => {
    expect(error('').codigo).toBe('vacia');
    expect(error('y =').codigo).toBe('vacia');
    expect(error('2 + ').codigo).toBe('falta_numero');
    expect(error('(x + 1').codigo).toBe('falta_parentesis');
    expect(error('x + 1)').codigo).toBe('sobra_parentesis');
    expect(error('|x').codigo).toBe('falta_barra');
    expect(error('2 # x')).toMatchObject({ codigo: 'caracter', que: '#' });
    expect(error('2 + hola')).toMatchObject({ codigo: 'palabra', que: 'hola' });
    expect(error('1.2.3')).toMatchObject({ codigo: 'numero_mal' });
    expect(error('sin()').codigo).toBe('falta_numero');
    expect(error('* 2').codigo).toBe('falta_numero');
  });

  it('no ejecuta código: lo que parece JavaScript es un error', () => {
    expect(analizarExpresion('alert(1)').ok).toBe(false);
    expect(analizarExpresion('constructor').ok).toBe(false);
    expect(analizarExpresion('x;1').ok).toBe(false);
    expect(analizarExpresion('`x`').ok).toBe(false);
  });
});
