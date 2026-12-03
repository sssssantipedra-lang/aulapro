/**
 * Las fichas de «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5, «La partida, paso a paso», 2b): al tocar
 * un trozo de la frase salen 3 fichas para sustituirlo. En el trozo con el error, la forma buena y dos distractores
 * (escritos a mano en el banco). En un trozo que está bien, **tres formas malas**: si salieran menos o con la forma de
 * la frase, el trozo bueno se delataría solo. Por eso cada trozo bueno tiene sus tres variantes, escritas a mano en el
 * banco (`~`) o en `PER_PARAULA`, o hechas aquí con reglas.
 *
 * **Las fichas de un trozo bueno tienen que ser tan creíbles como las del malo** (revisión del 3-12-2026): con
 * deformaciones que nadie escribiría («nadarr», «tempso», «hexplicaré»), bastaba tocar los trozos para ver cuál tenía
 * fichas de verdad. Las reglas solo dan errores que se cometen, por familias, y se toman por turnos:
 *
 * 1. el castellano de la palabra (`CASTELLA`, escrito a mano: «hui» → «hoy») y ese castellano escrito con las letras
 *    del valenciano (`hibrid`: «niño» → «ninyo»), que es como son las fichas del trozo malo: la forma buena y una
 *    variante suya; con un artículo delante, el del otro género («el nas» → «la nas»), que es el error de género;
 * 2. grafías del castellano o confundidas: ñ, ch, j por tg, z por ç o tz, s y ss, b y v, g y j, ç delante de e o i,
 *    la consonante final sorda o sonora (fred, fret), la ll, la diéresis olvidada, la h que falta;
 * 3. el acento: quitado, con el otro timbre (è y é), a la castellana (á) o puesto en la tónica de una palabra que no
 *    lo lleva («pòrta»), con `tonica`;
 * 4. vocales átonas que se confunden (o y u) y las terminaciones del castellano (-as, -an).
 *
 * Ninguna variante es una forma que la AVL acepte (`formesAcceptades.ts`: «avui» nunca sale para «hui»), ni una de las
 * palabras de `VALIDES`, que son las que las reglas darían y sí existen («marcat» de «mercat»). Las pruebas del banco
 * pasan todas las variantes de todos los trozos por esas dos listas, buscan deformaciones y comparan las fichas de los
 * trozos buenos con las del malo (docs/JUEGOS.md, «Caça l'error»).
 */
import { esAcceptada, normalitza } from './bancos/valenciano/formesAcceptades';
import { silabesVa } from './silabesVa';

/**
 * El castellano de las palabras que salen en los trozos buenos del banco: la variante más natural de un error de
 * interferencia. Solo cuando la palabra castellana no es valenciana (o lo es con otro sentido, que en la frase no vale).
 */
