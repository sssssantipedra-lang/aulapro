/**
 * Las reglas de la GNV de «Encaixa!» contra los ejemplos de la Gramàtica normativa valenciana de la AVL (apostrofación
 * del artículo, contracciones) y los dígrafos de 1.º y 2.º.
 */
import { describe, expect, it } from 'vitest';
import {
  SENSE_AJUNTAR, ambArticle, articleDe, contraccio, explicaArticle, explicaDigraf, explicaPrep, iniciDe, iuDavantDeVocal,
  iuInicial, llegirPecaPrep, motiuArticle, primeraVocalTonica, reglaPrep, trampesArticle, trampesPrep, type Nom,
} from './encaixaRegles';

const m = (nom: string, o: Partial<Nom> = {}): Nom => ({ id: nom, nom, g: 'm', ...o });
const f = (nom: string, o: Partial<Nom> = {}): Nom => ({ id: nom, nom, g: 'f', ...o });
const paraules = (s: string) => s.split(' ').length;

describe('cómo empieza una palabra', () => {
  it('consonante, vocal o h y vocal', () => {
    expect(iniciDe('gos')).toBe('consonant');
    expect(iniciDe('arbre')).toBe('vocal');
    expect(iniciDe('ànec')).toBe('vocal');
    expect(iniciDe('home')).toBe('h');
    expect(iniciDe('hivern')).toBe('h');
  });
  it('i o u iniciales, con h o sin ella, y si van delante de vocal', () => {
    expect(iuInicial('illa')).toBe('i');
    expect(iuInicial('història')).toBe('i');
    expect(iuInicial('humitat')).toBe('u');
    expect(iuInicial('ungla')).toBe('u');
    expect(iuInicial('arbre')).toBeNull();
    expect(iuDavantDeVocal('iaia')).toBe(true);
    expect(iuDavantDeVocal('iogurt')).toBe(true);
    expect(iuDavantDeVocal('hiena')).toBe(true);
    expect(iuDavantDeVocal('illa')).toBe(false);
  });
});

describe('la primera vocal, tónica o átona (reglas de acentuación)', () => {
  it.each([
    ['illa', true], ['ungla', true], ['urna', true], ['hidra', true], ['hípica', true], ['hora', true],
    ['història', false], ['universitat', false], ['idea', false], ['imatge', false], ['humitat', false],
    ['il·lusió', false], ['infermera', false], ['invitació', false], ['urgència', false], ['unitat', false],
    ['higiene', false], ['intel·ligència', false], ['iglú', false], ['uniforme', false], ['univers', false],
    ['insecte', false], ['hipopòtam', false], ['unicorn', false], ['imant', false], ['hivern', false],
    ['institut', false], ['inundació', false],
  ])('%s: %s', (w, tonica) => { expect(primeraVocalTonica(w)).toBe(tonica); });
});

describe('el artículo (GNV)', () => {
  it('masculino: el delante de consonante y l\' delante de vocal o de h, también con i o u átonas', () => {
    expect(articleDe(m('gos'))).toBe('el');
    expect(articleDe(m('nas'))).toBe('el');
    expect(articleDe(m('arbre'))).toBe("l'");
    expect(articleDe(m('home'))).toBe("l'");
    expect(articleDe(m('ull'))).toBe("l'");
    expect(articleDe(m('ou'))).toBe("l'");
    expect(articleDe(m('hivern', { iu: 'atona' }))).toBe("l'");
    expect(articleDe(m('iglú', { iu: 'atona' }))).toBe("l'");
    expect(articleDe(m('univers', { iu: 'atona' }))).toBe("l'");
    expect(articleDe(m('institut', { iu: 'atona' }))).toBe("l'");
  });
  it('femenino: la delante de consonante y l\' delante de vocal o de h', () => {
    expect(articleDe(f('casa'))).toBe('la');
    expect(articleDe(f('escola'))).toBe("l'");
    expect(articleDe(f('àvia'))).toBe("l'");
    expect(articleDe(f('hora'))).toBe("l'");
    expect(articleDe(f('herba'))).toBe("l'");
  });
  it('femenino con i o u átonas (con h o sin ella): la, sin apóstrofo', () => {
    for (const w of ['història', 'universitat', 'idea', 'imatge', 'humitat', 'il·lusió', 'infermera', 'urgència', 'unitat', 'higiene']) {
      expect(articleDe(f(w, { iu: 'atona' }))).toBe('la');
      expect(motiuArticle(f(w, { iu: 'atona' }))).toBe('fem-iu-atona');
    }
  });
  it('femenino con i o u tónicas: l\'', () => {
    for (const w of ['illa', 'ungla', 'urna', 'hidra', 'hípica']) expect(articleDe(f(w, { iu: 'tonica' }))).toBe("l'");
  });
  it('i o u que suenan como consonante: sin apóstrofo (la iaia, el iogurt, la hiena)', () => {
    expect(articleDe(f('iaia', { semi: true }))).toBe('la');
    expect(articleDe(m('iogurt', { semi: true }))).toBe('el');
    expect(articleDe(f('hiena', { semi: true }))).toBe('la');
  });
  it('los nombres de las letras: la, nunca l\' (la a, la e, la i, la o, la u, la ela, la essa, la erra, la efa)', () => {
    for (const w of ['a', 'e', 'i', 'o', 'u', 'ela', 'essa', 'erra', 'ema', 'ena', 'efa']) {
      expect(articleDe(f(w, { lletra: true }))).toBe('la');
    }
  });
  it('la una (la hora): sin apóstrofo', () => {
    expect(articleDe(f('una', { una: true }))).toBe('la');
  });
  it('h aspirada: sin apóstrofo', () => {
    expect(articleDe(m('hàmster', { hAspirada: true }))).toBe('el');
  });
  it('plural: els o les, nunca con apóstrofo', () => {
    expect(articleDe(m('ulls', { pl: true }))).toBe('els');
    expect(articleDe(m('arbres', { pl: true }))).toBe('els');
    expect(articleDe(m('homes', { pl: true }))).toBe('els');
    expect(articleDe(f('illes', { pl: true }))).toBe('les');
    expect(articleDe(f('històries', { pl: true }))).toBe('les');
    expect(articleDe(f('dents', { pl: true }))).toBe('les');
  });
  it('se escribe junto con el apóstrofo y separado sin él', () => {
    expect(ambArticle("l'", 'illa')).toBe("l'illa");
    expect(ambArticle('la', 'història')).toBe('la història');
    expect(ambArticle('a l\'', 'escola')).toBe("a l'escola");
    expect(ambArticle('al', 'cinema')).toBe('al cinema');
  });
});

