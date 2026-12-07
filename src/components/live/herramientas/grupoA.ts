/**
 * Las herramientas en ventana del grupo A de «Pizarra y herramientas» (7-12-2026, manipulativos): números y medida.
 * Es un `.ts` con `createElement` para los iconos del menú: así exporta listas y no componentes
 * (`react-refresh/only-export-components`). Cada herramienta se carga al abrirse (`lazy`).
 */
import { createElement, lazy } from 'react';
import { Clock3, Columns3, Grid3x3, LayoutGrid, MoveHorizontal, Shapes } from 'lucide-react';
import type { DefinicionHerramienta } from './tipos';
import type { ElementoRecurso } from '../../../lib/manipulativos/tipos';

export const HERRAMIENTAS_A: DefinicionHerramienta[] = [
  {
    id: 'recta', title: 'Recta numérica', Icono: MoveHorizontal, accent: '#38bdf8',
    rect: { x: 150, y: 200, width: 760, height: 280 }, min: { width: 380, height: 200 },
    Componente: lazy(() => import('./RectaNumerica')),
  },
  {
    id: 'marco10', title: 'Marco de diez', Icono: Grid3x3, accent: '#f87171',
    rect: { x: 340, y: 150, width: 440, height: 340 }, min: { width: 300, height: 250 },
    Componente: lazy(() => import('./MarcoDeDiez')),
  },
  {
    id: 'tabla100', title: 'Tabla del 100', Icono: LayoutGrid, accent: '#4ade80',
    rect: { x: 330, y: 40, width: 480, height: 580 }, min: { width: 320, height: 380 },
    Componente: lazy(() => import('./TablaDel100')),
  },
  {
    id: 'abaco', title: 'Ábaco', Icono: Columns3, accent: '#c084fc',
    rect: { x: 360, y: 70, width: 440, height: 520 }, min: { width: 320, height: 380 },
    Componente: lazy(() => import('./Abaco')),
  },
  {
    id: 'relojAgujas', title: 'Reloj de agujas', Icono: Clock3, accent: '#fb923c',
    rect: { x: 380, y: 60, width: 400, height: 540 }, min: { width: 280, height: 360 },
    Componente: lazy(() => import('./RelojAgujas')),
  },
  {
    id: 'geoplano', title: 'Geoplano', Icono: Shapes, accent: '#2dd4bf',
    rect: { x: 360, y: 40, width: 460, height: 600 }, min: { width: 320, height: 420 },
    Componente: lazy(() => import('./Geoplano')),
  },
];

const icono = (h: DefinicionHerramienta) => createElement(h.Icono, { size: 22 });
const de = (id: string) => HERRAMIENTAS_A.find(h => h.id === id)!;

export const RECURSOS_A: ElementoRecurso[] = [
  {
    id: 'recta', categoria: 'numeros', nombre: 'Recta numérica',
    descripcion: 'Enteros, decimales o fracciones, con marcadores y saltos.',
    icono: icono(de('recta')), acento: de('recta').accent,
    palabras: ['recta', 'saltos', 'negativos', 'decimales', 'fracciones', 'estimar'],
    que: { clase: 'ventana', tipo: 'recta' },
  },
  {
    id: 'marco10', categoria: 'numeros', nombre: 'Marco de diez',
    descripcion: 'Fichas de dos colores para contar y sumar hasta 20.',
    icono: icono(de('marco10')), acento: de('marco10').accent,
    palabras: ['contar', 'sumar', 'fichas', 'diez', 'veinte'],
    que: { clase: 'ventana', tipo: 'marco10' },
  },
  {
    id: 'tabla100', categoria: 'numeros', nombre: 'Tabla del 100',
    descripcion: 'Colorea números, busca múltiplos y destapa los ocultos.',
    icono: icono(de('tabla100')), acento: de('tabla100').accent,
    palabras: ['cien', 'múltiplos', 'series', 'tabla', 'números'],
    que: { clase: 'ventana', tipo: 'tabla100' },
  },
  {
    id: 'abaco', categoria: 'numeros', nombre: 'Ábaco',
    descripcion: 'Unidades, decenas y centenas, con llevadas.',
    icono: icono(de('abaco')), acento: de('abaco').accent,
    palabras: ['valor posicional', 'unidades', 'decenas', 'centenas', 'llevar'],
    que: { clase: 'ventana', tipo: 'abaco' },
  },
  {
    id: 'relojAgujas', categoria: 'medida', nombre: 'Reloj de agujas',
    descripcion: 'Mueve las agujas y lee la hora, en 12 o en 24 horas.',
    icono: icono(de('relojAgujas')), acento: de('relojAgujas').accent,
    palabras: ['hora', 'reloj', 'tiempo', 'agujas', 'minutos'],
    que: { clase: 'ventana', tipo: 'relojAgujas' },
  },
  {
    id: 'geoplano', categoria: 'geometria', nombre: 'Geoplano',
    descripcion: 'Gomas entre clavijas: polígonos, perímetro y área.',
    icono: icono(de('geoplano')), acento: de('geoplano').accent,
    palabras: ['polígono', 'perímetro', 'área', 'gomas', 'clavijas'],
    que: { clase: 'ventana', tipo: 'geoplano' },
  },
];
