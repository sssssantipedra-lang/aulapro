/**
 * «Saltasílabas» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 3), el primer juego de Lengua castellana: la partida como
 * reductor puro con semilla. El personaje de cada equipo cruza un río de piedra en piedra, **una piedra por sílaba**, y
 * el equipo tiene que marcar la piedra de la **sílaba que suena fuerte antes de que llegue a ella**: si el salto grande
 * cae en la tónica, vuela hasta la orilla; si no, al agua. Después, la tilde (con tilde o sin ella y, en 5.º y 6.º, en
 * qué vocal). Lo que se aprende es la mecánica: encontrar la tónica es decidir dónde se salta, y el tipo (aguda, llana,
 * esdrújula) sale del salto y decide la tilde.
 *
 * - **1.º y 2.º, «Contar sílabas»**: sale un dibujo con su palabra; se pulsa «¡Salta!» una vez por sílaba (el
 *   personaje salta a una piedra nueva) y «¡Orilla!» al acabar. Con las piedras justas, a la orilla; si no, al agua, y
 *   las piedras buenas se encienden una a una con su sílaba para volver a palmear.
 * - **Desde 3.º, «Palabras»**: 1,5 s de vista previa con el Turbo (la palabra vale doble y el personaje corre más), y
 *   la carrera, a ritmo fijo (`PASO`). La piedra `j` queda fijada cuando el personaje pisa la `j - 1` (la primera, cuando
 *   salta desde la orilla): la marca se puede cambiar mientras no esté fijada. El personaje cae donde llega primero: en
 *   una marca que no es la tónica (el salto grande se queda corto) o en la tónica sin marcar (el salto no sale).
 * - Cada equipo va a su paso; gana quien llega antes a las orillas pedidas. La palabra que daría la última es siempre
 *   **gigante** (la misma regla para los dos). Al acabar el tiempo, gana quien tenga más; si empatan, hasta tres
 *   gigantes a muerte súbita, las dos a la vez.
 * - **Que nadie copie**: la palabra n.º k de cada equipo tiene el mismo molde y nunca es la misma (`bancos.ts`).
 * El tiempo llega en las acciones (`{ tipo: 'tick', ahora }`, de `useBucle`): nada de `Date.now()` aquí dentro.
 */
import { azarConSemilla } from './azar';
import { MEZCLA, type DefinicionAjustes } from './ajustes';
import { nuevoReparto, siguienteItem, type ItemBanco, type Reparto } from './bancos';
import { otroEquipo, type IndiceEquipo } from './equipos';
import { dibujoPorId } from './dibujos';
import { analizar, diptongosDe, quitarTildes, reglaDe, tieneTrabada, vocalesParaElegir, type TipoAcento } from './silabas';
import { esEso, type Tramo } from './tramos';
import { DIBUJOS_P12, GIGANTES_P34, GIGANTES_P56, GRUPOS_P34, GRUPOS_P56, type GrupoPalabras } from './bancos/castellano/palabras';
import { COMPUESTOS_E34, FRASES_E12, FRASES_E34, MENTE_E34 } from './bancos/castellano/frases';
import { analizarFrase, normal, reglaCompuesto, reglaDePalabra, reglaMente, type FraseAnalizada, type ReglaFrase } from './tildeFrase';

export type { IndiceEquipo } from './equipos';

export const ID_SALTASILABAS = 'saltasilabas';

/* ── Los tiempos (se cambian aquí: docs/JUEGOS_DISENO.md, apartado 3, «Riesgos») ── */

/** Tiempo por piedra y con Turbo, por tramo (ms). */
export const PASO: Readonly<Record<Tramo, { paso: number; turbo: number }>> = {
  p12: { paso: 900, turbo: 600 },
  p34: { paso: 900, turbo: 600 },
  p56: { paso: 800, turbo: 530 },
  e12: { paso: 700, turbo: 470 },
  e34: { paso: 650, turbo: 430 },
};
/**
 * La velocidad de los ajustes (en todos los tramos desde el 2-12-2026): multiplica el tiempo por piedra, la vista
 * previa, el salto grande y, en «Contar sílabas», el saltito de cada «¡Salta!» y el ritmo al que se encienden las
 * piedras buenas tras un fallo. «Muy lenta», del 2-12-2026; «Rápida», de ×0,85 a ×0,75 en la revisión del mismo día
 * (apenas se notaba), con la simulación de azar contra pensar en verde.
 */
export const RITMOS = { muylenta: 1.8, lenta: 1.35, normal: 1, rapida: 0.75 } as const;
export type Ritmo = keyof typeof RITMOS;
export const esRitmo = (x: unknown): x is Ritmo => typeof x === 'string' && Object.hasOwn(RITMOS, x);

/** La vista previa de una palabra, con el Turbo. */
export const PREVIA = 1500;
/**
 * «Frases» (ESO): el tiempo por palabra y con Turbo, y la vista previa de cada tramo (apartado 3: 650 y 430 ms; 3 y
 * 2,5 s). La explicación tras un fallo dura más que la de una palabra: hay una frase entera que leer.
 */
export const PASO_FRASE = { paso: 650, turbo: 430 } as const;
export const PREVIA_FRASE: Readonly<Partial<Record<Tramo, number>>> = { e12: 3000, e34: 2500 };
export const EXPLICA_FRASE = 3500;
/** Las frases gigantes: 8 palabras o más y dos tildes o más. */
export const esFraseGigante = (f: FraseAnalizada): boolean => f.palabras.length >= 8 && f.tildes >= 2;
/** Lo que dura un saltito de piedra en piedra (como mucho: con pasos cortos, menos). */
export const SALTITO = 250;
/** El salto grande hasta la orilla. */
export const VUELO = 600;
/**
 * El tiempo para decidir la tilde, y lo mínimo para elegir la vocal: los de partida. El docente elige otro en «Tiempo
 * para la tilde» (2-12-2026, `SEGUNDOS_TILDE`, 0 es «Sin prisa»); la vocal tiene siempre la mitad como mínimo.
 */
export const PIENSA_TILDE = 5000;
export const MIN_VOCAL = 2500;
/** Las opciones de «Tiempo para la tilde», en segundos; 0, sin prisa (sin reloj). */
export const SEGUNDOS_TILDE = [3, 5, 8, 0] as const;
/**
 * En la muerte súbita, «Sin prisa» también tiene plazo (revisión del 2-12-2026): la ronda acaba cuando los dos equipos
 * han terminado su gigante, y un equipo que no contestara la tilde dejaba la partida parada para siempre.
 */
export const PIENSA_DESEMPATE = 8000;
/** La palabra bien escrita en dorado tras un acierto. */
export const BIEN = 1800;
/** Caer al agua y salir sacudiéndose. */
export const CAIDA = 1100;
/** La explicación tras un fallo (la piedra buena, la palabra en dorado y la regla). */
export const EXPLICA = 2500;
/**
 * «Tiempo para leer el error» (2-12-2026): multiplica la explicación tras un fallo. Como esa explicación es también lo
 * que cuesta fallar (el equipo espera), nunca baja de `ESPERA_FALLO`: si no, tocar al azar compensaría. «Largo», 6 s
 * desde la revisión del mismo día (con 4 s no daba para leer en voz alta una regla de 5.º y 6.º); para comentarla con
 * calma está la pausa.
 */
export const LECTURAS = { corto: 0.6, normal: 1, largo: 2.4 } as const;
export type Lectura = keyof typeof LECTURAS;
export const esLectura = (x: unknown): x is Lectura => typeof x === 'string' && Object.hasOwn(LECTURAS, x);
/** Lo mínimo que espera un equipo tras un fallo, después de caer al agua (si cae), con cualquier ajuste. */
export const ESPERA_FALLO = 1500;
/** En «Contar sílabas», cada piedra buena se enciende con su sílaba a este ritmo. */
export const POR_SILABA = 500;
/** Como mucho, seis piedras. */
export const MAX_PIEDRAS = 6;
/** Desde que alguien gana hasta el final. */
export const CIERRE = 1600;
/** Cuántas gigantes a muerte súbita como mucho. */
export const MAX_DESEMPATE = 3;
/** Las palabras de cada equipo que no vuelven a salir en el dispositivo. */
export const RECIENTES = 40;

