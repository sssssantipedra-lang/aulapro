/**
 * Las reglas de la GNV que juega «Encaixa!» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6): el artículo determinado
 * valenciano (el, la, l', els, les), cuándo se apostrofa, las contracciones con a, de y per, y los dígrafos de 1.º y
 * 2.º (ll, ny, ix, tx). El banco (`bancos/valenciano/`) solo dice de cada nombre su género, su número y lo que no se
 * puede deducir de la letra (si la i o la u inicial es tónica, si suena como consonante, si es el nombre de una
 * letra o «la una»); **la forma buena y la explicación las calcula este código**, y las pruebas lo comprueban contra
 * los ejemplos de la Gramàtica normativa valenciana de la AVL.
 *
 * Lo que dice la GNV (apostrofación del artículo):
 * - **el** se apostrofa delante de vocal o de h y vocal: l'arbre, l'home, l'ull, l'iglú, l'univers.
 * - **la** se apostrofa igual, salvo delante de i o u **átonas** (con h o sin ella): la història, la universitat,
 *   la humitat; delante de i o u tónicas, sí: l'illa, l'ungla, l'hora.
 * - Ninguno se apostrofa delante de i o u que suenan como consonante (el iogurt, la iaia, la hiena), delante del
 *   nombre de una letra (la a, la ela, la essa, la i, la u), delante de «una» cuando es la hora (la una) ni delante
 *   de una h aspirada (de palabras extranjeras; aquí solo en las pruebas).
 * - **els** y **les** no se apostrofan nunca.
 * - **Contracciones**: a, de y per + el o els se juntan (al, del, pel, als, dels, pels); con l', la y les, nunca
 *   (a l'escola, de la casa, per les places).
 *
 * Las explicaciones van en valenciano (es lo que se enseña), de 15 palabras como mucho y sin rayas largas.
 */

export type Article = 'el' | 'la' | "l'" | 'els' | 'les';
export type Prep = 'a' | 'de' | 'per';
export type Genere = 'm' | 'f';

export const ARTICLES: readonly Article[] = ['el', 'la', "l'", 'els', 'les'];
export const PREPS: readonly Prep[] = ['a', 'de', 'per'];

/** Un nombre del banco, con lo que la letra sola no dice. */
export interface Nom {
  id: string;
  /** En minúsculas, como se escribe. */
  nom: string;
  g: Genere;
  pl?: boolean;
  /** Femenino o masculino que empieza por i o u (con h o sin ella) que no suena como consonante: si es tónica. */
  iu?: 'atona' | 'tonica';
  /** La i o la u inicial suena como consonante: la iaia, el iogurt, la hiena. */
  semi?: boolean;
  /** El nombre de una letra: la a, la ela, la essa. */
  lletra?: boolean;
  /** «una», la hora: la una. */
  una?: boolean;
  /** Una hora en plural («les dues», «les tres»). */
  hora?: boolean;
  /** Empieza por h aspirada (palabras extranjeras): no se apostrofa. */
  hAspirada?: boolean;
  /** El dibujo del catálogo (`public/ilustraciones/<id>.webp`). */
  dibuix?: string;
  /** Lo que se escribe detrás en «Articles» («de dinar»: «___ hora de dinar»). */
  context?: string;
  /** Solo en frases (las horas «dues», «tres»): no sale sola en «Articles». */
  nomesFrases?: boolean;
  /** Sin revisar: no sale. */
  dubtosa?: boolean;
}

const VOCAL = 'aeiouàèéíòóúïü';
const esVocal = (c: string | undefined): boolean => !!c && VOCAL.includes(c.toLowerCase());

export type Inici = 'consonant' | 'vocal' | 'h';

/** Cómo empieza una palabra: por consonante, por vocal o por h y vocal. */
export function iniciDe(paraula: string): Inici {
  const p = paraula.toLowerCase();
  if (p[0] === 'h' && esVocal(p[1])) return 'h';
  return esVocal(p[0]) ? 'vocal' : 'consonant';
}

/** Si empieza por i o u (con h o sin ella): la letra, sin tilde. */
export function iuInicial(paraula: string): 'i' | 'u' | null {
  const p = paraula.toLowerCase().replace(/^h/, '');
  if (/^[iíï]/.test(p)) return 'i';
  if (/^[uúü]/.test(p)) return 'u';
  return null;
}

/** Si la i o la u inicial va delante de otra vocal (y por eso suena como consonante: iaia, iogurt, hiena). */
export const iuDavantDeVocal = (paraula: string): boolean => /^h?[iu][aeiouàèéíòóú]/i.test(paraula);

