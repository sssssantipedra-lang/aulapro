/**
 * La partida de «Encaixa!»: la cinta y su suministro, coger y soltar, encajar y rebotar, el bloqueo, la pieza dorada,
 * el cajón, el encàrrec exprés, la meta, el tiempo con muerte súbita, «Toda la clase», la cinta parada y partidas
 * enteras de cada tramo y foco con dos equipos que juegan solos.
 */
import { describe, expect, it } from 'vitest';
import { itemsDe } from './bancos';
import { BANC_ENCAIXA } from './bancos/valenciano';
import {
  BLOQUEIG, CADA_DAURADA, FINAL_CAMIONS, GARANTIA_EXPRES, LIMIT_SOLO, MAX_COGIDA, NOU_ENCARREC, PRIMERA_DAURADA, TORNA_CAJO,
  VUELTA, dificilesDePartida, falladesDe, nuevaPartidaEncaixa, obertsDe, pecaDisponible, posicioCinta, reducirEncaixa,
  safataVisible, type AccionEncaixa, type IndiceEquipo, type OpcionsEncaixa, type PartidaEncaixa,
} from './encaixa';
import type { Tramo } from './tramos';

const nova = (o: Partial<OpcionsEncaixa> = {}): PartidaEncaixa => {
  const tramo = o.tramo ?? 'p34';
  const foco = o.foco ?? (tramo === 'p12' ? 'article' : 'mezcla');
  return nuevaPartidaEncaixa({
    tramo, foco, items: itemsDe(BANC_ENCAIXA, tramo, foco), semilla: 1234, meta: { tipo: 'caixes', n: 8 },
    velocitat: 'normal', safates: tramo === 'p12' ? 6 : 8, maxEnc: 3, cajo: true, ...o,
  });
};
const fer = (p: PartidaEncaixa, ...as: AccionEncaixa[]) => as.reduce(reducirEncaixa, p);
const fins = (p: PartidaEncaixa, ahora: number, pas = 50) => { let q = p; for (let t = q.ahora + pas; t <= ahora; t += pas) q = reducirEncaixa(q, { tipo: 'tick', ahora: t }); return q; };
const enCinta = (p: PartidaEncaixa) => p.peces.filter(x => x.lloc.tipo === 'cinta' && x.cogida === null && safataVisible(p, x.lloc.safata));
/** Una pieza de la cinta que encaja en un encargo abierto del equipo, o una que no. */
function busca(p: PartidaEncaixa, i: IndiceEquipo, bona: boolean) {
  for (const c of obertsDe(p.equips[i]).filter(c => !c.daurat)) {
    const x = enCinta(p).find(y => !y.daurada && c.item.bones.includes(y.forma) === bona);
    if (x) return { peca: x, enc: c };
  }
  return null;
}

