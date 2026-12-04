/**
 * El banco de «El ahorcado» tal como lo usa el juego (`bancoAhorcado`): cada lengua y cada tramo de `TRAMOS_AHORCADO`
 * llega al mínimo en cada foco, sin firmas sin pareja (los dos equipos reciben a la vez palabras de la misma forma) ni
 * ids repetidos; cada regla que sale tiene su texto en los tres idiomas de la interfaz (en inglés) o en su lengua; y los
 * tramos del catálogo son los del banco. Las pruebas de cada lengua están en `es.banco.test.ts`, `va.banco.test.ts` y
 * `en.banco.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { TRAMOS_AHORCADO } from '../../ahorcadoAjustes';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { juegoPorId } from '../../catalogo';
import { bancoAhorcado, textoRegla } from '.';
import { LENGUAS_AHORCADO, MINIMO_BANCO, TECLADO, letrasDe } from './tipos';

describe('El ahorcado: el banco del juego', () => {
  it('cada lengua y cada tramo llega al mínimo en cada foco, con pareja de firma y sin ids repetidos', () => {
    for (const l of LENGUAS_AHORCADO) {
      for (const tramo of TRAMOS_AHORCADO[l]) {
        const banco = bancoAhorcado(l, tramo);
        expect(idsRepetidos(banco), `${l} ${tramo}`).toEqual([]);
        for (const f of new Set(banco.map(e => e.foco))) {
          const del = banco.filter(e => e.foco === f);
          expect(del.length, `${l} ${tramo} ${f}`).toBeGreaterThanOrEqual(MINIMO_BANCO[tramo].porFoco);
          expect(firmasSinPareja(del), `${l} ${tramo} ${f}`).toEqual([]);
        }
        for (const e of banco) {
          expect(e.lengua).toBe(l);
          expect(e.tramos).toContain(tramo);
        }
      }
    }
  });

  it('cada palabra se escribe con las teclas de su lengua', () => {
    for (const l of LENGUAS_AHORCADO) {
      for (const tramo of TRAMOS_AHORCADO[l]) {
        const mal = bancoAhorcado(l, tramo).filter(e => letrasDe(e.palabra).some(x => !TECLADO[l].includes(x))).map(e => e.palabra);
        expect(mal, `${l} ${tramo}`).toEqual([]);
      }
    }
  });

  it('cada regla que sale tiene su texto (en inglés, en los tres idiomas de la interfaz)', () => {
    for (const l of LENGUAS_AHORCADO) {
      for (const tramo of TRAMOS_AHORCADO[l]) {
        for (const e of bancoAhorcado(l, tramo)) {
          if (!e.regla) continue;
          for (const idioma of ['es', 'ca', 'en'] as const) expect(textoRegla(l, e.regla, idioma), `${e.id} ${idioma}`).toBeTruthy();
        }
      }
    }
  });

  it('el catálogo tiene los tramos del banco en cada área', () => {
    const j = juegoPorId('ahorcado')!;
    expect(j.area).toBe('castellano');
    expect(j.otrasAreas).toEqual(['valenciano', 'ingles']);
    expect(j.tramos).toEqual(TRAMOS_AHORCADO.es);
    expect(j.tramosEn?.valenciano).toEqual(TRAMOS_AHORCADO.va);
    expect(j.tramosEn?.ingles).toEqual(TRAMOS_AHORCADO.en);
  });
});
