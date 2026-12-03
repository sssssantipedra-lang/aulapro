/**
 * El banco de ESO de «Saltasílabas» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 3, «Contenido por tramo»): las frases
 * de «Frases» y, en 3.º y 4.º, las palabras compuestas y los adverbios en -mente de la «Mezcla». Escrito a mano y bien
 * escrito; se carga solo con el juego (nunca desde `i18n`).
 *
 * **Frases**: una por línea, de 5 a 10 palabras y de 0 a 3 tildes, con sus signos. Las piedras son las palabras, sin
 * tildes; el equipo pone la plumita en las que la llevan. Entre corchetes, la **trampa** (la palabra que suele fallarse:
 * «[tu] libro», «[porque]»): tras un acierto, una tarjeta pequeña explica por qué no lleva tilde. Las reglas, la familia
 * de cada frase (diacrítica, pregunta o exclamación, -mente, general, ninguna) y su molde los calcula el código
 * (`lib/juegos/tildeFrase.ts`). Las frases de 8 palabras o más con dos tildes o más son las **gigantes**.
 *
 * Criterios (además de lo que vigila la prueba, `saltasilabas.frases.test.ts`): **ninguna frase que, con otra tilde, sea
 * otra frase correcta** (en las piedras no hay tildes): nada de «llegó» sin sujeto («llego» también vale), de primeras
 * personas del pretérito que son subjuntivos («llegué» y «llegue»), de relativos que admiten la lectura interrogativa
 * («pregúntale quien ha llamado») ni de «me gusta cómo cantas» (la RAE acepta «como»); sin «solo» ni los demostrativos
 * «este», «ese», «aquel» y sus formas (la RAE admite la tilde en caso de ambigüedad, a juicio de quien escribe), y sin
 * «mas» (pero), de registro culto. Se pasó todo por un diccionario ortográfico el 2-12-2026, palabra a palabra, con
 * todas las tildes posibles, y lo que el diccionario aceptaba se revisó a mano en su frase. Sin nombres de personas.
 */

/* ── 1.º y 2.º de ESO: diacríticas de una sílaba e interrogativos directos ── */