/**
 * Si la primera vocal de una palabra es la tónica, por las reglas de acentuación: la que lleva tilde o, sin tilde, la
 * penúltima si acaba en vocal, en vocal y s, en -en o en -in, y la última si no. Sirve para comprobar el banco (la i
 * de «illa» es tónica; la de «història», no); el banco la escribe a mano y la prueba compara las dos.
 */
export function primeraVocalTonica(paraula: string): boolean {
  const p = paraula.toLowerCase().replace(/^h/, '').replace(/·/g, '');
  // Los núcleos: dos vocales seguidas van juntas (diptongo) solo si una es una i o una u sin tilde; dos vocales
  // fuertes (i-de-a) y las vocales con diéresis o tilde empiezan núcleo propio
  const nucleos: { desde: number; fins: number; accent: boolean }[] = [];
  const debil = (c: string) => c === 'i' || c === 'u';
  let i = 0;
  while (i < p.length) {
    if (!esVocal(p[i])) { i++; continue; }
    let j = i + 1;
    while (j < p.length && esVocal(p[j]) && !/[ïüàèéíòóú]/.test(p[j]) && (debil(p[j]) || debil(p[j - 1]))) j++;
    const tros = p.slice(i, j);
    nucleos.push({ desde: i, fins: j, accent: /[àèéíòóú]/.test(tros) });
    i = j;
  }
  if (nucleos.length === 0) return false;
  const amb = nucleos.findIndex(n => n.accent);
  let tonica: number;
  if (amb >= 0) tonica = amb;
  else if (nucleos.length === 1) tonica = 0;
  else tonica = /([aeiou]|[aeiou]s|en|in)$/.test(p) ? nucleos.length - 2 : nucleos.length - 1;
  return tonica === 0;
}

/** Por qué un nombre lleva el artículo que lleva: decide la explicación. */
export type MotiuArticle =
  | 'plural' | 'lletra' | 'una' | 'semi' | 'hAspirada' | 'consonant'
  | 'masc-vocal' | 'fem-vocal' | 'fem-iu-atona' | 'fem-iu-tonica';

export function motiuArticle(n: Nom): MotiuArticle {
  if (n.pl) return 'plural';
  if (n.lletra) return 'lletra';
  if (n.una) return 'una';
  if (n.semi) return 'semi';
  if (n.hAspirada) return 'hAspirada';
  if (iniciDe(n.nom) === 'consonant') return 'consonant';
  if (n.g === 'm') return 'masc-vocal';
  if (iuInicial(n.nom)) return n.iu === 'tonica' ? 'fem-iu-tonica' : 'fem-iu-atona';
  return 'fem-vocal';
}

/** El artículo determinado de un nombre, por la GNV. */
export function articleDe(n: Nom): Article {
  if (n.pl) return n.g === 'm' ? 'els' : 'les';
  const m = motiuArticle(n);
  if (m === 'masc-vocal' || m === 'fem-vocal' || m === 'fem-iu-tonica') return "l'";
  return n.g === 'm' ? 'el' : 'la';
}

/** El artículo y el nombre: «l'illa», «la història», «els ulls». */
export const ambArticle = (art: string, nom: string): string => (art.endsWith("'") ? `${art}${nom}` : `${art} ${nom}`);

/** La preposición y el artículo como se escriben: a + el = al; de + l' = de l'; per + les = per les. */
export function contraccio(prep: Prep, art: Article): string {
  if (art === 'el') return prep === 'a' ? 'al' : prep === 'de' ? 'del' : 'pel';
  if (art === 'els') return prep === 'a' ? 'als' : prep === 'de' ? 'dels' : 'pels';
  return `${prep} ${art}`;
}

/** Las formas de preposición y artículo que se juntan mal (a el, de els): nunca son buenas. */
export const SENSE_AJUNTAR: readonly string[] = PREPS.flatMap(p => [`${p} el`, `${p} els`]);

/** Lo que es una pieza de preposición y artículo: la preposición, el artículo y si va junta. */
export interface PecaPrep { prep: Prep; art: Article; junta: boolean }

/** Lee una pieza («al», «de l'», «a el»); `null` si no es de preposición y artículo. */
export function llegirPecaPrep(forma: string): PecaPrep | null {
  for (const prep of PREPS) for (const art of ARTICLES) {
    const bona = contraccio(prep, art);
    if (forma === bona) return { prep, art, junta: bona.indexOf(' ') < 0 };
    if (forma === `${prep} ${art}` && (art === 'el' || art === 'els')) return { prep, art, junta: false };
  }
  return null;
}

