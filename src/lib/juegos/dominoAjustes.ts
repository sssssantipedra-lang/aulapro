/**
 * Los ajustes de «Efecto dominó» (docs/JUEGOS_DISENO.md, apartado 10, «Pantallas propias»), con la pieza común de
 * `lib/juegos/ajustes.ts`: tramo, **tema** («Naturaleza», «Historia y sociedad» o «Mezcla»), **cadenas por partida**
 * (3, 4 o 6; la última es siempre la Gran cadena), la **lengua de las tarjetas** (castellano o valenciano,
 * `lenguaContenido.ts`), «Mismo proceso para los dos» y quién juega. Se guardan en `aulapro_domino`. Un tramo sin
 * banco suficiente sale como «Próximamente en este tramo» (`tramoPublicable`), y lo mismo un tema que no llega a 3
 * cadenas sin repetir; las «Cadenas por partida» que no caben sin repetir salen apagadas (`cabenCadenas`).
 */
import type { DefinicionAjustes, AjustesJuego } from './ajustes';
import { MEZCLA } from './ajustes';
import { CADENAS, cadenaEn, tieneLenguaCadena, tramoPublicable } from './bancos/ciencias/cadenas';
import type { CadenaJuego } from './bancos/ciencias/cadenasTipos';
import { CADENAS_POR_PARTIDA, maxCadenas } from './domino';
import { lenguaPosible, opcionLengua, type LenguaContenido } from './lenguaContenido';
import { TRAMOS, type Tramo } from './tramos';

export const ID_DOMINO = 'domino';

/** Los tramos con el banco mínimo para publicarse (hoy, los cinco: docs/JUEGOS.md). */
export const TRAMOS_DOMINO: readonly Tramo[] = TRAMOS.map(x => x.id).filter(t => tramoPublicable(CADENAS[t]));

/** Los tramos con todas sus cadenas en valenciano: en ellos se ofrece la lengua de las tarjetas. */
const TRAMOS_CON_VALENCIA: readonly Tramo[] = TRAMOS_DOMINO.filter(t => CADENAS[t].every(c => tieneLenguaCadena(c, 'va')));

/** La lengua en que se juega de verdad en un tramo: la elegida si todas sus cadenas la tienen; si no, castellano. */
export const lenguaDeTramoDomino = (tramo: Tramo, elegida: LenguaContenido): LenguaContenido =>
  lenguaPosible(elegida, l => CADENAS[tramo].length > 0 && CADENAS[tramo].every(c => tieneLenguaCadena(c, l)));

/** Los dos temas del tramo, con su ejemplo. Los nombres son de la interfaz (se traducen), no contenido. */
const TEMAS = [
  { id: 'natural', nombre: 'Naturaleza', ejemplo: '🐸🌋' },
  { id: 'social', nombre: 'Historia y sociedad', ejemplo: '🏰📜' },
] as const;

/** Las cadenas del tramo y el tema (sin la lengua: para contar). */
const delTema = (tramo: Tramo, foco: string) => CADENAS[tramo].filter(c => foco === MEZCLA || c.tema === foco).map(c => cadenaEn(c, 'es'));

/** Cuántas cadenas caben sin repetir en una partida de ese tramo y tema. */
export const cabenCadenas = (tramo: Tramo, foco: string, mismo: boolean): number => maxCadenas(delTema(tramo, foco), tramo, mismo);

/** Un tema que aún no llena 3 cadenas sin repetir en el tramo: «Próximamente en este tramo». */
export const temaPronto = (tramo: Tramo, foco: string): boolean => foco !== MEZCLA && cabenCadenas(tramo, foco, false) < Math.min(...CADENAS_POR_PARTIDA);

const cabe = (a: Pick<AjustesJuego, 'tramo' | 'foco' | 'propias'>, n: number): boolean => n <= cabenCadenas(a.tramo, a.foco, a.propias.mismo === true);

/**
 * Los ajustes sin nada que no se pueda jugar: un tema que el tramo aún no llena pasa a «Mezcla», y unas «Cadenas por
 * partida» que no caben sin repetir, a las más que quepan.
 */
