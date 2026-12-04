/**
 * La partida de «El ahorcado» (`ahorcado.ts`) y sus ajustes (`ahorcadoAjustes.ts`): las letras con tilde, diéresis,
 * ñ, ç, l·l, apóstrofos, espacios y guiones; los globos y el bloqueo; «¡Lo sé!»; los puntos; la firma de los dos
 * equipos; los topes; la racha; la remontada; el desempate; «Saltar palabra»; «Individual» y su récord; el repaso; y la
 * simulación de partidas enteras en los cinco tramos y las tres lenguas: jugar al azar (o dejarse caer, o deprisa sin
 * mirar la pista) nunca gana a leer la pista y pensar, con los bancos de verdad (`bancoAhorcado`) pero sin que «piensa»
 * conozca su lista. Las pruebas de las reglas usan un banco pequeño escrito aquí.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  BLOQUEO_LETRA, BLOQUEO_LO_SE, CIERRE, LA_PALABRA, MAX_DESEMPATE, PREVIA, PUNTOS_RACHA, REMONTADA, alturaDe, aciertoTrampa,
  bloqueoTras, casillasDe, dadosDePartida, dificilesDePartida, falladasDe, huecosDe, letraDeTeclado, letrasQueFaltan,
  nuevaPartidaAhorcado, puedeComprobar, puedeTocar, puntosDeResolver, reducirAhorcado, restanteTope, topeAterriza,
  topeResuelve, type AccionAhorcado, type IndiceEquipo, type OpcionesAhorcado, type PartidaAhorcado,
} from './ahorcado';
import {
  TRAMOS_AHORCADO, apuntarRecordAhorcado, claveRecordAhorcado, defAhorcado, idiomaPartidaAhorcado, lenguaAppAhorcado,
  lenguaDeArea, lenguaInicialAhorcado, leerRecordAhorcado, opcionesDeAjustes,
} from './ahorcadoAjustes';
import { firmasSinPareja, itemsDe } from './bancos';
import { bancoAhorcado } from './bancos/ahorcado';
import { azarConSemilla, type Azar } from './azar';
import { MEZCLA, propiasDe, sanearAjustes } from './ajustes';
import { TRAMOS, esEso, type Tramo } from './tramos';
import { SILABAS_H_INTERCALADA, silabasDe, ultimoEventoDe } from './ahorcadoVista';
import {
  TECLADO, firmaAhorcado, idAhorcado, letraBase, letrasDe, type CategoriaAhorcado, type EntradaAhorcado, type LenguaAhorcado,
} from './bancos/ahorcado/tipos';

/* ── El banco de prueba ── */

const entrada = (lengua: LenguaAhorcado, tramo: Tramo, palabra: string, o: Partial<EntradaAhorcado> = {}): EntradaAhorcado => ({
  id: idAhorcado(lengua, tramo, palabra), tramos: [tramo], foco: 'vocabulario', firma: firmaAhorcado(palabra), lengua, tramo,
  palabra, categoria: 'animal' as CategoriaAhorcado, definicion: 'Una definición de prueba.', dibujo: null, regla: null, ojo: false, ...o,
});

/** Palabras de prueba por lengua (con tildes, diéresis, ñ, ç, l·l, apóstrofos, espacios y guiones). */
const PALABRAS: Record<LenguaAhorcado, string[]> = {
  es: [
    'gato', 'pato', 'mesa', 'lobo', 'casa', 'vaca', 'perro', 'barco', 'piano', 'nieve', 'campo', 'fuego', 'tigre', 'zorro',
    'hormiga', 'cigüeña', 'plátano', 'camión', 'ballena', 'jirafa', 'tortuga', 'pingüino', 'montaña', 'ventana', 'caracol',
    'bombero', 'abrigo', 'ciruela', 'hielo', 'huevo', 'rodilla', 'sandía', 'paraguas', 'mariposa', 'elefante', 'calabaza',
    'cocodrilo', 'biblioteca', 'murciélago', 'escalera', 'pantalón', 'naranja', 'pájaro', 'lechuga', 'tiburón', 'cangrejo',
    'abeja', 'oveja', 'conejo', 'caballo', 'serpiente', 'manzana', 'cereza', 'limón', 'fresa', 'queso', 'leche', 'pan',
  ],
  va: [
    'gat', 'pa', 'casa', 'vaca', 'llop', 'gos', 'mar', 'sol', 'peix', 'cavall', 'col·legi', 'plaça', 'motxilla', 'formatge',
    'papallona', 'taronja', 'poma', 'llet', 'ou', 'ocell', 'balena', 'tortuga', 'cigonya', 'muntanya', 'finestra', 'escala',
    'abella', 'ovella', 'conill', 'serp', 'cirera', 'llimona', 'maduixa', 'formiga', 'elefant', 'carabassa', 'cocodril',
    'biblioteca', 'rat-penat', 'pantaló', 'pingüí', 'cargol', 'bomber', 'gelat', 'neu', 'foc', 'tigre', 'rabosa', 'aigua',
    'camió', 'vaixell', 'paraigua', 'pluja', 'núvol', 'il·lusió', 'passatge', 'platja', 'despatx',
  ],
  en: [
    'cat', 'dog', 'pig', 'hen', 'cow', 'fox', 'duck', 'frog', 'fish', 'bird', 'lion', 'bear', 'goat', 'horse', 'mouse',
    'snake', 'sheep', 'tiger', 'zebra', 'whale', 'shark', 'rabbit', 'monkey', 'turtle', 'parrot', 'spider', 'dolphin',
    'giraffe', 'penguin', 'elephant', 'butterfly', 'knife', 'knee', 'write', 'night', 'light', 'phone', 'wheel', 'watch',
    'apple', 'lemon', 'bread', 'cheese', 'banana', 'orange', 'carrot', 'tomato', 'potato', 'island', 'castle', 'school',
    'teacher', 'ice cream', 'bus stop', "o'clock", 'tooth', 'mother', 'father',
  ],
};

/** El banco de prueba de una lengua y un tramo: las palabras que tienen pareja de firma. */
function bancoDePrueba(lengua: LenguaAhorcado, tramo: Tramo): EntradaAhorcado[] {
  const todas = PALABRAS[lengua].map(w => entrada(lengua, tramo, w));
  const solas = new Set(firmasSinPareja(todas));
  return todas.filter(x => !solas.has(x.firma));
}

/* ── Utilidades ── */

