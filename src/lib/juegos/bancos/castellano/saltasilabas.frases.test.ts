/**
 * El banco de ESO de «Saltasílabas» (`frases.ts`): lo que el código puede comprobar. Cada palabra de cada frase está
 * bien acentuada según las reglas (las generales, de `silabas.ts`, o las diacríticas e interrogativas, de
 * `tildeFrase.ts`), el tamaño de cada tramo (apartado 3 de docs/JUEGOS_DISENO.md), lo que no puede entrar y las
 * compuestas y los -mente. Que ninguna frase sin tilde (o con otra) sea otra frase correcta se revisó a mano con un
 * diccionario ortográfico (2-12-2026): lo que se quitó por eso está en `AMBIGUAS`.
 */
import { describe, expect, it } from 'vitest';
import { analizar, quitarTildes, silabear, tildePorRegla } from '../../silabas';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { DIACRITICAS, INTERROGATIVOS, analizarFrase, esMente, normal, palabrasDe, reglaDePalabra } from '../../tildeFrase';
import { MAX_PIEDRAS, bancoSaltasilabas, reglaDeItem } from '../../saltasilabas';
import { COMPUESTOS_E34, FRASES_E12, FRASES_E34, MENTE_E34 } from './frases';

const TODAS = [...FRASES_E12, ...FRASES_E34];

/** Lo que no entra en ninguna frase: «solo», los demostrativos (la RAE admite su tilde si hay ambigüedad), «mas». */
const PROHIBIDAS = new Set([
  'solo', 'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella', 'aquellos', 'aquellas',
  'mas', 'guion', 'truhan', 'lio', 'hui', 'fie', 'crie', 'rio',
]);

/**
 * Frases que se quitaron al revisarlas con el diccionario: con otra tilde eran otra frase correcta. Que no vuelvan.
 * («Te invitó a un té», «Necesitó más tiempo», «Me preguntó qué habrá», «No me explicó cómo», «Aun cansado»…)
 */
const AMBIGUAS = [
  'Te invito a un té caliente.', 'Necesito más tiempo para pensar.', 'Después de clase, te llamo.',
  'Te espero en la puerta del colegio.', 'Me pregunto qué habrá en la caja.', 'Me preguntó cuánto costaba el libro.',
  'Me pregunto cómo lo habrá hecho.', 'No me explico cómo ha podido pasar.', 'No sabes cuánto me alegro.',
  'Aun cansado, siguió corriendo hasta la meta.', 'Aún recuerdo mi primer día de clase.', 'Hoy hace aún más calor que ayer.',
  'Inútilmente buscó las llaves por toda la casa.', 'Aun sin ganas, terminó los deberes.',
];

const sinCorchetes = (f: string) => f.replace(/[[\]]/g, '');