/* ── Los ítems del banco ── */

export type ModoSalta = 'contar' | 'palabras';

export interface ItemSalta extends ItemBanco {
  /** Bien escrita. */
  palabra: string;
  silabas: readonly string[];
  tipo: TipoAcento;
  tilde: boolean;
  tonica: number;
  /** De las que suelen fallarse: tras un acierto, una tarjeta pequeña lo dice. */
  trampa: boolean;
  /** Un plural que gana o pierde la tilde: su singular. */
  singular?: string;
  gigante: boolean;
  /** «Contar sílabas»: el dibujo, y si es sencilla (sin trabadas ni diptongos, para 1.º). */
  dibujo?: string;
  sencilla: boolean;
  /** «Frases» (ESO): la frase; `silabas` son entonces sus palabras como se escriben. */
  frase?: FraseAnalizada;
  /** Un adverbio en -mente: su adjetivo (las piedras son sus sílabas y «-mente» va en la orilla). */
  base?: string;
  /** Una palabra compuesta cuya tilde cambia al unirse: la palabra de la que sale («balón» en «baloncesto»). */
  origen?: string;
}

/** Si el ítem es una frase. */
export const esFrase = (item: ItemSalta | null | undefined): boolean => !!item?.frase;

/** El análisis de la palabra que decide el salto y la tilde: la del adjetivo, en un adverbio en -mente. */
export const analisisDe = (item: ItemSalta) => analizar(item.base ?? item.palabra);

/** La regla de una palabra del banco (con su plural, su compuesto o su -mente). Para las frases, `reglaFrase`. */
export function reglaDeItem(item: ItemSalta): ReglaFrase {
  if (item.base) return reglaMente(item.palabra);
  if (item.origen) return reglaCompuesto(item.palabra, item.origen);
  return reglaDe(analizar(item.palabra), item.singular);
}

/** Las palabras de una frase que el equipo ha marcado mal (con la plumita y sin tilde, o sin ella y con tilde). */
export function erroresDeFrase(item: ItemSalta, plumas: readonly number[]): number[] {
  if (!item.frase) return [];
  return item.frase.palabras.flatMap((w, k) => (w.tilde !== plumas.includes(k) ? [k] : []));
}

/** Las reglas que son lo que se enseña en las frases: diacríticas, interrogativos y exclamativos, «por qué» y «ti». */
const REGLA_DE_FRASE = /^(dia-|pregunta$|exclamacion$|indirecta$|relativo$|por-que|porque|nunca-)/;

/**
 * Los errores de una frase, ordenados por lo que más enseña (revisión del 3-12-2026): primero las tildes que
 * faltaban (antes las diacríticas e interrogativas que las demás) y después las plumitas de más (también antes las
 * diacríticas). Así, una plumita de más en «Hoy» no tapa la tilde olvidada de «sé». Dentro de cada grupo, en el
 * orden de la frase. El primero es el que se explica.
 */
export function erroresOrdenados(item: ItemSalta, plumas: readonly number[]): number[] {
  const f = item.frase;
  if (!f) return [];
  const peso = (k: number) => (f.palabras[k].tilde ? 0 : 2) + (REGLA_DE_FRASE.test(reglaDePalabra(f, k).id) ? 0 : 1);
  return erroresDeFrase(item, plumas).map(k => [k, peso(k)] as const).sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([k]) => k);
}

/** Las compuestas del banco con la palabra de la que salen: «baloncesto» → «balón». */
const ORIGEN_COMPUESTO: ReadonlyMap<string, string> = new Map(
  COMPUESTOS_E34.split(/\s+/).filter(r => r.includes('+')).map(r => {
    const [conGuiones, origen] = r.split('+');
    return [conGuiones.replace(/-/g, ''), origen] as const;
  }),
);

/**
 * La regla que explica una frase: la de la palabra `k` (la primera mal, si se pasa), o la de su trampa o su primera
 * tilde. Una compuesta del banco («baloncesto», «veintidós») se explica con su palabra de origen, como en la «Mezcla».
 */
export function reglaFrase(item: ItemSalta, k?: number): ReglaFrase | null {
  const f = item.frase;
  if (!f) return null;
  const j = k ?? (f.trampa >= 0 ? f.trampa : f.palabras.findIndex(w => w.tilde));
  if (j < 0) return { id: 'ninguna', texto: 'Ninguna palabra de la frase lleva tilde.' };
  const w = normal(f.palabras[j].limpia);
  const origen = ORIGEN_COMPUESTO.get(w);
  return origen ? reglaCompuesto(w, origen) : reglaDePalabra(f, j);
}

/** El molde: dos palabras con el mismo se pueden dar a la vez a los dos equipos. */
function firmaDe(tramo: Tramo, a: ReturnType<typeof analizar>, trampa: boolean): string {
  const n = Math.min(4, a.silabas.length);
  const voc = tramo === 'p34' ? '' : a.hiato ? 'h' : a.diptongoTonica ? 'd' : '-';
  return `${a.tipo}|${a.tilde ? 1 : 0}|${n}|${voc}|${trampa ? 'T' : ''}`;
}

function deGrupos(tramo: Tramo, grupos: readonly GrupoPalabras[], gigante: boolean): ItemSalta[] {
  const out: ItemSalta[] = [];
  for (const g of grupos) {
    for (const raw of g.palabras.split(/\s+/).filter(Boolean)) {
      const [conGuiones, singular] = raw.split('|');
      const trampa = conGuiones.endsWith('!') || !!singular;
      const silabas = conGuiones.replace(/!$/, '').split('-');
      const palabra = silabas.join('');
      const a = analizar(palabra);
      out.push({
        id: `ss-${palabra}`, tramos: [tramo], foco: 'palabras', firma: firmaDe(tramo, a, trampa),
        palabra, silabas, tipo: g.tipo, tilde: g.tilde, tonica: a.tonica, trampa, gigante,
        ...(singular ? { singular } : {}), sencilla: false,
      });
    }
  }
  return out;
}

function deDibujos(): ItemSalta[] {
  const out: ItemSalta[] = [];
  for (const id of DIBUJOS_P12) {
    const d = dibujoPorId(id);
    if (!d) continue;
    const silabas = d.es.silabas;
    const a = analizar(d.es.palabra);
    const sencilla = !tieneTrabada(silabas) && diptongosDe(silabas).length === 0;
    out.push({
      id: `ss-d-${id}`, tramos: ['p12'], foco: 'contar', firma: String(silabas.length),
      palabra: d.es.palabra, silabas, tipo: a.tipo, tilde: a.tilde, tonica: a.tonica, trampa: false,
      gigante: silabas.length === 4, dibujo: id, sencilla,
    });
  }
  return out;
}

/**
 * Que cada molde tenga pareja: una palabra sola en su molde toma el de un grupo parecido (mismo tipo, tilde y trampa, y
 * el número de sílabas más cercano). Si no, se daría a un equipo una forma que el otro no puede recibir.
 */
