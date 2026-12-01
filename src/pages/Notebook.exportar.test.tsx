// @vitest-environment jsdom
/**
 * «Exportar a Excel» del cuaderno, desde la pantalla (1-12-2026): el .xlsx que se descarga lleva el alumnado en el
 * orden de la lista, la evaluación que se ve (o, en «Curso», el resumen y una hoja por evaluación) y las mismas
 * notas que enseña la tabla.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { render, screen, cleanup, fireEvent, waitFor, within } from '@testing-library/react';
import * as XLSX from 'xlsx';
import { Notebook } from './Notebook';
import { I18nProvider } from '../i18n';
import { ToastProvider } from '../components/ui/Toast';
import { DEFAULT_BLOCK } from '../services/classMarks';
import { downloadFile } from '../lib/download';
import type { Class, GradeCategory, GradeItem, GradeMap, MarksBlockConfig, Student } from '../types';

vi.mock('../lib/download', () => ({ downloadFile: vi.fn() }));

beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2027, 1, 10, 10)); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.mocked(downloadFile).mockClear(); });

const leer = (b: Blob) => new Promise<ArrayBuffer>(ok => { const r = new FileReader(); r.onload = () => ok(r.result as ArrayBuffer); r.readAsArrayBuffer(b); });

const clase = { id: 'c1', name: '5.º A', subject: 'Lengua', subjects: ['Lengua'], room: '', color: '#0284c7' } as Class;
// Guardados fuera de orden: la hoja los lleva en el orden de la lista, como la tabla
const alumnos = ['Zoe Vidal', 'Ana Pérez', 'Mario Ruiz'].map((name, k) => ({ id: `s${k}`, class_id: 'c1', name, email: '', photo: null, alerts: [], notes: '' }) as Student);
const categorias: GradeCategory[] = [{ id: 'k1', class_id: 'c1', name: 'Pruebas', weight: 100, subject: 'Lengua' }];
const actividades: GradeItem[] = [
  { id: 'i1', class_id: 'c1', category_id: 'k1', name: 'Dictado de otoño', date: '2026-10-20' },
  { id: 'i2', class_id: 'c1', category_id: 'k1', name: 'Examen de invierno', date: '2027-02-03' },
  { id: 'i3', class_id: 'c1', category_id: 'k1', name: 'Redacción de invierno', date: '2027-02-08' },
];
const notas: GradeMap = { i1: { s0: 4, s1: 6 }, i2: { s0: 7.25, s1: 4.9467, s2: 9 }, i3: { s0: 8 } };
const sinBloque: Record<string, MarksBlockConfig> = { 'c1|Lengua': { ...DEFAULT_BLOCK, enabled: false } };

function pinta() {
  const props = {
    classes: [clase], students: alumnos, gradeCategories: categorias, gradeItems: actividades, grades: notas, classMarks: [], marksConfigs: sinBloque,
    onSaveMarksConfig: vi.fn(), onAddCategory: vi.fn(), onUpdateCategory: vi.fn(), onDeleteCategory: vi.fn(),
    onAddItem: vi.fn(), onUpdateItem: vi.fn(), onDeleteItem: vi.fn(), onSetGrade: vi.fn(),
    lawDocument: null, onLawDocumentChange: vi.fn(), onNav: vi.fn(), evaluations: [], aiData: {} as never, chat: [], onChatChange: vi.fn(),
  };
  render(<I18nProvider><ToastProvider><Notebook {...(props as unknown as ComponentProps<typeof Notebook>)} /></ToastProvider></I18nProvider>);
}

async function descargado() {
  fireEvent.click(screen.getByRole('button', { name: /Exportar a Excel/ }));
  await waitFor(() => expect(downloadFile).toHaveBeenCalled());
  const [blob, nombre, carpeta] = vi.mocked(downloadFile).mock.calls[0];
  const wb = XLSX.read(new Uint8Array(await leer(blob as Blob)), { type: 'array' });
  // Lo que se ve en cada celda (`raw: false`), con el formato de la hoja
  const hoja = (n: string) => XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[n], { header: 1, raw: false, blankrows: true });
  return { wb, nombre, carpeta, hoja };
}

const tablaDeNotas = () => screen.getAllByRole('table').filter(t => t.classList.contains('gb-table')).pop() as HTMLElement;

describe('Exportar a Excel desde el cuaderno', () => {
  it('la evaluación que se ve: alumnado en el orden de la lista y la misma nota que la tabla', async () => {
    pinta();
    const enPantalla = Object.fromEntries(alumnos.map(a => {
      const celdas = within(within(tablaDeNotas()).getByText(a.name).closest('tr') as HTMLElement).getAllByRole('cell');
      return [a.name, celdas[celdas.length - 1].textContent];
    }));
    const { wb, nombre, carpeta, hoja } = await descargado();
    expect(nombre).toBe('notas 5.º A Lengua 2ª evaluación 2027-02-10.xlsx');
    expect(carpeta).toBe('Cuaderno');
    expect(wb.SheetNames).toEqual(['2ª evaluación']);
    const filas = hoja('2ª evaluación');
    const cab = filas.findIndex(f => f[0] === 'Alumno');
    // Orden de la lista: por apellido, como el cuaderno
    expect(filas.slice(cab + 1, cab + 4).map(f => f[0])).toEqual(['Ana Pérez', 'Mario Ruiz', 'Zoe Vidal']);
    const nota = (cab as number) >= 0 ? (filas[cab] as unknown[]).length - 1 : -1;
    for (const f of filas.slice(cab + 1, cab + 4)) {
      // La tabla escribe «4,9» y la hoja, con su formato, «4.9»: el mismo número a un decimal
      expect(String(f[nota]).replace('.', ',')).toBe(enPantalla[f[0] as string]);
    }
    // 4,9467 no pasa a 5,0
    expect(filas[cab + 1][nota]).toBe('4.9');
  });

  it('en «Curso»: el resumen y una hoja por evaluación', async () => {
    pinta();
    fireEvent.click(screen.getByRole('button', { name: 'Final de curso' }));
    const { wb, hoja } = await descargado();
    expect(wb.SheetNames).toEqual(['Resumen', '1ª evaluación', '2ª evaluación', '3ª evaluación', 'Todo el curso']);
    const resumen = hoja('Resumen');
    const cab = resumen.findIndex(f => f[0] === 'Alumno');
    expect(resumen[cab]).toEqual(['Alumno', '1ª evaluación', '2ª evaluación', '3ª evaluación', 'Nota final']);
    expect(resumen[cab + 1][0]).toBe('Ana Pérez');
  });
});
