import { describe, expect, it } from 'vitest';
import type { Class, Student } from '../types';
import { libroDeAsistencia, resumenDeAsistencia, archivoDeAsistencia } from './exportarAsistencia';
import { libroDelActa, archivoDelActa } from './exportarActa';
import { libroDeCompetencias } from './exportarCompetencias';
import type { Celda, Hoja } from './hojaCalculo';

const t = (k: string, v?: Record<string, string | number>) => k.replace(/@@.*$/, '').replace(/\{(\w+)\}/g, (_, x) => String(v?.[x] ?? ''));
const cls = { id: 'c1', name: '3.º ESO B' } as Class;
const alumnos = ['Alumno 1', 'Alumno 2', '+34 Alumno 3'].map((name, k) => ({ id: `s${k}`, name, class_id: 'c1' } as Student));
const v = (c: Celda | undefined) => (c ? c.v : null);
const filaDe = (h: Hoja, a: string) => h.filas.find(f => v(f[0]) === a || v(f[1]) === a)!;
const ESTADOS = {
  present: { label: 'Presente', short: 'P' }, absent: { label: 'Falta', short: 'F' },
  late: { label: 'Retraso', short: 'R' }, justified: { label: 'Justificada', short: 'J' },
};

describe('asistencia en Excel', () => {
  const registro = {
    '2026-11-03': { s0: 'present', s1: 'absent', s2: 'late' },
    '2026-11-02': { s0: 'present', s1: 'justified' },
    '2026-11-04': { s0: 'absent' },
  } as const;
  const libro = libroDeAsistencia({ cls, alumnado: alumnos, registro, estados: ESTADOS, exportado: '2026-12-01', t });

  it('el resumen cuenta como la pantalla: retrasos y justificadas son asistencia', () => {
    const r = resumenDeAsistencia(alumnos, Object.keys(registro), registro);
    expect(r.map(x => x.pct)).toEqual([67, 50, 100]);
    const [resumen] = libro.hojas;
    expect(resumen.nombre).toBe('Resumen');
    expect(filaDe(resumen, 'Alumno').map(v)).toEqual(['Alumno', 'Presente', 'Falta', 'Retraso', 'Justificada', 'Días con registro', 'Asistencia']);
    expect(filaDe(resumen, 'Alumno 1').map(v)).toEqual(['Alumno 1', 2, 1, 0, 0, 3, 0.67]);
    expect(filaDe(resumen, '+34 Alumno 3')[0]).toEqual({ t: 'texto', v: '+34 Alumno 3' });
    expect(resumen.filas[0].map(v)).toEqual(['Clase', '3.º ESO B', 'Exportado el', '2026-12-01']);
    expect(resumen.filas[1].map(v)).toEqual(['Días registrados', 3, 'Desde', '2026-11-02', 'Hasta', '2026-11-04']);
    // La media del grupo, solo del porcentaje (la de los días de cada estado no dice nada)
    expect(filaDe(resumen, 'Media del grupo').map(v)).toEqual(['Media del grupo', null, null, null, null, null, 0.7233]);
  });

  it('por días: una columna por día con su fecha, del más antiguo al más reciente', () => {
    const dias = libro.hojas[1];
    const cab = filaDe(dias, 'Alumno');
    expect(cab.map(v)).toEqual(['Alumno', '2026-11-02', '2026-11-03', '2026-11-04']);
    expect(cab[1]?.t).toBe('fecha');
    expect(filaDe(dias, 'Alumno 2').map(v)).toEqual(['Alumno 2', 'J', 'F', null]);
    expect(archivoDeAsistencia({ cls, exportado: '2026-12-01', t })).toBe('asistencia 3.º ESO B 2026-12-01');
  });
});

