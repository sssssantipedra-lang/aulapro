/**
 * La partida de «El ahorcado» de un jugador (`ahorcado.ts`, rehecha el 4-12-2026), sus ajustes (`ahorcadoAjustes.ts`)
 * y lo que la pantalla calcula (`ahorcadoVista.ts`): las letras con tilde, diéresis, ñ, ç, l·l, apóstrofos y espacios;
 * los fallos y los trazos de la horca con 6, 8 y 10; «Resolver» bien y mal; «Pista»; la palabra escrita a mano y su
 * pista; el modo de la definición sin repetir palabras y su final; el aviso del lector de pantalla; y el
 * determinismo con la semilla. Las reglas se prueban con un banco pequeño escrito aquí y, al final, con los de verdad.
 */
import { describe, expect, it } from 'vitest';
import {
  FALLOS_PERMITIDOS, MAX_LETRAS_ESCRITA, TEXTOS_AVISO_AHORCADO, TRAZOS, avisoDeEvento, casillasDe, dadosDePartida,
  dificilesDePartida, enJuego, esLaPalabra, estadoTecla, eventosDesde, fallosQueQuedan, letraDeTeclado, letrasQueFaltan,
  maxPistasDeLetra, nuevaPartidaAhorcado, pistasQueQuedan, puedePista, reducirAhorcado, repasoDe, trazosDe,
  trazosIniciales, validarPalabraEscrita, validarPistaEscrita, type AccionAhorcado, type OpcionesAhorcado, type PartidaAhorcado,
} from './ahorcado';
import {
  CLAVE_FALLOS_AHORCADO, TRAMOS_AHORCADO, defAhorcado, fallosDePartida, idiomaPartidaAhorcado, lenguaAppAhorcado,
  lenguaDeArea, lenguaInicialAhorcado, modoDeAjustesAhorcado, opcionesDeAjustes,
} from './ahorcadoAjustes';
import { LIENZO_HORCA, SILABAS_H_INTERCALADA, TRAZOS_HORCA, conDibujo, enLetra, lecturaDeCasillas, longitudTrazo, silabasDe } from './ahorcadoVista';
import { MEZCLA, propiasDe, sanearAjustes } from './ajustes';
import { itemsDe } from './bancos';
import { bancoAhorcado } from './bancos/ahorcado';
import { TRAMOS, type Tramo } from './tramos';
import {
  TECLADO, firmaAhorcado, idAhorcado, letraBase, letrasDe, type CategoriaAhorcado, type EntradaAhorcado, type LenguaAhorcado,
} from './bancos/ahorcado/tipos';

/* ── Las piezas de las pruebas ── */

const entrada = (lengua: LenguaAhorcado, tramo: Tramo, palabra: string, o: Partial<EntradaAhorcado> = {}): EntradaAhorcado => ({
  id: idAhorcado(lengua, tramo, palabra), tramos: [tramo], foco: 'vocabulario', firma: firmaAhorcado(palabra), lengua, tramo,
  palabra, categoria: 'animal' as CategoriaAhorcado, definicion: 'Una definición de prueba.', dibujo: null, regla: null, ojo: false, ...o,
});

const haz = (p: PartidaAhorcado, ...as: AccionAhorcado[]): PartidaAhorcado => as.reduce(reducirAhorcado, p);
const letras = (p: PartidaAhorcado, ...ts: string[]): PartidaAhorcado => haz(p, ...ts.map(tecla => ({ tipo: 'letra', tecla }) as const));

/** Una partida de la escrita ya con su palabra en juego. */
function escrita(palabra: string, o: Partial<OpcionesAhorcado> & { pista?: string } = {}): PartidaAhorcado {
  const p = nuevaPartidaAhorcado({ modo: 'escrita', lengua: 'es', tramo: 'p34', fallosPermitidos: 8, semilla: 7, ...o });
  return haz(p, { tipo: 'nuevaPalabraEscrita', palabra, pista: o.pista });
}

/** Una partida de la definición con un banco pequeño. */
function definicion(palabras: string[], o: Partial<OpcionesAhorcado> = {}): PartidaAhorcado {
  const lengua = o.lengua ?? 'es';
  return nuevaPartidaAhorcado({
    modo: 'definicion', lengua, tramo: 'p34', fallosPermitidos: 8, semilla: 11, palabras: 3,
    items: palabras.map(w => entrada(lengua, 'p34', w)), ...o,
  });
}

/** Una letra del teclado que no está en la palabra en juego y no se ha dicho. */
const letraQueNoEsta = (p: PartidaAhorcado): string =>
  TECLADO[p.lengua].find(t => !letrasDe(p.actual!.palabra).includes(t) && estadoTecla(p, t) === 'libre')!;

/** Acierta la palabra en juego letra a letra. */
const acertar = (p: PartidaAhorcado): PartidaAhorcado => letras(p, ...letrasQueFaltan(p));

/** Pierde la palabra en juego con letras que no están. */
function perder(p: PartidaAhorcado): PartidaAhorcado {
  let q = p;
  while (enJuego(q)) q = letras(q, letraQueNoEsta(q));
  return q;
}

const visible = (p: PartidaAhorcado): string => casillasDe(p).map(c => (c.visible ? c.char : '_')).join('');

/* ── Las letras ── */