export const FRASES_E12: readonly string[] = [
  // él y el
  'Él me dio el té a mí.',
  'Fue él quien lo vio primero.',
  'Él trae el balón al patio.',
  'El tren salió antes que él.',
  'Le dije a él que viniera.',
  'Con él aprendí a nadar.',
  'Él siempre llega el primero.',
  'Él ganó el concurso de dibujo.',
  '[El] perro de mi vecino ladra mucho.',
  'El regalo es para él.',
  'Sin él no habríamos ganado.',
  'Él y yo vamos juntos al cine.',
  // tú y tu
  'Tú tienes [tu] libro en la mochila.',
  '¿Tú sabes qué hora es?',
  'Tú eres mi mejor amiga.',
  'Lo has hecho tú sin ayuda.',
  '[Tu] mochila pesa más que la mía.',
  'Ven tú también a la fiesta.',
  '[Tu] hermano y tú sois iguales.',
  '¿Has traído [tu] cuaderno de dibujo?',
  'Si tú quieres, vamos al parque.',
  // mí y mi
  'Esto es para [ti] y para mí.',
  'A mí me gusta el té verde.',
  '¿El dibujo es para mí?',
  '[Mi] abuela vive cerca de mí.',
  'Nadie se acordó de mí.',
  'A mí no me engañas.',
  'Mi gato duerme encima de [mi] cama.',
  'Confía en mí y lo verás.',
  'Para mí, el mejor es el azul.',
  // sí y si
  '[Si] quieres, dime que sí.',
  'Él dice que sí, que lo sabe.',
  'Mi madre dijo que sí.',
  'Sí, me apetece ir al cine.',
  '[Si] llueve, nos quedamos en casa.',
  'Volvió en sí después del susto.',
  'Creo que sí podemos ganar.',
  'Pregunta [si] hay pan en casa.',
  '[Si] estudias, aprobarás el examen.',
  'Ella sí ha terminado los deberes.',
  'Respondió que sí al instante.',
  'Eso sí que es una sorpresa.',
  // sé y se
  'No sé si [se] lo dije ayer.',
  'Sé amable con tus compañeros.',
  '[Se] me ha roto el lápiz.',
  'No sé nadar muy bien todavía.',
  'Lo sé, me lo contaste ayer.',
  'Mi hermano [se] ríe de todo.',
  'Ya lo sé, no me lo repitas.',
  'Yo no sé cocinar todavía.',
  'Sé paciente con tu hermano pequeño.',
  // té y te
  'Yo [te] invito a un té caliente.',
  '¿Quieres un té con limón?',
  'Mi tía toma té cada tarde.',
  'Prepárame un té, por favor.',
  'Dale el té a [tu] madre.',
  'En invierno tomamos té con galletas.',
  '¿Me das un poco de té?',
  // dé y de
  'Quiero que me dé más tiempo.',
  'Dile que [te] dé la llave.',
  'Espero que el profesor dé buenas notas.',
  'Ojalá me dé tiempo a terminar.',
  'La casa [de] mi tía es grande.',
  'Pídele que te dé un abrazo.',
  'No le dé más vueltas al asunto.',
  'Es necesario que nos dé la razón.',
  'Cuando me dé permiso, saldré al patio.',
  // más
  'Tu perro corre más que el mío.',
  'Quiero más agua, por favor.',
  'Cada día sé más palabras.',
  'Necesitamos más tiempo para pensar.',
  'Hoy hace más frío que ayer.',
  'Lee un poco más cada noche.',
  'Mi mochila es la más pesada.',
  'Ya no quiero más, gracias.',
  // Interrogativos directos
  '¿Qué has comido hoy en el colegio?',
  '¿Dónde has dejado [tu] abrigo?',
  '¿Cuándo empieza el partido de baloncesto?',
  '¿Quién ha traído los pasteles?',
  '¿Cómo se llama tu profesora?',
  '¿Cuál es tu color favorito?',
  '¿Cuántos años tiene tu abuela?',
  '¿Por qué llegas tan tarde hoy?',
  '¿Adónde iréis en las vacaciones de verano?',
  '¿Qué te ha dicho tu madre?',
  '¿Cuánto cuesta un billete de tren?',
  '¿Dónde está la biblioteca del barrio?',
  '¿Cómo has hecho el ejercicio tan rápido?',
  '¿Quién te ha regalado la bici?',
  '¿Cuál de los dos prefieres tú?',
  '¿Cuándo vuelves a casa del campamento?',
  '¿Qué quieres para merendar hoy?',
  '¿Por qué no vienes con nosotros?',
  '¿Cómo te encuentras hoy, abuela?',
  '¿Cuántas páginas has leído hoy?',
  '¿Dónde pongo los libros de clase?',
  '¿Qué día es tu cumpleaños?',
  '¿Quién quiere más tarta de chocolate?',
  '¿Tú también vienes al cine?',
  '¿Cuánta agua hay en la botella?',
  '¿Quiénes vienen mañana a la excursión?',
  '¿Cuáles son tus libros favoritos?',
  // Con otras tildes
  '[Mi] tío está en el jardín.',
  'Después de clase, nos vemos en la plaza.',
  'El camión de [mi] padre es azul.',
  'Aquí tienes [tu] bocadillo de queso.',
  // Ninguna tilde
  '[Mi] hermano vio a su amigo.',
  '[Mi] hermano pequeño ya sabe leer.',
  '[El] tren de las nueve llega tarde.',
  '[Se] me olvidaron las llaves en casa.',
  '[Fue] a ver a su abuela.',
  '[Te] lo dio tu hermana ayer.',
  '[Si] te portas bien, iremos al parque.',
  'Le [dio] un beso a su madre.',
  'Dame [tu] mano para cruzar la calle.',
  'Para [ti] tengo una sorpresa.',
  '[Mi] tarea de hoy es corta.',
  '[El] sol se esconde por la tarde.',
  '[Se] lo di a mi amigo.',
  'Ven a jugar con [tu] hermana.',
  '[Si] puedes, trae el libro de cuentos.',
  'Pon [el] vaso encima de la mesa.',
  '[Te] veo luego en el recreo.',
  '[De] mayor quiero ser veterinaria.',
  '[Mi] amiga tiene un perro muy grande.',
  'Yo [te] espero en la puerta del colegio.',
  '[Te] he guardado un trozo de pastel.',
  'Vengo [de] la piscina con mi padre.',
  '[Se] fue sin decir nada.',
  // Gigantes: 8 palabras o más y dos tildes o más
  'El té de la abuela está muy rico.',
  '¿Tú crees que él vendrá a la fiesta?',
  'Mi madre dice que tú eres muy simpático.',
  'No sé si él querrá venir con nosotros.',
  'A mí me gusta más el zumo que la leche.',
  '¿Por qué no me dijiste que tú venías?',
  'Quiero que me dé la receta del té de menta.',
  'Él me dijo que sí, que sabía la respuesta.',
  '¿Dónde has puesto el libro que te presté ayer?',
  'Tú tienes [tu] estuche y yo tengo el mío.',
  'Para mí, el mejor regalo es pasar tiempo con él.',
  'Ya sé que tú no tienes la culpa de nada.',
  'Ojalá me dé tiempo a terminar el trabajo hoy.',
  'Si él viene, le daremos un trozo más de tarta.',
  '¿Cómo sabes tú que mi hermano está en casa?',
  'El profesor dijo que sí, que podíamos salir.',
  '¿Qué quieres tomar, un té o un zumo de naranja?',
  'Te he traído un regalo para que lo abras tú.',
  'Espero que me dé tiempo a llegar antes que él.',
  'A él le encanta el té con leche y miel.',
  '¿Cuándo vendrás a ver a [tu] abuela al pueblo?',
  '¿Quién se ha comido el último trozo de pastel?',
  '¿Por qué no te tomas un té bien caliente?',
];

