import { describe, it, expect } from 'vitest';
import { pintar, tocarCasilla, esMultiplo, numeroDeCasilla, esEstadoTabla100, ESTADO_INICIAL_TABLA } from './tabla100';

describe('tabla del 100', () => {
  it('numera del 1 al 100 o del 0 al 99', () => {
    expect(numeroDeCasilla(0, 1)).toBe(1);
    expect(numeroDeCasilla(99, 1)).toBe(100);
    expect(numeroDeCasilla(99, 0)).toBe(99);
  });
  it('pinta, cambia de color, borra y quita con un segundo toque', () => {
    let c = pintar(ESTADO_INICIAL_TABLA.colores, 4, 2);
    expect(c[4]).toBe(2);
    c = pintar(c, 4, 3); expect(c[4]).toBe(3);
    c = pintar(c, 4, 3); expect(c[4]).toBe(0);
    c = pintar(pintar(c, 4, 1), 4, 0); expect(c[4]).toBe(0);
  });
  it('con los números ocultos, el primer toque destapa y el segundo pinta', () => {
    let e = { ...ESTADO_INICIAL_TABLA, ocultos: true };
    e = tocarCasilla(e, 10, 1);
    expect(e.destapadas).toEqual([10]);
    expect(e.colores[10]).toBe(0);
    e = tocarCasilla(e, 10, 1);
    expect(e.colores[10]).toBe(1);
  });
  it('múltiplos', () => {
    expect(esMultiplo(12, 3)).toBe(true);
    expect(esMultiplo(13, 3)).toBe(false);
    expect(esMultiplo(0, 7)).toBe(true);
  });
  it('valida lo guardado', () => {
    expect(esEstadoTabla100(ESTADO_INICIAL_TABLA)).toBe(true);
    expect(esEstadoTabla100({ ...ESTADO_INICIAL_TABLA, multiplos: 1 })).toBe(false);
    expect(esEstadoTabla100({ ...ESTADO_INICIAL_TABLA, colores: [1] })).toBe(false);
  });
});
