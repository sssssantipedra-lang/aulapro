import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DESPEGA, HUYE, LIMITE_FIN, MAREO, MAREOS, PLANEA, RIZO, TOPE_INTENTOS, mareoDe, completa, disposicion, encaja, estrellasDe, fraseBuena, fraseEscrita,
  frasesHechas, gotasDe, masCostaron, nuevaPartidaAvion, porQueFallo, posicionGlobo, reducirAvion, siguientes, textoPancarta,
  dificilesDePartida, saltadasDePartida, type AccionAvion, type IndiceEquipo, type PartidaAvion,
} from './avion';
import { MEZCLA } from './ajustes';
import { FRASES_AVION } from './bancos/ingles/avion-banco';
import type { FraseAvion } from './bancos/ingles/avion-tipos';
import { normal } from './bancos/ingles/avion-tipos';
import type { Tramo } from './tramos';

const CIELO = { w: 900, h: 560 };

function partida(o: Partial<Parameters<typeof nuevaPartidaAvion>[0]> = {}): PartidaAvion {
  let p = nuevaPartidaAvion({ tramo: 'p34', foco: MEZCLA, frases: FRASES_AVION, semilla: 7, recorrido: 4, minutos: 0, viento: 'normal', ...o });
  p = reducirAvion(p, { tipo: 'cielo', equipo: 0, ...CIELO });
  p = reducirAvion(p, { tipo: 'cielo', equipo: 1, ...CIELO });
  return p;
}

const tick = (p: PartidaAvion, ms: number, paso = 16): PartidaAvion => {
  let q = p;
  const fin = p.ahora + ms;
  while (q.ahora < fin && q.estado !== 'fin') q = reducirAvion(q, { tipo: 'tick', ahora: Math.min(fin, q.ahora + paso) });
  return q;
};

const vuela = (p: PartidaAvion) => tick(p, DESPEGA + 20);
const hacer = (p: PartidaAvion, a: AccionAvion) => reducirAvion(p, a);

/** El globo libre con esa palabra (el primero). */
const globo = (p: PartidaAvion, i: IndiceEquipo, w: string) => p.equipos[i].globos.find(g => g.estado === 'libre' && normal(g.palabra) === normal(w));

/** Persigue el globo y espera a cogerlo. */
function coger(p: PartidaAvion, i: IndiceEquipo, id: string): PartidaAvion {
  let q = hacer(p, { tipo: 'perseguir', equipo: i, globo: id });
  for (let n = 0; n < 400 && q.equipos[i].globos.find(g => g.id === id)?.estado === 'libre'; n++) q = tick(q, 16);
  return q;
}

/** Juega la frase actual de un equipo sin fallos (y espera al rizo). */
function fraseBien(p: PartidaAvion, i: IndiceEquipo): PartidaAvion {
  let q = p;
  for (let n = 0; n < 12; n++) {
    const e = q.equipos[i];
    if (e.fase !== 'vuela') break;
    const sig = siguientes(e.frase, e.pancarta.map(x => x.palabra));
    const g = e.globos.find(x => x.estado === 'libre' && (sig.includes(normal(x.palabra)) || (x.tipo === 'punto' && completa(e.frase, e.pancarta.map(y => y.palabra)))) && x.tipo !== 'dorada');
    if (!g) break;
    q = coger(q, i, g.id);
  }
  return q;
}

