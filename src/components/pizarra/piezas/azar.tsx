/**
 * Azar de «Pizarra y herramientas» (7-12-2026): la moneda de cara o cruz, los dados (de 4, 6, 8, 10, 12 y 20 caras)
 * y las fichas de dominó, como piezas libres. La lógica (lanzar con la semilla guardada en la pieza, puntos) está en
 * `lib/manipulativos/azar.ts`; los dibujos, en `azarDibujos.tsx`.
 */

import { Contrast, Dices, Dice6, Triangle, Diamond, Pentagon, Hexagon, Gem, RectangleVertical, Shuffle, ArrowUp, ArrowDown } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso } from '../../../lib/manipulativos/tipos';
import {
  TIPO_MONEDA_AZAR, TIPO_DADO, TIPO_DOMINO, CARAS_DADO, SEMILLA_INICIAL, COLORES_DADO, COLOR_MONEDA_AZAR,
  DIAMETRO_MONEDA_AZAR, MEDIDA_DOMINO, type CarasDado,
  ladoDe, lanzarMoneda, datosMonedaAzarValidos, carasDe, valorDado, ladoDado, contornoDado, lanzarDado,
  datosDadoValidos, puntosDomino, datosDominoValidos, cambiarMitad,
} from '../../../lib/manipulativos/azar';
import { rectangulo } from '../../../lib/manipulativos/algebra';
import { DibujoMonedaAzar, DibujoDado, DibujoDomino } from './azarDibujos';

const LANZAR_MONEDA: AccionPieza = {
  id: 'azar-lanzar',
  nombre: 'Lanzar la moneda',
  icono: Shuffle,
  aplicar: (p, todas) => lanzarMoneda(p, todas),
};

const LANZAR_DADO: AccionPieza = {
  id: 'azar-lanzar',
  nombre: 'Lanzar el dado',
  icono: Dices,
  aplicar: (p, todas) => lanzarDado(p, todas),
};

const R_MONEDA = DIAMETRO_MONEDA_AZAR / 2;

export const DEFINICIONES_AZAR: readonly DefinicionPieza[] = [
  {
    tipo: TIPO_MONEDA_AZAR,
    nombre: 'Moneda de cara o cruz',
    etiqueta: (p, t) => ladoDe(p) === 'cara' ? t('Moneda que muestra cara') : t('Moneda que muestra cruz'),
    tam: () => ({ ancho: DIAMETRO_MONEDA_AZAR, alto: DIAMETRO_MONEDA_AZAR }),
    contorno: () => Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return { x: Math.cos(a) * R_MONEDA, y: Math.sin(a) * R_MONEDA };
    }),
    Dibujo: DibujoMonedaAzar,
    encaje: 'ninguno',
    acciones: [LANZAR_MONEDA],
    datosValidos: datosMonedaAzarValidos,
  },
  {
    tipo: TIPO_DADO,
    nombre: 'Dado',
    etiqueta: (p, t) => t('Dado de {caras} caras que marca {valor}', { caras: carasDe(p), valor: valorDado(p) }),
    tam: p => { const l = ladoDado(carasDe(p)); return { ancho: l, alto: l }; },
    contorno: p => contornoDado(carasDe(p)),
    Dibujo: DibujoDado,
    encaje: 'ninguno',
    acciones: [LANZAR_DADO],
    datosValidos: datosDadoValidos,
  },
  {
    tipo: TIPO_DOMINO,
    nombre: 'Ficha de dominó',
    etiqueta: (p, t) => {
      const { a, b } = puntosDomino(p);
      return t('Ficha de dominó de {a} y {b}', { a, b });
    },
    tam: () => ({ ...MEDIDA_DOMINO }),
    contorno: () => rectangulo(MEDIDA_DOMINO),
    Dibujo: DibujoDomino,
    encaje: 'bordes',
    pasoGiro: 90,
    acciones: [
      { id: 'domino-arriba', nombre: 'Cambiar arriba', icono: ArrowUp, aplicar: (p, todas) => cambiarMitad(p, todas, 'a') },
      { id: 'domino-abajo', nombre: 'Cambiar abajo', icono: ArrowDown, aplicar: (p, todas) => cambiarMitad(p, todas, 'b') },
    ],
    datosValidos: datosDominoValidos,
  },
];

