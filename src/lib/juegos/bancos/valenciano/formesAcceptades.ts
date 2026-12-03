/**
 * Las formas que la AVL acepta a la vez (1-12-2026, «Caça l'error», docs/JUEGOS_DISENO.md, apartado 5, «Banco»).
 * Cuando la norma da dos formas por buenas (este y aquest, huit y vuit, tomaca y tomàquet, creïlla y patata, he y
 * haig, vore y veure, us y vos, ca y gos…), **la otra nunca sale como error ni como ficha mala**, y cuando el juego
 * corrige hacia una de ellas, lo dice («També: haig d'»). Las pruebas del banco (`caca.banco.test.ts`) lo comprueban
 * con cada lote: ninguna forma mala, ningún distractor ni ninguna variante de un trozo bueno está en uno de estos
 * grupos.
 *
 * `GENUINES`: las formas valencianas que «suenan raras» a quien habla castellano y son correctas (hui, eixir, xiquet,
 * les dents, el nas). En una frase correcta, el trozo marcado como genuino lleva, al revelar, el sello «Valencià
 * genuí» con su línea (14 palabras como mucho, en valenciano).
 *
 * Fuentes: el DNV y la GNV de la AVL. Lo que no se tiene seguro no está aquí y no sale en el banco: «el senyal»,
 * «despedir-se», «en casa», «les postres», «atés que», «degut a», el género de «calor», «costum» y «front» (`dibujos.ts`
 * y docs/JUEGOS.md, «Caça l'error», «Fuera del banco»).
 */

