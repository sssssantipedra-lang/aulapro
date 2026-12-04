// @vitest-environment jsdom
/**
 * «El ahorcado» (rehecho el 4-12-2026: un solo jugador, la horca de líneas, «Escribe la palabra» y «Adivina por la
 * definición», y «Pista»): los ajustes con el modo primero y sin el nivel en el modo de la escrita, la palabra secreta
 * oculta con sus motivos de error, el teclado en pantalla y el del ordenador, los trazos de la horca, «Pista» (primero
 * la de texto, después una letra, y se apaga), «Resolver» bien y mal, el aviso del lector de pantalla sin la palabra
 * hasta el final, el modo de la definición hasta el resumen, la lengua del área (valenciano con Ç, inglés sin Ñ) y el
 * segundo toque para salir.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { ElAhorcado } from './ElAhorcado';
import { I18nProvider } from '../../i18n';
import { olvidarDificiles } from '../../lib/juegos/bancos';
import { bancoAhorcado } from '../../lib/juegos/bancos/ahorcado';
import { TECLADO, letrasDe, type EntradaAhorcado, type LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import { rutaDibujo } from '../../lib/juegos/dibujos';
import type { Tramo } from '../../lib/juegos/tramos';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));
const movimiento = vi.hoisted(() => ({ reducir: false }));
vi.mock('framer-motion', async orig => ({ ...(await orig<typeof import('framer-motion')>()), useReducedMotion: () => movimiento.reducir }));
/** La voz del navegador, de mentira cuando `voz.hay` (jsdom no tiene `speechSynthesis`). */
const voz = vi.hoisted(() => ({ hay: false, dicho: [] as string[] }));
vi.mock('../../lib/juegos/voz', async orig => {
  const real = await orig<typeof import('../../lib/juegos/voz')>();
  return {
    ...real,
    useVoz: (idioma: Parameters<typeof real.useVoz>[0]) => {
      const r = real.useVoz(idioma);
      return voz.hay && idioma ? { ...r, disponible: true, decir: (x: string) => { voz.dicho.push(x); } } : r;
    },
  };
});

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

