/**
 * Dibujo de los instrumentos de Medida (7-12-2026): regla, transportador, escuadra, cartabón y ángulo. Va aparte de
 * `medida.tsx` para que este archivo solo exporte componentes (fast refresh de Vite).
 *
 * Los instrumentos son translúcidos, como los de plástico del aula: un relleno claro al 72 % que deja ver lo de
 * debajo y, encima, marcas y números oscuros fijos. Sobre ese relleno el contraste es siempre alto, esté la pizarra
 * clara u oscura, y el contorno gris oscuro los recorta sobre los dos fondos.
 */

import type { ReactNode } from 'react';
import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  tamRegla, largoRegla, marcasRegla, ALTO_REGLA, tamTransportador, centroTransportador, puntoTransportador,
  marcasTransportador, RADIO_TRANSPORTADOR, BASE_TRANSPORTADOR, verticesEscuadra, verticesCartabon, huecoInterior,
  marcasCateto, CATETO_ESCUADRA, CATETO_CARTABON, gradosValidos, puntoAngulo, sectorSvg, RAYO_ANGULO, claseDeAngulo,
} from '../../../lib/manipulativos/medida';
import { puntosSvg } from '../../../lib/manipulativos/geometriaPiezas';
import type { Punto } from '../../../lib/manipulativos/tipos';

const TINTA = '#1f2937';
const CONTORNO = '#475569';
const OPACIDAD = 0.72;
const LETRA = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Un texto que no sale en espejo cuando la pieza está volteada (la capa voltea el dibujo entero). */
function Texto({ x, y, volteada, children, size = 12, color = TINTA, peso = 600, giro = 0 }: {
  x: number; y: number; volteada?: boolean; children: ReactNode; size?: number; color?: string; peso?: number; giro?: number;
}) {
  const t = `translate(${r(x)},${r(y)})${giro ? ` rotate(${r(giro)})` : ''}${volteada ? ' scale(-1,1)' : ''}`;
  return (
    <text
      transform={t} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={peso}
      fill={color} fontFamily={LETRA} style={{ userSelect: 'none' }}
    >{children}</text>
  );
}

const r = (n: number) => Math.round(n * 100) / 100;

export function DibujoRegla({ pieza, seleccionada }: PropsDibujo) {
  const cm = largoRegla(pieza.datos?.cm);
  const { ancho } = tamRegla(cm);
  const arriba = -ALTO_REGLA / 2;
  return (
    <g>
      <rect
        x={-ancho / 2} y={arriba} width={ancho} height={ALTO_REGLA} rx={6}
        fill="#fffbea" fillOpacity={OPACIDAD} stroke={CONTORNO} strokeWidth={seleccionada ? 2.5 : 1.5}
      />
      {marcasRegla(cm).map(m => (
        <line
          key={m.x} x1={m.x} y1={arriba} x2={m.x} y2={arriba + m.largo}
          stroke={TINTA} strokeWidth={m.numero !== undefined ? 1.4 : 0.8}
        />
      ))}
      {marcasRegla(cm).filter(m => m.numero !== undefined).map(m => (
        <Texto key={`n${m.x}`} x={m.x} y={arriba + 34} size={12}>{m.numero}</Texto>
      ))}
      <Texto x={ancho / 2 - 18} y={ALTO_REGLA / 2 - 11} size={11} peso={500} color="#475569">cm</Texto>
    </g>
  );
}

export function DibujoTransportador({ seleccionada }: PropsDibujo) {
  const t = tamTransportador();
  const c = centroTransportador();
  const R = RADIO_TRANSPORTADOR;
  const abajo = t.alto / 2;
  const contorno = `M${-t.ancho / 2},${abajo} L${t.ancho / 2},${abajo} L${t.ancho / 2},${c.y} L${R},${c.y} A${R},${R} 0 0 0 ${-R},${c.y} L${-t.ancho / 2},${c.y} Z`;
  const interior = R - 62;
  const pi = (g: number, radio: number) => puntoTransportador(g, radio);
  return (
    <g>
      <path d={contorno} fill="#eef6ff" fillOpacity={OPACIDAD} stroke={CONTORNO} strokeWidth={seleccionada ? 2.5 : 1.5} strokeLinejoin="round" />
      {/* El arco de dentro, que separa la escala de la ventana del centro. */}
      <path
        d={`M${interior},${c.y} A${interior},${interior} 0 0 0 ${-interior},${c.y}`}
        fill="none" stroke={CONTORNO} strokeWidth={1} strokeOpacity={0.6}
      />
      {marcasTransportador().map(m => {
        const a = pi(m.grados, R), b = pi(m.grados, R - m.largo);
        return <line key={m.grados} x1={r(a.x)} y1={r(a.y)} x2={r(b.x)} y2={r(b.y)} stroke={TINTA} strokeWidth={m.fuera !== undefined ? 1.3 : 0.7} />;
      })}
      {marcasTransportador().filter(m => m.fuera !== undefined).map(m => {
        const f = pi(m.grados, R - 29), d = pi(m.grados, R - 47);
        return (
          <g key={`n${m.grados}`}>
            <Texto x={f.x} y={f.y} size={12} giro={90 - m.grados}>{m.fuera}</Texto>
            <Texto x={d.x} y={d.y} size={10} giro={90 - m.grados} color="#b42318" peso={600}>{m.dentro}</Texto>
          </g>
        );
      })}
      {/* La línea del 0 al 180 y el centro, que se pone sobre el vértice. */}
      <line x1={-R} y1={c.y} x2={R} y2={c.y} stroke={TINTA} strokeWidth={1.3} />
      <line x1={0} y1={c.y} x2={0} y2={c.y - 26} stroke={TINTA} strokeWidth={1} />
      <circle cx={0} cy={c.y} r={5} fill="none" stroke="#b42318" strokeWidth={1.6} />
      <line x1={-9} y1={c.y} x2={9} y2={c.y} stroke="#b42318" strokeWidth={1.6} />
      <line x1={0} y1={c.y - 9} x2={0} y2={c.y + 9} stroke="#b42318" strokeWidth={1.6} />
      <rect x={-t.ancho / 2 + 2} y={c.y + 4} width={t.ancho - 4} height={BASE_TRANSPORTADOR - 6} rx={3} fill="none" stroke={CONTORNO} strokeOpacity={0.35} />
    </g>
  );
}

