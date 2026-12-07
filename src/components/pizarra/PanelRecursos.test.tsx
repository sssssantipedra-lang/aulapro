// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { I18nProvider } from '../../i18n';
import { PanelRecursos, type PropsPanelRecursos } from './PanelRecursos';
import { RECURSOS_BASE } from './recursosBase';
import type { ElementoRecurso } from '../../lib/manipulativos/tipos';
import { FAVORITAS_DE_PARTIDA } from '../../lib/recursosPizarra';

const REGLETAS: ElementoRecurso = {
  id: 'p:regletas', categoria: 'numeros', nombre: 'Regletas', descripcion: 'Del 1 al 10, cada número de un color.',
  icono: null, acento: '#f87171', que: { clase: 'piezas', piezas: [{ tipo: 'regleta', dx: 0, dy: 0 }] },
};
const ELEMENTOS = [...RECURSOS_BASE, REGLETAS];

function Montaje(props: Partial<PropsPanelRecursos> & { abiertoInicial?: boolean }) {
  const [abierto, setAbierto] = useState(props.abiertoInicial ?? true);
  const [favoritas, setFavoritas] = useState<string[]>([...FAVORITAS_DE_PARTIDA]);
  return (
    <I18nProvider>
      <PanelRecursos
        elementos={ELEMENTOS}
        abierto={abierto}
        onAbierto={setAbierto}
        enPizarra={{ ventanas: [], piezas: [] }}
        onAnadir={() => {}}
        onRetirarVentana={() => {}}
        onMostrarVentana={() => {}}
        onRetirarPiezas={() => {}}
        onRetirarTodo={() => {}}
        favoritas={favoritas}
        onFavoritas={setFavoritas}
        llena={false}
        telefono={false}
        {...props}
      />
    </I18nProvider>
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); });

