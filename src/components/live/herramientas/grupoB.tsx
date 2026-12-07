/**
 * Las herramientas en ventana del grupo B de «Pizarra y herramientas» (7-12-2026, manipulativos): álgebra,
 * funciones, azar y datos. Exporta solo listas; cada herramienta se carga al abrirse (`lazy`).
 */
import { lazy } from 'react';
import { Scale, ChartSpline, Workflow, Coins, ChartPie, ChartColumn } from 'lucide-react';
import type { DefinicionHerramienta } from './tipos';
import type { ElementoRecurso } from '../../../lib/manipulativos/tipos';

export const HERRAMIENTAS_B: DefinicionHerramienta[] = [
  {
    id: 'balanza', title: 'Balanza', Icono: Scale, accent: '#fbbf24',
    rect: { x: 300, y: 40, width: 540, height: 600 }, min: { width: 380, height: 460 },
    Componente: lazy(() => import('./Balanza')),
  },
  {
    id: 'ejes', title: 'Ejes de coordenadas', Icono: ChartSpline, accent: '#60a5fa',
    rect: { x: 320, y: 30, width: 560, height: 640 }, min: { width: 340, height: 400 },
    Componente: lazy(() => import('./EjesCoordenadas')),
  },
  {
    id: 'maquina', title: 'Máquina de funciones', Icono: Workflow, accent: '#a78bfa',
    rect: { x: 260, y: 80, width: 620, height: 500 }, min: { width: 380, height: 400 },
    Componente: lazy(() => import('./MaquinaFunciones')),
  },
  {
    id: 'monedas', title: 'Lanzar monedas', Icono: Coins, accent: '#facc15',
    rect: { x: 340, y: 100, width: 520, height: 480 }, min: { width: 360, height: 380 },
    Componente: lazy(() => import('./LanzarMonedas')),
  },
  {
    id: 'ruletaColores', title: 'Ruleta de colores', Icono: ChartPie, accent: '#f472b6',
    rect: { x: 300, y: 60, width: 580, height: 520 }, min: { width: 360, height: 400 },
    Componente: lazy(() => import('./RuletaColores')),
  },
  {
    id: 'recuento', title: 'Recuento y gráfico', Icono: ChartColumn, accent: '#34d399',
    rect: { x: 220, y: 80, width: 720, height: 480 }, min: { width: 360, height: 400 },
    Componente: lazy(() => import('./Recuento')),
  },
];

export const RECURSOS_B: ElementoRecurso[] = [
  {
    id: 'balanza', categoria: 'algebra', nombre: 'Balanza',
    descripcion: 'Ecuaciones con pesas, cajas de x y globos que tiran hacia arriba.',
    icono: <Scale size={22} aria-hidden />, acento: '#fbbf24',
    palabras: ['ecuación', 'ecuaciones', 'equilibrio', 'incógnita', 'despejar'],
    que: { clase: 'ventana', tipo: 'balanza' },
  },
  {
    id: 'ejes', categoria: 'algebra', nombre: 'Ejes de coordenadas',
    descripcion: 'Puntos, figuras y gráficas de funciones en el plano cartesiano.',
    icono: <ChartSpline size={22} aria-hidden />, acento: '#60a5fa',
    palabras: ['plano cartesiano', 'coordenadas', 'gráfica', 'función', 'puntos', 'cuadrante'],
    que: { clase: 'ventana', tipo: 'ejes' },
  },
  {
    id: 'maquina', categoria: 'algebra', nombre: 'Máquina de funciones',
    descripcion: 'Entra un número, sale otro: adivina la regla.',
    icono: <Workflow size={22} aria-hidden />, acento: '#a78bfa',
    palabras: ['función', 'regla', 'patrón', 'tabla', 'entrada y salida'],
    que: { clase: 'ventana', tipo: 'maquina' },
  },
  {
    id: 'monedas', categoria: 'azar', nombre: 'Lanzar monedas',
    descripcion: 'De una a diez monedas, con el recuento y la frecuencia de caras y cruces.',
    icono: <Coins size={22} aria-hidden />, acento: '#facc15',
    palabras: ['probabilidad', 'cara', 'cruz', 'frecuencia', 'experimento'],
    que: { clase: 'ventana', tipo: 'monedas' },
  },
  {
    id: 'ruletaColores', categoria: 'azar', nombre: 'Ruleta de colores',
    descripcion: 'Sectores iguales o de distinto tamaño para ver la probabilidad.',
    icono: <ChartPie size={22} aria-hidden />, acento: '#f472b6',
    palabras: ['probabilidad', 'sectores', 'colores', 'azar'],
    que: { clase: 'ventana', tipo: 'ruletaColores' },
  },
  {
    id: 'recuento', categoria: 'azar', nombre: 'Recuento y gráfico',
    descripcion: 'Cuenta con marcas de cinco en cinco y mira el gráfico de barras.',
    icono: <ChartColumn size={22} aria-hidden />, acento: '#34d399',
    palabras: ['estadística', 'datos', 'gráfico de barras', 'tabla de frecuencias', 'votación'],
    que: { clase: 'ventana', tipo: 'recuento' },
  },
];