/** Grupos de formas equivalentes: todas valen. En minúsculas, tal como se escriben. */
export const FORMES_ACCEPTADES: readonly (readonly string[])[] = [
  // Demostrativos
  ['este', 'aquest'], ['esta', 'aquesta'], ['estos', 'aquests'], ['estes', 'aquestes'],
  ['eixe', 'aqueix'], ['eixa', 'aqueixa'], ['eixos', 'aqueixos'], ['eixes', 'aqueixes'],
  ['ací', 'aquí'],
  // Numerales
  ['huit', 'vuit'], ['díhuit', 'divuit'], ['dèsset', 'disset'], ['dènou', 'dinou'], ['huitanta', 'vuitanta'],
  ['huité', 'vuité', 'huitè', 'vuitè'], ['cinqué', 'cinquè'], ['tercer'],
  // Nombres
  ['tomaca', 'tomàquet'], ['tomaques', 'tomàquets'], ['creïlla', 'patata'], ['creïlles', 'patates'],
  ['ca', 'gos'], ['gossos', 'cans'], ['rabosa', 'guineu'], ['granera', 'escombra'], ['carlota', 'safanòria', 'pastanaga'],
  ['maduixa', 'fresa'], ['xiquet', 'nen', 'infant'], ['xiqueta', 'nena'], ['xiquets', 'nens', 'infants'], ['xiquetes', 'nenes'],
  ['faena', 'feina'], ['vesprada', 'tarda'], ['espill', 'mirall'], ['iaio', 'avi'], ['iaia', 'àvia'], ['iaios', 'avis'],
  ['caragol', 'cargol'], ['caragols', 'cargols'], ['paraigua', 'paraigües'], ['calcetins', 'mitjons'], ['espelma', 'candela'],
  ['síndria', "meló d'aigua"], ['joguet', 'joguina'], ['joguets', 'joguines'], ['roig', 'vermell'], ['roja', 'vermella'],
  ['xicotet', 'petit', 'menut'], ['xicoteta', 'petita', 'menuda'], ['xicotets', 'petits', 'menuts'], ['xicotetes', 'petites', 'menudes'],
  ['dacsa', 'blat de moro'], ['bresquilla', 'préssec'], ['dins', 'dintre'], ['aleshores', 'llavors'],
  ['bajoca', 'mongeta tendra'], ['rosetes', 'crispetes'], ['nedar', 'nadar'], ['neden', 'naden'], ['nedem', 'nadem'],
  // El possessiu: tònic amb article o àton (ma mare, sa casa)
  ['la meua mare', 'ma mare', 'la meva mare'], ['la seua casa', 'sa casa', 'la seva casa'],
  // Adverbios
  ['hui', 'avui'], ['prompte', 'aviat'], ['enguany', 'aquest any'],
  // Posesivos
  ['meua', 'meva'], ['teua', 'teva'], ['seua', 'seva'], ['meues', 'meves'], ['teues', 'teves'], ['seues', 'seves'],
  // Pronombres
  ['us', 'vos'],
  // Verbos (las formas valencianas y las que la AVL también da por buenas)
  ['he de', 'haig de'], ["he d'", "haig d'"], ['vore', 'veure'], ['vorem', 'veurem'], ['vaig vore', 'vaig veure'], ['vist'],
  ['eixir', 'sortir'], ['eixim', 'sortim'], ['eixirem', 'sortirem'], ['ix', 'surt'], ['isc', 'surto'], ['ixen', 'surten'],
  ['isca', 'surti'], ['eixit', 'sortit'], ['tindre', 'tenir'], ['vindre', 'venir'], ['traure', 'treure'],
  ['siga', 'sigui'], ['sigues', 'siguis'], ['puga', 'pugui'], ['pugues', 'puguis'], ['vinga', 'vingui'], ['vinguera', 'vingués'], ['isquen', 'surtin'], ['tinga', 'tingui'],
  ['parle', 'parlo'], ['cante', 'canto'], ['menge', 'menjo'], ['jugue', 'jugo'], ['estudie', 'estudio'], ['esmorze', 'esmorzo'],
  ['llig', 'llegeix'], ['lligen', 'llegeixen'], ['servix', 'serveix'], ['patix', 'pateix'], ['partix', 'parteix'],
  ['preferix', 'prefereix'], ['conéixer', 'conèixer'], ['conec'], ['anara', 'anés'], ['fera', 'fes'], ['poguera', 'pogués'],
  // Acentos que la AVL acepta con é o con è
  ['anglés', 'anglès'], ['francés', 'francès'], ['café', 'cafè'], ['vosté', 'vostè'], ['interés', 'interès'], ['pagés', 'pagès'],
  ['també'],
  ['aprés', 'après'], ['pareix', 'sembla'], ['vulguen', 'vulguin'], ['pregue', 'prego'], ['tinguera', 'tingués'],
  ['potser', 'tal vegada', 'a la millor'], ['brossa', 'fem', 'escombraries'], ['emplenar', 'omplir'], ['remarcar', 'subratllar', 'recalcar'],
  ['malgrat', 'tot i', 'a desgrat de', 'a pesar de'], ['malgrat que', 'tot i que', 'a pesar de que'], ['en relació amb', 'en relació a', 'amb relació a'], ['del qual', 'de què'], ['el que', 'allò que'], ['hagueres estudiat', 'haguesses estudiat'],
  ['revise', 'revisi'], ['envie', 'envio'], ['conteste', 'contesti'], ['arribe', 'arribi'], ['espere', 'espero'],
  ['gaudir', 'fruir'], ['agraïsc', 'agraeixo'], ['comunique', 'comunico'], ['aixina', 'així'],
  // Conectores
  ['no obstant això', 'tanmateix', 'però'], ['perquè', 'ja que'], ['a més', 'a més a més', 'endemés'], ['sobretot'],
  ['dur a terme', 'portar a terme'], ['cal'], ['a partir de'],
];

/** El grupo de una forma (sin distinguir mayúsculas), o `null`. */
export function grupDe(forma: string): readonly string[] | null {
  const f = normalitza(forma);
  return FORMES_ACCEPTADES.find(g => g.includes(f)) ?? null;
}

/** Las otras formas aceptadas de una forma («haig d'» para «he d'»). */
export const altresFormes = (forma: string): string[] => (grupDe(forma) ?? []).filter(x => x !== normalitza(forma));

/** Todas las formas de todos los grupos, para las pruebas. */
export const TOTES_ACCEPTADES: ReadonlySet<string> = new Set(FORMES_ACCEPTADES.flat());

/** Si una forma es de las aceptadas (de cualquier grupo). */
export const esAcceptada = (forma: string): boolean => TOTES_ACCEPTADES.has(normalitza(forma));

