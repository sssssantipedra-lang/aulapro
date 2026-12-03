import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  BIEN, CAIDA, CIERRE, EXPLICA, PIENSA_TILDE, POR_SILABA, PREVIA, SALTITO, VUELO,
  bancoSaltasilabas, dadosDePartida, duracionExplica, falladasDe, figuraDe, fijada, nuevaPartidaSalta, palabrasDePartida,
  pasoDe, pideVocal, puedeMarcar, reducirSalta, sanearPalabra, type AccionSalta, type ItemSalta, type PartidaSalta,
} from './saltasilabas';
import { sanearAjustes } from './ajustes';
import { analizar } from './silabas';
import { DEF_SALTASILABAS } from './saltasilabas';

const FOTOGRAMA = 16;

/** Avanza el tiempo de juego hasta `t`, fotograma a fotograma, como `useBucle`. */
function hasta(p: PartidaSalta, t: number): PartidaSalta {
  let q = p;
  for (let a = q.ahora + FOTOGRAMA; a < t; a += FOTOGRAMA) q = reducirSalta(q, { tipo: 'tick', ahora: a });
  return reducirSalta(q, { tipo: 'tick', ahora: t });
}
const durante = (p: PartidaSalta, ms: number) => hasta(p, p.ahora + ms);
const haz = (p: PartidaSalta, ...as: AccionSalta[]) => as.reduce(reducirSalta, p);

const buscar = (palabra: string): ItemSalta => {
  const b = bancoSaltasilabas();
  return [...b.p12, ...b.p34, ...b.g34, ...b.p56, ...b.g56].find(x => x.palabra === palabra)!;
};

/** Una partida con una sola palabra posible para cada equipo (la misma lista para los dos). */
function partida(tramo: 'p12' | 'p34' | 'p56', palabras: string[], o: Partial<Parameters<typeof nuevaPartidaSalta>[0]> = {}) {
  const items = palabras.map(buscar);
  return nuevaPartidaSalta({ tramo, items, gigantes: items, semilla: 7, objetivo: 10, minutos: 0, turbo: true, ...o });
}

describe('la partida empieza', () => {
  it('los dos equipos, a la vez, con palabras del mismo molde y nunca la misma', () => {
    const { items, gigantes } = palabrasDePartida('p34', 'palabras');
    for (let s = 1; s < 40; s++) {
      let p = nuevaPartidaSalta({ tramo: 'p34', items, gigantes, semilla: s, objetivo: 10, minutos: 5, turbo: true });
      for (let k = 0; k < 6; k++) {
        const [a, b] = [p.equipos[0].item!, p.equipos[1].item!];
        expect(a.firma).toBe(b.firma);
        expect(a.id).not.toBe(b.id);
        p = haz(p, { tipo: 'pasar', equipo: 0 }, { tipo: 'pasar', equipo: 1 });
      }
      expect(p.equipos[0].fase).toBe('previa');
    }
  });
  it('sin repetir palabra en un equipo', () => {
    const { items, gigantes } = palabrasDePartida('p56', 'palabras');
    let p = nuevaPartidaSalta({ tramo: 'p56', items, gigantes, semilla: 3, objetivo: 10, minutos: 0, turbo: true });
    for (let k = 0; k < 60; k++) p = haz(p, { tipo: 'pasar', equipo: 0 });
    expect(new Set(p.equipos[0].dados).size).toBe(p.equipos[0].dados.length);
  });
  it('«Contar sílabas» con las sencillas: sin trabadas ni diptongos', () => {
    const { items } = palabrasDePartida('p12', 'contar', true);
    expect(items.every(x => x.sencilla)).toBe(true);
    expect(items.some(x => x.palabra === 'plátano')).toBe(false);
    expect(palabrasDePartida('p12', 'contar', false).items.some(x => x.palabra === 'plátano')).toBe(true);
  });
  it('5.º y 6.º «Mezcla con 3.º y 4.º» junta los dos bancos', () => {
    const solo = palabrasDePartida('p56', 'palabras').items;
    const mezcla = palabrasDePartida('p56', 'mezcla34').items;
    expect(mezcla.length).toBeGreaterThan(solo.length);
    expect(mezcla.some(x => x.palabra === 'camión')).toBe(true);
  });
});

