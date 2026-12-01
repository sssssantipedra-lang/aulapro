/**
 * Para las pruebas del valenciano de «Efecto dominó» (1-12-2026): todo lo que una cadena puede enseñar en una partida
 * (`textosDeCadena`) y si un texto que debería ir en valenciano lleva algo en castellano (`pareceCastellanoDomino`).
 * No lo usa la app: solo `cadenas.banco.test.ts` y `domino.test.ts`.
 *
 * La misma idea que `sinCastellano.ts` de «¡Al cajón!» (y su lista de palabras comunes, `COMUNES`), con las palabras
 * del banco de las cadenas: cuenta como castellano una palabra con «á», «ñ», «¡» o «¿», una palabra gramatical del
 * castellano o una palabra del banco en castellano que no esté en la lista de las que se escriben igual en las dos
 * lenguas (`COMUNES` y `COMUNES_DOMINO`, revisadas a mano en el DNV). **No lo ve todo**: una palabra castellana que no
 * salga en el banco, o una que se escriba igual que una de la lista, pasa; el repaso de fondo es el del docente de
 * valenciano.
 */
import { COMUNES } from './sinCastellano';
import { TODAS_LAS_CADENAS } from './cadenas';
import type { CadenaJuego } from './cadenasTipos';

/** Todo lo que una cadena puede enseñar al alumnado en la partida, en su lengua. */
export function textosDeCadena(c: CadenaJuego): string[] {
  return [
    c.pregunta, ...c.pasos.map(p => p.texto), ...c.uniones, ...c.pistas, ...(c.inicio ? [c.inicio] : []),
    ...c.intrusas.flatMap(x => [x.texto, x.porque]),
  ];
}

/** Palabras gramaticales y verbos frecuentes del castellano que el valenciano no tiene (las de «¡Al cajón!» y más). */
const GRAMATICALES = new Set([
  'y', 'los', 'las', 'lo', 'le', 'con', 'por', 'pero', 'para', 'su', 'sus', 'muy', 'hay', 'sin', 'como', 'cómo',
  'qué', 'cuál', 'cuántos', 'dónde', 'también', 'ahora', 'otro', 'otra', 'otros', 'otras', 'tiene', 'tienen', 'son',
  'mucho', 'mucha', 'muchos', 'muchas', 'nace', 'nacen', 'vive', 'viven', 'come', 'comen', 'hace', 'hacen', 'pone',
  'sale', 'salen', 'cuando', 'desde', 'hasta', 'bajo', 'dentro', 'fuera', 'nadie', 'solo', 'sólo',
  'puede', 'pueden', 'deja', 'dejan', 'lleva', 'llevan', 'parece', 'parecen', 'vuela', 'vuelan', 'aunque', 'porque',
  'pues', 'ya', 'eso', 'ese', 'esa', 'esos', 'esas', 'algo', 'todo', 'toda', 'todos', 'todas', 'hacia', 'ellos',
  'después', 'luego', 'tras', 'vez',
]);

