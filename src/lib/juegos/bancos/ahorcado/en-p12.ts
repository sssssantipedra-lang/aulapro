/**
 * «El ahorcado» («Hangman»), inglés, 1.º y 2.º de Primaria (docs/JUEGOS_DISENO.md, apartado 16.10): no se escribe a
 * mano. Las palabras salen del diccionario de dibujos (`dibujosPara('en', { soloDibujo: true })`, que ya deja fuera las
 * ambiguas, las que tienen otro nombre corriente), con la categoría de su tema y sin definición (la pista es el
 * dibujo); se quedan las de una sola palabra, de 3 a 8 letras, que no están en `EXCLUIDAS_P12_EN` y tienen pareja de
 * firma en su foco («Palabras cortas» o «Más largas»), para que los dos equipos reciban a la vez una palabra igual de
 * difícil.
 *
 * `REGLAS_P12_EN` da regla a las que tienen una dificultad de las que ya se ven en 1.º y 2.º (ck, tch, ph, wh, la e
 * muda, ee y ea, ai y ay, oa, las consonantes dobles y -le), que sale en «La palabra»; las demás van sin regla.
 */
import { dibujosPara } from '../../dibujos';
import { firmaAhorcado, focoDeP12, idAhorcado, letrasDe, LIMITES, type EntradaAhorcado, type ReglaEn } from './tipos';

/**
 * Las que no salen en 1.º y 2.º: poco frecuentes a esta edad o de dentro del cuerpo (el dibujo no lo dice a seis
 * años). Algunas salen desde 3.º, escritas a mano y con su definición.
 */
export const EXCLUIDAS_P12_EN: readonly string[] = [
  'abacus', // poco frecuente
  'potion', // poco frecuente
  'lungs', // dentro del cuerpo: sale en 3.º y 4.º, con su definición
  'stomach', // dentro del cuerpo: sale en 3.º y 4.º, con su definición
  'brain', // dentro del cuerpo
  'maracas', // poco frecuente
  'mammoth', // poco frecuente
];

/** La regla de las de 1.º y 2.º que tienen una dificultad que ya se ve a esta edad. */
export const REGLAS_P12_EN: Readonly<Record<string, ReglaEn>> = {
  // ck, tch, ph, wh
  duck: 'ck', rocket: 'ck', blocks: 'ck', witch: 'tch', dolphin: 'ph', elephant: 'ph', sphere: 'ph', whale: 'wh',
  // la e muda que alarga la vocal
  cake: 'magic-e', kite: 'magic-e', cube: 'magic-e', cone: 'magic-e', nose: 'magic-e', snake: 'magic-e',
  // ee, ea, ai, ay, oa
  bee: 'ee-ea', tree: 'ee-ea', sheep: 'ee-ea', cheese: 'ee-ea', beach: 'ee-ea',
  train: 'ai-ay', rain: 'ai-ay', snail: 'ai-ay', coat: 'oa-ow', soap: 'oa-ow',
  // consonantes dobles y -le
  rabbit: 'double-consonant', carrot: 'double-consonant', dress: 'double-consonant',
  apple: 'le-ending', table: 'le-ending', candle: 'le-ending', castle: 'silent-t',
  // c y g suaves, qu
  pencils: 'c-soft', giraffe: 'g-soft', orange: 'g-soft', bridge: 'g-soft',
};

/** Las entradas de 1.º y 2.º en inglés, ya con su foco y su firma, solo las que tienen pareja en su foco. */
export function entradasP12En(): EntradaAhorcado[] {
  const { min, max } = LIMITES.p12;
  const fuera = new Set(EXCLUIDAS_P12_EN);
  const todas: EntradaAhorcado[] = [];
  const vistas = new Set<string>();
  for (const d of dibujosPara('en', { soloDibujo: true })) {
    const palabra = d.en.palabra.toLocaleLowerCase('en');
    const n = letrasDe(palabra).length;
    if (fuera.has(palabra) || vistas.has(palabra) || /[\s'’-]/.test(palabra) || n < min || n > max) continue;
    vistas.add(palabra);
    todas.push({
      id: idAhorcado('en', 'p12', palabra), tramos: ['p12'], foco: focoDeP12(palabra), firma: firmaAhorcado(palabra),
      lengua: 'en', tramo: 'p12', palabra, categoria: d.tema, definicion: null, dibujo: d.id,
      regla: REGLAS_P12_EN[palabra] ?? null, ojo: false,
    });
  }
  // Solo las que tienen pareja de firma en su foco
  const cuenta = new Map<string, number>();
  for (const e of todas) cuenta.set(`${e.foco}|${e.firma}`, (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) + 1);
  return todas.filter(e => (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) >= 2);
}
