/**
 * El banco de Ciencias de «¡Al cajón!» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 9): colecciones de ejemplares que
 * se clasifican por uno o dos criterios. Cada ejemplar dice, para cada criterio, a qué caja va (`null` si no entra en
 * ese criterio, como el tiburón en «¿Cómo nace?»), así que **la misma tarjeta cambia de caja al cambiar el criterio**
 * sin escribir una frase por tarjeta: la explicación sale del rasgo de la caja, escrito una vez por caja, y de la nota
 * de las doradas (los casos frontera: el murciélago, el pingüino, la ballena).
 *
 * Contenido en castellano y en valenciano (decisión del dueño, 1-12-2026; antes, solo en castellano): los textos en
 * castellano se escriben aquí, en `ejemplares-*.ts`, y los valencianos, aparte, en `valencia-*.ts` (`TraduccionVa`),
 * que `ambValencia` pone en el campo `va` de cada texto. La partida no lee `va`: juega con la colección ya en su
 * lengua (`coleccionEn`, en `lengua.ts`). Se carga solo con el juego (nunca desde `i18n`). Lo revisan un docente de
 * Ciencias y, el valenciano, uno de valenciano antes de darlo por bueno: las pruebas de `cajon.banco.test.ts`
 * comprueban lo que el código puede comprobar.
 */
import type { Tramo } from '../../tramos';
import type { LenguaContenido } from '../../lenguaContenido';

/** Una caja de un criterio. */
export interface CajaBanco {
  valor: string;
  /** La palabra de la caja («Mamífero»). En 1.º y 2.º no se enseña: solo el icono. */
  etiqueta: string;
  /** El icono de la caja: un emoji o, con `ilus`, un dibujo del catálogo (`public/ilustraciones/`). */
  icono: string;
  ilus?: string;
  /** El rasgo que decide, de una línea: «Tiene pelo y da de mamar a sus crías». */
  rasgo: string;
  va?: { etiqueta: string; rasgo: string };
}

export interface CriterioBanco {
  id: string;
  /** Cómo se dice en los ajustes y arriba de cada panel: «Qué come». */
  nombre: string;
  /** Lo que se anuncia al cambiar de regla: «¡Ahora, por lo que comen!». */
  regla: string;
  cajas: readonly CajaBanco[];
  va?: { nombre: string; regla: string };
}

export interface EjemplarBanco {
  id: string;
  nombre: { es: string; va?: string };
  /**
   * El dibujo: un id del catálogo de la app («ani-vaca») o un emoji («🦇»). Antes se busca siempre el hueco
   * `public/juegos/ciencias/<id>.webp`, que el dueño puede dibujar; sin nada, la tarjeta es de texto.
   */
  imagen?: string;
  /** A qué caja va en cada criterio, o `null` si no entra en él. */
  rasgos: Readonly<Record<string, string | null>>;
  /**
   * El nombre valenciano está por revisar (`dubtosa`, como en `dibujos.ts`): en valenciano el ejemplar no sale, ni sus
   * doradas, hasta que lo revise un docente de valenciano.
   */
  vaDubtosa?: boolean;
}

/** Un caso frontera: vale 3 puntos y lleva su nota (15 palabras como mucho). */
export interface DoradaBanco { ejemplar: string; criterio: string; nota: string; va?: string }

export interface ColeccionBanco {
  id: string;
  tramo: Tramo;
  /** «Animales»: en los ajustes sale con sus criterios («Animales: qué come · cómo nace»). */
  nombre: string;
  /** Unos emojis de ejemplo para los ajustes. */
  ejemplo: string;
  /** Uno, dos o tres criterios: el primero, en las rondas 1 y 2; el segundo, tras «¡Cambio de regla!». */
  criterios: readonly CriterioBanco[];
  ejemplares: readonly EjemplarBanco[];
  doradas: readonly DoradaBanco[];
  va?: { nombre: string };
  /**
   * La lengua en que está escrita esta copia (sin él, castellano): la de `coleccionEn`, con los textos ya en esa lengua
   * (los ejemplares guardan los dos nombres: se leen con `nombreEjemplar`).
   */
  lengua?: LenguaContenido;
}

/* ── Para escribir los bancos sin repetir tanto ── */

