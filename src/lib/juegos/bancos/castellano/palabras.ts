/**
 * El banco de palabras de «Saltasílabas» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 3, «Contenido por tramo»).
 * Escrito a mano y bien escrito; se carga solo con el juego (nunca desde `i18n`).
 *
 * **La columna revisada a mano**: cada palabra va separada en sílabas con guiones y dentro del grupo de su tipo y su
 * tilde (agudas con tilde, llanas sin tilde…). Lo demás (la sílaba tónica, la regla, el molde) lo calcula
 * `lib/juegos/silabas.ts`, y una prueba (`saltasilabas.banco.test.ts`) compara las dos: las sílabas escritas a mano con
 * las calculadas, el grupo con el tipo calculado y la tilde con la que piden las reglas.
 *
 * - `!` al final: **trampa** (de las que suelen fallarse: «examen» sin tilde, «camiones» que la pierde). Tras un
 *   acierto, una tarjeta pequeña lo dice.
 * - `|singular`: un plural que gana o pierde la tilde («e-xá-me-nes|examen»); la regla lo explica con el singular.
 * - Las **gigantes** van aparte: solo salen en la palabra que daría la última orilla.
 *
 * Criterios de lo que entra (además de lo que vigila la prueba: sin dobles acentuaciones, sin «tl», sin prefijos que
 * parten la sílaba, sin los monosílabos de 2010 ni «sólo»): ninguna palabra que **sin tilde, o con la fuerza en otra
 * sílaba, sea otra palabra correcta** (las piedras salen sin tildes: «papa» y «papá», «número» y «numero», «médico» y
 * «medico», «paseo» y «paseó», «inglés» e «ingles», «dominó» y «domino», «envío» y «envió», «río» y «rio» no entran);
 * sin nombres de personas ni de lugares; nada violento.
 */
import type { TipoAcento } from '../../silabas';

export interface GrupoPalabras { tipo: TipoAcento; tilde: boolean; palabras: string }

/* ── 3.º y 4.º de Primaria: sílaba tónica, aguda, llana y esdrújula, reglas generales (sin hiatos) ── */

