// @vitest-environment jsdom
/**
 * Elegir personaje (30-11-2026): los dos equipos eligen a la vez, cada uno con su dedo; no pueden llevar el mismo;
 * un dedo que desplaza la rejilla no elige; el teclado sí; cara a cara, la mitad del azul va girada; y la elección se
 * recuerda en el dispositivo.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { ElegirPersonajes } from './ElegirPersonajes';
import { useEleccionPersonajes } from './usoJuego';
import { I18nProvider } from '../../i18n';
import { CLAVE_PERSONAJES } from '../../lib/juegos/eleccion';
import type { Vista } from '../../lib/juegos/cuerda';

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}
beforeEach(() => { localStorage.clear(); vi.stubGlobal('PointerEvent', PointerEventFalso); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function Prueba({ vista = 'columnas', onListo = () => {} }: { vista?: Vista; onListo?: () => void }) {
  const [e, elegir] = useEleccionPersonajes();
  return (
    <I18nProvider>
      <ElegirPersonajes eleccion={e} onElegir={elegir} nombres={['Equipo rojo', 'Equipo azul']} vista={vista} reducir onListo={onListo} onVolver={() => {}} />
    </I18nProvider>
  );
}
const rejilla = (equipo: 'Equipo rojo' | 'Equipo azul') => within(screen.getByRole('radiogroup', { name: `Personaje de ${equipo}` }));
const tarjeta = (equipo: 'Equipo rojo' | 'Equipo azul', nombre: string) => rejilla(equipo).getByRole('radio', { name: new RegExp(`^${nombre}`) });
const tocar = (el: Element, id: number, mover = 0) => {
  fireEvent.pointerDown(el, { pointerId: id, clientX: 50, clientY: 50 });
  fireEvent.pointerUp(el, { pointerId: id, clientX: 50, clientY: 50 + mover });
};

describe('Elegir personajes', () => {
  it('de partida, cada equipo lleva el suyo y el del otro sale ocupado', () => {
    render(<Prueba />);
    expect(tarjeta('Equipo rojo', 'Zorro de fuego').getAttribute('aria-checked')).toBe('true');
    expect(tarjeta('Equipo azul', 'Criatura estelar').getAttribute('aria-checked')).toBe('true');
    expect(tarjeta('Equipo rojo', 'Criatura estelar').getAttribute('aria-label')).toBe('Criatura estelar, lo lleva Equipo azul');
    expect(tarjeta('Equipo rojo', 'Criatura estelar').getAttribute('aria-disabled')).toBe('true');
    // Los 17 en cada mitad, sin el pistolero
    expect(rejilla('Equipo rojo').getAllByRole('radio')).toHaveLength(17);
  });

  it('los dos equipos eligen a la vez, cada uno con su dedo, y se recuerda', () => {
    const { unmount } = render(<Prueba />);
    // Dos dedos abajo a la vez y luego los dos arriba
    fireEvent.pointerDown(tarjeta('Equipo rojo', 'Dragón'), { pointerId: 7, clientX: 10, clientY: 10 });
    fireEvent.pointerDown(tarjeta('Equipo azul', 'Lobo de sombra'), { pointerId: 8, clientX: 900, clientY: 10 });
    fireEvent.pointerUp(tarjeta('Equipo rojo', 'Dragón'), { pointerId: 7, clientX: 12, clientY: 11 });
    fireEvent.pointerUp(tarjeta('Equipo azul', 'Lobo de sombra'), { pointerId: 8, clientX: 901, clientY: 12 });
    expect(tarjeta('Equipo rojo', 'Dragón').getAttribute('aria-checked')).toBe('true');
    expect(tarjeta('Equipo azul', 'Lobo de sombra').getAttribute('aria-checked')).toBe('true');
    expect(JSON.parse(localStorage.getItem(CLAVE_PERSONAJES)!)).toEqual(['dragon', 'lobo']);
    unmount();
    render(<Prueba />);
    expect(tarjeta('Equipo rojo', 'Dragón').getAttribute('aria-checked')).toBe('true');
    expect(tarjeta('Equipo azul', 'Lobo de sombra').getAttribute('aria-checked')).toBe('true');
  });

  it('no se puede coger el del otro, ni aunque los dos lo toquen a la vez', () => {
    render(<Prueba />);
    tocar(tarjeta('Equipo rojo', 'Criatura estelar'), 1);
    expect(tarjeta('Equipo rojo', 'Zorro de fuego').getAttribute('aria-checked')).toBe('true');
    // Los dos van al grifo con el mismo gesto: se lo queda el primero que levanta el dedo
    fireEvent.pointerDown(tarjeta('Equipo rojo', 'Grifo'), { pointerId: 3, clientX: 0, clientY: 0 });
    fireEvent.pointerDown(tarjeta('Equipo azul', 'Grifo'), { pointerId: 4, clientX: 0, clientY: 0 });
    fireEvent.pointerUp(tarjeta('Equipo azul', 'Grifo'), { pointerId: 4, clientX: 0, clientY: 0 });
    fireEvent.pointerUp(tarjeta('Equipo rojo', 'Grifo'), { pointerId: 3, clientX: 0, clientY: 0 });
    expect(tarjeta('Equipo azul', 'Grifo').getAttribute('aria-checked')).toBe('true');
    expect(tarjeta('Equipo rojo', 'Zorro de fuego').getAttribute('aria-checked')).toBe('true');
  });

  it('un dedo que desplaza la rejilla no elige; el teclado sí', () => {
    render(<Prueba />);
    tocar(tarjeta('Equipo rojo', 'Ninja'), 1, 40);
    expect(tarjeta('Equipo rojo', 'Ninja').getAttribute('aria-checked')).toBe('false');
    fireEvent.click(tarjeta('Equipo rojo', 'Ninja'), { detail: 0 });
    expect(tarjeta('Equipo rojo', 'Ninja').getAttribute('aria-checked')).toBe('true');
    // El click que sigue a un toque (detail 1) no elige dos veces ni otra cosa
    fireEvent.click(tarjeta('Equipo rojo', 'Mago'), { detail: 1 });
    expect(tarjeta('Equipo rojo', 'Mago').getAttribute('aria-checked')).toBe('false');
  });

  it('cara a cara, la mitad del azul va girada; «¡Listos!» sigue', () => {
    const onListo = vi.fn();
    render(<Prueba vista="cara" onListo={onListo} />);
    expect(screen.getByRole('region', { name: 'Equipo azul' }).classList.contains('girada')).toBe(true);
    expect(screen.getByRole('region', { name: 'Equipo rojo' }).classList.contains('girada')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: '¡Listos!' }), { detail: 1 });
    expect(onListo).toHaveBeenCalledTimes(1);
  });

  it('con el teclado: solo el elegido está en el orden del tabulador y las flechas pasan al siguiente libre', () => {
    render(<Prueba />);
    const tab = (eq: 'Equipo rojo' | 'Equipo azul') => rejilla(eq).getAllByRole('radio').filter(b => b.tabIndex === 0);
    expect(tab('Equipo rojo').map(b => b.getAttribute('data-pj'))).toEqual(['zorro']);
    // Del zorro (6.º) al mago, y del dragón hacia atrás da la vuelta al lobo
    fireEvent.keyDown(tarjeta('Equipo rojo', 'Zorro de fuego'), { key: 'ArrowRight' });
    expect(tarjeta('Equipo rojo', 'Mago').getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(tarjeta('Equipo rojo', 'Mago'));
    fireEvent.keyDown(tarjeta('Equipo rojo', 'Mago'), { key: 'Home' });
    expect(tarjeta('Equipo rojo', 'Dragón').getAttribute('aria-checked')).toBe('true');
    fireEvent.keyDown(tarjeta('Equipo rojo', 'Dragón'), { key: 'ArrowLeft' });
    expect(tarjeta('Equipo rojo', 'Lobo de sombra').getAttribute('aria-checked')).toBe('true');
    // Al final de la lista está el lobo, que ya lleva el rojo: el azul se queda en el patinador
    fireEvent.keyDown(tarjeta('Equipo azul', 'Criatura estelar'), { key: 'End' });
    expect(tarjeta('Equipo azul', 'Patinador').getAttribute('aria-checked')).toBe('true');
    expect(tab('Equipo azul').map(b => b.getAttribute('data-pj'))).toEqual(['patinador']);
  });
});