const esArticle = (f: string): f is Article => (ARTICLES as readonly string[]).includes(f);
const Maj = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const genereText = (g: Genere): string => (g === 'm' ? 'masculí' : 'femení');

/* ── Las reglas de una línea (repaso y aciertos trampa) ── */

export const REGLA_ARTICLE: Record<MotiuArticle, string> = {
  plural: 'En plural, els o les: no s\'apostrofen mai.',
  lletra: 'Els noms de les lletres són femenins: davant d\'ells no s\'apostrofa.',
  una: 'La una, l\'hora, no s\'apostrofa.',
  semi: 'Davant de i o u que sonen com a consonant, no s\'apostrofa.',
  hAspirada: 'Davant de h aspirada no s\'apostrofa.',
  consonant: 'Davant de consonant: el o la.',
  'masc-vocal': 'Masculí davant de vocal o de h: l\'.',
  'fem-vocal': 'Femení davant de vocal o de h: l\'.',
  'fem-iu-atona': 'Femení amb i o u àtona: la, sense apòstrof.',
  'fem-iu-tonica': 'Femení amb i o u tònica: s\'apostrofa, l\'.',
};

/** La regla de una línea del artículo de un nombre: con su género donde lo decide el género. */
export function reglaArticle(n: Nom): string {
  const m = motiuArticle(n);
  if (m === 'consonant') return n.g === 'm' ? 'Masculí davant de consonant: el.' : 'Femení davant de consonant: la.';
  if (m === 'plural') return n.hora ? 'Les hores porten l\'article les: les dues.' : n.g === 'm' ? 'Masculí plural: els, sense apòstrof.' : 'Femení plural: les, sense apòstrof.';
  return REGLA_ARTICLE[m];
}

/** La regla de una línea de una preposición con su artículo. */
export function reglaPrep(prep: Prep, art: Article, motiu: MotiuArticle): string {
  if (art === 'el' || art === 'els') return `${Maj(prep)} i ${art} s'ajunten: ${contraccio(prep, art)}.`;
  if (art === "l'") return motiu === 'fem-iu-tonica'
    ? `I o u tònica: s'apostrofa i no s'ajunta, ${prep} l'.`
    : `Davant de vocal: ${prep} l', sense ajuntar.`;
  if (motiu === 'fem-iu-atona') return `I o u àtona: ${prep} la, sense apòstrof ni contracció.`;
  return `${Maj(prep)} i ${art} no s'ajunten mai: ${prep} ${art}.`;
}

/* ── Las explicaciones de un fallo: por qué esa pieza no encaja ── */

/**
 * Por qué un artículo no va con ese nombre (`posat`, lo que se ha puesto; `frase`, cómo va bien escrito, con su
 * preposición si la lleva). En valenciano, de 15 palabras como mucho.
 */
export function explicaArticle(n: Nom, posat: Article, frase: string): string {
  const bo = articleDe(n);
  const Nom = Maj(n.nom);
  const plPosat = posat === 'els' || posat === 'les';
  if (n.pl) {
    if (posat === "l'") return `En plural no s'apostrofa mai: ${frase}.`;
    if (n.hora) return `Les hores porten l'article les: ${frase}.`;
    if (!plPosat) return `${Nom} és plural: ${frase}.`;
    return `${Nom} és ${genereText(n.g)} plural: ${frase}.`;
  }
  if (plPosat) return `${Nom} és singular: ${frase}.`;
  const m = motiuArticle(n);
  const lletra = iuInicial(n.nom) ?? 'i';
  if (m === 'lletra') return posat === "l'" ? `Davant del nom d'una lletra no s'apostrofa: ${frase}.` : `Les lletres són femenines: ${frase}.`;
  if (m === 'una') return posat === "l'" ? `La una, l'hora, no s'apostrofa: ${frase}.` : `Una és femení: ${frase}.`;
  if (m === 'semi') return posat === "l'" ? `La ${lletra} sona com a consonant: no s'apostrofa, ${frase}.` : `${Nom} és ${genereText(n.g)}: ${frase}.`;
  if (m === 'hAspirada') return posat === "l'" ? `La h sona: no s'apostrofa, ${frase}.` : `${Nom} és ${genereText(n.g)}: ${frase}.`;
  if (bo === "l'") {
    if (m === 'fem-iu-tonica') return `La ${lletra} és tònica: s'apostrofa, ${frase}.`;
    return iniciDe(n.nom) === 'h' ? `Comença per h i vocal: s'apostrofa, ${frase}.` : `Comença per vocal: s'apostrofa, ${frase}.`;
  }
  if (posat === "l'") {
    if (m === 'fem-iu-atona') return `La ${lletra} és àtona: no s'apostrofa, ${frase}.`;
    return `Comença per consonant: no s'apostrofa, ${frase}.`;
  }
  return `${Nom} és ${genereText(n.g)}: ${frase}.`;
}

