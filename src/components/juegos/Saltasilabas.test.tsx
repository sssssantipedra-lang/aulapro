// @vitest-environment jsdom
/**
 * «Saltasílabas» (30-11-2026): la portada, los ajustes con ESO «Próximamente», dos equipos marcando su piedra a la
 * vez, que las piedras salgan sin tildes, la tilde, el fallo con su regla, el teclado, «Contar sílabas» y el final con
 * el «Repaso».
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { Saltasilabas } from './Saltasilabas';
import { I18nProvider } from '../../i18n';
import { bancoSaltasilabas, silabasSinTilde, type ItemSalta } from '../../lib/juegos/saltasilabas';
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

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const tocar = (el: Element, pointerId = 1) => fireEvent.pointerDown(el, { pointerId, button: 0 });
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
const panel = (nombre: 'Equipo rojo' | 'Equipo azul') => screen.getByRole('region', { name: nombre });

function montar(props: Partial<Parameters<typeof Saltasilabas>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><Saltasilabas onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}

function hastaLaPartida(tramo: string, orillas = '6', foco?: RegExp) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: tramo }));
  if (foco) pulsar(screen.getByRole('radio', { name: foco }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Orillas para ganar' })).getByRole('radio', { name: orillas }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3400);
  expect(document.querySelector('.cu-cuenta')).toBeNull();
  return m;
}

const todos = (): ItemSalta[] => Object.values(bancoSaltasilabas()).flat();

/** La frase que tiene delante un equipo, por sus palabras. */
function fraseDe(nombre: 'Equipo rojo' | 'Equipo azul'): { item: ItemSalta; palabras: HTMLElement[] } {
  const palabras = within(panel(nombre)).queryAllByRole('button', { name: /^Palabra \d/ });
  const ws = palabras.map(p => p.getAttribute('aria-label')!.replace(/^Palabra \d+: /, ''));
  return { item: todos().find(x => x.frase && x.frase.palabras.map(w => w.sinTilde).join('|') === ws.join('|'))!, palabras };
}

/** La palabra que tiene delante un equipo, por sus piedras (o por el dibujo en «Contar sílabas»). */
function palabraDe(nombre: 'Equipo rojo' | 'Equipo azul'): { item: ItemSalta; piedras: HTMLElement[] } {
  const piedras = within(panel(nombre)).queryAllByRole('button', { name: /^Piedra \d/ });
  if (piedras.length) {
    const sil = piedras.map(p => p.getAttribute('aria-label')!.replace(/^Piedra \d+: /, ''));
    return { item: todos().find(x => silabasSinTilde(x).join('|') === sil.join('|'))!, piedras };
  }
  const palabra = panel(nombre).querySelector('.ss-dibujo-palabra')!.textContent!;
  return { item: todos().find(x => x.dibujo && x.palabra.toLocaleUpperCase('es') === palabra)!, piedras: [] };
}

