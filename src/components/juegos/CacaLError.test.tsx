// @vitest-environment jsdom
/**
 * «Caça l'error» (1-12-2026): la portada, los ajustes (los cinco tramos, lo que se trabaja en valenciano), dos equipos
 * que deciden a la vez (un toque de cada uno al mismo tiempo), la respuesta tapada con «Llest!», la revelación con su
 * regla en valenciano, el teclado de los dos equipos, 1.º y 2.º con «Sí» y «No», y una partida entera hasta el
 * «Repàs».
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { CacaLError } from './CacaLError';
import { I18nProvider } from '../../i18n';
import { BANC_CACA } from '../../lib/juegos/bancos/valenciano/cacaBanc';
import { candidatsDe, textDe } from '../../lib/juegos/bancos/valenciano/caca';
import { olvidarDificiles } from '../../lib/juegos/bancos';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  localStorage.clear();
  olvidarDificiles();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.pointerUp(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
/** Una tecla de juego: actúa al tocarla (sin `click`, como con dos dedos a la vez). */
const tocar = (el: Element, pointerId = 1) => fireEvent.pointerDown(el, { pointerId, button: 0 });
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };

function hastaLaPartida(tramo = '3.º y 4.º de Primaria', rondes = '6 rondas') {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  render(<I18nProvider><CacaLError onClose={vi.fn()} /></I18nProvider>);
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Rondas' })).getByRole('radio', { name: rondes }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3600);
}

const panel = (i: 0 | 1) => document.querySelector<HTMLElement>(`.de-equipo.e${i} .ce-panel`)!;
const lotDe = (i: 0 | 1) => {
  const frase = panel(i).querySelector('.ce-frase')!.textContent;
  return BANC_CACA.find(l => textDe(l) === frase)!;
};
/** La respuesta buena de un equipo, con toques. */
function respon(i: 0 | 1, bona: boolean, n = 1) {
  const l = lotDe(i);
  const p = within(panel(i));
  const totBe = () => tocar(p.getByRole('button', { name: /Tot correcte/ }), i + 1);
  if ((l.error === null) === bona) totBe();
  else if (l.error !== null) {
    tocar(panel(i).querySelectorAll('.ce-tros')[candidatsDe(l).indexOf(l.error)], i + 1);
    tocar(p.getByRole('button', { name: l.bona! }), i + 1);
  } else {
    tocar(panel(i).querySelectorAll('.ce-tros')[0], i + 1);
    tocar(panel(i).querySelectorAll('.ce-fitxa')[0], i + 1);
  }
  tocar(p.getByRole('button', { name: n === 1 ? `Apostar ${n} bloc` : `Apostar ${n} blocs` }), i + 1);
}

describe('Caça l’error', () => {
  it('ofrece los cinco tramos y lo que se trabaja en valenciano', () => {
    render(<I18nProvider><CacaLError onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByRole('heading', { name: 'Caça l’error' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    const nivel = within(screen.getByRole('radiogroup', { name: 'Nivel' }));
    expect(nivel.getAllByRole('radio').every(r => !(r as HTMLButtonElement).disabled)).toBe(true);
    pulsar(nivel.getByRole('radio', { name: '3.º y 4.º de ESO' }));
    const focos = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' }));
    expect(focos.getByRole('radio', { name: /Registre/ })).toBeTruthy();
    expect(focos.queryByRole('radio', { name: /Gènere/ })).toBeNull();
  });

  it('dos equipos deciden a la vez, la respuesta se tapa y la revelación sale en valenciano a la vez', () => {
    hastaLaPartida();
    // La pantalla de la partida, en valenciano
    expect(screen.getByText('Ronda 1 de 6')).toBeTruthy();
    expect(within(panel(0)).getByRole('button', { name: /Tot correcte/ })).toBeTruthy();
    respon(0, true, 2);
    expect(within(panel(0)).getByText('Llest!')).toBeTruthy();
    // El otro equipo sigue decidiendo (y ve su frase, no la del rojo)
    expect(panel(1).querySelector('.ce-frase')).toBeTruthy();
    respon(1, false, 2);
    pasar(700);
    expect(within(panel(0)).getByText('Perfecte!')).toBeTruthy();
    expect(within(panel(1)).getByText('Errada')).toBeTruthy();
    expect(panel(1).querySelector('.ce-regla, .ce-genui-l')).toBeTruthy();
    expect(within(panel(0)).getByLabelText('12 blocs')).toBeTruthy();
    expect(within(panel(1)).getByLabelText('8 blocs')).toBeTruthy();
  });

  it('el teclado: A y D por los trozos, S elige, Q, W y E las fichas, 1, 2 y 3 apuestan; el azul, flechas, I, O, P y 8, 9, 0', () => {
    hastaLaPartida();
    // El rojo va hasta «Tot correcte» (el cuarto) y apuesta 1; el azul elige el primer trozo y su primera ficha y apuesta 1
    for (let k = 0; k < 3; k++) fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 's' });
    expect(within(panel(0)).getByRole('button', { name: /Tot correcte/ }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(window, { key: '1' });
    expect(within(panel(0)).getByText('Llest!')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'i' });
    expect(panel(1).querySelector('.ce-fitxa.sel')).toBeTruthy();
    fireEvent.keyDown(window, { key: '8' });
    // Los dos han fijado: la cortinilla, «Vegem-ho!»
    expect(within(panel(1)).getByText('Vegem-ho!')).toBeTruthy();
    pasar(700);
    expect(panel(0).querySelector('.ce-rev')).toBeTruthy();
    // Intro pasa de ronda (después de un momento)
    pasar(1600);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByText('Ronda 2 de 6')).toBeTruthy();
  });

  it('1.º y 2.º: el dibujo y la palabra, «Sí» o «No» y «Llest!»', () => {
    hastaLaPartida('1.º y 2.º de Primaria');
    const p = within(panel(0));
    expect(panel(0).querySelector('.ce-dibuix img')).toBeTruthy();
    const llest = p.getByRole('button', { name: 'Llest!' }) as HTMLButtonElement;
    expect(llest.disabled).toBe(true);
    tocar(p.getByRole('radio', { name: /Sí, es diu així/ }));
    expect(llest.disabled).toBe(false);
    tocar(llest);
    expect(p.getByText('Llest!')).toBeTruthy();
  });

  // Una partida entera: en la máquina de GitHub pasa de los 5 s de partida (3-12-2026), como las de los otros juegos
  it('una partida entera hasta el final, con el «Repàs» de lo fallado', { timeout: 30_000 }, () => {
    hastaLaPartida('5.º y 6.º de Primaria');
    for (let k = 0; k < 7 + 3; k++) {
      if (document.querySelector('.fp')) break;
      // El «Lot d'or» y el desempate empiezan con su cartel: mientras se ve, no se decide
      if (document.querySelector('.ce-cartell')) {
        expect((within(panel(0)).getByRole('button', { name: /Tot correcte/ }) as HTMLButtonElement).disabled).toBe(true);
        pasar(2500);
      }
      respon(0, true, 1);
      respon(1, k % 2 === 0, 1);
      pasar(700 + 7100);
    }
    pasar(2000);
    expect(document.querySelector('.fp')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Guanya/ })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Repàs' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Revenja amb les difícils/ })).toBeTruthy();
  });
});
