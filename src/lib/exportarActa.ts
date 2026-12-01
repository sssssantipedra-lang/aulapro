/**
 * Los datos del acta en Excel (1-12-2026; antes, «Datos en CSV»). Las cuentas las hace el acta (`pages/Records.tsx`,
 * con `cuadernoDe`, `notasDeCurso`, `notasDeClaves` y `notasDeMateria`): aquí solo se colocan en hojas, con los
 * mismos números que el documento, a un decimal. Una hoja «Acta» y, si hay notas por competencias, una de
 * competencias clave y otra de competencias específicas, como la segunda página del acta.
 */
import type { Class } from '../types';
import type { RangoDeFechas } from './periodos';
import {
  entero, fecha, filaDeMedias, nota1, porcentaje, texto, type Fila, type Hoja, type Libro, type Traducir,
} from './hojaCalculo';

export interface FilaDeActa {
  n: number;
  nombre: string;
  /** El desglose: la media de cada categoría o, con la media de las evaluaciones, la nota de cada una. */
  celdas: (number | null)[];
  final: number | null;
  calificacion: string | null;
}

export interface TablaDeCompetencias {
  titulo: string;
  /** Lo que se dice de la tabla (la escala o la materia). */
  detalle: string;
  columnas: { clave: string; texto: string }[];
  filas: { n: number; nombre: string; valores: (number | null)[] }[];
}

export interface DatosActa {
  cls: Class;
  subject: string;
  periodo: string;
  rango: RangoDeFechas | null;
  docente: string;
  curso: string;
  exportado: string;
  /** Las columnas del desglose y lo que pesa cada una en la nota, en %. */
  columnas: { nombre: string; pct: number }[];
  filas: FilaDeActa[];
  /** Cómo sale la nota de «Final de curso»; vacío en una evaluación. */
  textoRegla: string;
  claves?: TablaDeCompetencias | null;
  especificas?: TablaDeCompetencias | null;
  t: Traducir;
}

/** Los datos de arriba en dos o tres filas, para que la cabecera fija sea baja (lo de la derecha de cada fila se desborda). */
function arriba(d: DatosActa): Fila[] {
  const { t } = d;
  return [
    [texto(t('Grupo')), texto(d.cls.name), texto(t('Materia')), texto(d.subject)],
    [texto(t('Periodo')), texto(t(d.periodo)),
      ...(d.rango ? [texto(t('Desde')), fecha(d.rango.desde), texto(t('Hasta')), fecha(d.rango.hasta)] : []),
      texto(t('Exportado el')), fecha(d.exportado)],
    [texto(t('Docente')), texto(d.docente), ...(d.curso ? [texto(t('Curso')), texto(d.curso)] : [])],
  ];
}

function hojaDeCompetencias(d: DatosActa, tabla: TablaDeCompetencias): Hoja {
  const filas: Fila[] = [...arriba(d), [texto(`${tabla.titulo} · ${tabla.detalle}`)]];
  const inicio = filas.length;
  const cab: Fila = [texto(d.t('Nº')), texto(d.t('Alumno/a')), ...tabla.columnas.map(c => texto(c.clave))];
  const datos: Fila[] = tabla.filas.map(f => [entero(f.n), texto(f.nombre), ...f.valores.map(nota1)]);
  filas.push(cab, ...datos, [], ...tabla.columnas.map(c => [texto(c.clave), texto(c.texto)]));
  return {
    nombre: tabla.titulo,
    filas,
    fijar: { filas: inicio + 1, columnas: 2 },
    filtro: datos.length ? { fila: inicio, hasta: inicio + datos.length, columnas: cab.length } : undefined,
    medir: { desde: inicio, hasta: inicio + datos.length },
  };
}

export function libroDelActa(d: DatosActa): Libro {
  const { t } = d;
  const filas: Fila[] = [...arriba(d)];
  const inicio = filas.length;
  // Lo que pesa cada columna va encima de su nombre: la fila de los nombres queda justo encima del alumnado y el
  // filtro cae sobre ella
  const pesos: Fila = [null, texto(t('Peso')), ...d.columnas.map(c => porcentaje(c.pct)), null, null];
  const nombres: Fila = [texto(t('Nº')), texto(t('Alumno/a')), ...d.columnas.map(c => texto(c.nombre)), texto(t('Nota@@acta')), texto(t('Calificación'))];
  const datos: Fila[] = d.filas.map(f => [
    entero(f.n), texto(f.nombre), ...f.celdas.map(nota1), nota1(f.final), texto(f.calificacion),
  ]);
  filas.push(pesos, nombres, ...datos);
  const ultima = filas.length - 1;
  const conNota = d.filas.filter(f => f.final !== null);
  const aprobados = conNota.filter(f => (f.final as number) >= 5).length;
  const media = filaDeMedias(t('Media del grupo'), datos, nombres.length, 2);
  media[0] = null;
  media[1] = texto(t('Media del grupo'));
  filas.push([], media, [],
    // En la columna de los nombres, que es ancha, con la cifra al lado
    [null, texto(t('Alumnado')), entero(d.filas.length)],
    [null, texto(t('Con calificación positiva')), entero(aprobados)],
    [null, texto(t('Con calificación negativa')), entero(conNota.length - aprobados)],
    [null, texto(t('Sin calificar')), entero(d.filas.length - conNota.length)]);
  if (d.textoRegla) filas.push([], [texto(d.textoRegla)]);
  const acta: Hoja = {
    nombre: t('Acta'),
    filas,
    fijar: { filas: inicio + 2, columnas: 2 },
    filtro: datos.length ? { fila: inicio + 1, hasta: ultima, columnas: nombres.length } : undefined,
    medir: { desde: inicio, hasta: ultima + 7 },
  };
  const hojas = [acta];
  if (d.claves) hojas.push(hojaDeCompetencias(d, d.claves));
  if (d.especificas) hojas.push(hojaDeCompetencias(d, d.especificas));
  return { hojas };
}

export const archivoDelActa = (d: Pick<DatosActa, 'cls' | 'subject' | 'periodo' | 'exportado' | 't'>): string =>
  `${d.t('acta@@archivo')} ${d.cls.name} ${d.subject} ${d.t(d.periodo)} ${d.exportado}`;