describe('las letras de cada lengua', () => {
  it('letraBase pliega tildes y diéresis, y la ñ y la ç son teclas propias', () => {
    expect(['á', 'à', 'ä', 'A'].map(letraBase)).toEqual(['A', 'A', 'A', 'A']);
    expect(['ü', 'ú', 'ï', 'í'].map(letraBase)).toEqual(['U', 'U', 'I', 'I']);
    expect(letraBase('ñ')).toBe('Ñ');
    expect(letraBase('ç')).toBe('Ç');
    for (const c of [' ', '-', '\'', '’', '·']) expect(letraBase(c)).toBeNull();
  });

  it('una letra descubre todas sus casillas, también con tilde o diéresis, y se ven con su tilde', () => {
    let p = escrita('cigüeña');
    expect(visible(p)).toBe('_______');
    p = letras(p, 'U');
    expect(visible(p)).toBe('___ü___');
    p = letras(p, 'Ñ');
    expect(visible(p)).toBe('___ü_ñ_');
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'acierto', tecla: 'Ñ', cuantas: 1 });
    p = letras(p, 'A');
    expect(visible(p)).toBe('___ü_ña');
    const q = letras(escrita('plátano'), 'A');
    expect(visible(q)).toBe('__á_a__');
    expect(q.eventos.at(-1)).toMatchObject({ tipo: 'acierto', tecla: 'A', cuantas: 2 });
  });

  it('en valenciano, el punt volat sale solo y la L descubre las dos eles de «col·legi»; la Ç es una tecla', () => {
    let p = escrita('col·legi', { lengua: 'va' });
    expect(visible(p)).toBe('___·____');
    p = letras(p, 'L');
    expect(visible(p)).toBe('__l·l___');
    expect(p.eventos.at(-1)).toMatchObject({ cuantas: 2 });
    p = letras(escrita('plaça', { lengua: 'va' }), 'Ç');
    expect(visible(p)).toBe('___ç_');
    // La Ç no es del teclado castellano: no hace nada
    const es = escrita('casa');
    expect(letras(es, 'Ç')).toBe(es);
  });

  it('el espacio, el guion y el apóstrofo salen solos', () => {
    expect(visible(escrita('ice cream', { lengua: 'en' }))).toBe('___ _____');
    expect(visible(escrita('rat-penat', { lengua: 'va' }))).toBe('___-_____');
    expect(visible(escrita("o'clock", { lengua: 'en' }))).toBe("_'_____");
    expect(visible(escrita("l'aigua", { lengua: 'va' }))).toBe("_'_____");
  });

  it('el teclado del ordenador: «á» y la A dan la A; la Ñ solo en castellano y la Ç solo en valenciano', () => {
    expect(letraDeTeclado('es', 'á')).toBe('A');
    expect(letraDeTeclado('es', 'a')).toBe('A');
    expect(letraDeTeclado('es', 'ñ')).toBe('Ñ');
    expect(letraDeTeclado('va', 'ñ')).toBeNull();
    expect(letraDeTeclado('va', 'ç')).toBe('Ç');
    expect(letraDeTeclado('en', 'ç')).toBeNull();
    expect(letraDeTeclado('es', 'Enter')).toBeNull();
    expect(letraDeTeclado('es', '1')).toBeNull();
  });

  it('el estado de cada tecla: libre, está o no está; una letra ya dicha no hace nada', () => {
    let p = letras(escrita('gato'), 'A', 'Z');
    expect(estadoTecla(p, 'A')).toBe('esta');
    expect(estadoTecla(p, 'Z')).toBe('noEsta');
    expect(estadoTecla(p, 'G')).toBe('libre');
    expect(letras(p, 'A')).toBe(p);
    expect(letras(p, 'Z')).toBe(p);
    p = letras(p, 'z'); // en minúscula, la misma tecla
    expect(p.fallos).toBe(1);
  });
});

/* ── Los fallos y la horca ── */

describe('los fallos y los trazos de la horca', () => {
  it(`la horca tiene ${TRAZOS} trazos y se empieza con los que no son fallos`, () => {
    expect(TRAZOS).toBe(11);
    expect(FALLOS_PERMITIDOS).toEqual([6, 8, 10]);
    expect(trazosIniciales(6)).toBe(5);
    expect(trazosIniciales(8)).toBe(3);
    expect(trazosIniciales(10)).toBe(1);
    expect(TRAZOS_HORCA).toHaveLength(TRAZOS);
    expect(TRAZOS_HORCA.map(t => t.id)).toEqual([
      'base', 'poste', 'viga', 'refuerzo', 'cuerda', 'cabeza', 'cuerpo', 'brazoIzquierdo', 'brazoDerecho', 'piernaIzquierda', 'piernaDerecha',
    ]);
    for (const t of TRAZOS_HORCA) {
      expect(longitudTrazo(t)).toBeGreaterThan(0);
      const xs = t.tipo === 'linea' ? [t.x1, t.x2] : [t.cx - t.r, t.cx + t.r];
      const ys = t.tipo === 'linea' ? [t.y1, t.y2] : [t.cy - t.r, t.cy + t.r];
      for (const x of xs) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(LIENZO_HORCA.ancho); }
      for (const y of ys) { expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(LIENZO_HORCA.alto); }
    }
  });

  for (const n of [6, 8, 10]) {
    it(`con ${n} fallos permitidos: cada fallo añade un trazo y con el último la palabra se pierde`, () => {
      let p = escrita('gato', { fallosPermitidos: n });
      expect(trazosDe(p)).toBe(TRAZOS - n);
      expect(fallosQueQuedan(p)).toBe(n);
      p = letras(p, 'A'); // está: ni trazo ni fallo
      expect(trazosDe(p)).toBe(TRAZOS - n);
      for (let k = 1; k <= n; k++) {
        expect(p.estado).toBe('jugando');
        p = letras(p, letraQueNoEsta(p));
        expect(trazosDe(p)).toBe(TRAZOS - n + k);
        expect(fallosQueQuedan(p)).toBe(n - k);
      }
      expect(trazosDe(p)).toBe(TRAZOS);
      expect(p.estado).toBe('perdida');
      expect(p.eventos.slice(-2).map(e => e.tipo)).toEqual(['fallo', 'perdida']);
      expect(p.eventos.at(-2)).toMatchObject({ quedan: 0 });
      expect(p).toMatchObject({ acertadas: 0, jugadas: 1 });
      // Perdida, todo se ve y se sabe lo que faltaba; ya no se puede tocar nada
      expect(casillasDe(p).every(c => c.visible)).toBe(true);
      expect(casillasDe(p).filter(c => !c.descubierta).map(c => c.char).join('')).toBe('gto');
      expect(letras(p, 'G')).toBe(p);
      expect(haz(p, { tipo: 'pista' })).toBe(p);
      expect(haz(p, { tipo: 'resolver', texto: 'gato' })).toBe(p);
    });
  }

  it('acertar todas las letras acierta la palabra: al marcador y al historial', () => {
    const p = acertar(letras(escrita('gato'), 'Z'));
    expect(p.estado).toBe('acertada');
    expect(p).toMatchObject({ acertadas: 1, jugadas: 1 });
    expect(p.historial[0]).toMatchObject({ acertada: true, conResolver: false, noEstan: ['Z'], fallos: 1, pistas: 0 });
    expect(p.eventos.at(-1)!.tipo).toBe('acertada');
  });
});

