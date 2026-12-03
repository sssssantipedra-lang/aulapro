import { describe, expect, it } from 'vitest';
import {
  ARENA, CAIDA, CAMPANA, CASTIGO, CIERRE, ESPERA_FALLO, INTRO, INTRO_GRAN, MAX_DESEMPATES, RAPIDEZ_GRAN, TAMBALEO, TOPE_ESPERA,
  acabaLimpia, arenaDe, caidasAhora, cadenaDe, cadenasDePartida, dificilesDePartida, doradaVale, falladasDe, fechaEnTexto, ganadorDe,
  maxCadenas, nuevaPartidaDomino, planificar, puedeEmpujar, puntuar, reducirDomino, siglo, tambaleando,
  type AccionDomino, type IndiceEquipo, type PartidaDomino,
} from './domino';
import { azarConSemilla } from './azar';
import { CADENAS, cadenaEn } from './bancos/ciencias/cadenas';
import type { CadenaJuego } from './bancos/ciencias/cadenasTipos';
import { pareceCastellanoDomino, textosDeCadena } from './bancos/ciencias/cadenasSinCastellano';
import { TRAMOS, type Tramo } from './tramos';

/* ── Un banco pequeño para probar las reglas ── */
const cad = (id: string, familia: string, n: number, o: Partial<CadenaJuego> = {}): CadenaJuego => ({
  id, tramo: 'p56', familia, tema: 'natural', dificultad: 2, ciclo: false, pregunta: `¿${id}?`,
  pasos: Array.from({ length: n }, (_, k) => ({ texto: `${id}-${k}` })),
  uniones: Array.from({ length: n - 1 }, (_, k) => `u${k}`), pistas: Array.from({ length: n - 1 }, (_, k) => `p${k}`),
  intrusas: [{ texto: `${id}-intrusa`, porque: 'porque' }], lengua: 'es', ...o,
});
const POOL: CadenaJuego[] = [
  cad('a1', 'A', 5), cad('a2', 'A', 5), cad('b1', 'B', 5), cad('b2', 'B', 5), cad('c1', 'C', 5), cad('c2', 'C', 5),
  cad('g1', 'G', 6), cad('g2', 'G', 6),
];

const r = (p: PartidaDomino, ...as: AccionDomino[]) => as.reduce(reducirDomino, p);
const tickA = (p: PartidaDomino, ms: number) => reducirDomino(p, { tipo: 'tick', ahora: p.ahora + ms });
/** Avanza el tiempo en pasos de 50 ms (como los fotogramas, que nunca saltan más de 100). */
function pasar(p: PartidaDomino, ms: number): PartidaDomino {
  let q = p;
  for (let t = 0; t < ms; t += 50) q = tickA(q, Math.min(50, ms - t));
  return q;
}
/** Coloca bien todas las fichas que faltan en la mesa de un equipo. */
function colocarBien(p: PartidaDomino, i: IndiceEquipo): PartidaDomino {
  let q = p;
  const m = q.equipos[i].mesa;
  for (let k = m.caidas; k < m.huecos.length; k++) if (q.equipos[i].mesa.huecos[k] !== k) q = reducirDomino(q, { tipo: 'colocar', equipo: i, ficha: k, hueco: k });
  return q;
}
/** Espera a que acabe la cascada de un equipo. */
function hastaQueCaiga(p: PartidaDomino, i: IndiceEquipo): PartidaDomino {
  let q = p;
  for (let k = 0; k < 400 && q.equipos[i].mesa.estado === 'cayendo'; k++) q = tickA(q, 50);
  return q;
}
const nueva = (o: Partial<Parameters<typeof nuevaPartidaDomino>[0]> = {}) => nuevaPartidaDomino({ pool: POOL, tramo: 'p56', semilla: 7, ...o });

