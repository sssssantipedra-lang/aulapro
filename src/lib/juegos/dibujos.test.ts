/**
 * El diccionario de dibujos de los juegos (30-11-2026): cada dibujo existe en `public/ilustraciones/`, cada palabra
 * tiene sus campos en los tres idiomas, las sílabas son la palabra, el artículo valenciano sigue la regla del
 * apóstrofo y las dudosas no se usan.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DIBUJOS, aOAn, ambArticle, articleVa, articuloEs, dibujoPorId, dibujosPara, pluralRegularIngles, rutaDibujo } from './dibujos';

const DIR = path.join(__dirname, '../../../public/ilustraciones');
const VOCALES = /[aeiouáéíóúü]/i;

describe('el diccionario de dibujos', () => {
  it('cada dibujo existe en el catálogo de la app y ninguno se repite', () => {
    const ids = DIBUJOS.map(d => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    const faltan = ids.filter(id => !fs.existsSync(path.join(DIR, `${id}.webp`)));
    expect(faltan).toEqual([]);
    expect(rutaDibujo('ani-gato')).toBe('ilustraciones/ani-gato.webp');
    expect(dibujoPorId('ani-gato')?.es.palabra).toBe('gato');
  });

  it('hay bastantes para Primaria: más de 150, y más de 80 inequívocos en castellano y en inglés', () => {
    expect(DIBUJOS.length).toBeGreaterThan(150);
    expect(dibujosPara('es', { soloDibujo: true }).length).toBeGreaterThan(80);
    expect(dibujosPara('en', { soloDibujo: true }).length).toBeGreaterThan(80);
  });

  it('cada palabra tiene sus campos en los tres idiomas', () => {
    for (const d of DIBUJOS) {
      for (const p of [d.es.palabra, d.va.palabra, d.en.palabra, d.en.pluralDe]) expect(p.trim(), d.id).not.toBe('');
      expect(['m', 'f'], d.id).toContain(d.es.genero);
      expect(['m', 'f'], d.id).toContain(d.va.genero);
      expect(['consonant', 'vocal', 'h'], d.id).toContain(d.va.inicio);
      expect(typeof d.va.dubtosa).toBe('boolean');
      expect(Array.isArray(d.va.acceptades)).toBe(true);
      expect(typeof d.en.ambigua).toBe('boolean');
      expect(typeof d.en.sonidoVocal).toBe('boolean');
      // Nada en mayúsculas salvo lo que lo pide (nombres propios dentro de una expresión)
      expect(d.es.palabra, d.id).toBe(d.es.palabra.toLowerCase());
    }
  });

  it('castellano: las sílabas unidas son la palabra y cada una lleva vocal', () => {
    for (const d of DIBUJOS) {
      expect(d.es.silabas.join(''), d.id).toBe(d.es.palabra);
      for (const s of d.es.silabas) expect(VOCALES.test(s), `${d.id}: «${s}»`).toBe(true);
    }
    expect(dibujoPorId('ani-pajaro')!.es.silabas).toEqual(['pá', 'ja', 'ro']);
    expect(dibujoPorId('ani-mariposa')!.es.silabas).toHaveLength(4);
    expect(dibujoPorId('ani-leon')!.es.silabas).toEqual(['le', 'ón']);
    expect(dibujoPorId('com-zanahoria')!.es.silabas).toEqual(['za', 'na', 'ho', 'ria']);
  });

  it('castellano: el artículo, también «el agua» y «el hada»', () => {
    expect(articuloEs(dibujoPorId('ani-gato')!)).toBe('el');
    expect(articuloEs(dibujoPorId('ani-rana')!)).toBe('la');
    expect(articuloEs(dibujoPorId('com-agua')!)).toBe('el');
    expect(articuloEs(dibujoPorId('cue-hada')!)).toBe('el');
    expect(articuloEs(dibujoPorId('esc-tijeras')!)).toBe('las');
    expect(articuloEs(dibujoPorId('esc-lapices')!)).toBe('los');
  });

  it('valenciano: cómo empieza cada palabra y el apóstrofo de la AVL', () => {
    for (const d of DIBUJOS) {
      const w = d.va.palabra.toLowerCase();
      const esperado = /^h[aeiouàèéíòóúïü]/.test(w) ? 'h' : /^[aeiouàèéíòóúïü]/.test(w) ? 'vocal' : 'consonant';
      expect(d.va.inicio, d.id).toBe(esperado);
      // Una femenina que empieza por i o u (con hache o sin ella) dice si son átonas: decide «la» o «l'»
      if (d.va.genero === 'f' && !d.va.plural && /^h?[iuíú]/.test(w)) expect(typeof d.va.iuAtona, d.id).toBe('boolean');
    }
    expect(ambArticle(dibujoPorId('ani-abeja')!)).toBe("l'abella");
    expect(ambArticle(dibujoPorId('cue-ojo')!)).toBe("l'ull");
    expect(ambArticle(dibujoPorId('nat-isla')!)).toBe("l'illa");
    expect(ambArticle(dibujoPorId('lug-hospital')!)).toBe("l'hospital");
    expect(ambArticle(dibujoPorId('ani-gato')!)).toBe('el gat');
    expect(ambArticle(dibujoPorId('cue-nariz')!)).toBe('el nas');
    expect(ambArticle(dibujoPorId('esc-tijeras')!)).toBe('les tisores');
    expect(ambArticle(dibujoPorId('cue-dientes')!)).toBe('les dents');
    expect(ambArticle(dibujoPorId('ani-zorro')!)).toBe('la rabosa');
    // Una femenina con i átona no se apostrofa
    const historia = { ...dibujoPorId('nat-isla')!, va: { ...dibujoPorId('nat-isla')!.va, palabra: 'història', iuAtona: true, inicio: 'h' as const } };
    expect(articleVa(historia)).toBe('la');
  });

  it('valenciano: las dudosas no se usan hasta revisarlas, y una forma aceptada nunca es la misma palabra', () => {
    const dudosas = DIBUJOS.filter(d => d.va.dubtosa).map(d => d.id);
    expect(dudosas.length).toBeGreaterThan(0);
    for (const id of dudosas) expect(dibujosPara('va').some(d => d.id === id)).toBe(false);
    for (const d of DIBUJOS) expect(d.va.acceptades, d.id).not.toContain(d.va.palabra);
  });

  it('inglés británico: el plural, a / an por el sonido y los ambiguos marcados', () => {
    expect(pluralRegularIngles('fox')).toBe('foxes');
    expect(pluralRegularIngles('butterfly')).toBe('butterflies');
    expect(pluralRegularIngles('monkey')).toBe('monkeys');
    expect(dibujoPorId('ani-oveja')!.en.pluralDe).toBe('sheep');
    expect(dibujoPorId('tec-raton')!.en.pluralDe).toBe('mice');
    expect(dibujoPorId('cue-lobo')!.en.pluralDe).toBe('wolves');
    expect(dibujoPorId('tra-autobus')!.en.pluralDe).toBe('buses');
    // Las que acaban en o, f o fe llevan su plural escrito a mano: aquí, todas
    const aMano: Record<string, string> = {
      potato: 'potatoes', tomato: 'tomatoes', volcano: 'volcanoes', piano: 'pianos', radio: 'radios', hippo: 'hippos',
      scarf: 'scarves', giraffe: 'giraffes', wolf: 'wolves',
    };
    for (const d of DIBUJOS) {
      if (d.en.plural || d.en.incontable || !/(o|f|fe)$/.test(d.en.palabra)) continue;
      expect(aMano[d.en.palabra], d.id).toBe(d.en.pluralDe);
    }
    expect(aOAn(dibujoPorId('com-manzana')!)).toBe('an');
    expect(aOAn(dibujoPorId('tie-paraguas')!)).toBe('an');
    expect(aOAn(dibujoPorId('cue-unicornio')!)).toBe('a');
    expect(aOAn(dibujoPorId('ani-caballo')!)).toBe('a');
    // Británico, no americano
    expect(dibujoPorId('tra-camion')!.en.palabra).toBe('lorry');
    expect(dibujoPorId('obj-linterna')!.en.palabra).toBe('torch');
    for (const id of ['ani-gallina', 'ani-tortuga', 'tra-camion', 'mat-reloj', 'ani-pez', 'com-pescado']) {
      expect(dibujoPorId(id)!.en.ambigua, id).toBe(true);
    }
    // Sin los ambiguos, en un juego de solo dibujos
    expect(dibujosPara('en', { soloDibujo: true }).some(d => d.id === 'ani-gallina')).toBe(false);
  });

  it('sin nombres de personas ni mayúsculas sueltas en inglés', () => {
    for (const d of DIBUJOS) expect(d.en.palabra, d.id).toBe(d.en.palabra.toLowerCase());
  });
});
