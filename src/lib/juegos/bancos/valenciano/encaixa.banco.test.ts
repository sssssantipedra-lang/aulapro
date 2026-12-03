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
import { PLANTILLES_PRONOMS } from './pronoms';
import { esAcceptada } from './formesAcceptades';
import { formes, llegirPeca, type Pronom } from '../../encaixaPronoms';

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
      if (e.tipus === 'digraf' || e.tipus === 'pronom') continue;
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

  /* ── Los pronombres de 5.º, 6.º y ESO (tanda 3, 2-12-2026) ── */

  const PRONOMS = BANC_ENCAIXA.filter(e => e.tipus === 'pronom');
  const focos = [['p56', 'pronoms'], ['e12', 'pronoms'], ['e12', 'enhiho'], ['e34', 'combinacions'], ['e34', 'datiu']] as const;

  it('los pronombres: el tamaño de la especificación (unos 120 encargos por tramo) y pareja para cada molde', () => {
    const n = (t: 'p56' | 'e12' | 'e34', f: string) => itemsDe(PRONOMS, t, f).length;
    expect(n('p56', 'pronoms')).toBeGreaterThanOrEqual(120);
    expect(n('e12', MEZCLA)).toBeGreaterThanOrEqual(120);
    expect(n('e34', MEZCLA)).toBeGreaterThanOrEqual(120);
    for (const [t, f] of focos) {
      expect(n(t, f), `${t} ${f}`).toBeGreaterThanOrEqual(45);
      expect(firmasSinPareja(itemsDe(BANC_ENCAIXA, t, f)), `${t} ${f}`).toEqual([]);
    }
    // En 5.º y 6.º también las contracciones, y «Mescla» lleva las dos cosas
    expect(itemsDe(BANC_ENCAIXA, 'p56', 'contraccions').length).toBe(itemsDe(BANC_ENCAIXA, 'p34', 'contraccions').length);
    expect(itemsDe(BANC_ENCAIXA, 'p56', MEZCLA).length).toBe(n('p56', 'pronoms') + itemsDe(BANC_ENCAIXA, 'p56', 'contraccions').length);
  });

  it('cada plantilla tiene un hueco o dos (una perífrasis), su ref en la frase y nada de rayas largas ni nombres de personas', () => {
    for (const pl of PLANTILLES_PRONOMS) {
      const n = pl.resposta.split('___').length - 1;
      expect(n === 1 || n === 2, pl.id).toBe(true);
      expect(pl.context.split('{r}').length, pl.id).toBe(2);
      expect(`${pl.context} ${pl.resposta} ${pl.refs.join(' ')}`).not.toMatch(/[—–]/);
    }
    for (const e of PRONOMS) {
      const [a, b] = e.refRang!;
      expect(e.context!.slice(a, b).length, e.id).toBeGreaterThan(0);
      expect(e.frase.toLowerCase()).toContain(e.bones[0]);
      expect(e.frase.slice(e.decideix![0], e.decideix![1]).toLowerCase(), e.id).toBe(e.bones[0]);
    }
  });

  it('los ejemplos de la especificación (apartado 6), con «Envia\'ns-la» corregido (la GNV escribe \'ns-la detrás de vocal)', () => {
    const bo = (id: string) => encarrecPerId(id)!.bones;
    const tr = (id: string) => encarrecPerId(id)!.trampes;
    expect(bo('pr-p56-agafa-la-pilota')).toEqual(['-la']);
    expect(tr('pr-p56-agafa-la-pilota')).toEqual(expect.arrayContaining(["'l", '-lo']));
    expect(bo('pr-p56-compra-el-pa')).toEqual(["'l"]);
    expect(tr('pr-p56-compra-el-pa')).toEqual(expect.arrayContaining(['-lo', '-el']));
    expect(bo('pr-p56-conec-el-meu-germa')).toEqual(['el']);
    expect(bo('pr-p56-mira-les-flors')).toEqual(['-les']);
    expect(bo('pr-p56-vull-pa')).toEqual(['en']);
    expect(bo('pr-p56-dues-pomes')).toEqual(['en']);
    expect(encarrecPerId('pr-p56-ajude-els-teus-cosins')!.frase).toBe('Sí, els ajude.');
    expect(bo('pr-e12-omplic-el-got')).toEqual(["l'"]);
    expect(bo('pr-e12-estime-el-teu-gos')).toEqual(["l'"]);
    expect(bo('pr-e12-de-comprar-el-pa')).toEqual(["l'", '-lo']);
    expect(bo('pr-e12-vaig-a-valencia')).toEqual(['hi']);
    expect(bo('pr-e12-menja-el-pa')).toEqual(["'l"]);
    expect(bo('pr-e12-pense-en-el-viatge')).toEqual(['hi']);
    expect(bo('pr-e12-parle-de-futbol')).toEqual(['en']);
    expect(bo('pr-e12-se-que-dema-no-hi-ha-classe')).toEqual(['ho']);
    expect(bo('pr-e34-portam-el-llibre')).toEqual(["-me'l"]);
    expect(tr('pr-e34-portam-el-llibre')).toEqual(expect.arrayContaining(['-me-lo', "-m'el"]));
    expect(bo('pr-e34-quants-alumnes')).toEqual(["n'hi"]);
    expect(bo('pr-e34-posat-la-jaqueta')).toEqual(['-te-la']);
    expect(bo('pr-e34-escrit-a-la-iaia')).toEqual(['li']);
    expect(bo('pr-e34-envians-la-carta')).toEqual(["'ns-la", '-nos-la']);
    expect(tr('pr-e34-envians-la-carta')).toEqual(expect.arrayContaining(['-ns-la', "-la'ns"]));
    expect(tr('pr-e34-envians-la-carta')).not.toContain('-nos-la');
    expect(bo('pr-e34-parc-al-parc')).toEqual(['vos hi', 'us hi']);
    expect(bo('pr-e34-dones-pomes')).toEqual(["te'n"]);
    expect(bo('pr-e34-es-simpatica')).toEqual(['ho']);
    // Lo que no está, a propósito
    expect(PLANTILLES_PRONOMS.some(p => /resposta/.test(p.context))).toBe(false);
    expect(PLANTILLES_PRONOMS.some(p => p.pron.some(f => typeof f === 'object' && f.p === 'li') && p.pron.includes('cd'))).toBe(false);
  });

  it('las excepciones: la delante de i o u átonas, l\' delante de las tónicas y el masculino siempre; els, el complemento indirecto plural también femenino', () => {
    expect(encarrecPerId('pr-e12-invite-la-veina')!.frase).toBe('Sí, la invite.');
    expect(encarrecPerId('pr-e12-invite-el-vei')!.frase).toBe("Sí, l'invite.");
    expect(encarrecPerId('pr-e12-utilitze-la-calculadora')!.frase).toBe('Sí, la utilitze cada dia.');
    expect(encarrecPerId('pr-e12-imprimisc-la-fitxa')!.frase).toBe('Sí, la imprimisc ara.');
    expect(encarrecPerId('pr-e12-use-la-goma')!.frase).toBe("Sí, l'use.");
    expect(encarrecPerId('pr-e12-infle-la-pilota')!.frase).toBe("Sí, l'infle ara.");
    expect(encarrecPerId('pr-e34-escrit-a-les-cosines')!.frase).toBe('Sí, els he escrit.');
    expect(encarrecPerId('pr-e34-preguntali-a-les-companyes')!.frase).toBe("Pregunta'ls.");
    expect(encarrecPerId('pr-e12-content-de-la-nota')!.frase).toBe("Sí, n'estic content.");
    expect(encarrecPerId('pr-e12-estat-a-alacant')!.frase).toBe('Sí, hi he estat.');
  });

  it('ninguna trampa es buena ni la otra forma que la AVL también acepta (us y vos), y no sale «ne», «me», «te», «se», «lo» ni «los» delante del verbo', () => {
    const canvi = (x: string) => x.replace(/\bvos\b/, '#').replace(/\bus\b/, 'vos').replace('#', 'us');
    for (const e of PRONOMS) {
      expect(e.trampes.length, e.id).toBeGreaterThan(0);
      for (const t of e.trampes) {
        expect(e.bones, e.id).not.toContain(t);
        expect(e.bones.map(canvi), e.id).not.toContain(t);
        expect(esAcceptada(t) && !e.bones.includes(t) && /^(us|vos)$/.test(t), `${e.id} ${t}`).toBe(false);
        expect(['ne', 'me', 'te', 'se', 'lo', 'los'], `${e.id} ${t}`).not.toContain(t);
        expect(llegirPeca(t), `${e.id}: ${t} no es un pronombre`).not.toBeNull();
      }
    }
  });

  it('cada hueco acepta justo las formas que da la regla en su sitio, y en una perífrasis las dos', () => {
    for (const e of PRONOMS) {
      const pr = e.pron!.subs.map(x => x.p) as Pronom[];
      const esperades = e.pron!.forats.flatMap(f => formes(pr, f.lloc, f.c));
      expect([...e.bones].sort(), e.id).toEqual([...new Set(esperades)].sort());
      expect(e.pron!.forats.length === 2, e.id).toBe(e.mig !== undefined);
    }
  });

  it('cada pieza que pasa por la cinta del tramo, en cada encargo, tiene su explicación corta y en valenciano', () => {
    for (const t of ['p56', 'e12', 'e34'] as const) {
      const items = itemsDe(BANC_ENCAIXA, t, MEZCLA);
      const peces = new Set(items.flatMap(e => [...e.bones, ...e.trampes]));
      for (const e of items.filter(x => x.tipus === 'pronom')) {
        expect(paraules(e.regla), e.regla).toBeLessThanOrEqual(15);
        for (const p of peces) {
          if (e.bones.includes(p)) continue;
          const x = explica(e, p);
          expect(paraules(x), `${e.id} ${p}: ${x}`).toBeLessThanOrEqual(15);
          expect(x).not.toMatch(/[—–¿¡]|undefined|null/);
          // «de» davant de vocal o de h s'apostrofa (d'invitem); les lletres soles («de u») no.
          expect(x, `${e.id} ${p}: ${x}`).not.toMatch(/\bde h?[aeiouàèéíòóú]\p{L}/iu);
        }
      }
    }
  });

  it('las doradas tienen pareja: dos encargos con la misma pieza buena y otra frase', () => {
    for (const t of ['p56', 'e12', 'e34'] as const) {
      const d = itemsDe(BANC_ENCAIXA, t, MEZCLA).filter(e => e.daurable);
      expect(d.length, t).toBeGreaterThanOrEqual(4);
      for (const a of d) expect(d.some(b => b.id !== a.id && b.bones[0] === a.bones[0] && b.frase !== a.frase), a.id).toBe(true);
    }
  });

  it('informa del tamaño', () => {
    const np = (t: 'p56' | 'e12' | 'e34', f: string) => itemsDe(PRONOMS, t, f).length;
    console.log(`Encaixa (pronoms): 5.º y 6.º ${np('p56', 'pronoms')}; 1.º y 2.º ESO, pronoms ${np('e12', 'pronoms')} y en, hi, ho ${np('e12', 'enhiho')}; 3.º y 4.º ESO, combinacions ${np('e34', 'combinacions')} y datiu ${np('e34', 'datiu')}; plantilles ${PLANTILLES_PRONOMS.length}`);
  });

  it('informa del tamaño de los artículos', () => {
    const cuenta = (t: 'p12' | 'p34', f: string) => itemsDe(BANC_ENCAIXA, t, f).length;
    console.log(`Encaixa: 1.º y 2.º, article ${cuenta('p12', 'article')}, dígrafs ${cuenta('p12', 'digrafs')}; 3.º y 4.º, articles ${cuenta('p34', 'articles')}, contraccions ${cuenta('p34', 'contraccions')}; noms ${NOMS.length}, plantilles ${PLANTILLES.length}`);
  });
});
