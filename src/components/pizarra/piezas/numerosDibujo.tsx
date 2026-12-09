/**
 * Dibujos de las piezas de «Números» (7-12-2026), en SVG y en coordenadas locales con el centro en (0, 0). Solo
 * componentes: las definiciones están en `numeros.tsx` (así `react-refresh` no se queja de un archivo que mezcla
 * componentes y constantes). Cada pieza lleva su color fijo, el contorno del mismo color más oscuro y el texto con un
 * contraste de 4,5:1 o más sobre su relleno.
 */

import type { ReactNode } from 'react';
import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  CUBITO, COLOR_CARA, COLOR_FICHA, COLOR_MB, COLOR_SIGNO, DIAMETRO_CONTADOR, FONDO_MILLAR,
  LADO_FICHA, UNIDAD_REGLETA, aclarar, contornoDe, datosContador, datosFicha, datosRegleta, datosSigno, letraFicha,
  textoSobre, textoValor,
} from '../../../lib/manipulativos/numeros';
import { useColoresRegleta } from '../../../lib/manipulativos/coloresRegleta';

/** Texto centrado en (x, y). */
export function Texto({ x = 0, y = 0, tam, color, children, peso = 700 }: {
  x?: number; y?: number; tam: number; color: string; children: ReactNode; peso?: number;
}) {
  return (
    <text
      x={x} y={y} fontSize={tam} fontWeight={peso} fill={color} textAnchor="middle" dominantBaseline="central"
      style={{ fontFamily: 'inherit', userSelect: 'none', fontVariantNumeric: 'tabular-nums' }}
    >{children}</text>
  );
}

/** Rectángulo centrado con sombra suave debajo (la sombra no depende del fondo: en el oscuro casi no se ve). */
function Caja({ ancho, alto, rx, relleno, grosor = 2 }: { ancho: number; alto: number; rx: number; relleno: string; grosor?: number }) {
  const x = -ancho / 2, y = -alto / 2;
  return (
    <>
      <rect x={x + 1.5} y={y + 2.5} width={ancho} height={alto} rx={rx} fill="rgba(0,0,0,0.16)" />
      <rect x={x} y={y} width={ancho} height={alto} rx={rx} fill={relleno} stroke={contornoDe(relleno)} strokeWidth={grosor} />
    </>
  );
}

export function DibujoFicha({ pieza }: PropsDibujo) {
  const { valor, blanca } = datosFicha(pieza.datos);
  const relleno = blanca ? COLOR_FICHA.blanca : valor < 0 ? COLOR_FICHA.negativo : COLOR_FICHA.positivo;
  const texto = textoValor(valor);
  return (
    <g>
      <Caja ancho={LADO_FICHA} alto={LADO_FICHA} rx={12} relleno={relleno} grosor={2.5} />
      <rect x={-LADO_FICHA / 2 + 5} y={-LADO_FICHA / 2 + 4} width={LADO_FICHA - 10} height={8} rx={4} fill="rgba(255,255,255,0.45)" />
      {!blanca && <Texto tam={letraFicha(texto)} color={textoSobre(relleno)}>{texto}</Texto>}
    </g>
  );
}

export function DibujoSigno({ pieza }: PropsDibujo) {
  const { signo } = datosSigno(pieza.datos);
  return (
    <g>
      <Caja ancho={LADO_FICHA} alto={LADO_FICHA} rx={32} relleno={COLOR_SIGNO} grosor={2.5} />
      <Texto tam={38} y={-1} color={textoSobre(COLOR_SIGNO)}>{signo}</Texto>
    </g>
  );
}

export function DibujoRegleta({ pieza }: PropsDibujo) {
  const { n, numero } = datosRegleta(pieza.datos);
  const relleno = useColoresRegleta()[n];
  const ancho = UNIDAD_REGLETA * n, alto = UNIDAD_REGLETA;
  const borde = contornoDe(relleno);
  return (
    <g>
      <Caja ancho={ancho} alto={alto} rx={5} relleno={relleno} />
      {/* Brillo de arriba: da volumen y deja ver la regleta negra sobre el fondo oscuro. */}
      <rect x={-ancho / 2 + 3} y={-alto / 2 + 3} width={ancho - 6} height={6} rx={3} fill="rgba(255,255,255,0.28)" />
      {Array.from({ length: n - 1 }, (_, k) => {
        const x = -ancho / 2 + UNIDAD_REGLETA * (k + 1);
        return <line key={k} x1={x} x2={x} y1={-alto / 2 + 5} y2={alto / 2 - 5} stroke={borde} strokeOpacity={0.35} strokeWidth={1.5} />;
      })}
      {numero && <Texto tam={22} color={textoSobre(relleno)}>{n}</Texto>}
    </g>
  );
}

/** Cuadrícula de `filas` × `cols` cubitos dentro de un rectángulo con su esquina en (x, y). */
function Cuadricula({ x, y, cols, filas, color }: { x: number; y: number; cols: number; filas: number; color: string }) {
  const lineas: ReactNode[] = [];
  for (let c = 1; c < cols; c++) {
    lineas.push(<line key={`c${c}`} x1={x + c * CUBITO} x2={x + c * CUBITO} y1={y} y2={y + filas * CUBITO} />);
  }
  for (let f = 1; f < filas; f++) {
    lineas.push(<line key={`f${f}`} x1={x} x2={x + cols * CUBITO} y1={y + f * CUBITO} y2={y + f * CUBITO} />);
  }
  return <g stroke={color} strokeOpacity={0.45} strokeWidth={1}>{lineas}</g>;
}

