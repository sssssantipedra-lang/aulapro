/**
 * Piezas libres de «Números» (7-12-2026): definiciones (`DEFINICIONES_NUMEROS`) y recursos del menú lateral
 * (`RECURSOS_NUMEROS`). La lógica pura está en `lib/manipulativos/numeros.ts` y los dibujos en `numerosDibujo.tsx`:
 * este archivo no exporta componentes, solo datos, para que `react-refresh` no avise.
 */

import {
  Box, Boxes, Blocks, Calculator, ChartBarIncreasing, ChevronsDown, ChevronsUp, CircleDot, Diff, Eye, EyeOff,
  Grid3x3, Group, Hash, Minus, Parentheses, Plus, RectangleHorizontal, RefreshCw, Replace, Rows3, Square, SquarePlus,
  Ungroup,
} from 'lucide-react';
import type { DefinicionPieza, ElementoRecurso, Pieza, PiezaNueva, ValorDato } from '../../../lib/manipulativos/tipos';
import {
  COLORES_REGLETA, DIAMETRO_CONTADOR, LADO_FICHA, NOMBRE_SIGNO, ORDENES_MB, SIGNOS, TAM_MB, agruparDiez, conDatos,
  contornoMillar, darLaVuelta, datosContador, datosFicha, datosRegleta, datosSigno, descomponer, enFila,
  escaleraRegletas, limitarValor, puedeAgrupar, rectangulo, siguienteSigno, sumarAFicha, tamRegleta, textoValor,
  tipoMB, type OrdenMB,
} from '../../../lib/manipulativos/numeros';
import {
  DibujoCentena, DibujoContador, DibujoDecena, DibujoFicha, DibujoMillar, DibujoRegleta, DibujoSigno, DibujoUnidad,
} from './numerosDibujo';
import { ColoresRegletas } from './ColoresRegletas';

const cuadrado = (lado: number) => () => ({ ancho: lado, alto: lado });

/* ── Fichas de números ── */

const ficha: DefinicionPieza = {
  tipo: 'num-ficha',
  nombre: 'Ficha de número',
  etiqueta: (p, t) => {
    const { valor, blanca } = datosFicha(p.datos);
    return blanca ? t('Ficha en blanco') : t('Ficha con el número {n}', { n: textoValor(valor) });
  },
  tam: cuadrado(LADO_FICHA),
  contorno: () => rectangulo({ ancho: LADO_FICHA, alto: LADO_FICHA }),
  Dibujo: DibujoFicha,
  encaje: 'bordes',
  pasoGiro: 90,
  acciones: [
    { id: 'mas1', nombre: 'Sumar 1', icono: Plus, aplicar: (p, todas) => sumarAFicha(p, todas, 1) },
    { id: 'menos1', nombre: 'Restar 1', icono: Minus, aplicar: (p, todas) => sumarAFicha(p, todas, -1) },
    { id: 'mas10', nombre: 'Sumar 10', icono: ChevronsUp, aplicar: (p, todas) => sumarAFicha(p, todas, 10) },
    { id: 'menos10', nombre: 'Restar 10', icono: ChevronsDown, aplicar: (p, todas) => sumarAFicha(p, todas, -10) },
    {
      id: 'opuesto', nombre: 'Cambiar de signo', icono: Diff,
      visible: p => { const d = datosFicha(p.datos); return !d.blanca && d.valor !== 0; },
      aplicar: (p, todas) => conDatos(todas, p.id, { valor: limitarValor(-datosFicha(p.datos).valor) }),
    },
  ],
  datosValidos: d => ({ ...datosFicha(d) }),
};

/* ── Signos ── */

const signo: DefinicionPieza = {
  tipo: 'num-signo',
  nombre: 'Signo matemático',
  etiqueta: (p, t) => t(NOMBRE_SIGNO[datosSigno(p.datos).signo]),
  tam: cuadrado(LADO_FICHA),
  contorno: () => rectangulo({ ancho: LADO_FICHA, alto: LADO_FICHA }),
  Dibujo: DibujoSigno,
  encaje: 'bordes',
  pasoGiro: 90,
  acciones: [{
    id: 'otroSigno', nombre: 'Cambiar el signo@@manipulativo', icono: Replace,
    aplicar: (p, todas) => conDatos(todas, p.id, { signo: siguienteSigno(datosSigno(p.datos).signo) }),
  }],
  datosValidos: d => ({ ...datosSigno(d) }),
};

/* ── Regletas ── */

