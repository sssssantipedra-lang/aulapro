/**
 * Piezas libres de «Fracciones» (7-12-2026): definiciones (`DEFINICIONES_FRACCIONES`) y recursos del menú lateral
 * (`RECURSOS_FRACCIONES`). La lógica pura está en `lib/manipulativos/fracciones.ts` y los dibujos en
 * `fraccionesDibujo.tsx`: este archivo no exporta componentes.
 *
 * El centro de una porción de círculo es el centro del círculo: «Girar» la lleva alrededor del círculo y el encaje
 * `sector` (centro con centro) junta las porciones de un mismo círculo.
 */

import { ChartBarDecreasing, ChartPie, Circle, Layers, RectangleHorizontal, RotateCw, Rows3, Rows4, Scissors, Split, Tag } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso, Pieza } from '../../../lib/manipulativos/tipos';
import {
  ALTO_BARRA, COLOR_FRACCION, DENOMINADORES, NOMBRE_UNITARIA, RADIO_CIRCULO, anchoBarra, cambiarEtiqueta, circuloEn,
  contornoSector, datosFraccion, girarUnaPorcion, muro, partirBarra, partirSector, puedePartir, unitarias,
} from '../../../lib/manipulativos/fracciones';
import { rectangulo } from '../../../lib/manipulativos/numeros';
import { DibujoBarra, DibujoSector } from './fraccionesDibujo';

const etiquetaAccion: AccionPieza = {
  id: 'etiqueta', nombre: 'Cambiar la etiqueta', icono: Tag, aplicar: (p, todas) => cambiarEtiqueta(p, todas),
};

type Partir = (p: Pieza, todas: readonly Pieza[], partes: number, nuevoId: () => string) => Pieza[];
const accionesPartir = (partir: Partir): AccionPieza[] => [
  {
    id: 'partir2', nombre: 'Partir en dos', icono: Scissors, visible: p => puedePartir(p, 2),
    aplicar: (p, todas, ctx) => partir(p, todas, 2, ctx.nuevoId),
  },
  {
    id: 'partir3', nombre: 'Partir en tres', icono: Split, visible: p => puedePartir(p, 3),
    aplicar: (p, todas, ctx) => partir(p, todas, 3, ctx.nuevoId),
  },
];

const barra: DefinicionPieza = {
  tipo: 'fr-barra',
  nombre: 'Barra de fracción',
  etiqueta: (p, t) => {
    const { den } = datosFraccion(p.datos);
    return den === 1 ? t('Barra de la unidad') : t('Barra de {f}', { f: t(NOMBRE_UNITARIA[den]) });
  },
  tam: p => ({ ancho: anchoBarra(datosFraccion(p.datos).den), alto: ALTO_BARRA }),
  contorno: p => rectangulo({ ancho: anchoBarra(datosFraccion(p.datos).den), alto: ALTO_BARRA }),
  Dibujo: DibujoBarra,
  encaje: 'bordes',
  pasoGiro: 90,
  acciones: [etiquetaAccion, ...accionesPartir(partirBarra)],
  datosValidos: d => ({ ...datosFraccion(d) }),
};

const sector: DefinicionPieza = {
  tipo: 'fr-sector',
  nombre: 'Porción de círculo',
  etiqueta: (p, t) => {
    const { den } = datosFraccion(p.datos);
    return den === 1 ? t('Círculo entero') : t('Porción de {f} de círculo', { f: t(NOMBRE_UNITARIA[den]) });
  },
  // El cuadrado del círculo entero, centrado en el centro del círculo: contiene la porción gire como gire.
  tam: () => ({ ancho: RADIO_CIRCULO * 2, alto: RADIO_CIRCULO * 2 }),
  contorno: p => contornoSector(datosFraccion(p.datos).den),
  Dibujo: DibujoSector,
  encaje: 'sector',
  pasoGiro: 15,
  acciones: [
    etiquetaAccion,
    {
      id: 'porcion', nombre: 'Girar una porción', icono: RotateCw, visible: p => datosFraccion(p.datos).den > 1,
      aplicar: (p, todas) => girarUnaPorcion(p, todas),
    },
    ...accionesPartir(partirSector),
  ],
  datosValidos: d => ({ ...datosFraccion(d) }),
};

