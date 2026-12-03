/**
 * La comprobación del puente de «El tren de las frases» (`trenFrase.ts`): listas de frases correctas en varios órdenes
 * que el puente acepta, de incorrectas que rechaza (con la pareja que no casa) y de incompletas, en los cinco tramos.
 */
import { describe, expect, it } from 'vitest';
import { conjugar, PERSONAS, type Tiempo } from './conjugar';
import { analizar, explicar, fraseEscrita, cumpleConsigna, type Reglas, type Vagon, type Locomotora } from './trenFrase';
import { vProp, vSintagma } from './trenManos';
import {
  ADJETIVOS_TREN, ADVERBIOS_TREN, DETERMINANTES_TREN, NOMBRES_TREN, PRONOMBRES_TREN, SINTAGMAS_TREN, VERBOS_TREN,
} from './bancos/castellano/tren-primaria';
import { PARES_E34 } from './bancos/castellano/tren-e34';
import type { SintagmaE12 } from './bancos/castellano/tren-tipos';
import type { Tramo } from './tramos';

/* ── Del texto a los vagones (con el banco), para escribir las pruebas como frases ── */

let uid = 1;
function palabra(w: string): Vagon | null {
  const d = DETERMINANTES_TREN.find(x => x.texto === w);
  if (d) return { uid: uid++, cat: 'det', texto: w, g: d.g, n: d.n, tipoDet: d.tipo };
  const p = PRONOMBRES_TREN.find(x => x.texto === w);
  if (p) return { uid: uid++, cat: 'pro', texto: w, pers: p.pers, n: p.n, g: p.g };
  if (w === 'muy') return { uid: uid++, cat: 'adv', texto: w, gradable: false };
  const a = ADVERBIOS_TREN.find(x => x.texto === w);
  if (a) return { uid: uid++, cat: 'adv', texto: w, gradable: a.gradable };
  const n = NOMBRES_TREN.find(x => x.sg === w || x.pl === w);
  if (n) {
    const num = n.pl === w ? 'p' : 's';
    return {
      uid: uid++, cat: 'nom', texto: w, g: n.g, n: num, ser: n.ser, usos: n.usos, masa: n.masa, sg: n.sg, pl: n.pl, lema: n.id,
      ...(n.comun ? { comun: true } : {}), ...(n.adjs ? { adjs: n.adjs } : {}),
    };
  }
  const j = ADJETIVOS_TREN.find(x => [x.ms, x.fs, x.mp, x.fp].includes(w));
  if (j) {
    const color = ['verde', 'azul', 'amarillo', 'rojo', 'blanco', 'negro', 'marrón', 'gris'].includes(j.ms);
    return { uid: uid++, cat: 'adj', texto: w, formas: { ms: j.ms, fs: j.fs, mp: j.mp, fp: j.fp }, lema: j.id, para: j.para, ...(color ? { color: true } : {}) };
  }
  for (const v of VERBOS_TREN) {
    for (const t of ['pres', 'pret', 'fut'] as Tiempo[]) {
      for (const q of PERSONAS) {
        if (conjugar(v.lema, t, q) === w) {
          return { uid: uid++, cat: 'ver', texto: w, lema: v.lema, tiempo: t, pers: Number(q[0]) as 1 | 2 | 3, n: q[1] === 'p' ? 'p' : 's', cdP: v.cd, cdOblig: !!v.cdOblig };
        }
      }
    }
  }
  return null;
}

/** Los vagones de una frase de Primaria (los sintagmas con preposición y «a menudo», de una pieza). */
function tren(frase: string): Vagon[] {
  const out: Vagon[] = [];
  let resto = frase.toLowerCase().replace(/[.,]/g, '').trim();
  const largos = [...SINTAGMAS_TREN.map(s => s.texto), 'a menudo'].sort((a, b) => b.length - a.length);
  while (resto) {
    const sp = largos.find(x => resto === x || resto.startsWith(`${x} `));
    if (sp) {
      const s = SINTAGMAS_TREN.find(x => x.texto === sp);
      out.push(s ? { uid: uid++, cat: 'sp', texto: sp, funcion: s.funcion } : { uid: uid++, cat: 'adv', texto: sp, gradable: true });
      resto = resto.slice(sp.length).trim();
      continue;
    }
    const w = resto.split(' ')[0];
    const v = palabra(w);
    if (!v) throw new Error(`No conozco «${w}»`);
    out.push(v);
    resto = resto.slice(w.length).trim();
  }
  return out;
}

