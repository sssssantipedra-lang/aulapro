// @vitest-environment jsdom
/**
 * «El ahorcado» (3-12-2026): la portada y los ajustes, dos equipos a la vez (una letra que está y otra que no, con su
 * globo), las vocales con tilde que salen con la vocal sola, la Ñ del castellano, la Ç y la ela geminada del
 * valenciano, «¡Lo sé!» (bien y mal), el final con su repaso, «Individual» sin nombre y con el teclado del ordenador, y
 * la pantalla en valenciano al abrirlo desde Valenciano.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { ElAhorcado } from './ElAhorcado';
import { I18nProvider } from '../../i18n';
import { olvidarDificiles } from '../../lib/juegos/bancos';
import { bancoAhorcado } from '../../lib/juegos/bancos/ahorcado';
import { letrasDe, type EntradaAhorcado, type LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import type { Tramo } from '../../lib/juegos/tramos';
import { nuevaPartidaAhorcado } from '../../lib/juegos/ahorcado';
import { itemsDe } from '../../lib/juegos/bancos';
import { semillaNueva } from '../../lib/juegos/azar';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));
const movimiento = vi.hoisted(() => ({ reducir: false }));
vi.mock('framer-motion', async orig => ({ ...(await orig<typeof import('framer-motion')>()), useReducedMotion: () => movimiento.reducir }));

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  movimiento.reducir = false;
  localStorage.clear();
  olvidarDificiles();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element, pointerId = 1) => { fireEvent.pointerDown(el, { pointerId, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const pasar = (ms: number) => { for (let t = 0; t < ms; t += 50) act(() => { vi.advanceTimersByTime(50); }); };
const panel = (nombre: string) => screen.getByRole('region', { name: nombre });
const radio = (grupo: string, nombre: string | RegExp) => within(screen.getByRole('radiogroup', { name: grupo })).getByRole('radio', { name: nombre });

interface Opciones { area?: 'castellano' | 'valenciano' | 'ingles'; foco?: RegExp; palabras?: string; individual?: boolean; onClose?: () => void; azar?: number }

/**
 * El valor de `Math.random` con el que, en la primera palabra, alguno de los dos equipos recibe una que cumple `si`
 * (las palabras con Ñ, Ç o ela geminada son pocas: así la prueba no depende de la suerte).
 */
function azarPara(lengua: LenguaAhorcado, tramo: Tramo, foco: string, si: (e: EntradaAhorcado) => boolean): number {
  const items = itemsDe(bancoAhorcado(lengua, tramo), tramo, foco);
  for (let k = 1; k < 400; k++) {
    const v = k / 400;
    const azar = vi.spyOn(Math, 'random').mockReturnValue(v);
    const p = nuevaPartidaAhorcado({ lengua, tramo, items, semilla: semillaNueva(), palabras: 10, globos: 8, vistos: [], revancha: [] });
    azar.mockRestore();
    if (p.equipos.some(e => e.item && si(e.item))) return v;
  }
  throw new Error('Ningún azar lo da');
}

function hastaLaPartida(tramo: string, o: Opciones = {}) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(o.azar ?? 0.3);
  render(<I18nProvider><ElAhorcado onClose={o.onClose ?? vi.fn()} area={o.area} /></I18nProvider>);
  pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
  pulsar(screen.getByRole('button', { name: '¡Listos!' }));
  pulsar(radio('Nivel', tramo));
  if (o.foco) pulsar(screen.getByRole('radio', { name: o.foco }));
  pulsar(radio('Palabras por partida', o.palabras ?? '10 palabras'));
  if (o.individual) pulsar(radio('Quién juega', 'Individual'));
  pulsar(screen.getByRole('button', { name: 'Empezar' }));
  // La cuenta atrás y el cartel de la primera palabra
  pasar(3400 + 1600);
}

/** El panel de un equipo (o el de «Individual»). */
const elPanel = (nombre: string | null) => (nombre ? panel(nombre).querySelector<HTMLElement>('.ah-panel')! : document.querySelector<HTMLElement>('.ah-panel')!);