describe('«Palabras»: marcar la sílaba fuerte antes de que llegue el personaje', () => {
  it('con la marca en la tónica, salta a la orilla, decide la tilde y gana una orilla', () => {
    let p = partida('p34', ['camión']);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 1 });
    const paso = pasoDe(p, false);
    p = durante(p, PREVIA + 2 * paso);
    expect(p.equipos[0].fase).toBe('vuelo');
    p = durante(p, VUELO);
    expect(p.equipos[0].fase).toBe('tilde');
    p = haz(p, { tipo: 'tilde', equipo: 0, con: true });
    expect(p.equipos[0].fase).toBe('bien');
    expect(p.equipos[0].orillas).toBe(1);
    expect(p.equipos[0].racha).toBe(1);
    p = durante(p, BIEN);
    expect(p.equipos[0].fase).toBe('previa');
  });

  it('sin marca, cae en la tónica: «el salto grande no sale»', () => {
    let p = partida('p34', ['camión']);
    const paso = pasoDe(p, false);
    p = durante(p, PREVIA + 2 * paso);
    expect(p.equipos[0].fase).toBe('cae');
    expect(p.equipos[0].motivo).toBe('sin-marca');
    expect(p.equipos[0].dondeCae).toBe(1);
    expect(p.equipos[0].falladas).toEqual([buscar('camión').id]);
    p = durante(p, CAIDA);
    expect(p.equipos[0].fase).toBe('explica');
    p = durante(p, EXPLICA);
    expect(p.equipos[0].fase).toBe('previa');
    expect(p.equipos[0].orillas).toBe(0);
  });

  it('una llana de dos sílabas se puede marcar ya empezada la carrera, antes de que salte de la orilla', () => {
    let p = partida('p34', ['mesa']);
    p = durante(p, PREVIA + 200);
    expect(p.equipos[0].fase).toBe('carrera');
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 });
    expect(p.equipos[0].marca).toBe(0);
    p = durante(p, pasoDe(p, false) + VUELO);
    expect(p.equipos[0].fase).toBe('tilde');
  });

  it('con la marca antes de la tónica, el salto grande se queda corto en la marca', () => {
    let p = partida('p34', ['camión']);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 });
    p = durante(p, PREVIA + pasoDe(p, false) + 5);
    expect(p.equipos[0].fase).toBe('cae');
    expect(p.equipos[0].motivo).toBe('piedra');
    expect(p.equipos[0].dondeCae).toBe(0);
  });

  it('la piedra queda fijada cuando el personaje pisa la de antes (la primera, cuando salta desde la orilla)', () => {
    let p = partida('p34', ['chocolate']);
    expect(puedeMarcar(p.equipos[0], 0)).toBe(true);
    p = durante(p, PREVIA + 10);
    expect(p.equipos[0].fase).toBe('carrera');
    // Aún en la orilla: la primera se puede marcar
    expect(fijada(p.equipos[0], 0)).toBe(false);
    expect(puedeMarcar(p.equipos[0], 0)).toBe(true);
    p = durante(p, pasoDe(p, false) - SALTITO);
    expect(p.equipos[0].salida).toBe(true);
    expect(fijada(p.equipos[0], 0)).toBe(true);
    expect(puedeMarcar(p.equipos[0], 0)).toBe(false);
    expect(puedeMarcar(p.equipos[0], 1)).toBe(true);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 });
    expect(p.equipos[0].marca).toBe(null);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 1 });
    expect(p.equipos[0].marca).toBe(1);
    // Al pisar la primera, la segunda (la marcada) queda fijada: ya no se cambia
    p = durante(p, pasoDe(p, false));
    expect(p.equipos[0].pisadas).toBe(1);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 2 });
    expect(p.equipos[0].marca).toBe(1);
  });

  it('la tilde equivocada o fuera de tiempo es fallo, con su motivo', () => {
    let p = partida('p34', ['examen']);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 1 });
    p = durante(p, PREVIA + 2 * pasoDe(p, false) + VUELO);
    expect(p.equipos[0].fase).toBe('tilde');
    p = haz(p, { tipo: 'tilde', equipo: 0, con: true });
    expect(p.equipos[0].fase).toBe('explica');
    expect(p.equipos[0].motivo).toBe('tilde');

    let q = partida('p34', ['árbol']);
    q = haz(q, { tipo: 'marcar', equipo: 0, piedra: 0 });
    q = durante(q, PREVIA + pasoDe(q, false) + VUELO);
    expect(q.equipos[0].fase).toBe('tilde');
    q = durante(q, PIENSA_TILDE);
    expect(q.equipos[0].motivo).toBe('tiempo');
  });

  it('el Turbo: solo en la vista previa, corre más y vale doble', () => {
    let p = partida('p34', ['sofá']);
    p = haz(p, { tipo: 'turbo', equipo: 0 }, { tipo: 'marcar', equipo: 0, piedra: 1 });
    expect(p.equipos[0].turbo).toBe(true);
    const rapido = pasoDe(p, true);
    expect(rapido).toBeLessThan(pasoDe(p, false));
    p = durante(p, PREVIA + 2 * rapido + VUELO);
    p = haz(p, { tipo: 'tilde', equipo: 0, con: true });
    expect(p.equipos[0].orillas).toBe(2);
    // Ya en la carrera, no se puede pedir
    let q = partida('p34', ['sofá']);
    q = durante(q, PREVIA + 10);
    q = haz(q, { tipo: 'turbo', equipo: 0 });
    expect(q.equipos[0].turbo).toBe(false);
    // Sin Turbo en los ajustes, nada
    let r = partida('p34', ['sofá'], { turbo: false });
    r = haz(r, { tipo: 'turbo', equipo: 0 });
    expect(r.equipos[0].turbo).toBe(false);
  });

  it('en Primaria, el Turbo fallado da 0 (no resta)', () => {
    let p = partida('p34', ['sofá']);
    p = { ...p, equipos: [{ ...p.equipos[0], orillas: 3 }, p.equipos[1]] };
    p = haz(p, { tipo: 'turbo', equipo: 0 });
    p = durante(p, PREVIA + 3 * pasoDe(p, true));
    expect(p.equipos[0].fase).toBe('cae');
    expect(p.equipos[0].orillas).toBe(3);
  });

  it('5.º y 6.º: con tilde en un diptongo, hay que elegir la vocal', () => {
    expect(pideVocal('p56', buscar('canción'))).toBe(true);
    expect(pideVocal('p34', buscar('camión'))).toBe(false);
    expect(pideVocal('p56', buscar('maíz'))).toBe(false);
    let p = partida('p56', ['canción']);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 1 });
    p = durante(p, PREVIA + 2 * pasoDe(p, false) + VUELO);
    p = haz(p, { tipo: 'tilde', equipo: 0, con: true });
    expect(p.equipos[0].fase).toBe('vocal');
    // «ción»: c-i-ó-n; la buena es la ó (posición 2)
    const q = haz(p, { tipo: 'vocal', equipo: 0, indice: 1 });
    expect(q.equipos[0].motivo).toBe('vocal');
    const r = haz(p, { tipo: 'vocal', equipo: 0, indice: 2 });
    expect(r.equipos[0].fase).toBe('bien');
  });
});

