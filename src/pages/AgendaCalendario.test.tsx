// @vitest-environment jsdom
/**
 * La Agenda con el calendario escolar de la comunidad del perfil: los días no
 * lectivos sombreados, las vacaciones en franja y, al pulsar un día, su
 * nombre. Para una comunidad sin calendario no cambia nada.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Agenda } from './Agenda';
import { I18nProvider } from '../i18n';
import { ToastProvider } from '../components/ui/Toast';
import type { ScheduleBlock } from '../types';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import type { ProvinciaId } from '../lib/provincias';

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 10)); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const bloque = (day: number): ScheduleBlock =>
  ({ id: `b${day}`, day, time_start: '09:00', time_end: '10:00', subject: `Mates ${day}`, room: '', class_id: '', color: '#000' });
const SEMANA = [1, 2, 3, 4, 5].map(bloque);

function pinta(comunidad?: ComunidadId, provincia?: ProvinciaId, bloques: ScheduleBlock[] = [], onUpdateBlock: (b: ScheduleBlock) => void = () => {}) {
  const r = render(
    <I18nProvider><ToastProvider>
      <Agenda
        classes={[]} scheduleBlocks={bloques} calEvents={[]} comunidad={comunidad} provincia={provincia}
        onAddBlock={() => {}} onUpdateBlock={onUpdateBlock} onDeleteBlock={() => {}} onReplaceBlocks={() => {}}
        onAddCalEvent={() => {}} onUpdateCalEvent={() => {}} onDeleteCalEvent={() => {}} onNav={() => {}}
      />
    </ToastProvider></I18nProvider>,
  );
  // La Agenda se abre en la semana: el calendario escolar está en el mes
  fireEvent.click(r.getByRole('tab', { name: 'Mensual' }));
}

const dia = (n: number) => [...document.querySelectorAll('.cal-day:not(.other-month)')].find(d => d.textContent?.startsWith(String(n)) && d.querySelector('span')?.textContent === String(n))!;

describe('Agenda · calendario escolar', () => {
  it('Madrid, diciembre de 2026: el 7 y el 8 no lectivos, y las vacaciones desde el 23', () => {
    pinta('madrid');
    expect(dia(8).className).toContain('no-lectivo');
    expect(dia(8).getAttribute('title')).toBe('Inmaculada Concepción');
    expect(dia(7).className).toContain('no-lectivo');
    expect(dia(22).className).not.toMatch(/vacaciones|no-lectivo/);
    expect(dia(23).className).toContain('vacaciones vac-ini');
    expect(dia(31).className).toContain('vacaciones');
    expect(screen.getByText(/Orden 2034\/2026/)).toBeTruthy();
    fireEvent.click(dia(24));
    expect(screen.getByText('Vacaciones de Navidad')).toBeTruthy();
  });

  it('el curso que aún no está publicado lo dice', () => {
    pinta('madrid');
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('El calendario de este curso aún no está disponible.')).toBeTruthy();
  });

  it('una comunidad sin calendario, como hasta ahora', () => {
    pinta('aragon');
    expect(document.querySelector('.no-lectivo, .vacaciones')).toBeNull();
    expect(document.querySelector('.cal-escolar-fuente')).toBeNull();
  });

  it('Andalucía sin provincia: no pinta calendario y pide la provincia', () => {
    pinta('andalucia');
    expect(document.querySelector('.no-lectivo, .vacaciones')).toBeNull();
    expect(document.querySelector('.cal-escolar-fuente')?.textContent).toMatch(/Elige la tuya en Configuración › Perfil/);
  });

  it('Andalucía con provincia: el calendario de esa provincia, con su resolución', () => {
    pinta('andalucia', 'malaga');
    expect(document.querySelector('.cal-escolar-fuente')?.textContent).toMatch(/Málaga/);
    expect(document.querySelector('.cal-escolar-fuente')?.textContent).not.toMatch(/Elige la tuya/);
  });
});

describe('Agenda · la semana sigue el calendario escolar del mes', () => {
  const semanal = () => fireEvent.click(screen.getByRole('tab', { name: 'Semanal' }));
  const clases = () => [...document.querySelectorAll<HTMLElement>('.wk-bloque')].map(b => Number(b.dataset.dia));

  it('en un día no lectivo no salen clases, y la cabecera dice por qué', () => {
    pinta('madrid', undefined, SEMANA);
    semanal();
    expect(clases()).toEqual([3, 4, 5]);
    expect(document.querySelectorAll('.wk-dia')[1].textContent).toContain('Inmaculada Concepción');
  });

  it('el día elegido en el mes abre su semana: en Navidad, sin clases, y se pueden ver atenuadas', () => {
    pinta('madrid', undefined, SEMANA);
    fireEvent.click(dia(29));
    semanal();
    expect(clases()).toEqual([]);
    expect(screen.getAllByText('Vacaciones de Navidad')).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Ver el horario de esos días' }));
    expect(document.querySelectorAll('.wk-bloque.sin-clase')).toHaveLength(5);
    // Al pasar de semana se vuelve a lo que dice el calendario, y el mes la sigue
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(clases()).not.toContain(1);
    fireEvent.click(screen.getByRole('tab', { name: 'Mensual' }));
    expect(screen.getByText(/enero 2027/i)).toBeTruthy();
  });

  it('un bloque movido a un día sin clase no desaparece', () => {
    const mover = vi.fn();
    pinta('madrid', undefined, SEMANA, mover);
    semanal();
    fireEvent.keyDown(document.querySelector('.wk-bloque[data-dia="3"]')!, { key: 'ArrowLeft', altKey: true });
    expect(mover).toHaveBeenCalledWith(expect.objectContaining({ id: 'b3', day: 2 }));
    expect(clases()).toEqual([1, 2, 3, 4, 5]);
  });

  it('sin calendario de la comunidad, el horario sale entero', () => {
    pinta('aragon', undefined, SEMANA);
    fireEvent.click(dia(29));
    semanal();
    expect(clases()).toEqual([1, 2, 3, 4, 5]);
    expect(document.querySelector('.wk-aviso')).toBeNull();
  });
});
