/**
 * Los personajes de los juegos para la clase (30-11-2026). Base: tres hojas de sprites del dueño (personajes
 * originales vistos de lado, mirando a la derecha, con su ciclo de carrera y, algunos, un fotograma de acción). Se
 * recortaron celda a celda por la rejilla de la hoja, se les quitó el fondo dejando transparencia, se alinearon (misma
 * escala en todos sus fotogramas, los pies en la misma línea y la cabeza y el torso quietos al animar) y se escalaron
 * x2 con Lanczos sobre alfa premultiplicada y un enfoque suave. Es una base de baja resolución (unos 100 px por
 * fotograma en la hoja): si el dueño tiene los originales con más resolución, basta con sustituir las tiras
 * conservando el mismo número de fotogramas y actualizar aquí `ancho`, `alto` y `pies`.
 *
 * Cada animación es una tira WebP en `public/juegos/personajes/<id>/<animacion>.webp`: los fotogramas, todos del mismo
 * tamaño (`ancho` x `alto`), en una fila. Las tres animaciones de un personaje comparten lienzo, así que al pasar de una
 * a otra no salta de sitio.
 * - `carrera`: el ciclo que se repite en bucle.
 * - `quieto`: un fotograma, la pose parada.
 * - `accion`: celebración o poder (magia, salto, corte al aire, voltereta…); se juega una vez. **Nunca contra el otro
 *   equipo**: ningún fotograma apunta a nadie. No todos la tienen.
 * El nombre es la clave de `t()` (catalán e inglés en `i18n/tanda/juegos.ts`). `tipo` permite ofrecer solo animales y
 * criaturas, solo personas o mezcla. `pies` es la línea de los pies, en píxeles desde arriba del fotograma.
 *
 * Fuera, a propósito: el pistolero con rifle de la tercera hoja (un arma de fuego en una app escolar; pendiente de que
 * el dueño lo confirme), la bomba del mecánico y los disparos de la arquera (de ellos, solo la carrera y una pose).
 */

export type AnimacionPersonaje = 'carrera' | 'quieto' | 'accion';
export type TipoPersonaje = 'criatura' | 'persona';

export interface Animacion { fotogramas: number; fps: number }

export interface Personaje {
  id: string;
  /** En castellano; es la clave de `t()`. */
  nombre: string;
  /** «criatura»: animales, criaturas y el robot; «persona»: el resto. */
  tipo: TipoPersonaje;
  /** El color de equipo que le pega. */
  color: string;
  /** Tamaño de cada fotograma, en píxeles (el mismo en todas sus animaciones). */
  ancho: number;
  alto: number;
  /** La línea de los pies (el suelo), en píxeles desde arriba del fotograma. */
  pies: number;
  /**
   * Dónde apoya, en fracción del ancho del fotograma (mirando a la derecha): el centro de los pies en la carrera. Cada
   * dibujo ocupa su lienzo a su manera (con la cola, las alas o la estela detrás), así que el centro del fotograma no
   * es donde pisa: para ponerlo encima de un punto (el marcador de la recta) se usa esto.
   */
  ancla: number;
  /** Todos miran a la derecha; para el otro lado se voltea con CSS (`scaleX(-1)`). */
  miraDerecha: boolean;
  carrera: Animacion;
  quieto: Animacion;
  accion: Animacion | null;
}