describe('«Contar sílabas» (1.º y 2.º)', () => {
  it('las piedras justas: a la orilla', () => {
    let p = partida('p12', ['mariposa']);
    expect(p.equipos[0].fase).toBe('contar');
    for (let k = 0; k < 4; k++) p = haz(p, { tipo: 'saltar', equipo: 0 });
    p = haz(p, { tipo: 'orilla', equipo: 0 });
    expect(p.equipos[0].fase).toBe('vuelo');
    p = durante(p, VUELO);
    expect(p.equipos[0].fase).toBe('bien');
    expect(p.equipos[0].orillas).toBe(1);
  });
  it('pocas o demasiadas: al agua, y las piedras buenas se encienden una a una', () => {
    let p = partida('p12', ['mariposa']);
    p = haz(p, { tipo: 'saltar', equipo: 0 }, { tipo: 'saltar', equipo: 0 }, { tipo: 'orilla', equipo: 0 });
    expect(p.equipos[0].motivo).toBe('pocas');
    let q = partida('p12', ['mariposa']);
    for (let k = 0; k < 9; k++) q = haz(q, { tipo: 'saltar', equipo: 0 });
    expect(q.equipos[0].pisadas).toBe(6);
    q = haz(q, { tipo: 'orilla', equipo: 0 });
    expect(q.equipos[0].motivo).toBe('muchas');
    q = durante(q, CAIDA);
    expect(q.equipos[0].fase).toBe('explica');
    expect(duracionExplica(q, q.equipos[0])).toBeGreaterThanOrEqual(4 * POR_SILABA);
  });
  it('sin Turbo ni marcas', () => {
    let p = partida('p12', ['gato'], { turbo: true });
    expect(p.turboPermitido).toBe(false);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 });
    expect(p.equipos[0].marca).toBe(null);
  });
});

