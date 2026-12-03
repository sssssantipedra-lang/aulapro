/**
 * El ESO de «Saltasílabas» (2-12-2026): «Frases» (la plumita en cada palabra que lleva tilde), los adverbios en -mente
 * y las compuestas de la «Mezcla», el molde de los dos equipos y, sobre todo, que **jugar al azar o no marcar nada no
 * gane a pensar**: partidas enteras con el reductor real.
 */
import { describe, expect, it } from 'vitest';
import { azarConSemilla } from './azar';
import {
  EXPLICA_FRASE, PREVIA_FRASE, VUELO, analisisDe, bancoSaltasilabas, erroresDeFrase, erroresOrdenados, esFrase, falladasDe, fijada,
  nuevaPartidaSalta, palabrasDePartida, pasoDe, pideVocal, puedeMarcar, reducirSalta, reglaFrase,
  type AccionSalta, type IndiceEquipo, type ItemSalta, type PartidaSalta,
} from './saltasilabas';
import { reglaCompuesto } from './tildeFrase';

const FOTOGRAMA = 16;
function hasta(p: PartidaSalta, t: number, paso = FOTOGRAMA): PartidaSalta {
  let q = p;
  for (let a = q.ahora + paso; a < t; a += paso) q = reducirSalta(q, { tipo: 'tick', ahora: a });
  return reducirSalta(q, { tipo: 'tick', ahora: t });
}
const durante = (p: PartidaSalta, ms: number) => hasta(p, p.ahora + ms);
const haz = (p: PartidaSalta, ...as: AccionSalta[]) => as.reduce(reducirSalta, p);

const b = bancoSaltasilabas();
const frase = (texto: string): ItemSalta => [...b.e12, ...b.ge12, ...b.e34, ...b.ge34].find(x => x.palabra === texto)!;
const palabra = (p: string): ItemSalta => [...b.c34, ...b.p56, ...b.p34].find(x => x.palabra === p)!;

function partida(tramo: 'e12' | 'e34', items: ItemSalta[], o: Partial<Parameters<typeof nuevaPartidaSalta>[0]> = {}) {
  return nuevaPartidaSalta({ tramo, items, gigantes: items, semilla: 5, objetivo: 10, minutos: 0, turbo: true, ...o });
}

/** Las plumitas buenas de una frase: las palabras que llevan tilde. */
const buenas = (it: ItemSalta) => it.frase!.palabras.flatMap((w, k) => (w.tilde ? [k] : []));

