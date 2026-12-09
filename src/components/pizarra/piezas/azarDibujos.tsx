/**
 * Dibujos de la moneda de cara o cruz, los dados y las fichas de dominó (7-12-2026). Va aparte de `azar.tsx` para
 * que este archivo solo exporte componentes (fast refresh de Vite).
 *
 * Cada lanzamiento sube `datos.tiradas`: el grupo de dentro cambia de `key` y la animación corta de
 * `estilos/manipAzar.css` vuelve a empezar (sin ella con «reducir movimiento»).
 */

import '../../../estilos/manipAzar.css';
import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  COLOR_MONEDA_AZAR, COLORES_DADO, COLOR_DOMINO, type CarasDado,
  carasDe, ladoDado, ladoDe, posicionesPuntos, puntosDomino, valorDado,
  contornoDado, DIAMETRO_MONEDA_AZAR, MEDIDA_DOMINO,
} from '../../../lib/manipulativos/azar';

function tiradas(d: PropsDibujo['pieza']['datos']): number {
  const n = Number(d?.tiradas);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

/** Los puntos de 0 a 6 en una casilla de lado `l` centrada en (cx, cy). */
function puntos(n: number, cx: number, cy: number, l: number, color: string) {
  const sep = l * 0.3, r = l * 0.09;
  return posicionesPuntos(n).map((p, i) => (
    <circle key={i} cx={cx + p.x * sep} cy={cy + p.y * sep} r={r} fill={color} />
  ));
}

export function DibujoMonedaAzar({ pieza, t, seleccionada }: PropsDibujo) {
  const c = COLOR_MONEDA_AZAR;
  const r = DIAMETRO_MONEDA_AZAR / 2;
  const lado = ladoDe(pieza);
  const n = tiradas(pieza.datos);
  return (
    <g>
      <g key={n} className={n > 0 ? 'mpz-tirada-moneda' : undefined}>
        <circle r={r - 1} fill={c.relleno} stroke={c.contorno} strokeWidth={seleccionada ? 3.5 : 2.5} />
        <circle r={r - 7} fill="none" stroke={c.contorno} strokeWidth={1.2} strokeDasharray="2 3" opacity={0.7} />
        {lado === 'cara' ? (
          // Una cara sonriente, sencilla y propia.
          <g transform="translate(0,-8)">
            <circle r={21} fill="none" stroke={c.texto} strokeWidth={3} />
            <circle cx={-7.5} cy={-5} r={3} fill={c.texto} />
            <circle cx={7.5} cy={-5} r={3} fill={c.texto} />
            <path d="M -10 6 Q 0 15 10 6" fill="none" stroke={c.texto} strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : (
          // Una cruz de brazos anchos, la marca de siempre de la otra cara.
          <g transform="translate(0,-8)">
            <path
              d="M -6 -22 H 6 V -6 H 22 V 6 H 6 V 22 H -6 V 6 H -22 V -6 H -6 Z"
              fill={c.texto} stroke={c.texto} strokeWidth={1} strokeLinejoin="round"
            />
          </g>
        )}
        <text
          x={0} y={r - 19} textAnchor="middle" dominantBaseline="central"
          fontSize={15} fontWeight={800} fill={c.texto} style={{ fontFamily: 'inherit' }}
        >
          {lado === 'cara' ? t('Cara@@moneda') : t('Cruz@@moneda')}
        </text>
      </g>
    </g>
  );
}

function puntosDe(pts: { x: number; y: number }[]): string {
  return pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

/** Las aristas de dentro, para que el poliédrico se lea como un sólido y no como una figura plana. */
function aristas(c: CarasDado, l: number) {
  const h = l / 2;
  switch (c) {
    case 8: return [`M ${-h * 0.86} 0 L ${h * 0.86} 0`];
    case 10: return [`M ${-h * 0.8} ${-h * 0.12} L 0 ${h * 0.3} L ${h * 0.8} ${-h * 0.12}`, `M 0 ${h * 0.3} L 0 ${h * 0.95}`];
    case 12: return [];
    case 20: return [`M 0 ${-h * 0.95} L ${-h * 0.78} ${h * 0.5} L ${h * 0.78} ${h * 0.5} Z`];
    default: return [];
  }
}

export function DibujoDado({ pieza, seleccionada }: PropsDibujo) {
  const caras = carasDe(pieza);
  const valor = valorDado(pieza);
  const c = COLORES_DADO[caras];
  const l = ladoDado(caras);
  const n = tiradas(pieza.datos);
  const ancho = seleccionada ? 3.5 : 2.5;
  // El 6 y el 9 llevan una rayita debajo, como en los dados de verdad, para no confundirlos.
  const subrayar = caras >= 8 && (valor === 6 || valor === 9);
  const yTexto = caras === 4 ? l * 0.12 : caras === 20 ? l * 0.075 : 0;
  const letra = caras === 4 ? 30 : caras === 20 ? 28 : 36;
  return (
    <g>
      <g key={n} className={n > 0 ? 'mpz-tirada-dado' : undefined}>
        {caras === 6 ? (
          <>
            <rect x={-l / 2 + 1} y={-l / 2 + 1} width={l - 2} height={l - 2} rx={l * 0.17}
              fill={c.relleno} stroke={c.contorno} strokeWidth={ancho} />
            {puntos(valor, 0, 0, l, c.texto)}
          </>
        ) : (
          <>
            <polygon points={puntosDe(contornoDado(caras))} fill={c.relleno} stroke={c.contorno}
              strokeWidth={ancho} strokeLinejoin="round" />
            {aristas(caras, l).map((d, i) => (
              <path key={i} d={d} fill="none" stroke={c.contorno} strokeWidth={1.2} opacity={0.55} strokeLinejoin="round" />
            ))}
            <text x={0} y={yTexto} textAnchor="middle" dominantBaseline="central"
              fontSize={letra} fontWeight={800} fill={c.texto} style={{ fontFamily: 'inherit' }}>
              {valor}
            </text>
            {subrayar && (
              <rect x={-9} y={yTexto + letra * 0.42} width={18} height={3} rx={1.5} fill={c.texto} />
            )}
          </>
        )}
      </g>
    </g>
  );
}

export function DibujoDomino({ pieza, seleccionada }: PropsDibujo) {
  const { a, b } = puntosDomino(pieza);
  const c = COLOR_DOMINO;
  const { ancho, alto } = MEDIDA_DOMINO;
  const l = ancho - 12;
  return (
    <g>
      <rect x={-ancho / 2 + 1} y={-alto / 2 + 1} width={ancho - 2} height={alto - 2} rx={10}
        fill={c.relleno} stroke={c.contorno} strokeWidth={seleccionada ? 3.5 : 2.5} />
      <line x1={-ancho / 2 + 10} y1={0} x2={ancho / 2 - 10} y2={0} stroke={c.contorno} strokeWidth={2} />
      <circle r={3.5} fill={c.contorno} />
      {puntos(a, 0, -alto / 4, l, c.texto)}
      {puntos(b, 0, alto / 4, l, c.texto)}
    </g>
  );
}