/** Por qué una pieza de preposición y artículo (o un artículo solo) no va en ese hueco. */
export function explicaPrep(prep: Prep, n: Nom, posat: string): string {
  const art = articleDe(n);
  const frase = ambArticle(contraccio(prep, art), n.nom);
  if (esArticle(posat)) return `Falta la preposició ${prep}: ${frase}.`;
  const p = llegirPecaPrep(posat);
  if (!p) return `Ací va ${contraccio(prep, art)}: ${frase}.`;
  if (p.prep !== prep) return `Ací va la preposició ${prep}: ${frase}.`;
  if (p.art === art && !p.junta) return `${Maj(prep)} i ${art} s'ajunten sempre: ${frase}.`;
  // Ha juntado delante de vocal (del arbre): se apostrofa y no se junta
  if (art === "l'" && p.junta && (p.art === 'el') && !n.pl) return `Davant de vocal s'apostrofa i no s'ajunta: ${frase}.`;
  return explicaArticle(n, p.art, frase);
}

/** Las piezas de una contracción que suelen confundirse con la buena: para la cinta. */
export function trampesPrep(prep: Prep, n: Nom): string[] {
  const art = articleDe(n);
  const t = new Set<string>();
  if (art === 'el') { t.add(`${prep} el`); t.add(contraccio(prep, "l'")); }
  if (art === 'els') { t.add(`${prep} els`); t.add(contraccio(prep, 'el')); }
  if (art === "l'") { t.add(contraccio(prep, n.g === 'm' ? 'el' : 'la')); if (n.g === 'm') t.add(`${prep} el`); }
  if (art === 'la') { t.add(contraccio(prep, motiuArticle(n) === 'consonant' ? 'el' : "l'")); }
  if (art === 'les') { t.add(contraccio(prep, 'els')); t.add(contraccio(prep, 'la')); }
  t.delete(contraccio(prep, art));
  return [...t];
}

/** Las piezas de un artículo que suelen confundirse con la buena: para la cinta. */
export function trampesArticle(n: Nom): Article[] {
  const art = articleDe(n);
  const m = motiuArticle(n);
  if (art === "l'") return [n.g === 'm' ? 'el' : 'la'];
  if (art === 'els') return ['les', "l'"];
  if (art === 'les') return ['els', 'la'];
  if (m === 'fem-iu-atona' || m === 'lletra' || m === 'una' || m === 'semi') return ["l'"];
  return [art === 'el' ? 'la' : 'el'];
}

/* ── Los dígrafos de 1.º y 2.º ── */

export type Digraf = 'll' | 'ny' | 'ix' | 'tx';
export const DIGRAFS: readonly Digraf[] = ['ll', 'ny', 'ix', 'tx'];

/** Las piezas trampa de los dígrafos: la letra sola o la del castellano (no existen en valenciano). */
export const TRAMPES_DIGRAF: Record<Digraf, readonly string[]> = {
  ll: ['l'],
  ny: ['n', 'ñ'],
  ix: ['x'],
  tx: ['ch', 'x'],
};

export const REGLA_DIGRAF: Record<Digraf, string> = {
  ll: 'LL: dues eles juntes fan un sol so.',
  ny: 'NY: la N i la Y juntes fan un sol so.',
  ix: 'IX: després de vocal, com en CAIXA.',
  tx: 'TX: la T i la X juntes fan un sol so.',
};

/** Por qué una pieza no va en el hueco de un dígrafo. `paraula`, la palabra entera. */
export function explicaDigraf(paraula: string, bo: Digraf, posat: string): string {
  const P = paraula.toUpperCase();
  const B = bo.toUpperCase();
  if (posat === 'ch') return `En valencià no hi ha CH: s'escriu ${B}, ${P}.`;
  if (posat === 'ñ') return `En valencià no hi ha Ñ: s'escriu ${B}, ${P}.`;
  if (posat === 'l' && bo === 'll') return `Ací van dues eles, LL: ${P}.`;
  if (posat === 'x' && bo === 'ix') return `Després de vocal, IX: ${P}.`;
  return `${P} s'escriu amb ${B}.`;
}
