/**
 * «El ahorcado», castellano, 1.º y 2.º de Primaria (docs/JUEGOS_DISENO.md, apartado 16.10): no se escribe a mano.
 * Las palabras salen del diccionario de dibujos (`dibujosPara('es', { soloDibujo: true })`, sin las ambiguas), con la
 * categoría de su tema y sin definición (la pista es el dibujo); se quedan las de una sola palabra, de 3 a 8 letras,
 * que no están en `EXCLUIDAS_P12_ES` y tienen pareja de firma en su foco («Palabras cortas» o «Más largas»), para que
 * los dos equipos reciban a la vez una palabra igual de difícil.
 *
 * `REGLAS_P12_ES` da regla a las que tienen una dificultad que ya se trabaja en 1.º y 2.º (h, mb y mp, rr, ll, qu,
 * gue y gui, güi, c y z, j), que sale en «La palabra»; las demás van sin regla.
 *
 * `p12.ts` (las tres lenguas) puede usar `entradasP12Es` tal cual.
 */
import { dibujosPara } from '../../dibujos';
import { firmaAhorcado, focoDeP12, idAhorcado, letrasDe, LIMITES, type EntradaAhorcado, type ReglaEs } from './tipos';

/**
 * Las que no salen en 1.º y 2.º: ortografía demasiado difícil para seis o siete años o palabras poco frecuentes. Pueden
 * salir desde 3.º, escritas a mano y con su definición.
 */
export const EXCLUIDAS_P12_ES: readonly string[] = [
  'pizza', // zz de una palabra que viene del italiano
  'xilófono', // x inicial, poco frecuente
  'ábaco', // poco frecuente
  'puzle', // zl, poco frecuente al escribir
  'pulmones', // dentro del cuerpo: el dibujo no lo dice a esta edad
  'comba', // el dibujo es una cuerda de saltar: muchos la llaman «cuerda»
  'peonza', // en muchos sitios, «trompo»
  'copo', // el dibujo se nombra «nieve»
];

/** La regla de las de 1.º y 2.º que tienen una dificultad trabajada a esta edad. */
export const REGLAS_P12_ES: Readonly<Record<string, ReglaEs>> = {
  // h
  huevo: 'h-hue-hie', hormiga: 'h-uso', helado: 'h-uso', hada: 'h-uso', hospital: 'h-uso', búho: 'h-intercalada', cohete: 'h-intercalada',
  // mb y mp
  bombero: 'b-mb', tambor: 'b-mb', campana: 'm-pb', columpio: 'm-pb', trompeta: 'm-pb',
  // rr
  perro: 'rr', zorro: 'rr', guitarra: 'rr', pizarra: 'rr',
  // ll
  ballena: 'll-uso', gallina: 'll-uso', caballo: 'll-uso', llave: 'll-uso', olla: 'll-uso', lluvia: 'll-uso', medalla: 'll-uso',
  ardilla: 'll-illo', castillo: 'll-illo',
  // qu, gue y gui, güi
  queso: 'qu', parque: 'qu', bloques: 'qu', pingüino: 'g-dieresis',
  // c y z
  cebra: 'c-ce-ci', cerdo: 'c-ce-ci', princesa: 'c-ce-ci', lápices: 'z-plural', calabaza: 'z-za-zo-zu', manzana: 'z-za-zo-zu', zapatos: 'z-za-zo-zu',
  // j
  conejo: 'j-uso', oveja: 'j-uso', abeja: 'j-uso', tijeras: 'j-uso', jirafa: 'j-uso', granja: 'j-uso', naranja: 'j-uso',
  // y final
  rey: 'y-final',
};

/** Las entradas de 1.º y 2.º en castellano, ya con su foco y su firma, solo las que tienen pareja en su foco. */
export function entradasP12Es(): EntradaAhorcado[] {
  const { min, max } = LIMITES.p12;
  const fuera = new Set(EXCLUIDAS_P12_ES);
  const todas: EntradaAhorcado[] = [];
  for (const d of dibujosPara('es', { soloDibujo: true })) {
    const palabra = d.es.palabra.toLocaleLowerCase('es');
    const n = letrasDe(palabra).length;
    if (fuera.has(palabra) || /[\s-]/.test(palabra) || n < min || n > max) continue;
    todas.push({
      id: idAhorcado('es', 'p12', palabra), tramos: ['p12'], foco: focoDeP12(palabra), firma: firmaAhorcado(palabra),
      lengua: 'es', tramo: 'p12', palabra, categoria: d.tema, definicion: null, dibujo: d.id,
      regla: REGLAS_P12_ES[palabra] ?? null, ojo: false,
    });
  }
  // Solo las que tienen pareja de firma en su foco
  const cuenta = new Map<string, number>();
  for (const e of todas) cuenta.set(`${e.foco}|${e.firma}`, (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) + 1);
  return todas.filter(e => (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) >= 2);
}
