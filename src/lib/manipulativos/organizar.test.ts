import { describe, it, expect } from 'vitest';
import { alinearPiezas, piezasEnRecuadro, repartirPiezas } from './organizar';
import { estadoPiezas, reducirPiezas } from './piezas';
import type { DefinicionPieza, Pieza } from './tipos';

const caja: DefinicionPieza = {
  tipo: 'c', nombre: 'Caja', etiqueta: () => 'Caja',
  tam: () => ({ ancho: 40, alto: 20 }),
  contorno: () => [{ x: -20, y: -10 }, { x: 20, y: -10 }, { x: 20, y: 10 }, { x: -20, y: 10 }],
  Dibujo: () => null, encaje: 'bordes',
};
const defs = { c: caja };
const area = { width: 1000, height: 600 };
const P = (id: string, x: number, y: number, extra: Partial<Pieza> = {}): Pieza => ({ id, tipo: 'c', x, y, rot: 0, ...extra });
const pos = (ps: Pieza[]) => ps.map(p => [p.x, p.y]);

describe('alinear', () => {
  const ps = [P('a', 100, 100), P('b', 300, 200), P('c', 200, 400)];
  it('varias, con la caja de todas', () => {
    expect(pos(alinearPiezas(ps, ['a', 'b', 'c'], 'izquierda', defs, area))).toEqual([[100, 100], [100, 200], [100, 400]]);
    expect(pos(alinearPiezas(ps, ['a', 'b', 'c'], 'abajo', defs, area))).toEqual([[100, 400], [300, 400], [200, 400]]);
    expect(pos(alinearPiezas(ps, ['a', 'b'], 'centroH', defs, area))).toEqual([[200, 100], [200, 200], [200, 400]]);
  });
  it('una sola, con la pizarra', () => {
    expect(pos(alinearPiezas(ps, ['a'], 'centroH', defs, area))[0]).toEqual([500, 100]);
    expect(pos(alinearPiezas(ps, ['a'], 'abajo', defs, area))[0]).toEqual([100, 590]);
  });
  it('lo bloqueado no se mueve y sin cambios devuelve la misma lista', () => {
    const conB = [P('a', 100, 100), P('b', 300, 200, { bloqueada: true })];
    expect(pos(alinearPiezas(conB, ['a', 'b'], 'derecha', defs, area))).toEqual([[300, 100], [300, 200]]);
    const igual = [P('a', 100, 100), P('b', 100, 200)];
    expect(alinearPiezas(igual, ['a', 'b'], 'izquierda', defs, area)).toBe(igual);
  });
});

describe('repartir', () => {
  it('deja el mismo hueco entre tres piezas o más', () => {
    const ps = [P('a', 100, 0 + 50), P('b', 150, 50), P('c', 500, 50)];
    // Ocupado 120 de 440 (80 a 520): huecos de 160; b va de 280 a 320.
    expect(repartirPiezas(ps, ['a', 'b', 'c'], 'horizontal', defs).map(p => p.x)).toEqual([100, 300, 500]);
  });
  it('con dos no hace nada', () => {
    const ps = [P('a', 100, 50), P('b', 150, 50)];
    expect(repartirPiezas(ps, ['a', 'b'], 'vertical', defs)).toBe(ps);
  });
});

describe('recuadro', () => {
  it('elige lo que toca', () => {
    const ps = [P('a', 100, 100), P('b', 300, 100), P('c', 600, 500)];
    expect(piezasEnRecuadro(ps, { minX: 110, minY: 50, maxX: 290, maxY: 150 }, defs)).toEqual(['a', 'b']);
  });
});

describe('reductor: bloquear, al fondo y pegar', () => {
  it('lo bloqueado no se mueve, no gira ni se borra hasta desbloquearlo', () => {
    let e = estadoPiezas([P('a', 100, 100), P('b', 200, 100)]);
    e = reducirPiezas(e, { tipo: 'bloquear', ids: ['a'], bloqueada: true });
    expect(e.piezas[0].bloqueada).toBe(true);
    e = reducirPiezas(e, { tipo: 'mover', ids: ['a', 'b'], dx: 10, dy: 0, historial: true });
    expect(pos(e.piezas)).toEqual([[100, 100], [210, 100]]);
    expect(reducirPiezas(e, { tipo: 'borrar', ids: ['a'] })).toBe(e);
    expect(reducirPiezas(e, { tipo: 'girar', ids: ['a'], grados: 90 })).toBe(e);
    e = reducirPiezas(e, { tipo: 'bloquear', ids: ['a'], bloqueada: false });
    expect('bloqueada' in e.piezas[0]).toBe(false);
    e = reducirPiezas(e, { tipo: 'borrar', ids: ['a'] });
    expect(e.piezas.map(p => p.id)).toEqual(['b']);
  });
  it('al fondo las pone debajo de las demás', () => {
    const e = reducirPiezas(estadoPiezas([P('a', 0, 0), P('b', 0, 0), P('c', 0, 0)]), { tipo: 'alFondo', ids: ['c'] });
    expect(e.piezas.map(p => p.id)).toEqual(['c', 'a', 'b']);
  });
  it('pegar pone copias nuevas desplazadas, sin el bloqueo', () => {
    const e0 = estadoPiezas([P('p1', 100, 100)]);
    const e = reducirPiezas(e0, { tipo: 'pegar', piezas: [P('p1', 100, 100, { bloqueada: true })], dx: 24, dy: 24 });
    expect(e.piezas.map(p => [p.id, p.x, !!p.bloqueada])).toEqual([['p1', 100, false], ['p2', 124, false]]);
    expect(e.pasado).toHaveLength(1);
  });
});
