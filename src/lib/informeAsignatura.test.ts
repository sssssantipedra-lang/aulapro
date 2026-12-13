/**
 * El informe de la asignatura (13-12-2026): qué hechos salen de cada asignatura, el párrafo por reglas, lo que se
 * le manda a la IA y cómo se guardan los párrafos.
 */
import { describe, it, expect } from 'vitest';
import type { AttendanceMap, Class, ClassMark, CompetencyReport, EvalDiana, Evaluation, GradeCategory, GradeItem, GradeMap, LearningSituation, Rubric, Student } from '../types';
import type { SesionEF } from '../types/ef';
import { DEFAULT_BLOCK, type MarksInput } from '../services/classMarks';
import { translate, EN_DICT } from '../i18n';
import { CA } from '../i18n/ca';
import { claseDelPeriodo } from './informeSeguimiento';
import {
  conParrafo, hayQueMejorar, hechosDeAsignatura, limpiarRespuesta, mismaAsignatura, parrafoPorReglas, peticionParaIA,
  soloAsignaturas, textoDeInforme, textosParaTraducir, type DatosDeAsignatura,
} from './informeAsignatura';
import { partesDeInforme, informeEnTexto } from './informeDocumento';

const es = (k: string, v?: Record<string, string | number>) => translate('es', k, v);
const en = (k: string, v?: Record<string, string | number>) => translate('en', k, v);

const HOY = '2026-12-10';
const P1 = '1ª evaluación';
const cls: Class = { id: 'c1', name: '1.º ESO A', subject: 'Educación Física', subjects: ['Educación Física', 'Matemáticas'] } as Class;
const alumno = (id: string): Student => ({ id, name: `Alumno ${id}`, class_id: 'c1', email: '', photo: null, alerts: [], notes: '' } as Student);
const cat = (id: string, weight: number, subject: string, name = id): GradeCategory => ({ id, class_id: 'c1', name, weight, subject });
const item = (id: string, category_id: string, date: string, name = `Actividad ${id}`): GradeItem => ({ id, class_id: 'c1', category_id, name, date });
const marca = (id: string, type: ClassMark['type'], date: string, subject?: string): ClassMark => ({ id, class_id: 'c1', student_id: 'a', type, date, ...(subject ? { subject } : {}) });

function cuaderno(extra: Partial<MarksInput> = {}): MarksInput {
  const apagado = { ...DEFAULT_BLOCK, enabled: false };
  const grades: GradeMap = {
    rq: { a: 9.5, b: 4 }, cir: { a: 3, b: 6 }, tr: { a: 7.5, b: 6 },
    mx: { a: 2, b: 9 },
  };
  return {
    classes: [cls], students: ['a', 'b'].map(alumno),
    gradeCategories: [
      cat('practica', 60, 'Educación Física', 'Práctica'), cat('teoria', 40, 'Educación Física', 'Teoría'),
      cat('examenes', 100, 'Matemáticas', 'Exámenes'),
    ],
    gradeItems: [
      item('rq', 'practica', '2026-10-10', 'Deportes de raqueta'), item('cir', 'practica', '2026-11-10', 'Circuito de habilidades'),
      item('tr', 'teoria', '2026-11-20', 'Trabajo de nutrición'), item('mx', 'examenes', '2026-11-12', 'Examen de fracciones'),
    ],
    grades, classMarks: [], marksConfigs: { 'c1|Educación Física': apagado, 'c1|Matemáticas': apagado },
    ...extra,
  };
}

const rubrica: Rubric = {
  id: 'r1', name: 'Juego limpio', class_id: 'c1', subject: 'Educación Física',
  criteria: [{ id: 'k1', name: 'Respeto de las normas', descriptors: {} }, { id: 'k2', name: 'Cooperación con el equipo', descriptors: {} }],
};
const escala = { id: 'd1', name: 'Calentamiento', tipo: 'registro', class_id: 'c1', subject: 'Educación Física', items: [{ id: 'i1', name: 'Calienta sin que se lo pidan', weight: 1 }] } as unknown as EvalDiana;
const evaluacion = (id: string, rubric_id: string, scores: Record<string, number>, date = '2026-11-01'): Evaluation => ({
  id, rubric_id, rubric_name: 'x', student_id: 'a', student_name: 'Alumno a', class_id: 'c1', date, scores, notes: '',
});

function datos(asignatura: string, extra: Partial<DatosDeAsignatura> = {}, d: MarksInput = cuaderno()): DatosDeAsignatura {
  return {
    clase: claseDelPeriodo(d, cls, P1, HOY, {}), alumno: 'a', asignatura,
    attendance: {}, evaluations: [], rubrics: [rubrica], dianas: [escala], ...extra,
  };
}

