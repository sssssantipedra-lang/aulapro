/**
 * Contrato de las herramientas nuevas en ventana de «Pizarra y herramientas» (recta numérica, geoplano, balanza,
 * ejes de coordenadas…; ver `lib/manipulativos/tipos.ts`). Cada una es un componente que se pinta dentro de
 * `WidgetShell` (`pages/SecClassroom.tsx`) y guarda lo suyo con `usePersistido(claveDatos(uid, campo), …)`: se
 * borra al cerrar la ventana y al cargar una escena.
 *
 * Reglas de la pizarra que valen también aquí (`docs/PIZARRA.md`, «Aspecto»):
 *  - Sin tarjeta ni fondo propio: se dibuja sobre la pizarra. Tinta con `rgba(var(--pz-rgb), x)`, nunca blanco o
 *    negro fijos; `var(--pz-accent)` para el botón principal y `var(--pz-ac)` si el color de la herramienta va en un
 *    texto.
 *  - Ningún botón se llama solo «Cerrar», «GIRAR», «Dibujar sobre la pantalla» ni «Añadir Temporizador» (las pruebas
 *    los buscan como únicos).
 *  - Todo texto pasa por `t()`, con su inglés y su catalán.
 *  - Mide lo que le dan: la ventana puede ser pequeña o enorme (proyector). Mejor SVG con `viewBox` que píxeles fijos.
 */

import type { ComponentType, LazyExoticComponent } from 'react';
import type { Rect } from '../../../lib/pizarraAula';

export interface PropsHerramienta {
  /** El identificador de la ventana (`geoplano-2`…): prefijo de lo que guarda (`claveDatos(uid, campo)`). */
  uid: string;
  /** Si el fondo de la pizarra es claro u oscuro (los colores ya siguen a `--pz-rgb`; esto es por si hace falta más). */
  tono: 'claro' | 'oscuro';
}

export interface DefinicionHerramienta {
  /** Tipo de ventana, único entre todas las herramientas (también las de siempre). */
  id: string;
  /** Nombre en castellano (clave de `t`). */
  title: string;
  /** Icono de lucide-react. */
  Icono: ComponentType<{ size?: number }>;
  accent: string;
  /** Posición y tamaño de partida (medidas del ordenador, área útil de 1110 × 700). */
  rect: Rect;
  /** Tamaño mínimo. */
  min: { width: number; height: number };
  /** El componente, con `lazy` para que no pese hasta que se abre. */
  Componente: LazyExoticComponent<ComponentType<PropsHerramienta>> | ComponentType<PropsHerramienta>;
}
