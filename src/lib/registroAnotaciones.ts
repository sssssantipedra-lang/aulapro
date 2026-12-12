/**
 * El registro de anotaciones de cada alumno (12-12-2026, petición del dueño: «que haya también un registro por
 * alumno, tipo el día 8 de diciembre el alumno 1 tuvo una anotación negativa por tal cosa, que quede registrado
 * todo»). Las anotaciones del aula (`ClassMark`) ya guardaban el día y el tipo; ahora llevan además, si el docente
 * lo escribe, el motivo y la hora. Aquí, la cuenta sin pantalla: qué entra en el registro, en qué orden y cómo se
 * agrupa por días, y el libro de Excel. Nada de esto va a la IA ni sale del dispositivo.
 */
import type { ClassMark, ClassMarkType } from '../types';
import { markTypeInfo, targetLabel } from '../services/classMarks';
import { cuentaEn } from './periodos';
import { fecha, nombreDeArchivo, texto, type Fila, type Hoja, type Libro, type Traducir } from './hojaCalculo';

/** Lo más largo que se guarda de un motivo: una frase o dos, no un informe. */
export const MOTIVO_MAX = 300;

/** Qué anotaciones se enseñan. */
export type FiltroSigno = 'todas' | 'positivas' | 'negativas';

/** Un motivo limpio: sin espacios sobrantes ni saltos de línea, cortado a `MOTIVO_MAX`; vacío = sin motivo. */
export function limpiarMotivo(s: string | null | undefined): string | undefined {
  const limpio = (s ?? '').replace(/\s+/g, ' ').trim().slice(0, MOTIVO_MAX).trim();
  return limpio || undefined;
}

/** La hora de un momento, HH:MM local. */
export function horaDe(d: Date = new Date()): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Si una anotación suma (las de tipos que ya no existen cuentan como que restan: no se esconden). */
export const esPositiva = (tipo: ClassMarkType): boolean => !!markTypeInfo(tipo)?.positive;

export interface OpcionesRegistro {
  /** La evaluación (`PERIODS`) o «Final de curso» para todo el curso. */
  periodo: string;
  hoy: string;
  signo?: FiltroSigno;
  /** Solo las de esta asignatura (con varias en la clase); ausente = todas. */
  asignatura?: string;
}

/**
 * Las anotaciones de un alumno, de la más reciente a la más antigua: por día y, dentro del día, por la hora (las
 * que no la tienen, después) y por el orden en que se guardaron.
 */
export function anotacionesDeAlumno(marks: readonly ClassMark[], studentId: string, o: OpcionesRegistro): ClassMark[] {
  const signo = o.signo ?? 'todas';
  const orden = new Map(marks.map((m, i) => [m.id, i]));
  return marks
    .filter(m => m.student_id === studentId)
    .filter(m => cuentaEn(m.date, o.periodo, o.hoy))
    .filter(m => signo === 'todas' || (signo === 'positivas') === esPositiva(m.type))
    .filter(m => o.asignatura === undefined || (m.subject ?? '') === o.asignatura)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      const ha = a.hora ?? '', hb = b.hora ?? '';
      if (ha !== hb) return ha < hb ? 1 : -1;
      return (orden.get(b.id) ?? 0) - (orden.get(a.id) ?? 0);
    });
}

/** Las anotaciones agrupadas por día, en el orden que llegan. */
export function porDias(marks: readonly ClassMark[]): { dia: string; marks: ClassMark[] }[] {
  const out: { dia: string; marks: ClassMark[] }[] = [];
  for (const m of marks) {
    const ultimo = out[out.length - 1];
    if (ultimo?.dia === m.date) ultimo.marks.push(m);
    else out.push({ dia: m.date, marks: [m] });
  }
  return out;
}

/** Cuántas suman, cuántas restan y cuántas llevan motivo. */
export function cuentaDeRegistro(marks: readonly ClassMark[]): { positivas: number; negativas: number; conMotivo: number } {
  let positivas = 0, negativas = 0, conMotivo = 0;
  for (const m of marks) {
    if (esPositiva(m.type)) positivas++; else negativas++;
    if (m.motivo) conMotivo++;
  }
  return { positivas, negativas, conMotivo };
}

/** Lo que dice cada anotación, ya traducido: su nombre y la parte del bloque en la que cuenta. */
export function textoDeAnotacion(m: ClassMark, t: Traducir, asignaturaPrincipal: string): { nombre: string; parte: string } {
  const info = markTypeInfo(m.type);
  return {
    nombre: info ? t(info.label) : m.type,
    parte: info ? t(targetLabel(info.target, m.subject ?? asignaturaPrincipal)) : '',
  };
}

export interface DatosDelLibro {
  clase: string;
  asignaturaPrincipal: string;
  /** El alumnado del libro, en el orden de lista, con sus anotaciones ya filtradas y ordenadas. */
  alumnos: { nombre: string; marks: ClassMark[] }[];
  /** La evaluación elegida, ya traducida («1.ª evaluación», «Todo el curso»). */
  periodo: string;
  /** El filtro de signo, ya traducido, o vacío si son todas. */
  signo: string;
  exportado: string;
  /** Hay varias asignaturas en la clase: el libro lleva su columna. */
  conAsignatura: boolean;
}

/**
 * El registro en Excel: una fila por anotación, con el día como fecha, la hora, el alumno, la anotación, si suma o
 * resta, la parte del bloque, la asignatura (con varias) y el motivo. Arriba, la clase, la evaluación, el filtro y
 * el día de la exportación.
 */
export function libroDeAnotaciones(d: DatosDelLibro, t: Traducir): Libro {
  const cab: Fila = [
    'Fecha', 'Hora', 'Alumno', 'Anotación', 'Suma o resta', 'Cuenta en', ...(d.conAsignatura ? ['Asignatura'] : []), 'Motivo',
  ].map(k => texto(t(k)));
  const datos: Fila[] = [];
  for (const a of d.alumnos) {
    for (const m of a.marks) {
      const { nombre, parte } = textoDeAnotacion(m, t, d.asignaturaPrincipal);
      datos.push([
        fecha(m.date), texto(m.hora ?? ''), texto(a.nombre), texto(nombre),
        texto(esPositiva(m.type) ? t('Suma@@anotacion') : t('Resta@@anotacion')), texto(parte),
        ...(d.conAsignatura ? [texto(m.subject ?? d.asignaturaPrincipal)] : []),
        texto(m.motivo ?? ''),
      ]);
    }
  }
  const arriba: Fila[] = [
    [texto(t('Clase')), texto(d.clase), texto(t('Evaluación')), texto(d.periodo)],
    [texto(t('Anotaciones')), texto(d.signo || t('Todas@@anotaciones')), texto(t('Exportado el')), fecha(d.exportado)],
  ];
  if (!datos.length) arriba.push([texto(t('No hay anotaciones con este filtro.'))]);
  const inicio = arriba.length;
  const hoja: Hoja = {
    nombre: t('Anotaciones'),
    filas: [...arriba, cab, ...datos],
    fijar: { filas: inicio + 1, columnas: 0 },
    filtro: datos.length ? { fila: inicio, hasta: inicio + datos.length, columnas: cab.length } : undefined,
    medir: { desde: inicio, hasta: inicio + datos.length },
  };
  return { hojas: [hoja] };
}

/** El nombre del archivo: el registro de la clase o el de un alumno, con el día. */
export function archivoDeAnotaciones(t: Traducir, dia: string, clase: string, alumno?: string): string {
  return nombreDeArchivo(`${t('Anotaciones')} ${alumno ?? clase} ${dia}`);
}