describe('los hechos de una asignatura', () => {
  it('solo cuenta las notas de esa asignatura: categorías y actividades fuertes y flojas', () => {
    const h = hechosDeAsignatura(datos('Educación Física'));
    expect(h.nivel).not.toBeNull();
    expect(h.fuertes.map(p => p.nombre)).toEqual(['Deportes de raqueta', 'Teoría']);
    expect(h.flojos.map(p => p.nombre)).toEqual(['Circuito de habilidades']);
    expect(JSON.stringify(h)).not.toMatch(/fracciones|Exámenes/);
    const m = hechosDeAsignatura(datos('Matemáticas'));
    expect(m.nivel).toBe('bajo');
    expect(m.flojos.map(p => p.nombre)).toEqual(expect.arrayContaining(['Examen de fracciones', 'Exámenes']));
    expect(JSON.stringify(m)).not.toMatch(/raqueta/);
  });

  it('los criterios de las rúbricas y escalas de la asignatura, por su nivel; la autoevaluación no cuenta', () => {
    const evaluations = [
      evaluacion('e1', 'r1', { k1: 4, k2: 1 }), evaluacion('e2', 'd1', { i1: 2 }),
      evaluacion('e3', 'autoeval', { k1: 1 }), evaluacion('e4', 'r1', { k1: 1 }, '2027-02-01'),
    ];
    const h = hechosDeAsignatura(datos('Educación Física', { evaluations }));
    expect(h.fuertes.map(p => p.nombre)).toEqual(expect.arrayContaining(['Respeto de las normas', 'Calienta sin que se lo pidan']));
    expect(h.flojos.map(p => p.nombre)).toContain('Cooperación con el equipo');
    expect(hechosDeAsignatura(datos('Matemáticas', { evaluations })).fuertes.map(p => p.nombre)).not.toContain('Respeto de las normas');
  });

  it('las anotaciones solo se cuentan, por tipo, y sin motivo; sin asignatura son de la principal', () => {
    const classMarks: ClassMark[] = [
      { ...marca('m1', 'participation', '2026-10-02'), motivo: 'algo privado' }, marca('m2', 'ef-esfuerzo', '2026-10-03'),
      marca('m3', 'participation', '2026-10-04'), marca('m4', 'ef-ropa', '2026-10-05'), marca('m5', 'homework', '2026-10-06', 'Matemáticas'),
    ];
    const h = hechosDeAsignatura(datos('Educación Física', {}, cuaderno({ classMarks })));
    expect(h.positivas).toEqual([{ etiqueta: 'Participa', n: 2 }, { etiqueta: 'Se esfuerza', n: 1 }]);
    expect(h.negativas).toEqual([{ etiqueta: 'Sin equipación', n: 1 }]);
    expect(JSON.stringify(h)).not.toContain('privado');
    expect(hechosDeAsignatura(datos('Matemáticas', {}, cuaderno({ classMarks }))).negativas).toEqual([{ etiqueta: 'Sin tarea', n: 1 }]);
  });

  it('las pruebas físicas solo en Educación Física, con si ha mejorado su marca anterior', () => {
    const ef = {
      pruebas: [{ id: 'p1', nombre: 'Salto horizontal', categoria: 'fuerza', unidad: 'cm', mejor: 'mas', descripcion: '', propia: true }],
      marcas: [
        { id: 'x1', pruebaId: 'p1', alumnoId: 'a', fecha: '2026-06-01', valor: 150 },
        { id: 'x2', pruebaId: 'p1', alumnoId: 'a', fecha: '2026-11-01', valor: 162 },
      ],
    } as DatosDeAsignatura['ef'];
    expect(hechosDeAsignatura(datos('Educación Física', { ef })).pruebas).toEqual([{ nombre: 'Salto horizontal', mejora: true }]);
    expect(hechosDeAsignatura(datos('Matemáticas', { ef })).pruebas).toEqual([]);
  });

  it('lo trabajado: las situaciones de su área y sus sesiones de la evaluación', () => {
    const sdas = [
      { id: 's1', title: 'Raquetas en el patio', class_id: 'c1', date: '2026-10-01', request: { areas: ['Educación Física'] } },
      { id: 's2', title: 'Fracciones en la cocina', class_id: 'c1', date: '2026-10-01', request: { areas: ['Matemáticas'] } },
    ] as unknown as LearningSituation[];
    const sesiones = [
      { id: 'x', titulo: 'Bádminton', claseId: 'c1', fecha: '2026-10-20', sdaId: 's1' },
      { id: 'y', titulo: 'Sesión suelta', claseId: 'c1', fecha: '2026-10-21' },
    ] as unknown as SesionEF[];
    const h = hechosDeAsignatura(datos('Educación Física', { sdas, sesiones }));
    // Con dos asignaturas, una sesión sin situación no se sabe de cuál es
    expect(h.contenidos).toEqual(['Raquetas en el patio']);
    expect(mismaAsignatura('educacion fisica', 'EF')).toBe(true);
    expect(mismaAsignatura('Música', 'Matemáticas')).toBe(false);
  });

  it('sin nada en la asignatura no hay datos', () => {
    const vacio = cuaderno({ grades: {} });
    expect(hechosDeAsignatura(datos('Educación Física', {}, vacio)).hayDatos).toBe(false);
  });
});

