import { describe, it, expect } from 'vitest';
import type { Pieza } from './tipos';
import {
  TIPO_MONEDA, TIPO_BILLETE, VALORES_CENT, totalEnCentimos, formatearEuros, textoValor, cambioDe, cambiarPieza,
  datosMonedaValidos, datosBilleteValidos, valorEnCentimos,
} from './dinero';

const m = (id: string, cent: number): Pieza => ({ id, tipo: TIPO_MONEDA, x: 0, y: 0, rot: 0, datos: { cent } });
const b = (id: string, euros: number): Pieza => ({ id, tipo: TIPO_BILLETE, x: 0, y: 0, rot: 0, datos: { euros } });

/** El menor número de piezas, por búsqueda completa (programación dinámica). */
function minimo(cent: number): number {
  const vals = VALORES_CENT.filter(v => v < cent);
  const dp = new Array(cent + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= cent; i++) for (const v of vals) if (v <= i) dp[i] = Math.min(dp[i], dp[i - v] + 1);
  return dp[cent];
}

describe('dinero en euros', () => {
  it('suma lo que hay', () => {
    expect(totalEnCentimos([m('a', 200), m('b', 5), b('c', 5), { id: 'x', tipo: 'otra', x: 0, y: 0, rot: 0 }])).toBe(705);
    expect(totalEnCentimos([])).toBe(0);
  });

  it('escribe los euros según el idioma', () => {
    expect(formatearEuros(735, 'es')).toBe('7,35 €');
    expect(formatearEuros(735, 'ca')).toBe('7,35 €');
    expect(formatearEuros(735, 'en')).toBe('€7.35');
    expect(formatearEuros(5, 'es')).toBe('0,05 €');
    expect(formatearEuros(125000, 'es')).toBe('1250,00 €');
    expect(formatearEuros(1250000, 'es')).toBe('12.500,00 €');
    expect(formatearEuros(125000, 'en')).toBe('€1,250.00');
    expect(textoValor(50, 'es')).toBe('50 c');
    expect(textoValor(200, 'en')).toBe('€2');
  });

  it('cambia por el menor número de piezas de menos valor', () => {
    expect(cambioDe(200)).toEqual([100, 100]);
    expect(cambioDe(500)).toEqual([200, 200, 100]);
    expect(cambioDe(100)).toEqual([50, 50]);
    expect(cambioDe(50000)).toEqual([20000, 20000, 10000]);
    expect(cambioDe(1)).toEqual([]);
    for (const v of VALORES_CENT.slice(1)) {
      const c = cambioDe(v);
      expect(c.reduce((s, x) => s + x, 0)).toBe(v);
      expect(c.every(x => x < v)).toBe(true);
      expect(c.length).toBe(minimo(v));
    }
  });

  it('cambia una pieza en la pizarra sin perder dinero ni tocar las demás', () => {
    let n = 0;
    const nuevoId = () => `n${++n}`;
    const todas = [m('a', 10), b('c', 50), m('d', 1)];
    const despues = cambiarPieza(todas[1], todas, nuevoId);
    expect(totalEnCentimos(despues)).toBe(totalEnCentimos(todas));
    expect(despues[0]).toBe(todas[0]);
    expect(despues[despues.length - 1]).toBe(todas[2]);
    expect(despues.filter(p => p.id.startsWith('n')).map(valorEnCentimos)).toEqual([2000, 2000, 1000]);
    expect(cambiarPieza(todas[2], todas, nuevoId)).toEqual(todas);
    expect(todas.length).toBe(3);
  });

  it('valida los datos', () => {
    expect(datosMonedaValidos({ cent: 3 })).toEqual({ cent: 100 });
    expect(datosMonedaValidos({ cent: 20 })).toEqual({ cent: 20 });
    expect(datosBilleteValidos(undefined)).toEqual({ euros: 5 });
    expect(datosBilleteValidos({ euros: 200 })).toEqual({ euros: 200 });
  });
});
