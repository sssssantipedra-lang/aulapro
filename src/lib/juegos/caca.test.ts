import { describe, expect, it } from 'vitest';
import { azarConSemilla, type Azar } from './azar';
import { BANC_CACA } from './bancos/valenciano/cacaBanc';
import { candidatsDe, type LotCaca } from './bancos/valenciano/caca';
import {
  BLOCS_INICI, BLOCS_INICI_P12, CARTELL, CORTINA, MIN_GENUINS, REVELACIO, REVELACIO_MIN, TOPE_ESO, TOPE_PRIMARIA, apostaMaxima, dificilesDePartida, esLotDor,
  nuevaPartidaCaca, potApostar, potDecidir, queda, reducirCaca, resultatDe, type AccionCaca, type IndiceEquipo, type PartidaCaca,
} from './caca';
import { MEZCLA } from './ajustes';
import type { Tramo } from './tramos';

const nova = (o: Partial<Parameters<typeof nuevaPartidaCaca>[0]> = {}) =>
  nuevaPartidaCaca({ tramo: 'p34', foco: MEZCLA, banc: BANC_CACA, semilla: 7, rondes: 8, limit: 25000, ...o });
const fes = (p: PartidaCaca, ...as: AccionCaca[]) => as.reduce(reducirCaca, p);
const tick = (p: PartidaCaca, ms: number) => reducirCaca(p, { tipo: 'tick', ahora: p.ahora + ms });

/** La respuesta buena de un equipo (trozo y ficha, o «Tot correcte»; en 1.º y 2.º, sí o no). */
function bona(p: PartidaCaca, i: IndiceEquipo): AccionCaca[] {
  const l = p.equips[i].lot;
  if (l.tramo === 'p12') return [{ tipo: 'triar', equipo: i, triat: l.error === null ? 'ok' : 'no' }];
  if (l.error === null) return [{ tipo: 'triar', equipo: i, triat: 'ok' }];
  return [{ tipo: 'triar', equipo: i, triat: l.error }, { tipo: 'fitxa', equipo: i, fitxa: l.bona! }];
}
/** Una respuesta mala: corregir una frase buena, o decir que está bien una con error. */
function dolenta(p: PartidaCaca, i: IndiceEquipo): AccionCaca[] {
  const l = p.equips[i].lot;
  if (l.tramo === 'p12') return [{ tipo: 'triar', equipo: i, triat: l.error === null ? 'no' : 'ok' }];
  if (l.error !== null) return [{ tipo: 'triar', equipo: i, triat: 'ok' }];
  const c = candidatsDe(l)[0];
  return [{ tipo: 'triar', equipo: i, triat: c }, { tipo: 'fitxa', equipo: i, fitxa: p.equips[i].fitxes[c][0] }];
}
/** Revelar y pasar a la ronda siguiente (y, si la siguiente empieza con su cartel, esperar a que se quite). */
const passar = (p: PartidaCaca) => {
  const q = tick(tick(p, CORTINA), REVELACIO);
  return q.fase === 'decidir' && q.ahora < q.des ? tick(q, q.des - q.ahora) : q;
};

