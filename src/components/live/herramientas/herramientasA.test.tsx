// @vitest-environment jsdom
/**
 * Las herramientas en ventana del grupo A (7-12-2026): cada una se monta, responde a lo esencial y guarda su estado
 * con `usePersistido`.
 */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { Suspense, type ComponentType } from 'react';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { I18nProvider } from '../../../i18n';
import RectaNumerica from './RectaNumerica';
import MarcoDeDiez from './MarcoDeDiez';
import TablaDel100 from './TablaDel100';
import Abaco from './Abaco';
import RelojAgujas from './RelojAgujas';
import Geoplano from './Geoplano';
import { HERRAMIENTAS_A, RECURSOS_A } from './grupoA';
import type { PropsHerramienta } from './tipos';
import { claveDatos } from '../../../lib/pizarraAula';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const montar = (C: ComponentType<PropsHerramienta>, uid = 'x-1') =>
  render(<I18nProvider><C uid={uid} tono="oscuro" /></I18nProvider>);
const boton = (nombre: string | RegExp) => screen.getByRole('button', { name: nombre });

describe('recta numérica', () => {
  it('tocar la recta pone un marcador, «Saltos» dibuja los saltos y se puede quitar', () => {
    const { container } = montar(RectaNumerica);
    const svg = container.querySelector('svg.hta-toca')!;
    fireEvent.pointerDown(svg, { pointerId: 1, button: 0, pointerType: 'touch' });
    fireEvent.pointerUp(svg, { pointerId: 1 });
    expect(screen.getAllByRole('slider').length).toBe(1);
    // Del 0 al 20 y en jsdom el toque cae en medio: el 10
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('10');
    fireEvent.click(boton('Añadir un marcador'));
    expect(screen.getAllByRole('slider').length).toBe(2);
    fireEvent.click(boton('Saltos entre marcadores'));
    expect(container.textContent).toContain('+1');
    fireEvent.click(boton('Quitar los marcadores'));
    expect(screen.queryAllByRole('slider').length).toBe(0);
  });
  it('el marcador se mueve con las flechas y se borra con Supr', () => {
    montar(RectaNumerica);
    fireEvent.click(boton('Añadir un marcador'));
    const m = screen.getByRole('slider');
    fireEvent.keyDown(m, { key: 'ArrowRight' });
    expect(m.getAttribute('aria-valuetext')).toBe('11');
    fireEvent.keyDown(m, { key: 'Delete' });
    expect(screen.queryAllByRole('slider').length).toBe(0);
  });
  it('«Ocultar los números» quita los números de las marcas', () => {
    const { container } = montar(RectaNumerica);
    expect(container.querySelectorAll('svg text').length).toBeGreaterThan(5);
    fireEvent.click(boton('Ocultar los números'));
    expect(container.querySelectorAll('svg text').length).toBe(0);
  });
  it('en los ajustes se pasa a fracciones', () => {
    const { container } = montar(RectaNumerica);
    fireEvent.click(boton('Ajustes de la recta'));
    fireEvent.click(boton('Fracciones'));
    expect(container.textContent).toContain('4');
    expect(JSON.parse(localStorage.getItem(claveDatos('x-1', 'recta'))!).cfg.modo).toBe('fraccion');
  });
});

describe('marco de diez', () => {
  it('pone fichas de dos colores y cuenta', () => {
    const { container } = montar(MarcoDeDiez);
    fireEvent.click(boton('Casilla 1: vacía'));
    fireEvent.click(boton('Casilla 2: vacía'));
    fireEvent.click(boton('Fichas amarillas'));
    fireEvent.click(boton('Casilla 3: vacía'));
    expect(boton('Casilla 3: ficha amarilla')).toBeTruthy();
    expect(container.textContent).toContain('2 + 1 = 3');
    fireEvent.click(boton('Ocultar el recuento'));
    expect(container.textContent).not.toContain('2 + 1 = 3');
    fireEvent.click(boton('¿Cuántas hay?'));
    expect(container.textContent).toContain('2 + 1 = 3');
  });
  it('dos marcos y vaciar', () => {
    montar(MarcoDeDiez);
    expect(screen.queryByRole('button', { name: 'Casilla 20: vacía' })).toBeNull();
    fireEvent.click(boton('Dos marcos de diez'));
    fireEvent.click(boton('Casilla 20: vacía'));
    fireEvent.click(boton('Vaciar el marco'));
    expect(boton('Casilla 20: vacía')).toBeTruthy();
  });
});

