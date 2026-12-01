import { describe, expect, it } from 'vitest';
import {
  BANQUETE, BANQUETE_FALLO, DESPENSA, HORA_PUNTA, LLEGADA, PACIENCIA, RACHA_DORADA, SE_VA, cosaPorId, dadasDePartida, falladasDePartida,
  formaBuena, loMejor, masFalladas, menuPorId, menusDePartida, menusDelTramo, nuevaPartidaMonstruos, porQue, reducirMonstruos,
  trampaDeLetra, buenasPosibles, type AccionMonstruos, type PartidaMonstruos,
} from './monstruos';
import type { IndiceEquipo } from './equipos';
import { TRAMOS, type Tramo } from './tramos';

const base = (o: Partial<Parameters<typeof nuevaPartidaMonstruos>[0]> = {}) =>
  nuevaPartidaMonstruos({ tramo: 'p34', foco: 'mezcla', minutos: 4, paciencia: 'normal', semilla: 7, conVoz: false, ...o });

const paso = (p: PartidaMonstruos, ...as: AccionMonstruos[]) => as.reduce(reducirMonstruos, p);

/** Pone en el plato lo que le gusta (y, si se pide, intrusas) y sirve. */
function jugar(p: PartidaMonstruos, i: IndiceEquipo, ahora: number, o: { intrusas?: number; olvidar?: number } = {}): PartidaMonstruos {
  const m = p.equipos[i].monstruo!;
  const buenas = m.buenas.slice(0, m.buenas.length - (o.olvidar ?? 0));
  const malas = m.despensa.filter(id => !m.buenas.includes(id)).slice(0, o.intrusas ?? 0);
  let q = p;
  for (const id of [...buenas, ...malas]) q = reducirMonstruos(q, { tipo: 'alternar', equipo: i, id, ahora });
  return reducirMonstruos(q, { tipo: 'servir', equipo: i, ahora });
}

/** Lleva la partida al siguiente monstruo de los dos equipos (tras el banquete y la llegada). */
const hasta = (p: PartidaMonstruos, t: number) => reducirMonstruos(p, { tipo: 'tick', ahora: t });