describe('PanelRecursos', () => {
  it('se abre desde la pestaña y se pliega', () => {
    render(<Montaje abiertoInicial={false} />);
    const pestana = screen.getByRole('button', { name: 'Abrir el menú de recursos' });
    expect(pestana.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(pestana);
    const panel = screen.getByRole('complementary');
    expect(panel.getAttribute('aria-modal')).toBeNull();
    expect(screen.getByText('Números')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Plegar el menú de recursos' }));
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abrir el menú de recursos' }));
  });

  it('añade al tocar una fila y lo dice', () => {
    const onAnadir = vi.fn();
    render(<Montaje onAnadir={onAnadir} />);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir Regletas' }));
    expect(onAnadir).toHaveBeenCalledWith(REGLETAS, undefined);
    expect(screen.getByRole('status').textContent).toBe('Se ha añadido: Regletas');
  });

  it('con la pizarra llena, lo que abre una ventana no se puede añadir', () => {
    const onAnadir = vi.fn();
    render(<Montaje onAnadir={onAnadir} llena />);
    const fila = screen.getByRole('button', { name: /^Temporizador\. Hay demasiadas ventanas/ });
    expect((fila as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir Regletas' }));
    expect(onAnadir).toHaveBeenCalledTimes(1);
  });

  it('busca sin tildes ni mayúsculas', () => {
    render(<Montaje />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar un recurso' }), { target: { value: 'SONOMETRO' } });
    expect(screen.getByRole('button', { name: 'Añadir Sonómetro' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Añadir Regletas' })).toBeNull();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar un recurso' }), { target: { value: 'zzz' } });
    expect(screen.getByText('No hay ningún recurso con ese nombre.')).toBeTruthy();
  });

  it('la estrella pone y quita de la barra de abajo', () => {
    render(<Montaje />);
    const estrella = screen.getByRole('button', { name: 'Poner en la barra de abajo: Regletas' });
    expect(estrella.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(estrella);
    const puesta = screen.getByRole('button', { name: 'Quitar de la barra de abajo: Regletas' });
    expect(puesta.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(puesta);
    expect(screen.getByRole('button', { name: 'Poner en la barra de abajo: Regletas' })).toBeTruthy();
  });

  it('pliega una categoría y lo recuerda', () => {
    render(<Montaje />);
    fireEvent.click(screen.getByRole('button', { name: /Números/ }));
    expect(screen.queryByRole('button', { name: 'Añadir Regletas' })).toBeNull();
    expect(localStorage.getItem('aulapro_pizarra_categorias_plegadas')).toBe('["numeros"]');
  });

  it('retira una ventana y unas piezas, y muestra una ventana', () => {
    const onRetirarVentana = vi.fn(), onMostrarVentana = vi.fn(), onRetirarPiezas = vi.fn();
    render(<Montaje
      enPizarra={{ ventanas: [{ id: 'v1', tipo: 'timer', nombre: 'Temporizador', min: true }], piezas: [{ tipo: 'regleta', nombre: 'Regletas', cuantas: 7 }], dinero: 3.5 }}
      onRetirarVentana={onRetirarVentana} onMostrarVentana={onMostrarVentana} onRetirarPiezas={onRetirarPiezas}
    />);
    fireEvent.click(screen.getByRole('tab', { name: 'En la pizarra (8)' }));
    expect(screen.getByText('Minimizada')).toBeTruthy();
    expect(screen.getByText('Regletas · 7')).toBeTruthy();
    expect(screen.getByText(/Dinero en la pizarra: 3,50/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar Temporizador' }));
    expect(onMostrarVentana).toHaveBeenCalledWith('v1');
    fireEvent.click(screen.getByRole('button', { name: 'Retirar Temporizador' }));
    expect(onRetirarVentana).toHaveBeenCalledWith('v1');
    fireEvent.click(screen.getByRole('button', { name: 'Retirar Regletas' }));
    expect(onRetirarPiezas).toHaveBeenCalledWith('regleta');
  });

  it('«Retirar todo» pide un segundo toque', () => {
    const onRetirarTodo = vi.fn();
    render(<Montaje enPizarra={{ ventanas: [{ id: 'v1', tipo: 'wheel', nombre: 'Ruleta', min: false }], piezas: [] }} onRetirarTodo={onRetirarTodo} />);
    fireEvent.click(screen.getByRole('tab', { name: 'En la pizarra (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retirar todo de la pizarra' }));
    expect(onRetirarTodo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Toca otra vez para retirar todo' }));
    expect(onRetirarTodo).toHaveBeenCalledTimes(1);
  });

  it('vacía, lo dice', () => {
    render(<Montaje />);
    fireEvent.click(screen.getByRole('tab', { name: 'En la pizarra (0)' }));
    expect(screen.getByText('La pizarra está vacía. Añade algo desde «Añadir».')).toBeTruthy();
  });

  it('Escape con el foco dentro pliega el panel y devuelve el foco a la pestaña', () => {
    render(<Montaje />);
    const fila = screen.getByRole('button', { name: 'Añadir Regletas' });
    fila.focus();
    fireEvent.keyDown(fila, { key: 'Escape' });
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abrir el menú de recursos' }));
  });

  it('personaliza el orden de la barra de abajo', () => {
    const onFavoritas = vi.fn();
    render(<Montaje onFavoritas={onFavoritas} favoritas={['timer', 'wheel']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Personalizar la barra de abajo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bajar Temporizador' }));
    expect(onFavoritas).toHaveBeenLastCalledWith(['wheel', 'timer']);
    fireEvent.click(screen.getByRole('button', { name: 'Volver a la barra de partida' }));
    expect(onFavoritas).toHaveBeenLastCalledWith([...FAVORITAS_DE_PARTIDA]);
  });

  it('arrastrar una fila fuera del panel la añade donde se suelta', () => {
    const onAnadir = vi.fn();
    render(<Montaje onAnadir={onAnadir} />);
    const fila = screen.getByRole('button', { name: 'Añadir Regletas' });
    // jsdom: el panel mide 0 × 0, así que cualquier punto está fuera
    fireEvent.pointerDown(fila, { pointerId: 3, clientX: 900, clientY: 300, pointerType: 'mouse', button: 0 });
    fireEvent.pointerMove(fila, { pointerId: 3, clientX: 600, clientY: 310, pointerType: 'mouse' });
    fireEvent.pointerUp(fila, { pointerId: 3, clientX: 500, clientY: 320, pointerType: 'mouse' });
    fireEvent.click(fila);
    expect(onAnadir).toHaveBeenCalledTimes(1);
    expect(onAnadir).toHaveBeenCalledWith(REGLETAS, { x: 500, y: 320 });
  });
});