function emparejar(items: ItemSalta[]): ItemSalta[] {
  const grupos = new Map<string, number>();
  for (const x of items) grupos.set(x.firma, (grupos.get(x.firma) ?? 0) + 1);
  const partes = (f: string) => f.split('|');
  return items.map(x => {
    if ((grupos.get(x.firma) ?? 0) > 1) return x;
    const [tipo, tilde, n, voc, trampa] = partes(x.firma);
    let mejor: string | null = null, nota = -Infinity;
    for (const [f, k] of grupos) {
      if (k < 2) continue;
      const [t2, ti2, n2, v2, tr2] = partes(f);
      const puntos = (t2 === tipo ? 100 : 0) + (ti2 === tilde ? 50 : 0) + (tr2 === trampa ? 20 : 0) + (v2 === voc ? 5 : 0) - Math.abs(Number(n2) - Number(n)) * 8;
      if (puntos > nota || (puntos === nota && mejor !== null && f < mejor)) { nota = puntos; mejor = f; }
    }
    return mejor ? { ...x, firma: mejor } : x;
  });
}

/** El molde de una frase: palabras (de dos en dos, «±1»), tildes y la familia de su regla. */
const firmaFrase = (f: FraseAnalizada): string => `F|${Math.ceil(f.palabras.length / 2)}|${f.tildes}|${f.familia}`;

/** Un id corto y estable para una frase: sus letras sin tildes ni signos. */
const idFrase = (f: FraseAnalizada): string => `ss-f-${quitarTildes(f.texto).toLowerCase().replace(/[^a-zñü]+/g, '-').replace(/^-|-$/g, '')}`;

function deFrases(tramo: Tramo, frases: readonly string[]): ItemSalta[] {
  return frases.map(cruda => {
    const f = analizarFrase(cruda);
    return {
      id: idFrase(f), tramos: [tramo], foco: 'frases', firma: firmaFrase(f), palabra: f.texto,
      silabas: f.palabras.map(w => w.texto), tipo: 'llana', tilde: f.tildes > 0, tonica: -1, trampa: f.trampa >= 0,
      gigante: esFraseGigante(f), sencilla: false, frase: f,
    };
  });
}

/** Las compuestas y los adverbios en -mente de la «Mezcla» de 3.º y 4.º de ESO. */
function deCompuestos(): ItemSalta[] {
  const out: ItemSalta[] = [];
  for (const raw of COMPUESTOS_E34.split(/\s+/).filter(Boolean)) {
    const [conGuiones, origen] = raw.split('+');
    const silabas = conGuiones.split('-');
    const palabra = silabas.join('');
    const a = analizar(palabra);
    const trampa = !!origen;
    out.push({
      id: `ss-c-${palabra}`, tramos: ['e34'], foco: 'compuestos', firma: `C|${firmaDe('e34', a, trampa)}`,
      palabra, silabas, tipo: a.tipo, tilde: a.tilde, tonica: a.tonica, trampa, gigante: false, sencilla: false,
      ...(origen ? { origen } : {}),
    });
  }
  for (const raw of MENTE_E34.split(/\s+/).filter(Boolean)) {
    const silabas = raw.split('-');
    const base = silabas.join('');
    const a = analizar(base);
    out.push({
      id: `ss-m-${base}mente`, tramos: ['e34'], foco: 'compuestos', firma: `M|${a.tilde ? 1 : 0}|${a.tipo}`,
      palabra: `${base}mente`, silabas, tipo: a.tipo, tilde: a.tilde, tonica: a.tonica, trampa: false, gigante: false,
      sencilla: false, base,
    });
  }
  return out;
}

interface BancoSalta {
  p12: ItemSalta[]; p34: ItemSalta[]; g34: ItemSalta[]; p56: ItemSalta[]; g56: ItemSalta[];
  /** ESO: las frases (sin las gigantes), las gigantes, y las compuestas y -mente de 3.º y 4.º. */
  e12: ItemSalta[]; ge12: ItemSalta[]; e34: ItemSalta[]; ge34: ItemSalta[]; c34: ItemSalta[];
}
let cache: BancoSalta | null = null;
/** Todo el banco, construido una vez. */
export function bancoSaltasilabas(): BancoSalta {
  if (!cache) {
    const e12 = deFrases('e12', FRASES_E12), e34 = deFrases('e34', FRASES_E34);
    cache = {
      p12: emparejar(deDibujos()),
      p34: emparejar(deGrupos('p34', GRUPOS_P34, false)), g34: emparejar(deGrupos('p34', GIGANTES_P34, true)),
      p56: emparejar(deGrupos('p56', GRUPOS_P56, false)), g56: emparejar(deGrupos('p56', GIGANTES_P56, true)),
      e12: emparejar(e12.filter(x => !x.gigante)), ge12: emparejar(e12.filter(x => x.gigante)),
      e34: emparejar(e34.filter(x => !x.gigante)), ge34: emparejar(e34.filter(x => x.gigante)),
      c34: emparejar(deCompuestos()),
    };
  }
  return cache;
}

export const itemPorId = (id: string): ItemSalta | undefined => Object.values(bancoSaltasilabas()).flat().find(x => x.id === id);

/**
 * Las palabras de una partida: las normales y las gigantes. En «Contar sílabas» las de cuatro sílabas salen también
 * entre las normales; con `sencillas`, solo las sencillas. En 5.º y 6.º, «Mezcla con 3.º y 4.º» junta los dos bancos.
 */
export function palabrasDePartida(tramo: Tramo, foco: string, sencillas = false): { items: ItemSalta[]; gigantes: ItemSalta[] } {
  const b = bancoSaltasilabas();
  if (tramo === 'p12') {
    const todas = sencillas ? b.p12.filter(x => x.sencilla) : b.p12;
    return { items: todas, gigantes: todas.filter(x => x.gigante) };
  }
  if (tramo === 'p34') return { items: b.p34, gigantes: b.g34 };
  if (tramo === 'p56') return { items: foco === 'mezcla34' || foco === MEZCLA ? [...b.p56, ...b.p34] : b.p56, gigantes: b.g56 };
  // ESO. 1.º y 2.º: «Palabras» son las de 5.º y 6.º con las de 3.º y 4.º, al paso de ESO; «Frases»; y la «Mezcla», las dos
  if (tramo === 'e12') {
    const palabras = [...b.p56, ...b.p34];
    if (foco === 'palabras') return { items: palabras, gigantes: b.g56 };
    if (foco === 'frases') return { items: b.e12, gigantes: b.ge12 };
    return { items: [...b.e12, ...palabras], gigantes: [...b.ge12, ...b.g56] };
  }
  if (tramo === 'e34') {
    if (foco === 'frases') return { items: b.e34, gigantes: b.ge34 };
    return { items: [...b.e34, ...b.c34], gigantes: b.ge34 };
  }
  return { items: [], gigantes: [] };
}

export const modoDeTramo = (t: Tramo): ModoSalta => (t === 'p12' ? 'contar' : 'palabras');

/* ── Los ajustes (con la pieza común, `ajustes.ts`) ── */

