import { describe, it, expect } from 'vitest';
import { aplicarAjuste, encajar } from './encaje';
import { contornoDe, difAngulo } from './geometria';
import type { DefinicionPieza, Pieza, Punto } from './tipos';

/** Definiciones de juguete: regleta (40n × 40), barra de fracción (480/n × 44), triángulo y sector. */
const base = { nombre: 'x', etiqueta: () => 'x', Dibujo: () => null };
const rectangulo = (w: number, h: number): Punto[] => [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w / 2, y: h / 2 }, { x: -w / 2, y: h / 2 }];
const regleta = { ...base, tipo: 'regleta', encaje: 'bordes', tam: (p: Pieza) => ({ ancho: 40 * Number(p.datos?.n ?? 1), alto: 40 }), contorno: (p: Pieza) => rectangulo(40 * Number(p.datos?.n ?? 1), 40) } as unknown as DefinicionPieza;
const barra = { ...base, tipo: 'barra', encaje: 'bordes', tam: (p: Pieza) => ({ ancho: 480 / Number(p.datos?.d ?? 1), alto: 44 }), contorno: (p: Pieza) => rectangulo(480 / Number(p.datos?.d ?? 1), 44) } as unknown as DefinicionPieza;
// Triángulo rectángulo isósceles de cateto 64, con el centro en la mitad de la hipotenusa... da igual dónde: (0, 0) dentro.
const triangulo = { ...base, tipo: 'tri', encaje: 'vertices', tam: () => ({ ancho: 64, alto: 64 }), contorno: () => [{ x: -32, y: -32 }, { x: 32, y: -32 }, { x: -32, y: 32 }] } as unknown as DefinicionPieza;
function arco(desde: number, hasta: number, r = 120): Punto[] {
  const out: Punto[] = [{ x: 0, y: 0 }];
  for (let i = 0; i <= 8; i++) {
    const a = ((desde + ((hasta - desde) * i) / 8) * Math.PI) / 180;
    out.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
  }
  return out;
}
// Un cuarto de círculo, de −90° (arriba) a 0° (derecha), con el centro del círculo en (0, 0).
const sector = { ...base, tipo: 'sector', encaje: 'sector', tam: () => ({ ancho: 240, alto: 240 }), contorno: () => arco(-90, 0) } as unknown as DefinicionPieza;
const nada = { ...base, tipo: 'nada', encaje: 'ninguno', tam: () => ({ ancho: 40, alto: 40 }), contorno: () => rectangulo(40, 40) } as unknown as DefinicionPieza;
const defs = { regleta, barra, tri: triangulo, sector, nada };

const cerca = (a: number, b: number, eps = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(eps);
const R = (id: string, n: number, x: number, y: number, rot = 0): Pieza => ({ id, tipo: 'regleta', x, y, rot, datos: { n } });

describe('encajar por bordes', () => {
  it('dos regletas se ponen en tren', () => {
    // Regleta de 3 (120 de largo) en (100, 100): su lado derecho en x = 160. La de 2 casi pegada y algo bajada.
    const fija = R('a', 3, 100, 100);
    const movida = R('b', 2, 160 + 40 + 6, 105);
    const aj = encajar([movida], [fija], defs)!;
    expect(aj).not.toBeNull();
    const [m] = aplicarAjuste([movida], aj);
    cerca(m.x, 200); cerca(m.y, 100);
  });

  it('una regleta encima de otra, alineada por la izquierda', () => {
    const fija = R('a', 5, 200, 200);             // de x 100 a 300, y de 180 a 220
    const movida = R('b', 3, 100 + 60 + 7, 200 - 40 - 9); // casi encima y algo a la derecha
    const [m] = aplicarAjuste([movida], encajar([movida], [fija], defs)!);
    cerca(m.x, 160); cerca(m.y, 160);
  });

  it('una barra de 1/2 bajo la de 1', () => {
    const entero: Pieza = { id: 'a', tipo: 'barra', x: 300, y: 100, rot: 0, datos: { d: 1 } }; // x 60..540, y 78..122
    const medio: Pieza = { id: 'b', tipo: 'barra', x: 60 + 120 + 10, y: 122 + 22 + 8, rot: 0, datos: { d: 2 } };
    const [m] = aplicarAjuste([medio], encajar([medio], [entero], defs)!);
    cerca(m.x, 180); cerca(m.y, 144);
  });

  it('no encaja lejos, con giros que no casan ni con piezas sin imán', () => {
    expect(encajar([R('b', 2, 400, 400)], [R('a', 3, 100, 100)], defs)).toBeNull();
    expect(encajar([R('b', 2, 206, 100, 30)], [R('a', 3, 100, 100)], defs)).toBeNull();
    expect(encajar([{ id: 'n', tipo: 'nada', x: 182, y: 100, rot: 0 }], [R('a', 3, 100, 100)], defs)).toBeNull();
  });

  it('una regleta girada 90° se pone en tren con otra girada', () => {
    const fija = R('a', 3, 100, 100, 90);          // vertical: y de 40 a 160
    const movida = R('b', 1, 103, 160 + 20 + 5, 270);
    const [m] = aplicarAjuste([movida], encajar([movida], [fija], defs)!);
    cerca(m.x, 100); cerca(m.y, 180);
  });
});

describe('encajar por vértices', () => {
  it('dos triángulos comparten un lado', () => {
    // El fijo, con el ángulo recto arriba a la izquierda; el otro, girado 180° (ángulo recto abajo a la derecha),
    // casi en su sitio y girado 4° de más: al soltarlo comparten la hipotenusa.
    const fijo: Pieza = { id: 'a', tipo: 'tri', x: 100, y: 100, rot: 0 };
    const movido: Pieza = { id: 'b', tipo: 'tri', x: 105, y: 103, rot: 184 };
    const aj = encajar([movido], [fijo], defs)!;
    expect(aj.giro).toBeDefined();
    const [m] = aplicarAjuste([movido], aj);
    cerca(difAngulo(m.rot, 180), 0, 1e-6);
    const pf = contornoDe(fijo, triangulo), pm = contornoDe(m, triangulo);
    // La hipotenusa del fijo va de (132, 68) a (68, 132); la del movido tiene los mismos extremos.
    const tiene = (pol: Punto[], p: Punto) => pol.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 1e-6);
    expect(tiene(pm, pf[1])).toBe(true);
    expect(tiene(pm, pf[2])).toBe(true);
  });
});

describe('encajar sectores', () => {
  it('dos cuartos forman medio círculo', () => {
    const fijo: Pieza = { id: 'a', tipo: 'sector', x: 300, y: 300, rot: 0 };       // de −90° a 0°
    const movido: Pieza = { id: 'b', tipo: 'sector', x: 310, y: 292, rot: 85 };    // de −5° a 85°, algo corrido
    const aj = encajar([movido], [fijo], defs)!;
    const [m] = aplicarAjuste([movido], aj);
    cerca(m.x, 300); cerca(m.y, 300); cerca(m.rot, 90);
  });

  it('un sector lejos o sin borde cerca solo se centra si está a menos de 24', () => {
    expect(encajar([{ id: 'b', tipo: 'sector', x: 340, y: 300, rot: 0 }], [{ id: 'a', tipo: 'sector', x: 300, y: 300, rot: 0 }], defs)).toBeNull();
    const aj = encajar([{ id: 'b', tipo: 'sector', x: 310, y: 300, rot: 135 }], [{ id: 'a', tipo: 'sector', x: 300, y: 300, rot: 0 }], defs)!;
    expect(aj).toEqual({ dx: -10, dy: 0 });
  });
});
