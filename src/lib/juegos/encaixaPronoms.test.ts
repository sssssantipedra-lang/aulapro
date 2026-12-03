/**
 * Las reglas de los pronombres débiles de «Encaixa!» contra los ejemplos de la Gramàtica normativa valenciana (AVL,
 * 2006, capítulo 22) y la Gramàtica valenciana bàsica (AVL, 2016, capítulo 26): una prueba por regla.
 */
import { describe, expect, it } from 'vitest';
import {
  COMBINACIONS, contacteEncl, contacteProcl, esEnclitica, esIncompleta, explicaPronom, formes, llegirPeca, reglaPronom, trampesPronom,
  type Contacte, type Forat, type InfoPronom, type Lloc, type Pronom, type Substitut,
} from './encaixaPronoms';

const f = (p: Pronom | Pronom[], lloc: Lloc, verb: string) => {
  const c = lloc === 'procl' ? contacteProcl(verb) : contacteEncl(verb);
  return formes(Array.isArray(p) ? p : [p], lloc, c)[0];
};
const paraules = (s: string) => s.trim().split(/\s+/).length;

describe('el contacto con el verbo', () => {
  it('delante: consonante, vocal, h y vocal, i o u átonas (con h o sin ella) y tónicas', () => {
    expect(contacteProcl('mira')).toBe('cons');
    expect(contacteProcl('escolta')).toBe('vocal');
    expect(contacteProcl('he')).toBe('vocal');
    expect(contacteProcl('honrava')).toBe('vocal');
    // GVB: la ignora, la utilitza, la induïa, la hissà, la humiliava; l'usa, l'hissa (tónicas)
    for (const v of ['ignora', 'utilitza', 'invitem', 'imagine', 'humiliava', 'il·lumine']) expect(contacteProcl(v), v).toBe('iu');
    for (const v of ['usa', 'hissa', 'use', 'odia', 'admira']) expect(contacteProcl(v), v).toBe('vocal');
  });

  it('detrás: vocal, consonante y diptongo decreciente con u (que cuenta como consonante)', () => {
    for (const v of ['mira', 'compra', 'veure', 'obri', 'escriure', 'perdre']) expect(contacteEncl(v), v).toBe('vocal');
    for (const v of ['mirar', 'comprar', 'llig', 'fent', 'doneu', 'escriu', 'agafeu', 'beu']) expect(contacteEncl(v), v).toBe('cons');
  });
});

describe('las formas de un pronombre solo (taules 22.4 a 22.9 de la GNV)', () => {
  it('me, te, se y ne: mirar-me, mira\'m, em mira, m\'escolta; comprar-ne, compra\'n, en compra, n\'adquirix', () => {
    expect([f('me', 'encl', 'mirar'), f('me', 'encl', 'mira'), f('me', 'procl', 'mira'), f('me', 'procl', 'escolta')]).toEqual(['-me', "'m", 'em', "m'"]);
    expect([f('te', 'encl', 'mirar'), f('te', 'encl', 'mira'), f('te', 'procl', 'mira'), f('te', 'procl', 'escolta')]).toEqual(['-te', "'t", 'et', "t'"]);
    expect([f('ne', 'encl', 'comprar'), f('ne', 'encl', 'compra'), f('ne', 'procl', 'compra'), f('ne', 'procl', 'adquirix')]).toEqual(['-ne', "'n", 'en', "n'"]);
  });

  it('lo: mirar-lo, mira\'l, el mira, l\'escolta; con diptongo, doneu-lo', () => {
    expect([f('lo', 'encl', 'mirar'), f('lo', 'encl', 'mira'), f('lo', 'procl', 'mira'), f('lo', 'procl', 'escolta')]).toEqual(['-lo', "'l", 'el', "l'"]);
    expect(f('lo', 'encl', 'doneu')).toBe('-lo');
    expect(f('lo', 'encl', 'veure')).toBe("'l");
    // El masculino se apostrofa también delante de i o u átonas: l'invitem
    expect(f('lo', 'procl', 'invitem')).toBe("l'");
  });

  it('los y nos: mirar-los, mira\'ls, els mira, els escolta; mirar-nos, mira\'ns, ens mira, ens escolta', () => {
    expect([f('los', 'encl', 'mirar'), f('los', 'encl', 'mira'), f('los', 'procl', 'mira'), f('los', 'procl', 'escolta')]).toEqual(['-los', "'ls", 'els', 'els']);
    expect([f('nos', 'encl', 'mirar'), f('nos', 'encl', 'mira'), f('nos', 'procl', 'mira'), f('nos', 'procl', 'escolta')]).toEqual(['-nos', "'ns", 'ens', 'ens']);
  });

  it('vos: vos o us delante; escriure-vos o escriure-us detrás de vocal (las dos valen)', () => {
    expect(formes(['vos'], 'procl', 'cons')).toEqual(['vos', 'us']);
    expect(formes(['vos'], 'encl', 'vocal')).toEqual(['-vos', '-us']);
    expect(formes(['vos'], 'encl', 'cons')).toEqual(['-vos']);
  });

  it('la: mirar-la, mira-la, la mira, l\'escolta, l\'usa; la ignora, la utilitza (i o u átonas)', () => {
    expect([f('la', 'encl', 'mirar'), f('la', 'encl', 'mira'), f('la', 'procl', 'mira'), f('la', 'procl', 'escolta')]).toEqual(['-la', '-la', 'la', "l'"]);
    for (const v of ['usa', 'admira', 'odia', 'hissa']) expect(f('la', 'procl', v), v).toBe("l'");
    for (const v of ['ignora', 'utilitza', 'induïa', 'hissà', 'humiliava']) expect(f('la', 'procl', v), v).toBe('la');
  });

  it('les, li, ho e hi no cambian: mirar-les, mira-les, les mira, les escolta; parla-li, li escriu; mira-ho, ho escriu; mira-hi, hi escriu', () => {
    for (const p of ['les', 'li', 'ho', 'hi'] as const) {
      expect([f(p, 'encl', 'mirar'), f(p, 'encl', 'mira'), f(p, 'procl', 'mira'), f(p, 'procl', 'escolta')]).toEqual([`-${p}`, `-${p}`, p, p]);
    }
  });
});

