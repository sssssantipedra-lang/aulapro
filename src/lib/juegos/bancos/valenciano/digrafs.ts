/**
 * Los dígrafos de «Encaixa!» en 1.º y 2.º (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6, «Dígrafs»): palabras con
 * dibujo del catálogo con un hueco donde va ll, ny, ix o tx. Se escribe la palabra con el dígrafo entre corchetes
 * («cava[ll]»). Revisadas a mano una a una: **ninguna pieza de la cinta forma otra palabra correcta** en el hueco
 * (por eso no están «peix», que con LL sería «pell», ni «cabanya», que con N sería «cabana», ni «estrella», que con
 * NY sería «estrenya»; tras la revisión del 1-12-2026, tampoco «llit», «ull», «olla», «lleó», «llop», «bruixa» ni
 * «aixeta», que con N, X o L serían «nit», «un», «ona», «neó», «xop», «bruna» y «aleta», ni «sabatilles», por si
 * «sabatines»; la prueba del banco lo vigila con `PARAULES_PROHIBIDES`). «Cavall» se queda: con N sería «cavan», que
 * no es una forma valenciana (la GNV da «caven»). Las palabras son las de `lib/juegos/dibujos.ts` (DNV) o, si el dibujo no está allí, las del
 * mismo DNV («cavaller», «sabatilles», «senyal»).
 */
import type { Digraf } from '../../encaixaRegles';

export interface ParaulaDigraf {
  id: string;
  /** Con el dígrafo entre corchetes: «cava[ll]». */
  marcada: string;
  dibuix: string;
}

const D = (marcada: string, dibuix: string): ParaulaDigraf => ({ id: marcada.replace(/\[/g, '_').replace(/\]/g, '_'), marcada, dibuix });

export const DIGRAF_PARAULES: readonly ParaulaDigraf[] = [
  // LL
  D('cava[ll]', 'ani-caballo'),
  D('ove[ll]a', 'ani-oveja'),
  D('coni[ll]', 'ani-conejo'),
  D('abe[ll]a', 'ani-abeja'),
  D('caste[ll]', 'his-castillo'),
  D('[ll]ibre', 'esc-libro'),
  D('[ll]una', 'esp-luna'),
  D('oce[ll]', 'ani-pajaro'),
  D('ore[ll]a', 'cue-oreja'),
  D('papa[ll]ona', 'ani-mariposa'),
  D('meda[ll]a', 'esc-medalla'),
  D('[ll]anterna', 'obj-linterna'),
  D('u[ll]eres', 'tie-gafas'),
  D('ga[ll]ina', 'ani-gallina'),
  D('cava[ll]er', 'his-caballero'),
  D('motxi[ll]a', 'esc-mochila'),
  D('pinze[ll]s', 'art-pinceles'),
  D('cerve[ll]', 'cue-cerebro'),
  // NY
  D('munta[ny]a', 'nat-montana'),
  D('casta[ny]es', 'fes-castanas'),
  D('se[ny]al', 'seg-stop'),
  // IX
  D('madu[ix]a', 'com-fresa'),
  // TX
  D('co[tx]e', 'tra-coche'),
  D('mo[tx]illa', 'esc-mochila'),
];

/**
 * Lo que formaría una pieza de la cinta en el hueco de alguna palabra que ya no está (o que nunca entró): otras
 * palabras correctas. La prueba del banco pone cada pieza del foco en cada hueco y comprueba que no sale ninguna.
 */
export const PARAULES_PROHIBIDES: readonly string[] = [
  'nit', 'un', 'ona', 'neó', 'xop', 'bruna', 'aleta', 'pell', 'cabana', 'estrenya', 'sabatines', 'calla', 'collí',
  'cana', 'pena', 'bany', 'any', 'coll', 'xixa',
];

/** El dígrafo de la palabra y lo que va antes y después del hueco. */
export function partsDigraf(p: ParaulaDigraf): { abans: string; digraf: Digraf; despres: string; paraula: string } {
  const m = /^(.*)\[(ll|ny|ix|tx)\](.*)$/.exec(p.marcada);
  if (!m) throw new Error(`Dígraf mal escrit: ${p.marcada}`);
  return { abans: m[1], digraf: m[2] as Digraf, despres: m[3], paraula: m[1] + m[2] + m[3] };
}
