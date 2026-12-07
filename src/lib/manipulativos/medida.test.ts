import { describe, it, expect } from 'vitest';
import {
  marcasRegla, tamRegla, largoRegla, marcasTransportador, tamTransportador, centroTransportador, puntoTransportador,
  contornoTransportador, verticesEscuadra, verticesCartabon, huecoInterior, gradosValidos, cambiarGrados,
  claseDeAngulo, contornoAngulo, sectorSvg, puntoAngulo, marcasCateto, CM, LADO_ANGULO, datosAngulo, datosRegla,
} from './medida';
import { caja } from './geometriaPiezas';

describe('regla', () => {
  it('la de 30 cm mide 620 × 64 y tiene 301 marcas con 31 números', () => {
    expect(tamRegla(30)).toEqual({ ancho: 620, alto: 64 });
    const m = marcasRegla(30);
    expect(m).toHaveLength(301);
    expect(m.filter(x => x.numero !== undefined).map(x => x.numero)).toEqual(Array.from({ length: 31 }, (_, i) => i));
    expect(m[10].x - m[0].x).toBeCloseTo(CM, 6);
    expect(m[0].x).toBe(-300);
    expect(m[300].x).toBe(300);
  });
  it('solo admite 10, 20 o 30 cm', () => {
    expect(largoRegla(15)).toBe(20);
    expect(largoRegla(10)).toBe(10);
    expect(datosRegla({ cm: 'x' })).toEqual({ cm: 20 });
  });
});

describe('transportador', () => {
  it('tiene una marca por grado y doble escala cada 10°', () => {
    const m = marcasTransportador();
    expect(m).toHaveLength(181);
    const con = m.filter(x => x.fuera !== undefined);
    expect(con).toHaveLength(19);
    for (const x of con) expect(x.fuera! + x.dentro!).toBe(180);
  });
  it('el arco de radio 170 cabe en su medida', () => {
    const t = tamTransportador();
    const c = caja(contornoTransportador());
    expect(c.maxX - c.minX).toBeCloseTo(t.ancho, 6);
    expect(c.maxY - c.minY).toBeCloseTo(t.alto, 6);
    expect(Math.abs(c.minY + c.maxY)).toBeLessThan(1e-6);
    const arriba = puntoTransportador(90, 170);
    expect(arriba.y).toBeCloseTo(-t.alto / 2, 6);
    expect(centroTransportador().x).toBe(0);
  });
});

describe('escuadra y cartabón', () => {
  it('la escuadra tiene dos catetos iguales y el cartabón, uno el doble de corto que la hipotenusa', () => {
    const [r, a, b] = verticesEscuadra();
    expect(Math.hypot(a.x - r.x, a.y - r.y)).toBeCloseTo(Math.hypot(b.x - r.x, b.y - r.y), 6);
    const [r2, a2, b2] = verticesCartabon();
    const corto = Math.hypot(b2.x - r2.x, b2.y - r2.y), hip = Math.hypot(a2.x - b2.x, a2.y - b2.y);
    expect(hip / corto).toBeCloseTo(2, 6);
    expect(Math.hypot(a2.x - r2.x, a2.y - r2.y)).toBe(280);
  });
  it('el hueco de dentro queda a la distancia pedida de cada lado', () => {
    const v = verticesEscuadra();
    const h = huecoInterior(v, 30);
    // El lado de abajo (y = 120) y el de pie (x = −120) quedan a 30.
    expect(Math.max(...h.map(p => p.y))).toBeCloseTo(v[0].y - 30, 6);
    expect(Math.min(...h.map(p => p.x))).toBeCloseTo(v[0].x + 30, 6);
  });
  it('el cateto lleva los centímetros desde el ángulo recto', () => {
    const m = marcasCateto(240);
    expect(m.filter(x => x.numero !== undefined)).toHaveLength(13);
    expect(m[0].x).toBe(-120);
  });
});

describe('ángulo', () => {
  it('se queda entre 1 y 359', () => {
    expect(gradosValidos(0)).toBe(1);
    expect(gradosValidos(400)).toBe(359);
    expect(gradosValidos(-5)).toBe(1);
    expect(gradosValidos('a')).toBe(60);
    expect(cambiarGrados(357, 5)).toBe(359);
    expect(cambiarGrados(3, -5)).toBe(1);
    expect(cambiarGrados(90, 1)).toBe(91);
    expect(datosAngulo({ grados: 45.6 })).toEqual({ grados: 46 });
  });
  it('dice su clase', () => {
    expect(claseDeAngulo(30)).toBe('Agudo');
    expect(claseDeAngulo(90)).toBe('Recto');
    expect(claseDeAngulo(120)).toBe('Obtuso');
    expect(claseDeAngulo(180)).toBe('Llano');
    expect(claseDeAngulo(270)).toBe('Cóncavo');
  });
  it('abre hacia arriba, como en el cuaderno', () => {
    const p = puntoAngulo(90, 100);
    expect(p.x).toBeCloseTo(0, 6);
    expect(p.y).toBeCloseTo(-100, 6);
    expect(sectorSvg(270, 40)).toContain(' 0 1 0 ');
    expect(sectorSvg(45, 40)).toContain(' 0 0 0 ');
  });
  it('su contorno cabe en la pieza', () => {
    for (const g of [1, 45, 180, 300, 359]) {
      const c = caja(contornoAngulo(g));
      expect(c.maxX).toBeLessThanOrEqual(LADO_ANGULO / 2 + 1e-6);
      expect(c.minY).toBeGreaterThanOrEqual(-LADO_ANGULO / 2 - 1e-6);
    }
  });
});
