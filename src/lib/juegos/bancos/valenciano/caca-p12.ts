/**
 * «Caça l'error», 1.º y 2.º de Primaria (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5, «Contenido por tramo»): un
 * dibujo del catálogo y una palabra en mayúsculas debajo. ¿Se dice así en valencià? Casi todo sale del diccionario
 * de dibujos (`dibujos.ts`, nombre valenciano de la AVL): cada dibujo de esta lista da un lote bueno (su nombre) y
 * los lotes malos escritos aquí a mano: el castellano («PERRO») o una falta de dígrafo, de b y v, de ss o de tg
 * («CABALL»). Además, lotes buenos con las formas que la AVL también acepta (PATATA, TOMÀQUET, ESCOMBRA,
 * PASTANAGA, CA, CARGOL) y con palabras que se dicen igual que en castellano (SOL, TREN): las dos son trampas para
 * quien corrige de más.
 *
 * Fuera, a propósito: las palabras `dubtosa` o `ambigua` de `dibujos.ts`; los castellanos que en valenciano son otra
 * palabra (CAMA, que es la pierna; MESA; VELA; SETA; BACA de VACA); FARO y OSO; y FRESA, que no sale ni de buena ni
 * de mala hasta que la revise un docente de valenciano (`formesAcceptades.ts` la sigue protegiendo de salir como error).
 */
import { DIBUJOS } from '../../dibujos';
import type { CategoriaCaca, LotCaca } from './caca';
import { altresFormes } from './formesAcceptades';

/** El porqué de una falta de letras: qué lleva la palabra buena. */
export type MotiuLletra = 'll' | 'l' | 'ny' | 'v' | 'b' | 'ss' | 'tx' | 'x' | 'tg' | 'tj' | 'j' | 'rr' | 'mp' | 'u' | 'ü';

const LLETRA: Record<MotiuLletra, string> = {
  ll: 'LL', l: 'una sola L', ny: 'NY', v: 'V', b: 'B', ss: 'SS', tx: 'TX', x: 'X', tg: 'TG', tj: 'TJ', j: 'J', rr: 'RR', mp: 'M davant de P', u: 'U', 'ü': 'dièresi (Ü)',
};

/** Los castellanos (el dibujo y la palabra mala). */
const CASTELLANS: readonly (readonly [string, string])[] = [
  ['ani-perro', 'PERRO'], ['ani-gato', 'GATO'], ['ani-cerdo', 'CERDO'], ['ani-conejo', 'CONEJO'], ['ani-caballo', 'CABALLO'],
  ['ani-oveja', 'OVEJA'], ['ani-abeja', 'ABEJA'], ['ani-pato', 'PATO'], ['ani-pajaro', 'PÁJARO'], ['ani-mariposa', 'MARIPOSA'],
  ['ani-hormiga', 'HORMIGA'], ['ani-zorro', 'ZORRO'], ['ani-leon', 'LEÓN'], ['cue-lobo', 'LOBO'], ['ani-serpiente', 'SERPIENTE'],
  ['ani-tiburon', 'TIBURÓN'], ['ani-pulpo', 'PULPO'], ['ani-ardilla', 'ARDILLA'], ['ani-elefante', 'ELEFANTE'], ['ani-jirafa', 'JIRAFA'],
  ['ani-caracol', 'CARACOL'], ['ani-cocodrilo', 'COCODRILO'], ['ani-ballena', 'BALLENA'], ['ani-delfin', 'DELFÍN'], ['ani-cebra', 'CEBRA'],
  ['ani-pez', 'PEZ'], ['his-dinosaurio', 'DINOSAURIO'], ['com-manzana', 'MANZANA'], ['com-naranja', 'NARANJA'], ['com-queso', 'QUESO'],
  ['com-huevo', 'HUEVO'], ['com-helado', 'HELADO'], ['com-zanahoria', 'ZANAHORIA'], ['com-tomate', 'TOMATE'], ['com-sandia', 'SANDÍA'],
  ['com-uvas', 'UVAS'], ['com-platano', 'PLÁTANO'], ['fes-calabaza', 'CALABAZA'], ['cue-ojo', 'OJO'],
  ['cue-nariz', 'NARIZ'], ['cue-corazon', 'CORAZÓN'], ['cue-bruja', 'BRUJA'], ['cue-hada', 'HADA'],
  ['cue-dragon', 'DRAGÓN'], ['cue-unicornio', 'UNICORNIO'], ['cue-mago', 'MAGO'], ['cue-rey', 'REY'],
  ['his-castillo', 'CASTILLO'], ['esc-libro', 'LIBRO'], ['esc-tijeras', 'TIJERAS'], ['esc-cuaderno', 'CUADERNO'], ['esc-estuche', 'ESTUCHE'],
  ['esc-pizarra', 'PIZARRA'], ['mat-reloj', 'RELOJ'], ['obj-linterna', 'LINTERNA'],
  ['hog-jabon', 'JABÓN'], ['hog-lampara', 'LÁMPARA'], ['tec-raton', 'RATÓN'],
  ['tra-coche', 'COCHE'], ['tra-camion', 'CAMIÓN'], ['tra-submarino', 'SUBMARINO'], ['tra-patinete', 'PATINETE'], ['esp-cohete', 'COHETE'],
  ['nat-arbol', 'ÁRBOL'], ['nat-montana', 'MONTAÑA'], ['nat-rio', 'RÍO'], ['nat-isla', 'ISLA'], ['nat-lluvia', 'LLUVIA'],
  ['nat-cueva', 'CUEVA'], ['nat-volcan', 'VOLCÁN'], ['tie-gafas', 'GAFAS'], ['tie-paraguas', 'PARAGUAS'], ['rop-zapatos', 'ZAPATOS'],
  ['rop-vestido', 'VESTIDO'], ['rop-calcetines', 'CALCETINES'], ['jue-pelota', 'PELOTA'], ['jue-columpio', 'COLUMPIO'],
  ['jue-peonza', 'PEONZA'], ['lug-playa', 'PLAYA'], ['lug-puente', 'PUENTE'], ['lug-parque', 'PARQUE'],
  ['pro-bombero', 'BOMBERO'], ['pro-medico', 'MÉDICO'], ['pro-cocinero', 'COCINERO'], ['pro-panadero', 'PANADERO'],
];

