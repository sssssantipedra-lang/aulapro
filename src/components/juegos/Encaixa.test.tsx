// @vitest-environment jsdom
/**
 * «Encaixa!» (1-12-2026): la portada, los ajustes (tramos, sin mezcla en 1.º y 2.º, los pronombres de 5.º, 6.º y ESO), dos
 * dedos que cogen dos piezas a la vez y las sueltan en sus talleres (una encaja y la otra rebota con su porqué en
 * valenciano), dos dedos sobre la misma pieza (se la queda el primero), la pantalla en valenciano durante la partida,
 * el teclado, una partida entera hasta el final con el «Repàs» y, desde la tanda 3, los pronombres de ESO (pantalla
 * sobria, la frase de partida, el porqué de un fallo y la pieza en el hueco de su sitio).
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { Encaixa } from './Encaixa';
import { I18nProvider } from '../../i18n';
import { BANC_ENCAIXA } from '../../lib/juegos/bancos/valenciano';
import { olvidarDificiles } from '../../lib/juegos/bancos';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

/** Lo que hay «debajo del dedo» al soltar: la prueba lo decide. */
let debajo: Element[] = [];

beforeEach(() => {
  localStorage.clear();
  olvidarDificiles();
  debajo = [];
  vi.stubGlobal('PointerEvent', PointerEventFalso);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 500, right: 1000, bottom: 500, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
  Object.defineProperty(document, 'elementsFromPoint', { value: () => debajo, configurable: true });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
function montar(props: Partial<Parameters<typeof Encaixa>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><Encaixa onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}

function hastaLaPartida(tramo = '3.º y 4.º de Primaria', foco = 'Articles') {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getByRole('radio', { name: foco }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Meta' })).getByRole('radio', { name: '6 cajas' }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3600);
  return m;
}

const encarrecsDe = (equip: 0 | 1) => [...document.querySelectorAll<HTMLElement>(`[data-encarrec][data-equip="${equip}"]`)].filter(c => !c.classList.contains('fet'));
const itemDe = (card: Element) => BANC_ENCAIXA.find(x => x.id === (card as HTMLElement).dataset.item)!;
const peces = () => [...document.querySelectorAll<HTMLElement>('.en-peca[data-peca]')];
const formaDe = (p: Element) => (p.getAttribute('aria-label') ?? '').replace(/^[^:]*:\s*/, '');
/** Un encargo del equipo y una pieza de la cinta que encaja (o que no). */
function busca(equip: 0 | 1, bona: boolean, sense: Element[] = []) {
  for (const c of encarrecsDe(equip)) {
    const it = itemDe(c);
    if (!it || c.classList.contains('daurat')) continue;
    const p = peces().find(x => !sense.includes(x) && !x.classList.contains('daurada') && it.bones.includes(formaDe(x)) === bona);
    if (p) return { card: c, peca: p, item: it };
  }
  return null;
}
/** Hasta que haya una jugada (la cinta trae las piezas buenas en cada vuelta). */
function esperaJugada(equip: 0 | 1, bona: boolean, sense: Element[] = []) {
  for (let k = 0; k < 60; k++) { const x = busca(equip, bona, sense); if (x) return x; pasar(250); }
  throw new Error('No llega ninguna pieza');
}

describe('Encaixa!', () => {
  it('ajustes: el tramo de la clase, sin mezcla en 1.º y 2.º, «Mezcla» desde 3.º y los pronombres de 5.º, 6.º y ESO', () => {
    montar({ clase: { name: '2.º A', etapa: 'primaria', curso: 2 } });
    expect(screen.getByRole('dialog', { name: 'Encaixa!' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '1.º y 2.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    const focos = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent);
    expect(focos.join('|')).toMatch(/Article.*\|.*Dígrafs/);
    expect(focos).toHaveLength(2);
    expect(screen.getByRole('radiogroup', { name: 'Letra' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup', { name: 'El cajón' })).toBeNull();
    // Desde la tanda 3 (2-12-2026), los cinco tramos tienen banco
    for (const t of ['5.º y 6.º de Primaria', '1.º y 2.º de ESO', '3.º y 4.º de ESO']) {
      const r = screen.getByRole('radio', { name: new RegExp(t) });
      expect(r.hasAttribute('disabled')).toBe(false);
      expect(r.textContent).not.toMatch(/Próximamente en este tramo/);
    }
    pulsar(screen.getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    const f34 = within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio');
    expect(f34.map(r => r.textContent).join('|')).toMatch(/Articles.*Contraccions.*Mezcla/);
    expect(f34[f34.length - 1].getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radiogroup', { name: 'El cajón' })).toBeTruthy();
    const focosDe = (t: string) => { pulsar(screen.getByRole('radio', { name: t })); return within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent).join('|'); };
    expect(focosDe('5.º y 6.º de Primaria')).toMatch(/Contraccions.*Pronoms.*Mezcla/);
    expect(focosDe('1.º y 2.º de ESO')).toMatch(/Pronoms.*En, hi, ho.*Mezcla/);
    expect(focosDe('3.º y 4.º de ESO')).toMatch(/Combinacions.*Li, ho, en, hi.*Mezcla/);
  });

  it('dos dedos a la vez: uno encaja en su taller y el otro rebota con el porqué en valenciano; el taller se bloquea', () => {
    hastaLaPartida();
    // La partida va en valenciano
    expect(screen.getByRole('region', { name: 'Equip vermell' })).toBeTruthy();
    const bo = esperaJugada(0, true);
    const mal = esperaJugada(1, false, [bo.peca]);
    // Cada dedo baja en la mitad de la cinta de su equipo (el rojo a la izquierda y abajo; el azul a la derecha y arriba)
    fireEvent.pointerDown(bo.peca, { pointerId: 1, button: 0, clientX: 10, clientY: 480 });
    fireEvent.pointerDown(mal.peca, { pointerId: 2, button: 0, clientX: 800, clientY: 20 });
    expect(bo.peca.classList.contains('en-ma') || peces().some(p => p.classList.contains('en-ma'))).toBe(true);
    debajo = [bo.card];
    fireEvent.pointerUp(bo.peca, { pointerId: 1, clientX: 30, clientY: 30 });
    debajo = [mal.card];
    fireEvent.pointerUp(mal.peca, { pointerId: 2, clientX: 40, clientY: 40 });
    pasar(100);
    const rojo = screen.getByRole('region', { name: 'Equip vermell' });
    const azul = screen.getByRole('region', { name: 'Equip blau' });
    expect(rojo.querySelector('.en-compte-n')?.textContent).toBe('1');
    expect(azul.querySelector('.en-compte-n')?.textContent).toBe('0');
    const motiu = azul.querySelector('.en-motiu');
    expect(motiu?.getAttribute('lang')).toBe('ca-ES-valencia');
    expect(motiu?.textContent).toContain(mal.item.frase);
    expect(azul.querySelector('.en-bloqueig')).toBeTruthy();
    expect(azul.querySelector('.sr-only[role="status"]')?.textContent).toMatch(/^Errada:/);
    // El taller queda bloqueado mientras se ve el porqué (2 s en 3.º y 4.º), y la pausa lo para
    pasar(1000);
    expect(azul.querySelector('.en-bloqueig')).toBeTruthy();
    expect(azul.querySelector('.en-motiu')).toBeTruthy();
    pasar(1200);
    expect(azul.querySelector('.en-motiu')).toBeNull();
    expect(azul.querySelector('.en-bloqueig')).toBeNull();
  });

  it('los pronombres (ESO, tanda 3): pantalla sobria, la frase de partida con lo que se sustituye, el hueco y el porqué de un fallo', () => {
    hastaLaPartida('1.º y 2.º de ESO', 'Pronoms');
    expect(document.querySelector('.encaixa')?.classList.contains('jg-eso')).toBe(true);
    const card = encarrecsDe(0)[0];
    const it = itemDe(card);
    expect(it.tipus).toBe('pronom');
    expect(card.querySelector('.en-context')?.textContent).toBe(it.context);
    expect(card.querySelector('.en-ref')?.textContent).toBe(it.context!.slice(it.refRang![0], it.refRang![1]));
    expect(card.querySelectorAll('.en-forat-buit')).toHaveLength(it.mig !== undefined ? 2 : 1);
    // Un fallo: el porqué en valenciano, con el ejemplo bien escrito
    const mal = esperaJugada(0, false);
    fireEvent.pointerDown(mal.peca, { pointerId: 1, button: 0, clientX: 10, clientY: 480 });
    debajo = [mal.card];
    fireEvent.pointerUp(mal.peca, { pointerId: 1, clientX: 30, clientY: 30 });
    pasar(100);
    const rojo = screen.getByRole('region', { name: 'Equip vermell' });
    expect(rojo.querySelector('.en-motiu')?.textContent).toMatch(/[a-zà-ú]+(-|')|(-|')[a-z]+|\w+ \w+/);
    expect(rojo.querySelector('.en-bloqueig')).toBeTruthy();
    // Se ve 2,8 s con los pronombres
    pasar(2500);
    expect(rojo.querySelector('.en-motiu')).toBeTruthy();
    pasar(600);
    expect(rojo.querySelector('.en-motiu')).toBeNull();
    // Un acierto: la pieza se queda en el hueco de su sitio
    const bo = esperaJugada(0, true);
    fireEvent.pointerDown(bo.peca, { pointerId: 2, button: 0, clientX: 10, clientY: 480 });
    debajo = [bo.card];
    fireEvent.pointerUp(bo.peca, { pointerId: 2, clientX: 30, clientY: 30 });
    pasar(60);
    expect(bo.card.classList.contains('fet')).toBe(true);
    expect(bo.card.querySelectorAll('.en-forat.pron')).toHaveLength(1);
    expect(bo.card.querySelector('.en-resposta')?.textContent?.replace(/\s+/g, ' ')).toContain(formaDe(bo.peca));
  });

  it('nadie frena al otro: una pieza mala cogida desde el lado rojo y soltada en el taller azul rebota sin bloquearlo', () => {
    hastaLaPartida();
    const mal = esperaJugada(1, false);
    fireEvent.pointerDown(mal.peca, { pointerId: 1, button: 0, clientX: 10, clientY: 480 });
    debajo = [mal.card];
    fireEvent.pointerUp(mal.peca, { pointerId: 1, clientX: 40, clientY: 40 });
    pasar(100);
    const azul = screen.getByRole('region', { name: 'Equip blau' });
    expect(azul.querySelector('.en-motiu')?.textContent).toContain(mal.item.frase);
    expect(azul.querySelector('.en-bloqueig')).toBeNull();
    // Y al cajón azul no va una pieza cogida desde el lado rojo
    const otra = peces().find(p => !p.classList.contains('daurada'))!;
    fireEvent.pointerDown(otra, { pointerId: 3, button: 0, clientX: 10, clientY: 480 });
    debajo = [azul.querySelector('[data-cajo="1"]')!];
    fireEvent.pointerUp(otra, { pointerId: 3, clientX: 40, clientY: 40 });
    pasar(100);
    expect(azul.querySelector('[data-cajo="1"]')?.getAttribute('aria-label')).toBeTruthy();
    expect(azul.querySelector('.sr-only[role="status"]')?.textContent ?? '').not.toMatch(/calaix/i);
  });

  it('dos dedos sobre la misma pieza: se la queda el primero', () => {
    hastaLaPartida();
    const bo = esperaJugada(0, true);
    fireEvent.pointerDown(bo.peca, { pointerId: 1, button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerDown(bo.peca, { pointerId: 2, button: 0, clientX: 12, clientY: 12 });
    // El segundo dedo suelta sobre el taller azul: no pasa nada
    debajo = [encarrecsDe(1)[0]];
    fireEvent.pointerUp(bo.peca, { pointerId: 2, clientX: 40, clientY: 40 });
    pasar(60);
    expect(screen.getByRole('region', { name: 'Equip blau' }).querySelector('.en-compte-n')?.textContent).toBe('0');
    expect(bo.peca.classList.contains('en-ma')).toBe(true);
    // El primero la suelta en su encargo: encaja
    debajo = [bo.card];
    fireEvent.pointerUp(bo.peca, { pointerId: 1, clientX: 30, clientY: 30 });
    pasar(60);
    expect(screen.getByRole('region', { name: 'Equip vermell' }).querySelector('.en-compte-n')?.textContent).toBe('1');
  });

  it('soltar fuera de un hueco devuelve la pieza a la cinta, y en el cajón la guarda', () => {
    hastaLaPartida();
    // Los encargos y los cajones, lejos del dedo: soltar en medio de la nada no encuentra ninguno cerca
    const lejos = { left: 5000, top: 5000, width: 10, height: 10, right: 5010, bottom: 5010, x: 5000, y: 5000, toJSON: () => ({}) } as DOMRect;
    const cerca = { left: 0, top: 0, width: 1000, height: 500, right: 1000, bottom: 500, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return this.matches('[data-encarrec], [data-cajo]') ? lejos : cerca; });
    const p = peces()[2];
    const forma = formaDe(p);
    fireEvent.pointerDown(p, { pointerId: 1, button: 0 });
    debajo = [];
    fireEvent.pointerUp(p, { pointerId: 1 });
    pasar(60);
    expect(peces().some(x => formaDe(x) === forma)).toBe(true);
    const q = peces()[1];
    fireEvent.pointerDown(q, { pointerId: 3, button: 0 });
    debajo = [document.querySelector('[data-cajo="0"]')!];
    fireEvent.pointerUp(q, { pointerId: 3 });
    pasar(60);
    expect(screen.getByRole('region', { name: 'Equip vermell' }).querySelector('.sr-only[role="status"]')?.textContent).toMatch(/Guardada al calaix/);
  });

  it('con el teclado: W y S eligen pieza, A y D encargo, E la suelta', () => {
    hastaLaPartida('1.º y 2.º de Primaria', 'Article');
    for (let k = 0; k < 40; k++) {
      const encs = encarrecsDe(0);
      const ps = peces();
      let fet = false;
      for (let e = 0; e < encs.length && !fet; e++) {
        const it = itemDe(encs[e]);
        const idx = ps.findIndex(p => it.bones.includes(formaDe(p)));
        if (idx < 0) continue;
        // Las piezas, de arriba abajo: S tantas veces como su sitio (la cinta no se mueve en la prueba: Math.random fijo)
        fireEvent.keyDown(window, { key: 'd' });
        fireEvent.keyDown(window, { key: 'a' });
        for (let a = 0; a < e; a++) fireEvent.keyDown(window, { key: 'd' });
        const triada = () => document.querySelector('.en-peca.triada');
        fireEvent.keyDown(window, { key: 's' });
        for (let s = 0; s < 12 && triada() && formaDe(triada()!) !== formaDe(ps[idx]); s++) fireEvent.keyDown(window, { key: 's' });
        if (triada() && formaDe(triada()!) === formaDe(ps[idx])) {
          fireEvent.keyDown(window, { key: 'e' });
          fet = true;
        }
      }
      pasar(fet ? 100 : 400);
      if (fet) break;
    }
    expect(screen.getByRole('region', { name: 'Equip vermell' }).querySelector('.en-compte-n')?.textContent).toBe('1');
  });

  it('una partida entera hasta el final: los camiones, «Guanya…» y el «Repàs» con lo fallado', () => {
    hastaLaPartida('1.º y 2.º de Primaria', 'Article');
    let fallat = false;
    for (let k = 0; k < 120 && !document.querySelector('.en-carrera, .fp'); k++) {
      const x = !fallat ? busca(1, false) : null;
      if (x) {
        fireEvent.pointerDown(x.peca, { pointerId: 5, button: 0 });
        debajo = [x.card];
        fireEvent.pointerUp(x.peca, { pointerId: 5 });
        fallat = true;
        pasar(1300);
        continue;
      }
      const b = busca(0, true);
      if (b) {
        fireEvent.pointerDown(b.peca, { pointerId: 1, button: 0 });
        debajo = [b.card];
        fireEvent.pointerUp(b.peca, { pointerId: 1 });
      }
      pasar(b ? 200 : 500);
    }
    expect(fallat).toBe(true);
    expect(document.querySelector('.en-carrera')).toBeTruthy();
    pasar(3000);
    expect(screen.getByText(/Guanya Equip vermell/)).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Repàs' })).toBeTruthy();
    expect(screen.getByText('Equip vermell: 6 caixes')).toBeTruthy();
  }, 30_000);
});
