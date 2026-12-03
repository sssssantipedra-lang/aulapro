import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import type { Class, ClassMark, GradeCategory, GradeItem, GradeMap, Student } from '../types';
import { DEFAULT_BLOCK, isMarksCategory, studentBlock, marksFor, type MarksInput } from '../services/classMarks';
import { aUnDecimal, categoriasDe, cuadernoDe, notasDeCurso, REGLA_CONTINUA, type ReglaFinal } from './cuadernoEvaluacion';
import { mediaDeCategoria, mediaPonderada } from './ponderacion';
import { archivoDelCuaderno, libroDelCuaderno, type DatosCuaderno } from './exportarCuaderno';
import { libroXlsx, serialDeFecha, type Celda, type Hoja } from './hojaCalculo';
import { translate } from '../i18n';
import { cuentaEn } from './periodos';

const HOY = '2027-02-10';
const t = (k: string, v?: Record<string, string | number>) => translate('es', k, v);
const cls: Class = { id: 'c1', name: '5.º A', subject: 'Lengua', subjects: ['Lengua'] } as Class;
const alumno = (id: string, name = `Alumno ${id}`): Student => ({ id, name, class_id: 'c1' } as Student);
const cat = (id: string, name: string, weight: number): GradeCategory => ({ id, class_id: 'c1', name, weight });
const item = (id: string, category_id: string, date: string, weight?: number): GradeItem =>
  ({ id, class_id: 'c1', category_id, name: `Act ${id}`, date, ...(weight !== undefined ? { weight } : {}) });
const marca = (id: string, student_id: string, type: ClassMark['type'], date: string): ClassMark => ({ id, class_id: 'c1', student_id, type, date });

/** Pruebas 40 y tareas 40, el bloque al 20 %; con pesos en las pruebas, una tarea sin fecha y un alumno sin notas. */
function cuaderno(bloque = true): MarksInput {
  const grades: GradeMap = {
    ex1: { a: 4, b: 8 }, ex1b: { a: 9, b: 5 }, ta1: { a: 6, b: 8 }, sin: { a: 10 },
    ex2: { a: 8, b: 6.5 }, ta2: { a: 9 },
    ex3: { a: 10, b: 3 },
  };
  return {
    classes: [cls], students: [alumno('a'), alumno('b'), alumno('c', '=HYPERLINK("x") Pérez')],
    gradeCategories: [cat('pr', 'Pruebas', 40), cat('ta', 'Tareas', 40)],
    gradeItems: [
      item('ex1', 'pr', '2026-10-20', 70), item('ex1b', 'pr', '2026-11-20', 30), item('ta1', 'ta', '2026-11-05'), item('sin', 'ta', ''),
      item('ex2', 'pr', '2027-02-03'), item('ta2', 'ta', '2027-01-20'),
      item('ex3', 'pr', '2027-05-10'),
    ],
    grades,
    classMarks: [
      marca('m1', 'a', 'homework', '2026-10-01'), marca('m2', 'a', 'participation', '2026-10-02'),
      marca('m3', 'b', 'behavior-bad', '2027-01-15'),
    ],
    marksConfigs: { 'c1|Lengua': { ...DEFAULT_BLOCK, points: bloque ? 2 : 1, enabled: bloque } },
  };
}

function datos(periodo: string, extra: Partial<DatosCuaderno> = {}): DatosCuaderno {
  const entrada = cuaderno();
  return {
    entrada, cls, subject: 'Lengua', alumnado: entrada.students as Student[], periodo, hoy: HOY, rangos: {},
    regla: REGLA_CONTINUA, exportado: '2027-02-10', t, locale: 'es-ES', ...extra,
  };
}

/** El valor de una celda como se leería: número, día o texto. */
const v = (c: Celda | undefined) => (c ? c.v : null);
const fila = (h: Hoja, etiqueta: string) => h.filas.find(f => f[0]?.t === 'texto' && f[0].v === etiqueta)!;
const filaDe = (h: Hoja, nombre: string) => h.filas.find(f => f[0]?.v === nombre)!;
const r2 = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100);