describe('el plan de la partida', () => {
  it('n cadenas, la última es la Gran cadena (la familia más larga), y cada equipo una cadena distinta de la misma familia', () => {
    for (let s = 1; s < 30; s++) {
      const plan = planificar(POOL, 4, 'p56', azarConSemilla(s).azar);
      expect(plan).toHaveLength(4);
      expect(plan[3].gran).toBe(true);
      expect(plan[3].familia).toBe('G');
      for (const ronda of plan.slice(0, 3)) {
        expect(ronda.familia).not.toBe('G');
        expect(ronda.gran).toBe(false);
      }
      for (const ronda of plan) {
        expect(ronda.cadenas[0]).not.toBe(ronda.cadenas[1]);
        expect(ronda.cadenas.every(id => id.startsWith(ronda.familia.toLowerCase()))).toBe(true);
        expect(ronda.dorada).toBeGreaterThanOrEqual(1);
      }
      // Sin repetir familia mientras quede alguna
      expect(new Set(plan.slice(0, 3).map(x => x.familia)).size).toBe(3);
    }
  });

  it('con «Mismo proceso para los dos», la misma cadena a cada equipo', () => {
    const plan = planificar(POOL, 3, 'p56', azarConSemilla(3).azar, { mismo: true });
    for (const ronda of plan) expect(ronda.cadenas[0]).toBe(ronda.cadenas[1]);
  });

  it('en la revancha, la familia de las difíciles va primero', () => {
    for (let s = 1; s < 20; s++) {
      const plan = planificar(POOL, 4, 'p56', azarConSemilla(s).azar, { revancha: ['c2'] });
      expect(plan[0].familia).toBe('C');
    }
  });

  it('en 1.º y 2.º, las cadenas normales pueden ser de 3 o de 4 fichas y la Gran cadena lleva 4', () => {
    const pool = CADENAS.p12.map(c => cadenaEn(c, 'es'));
    const largos = new Set<number>();
    for (let s = 1; s < 40; s++) {
      const plan = planificar(pool, 6, 'p12', azarConSemilla(s).azar);
      expect(cadenaDe({ pool }, plan[5].cadenas[0]).pasos.length).toBe(4);
      for (const ronda of plan.slice(0, 5)) largos.add(cadenaDe({ pool }, ronda.cadenas[0]).pasos.length);
    }
    expect([...largos].sort()).toEqual([3, 4]);
  });
});

describe('colocar y quitar', () => {
  it('de la bandeja a un hueco; a un hueco ocupado, se intercambian; y de vuelta a la bandeja', () => {
    let p = nueva();
    const m0 = p.equipos[0].mesa;
    expect(m0.huecos.every(x => x === null)).toBe(true);
    expect(m0.bandeja.sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5]);
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 2, hueco: 0 });
    expect(p.equipos[0].mesa.huecos[0]).toBe(2);
    expect(p.equipos[0].mesa.bandeja).not.toContain(2);
    // De la bandeja a un hueco ocupado: la de antes vuelve a la bandeja, a su sitio
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 0, hueco: 0 });
    expect(p.equipos[0].mesa.huecos[0]).toBe(0);
    expect(p.equipos[0].mesa.bandeja).toContain(2);
    // De un hueco a otro ocupado: se intercambian
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 2, hueco: 1 }, { tipo: 'colocar', equipo: 0, ficha: 0, hueco: 1 });
    expect(p.equipos[0].mesa.huecos.slice(0, 2)).toEqual([2, 0]);
    p = r(p, { tipo: 'quitar', equipo: 0, ficha: 2 });
    expect(p.equipos[0].mesa.huecos[0]).toBeNull();
    expect(p.equipos[0].mesa.bandeja).toContain(2);
    // El otro equipo no se ha enterado de nada
    expect(p.equipos[1].mesa.huecos.every(x => x === null)).toBe(true);
  });

  it('«colocarPrimero» pone en el primer hueco libre, y «quitarUltima» quita la última de la mesa', () => {
    let p = nueva();
    p = r(p, { tipo: 'colocarPrimero', equipo: 1, ficha: 3 }, { tipo: 'colocarPrimero', equipo: 1, ficha: 1 });
    expect(p.equipos[1].mesa.huecos.slice(0, 3)).toEqual([3, 1, null]);
    p = r(p, { tipo: 'quitarUltima', equipo: 1 });
    expect(p.equipos[1].mesa.huecos.slice(0, 3)).toEqual([3, null, null]);
  });

  it('en un ciclo, la primera ficha está puesta y fija: no se mueve ni se quita', () => {
    const pool = [cad('x1', 'X', 4, { ciclo: true }), cad('x2', 'X', 4, { ciclo: true })];
    let p = nuevaPartidaDomino({ pool, tramo: 'p56', semilla: 2, cadenas: 1 });
    const m = p.equipos[0].mesa;
    expect(m.fijas).toBe(1);
    expect(m.huecos[0]).toBe(0);
    expect(m.bandeja).not.toContain(0);
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 2, hueco: 0 }, { tipo: 'quitar', equipo: 0, ficha: 0 });
    expect(p.equipos[0].mesa.huecos[0]).toBe(0);
  });

  it('«¡Empuja!» solo con todos los huecos llenos', () => {
    let p = nueva();
    expect(puedeEmpujar(p, 0)).toBe(false);
    p = r(p, { tipo: 'empujar', equipo: 0 });
    expect(p.equipos[0].mesa.estado).toBe('colocando');
    p = colocarBien(p, 0);
    expect(puedeEmpujar(p, 0)).toBe(true);
  });
});

