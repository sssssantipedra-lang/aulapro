/**
 * El diccionario de dibujos de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartados 2.7 y 12): por
 * cada dibujo del catálogo de la app (`public/ilustraciones/`, `lib/ilustraciones.ts`) que sirve a niños y niñas de
 * Primaria, su palabra en los tres idiomas de los juegos, con lo que los juegos necesitan:
 *
 * - **Castellano**, con sus sílabas (escritas a mano, con su tilde), el género y el número, y si una femenina lleva
 *   «el» (el agua, el hada). Saltasílabas cuenta sílabas con ellas; el tren, la concordancia.
 * - **Valenciano** (normativa de la AVL, DNV), con el género, el número, cómo empieza (consonante, vocal o hache, que
 *   decide el apóstrofo), si una femenina empieza por i o u átonas («la història») y las formas que la AVL también
 *   acepta («tomaca» y «tomàquet»). **Las palabras marcadas `dubtosa` no se usan** hasta que las revise un docente de
 *   valenciano contra el DNV (`dibujosPara` las deja fuera).
 * - **Inglés británico** (decisión de partida del apartado 13: «lorry», «torch», «wellies»), con el plural, si empieza
 *   por sonido de vocal (a / an) y la marca de **ambiguo** cuando el dibujo tiene más de un nombre corriente (gallina:
 *   hen o chicken; camión: lorry o truck) o dos dibujos tienen el mismo (pez y pescado: fish).
 * - `ambigua` en castellano o valenciano: el dibujo solo no dice la palabra (la boca con la lengua, el brazo fuerte del
 *   músculo); en un juego de solo dibujos (1.º y 2.º) no sale, y desde 3.º, con la palabra escrita.
 *
 * Todo dentro de la app, sin conexión. Se carga solo con el juego que lo usa (nunca desde `i18n`, que se carga al
 * arrancar). Una palabra nueva: su dibujo tiene que existir (una prueba lo exige) y los tres idiomas, todos sus campos.
 */

export type Genero = 'm' | 'f';

export type TemaDibujo =
  | 'animal' | 'comida' | 'cuerpo' | 'cuento' | 'escuela' | 'objeto' | 'casa' | 'tecnologia' | 'transporte'
  | 'naturaleza' | 'tiempo' | 'ropa' | 'juguete' | 'musica' | 'lugar' | 'profesion' | 'fiesta' | 'historia' | 'ciencia';

export interface PalabraEs {
  palabra: string;
  /** Las sílabas, con su tilde: «pá-ja-ro». Unidas, son la palabra. */
  silabas: readonly string[];
  genero: Genero;
  /** La palabra misma está en plural («tijeras», «dientes»). */
  plural: boolean;
  /** Femenina que lleva «el» (el agua, el hada). */
  el?: boolean;
  /** El dibujo solo no dice esta palabra: no sale en un juego de solo dibujos. */
  ambigua?: boolean;
}

export interface PalabraVa {
  palabra: string;
  genero: Genero;
  plural: boolean;
  /** Cómo empieza (decide el apóstrofo): `h` es hache delante de vocal. */
  inicio: 'consonant' | 'vocal' | 'h';
  /** Femenina que empieza por i o u átonas (con hache o sin ella): «la història», no «l'». */
  iuAtona?: boolean;
  /** Otras formas que la AVL también acepta: nunca salen como error. */
  acceptades: readonly string[];
  /** Sin revisar contra el DNV: no se usa hasta que lo haga un docente de valenciano. */
  dubtosa: boolean;
  ambigua?: boolean;
}

export interface PalabraEn {
  palabra: string;
  /** Otros nombres corrientes del mismo dibujo. */
  otras: readonly string[];
  /** Más de un nombre corriente, o el mismo nombre para dos dibujos: desde 3.º, con la palabra escrita. */
  ambigua: boolean;
  /** La palabra misma está en plural («scissors», «grapes»). */
  plural: boolean;
  /** Su plural («foxes», «mice», «sheep»); en las que ya están en plural, ella misma. */
  pluralDe: string;
  /** Empieza por sonido de vocal (an apple, an umbrella; a unicorn). */
  sonidoVocal: boolean;
  /** No se cuenta (water, bread): «much». */
  incontable?: boolean;
}

export interface Dibujo {
  /** El id del catálogo: el dibujo es `ilustraciones/<id>.webp`. */
  id: string;
  tema: TemaDibujo;
  es: PalabraEs;
  va: PalabraVa;
  en: PalabraEn;
}

/* ── Cómo se escriben las entradas ── */

type OpcionesEs = { p?: boolean; el?: boolean; ambigua?: boolean };
type OpcionesVa = { p?: boolean; iuAtona?: boolean; acceptades?: readonly string[]; dubtosa?: boolean; ambigua?: boolean };
type OpcionesEn = { otras?: readonly string[]; ambigua?: boolean; p?: boolean; pl?: string; vocal?: boolean; incontable?: boolean };

