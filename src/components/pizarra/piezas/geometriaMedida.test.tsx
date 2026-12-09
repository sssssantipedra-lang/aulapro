// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { I18nProvider, translate, EN_DICT } from '../../../i18n';
import { CA } from '../../../i18n/ca';
import { DEFINICIONES_GEOMETRIA, RECURSOS_GEOMETRIA } from './geometria';
import { DEFINICIONES_MEDIDA, RECURSOS_MEDIDA } from './medida';
import type { DefinicionPieza, Pieza, ElementoRecurso } from '../../../lib/manipulativos/tipos';
import { CATEGORIAS } from '../../../lib/manipulativos/tipos';

afterEach(() => { cleanup(); localStorage.clear(); });

const DEFS: readonly DefinicionPieza[] = [...DEFINICIONES_GEOMETRIA, ...DEFINICIONES_MEDIDA];
const RECURSOS: readonly ElementoRecurso[] = [...RECURSOS_GEOMETRIA, ...RECURSOS_MEDIDA];
const t = (k: string, v?: Record<string, string | number>) => translate('es', k, v);

/** Una pieza de cada recurso, más los casos límite de los datos. */
function piezas(): Pieza[] {
  const out: Pieza[] = [];
  let n = 0;
  for (const r of RECURSOS) {
    if (r.que.clase !== 'piezas') continue;
    for (const p of r.que.piezas) out.push({ id: `p${n++}`, tipo: p.tipo, x: 0, y: 0, rot: p.rot ?? 0, volteada: p.volteada, color: p.color, datos: p.datos });
  }
  out.push({ id: 'a1', tipo: 'med-angulo', x: 0, y: 0, rot: 0, datos: { grados: 90 } });
  out.push({ id: 'a2', tipo: 'med-angulo', x: 0, y: 0, rot: 0, datos: { grados: 300 } });
  out.push({ id: 'c1', tipo: 'med-cartabon', x: 0, y: 0, rot: 0, volteada: true });
  return out;
}

const def = (tipo: string) => DEFS.find(d => d.tipo === tipo)!;

describe('piezas de Geometría y de Medida', () => {
  it('cada recurso pone piezas de un tipo definido y su id es único', () => {
    const ids = RECURSOS.map(r => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of RECURSOS) {
      expect(CATEGORIAS).toContain(r.categoria);
      expect(r.que.clase).toBe('piezas');
      if (r.que.clase === 'piezas') for (const p of r.que.piezas) expect(def(p.tipo), p.tipo).toBeDefined();
    }
  });

  it('cada pieza se pinta en SVG y tiene etiqueta, medidas y contorno', () => {
    for (const p of piezas()) {
      const d = def(p.tipo);
      const datos = d.datosValidos ? d.datosValidos(p.datos) : undefined;
      const pieza = { ...p, datos };
      const { container, unmount } = render(
        <I18nProvider><svg><d.Dibujo pieza={pieza} t={t} lang="es" seleccionada={false} /></svg></I18nProvider>,
      );
      expect(container.querySelector('svg')!.children.length, p.tipo).toBeGreaterThan(0);
      expect(container.innerHTML).not.toContain('NaN');
      expect(d.etiqueta(pieza, t).trim()).not.toBe('');
      const tam = d.tam(pieza);
      expect(tam.ancho).toBeGreaterThan(0);
      expect(tam.alto).toBeGreaterThan(0);
      for (const v of d.contorno(pieza)) {
        expect(Math.abs(v.x)).toBeLessThanOrEqual(tam.ancho / 2 + 1e-6);
        expect(Math.abs(v.y)).toBeLessThanOrEqual(tam.alto / 2 + 1e-6);
      }
      unmount();
    }
  });

  it('el ángulo escribe lo que mide y su nombre', () => {
    const p: Pieza = { id: 'a', tipo: 'med-angulo', x: 0, y: 0, rot: 0, datos: { grados: 120 } };
    const { container } = render(<I18nProvider><svg><DibujoDe p={p} /></svg></I18nProvider>);
    expect(container.textContent).toContain('120°');
    expect(container.textContent).toContain('Obtuso');
  });

  it('las acciones cambian solo la pieza tocada y respetan los límites', () => {
    const ang: Pieza = { id: 'a', tipo: 'med-angulo', x: 0, y: 0, rot: 0, datos: { grados: 357 } };
    const otra: Pieza = { id: 'b', tipo: 'med-angulo', x: 0, y: 0, rot: 0, datos: { grados: 10 } };
    const abrir = def('med-angulo').acciones!.find(a => a.id === 'med-abrir-5')!;
    const res = abrir.aplicar(ang, [ang, otra], { nuevoId: () => 'n' });
    expect(res[0].datos?.grados).toBe(359);
    expect(res[1]).toBe(otra);
    expect(abrir.visible!(res[0], res)).toBe(false);

    const pol: Pieza = { id: 'p', tipo: 'geo-poligono', x: 0, y: 0, rot: 0, datos: { lados: 12 } };
    const mas = def('geo-poligono').acciones!.find(a => a.id === 'geo-lado-mas')!;
    const menos = def('geo-poligono').acciones!.find(a => a.id === 'geo-lado-menos')!;
    expect(mas.visible!(pol, [pol])).toBe(false);
    expect(menos.aplicar(pol, [pol], { nuevoId: () => 'n' })[0].datos?.lados).toBe(11);

    const regla: Pieza = { id: 'r', tipo: 'med-regla', x: 0, y: 0, rot: 0, datos: { cm: 20 } };
    const alargar = def('med-regla').acciones!.find(a => a.id === 'med-regla-mas')!;
    expect(alargar.aplicar(regla, [regla], { nuevoId: () => 'n' })[0].datos?.cm).toBe(30);
  });

  it('todos los textos de nombres, descripciones y acciones están en inglés y en catalán', () => {
    const claves = [
      ...DEFS.map(d => d.nombre),
      ...DEFS.flatMap(d => (d.acciones ?? []).map(a => a.nombre)),
      ...RECURSOS.flatMap(r => [r.nombre, r.descripcion]),
    ];
    for (const k of claves) {
      expect(k in EN_DICT, `${k} en inglés`).toBe(true);
      expect(k in CA, `${k} en catalán`).toBe(true);
    }
  });
});

function DibujoDe({ p }: { p: Pieza }) {
  const D = def(p.tipo).Dibujo;
  return <D pieza={p} t={t} lang="es" seleccionada />;
}
