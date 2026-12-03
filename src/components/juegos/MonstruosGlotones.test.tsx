// @vitest-environment jsdom
/**
 * «Monstruos glotones» (30-11-2026): la portada, los ajustes con el tramo de la clase (y sin el menú de -ed si no hay
 * voz), los dos equipos llenando su plato a la vez, servir, el banquete con su porqué, el teclado y «Toda la clase».
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { MonstruosGlotones } from './MonstruosGlotones';
import { I18nProvider } from '../../i18n';
import { LLEGADA, cosaPorId, distribucionDespensa as distribucion, nuevaPartidaMonstruos } from '../../lib/juegos/monstruos';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element) => { fireEvent.pointerDown(el, { pointerId: 1, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const tocar = (el: Element, dedo = 1) => { fireEvent.pointerDown(el, { pointerId: dedo, button: 0 }); fireEvent.pointerUp(el, { pointerId: dedo }); };
const SEMILLA = (0.4 * 2 ** 32) >>> 0;

function montar(props: Partial<Parameters<typeof MonstruosGlotones>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><MonstruosGlotones onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}
const panel = (nombre: string) => screen.getByRole('region', { name: nombre });
const avanzar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };

function hastaLaPartida(tramo: string, foco: RegExp, modo?: 'Toda la clase') {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.4);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getByRole('radio', { name: foco }));
  if (modo) pulsar(within(screen.getByRole('radiogroup', { name: 'Quién juega' })).getByRole('radio', { name: modo }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  for (let i = 0; i < 4; i++) act(() => { vi.advanceTimersByTime(810); });
  expect(document.querySelector('.cu-cuenta')).toBeNull();
  avanzar(LLEGADA + 100);
  return m;
}

describe('Monstruos glotones', () => {
  it('portada, salir con la X y con Escape; el tramo de la clase y sus menús, sin el de -ed si no hay voz', () => {
    const { onClose } = montar({ clase: { name: '2.º A', etapa: 'eso', curso: 2 } });
    expect(screen.getByRole('dialog', { name: 'Monstruos glotones' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '1.º y 2.º de ESO' }).getAttribute('aria-checked')).toBe('true');
    const focos = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent ?? '');
    expect(focos.some(f => f.includes('IN, ON o AT'))).toBe(true);
    expect(focos.some(f => f.includes('Cómo suena -ed'))).toBe(false);
    expect(focos.some(f => f.includes('Mezcla'))).toBe(true);
    pulsar(screen.getByRole('button', { name: 'Salir' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('los dos equipos llenan su plato a la vez, sirven y el monstruo se come lo bueno y escupe lo que no era', () => {
    hastaLaPartida('3.º y 4.º de Primaria', /^.*a \/ an$/);
    const p = nuevaPartidaMonstruos({ tramo: 'p34', foco: 'p34-aan', minutos: 4, paciencia: 'normal', semilla: SEMILLA, conVoz: false });
    const [mr, ma] = p.equipos.map(e => e.monstruo!);
    const rojo = panel('Equipo rojo'), azul = panel('Equipo azul');
    // El mismo antojo para los dos
    expect(rojo.querySelector('.mo-antojo')!.textContent).toMatch(/I only eat things that go with/);
    expect(rojo.querySelector('.mo-antojo')!.textContent).toBe(azul.querySelector('.mo-antojo')!.textContent);
    // Dos dedos a la vez: uno de cada equipo
    const buenaR = cosaPorId(mr.buenas[0])!.texto, buenaA = cosaPorId(ma.buenas[0])!.texto;
    fireEvent.pointerDown(within(rojo).getByRole('button', { name: buenaR }), { pointerId: 1 });
    fireEvent.pointerDown(within(azul).getByRole('button', { name: buenaA }), { pointerId: 2 });
    expect(within(rojo).getByRole('group', { name: 'Plato' }).textContent).toContain(buenaR);
    expect(within(azul).getByRole('group', { name: 'Plato' }).textContent).toContain(buenaA);
    // El rojo pone todo lo bueno; el azul, además, una intrusa
    for (const id of mr.buenas.slice(1)) tocar(within(rojo).getByRole('button', { name: cosaPorId(id)!.texto }));
    for (const id of ma.buenas.slice(1)) tocar(within(azul).getByRole('button', { name: cosaPorId(id)!.texto }), 2);
    const intrusa = cosaPorId(ma.despensa.find(id => !ma.buenas.includes(id))!)!;
    tocar(within(azul).getByRole('button', { name: intrusa.texto }), 2);
    // Sacar del plato y volver a meter
    pulsar(within(azul).getByRole('button', { name: `Sacar del plato: ${intrusa.texto}` }));
    tocar(within(azul).getByRole('button', { name: intrusa.texto }), 2);
    fireEvent.pointerDown(within(rojo).getByRole('button', { name: '¡A comer!' }), { pointerId: 1 });
    fireEvent.pointerDown(within(azul).getByRole('button', { name: '¡A comer!' }), { pointerId: 2 });
    avanzar(2400);
    expect(within(rojo).getByText('¡Plato perfecto!')).toBeTruthy();
    // El azul ve por qué la intrusa no iba
    expect(azul.textContent).toContain(`a ${intrusa.texto}`);
    expect(Number(within(rojo).getByLabelText(/puntos?$/).textContent)).toBeGreaterThan(Number(within(azul).getByLabelText(/puntos?$/).textContent));
  });

  it('con el teclado: el rojo mueve con W, A, S y D, mete con E y sirve con Q', () => {
    hastaLaPartida('3.º y 4.º de Primaria', /Plurales$/);
    const rojo = panel('Equipo rojo');
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 'e' });
    expect(within(rojo).getByRole('group', { name: 'Plato' }).querySelectorAll('.mo-en-plato').length).toBe(1);
    fireEvent.keyDown(window, { key: 'q' });
    avanzar(600);
    expect(rojo.querySelector('.mo-burbuja')).toBeTruthy();
    // Espacio pausa
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('dialog', { name: 'Pausa' })).toBeTruthy();
  });

  it('en pausa no se mete ni se sirve, tampoco con el teclado', () => {
    hastaLaPartida('3.º y 4.º de Primaria', /Plurales$/);
    const rojo = panel('Equipo rojo');
    const plato = () => within(rojo).getByRole('group', { name: 'Plato' }).querySelectorAll('.mo-en-plato').length;
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('dialog', { name: 'Pausa' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 'e' });
    expect(plato()).toBe(0);
    // Ni tocando una cosa de la despensa (con el teclado o el lector: Intro sobre el botón)
    const cosa = rojo.querySelector('.mo-despensa .mo-cosa') as HTMLElement;
    tocar(cosa);
    fireEvent.click(cosa, { detail: 0 });
    expect(plato()).toBe(0);
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.queryByRole('dialog', { name: 'Pausa' })).toBeNull();
    fireEvent.keyDown(window, { key: 'e' });
    expect(plato()).toBe(1);
  });

  it('«Toda la clase»: un solo panel grande', () => {
    hastaLaPartida('5.º y 6.º de Primaria', /Comparativos$/, 'Toda la clase');
    expect(screen.queryByRole('region', { name: 'Equipo azul' })).toBeNull();
    expect(screen.getByRole('region', { name: 'Toda la clase' })).toBeTruthy();
  });

  it('la despensa: las cosas caben sin desplazar y lo más grandes posible', () => {
    const d = distribucion(9, 900, 300, false);
    expect(d.cols).toBeGreaterThanOrEqual(5);
    expect(d.tw * Math.ceil(9 / d.cols)).toBeLessThanOrEqual(300 + 8 * 2);
    const w = distribucion(10, 400, 400, true);
    expect(w.tw).toBeGreaterThan(w.th);
  });
});
