/**
 * Para las pruebas del valenciano de «¡Al cajón!» (1-12-2026): todo lo que una colección puede enseñar en una partida
 * (`textosDeColeccion`) y si un texto que debería ir en valenciano lleva algo en castellano (`pareceCastellano`). No lo
 * usa la app: solo `cajon.banco.test.ts` y `cajon.test.ts`.
 *
 * **Lo que comprueba de verdad** (no garantiza «ni una palabra en castellano»; el repaso de fondo es el del docente de
 * valenciano): las letras y signos que el valenciano no usa, las palabras gramaticales y verbos frecuentes de
 * `GRAMATICALES` y las palabras del banco en castellano que no están en `COMUNES`. No ve una palabra castellana que no
 * salga en el banco ni una que coincida con una de `COMUNES` («es», «no», «que», «sobre»: «Es lava» castellano
 * pasaría), y lo que va detrás de un guion o un apóstrofo no se mira («no-metall» se lee como «no»).
 *
 * Una palabra cuenta como castellano si lleva «á», «ñ», «¡» o «¿» (que el valenciano no usa; salvo los topónimos de
 * `TOPONIMOS`), si es una palabra gramatical del castellano («y», «los», «con», «pero»…) o si sale en el banco en
 * castellano y no está en `COMUNES`, la lista de palabras que se escriben igual en las dos lenguas (revisada a mano:
 * si una palabra valenciana nueva coincide con una castellana, se añade ahí después de comprobarla en el DNV).
 */
import { TODAS_LAS_COLECCIONES } from './index';
import type { ColeccionBanco } from './tipos';
import { nombreEjemplar } from './lengua';

/** Todo lo que una colección puede enseñar al alumnado en la partida, en su lengua. */
export function textosDeColeccion(c: ColeccionBanco): string[] {
  return [
    c.nombre,
    ...c.criterios.flatMap(cr => [cr.nombre, cr.regla, ...cr.cajas.flatMap(x => [x.etiqueta, x.rasgo])]),
    ...c.ejemplares.map(e => nombreEjemplar(e, c.lengua)),
    ...c.doradas.map(d => d.nota),
  ];
}

/** Nombres propios que el valenciano escribe como el castellano (el Miño, sin forma valenciana propia en los libros). */
const TOPONIMOS = new Set(['miño']);

/** Palabras gramaticales del castellano que no existen en valenciano. */
const GRAMATICALES = new Set([
  'y', 'los', 'las', 'lo', 'le', 'con', 'por', 'pero', 'para', 'su', 'sus', 'muy', 'hay', 'sin', 'como', 'cómo',
  'qué', 'cuál', 'cuántos', 'dónde', 'también', 'ahora', 'otro', 'otra', 'otros', 'otras', 'tiene', 'tienen', 'son',
  'mucho', 'mucha', 'muchos', 'muchas', 'nace', 'nacen', 'vive', 'viven', 'come', 'comen', 'hace', 'hacen', 'pone',
  'sale', 'salen', 'cuando', 'desde', 'hasta', 'bajo', 'dentro', 'fuera', 'nadie', 'solo', 'sólo',
  // Verbos y enlaces frecuentes del castellano que el valenciano no tiene (1-12-2026, revisión)
  'puede', 'pueden', 'deja', 'dejan', 'lleva', 'llevan', 'parece', 'parecen', 'vuela', 'vuelan', 'aunque', 'porque',
  'pues', 'ya', 'eso', 'ese', 'esa', 'esos', 'esas', 'algo', 'todo', 'toda', 'todos', 'todas', 'hacia', 'ellos',
]);

/**
 * Palabras que se escriben igual en castellano y en valenciano (comprobadas en el DNV), de las que salen en el banco.
 */
