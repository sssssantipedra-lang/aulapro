# Pizarra y herramientas (Aula Live)

Petición del dueño (18-10-2026): que el apartado «Aula Live» (en la app, En clase › «Pizarra y herramientas»,
`src/pages/SecClassroom.tsx`) se parezca a Classroomscreen (classroomscreen.com/app). No se copia código ni imágenes de
esa web: se parte de lo que hace una pizarra de aula de ese tipo y se escribe aquí desde cero. **No se pudo abrir
classroomscreen.com desde la sesión que lo hizo** (el entorno bloquea esa dirección), así que el parecido sale de
la interfaz pública que se conocía, no de una comparación pantalla a pantalla.

## Lo que hay

- **Herramientas:** temporizador, ruleta (por clase), calculadora, sonómetro, contenido incrustado, reloj y fecha,
  cronómetro con vueltas, semáforo, símbolos de trabajo, dados (1 a 6), grupos (de la clase elegida, por tamaño o por
  número), marcador por equipos, plan del día con casillas, nota y código QR. «Reto» proyecta una ficha guardada
  (al salir, se sigue en la pizarra). Desde el 25-11-2026 una ficha de ejercicios o una comprensión lectora se
  proyecta un ejercicio por pantalla, con «Ver solución», un lápiz encima y deslizar el dedo para pasar
  (`ProyeccionEjercicios`; detalle en `docs/FICHAS.md`, «Proyectar una ficha»), y «Proyectar» de Recursos ya no
  pasa por la pizarra: se abre encima de Recursos y al salir se vuelve allí.
  Las nuevas están en `src/components/live/PizarraWidgets.tsx` y la lógica sin pantalla, en `src/lib/pizarraAula.ts`.
- **Ruleta con memoria** (18-10-2026, petición del dueño): quien sale queda guardado por clase (`src/lib/ruleta.ts`,
  `aulapro_ruleta_<id de clase>`) y no vuelve a salir hasta «Reiniciar lista», aunque se cierre la pizarra. Dos
  ruletas de la misma clase comparten la lista. El círculo se rehace en el siguiente giro y no al salir alguien, para
  no recolocar los sectores al enseñar el resultado; «Volver a meter en el sorteo» devuelve a quien acaba de salir.
- **Varias ventanas de cada herramienta** (19-10-2026, como Classroomscreen): cada vez que se añade desde el menú de recursos se abre
  otra ventana, hasta 24 (`MAX_VENTANAS`). Cada una es una instancia con su identificador (`timer`, `timer-2`…) y
  funciona por su cuenta: dos notas no comparten texto, dos marcadores no comparten puntos. La nueva se coloca en el
  primer hueco libre de la pizarra (`huecoLibre`) y, si no cabe sin tapar a otra, en cascada. El número sobre el icono
  dice cuántas hay abiertas. Lo que se escribe dentro de una ventana se guarda con la clave
  `aulapro_pizarra_d:<id>:<campo>` y se borra al cerrarla (`borrarDatosDeVentana`).
- **Fondos:** 4 claros y 4 oscuros (`FONDOS`). El tono decide los colores del lápiz, y lo ya dibujado se recolorea.
- **Escenas:** una disposición con nombre (qué ventanas, dónde y qué fondo), hasta 12. Guarda la disposición, no lo
  escrito dentro: al recuperarla las ventanas salen limpias. La última disposición se recupera al volver a entrar.
  Todo es del dispositivo (`localStorage`, claves `aulapro_pizarra_*`): no sale de él ni va en las copias.
- **Dibujo** (de la 2.12.0, `src/components/pizarra/Lienzo.tsx` y `src/lib/trazos.ts`): lápiz (con presión), rotulador,
  subrayador translúcido y borrador que quita solo la parte por donde pasa; tres grosores; deshacer, rehacer y «Borrar
  todo». Los trazos son vectores en dos capas, así que salen al instante, también los largos (medido en la página: unos
  12 a 20 microsegundos por movimiento). Los controles van en una barra propia (`role="toolbar"`), centrada bajo la de
  arriba y solo mientras se dibuja. **No se debe volver a un dibujo que repinte el trazo entero en cada movimiento.**
- **Minimizar para aprovechar la pantalla** (19-10-2026, petición del dueño): cada ventana tiene en su asa un botón de
  minimizar que la reduce a un icono de 44 px en su misma esquina (`Ventana.min`, `LADO_MINIMIZADA`). La ventana sigue
  montada, oculta con `display: none`, así que un temporizador o un cronómetro siguen contando. La barra de arriba
  tiene «Minimizar todas las ventanas» (que pasa a «Restaurar todas») y «Ocultar las barras»: quita las dos barras, la
  de dibujo y el dock, y deja solo un botón discreto arriba a la izquierda para volver. Con la pantalla completa, la
  pizarra ocupa todo. Lo minimizado se recuerda al volver y viaja con las escenas.
- **Pantalla completa:** solo si el sistema lo permite; en el WebView de Android puede no hacerlo.

## Aspecto (decisión del dueño, 19-10-2026: «más minimalista y organizado, hay demasiados elementos juntos»)

- Barra superior de **solo iconos** (lápiz, fondo, escenas, pantalla completa) con el nombre al pasar el ratón. La
  paleta del lápiz es una barra aparte, centrada, que solo sale mientras se dibuja.
- (Hasta el 8-12-2026) barra inferior de **solo iconos en cuatro grupos**: tiempo (temporizador, cronómetro, reloj), clase (semáforo,
  símbolos, plan, nota), participación (ruleta, grupos, dados, marcador) y recursos (calculadora, sonómetro,
  contenido, QR), y «Reto» al final.
