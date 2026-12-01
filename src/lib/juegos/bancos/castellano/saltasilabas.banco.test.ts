/**
 * El banco de «Saltasílabas» (`palabras.ts`): lo que el código puede comprobar. La columna escrita a mano (las sílabas
 * con guiones y el grupo de cada palabra) contra lo que calcula `silabas.ts`, el tamaño de cada tramo (apartado 3 de
 * docs/JUEGOS_DISENO.md) y lo que no puede entrar. Lo normativo lo revisa una persona.
 */
import { describe, expect, it } from 'vitest';
import { analizar, diptongosDe, quitarTildes, silabear, tildePorRegla } from '../../silabas';
import { dibujoPorId } from '../../dibujos';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { bancoSaltasilabas, MAX_PIEDRAS, type ItemSalta } from '../../saltasilabas';
import { DIBUJOS_P12, GIGANTES_P34, GIGANTES_P56, GRUPOS_P34, GRUPOS_P56, type GrupoPalabras } from './palabras';

const palabrasDe = (grupos: readonly GrupoPalabras[]) =>
  grupos.flatMap(g => g.palabras.split(/\s+/).filter(Boolean).map(raw => ({ g, raw, hand: raw.split('|')[0].replace(/!$/, '') })));

const TODOS = { GRUPOS_P34, GIGANTES_P34, GRUPOS_P56, GIGANTES_P56 };

/**
 * Lo que no entra: dobles acentuaciones aceptadas (las dos formas son correctas), los monosílabos que perdieron la
 * tilde en 2010, «sólo» y los demostrativos con tilde, y las palabras que **sin tilde o con la fuerza en otra sílaba
 * son otra palabra correcta** (las piedras salen sin tildes).
 */
const PROHIBIDAS = new Set([
  'periodo', 'video', 'chofer', 'coctel', 'futbol', 'beisbol', 'elite', 'pudin', 'olimpiada', 'reuma', 'cardiaco',
  'policiaco', 'zodiaco', 'amoniaco', 'maniaco', 'dinamo', 'omoplato', 'alveolo', 'torticolis', 'frijol', 'pelicano',
  'icono', 'gladiolo', 'medula', 'osmosis', 'anemona', 'bereber', 'elixir', 'reptil', 'misil', 'termostato', 'austriaco',
  'guion', 'truhan', 'fie', 'hui', 'huis', 'lie', 'lio', 'crie', 'crio', 'pio', 'rio', 'frio', 'liais', 'riais', 'solo', 'este', 'ese',
  'aquel', 'esta', 'esa', 'aquella',
  'papa', 'mama', 'bebe', 'numero', 'medico', 'paseo', 'ingles', 'domino', 'envio', 'sabana', 'maquina', 'pagina',
  'silaba', 'ultimo', 'publico', 'practico', 'circulo', 'calculo', 'titulo', 'liquido', 'fabrica', 'lagrima',
  'articulo', 'pacifico', 'dolar', 'continua', 'continuo', 'deseo', 'recreo', 'rodeo', 'sorteo', 'orbita', 'fabula',
  'sujeto', 'genero', 'opera', 'animo', 'limite', 'deposito', 'habito', 'critico', 'estudio', 'secretaria',
  // Revisión del 1-12-2026, con un diccionario ortográfico (todas las tildes posibles, con las mismas sílabas):
  // andén/anden, rocío/roció, diálogo/dialogó, triángulo/trianguló, libro/libró, tomate/tómate, baile/bailé…
  'anden', 'rocio', 'dialogo', 'triangulo', 'ordenes', 'magnifico', 'musica', 'estomago', 'oxigeno', 'autentico',
  'mascara', 'cascara', 'cubico', 'rustico', 'ovalo', 'solido', 'lampara', 'capsula', 'arboles', 'lapices',
  'naufrago', 'musculo', 'angulo', 'japones', 'ademas', 'jamas', 'cartel', 'libro', 'tomate', 'amigo', 'correo',
  'triunfo', 'aire', 'baile', 'peine', 'aceite', 'tilde', 'sustantivo', 'adjetivo', 'aparato',
]);

describe('el banco de palabras de «Saltasílabas»', () => {
  it('las sílabas escritas a mano, el grupo y la tilde coinciden con lo que calcula el código', () => {
    const errores: string[] = [];
    for (const [nombre, grupos] of Object.entries(TODOS)) {
      for (const { g, raw, hand } of palabrasDe(grupos)) {
        const p = hand.replace(/-/g, '');
        const a = analizar(p);
        if (silabear(p).join('-') !== hand) errores.push(`${nombre} ${raw}: se separa ${silabear(p).join('-')}`);
        if (a.tipo !== g.tipo) errores.push(`${nombre} ${raw}: es ${a.tipo}, no ${g.tipo}`);
        if (a.tilde !== g.tilde) errores.push(`${nombre} ${raw}: la tilde no es la del grupo`);
        if (tildePorRegla(a) !== a.tilde) errores.push(`${nombre} ${raw}: las reglas piden otra tilde`);
      }
    }
    expect(errores).toEqual([]);
  });

  it('cada palabra, una sola vez; sin mayúsculas ni signos', () => {
    const todas = Object.values(TODOS).flatMap(palabrasDe).map(x => x.hand.replace(/-/g, ''));
    expect(todas.filter((p, k) => todas.indexOf(p) !== k)).toEqual([]);
    expect(todas.filter(p => !/^[a-záéíóúüñ]+$/.test(p))).toEqual([]);
    const b = bancoSaltasilabas();
    expect(idsRepetidos([...b.p12, ...b.p34, ...b.g34, ...b.p56, ...b.g56])).toEqual([]);
  });

  it('nada prohibido: dobles acentuaciones, monosílabos de 2010, «tl», prefijos que parten la sílaba ni homógrafos', () => {
    const todas = Object.values(TODOS).flatMap(palabrasDe).map(x => x.hand.replace(/-/g, ''));
    expect(todas.filter(p => PROHIBIDAS.has(quitarTildes(p)))).toEqual([]);
    expect(todas.filter(p => /tl/.test(p))).toEqual([]);
    expect(todas.filter(p => /^(sub|des)[aeiouáéíóú]/.test(p))).toEqual([]);
    expect(todas.filter(p => silabear(p).length > MAX_PIEDRAS)).toEqual([]);
  });

  it('las trampas y los plurales con su singular están bien escritos', () => {
    for (const { raw } of Object.values(TODOS).flatMap(palabrasDe)) {
      const singular = raw.split('|')[1];
      if (!singular) continue;
      const a = analizar(raw.split('|')[0].replace(/-/g, ''));
      expect(a.tilde, raw).not.toBe(analizar(singular).tilde);
    }
  });
});

