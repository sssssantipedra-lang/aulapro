/**
 * El banco de «El ahorcado» (docs/JUEGOS_DISENO.md, apartado 16.13): junta, por lengua y tramo, las palabras de 1.º y
 * 2.º (que salen de los dibujos: `entradasP12Es`, `entradasP12Va` y `entradasP12En`) y los bancos escritos a mano de
 * 3.º a 4.º de ESO, ya leídos con su id, su foco y su firma (`leerEscrita`). Se construye una vez por lengua y tramo,
 * al pedirlo, y se carga solo con el juego.
 */
import type { Tramo } from '../../tramos';
import { entradasP12En } from './en-p12';
import { EN_E12 } from './en-e12';
import { EN_E34 } from './en-e34';
import { EN_P34 } from './en-p34';
import { EN_P56 } from './en-p56';
import { entradasP12Es } from './es-p12';
import { ES_E12 } from './es-e12';
import { ES_E34 } from './es-e34';
import { ES_P34 } from './es-p34';
import { ES_P56 } from './es-p56';
import { entradasP12Va } from './va-p12';
import { VA_E12 } from './va-e12';
import { VA_E34 } from './va-e34';
import { VA_P34 } from './va-p34';
import { VA_P56 } from './va-p56';
import { leerEscrita, type BancoEscrito, type EntradaAhorcado, type LenguaAhorcado } from './tipos';

export { textoRegla } from './reglas';

/** Los bancos escritos a mano de cada lengua (de 3.º a 4.º de ESO). */
export const ESCRITOS: Readonly<Record<LenguaAhorcado, readonly BancoEscrito<LenguaAhorcado>[]>> = {
  es: [ES_P34, ES_P56, ES_E12, ES_E34],
  va: [VA_P34, VA_P56, VA_E12, VA_E34],
  en: [EN_P34, EN_P56, EN_E12, EN_E34],
} as Readonly<Record<LenguaAhorcado, readonly BancoEscrito<LenguaAhorcado>[]>>;

const P12: Readonly<Record<LenguaAhorcado, () => EntradaAhorcado[]>> = { es: entradasP12Es, va: entradasP12Va, en: entradasP12En };

const cache = new Map<string, readonly EntradaAhorcado[]>();

/** Las palabras de una lengua y un tramo (vacío si el tramo no tiene banco en esa lengua). */
export function bancoAhorcado(lengua: LenguaAhorcado, tramo: Tramo): readonly EntradaAhorcado[] {
  const clave = `${lengua}|${tramo}`;
  const ya = cache.get(clave);
  if (ya) return ya;
  const lista = tramo === 'p12'
    ? P12[lengua]()
    : (ESCRITOS[lengua].find(b => b.tramo === tramo)?.entradas ?? []).map(e => leerEscrita(lengua, tramo, e));
  cache.set(clave, lista);
  return lista;
}
