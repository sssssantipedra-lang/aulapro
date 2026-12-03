// @vitest-environment jsdom
/**
 * «Efecto dominó» (1-12-2026): la portada y los ajustes, dos equipos colocando y empujando a la vez con el dedo, el
 * fallo con su pista y la ficha que vuelve a la bandeja, el teclado, una partida en valenciano (la pantalla entera) y
 * una partida entera hasta el recuento y el «Repaso».
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { EfectoDomino } from './EfectoDomino';
import { I18nProvider } from '../../i18n';
import { TODAS_LAS_CADENAS, cadenaEn } from '../../lib/juegos/bancos/ciencias/cadenas';
import type { CadenaJuego } from '../../lib/juegos/bancos/ciencias/cadenasTipos';
import { pareceCastellanoDomino } from '../../lib/juegos/bancos/ciencias/cadenasSinCastellano';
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
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 500, right: 1000, bottom: 500, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
/** Un dedo que toca y se levanta en una ficha (la ficha atiende a su dedo con `useArrastre`). */
const tocarFicha = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0, clientX: 10, clientY: 10 }); fireEvent.pointerUp(el, { pointerId, button: 0, clientX: 10, clientY: 10 }); };
const tocar = (el: Element, pointerId = 1) => fireEvent.pointerDown(el, { pointerId, button: 0 });
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
const LARGA = 40_000;

function montar(props: Partial<Parameters<typeof EfectoDomino>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><EfectoDomino onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}

function hastaLaPartida(o: { tramo?: string; cadenas?: string; valenciano?: boolean } = {}) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: o.tramo ?? '3.º y 4.º de Primaria' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Cadenas por partida' })).getByRole('radio', { name: o.cadenas ?? '3' }));
  if (o.valenciano) pulsar(within(screen.getByRole('radiogroup', { name: 'Lengua de las tarjetas' })).getByRole('radio', { name: /Valenciano/ }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3600);
  return m;
}

/** La cadena de un equipo, por su pregunta. */
function cadenaDe(region: HTMLElement): CadenaJuego {
  const p = region.querySelector('.do-pregunta-t')?.textContent ?? '';
  for (const c of TODAS_LAS_CADENAS) for (const l of ['es', 'va'] as const) { const j = cadenaEn(c, l); if (j.pregunta === p) return j; }
  throw new Error(`Sin cadena: ${p}`);
}
/** Las fichas que un equipo pone a la vez que el otro: cada uno toca su ficha y su hueco con su propio dedo. */
function colocarALaVez(regiones: HTMLElement[], orden: (c: CadenaJuego) => number[]) {
  const planes = regiones.map(r => ({ r, c: cadenaDe(r), o: orden(cadenaDe(r)) }));
  const max = Math.max(...planes.map(x => x.o.length));
  for (let k = 0; k < max; k++) {
    planes.forEach(({ r, c, o }, i) => {
      const f = o[k];
      if (f === undefined) return;
      const hueco = r.querySelector('.do-vacio');
      const ficha = within(r).queryByRole('button', { name: `Ficha: ${c.pasos[f].texto}` });
      if (!hueco || !ficha) return;
      tocarFicha(ficha, 10 + i);
    });
    planes.forEach(({ r }, i) => {
      const hueco = r.querySelector('.do-vacio');
      if (hueco && r.querySelector('[aria-pressed="true"]')) tocar(hueco, 10 + i);
    });
  }
}
const bien = (c: CadenaJuego) => c.pasos.map((_, k) => k).slice(c.ciclo ? 1 : 0);

