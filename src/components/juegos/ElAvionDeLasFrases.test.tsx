// @vitest-environment jsdom
/**
 * «El avión de las frases» (1-12-2026; ESO desde el 2-12-2026): la portada, los ajustes con los cinco tramos, dos equipos
 * tocando sus globos a la vez, el fallo con su porqué, el teclado, «Toda la clase» y el final con las frases saltadas.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { ElAvionDeLasFrases } from './ElAvionDeLasFrases';
import { I18nProvider } from '../../i18n';
import { olvidarDificiles } from '../../lib/juegos/bancos';
import { FRASES_AVION } from '../../lib/juegos/bancos/ingles/avion-banco';
import { siguientes } from '../../lib/juegos/avion';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  localStorage.clear();
  olvidarDificiles();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 800, height: 480, right: 800, bottom: 480, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
function montar(props: Partial<Parameters<typeof ElAvionDeLasFrases>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><ElAvionDeLasFrases onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}
const panelDe = (i: 0 | 1) => document.querySelector<HTMLElement>(`.av-panel[data-equipo="${i}"]`)!;

/** El globo bueno (el que va a continuación) y uno malo del cielo de un equipo. */
function globos(i: 0 | 1) {
  const p = panelDe(i);
  const f = FRASES_AVION.find(x => x.id === p.dataset.frase)!;
  const colgadas = [...p.querySelectorAll('.av-pancarta .av-ficha:not(.falta)')].map(x => x.textContent!.replace(/^[●➜■⌖◷]/, ''));
  const sig = siguientes(f, colgadas);
  const todos = [...p.querySelectorAll<HTMLButtonElement>('.av-globo:not(:disabled)')];
  const palabra = (g: Element) => (g.getAttribute('aria-label') ?? '').replace('Globo: ', '').toLowerCase();
  return { buena: todos.find(g => sig.includes(palabra(g)) && !g.classList.contains('punto'))!, mala: todos.find(g => !sig.includes(palabra(g)) && !g.classList.contains('punto'))! };
}

function hastaLaPartida(tramo = '3.º y 4.º de Primaria', modo = 'Dos equipos') {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.42);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Recorrido' })).getByRole('radio', { name: '6 frases' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Quién juega' })).getByRole('radio', { name: modo }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3400);
  expect(document.querySelector('.cu-cuenta')).toBeNull();
  pasar(1000);
  return m;
}

const LARGA = 30_000;