export const CASTELLA: Readonly<Record<string, string>> = {
  hui: 'hoy', huit: 'ocho', xiquet: 'niño', xiqueta: 'niña', xiquets: 'niños', xiquetes: 'niñas', xicotet: 'pequeño',
  xicoteta: 'pequeña', xicotets: 'pequeños', xicotetes: 'pequeñas', eixir: 'salir', eixirem: 'saldremos', eixim: 'salimos',
  eixit: 'salido', ix: 'sale', ixen: 'salen', isca: 'salga', tomaca: 'tomate', tomaques: 'tomates', prompte: 'pronto',
  vesprada: 'tarde', granera: 'escoba', safanòria: 'zanahoria', rabosa: 'zorra', vore: 'ver', vorem: 'veremos', veure: 'ver',
  dents: 'dientes', dent: 'diente', nas: 'nariz', suor: 'sudor', llit: 'cama', carrer: 'calle', matí: 'mañana', demà: 'mañana',
  ahir: 'ayer', sempre: 'siempre', també: 'también', molt: 'mucho', molta: 'mucha', mai: 'nunca', encara: 'todavía',
  després: 'después', germà: 'hermano', germana: 'hermana', germans: 'hermanos', amic: 'amigo', amics: 'amigos',
  gos: 'perro', gossos: 'perros', gat: 'gato', ocell: 'pájaro', ocells: 'pájaros', escola: 'escuela', mestra: 'maestra',
  mestre: 'maestro', llibre: 'libro', llibres: 'libros', quadern: 'cuaderno', llapis: 'lápiz', motxilla: 'mochila', taula: 'mesa',
  cadira: 'silla', finestra: 'ventana', porta: 'puerta', cuina: 'cocina', aigua: 'agua', pa: 'pan', llet: 'leche',
  poma: 'manzana', pomes: 'manzanas', taronja: 'naranja', taronges: 'naranjas', plàtan: 'plátano', raïm: 'uvas', formatge: 'queso',
  ou: 'huevo', ous: 'huevos', peix: 'pez', carn: 'carne', platja: 'playa', muntanya: 'montaña', riu: 'río', arbre: 'árbol',
  arbres: 'árboles', núvol: 'nube', núvols: 'nubes', pluja: 'lluvia', lluna: 'luna', cel: 'cielo', fred: 'frío', vent: 'viento',
  neu: 'nieve', bonic: 'bonito', bonica: 'bonita', lleig: 'feo', gran: 'grande', content: 'contento',
  trist: 'triste', cansat: 'cansado', fam: 'hambre', set: 'sed', por: 'miedo', blau: 'azul', verd: 'verde',
  groc: 'amarillo', negre: 'negro', blanc: 'blanco', anit: 'anoche', setmana: 'semana', nit: 'noche', any: 'año', anys: 'años',
  córrer: 'correr', llegir: 'leer', llig: 'lee', lligen: 'leen', escriure: 'escribir', dibuixar: 'dibujar', ballar: 'bailar',
  fer: 'hacer', fet: 'hecho', dir: 'decir', tindre: 'tener', vindre: 'venir', anar: 'ir', anem: 'vamos', tornar: 'volver',
  trobar: 'encontrar', oblidar: 'olvidar', ensenyar: 'enseñar', aprendre: 'aprender', ajudar: 'ayudar', deixar: 'dejar',
  agafar: 'coger', pujar: 'subir', baixar: 'bajar', obrir: 'abrir', tancar: 'cerrar', començar: 'empezar', escoltar: 'escuchar',
  parlar: 'hablar', entendre: 'entender', voler: 'querer', meua: 'mía', teua: 'tuya', seua: 'suya', meues: 'mías',
  ací: 'acá', iaia: 'abuela', iaio: 'abuelo', àvia: 'abuela', avi: 'abuelo', cosí: 'primo', cosina: 'prima',
  mare: 'madre', pare: 'padre', pares: 'padres', fill: 'hijo', filla: 'hija', gelat: 'helado',
  pastís: 'tarta', bolets: 'setas', bolet: 'seta', genoll: 'rodilla', full: 'hoja', cistell: 'cesta', faena: 'trabajo',
  menjar: 'comer', menjarem: 'comeremos', dinar: 'almorzar', sopar: 'cenar', esmorzar: 'desayunar', esmorze: 'desayuno',
  cotxe: 'coche', pilota: 'pelota', joguet: 'juguete', regal: 'regalo', aniversari: 'cumpleaños',
  deures: 'deberes', estoig: 'estuche', jardí: 'jardín', bosc: 'bosque', camp: 'campo', poble: 'pueblo', ciutat: 'ciudad',
  barri: 'barrio', mercat: 'mercado', botiga: 'tienda', forn: 'horno', sabates: 'zapatos', barret: 'sombrero',
  llengua: 'lengua', cama: 'pierna', mà: 'mano', mans: 'manos', ulls: 'ojos', ull: 'ojo', orella: 'oreja', cap: 'cabeza',
  dibuix: 'dibujo', dibuixos: 'dibujos', cançó: 'canción', cançons: 'canciones', paraula: 'palabra', paraules: 'palabras',
  resposta: 'respuesta', classe: 'clase', pel·lícula: 'película', col·legi: 'colegio',
  boníssima: 'buenísima', boníssim: 'buenísimo', siga: 'sea', puga: 'pueda', vinga: 'venga', tinga: 'tenga', parle: 'hablo',
  menge: 'como', jugue: 'juego', ara: 'ahora', allí: 'allá', així: 'así', només: 'solo',
  massa: 'demasiado', gens: 'nada', ningú: 'nadie', algú: 'alguien', tots: 'todos', totes: 'todas',
  junts: 'juntos', sense: 'sin', amb: 'con', fins: 'hasta', perquè: 'porque', però: 'pero', quan: 'cuando',
  enguany: 'este año', estiu: 'verano', hivern: 'invierno', tardor: 'otoño', diumenge: 'domingo',
  dilluns: 'lunes', dimarts: 'martes', dimecres: 'miércoles', dijous: 'jueves', divendres: 'viernes', dissabte: 'sábado',
  cullera: 'cuchara', ganivet: 'cuchillo', got: 'vaso', plat: 'plato', tovallola: 'toalla', llençol: 'sábana',
  coixí: 'almohada', finestres: 'ventanas', escala: 'escalera', sostre: 'techo', pati: 'patio', esplai: 'recreo', habitació: 'habitación', temps: 'tiempo',
  dacsa: 'maíz', bany: 'baño', pol: 'polo', camió: 'camión', dotze: 'doce', dalt: 'arriba', cim: 'cima', drap: 'trapo', món: 'mundo',
  fart: 'harto', cinqué: 'quinto', sang: 'sangre', text: 'texto', vall: 'valle', pla: 'plan', centre: 'centro', pres: 'tomado',
  soroll: 'ruido', situació: 'situación', satisfà: 'satisface', cicle: 'ciclo', home: 'hombre', realització: 'realización',
  direcció: 'dirección', pregue: 'ruego', aprovat: 'aprobado', redacció: 'redacción', comissió: 'comisión', subvenció: 'subvención',
  pressupost: 'presupuesto', dades: 'datos', resultats: 'resultados', bons: 'buenos', guanyat: 'ganado',
  dolç: 'dulce', grans: 'grandes', raspall: 'cepillo', plou: 'llueve', tard: 'tarde', parc: 'parque', natació: 'natación',
  conte: 'cuento', castelló: 'castellón', dolços: 'dulces', estret: 'estrecho', anglés: 'inglés', llegums: 'legumbres',
  creïlles: 'patatas', escrius: 'escribes', motius: 'motivos', plourà: 'lloverá', reunió: 'reunión',
  carlota: 'zanahoria', rosetes: 'palomitas', trona: 'truena', plena: 'llena', curs: 'curso', diners: 'dineros', drac: 'dragón',
  forta: 'fuerte', medi: 'medio', millors: 'mejores', pols: 'polvo', premi: 'premio', preu: 'precio', queixa: 'queja',
  serra: 'sierra', eixe: 'ese', joc: 'juego', proposta: 'propuesta', interessant: 'interesante', projecte: 'proyecto',
  alumnes: 'alumnos', gallines: 'gallinas', edificis: 'edificios', ortografia: 'ortografía', ràdio: 'radio',
};

