// @vitest-environment jsdom
/**
 * «¡Al cajón!» (30-11-2026): la portada, los ajustes con sus colecciones, dos equipos tocando sus cajas a la vez, el
 * fallo con su «por qué», el teclado, arrastrar una tarjeta a una caja, el repaso entre rondas, el cambio de regla y
 * el final con la balanza, el «Repaso» y la revancha.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { AlCajon } from './AlCajon';
import { I18nProvider } from '../../i18n';
import { COLECCIONES, coleccionEn, coleccionPorId } from '../../lib/juegos/bancos/ciencias';
import { pareceCastellano } from '../../lib/juegos/bancos/ciencias/sinCastellano';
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
const tocar = (el: Element, pointerId = 1) => fireEvent.pointerDown(el, { pointerId, button: 0 });
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
function montar(props: Partial<Parameters<typeof AlCajon>[0]> = {}) {
  const onClose = vi.fn();
  const r = render(<I18nProvider><AlCajon onClose={onClose} {...props} /></I18nProvider>);
  return { ...r, onClose };
}
const panel = (nombre: 'Equipo rojo' | 'Equipo azul') => screen.getByRole('region', { name: nombre });
const materia = coleccionPorId('p34-materia')!;

/** Lo que tiene delante un equipo y la caja buena según el banco. */
function delante(nombre: 'Equipo rojo' | 'Equipo azul') {
  const txt = panel(nombre).querySelector('.cj-escena > .sr-only')?.textContent ?? '';
  const ej = materia.ejemplares.find(e => `Delante: ${e.nombre.es}` === txt);
  if (!ej) return null;
  const caja = materia.criterios[0].cajas.find(c => c.valor === ej.rasgos.estado)!;
  const boton = (etiqueta: string) => within(panel(nombre)).getByRole('button', { name: new RegExp(`^Caja ${etiqueta},`) });
  return { ej, caja, buena: boton(caja.etiqueta), mala: boton(materia.criterios[0].cajas.find(c => c !== caja)!.etiqueta) };
}

function hastaLaPartida(coleccion = 'Estados de la materia', ronda = '45 s') {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  const m = montar();
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: '3.º y 4.º de Primaria' }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Colección' })).getByRole('radio', { name: new RegExp(coleccion) }));
  pulsar(within(screen.getByRole('radiogroup', { name: 'Cada ronda' })).getByRole('radio', { name: ronda }));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  pasar(3400);
  expect(document.querySelector('.cu-cuenta')).toBeNull();
  pasar(200);
  return m;
}

/** Las pruebas que recorren rondas enteras con el reloj falso tardan; con todas las pruebas a la vez, más. */
const LARGA = 30_000;