describe('el párrafo por reglas', () => {
  it('dice lo que va bien y lo que hay que reforzar, sin notas ni competencias', () => {
    const h = hechosDeAsignatura(datos('Educación Física'));
    const p = parrafoPorReglas(h, 'Alumno a', P1, es, 'es-ES');
    expect(p).toContain('Educación Física durante la 1.ª evaluación');
    expect(p).toContain('Sus puntos fuertes han sido: «Deportes de raqueta» y teoría.');
    expect(p).toContain('Necesita reforzar estos aspectos: «Circuito de habilidades».');
    expect(p).toContain('Le ayudará repasar');
    // Ninguna nota: el único número es el de la evaluación
    expect(p.replace('1.ª', '')).not.toMatch(/\d|competencia|STEM|CCL/);
  });

  it('si no hay nada que mejorar, no se inventa: anima a seguir así', () => {
    const d = cuaderno({ grades: { rq: { a: 9 }, cir: { a: 8.5 }, tr: { a: 9 } } });
    const classMarks = [marca('m1', 'participation', '2026-10-02'), marca('m2', 'behavior-good', '2026-10-03')];
    const attendance: AttendanceMap = { c1: Object.fromEntries(['2026-10-01', '2026-10-02', '2026-10-05', '2026-10-06', '2026-10-07'].map(f => [f, { a: 'present' }])) } as AttendanceMap;
    const h = hechosDeAsignatura(datos('Educación Física', { attendance }, { ...d, classMarks }));
    expect(hayQueMejorar(h)).toBe(false);
    const p = parrafoPorReglas(h, 'Alumno a', P1, es, 'es-ES');
    expect(p).toMatch(/^Alumno a ha hecho un trabajo excelente/);
    expect(p).toContain('En clase se ha valorado especialmente su juego limpio y participación.');
    expect(p).toContain('Ha asistido a clase con regularidad y puntualidad.');
    expect(p).toMatch(/Le animamos a seguir así\.$/);
    expect(p).not.toMatch(/reforzar|mejorar/);
  });

  it('las anotaciones negativas llevan su propuesta concreta', () => {
    const d = cuaderno({ grades: { rq: { a: 7 } } });
    const classMarks = [marca('m1', 'ef-ropa', '2026-10-02'), marca('m2', 'ef-aseo', '2026-10-03'), marca('m3', 'ef-ropa', '2026-10-09')];
    const p = parrafoPorReglas(hechosDeAsignatura(datos('Educación Física', {}, { ...d, classMarks })), 'Alumno a', P1, es, 'es-ES');
    expect(p).toContain('Sería de ayuda revisar en casa que traiga la equipación y la bolsa de aseo los días de clase.');
  });

  it('en inglés', () => {
    const h = hechosDeAsignatura(datos('Educación Física'));
    const p = parrafoPorReglas(h, 'Student a', P1, en, 'en-GB');
    expect(p).toContain('Strong points:');
    expect(p).not.toMatch(/Destaca|Necesita/);
  });

  it('todos los textos están en inglés y en catalán, con las mismas variables, sin rayas largas', () => {
    const vars = (s: string) => (s.match(/\{[a-z_]+\}/gi) ?? []).sort().join(',');
    const textos = textosParaTraducir();
    expect(textos.filter(k => !(k in EN_DICT) || !(k in CA))).toEqual([]);
    expect(textos.filter(k => vars(EN_DICT[k]) !== vars(k) || vars(CA[k]) !== vars(k))).toEqual([]);
    for (const k of textos) for (const x of [k, EN_DICT[k], CA[k]]) expect(x).not.toMatch(/—|profes\b/i);
  });
});

