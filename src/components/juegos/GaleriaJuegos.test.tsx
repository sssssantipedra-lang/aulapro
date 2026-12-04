// @vitest-environment jsdom
/**
 * La galería de los juegos (26-11-2026): el filtro por área, los juegos que se abren y los «Próximamente» de las áreas
 * que aún no tienen sus dos juegos; y el catálogo, del que sale todo.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within, act } from '@testing-library/react';
import { GaleriaJuegos, VentanaJuegos } from './GaleriaJuegos';
import { I18nProvider } from '../../i18n';
import { AREAS, JUEGOS, previstosEn, saleEn, tarjetasDeGaleria } from '../../lib/juegos/catalogo';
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
    const faltan = AREAS.map(a => [a.id, previstosEn(a.id) - JUEGOS.filter(j => j.area === a.id).length] as const).filter(([, n]) => n > 0);
    expect(pronto.map(x => x.tipo === 'pronto' && [x.area, x.faltan])).toEqual(faltan);
    // (Con todas las áreas completas, ninguno)
    expect(t.findIndex(x => x.tipo === 'pronto')).toBe(pronto.length > 0 ? JUEGOS.length : -1);
    expect(tarjetasDeGaleria('matematicas').every(x => x.tipo === 'juego')).toBe(true);
    const ingles = tarjetasDeGaleria('ingles');
    // Los de inglés y los de otra área que salen también en inglés («El ahorcado»)
    expect(ingles.filter(x => x.tipo === 'juego')).toHaveLength(JUEGOS.filter(j => saleEn(j, 'ingles')).length);
    expect(ingles.filter(x => x.tipo === 'pronto')).toHaveLength(JUEGOS.filter(j => j.area === 'ingles').length < previstosEn('ingles') ? 1 : 0);
  });

  it('un juego de dos áreas sale en las dos, una vez con «Todas», y solo cuenta en su área principal', () => {
    const puzle = JUEGOS.find(j => j.id === 'puzle')!;
    expect(puzle.area).toBe('castellano');
    expect(saleEn(puzle, 'valenciano')).toBe(true);
    expect(tarjetasDeGaleria('todas').filter(x => x.tipo === 'juego' && x.juego.id === 'puzle')).toHaveLength(1);
    const va = tarjetasDeGaleria('valenciano');
    expect(va.some(x => x.tipo === 'juego' && x.juego.id === 'puzle' && x.area === 'valenciano')).toBe(true);
    // Puzlabras no tapa el hueco de un juego previsto en Valenciano (con «Encaixa!» y «Caça l'error», ya no queda ninguno)
    const faltanVa = previstosEn('valenciano') - JUEGOS.filter(j => j.area === 'valenciano').length;
    if (faltanVa > 0) expect(va.find(x => x.tipo === 'pronto')).toMatchObject({ faltan: faltanVa });
    else expect(va.find(x => x.tipo === 'pronto')).toBeUndefined();
    expect(JUEGOS.filter(j => j.area === 'valenciano').map(j => j.id)).not.toContain('puzle');
    // En Lengua castellana, con «El tren de las frases» (2-12-2026) y «El ahorcado» (3-12-2026), están los cuatro previstos: sin «Próximamente»
    expect(tarjetasDeGaleria('castellano').find(x => x.tipo === 'pronto')).toBeUndefined();
  });

  it('«El ahorcado» (3-12-2026) cuenta en Lengua castellana y sale también en Valenciano y en Inglés, con los cinco tramos', () => {
    const j = JUEGOS.find(x => x.id === 'ahorcado')!;
    expect(j.area).toBe('castellano');
    expect(saleEn(j, 'valenciano')).toBe(true);
    expect(saleEn(j, 'ingles')).toBe(true);
    expect(saleEn(j, 'matematicas')).toBe(false);
    expect(tarjetasDeGaleria('todas').filter(x => x.tipo === 'juego' && x.juego.id === 'ahorcado')).toHaveLength(1);
    for (const area of ['castellano', 'valenciano', 'ingles'] as const) {
      expect(tarjetasDeGaleria(area).some(x => x.tipo === 'juego' && x.juego.id === 'ahorcado' && x.area === area), area).toBe(true);
    }
    // No tapa el hueco de un juego previsto en Valenciano ni en Inglés
    expect(JUEGOS.filter(x => x.area === 'valenciano' || x.area === 'ingles').map(x => x.id)).not.toContain('ahorcado');
    expect(previstosEn('castellano')).toBe(JUEGOS.filter(x => x.area === 'castellano').length);
  });

  it('la galería abre «El ahorcado» desde Valenciano con su área', () => {
    const onJugar = vi.fn();
    render(<I18nProvider><GaleriaJuegos onJugar={onJugar} /></I18nProvider>);
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Área' })).getByRole('radio', { name: 'Valenciano' }));
    fireEvent.click(screen.getByRole('button', { name: /El ahorcado/ }));
    expect(onJugar).toHaveBeenCalledWith(expect.objectContaining({ id: 'ahorcado' }), 'valenciano');
  });
});

describe('la galería', () => {
  it('filtra por área, abre un juego y los «Próximamente» no se pueden abrir', () => {
    const onJugar = vi.fn();
    render(<I18nProvider><GaleriaJuegos onJugar={onJugar} /></I18nProvider>);
    const filtro = within(screen.getByRole('radiogroup', { name: 'Área' }));
    expect(filtro.getAllByRole('radio').map(r => r.textContent)).toEqual(['Todas', 'Matemáticas', 'Lengua castellana', 'Valenciano', 'Inglés', 'Ciencias']);
    fireEvent.click(screen.getByRole('button', { name: /La recta numérica/ }));
    expect(onJugar).toHaveBeenCalledWith(expect.objectContaining({ id: 'recta' }), null);
    const conFalta = AREAS.filter(a => JUEGOS.filter(j => j.area === a.id).length < previstosEn(a.id)).length;
    expect(screen.queryAllByText('Próximamente')).toHaveLength(conFalta);
    fireEvent.click(filtro.getByRole('radio', { name: 'Inglés' }));
    expect(screen.queryByRole('button', { name: /Tirar de la cuerda/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Monstruos glotones/ })).toBeTruthy();
    // Con sus dos juegos (desde «El avión de las frases», 1-12-2026), inglés ya no tiene hueco «Próximamente»
    const faltanIngles = JUEGOS.filter(j => j.area === 'ingles').length < previstosEn('ingles');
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