export const DEFINICIONES_FRACCIONES: DefinicionPieza[] = [barra, sector];

/* ── Recursos del menú ── */

const ACENTO = '#8457C2';
const piezas = (lista: ReturnType<typeof muro>) => ({ clase: 'piezas' as const, piezas: lista });

const CIRCULOS: { den: number; nombre: string }[] = [
  { den: 1, nombre: 'Círculo entero' }, { den: 2, nombre: 'Círculo en medios' },
  { den: 3, nombre: 'Círculo en tercios' }, { den: 4, nombre: 'Círculo en cuartos' },
  { den: 5, nombre: 'Círculo en quintos' }, { den: 6, nombre: 'Círculo en sextos' },
  { den: 8, nombre: 'Círculo en octavos' }, { den: 10, nombre: 'Círculo en décimos' },
  { den: 12, nombre: 'Círculo en doceavos' },
];

export const RECURSOS_FRACCIONES: ElementoRecurso[] = [
  {
    id: 'p:muro', categoria: 'fracciones', nombre: 'Muro de fracciones',
    descripcion: 'La unidad partida en medios, tercios y así hasta doceavos, fila a fila',
    icono: <Layers size={20} />, acento: ACENTO, palabras: ['fracciones equivalentes', 'comparar', 'barras'],
    que: piezas(muro(DENOMINADORES)),
  },
  {
    id: 'p:muro-medios', categoria: 'fracciones', nombre: 'Muro de medios, cuartos y octavos',
    descripcion: 'Para ver de un vistazo cuántos octavos hay en un medio',
    icono: <Rows4 size={20} />, acento: COLOR_FRACCION[4], palabras: ['fracciones equivalentes', 'barras'],
    que: piezas(muro([1, 2, 4, 8])),
  },
  {
    id: 'p:muro-tercios', categoria: 'fracciones', nombre: 'Muro de tercios, sextos y doceavos',
    descripcion: 'Para ver de un vistazo cuántos doceavos hay en un tercio',
    icono: <Rows3 size={20} />, acento: COLOR_FRACCION[6], palabras: ['fracciones equivalentes', 'barras'],
    que: piezas(muro([1, 3, 6, 12])),
  },
  {
    id: 'p:barra-unidad', categoria: 'fracciones', nombre: 'Barra de la unidad',
    descripcion: 'El entero, para medir con él las demás barras',
    icono: <RectangleHorizontal size={20} />, acento: COLOR_FRACCION[1], palabras: ['entero', 'barras'],
    que: piezas(muro([1])),
  },
  {
    id: 'p:unitarias', categoria: 'fracciones', nombre: 'Fracciones unitarias',
    descripcion: 'De un medio a un doceavo, una debajo de otra, para compararlas',
    icono: <ChartBarDecreasing size={20} />, acento: ACENTO, palabras: ['comparar', 'ordenar', 'barras'],
    que: piezas(unitarias()),
  },
  ...CIRCULOS.map(({ den, nombre }): ElementoRecurso => ({
    id: `p:circulo-${den}`, categoria: 'fracciones', nombre,
    descripcion: den === 1 ? 'El círculo entero, para medir con él las porciones' : 'Un círculo partido en porciones iguales para sumar y comparar',
    icono: den === 1 ? <Circle size={20} /> : <ChartPie size={20} />,
    acento: COLOR_FRACCION[den],
    palabras: ['círculos de fracciones', 'sectores', 'quesitos', 'pizza'],
    que: piezas(circuloEn(den)),
  })),
];