describe('el reparto', () => {
  it('cada ronda, los dos equipos reciben un lote de la misma categoría, nunca el mismo ni de la misma forma', () => {
    for (const s of [1, 2, 3, 4, 5]) {
      let p = nova({ semilla: s, rondes: 10 });
      const tiposDe: [boolean[], boolean[]] = [[], []];
      const grups: [Set<string>, Set<string>] = [new Set(), new Set()];
      for (let k = 0; k < 11; k++) {
        const [a, b] = p.equips;
        expect(a.lot.id).not.toBe(b.lot.id);
        expect(a.lot.grup).not.toBe(b.lot.grup);
        expect(a.lot.foco).toBe(b.lot.foco);
        for (const i of [0, 1] as const) {
          expect(grups[i].has(p.equips[i].lot.grup), `ronda ${k}`).toBe(false);
          grups[i].add(p.equips[i].lot.grup);
          if (k < 10) tiposDe[i].push(p.equips[i].lot.error !== null);
        }
        p = passar(fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...dolenta(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }));
      }
      // Con error o sin él al azar, con al menos dos de cada clase
      for (const i of [0, 1] as const) {
        const n = tiposDe[i].filter(Boolean).length;
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(8);
      }
    }
  });

  it('el número de lotes con error cambia de una partida a otra: no se puede contar cuántos quedan', () => {
    const cuantos = new Set<number>();
    for (let s = 1; s <= 60; s++) cuantos.add(nova({ semilla: s }).plans[0].filter(Boolean).length);
    expect(cuantos.size).toBeGreaterThanOrEqual(4);
    expect(Math.min(...cuantos)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...cuantos)).toBeLessThanOrEqual(6);
  });

  it('desde 3.º, cada equipo recibe al menos dos lotes buenos con una forma genuina', () => {
    for (const tramo of ['p34', 'p56', 'e12', 'e34'] as Tramo[]) {
      for (let s = 1; s <= 40; s++) {
        for (const rondes of [6, 8, 10]) {
          let p = nova({ tramo, semilla: s, rondes });
          const genuins = [0, 0];
          for (let k = 0; k < rondes; k++) {
            for (const i of [0, 1] as const) {
              const l = p.equips[i].lot;
              if (l.error === null && l.trossos.some(t => t.genui)) genuins[i]++;
            }
            p = passar(fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }));
          }
          for (const i of [0, 1]) expect(genuins[i], `${tramo}, semilla ${s}, ${rondes} rondas`).toBeGreaterThanOrEqual(MIN_GENUINS);
        }
      }
    }
  });

  it('las fichas de un trozo son tres: la buena y dos malas en el error, tres malas en uno bueno', () => {
    const p = nova({ semilla: 11 });
    for (const e of p.equips) {
      for (const c of candidatsDe(e.lot)) {
        expect(e.fitxes[c]).toHaveLength(3);
        expect(e.fitxes[c].includes(e.lot.bona ?? '\u0000')).toBe(c === e.lot.error);
        expect(e.fitxes[c]).not.toContain(e.lot.trossos[c].text);
      }
    }
  });
});