/* ── «Resolver» ── */

describe('«Resolver»', () => {
  it('bien, se acierta, sin mirar tildes, mayúsculas, espacios ni guiones', () => {
    expect(esLaPalabra('CIGUEÑA', 'cigüeña')).toBe(true);
    expect(esLaPalabra('cigüeña', 'cigüeña')).toBe(true);
    expect(esLaPalabra('ciguena', 'cigüeña')).toBe(false);
    expect(esLaPalabra('ice-cream', 'ice cream')).toBe(true);
    expect(esLaPalabra('col·legi', 'col·legi')).toBe(true);
    expect(esLaPalabra('collegi', 'col·legi')).toBe(true);
    // La ela geminada como se escribe sin teclado catalán: «l.l» o la «ŀ» de un carácter (la que acepta la palabra escrita)
    expect(esLaPalabra('col.legi', 'col·legi')).toBe(true);
    expect(esLaPalabra('COL.LEGI', 'col·legi')).toBe(true);
    expect(esLaPalabra('coŀlegi', 'col·legi')).toBe(true);
    expect(esLaPalabra('COĿLEGI', 'col·legi')).toBe(true);
    expect(esLaPalabra('col•legi', 'col·legi')).toBe(true);
    expect(esLaPalabra('co.legi', 'col·legi')).toBe(false);
    expect(esLaPalabra('gato1', 'gato')).toBe(false);
    expect(esLaPalabra('gat', 'gato')).toBe(false);
    expect(esLaPalabra('', 'gato')).toBe(false);
    const p = haz(escrita('cigüeña'), { tipo: 'resolver', texto: '  Cigueña ' });
    expect(p.estado).toBe('acertada');
    expect(p.historial[0]).toMatchObject({ acertada: true, conResolver: true });
    expect(casillasDe(p).filter(c => !c.descubierta)).toHaveLength(7);
  });

  it('mal, un trazo más (uno, no dos); vacío, nada', () => {
    let p = escrita('gato');
    expect(haz(p, { tipo: 'resolver', texto: '   ' })).toBe(p);
    p = haz(p, { tipo: 'resolver', texto: 'pato' });
    expect(p.estado).toBe('jugando');
    expect(p.fallos).toBe(1);
    expect(trazosDe(p)).toBe(trazosIniciales(8) + 1);
    expect(p.intentos).toEqual(['pato']);
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'resolverMal', quedan: 7 });
  });

  it('un «Resolver» fallado con el último fallo pierde la palabra', () => {
    let p = escrita('gato', { fallosPermitidos: 6 });
    for (let k = 0; k < 5; k++) p = letras(p, letraQueNoEsta(p));
    p = haz(p, { tipo: 'resolver', texto: 'pato' });
    expect(p.estado).toBe('perdida');
    expect(trazosDe(p)).toBe(TRAZOS);
  });
});

/* ── «Pista» ── */

describe('«Pista»', () => {
  it('descubre una letra entera que aún no estaba, sin trazo, y se cuenta', () => {
    let p = letras(escrita('ballena'), 'B');
    const antes = trazosDe(p);
    p = haz(p, { tipo: 'pista' });
    const ev = p.eventos.at(-1)!;
    expect(ev.tipo).toBe('pistaLetra');
    expect(['A', 'L', 'E', 'N']).toContain(ev.tecla);
    expect(ev.cuantas).toBe(letrasDe('ballena').filter(x => x === ev.tecla).length);
    expect(casillasDe(p).filter(c => c.tecla === ev.tecla).every(c => c.visible)).toBe(true);
    expect(estadoTecla(p, ev.tecla!)).toBe('esta');
    expect(trazosDe(p)).toBe(antes);
    expect(p.fallos).toBe(0);
    expect(p.pistas).toBe(1);
    // La letra de la pista ya no se puede decir
    expect(letras(p, ev.tecla!)).toBe(p);
    p = acertar(p);
    expect(p.historial[0]).toMatchObject({ acertada: true, pistas: 1 });
  });

  it('como mucho una letra por cada tres distintas (y al menos una), y nunca la última que falta', () => {
    expect(maxPistasDeLetra('gato')).toBe(1); // 4 distintas
    expect(maxPistasDeLetra('ballena')).toBe(1); // B A L E N: 5
    expect(maxPistasDeLetra('murciélago')).toBe(3); // M U R C I E L A G O: 10
    expect(maxPistasDeLetra('aa')).toBe(1);
    // «murciélago»: tres pistas y ya no quedan
    let p = escrita('murciélago');
    expect(pistasQueQuedan(p)).toBe(3);
    p = haz(p, { tipo: 'pista' }, { tipo: 'pista' }, { tipo: 'pista' });
    expect(p.porPista).toHaveLength(3);
    expect(puedePista(p)).toBe(false);
    expect(haz(p, { tipo: 'pista' })).toBe(p);
    // Con una sola letra por descubrir, ninguna pista (sería la última)
    let q = letras(escrita('murciélago'), 'M', 'U', 'R', 'C', 'I', 'E', 'L', 'A', 'G');
    expect(letrasQueFaltan(q)).toEqual(['O']);
    expect(puedePista(q)).toBe(false);
    expect(haz(q, { tipo: 'pista' })).toBe(q);
    // «aa»: una sola letra distinta, nunca hay pista
    q = escrita('aa');
    expect(puedePista(q)).toBe(false);
  });

  it('en cientos de palabras, la pista nunca resuelve la palabra ni pasa del límite', () => {
    for (const w of ['gato', 'mariposa', 'cigüeña', 'murciélago', 'ice cream', 'hipopótamo', 'ferrocarril', 'oso']) {
      for (let s = 1; s <= 40; s++) {
        let p = escrita(w, { semilla: s });
        for (let k = 0; k < 10; k++) p = haz(p, { tipo: 'pista' });
        expect(p.estado, `${w} ${s}`).toBe('jugando');
        expect(letrasQueFaltan(p).length, `${w} ${s}`).toBeGreaterThanOrEqual(1);
        expect(p.porPista.length).toBeLessThanOrEqual(maxPistasDeLetra(w));
        expect(new Set(p.porPista).size).toBe(p.porPista.length);
      }
    }
  });

  it('en la escrita, la primera enseña la pista de texto y las siguientes, letras', () => {
    let p = escrita('murciélago', { pista: '  Vuela de noche  ' });
    expect(p.actual!.pistaTexto).toBe('Vuela de noche');
    expect(pistasQueQuedan(p)).toBe(4);
    p = haz(p, { tipo: 'pista' });
    expect(p).toMatchObject({ pistaTextoVista: true, pistas: 1, porPista: [] });
    expect(p.eventos.at(-1)!.tipo).toBe('pistaTexto');
    expect(avisoDeEvento(p.eventos.at(-1)!, p.actual!.pistaTexto)).toEqual({ texto: 'Pista: {pista}', vars: { pista: 'Vuela de noche' } });
    p = haz(p, { tipo: 'pista' });
    expect(p.eventos.at(-1)!.tipo).toBe('pistaLetra');
    expect(p).toMatchObject({ pistas: 2 });
    expect(p.porPista).toHaveLength(1);
  });

  it('la pista que lleva la palabra no se guarda (y la palabra empieza igual)', () => {
    const p = escrita('gato', { pista: 'Un GATO pequeño' });
    expect(p.actual!.palabra).toBe('gato');
    expect(p.actual!.pistaTexto).toBeNull();
  });

  it('con la misma semilla, la misma pista; con otra, puede ser otra', () => {
    const a = haz(escrita('murciélago', { semilla: 3 }), { tipo: 'pista' }, { tipo: 'pista' });
    const b = haz(escrita('murciélago', { semilla: 3 }), { tipo: 'pista' }, { tipo: 'pista' });
    expect(a.porPista).toEqual(b.porPista);
    const distintas = new Set(Array.from({ length: 20 }, (_, s) => haz(escrita('murciélago', { semilla: s }), { tipo: 'pista' }).porPista[0]));
    expect(distintas.size).toBeGreaterThan(2);
  });
});