const R = (tramo: Tramo, loc: Locomotora | null = null, sinSujeto = false): Reglas => ({ tramo, loc, sinSujeto });

describe('Primaria: frases correctas en varios órdenes', () => {
  const buenas: [string, Reglas][] = [
    ['La rana salta', R('p12')],
    ['Los perros comen pan', R('p12')],
    ['El gato duerme en la cama', R('p12')],
    ['Las vacas bailan en la playa', R('p12')],
    ['En la playa bailan las vacas', R('p12')],
    ['En el parque las ranas saltan', R('p12')],
    ['Saltan las ranas en el parque', R('p12')],
    ['Comen pan los perros', R('p12')],
    ['Comen los perros', R('p12')],
    ['El pato nada en el río', R('p12')],
    ['Las abejas vuelan en el parque', R('p12')],
    ['Los piratas buscaron un tesoro brillante', R('p34', 'ayer')],
    ['Mi abuela cocinará una tarta', R('p34', 'manana')],
    ['Mi abuela cocina una tarta', R('p34', 'manana')],
    ['Esas jirafas comen hojas', R('p34')],
    ['El dragón verde vuela sobre el castillo', R('p34')],
    ['Los delfines saltan en el mar', R('p34', 'hoy')],
    ['Los delfines saltaron en el mar', R('p34', 'hoy')],
    ['Sobre el castillo vuela el dragón verde', R('p34')],
    ['Las jirafas muy simpáticas comen hojas', R('p34')],
    ['Nosotros cantamos muy bien en el coro', R('p56')],
    ['Cantamos nosotros en el coro', R('p56')],
    ['Escribes cartas a tu abuelo', R('p56', null, true)],
    ['El astronauta flota lentamente en la nave', R('p56')],
    ['Vosotros corréis demasiado', R('p56')],
    ['Visitaremos el museo con la clase', R('p56', 'manana', true)],
    ['Tu perro duerme en la cama', R('p56')],
    ['Tú escribes cartas', R('p56')],
    ['Él canta en el coro', R('p56')],
    ['Siempre cantamos nosotros', R('p56')],
    ['La pequeña rana salta', R('p34')],
    ['Los piratas buscaron un brillante tesoro', R('p34', 'ayer')],
  ];
  for (const [f, r] of buenas) {
    it(f, () => {
      const a = analizar(tren(f), r);
      expect(a.estado, JSON.stringify(a.error)).toBe('ok');
    });
  }
});