/** Las faltas de letras (2.º): el dibujo, la palabra mala y lo que lleva la buena. */
const LLETRES: readonly (readonly [string, string, MotiuLletra])[] = [
  ['ani-caballo', 'CABALL', 'v'], ['ani-gallina', 'GALINA', 'll'], ['ani-oveja', 'OBELLA', 'v'], ['ani-abeja', 'ABELA', 'll'],
  ['ani-mariposa', 'PAPALONA', 'll'], ['ani-conejo', 'CONIL', 'll'], ['cue-oreja', 'ORELA', 'll'], ['his-castillo', 'CASTEL', 'll'],
  ['esc-medalla', 'MEDALA', 'll'], ['esp-luna', 'LUNA', 'll'], ['cue-cerebro', 'CERVEL', 'll'],
  ['nat-montana', 'MUNTAÑA', 'ny'], ['fes-castanas', 'CASTAÑES', 'ny'], ['esc-pizarra', 'PISARRA', 'ss'], ['fes-calabaza', 'CARABASA', 'ss'],
  ['esc-mochila', 'MOCHILLA', 'tx'], ['tra-coche', 'COTCHE', 'tx'], ['jue-columpio', 'GRONCHADOR', 'x'], ['obj-campana', 'CANPANA', 'mp'],
  ['mus-violin', 'BIOLÍ', 'v'], ['cue-varita', 'BARETA', 'v'], ['tra-avion', 'ABIÓ', 'v'], ['rop-vestido', 'BESTIT', 'v'],
  ['mat-reloj', 'RELLOGE', 'tg'], ['lug-playa', 'PLAJA', 'tj'], ['lug-granja', 'GRANGA', 'j'],
  ['com-naranja', 'TARONGA', 'j'], ['com-queso', 'FORMAJE', 'tg'], ['ani-pinguino', 'PINGUÍ', 'ü'],
];

/**
 * Más lotes buenos: palabras que se dicen igual que en castellano (trampa para quien corrige de más) y dibujos sin
 * lote malo (su castellano es también una palabra valenciana, como «mano» o «llave», y no sale).
 */
const IGUALS: readonly string[] = [
  'tra-tren', 'nat-sol', 'nat-flor', 'mus-piano', 'cie-robot', 'ani-vaca', 'ani-tortuga', 'com-pera', 'mus-tambor', 'lug-casa',
  'tra-moto', 'his-corona', 'cue-sirena', 'cue-princesa', 'mus-trompeta', 'mus-flauta', 'tra-bicicleta', 'esp-astronauta',
  'lug-hospital', 'mat-pizza', 'obj-campana', 'esc-medalla', 'ani-gallina', 'lug-granja', 'esp-estrella', 'mus-guitarra',
  'hog-escoba', 'com-patata', 'hog-grifo', 'obj-llave', 'cue-mano', 'rop-abrigo', 'val-regalo', 'tec-ordenador', 'cue-molino',
];