describe('las frases de ESO de «Saltasílabas»', () => {
  it('de 5 a 10 palabras y de 0 a 3 tildes, con mayúscula al principio y su punto o sus signos', () => {
    const mal: string[] = [];
    for (const f of TODAS) {
      const a = analizarFrase(f);
      if (a.palabras.length < 5 || a.palabras.length > 10) mal.push(`${f}: ${a.palabras.length} palabras`);
      if (a.tildes > 3) mal.push(`${f}: ${a.tildes} tildes`);
      if (!/^[¿¡]?[A-ZÁÉÍÓÚÑ]/.test(a.texto)) mal.push(`${f}: sin mayúscula`);
      if (!/[.?!]$/.test(a.texto)) mal.push(`${f}: sin punto`);
      if ((a.texto.match(/¿/g) ?? []).length !== (a.texto.match(/\?/g) ?? []).length) mal.push(`${f}: ¿?`);
      if ((a.texto.match(/¡/g) ?? []).length !== (a.texto.match(/!/g) ?? []).length) mal.push(`${f}: ¡!`);
      for (const w of a.palabras) if (!/^[A-Za-záéíóúÁÉÍÓÚñÑü]+$/.test(w.limpia)) mal.push(`${f}: «${w.texto}»`);
    }
    expect(mal).toEqual([]);
  });

  it('cada palabra lleva la tilde que piden las reglas', () => {
    const mal: string[] = [];
    for (const f of TODAS) {
      const a = analizarFrase(f);
      a.palabras.forEach((w, k) => {
        const l = normal(w.limpia);
        const base = quitarTildes(l);
        const anterior = k > 0 ? normal(a.palabras[k - 1].limpia) : '';
        if (base in DIACRITICAS) {
          const d = DIACRITICAS[base];
          if (l !== d.con && l !== d.sin) mal.push(`${f}: «${l}»`);
          return;
        }
        // Los interrogativos: con tilde o sin ella según pregunten (la prueba de abajo)
        if (INTERROGATIVOS.has(base) || (base === 'que' && anterior === 'por')) return;
        // Lo demás, por las reglas generales (también los -mente y «porqué»)
        if (tildePorRegla(analizar(l)) !== w.tilde) mal.push(`${f}: «${w.limpia}» debería ir ${w.tilde ? 'sin' : 'con'} tilde`);
        // Y la tilde, en su vocal
        if (w.tilde && analizar(l).vocalTilde < 0) mal.push(`${f}: «${w.limpia}»`);
      });
    }
    expect(mal).toEqual([]);
  });

  it('los interrogativos con tilde preguntan o exclaman: con signos o tras un verbo de saber, preguntar o decir', () => {
    // Una comprobación gruesa: un interrogativo con tilde sin ¿ ni ¡ tiene antes alguna de estas palabras
    const INTRODUCEN = new Set(['sé', 'sabe', 'sabes', 'saber', 'preguntamos', 'preguntó', 'dime', 'averigua', 'idea', 'entiendo',
      'imaginas', 'mira', 'verás', 'fíjate', 'pregúntale', 'recuerdo', 'explícame', 'quiero', 'gustaría', 'el', 'su', 'tiene',
      'dijo', 'dijiste', 'entendió', 'cortésmente']);
    const mal: string[] = [];
    for (const f of TODAS) {
      const a = analizarFrase(f);
      a.palabras.forEach((w, k) => {
        const base = quitarTildes(normal(w.limpia));
        if (!w.tilde || !(INTERROGATIVOS.has(base) || base === 'porque')) return;
        if (/[¿¡]/.test(a.texto)) return;
        if (!a.palabras.slice(0, k).some(x => INTRODUCEN.has(normal(x.limpia)))) mal.push(f);
      });
    }
    expect(mal).toEqual([]);
  });

  it('nada prohibido, sin repetir y sin las que se quitaron por ambiguas', () => {
    const palabras = TODAS.flatMap(f => analizarFrase(f).palabras.map(w => normal(w.limpia)));
    expect(palabras.filter(w => PROHIBIDAS.has(w))).toEqual([]);
    const textos = TODAS.map(sinCorchetes);
    expect(textos.filter((t, k) => textos.indexOf(t) !== k)).toEqual([]);
    expect(textos.filter(t => AMBIGUAS.includes(t))).toEqual([]);
    const b = bancoSaltasilabas();
    expect(idsRepetidos([...b.e12, ...b.ge12, ...b.e34, ...b.ge34, ...b.c34])).toEqual([]);
  });

  it('la trampa entre corchetes es una sola palabra sin tilde', () => {
    for (const f of TODAS) {
      const a = analizarFrase(f);
      const marcadas = a.palabras.filter(w => w.trampa);
      expect(marcadas.length, f).toBeLessThanOrEqual(1);
      for (const w of marcadas) expect(w.tilde, f).toBe(false);
    }
  });

  it('cada palabra tiene su regla, de 15 palabras como mucho, sin rayas largas', () => {
    for (const f of TODAS) {
      const a = analizarFrase(f);
      a.palabras.forEach((_, k) => {
        const r = reglaDePalabra(a, k);
        expect(palabrasDe(r.texto), `${f} ${k}: ${r.texto}`).toBeLessThanOrEqual(15);
        expect(r.texto).not.toMatch(/—/);
      });
    }
  });
});

