/**
 * Los ajustes de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.2), con la pieza común de `lib/juegos/ajustes.ts`:
 * tramo, **qué se trabaja** (los focos del tramo en la lengua de las palabras), **tamaño del marco** (6, 8 o 10
 * piezas), **lengua de las palabras** (castellano o valenciano, `lenguaContenido.ts`), tiempo, quién juega, **piezas que
 * engañan** (pocas, normales o muchas), la **pista** (dibujo, dibujo y voz o solo voz, de 1.º a 4.º y solo con voz de
 * esa lengua), **bordes que ayudan** y, en 1.º y 2.º, la letra. Se guardan en `aulapro_puzle`. Un tramo sin banco en
 * la lengua elegida sale como «Próximamente en este tramo»: en un juego de lengua no se juega en la otra.
 */
import type { DefinicionAjustes } from './ajustes';
import { langDe, opcionLengua, type LenguaContenido } from './lenguaContenido';
import type { Tramo } from './tramos';
import { ID_PUZLE } from './puzle';

/** Los tramos con banco revisado en cada lengua (docs/JUEGOS.md, «Puzlabras»). ESO, próximamente en las dos. */
export const TRAMOS_PUZLE: Readonly<Record<LenguaContenido, readonly Tramo[]>> = {
  es: ['p12', 'p34', 'p56'],
  va: ['p12', 'p34', 'p56'],
};

/** Los focos de cada tramo, con su nombre y su ejemplo en la lengua de las palabras. */
export const FOCOS_PUZLE: Readonly<Record<LenguaContenido, Partial<Record<Tramo, readonly { id: string; nombre: string; ejemplo: string }[]>>>> = {
  es: {
    p12: [{ id: 'directas', nombre: 'Sílabas directas', ejemplo: 'GA·TO' }, { id: 'trabadas', nombre: 'Trabadas e inversas', ejemplo: 'PLÁ·TA·NO' }],
    p34: [{ id: 'largas', nombre: 'Palabras largas', ejemplo: 'ma·ri·po·sa' }, { id: 'ortografia', nombre: 'Ortografía de la sílaba', ejemplo: 'que·so' }],
    p56: [
      { id: 'morfemas', nombre: 'Prefijos y sufijos', ejemplo: 'in·visible' },
      { id: 'compuestas', nombre: 'Palabras compuestas', ejemplo: 'saca·puntas' },
      { id: 'vocales', nombre: 'Diptongos e hiatos', ejemplo: 'a·vión' },
    ],
  },
  va: {
    // En valenciano, el punt volat solo forma la ela geminada: las sílabas se separan con guion
    p12: [{ id: 'directas', nombre: 'Síl·labes directes', ejemplo: 'VA-CA' }, { id: 'trabadas', nombre: 'Grups consonàntics i síl·labes inverses', ejemplo: 'ZE-BRA' }],
    p34: [{ id: 'largas', nombre: 'Paraules llargues', ejemplo: 'pa-pa-llo-na' }, { id: 'ortografia', nombre: 'Ortografia de la síl·laba', ejemplo: 'cot-xe' }],
    p56: [{ id: 'vocales', nombre: 'Diftongs, hiats i dièresi', ejemplo: 'ai-gua' }, { id: 'largas', nombre: 'Paraules llargues', ejemplo: 'ca-len-da-ri' }],
  },
};

/** Los grupos de gemelas que salen en cada palabra: pocas, normales o muchas (en 1.º y 2.º, 0, 1 y 2). */
export function gruposDeGemelas(tramo: Tramo, foco: string, cuantas: unknown): number {
  const base = tramo === 'p12' ? { pocas: 0, normales: 1, muchas: 2 } : { pocas: 1, normales: 2, muchas: 3 };
  const n = base[cuantas as keyof typeof base] ?? base.normales;
  // En «Sílabas directas» (1.º), como mucho una
  return foco === 'directas' ? Math.min(1, n) : n;
}