const FOTOGRAMA = 50;
const haz = (p: PartidaAhorcado, ...as: AccionAhorcado[]) => as.reduce(reducirAhorcado, p);
function hasta(p: PartidaAhorcado, t: number): PartidaAhorcado {
  let q = p;
  for (let a = q.ahora + FOTOGRAMA; a < t; a += FOTOGRAMA) q = reducirAhorcado(q, { tipo: 'tick', ahora: a });
  return reducirAhorcado(q, { tipo: 'tick', ahora: t });
}
const durante = (p: PartidaAhorcado, ms: number) => hasta(p, p.ahora + ms);
const sinPrevia = (p: PartidaAhorcado) => durante(p, PREVIA);

/** Una partida con estas palabras (dos de la misma firma: una para cada equipo). */
function partida(palabras: string[], o: Partial<OpcionesAhorcado> & { foco?: string } = {}): PartidaAhorcado {
  const lengua = o.lengua ?? 'es';
  const tramo = o.tramo ?? 'p34';
  const items = palabras.map(w => entrada(lengua, tramo, w));
  return sinPrevia(nuevaPartidaAhorcado({ lengua, tramo, items, semilla: 7, palabras: 5, globos: 6, ...o }));
}

/** Prueba las letras de la palabra del equipo que aún no ha probado, esperando el bloqueo si hace falta. */
function resolverConLetras(p: PartidaAhorcado, i: IndiceEquipo): PartidaAhorcado {
  let q = p;
  for (const t of [...new Set(letrasDe(q.equipos[i].item!.palabra))]) {
    if (q.equipos[i].estado !== 'jugando') break;
    while (!puedeTocar(q, i) && q.equipos[i].estado === 'jugando') q = durante(q, 100);
    q = haz(q, { tipo: 'letra', equipo: i, tecla: t });
  }
  return q;
}

/** Una letra que no está en la palabra del equipo. */
const letraQueNoEsta = (p: PartidaAhorcado, i: IndiceEquipo): string => {
  const e = p.equipos[i];
  return TECLADO[p.lengua].find(t => !letrasDe(e.item!.palabra).includes(t) && !e.probadas.includes(t))!;
};

/** Falla letras hasta quedarse sin globos (esperando cada bloqueo). */
function caer(p: PartidaAhorcado, i: IndiceEquipo): PartidaAhorcado {
  let q = p;
  while (q.equipos[i].estado === 'jugando') {
    while (!puedeTocar(q, i) && q.equipos[i].estado === 'jugando') q = durante(q, 100);
    if (q.equipos[i].estado !== 'jugando') break;
    q = haz(q, { tipo: 'letra', equipo: i, tecla: letraQueNoEsta(q, i) });
  }
  return q;
}

/* ── Las letras ── */

describe('las letras de cada lengua', () => {
  it('letraBase pliega tildes y diéresis, y la ñ y la ç son teclas propias', () => {
    expect(['á', 'à', 'ä', 'A'].map(letraBase)).toEqual(['A', 'A', 'A', 'A']);
    expect(['ü', 'ú', 'ï', 'í', 'è', 'ò'].map(letraBase)).toEqual(['U', 'U', 'I', 'I', 'E', 'O']);
    expect(letraBase('ñ')).toBe('Ñ');
    expect(letraBase('ç')).toBe('Ç');
    expect([' ', '-', '\'', '’', '·'].map(letraBase)).toEqual([null, null, null, null, null]);
  });

  it('una letra descubre todas sus casillas, también con tilde o diéresis, y se ven con su tilde', () => {
    // Dos palabras de la misma firma: «cigüeña» y «ciruela» (7.7.1)
    let p = partida(['cigüeña', 'ciruela']);
    expect(firmaAhorcado('ciruela')).toBe('7.7.1');
    const i = p.equipos[0].item!.palabra === 'cigüeña' ? 0 : 1;
    expect(firmaAhorcado('cigüeña')).toBe('7.7.1');
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'U' });
    expect(casillasDe(p.equipos[i]).find(c => c.char === 'ü')!.visible).toBe(true);
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'ñ' });
    expect(casillasDe(p.equipos[i]).find(c => c.char === 'ñ')!.visible).toBe(true);
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'acierto', tecla: 'Ñ', cuantas: 1 });
  });

  it('la A descubre la «á» y la «a» de «plátano» de una vez', () => {
    let p = partida(['plátano', 'tomates']);
    const i = p.equipos[0].item!.palabra === 'plátano' ? 0 : 1;
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'a' });
    const cas = casillasDe(p.equipos[i]);
    expect(cas.filter(c => c.tecla === 'A').every(c => c.visible)).toBe(true);
    expect(cas.find(c => c.char === 'á')!.visible).toBe(true);
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'acierto', cuantas: 2 });
  });

  it('en valenciano, el punt volat sale solo y la L descubre las tres eles de «col·legi»; la Ç es una tecla', () => {
    let p = partida(['col·legi', 'motxilla'], { lengua: 'va' });
    const i = p.equipos[0].item!.palabra === 'col·legi' ? 0 : 1;
    expect(casillasDe(p.equipos[i]).find(c => c.char === '·')).toMatchObject({ tecla: null, visible: true });
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'L' });
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'acierto', cuantas: 2 });
    expect(letrasDe('col·legi')).toEqual(['C', 'O', 'L', 'L', 'E', 'G', 'I']);
    expect(letrasDe('plaça')).toContain('Ç');
    expect(TECLADO.va).toContain('Ç');
    expect(TECLADO.es).not.toContain('Ç');
  });

  it('el espacio, el guion y el apóstrofo salen solos y la firma cuenta los trozos', () => {
    expect(firmaAhorcado('ice cream')).toBe('8.6.2');
    expect(firmaAhorcado('rat-penat')).toBe('8.6.2');
    expect(firmaAhorcado("o'clock")).toBe('6.4.1');
    const p = partida(['ice cream', 'red apple'], { lengua: 'en' });
    for (const e of p.equipos) {
      const solos = casillasDe(e).filter(c => c.tecla === null);
      expect(solos.every(c => c.visible)).toBe(true);
      expect(solos.map(c => c.char)).toEqual([' ']);
    }
  });

  it('el teclado del ordenador: «á» y la A dan la A; la Ñ solo en castellano y la Ç solo en valenciano', () => {
    expect(letraDeTeclado('es', 'á')).toBe('A');
    expect(letraDeTeclado('es', 'a')).toBe('A');
    expect(letraDeTeclado('es', 'ñ')).toBe('Ñ');
    expect(letraDeTeclado('en', 'ñ')).toBeNull();
    expect(letraDeTeclado('va', 'ç')).toBe('Ç');
    expect(letraDeTeclado('es', 'ç')).toBeNull();
    expect(letraDeTeclado('es', 'Enter')).toBeNull();
    expect(letraDeTeclado('es', '1')).toBeNull();
    expect(letraDeTeclado('en', ' ')).toBeNull();
  });

  it('una tecla de otra lengua no hace nada', () => {
    const p = partida(['gato', 'pato']);
    expect(haz(p, { tipo: 'letra', equipo: 0, tecla: 'Ç' })).toBe(p);
    expect(haz(p, { tipo: 'letra', equipo: 0, tecla: '7' })).toBe(p);
  });
});

