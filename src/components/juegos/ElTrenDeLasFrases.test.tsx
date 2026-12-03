// @vitest-environment jsdom
/**
 * «El tren de las frases» (2-12-2026): la portada y los ajustes, dos equipos enganchando a la vez con el dedo, el
 * puente (la frase buena llega a la estación; la de la trampa se parte con su globo), el teclado, «¿Pasa?» y una
 * partida entera hasta el «Repaso» con la forma buena.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { ElTrenDeLasFrases } from './ElTrenDeLasFrases';
import { I18nProvider } from '../../i18n';
import { olvidarDificiles } from '../../lib/juegos/bancos';
import type { PartidaTren } from '../../lib/juegos/tren';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  localStorage.clear();
  olvidarDificiles();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 500, right: 1000, bottom: 500, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
/** Un dedo que toca y se levanta en un vagón (el vagón atiende a su dedo con `useArrastre`). */
const tocarVagon = (el: Element, pointerId = 1) => {
  fireEvent.pointerDown(el, { pointerId, button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerUp(el, { pointerId, button: 0, clientX: 10, clientY: 10 });
  act(() => { vi.advanceTimersByTime(50); });
};
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };

/**
 * La partida, desde las props del panel en el árbol que React tiene pintado (solo para estas pruebas: el juego no la
 * enseña). Se busca desde la raíz actual: la fibra de un elemento puede ser la copia de antes.
 */
type Fibra = { memoizedProps?: { partida?: PartidaTren } | null; child: Fibra | null; sibling: Fibra | null; stateNode?: { current?: Fibra } };
function partida(): PartidaTren {
  const raiz = document.body.firstElementChild!;
  const clave = Object.keys(raiz).find(k => k.startsWith('__reactContainer$'))!;
  const actual = (raiz as unknown as Record<string, Fibra>)[clave].stateNode!.current!;
  const pila: Fibra[] = [actual];
  while (pila.length) {
    const f = pila.pop()!;
    if (f.memoizedProps?.partida) return f.memoizedProps.partida;
    if (f.sibling) pila.push(f.sibling);
    if (f.child) pila.push(f.child);
  }
  throw new Error('Sin partida');
}

function montar() {
  const onClose = vi.fn();
  const r = render(<I18nProvider><ElTrenDeLasFrases onClose={onClose} /></I18nProvider>);
  return { ...r, onClose };
}

function hastaConstruir(o: { tramo?: string; consigna?: RegExp } = {}) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: o.tramo ?? '1.º y 2.º de Primaria' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Rondas' })).getByRole('radio', { name: '3' }));
  if (o.consigna) pulsar(within(screen.getByRole('radiogroup', { name: 'Consigna' })).getByRole('radio', { name: o.consigna }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  // La cuenta atrás y el cartel de la ronda
  pasar(3400 + 2800);
  expect(partida().fase).toBe('construir');
  return m;
}

const botonDeMano = (i: 0 | 1, uid: number) => document.querySelector(`.tr-panel.e${i} .tr-mano li[data-uid="${uid}"] button`)!;

/** Los dos equipos enganchan a la vez, cada uno con su dedo: uno la frase buena y el otro con su primera trampa. */
function engancharALaVez(planes: [number[], number[]]) {
  const max = Math.max(planes[0].length, planes[1].length);
  for (let k = 0; k < max; k++) {
    // Los dos dedos bajan antes de que suba ninguno
    const els = planes.map((pl, i) => (pl[k] !== undefined ? botonDeMano(i as 0 | 1, pl[k]) : null));
    els.forEach((el, i) => { if (el) fireEvent.pointerDown(el, { pointerId: 20 + i, button: 0, clientX: 10, clientY: 10 }); });
    els.forEach((el, i) => { if (el) fireEvent.pointerUp(el, { pointerId: 20 + i, button: 0, clientX: 10, clientY: 10 }); });
    act(() => { vi.advanceTimersByTime(50); });
  }
}

const buena = (i: 0 | 1) => [...partida().equipos[i].mano.semilla];
function conTrampa(i: 0 | 1) {
  const m = partida().equipos[i].mano;
  const t = m.vagones.find(v => v.trampa)!;
  return m.semilla.map(u => (u === t.de ? t.uid : u));
}

describe('El tren de las frases', () => {
  it('la portada, los ajustes (con las consignas del tramo y su ejemplo) y el cartel de la consigna', () => {
    montar();
    expect(screen.getByRole('heading', { name: 'El tren de las frases' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    const consignas = within(screen.getByRole('radiogroup', { name: 'Consigna' })).getAllByRole('radio').map(r => r.textContent ?? '');
    expect(consignas.some(c => c.includes('Ayer'))).toBe(true);
    expect(consignas.some(c => c.includes('Mezcla'))).toBe(true);
    expect(screen.getByRole('radiogroup', { name: 'Tiempo para construir' })).toBeTruthy();
  });

  it('dos equipos enganchan a la vez; la frase buena cruza y la de la trampa se parte con su globo', () => {
    hastaConstruir();
    const planes: [number[], number[]] = [buena(0), conTrampa(1)];
    engancharALaVez(planes);
    expect(partida().equipos[0].tren).toEqual(planes[0]);
    expect(partida().equipos[1].tren).toEqual(planes[1]);
    // Cada equipo sale con su botón
    pulsar(within(document.querySelector('.tr-panel.e0') as HTMLElement).getByRole('button', { name: /¡Vámonos!/ }), 30);
    expect(partida().equipos[1].tope).toBe(true);
    pulsar(within(document.querySelector('.tr-panel.e1') as HTMLElement).getByRole('button', { name: /¡Vámonos!/ }), 31);
    expect(partida().fase).toBe('puente');
    pasar(6000);
    expect(partida().fase).toBe('estacion');
    const rojo = document.querySelector('.tr-panel.e0') as HTMLElement;
    const azul = document.querySelector('.tr-panel.e1') as HTMLElement;
    expect(rojo.querySelector('.tr-frase')!.textContent).toMatch(/\.$/);
    expect(partida().equipos[0].resultado!.entero).toBe(true);
    expect(azul.querySelector('.tr-globo')!.textContent).toMatch(/«/);
    // El docente puede darla por buena, desde el centro (en el tablero del equipo no hay botones del docente)
    expect(within(azul).queryByRole('button', { name: /Dar por buena/ })).toBeNull();
    const centro = document.querySelector('.tr-centro') as HTMLElement;
    pulsar(within(centro).getByRole('button', { name: /Dar por buena la frase de/ }));
    expect(partida().equipos[1].resultado!.porBuena).toBe(true);
  });

  it('el teclado: A y D eligen, S engancha, W sale; el otro equipo, con las flechas', () => {
    hastaConstruir();
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 's' });
    pasar(100);
    expect(partida().equipos[0].tren.length).toBe(1);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    pasar(100);
    expect(partida().equipos[1].tren.length).toBe(1);
    // S sobre un vagón del tren lo suelta
    const u = partida().equipos[0].tren[0];
    for (let k = 0; k < 12 && document.querySelector(`.tr-panel.e0 .tr-via [data-uid="${u}"] .sel`) === null; k++) fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 's' });
    pasar(100);
    expect(partida().equipos[0].tren.length).toBe(0);
    fireEvent.keyDown(window, { key: 'w' });
    pasar(100);
    expect(partida().equipos[0].estado).toBe('salido');
  });

  it('tocar un vagón del tren lo devuelve a la mano', () => {
    hastaConstruir();
    const u = buena(0)[0];
    tocarVagon(botonDeMano(0, u));
    expect(partida().equipos[0].tren).toEqual([u]);
    tocarVagon(document.querySelector(`.tr-panel.e0 .tr-via [data-uid="${u}"] button`)!);
    expect(partida().equipos[0].tren).toEqual([]);
  });

  it('una partida entera hasta el final, con el «Repaso» de los enganches que se soltaron', () => {
    hastaConstruir();
    for (let r = 0; r < 4 && partida().fase !== 'fin'; r++) {
      engancharALaVez([buena(0), conTrampa(1)]);
      fireEvent.keyDown(window, { key: 'w' });
      fireEvent.keyDown(window, { key: 'ArrowUp' });
      pasar(6000);
      expect(partida().fase).toBe('estacion');
      pasar(2600);
      fireEvent.keyDown(window, { key: 'Enter' });
      if (partida().fase !== 'fin') pasar(2800);
    }
    expect(partida().fase).toBe('fin');
    expect(partida().ganador).toEqual([0]);
    pasar(1600);
    expect(screen.getAllByText(/→/).length).toBeGreaterThan(0);
    expect(screen.getByText('Repaso')).toBeTruthy();
  });
});