export const caja = (valor: string, etiqueta: string, icono: string, rasgo: string, ilus?: string): CajaBanco =>
  (ilus ? { valor, etiqueta, icono, rasgo, ilus } : { valor, etiqueta, icono, rasgo });

export const criterio = (id: string, nombre: string, regla: string, cajas: readonly CajaBanco[]): CriterioBanco => ({ id, nombre, regla, cajas });

/**
 * Un ejemplar en una línea: id, nombre, dibujo ('' si no tiene) y la caja de cada criterio en el orden de la
 * colección (`null` si no entra).
 */
export type FilaEjemplar = readonly [id: string, nombre: string, imagen: string, ...valores: (string | null)[]];

/** Una dorada en una línea: ejemplar, criterio y nota. */
export type FilaDorada = readonly [ejemplar: string, criterio: string, nota: string];

export function coleccion(c: {
  id: string; tramo: Tramo; nombre: string; ejemplo: string; criterios: readonly CriterioBanco[];
  ejemplares: readonly FilaEjemplar[]; doradas: readonly FilaDorada[];
}): ColeccionBanco {
  return {
    id: c.id, tramo: c.tramo, nombre: c.nombre, ejemplo: c.ejemplo, criterios: c.criterios,
    ejemplares: c.ejemplares.map(([id, nombre, imagen, ...valores]) => {
      // Una fila con más o menos cajas que criterios es una errata del banco: que se vea en las pruebas
      if (valores.length !== c.criterios.length) throw new Error(`«${c.id}»: «${id}» tiene ${valores.length} cajas y ${c.criterios.length} criterios`);
      const rasgos: Record<string, string | null> = {};
      c.criterios.forEach((cr, k) => { rasgos[cr.id] = valores[k] ?? null; });
      return imagen ? { id, nombre: { es: nombre }, imagen, rasgos } : { id, nombre: { es: nombre }, rasgos };
    }),
    doradas: c.doradas.map(([ejemplar, criterio, nota]) => ({ ejemplar, criterio, nota })),
  };
}

/* ── El valenciano, aparte (`valencia-*.ts`) ── */

/**
 * La redacción valenciana de una colección, por ids: el nombre, cada criterio (nombre, regla y, por cada caja, su
 * etiqueta y su rasgo), el nombre de cada ejemplar y la nota de cada dorada («ejemplar|criterio»). Valenciano estándar
 * de la AVL (DNV y GNV), el de los libros de texto de la Comunitat Valenciana. `dubtoses`: los ejemplares con un nombre
 * por revisar, que no salen en valenciano.
 */
export interface TraduccionVa {
  nombre: string;
  criterios: Readonly<Record<string, readonly [nombre: string, regla: string, cajas: Readonly<Record<string, readonly [etiqueta: string, rasgo: string]>>]>>;
  ejemplares: Readonly<Record<string, string>>;
  doradas: Readonly<Record<string, string>>;
  dubtoses?: readonly string[];
}

/** Pone el valenciano en el campo `va` de cada texto de una colección. Lo que falte se queda sin `va`. */
export function ambValencia(c: ColeccionBanco, tr: TraduccionVa | undefined): ColeccionBanco {
  if (!tr) return c;
  const dubtoses = new Set(tr.dubtoses ?? []);
  return {
    ...c,
    va: { nombre: tr.nombre },
    criterios: c.criterios.map(cr => {
      const t = tr.criterios[cr.id];
      if (!t) return cr;
      const [nombre, regla, cajas] = t;
      return {
        ...cr, va: { nombre, regla },
        cajas: cr.cajas.map(x => (cajas[x.valor] ? { ...x, va: { etiqueta: cajas[x.valor][0], rasgo: cajas[x.valor][1] } } : x)),
      };
    }),
    ejemplares: c.ejemplares.map(e => {
      const va = tr.ejemplares[e.id];
      const conVa: EjemplarBanco = va ? { ...e, nombre: { ...e.nombre, va } } : e;
      return dubtoses.has(e.id) ? { ...conVa, vaDubtosa: true } : conVa;
    }),
    doradas: c.doradas.map(d => {
      const va = tr.doradas[`${d.ejemplar}|${d.criterio}`];
      return va ? { ...d, va } : d;
    }),
  };
}