const es = (silabas: string, genero: Genero, o: OpcionesEs = {}): PalabraEs => {
  const s = silabas.split('-');
  return {
    palabra: s.join(''), silabas: s, genero, plural: !!o.p,
    ...(o.el ? { el: true } : {}), ...(o.ambigua ? { ambigua: true } : {}),
  };
};

const VOCAL = /^[aeiouàèéíòóúïü]/i;
const inicioVa = (p: string): PalabraVa['inicio'] =>
  (/^h[aeiouàèéíòóúïü]/i.test(p) ? 'h' : VOCAL.test(p) ? 'vocal' : 'consonant');
const va = (palabra: string, genero: Genero, o: OpcionesVa = {}): PalabraVa => ({
  palabra, genero, plural: !!o.p, inicio: inicioVa(palabra), acceptades: o.acceptades ?? [], dubtosa: !!o.dubtosa,
  ...(o.iuAtona !== undefined ? { iuAtona: o.iuAtona } : {}), ...(o.ambigua ? { ambigua: true } : {}),
});

/** El plural regular en inglés; los que acaban en o, f o fe y los irregulares se escriben a mano (`pl`). */
export function pluralRegularIngles(w: string): string {
  if (/(s|x|z|ch|sh)$/.test(w)) return `${w}es`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
  return `${w}s`;
}
const en = (palabra: string, o: OpcionesEn = {}): PalabraEn => {
  const ultima = palabra.split(' ').pop()!;
  const pluralDe = o.p || (o.incontable && !o.pl) ? palabra : o.pl ?? palabra.slice(0, palabra.length - ultima.length) + pluralRegularIngles(ultima);
  return {
    palabra, otras: o.otras ?? [], ambigua: !!o.ambigua || (o.otras?.length ?? 0) > 0, plural: !!o.p, pluralDe,
    sonidoVocal: o.vocal ?? (/^[aeio]/i.test(palabra) || /^u(?!ni|se|ku)/i.test(palabra)),
    ...(o.incontable ? { incontable: true } : {}),
  };
};
const D = (id: string, tema: TemaDibujo, e: PalabraEs, v: PalabraVa, n: PalabraEn): Dibujo => ({ id, tema, es: e, va: v, en: n });

/* ── El diccionario ── */

