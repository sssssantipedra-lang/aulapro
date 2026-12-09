/**
 * Piezas de Geometría de «Pizarra y herramientas» (7-12-2026): definiciones y recursos del menú. Las cuentas
 * (vértices, colocación del tangram y de los pentominós) están en `lib/manipulativos/geometriaPiezas.ts` y el dibujo,
 * en `geometriaDibujos.tsx`.
 *
 * Giros: los bloques de patrón, de 30 en 30 (todos sus ángulos son múltiplos de 30); el tangram, de 45 en 45; los
 * pentominós, de 90 en 90, y el polígono regular, de 15 en 15.
 */

import { Hexagon, Triangle, Square, Diamond, Shapes, Pentagon, Puzzle, Blocks, LayoutGrid, Plus, Minus } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso, Pieza, PiezaNueva } from '../../../lib/manipulativos/tipos';
import {
  verticesPatron, formaPatron, tamDe, NOMBRE_PATRON, COLOR_PATRON, FORMAS_PATRON, type FormaPatron, punadoPatron,
  verticesPoligonoRegular, ladosValidos, cambiarLados, NOMBRE_POLIGONO, COLORES_POLIGONO, LADOS_MIN, LADOS_MAX,
  verticesTangram, piezaTangram, NOMBRE_TANGRAM, COLORES_TANGRAM, tangramCuadrado, tangramSuelto,
  verticesPentomino, formaPentomino, tamPentomino, COLORES_PENTOMINO, pentominosRepartidos,
  datosPatron, datosPoligono, datosTangram, datosPentomino,
} from '../../../lib/manipulativos/geometriaPiezas';
import { DibujoPatron, DibujoPoligono, DibujoTangram, DibujoPentomino } from './geometriaDibujos';

const lados = (p: Pieza) => ladosValidos(p.datos?.lados);

/** Cambia los lados de la pieza `p` dentro de la lista. */
const conLados = (p: Pieza, todas: readonly Pieza[], delta: number): Pieza[] =>
  todas.map(q => (q.id === p.id ? { ...q, datos: { ...q.datos, lados: cambiarLados(lados(q), delta) } } : q));

const ACCIONES_POLIGONO: readonly AccionPieza[] = [
  {
    id: 'geo-lado-mas',
    nombre: 'Un lado más',
    icono: Plus,
    visible: p => lados(p) < LADOS_MAX,
    aplicar: (p, todas) => conLados(p, todas, 1),
  },
  {
    id: 'geo-lado-menos',
    nombre: 'Un lado menos',
    icono: Minus,
    visible: p => lados(p) > LADOS_MIN,
    aplicar: (p, todas) => conLados(p, todas, -1),
  },
];

export const DEFINICIONES_GEOMETRIA: readonly DefinicionPieza[] = [
  {
    tipo: 'geo-patron',
    nombre: 'Bloque de patrón',
    etiqueta: (p, t) => t('Bloque de patrón: {forma}', { forma: t(NOMBRE_PATRON[formaPatron(p.datos?.forma)]) }),
    tam: p => tamDe(verticesPatron(formaPatron(p.datos?.forma))),
    contorno: p => verticesPatron(formaPatron(p.datos?.forma)),
    Dibujo: DibujoPatron,
    encaje: 'vertices',
    pasoGiro: 30,
    datosValidos: datosPatron,
  },
  {
    tipo: 'geo-poligono',
    nombre: 'Polígono regular',
    etiqueta: (p, t) => t(NOMBRE_POLIGONO[lados(p)]),
    tam: p => tamDe(verticesPoligonoRegular(lados(p))),
    contorno: p => verticesPoligonoRegular(lados(p)),
    Dibujo: DibujoPoligono,
    colores: COLORES_POLIGONO,
    encaje: 'vertices',
    pasoGiro: 15,
    acciones: ACCIONES_POLIGONO,
    datosValidos: datosPoligono,
  },
  {
    tipo: 'geo-tangram',
    nombre: 'Pieza del tangram',
    etiqueta: (p, t) => t('Pieza del tangram: {pieza}', { pieza: t(NOMBRE_TANGRAM[piezaTangram(p.datos?.pieza)]) }),
    tam: p => tamDe(verticesTangram(piezaTangram(p.datos?.pieza))),
    contorno: p => verticesTangram(piezaTangram(p.datos?.pieza)),
    Dibujo: DibujoTangram,
    colores: COLORES_TANGRAM,
    encaje: 'vertices',
    pasoGiro: 45,
    // Solo el paralelogramo cambia al darle la vuelta; a los triángulos y al cuadrado no les hace nada, pero la
    // capa decide por tipo, así que se deja para todas.
    volteable: true,
    datosValidos: datosTangram,
  },
  {
    tipo: 'geo-pentomino',
    nombre: 'Pentominó',
    etiqueta: (p, t) => t('Pentominó {letra}', { letra: formaPentomino(p.datos?.forma) }),
    tam: p => tamPentomino(formaPentomino(p.datos?.forma)),
    contorno: p => verticesPentomino(formaPentomino(p.datos?.forma)),
    Dibujo: DibujoPentomino,
    colores: COLORES_PENTOMINO,
    encaje: 'vertices',
    pasoGiro: 90,
    volteable: true,
    datosValidos: datosPentomino,
  },
];

