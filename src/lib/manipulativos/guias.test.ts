import { describe, it, expect } from 'vitest';
import { ajustarAGuias, coincidencias, guiasDe } from './guias';

const area = { width: 1000, height: 600 };
const caja = { minX: 100, maxX: 200, minY: 100, maxY: 150 };

describe('guías de alineación', () => {
  it('el centro de la pizarra siempre es una guía; cada pieza da sus bordes y su centro', () => {
    const g = guiasDe([{ minX: 300, maxX: 400, minY: 50, maxY: 70 }], area);
    expect(g.xs).toEqual([500, 300, 350, 400]);
    expect(g.ys).toEqual([300, 50, 60, 70]);
  });

  it('pega el centro de la pieza al centro de la pizarra si pasa cerca', () => {
    const g = guiasDe([], area);
    // El centro de la caja (150) movido 345 queda en 495: se pega a 500.
    expect(ajustarAGuias(caja, 345, 0, g, 8)).toEqual({ dx: 350, dy: 0 });
  });

  it('pega el borde izquierdo al borde derecho de otra pieza', () => {
    const g = guiasDe([{ minX: 400, maxX: 480, minY: 0, maxY: 20 }], area);
    // minX 100 + 383 = 483, cerca de 480.
    expect(ajustarAGuias(caja, 383, 0, g, 8).dx).toBe(380);
  });

  it('lejos de todo, no toca el movimiento', () => {
    const g = guiasDe([{ minX: 800, maxX: 900, minY: 500, maxY: 550 }], area);
    expect(ajustarAGuias(caja, 40, 30, g, 8)).toEqual({ dx: 40, dy: 30 });
  });

  it('elige la guía más cercana', () => {
    const g = { xs: [205, 208], ys: [] };
    // maxX 200: 205 está a 5 y 208 a 8.
    expect(ajustarAGuias(caja, 0, 0, g, 8).dx).toBe(5);
  });

  it('dice con qué guías coincide para dibujarlas', () => {
    const g = guiasDe([{ minX: 200, maxX: 260, minY: 128, maxY: 138 }], area);
    expect(coincidencias(caja, g)).toEqual({ v: [200], h: [] });
    expect(coincidencias({ minX: 450, maxX: 550, minY: 275, maxY: 325 }, guiasDe([], area))).toEqual({ v: [500], h: [300] });
  });
});