describe('la petición a la IA', () => {
  it('lleva los hechos ya valorados, sin notas, y le prohíbe valorar y hablar de competencias', () => {
    const sdas = [{ id: 's1', title: 'Raquetas en el patio', class_id: 'c1', date: '2026-10-01', request: { areas: ['Educación Física'] } }] as unknown as LearningSituation[];
    const h = hechosDeAsignatura(datos('Educación Física', { sdas }));
    const { system, user } = peticionParaIA(h, 'Alumno a', 'durante la 1.ª evaluación', false);
    expect(system).toMatch(/No inventas datos/);
    expect(user).toContain('Puntos fuertes: Deportes de raqueta; Teoría');
    expect(user).toContain('Qué reforzar: Circuito de habilidades');
    expect(user).toContain('NO lo enumeres');
    expect(user).toContain('Raquetas en el patio');
    expect(user).toMatch(/No hables de competencias clave/);
    expect(user).toMatch(/No pongas notas/);
    expect(user).not.toMatch(/9[.,]5|sobre 10/);
  });

  it('sin nada que reforzar le dice que no invente nada', () => {
    const h = hechosDeAsignatura(datos('Educación Física', {}, cuaderno({ grades: { rq: { a: 9 } } })));
    expect(peticionParaIA(h, 'Alumno a', 'x', false).user).toContain('no inventes nada que mejorar');
    expect(peticionParaIA(h, 'Alumno a', 'x', true).user).toContain('do not invent anything to improve');
  });

  it('los textos libres del docente pasan por el filtro de datos de salud', () => {
    const d = cuaderno({ gradeItems: [item('rq', 'practica', '2026-10-10', 'Adaptación por TDAH')], grades: { rq: { a: 9 } } });
    const { user } = peticionParaIA(hechosDeAsignatura(datos('Educación Física', {}, d)), 'Alumno a', 'x', false);
    expect(user).not.toContain('TDAH');
  });

  it('la respuesta se limpia: sin comillas, sin negritas y en un párrafo', () => {
    expect(limpiarRespuesta('«**Alumno a** ha trabajado bien.\n\nSigue así.»')).toBe('Alumno a ha trabajado bien. Sigue así.');
  });
});

describe('guardar y entregar', () => {
  const base: CompetencyReport = {
    id: 'r', student_id: 'a', student_name: 'Alumno a', class_id: 'c1', period: P1, date: '2026-12-10', text: '', tipo: 'asignatura',
  };
  const orden = ['Educación Física', 'Matemáticas'];

  it('un párrafo por asignatura, en el orden de la clase; sin texto, la asignatura sale', () => {
    let r = conParrafo(base, { asignatura: 'Matemáticas', texto: 'Mates.', origen: 'reglas' }, orden);
    r = conParrafo(r, { asignatura: 'Educación Física', texto: ' EF. ', origen: 'ia' }, orden);
    expect(r.asignaturas?.map(p => [p.asignatura, p.texto])).toEqual([['Educación Física', 'EF.'], ['Matemáticas', 'Mates.']]);
    r = conParrafo(r, { asignatura: 'Matemáticas', texto: '  ', origen: 'mano' }, orden);
    expect(r.asignaturas?.map(p => p.asignatura)).toEqual(['Educación Física']);
    expect(textoDeInforme(r)).toBe('Educación Física: EF.');
  });

  it('el documento: con una asignatura, va en el título; con varias, cada una con el suyo; el pie dice quién lo redactó', () => {
    const r = conParrafo(conParrafo(base, { asignatura: 'Matemáticas', texto: 'Mates.', origen: 'reglas' }, orden),
      { asignatura: 'Educación Física', texto: 'EF.', origen: 'ia' }, orden);
    const c = { grupo: '1.º ESO A', t: es, locale: 'es-ES', etiquetaCompetencia: () => '' };
    const todas = partesDeInforme(r, c);
    expect(todas.titulo).toBe('Informe de las asignaturas');
    expect(todas.parrafos).toEqual([{ titulo: 'Educación Física', texto: 'EF.' }, { titulo: 'Matemáticas', texto: 'Mates.' }]);
    expect(todas.pie).toMatch(/inteligencia artificial/);
    expect(todas.competencias).toEqual([]);
    const una = partesDeInforme(soloAsignaturas(r, ['Matemáticas']), c);
    expect(una.titulo).toBe('Informe de Matemáticas');
    expect(una.parrafos).toEqual([{ titulo: '', texto: 'Mates.' }]);
    expect(una.pie).not.toMatch(/inteligencia artificial/);
    expect(informeEnTexto(r, c)).toContain('Educación Física\nEF.');
  });
});
