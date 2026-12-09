// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { I18nProvider, EN_DICT, translate } from '../../../i18n';
import { CA } from '../../../i18n/ca';
import type { DefinicionPieza, ElementoRecurso, Pieza, PropsDibujo, ValorDato } from '../../../lib/manipulativos/tipos';
import { CATEGORIAS } from '../../../lib/manipulativos/tipos';
import { DEFINICIONES_NUMEROS, RECURSOS_NUMEROS } from './numeros';
import { DEFINICIONES_FRACCIONES, RECURSOS_FRACCIONES } from './fracciones';

afterEach(() => { cleanup(); localStorage.clear(); });

const DEFS: DefinicionPieza[] = [...DEFINICIONES_NUMEROS, ...DEFINICIONES_FRACCIONES];
const RECURSOS: ElementoRecurso[] = [...RECURSOS_NUMEROS, ...RECURSOS_FRACCIONES];
const def = (tipo: string) => DEFS.find(d => d.tipo === tipo)!;

const pieza = (tipo: string, datos?: Record<string, ValorDato>, rot = 0): Pieza => {
  const d = def(tipo);
  return { id: 'x', tipo, x: 0, y: 0, rot, datos: d.datosValidos ? d.datosValidos(datos) : undefined };
};

/** Las claves que se pasan a `t` con alguna pieza: la etiqueta usa un `t` que apunta lo que le piden. */
const tApuntando = (apuntadas: Set<string>): PropsDibujo['t'] => (clave, vars) => { apuntadas.add(clave); return translate('es', clave, vars); };

function pinta(p: Pieza, lang: 'es' | 'en' | 'ca' = 'es') {
  const { Dibujo } = def(p.tipo);
  return render(
    <I18nProvider>
      <svg><Dibujo pieza={p} t={(k, v) => translate(lang, k, v)} lang={lang} seleccionada={false} /></svg>
    </I18nProvider>,
  );
}

/** Variantes de cada tipo para pintar y nombrar. */
const VARIANTES: [string, Record<string, ValorDato>?][] = [
  ['num-ficha', { valor: 7 }], ['num-ficha', { valor: -999 }], ['num-ficha', { valor: 9999 }], ['num-ficha', { blanca: true }],
  ...['+', '−', '×', '÷', '=', '<', '>', '(', ')'].map(s => ['num-signo', { signo: s }] as [string, Record<string, ValorDato>]),
  ...Array.from({ length: 10 }, (_, k) => ['num-regleta', { n: k + 1, numero: k % 2 === 0 }] as [string, Record<string, ValorDato>]),
  ['num-mb-unidad'], ['num-mb-decena'], ['num-mb-centena'], ['num-mb-millar'],
  ['num-contador', { cara: 'roja', signo: true }], ['num-contador', { cara: 'amarilla' }],
  ...Array.from({ length: 12 }, (_, k) => ['fr-barra', { den: k + 1, modo: (['fraccion', 'decimal', 'porcentaje', 'nada'] as const)[k % 4] }] as [string, Record<string, ValorDato>]),
  ...Array.from({ length: 12 }, (_, k) => ['fr-sector', { den: k + 1, modo: (['fraccion', 'decimal', 'porcentaje', 'nada'] as const)[k % 4] }] as [string, Record<string, ValorDato>]),
];