describe('Primaria: frases incorrectas que el puente parte por el segundo de la pareja', () => {
  const malas: [string, Reglas, string, string, string | null][] = [
    // frase, reglas, tipo, vagón por el que se parte, el otro de la pareja
    ['Los gato duermen', R('p12'), 'detNumero', 'gato', 'los'],
    ['El ranas salta', R('p12'), 'detGenero', 'ranas', 'el'],
    ['Las perros comen', R('p12'), 'detGenero', 'perros', 'las'],
    ['Los perros come pan', R('p12'), 'sujetoVerbo', 'come', 'perros'],
    ['Los perros pequeños come', R('p34'), 'sujetoVerbo', 'come', 'perros'],
    ['Perro come pan', R('p12'), 'faltaDet', 'perro', null],
    ['Los perros comen saltan', R('p12'), 'dosVerbos', 'saltan', 'comen'],
    ['Come los perros', R('p12'), 'sujetoVerbo', 'perros', 'come'],
    ['La princesa las bebe', R('p12'), 'detSinNombre', 'bebe', 'las'],
    ['Los perros comen pan los gatos', R('p12'), 'sobraQuien', 'gatos', 'perros'],
    ['Los piratas buscarán un tesoro', R('p34', 'ayer'), 'tiempo', 'buscarán', null],
    ['Mi abuela cocinó una tarta', R('p34', 'manana'), 'tiempo', 'cocinó', null],
    ['Esos jirafas comen hojas', R('p34'), 'detGenero', 'jirafas', 'esos'],
    ['Los piratas buscaron un tesoro brillantes', R('p34', 'ayer'), 'adjConcord', 'brillantes', 'tesoro'],
    ['El pan come los perros', R('p34'), 'cdDelante', 'come', 'pan'],
    ['Las jirafas comen hojas pan', R('p34'), 'dosCD', 'pan', 'hojas'],
    ['Nosotros cantan', R('p56'), 'sujetoVerbo', 'cantan', 'nosotros'],
    ['Tú perro duerme', R('p56'), 'tuTilde', 'perro', 'tú'],
    ['Tu cantas', R('p56'), 'tuTilde', 'cantas', 'tu'],
    ['Él dragón vuela', R('p56'), 'elTilde', 'dragón', 'él'],
    ['El canta', R('p56'), 'elTilde', 'canta', 'el'],
    ['Nosotros cantamos muy siempre', R('p56'), 'muy', 'siempre', 'muy'],
    ['Vosotros corréis cansado', R('p56'), 'predConcord', 'cansado', 'vosotros'],
    ['La pequeño rana salta', R('p34'), 'adjConcord', 'pequeño', 'la'],
    ['La pequeña ranas saltan', R('p34'), 'detNumero', 'ranas', 'la'],
    ['Corréis cansado', R('p56', null, true), 'predConcord', 'cansado', 'corréis'],
  ];
  for (const [f, r, tipo, en, con] of malas) {
    it(f, () => {
      const v = tren(f);
      const a = analizar(v, r);
      expect(a.estado).toBe('error');
      expect(a.error!.tipo).toBe(tipo);
      expect(v[a.error!.en].texto.toLowerCase()).toBe(en);
      if (con) expect(v[a.error!.con!].texto.toLowerCase()).toBe(con);
      // El globo: una línea, con la forma buena, sin rayas largas
      const x = explicar(v, a, r)!;
      expect(x.regla.length).toBeGreaterThan(5);
      expect(x.regla.split(/\s+/).length).toBeLessThanOrEqual(17);
      expect(x.regla).not.toMatch(/[—–]/);
    });
  }

  it('propone la forma buena', () => {
    const r = R('p12');
    const v = tren('Los perros come pan');
    expect(explicar(v, analizar(v, r), r)!.regla).toBe('«los perros» es plural: el verbo va en plural, «comen».');
    const v2 = tren('Las perros comen');
    expect(explicar(v2, analizar(v2, r), r)!.buena).toBe('los perros');
    const r3 = R('p34', 'ayer');
    const v3 = tren('Los piratas buscarán un tesoro');
    expect(explicar(v3, analizar(v3, r3), r3)!.regla).toBe('Con «Ayer», el verbo va en pasado: «buscaron».');
    const r5 = R('p34');
    const v5 = tren('La rana pequeño salta');
    expect(explicar(v5, analizar(v5, r5), r5)!.buena).toBe('rana pequeña');
    const r4 = R('p56');
    const v4 = tren('Nosotros cantan');
    expect(explicar(v4, analizar(v4, r4), r4)!.buena).toBe('nosotros cantamos');
  });
});

describe('Primaria: incompletas y dudas', () => {
  it('lo que falta', () => {
    expect(analizar(tren('Los perros'), R('p12')).falta).toBe('verbo');
    expect(analizar(tren('Comen pan'), R('p12')).falta).toBe('sujeto');
    expect(analizar(tren('Los perros comen los'), R('p12')).falta).toBe('nombre');
    expect(analizar(tren('Los piratas buscaron'), R('p34', 'ayer')).falta).toBe('cd');
    expect(analizar(tren('Nosotros cantamos muy'), R('p56')).falta).toBe('adverbio');
  });
  it('«¿Pasa?» cuando no hay error de concordancia pero el orden no es de los que conoce', () => {
    expect(analizar(tren('Los piratas buscaron contentos un tesoro'), R('p34')).estado).toBe('duda');
    expect(analizar(tren('Nosotros los vecinos cantamos'), R('p56')).estado).toBe('duda');
    expect(analizar(tren('El pequeño salta'), R('p34')).estado).toBe('duda');
  });
  it('escribe la frase con la locomotora, mayúscula y punto', () => {
    expect(fraseEscrita(tren('los piratas buscaron un tesoro'), R('p34', 'ayer'))).toBe('Ayer los piratas buscaron un tesoro.');
  });
  it('las consignas', () => {
    const r = R('p12');
    const v = tren('Los perros comen pan en el parque');
    const a = analizar(v, r);
    expect(cumpleConsigna('muchos', v, a, r)).toBe(true);
    expect(cumpleConsigna('uno', v, a, r)).toBe(false);
    expect(cumpleConsigna('lugar', v, a, r)).toBe(true);
    expect(cumpleConsigna('objeto', v, a, r)).toBe(true);
    const r2 = R('p56', null, true);
    const v2 = tren('Escribes cartas a tu abuelo');
    expect(cumpleConsigna('sinQuien', v2, analizar(v2, r2), r2)).toBe(true);
  });
});

