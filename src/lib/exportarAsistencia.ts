/**
 * La asistencia de una clase: el resumen que enseña la pestaña «Resumen» y, con él, su Excel (1-12-2026; antes, un
 * CSV que fuera de Excel para Windows salía todo en una columna). Dos hojas: «Resumen», con los días de cada estado y
 * el porcentaje de asistencia de cada alumno (números de verdad), y «Por días», con un día por columna.
 */
import type { AttendanceStatus, Class, Student } from '../types';
import { entero, fecha, filaDeMedias, porcentaje, texto, type Fila, type Hoja, type Libro, type Traducir } from './hojaCalculo';

export const ESTADOS: readonly AttendanceStatus[] = ['present', 'absent', 'late', 'justified'];

export interface FilaDeAsistencia {
  student: Student;
  counts: Record<AttendanceStatus, number>;
  total: number;
  /** El % de asistencia, redondeado; `null` sin ningún día registrado. */
  pct: number | null;
}

/** Lo que pasa a lista una clase: por día, el estado de cada alumno. */
export type RegistroDeClase = Record<string, Record<string, AttendanceStatus>> | undefined;

/**
 * Los días de cada estado y el % de asistencia de cada alumno. Un retraso cuenta como asistencia y una falta
 * justificada no penaliza el cómputo.
 */
export function resumenDeAsistencia(alumnado: readonly Student[], dias: readonly string[], registro: RegistroDeClase): FilaDeAsistencia[] {
  return alumnado.map(s => {
    const counts: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, justified: 0 };
    dias.forEach(d => {
      const st = registro?.[d]?.[s.id];
      if (st) counts[st]++;
    });
    const total = counts.present + counts.absent + counts.late + counts.justified;
    const attended = counts.present + counts.late + counts.justified;
    return { student: s, counts, total, pct: total ? Math.round((attended / total) * 100) : null };
  });
}

export interface DatosAsistencia {
  cls: Class;
  alumnado: Student[];
  registro: RegistroDeClase;
  /** Los nombres de cada estado y su letra, como en la pantalla. */
  estados: Record<AttendanceStatus, { label: string; short: string }>;
  exportado: string;
  t: Traducir;
}

export function libroDeAsistencia(d: DatosAsistencia): Libro {
  const { t } = d;
  const dias = Object.keys(d.registro ?? {}).sort();
  const resumen = resumenDeAsistencia(d.alumnado, dias, d.registro);
  // Los datos de arriba en dos filas, para que la cabecera fija sea baja
  const arriba: Fila[] = [
    [texto(t('Clase')), texto(d.cls.name), texto(t('Exportado el')), fecha(d.exportado)],
    [texto(t('Días registrados')), entero(dias.length), texto(t('Desde')), fecha(dias[0]), texto(t('Hasta')), fecha(dias[dias.length - 1])],
  ];

  // «Resumen»: un alumno por fila, los días de cada estado y el porcentaje
  const cab1: Fila = [texto(t('Alumno')), ...ESTADOS.map(e => texto(d.estados[e].label)), texto(t('Días con registro')), texto(t('Asistencia'))];
  const datos1: Fila[] = resumen.map(r => [
    texto(r.student.name), ...ESTADOS.map(e => entero(r.counts[e])), entero(r.total), porcentaje(r.pct),
  ]);
  const inicio1 = arriba.length;
  const hoja1: Hoja = {
    nombre: t('Resumen'),
    // La media del grupo solo del porcentaje: la media de los días de cada estado no dice nada
    filas: [...arriba, cab1, ...datos1, [], filaDeMedias(t('Media del grupo'), datos1, cab1.length, 1, [cab1.length - 1]), [],
      [texto(t('El porcentaje cuenta como asistencia los retrasos y las faltas justificadas.'))]],
    fijar: { filas: inicio1 + 1, columnas: 1 },
    filtro: datos1.length ? { fila: inicio1, hasta: inicio1 + datos1.length, columnas: cab1.length } : undefined,
    medir: { desde: inicio1, hasta: inicio1 + datos1.length },
  };

  // «Por días»: una columna por día, del más antiguo al más reciente, con la letra del estado
  const cab2: Fila = [texto(t('Alumno')), ...dias.map(dia => fecha(dia))];
  const datos2: Fila[] = d.alumnado.map(s => [texto(s.name), ...dias.map(dia => {
    const st = d.registro?.[dia]?.[s.id];
    return st ? texto(d.estados[st].short) : null;
  })]);
  const leyenda = ESTADOS.map(e => `${d.estados[e].short}: ${d.estados[e].label}`).join(' · ');
  const hoja2: Hoja = {
    nombre: t('Por días'),
    filas: [...arriba, cab2, ...datos2, [], [texto(leyenda)]],
    fijar: { filas: inicio1 + 1, columnas: 1 },
    filtro: datos2.length ? { fila: inicio1, hasta: inicio1 + datos2.length, columnas: cab2.length } : undefined,
    medir: { desde: inicio1, hasta: inicio1 + datos2.length },
  };
  return { hojas: [hoja1, hoja2] };
}

export const archivoDeAsistencia = (d: Pick<DatosAsistencia, 'cls' | 'exportado' | 't'>): string =>
  `${d.t('asistencia@@archivo')} ${d.cls.name} ${d.exportado}`;