const regleta: DefinicionPieza = {
  tipo: 'num-regleta',
  nombre: 'Regleta',
  etiqueta: (p, t) => t('Regleta de {n}', { n: datosRegleta(p.datos).n }),
  tam: p => tamRegleta(datosRegleta(p.datos).n),
  contorno: p => rectangulo(tamRegleta(datosRegleta(p.datos).n)),
  Dibujo: DibujoRegleta,
  personalizar: { nombre: 'Colores de las regletas', Panel: ColoresRegletas },
  encaje: 'bordes',
  pasoGiro: 90,
  acciones: [
    {
      id: 'verNumero', nombre: 'Mostrar el número', icono: Eye,
      visible: p => !datosRegleta(p.datos).numero,
      aplicar: (p, todas) => conDatos(todas, p.id, { numero: true }),
    },
    {
      id: 'ocultarNumero', nombre: 'Ocultar el número', icono: EyeOff,
      visible: p => datosRegleta(p.datos).numero,
      aplicar: (p, todas) => conDatos(todas, p.id, { numero: false }),
    },
  ],
  datosValidos: d => ({ ...datosRegleta(d) }),
};

/* ── Bloques multibase ── */

const NOMBRE_MB: Record<OrdenMB, string> = {
  unidad: 'Unidad@@multibase', decena: 'Decena@@multibase', centena: 'Centena@@multibase', millar: 'Millar@@multibase',
};
const DIBUJO_MB = { unidad: DibujoUnidad, decena: DibujoDecena, centena: DibujoCentena, millar: DibujoMillar };

const multibase: DefinicionPieza[] = ORDENES_MB.map(o => ({
  tipo: tipoMB(o),
  nombre: NOMBRE_MB[o],
  etiqueta: (_p: Pieza, t) => t(NOMBRE_MB[o]),
  tam: () => TAM_MB[o],
  contorno: () => (o === 'millar' ? contornoMillar() : rectangulo(TAM_MB[o])),
  Dibujo: DIBUJO_MB[o],
  encaje: 'bordes' as const,
  pasoGiro: 90,
  acciones: [
    ...(o === 'unidad' ? [] : [{ id: 'descomponer', nombre: 'Descomponer', icono: Ungroup, aplicar: (p: Pieza, todas: readonly Pieza[], ctx: { nuevoId: () => string }) => descomponer(p, todas, ctx.nuevoId) }]),
    ...(o === 'millar' ? [] : [{ id: 'agrupar', nombre: 'Agrupar diez', icono: Group, visible: puedeAgrupar, aplicar: (p: Pieza, todas: readonly Pieza[], ctx: { nuevoId: () => string }) => agruparDiez(p, todas, ctx.nuevoId) }]),
  ],
}));

/* ── Contadores ── */

const contador: DefinicionPieza = {
  tipo: 'num-contador',
  nombre: 'Contador@@ficha',
  etiqueta: (p, t) => (datosContador(p.datos).cara === 'roja' ? t('Contador, cara roja') : t('Contador, cara amarilla')),
  tam: cuadrado(DIAMETRO_CONTADOR),
  contorno: () => Array.from({ length: 24 }, (_, k) => {
    const a = (k * Math.PI) / 12;
    return { x: (DIAMETRO_CONTADOR / 2) * Math.cos(a), y: (DIAMETRO_CONTADOR / 2) * Math.sin(a) };
  }),
  Dibujo: DibujoContador,
  encaje: 'ninguno',
  acciones: [
    { id: 'vuelta', nombre: 'Dar la vuelta', icono: RefreshCw, aplicar: (p, todas) => darLaVuelta(p, todas) },
    {
      id: 'verSigno', nombre: 'Mostrar el signo', icono: Eye,
      visible: p => !datosContador(p.datos).signo,
      aplicar: (p, todas) => conDatos(todas, p.id, { signo: true }),
    },
    {
      id: 'ocultarSigno', nombre: 'Ocultar el signo', icono: EyeOff,
      visible: p => datosContador(p.datos).signo,
      aplicar: (p, todas) => conDatos(todas, p.id, { signo: false }),
    },
  ],
  datosValidos: d => ({ ...datosContador(d) }),
};

export const DEFINICIONES_NUMEROS: DefinicionPieza[] = [ficha, signo, regleta, ...multibase, contador];

/* ── Recursos del menú ── */

const ACENTO = '#C9871A';
const ACENTO_REGLETAS = '#C9372F';
const ACENTO_MB = '#4F93D8';

const piezas = (lista: PiezaNueva[]) => ({ clase: 'piezas' as const, piezas: lista });
const una = (tipo: string, datos?: Record<string, ValorDato>) => piezas([{ tipo, dx: 0, dy: 0, datos }]);
const filaDeSignos = (signos: readonly string[]) =>
  piezas(enFila(signos.length, LADO_FICHA + 8, k => ({ tipo: 'num-signo', datos: { signo: signos[k] } })));

const regletasSueltas: ElementoRecurso[] = Array.from({ length: 10 }, (_, k) => ({
  id: `p:regleta-${k + 1}`,
  categoria: 'numeros',
  nombre: `Regleta de ${k + 1}`,
  descripcion: 'Una regleta suelta para componer y comparar',
  icono: <RectangleHorizontal size={20} />,
  acento: COLORES_REGLETA[k + 1] === '#EFE3CC' ? '#B9A27A' : COLORES_REGLETA[k + 1],
  palabras: ['regletas', 'Cuisenaire', 'longitud'],
  que: una('num-regleta', { n: k + 1, numero: false }),
}));

