/**
 * Los dibujos de «¡Al cajón!» (docs/JUEGOS.md, «Huecos de imagen»): dónde busca el juego los del dueño y los colores
 * de los paracaídas. Los componentes que los pintan están en `components/juegos/CajonPiezas.tsx`.
 */
import type { EjemplarBanco } from './bancos/ciencias/tipos';

/** Un hueco del juego: portada, fondos, caja, paracaídas y balanza. */
export const HUECO_CAJON = (n: string) => `juegos/cajon/${n}.webp`;
/** Los dibujos de ejemplares que no están en el catálogo, compartidos con «Efecto dominó». */
export const HUECO_CIENCIAS = (id: string) => `juegos/ciencias/${id}.webp`;

/** Un id del catálogo de la app («ani-vaca»); lo demás es un emoji. */
export const esCatalogo = (s: string) => /^[a-z]{3}-[a-z0-9-]+$/.test(s);

/** Si el ejemplar tiene algún dibujo (si no, su tarjeta es de texto, salvo que el dueño dibuje su hueco). */
export const tieneDibujo = (e: EjemplarBanco): boolean => !!e.imagen;

/** Los colores de los paracaídas, uno por tarjeta, y el giro de tono para teñir el dibujo del dueño. */
export const COLORES_PARACAIDAS = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#a855f7', '#ec4899'];
export const TONOS_PARACAIDAS = [0, 40, 120, 185, 270, 320];