export const DEF_SALTASILABAS: DefinicionAjustes = {
  juego: ID_SALTASILABAS,
  tramos: ['p12', 'p34', 'p56', 'e12', 'e34'],
  mezcla: false,
  focos: {
    p12: [{ id: 'contar', nombre: 'Contar sílabas', ejemplo: 'MA·RI·PO·SA' }],
    p34: [{ id: 'palabras', nombre: 'Palabras: la sílaba fuerte y la tilde', ejemplo: 'ca-MIÓN' }],
    p56: [
      { id: 'palabras', nombre: 'Palabras: diptongos, hiatos y sobresdrújulas', ejemplo: 'ma-ÍZ' },
      { id: 'mezcla34', nombre: 'Mezcla con 3.º y 4.º', ejemplo: '🔀' },
    ],
    // ESO (2-12-2026): «Mezcla» de partida, como pide el apartado 3
    e12: [
      { id: MEZCLA, nombre: 'Mezcla: palabras y frases', ejemplo: '🔀' },
      { id: 'palabras', nombre: 'Palabras: hiatos, diptongos y sobresdrújulas', ejemplo: 'ma-ÍZ' },
      { id: 'frases', nombre: 'Frases: tú y tu, él y el, qué y que…', ejemplo: '¿Tú sabes qué…?' },
    ],
    e34: [
      { id: MEZCLA, nombre: 'Mezcla: frases, compuestas y -mente', ejemplo: '🔀' },
      { id: 'frases', nombre: 'Frases: qué, cómo, aún, por qué…', ejemplo: 'No sé qué…' },
    ],
  },
  duracion: {
    titulo: 'Orillas para ganar',
    opciones: [6, 10, 14].map(n => ({ id: n, nombre: String(n) })),
    deTramo: () => 10,
  },
  propias: [
    {
      clave: 'tiempo', titulo: 'Tiempo máximo',
      opciones: [{ id: 3, nombre: '3 min' }, { id: 5, nombre: '5 min' }, { id: 8, nombre: '8 min' }, { id: 0, nombre: 'Sin límite' }],
      deTramo: () => 5,
    },
    {
      clave: 'palabras', titulo: 'Las palabras',
      opciones: [
        { id: 'sencillas', nombre: 'Sencillas (1.º)', ejemplo: 'GA·TO' },
        { id: 'todas', nombre: 'Con trabadas y diptongos (2.º)', ejemplo: 'PLÁ·TA·NO' },
      ],
      deTramo: () => 'sencillas',
      soloEn: ['p12'],
    },
    {
      clave: 'letra', titulo: 'Letra',
      opciones: [{ id: 'mayusculas', nombre: 'MAYÚSCULAS' }, { id: 'minusculas', nombre: 'minúsculas' }],
      deTramo: () => 'mayusculas',
      soloEn: ['p12'],
    },
    {
      clave: 'turbo', titulo: 'Turbo',
      opciones: [{ id: true, nombre: 'Sí@@juego', ejemplo: '⚡' }, { id: false, nombre: 'No@@juego' }],
      deTramo: () => true,
      soloEn: ['p34', 'p56', 'e12', 'e34'],
    },
    {
      // En todos los tramos (2-12-2026); en «Contar sílabas», los saltos y el ritmo al que se encienden las piedras. No
      // depende del tramo: se conserva al cambiar de nivel (revisión del mismo día), como los otros dos tiempos
      clave: 'ritmo', titulo: 'Velocidad', grupo: 'tiempos',
      ayuda: t => (t === 'p12'
        ? 'Aquí no hay prisa: solo cambia lo rápido que salta el personaje.'
        : esEso(t)
          ? 'Lo rápido que corre el personaje de piedra en piedra: con más lenta, hay más tiempo para marcar la sílaba fuerte o poner la plumita.'
          : 'Lo rápido que corre el personaje de piedra en piedra: con más lenta, hay más tiempo para marcar la sílaba fuerte.'),
      opciones: [
        { id: 'muylenta', nombre: 'Muy lenta', ejemplo: '🐌' }, { id: 'lenta', nombre: 'Lenta', ejemplo: '🐢' },
        { id: 'normal', nombre: 'Normal@@salta', ejemplo: '🚶' }, { id: 'rapida', nombre: 'Rápida', ejemplo: '🐇' },
      ],
      dePartida: 'normal',
    },
    {
      // Donde hay tilde que decidir (todos menos «Contar sílabas»): no depende del tramo, así que se conserva al cambiarlo
      clave: 'piensa', titulo: 'Tiempo para decidir la tilde', grupo: 'tiempos',
      // En ESO, solo con palabras sueltas: en una frase la tilde se decide con la plumita, durante la carrera
      ayuda: t => (t === 'p34'
        ? 'Cuánto tiempo hay, ya en la orilla, para decidir si la palabra lleva tilde.'
        : esEso(t)
          ? 'Con palabras sueltas, cuánto tiempo hay, ya en la orilla, para decidir si llevan tilde y en qué vocal. En las frases no cuenta: la plumita se pone durante la carrera.'
          : 'Cuánto tiempo hay, ya en la orilla, para decidir si la palabra lleva tilde y en qué vocal.'),
      opciones: SEGUNDOS_TILDE.map(s => ({ id: s, nombre: s ? `${s} s` : 'Sin prisa' })),
      dePartida: PIENSA_TILDE / 1000,
      soloEn: ['p34', 'p56', 'e12', 'e34'],
    },
    {
      clave: 'lectura', titulo: 'Tiempo para leer el error', grupo: 'tiempos',
      ayuda: () => 'Cuánto se queda a la vista la explicación de un fallo. Para comentarla con calma, la pausa (Espacio).',
      opciones: [{ id: 'corto', nombre: 'Corto@@salta' }, { id: 'normal', nombre: 'Normal@@salta' }, { id: 'largo', nombre: 'Largo@@salta' }],
      dePartida: 'normal',
    },
    {
      // Con tarjetas grandes y su dibujo (2-12-2026); los ids de antes, para no perder lo guardado. Claves propias
      // (`@@salta`): «En parejas» ya era el agrupamiento de la pizarra, y un «Individual» genérico se traduciría igual
      // en cualquier sitio de la app
      clave: 'modo', titulo: 'Quién juega', tarjetas: true,
      opciones: [
        { id: 'equipos', nombre: 'En parejas@@salta', linea: 'Dos equipos, o dos alumnos, uno contra otro, con la pantalla partida.' },
        { id: 'clase', nombre: 'Individual@@salta', linea: 'Un solo río contra el récord: juega un alumno o toda la clase a la vez, con un portavoz.' },
      ],
      dePartida: 'equipos',
    },
  ],
  grupos: {
    tiempos: { titulo: 'Ritmo y tiempos para pensar' },
  },
  idiomaVoz: 'es',
};

/* ── La partida ── */

export type FaseEquipo = 'previa' | 'carrera' | 'vuelo' | 'tilde' | 'vocal' | 'bien' | 'cae' | 'explica' | 'espera' | 'contar';
/** Por qué ha fallado: la piedra marcada no era la tónica, no había marca (o estaba detrás), la tilde, la vocal, el
 * tiempo de la tilde, o en «Contar sílabas», pocas o demasiadas piedras. */
export type Motivo = 'piedra' | 'sin-marca' | 'tilde' | 'vocal' | 'tiempo' | 'pocas' | 'muchas' | 'frase';

export type TipoEvento =
  | 'nueva' | 'gigante' | 'pisada' | 'piedra' | 'salto' | 'cae' | 'bien' | 'fallo' | 'turbo' | 'marca' | 'pasa'
  // «Frases»: poner o quitar la plumita, y lo que pasa al pisar cada palabra (la tilde cae dorada, resbala, tropieza)
  | 'pluma' | 'oro' | 'resbala' | 'tropieza';
export interface Evento { n: number; equipo: IndiceEquipo; tipo: TipoEvento }

export interface EquipoSalta {
  orillas: number;
  racha: number;
  mejorRacha: number;
  aciertos: number;
  item: ItemSalta | null;
  gigante: boolean;
  fase: FaseEquipo;
  /** Cuándo empezó la fase (tiempo de juego). */
  desde: number;
  /** Hasta cuándo se puede contestar (la tilde y la vocal). */
  hasta: number;
  marca: number | null;
  turbo: boolean;
  /** Piedras pisadas (en la carrera) o puestas (en «Contar sílabas»). */
  pisadas: number;
  /** En la carrera, si el personaje ya ha saltado desde la orilla (fija la primera piedra). */
  salida: boolean;
  /** Cuándo fue el último «¡Salta!». */
  ultimoSalto: number;
  /** Lo elegido: con tilde o sin ella, y la vocal. */
  conTilde: boolean | null;
  vocal: number | null;
  motivo: Motivo | null;
  /** Dónde cae (la piedra desde la que salta al agua). */
  dondeCae: number | null;
  /** En el desempate: si ha acertado su gigante. */
  exito: boolean | null;
  /** Lo que ha tenido y lo que ha fallado (ids, en orden). */
  dados: string[];
  falladas: string[];
  /** «Frases»: las palabras con la plumita puesta (las que el equipo cree que llevan tilde). */
  plumas: number[];
  /** «Frases»: de cada frase fallada, la primera palabra que estaba mal (para el repaso). */
  errores: Readonly<Record<string, number>>;
}