/** Minúsculas, el apóstrofo recto y sin espacios de más. */
export function normalitza(s: string): string {
  return s.toLocaleLowerCase('ca').replace(/[’ʼ]/g, "'").replace(/\s+/g, ' ').trim();
}

/**
 * La línea del sello «Valencià genuí» de cada forma genuina: 14 palabras como mucho, en valenciano y sin rayas.
 * La clave, en minúsculas; un trozo genuino de una frase («els xiquets») busca primero el trozo entero y después
 * cada palabra.
 */
export const GENUINES: Readonly<Record<string, string>> = {
  hui: 'Hui: forma valenciana correcta, igual que avui.',
  huit: 'Huit: forma valenciana correcta, igual que vuit.',
  díhuit: 'Díhuit: forma valenciana correcta, igual que divuit.',
  dèsset: 'Dèsset: forma valenciana correcta, igual que disset.',
  dènou: 'Dènou: forma valenciana correcta, igual que dinou.',
  huitanta: 'Huitanta: forma valenciana correcta, igual que vuitanta.',
  eixir: 'Eixir: verb valencià correcte, igual que sortir.',
  eixim: 'Eixim, del verb eixir: forma correcta, igual que sortim.',
  eixirem: 'Eixirem, del verb eixir: forma correcta, igual que sortirem.',
  eixit: 'Eixit, del verb eixir: forma correcta, igual que sortit.',
  ix: 'Ix, del verb eixir: forma correcta, igual que surt.',
  isc: 'Isc, del verb eixir: forma correcta, igual que surto.',
  ixen: 'Ixen, del verb eixir: forma correcta, igual que surten.',
  isca: 'Isca, del verb eixir: forma correcta, igual que surti.',
  xiquet: 'Xiquet: paraula valenciana correcta, igual que nen.',
  xiqueta: 'Xiqueta: paraula valenciana correcta, igual que nena.',
  xiquets: 'Xiquets: paraula valenciana correcta, igual que nens.',
  xiquetes: 'Xiquetes: paraula valenciana correcta, igual que nenes.',
  xicotet: 'Xicotet: paraula valenciana correcta, igual que petit.',
  xicoteta: 'Xicoteta: paraula valenciana correcta, igual que petita.',
  xicotets: 'Xicotets: paraula valenciana correcta, igual que petits.',
  xicotetes: 'Xicotetes: paraula valenciana correcta, igual que petites.',
  menut: 'Menut: paraula correcta, igual que xicotet i petit.',
  menuda: 'Menuda: paraula correcta, igual que xicoteta i petita.',
  vore: 'Vore: forma valenciana correcta, igual que veure.',
  vorem: 'Vorem, del verb vore: forma correcta, igual que veurem.',
  creïlla: 'Creïlla: paraula valenciana correcta, igual que patata.',
  creïlles: 'Creïlles: paraula valenciana correcta, igual que patates.',
  tomaca: 'Tomaca: paraula valenciana correcta, igual que tomàquet.',
  tomaques: 'Tomaques: paraula valenciana correcta, igual que tomàquets.',
  prompte: 'Prompte: paraula valenciana correcta, igual que aviat.',
  granera: 'Granera: paraula valenciana correcta, igual que escombra.',
  safanòria: 'Safanòria: paraula valenciana correcta, igual que pastanaga.',
  carlota: 'Carlota: la pastanaga, en valencià. Paraula ben correcta.',
  rabosa: 'Rabosa: paraula valenciana correcta, igual que guineu.',
  vesprada: 'Vesprada: paraula valenciana correcta, igual que tarda.',
  faena: 'Faena: paraula valenciana correcta, igual que feina.',
  ací: 'Ací: forma valenciana correcta, igual que aquí.',
  este: 'Este: demostratiu valencià correcte, igual que aquest.',
  esta: 'Esta: demostratiu valencià correcte, igual que aquesta.',
  estos: 'Estos: demostratiu valencià correcte, igual que aquests.',
  estes: 'Estes: demostratiu valencià correcte, igual que aquestes.',
  eixe: 'Eixe: demostratiu valencià correcte, igual que aqueix.',
  eixa: 'Eixa: demostratiu valencià correcte, igual que aqueixa.',
  meua: 'Meua: possessiu valencià correcte, igual que meva.',
  teua: 'Teua: possessiu valencià correcte, igual que teva.',
  seua: 'Seua: possessiu valencià correcte, igual que seva.',
  meues: 'Meues: possessiu valencià correcte, igual que meves.',
  teues: 'Teues: possessiu valencià correcte, igual que teves.',
  seues: 'Seues: possessiu valencià correcte, igual que seves.',
  tindre: 'Tindre: forma valenciana correcta, igual que tenir.',
  vindre: 'Vindre: forma valenciana correcta, igual que venir.',
  traure: 'Traure: forma valenciana correcta, igual que treure.',
  enguany: 'Enguany vol dir «aquest any»: paraula correcta.',
  anit: 'Anit: ahir en la nit o esta nit, segons el context.',
  'despús-ahir': 'Despús-ahir: el dia abans d’ahir. Paraula correcta.',
  'despús-demà': 'Despús-demà: el dia després de demà. Paraula correcta.',
  'les dents': 'Dent és femení en valencià: les dents.',
  'la dent': 'Dent és femení en valencià: la dent.',
  'el nas': 'Nas és masculí en valencià: el nas.',
  'la suor': 'Suor és femení en valencià: la suor.',
  'el llit': 'Llit és masculí: el llit.',
  'el carrer': 'Carrer és masculí: el carrer.',
  'el raïm': 'Raïm és masculí: el raïm.',
  'el matí': 'Matí és masculí: el matí.',
  'el núvol': 'Núvol és masculí: el núvol.',
  'els núvols': 'Núvol és masculí: els núvols.',
  'el genoll': 'Genoll és masculí: el genoll.',
  'el full': 'Full és masculí: un full, el full.',
  'un full': 'Full és masculí: un full, el full.',
  'el cistell': 'Cistell és masculí: el cistell.',
  'el pastís': 'Pastís és masculí: el pastís.',
  'el bolet': 'Bolet és masculí: el bolet.',
  'els bolets': 'Bolet és masculí: els bolets.',
  'el dubte': 'Dubte és masculí: el dubte.',
  'un dubte': 'Dubte és masculí: un dubte.',
  'la pols': 'Pols (de la terra) és femení: la pols.',
  'els llegums': 'Llegum és masculí: els llegums.',
  'un enciam': 'Enciam és masculí: un enciam.',
  'el pebre': 'Pebre és masculí: el pebre.',
  'el cim': 'Cim és masculí: el cim.',
  'la rabosa': 'Rabosa és femení: la rabosa.',
  'la tomaca': 'Tomaca és femení: la tomaca.',
  'una olor': 'Olor és femení en valencià: una olor.',
  'un avantatge': 'Avantatge és masculí en valencià: un avantatge.',
  'una anàlisi': 'Anàlisi és femení en valencià: una anàlisi.',
  'les anàlisis': 'Anàlisi és femení en valencià: les anàlisis.',
  'el compte': 'Compte és masculí: el compte.',
  'els afores': 'Afores és masculí: els afores.',
  llig: 'Llig, del verb llegir: forma valenciana correcta, igual que llegeix.',
  lligen: 'Lligen, del verb llegir: forma valenciana correcta, igual que llegeixen.',
  servix: 'Servix: forma valenciana correcta, igual que serveix.',
  patix: 'Patix: forma valenciana correcta, igual que pateix.',
  partix: 'Partix: forma valenciana correcta, igual que parteix.',
  preferix: 'Preferix: forma valenciana correcta, igual que prefereix.',
  siga: 'Siga, del verb ser: forma valenciana correcta, igual que sigui.',
  puga: 'Puga, del verb poder: forma valenciana correcta, igual que pugui.',
  pugues: 'Pugues, del verb poder: forma valenciana correcta, igual que puguis.',
  vinga: 'Vinga, del verb vindre: forma valenciana correcta, igual que vingui.',
  tinga: 'Tinga, del verb tindre: forma valenciana correcta, igual que tingui.',
  parle: 'Jo parle: forma valenciana correcta, igual que parlo.',
  cante: 'Jo cante: forma valenciana correcta, igual que canto.',
  menge: 'Jo menge: forma valenciana correcta, igual que menjo.',
  jugue: 'Jo jugue: forma valenciana correcta, igual que jugo.',
  estudie: 'Jo estudie: forma valenciana correcta, igual que estudio.',
  esmorze: 'Jo esmorze: forma valenciana correcta, igual que esmorzo.',
  anara: 'Anara: forma valenciana correcta, igual que anés.',
  fera: 'Fera: forma valenciana correcta, igual que fes.',
  poguera: 'Poguera: forma valenciana correcta, igual que pogués.',
  conéixer: 'Conéixer: accent valencià correcte, igual que conèixer.',
  anglés: 'Anglés: accent valencià correcte, igual que anglès.',
  francés: 'Francés: accent valencià correcte, igual que francès.',
  café: 'Café: accent valencià correcte, igual que cafè.',
  vosté: 'Vosté: accent valencià correcte, igual que vostè.',
  interés: 'Interés: accent valencià correcte, igual que interès.',
  cinqué: 'Cinqué: accent valencià correcte, igual que cinquè.',
  vos: 'Vos: pronom correcte en valencià, igual que us.',
  ca: 'Ca: paraula correcta, igual que gos.',
  iaia: 'Iaia: paraula correcta, igual que àvia.',
  iaio: 'Iaio: paraula correcta, igual que avi.',
  espill: 'Espill: paraula correcta, igual que mirall.',
  bresquilla: 'Bresquilla: paraula valenciana correcta, igual que préssec.',
  dacsa: 'Dacsa: paraula valenciana correcta, igual que blat de moro.',
  bajoca: 'Bajoca: paraula valenciana correcta.',
  bajoques: 'Bajoques: paraula valenciana correcta.',
  roig: 'Roig: paraula correcta, igual que vermell.',
  roja: 'Roja: paraula correcta, igual que vermella.',
  esplai: 'Esplai: paraula correcta per a l’estona de descans.',
  aleshores: 'Aleshores: paraula correcta, igual que llavors.',
  'he de': 'He de: forma correcta, igual que haig de.',
  "he d'": "He d': forma correcta, igual que haig d'.",
  'haig de': 'Haig de: forma correcta, igual que he de.',
  agraïsc: 'Jo agraïsc: forma valenciana correcta, igual que agraeixo.',
  pareix: 'Pareix: forma valenciana correcta, igual que sembla.',
  aprés: 'Aprés: participi valencià correcte, igual que après.',
  'un corrent': 'Corrent és masculí: un corrent d’aire.',
  'la vall': 'Vall és femení en valencià: la vall.',
  'la icona': 'Icona és femení: la icona, sense apòstrof (i àtona).',
  vulguen: 'Vulguen: subjuntiu valencià correcte, igual que vulguin.',
  pregue: 'Jo pregue: forma valenciana correcta, igual que prego.',
  "haig d'": "Haig d': forma correcta, igual que he d'.",
  isquen: 'Isquen, del verb eixir: forma correcta, igual que surtin.',
  tinguera: 'Tinguera: subjuntiu valencià correcte, igual que tingués.',
  vinguera: 'Vinguera: subjuntiu valencià correcte, igual que vingués.',
  arribe: 'Arribe: subjuntiu valencià correcte, igual que arribi.',
  revise: 'Revise: subjuntiu valencià correcte, igual que revisi.',
  conteste: 'Conteste: subjuntiu valencià correcte, igual que contesti.',
};

/** La línea «Valencià genuí» de un trozo, o `null`. */
export function liniaGenuina(tros: string): string | null {
  const t = normalitza(tros).replace(/[.,;:!?]+$/g, '');
  if (GENUINES[t]) return GENUINES[t];
  for (const p of t.split(' ')) if (GENUINES[p]) return GENUINES[p];
  // Un nombre con otro artículo («un pastís», «els bolets»): la línea de la entrada con ese nombre
  const nom = t.split(' ').pop()!;
  const k = Object.keys(GENUINES).find(x => x.includes(' ') && x.split(' ').pop() === nom);
  return k ? GENUINES[k] : null;
}