describe('las contracciones (GNV): a, de y per con el y els se juntan; con l\', la y les, nunca', () => {
  it.each([
    ['a', 'el', 'al'], ['de', 'el', 'del'], ['per', 'el', 'pel'],
    ['a', 'els', 'als'], ['de', 'els', 'dels'], ['per', 'els', 'pels'],
    ['a', "l'", "a l'"], ['de', "l'", "de l'"], ['per', "l'", "per l'"],
    ['a', 'la', 'a la'], ['de', 'la', 'de la'], ['per', 'la', 'per la'],
    ['a', 'les', 'a les'], ['de', 'les', 'de les'], ['per', 'les', 'per les'],
  ] as const)('%s + %s = %s', (p, a, r) => { expect(contraccio(p, a)).toBe(r); });

  it('los ejemplos de la especificación', () => {
    expect(ambArticle(contraccio('a', articleDe(m('cinema'))), 'cinema')).toBe('al cinema');
    expect(ambArticle(contraccio('de', articleDe(m('veí'))), 'veí')).toBe('del veí');
    expect(ambArticle(contraccio('de', articleDe(m('arbre'))), 'arbre')).toBe("de l'arbre");
    expect(ambArticle(contraccio('per', articleDe(m('carrers', { pl: true }))), 'carrers')).toBe('pels carrers');
    expect(ambArticle(contraccio('a', articleDe(m('ànecs', { pl: true }))), 'ànecs')).toBe('als ànecs');
    expect(ambArticle(contraccio('a', articleDe(f('una', { una: true }))), 'una')).toBe('a la una');
    expect(ambArticle(contraccio('a', articleDe(f('universitat', { iu: 'atona' }))), 'universitat')).toBe('a la universitat');
    expect(ambArticle(contraccio('de', articleDe(f('illa', { iu: 'tonica' }))), 'illa')).toBe("de l'illa");
    expect(ambArticle(contraccio('a', articleDe(f('iaia', { semi: true }))), 'iaia')).toBe('a la iaia');
  });

  it('lee las piezas y reconoce las que se juntan mal', () => {
    expect(llegirPecaPrep('al')).toEqual({ prep: 'a', art: 'el', junta: true });
    expect(llegirPecaPrep("de l'")).toEqual({ prep: 'de', art: "l'", junta: false });
    expect(llegirPecaPrep('a el')).toEqual({ prep: 'a', art: 'el', junta: false });
    expect(llegirPecaPrep('per les')).toEqual({ prep: 'per', art: 'les', junta: false });
    expect(llegirPecaPrep('el')).toBeNull();
    expect(SENSE_AJUNTAR).toEqual(['a el', 'a els', 'de el', 'de els', 'per el', 'per els']);
  });

  it('las trampas nunca son la buena', () => {
    const noms = [m('cinema'), m('arbre'), f('escola'), f('platja'), m('ànecs', { pl: true }), f('flors', { pl: true }), f('universitat', { iu: 'atona' }), f('una', { una: true })];
    for (const n of noms) for (const p of ['a', 'de', 'per'] as const) {
      const t = trampesPrep(p, n);
      expect(t.length).toBeGreaterThan(0);
      expect(t).not.toContain(contraccio(p, articleDe(n)));
    }
    for (const n of noms) expect(trampesArticle(n)).not.toContain(articleDe(n));
  });
});

