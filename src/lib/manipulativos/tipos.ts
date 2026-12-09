/**
 * Manipulativos de «Pizarra y herramientas» (petición del dueño, 7-12-2026: «entra en Polypad… integremos esas cosas
 * en nuestra pizarra digital y organicemos los recursos con un menú en la parte lateral derecha desplegable, con el
 * que se pueda añadir o retirar cosas»). De Polypad se toman solo ideas de lo que hace una mesa de manipulativos: no
 * hay código, dibujos ni textos suyos.
 *
 * Hay dos clases de recurso:
 *  - **Piezas libres** (`Pieza`): se ponen sobre la pizarra tantas como se quiera, se arrastran, giran, voltean,
 *    duplican y encajan (regletas, bloques de base 10, barras y círculos de fracciones, bloques de patrón, tangram,
 *    regla, transportador, fichas de álgebra, monedas y billetes…). Viven en una capa propia entre el dibujo y las
 *    ventanas (`components/pizarra/CapaPiezas.tsx`) y su lógica es pura (`lib/manipulativos/piezas.ts`).
 *  - **Herramientas en ventana** (las de siempre, temporizador o ruleta, y las nuevas: recta numérica, geoplano,
 *    balanza, ejes…): una ventana con su estado, como las demás (`components/live/herramientas/`).
 *
 * El menú lateral derecho (`components/pizarra/PanelRecursos.tsx`) enseña las dos clases juntas, por categorías
 * (`ElementoRecurso`). Este archivo es el contrato entre las piezas: no lleva lógica.
 */

import type { ComponentType, ReactNode } from 'react';

/* ── Piezas libres ── */

/** Un punto en coordenadas de la pizarra (medidas del ordenador; en el móvil se dibujan a `ESCALA_MOVIL`). */
export interface Punto { x: number; y: number }

/** Lo que puede guardar una pieza en `datos`: solo valores simples, para poder validarlo y guardarlo en JSON. */
export type ValorDato = string | number | boolean;

/**
 * Una pieza puesta en la pizarra. `x` e `y` son su **centro**, en las medidas del ordenador (como `Rect` de las
 * ventanas); `rot`, el giro en grados (0 a 359, en el sentido de las agujas del reloj); `volteada`, si está dada la
 * vuelta en horizontal (espejo), antes de girar. Lo que distingue una pieza de otra del mismo tipo (el valor de
 * una ficha, la fracción de una barra, el número de lados) va en `datos`.
 */
export interface Pieza {
  id: string;
  tipo: string;
  x: number;
  y: number;
  rot: number;
  volteada?: boolean;
  /** Índice en `colores` de su definición; sin él, el de partida. */
  color?: number;
  datos?: Record<string, ValorDato>;
  /** Bloqueada (9-12-2026, como en Canva): no se mueve, no gira, no se voltea ni se borra hasta desbloquearla. */
  bloqueada?: boolean;
}

/** Medidas de una pieza sin girar, en las medidas del ordenador. */
export interface Tam { ancho: number; alto: number }

/** Lo que recibe el dibujo de una pieza. */
export interface PropsDibujo {
  pieza: Pieza;
  /** Para los textos que se ven dentro (una etiqueta, «x²»…). */
  t: (clave: string, vars?: Record<string, string | number>) => string;
  /** El idioma de la app, para escribir decimales con coma o punto. */
  lang: 'es' | 'en' | 'ca';
  seleccionada: boolean;
}

/** Algo que se puede hacer con una pieza desde su barra (además de girar, voltear, duplicar, color y borrar). */
export interface AccionPieza {
  id: string;
  /** Clave en castellano para `t`; es lo que dice el botón (aria-label y title). */
  nombre: string;
  icono: ComponentType<{ size?: number }>;
  /** Si se ofrece para esta pieza, con todas las de la pizarra delante (p. ej. «Agrupar» solo si hay diez). */
  visible?: (p: Pieza, todas: readonly Pieza[]) => boolean;
  /**
   * Devuelve la lista entera de piezas después de la acción. `nuevoId()` da identificadores libres para las piezas
   * que se creen. Debe ser pura: la capa la apunta en el historial para poder deshacerla.
   */
  aplicar: (p: Pieza, todas: readonly Pieza[], ctx: { nuevoId: () => string }) => Pieza[];
}

