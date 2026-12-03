/**
 * Los encargos de pronombres débiles de «Encaixa!» (2-12-2026, tanda 3, docs/JUEGOS_DISENO.md, apartado 6): 5.º y
 * 6.º de Primaria, 1.º y 2.º de ESO y 3.º y 4.º de ESO. **Escritos a mano**: cada plantilla es una frase de arriba
 * (`context`, con `{r}` donde va lo que se sustituye), la respuesta con el hueco (`resposta`) y la lista cerrada de lo
 * que se sustituye (`refs`). **La pieza buena la calcula `lib/juegos/encaixaPronoms.ts`** con las reglas de la GNV
 * (qué pronombre, con qué forma y en qué sitio), igual que las trampas, la explicación de un fallo y la regla.
 *
 * Cómo se escribe:
 * - En `resposta`, `___` es el hueco: delante del verbo conjugado, con espacios («Sí, ___ conec.»); detrás del
 *   imperativo, el infinitivo o el gerundio, pegado al verbo («Agafa___.»). Con dos huecos, una perífrasis: valen los
 *   dos sitios, cada uno con su forma («Sí, ___ he de comprar___.»: l'he de comprar o he de comprar-lo).
 * - `{a|b|c|d}`: la concordancia con lo sustituido (masculino singular, femenino singular, masculino plural, femenino
 *   plural): el participio con el, la, els, les (l'he vista, les he vistes; GNV, 23.2.2.1) o el número (dos, dues).
 * - Un ref es el texto tal como se lee en la frase de arriba. Con artículo o posesivo, su género y número salen de
 *   él; si no (o con l'), se escriben detrás: «aigua|fs», «l'estoig|ms».
 * - `pron`: lo que sustituye cada pronombre, en el orden en que se escriben. Una función (`cd`, `part`…) se aplica al
 *   ref; un objeto es un pronombre fijo de la frase (el «a mi» de «Porta'm», el «hi» de «hi ha»). `cdPart`: con
 *   artículo, el complemento directo (el, la); sin él, en.
 *
 * **Revisado a mano para que solo una pieza tenga sentido en el hueco** (las dos de una perífrasis): fuera «Saps la
 * resposta? No, no ___ sé» de la especificación (con «la resposta», mucha gente dice «No ho sé»), los verbos que
 * aceptan «ho» con un nombre (saber, también en «Saps fer…?», y dir), «anar a + infinitivo» (no es normativo) y `li` con `el` o `la` (en los
 * parlares del norte la AVL recoge también «l'hi»). En valenciano de la AVL, sin nombres de personas.
 */
import type { Tramo } from '../../tramos';
import type { Funcio, Pronom } from '../../encaixaPronoms';

export type FocoPronom = 'pronoms' | 'enhiho' | 'combinacions' | 'datiu';
export type FuncioPlantilla = Funcio | 'cdPart' | { p: Pronom; funcio: Funcio; ref: string };

export interface PlantillaPronom {
  id: string;
  tramo: Extract<Tramo, 'p56' | 'e12' | 'e34'>;
  foco: FocoPronom;
  context: string;
  resposta: string;
  pron: readonly FuncioPlantilla[];
  refs: readonly string[];
}

const A_MI = { p: 'me', funcio: 'persona', ref: 'a mi' } as const;
const A_TU = { p: 'te', funcio: 'persona', ref: 'a tu' } as const;
const A_NOS = { p: 'nos', funcio: 'persona', ref: 'a nosaltres' } as const;
const A_VOS = { p: 'vos', funcio: 'persona', ref: 'a vosaltres' } as const;
const HI_HA = { p: 'hi', funcio: 'loc', ref: 'hi ha' } as const;

const T = (tramo: PlantillaPronom['tramo'], foco: FocoPronom, id: string, context: string, resposta: string, pron: FuncioPlantilla | readonly FuncioPlantilla[], refs: string): PlantillaPronom =>
  ({ id, tramo, foco, context, resposta, pron: Array.isArray(pron) ? pron : [pron as FuncioPlantilla], refs: refs.split(';').map(x => x.trim()) });

