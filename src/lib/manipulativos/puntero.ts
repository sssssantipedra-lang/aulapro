/**
 * De la posición de un dedo en la pantalla a las coordenadas de un dibujo SVG (7-12-2026, herramientas en ventana de
 * la pizarra). Se hace a mano con la caja del elemento, sin `getScreenCTM`: así vale también con el `zoom` del móvil
 * (`ESCALA_MOVIL`) y en las pruebas.
 */

export interface CajaPantalla { left: number; top: number; width: number; height: number }

/**
 * El punto en las coordenadas del `viewBox` (`vbW` × `vbH`, empezando en 0, 0) de un SVG que ocupa `caja` con
 * `preserveAspectRatio="xMidYMid meet"` (el dibujo, centrado y entero dentro de la caja).
 */
export function puntoEnDibujo(caja: CajaPantalla, clientX: number, clientY: number, vbW: number, vbH: number): { x: number; y: number } {
  if (caja.width <= 0 || caja.height <= 0 || vbW <= 0 || vbH <= 0) return { x: vbW / 2, y: vbH / 2 };
  const s = Math.min(caja.width / vbW, caja.height / vbH);
  const ox = (caja.width - vbW * s) / 2, oy = (caja.height - vbH * s) / 2;
  return { x: (clientX - caja.left - ox) / s, y: (clientY - caja.top - oy) / s };
}