describe('la puntuación', () => {
  it('perfecte suma lo apostado; fallo lo resta y va al pozo; gairebé y sin fijar, nada', () => {
    let p = nova({ semilla: 3 });
    p = fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 2 }, ...dolenta(p, 1), { tipo: 'apostar', equipo: 1, n: 2 });
    expect(p.fase).toBe('cortina');
    p = tick(p, CORTINA);
    expect(p.fase).toBe('revelat');
    expect(p.equips[0]).toMatchObject({ resultat: 'perfecte', torre: BLOCS_INICI + 2 });
    expect(p.equips[1]).toMatchObject({ resultat: 'fallo', torre: BLOCS_INICI - 2 });
    expect(p.pou).toBe(2);
  });

  it('quien acierta apostando 3 se lleva el pozo entero; si son los dos, a medias', () => {
    let p = nova({ semilla: 5 });
    p = passar(fes(p, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 3 }, ...dolenta(p, 1), { tipo: 'apostar', equipo: 1, n: 2 }));
    expect(p.pou).toBe(5);
    p = fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 3 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 3 });
    p = tick(p, CORTINA);
    // 5 entre dos: 2 a cada uno y el impar se queda
    expect(p.equips[0].dePou).toBe(2);
    expect(p.equips[1].dePou).toBe(2);
    expect(p.pou).toBe(1);
    expect(p.equips[0].torre).toBe(BLOCS_INICI - 3 + 3 + 2);
  });

  it('con un error, tocar otro trozo o elegir otra ficha es «gairebé»: no suma ni resta', () => {
    const l = BANC_CACA.find(x => x.tramo === 'p34' && x.error !== null)!;
    const c = candidatsDe(l).find(i => i !== l.error)!;
    expect(resultatDe({ lot: l, triat: c, fitxa: 'x', fixat: true })).toBe('gairebe');
    expect(resultatDe({ lot: l, triat: l.error, fitxa: l.distractors![0], fixat: true })).toBe('gairebe');
    expect(resultatDe({ lot: l, triat: l.error, fitxa: l.bona!, fixat: true })).toBe('perfecte');
    expect(resultatDe({ lot: l, triat: 'ok', fitxa: null, fixat: true })).toBe('fallo');
    expect(resultatDe({ lot: l, triat: 'ok', fitxa: null, fixat: false })).toBe('nofix');
  });

  it('con la torre a cero se apuesta el bloc de fusta: si se pierde, no cuenta', () => {
    let p = nova({ semilla: 9 });
    p = { ...p, equips: [{ ...p.equips[0], torre: 0 }, p.equips[1]] };
    expect(apostaMaxima(0)).toBe(1);
    p = fes(p, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 });
    p = tick(p, CORTINA);
    expect(p.equips[0]).toMatchObject({ resultat: 'fallo', torre: 0, fusta: true });
    expect(p.pou).toBe(0);
    // Y no se puede apostar más de lo que se tiene
    const q = nova({ semilla: 9 });
    const r = fes({ ...q, equips: [{ ...q.equips[0], torre: 2 }, q.equips[1]] }, ...bona(q, 0), { tipo: 'apostar', equipo: 0, n: 3 });
    expect(r.equips[0].fixat).toBe(false);
  });

  it('el «Lot d’or» cuenta doble y el pozo es de quien sea perfecto, apueste lo que apueste', () => {
    let p = nova({ semilla: 2, rondes: 6 });
    for (let k = 0; k < 5; k++) p = passar(fes(p, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }));
    // Al «Lot d'or» se llega con su cartel: mientras se ve, nadie decide y el tiempo no corre
    p = tick(tick(fes(p, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }), CORTINA), REVELACIO);
    expect(esLotDor(p)).toBe(true);
    expect(p.des).toBe(p.ahora + CARTELL);
    expect(potDecidir(p, 0)).toBe(false);
    expect(fes(p, ...bona(p, 1)).equips[1]).toEqual(p.equips[1]);
    expect(queda(p, 0)).toBe(25000);
    p = tick(p, CARTELL - 1);
    expect(potDecidir(p, 0)).toBe(false);
    expect(queda(p, 0)).toBe(25000);
    p = tick(p, 1);
    expect(potDecidir(p, 0)).toBe(true);
    const pou = p.pou;
    const t1 = p.equips[1].torre;
    p = tick(fes(p, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 2 }), CORTINA);
    expect(p.equips[1].torre).toBe(t1 + 2 + pou + 4);
    expect(p.equips[1].dePou).toBe(pou + 4);
  });

  it('1.º y 2.º: sí o no y «Llest!», sin apuesta ni pozo; cada acierto, un bloque', () => {
    let p = nova({ tramo: 'p12', semilla: 4 });
    expect(p.equips[0].torre).toBe(BLOCS_INICI_P12);
    expect(potApostar(p, 0)).toBe(false);
    p = fes(p, ...bona(p, 0));
    expect(potApostar(p, 0)).toBe(true);
    p = fes(p, { tipo: 'apostar', equipo: 0, n: 1 }, ...dolenta(p, 1), { tipo: 'apostar', equipo: 1, n: 1 });
    p = tick(p, CORTINA);
    expect(p.equips[0].torre).toBe(BLOCS_INICI_P12 + 1);
    expect(p.equips[1].torre).toBe(BLOCS_INICI_P12);
    expect(p.pou).toBe(0);
  });
});

describe('el tiempo', () => {
  it('cuando un equipo fija, al otro le quedan 15 s en Primaria y 10 en ESO; sin fijar, nada', () => {
    for (const [tramo, t] of [['p34', TOPE_PRIMARIA], ['e12', TOPE_ESO]] as const) {
      let p = nova({ tramo, limit: 0 });
      expect(queda(p, 1)).toBeNull();
      p = fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 1 });
      expect(queda(p, 1)).toBe(t);
      p = tick(p, t - 1);
      expect(p.fase).toBe('decidir');
      p = tick(p, 1);
      expect(p.fase).toBe('cortina');
      p = tick(p, CORTINA);
      expect(p.equips[1].resultat).toBe('nofix');
      expect(p.equips[1].torre).toBe(BLOCS_INICI);
    }
  });

  it('al acabarse el tiempo de la ronda se revela; «Següent» espera un momento y la revelación pasa sola', () => {
    let p = tick(nova({ limit: 20000 }), 20000);
    expect(p.fase).toBe('cortina');
    p = tick(p, CORTINA);
    expect(p.fase).toBe('revelat');
    expect(fes(p, { tipo: 'seguent' }).ronda).toBe(0);
    p = tick(p, REVELACIO_MIN);
    expect(fes(p, { tipo: 'seguent' }).ronda).toBe(1);
    expect(tick(p, REVELACIO).ronda).toBe(1);
  });
});