export const GRUPOS_P34: readonly GrupoPalabras[] = [
  {
    tipo: 'aguda', tilde: true, palabras: `
      ca-mión so-fá ra-tón ca-fé ja-bón li-món ba-lón can-ción me-lón ca-jón bo-tón co-ra-zón si-llón cin-tu-rón
      ti-bu-rón pan-ta-lón au-to-bús com-pás me-nú cham-pú co-li-brí ja-ba-lí es-quí fran-cés ja-po-nés des-pués
      a-de-más qui-zás ja-más de-trás a-trás re-vés ci-prés in-te-rés co-jín jar-dín del-fín pa-tín bo-tín cal-ce-tín
      ma-le-tín al-go-dón sal-món dra-gón pul-món car-bón rin-cón ta-zón sar-tén al-ma-cén an-dén tam-bién car-tón
      mi-llón ca-ñón bu-zón col-chón bas-tón ta-cón cor-dón ru-bí bam-bú pu-ré a-quí a-llí a-vión`,
  },
  {
    tipo: 'aguda', tilde: false, palabras: `
      re-loj pa-pel pa-red a-mor co-lor ca-lor mu-jer ciu-dad ver-dad sa-lud e-dad mi-tad bon-dad vir-tud ju-ven-tud
      pas-tel car-tel man-tel pa-nal a-ni-mal me-tal fa-rol ca-ra-col gi-ra-sol a-bril mar-fil ca-rril ba-rril pe-re-jil
      na-riz fe-liz ac-triz lom-briz a-ves-truz a-rroz dis-fraz ca-paz ve-loz ta-piz pin-tor mo-tor tam-bor ac-tor
      se-ñor doc-tor sa-bor o-lor te-ne-dor co-me-dor or-de-na-dor ju-ga-dor na-da-dor can-tar co-mer vi-vir ju-gar
      dor-mir es-cri-bir es-toy vi-rrey jer-sey`,
  },
  {
    tipo: 'llana', tilde: false, palabras: `
      me-sa ca-sa pe-rro ga-to li-bro si-lla puer-ta ven-ta-na es-cue-la za-pa-to ca-mi-sa pe-lo-ta to-ma-te man-za-na
      na-ran-ja cu-cha-ra cua-der-no lu-nes mar-tes jue-ves vier-nes bi-ci-cle-ta co-me-ta pi-ra-ta tor-tu-ga
      ma-ri-po-sa e-le-fan-te he-la-do cho-co-la-te ca-ra-me-lo hor-mi-ga mon-ta-ña es-tre-lla a-bue-lo cie-lo nu-be
      llu-via a-gua tie-rra fue-go jue-go tiem-po cuen-to cuer-po pie-dra flo-res a-mi-go fies-ta ca-ba-llo co-ne-jo
      e-xa-men! jo-ven! i-ma-gen! o-ri-gen! vo-lu-men! re-su-men! or-den! po-len! ab-do-men! mar-gen!
      ca-mio-nes|camión ra-to-nes|ratón ja-bo-nes|jabón li-mo-nes|limón ba-lo-nes|balón can-cio-nes|canción
      a-vio-nes|avión au-to-bu-ses|autobús jar-di-nes|jardín del-fi-nes|delfín co-ra-zo-nes|corazón`,
  },
  {
    tipo: 'llana', tilde: true, palabras: `
      ár-bol lá-piz fá-cil di-fí-cil ú-til dé-bil mó-vil á-gil frá-gil há-bil cár-cel cés-ped a-zú-car án-gel tú-nel
      már-mol crá-ter ca-rác-ter ré-cord có-mic ál-bum lá-ser pós-ter tré-bol lí-der más-til fó-sil dó-cil
      fér-til i-nú-til por-tá-til au-to-mó-vil néc-tar ám-bar cón-dor al-cá-zar ná-car sué-ter háms-ter tó-rax
      clí-max fé-nix dá-til ver-sá-til tác-til`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `
      mú-si-ca pá-ja-ro plá-ta-no lám-pa-ra cá-ma-ra sá-ba-do brú-ju-la pé-ta-lo má-gi-co rá-pi-do ú-ni-co fí-si-co
      tí-mi-do só-li-do cáp-su-la cás-ca-ra hí-ga-do á-gui-la rá-fa-ga ví-bo-ra bú-fa-lo bál-sa-mo cán-ta-ro pól-vo-ra
      más-ca-ra ár-ti-co dé-ca-da tóm-bo-la gó-ti-co plás-ti-co có-mi-co cí-tri-co téc-ni-co cú-bi-co rús-ti-co pá-li-do
      cá-li-do ó-va-lo ár-bo-les lá-pi-ces án-ge-les tú-ne-les cés-pe-des
      e-xá-me-nes|examen jó-ve-nes|joven i-má-ge-nes|imagen o-rí-ge-nes|origen vo-lú-me-nes|volumen
      re-sú-me-nes|resumen ór-de-nes|orden`,
  },
];

/** Las gigantes de 3.º y 4.º: esdrújulas de cuatro sílabas o más. */
export const GIGANTES_P34: readonly GrupoPalabras[] = [
  {
    tipo: 'esdrujula', tilde: true, palabras: `
      ma-te-má-ti-cas hi-po-pó-ta-mo he-li-cóp-te-ro bo-lí-gra-fo ki-ló-me-tro ter-mó-me-tro se-má-fo-ro mi-cró-fo-no
      te-lé-fo-no ma-mí-fe-ro pa-rén-te-sis es-pec-tá-cu-lo o-xí-ge-no pe-lí-cu-la fan-tás-ti-co sim-pá-ti-co
      ta-rán-tu-la es-drú-ju-la an-tí-lo-pe gra-má-ti-ca me-cá-ni-co e-léc-tri-co re-lám-pa-go gim-nás-ti-ca
      a-rit-mé-ti-ca e-lec-tró-ni-co es-tó-ma-go mag-ní-fi-co au-tén-ti-co a-cró-ba-ta`,
  },
];