/* ── La palabra escrita a mano ── */

describe('la palabra escrita a mano', () => {
  it('vale con letras de su teclado, tildes y diéresis, y se guarda en minúscula y sin espacios en los extremos', () => {
    expect(validarPalabraEscrita('  Cigüeña ', 'es')).toEqual({ ok: true, palabra: 'cigüeña' });
    expect(validarPalabraEscrita('CAMIÓN', 'es')).toEqual({ ok: true, palabra: 'camión' });
    expect(validarPalabraEscrita('ice   cream', 'en')).toEqual({ ok: true, palabra: 'ice cream' });
    expect(validarPalabraEscrita("o'clock", 'en')).toEqual({ ok: true, palabra: "o'clock" });
    expect(validarPalabraEscrita('rat-penat', 'va')).toEqual({ ok: true, palabra: 'rat-penat' });
    expect(validarPalabraEscrita('col·legi', 'va')).toEqual({ ok: true, palabra: 'col·legi' });
    expect(validarPalabraEscrita('col.legi', 'va')).toEqual({ ok: true, palabra: 'col·legi' });
    expect(validarPalabraEscrita('coŀlegi', 'va')).toEqual({ ok: true, palabra: 'col·legi' });
    // Lo que la palabra escrita da por bueno, «Resolver» también
    for (const x of ['col.legi', 'coŀlegi', 'col·legi', 'collegi']) expect(esLaPalabra(x, 'col·legi'), x).toBe(true);
    // En castellano, el punto no se lee como punt volat
    expect(validarPalabraEscrita('col.legio', 'es')).toEqual({ ok: false, motivo: 'simbolo', caracter: '.' });
    expect(validarPalabraEscrita('plaça', 'va')).toEqual({ ok: true, palabra: 'plaça' });
    expect(validarPalabraEscrita('pingüí', 'va')).toEqual({ ok: true, palabra: 'pingüí' });
    expect(validarPalabraEscrita('sí', 'es')).toEqual({ ok: true, palabra: 'sí' });
  });

  it('no vale vacía, de una letra, con cifras, con letras de otro teclado, con signos o demasiado larga', () => {
    expect(validarPalabraEscrita('', 'es')).toEqual({ ok: false, motivo: 'vacia' });
    expect(validarPalabraEscrita('    ', 'es')).toEqual({ ok: false, motivo: 'vacia' });
    expect(validarPalabraEscrita('a', 'es')).toEqual({ ok: false, motivo: 'corta' });
    expect(validarPalabraEscrita('Á', 'es')).toEqual({ ok: false, motivo: 'corta' });
    expect(validarPalabraEscrita('gato3', 'es')).toEqual({ ok: false, motivo: 'numero', caracter: '3' });
    expect(validarPalabraEscrita('niño', 'en')).toEqual({ ok: false, motivo: 'otroTeclado', caracter: 'ñ' });
    expect(validarPalabraEscrita('niño', 'va')).toEqual({ ok: false, motivo: 'otroTeclado', caracter: 'ñ' });
    expect(validarPalabraEscrita('plaça', 'es')).toEqual({ ok: false, motivo: 'otroTeclado', caracter: 'ç' });
    expect(validarPalabraEscrita('straße', 'en')).toEqual({ ok: false, motivo: 'otroTeclado', caracter: 'ß' });
    expect(validarPalabraEscrita('γάτα', 'es')).toEqual({ ok: false, motivo: 'otroTeclado', caracter: 'γ' });
    expect(validarPalabraEscrita('gato!', 'es')).toEqual({ ok: false, motivo: 'simbolo', caracter: '!' });
    expect(validarPalabraEscrita('¿qué?', 'es')).toEqual({ ok: false, motivo: 'simbolo', caracter: '¿' });
    expect(validarPalabraEscrita('a'.repeat(MAX_LETRAS_ESCRITA), 'es')).toMatchObject({ ok: true });
    expect(validarPalabraEscrita('a'.repeat(MAX_LETRAS_ESCRITA + 1), 'es')).toEqual({ ok: false, motivo: 'larga' });
    expect(validarPalabraEscrita('-gato', 'es')).toEqual({ ok: false, motivo: 'separadores' });
    expect(validarPalabraEscrita('gato-', 'es')).toEqual({ ok: false, motivo: 'separadores' });
    expect(validarPalabraEscrita('ga--to', 'es')).toEqual({ ok: false, motivo: 'separadores' });
    expect(validarPalabraEscrita("ga -to", 'es')).toEqual({ ok: false, motivo: 'separadores' });
    expect(validarPalabraEscrita('co·legi', 'va')).toEqual({ ok: false, motivo: 'puntVolat' });
    expect(validarPalabraEscrita('gat.to', 'es')).toEqual({ ok: false, motivo: 'simbolo', caracter: '.' });
  });

  it('la pista opcional: vacía es ninguna; larga o con la palabra dentro, no vale', () => {
    expect(validarPistaEscrita('   ', 'gato')).toEqual({ ok: true, pista: null });
    expect(validarPistaEscrita(undefined, 'gato')).toEqual({ ok: true, pista: null });
    expect(validarPistaEscrita(' Animal que maúlla ', 'gato')).toEqual({ ok: true, pista: 'Animal que maúlla' });
    expect(validarPistaEscrita('x'.repeat(121), 'gato')).toEqual({ ok: false, motivo: 'larga' });
    expect(validarPistaEscrita('Es un gato.', 'gato')).toEqual({ ok: false, motivo: 'contienePalabra' });
    expect(validarPistaEscrita('Ave: CIGUEÑA blanca', 'cigüeña')).toEqual({ ok: false, motivo: 'contienePalabra' });
    // Que la palabra aparezca dentro de otra no la delata
    expect(validarPistaEscrita('Pasos largos', 'sol')).toEqual({ ok: true, pista: 'Pasos largos' });
  });

  it('la pista tampoco puede llevar la palabra en plural, de su familia, deletreada, en sílabas, junta ni sin su artículo', () => {
    const no = { ok: false, motivo: 'contienePalabra' };
    // En plural o de su familia
    expect(validarPistaEscrita('Tiene muchos gatos', 'gato')).toEqual(no);
    expect(validarPistaEscrita('Un gatito', 'gato')).toEqual(no);
    expect(validarPistaEscrita('las mariposas vuelan', 'mariposa')).toEqual(no);
    expect(validarPistaEscrita('Una mariposilla', 'mariposa')).toEqual(no);
    expect(validarPistaEscrita('Una casita', 'casa')).toEqual(no);
    expect(validarPistaEscrita('Hay girasoles', 'sol')).toEqual(no);
    // Deletreada o en sílabas
    expect(validarPistaEscrita('Se escribe G-A-T-O', 'gato')).toEqual(no);
    expect(validarPistaEscrita('g a t o', 'gato')).toEqual(no);
    expect(validarPistaEscrita('empieza por ga-to', 'gato')).toEqual(no);
    expect(validarPistaEscrita('ma-ri-po-sa', 'mariposa')).toEqual(no);
    expect(validarPistaEscrita('S-O-L', 'sol')).toEqual(no);
    // Junta o sin el artículo apostrofado
    expect(validarPistaEscrita('icecream', 'ice cream')).toEqual(no);
    expect(validarPistaEscrita('Bec aigua', "l'aigua")).toEqual(no);
    expect(validarPistaEscrita("Un anell d'or", 'or')).toEqual(no);
    // Lo que no la delata sigue valiendo
    for (const [pista, palabra] of [
      ['es olvido', 'sol'], ['Pasos largos', 'sol'], ['Animal que maúlla', 'gato'], ['Un caso difícil', 'casa'],
      ['Lleva casco', 'casa'], ['El primer día de la semana: lunes', 'luna'], ['Pan con tomate', 'pa'], ['Vuela de flor en flor', 'mariposa'],
      ['La bebem cada dia', "l'aigua"],
    ] as const) expect(validarPistaEscrita(pista, palabra), `${pista} / ${palabra}`).toEqual({ ok: true, pista });
  });

  it('empieza en «Escribe la palabra secreta»; una palabra que no vale no hace nada; «Otra palabra» vuelve a escribir', () => {
    let p = nuevaPartidaAhorcado({ modo: 'escrita', lengua: 'es', tramo: 'p34', fallosPermitidos: 8, semilla: 1 });
    expect(p).toMatchObject({ fase: 'escribir', actual: null, objetivo: null, numero: 0 });
    expect(haz(p, { tipo: 'letra', tecla: 'A' })).toBe(p);
    expect(haz(p, { tipo: 'siguiente' })).toBe(p);
    expect(haz(p, { tipo: 'nuevaPalabraEscrita', palabra: 'g4to' })).toBe(p);
    p = haz(p, { tipo: 'nuevaPalabraEscrita', palabra: 'Gato', pista: 'Maúlla' });
    expect(p).toMatchObject({ fase: 'juego', numero: 1, estado: 'jugando' });
    expect(p.actual).toEqual({ id: 'escrita-1', palabra: 'gato', entrada: null, pistaTexto: 'Maúlla' });
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'nueva', cuantas: 4 });
    // Mientras se juega, no se escribe otra
    expect(haz(p, { tipo: 'nuevaPalabraEscrita', palabra: 'perro' })).toBe(p);
    // A medias, «siguiente» no hace nada
    expect(haz(p, { tipo: 'siguiente' })).toBe(p);
    p = acertar(p);
    p = haz(p, { tipo: 'siguiente' });
    expect(p).toMatchObject({ fase: 'escribir', actual: null, acertadas: 1, jugadas: 1 });
    p = perder(haz(p, { tipo: 'nuevaPalabraEscrita', palabra: 'perro' }));
    expect(p).toMatchObject({ numero: 2, acertadas: 1, jugadas: 2 });
    expect(p.actual!.id).toBe('escrita-2');
    // En la escrita no hay final
    p = haz(p, { tipo: 'siguiente' });
    expect(p.fase).toBe('escribir');
    expect(dadosDePartida(p)).toEqual([]);
    expect(dificilesDePartida(p)).toEqual([]);
    expect(repasoDe(p).map(r => r.palabra.palabra)).toEqual(['perro']);
    // «Jugar otra vez»: el marcador a cero
    p = haz(p, { tipo: 'reiniciar', semilla: 9 });
    expect(p).toMatchObject({ fase: 'escribir', acertadas: 0, jugadas: 0, historial: [] });
  });
});