- **Las herramientas no tienen tarjeta** (19-10-2026, petición del dueño: «en lugar de tarjetas, que ocupen menos
  espacio; la ruleta, por ejemplo, directamente»): cada una se pinta sobre la pizarra, sin fondo, cabecera ni relleno.
  Se arrastra desde cualquier parte que no sea un control (`cancel` de `Rnd`); al pasar el ratón sale arriba a la
  derecha una pastilla con un asa y la X (siempre visible en pantallas táctiles, `@media (hover: none)`). Las ventanas
  por defecto son unos 60 px más pequeñas que con tarjeta.
- **El color sigue al fondo:** el contenedor de la pizarra define `--pz-rgb` (blanco sobre fondos oscuros, azul pizarra
  `15,23,42` sobre claros) y las herramientas escriben con `rgba(var(--pz-rgb), x)` en vez de blanco fijo. `--pz-accent`
  es el color de cada herramienta (solo en su botón principal) y `--pz-ac`, ese mismo color mezclado con la tinta para
  poder usarlo como texto en cualquier fondo. Una herramienta nueva no debe escribir colores fijos claros ni oscuros.
- Las barras y los menús siguen siendo una superficie plana de un solo color (`#1e2433`), sin degradados ni brillos.
  Los botones principales son sólidos.
- Los menús de fondo y de escena son una cuadrícula de muestras y una lista, sin textos explicativos salvo cuando aún
  no hay ninguna escena.

## En el móvil y la tableta (2-11-2026, petición del dueño tras probarla en el iPhone)

- La pizarra mide justo lo que queda bajo la barra del móvil y las pestañas (`.pz-raiz` en `src/index.css`, con `--m-top-h` y `--hub-h`, en `dvh`): la página no se desplaza. Antes le sobraban los 52 px de la barra del móvil, la página se podía desplazar y sus barras quedaban encima de las pestañas.
- (Hasta el 8-12-2026) la barra de herramientas de abajo (`.pz-dock`) se colocaba solo con su clase de `index.css`, sin clases de Tailwind, por un fallo del iPhone. Se quitó con la barra; la regla sigue valiendo para cualquier barra nueva centrada.
- **En el móvil se pliega** (petición del dueño, el mismo día): el último botón de la barra («Plegar las herramientas») la deja en un botón «Herramientas» abajo a la izquierda, a la altura del de ayuda; se recuerda en el dispositivo (`aulapro_pizarra_herramientas_plegadas`). Para dejar la pizarra entera ya estaba «Ocultar las barras», en la barra de arriba.
- La barra de arriba (`.pz-top`) cabe en una línea desde 360 px: botones de 36 px, sin el icono de la clase por debajo de 400 px y, si aun así no cupiera, baja a otra línea en vez de cortarse.
- **Ventanas más pequeñas en el móvil** (petición del dueño, el mismo día): hasta 640 px, cada ventana (ruleta, temporizador…) y lo que lleva dentro se dibujan al 70 % (`ESCALA_MOVIL`, con `zoom` en el contenido de `WidgetShell`), igual que en el ordenador pero más pequeñas: su contenido tiene medidas fijas y encogerlas sin más lo cortaba. Lo guardado (posición y tamaño) sigue en las medidas del ordenador, así que una escena guardada allí sale igual en el móvil, más pequeña; minimizada, el icono conserva su tamaño de toque.
- Una ventana nueva se coloca en un hueco que no pise las barras, medidas en la pantalla (`margenesLibres`; antes eran 70 y 84 px fijos, pensados para el ordenador), y si no hay hueco, en cascada pero nunca encima de la barra de arriba. Abajo solo se deja sitio al botón de ayuda (24 px; hasta el 8-12-2026, a la barra de abajo).
- Comprobado en Chromium a 360, 375, 390, 820, 1024, 1180 y 1280 px de ancho.

## Decisiones

- Las ventanas se pintan siempre en el mismo orden del DOM (por identificador) y el apilado va por `z-index`:
  reordenar nodos recargaría el contenido incrustado (un iframe).
- Lo que depende del azar (dados, grupos) recibe el generador como parámetro para poder probarlo.
- `scripts/web/capturar.mjs` busca los botones de la pizarra por su nombre accesible («Añadir Calculadora», «Dibujar
  sobre la pantalla», «Dejar de dibujar»…): si se cambian, se cambia también el script.

## Lo que falta

- Webcam, tiempo meteorológico, imagen propia como fondo, encuesta en pantalla (existe «Actividades con móviles»).
- Que una escena recuerde también lo escrito dentro de las ventanas.
- Comprobar en un móvil Android real (menú de recursos, pantalla completa) y en un proyector.
- Las capturas de la portada y de la demo de la web se han vuelto a hacer enteras con la 2.13.1 (19-10-2026, `web/DISENO.md`,
  sección 41). La demo vuelve a dibujar el lápiz y su paleta, el temporizador, la ruleta (con memoria) y la pantalla de
  la calculadora sobre una captura sin ellos: si cambian las medidas, los colores o las reglas de esas herramientas
  (grosores, opacidad del subrayador, colores, qué sale al girar la ruleta…), hay que cambiar también `INIT.pizarra` en
  `web/sitio/assets/demo.js` y su CSS (`.pz-*` en `demo.html`), y volver a ejecutar `scripts/web/capturar.mjs`.
- **Las ventanas se abren juntas, arriba a la izquierda, y la paleta del lápiz (que sale a 66 px del borde de arriba) tapa lo
  que haya debajo**: con el lápiz activado y la calculadora abierta, la paleta cubre su pantalla. Es del diseño actual; las
  capturas de la web reparten las ventanas a mano para que se vean bien. Si se quiere arreglar en la app, `huecoLibre`
  podría dejar libre también la franja de la paleta (`margen.arriba` de 70 a unos 120 px).