/* ── Globos, bloqueo y «¡Lo sé!» ── */

describe('globos y bloqueo', () => {
  it('en la previa el teclado espera', () => {
    const items = ['gato', 'pato'].map(w => entrada('es', 'p34', w));
    const p = nuevaPartidaAhorcado({ lengua: 'es', tramo: 'p34', items, semilla: 1, palabras: 5, globos: 6 });
    expect(p.fase).toBe('previa');
    expect(puedeTocar(p, 0)).toBe(false);
    expect(sinPrevia(p).fase).toBe('juego');
  });

  it('una letra probada no hace nada; una que no está revienta un globo y bloquea, más con fallos seguidos', () => {
    let p = partida(['gato', 'pato']);
    p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'O' });
    expect(haz(p, { tipo: 'letra', equipo: 0, tecla: 'O' })).toBe(p);
    p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'X' });
    expect(p.equipos[0].globos).toBe(5);
    expect(alturaDe(p.equipos[0])).toBeCloseTo(5 / 6);
    expect(p.equipos[0].bloqueoHasta - p.ahora).toBe(BLOQUEO_LETRA.p34);
    expect(puedeTocar(p, 0)).toBe(false);
    expect(haz(p, { tipo: 'letra', equipo: 0, tecla: 'Z' })).toBe(p);
    // El otro equipo no espera
    expect(puedeTocar(p, 1)).toBe(true);
    p = durante(p, BLOQUEO_LETRA.p34);
    p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'Z' });
    expect(p.equipos[0].bloqueoHasta - p.ahora).toBe(bloqueoTras('p34', 2));
    expect(bloqueoTras('p34', 2)).toBe(2 * BLOQUEO_LETRA.p34);
    expect(bloqueoTras('p34', 7)).toBe(3 * BLOQUEO_LETRA.p34);
    // Una que está pone los seguidos a cero
    p = durante(p, bloqueoTras('p34', 2));
    p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'A' });
    expect(p.equipos[0].seguidos).toBe(0);
    expect(p.equipos[0].falladas).toEqual(['X', 'Z']);
  });

  it('sin globos, aterriza: 0 puntos, al repaso, y al otro le quedan 30 s (25 en ESO)', () => {
    let p = partida(['gato', 'pato']);
    p = caer(p, 0);
    expect(p.equipos[0].estado).toBe('aterriza');
    expect(p.equipos[0].globos).toBe(0);
    expect(p.equipos[0].puntos).toBe(0);
    expect(p.equipos[0].noResueltas).toEqual([p.equipos[0].item!.id]);
    expect(restanteTope(p)).toBe(topeAterriza('p34'));
    expect(topeAterriza('e12')).toBe(25_000);
    // La palabra sin descubrir no se ve entera
    expect(casillasDe(p.equipos[0]).some(c => !c.visible)).toBe(true);
  });
});

describe('«¡Lo sé!»', () => {
  it('rellena los huecos que faltan; bien, puntos extra por las letras distintas que faltaban', () => {
    let p = partida(['hormiga', 'ciruela']);
    const i: IndiceEquipo = p.equipos[0].item!.palabra === 'hormiga' ? 0 : 1;
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'O' }, { tipo: 'letra', equipo: i, tecla: 'R' });
    expect(letrasQueFaltan(p.equipos[i])).toEqual(['H', 'M', 'I', 'G', 'A']);
    p = haz(p, { tipo: 'loSe', equipo: i });
    expect(p.equipos[i].estado).toBe('escribiendo');
    expect(puedeComprobar(p, i)).toBe(false);
    p = haz(p, { tipo: 'letra', equipo: i, tecla: 'H' }, { tipo: 'letra', equipo: i, tecla: 'X' }, { tipo: 'borrar', equipo: i });
    expect(p.equipos[i].escrito).toEqual(['H']);
    for (const t of ['M', 'I', 'G', 'A']) p = haz(p, { tipo: 'letra', equipo: i, tecla: t });
    // No se escribe más de lo que cabe
    expect(haz(p, { tipo: 'letra', equipo: i, tecla: 'Z' }).equipos[i].escrito).toHaveLength(5);
    expect(puedeComprobar(p, i)).toBe(true);
    p = haz(p, { tipo: 'comprobar', equipo: i });
    const e = p.equipos[i];
    expect(e.estado).toBe('resuelta');
    expect(e.conLoSe).toBe(5);
    // 3 + 6 globos + 5 letras + 1 por ser el primero
    expect(e.puntosPalabra).toBe(3 + 6 + 5 + 1);
    expect(casillasDe(e).every(c => c.visible)).toBe(true);
  });

  it('el extra de «¡Lo sé!» es de 5 como mucho', () => {
    expect(puntosDeResolver({ globos: 6, faltabanConLoSe: 9, primero: false, racha: false })).toBe(3 + 6 + 5);
    expect(puntosDeResolver({ globos: 2, faltabanConLoSe: 0, primero: true, racha: true })).toBe(3 + 2 + 1 + PUNTOS_RACHA);
  });

  it('mal: dos globos, 2,5 s de espera y el panel como estaba; cancelar no cuesta nada', () => {
    let p = partida(['gato', 'pato']);
    p = haz(p, { tipo: 'loSe', equipo: 0 }, { tipo: 'cancelar', equipo: 0 });
    expect(p.equipos[0]).toMatchObject({ estado: 'jugando', globos: 6, bloqueoHasta: 0 });
    p = haz(p, { tipo: 'loSe', equipo: 0 });
    for (let k = 0; k < 4; k++) p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'Z' });
    p = haz(p, { tipo: 'comprobar', equipo: 0 });
    expect(p.equipos[0]).toMatchObject({ estado: 'jugando', globos: 4, escrito: [], loSeMal: 1, probadas: [] });
    expect(p.equipos[0].bloqueoHasta - p.ahora).toBe(BLOQUEO_LO_SE);
    expect(p.eventos.at(-1)).toMatchObject({ tipo: 'loSeMal', cuantas: 2 });
  });

  it('con un globo o dos, un «¡Lo sé!» fallado aterriza', () => {
    let p = partida(['gato', 'pato'], { globos: 5 });
    for (let k = 0; k < 3; k++) { while (!puedeTocar(p, 0)) p = durante(p, 100); p = haz(p, { tipo: 'letra', equipo: 0, tecla: letraQueNoEsta(p, 0) }); }
    expect(p.equipos[0].globos).toBe(2);
    while (!puedeTocar(p, 0)) p = durante(p, 100);
    p = haz(p, { tipo: 'loSe', equipo: 0 });
    for (let k = 0; k < 4; k++) p = haz(p, { tipo: 'letra', equipo: 0, tecla: 'Z' });
    p = haz(p, { tipo: 'comprobar', equipo: 0 });
    expect(p.equipos[0].estado).toBe('aterriza');
  });
});