const DESCRIPCION_MB: Record<OrdenMB, string> = {
  unidad: 'Un cubito: vale 1',
  decena: 'Una barra de diez cubitos: vale 10',
  centena: 'Una placa de cien cubitos: vale 100',
  millar: 'Un cubo de mil cubitos: vale 1000',
};
const ICONO_MB = { unidad: Box, decena: Rows3, centena: Grid3x3, millar: Blocks };

const bloques: ElementoRecurso[] = ORDENES_MB.map(o => {
  const Icono = ICONO_MB[o];
  return {
    id: `p:mb-${o}`,
    categoria: 'numeros',
    nombre: NOMBRE_MB[o],
    descripcion: DESCRIPCION_MB[o],
    icono: <Icono size={20} />,
    acento: ACENTO_MB,
    palabras: ['bloques multibase', 'base 10', 'valor posicional'],
    que: una(tipoMB(o)),
  };
});

export const RECURSOS_NUMEROS: ElementoRecurso[] = [
  {
    id: 'p:fichas-0-9', categoria: 'numeros', nombre: 'Fichas del 0 al 9',
    descripcion: 'Diez fichas para formar, ordenar y comparar números',
    icono: <Hash size={20} />, acento: ACENTO, palabras: ['cifras', 'dígitos', 'números'],
    que: piezas(enFila(10, LADO_FICHA + 8, k => ({ tipo: 'num-ficha', datos: { valor: k, blanca: false } }))),
  },
  {
    id: 'p:ficha', categoria: 'numeros', nombre: 'Ficha de número',
    descripcion: 'Una ficha que sube y baja de uno en uno o de diez en diez',
    icono: <SquarePlus size={20} />, acento: ACENTO, palabras: ['contar', 'enteros', 'negativos'],
    que: una('num-ficha', { valor: 0, blanca: false }),
  },
  {
    id: 'p:ficha-blanco', categoria: 'numeros', nombre: 'Ficha en blanco',
    descripcion: 'Una ficha sin número: al sumar o restar empieza a contar desde 0',
    icono: <Square size={20} />, acento: ACENTO, palabras: ['vacía', 'incógnita'],
    que: una('num-ficha', { valor: 0, blanca: true }),
  },
  {
    id: 'p:signos-operar', categoria: 'numeros', nombre: 'Signos de operación',
    descripcion: 'Más, menos, por, entre e igual, para escribir operaciones con las fichas',
    icono: <Calculator size={20} />, acento: '#5873B5', palabras: ['sumar', 'restar', 'multiplicar', 'dividir'],
    que: filaDeSignos(SIGNOS.slice(0, 5)),
  },
  {
    id: 'p:signos-comparar', categoria: 'numeros', nombre: 'Signos de comparar y paréntesis',
    descripcion: 'Menor que, mayor que, igual y paréntesis, para comparar y agrupar',
    icono: <Parentheses size={20} />, acento: '#5873B5', palabras: ['mayor', 'menor', 'comparar'],
    que: filaDeSignos(['<', '>', '=', '(', ')']),
  },
  {
    id: 'p:regletas-escalera', categoria: 'numeros', nombre: 'Escalera de regletas',
    descripcion: 'Las diez regletas, de la 1 a la 10, en escalera',
    icono: <ChartBarIncreasing size={20} />, acento: ACENTO_REGLETAS, palabras: ['regletas', 'Cuisenaire', 'descomponer'],
    que: piezas(escaleraRegletas()),
  },
  ...regletasSueltas,
  ...bloques,
  {
    id: 'p:mb-diez-unidades', categoria: 'numeros', nombre: 'Diez unidades',
    descripcion: 'Para practicar el cambio: agrúpalas en una decena',
    icono: <Boxes size={20} />, acento: ACENTO_MB, palabras: ['bloques multibase', 'agrupar', 'llevadas'],
    que: piezas(enFila(10, 24 + 10, () => ({ tipo: tipoMB('unidad') }))),
  },
  {
    id: 'p:contadores', categoria: 'numeros', nombre: 'Contadores',
    descripcion: 'Cinco fichas redondas de dos caras para contar',
    icono: <CircleDot size={20} />, acento: '#E0A21C', palabras: ['contar', 'fichas', 'dos caras'],
    que: piezas(enFila(5, DIAMETRO_CONTADOR + 8, () => ({ tipo: 'num-contador', datos: { cara: 'amarilla', signo: false } }))),
  },
  {
    id: 'p:pares-cero', categoria: 'numeros', nombre: 'Pares cero',
    descripcion: 'Una ficha roja y una amarilla: juntas valen cero',
    icono: <Diff size={20} />, acento: '#DE4A3F', palabras: ['enteros', 'negativos', 'opuestos'],
    que: piezas(enFila(2, DIAMETRO_CONTADOR + 4, k => ({
      tipo: 'num-contador', datos: { cara: k === 0 ? 'amarilla' : 'roja', signo: true },
    }))),
  },
];
