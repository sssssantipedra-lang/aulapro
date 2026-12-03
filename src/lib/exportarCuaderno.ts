/**
 * «Exportar a Excel» del cuaderno (1-12-2026): el libro que se descarga, armado con las mismas cuentas que enseña
 * el cuaderno (`cuadernoDe`, `notasDeCurso`, `mediaDeCategoria`, `mediaPonderada`, `studentBlock`), nunca con una
 * propia. Lo convierte en .xlsx `lib/hojaCalculo.ts`.
 *
 * Una hoja por evaluación, con los datos arriba (clase, asignatura, evaluación con sus fechas y día de exportación),
 * una fila por alumno en el orden de la lista y una columna por actividad; debajo del nombre de cada actividad, su
 * categoría, su fecha y su peso; después, las partes del bloque «Trabajo diario y actitud», la media de cada
 * categoría y la del bloque, y la nota de la evaluación. En «Curso», una hoja «Resumen» con la nota de cada
 * evaluación y la final (con la regla de la clase), una hoja por evaluación y, con evaluación continua, la hoja
 * «Todo el curso», de donde sale la final.
 */
import type { Class, GradeCategory, GradeItem, Student } from '../types';
import {
  BLOCK_ITEM_PREFIX, blockConfig, isMarksCategory, marksFor, nombreDelBloque, studentBlock, targetLabel, TARGETS,
  type MarksInput,
} from '../services/classMarks';
import {
  aUnDecimal, categoriasDe, cuadernoDe, notasDeCurso, porcentajesDeEvaluaciones, type ReglaFinal, type VistaDeCuaderno,
} from './cuadernoEvaluacion';
import { CURSO_ENTERO, cuentaEn, EN_FRASE, EVALUACIONES, rangoDe, type RangoDeFechas } from './periodos';
import { mediaDeCategoria, mediaPonderada, porcentajesEnCategoria } from './ponderacion';
import {
  fecha, filaDeMedias, nota, nota1, notaEscrita, porcentaje, texto, type Celda, type Fila, type Hoja, type Libro, type Traducir,
} from './hojaCalculo';

export type { Traducir } from './hojaCalculo';

export interface DatosCuaderno {
  /** El cuaderno de la clase, como lo arma el cuaderno (sus categorías, actividades, notas y anotaciones). */
  entrada: MarksInput;
  cls: Class;
  subject: string;
  /** El alumnado en el orden de la lista del cuaderno. */
  alumnado: Student[];
  periodo: string;
  hoy: string;
  rangos: Record<string, RangoDeFechas>;
  regla: ReglaFinal;
  /** El día de la exportación, `AAAA-MM-DD`. */
  exportado: string;
  /** La marca de quien tiene una adaptación curricular significativa en esta materia (la sigla de su comunidad). */
  acs?: { sigla: string; tiene: (s: Student) => boolean };
  t: Traducir;
  locale: string;
}

/** Una columna de la tabla: lo que va en cada fila de la cabecera y el valor de cada alumno. */
interface Columna {
  nombre: string;
  categoria?: string;
  fecha?: string;
  peso?: Celda;
  valor: (s: Student) => Celda;
}

/**
 * Las filas de datos de arriba, comunes a todas las hojas, en dos filas para que la cabecera fija sea baja: clase y
 * asignatura; la evaluación con sus fechas y el día de la exportación. Solo las etiquetas con algo a la derecha
 * ensanchan su columna (`anchosDe`), así que la asignatura va al final de su fila y se desborda si es larga.
 */
function datosDeArriba(d: DatosCuaderno, periodo: string): Fila[] {
  const { t } = d;
  const rango = rangoDe(periodo, d.hoy, d.rangos);
  return [
    [texto(t('Clase')), texto(d.cls.name), texto(t('Asignatura')), texto(d.subject)],
    [texto(t('Evaluación')), texto(t(periodo)),
      ...(rango ? [texto(t('Desde')), fecha(rango.desde), texto(t('Hasta')), fecha(rango.hasta)] : []),
      texto(t('Exportado el')), fecha(d.exportado)],
  ];
}

