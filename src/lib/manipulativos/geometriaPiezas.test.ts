import { describe, it, expect } from 'vitest';
import {
  verticesPoligonoRegular, ladosValidos, anguloInterior, verticesPatron, FORMAS_PATRON, punadoPatron, tamDe, caja,
  verticesTangram, tangramCuadrado, tangramSuelto, colocar, area, LADO_TANGRAM, LADO_GEO,
  CASILLAS_PENTOMINO, FORMAS_PENTOMINO, formaCanonica, conectadas, verticesPentomino, pentominosRepartidos,
  tamPentomino, CASILLA_PENTOMINO, oscurecer, formaPatron, piezaTangram,
} from './geometriaPiezas';
import type { Punto, PiezaNueva } from './tipos';

const lados = (v: Punto[]) => v.map((p, i) => Math.hypot(v[(i + 1) % v.length].x - p.x, v[(i + 1) % v.length].y - p.y));

function centrado(v: Punto[]) {
  const c = caja(v);
  expect(Math.abs(c.minX + c.maxX)).toBeLessThan(1e-6);
  expect(Math.abs(c.minY + c.maxY)).toBeLessThan(1e-6);
}

describe('polígonos regulares', () => {
  it('tienen todos los lados de 64, están centrados y el lado de abajo es horizontal', () => {
    for (let n = 3; n <= 12; n++) {
      const v = verticesPoligonoRegular(n);
      expect(v).toHaveLength(n);
      for (const l of lados(v)) expect(l).toBeCloseTo(LADO_GEO, 4);
      centrado(v);
      const maxY = Math.max(...v.map(p => p.y));
      expect(v.filter(p => Math.abs(p.y - maxY) < 1e-6)).toHaveLength(2);
    }
  });
  it('los lados se quedan entre 3 y 12', () => {
    expect(ladosValidos(2)).toBe(3);
    expect(ladosValidos(13)).toBe(12);
    expect(ladosValidos('x')).toBe(6);
    expect(ladosValidos(7.4)).toBe(7);
    expect(anguloInterior(6)).toBe(120);
  });
});

describe('bloques de patrón', () => {
  it('cada uno tiene lados de 64 y está centrado', () => {
    for (const f of FORMAS_PATRON) {
      const v = verticesPatron(f);
      centrado(v);
      const ls = lados(v);
      if (f === 'trapecio') expect(Math.max(...ls)).toBeCloseTo(128, 4);
      for (const l of ls) if (f !== 'trapecio' || l < 100) expect(l).toBeCloseTo(64, 4);
    }
  });
  it('encajan como los de madera: las áreas guardan la proporción del hexágono', () => {
    const tri = area(verticesPatron('triangulo'));
    expect(area(verticesPatron('hexagono')) / tri).toBeCloseTo(6, 6);
    expect(area(verticesPatron('trapecio')) / tri).toBeCloseTo(3, 6);
    expect(area(verticesPatron('rombo')) / tri).toBeCloseTo(2, 6);
    expect(area(verticesPatron('cuadrado'))).toBeCloseTo(64 * 64, 4);
    expect(area(verticesPatron('estrecho'))).toBeCloseTo(64 * 64 * Math.sin(Math.PI / 6), 4);
  });
  it('el puñado no se pisa', () => {
    sinSolapes(punadoPatron(), p => verticesPatron(formaPatron(p.datos?.forma)));
  });
  it('una forma desconocida vale hexágono', () => {
    expect(formaPatron('nada')).toBe('hexagono');
  });
});

function sinSolapes(ps: PiezaNueva[], contorno: (p: PiezaNueva) => Punto[]) {
  const cajas = ps.map(p => caja(colocar(contorno(p), p.dx, p.dy, p.rot ?? 0, p.volteada)));
  for (let i = 0; i < cajas.length; i++) {
    for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      const pisan = a.minX < b.maxX - 1e-6 && b.minX < a.maxX - 1e-6 && a.minY < b.maxY - 1e-6 && b.minY < a.maxY - 1e-6;
      expect(pisan, `piezas ${i} y ${j}`).toBe(false);
    }
  }
}

