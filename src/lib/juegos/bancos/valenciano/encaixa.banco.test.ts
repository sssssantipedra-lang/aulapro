/**
 * La forma del banco de «Encaixa!»: lo que el código puede comprobar (que cada nombre está bien etiquetado contra las
 * reglas de acentuación, que cada forma generada cumple la tabla de la GNV, que las explicaciones son cortas, que hay
 * pareja para cada molde y que los dibujos existen). Lo normativo, además, lo tiene que revisar un docente de
 * valenciano (docs/REVISAR.md, apartado 8).
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { firmasSinPareja, idsRepetidos, itemsDe } from '../../bancos';
import { MEZCLA } from '../../ajustes';
import { DIBUJOS, articleVa } from '../../dibujos';
import {
  ARTICLES, PREPS, SENSE_AJUNTAR, TRAMPES_DIGRAF, articleDe, contraccio, iuDavantDeVocal, iuInicial, primeraVocalTonica,
  type Digraf,
} from '../../encaixaRegles';
import { BANC_ENCAIXA, encarrecPerId, explica, pesFirma } from './index';
import { NOMS } from './noms';
import { DIGRAF_PARAULES, PARAULES_PROHIBIDES, partsDigraf } from './digrafs';
import { PLANTILLES } from './frases';

const paraules = (s: string) => s.trim().split(/\s+/).length;
const ARREL = resolve(__dirname, '../../../../..');
const CONTRACCIONS = PREPS.flatMap(p => ARTICLES.map(a => contraccio(p, a)));
const PECES_DIGRAF = ['ll', 'ny', 'ix', 'tx', ...new Set(Object.values(TRAMPES_DIGRAF).flat())];

describe('el banco de «Encaixa!»', () => {
  it('no repite ids y cada dibujo existe en el catálogo', () => {
    expect(idsRepetidos(BANC_ENCAIXA)).toEqual([]);
    for (const e of BANC_ENCAIXA) if (e.dibuix) expect(existsSync(resolve(ARREL, `public/ilustraciones/${e.dibuix}.webp`)), e.dibuix).toBe(true);
    for (const n of NOMS) if (n.dibuix) expect(existsSync(resolve(ARREL, `public/ilustraciones/${n.dibuix}.webp`)), n.dibuix).toBe(true);
  });

  it('tiene el tamaño previsto en cada tramo y foco', () => {
    const n = (t: 'p12' | 'p34', f: string) => itemsDe(BANC_ENCAIXA, t, f).length;
    expect(n('p12', 'article')).toBeGreaterThanOrEqual(150);
    expect(n('p12', 'digrafs')).toBeGreaterThanOrEqual(20);
    expect(n('p34', 'articles')).toBeGreaterThanOrEqual(150);
    expect(n('p34', 'contraccions')).toBeGreaterThanOrEqual(240);
    expect(n('p34', MEZCLA)).toBe(n('p34', 'articles') + n('p34', 'contraccions'));
  });

  it('hay pareja para cada molde (los dos equipos reciben la misma forma, nunca el mismo encargo)', () => {
    for (const [t, f] of [['p12', 'article'], ['p12', 'digrafs'], ['p34', 'articles'], ['p34', 'contraccions']] as const) {
      expect(firmasSinPareja(itemsDe(BANC_ENCAIXA, t, f)), `${t} ${f}`).toEqual([]);
    }
    for (const e of BANC_ENCAIXA) expect(pesFirma(e.firma)).toBeGreaterThan(0);
  });

  it('cada nombre que empieza por i o u lleva escrito si es tónica, y coincide con las reglas de acentuación', () => {
    for (const n of NOMS) {
      if (n.pl || n.lletra || n.una) continue;
      const iu = iuInicial(n.nom);
      if (n.semi) { expect(iuDavantDeVocal(n.nom), n.nom).toBe(true); expect(n.iu).toBeUndefined(); continue; }
      expect(iuDavantDeVocal(n.nom), `${n.nom} suena como consonante y no lo dice`).toBe(false);
      if (!iu) { expect(n.iu, n.nom).toBeUndefined(); continue; }
      expect(n.iu, `${n.nom} no dice si la ${iu} es tónica`).toBeDefined();
      expect(n.iu === 'tonica', n.nom).toBe(primeraVocalTonica(n.nom));
    }
  });

  it('las excepciones de la GNV salen todas', () => {
    const p34 = itemsDe(BANC_ENCAIXA, 'p34', 'articles');
    const de = (id: string) => p34.find(e => e.id === `p34a-${id}`)!;
    expect(de('historia').frase).toBe('la història del poble');
    expect(de('universitat').frase).toBe('la universitat');
    expect(de('illa').frase).toBe("l'illa del tresor");
    expect(de('ungla').frase).toBe("l'ungla del dit");
    expect(de('hora').frase).toBe("l'hora de dinar");
    expect(de('home').frase).toBe("l'home");
    expect(de('iglu').frase).toBe("l'iglú");
    expect(de('una').frase).toBe('la una del migdia');
    expect(de('lletra-essa').frase).toBe('la essa de «sol»');
    expect(de('lletra-ela').frase).toBe('la ela de «ala»');
    expect(de('lletra-i').frase).toBe('la i de «illa»');
    expect(de('lletra-u').frase).toBe('la u de «ull»');
    expect(de('iaia').frase).toBe('la iaia');
    expect(de('iogurt').frase).toBe('el iogurt');
    expect(de('hiena').frase).toBe('la hiena');
    expect(de('dents').frase).toBe('les dents');
    expect(de('ulls').frase).toBe('els ulls');
    expect(de('nas').trampa).toBe(true);
  });

  it('los ejemplos de la especificación (apartado 6)', () => {
    const bo = (id: string) => encarrecPerId(id)!.bones;
    expect(bo('p12a-cue-nariz')).toEqual(['el']);
    expect(encarrecPerId('p12a-cue-nariz')!.trampa).toBe(true);
    expect(bo('p12a-cue-oreja')).toEqual(["l'"]);
    expect(bo('p12a-ani-oso')).toEqual(["l'"]);
    expect(bo('p12a-ani-pato')).toEqual(["l'"]);
    expect(bo('p12a-ani-rana')).toEqual(['la']);
    expect(bo('p12a-esc-tijeras')).toEqual(['les']);
    expect(bo('p12a-com-huevo')).toEqual(["l'"]);
    expect(bo('p12a-cue-dientes')).toEqual(['les']);
    expect(bo('p12d-cava_ll_')).toEqual(['ll']);
    expect(bo('p12d-munta_ny_a')).toEqual(['ny']);
    expect(bo('p12d-co_tx_e')).toEqual(['tx']);
    expect(encarrecPerId('p34c-vaig-cinema')!.frase).toBe('Demà vaig al cinema');
    expect(encarrecPerId('p34c-gos-de-vei')!.frase).toBe('El gos del veí');
    expect(encarrecPerId('p34c-fulles-arbre')!.frase).toBe("Les fulles de l'arbre");
    expect(encarrecPerId('p34c-passegem-carrers')!.frase).toBe('Passegem pels carrers');
    expect(encarrecPerId('p34c-done-pa-anecs')!.frase).toBe('Done pa als ànecs');
    expect(encarrecPerId('p34c-dinem-una')!.frase).toBe('Dinem a la una');
    expect(encarrecPerId('p34c-vaig-universitat')!.frase).toBe('Demà vaig a la universitat');
    expect(encarrecPerId('p34c-vaig-illa')!.frase).toBe("Demà vaig a l'illa");
  });

  it('cada forma generada cumple la tabla: masculino ante vocal, l\'; femenino ante i o u átonas, la; a, de y per + el o els se juntan; ante l\', nunca', () => {
    for (const e of BANC_ENCAIXA) {
      if (e.tipus === 'digraf') continue;
      const n = e.nom!;
      const art = articleDe(n);
      if (n.pl) expect(['els', 'les']).toContain(art);
      else if (n.g === 'm' && !n.semi && !n.hAspirada && /^h?[aeiouàèéíòóú]/i.test(n.nom)) expect(art).toBe("l'");
      if (n.g === 'f' && n.iu === 'atona' && !n.pl) expect(art).toBe('la');
      if (e.tipus === 'prep') {
        const bona = e.bones[0];
        if (art === 'el' || art === 'els') expect(bona).not.toContain(' ');
        else expect(bona.startsWith(`${e.prep} `)).toBe(true);
        expect(SENSE_AJUNTAR).not.toContain(bona);
        expect(e.frase).toContain(bona);
      }
    }
  });

  it('en 1.º y 2.º da el mismo artículo que el diccionario de dibujos (dos cuentas que tienen que coincidir)', () => {
    for (const d of DIBUJOS) {
      const e = encarrecPerId(`p12a-${d.id}`);
      if (!e) continue;
      expect(e.bones, d.id).toEqual([articleVa(d)]);
    }
  });

  it('los dígrafos: el hueco es el dígrafo y ninguna palabra se repite', () => {
    const vistes = new Set<string>();
    for (const p of DIGRAF_PARAULES) {
      const d = partsDigraf(p);
      expect(['ll', 'ny', 'ix', 'tx']).toContain(d.digraf as Digraf);
      expect(vistes.has(p.marcada)).toBe(false);
      vistes.add(p.marcada);
    }
    // Las palabras que con otra pieza serían otra palabra no están
    for (const fora of ['pe[ix]', 'caba[ny]a', 'estre[ll]a', '[ll]it', 'u[ll]', 'o[ll]a', '[ll]op', '[ll]eó', 'bru[ix]a', 'a[ix]eta']) {
      expect(DIGRAF_PARAULES.some(p => p.marcada === fora), fora).toBe(false);
    }
  });

  it('ninguna pieza que pasa por la cinta de «Dígrafs» forma en un hueco otra palabra correcta', () => {
    const items = itemsDe(BANC_ENCAIXA, 'p12', 'digrafs');
    const peces = new Set(items.flatMap(e => [...e.bones, ...e.trampes]));
    for (const e of items) {
      for (const p of peces) {
        if (e.bones.includes(p)) continue;
        const forma = `${e.abans}${p}${e.despres}`.toLowerCase();
        expect(PARAULES_PROHIBIDES, `${e.paraula} con ${p}`).not.toContain(forma);
      }
    }
  });

  it('las frases de la revisión del 1-12-2026: solo vale una preposición (o las dos, si se dice)', () => {
    const ids = (pl: string) => PLANTILLES.find(p => p.id === pl)?.noms ?? [];
    expect(ids('entra')).toEqual(['finestra', 'porta']);
    expect(PLANTILLES.find(p => p.id === 'gracies')!.text).toBe('Et done les gràcies ___');
    expect(PLANTILLES.some(p => p.id === 'premi')).toBe(false);
    expect(ids('pugem')).not.toContain('torre');
    expect(NOMS.some(n => n.id === 'dentista' || n.id === 'hidra' || n.id === 'hipica')).toBe(false);
    expect(BANC_ENCAIXA.some(e => e.nom?.id === 'costum' || e.nom?.id === 'front')).toBe(false);
    expect(encarrecPerId('p12a-pro-piloto')).toBeUndefined();
    expect(encarrecPerId('p34c-passegem-parc')!.bones).toEqual(['pel', 'al']);
    expect(encarrecPerId('p34c-passegem-platja')!.bones).toEqual(['per la', 'a la']);
    expect(encarrecPerId('p34c-passegem-parc')!.trampes).not.toContain('al');
  });

  it('cada explicación de un fallo es corta, en valenciano y no da por buena la pieza mala', () => {
    const peces = (e: (typeof BANC_ENCAIXA)[number]) => (e.tipus === 'digraf' ? PECES_DIGRAF : [...ARTICLES, ...CONTRACCIONS, ...SENSE_AJUNTAR]);
    for (const e of BANC_ENCAIXA) {
      expect(paraules(e.regla), e.regla).toBeLessThanOrEqual(15);
      expect(e.trampes).not.toContain(e.bones[0]);
      expect(e.trampes.length).toBeGreaterThan(0);
      for (const p of peces(e)) {
        if (e.bones.includes(p)) continue;
        const x = explica(e, p);
        expect(paraules(x), `${e.id} ${p}: ${x}`).toBeLessThanOrEqual(15);
        expect(x).not.toMatch(/[—–¿¡]|undefined/);
      }
    }
  });

  it('las plantillas: nada de rayas largas, una preposición y un hueco', () => {
    for (const p of PLANTILLES) {
      expect(p.text.split('___').length, p.id).toBe(2);
      expect(p.text).not.toMatch(/[—–]/);
    }
  });

  it('informa del tamaño', () => {
    const cuenta = (t: 'p12' | 'p34', f: string) => itemsDe(BANC_ENCAIXA, t, f).length;
    console.log(`Encaixa: 1.º y 2.º, article ${cuenta('p12', 'article')}, dígrafs ${cuenta('p12', 'digrafs')}; 3.º y 4.º, articles ${cuenta('p34', 'articles')}, contraccions ${cuenta('p34', 'contraccions')}; noms ${NOMS.length}, plantilles ${PLANTILLES.length}`);
  });
});
