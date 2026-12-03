/**
 * «Efecto dominó», 1.º y 2.º de ESO (Biología y Geología, Física y Química y Geografía e Historia, RD 217/2022): de 5
 * a 7 fichas (la «Gran cadena», 7) y una intrusa. Niveles de organización, rocas y estalactitas, cambios de estado,
 * volcanes y terremotos, la Prehistoria, Grecia y Egipto, Roma y al-Ándalus y los reinos cristianos de la Edad Media
 * (la Gran cadena de Historia, de 6). Fichas de 7 palabras como mucho. Castellano y valenciano de la AVL.
 */
import { cadenasDe } from './cadenasTipos';

export const CADENAS_E12 = cadenasDe('e12', [
  /* ── Naturaleza: niveles de organización (7, «Gran cadena»): uno hasta el tejido y el otro desde el órgano ── */
  {
    id: 'e12-niveles', familia: 'e12-niveles', tema: 'natural', dificultad: 3,
    pregunta: ['Niveles de organización, de lo más pequeño hasta el tejido', 'Nivells d’organització, del més xicotet fins al teixit'],
    pasos: [['Partícula subatómica', 'Partícula subatòmica'], ['Átomo', 'Àtom'], ['Molécula', 'Molècula'], ['Macromolécula', 'Macromolècula'], ['Orgánulo', 'Orgànul'], ['Célula', 'Cèl·lula'], ['Tejido', 'Teixit']],
    uniones: [
      ['Protones, neutrones y electrones forman los átomos', 'Protons, neutrons i electrons formen els àtoms'],
      ['Los átomos se unen y forman moléculas', 'Els àtoms s’unixen i formen molècules'],
      ['Muchas moléculas unidas forman macromoléculas, como las proteínas', 'Moltes molècules unides formen macromolècules, com les proteïnes'],
      ['Las macromoléculas forman los orgánulos, como el núcleo', 'Les macromolècules formen els orgànuls, com el nucli'],
      ['Los orgánulos trabajan juntos en la célula, el primer nivel con vida', 'Els orgànuls treballen junts en la cèl·lula, el primer nivell amb vida'],
      ['Células iguales que trabajan juntas forman un tejido', 'Cèl·lules iguals que treballen juntes formen un teixit'],
    ],
    pistas: [
      ['Esas partículas se unen y forman la unidad de un elemento', 'Eixes partícules s’unixen i formen la unitat d’un element'],
      ['Los átomos se unen entre sí', 'Els àtoms s’unixen entre ells'],
      ['Moléculas enormes, como el ADN', 'Molècules enormes, com l’ADN'],
      ['Pequeñas estructuras con una función dentro de la célula', 'Estructures xicotetes amb una funció dins de la cèl·lula'],
      ['El primer nivel que tiene vida', 'El primer nivell que té vida'],
      ['Muchas células parecidas con la misma función', 'Moltes cèl·lules semblants amb la mateixa funció'],
    ],
    inicio: ['Empieza por lo más pequeño: lo que hay dentro del átomo', 'Comença pel més xicotet: el que hi ha dins de l’àtom'],
    intrusas: [[['Mineral', 'Mineral'], ['Un mineral no es un nivel de organización de un ser vivo', 'Un mineral no és un nivell d’organització d’un ésser viu']]],
  },
  {
    id: 'e12-ecologia', familia: 'e12-niveles', tema: 'natural', dificultad: 3,
    pregunta: ['Niveles de organización, del órgano a la ecología: de menor a mayor', 'Nivells d’organització, de l’òrgan a l’ecologia: de menor a major'],
    pasos: [['Órgano', 'Òrgan'], ['Aparato o sistema', 'Aparell o sistema'], ['Organismo', 'Organisme'], ['Población', 'Població'], ['Comunidad', 'Comunitat'], ['Ecosistema', 'Ecosistema'], ['Biosfera', 'Biosfera']],
    uniones: [
      ['Varios órganos coordinados forman un aparato o sistema', 'Diversos òrgans coordinats formen un aparell o sistema'],
      ['Todos los aparatos juntos forman un organismo, un individuo', 'Tots els aparells junts formen un organisme, un individu'],
      ['Individuos de la misma especie en un lugar forman una población', 'Individus de la mateixa espècie en un lloc formen una població'],
      ['Las poblaciones de especies distintas forman una comunidad', 'Les poblacions d’espècies diferents formen una comunitat'],
      ['La comunidad y el medio donde vive forman un ecosistema', 'La comunitat i el medi on viu formen un ecosistema'],
      ['Todos los ecosistemas de la Tierra forman la biosfera', 'Tots els ecosistemes de la Terra formen la biosfera'],
    ],
    pistas: [
      ['Órganos que colaboran en una función, como digerir', 'Òrgans que col·laboren en una funció, com digerir'],
      ['Un ser vivo completo, como un conejo', 'Un ésser viu complet, com un conill'],
      ['Muchos conejos que viven en el mismo bosque', 'Molts conills que viuen en el mateix bosc'],
      ['Conejos, zorros y encinas que conviven', 'Conills, raboses i carrasques que conviuen'],
      ['Los seres vivos junto con el agua, el suelo y el clima', 'Els éssers vius junt amb l’aigua, el sòl i el clima'],
      ['Todos los lugares con vida del planeta', 'Tots els llocs amb vida del planeta'],
    ],
    inicio: ['Empieza por una estructura hecha de varios tejidos, como el corazón', 'Comença per una estructura feta de diversos teixits, com el cor'],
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
      ['El peso compacta los sedimentos y el agua que circula deja minerales que los cementan', 'El pes compacta els sediments i l’aigua que hi circula deixa minerals que els cimenten'],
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
      ['Al seguir calentando, el sólido empieza a cambiar de estado', 'En continuar escalfant, el sòlid comença a canviar d’estat'],
      ['Al acabar ese cambio, todo es líquido', 'En acabar eixe canvi, tot és líquid'],
      ['Si seguimos calentando, el líquido vuelve a cambiar de estado', 'Si continuem escalfant, el líquid torna a canviar d’estat'],
      ['Al final, el agua es un gas', 'Al final, l’aigua és un gas'],
    ],
    intrusas: [[['Condensación', 'Condensació'], ['La condensación pasa al enfriar un gas, no al calentar', 'La condensació passa en refredar un gas, no en escalfar']]],
  },
  {
    id: 'e12-enfriar', familia: 'e12-estados', tema: 'natural', dificultad: 2,
    pregunta: ['Enfriamos vapor: ¿qué le pasa al agua?', 'Refredem vapor: què li passa a l’aigua?'],
    pasos: [['Vapor a 110 °C', 'Vapor a 110 °C'], ['Condensación a 100 °C', 'Condensació a 100 °C'], ['Gotas de agua', 'Gotes d’aigua'], ['Solidificación a 0 °C', 'Solidificació a 0 °C'], ['Hielo a −5 °C', 'Gel a −5 °C']],
    uniones: [
      ['Al enfriarse hasta 100 °C, el vapor se condensa', 'En refredar-se fins a 100 °C, el vapor es condensa'],
      ['Cuando todo el vapor se ha condensado, tenemos agua líquida', 'Quan tot el vapor s’ha condensat, tenim aigua líquida'],
      ['El agua líquida se enfría hasta 0 °C y se solidifica', 'L’aigua líquida es refreda fins a 0 °C i se solidifica'],
      ['Al seguir enfriando, el hielo baja de 0 °C', 'En continuar refredant, el gel baixa de 0 °C'],
    ],
    pistas: [
      ['Al enfriarse, el gas empieza a cambiar de estado', 'En refredar-se, el gas comença a canviar d’estat'],
      ['Al acabar ese cambio, todo es líquido', 'En acabar eixe canvi, tot és líquid'],
      ['Si seguimos enfriando, el líquido vuelve a cambiar de estado', 'Si continuem refredant, el líquid torna a canviar d’estat'],
      ['El sólido sigue enfriándose por debajo de 0 °C', 'El sòlid continua refredant-se per davall de 0 °C'],
    ],
    intrusas: [[['Ebullición', 'Ebullició'], ['La ebullición pasa al calentar un líquido, no al enfriar', 'L’ebullició passa en escalfar un líquid, no en refredar']]],
  },

  /* ── Naturaleza: la energía interna de la Tierra (5) ── */
  {
    id: 'e12-volcan', familia: 'e12-internos', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo entra en erupción un volcán en una zona de subducción?', 'Com entra en erupció un volcà en una zona de subducció?'],
    pasos: [
      ['Una placa se hunde bajo otra', 'Una placa s’enfonsa davall d’una altra'],
      ['Magma en la cámara magmática', 'Magma en la cambra magmàtica'],
      ['Asciende por la chimenea', 'Puja per la xemeneia'],
      ['Sale por el cráter', 'Ix pel cràter'],
      ['Ríos de lava y cenizas', 'Rius de lava i cendres'],
    ],
    uniones: [
      ['La placa hundida suelta agua, el manto se funde y sube magma', 'La placa enfonsada allibera aigua, el mantell es fon i puja magma'],
      ['La presión de los gases empuja el magma por la chimenea', 'La pressió dels gasos empeny el magma per la xemeneia'],
      ['La chimenea termina en el cráter, por donde sale', 'La xemeneia acaba en el cràter, per on ix'],
      ['Fuera del volcán, el magma se llama lava', 'Fora del volcà, el magma s’anomena lava'],
    ],
    pistas: [
      ['La roca fundida se junta en un depósito bajo el volcán', 'La roca fosa s’ajunta en un depòsit davall del volcà'],
      ['Empujado por los gases, sube por un conducto', 'Empès pels gasos, puja per un conducte'],
      ['El conducto termina en la boca del volcán', 'El conducte acaba en la boca del volcà'],
      ['Fuera, la lava corre por la ladera y cae ceniza', 'Fora, la lava corre pel vessant i cau cendra'],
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
      ['Después aprenden a trabajar el hierro, más abundante que el cobre y el estaño', 'Després aprenen a treballar el ferro, més abundant que el coure i l’estany'],
    ],
    pistas: [
      ['Después de cazar y recolectar, empiezan a cultivar', 'Després de caçar i recol·lectar, comencen a conrear'],
      ['El primer metal que trabajan es rojizo', 'El primer metall que treballen és rogenc'],
      ['Mezclan ese metal con estaño', 'Mesclen eixe metall amb estany'],
      ['El último metal es el más abundante y llega a todas partes', 'L’últim metall és el més abundant i arriba a tot arreu'],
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
      ['Roma lucha por el Mediterráneo contra una ciudad del norte de África', 'Roma lluita pel Mediterrani contra una ciutat del nord d’Àfrica'],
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
      ['Unos decenios después, en 756, al-Ándalus se hace independiente como emirato', 'Unes dècades després, el 756, al-Andalus es fa independent com a emirat'],
      ['En 929 el emir de Córdoba se proclama califa', 'El 929 l’emir de Còrdova es proclama califa'],
      ['Los reinos cristianos avanzan y vencen en las Navas de Tolosa', 'Els regnes cristians avancen i vencen a les Navas de Tolosa'],
      ['En 1492 cae Granada, el último reino musulmán', 'El 1492 cau Granada, l’últim regne musulmà'],
    ],
    pistas: [
      ['Al-Ándalus deja de obedecer a un califa lejano', 'Al-Andalus deixa d’obeir un califa llunyà'],
      ['El emir de Córdoba se proclama jefe religioso y político', 'L’emir de Còrdova es proclama cap religiós i polític'],
      ['Una gran victoria cristiana en el siglo XIII', 'Una gran victòria cristiana en el segle XIII'],
      ['Cae el último reino musulmán de la Península', 'Cau l’últim regne musulmà de la Península'],
    ],
    intrusas: [[['Batalla de Trafalgar', 'Batalla de Trafalgar'], ['Trafalgar es de 1805, mucho después de al-Ándalus', 'Trafalgar és de 1805, molt després d’al-Andalus']]],
  },

  /* ── Historia y sociedad: Grecia y Egipto (5, con fechas) ── */
  {
    id: 'e12-grecia', familia: 'e12-antiguas', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en la antigua Grecia?', 'En quin orde va passar a l’antiga Grècia?'],
    pasos: [
      ['Civilización micénica', 'Civilització micènica', undefined, -1600],
      ['Primeros Juegos Olímpicos', 'Primers Jocs Olímpics', undefined, -776],
      ['Guerras médicas contra Persia', 'Guerres mèdiques contra Pèrsia', undefined, -490],
      ['Esplendor de Atenas', 'Esplendor d’Atenes', undefined, -450],
      ['Época helenística', 'Època hel·lenística', undefined, -323],
    ],
    uniones: [
      ['Tras los micénicos surgen las polis y, en 776 a. C., los Juegos', 'Després dels micènics sorgixen les polis i, el 776 aC, els Jocs'],
      ['Desde el 490 a. C., las polis griegas luchan contra Persia', 'Des del 490 aC, les polis gregues lluiten contra Pèrsia'],
      ['Tras vencer a Persia, Atenas vive su época de esplendor', 'Després de vèncer Pèrsia, Atenes viu la seua època d’esplendor'],
      ['Las conquistas macedonias extienden la cultura griega: empieza el helenismo', 'Les conquestes macedònies estenen la cultura grega: comença l’hel·lenisme'],
    ],
    pistas: [
      ['Unas competiciones deportivas en honor de los dioses', 'Unes competicions esportives en honor dels déus'],
      ['Las polis se enfrentan a un gran imperio de Asia', 'Les polis s’enfronten a un gran imperi d’Àsia'],
      ['Una polis vive su mejor época: democracia, teatro y templos', 'Una polis viu la seua millor època: democràcia, teatre i temples'],
      ['Un reino del norte lleva lo griego hasta la India', 'Un regne del nord porta el que és grec fins a l’Índia'],
    ],
    inicio: ['Empieza con los palacios de la Edad del Bronce', 'Comença amb els palaus de l’Edat del Bronze'],
    intrusas: [[['Gran Muralla china', 'Gran Muralla xinesa'], ['La Gran Muralla está en China, no en Grecia', 'La Gran Muralla és a la Xina, no a Grècia']]],
  },
  {
    id: 'e12-egipto', familia: 'e12-antiguas', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en el antiguo Egipto?', 'En quin orde va passar a l’antic Egipte?'],
    pasos: [
      ['Unificación de Egipto', 'Unificació d’Egipte', undefined, -3100],
      ['Grandes pirámides', 'Grans piràmides', undefined, -2550],
      ['Imperio Medio', 'Imperi Mitjà', undefined, -2050],
      ['Imperio Nuevo', 'Imperi Nou', undefined, -1550],
      ['Conquista romana', 'Conquesta romana', undefined, -30],
    ],
    uniones: [
      ['Unido el país, los faraones del Imperio Antiguo construyen grandes pirámides', 'Unit el país, els faraons de l’Imperi Antic construïxen grans piràmides'],
      ['Tras una época de crisis, el Imperio Medio vuelve a unir Egipto', 'Després d’una època de crisi, l’Imperi Mitjà torna a unir Egipte'],
      ['Tras otra crisis, el Imperio Nuevo conquista territorios fuera de Egipto', 'Després d’una altra crisi, l’Imperi Nou conquerix territoris fora d’Egipte'],
      ['En el 30 a. C., Egipto, debilitado, acaba como provincia de Roma', 'El 30 aC, Egipte, afeblit, acaba com a província de Roma'],
    ],
    pistas: [
      ['Los faraones se hacen enterrar en tumbas gigantes', 'Els faraons es fan soterrar en tombes gegants'],
      ['Egipto se vuelve a unir tras una crisis', 'Egipte es torna a unir després d’una crisi'],
      ['Egipto vive su época de mayor poder fuera de sus fronteras', 'Egipte viu la seua època de més poder fora de les seues fronteres'],
      ['Un imperio de Italia se queda con Egipto', 'Un imperi d’Itàlia es queda Egipte'],
    ],
    inicio: ['Empieza cuando el Alto y el Bajo Egipto forman un solo reino', 'Comença quan l’Alt i el Baix Egipte formen un sol regne'],
    intrusas: [[['Juegos Olímpicos', 'Jocs Olímpics'], ['Los Juegos Olímpicos nacieron en Grecia, no en Egipto', 'Els Jocs Olímpics van nàixer a Grècia, no a Egipte']]],
  },

  /* ── Historia y sociedad: los reinos cristianos en la Edad Media (6, con fechas; «Gran cadena») ── */
  {
    id: 'e12-aragon', familia: 'e12-medieval', tema: 'social', dificultad: 2,
    pregunta: ['La Corona de Aragón en la Edad Media: ¿en qué orden pasó?', 'La Corona d’Aragó en l’Edat Mitjana: en quin orde va passar?'],
    pasos: [
      ['Reino de Aragón', 'Regne d’Aragó', undefined, 1035],
      ['Unión con el condado de Barcelona', 'Unió amb el comtat de Barcelona', undefined, 1137],
      ['Conquista de Mallorca', 'Conquesta de Mallorca', undefined, 1229],
      ['Conquista de Valencia', 'Conquesta de València', undefined, 1238],
      ['Expansión hasta Sicilia', 'Expansió fins a Sicília', undefined, 1282],
      ['Compromiso de Caspe', 'Compromís de Casp', undefined, 1412],
    ],
    uniones: [
      ['En 1137 Aragón se une con el condado de Barcelona: nace la Corona', 'El 1137 Aragó s’unix amb el comtat de Barcelona: naix la Corona'],
      ['La Corona conquista Mallorca en 1229', 'La Corona conquerix Mallorca el 1229'],
      ['En 1238 conquista Valencia y crea el Reino de Valencia', 'El 1238 conquerix València i crea el Regne de València'],
      ['Desde los reinos de la costa, la Corona se expande hasta Sicilia', 'Des dels regnes de la costa, la Corona s’expandix fins a Sicília'],
      ['En 1412, sin heredero, se elige rey en Caspe', 'El 1412, sense hereu, s’elegix rei a Casp'],
    ],
    pistas: [
      ['Aragón se une con un condado de la costa', 'Aragó s’unix amb un comtat de la costa'],
      ['La Corona conquista unas islas del Mediterráneo', 'La Corona conquerix unes illes del Mediterrani'],
      ['Después, un reino musulmán al sur del Ebro', 'Després, un regne musulmà al sud de l’Ebre'],
      ['Barcos y mercaderes llegan a una gran isla de Italia', 'Vaixells i mercaders arriben a una gran illa d’Itàlia'],
      ['Sin heredero, unos compromisarios eligen al nuevo rey', 'Sense hereu, uns compromissaris elegixen el nou rei'],
    ],
    inicio: ['Empieza con un reino pequeño de los Pirineos', 'Comença amb un regne xicotet dels Pirineus'],
    intrusas: [[['Revolución francesa', 'Revolució francesa'], ['La Revolución francesa es de 1789, en la Edad Contemporánea', 'La Revolució francesa és de 1789, en l’Edat Contemporània']]],
  },
  {
    id: 'e12-castilla', familia: 'e12-medieval', tema: 'social', dificultad: 2,
    pregunta: ['De Asturias a la Corona de Castilla: ¿en qué orden pasó?', 'D’Astúries a la Corona de Castella: en quin orde va passar?'],
    pasos: [
      ['Reino de Asturias', 'Regne d’Astúries', undefined, 718],
      ['Reino de León', 'Regne de Lleó', undefined, 910],
      ['Reino de Castilla', 'Regne de Castella', undefined, 1065],
      ['Conquista de Toledo', 'Conquesta de Toledo', undefined, 1085],
      ['Victoria de las Navas de Tolosa', 'Victòria de les Navas de Tolosa', undefined, 1212],
      ['Unión de Castilla y León', 'Unió de Castella i Lleó', undefined, 1230],
    ],
    uniones: [
      ['El reino de Asturias crece y lleva su capital a León', 'El regne d’Astúries creix i porta la capital a Lleó'],
      ['De las tierras de León nace un nuevo reino, Castilla', 'De les terres de Lleó naix un nou regne, Castella'],
      ['En 1085 Castilla conquista Toledo, una gran ciudad de al-Ándalus', 'El 1085 Castella conquerix Toledo, una gran ciutat d’al-Andalus'],
      ['En 1212 los reinos cristianos vencen en las Navas de Tolosa', 'El 1212 els regnes cristians vencen a les Navas de Tolosa'],
      ['En 1230 Castilla y León se unen para siempre', 'El 1230 Castella i Lleó s’unixen per sempre'],
    ],
    pistas: [
      ['La capital se traslada a una ciudad más al sur', 'La capital es trasllada a una ciutat més al sud'],
      ['Un condado del reino se convierte en reino', 'Un comtat del regne es convertix en regne'],
      ['Castilla conquista la antigua capital visigoda', 'Castella conquerix l’antiga capital visigoda'],
      ['Una gran victoria cristiana en el sur de la Península', 'Una gran victòria cristiana al sud de la Península'],
      ['Los dos reinos del oeste se juntan', 'Els dos regnes de l’oest s’ajunten'],
    ],
    inicio: ['Empieza con un reino pequeño de las montañas del norte', 'Comença amb un regne xicotet de les muntanyes del nord'],
    intrusas: [[['Fundación de Roma', 'Fundació de Roma'], ['Roma se fundó en el 753 a. C., en la Edad Antigua', 'Roma es va fundar el 753 aC, en l’Edat Antiga']]],
  },
]);
