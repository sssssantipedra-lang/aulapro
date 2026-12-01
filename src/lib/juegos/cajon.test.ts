/**
 * «¡Al cajón!»: la partida como reductor puro (docs/JUEGOS_DISENO.md, apartado 9).
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  BLOQUE, INTRO, INTRO_CAMBIO, MAX_COGIDA, PARADA_FALLO, PUNTOS_DESAFIO, RACHA_DESAFIO, RELAMPAGO, RITMO, TURBO,
  cajasDe, criterioActual, delantera, dificilesDePartida, ejemplarDe, enTurbo, falladasDe, nuevaPartidaCajon, porQue,
  progresoDe, reducirCajon, repasoDeRonda,
  type AccionCajon, type IndiceEquipo, type PartidaCajon, type Tarjeta,
} from './cajon';
import { COLECCIONES, TODAS_LAS_COLECCIONES, coleccionEn, coleccionPorId, nombreEjemplar } from './bancos/ciencias';
import { pareceCastellano } from './bancos/ciencias/sinCastellano';

const animales = coleccionPorId('p12-animales')!;
const vertebrados = coleccionPorId('p34-vertebrados')!;
const estados = coleccionPorId('p34-materia')!;

const r = (p: PartidaCajon, ...as: AccionCajon[]) => as.reduce(reducirCajon, p);
/** Avanza el tiempo de juego a saltos de un fotograma (16 ms), como `useBucle`. */
function hasta(p: PartidaCajon, ms: number): PartidaCajon {
  let q = p;
  for (let t = p.ahora + 16; t <= ms; t += 16) q = reducirCajon(q, { tipo: 'tick', ahora: t });
  return reducirCajon(q, { tipo: 'tick', ahora: ms });
}
const buena = (p: PartidaCajon, t: Tarjeta) => ejemplarDe(p.coleccion, t.ej).rasgos[t.crit]!;
const mala = (p: PartidaCajon, t: Tarjeta) => criterioActual(p).cajas.find(c => c.valor !== buena(p, t))!.valor;
/** Clasifica bien la tarjeta de delante del equipo. */
function acierta(p: PartidaCajon, i: IndiceEquipo): PartidaCajon {
  const t = delantera(p.equipos[i])!;
  return reducirCajon(p, { tipo: 'clasificar', equipo: i, caja: buena(p, t) });
}
/** Espera hasta que el equipo tenga una tarjeta en el aire. */
function conTarjeta(p: PartidaCajon, i: IndiceEquipo): PartidaCajon {
  let q = p;
  for (let k = 0; k < 600 && !delantera(q.equipos[i]); k++) q = reducirCajon(q, { tipo: 'tick', ahora: q.ahora + 16 });
  return q;
}
/** Hace que la tarjeta de delante sea normal (ni dorada ni lupa) cambiando la cola: para contar puntos exactos. */
function sinDoradas(p: PartidaCajon): PartidaCajon {
  const limpia = (i: IndiceEquipo) => ({ ...p.equipos[i], cola: p.equipos[i].cola.filter(x => !x.dorada) });
  return { ...p, equipos: [limpia(0), limpia(1)] };
}

describe('una partida nueva', () => {
  it('empieza en la ronda 1 con el primer criterio y una tarjeta en cuanto corre el tiempo', () => {
    const p = nuevaPartidaCajon({ coleccion: animales, semilla: 1 });
    expect(p.fase).toBe('cayendo');
    expect(p.ronda).toBe(1);
    expect(criterioActual(p).id).toBe('come');
    expect(p.duracion).toBe(75_000);
    const q = r(p, { tipo: 'tick', ahora: 16 });
    expect(q.equipos[0].aire).toHaveLength(1);
    expect(q.equipos[1].aire).toHaveLength(1);
  });

  it('las cajas van en distinto orden en cada mitad', () => {
    for (let s = 0; s < 30; s++) {
      const p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: s });
      for (const cr of vertebrados.criterios) expect(cajasDe(p, 0, cr).map(c => c.valor)).not.toEqual(cajasDe(p, 1, cr).map(c => c.valor));
    }
  });

  it('los dos equipos reciben las mismas tarjetas, barajadas por bloques de 4', () => {
    const p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: 7 });
    const [a, b] = p.equipos.map(e => e.cola.map(x => x.ej));
    expect(a).not.toEqual(b);
    for (let k = 0; k + BLOQUE <= Math.min(a.length, b.length); k += BLOQUE) {
      expect([...a.slice(k, k + BLOQUE)].sort()).toEqual([...b.slice(k, k + BLOQUE)].sort());
    }
  });

  it('es repetible: la misma semilla, la misma partida', () => {
    const jugar = () => {
      let p = nuevaPartidaCajon({ coleccion: estados, semilla: 42 });
      p = hasta(p, 5000);
      p = acierta(p, 0);
      return hasta(p, 9000);
    };
    expect(jugar()).toEqual(jugar());
  });

  it('en 1.º y 2.º no hay Desafío', () => {
    expect(nuevaPartidaCajon({ coleccion: animales, semilla: 1, desafio: true }).desafio).toBe(false);
    expect(nuevaPartidaCajon({ coleccion: vertebrados, semilla: 1 }).desafio).toBe(true);
    expect(nuevaPartidaCajon({ coleccion: vertebrados, semilla: 1, desafio: false }).desafio).toBe(false);
  });
});

