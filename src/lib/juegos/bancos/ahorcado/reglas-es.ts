/**
 * «El ahorcado», castellano: el texto de cada regla de ortografía (docs/JUEGOS_DISENO.md, apartado 16.6), en
 * castellano, de una línea (15 palabras como mucho) y con las reglas de la Ortografía de la RAE (2010). Sale en «La
 * palabra» al resolver o perder una palabra con dificultad y en la tarjeta pequeña de las palabras con `ojo`.
 * Las de «de memoria» (`b-uso`, `h-uso`…) dicen que esa letra no sigue una regla que la explique.
 */
import type { ReglaEs } from './tipos';

export const REGLAS_TEXTO_ES: Readonly<Record<ReglaEs, string>> = {
  'b-mb': 'Después de m siempre se escribe b, nunca v: tambor, hombro.',
  'b-bl-br': 'Delante de l y de r se escribe b, nunca v: blanco, cabra.',
  'b-bu-bur-bus': 'Las palabras que empiezan por bu-, bur- y bus- se escriben con b.',
  'b-bir': 'Los verbos acabados en -bir llevan b, salvo hervir, servir y vivir.',
  'b-aba': 'El pasado en -aba de los verbos acabados en -ar se escribe con b.',
  'b-bilidad': 'Las palabras acabadas en -bilidad llevan b, salvo movilidad y civilidad.',
  'b-uso': 'Esta b no sigue ninguna regla: fíjate bien en ella y recuérdala.',
  'v-nv': 'Después de n se escribe v, nunca b: invierno, enviar.',
  'v-adjetivo': 'Los adjetivos acabados en -avo, -ave, -evo, -eve, -ivo e -iva llevan v.',
  'v-uso': 'Esta v no sigue ninguna regla: fíjate bien en ella y recuérdala.',
  'h-hue-hie': 'Las palabras que empiezan por hie-, hue- y hui- se escriben con h.',
  'h-hum': 'Las palabras que empiezan por hum- seguido de vocal llevan h: humo, humano.',
  'h-prefijo': 'Llevan h los comienzos hidr-, hiper-, hipo-, hexa-, hepta-, hect-, hemi-, homo- y hetero-.',
  'h-intercalada': 'La h también puede ir en medio de la palabra, aunque no suene.',
  'h-uso': 'Esta h no suena y no sigue ninguna regla: hay que recordarla.',
  'g-gen-geo': 'Llevan g las palabras con geo- y las acabadas en -gen, -gente o -gencia.',
  'g-gue-gui': 'Para que la g suene suave ante e o i, se escribe gue o gui.',
  'g-dieresis': 'Para que suene la u en gue o gui, se le ponen dos puntos: ü.',
  'j-aje-jero': 'Las palabras acabadas en -aje, -jero y -jera se escriben con j.',
  'j-uso': 'Ante a, o, u este sonido es siempre j; ante e, i, puede ser g.',
  'll-illo': 'Las palabras acabadas en -illo y en -illa se escriben con ll.',
  'y-final': 'Al final de palabra, detrás de vocal y sin tilde, se escribe y: rey, hoy.',
  'y-uso': 'Esta y no sigue ninguna regla: fíjate bien en ella y recuérdala.',
  'll-uso': 'Esta ll no sigue ninguna regla: fíjate bien en ella y recuérdala.',
  'c-ce-ci': 'Delante de e y de i, este sonido se escribe con c: cena, cine.',
  'z-za-zo-zu': 'Delante de a, o, u o de consonante, este sonido se escribe con z: zapato.',
  'z-plural': 'Las palabras acabadas en z hacen el plural con -ces: lápiz, lápices.',
  'qu': 'El sonido de la k delante de e y de i se escribe qu: queso.',
  'cc': 'Se escribe cc cuando en la familia aparece ct: acción, de acto.',
  'x-ex': 'Llevan x las palabras que empiezan por expl-, expr- y los prefijos ex- y extra-.',
  'x-uso': 'Esta x no sigue ninguna regla: fíjate bien en ella y recuérdala.',
  'rr': 'Entre dos vocales, el sonido fuerte de la r se escribe rr: perro.',
  'r-tras-nls': 'Detrás de n, l o s la r suena fuerte, pero se escribe una sola.',
  'm-pb': 'Delante de p y de b se escribe m, nunca n: campo, cambio.',
};
