// @vitest-environment jsdom
/**
 * Leer en voz alta (30-11-2026): la voz de cada idioma (en valenciano, la que lo dice antes que la de catalán central;
 * en inglés, la británica), sin voz no hay casilla y nada falla, y `decir` lee con la voz elegida.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { decir, elegirVoz, hayVoz, useVoz, type VozDisponible } from './voz';

const V = (lang: string, name = lang, localService = true): VozDisponible => ({ lang, name, localService });

afterEach(() => { vi.unstubAllGlobals(); });

describe('la voz de los juegos', () => {
  it('elige la voz de la variante buscada y, si no, una de la lengua; sin ninguna de la lengua, nada', () => {
    const voces = [V('en-US'), V('en-GB', 'Daniel'), V('es-MX'), V('es-ES'), V('ca-ES', 'Montserrat'), V('fr-FR')];
    expect(elegirVoz(voces, 'en')?.lang).toBe('en-GB');
    expect(elegirVoz(voces, 'es')?.lang).toBe('es-ES');
    expect(elegirVoz(voces, 'va')?.name).toBe('Montserrat');
    expect(elegirVoz([V('en-US')], 'en')?.lang).toBe('en-US');
    expect(elegirVoz([V('fr-FR'), V('de-DE')], 'es')).toBeNull();
    expect(elegirVoz([], 'en')).toBeNull();
    // En valenciano, la que dice valenciano antes que la de catalán central; la del dispositivo antes que la de la red
    expect(elegirVoz([V('ca-ES', 'Central'), V('ca-ES-valencia', 'Valenciana')], 'va')?.name).toBe('Valenciana');
    expect(elegirVoz([V('es-ES', 'Red', false), V('es-ES', 'Local', true)], 'es')?.name).toBe('Local');
    expect(elegirVoz([V('es_ES', 'Guion bajo')], 'es')?.name).toBe('Guion bajo');
  });

  it('sin `speechSynthesis` no hay voz y leer no hace nada', () => {
    vi.stubGlobal('speechSynthesis', undefined);
    expect(hayVoz('es')).toBe(false);
    expect(decir('gato', 'es')).toBe(false);
    const { result } = renderHook(() => useVoz('es'));
    expect(result.current.disponible).toBe(false);
  });

  it('con voz: la casilla sale cuando llegan las voces y se lee con la voz elegida', () => {
    let voces: VozDisponible[] = [];
    const oyentes: (() => void)[] = [];
    const habladas: { text: string; voice: unknown; lang: string }[] = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; voice: unknown = null; lang = ''; rate = 1; constructor(t: string) { this.text = t; } });
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => voces, cancel: vi.fn(), speak: (u: { text: string; voice: unknown; lang: string }) => habladas.push(u),
      addEventListener: (_: string, f: () => void) => oyentes.push(f), removeEventListener: vi.fn(),
    });
    const { result } = renderHook(() => useVoz('en'));
    expect(result.current.disponible).toBe(false);
    voces = [V('en-GB', 'Daniel')];
    act(() => oyentes.forEach(f => f()));
    expect(result.current.disponible).toBe(true);
    act(() => result.current.decir('umbrella'));
    expect(habladas).toHaveLength(1);
    expect(habladas[0]).toMatchObject({ text: 'umbrella', lang: 'en-GB' });
    expect(decir('  ', 'en')).toBe(false);
  });

  it('no pregunta las voces al navegador en cada pintado: se guardan hasta que el navegador avisa de un cambio', () => {
    const getVoices = vi.fn(() => [V('en-GB', 'Daniel')]);
    vi.stubGlobal('speechSynthesis', { getVoices, cancel: vi.fn(), speak: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const { result, rerender } = renderHook(() => useVoz('en'));
    for (let k = 0; k < 20; k++) rerender();
    expect(result.current.disponible).toBe(true);
    expect(getVoices.mock.calls.length).toBeLessThanOrEqual(2);
  });
});