describe('la caída', () => {
  it('una tarjeta tarda en caer lo de su tramo y, si aterriza sin clasificar, va al cubo de dudas y corta la racha', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 3 });
    p = hasta(p, 16);
    const t = p.equipos[0].aire[0];
    expect(t.dura).toBe(RITMO.p34.caida);
    p = hasta(p, 4016);
    expect(progresoDe(p.equipos[0], t)).toBeCloseTo(0.5, 1);
    p = { ...p, equipos: [{ ...p.equipos[0], racha: 3 }, p.equipos[1]] };
    p = hasta(p, RITMO.p34.caida + 40);
    expect(p.equipos[0].aire.some(x => x.uid === t.uid)).toBe(false);
    expect(p.equipos[0].racha).toBe(0);
    expect(p.equipos[0].fallos).toContainEqual({ ej: t.ej, crit: t.crit, elegida: null, ronda: 1 });
    expect(p.equipos[0].evento?.tipo).toBe('aterriza');
  });

  it('acelera: al final de la ronda salen más a menudo que al principio y nunca hay más de las que caben', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 5 });
    let max = 0;
    for (let t = 16; t < 59_000; t += 16) {
      p = reducirCajon(p, { tipo: 'tick', ahora: t });
      max = Math.max(max, p.equipos[0].aire.length);
    }
    expect(max).toBeLessThanOrEqual(RITMO.p34.maxAire);
    expect(max).toBeGreaterThanOrEqual(3);
  });

  it('una tarjeta cogida con el dedo se queda parada un rato; al soltarla, sigue', () => {
    let p = hasta(nuevaPartidaCajon({ coleccion: estados, semilla: 9 }), 16);
    const t = p.equipos[0].aire[0];
    p = r(p, { tipo: 'coger', equipo: 0, uid: t.uid });
    p = hasta(p, MAX_COGIDA - 100);
    const sigue = p.equipos[0].aire.find(x => x.uid === t.uid)!;
    expect(sigue).toBeDefined();
    expect(progresoDe(p.equipos[0], sigue)).toBeLessThan(0.01);
    expect(delantera(p.equipos[0])?.uid).not.toBe(t.uid);
    p = r(p, { tipo: 'soltar', equipo: 0, uid: t.uid });
    p = hasta(p, MAX_COGIDA + RITMO.p34.caida + 50);
    expect(p.equipos[0].aire.some(x => x.uid === t.uid)).toBe(false);
  });

  it('sujetarla no la salva: pasado MAX_COGIDA sigue cayendo aunque no se suelte, y aterriza', () => {
    let p = hasta(nuevaPartidaCajon({ coleccion: estados, semilla: 9 }), 16);
    const t = p.equipos[0].aire[0];
    p = r(p, { tipo: 'coger', equipo: 0, uid: t.uid });
    p = hasta(p, MAX_COGIDA + 2000);
    const sigue = p.equipos[0].aire.find(x => x.uid === t.uid)!;
    expect(sigue.retenida).toBe(MAX_COGIDA);
    expect(progresoDe(p.equipos[0], sigue)).toBeGreaterThan(0.1);
    // Soltar y volver a coger no da más tiempo parado
    p = r(p, { tipo: 'soltar', equipo: 0, uid: t.uid }, { tipo: 'coger', equipo: 0, uid: t.uid });
    p = hasta(p, MAX_COGIDA + RITMO.p34.caida + 100);
    expect(p.equipos[0].aire.some(x => x.uid === t.uid)).toBe(false);
    expect(p.equipos[0].fallos.some(f => f.ej === t.ej && f.elegida === null)).toBe(true);
  });

  it('entre rondas el tiempo no cambia nada: la misma partida (no se vuelve a pintar)', () => {
    const p = r(nuevaPartidaCajon({ coleccion: estados, semilla: 9 }), { tipo: 'terminarRonda' });
    expect(p.fase).toBe('entre');
    expect(r(p, { tipo: 'tick', ahora: p.ahora + 500 })).toBe(p);
  });
});

