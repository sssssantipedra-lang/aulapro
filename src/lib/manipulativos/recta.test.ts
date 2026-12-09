import { describe, it, expect } from 'vitest';
import {
  normalizarConfig, marcas, posicion, kMasCercano, textoValor, textoSalto, escribir, ponerMarcador, moverMarcador,
  quitarMarcador, cambiarConfig, esEstadoRecta, numeroDeMarcas, ESTADO_INICIAL, MAX_MARCAS, MAX_MARCADORES,
  type ConfigRecta,
} from './recta';

const ent = (desde: number, hasta: number, paso = 1): ConfigRecta => normalizarConfig({ modo: 'entero', desde, hasta, paso });

describe('configuración de la recta', () => {
  it('pone hasta por encima de desde y un paso de la lista', () => {
    const c = normalizarConfig({ modo: 'entero', desde: 5, hasta: 2, paso: 3 });
    expect(c.hasta).toBe(6);
    expect(c.paso).toBe(1);
  });
  it('nunca pasa de las marcas que caben: sube el paso', () => {
    const c = normalizarConfig({ modo: 'entero', desde: 0, hasta: 1000, paso: 1 });
    expect(numeroDeMarcas(c)).toBeLessThanOrEqual(MAX_MARCAS);
    expect(c.paso).toBe(10);
  });
  it('en fracciones acorta la recta si hacen falta demasiadas marcas', () => {
    const c = normalizarConfig({ modo: 'fraccion', desde: 0, hasta: 100, den: 12 });
    expect(numeroDeMarcas(c)).toBeLessThanOrEqual(MAX_MARCAS);
    expect(c.paso).toBe(1);
  });
  it('en decimales también', () => {
    const c = normalizarConfig({ modo: 'decimal', desde: -1000, hasta: 1000, paso: 1 });
    expect(numeroDeMarcas(c)).toBeLessThanOrEqual(MAX_MARCAS);
  });
});

describe('marcas', () => {
  it('del 0 al 10, todas con su número', () => {
    const m = marcas(ent(0, 10));
    expect(m.map(x => x.k)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(m.every(x => x.etiqueta)).toBe(true);
    expect(m.filter(x => x.mayor).map(x => x.k)).toEqual([0, 5, 10]);
  });
  it('con muchas marcas, solo las largas llevan número', () => {
    const m = marcas(ent(0, 100));
    expect(m.filter(x => x.etiqueta).map(x => x.k)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  });
  it('los extremos siempre llevan marca aunque no sean múltiplos del paso', () => {
    const m = marcas(ent(-7, 13, 5));
    expect(m.map(x => x.k)).toEqual([-7, -5, 0, 5, 10, 13]);
    expect(m[0].etiqueta && m[m.length - 1].etiqueta).toBe(true);
  });
  it('en cuartos, los enteros son las marcas largas', () => {
    const c = normalizarConfig({ modo: 'fraccion', desde: 0, hasta: 2, den: 4 });
    const m = marcas(c);
    expect(m.length).toBe(9);
    expect(m.filter(x => x.mayor).map(x => x.k)).toEqual([0, 4, 8]);
  });
});

describe('posiciones y valores', () => {
  const c = ent(-10, 10);
  it('el 0 está en medio', () => { expect(posicion(c, 0)).toBe(0.5); });
  it('el punto más cercano se queda en la recta', () => {
    expect(kMasCercano(c, 0.5)).toBe(0);
    expect(kMasCercano(c, -1)).toBe(-10);
    expect(kMasCercano(c, 0.76)).toBe(5);
  });
  it('escribe negativos con el signo menos', () => { expect(textoValor(c, -3, 'es')).toBe('−3'); });
  it('decimales con coma en castellano y catalán y con punto en inglés', () => {
    const d = normalizarConfig({ modo: 'decimal', desde: 0, hasta: 3, paso: 1 });
    expect(textoValor(d, 25, 'es')).toBe('2,5');
    expect(textoValor(d, 25, 'ca')).toBe('2,5');
    expect(textoValor(d, 25, 'en')).toBe('2.5');
    expect(textoValor(d, 20, 'es')).toBe('2');
    expect(textoValor(d, -5, 'es')).toBe('−0,5');
  });
  it('fracciones sin reducir, y enteras como enteros', () => {
    const f = normalizarConfig({ modo: 'fraccion', desde: -1, hasta: 2, den: 4 });
    expect(textoValor(f, 6, 'es')).toBe('6/4');
    expect(textoValor(f, 8, 'es')).toBe('2');
    expect(escribir(f, -3, 'es')).toEqual({ signo: '−', num: '3', den: '4' });
  });
  it('los saltos llevan su signo', () => {
    expect(textoSalto(c, 2, 5, 'es')).toBe('+3');
    expect(textoSalto(c, 5, 3, 'es')).toBe('−2');
    expect(textoSalto(c, 4, 4, 'es')).toBe('0');
  });
});

describe('marcadores', () => {
  it('se ponen, se mueven dentro de la recta y se quitan', () => {
    let e = ponerMarcador(ESTADO_INICIAL, 3);
    e = ponerMarcador(e, 99);
    expect(e.marcadores.map(m => m.k)).toEqual([3, 20]);
    e = moverMarcador(e, e.marcadores[0].id, -4);
    expect(e.marcadores[0].k).toBe(0);
    e = quitarMarcador(e, e.marcadores[1].id);
    expect(e.marcadores.length).toBe(1);
    expect(esEstadoRecta(e)).toBe(true);
  });
  it('no pasan del máximo', () => {
    let e = ESTADO_INICIAL;
    for (let i = 0; i < 20; i++) e = ponerMarcador(e, i);
    expect(e.marcadores.length).toBe(MAX_MARCADORES);
  });
  it('cambiar de modo los quita; acortar la recta quita solo los de fuera', () => {
    let e = ponerMarcador(ponerMarcador(ESTADO_INICIAL, 3), 15);
    expect(cambiarConfig(e, { hasta: 10 }).marcadores.map(m => m.k)).toEqual([3]);
    e = cambiarConfig(e, { modo: 'decimal' });
    expect(e.marcadores).toEqual([]);
  });
});

describe('lo guardado', () => {
  it('acepta el estado de partida y rechaza lo roto', () => {
    expect(esEstadoRecta(ESTADO_INICIAL)).toBe(true);
    expect(esEstadoRecta(null)).toBe(false);
    expect(esEstadoRecta({ ...ESTADO_INICIAL, cfg: { ...ESTADO_INICIAL.cfg, paso: 3 } })).toBe(false);
    expect(esEstadoRecta({ ...ESTADO_INICIAL, marcadores: [{ id: 0, k: 500 }] })).toBe(false);
    expect(esEstadoRecta({ ...ESTADO_INICIAL, saltos: 'sí' })).toBe(false);
  });
});
