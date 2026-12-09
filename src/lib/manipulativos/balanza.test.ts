import { describe, it, expect } from 'vitest';
import {
  BALANZA_INICIAL, PLATILLO_VACIO, esEstadoBalanza, peso, inclinacion, equilibrada, ladoEnTexto, ecuacionEnTexto,
  cambiarPieza, quitarDeLosDos, sePuedeQuitarDeLosDos, anularParejas, hayParejasQueSeAnulan, xDespejada,
  vaciarBalanza, cambiarValorX, MAX_POR_CLASE, GIRO_MAX, type EstadoBalanza,
} from './balanza';

const P = (o: Partial<typeof PLATILLO_VACIO>) => ({ ...PLATILLO_VACIO, ...o });

describe('balanza', () => {
  it('empieza equilibrada con 2x + 3 = 7', () => {
    expect(esEstadoBalanza(BALANZA_INICIAL)).toBe(true);
    expect(ecuacionEnTexto(BALANZA_INICIAL)).toBe('2x + 3 = 7');
    expect(equilibrada(BALANZA_INICIAL)).toBe(true);
    expect(inclinacion(BALANZA_INICIAL)).toBe(0);
  });
  it('pesa con los globos restando', () => {
    expect(peso(P({ uno: 3, x: 2, menosUno: 1, menosX: 1 }), 5)).toBe(3 + 10 - 1 - 5);
  });
  it('se inclina hacia lo que pesa más, sin pasar del tope', () => {
    const e: EstadoBalanza = { ...BALANZA_INICIAL, valorX: 3 };
    expect(inclinacion(e)).toBeLessThan(0); // pesa más la izquierda
    const d = { ...BALANZA_INICIAL, der: P({ uno: 10, x: 10 }) };
    expect(inclinacion(d)).toBeGreaterThan(0);
    expect(inclinacion(d)).toBeLessThanOrEqual(GIRO_MAX);
    expect(Math.abs(inclinacion({ ...BALANZA_INICIAL, valorX: 2, der: P({ uno: 8 }) }))).toBeGreaterThan(2);
  });
  it('escribe cada lado limpio', () => {
    expect(ladoEnTexto(PLATILLO_VACIO)).toBe('0');
    expect(ladoEnTexto(P({ x: 1 }))).toBe('x');
    expect(ladoEnTexto(P({ menosX: 1, menosUno: 1 }))).toBe('−x − 1');
    expect(ladoEnTexto(P({ menosUno: 4 }))).toBe('−4');
    expect(ladoEnTexto(P({ x: 3, menosUno: 2 }))).toBe('3x − 2');
    expect(ladoEnTexto(P({ x: 2, menosX: 2, uno: 1 }))).toBe('1');
  });
  it('pone y quita piezas dentro de los límites', () => {
    let e = vaciarBalanza(BALANZA_INICIAL);
    e = cambiarPieza(e, 'izq', 'x', 1);
    expect(e.izq.x).toBe(1);
    expect(cambiarPieza(e, 'izq', 'uno', -1)).toBe(e);
    for (let i = 0; i < 20; i++) e = cambiarPieza(e, 'der', 'uno', 1);
    expect(e.der.uno).toBe(MAX_POR_CLASE);
  });
  it('quita lo mismo de los dos lados y sigue equilibrada', () => {
    expect(sePuedeQuitarDeLosDos(BALANZA_INICIAL, 'uno')).toBe(true);
    expect(sePuedeQuitarDeLosDos(BALANZA_INICIAL, 'x')).toBe(false);
    let e = BALANZA_INICIAL;
    for (let i = 0; i < 3; i++) e = quitarDeLosDos(e, 'uno');
    expect(ecuacionEnTexto(e)).toBe('2x = 4');
    expect(equilibrada(e)).toBe(true);
    expect(quitarDeLosDos(e, 'uno')).toBe(e);
  });
  it('anula parejas sin cambiar el peso', () => {
    const e: EstadoBalanza = { ...BALANZA_INICIAL, izq: P({ uno: 3, menosUno: 1, x: 1, menosX: 2 }) };
    expect(hayParejasQueSeAnulan(e)).toBe(true);
    const a = anularParejas(e);
    expect(a.izq).toEqual(P({ uno: 2, menosX: 1 }));
    expect(peso(a.izq, 4)).toBe(peso(e.izq, 4));
    expect(hayParejasQueSeAnulan(a)).toBe(false);
  });
  it('reconoce la x despejada', () => {
    expect(xDespejada({ ...BALANZA_INICIAL, izq: P({ x: 1 }), der: P({ uno: 2 }) })).toEqual({ lado: 'izq', valor: 2 });
    expect(xDespejada({ ...BALANZA_INICIAL, izq: P({ menosUno: 3 }), der: P({ x: 1 }) })).toEqual({ lado: 'der', valor: -3 });
    expect(xDespejada(BALANZA_INICIAL)).toBeNull();
  });
  it('valida lo guardado y el valor de x', () => {
    expect(esEstadoBalanza({ ...BALANZA_INICIAL, valorX: 1.5 })).toBe(false);
    expect(esEstadoBalanza({ ...BALANZA_INICIAL, izq: P({ uno: 11 }) })).toBe(false);
    expect(esEstadoBalanza('x')).toBe(false);
    expect(cambiarValorX(BALANZA_INICIAL, 99).valorX).toBe(20);
    expect(cambiarValorX(BALANZA_INICIAL, -99).valorX).toBe(-10);
  });
});