describe('el empujón', () => {
  it('bien a la primera: caen todas, una cada 450 ms, suena la campana y son 3 estrellas', () => {
    let p = colocarBien(nueva(), 0);
    p = r(p, { tipo: 'empujar', equipo: 0 });
    const m = p.equipos[0].mesa;
    expect(m.estado).toBe('cayendo');
    expect(m.cascada).toMatchObject({ desde: 0, hasta: 5, para: null });
    expect(caidasAhora(m, p.ahora)).toBe(1);
    expect(caidasAhora(m, p.ahora + CAIDA.p56 * 2)).toBe(3);
    // Mientras cae, la arena no baja
    const arena = m.arena;
    p = pasar(p, 5 * CAIDA.p56 + CAMPANA + 50);
    expect(p.equipos[0].mesa.estado).toBe('hecha');
    expect(p.equipos[0].mesa.arena).toBe(arena);
    expect(p.equipos[0].evento?.tipo).toBe('completa');
    expect(p.equipos[0].mesa.primero).toBe(true);
    const res = puntuar(p.equipos[0].mesa, 99, false);
    expect(res.base).toBe(3);
  });

  it('con una ficha fuera de su sitio: caen las de antes, esa se tambalea y vuelve, las de detrás no se delatan', () => {
    let p = nueva();
    // 0, 1, 3, 2, 4: la cadena se para en el hueco 2
    for (const [f, h] of [[0, 0], [1, 1], [3, 2], [2, 3], [4, 4]]) p = r(p, { tipo: 'colocar', equipo: 0, ficha: f, hueco: h });
    p = r(p, { tipo: 'empujar', equipo: 0 });
    const m = p.equipos[0].mesa;
    expect(m.cascada).toMatchObject({ desde: 0, hasta: 2, para: 2, intrusa: false });
    expect(tambaleando(m, p.ahora + CAIDA.p56 * 2)).toBe(true);
    const arena = m.arena;
    p = pasar(p, 2 * CAIDA.p56 + TAMBALEO + 50);
    const d = p.equipos[0].mesa;
    expect(d.estado).toBe('colocando');
    expect(d.caidas).toBe(2);
    expect(d.huecos).toEqual([0, 1, null, 2, 4]);
    expect(d.bandeja).toContain(3);
    // Lo que quita el fallo (y los 50 ms de después, ya colocando)
    expect(Math.abs(d.arena - (arena - CASTIGO * d.arenaTotal))).toBeLessThanOrEqual(100);
    expect(d.pista).toMatchObject({ hueco: 2, nivel: 1, intrusa: null });
    expect(p.equipos[0].evento).toMatchObject({ tipo: 'roto', hueco: 2, uid: 3 });
    // Espera tras el fallo: no se puede tocar
    expect(r(p, { tipo: 'colocar', equipo: 0, ficha: 3, hueco: 2 }).equipos[0].mesa.huecos[2]).toBeNull();
    p = pasar(p, ESPERA_FALLO);
    // Lo caído ya no se mueve
    expect(r(p, { tipo: 'quitar', equipo: 0, ficha: 1 }).equipos[0].mesa.huecos[1]).toBe(1);
    // Segundo fallo en el mismo sitio: la pista sube de nivel
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 4, hueco: 2 }, { tipo: 'colocar', equipo: 0, ficha: 3, hueco: 4 });
    p = r(p, { tipo: 'empujar', equipo: 0 });
    expect(p.equipos[0].mesa.cascada).toMatchObject({ desde: 2, hasta: 2, para: 2 });
    p = hastaQueCaiga(p, 0);
    expect(p.equipos[0].mesa.pista).toMatchObject({ hueco: 2, nivel: 2 });
    expect(p.equipos[0].falladas.map(f => f.hueco)).toEqual([2, 2]);
  });

  it('una intrusa en la mesa sale tachada con su porqué, y ya no vuelve a la bandeja', () => {
    let p = nueva();
    // La intrusa es la ficha 5 (N = 5)
    for (const [f, h] of [[0, 0], [5, 1], [1, 2], [2, 3], [3, 4]]) p = r(p, { tipo: 'colocar', equipo: 0, ficha: f, hueco: h });
    p = r(p, { tipo: 'empujar', equipo: 0 });
    expect(p.equipos[0].mesa.cascada).toMatchObject({ para: 1, intrusa: true });
    p = hastaQueCaiga(p, 0);
    const m = p.equipos[0].mesa;
    expect(m.fuera).toEqual([5]);
    expect(m.bandeja).not.toContain(5);
    expect(m.pista?.intrusa).toBe(0);
    expect(p.equipos[0].evento?.tipo).toBe('intrusa');
  });

  it('en 1.º y 2.º, la pista ya es la de nivel 2 (la ficha buena se mueve) desde el primer fallo', () => {
    const pool = CADENAS.p12.map(c => cadenaEn(c, 'es'));
    let p = nuevaPartidaDomino({ pool, tramo: 'p12', semilla: 4 });
    const n = p.equipos[0].mesa.huecos.length;
    const fijas = p.equipos[0].mesa.fijas;
    // Al revés
    for (let k = fijas; k < n; k++) p = r(p, { tipo: 'colocar', equipo: 0, ficha: n - 1 - k + fijas, hueco: k });
    p = r(p, { tipo: 'empujar', equipo: 0 });
    p = hastaQueCaiga(p, 0);
    expect(p.equipos[0].mesa.pista?.nivel).toBe(2);
  });
});