describe('el tamaño de cada tramo (apartado 3, «Tamaño del banco»)', () => {
  const b = bancoSaltasilabas();
  const cuenta = (xs: readonly ItemSalta[], f: (x: ItemSalta) => boolean) => xs.filter(f).length;

  it('1.º y 2.º: 80 dibujos o más, de una a cuatro sílabas, sin ambiguos ni hiatos, con gigantes de cuatro', () => {
    expect(b.p12.length).toBe(DIBUJOS_P12.length);
    expect(b.p12.length).toBeGreaterThanOrEqual(80);
    for (const x of b.p12) {
      const d = dibujoPorId(x.dibujo!);
      expect(d, x.dibujo).toBeDefined();
      expect(d!.es.ambigua, x.palabra).toBeFalsy();
      expect(x.silabas.length).toBeGreaterThanOrEqual(1);
      expect(x.silabas.length).toBeLessThanOrEqual(4);
      expect(analizar(x.palabra).hiato, x.palabra).toBe(false);
      // Solo los diptongos que se oyen en una sílaba: nada de «ra-dio» ni «a-vión»
      for (const dip of diptongosDe(x.silabas)) expect(['ue', 'ie', 'ua', 'au', 'ey'], x.palabra).toContain(dip);
    }
    expect(cuenta(b.p12, x => x.sencilla)).toBeGreaterThanOrEqual(60);
    expect(cuenta(b.p12, x => x.sencilla && x.gigante)).toBeGreaterThanOrEqual(6);
    expect(cuenta(b.p12, x => x.silabas.length === 1)).toBeGreaterThanOrEqual(4);
  });

  it('3.º y 4.º: 240 o más, con su reparto, 20 trampas y 25 gigantes; sin hiatos', () => {
    const todas = [...b.p34, ...b.g34];
    expect(todas.length).toBeGreaterThanOrEqual(240);
    expect(cuenta(todas, x => x.tipo === 'aguda' && x.tilde)).toBeGreaterThanOrEqual(40);
    expect(cuenta(todas, x => x.tipo === 'aguda' && !x.tilde)).toBeGreaterThanOrEqual(40);
    expect(cuenta(todas, x => x.tipo === 'llana' && x.tilde)).toBeGreaterThanOrEqual(40);
    expect(cuenta(todas, x => x.tipo === 'llana' && !x.tilde)).toBeGreaterThanOrEqual(40);
    expect(cuenta(todas, x => x.tipo === 'esdrujula')).toBeGreaterThanOrEqual(60);
    expect(cuenta(todas, x => x.trampa)).toBeGreaterThanOrEqual(20);
    expect(b.g34.length).toBeGreaterThanOrEqual(25);
    for (const x of b.g34) {
      expect(x.tipo, x.palabra).toBe('esdrujula');
      expect(x.silabas.length, x.palabra).toBeGreaterThanOrEqual(4);
    }
    expect(todas.filter(x => analizar(x.palabra).hiato).map(x => x.palabra)).toEqual([]);
  });

  it('5.º y 6.º: 240 o más, 80 con diptongo o hiato, 30 sobresdrújulas y 30 gigantes', () => {
    const todas = [...b.p56, ...b.g56];
    expect(todas.length).toBeGreaterThanOrEqual(240);
    expect(cuenta(todas, x => { const a = analizar(x.palabra); return a.hiato || a.diptongoTonica; })).toBeGreaterThanOrEqual(80);
    expect(cuenta(todas, x => x.tipo === 'sobresdrujula')).toBeGreaterThanOrEqual(30);
    expect(b.g56.length).toBeGreaterThanOrEqual(30);
    for (const x of b.g56) {
      const a = analizar(x.palabra);
      expect(x.tipo === 'sobresdrujula' || (x.tipo === 'esdrujula' && a.diptongo), x.palabra).toBe(true);
    }
  });

  it('todos los moldes tienen pareja (para dar a los dos equipos la misma forma)', () => {
    for (const xs of [b.p12, b.p34, b.g34, b.p56, b.g56, [...b.p56, ...b.p34]]) expect(firmasSinPareja(xs)).toEqual([]);
  });
});
