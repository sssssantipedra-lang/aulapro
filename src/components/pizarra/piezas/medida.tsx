/**
 * Instrumentos de Medida de «Pizarra y herramientas» (7-12-2026): definiciones y recursos del menú. Las cuentas
 * (escalas, marcas, contornos y límites) están en `lib/manipulativos/medida.ts` y el dibujo, en `medidaDibujos.tsx`.
 *
 * No encajan con nada (se ponen encima de otras piezas para medir) y giran de 5 en 5, para poder alinearlos con
 * un lado cualquiera sin demasiados toques. El ángulo gira de 15 en 15: lo que cambia su medida son sus acciones.
 */

import { Ruler, DraftingCompass, TriangleRight, Triangle, Radius, Plus, Minus, ChevronsUp, ChevronsDown, ChevronsRight, ChevronsLeft } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso, Pieza } from '../../../lib/manipulativos/tipos';
import {
  tamRegla, largoRegla, LARGOS_REGLA, tamTransportador, contornoTransportador, verticesEscuadra, verticesCartabon,
  gradosValidos, cambiarGrados, contornoAngulo, LADO_ANGULO, GRADOS_MIN, GRADOS_MAX, datosRegla, datosAngulo,
} from '../../../lib/manipulativos/medida';
import { tamDe } from '../../../lib/manipulativos/geometriaPiezas';
import { DibujoRegla, DibujoTransportador, DibujoEscuadra, DibujoCartabon, DibujoAngulo } from './medidaDibujos';

const rect = (ancho: number, alto: number) => [
  { x: -ancho / 2, y: -alto / 2 }, { x: ancho / 2, y: -alto / 2 }, { x: ancho / 2, y: alto / 2 }, { x: -ancho / 2, y: alto / 2 },
];

const cmDe = (p: Pieza) => largoRegla(p.datos?.cm);
const gradosDe = (p: Pieza) => gradosValidos(p.datos?.grados);

/** Cambia un dato de la pieza `p` dentro de la lista. */
const conDato = (p: Pieza, todas: readonly Pieza[], campo: string, valor: number): Pieza[] =>
  todas.map(q => (q.id === p.id ? { ...q, datos: { ...q.datos, [campo]: valor } } : q));

const largoVecino = (cm: number, paso: 1 | -1): number => {
  const i = LARGOS_REGLA.indexOf(largoRegla(cm));
  return LARGOS_REGLA[Math.min(LARGOS_REGLA.length - 1, Math.max(0, i + paso))];
};

const ACCIONES_REGLA: readonly AccionPieza[] = [
  {
    id: 'med-regla-mas',
    nombre: 'Alargar la regla',
    icono: ChevronsRight,
    visible: p => cmDe(p) < LARGOS_REGLA[LARGOS_REGLA.length - 1],
    aplicar: (p, todas) => conDato(p, todas, 'cm', largoVecino(cmDe(p), 1)),
  },
  {
    id: 'med-regla-menos',
    nombre: 'Acortar la regla',
    icono: ChevronsLeft,
    visible: p => cmDe(p) > LARGOS_REGLA[0],
    aplicar: (p, todas) => conDato(p, todas, 'cm', largoVecino(cmDe(p), -1)),
  },
];

const accionAngulo = (id: string, nombre: string, icono: AccionPieza['icono'], delta: number): AccionPieza => ({
  id,
  nombre,
  icono,
  visible: p => (delta > 0 ? gradosDe(p) < GRADOS_MAX : gradosDe(p) > GRADOS_MIN),
  aplicar: (p, todas) => conDato(p, todas, 'grados', cambiarGrados(gradosDe(p), delta)),
});

const ACCIONES_ANGULO: readonly AccionPieza[] = [
  accionAngulo('med-abrir-5', 'Abrir 5°', ChevronsUp, 5),
  accionAngulo('med-cerrar-5', 'Cerrar 5°', ChevronsDown, -5),
  accionAngulo('med-abrir-1', 'Abrir 1°', Plus, 1),
  accionAngulo('med-cerrar-1', 'Cerrar 1°', Minus, -1),
];

