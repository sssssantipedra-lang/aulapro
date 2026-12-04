/**
 * «El ahorcado» («El penjat»), valenciano: el texto de cada regla de ortografía (docs/JUEGOS_DISENO.md, apartados 16.6
 * y 16.10), en valenciano, de una línea (15 palabras como mucho) y con la normativa de la AVL (GNV, «Ortografia»). Sale
 * en «La paraula» al resolver o perder una palabra con dificultad y en la tarjeta pequeña de las palabras con `ojo`.
 * Las de «de memoria» (`h`, `b-v-uso`) dicen que esa letra no sigue una regla que la explique; `h-prefix`, que la llevan
 * los prefijos griegos (hidr-, hexa-, hemi-, hipo-, hetero-, homo-); `b-v-diferent`, que la palabra se escribe con otra
 * letra que en castellano (cavall, advocat, govern), y `consonant-final`, que la consonante final se escribe como en la
 * familia de la palabra (fred por freda, blanc por blanca): en valenciano, la t de -nt y la c de -nc suenan, y la d de
 * fred no enmudece, se ensordece. `z` es la s sonora a principio de palabra y detrás de consonante (zero, onze), y `tz`,
 * el so dz entre vocales (dotze, horitzó, analitzar), que es otro sonido.
 */
import type { ReglaVa } from './tipos';

export const REGLAS_TEXTO_VA: Readonly<Record<ReglaVa, string>> = {
  ss: 'Entre vocals, la essa sorda s’escriu amb ss: tassa, passar.',
  's-sonora': 'Entre vocals, una sola s sona sonora: casa, rosa, camisa.',
  z: 'El so de s sonora s’escriu z a l’inici i darrere de consonant: zero, onze.',
  tz: 'Entre vocals, el so dz s’escriu tz: dotze, horitzó, analitzar.',
  'c-cedilla': 'La ç sona com s sorda davant a, o, u i a final: plaça, braç.',
  'c-ce-ci': 'Davant e i i, la c sona com una s sorda: cel, ciutat.',
  qu: 'Davant e i i, el so de k s’escriu qu; en qua, la u sona.',
  gu: 'Davant e i i, la g suau s’escriu gu: figuera; en gua, la u sona.',
  dieresi: 'La dièresi fa sonar la u de güe, güi, qüe, qüi, o separa vocals: veïna.',
  'g-ge-gi': 'Davant e i i, aquest so s’escriu quasi sempre amb g: gener, gegant.',
  'j-ja-jo-ju': 'Davant a, o, u s’escriu sempre j; davant e, i, en poques: objecte, projecte.',
  'tg-tj': 'Entre vocals, aquest so s’escriu tg davant e, i, i tj davant a, o, u.',
  tx: 'Entre vocals, aquest so s’escriu tx: cotxe, butxaca, petxina.',
  ig: 'A final de paraula, aquest so s’escriu ig: maig, desig; en poques, tx: despatx.',
  'l-geminada': 'La ela geminada es pronuncia doble i s’escriu amb punt volat: col·legi.',
  ll: 'Aquest so s’escriu ll, també a final de paraula: cullera, cabell.',
  ny: 'Aquest so s’escriu ny, també a final de paraula: aranya, estany.',
  ix: 'Darrere de vocal, aquest so s’escriu ix; la i no sempre sona: caixa.',
  'x-inicial': 'A principi de paraula, aquest so s’escriu amb x: xarop, xiulet.',
  h: 'Aquesta h no sona i no segueix cap regla: cal recordar-la.',
  'h-prefix': 'Els prefixos grecs hidr-, hexa-, hepta-, hemi-, hipo-, hetero- i homo- duen h.',
  'b-v-diferent': 'Aquesta paraula du una lletra diferent de la del castellà: cavall, govern.',
  'b-v-uso': 'Aquesta b o v no segueix cap regla: fixa-t’hi bé i recorda-la.',
  'mp-mb': 'Davant p i b sempre s’escriu m, mai n: gamba, ombra.',
  'consonant-final': 'A final de paraula, s’escriu la consonant de la família: fred (freda), blanc (blanca).',
  rr: 'Entre vocals, la erra forta s’escriu amb rr: carrer, torre.',
};