describe('al empezar', () => {
  it('cada taller tiene sus encargos y la cinta está llena', () => {
    const p = nova();
    expect(p.equips[0].encarrecs).toHaveLength(3);
    expect(p.equips[1].encarrecs).toHaveLength(3);
    expect(enCinta(p)).toHaveLength(8);
    for (const x of enCinta(p)) expect(posicioCinta(p, x)).not.toBeNull();
  });
  it('los dos equipos reciben encargos del mismo molde y nunca el mismo', () => {
    const p = nova();
    for (let k = 0; k < 3; k++) {
      expect(p.equips[0].encarrecs[k].item.firma).toBe(p.equips[1].encarrecs[k].item.firma);
      expect(p.equips[0].encarrecs[k].item.id).not.toBe(p.equips[1].encarrecs[k].item.id);
    }
  });
  it('es puro: la misma semilla da la misma partida', () => {
    const a = fins(nova(), 20000);
    const b = fins(nova(), 20000);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
  it('en 1.º y 2.º no hay cajón ni pieza dorada', () => {
    const p = nova({ tramo: 'p12' });
    expect(p.cajo).toBe(false);
    expect(p.daurades).toBe(false);
  });
});

describe('la cinta', () => {
  it('avanza, las piezas salen por el final y entran otras', () => {
    const p = nova();
    const antes = enCinta(p).map(x => x.uid);
    const q = fins(p, VUELTA.p34 + 200);
    const despues = enCinta(q).map(x => x.uid);
    expect(despues.some(u => antes.includes(u))).toBe(false);
    expect(despues.length).toBeGreaterThanOrEqual(7);
  });
  it('la pieza buena de cada encargo abierto pasa al menos una vez por vuelta', () => {
    for (const tramo of ['p12', 'p34'] as Tramo[]) {
      let p = nova({ tramo });
      const vuelta = VUELTA[tramo];
      for (let v = 0; v < 6; v++) {
        const necesarias = new Set(p.equips.flatMap(e => obertsDe(e).filter(c => !c.daurat).map(c => c.item.bones[0])));
        const vistas = new Set(enCinta(p).map(x => x.forma));
        const desde = p.ahora;
        for (let t = desde + 50; t <= desde + vuelta; t += 50) {
          p = reducirEncaixa(p, { tipo: 'tick', ahora: t });
          for (const x of enCinta(p)) vistas.add(x.forma);
        }
        for (const f of necesarias) expect(vistas.has(f), `${tramo}: ${f}`).toBe(true);
      }
    }
  });
  it('acelera un 10 % cada minuto y como mucho 1,4 veces', async () => {
    const { acceleracio } = await import('./encaixa');
    expect(acceleracio(0)).toBe(1);
    expect(acceleracio(60000)).toBeCloseTo(1.1);
    expect(acceleracio(10 * 60000)).toBe(1.4);
  });
  it('con la cinta parada no se mueve y se rellena', () => {
    let p = nova({ velocitat: 'parada' });
    const avance = p.avance;
    const x = busca(p, 0, true)!;
    p = fer(p, { tipo: 'coger', uid: x.peca.uid }, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
    expect(enCinta(p)).toHaveLength(7);
    p = fins(p, 3000);
    expect(p.avance).toBe(avance);
    expect(enCinta(p)).toHaveLength(8);
  });
});

describe('coger, soltar, encajar y rebotar', () => {
  it('una pieza cogida no la coge otro dedo, y soltada fuera de un hueco vuelve a su bandeja', () => {
    let p = nova();
    const x = enCinta(p)[0];
    p = fer(p, { tipo: 'coger', uid: x.uid });
    expect(pecaDisponible(p, x.uid)).toBe(false);
    const q = fer(p, { tipo: 'coger', uid: x.uid });
    expect(q).toBe(p);
    p = fer(p, { tipo: 'soltar', uid: x.uid });
    expect(pecaDisponible(p, x.uid)).toBe(true);
  });
  it('si su bandeja ya ha salido, la pieza soltada vuelve a entrar por el principio', () => {
    let p = nova();
    const x = enCinta(p).sort((a, b) => (posicioCinta(p, b) ?? 0) - (posicioCinta(p, a) ?? 0))[0];
    p = fer(p, { tipo: 'coger', uid: x.uid });
    p = fins(p, 2500);
    p = fer(p, { tipo: 'soltar', uid: x.uid });
    expect(p.peces.find(y => y.uid === x.uid)!.lloc.tipo).toBe('cua');
    p = fins(p, 5000);
    expect(enCinta(p).some(y => y.uid === x.uid)).toBe(true);
  });
  it('acierto: una caja más, el encargo se cierra y entra otro', () => {
    let p = nova();
    const x = busca(p, 0, true)!;
    p = fer(p, { tipo: 'coger', uid: x.peca.uid }, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
    expect(p.equips[0].caixes).toBe(1);
    expect(p.equips[0].evento?.tipo).toBe('acierto');
    expect(p.peces.some(y => y.uid === x.peca.uid)).toBe(false);
    expect(p.equips[0].encarrecs.find(c => c.uid === x.enc.uid)!.fet).toBeDefined();
    p = fins(p, NOU_ENCARREC + 100);
    expect(p.equips[0].encarrecs.some(c => c.uid === x.enc.uid)).toBe(false);
    expect(obertsDe(p.equips[0])).toHaveLength(3);
  });
  it('el encargo nuevo ocupa el sitio del cerrado: las tarjetas no se mueven mientras se apunta', () => {
    let p = nova();
    const x = busca(p, 0, true)!;
    const sitio = x.enc.pos;
    const otros = p.equips[0].encarrecs.filter(c => c.uid !== x.enc.uid).map(c => [c.uid, c.pos]);
    p = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
    p = fins(p, NOU_ENCARREC + 100);
    const nou = p.equips[0].encarrecs.find(c => c.pos === sitio)!;
    expect(nou.uid).not.toBe(x.enc.uid);
    for (const [uid, pos] of otros) expect(p.equips[0].encarrecs.find(c => c.uid === uid)!.pos).toBe(pos);
  });
  it('fallo: la pieza rebota, el encargo dice por qué en valenciano y el taller se bloquea', () => {
    let p = nova();
    const x = busca(p, 1, false)!;
    p = fer(p, { tipo: 'coger', uid: x.peca.uid }, { tipo: 'colocar', uid: x.peca.uid, equipo: 1, encarrec: x.enc.uid });
    const e = p.equips[1];
    expect(e.evento?.tipo).toBe('fallo');
    expect(e.caixes).toBe(0);
    expect(e.bloquejat).toBe(p.ahora + BLOQUEIG);
    const enc = e.encarrecs.find(c => c.uid === x.enc.uid)!;
    expect(enc.fallos).toBe(1);
    expect(enc.motiu?.text).toMatch(/\.$/);
    expect(enc.motiu?.text).toContain(x.enc.item.frase.split(' ').pop()!.replace(/^l'/, ''));
    expect(pecaDisponible(p, x.peca.uid)).toBe(true);
    expect(falladesDe(p, 1)[0].item.id).toBe(x.enc.item.id);
    expect(dificilesDePartida(p)).toEqual([x.enc.item.id]);
    // Bloqueado: otra pieza no cuenta ni como fallo
    const y = busca(p, 1, true);
    if (y) {
      const q = fer(p, { tipo: 'colocar', uid: y.peca.uid, equipo: 1, encarrec: y.enc.uid });
      expect(q.equips[1].evento?.tipo).toBe('bloqueado');
      expect(q.equips[1].caixes).toBe(0);
      expect(q.equips[1].errors).toBe(1);
    }
  });
  it('un equipo no pone piezas en el taller del otro: el encargo es de su taller', () => {
    const p = nova();
    const x = busca(p, 1, true)!;
    const q = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
    expect(q.equips[0].caixes + q.equips[1].caixes).toBe(0);
  });
  it('una pieza que ya no está o un encargo cerrado no hacen nada', () => {
    const p = nova();
    expect(fer(p, { tipo: 'colocar', uid: 99999, equipo: 0, encarrec: p.equips[0].encarrecs[0].uid })).toBe(p);
  });
  it('lo que se tiene demasiado en la mano vuelve a la cinta', () => {
    let p = nova({ velocitat: 'parada' });
    const x = enCinta(p)[0];
    p = fer(p, { tipo: 'coger', uid: x.uid });
    p = fins(p, MAX_COGIDA + 200);
    expect(p.peces.find(y => y.uid === x.uid)!.cogida).toBeNull();
  });
});

describe('el cajón', () => {
  it('guarda una pieza 20 s y la devuelve a la cinta; solo cabe una', () => {
    let p = nova();
    const [a, b] = enCinta(p);
    p = fer(p, { tipo: 'coger', uid: a.uid }, { tipo: 'guardar', uid: a.uid, equipo: 0 });
    expect(p.peces.find(x => x.uid === a.uid)!.lloc).toMatchObject({ tipo: 'cajo', equip: 0 });
    p = fer(p, { tipo: 'coger', uid: b.uid }, { tipo: 'guardar', uid: b.uid, equipo: 0 });
    expect(p.peces.find(x => x.uid === b.uid)!.lloc.tipo).toBe('cinta');
    p = fins(p, TORNA_CAJO + 3000);
    expect(p.peces.find(x => x.uid === a.uid)?.lloc.tipo ?? 'fuera').not.toBe('cajo');
  });
  it('el otro equipo no usa lo que hay en el cajón de este', () => {
    let p = nova();
    const x = busca(p, 1, true)!;
    p = fer(p, { tipo: 'guardar', uid: x.peca.uid, equipo: 0 });
    const q = fer(p, { tipo: 'coger', uid: x.peca.uid }, { tipo: 'colocar', uid: x.peca.uid, equipo: 1, encarrec: x.enc.uid });
    expect(q.equips[1].caixes).toBe(0);
    expect(q.peces.find(y => y.uid === x.peca.uid)!.lloc.tipo).toBe('cajo');
  });
});

describe('la pieza dorada', () => {
  it('a los 30 s, un encargo dorado en cada taller con la misma pieza buena; quien la pone se lleva 2 cajas', () => {
    let p = fins(nova({ foco: 'contraccions' }), PRIMERA_DAURADA + 100);
    const [d0, d1] = [p.equips[0].daurat!, p.equips[1].daurat!];
    expect(d0 && d1).toBeTruthy();
    expect(d0.item.bones[0]).toBe(d1.item.bones[0]);
    expect(d0.item.frase).not.toBe(d1.item.frase);
    expect(d0.valor).toBe(2);
    p = fins(p, p.ahora + 4000);
    const peca = enCinta(p).find(x => x.daurada)!;
    expect(peca).toBeDefined();
    // Una pieza normal en el dorado no vale (ni es fallo); la dorada en un encargo normal, tampoco
    const normal = enCinta(p).find(x => !x.daurada && x.forma === d1.item.bones[0]);
    if (normal) expect(fer(p, { tipo: 'colocar', uid: normal.uid, equipo: 1, encarrec: d1.uid }).equips[1].evento?.tipo).toBe('noDaurada');
    expect(fer(p, { tipo: 'colocar', uid: peca.uid, equipo: 1, encarrec: p.equips[1].encarrecs[0].uid }).equips[1].evento?.tipo).toBe('noDaurada');
    p = fer(p, { tipo: 'coger', uid: peca.uid }, { tipo: 'colocar', uid: peca.uid, equipo: 1, encarrec: d1.uid });
    expect(p.equips[1].caixes).toBe(2);
    expect(p.equips[0].daurat!.perdut).toBeDefined();
    expect(p.equips[0].evento?.tipo).toBe('perdida');
    expect(p.proximaDaurada).toBe(p.ahora + CADA_DAURADA);
  });
  it('si nadie la coge, se acaba sola', () => {
    let p = fins(nova({ foco: 'articles' }), PRIMERA_DAURADA + 100);
    expect(p.equips[0].daurat).not.toBeNull();
    p = fins(p, p.ahora + 25000 + NOU_ENCARREC);
    expect(p.equips[0].daurat).toBeNull();
    expect(p.peces.some(x => x.daurada)).toBe(false);
  });
});

describe('el encàrrec exprés', () => {
  it('el equipo que va 3 cajas por detrás recibe un encargo que vale 2 y su pieza llega en 4 s', () => {
    let p = nova({ foco: 'articles' });
    let t = 0;
    while (p.equips[1].caixes < 4 && t < 400) {
      const x = busca(p, 1, true);
      if (x) p = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 1, encarrec: x.enc.uid });
      p = fins(p, p.ahora + 250);
      t++;
    }
    expect(p.equips[1].caixes).toBe(4);
    p = fins(p, p.ahora + NOU_ENCARREC + 200);
    // El rojo cierra uno y recibe el exprés
    const x = busca(p, 0, true) ?? (p = fins(p, p.ahora + 3000), busca(p, 0, true))!;
    p = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
    p = fins(p, p.ahora + NOU_ENCARREC + 100);
    const expres = p.equips[0].encarrecs.find(c => c.expres)!;
    expect(expres).toBeDefined();
    expect(expres.valor).toBe(2);
    p = fins(p, p.ahora + GARANTIA_EXPRES);
    expect(enCinta(p).some(y => y.forma === expres.item.bones[0])).toBe(true);
  });
});

describe('el final', () => {
  it('quien llega a la meta gana, y los camiones corren antes de acabar', () => {
    let p = nova({ meta: { tipo: 'caixes', n: 2 } });
    for (let k = 0; k < 400 && p.fase === 'jugant'; k++) {
      const x = busca(p, 0, true);
      if (x) p = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 0, encarrec: x.enc.uid });
      p = fins(p, p.ahora + 200);
    }
    expect(p.fase).toBe('final');
    expect(p.ganador).toEqual([0]);
    p = fins(p, p.ahora + FINAL_CAMIONS + 100);
    expect(p.fase).toBe('fi');
  });
  it('por tiempo, con empate, muerte súbita: el primero que cierra otra', () => {
    let p = fins(nova({ meta: { tipo: 'temps', ms: 5000 } }), 5100);
    expect(p.fase).toBe('mortSubita');
    let x = busca(p, 1, true);
    while (!x) { p = fins(p, p.ahora + 300); x = busca(p, 1, true); }
    p = fer(p, { tipo: 'colocar', uid: x.peca.uid, equipo: 1, encarrec: x.enc.uid });
    expect(p.fase).toBe('final');
    expect(p.ganador).toEqual([1]);
  });
  it('«Toda la clase»: un solo taller con 4 encargos, sin dorada ni cajón, y se acaba a los 4 minutos', () => {
    let p = nova({ solo: true, maxEnc: 4 });
    expect(p.equips[0].encarrecs).toHaveLength(4);
    expect(p.equips[1].encarrecs).toHaveLength(0);
    expect(p.cajo || p.daurades).toBe(false);
    p = fins(p, LIMIT_SOLO + 100, 200);
    expect(p.fase).toBe('final');
  });
  it('cambiar la disposición (girar la pantalla) quita o pone encargos y bandejas', () => {
    let p = nova();
    p = fer(p, { tipo: 'disposicio', safates: 5, maxEnc: 2 });
    expect(obertsDe(p.equips[0])).toHaveLength(2);
    p = fins(p, 4000);
    expect(enCinta(p).length).toBeLessThanOrEqual(5);
    p = fer(p, { tipo: 'disposicio', safates: 8, maxEnc: 3 });
    p = fins(p, p.ahora + 300);
    expect(obertsDe(p.equips[0])).toHaveLength(3);
  });
});

describe('partidas enteras con dos equipos que juegan solos', () => {
  const casos: [Tramo, string][] = [['p12', 'article'], ['p12', 'digrafs'], ['p34', 'articles'], ['p34', 'contraccions'], ['p34', 'mezcla']];
  it.each(casos)('%s %s: se acaba, gana alguien y lo fallado sale en el repaso', (tramo, foco) => {
    let p = nova({ tramo, foco, meta: { tipo: 'caixes', n: 8 } });
    let k = 0;
    while (p.fase !== 'fi' && k++ < 6000) {
      for (const i of [0, 1] as IndiceEquipo[]) {
        // El rojo acierta casi siempre; el azul se equivoca de vez en cuando
        if (i === 0 && k % 2 === 0) continue;
        const falla = i === 1 && k % 3 === 1;
        const x = busca(p, i, !falla) ?? busca(p, i, true);
        if (x && p.ahora >= p.equips[i].bloquejat) p = fer(p, { tipo: 'coger', uid: x.peca.uid }, { tipo: 'colocar', uid: x.peca.uid, equipo: i, encarrec: x.enc.uid });
      }
      p = fins(p, p.ahora + 300, 100);
    }
    expect(p.fase).toBe('fi');
    expect(p.ganador).toHaveLength(1);
    expect(Math.max(p.equips[0].caixes, p.equips[1].caixes)).toBeGreaterThanOrEqual(8);
    expect(falladesDe(p, 1).length).toBeGreaterThan(0);
    for (const f of falladesDe(p, 1)) expect(f.item.bones).not.toContain(f.forma);
    // Ningún encargo abierto se quedó sin su pieza más de una vuelta: la partida no duró una eternidad
    expect(p.ahora).toBeLessThan(5 * 60000);
  });
});