export const DIBUJOS: readonly Dibujo[] = [
  /* Animales */
  D('ani-abeja', 'animal', es('a-be-ja', 'f'), va('abella', 'f'), en('bee')),
  D('ani-ardilla', 'animal', es('ar-di-lla', 'f'), va('esquirol', 'm'), en('squirrel')),
  D('ani-ballena', 'animal', es('ba-lle-na', 'f'), va('balena', 'f'), en('whale')),
  D('ani-buho', 'animal', es('bú-ho', 'm'), va('mussol', 'm', { acceptades: ['duc', 'òliba'], dubtosa: true }), en('owl')),
  D('ani-caballo', 'animal', es('ca-ba-llo', 'm'), va('cavall', 'm'), en('horse')),
  D('ani-caracol', 'animal', es('ca-ra-col', 'm'), va('caragol', 'm', { acceptades: ['cargol'] }), en('snail')),
  D('ani-cebra', 'animal', es('ce-bra', 'f'), va('zebra', 'f'), en('zebra')),
  D('ani-cerdo', 'animal', es('cer-do', 'm'), va('porc', 'm'), en('pig')),
  D('ani-cocodrilo', 'animal', es('co-co-dri-lo', 'm'), va('cocodril', 'm'), en('crocodile')),
  D('ani-conejo', 'animal', es('co-ne-jo', 'm'), va('conill', 'm'), en('rabbit')),
  D('ani-delfin', 'animal', es('del-fín', 'm'), va('dofí', 'm'), en('dolphin')),
  D('ani-elefante', 'animal', es('e-le-fan-te', 'm'), va('elefant', 'm'), en('elephant')),
  D('ani-gallina', 'animal', es('ga-lli-na', 'f'), va('gallina', 'f'), en('hen', { otras: ['chicken'] })),
  D('ani-gato', 'animal', es('ga-to', 'm'), va('gat', 'm'), en('cat')),
  D('ani-hipopotamo', 'animal', es('hi-po-pó-ta-mo', 'm'), va('hipopòtam', 'm'), en('hippo', { otras: ['hippopotamus'], pl: 'hippos' })),
  D('ani-hormiga', 'animal', es('hor-mi-ga', 'f'), va('formiga', 'f'), en('ant')),
  D('ani-jirafa', 'animal', es('ji-ra-fa', 'f'), va('girafa', 'f'), en('giraffe', { pl: 'giraffes' })),
  D('ani-leon', 'animal', es('le-ón', 'm'), va('lleó', 'm'), en('lion')),
  D('ani-mariposa', 'animal', es('ma-ri-po-sa', 'f'), va('papallona', 'f'), en('butterfly')),
  D('ani-mono', 'animal', es('mo-no', 'm'), va('mico', 'm'), en('monkey')),
  D('ani-oso', 'animal', es('o-so', 'm'), va('ós', 'm'), en('bear')),
  D('ani-oveja', 'animal', es('o-ve-ja', 'f'), va('ovella', 'f'), en('sheep', { pl: 'sheep' })),
  D('ani-pajaro', 'animal', es('pá-ja-ro', 'm'), va('ocell', 'm'), en('bird')),
  D('ani-pato', 'animal', es('pa-to', 'm'), va('ànec', 'm'), en('duck')),
  D('ani-perro', 'animal', es('pe-rro', 'm'), va('gos', 'm', { acceptades: ['ca'] }), en('dog')),
  D('ani-pez', 'animal', es('pez', 'm'), va('peix', 'm'), en('fish', { pl: 'fish', ambigua: true })),
  D('ani-pinguino', 'animal', es('pin-güi-no', 'm'), va('pingüí', 'm'), en('penguin')),
  D('ani-pulpo', 'animal', es('pul-po', 'm'), va('pop', 'm'), en('octopus', { pl: 'octopuses' })),
  D('ani-rana', 'animal', es('ra-na', 'f'), va('granota', 'f'), en('frog')),
  D('ani-serpiente', 'animal', es('ser-pien-te', 'f'), va('serp', 'f'), en('snake')),
  D('ani-tiburon', 'animal', es('ti-bu-rón', 'm'), va('tauró', 'm'), en('shark')),
  D('ani-tortuga', 'animal', es('tor-tu-ga', 'f'), va('tortuga', 'f'), en('turtle', { otras: ['tortoise'] })),
  D('ani-vaca', 'animal', es('va-ca', 'f'), va('vaca', 'f'), en('cow')),
  D('ani-zorro', 'animal', es('zo-rro', 'm'), va('rabosa', 'f', { acceptades: ['guineu'] }), en('fox')),
  D('cue-lobo', 'animal', es('lo-bo', 'm'), va('llop', 'm'), en('wolf', { pl: 'wolves' })),
  D('his-dinosaurio', 'animal', es('di-no-sau-rio', 'm'), va('dinosaure', 'm'), en('dinosaur')),
  D('his-mamut', 'animal', es('ma-mut', 'm'), va('mamut', 'm'), en('mammoth')),

  /* Comida */
  D('com-agua', 'comida', es('a-gua', 'f', { el: true }), va('aigua', 'f'), en('water', { incontable: true })),
  D('com-brocoli', 'comida', es('bró-co-li', 'm'), va('bròquil', 'm'), en('broccoli', { incontable: true })),
  D('com-fresa', 'comida', es('fre-sa', 'f'), va('maduixa', 'f', { acceptades: ['fresa'] }), en('strawberry')),
  D('com-helado', 'comida', es('he-la-do', 'm'), va('gelat', 'm'), en('ice cream')),
  D('com-huevo', 'comida', es('hue-vo', 'm'), va('ou', 'm'), en('egg')),
  D('com-limon', 'comida', es('li-món', 'm'), va('llimó', 'm', { acceptades: ['llima', 'llimona'], dubtosa: true }), en('lemon')),
  D('com-manzana', 'comida', es('man-za-na', 'f'), va('poma', 'f'), en('apple')),
  D('com-naranja', 'comida', es('na-ran-ja', 'f'), va('taronja', 'f'), en('orange')),
  D('com-pan', 'comida', es('pan', 'm'), va('pa', 'm'), en('bread', { incontable: true })),
  D('com-patata', 'comida', es('pa-ta-ta', 'f'), va('creïlla', 'f', { acceptades: ['patata'] }), en('potato', { pl: 'potatoes' })),
  D('com-pera', 'comida', es('pe-ra', 'f'), va('pera', 'f'), en('pear')),
  D('com-pescado', 'comida', es('pes-ca-do', 'm', { ambigua: true }), va('peix', 'm', { ambigua: true }), en('fish', { pl: 'fish', ambigua: true, incontable: true })),
  D('com-platano', 'comida', es('plá-ta-no', 'm'), va('plàtan', 'm'), en('banana')),
  D('com-queso', 'comida', es('que-so', 'm'), va('formatge', 'm'), en('cheese', { incontable: true })),
  D('com-sandia', 'comida', es('san-dí-a', 'f'), va('síndria', 'f', { acceptades: ["meló d'aigua"] }), en('watermelon')),
  D('com-tarta', 'comida', es('tar-ta', 'f'), va('pastís', 'm'), en('cake')),
  D('com-tomate', 'comida', es('to-ma-te', 'm'), va('tomaca', 'f', { acceptades: ['tomàquet'] }), en('tomato', { pl: 'tomatoes' })),
  D('com-uvas', 'comida', es('u-vas', 'f', { p: true }), va('raïm', 'm'), en('grapes', { p: true })),
  D('com-zanahoria', 'comida', es('za-na-ho-ria', 'f'), va('safanòria', 'f', { acceptades: ['pastanaga'] }), en('carrot')),
  D('fes-calabaza', 'comida', es('ca-la-ba-za', 'f'), va('carabassa', 'f'), en('pumpkin')),
  D('fes-castanas', 'comida', es('cas-ta-ñas', 'f', { p: true }), va('castanyes', 'f', { p: true }), en('chestnuts', { p: true })),

  /* El cuerpo */
  D('cue-ojo', 'cuerpo', es('o-jo', 'm'), va('ull', 'm'), en('eye')),
  D('cue-oreja', 'cuerpo', es('o-re-ja', 'f'), va('orella', 'f'), en('ear')),
  D('cue-nariz', 'cuerpo', es('na-riz', 'f'), va('nas', 'm'), en('nose')),
  D('cue-mano', 'cuerpo', es('ma-no', 'f'), va('mà', 'f'), en('hand')),
  D('cue-dientes', 'cuerpo', es('dien-tes', 'm', { p: true, ambigua: true }), va('dents', 'f', { p: true, ambigua: true }), en('teeth', { p: true, ambigua: true })),
  D('cue-lengua', 'cuerpo', es('len-gua', 'f', { ambigua: true }), va('llengua', 'f', { ambigua: true }), en('tongue', { ambigua: true })),
  D('cue-corazon', 'cuerpo', es('co-ra-zón', 'm'), va('cor', 'm'), en('heart')),
  D('cue-cerebro', 'cuerpo', es('ce-re-bro', 'm'), va('cervell', 'm'), en('brain')),
  D('cue-esqueleto', 'cuerpo', es('es-que-le-to', 'm'), va('esquelet', 'm'), en('skeleton')),
  D('cue-musculo', 'cuerpo', es('mús-cu-lo', 'm', { ambigua: true }), va('múscul', 'm', { ambigua: true }), en('muscle', { ambigua: true })),
  D('cue-pulmones', 'cuerpo', es('pul-mo-nes', 'm', { p: true }), va('pulmons', 'm', { p: true }), en('lungs', { p: true })),
  D('cue-estomago', 'cuerpo', es('es-tó-ma-go', 'm'), va('estómac', 'm'), en('stomach')),

  /* Cuentos y fantasía */
  D('cue-bruja', 'cuento', es('bru-ja', 'f'), va('bruixa', 'f'), en('witch')),
  D('cue-dragon', 'cuento', es('dra-gón', 'm'), va('drac', 'm'), en('dragon')),
  D('cue-fantasma', 'cuento', es('fan-tas-ma', 'm'), va('fantasma', 'm'), en('ghost')),
  D('cue-hada', 'cuento', es('ha-da', 'f', { el: true }), va('fada', 'f'), en('fairy')),
  D('cue-mago', 'cuento', es('ma-go', 'm'), va('mag', 'm'), en('wizard')),
  D('cue-princesa', 'cuento', es('prin-ce-sa', 'f'), va('princesa', 'f'), en('princess')),
  D('cue-rey', 'cuento', es('rey', 'm'), va('rei', 'm'), en('king')),
  D('cue-sirena', 'cuento', es('si-re-na', 'f'), va('sirena', 'f'), en('mermaid')),
  D('cue-unicornio', 'cuento', es('u-ni-cor-nio', 'm'), va('unicorn', 'm'), en('unicorn')),
  D('cue-varita', 'cuento', es('va-ri-ta', 'f'), va('vareta', 'f'), en('wand')),
  D('cue-pocion', 'cuento', es('po-ción', 'f'), va('poció', 'f'), en('potion')),
  D('cue-molino', 'cuento', es('mo-li-no', 'm'), va('molí', 'm'), en('windmill')),
  D('his-castillo', 'cuento', es('cas-ti-llo', 'm'), va('castell', 'm'), en('castle')),
  D('his-corona', 'cuento', es('co-ro-na', 'f'), va('corona', 'f'), en('crown')),
  D('obj-cofre', 'cuento', es('co-fre', 'm'), va('cofre', 'm'), en('treasure chest')),

  /* La escuela */
  D('esc-libro', 'escuela', es('li-bro', 'm'), va('llibre', 'm'), en('book')),
  D('esc-mochila', 'escuela', es('mo-chi-la', 'f'), va('motxilla', 'f'), en('backpack', { otras: ['rucksack', 'school bag'] })),
  D('esc-tijeras', 'escuela', es('ti-je-ras', 'f', { p: true }), va('tisores', 'f', { p: true }), en('scissors', { p: true })),
  D('esc-lapices', 'escuela', es('lá-pi-ces', 'm', { p: true }), va('llapis', 'm', { p: true }), en('pencils', { p: true })),
  D('esc-cuaderno', 'escuela', es('cua-der-no', 'm'), va('quadern', 'm'), en('notebook', { otras: ['exercise book'] })),
  D('esc-estuche', 'escuela', es('es-tu-che', 'm'), va('estoig', 'm'), en('pencil case')),
  D('esc-pizarra', 'escuela', es('pi-za-rra', 'f'), va('pissarra', 'f'), en('blackboard')),
  D('esc-calculadora', 'escuela', es('cal-cu-la-do-ra', 'f'), va('calculadora', 'f'), en('calculator')),
  D('esc-pegamento', 'escuela', es('pe-ga-men-to', 'm'), va('cola', 'f'), en('glue', { incontable: true })),
  D('esc-medalla', 'escuela', es('me-da-lla', 'f'), va('medalla', 'f'), en('medal')),
  D('esc-microscopio', 'escuela', es('mi-cros-co-pio', 'm'), va('microscopi', 'm'), en('microscope')),
  D('art-pinceles', 'escuela', es('pin-ce-les', 'm', { p: true }), va('pinzells', 'm', { p: true }), en('paintbrushes', { p: true })),
  D('mat-abaco', 'escuela', es('á-ba-co', 'm'), va('àbac', 'm'), en('abacus', { pl: 'abacuses' })),
  D('mat-dados', 'escuela', es('da-dos', 'm', { p: true }), va('daus', 'm', { p: true }), en('dice', { p: true })),
  D('mat-monedas', 'escuela', es('mo-ne-das', 'f', { p: true }), va('monedes', 'f', { p: true }), en('coins', { p: true })),
  D('mat-cubo', 'escuela', es('cu-bo', 'm'), va('cub', 'm'), en('cube')),
  D('mat-esfera', 'escuela', es('es-fe-ra', 'f'), va('esfera', 'f'), en('sphere')),
  D('mat-cono', 'escuela', es('co-no', 'm'), va('con', 'm'), en('cone')),

  /* Objetos */
  D('obj-llave', 'objeto', es('lla-ve', 'f'), va('clau', 'f'), en('key')),
  D('obj-campana', 'objeto', es('cam-pa-na', 'f'), va('campana', 'f'), en('bell')),
  D('obj-vela', 'objeto', es('ve-la', 'f'), va('espelma', 'f', { acceptades: ['candela'] }), en('candle')),
  D('obj-linterna', 'objeto', es('lin-ter-na', 'f'), va('llanterna', 'f'), en('torch', { otras: ['flashlight'] })),
  D('obj-radio', 'objeto', es('ra-dio', 'f'), va('ràdio', 'f'), en('radio', { pl: 'radios' })),
  D('obj-microfono', 'objeto', es('mi-cró-fo-no', 'm'), va('micròfon', 'm'), en('microphone')),
  D('mat-reloj', 'objeto', es('re-loj', 'm'), va('rellotge', 'm'), en('clock', { otras: ['watch'] })),
  D('mat-pizza', 'comida', es('piz-za', 'f'), va('pizza', 'f'), en('pizza')),
  D('mat-balanza', 'objeto', es('ba-lan-za', 'f'), va('balança', 'f'), en('scales', { p: true, ambigua: true })),
  D('cie-iman', 'objeto', es('i-mán', 'm'), va('imant', 'm'), en('magnet')),
  D('cie-bateria', 'objeto', es('pi-la', 'f'), va('pila', 'f'), en('battery')),
  D('cie-robot', 'objeto', es('ro-bot', 'm'), va('robot', 'm'), en('robot')),
  D('seg-semaforo', 'objeto', es('se-má-fo-ro', 'm'), va('semàfor', 'm'), en('traffic lights', { p: true })),

  /* La casa */
  D('hog-cama', 'casa', es('ca-ma', 'f'), va('llit', 'm'), en('bed')),
  D('hog-mesa', 'casa', es('me-sa', 'f'), va('taula', 'f'), en('table')),
  D('hog-escoba', 'casa', es('es-co-ba', 'f'), va('granera', 'f', { acceptades: ['escombra'] }), en('broom')),
  D('hog-grifo', 'casa', es('gri-fo', 'm'), va('aixeta', 'f'), en('tap')),
  D('hog-jabon', 'casa', es('ja-bón', 'm'), va('sabó', 'm'), en('soap', { incontable: true })),
  D('hog-lampara', 'casa', es('lám-pa-ra', 'f'), va('làmpada', 'f', { acceptades: ['llum'] }), en('lamp')),
  D('hog-olla', 'casa', es('o-lla', 'f'), va('olla', 'f'), en('pot', { otras: ['saucepan'] })),
  D('idi-telefono', 'casa', es('te-lé-fo-no', 'm'), va('telèfon', 'm'), en('telephone', { otras: ['phone'] })),
  D('idi-carta', 'casa', es('car-ta', 'f'), va('carta', 'f'), en('letter', { ambigua: true })),
  D('lug-casa', 'casa', es('ca-sa', 'f'), va('casa', 'f'), en('house')),

  /* Tecnología */
  D('tec-movil', 'tecnologia', es('mó-vil', 'm'), va('mòbil', 'm'), en('mobile phone', { otras: ['phone'] })),
  D('tec-ordenador', 'tecnologia', es('or-de-na-dor', 'm'), va('ordinador', 'm'), en('computer')),
  D('tec-raton', 'tecnologia', es('ra-tón', 'm'), va('ratolí', 'm'), en('mouse', { pl: 'mice' })),
  D('tec-camara', 'tecnologia', es('cá-ma-ra', 'f'), va('càmera', 'f'), en('camera')),
  D('tec-auriculares', 'tecnologia', es('au-ri-cu-la-res', 'm', { p: true }), va('auriculars', 'm', { p: true }), en('headphones', { p: true })),
  D('tec-tablet', 'tecnologia', es('ta-ble-ta', 'f'), va('tauleta', 'f'), en('tablet')),

  /* Transportes */
  D('tra-coche', 'transporte', es('co-che', 'm'), va('cotxe', 'm'), en('car')),
  D('tra-autobus', 'transporte', es('au-to-bús', 'm'), va('autobús', 'm'), en('bus')),
  D('tra-avion', 'transporte', es('a-vión', 'm'), va('avió', 'm'), en('plane', { otras: ['aeroplane'] })),
  D('tra-bicicleta', 'transporte', es('bi-ci-cle-ta', 'f'), va('bicicleta', 'f'), en('bicycle', { otras: ['bike'] })),
  D('tra-tren', 'transporte', es('tren', 'm'), va('tren', 'm'), en('train')),
  D('tra-camion', 'transporte', es('ca-mión', 'm'), va('camió', 'm'), en('lorry', { otras: ['truck'] })),
  D('tra-moto', 'transporte', es('mo-to', 'f'), va('moto', 'f'), en('motorbike', { otras: ['motorcycle'] })),
  D('tra-helicoptero', 'transporte', es('he-li-cóp-te-ro', 'm'), va('helicòpter', 'm'), en('helicopter')),
  D('tra-submarino', 'transporte', es('sub-ma-ri-no', 'm'), va('submarí', 'm'), en('submarine')),
  D('tra-ambulancia', 'transporte', es('am-bu-lan-cia', 'f'), va('ambulància', 'f'), en('ambulance')),
  D('tra-patinete', 'transporte', es('pa-ti-ne-te', 'm'), va('patinet', 'm'), en('scooter')),
  D('tra-globo', 'transporte', es('glo-bo', 'm', { ambigua: true }), va('globus', 'm', { ambigua: true }), en('hot-air balloon', { ambigua: true })),
  D('esp-cohete', 'transporte', es('co-he-te', 'm'), va('coet', 'm'), en('rocket')),

  /* La naturaleza y el espacio */
  D('nat-sol', 'naturaleza', es('sol', 'm'), va('sol', 'm'), en('sun')),
  D('esp-luna', 'naturaleza', es('lu-na', 'f'), va('lluna', 'f'), en('moon')),
  D('esp-estrella', 'naturaleza', es('es-tre-lla', 'f'), va('estrella', 'f'), en('star')),
  D('nat-arbol', 'naturaleza', es('ár-bol', 'm'), va('arbre', 'm'), en('tree')),
  D('nat-flor', 'naturaleza', es('flor', 'f'), va('flor', 'f'), en('flower')),
  D('nat-seta', 'naturaleza', es('se-ta', 'f'), va('bolet', 'm'), en('mushroom')),
  D('nat-cactus', 'naturaleza', es('cac-tus', 'm'), va('cactus', 'm'), en('cactus', { pl: 'cacti' })),
  D('nat-montana', 'naturaleza', es('mon-ta-ña', 'f'), va('muntanya', 'f'), en('mountain')),
  D('nat-rio', 'naturaleza', es('rí-o', 'm'), va('riu', 'm'), en('river')),
  D('nat-isla', 'naturaleza', es('is-la', 'f'), va('illa', 'f', { iuAtona: false }), en('island')),
  D('nat-volcan', 'naturaleza', es('vol-cán', 'm'), va('volcà', 'm'), en('volcano', { pl: 'volcanoes' })),
  D('nat-arcoiris', 'naturaleza', es('ar-co-í-ris', 'm'), va('arc de Sant Martí', 'm', { acceptades: ['arc iris'] }), en('rainbow')),
  D('nat-cueva', 'naturaleza', es('cue-va', 'f'), va('cova', 'f'), en('cave')),
  D('nat-cascada', 'naturaleza', es('cas-ca-da', 'f'), va('cascada', 'f', { acceptades: ["salt d'aigua"] }), en('waterfall')),
  D('esp-astronauta', 'naturaleza', es('as-tro-nau-ta', 'm'), va('astronauta', 'm'), en('astronaut')),

  /* El tiempo */
  D('nat-lluvia', 'tiempo', es('llu-via', 'f'), va('pluja', 'f'), en('rain', { incontable: true })),
  D('nat-copo', 'tiempo', es('co-po', 'm'), va('floc de neu', 'm'), en('snowflake')),
  D('tie-paraguas', 'tiempo', es('pa-ra-guas', 'm'), va('paraigua', 'm', { acceptades: ['paraigües'] }), en('umbrella')),
  D('tie-bufanda', 'tiempo', es('bu-fan-da', 'f', { ambigua: true }), va('bufanda', 'f', { ambigua: true }), en('scarf', { pl: 'scarves', ambigua: true })),
  D('tie-botas', 'tiempo', es('bo-tas', 'f', { p: true }), va('botes', 'f', { p: true }), en('wellies', { p: true, otras: ['wellington boots'] })),
  D('tie-gafas', 'tiempo', es('ga-fas', 'f', { p: true }), va('ulleres', 'f', { p: true }), en('sunglasses', { p: true })),

  /* La ropa */
  D('rop-abrigo', 'ropa', es('a-bri-go', 'm'), va('abric', 'm'), en('coat')),
  D('rop-calcetines', 'ropa', es('cal-ce-ti-nes', 'm', { p: true }), va('calcetins', 'm', { p: true, acceptades: ['mitjons'] }), en('socks', { p: true })),
  D('rop-vestido', 'ropa', es('ves-ti-do', 'm'), va('vestit', 'm'), en('dress')),
  D('rop-zapatos', 'ropa', es('za-pa-tos', 'm', { p: true }), va('sabates', 'f', { p: true }), en('shoes', { p: true })),
  D('seg-casco', 'ropa', es('cas-co', 'm'), va('casc', 'm'), en('helmet')),

  /* Juguetes, deporte y música */
  D('jue-pelota', 'juguete', es('pe-lo-ta', 'f'), va('pilota', 'f'), en('ball')),
  D('jue-cometa', 'juguete', es('co-me-ta', 'f'), va('catxerulo', 'm', { acceptades: ['milotxa', 'estel'], dubtosa: true }), en('kite')),
  D('jue-peonza', 'juguete', es('pe-on-za', 'f'), va('baldufa', 'f'), en('spinning top')),
  D('jue-peluche', 'juguete', es('pe-lu-che', 'm'), va('peluix', 'm', { dubtosa: true }), en('teddy bear')),
  D('jue-puzzle', 'juguete', es('puz-le', 'm'), va('puzle', 'm'), en('jigsaw', { otras: ['puzzle'] })),
  D('jue-columpio', 'juguete', es('co-lum-pio', 'm'), va('gronxador', 'm'), en('swing')),
  D('jue-bloques', 'juguete', es('blo-ques', 'm', { p: true }), va('blocs', 'm', { p: true }), en('blocks', { p: true })),
  D('dep-patines', 'juguete', es('pa-ti-nes', 'm', { p: true }), va('patins', 'm', { p: true }), en('roller skates', { p: true })),
  D('dep-cuerda', 'juguete', es('com-ba', 'f'), va('corda', 'f', { dubtosa: true }), en('skipping rope')),
  D('fes-globos', 'juguete', es('glo-bos', 'm', { p: true }), va('globus', 'm', { p: true }), en('balloons', { p: true })),
  D('val-regalo', 'juguete', es('re-ga-lo', 'm'), va('regal', 'm'), en('present', { otras: ['gift'] })),
  D('mus-tambor', 'musica', es('tam-bor', 'm'), va('tambor', 'm'), en('drum')),
  D('mus-guitarra', 'musica', es('gui-ta-rra', 'f'), va('guitarra', 'f'), en('guitar')),
  D('mus-piano', 'musica', es('pia-no', 'm'), va('piano', 'm'), en('piano', { pl: 'pianos' })),
  D('mus-trompeta', 'musica', es('trom-pe-ta', 'f'), va('trompeta', 'f'), en('trumpet')),
  D('mus-violin', 'musica', es('vio-lín', 'm'), va('violí', 'm'), en('violin')),
  D('mus-flauta', 'musica', es('flau-ta', 'f'), va('flauta', 'f'), en('recorder', { otras: ['flute'] })),
  D('mus-maracas', 'musica', es('ma-ra-cas', 'f', { p: true }), va('maraques', 'f', { p: true }), en('maracas', { p: true })),
  D('mus-xilofono', 'musica', es('xi-ló-fo-no', 'm'), va('xilòfon', 'm'), en('xylophone')),

  /* Lugares */
  D('lug-playa', 'lugar', es('pla-ya', 'f'), va('platja', 'f'), en('beach')),
  D('lug-granja', 'lugar', es('gran-ja', 'f'), va('granja', 'f'), en('farm')),
  D('lug-hospital', 'lugar', es('hos-pi-tal', 'm'), va('hospital', 'm'), en('hospital')),
  D('lug-biblioteca', 'lugar', es('bi-blio-te-ca', 'f'), va('biblioteca', 'f'), en('library')),
  D('lug-puente', 'lugar', es('puen-te', 'm'), va('pont', 'm'), en('bridge')),
  D('lug-faro', 'lugar', es('fa-ro', 'm'), va('far', 'm'), en('lighthouse')),
  D('lug-parque', 'lugar', es('par-que', 'm'), va('parc', 'm'), en('park')),
  D('his-piramide', 'lugar', es('pi-rá-mi-de', 'f'), va('piràmide', 'f'), en('pyramid')),

  /* Oficios (los del dibujo, sin nombres de personas) */
  D('pro-bombero', 'profesion', es('bom-be-ro', 'm'), va('bomber', 'm'), en('firefighter')),
  D('pro-medico', 'profesion', es('mé-di-co', 'm'), va('metge', 'm'), en('doctor')),
  D('pro-cocinero', 'profesion', es('co-ci-ne-ro', 'm'), va('cuiner', 'm'), en('cook', { otras: ['chef'] })),
  D('pro-panadero', 'profesion', es('pa-na-de-ro', 'm'), va('forner', 'm'), en('baker')),
  D('pro-piloto', 'profesion', es('pi-lo-to', 'm'), va('pilot', 'm'), en('pilot')),
  D('pro-pintor', 'profesion', es('pin-tor', 'm'), va('pintor', 'm'), en('painter')),
  D('pro-agricultor', 'profesion', es('a-gri-cul-tor', 'm'), va('llaurador', 'm', { acceptades: ['agricultor'] }), en('farmer')),
];