/* ── El modo de la definición ── */

describe('el modo de la definición', () => {
  it('empieza con la primera palabra en juego, sin repetir en la partida, y acaba con el marcador', () => {
    let p = definicion(['gato', 'pato', 'mesa', 'lobo'], { palabras: 3 });
    expect(p).toMatchObject({ fase: 'juego', numero: 1, objetivo: 3 });
    expect(p.actual!.entrada).not.toBeNull();
    expect(p.actual!.pistaTexto).toBeNull();
    const vistas: string[] = [];
    vistas.push(p.actual!.palabra);
    p = haz(acertar(p), { tipo: 'siguiente' });
    vistas.push(p.actual!.palabra);
    p = haz(perder(p), { tipo: 'siguiente' });
    vistas.push(p.actual!.palabra);
    expect(new Set(vistas).size).toBe(3);
    p = acertar(letras(p, letraQueNoEsta(p)));
    expect(p.numero).toBe(3);
    p = haz(p, { tipo: 'siguiente' });
    expect(p).toMatchObject({ fase: 'fin', acertadas: 2, jugadas: 3 });
    expect(p.eventos.at(-1)!.tipo).toBe('fin');
    expect(haz(p, { tipo: 'siguiente' })).toBe(p);
    expect(dadosDePartida(p)).toHaveLength(3);
    expect(dificilesDePartida(p)).toEqual([p.historial[1].palabra.id]);
    // El repaso: la perdida primero y después la acertada con fallos; la acertada limpia no sale
    const rep = repasoDe(p);
    expect(rep.map(r => r.palabra.palabra)).toEqual([vistas[1], vistas[2]]);
    expect(rep[1].noEstan).toHaveLength(1);
  });

  it('nunca repite una palabra en la partida mientras el banco tenga', () => {
    const banco = ['gato', 'pato', 'mesa', 'lobo', 'casa', 'vaca', 'perro', 'barco', 'piano', 'nieve'];
    for (let s = 1; s <= 30; s++) {
      let p = definicion(banco, { palabras: 10, semilla: s });
      const vistas = [p.actual!.id];
      while (p.fase !== 'fin') {
        p = haz(acertar(p), { tipo: 'siguiente' });
        if (p.fase === 'juego') vistas.push(p.actual!.id);
      }
      expect(new Set(vistas).size, `semilla ${s}`).toBe(10);
    }
  });

  it('«Jugar otra vez» evita las palabras de la partida anterior', () => {
    let p = definicion(['gato', 'pato', 'mesa', 'lobo', 'casa', 'vaca'], { palabras: 3 });
    const antes: string[] = [];
    while (p.fase !== 'fin') { antes.push(p.actual!.id); p = haz(acertar(p), { tipo: 'siguiente' }); }
    p = haz(p, { tipo: 'reiniciar', semilla: 5 });
    expect(p).toMatchObject({ fase: 'juego', numero: 1, acertadas: 0, jugadas: 0, objetivo: 3 });
    const despues: string[] = [];
    while (p.fase !== 'fin') { despues.push(p.actual!.id); p = haz(acertar(p), { tipo: 'siguiente' }); }
    expect(despues.filter(id => antes.includes(id))).toEqual([]);
  });

  it('sin palabras, la partida acaba sin jugar', () => {
    const p = definicion([]);
    expect(p).toMatchObject({ fase: 'fin', actual: null, jugadas: 0 });
  });

  it('con la misma semilla, la misma partida; con otra, otro orden', () => {
    const jugar = (s: number) => {
      let p = definicion(['gato', 'pato', 'mesa', 'lobo', 'casa', 'vaca', 'perro', 'barco'], { palabras: 5, semilla: s });
      const orden: string[] = [];
      while (p.fase !== 'fin') { orden.push(p.actual!.palabra); p = haz(p, { tipo: 'pista' }); p = haz(acertar(p), { tipo: 'siguiente' }); }
      return { orden, p };
    };
    const a = jugar(42), b = jugar(42);
    expect(a.orden).toEqual(b.orden);
    expect(a.p).toEqual(b.p);
    const ordenes = new Set(Array.from({ length: 10 }, (_, s) => jugar(s).orden.join(',')));
    expect(ordenes.size).toBeGreaterThan(1);
  });
});

