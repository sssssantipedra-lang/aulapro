import { describe, it, expect } from 'vitest';
import { tocarCasilla, recuento, conTamano, esEstadoMarco, ESTADO_INICIAL_MARCO } from './marco';

describe('marco de diez', () => {
  it('pone, cambia de color y quita fichas', () => {
    let c = tocarCasilla(ESTADO_INICIAL_MARCO.celdas, 0, 1);
    expect(c[0]).toBe(1);
    c = tocarCasilla(c, 0, 2); expect(c[0]).toBe(2);
    c = tocarCasilla(c, 0, 2); expect(c[0]).toBe(0);
  });
  it('cuenta cada color y solo lo que se ve', () => {
    let c = ESTADO_INICIAL_MARCO.celdas;
    c = tocarCasilla(tocarCasilla(tocarCasilla(c, 0, 1), 1, 1), 2, 2);
    c = tocarCasilla(c, 15, 1);
    expect(recuento(c, 10)).toEqual({ uno: 2, dos: 1, total: 3 });
    expect(recuento(c, 20).total).toBe(4);
  });
  it('al pasar a un marco se vacía el segundo', () => {
    const e = { ...ESTADO_INICIAL_MARCO, tam: 20 as const, celdas: tocarCasilla(ESTADO_INICIAL_MARCO.celdas, 15, 1) };
    expect(conTamano(e, 10).celdas[15]).toBe(0);
  });
  it('valida lo guardado', () => {
    expect(esEstadoMarco(ESTADO_INICIAL_MARCO)).toBe(true);
    expect(esEstadoMarco({ ...ESTADO_INICIAL_MARCO, tam: 15 })).toBe(false);
    expect(esEstadoMarco({ ...ESTADO_INICIAL_MARCO, celdas: [3] })).toBe(false);
  });
});