export function ajustarDomino(a: AjustesJuego): AjustesJuego {
  const foco = temaPronto(a.tramo, a.foco) ? MEZCLA : a.foco;
  const b = { ...a, foco };
  if (cabe(b, b.duracion)) return foco === a.foco ? a : b;
  const posibles = CADENAS_POR_PARTIDA.filter(n => cabe(b, n));
  const duracion = [...posibles].reverse().find(n => n <= a.duracion) ?? posibles[0] ?? Math.min(...CADENAS_POR_PARTIDA);
  return { ...b, duracion };
}

/**
 * Los ajustes del juego. `dePartida` es la lengua cuando no hay nada guardado (la de la app); `lengua`, la efectiva
 * del tramo (la de la voz de «Leer en voz alta»).
 */
export function defDomino({ lengua = 'es', dePartida = 'es' }: { lengua?: LenguaContenido; dePartida?: LenguaContenido } = {}): DefinicionAjustes {
  return {
    juego: ID_DOMINO,
    tramos: TRAMOS_DOMINO,
    tituloFoco: 'Tema',
    focos: Object.fromEntries(TRAMOS_DOMINO.map(t => [t, TEMAS.filter(x => CADENAS[t].some(c => c.tema === x.id)).map(x => ({ ...x }))])),
    duracion: {
      titulo: 'Cadenas por partida',
      opciones: CADENAS_POR_PARTIDA.map(n => ({ id: n, nombre: String(n) })),
      deTramo: () => 4,
      disponible: cabe,
    },
    focoPronto: temaPronto,
    propias: [
      opcionLengua({ dePartida, ejemplos: { es: 'Semilla', va: 'Llavor' }, soloEn: TRAMOS_CON_VALENCIA }),
      {
        clave: 'mismo', titulo: 'Mismo proceso para los dos',
        opciones: [{ id: false, nombre: 'No@@juego', ejemplo: '🐸🐛' }, { id: true, nombre: 'Sí@@juego', ejemplo: '🐸🐸' }],
        deTramo: () => false,
      },
      {
        clave: 'modo', titulo: 'Quién juega',
        opciones: [{ id: 'equipos', nombre: 'Dos equipos', ejemplo: '🔴🔷' }, { id: 'clase', nombre: 'Toda la clase', ejemplo: '🏫' }],
        deTramo: () => 'equipos',
      },
    ],
    // «Leer en voz alta» con la voz de la lengua de las tarjetas
    idiomaVoz: lengua,
  };
}

/** Los ajustes con las tarjetas en castellano (lo que usan las pruebas). */
export const DEF_DOMINO: DefinicionAjustes = defDomino();

/**
 * Las cadenas de una partida: las del tramo y el tema («Mezcla», todas), en la lengua de las tarjetas. Si el tema se
 * quedara sin cadenas, todas las del tramo.
 */
export function poolDePartida(a: Pick<AjustesJuego, 'tramo' | 'foco'>, lengua: LenguaContenido): CadenaJuego[] {
  const todas = CADENAS[a.tramo];
  const delTema = a.foco === MEZCLA ? todas : todas.filter(c => c.tema === a.foco);
  return (delTema.length > 0 ? delTema : todas).map(c => cadenaEn(c, lengua));
}

/* ── El récord de «Toda la clase»: las estrellas por tramo, tema y cadenas, en el dispositivo (nada del alumnado) ── */
const CLAVE_RECORD = 'aulapro_domino_record';
export const claveRecordDomino = (a: Pick<AjustesJuego, 'tramo' | 'foco' | 'duracion'>): string => `${a.tramo}|${a.foco}|${a.duracion}`;

export function leerRecordDomino(clave: string): number {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    return typeof r[clave] === 'number' ? r[clave] as number : 0;
  } catch { return 0; }
}

/** Apunta las estrellas si superan el récord; devuelve el récord de antes. */
export function apuntarRecordDomino(clave: string, estrellas: number): number {
  const antes = leerRecordDomino(clave);
  if (estrellas > antes) {
    try {
      const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, number>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...r, [clave]: estrellas }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