export interface PartidaSalta {
  tramo: Tramo;
  modo: ModoSalta;
  objetivo: number;
  /** El tiempo máximo (ms); 0, sin límite. */
  limite: number;
  turboPermitido: boolean;
  ritmo: Ritmo;
  /** El tiempo para decidir la tilde (ms); 0, sin prisa. */
  piensa: number;
  /** Cuánto dura la explicación tras un fallo. */
  lectura: Lectura;
  /** «Toda la clase»: juega solo el primer equipo. */
  solo: boolean;
  items: readonly ItemSalta[];
  gigantes: readonly ItemSalta[];
  reparto: Reparto;
  repartoG: Reparto;
  equipos: [EquipoSalta, EquipoSalta];
  ahora: number;
  fase: 'juego' | 'desempate' | 'cierre' | 'fin';
  /** La ronda de muerte súbita (0, sin desempate). */
  desempate: number;
  cierreDesde: number;
  ganador: IndiceEquipo[] | null;
  eventos: Evento[];
  nEvento: number;
}

export type AccionSalta =
  | { tipo: 'tick'; ahora: number }
  | { tipo: 'marcar'; equipo: IndiceEquipo; piedra: number }
  | { tipo: 'turbo'; equipo: IndiceEquipo }
  | { tipo: 'tilde'; equipo: IndiceEquipo; con: boolean }
  | { tipo: 'vocal'; equipo: IndiceEquipo; indice: number }
  | { tipo: 'saltar'; equipo: IndiceEquipo }
  | { tipo: 'orilla'; equipo: IndiceEquipo }
  | { tipo: 'pasar'; equipo: IndiceEquipo };

export interface OpcionesSalta {
  tramo: Tramo;
  items: readonly ItemSalta[];
  gigantes: readonly ItemSalta[];
  semilla: number;
  objetivo: number;
  /** En minutos; 0, sin límite. */
  minutos: number;
  turbo: boolean;
  ritmo?: Ritmo;
  /** «Tiempo para la tilde», en segundos; 0, sin prisa. De partida, 5. */
  segundosTilde?: number;
  lectura?: Lectura;
  solo?: boolean;
  vistos?: readonly string[];
  revancha?: readonly string[];
}

/** «Tiempo para la tilde» en ms: lo de partida si no es una de las opciones. */
function piensaDe(segundos: unknown): number {
  const s = SEGUNDOS_TILDE.find(x => x === segundos);
  return s === undefined ? PIENSA_TILDE : s * 1000;
}

const equipoNuevo = (): EquipoSalta => ({
  orillas: 0, racha: 0, mejorRacha: 0, aciertos: 0, item: null, gigante: false, fase: 'espera', desde: 0, hasta: 0,
  marca: null, turbo: false, pisadas: 0, salida: false, ultimoSalto: 0, conTilde: null, vocal: null, motivo: null, dondeCae: null,
  exito: null, dados: [], falladas: [], plumas: [], errores: {},
});

export function nuevaPartidaSalta(o: OpcionesSalta): PartidaSalta {
  const az = azarConSemilla(o.semilla);
  let p: PartidaSalta = {
    tramo: o.tramo, modo: modoDeTramo(o.tramo), objetivo: o.objetivo, limite: Math.max(0, o.minutos) * 60_000,
    turboPermitido: o.turbo && o.tramo !== 'p12', ritmo: esRitmo(o.ritmo) ? o.ritmo : 'normal', solo: !!o.solo,
    piensa: piensaDe(o.segundosTilde), lectura: esLectura(o.lectura) ? o.lectura : 'normal',
    items: o.items, gigantes: o.gigantes.length ? o.gigantes : o.items,
    reparto: nuevoReparto(az.semilla(), { vistos: o.vistos, revancha: o.revancha, recientes: RECIENTES }),
    repartoG: nuevoReparto(az.semilla(), { vistos: o.vistos, recientes: RECIENTES }),
    equipos: [equipoNuevo(), equipoNuevo()], ahora: 0, fase: 'juego', desempate: 0, cierreDesde: 0, ganador: null,
    eventos: [], nEvento: 0,
  };
  p = siguientePalabra(p, 0);
  if (!p.solo) p = siguientePalabra(p, 1);
  return p;
}

/* ── Lo que se lee de la partida ── */

/** El tiempo por piedra de la partida, con o sin Turbo (en «Frases», por palabra). */
export function pasoDe(p: Pick<PartidaSalta, 'tramo' | 'ritmo'>, turbo: boolean, frase = false): number {
  const t = frase ? PASO_FRASE : PASO[p.tramo];
  return Math.round((turbo ? t.turbo : t.paso) * RITMOS[p.ritmo]);
}

/** La vista previa: 1,5 s (una frase, 3 o 2,5 s), más o menos con la velocidad de los ajustes. */
export const previaDe = (p: Pick<PartidaSalta, 'ritmo'> & Partial<Pick<PartidaSalta, 'tramo'>>, item?: ItemSalta | null): number =>
  Math.round((item?.frase ? PREVIA_FRASE[p.tramo ?? 'e12'] ?? 3000 : PREVIA) * RITMOS[p.ritmo]);

/** El salto grande hasta la orilla, con la velocidad de los ajustes. */
export const vueloDe = (p: Pick<PartidaSalta, 'ritmo'>): number => Math.round(VUELO * RITMOS[p.ritmo]);

/** En «Contar sílabas», lo que dura el saltito de cada «¡Salta!» y el ritmo de las piedras buenas tras un fallo. */
export const saltoContarDe = (p: Pick<PartidaSalta, 'ritmo'>): number => Math.round(SALTITO * RITMOS[p.ritmo]);
export const porSilabaDe = (p: Pick<PartidaSalta, 'ritmo'>): number => Math.round(POR_SILABA * RITMOS[p.ritmo]);

/** El plazo para la tilde ahora: el elegido; sin prisa, ninguno (0), salvo en la muerte súbita (`PIENSA_DESEMPATE`). */
export const plazoTilde = (p: Pick<PartidaSalta, 'piensa' | 'fase'>): number =>
  (p.piensa > 0 ? p.piensa : p.fase === 'desempate' ? PIENSA_DESEMPATE : 0);

/** El mínimo para elegir la vocal: la mitad del plazo para la tilde (sin plazo, sin reloj). */
export const minVocalDe = (p: Pick<PartidaSalta, 'piensa' | 'fase'>): number => Math.round(plazoTilde(p) * (MIN_VOCAL / PIENSA_TILDE));

/** Lo que dura un saltito con ese paso. */
export const saltitoDe = (paso: number): number => Math.min(SALTITO, Math.round(paso * 0.6));

/**
 * Si la piedra está fijada: en la carrera, desde que el personaje pisa la de antes; la primera, desde que salta de la
 * orilla (revisión del 1-12-2026: fijarla al empezar la carrera obligaba a marcar las llanas de dos sílabas, buena
 * parte del banco de 3.º, en la vista previa, a la vez que se decide el Turbo).
 */
export function fijada(e: EquipoSalta, piedra: number): boolean {
  if (e.fase === 'previa') return false;
  return piedra === 0 ? e.salida || e.pisadas > 0 : e.pisadas >= piedra;
}

/** Si el equipo puede marcar esa piedra ahora. */
export function puedeMarcar(e: EquipoSalta, piedra: number): boolean {
  if (e.fase !== 'previa' && e.fase !== 'carrera') return false;
  if (!e.item || piedra < 0 || piedra >= e.item.silabas.length) return false;
  // En una frase cada palabra va por su cuenta: la plumita se pone o se quita hasta que se pisa la de antes
  if (!e.item.frase && e.marca !== null && fijada(e, e.marca)) return false;
  return !fijada(e, piedra);
}