describe('las combinaciones (taula 22.11 de la GNV)', () => {
  it('los ejemplos de la GNV: Li\'l portaré, Compra-te-la, Dóna-li-la, Vol dir-m\'ho, M\'ho vol dir, Me la van regalar, No me\'n parles, Ja se n\'ha anat', () => {
    expect(f(['te', 'la'], 'encl', 'compra')).toBe('-te-la');
    expect(f(['me', 'ho'], 'encl', 'dir')).toBe("-m'ho");
    expect(f(['me', 'ho'], 'procl', 'vol')).toBe("m'ho");
    expect(f(['me', 'la'], 'procl', 'van')).toBe('me la');
    expect(f(['me', 'ne'], 'procl', 'parles')).toBe("me'n");
    expect(f(['te', 'ne'], 'procl', 'aniràs')).toBe("te n'");
  });

  it('me + lo: me\'l delante de consonante, me l\' delante de vocal, -me\'l detrás (Porta-me\'l)', () => {
    expect([f(['me', 'lo'], 'procl', 'porta'), f(['me', 'lo'], 'procl', 'explica'), f(['me', 'lo'], 'encl', 'porta'), f(['me', 'lo'], 'encl', 'portar')]).toEqual(["me'l", "me l'", "-me'l", "-me'l"]);
  });

  it('te + la: te la, te l\' y, delante de i o u átonas, te la; -te-la detrás (Posa-te-la)', () => {
    expect([f(['te', 'la'], 'procl', 'porte'), f(['te', 'la'], 'procl', 'explique'), f(['te', 'la'], 'procl', 'imagine'), f(['te', 'la'], 'encl', 'posa')]).toEqual(['te la', "te l'", 'te la', '-te-la']);
  });

  it('nos + la detrás de vocal es \'ns-la (Envia\'ns-la), no -nos-la ni -ns-la; detrás de consonante, -nos-la', () => {
    expect(f(['nos', 'la'], 'encl', 'envia')).toBe("'ns-la");
    expect(f(['nos', 'la'], 'encl', 'enviar')).toBe('-nos-la');
    expect(f(['nos', 'lo'], 'encl', 'envia')).toBe("'ns-el");
    expect(f(['nos', 'lo'], 'procl', 'portes')).toBe('ens el');
    expect(f(['nos', 'lo'], 'procl', 'envies')).toBe("ens l'");
  });

  it('ne + hi: n\'hi, siempre (N\'hi ha cinc); te + ne: te\'n, te n\'; li + ho: li ho, -li-ho', () => {
    expect([f(['ne', 'hi'], 'procl', 'ha'), f(['ne', 'hi'], 'encl', 'haver')]).toEqual(["n'hi", "-n'hi"]);
    expect([f(['te', 'ne'], 'procl', 'passe'), f(['te', 'ne'], 'procl', 'he')]).toEqual(["te'n", "te n'"]);
    expect([f(['li', 'ho'], 'procl', 'dic'), f(['li', 'ho'], 'encl', 'explica')]).toEqual(['li ho', '-li-ho']);
  });

  it('vos + hi: vos hi y us hi, las dos (la AVL acepta vos como pronombre débil)', () => {
    expect(formes(['vos', 'hi'], 'procl', 'cons')).toEqual(['vos hi', 'us hi']);
  });

  it('li con lo o la no está: en los parlares del norte la AVL recoge también l\'hi', () => {
    expect(COMBINACIONS['li+lo']).toBeUndefined();
    expect(COMBINACIONS['li+la']).toBeUndefined();
    expect(() => formes(['li', 'lo'], 'procl', 'cons')).toThrow();
  });

  it('cada combinación escrita detrás del verbo empieza por guion o por apóstrofo, y delante, por letra', () => {
    for (const [clau, q] of Object.entries(COMBINACIONS)) {
      for (const x of [...q[0], ...q[1]]) expect(esEnclitica(x), `${clau} ${x}`).toBe(false);
      for (const x of [...q[2], ...q[3]]) expect(esEnclitica(x), `${clau} ${x}`).toBe(true);
    }
  });
});