describe('el cuaderno de una evaluación en Excel', () => {
  const [hoja] = libroDelCuaderno(datos('1ª evaluación')).hojas;
  const vista = cuadernoDe(cuaderno(), '1ª evaluación', HOY, {});
  const cats = categoriasDe(vista, cls, 'Lengua');

  it('arriba, la clase, la asignatura, la evaluación con sus fechas y el día de exportación', () => {
    expect(hoja.nombre).toBe('1ª evaluación');
    // En dos filas, para que la cabecera fija sea baja
    expect(hoja.filas[0].map(v)).toEqual(['Clase', '5.º A', 'Asignatura', 'Lengua']);
    expect(hoja.filas[1].map(v)).toEqual(['Evaluación', '1ª evaluación', 'Desde', '2026-09-01', 'Hasta', '2026-12-31', 'Exportado el', '2027-02-10']);
    expect(hoja.filas[1][3]?.t).toBe('fecha');
    expect(hoja.filas[1][7]?.t).toBe('fecha');
  });

  it('una columna por actividad, con su categoría, su fecha y su peso debajo, y después el bloque, las medias y la nota', () => {
    expect(fila(hoja, 'Alumno').map(v)).toEqual([
      'Alumno', 'Act ex1', 'Act ex1b', 'Act sin', 'Act ta1',
      'Trabajo diario y actitud: Tareas', 'Trabajo diario y actitud: Comportamiento', 'Trabajo diario y actitud: Participación',
      'Media de Pruebas', 'Media de Tareas', 'Trabajo diario y actitud', 'Nota de la 1.ª evaluación',
    ]);
    expect(fila(hoja, 'Categoría').map(v)).toEqual([
      'Categoría', 'Pruebas', 'Pruebas', 'Tareas', 'Tareas', 'Trabajo diario y actitud', 'Trabajo diario y actitud',
      'Trabajo diario y actitud', 'Pruebas', 'Tareas', 'Trabajo diario y actitud', null,
    ]);
    // La actividad sin fecha va primero (como en el cuaderno) y con la fecha vacía
    expect(fila(hoja, 'Fecha').map(v)).toEqual(['Fecha', '2026-10-20', '2026-11-20', null, '2026-11-05', null, null, null, null, null, null, null]);
    expect(fila(hoja, 'Peso').map(v)).toEqual(['Peso', 0.7, 0.3, 0.5, 0.5, 0.3333, 0.3333, 0.3334, 0.4, 0.4, 0.2, null]);
    expect(fila(hoja, 'Peso')[1]).toMatchObject({ t: 'numero', f: 'porcentaje' });
    // La cabecera: categoría, fecha y peso encima, y los nombres justo encima del alumnado
    const k = hoja.filas.indexOf(fila(hoja, 'Alumno'));
    expect([k - 3, k - 2, k - 1].map(i => v(hoja.filas[i][0]))).toEqual(['Categoría', 'Fecha', 'Peso']);
    expect(v(hoja.filas[k + 1][0])).toBe('Alumno a');
  });

  it('los números son los del cuaderno', () => {
    const marcas = marksFor(cuaderno().classMarks, cls, 'Lengua').filter(m => cuentaEn(m.date, '1ª evaluación', HOY, {}));
    for (const s of cuaderno().students) {
      const f = filaDe(hoja, s.name);
      const items = (id: string) => vista.gradeItems.filter(i => i.category_id === id);
      const bloque = studentBlock(marcas.filter(m => m.student_id === s.id), { ...DEFAULT_BLOCK, points: 2 });
      const bloqueCat = cats.find(c => isMarksCategory(c.id))!;
      expect(f.slice(1).map(v)).toEqual([
        vista.grades.ex1[s.id] ?? null, vista.grades.ex1b[s.id] ?? null, vista.grades.sin[s.id] ?? null, vista.grades.ta1[s.id] ?? null,
        bloque.parts.homework.score, bloque.parts.behavior.score, bloque.parts.participation.score,
        mediaDeCategoria(items('pr'), vista.grades, s.id), mediaDeCategoria(items('ta'), vista.grades, s.id),
        mediaDeCategoria(items(bloqueCat.id), vista.grades, s.id),
        mediaPonderada(cats, vista.gradeItems, vista.grades, s.id),
      ]);
    }
    // Con pesos: 4 × 0,7 + 9 × 0,3
    expect(r2(v(filaDe(hoja, 'Alumno a')[8]) as number)).toBe(5.5);
    // La nota escrita va tal cual; las calculadas, sin redondear y enseñadas con un decimal
    expect(filaDe(hoja, 'Alumno a')[1]).toEqual({ t: 'numero', v: 4 });
    expect(filaDe(hoja, 'Alumno a')[8]).toMatchObject({ t: 'numero', f: 'nota' });
  });

  it('quien no tiene notas sale con las casillas vacías y la nota del bloque, como en el cuaderno', () => {
    const f = filaDe(hoja, '=HYPERLINK("x") Pérez');
    expect(f.slice(1, 5)).toEqual([null, null, null, null]);
    expect(v(f[11])).toBe(mediaPonderada(cats, vista.gradeItems, vista.grades, 'c'));
  });

  it('el nombre que parece una fórmula sigue siendo texto', () => {
    expect(filaDe(hoja, '=HYPERLINK("x") Pérez')[0]).toEqual({ t: 'texto', v: '=HYPERLINK("x") Pérez' });
  });

  it('la media del grupo va aparte, debajo, y la tabla tiene filtro y cabecera fija', () => {
    const media = fila(hoja, 'Media del grupo');
    expect(v(media[1])).toBe(6); // (4 + 8) / 2
    const cabecera = hoja.filas.indexOf(fila(hoja, 'Alumno'));
    const ultimo = hoja.filas.indexOf(filaDe(hoja, '=HYPERLINK("x") Pérez'));
    expect(hoja.filtro).toEqual({ fila: cabecera, hasta: ultimo, columnas: 12 });
    expect(hoja.fijar).toEqual({ filas: cabecera + 1, columnas: 1 });
    expect(hoja.filas.indexOf(media)).toBe(ultimo + 2);
  });

  it('sin bloque no hay columnas del bloque', () => {
    const entrada = cuaderno(false);
    const [h] = libroDelCuaderno(datos('1ª evaluación', { entrada })).hojas;
    expect(fila(h, 'Alumno').map(v)).toEqual(['Alumno', 'Act ex1', 'Act ex1b', 'Act sin', 'Act ta1', 'Media de Pruebas', 'Media de Tareas', 'Nota de la 1.ª evaluación']);
    expect(fila(h, 'Peso').map(v).slice(5)).toEqual([0.5, 0.5, null]);
  });

  it('el peso de cada categoría es lo que cuenta en la nota, también en los cuadernos de antes (categorías al 100 % y el bloque aparte)', () => {
    const entrada = { ...cuaderno(), gradeCategories: [cat('pr', 'Pruebas', 50), cat('ta', 'Tareas', 50)] };
    const [h] = libroDelCuaderno(datos('1ª evaluación', { entrada })).hojas;
    const peso = fila(h, 'Peso');
    const col = (nombre: string) => fila(h, 'Alumno').findIndex(c => v(c) === nombre);
    // Como el acta: 40 %, 40 % y 20 % (no 50, 50 y 20)
    expect([col('Media de Pruebas'), col('Media de Tareas'), col('Trabajo diario y actitud')].map(k => v(peso[k]))).toEqual([0.4, 0.4, 0.2]);
  });

  it('una evaluación sin actividades lo dice', () => {
    const [h] = libroDelCuaderno(datos('3ª evaluación', { entrada: { ...cuaderno(false), gradeItems: [] } })).hojas;
    expect(h.filas.some(f => v(f[0]) === 'Esta evaluación aún no tiene actividades ni anotaciones.')).toBe(true);
  });

  it('marca la adaptación curricular de quien la tiene', () => {
    const [h] = libroDelCuaderno(datos('1ª evaluación', { acs: { sigla: 'ACIS', tiene: s => s.id === 'b' } })).hojas;
    expect(v(fila(h, 'Alumno')[1])).toBe('Adaptación curricular');
    expect(v(filaDe(h, 'Alumno b')[1])).toBe('ACIS');
    expect(filaDe(h, 'Alumno a')[1]).toBeNull();
    expect(h.filas.some(f => v(f[0]) === 'ACIS: tiene una adaptación curricular significativa en esta materia.')).toBe(true);
  });

  it('el archivo dice la clase, la asignatura, la evaluación y el día', () => {
    expect(archivoDelCuaderno(datos('1ª evaluación'))).toBe('notas 5.º A Lengua 1ª evaluación 2027-02-10');
  });
});