/* ── 1.º y 2.º de ESO ── */

type GN = 'ms' | 'fs' | 'mp' | 'fp';
const gn = (x: GN) => ({ g: x[0] as 'm' | 'f', n: x[1] as 's' | 'p' });
const S = {
  sn: (texto: string, x: GN, ser = true): SintagmaE12 => ({ cat: 'sn', texto, ...gn(x), ser }),
  a: (texto: string, x: GN): SintagmaE12 => ({ cat: 'a', texto, ...gn(x) }),
  cc: (texto: string): SintagmaE12 => ({ cat: 'cc', texto, funcion: 'lugar' }),
  atr: (adj: string, x: GN): SintagmaE12 => ({ cat: 'atr', adj, ...gn(x) }),
  v: (lema: string, tiempo: Tiempo, p: '3s' | '3p'): SintagmaE12 => ({ cat: 'ver', lema, tiempo, pers: 3, n: p === '3p' ? 'p' : 's' }),
};
const E12 = R('e12');
const oracion = (...s: SintagmaE12[]) => s.map(vSintagma);

describe('1.º y 2.º de ESO: la oración simple por sintagmas', () => {
  const hermana = S.sn('Mi hermana', 'fs'), regalo = S.v('regalar', 'pret', '3s'), libro = S.sn('un libro', 'ms', false);
  const amiga = S.a('a su amiga', 'fs'), biblio = S.cc('en la biblioteca');
  it('acepta los órdenes corrientes y rotula las funciones', () => {
    for (const o of [
      [hermana, regalo, libro, amiga, biblio], [biblio, hermana, regalo, libro, amiga], [hermana, regalo, amiga, libro],
      [regalo, hermana, libro, amiga],
    ]) {
      const v = oracion(...o);
      const a = analizar(v, E12);
      expect(a.estado, fraseEscrita(v, E12)).toBe('ok');
      expect(a.funciones[v.findIndex(x => x.texto === 'a su amiga')]).toBe('ci');
      expect(a.funciones[v.findIndex(x => x.texto === 'un libro')]).toBe('cd');
      expect(a.funciones[v.findIndex(x => x.texto === 'Mi hermana')]).toBe('suj');
    }
    const v = oracion(S.sn('La directora', 'fs'), S.v('felicitar', 'pret', '3s'), S.a('a los ganadores', 'mp'));
    const a = analizar(v, E12);
    expect(a.estado).toBe('ok');
    expect(a.funciones[2]).toBe('cd');
    expect(cumpleConsigna('cdPersona', v, a, E12)).toBe(true);
    expect(cumpleConsigna('ci', v, a, E12)).toBe(false);
    const pastel = oracion(S.sn('Este pastel', 'ms', false), S.v('parecer', 'pres', '3s'), S.atr('delicioso', 'ms'));
    expect(analizar(pastel, E12).funciones[2]).toBe('atr');
    const alumnos = oracion(S.sn('Los alumnos', 'mp'), S.v('llegar', 'pret', '3p'), S.atr('cansado', 'mp'));
    expect(analizar(alumnos, E12).funciones[2]).toBe('pvo');
  });
  it('rechaza lo que no concuerda o no admite el verbo', () => {
    const casos: [SintagmaE12[], string][] = [
      [[hermana, S.v('regalar', 'pret', '3p'), libro], 'sujetoVerbo'],
      [[S.sn('Este pastel', 'ms', false), S.v('parecer', 'pres', '3s'), S.atr('delicioso', 'fs')], 'atrConcord'],
      [[S.sn('Los alumnos', 'mp'), S.v('llegar', 'pret', '3p'), S.atr('cansado', 'fp')], 'predConcord'],
      [[S.sn('La directora', 'fs'), S.v('felicitar', 'pret', '3s'), S.sn('los ganadores', 'mp')], 'cdSinA'],
      [[S.sn('Los alumnos', 'mp'), S.v('llegar', 'pret', '3p'), S.sn('un libro', 'ms', false)], 'noLlevaCD'],
      [[S.sn('El pescado', 'ms', false), S.v('vender', 'pret', '3s'), S.a('a una cocinera', 'fs')], 'cdDelante'],
    ];
    for (const [o, tipo] of casos) {
      const v = oracion(...o);
      const a = analizar(v, E12);
      expect(a.estado, fraseEscrita(v, E12)).toBe('error');
      expect(a.error!.tipo).toBe(tipo);
      expect(explicar(v, a, E12)!.regla).not.toMatch(/[—–]/);
    }
  });
  it('lo que falta: el sujeto, el atributo, el complemento directo', () => {
    expect(analizar(oracion(S.v('regalar', 'pret', '3s'), libro), E12).falta).toBe('sujeto');
    expect(analizar(oracion(S.sn('Este pastel', 'ms', false), S.v('parecer', 'pres', '3s')), E12).falta).toBe('atributo');
    expect(analizar(oracion(hermana, regalo, amiga), E12).falta).toBe('cd');
  });
});