describe('Efecto dominó', () => {
  it('portada; los ajustes proponen el tramo de la clase, con el tema, las cadenas (4 de partida), la lengua y «Mismo proceso»', () => {
    const { onClose } = montar({ clase: { name: '5.º A', etapa: 'primaria', curso: 5 } });
    expect(screen.getByRole('dialog', { name: 'Efecto dominó' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '5.º y 6.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    const temas = within(screen.getByRole('radiogroup', { name: 'Tema' })).getAllByRole('radio').map(r => r.textContent);
    expect(temas.join('|')).toMatch(/Naturaleza\|.*Historia y sociedad\|.*Mezcla/);
    expect(within(screen.getByRole('radiogroup', { name: 'Cadenas por partida' })).getByRole('radio', { name: '4' }).getAttribute('aria-checked')).toBe('true');
    expect(within(screen.getByRole('radiogroup', { name: 'Lengua de las tarjetas' })).getByRole('radio', { name: /Valenciano/ }).textContent).toContain('Llavor');
    expect(within(screen.getByRole('radiogroup', { name: 'Mismo proceso para los dos' })).getByRole('radio', { name: /No/ }).getAttribute('aria-checked')).toBe('true');
    // Los cinco tramos tienen banco: ninguno sale como «Próximamente en este tramo»
    expect(screen.queryByText('Próximamente en este tramo')).toBeNull();
    pulsar(screen.getByRole('button', { name: 'Salir' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  }, LARGA);

  it('dos equipos a la vez con el dedo: colocan, empujan, cae la cadena con sus frases y suma estrellas', () => {
    hastaLaPartida();
    const rojo = screen.getByRole('region', { name: 'Equipo rojo' });
    const azul = screen.getByRole('region', { name: 'Equipo azul' });
    // Las dos cadenas son de la misma familia y distintas
    const [cr, ca] = [cadenaDe(rojo), cadenaDe(azul)];
    expect(cr.familia).toBe(ca.familia);
    expect(cr.id).not.toBe(ca.id);
    const empujar = (r: HTMLElement) => within(r).getByRole('button', { name: /^Empujar la cadena/ });
    expect((empujar(rojo) as HTMLButtonElement).disabled).toBe(true);
    colocarALaVez([rojo, azul], bien);
    expect(rojo.querySelectorAll('.do-vacio')).toHaveLength(0);
    expect(azul.querySelectorAll('.do-vacio')).toHaveLength(0);
    expect((empujar(rojo) as HTMLButtonElement).disabled).toBe(false);
    // Los dos empujan a la vez, cada uno con su dedo
    tocar(empujar(rojo), 21);
    tocar(empujar(azul), 22);
    pasar(700);
    // Mientras cae, la frase que une las dos últimas fichas caídas
    expect(cr.uniones).toContain(rojo.querySelector('.do-franja.union')?.textContent);
    pasar(4000);
    expect(rojo.querySelector('.do-panel')?.className).toContain('hecha');
    expect(azul.querySelector('.do-panel')?.className).toContain('hecha');
    // Tiempo muerto: la cadena con todas sus frases
    expect(rojo.querySelector('.do-lectura')?.textContent).toContain(cr.uniones[cr.uniones.length - 1]);
    pasar(1600);
    const entre = screen.getByRole('dialog', { name: 'Fin de la cadena 1' });
    expect(entre.textContent).toContain('★★★');
    expect(entre.textContent).toContain(ca.pregunta);
  }, LARGA);

  it('con una ficha fuera de su sitio la cadena se para ahí: la pista, la ficha a la bandeja y, con el teclado, se arregla', () => {
    hastaLaPartida();
    const rojo = screen.getByRole('region', { name: 'Equipo rojo' });
    const c = cadenaDe(rojo);
    const n = c.pasos.length;
    const f = c.ciclo ? 1 : 0;
    // Los dos primeros movibles, cambiados
    colocarALaVez([rojo], () => [f + 1, f, ...Array.from({ length: n - f - 2 }, (_, k) => f + 2 + k)]);
    tocar(within(rojo).getByRole('button', { name: /^Empujar la cadena/ }), 3);
    pasar(Math.max(0, f) * 450 + 1000);
    // La mal puesta vuelve a la bandeja y la franja da la pista del hueco
    expect(within(rojo).getByRole('button', { name: `Ficha: ${c.pasos[f + 1].texto}` })).toBeTruthy();
    const franja = rojo.querySelector('.do-franja')?.textContent ?? '';
    expect(franja).toContain(f === 0 ? (c.inicio ?? 'Busca el principio') : c.pistas[f - 1]);
    pasar(1300);
    // Con el teclado: Q quita la última; después A elige ficha, S la coloca y W empuja
    const huecos = () => [...rojo.querySelectorAll('[data-hueco]')].map(li => li.querySelector('.do-texto')?.textContent ?? null);
    for (let k = 0; k < n; k++) act(() => { fireEvent.keyDown(window, { key: 'q' }); });
    expect(huecos().filter(Boolean)).toHaveLength(f);
    for (let k = f; k < n; k++) {
      // Elige con A y D la ficha que toca
      for (let v = 0; v < 12 && rojo.querySelector('[aria-pressed="true"]')?.getAttribute('aria-label') !== `Ficha: ${c.pasos[k].texto}`; v++) {
        act(() => { fireEvent.keyDown(window, { key: 'd' }); });
      }
      act(() => { fireEvent.keyDown(window, { key: 's' }); });
    }
    expect(huecos()).toEqual(c.pasos.map(p => p.texto));
    act(() => { fireEvent.keyDown(window, { key: 'w' }); });
    pasar(n * 450 + 1000);
    expect(rojo.querySelector('.do-panel')?.className).toContain('hecha');
  }, LARGA);

  it('con las tarjetas en valenciano, la partida entera va en valenciano y nada se cuela en castellano', () => {
    hastaLaPartida({ valenciano: true, tramo: '3.º y 4.º de ESO' });
    expect(document.querySelector('.domino')?.getAttribute('lang')).toBe('ca-ES-valencia');
    const rojo = screen.getByRole('region', { name: 'Equip vermell' });
    expect(screen.getByRole('region', { name: 'Equip blau' })).toBeTruthy();
    const c = cadenaDe(rojo);
    expect(c.lengua).toBe('va');
    expect(within(rojo).getByRole('button', { name: /^Empényer la cadena/ })).toBeTruthy();
    for (const el of document.querySelectorAll('.domino .jg-contenido')) {
      expect(el.getAttribute('lang')).toBe('ca-ES-valencia');
      expect(pareceCastellanoDomino(el.textContent!), el.textContent!).toEqual([]);
    }
    expect(JSON.parse(localStorage.getItem('aulapro_domino') ?? '{}').propias.lengua).toBe('va');
  }, LARGA);

  it('una partida entera: repaso entre cadenas, la Gran cadena, el recuento y el final con el «Repaso»', () => {
    hastaLaPartida({ cadenas: '3' });
    const rojo = () => screen.getByRole('region', { name: 'Equipo rojo' });
    for (let k = 0; k < 3; k++) {
      if (k > 0) {
        pasar(3600);
        if (k === 2) expect(document.querySelector('.do-pregunta .do-gran-insignia')).toBeTruthy();
      }
      // El rojo se equivoca en el primer hueco y empuja; después el docente termina la cadena
      const r = rojo();
      const c = cadenaDe(r);
      const f = c.ciclo ? 1 : 0;
      colocarALaVez([r], () => [f + 1, f, ...Array.from({ length: c.pasos.length - f - 2 }, (_, j) => f + 2 + j)]);
      tocar(within(r).getByRole('button', { name: /^Empujar la cadena/ }), 4);
      pasar(f * 450 + 1100);
      const terminar = screen.getByRole('button', { name: 'Terminar la cadena' });
      pulsar(terminar);
      pulsar(terminar);
      pasar(1000);
      pulsar(within(screen.getByRole('dialog', { name: `Fin de la cadena ${k + 1}` })).getAllByRole('button').pop()!);
    }
    // Empate a 0 o no: si hay desempate, se termina también
    for (let d = 0; d < 2 && !document.querySelector('.do-recuento'); d++) {
      pasar(2400);
      const terminar = screen.getByRole('button', { name: 'Terminar la cadena' });
      pulsar(terminar); pulsar(terminar);
      pasar(1000);
      pulsar([...document.querySelectorAll('.do-entre button')].pop()!);
    }
    expect(document.querySelector('.do-recuento')).toBeTruthy();
    pasar(6000);
    expect(screen.getByRole('button', { name: 'Jugar otra vez' })).toBeTruthy();
    const repaso = screen.getByRole('region', { name: 'Repaso' });
    expect(repaso.textContent).toContain('→');
  }, LARGA);
});