describe('Saltasílabas', () => {
  it('ajustes del 2-12-2026: «Quién juega» en tarjetas con dibujo, los tiempos plegados con su ayuda y un solo río', () => {
    vi.useFakeTimers();
    montar({ clase: { name: '1.º A', etapa: 'primaria', curso: 1 } });
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    const quien = screen.getByRole('radiogroup', { name: 'Quién juega' });
    // El nombre accesible es solo el nombre; la línea, su descripción
    const parejas = within(quien).getByRole('radio', { name: 'En parejas' });
    const individual = within(quien).getByRole('radio', { name: 'Individual' });
    expect(parejas.getAttribute('aria-checked')).toBe('true');
    expect(parejas.querySelector('.ss-qj.dos')).toBeTruthy();
    expect(parejas.querySelector('.aj-punto')).toBeTruthy();
    expect(individual.querySelector('.ss-qj.uno .ss-qj-record')).toBeTruthy();
    expect(document.getElementById(individual.getAttribute('aria-describedby')!)!.textContent).toMatch(/contra el récord/);
    // Los tiempos, plegados con lo elegido a la vista; al desplegarlos, cada uno con su ayuda
    const pliegue = screen.getByRole('button', { name: /Ritmo y tiempos para pensar/ });
    expect(pliegue.getAttribute('aria-expanded')).toBe('false');
    expect(pliegue.textContent).toMatch(/Velocidad: Normal/);
    expect(screen.queryByRole('radiogroup', { name: 'Velocidad' })).toBeNull();
    pulsar(pliegue);
    expect(pliegue.getAttribute('aria-expanded')).toBe('true');
    // En 1.º y 2.º, la velocidad (con «Muy lenta», que no da más tiempo: lo dice) y el tiempo para leer el error; la tilde, no
    const velocidad = screen.getByRole('radiogroup', { name: 'Velocidad' });
    expect(document.getElementById(velocidad.getAttribute('aria-describedby')!)!.textContent).toMatch(/Aquí no hay prisa/);
    pulsar(within(velocidad).getByRole('radio', { name: /Muy lenta/ }));
    expect(within(screen.getByRole('radiogroup', { name: 'Tiempo para leer el error' })).getByRole('radio', { name: 'Normal' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('radiogroup', { name: 'Tiempo para decidir la tilde' })).toBeNull();
    pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    // La velocidad elegida se conserva al cambiar de nivel, como los otros dos tiempos
    expect(within(screen.getByRole('radiogroup', { name: 'Velocidad' })).getByRole('radio', { name: /Muy lenta/ }).getAttribute('aria-checked')).toBe('true');
    const tilde = screen.getByRole('radiogroup', { name: 'Tiempo para decidir la tilde' });
    expect(within(tilde).getByRole('radio', { name: '5 s' }).getAttribute('aria-checked')).toBe('true');
    pulsar(within(tilde).getByRole('radio', { name: 'Sin prisa' }));
    expect(pliegue.textContent).toMatch(/Tiempo para decidir la tilde: Sin prisa/);
    // «Individual»: el teclado habla de un solo río, y los personajes, de uno
    pulsar(individual);
    expect(individual.getAttribute('aria-checked')).toBe('true');
    expect(document.querySelector('.ss-teclas')!.textContent).toMatch(/^Con el teclado: A y D \(o las flechas\)/);
    pulsar(screen.getByRole('button', { name: 'Cambiar los personajes' }));
    expect(screen.getByRole('heading', { name: 'Elige tu personaje' })).toBeTruthy();
    expect(document.querySelectorAll('.ep-mitad')).toHaveLength(1);
    expect(document.querySelector('.ep-tarjeta.cogido')).toBeNull();
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    pulsar(screen.getByRole('button', { name: 'Empezar' }));
    pasar(3400);
    expect(screen.queryByRole('region', { name: 'Equipo azul' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Toda la clase' })).toBeNull();
    expect(document.querySelectorAll('.ss-panel')).toHaveLength(1);
    // Un solo nombre, el del personaje (no «Toda la clase»), en el panel y para el lector de pantalla
    const region = document.querySelector('.ss-solo .de-equipo')!;
    expect(region.getAttribute('aria-label')).toBeTruthy();
    expect(region.getAttribute('aria-label')).not.toBe('Toda la clase');
    expect(region.textContent!.toLocaleLowerCase('es')).toContain(region.getAttribute('aria-label')!.toLocaleLowerCase('es'));
    const guardado = JSON.parse(localStorage.getItem('aulapro_saltasilabas')!);
    expect(guardado.propias).toMatchObject({ modo: 'clase', piensa: 0, lectura: 'normal', ritmo: 'muylenta' });
  });

  it('portada; los ajustes proponen el tramo de la clase y ESO se puede elegir (desde el 2-12-2026)', () => {
    montar({ clase: { name: '2.º B', etapa: 'primaria', curso: 2 } });
    expect(screen.getByRole('dialog', { name: 'Saltasílabas' })).toBeTruthy();
    expect(screen.getByText('Santi Pedra - AulaPro')).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '1.º y 2.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    // Una clase de 2.º, con trabadas y diptongos; MAYÚSCULAS de partida
    expect(screen.getByRole('radio', { name: /Con trabadas y diptongos/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'MAYÚSCULAS' }).getAttribute('aria-checked')).toBe('true');
    const eso = screen.getByRole('radio', { name: /1\.º y 2\.º de ESO/ });
    expect(eso.hasAttribute('disabled')).toBe(false);
    expect(eso.textContent).not.toMatch(/Próximamente en este tramo/);
    // En 3.º y 4.º, el Turbo y sin las opciones de 1.º y 2.º
    pulsar(screen.getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    expect(screen.getByRole('radiogroup', { name: 'Turbo' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup', { name: 'Letra' })).toBeNull();
  });

  it('las piedras salen sin tildes; los dos equipos marcan a la vez, saltan y deciden la tilde', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const rojo = palabraDe('Equipo rojo');
    const azul = palabraDe('Equipo azul');
    expect(rojo.item.firma).toBe(azul.item.firma);
    expect(rojo.item.id).not.toBe(azul.item.id);
    for (const p of [...rojo.piedras, ...azul.piedras]) expect(p.getAttribute('aria-label')).not.toMatch(/[áéíóú]/);
    // Dos dedos a la vez, cada uno en su río
    tocar(rojo.piedras[rojo.item.tonica], 1);
    tocar(azul.piedras[azul.item.tonica], 2);
    expect(rojo.piedras[rojo.item.tonica].getAttribute('aria-pressed')).toBe('true');
    expect(azul.piedras[azul.item.tonica].getAttribute('aria-pressed')).toBe('true');
    pasar(1500 + 900 * 5 + 700);
    for (const [nombre, it] of [['Equipo rojo', rojo.item], ['Equipo azul', azul.item]] as const) {
      const boton = within(panel(nombre)).getByRole('button', { name: it.tilde ? /Con tilde/ : 'Sin tilde' });
      tocar(boton);
      expect(panel(nombre).querySelector('.ss-orillas b')!.textContent).toBe('1');
    }
  });

  it('sin marca, al agua: la piedra buena se enciende y sale la regla de una línea', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const rojo = palabraDe('Equipo rojo');
    pasar(1500 + 900 * (rojo.item.tonica + 1) + 1200);
    const p = panel('Equipo rojo');
    expect(p.querySelector('.ss-panel')!.getAttribute('data-fase')).toBe('explica');
    expect(p.querySelector('.ss-regla')!.textContent).toMatch(/tilde/);
    expect(p.querySelector('.ss-piedra.buena')).toBeTruthy();
    expect(p.querySelector('.ss-pista')!.textContent).toMatch(/No habéis marcado la sílaba fuerte/);
  });

  it('con el teclado: A y D mueven, S marca, W es el Turbo', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const rojo = palabraDe('Equipo rojo');
    fireEvent.keyDown(window, { key: 'w' });
    expect(panel('Equipo rojo').querySelector('.ss-panel.turbo')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'd' });
    for (let k = 0; k < rojo.item.tonica; k++) fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 's' });
    expect(palabraDe('Equipo rojo').piedras[rojo.item.tonica].getAttribute('aria-pressed')).toBe('true');
    // Las flechas son del azul
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(palabraDe('Equipo azul').piedras[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('ESO, «Frases»: los dos equipos ponen la plumita a la vez; frase perfecta a la orilla, y un fallo con su regla', () => {
    hastaLaPartida('1.º y 2.º de ESO', '6', /^Frases/);
    expect(document.querySelector('.saltasilabas')!.getAttribute('data-eso')).toBe('true');
    const rojo = fraseDe('Equipo rojo');
    const azul = fraseDe('Equipo azul');
    expect(rojo.item.firma).toBe(azul.item.firma);
    expect(rojo.item.id).not.toBe(azul.item.id);
    for (const p of [...rojo.palabras, ...azul.palabras]) expect(p.getAttribute('aria-label')).not.toMatch(/[áéíóú]/);
    // Rojo: las plumitas justas, con dos dedos a la vez; azul: una plumita en una palabra sin tilde
    const buenas = rojo.item.frase!.palabras.flatMap((w, k) => (w.tilde ? [k] : []));
    buenas.forEach((k, n) => tocar(rojo.palabras[k], 10 + n));
    const malAzul = azul.item.frase!.palabras.findIndex(w => !w.tilde);
    tocar(azul.palabras[malAzul], 30);
    for (const k of buenas) expect(rojo.palabras[k].getAttribute('aria-pressed')).toBe('true');
    // Se mira cada 100 ms: las frases de cada equipo no miden lo mismo
    let rojoGana = false, regla = '', pista = '';
    for (let t = 0; t < 12000; t += 100) {
      pasar(100);
      if (panel('Equipo rojo').querySelector('.ss-orillas b')!.textContent === '1') rojoGana = true;
      const az = panel('Equipo azul');
      if (!regla && az.querySelector('.ss-panel')!.getAttribute('data-fase') === 'explica') {
        regla = az.querySelector('.ss-regla')?.textContent ?? '';
        pista = az.querySelector('.ss-pista')?.textContent ?? '';
        expect(az.querySelector('.ss-orillas b')!.textContent).toBe('0');
      }
    }
    expect(rojoGana).toBe(true);
    expect(regla).toMatch(/tilde/);
    // Se explica antes la tilde que faltaba que la plumita de más
    expect(pista).toMatch(azul.item.frase!.tildes > 0 ? /le faltaba la tilde/ : /no lleva tilde/);
  });

  it('ESO con el teclado: S pone y quita la plumita de la palabra del cursor', () => {
    hastaLaPartida('3.º y 4.º de ESO', '6', /^Frases/);
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 's' });
    expect(fraseDe('Equipo rojo').palabras[0].getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(window, { key: 's' });
    expect(fraseDe('Equipo rojo').palabras[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('«Contar sílabas»: un «¡Salta!» por sílaba y «¡Orilla!»; hasta ganar, con el repaso al final', () => {
    hastaLaPartida('1.º y 2.º de Primaria');
    // El azul cuenta mal una vez: sale en su repaso
    const azul = palabraDe('Equipo azul');
    pulsar(within(panel('Equipo azul')).getByRole('button', { name: '¡Orilla!' }));
    expect(panel('Equipo azul').querySelector('.ss-pista')!.textContent).toMatch(/Faltaban piedras/);
    for (let k = 0; k < 6; k++) {
      const { item } = palabraDe('Equipo rojo');
      for (let s = 0; s < item.silabas.length; s++) tocar(within(panel('Equipo rojo')).getByRole('button', { name: '¡Salta!' }));
      tocar(within(panel('Equipo rojo')).getByRole('button', { name: '¡Orilla!' }));
      pasar(600 + 1800 + 100);
    }
    pasar(2000);
    expect(screen.getByText('¡Gana Equipo rojo!')).toBeTruthy();
    const repaso = screen.getByRole('region', { name: 'Repaso' });
    expect(within(repaso).getByText(new RegExp(azul.item.silabas.map(s => s.toLocaleUpperCase('es')).join(' · ')))).toBeTruthy();
  });
});