/**
 * Las variantes de los trozos de varias palabras que son una construcción (el error que se enseña, y dos más): «He d’»
 * → «Tinc que». Son, a propósito, las formas malas de los lotes con error de la misma construcción.
 */
export const FRASES: Readonly<Record<string, readonly string[]>> = {
  "he d'": ['tinc que', 'hi ha que', 'tinc a'], "haig d'": ['tinc que', 'hi ha que', 'tinc a'], "han d'": ['tenen que', 'han que', 'tenen a'],
  'has de': ['tens que', 'hi ha que', 'tens a'], 'pel que fa a': ['a nivell de', 'al nivell de', 'a nivel de'],
  'el que': ['lo que', 'lo qual', 'llo que'], cal: ['hi ha que', 'tenim que', 'hi ha de'], 'a més': ['ademés', 'amés', 'además'],
  'des de': ['desde', 'dès de', 'desde de'], 'com més': ['contra més', 'mentres més', 'contra mes'], 'per tant': ['per lo tant', 'pel tant', 'per el tant'],
  'en relació amb': ['en relació de', 'en relació con', 'en relació en'], 'dur a terme': ['llevar a cap', 'portar al cap', 'llevar a terme'],
  'tindrà lloc': ['tindrà lugar', 'tendrà lloc', 'tindrà llocs'], 'quant a': ['en quant a', 'en tant a', 'encuant a'],
  'cap a les cinc': ['a eso de les cinc', 'cap a los cinc', 'cap a las cinc'], 'fins a': ['hasta', 'asta', 'fins en'],
  'abans que': ['abans de que', 'antes que', 'abans de què'], malgrat: ['apesar de', 'a pesar', 'malgrat de'],
  'malgrat que': ['apesar de que', 'apesar que', 'malgrat de que'], 'a partir de': ['en base a', 'en base de', 'basat a'],
  'els temes per tractar': ['els temes a tractar', 'els temes de tractar', 'els temes tractant'], 'es venen': ['se ven', 'es vénen', 'es vende'],
  'del qual': ['de el qual', 'del cual', 'de qual'], 'el millor': ['lo millor', 'lo mejor', 'lo més millor'],
  'hagueres estudiat': ['hauries estudiat', 'hauries estudiad', 'hagueres estudiad'], 'el sotasignat': ['el abajo firmant', 'el abaix firmant', 'el sota signat'],
  "a l'atenció de": ['a la atenció de', 'al atenció de', 'a la atenció'], 'salutacions cordials': ['saludos cordials', 'saludo cordial', 'saludacions cordials'],
  'benvolgut senyor': ['querit senyor', 'querido senyor', 'benvolgud senyor'], atentament: ['atentamente', 'atentamènt', 'atentamen'],
  "me'n vaig": ['me vaig', 'mi vaig', 'em vaig'], "d'acord": ['de acord', "d'acòrd", 'de cord'], "a l'institut": ['al institut', 'a el institut', "al'institut"],
  "l'hivern": ['el hivern', 'lo hivern', 'el ivern'], 'vint-i-dos': ['vint i dos', 'vint-y-dos', 'ventidós'], tanmateix: ['sin embargo', 'tan mateix', 'sinembargo'],
  perquè: ['per a que', 'pa que', 'perque'], sobretot: ['sobre tot', 'sobre tod', 'sobretod'], 'la meua': ['la mía', 'mí', 'la mia'],
  "l'exposició": ['la exposició', 'lo exposició', 'la esposició'], 'la teua': ['la tuya', 'la tua', 'tu'],
  'tots els llapis': ['tots els llapisos', 'tots els llàpissos', 'tots els llapises'], "a l'atenció": ['a la atenció', 'al atenció', 'a la atensió'],
};