/** Las columnas de la marca de adaptación curricular, si alguien la tiene. */
function columnaAcs(d: DatosCuaderno): Columna[] {
  const acs = d.acs;
  if (!acs || !d.alumnado.some(acs.tiene)) return [];
  return [{ nombre: d.t('Adaptación curricular'), valor: s => (acs.tiene(s) ? texto(acs.sigla) : null) }];
}

/**
 * Las columnas de una evaluación (o de todo el curso): las actividades agrupadas por categoría como en el cuaderno,
 * las partes del bloque, la media de cada categoría, la del bloque y la nota.
 */
function columnasDe(d: DatosCuaderno, vista: VistaDeCuaderno, periodo: string, nombreNota: string, notaDe: (id: string) => number | null): Columna[] {
  const { t, cls, subject } = d;
  const cats = categoriasDe(vista, cls, subject);
  const propias = cats.filter(c => !isMarksCategory(c.id));
  const bloque = cats.find(c => isMarksCategory(c.id));
  // Las actividades de cada categoría en el orden del cuaderno: por fecha y, el mismo día, por nombre
  const deCategoria = (c: GradeCategory): GradeItem[] => vista.gradeItems
    .filter(i => i.category_id === c.id && i.class_id === cls.id)
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.name.localeCompare(b.name, 'es'));
  const grupos = propias.map(cat => ({ cat, items: deCategoria(cat) })).filter(g => g.items.length > 0);
  // Lo que cuenta cada categoría en la nota: su peso entre la suma de todos, el del bloque incluido, como el acta
  // (la nota se hace con `mediaPonderada`, que reparte así; en los cuadernos de antes, con las categorías al 100 %
  // y el bloque aparte, el peso escrito no es lo que cuenta)
  const total = cats.reduce((a, c) => a + c.weight, 0);
  const enLaNota = (c: GradeCategory) => porcentaje(total > 0 ? (c.weight / total) * 100 : null);

  const cols: Columna[] = [...columnaAcs(d)];
  for (const { cat, items } of grupos) {
    const pct = porcentajesEnCategoria(items);
    for (const item of items) {
      cols.push({
        nombre: item.name, categoria: cat.name, fecha: item.date, peso: porcentaje(pct.get(item.id) ?? 0),
        valor: s => notaEscrita(vista.grades[item.id]?.[s.id] ?? null),
      });
    }
  }

  // El bloque «Trabajo diario y actitud»: sus tres partes con las anotaciones de las fechas de la evaluación
  const cfg = blockConfig(d.entrada.marksConfigs, cls.id, subject);
  const nombreBloque = nombreDelBloque(cfg, t, subject);
  let porAlumno: Map<string, ReturnType<typeof studentBlock>> | null = null;
  if (bloque) {
    const marcas = marksFor(d.entrada.classMarks, cls, subject).filter(m => cuentaEn(m.date, periodo, d.hoy, d.rangos));
    porAlumno = new Map(d.alumnado.map(s => [s.id, studentBlock(marcas.filter(m => m.student_id === s.id), cfg)]));
    for (const tg of TARGETS) {
      cols.push({
        // «Trabajo diario: Tareas», para no confundirla con una categoría que se llame igual
        nombre: `${nombreBloque}: ${t(targetLabel(tg, subject))}`, categoria: nombreBloque, peso: porcentaje(cfg.weights[tg]),
        valor: s => nota(porAlumno?.get(s.id)?.parts[tg].score ?? null),
      });
    }
  }

  // La media de cada categoría y la del bloque, antes de la nota
  for (const { cat, items } of grupos) {
    cols.push({
      nombre: t('Media de {categoria}', { categoria: cat.name }), categoria: cat.name, peso: enLaNota(cat),
      valor: s => nota(mediaDeCategoria(items, vista.grades, s.id)),
    });
  }
  if (bloque) {
    const items = vista.gradeItems.filter(i => i.category_id === bloque.id && i.id.startsWith(BLOCK_ITEM_PREFIX));
    cols.push({
      nombre: nombreBloque, categoria: nombreBloque, peso: enLaNota(bloque),
      valor: s => nota(mediaDeCategoria(items, vista.grades, s.id)),
    });
  }
  cols.push({ nombre: nombreNota, valor: s => nota(notaDe(s.id)) });
  return cols;
}