/* ── 3.º y 4.º de ESO ── */

describe('3.º y 4.º de ESO: la oración compuesta', () => {
  const prestar = PARES_E34.find(p => p.x.fut === 'te lo prestaré')!;
  const explico = PARES_E34.find(p => p.x.ind === 'te explico el ejercicio')!;
  const estudio = PARES_E34.find(p => p.x.ind === 'estudió toda la semana')!;
  const nexo = (t: string): Vagon => ({ uid: uid++, cat: 'nexo', texto: t });
  it('acepta la subordinada detrás y delante, con la puntuación del código', () => {
    const r: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: prestar };
    const a = [vProp(prestar, 'x', 'fut'), nexo('si'), vProp(prestar, 'y', 'ind')];
    expect(analizar(a, r).estado).toBe('ok');
    expect(fraseEscrita(a, r)).toBe('Te lo prestaré si me lo devuelves mañana.');
    const b = [nexo('si'), vProp(prestar, 'y', 'ind'), vProp(prestar, 'x', 'fut')];
    expect(analizar(b, r).estado).toBe('ok');
    expect(fraseEscrita(b, r)).toBe('Si me lo devuelves mañana, te lo prestaré.');
    const r2: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: estudio };
    const c = [vProp(estudio, 'x', 'ind'), nexo('así que'), vProp(estudio, 'y', 'ind')];
    expect(analizar(c, r2).relacion).toBe('consecutiva');
    expect(fraseEscrita(c, r2)).toBe('Estudió toda la semana, así que aprobó el examen.');
    // La causa, al revés: «Aprobó el examen porque estudió toda la semana»
    expect(analizar([vProp(estudio, 'y', 'ind'), nexo('porque'), vProp(estudio, 'x', 'ind')], r2).estado).toBe('ok');
  });
  it('rechaza el modo que el nexo no admite y el subjuntivo sin nexo', () => {
    const r: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: explico };
    const mal = [vProp(explico, 'x', 'ind'), nexo('para que'), vProp(explico, 'y', 'ind')];
    const a = analizar(mal, r);
    expect(a.error?.tipo).toBe('modo');
    expect(explicar(mal, a, r)!.regla).toBe('«para que» pide subjuntivo: «para que lo entiendas».');
    expect(analizar([vProp(explico, 'y', 'subj'), nexo('para que'), vProp(explico, 'x', 'ind')], r).error?.tipo).toBe('principalSubj');
    const rp: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: prestar };
    const siSubj = [vProp(prestar, 'x', 'fut'), nexo('si'), vProp(prestar, 'y', 'subj')];
    expect(analizar(siSubj, rp).error?.tipo).toBe('modo');
    // «si» va con el imperfecto de subjuntivo en lo imaginado: la regla no dice «no va con subjuntivo»
    expect(explicar(siSubj, analizar(siSubj, rp), rp)!.regla).toMatch(/^«si» no va con presente de subjuntivo/);
    expect(analizar([vProp(prestar, 'x', 'fut'), nexo('si'), vProp(prestar, 'y', 'fut')], rp).error?.tipo).toBe('modo');
    const r2: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: estudio };
    expect(analizar([nexo('así que'), vProp(estudio, 'y', 'ind'), vProp(estudio, 'x', 'ind')], r2).error?.tipo).toBe('nexoDelante');
  });
  it('una unión con el modo bueno que el banco no tiene va al docente', () => {
    const r: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: prestar };
    expect(analizar([vProp(prestar, 'x', 'fut'), nexo('y'), vProp(prestar, 'y', 'fut')], r).estado).toBe('duda');
  });
});