describe('acta en Excel', () => {
  const libro = libroDelActa({
    cls, subject: 'Matemáticas', periodo: '1ª evaluación', rango: { desde: '2026-09-01', hasta: '2026-12-31' },
    docente: 'Profesor', curso: '2026-2027', exportado: '2026-12-01', t, textoRegla: '',
    columnas: [{ nombre: 'Pruebas', pct: 40 }, { nombre: 'Tareas', pct: 40 }, { nombre: 'Trabajo diario', pct: 20 }],
    filas: [
      { n: 1, nombre: 'Alumno 1', celdas: [6.25, 7, 8], final: 6.9, calificacion: 'Bien (BI)' },
      { n: 2, nombre: 'Alumno 2', celdas: [3, null, 5], final: 3.7, calificacion: 'Insuficiente (IN)' },
      { n: 3, nombre: 'Alumno 3', celdas: [null, null, null], final: null, calificacion: null },
    ],
    claves: { titulo: 'Competencias clave', detalle: 'sobre 4', columnas: [{ clave: 'CCL', texto: 'Comunicación lingüística' }], filas: [{ n: 1, nombre: 'Alumno 1', valores: [3.25] }] },
  });

  it('el acta con el desglose, la nota, la calificación y el resumen del grupo', () => {
    const [acta] = libro.hojas;
    expect(acta.nombre).toBe('Acta');
    expect(filaDe(acta, 'Nº').map(v)).toEqual(['Nº', 'Alumno/a', 'Pruebas', 'Tareas', 'Trabajo diario', 'Nota', 'Calificación']);
    expect(filaDe(acta, 'Peso').map(v)).toEqual([null, 'Peso', 0.4, 0.4, 0.2, null, null]);
    expect(filaDe(acta, 'Alumno 1').map(v)).toEqual([1, 'Alumno 1', 6.3, 7, 8, 6.9, 'Bien (BI)']);
    expect(filaDe(acta, 'Alumno 3').map(v)).toEqual([3, 'Alumno 3', null, null, null, null, null]);
    // Los pesos encima de los nombres; los nombres, justo encima del alumnado y con el filtro
    const nombres = acta.filas.indexOf(filaDe(acta, 'Nº'));
    expect(acta.filas.indexOf(filaDe(acta, 'Peso'))).toBe(nombres - 1);
    expect(acta.filtro?.fila).toBe(nombres);
    expect(acta.fijar).toEqual({ filas: nombres + 1, columnas: 2 });
    expect(filaDe(acta, 'Media del grupo')[5]).toEqual({ t: 'numero', v: 5.3, f: 'nota1' });
    expect(filaDe(acta, 'Con calificación positiva').map(v)).toEqual([null, 'Con calificación positiva', 1]);
    expect(filaDe(acta, 'Sin calificar').map(v)).toEqual([null, 'Sin calificar', 1]);
    expect(acta.filas[0].map(v)).toEqual(['Grupo', '3.º ESO B', 'Materia', 'Matemáticas']);
    expect(acta.filas[1].map(v)).toEqual(['Periodo', '1ª evaluación', 'Desde', '2026-09-01', 'Hasta', '2026-12-31', 'Exportado el', '2026-12-01']);
    expect(acta.filas[2].map(v)).toEqual(['Docente', 'Profesor', 'Curso', '2026-2027']);
  });

  it('las competencias clave en su hoja, con la leyenda', () => {
    expect(libro.hojas.map(h => h.nombre)).toEqual(['Acta', 'Competencias clave']);
    const h = libro.hojas[1];
    expect(filaDe(h, 'Alumno 1').map(v)).toEqual([1, 'Alumno 1', 3.3]);
    expect(filaDe(h, 'CCL').map(v)).toEqual(['CCL', 'Comunicación lingüística']);
    expect(archivoDelActa({ cls, subject: 'Matemáticas', periodo: '1ª evaluación', exportado: '2026-12-01', t })).toBe('acta 3.º ESO B Matemáticas 1ª evaluación 2026-12-01');
  });
});

describe('competencias del cuaderno en Excel', () => {
  it('una columna por competencia específica y la del área, con la leyenda y la norma', () => {
    const [h] = libroDeCompetencias({
      cls, asignatura: 'Mates', materia: 'Matemáticas', periodo: 'Final de curso', rango: null, exportado: '2026-12-01',
      norma: 'Decreto 107/2022', t,
      competencias: [{ n: 1, texto: 'Interpretar problemas' }, { n: 2, texto: 'Analizar soluciones' }],
      filas: [{ nombre: 'Alumno 1', notas: [7.25, null], area: 7.25 }, { nombre: 'Alumno 2', notas: [5, 6], area: 5.5 }],
    }).hojas;
    expect(filaDe(h, 'Alumno').map(v)).toEqual(['Alumno', 'CE1', 'CE2', 'Área por competencias']);
    expect(filaDe(h, 'Alumno 1').map(v)).toEqual(['Alumno 1', 7.25, null, 7.25]);
    // Sin redondear (6,375) y enseñada con un decimal, como la pantalla
    expect(filaDe(h, 'Media del grupo')[3]).toEqual({ t: 'numero', v: 6.375, f: 'nota' });
    expect(filaDe(h, 'Alumno 1')[1]).toMatchObject({ f: 'nota' });
    expect(filaDe(h, 'CE2').map(v)).toEqual(['CE2', 'Analizar soluciones']);
    expect(h.filas.some(f => v(f[0]) === 'Matemáticas, según Decreto 107/2022.')).toBe(true);
  });
});
