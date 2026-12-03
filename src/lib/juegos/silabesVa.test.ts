/**
 * La partició ortogràfica del valencià (`silabesVa.ts`), una prova per regla (docs/JUEGOS_DISENO.md, apartat 15.10).
 */
import { describe, expect, it } from 'vitest';
import { silabesVa } from './silabesVa';

const s = (p: string) => silabesVa(p).join('-');

describe('silabesVa', () => {
  it('una consonant entre vocals va amb la vocal de darrere', () => {
    expect(s('pilota')).toBe('pi-lo-ta');
    expect(s('papallona')).toBe('pa-pa-llo-na');
  });
  it('dues consonants es parteixen entre elles', () => {
    expect(s('carta')).toBe('car-ta');
    expect(s('tortuga')).toBe('tor-tu-ga');
    expect(s('elefant')).toBe('e-le-fant');
  });
  it('els grups pl, bl, cl, gl, fl, pr, br, tr, dr, cr, gr, fr no es separen', () => {
    expect(s('llibre')).toBe('lli-bre');
    expect(s('granota')).toBe('gra-no-ta');
    expect(s('bicicleta')).toBe('bi-ci-cle-ta');
    expect(s('cofre')).toBe('co-fre');
    expect(s('poble')).toBe('po-ble');
    expect(s('estrella')).toBe('es-tre-lla');
  });
  it('tres consonants: la darrera va darrere, o les dues darreres si fan grup', () => {
    expect(s('constant')).toBe('cons-tant');
    expect(s('compra')).toBe('com-pra');
    expect(s('ambulància')).toBe('am-bu-làn-ci-a');
  });
  it('ll i ny són una sola consonant i no es parteixen', () => {
    expect(s('ulleres')).toBe('u-lle-res');
    expect(s('muntanya')).toBe('mun-ta-nya');
    expect(s('castanyes')).toBe('cas-ta-nyes');
    expect(s('castell')).toBe('cas-tell');
  });
  it('la l·l es parteix entre les dues síl·labes (sense el punt volat)', () => {
    expect(s('col·legi')).toBe('col-le-gi');
    expect(s('il·lusió')).toBe('il-lu-si-ó');
  });
  it('rr, ss, sc, xc, tz, tg, tj i tx es parteixen', () => {
    expect(s('guitarra')).toBe('gui-tar-ra');
    expect(s('terra')).toBe('ter-ra');
    expect(s('carabassa')).toBe('ca-ra-bas-sa');
    expect(s('piscina')).toBe('pis-ci-na');
    expect(s('excel·lent')).toBe('ex-cel-lent');
    expect(s('dotze')).toBe('dot-ze');
    expect(s('metge')).toBe('met-ge');
    expect(s('platja')).toBe('plat-ja');
    expect(s('cotxe')).toBe('cot-xe');
    expect(s('rellotge')).toBe('re-llot-ge');
  });
  it('qu i gu davant de e o i no es separen', () => {
    expect(s('esquelet')).toBe('es-que-let');
    expect(s('guitarra')).toBe('gui-tar-ra');
    expect(s('maraques')).toBe('ma-ra-ques');
  });
  it('el diftong creixent només després de q o g: qua, gua, qüe, güi', () => {
    expect(s('quadern')).toBe('qua-dern');
    expect(s('aigua')).toBe('ai-gua');
    expect(s('paraigua')).toBe('pa-rai-gua');
    expect(s('pingüí')).toBe('pin-güí');
    expect(s('qüestió')).toBe('qües-ti-ó');
  });
  it('els diftongs decreixents van en una síl·laba', () => {
    expect(s('taula')).toBe('tau-la');
    expect(s('ciutat')).toBe('ciu-tat');
    expect(s('cuina')).toBe('cui-na');
    expect(s('dinosaure')).toBe('di-no-sau-re');
    expect(s('teulada')).toBe('teu-la-da');
    expect(s('remolatxa')).toBe('re-mo-lat-xa');
  });
  it('ix després de vocal: la i va amb la vocal d\'abans', () => {
    expect(s('caixa')).toBe('cai-xa');
    expect(s('bruixa')).toBe('brui-xa');
    expect(s('maduixa')).toBe('ma-dui-xa');
    expect(s('aixeta')).toBe('ai-xe-ta');
  });
  it('ig final no es parteix', () => {
    expect(s('estoig')).toBe('es-toig');
    expect(s('passeig')).toBe('pas-seig');
  });
  it('la i o la u entre vocals va amb la vocal de darrere', () => {
    expect(s('joia')).toBe('jo-ia');
    expect(s('noia')).toBe('no-ia');
    expect(s('remeiar')).toBe('re-me-iar');
  });
  it('la dièresi i la vocal tancada amb accent separen', () => {
    expect(s('raïm')).toBe('ra-ïm');
    expect(s('creïlla')).toBe('cre-ï-lla');
    expect(s('veí')).toBe('ve-í');
    expect(s('país')).toBe('pa-ís');
  });
  it('la resta de vocals juntes fan hiat', () => {
    expect(s('síndria')).toBe('sín-dri-a');
    expect(s('història')).toBe('his-tò-ri-a');
    expect(s('lleó')).toBe('lle-ó');
    expect(s('camió')).toBe('ca-mi-ó');
    expect(s('piano')).toBe('pi-a-no');
    expect(s('safanòria')).toBe('sa-fa-nò-ri-a');
  });
  it('les síl·labes unides són la paraula sense el punt volat', () => {
    for (const p of ['col·legi', 'auriculars', 'llaurador', 'helicòpter', 'ordinador']) {
      expect(silabesVa(p).join('')).toBe(p.replace(/·/g, ''));
    }
    expect(s('auriculars')).toBe('au-ri-cu-lars');
    expect(s('llaurador')).toBe('llau-ra-dor');
  });
});
