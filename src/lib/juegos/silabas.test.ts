import { describe, expect, it } from 'vitest';
import {
  analizar, conTonica, diptongosDe, quitarTildes, reglaDe, silabear, tieneTrabada, tildePorRegla, vocalesDe, vocalesParaElegir,
} from './silabas';

/** Separaciones comprobadas con la Ortografía de la RAE (2010). */
const SEPARACIONES: Record<string, string> = {
  // Consonantes entre vocales: una, dos, tres y cuatro
  mesa: 'me-sa', perro: 'pe-rro', llave: 'lla-ve', coche: 'co-che', carta: 'car-ta', libro: 'li-bro',
  ciempiés: 'ciem-piés', instante: 'ins-tan-te', obstáculo: 'obs-tá-cu-lo', construir: 'cons-truir',
  transporte: 'trans-por-te', abstracto: 'abs-trac-to', avestruz: 'a-ves-truz', hámster: 'háms-ter', puzle: 'puz-le',
  examen: 'e-xa-men', taxi: 'ta-xi', aritmética: 'a-rit-mé-ti-ca', magnífico: 'mag-ní-fi-co',
  // Dígrafos y la u muda
  queso: 'que-so', guitarra: 'gui-ta-rra', aquí: 'a-quí', guerra: 'gue-rra', pingüino: 'pin-güi-no', agua: 'a-gua',
  // Diptongos y triptongos
  camión: 'ca-mión', huésped: 'hués-ped', cuídate: 'cuí-da-te', ruido: 'rui-do', ciudad: 'ciu-dad', buey: 'buey',
  averiguáis: 'a-ve-ri-guáis', veintiún: 'vein-tiún', lingüística: 'lin-güís-ti-ca',
  // Hiatos (también con h en medio)
  león: 'le-ón', maíz: 'ma-íz', búho: 'bú-ho', baúl: 'ba-úl', día: 'dí-a', guía: 'guí-a', ahí: 'a-hí',
  prohíbe: 'pro-hí-be', aéreo: 'a-é-re-o', leer: 'le-er', zanahoria: 'za-na-ho-ria', léetelo: 'lé-e-te-lo',
  // La y: vocal al final, consonante delante de vocal
  rey: 'rey', reyes: 're-yes', estoy: 'es-toy', virrey: 'vi-rrey', mayo: 'ma-yo', muy: 'muy', Paraguay: 'Pa-ra-guay',
  // Mayúsculas y tildes se conservan
  MARIPOSA: 'MA-RI-PO-SA', Cómetelo: 'Có-me-te-lo',
};

describe('silabear', () => {
  it('separa como la Ortografía de la RAE', () => {
    for (const [p, s] of Object.entries(SEPARACIONES)) expect(silabear(p).join('-'), p).toBe(s);
  });
  it('las sílabas unidas son la palabra', () => {
    for (const p of Object.keys(SEPARACIONES)) expect(silabear(p).join('')).toBe(p);
  });
});

describe('analizar', () => {
  const tipos: [string, string, boolean][] = [
    ['camión', 'aguda', true], ['reloj', 'aguda', false], ['estoy', 'aguda', false], ['examen', 'llana', false],
    ['árbol', 'llana', true], ['lápiz', 'llana', true], ['música', 'esdrujula', true], ['cómetelo', 'sobresdrujula', true],
    ['sol', 'monosilaba', false], ['fue', 'monosilaba', false], ['maíz', 'aguda', true], ['búho', 'llana', true],
    // La s detrás de otra consonante cuenta como consonante: llana con tilde y aguda sin ella
    ['bíceps', 'llana', true], ['cómics', 'llana', true], ['fórceps', 'llana', true], ['robots', 'aguda', false],
  ];
  it('la sílaba tónica, el tipo y la tilde', () => {
    for (const [p, tipo, tilde] of tipos) {
      const a = analizar(p);
      expect(a.tipo, p).toBe(tipo);
      expect(a.tilde, p).toBe(tilde);
      expect(tildePorRegla(a), p).toBe(tilde);
    }
  });
  it('sin tilde, la tónica sale de la regla general: llana en vocal, n o s; aguda en lo demás (y la y)', () => {
    expect(conTonica(analizar('camiones'))).toBe('ca-MIO-nes');
    expect(conTonica(analizar('papel'))).toBe('pa-PEL');
    expect(conTonica(analizar('jersey'))).toBe('jer-SEY');
    expect(conTonica(analizar('robots'))).toBe('ro-BOTS');
  });
  it('dónde va la tilde, y si hay diptongo o hiato', () => {
    const c = analizar('canción');
    expect(c.silabas[c.tonica][c.vocalTilde]).toBe('ó');
    expect(c.diptongoTonica).toBe(true);
    expect(analizar('maíz').hiatoTilde).toBe(true);
    expect(analizar('león').hiato).toBe(true);
    expect(analizar('león').hiatoTilde).toBe(false);
    expect(analizar('ruido').diptongoTonica).toBe(true);
  });
  it('las vocales para elegir: más de una en la tónica, sin la u muda', () => {
    expect(vocalesParaElegir(analizar('canción'))).toEqual([1, 2]);
    expect(vocalesParaElegir(analizar('guía'))).toEqual([]);
    expect(vocalesParaElegir(analizar('maíz'))).toEqual([]);
    expect(vocalesDe('que')).toEqual([2]);
    expect(vocalesDe('güis')).toEqual([1, 2]);
  });
  it('sin tildes: lo que se ve en las piedras, con la ü y la ñ', () => {
    expect(quitarTildes('Pingüino, camión, montaña, ÁRBOL')).toBe('Pingüino, camion, montaña, ARBOL');
  });
});