describe('las estrellas', () => {
  it('completa al 1.º, 3; al 2.º, 2; al 3.º o más, 1; sin completar, 1 con la mitad caída o 0; dorada y «¡Primero!», +1; Gran, doble', () => {
    const m = nueva().equipos[0].mesa;
    const con = (o: Partial<typeof m>) => ({ ...m, ...o });
    expect(puntuar(con({ estado: 'hecha', caidas: 5, empujones: 1 }), 2, false).estrellas).toBe(4);
    expect(puntuar(con({ estado: 'hecha', caidas: 5, empujones: 2 }), 2, false).base).toBe(2);
    expect(puntuar(con({ estado: 'hecha', caidas: 5, empujones: 4 }), 2, false).base).toBe(1);
    expect(puntuar(con({ estado: 'agotada', caidas: 3, empujones: 2 }), 4, false).estrellas).toBe(1);
    expect(puntuar(con({ estado: 'agotada', caidas: 2, empujones: 2 }), 4, false).estrellas).toBe(0);
    expect(puntuar(con({ estado: 'agotada', caidas: 3, empujones: 2 }), 2, false).estrellas).toBe(2);
    expect(puntuar(con({ estado: 'hecha', caidas: 5, empujones: 1, primero: true }), 2, true).estrellas).toBe(10);
  });

  it('«¡Primero!» solo a quien completa antes en uno o dos empujones; el segundo no lo recibe', () => {
    let p = colocarBien(colocarBien(nueva(), 0), 1);
    p = r(p, { tipo: 'empujar', equipo: 0 });
    p = tickA(p, 100);
    p = r(p, { tipo: 'empujar', equipo: 1 });
    p = pasar(p, 4000);
    expect(p.equipos[0].mesa.primero).toBe(true);
    expect(p.equipos[1].mesa.primero).toBe(false);
  });
});

describe('el reloj de arena', () => {
  it('75 s en 1.º y 2.º y en 3.º y 4.º, 90 en 5.º y 6.º y en 1.º y 2.º de ESO, 100 en 3.º y 4.º de ESO; Gran, un 30 % más rápido', () => {
    expect(ARENA).toEqual({ p12: 75_000, p34: 75_000, p56: 90_000, e12: 90_000, e34: 100_000 });
    expect(arenaDe('p56', true, false)).toBe(Math.round(90_000 / RAPIDEZ_GRAN));
    expect(arenaDe('p56', false, true)).toBe(135_000);
  });

  it('sin arena, la cadena de ese equipo acaba; y cuando un equipo acaba limpio, al otro le queda el tope', () => {
    expect(TOPE_ESPERA).toEqual({ p12: 30_000, p34: 30_000, p56: 30_000, e12: 15_000, e34: 15_000 });
    let p = colocarBien(nueva(), 0);
    p = r(p, { tipo: 'empujar', equipo: 0 });
    p = pasar(p, 4000);
    expect(p.equipos[0].mesa.estado).toBe('hecha');
    expect(acabaLimpia(p.equipos[0].mesa)).toBe(true);
    expect(p.equipos[1].mesa.arena).toBeLessThanOrEqual(TOPE_ESPERA.p56);
    expect(p.equipos[1].evento?.tipo).toBe('tope');
    p = pasar(p, TOPE_ESPERA.p56 + 100);
    expect(p.equipos[1].mesa.estado).toBe('agotada');
    expect(p.fase).toBe('cierre');
    p = pasar(p, CIERRE + 50);
    expect(p.fase).toBe('repaso');
    expect(p.equipos[0].resultados).toHaveLength(1);
    expect(p.equipos[0].total).toBeGreaterThanOrEqual(4);
    expect(p.equipos[1].total).toBe(0);
  });
});