/**
 * Las tres fichas malas de las palabras con las que las reglas no llegan a tres errores creíbles (casi siempre,
 * monosílabos o palabras que se escriben igual en castellano). Aquí sí puede salir una palabra que existe si en la
 * frase no encaja («a cassa», «la radio» sin acento): es el error de verdad.
 */
export const PER_PARAULA: Readonly<Record<string, readonly string[]>> = {
  tos: ['tós', 'tòs', 'toç'], matí: ['mañana', 'matì', 'matins'],
  raïm: ['raim', 'raïms', 'ràim'], país: ['pais', 'païs', 'paìs'], àrea: ['area', 'área', 'arèa'], esta: ['ésta', 'èsta', 'esto'], este: ['éste', 'èste', 'esto'], aire: ['àire', 'áire', 'ayre'],
  aprés: ['aprendit', 'apres', 'aprendido'], casa: ['càsa', 'cása', 'cassa'], costa: ['còsta', 'cósta', 'coste'],
  flor: ['flòr', 'flór', 'flo'], idea: ['idèa', 'idéa', 'idia'], interés: ['interes', 'intarés', 'enterés'],
  nadar: ['nadàr', 'nadár', 'nadá'], nota: ['nòta', 'nóta', 'calificació'], ràdio: ['rádio', 'radio', 'ràdiu'],
  sopa: ['sòpa', 'sópa', 'sopas'], tren: ['trèn', 'trén', 'tre'], món: ['mundo', 'mòn', 'mon'],
};

/**
 * Palabras que las reglas darían y que sí existen en valenciano: nunca salen como variante. Una ficha que es una
 * palabra de verdad («marcat» de «mercat», «porte» de «porta», «puma» de «poma») despista en una pantalla de «busca el
 * error». La lista se sacó pasando todas las variantes del banco por el corrector del valenciano de Softcatalà
 * (hunspell, `dictionary-ca-valencia`); si el banco cambia, se vuelve a pasar (docs/JUEGOS.md, «Caça l'error»).
 */
