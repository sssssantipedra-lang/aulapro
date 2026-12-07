import { describe, it, expect } from 'vitest';
import { puntoEnDibujo } from './puntero';

describe('puntoEnDibujo', () => {
  it('con la misma proporción, escala sin más', () => {
    expect(puntoEnDibujo({ left: 10, top: 20, width: 400, height: 200 }, 210, 120, 200, 100)).toEqual({ x: 100, y: 50 });
  });
  it('centra el dibujo cuando sobra sitio a los lados', () => {
    // Caja de 400 × 200 con un dibujo cuadrado de 100: escala 2, sobran 100 a cada lado
    expect(puntoEnDibujo({ left: 0, top: 0, width: 400, height: 200 }, 100, 0, 100, 100)).toEqual({ x: 0, y: 0 });
    expect(puntoEnDibujo({ left: 0, top: 0, width: 400, height: 200 }, 200, 100, 100, 100)).toEqual({ x: 50, y: 50 });
  });
  it('sin caja (en las pruebas), el centro', () => {
    expect(puntoEnDibujo({ left: 0, top: 0, width: 0, height: 0 }, 5, 5, 100, 60)).toEqual({ x: 50, y: 30 });
  });
});