describe('el tamaño de ESO (apartado 3, «Tamaño del banco»)', () => {
  const b = bancoSaltasilabas();
  const frases = (xs: readonly string[]) => xs.map(analizarFrase);
  const cuenta = (xs: readonly string[], w: string) => frases(xs).filter(f => f.palabras.some(p => normal(p.limpia) === w)).length;

  it('1.º y 2.º: 120 frases o más; cada monosílabo diacrítico 8 veces o más, con y sin tilde; 20 sin ninguna', () => {
    expect(FRASES_E12.length).toBeGreaterThanOrEqual(120);
    for (const d of ['tu', 'el', 'mi', 'si', 'se', 'te', 'de']) {
      const { con, sin } = DIACRITICAS[d];
      expect(cuenta(FRASES_E12, con), con).toBeGreaterThanOrEqual(8);
      expect(cuenta(FRASES_E12, sin), sin).toBeGreaterThanOrEqual(8);
    }
    expect(cuenta(FRASES_E12, 'más')).toBeGreaterThanOrEqual(8);
    expect(frases(FRASES_E12).filter(f => f.tildes === 0).length).toBeGreaterThanOrEqual(20);
    expect(frases(FRASES_E12).filter(f => f.familia === 'pregunta').length).toBeGreaterThanOrEqual(25);
    expect(b.ge12.length).toBeGreaterThanOrEqual(15);
  });

  it('3.º y 4.º: 120 frases o más, y 60 compuestas y -mente o más; de todo lo que pide el apartado', () => {
    expect(FRASES_E34.length).toBeGreaterThanOrEqual(120);
    expect(b.c34.length).toBeGreaterThanOrEqual(60);
    const f = frases(FRASES_E34);
    expect(f.filter(x => x.familia === 'mente').length).toBeGreaterThanOrEqual(20);
    expect(f.filter(x => x.familia === 'pregunta').length).toBeGreaterThanOrEqual(40);
    expect(cuenta(FRASES_E34, 'aún')).toBeGreaterThanOrEqual(4);
    expect(cuenta(FRASES_E34, 'aun')).toBeGreaterThanOrEqual(4);
    expect(cuenta(FRASES_E34, 'porque')).toBeGreaterThanOrEqual(6);
    expect(f.filter(x => x.palabras.some((w, k) => k > 0 && normal(x.palabras[k - 1].limpia) === 'por' && normal(w.limpia) === 'qué')).length).toBeGreaterThanOrEqual(6);
    expect(f.filter(x => x.tildes === 0).length).toBeGreaterThanOrEqual(10);
    expect(b.ge34.length).toBeGreaterThanOrEqual(15);
  });

  it('las gigantes: 8 palabras o más y dos tildes o más', () => {
    for (const x of [...b.ge12, ...b.ge34]) {
      expect(x.frase!.palabras.length, x.palabra).toBeGreaterThanOrEqual(8);
      expect(x.frase!.tildes, x.palabra).toBeGreaterThanOrEqual(2);
    }
  });

  it('todos los moldes tienen pareja (los dos equipos reciben la misma forma)', () => {
    for (const xs of [b.e12, b.ge12, b.e34, b.ge34, b.c34, [...b.e34, ...b.c34]]) expect(firmasSinPareja(xs)).toEqual([]);
  });
});

describe('las compuestas y los -mente de 3.º y 4.º de ESO', () => {
  const b = bancoSaltasilabas();

  it('separadas a mano como el código, con la tilde que piden las reglas, y con su regla', () => {
    const mal: string[] = [];
    for (const raw of COMPUESTOS_E34.split(/\s+/).filter(Boolean)) {
      const [hand, origen] = raw.split('+');
      const p = hand.replace(/-/g, '');
      if (silabear(p).join('-') !== hand) mal.push(`${raw}: ${silabear(p).join('-')}`);
      if (tildePorRegla(analizar(p)) !== analizar(p).tilde) mal.push(`${raw}: tilde`);
      if (silabear(p).length > MAX_PIEDRAS) mal.push(`${raw}: largo`);
      // La palabra de la que sale cambia de tilde al unirse (si no, no hace falta decirla)
      if (origen && !analizar(origen).tilde && !analizar(p).tilde) mal.push(`${raw}: ${origen}`);
    }
    for (const raw of MENTE_E34.split(/\s+/).filter(Boolean)) {
      const adj = raw.replace(/-/g, '');
      if (silabear(adj).join('-') !== raw) mal.push(`${raw}: ${silabear(adj).join('-')}`);
      if (tildePorRegla(analizar(adj)) !== analizar(adj).tilde) mal.push(`${raw}: tilde`);
      if (!esMente(`${adj}mente`)) mal.push(raw);
    }
    expect(mal).toEqual([]);
    for (const x of b.c34) expect(palabrasDe(reglaDeItem(x).texto), reglaDeItem(x).texto).toBeLessThanOrEqual(15);
  });

  it('las reglas dicen lo que pasa con la tilde al unirse', () => {
    const r = (p: string) => reglaDeItem(b.c34.find(x => x.palabra === p)!).texto;
    expect(r('baloncesto')).toBe('ba-lon-CES-to: llana acabada en vocal, sin tilde. «balón» pierde la suya al unirse.');
    expect(r('veintidós')).toBe('vein-ti-DÓS: aguda acabada en s, con tilde, aunque «dos» no la lleve.');
    expect(r('rápidamente')).toBe('RÁ-pi-da-mente: «rápida» lleva tilde (esdrújula); el adverbio la conserva.');
    expect(r('felizmente')).toBe('fe-LIZ-mente: «feliz» no lleva tilde; el adverbio en -mente, tampoco.');
    expect(r('decimoséptimo')).toMatch(/^de-ci-mo-SÉP-ti-mo: esdrújula, siempre con tilde/);
    expect(r('mediodía')).toMatch(/Hiato/);
  });

  it('cada -mente y cada compuesta, una sola vez', () => {
    const ps = b.c34.map(x => x.palabra);
    expect(ps.filter((p, k) => ps.indexOf(p) !== k)).toEqual([]);
  });
});
