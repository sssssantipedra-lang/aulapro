// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  CLAVE_PIEZAS, MAX_HISTORIAL, MAX_PIEZAS, ajustarAlArea, estadoPiezas, generadorIds, girarPiezas, guardarPiezas,
  leerPiezas, leerPiezasGuardadas, nuevoIdPieza, reducirPiezas, resumenPorTipo, type AccionPiezas, type EstadoPiezas,
} from './piezas';
import type { DefinicionPieza, Pieza } from './tipos';

const rect = {
  tipo: 'rect', nombre: 'Rectángulo', etiqueta: () => 'Rectángulo',
  tam: () => ({ ancho: 80, alto: 40 }),
  contorno: () => [{ x: -40, y: -20 }, { x: 40, y: -20 }, { x: 40, y: 20 }, { x: -40, y: 20 }],
  Dibujo: () => null, colores: ['#f00', '#0f0'], encaje: 'bordes',
  datosValidos: (d: Record<string, unknown> | undefined) => ({ n: typeof d?.n === 'number' && d.n >= 1 && d.n <= 10 ? d.n : 1 }),
} as unknown as DefinicionPieza;
const defs = { rect };

const P = (id: string, x = 0, y = 0, rot = 0): Pieza => ({ id, tipo: 'rect', x, y, rot });
const cerca = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-6);
const aplicar = (e: EstadoPiezas, ...as: AccionPiezas[]) => as.reduce(reducirPiezas, e);

beforeEach(() => localStorage.clear());

describe('identificadores', () => {
  it('sigue al mayor, sin reloj ni azar', () => {
    expect(nuevoIdPieza([])).toBe('p1');
    expect(nuevoIdPieza(['p1', 'p7', 'x'])).toBe('p8');
    expect(nuevoIdPieza([P('p3')])).toBe('p4');
    const g = generadorIds(['p2']);
    expect([g(), g()]).toEqual(['p3', 'p4']);
  });
});

