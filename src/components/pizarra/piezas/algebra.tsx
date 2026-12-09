/**
 * Fichas de álgebra de «Pizarra y herramientas» (7-12-2026): definición de la pieza y recursos del menú. La lógica
 * (medidas, signo, pares nulos) está en `lib/manipulativos/algebra.ts`.
 *
 * Darle la vuelta a una ficha cambia su signo, como las de verdad (que llevan el negativo detrás): por eso es
 * volteable, y el texto se vuelve a poner del derecho para que no salga en espejo.
 */

import { Square, RectangleVertical, RectangleHorizontal, SquareDashed, Variable, PlusSquare, Eraser } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso, PiezaNueva } from '../../../lib/manipulativos/tipos';
import {
  TIPO_FICHA_ALGEBRA, COLORES_ALGEBRA, type ClaseAlgebra,
  datosFichaValidos, parejaNula, quitarParesNulos, cambiarSigno, rectangulo, signoDe, tamFicha, textoFicha,
} from '../../../lib/manipulativos/algebra';
import { DibujoFicha } from './algebraDibujos';

const ACCIONES: readonly AccionPieza[] = [
  {
    id: 'alg-signo',
    nombre: 'Cambiar el signo',
    icono: PlusSquare,
    aplicar: (p, todas) => cambiarSigno(p, todas),
  },
  {
    id: 'alg-pares-nulos',
    nombre: 'Quitar pares nulos',
    icono: Eraser,
    visible: (p, todas) => parejaNula(p, todas) !== undefined,
    aplicar: (p, todas) => quitarParesNulos(p, todas),
  },
];

const NOMBRE_CLASE: Record<ClaseAlgebra, string> = {
  '1': 'Ficha de la unidad', x: 'Ficha x', y: 'Ficha y', x2: 'Ficha x²', y2: 'Ficha y²', xy: 'Ficha xy',
};

export const DEFINICIONES_ALGEBRA: readonly DefinicionPieza[] = [
  {
    tipo: TIPO_FICHA_ALGEBRA,
    nombre: 'Ficha de álgebra',
    etiqueta: (p, t) => signoDe(p) < 0
      ? t('Ficha de álgebra negativa {valor}', { valor: textoFicha(p) })
      : t('Ficha de álgebra {valor}', { valor: textoFicha(p) }),
    tam: tamFicha,
    contorno: p => rectangulo(tamFicha(p)),
    Dibujo: DibujoFicha,
    encaje: 'bordes',
    pasoGiro: 90,
    volteable: true,
    acciones: ACCIONES,
    datosValidos: datosFichaValidos,
  },
];

const ficha = (clase: ClaseAlgebra, signo: 1 | -1, dx: number, dy: number): PiezaNueva =>
  ({ tipo: TIPO_FICHA_ALGEBRA, dx, dy, datos: { clase, signo } });

/** El juego: arriba, 1 x², 2 x y 4 unidades positivas; abajo, las mismas negativas. */
function juego(): PiezaNueva[] {
  const fila = (signo: 1 | -1, cy: number): PiezaNueva[] => [
    ficha('x2', signo, -130, cy),
    ficha('x', signo, -20, cy),
    ficha('x', signo, 30, cy),
    ficha('1', signo, 90, cy - 22),
    ficha('1', signo, 136, cy - 22),
    ficha('1', signo, 90, cy + 24),
    ficha('1', signo, 136, cy + 24),
  ];
  return [...fila(1, -92), ...fila(-1, 92)];
}

const ICONO: Record<ClaseAlgebra, typeof Square> = {
  '1': Square, x: RectangleVertical, y: RectangleVertical, x2: Square, y2: SquareDashed, xy: RectangleHorizontal,
};

const DESCRIPCION: Record<ClaseAlgebra, string> = {
  '1': 'La unidad: un cuadradito que vale 1.',
  x: 'Un rectángulo que vale x; dale la vuelta para tener −x.',
  y: 'Un rectángulo que vale y, más corto que x para no confundirlos.',
  x2: 'Un cuadrado de lado x: vale x².',
  y2: 'Un cuadrado de lado y: vale y².',
  xy: 'Un rectángulo de lados x e y: vale xy.',
};

const PALABRAS = ['álgebra', 'polinomio', 'expresión', 'ecuación', 'factorizar', 'monomio'];

export const RECURSOS_ALGEBRA: readonly ElementoRecurso[] = [
  {
    id: 'p:alg-juego',
    categoria: 'algebra',
    nombre: 'Fichas de álgebra',
    descripcion: 'Un juego de fichas positivas y negativas para modelar expresiones y ecuaciones.',
    icono: <Variable size={22} aria-hidden />,
    acento: '#2C5F91',
    palabras: PALABRAS,
    que: { clase: 'piezas', piezas: juego() },
  },
  ...(['1', 'x', 'x2', 'y', 'y2', 'xy'] as const).map((c): ElementoRecurso => {
    const Icono = ICONO[c];
    return {
      id: `p:alg-${c}`,
      categoria: 'algebra',
      nombre: NOMBRE_CLASE[c],
      descripcion: DESCRIPCION[c],
      icono: <Icono size={22} aria-hidden />,
      acento: COLORES_ALGEBRA[c].contorno,
      palabras: PALABRAS,
      que: { clase: 'piezas', piezas: [ficha(c, 1, 0, 0)] },
    };
  }),
];

