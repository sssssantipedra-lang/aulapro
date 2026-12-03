// @vitest-environment jsdom
/**
 * Los sonidos de los juegos (30-11-2026): todos los efectos tienen sus notas o su ruido, suenan sin romperse y se
 * callan con el silencio o sin audio.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { EFECTOS, NOTAS, sonarEfecto } from './efectos';

afterEach(() => { vi.unstubAllGlobals(); });

/** Un Web Audio de mentira: cuenta osciladores y ruidos. */
function audioFalso() {
  const cuenta = { osc: 0, ruido: 0 };
  const param = () => ({ setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const nodo = () => ({ connect: vi.fn(), start: vi.fn(), stop: vi.fn() });
  class Ctx {
    state = 'running'; currentTime = 0; sampleRate = 8000; destination = {};
    createOscillator() { cuenta.osc++; return { ...nodo(), type: '', frequency: param() }; }
    createGain() { return { ...nodo(), gain: param() }; }
    createBuffer(_c: number, n: number) { return { getChannelData: () => new Float32Array(n) }; }
    createBufferSource() { cuenta.ruido++; return { ...nodo(), buffer: null }; }
    createBiquadFilter() { return { ...nodo(), type: '', frequency: param() }; }
    resume() { return Promise.resolve(); }
  }
  vi.stubGlobal('AudioContext', Ctx);
  return cuenta;
}

describe('los efectos', () => {
  it('cada efecto suena con notas o con ruido; los nuevos están todos', () => {
    for (const e of ['acierto', 'fallo', 'tambor', 'salpicadura', 'nam', 'escupir', 'pop', 'campana', 'silbato', 'turbo'] as const) expect(EFECTOS).toContain(e);
    for (const e of EFECTOS) expect(NOTAS[e].hz.length > 0 || !!NOTAS[e].ruido, e).toBe(true);
  });

  it('suena sin romperse; en silencio o sin audio, nada', () => {
    expect(() => sonarEfecto('tambor', false)).not.toThrow();
    const c = audioFalso();
    // El contexto ya creado en otra prueba puede ser otro: se mira que no falle y que el silencio no cree nada
    for (const e of EFECTOS) expect(() => sonarEfecto(e, false)).not.toThrow();
    const antes = { ...c };
    sonarEfecto('salpicadura', true);
    expect(c).toEqual(antes);
  });
});