export const VALIDES: ReadonlySet<string> = new Set([
  'bell', 'baca', 'vota', 'mes', 'es', 'se', 'te', 'si', 'ma', 'mon', 'son', 'sol', 'pel', 'dona', 'deu', 'net', 'os', 'be', 'que',
  'llavat', 'bella', 'hala', 'ora', 'ala', 'ara', 'casa', 'cama', 'cosa', 'pas', 'gata', 'mana', 'pera', 'sala', 'vela', 'cela', 'fusta', 'masa',
  'naden', 'nadar', 'plana', 'puma', 'foll', 'ple', 'músic', 'gosses', 'ningun',
  // Las que dio el corrector (1-12-2026)
  'adunar', 'aira', 'al', 'alegra', 'angles', 'apuntar-sa', 'arriba', 'ball', 'banyo', 'basquet', 'bonit', 'bore',
  'cab', 'cabeça', 'case', 'cassa', 'cedira', 'cedires', 'censada', 'centra', 'cerrer', 'collegi', 'complete',
  'compta', 'conta', 'contesta', 'corren', 'cossí', 'coste', 'cotxa', 'cuine', 'cóm', 'damà', 'dens', 'desprès',
  'dir-ta', 'drag', 'dubta', 'dulia', 'eixí', 'enqueste', 'ensenye', 'entrapà', 'escole', 'expose', 'fon', 'forte',
  'ful', 'funcione', 'grog', 'hibern', 'historia', 'idee', 'instancia', 'jóc', 'lapis', 'llog', 'manyana', 'mara',
  'marcat', 'mati', 'matricula', 'mestre', 'metí', 'mèu', 'mèus', 'nedar', 'negra', 'note', 'noticia', 'novelles',
  'ortografie', 'pagina', 'para', 'parla', 'pastis', 'pereix', 'perfecte', 'pilote', 'plante', 'pobla', 'porte',
  'pregunte', 'preo', 'projecta', 'prompta', 'puge', 'quan', 'queixe', 'rabut', 'radio', 'recul', 'retolí',
  'rossetes', 'sale', 'serre', 'sicle', 'sol·licita', 'sol·licite', 'sope', 'tan', 'taulada', 'taule', 'tomat',
  'treballe', 'trone', 'tòs', 'tòts', 'val', 'ven', 'vint-i-dus', 'vora', 'xoc', 'xocolata',
]);

const DIACRITICS = new Set(['bé', 'és', 'mà', 'més', 'món', 'sé', 'sí', 'sòl', 'té', 'ús', 'dóna', 'déu', 'féu', 'pèl', 'què', 'nét', 'ós', 'vénen', 'sóc', 'són']);

const VOCALS = 'aeiouàèéíòóúïü';
const AMB_ACCENT = /[àèéíòóú]/;
/** Los acentos que le pondría a la tónica quien acentúa de más, con los dos timbres («pòrta», «pórta», «càra», «cára»). */
const AMB_ACCENT_DE: Readonly<Record<string, readonly string[]>> = { a: ['à', 'á'], e: ['è', 'é'], i: ['í', 'ì'], o: ['ò', 'ó'], u: ['ú', 'ù'] };
const SENSE_ACCENT = (s: string) => s.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');

/**
 * La posición de la vocal tónica de una palabra (en minúsculas, sin el punt volat), o -1. Con acento, la acentuada;
 * sin él, la regla de la GNV: llana si acaba en vocal, en vocal y s, en -en o en -in (salvo un diptongo decreciente
 * final: «blau», «remei»), y aguda si no.
 */
export function tonica(p: string): number {
  const acc = p.search(AMB_ACCENT);
  if (acc >= 0) return acc;
  const sil = silabesVa(p);
  if (sil.length === 0) return -1;
  const decreixent = /[aeiou][iu]$/.test(p);
  const plana = !decreixent && (/[aeiou]s?$/.test(p) || /[ei]n$/.test(p));
  const k = sil.length === 1 ? 0 : plana ? sil.length - 2 : sil.length - 1;
  const desde = sil.slice(0, k).join('').length;
  const s = sil[k];
  // El núcleo: la vocal fuerte de la sílaba o, si no la hay, la primera i o u (la de «qua» y «gui» no cuenta)
  const net = s.replace(/^(qu|gu|qü|gü)(?=[aeiouàèéíòóú])/, m => '_'.repeat(m.length));
  let j = net.search(/[aeoàèéòó]/);
  if (j < 0) j = net.search(/[iuíúïü]/);
  return j < 0 ? -1 : desde + j;
}

/** Si en la posición `k` hay una vocal átona que no va junto a otra vocal (ni la tónica, ni la u de «qu» o «gu», ni
 * la de un diptongo, como en «meua» o «neu»). */
const atona = (p: string, k: number, t: number): boolean =>
  k !== t && VOCALS.includes(p[k]) && !VOCALS.includes(p[k - 1] || 'x') && !VOCALS.includes(p[k + 1] || 'x') && !(/[qg]/.test(p[k - 1] ?? '') && p[k] === 'u');

/** Cambia la primera vocal `de` átona por `a` («colpejat» → «culpejat»). */
function vocalAtona(p: string, de: string, a: string, t: number): string | null {
  for (let k = 0; k < p.length; k++) if (p[k] === de && atona(p, k, t)) return p.slice(0, k) + a + p.slice(k + 1);
  return null;
}

