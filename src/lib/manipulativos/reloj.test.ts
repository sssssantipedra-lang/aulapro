import { describe, it, expect } from 'vitest';
import {
  anguloMinutero, anguloHorario, anguloDePunto, moverMinutero, moverHorario, horaEnCifras, periodo, horaAlAzar,
  sumarMinutos, esEstadoReloj, ESTADO_INICIAL_RELOJ,
} from './reloj';

const hm = (h: number, m: number) => h * 60 + m;

describe('reloj de agujas', () => {
  it('ángulos de las agujas', () => {
    expect(anguloMinutero(hm(3, 15))).toBe(90);
    expect(anguloHorario(hm(3, 0))).toBe(90);
    expect(anguloHorario(hm(15, 30))).toBe(105);
  });
  it('ángulo de un punto desde las 12, en el sentido de las agujas', () => {
    expect(anguloDePunto(0, -1)).toBe(0);
    expect(anguloDePunto(1, 0)).toBe(90);
    expect(anguloDePunto(0, 1)).toBe(180);
    expect(anguloDePunto(-1, 0)).toBe(270);
  });
  it('el minutero arrastra la hora al pasar por las 12', () => {
    expect(moverMinutero(hm(2, 55), 30)).toBe(hm(3, 5));
    expect(moverMinutero(hm(3, 5), 330)).toBe(hm(2, 55));
    expect(moverMinutero(hm(11, 58), 6)).toBe(hm(12, 1));
    expect(moverMinutero(hm(23, 59), 0)).toBe(0);
    expect(moverMinutero(hm(4, 10), 180)).toBe(hm(4, 30));
  });
  it('la aguja de las horas se queda en la mitad del día más cercana', () => {
    expect(moverHorario(hm(2, 0), 90)).toBe(hm(3, 0));
    expect(moverHorario(hm(14, 0), 90)).toBe(hm(15, 0));
    expect(moverHorario(hm(14, 0), 105)).toBe(hm(15, 30));
  });
  it('escribe la hora en 24 y en 12 horas', () => {
    expect(horaEnCifras(hm(14, 5), true)).toBe('14:05');
    expect(horaEnCifras(hm(14, 5), false)).toBe('2:05');
    expect(horaEnCifras(hm(0, 30), false)).toBe('12:30');
    expect(horaEnCifras(hm(0, 30), true)).toBe('00:30');
    expect(horaEnCifras(hm(12, 0), false)).toBe('12:00');
  });
  it('la parte del día', () => {
    expect(periodo(hm(3, 0))).toBe('madrugada');
    expect(periodo(hm(9, 0))).toBe('manana');
    expect(periodo(hm(12, 0))).toBe('tarde');
    expect(periodo(hm(22, 0))).toBe('noche');
  });
  it('la hora al azar respeta la precisión, cambia y se repite con la misma semilla', () => {
    const a = horaAlAzar(0, 42, 15);
    expect(a.total % 15).toBe(0);
    expect(a.total).not.toBe(0);
    expect(horaAlAzar(0, 42, 15)).toEqual(a);
    expect(horaAlAzar(0, a.semilla, 15).semilla).not.toBe(a.semilla);
  });
  it('sumar minutos da la vuelta al día', () => {
    expect(sumarMinutos(hm(23, 50), 15)).toBe(5);
    expect(sumarMinutos(0, -5)).toBe(hm(23, 55));
  });
  it('valida lo guardado', () => {
    expect(esEstadoReloj(ESTADO_INICIAL_RELOJ)).toBe(true);
    expect(esEstadoReloj({ ...ESTADO_INICIAL_RELOJ, total: 1440 })).toBe(false);
    expect(esEstadoReloj({ ...ESTADO_INICIAL_RELOJ, precision: 7 })).toBe(false);
  });
});