## «Dar la clase»: la sesión en el «Plan del día» (20-11-2026)

- «Dar la clase» (En clase, Inicio, Sesiones y una situación de aprendizaje guardada) abre la pizarra con la clase de la sesión y la ventana «Plan del día» (`AgendaWidget` en `components/live/PizarraWidgets.tsx`) rellena: los tres momentos con sus actividades como casillas, las imágenes y, en Educación Física, el circuito a un toque (`components/live/VisorDeClase.tsx`). La lógica está en `src/lib/darLaClase.ts`.
- **Solo se proyecta el título de la sesión y el título y la descripción de cada actividad.** Ni objetivo, ni material, ni organización, ni inclusión, ni plan B, ni la nota de cada momento de una situación de aprendizaje (`planDeSesion(s, ef, sdas)`).
- La sesión llega como un encargo que la pizarra recoge al enseñarse (`atenderEncargo` en `SecClassroom.tsx`) y no borra nada: va a la ventana que ya la tenía, a una vacía o a una nueva, y lo escrito a mano se queda. Al atenderlo, las ventanas se ajustan al tamaño que tenga la pizarra en ese momento.
- El plan no tapa otras ventanas: se minimizan solo las necesarias, el temporizador y el cronómetro los últimos (`sitioParaPlan`); en el móvil, todas.
- La ventana vacía propone la sesión de hoy de la clase elegida o la siguiente sin dar, y al marcar la última actividad sugiere darla por dada.
- La pizarra viva va en su propio `Suspense`, fuera del de las páginas (`App.tsx`): dentro, al abrir otra pantalla por primera vez las ventanas quedaban desplazadas al doble de su sitio.
- Con las 24 ventanas ocupadas (25-11-2026), «Dar la clase» no cierra nada: si no hay un «Plan del día» que le sirva, la pizarra avisa de que no caben más ventanas y el plan entra en el hueco de la próxima que cierre el docente o, si deja sitio, al cargar una escena (`sitioDelPlan`, `planEnEspera`, `cargarEscena`); con una escena de 24 ventanas sigue esperando y el aviso sigue. El aviso se coloca debajo de la barra de arriba (en el móvil, de todas sus filas) y de la de dibujar, y por debajo de los paneles de «Fondo» y «Escenas».
- Pendiente: «Traer la sesión de hoy» en un plan abierto a mano en el móvil se queda encima de otras ventanas; lo guardado en las ventanas es del dispositivo, no del perfil; al recuperar una escena, una ventana con el mismo identificador puede seguir enseñando su sesión hasta recargar (deducido del código).

## La pizarra sigue viva al cambiar de pantalla (19-11-2026)

- Antes la pizarra se desmontaba al salir de ella: pasar lista o anotar actitud a mitad de clase costaba el temporizador en marcha, los grupos formados y lo dibujado. Ahora, una vez abierta, se queda montada y oculta (`PizarraViva` y `pizarraViva` en `src/App.tsx`) y al volver está como se dejó. Se suelta sola a los veinte minutos de haber salido de ella (para no dejar abierto el micrófono del medidor de ruido ni un vídeo; el plazo no se reinicia al pasar de una pantalla a otra, y con un temporizador en marcha espera, `lib/ocupado.ts`) y al cambiar de perfil. Mientras está montada, la app no se recarga para poner una versión nueva. Pendiente: que el medidor de ruido suelte el micrófono mientras la pizarra está oculta.
- Consecuencias que hay que tener en cuenta: oculta mide cero, así que el ajuste de las ventanas al tamaño no actúa entonces (`ajustar` en `SecClassroom.tsx`); una ficha mandada a proyectar llega como cambio de la propiedad `projectFicha`, no solo al montar (desde el 25-11-2026 Recursos ya no la usa: proyecta encima de sí misma; la propiedad queda para otra pantalla que quiera mandar una ficha a la pizarra), y lo mismo la clase (`claseInicial`), que se vuelve a mirar en cada entrada y desde el 20-11-2026 es la clase activa (la de ahora según el horario o, sin clase en ese momento, la última usada: `claseAlAbrirAhora`, `src/lib/claseActiva.ts`); y en el documento sigue habiendo elementos de la pizarra aunque no se vean, cosa que tienen que saber las pruebas y `scripts/web/capturar.mjs` (que recarga la app para recolocar las ventanas).
- El temporizador va por el reloj (hora de fin), no restando un segundo por impulso: con la pestaña oculta o la tableta bloqueada ya no se retrasa.

## «Tirar de la cuerda»: el juego del dueño (25-11-2026)

**Desde el 26-11-2026 el botón del mando y la tarjeta de Recursos abren la galería de juegos por áreas** (`docs/JUEGOS.md`), y de ahí se abre este juego; sus piezas comunes (el botón, el teclado de los nombres y lo de estar abierto) pasaron a `components/juegos/Boton.tsx`, `EditorNombre.tsx` y `usoJuego.ts` sin cambiar lo que hacen.

Petición del dueño: integrar su juego, que dejó a medias en un HTML suelto para Google Sites (Tailwind por CDN, imágenes en postimg, tres dificultades sueltas), «adaptado para móvil, tablet y PC o pantalla digital», con multitoque para que los dos equipos toquen a la vez y por niveles de Primaria y ESO. Se abre en los dos sitios que pidió: el botón del mando, al final de la barra de herramientas de la pizarra (`setJugando` en `pages/SecClassroom.tsx`; la pizarra sigue viva debajo, con su temporizador y su dibujo) y la tarjeta «Tirar de la cuerda» de «Juegos para la clase» en Recursos (`jugando` en `pages/Resources.tsx`). Al salir (X, Esc o el botón de atrás, que pulsa su «Salir» como en cualquier diálogo, `lib/loAbierto.ts`) se vuelve a donde se estaba. Si la pizarra se oculta con el juego abierto (otra pantalla), el juego se cierra solo y la música se para (`ResizeObserver` que ve el tamaño 0).