/* ── 5.º y 6.º de Primaria: diptongos, hiatos, la tilde en el hiato y en qué vocal va, sobresdrújulas ── */

export const GRUPOS_P56: readonly GrupoPalabras[] = [
  // Hiato con la vocal cerrada tónica: tilde siempre
  {
    tipo: 'aguda', tilde: true, palabras: `
      ma-íz ba-úl pa-ís ra-íz re-ír fre-ír son-re-ír a-ta-úd la-úd a-hí o-ír`,
  },
  {
    tipo: 'llana', tilde: true, palabras: `
      bú-ho o-í-do le-í-do ca-í-da dí-a tí-a tí-o tran-ví-a po-li-cí-a a-le-grí-a po-e-sí-a fan-ta-sí-a e-ner-gí-a
      san-dí-a pa-na-de-rí-a li-bre-rí-a ca-fe-te-rí-a fru-te-rí-a pe-lu-que-rí-a ge-o-gra-fí-a or-to-gra-fí-a
      tec-no-lo-gí-a as-tro-no-mí-a com-pa-ñí-a cor-te-sí-a va-len-tí-a co-bar-dí-a sim-pa-tí-a to-da-ví-a re-ú-ne
      a-ú-lla pro-hí-be e-go-ís-ta in-cre-í-ble pro-te-í-na grú-a pú-a ac-tú-a e-va-lú-a gra-dú-a a-cen-tú-a guí-a
      ro-cí-o ba-ú-les pa-í-ses ra-í-ces dí-as`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `ve-hí-cu-lo`,
  },
  // Hiato de dos vocales abiertas: la regla general
  {
    tipo: 'aguda', tilde: true, palabras: `le-ón cam-pe-ón ca-ma-le-ón fa-ra-ón`,
  },
  {
    tipo: 'aguda', tilde: false, palabras: `re-al le-al pe-or le-er cre-er`,
  },
  {
    tipo: 'llana', tilde: false, palabras: `
      po-e-ta te-a-tro mu-se-o co-rre-o i-de-a al-de-a ma-re-a pe-le-a ta-re-a o-es-te ca-o-ba ca-ca-o ca-no-a
      ko-a-la po-e-ma ba-ca-la-o to-a-lla tro-fe-o tri-ne-o ma-es-tro an-fi-te-a-tro`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `hé-ro-e a-é-re-o o-cé-a-no crá-ne-o pa-le-o-lí-ti-co ne-o-lí-ti-co`,
  },
  // Diptongo con tilde: en la abierta, o en la segunda si las dos son cerradas
  {
    tipo: 'aguda', tilde: true, palabras: `
      ac-ción lec-ción es-ta-ción a-ten-ción e-mo-ción i-lu-sión re-gión pa-sión o-pi-nión re-li-gión na-ción u-nión
      mi-sión ra-ción a-diós ciem-piés vein-tiún cons-truí des-truí in-cluí con-cluí pre-po-si-ción con-jun-ción
      o-ra-ción res-pi-ra-ción cir-cu-la-ción nu-tri-ción frac-ción pre-sión con-ta-mi-na-ción`,
  },
  {
    tipo: 'llana', tilde: true, palabras: `hués-ped`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `
      miér-co-les náu-fra-go huér-fa-no diá-lo-go cié-na-ga muér-da-go cuí-da-te náu-ti-co cuí-da-lo vién-do-lo
      trián-gu-lo diá-me-tro`,
  },
  // Diptongo sin tilde: la regla general
  {
    tipo: 'aguda', tilde: false, palabras: `cons-truir des-truir cui-dar rui-se-ñor e-cua-dor`,
  },
  {
    tipo: 'llana', tilde: false, palabras: `
      rui-do cui-da-do flui-do in-clui-do cons-trui-do cir-cui-to rui-na viu-da triun-fo diur-no vein-tiu-no es-ta-tua
      bui-tre ai-re bai-le pei-ne boi-na cau-sa jau-la rei-na a-cei-te sua-ve huer-ta me-ri-dia-no pro-vin-cia
      mu-ni-ci-pio his-to-ria pre-his-to-ria mo-nas-te-rio im-pe-rio dic-cio-na-rio ar-te-ria an-fi-bio`,
  },
  // Monosílabos: sin tilde (las diacríticas, en ESO)
  {
    tipo: 'monosilaba', tilde: false, palabras: `fue! fui! dio! vio! pie! ti! bien cien diez muy hoy ley`,
  },
  // Lo demás de 5.º y 6.º: palabras de las áreas, más largas
  {
    tipo: 'aguda', tilde: false, palabras: `
      sin-gu-lar plu-ral ca-pi-tal gra-ve-dad ver-te-bral e-lec-tri-ci-dad re-ci-clar hu-me-dad ve-lo-ci-dad
      de-ci-mal nu-me-ra-dor de-no-mi-na-dor`,
  },
  {
    tipo: 'llana', tilde: false, palabras: `
      sus-tan-ti-vo ad-je-ti-vo pro-nom-bre de-ter-mi-nan-te pre-di-ca-do a-cen-to til-de con-ti-nen-te
      pla-ne-ta e-co-sis-te-ma ver-te-bra-do in-ver-te-bra-do clo-ro-fi-la a-pa-ra-to co-lum-na di-ges-ti-vo
      sis-te-ma mag-ne-tis-mo cli-ma tem-pe-ra-tu-ra ki-lo-gra-mo mi-li-li-tro por-cen-ta-je pa-ra-le-las
      a-cue-duc-to re-con-quis-ta ca-ba-lle-ro`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `
      cé-lu-la mo-lé-cu-la sín-te-sis a-ná-li-sis hi-pó-te-sis ló-gi-ca mé-to-do pá-rra-fo pe-nín-su-la
      sa-té-li-te fo-to-sín-te-sis ór-ga-no mús-cu-lo ba-ró-me-tro cen-tí-me-tro de-cí-me-tro pe-rí-me-tro
      vér-ti-ce po-lí-go-no pen-tá-go-no he-xá-go-no án-gu-lo pi-rá-mi-de rec-tán-gu-lo`,
  },
];

