/**
 * «El ahorcado» («El penjat»), valenciano, 1.º y 2.º de Primaria (docs/JUEGOS_DISENO.md, apartado 16.10): no se
 * escribe a mano. Las palabras salen del diccionario de dibujos (`dibujosPara('va', { soloDibujo: true })`, que ya deja
 * fuera las ambiguas y las `dubtosa`), con la categoría de su tema y sin definición (la pista es el dibujo); se quedan
 * las de una sola palabra, de 3 a 8 letras, que no están en `EXCLUIDAS_P12_VA` y tienen pareja de firma en su foco
 * («Paraules curtes» o «Paraules més llargues»), para que los dos equipos reciban a la vez una palabra igual de difícil.
 *
 * Tampoco salen las que la AVL acepta escritas de otra manera (las `acceptades` del dibujo y `formesAcceptades.ts`:
 * caragol y cargol, gos y ca, tomaca y tomàquet, espelma y candela…): con el dibujo solo, el alumnado no puede saber
 * cuál de las dos se busca.
 *
 * `REGLAS_P12_VA` da regla a las que tienen una dificultad que ya se trabaja en 1.º y 2.º (ll, ny, tx, tg y tj, ig, ix,
 * ss, rr, ç, z, qu, gu, dièresi, g y j, h, m davant p i b, b i v diferents del castellà), que sale en «La paraula»; las
 * demás van sin regla.
 */
import { dibujosPara } from '../../dibujos';
import { esAcceptada } from '../valenciano/formesAcceptades';
import { firmaAhorcado, focoDeP12, idAhorcado, letrasDe, LIMITES, type EntradaAhorcado, type ReglaVa } from './tipos';

/**
 * Las que no salen en 1.º y 2.º: poco frecuentes a esta edad, de dentro del cuerpo (el dibujo no lo dice a seis años)
 * o con un dibujo que se puede nombrar de otra manera. Pueden salir desde 3.º, escritas a mano y con su definición.
 */
export const EXCLUIDAS_P12_VA: readonly string[] = [
  'pizza', // zz de una palabra que viene del italiano
  'xilòfon', // instrumento poco frecuente
  'àbac', // poco frecuente
  'puzle', // poco frecuente al escribir
  'pulmons', // dentro del cuerpo
  'estómac', // dentro del cuerpo
  'tauleta', // el dibujo es una tableta: también se entiende como una taula xicoteta
  'poció', // poco frecuente
  'con', // el cuerpo geométrico, poco frecuente a esta edad
  // El DNV las da por buenas también de otra manera (estisores, bròcoli) y no están en `formesAcceptades.ts`: con el
  // dibujo solo, el alumnado no puede saber cuál se busca
  'tisores',
  'bròquil',
];

/** La regla de las de 1.º y 2.º que tienen una dificultad trabajada a esta edad. */
export const REGLAS_P12_VA: Readonly<Record<string, ReglaVa>> = {
  // ll
  abella: 'll', conill: 'll', ovella: 'll', orella: 'll', ull: 'll', castell: 'll', llibre: 'll', lluna: 'll', llop: 'll',
  lleó: 'll', llit: 'll', olla: 'll', medalla: 'll', estrella: 'll', llapis: 'll', gallina: 'll', illa: 'll', ulleres: 'll',
  pinzells: 'll',
  // ny
  muntanya: 'ny',
  // tx, tg y tj, ig, ix
  cotxe: 'tx', motxilla: 'tx', metge: 'tg-tj', formatge: 'tg-tj', platja: 'tg-tj', rellotge: 'tg-tj', estoig: 'ig',
  peix: 'ix', bruixa: 'ix', aixeta: 'ix',
  // rr
  guitarra: 'rr',
  // ç, z, c
  balança: 'c-cedilla', zebra: 'z', ocell: 'c-ce-ci', cervell: 'c-ce-ci',
  // qu, gu, dièresi
  quadern: 'qu', esquirol: 'qu', esquelet: 'qu', aigua: 'gu', pingüí: 'dieresi', raïm: 'dieresi',
  // g y j
  gelat: 'g-ge-gi', girafa: 'g-ge-gi', granja: 'j-ja-jo-ju', taronja: 'j-ja-jo-ju', pluja: 'j-ja-jo-ju',
  // h, m davant p i b, b i v
  hospital: 'h', tambor: 'mp-mb', trompeta: 'mp-mb', campana: 'mp-mb', bomber: 'mp-mb', cavall: 'b-v-diferent',
  mòbil: 'b-v-diferent',
};

/** Las entradas de 1.º y 2.º en valenciano, ya con su foco y su firma, solo las que tienen pareja en su foco. */
export function entradasP12Va(): EntradaAhorcado[] {
  const { min, max } = LIMITES.p12;
  const fuera = new Set(EXCLUIDAS_P12_VA);
  const todas: EntradaAhorcado[] = [];
  const vistas = new Set<string>();
  for (const d of dibujosPara('va', { soloDibujo: true })) {
    const palabra = d.va.palabra.toLocaleLowerCase('ca');
    const n = letrasDe(palabra).length;
    if (fuera.has(palabra) || vistas.has(palabra) || /[\s-]/.test(palabra) || n < min || n > max) continue;
    if (d.va.acceptades.length > 0 || esAcceptada(palabra)) continue;
    vistas.add(palabra);
    todas.push({
      id: idAhorcado('va', 'p12', palabra), tramos: ['p12'], foco: focoDeP12(palabra), firma: firmaAhorcado(palabra),
      lengua: 'va', tramo: 'p12', palabra, categoria: d.tema, definicion: null, dibujo: d.id,
      regla: REGLAS_P12_VA[palabra] ?? null, ojo: false,
    });
  }
  // Solo las que tienen pareja de firma en su foco
  const cuenta = new Map<string, number>();
  for (const e of todas) cuenta.set(`${e.foco}|${e.firma}`, (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) + 1);
  return todas.filter(e => (cuenta.get(`${e.foco}|${e.firma}`) ?? 0) >= 2);
}