/* ── Puntos, topes, racha, remontada ── */

describe('puntos y tiempos', () => {
  it('quien resuelve primero se lleva «¡Primero!» y al otro le quedan 20 s (15 en ESO); si se acaban, queda cortada', () => {
    let p = partida(['gato', 'pato']);
    p = resolverConLetras(p, 0);
    expect(p.equipos[0]).toMatchObject({ estado: 'resuelta', primero: true, puntosPalabra: 3 + 6 + 1 });
    expect(restanteTope(p)).toBe(topeResuelve('p34'));
    expect(topeResuelve('e34')).toBe(15_000);
    p = durante(p, topeResuelve('p34'));
    expect(p.equipos[1].estado).toBe('cortada');
    expect(p.equipos[1].puntos).toBe(0);
    expect(p.fase).toBe('palabra');
  });

  it('el segundo en resolver no es «Primero»', () => {
    let p = partida(['gato', 'pato']);
    p = resolverConLetras(p, 0);
    p = resolverConLetras(p, 1);
    expect(p.equipos[1]).toMatchObject({ estado: 'resuelta', primero: false, puntosPalabra: 3 + 6 });
    expect(p.fase).toBe('palabra');
  });

  it('si ya corría un tope, se queda el más corto', () => {
    let p = partida(['gato', 'pato']);
    p = resolverConLetras(p, 0);
    const tope = p.tope;
    // El rojo ya ha acabado: el azul aterriza y no alarga nada (ni pone otro tope)
    p = caer(p, 1);
    expect(p.fase).toBe('palabra');
    expect(tope).not.toBeNull();
    // Primero aterriza uno (30 s) y después resuelve el otro: el tope del primero no se alarga
    let q = partida(['gato', 'pato']);
    q = caer(q, 0);
    const t1 = q.tope!;
    expect(q.topeMotivo).toBe('aterriza');
    expect(t1 - q.ahora).toBe(topeAterriza('p34'));
  });

  it('las tarjetas «La palabra» se ven 7 s o hasta «Seguir»; después, la palabra siguiente', () => {
    let p = partida(['gato', 'pato']);
    p = resolverConLetras(resolverConLetras(p, 0), 1);
    expect(p.fase).toBe('palabra');
    const q = durante(p, LA_PALABRA);
    expect(q.fase).toBe('previa');
    expect(q.ronda).toBe(2);
    const s = haz(p, { tipo: 'seguir' });
    expect(s.fase).toBe('previa');
    expect(s.equipos[0].estado).toBe('jugando');
  });

  it('la tercera palabra seguida perfecta suma la racha; un fallo la corta', () => {
    let p = partida(['gato', 'pato']);
    for (let k = 0; k < 3; k++) {
      p = resolverConLetras(p, 0);
      p = resolverConLetras(p, 1);
      if (k < 2) p = sinPrevia(haz(p, { tipo: 'seguir' }));
    }
    expect(p.equipos[0].conRacha).toBe(true);
    expect(p.equipos[0].racha).toBe(0);
    expect(p.equipos[0].puntosPalabra).toBe(3 + 6 + 1 + PUNTOS_RACHA);
    expect(p.eventos.some(e => e.tipo === 'racha' && e.equipo === 0)).toBe(true);
    // Con un fallo en medio, no
    let q = partida(['gato', 'pato']);
    for (let k = 0; k < 3; k++) {
      if (k === 1) q = haz(q, { tipo: 'letra', equipo: 0, tecla: letraQueNoEsta(q, 0) });
      q = resolverConLetras(q, 0);
      q = resolverConLetras(q, 1);
      if (k < 2) q = sinPrevia(haz(q, { tipo: 'seguir' }));
    }
    expect(q.equipos[0].conRacha).toBe(false);
  });

  it(`quien va ${REMONTADA} puntos o más por detrás recibe un globo de ayuda`, () => {
    let p = partida(['gato', 'pato']);
    p = resolverConLetras(p, 0);
    p = caer(p, 1);
    p = haz(p, { tipo: 'seguir' });
    expect(p.equipos[0].puntos - p.equipos[1].puntos).toBeGreaterThanOrEqual(REMONTADA);
    expect(p.equipos[1]).toMatchObject({ ayuda: true, globosMax: 7, globos: 7 });
    expect(p.equipos[0]).toMatchObject({ ayuda: false, globosMax: 6 });
    expect(p.eventos.some(e => e.tipo === 'ayuda' && e.equipo === 1)).toBe(true);
  });

  it('«Saltar palabra» la deja sin resolver y cuenta como aterrizada para el tope del otro', () => {
    let p = partida(['gato', 'pato']);
    p = haz(p, { tipo: 'saltar', equipo: 1 });
    expect(p.equipos[1].estado).toBe('saltada');
    expect(p.equipos[1].noResueltas).toHaveLength(1);
    expect(p.topeMotivo).toBe('aterriza');
    expect(restanteTope(p)).toBe(topeAterriza('p34'));
    expect(haz(p, { tipo: 'saltar', equipo: 1 })).toBe(p);
  });

  it('la tarjeta del acierto trampa sale con `ojo` solo si salió sin fallar nada', () => {
    const items = ['gato', 'pato'].map(w => entrada('es', 'p34', w, { ojo: true }));
    let p = sinPrevia(nuevaPartidaAhorcado({ lengua: 'es', tramo: 'p34', items, semilla: 3, palabras: 5, globos: 6 }));
    p = resolverConLetras(p, 0);
    expect(aciertoTrampa(p.equipos[0])).toBe(true);
    p = haz(p, { tipo: 'letra', equipo: 1, tecla: letraQueNoEsta(p, 1) });
    p = durante(p, 2000);
    p = resolverConLetras(p, 1);
    expect(aciertoTrampa(p.equipos[1])).toBe(false);
  });
});

/* ── La firma, el final, el desempate ── */

