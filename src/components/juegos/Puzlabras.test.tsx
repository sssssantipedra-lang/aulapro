// @vitest-environment jsdom
/**
 * «Puzlabras» (1-12-2026): la portada, los ajustes con ESO «Próximamente», que todas las piezas de una mesa sean iguales
 * (el mismo trazado y el mismo tamaño), montar con toques de los dos equipos a la vez, que nada se juzgue hasta «¡Ya
 * está!», el fallo con su regla y lo fijo, el acierto, la lengua de partida por el área y la partida en valenciano.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { Puzlabras } from './Puzlabras';
import { I18nProvider } from '../../i18n';
import { palabrasPuzle } from '../../lib/juegos/bancos/puzle';
import { olvidarDificiles } from '../../lib/juegos/bancos';
import type { PalabraPuzle } from '../../lib/juegos/puzlePiezas';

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

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
/** Un toque corto en una pieza: bajar y subir el dedo sin moverlo. */
const tocarPieza = (el: Element, pointerId: number) => {
  fireEvent.pointerDown(el, { pointerId, button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerUp(el, { pointerId, button: 0, clientX: 10, clientY: 10 });
};
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
const panel = (nombre: string) => screen.getByRole('region', { name: nombre });

function hastaLaPartida(tramo: string, o: { area?: 'castellano' | 'valenciano'; lengua?: string } = {}) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  render(<I18nProvider><Puzlabras onClose={vi.fn()} area={o.area} /></I18nProvider>);
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  if (o.lengua) pulsar(within(screen.getByRole('radiogroup', { name: 'Lengua de las palabras' })).getByRole('radio', { name: o.lengua }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3400);
}

/** La palabra de un equipo, por su pista (el dibujo o la definición) y sus piezas. */
function palabraDe(nombre: string, lengua: 'es' | 'va', tramo: 'p12' | 'p34' | 'p56'): PalabraPuzle {
  const p = panel(nombre);
  const img = p.querySelector('.pzl-pista img')?.getAttribute('src') ?? '';
  const def = p.querySelector('.pzl-pista .pzl-def')?.textContent ?? '';
  const textos = [...p.querySelectorAll('.pzl-pieza .pzl-txt')].map(x => x.textContent!.toLowerCase());
  return palabrasPuzle(lengua, tramo).find(x => (img ? img.endsWith(`/${x.dibujo}.webp`) : x.definicion === def) && x.piezas.every(y => textos.includes(y.toLowerCase())))!;
}
const pieza = (nombre: string, texto: string) => [...panel(nombre).querySelectorAll<HTMLElement>('.pzl-mesa button.pzl-pieza')].find(x => x.querySelector('.pzl-txt')!.textContent!.toLowerCase() === texto.toLowerCase())!;
const tira = (nombre: string) => [...panel(nombre).querySelectorAll('.pzl-tira button.pzl-pieza .pzl-txt')].map(x => x.textContent!.toLowerCase());

describe('Puzlabras', () => {
  it('la portada y los ajustes: ESO, próximamente; la lengua de las palabras', () => {
    render(<I18nProvider><Puzlabras onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByRole('heading', { name: 'Puzlabras' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    const nivel = within(screen.getByRole('radiogroup', { name: 'Nivel' }));
    expect((nivel.getByRole('radio', { name: /1\.º y 2\.º de ESO/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole('radiogroup', { name: 'Lengua de las palabras' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Piezas que engañan' })).toBeTruthy();
  });

  it('todas las piezas de una mesa tienen el mismo trazado (salvo los bordes) y el mismo tamaño', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    for (const nombre of ['Equipo rojo', 'Equipo azul']) {
      const piezas = [...panel(nombre).querySelectorAll('.pzl-mesa button.pzl-pieza')];
      expect(piezas.length).toBeGreaterThan(2);
      // Sin «Bordes que ayudan» (de partida desde 3.º), el trazado es el mismo en todas
      const trazados = new Set(piezas.map(p => p.querySelector('path.pzl-carton')!.getAttribute('d')));
      expect(trazados.size).toBe(1);
      const estilos = new Set(piezas.map(p => `${(p as HTMLElement).style.width}|${(p as HTMLElement).style.height}|${p.className.replace(/ cursor| brilla/g, '')}`));
      expect(estilos.size).toBe(1);
    }
  });

  it('dos equipos montan a la vez; nada se juzga hasta «¡Ya está!»; el acierto va al marco', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const rojo = palabraDe('Equipo rojo', 'es', 'p34');
    const azul = palabraDe('Equipo azul', 'es', 'p34');
    expect(rojo.firma).toBe(azul.firma);
    expect(rojo.id).not.toBe(azul.id);
    // Los dos a la vez: el primer dedo de cada equipo
    act(() => { tocarPieza(pieza('Equipo rojo', rojo.piezas[0]), 1); tocarPieza(pieza('Equipo azul', azul.piezas[0]), 2); });
    expect(tira('Equipo rojo')).toEqual([rojo.piezas[0].toLowerCase()]);
    expect(tira('Equipo azul')).toEqual([azul.piezas[0].toLowerCase()]);
    for (const p of rojo.piezas.slice(1)) act(() => tocarPieza(pieza('Equipo rojo', p), 3));
    expect(panel('Equipo rojo').querySelector('.pzl-panel')!.getAttribute('data-fase')).toBe('montar');
    pulsar(within(panel('Equipo rojo')).getByRole('button', { name: '¡Ya está!' }));
    pasar(rojo.piezas.length * 300 + 100);
    expect(panel('Equipo rojo').querySelector('.pzl-panel')!.getAttribute('data-fase')).toBe('bien');
    expect(panel('Equipo rojo').querySelectorAll('.pzl-hueco.lleno').length).toBe(1);
  });

  it('un fallo dice la regla sin la solución y deja fijo lo de delante', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const rojo = palabraDe('Equipo rojo', 'es', 'p34');
    const gemela = rojo.gemelas.find(g => g.imita === 1 && !rojo.piezas.includes(g.texto) && [...panel('Equipo rojo').querySelectorAll('.pzl-mesa .pzl-txt')].some(x => x.textContent!.toLowerCase() === g.texto.toLowerCase()));
    // La primera buena y, en su sitio, una gemela de la segunda (o la última buena en el sitio de la segunda)
    act(() => tocarPieza(pieza('Equipo rojo', rojo.piezas[0]), 1));
    act(() => tocarPieza(pieza('Equipo rojo', gemela ? gemela.texto : rojo.piezas[rojo.piezas.length - 1]), 1));
    pulsar(within(panel('Equipo rojo')).getByRole('button', { name: '¡Ya está!' }));
    pasar(1000);
    const p = panel('Equipo rojo');
    expect(p.querySelector('.pzl-panel')!.getAttribute('data-fase')).toBe('fallo');
    expect(tira('Equipo rojo')).toEqual([rojo.piezas[0].toLowerCase()]);
    const regla = p.querySelector('.pzl-regla')!.textContent!;
    expect(regla.length).toBeGreaterThan(5);
    // Sin la solución: la palabra en piezas no sale la primera vez
    expect(regla).not.toContain(rojo.piezas.join('·').toUpperCase());
  });

  it('abierto desde Valenciano, la partida va en valenciano y la pantalla, en catalán', () => {
    hastaLaPartida('3.º y 4.º de Primaria', { area: 'valenciano' });
    expect(screen.getByRole('region', { name: 'Equip vermell' })).toBeTruthy();
    expect(within(panel('Equip vermell')).getByRole('button', { name: 'Ja està!' })).toBeTruthy();
    expect(palabraDe('Equip vermell', 'va', 'p34')).toBeTruthy();
    expect(document.querySelector('.cuerda.puzle')!.getAttribute('lang')).toBe('ca-ES-valencia');
  });
});