describe('Monstruos glotones: la partida', () => {
  it('empieza con un monstruo llegando a cada equipo, que se puede servir al acabar de llegar', () => {
    let p = base();
    expect(p.equipos.map(e => e.fase)).toEqual(['llegando', 'llegando']);
    p = hasta(p, LLEGADA - 1);
    expect(p.equipos[0].fase).toBe('llegando');
    p = hasta(p, LLEGADA);
    expect(p.equipos.map(e => e.fase)).toEqual(['eligiendo', 'eligiendo']);
  });

  it('el monstruo n.º k de los dos equipos tiene el mismo antojo y la misma forma de despensa, con cosas distintas', () => {
    for (const tramo of TRAMOS.map(t => t.id)) {
      for (let s = 1; s <= 30; s++) {
        let p = base({ tramo, semilla: s, conVoz: true });
        for (let k = 0; k < 6; k++) {
          const [a, b] = p.equipos.map(e => e.monstruo!);
          expect(a.menu, `${tramo} ${s} ${k}`).toBe(b.menu);
          expect(a.cat).toBe(b.cat);
          expect(a.despensa.length).toBe(b.despensa.length);
          expect(a.buenas.length).toBe(b.buenas.length);
          const comunes = a.despensa.filter(id => b.despensa.includes(id));
          // Solo en los conjuntos cerrados (las estaciones) puede repetirse alguna buena
          const menu = menuPorId(a.menu)!;
          const cerrada = menu.categorias.find(c => c.id === a.cat)?.cerrada;
          if (!cerrada) expect(comunes, `${tramo} ${s} ${k} ${a.menu}:${a.cat}`).toEqual([]);
          const t = (k + 1) * 10000;
          p = hasta(p, t - 9000);
          p = jugar(jugar(p, 0, t - 9000), 1, t - 9000);
          p = hasta(p, t - 9000 + BANQUETE);
          p = hasta(p, t - 9000 + BANQUETE + LLEGADA);
        }
      }
    }
  });

  it('la despensa tiene el tamaño del tramo, las buenas son de la categoría y las demás de otras del mismo menú', () => {
    for (const tramo of TRAMOS.map(t => t.id) as Tramo[]) {
      for (let s = 1; s <= 60; s++) {
        const p = base({ tramo, semilla: s, conVoz: true });
        const m = p.equipos[0].monstruo!;
        const menu = menuPorId(m.menu)!;
        const d = DESPENSA[tramo];
        // Los días, meses y estaciones son pocos: la despensa encoge un poco antes que repetir las del otro equipo
        expect(m.despensa.length).toBeGreaterThanOrEqual(d.cosas[0] - (m.menu === 'p34-calendario' ? 2 : 0));
        expect(m.despensa.length).toBeLessThanOrEqual(d.cosas[1]);
        expect(new Set(m.despensa).size).toBe(m.despensa.length);
        // Un conjunto pequeño (las estaciones, BOTH) da como mucho la mitad a cada equipo, para no repetir
        expect(m.buenas.length).toBeGreaterThanOrEqual(Math.min(d.buenas[0], Math.max(1, Math.floor(buenasPosibles(menu, m.cat).length / 2))));
        // Las de una categoría que vale también con las otras (BOTH) nunca entran como intrusas
        for (const id of m.despensa.filter(x => !m.buenas.includes(x))) expect(menu.categorias.find(c => c.id === cosaPorId(id)!.cat)?.nuncaIntrusa, id).toBeFalsy();
        for (const id of m.despensa) {
          const c = cosaPorId(id)!;
          expect(menu.cosas).toContain(c);
          expect(c.cat === m.cat, `${id}`).toBe(m.buenas.includes(id));
        }
        // El ejemplo del cartel nunca está en la despensa
        const ej = menu.categorias.find(c => c.id === m.cat)?.ejemploId;
        if (ej) expect(m.despensa).not.toContain(ej);
        // En los números, ningún dibujo repetido
        if (menu.tipo === 'numeros' || menu.tipo === 'colores' || menu.tipo === 'letras') {
          const dib = m.despensa.map(id => cosaPorId(id)!.dibujo);
          expect(new Set(dib).size).toBe(dib.length);
        }
      }
    }
  });

  it('es un reductor puro: la misma semilla y las mismas acciones dan lo mismo', () => {
    const jugada = () => {
      let p = hasta(base({ semilla: 99 }), LLEGADA);
      p = jugar(p, 0, 3000, { intrusas: 1 });
      p = jugar(p, 1, 5000);
      return hasta(hasta(p, 3000 + BANQUETE), 3000 + BANQUETE + LLEGADA);
    };
    expect(jugada()).toEqual(jugada());
  });

  it('un tick sin nada nuevo devuelve la misma partida (la pantalla no se repinta)', () => {
    const p = hasta(base(), LLEGADA);
    expect(hasta(p, LLEGADA + 500)).toBe(p);
  });

  it('meter y sacar del plato; solo mientras se elige', () => {
    let p = base();
    const id = p.equipos[0].monstruo!.despensa[0];
    p = paso(p, { tipo: 'alternar', equipo: 0, id, ahora: 100 });
    expect(p.equipos[0].plato).toEqual([]);
    p = hasta(p, LLEGADA);
    p = paso(p, { tipo: 'alternar', equipo: 0, id, ahora: 900 });
    expect(p.equipos[0].plato).toEqual([id]);
    expect(p.equipos[1].plato).toEqual([]);
    p = paso(p, { tipo: 'alternar', equipo: 0, id, ahora: 950 });
    expect(p.equipos[0].plato).toEqual([]);
    // Una cosa que no es de su despensa no entra
    p = paso(p, { tipo: 'alternar', equipo: 0, id: p.equipos[1].monstruo!.despensa[0], ahora: 960 });
    expect(p.equipos[0].plato).toEqual([]);
    // Con el plato vacío no se puede servir
    expect(paso(p, { tipo: 'servir', equipo: 0, ahora: 1000 })).toBe(p);
  });

  describe('los puntos', () => {
    it('plato perfecto: +1 por cada buena, +2 y +1 de propina si es en la primera mitad de la paciencia', () => {
      let p = hasta(base(), LLEGADA);
      const n = p.equipos[0].monstruo!.buenas.length;
      p = jugar(p, 0, LLEGADA + 1000);
      const r = p.equipos[0].resultado!;
      expect(r.perfecto).toBe(true);
      expect(r.propina).toBe(true);
      expect(r.puntos).toBe(n + 3);
      expect(p.equipos[0].fase).toBe('banquete');
      expect(p.equipos[0].racha).toBe(1);
    });

    it('sin propina en la segunda mitad', () => {
      let p = hasta(base(), LLEGADA);
      const n = p.equipos[0].monstruo!.buenas.length;
      const tarde = LLEGADA + PACIENCIA.p34 / 2 + 100;
      p = hasta(p, tarde);
      p = jugar(p, 0, tarde);
      expect(p.equipos[0].resultado!.puntos).toBe(n + 2);
    });

    it('cada intrusa resta uno y el plato nunca baja de 0; no es perfecto ni deja racha', () => {
      let p = hasta(base({ tramo: 'p56', semilla: 3 }), LLEGADA);
      const n = p.equipos[0].monstruo!.buenas.length;
      p = jugar(p, 0, 2000, { intrusas: 1 });
      expect(p.equipos[0].resultado).toMatchObject({ perfecto: false, puntos: n - 1 });
      expect(p.equipos[0].racha).toBe(0);
      p = jugar(p, 1, 2000, { intrusas: 5, olvidar: 2 });
      expect(p.equipos[1].resultado!.puntos).toBe(0);
    });

    it('meterlo todo no compensa', () => {
      for (const tramo of TRAMOS.map(t => t.id)) {
        for (let s = 1; s <= 20; s++) {
          let p = hasta(base({ tramo, semilla: s }), LLEGADA);
          const m = p.equipos[0].monstruo!;
          for (const id of m.despensa) p = paso(p, { tipo: 'alternar', equipo: 0, id, ahora: 1000 });
          p = paso(p, { tipo: 'servir', equipo: 0, ahora: 1000 });
          expect(p.equipos[0].resultado!.puntos).toBeLessThan(m.buenas.length + 2);
        }
      }
    });

    it('lo que faltaba se apunta como fallo, y lo de más también', () => {
      let p = hasta(base(), LLEGADA);
      const m = p.equipos[0].monstruo!;
      p = jugar(p, 0, 2000, { intrusas: 1, olvidar: 1 });
      const r = p.equipos[0].resultado!;
      expect(r.faltan).toEqual([m.buenas[m.buenas.length - 1]]);
      expect(r.sobran.length).toBe(1);
      expect(p.equipos[0].fallos.map(f => f.tipo).sort()).toEqual(['falta', 'sobra']);
    });

    it('si se acaba la paciencia con el plato vacío, se va con hambre: sin puntos y sin racha', () => {
      let p = hasta(base(), LLEGADA);
      p = hasta(p, LLEGADA + PACIENCIA.p34);
      expect(p.equipos[0].resultado).toMatchObject({ hambre: true, puntos: 0 });
      expect(p.equipos[0].hasta).toBe(LLEGADA + PACIENCIA.p34 + SE_VA);
      // Con algo en el plato, se lo come al acabarse la paciencia
      let q = hasta(base({ semilla: 4 }), LLEGADA);
      const m = q.equipos[0].monstruo!;
      q = paso(q, { tipo: 'alternar', equipo: 0, id: m.buenas[0], ahora: 2000 });
      q = hasta(q, LLEGADA + PACIENCIA.p34);
      expect(q.equipos[0].resultado).toMatchObject({ hambre: false, puntos: 1, bien: [m.buenas[0]] });
    });

    it('la paciencia sigue a los ajustes: tranquila ×1,3 y exigente ×0,8', () => {
      expect(base({ paciencia: 'tranquila' }).equipos[0].monstruo!.paciencia).toBe(Math.round(PACIENCIA.p34 * 1.3));
      expect(base({ paciencia: 'exigente' }).equipos[0].monstruo!.paciencia).toBe(Math.round(PACIENCIA.p34 * 0.8));
    });

    it('tres platos perfectos seguidos traen un monstruo dorado, que vale doble', () => {
      let p = base({ equipos: 1 });
      let t = LLEGADA;
      for (let k = 0; k < RACHA_DORADA; k++) {
        p = hasta(p, t);
        expect(p.equipos[0].monstruo!.dorado).toBe(false);
        p = jugar(p, 0, t + 100);
        t += 100 + BANQUETE;
        p = hasta(p, t);
        t += LLEGADA;
      }
      p = hasta(p, t);
      const m = p.equipos[0].monstruo!;
      expect(m.dorado).toBe(true);
      p = jugar(p, 0, t + 100);
      expect(p.equipos[0].resultado!.puntos).toBe((m.buenas.length + 3) * 2);
      expect(p.equipos[0].resultado!.factor).toBe(2);
    });

    it('al que va 10 puntos o más por detrás le llega un dorado de regalo, como mucho uno de cada tres', () => {
      let p = hasta(base({ semilla: 11 }), LLEGADA);
      p = { ...p, equipos: [{ ...p.equipos[0], puntos: 40 }, p.equipos[1]] };
      let t = LLEGADA;
      const dorados: boolean[] = [];
      for (let k = 0; k < 6; k++) {
        // Con fallos: el regalo no depende de los platos perfectos
        p = jugar(p, 1, t + 100, { intrusas: 1 });
        t += 100 + BANQUETE_FALLO;
        p = hasta(p, t);
        t += LLEGADA;
        p = hasta(p, t);
        dorados.push(p.equipos[1].monstruo!.dorado);
      }
      expect(dorados).toEqual([true, false, false, true, false, false]);
      // Con el marcador igualado, nada de regalo
      let q = hasta(base({ semilla: 11 }), LLEGADA);
      q = jugar(q, 1, 1000, { intrusas: 1 });
      q = hasta(q, 1000 + BANQUETE_FALLO + LLEGADA);
      expect(q.equipos[1].monstruo!.dorado).toBe(false);
    });

    it('el dorado y la hora punta no se multiplican: ×2 como mucho, y el plato perfecto vale +1 en la hora punta', () => {
      let p = base({ minutos: 2, equipos: 1 });
      const t = 2 * 60000 - HORA_PUNTA + 10;
      p = hasta(p, LLEGADA);
      p = hasta(p, LLEGADA + PACIENCIA.p34);
      p = hasta(p, t - 2000);
      p = hasta(p, t);
      p = hasta(p, t + LLEGADA);
      p = { ...p, equipos: [{ ...p.equipos[0], monstruo: { ...p.equipos[0].monstruo!, dorado: true } }] };
      const m = p.equipos[0].monstruo!;
      // Servido pasada la primera mitad de la paciencia: sin propina
      p = jugar(p, 0, t + LLEGADA + m.paciencia * 0.6);
      expect(p.equipos[0].resultado).toMatchObject({ horaPunta: true, dorado: true, factor: 2, perfecto: true, propina: false, base: m.buenas.length + 1 });
      expect(p.equipos[0].resultado!.puntos).toBe((m.buenas.length + 1) * 2);
    });

    it('en la hora punta (el último minuto) todo vale doble', () => {
      let p = base({ minutos: 2, equipos: 1 });
      const t = 2 * 60000 - HORA_PUNTA + 10;
      p = hasta(p, LLEGADA);
      p = hasta(p, LLEGADA + PACIENCIA.p34);
      p = hasta(p, t - 2000);
      p = hasta(p, t);
      p = hasta(p, t + LLEGADA);
      const e = p.equipos[0];
      expect(e.fase).toBe('eligiendo');
      p = jugar(p, 0, t + LLEGADA + 100);
      expect(p.equipos[0].resultado).toMatchObject({ horaPunta: true, factor: 2 });
    });
  });

  describe('el final', () => {
    it('al acabarse el tiempo, cada monstruo se come lo que haya en el plato y gana quien tiene más puntos', () => {
      let p = hasta(base({ minutos: 1 }), LLEGADA);
      const m = p.equipos[0].monstruo!;
      p = paso(p, { tipo: 'alternar', equipo: 0, id: m.buenas[0], ahora: 1000 });
      p = hasta(p, 60000);
      expect(p.equipos[0].resultado).toMatchObject({ porTiempo: true });
      expect(p.equipos[1].fase).toBe('listo');
      p = hasta(p, 60000 + BANQUETE);
      // Con algo que faltaba, el banquete es más largo (para leer por qué)
      if (p.equipos[0].resultado!.faltan.length > 0) { expect(p.estado).toBe('jugando'); p = hasta(p, 60000 + BANQUETE_FALLO); }
      expect(p.estado).toBe('fin');
      expect(p.ganador).toEqual([0]);
    });

    it('con empate, un monstruo más a muerte súbita con el mismo antojo para los dos', () => {
      let p = hasta(base({ minutos: 1, semilla: 5 }), 60000);
      expect(p.estado).toBe('muerte');
      const [a, b] = p.equipos.map(e => e.monstruo!);
      expect(a.muerte && b.muerte).toBe(true);
      expect(a.menu).toBe(b.menu);
      expect(a.cat).toBe(b.cat);
      expect(a.despensa.filter(id => b.despensa.includes(id))).toEqual([]);
      p = hasta(p, 60000 + LLEGADA);
      p = jugar(p, 0, 61000);
      p = jugar(p, 1, 61000, { intrusas: 1 });
      p = hasta(p, 61000 + BANQUETE_FALLO);
      expect(p.estado).toBe('fin');
      expect(p.ganador).toEqual([0]);
    });

    it('tras tres desempates iguales, empate', () => {
      let p = hasta(base({ minutos: 1, semilla: 5 }), 60000);
      let t = 60000;
      for (let n = 0; n < 3; n++) {
        t += LLEGADA;
        p = hasta(p, t);
        expect(p.estado).toBe('muerte');
        p = hasta(p, t + PACIENCIA.p34);
        t += PACIENCIA.p34 + SE_VA;
        p = hasta(p, t);
      }
      expect(p.estado).toBe('fin');
      expect(p.ganador).toEqual([0, 1]);
    });

    it('toda la clase: un solo equipo que juega contra el tiempo', () => {
      let p = hasta(base({ minutos: 1, equipos: 1 }), LLEGADA);
      expect(p.equipos.length).toBe(1);
      p = jugar(p, 0, 1000);
      p = hasta(p, 60000);
      p = hasta(p, 60000 + BANQUETE);
      expect(p.estado).toBe('fin');
      expect(p.ganador).toEqual([0]);
      expect(p.equipos[0].perfectos).toBe(1);
    });
  });

  it('una partida entera, jugada con fallos a ritmos distintos, siempre acaba', () => {
    for (const tramo of TRAMOS.map(t => t.id)) {
      for (const equipos of [1, 2] as const) {
        let p = base({ tramo, minutos: 3, semilla: 40 + equipos, equipos, conVoz: true });
        let t = 0;
        const ritmo = [1500, 4200];
        const ultimo = [-1, -1];
        while (p.estado !== 'fin' && t < 6 * 60000) {
          t += 100;
          p = hasta(p, t);
          p.equipos.forEach((e, i) => {
            if (e.fase === 'eligiendo' && e.monstruo && ultimo[i] !== e.siguiente && t - e.monstruo.desde >= ritmo[i]) {
              ultimo[i] = e.siguiente;
              p = jugar(p, i as IndiceEquipo, t, { intrusas: e.siguiente % 3 === 0 ? 1 : 0, olvidar: e.siguiente % 4 === 0 ? 1 : 0 });
            }
          });
        }
        expect(p.estado, `${tramo} ${equipos}`).toBe('fin');
        expect(t).toBeLessThan(3 * 60000 + 60000);
      }
    }
  });

  it('«Revancha con las difíciles»: el 3.º, el 6.º… monstruo trae lo que se falló', () => {
    let p = hasta(base({ semilla: 21 }), LLEGADA);
    p = jugar(p, 0, 1000, { olvidar: 1 });
    const falladas = falladasDePartida(p);
    expect(falladas.length).toBeGreaterThan(0);
    const q = base({ semilla: 22, revancha: falladas });
    let r = q;
    let t = 0;
    for (let k = 0; k < 2; k++) {
      t += LLEGADA;
      r = hasta(r, t);
      r = jugar(r, 0, t + 100);
      r = jugar(r, 1, t + 100);
      t += 100 + BANQUETE;
      r = hasta(r, t);
    }
    expect(r.equipos[0].monstruo!.k).toBe(2);
    expect(r.equipos[0].monstruo!.despensa.some(id => falladas.includes(id))).toBe(true);
  });

  it('los menús: el de -ed solo con voz, y un foco que no existe pasa a todos los del tramo', () => {
    expect(menusDelTramo('e12', false).map(m => m.id)).not.toContain('e12-ed');
    expect(menusDelTramo('e12', true).map(m => m.id)).toContain('e12-ed');
    expect(menusDePartida('e12', 'e12-ed', false).map(m => m.id)).toEqual(menusDelTramo('e12', false).map(m => m.id));
    expect(menusDePartida('p34', 'p34-plural', false).map(m => m.id)).toEqual(['p34-plural']);
  });

  it('lo que se enseña: la forma buena y el porqué (la nota de la trampa o la regla)', () => {
    const pez = cosaPorId('p12-letras-ani-pez')!;
    const letras = menuPorId('p12-letras')!;
    expect(formaBuena(pez, letras)).toBe('fish → f');
    expect(trampaDeLetra(pez, letras, 'es')).toBe('En castellano es «pez», pero fish empieza por f.');
    expect(trampaDeLetra(pez, letras, 'ca')).toBe('En català és «peix», però fish comença per f.');
    expect(trampaDeLetra(pez, letras, 'en')).toBeNull();
    // La abeja: «abeja» no empieza por ninguna letra del menú, no es trampa
    expect(trampaDeLetra(cosaPorId('p12-letras-ani-abeja')!, letras, 'es')).toBeNull();
    const hour = cosaPorId('p56-aan-hour')!;
    expect(formaBuena(hour, menuPorId('p56-aan')!)).toBe('an hour');
    expect(porQue(hour, menuPorId('p56-aan')!, 'es')).toBe('La h de hour no suena: an hour.');
    const box = cosaPorId('p34-plural-box')!;
    expect(formaBuena(box, menuPorId('p34-plural')!)).toBe('box → boxes');
    expect(porQue(box, menuPorId('p34-plural')!, 'en')).toBe('Words ending in s, x, ch or sh add -es: box → boxes.');
    const siete = cosaPorId('p12-numeros-7-ani-pato')!;
    expect(formaBuena(siete, menuPorId('p12-numeros')!)).toBe('7 → seven');
    const jumper = cosaPorId('p34-grupos-jumper')!;
    expect(formaBuena(jumper, menuPorId('p34-grupos')!)).toBe('jumper → CLOTHES');
  });

  it('el repaso: lo más fallado primero, y lo que mejor se les da', () => {
    let p = hasta(base({ equipos: 1, semilla: 8 }), LLEGADA);
    p = jugar(p, 0, 1000, { intrusas: 2 });
    const falladas = masFalladas(p.equipos[0]);
    expect(falladas.length).toBe(2);
    expect(falladas.every(f => f.sobra === 1)).toBe(true);
    // Con pocas decisiones, aún no hay «lo que mejor se os da»
    expect(loMejor(p.equipos[0])).toBeNull();
    expect(dadasDePartida(p).length).toBe(p.equipos[0].monstruo!.despensa.length);
  });

  it('«Lo que mejor se os da» pide cinco decisiones y pondera por cuántas son', () => {
    const e = hasta(base({ equipos: 1 }), LLEGADA).equipos[0];
    expect(loMejor({ ...e, porCategoria: { 'p34-aan:a': { bien: 2, mal: 0 } } })).toBeNull();
    expect(loMejor({ ...e, porCategoria: { 'p34-aan:a': { bien: 5, mal: 0 }, 'p34-plural:es': { bien: 20, mal: 1 } } })).toEqual({ menu: 'p34-plural', cat: 'es' });
    expect(loMejor({ ...e, porCategoria: { 'p34-aan:a': { bien: 6, mal: 0 }, 'p34-plural:es': { bien: 3, mal: 3 } } })).toEqual({ menu: 'p34-aan', cat: 'a' });
  });

  it('BOTH (los verbos que cambian de significado) nunca son intrusas con el monstruo de -ing ni con el de to', () => {
    const menu = menuPorId('e34-verbos')!;
    const dos = new Set(menu.cosas.filter(c => c.cat === 'dos').map(c => c.id));
    let vistos = 0;
    for (let s = 1; s <= 200; s++) {
      let p = base({ tramo: 'e34', foco: 'e34-verbos', semilla: s });
      for (let k = 0; k < 4; k++) {
        for (const e of p.equipos) {
          const m = e.monstruo!;
          if (m.cat === 'dos') { expect(m.buenas.every(id => dos.has(id))).toBe(true); continue; }
          vistos++;
          expect(m.despensa.filter(id => dos.has(id)), `${s}:${m.cat}`).toEqual([]);
        }
        const t = LLEGADA + k * 10000;
        p = hasta(p, t);
        p = jugar(jugar(p, 0, t + 10), 1, t + 10);
        p = hasta(p, t + 10 + BANQUETE);
        p = hasta(p, t + 10 + BANQUETE + LLEGADA);
      }
    }
    expect(vistos).toBeGreaterThan(500);
  });

  it('en la trampa del sonido inicial en catalán, nada si la palabra cambia de un sitio a otro (safanòria, pastanaga)', () => {
    const letras = menuPorId('p12-letras')!;
    const zanahoria = cosaPorId('p12-letras-com-zanahoria')!;
    expect(trampaDeLetra(zanahoria, letras, 'ca')).toBeNull();
    expect(trampaDeLetra(zanahoria, letras, 'es')).toBeNull();
  });
});