/* ── El aviso del lector de pantalla ── */

describe('el aviso del lector de pantalla', () => {
  it('dice la letra, cuántas veces y los fallos que quedan, en singular y en plural', () => {
    expect(avisoDeEvento({ n: 1, tipo: 'acierto', tecla: 'E', cuantas: 2 })).toEqual({ texto: 'La {letra} está, {n} veces.', vars: { letra: 'E', n: 2 } });
    expect(avisoDeEvento({ n: 1, tipo: 'acierto', tecla: 'E', cuantas: 1 })).toEqual({ texto: 'La {letra} está.', vars: { letra: 'E' } });
    expect(avisoDeEvento({ n: 1, tipo: 'fallo', tecla: 'R', quedan: 3 })).toEqual({ texto: 'La {letra} no está. Quedan {n} fallos.', vars: { letra: 'R', n: 3 } });
    expect(avisoDeEvento({ n: 1, tipo: 'fallo', tecla: 'R', quedan: 1 })).toEqual({ texto: 'La {letra} no está. Queda 1 fallo.', vars: { letra: 'R' } });
    expect(avisoDeEvento({ n: 1, tipo: 'fallo', tecla: 'R', quedan: 0 })).toEqual({ texto: 'La {letra} no está.', vars: { letra: 'R' } });
    expect(avisoDeEvento({ n: 1, tipo: 'resolverMal', quedan: 1 }).texto).toBe('No es esa palabra. Queda 1 fallo.');
  });

  it('todos sus textos están en la lista para traducir y ninguno dice la palabra', () => {
    let p = escrita('murciélago', { pista: 'Vuela de noche' });
    p = haz(p, { tipo: 'pista' }, { tipo: 'pista' });
    p = letras(p, 'Z', 'M', 'U');
    p = haz(p, { tipo: 'resolver', texto: 'murcielaga' });
    p = perder(p);
    const evs = eventosDesde(p, 0);
    expect(new Set(evs.map(e => e.tipo))).toEqual(new Set(['nueva', 'pistaTexto', 'pistaLetra', 'fallo', 'acierto', 'resolverMal', 'perdida']));
    for (const ev of evs) {
      const a = avisoDeEvento(ev, p.actual!.pistaTexto);
      expect(TEXTOS_AVISO_AHORCADO).toContain(a.texto);
      expect(JSON.stringify(a).toLowerCase()).not.toContain('murci');
    }
    expect(eventosDesde(p, p.nEvento - 1)).toHaveLength(1);
  });
});

