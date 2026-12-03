/**
 * Los tipos del banco de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4). Cada palabra o
 * sintagma lleva sus rasgos escritos a mano (categoría, género, número, persona, tiempo; en ESO, la función que puede
 * hacer y lo que admite cada verbo) y la comprobación del puente (`lib/juegos/tren.ts`) solo mira esos rasgos. Nada de
 * nombres de personas: «mi abuela», «la directora», «los alumnos».
 */
import type { Tramo } from '../../tramos';
import type { Tiempo } from '../../conjugar';

export type Genero = 'm' | 'f';
export type Numero = 's' | 'p';

/** Lo que un verbo admite como complemento directo (y lo que un nombre puede ser como tal). */
export type UsoCD = 'comida' | 'cocina' | 'bebida' | 'lectura' | 'escritura' | 'dibujo' | 'cosa' | 'lanzar' | 'construir' | 'visita' | 'exploracion';

/** La animación de la escena de la estación (una por verbo, en CSS). */
export type AnimVerbo =
  | 'saltar' | 'correr' | 'volar' | 'nadar' | 'dormir' | 'comer' | 'bailar' | 'cantar' | 'leer' | 'pintar' | 'reir' | 'caminar' | 'buscar';

/** Un nombre: un ser (puede ser sujeto) o una cosa (puede ser complemento directo). */
export interface NombreTren {
  id: string;
  sg: string;
  pl: string;
  g: Genero;
  /** Un ser animado: hace de sujeto. */
  ser: boolean;
  /** Una persona (con ella no salen los adjetivos de color). */
  persona?: boolean;
  /** Lo que puede ser como complemento directo (las cosas). */
  usos: readonly UsoCD[];
  /** Nombre de masa: va sin determinante en singular («come pan», «beben agua»). */
  masa?: boolean;
  /** Se cuenta pero puede ir sin determinante en plural en el banco de 1.º y 2.º («comen manzanas»). */
  dibujo?: string;
  /** Los adjetivos que encajan con él (ids `adj-…`); sin la lista, todos los de su clase («el helado frío», no «caliente»). */
  adjs?: readonly string[];
  tramos: readonly Tramo[];
}

export type TipoDet = 'art' | 'ind' | 'dem' | 'pos';

export interface DeterminanteTren {
  texto: string;
  tipo: TipoDet;
  /** Sin género (los posesivos «mi», «tu», «su»). */
  g: Genero | null;
  n: Numero;
  tramos: readonly Tramo[];
}

/** Un adjetivo con sus cuatro formas: masculino y femenino, singular y plural (las invariables repiten). */
export interface AdjetivoTren {
  id: string;
  ms: string; fs: string; mp: string; fp: string;
  /** A qué acompaña en el banco: seres, cosas, comida o bebida. */
  para: readonly ('ser' | 'cosa' | 'comida' | 'bebida')[];
  tramos: readonly Tramo[];
}

export interface VerboTren {
  lema: string;
  anim: AnimVerbo;
  /** Lo que admite como complemento directo; sin él, no lleva. */
  cd: UsoCD | null;
  /** El complemento directo es obligatorio («buscar», «construir»): sin él la frase está incompleta. */
  cdOblig?: boolean;
  /** Los tiempos en que sale (presente en todos; pasado y futuro desde 3.º). */
  tramos: readonly Tramo[];
}

/** Un sintagma con preposición de un solo vagón («en la playa», «con la clase», «a tu abuelo»). */
export type FuncionSP = 'lugar' | 'compania' | 'tiempo' | 'direccion' | 'destinatario' | 'modo' | 'finalidad';

export interface SintagmaPrep {
  texto: string;
  funcion: FuncionSP;
  /** El dibujo del lugar, para la escena. */
  dibujo?: string;
  /** El fondo de la escena (agua, cielo, nieve) cuando no hay dibujo. */
  fondo?: 'mar' | 'cielo' | 'nieve' | 'agua';
  /** Solo con estos verbos («en el coro»: cantar). */
  solo?: readonly string[];
  tramos: readonly Tramo[];
}

