// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { I18nProvider, translate, EN_DICT } from '../../../i18n';
import { CA } from '../../../i18n/ca';
import { DEFINICIONES_ALGEBRA, RECURSOS_ALGEBRA } from './algebra';
import { DEFINICIONES_DINERO, RECURSOS_DINERO } from './dinero';
import { DEFINICIONES_AZAR, RECURSOS_AZAR } from './azar';
import type { DefinicionPieza, ElementoRecurso, Pieza } from '../../../lib/manipulativos/tipos';
import { CATEGORIAS } from '../../../lib/manipulativos/tipos';
import { COLORES_ALGEBRA, COLOR_NEGATIVA } from '../../../lib/manipulativos/algebra';
import { existsSync } from 'node:fs';
import { METAL, COLORES_BILLETE, CENTIMOS_MONEDAS, EUROS_BILLETES, totalEnCentimos } from '../../../lib/manipulativos/dinero';
import { COLOR_MONEDA_AZAR, COLORES_DADO, COLOR_DOMINO } from '../../../lib/manipulativos/azar';

afterEach(() => { cleanup(); localStorage.clear(); });

const DEFS: readonly DefinicionPieza[] = [...DEFINICIONES_ALGEBRA, ...DEFINICIONES_DINERO, ...DEFINICIONES_AZAR];
const RECURSOS: readonly ElementoRecurso[] = [...RECURSOS_ALGEBRA, ...RECURSOS_DINERO, ...RECURSOS_AZAR];
const def = (tipo: string) => DEFS.find(d => d.tipo === tipo)!;
const tEs = (k: string, v?: Record<string, string | number>) => translate('es', k, v);

function piezas(): Pieza[] {
  const out: Pieza[] = [];
  let n = 0;
  for (const r of RECURSOS) {
    if (r.que.clase !== 'piezas') continue;
    for (const p of r.que.piezas) out.push({ id: `p${n++}`, tipo: p.tipo, x: 0, y: 0, rot: 0, datos: p.datos });
  }
  out.push({ id: 'v', tipo: 'alg-ficha', x: 0, y: 0, rot: 0, volteada: true, datos: { clase: 'x', signo: 1 } });
  out.push({ id: 'cz', tipo: 'azar-moneda', x: 0, y: 0, rot: 0, datos: { lado: 'cruz', semilla: 1, tiradas: 3 } });
  out.push({ id: 'd9', tipo: 'azar-dado', x: 0, y: 0, rot: 0, datos: { caras: 10, valor: 9, semilla: 1, tiradas: 1 } });
  return out;
}

