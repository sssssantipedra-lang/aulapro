/**
 * El catálogo de los juegos para la clase (26-11-2026). Petición del dueño: una sección de juegos por áreas
 * (Matemáticas, Lengua castellana, Valenciano, Inglés y Ciencias), dos por área, cada uno por los cinco tramos
 * (`lib/juegos/tramos.ts`). Se ve como una galería en Recursos («Juegos para la clase») y desde el botón del mando de
 * Pizarra y herramientas (`components/juegos/GaleriaJuegos.tsx`), sin entrada nueva en el menú.
 *
 * Añadir un juego es añadir una entrada aquí con su `cargar` (el componente, que se carga solo al abrirlo y recibe
 * `{ clase, onClose }`), sus textos en un archivo de `i18n/tanda/` y, si tiene portada dibujada, su caso en
 * `PortadaJuego`. Las áreas con menos de `POR_AREA` juegos (o de los `PREVISTOS` para ese área) enseñan los que faltan
 * como «Próximamente».
 *
 * Un juego puede salir en más de un área (1-12-2026, «Puzlabras», docs/JUEGOS_DISENO.md, apartado 15.11): su área
 * principal (`area`) y `otrasAreas`, donde también sale con el filtro de ese área (con «Todas», una sola vez). Solo
 * cuenta para los «Próximamente» de su área principal, así que no tapa el hueco de un juego previsto en las otras.
 * `tramosEn` dice los tramos que tiene en cada área (en Valenciano, los de su banco en valenciano), y `JuegoAbierto`
 * le pasa el área desde la que se abrió (`PropsJuego.area`), para la lengua de partida.
 */
import type { ComponentType } from 'react';
import type { ClaseDelJuego, Tramo } from './tramos';

export type AreaJuego = 'matematicas' | 'castellano' | 'valenciano' | 'ingles' | 'ciencias';

export const AREAS: readonly { id: AreaJuego; nombre: string; color: string }[] = [
  { id: 'matematicas', nombre: 'Matemáticas', color: '#ef4444' },
  { id: 'castellano', nombre: 'Lengua castellana', color: '#f59e0b' },
  { id: 'valenciano', nombre: 'Valenciano', color: '#10b981' },
  { id: 'ingles', nombre: 'Inglés', color: '#3b82f6' },
  { id: 'ciencias', nombre: 'Ciencias', color: '#8b5cf6' },
];

/** Cuántos juegos tendrá cada área, si `PREVISTOS` no dice otra cosa. */
export const POR_AREA = 2;

/** Los juegos previstos en las áreas que no tienen `POR_AREA` (Lengua castellana: Saltasílabas, Puzlabras, el tren y el ahorcado). */
export const PREVISTOS: Partial<Record<AreaJuego, number>> = { castellano: 4 };

/** Cuántos juegos tendrá un área. */
export const previstosEn = (a: AreaJuego): number => PREVISTOS[a] ?? POR_AREA;

export interface PropsJuego {
  clase?: ClaseDelJuego | null;
  onClose: () => void;
  /** El área desde la que se abrió (el filtro de la galería), si era una sola. */
  area?: AreaJuego | null;
}

export interface Juego {
  id: string;
  area: AreaJuego;
  nombre: string;
  descripcion: string;
  tramos: readonly Tramo[];
  /** Otras áreas en las que sale (además de la suya). */
  otrasAreas?: readonly AreaJuego[];
  /** Los tramos que tiene en cada área, si no son `tramos`. */
  tramosEn?: Partial<Record<AreaJuego, readonly Tramo[]>>;
  /** El color de su tarjeta. */
  color: string;
  /** El componente del juego, que se pide al abrirlo. */
  cargar: () => Promise<{ default: ComponentType<PropsJuego> }>;
}

const TODOS: readonly Tramo[] = ['p12', 'p34', 'p56', 'e12', 'e34'];