describe('tangram', () => {
  it('las siete piezas suman el área del cuadrado de 320', () => {
    const ps = tangramCuadrado();
    expect(ps).toHaveLength(7);
    const total = ps.reduce((s, p) => s + area(verticesTangram(piezaTangram(p.datos?.pieza))), 0);
    expect(total).toBeCloseTo(LADO_TANGRAM * LADO_TANGRAM, 2);
  });
  it('colocadas, sus vértices caen dentro del cuadrado y sus cuatro esquinas están ocupadas', () => {
    const todos = tangramCuadrado().flatMap(p => colocar(verticesTangram(piezaTangram(p.datos?.pieza)), p.dx, p.dy, p.rot ?? 0, p.volteada));
    const c = caja(todos);
    expect(c.minX).toBeCloseTo(-160, 4);
    expect(c.maxX).toBeCloseTo(160, 4);
    expect(c.minY).toBeCloseTo(-160, 4);
    expect(c.maxY).toBeCloseTo(160, 4);
    for (const [x, y] of [[-160, -160], [160, -160], [160, 160], [-160, 160]]) {
      expect(todos.some(p => Math.abs(p.x - x) < 1e-3 && Math.abs(p.y - y) < 1e-3)).toBe(true);
    }
  });
  it('colocadas no se pisan: cada punto de una rejilla fina cae en una sola pieza', () => {
    const polis = tangramCuadrado().map(p => colocar(verticesTangram(piezaTangram(p.datos?.pieza)), p.dx, p.dy, p.rot ?? 0, p.volteada));
    const dentro = (pt: Punto, v: Punto[]) => {
      let d = false;
      for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
        if ((v[i].y > pt.y) !== (v[j].y > pt.y) && pt.x < ((v[j].x - v[i].x) * (pt.y - v[i].y)) / (v[j].y - v[i].y) + v[i].x) d = !d;
      }
      return d;
    };
    for (let x = -157.3; x < 160; x += 9.1) {
      for (let y = -157.9; y < 160; y += 8.7) {
        expect(polis.filter(v => dentro({ x, y }, v)).length, `(${x}, ${y})`).toBe(1);
      }
    }
  });
  it('los lados son los del tangram: hipotenusas de 320, 226 y 160', () => {
    expect(Math.max(...lados(verticesTangram('grande')))).toBeCloseTo(320, 4);
    expect(Math.max(...lados(verticesTangram('mediano')))).toBeCloseTo(160 * Math.SQRT2, 4);
    expect(Math.max(...lados(verticesTangram('pequeno')))).toBeCloseTo(160, 4);
    for (const l of lados(verticesTangram('cuadrado'))) expect(l).toBeCloseTo(80 * Math.SQRT2, 4);
  });
  it('sueltas no se pisan', () => {
    const ps = tangramSuelto();
    expect(ps).toHaveLength(7);
    sinSolapes(ps, p => verticesTangram(piezaTangram(p.datos?.pieza)));
  });
});

describe('pentominós', () => {
  it('son doce, todos distintos y de cinco casillas unidas', () => {
    expect(FORMAS_PENTOMINO).toHaveLength(12);
    const formas = new Set<string>();
    for (const f of FORMAS_PENTOMINO) {
      const c = CASILLAS_PENTOMINO[f];
      expect(c).toHaveLength(5);
      expect(new Set(c.map(([x, y]) => `${x},${y}`)).size).toBe(5);
      expect(conectadas(c), f).toBe(true);
      formas.add(formaCanonica(c));
    }
    expect(formas.size).toBe(12);
  });
  it('su contorno encierra cinco casillas y cabe en su medida', () => {
    for (const f of FORMAS_PENTOMINO) {
      const v = verticesPentomino(f);
      expect(area(v), f).toBeCloseTo(5 * CASILLA_PENTOMINO ** 2, 6);
      expect(tamDe(v)).toEqual(tamPentomino(f));
      centrado(v);
    }
  });
  it('repartidos no se pisan', () => {
    sinSolapes(pentominosRepartidos(), p => verticesPentomino(p.datos?.forma as 'F'));
  });
  it('unas casillas sueltas no están unidas', () => {
    expect(conectadas([[0, 0], [2, 0]])).toBe(false);
  });
});

describe('ayudas', () => {
  it('oscurece un color', () => {
    expect(oscurecer('#ffffff', 0.5)).toBe('#808080');
    expect(oscurecer('nada')).toBe('nada');
  });
  it('voltear y girar como la capa', () => {
    expect(colocar([{ x: 1, y: 0 }], 0, 0, 90)).toEqual([{ x: 0, y: 1 }]);
    expect(colocar([{ x: 1, y: 0 }], 10, 0, 0, true)).toEqual([{ x: 9, y: 0 }]);
  });
});