/**
 * Las variantes por reglas de una palabra (en minúsculas), por familias: el castellano, una grafía que no es la del
 * valenciano, un acento mal puesto y una vocal átona confundida. Todas son errores que comete de verdad quien escribe
 * (nunca letras dobladas, una «o» añadida o una «h» o una «k» que nadie pondría), para que las fichas de un trozo bueno
 * sean tan creíbles como las del trozo con el error: si no, bastaría ver qué trozo tiene fichas raras.
 */
export function familiesDe(p: string): string[][] {
  const castella: string[] = [];
  const grafia: string[] = [];
  const accent: string[] = [];
  const vocal: string[] = [];
  const cast = CASTELLA[p];
  if (cast) castella.push(cast);
  const hib = cast ? hibrid(cast) : null;
  if (hib && hib !== p) castella.push(hib);
  // Grafías del castellano o que el valenciano no tiene
  if (p.includes('l·l')) { grafia.push(p.replace('l·l', 'l')); grafia.push(p.replace('l·l', 'll')); }
  if (p.includes('ny')) grafia.push(p.replace(/ny/g, 'ñ'));
  if (p.includes('tx')) grafia.push(p.replace(/tx/g, 'ch'));
  if (p.startsWith('x')) grafia.push(`ch${p.slice(1)}`);
  if (/t[gj]/.test(p)) grafia.push(p.replace(/t[gj]/g, 'j'));
  if (p.includes('tz')) grafia.push(p.replace(/tz/g, 'z'));
  if (p.includes('ç')) grafia.push(p.replace(/ç/g, 'z'));
  if (p.includes('ss')) grafia.push(p.replace(/ss/g, 's'));
  else if (/[aeiouàèéíòóú]s[aeiouàèéíòóú]/.test(p)) grafia.push(p.replace(/([aeiouàèéíòóú])s([aeiouàèéíòóú])/, '$1ss$2'));
  if (/[aeiou]ig$/.test(p)) grafia.push(p.replace(/ig$/, 'tx'));
  if (/ció$/.test(p)) grafia.push(p.replace(/ció$/, 'ción'));
  if (/cions$/.test(p)) grafia.push(p.replace(/cions$/, 'ciones'));
  if (/^h[aeiouàèéíòóú]/.test(p) && p.length > 3) grafia.push(p.slice(1));
  if (/qu[ao]/.test(p)) grafia.push(p.replace(/qu([ao])/, 'cu$1'));
  if (p.includes('v')) grafia.push(p.replace('v', 'b'));
  if (/(?<!m)b(?![lr])/.test(p)) grafia.push(p.replace(/(?<!m)b(?![lr])/, 'v'));
  if (/^i[aeiou]|[aeou]i$/.test(p)) grafia.push(p.replace(/^i(?=[aeiou])|(?<=[aeou])i$/, 'y'));
  // g y j delante de e o i se confunden (metge, menjar), y la j de principio suena a x en algunas comarcas
  if (/g[ei]/.test(p) && !/gu[ei]|[aeiou]ig$/.test(p)) grafia.push(p.replace(/g(?=[ei])/, 'j'));
  if (/j[ei]/.test(p)) grafia.push(p.replace(/j(?=[ei])/, 'g'));
  if (/^j[aou]/.test(p)) grafia.push(`x${p.slice(1)}`);
  // La t o la c finales que no se pronuncian (vent, bosc, dents)
  if (/[nl]ts?$/.test(p)) grafia.push(p.replace(/t(s?)$/, '$1'));
  if (/sc$/.test(p)) grafia.push(`${p}h`);
  // La ll del castellano (libro) o la final que se escribe con una sola l, la diéresis que se olvida y la c que suena s
  if (/^ll/.test(p)) grafia.push(p.replace(/^ll/, 'l'));
  if (/[aeiou]ll$/.test(p)) grafia.push(p.replace(/ll$/, 'l'));
  if (/[ïü]/.test(p)) grafia.push(p.replace(/ï/g, 'i').replace(/ü/g, 'u'));
  if (/.c[eiéèí]/.test(p)) grafia.push(p.replace(/(?<=.)c(?=[eiéèí])/, 'ç'));
  if (/c[eiéèí]/.test(p)) grafia.push(p.replace(/c(?=[eiéèí])/, 's'));
  if (/[aeiou]ix$/.test(p)) grafia.push(p.replace(/ix$/, 'ich'));
  // La consonante final que suena igual sorda o sonora (fred i fret, groc i grog, drap i drab)
  const fi = p.match(/([tdcgpb])(s?)$/);
  if (fi && !/ig$|[qg]u?$|ng$|nc$/.test(p.replace(/s$/, '')) && p.length > 2) {
    const par: Readonly<Record<string, string>> = { t: 'd', d: 't', c: 'g', g: 'c', p: 'b', b: 'p' };
    grafia.push(p.slice(0, p.length - fi[0].length) + par[fi[1]] + fi[2]);
  }
  // Acentos: quitado, con el otro timbre, a la castellana o puesto en una palabra que no lo lleva
  const sil = p.includes('·') ? 2 : silabesVa(p).length;
  const t = p.includes('·') ? -1 : tonica(p);
  if (AMB_ACCENT.test(p) && sil >= 2 && !DIACRITICS.has(p)) accent.push(SENSE_ACCENT(p));
  if (/[èé]/.test(p)) accent.push(p.replace(/[èé]/, c => (c === 'è' ? 'é' : 'è')));
  if (/[òó]/.test(p)) accent.push(p.replace(/[òó]/, c => (c === 'ò' ? 'ó' : 'ò')));
  if (p.includes('à')) accent.push(p.replace('à', 'á'));
  if (!AMB_ACCENT.test(p) && t >= 0) for (const a of AMB_ACCENT_DE[p[t]] ?? []) accent.push(p.slice(0, t) + a + p.slice(t + 1));
  // Vocales átonas que se confunden: o y u, y las terminaciones del castellano (-as, -an) o la -a final dicha e
  for (const [de, a] of [['o', 'u'], ['u', 'o']] as const) {
    const v = vocalAtona(p, de, a, t);
    if (v) vocal.push(v);
  }
  if (sil >= 2 && /es$/.test(p) && t !== p.length - 2) vocal.push(p.replace(/es$/, 'as'));
  if (sil >= 2 && /en$/.test(p) && t !== p.length - 2) vocal.push(p.replace(/en$/, 'an'));
  if (sil >= 2 && /[^e]a$/.test(p) && t !== p.length - 1) vocal.push(p.replace(/a$/, 'e'));
  // La e y la a átonas, que en buena parte del dominio suenan igual: lo último, solo si no hay otra cosa
  const reserva = [vocalAtona(p, 'e', 'a', t), vocalAtona(p, 'a', 'e', t)].filter((x): x is string => !!x);
  // Lo último: el acento grave en una i o una u, que el valenciano no escribe nunca
  if (p.includes('í')) accent.push(p.replace('í', 'ì'));
  if (p.includes('ú')) accent.push(p.replace('ú', 'ù'));
  const bona = (x: string) => x !== p && !VALIDES.has(x) && !esAcceptada(x) && !DIACRITICS.has(x);
  return [castella, grafia, accent, vocal, reserva].map(f => [...new Set(f)].filter(bona));
}

