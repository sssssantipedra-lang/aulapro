/**
 * Dinero en euros de «Pizarra y herramientas» (7-12-2026): definiciones de las monedas y los billetes y recursos
 * del menú. La lógica (valores, total, cambio) está en `lib/manipulativos/dinero.ts`; los dibujos, en
 * `dineroDibujos.tsx`.
 */

import { Coins, Banknote, Wallet, ArrowDownUp } from 'lucide-react';
import type { AccionPieza, DefinicionPieza, ElementoRecurso, PiezaNueva, Punto } from '../../../lib/manipulativos/tipos';
import {
  TIPO_MONEDA, TIPO_BILLETE, CENTIMOS_MONEDAS, EUROS_BILLETES, DIAMETRO_MONEDA, MEDIDA_BILLETE, COLORES_BILLETE,
  METAL, centDeMoneda, eurosDeBillete, datosMonedaValidos, datosBilleteValidos, cambiarPieza,
} from '../../../lib/manipulativos/dinero';
import { rectangulo } from '../../../lib/manipulativos/algebra';
import { DibujoMoneda, DibujoBillete } from './dineroDibujos';

/** Un círculo aproximado por 24 puntos. */
function circulo(r: number): Punto[] {
  return Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
}

const CAMBIAR_MONEDA: AccionPieza = {
  id: 'din-cambiar',
  nombre: 'Cambiar en monedas',
  icono: ArrowDownUp,
  visible: p => centDeMoneda(p) > 1,
  aplicar: (p, todas, { nuevoId }) => cambiarPieza(p, todas, nuevoId),
};

const CAMBIAR_BILLETE: AccionPieza = {
  id: 'din-cambiar',
  nombre: 'Cambiar en billetes o monedas',
  icono: ArrowDownUp,
  aplicar: (p, todas, { nuevoId }) => cambiarPieza(p, todas, nuevoId),
};

export const DEFINICIONES_DINERO: readonly DefinicionPieza[] = [
  {
    tipo: TIPO_MONEDA,
    nombre: 'Moneda',
    etiqueta: (p, t) => {
      const c = centDeMoneda(p);
      if (c === 1) return t('Moneda de 1 céntimo');
      if (c < 100) return t('Moneda de {n} céntimos', { n: c });
      if (c === 100) return t('Moneda de 1 euro');
      return t('Moneda de {n} euros', { n: c / 100 });
    },
    tam: p => { const d = DIAMETRO_MONEDA[centDeMoneda(p)]; return { ancho: d, alto: d }; },
    contorno: p => circulo(DIAMETRO_MONEDA[centDeMoneda(p)] / 2),
    Dibujo: DibujoMoneda,
    encaje: 'ninguno',
    acciones: [CAMBIAR_MONEDA],
    datosValidos: datosMonedaValidos,
  },
  {
    tipo: TIPO_BILLETE,
    nombre: 'Billete',
    etiqueta: (p, t) => t('Billete de {n} euros', { n: eurosDeBillete(p) }),
    tam: p => MEDIDA_BILLETE[eurosDeBillete(p)],
    contorno: p => rectangulo(MEDIDA_BILLETE[eurosDeBillete(p)]),
    Dibujo: DibujoBillete,
    encaje: 'ninguno',
    pasoGiro: 90,
    acciones: [CAMBIAR_BILLETE],
    datosValidos: datosBilleteValidos,
  },
];

const moneda = (cent: number, dx: number, dy: number): PiezaNueva => ({ tipo: TIPO_MONEDA, dx, dy, datos: { cent } });
const billete = (euros: number, dx: number, dy: number): PiezaNueva => ({ tipo: TIPO_BILLETE, dx, dy, datos: { euros } });

/**
 * El monedero: un billete de 20, uno de 10 y dos de 5 arriba; debajo, dos monedas de cada valor de 2 € a 10 c y
 * una de 5, 2 y 1 céntimo. En total, 47,68 €: da para comprar, pagar y devolver el cambio.
 */
function monedero(): PiezaNueva[] {
  const out: PiezaNueva[] = [
    billete(20, -140, -195), billete(10, 140, -195), billete(5, -140, -45), billete(5, 140, -45),
  ];
  const fila1 = [200, 200, 100, 100, 50, 50, 20, 20];
  const fila2 = [10, 10, 5, 2, 1];
  let x = -fila1.reduce((s, c) => s + DIAMETRO_MONEDA[c] + 10, -10) / 2;
  for (const c of fila1) { const d = DIAMETRO_MONEDA[c]; out.push(moneda(c, x + d / 2, 70)); x += d + 10; }
  x = -fila2.reduce((s, c) => s + DIAMETRO_MONEDA[c] + 10, -10) / 2;
  for (const c of fila2) { const d = DIAMETRO_MONEDA[c]; out.push(moneda(c, x + d / 2, 135)); x += d + 10; }
  return out;
}

const PALABRAS = ['dinero', 'euro', 'euros', 'céntimo', 'moneda', 'billete', 'comprar', 'cambio', 'pagar'];

function nombreMoneda(c: number): string {
  if (c === 1) return 'Moneda de 1 céntimo';
  if (c < 100) return 'Moneda de {n} céntimos';
  if (c === 100) return 'Moneda de 1 euro';
  return 'Moneda de {n} euros';
}

/** Recursos del menú: el monedero, cada moneda y cada billete. */
export const RECURSOS_DINERO: readonly ElementoRecurso[] = [
  {
    id: 'p:din-monedero',
    categoria: 'dinero',
    nombre: 'Monedero',
    descripcion: 'Billetes y monedas surtidos para comprar, pagar y dar el cambio.',
    icono: <Wallet size={22} aria-hidden />,
    acento: '#A45D1E',
    palabras: PALABRAS,
    que: { clase: 'piezas', piezas: monedero() },
  },
  ...CENTIMOS_MONEDAS.map((c): ElementoRecurso => ({
    id: `p:din-moneda-${c}`,
    categoria: 'dinero',
    nombre: nombreDeRecurso(nombreMoneda(c), c < 100 ? c : c / 100),
    descripcion: c <= 5
      ? 'Moneda de cobre, de las pequeñas.'
      : c < 100 ? 'Moneda dorada de céntimos.' : 'Moneda de dos metales, de euros.',
    icono: <Coins size={22} aria-hidden />,
    acento: (c <= 5 ? METAL.cobre : c < 100 ? METAL.oro : METAL.plata).borde,
    palabras: PALABRAS,
    que: { clase: 'piezas', piezas: [moneda(c, 0, 0)] },
  })),
  ...EUROS_BILLETES.map((e): ElementoRecurso => ({
    id: `p:din-billete-${e}`,
    categoria: 'dinero',
    nombre: nombreDeRecurso('Billete de {n} euros', e),
    descripcion: 'Billete de euros, con el valor bien grande.',
    icono: <Banknote size={22} aria-hidden />,
    acento: COLORES_BILLETE[e].franja,
    palabras: PALABRAS,
    que: { clase: 'piezas', piezas: [billete(e, 0, 0)] },
  })),
];

/**
 * El menú pasa `nombre` por `t` sin variables, así que cada recurso lleva su propia clave ya con el número
 * («Moneda de 50 céntimos»). Todas están traducidas en `i18n/tanda/manipAlgebra.ts`.
 */
function nombreDeRecurso(plantilla: string, n: number): string {
  return plantilla.replace('{n}', String(n));
}
