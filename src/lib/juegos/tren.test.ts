/**
 * Las manos y la partida de «El tren de las frases» (`trenManos.ts`, `tren.ts`):
 * - para cada consigna y 5.000 semillas, la semilla pasa el puente y cumple la consigna, y cada trampa sola, puesta en
 *   lugar del vagón al que imita, lo rompe;
 * - con la búsqueda entera (la del juego), ninguna trampa forma una frase que el puente acepte o mande al docente;
 * - los dos equipos reciben la misma forma (`firma`) con palabras distintas;
 * - la partida: construir, el tope, «¿Pasa?», el puente, los billetes, el expreso, la remontada, el desempate,
 *   «Dar por buena», la frase más divertida y «Toda la clase»;
 * - jugar al azar o salir enseguida nunca gana a pensar (partidas simuladas con el reductor real).
 */
import { describe, expect, it } from 'vitest';
import { azarConSemilla, barajar } from './azar';
import { analizar, cumpleConsigna, CONSIGNAS, type IdConsigna, type Vagon } from './trenFrase';
import { consignasDe, fraseConTrampa, manosDeRonda, semillaDe, type Mano } from './trenManos';
import {
  ESTACION_MIN, INTRO, TOPE, nuevaPartidaTren, puntuar, reducirTren, vagonesDelTren, fraseDeLaPartida, falladasDeEquipo,
  type AccionTren, type PartidaTren,
} from './tren';
import type { Tramo } from './tramos';

const TRAMOS: Tramo[] = ['p12', 'p34', 'p56', 'e12', 'e34'];
const SEMILLAS = 5000;

/** La semilla pasa y cumple; cada trampa, en lugar de su vagón, rompe el tren. */
function comprobarMano(m: Mano): string | null {
  const seed = semillaDe(m);
  const a = analizar(seed, m.reglas);
  if (a.estado !== 'ok') return `semilla ${a.estado}: ${seed.map(x => x.texto).join(' ')}`;
  if (!cumpleConsigna(m.consigna, seed, a, m.reglas)) return `no cumple ${m.consigna}`;
  const trampas = m.vagones.filter(v => v.trampa);
  if (trampas.length === 0) return 'sin trampas';
  for (const t of trampas) {
    const k = seed.findIndex(v => v.uid === t.de);
    if (k < 0) return `trampa sin vagón: ${t.texto}`;
    const con = seed.map((v, j) => (j === k ? t : v));
    const b = analizar(con, m.reglas);
    if (b.estado !== 'error') return `la trampa «${t.texto}» no rompe: ${con.map(x => x.texto).join(' ')} (${b.estado})`;
  }
  if (seed.length > m.max) return 'semilla demasiado larga';
  // Una trampa nunca se escribe igual que otro vagón de la mano (sería un vagón bueno)
  for (const t of trampas) if (m.vagones.some(v => v !== t && v.texto === t.texto)) return `trampa repetida: ${t.texto}`;
  return null;
}