describe('las explicaciones (en valenciano, 15 palabras como mucho)', () => {
  it('artículo: género, número, apóstrofo y excepciones', () => {
    expect(explicaArticle(m('nas'), 'la', 'el nas')).toBe('Nas és masculí: el nas.');
    expect(explicaArticle(f('dents', { pl: true }), 'la', 'les dents')).toBe('Dents és plural: les dents.');
    expect(explicaArticle(m('ulls', { pl: true }), "l'", 'els ulls')).toBe("En plural no s'apostrofa mai: els ulls.");
    expect(explicaArticle(m('ànec'), 'el', "l'ànec")).toBe("Comença per vocal: s'apostrofa, l'ànec.");
    expect(explicaArticle(m('home'), 'el', "l'home")).toBe("Comença per h i vocal: s'apostrofa, l'home.");
    expect(explicaArticle(f('història', { iu: 'atona' }), "l'", 'la història')).toBe("La i és àtona: no s'apostrofa, la història.");
    expect(explicaArticle(f('universitat', { iu: 'atona' }), "l'", 'la universitat')).toBe("La u és àtona: no s'apostrofa, la universitat.");
    expect(explicaArticle(f('illa', { iu: 'tonica' }), 'la', "l'illa")).toBe("La i és tònica: s'apostrofa, l'illa.");
    expect(explicaArticle(f('essa', { lletra: true }), "l'", 'la essa')).toBe("Davant del nom d'una lletra no s'apostrofa: la essa.");
    expect(explicaArticle(f('dents', { pl: true }), 'els', 'les dents')).toBe('Dents és femení plural: les dents.');
    expect(explicaArticle(f('una', { una: true }), "l'", 'la una')).toBe("La una, l'hora, no s'apostrofa: la una.");
    expect(explicaArticle(f('iaia', { semi: true }), "l'", 'la iaia')).toBe("La i sona com a consonant: no s'apostrofa, la iaia.");
    expect(explicaArticle(m('gos'), "l'", 'el gos')).toBe("Comença per consonant: no s'apostrofa, el gos.");
    expect(explicaArticle(m('gos'), 'els', 'el gos')).toBe('Gos és singular: el gos.');
  });
  it('contracciones: juntar, no juntar, preposición, género y número', () => {
    expect(explicaPrep('a', m('cinema'), 'a el')).toBe("A i el s'ajunten sempre: al cinema.");
    expect(explicaPrep('de', m('arbre'), 'del')).toBe("Davant de vocal s'apostrofa i no s'ajunta: de l'arbre.");
    expect(explicaPrep('a', m('cinema'), 'el')).toBe('Falta la preposició a: al cinema.');
    expect(explicaPrep('a', m('cinema'), 'del')).toBe('Ací va la preposició a: al cinema.');
    expect(explicaPrep('a', f('platja'), 'al')).toBe('Platja és femení: a la platja.');
    expect(explicaPrep('a', m('ànecs', { pl: true }), 'al')).toBe('Ànecs és plural: als ànecs.');
    expect(explicaPrep('a', m('ànecs', { pl: true }), "a l'")).toBe("En plural no s'apostrofa mai: als ànecs.");
    expect(explicaPrep('a', m('cinema'), "a l'")).toBe("Comença per consonant: no s'apostrofa, al cinema.");
    expect(explicaPrep('a', f('universitat', { iu: 'atona' }), "a l'")).toBe("La u és àtona: no s'apostrofa, a la universitat.");
    expect(explicaPrep('de', f('illa', { iu: 'tonica' }), 'de la')).toBe("La i és tònica: s'apostrofa, de l'illa.");
    expect(explicaPrep('a', f('una', { una: true }), "a l'")).toBe("La una, l'hora, no s'apostrofa: a la una.");
  });
  it('dígrafos: la letra sola y las del castellano', () => {
    expect(explicaDigraf('cotxe', 'tx', 'ch')).toBe("En valencià no hi ha CH: s'escriu TX, COTXE.");
    expect(explicaDigraf('muntanya', 'ny', 'ñ')).toBe("En valencià no hi ha Ñ: s'escriu NY, MUNTANYA.");
    expect(explicaDigraf('cavall', 'll', 'l')).toBe('Ací van dues eles, LL: CAVALL.');
    expect(explicaDigraf('bruixa', 'ix', 'x')).toBe('Després de vocal, IX: BRUIXA.');
    expect(explicaDigraf('ovella', 'll', 'ny')).toBe("OVELLA s'escriu amb LL.");
  });
  it('las reglas de las preposiciones', () => {
    expect(reglaPrep('a', 'el', 'consonant')).toBe("A i el s'ajunten: al.");
    expect(reglaPrep('de', "l'", 'masc-vocal')).toBe("Davant de vocal: de l', sense ajuntar.");
    expect(reglaPrep('per', 'les', 'plural')).toBe("Per i les no s'ajunten mai: per les.");
    for (const r of [reglaPrep('a', 'la', 'fem-iu-atona'), reglaPrep('de', "l'", 'fem-iu-tonica')]) expect(paraules(r)).toBeLessThanOrEqual(15);
  });
});