describe('El avión de las frases', () => {
  it('portada; los ajustes proponen el tramo de la clase y ESO ya se puede elegir', () => {
    montar({ clase: { name: '5.º B', etapa: 'primaria', curso: 5 } });
    expect(screen.getByRole('dialog', { name: 'El avión de las frases' })).toBeTruthy();
    expect(screen.getByText('Santi Pedra - AulaPro')).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '5.º y 6.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    const eso = screen.getByRole('radio', { name: /1\.º y 2\.º de ESO/ }) as HTMLButtonElement;
    expect(eso.disabled).toBe(false);
    expect(eso.textContent).not.toMatch(/Próximamente/);
    const focos = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent);
    expect(focos.join('|')).toMatch(/Rutinas.*do \/ does.*El pasado.*did, was y were.*Comparar.*Mezcla/);
    expect(screen.getByRole('radiogroup', { name: 'Viento' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Colores de función' })).toBeTruthy();
  });

  it('dos equipos tocan sus globos a la vez: cada avión coge el suyo y lo cuelga de su pancarta', { timeout: LARGA }, () => {
    hastaLaPartida();
    const r = globos(0), a = globos(1);
    expect(r.buena && a.buena).toBeTruthy();
    const wr = r.buena.getAttribute('aria-label')!.replace('Globo: ', '');
    const wa = a.buena.getAttribute('aria-label')!.replace('Globo: ', '');
    // Dos dedos a la vez, uno en cada cielo
    fireEvent.pointerDown(r.buena, { pointerId: 1, button: 0 });
    fireEvent.pointerDown(a.buena, { pointerId: 2, button: 0 });
    pasar(2500);
    expect(panelDe(0).querySelector('.av-pancarta')!.textContent!.toLowerCase()).toContain(wr.toLowerCase());
    expect(panelDe(1).querySelector('.av-pancarta')!.textContent!.toLowerCase()).toContain(wa.toLowerCase());
  });

  it('un globo que no va: revienta, se gasta una gota y sale el porqué en su cielo', { timeout: LARGA }, () => {
    hastaLaPartida();
    const { mala } = globos(0);
    fireEvent.pointerDown(mala, { pointerId: 1, button: 0 });
    pasar(2500);
    const pq = panelDe(0).querySelector('.av-porque.fallo');
    expect(pq).toBeTruthy();
    expect(pq!.textContent!.length).toBeGreaterThan(10);
    expect(within(panelDe(0)).getByRole('img', { name: 'Combustible: 2 de 3' })).toBeTruthy();
    // El otro equipo, intacto
    expect(within(panelDe(1)).getByRole('img', { name: 'Combustible: 3 de 3' })).toBeTruthy();
  });

  it('con el teclado: D elige globo y W vuela a por él (el rojo); ← y ↑, el azul', { timeout: LARGA }, () => {
    hastaLaPartida();
    act(() => { fireEvent.keyDown(window, { key: 'd' }); });
    expect(panelDe(0).querySelector('.av-globo.cursor')).toBeTruthy();
    act(() => { fireEvent.keyDown(window, { key: 'w' }); });
    act(() => { fireEvent.keyDown(window, { key: 'ArrowLeft' }); });
    act(() => { fireEvent.keyDown(window, { key: 'ArrowUp' }); });
    pasar(3000);
    const cambio = (i: 0 | 1) => panelDe(i).querySelector('.av-pancarta .av-ficha') !== null || panelDe(i).querySelector('.av-porque') !== null
      || within(panelDe(i)).queryByRole('img', { name: /Combustible: [0-2] de/ }) !== null;
    expect(cambio(0)).toBe(true);
    expect(cambio(1)).toBe(true);
  });

  it('«Saltar una frase» es del docente, en la barra común; las saltadas no acaban el recorrido y salen al final', { timeout: 120_000 }, () => {
    hastaLaPartida('1.º y 2.º de Primaria');
    // Ya no está en el cielo de cada equipo
    expect(within(panelDe(0)).queryByRole('button', { name: /Saltar/ })).toBeNull();
    const saltar = (i: 0 | 1) => {
      const menu = screen.getByRole('button', { name: 'Saltar una frase (docente)' });
      pulsar(menu, 5);
      const eq = screen.getByRole('button', { name: `Saltar la frase de ${i === 0 ? 'Equipo rojo' : 'Equipo azul'}` }) as HTMLButtonElement;
      if (!eq.disabled) pulsar(eq, 5);
      else pulsar(menu, 5);
    };
    saltar(0);
    expect(panelDe(0).dataset.fase).toBe('planea');
    expect(panelDe(1).dataset.fase).toBe('vuela');
    pasar(3200);
    // Una frase saltada no cuenta en el recorrido
    expect(within(panelDe(0)).getByLabelText('Frase 1 de 6')).toBeTruthy();
    // Con el tope de intentos (tres veces el recorrido), la partida acaba
    for (let k = 0; k < 18; k++) {
      for (const i of [0, 1] as const) if (panelDe(i)?.dataset.fase === 'vuela') saltar(i);
      pasar(3000);
    }
    pasar(2000);
    expect(screen.getByText('¡Empate!')).toBeTruthy();
    expect(screen.getByText(/Frases saltadas \(revisar el banco\)/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Jugar otra vez' })).toBeTruthy();
    // Al acabar, una sola barra (la del final)
    expect(document.querySelectorAll('.cu-barra')).toHaveLength(1);
  });

  it('ESO: sus focos, sin colores de función y con el cielo de noche', { timeout: LARGA }, () => {
    montar({ clase: { name: '3.º ESO A', etapa: 'eso', curso: 3 } });
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: /3\.º y 4\.º de ESO/ }).getAttribute('aria-checked')).toBe('true');
    const focos = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent);
    expect(focos.join('|')).toMatch(/Presente perfecto.*La pasiva.*Condicionales.*Relativos.*Estilo indirecto.*Phrasal verbs.*used to y be used to.*Mezcla/);
    expect(within(screen.getByRole('radiogroup', { name: 'Colores de función' })).getByRole('radio', { name: 'No' }).getAttribute('aria-checked')).toBe('true');
    cleanup();
    hastaLaPartida('1.º y 2.º de ESO');
    expect(document.querySelector('.cuerda.avion.jg-eso')).toBeTruthy();
    expect(document.querySelector('.av-panel.eso')).toBeTruthy();
    expect(document.querySelector('.av-panel.con-colores')).toBeNull();
    expect(FRASES_AVION.find(f => f.id === panelDe(0).dataset.frase)!.tramos).toEqual(['e12']);
  });

  it('«Toda la clase»: un solo cielo grande, sin viento y contra el reloj', { timeout: LARGA }, () => {
    hastaLaPartida('5.º y 6.º de Primaria', 'Toda la clase');
    expect(document.querySelectorAll('.av-panel')).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Toda la clase' })).toBeTruthy();
    expect(document.querySelector('.av-reloj')!.textContent).toMatch(/^4:5\d$/);
  });
});