describe('reducirPiezas', () => {
  it('añade alrededor del punto, con los ids pedidos, y se puede deshacer', () => {
    let e = estadoPiezas();
    e = reducirPiezas(e, { tipo: 'anadir', punto: { x: 100, y: 100 }, nuevas: [{ tipo: 'rect', dx: 0, dy: 0 }, { tipo: 'rect', dx: 50, dy: -10, rot: 400, datos: { n: 3 } }], ids: ['a', 'b'] });
    expect(e.piezas.map(p => [p.id, p.x, p.y, p.rot])).toEqual([['a', 100, 100, 0], ['b', 150, 90, 40]]);
    expect(e.piezas[1].datos).toEqual({ n: 3 });
    expect(e.pasado).toHaveLength(1);
    e = reducirPiezas(e, { tipo: 'deshacer' });
    expect(e.piezas).toEqual([]);
    e = reducirPiezas(e, { tipo: 'rehacer' });
    expect(e.piezas).toHaveLength(2);
  });

  it('al añadir mete el grupo en el área y no pasa de MAX_PIEZAS', () => {
    let e = reducirPiezas(estadoPiezas(), { tipo: 'anadir', punto: { x: 5, y: 5 }, nuevas: [{ tipo: 'rect', dx: 0, dy: 0 }], area: { width: 500, height: 300 }, defs });
    expect([e.piezas[0].x, e.piezas[0].y]).toEqual([40, 20]);
    e = estadoPiezas(Array.from({ length: MAX_PIEZAS - 1 }, (_, i) => P(`p${i + 1}`)));
    e = reducirPiezas(e, { tipo: 'anadir', punto: { x: 0, y: 0 }, nuevas: [{ tipo: 'rect', dx: 0, dy: 0 }, { tipo: 'rect', dx: 0, dy: 0 }] });
    expect(e.piezas).toHaveLength(MAX_PIEZAS);
    expect(e.piezas.at(-1)!.id).toBe(`p${MAX_PIEZAS}`);
  });

  it('el arrastre en vivo no apunta cada movimiento: solo la foto del principio al confirmar', () => {
    let e = estadoPiezas([P('a'), P('b', 100)]);
    e = aplicar(e, { tipo: 'empezar' }, { tipo: 'mover', ids: ['a'], dx: 5, dy: 0 }, { tipo: 'mover', ids: ['a'], dx: 5, dy: 3 });
    expect(e.pasado).toHaveLength(0);
    expect([e.piezas[0].x, e.piezas[0].y]).toEqual([10, 3]);
    expect(e.piezas[1].x).toBe(100);
    e = reducirPiezas(e, { tipo: 'confirmar' });
    expect(e.pasado).toHaveLength(1);
    expect(e.inicio).toBeNull();
    e = reducirPiezas(e, { tipo: 'deshacer' });
    expect([e.piezas[0].x, e.piezas[0].y]).toEqual([0, 0]);
  });

  it('un segundo «empezar» conserva la primera foto y confirmar sin cambios no apunta nada', () => {
    let e = estadoPiezas([P('a')]);
    const foto = aplicar(e, { tipo: 'empezar' });
    e = aplicar(foto, { tipo: 'mover', ids: ['a'], dx: 1, dy: 0 }, { tipo: 'empezar' });
    expect(e.inicio).toBe(foto.inicio);
    const quieto = aplicar(estadoPiezas([P('a')]), { tipo: 'empezar' }, { tipo: 'confirmar' });
    expect(quieto.pasado).toHaveLength(0);
  });

  it('las flechas del teclado mueven con historial', () => {
    const e = reducirPiezas(estadoPiezas([P('a')]), { tipo: 'mover', ids: ['a'], dx: 4, dy: 0, historial: true });
    expect(e.pasado).toHaveLength(1);
    expect(e.piezas[0].x).toBe(4);
  });

  it('gira una sola alrededor de sí misma y varias alrededor del centro del grupo', () => {
    let e = reducirPiezas(estadoPiezas([P('a', 10, 10)]), { tipo: 'girar', ids: ['a'], grados: -15 });
    expect(e.piezas[0]).toMatchObject({ x: 10, y: 10, rot: 345 });
    e = reducirPiezas(estadoPiezas([P('a', 0, 0), P('b', 100, 0)]), { tipo: 'girar', ids: ['a', 'b'], grados: 90 });
    cerca(e.piezas[0].x, 50); cerca(e.piezas[0].y, -50);
    cerca(e.piezas[1].x, 50); cerca(e.piezas[1].y, 50);
    expect(e.piezas.map(p => p.rot)).toEqual([90, 90]);
    e = reducirPiezas(e, { tipo: 'ponerGiro', ids: ['a'], rot: -90 });
    expect(e.piezas[0].rot).toBe(270);
  });

  it('transformar mueve y gira en vivo, sin historial', () => {
    const e = reducirPiezas(estadoPiezas([P('a', 0, 0)]), { tipo: 'transformar', ids: ['a'], dx: 10, dy: 0, grados: 30 });
    expect(e.piezas[0]).toMatchObject({ x: 10, y: 0, rot: 30 });
    expect(e.pasado).toHaveLength(0);
    expect(girarPiezas(e.piezas, ['a'], 0)).toBe(e.piezas);
  });

  it('voltea como un espejo de la pantalla', () => {
    let e = reducirPiezas(estadoPiezas([{ ...P('a', 0, 0, 30) }, P('b', 100, 0)]), { tipo: 'voltear', ids: ['a', 'b'] });
    expect(e.piezas[0]).toMatchObject({ x: 100, rot: 330, volteada: true });
    expect(e.piezas[1]).toMatchObject({ x: 0, volteada: true });
    e = reducirPiezas(e, { tipo: 'voltear', ids: ['a'] });
    expect(e.piezas[0].volteada).toBeUndefined();
    expect(e.piezas[0].rot).toBe(30);
  });

  it('duplica con ids nuevos, desplazadas y al frente', () => {
    const e = reducirPiezas(estadoPiezas([{ ...P('p1'), datos: { n: 2 } }, P('p2')]), { tipo: 'duplicar', ids: ['p1'] });
    expect(e.piezas.map(p => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(e.piezas[2]).toMatchObject({ x: 24, y: 24, datos: { n: 2 } });
    expect(e.piezas[2].datos).not.toBe(e.piezas[0].datos);
    const f = reducirPiezas(estadoPiezas([P('p1')]), { tipo: 'duplicar', ids: ['p1'], nuevosIds: ['z'], dx: 0, dy: 10 });
    expect(f.piezas[1]).toMatchObject({ id: 'z', x: 0, y: 10 });
  });

  it('color, datos, al frente y borrar', () => {
    let e = estadoPiezas([{ ...P('a'), datos: { n: 1, m: 'x' } }, P('b'), { ...P('c'), tipo: 'otro' }]);
    e = aplicar(e, { tipo: 'color', ids: ['a'], color: 1 }, { tipo: 'datos', ids: ['a'], datos: { n: 5 } }, { tipo: 'alFrente', ids: ['a'] });
    expect(e.piezas.map(p => p.id)).toEqual(['b', 'c', 'a']);
    expect(e.piezas[2]).toMatchObject({ color: 1, datos: { n: 5, m: 'x' } });
    expect(e.pasado).toHaveLength(3);
    // Lo que no cambia nada no se apunta.
    expect(reducirPiezas(e, { tipo: 'alFrente', ids: ['a'] })).toBe(e);
    expect(reducirPiezas(e, { tipo: 'borrar', ids: ['zz'] })).toBe(e);
    expect(reducirPiezas(e, { tipo: 'borrar', ids: ['a'] }).piezas.map(p => p.id)).toEqual(['b', 'c']);
    expect(reducirPiezas(e, { tipo: 'borrarTipo', tipoPieza: 'otro' }).piezas.map(p => p.id)).toEqual(['b', 'a']);
    expect(reducirPiezas(e, { tipo: 'borrarTodas' }).piezas).toEqual([]);
  });

  it('reemplazar y cargar quitan ids repetidos y se deshacen', () => {
    let e = estadoPiezas([P('a')]);
    e = reducirPiezas(e, { tipo: 'reemplazar', piezas: [P('x'), P('x'), P('y')] });
    expect(e.piezas.map(p => p.id)).toEqual(['x', 'y']);
    e = reducirPiezas(e, { tipo: 'cargar', piezas: [P('k')] });
    e = aplicar(e, { tipo: 'deshacer' }, { tipo: 'deshacer' });
    expect(e.piezas.map(p => p.id)).toEqual(['a']);
  });

  it('el historial no pasa de MAX_HISTORIAL y un cambio nuevo vacía lo que se podía rehacer', () => {
    let e = estadoPiezas([P('a')]);
    for (let i = 0; i < MAX_HISTORIAL + 10; i++) e = reducirPiezas(e, { tipo: 'mover', ids: ['a'], dx: 1, dy: 0, historial: true });
    expect(e.pasado).toHaveLength(MAX_HISTORIAL);
    e = reducirPiezas(e, { tipo: 'deshacer' });
    expect(e.futuro).toHaveLength(1);
    e = reducirPiezas(e, { tipo: 'girar', ids: ['a'], grados: 15 });
    expect(e.futuro).toHaveLength(0);
    expect(reducirPiezas(estadoPiezas(), { tipo: 'deshacer' }).piezas).toEqual([]);
  });
});

describe('leerPiezas', () => {
  it('no se fía de nada', () => {
    const raw = [
      { id: 'a', tipo: 'rect', x: 10, y: 20, rot: -30, volteada: true, color: 1, datos: { n: 4, raro: { x: 1 } } },
      { id: 'a', tipo: 'rect', x: 0, y: 0, rot: 0 },          // id repetido
      { id: 'b', tipo: 'nadie', x: 0, y: 0, rot: 0 },         // tipo que no existe
      { id: 'c', tipo: 'rect', x: NaN, y: 0, rot: 0 },        // número roto
      { id: 'd', tipo: 'rect', x: 1, y: 2, rot: 'x', color: 9, datos: { n: 99 } },
      { id: 'e', tipo: 'toString', x: 1, y: 2, rot: 0 },
      null, 'hola',
    ];
    const out = leerPiezas(raw, defs);
    expect(out).toEqual([
      { id: 'a', tipo: 'rect', x: 10, y: 20, rot: 330, volteada: true, color: 1, datos: { n: 4 } },
      { id: 'd', tipo: 'rect', x: 1, y: 2, rot: 0, datos: { n: 1 } },
    ]);
    expect(leerPiezas('nada', defs)).toEqual([]);
    expect(leerPiezas(Array.from({ length: MAX_PIEZAS + 5 }, (_, i) => P(`p${i}`)), defs)).toHaveLength(MAX_PIEZAS);
  });

  it('guarda y lee del dispositivo', () => {
    guardarPiezas([P('a', 1, 2)]);
    expect(leerPiezasGuardadas(defs)).toEqual([{ id: 'a', tipo: 'rect', x: 1, y: 2, rot: 0, datos: { n: 1 } }]);
    localStorage.setItem(CLAVE_PIEZAS, '{roto');
    expect(leerPiezasGuardadas(defs)).toEqual([]);
  });
});

describe('resumen y área', () => {
  it('cuenta por tipo', () => {
    expect(resumenPorTipo([P('a'), P('b'), { ...P('c'), tipo: 'otro' }])).toEqual({ rect: 2, otro: 1 });
  });
  it('devuelve dentro lo que ha quedado fuera', () => {
    const piezas = [P('a', 100, 100), P('b', 900, 100), P('c', 10, -50)];
    const out = ajustarAlArea(piezas, { width: 500, height: 300 }, defs);
    expect(out[0]).toBe(piezas[0]);
    expect([out[1].x, out[1].y]).toEqual([460, 100]);
    expect([out[2].x, out[2].y]).toEqual([40, 20]);
    expect(ajustarAlArea([piezas[0]], { width: 500, height: 300 })).toEqual([piezas[0]]);
    const dentro = [piezas[0]];
    expect(ajustarAlArea(dentro, { width: 500, height: 300 })).toBe(dentro);
  });
});
