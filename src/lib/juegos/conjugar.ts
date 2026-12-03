/**
 * La conjugación de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4): el tren fabrica los vagones
 * trampa de los verbos («come» frente a «comen», «cocinó» frente a «cocinará») y el globo de la explicación propone
 * siempre la forma buena, así que la conjugación la hace el código y no se escribe a mano verbo por verbo.
 *
 * - **Regular** por terminación (-ar, -er, -ir) en cinco tiempos: presente, pretérito perfecto simple, futuro,
 *   pretérito imperfecto y presente de subjuntivo, con los cambios de ortografía que no son irregularidades (busqué,
 *   llegué, cacé; busque, llegue; cojo, coja).
 * - **Cambios de la raíz** que se repiten (`CAMBIOS`): e > ie (pienso), o > ue (duermo), u > ue (juego), e > i (pido),
 *   con lo que arrastran en el pretérito de los verbos en -ir (durmió, pidieron).
 * - **Irregulares en tabla** (`IRREGULARES`): solo los tiempos que lo son, con sus seis formas escritas a mano; los
 *   demás tiempos del mismo verbo salen de la regla.
 * Las pruebas comparan con formas escritas a mano (`conjugar.test.ts`). Un verbo nuevo del banco que no sea regular
 * entra aquí, en `CAMBIOS` o en `IRREGULARES`.
 */

export type Tiempo = 'pres' | 'pret' | 'fut' | 'impf' | 'subj';
export type Persona = '1s' | '2s' | '3s' | '1p' | '2p' | '3p';
export const PERSONAS: readonly Persona[] = ['1s', '2s', '3s', '1p', '2p', '3p'];
export const TIEMPOS: readonly Tiempo[] = ['pres', 'pret', 'fut', 'impf', 'subj'];

type Seis = readonly [string, string, string, string, string, string];

const TERMINACIONES: Record<'ar' | 'er' | 'ir', Record<Tiempo, Seis>> = {
  ar: {
    pres: ['o', 'as', 'a', 'amos', 'áis', 'an'],
    pret: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
    fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
    impf: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
    subj: ['e', 'es', 'e', 'emos', 'éis', 'en'],
  },
  er: {
    pres: ['o', 'es', 'e', 'emos', 'éis', 'en'],
    pret: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
    fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
    impf: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
    subj: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  },
  ir: {
    pres: ['o', 'es', 'e', 'imos', 'ís', 'en'],
    pret: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
    fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
    impf: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
    subj: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  },
};

/** Los cambios de la raíz: la vocal que cambia en las formas con el acento en la raíz. */
export const CAMBIOS: Readonly<Record<string, 'ie' | 'ue' | 'i'>> = {
  pensar: 'ie', despertar: 'ie', merendar: 'ie', empezar: 'ie', cerrar: 'ie', regar: 'ie', fregar: 'ie', nevar: 'ie',
  querer: 'ie', entender: 'ie', perder: 'ie', encender: 'ie', defender: 'ie', preferir: 'ie', sentir: 'ie', divertir: 'ie',
  mentir: 'ie', hervir: 'ie', atender: 'ie',
  volar: 'ue', contar: 'ue', encontrar: 'ue', mostrar: 'ue', recordar: 'ue', soñar: 'ue', probar: 'ue', costar: 'ue',
  sonar: 'ue', acostar: 'ue', jugar: 'ue', volver: 'ue', mover: 'ue', llover: 'ue', devolver: 'ue', resolver: 'ue',
  dormir: 'ue', morir: 'ue', poder: 'ue',
  pedir: 'i', servir: 'i', repetir: 'i', vestir: 'i', medir: 'i', seguir: 'i', elegir: 'i', competir: 'i', corregir: 'i',
};

/**
 * Los tiempos irregulares, con sus seis formas (1s, 2s, 3s, 1p, 2p, 3p). Los que no están salen de la regla (con su
 * cambio de raíz, si lo tiene).
 */