describe('las reglas', () => {
  const casos: [string, string, string?][] = [
    ['camión', 'dip-abierta'], ['sofá', 'aguda-vocal'], ['compás', 'aguda-s'], ['reloj', 'aguda-cons'], ['estoy', 'aguda-y'],
    ['mesa', 'llana-vocal'], ['examen', 'llana-n'], ['lunes', 'llana-s'], ['árbol', 'llana-cons'], ['música', 'esdrujula'],
    ['cómetelo', 'sobresdrujula'], ['maíz', 'hiato-cerrada'], ['león', 'hiato-abiertas'], ['cuídate', 'dip-cerradas'],
    ['ruido', 'dip-sin'], ['sol', 'mono'], ['fue', 'mono-dip'], ['camiones', 'plural-pierde', 'camión'],
    ['exámenes', 'plural-gana', 'examen'],
  ];
  it('cada palabra tiene la suya', () => {
    for (const [p, id, singular] of casos) expect(reglaDe(analizar(p), singular).id, p).toBe(id);
  });
  it('de 15 palabras como mucho, sin rayas largas, y nombran lo que pasa', () => {
    for (const [p, , singular] of casos) {
      const r = reglaDe(analizar(p), singular).texto;
      expect(r.split(/\s+/).length, r).toBeLessThanOrEqual(15);
      expect(r).not.toMatch(/[—–]/);
    }
    expect(reglaDe(analizar('maíz')).texto).toBe('ma-ÍZ: la i suena fuerte y se separa de la a. Hiato: lleva tilde.');
    expect(reglaDe(analizar('canción')).texto).toBe('can-CIÓN: aguda acabada en n, con tilde. Diptongo io: la tilde va en la o.');
    expect(reglaDe(analizar('examen')).texto).toBe('Suena fuerte XA, la penúltima: es llana. Llana acabada en n: no lleva tilde.');
    expect(reglaDe(analizar('reloj')).texto).toContain('acabada en j: no lleva tilde');
    expect(reglaDe(analizar('ahí')).texto).toContain('se separa de la a');
    expect(reglaDe(analizar('día')).texto).toContain('se separa de la a');
    expect(reglaDe(analizar('bíceps')).texto).toBe('Suena fuerte BÍ, la penúltima: es llana. Llana acabada en ps: lleva tilde.');
    expect(reglaDe(analizar('cómics')).id).toBe('llana-cons');
    expect(reglaDe(analizar('robots')).texto).toContain('Aguda acabada en ts: no lleva tilde.');
  });
});

describe('1.º y 2.º: trabadas y diptongos', () => {
  it('reconoce las sílabas trabadas', () => {
    expect(tieneTrabada(['plá', 'ta', 'no'])).toBe(true);
    expect(tieneTrabada(['co', 'co', 'dri', 'lo'])).toBe(true);
    expect(tieneTrabada(['ár', 'bol'])).toBe(false);
    expect(tieneTrabada(['ca', 'rro'])).toBe(false);
    expect(tieneTrabada(['lla', 've'])).toBe(false);
  });
  it('y los diptongos', () => {
    expect(diptongosDe(['hue', 'vo'])).toEqual(['ue']);
    expect(diptongosDe(['rey'])).toEqual(['ey']);
    expect(diptongosDe(['gui', 'ta', 'rra'])).toEqual([]);
    expect(diptongosDe(['que', 'so'])).toEqual([]);
  });
});