describe('leer una pieza', () => {
  it('separa los pronombres y sabe la forma de cada uno', () => {
    const l = (x: string) => { const r = llegirPeca(x); return r && [r.lloc, ...r.toks.map(t => `${t.p}:${t.forma}`)]; };
    expect(l("-me'l")).toEqual(['encl', 'me:plena', 'lo:reduida']);
    expect(l("te l'")).toEqual(['procl', 'te:plena', 'lx:elidida']);
    expect(l("'ns-la")).toEqual(['encl', 'nos:reduida', 'la:plena']);
    expect(l("n'hi")).toEqual(['procl', 'ne:elidida', 'hi:plena']);
    expect(l("m'ho")).toEqual(['procl', 'me:elidida', 'ho:plena']);
    expect(l("'l")).toEqual(['encl', 'lo:reduida']);
    expect(l("l'")).toEqual(['procl', 'lx:elidida']);
    expect(l('-lo')).toEqual(['encl', 'lo:plena']);
    expect(l('us hi')).toEqual(['procl', 'vos:reduida', 'hi:plena']);
    for (const x of ['al', "de l'", 'pels', 'll', 'ny', 'a la']) expect(llegirPeca(x), x).toBeNull();
  });
});

/* ── Las explicaciones ── */

const cd = (ref: string, g: 'm' | 'f', pl = false): Substitut => ({ p: pl ? (g === 'f' ? 'les' : 'los') : g === 'f' ? 'la' : 'lo', funcio: 'cd', ref, g, pl });
const forat = (lloc: Lloc, verb: string, pr: Pronom[]): Forat => {
  const c: Contacte = lloc === 'procl' ? contacteProcl(verb) : contacteEncl(verb);
  return { lloc, verb, c, bones: formes(pr, lloc, c) };
};
const info = (subs: Substitut[], ...forats: [Lloc, string][]): InfoPronom => ({ subs, forats: forats.map(([l, v]) => forat(l, v, subs.map(s => s.p))) });