describe('lo que no compensa: colocar a lo loco', () => {
  it('quien completa a fuerza de empujones no deja al otro sin tiempo: conserva su arena', () => {
    let p = nueva();
    // El rojo, mal tres veces seguidas (los dos primeros cambiados), y bien a la cuarta
    for (let v = 0; v < 3; v++) {
      const m = p.equipos[0].mesa;
      for (let k = m.caidas; k < 5; k++) p = r(p, { tipo: 'colocar', equipo: 0, ficha: k === m.caidas ? m.caidas + 1 : k === m.caidas + 1 ? m.caidas : k, hueco: k });
      p = r(p, { tipo: 'empujar', equipo: 0 });
      p = hastaQueCaiga(p, 0);
      p = pasar(p, ESPERA_FALLO);
    }
    p = colocarBien(p, 0);
    p = r(p, { tipo: 'empujar', equipo: 0 });
    p = hastaQueCaiga(p, 0);
    expect(p.equipos[0].mesa.estado).toBe('hecha');
    expect(acabaLimpia(p.equipos[0].mesa)).toBe(false);
    expect(p.equipos[0].mesa.primero).toBe(false);
    p = pasar(p, 200);
    expect(p.equipos[1].mesa.tope).toBe(false);
    expect(p.equipos[1].mesa.arena).toBeGreaterThan(TOPE_ESPERA.p56);
  });

  it('sin arena, el personaje da el empujón final: cae lo que esté bien y cuenta', () => {
    // Todo bien puesto, sin empujar: la cadena cae entera con el empujón final
    let p = colocarBien(nueva(), 0);
    p = pasar(p, p.equipos[0].mesa.arena + 50);
    expect(p.equipos[0].evento?.tipo).toBe('final');
    expect(p.equipos[0].mesa.estado).toBe('cayendo');
    p = hastaQueCaiga(p, 0);
    expect(p.equipos[0].mesa.estado).toBe('hecha');
    expect(puntuar(p.equipos[0].mesa, 99, false).base).toBe(3);
    // Acabar con el empujón final no es acabar el primero
    expect(p.equipos[0].mesa.primero).toBe(false);
    // A medias: cae lo bueno del principio y la cadena acaba ahí
    let q = nueva();
    for (const [f, h] of [[0, 0], [1, 1], [2, 2], [4, 3]]) q = r(q, { tipo: 'colocar', equipo: 1, ficha: f, hueco: h });
    q = pasar(q, q.equipos[1].mesa.arena + 50);
    q = hastaQueCaiga(q, 1);
    const m = q.equipos[1].mesa;
    expect(m.estado).toBe('agotada');
    expect(m.caidas).toBe(3);
    expect(puntuar(m, 99, false)).toMatchObject({ completa: false, base: 1 });
    expect(q.equipos[1].falladas).toEqual([{ cadena: m.cadena.id, hueco: 3, intrusa: null }]);
    // Sin nada que caiga, acaba sin empujón
    let z = nueva();
    z = pasar(z, z.equipos[0].mesa.arena + 50);
    expect(z.equipos[0].mesa.estado).toBe('agotada');
    expect(z.equipos[0].mesa.empujones).toBe(0);
  });

  it('la ficha dorada solo vale si la cadena no se ha parado antes en ella ni delante', () => {
    const m = nueva().equipos[0].mesa;
    expect(doradaVale({ fallosEn: [0, 0, 0, 0, 0] }, 5, 2)).toBe(true);
    expect(doradaVale({ fallosEn: [0, 0, 1, 0, 0] }, 5, 2)).toBe(false);
    expect(doradaVale({ fallosEn: [1, 0, 0, 0, 0] }, 5, 2)).toBe(false);
    expect(doradaVale({ fallosEn: [0, 0, 0, 1, 0] }, 5, 2)).toBe(true);
    expect(doradaVale({ fallosEn: [0, 0, 0, 0, 0] }, 2, 2)).toBe(false);
    expect(puntuar({ ...m, estado: 'hecha', caidas: 5, empujones: 2, fallosEn: [0, 1, 0, 0, 0] }, 3, false).dorada).toBe(false);
  });

  /**
   * La simulación de la revisión del 1-12-2026: un equipo que coloca al azar (una ficha cada 0,6 s, sigue la ficha que
   * se mueve y empuja en cuanto la mesa está llena) contra uno que piensa 30 s y lo pone todo bien. Quien piensa tiene
   * que ganar siempre.
   */
  function simular(tramo: Tramo, piensa: number, semilla: number): [number, number] {
    const pool = CADENAS[tramo].map(c => cadenaEn(c, 'es'));
    let p = nuevaPartidaDomino({ pool, tramo, semilla, cadenas: 4 });
    const azar = azarConSemilla(semilla * 7 + 1).azar;
    let ronda = -1, inicio = 0, ultimo = 0;
    for (let k = 0; k < 200_000 && p.fase !== 'recuento' && p.fase !== 'fin'; k++) {
      if (p.fase === 'repaso') { p = r(p, { tipo: 'seguir' }); continue; }
      if (p.fase === 'jugando') {
        if (p.ronda !== ronda) { ronda = p.ronda; inicio = p.ahora; ultimo = p.ahora; }
        const m = p.equipos[0].mesa;
        if (m.estado === 'colocando' && p.ahora >= m.bloqueadoHasta && p.ahora - ultimo >= 600) {
          ultimo = p.ahora;
          const libre = m.huecos.findIndex((x, j) => x === null && j >= m.caidas && j >= m.fijas);
          const movibles = m.huecos.map((_, j) => j).filter(j => j >= m.caidas && j >= m.fijas);
          if (m.pista?.nivel === 2 && m.huecos[m.pista.hueco] !== m.pista.hueco) p = r(p, { tipo: 'colocar', equipo: 0, ficha: m.pista.hueco, hueco: m.pista.hueco });
          else if (libre >= 0 && m.bandeja.length > 0) p = r(p, { tipo: 'colocar', equipo: 0, ficha: m.bandeja[Math.floor(azar() * m.bandeja.length)], hueco: libre });
          else {
            const de = movibles[Math.floor(azar() * movibles.length)], a = movibles[Math.floor(azar() * movibles.length)];
            if (de !== a) p = r(p, { tipo: 'colocar', equipo: 0, ficha: m.huecos[de]!, hueco: a });
          }
          p = r(p, { tipo: 'empujar', equipo: 0 });
        }
        const b = p.equipos[1].mesa;
        if (b.estado === 'colocando' && p.ahora - inicio >= piensa && p.ahora >= b.bloqueadoHasta) p = r(colocarBien(p, 1), { tipo: 'empujar', equipo: 1 });
      }
      p = tickA(p, 50);
    }
    return [p.equipos[0].total, p.equipos[1].total];
  }

  for (const t of TRAMOS) {
    it(`${t.id}: quien piensa 30 s gana siempre a quien coloca al azar`, () => {
      for (let s = 1; s <= 40; s++) {
        const [azar, piensa] = simular(t.id, 30_000, s);
        expect(piensa, `semilla ${s}: azar ${azar}, piensa ${piensa}`).toBeGreaterThan(azar);
      }
    });
  }
});

