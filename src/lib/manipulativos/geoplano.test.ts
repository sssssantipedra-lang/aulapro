import { describe, it, expect } from 'vitest';
import {
  tocarClavija, terminar, elegirGoma, deshacerUltima, quitarTodas, ponerColor, conLado, perimetro, area,
  textoPerimetroExacto, llevaRaices, simplificarRaiz, numeroCorto, esEstadoGeoplano, ESTADO_INICIAL_GEOPLANO,
  type EstadoGeoplano,
} from './geoplano';

const n = 5;
const p = (f: number, c: number) => f * n + c;
const base: EstadoGeoplano = { ...ESTADO_INICIAL_GEOPLANO, n };
const tocar = (e: EstadoGeoplano, ...ps: number[]) => ps.reduce(tocarClavija, e);

describe('geoplano', () => {
  it('tocar clavijas tiende una goma y tocar la primera la cierra', () => {
    let e = tocar(base, p(0, 0), p(0, 2), p(2, 2));
    expect(e.tendiendo).toBe(true);
    expect(e.gomas[0].puntos.length).toBe(3);
    e = tocarClavija(e, p(0, 0));
    expect(e.gomas[0].cerrada).toBe(true);
    expect(e.tendiendo).toBe(false);
    expect(e.sel).toBe(0);
  });
  it('no repite clavijas ni cierra con menos de tres', () => {
    let e = tocar(base, p(0, 0), p(0, 2));
    e = tocarClavija(e, p(0, 0));
    expect(e.gomas[0].cerrada).toBe(false);
    expect(e.gomas[0].puntos.length).toBe(2);
  });
  it('una goma de un solo punto desaparece al terminar', () => {
    const e = terminar(tocar(base, p(1, 1)));
    expect(e.gomas.length).toBe(0);
  });
  it('varias gomas, elegir, deshacer y quitar todas', () => {
    let e = tocar(base, p(0, 0), p(0, 1), p(1, 1), p(0, 0));
    e = tocar(e, p(3, 3), p(4, 4));
    e = elegirGoma(e, 0);
    expect(e.tendiendo).toBe(false);
    expect(e.sel).toBe(0);
    expect(e.gomas.length).toBe(2);
    e = deshacerUltima(e);
    expect(e.gomas.length).toBe(1);
    expect(quitarTodas(e).gomas.length).toBe(0);
  });
  it('el color elegido se pone a la goma elegida', () => {
    let e = tocar(base, p(0, 0), p(0, 1), p(1, 1), p(0, 0));
    e = ponerColor(e, 3);
    expect(e.gomas[0].color).toBe(3);
    expect(e.color).toBe(3);
  });
  it('cambiar el tamaño quita las gomas', () => {
    const e = conLado(tocar(base, p(0, 0), p(0, 1)), 9);
    expect(e.n).toBe(9);
    expect(e.gomas.length).toBe(0);
  });
  it('perímetro y área de un cuadrado de 2', () => {
    const e = tocar(base, p(0, 0), p(0, 2), p(2, 2), p(2, 0), p(0, 0));
    const g = e.gomas[0];
    expect(perimetro(g, n).valor).toBe(8);
    expect(textoPerimetroExacto(perimetro(g, n))).toBe('8');
    expect(area(g, n)).toBe(4);
  });
  it('un triángulo rectángulo con la hipotenusa en raíz', () => {
    const e = tocar(base, p(0, 0), p(0, 2), p(2, 0), p(0, 0));
    const per = perimetro(e.gomas[0], n);
    expect(textoPerimetroExacto(per)).toBe('4 + 2√2');
    expect(llevaRaices(per)).toBe(true);
    expect(numeroCorto(per.valor, 'es')).toBe('6,83');
    expect(numeroCorto(per.valor, 'en')).toBe('6.83');
    expect(area(e.gomas[0], n)).toBe(2);
  });
  it('un rombo inclinado con área de medio en medio', () => {
    const e = tocar(base, p(0, 1), p(1, 2), p(2, 1), p(1, 0), p(0, 1));
    expect(area(e.gomas[0], n)).toBe(2);
    expect(textoPerimetroExacto(perimetro(e.gomas[0], n))).toBe('4√2');
    const t = tocar(base, p(0, 0), p(0, 1), p(1, 0), p(0, 0));
    expect(area(t.gomas[0], n)).toBe(0.5);
  });
  it('una goma abierta mide su longitud y no tiene área', () => {
    const e = terminar(tocar(base, p(0, 0), p(0, 3), p(4, 3)));
    expect(perimetro(e.gomas[0], n).valor).toBe(7);
    expect(area(e.gomas[0], n)).toBe(0);
  });
  it('simplifica raíces', () => {
    expect(simplificarRaiz(8)).toEqual({ a: 2, b: 2 });
    expect(simplificarRaiz(5)).toEqual({ a: 1, b: 5 });
    expect(simplificarRaiz(16)).toEqual({ a: 4, b: 1 });
  });
  it('valida lo guardado', () => {
    expect(esEstadoGeoplano(ESTADO_INICIAL_GEOPLANO)).toBe(true);
    expect(esEstadoGeoplano({ ...ESTADO_INICIAL_GEOPLANO, n: 12 })).toBe(false);
    expect(esEstadoGeoplano({ ...ESTADO_INICIAL_GEOPLANO, gomas: [{ puntos: [0, 1], cerrada: true, color: 0 }] })).toBe(false);
    expect(esEstadoGeoplano({ ...ESTADO_INICIAL_GEOPLANO, sel: 0 })).toBe(false);
  });
});