describe('clasificar', () => {
  it('un acierto vale 1, y con racha de 5 o más, 2; la tarjeta de delante es la más baja', () => {
    let p = sinDoradas(nuevaPartidaCajon({ coleccion: estados, semilla: 11 }));
    const puntos: number[] = [];
    for (let k = 0; k < 6; k++) {
      p = conTarjeta(p, 0);
      const antes = p.equipos[0].puntos;
      p = acierta(p, 0);
      puntos.push(p.equipos[0].puntos - antes);
    }
    expect(puntos).toEqual([1, 1, 1, 1, 2, 2]);
    expect(p.equipos[0].racha).toBe(6);
    expect(p.equipos[0].evento?.tipo).toBe('acierto');
  });

  it('una dorada vale 3, y en el turbo, el doble', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 2 });
    const dorada = { ej: 'hielo', crit: 'estado', dorada: true, lupa: false, desafio: null };
    p = { ...p, equipos: [{ ...p.equipos[0], cola: [dorada, ...p.equipos[0].cola] }, p.equipos[1]] };
    p = hasta(p, 16);
    p = r(p, { tipo: 'clasificar', equipo: 0, caja: 'solido' });
    expect(p.equipos[0].puntos).toBe(3);
    // En el turbo
    let q = sinDoradas(nuevaPartidaCajon({ coleccion: estados, semilla: 2 }));
    q = hasta(q, q.duracion - TURBO + 100);
    expect(enTurbo(q)).toBe(true);
    q = conTarjeta(q, 1);
    q = acierta(q, 1);
    expect(q.equipos[1].evento?.puntos).toBe(2);
  });

  it('un fallo corta la racha, para la caída del equipo 1,2 s (sin admitir toques) y la tarjeta vuelve dos después con lupa', () => {
    let p = sinDoradas(nuevaPartidaCajon({ coleccion: estados, semilla: 13 }));
    p = conTarjeta(p, 0);
    p = acierta(p, 0);
    p = conTarjeta(p, 0);
    const t = delantera(p.equipos[0])!;
    const cola = p.equipos[0].cola;
    p = r(p, { tipo: 'clasificar', equipo: 0, caja: mala(p, t) });
    expect(p.equipos[0].racha).toBe(0);
    expect(p.equipos[0].puntos).toBe(1);
    expect(p.equipos[0].evento).toMatchObject({ tipo: 'fallo', correcta: buena(p, t), ej: t.ej });
    expect(p.equipos[0].cola[1]).toMatchObject({ ej: t.ej, lupa: true });
    expect(p.equipos[0].cola[0]).toEqual(cola[0]);
    const reloj = p.equipos[0].reloj;
    const otro = p.equipos[1].reloj;
    p = hasta(p, p.ahora + PARADA_FALLO - 50);
    expect(p.equipos[0].reloj).toBe(reloj);
    expect(p.equipos[1].reloj).toBeGreaterThan(otro);
    // Parado, tocar no hace nada
    const antes = p;
    p = r(p, { tipo: 'clasificar', equipo: 0, caja: 'solido' });
    expect(p).toBe(antes);
    p = hasta(p, p.ahora + 200);
    expect(p.equipos[0].reloj).toBeGreaterThan(reloj);
  });

  it('la fallada que vuelve con lupa vale 1 y no suma racha', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 17 });
    const lupa = { ej: 'arena', crit: 'estado', dorada: false, lupa: true, desafio: null };
    p = { ...p, equipos: [{ ...p.equipos[0], racha: 4, cola: [lupa, ...p.equipos[0].cola] }, p.equipos[1]] };
    p = hasta(p, 16);
    p = r(p, { tipo: 'clasificar', equipo: 0, caja: 'solido' });
    expect(p.equipos[0].puntos).toBe(1);
    expect(p.equipos[0].racha).toBe(4);
  });

  it('arrastrar una tarjeta concreta a una caja la clasifica a ella', () => {
    let p = hasta(nuevaPartidaCajon({ coleccion: estados, semilla: 19 }), 6000);
    const [, segunda] = [...p.equipos[0].aire].sort((a, b) => a.nace - b.nace);
    expect(segunda).toBeDefined();
    p = r(p, { tipo: 'clasificar', equipo: 0, caja: buena(p, segunda), uid: segunda.uid });
    expect(p.equipos[0].aire.some(x => x.uid === segunda.uid)).toBe(false);
    expect(p.equipos[0].evento?.ej).toBe(segunda.ej);
  });
});