describe('sin repetir cadenas', () => {
  it('ninguna cadena sale dos veces en una partida, y la partida no pasa de lo que cabe', () => {
    for (const t of TRAMOS) {
      for (const tema of ['natural', 'social', null] as const) {
        const pool = CADENAS[t.id].filter(c => !tema || c.tema === tema).map(c => cadenaEn(c, 'es'));
        for (const mismo of [false, true]) {
          const cabe = maxCadenas(pool, t.id, mismo);
          for (let s = 1; s < 60; s++) {
            const plan = planificar(pool, 6, t.id, azarConSemilla(s).azar, { mismo, revancha: s % 2 ? [pool[0].id] : [] });
            expect(plan.length).toBe(Math.min(6, cabe));
            const ids = plan.flatMap(x => (mismo ? [x.cadenas[0]] : x.cadenas));
            expect(new Set(ids).size, `${t.id} ${tema} ${s}`).toBe(ids.length);
            expect(plan[plan.length - 1].gran).toBe(true);
          }
        }
      }
    }
  });

  it('cuántas caben: dos por familia y ronda, una con «Mismo proceso», y la Gran cadena de las más largas', () => {
    expect(maxCadenas(POOL, 'p56')).toBe(4);
    expect(maxCadenas(POOL, 'p56', true)).toBe(7);
    expect(maxCadenas(POOL.slice(0, 2), 'p56')).toBe(1);
    expect(maxCadenas([], 'p56')).toBe(0);
  });

  it('el desempate trae una cadena que aún no ha salido', () => {
    let p = nueva({ cadenas: 3 });
    p = r(p, { tipo: 'terminarCadena' }, { tipo: 'seguir' });
    p = pasar(p, INTRO + 50);
    p = r(p, { tipo: 'terminarCadena' }, { tipo: 'seguir' });
    p = pasar(p, INTRO_GRAN + 50);
    p = r(p, { tipo: 'terminarCadena' }, { tipo: 'seguir' });
    const antes = p.plan.slice(0, 3).flatMap(x => x.cadenas);
    expect(p.plan[3].desempate).toBe(true);
    expect(antes).not.toContain(p.plan[3].cadenas[0]);
  });
});