describe('nadie frena al otro', () => {
  it('lo que hace un equipo no cambia nada del otro (salvo su tope de tiempo)', () => {
    const p = nova({ semilla: 21 });
    const q = fes(p, ...bona(p, 0), { tipo: 'triar', equipo: 0, triat: 'ok' }, ...bona(p, 0));
    expect(q.equips[1]).toEqual(p.equips[1]);
    const r = fes(q, { tipo: 'apostar', equipo: 0, n: 3 });
    expect({ ...r.equips[1], fins: null }).toEqual(p.equips[1]);
    // Ya fijado, no se puede cambiar
    expect(fes(r, { tipo: 'triar', equipo: 0, triat: 'ok' }).equips[0]).toEqual(r.equips[0]);
  });
});

describe('el final', () => {
  it('con empate tras el «Lot d’or», hasta tres rondas de desempate; luego, empate', () => {
    let p = nova({ semilla: 8, rondes: 6 });
    for (let k = 0; k < 7 + 3; k++) {
      expect(p.fase).not.toBe('fi');
      p = passar(fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }));
    }
    expect(p.fase).toBe('fi');
    expect(p.ganador).toEqual([0, 1]);
    expect(dificilesDePartida(p)).toEqual([]);
  });

  it('gana quien tiene la torre más alta; lo fallado se apunta para la revancha', () => {
    let p = nova({ semilla: 12, rondes: 6 });
    for (let k = 0; k < 7; k++) p = passar(fes(p, ...bona(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...dolenta(p, 1), { tipo: 'apostar', equipo: 1, n: 1 }));
    expect(p.fase).toBe('fi');
    expect(p.ganador).toEqual([0]);
    expect(dificilesDePartida(p)).toHaveLength(7);
    // La revancha mete lo fallado
    const q = nova({ semilla: 99, rondes: 6, revancha: dificilesDePartida(p) });
    let r = q;
    const dados: string[] = [];
    for (let k = 0; k < 7; k++) { dados.push(r.equips[0].lot.id, r.equips[1].lot.id); r = passar(fes(r, ...bona(r, 0), { tipo: 'apostar', equipo: 0, n: 1 }, ...bona(r, 1), { tipo: 'apostar', equipo: 1, n: 1 })); }
    expect(dados.filter(id => dificilesDePartida(p).includes(id)).length).toBeGreaterThan(0);
  });

  it('«Toda la clase»: empieza en 0 y cada fallo hace crecer la torre de l’error', () => {
    let p = nova({ solo: true, semilla: 3 });
    expect(p.equips[0].torre).toBe(0);
    p = tick(fes(p, ...dolenta(p, 0), { tipo: 'apostar', equipo: 0, n: 1 }), CORTINA);
    expect(p.torreError).toBe(1);
    expect(p.equips[0].torre).toBe(0);
    p = tick(fes(tick(p, REVELACIO), ...bona(tick(p, REVELACIO), 0), { tipo: 'apostar', equipo: 0, n: 1 }), CORTINA);
    expect(p.equips[0].torre).toBe(1);
  });
});

/* ── Jugar al azar o fallar a propósito nunca gana a pensar ── */

type Estrategia = (p: PartidaCaca, i: IndiceEquipo, az: Azar) => AccionCaca[];