export interface AdverbioTren {
  texto: string;
  /** Modo, cantidad (solo sin complemento directo), tiempo o lugar. */
  clase: 'modo' | 'cantidad' | 'tiempo' | 'lugar' | 'otro';
  /** Admite «muy» delante («muy bien», no «muy siempre»). */
  gradable: boolean;
  tramos: readonly Tramo[];
  /** Los verbos con los que va, si no van todos («duermen tranquilamente», no «duermen deprisa»). */
  con?: readonly string[];
}

export interface PronombreTren {
  texto: string;
  pers: 1 | 2 | 3;
  n: Numero;
  g: Genero | null;
}

/* ── ESO (1.º y 2.º): la oración simple en sintagmas ── */

/** Lo que admite un verbo de ESO. */
export interface ValenciaE12 {
  lema: string;
  /** Complemento directo: de cosa, de persona (con «a»), de los dos o ninguno. */
  cd: 'cosa' | 'persona' | 'ambos' | null;
  /** Lleva complemento indirecto («regalar algo a alguien»). */
  ci?: boolean;
  /** Copulativo: pide atributo. */
  cop?: boolean;
  /** Sin complemento directo de ninguna clase (estrictamente intransitivo). */
  intransitivo?: boolean;
  /** El complemento directo es obligatorio. */
  cdOblig?: boolean;
}

/** Un sintagma de ESO escrito a mano: «Mi hermana», «un libro», «a su amiga», «en la biblioteca», «delicioso». */
export type SintagmaE12 =
  | { cat: 'sn'; texto: string; g: Genero; n: Numero; ser: boolean; pers?: 1 | 2 | 3 }
  | { cat: 'a'; texto: string; g: Genero; n: Numero }
  | { cat: 'cc'; texto: string; funcion: 'lugar' | 'tiempo' | 'compania' | 'modo' | 'instrumento' | 'causa' | 'finalidad' }
  | { cat: 'atr'; adj: string; g: Genero; n: Numero }
  | { cat: 'ver'; lema: string; tiempo: Tiempo; pers: 1 | 2 | 3; n: Numero };

export type ConsignaE12 = 'ci' | 'cdPersona' | 'atributo' | 'predicativo' | 'cclugar';

export interface OracionE12 {
  id: string;
  /** La consigna a la que sirve. */
  consigna: ConsignaE12;
  sintagmas: readonly SintagmaE12[];
  /** Un complemento más que encaja (sitio para la creatividad). */
  extra?: readonly SintagmaE12[];
  /** El vagón dorado (índice de `sintagmas`): el verbo irregular o el atributo difícil. */
  dorado?: number;
}

/* ── ESO (3.º y 4.º): la oración compuesta ── */

export type ModoProp = 'ind' | 'subj' | 'fut' | 'cond';

/** Una proposición con sus formas (la buena y las de otro modo, que son las trampas). */
export interface FormasProp { [modo: string]: string }

export type Relacion = 'condicional' | 'final' | 'concesiva' | 'causal' | 'consecutiva' | 'temporal' | 'adversativa' | 'copulativa' | 'disyuntiva';

/** Una relación válida entre las dos proposiciones: el nexo, a cuál introduce y con qué forma. */
export interface UnionE34 { nexo: string; introduce: 'x' | 'y'; forma: string }

export interface ParE34 {
  id: string;
  relacion: Relacion;
  /** Las dos proposiciones: cada una con sus formas (`ind`, `subj`, `fut`...). La primera forma es la de partida. */
  x: FormasProp;
  y: FormasProp;
  /** Las uniones que son correctas (la de la consigna, la primera). */
  uniones: readonly UnionE34[];
  /** Pregunta (lleva «¿» y «?»). */
  pregunta?: boolean;
}
