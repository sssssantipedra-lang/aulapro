/**
 * El banco de Ciencias de «¡Al cajón!» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 9): colecciones de ejemplares que
 * se clasifican por uno o dos criterios. Cada ejemplar dice, para cada criterio, a qué caja va (`null` si no entra en
 * ese criterio, como el tiburón en «¿Cómo nace?»), así que **la misma tarjeta cambia de caja al cambiar el criterio**
 * sin escribir una frase por tarjeta: la explicación sale del rasgo de la caja, escrito una vez por caja, y de la nota
 * de las doradas (los casos frontera: el murciélago, el pingüino, la ballena).
 *
 * Contenido en castellano (decisión de partida del apartado 13); `va` está preparado para una segunda redacción en
 * valenciano y hoy va vacío. Se carga solo con el juego (nunca desde `i18n`). Lo revisa un docente de Ciencias antes de
 * darlo por bueno: las pruebas de `cajon.banco.test.ts` comprueban lo que el código puede comprobar.
 */
import type { Tramo } from '../../tramos';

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
}

export interface CriterioBanco {
  id: string;
  /** Cómo se dice en los ajustes y arriba de cada panel: «Qué come». */
  nombre: string;
  /** Lo que se anuncia al cambiar de regla: «¡Ahora, por lo que comen!». */
  regla: string;
  cajas: readonly CajaBanco[];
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
}

/** Un caso frontera: vale 3 puntos y lleva su nota (15 palabras como mucho). */
export interface DoradaBanco { ejemplar: string; criterio: string; nota: string }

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
