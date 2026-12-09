import { describe, it, expect } from 'vitest';
import type { Pieza } from './tipos';
import {
  TIPO_MONEDA_AZAR, TIPO_DADO, TIPO_DOMINO, CARAS_DADO, SEMILLA_INICIAL, lanzarMoneda, lanzarDado, ladoDe, valorDado,
  cambiarMitad, puntosDomino, datosDadoValidos, datosMonedaAzarValidos, datosDominoValidos, posicionesPuntos,
  contornoDado,
} from './azar';

const moneda = (id = 'm1'): Pieza => ({ id, tipo: TIPO_MONEDA_AZAR, x: 0, y: 0, rot: 0, datos: { lado: 'cara', semilla: SEMILLA_INICIAL, tiradas: 0 } });
const dado = (caras: number, id = 'd1'): Pieza => ({ id, tipo: TIPO_DADO, x: 0, y: 0, rot: 0, datos: { caras, valor: 1, semilla: SEMILLA_INICIAL, tiradas: 0 } });

function lanzar(p: Pieza, veces: number, f: (p: Pieza, t: readonly Pieza[]) => Pieza[]): Pieza[] {
  const out: Pieza[] = [];
  let actual = p;
  for (let i = 0; i < veces; i++) { actual = f(actual, [actual])[0]; out.push(actual); }
  return out;
}

describe('moneda de cara o cruz', () => {
  it('lanzar es puro y reproducible', () => {
    const p = moneda();
    const a = lanzarMoneda(p, [p]);
    const b = lanzarMoneda(p, [p]);
    expect(a).toEqual(b);
    expect(p.datos?.tiradas).toBe(0);
    expect(a[0].datos?.tiradas).toBe(1);
    expect(a[0].datos?.semilla).not.toBe(SEMILLA_INICIAL);
  });

  it('en 1000 lanzamientos sale cara cerca de la mitad de las veces', () => {
    const caras = lanzar(moneda(), 1000, lanzarMoneda).filter(p => ladoDe(p) === 'cara').length;
    expect(caras).toBeGreaterThan(450);
    expect(caras).toBeLessThan(550);
  });

  it('dos monedas puestas a la vez no caen igual', () => {
    const a = lanzar(moneda('m1'), 30, lanzarMoneda).map(ladoDe).join();
    const b = lanzar(moneda('m2'), 30, lanzarMoneda).map(ladoDe).join();
    expect(a).not.toBe(b);
  });

  it('valida los datos', () => {
    expect(datosMonedaAzarValidos(undefined)).toEqual({ lado: 'cara', semilla: SEMILLA_INICIAL, tiradas: 0 });
    expect(datosMonedaAzarValidos({ lado: 'cruz', semilla: 5, tiradas: 2 })).toEqual({ lado: 'cruz', semilla: 5, tiradas: 2 });
  });
});

describe('dados', () => {
  it('cada valor sale con su frecuencia y nunca fuera de las caras', () => {
    for (const c of CARAS_DADO) {
      const tiradas = lanzar(dado(c), 600 * c, lanzarDado).map(valorDado);
      expect(Math.min(...tiradas)).toBe(1);
      expect(Math.max(...tiradas)).toBe(c);
      for (let v = 1; v <= c; v++) {
        const n = tiradas.filter(x => x === v).length;
        expect(n).toBeGreaterThan(600 * 0.8);
        expect(n).toBeLessThan(600 * 1.2);
      }
    }
  });

  it('valida los datos', () => {
    expect(datosDadoValidos({ caras: 7, valor: 9 })).toEqual({ caras: 6, valor: 1, semilla: SEMILLA_INICIAL, tiradas: 0 });
    expect(datosDadoValidos({ caras: 20, valor: 17, semilla: 3, tiradas: 4 })).toEqual({ caras: 20, valor: 17, semilla: 3, tiradas: 4 });
  });

  it('cada dado tiene su contorno', () => {
    expect(contornoDado(4)).toHaveLength(3);
    expect(contornoDado(6)).toHaveLength(4);
    expect(contornoDado(12)).toHaveLength(5);
    expect(contornoDado(20)).toHaveLength(6);
  });
});

describe('dominó', () => {
  it('cambia cada mitad de 0 a 6 y vuelve a 0', () => {
    let p: Pieza = { id: 'x', tipo: TIPO_DOMINO, x: 0, y: 0, rot: 0, datos: { a: 5, b: 0 } };
    p = cambiarMitad(p, [p], 'a')[0];
    expect(puntosDomino(p)).toEqual({ a: 6, b: 0 });
    p = cambiarMitad(p, [p], 'a')[0];
    expect(puntosDomino(p)).toEqual({ a: 0, b: 0 });
    p = cambiarMitad(p, [p], 'b')[0];
    expect(puntosDomino(p)).toEqual({ a: 0, b: 1 });
    expect(datosDominoValidos({ a: 9, b: 3 })).toEqual({ a: 0, b: 3 });
  });

  it('pone los puntos de siempre', () => {
    for (let n = 0; n <= 6; n++) expect(posicionesPuntos(n)).toHaveLength(n);
  });
});
