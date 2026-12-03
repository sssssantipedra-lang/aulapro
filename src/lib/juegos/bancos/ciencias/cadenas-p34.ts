/**
 * «Efecto dominó», 3.º y 4.º de Primaria (Ciencias de la Naturaleza y Ciencias Sociales, RD 157/2022, segundo ciclo):
 * 4 fichas (la «Gran cadena», 5), sin intrusas. Metamorfosis, cadenas alimentarias, ciclos (agua, Luna, día), el río,
 * la planta, los sectores económicos, el reciclaje y las edades de la historia. Castellano y valenciano de la AVL.
 */
import { cadenasDe } from './cadenasTipos';

export const CADENAS_P34 = cadenasDe('p34', [
  /* ── Naturaleza: metamorfosis (4) ── */
  {
    id: 'p34-rana', familia: 'p34-metamorfosis', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo se hace una rana?', 'Com es fa una granota?'],
    pasos: [
      ['Huevos en el agua', 'Ous en l’aigua', 'svg:huevos-agua', undefined, 'huevos-rana'],
      ['Renacuajo', 'Cullerot', 'svg:renacuajo', undefined, 'renacuajo'],
      ['Renacuajo con patas', 'Cullerot amb potes', 'svg:renacuajo-patas', undefined, 'renacuajo-patas'],
      ['Rana', 'Granota', 'ani-rana'],
    ],
    uniones: [
      ['Del huevo sale un renacuajo que respira por branquias', 'De l’ou ix un cullerot que respira per brànquies'],
      ['Al renacuajo le salen primero las patas de atrás y luego las de delante', 'Al cullerot li ixen primer les potes de darrere i després les de davant'],
      ['Le crecen los pulmones, pierde la cola y sale del agua', 'Li creixen els pulmons, perd la cua i ix de l’aigua'],
    ],
    pistas: [
      ['Del huevo sale una larva con cola que nada', 'De l’ou ix una larva amb cua que nada'],
      ['A la larva le empiezan a salir las patas', 'A la larva li comencen a eixir les potes'],
      ['La cola desaparece y ya puede saltar fuera del agua', 'La cua desapareix i ja pot botar fora de l’aigua'],
    ],
  },
  {
    id: 'p34-seda', familia: 'p34-metamorfosis', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo crece un gusano de seda?', 'Com creix un cuc de seda?'],
    pasos: [
      ['Huevos', 'Ous', 'svg:huevos-hoja'],
      ['Gusano de seda', 'Cuc de seda', '🐛', undefined, 'gusano-seda'],
      ['Capullo', 'Capoll', 'svg:capullo', undefined, 'capullo'],
      ['Mariposa de la seda', 'Papallona de la seda', 'ani-mariposa', undefined, 'mariposa-seda'],
    ],
    uniones: [
      ['De los huevos salen gusanos que comen hojas de morera', 'Dels ous ixen cucs que mengen fulles de morera'],
      ['El gusano fabrica un capullo con hilo de seda', 'El cuc fabrica un capoll amb fil de seda'],
      ['Dentro del capullo se transforma en mariposa', 'Dins del capoll es transforma en papallona'],
    ],
    pistas: [
      ['De cada huevo sale una larva hambrienta', 'De cada ou ix una larva famolenca'],
      ['Cuando es grande, se envuelve en un hilo que fabrica', 'Quan és gran, s’embolica en un fil que fabrica'],
      ['Al final sale un animal con alas', 'Al final ix un animal amb ales'],
    ],
  },

  /* ── Naturaleza: cadenas alimentarias (4) ── */
  {
    id: 'p34-prado', familia: 'p34-alimentarias', tema: 'natural', dificultad: 2,
    pregunta: ['Cadena alimentaria del prado: ¿quién se come a quién?', 'Cadena alimentària del prat: qui es menja a qui?'],
    pasos: [['Hierba', 'Herba', '🌿', undefined, 'hierba'], ['Saltamontes', 'Saltamartí', '🦗', undefined, 'saltamontes'], ['Rana', 'Granota', 'ani-rana'], ['Serpiente', 'Serp', 'ani-serpiente']],
    uniones: [
      ['El saltamontes se alimenta de hierba', 'El saltamartí s’alimenta d’herba'],
      ['La rana atrapa al saltamontes con la lengua', 'La granota atrapa el saltamartí amb la llengua'],
      ['La serpiente caza a la rana', 'La serp caça la granota'],
    ],
    pistas: [
      ['Un insecto que salta se come las hojas', 'Un insecte que bota es menja les fulles'],
      ['Un anfibio caza a ese insecto', 'Un amfibi caça eixe insecte'],
      ['Un reptil sin patas caza al anfibio', 'Un rèptil sense potes caça l’amfibi'],
    ],
    inicio: ['Empieza por el ser vivo que fabrica su alimento con la luz', 'Comença pel ser viu que fabrica el seu aliment amb la llum'],
  },
  {
    id: 'p34-mar', familia: 'p34-alimentarias', tema: 'natural', dificultad: 2,
    pregunta: ['Cadena alimentaria del mar: ¿quién se come a quién?', 'Cadena alimentària de la mar: qui es menja a qui?'],
    pasos: [['Algas', 'Algues', '🌱', undefined, 'algas'], ['Pez pequeño', 'Peix xicotet', 'ani-pez'], ['Atún', 'Tonyina', '🐟', undefined, 'atun'], ['Tiburón', 'Tauró', 'ani-tiburon']],
    uniones: [
      ['Los peces pequeños comen algas', 'Els peixos xicotets mengen algues'],
      ['El atún caza peces pequeños', 'La tonyina caça peixos xicotets'],
      ['El tiburón caza al atún', 'El tauró caça la tonyina'],
    ],
    pistas: [
      ['Un animal pequeño se alimenta de algas', 'Un animal xicotet s’alimenta d’algues'],
      ['Un pez grande y rápido caza a los pequeños', 'Un peix gran i ràpid caça els xicotets'],
      ['El gran cazador del mar se come al pez grande', 'El gran caçador de la mar es menja el peix gran'],
    ],
    inicio: ['Empieza por el ser vivo que fabrica su alimento con la luz', 'Comença pel ser viu que fabrica el seu aliment amb la llum'],
  },

  /* ── Naturaleza: ciclos (4, el primero fijo) ── */
  {
    id: 'p34-agua', familia: 'p34-ciclos', tema: 'natural', dificultad: 2, ciclo: true,
    pregunta: ['El ciclo del agua: ¿qué viene después?', 'El cicle de l’aigua: què ve després?'],
    pasos: [
      ['Evaporación', 'Evaporació', 'nat-sol'],
      ['Condensación en nubes', 'Condensació en núvols', '☁️', undefined, 'nube'],
      ['Precipitación', 'Precipitació', 'nat-lluvia'],
      ['Ríos que van al mar', 'Rius que van a la mar', 'nat-rio'],
    ],
    uniones: [
      ['El vapor sube, se enfría y forma las nubes', 'El vapor puja, es refreda i forma els núvols'],
      ['Las gotas de las nubes pesan y caen como lluvia o nieve', 'Les gotes dels núvols pesen i cauen com a pluja o neu'],
      ['El agua de la lluvia corre por los ríos hasta el mar', 'L’aigua de la pluja corre pels rius fins a la mar'],
    ],
    pistas: [
      ['Después de evaporarse, el vapor sube y se enfría', 'Després d’evaporar-se, el vapor puja i es refreda'],
      ['Las gotitas de la nube se juntan y pesan mucho', 'Les gotetes del núvol s’ajunten i pesen molt'],
      ['El agua que cae baja por la tierra hacia el mar', 'L’aigua que cau baixa per la terra cap a la mar'],
    ],
  },
  {
    id: 'p34-luna', familia: 'p34-ciclos', tema: 'natural', dificultad: 2, ciclo: true,
    pregunta: ['Las fases de la Luna: ¿en qué orden?', 'Les fases de la Lluna: en quin orde?'],
    pasos: [
      ['Luna nueva', 'Lluna nova', 'svg:luna-nueva'],
      ['Cuarto creciente', 'Quart creixent', 'svg:luna-creciente'],
      ['Luna llena', 'Lluna plena', 'svg:luna-llena'],
      ['Cuarto menguante', 'Quart minvant', 'svg:luna-menguante'],
    ],
    uniones: [
      ['Cada noche vemos iluminada una parte más grande', 'Cada nit veiem il·luminada una part més gran'],
      ['La parte iluminada crece hasta verse redonda', 'La part il·luminada creix fins a veure’s redona'],
      ['Después la parte iluminada se va haciendo pequeña', 'Després la part il·luminada es va fent xicoteta'],
    ],
    pistas: [
      ['Ahora se ve iluminada una mitad que irá creciendo', 'Ara es veu il·luminada una meitat que anirà creixent'],
      ['La parte iluminada sigue creciendo hasta el círculo entero', 'La part il·luminada continua creixent fins al cercle sencer'],
      ['Ahora la parte iluminada empieza a menguar', 'Ara la part il·luminada comença a minvar'],
    ],
  },
  {
    id: 'p34-dia', familia: 'p34-ciclos', tema: 'natural', dificultad: 2, ciclo: true,
    pregunta: ['La Tierra gira: ¿cómo pasa un día?', 'La Terra gira: com passa un dia?'],
    pasos: [['Amanecer', 'Alba', 'tie-amanecer'], ['Mediodía', 'Migdia', 'nat-sol'], ['Atardecer', 'Posta de sol', '🌇', undefined, 'tarde'], ['Noche', 'Nit', 'tie-noche']],
    uniones: [
      ['La Tierra gira y vemos el Sol cada vez más alto', 'La Terra gira i veiem el Sol cada vegada més alt'],
      ['La Tierra sigue girando y el Sol parece bajar', 'La Terra continua girant i el Sol pareix baixar'],
      ['Nuestro lado de la Tierra deja de mirar al Sol', 'La nostra banda de la Terra deixa de mirar el Sol'],
    ],
    pistas: [
      ['El Sol llega a lo más alto del cielo', 'El Sol arriba al punt més alt del cel'],
      ['El Sol se esconde por el horizonte', 'El Sol s’amaga per l’horitzó'],
      ['Nuestro lado ya no recibe la luz del Sol', 'La nostra banda ja no rep la llum del Sol'],
    ],
  },

  /* ── Naturaleza: recorridos y crecimiento (5, «Gran cadena») ── */
  {
    id: 'p34-rio', familia: 'p34-recorridos', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo es el recorrido de un río?', 'Com és el recorregut d’un riu?'],
    pasos: [
      ['Nacimiento', 'Naixement', 'nat-montana'],
      ['Curso alto', 'Curs alt', 'nat-cascada', undefined, 'curso-alto'],
      ['Curso medio', 'Curs mitjà', 'nat-rio'],
      ['Curso bajo', 'Curs baix', '🏞️', undefined, 'curso-bajo'],
      ['Desembocadura', 'Desembocadura', 'lug-playa', undefined, 'desembocadura'],
    ],
    uniones: [
      ['El agua brota en la montaña y baja con fuerza', 'L’aigua brolla a la muntanya i baixa amb força'],
      ['Al salir de la montaña, el río va más despacio', 'En eixir de la muntanya, el riu va més a poc a poc'],
      ['En la llanura el río es ancho y lento', 'En la plana el riu és ample i lent'],
      ['Al final, el río entrega su agua al mar', 'Al final, el riu dona la seua aigua a la mar'],
    ],
    pistas: [
      ['Cerca de su origen, el agua baja rápida por la montaña', 'Prop del seu origen, l’aigua baixa ràpida per la muntanya'],
      ['Fuera de la montaña, el río se vuelve más tranquilo', 'Fora de la muntanya, el riu es torna més tranquil'],
      ['En la llanura, el río va muy despacio', 'En la plana, el riu va molt a poc a poc'],
      ['Al final, el río se junta con el mar', 'Al final, el riu s’ajunta amb la mar'],
    ],
  },
  {
    id: 'p34-planta', familia: 'p34-recorridos', tema: 'natural', dificultad: 2,
    pregunta: ['¿Cómo crece una planta con flor?', 'Com creix una planta amb flor?'],
    pasos: [
      ['Semilla', 'Llavor', 'svg:semilla'],
      ['Raíz', 'Arrel', 'nat-germinacion', undefined, 'raiz'],
      ['Tallo y hojas', 'Tija i fulles', '🌱', undefined, 'tallo'],
      ['Flor', 'Flor', 'nat-flor'],
      ['Fruto', 'Fruit', 'com-tomate'],
    ],
    uniones: [
      ['La semilla germina y lo primero que sale es la raíz', 'La llavor germina i el primer que ix és l’arrel'],
      ['Después crece el tallo con sus primeras hojas', 'Després creix la tija amb les primeres fulles'],
      ['La planta crece y le salen flores', 'La planta creix i li ixen flors'],
      ['La flor se convierte en un fruto con semillas', 'La flor es convertix en un fruit amb llavors'],
    ],
    pistas: [
      ['Lo primero que sale de la semilla va hacia abajo', 'El primer que ix de la llavor va cap avall'],
      ['Después sale lo que crece hacia la luz', 'Després ix el que creix cap a la llum'],
      ['La planta adulta se llena de colores para los insectos', 'La planta adulta s’ompli de colors per als insectes'],
      ['La flor se transforma y guarda las semillas dentro', 'La flor es transforma i guarda les llavors dins'],
    ],
  },

  /* ── Historia y sociedad: del campo a la tienda, los sectores (4) ── */
  {
    id: 'p34-pan', familia: 'p34-sectores', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo llega el pan a la tienda?', 'Com arriba el pa a la botiga?'],
    pasos: [
      ['Trigo en el campo', 'Blat en el camp', 'pro-agricultor'],
      ['Harina en la fábrica', 'Farina a la fàbrica', 'svg:saco', undefined, 'harina'],
      ['Pan en el obrador', 'Pa a l’obrador', 'pro-panadero'],
      ['Pan en la tienda', 'Pa a la botiga', 'lug-tienda'],
    ],
    uniones: [
      ['La agricultora cosecha el trigo (primario) y la fábrica lo muele (secundario)', 'L’agricultora cull el blat (primari) i la fàbrica el mol (secundari)'],
      ['En el obrador amasan la harina y cuecen el pan', 'A l’obrador pasten la farina i couen el pa'],
      ['La tienda vende el pan: es un servicio, sector terciario', 'La botiga ven el pa: és un servei, sector terciari'],
    ],
    pistas: [
      ['Del campo, el grano va a una fábrica que lo muele', 'Del camp, el gra va a una fàbrica que el mol'],
      ['Con ese polvo blanco se hace la masa y se cuece', 'Amb eixa pols blanca es fa la massa i es cou'],
      ['Lo último es venderlo: el sector de los servicios', 'L’últim és vendre’l: el sector dels serveis'],
    ],
  },
  {
    id: 'p34-leche', familia: 'p34-sectores', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo llega la leche a la tienda?', 'Com arriba la llet a la botiga?'],
    pasos: [
      ['Vaca en la granja', 'Vaca a la granja', 'lug-granja'],
      ['Leche en la fábrica', 'Llet a la fàbrica', '🥛', undefined, 'leche'],
      ['Camión de reparto', 'Camió de repartiment', 'tra-camion'],
      ['Leche en la tienda', 'Llet a la botiga', 'lug-tienda'],
    ],
    uniones: [
      ['En la granja ordeñan la vaca (primario) y la fábrica envasa la leche (secundario)', 'A la granja munyen la vaca (primari) i la fàbrica envasa la llet (secundari)'],
      ['Un camión lleva los envases: el transporte es un servicio', 'Un camió porta els envasos: el transport és un servei'],
      ['La tienda vende la leche: también es sector terciario', 'La botiga ven la llet: també és sector terciari'],
    ],
    pistas: [
      ['La leche sale de la granja hacia donde la envasan', 'La llet ix de la granja cap a on l’envasen'],
      ['Los envases viajan por la carretera', 'Els envasos viatgen per la carretera'],
      ['Lo último es vender la leche a la gente', 'L’últim és vendre la llet a la gent'],
    ],
  },

  /* ── Historia y sociedad: reciclar (4) ── */
  {
    id: 'p34-plastico', familia: 'p34-reciclar', tema: 'social', dificultad: 2,
    pregunta: ['¿Qué pasa con una botella de plástico?', 'Què passa amb una botella de plàstic?'],
    pasos: [
      ['Al contenedor amarillo', 'Al contenidor groc', 'cie-reciclaje', undefined, 'contenedor-amarillo'],
      ['Camión de recogida', 'Camió de recollida', 'tra-camion', undefined, 'camion-recogida'],
      ['Planta de reciclaje', 'Planta de reciclatge', '🏭', undefined, 'planta-reciclaje'],
      ['Plástico nuevo', 'Plàstic nou', '♻️', undefined, 'plastico-nuevo'],
    ],
    uniones: [
      ['Del contenedor amarillo, un camión recoge los envases', 'Del contenidor groc, un camió arreplega els envasos'],
      ['El camión lleva los envases a la planta de reciclaje', 'El camió porta els envasos a la planta de reciclatge'],
      ['En la planta los trituran y funden para hacer plástico nuevo', 'A la planta els trituren i els fonen per a fer plàstic nou'],
    ],
    pistas: [
      ['Un vehículo pasa a vaciar el contenedor', 'Un vehicle passa a buidar el contenidor'],
      ['Lo lleva a un lugar donde separan los materiales', 'El porta a un lloc on separen els materials'],
      ['Allí convierten los envases en material para usar otra vez', 'Allí convertixen els envasos en material per a usar una altra vegada'],
    ],
  },
  {
    id: 'p34-papel', familia: 'p34-reciclar', tema: 'social', dificultad: 2,
    pregunta: ['¿Qué pasa con un periódico viejo?', 'Què passa amb un periòdic vell?'],
    pasos: [
      ['Al contenedor azul', 'Al contenidor blau', 'obj-periodico', undefined, 'contenedor-azul'],
      ['Camión del papel', 'Camió del paper', 'tra-camion', undefined, 'camion-recogida'],
      ['Fábrica de papel', 'Fàbrica de paper', '🏭', undefined, 'fabrica-papel'],
      ['Papel nuevo', 'Paper nou', 'esc-cuaderno'],
    ],
    uniones: [
      ['Un camión vacía el contenedor azul', 'Un camió buida el contenidor blau'],
      ['El camión lleva el papel usado a la fábrica', 'El camió porta el paper usat a la fàbrica'],
      ['Allí deshacen el papel con agua y hacen papel nuevo', 'Allí desfan el paper amb aigua i fan paper nou'],
    ],
    pistas: [
      ['Un vehículo pasa a vaciar el contenedor', 'Un vehicle passa a buidar el contenidor'],
      ['Lo lleva a un lugar donde trabajan el papel', 'El porta a un lloc on treballen el paper'],
      ['Allí el papel viejo se convierte en papel para usar otra vez', 'Allí el paper vell es convertix en paper per a usar una altra vegada'],
    ],
  },

  /* ── Historia y sociedad: la línea del tiempo (5, «Gran cadena») ── */
  {
    id: 'p34-edades', familia: 'p34-linea', tema: 'social', dificultad: 2,
    pregunta: ['¿En qué orden van las edades de la historia?', 'En quin orde van les edats de la història?'],
    pasos: [
      ['Prehistoria', 'Prehistòria', 'his-prehistoria'],
      ['Edad Antigua', 'Edat Antiga', 'his-romano', -3000],
      ['Edad Media', 'Edat Mitjana', 'his-castillo', 476],
      ['Edad Moderna', 'Edat Moderna', 'his-carabela', 1492],
      ['Edad Contemporánea', 'Edat Contemporània', 'his-locomotora', 1789],
    ],
    uniones: [
      ['Con la invención de la escritura acaba la Prehistoria', 'Amb la invenció de l’escriptura acaba la Prehistòria'],
      ['La caída del Imperio romano en 476 abre la Edad Media', 'La caiguda de l’Imperi romà el 476 obri l’Edat Mitjana'],
      ['La llegada a América en 1492 abre la Edad Moderna', 'L’arribada a Amèrica el 1492 obri l’Edat Moderna'],
      ['La Revolución francesa de 1789 abre la Edad Contemporánea', 'La Revolució francesa de 1789 obri l’Edat Contemporània'],
    ],
    pistas: [
      ['Se inventa la escritura: llega la época de Egipto, Grecia y Roma', 'S’inventa l’escriptura: arriba l’època d’Egipte, Grècia i Roma'],
      ['Cae Roma y llega la época de castillos y caballeros', 'Cau Roma i arriba l’època de castells i cavallers'],
      ['Unos barcos llegan a América', 'Uns vaixells arriben a Amèrica'],
      ['Llegan las máquinas, las fábricas y el tren', 'Arriben les màquines, les fàbriques i el tren'],
    ],
  },
  {
    id: 'p34-comunicacion', familia: 'p34-linea', tema: 'social', dificultad: 2,
    pregunta: ['¿Cómo ha cambiado la forma de comunicarnos?', 'Com ha canviat la manera de comunicar-nos?'],
    pasos: [
      ['Pinturas en las cuevas', 'Pintures a les coves', 'nat-cueva'],
      ['Primera escritura', 'Primera escriptura', 'his-pergamino', -3000],
      ['Imprenta', 'Impremta', 'his-imprenta', 1450],
      ['Teléfono', 'Telèfon', 'idi-telefono', 1876],
      ['Internet', 'Internet', 'tec-ordenador', 1990],
    ],
    uniones: [
      ['Después de pintar en las cuevas, se inventa la escritura', 'Després de pintar a les coves, s’inventa l’escriptura'],
      ['Hacia 1450, la imprenta copia libros mucho más deprisa', 'Cap a 1450, la impremta copia llibres molt més de pressa'],
      ['En 1876, con el teléfono, la voz viaja por cables', 'El 1876, amb el telèfon, la veu viatja per cables'],
      ['Internet une ordenadores de todo el mundo', 'Internet unix ordinadors de tot el món'],
    ],
    pistas: [
      ['Para guardar lo que se dice, se inventan signos', 'Per a guardar el que es diu, s’inventen signes'],
      ['Una máquina copia muchos libros iguales', 'Una màquina copia molts llibres iguals'],
      ['Un aparato lleva la voz lejos por un cable', 'Un aparell porta la veu lluny per un cable'],
      ['Al final, ordenadores conectados en todo el mundo', 'Al final, ordinadors connectats en tot el món'],
    ],
  },
]);