describe('«Frases»: la plumita en cada palabra que lleva tilde', () => {
  const f = frase('Él me dio el té a mí.');

  it('con las plumitas justas, el personaje cruza, salta a la orilla y gana una orilla', () => {
    let p = partida('e12', [f]);
    expect(esFrase(p.equipos[0].item)).toBe(true);
    for (const k of buenas(f)) p = haz(p, { tipo: 'marcar', equipo: 0, piedra: k });
    expect(p.equipos[0].plumas.sort()).toEqual([0, 4, 6]);
    const paso = pasoDe(p, false, true);
    expect(paso).toBe(650);
    p = durante(p, PREVIA_FRASE.e12! + f.silabas.length * paso);
    expect(p.equipos[0].fase).toBe('vuelo');
    const tipos = p.eventos.filter(e => e.equipo === 0).map(e => e.tipo);
    expect(tipos).toContain('oro');
    expect(tipos).not.toContain('resbala');
    expect(tipos).not.toContain('tropieza');
    p = durante(p, VUELO);
    expect(p.equipos[0].fase).toBe('bien');
    expect(p.equipos[0].orillas).toBe(1);
  });

  it('una plumita de más resbala, una que falta hace tropezar, y la frase acaba en el agua con su regla', () => {
    let p = partida('e12', [f]);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 }, { tipo: 'marcar', equipo: 0, piedra: 3 }); // «el» no; falta «té» y «mí»
    p = durante(p, PREVIA_FRASE.e12! + f.silabas.length * 650);
    const tipos = p.eventos.filter(e => e.equipo === 0).map(e => e.tipo);
    expect(tipos).toContain('resbala');
    expect(tipos).toContain('tropieza');
    expect(p.equipos[0].fase).toBe('cae');
    expect(p.equipos[0].motivo).toBe('frase');
    expect(p.equipos[0].orillas).toBe(0);
    expect(erroresDeFrase(f, p.equipos[0].plumas)).toEqual([3, 4, 6]);
    // Se explica primero la tilde que faltaba («té»), no la plumita de más en «el»
    expect(erroresOrdenados(f, p.equipos[0].plumas)).toEqual([4, 6, 3]);
    expect(p.equipos[0].errores[f.id]).toBe(4);
    expect(reglaFrase(f, 4)!.texto).toBe('«té» es la bebida: lleva tilde.');
    expect(reglaFrase(f, 3)!.texto).toBe('«el» es artículo (el libro): sin tilde.');
    expect(falladasDe(p, 0).map(x => x.id)).toEqual([f.id]);
    p = durante(p, 1100);
    expect(p.equipos[0].fase).toBe('explica');
    p = durante(p, EXPLICA_FRASE);
    expect(p.equipos[0].fase).toBe('previa');
  });

  it('la plumita se pone y se quita hasta que el personaje pisa la palabra de antes', () => {
    let p = partida('e12', [f]);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 2 }, { tipo: 'marcar', equipo: 0, piedra: 2 });
    expect(p.equipos[0].plumas).toEqual([]);
    p = durante(p, PREVIA_FRASE.e12! + 2 * 650 + 10); // ha pisado las palabras 0 y 1
    const e = p.equipos[0];
    expect(fijada(e, 1)).toBe(true);
    expect(puedeMarcar(e, 1)).toBe(false);
    expect(puedeMarcar(e, 2)).toBe(false);
    expect(puedeMarcar(e, 3)).toBe(true);
    expect(haz(p, { tipo: 'marcar', equipo: 0, piedra: 1 })).toBe(p);
  });

  it('en ESO, el Turbo fallado resta una orilla (nunca por debajo de 0); el bueno suma dos', () => {
    let p = partida('e12', [f]);
    p = haz(p, { tipo: 'turbo', equipo: 0 });
    for (const k of buenas(f)) p = haz(p, { tipo: 'marcar', equipo: 0, piedra: k });
    p = durante(p, PREVIA_FRASE.e12! + f.silabas.length * pasoDe(p, true, true) + VUELO + 50);
    expect(p.equipos[0].orillas).toBe(2);
    p = durante(p, 3000);
    p = haz(p, { tipo: 'turbo', equipo: 0 });
    p = durante(p, PREVIA_FRASE.e12! + 10 * 430 + 50);
    expect(p.equipos[0].orillas).toBe(1);
  });

  it('una frase sin ninguna tilde se acierta sin plumitas, y su regla explica la trampa', () => {
    const t = frase('Mi hermano vio a su amigo.');
    let p = partida('e12', [t]);
    p = durante(p, PREVIA_FRASE.e12! + t.silabas.length * 650 + VUELO + 20);
    expect(p.equipos[0].orillas).toBe(1);
    expect(reglaFrase(t)!.texto).toBe('«mi» es posesivo (mi casa): sin tilde.');
  });

  it('las reglas de la frase: diacríticas, preguntas, indirectas, por qué, aún, -mente y mayúsculas', () => {
    const r = (texto: string, k: number) => reglaFrase(frase(texto), k)!.texto;
    expect(r('Él me dio el té a mí.', 0)).toBe('«él» es pronombre personal: lleva tilde. También en mayúscula.');
    expect(r('¿Tú sabes qué hora es?', 2)).toBe('«qué» pregunta: lleva tilde.');
    expect(r('No sé qué quieres decir.', 2)).toBe('«qué» pregunta o exclama, aunque no haya signos: lleva tilde.');
    expect(r('¡Qué bien lo has hecho!', 0)).toBe('«qué» exclama: lleva tilde.');
    expect(r('No entiendo por qué se enfadó.', 3)).toBe('«por qué» pregunta la causa: «qué» lleva tilde.');
    expect(r('Lo hizo como pudo, porque quería.', 4)).toBe('«porque» explica la causa: junto y sin tilde.');
    expect(r('Aun así, aún no ha llegado.', 0)).toBe('«aun» significa «incluso»: sin tilde.');
    expect(r('Aun así, aún no ha llegado.', 2)).toBe('«aún» significa «todavía»: lleva tilde.');
    expect(r('Esto es para ti y para mí.', 3)).toBe('«ti» nunca lleva tilde: no hay otro «ti» del que distinguirlo.');
    expect(r('Lo hizo fácilmente y sin ayuda.', 2)).toBe('FÁ-cil-mente: «fácil» lleva tilde (llana); el adverbio la conserva.');
    expect(r('Él me dio el té a mí.', 2)).toBe('DIO: monosílabo, aunque tenga dos vocales: sin tilde, salvo la diacrítica (tú, él…).');
    expect(r('Él me dio el té a mí.', 1)).toBe('ME: monosílabo, sin tilde salvo la diacrítica (tú, él…).');
    expect(r('Jugamos al baloncesto los sábados.', 2)).toBe(reglaCompuesto('baloncesto', 'balón').texto);
    expect(r('Jugamos al baloncesto los sábados.', 2)).toContain('«balón» pierde la suya');
  });

  it('una plumita de más en un monosílabo no tapa la diacrítica olvidada: se explica la que faltaba', () => {
    const f = frase('No sé qué quieres decir.');
    // Plumita en «No» y «qué», ninguna en «sé»
    const ord = erroresOrdenados(f, [0, 2]);
    expect(ord).toEqual([1, 0]);
    expect(reglaFrase(f, ord[0])!.texto).toBe('«sé» es del verbo saber (o ser: sé amable): lleva tilde.');
    // Con una tilde general olvidada y una diacrítica de más, va antes la que faltaba
    const g = frase('Jugamos al baloncesto los sábados.');
    expect(erroresOrdenados(g, [0])).toEqual([4, 0]);
  });
});