describe('¡Al cajón!', () => {
  it('portada; los ajustes proponen el tramo de la clase, con sus colecciones, «Al azar» y el Desafío desde 3.º', () => {
    const { onClose } = montar({ clase: { name: '1.º A', etapa: 'primaria', curso: 1 } });
    expect(screen.getByRole('dialog', { name: '¡Al cajón!' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    expect(screen.getByRole('radio', { name: '1.º y 2.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    const cols = within(screen.getByRole('radiogroup', { name: 'Colección' })).getAllByRole('radio').map(r => r.textContent);
    expect(cols).toHaveLength(COLECCIONES.p12.length + 1);
    expect(cols[cols.length - 1]).toMatch(/Al azar/);
    expect(cols[0]).toMatch(/Animales: qué come · cómo nace/);
    // En 1.º y 2.º no hay Desafío; en 3.º sí, y encendido
    expect(screen.queryByRole('radiogroup', { name: 'Desafío al otro equipo' })).toBeNull();
    pulsar(screen.getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    expect(within(screen.getByRole('radiogroup', { name: 'Desafío al otro equipo' })).getByRole('radio', { name: 'Sí' }).getAttribute('aria-checked')).toBe('true');
    // En 3.º y 4.º, rondas de 60 s; en 1.º y 2.º, de 75
    expect(screen.getByRole('radio', { name: '60 s' }).getAttribute('aria-checked')).toBe('true');
    pulsar(screen.getByRole('button', { name: 'Salir' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  }, LARGA);

  it('las tarjetas en valenciano: el ajuste con su ejemplo, la partida entera, el «por qué» y el repaso en valenciano, y se recuerda', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.3);
    montar();
    // La portada de código, en la lengua de partida (castellano con la app en castellano)
    expect(document.querySelector('.cj-portada-codigo')?.textContent).toContain('Ballena');
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    pulsar(within(screen.getByRole('radiogroup', { name: 'Nivel' })).getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    const lengua = screen.getByRole('radiogroup', { name: 'Lengua de las tarjetas' });
    expect(within(lengua).getByRole('radio', { name: /Castellano/ }).getAttribute('aria-checked')).toBe('true');
    expect(within(lengua).getByRole('radio', { name: /Valenciano/ }).textContent).toContain('Balena');
    pulsar(within(lengua).getByRole('radio', { name: /Valenciano/ }));
    // Los nombres de las colecciones pasan al valenciano, con su lang; «Al azar» sigue en el idioma de la app
    const colecciones = screen.getByRole('radiogroup', { name: 'Colección' });
    const estats = within(colecciones).getByRole('radio', { name: /Estats de la matèria/ });
    expect(estats.querySelector('[lang]')?.getAttribute('lang')).toBe('ca-ES-valencia');
    expect(within(colecciones).getByRole('radio', { name: /Al azar/ })).toBeTruthy();
    // Los ajustes siguen en el idioma de la app
    expect(document.querySelector('.cajon')?.getAttribute('lang')).toBeNull();
    pulsar(estats);
    pulsar(within(screen.getByRole('radiogroup', { name: 'Cada ronda' })).getByRole('radio', { name: '45 s' }));
    pulsar(screen.getByRole('button', { name: 'Empezar' }));
    expect(JSON.parse(localStorage.getItem('aulapro_cajon') ?? '{}').propias.lengua).toBe('va');
    pasar(3600);
    // La partida entera va en valenciano: el juego, los equipos, los carteles y lo que oye el lector de pantalla
    expect(document.querySelector('.cajon')?.getAttribute('lang')).toBe('ca-ES-valencia');
    const azul = screen.getByRole('region', { name: 'Equip blau' });
    const va = coleccionEn(materia, 'va');
    const txt = azul.querySelector('.cj-escena > .sr-only')?.textContent ?? '';
    const ej = va.ejemplares.find(e => txt === `Davant: ${e.nombre.va}`)!;
    expect(ej, txt).toBeTruthy();
    // Las cajas y las tarjetas, en valenciano y con su lang
    const cajaBuena = va.criterios[0].cajas.find(c => c.valor === ej.rasgos.estado)!;
    const mala = va.criterios[0].cajas.find(c => c !== cajaBuena)!;
    expect(cajaBuena.etiqueta).toMatch(/^(Sòlid|Líquid|Gas)$/);
    const nombres = [...azul.querySelectorAll('.cj-nombre')];
    expect(nombres.length).toBeGreaterThan(0);
    for (const n of nombres) expect(n.getAttribute('lang')).toBe('ca-ES-valencia');
    expect(azul.querySelector('.cj-criterio')?.textContent).toBe('Estat');
    tocar(within(azul).getByRole('button', { name: new RegExp(`^Caixa ${mala.etiqueta},`) }), 2);
    const pq = azul.querySelector('.cj-porque')!;
    expect(pq.textContent).toContain(cajaBuena.etiqueta);
    expect(pq.textContent).toContain(va.doradas.find(d => d.ejemplar === ej.id)?.nota ?? cajaBuena.rasgo);
    for (const el of pq.querySelectorAll('.jg-contenido')) {
      expect(el.getAttribute('lang')).toBe('ca-ES-valencia');
      expect(pareceCastellano(el.textContent!.replace('★', '')), el.textContent!).toEqual([]);
    }
    // El aviso del lector de pantalla, en valenciano
    const vivos = [...document.querySelectorAll('[aria-live]')].map(x => x.textContent ?? '').join(' | ');
    expect(vivos).toContain(`Errada: ${ej.nombre.va} va a la caixa ${cajaBuena.etiqueta}.`);
    expect(vivos).not.toMatch(/Fallo|va en/);
    // El repaso entre rondas, sin castellano
    pasar(46_000);
    const entre = screen.getByRole('dialog', { name: 'Final de la ronda 1' });
    expect(entre.textContent).toContain('Repàs: cadascuna en la seua caixa');
    expect(pareceCastellano(entre.textContent!.replace(/[★×→]/g, ' ')), entre.textContent!).toEqual([]);
    for (const el of entre.querySelectorAll('.jg-contenido')) expect(el.getAttribute('lang')).toBe('ca-ES-valencia');

    // Al volver a abrir el juego, sale marcado «Valenciano»
    cleanup();
    montar();
    expect(document.querySelector('.cj-portada-codigo')?.textContent).toContain('Balena');
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    const otraVez = screen.getByRole('radiogroup', { name: 'Lengua de las tarjetas' });
    expect(within(otraVez).getByRole('radio', { name: /Valenciano/ }).getAttribute('aria-checked')).toBe('true');
  }, LARGA);

  it('con la app en catalán, las tarjetas salen en valenciano de partida', () => {
    localStorage.setItem('aulapro_lang', 'ca');
    montar();
    expect(document.querySelector('.cj-portada-codigo')?.textContent).toContain('Balena');
    expect(document.querySelector('.cj-portada-codigo .cj-nombre')?.getAttribute('lang')).toBe('ca-ES-valencia');
  });

  it('los dos equipos tocan sus cajas a la vez: uno acierta y el otro ve por qué', () => {
    hastaLaPartida();
    const rojo = delante('Equipo rojo')!, azul = delante('Equipo azul')!;
    expect(rojo).not.toBeNull();
    expect(azul).not.toBeNull();
    // Dos dedos a la vez, cada uno en su mitad (las cajas actúan al tocarlas)
    tocar(rojo.buena, 1);
    tocar(azul.mala, 2);
    expect(within(panel('Equipo rojo')).getByLabelText(/^1 punto$/)).toBeTruthy();
    expect(within(panel('Equipo azul')).getByLabelText(/^0 puntos$/)).toBeTruthy();
    // El azul ve la tarjeta «por qué» con la caja buena y el rasgo que decide
    const pq = panel('Equipo azul').querySelector('.cj-porque')!;
    expect(pq.textContent).toContain(azul.caja.etiqueta);
    expect(pq.textContent).toContain(materia.doradas.find(d => d.ejemplar === azul.ej.id)?.nota ?? azul.caja.rasgo);
    // Y el lector de pantalla lo oye
    expect(panel('Equipo azul').querySelector('[role=status]')?.textContent).toMatch(/^Fallo: /);
    expect(panel('Equipo rojo').querySelector('[role=status]')?.textContent).toMatch(/^Acierto: /);
    // Tras el fallo, el azul espera 1,2 s: tocar no hace nada
    pasar(2500);
    const otra = delante('Equipo azul');
    if (otra) {
      tocar(otra.buena, 2);
      expect(within(panel('Equipo azul')).getByLabelText(/^1 punto$/)).toBeTruthy();
    }
  }, LARGA);

  it('con el teclado: el rojo con 1 a 5 y el azul con 6 a 0', () => {
    hastaLaPartida();
    const rojo = delante('Equipo rojo')!, azul = delante('Equipo azul')!;
    const tecla = (nombre: 'Equipo rojo' | 'Equipo azul', boton: Element) =>
      within(panel(nombre)).getAllByRole('button', { name: /^Caja / }).indexOf(boton as HTMLElement);
    fireEvent.keyDown(window, { key: String(tecla('Equipo rojo', rojo.buena) + 1) });
    const k = tecla('Equipo azul', azul.buena);
    fireEvent.keyDown(window, { key: String(k === 4 ? 0 : k + 6) });
    expect(within(panel('Equipo rojo')).getByLabelText(/^1 punto$/)).toBeTruthy();
    expect(within(panel('Equipo azul')).getByLabelText(/^1 punto$/)).toBeTruthy();
  }, LARGA);

  it('se puede arrastrar una tarjeta a una caja', () => {
    hastaLaPartida();
    const rojo = delante('Equipo rojo')!;
    const tarjeta = panel('Equipo rojo').querySelector('.cj-cae')!;
    const cajas = within(panel('Equipo rojo')).getAllByRole('button', { name: /^Caja / });
    const k = cajas.indexOf(rojo.buena as HTMLElement);
    // La escena mide 1000 px de ancho: el centro de la caja k
    const x = ((k + 0.5) / cajas.length) * 1000;
    fireEvent.pointerDown(tarjeta, { pointerId: 7, clientX: 500, clientY: 100, button: 0 });
    fireEvent.pointerMove(tarjeta, { pointerId: 7, clientX: x, clientY: 480 });
    fireEvent.pointerUp(tarjeta, { pointerId: 7, clientX: x, clientY: 480 });
    expect(within(panel('Equipo rojo')).getByLabelText(/^1 punto$/)).toBeTruthy();
  }, LARGA);

  it('al acabar la ronda, el repaso y «Cambia quien toca»; con Intro sigue a la ronda 2', () => {
    hastaLaPartida();
    pasar(46_000);
    const entre = screen.getByRole('dialog', { name: 'Fin de la ronda 1' });
    expect(entre.textContent).toContain('¡Cambia quien toca!');
    // Nadie ha tocado: lo que cayó está en el repaso, en su caja
    expect(entre.querySelectorAll('.cj-entre-item').length).toBeGreaterThan(0);
    pasar(1000);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByText('¡Ronda 2!')).toBeTruthy();
    pasar(2000);
    expect(screen.queryByText('¡Ronda 2!')).toBeNull();
  }, LARGA);

  it('con dos criterios, la tercera ronda anuncia el cambio de regla y trae las cajas nuevas', () => {
    hastaLaPartida('Vertebrados');
    for (const n of [1, 2]) {
      pasar(46_000);
      expect(screen.getByRole('dialog', { name: `Fin de la ronda ${n}` })).toBeTruthy();
      pasar(1000);
      fireEvent.keyDown(window, { key: 'Enter' });
      pasar(n === 1 ? 2000 : 0);
    }
    expect(screen.getByText('¡Cambio de regla!')).toBeTruthy();
    expect(screen.getAllByText('¡Ahora, por cómo nacen!').length).toBeGreaterThan(0);
    pasar(4200);
    expect(within(panel('Equipo rojo')).getByRole('button', { name: /^Caja Ovíparo,/ })).toBeTruthy();
    expect(within(panel('Equipo rojo')).queryByRole('button', { name: /^Caja Mamífero,/ })).toBeNull();
  }, LARGA);

  it('el docente puede pausar y terminar la ronda; al final, la balanza, el repaso y la revancha', () => {
    hastaLaPartida();
    const rojo = delante('Equipo rojo')!;
    tocar(rojo.buena, 1);
    const azul = delante('Equipo azul')!;
    tocar(azul.mala, 2);
    // Pausa: el tiempo no corre
    pulsar(screen.getByRole('button', { name: 'Pausa' }));
    expect(screen.getByText('Seguir jugando', { selector: 'button *, button' })).toBeTruthy();
    pulsar(screen.getAllByRole('button', { name: 'Seguir jugando' })[0]);
    const terminar = () => {
      pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
      pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
      pasar(1000);
      fireEvent.keyDown(window, { key: 'Enter' });
      pasar(2100);
    };
    terminar();
    terminar();
    pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
    pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
    pasar(1000);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByRole('status', { name: 'La balanza' })).toBeTruthy();
    pasar(8000);
    expect(screen.getByText('¡Victoria de Equipo rojo!')).toBeTruthy();
    // El repaso tiene lo que falló el azul, en su caja
    expect(screen.getByRole('region', { name: 'Repaso' }).textContent).toContain(`${azul.ej.nombre.es} → ${azul.caja.etiqueta}`);
    pasar(1600);
    expect(screen.getByRole('button', { name: 'Revancha con las difíciles' })).toBeTruthy();
    pulsar(screen.getByRole('button', { name: 'Jugar otra vez' }));
    expect(document.querySelector('.cu-cuenta')).toBeTruthy();
  }, LARGA);

  it('«Toda la clase»: un solo panel, a la velocidad lenta, contra el récord de la colección', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.3);
    montar();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    pulsar(screen.getByRole('radio', { name: '3.º y 4.º de Primaria' }));
    pulsar(within(screen.getByRole('radiogroup', { name: 'Colección' })).getByRole('radio', { name: /Estados de la materia/ }));
    pulsar(within(screen.getByRole('radiogroup', { name: 'Quién juega' })).getByRole('radio', { name: /Toda la clase/ }));
    pulsar(screen.getByRole('button', { name: 'Empezar' }));
    pasar(3600);
    expect(screen.getAllByRole('region').filter(r => r.classList.contains('de-equipo'))).toHaveLength(1);
    const clase = screen.getByRole('region', { name: 'Toda la clase' });
    expect(within(clase).queryByRole('button', { name: /desafío/ })).toBeNull();
    const txt = clase.querySelector('.cj-escena > .sr-only')?.textContent ?? '';
    const ej = materia.ejemplares.find(e => `Delante: ${e.nombre.es}` === txt)!;
    const caja = materia.criterios[0].cajas.find(c => c.valor === ej.rasgos.estado)!;
    tocar(within(clase).getByRole('button', { name: new RegExp(`^Caja ${caja.etiqueta},`) }));
    for (let k = 0; k < 3; k++) {
      pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
      pulsar(screen.getByRole('button', { name: 'Terminar la ronda' }));
      pasar(1000);
      fireEvent.keyDown(window, { key: 'Enter' });
      pasar(2100);
    }
    expect(screen.getByText('¡Nuevo récord!')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('aulapro_cajon_record') ?? '{}')).toEqual({ 'p34-materia': 1 });
  }, LARGA);
});
