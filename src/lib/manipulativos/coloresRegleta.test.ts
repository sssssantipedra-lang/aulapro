// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { COLORES_REGLETA } from './numeros';
import {
  CLAVE_COLORES_REGLETA, MUESTRAS_REGLETA, _reiniciarColoresRegleta, coloresDe, coloresRegleta, ponerColorDe,
  ponerColoresRegleta, sonLosDeSiempre, useColoresRegleta,
} from './coloresRegleta';

afterEach(() => { localStorage.clear(); _reiniciarColoresRegleta(); });

describe('colores de las regletas', () => {
  it('sin nada guardado, los de siempre', () => {
    expect(coloresRegleta()).toEqual(COLORES_REGLETA);
    expect(sonLosDeSiempre(coloresRegleta())).toBe(true);
  });

  it('lo guardado se limpia: lo que no es un color se queda con el de siempre', () => {
    const c = coloresDe({ 3: '#00ff00', 4: 'rojo', 5: 12, 11: '#000000', 7: '#abc' });
    expect(c[3]).toBe('#00FF00');
    expect(c[4]).toBe(COLORES_REGLETA[4]);
    expect(c[5]).toBe(COLORES_REGLETA[5]);
    expect(c[7]).toBe(COLORES_REGLETA[7]);
    expect(Object.keys(c)).toHaveLength(10);
    expect(coloresDe('basura')).toEqual(COLORES_REGLETA);
  });

  it('cambia el color de un número, lo guarda en el dispositivo y lo recupera', () => {
    ponerColorDe(3, '#1E3A8A');
    expect(JSON.parse(localStorage.getItem(CLAVE_COLORES_REGLETA)!)[3]).toBe('#1E3A8A');
    _reiniciarColoresRegleta();
    expect(coloresRegleta()[3]).toBe('#1E3A8A');
    expect(coloresRegleta()[2]).toBe(COLORES_REGLETA[2]);
  });

  it('volver a los de siempre no deja nada guardado', () => {
    ponerColorDe(3, '#1E3A8A');
    ponerColoresRegleta(COLORES_REGLETA);
    expect(localStorage.getItem(CLAVE_COLORES_REGLETA)).toBeNull();
  });

  it('avisa a las regletas pintadas', () => {
    const { result } = renderHook(() => useColoresRegleta());
    expect(result.current[9]).toBe(COLORES_REGLETA[9]);
    act(() => ponerColorDe(9, '#E86A5F'));
    expect(result.current[9]).toBe('#E86A5F');
  });

  it('las muestras son colores válidos, sin repetir, y traen los de siempre', () => {
    expect(new Set(MUESTRAS_REGLETA).size).toBe(MUESTRAS_REGLETA.length);
    for (const c of MUESTRAS_REGLETA) expect(c).toMatch(/^#[0-9A-F]{6}$/);
    for (const c of Object.values(COLORES_REGLETA)) expect(MUESTRAS_REGLETA).toContain(c);
  });
});