describe('-mente y compuestas («Mezcla» de 3.º y 4.º de ESO)', () => {
  it('un adverbio en -mente: las piedras son las del adjetivo, y la tilde y la vocal salen de él', () => {
    const m = palabra('rápidamente');
    expect(m.silabas).toEqual(['rá', 'pi', 'da']);
    expect(analisisDe(m).tonica).toBe(0);
    let p = partida('e34', [m]);
    p = haz(p, { tipo: 'marcar', equipo: 0, piedra: 0 });
    p = durante(p, 1500 + pasoDe(p, false) + VUELO + 20);
    expect(p.equipos[0].fase).toBe('tilde');
    p = haz(p, { tipo: 'tilde', equipo: 0, con: true });
    expect(p.equipos[0].orillas).toBe(1);
  });
  it('en ESO se pide la vocal de la tilde cuando la sílaba fuerte tiene dos', () => {
    expect(pideVocal('e34', palabra('veintiséis'))).toBe(true);
    expect(pideVocal('e34', palabra('baloncesto'))).toBe(false);
    expect(pideVocal('e12', palabra('canción'))).toBe(true);
  });
});

describe('los dos equipos, en ESO: la misma forma y nunca lo mismo', () => {
  for (const [tramo, foco] of [['e12', 'mezcla'], ['e12', 'frases'], ['e12', 'palabras'], ['e34', 'mezcla'], ['e34', 'frases']] as const) {
    it(`${tramo}, ${foco}`, () => {
      const { items, gigantes } = palabrasDePartida(tramo, foco);
      expect(items.length).toBeGreaterThan(60);
      for (let s = 1; s < 30; s++) {
        let p = nuevaPartidaSalta({ tramo, items, gigantes, semilla: s, objetivo: 10, minutos: 5, turbo: true });
        for (let k = 0; k < 8; k++) {
          const [x, y] = [p.equipos[0].item!, p.equipos[1].item!];
          expect(x.firma).toBe(y.firma);
          expect(x.id).not.toBe(y.id);
          expect(esFrase(x)).toBe(esFrase(y));
          p = haz(p, { tipo: 'pasar', equipo: 0 }, { tipo: 'pasar', equipo: 1 });
        }
      }
    });
  }
  it('en la «Mezcla» de 1.º y 2.º salen palabras y frases', () => {
    const { items } = palabrasDePartida('e12', 'mezcla');
    expect(items.some(esFrase)).toBe(true);
    expect(items.some(x => !esFrase(x))).toBe(true);
    expect(palabrasDePartida('e34', 'mezcla').items.some(x => !!x.base)).toBe(true);
    expect(palabrasDePartida('e34', 'frases').items.every(esFrase)).toBe(true);
  });
});

