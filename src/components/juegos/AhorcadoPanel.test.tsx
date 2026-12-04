// @vitest-environment jsdom
/**
 * La tarjeta «La palabra» de «El ahorcado» (3-12-2026, tras jugarlo en el navegador): la regla no parte sus
 * terminaciones con guion («-ivo e -iva»: el navegador dejaba «-» al final de una línea y «iva» en la siguiente), y el
 * punt volat de la ela geminada se ve en la tarjeta blanca (salía en blanco sobre blanco).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { I18nProvider } from '../../i18n';
import { TarjetaLaPalabra } from './AhorcadoPanel';
import { nuevaPartidaAhorcado, type EquipoAhorcado } from '../../lib/juegos/ahorcado';
import { bancoAhorcado, textoRegla } from '../../lib/juegos/bancos/ahorcado';
import { itemsDe } from '../../lib/juegos/bancos';
import type { EntradaAhorcado, LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import type { Tramo } from '../../lib/juegos/tramos';

afterEach(cleanup);

const TRAMOS: Tramo[] = ['p34', 'p56', 'e12', 'e34'];

function buscar(lengua: LenguaAhorcado, si: (e: EntradaAhorcado) => boolean): EntradaAhorcado {
  for (const t of TRAMOS) {
    const e = bancoAhorcado(lengua, t).find(si);
    if (e) return e;
  }
  throw new Error('No hay ninguna palabra así en el banco');
}

/** Un equipo con la palabra ya resuelta. */
function resuelta(it: EntradaAhorcado): EquipoAhorcado {
  const items = itemsDe(bancoAhorcado(it.lengua, it.tramo), it.tramo, 'mezcla');
  const p = nuevaPartidaAhorcado({ lengua: it.lengua, tramo: it.tramo, items, semilla: 7, palabras: 5, globos: 6, vistos: [], revancha: [] });
  return { ...p.equipos[0], item: it, estado: 'resuelta', probadas: [], falladas: [], puntosPalabra: 6 };
}

const pintar = (e: EquipoAhorcado) => render(
  <I18nProvider><TarjetaLaPalabra e={e} idiomaRegla="es" minusculas={false} decir={null} /></I18nProvider>,
);

describe('La tarjeta «La palabra»', () => {
  it('no parte las terminaciones con guion de la regla', () => {
    const it0 = buscar('es', e => !!e.regla && /\s-\p{L}/u.test(textoRegla('es', e.regla, 'es') ?? ''));
    const { container } = pintar(resuelta(it0));
    const regla = container.querySelector('.ah-t-regla')!;
    expect(regla.textContent).toBe(textoRegla('es', it0.regla!, 'es'));
    const juntas = [...regla.querySelectorAll('.ah-sin-corte')].map(x => x.textContent);
    expect(juntas.length).toBeGreaterThan(0);
    for (const x of juntas) expect(x).toMatch(/^-\p{L}+$/u);
  });

  it('enseña el punt volat de la ela geminada como casilla que sale sola', () => {
    const it0 = buscar('va', e => e.palabra.includes('·'));
    const { container } = pintar(resuelta(it0));
    const solas = [...container.querySelectorAll('.ah-tarjeta .ah-casilla.sola')].map(x => x.textContent);
    expect(solas).toContain('·');
  });
});