export const DEFINICIONES_MEDIDA: readonly DefinicionPieza[] = [
  {
    tipo: 'med-regla',
    nombre: 'Regla',
    etiqueta: (p, t) => t('Regla de {n} cm', { n: cmDe(p) }),
    tam: p => tamRegla(cmDe(p)),
    contorno: p => { const t = tamRegla(cmDe(p)); return rect(t.ancho, t.alto); },
    Dibujo: DibujoRegla,
    encaje: 'ninguno',
    pasoGiro: 5,
    acciones: ACCIONES_REGLA,
    datosValidos: datosRegla,
  },
  {
    tipo: 'med-transportador',
    nombre: 'Transportador',
    etiqueta: (_p, t) => t('Transportador de ángulos'),
    tam: () => tamTransportador(),
    contorno: () => contornoTransportador(),
    Dibujo: DibujoTransportador,
    encaje: 'ninguno',
    pasoGiro: 5,
  },
  {
    tipo: 'med-escuadra',
    nombre: 'Escuadra',
    etiqueta: (_p, t) => t('Escuadra de 45°'),
    tam: () => tamDe(verticesEscuadra()),
    contorno: () => verticesEscuadra(),
    Dibujo: DibujoEscuadra,
    encaje: 'ninguno',
    pasoGiro: 5,
  },
  {
    tipo: 'med-cartabon',
    nombre: 'Cartabón',
    etiqueta: (_p, t) => t('Cartabón de 30° y 60°'),
    tam: () => tamDe(verticesCartabon()),
    contorno: () => verticesCartabon(),
    Dibujo: DibujoCartabon,
    encaje: 'ninguno',
    pasoGiro: 5,
    volteable: true,
  },
  {
    tipo: 'med-angulo',
    nombre: 'Ángulo',
    etiqueta: (p, t) => t('Ángulo de {n} grados', { n: gradosDe(p) }),
    tam: () => ({ ancho: LADO_ANGULO, alto: LADO_ANGULO }),
    contorno: p => contornoAngulo(gradosDe(p)),
    Dibujo: DibujoAngulo,
    encaje: 'ninguno',
    pasoGiro: 15,
    acciones: ACCIONES_ANGULO,
    datosValidos: datosAngulo,
  },
];

/* ── Recursos del menú ── */

export const RECURSOS_MEDIDA: readonly ElementoRecurso[] = [
  {
    id: 'p:med-regla',
    categoria: 'medida',
    nombre: 'Regla',
    descripcion: 'Translúcida, en centímetros y milímetros; se alarga hasta 30 cm.',
    icono: <Ruler size={19} />,
    acento: '#d4a017',
    palabras: ['medir', 'longitud', 'centímetros', 'milímetros', 'segmento'],
    que: { clase: 'piezas', piezas: [{ tipo: 'med-regla', dx: 0, dy: 0, datos: { cm: 20 } }] },
  },
  {
    id: 'p:med-transportador',
    categoria: 'medida',
    nombre: 'Transportador',
    descripcion: 'Mide y dibuja ángulos de 0° a 180°, con la escala en los dos sentidos.',
    icono: <DraftingCompass size={19} />,
    acento: '#3a7bd5',
    palabras: ['ángulos', 'grados', 'medir'],
    que: { clase: 'piezas', piezas: [{ tipo: 'med-transportador', dx: 0, dy: 0 }] },
  },
  {
    id: 'p:med-escuadra',
    categoria: 'medida',
    nombre: 'Escuadra',
    descripcion: 'Para trazar paralelas y perpendiculares, con un ángulo recto y dos de 45°.',
    icono: <TriangleRight size={19} />,
    acento: '#1fa2a6',
    palabras: ['perpendicular', 'paralela', 'ángulo recto', 'dibujo técnico'],
    que: { clase: 'piezas', piezas: [{ tipo: 'med-escuadra', dx: 0, dy: 0 }] },
  },
  {
    id: 'p:med-cartabon',
    categoria: 'medida',
    nombre: 'Cartabón',
    descripcion: 'El compañero de la escuadra, con ángulos de 30°, 60° y 90°.',
    icono: <Triangle size={19} />,
    acento: '#3fae5a',
    palabras: ['perpendicular', 'paralela', 'ángulo', 'dibujo técnico'],
    que: { clase: 'piezas', piezas: [{ tipo: 'med-cartabon', dx: 0, dy: 0 }] },
  },
  {
    id: 'p:med-angulo',
    categoria: 'medida',
    nombre: 'Ángulo',
    descripcion: 'Un ángulo que se abre y se cierra grado a grado y dice cuánto mide.',
    icono: <Radius size={19} />,
    acento: '#f28c28',
    palabras: ['grados', 'agudo', 'recto', 'obtuso', 'llano', 'abertura'],
    que: { clase: 'piezas', piezas: [{ tipo: 'med-angulo', dx: 0, dy: 0, datos: { grados: 60 } }] },
  },
];