/** Las gigantes de 5.º y 6.º: sobresdrújulas y esdrújulas largas con diptongo. */
export const GIGANTES_P56: readonly GrupoPalabras[] = [
  {
    tipo: 'sobresdrujula', tilde: true, palabras: `
      có-me-te-lo dí-ga-se-lo llé-va-te-lo cuén-ta-me-lo ex-plí-ca-se-lo de-vuél-ve-me-lo pre-gún-ta-se-lo
      en-tré-ga-se-lo di-bú-ja-me-lo es-crí-be-me-lo cóm-pra-se-lo cán-ta-se-lo lé-e-te-lo guár-da-te-lo bé-be-te-lo
      a-prén-de-te-lo re-cuér-da-se-lo en-sé-ña-se-lo re-gá-la-se-lo quí-ta-te-lo pí-de-se-lo tó-ma-te-lo
      cuén-ta-se-lo mán-da-se-lo re-pí-te-me-lo ter-mí-na-te-lo cóm-pra-te-lo trá-e-me-lo dé-ja-me-lo
      prés-ta-me-lo`,
  },
  {
    tipo: 'esdrujula', tilde: true, palabras: `mur-cié-la-go lin-güís-ti-ca a-cuá-ti-co bio-ló-gi-co pe-rió-di-co ar-chi-pié-la-go`,
  },
];

/* ── 1.º y 2.º de Primaria: contar sílabas con los dibujos del diccionario (`lib/juegos/dibujos.ts`) ── */

