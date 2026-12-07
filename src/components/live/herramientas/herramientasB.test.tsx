// @vitest-environment jsdom
/**
 * Las herramientas en ventana del grupo B (7-12-2026): balanza, ejes, máquina de funciones, monedas, ruleta de
 * colores y recuento. Cada una se monta, responde a lo esencial y guarda su estado con `usePersistido`.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import type { ComponentType } from 'react';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import { I18nProvider, translate } from '../../../i18n';
import Balanza from './Balanza';
import EjesCoordenadas from './EjesCoordenadas';
import MaquinaFunciones from './MaquinaFunciones';
import LanzarMonedas from './LanzarMonedas';
import RuletaColores from './RuletaColores';
import Recuento from './Recuento';
import { HERRAMIENTAS_B, RECURSOS_B } from './grupoB';
import type { PropsHerramienta } from './tipos';
import { claveDatos } from '../../../lib/pizarraAula';

const movimiento = (reducir: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true, writable: true,
    value: (q: string) => ({ matches: reducir && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }),
  });
};

beforeEach(() => { localStorage.clear(); movimiento(true); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const montar = (C: ComponentType<PropsHerramienta>, uid = 'x-1', tono: 'claro' | 'oscuro' = 'oscuro') =>
  render(<I18nProvider><C uid={uid} tono={tono} /></I18nProvider>);
const boton = (nombre: string | RegExp) => screen.getByRole('button', { name: nombre });
const guardado = (uid: string, campo: string) => JSON.parse(localStorage.getItem(claveDatos(uid, campo)) ?? 'null');

const PROHIBIDOS = ['Cerrar', 'GIRAR', 'Dibujar sobre la pantalla', 'Añadir Temporizador', 'Guardar y recuperar la disposición de la pizarra', 'Descartar la sugerencia', 'Entrada'];
function sinNombresProhibidos() {
  for (const b of screen.getAllByRole('button')) {
    const n = (b.getAttribute('aria-label') ?? b.textContent ?? '').trim();
    expect(PROHIBIDOS).not.toContain(n);
  }
}

describe('balanza', () => {
  it('empieza con 2x + 3 = 7 equilibrada y se inclina al poner una pesa', () => {
    montar(Balanza, 'balanza-1');
    expect(screen.getByText('2x + 3 = 7')).toBeTruthy();
    expect(screen.getByText('La balanza está equilibrada')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'una pesa de 1' }));
    fireEvent.click(boton('Poner una pesa de 1 en el platillo derecho'));
    expect(screen.getByText('2x + 3 = 8')).toBeTruthy();
    expect(screen.getByText('Pesa más el platillo derecho')).toBeTruthy();
    expect(guardado('balanza-1', 'balanza').der.uno).toBe(8);
    sinNombresProhibidos();
  });

  it('quita lo mismo de los dos lados hasta despejar la x', () => {
    montar(Balanza, 'balanza-2');
    fireEvent.click(screen.getByRole('radio', { name: 'una pesa de 1' }));
    for (let i = 0; i < 3; i++) fireEvent.click(boton(/Quitar una pesa de 1 de los dos lados/));
    expect(screen.getByText('2x = 4')).toBeTruthy();
    expect((boton(/Quitar una pesa de 1 de los dos lados/) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(boton('Vaciar los dos platillos'));
    expect(screen.getByText('0 = 0')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'una caja de x' }));
    fireEvent.click(boton('Poner una caja de x en el platillo izquierdo'));
    fireEvent.click(screen.getByRole('radio', { name: 'una pesa de 1' }));
    fireEvent.click(boton('Poner una pesa de 1 en el platillo derecho'));
    fireEvent.click(boton('Poner una pesa de 1 en el platillo derecho'));
    expect(screen.getByText('x = 2')).toBeTruthy();
    expect(screen.getByText(/¡Has despejado la x! x = 2/)).toBeTruthy();
  });

  it('el valor de x está escondido hasta pedirlo', () => {
    montar(Balanza, 'balanza-3');
    expect(screen.queryByText('x = 2')).toBeNull();
    fireEvent.click(boton('Mostrar el valor de x'));
    expect(screen.getByText('x = 2')).toBeTruthy();
    fireEvent.click(boton('Subir el valor de x'));
    expect(screen.getByText('x = 3')).toBeTruthy();
    expect(screen.getByText('Pesa más el platillo izquierdo')).toBeTruthy();
  });
});

describe('ejes de coordenadas', () => {
  const caja = (svg: Element) => {
    (svg as SVGSVGElement).getBoundingClientRect = () => ({ left: 0, top: 0, width: 660, height: 660, right: 660, bottom: 660, x: 0, y: 0, toJSON() {} });
  };

  it('tocar pone un punto con su letra y sus coordenadas, y se quita', () => {
    const { container } = montar(EjesCoordenadas, 'ejes-1');
    const svg = container.querySelector('svg.htb-arrastre')!;
    caja(svg);
    // El centro del dibujo (330, 330) es el origen con el rango de −10 a 10; 30 px a la derecha es x = 1.
    fireEvent.pointerDown(svg, { clientX: 390, clientY: 270, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 390, clientY: 270, pointerId: 1 });
    expect(screen.getByRole('button', { name: 'Punto A (2, 2)' })).toBeTruthy();
    expect(guardado('ejes-1', 'ejes').puntos).toEqual([{ id: 'p1', x: 2, y: 2 }]);
    const punto = screen.getByRole('button', { name: 'Punto A (2, 2)' });
    fireEvent.keyDown(punto, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: 'Punto A (1, 2)' })).toBeTruthy();
    fireEvent.click(boton('Quitar el último punto'));
    expect(screen.queryByRole('button', { name: /^Punto A/ })).toBeNull();
  });

  it('pone puntos con el teclado, los une y dibuja una función; avisa si no la entiende', () => {
    const { container } = montar(EjesCoordenadas, 'ejes-2', 'claro');
    fireEvent.click(boton('Ajustes de los ejes y funciones'));
    for (const [x, y] of [[0, 0], [3, 0], [0, 4]]) {
      fireEvent.change(screen.getByLabelText('Coordenada x del punto nuevo'), { target: { value: String(x) } });
      fireEvent.change(screen.getByLabelText('Coordenada y del punto nuevo'), { target: { value: String(y) } });
      fireEvent.click(boton('Poner el punto'));
    }
    expect(screen.getByRole('button', { name: 'Punto C (0, 4)' })).toBeTruthy();
    fireEvent.click(boton('Unir los puntos'));
    fireEvent.click(boton('Cerrar la figura'));
    expect(container.querySelector('polygon')).toBeTruthy();
    fireEvent.click(boton('Añadir una función'));
    fireEvent.change(screen.getByLabelText('Función 1'), { target: { value: '2x + 1' } });
    expect(container.querySelectorAll('polyline').length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText('Función 1'), { target: { value: '2x + hola' } });
    expect(screen.getByText(/No se entiende «hola»/)).toBeTruthy();
    sinNombresProhibidos();
  });
});

describe('máquina de funciones', () => {
  it('mete un número, sale el resultado y lo apunta en la tabla', () => {
    montar(MaquinaFunciones, 'maquina-1');
    expect(screen.getByText(/y = 2x \+ 1/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Número que entra en la máquina'), { target: { value: '4' } });
    fireEvent.click(boton(/Meter el número/));
    const tabla = screen.getByRole('table');
    expect(tabla.textContent).toContain('9');
    expect(guardado('maquina-1', 'maquina').entradas).toEqual([{ n: 4, d: 1 }]);
  });

  it('oculta la regla y avisa si lo escrito no es un número', () => {
    montar(MaquinaFunciones, 'maquina-2');
    fireEvent.click(boton(/Ocultar la regla/));
    expect(screen.getByText('Regla oculta: ¿la adivinas?')).toBeTruthy();
    expect(screen.queryByText(/y = 2x/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Número que entra en la máquina'), { target: { value: 'tres' } });
    fireEvent.click(boton(/Meter el número/));
    expect(screen.getByText('Escribe un número, por ejemplo 4 o 2,5')).toBeTruthy();
  });

  it('una división que no es exacta sale con dos decimales y se cambia la regla', () => {
    montar(MaquinaFunciones, 'maquina-3');
    fireEvent.click(boton('Cambiar la regla'));
    fireEvent.change(screen.getByLabelText('Operación del paso 1'), { target: { value: 'div' } });
    fireEvent.change(screen.getByLabelText('Número del paso 1'), { target: { value: '3' } });
    fireEvent.blur(screen.getByLabelText('Número del paso 1'));
    fireEvent.click(boton('Quitar el paso 2'));
    fireEvent.change(screen.getByLabelText('Número que entra en la máquina'), { target: { value: '1' } });
    fireEvent.click(boton(/Meter el número/));
    expect(screen.getByRole('table').textContent).toContain('≈ 0,33');
  });

  it('con movimiento, el número recorre los pasos antes de salir', () => {
    movimiento(false);
    vi.useFakeTimers();
    montar(MaquinaFunciones, 'maquina-4');
    fireEvent.change(screen.getByLabelText('Número que entra en la máquina'), { target: { value: '5' } });
    fireEvent.click(boton(/Meter el número/));
    expect(screen.queryByRole('table')).toBeNull();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole('table').textContent).toContain('11');
  });
});

describe('lanzar monedas', () => {
  it('lanza, cuenta caras y cruces y empieza de nuevo', () => {
    montar(LanzarMonedas, 'monedas-1');
    fireEvent.click(boton('Una moneda más'));
    fireEvent.click(boton('Una moneda más'));
    expect(screen.getByText('Monedas: 3')).toBeTruthy();
    fireEvent.click(boton(/Lanzar/));
    fireEvent.click(boton(/Lanzar/));
    const e = guardado('monedas-1', 'monedas');
    expect(e.caras + e.cruces).toBe(6);
    expect(e.tiradas).toBe(2);
    expect(screen.getByText('2 lanzamientos, 6 monedas en total')).toBeTruthy();
    fireEvent.click(boton(/Empezar de nuevo/));
    expect(guardado('monedas-1', 'monedas').tiradas).toBe(0);
    sinNombresProhibidos();
  });

  it('con movimiento, la moneda gira y luego dice lo que ha salido', () => {
    movimiento(false);
    vi.useFakeTimers();
    montar(LanzarMonedas, 'monedas-2');
    fireEvent.click(boton(/Lanzar/));
    expect(screen.getByRole('img', { name: 'Moneda en el aire' })).toBeTruthy();
    act(() => { vi.advanceTimersByTime(700); });
    expect(screen.getByText(/Ha salido (cara|cruz)/)).toBeTruthy();
  });
});

describe('ruleta de colores', () => {
  it('gira, dice el color y lo cuenta', () => {
    montar(RuletaColores, 'ruleta-1');
    expect(screen.getAllByText('1/4').length).toBe(4);
    fireEvent.click(boton(/Girar la ruleta/));
    expect(screen.getByText(/^Ha salido /)).toBeTruthy();
    expect(screen.getByText('Giros: 1')).toBeTruthy();
    sinNombresProhibidos();
  });

  it('se cambian los sectores: más sitio, etiqueta, añadir y quitar', () => {
    montar(RuletaColores, 'ruleta-2');
    fireEvent.click(boton('Cambiar los sectores'));
    fireEvent.click(boton('Más sitio para el sector 1'));
    expect(screen.getByText('2/5')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Etiqueta del sector 2'), { target: { value: 'Premio' } });
    fireEvent.click(boton(/Añadir un sector/));
    expect(guardado('ruleta-2', 'ruletaColores').sectores).toHaveLength(5);
    fireEvent.click(boton('Quitar el sector 5'));
    expect(guardado('ruleta-2', 'ruletaColores').sectores[1].etiqueta).toBe('Premio');
    fireEvent.click(boton(/Todos del mismo tamaño/));
    expect(screen.getAllByText('1/4').length).toBe(4);
  });

  it('con movimiento, no adelanta el resultado hasta que para', () => {
    movimiento(false);
    vi.useFakeTimers();
    montar(RuletaColores, 'ruleta-3');
    fireEvent.click(boton(/Girar la ruleta/));
    expect(screen.getByText('Giros: 0')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByText('Giros: 1')).toBeTruthy();
  });
});

describe('recuento y gráfico', () => {
  it('cuenta, cambia la orientación y vacía', () => {
    const { container } = montar(Recuento, 'recuento-1');
    fireEvent.change(screen.getByLabelText('Nombre del grupo 1'), { target: { value: 'Perro' } });
    for (let i = 0; i < 7; i++) fireEvent.click(boton('Sumar uno a Perro'));
    fireEvent.click(boton('Restar uno a Perro'));
    expect(screen.getByLabelText('Perro: 6')).toBeTruthy();
    expect(screen.getByRole('img', { name: /Gráfico de barras: Perro: 6/ })).toBeTruthy();
    expect(container.querySelectorAll('.htb-rec-marcas line').length).toBe(4 + 1 + 1);
    fireEvent.click(boton('Barras horizontales'));
    expect(guardado('recuento-1', 'recuento').orientacion).toBe('horizontal');
    fireEvent.click(boton(/Añadir un grupo/));
    expect(guardado('recuento-1', 'recuento').categorias).toHaveLength(4);
    fireEvent.click(boton('Poner todas las cuentas a cero'));
    expect(screen.getByText('Total: 0')).toBeTruthy();
    sinNombresProhibidos();
  });

  it('recupera lo guardado y descarta lo que no vale', () => {
    localStorage.setItem(claveDatos('recuento-2', 'recuento'), JSON.stringify({ categorias: [{ id: 'c1', nombre: 'Sol', n: 3 }], orientacion: 'vertical' }));
    localStorage.setItem(claveDatos('recuento-3', 'recuento'), JSON.stringify({ categorias: [{ id: 'c1', nombre: 'Sol', n: -3 }], orientacion: 'vertical' }));
    montar(Recuento, 'recuento-2');
    expect(screen.getByLabelText('Sol: 3')).toBeTruthy();
    cleanup();
    montar(Recuento, 'recuento-3');
    expect(screen.queryByLabelText('Sol: -3')).toBeNull();
    expect(screen.getByText('Total: 0')).toBeTruthy();
  });
});

describe('grupo B en el menú', () => {
  it('cada recurso abre una herramienta del grupo y todo está traducido', () => {
    const ids = HERRAMIENTAS_B.map(h => h.id);
    expect(ids).toEqual(['balanza', 'ejes', 'maquina', 'monedas', 'ruletaColores', 'recuento']);
    expect(new Set(RECURSOS_B.map(r => r.id)).size).toBe(RECURSOS_B.length);
    for (const r of RECURSOS_B) {
      expect(r.que).toEqual({ clase: 'ventana', tipo: r.id });
      expect(ids).toContain(r.id);
      for (const lang of ['en', 'ca'] as const) {
        expect(translate(lang, r.nombre)).not.toBe(r.nombre);
        expect(translate(lang, r.descripcion)).not.toBe(r.descripcion);
      }
    }
    for (const h of HERRAMIENTAS_B) {
      expect(h.min.width).toBeLessThanOrEqual(h.rect.width);
      expect(h.min.height).toBeLessThanOrEqual(h.rect.height);
      expect(h.rect.x + h.rect.width).toBeLessThanOrEqual(1110);
      expect(h.rect.y + h.rect.height).toBeLessThanOrEqual(700);
    }
    expect(RECURSOS_B.find(r => r.id === 'balanza')!.categoria).toBe('algebra');
    expect(RECURSOS_B.find(r => r.id === 'recuento')!.categoria).toBe('azar');
  });
});