/**
 * El castellano «valencianizado» («niño» → «ninyo», «pequeño» → «pequeny», «cuchara» → «cutxara», «hoy» → «hoi»): el
 * error de quien piensa la palabra en castellano y la escribe con las letras del valenciano. Con él, las fichas de un
 * trozo bueno se parecen a las del trozo con el error, que son la forma buena y una variante suya: aquí, el castellano
 * y una variante suya. `null` si no cambia nada.
 */
export function hibrid(cast: string): string | null {
  if (cast.includes(' ')) return null;
  let h = cast
    .replace(/ñ/g, 'ny').replace(/ch/g, 'tx').replace(/ción$/, 'ció').replace(/ciones$/, 'cions')
    .replace(/(?<=[aeiouáéíóú])z(?=[aou]|$)/g, 'ç').replace(/y$/, 'i').replace(/^y(?=[aeiou])/, 'i');
  if (h === cast) h = h.replace(/([aeiou][nlrt])o$/, '$1');
  if (h === cast) h = h.replace(/á/g, 'à').replace(/ó/g, 'ò').replace(/é/g, 'è');
  if (h === cast) h = h.replace(/([aeiou][nlrt])e$/, '$1');
  return h === cast || h.length < 2 ? null : h;
}

/**
 * Las variantes de una palabra, de la más natural a la menos: el castellano y, después, una de cada familia por turnos
 * (grafía, acento, vocal), para que las tres fichas no sean todas del mismo tipo.
 */
export function variantsRegles(p: string): string[] {
  const [castella, grafia, accent, vocal, reserva] = familiesDe(p);
  const resta = [grafia, accent, vocal];
  const v: string[] = [...castella];
  for (let r = 0; resta.some(f => f.length > r); r++) for (const f of resta) if (f[r] && !v.includes(f[r])) v.push(f[r]);
  for (const x of reserva) if (!v.includes(x)) v.push(x);
  return v;
}

