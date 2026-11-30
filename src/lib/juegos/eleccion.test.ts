// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { CLAVE_PERSONAJES, ELECCION_DE_PARTIDA, elegirPersonaje, guardarEleccion, leerEleccion, normalizarEleccion } from './eleccion';
import { personajePorId } from './personajes';

afterEach(() => localStorage.clear());

describe('la elección de personajes', () => {
  it('de partida, un personaje distinto para cada equipo, que existen', () => {
    expect(leerEleccion()).toEqual(ELECCION_DE_PARTIDA);
    expect(ELECCION_DE_PARTIDA[0]).not.toBe(ELECCION_DE_PARTIDA[1]);
    for (const id of ELECCION_DE_PARTIDA) expect(personajePorId(id)).toBeTruthy();
  });

  it('se recuerda en el dispositivo', () => {
    guardarEleccion(['dragon', 'lobo']);
    expect(localStorage.getItem(CLAVE_PERSONAJES)).toBe('["dragon","lobo"]');
    expect(leerEleccion()).toEqual(['dragon', 'lobo']);
  });

  it('un equipo no puede coger el personaje del otro', () => {
    const e = ['dragon', 'lobo'] as const;
    expect(elegirPersonaje(e, 0, 'lobo')).toBe(e);
    expect(elegirPersonaje(e, 1, 'dragon')).toBe(e);
    expect(elegirPersonaje(e, 0, 'grifo')).toEqual(['grifo', 'lobo']);
    expect(elegirPersonaje(e, 1, 'grifo')).toEqual(['dragon', 'grifo']);
    // Ni uno que no existe (el pistolero no está)
    expect(elegirPersonaje(e, 0, 'pistolero')).toBe(e);
  });

  it('un id que ya no existe vuelve al de partida; si coinciden, cede uno y nunca se repiten', () => {
    expect(normalizarEleccion(['pistolero', 'lobo'])).toEqual(['zorro', 'lobo']);
    expect(normalizarEleccion(['dragon', 'ya-no-existe'])).toEqual(['dragon', 'criatura']);
    expect(normalizarEleccion(['lobo', 'lobo'])).toEqual(['lobo', 'criatura']);
    expect(normalizarEleccion(['criatura', 'criatura'])).toEqual(['criatura', 'zorro']);
    // El rojo guardado ya no existe y el azul lleva el de partida del rojo: el rojo toma otro
    expect(normalizarEleccion(['viejo', 'zorro'])).toEqual(['criatura', 'zorro']);
    expect(normalizarEleccion(null)).toEqual(ELECCION_DE_PARTIDA);
    expect(normalizarEleccion('dragon')).toEqual(ELECCION_DE_PARTIDA);
    localStorage.setItem(CLAVE_PERSONAJES, '{roto');
    expect(leerEleccion()).toEqual(ELECCION_DE_PARTIDA);
  });
});