describe('las orillas, la gigante, el tiempo y el desempate', () => {
  /** Acierta la palabra actual de un equipo (marca la tónica y la tilde buena), con el reloj en marcha. */
  function acierta(p: PartidaSalta, i: 0 | 1): PartidaSalta {
    const e = p.equipos[i];
    let q = p;
    if (q.modo === 'contar') {
      for (let k = 0; k < e.item!.silabas.length; k++) q = haz(q, { tipo: 'saltar', equipo: i });
      q = haz(q, { tipo: 'orilla', equipo: i });
      return durante(q, VUELO + BIEN + 20);
    }
    q = haz(q, { tipo: 'marcar', equipo: i, piedra: e.item!.tonica });
    q = durante(q, PREVIA + (e.item!.tonica + 1) * pasoDe(q, false) + VUELO + 5);
    q = haz(q, { tipo: 'tilde', equipo: i, con: e.item!.tilde });
    if (q.equipos[i].fase === 'vocal') q = haz(q, { tipo: 'vocal', equipo: i, indice: analizar(e.item!.palabra).vocalTilde });
    return q;
  }

  it('la palabra que daría la última orilla es gigante', () => {
    const { items, gigantes } = palabrasDePartida('p34', 'palabras');
    let p = nuevaPartidaSalta({ tramo: 'p34', items, gigantes, semilla: 5, objetivo: 2, minutos: 0, turbo: false, solo: true });
    expect(p.equipos[0].gigante).toBe(false);
    p = acierta(p, 0);
    p = durante(p, BIEN + 10);
    expect(p.equipos[0].orillas).toBe(1);
    expect(p.equipos[0].gigante).toBe(true);
    expect(p.equipos[0].item!.gigante).toBe(true);
  });

  it('llegar a las orillas pedidas gana, y al rato se acaba', () => {
    const { items, gigantes } = palabrasDePartida('p12', 'contar');
    let p = nuevaPartidaSalta({ tramo: 'p12', items, gigantes, semilla: 9, objetivo: 2, minutos: 0, turbo: false });
    p = acierta(p, 0);
    for (let k = 0; k < p.equipos[0].item!.silabas.length; k++) p = haz(p, { tipo: 'saltar', equipo: 0 });
    p = durante(haz(p, { tipo: 'orilla', equipo: 0 }), VUELO + 20);
    expect(p.fase).toBe('cierre');
    expect(p.ganador).toEqual([0]);
    p = durante(p, CIERRE);
    expect(p.fase).toBe('fin');
  });

  it('se acaba el tiempo: gana quien tiene más; con empate, gigantes a muerte súbita a la vez', () => {
    const { items, gigantes } = palabrasDePartida('p12', 'contar');
    let p = nuevaPartidaSalta({ tramo: 'p12', items, gigantes, semilla: 2, objetivo: 10, minutos: 1, turbo: false });
    p = hasta(p, 60_000);
    expect(p.fase).toBe('desempate');
    expect(p.equipos[0].item!.gigante && p.equipos[1].item!.gigante).toBe(true);
    expect(p.equipos[0].item!.firma).toBe(p.equipos[1].item!.firma);
    // El rojo acierta; el azul cuenta mal
    p = acierta(p, 0);
    p = haz(p, { tipo: 'orilla', equipo: 1 });
    p = durante(p, CAIDA + 6000);
    expect(p.fase === 'cierre' || p.fase === 'fin').toBe(true);
    expect(p.ganador).toEqual([0]);

    let q = nuevaPartidaSalta({ tramo: 'p12', items, gigantes, semilla: 2, objetivo: 10, minutos: 1, turbo: false });
    q = acierta(q, 1);
    q = hasta(q, 60_000);
    expect(q.fase).toBe('cierre');
    expect(q.ganador).toEqual([1]);
  });

  it('la muerte súbita da el mismo molde a los dos aunque uno haya tenido más gigantes', () => {
    // En 5.º y 6.º las gigantes tienen moldes distintos (sobresdrújulas con diptongo o sin él, esdrújulas con diptongo)
    const { items, gigantes } = palabrasDePartida('p56', 'palabras');
    expect(new Set(gigantes.map(x => x.firma)).size).toBeGreaterThan(1);
    for (let s = 1; s < 25; s++) {
      let p = nuevaPartidaSalta({ tramo: 'p56', items, gigantes, semilla: s, objetivo: 2, minutos: 3, turbo: false });
      // El rojo llega a la última orilla y falla tres gigantes (saltándolas); el azul acierta una normal y nada más
      p = acierta(p, 0);
      p = durante(p, BIEN + 10);
      p = acierta(haz(p, { tipo: 'pasar', equipo: 1 }), 1);
      expect(p.equipos.map(e => e.orillas)).toEqual([1, 1]);
      for (let k = 0; k < 3; k++) {
        expect(p.equipos[0].gigante).toBe(true);
        p = haz(p, { tipo: 'pasar', equipo: 0 });
      }
      expect(p.repartoG.dados[0].length).toBeGreaterThan(p.repartoG.dados[1].length);
      p = hasta(p, 180_000);
      expect(p.fase).toBe('desempate');
      for (let r = 0; r < 3 && p.fase === 'desempate'; r++) {
        const [a, b] = [p.equipos[0].item!, p.equipos[1].item!];
        expect(a.gigante && b.gigante).toBe(true);
        expect(a.firma, `semilla ${s}, ronda ${r + 1}`).toBe(b.firma);
        expect(a.id).not.toBe(b.id);
        p = haz(p, { tipo: 'marcar', equipo: 0, piedra: a.silabas.length - 1 }, { tipo: 'marcar', equipo: 1, piedra: b.silabas.length - 1 });
        p = durante(p, 15_000);
      }
    }
  });

  it('tres desempates sin ganador: empate', () => {
    const { items, gigantes } = palabrasDePartida('p12', 'contar');
    let p = nuevaPartidaSalta({ tramo: 'p12', items, gigantes, semilla: 4, objetivo: 10, minutos: 1, turbo: false });
    p = hasta(p, 60_000);
    for (let r = 0; r < 3; r++) {
      p = haz(p, { tipo: 'orilla', equipo: 0 }, { tipo: 'orilla', equipo: 1 });
      p = durante(p, CAIDA + 6000);
    }
    expect(p.ganador).toEqual([0, 1]);
  });

  it('«Toda la clase»: solo juega el primer equipo', () => {
    const { items, gigantes } = palabrasDePartida('p34', 'palabras');
    let p = nuevaPartidaSalta({ tramo: 'p34', items, gigantes, semilla: 1, objetivo: 10, minutos: 1, turbo: true, solo: true });
    expect(p.equipos[1].item).toBe(null);
    p = haz(p, { tipo: 'turbo', equipo: 1 });
    expect(p.equipos[1].turbo).toBe(false);
    p = hasta(p, 60_000);
    expect(p.ganador).toEqual([0]);
  });
});

