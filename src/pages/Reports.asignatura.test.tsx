// @vitest-environment jsdom
/**
 * Informes › «De la asignatura» (13-12-2026): un párrafo por asignatura para la familia, por reglas o con la IA,
 * alumno a alumno o para toda la clase, sin tocar los informes de seguimiento.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { useEffect, useState } from 'react';
import type { AttendanceMap, Class, ClassMark, CompetencyReport, GradeCategory, GradeItem, GradeMap, Student } from '../types';
import { DEFAULT_BLOCK } from '../services/classMarks';

const ia = vi.hoisted(() => ({ conClave: false, llamadas: [] as string[], respuesta: '' }));
vi.mock('../services/gemini', async importOriginal => ({
  ...await importOriginal<typeof import('../services/gemini')>(),
  hasApiKey: () => ia.conClave,
  callGemini: async (_sistema: string, usuario: string) => { ia.llamadas.push(usuario); return ia.respuesta; },
}));

import { Reports } from './Reports';
import { I18nProvider } from '../i18n';
import { ToastProvider } from '../components/ui/Toast';

beforeEach(() => {
  guardados = []; localStorage.clear(); ia.conClave = false; ia.llamadas = []; ia.respuesta = '';
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2027, 1, 10, 10));
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const clase = { id: 'c1', name: '1º ESO A', subject: 'Educación Física', subjects: ['Educación Física', 'Matemáticas'], color: '#000' } as unknown as Class;
const alumnos = [1, 2, 3].map(n => ({ id: `s${n}`, class_id: 'c1', name: `Alumno ${n}`, email: '', photo: null, alerts: [], notes: '' }) as unknown as Student);
const categorias: GradeCategory[] = [
  { id: 'k1', class_id: 'c1', name: 'Práctica', weight: 100, subject: 'Educación Física' },
  { id: 'k2', class_id: 'c1', name: 'Exámenes', weight: 100, subject: 'Matemáticas' },
];
const actividades: GradeItem[] = [
  { id: 'i1', class_id: 'c1', category_id: 'k1', name: 'Deportes de raqueta', date: '2027-01-20' },
  { id: 'i2', class_id: 'c1', category_id: 'k1', name: 'Circuito de habilidades', date: '2027-02-03' },
  { id: 'i3', class_id: 'c1', category_id: 'k2', name: 'Examen de fracciones', date: '2027-02-04' },
];
// El alumno 3 no tiene nada
const notas: GradeMap = { i1: { s1: 9.5, s2: 6 }, i2: { s1: 3, s2: 6 }, i3: { s1: 8.5 } };
const asistencia: AttendanceMap = {};
const anotaciones: ClassMark[] = [{ id: 'm1', class_id: 'c1', student_id: 's1', type: 'participation', date: '2027-01-22', motivo: 'Ayudó a montar la red' }];
const bloques = { 'c1|Educación Física': { ...DEFAULT_BLOCK, enabled: false }, 'c1|Matemáticas': { ...DEFAULT_BLOCK, enabled: false } };

let guardados: CompetencyReport[] = [];
function Pantalla({ iniciales = [] }: { iniciales?: CompetencyReport[] }) {
  const [reports, setReports] = useState<CompetencyReport[]>(iniciales);
  useEffect(() => { guardados = reports; }, [reports]);
  const clave = (r: CompetencyReport) => `${r.student_id}|${r.period}|${r.tipo ?? ''}`;
  return (
    <I18nProvider><ToastProvider>
      <Reports classes={[clase]} students={alumnos} evaluations={[]} rubrics={[]} dianas={[]}
        gradeCategories={categorias} gradeItems={actividades} grades={notas} attendance={asistencia}
        classMarks={anotaciones} marksConfigs={bloques} reports={reports}
        onAddReport={r => setReports(prev => [r, ...prev.filter(x => clave(x) !== clave(r))])}
        onAddReports={rs => setReports(prev => [...rs, ...prev.filter(x => !rs.some(r => clave(r) === clave(x)))])}
        onUpdateReport={r => setReports(prev => prev.map(x => (x.id === r.id ? r : x)))}
        onDeleteReport={id => setReports(prev => prev.filter(x => x.id !== id))}
        onNav={() => {}} />
    </ToastProvider></I18nProvider>
  );
}
const elegir = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`${nombre}$`), pressed: false }));
const aAsignatura = () => fireEvent.click(screen.getByRole('tab', { name: 'De la asignatura' }));
const asignatura = (a: string) => fireEvent.change(screen.getByLabelText('Asignatura'), { target: { value: a } });

describe('Informes de la asignatura', () => {
  it('por reglas: se revisa, se guarda aparte del de seguimiento y habla solo de esa asignatura', () => {
    render(<Pantalla />);
    aAsignatura();
    asignatura('Educación Física');
    elegir('Alumno 1');
    fireEvent.click(screen.getByRole('button', { name: 'Crear por reglas' }));
    const texto = (screen.getByLabelText('Párrafo para la familia') as HTMLTextAreaElement).value;
    expect(texto).toContain('Sus puntos fuertes han sido: «Deportes de raqueta»');
    expect(texto).toContain('Necesita reforzar estos aspectos: «Circuito de habilidades»');
    expect(texto).not.toMatch(/fracciones|competencia|Ayudó/);
    expect(guardados).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(guardados).toHaveLength(1);
    expect(guardados[0]).toMatchObject({ tipo: 'asignatura', period: '2ª evaluación', text: '' });
    expect(guardados[0].asignaturas).toEqual([{ asignatura: 'Educación Física', texto, origen: 'reglas' }]);
    // El de seguimiento sigue sin hacer
    fireEvent.click(screen.getByRole('tab', { name: 'Seguimiento y competencial' }));
    elegir('Alumno 1');
    expect(screen.getByRole('button', { name: 'Informe de seguimiento' })).toBeTruthy();
  });

  it('con «Todas», un bloque por asignatura; el párrafo de cada una va a su sitio', () => {
    render(<Pantalla />);
    aAsignatura();
    asignatura('');
    elegir('Alumno 1');
    expect(screen.getByRole('region', { name: 'Educación Física' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Matemáticas' })).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Crear por reglas' })[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(guardados[0].asignaturas?.map(p => p.asignatura)).toEqual(['Matemáticas']);
  });

  it('toda la clase de una vez: solo quien tiene datos, con un solo informe por alumno', () => {
    render(<Pantalla />);
    aAsignatura();
    asignatura('');
    fireEvent.click(screen.getByRole('button', { name: 'Crear los de la clase' }));
    expect(guardados.map(r => r.student_id).sort()).toEqual(['s1', 's2']);
    expect(guardados.find(r => r.student_id === 's1')?.asignaturas?.map(p => p.asignatura)).toEqual(['Educación Física', 'Matemáticas']);
    expect(guardados.find(r => r.student_id === 's2')?.asignaturas?.map(p => p.asignatura)).toEqual(['Educación Física']);
    expect(screen.getByText(/3 párrafos creados/)).toBeTruthy();
  });

  it('con la IA: recibe los hechos sin notas ni motivo y el texto se revisa antes de guardar', async () => {
    ia.conClave = true;
    ia.respuesta = '«Alumno 1 ha disfrutado mucho de las raquetas y debe practicar el circuito.»';
    render(<Pantalla />);
    aAsignatura();
    asignatura('Educación Física');
    elegir('Alumno 1');
    fireEvent.click(screen.getByRole('button', { name: 'Redactar con IA' }));
    await waitFor(() => expect(screen.getByLabelText('Párrafo para la familia')).toBeTruthy());
    expect((screen.getByLabelText('Párrafo para la familia') as HTMLTextAreaElement).value).toBe('Alumno 1 ha disfrutado mucho de las raquetas y debe practicar el circuito.');
    expect(ia.llamadas).toHaveLength(1);
    expect(ia.llamadas[0]).toContain('Deportes de raqueta');
    expect(ia.llamadas[0]).toContain('No hables de competencias clave');
    expect(ia.llamadas[0]).not.toMatch(/9[.,]5|Ayudó|fracciones/);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(guardados[0].asignaturas?.[0].origen).toBe('ia');
  });

  it('se recuerda la pestaña elegida', () => {
    render(<Pantalla />);
    aAsignatura();
    cleanup();
    render(<Pantalla />);
    expect(screen.getByRole('tab', { name: 'De la asignatura' }).getAttribute('aria-selected')).toBe('true');
  });
});