/* ── Para usarlo ── */

const POR_ID = new Map(DIBUJOS.map(d => [d.id, d]));

export const dibujoPorId = (id: string): Dibujo | undefined => POR_ID.get(id);

/** La dirección del dibujo, relativa a la app. */
export const rutaDibujo = (id: string): string => `ilustraciones/${id}.webp`;

export type IdiomaDibujo = 'es' | 'va' | 'en';

/**
 * Los dibujos que se pueden usar en un idioma. Nunca las palabras valencianas `dubtosa`. Con `soloDibujo` (juegos sin
 * texto, 1.º y 2.º), sin las ambiguas en ese idioma. Con `tema`, solo los de esos temas.
 */
export function dibujosPara(idioma: IdiomaDibujo, opciones: { soloDibujo?: boolean; temas?: readonly TemaDibujo[] } = {}): Dibujo[] {
  return DIBUJOS.filter(d => {
    if (idioma === 'va' && d.va.dubtosa) return false;
    if (opciones.temas && !opciones.temas.includes(d.tema)) return false;
    if (opciones.soloDibujo && d[idioma].ambigua) return false;
    return true;
  });
}

/** La palabra de un dibujo en un idioma. */
export const palabraDe = (d: Dibujo, idioma: IdiomaDibujo): string => d[idioma].palabra;