describe('piezas de números y fracciones', () => {
  it('cada pieza se pinta sin romperse, en los tres idiomas', () => {
    for (const [tipo, datos] of VARIANTES) {
      for (const lang of ['es', 'en', 'ca'] as const) {
        const { container, unmount } = pinta(pieza(tipo, datos, 30), lang);
        expect(container.querySelector('svg')!.children.length, tipo).toBeGreaterThan(0);
        unmount();
      }
    }
  });

  it('las fichas y las barras escriben lo que valen', () => {
    expect(pinta(pieza('num-ficha', { valor: -12 })).container.textContent).toBe('−12');
    cleanup();
    expect(pinta(pieza('num-ficha', { blanca: true })).container.textContent).toBe('');
    cleanup();
    expect(pinta(pieza('fr-barra', { den: 4, modo: 'fraccion' })).container.textContent).toBe('14');
    cleanup();
    expect(pinta(pieza('fr-barra', { den: 4, modo: 'decimal' }), 'en').container.textContent).toBe('0.25');
    cleanup();
    expect(pinta(pieza('fr-sector', { den: 8, modo: 'porcentaje' }), 'ca').container.textContent).toBe('12,5 %');
    cleanup();
    expect(pinta(pieza('num-regleta', { n: 7, numero: false })).container.textContent).toBe('');
  });

  it('las etiquetas accesibles dicen la pieza concreta', () => {
    const t = (k: string, v?: Record<string, string | number>) => translate('es', k, v);
    expect(def('num-ficha').etiqueta(pieza('num-ficha', { valor: 5 }), t)).toBe('Ficha con el número 5');
    expect(def('num-regleta').etiqueta(pieza('num-regleta', { n: 7 }), t)).toBe('Regleta de 7');
    expect(def('fr-barra').etiqueta(pieza('fr-barra', { den: 4 }), t)).toBe('Barra de un cuarto');
    expect(def('fr-sector').etiqueta(pieza('fr-sector', { den: 1 }), t)).toBe('Círculo entero');
    expect(def('num-mb-decena').etiqueta(pieza('num-mb-decena'), t)).toBe('Decena');
    const te = (k: string, v?: Record<string, string | number>) => translate('en', k, v);
    expect(def('fr-barra').etiqueta(pieza('fr-barra', { den: 3 }), te)).toBe('Bar of one third');
    expect(def('num-signo').etiqueta(pieza('num-signo', { signo: '<' }), te)).toBe('Less-than sign');
  });

  it('todo texto (nombres, acciones, etiquetas y menú) está en inglés y en catalán', () => {
    const claves = new Set<string>();
    const t = tApuntando(claves);
    for (const d of DEFS) {
      claves.add(d.nombre);
      for (const a of d.acciones ?? []) claves.add(a.nombre);
    }
    for (const [tipo, datos] of VARIANTES) def(tipo).etiqueta(pieza(tipo, datos), t);
    for (const r of RECURSOS) { claves.add(r.nombre); claves.add(r.descripcion); }
    const faltan = [...claves].filter(k => !(k in EN_DICT) || !(k in CA));
    expect(faltan).toEqual([]);
  });

  it('los recursos tienen id único, categoría suya y piezas de tipos que existen', () => {
    const ids = RECURSOS.map(r => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of RECURSOS) {
      expect(CATEGORIAS).toContain(r.categoria);
      expect(['numeros', 'fracciones']).toContain(r.categoria);
      expect(r.id.startsWith('p:')).toBe(true);
      expect(r.que.clase).toBe('piezas');
      if (r.que.clase === 'piezas') {
        expect(r.que.piezas.length).toBeGreaterThan(0);
        for (const n of r.que.piezas) {
          const d = def(n.tipo);
          expect(d, n.tipo).toBeDefined();
          if (d.datosValidos) expect(d.datosValidos(n.datos)).toEqual({ ...d.datosValidos(n.datos), ...n.datos });
        }
      }
    }
  });

  it('los tipos llevan su prefijo y no se repiten', () => {
    const tipos = DEFS.map(d => d.tipo);
    expect(new Set(tipos).size).toBe(tipos.length);
    for (const t of tipos) expect(/^(num|fr)-/.test(t)).toBe(true);
  });

  it('las acciones son puras y devuelven piezas válidas', () => {
    let n = 0;
    const ctx = { nuevoId: () => `id${++n}` };
    for (const [tipo, datos] of VARIANTES) {
      const p = pieza(tipo, datos);
      const todas = Object.freeze([p]) as readonly Pieza[];
      for (const a of def(tipo).acciones ?? []) {
        if (a.visible && !a.visible(p, todas)) continue;
        const r = a.aplicar(p, todas, ctx);
        expect(Array.isArray(r)).toBe(true);
        for (const q of r) expect(DEFS.some(d => d.tipo === q.tipo)).toBe(true);
      }
    }
  });
});