describe('la partida entera', () => {
  it('repaso, cartel de la cadena siguiente, Gran cadena con su cartel largo, recuento y final', () => {
    let p = nueva({ cadenas: 3 });
    for (let k = 0; k < 3; k++) {
      if (k > 0) {
        expect(p.fase).toBe('intro');
        expect(p.finFase - p.ahora).toBe(k === 2 ? INTRO_GRAN : INTRO);
        p = pasar(p, (k === 2 ? INTRO_GRAN : INTRO) + 50);
      }
      expect(p.fase).toBe('jugando');
      // El rojo completa; el azul se queda sin arena
      p = colocarBien(p, 0);
      p = r(p, { tipo: 'empujar', equipo: 0 });
      p = pasar(p, 5000 + TOPE_ESPERA.p56 + CIERRE);
      expect(p.fase).toBe('repaso');
      p = r(p, { tipo: 'seguir' });
    }
    expect(p.fase).toBe('recuento');
    expect(p.equipos[0].resultados.map(x => x.gran)).toEqual([false, false, true]);
    p = r(p, { tipo: 'fin' });
    expect(p.fase).toBe('fin');
    expect(p.ganador).toEqual([0]);
    expect(dificilesDePartida(p).length).toBeGreaterThan(0);
    expect(cadenasDePartida(p).length).toBe(6);
  });

  it('con empate, hasta dos cadenas de desempate con el mismo proceso para los dos', () => {
    let p = nueva({ cadenas: 3 });
    p = r(p, { tipo: 'terminarCadena' }, { tipo: 'seguir' });
    p = pasar(p, INTRO + 50);
    p = r(p, { tipo: 'terminarCadena' }, { tipo: 'seguir' });
    p = pasar(p, INTRO_GRAN + 50);
    p = r(p, { tipo: 'terminarCadena' });
    expect(p.fase).toBe('repaso');
    for (let d = 0; d < MAX_DESEMPATES; d++) {
      p = r(p, { tipo: 'seguir' });
      expect(p.fase).toBe('intro');
      const ronda = p.plan[p.ronda];
      expect(ronda.desempate).toBe(true);
      expect(ronda.cadenas[0]).toBe(ronda.cadenas[1]);
      p = pasar(p, INTRO + 50);
      p = r(p, { tipo: 'terminarCadena' });
    }
    p = r(p, { tipo: 'seguir' });
    expect(p.fase).toBe('recuento');
    expect(ganadorDe(p)).toEqual([0, 1]);
  });

  it('«Toda la clase»: juega solo el equipo 0, la arena es un 50 % más lenta y acaba sin recuento', () => {
    let p = nueva({ solo: true, cadenas: 3 });
    expect(p.equipos[0].mesa.arenaTotal).toBe(135_000);
    p = r(p, { tipo: 'colocar', equipo: 1, ficha: 0, hueco: 0 });
    expect(p.equipos[1].mesa.huecos[0]).toBeNull();
    for (let k = 0; k < 3; k++) {
      if (p.fase === 'intro') p = pasar(p, INTRO_GRAN + 50);
      p = colocarBien(p, 0);
      p = r(p, { tipo: 'empujar', equipo: 0 });
      p = pasar(p, 6000);
      expect(p.fase).toBe('repaso');
      expect(p.equipos[0].mesa.primero).toBe(false);
      p = r(p, { tipo: 'seguir' });
    }
    expect(p.fase).toBe('fin');
    expect(p.ganador).toEqual([0]);
  });

  it('el «Repaso» guarda dónde se paró cada cadena, sin repetir', () => {
    let p = nueva();
    for (const [f, h] of [[1, 0], [0, 1], [2, 2], [3, 3], [4, 4]]) p = r(p, { tipo: 'colocar', equipo: 0, ficha: f, hueco: h });
    p = r(p, { tipo: 'empujar', equipo: 0 });
    p = hastaQueCaiga(p, 0);
    p = pasar(p, ESPERA_FALLO);
    p = r(p, { tipo: 'colocar', equipo: 0, ficha: 1, hueco: 0 }, { tipo: 'empujar', equipo: 0 });
    p = hastaQueCaiga(p, 0);
    expect(falladasDe(p, 0)).toEqual([{ cadena: p.equipos[0].mesa.cadena.id, hueco: 0, intrusa: null }]);
  });
});