/* ── La palabra para el lector de pantalla ── */

describe('las casillas para el lector de pantalla', () => {
  const t = (x: string, v: Record<string, string | number> = {}) => x.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));
  it('dicen lo que se ve: la letra, «hueco» para lo que falta, lo que sale solo por su nombre y «espacio» entre palabras', () => {
    let p = escrita("l'ou d'or", { lengua: 'va' });
    expect(lecturaDeCasillas(casillasDe(p), t)).toBe('La palabra, de 6 letras, faltan 6: hueco, apóstrofo, hueco, hueco, espacio, hueco, apóstrofo, hueco, hueco');
    p = haz(p, { tipo: 'letra', tecla: 'O' });
    expect(lecturaDeCasillas(casillasDe(p), t)).toBe('La palabra, de 6 letras, faltan 4: hueco, apóstrofo, O, hueco, espacio, hueco, apóstrofo, O, hueco');
    p = escrita('ping-pong', { lengua: 'en' });
    for (const l of ['P', 'I', 'N']) p = haz(p, { tipo: 'letra', tecla: l });
    expect(lecturaDeCasillas(casillasDe(p), t)).toBe('La palabra, de 8 letras, faltan 3: P, I, N, hueco, guion, P, hueco, N, hueco');
    p = haz(p, { tipo: 'letra', tecla: 'O' });
    expect(lecturaDeCasillas(casillasDe(p), t)).toBe('La palabra, de 8 letras, faltan 2: P, I, N, hueco, guion, P, O, N, hueco');
  });

  it('nunca dicen una letra que aún no se ve', () => {
    const p = haz(escrita('murciélago'), { tipo: 'letra', tecla: 'A' });
    const dicho = lecturaDeCasillas(casillasDe(p), t);
    expect(dicho).toContain('A');
    for (const l of ['M', 'U', 'R', 'C', 'I', 'É', 'E', 'L', 'G', 'O']) expect(dicho.split(': ')[1].split(', ')).not.toContain(l);
  });

  it('con un solo hueco, en singular', () => {
    let p = escrita('sol');
    for (const l of ['S', 'O']) p = haz(p, { tipo: 'letra', tecla: l });
    expect(lecturaDeCasillas(casillasDe(p), t)).toBe('La palabra, de 3 letras, falta 1: S, O, hueco');
  });
});

/* ── Las sílabas de «La palabra» ── */

describe('las sílabas de «La palabra»', () => {
  it('la h intercalada no impide el diptongo: ahu-ma-do, prohi-bir, buhar-di-lla; con hiato o prefijo, se parte', () => {
    expect(silabasDe('ahumado', 'es')).toBe('ahu-ma-do');
    expect(silabasDe('prohibir', 'es')).toBe('prohi-bir');
    expect(silabasDe('ahuyentar', 'es')).toBe('ahu-yen-tar');
    expect(silabasDe('cohibir', 'es')).toBe('cohi-bir');
    expect(silabasDe('buhardilla', 'es')).toBe('buhar-di-lla');
    expect(silabasDe('búho', 'es')).toBe('bú-ho');
    expect(silabasDe('prehistoria', 'es')).toBe('pre-his-to-ria');
    expect(silabasDe('cacahuete', 'es')).toBe('ca-ca-hue-te');
    expect(silabasDe('col·legi', 'va')).toBe('col-le-gi');
    expect(silabasDe('rabbit', 'en')).toBeNull();
  });

  it('salen en minúscula, tal como se escribe la palabra (la pantalla las pone en la letra elegida, como las casillas)', () => {
    expect(silabasDe('camión', 'es')).toBe('ca-mión');
    expect(silabasDe("l'aigua", 'va')).toBe(silabasDe("l'aigua", 'va')!.toLocaleLowerCase('es'));
    expect(enLetra(silabasDe('camión', 'es')!, false)).toBe('CA-MIÓN');
  });

  it('toda palabra castellana del banco con vocal, h y vocal cerrada sin tilde (o al revés) está mirada', () => {
    // Las que `silabear` parte bien a propósito (prefijo o h tras consonante en la sílaba)
    const MIRADAS = new Set(['prehistoria', 'cacahuete', ...Object.keys(SILABAS_H_INTERCALADA)]);
    for (const t of TRAMOS) for (const x of bancoAhorcado('es', t.id)) {
      if (/[aeiou]h[iu]|[iu]h[aeiou]/i.test(x.palabra)) expect(MIRADAS, `${t.id} ${x.palabra}: ${silabasDe(x.palabra, 'es')}`).toContain(x.palabra);
    }
  });

  it('una palabra escrita a mano cualquiera no rompe las sílabas', () => {
    for (const w of ["l'aigua", 'xyz', 'ping-pong', 'aa', 'hawái']) {
      expect(() => silabasDe(w, 'es')).not.toThrow();
      expect(() => silabasDe(w, 'va')).not.toThrow();
    }
  });

  it('el dibujo sale de pista solo en 1.º y 2.º', () => {
    expect(conDibujo(entrada('es', 'p12', 'gato', { dibujo: 'ani-gato', definicion: null }))).toBe(true);
    expect(conDibujo(entrada('en', 'p34', 'cat', { dibujo: 'ani-gato' }))).toBe(false);
    expect(conDibujo(entrada('es', 'p12', 'gato', { dibujo: null, definicion: null }))).toBe(false);
  });
});

/* ── Los ajustes ── */

