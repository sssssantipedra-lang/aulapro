// @vitest-environment jsdom
/**
 * El cuaderno, pestaña «Por competencias», con el currículo real de Madrid:
 * la clase entera, un alumno por fila y una columna por competencia
 * específica, con las notas de las evaluaciones con criterios oficiales.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, within, fireEvent, waitFor } from '@testing-library/react';
import * as XLSX from 'xlsx';
import { CompetenciasDeLaClase } from './CompetenciasDeLaClase';
import { I18nProvider } from '../../i18n';
import { downloadFile } from '../../lib/download';
import type { Class, Evaluation, Student } from '../../types';

vi.mock('../../lib/download', () => ({ downloadFile: vi.fn() }));

/** El contenido de un Blob (jsdom no siempre tiene `arrayBuffer`). */
const leer = (b: Blob) => new Promise<ArrayBuffer>(ok => { const r = new FileReader(); r.onload = () => ok(r.result as ArrayBuffer); r.readAsArrayBuffer(b); });

// Un día de la 1.ª evaluación: lo de octubre cuenta en ella y lo de febrero, en la 2.ª
beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 10, 20, 10)); });
afterEach(() => { cleanup(); localStorage.clear(); vi.mocked(downloadFile).mockClear(); vi.useRealTimers(); });

const QUINTO: Class = {
  id: 'c1', name: '5º A', subject: 'Matemáticas', subjects: ['Matemáticas', 'Lengua Castellana y Literatura', 'Religión'],
  room: '', color: '#000', etapa: 'primaria', curso: 5,
};

const alumno = (id: string, name: string): Student => ({ id, class_id: 'c1', name, email: '', photo: null, alerts: [], notes: '' });
const ALUMNOS = [alumno('s2', 'Alumno 2'), alumno('s1', 'Alumno 1')];

const evaluacion = (student_id: string, notas: Record<string, number>, date = '2026-10-03'): Evaluation => ({
  id: 'e' + Math.random(), rubric_id: 'r', rubric_name: 'Mercado', student_id, student_name: '',
  class_id: 'c1', date, scores: {}, notes: '', officialCriteriaScores: notas,
});

function pinta(cls: Class, evaluaciones: Evaluation[], onNav = vi.fn()) {
  render(
    <I18nProvider>
      <CompetenciasDeLaClase classes={[cls]} students={ALUMNOS} evaluations={evaluaciones} comunidad="madrid" onNav={onNav} />
    </I18nProvider>,
  );
  return onNav;
}