describe('las palabras de los dos equipos', () => {
  it('la palabra n.º k de los dos tiene la misma firma y nunca es la misma', () => {
    for (const lengua of ['es', 'va', 'en'] as const) {
      const items = bancoDePrueba(lengua, 'p56');
      for (let s = 1; s <= 30; s++) {
        let p = nuevaPartidaAhorcado({ lengua, tramo: 'p56', items, semilla: s, palabras: 7, globos: 6 });
        for (let k = 0; k < 7; k++) {
          const [a, b] = p.equipos;
          expect(a.item!.firma).toBe(b.item!.firma);
          expect(a.item!.id).not.toBe(b.item!.id);
          p = haz(sinPrevia(p), { tipo: 'saltar', equipo: 0 }, { tipo: 'saltar', equipo: 1 }, { tipo: 'seguir' });
        }
        // Nadie repite palabra en la partida
        for (const e of p.equipos) expect(new Set(e.dados).size).toBe(e.dados.length);
      }
    }
  });

  it('nadie recibe una palabra que el otro ya tuvo y las dos son de la misma firma, también con la revancha', () => {
    // Con los bancos de verdad, los vistos encadenados como en la pantalla y «Revancha con las difíciles».
    // Se para en 9 rondas: en la 10.ª, con todo saltado, empieza el desempate con un reparto nuevo.
    for (const lengua of ['es', 'va', 'en'] as const) for (const tramo of TRAMOS.map(t => t.id)) {
      for (const foco of [MEZCLA, ...new Set(bancoAhorcado(lengua, tramo).filter(x => x.tramos.includes(tramo)).map(x => x.foco))]) {
        const items = itemsDe(bancoAhorcado(lengua, tramo), tramo, foco);
        const porId = new Map(items.map(x => [x.id, x]));
        let vistos: string[] = [], revancha: string[] = [];
        for (let s = 1; s <= 30; s++) {
          let p = nuevaPartidaAhorcado({ lengua, tramo, items, semilla: s, palabras: 10, globos: 6, vistos, revancha });
          for (let k = 0; k < 9; k++) p = haz(sinPrevia(p), { tipo: 'saltar', equipo: 0 }, { tipo: 'saltar', equipo: 1 }, { tipo: 'seguir' });
          const [a, b] = [p.equipos[0].dados, p.equipos[1].dados];
          for (let k = 0; k < 10; k++) {
            const d = `${lengua} ${tramo} ${foco} ${s} ${k + 1}: ${a[k]} / ${b[k]}`;
            expect(porId.get(a[k])!.firma, d).toBe(porId.get(b[k])!.firma);
            expect(a.slice(0, k), d).not.toContain(b[k]);
            expect(b.slice(0, k), d).not.toContain(a[k]);
          }
          vistos = [...vistos, ...a, ...b].slice(-200);
          revancha = dificilesDePartida(p).slice(0, 3);
        }
      }
    }
  });

  it('la palabra de desempate es de la misma firma para los dos aunque la pareja de una firma ya haya salido', () => {
    // Tres palabras de una firma («gato», «pato», «mesa») y dos de otra («barco», «campo»). Si la ronda gasta dos de
    // la primera, queda una sola de ella libre: el desempate no puede darla a uno y otra de otra firma al otro.
    let vistas = 0;
    for (let s = 1; s <= 60; s++) {
      const items = ['gato', 'pato', 'mesa', 'barco', 'campo'].map(w => entrada('es', 'p34', w));
      let p = sinPrevia(nuevaPartidaAhorcado({ lengua: 'es', tramo: 'p34', items, semilla: s, palabras: 1, globos: 6 }));
      if (p.equipos[0].item!.firma === firmaAhorcado('gato')) vistas++;
      p = haz(caer(caer(p, 0), 1), { tipo: 'seguir' });
      expect(p.desempate).toBe(1);
      const [a, b] = p.equipos;
      expect(a.item!.firma, `semilla ${s}: ${a.item!.palabra} / ${b.item!.palabra}`).toBe(b.item!.firma);
      expect(a.item!.id).not.toBe(b.item!.id);
      // Y ninguna de las dos había salido en la partida
      expect(dadosDePartida(p).filter(id => id === a.item!.id || id === b.item!.id)).toHaveLength(2);
    }
    // El caso de la pareja gastada se ha dado de verdad
    expect(vistas).toBeGreaterThan(5);
  });
});