/** Palabras del banco de las cadenas que se escriben igual en las dos lenguas (comprobadas en el DNV). */
export const COMUNES_DOMINO = new Set<string>([
  // Comprobadas una a una en el DNV: palabras corrientes, términos científicos, nombres propios y numerales romanos
  'acaba', 'acabar', 'actual', 'acumula', 'adn', 'adulta', 'aguanta', 'alternador', 'altura', 'anafase',
  'antecessor', 'aorta', 'aparta', 'arbustos', 'arn', 'arranca', 'arriba', 'atapuerca', 'aurícula',
  'australopithecus', 'bases', 'bastilla', 'batalla', 'bebé', 'berlín', 'biosfera', 'blanca', 'boe', 'botella',
  'bruta', 'busca', 'cables', 'cadena', 'caiga', 'caldera', 'califa', 'cama', 'capa', 'capital', 'capta',
  'carretera', 'carta', 'cartago', 'casa', 'ceca', 'central', 'circular', 'citoplasma', 'civil', 'clima', 'clímax',
  'combustible', 'condensa', 'copia', 'corre', 'crac', 'cristiana', 'depuradora', 'desembocadura', 'detecta',
  'dictadura', 'domina', 'dormir', 'duplica', 'ecosistema', 'elaborada', 'electoral', 'eleva', 'emperador', 'enfoca',
  'entre', 'envasa', 'erectus', 'espinal', 'estable', 'estalactita', 'estimula', 'estructura', 'etapa', 'europea',
  'fabricar', 'faringe', 'fase', 'fases', 'fecunda', 'fila', 'final', 'francesa', 'funciona', 'gen', 'genera',
  'generador', 'general', 'germina', 'gira', 'girar', 'gota', 'gran', 'granada', 'granja', 'guarda', 'guardar',
  'guerra', 'ha', 'habilis', 'homo', 'hormona', 'humana', 'impulsa', 'impulsos', 'interfase', 'internet',
  'interpreta', 'laringe', 'larva', 'maastricht', 'madura', 'matar', 'membrana', 'menor', 'metafase', 'militar',
  'mirar', 'moderna', 'moneda', 'morera', 'motora', 'mundial', 'nada', 'navas', 'nerviosos', 'neurona', 'nuclear',
  'occidental', 'origen', 'parís', 'pasta', 'país', 'península', 'persona', 'pinar', 'pintar', 'planeta', 'plena',
  'poder', 'por', 'portugal', 'posa', 'potable', 'potencial', 'pregunta', 'primavera', 'primer', 'primera',
  'proclama', 'profase', 'provoca', 'publica', 'pulmonar', 'quieta', 'ramifica', 'receptor', 'recorre', 'recupera',
  'refresca', 'reposa', 'república', 'retina', 'revisa', 'ribosoma', 'roma', 'romana', 'sanciona', 'sapiens',
  'sensitiva', 'sistema', 'sobra', 'solar', 'solidifica', 'supera', 'tala', 'telofase', 'terror', 'tolosa',
  'trafalgar', 'transformador', 'tren', 'tres', 'turbina', 'usa', 'usada', 'usar', 'van', 'vencen', 'vibra',
  'vibrar', 'vida', 'viena', 'viii', 'visibles', 'vota', 'xix', 'xviii', 'xx', 'york',
  // Las de la revisión del 1-12-2026, también en el DNV
  'barcelona', 'circula', 'compacta', 'compra', 'corona', 'costa', 'cultura', 'esperar', 'esplendor', 'han', 'honor',
  'mallorca', 'moriscos', 'motor', 'muralla', 'polis', 'tela', 'transporta', 'unir', 'visigoda', 'zona',
  'dispara', 'excreta', 'filtra', 'global', 'higiene', 'infantil', 'medicina', 'nefrona', 'orina', 'peces', 'plasma',
  'renal', 'saliva', 'sana', 'tira', 'urbana', 'útil',
  'enormes', 'partícula',
]);

const palabrasDe = (t: string): string[] => t.toLowerCase().split(/[^a-zà-ÿ·]+/u).filter(Boolean);

/** Las palabras que el banco de las cadenas usa en castellano. */
const DEL_CASTELLANO = new Set(
  TODAS_LAS_CADENAS.flatMap(c => [
    c.pregunta[0], ...c.pasos.map(p => p.texto[0]), ...c.uniones.map(x => x[0]), ...c.pistas.map(x => x[0]),
    ...(c.inicio ? [c.inicio[0]] : []), ...c.intrusas.flatMap(x => [x.texto[0], x.porque[0]]),
  ]).flatMap(palabrasDe),
);

/** Lo que tiene de castellano un texto que debería ir en valenciano (vacío si nada). */
export function pareceCastellanoDomino(texto: string): string[] {
  const malas: string[] = [];
  if (/[¡¿]/.test(texto)) malas.push('¡ o ¿');
  // Sin los pronombres que van detrás de un guion o un apóstrofo («raspallar-se», «l’ou»)
  const limpio = texto.replace(/[-’'][a-zà-ÿ]+/giu, ' ');
  for (const p of palabrasDe(limpio)) {
    if (/[áñ]/.test(p)) malas.push(p);
    else if (GRAMATICALES.has(p)) malas.push(p);
    else if (DEL_CASTELLANO.has(p) && !COMUNES.has(p) && !COMUNES_DOMINO.has(p)) malas.push(p);
  }
  return malas;
}