/* ── Jugar al azar o no marcar nada nunca gana a pensar ── */

type Estrategia = 'piensa' | 'azar' | 'nada' | 'todo';

/** Lo que hace un equipo en cada momento, con una estrategia (piensa: acierta el 85 % de las veces). */
function actuar(p: PartidaSalta, i: IndiceEquipo, est: Estrategia, az: () => number, hecho: Set<string>): PartidaSalta {
  const e = p.equipos[i];
  const it = e.item;
  if (!it) return p;
  const clave = `${i}|${e.dados.length}|${e.fase}`;
  if (hecho.has(clave)) return p;
  if (e.fase === 'previa') {
    hecho.add(clave);
    if (az() < 0.4) p = reducirSalta(p, { tipo: 'turbo', equipo: i });
    if (it.frase) {
      const n = it.silabas.length;
      let quiero: number[];
      if (est === 'piensa') {
        quiero = buenas(it);
        if (az() < 0.15) { const k = Math.floor(az() * n); quiero = quiero.includes(k) ? quiero.filter(x => x !== k) : [...quiero, k]; }
      } else if (est === 'azar') quiero = Array.from({ length: n }, (_, k) => k).filter(() => az() < 0.3);
      else if (est === 'todo') quiero = Array.from({ length: n }, (_, k) => k);
      else quiero = [];
      for (const k of quiero) p = reducirSalta(p, { tipo: 'marcar', equipo: i, piedra: k });
      return p;
    }
    const n = it.silabas.length;
    const piedra = est === 'piensa' ? (az() < 0.85 ? it.tonica : Math.floor(az() * n)) : est === 'azar' ? Math.floor(az() * n) : est === 'todo' ? n - 2 : -1;
    return piedra >= 0 ? reducirSalta(p, { tipo: 'marcar', equipo: i, piedra: Math.max(0, piedra) }) : p;
  }
  if (e.fase === 'tilde') {
    hecho.add(clave);
    const con = est === 'piensa' ? (az() < 0.9 ? it.tilde : !it.tilde) : az() < 0.5;
    return reducirSalta(p, { tipo: 'tilde', equipo: i, con });
  }
  if (e.fase === 'vocal') {
    hecho.add(clave);
    const buena = analisisDe(it).vocalTilde;
    return reducirSalta(p, { tipo: 'vocal', equipo: i, indice: est === 'piensa' ? buena : buena + 1 });
  }
  return p;
}

function jugar(tramo: 'e12' | 'e34', foco: string, a: Estrategia, bE: Estrategia, semilla: number): [number, number] {
  const { items, gigantes } = palabrasDePartida(tramo, foco);
  let p = nuevaPartidaSalta({ tramo, items, gigantes, semilla, objetivo: 14, minutos: 5, turbo: true });
  const az = azarConSemilla(semilla * 7 + 1);
  const hecho = new Set<string>();
  for (let t = 50; t < 6 * 60_000 && p.fase !== 'fin'; t += 50) {
    p = actuar(p, 0, a, az.azar, hecho);
    p = actuar(p, 1, bE, az.azar, hecho);
    p = reducirSalta(p, { tipo: 'tick', ahora: t });
  }
  return [p.equipos[0].orillas, p.equipos[1].orillas];
}

describe('jugar al azar, no marcar nada o marcarlo todo nunca gana a pensar', () => {
  for (const [tramo, foco] of [['e12', 'frases'], ['e12', 'mezcla'], ['e34', 'frases'], ['e34', 'mezcla']] as const) {
    it(`${tramo}, ${foco}`, () => {
      for (const otra of ['azar', 'nada', 'todo'] as const) {
        let gana = 0;
        for (let s = 1; s <= 6; s++) {
          const [x, y] = jugar(tramo, foco, 'piensa', otra, s);
          if (x > y) gana++;
        }
        expect(gana, `piensa contra ${otra}`).toBe(6);
      }
    });
  }
});
