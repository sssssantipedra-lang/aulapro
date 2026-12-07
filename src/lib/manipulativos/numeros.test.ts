import { describe, it, expect } from 'vitest';
import type { Pieza } from './tipos';
import {
  COLORES_REGLETA, COLOR_CARA, COLOR_FICHA, COLOR_MB, COLOR_SIGNO, SIGNOS, TAM_MB, agruparDiez, aPizarra, contraste,
  darLaVuelta, datosContador, datosFicha, datosRegleta, datosSigno, descomponer, escaleraRegletas, limitarValor,
  puedeAgrupar, siguienteSigno, sumarAFicha, textoSobre, textoValor, posicionesDescomponer,
} from './numeros';

const ids = () => { let n = 0; return () => `n${++n}`; };
const pz = (id: string, tipo: string, x = 0, y = 0, extra: Partial<Pieza> = {}): Pieza => ({ id, tipo, x, y, rot: 0, ...extra });

/** ¿Se pisan dos rectángulos sin girar del mismo tamaño centrados en a y b? */
const sePisan = (a: { x: number; y: number }, b: { x: number; y: number }, w: number, h: number) =>
  Math.abs(a.x - b.x) < w - 1e-6 && Math.abs(a.y - b.y) < h - 1e-6;

describe('contraste', () => {
  it('blanco y negro dan 21:1', () => {
    expect(contraste('#FFFFFF', '#000000')).toBeCloseTo(21, 1);
  });
  it('el texto de cada relleno llega a 4,5:1', () => {
    const rellenos = [
      ...Object.values(COLORES_REGLETA), ...Object.values(COLOR_FICHA), COLOR_SIGNO, ...Object.values(COLOR_CARA),
      ...Object.values(COLOR_MB),
    ];
    for (const r of rellenos) expect(contraste(textoSobre(r), r), r).toBeGreaterThanOrEqual(4.5);
  });
});

describe('fichas de números', () => {
  it('valida y limita el valor', () => {
    expect(datosFicha(undefined)).toEqual({ valor: 0, blanca: false });
    expect(datosFicha({ valor: 12345 })).toEqual({ valor: 9999, blanca: false });
    expect(datosFicha({ valor: -5000, blanca: true })).toEqual({ valor: -999, blanca: true });
    expect(datosFicha({ valor: 'x' })).toEqual({ valor: 0, blanca: false });
    expect(limitarValor(3.6)).toBe(4);
  });
  it('suma y resta, y la ficha en blanco empieza en 0', () => {
    const f = pz('a', 'num-ficha', 0, 0, { datos: { valor: 7, blanca: true } });
    const [r] = sumarAFicha(f, [f], -10);
    expect(datosFicha(r.datos)).toEqual({ valor: -10, blanca: false });
    const [s] = sumarAFicha(r, [r], 1);
    expect(datosFicha(s.datos).valor).toBe(-9);
  });
  it('escribe los negativos con el signo menos', () => {
    expect(textoValor(-12)).toBe('−12');
    expect(textoValor(3)).toBe('3');
  });
});

describe('signos', () => {
  it('acepta los nueve y el guion como menos', () => {
    for (const s of SIGNOS) expect(datosSigno({ signo: s }).signo).toBe(s);
    expect(datosSigno({ signo: '-' }).signo).toBe('−');
    expect(datosSigno({ signo: '%' }).signo).toBe('+');
  });
  it('da la vuelta a la lista', () => {
    expect(siguienteSigno(')')).toBe('+');
  });
});

describe('regletas', () => {
  it('van de 1 a 10 y el número va oculto de partida', () => {
    expect(datosRegleta({ n: 7 })).toEqual({ n: 7, numero: false });
    expect(datosRegleta({ n: 11 }).n).toBe(1);
    expect(datosRegleta({ n: 0 }).n).toBe(1);
  });
  it('la escalera pone las diez sin pisarse, alineadas a la izquierda', () => {
    const e = escaleraRegletas();
    expect(e).toHaveLength(10);
    const izquierdas = e.map(r => r.dx - (40 * (r.datos!.n as number)) / 2);
    expect(new Set(izquierdas.map(v => Math.round(v))).size).toBe(1);
    for (let k = 1; k < 10; k++) expect(e[k].dy - e[k - 1].dy).toBeGreaterThanOrEqual(40);
  });
});

