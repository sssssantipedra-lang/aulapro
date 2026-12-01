/**
 * Lo que dice «Puzlabras» tras comprobar (docs/JUEGOS_DISENO.md, apartado 15.7), en la lengua de las palabras: la regla
 * de un fallo (la primera vez sin la solución; la segunda, con la forma buena de la pieza, nunca la palabra entera), la
 * del repaso (con la palabra resuelta), la tarjeta del acierto trampa y la glosa de cada morfema. Puro: las reglas y las
 * glosas vienen de `bancos/puzle/`.
 */
import { BIEN, EXISTE_CORTO, SIN_REPETIR, textoDeRegla, type NivelRegla, type VariablesRegla } from './bancos/puzle/reglas';
import { glosaDe } from './bancos/puzle/glosas';
import { asiPone, tieneMalsonante, type IdRegla, type PalabraPuzle, type Veredicto } from './puzlePiezas';

const M = (s: string, lengua: string) => s.toLocaleUpperCase(lengua === 'va' ? 'ca' : 'es');

/** Las piezas de la palabra en mayúsculas: QUE·SO en castellano, PA-PA-LLO-NA en valenciano. */
export const enPiezas = (item: Pick<PalabraPuzle, 'piezas' | 'lengua'>): string => M(asiPone(item.piezas, item.lengua), item.lengua);

function variables(item: PalabraPuzle, v: Veredicto, montado: readonly string[]): VariablesRegla {
  const k = Math.min(v.k, item.piezas.length - 1);
  const gem = v.gemela;
  // La gemela puesta en el sitio que imita: su pieza buena; en otro sitio (`sitio`), la buena de ese sitio
  const sitioBueno = gem && v.regla !== 'sitio' ? gem.imita : k;
  const bien = item.piezas[sitioBueno] ?? '';
  const sentidoBien = item.sentidos?.[sitioBueno];
  return {
    p: enPiezas(item), pal: M(item.palabra, item.lengua), asi: M(asiPone(montado, item.lengua), item.lengua),
    otra: v.otra ? M(v.otra, item.lengua) : '', bien: M(bien, item.lengua), mal: gem ? M(gem.texto, item.lengua) : '',
    gbien: glosaDe(bien, sentidoBien) ?? '', gmal: gem ? glosaDe(gem.texto, gem.sentido) ?? '' : '',
    partes: item.piezas.join(' + '), n: String(item.piezas.length), f: String(v.cuantas ?? 1),
  };
}

/**
 * La explicación de un fallo: la regla (`segunda`: con la forma buena de la pieza) y, si lo montado es otra palabra que
 * existe y la regla es la de una gemela, la frase de que existe delante. Si lo montado forma una palabra malsonante,
 * no se repite («Así pone…»).
 */
export function explicacionDe(item: PalabraPuzle, v: Veredicto, montado: readonly string[], segunda: boolean): string {
  return explicar(item, v, montado, segunda ? 'dos' : 'uno');
}

/** La explicación del repaso del final, ya con la palabra resuelta. */
export const explicacionFinal = (item: PalabraPuzle, v: Veredicto): string => explicar(item, v, item.piezas, 'fin');

function explicar(item: PalabraPuzle, v: Veredicto, montado: readonly string[], nivel: NivelRegla): string {
  if (v.bien || !v.regla) return '';
  const vars = variables(item, v, montado);
  if (nivel === 'uno' && (v.regla === 'orden' || v.regla === 'compuesta') && tieneMalsonante(montado, item.lengua)) return SIN_REPETIR[item.lengua];
  const regla = textoDeRegla(item.lengua, v.regla, nivel, vars);
  if (nivel !== 'fin' && v.otra && v.regla !== 'existe') return `${EXISTE_CORTO[item.lengua].replace('{otra}', vars.otra ?? '')} ${regla}`;
  return regla;
}

/** La regla de la gemela trampa de una palabra (la del primer grupo que no es de vocal), con la forma buena. */
export function reglaTrampa(item: PalabraPuzle): IdRegla | null {
  return item.gemelas.find(g => g.grupo === 0 && g.regla !== 'vocal')?.regla ?? null;
}

/** La tarjeta del acierto a la primera de una palabra trampa: «¡Bien! QUE·SO: va QUE, no CE.» */
export function tarjetaTrampa(item: PalabraPuzle): string | null {
  const g = item.gemelas.find(x => x.grupo === 0 && x.regla !== 'vocal');
  if (!g) return null;
  const v: Veredicto = { bien: false, k: g.imita, regla: g.regla, otra: null, gemela: g };
  return `${BIEN[item.lengua]} ${textoDeRegla(item.lengua, g.regla, 'fin', variables(item, v, item.piezas))}`;
}

/** La glosa de cada pieza de una palabra de morfemas (en las raíces y las palabras de una compuesta, nada). */
export const glosasDePiezas = (item: PalabraPuzle): (string | null)[] =>
  item.piezas.map((p, k) => (item.partes?.[k] === 'prefijo' || item.partes?.[k] === 'sufijo' ? glosaDe(p, item.sentidos?.[k]) ?? null : null));