/**
 * Lo que dura la explicación de un fallo, con «Tiempo para leer el error»: en «Contar sílabas», lo que tardan en
 * encenderse las piedras (con la velocidad) y un poco; en una frase, la de las frases. Nunca menos que `ESPERA_FALLO`,
 * que es lo que cuesta fallar.
 */
export function duracionExplica(p: PartidaSalta, e: EquipoSalta): number {
  const f = LECTURAS[p.lectura] ?? 1;
  const base = Math.round((e.item?.frase ? EXPLICA_FRASE : EXPLICA) * f);
  const d = p.modo === 'contar' ? Math.max(base, (e.item?.silabas.length ?? 0) * porSilabaDe(p) + Math.round(1300 * f)) : base;
  return Math.max(ESPERA_FALLO, d);
}

/** El tiempo que queda (ms), o `null` sin límite. */
export const restante = (p: PartidaSalta): number | null => (p.limite > 0 ? Math.max(0, p.limite - p.ahora) : null);

/** Si la palabra pide elegir la vocal de la tilde (5.º y 6.º y ESO, sílaba tónica con más de una vocal). */
export function pideVocal(tramo: Tramo, item: ItemSalta): boolean {
  if (tramo === 'p12' || tramo === 'p34' || !item.tilde || item.frase) return false;
  return vocalesParaElegir(analisisDe(item)).length > 1;
}

/** En «Contar sílabas», la palabra en MAYÚSCULAS o en minúsculas (ajuste «Letra»). */
export const sanearPalabra = (s: string, letra: unknown): string => (letra === 'minusculas' ? s.toLocaleLowerCase('es') : s.toLocaleUpperCase('es'));

/** La palabra como se ve en las piedras: sin tildes. */
export const silabasSinTilde = (item: ItemSalta): string[] => item.silabas.map(quitarTildes);

/** Un hueco de imagen del juego (`public/juegos/saltasilabas/`, docs/JUEGOS.md). */
export const HUECO_SALTA = (nombre: string): string => `juegos/saltasilabas/${nombre}.webp`;

/** Las posiciones de las vocales de una sílaba sin tilde (sin la u muda de «que», «gui»): las que se pueden elegir. */
export function vocalesSinTilde(sil: string): number[] {
  const s = sil.toLowerCase();
  const out: number[] = [];
  for (let k = 0; k < s.length; k++) {
    if (!'aeiouü'.includes(s[k])) continue;
    if (s[k] === 'u' && k > 0 && (s[k - 1] === 'q' || s[k - 1] === 'g') && /[ei]/.test(s[k + 1] ?? '')) continue;
    out.push(k);
  }
  return out;
}

const vocalesDeLaTonica = (item: ItemSalta): number[] => vocalesSinTilde(silabasSinTilde(item)[item.tonica]);

/** Cuántas cosas se pueden elegir con el teclado en la fase del equipo (piedras, tilde o vocales). */
export function tocablesDe(p: PartidaSalta, e: EquipoSalta): number {
  if (!e.item || p.modo === 'contar') return 0;
  if (e.fase === 'previa' || e.fase === 'carrera') return e.item.silabas.length;
  if (e.fase === 'tilde') return 2;
  if (e.fase === 'vocal') return vocalesDeLaTonica(e.item).length;
  return 0;
}

/** La posición dentro de la sílaba de la vocal n.º k (para el teclado). */
export const posicionDeVocal = (e: EquipoSalta, k: number): number => (e.item ? vocalesDeLaTonica(e.item)[k] ?? -1 : -1);

/* ── El reductor ── */

const MAX_EVENTOS = 16;

function conEvento(p: PartidaSalta, equipo: IndiceEquipo, tipo: TipoEvento): PartidaSalta {
  const n = p.nEvento + 1;
  return { ...p, nEvento: n, eventos: [...p.eventos, { n, equipo, tipo }].slice(-MAX_EVENTOS) };
}

function conEquipo(p: PartidaSalta, i: IndiceEquipo, cambio: Partial<EquipoSalta>): PartidaSalta {
  const equipos: [EquipoSalta, EquipoSalta] = [p.equipos[0], p.equipos[1]];
  equipos[i] = { ...equipos[i], ...cambio };
  return { ...p, equipos };
}

/** La palabra siguiente de un equipo (gigante si daría la última orilla); en el desempate, a esperar. */
function siguientePalabra(p: PartidaSalta, i: IndiceEquipo, gigante?: boolean): PartidaSalta {
  const e = p.equipos[i];
  const esGigante = gigante ?? (p.objetivo > 1 && e.orillas === p.objetivo - 1);
  const yaDados = new Set(e.dados);
  const pool = esGigante ? p.gigantes : p.items;
  const libres = pool.filter(x => !yaDados.has(x.id));
  const r = siguienteItem(esGigante ? p.repartoG : p.reparto, libres.length ? libres : pool, i);
  if (!r) return conEquipo(p, i, { fase: 'espera', item: null });
  let q: PartidaSalta = esGigante ? { ...p, repartoG: r.reparto } : { ...p, reparto: r.reparto };
  q = conEquipo(q, i, {
    item: r.item, gigante: esGigante, fase: p.modo === 'contar' ? 'contar' : 'previa', desde: p.ahora, hasta: 0,
    marca: null, turbo: false, pisadas: 0, salida: false, ultimoSalto: p.ahora, conTilde: null, vocal: null, motivo: null,
    dondeCae: null, exito: null, dados: [...e.dados, r.item.id], plumas: [],
  });
  q = conEvento(q, i, 'nueva');
  return esGigante ? conEvento(q, i, 'gigante') : q;
}

/** Acaba la palabra de un equipo: a la siguiente, o a esperar en el desempate. */
function acabarPalabra(p: PartidaSalta, i: IndiceEquipo): PartidaSalta {
  if (p.fase === 'desempate') return conEquipo(p, i, { fase: 'espera', desde: p.ahora });
  if (p.fase !== 'juego') return p;
  return siguientePalabra(p, i);
}

function cerrar(p: PartidaSalta, ganador: IndiceEquipo[]): PartidaSalta {
  return { ...p, fase: 'cierre', cierreDesde: p.ahora, ganador };
}

/** Acierto: suma (el doble con Turbo), la racha y, si llega a las orillas pedidas, gana. */
function acertar(p: PartidaSalta, i: IndiceEquipo): PartidaSalta {
  const e = p.equipos[i];
  const orillas = e.orillas + (e.turbo ? 2 : 1);
  const racha = e.racha + 1;
  let q = conEquipo(p, i, {
    fase: 'bien', desde: p.ahora, orillas, racha, mejorRacha: Math.max(e.mejorRacha, racha), aciertos: e.aciertos + 1,
    exito: p.fase === 'desempate' ? true : e.exito,
  });
  q = conEvento(q, i, 'bien');
  if (q.fase === 'juego' && orillas >= q.objetivo) {
    const otro = q.equipos[otroEquipo(i)];
    q = cerrar(q, !q.solo && otro.orillas >= q.objetivo ? [0, 1] : [i]);
  }
  return q;
}

/** Fallo: sin puntos (con Turbo en ESO, una orilla menos), la racha a cero y la palabra al repaso. */
function fallar(p: PartidaSalta, i: IndiceEquipo, motivo: Motivo, fase: 'cae' | 'explica', dondeCae: number | null = null): PartidaSalta {
  const e = p.equipos[i];
  const id = e.item?.id;
  const mal = e.item?.frase ? erroresOrdenados(e.item, e.plumas)[0] : undefined;
  const q = conEquipo(p, i, {
    fase, desde: p.ahora, motivo, dondeCae, racha: 0,
    ...(id && mal !== undefined ? { errores: { ...e.errores, [id]: mal } } : {}),
    orillas: e.turbo && esEso(p.tramo) ? Math.max(0, e.orillas - 1) : e.orillas,
    exito: p.fase === 'desempate' ? false : e.exito,
    falladas: id ? [...e.falladas.filter(x => x !== id), id] : e.falladas,
  });
  return fase === 'cae' ? conEvento(conEvento(q, i, 'cae'), i, 'fallo') : conEvento(q, i, 'fallo');
}