export const COMUNES = new Set<string>([
  // Palabras corrientes, términos científicos, topónimos y trozos de fórmulas («NaCl», «°C», «SiO₂»)
  'a', 'abdomen', 'aguanten', 'aire', 'al', 'alga', 'allí', 'alpina', 'ameba', 'andes', 'animal', 'apicultor',
  'apunta', 'arena', 'atrapa', 'au', 'bici', 'bidasoa', 'bilis', 'boca', 'br', 'burgos', 'c', 'cable', 'cabra',
  'cada', 'caf', 'calcita', 'calor', 'cao', 'carnívora', 'catedral', 'causa', 'ch', 'cl', 'clip', 'co', 'coli',
  'columna', 'conductor', 'conductora', 'consumidor', 'contra', 'crea', 'cu', 'cuida', 'de', 'definida', 'del',
  'descomponedor', 'desemboca', 'digerir', 'dionea', 'dorsal', 'dos', 'duero', 'dura', 'el', 'en', 'enorme',
  'ensalada', 'entra', 'eo', 'es', 'escalar', 'escherichia', 'escolopendra', 'esponja', 'estrella', 'eucariota',
  'europa', 'excretor', 'expulsa', 'fabrica', 'falla', 'fe', 'fina', 'flor', 'forma', 'frómista', 'gallina', 'gamba',
  'gas', 'gasolina', 'gneis', 'goma', 'guadalete', 'guadalhorce', 'guadalquivir', 'guadiana', 'h', 'halita', 'hg',
  'i', 'interior', 'kbr', 'la', 'lava', 'lenta', 'litosfera', 'llobregat', 'líquida', 'magma', 'magnetita',
  'magnitud', 'mamar', 'mar', 'material', 'medieval', 'medusa', 'mgo', 'mica', 'mina', 'mineral', 'molecular',
  'nacl', 'nalón', 'natural', 'navia', 'nervión', 'nh', 'ni', 'no', 'níquel', 'o', 'obrera', 'obsidiana', 'ocupa',
  'oriental', 'perú', 'pescador', 'pirita', 'placa', 'planta', 'poca', 'preciosa', 'prepara', 'procariota',
  'productor', 'productora', 'pura', 'que', 'queda', 'quitina', 'química', 'respira', 'rift', 'robot', 'roca',
  'sacarosa', 'sal', 'salamandra', 'se', 'seca', 'sector', 'seda', 'segre', 'segura', 'sella', 'semicircular', 'ser',
  'si', 'sil', 'simple', 'sio', 'sobre', 'sol', 'sola', 'sopa', 'tajo', 'taller', 'taüll', 'temperatura', 'toledo',
  'tortuga', 'transforma', 'transformada', 'un', 'una', 'uretra', 'va', 'vaca', 'vapor', 've', 'vectorial',
  'vegetal', 'vertebral', 'vidriera', 'vinagre', 'vista', 'xi', 'xii', 'xiii', 'xv', 'zelanda',
]);

const palabrasDe = (t: string): string[] => t.toLowerCase().split(/[^a-zà-ÿ·]+/u).filter(Boolean);

/** Las palabras que el banco usa en castellano. */
const DEL_CASTELLANO = new Set(TODAS_LAS_COLECCIONES.flatMap(c => textosDeColeccion(c).flatMap(palabrasDe)));

/** Lo que tiene de castellano un texto que debería ir en valenciano (vacío si nada). */
export function pareceCastellano(texto: string): string[] {
  const malas: string[] = [];
  if (/[¡¿]/.test(texto)) malas.push('¡ o ¿');
  // Sin los pronombres que van detrás de un guion o un apóstrofo («menjar-se’ls»)
  const limpio = texto.replace(/[-’'][a-zà-ÿ]+/giu, ' ');
  for (const p of palabrasDe(limpio)) {
    if (TOPONIMOS.has(p)) continue;
    if (/[áñ]/.test(p)) malas.push(p);
    else if (GRAMATICALES.has(p)) malas.push(p);
    else if (DEL_CASTELLANO.has(p) && !COMUNES.has(p)) malas.push(p);
  }
  return malas;
}
