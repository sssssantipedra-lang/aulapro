/**
 * «Efecto dominó», 5.º y 6.º de Primaria (Ciencias de la Naturaleza y Ciencias Sociales, RD 157/2022, tercer ciclo):
 * 5 fichas (la «Gran cadena», 6) y una intrusa. Los recorridos del cuerpo (digestión, vista, respiración, oído y la
 * circulación), las plantas, la técnica, el método científico con dos experimentos, la historia de la Península, la
 * Edad Moderna y los inventos, cómo funciona la democracia y los tres sectores (del campo a la tienda). Castellano y
 * valenciano de la AVL.
 */
import { cadenasDe, type TextoDoble } from './cadenasTipos';

/** Lo mismo en los dos experimentos del método científico: lo que se aprende es el método. */
const METODO_UNIONES: readonly TextoDoble[] = [
  ['Lo que observamos nos lleva a hacernos una pregunta', 'El que observem ens porta a fer-nos una pregunta'],
  ['Respondemos con una hipótesis que habrá que comprobar', 'Responem amb una hipòtesi que caldrà comprovar'],
  ['Para comprobarla, diseñamos un experimento', 'Per a comprovar-la, dissenyem un experiment'],
  ['El resultado del experimento nos da la conclusión', 'El resultat de l’experiment ens dona la conclusió'],
];
const METODO_PISTAS: readonly TextoDoble[] = [
  ['Después de observar, nos preguntamos por qué pasa', 'Després d’observar, ens preguntem per què passa'],
  ['Damos una posible respuesta antes de comprobarla', 'Donem una possible resposta abans de comprovar-la'],
  ['Hacemos una prueba para ver si es cierta', 'Fem una prova per a veure si és certa'],
  ['Miramos el resultado y decidimos', 'Mirem el resultat i decidim'],
];
const METODO_INICIO: TextoDoble = ['Todo empieza por fijarse en algo que pasa', 'Tot comença per fixar-se en una cosa que passa'];
const OPINION: TextoDoble = ['Es una opinión: no se puede comprobar con un experimento', 'És una opinió: no es pot comprovar amb un experiment'];

