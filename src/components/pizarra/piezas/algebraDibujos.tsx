/**
 * Dibujo de las fichas de álgebra (7-12-2026). Va aparte de `algebra.tsx` para que este archivo solo exporte
 * componentes (fast refresh de Vite).
 */

import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  type ClaseAlgebra, claseDe, coloresDe, signoDe, tamFicha, textoFicha,
} from '../../../lib/manipulativos/algebra';

/** Tamaño de la letra de cada clase: grande, pero que quepa en el lado corto. */
const LETRA: Record<ClaseAlgebra, number> = { '1': 19, x: 22, y: 22, x2: 34, y2: 30, xy: 32 };

export function DibujoFicha({ pieza, seleccionada }: PropsDibujo) {
  const { ancho, alto } = tamFicha(pieza);
  const c = coloresDe(pieza);
  const clase = claseDe(pieza);
  const negativa = signoDe(pieza) < 0;
  const texto = textoFicha(pieza);
  // En el lado de 40, «−x» se escribe en vertical si no cabe en horizontal: con 22 px cabe (unos 26 de ancho).
  const letra = LETRA[clase] - (negativa && clase === '1' ? 2 : 0);
  return (
    <g>
      <rect
        x={-ancho / 2 + 1} y={-alto / 2 + 1} width={ancho - 2} height={alto - 2} rx={4}
        fill={c.relleno} stroke={c.contorno} strokeWidth={seleccionada ? 3 : 2}
      />
      {/* Un filo de luz arriba, para que se lea como ficha y no como dibujo plano. */}
      <rect
        x={-ancho / 2 + 4} y={-alto / 2 + 4} width={ancho - 8} height={Math.min(6, alto / 6)} rx={2}
        fill="#FFFFFF" opacity={0.28}
      />
      {negativa && (
        <rect
          x={-ancho / 2 + 5} y={-alto / 2 + 5} width={ancho - 10} height={alto - 10} rx={3}
          fill="none" stroke={c.contorno} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.7}
        />
      )}
      <g transform={pieza.volteada ? 'scale(-1,1)' : undefined}>
        <text
          x={0} y={0} textAnchor="middle" dominantBaseline="central"
          fontSize={letra} fontWeight={800} fill={c.texto}
          style={{ fontFamily: 'inherit', fontStyle: clase === '1' ? 'normal' : 'italic' }}
        >
          {texto}
        </text>
      </g>
    </g>
  );
}