const ICONO_DADO: Record<CarasDado, typeof Dice6> = {
  4: Triangle, 6: Dice6, 8: Diamond, 10: Gem, 12: Pentagon, 20: Hexagon,
};

const DESCRIPCION_DADO: Record<CarasDado, string> = {
  4: 'Dado de cuatro caras, del 1 al 4.',
  6: 'El dado de siempre, con puntos del 1 al 6.',
  8: 'Dado de ocho caras, del 1 al 8.',
  10: 'Dado de diez caras, del 1 al 10.',
  12: 'Dado de doce caras, del 1 al 12.',
  20: 'Dado de veinte caras, del 1 al 20.',
};

const PALABRAS = ['azar', 'probabilidad', 'suerte', 'estadística', 'lanzar'];

export const RECURSOS_AZAR: readonly ElementoRecurso[] = [
  {
    id: 'p:azar-moneda',
    categoria: 'azar',
    nombre: 'Moneda de cara o cruz',
    descripcion: 'Se lanza con un toque: para sortear y para ver la probabilidad.',
    icono: <Contrast size={22} aria-hidden />,
    acento: COLOR_MONEDA_AZAR.contorno,
    palabras: [...PALABRAS, 'moneda', 'cara', 'cruz'],
    que: { clase: 'piezas', piezas: [{ tipo: TIPO_MONEDA_AZAR, dx: 0, dy: 0, datos: { lado: 'cara', semilla: SEMILLA_INICIAL, tiradas: 0 } }] },
  },
  ...CARAS_DADO.map((c): ElementoRecurso => {
    const Icono = ICONO_DADO[c];
    return {
      id: `p:azar-dado-${c}`,
      categoria: 'azar',
      nombre: c === 6 ? 'Dado de 6' : `Dado de ${c}`,
      descripcion: DESCRIPCION_DADO[c],
      icono: <Icono size={22} aria-hidden />,
      acento: COLORES_DADO[c].contorno,
      palabras: [...PALABRAS, 'dado', 'dados'],
      que: { clase: 'piezas', piezas: [{ tipo: TIPO_DADO, dx: 0, dy: 0, datos: { caras: c, valor: c === 6 ? 6 : c, semilla: SEMILLA_INICIAL, tiradas: 0 } }] },
    };
  }),
  {
    id: 'p:azar-dados-pareja',
    categoria: 'azar',
    nombre: 'Dos dados',
    descripcion: 'Dos dados de seis para sumar, restar o comparar.',
    icono: <Dices size={22} aria-hidden />,
    acento: COLORES_DADO[6].contorno,
    palabras: [...PALABRAS, 'dado', 'dados', 'suma'],
    que: {
      clase: 'piezas',
      piezas: [
        { tipo: TIPO_DADO, dx: -60, dy: 0, datos: { caras: 6, valor: 3, semilla: SEMILLA_INICIAL, tiradas: 0 } },
        { tipo: TIPO_DADO, dx: 60, dy: 0, datos: { caras: 6, valor: 5, semilla: SEMILLA_INICIAL + 1, tiradas: 0 } },
      ],
    },
  },
  {
    id: 'p:azar-domino',
    categoria: 'azar',
    nombre: 'Ficha de dominó',
    descripcion: 'Una ficha con dos mitades de 0 a 6 puntos que se cambian desde su barra.',
    icono: <RectangleVertical size={22} aria-hidden />,
    acento: '#6B6255',
    palabras: ['dominó', 'puntos', 'suma', 'contar'],
    que: { clase: 'piezas', piezas: [{ tipo: TIPO_DOMINO, dx: 0, dy: 0, datos: { a: 2, b: 5 } }] },
  },
];