/** La palabra que tiene delante un equipo, por su pista (el dibujo o la definición) y su largo. */
function palabraDe(nombre: string | null, lengua: LenguaAhorcado, tramo: Tramo): EntradaAhorcado {
  const p = elPanel(nombre);
  const img = p.querySelector('.ah-pista .ah-dibujo')?.getAttribute('src') ?? '';
  const def = p.querySelector('.ah-pista .ah-def')?.textContent ?? '';
  const largo = p.querySelectorAll('.ah-palabra .ah-casilla').length;
  const r = bancoAhorcado(lengua, tramo).find(x => [...x.palabra].length === largo && (def ? x.definicion === def : img.endsWith(`/${x.dibujo}.webp`)));
  if (!r) throw new Error(`Sin palabra: ${img} ${def} ${largo}`);
  return r;
}

const tecla = (nombre: string | null, l: string) => within(elPanel(nombre)).getByRole('button', { name: new RegExp(`^${l}(,|$)|^Letra ${l}$|^Lletra ${l}$`) });
const globos = (nombre: string | null) => Number(elPanel(nombre).querySelector('.ah-globos-n')!.textContent!.replace(/\D/g, ''));
const casillas = (nombre: string | null) => [...elPanel(nombre).querySelectorAll('.ah-palabra .ah-casilla')].map(x => x.textContent);

/** Pasa a la palabra siguiente: el docente salta las dos (con un segundo toque) y pasa la tarjeta «La palabra». */
function siguientePalabra() {
  for (const b of document.querySelectorAll<HTMLButtonElement>('.ah-saltar')) if (!b.disabled) { pulsar(b); pulsar(b); }
  pulsar(document.querySelector('.ah-seguir')!);
  pasar(1600);
}

/** Salta palabras hasta que la de alguno de los dos equipos cumpla `si`: devuelve el equipo y su palabra. */
function hastaUnaPalabra(nombres: readonly [string, string], lengua: LenguaAhorcado, tramo: Tramo, si: (e: EntradaAhorcado) => boolean) {
  for (let k = 0; k < 10; k++) {
    for (const n of nombres) {
      const e = palabraDe(n, lengua, tramo);
      if (si(e)) return { nombre: n, e };
    }
    siguientePalabra();
  }
  throw new Error('Ninguna palabra lo cumple');
}

const DOS: readonly [string, string] = ['Equipo rojo', 'Equipo azul'];