describe('cuaderno por competencias', () => {
  it('un alumno por fila, una columna por competencia específica y la del área', async () => {
    pinta(QUINTO, [
      evaluacion('s1', { 'matematicas|1.1': 5, 'matematicas|2.1': 9 }),
      evaluacion('s1', { 'matematicas|1.1': 7 }),
      evaluacion('s2', { 'matematicas|2.1': 4 }),
    ]);
    const tabla = await screen.findByRole('table');
    const cabecera = within(tabla).getAllByRole('columnheader').map(c => c.textContent);
    expect(cabecera[0]).toBe('Alumno');
    expect(cabecera[1]).toBe('CE1');
    expect(cabecera.at(-1)).toBe('Área');
    // El texto entero de la competencia, al pasar el ratón por su columna
    expect(within(tabla).getByRole('columnheader', { name: 'CE1' }).getAttribute('title')!.length).toBeGreaterThan(40);
    // Por orden de nombre
    const filas = within(tabla).getAllByRole('rowheader').map(c => c.textContent);
    expect(filas).toEqual(['Alumno 1', 'Alumno 2']);
    const uno = within(tabla).getByRole('rowheader', { name: 'Alumno 1' }).closest('tr')!;
    const celdas = within(uno).getAllByRole('cell').map(c => c.textContent);
    // CE1: media de 5 y 7; CE2: 9; Área: media de 6 y 9
    expect(celdas[0]).toBe('6,0');
    expect(celdas[1]).toBe('9,0');
    expect(celdas.at(-1)).toBe('7,5');
    expect(celdas[2]).toBe('—');
    // La leyenda con cada competencia y de dónde sale
    expect(screen.getByText(/^Matemáticas, según Decreto 61\/2022/)).toBeTruthy();
    // Una asignatura por chip, sin las que no tienen materia oficial
    expect(screen.getByRole('button', { name: 'Lengua Castellana y Literatura', pressed: false })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Religión' })).toBeNull();
  });

  it('se exporta a Excel con una columna por competencia', async () => {
    pinta(QUINTO, [evaluacion('s1', { 'matematicas|2.1': 8 })]);
    await screen.findByRole('table');
    fireEvent.click(screen.getByRole('button', { name: /Exportar a Excel/ }));
    await waitFor(() => expect(downloadFile).toHaveBeenCalled());
    const [blob, nombre, carpeta] = vi.mocked(downloadFile).mock.calls[0];
    expect(nombre).toBe('Competencias 5º A Matemáticas 1ª evaluación 2026-11-20.xlsx');
    expect(carpeta).toBe('Informes');
    // Un .xlsx de verdad: cada dato en su columna y las notas como números
    const wb = XLSX.read(new Uint8Array(await leer(blob as Blob)), { type: 'array' });
    const filas = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true });
    const cab = filas.findIndex(f => f[0] === 'Alumno');
    expect(filas[cab].slice(0, 3)).toEqual(['Alumno', 'CE1', 'CE2']);
    expect(filas[cab].at(-1)).toBe('Área por competencias');
    expect(filas[cab + 1].slice(0, 3)).toEqual(['Alumno 1', undefined, 8]);
    expect(filas[cab + 2][0]).toBe('Alumno 2');
    expect(filas.find(f => f[0] === 'Evaluación')?.[1]).toBe('1ª evaluación');
    expect(filas.some(f => String(f[0]).startsWith('Matemáticas, según Decreto 61/2022'))).toBe(true);
  });

  it('va por evaluación: cada una cuenta las evaluaciones de sus fechas y «Curso», todas', async () => {
    pinta(QUINTO, [
      evaluacion('s1', { 'matematicas|1.1': 4 }, '2026-10-03'),
      evaluacion('s1', { 'matematicas|1.1': 8, 'matematicas|2.1': 6 }, '2027-02-10'),
    ]);
    const ce1 = async () => {
      const fila = within(await screen.findByRole('table')).getByRole('rowheader', { name: 'Alumno 1' }).closest('tr')!;
      return within(fila).getAllByRole('cell').slice(0, 2).map(c => c.textContent);
    };
    // Se abre en la evaluación de hoy, la 1.ª: solo lo de octubre
    expect(screen.getByRole('button', { name: /1ª evaluación/, pressed: true })).toBeTruthy();
    expect(await ce1()).toEqual(['4,0', '—']);
    expect(screen.getByText(/Notas de la 1.ª evaluación/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '2ª evaluación' }));
    expect(await ce1()).toEqual(['8,0', '6,0']);
    // «Curso»: como siempre, la media de todas las veces
    fireEvent.click(screen.getByRole('button', { name: 'Final de curso' }));
    expect(await ce1()).toEqual(['6,0', '6,0']);
    expect(screen.queryByText(/Notas de /)).toBeNull();
    // Y la hoja de cálculo dice de qué evaluación es
    fireEvent.click(screen.getByRole('button', { name: /Exportar a Excel/ }));
    await waitFor(() => expect(downloadFile).toHaveBeenCalled());
    expect(vi.mocked(downloadFile).mock.calls[0][1]).toBe('Competencias 5º A Matemáticas Final de curso 2026-11-20.xlsx');
  });

  it('una evaluación sin nada dice que lo hecho está en otra y lleva a «Curso»', async () => {
    pinta(QUINTO, [evaluacion('s1', { 'matematicas|1.1': 4 }, '2026-10-03')]);
    await screen.findByRole('table');
    fireEvent.click(screen.getByRole('button', { name: '3ª evaluación' }));
    expect(screen.getByText(/No hay evaluaciones con criterios oficiales en la 3.ª evaluación/)).toBeTruthy();
    expect(screen.queryByText(/Aún no hay notas/)).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver todo el curso' }));
    expect(await screen.findByRole('table')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Final de curso', pressed: true })).toBeTruthy();
  });

  it('sin notas todavía, explica cómo conseguirlas y lleva a Rúbricas', async () => {
    const onNav = pinta(QUINTO, []);
    expect(await screen.findByText(/Aún no hay notas/)).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ir a Rúbricas' }));
    expect(onNav).toHaveBeenCalledWith('rubrics');
  });

  it('una clase sin etapa ni curso pide que se indiquen', () => {
    const onNav = pinta({ ...QUINTO, etapa: undefined, curso: undefined }, []);
    expect(screen.getByText(/Indica la etapa y el curso de la clase/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ir a Mis Clases' }));
    expect(onNav).toHaveBeenCalledWith('classes');
  });
});