/**
 * Los dibujos de «Contar sílabas», elegidos a mano mirándolos: que un niño o una niña de 6 años diga esa palabra al
 * verlo (no «vaso» por «agua», ni «furgoneta» por «camión»), de una a cuatro sílabas, **sin hiatos** (en lo oral se
 * cuentan distinto: «le-ón», «rí-o») y, de los diptongos, solo los que se oyen en una sílaba (ue, ie, ua, au, ey):
 * nada de «ra-dio» ni «a-vión», que se dicen «ra-di-o» y «a-vi-ón». Las sílabas son las del diccionario. Si son
 * sencillas (sin trabadas ni diptongos, para 1.º) lo calcula el juego.
 */
export const DIBUJOS_P12: readonly string[] = [
  // Animales
  'ani-abeja', 'ani-ardilla', 'ani-ballena', 'ani-caballo', 'ani-caracol', 'ani-cebra', 'ani-cerdo', 'ani-cocodrilo',
  'ani-conejo', 'ani-delfin', 'ani-elefante', 'ani-gallina', 'ani-gato', 'ani-hormiga', 'ani-jirafa', 'ani-mariposa',
  'ani-mono', 'ani-oso', 'ani-oveja', 'ani-pajaro', 'ani-pato', 'ani-perro', 'ani-pez', 'ani-pulpo', 'ani-rana',
  'ani-serpiente', 'ani-tiburon', 'ani-tortuga', 'ani-vaca', 'ani-zorro', 'cue-lobo',
  // Comida
  'com-brocoli', 'com-fresa', 'com-helado', 'com-huevo', 'com-limon', 'com-manzana', 'com-naranja', 'com-pan',
  'com-patata', 'com-pera', 'com-platano', 'com-queso', 'com-tarta', 'com-tomate', 'com-uvas', 'fes-calabaza',
  // Cuerpo y cuentos
  'cue-ojo', 'cue-oreja', 'cue-mano', 'cue-corazon', 'cue-esqueleto', 'cue-bruja', 'cue-dragon', 'cue-fantasma',
  'cue-hada', 'cue-mago', 'cue-princesa', 'cue-rey', 'cue-sirena', 'cue-varita', 'cue-molino', 'his-castillo', 'his-corona',
  // Escuela y objetos
  'esc-libro', 'esc-mochila', 'esc-tijeras', 'esc-lapices', 'esc-cuaderno', 'esc-estuche', 'esc-pizarra',
  'esc-pegamento', 'esc-medalla', 'art-pinceles', 'mat-dados', 'mat-monedas', 'obj-llave', 'obj-campana', 'obj-vela',
  'obj-linterna', 'mat-reloj', 'cie-iman', 'cie-robot', 'seg-semaforo', 'obj-microfono',
  // Casa y tecnología
  'hog-cama', 'hog-mesa', 'hog-escoba', 'hog-grifo', 'hog-jabon', 'hog-lampara', 'hog-olla', 'idi-telefono',
  'lug-casa', 'tec-movil', 'tec-ordenador', 'tec-camara',
  // Transporte y naturaleza
  'tra-coche', 'tra-autobus', 'tra-bicicleta', 'tra-tren', 'tra-moto', 'tra-submarino', 'tra-patinete',
  'nat-sol', 'esp-luna', 'esp-estrella', 'nat-arbol', 'nat-flor', 'nat-seta', 'nat-cactus', 'nat-montana', 'nat-isla',
  'nat-volcan', 'nat-cueva', 'nat-cascada', 'esp-astronauta', 'tie-paraguas',
  // Ropa, juguetes y música
  'tie-botas', 'tie-gafas', 'rop-abrigo', 'rop-calcetines', 'rop-vestido', 'rop-zapatos', 'seg-casco', 'jue-pelota',
  'jue-cometa', 'jue-peluche', 'jue-bloques', 'fes-globos', 'val-regalo', 'mus-tambor', 'mus-guitarra', 'mus-trompeta',
  'mus-flauta', 'mus-maracas', 'mus-xilofono',
  // Lugares y profesiones
  'lug-playa', 'lug-granja', 'lug-hospital', 'lug-puente', 'lug-faro', 'lug-parque', 'his-piramide', 'pro-bombero',
  'pro-medico', 'pro-cocinero', 'pro-panadero', 'pro-piloto', 'pro-pintor',
];