- **Piezas**: la pantalla, `components/juegos/TirarDeLaCuerda.tsx` (cargada con `lazy`, solo al abrirla), y todo lo que no es pantalla, `lib/juegos/cuerda.ts` (niveles, preguntas, teclado, nombres, vista y la partida como reductor puro con el azar de semilla dentro del estado), con pruebas en `lib/juegos/cuerda.test.ts` (1500 preguntas por nivel, tipo y cifras: enteras, correctas con la jerarquía de verdad, cada número y cada resultado dentro de su rango, divisiones exactas, sin negativos en Primaria, que caben en el teclado y sin repetir) y `components/juegos/TirarDeLaCuerda.test.tsx`. Estilos en `src/estilos/cuerda.css` (CSS propio: nada de Tailwind por CDN) y textos en `src/i18n/tanda/cuerda.ts`.
- **Multitoque**: cada tecla de los equipos (y del teclado de los nombres) actúa en `pointerdown` (no en `click`, que el navegador no da con dos dedos a la vez), con su `preventDefault` solo en ese botón (ningún manejador global, ni capturas de puntero cruzadas), y el juego entero lleva `touch-action: none` (ni zoom ni desplazamiento con los dedos). **Los demás botones** (portada, ajustes, ganador y controles, `alSoltar` en `Boton`) actúan con el `click` de siempre, al soltar, con `touch-action: manipulation`: así la lista de los ajustes, que en un móvil tumbado no cabe, se desplaza con el dedo aunque se empiece encima de una opción (antes la elegía). **Salir y volver al inicio en mitad de una partida piden un segundo toque** («Toca otra vez la X para salir de la partida», tres segundos), porque los controles quedan entre los dos teclados; con el teclado, Escape o el botón de atrás (que pulsa «Salir» por código, `detail` 0) salen a la primera, y con la partida acabada también. Una pulsación larga no abre el menú del navegador (`contextmenu`). Mientras el juego está abierto, los atajos de la app con Ctrl o ⌘ (el buscador, «Deshacer») no le llegan. La partida es un `useReducer`: dos toques en el mismo instante se atienden los dos y en orden. El teclado físico activa con un `click` sin puntero (`detail` 0). Comprobado con toques simultáneos reales de Chromium (CDP `Input.dispatchTouchEvent` con dos dedos a la vez, un dedo apoyado mientras el otro teclea, borrar y «Go» de los dos en el mismo instante y un segundo «Go» rápido) en 1024 x 768, 768 x 1024 y 390 x 844 cara a cara: sin un toque perdido, sin zoom y sin desplazamiento.
- **Vistas**: en horizontal (pantalla digital, ordenador, tableta tumbada, móvil tumbado), tres columnas: el equipo rojo a la izquierda, la cuerda en el centro y el azul a la derecha; en vertical (móvil, tableta en vertical), cara a cara, con el equipo azul arriba y girado 180°, como el «mobile-mode» del original. Lo decide solo el tamaño y la orientación (`vistaPara`); un botón la cambia mientras no se gire la pantalla, **solo si la otra cabe** (`vistasPosibles`: tres columnas desde 640 px de ancho y 340 de alto, cara a cara desde 560 de alto), así que en un móvil no sale (en tumbado, cara a cara dejaba los teclados fuera de la pantalla; en vertical, tres columnas montaba unas teclas encima de otras). Letra y teclas crecen con la pantalla (`vmin`) para leerse desde el fondo del aula en 1920 x 1080; ninguna tecla baja de 44 px (comprobado en 1920 x 1080, 1280 x 720, 1024 x 768, 768 x 1024, 390 x 844, 844 x 390 y 667 x 375). **La pregunta se mide de verdad** (`TextoPregunta`): toma la letra más grande con la que cabe en una línea en su caja (89 px en 1920 x 1080) y, si ni con 16 px cabe, se parte solo por un espacio de fuera de los paréntesis, nunca dentro de «(−9 + 3)», entre un número y su «%» ni antes del «= ?» (`preguntaEnPantalla`). Los exponentes van con `<sup>` en la letra del juego (los superíndices de Unicode salían de otra letra, finos y diminutos). La respuesta escrita, hasta «−12345», cabe siempre en su casilla (unidades de contenedor). La cuerda se mueve un 18 % de su ancho a cada lado y ocupa como mucho el 72 % del escenario: el robot que gana ya no se corta.
- **Juego**: portada con los dos robots, los nombres de los equipos (se cambian tocándolos, con un teclado del juego con Ñ, tildes y Ç, QWERTY si caben teclas de 44 px y en orden alfabético si no, o con el teclado del ordenador; hasta 12 letras, en mayúsculas; vacío vuelve al de siempre) y el pie **«Santi Pedra - AulaPro»** (sustituye al del HTML; el aviso de Google Sites se quitó). Después, nivel, operación, las cifras del segundo número (solo en 5.º y 6.º) y **puntos para ganar (3, 5 o 7)**, que se recuerdan en el dispositivo (`aulapro_cuerda`); el nivel de partida es el de la clase activa (en la pizarra, la de su selector; en Recursos › Juegos, la de la regla común, `claseAlAbrirAhora`, desde el 2-12-2026: la del formulario de crear ficha ya no se ve junto a la galería), por su etapa y su curso o, sin ellos, por su nombre (`nivelDeClase`). Cuenta atrás de 3, 2, 1, ¡ya! (800 ms cada uno), **sin las preguntas a la vista** hasta el «¡ya!» (se veían y se podía ir calculando); cada acierto alterna el fotograma de tirar de su lado y el neutro y mueve la cuerda hacia su lado. **Un fallo enseña la pregunta fallada con su respuesta** («7 + 9 = 16», en rojo) y deja el teclado de ese equipo en espera 1,2 s (`ESPERA_FALLO`): teclear al azar ya no compensa y el alumnado ve en qué se ha equivocado. Tras responder, bien o mal, pregunta nueva. La barra de debajo de los robots dice dónde va la cuerda. Al ganar, confeti (en un lienzo dentro del juego, para que se vea también a pantalla completa), «¡Victoria de …!», los aciertos de cada uno, «Jugar otra vez» (mismos ajustes) y «Cambiar el nivel», que **no se pueden pulsar hasta 1,5 s después** (`ESPERA_FIN`: quien seguía tecleando reiniciaba la partida sin querer), y los controles encima de todo (antes la capa del ganador los tapaba y no se podía salir ni callar la música con el dedo). Cara a cara, la cuenta atrás y el «¡Victoria de …!» salen también girados para el equipo azul. Con «reducir movimiento», sin rebotes, sin parpadeo de los robots ni confeti.
- **Niveles** (desde el 25-11-2026, **los rangos de las cuatro operaciones son los que indicó el dueño**, que mandan sobre los de antes; el resto sigue la decisión tomada con el currículo LOMLOE, RD 157/2022 y RD 217/2022; las respuestas son siempre enteras y caben en el teclado, seis caracteres con el signo). Las operaciones de cada nivel y su nombre en los ajustes salen de `operacionesDe`; un ajuste recordado que ya no existe en el nivel (la multiplicación de 1.º y 2.º) se vuelve «Mezcla» (`tipoParaNivel`). Indicación del dueño: «Los niveles de primero y segundo de primaria deben ser operaciones con números del 0 al 20. En sumas y restas, números del 1 al 10. En tercero y cuarto de primaria, sumas hasta el 50 y restas hasta el 25. En tercer ciclo ya se pueden poner sumas y restas de números mayores, y en la ESO ya de cualquier número menor de 4 cifras. Multiplicaciones y divisiones en tercero y cuarto de primaria deben ser de una cifra. En quinto y sexto de una o dos a elegir. Es decir, que hay que hacer multinivel. En primero, segundo, tercero y cuarto de ESO, ya un poco más complicadas. Lo mismo con las divisiones.»
  - *1.º y 2.º de Primaria*: **solo sumas y restas** (y «Mezcla» de las dos), con **cada número de 1 a 10** y resultados de 0 a 20 («7 + 9», «9 − 6»). Las restas nunca dan negativo, y 0 solo una de cada veinte, más o menos («4 − 4»); las demás salen variadas, todas las parejas con la misma probabilidad salvo «x − 1» y las que dan 1, a la mitad (revisión del 25-11-2026: al elegir primero el minuendo, «2 − 1» salía una de cada diez y casi un tercio de las restas eran «x − 1»; ahora, alrededor del 12 % cada una). La multiplicación y la división no están: el RD 157/2022 solo pone la suma y la resta en el «Sentido de las operaciones» del primer ciclo y deja la construcción de las tablas y la división como reparto para el segundo (igual Madrid, Decreto 61/2022, y Andalucía; la Comunitat Valenciana habla de iniciarse en su significado, no de tablas con «×» y «:»).
  - *3.º y 4.º*: sumas con **resultado hasta 50** («38 + 12»), restas con el **minuendo hasta 25** y resultado de al menos 1 («23 − 8»), multiplicaciones de **una cifra por una cifra** (de 2 a 9, sin «× 1» ni «× 0») y divisiones exactas con **divisor y cociente de una cifra** (de 2 a 9: «42 : 6»).
  - *5.º y 6.º*: sumas y restas de **números de dos cifras** (resultado de la suma hasta 198; las restas, de al menos 1). Multiplicación y división con la elección **«Cifras del segundo número»** (`CifrasCuerda`, `usaCifras`), que sale en los ajustes solo en este nivel y solo con «Multiplicación», «División» o «Mezcla», y se recuerda con los demás ajustes (`cifras` en `aulapro_cuerda`): con **una cifra**, dos cifras por una («26 × 5») y divisiones exactas de un número de dos o tres cifras entre una cifra con cociente de dos cifras («378 : 9»); con **dos cifras**, dos cifras por dos (el segundo, de 11 a 39: «32 × 16») y divisiones exactas entre un divisor de dos cifras (de 11 a 49) con cociente de una o dos cifras y un dividendo de tres cifras como mucho («989 : 43»; los de cuatro cifras son de 1.º y 2.º de ESO). En los ajustes, cada opción lleva un ejemplo de la operación elegida («12 × 7» y «23 × 14» con la multiplicación, «84 : 6» y «312 : 24» con la división, los dos con la mezcla), y en inglés los signos de los ajustes son los del juego («×» y «÷»). En «Mezcla», las sumas y las restas son las del nivel y las multiplicaciones y divisiones siguen las cifras elegidas. El segundo número es siempre el de las cifras elegidas, así que no cambia de sitio.
  - *ESO, las cuatro operaciones* (nuevas en los dos niveles, y dentro de «Mezcla», que las reparte con las de abajo): sumas y restas de **números naturales de hasta tres cifras** («857 + 38», «403 + 542»); **las restas pueden dar negativo**, una de cada cinco en 1.º y 2.º y dos de cada cinco en 3.º y 4.º («246 − 429»), y nunca 0. *1.º y 2.º*: tres cifras por una o dos por dos («384 · 9», «47 · 38», con el segundo hasta 59) y divisiones exactas de un dividendo de tres o cuatro cifras entre una o dos cifras («3528 : 6», «1386 : 33»). *3.º y 4.º*: tres cifras por dos («263 · 13», el primero hasta 899 y el segundo hasta 49) y divisiones exactas entre un divisor de dos cifras (hasta 49) con cociente de dos o tres cifras («8413 : 47»); una de cada cinco lleva **un número negativo** («231 · (−17)», «−10496 : 41»). En 5.º y 6.º y en ESO, **ningún factor ni divisor de varias cifras acaba en 0** (`noRedondo`): «60 × 11» o «420 : 20» se hacen quitando el cero. Estos topes (39, 49, 59, 899) los fija el código para que se calcule en un juego de velocidad; el dueño puede cambiarlos.
  - *1.º y 2.º de ESO*: **Números enteros** (sumas y restas de −20 a 20 con algún negativo siempre, productos y cocientes exactos sin factores ±1 y con **tantos resultados negativos como positivos**, para que el signo no se adivine, y jerarquía con dos operaciones: «−5 + 3 · (−2)», «(−5 + (−3)) · 4»); **Potencias y raíces** (potencias de exponente natural hasta 1000, y las de 10 hasta 10 000, también de base negativa entre paréntesis, raíces cuadradas exactas hasta √225, producto y cociente de potencias de la misma base y potencia de una potencia, con resultado numérico); **Porcentajes** (el 5, 10, 20, 25, 30, 40, 50 o 75 % de cantidades redondas, de 20 en 20 o de 25 en 25 hasta 300, y aumentos y rebajas con esos porcentajes).
  - *3.º y 4.º de ESO*: más difícil por la forma, no por números enormes (es un juego de velocidad, se calcula de cabeza): enteros con paréntesis y tres operaciones o tres factores, sin ±1; potencias con resultado hasta 1000 (y las de 10, hasta 100 000), con exponente 0 y la diferencia entre −2⁴ y (−2)⁴, raíces cuadradas hasta √625 y cúbicas, también de negativos («∛(−27)»), y propiedades encadenadas («2⁵ · 2³ : 2⁴», «2³ · 5³») cuyo resultado también se calcula de cabeza (nada de 6⁵ ni de 3⁸); porcentajes menos redondos (12, 15, 35, 120 %…) de cantidades redondas hasta 500, aumentos y rebajas con ellos, el porcentaje inverso («15 % de ? = 30», con un solo «=») y un aumento seguido de una rebaja con cada paso entero, de cantidades hasta 700, escrito con palabras («400 aumentado un 25 % y luego rebajado un 20 %»; con 800 solo una combinación daba cuatro cifras y casi nunca tenía pareja para el otro equipo).
  - Notación: «×» y «:» en Primaria; «·» y «:» en ESO, y en inglés «×» y «÷» (`preguntaEnPantalla`); el signo menos tipográfico (−) y los negativos entre paréntesis detrás de una operación. **En ESO el teclado lleva la tecla del signo** en todos sus tipos (no delata si la respuesta es negativa); en Primaria no.
  - **Los dos equipos reciben preguntas distintas de la misma dificultad** (revisión del 25-11-2026: antes cada uno sacaba la suya y en «Mezcla» salía «48 : 24» contra «2195 + 489»). La pregunta n.º k de un equipo tiene la misma forma que la n.º k del otro (`firma`: la operación, cuántas cifras tiene cada número, cuántos negativos lleva y cuántas cifras tiene la respuesta y, en las cuatro operaciones, si es negativa: «718 − 523» no se empareja con «523 − 718»; `Partida.moldes`), cada uno a su ritmo; más del 95 % de las parejas coinciden en todo (prueba en `cuerda.test.ts`) y las demás, en la operación. Ninguno repite la que acaba de responder ni la que tiene el otro, **la n.º k de un equipo nunca es la misma que la n.º k del otro** (`Partida.textos`; antes, en cara a cara, en las potencias de 3.º y 4.º de ESO un 7 % de las veces los dos tenían la misma y uno podía copiar al otro: con una forma que solo tiene una pregunta, «∛8» o «10⁴», el otro equipo recibe otra de la misma operación, así que en esas potencias coincide la forma en un 90 % de las parejas en vez de un 96 %), y las 16 últimas de la partida no vuelven si hay otras (`Partida.recientes`). Con la partida ganada no se saca otra pregunta.
