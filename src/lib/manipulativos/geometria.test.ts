import { describe, it, expect } from 'vitest';
import {
  cajaDe, cajaDeGrupo, centroDeGrupo, contornoEnPizarra, dentroDePoligono, difAngulo, distanciaASegmento,
  girarPunto, limitarDesplazamiento, normalizarGrados, puntoAPizarra,
} from './geometria';
import type { DefinicionPieza, Pieza } from './tipos';

const cerca = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-6);

describe('ángulos', () => {
  it('normaliza a 0..359', () => {
    expect(normalizarGrados(370)).toBe(10);
    expect(normalizarGrados(-90)).toBe(270);
    expect(normalizarGrados(360)).toBe(0);
    expect(Object.is(normalizarGrados(-0), 0)).toBe(true);
  });
  it('da la diferencia más corta', () => {
    expect(difAngulo(10, 350)).toBe(20);
    expect(difAngulo(350, 10)).toBe(-20);
  });
});

describe('giros y contornos', () => {
  it('gira en el sentido de las agujas del reloj con el eje y hacia abajo', () => {
    const p = girarPunto({ x: 10, y: 0 }, 90);
    cerca(p.x, 0); cerca(p.y, 10);
    const q = girarPunto({ x: 2, y: 1 }, 180, { x: 1, y: 1 });
    cerca(q.x, 0); cerca(q.y, 1);
  });
  it('voltea antes de girar y traslada al final', () => {
    const pieza = { x: 100, y: 50, rot: 90, volteada: true };
    const p = puntoAPizarra({ x: 10, y: 0 }, pieza);   // volteo: (-10, 0); giro 90: (0, -10)
    cerca(p.x, 100); cerca(p.y, 40);
    const pol = contornoEnPizarra({ id: 'a', tipo: 'r', x: 0, y: 0, rot: 0 }, [{ x: -1, y: -1 }, { x: 1, y: 1 }]);
    expect(pol).toEqual([{ x: -1, y: -1 }, { x: 1, y: 1 }]);
  });
});

describe('cajas y polígonos', () => {
  const cuadrado = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  it('caja de unos puntos', () => {
    expect(cajaDe(cuadrado)).toEqual({ minX: 0, minY: 0, maxX: 10, maxY: 10 });
  });
  it('punto dentro de un polígono', () => {
    expect(dentroDePoligono({ x: 5, y: 5 }, cuadrado)).toBe(true);
    expect(dentroDePoligono({ x: 15, y: 5 }, cuadrado)).toBe(false);
    const tri = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }];
    expect(dentroDePoligono({ x: 8, y: 8 }, tri)).toBe(false);
    expect(dentroDePoligono({ x: 2, y: 2 }, tri)).toBe(true);
  });
  it('distancia a un segmento', () => {
    expect(distanciaASegmento({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(3);
    expect(distanciaASegmento({ x: 13, y: 4 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5);
    expect(distanciaASegmento({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(5);
  });
  it('centro de un grupo y caja de un grupo girado', () => {
    expect(centroDeGrupo([{ x: 0, y: 0 }, { x: 100, y: 40 }])).toEqual({ x: 50, y: 20 });
    const def = { contorno: () => [{ x: -40, y: -20 }, { x: 40, y: -20 }, { x: 40, y: 20 }, { x: -40, y: 20 }] } as unknown as DefinicionPieza;
    const p: Pieza = { id: 'a', tipo: 'r', x: 100, y: 100, rot: 90 };
    const c = cajaDeGrupo([p], { r: def })!;
    cerca(c.minX, 80); cerca(c.maxX, 120); cerca(c.minY, 60); cerca(c.maxY, 140);
    expect(cajaDeGrupo([], {})).toBeNull();
  });
  it('no deja que una caja salga del área', () => {
    const area = { width: 200, height: 100 };
    expect(limitarDesplazamiento({ minX: 10, minY: 10, maxX: 50, maxY: 30 }, -40, 200, area)).toEqual({ x: -10, y: 70 });
    // Más grande que el área: su centro no sale.
    expect(limitarDesplazamiento({ minX: 0, minY: 0, maxX: 400, maxY: 20 }, 500, 0, area)).toEqual({ x: 0, y: 0 });
  });
});