export const IRREGULARES: Readonly<Record<string, Partial<Record<Tiempo, Seis>>>> = {
  // La tilde de la i que hace hiato (envío) no sale de la regla
  enviar: {
    pres: ['envío', 'envías', 'envía', 'enviamos', 'enviáis', 'envían'],
    subj: ['envíe', 'envíes', 'envíe', 'enviemos', 'enviéis', 'envíen'],
  },
  ser: {
    pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
    pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impf: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
    subj: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
  },
  estar: {
    pres: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
    pret: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'],
    subj: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
  },
  ir: {
    pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
    pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impf: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
    subj: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
  },
  dar: {
    pres: ['doy', 'das', 'da', 'damos', 'dais', 'dan'],
    pret: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
    subj: ['dé', 'des', 'dé', 'demos', 'deis', 'den'],
  },
  ver: {
    pres: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'],
    pret: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
    impf: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'],
    subj: ['vea', 'veas', 'vea', 'veamos', 'veáis', 'vean'],
  },
  hacer: {
    pres: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'],
    pret: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'],
    fut: ['haré', 'harás', 'hará', 'haremos', 'haréis', 'harán'],
    subj: ['haga', 'hagas', 'haga', 'hagamos', 'hagáis', 'hagan'],
  },
  poner: {
    pres: ['pongo', 'pones', 'pone', 'ponemos', 'ponéis', 'ponen'],
    pret: ['puse', 'pusiste', 'puso', 'pusimos', 'pusisteis', 'pusieron'],
    fut: ['pondré', 'pondrás', 'pondrá', 'pondremos', 'pondréis', 'pondrán'],
    subj: ['ponga', 'pongas', 'ponga', 'pongamos', 'pongáis', 'pongan'],
  },
  tener: {
    pres: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'],
    pret: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'],
    fut: ['tendré', 'tendrás', 'tendrá', 'tendremos', 'tendréis', 'tendrán'],
    subj: ['tenga', 'tengas', 'tenga', 'tengamos', 'tengáis', 'tengan'],
  },
  venir: {
    pres: ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen'],
    pret: ['vine', 'viniste', 'vino', 'vinimos', 'vinisteis', 'vinieron'],
    fut: ['vendré', 'vendrás', 'vendrá', 'vendremos', 'vendréis', 'vendrán'],
    subj: ['venga', 'vengas', 'venga', 'vengamos', 'vengáis', 'vengan'],
  },
  decir: {
    pres: ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen'],
    pret: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron'],
    fut: ['diré', 'dirás', 'dirá', 'diremos', 'diréis', 'dirán'],
    subj: ['diga', 'digas', 'diga', 'digamos', 'digáis', 'digan'],
  },
  traer: {
    pres: ['traigo', 'traes', 'trae', 'traemos', 'traéis', 'traen'],
    pret: ['traje', 'trajiste', 'trajo', 'trajimos', 'trajisteis', 'trajeron'],
    subj: ['traiga', 'traigas', 'traiga', 'traigamos', 'traigáis', 'traigan'],
  },
  salir: {
    pres: ['salgo', 'sales', 'sale', 'salimos', 'salís', 'salen'],
    fut: ['saldré', 'saldrás', 'saldrá', 'saldremos', 'saldréis', 'saldrán'],
    subj: ['salga', 'salgas', 'salga', 'salgamos', 'salgáis', 'salgan'],
  },
  saber: {
    pres: ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben'],
    pret: ['supe', 'supiste', 'supo', 'supimos', 'supisteis', 'supieron'],
    fut: ['sabré', 'sabrás', 'sabrá', 'sabremos', 'sabréis', 'sabrán'],
    subj: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'],
  },
  poder: {
    pret: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudisteis', 'pudieron'],
    fut: ['podré', 'podrás', 'podrá', 'podremos', 'podréis', 'podrán'],
  },
  querer: {
    pret: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisisteis', 'quisieron'],
    fut: ['querré', 'querrás', 'querrá', 'querremos', 'querréis', 'querrán'],
  },
  leer: {
    pret: ['leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron'],
  },
  oír: {
    pres: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'],
    pret: ['oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron'],
    fut: ['oiré', 'oirás', 'oirá', 'oiremos', 'oiréis', 'oirán'],
    impf: ['oía', 'oías', 'oía', 'oíamos', 'oíais', 'oían'],
    subj: ['oiga', 'oigas', 'oiga', 'oigamos', 'oigáis', 'oigan'],
  },
  reír: {
    pres: ['río', 'ríes', 'ríe', 'reímos', 'reís', 'ríen'],
    pret: ['reí', 'reíste', 'rio', 'reímos', 'reísteis', 'rieron'],
    fut: ['reiré', 'reirás', 'reirá', 'reiremos', 'reiréis', 'reirán'],
    impf: ['reía', 'reías', 'reía', 'reíamos', 'reíais', 'reían'],
    subj: ['ría', 'rías', 'ría', 'riamos', 'riais', 'rían'],
  },
  caer: {
    pres: ['caigo', 'caes', 'cae', 'caemos', 'caéis', 'caen'],
    pret: ['caí', 'caíste', 'cayó', 'caímos', 'caísteis', 'cayeron'],
    subj: ['caiga', 'caigas', 'caiga', 'caigamos', 'caigáis', 'caigan'],
  },
  construir: {
    pres: ['construyo', 'construyes', 'construye', 'construimos', 'construís', 'construyen'],
    pret: ['construí', 'construiste', 'construyó', 'construimos', 'construisteis', 'construyeron'],
    subj: ['construya', 'construyas', 'construya', 'construyamos', 'construyáis', 'construyan'],
  },
  conocer: {
    pres: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocéis', 'conocen'],
    subj: ['conozca', 'conozcas', 'conozca', 'conozcamos', 'conozcáis', 'conozcan'],
  },
  parecer: {
    pres: ['parezco', 'pareces', 'parece', 'parecemos', 'parecéis', 'parecen'],
    subj: ['parezca', 'parezcas', 'parezca', 'parezcamos', 'parezcáis', 'parezcan'],
  },
  crecer: {
    pres: ['crezco', 'creces', 'crece', 'crecemos', 'crecéis', 'crecen'],
    subj: ['crezca', 'crezcas', 'crezca', 'crezcamos', 'crezcáis', 'crezcan'],
  },
  conducir: {
    pres: ['conduzco', 'conduces', 'conduce', 'conducimos', 'conducís', 'conducen'],
    pret: ['conduje', 'condujiste', 'condujo', 'condujimos', 'condujisteis', 'condujeron'],
    subj: ['conduzca', 'conduzcas', 'conduzca', 'conduzcamos', 'conduzcáis', 'conduzcan'],
  },
  andar: {
    pret: ['anduve', 'anduviste', 'anduvo', 'anduvimos', 'anduvisteis', 'anduvieron'],
  },
  // Los de cambio de raíz con algo más
  jugar: {
    pres: ['juego', 'juegas', 'juega', 'jugamos', 'jugáis', 'juegan'],
    subj: ['juegue', 'juegues', 'juegue', 'juguemos', 'juguéis', 'jueguen'],
  },
  oler: {
    pres: ['huelo', 'hueles', 'huele', 'olemos', 'oléis', 'huelen'],
    subj: ['huela', 'huelas', 'huela', 'olamos', 'oláis', 'huelan'],
  },
  seguir: {
    pres: ['sigo', 'sigues', 'sigue', 'seguimos', 'seguís', 'siguen'],
    subj: ['siga', 'sigas', 'siga', 'sigamos', 'sigáis', 'sigan'],
  },
  elegir: {
    pres: ['elijo', 'eliges', 'elige', 'elegimos', 'elegís', 'eligen'],
    subj: ['elija', 'elijas', 'elija', 'elijamos', 'elijáis', 'elijan'],
  },
  corregir: {
    pres: ['corrijo', 'corriges', 'corrige', 'corregimos', 'corregís', 'corrigen'],
    subj: ['corrija', 'corrijas', 'corrija', 'corrijamos', 'corrijáis', 'corrijan'],
  },
};