- **Dibujos y música, dentro de la app** (`public/juegos/cuerda/`): los dos robots (fondo gris quitado, 440 px de alto) y los tres fotogramas de tirar, en WebP (unos 230 KB en total); la música es «Circuitos en Llamas», del dueño (hecha con Suno, plan de pago, según él; pasada a 128 kbps, unos 2,4 MB, sin la carátula ni el nombre de su cuenta en las etiquetas). Nada del juego se pide a terceros. La música **no se guarda al instalar la app**: `vite.config.ts` deja fuera de la precarga los `.mp3` y `web/app/sw.js` los manda directos a la red (el navegador los pide a trozos; prueba en `web/pruebas/sw.test.js`); sin conexión, el juego funciona sin música. La CSP ya admite `media-src 'self'`. Suena solo tras un gesto («¡A jugar!»), en bucle, al 25 % del volumen; se calla con el altavoz (se recuerda en el dispositivo, `aulapro_cuerda_silencio`), se pausa con la pestaña oculta y se para y se suelta al salir.
- **Mientras está abierto**, la versión nueva no se instala (`.cuerda` en `docenteOcupado` de `platform/web.ts`; en la pizarra ya lo impedía `.pz-raiz`), la pantalla no se apaga si el navegador lo permite (`navigator.wakeLock`) y la página de debajo no se desplaza. Nada sale del dispositivo: ni la privacidad ni las condiciones cambian.
- **Revisión del 25-11-2026** (tres revisores: código, multitoque, matemáticas y pantalla): todo lo que se cambia arriba en negrita o con «antes». Se descartó dar pista visual de que la lista de los ajustes se desplaza más allá de una sombra arriba y abajo de la lista, y se dejó el nombre largo de un equipo cortado con puntos suspensivos en la tarjeta de la partida (en la portada ya se parte en dos líneas).
- **Sin comprobar**: dedos reales en una tableta y en una pantalla digital táctil (se probó con toques simulados de Chromium), Safari en el iPad y el iPhone (la pantalla completa no existe en el iPhone; el botón no sale), la música en un iPhone con el interruptor de silencio, y que los rangos de cada nivel (sobre todo los topes que puso el código dentro de lo que pidió el dueño) los dé por buenos un maestro y un profesor de matemáticas.