describe('el final', () => {
  /** Juega una partida con las acciones de cada ronda. */
  function rondas(p: PartidaAhorcado, n: number, ronda: (q: PartidaAhorcado, k: number) => PartidaAhorcado): PartidaAhorcado {
    let q = p;
    for (let k = 0; k < n; k++) {
      q = ronda(q, k);
      q = haz(q, { tipo: 'seguir' });
      if (q.fase === 'previa') q = sinPrevia(q);
    }
    return q;
  }

  it('gana quien tiene más puntos; el cierre y el fin', () => {
    let p = partida(['gato', 'pato'], { palabras: 2 });
    p = rondas(p, 2, q => resolverConLetras(caer(q, 1), 0));
    expect(p.fase).toBe('cierre');
    expect(p.ganador).toEqual([0]);
    expect(durante(p, CIERRE).fase).toBe('fin');
  });

  it('con los mismos puntos, gana quien resolvió más palabras', () => {
    // Rojo: una resuelta perfecta con «Primero» (3 + 6 + 1 = 10) y una aterrizada. Azul: dos resueltas de 5 puntos
    let p = partida(['gato', 'pato'], { palabras: 2, globos: 6 });
    p = resolverConLetras(p, 0);
    for (let k = 0; k < 4; k++) { while (!puedeTocar(p, 1)) p = durante(p, 100); p = haz(p, { tipo: 'letra', equipo: 1, tecla: letraQueNoEsta(p, 1) }); }
    while (!puedeTocar(p, 1)) p = durante(p, 100);
    p = resolverConLetras(p, 1);
    expect(p.equipos[1].puntosPalabra).toBe(5);
    p = sinPrevia(haz(p, { tipo: 'seguir' }));
    p = caer(p, 0);
    for (let k = 0; k < 3; k++) { while (!puedeTocar(p, 1)) p = durante(p, 100); p = haz(p, { tipo: 'letra', equipo: 1, tecla: letraQueNoEsta(p, 1) }); }
    while (!puedeTocar(p, 1)) p = durante(p, 100);
    p = resolverConLetras(p, 1);
    // 3 + 3 globos + 1 por ser el único que la resolvió
    expect(p.equipos[1].puntosPalabra).toBe(7);
    // Aún no empatan: el rojo 10, el azul 12; se comprueba la regla con un empate a puntos de verdad más abajo
    p = haz(p, { tipo: 'seguir' });
    expect(p.ganador).toEqual([1]);
  });

  it('empate a puntos y a resueltas: desempate, y gana el primero que resuelve', () => {
    let p = partida(['gato', 'pato', 'pelo', 'mesa'], { palabras: 1 });
    p = caer(p, 0);
    p = caer(p, 1);
    p = haz(p, { tipo: 'seguir' });
    expect(p.desempate).toBe(1);
    expect(p.fase).toBe('previa');
    p = sinPrevia(p);
    expect(p.fase).toBe('desempate');
    expect(p.equipos[0].item!.firma).toBe(p.equipos[1].item!.firma);
    expect(restanteTope(p)).toBeNull();
    p = resolverConLetras(p, 1);
    expect(p.fase).toBe('cierre');
    expect(p.ganador).toEqual([1]);
    // Los puntos no cambian en el desempate
    expect(p.equipos[1].puntos).toBe(0);
  });

  it('al empezar el desempate, lo último de cada equipo para el lector de pantalla es la palabra nueva, no lo de antes', () => {
    // Si no, el aviso decía «¡resuelta! Era …» o «sin globos. Era …» con la palabra de desempate, antes de tocar nada
    let p = partida(['gato', 'pato', 'pelo', 'mesa'], { palabras: 1 });
    p = caer(p, 0);
    p = caer(p, 1);
    expect(ultimoEventoDe(p, 0)?.tipo).toBe('aterriza');
    p = haz(p, { tipo: 'seguir' });
    expect(p.desempate).toBe(1);
    for (const i of [0, 1] as const) expect(ultimoEventoDe(p, i)?.tipo).toBe('desempate');
    p = sinPrevia(p);
    p = haz(p, { tipo: 'letra', equipo: 0, tecla: letraQueNoEsta(p, 0) });
    expect(ultimoEventoDe(p, 0)?.tipo).toBe('fallo');
    expect(ultimoEventoDe(p, 1)?.tipo).toBe('desempate');
  });

  it(`si los dos aterrizan en el desempate, otra; tras ${MAX_DESEMPATE}, empate`, () => {
    let p = partida(['gato', 'pato', 'pelo', 'mesa'], { palabras: 1 });
    p = haz(caer(caer(p, 0), 1), { tipo: 'seguir' });
    for (let k = 1; k <= MAX_DESEMPATE; k++) {
      expect(p.desempate).toBe(k);
      p = sinPrevia(p);
      // En el desempate, aterrizar no pone tope al otro
      p = caer(p, 0);
      expect(p.tope).toBeNull();
      p = caer(p, 1);
      p = haz(p, { tipo: 'seguir' });
    }
    expect(p.fase).toBe('cierre');
    expect(p.ganador).toEqual([0, 1]);
  });
});

/* ── Individual ── */