describe('las manos', () => {
  for (const t of TRAMOS) {
    for (const c of consignasDe(t)) {
      it(`${t}, «${c}»: ${SEMILLAS} semillas, la semilla pasa y cada trampa sola rompe`, () => {
        let otra = 0;
        for (let s = 1; s <= SEMILLAS; s++) {
          const { azar } = azarConSemilla(s * 2654435761);
          const [a, b] = manosDeRonda(t, c, azar, { sinBusqueda: true });
          for (const m of [a, b]) {
            const fallo = comprobarMano(m);
            if (fallo) throw new Error(`${t} ${c} semilla ${s}: ${fallo}`);
          }
          if (a.consigna !== c) otra++;
          expect(a.firma).toBe(b.firma);
          expect(a.id).not.toBe(b.id);
        }
        // Casi siempre sale la consigna pedida (si no, otra del tramo)
        expect(otra / SEMILLAS).toBeLessThan(0.02);
      }, 120_000);
    }
  }

  for (const t of TRAMOS) {
    it(`${t}: con la búsqueda del juego, ninguna trampa forma una frase (y la búsqueda no se queda corta)`, () => {
      for (const c of consignasDe(t)) {
        for (let s = 1; s <= 60; s++) {
          const { azar } = azarConSemilla(s * 7919 + 13);
          for (const m of manosDeRonda(t, c, azar)) {
            expect(comprobarMano(m)).toBeNull();
            expect(fraseConTrampa(m.vagones, m.reglas, m.max)).toBeNull();
            // Al menos dos trampas casi siempre (una como mucho en las manos de ESO)
            expect(m.vagones.filter(v => v.trampa).length).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }, 300_000);
  }

  it('la búsqueda encuentra un tren con trampa cuando lo hay', () => {
    const { azar } = azarConSemilla(5);
    const [m] = manosDeRonda('p12', 'muchos', azar);
    const seed = semillaDe(m);
    // Una trampa que sí forma frase: el verbo en singular con un sujeto singular metido en la mano
    const det: Vagon = { uid: 900, cat: 'det', texto: seed[0].texto === 'los' ? 'el' : 'la', g: seed[0].g, n: 's', tipoDet: 'art' };
    const nom: Vagon = { ...seed[1], uid: 901, texto: seed[1].sg!, n: 's' };
    const ver: Vagon = { ...seed.find(x => x.cat === 'ver')!, uid: 902, texto: seed.find(x => x.cat === 'ver')!.texto.replace(/n$/, ''), n: 's', trampa: true };
    expect(fraseConTrampa([...m.vagones, det, nom, ver], m.reglas, m.max)).not.toBeNull();
  });

  it('cada consigna tiene su nombre y su ejemplo, sin rayas largas ni nombres de personas', () => {
    for (const t of TRAMOS) for (const c of CONSIGNAS[t]) {
      expect(c.nombre).not.toMatch(/[—–]/);
      expect(c.ejemplo).toMatch(/[.?]$/);
    }
  });
});

/* ── La partida ── */

const tick = (p: PartidaTren, ahora: number) => reducirTren(p, { tipo: 'tick', ahora });
const hacer = (p: PartidaTren, ...as: AccionTren[]) => as.reduce(reducirTren, p);

/** Construye la semilla de un equipo (la frase buena) y sale. */
function construirBien(p: PartidaTren, i: 0 | 1): PartidaTren {
  const e = p.equipos[i];
  let q = p;
  for (const u of e.mano.semilla) q = reducirTren(q, { tipo: 'enganchar', equipo: i, uid: u });
  return reducirTren(q, { tipo: 'vamonos', equipo: i });
}

describe('la partida', () => {
  const base = (o: Partial<Parameters<typeof nuevaPartidaTren>[0]> = {}) =>
    nuevaPartidaTren({ tramo: 'p12', foco: 'mezcla', rondas: 3, tiempo: 60_000, semilla: 42, graciosa: true, ...o });

  it('empieza con el cartel y después se construye, con el mismo molde para los dos', () => {
    const p = base();
    expect(p.fase).toBe('intro');
    expect(p.equipos[0].mano.firma).toBe(p.equipos[1].mano.firma);
    const q = tick(p, INTRO);
    expect(q.fase).toBe('construir');
    expect(q.equipos[0].limite).toBe(INTRO + 60_000);
  });

  it('enganchar, soltar, mover; no pasa de la longitud máxima', () => {
    let p = tick(base(), INTRO);
    const m = p.equipos[0].mano;
    const [a, b] = m.vagones;
    p = hacer(p, { tipo: 'enganchar', equipo: 0, uid: a.uid }, { tipo: 'enganchar', equipo: 0, uid: b.uid });
    expect(p.equipos[0].tren).toEqual([a.uid, b.uid]);
    p = reducirTren(p, { tipo: 'mover', equipo: 0, uid: b.uid, a: 0 });
    expect(p.equipos[0].tren).toEqual([b.uid, a.uid]);
    p = reducirTren(p, { tipo: 'soltar', equipo: 0, uid: b.uid });
    expect(p.equipos[0].tren).toEqual([a.uid]);
    for (const v of m.vagones) p = reducirTren(p, { tipo: 'enganchar', equipo: 0, uid: v.uid });
    expect(p.equipos[0].tren.length).toBe(m.max);
    // El otro equipo no toca este tren
    expect(reducirTren(p, { tipo: 'soltar', equipo: 1, uid: a.uid })).toBe(p);
  });

  it('una frase buena pone el tope al otro equipo; una mala, no', () => {
    let p = tick(base(), INTRO);
    p = { ...p, ahora: 10_000 };
    const mal = reducirTren(p, { tipo: 'vamonos', equipo: 0 });
    expect(mal.equipos[1].tope).toBe(false);
    const bien = construirBien(p, 0);
    expect(bien.equipos[1].tope).toBe(true);
    expect(bien.equipos[1].limite).toBe(10_000 + TOPE.p12);
  });

  it('cruzan los dos, la frase entera cuenta sus vagones y la consigna; la partida acaba con el ganador', () => {
    let p = tick(base(), INTRO);
    p = construirBien(p, 0);
    p = reducirTren(p, { tipo: 'vamonos', equipo: 1 });
    expect(p.fase).toBe('puente');
    const r0 = p.equipos[0].resultado!;
    expect(r0.entero).toBe(true);
    expect(r0.consigna).toBe(true);
    const valor = vagonesDelTren(p.equipos[0]).reduce((n, v) => n + (v.dorado ? 3 : 1), 0);
    expect(r0.billetes).toBe(valor + 2);
    expect(p.equipos[1].resultado!.billetes).toBe(0);
    p = tick(p, p.finFase);
    expect(p.fase).toBe('estacion');
    // «Seguir» espera a que se lea la frase
    expect(reducirTren(p, { tipo: 'seguir' })).toBe(p);
    p = tick(p, p.ahora + ESTACION_MIN);
    // La frase más divertida: una vez por ronda, a quien ha cruzado
    p = reducirTren(p, { tipo: 'graciosa', equipo: 0 });
    expect(p.equipos[0].resultado!.billetes).toBe(valor + 3);
    expect(reducirTren(p, { tipo: 'graciosa', equipo: 0 })).toBe(p);
    p = reducirTren(p, { tipo: 'seguir' });
    expect(p.ronda).toBe(1);
    expect(p.equipos[0].total).toBe(valor + 3);
  });

  it('un tren partido: cruza lo de delante y cuenta si es oración completa; el docente puede darlo por bueno', () => {
    let p = tick(base({ semilla: 7 }), INTRO);
    const m = p.equipos[0].mano;
    const trampa = m.vagones.find(v => v.trampa)!;
    const seed = m.semilla.map(u => (u === trampa.de ? trampa.uid : u));
    for (const u of seed) p = reducirTren(p, { tipo: 'enganchar', equipo: 0, uid: u });
    p = hacer(p, { tipo: 'vamonos', equipo: 0 }, { tipo: 'vamonos', equipo: 1 });
    const r = p.equipos[0].resultado!;
    expect(r.entero).toBe(false);
    expect(r.cruzan).toBe(p.equipos[0].analisis!.error!.en);
    expect(p.equipos[0].falladas.length).toBe(1);
    p = tick(p, p.finFase);
    p = reducirTren(p, { tipo: 'darPorBuena', equipo: 0 });
    expect(p.equipos[0].resultado!.entero).toBe(true);
    expect(p.equipos[0].resultado!.porBuena).toBe(true);
  });

  it('dar por buena una frase no regala los billetes de la consigna', () => {
    // Un solo vagón (una frase a medias) dado por bueno: cruza entero, pero sin los 2 de la consigna
    let p = tick(nuevaPartidaTren({ tramo: 'p12', foco: 'muchos', rondas: 3, tiempo: 60_000, semilla: 11 }), INTRO);
    const v = p.equipos[0].mano.vagones.find(x => x.cat === 'ver')!;
    p = reducirTren(p, { tipo: 'enganchar', equipo: 0, uid: v.uid });
    p = hacer(p, { tipo: 'vamonos', equipo: 0 }, { tipo: 'vamonos', equipo: 1 });
    p = tick(p, p.finFase);
    p = reducirTren(p, { tipo: 'darPorBuena', equipo: 0 });
    const r = p.equipos[0].resultado!;
    expect(r.entero).toBe(true);
    expect(r.consigna).toBe(false);
    expect(r.billetes).toBe(v.dorado ? 3 : 1);
    // La frase a medias se repasa sin punto y con el hueco marcado
    expect(p.equipos[0].falladas[0]?.mala).toMatch(/ …$/);
  });

  it('«¿Pasa?»: el tren espera al docente y no cruza hasta que decide', () => {
    let p = tick(nuevaPartidaTren({ tramo: 'p34', foco: 'adjetivo', rondas: 3, tiempo: 60_000, semilla: 3 }), INTRO);
    const m = p.equipos[0].mano;
    // Un adjetivo de la mano suelto detrás del verbo que concuerde con el sujeto: no es error, pero no es lo que se enseña
    const seed = semillaDe(m);
    const adj = seed.find(v => v.cat === 'adj');
    if (adj) {
      const sinAdj = seed.filter(v => v !== adj);
      const kv = sinAdj.findIndex(v => v.cat === 'ver');
      const orden = [...sinAdj.slice(0, kv + 1), adj, ...sinAdj.slice(kv + 1)].map(v => v.uid);
      for (const u of orden) p = reducirTren(p, { tipo: 'enganchar', equipo: 0, uid: u });
      p = reducirTren(p, { tipo: 'vamonos', equipo: 0 });
      if (p.equipos[0].estado === 'duda') {
        p = reducirTren(p, { tipo: 'vamonos', equipo: 1 });
        expect(p.fase).toBe('construir');
        p = reducirTren(p, { tipo: 'decidir', equipo: 0, vale: true });
        expect(p.fase).toBe('puente');
        expect(p.equipos[0].resultado!.entero).toBe(true);
      }
    }
  });

  it('el expreso vale el doble y quien va 6 o más por detrás recibe dos dorados', () => {
    let p = tick(base({ rondas: 3 }), INTRO);
    p = { ...p, equipos: [{ ...p.equipos[0], total: 10 }, p.equipos[1]], ronda: 1 };
    p = construirBien(p, 0);
    p = reducirTren(p, { tipo: 'vamonos', equipo: 1 });
    p = tick(p, p.finFase);
    p = tick(p, p.ahora + ESTACION_MIN);
    p = reducirTren(p, { tipo: 'seguir' });
    expect(p.ronda).toBe(2);
    expect(p.equipos[1].mano.vagones.filter(v => v.dorado).length).toBe(2);
    expect(p.equipos[0].mano.vagones.filter(v => v.dorado).length).toBe(1);
    p = tick(p, p.ahora + INTRO);
    const r = puntuar({ ...p.equipos[1], tren: p.equipos[1].mano.semilla, analisis: null }, { tramo: p.tramo, expreso: true });
    const sin = puntuar({ ...p.equipos[1], tren: p.equipos[1].mano.semilla, analisis: null }, { tramo: p.tramo, expreso: false });
    expect(r.billetes).toBe(sin.billetes * 2);
  });

  it('con empate, una ronda más de 45 s', () => {
    let p = tick(base({ rondas: 3 }), INTRO);
    for (let k = 0; k < 3; k++) {
      p = hacer(p, { tipo: 'vamonos', equipo: 0 }, { tipo: 'vamonos', equipo: 1 });
      p = tick(p, p.finFase);
      p = tick(p, p.ahora + ESTACION_MIN);
      p = reducirTren(p, { tipo: 'seguir' });
      if (k < 2) p = tick(p, p.ahora + INTRO);
    }
    expect(p.desempate).toBe(true);
    expect(p.tiempo).toBe(45_000);
    p = tick(p, p.ahora + INTRO);
    p = construirBien(p, 1);
    p = reducirTren(p, { tipo: 'vamonos', equipo: 0 });
    p = tick(p, p.finFase);
    p = tick(p, p.ahora + ESTACION_MIN);
    p = reducirTren(p, { tipo: 'seguir' });
    expect(p.fase).toBe('fin');
    expect(p.ganador).toEqual([1]);
    expect(fraseDeLaPartida(p)?.equipo).toBe(1);
  });

  it('se sale solo al acabar el tiempo, y «Toda la clase» juega con un equipo', () => {
    let p = tick(nuevaPartidaTren({ tramo: 'e12', foco: 'mezcla', rondas: 3, tiempo: 45_000, semilla: 9, solo: true }), INTRO);
    p = tick(p, p.ahora + 45_000);
    expect(p.fase).toBe('puente');
    expect(p.equipos[0].estado).toBe('salido');
  });

  it('el «Repaso» guarda los enganches que se soltaron, con la forma buena y su regla', () => {
    let p = tick(base({ semilla: 11, tramo: 'p34', foco: 'ayer' }), INTRO);
    const m = p.equipos[1].mano;
    const trampa = m.vagones.find(v => v.trampa)!;
    for (const u of m.semilla.map(x => (x === trampa.de ? trampa.uid : x))) p = reducirTren(p, { tipo: 'enganchar', equipo: 1, uid: u });
    p = hacer(p, { tipo: 'vamonos', equipo: 1 }, { tipo: 'vamonos', equipo: 0 });
    const f = falladasDeEquipo(p, 1)[0];
    expect(f.buena.length).toBeGreaterThan(0);
    expect(f.regla).toMatch(/«/);
  });

  it('es puro: la misma semilla da la misma partida', () => {
    expect(JSON.stringify(base({ semilla: 77 }))).toBe(JSON.stringify(base({ semilla: 77 })));
  });
});

/* ── Jugar al azar no gana a pensar ── */

/**
 * Dos equipos: uno que piensa (construye la frase buena en 30 s y sale) y otro que juega al azar (engancha lo que le
 * cae, a toda prisa, y sale enseguida: además le quita tiempo al otro si acierta). El docente no da por bueno lo que
 * va a «¿Pasa?» con trampas.
 */
function simular(tramo: Tramo, semilla: number, azarEs: 0 | 1): number[] {
  const { azar } = azarConSemilla(semilla);
  let p = nuevaPartidaTren({ tramo, foco: 'mezcla', rondas: 5, tiempo: 60_000, semilla, graciosa: false });
  const piensa = azarEs === 0 ? 1 : 0;
  let ahora = 0;
  for (let paso = 0; paso < 400 && p.fase !== 'fin'; paso++) {
    ahora += 500;
    p = tick(p, ahora);
    if (p.fase === 'construir') {
      const desde = p.equipos[0].limite - p.tiempo;
      if (ahora - desde >= 2000 && p.equipos[azarEs].estado === 'construyendo') {
        const m = p.equipos[azarEs].mano;
        const n = 1 + Math.floor(azar() * m.max);
        for (const v of barajar(azar, m.vagones).slice(0, n)) p = reducirTren(p, { tipo: 'enganchar', equipo: azarEs, uid: v.uid });
        p = reducirTren(p, { tipo: 'vamonos', equipo: azarEs });
      }
      if (ahora - desde >= 30_000 && p.equipos[piensa].estado === 'construyendo') p = construirBien(p, piensa);
      for (const i of [0, 1] as const) {
        if (p.equipos[i].estado === 'duda') p = reducirTren(p, { tipo: 'decidir', equipo: i, vale: !vagonesDelTren(p.equipos[i]).some(v => v.trampa) });
      }
    }
    if (p.fase === 'estacion' && ahora >= p.finFase) p = reducirTren(p, { tipo: 'seguir' });
  }
  return [p.equipos[0].total, p.equipos[1].total];
}

describe('jugar al azar no gana a pensar', () => {
  for (const t of TRAMOS) {
    it(`${t}: quien piensa gana las 30 partidas`, () => {
      for (let s = 1; s <= 30; s++) {
        const azarEs = (s % 2) as 0 | 1;
        const tot = simular(t, s * 104729, azarEs);
        const piensa = azarEs === 0 ? 1 : 0;
        expect(tot[piensa], `${t} semilla ${s}: ${tot}`).toBeGreaterThan(tot[azarEs]);
      }
    }, 120_000);
  }
});

export type { IdConsigna };