describe('las explicaciones de un fallo', () => {
  it('la forma por el contacto: reducida detrás de vocal, plena detrás de consonante o de u, elidida delante de vocal', () => {
    const compra = info([cd('el pa', 'm')], ['encl', 'Compra']);
    expect(explicaPronom(compra, '-lo')).toBe("Compra acaba en vocal: forma reduïda, compra'l.");
    expect(explicaPronom(compra, '-el')).toBe("Darrere del verb mai va el: compra'l.");
    const comprar = info([cd('el pa', 'm')], ['encl', 'comprar']);
    expect(explicaPronom(comprar, "'l")).toBe('Comprar acaba en consonant: forma plena, comprar-lo.');
    expect(explicaPronom(info([cd('el text', 'm')], ['encl', 'Escriu']), "'l")).toBe('Escriu acaba en u: forma plena, escriu-lo.');
    const he = info([cd('el pa', 'm')], ['procl', 'he']);
    expect(explicaPronom(he, 'el')).toBe("He comença per h i vocal: s'apostrofa, l'he.");
    // «lo» delante del verbo no se juega (la GNV lo recoge en algunos parlares); si llegara, se explica por el registro
    expect(explicaPronom(he, 'lo')).toBe("En registre formal, davant del verb va el, no lo: l'he.");
    const conec = info([cd('el meu germà', 'm')], ['procl', 'conec']);
    expect(explicaPronom(conec, "l'")).toBe('Conec comença per consonant: sense apòstrof, el conec.');
  });

  it('la i o la u átonas: la invitem, no l\'invitem', () => {
    expect(explicaPronom(info([cd('la veïna', 'f')], ['procl', 'invitem']), "l'")).toBe("La i d'invitem és àtona: no s'apostrofa, la invitem.");
    expect(explicaPronom(info([cd('la calculadora', 'f')], ['procl', 'utilitze']), "l'")).toBe("La u d'utilitze és àtona: no s'apostrofa, la utilitze.");
  });

  it('el sitio: detrás del imperativo, delante del verbo conjugado', () => {
    expect(explicaPronom(info([cd('la pilota', 'f')], ['encl', 'Agafa']), 'la')).toBe('Darrere del verb, el pronom va amb guionet o apòstrof: agafa-la.');
    expect(explicaPronom(info([cd('el meu germà', 'm')], ['procl', 'conec']), "'l")).toBe('La forma amb apòstrof va darrere del verb. Davant: el conec.');
    expect(explicaPronom(info([cd('el meu germà', 'm')], ['procl', 'conec']), '-lo')).toBe('Amb el verb conjugat, el pronom va davant: el conec.');
    expect(explicaPronom(info([cd('els meus cosins', 'm', true)], ['procl', 'conec']), "'ls")).toBe('La forma amb apòstrof va darrere del verb. Davant: els conec.');
  });

  it('en una perífrasis vale cada sitio con su forma, y el error se explica en el sitio de la pieza', () => {
    const i = info([cd('el pa', 'm')], ['procl', 'he'], ['encl', 'comprar']);
    expect(i.forats.map(x => x.bones[0])).toEqual(["l'", '-lo']);
    expect(explicaPronom(i, "'l")).toBe('Comprar acaba en consonant: forma plena, comprar-lo.');
    expect(explicaPronom(i, 'el')).toBe("He comença per h i vocal: s'apostrofa, l'he.");
  });

  it('lo que sustituye: género y número, sin artículo (en), un lugar (hi), una oración (ho), el atributo, el complemento indirecto', () => {
    expect(explicaPronom(info([cd('la pilota', 'f')], ['encl', 'Agafa']), "'l")).toBe('«la pilota»: femení singular, agafa-la.');
    expect(explicaPronom(info([cd('els gats', 'm', true)], ['procl', 'hem']), 'les')).toBe('«els gats»: masculí plural, els hem.');
    expect(explicaPronom(info([{ p: 'ne', funcio: 'part', ref: 'pa', g: 'm' }], ['procl', 'vull']), 'el')).toBe('«pa» va sense article: en, en vull.');
    expect(explicaPronom(info([{ p: 'ne', funcio: 'quant', ref: 'pomes', g: 'f', pl: true }], ['procl', 'vull']), 'les')).toBe('Amb un número darrere, en: en vull.');
    expect(explicaPronom(info([{ p: 'hi', funcio: 'loc', ref: 'a València' }], ['procl', 'vaig']), 'en')).toBe('«a València» és un lloc: hi, hi vaig.');
    expect(explicaPronom(info([{ p: 'hi', funcio: 'regEn', ref: 'en el viatge' }], ['procl', 'pense']), 'en')).toBe('«en el viatge» porta la preposició en: hi, hi pense.');
    expect(explicaPronom(info([{ p: 'ne', funcio: 'regDe', ref: 'de futbol' }], ['procl', 'parle']), 'hi')).toBe('«de futbol» porta la preposició de: en, en parle.');
    expect(explicaPronom(info([{ p: 'ho', funcio: 'neutre', ref: 'que ve demà' }], ['procl', 'sé']), 'el')).toBe('«que ve demà» és una oració: ho, ho sé.');
    // Entre comillas: «Quina hora és» no se lee como «és és», ni «Galetes va» como una concordancia mal hecha
    expect(explicaPronom(info([{ p: 'ho', funcio: 'neutre', ref: 'quina hora és' }], ['procl', 'sé']), 'el')).toBe('«quina hora és» és una oració: ho, ho sé.');
    expect(explicaPronom(info([{ p: 'ho', funcio: 'atribut', ref: 'simpàtica', g: 'f' }], ['procl', 'és']), "l'")).toBe('«simpàtica» és atribut: ho, sense gènere ni nombre, ho és.');
    expect(explicaPronom(info([{ p: 'li', funcio: 'ci', ref: 'a la iaia', g: 'f' }], ['procl', 'he']), "l'")).toBe('«a la iaia» és complement indirecte: li, li he.');
    expect(explicaPronom(info([{ p: 'los', funcio: 'ci', ref: 'a les cosines', g: 'f', pl: true }], ['procl', 'he']), 'les')).toBe('Complement indirecte plural: sempre els, els he.');
  });

  it('las combinaciones: el orden, cuántos pronombres y la forma', () => {
    const porta = info([{ p: 'me', funcio: 'persona', ref: "porta'm" }, cd('el llibre', 'm')], ['encl', 'Porta']);
    expect(porta.forats[0].bones).toEqual(["-me'l"]);
    expect(explicaPronom(porta, "-el-me")).toBe("L'orde és fix: me va abans que el, porta-me'l.");
    // Un pronombre solo, con la forma buena de ese sitio, es la mitad buena: correcta, pero incompleta (no es un fallo)
    expect(esIncompleta(porta, "'l")).toBe(true);
    expect(explicaPronom(porta, "'l")).toBe("Bé, però incomplet: calen me i el, porta-me'l.");
    expect(esIncompleta(porta, '-lo')).toBe(false);
    expect(explicaPronom(porta, '-lo')).toBe("Calen dos pronoms, me i el: porta-me'l.");
    // Pero un pronombre solo no sale como trampa: «Porta'l» se entiende, aunque no diga a quién
    expect(trampesPronom(porta)).not.toContain("'l");
    expect(explicaPronom(porta, "-me-lo")).toBe("Així s'escriu darrere de vocal: porta-me'l.");
    const envia = info([{ p: 'nos', funcio: 'persona', ref: "envia'ns" }, cd('la carta', 'f')], ['encl', 'Envia']);
    // Detrás de vocal, 'ns y -nos: valen las dos (en valenciano, -nos es la habitual)
    expect(envia.forats[0].bones).toEqual(["'ns-la", '-nos-la']);
    expect(explicaPronom(envia, '-ns-la')).toBe("Així s'escriu darrere de vocal: envia'ns-la.");
    // Detrás de un diptongo con u, la forma de detrás de consonante, y la explicación lo dice
    const compreu = info([{ p: 'nos', funcio: 'persona', ref: 'compreu-nos' }, cd('el pa', 'm')], ['encl', 'Compreu']);
    expect(compreu.forats[0].bones).toEqual(['-nos-el']);
    expect(explicaPronom(compreu, "'ns-el")).toBe("Així s'escriu darrere de u: compreu-nos-el.");
    // En delante de hi se apostrofa siempre: no lo decide el verbo
    const nhi = info([{ p: 'ne', funcio: 'part', ref: 'llet', g: 'f' }, { p: 'hi', funcio: 'loc', ref: 'hi ha' }], ['procl', 'ha']);
    expect(explicaPronom(nhi, 'en hi')).toBe("Amb hi, en sempre s'apostrofa: n'hi ha.");
    expect(explicaPronom(envia, "-me-la")).toBe("És a nosaltres: ens, envia'ns-la.");
  });

  it('una pieza que no es un pronombre', () => {
    expect(explicaPronom(info([cd('la pilota', 'f')], ['encl', 'Agafa']), 'al')).toBe('Ací va un pronom feble: agafa-la.');
  });
});