describe('«Curso» en Excel', () => {
  const comprobar = (regla: ReglaFinal) => {
    const libro = libroDelCuaderno(datos('Final de curso', { regla }));
    const curso = notasDeCurso(cuaderno(), cls, 'Lengua', regla, HOY, {});
    const resumen = libro.hojas[0];
    expect(resumen.nombre).toBe('Resumen');
    for (const s of cuaderno().students) {
      const n = curso.notas.get(s.id)!;
      expect(filaDe(resumen, s.name).slice(1).map(v)).toEqual([...n.evaluaciones.map(aUnDecimal), aUnDecimal(n.final)]);
      expect(filaDe(resumen, s.name)[1]?.t === 'numero' || filaDe(resumen, s.name)[1] === null).toBe(true);
    }
    // Cada evaluación, en su hoja, con la nota de esa evaluación
    ['1ª evaluación', '2ª evaluación', '3ª evaluación'].forEach((p, k) => {
      const h = libro.hojas[k + 1];
      expect(h.nombre).toBe(p);
      const vista = curso.vistas[k];
      const ultima = fila(h, 'Alumno').length - 1;
      for (const s of cuaderno().students) expect(v(filaDe(h, s.name)[ultima])).toBe(curso.notas.get(s.id)!.evaluaciones[k]);
      // Solo sus actividades
      const actividades = fila(h, 'Alumno').map(v).filter(x => String(x).startsWith('Act '));
      expect(actividades.sort()).toEqual(vista.gradeItems.filter(i => !i.id.startsWith('marks:')).map(i => `Act ${i.id}`).sort());
    });
    return { libro, curso };
  };

  it('con la media de las evaluaciones: resumen con los pesos y una hoja por evaluación', () => {
    const regla: ReglaFinal = { modo: 'media', pesos: [30, 30, 40] };
    const { libro, curso } = comprobar(regla);
    expect(libro.hojas.map(h => h.nombre)).toEqual(['Resumen', '1ª evaluación', '2ª evaluación', '3ª evaluación']);
    const resumen = libro.hojas[0];
    expect(fila(resumen, 'Alumno').map(v)).toEqual(['Alumno', '1ª evaluación', '2ª evaluación', '3ª evaluación', 'Nota final']);
    expect(fila(resumen, 'Peso').map(v)).toEqual(['Peso', 0.3, 0.3, 0.4, null]);
    expect(v(resumen.filas[2][0])).toBe('Nota final: media de las evaluaciones (1ª evaluación 30% · 2ª evaluación 30% · 3ª evaluación 40%).');
    expect(resumen.filas[1].map(v)).toEqual(['Evaluación', 'Final de curso', 'Exportado el', '2027-02-10']);
    // Los nombres, justo encima del alumnado, con el filtro
    expect(resumen.filtro?.fila).toBe(resumen.filas.indexOf(fila(resumen, 'Alumno')));
    expect(filaDe(resumen, 'Alumno a')[4]).toMatchObject({ t: 'numero', f: 'nota1' });
    expect(curso.notas.get('a')!.final).not.toBeNull();
  });

  it('con evaluación continua: la final sale de todo el curso, en su propia hoja', () => {
    const { libro, curso } = comprobar(REGLA_CONTINUA);
    expect(libro.hojas.map(h => h.nombre)).toEqual(['Resumen', '1ª evaluación', '2ª evaluación', '3ª evaluación', 'Todo el curso']);
    const todo = libro.hojas[4];
    const ultima = fila(todo, 'Alumno').length - 1;
    expect(v(fila(todo, 'Alumno')[ultima])).toBe('Nota final');
    for (const s of cuaderno().students) expect(v(filaDe(todo, s.name)[ultima])).toBe(curso.notas.get(s.id)!.continua);
    expect(fila(todo, 'Alumno').map(v)).toContain('Act ex3');
    expect(libro.hojas[0].filas.some(f => f[0]?.t === 'texto' && /Peso/.test(f[0].v) && f.length > 1)).toBe(false);
  });

  it('el libro se escribe en .xlsx y se vuelve a leer con cada número en su sitio', () => {
    const libro = libroDelCuaderno(datos('Final de curso', { regla: { modo: 'media', pesos: [1, 1, 1] } }));
    const wb = XLSX.read(libroXlsx(XLSX as never, libro), { type: 'array' });
    expect(wb.SheetNames).toEqual(['Resumen', '1ª evaluación', '2ª evaluación', '3ª evaluación']);
    const ws = wb.Sheets['1ª evaluación'];
    const filas = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true, blankrows: true });
    const cab = filas.findIndex(f => f[0] === 'Alumno');
    expect(filas[cab - 2][1]).toBe(serialDeFecha('2026-10-20'));
    const a = filas.find(f => f[0] === 'Alumno a')!;
    expect(a[1]).toBe(4);
    expect(typeof a[a.length - 1]).toBe('number');
  });

  it('avisa de las actividades con fecha de otro curso, que no cuentan en ninguna evaluación', () => {
    const base = cuaderno();
    const entrada = { ...base, gradeItems: [...base.gradeItems, item('viejo', 'pr', '2025-10-10')], grades: { ...base.grades, viejo: { a: 5 } } };
    const [resumen] = libroDelCuaderno(datos('Final de curso', { entrada, regla: { modo: 'media', pesos: [1, 1, 1] } })).hojas;
    expect(resumen.filas.some(f => v(f[0]) === '1 actividades tienen fecha de otro curso: no cuentan en ninguna evaluación ni salen en estas hojas.')).toBe(true);
  });
});