describe('el Desafío', () => {
  function conRacha(semilla: number): PartidaCajon {
    let p = sinDoradas(nuevaPartidaCajon({ coleccion: vertebrados, semilla }));
    for (let k = 0; k < RACHA_DESAFIO; k++) { p = conTarjeta(p, 0); p = acierta(p, 0); }
    return p;
  }

  it('una racha de 6 lo enciende; mandarlo pone una dorada del criterio delante en la cola del rival', () => {
    let p = conRacha(23);
    expect(p.equipos[0].desafioListo).toBe(true);
    expect(p.equipos[0].evento?.desafioListo).toBe(true);
    p = r(p, { tipo: 'desafiar', equipo: 0 });
    expect(p.equipos[0].desafioListo).toBe(false);
    const sig = p.equipos[1].cola[0];
    expect(sig).toMatchObject({ dorada: true, desafio: 0, crit: 'grupo' });
    expect(vertebrados.doradas.some(d => d.ejemplar === sig.ej && d.criterio === 'grupo')).toBe(true);
    expect(p.equipos[1].evento?.tipo).toBe('desafioRecibido');
  });

  it('si el rival la acierta, 3 para él; si falla o aterriza, 3 para quien la mandó', () => {
    const preparar = (s: number) => {
      let p = r(conRacha(s), { tipo: 'desafiar', equipo: 0 });
      p = { ...p, equipos: [p.equipos[0], { ...p.equipos[1], aire: [] }] };
      p = conTarjeta(p, 1);
      return p;
    };
    let p = preparar(29);
    const t = delantera(p.equipos[1])!;
    expect(t.desafio).toBe(0);
    const [a, b] = [p.equipos[0].puntos, p.equipos[1].puntos];
    const bien = r(p, { tipo: 'clasificar', equipo: 1, caja: buena(p, t) });
    expect(bien.equipos[1].puntos - b).toBe(PUNTOS_DESAFIO);
    expect(bien.equipos[0].puntos).toBe(a);
    const mal = r(p, { tipo: 'clasificar', equipo: 1, caja: mala(p, t) });
    expect(mal.equipos[0].puntos - a).toBe(PUNTOS_DESAFIO);
    expect(mal.equipos[0].evento?.tipo).toBe('desafioCobrado');
    // Y si aterriza
    p = preparar(29);
    const cae = hasta(p, p.ahora + RITMO.p34.caida + 100);
    expect(cae.equipos[0].puntos - a).toBe(PUNTOS_DESAFIO);
  });

  it('si el rival la sujeta hasta que acaba la ronda, 3 para quien la mandó; si aún no ha salido, para nadie', () => {
    let p = r(conRacha(29), { tipo: 'desafiar', equipo: 0 });
    p = { ...p, equipos: [p.equipos[0], { ...p.equipos[1], aire: [] }] };
    const sinSalir = r(p, { tipo: 'terminarRonda' });
    expect(sinSalir.equipos[0].puntos).toBe(p.equipos[0].puntos);
    expect(sinSalir.equipos[1].puntos).toBe(p.equipos[1].puntos);
    p = conTarjeta(p, 1);
    const t = p.equipos[1].aire.find(x => x.desafio === 0)!;
    expect(t).toBeDefined();
    const a = p.equipos[0].puntos;
    // Cayendo sin tocar: la ronda acaba y no cuenta para nadie
    expect(r(p, { tipo: 'terminarRonda' }).equipos[0].puntos).toBe(a);
    // Cogida con el dedo: para quien la mandó
    const sujeta = r(p, { tipo: 'coger', equipo: 1, uid: t.uid }, { tipo: 'terminarRonda' });
    expect(sujeta.equipos[0].puntos - a).toBe(PUNTOS_DESAFIO);
    expect(sujeta.equipos[0].evento?.tipo).toBe('desafioCobrado');
  });

  it('no se puede mandar sin racha ni con el Desafío apagado, y caduca al acabar la ronda', () => {
    const p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: 3 });
    expect(r(p, { tipo: 'desafiar', equipo: 0 })).toBe(p);
    let q = sinDoradas(nuevaPartidaCajon({ coleccion: vertebrados, semilla: 3, desafio: false }));
    for (let k = 0; k < RACHA_DESAFIO; k++) { q = conTarjeta(q, 0); q = acierta(q, 0); }
    expect(q.equipos[0].desafioListo).toBe(false);
    let s = conRacha(31);
    s = r(s, { tipo: 'terminarRonda' });
    expect(s.equipos[0].desafioListo).toBe(false);
  });
});