/** El reloj de un equipo: la carrera, los saltos y lo que se acaba solo. */
function avanzarEquipo(p: PartidaSalta, i: IndiceEquipo): PartidaSalta {
  let e = p.equipos[i];
  const t = p.ahora - e.desde;
  const item = e.item;
  if (!item) return p;
  switch (e.fase) {
    case 'previa': {
      const previa = previaDe(p, item);
      if (t >= previa) return avanzarEquipo(conEquipo(p, i, { fase: 'carrera', desde: e.desde + previa, pisadas: 0, salida: false }), i);
      return p;
    }
    case 'carrera': {
      const paso = pasoDe(p, e.turbo, !!item.frase);
      const llegadas = Math.floor(t / paso);
      let q = p;
      if (!e.salida && t >= paso - saltitoDe(paso)) { q = conEquipo(q, i, { salida: true }); e = q.equipos[i]; }
      while (e.pisadas < llegadas) {
        const j = e.pisadas;
        const cuando = e.desde + (j + 1) * paso;
        q = conEquipo(q, i, { pisadas: j + 1 });
        q = conEvento(q, i, 'pisada');
        e = q.equipos[i];
        if (item.frase) {
          // Cada palabra, al pisarla: la tilde cae dorada, la plumita sale volando o el personaje tropieza. La carrera
          // sigue hasta el final (se ve toda la frase); con algún error, al agua desde la última palabra
          const w = item.frase.palabras[j];
          const puesta = e.plumas.includes(j);
          if (w.tilde && puesta) q = conEvento(q, i, 'oro');
          else if (puesta) q = conEvento(q, i, 'resbala');
          else if (w.tilde) q = conEvento(q, i, 'tropieza');
          e = q.equipos[i];
          if (j === item.silabas.length - 1) {
            if (erroresDeFrase(item, e.plumas).length === 0) {
              q = conEquipo(q, i, { fase: 'vuelo', desde: cuando });
              return avanzarEquipo(conEvento(q, i, 'salto'), i);
            }
            return { ...fallar({ ...q, ahora: cuando }, i, 'frase', 'cae', j), ahora: p.ahora };
          }
          continue;
        }
        const alto = Math.min(e.marca ?? Infinity, item.tonica);
        if (j === alto) {
          if (e.marca === j && j === item.tonica) {
            q = conEquipo(q, i, { fase: 'vuelo', desde: cuando });
            return avanzarEquipo(conEvento(q, i, 'salto'), i);
          }
          const motivo: Motivo = e.marca === j ? 'piedra' : 'sin-marca';
          // La caída empieza al pisar (no en este fotograma), para que se vea entera aunque el fotograma llegue tarde
          return { ...fallar({ ...q, ahora: cuando }, i, motivo, 'cae', j), ahora: p.ahora };
        }
      }
      return q;
    }
    case 'vuelo': {
      const vuelo = vueloDe(p);
      if (t < vuelo) return p;
      if (p.modo === 'contar' || item.frase) return acertar(p, i);
      const plazo = plazoTilde(p);
      return conEquipo(p, i, { fase: 'tilde', desde: e.desde + vuelo, hasta: plazo > 0 ? e.desde + vuelo + plazo : 0 });
    }
    case 'tilde':
    case 'vocal':
      // Sin prisa (`piensa` 0), sin reloj (`hasta` 0), salvo en la muerte súbita
      if (e.hasta > 0 && p.ahora >= e.hasta) return fallar(p, i, 'tiempo', 'explica');
      return p;
    case 'bien':
      return t >= BIEN ? acabarPalabra(p, i) : p;
    case 'cae':
      return t >= CAIDA ? conEquipo(p, i, { fase: 'explica', desde: e.desde + CAIDA }) : p;
    case 'explica':
      return t >= duracionExplica(p, e) ? acabarPalabra(p, i) : p;
    default:
      return p;
  }
}

/**
 * El desempate: todos a la vez, una gigante cada uno con el mismo molde. Cada ronda empieza un reparto de gigantes
 * nuevo (con los recientes de la partida): el de la partida empareja por cuántas gigantes ha tenido cada equipo, y un
 * equipo que ha fallado la última orilla varias veces lleva más, así que los dos recibirían moldes distintos.
 */
function rondaDeDesempate(p: PartidaSalta, ronda: number): PartidaSalta {
  const repartoG = nuevoReparto(p.repartoG.semilla, { vistos: p.repartoG.recientes, recientes: p.repartoG.maxRecientes });
  let q: PartidaSalta = { ...p, fase: 'desempate', desempate: ronda, repartoG };
  for (const i of [0, 1] as const) {
    q = conEquipo(q, i, { turbo: false });
    q = siguientePalabra(q, i, true);
  }
  return q;
}

function tick(p: PartidaSalta, ahora: number): PartidaSalta {
  if (p.fase === 'fin') return p;
  let q: PartidaSalta = { ...p, ahora: Math.max(p.ahora, ahora) };
  if (q.fase === 'cierre') return q.ahora - q.cierreDesde >= CIERRE ? { ...q, fase: 'fin' } : q;
  for (const i of [0, 1] as const) {
    if (q.solo && i === 1) continue;
    q = avanzarEquipo(q, i);
    if (q.fase === 'cierre') return q;
  }
  // Se acaba el tiempo: gana quien tenga más orillas; con empate, muerte súbita
  if (q.fase === 'juego' && q.limite > 0 && q.ahora >= q.limite) {
    const [a, b] = [q.equipos[0].orillas, q.equipos[1].orillas];
    if (q.solo) return cerrar(q, [0]);
    if (a !== b) return cerrar(q, [a > b ? 0 : 1]);
    return rondaDeDesempate(q, 1);
  }
  if (q.fase === 'desempate' && q.equipos.every(e => e.fase === 'espera')) {
    const [x, y] = [q.equipos[0].exito, q.equipos[1].exito];
    if (x !== y) return cerrar(q, [x ? 0 : 1]);
    if (q.desempate >= MAX_DESEMPATE) return cerrar(q, [0, 1]);
    return rondaDeDesempate(q, q.desempate + 1);
  }
  return q;
}

/** ¿Puede actuar el equipo? (la partida en marcha y el equipo en juego). */
const activo = (p: PartidaSalta, i: IndiceEquipo): boolean =>
  (p.fase === 'juego' || p.fase === 'desempate') && !(p.solo && i === 1) && !!p.equipos[i].item;