/**
 * Una hoja con los datos de arriba, la tabla (cabecera de varias filas, una fila por alumno), la media del grupo y las
 * notas. La fila de los nombres va la última de la cabecera, justo encima del alumnado: el filtro cae sobre ella y
 * cada desplegable dice qué columna ordena. Quedan fijos los datos de arriba y la cabecera (seis filas en una
 * evaluación) y la columna de los nombres.
 */
function hojaDeTabla(
  d: DatosCuaderno, nombre: string, arriba: Fila[], cabecera: { etiqueta: string; de: (c: Columna) => Celda }[],
  cols: Columna[], notas: string[],
): Hoja {
  const filas: Fila[] = [...arriba];
  const inicio = filas.length;
  for (const fila of cabecera) filas.push([texto(fila.etiqueta), ...cols.map(fila.de)]);
  const datos = d.alumnado.map(s => [texto(s.name), ...cols.map(c => c.valor(s))]);
  filas.push(...datos);
  const ultima = filas.length - 1;
  // La media del grupo, aparte de la tabla para que ordenar o filtrar no la mezcle con el alumnado
  filas.push([], filaDeMedias(d.t('Media del grupo'), datos, cols.length + 1, 1));
  if (notas.length) filas.push([], ...notas.map(n => [texto(n)]));
  return {
    nombre,
    filas,
    fijar: { filas: inicio + cabecera.length, columnas: 1 },
    filtro: d.alumnado.length > 0 ? { fila: inicio + cabecera.length - 1, hasta: ultima, columnas: cols.length + 1 } : undefined,
    medir: { desde: inicio, hasta: ultima + 2 },
  };
}

/** La hoja de una evaluación (o de todo el curso, con evaluación continua). */
function hojaDeEvaluacion(d: DatosCuaderno, vista: VistaDeCuaderno, periodo: string, nombre: string, nombreNota: string, notaDe: (id: string) => number | null): Hoja {
  const { t } = d;
  const cols = columnasDe(d, vista, periodo, nombreNota, notaDe);
  const notas: string[] = [];
  // Solo la columna de la nota (y la de la adaptación): la evaluación aún no tiene nada
  if (cols.length <= columnaAcs(d).length + 1) notas.push(t('Esta evaluación aún no tiene actividades ni anotaciones.'));
  notas.push(t('Peso: lo que cuenta cada actividad dentro de su categoría y lo que cuenta cada categoría en la nota (si una categoría no tiene notas, las demás cuentan en proporción).'));
  notas.push(t('Las notas de las actividades van como se escribieron; las medias y la nota, con un decimal, como en el cuaderno.'));
  if (columnaAcs(d).length) notas.push(t('{sigla}: tiene una adaptación curricular significativa en esta materia.', { sigla: d.acs!.sigla }));
  return hojaDeTabla(d, nombre, datosDeArriba(d, periodo), [
    { etiqueta: t('Categoría'), de: c => texto(c.categoria) },
    { etiqueta: t('Fecha'), de: c => fecha(c.fecha) },
    { etiqueta: t('Peso'), de: c => c.peso ?? null },
    { etiqueta: t('Alumno'), de: c => texto(c.nombre) },
  ], cols, notas);
}

const notaDeLa = (d: DatosCuaderno, periodo: string) => d.t('Nota de {evaluacion}', { evaluacion: d.t(EN_FRASE[periodo] ?? periodo) });