/* ── Recursos del menú ── */

const ICONO_PATRON: Record<FormaPatron, typeof Hexagon> = {
  hexagono: Hexagon, trapecio: Shapes, rombo: Diamond, triangulo: Triangle, cuadrado: Square, estrecho: Diamond,
};

const DESCRIPCION_PATRON: Record<FormaPatron, string> = {
  hexagono: 'El hexágono amarillo: lo cubren dos trapecios, tres rombos o seis triángulos.',
  trapecio: 'Medio hexágono: tres triángulos juntos.',
  rombo: 'El rombo ancho: dos triángulos juntos.',
  triangulo: 'El triángulo equilátero, la pieza más pequeña.',
  cuadrado: 'El cuadrado, con el mismo lado que los demás bloques.',
  estrecho: 'El rombo estrecho, con ángulos de 30° y 150°.',
};

const unaPieza = (p: Omit<PiezaNueva, 'dx' | 'dy'>): readonly PiezaNueva[] => [{ dx: 0, dy: 0, ...p }];

export const RECURSOS_GEOMETRIA: readonly ElementoRecurso[] = [
  {
    id: 'p:geo-patron',
    categoria: 'geometria',
    nombre: 'Bloques de patrón',
    descripcion: 'Un puñado de cada bloque para construir mosaicos y comparar fracciones.',
    icono: <Hexagon size={19} />,
    acento: COLOR_PATRON.hexagono,
    palabras: ['mosaico', 'hexágono', 'triángulo', 'rombo', 'trapecio', 'teselación', 'simetría'],
    que: { clase: 'piezas', piezas: punadoPatron() },
  },
  ...FORMAS_PATRON.map((forma): ElementoRecurso => {
    const Icono = ICONO_PATRON[forma];
    return {
      id: `p:geo-patron-${forma}`,
      categoria: 'geometria',
      nombre: NOMBRE_PATRON[forma],
      descripcion: DESCRIPCION_PATRON[forma],
      icono: <Icono size={19} />,
      acento: forma === 'estrecho' ? '#c9a96a' : COLOR_PATRON[forma],
      palabras: ['bloques de patrón', 'mosaico'],
      que: { clase: 'piezas', piezas: unaPieza({ tipo: 'geo-patron', datos: { forma } }) },
    };
  }),
  {
    id: 'p:geo-poligono',
    categoria: 'geometria',
    nombre: 'Polígono regular',
    descripcion: 'De 3 a 12 lados iguales: añade o quita lados y mira cómo cambia.',
    icono: <Pentagon size={19} />,
    acento: COLORES_POLIGONO[0],
    palabras: ['pentágono', 'hexágono', 'octógono', 'lados', 'vértices', 'ángulos'],
    que: { clase: 'piezas', piezas: unaPieza({ tipo: 'geo-poligono', datos: { lados: 5 } }) },
  },
  {
    id: 'p:geo-tangram',
    categoria: 'geometria',
    nombre: 'Tangram',
    descripcion: 'Las siete piezas formando el cuadrado, listas para separarlas.',
    icono: <Puzzle size={19} />,
    acento: COLORES_TANGRAM[0],
    palabras: ['puzle', 'figuras', 'triángulo', 'paralelogramo', 'área'],
    que: { clase: 'piezas', piezas: tangramCuadrado() },
  },
  {
    id: 'p:geo-tangram-suelto',
    categoria: 'geometria',
    nombre: 'Tangram en piezas sueltas',
    descripcion: 'Las siete piezas separadas, para construir figuras o el cuadrado.',
    icono: <Blocks size={19} />,
    acento: COLORES_TANGRAM[1],
    palabras: ['puzle', 'figuras', 'tangram'],
    que: { clase: 'piezas', piezas: tangramSuelto() },
  },
  {
    id: 'p:geo-pentominos',
    categoria: 'geometria',
    nombre: 'Pentominós',
    descripcion: 'Las doce piezas de cinco cuadrados, para rellenar rectángulos y buscar simetrías.',
    icono: <LayoutGrid size={19} />,
    acento: COLORES_PENTOMINO[6],
    palabras: ['puzle', 'área', 'perímetro', 'cuadrados', 'simetría'],
    que: { clase: 'piezas', piezas: pentominosRepartidos() },
  },
];