describe('las ordenaciones', () => {
  const f = FRASES_AVION.find(x => x.id === 'p56-beach')!;
  it('acepta todas las ordenaciones y nada más', () => {
    expect(encaja(f, [], 'we')).toBeTruthy();
    expect(encaja(f, [], 'yesterday')).toBeTruthy();
    expect(encaja(f, [], 'went')).toBeNull();
    expect(encaja(f, ['we'], 'goed')).toBeNull();
    expect(encaja(f, ['yesterday', 'we'], 'went')?.funcion).toBe('v');
    expect(completa(f, ['we', 'went', 'to', 'the', 'beach', 'yesterday'])).toBe(true);
    expect(completa(f, ['yesterday', 'we', 'went', 'to', 'the', 'beach'])).toBe(true);
    expect(completa(f, ['we', 'went', 'to', 'the', 'beach'])).toBe(false);
    expect(siguientes(f, ['we', 'went'])).toEqual(['to']);
  });
  it('la dorada encaja en sus sitios, y la frase vale con ella y sin ella', () => {
    const g = FRASES_AVION.find(x => x.id === 'p56-milk')!;
    expect(encaja(g, ['she'], 'really')).toBeTruthy();
    expect(encaja(g, ['she', "doesn't"], 'really')).toBeTruthy();
    expect(encaja(g, ['she', "doesn't", 'like'], 'really')).toBeNull();
    expect(completa(g, ['she', "doesn't", 'like', 'milk'])).toBe(true);
    expect(completa(g, ['she', 'really', "doesn't", 'like', 'milk'])).toBe(true);
  });
  it('la app pone las comas: en la pancarta y en la frase escrita, según el orden elegido', () => {
    const f = FRASES_AVION.find(x => x.id === 'e34-rains')!;
    expect(fraseBuena(f)).toBe('If it rains, we will stay at home.');
    // Por el otro orden, sin coma
    let pancarta: string[] = [];
    const colgadas = [];
    for (const w of ['we', 'will', 'stay', 'at', 'home', 'if', 'it', 'rains']) { const fi = encaja(f, pancarta, w)!; expect(fi, w).toBeTruthy(); colgadas.push(fi); pancarta = [...pancarta, w]; }
    expect(textoPancarta(colgadas)).toBe('We will stay at home if it rains');
    pancarta = [];
    const otras = [];
    for (const w of ['if', 'it', 'rains', 'we']) { const fi = encaja(f, pancarta, w)!; otras.push(fi); pancarta = [...pancarta, w]; }
    expect(textoPancarta(otras)).toBe('If it rains, we');
    // «would» es la trampa: no encaja en ningún sitio
    expect(encaja(f, ['if', 'it', 'rains'], 'would')).toBeNull();
  });

  it('en la partida, la palabra colgada conserva su coma (la oración con if delante)', () => {
    let p = vuela(partida({ tramo: 'e34', foco: 'e34-condicional', semilla: 3 }));
    // Empieza por «if» y sigue la frase buena
    p = coger(p, 0, globo(p, 0, 'if')!.id);
    for (let n = 0; n < 10 && !p.equipos[0].pancarta.some(f => f.coma); n++) {
      const e = p.equipos[0];
      const sig = siguientes(e.frase, e.pancarta.map(x => x.palabra));
      p = coger(p, 0, e.globos.find(g => g.estado === 'libre' && sig.includes(normal(g.palabra)))!.id);
    }
    const e = p.equipos[0];
    expect(e.pancarta.some(f => f.coma)).toBe(true);
    expect(textoPancarta(e.pancarta)).toMatch(/^If [a-z' ]+,$/i);
  });

  it('la frase se escribe con mayúscula y su marca', () => {
    expect(fraseEscrita(['can', 'you', 'swim'], '?')).toBe('Can you swim?');
    expect(fraseBuena(FRASES_AVION.find(x => x.id === 'p34-you-swim')!)).toBe('Can you swim?');
    expect(fraseEscrita(['three', 'apples'], '')).toBe('Three apples');
  });
  it('el porqué: la regla de la trampa, la del patrón o «va más adelante»', () => {
    const h = FRASES_AVION.find(x => x.id === 'p56-walks-school')!;
    expect(porQueFallo(h, ['he'], { palabra: 'walk', tipo: 'trampa', trampa: h.trampas[0] }).regla).toBe('3sg');
    expect(porQueFallo(h, ['he'], { palabra: 'walks', tipo: 'buena' }).regla).toBe('freq-antes');
    expect(porQueFallo(h, [], { palabra: 'school', tipo: 'buena' }).regla).toBe('mas-adelante');
    // Con las palabras del patrón ya colgadas, el fallo es otro: «va más adelante»
    const q = FRASES_AVION.find(x => x.id === 'p34-is-ball-bed')!;
    expect(porQueFallo(q, [], { palabra: 'the', tipo: 'buena' }).regla).toBe('pregunta-be');
    expect(porQueFallo(q, ['is', 'the', 'ball'], { palabra: 'the', tipo: 'buena' }).regla).toBe('mas-adelante');
  });
});

describe('los globos en el cielo', () => {
  it('ninguno se pisa con otro de su carril y todos caben de alto', () => {
    for (const f of FRASES_AVION) {
      for (const cielo of [{ w: 390, h: 230 }, { w: 900, h: 560 }, { w: 1900, h: 820 }]) {
        const palabras = [...f.frase.split('|').flatMap(t => t.replace(/^\s*[a-z]:/, '').trim().split(/\s+/)), ...f.trampas.map(t => t.palabra), '.'];
        const gs = palabras.map((palabra, k) => ({ id: `g${k}`, palabra }));
        for (const viento of [0, 0.35, 1]) {
          const d = disposicion(gs, f.tramos[0], cielo, viento);
          expect(d.carriles).toBeLessThanOrEqual(5);
          const pos = gs.map(g => ({ g, s: d.sitios[g.id], c: posicionGlobo(d.sitios[g.id], cielo, 1234, d.amplitud, viento === 0) }));
          for (const a of pos) {
            expect(a.c.y - a.s.bh / 2).toBeGreaterThanOrEqual(-1);
            expect(a.c.y + a.s.bh / 2).toBeLessThanOrEqual(cielo.h * 0.87);
            // Siempre enteros a la vista (con viento, en cualquier momento)
            for (const t of [0, 1234, 3333, 7777]) {
              const c = posicionGlobo(a.s, cielo, t, d.amplitud, viento === 0);
              expect(c.x - a.s.bw / 2, `${f.id} ${a.g.palabra} en ${cielo.w}`).toBeGreaterThanOrEqual(-1);
              expect(c.x + a.s.bw / 2, `${f.id} ${a.g.palabra} en ${cielo.w}`).toBeLessThanOrEqual(cielo.w + 1);
            }
            for (const b of pos) {
              if (a === b || a.s.carril !== b.s.carril) continue;
              expect(Math.abs(a.c.x - b.c.x) + 0.5, `${f.id} ${a.g.palabra}/${b.g.palabra} en ${cielo.w}`).toBeGreaterThanOrEqual((a.s.bw + b.s.bw) / 2);
            }
          }
        }
      }
    }
  }, 30_000);
  it('en 1.º y 2.º, los globos miden 88 px o más; en el resto, 64 o más (salvo en un cielo muy pequeño)', () => {
    const d = disposicion([{ id: 'a', palabra: 'apples' }, { id: 'b', palabra: 'three' }], 'p12', { w: 900, h: 560 }, 0.5);
    expect(d.sitios.a.bh).toBeGreaterThanOrEqual(88);
    const e = disposicion([{ id: 'a', palabra: 'is' }], 'p34', { w: 900, h: 560 }, 0.5);
    expect(e.sitios.a.bh).toBeGreaterThanOrEqual(64);
  });
});

describe('la partida', () => {
  it('empieza con la frase n.º 0 de cada equipo, con la misma firma y distinta', () => {
    for (let s = 1; s < 40; s++) {
      for (const tramo of ['p12', 'p34', 'p56', 'e12', 'e34'] as Tramo[]) {
        const p = partida({ semilla: s, tramo });
        expect(p.equipos[0].frase.firma).toBe(p.equipos[1].frase.firma);
        expect(p.equipos[0].frase.id).not.toBe(p.equipos[1].frase.id);
        expect(p.equipos[0].gotas).toBe(gotasDe(tramo));
        expect(p.equipos[0].fase).toBe('despega');
      }
    }
  });

  it('una frase bien hecha: pop en cada globo, el punto, el rizo, 3 estrellas y la siguiente', () => {
    let p = vuela(partida({ semilla: 3 }));
    const k0 = p.equipos[0].frase.id;
    p = fraseBien(p, 0);
    expect(p.equipos[0].fase).toBe('rizo');
    expect(p.equipos[0].estrellas).toBe(3);
    expect(p.equipos[0].resultados[0]).toMatchObject({ id: k0, estrellas: 3, fallos: 0 });
    p = tick(p, RIZO + 50);
    expect(p.equipos[0].k).toBe(1);
    expect(p.equipos[0].fase).toBe('despega');
    expect(p.equipos[0].pancarta).toEqual([]);
    // El otro equipo no se ha movido
    expect(p.equipos[1].k).toBe(0);
  });

  it('el globo del punto solo sale con la frase entera y las trampas se van entonces', () => {
    let p = vuela(partida({ semilla: 5 }));
    const punto = p.equipos[0].globos.find(g => g.tipo === 'punto')!;
    expect(punto.estado).toBe('fuera');
    const e = p.equipos[0];
    const palabras = e.frase.frase.split('|').flatMap(t => t.replace(/^\s*[a-z]:/, '').trim().split(/\s+/));
    for (const w of palabras.slice(0, -1)) p = coger(p, 0, globo(p, 0, w)!.id);
    expect(p.equipos[0].globos.find(g => g.tipo === 'punto')!.estado).toBe('fuera');
    p = coger(p, 0, globo(p, 0, palabras[palabras.length - 1])!.id);
    expect(p.equipos[0].globos.find(g => g.tipo === 'punto')!.estado).toBe('libre');
    expect(p.equipos[0].globos.filter(g => g.tipo === 'trampa').every(g => g.estado === 'fuera')).toBe(true);
    expect(p.equipos[0].evento?.tipo).toBe('completa');
  });

  it('una trampa revienta: gota menos, mareo, tachada y su regla', () => {
    let p = vuela(partida({ semilla: 9 }));
    const t = p.equipos[0].globos.find(g => g.tipo === 'trampa')!;
    p = coger(p, 0, t.id);
    const e = p.equipos[0];
    expect(e.gotas).toBe(gotasDe('p34') - 1);
    expect(e.fallos).toBe(1);
    expect(e.globos.find(g => g.id === t.id)!.estado).toBe('tachado');
    expect(e.porque).toMatchObject({ tipo: 'fallo', regla: t.trampa!.regla });
    expect(e.avion.mareo).toBeGreaterThan(p.ahora);
    // Mareado no se pilota
    const antes = hacer(p, { tipo: 'perseguir', equipo: 0, globo: e.globos.find(g => g.estado === 'libre')!.id });
    expect(antes).toBe(p);
    expect(e.evento?.tipo).toBe('revienta');
  });

  it('una palabra buena fuera de sitio se va y vuelve; la trampa no', () => {
    let p = vuela(partida({ semilla: 11 }));
    const e = p.equipos[0];
    const sig = siguientes(e.frase, []);
    const mala = e.globos.find(g => g.tipo === 'buena' && !sig.includes(normal(g.palabra)))!;
    p = coger(p, 0, mala.id);
    expect(p.equipos[0].globos.find(g => g.id === mala.id)!.estado).toBe('huye');
    p = tick(p, HUYE + 40);
    expect(p.equipos[0].globos.find(g => g.id === mala.id)!.estado).toBe('libre');
  });

  it('desde el segundo fallo, brilla el globo que va después', () => {
    let p = vuela(partida({ semilla: 13 }));
    const e = p.equipos[0];
    const sig = siguientes(e.frase, []);
    const malas = e.globos.filter(g => g.tipo !== 'punto' && !sig.includes(normal(g.palabra)));
    p = coger(p, 0, malas[0].id);
    expect(p.equipos[0].ayuda).toBeNull();
    p = tick(p, MAREO + 20);
    p = coger(p, 0, malas[1].id);
    const ayuda = p.equipos[0].ayuda!;
    expect(ayuda.ids.length).toBeGreaterThan(0);
    for (const id of ayuda.ids) expect(sig).toContain(normal(p.equipos[0].globos.find(g => g.id === id)!.palabra));
  });

  it('sin combustible: planea, la frase da 0 y se pasa a la siguiente', () => {
    let p = vuela(partida({ semilla: 15, tramo: 'p56', foco: 'p56-pasado' }));
    for (let n = 0; n < gotasDe('p56'); n++) {
      const e = p.equipos[0];
      const sig = siguientes(e.frase, e.pancarta.map(x => x.palabra));
      const mala = e.globos.find(g => g.estado === 'libre' && g.tipo !== 'punto' && !sig.includes(normal(g.palabra)))!;
      p = coger(p, 0, mala.id);
      p = tick(p, mareoDe(n + 1) + 20);
    }
    expect(p.equipos[0].fase).toBe('planea');
    expect(p.equipos[0].resultados[0]).toMatchObject({ estrellas: 0, sinGasolina: true });
    p = tick(p, PLANEA);
    expect(p.equipos[0].k).toBe(1);
  });

  it('las estrellas: 3, 2, 1; +1 la dorada; el doble en el vuelo final', () => {
    expect(estrellasDe(0, false, false)).toBe(3);
    expect(estrellasDe(1, false, false)).toBe(2);
    expect(estrellasDe(4, false, false)).toBe(1);
    expect(estrellasDe(0, true, false)).toBe(4);
    expect(estrellasDe(1, false, true)).toBe(4);
    expect(estrellasDe(0, false, true, true)).toBe(0);
  });

  it('la última frase del recorrido vale doble y, al acabar uno, al otro le quedan 30 s', () => {
    let p = vuela(partida({ semilla: 21, recorrido: 2 }));
    expect(p.equipos[0].doble).toBe(false);
    p = tick(fraseBien(p, 0), RIZO + 50);
    p = tick(p, DESPEGA + 20);
    expect(p.equipos[0].doble).toBe(true);
    p = tick(fraseBien(p, 0), RIZO + 50);
    expect(p.equipos[0].fase).toBe('listo');
    expect(p.equipos[0].estrellas).toBe(3 + 6);
    expect(p.limite).toBe(p.equipos[0].evento!.t + LIMITE_FIN);
    expect(p.estado).toBe('jugando');
    // El azul acaba la frase que tenía en curso y puede seguir con otras mientras dure el plazo
    p = fraseBien(p, 1);
    p = tick(p, RIZO + 50);
    expect(p.estado).toBe('jugando');
    expect(p.equipos[1].resultados).toHaveLength(1);
    p = tick(p, LIMITE_FIN, 50);
    expect(p.estado).toBe('fin');
    // Lo que tenía a medias al acabarse el plazo no cuenta
    expect(p.equipos[1].resultados).toHaveLength(1);
    expect(p.ganador).toEqual([0]);
  });

  it('el recorrido se acaba con las frases hechas: sin combustible o saltada no acerca el final', () => {
    let p = vuela(partida({ semilla: 21, recorrido: 1 }));
    p = hacer(p, { tipo: 'saltar', equipo: 0, ahora: p.ahora });
    p = tick(p, 2100);
    expect(p.equipos[0].fase).not.toBe('listo');
    expect(p.limite).toBeNull();
    p = tick(p, DESPEGA + 20);
    // La siguiente, hecha, es la última y vale doble
    expect(p.equipos[0].doble).toBe(true);
    p = tick(fraseBien(p, 0), RIZO + 50);
    expect(p.equipos[0].fase).toBe('listo');
    expect(p.limite).not.toBeNull();
  });

  it('con el tope de intentos, deja de volar sin poner plazo al otro', () => {
    let p = vuela(partida({ semilla: 21, recorrido: 1 }));
    for (let n = 0; n < TOPE_INTENTOS; n++) {
      p = hacer(p, { tipo: 'saltar', equipo: 0, ahora: p.ahora });
      p = tick(p, 2100 + DESPEGA + 20);
    }
    expect(p.equipos[0].fase).toBe('listo');
    expect(p.limite).toBeNull();
    expect(p.estado).toBe('jugando');
  });

  it('el mareo crece con los fallos seguidos (1,2 s, 2 s y 2,5 s) y vuelve a 1,2 s tras un acierto', () => {
    expect(MAREOS).toEqual([1200, 2000, 2500]);
    expect([1, 2, 3, 4].map(mareoDe)).toEqual([1200, 2000, 2500, 2500]);
    let p = vuela(partida({ semilla: 13, tramo: 'p56', foco: 'p56-comparar' }));
    const malas = () => {
      const e = p.equipos[0];
      const sig = siguientes(e.frase, e.pancarta.map(x => x.palabra));
      return e.globos.find(g => g.estado === 'libre' && g.tipo !== 'punto' && !sig.includes(normal(g.palabra)))!;
    };
    p = coger(p, 0, malas().id);
    expect(p.equipos[0].avion.mareo - p.ahora).toBeGreaterThan(MAREO - 40);
    expect(p.equipos[0].avion.mareo - p.ahora).toBeLessThanOrEqual(MAREO);
    p = tick(p, MAREO + 20);
    p = coger(p, 0, malas().id);
    expect(p.equipos[0].seguidos).toBe(2);
    expect(p.equipos[0].avion.mareo - p.ahora).toBeGreaterThan(2000 - 40);
    p = tick(p, 2020);
    // Un acierto: vuelve a empezar
    const e = p.equipos[0];
    const sig = siguientes(e.frase, []);
    p = coger(p, 0, e.globos.find(g => g.estado === 'libre' && sig.includes(normal(g.palabra)))!.id);
    expect(p.equipos[0].seguidos).toBe(0);
  });

  it('tocar globos al azar no gana a un equipo que piensa cada frase 15 s (y no acaba la partida antes)', () => {
    // Revisión del 1-12-2026: con el final por frases intentadas y un mareo fijo, el azar ganaba la mitad de las
    // partidas de «Números» de 1.º y 2.º
    const jugar = (semilla: number, tramo: Tramo, foco: string) => {
      let q = partida({ semilla, tramo, foco, recorrido: 6, viento: 'suave' });
      let rnd = semilla * 9301 + 49297;
      const azar = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      let inicio = 0, kAnt = -1;
      while (q.estado !== 'fin' && q.ahora < 600000) {
        const a = q.equipos[0];
        if (a.fase === 'vuela' && !a.avion.ruta && a.avion.mareo <= q.ahora) {
          const libres = a.globos.filter(g => g.estado === 'libre');
          if (libres.length) q = hacer(q, { tipo: 'perseguir', equipo: 0, globo: libres[Math.floor(azar() * libres.length)].id });
        }
        const b = q.equipos[1];
        if (b.k !== kAnt) { kAnt = b.k; inicio = q.ahora; }
        if (b.fase === 'vuela' && !b.avion.ruta && q.ahora - inicio >= 15000) {
          const pal = b.pancarta.map(x => x.palabra);
          const sig = siguientes(b.frase, pal);
          const g = b.globos.find(x => x.estado === 'libre' && x.tipo !== 'dorada' && (sig.includes(normal(x.palabra)) || (x.tipo === 'punto' && completa(b.frase, pal))));
          if (g) q = hacer(q, { tipo: 'perseguir', equipo: 1, globo: g.id });
        }
        q = hacer(q, { tipo: 'tick', ahora: q.ahora + 25 });
      }
      return q;
    };
    for (const [tramo, foco, maximo] of [['p12', 'p12-numeros', 3], ['p12', MEZCLA, 3], ['p34', MEZCLA, 0], ['p56', MEZCLA, 0], ['e12', MEZCLA, 0], ['e34', MEZCLA, 0], ['e34', 'e34-phrasal', 0]] as const) {
      let gana = 0;
      for (let s = 1; s <= 30; s++) {
        const q = jugar(s, tramo, foco);
        expect(q.estado).toBe('fin');
        if (q.ganador?.length === 1 && q.ganador[0] === 0) gana++;
      }
      expect(gana, `${tramo} ${foco}`).toBeLessThanOrEqual(maximo);
    }
  });

  it('el plazo de 30 s se acaba aunque el otro no haya terminado su frase', () => {
    let p = vuela(partida({ semilla: 21, recorrido: 1 }));
    p = tick(fraseBien(p, 0), RIZO + 50);
    expect(p.equipos[0].fase).toBe('listo');
    expect(p.estado).toBe('jugando');
    p = tick(p, LIMITE_FIN, 50);
    expect(p.estado).toBe('fin');
    expect(p.ganador).toEqual([0]);
  });

  it('por tiempo, se acaba a la vez para los dos', () => {
    let p = partida({ semilla: 23, recorrido: 0, minutos: 4 });
    expect(p.duracion).toBe(240000);
    p = tick(p, 240000, 100);
    expect(p.estado).toBe('fin');
    expect(p.ganador).toEqual([0, 1]);
  });

  it('remontada: con 3 estrellas o más por detrás, una trampa menos', () => {
    let p = vuela(partida({ semilla: 25, recorrido: 6, tramo: 'p34', foco: 'p34-there' }));
    p = tick(fraseBien(p, 0), RIZO + 50);
    const e1 = p.equipos[1];
    expect(p.equipos[0].estrellas).toBe(3);
    // El azul acaba su frase (sin fallos ni estrellas de más no importa: va 3 por detrás al empezar la siguiente si falla)
    let q = p;
    q = fraseBien(q, 1);
    expect(q.equipos[1].estrellas).toBe(3);
    q = tick(q, RIZO + 50);
    expect(q.equipos[1].remontada).toBe(false);
    void e1;
    // Ahora el rojo hace otra y el azul va 3 por detrás al empezar la suya
    q = tick(q, DESPEGA + 20);
    q = tick(fraseBien(q, 0), RIZO + 50);
    q = tick(q, DESPEGA + 20);
    q = fraseBien(q, 1);
    q = tick(q, RIZO + 50);
    // 6 contra 6: sin remontada
    expect(q.equipos[1].remontada).toBe(false);
  });

  it('remontada de verdad: el que va detrás recibe una trampa menos', () => {
    let p = vuela(partida({ semilla: 27, recorrido: 6, tramo: 'p34', foco: 'p34-there' }));
    p = tick(fraseBien(p, 0), RIZO + 50);
    p = tick(p, DESPEGA + 20);
    // El azul salta su frase: 0 estrellas, y el rojo va 3 por delante
    p = hacer(p, { tipo: 'saltar', equipo: 1, ahora: p.ahora });
    p = tick(p, 2100);
    const e = p.equipos[1];
    expect(e.k).toBe(1);
    expect(e.remontada).toBe(true);
    const trampas = e.globos.filter(g => g.tipo === 'trampa').length;
    expect(trampas).toBe(e.frase.trampas.length - 1);
  });

  it('«Saltar esta frase»: 0 estrellas, marcada para revisar el banco', () => {
    let p = vuela(partida({ semilla: 29 }));
    const id = p.equipos[0].frase.id;
    p = hacer(p, { tipo: 'saltar', equipo: 0, ahora: p.ahora });
    expect(p.equipos[0].fase).toBe('planea');
    expect(saltadasDePartida(p)).toEqual([id]);
  });

  it('con «Reducir movimiento», el avión salta al globo sin volar', () => {
    let p = vuela(partida({ semilla: 31, quieto: true }));
    const e = p.equipos[0];
    const sig = siguientes(e.frase, []);
    const g = e.globos.find(x => x.estado === 'libre' && sig.includes(normal(x.palabra)))!;
    p = hacer(p, { tipo: 'perseguir', equipo: 0, globo: g.id });
    p = tick(p, 16);
    expect(p.equipos[0].globos.find(x => x.id === g.id)!.estado).toBe('cogido');
  });

  it('pilotando con el dedo, coge lo primero que toca por el camino', () => {
    let p = vuela(partida({ semilla: 33, quieto: true }));
    const e = p.equipos[0];
    const d = disposicion(e.globos, p.tramo, e.cielo, p.viento);
    const g = e.globos.find(x => x.estado === 'libre')!;
    const c = posicionGlobo(d.sitios[g.id], e.cielo, p.ahora, d.amplitud, true);
    p = hacer(p, { tipo: 'apuntar', equipo: 0, x: c.x, y: c.y });
    p = tick(p, 16);
    expect(p.equipos[0].globos.find(x => x.id === g.id)!.estado).not.toBe('libre');
  });

  it('el teclado elige globos de izquierda a derecha y vuela a por ellos', () => {
    let p = vuela(partida({ semilla: 35, quieto: true }));
    p = hacer(p, { tipo: 'cursor', equipo: 1, paso: 1 });
    const primero = p.equipos[1].cursor;
    expect(primero).toBeTruthy();
    p = hacer(p, { tipo: 'cursor', equipo: 1, paso: 1 });
    expect(p.equipos[1].cursor).not.toBe(primero);
    p = hacer(p, { tipo: 'cursor', equipo: 1, paso: -1 });
    expect(p.equipos[1].cursor).toBe(primero);
    p = hacer(p, { tipo: 'ir', equipo: 1 });
    p = tick(p, 16);
    expect(p.equipos[1].globos.find(x => x.id === primero)!.estado).not.toBe('libre');
  });

  it('«Toda la clase»: un solo equipo, sin viento y 5 minutos', () => {
    let p = partida({ semilla: 37, solo: true, recorrido: 8 });
    expect(p.viento).toBe(0);
    expect(p.duracion).toBe(5 * 60000);
    p = vuela(p);
    p = fraseBien(p, 0);
    expect(frasesHechas({ ...p.equipos[0], resultados: p.equipos[0].resultados })).toBe(1);
    expect(p.equipos[1].fase).toBe('despega');
  });

  it('partidas enteras al azar en los cinco tramos: siempre acaban, sin errores', () => {
    for (const tramo of ['p12', 'p34', 'p56', 'e12', 'e34'] as Tramo[]) {
      for (let s = 0; s < 6; s++) {
        let p = partida({ semilla: 100 + s, tramo, recorrido: 6 });
        let n = 0;
        while (p.estado !== 'fin' && n++ < 20000) {
          for (const i of [0, 1] as IndiceEquipo[]) {
            const e = p.equipos[i];
            if (e.fase === 'vuela' && !e.avion.ruta && e.avion.mareo <= p.ahora) {
              const libres = e.globos.filter(g => g.estado === 'libre');
              // Acierta casi siempre; a veces coge cualquiera
              const sig = siguientes(e.frase, e.pancarta.map(x => x.palabra));
              const buena = libres.find(g => sig.includes(normal(g.palabra)) || g.tipo === 'punto');
              const g = (n * 7 + s + i) % 5 === 0 ? libres[(n + i) % Math.max(1, libres.length)] : buena;
              if (g) p = hacer(p, { tipo: 'perseguir', equipo: i, globo: g.id });
            }
          }
          p = tick(p, 50, 25);
        }
        expect(p.estado).toBe('fin');
        expect(p.equipos[0].resultados.length).toBeGreaterThan(0);
        expect(masCostaron(p.equipos[0]).length).toBeLessThanOrEqual(5);
        expect(dificilesDePartida(p).every(id => FRASES_AVION.some(f => f.id === id))).toBe(true);
      }
    }
  });

  it('es puro: sin reloj ni azar de fuera', () => {
    const src = readFileSync(resolve(__dirname, 'avion.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(src).not.toMatch(/Date\.now|Math\.random|performance\.now/);
    // La misma semilla, la misma partida
    const a = vuela(partida({ semilla: 41 })), b = vuela(partida({ semilla: 41 }));
    expect(a.equipos.map(e => e.frase.id)).toEqual(b.equipos.map(e => e.frase.id));
    expect(a.equipos[0].globos).toEqual(b.equipos[0].globos);
  });
});

describe('el banco con la partida', () => {
  it('cada foco de cada tramo da partidas', () => {
    const focos = new Set(FRASES_AVION.map(f => `${f.tramos[0]}|${f.foco}`));
    for (const x of focos) {
      const [tramo, foco] = x.split('|') as [Tramo, string];
      const p = partida({ tramo, foco });
      expect(p.equipos[0].frase.foco).toBe(foco);
      expect(p.banco.every((f: FraseAvion) => f.foco === foco)).toBe(true);
    }
  });
});
