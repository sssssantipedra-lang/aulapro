/**
 * «Por competencias» del cuaderno en Excel (1-12-2026; antes, un CSV): la clase, un alumno por fila, una columna por
 * competencia específica y la nota del área, con los números que salen de `notasDeMateria` (los mismos de la
 * pantalla). Debajo, cada competencia con su texto entero y la norma de la que sale.
 */
import type { Class } from '../types';
import type { RangoDeFechas } from './periodos';
import { fecha, filaDeMedias, nota, texto, type Fila, type Libro, type Traducir } from './hojaCalculo';

export interface DatosCompetencias {
  cls: Class;
  /** La asignatura de la clase y el nombre oficial de la materia. */
  asignatura: string;
  materia: string;
  periodo: string;
  rango: RangoDeFechas | null;
  exportado: string;
  /** La norma citada («Decreto 106/2022…»); vacía si no la hay. */
  norma: string;
  competencias: { n: number; texto: string }[];
  filas: { nombre: string; notas: (number | null)[]; area: number | null }[];
  t: Traducir;
}

export function libroDeCompetencias(d: DatosCompetencias): Libro {
  const { t } = d;
  // Los datos de arriba en dos filas, para que la cabecera fija sea baja; las notas, con un decimal como la pantalla
  const filas: Fila[] = [
    [texto(t('Clase')), texto(d.cls.name), texto(t('Asignatura')), texto(d.asignatura)],
    [texto(t('Evaluación')), texto(t(d.periodo)),
      ...(d.rango ? [texto(t('Desde')), fecha(d.rango.desde), texto(t('Hasta')), fecha(d.rango.hasta)] : []),
      texto(t('Exportado el')), fecha(d.exportado)],
  ];
  const inicio = filas.length;
  const cab: Fila = [texto(t('Alumno')), ...d.competencias.map(c => texto(t('CE{n}', { n: c.n }))), texto(t('Área por competencias'))];
  const datos: Fila[] = d.filas.map(f => [texto(f.nombre), ...f.notas.map(nota), nota(f.area)]);
  filas.push(cab, ...datos, [], filaDeMedias(t('Media del grupo'), datos, cab.length, 1), []);
  for (const c of d.competencias) filas.push([texto(t('CE{n}', { n: c.n })), texto(c.texto)]);
  if (d.norma) filas.push([], [texto(t('{materia}, según {norma}.', { materia: d.materia, norma: d.norma }))]);
  return {
    hojas: [{
      nombre: t('Competencias'),
      filas,
      fijar: { filas: inicio + 1, columnas: 1 },
      filtro: datos.length ? { fila: inicio, hasta: inicio + datos.length, columnas: cab.length } : undefined,
      medir: { desde: inicio, hasta: inicio + datos.length + 2 },
    }],
  };
}

export const archivoDeCompetencias = (d: Pick<DatosCompetencias, 'cls' | 'asignatura' | 'periodo' | 'exportado' | 't'>): string =>
  `${d.t('Competencias')} ${d.cls.name} ${d.asignatura} ${d.t(d.periodo)} ${d.exportado}`;
