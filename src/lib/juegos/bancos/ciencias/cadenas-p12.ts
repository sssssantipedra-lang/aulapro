/**
 * «Efecto dominó», 1.º y 2.º de Primaria (Conocimiento del Medio, RD 157/2022, primer ciclo): de 3 a 4 fichas, sin
 * intrusas y todo con dibujo (del catálogo de la app, un emoji o un dibujo de código): se juega sin saber leer. La
 * «Gran cadena» lleva 4 fichas. Los dibujos de personas, unas veces niña y otras niño (abuela, niña), o sin persona. Cada texto, en castellano y en valenciano de la AVL (`cadenasTipos.ts`).
 */
import { cadenasDe } from './cadenasTipos';

export const CADENAS_P12 = cadenasDe('p12', [
  /* ── Naturaleza: animales que nacen de un huevo (3) ── */
  {
    id: 'p12-gallina', familia: 'p12-huevo', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo nace y crece una gallina?', 'Com naix i creix una gallina?'],
    pasos: [['Huevo', 'Ou', '🥚', undefined, 'huevo'], ['Pollito', 'Pollet', '🐣', undefined, 'pollito'], ['Gallina', 'Gallina', 'ani-gallina']],
    uniones: [
      ['El pollito crece dentro del huevo y rompe la cáscara', 'El pollet creix dins de l’ou i trenca la closca'],
      ['El pollito come, crece y se hace una gallina', 'El pollet menja, creix i es fa una gallina'],
    ],
    pistas: [
      ['Del huevo sale una cría muy pequeña', 'De l’ou ix una cria molt xicoteta'],
      ['La cría come y crece hasta hacerse mayor', 'La cria menja i creix fins a fer-se gran'],
    ],
  },
  {
    id: 'p12-pato', familia: 'p12-huevo', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo nace y crece un pato?', 'Com naix i creix un ànec?'],
    pasos: [['Huevo', 'Ou', '🥚', undefined, 'huevo'], ['Patito', 'Aneguet', '🐥', undefined, 'patito'], ['Pato', 'Ànec', 'ani-pato']],
    uniones: [
      ['El patito crece dentro del huevo y sale', 'L’aneguet creix dins de l’ou i ix'],
      ['El patito nada, come y se hace un pato', 'L’aneguet nada, menja i es fa un ànec'],
    ],
    pistas: [
      ['Del huevo sale una cría pequeña y amarilla', 'De l’ou ix una cria xicoteta i groga'],
      ['La cría crece hasta hacerse mayor', 'La cria creix fins a fer-se gran'],
    ],
  },

  /* ── Naturaleza: crecen y cambian (4) ── */
  {
    id: 'p12-mariposa', familia: 'p12-cambian', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo se hace una mariposa?', 'Com es fa una papallona?'],
    pasos: [
      ['Huevos en una hoja', 'Ous en una fulla', 'svg:huevos-hoja'],
      ['Oruga', 'Eruga', '🐛', undefined, 'oruga'],
      ['Crisálida', 'Crisàlide', 'svg:crisalida'],
      ['Mariposa', 'Papallona', 'ani-mariposa'],
    ],
    uniones: [
      ['De cada huevo sale una oruga con mucha hambre', 'De cada ou ix una eruga amb molta fam'],
      ['La oruga come hojas, se cuelga y se convierte en crisálida', 'L’eruga menja fulles, es penja i es convertix en crisàlide'],
      ['Dentro de la crisálida cambia y sale una mariposa', 'Dins de la crisàlide canvia i ix una papallona'],
    ],
    pistas: [
      ['De cada huevo sale un animal pequeño y alargado', 'De cada ou ix un animal xicotet i allargat'],
      ['Cuando ha comido mucho, se cuelga, se queda quieta y se pone dura', 'Quan ha menjat molt, es penja, es queda quieta i es fa dura'],
      ['Al final sale volando con alas de colores', 'Al final ix volant amb ales de colors'],
    ],
  },
  {
    id: 'p12-planta', familia: 'p12-cambian', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo crece una planta?', 'Com creix una planta?'],
    pasos: [
      ['Semilla', 'Llavor', 'svg:semilla'],
      ['Brote', 'Brot', 'nat-germinacion', undefined, 'brote'],
      ['Flor', 'Flor', 'nat-flor'],
      ['Fruto', 'Fruit', 'com-manzana'],
    ],
    uniones: [
      ['Con agua, la semilla germina y sale un brote', 'Amb aigua, la llavor germina i ix un brot'],
      ['El brote crece y le sale una flor', 'El brot creix i li ix una flor'],
      ['La flor se transforma en un fruto con semillas', 'La flor es transforma en un fruit amb llavors'],
    ],
    pistas: [
      ['Con agua, de la semilla sale algo verde', 'Amb aigua, de la llavor ix una cosa verda'],
      ['La planta crece y se llena de colores', 'La planta creix i s’ompli de colors'],
      ['Después de la flor llega lo que se come', 'Després de la flor arriba el que es menja'],
    ],
  },

  /* ── Naturaleza: el cielo y el agua (3) ── */
  {
    id: 'p12-lluvia', familia: 'p12-cielo', tema: 'natural', dificultad: 1,
    pregunta: ['¿Qué pasa cuando llueve?', 'Què passa quan plou?'],
    pasos: [['Nube', 'Núvol', '☁️', undefined, 'nube'], ['Lluvia', 'Pluja', 'nat-lluvia'], ['Arcoíris', 'Arc de Sant Martí', 'nat-arcoiris']],
    uniones: [
      ['La nube se carga de agua y llueve', 'El núvol es carrega d’aigua i plou'],
      ['Sale el sol entre las gotas y aparece el arcoíris', 'Ix el sol entre les gotes i apareix l’arc de Sant Martí'],
    ],
    pistas: [
      ['De la nube caen gotas de agua', 'Del núvol cauen gotes d’aigua'],
      ['Cuando vuelve el sol, el cielo se llena de colores', 'Quan torna el sol, el cel s’ompli de colors'],
    ],
  },
  {
    id: 'p12-hielo', familia: 'p12-cielo', tema: 'natural', dificultad: 1,
    pregunta: ['¿Qué le pasa al hielo al sol?', 'Què li passa al gel al sol?'],
    pasos: [['Cubito de hielo', 'Glaçó', '🧊', undefined, 'cubito'], ['El sol lo calienta', 'El sol l’escalfa', 'nat-sol'], ['Agua', 'Aigua', '💧', undefined, 'agua']],
    uniones: [
      ['Ponemos el hielo al sol y se calienta', 'Posem el gel al sol i s’escalfa'],
      ['Con el calor, el hielo se derrite y se hace agua', 'Amb la calor, el gel es fon i es fa aigua'],
    ],
    pistas: [
      ['¿Qué calienta el hielo desde el cielo?', 'Què escalfa el gel des del cel?'],
      ['Con el calor, el hielo ya no es duro: se vuelve líquido', 'Amb la calor, el gel ja no és dur: es torna líquid'],
    ],
  },

  /* ── Naturaleza: ciclos que se repiten (4, el primero fijo) ── */
  {
    id: 'p12-estaciones', familia: 'p12-ciclos', tema: 'natural', dificultad: 1, ciclo: true,
    pregunta: ['¿En qué orden van las estaciones?', 'En quin orde van les estacions?'],
    pasos: [['Primavera', 'Primavera', 'est-primavera'], ['Verano', 'Estiu', 'est-verano'], ['Otoño', 'Tardor', 'est-otono'], ['Invierno', 'Hivern', 'est-invierno']],
    uniones: [
      ['Tras las flores de primavera llega el calor del verano', 'Després de les flors de la primavera arriba la calor de l’estiu'],
      ['Tras el verano, refresca y caen las hojas', 'Després de l’estiu, refresca i cauen les fulles'],
      ['Después del otoño llega el frío del invierno', 'Després de la tardor arriba el fred de l’hivern'],
    ],
    pistas: [
      ['Después de la primavera llega el tiempo de la playa', 'Després de la primavera arriba el temps de la platja'],
      ['Después llega cuando las hojas caen de los árboles', 'Després arriba quan les fulles cauen dels arbres'],
      ['Al final llega el frío y, a veces, la nieve', 'Al final arriba el fred i, de vegades, la neu'],
    ],
  },
  {
    id: 'p12-dia', familia: 'p12-ciclos', tema: 'natural', dificultad: 1, ciclo: true,
    pregunta: ['¿En qué orden pasa el día?', 'En quin orde passa el dia?'],
    pasos: [['Mañana', 'Matí', 'tie-amanecer'], ['Mediodía', 'Migdia', 'nat-sol'], ['Tarde', 'Vesprada', '🌇', undefined, 'tarde'], ['Noche', 'Nit', 'tie-noche']],
    uniones: [
      ['Por la mañana sale el sol y sube por el cielo', 'Al matí ix el sol i puja pel cel'],
      ['A mediodía el sol empieza a bajar', 'A migdia el sol comença a baixar'],
      ['Por la tarde el sol se esconde y llega la noche', 'A la vesprada el sol s’amaga i arriba la nit'],
    ],
    pistas: [
      ['Después, el sol está muy alto en el cielo', 'Després, el sol està molt alt en el cel'],
      ['Luego el sol baja y comienza a ponerse', 'Després el sol baixa i comença a pondre’s'],
      ['Al final, el cielo se oscurece y salen las estrellas', 'Al final, el cel s’enfosquix i ixen les estrelles'],
    ],
  },

  /* ── Historia y sociedad: de dónde vienen los alimentos (3) ── */
  {
    id: 'p12-pan', familia: 'p12-alimentos', tema: 'social', dificultad: 1,
    pregunta: ['¿Cómo se hace el pan?', 'Com es fa el pa?'],
    pasos: [['Trigo', 'Blat', '🌾', undefined, 'trigo'], ['Harina', 'Farina', 'svg:saco', undefined, 'harina'], ['Pan', 'Pa', 'com-pan']],
    uniones: [
      ['En el molino se muele el trigo y sale la harina', 'En el molí es mol el blat i ix la farina'],
      ['Con harina, agua y levadura se hace el pan', 'Amb farina, aigua i llevat es fa el pa'],
    ],
    pistas: [
      ['El grano se muele hasta hacer un polvo blanco', 'El gra es mol fins a fer una pols blanca'],
      ['Con ese polvo se hace una masa y se cuece en el horno', 'Amb eixa pols es fa una massa i es cou al forn'],
    ],
  },
  {
    id: 'p12-queso', familia: 'p12-alimentos', tema: 'social', dificultad: 1,
    pregunta: ['¿Cómo se hace el queso?', 'Com es fa el formatge?'],
    pasos: [['Vaca', 'Vaca', 'ani-vaca'], ['Leche', 'Llet', '🥛', undefined, 'leche'], ['Queso', 'Formatge', 'com-queso']],
    uniones: [
      ['De la vaca se ordeña la leche', 'De la vaca es muny la llet'],
      ['La leche se cuaja y se hace el queso', 'La llet es qualla i es fa el formatge'],
    ],
    pistas: [
      ['La vaca nos da algo blanco que bebemos', 'La vaca ens dona una cosa blanca que bevem'],
      ['Esa bebida blanca se cuaja y se pone dura', 'Eixa beguda blanca es qualla i es fa dura'],
    ],
  },

  /* ── Naturaleza: cuidamos el cuerpo (3) ── */
  {
    id: 'p12-dientes', familia: 'p12-higiene', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo nos lavamos los dientes?', 'Com ens rentem les dents?'],
    pasos: [
      ['Pasta en el cepillo', 'Pasta en el raspall', '🪥', undefined, 'cepillo'],
      ['Cepillarse los dientes', 'Raspallar-se les dents', 'cue-dientes'],
      ['Enjuagarse la boca', 'Esbandir-se la boca', 'com-agua'],
    ],
    uniones: [
      ['Con la pasta en el cepillo, nos cepillamos bien', 'Amb la pasta en el raspall, ens raspallem bé'],
      ['Después de cepillarnos, nos enjuagamos con agua', 'Després de raspallar-nos, ens esbandim amb aigua'],
    ],
    pistas: [
      ['Ahora frotamos bien todos los dientes', 'Ara freguem bé totes les dents'],
      ['Al final quitamos la espuma con agua', 'Al final llevem l’escuma amb aigua'],
    ],
  },
  {
    id: 'p12-manos', familia: 'p12-higiene', tema: 'natural', dificultad: 1,
    pregunta: ['¿Cómo nos lavamos las manos?', 'Com ens rentem les mans?'],
    pasos: [
      ['Mojarse las manos', 'Mullar-se les mans', 'com-agua'],
      ['Frotar con jabón', 'Fregar amb sabó', '🧼', undefined, 'jabon'],
      ['Aclarar y secar', 'Esbandir i eixugar', 'cue-mano'],
    ],
    uniones: [
      ['Con las manos mojadas, las frotamos con jabón', 'Amb les mans mullades, les freguem amb sabó'],
      ['El jabón hace espuma: la quitamos con agua y nos secamos', 'El sabó fa escuma: la llevem amb aigua i ens eixuguem'],
    ],
    pistas: [
      ['Ahora ponemos algo que hace espuma', 'Ara posem una cosa que fa escuma'],
      ['Al final quitamos la espuma y cogemos la toalla', 'Al final llevem l’escuma i agafem la tovallola'],
    ],
  },

  /* ── Historia y sociedad: paso a paso (3) ── */
  {
    id: 'p12-calle', familia: 'p12-pasos', tema: 'social', dificultad: 1,
    pregunta: ['¿Cómo cruzamos la calle?', 'Com creuem el carrer?'],
    pasos: [
      ['Pararse en la acera', 'Parar-se a la vorera', '🛑', undefined, 'acera'],
      ['Esperar el semáforo verde', 'Esperar el semàfor verd', '🚦', undefined, 'semaforo'],
      ['Cruzar por el paso de cebra', 'Creuar pel pas de vianants', '🚸', undefined, 'paso-cebra'],
    ],
    uniones: [
      ['Nos paramos en la acera y miramos el semáforo', 'Ens parem a la vorera i mirem el semàfor'],
      ['Con el muñeco verde, miramos a los lados y cruzamos', 'Amb el ninot verd, mirem als costats i creuem'],
    ],
    pistas: [
      ['Miramos la luz que nos dice cuándo pasar', 'Mirem la llum que ens diu quan passar'],
      ['Con la luz verde, pasamos por las rayas blancas', 'Amb la llum verda, passem per les ratlles blanques'],
    ],
  },
  {
    id: 'p12-carta', familia: 'p12-pasos', tema: 'social', dificultad: 1,
    pregunta: ['¿Cómo llega una carta?', 'Com arriba una carta?'],
    pasos: [
      ['Escribir la carta', 'Escriure la carta', 'idi-carta'],
      ['Echarla al buzón', 'Tirar-la a la bústia', '📮', undefined, 'buzon'],
      ['La reparten por las casas', 'La repartixen per les cases', '📬', undefined, 'reparto'],
    ],
    uniones: [
      ['Escribimos la carta y la echamos al buzón', 'Escrivim la carta i la tirem a la bústia'],
      ['El servicio de correos recoge las cartas y las lleva a cada casa', 'El servei de correus arreplega les cartes i les porta a cada casa'],
    ],
    pistas: [
      ['Con la carta lista, la llevamos a una caja de la calle', 'Amb la carta llesta, la portem a una caixa del carrer'],
      ['Una persona la lleva hasta la casa', 'Una persona la porta fins a la casa'],
    ],
  },

  /* ── Historia y sociedad: el paso del tiempo (4) ── */
  {
    id: 'p12-persona', familia: 'p12-tiempo', tema: 'social', dificultad: 1,
    pregunta: ['¿Cómo crece una persona?', 'Com creix una persona?'],
    pasos: [['Bebé', 'Bebé', '👶', undefined, 'bebe'], ['Niña o niño', 'Xiqueta o xiquet', 'per-nina'], ['Adulto', 'Adult', '🧑', undefined, 'adulto'], ['Persona mayor', 'Persona major', 'per-abuela']],
    uniones: [
      ['El bebé crece y aprende a andar y a hablar', 'El bebé creix i aprén a caminar i a parlar'],
      ['La niña o el niño crece y se hace adulto', 'La xiqueta o el xiquet creix i es fa adult'],
      ['Con los años, el adulto se hace mayor', 'Amb els anys, l’adult es fa major'],
    ],
    pistas: [
      ['El bebé crece y ya va al colegio', 'El bebé creix i ja va a l’escola'],
      ['Sigue creciendo y ya trabaja', 'Continua creixent i ja treballa'],
      ['Pasan muchos años y tiene el pelo blanco', 'Passen molts anys i té els cabells blancs'],
    ],
  },
  {
    id: 'p12-midia', familia: 'p12-tiempo', tema: 'social', dificultad: 1,
    pregunta: ['¿Qué hacemos en un día de colegio?', 'Què fem en un dia d’escola?'],
    pasos: [
      ['Despertarse', 'Despertar-se', '⏰', undefined, 'despertador'],
      ['Desayunar', 'Esmorzar', '🥣', undefined, 'desayuno'],
      ['Ir al colegio', 'Anar a l’escola', 'esc-mochila'],
      ['Irse a dormir', 'Anar a dormir', '🛏️', undefined, 'cama'],
    ],
    uniones: [
      ['Nos despertamos y desayunamos para tener energía', 'Ens despertem i esmorzem per a tindre energia'],
      ['Después de desayunar, vamos al colegio', 'Després d’esmorzar, anem a l’escola'],
      ['Al final del día, cansados, nos vamos a dormir', 'Al final del dia, cansats, anem a dormir'],
    ],
    pistas: [
      ['Al levantarnos, comemos algo', 'En alçar-nos, mengem alguna cosa'],
      ['Cogemos la mochila y salimos de casa', 'Agafem la motxilla i eixim de casa'],
      ['Cuando es de noche, nos metemos en la cama', 'Quan és de nit, ens fiquem al llit'],
    ],
  },
]);
