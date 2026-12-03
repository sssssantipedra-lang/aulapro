// @vitest-environment jsdom
/**
 * El bucle de los juegos (30-11-2026): el tiempo de juego no corre en pausa ni con la pestaña oculta, no da saltos y
 * se reinicia con cada partida.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { MAX_PASO, avanzarReloj, pararReloj, relojNuevo, useBucle } from './useBucle';

afterEach(() => { vi.unstubAllGlobals(); });

describe('el reloj de juego', () => {
  it('suma lo que pasa entre fotogramas, como mucho MAX_PASO, y al parar no cuenta lo parado', () => {
    let r = relojNuevo();
    r = avanzarReloj(r, 1000);
    expect(r.ahora).toBe(0);
    r = avanzarReloj(r, 1016);
    r = avanzarReloj(r, 1032);
    expect(r.ahora).toBe(32);
    r = avanzarReloj(r, 5000);
    expect(r.ahora).toBe(32 + MAX_PASO);
    r = pararReloj(r);
    r = avanzarReloj(r, 90_000);
    r = avanzarReloj(r, 90_020);
    expect(r.ahora).toBe(32 + MAX_PASO + 20);
  });
});

describe('useBucle', () => {
  it('da el tiempo de juego en cada fotograma mientras está activo, y nada en pausa', () => {
    const cola: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { cola.push(f); return cola.length; });
    vi.stubGlobal('cancelAnimationFrame', () => { cola.length = 0; });
    const ticks: number[] = [];
    const fotograma = (t: number) => { const f = cola.shift(); f?.(t); };
    const { rerender, result } = renderHook(({ activo }) => useBucle(a => ticks.push(a), activo), { initialProps: { activo: true } });
    fotograma(100); fotograma(116); fotograma(150);
    expect(ticks).toEqual([0, 16, 50]);
    expect(result.current()).toBe(50);
    rerender({ activo: false });
    expect(cola).toHaveLength(0);
    rerender({ activo: true });
    fotograma(10_000); fotograma(10_010);
    expect(ticks.slice(-2)).toEqual([50, 60]);
  });
});