describe('las rondas', () => {
  it('la ronda acaba a su tiempo, enseña el repaso (primero lo que fallaron los dos) y sigue con un cartel', () => {
    let p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: 37, duracion: 45 });
    p = hasta(p, 45_000 + 20);
    expect(p.fase).toBe('entre');
    expect(p.entre.length).toBeGreaterThan(0);
    expect(p.entre.length).toBeLessThanOrEqual(4);
    // Nadie ha tocado: lo han dejado caer los dos, así que las primeras son de los dos
    expect(p.entre[0].veces).toBe(2);
    p = r(p, { tipo: 'seguir' });
    expect(p.fase).toBe('intro');
    expect(p.ronda).toBe(2);
    expect(p.finFase - p.ahora).toBe(INTRO);
    p = hasta(p, p.finFase + 16);
    expect(p.fase).toBe('cayendo');
    expect(criterioActual(p).id).toBe('grupo');
  });

  it('en la tercera cambia la regla: un cartel más largo y las mismas tarjetas con el otro criterio', () => {
    let p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: 41, duracion: 45 });
    for (const ronda of [1, 2]) {
      p = hasta(p, p.inicioRonda + 45_000 + 20);
      expect(p.ronda).toBe(ronda);
      expect(p.fase).toBe('entre');
      p = r(p, { tipo: 'seguir' });
      if (ronda === 1) p = hasta(p, p.finFase + 16);
    }
    expect(p.ronda).toBe(3);
    expect(p.finFase - p.ahora).toBe(INTRO_CAMBIO);
    p = hasta(p, p.finFase + 16);
    expect(criterioActual(p).id).toBe('nace');
    expect(p.equipos[0].aire[0].crit).toBe('nace');
    expect(cajasDe(p, 0).map(c => c.valor).sort()).toEqual(['oviparo', 'viviparo']);
  });

  it('con un solo criterio, la tercera es la ronda dorada: más doradas que en las otras', () => {
    const cuenta = (ronda: number) => {
      let n = 0, total = 0;
      for (let s = 0; s < 20; s++) {
        let p = nuevaPartidaCajon({ coleccion: estados, semilla: s, duracion: 45 });
        while (p.ronda < ronda) { p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' }); p = hasta(p, p.finFase + 16); }
        n += p.equipos[0].cola.filter(x => x.dorada).length;
        total += p.equipos[0].cola.length;
      }
      return n / total;
    };
    expect(cuenta(3)).toBeGreaterThan(cuenta(1) * 1.5);
  });

  it('el docente puede terminar la ronda: lo que estaba en el aire se va sin contar', () => {
    let p = hasta(nuevaPartidaCajon({ coleccion: estados, semilla: 43 }), 5000);
    p = r(p, { tipo: 'terminarRonda' });
    expect(p.fase).toBe('entre');
    expect(p.equipos[0].aire).toHaveLength(0);
    expect(p.equipos[0].fallos).toHaveLength(0);
  });

  it('tras la tercera, a la balanza y al final; con empate, una ronda relámpago de 30 s antes', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 47, duracion: 45 });
    for (let k = 0; k < 2; k++) { p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' }); p = hasta(p, p.finFase + 16); }
    p = r(p, { tipo: 'terminarRonda' });
    // Empatados a 0
    p = r(p, { tipo: 'seguir' });
    expect(p.ronda).toBe(4);
    p = hasta(p, p.finFase + 16);
    expect(p.fase).toBe('cayendo');
    p = conTarjeta(p, 1);
    p = acierta(p, 1);
    p = hasta(p, p.inicioRonda + RELAMPAGO + 20);
    expect(p.fase).toBe('balanza');
    expect(p.ganador).toEqual([1]);
    p = r(p, { tipo: 'fin' });
    expect(p.fase).toBe('fin');
  });

  it('sin empate, de la tercera a la balanza', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 53, duracion: 45 });
    for (let k = 0; k < 2; k++) { p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' }); p = hasta(p, p.finFase + 16); }
    p = conTarjeta(p, 0);
    p = acierta(p, 0);
    p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' });
    expect(p.fase).toBe('balanza');
    expect(p.ganador).toEqual([0]);
  });
});

