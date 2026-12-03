// @vitest-environment jsdom
/**
 * El personaje animado de los juegos (30-11-2026): la tira que toca en cada pose, su tamaño, el espejo, la tristeza
 * hecha por código, «reducir movimiento» y la precarga.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { Personaje } from './Personaje';
import { personajePorId, precargarPersonaje } from '../../lib/juegos/personajes';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const tira = (c: HTMLElement) => c.querySelector('img.pj-tira') as HTMLImageElement;
const raiz = (c: HTMLElement) => c.querySelector('.pj') as HTMLElement;

describe('Personaje', () => {
  it('corre con su tira, que mide un fotograma por cada uno y avanza a saltos', () => {
    const { container } = render(<Personaje id="zorro" pose="carrera" alto={120} reducir={false} />);
    const z = personajePorId('zorro')!;
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/zorro/carrera.webp');
    expect(tira(container).style.width).toBe(`${z.carrera.fotogramas * 100}%`);
    expect(tira(container).style.animation).toContain(`steps(${z.carrera.fotogramas}, jump-none)`);
    expect(tira(container).style.animation).toContain('infinite');
    expect(raiz(container).style.getPropertyValue('--pj-h')).toBe('120px');
    expect(raiz(container).style.getPropertyValue('--pj-ar')).toBe(`${z.ancho} / ${z.alto}`);
    // Mira a la derecha salvo que se pida lo contrario
    expect(container.querySelector('.pj-giro.izq')).toBeNull();
  });

  it('mira a la izquierda con un espejo y quieto no se anima', () => {
    const { container } = render(<Personaje id="lobo" pose="quieto" alto="10vmin" mirando="izquierda" reducir={false} />);
    expect(container.querySelector('.pj-giro.izq')).toBeTruthy();
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/lobo/quieto.webp');
    expect(tira(container).style.animation).toBe('');
    expect(raiz(container).style.getPropertyValue('--pj-h')).toBe('10vmin');
  });

  it('triste: el quieto, encogido por código', () => {
    const { container } = render(<Personaje id="dragon" pose="triste" alto={100} reducir={false} />);
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/dragon/quieto.webp');
    expect(container.querySelector('.pj-cuerpo.triste')).toBeTruthy();
  });

  it('celebra con su acción si la tiene; si no, da saltitos', () => {
    const con = render(<Personaje id="ninja" pose="celebra" alto={100} reducir={false} />);
    expect(tira(con.container).getAttribute('src')).toBe('juegos/personajes/ninja/accion.webp');
    expect(tira(con.container).style.animation).toContain('both');
    con.unmount();
    const sin = render(<Personaje id="caballero" pose="celebra" alto={100} reducir={false} />);
    expect(personajePorId('caballero')!.accion).toBeNull();
    expect(tira(sin.container).getAttribute('src')).toBe('juegos/personajes/caballero/quieto.webp');
    expect(sin.container.querySelector('.pj-cuerpo.salta')).toBeTruthy();
  });

  it('con «reducir movimiento», siempre quieto (y triste sigue triste)', () => {
    const { container, rerender } = render(<Personaje id="ninja" pose="carrera" alto={100} reducir />);
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/ninja/quieto.webp');
    rerender(<Personaje id="ninja" pose="celebra" alto={100} reducir />);
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/ninja/quieto.webp');
    expect(container.querySelector('.pj-cuerpo.salta')).toBeNull();
    rerender(<Personaje id="ninja" pose="triste" alto={100} reducir />);
    expect(container.querySelector('.pj-cuerpo.triste')).toBeTruthy();
  });

  it('un id que no existe pinta el de partida', () => {
    const { container } = render(<Personaje id="pistolero" pose="quieto" alto={100} reducir={false} />);
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/zorro/quieto.webp');
  });

  it('precarga sus tiras una sola vez, y la acción solo si se pide', () => {
    const pedidas: string[] = [];
    vi.stubGlobal('Image', class { decoding = ''; set src(v: string) { pedidas.push(v); } });
    precargarPersonaje('grifo');
    precargarPersonaje('grifo');
    expect(pedidas).toEqual(['juegos/personajes/grifo/quieto.webp', 'juegos/personajes/grifo/carrera.webp']);
    precargarPersonaje('grifo', true);
    expect(pedidas.slice(2)).toEqual(['juegos/personajes/grifo/accion.webp']);
    precargarPersonaje('explorador', true);
    expect(pedidas.slice(3)).toEqual(['juegos/personajes/explorador/quieto.webp', 'juegos/personajes/explorador/carrera.webp']);
  });

  it('una acción de un solo fotograma no sirve para celebrar: da saltitos', () => {
    expect(personajePorId('mecanico')!.accion!.fotogramas).toBe(1);
    const { container } = render(<Personaje id="mecanico" pose="celebra" alto={100} reducir={false} />);
    expect(tira(container).getAttribute('src')).toBe('juegos/personajes/mecanico/quieto.webp');
    expect(container.querySelector('.pj-cuerpo.salta')).toBeTruthy();
  });

  it('al repetir la celebración no vuelve a montar la imagen: alterna la animación', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<Personaje id="ninja" pose="celebra" alto={100} reducir={false} />);
      const antes = tira(container);
      expect(antes.style.animation.startsWith('pj-tira ')).toBe(true);
      // La acción del ninja (2 fotogramas a 8 por segundo) y la pausa: algo menos de un segundo por vuelta
      act(() => { vi.advanceTimersByTime(1000); });
      expect(tira(container)).toBe(antes);
      expect(tira(container).style.animation.startsWith('pj-tira-otra ')).toBe(true);
      act(() => { vi.advanceTimersByTime(1000); });
      expect(tira(container).style.animation.startsWith('pj-tira ')).toBe(true);
    } finally { vi.useRealTimers(); }
  });
});
