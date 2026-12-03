/**
 * Las frases de las contracciones de «Encaixa!» en 3.º y 4.º (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6). Cada
 * plantilla tiene su preposición (a, de o per) y la lista cerrada de nombres que le van bien, escrita a mano: así no
 * sale ninguna frase rara («Done pa ___ ànecs», nunca «Done pa ___ escola»). La forma buena (al, a l', a la, als…) la
 * calcula `lib/juegos/encaixaRegles.ts` con las reglas de la GNV.
 *
 * Cada plantilla se ha elegido para que **solo una preposición** tenga sentido en el hueco (con «Tornem ___ parc»
 * valdrían «al» y «del»; con «Anem ___ parc», «al» y «pel»): esas no están. Tras la revisión del 1-12-2026 se
 * quitaron también «El gat entra ___ jardí» (al jardí), «Gràcies ___» (gràcies a l'ajuda), «Donem el premi ___»
 * (el premi de l'equip), «Pugem ___ torre» y «dentista» (el dentista y la dentista); «Passegem ___» admite las dos
 * («pel parc» y «al parc»: `tambe`). En valenciano de la AVL, con las formas
 * valencianas (done, pregunta-ho). Sin nombres de personas.
 */
import type { Prep } from '../../encaixaRegles';

export interface Plantilla {
  id: string;
  /** El texto con `___` donde va la pieza. */
  text: string;
  prep: Prep;
  /** Los nombres de `noms.ts` que le van bien. */
  noms: readonly string[];
  /** Otra preposición que también vale con todos ellos («Passegem pel parc» y «al parc»): encaja también. */
  tambe?: Prep;
}

const P = (id: string, text: string, prep: Prep, noms: string, tambe?: Prep): Plantilla => ({ id, text, prep, noms: noms.split(' '), ...(tambe ? { tambe } : {}) });

export const PLANTILLES: readonly Plantilla[] = [
  /* ── a ── */
  P('vaig', 'Demà vaig ___', 'a', 'metge cinema teatre museu hospital aeroport institut escola biblioteca piscina estacio universitat illa hort zoo'),
  P('done-pa', 'Done pa ___', 'a', 'anecs coloms peixos gallines ovelles oques anec gat oca gallina conills cabres iaia cavall'),
  P('juguem', 'Juguem ___', 'a', 'futbol basquet tenis parxis escacs cartes oca'),
  P('pugem', 'Pugem ___', 'a', 'autobus tren cotxe vaixell terrat avio helicopter'),
  P('dire', 'Ho diré ___', 'a', 'mestre mestra metge avi avia iaia vei veina oncle tia pares cosins amics amigues infermera'),
  P('pregunta', 'Pregunta-ho ___', 'a', 'mestre mestra metge infermera avi iaia vei pares alumna alumne'),
  P('dinem', 'Dinem ___', 'a', 'una dues tres'),
  P('veiem', 'Ens veiem ___', 'a', 'una dues tres cinc'),
  P('aigua', 'Done aigua ___', 'a', 'plantes flors arbre rosers pi taronger olivera figuera garrofer'),
  P('expliquem', 'Ho expliquem ___', 'a', 'equip guanyadors alumna alumne classe pares amics amigues'),

  /* ── de ── */
  P('gos-de', 'El gos ___', 'de', 'vei veina mestre mestra avi avia iaia tia oncle cosins veins amics amigues pares'),
  P('fulles', 'Les fulles ___', 'de', 'arbre taronger pi olivera figuera rosers plantes garrofer'),
  P('porta', 'La porta ___', 'de', 'cotxe armari aula escola casa habitacio garatge forn museu hospital biblioteca hotel cuina castell'),
  P('conte', 'El conte ___', 'de', 'drac bruixa fades gegants unicorn princesa llop os sirena'),
  P('cua', 'La cua ___', 'de', 'gat gos cavall esquirol rabosa sirena drac ocell elefant vaca hiena'),
  P('soroll', 'El soroll ___', 'de', 'tren pluja avio vent helicopter autobus ocells abelles campanes'),
  P('parlem', 'Parlem ___', 'de', 'viatge festa excursio examen animals vacances historia idea futbol'),
  P('clau', 'La clau ___', 'de', 'porta cotxe armari garatge caixa cofre habitacio aula casa'),
  P('llibre-de', 'El llibre ___', 'de', 'mestre mestra alumne alumna biblioteca iaia avi avia'),
  P('nom', 'El nom ___', 'de', 'gos gat ocell tortuga peixos poble carrer illa escola hotel'),
  P('final', 'El final ___', 'de', 'conte pellicula historia partit curs estiu hivern'),
  P('pastis-de', 'El pastís ___', 'de', 'iaia avia avi forner festa aniversari cuiner'),
  P('casa-de', 'La casa ___', 'de', 'avis iaia tia oncle bruixa veins gegant'),
  P('color', 'El color ___', 'de', 'cel poma taronja herba nuvols flors ulls ungles ungla'),

  /* ── per ── */
  P('passegem', 'Passegem ___', 'per', 'carrers parc platja camp bosc muntanya horta jardins places hort poble ciutat', 'a'),
  P('entra', 'El gat entra ___', 'per', 'finestra porta'),
  P('gracies', 'Et done les gràcies ___', 'per', 'regal dibuix ajuda flors consells invitacio abracada carta pastis idea'),
];