/* ── 3.º y 4.º de ESO: interrogativos y exclamativos indirectos, aun y aún, por qué y porque, -mente y compuestos ── */

export const FRASES_E34: readonly string[] = [
  // Interrogativos indirectos
  'No sé qué quieres decir.',
  'No sé qué decirte, de verdad.',
  'Nos preguntamos qué habrá en la caja.',
  'No tengo ni idea de qué regalarle.',
  'No sé cuál elegir para la excursión.',
  'Dime cuál prefieres para la fiesta.',
  'Mi prima me preguntó cuánto costaba el libro.',
  'No sé cuántos alumnos vienen hoy.',
  'No sé cómo se abre la caja.',
  'Nos preguntamos cómo lo habrá hecho.',
  'Nadie sabe cómo acaba la película.',
  'No sé cuándo volverá mi padre.',
  'Todavía no sé cuándo es el examen.',
  'No sé dónde he dejado las llaves.',
  'Averigua cuántos gatos hay en el patio.',
  'No sé quién ha llamado por teléfono.',
  'No sé adónde ha ido mi gato.',
  'Pregúntale cuánto cuesta la entrada.',
  'No entiendo cómo ha podido pasar.',
  'Nadie sabe cuál será la respuesta correcta.',
  'Me gustaría saber qué opinas tú.',
  '¿Sabes cuántos días faltan para las vacaciones?',
  'Dime cuándo vendrás a visitarnos.',
  'No recuerdo dónde está mi bici.',
  // Exclamativos, directos e indirectos
  '¡Qué bien lo has hecho!',
  '¡Cuánta gente hay en la playa!',
  '¡Qué frío hace hoy en la calle!',
  '¡Cómo llueve hoy en el pueblo!',
  '¡Cuánto has crecido en un año!',
  '¡Qué susto me has dado!',
  '¡Quién pudiera volar [como] un pájaro!',
  'Mira qué bonito es el mar.',
  'No sabes cuánto me alegro de verte.',
  'Fíjate cuánto ha crecido la planta.',
  '¡Qué rápido corre tu hermano!',
  '¡Cuántas estrellas hay en el cielo!',
  '¡Qué bonito día hace hoy!',
  'Ya verás qué bien lo pasamos.',
  'No te imaginas cuánto te he echado de menos.',
  // aun y aún
  '[Aun] así, aún no ha llegado.',
  'Aún no he terminado los deberes.',
  '[Aun] estudiando poco, aprobó el examen.',
  'Lo intentaremos, [aun] sabiendo que es difícil.',
  'Aún queda un trozo de tarta.',
  'Ni [aun] así quiso venir.',
  '¿Aún no has hecho la mochila?',
  'Mi abuela aún vive en el pueblo.',
  '[Aun] cuando llueve, salimos a correr.',
  // por qué, porque y porqué
  'No entiendo por qué se enfadó.',
  'Lo hizo [como] pudo, porque quería.',
  '¿Por qué no me lo contaste?',
  'No sé el porqué de su enfado.',
  'Me fui pronto [porque] estaba cansado.',
  'Explícame el porqué de tu respuesta.',
  'No vino [porque] estaba enfermo.',
  'Dime por qué lloras tanto hoy.',
  'Te lo digo [porque] te quiero.',
  '¿Por qué siempre llegas tarde?',
  'Cada cosa tiene su porqué.',
  'Quiero saber por qué no viniste.',
  'Nos quedamos en casa [porque] llovía.',
  // -mente
  'Rápidamente entendió el ejercicio de matemáticas.',
  'Lo hizo fácilmente y sin ayuda.',
  'Mi padre habló [tranquilamente] con el vecino.',
  'Respondió [amablemente] a todas las preguntas.',
  'Comúnmente se dice de otra manera.',
  '[Felizmente], al final todo salió bien.',
  'El profesor lo explicó [claramente].',
  'Últimamente duermo muy poco por las noches.',
  'Lo leyó rápidamente antes de clase.',
  'Trabaja ágilmente con el ordenador.',
  'Cortésmente, le cedió el asiento.',
  'Leí el libro íntegramente en dos días.',
  '[Probablemente] lloverá mañana por la tarde.',
  '[Habitualmente] cenamos a las nueve.',
  'Difícilmente llegaremos a tiempo al concierto.',
  'Cómodamente sentados, vimos la película.',
  'Lógicamente, nadie quiso salir con lluvia.',
  '[Sinceramente], no sé qué decirte.',
  'Prácticamente hemos terminado el trabajo.',
  'Nos lo dijo muy cortésmente.',
  'Hablaba [lentamente] para que lo entendiéramos.',
  'Mi tía llegó puntualmente a la cita.',
  'Escuchamos [atentamente] la explicación del profesor.',
  'Dibuja [cuidadosamente] cada línea del mapa.',
  'Básicamente, hay que leer con atención.',
  'Únicamente faltan dos días para la fiesta.',
  'Automáticamente se encendieron todas las luces.',
  'Mágicamente, el conejo desapareció del sombrero.',
  'Tímidamente, mi primo levantó la mano.',
  // Compuestos
  'Mi hermana llegó en el decimoséptimo puesto.',
  'Jugamos al [baloncesto] los sábados.',
  'Mi prima cumple hoy veintidós años.',
  'Le dio un puntapié al balón.',
  'El ciempiés tiene muchísimas patas.',
  '[Asimismo], debéis traer el cuaderno.',
  'Llegaremos al mediodía en tren.',
  'El [tiovivo] de la feria gira sin parar.',
  'Necesito el cortaúñas del baño.',
  'El [parabrisas] del coche está sucio.',
  'Hoy cumplo dieciséis años, ¡qué ilusión!',
  'Mi equipo de [balonmano] ganó la liga.',
  'Se tropezó y dio un traspié.',
  'Tomamos un tentempié a media mañana.',
  'El arcoíris salió después de la lluvia.',
  'El paracaídas se abrió a tiempo.',
  // Otras tildes: hiatos, esdrújulas
  'Había una vez un país muy lejano.',
  'Mi tía leía cuentos cada noche.',
  'El búho vuela de noche sobre el bosque.',
  // Ninguna tilde
  'Ven [cuando] quieras a mi casa.',
  'Vivo [donde] vive mi abuela.',
  'El chico [que] vino ayer es mi primo.',
  'Hazlo [como] te dije ayer.',
  '[Quien] quiera venir, que levante la mano.',
  '[Cuando] termines, recoge la mesa.',
  'Es tan alto [como] su padre.',
  'Comeremos [cuando] lleguen los abuelos.',
  '[Cuanto] más lees, más aprendes.',
  '[Cuando] llueve, el patio se moja.',
  'El parque [donde] jugamos tiene columpios.',
  'Te llamo [cuando] salga del colegio.',
  'Pinta el dibujo [como] quieras.',
  'Ni [aun] corriendo llegaremos a tiempo.',
  // Gigantes: 8 palabras o más y dos tildes o más
  'No sé qué hacer con tanto tiempo libre.',
  'Mi madre buscó inútilmente las llaves por toda la casa.',
  'Todos los días me río con mis amigos.',
  'Nadie sabe por qué se apagó la luz.',
  'No entiendo por qué mi hermano se enfadó tanto.',
  'Nos preguntamos cuándo dejará de llover en el pueblo.',
  'Aún no sé qué voy a regalarle a mi abuela.',
  'Rápidamente entendió por qué el ejercicio estaba mal.',
  'Llegué tarde [porque] perdí el autobús de las ocho.',
  '¿Por qué no me dijiste dónde estabas ayer?',
  'Fácilmente podemos terminar el trabajo antes del miércoles.',
  'Mi tía cumple veintitrés años el próximo mes.',
  'Nos preguntamos quién habrá dejado la puerta abierta.',
  '¡Cuánta gente había ayer en la plaza del pueblo!',
  'Últimamente no sé qué me pasa por las mañanas.',
  'Dime cuál de los dos libros prefieres tú.',
  'No entiendo cómo ha podido terminar tan rápido.',
  'El ciempiés se escondió debajo de una piedra.',
  'Nos dijo cortésmente por qué no podíamos entrar.',
  'Mi equipo quedó en el decimoséptimo puesto de la liga.',
  'Comúnmente los búhos cazan de noche en el bosque.',
];