describe('Individual', () => {
  it('un solo panel, sin tope ni «¡Primero!», y gana él', () => {
    const items = ['gato', 'pato'].map(w => entrada('es', 'p34', w));
    let p = sinPrevia(nuevaPartidaAhorcado({ lengua: 'es', tramo: 'p34', items, semilla: 2, palabras: 1, globos: 6, solo: true }));
    expect(p.equipos[1].item).toBeNull();
    expect(puedeTocar(p, 1)).toBe(false);
    expect(haz(p, { tipo: 'letra', equipo: 1, tecla: 'A' })).toBe(p);
    p = resolverConLetras(p, 0);
    expect(p.equipos[0]).toMatchObject({ primero: false, puntosPalabra: 3 + 6 });
    expect(p.tope).toBeNull();
    expect(p.fase).toBe('palabra');
    p = haz(p, { tipo: 'seguir' });
    expect(p.ganador).toEqual([0]);
  });

  it('el récord se guarda por lengua, tramo, foco, globos y palabras, y solo si mejora', () => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) });
    try {
      const clave = claveRecordAhorcado('va', 'p56', 'ortografia', 6, 7);
      expect(clave).toBe('va|p56|ortografia|6|7');
      expect(leerRecordAhorcado(clave)).toBeNull();
      expect(apuntarRecordAhorcado(clave, { puntos: 30, resueltas: 5 })).toBeNull();
      expect(apuntarRecordAhorcado(clave, { puntos: 25, resueltas: 7 })).toEqual({ puntos: 30, resueltas: 5 });
      expect(leerRecordAhorcado(clave)).toEqual({ puntos: 30, resueltas: 5 });
      apuntarRecordAhorcado(clave, { puntos: 30, resueltas: 6 });
      expect(leerRecordAhorcado(clave)).toEqual({ puntos: 30, resueltas: 6 });
      expect(JSON.parse(m.get('aulapro_ahorcado_record')!)).toHaveProperty(clave);
      expect(leerRecordAhorcado(claveRecordAhorcado('es', 'p56', 'ortografia', 6, 7))).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

/* ── El repaso ── */

describe('las sílabas de «La palabra»', () => {
  it('la h intercalada no impide el diptongo: AHU-MA-DO, PROHI-BIR, BUHAR-DI-LLA; con hiato o prefijo, se parte', () => {
    expect(silabasDe('ahumado', 'es')).toBe('AHU-MA-DO');
    expect(silabasDe('prohibir', 'es')).toBe('PROHI-BIR');
    expect(silabasDe('ahuyentar', 'es')).toBe('AHU-YEN-TAR');
    expect(silabasDe('cohibir', 'es')).toBe('COHI-BIR');
    expect(silabasDe('buhardilla', 'es')).toBe('BUHAR-DI-LLA');
    expect(silabasDe('búho', 'es')).toBe('BÚ-HO');
    expect(silabasDe('prehistoria', 'es')).toBe('PRE-HIS-TO-RIA');
    expect(silabasDe('cacahuete', 'es')).toBe('CA-CA-HUE-TE');
  });

  it('toda palabra castellana del banco con vocal, h y vocal cerrada sin tilde (o al revés) está mirada', () => {
    // Las que `silabear` parte bien a propósito (prefijo o h tras consonante en la sílaba)
    const MIRADAS = new Set(['prehistoria', 'cacahuete', ...Object.keys(SILABAS_H_INTERCALADA)]);
    for (const t of TRAMOS) for (const x of bancoAhorcado('es', t.id)) {
      if (/[aeiou]h[iu]|[iu]h[aeiou]/i.test(x.palabra)) expect(MIRADAS, `${t.id} ${x.palabra}: ${silabasDe(x.palabra, 'es')}`).toContain(x.palabra);
    }
  });
});

describe('el repaso', () => {
  it('primero las no resueltas y después las resueltas con más letras falladas, con «No estaban»', () => {
    let p = partida(['gato', 'pato', 'pelo', 'mesa'], { palabras: 3 });
    // 1.ª: el rojo falla dos y resuelve; 2.ª: el rojo aterriza; 3.ª: el rojo falla una y resuelve
    const fallarYResolver = (q: PartidaAhorcado, n: number) => {
      for (let k = 0; k < n; k++) { while (!puedeTocar(q, 0)) q = durante(q, 100); q = haz(q, { tipo: 'letra', equipo: 0, tecla: letraQueNoEsta(q, 0) }); }
      while (!puedeTocar(q, 0)) q = durante(q, 100);
      return resolverConLetras(q, 0);
    };
    p = fallarYResolver(p, 2); const a = p.equipos[0].item!.id; p = sinPrevia(haz(p, { tipo: 'saltar', equipo: 1 }, { tipo: 'seguir' }));
    p = caer(p, 0); const b = p.equipos[0].item!.id; p = sinPrevia(haz(p, { tipo: 'saltar', equipo: 1 }, { tipo: 'seguir' }));
    p = fallarYResolver(p, 1); const c = p.equipos[0].item!.id;
    const rep = falladasDe(p, 0);
    expect(rep.map(x => x.item.id)).toEqual([b, a, c]);
    expect(rep[0]).toMatchObject({ resuelta: false });
    expect(rep[1].noEstaban).toHaveLength(2);
    expect(falladasDe(p, 0, 2)).toHaveLength(2);
    expect(dificilesDePartida(p)).toContain(b);
    expect(dadosDePartida(p)).toHaveLength(6);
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

  it('de partida: 5 palabras y 8 globos en 1.º y 2.º, 7 y 6 en el resto; «Quién juega» en tarjetas; la letra solo en 1.º y 2.º', () => {
    const def = defAhorcado({ lengua: 'es', dePartida: 'es', hayVoz: true });
    expect(def.juego).toBe('ahorcado');
    expect(def.tramos).toEqual(TRAMOS_AHORCADO.es);
    const p12 = sanearAjustes(def, null, 'p12');
    expect(p12).toMatchObject({ duracion: 5, propias: { globos: 8, modo: 'equipos', lengua: 'es', letra: 'mayusculas' } });
    const e12 = sanearAjustes(def, null, 'e12');
    expect(e12).toMatchObject({ duracion: 7, propias: { globos: 6 } });
    expect(propiasDe(def, 'p12').map(o => o.clave)).toContain('letra');
    expect(propiasDe(def, 'p34').map(o => o.clave)).not.toContain('letra');
    expect(def.propias!.find(o => o.clave === 'modo')!.tarjetas).toBe(true);
    expect(def.idiomaVoz).toBe('es');
    expect(defAhorcado({ lengua: 'en', hayVoz: false }).idiomaVoz).toBeNull();
    expect(def.langFocos).toBe('es-ES');
    expect(defAhorcado({ lengua: 'va' }).langFocos).toBe('ca-ES-valencia');
    expect(defAhorcado({ lengua: 'en' }).langFocos).toBeUndefined();
    expect(defAhorcado({ lengua: 'va', dePartida: 'va' }).propias!.find(o => o.clave === 'lengua')!.dePartida).toBe('va');
    const o = opcionesDeAjustes({ ...e12, propias: { ...e12.propias, modo: 'clase', lengua: 'en' } }, 'es');
    expect(o).toEqual({ lengua: 'en', solo: true, globos: 6, palabras: 7, minusculas: false });
  });

  it('los cinco tramos en las tres lenguas', () => {
    for (const l of ['es', 'va', 'en'] as const) expect(TRAMOS_AHORCADO[l]).toEqual(TRAMOS.map(t => t.id));
  });
});

/* ── La simulación: jugar al azar nunca gana a pensar ── */

/** Las letras de cada lengua de más a menos frecuentes (lo que un equipo que piensa sabe de su lengua). */
const FRECUENTES: Record<LenguaAhorcado, string> = {
  es: 'EAOSRNIDLCTUMPBGVYQHFZJÑXKW',
  va: 'EASRILTNOCUDMPVQGBFXÇJHZYKW',
  en: 'ETAOINSHRDLCUMWFGYPBVKJXQZ',
};

/**
 * «azar»: una tecla al azar en cuanto puede (300 ms) y, de vez en cuando, «¡Lo sé!» con letras al azar. «caer»: falla
 * aposta para aterrizar enseguida. «frecuentes»: las letras más frecuentes de la lengua, deprisa y sin mirar la pista.
 * «piensa»: tarda 2,5 s en cada decisión y **no conoce la lista del banco** (ningún alumno la conoce): entiende la pista
 * con probabilidad `ENTIENDE` (por palabra) y entonces sabe la palabra; si no, toca las letras frecuentes de su lengua
 * y, con uno o dos huecos, a veces la reconoce en el panel casi lleno (`RECONOCE`) y la escribe con «¡Lo sé!».
 * «rapido»: lo mismo, deprisa (300 ms) y sin mirar la pista (nunca la entiende).
 */
type Estrategia = 'azar' | 'piensa' | 'caer' | 'frecuentes' | 'rapido';

/** Lo que un equipo que lee la pista la entiende: con dibujo en Primaria, más; con la definición de ESO, menos. */
const ENTIENDE = (t: Tramo): number => (esEso(t) ? 0.6 : 0.75);
/** Lo que reconoce la palabra con el panel casi lleno (uno o dos huecos) sin haber entendido la pista. */
const RECONOCE = 0.5;

interface Agente { estrategia: Estrategia; listo: number; plan: AccionAhorcado[]; conoce: Map<string, boolean>; reconoce: Map<string, boolean> }

/** Lo que decide un agente: su plan de acciones y cuánto tarda en hacer la primera. */
function decidir(p: PartidaAhorcado, i: IndiceEquipo, ag: Agente, az: Azar): { plan: AccionAhorcado[]; tarda: number } {
  const e = p.equipos[i];
  const libres = TECLADO[p.lengua].filter(t => !e.probadas.includes(t));
  const letra = (tecla: string): AccionAhorcado => ({ tipo: 'letra', equipo: i, tecla });
  const loSe = (teclas: string[]): AccionAhorcado[] => [{ tipo: 'loSe', equipo: i }, ...teclas.map(letra), { tipo: 'comprobar', equipo: i }];
  const frecuente = () => letra([...FRECUENTES[p.lengua]].find(t => libres.includes(t))!);
  if (ag.estrategia === 'caer') {
    const mala = libres.find(t => !letrasDe(e.item!.palabra).includes(t))!;
    return { plan: [letra(mala)], tarda: 300 };
  }
  if (ag.estrategia === 'frecuentes') return { plan: [frecuente()], tarda: 300 };
  if (ag.estrategia === 'azar') {
    // De vez en cuando, «¡Lo sé!» con letras al azar
    if (az() < 0.08) return { plan: loSe(huecosDe(e).map(() => TECLADO[p.lengua][Math.floor(az() * TECLADO[p.lengua].length)])), tarda: 300 };
    return { plan: [letra(libres[Math.floor(az() * libres.length)])], tarda: 300 };
  }
  // «piensa» y «rapido»: solo lo que ve un equipo (la pista, el panel y su lengua), nunca la lista del banco
  const tarda = ag.estrategia === 'rapido' ? 300 : 2500;
  const id = e.item!.id;
  if (!ag.conoce.has(id)) ag.conoce.set(id, ag.estrategia === 'piensa' && az() < ENTIENDE(p.tramo));
  const faltan = letrasQueFaltan(e);
  if (ag.conoce.get(id)) {
    if (faltan.length <= 2 || az() < 0.3) return { plan: loSe(huecosDe(e)), tarda };
    const orden = [...FRECUENTES[p.lengua]].filter(t => faltan.includes(t));
    return { plan: [letra(orden[0] ?? faltan[0])], tarda };
  }
  // No la sabe: las letras frecuentes y, con el panel casi lleno, a veces la reconoce
  if (huecosDe(e).length <= 2) {
    if (!ag.reconoce.has(id)) ag.reconoce.set(id, az() < RECONOCE);
    if (ag.reconoce.get(id)) return { plan: loSe(huecosDe(e)), tarda };
  }
  return { plan: [frecuente()], tarda };
}

/** Juega una partida entera con el reductor y un reloj simulado. */
function simular(lengua: LenguaAhorcado, tramo: Tramo, semilla: number, estrategias: [Estrategia, Estrategia]): PartidaAhorcado {
  // Con el banco de verdad, «Mezcla» (todas las palabras del tramo)
  const items = itemsDe(bancoAhorcado(lengua, tramo), tramo, MEZCLA);
  const az = azarConSemilla(semilla * 7919 + 13).azar;
  let p = nuevaPartidaAhorcado({ lengua, tramo, items, semilla, palabras: 7, globos: 6 });
  const agentes: Agente[] = estrategias.map(estrategia => ({ estrategia, listo: 0, plan: [], conoce: new Map(), reconoce: new Map() }));
  const TICK = 100;
  for (let guarda = 0; guarda < 20_000 && p.fase !== 'fin' && p.fase !== 'cierre'; guarda++) {
    p = reducirAhorcado(p, { tipo: 'tick', ahora: p.ahora + TICK });
    if (p.fase === 'palabra') { p = reducirAhorcado(p, { tipo: 'seguir' }); continue; }
    for (const i of [0, 1] as const) {
      const ag = agentes[i];
      if (!puedeTocar(p, i)) { if (p.equipos[i].estado !== 'escribiendo') ag.plan = []; continue; }
      if (p.ahora < ag.listo) continue;
      if (ag.plan.length === 0) {
        const d = decidir(p, i, ag, az);
        ag.plan = d.plan;
        ag.listo = p.ahora + d.tarda;
        continue;
      }
      p = reducirAhorcado(p, ag.plan.shift()!);
      // Escribir dentro de «¡Lo sé!» va deprisa
      ag.listo = p.ahora + (ag.plan.length > 0 ? 300 : 0);
    }
  }
  return p;
}

describe('la simulación: jugar al azar nunca gana a pensar', () => {
  const tramos = TRAMOS.map(t => t.id);
  for (const lengua of ['es', 'va', 'en'] as const) {
    it(`${lengua}: 40 partidas por tramo, «piensa» contra «azar», contra quien se deja caer, contra las letras frecuentes y contra quien va deprisa sin mirar la pista`, () => {
      for (const tramo of tramos) {
        let sumaPiensa = 0, sumaAzar = 0;
        for (let s = 1; s <= 40; s++) {
          // Cada uno en cada lado la mitad de las veces
          const piensaEs: IndiceEquipo = s % 2 === 0 ? 0 : 1;
          const est: [Estrategia, Estrategia] = piensaEs === 0 ? ['piensa', 'azar'] : ['azar', 'piensa'];
          const p = simular(lengua, tramo, s, est);
          expect(p.ganador, `${lengua} ${tramo} ${s}`).not.toBeNull();
          const piensa = p.equipos[piensaEs], azar = p.equipos[piensaEs === 0 ? 1 : 0];
          // «Piensa» gana o empata; «azar» no gana ninguna
          expect(p.ganador, `${lengua} ${tramo} ${s}: ${piensa.puntos} contra ${azar.puntos}`).toContain(piensaEs);
          expect(piensa.puntos).toBeGreaterThanOrEqual(azar.puntos);
          sumaPiensa += piensa.puntos;
          sumaAzar += azar.puntos;

          const c = simular(lengua, tramo, s + 1000, piensaEs === 0 ? ['piensa', 'caer'] : ['caer', 'piensa']);
          expect(c.ganador, `caer ${lengua} ${tramo} ${s}`).toEqual([piensaEs]);
        }
        // Tampoco gana quien toca deprisa las letras frecuentes sin mirar la pista
        for (let s = 1; s <= 40; s++) {
          const q = simular(lengua, tramo, s + 2000, s % 2 === 0 ? ['piensa', 'frecuentes'] : ['frecuentes', 'piensa']);
          expect(q.ganador, `frecuentes ${lengua} ${tramo} ${s}`).toEqual([s % 2 === 0 ? 0 : 1]);
        }
        // Ni quien sabe lo mismo que «piensa» pero va deprisa sin mirar la pista: «piensa» gana casi siempre
        let ganaPiensa = 0;
        for (let s = 1; s <= 40; s++) {
          const q = simular(lengua, tramo, s + 3000, s % 2 === 0 ? ['piensa', 'rapido'] : ['rapido', 'piensa']);
          if (q.ganador!.length === 1 && q.ganador![0] === (s % 2 === 0 ? 0 : 1)) ganaPiensa++;
        }
        expect(ganaPiensa, `rapido ${lengua} ${tramo}`).toBeGreaterThanOrEqual(36);
        expect(sumaPiensa, `${lengua} ${tramo}: ${sumaPiensa} contra ${sumaAzar}`).toBeGreaterThan(3 * sumaAzar);
      }
    });
  }
});