const ARTICLE: Readonly<Record<string, string>> = { el: 'la', la: 'el', els: 'les', les: 'els', un: 'una', una: 'un' };
/** El género de una palabra castellana por su final, para no juntar «el» con «nariz» («la nariz»): o, a o nada. */
const generCast = (w: string): 'm' | 'f' | null => (/(a|as|ión|iones|z|ces)$/.test(w) ? 'f' : /(o|os)$/.test(w) ? 'm' : null);
const ARTICLE_M: Readonly<Record<string, string>> = { el: 'el', la: 'el', els: 'els', les: 'els', un: 'un', una: 'un' };
const ARTICLE_F: Readonly<Record<string, string>> = { el: 'la', la: 'la', els: 'les', les: 'les', un: 'una', una: 'una' };
const plural = (w: string) => /s$/.test(w);

const majuscula = (s: string) => (s ? s[0].toLocaleUpperCase('ca') + s.slice(1) : s);

/**
 * Tres variantes malas de un trozo bueno («amb tomaca» → «amb tomate», «amb tomàca»…): se cambia la palabra más larga
 * (la que lleva el sentido) y se conserva el resto. Si el trozo empieza por un artículo («el nas»), el artículo del
 * otro género («la nas») es la variante más natural: es el error de género que el juego enseña. Si la frase empieza
 * con el trozo, con mayúscula.
 */
export function variantsDe(tros: string): string[] {
  // Una construcción de varias palabras («He d’», «pel que fa a») tiene sus variantes escritas a mano
  const frase = FRASES[normalitza(tros)];
  if (frase) return frase.map(f => (tros[0] !== tros[0].toLocaleLowerCase('ca') ? majuscula(f) : f).replace(/'/g, '’'));
  const paraules = tros.split(' ');
  let k = 0;
  paraules.forEach((p, i) => { if (p.replace(/[^\p{L}·]/gu, '').length >= paraules[k].replace(/[^\p{L}·]/gu, '').length) k = i; });
  const original = paraules[k];
  const net = normalitza(original);
  const prefix = net.match(/^[a-z]'/)?.[0] ?? '';
  // Un pronombre enganchado («apuntar-se») se queda como está: la variante es la del verbo
  const [nucli, ...enclitic] = net.slice(prefix.length).split('-');
  const cua = enclitic.length ? `-${enclitic.join('-')}` : '';
  const majus = original[0] !== original[0].toLocaleLowerCase('ca');
  const art = paraules.length === 2 && k === 1 ? normalitza(paraules[0]) : '';
  const ambMajus = (s: string, primera: boolean) => (primera ? majuscula(s) : s);
  const out: string[] = [];
  const posa = (nova: string) => {
    if (normalitza(nova) !== normalitza(tros) && !esAcceptada(nova) && !out.includes(nova)) out.push(nova);
  };
  const regles = PER_PARAULA[nucli] ? [...PER_PARAULA[nucli]] : variantsRegles(nucli);
  const cast = CASTELLA[nucli];
  const casts = new Set([cast, cast ? hibrid(cast) : null].filter(Boolean));
  for (const x of regles) {
    if (out.length === 3) break;
    let paraula = prefix + x + cua;
    let parts = [...paraules];
    if (ARTICLE[art] && casts.has(x)) {
      // El castellano con el artículo de su género y su número («el nas» → «la nariz»); si no se sabe, se salta
      const g = generCast(cast!);
      if (!g || plural(cast!) !== /s$/.test(art)) continue;
      parts[0] = ambMajus((g === 'm' ? ARTICLE_M : ARTICLE_F)[art], paraules[0][0] !== paraules[0][0].toLocaleLowerCase('ca'));
    }
    paraula = majus ? majuscula(paraula) : paraula;
    parts = [...parts.slice(0, k), paraula, ...parts.slice(k + 1)];
    posa(parts.join(' '));
    // Detrás del castellano (o en primer lugar, si no lo hay), el artículo del otro género
    if (ARTICLE[art] && out.length === 1) posa([ambMajus(ARTICLE[art], paraules[0][0] !== paraules[0][0].toLocaleLowerCase('ca')), ...paraules.slice(1)].join(' '));
  }
  if (ARTICLE[art] && out.length < 3) posa([ambMajus(ARTICLE[art], paraules[0][0] !== paraules[0][0].toLocaleLowerCase('ca')), ...paraules.slice(1)].join(' '));
  return out.slice(0, 3);
}
