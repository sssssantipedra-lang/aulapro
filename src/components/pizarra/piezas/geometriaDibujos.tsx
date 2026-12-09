/**
 * Dibujo de las piezas de Geometría (7-12-2026): bloques de patrón, polígonos regulares, tangram y pentominós. Va
 * aparte de `geometria.tsx` para que este archivo solo exporte componentes (fast refresh de Vite).
 *
 * Colores fijos de saturación media con el contorno del mismo color más oscuro: se leen sobre el fondo claro y sobre
 * el oscuro de la pizarra. No llevan texto dentro.
 */

import type { PropsDibujo, Punto } from '../../../lib/manipulativos/tipos';
import {
  verticesPatron, formaPatron, COLOR_PATRON, verticesPoligonoRegular, ladosValidos, verticesTangram, piezaTangram,
  COLORES_TANGRAM, verticesPentomino, formaPentomino, casillasLocales, COLORES_PENTOMINO, FORMAS_PENTOMINO,
  CASILLA_PENTOMINO, oscurecer, puntosSvg, COLORES_POLIGONO, COLOR_TANGRAM_DE,
} from '../../../lib/manipulativos/geometriaPiezas';

/** Un polígono relleno con su contorno oscuro y un brillo suave por dentro, para que parezca una pieza. */
function Poligono({ v, color, seleccionada }: { v: Punto[]; color: string; seleccionada: boolean }) {
  return (
    <g>
      <polygon
        points={puntosSvg(v)} fill={color} stroke={oscurecer(color)}
        strokeWidth={seleccionada ? 3.5 : 2.5} strokeLinejoin="round"
      />
      <polygon points={puntosSvg(encoger(v, 5))} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  );
}

/** Acerca cada vértice al centro `d` unidades (para el brillo de dentro). */
function encoger(v: Punto[], d: number): Punto[] {
  const cx = v.reduce((s, p) => s + p.x, 0) / v.length, cy = v.reduce((s, p) => s + p.y, 0) / v.length;
  return v.map(p => {
    const l = Math.hypot(p.x - cx, p.y - cy) || 1;
    const k = Math.max(0, (l - d) / l);
    return { x: cx + (p.x - cx) * k, y: cy + (p.y - cy) * k };
  });
}

export function DibujoPatron({ pieza, seleccionada }: PropsDibujo) {
  const forma = formaPatron(pieza.datos?.forma);
  return <Poligono v={verticesPatron(forma)} color={COLOR_PATRON[forma]} seleccionada={seleccionada} />;
}

export function DibujoPoligono({ pieza, seleccionada }: PropsDibujo) {
  const color = COLORES_POLIGONO[pieza.color ?? 0] ?? COLORES_POLIGONO[0];
  return <Poligono v={verticesPoligonoRegular(ladosValidos(pieza.datos?.lados))} color={color} seleccionada={seleccionada} />;
}

export function DibujoTangram({ pieza, seleccionada }: PropsDibujo) {
  const p = piezaTangram(pieza.datos?.pieza);
  const color = COLORES_TANGRAM[pieza.color ?? COLOR_TANGRAM_DE[p]] ?? COLORES_TANGRAM[0];
  return <Poligono v={verticesTangram(p)} color={color} seleccionada={seleccionada} />;
}

export function DibujoPentomino({ pieza, seleccionada }: PropsDibujo) {
  const forma = formaPentomino(pieza.datos?.forma);
  const color = COLORES_PENTOMINO[pieza.color ?? FORMAS_PENTOMINO.indexOf(forma)] ?? COLORES_PENTOMINO[0];
  const oscuro = oscurecer(color);
  const c = CASILLA_PENTOMINO;
  return (
    <g>
      <polygon points={puntosSvg(verticesPentomino(forma))} fill={color} stroke="none" />
      {/* Las cinco casillas a la vista: ayudan a contar el área y a ver por dónde encaja. */}
      {casillasLocales(forma).map((p, i) => (
        <rect
          key={i} x={p.x + 3} y={p.y + 3} width={c - 6} height={c - 6} rx={3}
          fill="#FFFFFF" fillOpacity={0.14} stroke={oscuro} strokeOpacity={0.45} strokeWidth={1}
        />
      ))}
      <polygon
        points={puntosSvg(verticesPentomino(forma))} fill="none" stroke={oscuro}
        strokeWidth={seleccionada ? 3.5 : 2.5} strokeLinejoin="round"
      />
    </g>
  );
}
