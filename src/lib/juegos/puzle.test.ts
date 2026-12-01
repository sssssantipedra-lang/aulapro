/**
 * La partida de «Puzlabras» (`puzle.ts`): montar, comprobar la secuencia, el fallo que deja fijo lo de delante, la
 * ayuda progresiva, el combo, la maestra, la remontada, el tiempo, el desempate y «Toda la clase».
 */
import { describe, expect, it, vi } from 'vitest';
import {
  BLOQUEO, CIERRE, brillaDe, duracionBien, duracionLeer, duracionModelo, huecosDe, nuevaPartidaPuzle, puedeComprobar,
  reducirPuzle, type AccionPuzle, type IndiceEquipo, type PartidaPuzle,
} from './puzle';
import { apuntarRecordPuzle, leerRecordPuzle } from './puzleAjustes';
import type { PalabraPuzle } from './puzlePiezas';

const palabra = (id: string, piezas: string[], o: Partial<PalabraPuzle> = {}): PalabraPuzle => ({
  id, tramos: ['p34'], foco: 'ortografia', firma: `${piezas.length}|x`, lengua: 'es', palabra: piezas.join(''), piezas,
  clase: 'silabas', gemelas: [], maestra: false, anagrama: false, trampa: false, definicion: 'def', ...o,
});

const ITEMS: PalabraPuzle[] = [
  palabra('queso', ['que', 'so'], { gemelas: [{ texto: 'ce', regla: 'qu', imita: 0, grupo: 0 }, { texto: 'sa', regla: 'vocal', imita: 1, grupo: 1 }] }),
  palabra('pato', ['pa', 'to'], { gemelas: [{ texto: 'po', regla: 'vocal', imita: 0, grupo: 0 }] }),
  palabra('mesa', ['me', 'sa'], { gemelas: [{ texto: 'mo', regla: 'vocal', imita: 0, grupo: 0 }] }),
  palabra('lobo', ['lo', 'bo'], { anagrama: true }),
  palabra('gato', ['ga', 'to'], { gemelas: [{ texto: 'go', regla: 'vocal', imita: 0, grupo: 0 }] }),
  palabra('rana', ['ra', 'na'], { gemelas: [{ texto: 're', regla: 'vocal', imita: 0, grupo: 0 }] }),
  palabra('casa', ['ca', 'sa'], { gemelas: [{ texto: 'co', regla: 'vocal', imita: 0, grupo: 0 }] }),
  palabra('vaca', ['va', 'ca'], { gemelas: [{ texto: 've', regla: 'vocal', imita: 0, grupo: 0 }] }),
];
const MAESTRAS: PalabraPuzle[] = [
  palabra('mariposa', ['ma', 'ri', 'po', 'sa'], { maestra: true, firma: '4|x', gemelas: [{ texto: 'pe', regla: 'vocal', imita: 2, grupo: 0 }] }),
  palabra('calabaza', ['ca', 'la', 'ba', 'za'], { maestra: true, firma: '4|x', gemelas: [{ texto: 'bo', regla: 'vocal', imita: 2, grupo: 0 }] }),
];

const nueva = (o: Partial<Parameters<typeof nuevaPartidaPuzle>[0]> = {}) => nuevaPartidaPuzle({
  tramo: 'p34', items: ITEMS, maestras: MAESTRAS, semilla: 7, objetivo: 6, minutos: 0, gemelas: 1, bordes: false,
  existe: w => ['bolo', 'pero'].includes(w), ...o,
});

const r = (p: PartidaPuzle, ...as: AccionPuzle[]) => as.reduce(reducirPuzle, p);
const tick = (p: PartidaPuzle, ms: number) => reducirPuzle(p, { tipo: 'tick', ahora: p.ahora + ms });

/** Monta bien la palabra del equipo (las buenas en orden) a partir de lo que ya está fijo. */
function montarBien(p: PartidaPuzle, i: IndiceEquipo): PartidaPuzle {
  const e = p.equipos[i];
  let q = p;
  for (let k = e.fijas; k < e.item!.piezas.length; k++) {
    const id = q.equipos[i].mesa.find(x => x.buena === k)!.id;
    q = r(q, { tipo: 'poner', equipo: i, pieza: id });
  }
  return q;
}
/** Monta mal: la primera gemela delante. */
function montarMal(p: PartidaPuzle, i: IndiceEquipo): PartidaPuzle {
  const e = p.equipos[i];
  const otra = e.mesa.find(x => x.buena < 0) ?? e.mesa.find(x => x.buena === 1)!;
  let q = r(p, { tipo: 'poner', equipo: i, pieza: otra.id });
  for (const x of e.mesa.filter(m => m.buena >= 0 && m.id !== otra.id)) q = r(q, { tipo: 'poner', equipo: i, pieza: x.id });
  return q;
}
/** Comprueba y deja pasar la lectura y lo que venga detrás. */
const comprobarYLeer = (p: PartidaPuzle, i: IndiceEquipo) => {
  const q = r(p, { tipo: 'comprobar', equipo: i });
  return tick(q, duracionLeer(q.equipos[i].leido.length) + 1);
};
const acertarPalabra = (p: PartidaPuzle, i: IndiceEquipo) => {
  const q = comprobarYLeer(montarBien(p, i), i);
  return tick(q, duracionBien(q.equipos[i].item!.piezas.length) + 1);
};