describe('toda la clase', () => {
  it('juega solo el equipo 0, sin Desafío; tras la tercera, al final sin balanza ni relámpago', () => {
    let p = nuevaPartidaCajon({ coleccion: vertebrados, semilla: 71, solo: true, duracion: 45 });
    expect(p.desafio).toBe(false);
    p = hasta(p, 8000);
    expect(p.equipos[0].aire.length).toBeGreaterThan(0);
    expect(p.equipos[1].aire).toHaveLength(0);
    expect(r(p, { tipo: 'clasificar', equipo: 1, caja: 'mamifero' })).toBe(p);
    for (let k = 0; k < 2; k++) { p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' }); p = hasta(p, p.finFase + 16); }
    p = r(p, { tipo: 'terminarRonda' }, { tipo: 'seguir' });
    expect(p.fase).toBe('fin');
    expect(p.ganador).toEqual([0]);
  });
});

describe('el repaso y la revancha', () => {
  it('el «por qué» de una tarjeta: su caja, el rasgo y, en una dorada, su nota', () => {
    const m = porQue(vertebrados, 'murcielago', 'grupo');
    expect(m.caja.valor).toBe('mamifero');
    expect(m.nota).toMatch(/pelo/);
    expect(porQue(vertebrados, 'perro', 'grupo').nota).toBeNull();
  });

  it('lo fallado de cada equipo sale sin repetir, lo más reciente primero, y pasa a la revancha', () => {
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 59 });
    p = { ...p, equipos: [{ ...p.equipos[0], fallos: [
      { ej: 'hielo', crit: 'estado', elegida: 'liquido', ronda: 1 },
      { ej: 'miel', crit: 'estado', elegida: null, ronda: 1 },
      { ej: 'hielo', crit: 'estado', elegida: 'gas', ronda: 2 },
    ] }, p.equipos[1]] };
    expect(falladasDe(p, 0)).toEqual([{ ej: 'hielo', crit: 'estado' }, { ej: 'miel', crit: 'estado' }]);
    expect(repasoDeRonda(p, 1).map(x => x.ej).sort()).toEqual(['hielo', 'miel']);
    const dificiles = dificilesDePartida(p);
    expect(dificiles).toContain('p34-materia|hielo|estado');
    // En la revancha, una de cada tres tarjetas es de las difíciles
    const q = nuevaPartidaCajon({ coleccion: estados, semilla: 61, revancha: dificiles });
    const cola = q.equipos[0].cola.map(x => x.ej);
    const difs = cola.filter(x => x === 'hielo' || x === 'miel').length;
    expect(difs).toBeGreaterThanOrEqual(Math.floor(cola.length / 3) - 2);
    // Las de otra colección no cuentan
    expect(nuevaPartidaCajon({ coleccion: vertebrados, semilla: 61, revancha: dificiles }).revancha).toEqual([]);
  });
});