beforeEach(() => {
  movimiento.reducir = false;
  voz.hay = false;
  voz.dicho = [];
  localStorage.clear();
  olvidarDificiles();
  vi.stubGlobal('PointerEvent', PointerEventFalso);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pulsar = (el: Element) => { fireEvent.pointerDown(el, { pointerId: 1, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const boton = (nombre: string | RegExp) => screen.getByRole('button', { name: nombre });
const radio = (grupo: string, nombre: string | RegExp) => within(screen.getByRole('radiogroup', { name: grupo })).getByRole('radio', { name: nombre });
const escribir = (el: Element, valor: string) => fireEvent.change(el, { target: { value: valor } });
const tecla = (key: string) => fireEvent.keyDown(window, { key });
/** Lo que ha dicho el lector de pantalla con el último cambio. */
const aviso = () => document.querySelector('.ahorcado .ah-aviso[aria-live]')?.textContent ?? '';
const trazos = () => document.querySelectorAll('.ah-panel .ah-trazo').length;

interface Opciones {
  area?: 'castellano' | 'valenciano' | 'ingles'; modo?: 'escrita' | 'definicion'; fallos?: string; tramo?: string; palabras?: string;
  onClose?: () => void;
}

/** De la portada a la partida, con lo elegido en los ajustes. */
function hastaLaPartida(o: Opciones = {}) {
  render(<I18nProvider><ElAhorcado onClose={o.onClose ?? vi.fn()} area={o.area} /></I18nProvider>);
  pulsar(boton('¡A jugar!'));
  if (o.modo === 'definicion') pulsar(radio('Cómo se juega', /Adivina por la definición/));
  if (o.tramo) pulsar(radio('Nivel', o.tramo));
  if (o.palabras) pulsar(radio('Palabras por partida', o.palabras));
  pulsar(radio('Fallos permitidos', o.fallos ?? '6 fallos'));
  pulsar(boton('Empezar'));
}

/** En «Escribe la palabra secreta»: la palabra y la pista, y a jugar. */
function ponerPalabra(palabra: string, pista = '', etiquetas = { palabra: 'Palabra secreta', pista: 'Pista (opcional)', empezar: 'Empezar' }) {
  escribir(screen.getByLabelText(etiquetas.palabra), palabra);
  escribir(screen.getByLabelText(etiquetas.pista), pista);
  pulsar(boton(etiquetas.empezar));
}

/** La palabra del banco que se está jugando, por su definición (desde 3.º) o su dibujo (1.º y 2.º) y su largo. */
function palabraEnJuego(lengua: LenguaAhorcado, tramo: Tramo): EntradaAhorcado {
  const n = document.querySelectorAll('.ah-palabra .ah-casilla:not(.sola)').length;
  const def = document.querySelector('.ah-pista .ah-def')?.textContent ?? null;
  const img = document.querySelector<HTMLImageElement>('.ah-pista img.ah-dibujo')?.getAttribute('src') ?? null;
  const posibles = bancoAhorcado(lengua, tramo).filter(e => letrasDe(e.palabra).length === n
    && (def ? e.definicion === def : img ? !!e.dibujo && rutaDibujo(e.dibujo) === img : false));
  if (posibles.length === 0) throw new Error('No encuentro la palabra en el banco');
  return posibles[0];
}

describe('El ahorcado: la portada y los ajustes', () => {
  it('portada en blanco con la horca, sin globos ni personajes', () => {
    const { container } = render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    const raiz = container.querySelector('.cuerda.ahorcado.juego-abierto')!;
    expect(raiz.getAttribute('role')).toBe('dialog');
    expect(raiz.querySelector('.ah-portada .ah-horca')).not.toBeNull();
    expect(raiz.querySelector('[class*="globo"], [class*="personaje"], [class*="paraca"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'El ahorcado' })).toBeTruthy();
  });

  it('el modo va primero, con dos tarjetas; en «Escribe la palabra» no hay nivel ni palabras por partida', () => {
    render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    pulsar(boton('¡A jugar!'));
    const grupos = screen.getAllByRole('radiogroup').map(g => g.getAttribute('aria-label'));
    expect(grupos.slice(0, 2)).toEqual(['Cómo se juega', 'Lengua de las palabras']);
    expect(radio('Cómo se juega', /Escribe la palabra/).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('radiogroup', { name: 'Nivel' })).toBeNull();
    expect(screen.queryByRole('radiogroup', { name: 'Palabras por partida' })).toBeNull();
    expect(screen.getByRole('radiogroup', { name: 'Fallos permitidos' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup', { name: /Quién juega/ })).toBeNull();

    pulsar(radio('Cómo se juega', /Adivina por la definición/));
    expect(screen.getByRole('radiogroup', { name: 'Nivel' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Palabras por partida' })).toBeTruthy();
  });
});

describe('El ahorcado: «Escribe la palabra»', () => {
  it('la palabra secreta y la pista van en campos de contraseña (ni el lector de pantalla ni el teclado del móvil las ven) y se ven con su ojo', () => {
    hastaLaPartida();
    const campo = screen.getByLabelText<HTMLInputElement>('Palabra secreta');
    const pista = screen.getByLabelText<HTMLInputElement>('Pista (opcional)');
    // Siempre `password`, también donde el navegador admite `-webkit-text-security` (Chrome y Safari, móviles incluidos)
    expect(campo.type).toBe('password');
    expect(pista.type).toBe('password');
    expect(campo.getAttribute('autocomplete')).toBe('off');
    pulsar(boton('Mostrar la palabra'));
    expect(campo.type).toBe('text');
    expect(pista.type).toBe('password');
    pulsar(boton('Ocultar la palabra'));
    expect(campo.type).toBe('password');
    pulsar(boton('Mostrar la pista'));
    expect(pista.type).toBe('text');
    pulsar(boton('Ocultar la pista'));
    expect(pista.type).toBe('password');
    expect(screen.getByText('La palabra y la pista quedan ocultas mientras se escriben, también en una pantalla proyectada.')).toBeTruthy();
  });

  it('al empezar, los dos campos se vacían antes de desaparecer (el navegador no tiene nada que ofrecer guardar)', () => {
    hastaLaPartida();
    const campo = screen.getByLabelText<HTMLInputElement>('Palabra secreta');
    const pista = screen.getByLabelText<HTMLInputElement>('Pista (opcional)');
    escribir(campo, 'luna');
    escribir(pista, 'Sale de noche');
    pulsar(boton('Empezar'));
    expect(document.querySelector('.ah-panel')).not.toBeNull();
    expect(campo.value).toBe('');
    expect(pista.value).toBe('');
  });

  it('dice por qué no vale una palabra o una pista, y no empieza', () => {
    hastaLaPartida();
    ponerPalabra('');
    expect(screen.getByRole('alert').textContent).toBe('Escribe una palabra.');
    ponerPalabra('a');
    expect(screen.getByRole('alert').textContent).toBe('La palabra tiene que tener 2 letras como mínimo.');
    ponerPalabra('sol2');
    expect(screen.getByRole('alert').textContent).toBe('Sin números: «2».');
    ponerPalabra('plaça');
    expect(screen.getByRole('alert').textContent).toBe('La «ç» no está en el teclado de esta lengua.');
    ponerPalabra('sol', 'El sol brilla');
    expect(screen.getByRole('alert').textContent).toBe('La pista no puede llevar la palabra, ni partida ni con otra terminación.');
    ponerPalabra('gato', 'Se escribe G-A-T-O');
    expect(screen.getByRole('alert').textContent).toBe('La pista no puede llevar la palabra, ni partida ni con otra terminación.');
    expect(screen.getByLabelText('Palabra secreta')).toBeTruthy();
    expect(document.querySelector('.ah-panel')).toBeNull();
  });

  it('se juega con el teclado en pantalla y el del ordenador, con un trazo por fallo; acertada, «Otra palabra»', () => {
    hastaLaPartida({ fallos: '6 fallos' });
    ponerPalabra('Sol');
    // 6 fallos permitidos: 5 de los 11 trazos ya están
    expect(trazos()).toBe(5);
    expect(screen.getByText('Quedan 6 fallos')).toBeTruthy();

    pulsar(boton('Letra S'));
    expect(boton('S, está').getAttribute('aria-pressed')).toBe('true');
    pulsar(boton('Letra X'));
    expect(boton('X, no está').getAttribute('aria-disabled')).toBe('true');
    expect(trazos()).toBe(6);
    expect(document.querySelectorAll('.ah-panel .ah-trazo.nuevo').length).toBe(1);
    expect(screen.getByText('Quedan 5 fallos')).toBeTruthy();
    expect(within(document.querySelector<HTMLElement>('.ah-no-estan')!).getByText('X')).toBeTruthy();
    // Una tecla ya dicha no cuenta otra vez
    pulsar(boton('X, no está'));
    expect(trazos()).toBe(6);

    tecla('ó');
    expect(boton('O, está')).toBeTruthy();
    expect(aviso()).not.toMatch(/sol/i);
    tecla('l');
    const tarjeta = screen.getByRole('group', { name: 'La palabra' });
    expect(within(tarjeta).getByText('¡Palabra acertada!')).toBeTruthy();
    expect(within(tarjeta).getByRole('img', { name: 'sol' })).toBeTruthy();
    expect(aviso()).toContain('La palabra era sol.');
    expect(screen.getByText('Acertadas: 1 de 1')).toBeTruthy();

    pulsar(boton('Otra palabra'));
    expect(screen.getByLabelText('Palabra secreta')).toBeTruthy();
    expect(screen.getAllByText('Acertadas: 1 de 1').length).toBeGreaterThan(0);
  });

  it('el aviso del lector de pantalla nunca dice la palabra antes de acabar', () => {
    hastaLaPartida({ fallos: '8 fallos' });
    ponerPalabra('caracol', 'Lleva su casa a cuestas');
    const dichos: string[] = [aviso()];
    for (const l of ['C', 'A', 'Z', 'R', 'O']) { pulsar(boton(`Letra ${l}`)); dichos.push(aviso()); }
    pulsar(boton(/^Pista/)); dichos.push(aviso());
    for (const x of dichos) expect(x).not.toMatch(/caracol/i);
    expect(dichos[0]).toBe('Palabra nueva, de 7 letras.');
    expect(dichos.at(-1)).toBe('Pista: Lleva su casa a cuestas');
  });

  it('«Pista» enseña primero la pista escrita, después descubre una letra, y se apaga', () => {
    hastaLaPartida({ fallos: '6 fallos' });
    ponerPalabra('luna', 'Sale de noche');
    expect(screen.getByText('Quien ha escrito la palabra ha dejado una pista: pulsa «Pista» para verla.')).toBeTruthy();
    expect(screen.queryByText('Sale de noche')).toBeNull();
    // «luna»: la pista escrita y una letra (4 letras distintas / 3)
    expect(boton('Pista: quedan 2')).toBeTruthy();

    pulsar(boton('Pista: quedan 2'));
    expect(screen.getByText('Sale de noche')).toBeTruthy();
    expect(document.querySelectorAll('.ah-palabra .ah-casilla.vista').length).toBe(0);

    pulsar(boton('Pista: queda 1'));
    const conPista = document.querySelectorAll('.ah-palabra .ah-casilla.pista');
    expect(conPista.length).toBe(1);
    expect(aviso()).toMatch(/^Pista: la [LUNA]\.$/);
    // La pista no cuenta como fallo
    expect(screen.getByText('Quedan 6 fallos')).toBeTruthy();

    const agotada = boton('Ya no quedan pistas');
    expect(agotada.getAttribute('aria-disabled')).toBe('true');
    pulsar(agotada);
    expect(document.querySelectorAll('.ah-palabra .ah-casilla.vista').length).toBe(1);
  });

  it('«Resolver»: mal, un fallo más; bien, resuelta', () => {
    hastaLaPartida({ fallos: '6 fallos' });
    ponerPalabra('cigüeña');
    pulsar(boton('Resolver'));
    const campo = screen.getByRole('textbox', { name: 'Escribe la palabra entera' });
    escribir(campo, 'cigarra');
    fireEvent.keyDown(campo, { key: 'Enter' });
    expect(screen.queryByRole('textbox', { name: 'Escribe la palabra entera' })).toBeNull();
    expect(screen.getByText('Quedan 5 fallos')).toBeTruthy();
    expect(trazos()).toBe(6);
    expect(aviso()).toBe('No es esa palabra. Quedan 5 fallos.');

    // Con «Resolver» abierto, las teclas del ordenador son del campo y Escape lo cierra sin salir
    pulsar(boton('Resolver'));
    tecla('c');
    expect(screen.queryByRole('button', { name: 'C, está' })).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('textbox', { name: 'Escribe la palabra entera' })).toBeNull();

    pulsar(boton('Resolver'));
    escribir(screen.getByRole('textbox', { name: 'Escribe la palabra entera' }), 'CIGUEÑA');
    pulsar(boton('Comprobar'));
    expect(within(screen.getByRole('group', { name: 'La palabra' })).getByText('¡Resuelta!')).toBeTruthy();
  });

  it('se pierde al completar la horca, y la tarjeta enseña la palabra', () => {
    hastaLaPartida({ fallos: '6 fallos' });
    ponerPalabra('pez');
    for (const l of ['A', 'B', 'C', 'D', 'F', 'G']) pulsar(boton(`Letra ${l}`));
    expect(trazos()).toBe(11);
    const tarjeta = screen.getByRole('group', { name: 'La palabra' });
    expect(within(tarjeta).getByText('Se han acabado los fallos')).toBeTruthy();
    expect(tarjeta.querySelectorAll('.ah-casilla.falta').length).toBe(3);
    expect(aviso()).toContain('La palabra era pez.');
    // Intro pasa la tarjeta
    act(() => { (document.activeElement as HTMLElement | null)?.blur(); });
    tecla('Enter');
    expect(screen.getByLabelText('Palabra secreta')).toBeTruthy();
  });

  it('salir en mitad de la partida pide un segundo toque', () => {
    const onClose = vi.fn();
    hastaLaPartida({ onClose });
    ponerPalabra('mar');
    pulsar(boton('Salir'));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Toca otra vez la X para salir de la partida')).toBeTruthy();
    pulsar(boton('Salir'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('El ahorcado: el foco, el lector de pantalla, la colocación y la voz', () => {
  it('al cerrar «Resolver» (Escape, «Cancelar» o una palabra que no era) el foco vuelve a su botón', () => {
    hastaLaPartida({ fallos: '8 fallos' });
    ponerPalabra('caracol');
    pulsar(boton('Resolver'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.activeElement).toBe(boton('Resolver'));

    pulsar(boton('Resolver'));
    pulsar(boton('Cancelar'));
    expect(document.activeElement).toBe(boton('Resolver'));

    pulsar(boton('Resolver'));
    const campo = screen.getByRole('textbox', { name: 'Escribe la palabra entera' });
    escribir(campo, 'caracola');
    fireEvent.keyDown(campo, { key: 'Enter' });
    expect(screen.getByText('Quedan 7 fallos')).toBeTruthy();
    expect(document.activeElement).toBe(boton('Resolver'));
  });

  it('las casillas se leen como se ven: la letra, «hueco» y lo que sale solo, sin decir nunca los huecos', () => {
    hastaLaPartida({ area: 'valenciano' });
    ponerPalabra("col·legi", '', { palabra: 'Paraula secreta', pista: 'Pista (opcional)', empezar: 'Començar' });
    expect(screen.getByRole('img', { name: 'La paraula, de 7 lletres, en falten 7: buit, buit, buit, punt volat, buit, buit, buit, buit' })).toBeTruthy();
    pulsar(boton('Lletra L'));
    expect(screen.getByRole('img', { name: 'La paraula, de 7 lletres, en falten 5: buit, buit, L, punt volat, L, buit, buit, buit' })).toBeTruthy();
  });

  it('las casillas en castellano, con el espacio entre palabras', () => {
    hastaLaPartida();
    ponerPalabra('mar azul');
    pulsar(boton('Letra A'));
    expect(screen.getByRole('img', { name: 'La palabra, de 7 letras, faltan 5: hueco, A, hueco, espacio, A, hueco, hueco, hueco' })).toBeTruthy();
  });

  it('la zona viva del lector de pantalla está desde la portada: el primer aviso, con la definición, se dice', () => {
    render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    const zona = document.querySelector('.ahorcado .ah-aviso[aria-live]');
    expect(zona).not.toBeNull();
    expect(zona!.textContent).toBe('');
    pulsar(boton('¡A jugar!'));
    pulsar(radio('Cómo se juega', /Adivina por la definición/));
    pulsar(radio('Nivel', '3.º y 4.º de Primaria'));
    pulsar(boton('Empezar'));
    // La misma zona, que ya estaba montada, recibe el aviso con la definición
    expect(document.querySelector('.ahorcado .ah-aviso[aria-live]')).toBe(zona);
    const e = palabraEnJuego('es', 'p34');
    expect(aviso()).toContain(e.definicion!);
    expect(aviso()).not.toContain(e.palabra);
    // Al volver al inicio, se vacía
    pulsar(boton('Volver al inicio del juego'));
    pulsar(boton('Volver al inicio del juego'));
    expect(zona!.textContent).toBe('');
  });

  it('«Pista» y «Resolver» van junto a la palabra, no bajo la horca; la horca no enseña los trazos que faltan', () => {
    hastaLaPartida({ fallos: '6 fallos' });
    ponerPalabra('luna');
    const der = document.querySelector('.ah-der')!;
    expect(der.contains(boton(/^Pista/))).toBe(true);
    expect(der.contains(boton('Resolver'))).toBe(true);
    expect(document.querySelector('.ah-izq')!.contains(boton('Resolver'))).toBe(false);
    // Lo que sigue a la palabra son los botones
    expect(document.querySelector('.ah-palabra')!.nextElementSibling?.classList.contains('ah-botones')).toBe(true);
    // Solo los 5 trazos dibujados, nada en gris
    expect(document.querySelectorAll('.ah-panel .ah-horca line, .ah-panel .ah-horca circle')).toHaveLength(5);
  });

  it('con «minúsculas», las sílabas de la tarjeta también van en minúscula', () => {
    render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    pulsar(boton('¡A jugar!'));
    pulsar(radio('Letra', 'minúsculas'));
    pulsar(boton('Empezar'));
    ponerPalabra('camión');
    pulsar(boton('Resolver'));
    escribir(screen.getByRole('textbox', { name: 'Escribe la palabra entera' }), 'camion');
    pulsar(boton('Comprobar'));
    expect(document.querySelector('.ah-t-silabas')!.textContent).toBe('ca-mión');
  });

  it('con «Leer en voz alta», la pista escrita se lee al pedirla y tiene su altavoz; nunca la palabra', () => {
    voz.hay = true;
    render(<I18nProvider><ElAhorcado onClose={vi.fn()} /></I18nProvider>);
    pulsar(boton('¡A jugar!'));
    pulsar(screen.getByRole('checkbox', { name: /Leer en voz alta/ }));
    pulsar(boton('Empezar'));
    ponerPalabra('luna', 'Sale de noche');
    expect(voz.dicho).toEqual([]);
    pulsar(boton(/^Pista/));
    expect(voz.dicho).toEqual(['Sale de noche']);
    pulsar(boton('Leer la pista en voz alta'));
    expect(voz.dicho).toEqual(['Sale de noche', 'Sale de noche']);
    expect(voz.dicho.join(' ')).not.toMatch(/luna/i);
  });
});

describe('El ahorcado: «Adivina por la definición»', () => {
  it('desde 3.º, la definición y la categoría; acertadas todas, el resumen y «Jugar otra vez»', () => {
    hastaLaPartida({ modo: 'definicion', tramo: '3.º y 4.º de Primaria', palabras: '5 palabras', fallos: '8 fallos' });
    expect(screen.getByText('Palabra 1 de 5')).toBeTruthy();
    for (let k = 1; k <= 5; k++) {
      const e = palabraEnJuego('es', 'p34');
      expect(document.querySelector('.ah-pista .ah-cat')).not.toBeNull();
      expect(aviso()).not.toContain(e.palabra);
      for (const l of new Set(letrasDe(e.palabra))) pulsar(boton(`Letra ${l}`));
      expect(screen.getByText('¡Palabra acertada!', { selector: '.ah-t-estado' })).toBeTruthy();
      pulsar(boton(k === 5 ? 'Ver el resumen' : 'Siguiente'));
    }
    expect(screen.getByRole('heading', { name: '¡Todas acertadas!' })).toBeTruthy();
    expect(screen.getByText('Acertadas: 5 de 5', { selector: '.ah-final-datos' })).toBeTruthy();
    expect(screen.getByText('¡Ningún fallo! No hay nada que repasar.')).toBeTruthy();

    pulsar(boton('Jugar otra vez'));
    expect(screen.getByText('Palabra 1 de 5')).toBeTruthy();
    expect(screen.getByText('Acertadas: 0')).toBeTruthy();
  });

  it('una palabra perdida sale en el repaso; «Cambiar los ajustes» vuelve a ellos', () => {
    hastaLaPartida({ modo: 'definicion', tramo: '5.º y 6.º de Primaria', palabras: '5 palabras', fallos: '6 fallos' });
    const perdida = palabraEnJuego('es', 'p56');
    const fuera = TECLADO.es.filter(l => !letrasDe(perdida.palabra).includes(l)).slice(0, 6);
    for (const l of fuera) pulsar(boton(`Letra ${l}`));
    expect(screen.getByText('Se han acabado los fallos', { selector: '.ah-t-estado' })).toBeTruthy();
    expect(screen.getByText(perdida.definicion!, { selector: '.ah-t-def' })).toBeTruthy();
    pulsar(boton('Siguiente'));
    for (let k = 2; k <= 5; k++) {
      const e = palabraEnJuego('es', 'p56');
      pulsar(boton('Resolver'));
      escribir(screen.getByRole('textbox', { name: 'Escribe la palabra entera' }), e.palabra);
      pulsar(boton('Comprobar'));
      pulsar(boton(k === 5 ? 'Ver el resumen' : 'Siguiente'));
    }
    expect(screen.getByRole('heading', { name: 'Fin de la partida' })).toBeTruthy();
    const repaso = screen.getByRole('region', { name: 'Repaso' });
    expect(within(repaso).getByText(perdida.palabra.toLocaleUpperCase('es'))).toBeTruthy();
    pulsar(boton('Cambiar los ajustes'));
    expect(screen.getByRole('radiogroup', { name: 'Cómo se juega' })).toBeTruthy();
  });

  it('en 1.º y 2.º, el dibujo de la palabra', () => {
    hastaLaPartida({ modo: 'definicion', tramo: '1.º y 2.º de Primaria' });
    expect(screen.getByRole('img', { name: 'El dibujo de la palabra' })).toBeTruthy();
    expect(() => palabraEnJuego('es', 'p12')).not.toThrow();
  });
});

describe('El ahorcado: la lengua del área', () => {
  it('desde Valenciano: la partida en valenciano y el teclado con Ç', () => {
    hastaLaPartida({ area: 'valenciano' });
    expect(document.querySelector('.ahorcado')?.getAttribute('lang')).toMatch(/^ca/);
    ponerPalabra('plaça', '', { palabra: 'Paraula secreta', pista: 'Pista (opcional)', empezar: 'Començar' });
    expect(boton('Lletra Ç')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Lletra Ñ' })).toBeNull();
    pulsar(boton('Lletra Ç'));
    expect(boton('Ç, hi és')).toBeTruthy();
    tecla('ç');
    expect(screen.getAllByRole('button', { name: 'Ç, hi és' })).toHaveLength(1);
  });

  it('desde Inglés: de la A a la Z, sin Ñ, y la interfaz en el idioma de la app', () => {
    hastaLaPartida({ area: 'ingles' });
    ponerPalabra('niño');
    expect(screen.getByRole('alert').textContent).toBe('La «ñ» no está en el teclado de esta lengua.');
    ponerPalabra('cat');
    expect(boton('Letra Z')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Letra Ñ' })).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Letra / })).toHaveLength(26);
  });
});
