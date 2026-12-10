import { describe, it, expect } from 'vitest';
import { diaAnterior, momentoLocal, podarAvisados, recordatoriosDe, recordatoriosPendientes } from './recordatorios';
import type { CalEvent } from '../types';

const t = (k: string, v?: Record<string, string | number>) => (v ? k.replace(/\{(\w+)\}/g, (_, x) => String(v[x])) : k);
const ev = (id: string, date: string, time = '', extra: Partial<CalEvent> = {}): CalEvent =>
  ({ id, name: `Evento ${id}`, date, time, type: 'event', urgency: 'media', color: '#000', desc: '', ...extra });

describe('recordatorios de la Agenda', () => {
  it('la víspera y el mismo día, con su texto ya escrito', () => {
    const r = recordatoriosDe([ev('a', '2026-12-10', '10:30')], '2026-12-09', t);
    expect(r).toEqual([
      { clave: 'a|2026-12-10|10:30|v', eventoId: 'a', dia: '2026-12-09', titulo: 'Mañana: Evento a', cuerpo: 'A las 10:30' },
      { clave: 'a|2026-12-10|10:30|d', eventoId: 'a', dia: '2026-12-10', hasta: '2026-12-10T10:30', titulo: 'Hoy: Evento a', cuerpo: 'A las 10:30' },
    ]);
  });

  it('solo de hoy a pasado mañana; sin hora es todo el día y lleva la clase', () => {
    const r = recordatoriosDe([ev('pasado', '2026-12-08'), ev('hoy', '2026-12-09', '', { classId: 'c1' }), ev('lejos', '2026-12-12'), ev('pm', '2026-12-11')], '2026-12-09', t, id => (id === 'c1' ? '3.º A' : undefined));
    expect(r.map(x => x.clave)).toEqual(['hoy|2026-12-09||d', 'pm|2026-12-11||v']);
    expect(r[0].cuerpo).toBe('Todo el día · 3.º A');
    expect(r[0].hasta).toBeUndefined();
  });

  it('pendientes: de hoy, sin avisar y sin que haya empezado', () => {
    const r = recordatoriosDe([ev('a', '2026-12-09', '10:00'), ev('b', '2026-12-10', '09:00')], '2026-12-09', t);
    expect(recordatoriosPendientes(r, '2026-12-09T08:00', {}).map(x => x.clave)).toEqual(['a|2026-12-09|10:00|d', 'b|2026-12-10|09:00|v']);
    expect(recordatoriosPendientes(r, '2026-12-09T10:00', {}).map(x => x.clave)).toEqual(['b|2026-12-10|09:00|v']);
    expect(recordatoriosPendientes(r, '2026-12-09T08:00', { 'b|2026-12-10|09:00|v': '2026-12-09' }).map(x => x.clave)).toEqual(['a|2026-12-09|10:00|d']);
  });

  it('si el evento cambia de día o de hora, la clave cambia y vuelve a avisar', () => {
    const [a] = recordatoriosDe([ev('a', '2026-12-10', '10:00')], '2026-12-09', t);
    const [b] = recordatoriosDe([ev('a', '2026-12-10', '11:00')], '2026-12-09', t);
    expect(a.clave).not.toBe(b.clave);
  });

  it('cuentas de fechas', () => {
    expect(diaAnterior('2027-01-01')).toBe('2026-12-31');
    expect(diaAnterior('2028-03-01')).toBe('2028-02-29');
    expect(momentoLocal(new Date(2026, 11, 9, 7, 5))).toBe('2026-12-09T07:05');
    expect(podarAvisados({ x: '2026-11-20', y: '2026-12-05' }, '2026-12-09')).toEqual({ y: '2026-12-05' });
  });
});
