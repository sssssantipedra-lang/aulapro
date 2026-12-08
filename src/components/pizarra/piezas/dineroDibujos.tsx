/**
 * Dibujos de las monedas y los billetes (7-12-2026; desde el 8-12-2026, con su imagen real, petición del dueño).
 *
 * - **Monedas:** la cara común de cada una (la del valor, igual en toda la zona del euro), de las imágenes que
 *   publica el Banco Central Europeo, recortada en círculo y con el fondo transparente. La Comisión Europea permite
 *   reproducir la cara común en imágenes planas (Comunicación 2001/C 318/03). Nunca la cara nacional.
 * - **Billetes:** el anverso de los «specimen» a 72 ppp que el BCE ofrece para descargar (la serie Europa; el de
 *   500 €, de la primera serie, el único que hay). Cumplen la Decisión BCE/2013/10 para reproducciones digitales:
 *   la palabra «SPECIMEN» cruzada, una sola cara y no más de 72 ppp al tamaño real. **No se quita la palabra, no se
 *   cambia la imagen por una de más resolución ni se recorta.**
 *
 * Las imágenes viven en `public/pizarra/dinero/` (no se piden a nadie) y las prepara
 * `scripts/pizarra/preparar-dinero.py`. Va aparte de `dinero.tsx` para que este archivo solo exporte componentes.
 */

import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  DIAMETRO_MONEDA, MEDIDA_BILLETE, COLORES_BILLETE, centDeMoneda, eurosDeBillete, metalesDe, urlBillete, urlMoneda,
} from '../../../lib/manipulativos/dinero';

const BASE = import.meta.env.BASE_URL;

export function DibujoMoneda({ pieza, seleccionada }: PropsDibujo) {
  const cent = centDeMoneda(pieza);
  const d = DIAMETRO_MONEDA[cent];
  const r = d / 2;
  const { aro } = metalesDe(cent);
  return (
    <g>
      {/* Sombra y fondo del metal: se ve algo mientras carga la imagen. */}
      <circle cx={1} cy={1.8} r={r - 0.5} fill="rgba(0,0,0,0.22)" />
      <circle r={r - 0.5} fill={aro.relleno} />
      <image href={`${BASE}${urlMoneda(cent)}`} x={-r} y={-r} width={d} height={d} preserveAspectRatio="xMidYMid meet" />
      {seleccionada && <circle r={r + 1.5} fill="none" stroke={aro.borde} strokeWidth={2.5} />}
    </g>
  );
}

export function DibujoBillete({ pieza, seleccionada }: PropsDibujo) {
  const euros = eurosDeBillete(pieza);
  const { ancho, alto } = MEDIDA_BILLETE[euros];
  const c = COLORES_BILLETE[euros];
  const x0 = -ancho / 2, y0 = -alto / 2;
  return (
    <g>
      <rect x={x0 + 1.5} y={y0 + 2.5} width={ancho} height={alto} rx={4} fill="rgba(0,0,0,0.18)" />
      <rect x={x0} y={y0} width={ancho} height={alto} rx={4} fill={c.fondo} />
      <image href={`${BASE}${urlBillete(euros)}`} x={x0} y={y0} width={ancho} height={alto} preserveAspectRatio="none" />
      <rect x={x0} y={y0} width={ancho} height={alto} rx={4} fill="none"
        stroke={c.franja} strokeWidth={seleccionada ? 3 : 1} strokeOpacity={seleccionada ? 1 : 0.5} />
    </g>
  );
}