describe('la partida de Puzlabras', () => {
  it('empieza con una palabra por equipo, de la misma firma y distinta', () => {
    const p = nueva();
    const [a, b] = p.equipos.map(e => e.item!);
    expect(a.firma).toBe(b.firma);
    expect(a.id).not.toBe(b.id);
    expect(p.equipos.every(e => e.fase === 'montar' && e.tira.length === 0)).toBe(true);
  });

  it('montar no comprueba nada hasta «¡Ya está!»', () => {
    let p = nueva();
    p = montarMal(p, 0);
    expect(p.equipos[0].fase).toBe('montar');
    expect(p.eventos.some(e => e.tipo === 'fallo')).toBe(false);
    expect(puedeComprobar(p, 0)).toBe(true);
  });

  it('un acierto sin fallos va al marco con ★ y trae otra palabra', () => {
    let p = nueva();
    const id = p.equipos[0].item!.id;
    p = acertarPalabra(p, 0);
    expect(p.equipos[0].marco).toEqual([{ id, estrella: true, doble: false, maestra: false }]);
    expect(p.equipos[0].item!.id).not.toBe(id);
    expect(p.equipos[0].fase).toBe('montar');
  });

  it('un fallo deja fijo lo de delante, devuelve lo demás a la mesa y bloquea la mesa', () => {
    let p = nueva();
    const e0 = p.equipos[0];
    // La primera buena bien y, detrás, una gemela
    const b0 = e0.mesa.find(x => x.buena === 0)!.id;
    const gem = e0.mesa.find(x => x.buena < 0)!;
    p = r(p, { tipo: 'poner', equipo: 0, pieza: b0 }, { tipo: 'poner', equipo: 0, pieza: gem.id });
    p = comprobarYLeer(p, 0);
    const e = p.equipos[0];
    expect(e.fase).toBe('fallo');
    expect(e.veredicto!.k).toBe(1);
    expect(e.fijas).toBe(1);
    expect(e.tira).toEqual([b0]);
    // Bloqueada: no se puede tocar ni quitar lo fijo
    expect(r(p, { tipo: 'poner', equipo: 0, pieza: gem.id }).equipos[0].tira).toEqual([b0]);
    p = tick(p, BLOQUEO.p34 + 1);
    expect(p.equipos[0].fase).toBe('montar');
    expect(r(p, { tipo: 'quitar', equipo: 0, pieza: b0 }).equipos[0].tira).toEqual([b0]);
    // Al acertar después, sin ★
    p = acertarPalabra(p, 0);
    expect(p.equipos[0].marco[0].estrella).toBe(false);
  });

  it('la ayuda cuesta: el bloqueo crece, en el 2.º fallo solo las ranuras y, tras el modelado, no llena hueco', () => {
    let p = nueva();
    p = comprobarYLeer(montarMal(p, 0), 0);
    p = tick(p, BLOQUEO.p34 + 1);
    expect(p.equipos[0].fase).toBe('montar');
    p = comprobarYLeer(montarMal(p, 0), 0);
    // El segundo bloqueo es el doble
    p = tick(p, BLOQUEO.p34 + 1);
    expect(p.equipos[0].fase).toBe('fallo');
    p = tick(p, BLOQUEO.p34);
    expect(p.equipos[0].fase).toBe('montar');
    expect(p.equipos[0].ranuras).toBe(true);
    // Sin brillo: la pista de la pieza buena solo llega tras el modelado
    expect(brillaDe(p.equipos[0])).toBeNull();
    p = comprobarYLeer(montarMal(p, 0), 0);
    expect(p.equipos[0].fase).toBe('modelo');
    p = tick(p, duracionModelo(p.equipos[0].item!.piezas.length) + 1);
    expect(p.equipos[0].fase).toBe('montar');
    expect(p.equipos[0].tira).toEqual([]);
    const e = p.equipos[0];
    expect(brillaDe(e)).toBe(e.mesa.find(x => x.texto === e.item!.piezas[0])!.id);
    p = r(p, { tipo: 'poner', equipo: 0, pieza: brillaDe(e)! });
    expect(brillaDe(p.equipos[0])).toBeNull();
    p = comprobarYLeer(montarBien(p, 0), 0);
    expect(p.equipos[0].fase).toBe('bien');
    expect(p.equipos[0].sinHueco).toBe(true);
    expect(p.equipos[0].marco).toEqual([]);
    expect(p.eventos.some(x => x.tipo === 'repasada')).toBe(true);
  });

  it('con «Toda la clase», lo montado tras el modelado cuenta, sin ★', () => {
    let p = nueva({ solo: true });
    for (let k = 0; k < 3; k++) {
      p = comprobarYLeer(montarMal(p, 0), 0);
      p = tick(p, BLOQUEO.p34 * 3 + duracionModelo(4) + 1);
    }
    p = acertarPalabra(p, 0);
    expect(p.equipos[0].marco).toHaveLength(1);
    expect(p.equipos[0].marco[0].estrella).toBe(false);
  });

  it('«¡Ya está!» no gasta un intento con una sola pieza', () => {
    let p = nueva();
    p = r(p, { tipo: 'poner', equipo: 0, pieza: p.equipos[0].mesa[0].id });
    expect(puedeComprobar(p, 0)).toBe(false);
    expect(r(p, { tipo: 'comprobar', equipo: 0 })).toBe(p);
  });

  it('saltar: solo mientras se monta, y la palabra nueva llega con la mesa bloqueada', () => {
    let p = nueva();
    p = comprobarYLeer(montarMal(p, 0), 0);
    expect(p.equipos[0].fase).toBe('fallo');
    expect(r(p, { tipo: 'saltar', equipo: 0 })).toBe(p);
    p = tick(p, BLOQUEO.p34 + 1);
    const antes = p.equipos[0].item!.id;
    p = r(p, { tipo: 'saltar', equipo: 0 });
    expect(p.equipos[0].item!.id).not.toBe(antes);
    expect(p.equipos[0].fase).toBe('fallo');
    expect(p.equipos[0].veredicto).toBeNull();
    p = tick(p, BLOQUEO.p34 + 1);
    expect(p.equipos[0].fase).toBe('montar');
  });

  it('el combo: tres ★ seguidas y la siguiente vale dos huecos; la maestra es la última', () => {
    let p = nueva({ objetivo: 8 });
    for (let k = 0; k < 3; k++) p = acertarPalabra(p, 0);
    expect(p.equipos[0].vale2).toBe(true);
    expect(p.eventos.some(e => e.tipo === 'combo')).toBe(true);
    p = acertarPalabra(p, 0);
    expect(huecosDe(p.equipos[0])).toBe(5);
    expect(p.equipos[0].marco[3].doble).toBe(true);
    // Hasta el penúltimo hueco, y después la maestra
    while (huecosDe(p.equipos[0]) < 7) p = acertarPalabra(p, 0);
    expect(p.equipos[0].maestra).toBe(true);
    expect(p.equipos[0].item!.maestra).toBe(true);
    p = comprobarYLeer(montarBien(p, 0), 0);
    expect(p.fase).toBe('cierre');
    expect(p.ganador).toEqual([0]);
    p = tick(p, CIERRE + 1);
    expect(p.fase).toBe('fin');
  });

  it('el combo no promete lo que no cabe: sin sitio antes de la maestra, no hay combo', () => {
    let p = nueva({ objetivo: 4 });
    for (let k = 0; k < 3; k++) p = acertarPalabra(p, 0);
    expect(huecosDe(p.equipos[0])).toBe(3);
    expect(p.equipos[0].maestra).toBe(true);
    expect(p.equipos[0].vale2).toBe(false);
    expect(p.eventos.some(e => e.tipo === 'combo')).toBe(false);
  });

  it('en el desempate gana quien acabó antes de leer, aunque los dos acaben en el mismo fotograma; a la vez, los dos', () => {
    let p = nueva({ minutos: 1 });
    p = tick(p, 60_001);
    expect(p.fase).toBe('desempate');
    // El azul pulsa antes; el rojo, 100 ms después; el fotograma llega cuando los dos ya han leído
    let q = r(montarBien(montarBien(p, 0), 1), { tipo: 'comprobar', equipo: 1 });
    q = { ...q, ahora: q.ahora + 100 };
    q = r(q, { tipo: 'comprobar', equipo: 0 });
    q = tick(q, duracionLeer(4) + 1);
    expect(q.ganador).toEqual([1]);
    let z = r(montarBien(montarBien(p, 0), 1), { tipo: 'comprobar', equipo: 0 }, { tipo: 'comprobar', equipo: 1 });
    z = tick(z, duracionLeer(4) + 1);
    expect(z.ganador).toEqual([0, 1]);
  });

  it('lo comprobado antes del final cuenta: se termina de leer antes de cerrar', () => {
    let p = nueva({ minutos: 1 });
    p = tick(p, 59_900);
    p = r(montarBien(p, 0), { tipo: 'comprobar', equipo: 0 });
    p = tick(p, 200);
    expect(p.fase).toBe('juego');
    expect(p.equipos[0].fase).toBe('leer');
    // Ya no se toca nada
    expect(r(p, { tipo: 'poner', equipo: 1, pieza: p.equipos[1].mesa[0].id })).toBe(p);
    p = tick(p, duracionLeer(4));
    expect(p.ganador).toEqual([0]);
  });

  it('el récord de «Toda la clase»: más ★ o las mismas en menos tiempo', () => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) });
    expect(apuntarRecordPuzle('es|p34|largas|8', { estrellas: 5, ms: 90_000 })).toBeNull();
    expect(apuntarRecordPuzle('es|p34|largas|8', { estrellas: 5, ms: 95_000 })).toEqual({ estrellas: 5, ms: 90_000 });
    expect(leerRecordPuzle('es|p34|largas|8')).toEqual({ estrellas: 5, ms: 90_000 });
    apuntarRecordPuzle('es|p34|largas|8', { estrellas: 6, ms: 120_000 });
    expect(leerRecordPuzle('es|p34|largas|8')).toEqual({ estrellas: 6, ms: 120_000 });
    vi.unstubAllGlobals();
  });

  it('remontada: el que va 3 huecos por detrás recibe la siguiente con bordes', () => {
    let p = nueva({ objetivo: 10 });
    for (let k = 0; k < 3; k++) p = acertarPalabra(p, 0);
    // El azul salta su palabra: la siguiente llega con bordes
    p = r(p, { tipo: 'saltar', equipo: 1 });
    expect(p.equipos[1].remontada).toBe(true);
    expect(p.equipos[1].bordes).toBe(true);
    expect(p.equipos[0].bordes).toBe(false);
  });

  it('con tiempo: gana quien tenga más; con empate de huecos y ★, desempate de una palabra a la vez', () => {
    let p = nueva({ minutos: 1 });
    p = tick(p, 60_001);
    expect(p.fase).toBe('desempate');
    expect(p.desempate).toBe(1);
    expect(p.equipos[0].item!.firma).toBe(p.equipos[1].item!.firma);
    p = acertarPalabra(p, 1);
    expect(p.ganador).toEqual([1]);
  });

  it('gana el que lleva más huecos al acabar el tiempo', () => {
    let p = nueva({ minutos: 1 });
    p = acertarPalabra(p, 0);
    p = tick(p, 60_001);
    expect(p.ganador).toEqual([0]);
  });

  it('«Toda la clase»: un solo equipo, con el marco elegido', () => {
    const p = nueva({ solo: true, objetivo: 6 });
    expect(p.objetivo).toBe(6);
    expect(p.equipos[1].item).toBeNull();
    expect(r(p, { tipo: 'poner', equipo: 1, pieza: 0 })).toBe(p);
  });

  it('una palabra real que no es la de la pista es fallo y lo dice', () => {
    let p = nueva({ items: [ITEMS[3], { ...ITEMS[3], id: 'lobo2' }], gemelas: 0 });
    const e = p.equipos[0];
    const bo = e.mesa.find(x => x.texto === 'bo')!.id, lo = e.mesa.find(x => x.texto === 'lo')!.id;
    p = r(p, { tipo: 'poner', equipo: 0, pieza: bo }, { tipo: 'poner', equipo: 0, pieza: lo });
    p = comprobarYLeer(p, 0);
    expect(p.equipos[0].veredicto).toMatchObject({ bien: false, k: 0, regla: 'existe', otra: 'bolo' });
  });

  it('las piezas se meten entre otras y cambian de sitio; con ranuras no caben más', () => {
    let p = nueva({ tramo: 'p12' });
    const e = p.equipos[0];
    const [a, b] = [e.mesa.find(x => x.buena === 0)!.id, e.mesa.find(x => x.buena === 1)!.id];
    p = r(p, { tipo: 'poner', equipo: 0, pieza: b }, { tipo: 'poner', equipo: 0, pieza: a, en: 0 });
    expect(p.equipos[0].tira).toEqual([a, b]);
    expect(p.equipos[0].ranuras).toBe(true);
    const otra = e.mesa.find(x => x.buena < 0);
    if (otra) expect(r(p, { tipo: 'poner', equipo: 0, pieza: otra.id }).equipos[0].tira).toEqual([a, b]);
    p = r(p, { tipo: 'poner', equipo: 0, pieza: b, en: 0 });
    expect(p.equipos[0].tira).toEqual([b, a]);
  });
});