## Manipulativos y menú lateral de recursos (7-12-2026)

Petición del dueño: «entra en la página web Polypad, que es una especie de pizarra digital matemática, y quiero que
integremos esas cosas en nuestra pizarra digital de la app y que organicemos los recursos de manera que se entienda
mucho mejor, con un menú en la parte lateral derecha desplegable, con el que se pueda añadir o retirar cosas».
**De Polypad solo se han tomado ideas de funcionamiento** (qué manipulativos hay y para qué sirven): ningún código,
dibujo, texto ni nombre de marca. Todo está dibujado aquí, con SVG.

- **Menú lateral derecho** (`components/pizarra/PanelRecursos.tsx`, `estilos/panelRecursos.css`, cuentas en
  `lib/recursosPizarra.ts` con pruebas). Plegado, una pestaña «Recursos» en el borde derecho, a media altura (abajo a
  la derecha está la ayuda); abierto, un panel de 340 px con dos pestañas: **«Añadir»** (todo por categorías plegables:
  tiempo, organizar la clase, participación, utilidades, números, fracciones, geometría, medida, álgebra y funciones,
  azar y datos, dinero y proyectar y jugar; con buscador por nombre, descripción y palabras, sin tildes) y **«En la
  pizarra (N)»** (cada ventana con «Mostrar» y «Retirar», cada tipo de pieza con cuántas hay y «Retirar», el dinero
  puesto en total y «Retirar todo de la pizarra», con un segundo toque). Tocar una fila la añade; arrastrarla la suelta
  donde se quiera. **Desde el 8-12-2026 no hay barra de abajo** (petición del dueño: «Elimina la barra de bajo y que el
  docente escoja desde el lateral»): el menú es el único sitio desde el que se añade algo, también las quince
  herramientas de siempre, «Proyectar una ficha» y «Juegos para la clase» (una prueba de `registroManipulativos`
  lo exige). Se abre con la pestaña del borde o con el botón de las figuras de la barra de arriba, que también lo
  pliega. Se quitaron con ella las estrellas, «Personalizar la barra de abajo» y la barra plegada del móvil; las
  claves `aulapro_pizarra_barra` y `aulapro_pizarra_herramientas_plegadas` que quedaran en un dispositivo ya no se
  leen. Abierto o plegado se recuerda en el dispositivo (de partida, abierto desde 1280 px de ancho). **No es un diálogo**
  (`role="complementary"`, sin `aria-modal`): el botón de atrás no lo cierra. En el móvil ocupa toda la pizarra, por
  encima del botón de ayuda. Lo nuevo no se coloca debajo del menú (`margenesLibres` le da un margen `derecha`).