describe('los ajustes', () => {
  it('la lengua de partida: la del área; si no, la recordada; si no, la de la app', () => {
    expect(lenguaDeArea('castellano')).toBe('es');
    expect(lenguaDeArea('valenciano')).toBe('va');
    expect(lenguaDeArea('ingles')).toBe('en');
    expect(lenguaDeArea('ciencias')).toBeNull();
    expect(lenguaAppAhorcado('ca')).toBe('va');
    expect(lenguaAppAhorcado('en')).toBe('en');
    expect(lenguaAppAhorcado('es')).toBe('es');
    expect(lenguaInicialAhorcado({ area: 'ingles', guardada: 'va', idiomaApp: 'es' })).toBe('en');
    expect(lenguaInicialAhorcado({ area: null, guardada: 'va', idiomaApp: 'es' })).toBe('va');
    expect(lenguaInicialAhorcado({ area: null, guardada: 'fr', idiomaApp: 'ca' })).toBe('va');
  });

  it('la pantalla de la partida: en castellano y valenciano, la de las palabras; en inglés, la de la app', () => {
    expect(idiomaPartidaAhorcado('va', 'es')).toBe('ca');
    expect(idiomaPartidaAhorcado('es', 'ca')).toBe('es');
    expect(idiomaPartidaAhorcado('es', 'en')).toBe('en');
    expect(idiomaPartidaAhorcado('en', 'ca')).toBe('ca');
    expect(idiomaPartidaAhorcado('en', 'es')).toBe('es');
  });

  it('de partida: «Escribe la palabra» en tarjetas, 10 fallos en 1.º y 2.º y 8 en el resto, 5 o 7 palabras y MAYÚSCULAS', () => {
    const def = defAhorcado({ lengua: 'es', dePartida: 'es', hayVoz: true });
    expect(def.juego).toBe('ahorcado');
    expect(def.tramos).toEqual(TRAMOS_AHORCADO.es);
    expect(def.propias!.map(o => o.clave)).toEqual(['modo', 'lengua', 'fallos', 'letra']);
    expect(def.propias!.find(o => o.clave === 'modo')!.tarjetas).toBe(true);
    expect(def.propias!.find(o => o.clave === 'modo')!.opciones.map(o => o.id)).toEqual(['escrita', 'definicion']);
    expect(def.propias!.find(o => o.clave === 'fallos')!.opciones.map(o => o.id)).toEqual([6, 8, 10]);
    const p12 = sanearAjustes(def, null, 'p12');
    expect(p12).toMatchObject({ duracion: 5, propias: { modo: 'escrita', lengua: 'es', fallos: 10, letra: 'mayusculas' } });
    const e12 = sanearAjustes(def, null, 'e12');
    expect(e12).toMatchObject({ duracion: 7, propias: { fallos: 8 } });
    for (const t of TRAMOS) expect(propiasDe(def, t.id).map(o => o.clave)).toContain('letra');
    expect(fallosDePartida('p12')).toBe(10);
    expect(fallosDePartida('p56')).toBe(8);
    expect(def.duracion.opciones.map(o => o.id)).toEqual([5, 7, 10]);
    expect(def.idiomaVoz).toBe('es');
    expect(defAhorcado({ lengua: 'en', hayVoz: false }).idiomaVoz).toBeNull();
    expect(def.langFocos).toBe('es-ES');
    expect(defAhorcado({ lengua: 'va' }).langFocos).toBe('ca-ES-valencia');
    expect(defAhorcado({ lengua: 'en' }).langFocos).toBeUndefined();
    expect(defAhorcado({ lengua: 'va', dePartida: 'va' }).propias!.find(o => o.clave === 'lengua')!.dePartida).toBe('va');
  });

  it('lo elegido llega a la partida; lo guardado que no vale vuelve al de partida', () => {
    const def = defAhorcado({ lengua: 'es', dePartida: 'es' });
    const e12 = sanearAjustes(def, null, 'e12');
    const o = opcionesDeAjustes({ ...e12, foco: MEZCLA, duracion: 10, propias: { ...e12.propias, modo: 'definicion', lengua: 'en', fallos: 6, letra: 'minusculas' } }, 'es');
    expect(o).toEqual({ modo: 'definicion', lengua: 'en', tramo: 'e12', foco: MEZCLA, palabras: 10, fallosPermitidos: 6, minusculas: true });
    expect(modoDeAjustesAhorcado({ propias: { modo: 'equipos' } })).toBe('escrita');
    expect(opcionesDeAjustes({ ...e12, propias: { ...e12.propias, [CLAVE_FALLOS_AHORCADO]: 5 } }, 'es').fallosPermitidos).toBe(8);
    // Lo guardado por la versión de dos equipos («equipos», «globos») no se cuela
    const viejo = sanearAjustes(def, { tramo: 'p34', propias: { modo: 'equipos', globos: 6 } }, 'p34');
    expect(viejo.propias).toEqual({ modo: 'escrita', lengua: 'es', fallos: 8, letra: 'mayusculas' });
  });

  it('los cinco tramos en las tres lenguas', () => {
    for (const l of ['es', 'va', 'en'] as const) expect(TRAMOS_AHORCADO[l]).toEqual(TRAMOS.map(t => t.id));
  });
});

/* ── Con los bancos de verdad ── */

describe('con los bancos de verdad', () => {
  for (const lengua of ['es', 'va', 'en'] as const) {
    it(`${lengua}: una partida de 10 palabras en cada tramo y foco, sin repetir, con pistas que nunca resuelven`, () => {
      for (const t of TRAMOS) {
        const banco = bancoAhorcado(lengua, t.id);
        for (const foco of [...new Set(banco.map(e => e.foco)), MEZCLA]) {
          const items = itemsDe(banco, t.id, foco);
          let p = nuevaPartidaAhorcado({ modo: 'definicion', lengua, tramo: t.id, foco, items, palabras: 10, fallosPermitidos: 8, semilla: 2026 });
          const vistas: string[] = [];
          while (p.fase !== 'fin') {
            vistas.push(p.actual!.id);
            if (t.id === 'p12') expect(p.actual!.entrada!.dibujo, p.actual!.id).toBeTruthy();
            else expect(p.actual!.entrada!.definicion, p.actual!.id).toBeTruthy();
            for (let k = 0; k < 6; k++) p = haz(p, { tipo: 'pista' });
            expect(p.estado).toBe('jugando');
            p = vistas.length % 2 ? acertar(p) : perder(p);
            p = haz(p, { tipo: 'siguiente' });
          }
          expect(new Set(vistas).size, `${lengua} ${t.id} ${foco}`).toBe(10);
          expect(p).toMatchObject({ jugadas: 10, acertadas: 5 });
        }
      }
    });
  }
});