export function reducirSalta(p: PartidaSalta, a: AccionSalta): PartidaSalta {
  if (a.tipo === 'tick') return tick(p, a.ahora);
  const i = a.equipo;
  if (!activo(p, i)) return p;
  const e = p.equipos[i];
  const item = e.item!;
  switch (a.tipo) {
    case 'marcar':
      if (p.modo !== 'palabras' || !puedeMarcar(e, a.piedra)) return p;
      if (item.frase) {
        const plumas = e.plumas.includes(a.piedra) ? e.plumas.filter(x => x !== a.piedra) : [...e.plumas, a.piedra];
        return conEvento(conEquipo(p, i, { plumas }), i, 'pluma');
      }
      if (e.marca === a.piedra) return p;
      return conEvento(conEquipo(p, i, { marca: a.piedra }), i, 'marca');
    case 'turbo':
      if (!p.turboPermitido || p.fase !== 'juego' || e.fase !== 'previa' || e.turbo) return p;
      return conEvento(conEquipo(p, i, { turbo: true }), i, 'turbo');
    case 'tilde': {
      if (e.fase !== 'tilde') return p;
      const q = conEquipo(p, i, { conTilde: a.con });
      if (a.con !== item.tilde) return fallar(q, i, 'tilde', 'explica');
      if (a.con && pideVocal(p.tramo, item)) {
        return conEquipo(q, i, { fase: 'vocal', desde: p.ahora, hasta: e.hasta > 0 ? Math.max(e.hasta, p.ahora + minVocalDe(p)) : 0 });
      }
      return acertar(q, i);
    }
    case 'vocal': {
      if (e.fase !== 'vocal') return p;
      const q = conEquipo(p, i, { vocal: a.indice });
      const buena = analisisDe(item).vocalTilde;
      return a.indice === buena ? acertar(q, i) : fallar(q, i, 'vocal', 'explica');
    }
    case 'saltar':
      if (p.modo !== 'contar' || e.fase !== 'contar' || e.pisadas >= MAX_PIEDRAS) return p;
      return conEvento(conEquipo(p, i, { pisadas: e.pisadas + 1, ultimoSalto: p.ahora }), i, 'piedra');
    case 'orilla': {
      if (p.modo !== 'contar' || e.fase !== 'contar') return p;
      const n = item.silabas.length;
      if (e.pisadas === n) return conEvento(conEquipo(p, i, { fase: 'vuelo', desde: p.ahora }), i, 'salto');
      return fallar(p, i, e.pisadas < n ? 'pocas' : 'muchas', 'cae', e.pisadas - 1);
    }
    case 'pasar':
      if (p.fase !== 'juego' || e.fase === 'bien' || e.fase === 'espera') return p;
      return conEvento(siguientePalabra(p, i), i, 'pasa');
    default:
      return p;
  }
}

/* ── Para pintar: dónde está el personaje ── */

export type PoseFigura = 'quieto' | 'carrera' | 'celebra' | 'triste';

/**
 * Dónde está el personaje de un equipo, en «piedras»: -1 es la orilla de salida, 0 a n-1 las piedras y n la orilla de
 * llegada; `alto`, lo que se levanta en el salto (en alturas de piedra; negativo, hundido); `agua`, si está en el agua.
 */
export interface Figura { x: number; alto: number; pose: PoseFigura; agua: boolean; estela: boolean; giro: number }

const arco = (f: number, h: number) => 4 * f * (1 - f) * h;
const recorta = (f: number) => Math.max(0, Math.min(1, f));

export function figuraDe(p: PartidaSalta, i: IndiceEquipo): Figura {
  const e = p.equipos[i];
  const n = e.item?.silabas.length ?? 1;
  const t = p.ahora - e.desde;
  const quieto = (x: number, pose: PoseFigura = 'quieto'): Figura => ({ x, alto: 0, pose, agua: false, estela: false, giro: 0 });
  switch (e.fase) {
    case 'previa': return quieto(-1);
    case 'carrera': {
      const paso = pasoDe(p, e.turbo, !!e.item?.frase);
      const hop = saltitoDe(paso);
      const k = e.pisadas; // la siguiente piedra que pisará
      const llega = (k + 1) * paso;
      if (t >= llega - hop) {
        const f = recorta((t - (llega - hop)) / hop);
        return { x: k - 1 + f, alto: arco(f, 0.45), pose: 'carrera', agua: false, estela: false, giro: 0 };
      }
      return quieto(k - 1, 'carrera');
    }
    case 'contar': {
      const k = e.pisadas;
      const f = recorta((p.ahora - e.ultimoSalto) / saltoContarDe(p));
      if (k > 0 && f < 1) return { x: k - 2 + f, alto: arco(f, 0.45), pose: 'carrera', agua: false, estela: false, giro: 0 };
      return quieto(k - 1);
    }
    case 'vuelo': {
      const desdeX = p.modo === 'contar' || e.item?.frase ? n - 1 : e.item!.tonica;
      const f = recorta(t / vueloDe(p));
      return { x: desdeX + f * (n - desdeX), alto: arco(f, p.modo === 'contar' ? 0.9 : 1.9), pose: 'carrera', agua: false, estela: p.modo !== 'contar', giro: p.modo === 'contar' ? 0 : f * 360 };
    }
    case 'tilde': case 'vocal': return quieto(n);
    case 'bien': return quieto(n, 'celebra');
    case 'cae': {
      const j = e.dondeCae ?? -1;
      // El salto que se queda corto (grande si había marca equivocada) y, después, hundirse y salir sacudiéndose
      const grande = e.motivo === 'piedra';
      const muchas = e.motivo === 'muchas';
      const hasta = muchas ? j : j + (grande ? 0.75 : 0.5);
      const fSalto = recorta(t / 450);
      if (t < 450 && !muchas) return { x: j + fSalto * (hasta - j), alto: arco(fSalto, grande ? 1.1 : 0.45) - fSalto * 0.3, pose: 'carrera', agua: false, estela: grande, giro: 0 };
      // Se hunde hasta que solo asoma la cabeza, sale y se queda flotando, sacudiéndose
      const g = recorta((t - (muchas ? 0 : 450)) / (CAIDA - 450));
      const alto = g < 0.625 ? -0.5 * Math.sin(Math.PI * g * 1.6) : -0.1 + 0.05 * Math.sin(g * 24);
      return { x: hasta, alto, pose: 'triste', agua: true, estela: false, giro: g > 0.625 ? 8 * Math.sin(g * 40) : 0 };
    }
    case 'explica': return quieto(-1, 'triste');
    case 'espera': return quieto(e.exito ? n : -1, e.exito ? 'celebra' : 'quieto');
    default: return quieto(-1);
  }
}

/* ── Para el final y la revancha ── */

/** Lo fallado de un equipo, lo último primero, sin repetir. */
export function falladasDe(p: PartidaSalta, i: IndiceEquipo, max = 5): ItemSalta[] {
  const todos = new Map([...p.items, ...p.gigantes].map(x => [x.id, x]));
  return [...p.equipos[i].falladas].reverse().map(id => todos.get(id)).filter((x): x is ItemSalta => !!x).slice(0, max);
}

/** Lo que se falló en la partida (los dos equipos), para «Revancha con las difíciles». */
export const dificilesDePartida = (p: PartidaSalta): string[] => [...p.equipos[0].falladas, ...p.equipos[1].falladas];

/** Lo que salió en la partida (los dos equipos), para no repetirlo en las siguientes. */
export const dadosDePartida = (p: PartidaSalta): string[] => [...p.equipos[0].dados, ...p.equipos[1].dados];

/* ── El récord de «Individual»: la mejor racha de orillas seguidas, por tramo y foco, en el dispositivo ── */
const CLAVE_RECORD = 'aulapro_saltasilabas_record';

/**
 * La clave del récord de una partida: tramo y foco y, con «Sin prisa», aparte (revisión del 2-12-2026: sin reloj para
 * la tilde no hay fallos por tiempo y la racha no se puede comparar con la de una partida con reloj). La velocidad y el
 * tiempo para leer el error no cambian lo que cuesta acertar, así que no separan.
 */
export const claveRecordSalta = (tramo: Tramo, foco: string, piensa: number): string =>
  `${tramo}|${foco}${piensa === 0 && tramo !== 'p12' ? '|sinprisa' : ''}`;

export function leerRecordSalta(clave: string): number {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    return typeof r[clave] === 'number' ? r[clave] as number : 0;
  } catch { return 0; }
}

/** Apunta la racha si supera el récord; devuelve el récord de antes. */
export function apuntarRecordSalta(clave: string, racha: number): number {
  const antes = leerRecordSalta(clave);
  if (racha > antes) {
    try {
      const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, number>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...r, [clave]: racha }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