/** Formas que la AVL también acepta, como lote bueno (el dibujo y la forma). */
const ACCEPTADES: readonly (readonly [string, string])[] = [
  ['com-tomate', 'TOMÀQUET'], ['com-patata', 'PATATA'], ['hog-escoba', 'ESCOMBRA'],
  ['com-zanahoria', 'PASTANAGA'], ['ani-perro', 'CA'], ['ani-caracol', 'CARGOL'],
];

/**
 * El nombre del dibujo en este juego cuando no es el de `dibujos.ts` (3-12-2026, revisión): la zanahoria naranja es la
 * «carlota» del DNV («pastanaga» remite a ella); «safanòria» también se acepta y nunca sale como error.
 */
const NOM_PROPI: Readonly<Record<string, string>> = { 'com-zanahoria': 'CARLOTA' };
const nomDe = (id: string): string => NOM_PROPI[id] ?? MAJ(dibuix(id).va.palabra);

/** Las de una sola forma que también son trampa (valencianas que «suenan raras»). */
const GENUINES_P12: ReadonlySet<string> = new Set(['RABOSA', 'TOMACA', 'GRANERA', 'SAFANÒRIA', 'CARLOTA', 'CREÏLLA', 'TOMÀQUET', 'PATATA', 'ESCOMBRA', 'PASTANAGA', 'CA', 'CARGOL']);

const LINIA_ACCEPTADA: Readonly<Record<string, string>> = {
  TOMÀQUET: 'TOMÀQUET: paraula correcta, igual que TOMACA.',
  PATATA: 'PATATA: paraula correcta en valencià, igual que CREÏLLA.',
  ESCOMBRA: 'ESCOMBRA: paraula correcta, igual que GRANERA.',
  PASTANAGA: 'PASTANAGA: paraula correcta, igual que CARLOTA.',
  CA: 'CA: paraula correcta, igual que GOS.',
  CARGOL: 'CARGOL: paraula correcta, igual que CARAGOL.',
  RABOSA: 'RABOSA: paraula valenciana correcta.',
  TOMACA: 'TOMACA: paraula valenciana correcta.',
  GRANERA: 'GRANERA: paraula valenciana correcta.',
  SAFANÒRIA: 'SAFANÒRIA: paraula valenciana correcta.',
  CARLOTA: 'CARLOTA: paraula valenciana correcta, igual que PASTANAGA.',
  CREÏLLA: 'CREÏLLA: paraula valenciana correcta.',
};

const MAJ = (s: string) => s.toLocaleUpperCase('ca');
const dibuix = (id: string) => {
  const d = DIBUJOS.find(x => x.id === id);
  if (!d) throw new Error(`No hay dibujo ${id}`);
  return d;
};

function lot(id: string, foco: CategoriaCaca, dib: string, paraula: string, bona: string | null, regla: string, genui: boolean): LotCaca {
  return {
    id, tramos: ['p12'], tramo: 'p12', foco, firma: foco, dibuix: dib,
    trossos: [{ text: paraula, candidat: true, ...(genui ? { genui: true } : {}) }],
    error: bona ? 0 : null, ...(bona ? { bona } : {}),
    alternatives: bona ? altresFormes(bona.toLocaleLowerCase('ca')).map(MAJ) : [], regla, grup: dib,
  };
}

/** Los lotes de 1.º y 2.º. */
export function lotsP12(): LotCaca[] {
  const out: LotCaca[] = [];
  const bons = new Map<string, CategoriaCaca>();
  for (const [id, mal] of CASTELLANS) {
    const bona = nomDe(id);
    out.push(lot(`caca-p12-c-${id}`, 'lexic', id, mal, bona, `${mal} és castellà. En valencià: ${bona}.`, false));
    if (!bons.has(id)) bons.set(id, 'lexic');
  }
  for (const [id, mal, motiu] of LLETRES) {
    const bona = nomDe(id);
    out.push(lot(`caca-p12-l-${id}`, 'ortografia', id, mal, bona, `${bona} s’escriu amb ${LLETRA[motiu]}.`, false));
    bons.set(id, 'ortografia');
  }
  for (const id of IGUALS) if (!bons.has(id)) bons.set(id, 'lexic');
  for (const [id, foco] of bons) {
    const p = nomDe(id);
    const genui = GENUINES_P12.has(p);
    out.push(lot(`caca-p12-b-${id}`, foco, id, p, null, LINIA_ACCEPTADA[p] ?? `Sí: en valencià es diu ${p}.`, genui));
  }
  for (const [id, p] of ACCEPTADES) out.push(lot(`caca-p12-a-${id}`, 'lexic', id, p, null, LINIA_ACCEPTADA[p], true));
  return out;
}

/** Para las pruebas: lo escrito a mano. */
export const P12 = { CASTELLANS, LLETRES, IGUALS, ACCEPTADES } as const;