function DibujoPlano({ cols, filas, relleno }: { cols: number; filas: number; relleno: string }) {
  const ancho = cols * CUBITO, alto = filas * CUBITO;
  return (
    <g>
      <Caja ancho={ancho} alto={alto} rx={3} relleno={relleno} grosor={1.8} />
      <Cuadricula x={-ancho / 2} y={-alto / 2} cols={cols} filas={filas} color={contornoDe(relleno)} />
    </g>
  );
}

export function DibujoUnidad() {
  const relleno = COLOR_MB.unidad;
  return (
    <g>
      <Caja ancho={CUBITO} alto={CUBITO} rx={3} relleno={relleno} grosor={1.8} />
      <rect x={-CUBITO / 2 + 3} y={-CUBITO / 2 + 3} width={CUBITO - 6} height={4} rx={2} fill="rgba(255,255,255,0.4)" />
    </g>
  );
}

export const DibujoDecena = () => <DibujoPlano cols={10} filas={1} relleno={COLOR_MB.decena} />;
export const DibujoCentena = () => <DibujoPlano cols={10} filas={10} relleno={COLOR_MB.centena} />;

/** El millar: un cubo en perspectiva caballera, con la cara de delante, la de arriba (más clara) y la lateral (más oscura). */
export function DibujoMillar() {
  const L = CUBITO * 10, f = FONDO_MILLAR, w = (L + f) / 2;
  const relleno = COLOR_MB.millar;
  const borde = contornoDe(relleno);
  const x0 = -w, y0 = -w + f; // esquina de arriba a la izquierda de la cara de delante
  const arriba = `${x0},${y0} ${x0 + f},${y0 - f} ${x0 + L + f},${y0 - f} ${x0 + L},${y0}`;
  const lado = `${x0 + L},${y0} ${x0 + L + f},${y0 - f} ${x0 + L + f},${y0 + L - f} ${x0 + L},${y0 + L}`;
  const d = f / 10;
  const lineasArriba: ReactNode[] = [];
  const lineasLado: ReactNode[] = [];
  for (let k = 1; k < 10; k++) {
    lineasArriba.push(<line key={`a${k}`} x1={x0 + k * CUBITO} y1={y0} x2={x0 + k * CUBITO + f} y2={y0 - f} />);
    lineasArriba.push(<line key={`b${k}`} x1={x0 + k * d} y1={y0 - k * d} x2={x0 + L + k * d} y2={y0 - k * d} />);
    lineasLado.push(<line key={`c${k}`} x1={x0 + L} y1={y0 + k * CUBITO} x2={x0 + L + f} y2={y0 + k * CUBITO - f} />);
    lineasLado.push(<line key={`d${k}`} x1={x0 + L + k * d} y1={y0 - k * d} x2={x0 + L + k * d} y2={y0 + L - k * d} />);
  }
  return (
    <g strokeLinejoin="round">
      <polygon points={`${x0 + 2},${y0 + 3} ${x0 + f + 2},${y0 - f + 3} ${x0 + L + f + 2},${y0 - f + 3} ${x0 + L + f + 2},${y0 + L - f + 3} ${x0 + L + 2},${y0 + L + 3} ${x0 + 2},${y0 + L + 3}`} fill="rgba(0,0,0,0.16)" />
      <rect x={x0} y={y0} width={L} height={L} fill={relleno} stroke={borde} strokeWidth={1.8} />
      <Cuadricula x={x0} y={y0} cols={10} filas={10} color={borde} />
      <polygon points={arriba} fill={aclarar(relleno, 0.3)} stroke={borde} strokeWidth={1.8} />
      <polygon points={lado} fill={contornoDe(aclarar(relleno, 0.25))} stroke={borde} strokeWidth={1.8} />
      <g stroke={borde} strokeOpacity={0.45} strokeWidth={1}>{lineasArriba}{lineasLado}</g>
    </g>
  );
}

export function DibujoContador({ pieza }: PropsDibujo) {
  const { cara, signo } = datosContador(pieza.datos);
  const relleno = COLOR_CARA[cara];
  const r = DIAMETRO_CONTADOR / 2;
  const borde = contornoDe(relleno);
  return (
    <g>
      <circle cx={1.5} cy={2.5} r={r} fill="rgba(0,0,0,0.16)" />
      <circle r={r} fill={relleno} stroke={borde} strokeWidth={2} />
      {/* El aro interior distingue las caras también sin ver el color: la roja lo lleva doble. */}
      <circle r={r - 6} fill="none" stroke={borde} strokeOpacity={0.5} strokeWidth={1.5} />
      {cara === 'roja' && !signo && <circle r={r - 10} fill="none" stroke={borde} strokeOpacity={0.5} strokeWidth={1.5} />}
      {signo && <Texto tam={24} y={-1} color={textoSobre(relleno)}>{cara === 'roja' ? '−' : '+'}</Texto>}
    </g>
  );
}