export const JUEGOS: readonly Juego[] = [
  {
    id: 'cuerda', area: 'matematicas', nombre: 'Tirar de la cuerda',
    descripcion: 'Dos equipos compiten en la misma pantalla: cada cuenta bien hecha tira de la cuerda hacia su lado.',
    tramos: TODOS, color: '#ef4444',
    cargar: () => import('../../components/juegos/TirarDeLaCuerda'),
  },
  {
    id: 'recta', area: 'matematicas', nombre: 'La recta numérica',
    descripcion: 'Sale un número y cada equipo lleva su marcador hasta donde cree que está. Gana quien queda más cerca.',
    tramos: TODOS, color: '#0ea5e9',
    cargar: () => import('../../components/juegos/LaRectaNumerica'),
  },
  {
    id: 'saltasilabas', area: 'castellano', nombre: 'Saltasílabas',
    descripcion: 'Cada piedra es una sílaba. Marca la sílaba que suena fuerte antes de que llegue el personaje: allí da el salto grande.',
    // ESO desde el 2-12-2026: «Frases» (la tilde diacrítica y la de los interrogativos), compuestas y -mente
    tramos: TODOS, color: '#0d9488',
    cargar: () => import('../../components/juegos/Saltasilabas'),
  },
  {
    id: 'encaixa', area: 'valenciano', nombre: 'Encaixa!',
    descripcion: 'Por el centro pasa una cinta con piezas (l’, al, de l’, -la, n’hi…): cada equipo arrastra la que encaja en sus encargos antes que el otro.',
    // Los pronombres de 5.º, 6.º y ESO desde el 2-12-2026 (tanda 3)
    tramos: TODOS, color: '#10b981',
    cargar: () => import('../../components/juegos/Encaixa'),
  },
  {
    id: 'caca', area: 'valenciano', nombre: 'Caza el error',
    descripcion: 'Cada equipo tiene su frase en valenciano: ¿está bien o tiene un error? Apostad bloques de vuestra torre. Cuidado: muchas están bien, y no se sabe cuántas.',
    tramos: TODOS, color: '#059669',
    cargar: () => import('../../components/juegos/CacaLError'),
  },
  {
    id: 'puzle', area: 'castellano', otrasAreas: ['valenciano'], nombre: 'Puzlabras',
    descripcion: 'Cada equipo monta la palabra de la pista encajando piezas. Cuidado con las gemelas: se parecen mucho y no van.',
    tramos: ['p12', 'p34', 'p56'], tramosEn: { valenciano: ['p12', 'p34', 'p56'] }, color: '#d97706',
    cargar: () => import('../../components/juegos/Puzlabras'),
  },
  {
    id: 'ahorcado', area: 'castellano', otrasAreas: ['valenciano', 'ingles'], nombre: 'El ahorcado',
    descripcion: 'Cada equipo adivina su palabra letra a letra. Cada letra que no está revienta un globo y el personaje baja; sin globos, aterriza en paracaídas.',
    // Los cinco tramos en las tres lenguas (lib/juegos/ahorcadoAjustes.ts, `TRAMOS_AHORCADO`): la lengua de las palabras es la del área
    tramos: TODOS, tramosEn: { valenciano: TODOS, ingles: TODOS }, color: '#0891b2',
    cargar: () => import('../../components/juegos/ElAhorcado'),
  },
  {
    id: 'tren', area: 'castellano', nombre: 'El tren de las frases',
    descripcion: 'Engancha vagones con palabras y llévalos por el puente. Los enganches que no concuerdan se sueltan: «los perros come» no pasa.',
    // Los cinco tramos (lib/juegos/trenAjustes.ts, `TRAMOS_TREN`)
    tramos: TODOS, color: '#0369a1',
    cargar: () => import('../../components/juegos/ElTrenDeLasFrases'),
  },
  {
    id: 'monstruos', area: 'ingles', nombre: 'Monstruos glotones',
    descripcion: 'Cada monstruo tiene un antojo en inglés: poned en su plato todo lo que le gusta y nada más. Lo que no, lo escupe.',
    tramos: TODOS, color: '#7c3aed',
    cargar: () => import('../../components/juegos/MonstruosGlotones'),
  },
  {
    id: 'avion', area: 'ingles', nombre: 'El avión de las frases',
    descripcion: 'Pilotad la avioneta y coged los globos con palabras en el orden de la frase. Lo colgado ya no se quita: pensad antes de despegar.',
    // Los cinco tramos (lib/juegos/avionAjustes.ts, `TRAMOS_AVION`; ESO desde el 2-12-2026)
    tramos: TODOS, color: '#0284c7',
    cargar: () => import('../../components/juegos/ElAvionDeLasFrases'),
  },
  {
    id: 'cajon', area: 'ciencias', nombre: '¡Al cajón!',
    descripcion: 'Caen tarjetas en paracaídas y cada equipo las manda a su caja. En la tercera ronda cambia la regla con las mismas tarjetas.',
    tramos: TODOS, color: '#8b5cf6',
    cargar: () => import('../../components/juegos/AlCajon'),
  },
  {
    id: 'domino', area: 'ciencias', nombre: 'Efecto dominó',
    descripcion: 'Cada paso de un proceso o de una época es una ficha: ponedlas en orden y empujad. Si una falla, la cadena se para ahí.',
    // Los tramos con banco suficiente (lib/juegos/dominoAjustes.ts, `TRAMOS_DOMINO`): hoy, los cinco
    tramos: TODOS, color: '#b45309',
    cargar: () => import('../../components/juegos/EfectoDomino'),
  },
];

export const juegoPorId = (id: string): Juego | undefined => JUEGOS.find(j => j.id === id);

/** Si el juego sale en el área (la suya o una de `otrasAreas`). */
export const saleEn = (j: Juego, a: AreaJuego): boolean => j.area === a || !!j.otrasAreas?.includes(a);

/** Los tramos del juego en un área (o los suyos, con «Todas»). */
export const tramosDeJuego = (j: Juego, a: AreaJuego | 'todas'): readonly Tramo[] => (a === 'todas' ? j.tramos : j.tramosEn?.[a] ?? j.tramos);

/** Una tarjeta de la galería: un juego o un hueco «Próximamente» de su área, con cuántos juegos le faltan. */
export type TarjetaGaleria = { tipo: 'juego'; juego: Juego; area: AreaJuego } | { tipo: 'pronto'; area: AreaJuego; faltan: number };

/**
 * Lo que enseña la galería con el filtro de un área (o de todas): primero los juegos y, detrás, una tarjeta
 * «Próximamente» por cada área a la que le faltan juegos (con todas las áreas, una sola por área, para no llenar la
 * galería de huecos).
 */
export function tarjetasDeGaleria(filtro: AreaJuego | 'todas'): TarjetaGaleria[] {
  const areas = filtro === 'todas' ? AREAS.map(a => a.id) : [filtro];
  const juegos: TarjetaGaleria[] = [];
  const pronto: TarjetaGaleria[] = [];
  for (const a of areas) {
    // Con «Todas», cada juego una vez (en su área principal); con un área, también los que salen en ella
    const suyos = JUEGOS.filter(j => (filtro === 'todas' ? j.area === a : saleEn(j, a)));
    for (const j of suyos) juegos.push({ tipo: 'juego', juego: j, area: filtro === 'todas' ? j.area : a });
    const principales = JUEGOS.filter(j => j.area === a).length;
    if (principales < previstosEn(a)) pronto.push({ tipo: 'pronto', area: a, faltan: previstosEn(a) - principales });
  }
  return [...juegos, ...pronto];
}
