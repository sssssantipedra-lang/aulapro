/**
 * «Efecto dominó», 1.º y 2.º de ESO (Biología y Geología, Física y Química y Geografía e Historia, RD 217/2022): de 5
 * a 7 fichas (la «Gran cadena», 7) y una intrusa. Niveles de organización, rocas y estalactitas, cambios de estado,
 * volcanes y terremotos, la Prehistoria, Roma y al-Ándalus. Fichas de 7 palabras como mucho. Castellano y valenciano
 * de la AVL.
 */
import { cadenasDe } from './cadenasTipos';

export const CADENAS_E12 = cadenasDe('e12', [
  /* ── Naturaleza: niveles de organización (7, «Gran cadena») ── */
  {
    id: 'e12-niveles', familia: 'e12-niveles', tema: 'natural', dificultad: 3,
    pregunta: ['Niveles de organización de un ser vivo: de menor a mayor', 'Nivells d’organització d’un ésser viu: de menor a major'],
    pasos: [['Átomo', 'Àtom'], ['Molécula', 'Molècula'], ['Célula', 'Cèl·lula'], ['Tejido', 'Teixit'], ['Órgano', 'Òrgan'], ['Aparato o sistema', 'Aparell o sistema'], ['Organismo', 'Organisme']],
    uniones: [
      ['Los átomos se unen y forman moléculas', 'Els àtoms s’unixen i formen molècules'],
      ['Las biomoléculas se organizan en células, el primer nivel con vida', 'Les biomolècules s’organitzen en cèl·lules, el primer nivell amb vida'],
      ['Células iguales que trabajan juntas forman un tejido', 'Cèl·lules iguals que treballen juntes formen un teixit'],
      ['Varios tejidos forman un órgano', 'Diversos teixits formen un òrgan'],
      ['Varios órganos coordinados forman un aparato', 'Diversos òrgans coordinats formen un aparell'],
      ['Todos los aparatos juntos forman el organismo', 'Tots els aparells junts formen l’organisme'],
    ],
    pistas: [
      ['Los átomos se unen entre sí', 'Els àtoms s’unixen entre ells'],
      ['El primer nivel que tiene vida', 'El primer nivell que té vida'],
      ['Muchas células parecidas con la misma función', 'Moltes cèl·lules semblants amb la mateixa funció'],
      ['Tejidos distintos forman una estructura como el corazón', 'Teixits diferents formen una estructura com el cor'],
      ['Órganos que colaboran en una función, como digerir', 'Òrgans que col·laboren en una funció, com digerir'],
      ['El ser vivo completo', 'L’ésser viu complet'],
    ],
    intrusas: [[['Mineral', 'Mineral'], ['Un mineral no está vivo: no está formado por células', 'Un mineral no és viu: no està format per cèl·lules']]],
  },
  {
    id: 'e12-ecologia', familia: 'e12-niveles', tema: 'natural', dificultad: 3,
    pregunta: ['Niveles de organización hasta la ecología: de menor a mayor', 'Nivells d’organització fins a l’ecologia: de menor a major'],
    pasos: [['Célula', 'Cèl·lula'], ['Órgano', 'Òrgan'], ['Organismo', 'Organisme'], ['Población', 'Població'], ['Comunidad', 'Comunitat'], ['Ecosistema', 'Ecosistema'], ['Biosfera', 'Biosfera']],
    uniones: [
      ['Muchas células especializadas forman los órganos', 'Moltes cèl·lules especialitzades formen els òrgans'],
      ['Los órganos juntos forman un organismo, un individuo', 'Els òrgans junts formen un organisme, un individu'],
      ['Individuos de la misma especie en un lugar forman una población', 'Individus de la mateixa espècie en un lloc formen una població'],
      ['Las poblaciones de especies distintas forman una comunidad', 'Les poblacions d’espècies diferents formen una comunitat'],
      ['La comunidad y el medio donde vive forman un ecosistema', 'La comunitat i el medi on viu formen un ecosistema'],
      ['Todos los ecosistemas de la Tierra forman la biosfera', 'Tots els ecosistemes de la Terra formen la biosfera'],
    ],
    pistas: [
      ['Las células se agrupan en estructuras como el corazón', 'Les cèl·lules s’agrupen en estructures com el cor'],
      ['Un ser vivo completo, como un conejo', 'Un ésser viu complet, com un conill'],
      ['Muchos conejos que viven en el mismo bosque', 'Molts conills que viuen en el mateix bosc'],
      ['Conejos, zorros y encinas que conviven', 'Conills, raboses i carrasques que conviuen'],
      ['Los seres vivos junto con el agua, el suelo y el clima', 'Els éssers vius junt amb l’aigua, el sòl i el clima'],
      ['Todos los lugares con vida del planeta', 'Tots els llocs amb vida del planeta'],
    ],
    intrusas: [[['Mamífero', 'Mamífer'], ['Mamífero es un grupo de clasificación, no un nivel de organización', 'Mamífer és un grup de classificació, no un nivell d’organització']]],
  },

  /* ── Naturaleza: el agua modela las rocas (6) ── */
  {
    id: 'e12-sedimentaria', familia: 'e12-externos', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo se forma una roca sedimentaria?', 'Com es forma una roca sedimentària?'],
    pasos: [['Meteorización', 'Meteorització'], ['Erosión', 'Erosió'], ['Transporte', 'Transport'], ['Sedimentación', 'Sedimentació'], ['Compactación y cementación', 'Compactació i cimentació'], ['Roca sedimentaria', 'Roca sedimentària']],
    uniones: [
      ['El agua y el viento arrancan los trozos sueltos de roca', 'L’aigua i el vent arrenquen els trossos solts de roca'],
      ['Los ríos, el viento y el hielo arrastran esos materiales', 'Els rius, el vent i el gel arrosseguen eixos materials'],
      ['Cuando pierden fuerza, los materiales se depositan en capas', 'Quan perden força, els materials es dipositen en capes'],
      ['El peso de las capas aprieta los sedimentos y los cementa', 'El pes de les capes estreny els sediments i els cimenta'],
      ['Así, los sedimentos se convierten en roca sedimentaria', 'Així, els sediments es convertixen en roca sedimentària'],
    ],
    pistas: [
      ['Algo arranca los trozos que se han roto', 'Alguna cosa arranca els trossos que s’han trencat'],
      ['Después, esos materiales viajan lejos', 'Després, eixos materials viatgen lluny'],
      ['Al perder fuerza, el agua los deja caer', 'En perdre força, l’aigua els deixa caure'],
      ['Las capas de encima aprietan las de abajo', 'Les capes de damunt estrenyen les de davall'],
      ['Al final, los granos quedan unidos en una piedra', 'Al final, els grans queden units en una pedra'],
    ],
    inicio: ['Empieza cuando la roca se rompe y se altera en la superficie', 'Comença quan la roca es trenca i s’altera en la superfície'],
    intrusas: [[['Fusión del magma', 'Fusió del magma'], ['El magma forma rocas magmáticas, no sedimentarias', 'El magma forma roques magmàtiques, no sedimentàries']]],
  },
  {
    id: 'e12-estalactita', familia: 'e12-externos', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo se forma una estalactita?', 'Com es forma una estalactita?'],
    pasos: [
      ['Lluvia con dióxido de carbono', 'Pluja amb diòxid de carboni'],
      ['Agua ligeramente ácida', 'Aigua lleugerament àcida'],
      ['Disuelve la roca caliza', 'Dissol la roca calcària'],
      ['Gotea del techo de la cueva', 'Goteja del sostre de la cova'],
      ['Deja carbonato de calcio', 'Deixa carbonat de calci'],
      ['Crece la estalactita', 'Creix l’estalactita'],
    ],
    uniones: [
      ['El dióxido de carbono disuelto vuelve el agua un poco ácida', 'El diòxid de carboni dissolt torna l’aigua una mica àcida'],
      ['Esa agua ácida se infiltra y disuelve la caliza', 'Eixa aigua àcida s’infiltra i dissol la calcària'],
      ['El agua con la caliza disuelta gotea dentro de la cueva', 'L’aigua amb la calcària dissolta goteja dins de la cova'],
      ['Al gotear, pierde gas y deja carbonato de calcio', 'En gotejar, perd gas i deixa carbonat de calci'],
      ['Capa a capa, el carbonato forma la estalactita', 'Capa a capa, el carbonat forma l’estalactita'],
    ],
    pistas: [
      ['La lluvia con ese gas se vuelve un poco ácida', 'La pluja amb eixe gas es torna una mica àcida'],
      ['El agua ácida va disolviendo la roca', 'L’aigua àcida va dissolent la roca'],
      ['El agua cargada de roca disuelta sale por el techo de una cueva', 'L’aigua carregada de roca dissolta ix pel sostre d’una cova'],
      ['En cada gota queda un poco de mineral', 'En cada gota queda una mica de mineral'],
      ['Con miles de gotas, crece hacia abajo', 'Amb milers de gotes, creix cap avall'],
    ],
    inicio: ['Empieza en el cielo, con el gas que recoge la lluvia', 'Comença en el cel, amb el gas que arreplega la pluja'],
    intrusas: [[['Erupción volcánica', 'Erupció volcànica'], ['Las estalactitas se forman por el agua, no por los volcanes', 'Les estalactites es formen per l’aigua, no pels volcans']]],
  },

  /* ── Naturaleza: los cambios de estado del agua (5) ── */
  {
    id: 'e12-calentar', familia: 'e12-estados', tema: 'natural', dificultad: 2,
    pregunta: ['Calentamos hielo: ¿qué le pasa al agua?', 'Escalfem gel: què li passa a l’aigua?'],
    pasos: [['Hielo a −10 °C', 'Gel a −10 °C'], ['Fusión a 0 °C', 'Fusió a 0 °C'], ['Agua líquida', 'Aigua líquida'], ['Ebullición a 100 °C', 'Ebullició a 100 °C'], ['Vapor de agua', 'Vapor d’aigua']],
    uniones: [
      ['Al calentarlo, el hielo llega a 0 °C y se funde', 'En escalfar-lo, el gel arriba a 0 °C i es fon'],
      ['Cuando todo el hielo se ha fundido, tenemos agua líquida', 'Quan tot el gel s’ha fos, tenim aigua líquida'],
      ['El agua líquida se calienta hasta 100 °C y hierve', 'L’aigua líquida s’escalfa fins a 100 °C i bull'],
      ['Al hervir, el agua pasa a gas: vapor', 'En bullir, l’aigua passa a gas: vapor'],
    ],
    pistas: [
      ['A 0 °C, el sólido empieza a cambiar de estado', 'A 0 °C, el sòlid comença a canviar d’estat'],
      ['Al acabar ese cambio, todo es líquido', 'En acabar eixe canvi, tot és líquid'],
      ['Si seguimos calentando, a 100 °C cambia otra vez', 'Si continuem escalfant, a 100 °C canvia una altra vegada'],
      ['Al final, el agua es un gas', 'Al final, l’aigua és un gas'],
    ],
    intrusas: [[['Condensación', 'Condensació'], ['La condensación pasa al enfriar un gas, no al calentar', 'La condensació passa en refredar un gas, no en escalfar']]],
  },
  {
    id: 'e12-enfriar', familia: 'e12-estados', tema: 'natural', dificultad: 2,
    pregunta: ['Enfriamos vapor: ¿qué le pasa al agua?', 'Refredem vapor: què li passa a l’aigua?'],
    pasos: [['Vapor a 110 °C', 'Vapor a 110 °C'], ['Condensación a 100 °C', 'Condensació a 100 °C'], ['Agua líquida', 'Aigua líquida'], ['Solidificación a 0 °C', 'Solidificació a 0 °C'], ['Hielo a −10 °C', 'Gel a −10 °C']],
    uniones: [
      ['Al enfriarse hasta 100 °C, el vapor se condensa', 'En refredar-se fins a 100 °C, el vapor es condensa'],
      ['Cuando todo el vapor se ha condensado, tenemos agua líquida', 'Quan tot el vapor s’ha condensat, tenim aigua líquida'],
      ['El agua líquida se enfría hasta 0 °C y se solidifica', 'L’aigua líquida es refreda fins a 0 °C i se solidifica'],
      ['Al seguir enfriando, el hielo baja de 0 °C', 'En continuar refredant, el gel baixa de 0 °C'],
    ],
    pistas: [
      ['A 100 °C, el gas empieza a cambiar de estado', 'A 100 °C, el gas comença a canviar d’estat'],
      ['Al acabar ese cambio, todo es líquido', 'En acabar eixe canvi, tot és líquid'],
      ['Si seguimos enfriando, a 0 °C cambia otra vez', 'Si continuem refredant, a 0 °C canvia una altra vegada'],
      ['El sólido sigue enfriándose por debajo de 0 °C', 'El sòlid continua refredant-se per davall de 0 °C'],
    ],
    intrusas: [[['Ebullición', 'Ebullició'], ['La ebullición pasa al calentar un líquido, no al enfriar', 'L’ebullició passa en escalfar un líquid, no en refredar']]],
  },

  /* ── Naturaleza: la energía interna de la Tierra (5) ── */
  {
    id: 'e12-volcan', familia: 'e12-internos', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo entra en erupción un volcán?', 'Com entra en erupció un volcà?'],
    pasos: [
      ['Una placa se hunde bajo otra', 'Una placa s’enfonsa davall d’una altra'],
      ['Magma en la cámara magmática', 'Magma en la cambra magmàtica'],
      ['Asciende por la chimenea', 'Puja per la xemeneia'],
      ['Sale por el cráter', 'Ix pel cràter'],
      ['Ríos de lava y cenizas', 'Rius de lava i cendres'],
    ],
    uniones: [
      ['La roca de la placa se funde y el magma sube a la cámara', 'La roca de la placa es fon i el magma puja a la cambra'],
      ['La presión de los gases empuja el magma por la chimenea', 'La pressió dels gasos empeny el magma per la xemeneia'],
      ['La chimenea termina en el cráter, por donde sale', 'La xemeneia acaba en el cràter, per on ix'],
      ['Fuera del volcán, el magma se llama lava', 'Fora del volcà, el magma s’anomena lava'],
    ],
    pistas: [
      ['La roca fundida se junta en un depósito bajo el volcán', 'La roca fosa s’ajunta en un depòsit davall del volcà'],
      ['Empujado por los gases, sube por un conducto', 'Empès pels gasos, puja per un conducte'],
      ['El conducto termina en la boca del volcán', 'El conducte acaba en la boca del volcà'],
      ['Fuera, el magma corre por la ladera y cae ceniza', 'Fora, el magma corre pel vessant i cau cendra'],
    ],
    intrusas: [[['Las placas se deslizan de lado', 'Les plaques llisquen de costat'], ['Cuando las placas rozan de lado no se forma magma', 'Quan les plaques freguen de costat no es forma magma']]],
  },
  {
    id: 'e12-terremoto', familia: 'e12-internos', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo se produce un terremoto?', 'Com es produïx un terratrémol?'],
    pasos: [
      ['Las placas se empujan', 'Les plaques s’empenyen'],
      ['La roca acumula tensión', 'La roca acumula tensió'],
      ['La roca se rompe en el hipocentro', 'La roca es trenca en l’hipocentre'],
      ['Las ondas sísmicas viajan', 'Les ones sísmiques viatgen'],
      ['La tierra tiembla en el epicentro', 'La terra tremola en l’epicentre'],
    ],
    uniones: [
      ['Al empujarse, las placas deforman las rocas', 'En empényer-se, les plaques deformen les roques'],
      ['Cuando la tensión supera lo que aguanta, la roca se rompe', 'Quan la tensió supera el que aguanta, la roca es trenca'],
      ['Desde el hipocentro salen ondas sísmicas en todas direcciones', 'Des de l’hipocentre ixen ones sísmiques en totes direccions'],
      ['Las ondas llegan a la superficie y la tierra tiembla', 'Les ones arriben a la superfície i la terra tremola'],
    ],
    pistas: [
      ['Las rocas se deforman y guardan energía', 'Les roques es deformen i guarden energia'],
      ['La roca no aguanta más y se rompe en profundidad', 'La roca no aguanta més i es trenca en profunditat'],
      ['La energía sale en forma de ondas', 'L’energia ix en forma d’ones'],
      ['Las ondas llegan al punto de la superficie más cercano', 'Les ones arriben al punt de la superfície més pròxim'],
    ],
    intrusas: [[['Sale lava por el cráter', 'Ix lava pel cràter'], ['La lava sale en las erupciones; en un terremoto la roca se rompe', 'La lava ix en les erupcions; en un terratrémol la roca es trenca']]],
  },

  /* ── Historia y sociedad: la Prehistoria (5) ── */
  {
    id: 'e12-prehistoria', familia: 'e12-prehistoria', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden van las etapas de la Prehistoria?', 'En quin orde van les etapes de la Prehistòria?'],
    pasos: [['Paleolítico', 'Paleolític'], ['Neolítico', 'Neolític'], ['Edad del Cobre', 'Edat del Coure'], ['Edad del Bronce', 'Edat del Bronze'], ['Edad del Hierro', 'Edat del Ferro']],
    uniones: [
      ['Los cazadores nómadas aprenden a cultivar y se hacen sedentarios', 'Els caçadors nòmades aprenen a conrear i es fan sedentaris'],
      ['Aprenden a fundir el cobre: empieza la Edad de los Metales', 'Aprenen a fondre el coure: comença l’Edat dels Metalls'],
      ['Al mezclar cobre y estaño obtienen bronce, más duro', 'En mesclar coure i estany obtenen bronze, més dur'],
      ['Después aprenden a trabajar el hierro, aún más resistente', 'Després aprenen a treballar el ferro, encara més resistent'],
    ],
    pistas: [
      ['Después de cazar y recolectar, empiezan a cultivar', 'Després de caçar i recol·lectar, comencen a conrear'],
      ['El primer metal que trabajan es rojizo', 'El primer metall que treballen és rogenc'],
      ['Mezclan ese metal con estaño', 'Mesclen eixe metall amb estany'],
      ['El último metal es el más duro de todos', 'L’últim metall és el més dur de tots'],
    ],
    intrusas: [[['Imperio romano', 'Imperi romà'], ['El Imperio romano es de la Edad Antigua, ya con escritura', 'L’Imperi romà és de l’Edat Antiga, ja amb escriptura']]],
  },
  {
    id: 'e12-hominidos', familia: 'e12-prehistoria', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden aparecieron los homínidos?', 'En quin orde van aparéixer els homínids?'],
    pasos: [['Australopithecus', 'Australopithecus'], ['Homo habilis', 'Homo habilis'], ['Homo erectus', 'Homo erectus'], ['Homo antecessor', 'Homo antecessor'], ['Homo sapiens', 'Homo sapiens']],
    uniones: [
      ['Después del australopiteco, que ya andaba erguido, aparece el género Homo', 'Després de l’australopitec, que ja caminava dret, apareix el gènere Homo'],
      ['Tras el Homo habilis llega el Homo erectus, que domina el fuego', 'Després de l’Homo habilis arriba l’Homo erectus, que domina el foc'],
      ['Más tarde, en Atapuerca vive el Homo antecessor', 'Més tard, a Atapuerca viu l’Homo antecessor'],
      ['Por último aparece nuestra especie, el Homo sapiens', 'Finalment apareix la nostra espècie, l’Homo sapiens'],
    ],
    pistas: [
      ['El primero del género Homo, que fabricó herramientas de piedra', 'El primer del gènere Homo, que va fabricar eines de pedra'],
      ['Un homínido alto que ya usaba el fuego', 'Un homínid alt que ja usava el foc'],
      ['El que se encontró en Atapuerca, en Burgos', 'El que es va trobar a Atapuerca, a Burgos'],
      ['Nuestra propia especie', 'La nostra pròpia espècie'],
    ],
    intrusas: [[['Tiranosaurio', 'Tiranosaure'], ['Los dinosaurios se extinguieron millones de años antes de los homínidos', 'Els dinosaures es van extingir milions d’anys abans dels homínids']]],
  },

  /* ── Historia y sociedad: Roma y al-Ándalus (5, con fechas) ── */
  {
    id: 'e12-roma', familia: 'e12-fechas', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en la historia de Roma?', 'En quin orde va passar en la història de Roma?'],
    pasos: [
      ['Fundación de Roma', 'Fundació de Roma', undefined, -753],
      ['República', 'República', undefined, -509],
      ['Guerras púnicas contra Cartago', 'Guerres púniques contra Cartago', undefined, -264],
      ['Imperio', 'Imperi', undefined, -27],
      ['Caída del Imperio de Occidente', 'Caiguda de l’Imperi d’Occident', undefined, 476],
    ],
    uniones: [
      ['Tras la monarquía, en 509 a. C. nace la República', 'Després de la monarquia, el 509 aC naix la República'],
      ['La República se enfrenta a Cartago por el Mediterráneo', 'La República s’enfronta a Cartago pel Mediterrani'],
      ['Tras las guerras civiles, en 27 a. C. empieza el Imperio', 'Després de les guerres civils, el 27 aC comença l’Imperi'],
      ['En 476 cae el Imperio romano de Occidente', 'El 476 cau l’Imperi romà d’Occident'],
    ],
    pistas: [
      ['Roma echa a sus reyes y la gobiernan magistrados', 'Roma expulsa els seus reis i la governen magistrats'],
      ['Roma lucha contra Cartago por el Mediterráneo', 'Roma lluita contra Cartago pel Mediterrani'],
      ['Un emperador manda sobre todo el territorio', 'Un emperador mana sobre tot el territori'],
      ['Los pueblos germánicos acaban con su parte occidental', 'Els pobles germànics acaben amb la seua part occidental'],
    ],
    intrusas: [[['Neolítico', 'Neolític'], ['El Neolítico es Prehistoria: miles de años antes de Roma', 'El Neolític és Prehistòria: milers d’anys abans de Roma']]],
  },
  {
    id: 'e12-alandalus', familia: 'e12-fechas', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en al-Ándalus?', 'En quin orde va passar a al-Andalus?'],
    pasos: [
      ['Llegada de los musulmanes', 'Arribada dels musulmans', undefined, 711],
      ['Emirato independiente', 'Emirat independent', undefined, 756],
      ['Califato de Córdoba', 'Califat de Còrdova', undefined, 929],
      ['Batalla de las Navas de Tolosa', 'Batalla de les Navas de Tolosa', undefined, 1212],
      ['Toma de Granada', 'Presa de Granada', undefined, 1492],
    ],
    uniones: [
      ['Pocos años después, al-Ándalus se hace independiente como emirato', 'Pocs anys després, al-Andalus es fa independent com a emirat'],
      ['En 929 el emir de Córdoba se proclama califa', 'El 929 l’emir de Còrdova es proclama califa'],
      ['Los reinos cristianos avanzan y vencen en las Navas de Tolosa', 'Els regnes cristians avancen i vencen a les Navas de Tolosa'],
      ['En 1492 cae Granada, el último reino musulmán', 'El 1492 cau Granada, l’últim regne musulmà'],
    ],
    pistas: [
      ['Al-Ándalus deja de obedecer a un califa lejano', 'Al-Andalus deixa d’obeir un califa llunyà'],
      ['Córdoba se convierte en la capital de un califato', 'Còrdova es convertix en la capital d’un califat'],
      ['Una gran victoria cristiana en el siglo XIII', 'Una gran victòria cristiana en el segle XIII'],
      ['Cae el último reino musulmán de la Península', 'Cau l’últim regne musulmà de la Península'],
    ],
    intrusas: [[['Batalla de Trafalgar', 'Batalla de Trafalgar'], ['Trafalgar es de 1805, mucho después de al-Ándalus', 'Trafalgar és de 1805, molt després d’al-Andalus']]],
  },
]);