describe('el Excel dice la misma nota que el cuaderno (un solo redondeo)', () => {
  // Una nota que con dos redondeos cambia: 4,9467 → 4,95 → 5,0 en vez de 4,9
  const entrada: MarksInput = {
    classes: [cls], students: [alumno('a')], gradeCategories: [cat('pr', 'Pruebas', 100)],
    gradeItems: [item('e1', 'pr', '2026-10-20')], grades: { e1: { a: 4.9467 } }, classMarks: [],
    marksConfigs: { 'c1|Lengua': { ...DEFAULT_BLOCK, enabled: false } },
  };
  const visto = (libro: ReturnType<typeof libroDelCuaderno>, hoja: string, alumnoNombre: string, col: string) => {
    const wb = XLSX.read(libroXlsx(XLSX as never, libro), { type: 'array' });
    const filas = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[hoja], { header: 1, raw: false, blankrows: true });
    const cab = filas.findIndex(f => f[0] === 'Alumno');
    return filas.find(f => f[0] === alumnoNombre)![(filas[cab] as unknown[]).indexOf(col)];
  };

  it('la hoja de la evaluación, el resumen y el cuaderno dicen 4,9', () => {
    const libro = libroDelCuaderno(datos('Final de curso', { entrada, alumnado: [alumno('a')], regla: { modo: 'media', pesos: [1, 1, 1] } }));
    expect(visto(libro, '1ª evaluación', 'Alumno a', 'Nota de la 1.ª evaluación')).toBe('4.9');
    expect(visto(libro, '1ª evaluación', 'Alumno a', 'Media de Pruebas')).toBe('4.9');
    expect(visto(libro, 'Resumen', 'Alumno a', '1ª evaluación')).toBe('4.9');
    expect(visto(libro, 'Resumen', 'Alumno a', 'Nota final')).toBe('4.9');
    const sola = libroDelCuaderno(datos('1ª evaluación', { entrada, alumnado: [alumno('a')] }));
    expect(visto(sola, '1ª evaluación', 'Alumno a', 'Nota de la 1.ª evaluación')).toBe('4.9');
  });
});