function lum(hex: string): number {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contraste = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe('piezas de Álgebra, Dinero y Azar', () => {
  it('cada recurso es de su categoría, con id único y piezas definidas', () => {
    const ids = RECURSOS.map(r => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of RECURSOS) {
      expect(CATEGORIAS).toContain(r.categoria);
      expect(['algebra', 'dinero', 'azar']).toContain(r.categoria);
      expect(r.id.startsWith('p:')).toBe(true);
      if (r.que.clase === 'piezas') for (const p of r.que.piezas) expect(def(p.tipo), p.tipo).toBeDefined();
    }
  });

  it('pinta cada pieza en los tres idiomas, con su etiqueta', () => {
    for (const lang of ['es', 'en', 'ca'] as const) {
      const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v);
      for (const p of piezas()) {
        const d = def(p.tipo);
        const datos = d.datosValidos ? d.datosValidos(p.datos) : undefined;
        const pieza = { ...p, datos };
        const { Dibujo } = d;
        const { container, unmount } = render(
          <I18nProvider><svg><Dibujo pieza={pieza} t={t} lang={lang} seleccionada={false} /></svg></I18nProvider>,
        );
        expect(container.querySelector('svg')!.children.length).toBeGreaterThan(0);
        expect(d.etiqueta(pieza, t).trim()).not.toBe('');
        const tam = d.tam(pieza);
        expect(tam.ancho).toBeGreaterThan(0);
        expect(d.contorno(pieza).length).toBeGreaterThanOrEqual(3);
        unmount();
      }
    }
  });

  it('escribe lo que se ve dentro', () => {
    const t = tEs;
    const ver = (p: Pieza, lang: 'es' | 'en' | 'ca' = 'es') => {
      const { Dibujo } = def(p.tipo);
      const { container, unmount } = render(<svg><Dibujo pieza={p} t={t} lang={lang} seleccionada /></svg>);
      const s = container.textContent ?? '';
      unmount();
      return s;
    };
    expect(ver({ id: 'a', tipo: 'alg-ficha', x: 0, y: 0, rot: 0, datos: { clase: 'x2', signo: -1 } })).toBe('−x²');
    expect(ver({ id: 'a', tipo: 'azar-moneda', x: 0, y: 0, rot: 0, datos: { lado: 'cruz' } })).toBe('Cruz');
    expect(ver({ id: 'a', tipo: 'azar-dado', x: 0, y: 0, rot: 0, datos: { caras: 20, valor: 17 } })).toBe('17');
  });

  it('las monedas y los billetes llevan su imagen real, que está en public/', () => {
    const imagen = (p: Pieza) => {
      const { Dibujo } = def(p.tipo);
      const { container, unmount } = render(<svg><Dibujo pieza={p} t={tEs} lang="es" seleccionada={false} /></svg>);
      const href = container.querySelector('image')?.getAttribute('href') ?? '';
      unmount();
      return href;
    };
    for (const cent of CENTIMOS_MONEDAS) {
      const href = imagen({ id: 'a', tipo: 'din-moneda', x: 0, y: 0, rot: 0, datos: { cent } });
      expect(href).toMatch(new RegExp(`pizarra/dinero/moneda-${cent}\\.webp$`));
      expect(existsSync(`public/pizarra/dinero/moneda-${cent}.webp`)).toBe(true);
    }
    for (const euros of EUROS_BILLETES) {
      const href = imagen({ id: 'a', tipo: 'din-billete', x: 0, y: 0, rot: 0, datos: { euros } });
      expect(href).toMatch(new RegExp(`pizarra/dinero/billete-${euros}\\.webp$`));
      expect(existsSync(`public/pizarra/dinero/billete-${euros}.webp`)).toBe(true);
    }
  });

  it('el texto de cada relleno se lee (contraste de 4,5 o más)', () => {
    const pares: [string, string][] = [
      ...Object.values(COLORES_ALGEBRA).map(c => [c.texto, c.relleno] as [string, string]),
      [COLOR_NEGATIVA.texto, COLOR_NEGATIVA.relleno],
      ...Object.values(METAL).map(c => [c.texto, c.relleno] as [string, string]),
      ...Object.values(COLORES_BILLETE).map(c => [c.texto, c.fondo] as [string, string]),
      [COLOR_MONEDA_AZAR.texto, COLOR_MONEDA_AZAR.relleno],
      ...Object.values(COLORES_DADO).map(c => [c.texto, c.relleno] as [string, string]),
      [COLOR_DOMINO.texto, COLOR_DOMINO.relleno],
    ];
    for (const [a, b] of pares) expect(contraste(a, b), `${a} sobre ${b}`).toBeGreaterThanOrEqual(4.5);
  });

  it('el monedero trae dinero de todo tipo', () => {
    const r = RECURSOS.find(x => x.id === 'p:din-monedero')!;
    if (r.que.clase !== 'piezas') throw new Error('no es de piezas');
    const ps = r.que.piezas.map((p, i): Pieza => ({ id: `m${i}`, tipo: p.tipo, x: 0, y: 0, rot: 0, datos: p.datos }));
    expect(totalEnCentimos(ps)).toBe(4768);
  });

  it('las acciones son puras y la de pares nulos solo sale cuando hay par', () => {
    const ficha = def('alg-ficha');
    const pares = ficha.acciones!.find(a => a.id === 'alg-pares-nulos')!;
    const a: Pieza = { id: 'a', tipo: 'alg-ficha', x: 0, y: 0, rot: 0, datos: { clase: 'x', signo: 1 } };
    const b: Pieza = { id: 'b', tipo: 'alg-ficha', x: 45, y: 0, rot: 0, datos: { clase: 'x', signo: -1 } };
    expect(pares.visible!(a, [a])).toBe(false);
    expect(pares.visible!(a, [a, b])).toBe(true);
    const todas = [a, b];
    expect(pares.aplicar(a, todas, { nuevoId: () => 'n' })).toEqual([]);
    expect(todas).toHaveLength(2);
  });

  it('todos los textos están en inglés y en catalán', () => {
    const claves = new Set<string>();
    for (const d of DEFS) {
      claves.add(d.nombre);
      for (const a of d.acciones ?? []) claves.add(a.nombre);
    }
    for (const r of RECURSOS) { claves.add(r.nombre); claves.add(r.descripcion); }
    for (const p of piezas()) {
      const d = def(p.tipo);
      const pieza = { ...p, datos: d.datosValidos?.(p.datos) };
      const usadas: string[] = [];
      d.etiqueta(pieza, k => { usadas.push(k); return k; });
      usadas.forEach(k => claves.add(k));
    }
    ['Cara@@moneda', 'Cruz@@moneda'].forEach(k => claves.add(k));
    const faltan = [...claves].filter(k => !(k in EN_DICT) || !(k in CA));
    expect(faltan).toEqual([]);
    for (const k of claves) {
      expect(EN_DICT[k]).not.toMatch(/—/);
      expect(CA[k]).not.toMatch(/—/);
    }
  });
});