describe('fechas y siglos', () => {
  it('el siglo en números romanos y las fechas antes de Cristo', () => {
    expect(siglo(1492)).toBe('XV');
    expect(siglo(711)).toBe('VIII');
    expect(siglo(1978)).toBe('XX');
    expect(siglo(-218)).toBe('III a. C.');
    expect(siglo(-218, 'va')).toBe('III aC');
    expect(siglo(1900)).toBe('XIX');
    expect(fechaEnTexto(-753)).toBe('753 a. C.');
    expect(fechaEnTexto(-753, 'va')).toBe('753 aC');
    expect(fechaEnTexto(1492)).toBe('1492');
  });

  it('en Historia, tras dos fallos en el mismo sitio, las fichas enseñan su siglo', () => {
    const pool = CADENAS.e34.filter(c => c.familia === 'e34-xix').map(c => cadenaEn(c, 'es'));
    let p = nuevaPartidaDomino({ pool, tramo: 'e34', semilla: 3, cadenas: 1 });
    const n = p.equipos[0].mesa.huecos.length;
    const malo = () => {
      // Todo bien salvo los dos primeros, cambiados
      for (let k = 0; k < n; k++) p = r(p, { tipo: 'colocar', equipo: 0, ficha: k < 2 ? 1 - k : k, hueco: k });
      p = r(p, { tipo: 'empujar', equipo: 0 });
      p = hastaQueCaiga(p, 0);
      p = pasar(p, ESPERA_FALLO);
    };
    malo();
    expect(p.equipos[0].mesa.siglos).toBe(false);
    malo();
    expect(p.equipos[0].mesa.siglos).toBe(true);
  });
});

/* ── Partidas enteras con el banco de verdad, en cada tramo y en las dos lenguas ── */
function jugarEntera(tramo: Tramo, lengua: 'es' | 'va', semilla: number, cadenas: number, torpe: boolean): PartidaDomino {
  const pool = CADENAS[tramo].map(c => cadenaEn(c, lengua));
  let p = nuevaPartidaDomino({ pool, tramo, semilla, cadenas });
  const azar = azarConSemilla(semilla).azar;
  for (let paso = 0; paso < 20000 && p.fase !== 'recuento' && p.fase !== 'fin'; paso++) {
    if (p.fase === 'repaso') { p = r(p, { tipo: 'seguir' }); continue; }
    if (p.fase === 'jugando') {
      for (const i of [0, 1] as const) {
        const m = p.equipos[i].mesa;
        if (m.estado !== 'colocando' || p.ahora < m.bloqueadoHasta) continue;
        if (torpe && azar() < 0.5) {
          // Un equipo que pone las fichas al azar (con intrusas incluidas)
          for (let k = m.caidas; k < m.huecos.length; k++) {
            const q = p.equipos[i].mesa;
            if (q.huecos[k] === null && q.bandeja.length > 0) p = r(p, { tipo: 'colocar', equipo: i, ficha: q.bandeja[Math.floor(azar() * q.bandeja.length)], hueco: k });
          }
        } else p = colocarBien(p, i);
        p = r(p, { tipo: 'empujar', equipo: i });
      }
    }
    p = tickA(p, 50);
  }
  return p;
}

describe('partidas enteras con el banco', () => {
  for (const t of TRAMOS) {
    for (const lengua of ['es', 'va'] as const) {
      it(`${t.id} en ${lengua}: se juegan de principio a fin, con su Gran cadena al final`, () => {
        for (const [s, n, torpe] of [[1, 4, false], [2, 3, true], [3, 6, true]] as const) {
          const p = jugarEntera(t.id, lengua, s, n, torpe);
          expect(['recuento', 'fin']).toContain(p.fase);
          expect(p.equipos[0].resultados.length).toBeGreaterThanOrEqual(n);
          const gran = p.plan[n - 1];
          expect(gran.gran).toBe(true);
          const largos = p.pool.map(c => c.pasos.length);
          expect(cadenaDe(p, gran.cadenas[0]).pasos.length).toBe(Math.max(...largos));
          for (const ronda of p.plan) expect(cadenaDe(p, ronda.cadenas[0]).familia).toBe(cadenaDe(p, ronda.cadenas[1]).familia);
          if (!torpe) expect(p.equipos[0].resultados.every(x => x.completa && x.base === 3)).toBe(true);
          for (const c of p.pool) expect(c.lengua).toBe(lengua);
        }
      });
    }
  }

  it('en valenciano, nada de lo que enseña una partida va en castellano', () => {
    for (const t of TRAMOS) {
      const p = jugarEntera(t.id, 'va', 5, 6, true);
      for (const id of cadenasDePartida(p)) {
        for (const x of textosDeCadena(cadenaDe(p, id))) expect(pareceCastellanoDomino(x), `${id}: ${x}`).toEqual([]);
      }
    }
  });
});