describe('El ahorcado', () => {
  it('la portada y los ajustes: la lengua de las palabras, los globos, las palabras y quién juega', () => {
    render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByRole('heading', { name: 'El ahorcado' })).toBeTruthy();
    expect(document.querySelector('.cuerda.ahorcado.juego-abierto')).toBeTruthy();
    pulsar(screen.getByRole('button', { name: '¡A jugar!' }));
    pulsar(screen.getByRole('button', { name: '¡Listos!' }));
    for (const g of ['Lengua de las palabras', 'Palabras por partida', 'Globos', 'Quién juega']) expect(screen.getByRole('radiogroup', { name: g })).toBeTruthy();
    // Los cinco tramos en castellano
    for (const n of [/1\.º y 2\.º de Primaria/, /1\.º y 2\.º de ESO/, /3\.º y 4\.º de ESO/]) expect((radio('Nivel', n) as HTMLButtonElement).disabled).toBe(false);
    // En 1.º y 2.º, la letra; desde 3.º, no
    pulsar(radio('Nivel', '1.º y 2.º de Primaria'));
    expect(screen.getByRole('radiogroup', { name: 'Letra' })).toBeTruthy();
    pulsar(radio('Nivel', '3.º y 4.º de Primaria'));
    expect(screen.queryByRole('radiogroup', { name: 'Letra' })).toBeNull();
  });

  it('dos equipos a la vez: palabras de la misma forma, una letra que está y otra que no revienta un globo', () => {
    hastaLaPartida('1.º y 2.º de Primaria');
    const rojo = palabraDe('Equipo rojo', 'es', 'p12');
    const azul = palabraDe('Equipo azul', 'es', 'p12');
    expect(rojo.firma).toBe(azul.firma);
    expect(rojo.id).not.toBe(azul.id);
    expect(globos('Equipo rojo')).toBe(8);
    const esta = letrasDe(rojo.palabra)[0];
    const noEsta = ['K', 'W', 'X', 'Z', 'Q', 'J', 'Y', 'F'].find(x => !letrasDe(azul.palabra).includes(x))!;
    // Los dos a la vez, cada uno con su dedo
    act(() => { pulsar(tecla('Equipo rojo', esta), 1); pulsar(tecla('Equipo azul', noEsta), 2); });
    expect(tecla('Equipo rojo', esta).getAttribute('aria-label')).toBe(`${esta}, está`);
    expect(casillas('Equipo rojo').filter(x => x === esta).length).toBe(letrasDe(rojo.palabra).filter(x => x === esta).length);
    expect(tecla('Equipo azul', noEsta).getAttribute('aria-label')).toBe(`${noEsta}, no está`);
    expect(globos('Equipo azul')).toBe(7);
    expect(globos('Equipo rojo')).toBe(8);
    // Tras el fallo, el teclado del azul espera; el del rojo, no
    const otra = ['B', 'C', 'D', 'G', 'M', 'N', 'P', 'T', 'V'].find(x => x !== noEsta)!;
    expect(tecla('Equipo azul', otra).getAttribute('aria-disabled')).toBe('true');
    pasar(1600);
    expect(tecla('Equipo azul', otra).getAttribute('aria-disabled')).toBeNull();
    // Ni horca ni nada violento: globos y, al vaciarse, paracaídas
    expect(elPanel('Equipo azul').querySelector('.ah-racimo')).toBeTruthy();
  });

  it('las vocales con tilde salen con la vocal sola', () => {
    hastaLaPartida('3.º y 4.º de Primaria');
    const { nombre, e } = hastaUnaPalabra(DOS, 'es', 'p34', x => /[áéíóú]/.test(x.palabra));
    const conTilde = [...e.palabra].find(c => /[áéíóú]/.test(c))!;
    const vocal = conTilde.normalize('NFD')[0].toUpperCase();
    pulsar(tecla(nombre, vocal));
    expect(casillas(nombre)).toContain(conTilde.toUpperCase());
  });

  it('la Ñ es una tecla del castellano', () => {
    const azar = azarPara('es', 'p12', 'largas', x => x.palabra.includes('ñ'));
    hastaLaPartida('1.º y 2.º de Primaria', { foco: /Palabras más largas/, azar });
    expect(tecla('Equipo rojo', 'Ñ')).toBeTruthy();
    const { nombre, e } = hastaUnaPalabra(DOS, 'es', 'p12', x => x.palabra.includes('ñ'));
    pulsar(tecla(nombre, 'Ñ'));
    expect(casillas(nombre).filter(x => x === 'Ñ').length).toBe([...e.palabra].filter(c => c === 'ñ').length);
    // La N no descubre la Ñ
    expect(tecla(nombre, 'Ñ').getAttribute('aria-label')).toBe('Ñ, está');
  });

  it('la Ç es una tecla del valenciano, y la ela geminada sale con su punt volat puesto', () => {
    const azar = azarPara('va', 'p56', 'ortografia', x => x.palabra.includes('·') || x.palabra.includes('ç'));
    hastaLaPartida('5.º y 6.º de Primaria', { area: 'valenciano', foco: /Ortografia difícil/, azar });
    const DOS_VA: readonly [string, string] = ['Equip vermell', 'Equip blau'];
    expect(tecla('Equip vermell', 'Ç')).toBeTruthy();
    expect(within(elPanel('Equip vermell')).queryByRole('button', { name: /^Lletra Ñ$/ })).toBeNull();
    const { nombre, e } = hastaUnaPalabra(DOS_VA, 'va', 'p56', x => x.palabra.includes('·') || x.palabra.includes('ç'));
    if (e.palabra.includes('·')) {
      // El punt volat está desde el principio, sin raya
      expect(elPanel(nombre).querySelector('.ah-palabra .ah-casilla.sola')!.textContent).toBe('·');
    } else {
      pulsar(tecla(nombre, 'Ç'));
      expect(casillas(nombre)).toContain('Ç');
    }
  });

  it('«¡Lo sé!»: mal, revientan dos globos; bien, se resuelve con sus puntos', () => {
    hastaLaPartida('1.º y 2.º de Primaria');
    const rojo = palabraDe('Equipo rojo', 'es', 'p12');
    const azul = palabraDe('Equipo azul', 'es', 'p12');
    // El azul se equivoca
    pulsar(within(elPanel('Equipo azul')).getByRole('button', { name: '¡Lo sé!' }));
    for (const x of letrasDe(azul.palabra)) pulsar(tecla('Equipo azul', x === 'A' ? 'E' : 'A'));
    pulsar(within(elPanel('Equipo azul')).getByRole('button', { name: 'Comprobar' }));
    expect(globos('Equipo azul')).toBe(6);
    // El rojo acierta
    pulsar(within(elPanel('Equipo rojo')).getByRole('button', { name: '¡Lo sé!' }));
    for (const x of letrasDe(rojo.palabra)) pulsar(tecla('Equipo rojo', x));
    pulsar(within(elPanel('Equipo rojo')).getByRole('button', { name: 'Comprobar' }));
    expect(elPanel('Equipo rojo').querySelector('.ah-insignia.bien')!.textContent).toMatch(/¡Resuelta! \+\d+/);
    expect(elPanel('Equipo rojo').className).toContain('fin-resuelta');
    // El azul tiene ahora su tope
    expect(screen.getAllByRole('timer').length).toBeGreaterThan(0);
  });

  it('el final, con «La palabra» de cada ronda y el repaso', () => {
    hastaLaPartida('1.º y 2.º de Primaria', { palabras: '5 palabras' });
    // Ronda 1: el rojo la resuelve con «¡Lo sé!»; el docente salta la del azul
    const rojo = palabraDe('Equipo rojo', 'es', 'p12');
    pulsar(within(elPanel('Equipo rojo')).getByRole('button', { name: '¡Lo sé!' }));
    for (const x of letrasDe(rojo.palabra)) pulsar(tecla('Equipo rojo', x));
    pulsar(within(elPanel('Equipo rojo')).getByRole('button', { name: 'Comprobar' }));
    const saltar = screen.getByRole('button', { name: 'Saltar palabra: Equipo azul' });
    pulsar(saltar); pulsar(saltar);
    // La tarjeta «La palabra» de cada equipo
    expect(screen.getAllByRole('group', { name: 'La palabra' })).toHaveLength(2);
    expect(within(elPanel('Equipo azul')).getByText('Palabra saltada')).toBeTruthy();
    pulsar(screen.getByRole('button', { name: /^Seguir/ }));
    pasar(1600);
    for (let k = 0; k < 4; k++) siguientePalabra();
    pasar(3000);
    expect(screen.getByText('¡Gana Equipo rojo!')).toBeTruthy();
    const repaso = screen.getByRole('region', { name: 'Repaso' });
    expect(repaso.textContent!.length).toBeGreaterThan(10);
  });

  it('«Individual»: sin nombre, con el teclado del ordenador, y Escape deja de escribir sin cerrar el juego', () => {
    const onClose = vi.fn();
    hastaLaPartida('1.º y 2.º de Primaria', { individual: true, onClose });
    expect(screen.queryByRole('region', { name: 'Equipo azul' })).toBeNull();
    expect(document.querySelectorAll('.ah-panel')).toHaveLength(1);
    const region = document.querySelector('.ah-solo .de-equipo')!;
    expect(region.getAttribute('aria-label')).toBe('Individual');
    expect(document.querySelector('.ah-nombre')!.textContent).toBe('');
    const e = palabraDe(null, 'es', 'p12');
    const l = letrasDe(e.palabra)[0];
    act(() => { fireEvent.keyDown(document.body, { key: l.toLowerCase() }); });
    expect(tecla(null, l).getAttribute('aria-label')).toBe(`${l}, está`);
    // Intro: «¡Lo sé!»; Escape: deja de escribir y no cierra
    act(() => { fireEvent.keyDown(document.body, { key: 'Enter' }); });
    expect(within(elPanel(null)).getByRole('button', { name: 'Comprobar' })).toBeTruthy();
    act(() => { fireEvent.keyDown(document.body, { key: 'Escape' }); });
    expect(within(elPanel(null)).getByRole('button', { name: '¡Lo sé!' })).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('«Individual»: con el foco en un botón de la barra o en «Saltar palabra», Intro sigue siendo «¡Lo sé!»', () => {
    hastaLaPartida('1.º y 2.º de Primaria', { individual: true });
    for (const nombre of ['Quitar el sonido', /^Saltar palabra/]) {
      const b = screen.getByRole('button', { name: nombre });
      b.focus();
      expect(document.activeElement).toBe(b);
      act(() => { fireEvent.keyDown(b, { key: 'Enter' }); });
      // No se ha pausado ni saltado: se escribe
      expect(screen.queryByText('Pausa', { selector: '.ah-pausa-t' })).toBeNull();
      expect(within(elPanel(null)).getByRole('button', { name: 'Comprobar' })).toBeTruthy();
      act(() => { fireEvent.keyDown(document.body, { key: 'Escape' }); });
      expect(within(elPanel(null)).getByRole('button', { name: '¡Lo sé!' })).toBeTruthy();
    }
    // Espacio en un botón de la barra: pausa, no lo pulsa
    const sonido = screen.getByRole('button', { name: 'Quitar el sonido' });
    sonido.focus();
    act(() => { fireEvent.keyDown(sonido, { key: ' ' }); });
    expect(screen.getByRole('button', { name: 'Quitar el sonido' })).toBeTruthy();
    expect(document.querySelector('.ah-capa.pausa')).not.toBeNull();
  });

  it('el foco del teclado no se pierde: ni al probar una letra, ni tras un fallo, ni al entrar y salir de «¡Lo sé!»', () => {
    hastaLaPartida('1.º y 2.º de Primaria', { individual: true });
    const e = palabraDe(null, 'es', 'p12');
    const noEsta = ['B', 'C', 'D', 'G', 'M', 'N', 'P', 'T', 'V', 'Z', 'Ñ'].find(x => !letrasDe(e.palabra).includes(x))!;
    const k = tecla(null, noEsta);
    k.focus();
    // Con el teclado sobre la tecla (un clic sin puntero): falla, espera y sigue con el foco
    act(() => { fireEvent.click(k, { detail: 0 }); });
    expect(tecla(null, noEsta).getAttribute('aria-label')).toBe(`${noEsta}, no está`);
    expect(document.activeElement).toBe(tecla(null, noEsta));
    expect(tecla(null, noEsta).getAttribute('aria-disabled')).toBe('true');
    pasar(1600);
    // «¡Lo sé!» con el teclado: el foco pasa a «Cancelar» y, al cancelar, vuelve
    const loSe = within(elPanel(null)).getByRole('button', { name: '¡Lo sé!' });
    loSe.focus();
    act(() => { fireEvent.click(loSe, { detail: 0 }); });
    const cancelar = within(elPanel(null)).getByRole('button', { name: 'Cancelar' });
    expect(document.activeElement).toBe(cancelar);
    expect(within(elPanel(null)).getByRole('button', { name: 'Comprobar' }).getAttribute('aria-disabled')).toBe('true');
    act(() => { fireEvent.click(cancelar, { detail: 0 }); });
    expect(document.activeElement).toBe(within(elPanel(null)).getByRole('button', { name: '¡Lo sé!' }));
  });

  it('es una ventana modal de verdad: lo de debajo queda inert mientras está abierto, y al cerrar vuelve el foco', () => {
    const fuera = document.createElement('button');
    fuera.textContent = 'Ayuda de AulaPro';
    document.body.appendChild(fuera);
    fuera.focus();
    const { unmount } = render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    expect(fuera.hasAttribute('inert')).toBe(true);
    expect(document.querySelector('.cuerda.ahorcado')!.closest('[inert]')).toBeNull();
    unmount();
    expect(fuera.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(fuera);
    fuera.remove();
  });

  it('abierto desde Valenciano, la partida va en valenciano y la pantalla, en catalán', () => {
    hastaLaPartida('3.º y 4.º de Primaria', { area: 'valenciano' });
    expect(screen.getByRole('region', { name: 'Equip vermell' })).toBeTruthy();
    expect(within(elPanel('Equip vermell')).getByRole('button', { name: 'Ja la sé!' })).toBeTruthy();
    expect(palabraDe('Equip vermell', 'va', 'p34').lengua).toBe('va');
    expect(document.querySelector('.cuerda.ahorcado')!.getAttribute('lang')).toBe('ca-ES-valencia');
  });

  it('abierto desde Inglés, las palabras son inglesas y el teclado va de la A a la Z', () => {
    hastaLaPartida('3.º y 4.º de Primaria', { area: 'ingles' });
    expect(palabraDe('Equipo rojo', 'en', 'p34').lengua).toBe('en');
    expect(within(elPanel('Equipo rojo')).queryByRole('button', { name: /^Letra Ñ$/ })).toBeNull();
    expect(within(elPanel('Equipo rojo')).getAllByRole('button', { name: /^Letra [A-Z]$/ })).toHaveLength(26);
  });
});