describe('bloques multibase: descomponer', () => {
  it('una decena da diez unidades en fila, sin pisarse, en su sitio', () => {
    const d = pz('d', 'num-mb-decena', 300, 200);
    const otra = pz('u', 'num-mb-unidad', 0, 0);
    const r = descomponer(d, [otra, d], ids());
    expect(r).toHaveLength(11);
    expect(r[0]).toBe(otra);
    const nuevas = r.slice(1);
    expect(nuevas.every(q => q.tipo === 'num-mb-unidad')).toBe(true);
    expect(new Set(nuevas.map(q => q.id)).size).toBe(10);
    const cx = nuevas.reduce((s, q) => s + q.x, 0) / 10;
    expect(cx).toBeCloseTo(300);
    expect(nuevas.every(q => Math.abs(q.y - 200) < 1e-9)).toBe(true);
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {
      expect(sePisan(nuevas[i], nuevas[j], 24, 24)).toBe(false);
    }
  });
  it('respeta el giro: una decena vertical da una columna', () => {
    const d = pz('d', 'num-mb-decena', 0, 0, { rot: 90 });
    const r = descomponer(d, [d], ids());
    expect(r.every(q => Math.abs(q.x) < 1e-9 && q.rot === 90)).toBe(true);
  });
  it('centena da diez decenas y millar diez centenas, sin pisarse', () => {
    for (const [tipo, hijo] of [['num-mb-centena', 'num-mb-decena'], ['num-mb-millar', 'num-mb-centena']] as const) {
      const p = pz('p', tipo, 100, 100);
      const r = descomponer(p, [p], ids());
      expect(r).toHaveLength(10);
      expect(r.every(q => q.tipo === hijo)).toBe(true);
      const { ancho, alto } = TAM_MB[hijo === 'num-mb-decena' ? 'decena' : 'centena'];
      for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) expect(sePisan(r[i], r[j], ancho, alto)).toBe(false);
    }
  });
  it('la unidad no se descompone', () => {
    const u = pz('u', 'num-mb-unidad');
    expect(descomponer(u, [u], ids())).toEqual([u]);
    expect(posicionesDescomponer('unidad')).toEqual([]);
  });
});

describe('bloques multibase: agrupar diez', () => {
  const unidades = (n: number) => Array.from({ length: n }, (_, k) => pz(`u${k}`, 'num-mb-unidad', k * 30, 0));
  it('solo se puede con diez del mismo tipo y no con el millar', () => {
    expect(puedeAgrupar(unidades(9)[0], unidades(9))).toBe(false);
    expect(puedeAgrupar(unidades(10)[0], unidades(10))).toBe(true);
    const m = Array.from({ length: 10 }, (_, k) => pz(`m${k}`, 'num-mb-millar', k, 0));
    expect(puedeAgrupar(m[0], m)).toBe(false);
  });
  it('cambia la elegida y sus nueve más cercanas por una decena en su centro', () => {
    const lista = [...unidades(12), pz('d', 'num-mb-decena', 999, 999)];
    const elegida = lista[0];
    const r = agruparDiez(elegida, lista, ids());
    // Quedan u10, u11 (las más lejanas), la decena de antes y la nueva.
    expect(r.map(q => q.id)).toEqual(['u10', 'u11', 'd', 'n1']);
    const nueva = r[3];
    expect(nueva.tipo).toBe('num-mb-decena');
    expect(nueva.x).toBeCloseTo((0 + 9) * 30 / 2);
    expect(nueva.y).toBe(0);
  });
  it('descomponer y agrupar vuelve a lo mismo', () => {
    const c = pz('c', 'num-mb-centena', 50, 60);
    const partida = descomponer(c, [c], ids());
    const r = agruparDiez(partida[0], partida, ids());
    expect(r).toHaveLength(1);
    expect(r[0].tipo).toBe('num-mb-centena');
    expect(r[0].x).toBeCloseTo(50);
    expect(r[0].y).toBeCloseTo(60);
  });
});

describe('contadores', () => {
  it('dan la vuelta', () => {
    const c = pz('c', 'num-contador', 0, 0, { datos: { cara: 'amarilla' } });
    const [r] = darLaVuelta(c, [c]);
    expect(datosContador(r.datos).cara).toBe('roja');
    expect(datosContador({ cara: 'verde' })).toEqual({ cara: 'amarilla', signo: false });
  });
});

describe('aPizarra', () => {
  it('gira y voltea un desplazamiento', () => {
    const p = { x: 10, y: 20, rot: 90, volteada: true };
    const q = aPizarra(p, { x: 5, y: 0 });
    expect(q.x).toBeCloseTo(10);
    expect(q.y).toBeCloseTo(15);
  });
});