describe('arreglos de la revisión del 3-12-2026', () => {
  const p34 = R('p34'), p56 = R('p56');
  const regla = (f: string, r: Reglas) => { const v = tren(f); return explicar(v, analizar(v, r), r)?.regla ?? ''; };
  it('el nombre común en cuanto al género va con «el» y con «la»', () => {
    expect(analizar(tren('La pirata busca un tesoro'), p34).estado).toBe('ok');
    expect(analizar(tren('El pirata busca un tesoro'), p34).estado).toBe('ok');
  });
  it('un adjetivo que no le va al nombre no pasa solo: decide el docente', () => {
    expect(analizar(tren('Las ranas comen helado caliente'), p34).estado).toBe('duda');
    expect(analizar(tren('Las ranas comen helado frío'), p34).estado).toBe('ok');
  });
  it('la regla dice lo que pasa de verdad', () => {
    expect(regla('Nosotros cantamos muy mucho', p56)).toBe('«muy» no va con «mucho»: se dice «muchísimo».');
    expect(regla('Los perros el pan comen', p34)).toBe('«el pan» va detrás del verbo: dice qué.');
    // «tu» delante de algo que no es un verbo: lo que falta es el nombre, no la tilde
    expect(analizar(tren('Tu en la playa bailas'), p56).error?.tipo).toBe('detSinNombre');
    expect(regla('Nosotros canta', p56)).toMatch(/persona/);
  });
  it('1.º y 2.º de ESO: una cosa delante del verbo es el complemento directo adelantado, nunca el sujeto', () => {
    const v = oracion(S.sn('su nido', 'ms', false), S.v('construir', 'pret', '3p'), S.sn('las cigüeñas', 'fp'));
    const a = analizar(v, E12);
    expect(a.estado).toBe('duda');
    expect(a.funciones[0]).toBe('cd');
    expect(a.funciones[2]).toBe('suj');
    // Con un verbo que pide a alguien («regaló»), la cosa de delante es un error: es su complemento directo
    const w = oracion(S.sn('un libro', 'ms', false), S.v('regalar', 'pret', '3s'), S.sn('mi hermana', 'fs'), S.a('a su amiga', 'fs'));
    expect(analizar(w, E12).error?.tipo).toBe('cdDelante');
  });
  it('3.º y 4.º de ESO: «así que» no se rotula como coordinada ni como subordinada; la oposición vale con «aunque»', () => {
    const estudio = PARES_E34.find(p => p.x.ind === 'estudió toda la semana')!;
    const r: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par: estudio };
    const c = [vProp(estudio, 'x', 'ind'), { uid: uid++, cat: 'nexo' as const, texto: 'así que' }, vProp(estudio, 'y', 'ind')];
    const a = analizar(c, r);
    expect(a.funciones[0]).toBe('proposicion');
    expect(a.funciones[2]).toBe('proposicion');
    expect(cumpleConsigna('adversativa', c, { ...a, relacion: 'concesiva' }, r)).toBe(true);
  });
  it('«cuando» con lo que aún no ha pasado', () => {
    const par = PARES_E34.find(p => p.y.subj === 'llegue a casa')!;
    const r: Reglas = { tramo: 'e34', loc: null, sinSujeto: false, par };
    const mal = [vProp(par, 'x', 'fut'), { uid: uid++, cat: 'nexo' as const, texto: 'cuando' }, vProp(par, 'y', 'subjp')];
    const a = analizar(mal, r);
    expect(a.error?.tipo).toBe('modo');
    expect(explicar(mal, a, r)!.regla).toBe('Con lo que aún no ha pasado, «cuando» va en presente de subjuntivo: «cuando llegue a casa».');
  });
});