export function defPuzle({ lengua = 'es', dePartida = 'es', hayVoz = false }: { lengua?: LenguaContenido; dePartida?: LenguaContenido; hayVoz?: boolean } = {}): DefinicionAjustes {
  return {
    juego: ID_PUZLE,
    tramos: TRAMOS_PUZLE[lengua],
    focos: FOCOS_PUZLE[lengua],
    duracion: {
      titulo: 'Tamaño del marco',
      opciones: [6, 8, 10].map(n => ({ id: n, nombre: `${n} piezas` })),
      deTramo: t => (t === 'p12' ? 6 : 8),
    },
    propias: [
      { ...opcionLengua({ dePartida, ejemplos: { es: 'PLÁ·TA·NO', va: 'PLÀ-TAN' } }), titulo: 'Lengua de las palabras' },
      {
        clave: 'tiempo', titulo: 'Tiempo',
        opciones: [{ id: 0, nombre: 'Sin límite' }, { id: 4, nombre: '4 min' }, { id: 6, nombre: '6 min' }, { id: 8, nombre: '8 min' }],
        deTramo: t => (t.startsWith('p') ? 0 : 6),
      },
      {
        clave: 'modo', titulo: 'Quién juega',
        opciones: [{ id: 'equipos', nombre: 'Dos equipos', ejemplo: '🔴🔷' }, { id: 'clase', nombre: 'Toda la clase', ejemplo: '🏫' }],
        deTramo: () => 'equipos',
      },
      {
        clave: 'gemelas', titulo: 'Piezas que engañan',
        opciones: [{ id: 'pocas', nombre: 'Pocas' }, { id: 'normales', nombre: 'Normales@@puzle' }, { id: 'muchas', nombre: 'Muchas' }],
        deTramo: () => 'normales',
      },
      ...(hayVoz ? [{
        clave: 'pista', titulo: 'Pista',
        opciones: [{ id: 'dibujo', nombre: 'Dibujo', ejemplo: '🖼️' }, { id: 'voz', nombre: 'Dibujo y voz', ejemplo: '🔊' }, { id: 'solo-voz', nombre: 'Solo voz', ejemplo: '👂' }],
        deTramo: () => 'dibujo',
        soloEn: ['p12', 'p34'] as Tramo[],
      }] : []),
      {
        clave: 'bordes', titulo: 'Bordes que ayudan',
        opciones: [{ id: true, nombre: 'Sí@@juego' }, { id: false, nombre: 'No@@juego' }],
        // De partida, no: con los bordes, el orden de las palabras cortas sale de la forma, sin leer (revisión del 1-12-2026)
        deTramo: () => false,
      },
      {
        clave: 'letra', titulo: 'Letra',
        opciones: [{ id: 'mayusculas', nombre: 'MAYÚSCULAS' }, { id: 'minusculas', nombre: 'minúsculas' }],
        deTramo: () => 'mayusculas',
        soloEn: ['p12'],
      },
    ],
    langFocos: langDe(lengua),
    idiomaVoz: lengua,
  };
}

/* ── El récord de «Toda la clase»: piezas con ★ y el tiempo en completar el marco, por lengua, tramo, foco y marco ── */
const CLAVE_RECORD = 'aulapro_puzle_record';

export interface RecordPuzle { estrellas: number; ms: number }

export function leerRecordPuzle(clave: string): RecordPuzle | null {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, unknown>;
    const v = r[clave] as Partial<RecordPuzle> | undefined;
    return v && typeof v.estrellas === 'number' && typeof v.ms === 'number' ? { estrellas: v.estrellas, ms: v.ms } : null;
  } catch { return null; }
}

/** Si el resultado es mejor (más ★ o las mismas en menos tiempo). */
export const mejorQue = (a: RecordPuzle, b: RecordPuzle | null): boolean => !b || a.estrellas > b.estrellas || (a.estrellas === b.estrellas && a.ms < b.ms);

/** Apunta el resultado si mejora el récord; devuelve el récord de antes. */
export function apuntarRecordPuzle(clave: string, r: RecordPuzle): RecordPuzle | null {
  const antes = leerRecordPuzle(clave);
  if (mejorQue(r, antes)) {
    try {
      const todo = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as Record<string, RecordPuzle>;
      localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...todo, [clave]: r }));
    } catch { /* sin almacenamiento */ }
  }
  return antes;
}