/** El artículo determinado en castellano: el, la, los, las (y «el» con las femeninas como «agua»). */
export function articuloEs(d: Dibujo): 'el' | 'la' | 'los' | 'las' {
  const p = d.es;
  if (p.plural) return p.genero === 'm' ? 'los' : 'las';
  return p.genero === 'm' || p.el ? 'el' : 'la';
}

/**
 * El artículo determinado en valenciano: en plural, «els» o «les»; en singular, «l'» delante de vocal o de hache y
 * vocal, salvo las femeninas que empiezan por i o u átonas («la història»); si no, «el» o «la».
 */
export function articleVa(d: Dibujo): 'el' | 'la' | "l'" | 'els' | 'les' {
  const p = d.va;
  if (p.plural) return p.genero === 'm' ? 'els' : 'les';
  const apostrofa = p.inicio !== 'consonant' && !(p.genero === 'f' && p.iuAtona);
  if (apostrofa) return "l'";
  return p.genero === 'm' ? 'el' : 'la';
}

/** La palabra valenciana con su artículo: «l'abella», «el gat», «les tisores». */
export const ambArticle = (d: Dibujo): string => {
  const a = articleVa(d);
  return a === "l'" ? `l'${d.va.palabra}` : `${a} ${d.va.palabra}`;
};

/** «a» o «an» delante de la palabra inglesa (por el sonido, no por la letra). */
export const aOAn = (d: Dibujo): 'a' | 'an' => (d.en.sonidoVocal ? 'an' : 'a');