/* ── 3.º y 4.º de ESO, «Mezcla»: palabras compuestas y adverbios en -mente, sueltos ── */

/**
 * Las compuestas, separadas en sílabas a mano y, tras `+`, la palabra de la que salen si su tilde cambia al unirse
 * («balón» pierde la suya en «baloncesto»; «dos» no la lleva y «veintidós», sí). Sin `+`, la regla general.
 */
export const COMPUESTOS_E34 = `
  ba-lon-ces-to+balón ba-lon-ma-no+balón ba-lom-pié+balón a-si-mis-mo+así rio-pla-ten-se+río tio-vi-vo+tío
  de-ci-mo-ter-ce-ro+décimo de-ci-mo-cuar-to+décimo de-ci-moc-ta-vo+décimo de-ci-mo-no-ve-no+décimo
  de-ci-mo-quin-to+décimo de-ci-mo-sex-to+décimo de-ci-mo-sép-ti-mo+décimo fi-si-co-quí-mi-co+físico
  vein-ti-dós+dos vein-ti-trés+tres vein-ti-séis+seis die-ci-séis+seis ciem-piés+pies pun-ta-pié+pie tras-pié+pie
  ten-tem-pié+pie vai-vén+ven sin-fín+fin pa-ra-bién+bien ga-na-pán+pan
  me-dio-dí-a cor-ta-ú-ñas ar-co-í-ris pa-ra-ca-í-das su-per-hé-ro-e his-pa-no-á-ra-be pa-sa-pu-rés cor-ta-cés-ped
  sa-ca-pun-tas a-bre-la-tas la-va-pla-tos pa-sa-tiem-po rom-pe-ca-be-zas sa-ca-cor-chos a-gri-dul-ce pe-li-rro-jo
  bo-ca-ca-lle pa-ra-guas cum-ple-a-ños cor-ta-fue-gos ti-ra-chi-nas pa-ra-sol pa-ra-rra-yos tra-ga-luz con-tra-luz al-ta-voz
  por-ta-voz sin-sa-bor
`;