- **Piezas libres** (`lib/manipulativos/`, con pruebas; capa en `components/pizarra/CapaPiezas.tsx`): se arrastran, se
  giran (asa o dos dedos), se voltean, se duplican, cambian de color, encajan con el imán (bordes, vértices o sectores)
  y tienen deshacer y rehacer propios (en la barra de arriba solo cuando hay piezas, junto al imán, y Ctrl+Z con la
  pieza elegida). Van encima de lo dibujado y debajo de las ventanas; mientras se dibuja no se tocan. Hasta 300
  (`MAX_PIEZAS`), guardadas en el dispositivo (`aulapro_pizarra_piezas`), y viajan con las escenas (una escena de antes,
  sin piezas, no toca las que hay). Al añadirlas buscan un hueco entre las ventanas, como una ventana nueva, y si no
  hay, el centro de lo libre; el grupo entero queda dentro de lo que se ve. **Se mueven como en el lienzo de Canva para
  tableta** (9-12-2026, petición del dueño): tocar y arrastrar elige la pieza y la mueve a la vez; mientras se arrastra,
  sus bordes y su centro se pegan (a 8 px de pantalla) al centro de la pizarra y a los bordes y centros de las demás
  piezas, con una guía rosa de lado a lado (`lib/manipulativos/guias.ts`, con pruebas), y la barra y el asa se apartan;
  al soltar vuelve la barra, **encima de la pieza, y el asa de girar debajo** (al revés si no caben); con dos dedos se
  gira y se mueve, y **el segundo dedo puede caer fuera de la pieza** (en una tableta, una ficha pequeña no admite dos
  dedos): no suelta la selección ni llega a lo de debajo; al girar (asa o dos dedos) se enseña el ángulo; tocar el
  vacío suelta. Las piezas no se agrandan con los dedos, a propósito: su tamaño es su valor (una regleta de 3 mide tres
  unidades). **`touch-action: none` va en `.mp-pieza` y en su `svg`, no solo en el contorno**: Chrome no lo atiende dentro
  de un SVG y, en una tableta, cancelaba el arrastre con el dedo para desplazar la pantalla (se vio con toques reales de
  Chromium, CDP). Las ventanas siguen arrastrándose desde cualquier parte que no sea un control, sin guías. **Elegir,
  duplicar y ordenar, también como en Canva** (9-12-2026, mismo día): un **recuadro** arrastrado sobre el fondo elige lo
  que toca (con Mayúsculas o en «Seleccionar varias», lo suma; para que el navegador no lo tome por un desplazamiento,
  `.pz-raiz` lleva `touch-action: none` mientras hay piezas y no se dibuja); **mantener pulsada** una pieza medio segundo
  pasa a «Seleccionar varias» (franja arriba con «Hecho»): cada toque añade o quita y arrastrar una elegida mueve el
  grupo; varias elegidas llevan un marco discontinuo común. La barra lleva girar, voltear, duplicar, color, lo propio,
  borrar y **«Más»**: copiar, cortar, pegar (portapapeles de la pestaña, `portapapeles` en `CapaPiezas.tsx`; cada pegada
  se aleja 24 px más), al frente, al fondo (`alFondo`), **bloquear** (`Pieza.bloqueada`: el reductor no la mueve, no la
  gira, no la voltea ni la borra, `libres`; se guarda y viaja en las escenas, y una copia sale sin bloquear; la barra de
  lo bloqueado ofrece desbloquear y duplicar, con un candado), seleccionar varias o todas, **alinear** (varias entre
  ellas; una sola, con la pizarra) y, con tres o más, **repartir** con el mismo espacio (`lib/manipulativos/organizar.ts`,
  con pruebas). Teclado: Ctrl+A, Ctrl+C, Ctrl+X y Ctrl+V con el foco en una pieza. Familias: **números** (fichas del 0 al 9 y
  en blanco, signos, regletas del 1 al 10 y en escalera, bloques de base 10 que se rompen y se juntan, contadores y
  pares cero), **fracciones** (muros, barras y círculos de 1 a 12 partes), **geometría** (bloques de patrón, polígono
  regular de 3 a 12 lados, tangram, pentominós), **medida** (regla, transportador, escuadra, cartabón y ángulo),
  **álgebra** (fichas 1, x, x², y, y² y xy con su opuesto), **azar** (moneda, dados de 4 a 20, dominó) y **dinero**
  (monedas y billetes de euro, con el total en el menú). Una definición nueva va en `components/pizarra/piezas/` y en
  las listas de `registroManipulativos.ts` (una prueba comprueba ids, categorías y datos).
