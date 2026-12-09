import { describe, it, expect } from 'vitest';
import {
  RECUENTO_INICIAL, esEstadoRecuento, contar, renombrar, anadirCategoria, quitarCategoria, vaciarRecuento,
  totalRecuento, marcasDeRecuento, marcasDelEje, MAX_CATEGORIAS,
} from './recuento';

describe('recuento', () => {
  it('cuenta sin bajar de cero', () => {
    let e = contar(RECUENTO_INICIAL, 'c1', 1);
    e = contar(e, 'c1', 1);
    e = contar(e, 'c2', -1);
    expect(e.categorias.map(c => c.n)).toEqual([2, 0, 0]);
    expect(totalRecuento(e)).toBe(2);
    expect(vaciarRecuento(e).categorias.every(c => c.n === 0)).toBe(true);
  });
  it('añade, quita y renombra', () => {
    let e = RECUENTO_INICIAL;
    for (let i = 0; i < 10; i++) e = anadirCategoria(e);
    expect(e.categorias).toHaveLength(MAX_CATEGORIAS);
    expect(new Set(e.categorias.map(c => c.id)).size).toBe(MAX_CATEGORIAS);
    e = renombrar(e, 'c2', 'Perro'.repeat(10));
    expect(e.categorias[1].nombre.length).toBe(20);
    for (const c of [...e.categorias]) e = quitarCategoria(e, c.id);
    expect(e.categorias).toHaveLength(1);
    expect(esEstadoRecuento(e)).toBe(true);
  });
  it('dibuja las marcas de cinco en cinco', () => {
    expect(marcasDeRecuento(0)).toEqual({ grupos: 0, sueltas: 0 });
    expect(marcasDeRecuento(4)).toEqual({ grupos: 0, sueltas: 4 });
    expect(marcasDeRecuento(5)).toEqual({ grupos: 1, sueltas: 0 });
    expect(marcasDeRecuento(13)).toEqual({ grupos: 2, sueltas: 3 });
  });
  it('elige un eje redondo con pocas marcas', () => {
    expect(marcasDelEje(0)).toEqual({ tope: 1, paso: 1, marcas: [0, 1] });
    expect(marcasDelEje(5).marcas).toEqual([0, 1, 2, 3, 4, 5]);
    expect(marcasDelEje(7)).toMatchObject({ tope: 8, paso: 2 });
    expect(marcasDelEje(23)).toMatchObject({ tope: 25, paso: 5 });
    expect(marcasDelEje(999).marcas.length).toBeLessThanOrEqual(7);
  });
  it('valida lo guardado', () => {
    expect(esEstadoRecuento(RECUENTO_INICIAL)).toBe(true);
    expect(esEstadoRecuento({ ...RECUENTO_INICIAL, orientacion: 'diagonal' })).toBe(false);
    expect(esEstadoRecuento({ ...RECUENTO_INICIAL, categorias: [] })).toBe(false);
    expect(esEstadoRecuento({ ...RECUENTO_INICIAL, categorias: [{ id: 'a', nombre: '', n: -1 }] })).toBe(false);
  });
});
