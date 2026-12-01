// @vitest-environment jsdom
/**
 * La galería de los juegos (26-11-2026): el filtro por área, los juegos que se abren y los «Próximamente» de las áreas
 * que aún no tienen sus dos juegos; y el catálogo, del que sale todo.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within, act } from '@testing-library/react';
import { GaleriaJuegos, VentanaJuegos } from './GaleriaJuegos';
import { I18nProvider } from '../../i18n';
import { AREAS, JUEGOS, POR_AREA, tarjetasDeGaleria } from '../../lib/juegos/catalogo';
import { guardarEleccion } from '../../lib/juegos/eleccion';

afterEach(() => { cleanup(); localStorage.clear(); });

describe('el catálogo', () => {
  it('cada juego tiene un id único, un área que existe, tramos y su componente', () => {
    expect(new Set(JUEGOS.map(j => j.id)).size).toBe(JUEGOS.length);
    for (const j of JUEGOS) {
      expect(AREAS.some(a => a.id === j.area)).toBe(true);
      expect(j.tramos.length).toBeGreaterThan(0);
      expect(typeof j.cargar).toBe('function');
    }
  });
  it('con todas las áreas, primero los juegos y después un «Próximamente» por cada juego que falta', () => {
    const t = tarjetasDeGaleria('todas');
    expect(t.filter(x => x.tipo === 'juego')).toHaveLength(JUEGOS.length);
    // Una tarjeta «Próximamente» por área a la que le faltan juegos, con cuántos
    const pronto = t.filter(x => x.tipo === 'pronto');
    // (Se calcula del catálogo: cada juego nuevo quita un «Próximamente» de su área)
    const faltan = AREAS.map(a => [a.id, POR_AREA - JUEGOS.filter(j => j.area === a.id).length] as const).filter(([, n]) => n > 0);
    expect(pronto.map(x => x.tipo === 'pronto' && [x.area, x.faltan])).toEqual(faltan);
    expect(t.findIndex(x => x.tipo === 'pronto')).toBe(JUEGOS.length);
    expect(tarjetasDeGaleria('matematicas').every(x => x.tipo === 'juego')).toBe(true);
    const ingles = tarjetasDeGaleria('ingles');
    expect(ingles.filter(x => x.tipo === 'juego')).toHaveLength(JUEGOS.filter(j => j.area === 'ingles').length);
    expect(ingles.filter(x => x.tipo === 'pronto')).toHaveLength(JUEGOS.filter(j => j.area === 'ingles').length < POR_AREA ? 1 : 0);
  });
});

describe('la galería', () => {
  it('filtra por área, abre un juego y los «Próximamente» no se pueden abrir', () => {
    const onJugar = vi.fn();
    render(<I18nProvider><GaleriaJuegos onJugar={onJugar} /></I18nProvider>);
    const filtro = within(screen.getByRole('radiogroup', { name: 'Área' }));
    expect(filtro.getAllByRole('radio').map(r => r.textContent)).toEqual(['Todas', 'Matemáticas', 'Lengua castellana', 'Valenciano', 'Inglés', 'Ciencias']);
    fireEvent.click(screen.getByRole('button', { name: /La recta numérica/ }));
    expect(onJugar).toHaveBeenCalledWith(expect.objectContaining({ id: 'recta' }));
    const conFalta = AREAS.filter(a => JUEGOS.filter(j => j.area === a.id).length < POR_AREA).length;
    expect(screen.getAllByText('Próximamente')).toHaveLength(conFalta);
    fireEvent.click(filtro.getByRole('radio', { name: 'Inglés' }));
    expect(screen.queryByRole('button', { name: /Tirar de la cuerda/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Monstruos glotones/ })).toBeTruthy();
    // Con sus dos juegos (desde «El avión de las frases», 1-12-2026), inglés ya no tiene hueco «Próximamente»
    const faltanIngles = JUEGOS.filter(j => j.area === 'ingles').length < POR_AREA;
    expect(screen.queryAllByText('Próximamente')).toHaveLength(faltanIngles ? 1 : 0);
    if (faltanIngles) expect(screen.getByText('Un juego nuevo de esta área, para todos los cursos.')).toBeTruthy();
    else expect(screen.getByRole('button', { name: /El avión de las frases/ })).toBeTruthy();
    // El filtro se recuerda en el dispositivo
    expect(localStorage.getItem('aulapro_juegos_area')).toBe('ingles');
  });

  it('en una ventana (la pizarra) se cierra con la X y con Escape', () => {
    const onCerrar = vi.fn();
    render(<I18nProvider><VentanaJuegos onJugar={vi.fn()} onCerrar={onCerrar} /></I18nProvider>);
    expect(screen.getByRole('dialog', { name: 'Juegos para la clase' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onCerrar).toHaveBeenCalledTimes(2);
  });
});

describe('la portada de «La recta numérica»', () => {
  it('enseña los personajes elegidos y se pone al día al elegir otros sin desmontarse (el juego se abre encima)', () => {
    const { container } = render(<I18nProvider><GaleriaJuegos onJugar={() => {}} /></I18nProvider>);
    const pjs = () => [...container.querySelectorAll('.jg-recta-m .pj')].map(x => x.getAttribute('data-personaje'));
    expect(pjs()).toEqual(['zorro', 'criatura']);
    act(() => { guardarEleccion(['dragon', 'lobo']); });
    expect(pjs()).toEqual(['dragon', 'lobo']);
  });
});