export const PLANTILLES_PRONOMS: readonly PlantillaPronom[] = [
  /* ── 5.º y 6.º: el, la, els, les y en, con el imperativo y con el verbo conjugado ── */
  // Detrás del imperativo acabado en vocal: 'l, -la, 'ls, -les
  T('p56', 'pronoms', 'agafa', 'Agafa {r}.', 'Agafa___.', 'cd', "la pilota; el llapis; les tisores; els colors; la motxilla; el got"),
  T('p56', 'pronoms', 'compra', 'Compra {r}.', 'Compra___.', 'cd', "el pa; la llet; les pomes; els plàtans; el formatge"),
  T('p56', 'pronoms', 'mira', 'Mira {r}.', 'Mira___.', 'cd', "les flors; el cel; la lluna; els núvols; la pissarra"),
  T('p56', 'pronoms', 'porta', 'Porta {r} a classe.', 'Porta___ a classe.', 'cd', "el llibre; la llibreta; les fitxes; els deures; l'estoig|ms"),
  T('p56', 'pronoms', 'tanca', 'Tanca {r}, per favor.', 'Tanca___, per favor.', 'cd', "la porta; el llibre; les finestres; els ulls; l'armari|ms"),
  T('p56', 'pronoms', 'obri', 'Obri {r}.', 'Obri___.', 'cd', "la finestra; el llibre; les portes; els ulls"),
  // Detrás de consonante o de u: -lo, -la, -los, -les
  T('p56', 'pronoms', 'agafeu', 'Agafeu {r}.', 'Agafeu___.', 'cd', "el llapis; la regla; els llibres; les tisores"),
  T('p56', 'pronoms', 'guardeu', 'Guardeu {r} a la motxilla.', 'Guardeu___ a la motxilla.', 'cd', "l'estoig|ms; la llibreta; els colors; les fitxes"),
  T('p56', 'pronoms', 'llig', 'Llig {r} en veu alta.', 'Llig___ en veu alta.', 'cd', "el conte; la frase; els poemes; les instruccions"),
  T('p56', 'pronoms', 'escriu', 'Escriu {r} a la pissarra.', 'Escriu___ a la pissarra.', 'cd', "el nom; la data; els números; les paraules"),
  T('p56', 'pronoms', 'recull', 'Recull {r} del terra.', 'Recull___ del terra.', 'cd', "el paper; la goma; els llapis; les peces"),
  T('p56', 'pronoms', 'tallar', 'Necessite les tisores per a tallar {r}.', 'Necessite les tisores per a tallar___.', 'cd', "el paper; la cartolina; els fils; les cintes"),
  // Detrás de un infinitivo en -re, solo la y les: con el, els y en la AVL podría aceptar las dos formas (veure'l, veure-lo)
  T('p56', 'pronoms', 'veure', 'Tinc moltes ganes de veure {r}.', 'Tinc moltes ganes de veure___.', 'cd', "la pel·lícula; les fotos; la funció de teatre; les meues cosines"),
  // Delante del verbo conjugado: el, la, els, les y, delante de vocal o de h, l'
  T('p56', 'pronoms', 'conec', 'Coneixes {r}?', 'Sí, ___ conec.', 'cd', "el meu germà; la meua veïna; els meus cosins; les meues cosines; el mestre nou; la directora"),
  T('p56', 'pronoms', 'busque', 'Busques {r}?', 'Sí, ___ busque.', 'cd', "el llapis; la goma; els retoladors; les claus"),
  T('p56', 'pronoms', 'porte', 'Portes {r}?', 'Sí, ___ porte a la motxilla.', 'cd', "l'entrepà|ms; la cantimplora; les ulleres; els cromos"),
  // Sin participio en la respuesta: concordado (les he vistes) daba la pieza sin leer la frase de arriba
  T('p56', 'pronoms', 'ajude', 'Ajudes {r}?', 'Sí, ___ ajude.', 'cd', "el teu germà; la teua veïna; els teus cosins; les teues cosines"),
  T('p56', 'pronoms', 'escolte', 'Escoltes {r}?', 'Sí, ___ escolte cada dia.', 'cd', "la ràdio; el programa; les notícies; les cançons"),
  T('p56', 'pronoms', 'obrim', 'Obrim {r}?', 'Sí, ___ obrim ara.', 'cd', "la finestra; el regal; les caixes; els regals"),
  T('p56', 'pronoms', 'agafe', 'Agafes {r}?', 'Sí, ___ agafe jo.', 'cd', "el paraigua; la pilota; les claus; els guants"),
  // En: sin artículo o con un número
  T('p56', 'pronoms', 'vull', 'Vols {r}?', 'Sí, ___ vull.', 'cdPart', "pa|ms; aigua|fs; galetes|fp; sopa|fs; l'entrepà|ms; la poma"),
  T('p56', 'pronoms', 'menge', 'Menges {r}?', 'Sí, ___ menge cada dia.', 'part', "fruita|fs; verdura|fs; peix|ms; llegums|mp"),
  T('p56', 'pronoms', 'dues', 'Quantes {r} vols?', '___ vull dues.', 'quant', "pomes|fp; galetes|fp; peres|fp"),
  T('p56', 'pronoms', 'dos', 'Quants {r} vols?', '___ vull dos.', 'quant', "caramels|mp; plàtans|mp; cromos|mp"),
  T('p56', 'pronoms', 'llegit', 'Quants {r} has llegit?', '___ he llegit tres.', 'quant', "llibres|mp; contes|mp; còmics|mp"),
  T('p56', 'pronoms', 'fet', 'Quantes {r} has fet?', '___ he fet cinc.', 'quant', "fotos|fp; fitxes|fp; sumes|fp"),
  T('p56', 'pronoms', 'tinc', 'Tens {r}?', 'Sí, ___ tinc {dos|dues|dos|dues}.', 'quant', "germans|mp; germanes|fp; cosins|mp; cosines|fp"),
  T('p56', 'pronoms', 'agafan', 'Agafa {r}, si vols.', 'Agafa___, si vols.', 'part', "galetes|fp; caramels|mp; fruita|fs; raïm|ms"),
  T('p56', 'pronoms', 'compran', 'Compra {r} per a berenar.', 'Compra___ per a berenar.', 'part', "pa|ms; fruita|fs; galetes|fp; formatge|ms"),
  T('p56', 'pronoms', 'compreune', 'Compreu {r} per a la festa.', 'Compreu___ per a la festa.', 'part', "globus|mp; gots|mp; sucs|mp; galetes|fp"),

  /* ── 1.º y 2.º de ESO: «Pronoms», la forma (plena, elidida, reducida) y el sitio ── */
  // Delante de vocal, sin participio: concordado (les he comprades) daba la pieza sin leer la frase de arriba
  T('e12', 'pronoms', 'omplic', 'Omplis {r}?', 'Sí, ___ omplic ara.', 'cd', "el got; la botella; els gots; les botelles"),
  T('e12', 'pronoms', 'estime', 'Estimes {r}?', 'Sí, ___ estime molt.', 'cd', "el teu gos; la teua gata; els teus avis; les teues ties"),
  // Perífrasis: delante o detrás, los dos sitios valen
  T('e12', 'pronoms', 'de-comprar', 'Has de comprar {r}?', 'Sí, ___ he de comprar___.', 'cd', "el pa; la llet; els bitllets; les entrades"),
  T('e12', 'pronoms', 'veure', 'Vols veure {r}?', 'Sí, ___ vull veure___.', 'cd', "la pel·lícula; les fotos; la final; les carreres"),
  T('e12', 'pronoms', 'portar', 'Pots portar {r}?', 'Sí, ___ puc portar___.', 'cd', "l'ordinador|ms; la pilota; els jocs; les cadires"),
  T('e12', 'pronoms', 'fer', 'Pots fer {r}?', 'Sí, ___ puc fer___.', 'cd', "el pastís; la truita; els exercicis; les sumes"),
  T('e12', 'pronoms', 'fent', 'Estàs fent {r}?', 'Sí, ___ estic fent___.', 'cd', "els deures; la maqueta; el treball; les fitxes"),
  T('e12', 'pronoms', 'acabar', 'Vas acabar {r}?', 'Sí, ___ vaig acabar___.', 'cd', "el llibre; la redacció; els exercicis; les fitxes"),
  T('e12', 'pronoms', 'traure', 'Has de traure {r}?', 'Sí, ___ he de traure___.', 'cd', "la brossa; les bosses; la bicicleta; les cadires"),
  // Detrás del verbo: vocal, consonante o u
  T('e12', 'pronoms', 'menja', 'Menja {r}.', 'Menja___.', 'cd', "el pa; la poma; els cigrons; les galetes"),
  T('e12', 'pronoms', 'llig', "Llig {r} abans de l'examen.", "Llig___ abans de l'examen.", 'cd', "el resum; la lliçó; els apunts; les preguntes"),
  T('e12', 'pronoms', 'escriu', 'Escriu {r} a la llibreta.', 'Escriu___ a la llibreta.', 'cd', "el resum; la data; els verbs; les respostes"),
  T('e12', 'pronoms', 'oblides', 'No oblides traure {r}.', 'No oblides traure___.', 'cd', "la brossa; les bosses; la roba de la rentadora; les joguines del pati"),
  T('e12', 'pronoms', 'tancar', 'Recorda tancar {r}.', 'Recorda tancar___.', 'cd', "la porta; el llum; les finestres; els balcons"),
  // La no s'apostrofa davant de i o u àtones (la invite), però sí davant de les tòniques (l'use); el masculí, sempre (l'invite)
  T('e12', 'pronoms', 'invite', 'Invites {r} a la festa?', 'Sí, ___ invite.', 'cd', "la veïna; el veí; les veïnes; els veïns; la mestra"),
  T('e12', 'pronoms', 'utilitze', 'Utilitzes {r}?', 'Sí, ___ utilitze cada dia.', 'cd', "la calculadora; l'ordinador|ms; les tisores; el diccionari"),
  T('e12', 'pronoms', 'infle', 'Infles {r}?', 'Sí, ___ infle ara.', 'cd', "la pilota; el globus; les rodes; la piscina"),
  T('e12', 'pronoms', 'imprimisc', 'Imprimixes {r}?', 'Sí, ___ imprimisc ara.', 'cd', "la fitxa; el dibuix; les fotos; els exàmens"),
  T('e12', 'pronoms', 'use', 'Uses {r}?', 'Sí, ___ use.', 'cd', "la goma; el regle; les ulleres; els guants"),
  T('e12', 'pronoms', 'escolte', 'Escoltes {r}?', 'Sí, ___ escolte.', 'cd', "la cançó; el programa; les notícies; els consells"),

  /* ── 1.º y 2.º de ESO: «En, hi, ho» ── */
  T('e12', 'enhiho', 'vaig', 'Vas {r}?', 'Sí, ___ vaig.', 'loc', "a València; al parc; a la platja; a l'escola; a la piscina"),
  T('e12', 'enhiho', 'estat', 'Has estat {r}?', 'Sí, ___ he estat.', 'loc', "a Alacant; a Castelló; al museu; a l'illa"),
  T('e12', 'enhiho', 'anem', 'Anem {r}.', 'Anem___.', 'loc', "al parc; a la platja; a la biblioteca; a l'escola"),
  T('e12', 'enhiho', 'torna', 'Torna {r} demà.', 'Torna___ demà.', 'loc', "a l'escola; al gimnàs; a la biblioteca"),
  T('e12', 'enhiho', 'pense', 'Penses {r}?', 'Sí, ___ pense.', 'regEn', "en el viatge; en les vacances; en la festa; en l'examen"),
  T('e12', 'enhiho', 'crec', 'Creus {r}?', 'Sí, ___ crec.', 'regEn', "en la màgia; en els fantasmes; en la sort"),
  T('e12', 'enhiho', 'vinc', 'Vens {r}?', 'Sí, ___ vinc.', 'regDe', "de la platja; del parc; de l'escola; de la piscina"),
  T('e12', 'enhiho', 'parle', 'Parles {r}?', 'No, no ___ parle.', 'regDe', "de futbol; de la festa; dels deures; de l'excursió"),
  T('e12', 'enhiho', 'content', 'Estàs content {r}?', 'Sí, ___ estic content.', 'regDe', "de la nota; del resultat; de l'excursió"),
  T('e12', 'enhiho', 'por', 'Tens por {r}?', 'No, no ___ tinc por.', 'regDe', "de la foscor; dels gossos; de les tempestes"),
  T('e12', 'enhiho', 'menjat', 'Has menjat {r}?', 'Sí, ___ he menjat.', 'part', "fruita|fs; verdura|fs; peix|ms; cigrons|mp"),
  T('e12', 'enhiho', 'sis', 'Quants {r} has fet?', '___ he fet sis.', 'quant', "exercicis|mp; problemes|mp; dibuixos|mp"),
  T('e12', 'enhiho', 'se', 'Saps {r}?', 'Sí, ___ sé.', 'neutre', "que demà no hi ha classe; on viu la mestra; quina hora és; com es diu el gos"),
  T('e12', 'enhiho', 'entes', 'Has entès {r}?', 'Sí, ___ he entès.', 'neutre', "açò; per què cal reciclar; com es fa l'exercici"),
  T('e12', 'enhiho', 'creus', 'Creus {r}?', 'Sí, ___ crec.', 'neutre', "que plourà; que guanyarem; que arribarem a temps"),
  T('e12', 'enhiho', 'explica', 'Explica a la classe {r}.', 'Explica___ a la classe.', 'neutre', "com has trobat la solució; per què has arribat tard; què has fet a l'excursió"),
  T('e12', 'enhiho', 'pregunta', 'Pregunta a la mestra {r}.', 'Pregunta___ a la mestra.', 'neutre', "si hi ha examen; on és el gimnàs; quan acaba el curs"),

  /* ── 3.º y 4.º de ESO: «Combinacions» ── */
  T('e34', 'combinacions', 'portes', 'Em portes {r}?', 'Sí, ___ porte ara.', [A_TU, 'cd'], "el llibre; la motxilla; els cromos; les claus"),
  T('e34', 'combinacions', 'portam', "Porta'm {r}.", 'Porta___.', [A_MI, 'cd'], "el llibre; la jaqueta; els guants; les sabatilles"),
  T('e34', 'combinacions', 'compram', "Compra'm {r}.", 'Compra___.', [A_MI, 'cd'], "el pa; la llet; els plàtans; les pomes"),
  T('e34', 'combinacions', 'expliques', "M'expliques {r}?", 'Sí, ___ explique ara.', [A_TU, 'cd'], "el conte; la història; els problemes; les regles"),
  T('e34', 'combinacions', 'envians', "Envia'ns {r}.", 'Envia___.', [A_NOS, 'cd'], "el missatge; la carta; els dibuixos; les fotos"),
  T('e34', 'combinacions', 'compreunos', 'Compreu-nos {r}.', 'Compreu___.', [A_NOS, 'cd'], "el pa; la llet; els plàtans; les pomes"),
  T('e34', 'combinacions', 'posat', "Posa't {r}.", 'Posa___.', [A_TU, 'cd'], "l'abric|ms; la jaqueta; els guants; les botes"),
  T('e34', 'combinacions', 'dones', 'Em dones {r}?', 'Sí, ___ done {un|una|dos|dues}.', [A_TU, 'quant'], "pomes|fp; galetes|fp; caramels|mp; cromos|mp"),
  T('e34', 'combinacions', 'portat', "M'has portat {r}?", 'Sí, ___ he portat.', [A_TU, 'part'], "pomes|fp; cromos|mp; galetes|fp; fruita|fs"),
  T('e34', 'combinacions', 'passam', "Passa'm {r}.", 'Passa___.', [A_MI, 'part'], "aigua|fs; pa|ms; paper|ms; sal|fs"),
  T('e34', 'combinacions', 'nevera', 'Hi ha {r} a la nevera?', 'Sí, ___ ha.', ['part', HI_HA], "llet|fs; ous|mp; fruita|fs; iogurts|mp"),
  T('e34', 'combinacions', 'quants', 'Quants {r} hi ha a la classe?', '___ ha vint.', ['quant', HI_HA], "alumnes|mp; llibres|mp; ordinadors|mp"),
  T('e34', 'combinacions', 'quantes', 'Quantes {r} hi ha a la classe?', '___ ha vint-i-cinc.', ['quant', HI_HA], "cadires|fp; taules|fp; motxilles|fp"),
  T('e34', 'combinacions', 'dit', 'Has dit a la mestra {r}?', 'Sí, ___ he dit.', [{ p: 'li', funcio: 'ci', ref: 'a la mestra' }, 'neutre'], "que arribaràs tard; on vas; que no pots vindre"),
  T('e34', 'combinacions', 'explicali', "Explica a l'avi {r}.", 'Explica___.', [{ p: 'li', funcio: 'ci', ref: "a l'avi" }, 'neutre'], "com funciona el mòbil; què has fet hui; on has deixat les claus"),
  T('e34', 'combinacions', 'iaia', 'Portes {r} a la iaia?', 'Sí, ___ porte.', [{ p: 'li', funcio: 'ci', ref: 'a la iaia' }, 'part'], "pomes|fp; flors|fp; galetes|fp"),
  T('e34', 'combinacions', 'parc', 'Ens portes {r}?', 'Sí, ___ porte.', [A_VOS, 'loc'], "al parc; a la platja; a la piscina; al museu"),
  T('e34', 'combinacions', 'acompanyes', 'Ens acompanyes {r}?', 'Sí, ___ acompanye.', [A_VOS, 'loc'], "a l'escola; al cinema; a la biblioteca"),
  T('e34', 'combinacions', 'esperes', "M'esperes {r}?", 'Sí, ___ espere.', [A_TU, 'loc'], "a la porta; al parc; a l'entrada"),
  T('e34', 'combinacions', 'dius', 'Em dius {r}?', 'Sí, ___ dic.', [A_TU, 'neutre'], "on vas; què passa; com es diu"),

  /* ── 3.º y 4.º de ESO: «Li, ho, en, hi» (el datiu, el atributo y el régimen; antes «Datiu i atribut») ── */
  T('e34', 'datiu', 'escrit', 'Has escrit {r}?', 'Sí, ___ he escrit.', 'ci', "a la iaia; a l'avi|ms; al cosí; a la mestra; als cosins; a les cosines"),
  T('e34', 'datiu', 'telefone', 'Telefones {r}?', 'Sí, ___ telefone cada setmana.', 'ci', "a la tia; a l'oncle|ms; als avis; a les ties"),
  T('e34', 'datiu', 'menjar', 'Dones menjar {r}?', 'Sí, ___ done menjar.', 'ci', "al gat; a la gossa; als peixos; a les gallines"),
  T('e34', 'datiu', 'regalat', 'Has regalat flors {r}?', 'Sí, ___ he regalat flors.', 'ci', "a la mare; al pare; als avis; a les mestres"),
  T('e34', 'datiu', 'preguntali', 'Pregunta {r}.', 'Pregunta___.', 'ci', "a la mestra; al conserge; als companys; a les companyes"),
  T('e34', 'datiu', 'escriuli', 'Escriu {r}.', 'Escriu___.', 'ci', "a l'àvia|fs; a la teua amiga; als teus amics; a les teues amigues"),
  T('e34', 'datiu', 'es', 'És {r} la teua germana?', 'Sí, ___ és.', 'atribut', "simpàtica|fs; alta|fs; puntual|fs"),
  T('e34', 'datiu', 'estan', 'Estan {r} els teus pares?', 'Sí, ___ estan.', 'atribut', "contents|mp; cansats|mp; tranquils|mp"),
  T('e34', 'datiu', 'pareix', "Pareix {r} l'examen?", 'Sí, ___ pareix.', 'atribut', "fàcil|ms; difícil|ms; llarg|ms"),
  T('e34', 'datiu', 'son', 'Són {r} les teues cosines?', 'Sí, ___ són.', 'atribut', "valencianes|fp; bessones|fp; simpàtiques|fp"),
  T('e34', 'datiu', 'sere', 'Seràs {r} de gran?', 'Sí, ___ seré.', 'atribut', "metgessa|fs; mestra|fs; bombera|fs"),
  T('e34', 'datiu', 'pensat', 'Has pensat {r}?', 'Sí, ___ he pensat.', 'regEn', "en el regal; en la festa; en les vacances"),
  T('e34', 'datiu', 'parlat', 'Has parlat {r}?', 'Sí, ___ he parlat.', 'regDe', "de l'excursió; del problema; de les notes"),
  T('e34', 'datiu', 'fes', 'Fes {r} ara.', 'Fes___ ara.', 'neutre', "açò; això; allò"),
];