/** Escuadra o cartabón: el triángulo con su hueco y los centímetros en el cateto de abajo. */
function Cartabon({ v, base, relleno, seleccionada, volteada }: { v: Punto[]; base: number; relleno: string; seleccionada: boolean; volteada?: boolean }) {
  const hueco = huecoInterior(v, 40);
  const abajo = v[0].y;
  const d = `M${puntosSvg(v).replace(/ /g, ' L')} Z M${puntosSvg(hueco).replace(/ /g, ' L')} Z`;
  return (
    <g>
      <path d={d} fill={relleno} fillOpacity={OPACIDAD} fillRule="evenodd" stroke={CONTORNO} strokeWidth={seleccionada ? 2.5 : 1.5} strokeLinejoin="round" />
      {marcasCateto(base).map(m => (
        <line key={m.x} x1={r(m.x)} y1={abajo} x2={r(m.x)} y2={abajo - m.largo} stroke={TINTA} strokeWidth={m.numero !== undefined ? 1.3 : 0.8} />
      ))}
      {marcasCateto(base).filter(m => m.numero !== undefined && m.numero > 0).map(m => (
        <Texto key={`n${m.x}`} x={m.x} y={abajo - 24} size={11} volteada={volteada}>{m.numero}</Texto>
      ))}
    </g>
  );
}

export function DibujoEscuadra({ seleccionada }: PropsDibujo) {
  return <Cartabon v={verticesEscuadra()} base={CATETO_ESCUADRA} relleno="#eaf4ff" seleccionada={seleccionada} />;
}

export function DibujoCartabon({ pieza, seleccionada }: PropsDibujo) {
  return <Cartabon v={verticesCartabon()} base={CATETO_CARTABON} relleno="#ecfaf0" seleccionada={seleccionada} volteada={pieza.volteada} />;
}

/** Un ángulo: dos semirrectas desde el vértice, el arco que lo marca y lo que mide, con su nombre. */
export function DibujoAngulo({ pieza, t, seleccionada }: PropsDibujo) {
  const g = gradosValidos(pieza.datos?.grados);
  const fin = puntoAngulo(g, RAYO_ANGULO);
  const etiqueta = puntoAngulo(g / 2, g < 40 ? 96 : 78);
  const tinta = 'rgba(var(--pz-rgb),0.92)';
  const clase = claseDeAngulo(g);
  const nombre = clase === 'Agudo' ? t('Agudo@@angulo')
    : clase === 'Recto' ? t('Recto@@angulo')
      : clase === 'Obtuso' ? t('Obtuso@@angulo')
        : clase === 'Llano' ? t('Llano@@angulo')
          : t('Cóncavo@@angulo');
  return (
    <g>
      {/* Un círculo casi invisible que da cuerpo a la pieza al tocarla. */}
      <circle r={RAYO_ANGULO + 8} fill="rgba(var(--pz-rgb),0.03)" stroke="none" />
      {g === 90
        ? <path d="M0,0 L28,0 L28,-28 L0,-28 Z" fill="#f28c28" fillOpacity={0.3} stroke="#c2410c" strokeWidth={2} />
        : <path d={sectorSvg(g, 44)} fill="#f28c28" fillOpacity={0.3} stroke="#c2410c" strokeWidth={2} />}
      <line x1={0} y1={0} x2={RAYO_ANGULO} y2={0} stroke={tinta} strokeWidth={seleccionada ? 5 : 4} strokeLinecap="round" />
      <line x1={0} y1={0} x2={r(fin.x)} y2={r(fin.y)} stroke={tinta} strokeWidth={seleccionada ? 5 : 4} strokeLinecap="round" />
      <circle r={6} fill="#c2410c" stroke="#FFFFFF" strokeWidth={1.5} />
      {/* Lo que mide, en una pastilla blanca: se lee igual en los dos fondos. */}
      <g transform={`translate(${r(etiqueta.x)},${r(etiqueta.y)})`}>
        <rect x={-38} y={-22} width={76} height={44} rx={10} fill="#FFFFFF" fillOpacity={0.94} stroke="#c2410c" strokeWidth={1.5} />
        <text y={-5} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fill={TINTA} fontFamily={LETRA}>{g}°</text>
        <text y={12} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={600} fill="#7c2d12" fontFamily={LETRA}>{nombre}</text>
      </g>
    </g>
  );
}