const INDICE: Readonly<Record<Persona, number>> = { '1s': 0, '2s': 1, '3s': 2, '1p': 3, '2p': 4, '3p': 5 };

/** La terminación del infinitivo (oír y reír, con tilde, son de la tercera). */
export function grupoDe(lema: string): 'ar' | 'er' | 'ir' {
  const t = lema.slice(-2).normalize('NFD').replace(/\p{M}/gu, '');
  if (t === 'ar' || t === 'er' || t === 'ir') return t;
  throw new Error(`«${lema}» no es un infinitivo`);
}

/** Si la terminación lleva el acento (las formas sin cambio de raíz: pensamos, dormimos). */
const acentoEnLaRaiz = (t: Tiempo, i: number): boolean => (t === 'pres' || t === 'subj') && (i <= 2 || i === 5);

/** Cambia la última vocal de la raíz (e > ie, o > ue, u > ue, e > i, o > u). */
function cambiarRaiz(raiz: string, de: 'e' | 'o' | 'u', a: string): string {
  const k = raiz.lastIndexOf(de);
  return k < 0 ? raiz : raiz.slice(0, k) + a + raiz.slice(k + 1);
}

/** La raíz con su cambio (si lo tiene) en esa forma. */
function raizEn(lema: string, t: Tiempo, i: number): string {
  const grupo = grupoDe(lema);
  const raiz = lema.slice(0, -2);
  const c = CAMBIOS[lema];
  if (!c) return raiz;
  const vocal = lema === 'jugar' ? 'u' : c === 'ue' ? 'o' : 'e';
  if (acentoEnLaRaiz(t, i)) return cambiarRaiz(raiz, vocal, c);
  // Los de -ir: e > i y o > u en el subjuntivo con el acento fuera de la raíz (durmamos, pidamos) y en las terceras
  // personas del pretérito (durmió, pidieron)
  if (grupo === 'ir' && ((t === 'subj' && (i === 3 || i === 4)) || (t === 'pret' && (i === 2 || i === 5)))) {
    return cambiarRaiz(raiz, vocal, vocal === 'o' ? 'u' : 'i');
  }
  if (grupo === 'ir' && c === 'i' && t === 'subj') return cambiarRaiz(raiz, 'e', 'i');
  return raiz;
}

