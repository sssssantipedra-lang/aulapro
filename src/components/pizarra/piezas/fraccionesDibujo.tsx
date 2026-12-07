/**
 * Dibujos de las piezas de «Fracciones» (7-12-2026): barras y porciones de círculo, en SVG y con el centro de la
 * pieza en (0, 0). En la porción, (0, 0) es el centro del círculo (ver `lib/manipulativos/fracciones.ts`). Solo
 * componentes: las definiciones están en `fracciones.tsx`.
 */

import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  ALTO_BARRA, COLOR_FRACCION, anchoBarra, anchoEtiquetaSector, caminoSector, datosFraccion, etiquetaDe,
  letraQueCabe, sitioEtiquetaSector, type Etiqueta,
} from '../../../lib/manipulativos/fracciones';
import { contornoDe, textoSobre } from '../../../lib/manipulativos/numeros';
import { Texto } from './numerosDibujo';

/** Una fracción escrita como en el cuaderno: numerador arriba, raya horizontal y denominador abajo. */
export function TextoFraccion({ x = 0, y = 0, num, den, tam, color }: {
  x?: number; y?: number; num: number; den: number; tam: number; color: string;
}) {
  const cifras = Math.max(String(num).length, String(den).length);
  const raya = cifras * tam * 0.62 + 6;
  return (
    <g>
      <Texto x={x} y={y - tam * 0.62} tam={tam} color={color}>{num}</Texto>
      <line x1={x - raya / 2} x2={x + raya / 2} y1={y} y2={y} stroke={color} strokeWidth={Math.max(1.5, tam / 9)} strokeLinecap="round" />
      <Texto x={x} y={y + tam * 0.66} tam={tam} color={color}>{den}</Texto>
    </g>
  );
}

/** La etiqueta de una pieza de fracción, que quepa en `ancho` y en `alto`. */
function EtiquetaFraccion({ etiqueta, ancho, alto, color, x = 0, y = 0 }: {
  etiqueta: Etiqueta; ancho: number; alto: number; color: string; x?: number; y?: number;
}) {
  if (!etiqueta) return null;
  if (etiqueta.clase === 'texto') {
    const tam = Math.min(alto * 0.5, letraQueCabe(etiqueta.texto.length, ancho, 22));
    return <Texto x={x} y={y} tam={tam} color={color}>{etiqueta.texto}</Texto>;
  }
  const cifras = Math.max(String(etiqueta.num).length, String(etiqueta.den).length);
  // Dos líneas de texto y la raya: unas 2,4 veces la letra de alto.
  const tam = Math.min((alto - 4) / 2.4, letraQueCabe(cifras, ancho, 22));
  return <TextoFraccion x={x} y={y} num={etiqueta.num} den={etiqueta.den} tam={tam} color={color} />;
}

export function DibujoBarra({ pieza, lang }: PropsDibujo) {
  const { den, modo } = datosFraccion(pieza.datos);
  const relleno = COLOR_FRACCION[den];
  const ancho = anchoBarra(den), alto = ALTO_BARRA;
  return (
    <g>
      <rect x={-ancho / 2 + 1.5} y={-alto / 2 + 2.5} width={ancho} height={alto} rx={4} fill="rgba(0,0,0,0.16)" />
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={4} fill={relleno} stroke={contornoDe(relleno)} strokeWidth={2} />
      <rect x={-ancho / 2 + 3} y={-alto / 2 + 3} width={Math.max(0, ancho - 6)} height={5} rx={2.5} fill="rgba(255,255,255,0.25)" />
      <EtiquetaFraccion etiqueta={etiquetaDe(1, den, modo, lang)} ancho={ancho} alto={alto} color={textoSobre(relleno)} />
    </g>
  );
}

export function DibujoSector({ pieza, lang }: PropsDibujo) {
  const { den, modo } = datosFraccion(pieza.datos);
  const relleno = COLOR_FRACCION[den];
  const d = caminoSector(den);
  const { x, y } = sitioEtiquetaSector(den);
  const ancho = anchoEtiquetaSector(den);
  return (
    <g strokeLinejoin="round">
      <path d={d} transform="translate(1.5 2.5)" fill="rgba(0,0,0,0.16)" />
      <path d={d} fill={relleno} stroke={contornoDe(relleno)} strokeWidth={2} />
      {/* La etiqueta se gira al revés que la pieza para que se lea derecha esté donde esté la porción. */}
      <g transform={`rotate(${-pieza.rot} ${x} ${y})`}>
        <EtiquetaFraccion etiqueta={etiquetaDe(1, den, modo, lang)} ancho={ancho} alto={den === 1 ? 80 : Math.min(60, ancho * 1.3)} color={textoSobre(relleno)} x={x} y={y} />
      </g>
    </g>
  );
}
