import { describe, it, expect } from 'vitest';
import {
  anadirCuenta, quitarCuenta, puedeLlevar, llevar, puedeDesagrupar, desagrupar, valor, conVarillas, esEstadoAbaco,
  ESTADO_INICIAL_ABACO,
} from './abaco';

describe('ábaco', () => {
  it('suma y quita cuentas sin bajar de 0 ni pasar de 10', () => {
    expect(anadirCuenta([0, 0, 0], 0)).toEqual([1, 0, 0]);
    expect(quitarCuenta([0, 0, 0], 0)).toEqual([0, 0, 0]);
    expect(anadirCuenta([10, 0, 0], 0)).toEqual([10, 0, 0]);
  });
  it('con diez, se lleva una a la varilla siguiente', () => {
    expect(puedeLlevar([9, 2, 0], 0)).toBe(false);
    expect(puedeLlevar([10, 2, 0], 0)).toBe(true);
    expect(llevar([10, 2, 0], 0)).toEqual([0, 3, 0]);
    expect(puedeLlevar([0, 0, 10], 2)).toBe(false);
  });
  it('cambia 1 por 10 si la varilla de la derecha está vacía', () => {
    expect(puedeDesagrupar([0, 3, 0], 1)).toBe(true);
    expect(desagrupar([0, 3, 0], 1)).toEqual([10, 2, 0]);
    expect(puedeDesagrupar([2, 3, 0], 1)).toBe(false);
    expect(puedeDesagrupar([0, 3, 0], 0)).toBe(false);
  });
  it('el número no cambia al llevar ni al desagrupar', () => {
    const c = [10, 4, 7];
    expect(valor(llevar(c, 0))).toBe(valor(c));
    expect(valor(desagrupar([0, 4, 7], 1))).toBe(valor([0, 4, 7]));
    expect(valor([3, 2, 1, 0])).toBe(123);
  });
  it('cambia el número de varillas entre 3 y 6', () => {
    expect(conVarillas([1, 2, 3, 4], 2)).toEqual([1, 2, 3]);
    expect(conVarillas([1, 2, 3], 5)).toEqual([1, 2, 3, 0, 0]);
    expect(conVarillas([1, 2, 3], 9).length).toBe(6);
  });
  it('valida lo guardado', () => {
    expect(esEstadoAbaco(ESTADO_INICIAL_ABACO)).toBe(true);
    expect(esEstadoAbaco({ cuentas: [1, 2], verNumero: true })).toBe(false);
    expect(esEstadoAbaco({ cuentas: [1, 2, 11], verNumero: true })).toBe(false);
  });
});
