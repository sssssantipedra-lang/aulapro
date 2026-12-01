import { ACTION_LABEL, dayKeyOf, ENTITY_LABEL, type AuditEntry } from '../services/audit';
import { fecha, fechaHora, texto, type Fila, type Libro, type Traducir } from './hojaCalculo';

/** Lo que está filtrado en la pantalla al exportar: la hoja lo dice, para que nadie crea que tiene el registro entero. */
export interface FiltroDelRegistro {
  /** El grupo de tipos elegido, ya traducido, o vacío si son todos. */
  tipo: string;
  /** El docente elegido, o vacío si son todos. */
  docente: string;
  busqueda: string;
  /** Cuántos cambios hay en total, sin filtrar. */
  total: number;
}

/**
 * El registro en Excel (1-12-2026; antes, un CSV que fuera de Excel para Windows salía todo en una columna): una fila
 * por cambio, con el día y la hora en una sola celda de fecha (se ordena por ella) y cada dato en su columna, en el
 * idioma de la app. Arriba, el día de la exportación y el filtro con el que se ha sacado.
 */
export function libroDelRegistro(
  entries: AuditEntry[], t: Traducir, exportado = dayKeyOf(new Date().toISOString()), filtro?: FiltroDelRegistro,
): Libro {
  const cab: Fila = ['Fecha y hora', 'Docente', 'Acción', 'Tipo', 'Qué', 'Detalle'].map(k => texto(t(k)));
  const datos: Fila[] = entries.map(e => [
    fechaHora(e.at), texto(e.who), texto(t(ACTION_LABEL[e.action])),
    texto(t(ENTITY_LABEL[e.entity])), texto(e.what), texto(e.detail ?? ''),
  ]);
  const todos = t('Todos@@filtro');
  const arriba: Fila[] = [
    [texto(t('Exportado el')), fecha(exportado), texto(t('Cambios')), texto(t('{n} de {total}', { n: entries.length, total: filtro?.total ?? entries.length }))],
    [texto(t('Tipo')), texto(filtro?.tipo || todos), texto(t('Docente')), texto(filtro?.docente || todos),
      ...(filtro?.busqueda ? [texto(t('Buscar')), texto(filtro.busqueda)] : [])],
  ];
  const inicio = arriba.length;
  return {
    hojas: [{
      nombre: t('Registro de cambios'),
      filas: [...arriba, cab, ...datos],
      fijar: { filas: inicio + 1, columnas: 0 },
      filtro: datos.length ? { fila: inicio, hasta: inicio + datos.length, columnas: cab.length } : undefined,
      medir: { desde: inicio, hasta: inicio + datos.length },
    }],
  };
}