export const PERSONAJES: readonly Personaje[] = [
  {
    id: 'dragon', nombre: 'Dragón', tipo: 'criatura', color: '#16a34a',
    ancho: 250, alto: 196, pies: 186, ancla: 0.435, miraDerecha: true,
    carrera: { fotogramas: 8, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: null,
  },
  {
    id: 'criatura', nombre: 'Criatura estelar', tipo: 'criatura', color: '#2563eb',
    ancho: 252, alto: 190, pies: 180, ancla: 0.508, miraDerecha: true,
    carrera: { fotogramas: 4, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 3, fps: 8 },
    // Acción: corre con energía y abre las alas sobre una ola.
  },
  {
    id: 'explorador', nombre: 'Explorador', tipo: 'persona', color: '#4d7c0f',
    ancho: 146, alto: 196, pies: 188, ancla: 0.459, miraDerecha: true,
    carrera: { fotogramas: 7, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: null,
  },
  {
    id: 'caballero', nombre: 'Caballero', tipo: 'persona', color: '#9f1239',
    ancho: 176, alto: 182, pies: 176, ancla: 0.527, miraDerecha: true,
    carrera: { fotogramas: 8, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: null,
  },
  {
    id: 'robot', nombre: 'Robot', tipo: 'criatura', color: '#0891b2',
    ancho: 214, alto: 170, pies: 164, ancla: 0.488, miraDerecha: true,
    carrera: { fotogramas: 6, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: turbo de energía en la rueda.
  },
  {
    id: 'zorro', nombre: 'Zorro de fuego', tipo: 'criatura', color: '#ea580c',
    ancho: 190, alto: 172, pies: 162, ancla: 0.608, miraDerecha: true,
    carrera: { fotogramas: 8, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: null,
  },
  {
    id: 'mago', nombre: 'Mago', tipo: 'persona', color: '#7c3aed',
    ancho: 194, alto: 184, pies: 176, ancla: 0.412, miraDerecha: true,
    carrera: { fotogramas: 2, fps: 6 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 3, fps: 8 },
    // Acción: magia que gira alrededor, con el bastón en alto.
  },
  {
    id: 'corredor', nombre: 'Corredor cibernético', tipo: 'persona', color: '#0d9488',
    ancho: 206, alto: 176, pies: 170, ancla: 0.721, miraDerecha: true,
    carrera: { fotogramas: 5, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: se agacha sobre la plataforma de luz.
  },
  {
    id: 'arquera', nombre: 'Arquera', tipo: 'persona', color: '#15803d',
    ancho: 196, alto: 182, pies: 174, ancla: 0.73, miraDerecha: true,
    carrera: { fotogramas: 2, fps: 6 }, quieto: { fotogramas: 1, fps: 1 }, accion: null,
  },
  {
    id: 'mecanico', nombre: 'Mecánico', tipo: 'persona', color: '#a16207',
    ancho: 158, alto: 190, pies: 182, ancla: 0.506, miraDerecha: true,
    carrera: { fotogramas: 6, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 1, fps: 1 },
    // Acción: se sube a una roca.
  },
  {
    id: 'samurai', nombre: 'Samurái', tipo: 'persona', color: '#be123c',
    ancho: 196, alto: 188, pies: 180, ancla: 0.459, miraDerecha: true,
    carrera: { fotogramas: 5, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: corte de espada al aire.
  },
  {
    id: 'grifo', nombre: 'Grifo', tipo: 'criatura', color: '#b45309',
    ancho: 214, alto: 194, pies: 184, ancla: 0.549, miraDerecha: true,
    carrera: { fotogramas: 6, fps: 12 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: se agazapa y salta.
  },
  {
    id: 'ninja', nombre: 'Ninja', tipo: 'persona', color: '#4338ca',
    ancho: 214, alto: 190, pies: 184, ancla: 0.187, miraDerecha: true,
    carrera: { fotogramas: 5, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: voltereta en el aire.
  },
  {
    id: 'luchador', nombre: 'Luchador de energía', tipo: 'persona', color: '#0e7490',
    ancho: 210, alto: 180, pies: 172, ancla: 0.564, miraDerecha: true,
    carrera: { fotogramas: 5, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 1, fps: 1 },
    // Acción: aterriza con un golpe de energía en el suelo.
  },
  {
    id: 'druida', nombre: 'Druida', tipo: 'persona', color: '#16a34a',
    ancho: 188, alto: 196, pies: 188, ancla: 0.444, miraDerecha: true,
    carrera: { fotogramas: 3, fps: 8 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 2, fps: 8 },
    // Acción: salta y alza el bastón.
  },
  {
    id: 'patinador', nombre: 'Patinador', tipo: 'persona', color: '#9333ea',
    ancho: 208, alto: 184, pies: 176, ancla: 0.486, miraDerecha: true,
    carrera: { fotogramas: 4, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 5, fps: 8 },
    // Acción: salto con giro del monopatín.
  },
  {
    id: 'lobo', nombre: 'Lobo de sombra', tipo: 'criatura', color: '#1e3a8a',
    ancho: 226, alto: 172, pies: 164, ancla: 0.496, miraDerecha: true,
    carrera: { fotogramas: 5, fps: 10 }, quieto: { fotogramas: 1, fps: 1 }, accion: { fotogramas: 3, fps: 8 },
    // Acción: salto con un brillo de sombra.
  },
];

export const personajePorId = (id: string): Personaje | undefined => PERSONAJES.find(p => p.id === id);

/** La ruta de una tira, relativa a la app (como los huecos de imagen de los juegos). */
export const rutaAnimacion = (id: string, anim: AnimacionPersonaje): string => `juegos/personajes/${id}/${anim}.webp`;

/** Los personajes de un tipo, o todos con «mezcla». */
export const personajesDeTipo = (tipo: TipoPersonaje | 'mezcla'): readonly Personaje[] =>
  tipo === 'mezcla' ? PERSONAJES : PERSONAJES.filter(p => p.tipo === tipo);

/** Las animaciones que tiene un personaje (la acción, solo si la tiene). */
export const animacionesDe = (p: Personaje): AnimacionPersonaje[] => (p.accion ? ['quieto', 'carrera', 'accion'] : ['quieto', 'carrera']);

const precargadas = new Set<string>();
/**
 * Pide al navegador las tiras de un personaje, para que al pasar de quieto a correr (o a la acción) no haya un hueco
 * mientras llega la imagen. Cada tira se pide una vez por sesión. La acción solo con `conAccion`: en la rejilla de
 * elegir solo corren, y la acción solo la usan los dos elegidos al celebrar.
 */
export function precargarPersonaje(id: string, conAccion = false) {
  const p = personajePorId(id);
  if (!p || typeof Image === 'undefined') return;
  for (const a of animacionesDe(p)) {
    if (a === 'accion' && !conAccion) continue;
    const src = rutaAnimacion(p.id, a);
    if (precargadas.has(src)) continue;
    precargadas.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
}

/**
 * Si el personaje celebra con su acción: solo si la acción tiene movimiento (dos fotogramas o más). Con un fotograma
 * (el mecánico sobre la roca, el luchador al aterrizar) se quedaba quieto en esa pose mientras el otro se encogía, y no
 * se entendía que celebraba: da saltitos, como los que no tienen acción.
 */
export const celebraConAccion = (p: Personaje): boolean => !!p.accion && p.accion.fotogramas > 1;
