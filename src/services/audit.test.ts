import { describe, it, expect } from 'vitest';
import { libroDelRegistro } from '../lib/exportarRegistro';
import {
  pushEntry, newEntry, formatDay, formatGrade, dayKeyOf, MAX_ENTRIES,
  type AuditEntry,
} from './audit';
import { isoDate } from '../lib/utils';

const entry = (what: string): AuditEntry => newEntry('Lucía', 'update', 'grade', 'g1', what);

describe('pushEntry', () => {
  it('pone lo más reciente primero', () => {
    const log = pushEntry(pushEntry([], entry('viejo')), entry('nuevo'));
    expect(log[0].what).toBe('nuevo');
  });

  it('no pasa del tope y descarta lo más antiguo, no lo nuevo', () => {
    let log: AuditEntry[] = [];
    for (let i = 0; i < MAX_ENTRIES + 50; i++) log = pushEntry(log, entry('cambio ' + i));

    expect(log).toHaveLength(MAX_ENTRIES);
    expect(log[0].what).toBe('cambio ' + (MAX_ENTRIES + 49));   // el último entró
    expect(log.some(e => e.what === 'cambio 0')).toBe(false);    // el primero se fue
  });
});

describe('formatDay: la trampa de la zona horaria española', () => {
  it('no resta un día (el fallo clásico de convertir a Date)', () => {
    // new Date('2026-08-05') se interpreta como UTC; al leerlo en España
    // en horario de verano puede caer en el día 4. Por eso se parte la cadena.
    expect(formatDay('2026-08-05')).toBe('5/8/2026');
    expect(formatDay('2026-01-01')).toBe('1/1/2026');
    expect(formatDay('2026-12-31')).toBe('31/12/2026');
  });

  it('aguanta una cadena que no sea una fecha', () => {
    expect(formatDay('')).toBe('');
    expect(formatDay('cualquier cosa')).toBe('cualquier cosa');
  });
});

describe('dayKeyOf', () => {
  it('devuelve el día LOCAL de un instante, no el UTC', () => {
    // Un instante de medianoche local debe dar ese mismo día, no el anterior.
    const medianoche = new Date(2026, 7, 5, 0, 30, 0);   // 5 ago 2026, 00:30 local
    expect(dayKeyOf(medianoche.toISOString())).toBe('2026-08-05');
  });

  it('coincide con isoDate(), que es el helper del resto de la app', () => {
    const ahora = new Date();
    expect(dayKeyOf(ahora.toISOString())).toBe(isoDate(ahora));
  });
});

describe('formatGrade', () => {
  it('usa coma decimal', () => {
    expect(formatGrade(7.5)).toBe('7,5');
  });

  it('sin nota pone una raya, y distingue el 0 de «vacío»', () => {
    expect(formatGrade(null)).toBe('—');
    expect(formatGrade(undefined)).toBe('—');
    expect(formatGrade(0)).toBe('0');   // un cero es una nota, no un hueco
  });
});

describe('libroDelRegistro', () => {
  const log = [newEntry('Lucía', 'update', 'grade', 'g1', '=Nota de Ana', '5,5 → 7')];
  const t = (k: string) => k;

  it('una fila por cambio, con la fecha como fecha y cada dato en su columna', () => {
    const [hoja] = libroDelRegistro(log, t, '2026-12-01', { tipo: 'Notas', docente: '', busqueda: 'Ana', total: 40 }).hojas;
    // Arriba, el día y el filtro con el que se ha sacado
    expect(hoja.filas[0].map(c => c?.v)).toEqual(['Exportado el', '2026-12-01', 'Cambios', '{n} de {total}']);
    expect(hoja.filas[1].map(c => c?.v)).toEqual(['Tipo', 'Notas', 'Docente', 'Todos@@filtro', 'Buscar', 'Ana']);
    expect(hoja.filas[2].map(c => c?.v)).toEqual(['Fecha y hora', 'Docente', 'Acción', 'Tipo', 'Qué', 'Detalle']);
    const fila = hoja.filas[3];
    // El día y la hora en una sola celda de fecha, para ordenar por ella
    expect(fila[0]?.t).toBe('fecha');
    expect(String(fila[0]?.v)).toMatch(new RegExp(`^${dayKeyOf(log[0].at)} \\d{2}:\\d{2}$`));
    expect(fila.slice(1).map(c => c?.v)).toEqual(['Lucía', 'Cambió', 'Nota', '=Nota de Ana', '5,5 → 7']);
    // Lo que parece una fórmula es texto
    expect(fila[4]).toEqual({ t: 'texto', v: '=Nota de Ana' });
    expect(hoja.filtro).toEqual({ fila: 2, hasta: 3, columnas: 6 });
  });
});