/** Piensa: acierta el 75 % (el resto, se equivoca de juicio), y apuesta 3 cuando lo sabe, 1 cuando duda. */
const pensa: Estrategia = (p, i, az) => {
  const sap = az() < 0.75;
  const accio = sap ? bona(p, i) : dolenta(p, i);
  return [...accio, { tipo: 'apostar', equipo: i, n: sap ? apostaMaxima(p.equips[i].torre) : 1 }];
};
/** Al azar: un trozo cualquiera o «Tot correcte», una ficha cualquiera y una apuesta cualquiera. */
const atzar: Estrategia = (p, i, az) => {
  const e = p.equips[i];
  if (p.tramo === 'p12') return [{ tipo: 'triar', equipo: i, triat: az() < 0.5 ? 'ok' : 'no' }, { tipo: 'apostar', equipo: i, n: 1 }];
  const opc: (number | 'ok')[] = [...candidatsDe(e.lot), 'ok'];
  const t = opc[Math.floor(az() * opc.length)];
  const acc: AccionCaca[] = [{ tipo: 'triar', equipo: i, triat: t }];
  if (typeof t === 'number') acc.push({ tipo: 'fitxa', equipo: i, fitxa: e.fitxes[t][Math.floor(az() * 3)] });
  return [...acc, { tipo: 'apostar', equipo: i, n: 1 + Math.floor(az() * apostaMaxima(e.torre)) }];
};
/** Siempre «Tot correcte» y todo a 3. */
const sempreBe: Estrategia = (p, i) => [{ tipo: 'triar', equipo: i, triat: p.tramo === 'p12' ? 'ok' : 'ok' }, { tipo: 'apostar', equipo: i, n: apostaMaxima(p.equips[i].torre) }];
/** Siempre «hay error» (el primer trozo y la primera ficha) y todo a 3. */
const sempreError: Estrategia = (p, i) => {
  const e = p.equips[i];
  if (p.tramo === 'p12') return [{ tipo: 'triar', equipo: i, triat: 'no' }, { tipo: 'apostar', equipo: i, n: 1 }];
  const c = candidatsDe(e.lot)[0];
  return [{ tipo: 'triar', equipo: i, triat: c }, { tipo: 'fitxa', equipo: i, fitxa: e.fitxes[c][0] }, { tipo: 'apostar', equipo: i, n: apostaMaxima(e.torre) }];
};

function partida(tramo: Tramo, a: Estrategia, b: Estrategia, semilla: number): PartidaCaca {
  const az = azarConSemilla(semilla * 7919 + 1).azar;
  let p = nuevaPartidaCaca({ tramo, foco: MEZCLA, banc: BANC_CACA, semilla, rondes: 8, limit: 25000 });
  for (let n = 0; n < 20 && p.fase !== 'fi'; n++) p = passar(fes(p, ...a(p, 0, az), ...b(p, 1, az)));
  return p;
}

describe('jugar al azar o sin pensar nunca gana a pensar (simulación con el reductor)', () => {
  const TRAMOS: Tramo[] = ['p12', 'p34', 'p56', 'e12', 'e34'];
  for (const [nom, rival] of [['al azar', atzar], ['siempre «Tot correcte» a 3', sempreBe], ['siempre «hay error» a 3', sempreError]] as const) {
    it(`quien piensa gana a quien juega ${nom}`, () => {
      for (const tramo of TRAMOS) {
        let guanya = 0;
        for (let s = 1; s <= 40; s++) {
          const p = partida(tramo, pensa, rival, s);
          if (p.ganador?.length === 1 && p.ganador[0] === 0) guanya++;
        }
        expect(guanya, `${tramo} contra ${nom}`).toBeGreaterThanOrEqual(34);
      }
    });
  }

  it('al azar, la torre no crece: sale a cuenta cero o negativa', () => {
    for (const tramo of ['p34', 'p56', 'e12', 'e34'] as Tramo[]) {
      let total = 0;
      for (let s = 1; s <= 40; s++) {
        const p = partida(tramo, atzar, atzar, s);
        total += p.equips[0].torre + p.equips[1].torre - 2 * BLOCS_INICI;
      }
      expect(total / 80, tramo).toBeLessThanOrEqual(0.5);
    }
  });

  void ({} as LotCaca);
});
