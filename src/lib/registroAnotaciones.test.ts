import { describe, expect, it } from 'vitest';
import type { ClassMark } from '../types';
import { CURSO_ENTERO, EVALUACIONES } from './periodos';
import {
  MOTIVO_MAX, anotacionesDeAlumno, archivoDeAnotaciones, cuentaDeRegistro, libroDeAnotaciones, limpiarMotivo, porDias,
  textoDeAnotacion,
} from './registroAnotaciones';

const t = (k: string, vars?: Record<string, string | number>) =>
  k.replace(/@@.*$/, '').replace(/\{(\w+)\}/g, (_, v) => String(vars?.[v] ?? ''));

const m = (id: string, date: string, type: ClassMark['type'], extra: Partial<ClassMark> = {}): ClassMark =>
  ({ id, class_id: 'c1', student_id: 's1', type, date, ...extra });

const HOY = '2026-12-12';

describe('limpiarMotivo', () => {
  it('quita espacios y saltos de línea, y vacío es sin motivo', () => {
    expect(limpiarMotivo('  Habla   en\nclase ')).toBe('Habla en clase');
    expect(limpiarMotivo('   ')).toBeUndefined();
    expect(limpiarMotivo(undefined)).toBeUndefined();
  });
  it('corta lo que pasa del máximo', () => {
    expect(limpiarMotivo('a'.repeat(MOTIVO_MAX + 50))).toHaveLength(MOTIVO_MAX);
  });
});

describe('anotacionesDeAlumno', () => {
  const marks: ClassMark[] = [
    m('a', '2026-12-08', 'behavior-bad', { motivo: 'Interrumpe', hora: '09:10' }),
    m('b', '2026-12-08', 'participation', { hora: '10:30' }),
    m('c', '2026-12-08', 'homework'),
    m('d', '2026-12-10', 'behavior-good'),
    m('e', '2026-12-10', 'material', { student_id: 's2' }),
    m('f', '2026-02-03', 'homework'),
    m('g', '2026-12-10', 'homework', { subject: 'Inglés' }),
  ];

  it('solo las del alumno y de la evaluación, de la más reciente a la más antigua', () => {
    const r = anotacionesDeAlumno(marks, 's1', { periodo: EVALUACIONES[0], hoy: HOY });
    expect(r.map(x => x.id)).toEqual(['g', 'd', 'b', 'a', 'c']);
  });

  it('todo el curso incluye las de otras evaluaciones', () => {
    const r = anotacionesDeAlumno(marks, 's1', { periodo: CURSO_ENTERO, hoy: HOY });
    expect(r.map(x => x.id)).toContain('f');
  });

  it('filtra por signo y por asignatura', () => {
    const op = { periodo: EVALUACIONES[0], hoy: HOY };
    expect(anotacionesDeAlumno(marks, 's1', { ...op, signo: 'positivas' }).map(x => x.id)).toEqual(['d', 'b']);
    expect(anotacionesDeAlumno(marks, 's1', { ...op, signo: 'negativas' }).map(x => x.id)).toEqual(['g', 'a', 'c']);
    expect(anotacionesDeAlumno(marks, 's1', { ...op, asignatura: 'Inglés' }).map(x => x.id)).toEqual(['g']);
    expect(anotacionesDeAlumno(marks, 's1', { ...op, asignatura: '' }).map(x => x.id)).toEqual(['d', 'b', 'a', 'c']);
  });

  it('agrupa por días y cuenta', () => {
    const r = anotacionesDeAlumno(marks, 's1', { periodo: EVALUACIONES[0], hoy: HOY });
    expect(porDias(r).map(d => [d.dia, d.marks.length])).toEqual([['2026-12-10', 2], ['2026-12-08', 3]]);
    expect(cuentaDeRegistro(r)).toEqual({ positivas: 2, negativas: 3, conMotivo: 1 });
  });
});

describe('textoDeAnotacion', () => {
  it('dice el nombre y la parte del bloque', () => {
    const x = textoDeAnotacion(m('a', HOY, 'behavior-bad'), t, 'Matemáticas');
    expect(x.nombre).toBe('Mal comportamiento');
    expect(x.parte).not.toBe('');
  });
});

describe('libroDeAnotaciones', () => {
  it('una fila por anotación, con su fecha, su hora y su motivo', () => {
    const libro = libroDeAnotaciones({
      clase: '5.º A', asignaturaPrincipal: 'Matemáticas', periodo: '1.ª evaluación', signo: '', exportado: HOY,
      conAsignatura: false,
      alumnos: [{ nombre: 'Alumno 1', marks: [m('a', '2026-12-08', 'behavior-bad', { motivo: 'Interrumpe', hora: '09:10' })] }],
    }, t);
    const hoja = libro.hojas[0];
    expect(hoja.nombre).toBe('Anotaciones');
    const textos = hoja.filas.flat().filter(Boolean).map(c => String(c!.v));
    expect(textos).toEqual(expect.arrayContaining(['Alumno 1', 'Mal comportamiento', 'Resta', 'Interrumpe', '09:10', '2026-12-08', 'Motivo']));
    expect(textos).not.toContain('Asignatura');
  });

  it('sin anotaciones lo dice', () => {
    const libro = libroDeAnotaciones({
      clase: '5.º A', asignaturaPrincipal: 'Matemáticas', periodo: 'x', signo: '', exportado: HOY, conAsignatura: true,
      alumnos: [{ nombre: 'Alumno 1', marks: [] }],
    }, t);
    const textos = libro.hojas[0].filas.flat().filter(Boolean).map(c => String(c!.v));
    expect(textos).toContain('No hay anotaciones con este filtro.');
    expect(textos).toContain('Asignatura');
  });

  it('el archivo lleva el alumno y el día', () => {
    expect(archivoDeAnotaciones(t, HOY, '5.º A', 'Alumno 1')).toMatch(/Anotaciones Alumno 1 2026-12-12.*\.xlsx$/);
  });
});
