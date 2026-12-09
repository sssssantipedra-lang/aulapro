// @vitest-environment jsdom
/**
 * La capa de piezas libres (7-12-2026), con dos definiciones de juguete: un rectángulo (con colores y una acción
 * propia) y un triángulo que se puede voltear.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import { useLayoutEffect, useReducer } from 'react';
import { Plus } from 'lucide-react';
import { CapaPiezas } from './CapaPiezas';
import { I18nProvider } from '../../i18n';
import { estadoPiezas, reducirPiezas, type EstadoPiezas } from '../../lib/manipulativos/piezas';
import type { DefinicionPieza, Pieza } from '../../lib/manipulativos/tipos';

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}

const rect: DefinicionPieza = {
  tipo: 'rect', nombre: 'Rectángulo', etiqueta: p => `Rectángulo ${p.id}`,
  tam: () => ({ ancho: 80, alto: 40 }),
  contorno: () => [{ x: -40, y: -20 }, { x: 40, y: -20 }, { x: 40, y: 20 }, { x: -40, y: 20 }],
  Dibujo: () => <rect x={-40} y={-20} width={80} height={40} fill="#f97316" />,
  colores: ['#f97316', '#22c55e'], encaje: 'bordes',
  acciones: [{
    id: 'partir', nombre: 'Partir en dos', icono: Plus,
    aplicar: (p, todas, { nuevoId }) => [...todas, { ...p, id: nuevoId(), y: p.y + 60 }],
  }],
};
const tri: DefinicionPieza = {
  tipo: 'tri', nombre: 'Triángulo', etiqueta: () => 'Triángulo', volteable: true,
  tam: () => ({ ancho: 64, alto: 64 }),
  contorno: () => [{ x: -32, y: -32 }, { x: 32, y: -32 }, { x: -32, y: 32 }],
  Dibujo: () => <polygon points="-32,-32 32,-32 -32,32" fill="#3b82f6" />, encaje: 'vertices',
};
const defs = { rect, tri };

const visto: { estado: EstadoPiezas } = { estado: estadoPiezas() };
function Banco({ piezas, escala = 1, activa = true, iman = false, onSeleccion }: { piezas: Pieza[]; escala?: number; activa?: boolean; iman?: boolean; onSeleccion?: (ids: string[]) => void }) {
  const [estado, despachar] = useReducer(reducirPiezas, piezas, estadoPiezas);
  useLayoutEffect(() => { visto.estado = estado; });
  return (
    <div style={{ position: 'relative' }}>
      <button type="button">Fuera de la capa</button>
      <CapaPiezas estado={estado} despachar={despachar} definiciones={defs} escala={escala} activa={activa} iman={iman}
        area={{ width: 1000, height: 600 }} onSeleccion={onSeleccion} />
    </div>
  );
}
const montar = (props: Parameters<typeof Banco>[0]) => render(<I18nProvider><Banco {...props} /></I18nProvider>);
const R = (id: string, x: number, y: number): Pieza => ({ id, tipo: 'rect', x, y, rot: 0 });
const golpe = (nombre: string) => screen.getByRole('button', { name: nombre }).querySelector('.mp-golpe')!;
const pieza = (id: string) => visto.estado.piezas.find(p => p.id === id)!;

function arrastrar(el: Element, desde: [number, number], hasta: [number, number], pointerId = 1, extra: MouseEventInit = {}) {
  fireEvent.pointerDown(el, { pointerId, button: 0, clientX: desde[0], clientY: desde[1], ...extra });
  fireEvent.pointerMove(window, { pointerId, clientX: hasta[0], clientY: hasta[1] });
  fireEvent.pointerUp(window, { pointerId, clientX: hasta[0], clientY: hasta[1] });
}
const tocar = (el: Element, extra: MouseEventInit = {}) => {
  fireEvent.pointerDown(el, { pointerId: 9, button: 0, clientX: 0, clientY: 0, ...extra });
  fireEvent.pointerUp(window, { pointerId: 9, clientX: 0, clientY: 0, ...extra });
};

beforeEach(() => { localStorage.clear(); vi.stubGlobal('PointerEvent', PointerEventFalso); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('CapaPiezas', () => {
  it('pinta cada pieza como un botón con su nombre y la selecciona con un toque', () => {
    const onSeleccion = vi.fn();
    montar({ piezas: [R('a', 100, 100), R('b', 300, 100)], onSeleccion });
    const a = screen.getByRole('button', { name: 'Rectángulo a' });
    expect(a.getAttribute('aria-pressed')).toBe('false');
    expect(a.tabIndex).toBe(0);
    tocar(golpe('Rectángulo a'));
    expect(a.getAttribute('aria-pressed')).toBe('true');
    expect(onSeleccion).toHaveBeenLastCalledWith(['a']);
    expect(screen.getByRole('toolbar', { name: 'Acciones de la pieza' })).toBeTruthy();
    // Con Mayúsculas se añade otra; tocar fuera de la capa suelta la selección.
    tocar(golpe('Rectángulo b'), { shiftKey: true });
    expect(onSeleccion).toHaveBeenLastCalledWith(['a', 'b']);
    expect(screen.getByRole('toolbar', { name: 'Acciones de las piezas' })).toBeTruthy();
    fireEvent.pointerDown(screen.getByText('Fuera de la capa'));
    expect(onSeleccion).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole('toolbar')).toBeNull();
  });

  it('arrastra dividiendo por la escala, sin salir del área, y se deshace de una vez', () => {
    montar({ piezas: [R('a', 100, 100)], escala: 0.5 });
    arrastrar(golpe('Rectángulo a'), [50, 50], [100, 60]);
    expect([pieza('a').x, pieza('a').y]).toEqual([200, 120]);
    expect(visto.estado.pasado).toHaveLength(1);
    arrastrar(golpe('Rectángulo a'), [100, 60], [-500, 60]);
    expect(pieza('a').x).toBe(40);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Rectángulo a' }), { key: 'z', ctrlKey: true });
    expect(pieza('a').x).toBe(200);
  });

  it('un toque sin mover no apunta nada en el historial', () => {
    montar({ piezas: [R('a', 100, 100)] });
    arrastrar(golpe('Rectángulo a'), [100, 100], [102, 101]);
    expect(pieza('a').x).toBe(100);
    expect(visto.estado.pasado).toHaveLength(0);
  });

  it('con el imán, una pieza soltada cerca se pega a la otra', () => {
    montar({ piezas: [R('a', 100, 100), R('b', 300, 100)], iman: true });
    // b pasa a x = 186: su lado izquierdo, a 6 del derecho de a (140).
    arrastrar(golpe('Rectángulo b'), [300, 100], [186, 104]);
    expect([pieza('b').x, pieza('b').y]).toEqual([180, 100]);
  });

  it('dos dedos sobre la misma pieza la giran', () => {
    montar({ piezas: [R('a', 100, 100)] });
    const el = golpe('Rectángulo a');
    fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: 60, clientY: 100 });
    fireEvent.pointerDown(el, { pointerId: 2, button: 0, clientX: 140, clientY: 100 });
    fireEvent.pointerMove(window, { pointerId: 2, clientX: 60, clientY: 180 }); // la recta entre los dos dedos gira 90°
    fireEvent.pointerUp(window, { pointerId: 2, clientX: 60, clientY: 180 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 60, clientY: 100 });
    expect(Math.round(pieza('a').rot)).toBe(90);
    expect(visto.estado.pasado).toHaveLength(1);
  });

  it('la barra gira, duplica, cambia el color, hace la acción propia y borra', async () => {
    montar({ piezas: [R('a', 100, 100)] });
    tocar(golpe('Rectángulo a'));
    expect(screen.queryByRole('button', { name: 'Voltear la pieza' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Girar la pieza a la derecha' }));
    expect(pieza('a').rot).toBe(15);
    fireEvent.click(screen.getByRole('button', { name: 'Girar la pieza a la izquierda' }));
    expect(pieza('a').rot).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar el color de la pieza' }));
    fireEvent.click(screen.getByRole('button', { name: 'Color 2 de 2' }));
    expect(pieza('a').color).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Partir en dos' }));
    expect(visto.estado.piezas).toHaveLength(2);
    tocar(golpe('Rectángulo a'));
    fireEvent.click(screen.getByRole('button', { name: 'Duplicar la pieza' }));
    expect(visto.estado.piezas).toHaveLength(3);
    // La copia queda elegida: borrarla deja las dos de antes.
    const copia = visto.estado.piezas[2].id;
    expect(screen.getByRole('button', { name: `Rectángulo ${copia}` }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Borrar la pieza' }));
    expect(visto.estado.piezas.map(p => p.id)).not.toContain(copia);
    expect(await screen.findByText('Pieza borrada')).toBeTruthy();
  });

  it('el triángulo se puede voltear y con el teclado se mueve, gira, voltea, duplica y borra', async () => {
    montar({ piezas: [{ id: 't', tipo: 'tri', x: 200, y: 200, rot: 0 }] });
    const el = screen.getByRole('button', { name: 'Triángulo' });
    el.focus();
    fireEvent.keyDown(el, { key: 'ArrowRight' });
    fireEvent.keyDown(el, { key: 'ArrowDown', shiftKey: true });
    expect([pieza('t').x, pieza('t').y]).toEqual([204, 220]);
    expect(el.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(el, { key: 'r' });
    expect(pieza('t').rot).toBe(15);
    expect(await screen.findByText('Triángulo: giro de 15°')).toBeTruthy();
    fireEvent.keyDown(el, { key: 'R', shiftKey: true });
    expect(pieza('t').rot).toBe(0);
    expect(screen.getByRole('button', { name: 'Voltear la pieza' })).toBeTruthy();
    fireEvent.keyDown(el, { key: 'f' });
    expect(pieza('t').volteada).toBe(true);
    fireEvent.keyDown(el, { key: 'z', ctrlKey: true });
    expect(pieza('t').volteada).toBeUndefined();
    fireEvent.keyDown(el, { key: 'y', ctrlKey: true });
    expect(pieza('t').volteada).toBe(true);
    fireEvent.keyDown(el, { key: 'd', ctrlKey: true });
    expect(visto.estado.piezas).toHaveLength(2);
    fireEvent.keyDown(el, { key: 'Escape' });
    expect(screen.queryByRole('toolbar')).toBeNull();
    fireEvent.keyDown(el, { key: 'Delete' });
    expect(visto.estado.piezas.map(p => p.id)).toEqual(['p1']);
  });

  it('el Ctrl+Z fuera de la capa no es suyo', () => {
    montar({ piezas: [R('a', 100, 100)] });
    arrastrar(golpe('Rectángulo a'), [100, 100], [150, 100]);
    fireEvent.keyDown(screen.getByText('Fuera de la capa'), { key: 'z', ctrlKey: true });
    expect(pieza('a').x).toBe(150);
  });

  it('sin activa no captura nada ni enseña la selección', () => {
    const { rerender } = montar({ piezas: [R('a', 100, 100)] });
    tocar(golpe('Rectángulo a'));
    expect(screen.getByRole('toolbar')).toBeTruthy();
    rerender(<I18nProvider><Banco piezas={[R('a', 100, 100)]} activa={false} /></I18nProvider>);
    expect(screen.queryByRole('toolbar')).toBeNull();
    const el = screen.getByRole('button', { name: 'Rectángulo a' });
    expect(el.tabIndex).toBe(-1);
    act(() => { arrastrar(golpe('Rectángulo a'), [100, 100], [300, 100]); });
    expect(pieza('a').x).toBe(100);
  });

  it('como en Canva: al arrastrar se pega a las guías, las enseña y aparta la barra', async () => {
    montar({ piezas: [R('a', 100, 100), R('b', 300, 300)] });
    tocar(golpe('Rectángulo b'));
    expect(screen.getByRole('toolbar')).toBeTruthy();
    const el = golpe('Rectángulo b');
    fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: 300, clientY: 300 });
    // b baja a x = 104: su centro pasa a 4 del centro de a (100) y se pega.
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 104, clientY: 240 });
    await act(() => new Promise(r => requestAnimationFrame(() => r(undefined))));
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(document.querySelectorAll('.mp-guia-v').length).toBeGreaterThan(0);
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 104, clientY: 240 });
    expect(pieza('b').x).toBe(100);
    expect(document.querySelector('.mp-guia')).toBeNull();
    expect(screen.getByRole('toolbar')).toBeTruthy();
  });

  it('el segundo dedo fuera de la pieza también la gira, sin soltarla', () => {
    montar({ piezas: [R('a', 100, 100)] });
    fireEvent.pointerDown(golpe('Rectángulo a'), { pointerId: 1, button: 0, clientX: 60, clientY: 100 });
    const fuera = screen.getByRole('button', { name: 'Fuera de la capa' });
    fireEvent.pointerDown(fuera, { pointerId: 2, button: 0, clientX: 300, clientY: 100 });
    fireEvent.pointerMove(window, { pointerId: 2, clientX: 60, clientY: 340 });
    fireEvent.pointerUp(window, { pointerId: 2, clientX: 60, clientY: 340 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 60, clientY: 100 });
    expect(Math.round(pieza('a').rot)).toBe(90);
    expect(screen.getByRole('button', { name: 'Rectángulo a' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('un recuadro sobre el fondo elige lo que toca; un toque en el vacío lo suelta', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 600, right: 1000, bottom: 600, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    const { container } = montar({ piezas: [R('a', 100, 100), R('b', 300, 100), R('c', 600, 500)] });
    const fondo = container.firstElementChild!;
    fireEvent.pointerDown(fondo, { pointerId: 4, button: 0, clientX: 50, clientY: 50 });
    fireEvent.pointerMove(window, { pointerId: 4, clientX: 320, clientY: 150 });
    expect(document.querySelector('.mp-marco')).toBeTruthy();
    fireEvent.pointerUp(window, { pointerId: 4, clientX: 320, clientY: 150 });
    expect(document.querySelector('.mp-marco')).toBeNull();
    expect(screen.getByRole('button', { name: 'Rectángulo a' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Rectángulo b' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Rectángulo c' }).getAttribute('aria-pressed')).toBe('false');
    expect(document.querySelector('.mp-grupo')).toBeTruthy();
    tocar(fondo, { clientX: 900, clientY: 400 });
    expect(screen.getByRole('button', { name: 'Rectángulo a' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('mantener pulsado pasa a «Seleccionar varias»: cada toque añade o quita', () => {
    vi.useFakeTimers();
    try {
      montar({ piezas: [R('a', 100, 100), R('b', 300, 100), R('c', 500, 100)] });
      tocar(golpe('Rectángulo a'));
      fireEvent.pointerDown(golpe('Rectángulo b'), { pointerId: 5, button: 0, clientX: 300, clientY: 100 });
      act(() => { vi.advanceTimersByTime(600); });
      fireEvent.pointerUp(window, { pointerId: 5, clientX: 300, clientY: 100 });
      const pulsada = (n: string) => screen.getByRole('button', { name: n }).getAttribute('aria-pressed');
      expect([pulsada('Rectángulo a'), pulsada('Rectángulo b')]).toEqual(['true', 'true']);
      expect(screen.getByText('Toca piezas para añadirlas o quitarlas')).toBeTruthy();
      tocar(golpe('Rectángulo c'));
      expect(pulsada('Rectángulo c')).toBe('true');
      tocar(golpe('Rectángulo a'));
      expect([pulsada('Rectángulo a'), pulsada('Rectángulo b'), pulsada('Rectángulo c')]).toEqual(['false', 'true', 'true']);
      fireEvent.click(screen.getByRole('button', { name: 'Hecho' }));
      expect(screen.queryByText('Toca piezas para añadirlas o quitarlas')).toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it('el menú «Más»: copiar y pegar, bloquear, al fondo y alinear', () => {
    montar({ piezas: [R('a', 100, 100), R('b', 300, 200)] });
    tocar(golpe('Rectángulo a'));
    const mas = () => fireEvent.click(screen.getByRole('button', { name: 'Más acciones' }));
    mas();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar' }));
    mas();
    fireEvent.click(screen.getByRole('button', { name: 'Pegar' }));
    expect(visto.estado.piezas.map(p => [p.id, p.x])).toEqual([['a', 100], ['b', 300], ['p1', 124]]);
    // Lo pegado queda elegido; al fondo.
    mas();
    fireEvent.click(screen.getByRole('button', { name: 'Al fondo' }));
    expect(visto.estado.piezas[0].id).toBe('p1');
    // Bloquear: ya no se mueve ni se borra; la barra ofrece desbloquear.
    mas();
    fireEvent.click(screen.getByRole('button', { name: 'Bloquear' }));
    expect(pieza('p1').bloqueada).toBe(true);
    arrastrar(golpe('Rectángulo p1'), [124, 124], [400, 400]);
    expect(pieza('p1').x).toBe(124);
    expect(screen.queryByRole('button', { name: 'Borrar la pieza' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Desbloquear la pieza' }));
    expect(pieza('p1').bloqueada).toBeUndefined();
    // Una sola pieza se alinea con la pizarra.
    mas();
    fireEvent.click(screen.getByRole('button', { name: 'Centrar en horizontal' }));
    expect(pieza('p1').x).toBe(500);
  });

  it('Ctrl+A elige todas y Ctrl+C con Ctrl+V pegan', () => {
    montar({ piezas: [R('a', 100, 100), R('b', 300, 200)] });
    tocar(golpe('Rectángulo a'));
    const el = screen.getByRole('button', { name: 'Rectángulo a' });
    fireEvent.keyDown(el, { key: 'a', ctrlKey: true });
    expect(screen.getByRole('button', { name: 'Rectángulo b' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(el, { key: 'c', ctrlKey: true });
    fireEvent.keyDown(el, { key: 'v', ctrlKey: true });
    expect(visto.estado.piezas).toHaveLength(4);
  });

  it('el asa gira de 15 en 15', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 600, right: 1000, bottom: 600, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    montar({ piezas: [R('a', 100, 100)] });
    tocar(golpe('Rectángulo a'));
    const asa = screen.getByRole('button', { name: 'Asa para girar la pieza' });
    // Del centro (100, 100): el asa arriba (−90°); el dedo pasa a la derecha y un poco abajo (≈ 7° más de 90).
    fireEvent.pointerDown(asa, { pointerId: 3, button: 0, clientX: 100, clientY: 50 });
    fireEvent.pointerMove(window, { pointerId: 3, clientX: 150, clientY: 106 });
    fireEvent.pointerUp(window, { pointerId: 3, clientX: 150, clientY: 106 });
    expect(pieza('a').rot).toBe(90);
    expect(visto.estado.pasado).toHaveLength(1);
  });
});
