// @vitest-environment jsdom
/** El registro de anotaciones por alumno (12-12-2026): la hora al anotar hoy y el motivo que se guarda y se quita. */
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAppState } from './useAppState';
import { isoDate } from '../lib/utils';

function conEjemplo() {
  const h = renderHook(() => useAppState());
  act(() => h.result.current.loadDemoData('es'));
  return h;
}

describe('registro de anotaciones', () => {
  it('una anotación de hoy guarda la hora; una de otro día, no', () => {
    const { result } = conEjemplo();
    const a = result.current.students[0];
    act(() => result.current.addClassMark({ id: 'r-hoy', class_id: a.class_id, student_id: a.id, type: 'homework', date: isoDate() }, 'Sin tarea'));
    act(() => result.current.addClassMark({ id: 'r-otro', class_id: a.class_id, student_id: a.id, type: 'homework', date: '2026-01-15' }, 'Sin tarea'));
    expect(result.current.classMarks.find(m => m.id === 'r-hoy')!.hora).toMatch(/^\d\d:\d\d$/);
    expect(result.current.classMarks.find(m => m.id === 'r-otro')!.hora).toBeUndefined();
  });

  it('el motivo se guarda, se cambia y se quita sin tocar lo demás', () => {
    const { result } = conEjemplo();
    const a = result.current.students[0];
    act(() => result.current.addClassMark({ id: 'r1', class_id: a.class_id, student_id: a.id, type: 'behavior-bad', date: isoDate() }, 'Mal comportamiento'));
    const antes = result.current.classMarks.find(m => m.id === 'r1')!;
    act(() => result.current.setMotivoDeAnotacion('r1', 'Interrumpe al grupo', 'Mal comportamiento'));
    expect(result.current.classMarks.find(m => m.id === 'r1')).toEqual({ ...antes, motivo: 'Interrumpe al grupo' });
    act(() => result.current.setMotivoDeAnotacion('r1', undefined, 'Mal comportamiento'));
    const sin = result.current.classMarks.find(m => m.id === 'r1')!;
    expect(sin).toEqual(antes);
    expect('motivo' in sin).toBe(false);
  });
});
