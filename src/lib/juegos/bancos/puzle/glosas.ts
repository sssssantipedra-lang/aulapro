/**
 * Las glosas de «Puzlabras» (docs/JUEGOS_DISENO.md, apartado 15.7): qué significa cada prefijo y cada sufijo del banco
 * de 5.º y 6.º, escritas una vez. Salen debajo de cada pieza al acertar una palabra de morfemas y en la regla de un
 * fallo («-ista es la persona que se dedica a algo; mira la definición»). Un sufijo con otro sentido lleva `*`: «ero» es
 * la persona de un oficio (zapatero) y «ero*», lo que guarda algo (florero). Solo castellano: el valenciano tiene los
 * prefijos y sufijos para más adelante.
 */
export const GLOSAS_ES: Readonly<Record<string, string>> = {
  // Prefijos
  in: 'no',
  im: 'no',
  des: 'lo contrario, quitar',
  re: 'volver a',
  sub: 'debajo de',
  super: 'por encima, muy grande',
  hiper: 'muchísimo',
  pre: 'antes de',
  bi: 'dos',
  tri: 'tres',
  multi: 'muchos',
  semi: 'medio',
  co: 'junto con',
  anti: 'contra',
  ex: 'que ya no es',
  mini: 'pequeño',
  inter: 'entre varios',
  // Sufijos
  ero: 'persona de un oficio',
  'ero*': 'cosa que guarda algo',
  ería: 'tienda o taller',
  ista: 'persona que se dedica a algo',
  ito: 'pequeño',
  ita: 'pequeña',
  ona: 'grande',
  azo: 'golpe',
  oso: 'que tiene mucho',
  able: 'que se puede',
};

/** La glosa de un morfema (con su sentido, si lo lleva). */
export const glosaDe = (morfema: string, sentido?: string): string | undefined => GLOSAS_ES[sentido ?? morfema] ?? GLOSAS_ES[morfema];