describe('lo de alrededor', () => {
  it('el docente puede saltar una palabra, sin puntos', () => {
    let p = partida('p34', ['camión', 'sofá', 'ratón']);
    const antes = p.equipos[0].item!.id;
    p = haz(p, { tipo: 'pasar', equipo: 0 });
    expect(p.equipos[0].item!.id).not.toBe(antes);
    expect(p.equipos[0].orillas).toBe(0);
    expect(p.equipos[0].falladas).toEqual([]);
  });
  it('el repaso: lo fallado de cada equipo, lo último primero y sin repetir', () => {
    let p = partida('p34', ['camión', 'sofá']);
    p = durante(p, PREVIA + 3 * pasoDe(p, false) + CAIDA + EXPLICA);
    p = durante(p, PREVIA + 3 * pasoDe(p, false));
    expect(falladasDe(p, 0).length).toBe(2);
    expect(dadosDePartida(p).length).toBeGreaterThanOrEqual(3);
  });
  it('dónde está el personaje: en la orilla, saltando de piedra en piedra y al agua', () => {
    let p = partida('p34', ['chocolate']);
    expect(figuraDe(p, 0).x).toBe(-1);
    const paso = pasoDe(p, false);
    p = durante(p, PREVIA + paso + 10);
    expect(figuraDe(p, 0).x).toBe(0);
    p = durante(p, paso - 60);
    const f = figuraDe(p, 0);
    expect(f.x).toBeGreaterThan(0);
    expect(f.x).toBeLessThan(1);
    expect(f.alto).toBeGreaterThan(0);
    p = hasta(p, PREVIA + 3 * paso + 700);
    expect(p.equipos[0].fase).toBe('cae');
    expect(figuraDe(p, 0).agua).toBe(true);
  });
  it('los ajustes: los tramos con banco, lo propio de 1.º y 2.º y el Turbo desde 3.º', () => {
    const a = sanearAjustes(DEF_SALTASILABAS, null, 'p12');
    expect(a.tramo).toBe('p12');
    expect(a.foco).toBe('contar');
    expect(a.duracion).toBe(10);
    expect(a.propias.letra).toBe('mayusculas');
    // ESO (2-12-2026): con banco, y «Mezcla» de partida
    const e = sanearAjustes(DEF_SALTASILABAS, null, 'e12');
    expect(e.tramo).toBe('e12');
    expect(e.foco).toBe('mezcla');
    expect(sanearAjustes(DEF_SALTASILABAS, null, 'e34').foco).toBe('mezcla');
  });
  it('la palabra se escribe en las piedras como pide el ajuste', () => {
    expect(sanearPalabra('Mariposa', 'mayusculas')).toBe('MARIPOSA');
    expect(sanearPalabra('MARIPOSA', 'minusculas')).toBe('mariposa');
  });
  it('el reductor es puro: nada de Date.now() ni Math.random()', () => {
    const src = fs.readFileSync(path.join(__dirname, 'saltasilabas.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(src).not.toMatch(/Date\.now|Math\.random|new Date/);
  });
});
