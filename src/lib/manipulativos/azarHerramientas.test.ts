import { describe, it, expect } from 'vitest';
import {
  MONEDAS_INICIAL, esEstadoMonedas, lanzarMonedas, cambiarCantidadMonedas, reiniciarMonedas, frecuencias,
  RULETA_INICIAL, esEstadoRuleta, girarRuleta, geometriaRuleta, probabilidad, sectorBajoLaAguja, anadirSector,
  quitarSector, cambiarSector, sectoresIguales, vaciarCuentaRuleta, COLORES_RULETA, MAX_SECTORES, MIN_SECTORES,
} from './azarHerramientas';

const luz = (hex: string) => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe('monedas', () => {
  it('lanza y cuenta, repetible con la misma semilla', () => {
    let e = cambiarCantidadMonedas(MONEDAS_INICIAL, 10);
    const a = lanzarMonedas(e, 1234), b = lanzarMonedas(e, 1234);
    expect(a).toEqual(b);
    expect(a.ultima).toHaveLength(10);
    expect(a.caras + a.cruces).toBe(10);
    expect(a.tiradas).toBe(1);
    expect(esEstadoMonedas(a)).toBe(true);
    e = a;
    for (let i = 0; i < 99; i++) e = lanzarMonedas(e, 999);
    expect(e.caras + e.cruces).toBe(1000);
    const fr = frecuencias(e)!;
    expect(fr.cara + fr.cruz).toBeCloseTo(1);
    expect(fr.cara).toBeGreaterThan(0.4);
    expect(fr.cara).toBeLessThan(0.6);
  });
  it('la semilla inicial solo vale la primera vez', () => {
    const a = lanzarMonedas(MONEDAS_INICIAL, 5);
    expect(lanzarMonedas(a, 1)).toEqual(lanzarMonedas(a, 2));
  });
  it('empieza de nuevo sin perder la semilla ni la cantidad', () => {
    const a = lanzarMonedas(cambiarCantidadMonedas(MONEDAS_INICIAL, 3), 7);
    const r = reiniciarMonedas(a);
    expect(r).toMatchObject({ cantidad: 3, caras: 0, cruces: 0, tiradas: 0, semilla: a.semilla });
    expect(frecuencias(r)).toBeNull();
  });
  it('no pasa de 1 a 10 monedas y valida lo guardado', () => {
    expect(cambiarCantidadMonedas(MONEDAS_INICIAL, 50).cantidad).toBe(10);
    expect(cambiarCantidadMonedas(MONEDAS_INICIAL, 0).cantidad).toBe(1);
    expect(esEstadoMonedas({ ...MONEDAS_INICIAL, ultima: ['canto'] })).toBe(false);
    expect(esEstadoMonedas({ ...MONEDAS_INICIAL, cantidad: 11 })).toBe(false);
  });
});

describe('ruleta de colores', () => {
  it('los colores dejan leer su texto', () => {
    for (const c of COLORES_RULETA) expect(contraste(c.hex, c.texto)).toBeGreaterThanOrEqual(4.5);
  });
  it('reparte los grados según lo que ocupa cada sector', () => {
    const e = cambiarSector(RULETA_INICIAL, 's1', { peso: 2 });
    const g = geometriaRuleta(e.sectores);
    expect(g[0]).toEqual({ id: 's1', desde: 0, hasta: 144 });
    expect(g[g.length - 1].hasta).toBe(360);
    expect(probabilidad(e.sectores, 's1')).toEqual({ n: 2, d: 5 });
    expect(probabilidad(RULETA_INICIAL.sectores, 's2')).toEqual({ n: 1, d: 4 });
  });
  it('gira hacia delante y deja el sector elegido bajo la aguja', () => {
    let e = RULETA_INICIAL;
    for (let i = 0; i < 50; i++) {
      const n = girarRuleta(e, 42);
      expect(n.giro - e.giro).toBeGreaterThanOrEqual(5 * 360);
      expect(sectorBajoLaAguja(n.sectores, n.giro)).toBe(n.ultimo);
      e = n;
    }
    expect(Object.values(e.cuenta).reduce((a, b) => a + b, 0)).toBe(50);
    expect(esEstadoRuleta(e)).toBe(true);
  });
  it('respeta las probabilidades (más o menos)', () => {
    let e = cambiarSector(sectoresIguales({ ...RULETA_INICIAL, sectores: RULETA_INICIAL.sectores.slice(0, 2) }), 's1', { peso: 3 });
    for (let i = 0; i < 2000; i++) e = girarRuleta(e, 9);
    expect(e.cuenta.s1 / 2000).toBeGreaterThan(0.7);
    expect(e.cuenta.s1 / 2000).toBeLessThan(0.8);
  });
  it('añade y quita sectores dentro de los límites', () => {
    let e = RULETA_INICIAL;
    for (let i = 0; i < 20; i++) e = anadirSector(e);
    expect(e.sectores).toHaveLength(MAX_SECTORES);
    expect(new Set(e.sectores.map(s => s.color)).size).toBe(MAX_SECTORES);
    for (const s of [...e.sectores]) e = quitarSector(e, s.id);
    expect(e.sectores).toHaveLength(MIN_SECTORES);
  });
  it('quitar un sector borra su cuenta', () => {
    const g = girarRuleta(RULETA_INICIAL, 3);
    const q = quitarSector(g, g.ultimo!);
    expect(q.ultimo).toBeNull();
    expect(q.cuenta[g.ultimo!]).toBeUndefined();
    expect(vaciarCuentaRuleta(g).cuenta).toEqual({});
  });
  it('recorta lo que se cambia y valida lo guardado', () => {
    const e = cambiarSector(RULETA_INICIAL, 's1', { peso: 50, etiqueta: 'x'.repeat(40), color: 99 });
    expect(e.sectores[0]).toMatchObject({ peso: 6, color: COLORES_RULETA.length - 1 });
    expect(e.sectores[0].etiqueta.length).toBe(16);
    expect(esEstadoRuleta({ ...RULETA_INICIAL, sectores: RULETA_INICIAL.sectores.slice(0, 1) })).toBe(false);
    expect(esEstadoRuleta({ ...RULETA_INICIAL, cuenta: { s1: -1 } })).toBe(false);
  });
});