/**
 * Los cambios de ortografía para que la consonante suene igual: en las -ar, delante de e (busqué, llegué, cacé;
 * busque, averigüe no hace falta); en las -er e -ir, delante de a u o (cojo, coja; venzo; distingo).
 */
function ortografia(raiz: string, terminacion: string, grupo: 'ar' | 'er' | 'ir'): string {
  if (grupo === 'ar') {
    if (!/^[eé]/.test(terminacion)) return raiz + terminacion;
    if (raiz.endsWith('c')) return `${raiz.slice(0, -1)}qu${terminacion}`;
    if (raiz.endsWith('g')) return `${raiz}u${terminacion}`;
    if (raiz.endsWith('z')) return `${raiz.slice(0, -1)}c${terminacion}`;
    return raiz + terminacion;
  }
  if (!/^[aáoó]/.test(terminacion)) return raiz + terminacion;
  if (raiz.endsWith('gu')) return `${raiz.slice(0, -2)}g${terminacion}`;
  if (raiz.endsWith('g')) return `${raiz.slice(0, -1)}j${terminacion}`;
  if (/[^aeiou]c$/.test(raiz)) return `${raiz.slice(0, -1)}z${terminacion}`;
  return raiz + terminacion;
}

/** Una forma del verbo: `conjugar('cocinar', 'fut', '3s')` da «cocinará». */
export function conjugar(lema: string, tiempo: Tiempo, persona: Persona): string {
  const i = INDICE[persona];
  const tabla = IRREGULARES[lema]?.[tiempo];
  if (tabla) return tabla[i];
  if (tiempo === 'fut') return lema + TERMINACIONES.ar.fut[i];
  const grupo = grupoDe(lema);
  const term = TERMINACIONES[grupo][tiempo][i];
  // Las -er e -ir que acaban en vocal + -er (leer, creer) o -uir: «ió» y «ieron» pasan a «yó» y «yeron»
  const raiz = raizEn(lema, tiempo, i);
  if (tiempo === 'pret' && (i === 2 || i === 5) && /[aeo]$/.test(raiz) && grupo !== 'ar') {
    return raiz + (i === 2 ? 'yó' : 'yeron');
  }
  return ortografia(raiz, term, grupo);
}

/** Las seis formas de un tiempo. */
export const tiempoEntero = (lema: string, tiempo: Tiempo): string[] => PERSONAS.map(p => conjugar(lema, tiempo, p));

/** La persona de un sujeto: la persona (1, 2, 3) y el número (singular o plural). */
export const personaDe = (pers: 1 | 2 | 3, plural: boolean): Persona => `${pers}${plural ? 'p' : 's'}` as Persona;