/** Cómo encaja una pieza con las de alrededor al soltarla (con el imán encendido). */
export type Encaje =
  /** Lados con lados: rectángulos (regletas, bloques de base 10, barras de fracción, fichas). */
  | 'bordes'
  /** Vértice con vértice y lado con lado: polígonos (bloques de patrón, tangram, pentominós). */
  | 'vertices'
  /** Centro con centro y lado con lado del sector: círculos de fracciones. */
  | 'sector'
  | 'ninguno';

/**
 * La definición de un tipo de pieza: cómo se dibuja, cuánto mide, su contorno (para encajar y para saber si se ha
 * tocado), sus colores y sus acciones propias. Cada familia (números, fracciones, geometría…) exporta las suyas.
 */
export interface DefinicionPieza {
  tipo: string;
  /** Nombre en castellano (clave de `t`), p. ej. «Regleta». */
  nombre: string;
  /** Nombre accesible de una pieza concreta, p. ej. «Regleta de 7» o «Barra de 1/4». */
  etiqueta: (p: Pieza, t: PropsDibujo['t']) => string;
  tam: (p: Pieza) => Tam;
  /**
   * Contorno sin girar ni voltear, en coordenadas locales con el centro en (0, 0) y el eje y hacia abajo. Un
   * rectángulo da sus cuatro esquinas; un sector, su arco aproximado por puntos.
   */
  contorno: (p: Pieza) => Punto[];
  /** El dibujo, en SVG, en esas coordenadas locales (centro en 0, 0); la capa lo gira, lo voltea y lo coloca. */
  Dibujo: ComponentType<PropsDibujo>;
  /**
   * Un ajuste propio de todas las piezas de este tipo que se abre desde la barra (8-12-2026: los colores de las
   * regletas). `nombre` es la clave en castellano del botón; `Panel` recibe las piezas elegidas.
   */
  personalizar?: { nombre: string; Panel: ComponentType<{ t: PropsDibujo['t']; piezas: readonly Pieza[] }> };
  /** Colores que se pueden elegir (hex). Sin ellos, la pieza no ofrece «Color». */
  colores?: readonly string[];
  encaje: Encaje;
  /** Cuánto gira cada toque de «Girar» (grados). Por defecto, 15. */
  pasoGiro?: number;
  /** Si tiene sentido darle la vuelta (un paralelogramo sí; un cuadrado, no). Por defecto, no. */
  volteable?: boolean;
  /** Acciones propias. */
  acciones?: readonly AccionPieza[];
  /**
   * Valida y completa `datos` al leer lo guardado: descarta lo que no sirve y pone lo que falta. Sin ella, la pieza
   * no lleva datos.
   */
  datosValidos?: (datos: Record<string, ValorDato> | undefined) => Record<string, ValorDato> | undefined;
}

/** Una pieza que crea un recurso del menú, colocada respecto al punto donde se suelta (`dx`, `dy`). */
export interface PiezaNueva {
  tipo: string;
  dx: number;
  dy: number;
  rot?: number;
  volteada?: boolean;
  color?: number;
  datos?: Record<string, ValorDato>;
}

/* ── El menú lateral ── */

/** Las categorías del menú lateral, en este orden. */
export const CATEGORIAS = [
  'tiempo', 'clase', 'participacion', 'utilidades',
  'numeros', 'fracciones', 'geometria', 'medida', 'algebra', 'azar', 'dinero',
  'proyectar',
] as const;
export type Categoria = typeof CATEGORIAS[number];

/** Qué hace un recurso del menú al añadirlo. */
export type QueAnade =
  /** Abre una ventana de ese tipo (el identificador de `APPS` o de las herramientas nuevas). */
  | { clase: 'ventana'; tipo: string }
  /** Pone una o varias piezas libres (un juego de tangram son siete). */
  | { clase: 'piezas'; piezas: readonly PiezaNueva[] }
  /** Abre algo que no se queda en la pizarra: proyectar una ficha o los juegos. */
  | { clase: 'accion'; accion: 'reto' | 'juegos' };

/** Un recurso del menú lateral. */
export interface ElementoRecurso {
  /** Único en todo el menú. Para una ventana, su tipo; para piezas, `p:<algo>`. */
  id: string;
  categoria: Categoria;
  /** Clave en castellano para `t`. */
  nombre: string;
  /** Una línea que dice para qué sirve (clave en castellano para `t`). */
  descripcion: string;
  icono: ReactNode;
  /** Color del icono. */
  acento: string;
  /** Más palabras para el buscador, en castellano (se buscan también traducidas si están en el diccionario). */
  palabras?: readonly string[];
  que: QueAnade;
}