- **Herramientas nuevas en ventana** (`components/live/herramientas/`, contrato en `tipos.ts`, lógica con pruebas en
  `lib/manipulativos/`): recta numérica, marco de diez, tabla del 100, ábaco, reloj de agujas, geoplano, balanza de
  ecuaciones, ejes de coordenadas (con funciones escritas a mano, sin `eval`), máquina de funciones, lanzar monedas,
  ruleta de colores y recuento con gráfico. Se cargan al abrirlas (`lazy`), funcionan como las demás ventanas (varias,
  minimizar, escenas) y guardan lo suyo con `usePersistido(claveDatos(uid, campo))`. Las superficies que se arrastran
  dentro llevan `.hta-toca` o `.htb-arrastre`, que están en el `cancel` de `Rnd`: **una herramienta nueva que se
  arrastre por dentro necesita su clase ahí**, o mover el dedo moverá la ventana.
- **Colores de las regletas** (8-12-2026, petición del dueño): en la barra de una regleta, «Colores de las regletas»
  abre un recuadro donde se elige un número y después su color (18 muestras, «Otro color» con el selector del sistema
  y «Volver a los colores de siempre»). Cambia **todas** las regletas de ese número, no una suelta, porque el color
  es el valor. Es una preferencia del dispositivo (`aulapro_regletas_colores`, `lib/manipulativos/coloresRegleta.ts`
  con `useColoresRegleta`), no del perfil ni de las escenas; sin nada guardado, los de siempre (`COLORES_REGLETA`).
  Va por `DefinicionPieza.personalizar` (un ajuste común a todas las piezas de un tipo, con su `Panel`), que otra pieza
  puede usar.
- **La barra de la pieza elegida va encima de las ventanas** (8-12-2026): `CapaPiezas` la pinta con un portal en
  `encima`, una capa del mismo tamaño con `zIndex` 55 en `SecClassroom.tsx` (las ventanas llegan a 30 + 24, las barras
  de la pizarra van en 56). Tocar en ella no suelta la pieza (`encimaRef` en el oyente de «tocar fuera»).
- **Monedas y billetes reales** (8-12-2026, petición del dueño: «que las monedas y billetes sean los reales»): las
  monedas llevan la imagen de su **cara común** (la del valor, igual en toda la zona del euro; nunca la nacional) y los
  billetes, el **anverso de los «specimen» del BCE a 72 ppp** (serie Europa con la firma de Lagarde; el de 500 €, de la
  primera serie, el único que hay), en `public/pizarra/dinero/` y servidos desde la app (no se pide nada a nadie). Las
  prepara `scripts/pizarra/preparar-dinero.py` desde www.ecb.europa.eu. **Condiciones:** la Decisión BCE/2013/10
  permite reproducir billetes en digital sin pedir permiso si llevan la palabra «specimen» cruzada, son de una sola
  cara y no pasan de 72 ppp al tamaño real: por eso no se quita la palabra, no se usa una imagen de más resolución, no
  se recorta y no se pone el reverso detrás. La cara común de las monedas se puede reproducir en imágenes planas
  (Comunicación de la Comisión 2001/C 318/03). El dibujo propio de antes queda solo como fondo mientras carga la
  imagen (`COLORES_BILLETE`, `METAL`).
- Todo funciona sin IA y nada sale del dispositivo.
- **Sin comprobar:** un dedo real (girar con dos dedos, arrastrar desde el menú), Safari, un panel táctil del aula y
  el proyector; el selector «Otro color» en un iPad y en un Android reales. Las capturas y la demo de la web aún no
  enseñan el menú ni las piezas.