describe('tabla del 100', () => {
  it('tiene cien casillas, pinta y resalta múltiplos', () => {
    const { container } = montar(TablaDel100);
    const tabla = screen.getByRole('group', { name: 'Tabla del 100' });
    expect(within(tabla).getAllByRole('button').length).toBe(100);
    fireEvent.click(within(tabla).getByRole('button', { name: '7' }));
    expect((within(tabla).getByRole('button', { name: '7' }) as HTMLElement).style.background).not.toBe('');
    fireEvent.change(screen.getByRole('combobox', { name: 'Múltiplos de…' }), { target: { value: '5' } });
    expect(container.querySelectorAll('.hta-multiplo').length).toBe(20);
  });
  it('oculta los números y tocar destapa uno', () => {
    montar(TablaDel100);
    fireEvent.click(boton('Ocultar los números'));
    expect(screen.queryByRole('button', { name: '42' })).toBeNull();
    fireEvent.click(boton('Casilla oculta 42'));
    expect(boton('42')).toBeTruthy();
  });
});

describe('ábaco', () => {
  it('añade cuentas, lleva al llegar a diez y enseña el número', () => {
    const { container } = montar(Abaco);
    const mas = boton('Añadir una cuenta a las unidades');
    for (let i = 0; i < 10; i++) fireEvent.click(mas);
    expect(container.textContent).toContain('10');
    fireEvent.click(boton(/^Llevar:/));
    expect(container.querySelector('.hta-cifra')!.textContent).toBe('10');
    expect(boton('Añadir una cuenta a las unidades (hay 0)')).toBeTruthy();
    fireEvent.click(boton('Ocultar el número'));
    expect(boton('¿Qué número es?')).toBeTruthy();
  });
  it('cambia el número de varillas entre 3 y 6', () => {
    const { container } = montar(Abaco);
    expect(container.querySelectorAll('.hta-varilla').length).toBe(4);
    fireEvent.click(boton('Una varilla más'));
    fireEvent.click(boton('Una varilla más'));
    expect(container.querySelectorAll('.hta-varilla').length).toBe(6);
    expect((boton('Una varilla más') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('reloj de agujas', () => {
  it('enseña la hora, la mueve con el teclado y cambia a 24 horas', () => {
    const { container } = montar(RelojAgujas);
    fireEvent.click(boton('¿Qué hora es?'));
    expect(container.textContent).toContain('10:10 de la mañana');
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Aguja de los minutos' }), { key: 'ArrowRight', shiftKey: true });
    expect(container.textContent).toContain('10:15');
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Aguja de las horas' }), { key: 'ArrowRight' });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Aguja de las horas' }), { key: 'ArrowRight' });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Aguja de las horas' }), { key: 'ArrowRight' });
    fireEvent.click(boton('Formato de 24 horas'));
    expect(container.textContent).toContain('13:15');
  });
  it('«Hora al azar» cambia la hora y la esconde', () => {
    const { container } = montar(RelojAgujas);
    fireEvent.click(boton('Hora al azar'));
    expect(boton('¿Qué hora es?')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(claveDatos('x-1', 'reloj'))!).total).not.toBe(610);
    fireEvent.click(boton('Quitar los números de la esfera'));
    expect(container.querySelectorAll('svg text').length).toBe(0);
  });
});

describe('geoplano', () => {
  it('tiende una goma, la cierra y da sus medidas', () => {
    const { container } = montar(Geoplano);
    const c = (f: number, k: number) => boton(new RegExp(`^Clavija de la fila ${f}, columna ${k}`));
    fireEvent.click(c(1, 1));
    fireEvent.click(c(1, 3));
    fireEvent.click(c(3, 3));
    fireEvent.click(c(3, 1));
    fireEvent.click(boton('Clavija de la fila 1, columna 1: cierra la goma'));
    expect(container.querySelectorAll('polygon').length).toBe(1);
    fireEvent.click(boton('Ver el perímetro y el área'));
    expect(container.textContent).toContain('Perímetro: 8 u · Área: 4 u²');
    fireEvent.click(boton('Deshacer la última goma'));
    expect(container.querySelectorAll('polygon').length).toBe(0);
  });
  it('cambia el tamaño de la rejilla', () => {
    montar(Geoplano);
    fireEvent.change(screen.getByRole('combobox', { name: 'Tamaño del geoplano' }), { target: { value: '5' } });
    expect(screen.getAllByRole('button', { name: /^Clavija/ }).length).toBe(25);
  });
});

describe('registro del grupo A', () => {
  it('cada herramienta tiene su recurso en el menú y se carga', async () => {
    expect(HERRAMIENTAS_A.map(h => h.id)).toEqual(['recta', 'marco10', 'tabla100', 'abaco', 'relojAgujas', 'geoplano']);
    for (const h of HERRAMIENTAS_A) {
      expect(RECURSOS_A.some(r => r.que.clase === 'ventana' && r.que.tipo === h.id)).toBe(true);
      expect(h.rect.width).toBeGreaterThanOrEqual(h.min.width);
      expect(h.rect.x + h.rect.width).toBeLessThanOrEqual(1110);
      expect(h.rect.y + h.rect.height).toBeLessThanOrEqual(700);
    }
    const C = HERRAMIENTAS_A[0].Componente;
    render(<I18nProvider><Suspense fallback="…"><C uid="r-9" tono="claro" /></Suspense></I18nProvider>);
    expect(await screen.findByRole('button', { name: 'Añadir un marcador' })).toBeTruthy();
  });
});