describe('cualquier colección se juega entera sin romperse', () => {
  it('cada colección de cada tramo, con aciertos, fallos y desafíos al azar, llega al final', () => {
    for (const c of TODAS_LAS_COLECCIONES) {
      let p = nuevaPartidaCajon({ coleccion: c, semilla: c.id.length * 97, duracion: 45 });
      let k = 0;
      for (let guarda = 0; p.fase !== 'fin' && guarda < 20_000; guarda++) {
        if (p.fase === 'entre') { p = r(p, { tipo: 'seguir' }); continue; }
        if (p.fase === 'balanza') { p = r(p, { tipo: 'fin' }); continue; }
        p = reducirCajon(p, { tipo: 'tick', ahora: p.ahora + 50 });
        for (const i of [0, 1] as const) {
          const t = delantera(p.equipos[i]);
          if (t && (k++ % 3) === 0) {
            const cajas = criterioActual(p).cajas;
            p = r(p, { tipo: 'clasificar', equipo: i, caja: k % 4 === 0 ? cajas[k % cajas.length].valor : buena(p, t) });
          }
          if (p.equipos[i].desafioListo) p = r(p, { tipo: 'desafiar', equipo: i });
        }
      }
      expect(p.fase, c.id).toBe('fin');
      expect(p.ganador, c.id).not.toBeNull();
      // Los puntos son los de los aciertos más los desafíos cobrados, que valen 3 cada uno
      for (const e of p.equipos) {
        const cobrado = e.puntos - e.aciertos.reduce((n, a) => n + a.puntos, 0);
        expect(cobrado, c.id).toBeGreaterThanOrEqual(0);
        expect(cobrado % PUNTOS_DESAFIO, c.id).toBe(0);
      }
    }
    expect(Object.keys(COLECCIONES)).toHaveLength(5);
  });

  it('en valenciano, cada colección se juega entera y nada de lo que enseña la partida sale en castellano', () => {
    // Lo que ve el alumnado en una partida: el nombre de cada tarjeta que cae, el criterio y su regla en cada ronda,
    // las cajas, el «por qué» de cada fallo (caja, rasgo o nota), las doradas acertadas, el repaso entre rondas y el
    // «Repaso» del final («Ratpenat → Mamífer» y su regla), tal como los compone la pantalla
    for (const base of TODAS_LAS_COLECCIONES) {
      const c = coleccionEn(base, 'va');
      expect(c.lengua, c.id).toBe('va');
      const vistos = new Set<string>();
      const ver = (...ts: (string | null | undefined)[]) => ts.forEach(t => { if (t) vistos.add(t); });
      let p = nuevaPartidaCajon({ coleccion: c, semilla: c.id.length * 31, duracion: 45 });
      let k = 0;
      for (let guarda = 0; p.fase !== 'fin' && guarda < 20_000; guarda++) {
        const cr = criterioActual(p);
        ver(cr.nombre, cr.regla, ...cr.cajas.map(x => x.etiqueta));
        if (p.fase === 'entre') {
          for (const x of p.entre) { const pq = porQue(c, x.ej, x.crit); ver(nombreEjemplar(ejemplarDe(c, x.ej), c.lengua), pq.caja.etiqueta, pq.nota ?? pq.rasgo); }
          p = r(p, { tipo: 'seguir' }); continue;
        }
        if (p.fase === 'balanza') { p = r(p, { tipo: 'fin' }); continue; }
        p = reducirCajon(p, { tipo: 'tick', ahora: p.ahora + 50 });
        for (const i of [0, 1] as const) {
          for (const t of p.equipos[i].aire) ver(nombreEjemplar(ejemplarDe(c, t.ej), c.lengua));
          const ev = p.equipos[i].evento;
          if (ev?.ej && ev.crit) { const pq = porQue(c, ev.ej, ev.crit); ver(pq.caja.etiqueta, pq.rasgo, pq.nota); }
          const t = delantera(p.equipos[i]);
          if (t && (k++ % 3) === 0) {
            const cajas = criterioActual(p).cajas;
            p = r(p, { tipo: 'clasificar', equipo: i, caja: k % 4 === 0 ? cajas[k % cajas.length].valor : buena(p, t) });
          }
          if (p.equipos[i].desafioListo) p = r(p, { tipo: 'desafiar', equipo: i });
        }
      }
      expect(p.fase, c.id).toBe('fin');
      for (const i of [0, 1] as const) {
        for (const f of falladasDe(p, i)) {
          const pq = porQue(c, f.ej, f.crit);
          ver(`${nombreEjemplar(ejemplarDe(c, f.ej), c.lengua)} → ${pq.caja.etiqueta}`, pq.nota ?? pq.rasgo);
        }
      }
      expect(vistos.size, c.id).toBeGreaterThan(10);
      const malas = [...vistos].flatMap(t => pareceCastellano(t).map(m => `«${t}» (${m})`));
      expect(malas, c.id).toEqual([]);
    }
  });

  it('el reductor no lee el reloj del sistema', () => {
    const src = fs.readFileSync(path.join(__dirname, 'cajon.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(src).not.toMatch(/Date\.now|performance\.now|Math\.random/);
  });
});