/** El libro del cuaderno: la evaluación que se ve o, en «Curso», el resumen y una hoja por evaluación. */
export function libroDelCuaderno(d: DatosCuaderno): Libro {
  const { t, cls, subject } = d;
  if (d.periodo !== CURSO_ENTERO) {
    const vista = cuadernoDe(d.entrada, d.periodo, d.hoy, d.rangos);
    const cats = categoriasDe(vista, cls, subject);
    return { hojas: [hojaDeEvaluacion(d, vista, d.periodo, t(d.periodo), notaDeLa(d, d.periodo),
      id => mediaPonderada(cats, vista.gradeItems, vista.grades, id))] };
  }

  const curso = notasDeCurso(d.entrada, cls, subject, d.regla, d.hoy, d.rangos);
  const media = d.regla.modo === 'media';
  const pct = porcentajesDeEvaluaciones(d.regla);
  const hojaCurso = t('Todo el curso');

  // «Resumen»: la nota de cada evaluación y la final, a un decimal, como en «Curso» del cuaderno
  const textoRegla = media
    ? t('Nota final: media de las evaluaciones ({pesos}).', {
      pesos: EVALUACIONES.map((p, k) => `${t(p)} ${(Math.round(pct[k] * 10) / 10).toLocaleString(d.locale)}%`).join(' · '),
    })
    : t('Nota final: evaluación continua, con todas las notas del curso.');
  const colsResumen: Columna[] = [
    ...columnaAcs(d),
    ...EVALUACIONES.map((p, k) => ({
      nombre: t(p), peso: media ? porcentaje(pct[k]) : null,
      valor: (s: Student) => nota1(aUnDecimal(curso.notas.get(s.id)?.evaluaciones[k] ?? null)),
    })),
    { nombre: t('Nota final'), valor: (s: Student) => nota1(aUnDecimal(curso.notas.get(s.id)?.final ?? null)) },
  ];
  const notas: string[] = [];
  const sinNotas = [0, 1, 2].filter(k => d.alumnado.length > 0 && d.alumnado.every(s => (curso.notas.get(s.id)?.evaluaciones[k] ?? null) === null));
  if (media) {
    notas.push(t('La nota de cada evaluación va con un decimal, como en el cuaderno: con esas notas se calcula la final.'));
    if (sinNotas.length === 1) notas.push(t('La {evaluacion} aún no tiene notas: la final es provisional y sale de las demás.', { evaluacion: t(EVALUACIONES[sinNotas[0]]) }));
    else if (sinNotas.length === 2) notas.push(t('Solo una evaluación tiene notas: de momento, la final es la suya.'));
  } else {
    notas.push(t('Con evaluación continua, la nota final sale de todas las actividades del curso juntas: están en la hoja «{hoja}».', { hoja: hojaCurso }));
  }
  if (columnaAcs(d).length) notas.push(t('{sigla}: tiene una adaptación curricular significativa en esta materia.', { sigla: d.acs!.sigla }));
  // Las actividades con fecha de otro curso solo cuentan en «Curso»: con la media de las evaluaciones no salen en
  // ninguna hoja (con evaluación continua, en «Todo el curso»), y se dice
  if (media) {
    const propias = new Set(categoriasDe(curso.curso, cls, subject).filter(c => !isMarksCategory(c.id)).map(c => c.id));
    const fuera = d.entrada.gradeItems.filter(i => i.class_id === cls.id && propias.has(i.category_id) && !!i.date
      && EVALUACIONES.every(p => !cuentaEn(i.date, p, d.hoy, d.rangos))).length;
    if (fuera > 0) notas.push(t('{n} actividades tienen fecha de otro curso: no cuentan en ninguna evaluación ni salen en estas hojas.', { n: fuera }));
  }
  const resumen = hojaDeTabla(d, t('Resumen'), [
    datosDeArriba(d, CURSO_ENTERO)[0],
    [texto(t('Evaluación')), texto(t(CURSO_ENTERO)), texto(t('Exportado el')), fecha(d.exportado)],
    [texto(textoRegla)],
  ], [
    ...(media ? [{ etiqueta: t('Peso'), de: (c: Columna) => c.peso ?? null }] : []),
    { etiqueta: t('Alumno'), de: c => texto(c.nombre) },
  ], colsResumen, notas);

  const hojas = [resumen, ...EVALUACIONES.map((p, k) => {
    const vista = curso.vistas[k];
    return hojaDeEvaluacion(d, vista, p, t(p), notaDeLa(d, p), id => curso.notas.get(id)?.evaluaciones[k] ?? null);
  })];
  if (!media) hojas.push(hojaDeEvaluacion(d, curso.curso, CURSO_ENTERO, hojaCurso, t('Nota final'), id => curso.notas.get(id)?.continua ?? null));
  return { hojas };
}

/** El nombre del archivo: clase, asignatura, evaluación y día. */
export function archivoDelCuaderno(d: Pick<DatosCuaderno, 'cls' | 'subject' | 'periodo' | 'exportado' | 't'>): string {
  return `${d.t('notas@@archivo')} ${d.cls.name} ${d.subject} ${d.t(d.periodo)} ${d.exportado}`;
}