describe('las trampas y las reglas', () => {
  it('los ejemplos de la especificación (apartado 6), con la corrección de Envia\'ns-la', () => {
    const tr = (i: InfoPronom) => trampesPronom(i);
    expect(tr(info([cd('la pilota', 'f')], ['encl', 'Agafa']))).toEqual(expect.arrayContaining(["'l", '-lo']));
    expect(tr(info([cd('els gats', 'm', true)], ['procl', 'hem']))).toEqual(expect.arrayContaining(["'ls"]));
    // «lo» y «los» delante del verbo no salen como trampa: la GNV los recoge en algunos parlares, como «ne»
    expect(tr(info([cd('els gats', 'm', true)], ['procl', 'hem']))).not.toContain('los');
    expect(tr(info([cd('el meu germà', 'm')], ['procl', 'conec']))).not.toContain('lo');
    expect(tr(info([cd('el pa', 'm')], ['encl', 'Compra']))).toEqual(expect.arrayContaining(['-lo', '-el']));
    expect(tr(info([cd('el meu germà', 'm')], ['procl', 'conec']))).toEqual(expect.arrayContaining(["l'"]));
    expect(tr(info([cd('les flors', 'f', true)], ['encl', 'Mira']))).toEqual(expect.arrayContaining(["'ls", '-los']));
    expect(tr(info([{ p: 'ne', funcio: 'quant', ref: 'pomes', g: 'f', pl: true }], ['procl', 'vull']))).toEqual(expect.arrayContaining(['les', "n'"]));
    expect(tr(info([{ p: 'hi', funcio: 'loc', ref: 'a València' }], ['procl', 'vaig']))).toEqual(expect.arrayContaining(['en', 'ho']));
    expect(tr(info([{ p: 'me', funcio: 'persona', ref: "porta'm" }, cd('el llibre', 'm')], ['encl', 'Porta']))).toEqual(expect.arrayContaining(['-me-lo', "-m'el"]));
    expect(tr(info([{ p: 'te', funcio: 'persona', ref: "posa't" }, cd('la jaqueta', 'f')], ['encl', 'Posa']))).toEqual(expect.arrayContaining(['-la-te']));
    expect(tr(info([{ p: 'nos', funcio: 'persona', ref: "envia'ns" }, cd('la carta', 'f')], ['encl', 'Envia']))).toEqual(expect.arrayContaining(['-ns-la', "-la'ns"]));
    expect(tr(info([{ p: 'nos', funcio: 'persona', ref: "envia'ns" }, cd('la carta', 'f')], ['encl', 'Envia']))).not.toContain('-nos-la');
    expect(tr(info([{ p: 'ne', funcio: 'quant', ref: 'alumnes', g: 'm', pl: true }, { p: 'hi', funcio: 'loc', ref: 'hi ha' }], ['procl', 'ha']))).toEqual(expect.arrayContaining(["hi n'", 'en hi']));
  });

  it('ninguna trampa es buena, y nunca sale «ne» delante del verbo (la GNV la acepta en algunos parlares) ni «us» o «vos» como error', () => {
    const casos: InfoPronom[] = [
      info([cd('el pa', 'm')], ['procl', 'vull']), info([{ p: 'ne', funcio: 'part', ref: 'pa', g: 'm' }], ['procl', 'vull']),
      info([{ p: 'vos', funcio: 'persona', ref: 'ens' }, { p: 'hi', funcio: 'loc', ref: 'al parc' }], ['procl', 'porte']),
      info([cd('el pa', 'm')], ['procl', 'he'], ['encl', 'comprar']),
    ];
    for (const i of casos) {
      const t = trampesPronom(i);
      for (const h of i.forats) for (const b of h.bones) expect(t).not.toContain(b);
      expect(t).not.toContain('ne');
      const canvi = (x: string) => x.replace(/\bvos\b/, '#').replace(/\bus\b/, 'vos').replace('#', 'us');
      for (const h of i.forats) for (const b of h.bones) expect(t).not.toContain(canvi(b));
    }
  });

  it('las reglas de una línea son cortas y dicen el ejemplo', () => {
    const casos: InfoPronom[] = [
      info([cd('el pa', 'm')], ['encl', 'Compra']), info([cd('la veïna', 'f')], ['procl', 'invitem']),
      info([cd('el pa', 'm')], ['procl', 'he'], ['encl', 'comprar']), info([{ p: 'ho', funcio: 'atribut', ref: 'alta', g: 'f' }], ['procl', 'és']),
      info([{ p: 'me', funcio: 'persona', ref: "porta'm" }, cd('el llibre', 'm')], ['encl', 'Porta']),
    ];
    expect(reglaPronom(casos[0])).toBe("Darrere de vocal, forma reduïda amb apòstrof: compra'l.");
    expect(reglaPronom(casos[1])).toBe("Davant de i o u àtones, la no s'apostrofa: la invitem.");
    for (const i of casos) expect(paraules(reglaPronom(i))).toBeLessThanOrEqual(15);
  });
});
