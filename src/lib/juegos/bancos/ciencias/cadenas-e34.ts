/**
 * «Efecto dominó», 3.º y 4.º de ESO (Biología y Geología, Física y Química, Tecnología y Geografía e Historia, RD
 * 217/2022): 6 fichas (la «Gran cadena», 7) y dos intrusas. La síntesis de proteínas y el ciclo celular, las
 * sucesiones ecológicas, el sistema nervioso, las centrales eléctricas, la España de los siglos XIX y XX, la Revolución
 * francesa, el siglo XX y la Unión Europea (casi todo, de 4.º) y, de 3.º, la nutrición humana (digestión y
 * excreción), la población (la transición demográfica) y la economía global (un móvil, del mineral al reciclaje).
 * Fichas de 7 palabras como mucho. Castellano y valenciano de la AVL.
 */
import { cadenasDe } from './cadenasTipos';

export const CADENAS_E34 = cadenasDe('e34', [
  /* ── Naturaleza: la célula (6) ── */
  {
    id: 'e34-proteinas', familia: 'e34-celula', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo fabrica la célula una proteína?', 'Com fabrica la cèl·lula una proteïna?'],
    pasos: [['ADN en el núcleo', 'ADN en el nucli'], ['Transcripción', 'Transcripció'], ['ARN mensajero al citoplasma', 'ARN missatger al citoplasma'], ['Ribosoma', 'Ribosoma'], ['Traducción', 'Traducció'], ['Proteína', 'Proteïna']],
    uniones: [
      ['Un gen del ADN se copia en ARN: es la transcripción', 'Un gen de l’ADN es copia en ARN: és la transcripció'],
      ['El ARN mensajero sale del núcleo al citoplasma', 'L’ARN missatger ix del nucli al citoplasma'],
      ['En el citoplasma, el ARN mensajero se une a un ribosoma', 'En el citoplasma, l’ARN missatger s’unix a un ribosoma'],
      ['El ribosoma lee el ARN de tres en tres bases', 'El ribosoma llig l’ARN de tres en tres bases'],
      ['Al traducir, une aminoácidos en orden y forma la proteína', 'En traduir, unix aminoàcids en orde i forma la proteïna'],
    ],
    pistas: [
      ['Un trozo del ADN se copia en otra molécula', 'Un tros de l’ADN es copia en una altra molècula'],
      ['Esa copia sale del núcleo', 'Eixa còpia ix del nucli'],
      ['La copia llega a un orgánulo que fabrica proteínas', 'La còpia arriba a un orgànul que fabrica proteïnes'],
      ['Allí se lee el mensaje y se pasa a aminoácidos', 'Allí es llig el missatge i es passa a aminoàcids'],
      ['Los aminoácidos unidos forman el producto final', 'Els aminoàcids units formen el producte final'],
    ],
    intrusas: [
      [['Replicación del ADN', 'Replicació de l’ADN'], ['La replicación copia el ADN para dividirse, no fabrica proteínas', 'La replicació copia l’ADN per a dividir-se, no fabrica proteïnes']],
      [['Meiosis', 'Meiosi'], ['La meiosis forma gametos; no fabrica proteínas', 'La meiosi forma gàmetes; no fabrica proteïnes']],
    ],
  },
  {
    id: 'e34-mitosis', familia: 'e34-celula', tema: 'natural', dificultad: 3,
    pregunta: ['El ciclo celular: ¿en qué orden se divide una célula?', 'El cicle cel·lular: en quin orde es dividix una cèl·lula?'],
    pasos: [['Interfase: se duplica el ADN', 'Interfase: es duplica l’ADN'], ['Profase', 'Profase'], ['Metafase', 'Metafase'], ['Anafase', 'Anafase'], ['Telofase', 'Telofase'], ['Citocinesis', 'Citocinesi']],
    uniones: [
      ['Con el ADN duplicado, los cromosomas se condensan en la profase', 'Amb l’ADN duplicat, els cromosomes es condensen en la profase'],
      ['Los cromosomas se alinean en el centro: metafase', 'Els cromosomes s’alineen al centre: metafase'],
      ['Las cromátidas se separan hacia los polos: anafase', 'Les cromàtides se separen cap als pols: anafase'],
      ['Se forman dos núcleos nuevos: telofase', 'Es formen dos nuclis nous: telofase'],
      ['Por último, el citoplasma se divide en dos células', 'Finalment, el citoplasma es dividix en dues cèl·lules'],
    ],
    pistas: [
      ['Los cromosomas se hacen visibles', 'Els cromosomes es fan visibles'],
      ['Se colocan en fila en el ecuador de la célula', 'Es col·loquen en fila en l’equador de la cèl·lula'],
      ['Cada mitad se va a un polo', 'Cada meitat se’n va a un pol'],
      ['Alrededor de cada grupo se forma una membrana nuclear', 'Al voltant de cada grup es forma una membrana nuclear'],
      ['Al final, la célula se parte en dos', 'Al final, la cèl·lula es partix en dues'],
    ],
    intrusas: [
      [['Sobrecruzamiento', 'Entrecreuament'], ['El sobrecruzamiento ocurre en la meiosis, no en la mitosis', 'L’entrecreuament ocorre en la meiosi, no en la mitosi']],
      [['Fecundación', 'Fecundació'], ['La fecundación une dos gametos; no es una fase del ciclo celular', 'La fecundació unix dos gàmetes; no és una fase del cicle cel·lular']],
    ],
  },

  /* ── Naturaleza: las sucesiones ecológicas (6) ── */
  {
    id: 'e34-sucesion-primaria', familia: 'e34-sucesion', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo aparece un bosque sobre roca desnuda?', 'Com apareix un bosc sobre roca nua?'],
    pasos: [['Roca desnuda', 'Roca nua'], ['Líquenes', 'Líquens'], ['Musgos', 'Molses'], ['Hierbas', 'Herbes'], ['Arbustos', 'Arbustos'], ['Bosque', 'Bosc']],
    uniones: [
      ['Los líquenes colonizan la roca y empiezan a romperla', 'Els líquens colonitzen la roca i comencen a trencar-la'],
      ['Con un poco de suelo, crecen los musgos', 'Amb una mica de sòl, creixen les molses'],
      ['Con más suelo, arraigan las hierbas', 'Amb més sòl, arrelen les herbes'],
      ['Con un suelo más profundo, crecen los arbustos', 'Amb un sòl més profund, creixen els arbustos'],
      ['Por último, los árboles forman el bosque, la comunidad clímax', 'Finalment, els arbres formen el bosc, la comunitat clímax'],
    ],
    pistas: [
      ['Los primeros colonizadores viven sobre la piedra', 'Els primers colonitzadors viuen sobre la pedra'],
      ['Con un poco de suelo aparecen plantas pequeñas sin flor', 'Amb una mica de sòl apareixen plantes xicotetes sense flor'],
      ['Después, plantas con flor de poca altura', 'Després, plantes amb flor de poca altura'],
      ['Luego, plantas leñosas de tamaño medio', 'Després, plantes llenyoses de grandària mitjana'],
      ['Al final, la comunidad más madura y estable', 'Al final, la comunitat més madura i estable'],
    ],
    intrusas: [
      [['Incendio', 'Incendi'], ['Un incendio destruye; tras él empieza una sucesión secundaria', 'Un incendi destruïx; després comença una successió secundària']],
      [['Tala de árboles', 'Tala d’arbres'], ['La tala es una perturbación humana, no una etapa de la sucesión', 'La tala és una pertorbació humana, no una etapa de la successió']],
    ],
  },
  {
    id: 'e34-sucesion-secundaria', familia: 'e34-sucesion', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo se recupera un bosque mediterráneo tras un incendio que lo arrasó todo?', 'Com es recupera un bosc mediterrani després d’un incendi que ho va arrasar tot?'],
    pasos: [['Incendio', 'Incendi'], ['Suelo con cenizas', 'Sòl amb cendres'], ['Hierbas', 'Herbes'], ['Matorral de jaras y romero', 'Matoll d’estepes i romer'], ['Pinar', 'Pinar'], ['Encinar maduro', 'Carrascar madur']],
    uniones: [
      ['El fuego quema las plantas, pero el suelo queda', 'El foc crema les plantes, però el sòl queda'],
      ['Sobre las cenizas brotan pronto las hierbas', 'Sobre les cendres brollen prompte les herbes'],
      ['Después crece el matorral de jaras y romero', 'Després creix el matoll d’estepes i romer'],
      ['Los pinos, que crecen deprisa, forman un pinar', 'Els pins, que creixen de pressa, formen un pinar'],
      ['A la sombra de los pinos vuelven las encinas, que también rebrotan de raíz', 'A l’ombra dels pins tornen les carrasques, que també rebroten d’arrel'],
    ],
    pistas: [
      ['Tras el fuego, el suelo queda negro y desnudo', 'Després del foc, el sòl queda negre i nu'],
      ['Las primeras plantas que salen son pequeñas', 'Les primeres plantes que ixen són xicotetes'],
      ['Después, arbustos aromáticos', 'Després, arbustos aromàtics'],
      ['Llegan árboles que crecen muy deprisa', 'Arriben arbres que creixen molt de pressa'],
      ['Al final, el árbol más típico del bosque mediterráneo', 'Al final, l’arbre més típic del bosc mediterrani'],
    ],
    intrusas: [
      [['Líquenes sobre roca desnuda', 'Líquens sobre roca nua'], ['Tras un incendio queda suelo: no hay que empezar por líquenes', 'Després d’un incendi queda sòl: no cal començar per líquens']],
      [['Construcción de una carretera', 'Construcció d’una carretera'], ['Una carretera destruye el ecosistema; no es una etapa', 'Una carretera destruïx l’ecosistema; no és una etapa']],
    ],
  },

  /* ── Naturaleza: el sistema nervioso (6) ── */
  {
    id: 'e34-reflejo', familia: 'e34-nervioso', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo funciona un acto reflejo?', 'Com funciona un acte reflex?'],
    pasos: [
      ['Pinchazo en la mano', 'Punxada en la mà'],
      ['Receptor de la piel', 'Receptor de la pell'],
      ['Neurona sensitiva', 'Neurona sensitiva'],
      ['Médula espinal', 'Medul·la espinal'],
      ['Neurona motora', 'Neurona motora'],
      ['El músculo aparta la mano', 'El múscul aparta la mà'],
    ],
    uniones: [
      ['El pinchazo estimula los receptores de la piel', 'La punxada estimula els receptors de la pell'],
      ['El receptor envía un impulso por la neurona sensitiva', 'El receptor envia un impuls per la neurona sensitiva'],
      ['El impulso llega a la médula espinal', 'L’impuls arriba a la medul·la espinal'],
      ['La médula responde enseguida por una neurona motora', 'La medul·la respon de seguida per una neurona motora'],
      ['La neurona motora contrae el músculo y la mano se aparta', 'La neurona motora contrau el múscul i la mà s’aparta'],
    ],
    pistas: [
      ['Algo en la piel detecta el estímulo', 'Alguna cosa de la pell detecta l’estímul'],
      ['Una neurona lleva el aviso hacia dentro', 'Una neurona porta l’avís cap a dins'],
      ['El aviso llega a un centro dentro de la columna', 'L’avís arriba a un centre dins de la columna'],
      ['Desde allí sale la respuesta por otra neurona', 'Des d’allí ix la resposta per una altra neurona'],
      ['La respuesta llega al efector, que se contrae', 'La resposta arriba a l’efector, que es contrau'],
    ],
    intrusas: [
      [['Hormona en la sangre', 'Hormona en la sang'], ['Las hormonas viajan por la sangre y son lentas; el reflejo usa neuronas', 'Les hormones viatgen per la sang i són lentes; el reflex usa neurones']],
      [['Hipotálamo', 'Hipotàlem'], ['El reflejo se resuelve en la médula, sin pasar por el encéfalo', 'El reflex es resol en la medul·la, sense passar per l’encèfal']],
    ],
  },
  {
    id: 'e34-voluntario', familia: 'e34-nervioso', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo chutamos un balón que vemos venir?', 'Com xutem una pilota que veiem vindre?'],
    pasos: [
      ['El balón se acerca', 'La pilota s’acosta'],
      ['El ojo capta la imagen', 'L’ull capta la imatge'],
      ['El nervio óptico la lleva', 'El nervi òptic la porta'],
      ['El cerebro decide chutar', 'El cervell decidix xutar'],
      ['La médula transmite la orden', 'La medul·la transmet l’ordre'],
      ['Los músculos de la pierna se contraen', 'Els músculs de la cama es contrauen'],
    ],
    uniones: [
      ['La luz que refleja el balón entra en el ojo', 'La llum que reflectix la pilota entra en l’ull'],
      ['La retina convierte la imagen en impulsos nerviosos', 'La retina convertix la imatge en impulsos nerviosos'],
      ['Los impulsos llegan al cerebro, que los interpreta', 'Els impulsos arriben al cervell, que els interpreta'],
      ['La orden baja por la médula espinal', 'L’ordre baixa per la medul·la espinal'],
      ['Las neuronas motoras contraen los músculos y chutamos', 'Les neurones motores contrauen els músculs i xutem'],
    ],
    pistas: [
      ['Un órgano de los sentidos recibe la luz', 'Un òrgan dels sentits rep la llum'],
      ['Un nervio lleva la información', 'Un nervi porta la informació'],
      ['Un órgano del encéfalo decide qué hacer', 'Un òrgan de l’encèfal decidix què fer'],
      ['La orden baja por dentro de la columna', 'L’ordre baixa per dins de la columna'],
      ['La orden llega al efector, que se contrae', 'L’ordre arriba a l’efector, que es contrau'],
    ],
    intrusas: [
      [['Glándula suprarrenal', 'Glàndula suprarenal'], ['Es una glándula: libera hormonas, no lleva el impulso nervioso', 'És una glàndula: allibera hormones, no porta l’impuls nerviós']],
      [['Tímpano', 'Timpà'], ['El estímulo es una imagen: lo capta el ojo, no el oído', 'L’estímul és una imatge: el capta l’ull, no l’oïda']],
    ],
  },

  /* ── Naturaleza: las centrales eléctricas (7, «Gran cadena») ── */
  {
    id: 'e34-termica', familia: 'e34-centrales', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo funciona una central térmica?', 'Com funciona una central tèrmica?'],
    pasos: [['Combustible que arde', 'Combustible que crema'], ['Caldera', 'Caldera'], ['Vapor de agua a presión', 'Vapor d’aigua a pressió'], ['Turbina', 'Turbina'], ['Alternador', 'Alternador'], ['Transformador', 'Transformador'], ['Red eléctrica', 'Xarxa elèctrica']],
    uniones: [
      ['El combustible arde y su calor llega a la caldera', 'El combustible crema i la seua calor arriba a la caldera'],
      ['En la caldera el agua hierve y se hace vapor a presión', 'A la caldera l’aigua bull i es fa vapor a pressió'],
      ['El vapor empuja las palas de la turbina', 'El vapor empeny les pales de la turbina'],
      ['La turbina hace girar el alternador, que genera electricidad', 'La turbina fa girar l’alternador, que genera electricitat'],
      ['El transformador eleva la tensión para perder menos energía', 'El transformador eleva la tensió per a perdre menys energia'],
      ['Por las líneas de alta tensión llega a la red', 'Per les línies d’alta tensió arriba a la xarxa'],
    ],
    pistas: [
      ['El calor va a un depósito lleno de agua', 'La calor va a un dipòsit ple d’aigua'],
      ['El agua caliente cambia de estado', 'L’aigua calenta canvia d’estat'],
      ['El gas a presión mueve unas palas', 'El gas a pressió mou unes pales'],
      ['El giro llega a la máquina que produce electricidad', 'El gir arriba a la màquina que produïx electricitat'],
      ['Antes de viajar, hay que subir la tensión', 'Abans de viatjar, cal pujar la tensió'],
      ['Al final, la electricidad viaja por los cables', 'Al final, l’electricitat viatja pels cables'],
    ],
    intrusas: [
      [['Placa solar', 'Placa solar'], ['Una placa solar convierte la luz en electricidad sin quemar nada', 'Una placa solar convertix la llum en electricitat sense cremar res']],
      [['Batería', 'Bateria'], ['Una batería guarda energía; no forma parte de la central', 'Una bateria emmagatzema energia; no forma part de la central']],
    ],
  },
  {
    id: 'e34-hidraulica', familia: 'e34-centrales', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo funciona una central hidroeléctrica?', 'Com funciona una central hidroelèctrica?'],
    pasos: [
      ['Agua en el embalse', 'Aigua a l’embassament'],
      ['Se abren las compuertas', 'S’obrin les comportes'],
      ['Baja rápida por la tubería forzada', 'Baixa ràpida per la canonada forçada'],
      ['Mueve las palas de la turbina', 'Mou les pales de la turbina'],
      ['El alternador produce electricidad', 'L’alternador produïx electricitat'],
      ['Sube la tensión', 'Puja la tensió'],
      ['Llega a las ciudades', 'Arriba a les ciutats'],
    ],
    uniones: [
      ['Al abrir las compuertas, el agua del embalse empieza a salir', 'En obrir les comportes, l’aigua de l’embassament comença a eixir'],
      ['Al bajar por la tubería, la energía potencial se vuelve cinética', 'En baixar per la canonada, l’energia potencial es torna cinètica'],
      ['El agua rápida choca con las palas y hace girar la turbina', 'L’aigua ràpida xoca amb les pales i fa girar la turbina'],
      ['El eje de la turbina mueve el alternador, que genera electricidad', 'L’eix de la turbina mou l’alternador, que genera electricitat'],
      ['Un transformador sube la tensión para perder menos energía', 'Un transformador puja la tensió per a perdre menys energia'],
      ['Por las líneas de alta tensión, la electricidad llega a las ciudades', 'Per les línies d’alta tensió, l’electricitat arriba a les ciutats'],
    ],
    pistas: [
      ['Para que el agua salga hay que abrir algo', 'Perquè l’aigua isca cal obrir alguna cosa'],
      ['El agua cae deprisa por un tubo muy inclinado', 'L’aigua cau de pressa per un tub molt inclinat'],
      ['El agua rápida mueve unas palas', 'L’aigua ràpida mou unes pales'],
      ['El giro pasa a un generador', 'El gir passa a un generador'],
      ['Antes de viajar lejos, la electricidad cambia de tensión', 'Abans de viatjar lluny, l’electricitat canvia de tensió'],
      ['Al final, la electricidad llega a hogares y fábricas', 'Al final, l’electricitat arriba a llars i fàbriques'],
    ],
    intrusas: [
      [['Caldera', 'Caldera'], ['En una hidroeléctrica no se calienta agua: no hay caldera', 'En una hidroelèctrica no s’escalfa aigua: no hi ha caldera']],
      [['Combustible que arde', 'Combustible que crema'], ['Una hidroeléctrica no quema nada: usa la energía del agua', 'Una hidroelèctrica no crema res: usa l’energia de l’aigua']],
    ],
  },

  /* ── Historia y sociedad: revoluciones y constituciones (6, con fechas) ── */
  {
    id: 'e34-espana', familia: 'e34-xix', tema: 'social', dificultad: 3,
    pregunta: ['¿En qué orden pasó en España, siglos XIX y XX?', 'En quin orde va passar a Espanya, segles XIX i XX?'],
    pasos: [
      ['Guerra de la Independencia', 'Guerra de la Independència', undefined, 1808],
      ['Constitución de Cádiz', 'Constitució de Cadis', undefined, 1812],
      ['Primera República', 'Primera República', undefined, 1873],
      ['Segunda República', 'Segona República', undefined, 1931],
      ['Guerra Civil', 'Guerra Civil', undefined, 1936],
      ['Constitución democrática actual', 'Constitució democràtica actual', undefined, 1978],
    ],
    uniones: [
      ['En plena guerra contra los franceses, las Cortes de Cádiz aprueban una constitución', 'Enmig de la guerra contra els francesos, les Corts de Cadis aproven una constitució'],
      ['Tras años de monarquía, en 1873 se proclama la Primera República', 'Després d’anys de monarquia, el 1873 es proclama la Primera República'],
      ['Vuelve la monarquía y, en 1931, llega la Segunda República', 'Torna la monarquia i, el 1931, arriba la Segona República'],
      ['En 1936 un golpe de Estado provoca la Guerra Civil', 'El 1936 un colp d’estat provoca la Guerra Civil'],
      ['Tras la dictadura, en 1978 se aprueba la Constitución', 'Després de la dictadura, el 1978 s’aprova la Constitució'],
    ],
    pistas: [
      ['En plena guerra se reúnen unas Cortes en una ciudad sitiada', 'En plena guerra es reunixen unes Corts en una ciutat assetjada'],
      ['El rey se va y llega una república breve', 'El rei se’n va i arriba una república breu'],
      ['Unas elecciones municipales traen otra república', 'Unes eleccions municipals porten una altra república'],
      ['Un golpe militar provoca una guerra entre españoles', 'Un colp militar provoca una guerra entre espanyols'],
      ['Tras la dictadura llega una ley de leyes democrática', 'Després de la dictadura arriba una llei de lleis democràtica'],
    ],
    intrusas: [
      [['Revolución rusa', 'Revolució russa'], ['La Revolución rusa de 1917 fue en Rusia, no en España', 'La Revolució russa de 1917 va ser a Rússia, no a Espanya']],
      [['Unificación de Italia', 'Unificació d’Itàlia'], ['La unificación de Italia es historia de Italia, no de España', 'La unificació d’Itàlia és història d’Itàlia, no d’Espanya']],
    ],
  },
  {
    id: 'e34-francesa', familia: 'e34-xix', tema: 'social', dificultad: 3,
    pregunta: ['¿En qué orden pasó la Revolución francesa?', 'En quin orde va passar la Revolució francesa?'],
    pasos: [
      ['Reunión de los Estados Generales', 'Reunió dels Estats Generals', undefined, 1789],
      ['Toma de la Bastilla', 'Presa de la Bastilla', undefined, 1789],
      ['Declaración de Derechos del Hombre', 'Declaració de Drets de l’Home', undefined, 1789],
      ['Proclamación de la República', 'Proclamació de la República', undefined, 1792],
      ['El Terror', 'El Terror', undefined, 1793],
      ['Golpe de Estado de Brumario', 'Colp d’estat de Brumari', undefined, 1799],
    ],
    uniones: [
      ['En julio de 1789, el pueblo de París asalta la Bastilla', 'El juliol de 1789, el poble de París assalta la Bastilla'],
      ['En agosto, la Asamblea aprueba la Declaración de Derechos', 'L’agost, l’Assemblea aprova la Declaració de Drets'],
      ['En 1792 se abole la monarquía y se proclama la República', 'El 1792 s’abolix la monarquia i es proclama la República'],
      ['En 1793 empieza el Terror: miles de personas son ejecutadas', 'El 1793 comença el Terror: milers de persones són executades'],
      ['En 1799 un golpe de Estado pone fin a la Revolución', 'El 1799 un colp d’estat posa fi a la Revolució'],
    ],
    pistas: [
      ['El pueblo de París asalta una prisión', 'El poble de París assalta una presó'],
      ['Se proclaman derechos para todos los ciudadanos', 'Es proclamen drets per a tots els ciutadans'],
      ['Se acaba la monarquía', 'S’acaba la monarquia'],
      ['Llega una época de ejecuciones y miedo', 'Arriba una època d’execucions i temor'],
      ['Un general toma el poder', 'Un general pren el poder'],
    ],
    intrusas: [
      [['Congreso de Viena', 'Congrés de Viena'], ['El Congreso de Viena, en 1815, quiso borrar la Revolución', 'El Congrés de Viena, el 1815, va voler esborrar la Revolució']],
      [['Independencia de las Trece Colonias', 'Independència de les Tretze Colònies'], ['Fue en América, en 1776, antes de la Revolución francesa', 'Va ser a Amèrica, el 1776, abans de la Revolució francesa']],
    ],
  },

  /* ── Historia y sociedad: el siglo XX y la Unión Europea (6, con fechas) ── */
  {
    id: 'e34-siglo-xx', familia: 'e34-xx', tema: 'social', dificultad: 3,
    pregunta: ['¿En qué orden pasó en el siglo XX?', 'En quin orde va passar en el segle XX?'],
    pasos: [
      ['Primera Guerra Mundial', 'Primera Guerra Mundial', undefined, 1914],
      ['Revolución rusa', 'Revolució russa', undefined, 1917],
      ['Crac de la Bolsa de Nueva York', 'Crac de la Borsa de Nova York', undefined, 1929],
      ['Segunda Guerra Mundial', 'Segona Guerra Mundial', undefined, 1939],
      ['Creación de la ONU', 'Creació de l’ONU', undefined, 1945],
      ['Caída del muro de Berlín', 'Caiguda del mur de Berlín', undefined, 1989],
    ],
    uniones: [
      ['En plena guerra mundial, en 1917 estalla la Revolución rusa', 'Enmig de la guerra mundial, el 1917 esclata la Revolució russa'],
      ['Tras la guerra, en 1929 se hunde la Bolsa de Nueva York', 'Després de la guerra, el 1929 s’enfonsa la Borsa de Nova York'],
      ['La crisis ayuda a los fascismos y, en 1939, estalla otra guerra', 'La crisi ajuda els feixismes i, el 1939, esclata una altra guerra'],
      ['Tras la guerra, en 1945 se crea la ONU para mantener la paz', 'Després de la guerra, el 1945 es crea l’ONU per a mantindre la pau'],
      ['Tras la Guerra Fría, en 1989 cae el muro de Berlín', 'Després de la Guerra Freda, el 1989 cau el mur de Berlín'],
    ],
    pistas: [
      ['En plena guerra, los zares pierden el poder', 'En plena guerra, els tsars perden el poder'],
      ['Una gran crisis económica empieza en Estados Unidos', 'Una gran crisi econòmica comença als Estats Units'],
      ['Otra guerra, aún más grande, empieza en Europa', 'Una altra guerra, encara més gran, comença a Europa'],
      ['Al acabar, los países crean una organización para la paz', 'En acabar, els països creen una organització per a la pau'],
      ['Termina la división de Europa en dos bloques', 'Acaba la divisió d’Europa en dos blocs'],
    ],
    intrusas: [
      [['Revolución francesa', 'Revolució francesa'], ['La Revolución francesa es de 1789: siglo XVIII', 'La Revolució francesa és de 1789: segle XVIII']],
      [['Unificación de Alemania', 'Unificació d’Alemanya'], ['La unificación de Alemania fue en 1871, en el siglo XIX', 'La unificació d’Alemanya va ser el 1871, en el segle XIX']],
    ],
  },
  {
    id: 'e34-ue', familia: 'e34-xx', tema: 'social', dificultad: 3,
    pregunta: ['¿En qué orden se construyó la Unión Europea?', 'En quin orde es va construir la Unió Europea?'],
    pasos: [
      ['CECA: carbón y acero en común', 'CECA: carbó i acer en comú', undefined, 1951],
      ['Tratados de Roma', 'Tractats de Roma', undefined, 1957],
      ['España entra en la Comunidad', 'Espanya entra en la Comunitat', undefined, 1986],
      ['Tratado de Maastricht', 'Tractat de Maastricht', undefined, 1992],
      ['Billetes y monedas de euro', 'Bitllets i monedes d’euro', undefined, 2002],
      ['El Reino Unido sale', 'El Regne Unit ix', undefined, 2020],
    ],
    uniones: [
      ['Los seis países de la CECA crean la Comunidad Económica Europea', 'Els sis països de la CECA creen la Comunitat Econòmica Europea'],
      ['En 1986 España y Portugal entran en la Comunidad', 'El 1986 Espanya i Portugal entren en la Comunitat'],
      ['En 1992 el Tratado de Maastricht crea la Unión Europea', 'El 1992 el Tractat de Maastricht crea la Unió Europea'],
      ['En 2002 empiezan a circular los billetes de euro', 'El 2002 comencen a circular els bitllets d’euro'],
      ['En 2020 el Reino Unido deja la Unión', 'El 2020 el Regne Unit deixa la Unió'],
    ],
    pistas: [
      ['Seis países crean un mercado común', 'Sis països creen un mercat comú'],
      ['Entra un país del sur de Europa con su vecino', 'Entra un país del sud d’Europa amb el seu veí'],
      ['Un tratado le da a la Comunidad su nombre actual', 'Un tractat dona a la Comunitat el seu nom actual'],
      ['Aparece una moneda común en el bolsillo', 'Apareix una moneda comuna a la butxaca'],
      ['Por primera vez, un país se va', 'Per primera vegada, un país se’n va'],
    ],
    intrusas: [
      [['Creación de la ONU', 'Creació de l’ONU'], ['La ONU reúne a países de todo el mundo, no solo de Europa', 'L’ONU reunix països de tot el món, no sols d’Europa']],
      [['Creación de la OTAN', 'Creació de l’OTAN'], ['La OTAN es una alianza militar, no la Unión Europea', 'L’OTAN és una aliança militar, no la Unió Europea']],
    ],
  },

  /* ── Naturaleza, 3.º de ESO: la nutrición humana (6) ── */
  {
    id: 'e34-digestion', familia: 'e34-nutricion', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo pasan a la sangre los nutrientes de una comida?', 'Com passen a la sang els nutrients d’un menjar?'],
    pasos: [
      ['Masticación con saliva', 'Masticació amb saliva'],
      ['Bolo por el esófago', 'Bol per l’esòfag'],
      ['Quimo en el estómago', 'Quim a l’estómac'],
      ['Jugo pancreático y bilis', 'Suc pancreàtic i bilis'],
      ['Absorción en las vellosidades intestinales', 'Absorció en les vellositats intestinals'],
      ['Los nutrientes pasan a la sangre', 'Els nutrients passen a la sang'],
    ],
    uniones: [
      ['La saliva humedece el alimento y empieza a digerir el almidón', 'La saliva humiteja l’aliment i comença a digerir el midó'],
      ['El bolo alimenticio baja por el esófago con movimientos peristálticos', 'El bol alimentari baixa per l’esòfag amb moviments peristàltics'],
      ['El jugo gástrico y los movimientos del estómago forman el quimo', 'El suc gàstric i els moviments de l’estómac formen el quim'],
      ['En el duodeno, el jugo pancreático y la bilis siguen la digestión', 'En el duodè, el suc pancreàtic i la bilis continuen la digestió'],
      ['Las vellosidades absorben los nutrientes y los pasan a los capilares', 'Les vellositats absorbixen els nutrients i els passen als capil·lars'],
    ],
    pistas: [
      ['El alimento ablandado baja por un tubo', 'L’aliment estovat baixa per un tub'],
      ['En una bolsa ácida se mezcla con jugo gástrico', 'En una bossa àcida es mescla amb suc gàstric'],
      ['En el duodeno llegan jugos de dos órganos cercanos', 'Al duodè arriben sucs de dos òrgans pròxims'],
      ['Los pliegues del intestino delgado captan lo digerido', 'Els plecs de l’intestí prim capten el que s’ha digerit'],
      ['Al final, lo absorbido viaja por los capilares', 'Al final, el que s’ha absorbit viatja pels capil·lars'],
    ],
    inicio: ['Empieza en la boca, con los dientes y una secreción', 'Comença a la boca, amb les dents i una secreció'],
    intrusas: [
      [['Filtración en el riñón', 'Filtració al ronyó'], ['El riñón filtra la sangre: es excreción, no digestión', 'El ronyó filtra la sang: és excreció, no digestió']],
      [['Intercambio de gases en los alvéolos', 'Intercanvi de gasos en els alvèols'], ['Los alvéolos son del aparato respiratorio, no del digestivo', 'Els alvèols són de l’aparell respiratori, no del digestiu']],
    ],
  },
  {
    id: 'e34-excrecion', familia: 'e34-nutricion', tema: 'natural', dificultad: 3,
    pregunta: ['¿Cómo se forma y se elimina la orina?', 'Com es forma i s’elimina l’orina?'],
    pasos: [
      ['La sangre llega por la arteria renal', 'La sang arriba per l’artèria renal'],
      ['Filtración en el glomérulo', 'Filtració en el glomèrul'],
      ['Reabsorción en el túbulo', 'Reabsorció en el túbul'],
      ['La orina baja por el uréter', 'L’orina baixa per l’urèter'],
      ['Se acumula en la vejiga', 'S’acumula en la bufeta'],
      ['Sale por la uretra', 'Ix per la uretra'],
    ],
    uniones: [
      ['La arteria renal lleva la sangre con desechos a las nefronas', 'L’artèria renal porta la sang amb residus a les nefrones'],
      ['En el túbulo se recuperan el agua y las sustancias útiles', 'En el túbul es recuperen l’aigua i les substàncies útils'],
      ['Lo que queda es orina, que sale del riñón por el uréter', 'El que queda és orina, que ix del ronyó per l’urèter'],
      ['El uréter lleva la orina hasta la vejiga', 'L’urèter porta l’orina fins a la bufeta'],
      ['Cuando la vejiga se llena, la orina sale por la uretra', 'Quan la bufeta s’ompli, l’orina ix per la uretra'],
    ],
    pistas: [
      ['En un ovillo de capilares, el plasma sale de la sangre', 'En un cabdell de capil·lars, el plasma ix de la sang'],
      ['Un tubo de la nefrona recupera lo que sirve', 'Un tub de la nefrona recupera el que servix'],
      ['Lo que sobra sale del riñón por un conducto', 'El que sobra ix del ronyó per un conducte'],
      ['La orina se guarda en un saco elástico', 'L’orina es guarda en un sac elàstic'],
      ['Al final sale al exterior por otro conducto', 'Al final ix a l’exterior per un altre conducte'],
    ],
    inicio: ['Empieza cuando la sangre con desechos llega al riñón', 'Comença quan la sang amb residus arriba al ronyó'],
    intrusas: [
      [['Absorción en el intestino', 'Absorció a l’intestí'], ['El intestino absorbe nutrientes: es digestión, no excreción', 'L’intestí absorbix nutrients: és digestió, no excreció']],
      [['Sudor en la piel', 'Suor a la pell'], ['El sudor también excreta, pero no forma la orina', 'La suor també excreta, però no forma l’orina']],
    ],
  },

  /* ── Historia y sociedad, 3.º de ESO: población y economía (6) ── */
  {
    id: 'e34-demografia', familia: 'e34-geografia', tema: 'social', dificultad: 3,
    pregunta: ['La transición demográfica: ¿cómo cambia la población de un país?', 'La transició demogràfica: com canvia la població d’un país?'],
    pasos: [
      ['Muchos nacimientos y muchas muertes', 'Molts naixements i moltes morts'],
      ['Mejoran la higiene y la medicina', 'Milloren la higiene i la medicina'],
      ['Baja la mortalidad', 'Baixa la mortalitat'],
      ['La población crece muy deprisa', 'La població creix molt de pressa'],
      ['Baja la natalidad', 'Baixa la natalitat'],
      ['Población estable y envejecida', 'Població estable i envellida'],
    ],
    uniones: [
      ['Con la industrialización mejoran la higiene, la alimentación y la medicina', 'Amb la industrialització milloren la higiene, l’alimentació i la medicina'],
      ['Con mejor salud muere menos gente, sobre todo menos niños', 'Amb millor salut mor menys gent, sobretot menys xiquets'],
      ['Siguen naciendo muchos niños y mueren pocos: la población se dispara', 'Continuen naixent molts xiquets i en moren pocs: la població es dispara'],
      ['Con la vida urbana y el trabajo de las mujeres, nacen menos niños', 'Amb la vida urbana i el treball de les dones, naixen menys xiquets'],
      ['Con pocos nacimientos y pocas muertes, la población envejece', 'Amb pocs naixements i poques morts, la població envellix'],
    ],
    pistas: [
      ['Llegan avances que hacen la vida más sana', 'Arriben avanços que fan la vida més sana'],
      ['Por eso, cada año muere menos gente', 'Per això, cada any mor menys gent'],
      ['Nacen muchos y mueren pocos', 'Naixen molts i en moren pocs'],
      ['Las familias empiezan a tener menos hijos', 'Les famílies comencen a tindre menys fills'],
      ['Al final hay pocos jóvenes y muchas personas mayores', 'Al final hi ha pocs joves i moltes persones majors'],
    ],
    inicio: ['Empieza en una sociedad agraria con epidemias y hambre', 'Comença en una societat agrària amb epidèmies i fam'],
    intrusas: [
      [['Sube la mortalidad infantil', 'Puja la mortalitat infantil'], ['En la transición la mortalidad infantil baja, no sube', 'En la transició la mortalitat infantil baixa, no puja']],
      [['Llegada a América', 'Arribada a Amèrica'], ['Es un hecho histórico, no una fase de la transición demográfica', 'És un fet històric, no una fase de la transició demogràfica']],
    ],
  },
  {
    id: 'e34-movil', familia: 'e34-geografia', tema: 'social', dificultad: 3,
    pregunta: ['Un producto global: ¿cómo se fabrica y llega un teléfono móvil?', 'Un producte global: com es fabrica i arriba un telèfon mòbil?'],
    pasos: [
      ['Se extraen minerales como el coltán', 'S’extrauen minerals com el coltan'],
      ['Se fabrican los componentes', 'Es fabriquen els components'],
      ['Se monta el teléfono', 'Es munta el telèfon'],
      ['Un barco lo transporta', 'Un vaixell el transporta'],
      ['Se vende en una tienda', 'Es ven en una botiga'],
      ['Se reciclan sus materiales', 'Es reciclen els seus materials'],
    ],
    uniones: [
      ['Con los minerales extraídos, las fábricas hacen chips y baterías', 'Amb els minerals extrets, les fàbriques fan xips i bateries'],
      ['Los componentes de muchos países se montan en una fábrica', 'Els components de molts països es munten en una fàbrica'],
      ['Los teléfonos montados cruzan el océano en contenedores', 'Els telèfons muntats creuen l’oceà en contenidors'],
      ['Al llegar, se distribuyen a las tiendas y se venden', 'En arribar, es distribuïxen a les botigues i es venen'],
      ['Al acabar su vida útil, se recuperan sus materiales', 'En acabar la seua vida útil, se’n recuperen els materials'],
    ],
    pistas: [
      ['Con esas materias primas se hacen piezas pequeñas', 'Amb eixes matèries primeres es fan peces xicotetes'],
      ['Las piezas se juntan en una cadena de montaje', 'Les peces s’ajunten en una cadena de muntatge'],
      ['El producto viaja miles de kilómetros por mar', 'El producte viatja milers de quilòmetres per mar'],
      ['Llega al sector terciario y alguien lo compra', 'Arriba al sector terciari i algú el compra'],
      ['Cuando ya no sirve, no se tira: se aprovecha', 'Quan ja no servix, no es tira: s’aprofita'],
    ],
    inicio: ['Empieza en una mina, en el sector primario', 'Comença en una mina, en el sector primari'],
    intrusas: [
      [['Se ordeña una vaca', 'Es muny una vaca'], ['Ordeñar es de la ganadería: no sirve para hacer un móvil', 'Munyir és de la ramaderia: no servix per a fer un mòbil']],
      [['Se siembra trigo', 'Se sembra blat'], ['El trigo es un alimento: no forma parte del móvil', 'El blat és un aliment: no forma part del mòbil']],
    ],
  },
]);
