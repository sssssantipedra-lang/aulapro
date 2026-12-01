/**
 * Cómo se escribe el banco de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.12): un grupo por foco y tramo, con una
 * palabra por línea (`leerLinea` en `lib/juegos/puzlePiezas.ts`):
 *
 *   pie-zas @dibujo ! ~ [gemelas a mano] = Definición corta.
 *
 * - Las piezas, separadas por `-` (sílabas), `>` (detrás de un prefijo), `<` (delante de un sufijo) o `+` (entre las
 *   dos palabras de una compuesta). En valenciano, `col-le-gi` se une como «col·legi».
 * - `@id`: el dibujo del catálogo (`public/ilustraciones/`, `lib/juegos/dibujos.ts`).
 * - `!`: pieza maestra (la del centro del marco). `~`: anagrama (sin gemelas: solo decide la pista).
 * - `[…]`: gemelas escritas a mano, separadas por espacios: `im>` (prefijo), `<ista` (sufijo), `lava+` (palabra de
 *   una compuesta) o una sílaba (`ce`). Un sufijo con `*` lleva otro sentido en su glosa (`ero*`: lo que guarda algo).
 * - `= …`: la definición (12 palabras como mucho, sin la palabra), obligatoria si no hay dibujo y desde 5.º.
 */
import type { Tramo } from '../../tramos';
import type { LenguaPuzle } from '../../puzlePiezas';

export interface GrupoBanco {
  lengua: LenguaPuzle;
  tramo: Tramo;
  foco: string;
  palabras: string;
}