/**
 * Los adjetivos de los adverbios en -mente, separados en sílabas (en femenino si lo tienen): en las piedras van las
 * sílabas del adjetivo y «-mente» en la orilla. El adverbio conserva la tilde del adjetivo, o no la lleva.
 */
export const MENTE_E34 = `
  rá-pi-da fá-cil di-fí-cil cor-tés ú-til i-nú-til có-mo-da co-mún prác-ti-ca ló-gi-ca úl-ti-ma ú-ni-ca bá-si-ca
  tí-pi-ca his-tó-ri-ca e-co-nó-mi-ca á-gil há-bil dé-bil trá-gi-ca má-gi-ca tí-mi-da sim-pá-ti-ca au-to-má-ti-ca
  e-nér-gi-ca cá-li-da ín-te-gra cien-tí-fi-ca ar-tís-ti-ca es-pon-tá-ne-a mo-men-tá-ne-a sú-bi-ta có-mi-ca rít-mi-ca
  fí-si-ca quí-mi-ca
  fe-liz tran-qui-la a-ma-ble cla-ra len-ta sua-ve sin-ce-ra cui-da-do-sa a-le-gre ge-ne-ral nor-mal to-tal e-xac-ta
  na-tu-ral fi-nal es-pe-cial pro-ba-ble po-si-ble se-gu-ra li-bre dul-ce fir-me tris-te ver-da-de-ra ho-nes-ta
  sen-ci-lla ha-bi-tual gra-dual a-bier-ta a-ten-ta pun-tual
`;