export const CADENAS_P56 = cadenasDe('p56', [
  /* ── Naturaleza: recorridos por el cuerpo (5) ── */
  {
    id: 'p56-digestion', familia: 'p56-recorridos', tema: 'natural', dificultad: 2,
    pregunta: ['¿Qué recorrido hace el alimento?', 'Quin recorregut fa l’aliment?'],
    pasos: [['Boca', 'Boca'], ['Esófago', 'Esòfag'], ['Estómago', 'Estómac', 'cue-estomago'], ['Intestino delgado', 'Intestí prim'], ['Intestino grueso', 'Intestí gros']],
    uniones: [
      ['En la boca se mastica y se traga el bolo alimenticio', 'A la boca es mastega i s’engolix el bol alimentari'],
      ['El esófago empuja el bolo hasta el estómago', 'L’esòfag empeny el bol fins a l’estómac'],
      ['Del estómago, el quimo pasa al intestino delgado', 'De l’estómac, el quim passa a l’intestí prim'],
      ['Lo que no se absorbe pasa al intestino grueso', 'El que no s’absorbix passa a l’intestí gros'],
    ],
    pistas: [
      ['Un tubo lleva lo que tragamos hacia abajo', 'Un tub porta el que engolim cap avall'],
      ['El tubo acaba en una bolsa donde se mezcla con jugos', 'El tub acaba en una bossa on es mescla amb sucs'],
      ['Después, un tubo muy largo absorbe los nutrientes', 'Després, un tub molt llarg absorbix els nutrients'],
      ['Lo que sobra va a un tubo más ancho', 'El que sobra va a un tub més ample'],
    ],
    intrusas: [[['Tráquea', 'Tràquea'], ['La tráquea lleva aire a los pulmones, no alimento', 'La tràquea porta aire als pulmons, no aliment']]],
  },
  {
    id: 'p56-vision', familia: 'p56-recorridos', tema: 'natural', dificultad: 2,
    pregunta: ['¿Qué recorrido hace la luz para que veamos?', 'Quin recorregut fa la llum perquè vegem?'],
    pasos: [['Pupila', 'Pupil·la', 'cue-ojo'], ['Cristalino', 'Cristal·lí'], ['Retina', 'Retina'], ['Nervio óptico', 'Nervi òptic'], ['Cerebro', 'Cervell', 'cue-cerebro']],
    uniones: [
      ['La luz entra por la pupila y llega al cristalino', 'La llum entra per la pupil·la i arriba al cristal·lí'],
      ['El cristalino enfoca la imagen sobre la retina', 'El cristal·lí enfoca la imatge sobre la retina'],
      ['La retina convierte la luz en impulsos nerviosos', 'La retina convertix la llum en impulsos nerviosos'],
      ['El nervio óptico lleva los impulsos al cerebro', 'El nervi òptic porta els impulsos al cervell'],
    ],
    pistas: [
      ['Detrás del agujero, una lente enfoca la luz', 'Darrere del forat, una lent enfoca la llum'],
      ['La imagen se forma al fondo del ojo', 'La imatge es forma al fons de l’ull'],
      ['Un nervio sale del ojo con la información', 'Un nervi ix de l’ull amb la informació'],
      ['La información llega a donde se entiende lo que vemos', 'La informació arriba on s’entén el que veiem'],
    ],
    inicio: ['Empieza por el agujero negro del centro del ojo', 'Comença pel forat negre del centre de l’ull'],
    intrusas: [[['Tímpano', 'Timpà'], ['El tímpano está en el oído: vibra con el sonido', 'El timpà és a l’orella: vibra amb el so']]],
  },

  /* ── Naturaleza: el aire y el sonido (6, «Gran cadena») ── */
  {
    id: 'p56-respiracion', familia: 'p56-recorridos6', tema: 'natural', dificultad: 2,
    pregunta: ['¿Qué recorrido hace el aire que respiramos?', 'Quin recorregut fa l’aire que respirem?'],
    pasos: [['Nariz', 'Nas', 'cue-nariz'], ['Faringe', 'Faringe'], ['Laringe', 'Laringe'], ['Tráquea', 'Tràquea'], ['Bronquios', 'Bronquis'], ['Pulmones', 'Pulmons', 'cue-pulmones']],
    uniones: [
      ['El aire entra por la nariz y pasa a la faringe', 'L’aire entra pel nas i passa a la faringe'],
      ['De la faringe, el aire pasa a la laringe', 'De la faringe, l’aire passa a la laringe'],
      ['De la laringe, donde se produce la voz, baja a la tráquea', 'De la laringe, on es produïx la veu, baixa a la tràquea'],
      ['La tráquea se divide en dos bronquios', 'La tràquea es dividix en dos bronquis'],
      ['Los bronquios se ramifican dentro de los pulmones', 'Els bronquis es ramifiquen dins dels pulmons'],
    ],
    pistas: [
      ['Detrás de la nariz hay un conducto que también usa la comida', 'Darrere del nas hi ha un conducte que també usa el menjar'],
      ['Después, el conducto donde están las cuerdas vocales', 'Després, el conducte on hi ha les cordes vocals'],
      ['Luego un tubo con anillos baja por el cuello', 'Després un tub amb anells baixa pel coll'],
      ['El tubo se divide en dos ramas', 'El tub es dividix en dues branques'],
      ['Las ramas acaban dentro de los órganos de la respiración', 'Les branques acaben dins dels òrgans de la respiració'],
    ],
    intrusas: [[['Esófago', 'Esòfag'], ['El esófago lleva el alimento al estómago, no el aire', 'L’esòfag porta l’aliment a l’estómac, no l’aire']]],
  },
  {
    id: 'p56-audicion', familia: 'p56-recorridos6', tema: 'natural', dificultad: 2,
    pregunta: ['¿Qué recorrido hace el sonido para que oigamos?', 'Quin recorregut fa el so perquè sentim?'],
    pasos: [['Pabellón auditivo', 'Pavelló auditiu', 'cue-oreja'], ['Conducto auditivo', 'Conducte auditiu'], ['Tímpano', 'Timpà'], ['Huesecillos', 'Ossets'], ['Caracol', 'Cargol'], ['Nervio auditivo', 'Nervi auditiu']],
    uniones: [
      ['El pabellón recoge el sonido y lo lleva al conducto', 'El pavelló arreplega el so i el porta al conducte'],
      ['El sonido recorre el conducto y hace vibrar el tímpano', 'El so recorre el conducte i fa vibrar el timpà'],
      ['El tímpano mueve los huesecillos', 'El timpà mou els ossets'],
      ['Los huesecillos pasan la vibración al caracol', 'Els ossets passen la vibració al cargol'],
      ['El caracol envía impulsos por el nervio auditivo', 'El cargol envia impulsos pel nervi auditiu'],
    ],
    pistas: [
      ['El sonido entra por un tubo hacia dentro de la cabeza', 'El so entra per un tub cap a dins del cap'],
      ['Al final del tubo hay una membrana que vibra', 'Al final del tub hi ha una membrana que vibra'],
      ['La membrana mueve unos huesos diminutos', 'La membrana mou uns ossos diminuts'],
      ['Los huesos mueven un líquido dentro de un tubo enrollado', 'Els ossos mouen un líquid dins d’un tub enrotllat'],
      ['Un nervio lleva el mensaje al cerebro', 'Un nervi porta el missatge al cervell'],
    ],
    intrusas: [[['Retina', 'Retina'], ['La retina está en el ojo: recibe la luz, no el sonido', 'La retina és a l’ull: rep la llum, no el so']]],
  },

  /* ── Naturaleza: la circulación (5): cada circuito del ventrículo que lo empieza a la aurícula donde acaba ── */
  {
    id: 'p56-circ-general', familia: 'p56-circulacion', tema: 'natural', dificultad: 3,
    pregunta: ['La circulación general: ¿por dónde va la sangre?', 'La circulació general: per on va la sang?'],
    pasos: [
      ['Ventrículo izquierdo', 'Ventricle esquerre', 'cue-corazon'],
      ['Arteria aorta', 'Artèria aorta'],
      ['Órganos del cuerpo', 'Òrgans del cos'],
      ['Venas cavas', 'Venes caves'],
      ['Aurícula derecha', 'Aurícula dreta'],
    ],
    uniones: [
      ['El ventrículo izquierdo impulsa la sangre a la arteria aorta', 'El ventricle esquerre impulsa la sang a l’artèria aorta'],
      ['La aorta se ramifica y lleva oxígeno a todos los órganos', 'L’aorta es ramifica i porta oxigen a tots els òrgans'],
      ['La sangre con poco oxígeno vuelve por las venas cavas', 'La sang amb poc oxigen torna per les venes caves'],
      ['Las venas cavas llegan a la aurícula derecha', 'Les venes caves arriben a l’aurícula dreta'],
    ],
    pistas: [
      ['La sangre sale del corazón por la arteria más grande', 'La sang ix del cor per l’artèria més gran'],
      ['La arteria reparte la sangre por todo el cuerpo', 'L’artèria repartix la sang per tot el cos'],
      ['Con poco oxígeno, la sangre vuelve por venas grandes', 'Amb poc oxigen, la sang torna per venes grans'],
      ['Las venas llevan la sangre a una cavidad de arriba del corazón', 'Les venes porten la sang a una cavitat de dalt del cor'],
    ],
    inicio: ['Empieza en la cavidad del corazón que envía la sangre a todo el cuerpo', 'Comença en la cavitat del cor que envia la sang a tot el cos'],
    intrusas: [[['Tráquea', 'Tràquea'], ['Por la tráquea pasa aire, no sangre', 'Per la tràquea passa aire, no sang']]],
  },
  {
    id: 'p56-circ-pulmonar', familia: 'p56-circulacion', tema: 'natural', dificultad: 3,
    pregunta: ['La circulación pulmonar: ¿por dónde va la sangre?', 'La circulació pulmonar: per on va la sang?'],
    pasos: [
      ['Ventrículo derecho', 'Ventricle dret', 'cue-corazon'],
      ['Arterias pulmonares', 'Artèries pulmonars'],
      ['Pulmones', 'Pulmons', 'cue-pulmones'],
      ['Venas pulmonares', 'Venes pulmonars'],
      ['Aurícula izquierda', 'Aurícula esquerra'],
    ],
    uniones: [
      ['El ventrículo derecho impulsa la sangre a las arterias pulmonares', 'El ventricle dret impulsa la sang a les artèries pulmonars'],
      ['Las arterias pulmonares llevan la sangre a los pulmones', 'Les artèries pulmonars porten la sang als pulmons'],
      ['En los pulmones la sangre deja dióxido de carbono y toma oxígeno', 'Als pulmons la sang deixa diòxid de carboni i agafa oxigen'],
      ['Las venas pulmonares llevan la sangre a la aurícula izquierda', 'Les venes pulmonars porten la sang a l’aurícula esquerra'],
    ],
    pistas: [
      ['La sangre sale del corazón por unas arterias hacia el pecho', 'La sang ix del cor per unes artèries cap al pit'],
      ['Las arterias llegan a los órganos donde respiramos', 'Les artèries arriben als òrgans on respirem'],
      ['Con oxígeno, la sangre vuelve por unas venas', 'Amb oxigen, la sang torna per unes venes'],
      ['Las venas entran en una cavidad de arriba del corazón', 'Les venes entren en una cavitat de dalt del cor'],
    ],
    inicio: ['Empieza en la cavidad del corazón que envía la sangre a los pulmones', 'Comença en la cavitat del cor que envia la sang als pulmons'],
    intrusas: [[['Esófago', 'Esòfag'], ['Por el esófago pasa el alimento, no la sangre', 'Per l’esòfag passa l’aliment, no la sang']]],
  },

  /* ── Naturaleza: las plantas (5) ── */
  {
    id: 'p56-reproduccion', familia: 'p56-plantas', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo se reproduce una planta con flor?', 'Com es reproduïx una planta amb flor?'],
    pasos: [['Polinización', 'Pol·linització', 'ani-abeja'], ['Fecundación', 'Fecundació', 'nat-flor'], ['Semilla y fruto', 'Llavor i fruit', 'com-manzana'], ['Dispersión', 'Dispersió', 'nat-viento'], ['Germinación', 'Germinació', 'nat-germinacion']],
    uniones: [
      ['El polen llega al pistilo y fecunda el óvulo', 'El pol·len arriba al pistil i fecunda l’òvul'],
      ['El óvulo fecundado forma la semilla, y el ovario, el fruto', 'L’òvul fecundat forma la llavor, i l’ovari, el fruit'],
      ['El viento o los animales llevan las semillas lejos', 'El vent o els animals porten les llavors lluny'],
      ['En buena tierra, la semilla germina y nace otra planta', 'En bona terra, la llavor germina i naix una altra planta'],
    ],
    pistas: [
      ['Cuando el polen llega al pistilo, se une con el óvulo', 'Quan el pol·len arriba al pistil, s’unix amb l’òvul'],
      ['El óvulo se convierte en algo que guarda una planta nueva', 'L’òvul es convertix en una cosa que guarda una planta nova'],
      ['Las semillas viajan lejos de la planta madre', 'Les llavors viatgen lluny de la planta mare'],
      ['La semilla, con agua, empieza a crecer', 'La llavor, amb aigua, comença a créixer'],
    ],
    inicio: ['Empieza cuando un insecto o el viento lleva el polen', 'Comença quan un insecte o el vent porta el pol·len'],
    intrusas: [[['Fotosíntesis', 'Fotosíntesi'], ['La fotosíntesis es cómo se alimenta la planta, no cómo se reproduce', 'La fotosíntesi és com s’alimenta la planta, no com es reproduïx']]],
  },
  {
    id: 'p56-nutricion', familia: 'p56-plantas', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo se alimenta una planta?', 'Com s’alimenta una planta?'],
    pasos: [
      ['La raíz absorbe agua y sales', 'L’arrel absorbix aigua i sals'],
      ['La savia bruta sube por el tallo', 'La saba bruta puja per la tija'],
      ['Fotosíntesis en las hojas', 'Fotosíntesi en les fulles', 'nat-sol'],
      ['Se forma la savia elaborada', 'Es forma la saba elaborada'],
      ['Alimento para toda la planta', 'Aliment per a tota la planta', 'nat-arbol'],
    ],
    uniones: [
      ['El agua y las sales absorbidas forman la savia bruta', 'L’aigua i les sals absorbides formen la saba bruta'],
      ['La savia bruta llega hasta las hojas', 'La saba bruta arriba fins a les fulles'],
      ['Con la luz del sol, las hojas fabrican su alimento', 'Amb la llum del sol, les fulles fabriquen el seu aliment'],
      ['La savia elaborada reparte el alimento por toda la planta', 'La saba elaborada repartix l’aliment per tota la planta'],
    ],
    pistas: [
      ['Lo absorbido sube por dentro de la planta', 'El que s’absorbix puja per dins de la planta'],
      ['Arriba, la luz ayuda a fabricar alimento', 'Dalt, la llum ajuda a fabricar aliment'],
      ['El alimento fabricado forma una savia nueva', 'L’aliment fabricat forma una saba nova'],
      ['Esa savia lleva el alimento por toda la planta', 'Eixa saba porta l’aliment per tota la planta'],
    ],
    intrusas: [[['Polinización', 'Pol·linització'], ['La polinización sirve para reproducirse, no para alimentarse', 'La pol·linització servix per a reproduir-se, no per a alimentar-se']]],
  },

  /* ── Naturaleza: la técnica (5) ── */
  {
    id: 'p56-potable', familia: 'p56-tecnica', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo llega el agua potable al grifo?', 'Com arriba l’aigua potable a l’aixeta?'],
    pasos: [
      ['Captación en el embalse', 'Captació a l’embassament'],
      ['Decantación', 'Decantació'],
      ['Filtración', 'Filtració'],
      ['Desinfección', 'Desinfecció'],
      ['Distribución al grifo', 'Distribució a l’aixeta', 'hog-grifo'],
    ],
    uniones: [
      ['El agua del embalse llega a la planta y reposa en balsas', 'L’aigua de l’embassament arriba a la planta i reposa en basses'],
      ['Cuando la tierra se ha depositado en el fondo, el agua pasa por filtros', 'Quan la terra s’ha dipositat al fons, l’aigua passa per filtres'],
      ['Ya limpia, se le añade cloro para matar los microbios', 'Ja neta, s’hi afig clor per a matar els microbis'],
      ['Por las tuberías, el agua potable llega a cada grifo', 'Per les canonades, l’aigua potable arriba a cada aixeta'],
    ],
    pistas: [
      ['El agua reposa para que la tierra caiga al fondo', 'L’aigua reposa perquè la terra caiga al fons'],
      ['Después pasa por capas de arena que retienen la suciedad', 'Després passa per capes d’arena que retenen la brutícia'],
      ['Ya limpia, hay que matar los microbios', 'Ja neta, cal matar els microbis'],
      ['Al final viaja por tuberías hasta las casas', 'Al final viatja per canonades fins a les cases'],
    ],
    intrusas: [[['Depuración del agua usada', 'Depuració de l’aigua usada'], ['La depuradora limpia el agua sucia antes de devolverla al río', 'La depuradora neteja l’aigua bruta abans de tornar-la al riu']]],
  },
  {
    id: 'p56-eolica', familia: 'p56-tecnica', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo se produce electricidad con el viento?', 'Com es produïx electricitat amb el vent?'],
    pasos: [
      ['Sopla el viento', 'Bufa el vent', 'nat-viento'],
      ['Giran las aspas', 'Giren les pales', 'cie-renovables'],
      ['El generador produce electricidad', 'El generador produïx electricitat'],
      ['Los cables la transportan', 'Els cables la transporten'],
      ['Se enciende la luz en casa', 'S’encén la llum a casa', 'hog-lampara'],
    ],
    uniones: [
      ['El viento empuja las aspas del aerogenerador', 'El vent empeny les pales de l’aerogenerador'],
      ['Las aspas hacen girar el generador', 'Les pales fan girar el generador'],
      ['La electricidad sale del generador por los cables', 'L’electricitat ix del generador pels cables'],
      ['Los cables llevan la electricidad hasta las casas', 'Els cables porten l’electricitat fins a les cases'],
    ],
    pistas: [
      ['El aire en movimiento hace girar algo', 'L’aire en moviment fa girar alguna cosa'],
      ['El giro mueve una máquina que produce electricidad', 'El gir mou una màquina que produïx electricitat'],
      ['La electricidad viaja por la red', 'L’electricitat viatja per la xarxa'],
      ['Al final se puede usar en casa', 'Al final es pot usar a casa'],
    ],
    intrusas: [[['Se quema carbón', 'Es crema carbó'], ['Quemar carbón es de una central térmica, no del viento', 'Cremar carbó és d’una central tèrmica, no del vent']]],
  },

  /* ── Naturaleza: el método científico, en dos experimentos (5) ── */
  {
    id: 'p56-metodo-luz', familia: 'p56-metodo', tema: 'natural', dificultad: 2,
    pregunta: ['Investigamos: ¿las plantas buscan la luz?', 'Investiguem: les plantes busquen la llum?'],
    pasos: [
      ['La planta se tuerce hacia la ventana', 'La planta s’inclina cap a la finestra'],
      ['¿Busca la luz?', 'Busca la llum?'],
      ['Creo que crece hacia la luz', 'Crec que creix cap a la llum'],
      ['Caja con un agujero de luz', 'Caixa amb un forat de llum'],
      ['Crece hacia el agujero: busca la luz', 'Creix cap al forat: busca la llum'],
    ],
    uniones: METODO_UNIONES,
    pistas: METODO_PISTAS,
    inicio: METODO_INICIO,
    intrusas: [[['Me gusta más la planta grande', 'M’agrada més la planta gran'], OPINION]],
  },
  {
    id: 'p56-metodo-sal', familia: 'p56-metodo', tema: 'natural', dificultad: 2,
    pregunta: ['Investigamos: ¿la sal derrite el hielo?', 'Investiguem: la sal fon el gel?'],
    pasos: [
      ['En invierno echan sal en la carretera', 'A l’hivern tiren sal a la carretera'],
      ['¿La sal derrite el hielo?', 'La sal fon el gel?'],
      ['Creo que lo derrite más deprisa', 'Crec que el fon més de pressa'],
      ['Dos cubitos, uno con sal', 'Dos glaçons, un amb sal'],
      ['El de sal se derrite antes', 'El de sal es fon abans'],
    ],
    uniones: METODO_UNIONES,
    pistas: METODO_PISTAS,
    inicio: METODO_INICIO,
    intrusas: [[['Prefiero la sal al azúcar', 'Preferisc la sal al sucre'], OPINION]],
  },

  /* ── Historia y sociedad: la historia de la Península (5) ── */
  {
    id: 'p56-espana', familia: 'p56-historia', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en la historia de España?', 'En quin orde va passar en la història d’Espanya?'],
    pasos: [
      ['Hispania romana', 'Hispània romana', 'his-romano', -218],
      ['Reino visigodo', 'Regne visigot', 'his-corona', 507],
      ['Al-Ándalus', 'Al-Andalus', 'his-anfora', 711],
      ['Reyes Católicos', 'Reis Catòlics', 'his-carabela', 1492],
      ['Constitución', 'Constitució', 'his-pergamino', 1978],
    ],
    uniones: [
      ['Tras los romanos, los visigodos forman un reino', 'Després dels romans, els visigots formen un regne'],
      ['En 711 llegan los musulmanes y nace al-Ándalus', 'El 711 arriben els musulmans i naix al-Andalus'],
      ['En 1492 los Reyes Católicos toman Granada', 'El 1492 els Reis Catòlics prenen Granada'],
      ['Siglos después, en 1978, se aprueba la Constitución', 'Segles després, el 1978, s’aprova la Constitució'],
    ],
    pistas: [
      ['Cae Roma y llega un pueblo germánico', 'Cau Roma i arriba un poble germànic'],
      ['Llegan desde el norte de África en el siglo VIII', 'Arriben des del nord d’Àfrica en el segle VIII'],
      ['Unos reyes unen sus reinos y acaba al-Ándalus', 'Uns reis unixen els seus regnes i acaba al-Andalus'],
      ['Mucho después, una ley de todos para vivir en democracia', 'Molt després, una llei de tots per a viure en democràcia'],
    ],
    intrusas: [[['Pirámides de Egipto', 'Piràmides d’Egipte'], ['Las pirámides son de Egipto, no de la historia de España', 'Les piràmides són d’Egipte, no de la història d’Espanya']]],
  },
  {
    id: 'p56-peninsula', familia: 'p56-historia', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden pasó en la Península, de la Prehistoria a Roma?', 'En quin orde va passar a la Península, de la Prehistòria a Roma?'],
    pasos: [
      ['Pinturas de Altamira', 'Pintures d’Altamira', 'nat-cueva', -15000],
      ['Primeros agricultores', 'Primers agricultors', 'pro-agricultor', -5500],
      ['Herramientas de metal', 'Ferramentes de metall', undefined, -3000],
      ['Íberos y celtas', 'Ibers i celtes', 'his-anfora', -600],
      ['Llegada de los romanos', 'Arribada dels romans', 'his-romano', -218],
    ],
    uniones: [
      ['Tras los cazadores del Paleolítico llegan los agricultores del Neolítico', 'Després dels caçadors del Paleolític arriben els agricultors del Neolític'],
      ['Aprenden a fundir metales: empieza la Edad de los Metales', 'Aprenen a fondre metalls: comença l’Edat dels Metalls'],
      ['En la Edad del Hierro viven aquí íberos y celtas', 'En l’Edat del Ferro viuen ací ibers i celtes'],
      ['En 218 a. C. los romanos llegan a la Península', 'El 218 aC els romans arriben a la Península'],
    ],
    pistas: [
      ['Después de cazar, aprenden a cultivar', 'Després de caçar, aprenen a conrear'],
      ['Después aprenden a trabajar el cobre y el bronce', 'Després aprenen a treballar el coure i el bronze'],
      ['Pueblos que vivían aquí antes de Roma', 'Pobles que vivien ací abans de Roma'],
      ['Por último llega un imperio desde Italia', 'Finalment arriba un imperi des d’Itàlia'],
    ],
    intrusas: [[['Castillos medievales', 'Castells medievals'], ['Los castillos son de la Edad Media, después de los romanos', 'Els castells són de l’Edat Mitjana, després dels romans']]],
  },

  /* ── Historia y sociedad: la democracia (5) ── */
  {
    id: 'p56-ley', familia: 'p56-democracia', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo se hace una ley?', 'Com es fa una llei?'],
    pasos: [
      ['Se propone la ley', 'Es proposa la llei'],
      ['El Congreso la debate y la vota', 'El Congrés la debat i la vota'],
      ['El Senado la revisa', 'El Senat la revisa'],
      ['El Rey la sanciona', 'El Rei la sanciona', 'his-corona'],
      ['Se publica en el BOE', 'Es publica en el BOE', 'obj-periodico'],
    ],
    uniones: [
      ['El Gobierno o los grupos del Congreso presentan la propuesta', 'El Govern o els grups del Congrés presenten la proposta'],
      ['Aprobada en el Congreso, pasa al Senado', 'Aprovada en el Congrés, passa al Senat'],
      ['Cuando las Cortes la aprueban, el Rey la sanciona', 'Quan les Corts l’aproven, el Rei la sanciona'],
      ['Para que todos la conozcan, se publica en el BOE', 'Perquè tots la coneguen, es publica en el BOE'],
    ],
    pistas: [
      ['Los diputados hablan de la propuesta y votan', 'Els diputats parlen de la proposta i voten'],
      ['La otra cámara de las Cortes la revisa', 'L’altra cambra de les Corts la revisa'],
      ['El jefe del Estado la firma', 'El cap de l’Estat la signa'],
      ['Al final se publica para que todos la conozcan', 'Al final es publica perquè tots la coneguen'],
    ],
    inicio: ['Primero alguien tiene que proponer la ley', 'Primer algú ha de proposar la llei'],
    intrusas: [[['Los jueces la escriben', 'Els jutges l’escriuen'], ['Los jueces aplican las leyes, no las hacen', 'Els jutges apliquen les lleis, no les fan']]],
  },
  {
    id: 'p56-elecciones', familia: 'p56-democracia', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo se elige un Gobierno?', 'Com s’elegix un Govern?'],
    pasos: [
      ['Se convocan elecciones', 'Es convoquen eleccions'],
      ['Campaña electoral', 'Campanya electoral'],
      ['La ciudadanía vota', 'La ciutadania vota'],
      ['Recuento de votos', 'Recompte de vots'],
      ['El Congreso elige al presidente', 'El Congrés elegix el president'],
    ],
    uniones: [
      ['Convocadas las elecciones, los partidos presentan sus propuestas', 'Convocades les eleccions, els partits presenten les seues propostes'],
      ['Después de la campaña, la ciudadanía vota', 'Després de la campanya, la ciutadania vota'],
      ['Al cerrar los colegios electorales, se cuentan los votos', 'En tancar els col·legis electorals, es compten els vots'],
      ['Los diputados elegidos votan al presidente del Gobierno', 'Els diputats elegits voten el president del Govern'],
    ],
    pistas: [
      ['Los partidos explican lo que quieren hacer', 'Els partits expliquen el que volen fer'],
      ['La gente mayor de 18 años va a las urnas', 'La gent major de 18 anys va a les urnes'],
      ['Se cuenta cuántas papeletas tiene cada partido', 'Es compta quantes paperetes té cada partit'],
      ['Los diputados eligen quién gobierna', 'Els diputats elegixen qui governa'],
    ],
    intrusas: [[['El Rey elige a los diputados', 'El Rei elegix els diputats'], ['Los diputados los elige la ciudadanía con su voto', 'Els diputats els elegix la ciutadania amb el seu vot']]],
  },

  /* ── Historia y sociedad: la Edad Moderna y los inventos (5) ── */
  {
    id: 'p56-moderna', familia: 'p56-tiempos', tema: 'social', dificultad: 2,
    pregunta: ['La Edad Moderna en España: ¿en qué orden pasó?', 'L’Edat Moderna a Espanya: en quin orde va passar?'],
    pasos: [
      ['Llegada a América', 'Arribada a Amèrica', 'his-carabela', 1492],
      ['Primera vuelta al mundo', 'Primera volta al món', '🌍', 1522],
      ['Batalla de Lepanto', 'Batalla de Lepant', '⚓', 1571],
      ['Expulsión de los moriscos', 'Expulsió dels moriscos', undefined, 1609],
      ['Decretos de Nueva Planta', 'Decrets de Nova Planta', 'his-pergamino', 1707],
    ],
    uniones: [
      ['Tras llegar a América, una expedición da la vuelta al mundo en 1522', 'Després d’arribar a Amèrica, una expedició fa la volta al món el 1522'],
      ['Con su imperio, la Monarquía Hispánica lucha por el Mediterráneo en 1571', 'Amb el seu imperi, la Monarquia Hispànica lluita pel Mediterrani el 1571'],
      ['En 1609 se expulsa a los moriscos, descendientes de los musulmanes', 'El 1609 s’expulsa els moriscos, descendents dels musulmans'],
      ['Tras una guerra por el trono, en 1707 se suprimen los fueros valencianos', 'Després d’una guerra pel tron, el 1707 se suprimixen els furs valencians'],
    ],
    pistas: [
      ['Unos barcos rodean la Tierra por primera vez', 'Uns vaixells rodegen la Terra per primera vegada'],
      ['Una gran batalla en el mar contra el Imperio otomano', 'Una gran batalla en la mar contra l’Imperi otomà'],
      ['Obligan a marcharse a los descendientes de los musulmanes', 'Obliguen a anar-se’n els descendents dels musulmans'],
      ['Una nueva dinastía cambia las leyes de los reinos', 'Una nova dinastia canvia les lleis dels regnes'],
    ],
    inicio: ['Empieza cuando unos barcos cruzan el océano Atlántico', 'Comença quan uns vaixells creuen l’oceà Atlàntic'],
    intrusas: [[['Llegada de los romanos', 'Arribada dels romans'], ['Los romanos llegaron en el 218 a. C., mucho antes', 'Els romans van arribar el 218 aC, molt abans']]],
  },
  {
    id: 'p56-inventos', familia: 'p56-tiempos', tema: 'social', dificultad: 2,
    pregunta: ['Inventos que cambiaron la vida: ¿en qué orden llegaron?', 'Invents que van canviar la vida: en quin orde van arribar?'],
    pasos: [
      ['Imprenta', 'Impremta', 'his-imprenta', 1450],
      ['Máquina de vapor', 'Màquina de vapor', 'his-locomotora', 1769],
      ['Bombilla', 'Bombeta', 'hog-lampara', 1879],
      ['Avión', 'Avió', 'tra-avion', 1903],
      ['Internet', 'Internet', 'tec-ordenador', 1990],
    ],
    uniones: [
      ['Después de la imprenta, la máquina de vapor mueve fábricas y trenes', 'Després de la impremta, la màquina de vapor mou fàbriques i trens'],
      ['Con la electricidad llega la bombilla, que alumbra las casas', 'Amb l’electricitat arriba la bombeta, que il·lumina les cases'],
      ['A principios del siglo XX vuela el primer avión con motor', 'A principis del segle XX vola el primer avió amb motor'],
      ['A finales del siglo XX, internet une ordenadores de todo el mundo', 'A finals del segle XX, internet unix ordinadors de tot el món'],
    ],
    pistas: [
      ['Una máquina que funciona con carbón y agua caliente', 'Una màquina que funciona amb carbó i aigua calenta'],
      ['La electricidad da luz por la noche en las casas', 'L’electricitat dona llum de nit a les cases'],
      ['Por fin las personas pueden viajar por el aire con motor', 'Per fi les persones poden viatjar per l’aire amb motor'],
      ['Los ordenadores se conectan entre sí en todo el mundo', 'Els ordinadors es connecten entre ells en tot el món'],
    ],
    inicio: ['Empieza por una máquina que copia libros', 'Comença per una màquina que copia llibres'],
    intrusas: [[['La Luna', 'La Lluna'], ['La Luna no es un invento: es el satélite de la Tierra', 'La Lluna no és un invent: és el satèl·lit de la Terra']]],
  },

  /* ── Historia y sociedad: del campo a la tienda, por los tres sectores (6, «Gran cadena») ── */
  {
    id: 'p56-camiseta', familia: 'p56-sectores', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo llega una camiseta de algodón a la tienda?', 'Com arriba una samarreta de cotó a la botiga?'],
    pasos: [
      ['Se cultiva el algodón', 'Es conrea el cotó', '🌱'],
      ['Se hila el algodón', 'Es fila el cotó', '🧵'],
      ['Se teje la tela', 'Es teixix la tela', '🧶'],
      ['Se cose la camiseta', 'Es cus la samarreta', '👕'],
      ['Un camión la transporta', 'Un camió la transporta', 'tra-camion'],
      ['Se vende en la tienda', 'Es ven a la botiga', 'lug-tienda'],
    ],
    uniones: [
      ['El algodón recogido va a la fábrica: del sector primario al secundario', 'El cotó collit va a la fàbrica: del sector primari al secundari'],
      ['Con los hilos, las máquinas tejen la tela', 'Amb els fils, les màquines teixixen la tela'],
      ['Se corta la tela y se cose la camiseta', 'Es talla la tela i es cus la samarreta'],
      ['Las camisetas salen de la fábrica en camiones', 'Les samarretes ixen de la fàbrica en camions'],
      ['Llegan a la tienda, donde se venden: es el sector terciario', 'Arriben a la botiga, on es venen: és el sector terciari'],
    ],
    pistas: [
      ['En la fábrica, las fibras se retuercen hasta hacerlas largas', 'A la fàbrica, les fibres es retorcen fins a fer-les llargues'],
      ['Los hilos se cruzan una y otra vez', 'Els fils es creuen una vegada i una altra'],
      ['La tela se corta con forma de prenda', 'La tela es talla amb forma de peça de roba'],
      ['Hay que llevar la ropa de la fábrica a las ciudades', 'Cal portar la roba de la fàbrica a les ciutats'],
      ['Al final, alguien la compra', 'Al final, algú la compra'],
    ],
    inicio: ['Empieza en el campo, con una planta', 'Comença al camp, amb una planta'],
    intrusas: [[['Se ordeña la vaca', 'Es muny la vaca'], ['La leche no sirve para hacer una camiseta', 'La llet no servix per a fer una samarreta']]],
  },
  {
    id: 'p56-chocolate', familia: 'p56-sectores', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo llega una tableta de chocolate a la tienda?', 'Com arriba una tauleta de xocolate a la botiga?'],
    pasos: [
      ['Se recoge el cacao', 'Es cull el cacau', '🌳'],
      ['Se secan los granos', 'S’assequen els grans', '☀️'],
      ['Un barco los transporta', 'Un vaixell els transporta', '🚢'],
      ['Se tuestan y se muelen', 'Es torren i es molen', '🏭'],
      ['Se hace la tableta', 'Es fa la tauleta', '🍫'],
      ['Se vende en la tienda', 'Es ven a la botiga', 'lug-tienda'],
    ],
    uniones: [
      ['Los granos del fruto del cacao se dejan secar al sol', 'Els grans del fruit del cacau es deixen assecar al sol'],
      ['Los sacos de granos secos cruzan el mar en barco', 'Els sacs de grans secs creuen la mar en vaixell'],
      ['En la fábrica, los granos se tuestan y se muelen', 'A la fàbrica, els grans es torren i es molen'],
      ['La pasta de cacao, con azúcar, se convierte en tableta', 'La pasta de cacau, amb sucre, es convertix en tauleta'],
      ['Las tabletas llegan a la tienda: es el sector terciario', 'Les tauletes arriben a la botiga: és el sector terciari'],
    ],
    pistas: [
      ['Los granos húmedos tienen que perder el agua', 'Els grans humits han de perdre l’aigua'],
      ['El cacao viene de lejos, al otro lado del océano', 'El cacau ve de lluny, a l’altra banda de l’oceà'],
      ['En la fábrica se calientan y se hacen polvo', 'A la fàbrica s’escalfen i es fan pols'],
      ['Con azúcar, la pasta toma su forma final', 'Amb sucre, la pasta pren la seua forma final'],
      ['Al final, alguien la compra', 'Al final, algú la compra'],
    ],
    inicio: ['Empieza en una plantación, con el fruto de un árbol', 'Comença en una plantació, amb el fruit d’un arbre'],
    intrusas: [[['Se esquila la oveja', 'S’esquila l’ovella'], ['La lana sirve para la ropa, no para el chocolate', 'La llana servix per a la roba, no per al xocolate']]],
  },
]);
