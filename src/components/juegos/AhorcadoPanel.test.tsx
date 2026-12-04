// @vitest-environment jsdom
/**
 * La tarjeta «La palabra» de «El ahorcado» (rehecho el 4-12-2026): la regla no parte sus terminaciones con guion
 * («-ivo e -iva»: el navegador dejaba «-» al final de una línea y «iva» en la siguiente), el punt volat de la ela
 * geminada sale como casilla que sale sola, y el botón dice lo que viene: «Siguiente», «Ver el resumen» u «Otra palabra».
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { I18nProvider } from '../../i18n';
import { TarjetaLaPalabra } from './AhorcadoPanel';
import { nuevaPartidaAhorcado, reducirAhorcado, type PartidaAhorcado } from '../../lib/juegos/ahorcado';
import { bancoAhorcado, textoRegla } from '../../lib/juegos/bancos/ahorcado';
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

/** Una partida del modo de la definición con esa palabra, ya resuelta. */
function resuelta(it: EntradaAhorcado, palabras = 5): PartidaAhorcado {
  const p = nuevaPartidaAhorcado({ modo: 'definicion', lengua: it.lengua, tramo: it.tramo, items: [it], palabras, fallosPermitidos: 8, semilla: 7 });
  return reducirAhorcado(p, { tipo: 'resolver', texto: it.palabra });
}

const pintar = (p: PartidaAhorcado) => render(
  <I18nProvider><TarjetaLaPalabra p={p} idiomaRegla="es" minusculas={false} decir={null} on={() => {}} /></I18nProvider>,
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

  it('el botón dice lo que viene', () => {
    const it0 = buscar('es', () => true);
    pintar(resuelta(it0, 5));
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeTruthy();
    cleanup();
    pintar(resuelta(it0, 1));
    expect(screen.getByRole('button', { name: 'Ver el resumen' })).toBeTruthy();
    cleanup();
    const escrita = reducirAhorcado(
      reducirAhorcado(nuevaPartidaAhorcado({ modo: 'escrita', lengua: 'es', tramo: 'p34', fallosPermitidos: 8, semilla: 3 }), { tipo: 'nuevaPalabraEscrita', palabra: 'sol' }),
      { tipo: 'resolver', texto: 'sol' },
    );
    pintar(escrita);
    expect(screen.getByRole('button', { name: 'Otra palabra' })).toBeTruthy();
    expect(screen.getByText('¡Resuelta!')).toBeTruthy();
  });
});
