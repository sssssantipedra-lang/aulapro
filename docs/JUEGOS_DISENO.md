# Juegos para la clase: los ocho juegos nuevos y las mejoras de matemáticas

Documento de diseño (30-11-2026), hecho a partir de la petición del dueño («que hagas los juegos divertidos de jugar, interactivos y con sentido pedagógico»). Lo que ya está construido se cuenta en `docs/JUEGOS.md`; aquí queda el diseño de lo que falta y las decisiones de partida. Parte de las propuestas por área, de `docs/JUEGOS.md`, de «Tirar de la cuerda» en `docs/PIZARRA.md` y del código de `src/lib/juegos/` y `src/components/juegos/`.

Lo que pide el dueño: «súper interactivo, muy visual, al menos en Primaria, que sea una especie de juego» y «que hagas los juegos divertidos de jugar. Interactivos y con sentido pedagógico». Por eso la vara de medir de este documento es una sola: **lo que se aprende tiene que ser la mecánica**. Si se puede quitar el contenido y el juego sigue funcionando igual (acierto, avanzas), no vale.

Índice:

1. El mapa de mecánicas y lo que he cambiado de las propuestas
2. Reglas comunes a los diez juegos
3. Lengua castellana: «Saltasílabas»
4. Lengua castellana: «El tren de las frases»
5. Valenciano: «Caça l'error»
6. Valenciano: «Encaixa!»
7. Inglés: «Monstruos glotones» (rehecho)
8. Inglés: «El avión de las frases» (nuevo, sustituye al tren de inglés)
9. Ciencias: «¡Al cajón!» (sale de «La cinta clasificadora»)
10. Ciencias: «Efecto dominó» (sale de «Cruza el río»)
11. Matemáticas: crítica de los dos juegos hechos y mejoras priorizadas
12. Orden de construcción y piezas comunes que hay que sacar antes
13. Lo que tiene que decidir el dueño
14. Anexo: errores de contenido corregidos en las propuestas
15. Lengua castellana y Valenciano: «Puzlabras» (pedido por el dueño el 1-12-2026)
16. Lengua castellana, Valenciano e Inglés: «El ahorcado» (pedido por el dueño el 3-12-2026)

---

## 1. El mapa de mecánicas y lo que he cambiado de las propuestas

### 1.1. Lo que repetían las propuestas

Puestas una al lado de otra, las ocho propuestas tenían cuatro choques:

| Choque | Juegos | Por qué es un problema |
|---|---|---|
| **El mismo juego en dos áreas** | «El tren de las frases» de castellano y «The Sentence Train» de inglés | Mismo nombre, misma clave `tren`, misma mecánica (enganchar vagones, comprobar, partir el tren por el error). El alumnado lo jugaría dos veces con otro banco. |
| **La misma cinta tres veces** | «Monstruos glotones» (inglés), «La cinta clasificadora» (ciencias) y, en parte, «Encaixa!» (valenciano) | Monstruos y la cinta eran el mismo juego: algo avanza por una cinta, se toca la caja (o el monstruo) y la cosa vuela a ella, con racha, turbo final, dorada, parada tras fallo y la fallada que vuelve. Solo cambiaba el dibujo. |
| **El mismo escenario dos veces** | «Saltasílabas» (cruzar el río de piedra en piedra) y «Cruza el río» (cruzar el río de piedra en piedra) | Mismo dibujo, mismo personaje saltando y cayendo al agua. Aunque la mecánica sea otra, el alumnado los vería como el mismo juego. |
| **Dos «construye y lanza» con rotura en cadena** | «El tren de las frases» y «Cruza el río» | Los dos: colocar piezas en huecos, pulsar, comprobación animada pieza a pieza y parada en el primer error. Se aceptan los dos (abajo, por qué), pero con escenarios que no se parezcan. |

### 1.2. Lo que he cambiado

1. **Inglés pierde el tren y gana «El avión de las frases».** El tren se queda en castellano, donde su comprobación por rasgos (género, número, persona, tiempo) es exactamente lo que se enseña de la concordancia. En inglés lo central es el orden de la frase, y eso pide otra mecánica: **pilotar** una avioneta por un cielo de globos y cogerlos **en el orden de la frase, sin poder deshacer**. Cada globo cogido se compromete al momento: hay que pensar la frase entera antes de despegar. Es el único juego de los diez en el que se mueve algo con el dedo por el espacio.
2. **«Monstruos glotones» deja de ser una cinta.** Ahora es «busca todos los que cumplen»: llega un monstruo con un antojo («solo como cosas que empiezan por /b/»), hay una despensa de dibujos y el equipo pone en el plato **todo lo que le gusta y nada más**. Al servir, el monstruo se come lo bueno, escupe lo malo y señala lo que faltaba. Es otra operación mental (comprobar cada cosa contra una regla y decidir cuándo se ha encontrado todo) y la respuesta enseña las tres cosas a la vez: lo bien puesto, lo mal puesto y lo olvidado.
3. **La cinta de ciencias pasa a «¡Al cajón!»:** la mecánica buena se conserva (clasificar un flujo con el cambio de criterio a media partida, que es lo más valioso de todas las propuestas de ciencias), pero las tarjetas **caen en paracaídas** sobre las cajas en vez de llegar por una cinta. Así la única cinta de la galería es la de «Encaixa!», que es compartida entre los dos equipos y tiene otra lógica (competir por piezas escasas).
4. **«Cruza el río» pasa a «Efecto dominó».** La misma idea pedagógica (ordenar los pasos de un proceso o una época), con una metáfora que **es** la causalidad: se colocan las fichas, el personaje empuja la primera y cada ficha tira la siguiente. Donde el orden está mal, la ficha no cae y la cadena se para ahí. Las fichas de detrás quedan en pie, sin delatarse. El río queda solo para Saltasílabas.
5. **«Encaixa!» quita el modo «Síl·labes» de 1.º y 2.º**, que repetía Saltasílabas, y pone en su lugar «Dígrafs» (ll, ny, ix, tx), que es una dificultad propia del valenciano.
6. **«Caça l'error» en 1.º y 2.º no apuesta**: con 6 años, decidir si algo está bien ya es bastante. La apuesta y el pozo empiezan en 3.º.

### 1.3. El mapa final: diez juegos, diez mecánicas

| Juego | Área | Verbo central | Ritmo | Dónde está la tensión | Remontada |
|---|---|---|---|---|---|
| Tirar de la cuerda | Mates | **Responder rápido** con un teclado | Carrera continua | La cuerda se mueve con cada acierto | Hoy no hay (ver apartado 11) |
| La recta numérica | Mates | **Estimar y colocar** en un continuo; revelación a la vez | Rondas de 15 a 20 s | La revelación: ¿quién quedó más cerca? | Hoy no hay (ver apartado 11) |
| Saltasílabas | Castellano | **Anticipar**: marcar la sílaba fuerte antes de que llegue el personaje | Carrera, cada equipo a su paso | El personaje no espera; Turbo arriesgado | Palabra gigante para la última orilla |
| El tren de las frases | Castellano | **Construir eligiendo entre formas casi iguales**; comprobar al final | Rondas de 60 s | El puente parte el tren por el enganche que no concuerda | Tren expreso doble; mano con dos doradas |
| Caça l'error | Valenciano | **Juzgar y apostar** la propia seguridad | Rondas de 20 a 30 s | Revelación simultánea; la mitad están bien | El pozo, que se lleva quien acierta apostando 3 |
| Encaixa! | Valenciano | **Competir por piezas escasas** de una cinta compartida | Tiempo real, sin pausas | Cada pieza que coges no la tiene el otro | Encàrrec exprés que vale 2 |
| Monstruos glotones | Inglés | **Encontrar todos los que cumplen** una regla | Un monstruo cada 20 a 30 s, cada equipo a su paso | La paciencia del monstruo; un intruso resta | Monstruo dorado; hora punta |
| El avión de las frases | Inglés | **Pilotar y comprometerse** palabra a palabra, sin deshacer | Cada equipo a su paso | El combustible: cada globo mal cogido gasta | Viento a favor; vuelo final doble |
| ¡Al cajón! | Ciencias | **Clasificar un flujo** que acelera, con **cambio de criterio** | Tres rondas de 60 s | La caída no espera; las mismas tarjetas cambian de caja | Desafío al rival; turbo final |
| Efecto dominó | Ciencias | **Ordenar una cadena causal** y dispararla | Una cadena cada 75 a 100 s | El reloj de arena; la cadena se para donde falla | Ficha dorada; Gran cadena doble |
| Puzlabras (1-12-2026, apartado 15) | Castellano y Valenciano | **Componer** la palabra con piezas, entre buenas y gemelas casi iguales | Cada equipo a su paso | La imagen que se revela; el combo de palabras perfectas | Bordes que ayudan al que va detrás |

Las dos parejas que quedan parecidas, y por qué se aceptan:
- **El tren y el dominó** son los dos de «colocar y lanzar». En el tren se elige *qué forma* de cada palabra (las fichas trampa son casi iguales: «los perros come / comen»); en el dominó todas las fichas son correctas y lo que se decide es *el orden*. Escenario, ritmo y saber son distintos.
- **Saltasílabas (Turbo) y Caça l'error (apuesta)** comparten la idea de apostar sobre la propia seguridad. En Saltasílabas es un botón opcional antes de cada palabra; en Caça l'error es el corazón del juego. Es una idea pedagógica buena (metacognición) que conviene que aparezca más de una vez.

---

## 2. Reglas comunes a los diez juegos

Esto es lo que hace que la galería parezca una sola cosa. Cada especificación de abajo da por hecho este apartado y solo dice lo suyo.

### 2.1. Piezas que se usan tal cual

- `Boton` (las teclas de juego actúan en `pointerdown`; los demás botones, al soltar, con `alSoltar`), `EditorNombre`, `useJuegoAbierto`, `usePantallaCompleta`, `useConfeti`, `useSegundoToque`, `useHueco`, `useEleccionPersonajes`, `ElegirPersonajes`, `Personaje` (poses `quieto`, `carrera`, `accion`, `celebra`, `triste`), `efectos.ts`, `tramoDeClase` y `TRAMOS`.
- Estilos: la base de `estilos/cuerda.css` (controles, ajustes, cuenta atrás, ganador) y lo común nuevo en `estilos/juegos.css`. Cada juego, su prefijo de clases (`ss-`, `tr-`, `ce-`, `en-`, `mo-`, `av-`, `ca-`, `do-`).
- La raíz de cada juego lleva `juego-abierto` (la versión nueva no se instala en mitad de una partida), `role="dialog"`, `aria-modal="true"` y `touch-action: none`.
- La partida es siempre un **reductor puro con semilla** en `lib/juegos/<id>.ts`, con pruebas, que recibe el tiempo en las acciones (`{ tipo: 'tick', ahora }`) cuando el juego es en tiempo real. Nada de `Date.now()` dentro del reductor.

### 2.2. La secuencia de pantallas, igual en todos

1. **Portada**: dibujo (hueco `portada.webp` o la versión de código), nombres de los equipos editables, «¡A jugar!» y el pie «Santi Pedra - AulaPro».
2. **Elegir personaje**: `ElegirPersonajes`, la elección común a todos los juegos.
3. **Ajustes**: siempre en este orden: **tramo** (de partida, el de la clase activa con `tramoDeClase`), **qué se trabaja** (el foco del tramo o «Mezcla»), **duración** (rondas o minutos), y después lo propio del juego. Cada opción lleva un ejemplo. Se recuerdan en el dispositivo en `aulapro_<id>`; un valor recordado que ya no existe en el tramo vuelve a «Mezcla» (como `tipoParaNivel`). Abajo, dos casillas comunes: **«Letra para dislexia»** (Lexend) y **«Leer en voz alta»** (solo si el navegador tiene una voz del idioma del contenido; abajo, 2.6).
4. **Cuenta atrás** de 3, 2, 1, ¡ya!, sin el contenido a la vista.
5. **Partida.**
6. **Final**: trofeo, los dos personajes (el que gana `celebra`, el otro `triste` y más pequeño), confeti, el resultado y **«Repaso»** (abajo, 2.5). Botones «Jugar otra vez», «Revancha con las difíciles» y «Cambiar el nivel», que esperan 1,5 s (`ESPERA_FIN`) para que un toque de la partida no los pulse.

### 2.3. Dos equipos en la misma pantalla

- **Vistas**: en horizontal, dos mitades (rojo a la izquierda, azul a la derecha), o tres columnas si el juego tiene algo compartido en medio (Encaixa); en vertical, cara a cara, con el azul arriba y girado 180°. Lo decide `vistaPara`; el botón de cambiarla solo sale si la otra cabe (`vistasPosibles`).
- **Cada mitad atiende solo a sus dedos**: `setPointerCapture` con su `pointerId` en cada cosa que se arrastra; un dedo de un equipo nunca mueve nada del otro (salvo la cinta compartida de Encaixa, a propósito). Varios dedos del mismo equipo pueden tocar cosas distintas a la vez.
- **Los equipos se distinguen por color y por forma**: rojo con círculo (●) y azul con rombo (◆) en marcadores, anillos y avisos. Nunca solo por color.
- **Que nadie copie**: los dos equipos reciben contenido distinto **del mismo molde** (`firma`, como `Partida.moldes` y `Partida.textos` de la cuerda): la n.º k de cada uno tiene la misma forma y nunca es la misma. Lo que ya se ha fijado se esconde hasta la revelación.
- **Nadie frena al otro.** Ningún juego quita puntos al rival, le tapa la pantalla o le para. Solo hay dos interacciones con el otro equipo, y las dos son justas: competir por una pieza compartida (Encaixa) y el Desafío de «¡Al cajón!», que el rival puede ganar. Los personajes nunca actúan contra el otro equipo.
- **Nunca un equipo esperando más de 15 s.** Si un juego va por rondas, cuando un equipo acaba al otro le queda un tope de tiempo visible; si no, cada equipo va a su paso.

### 2.4. Teclado

Todo se puede jugar sin ratón ni dedo. El mapa es el mismo en todos los juegos siempre que se pueda:

| | Moverse | Elegir o colocar | Acción principal | Secundarias |
|---|---|---|---|---|
| Rojo | A y D (W y S si hay dos ejes) | S | W | Q y E |
| Azul | ← y → (↑ y ↓ si hay dos ejes) | ↓ | ↑ | O y P |

Intro pasa de ronda o de pantalla (lo usa el docente), Espacio pausa y Escape sale (en mitad de una partida, con `useSegundoToque`). En la mitad girada, izquierda y derecha siguen a lo que se ve. Las excepciones (apuestas con 1, 2 y 3; cajas con números) se dicen en cada juego.

### 2.5. La respuesta que enseña

Es lo que separa un juego con sentido de un concurso con dibujos. Reglas para los diez:

1. **Tras un fallo se ve dónde y por qué**, en el sitio exacto (la piedra, el enganche, el globo, la ficha), con la forma buena y una regla de una línea (15 palabras como mucho, sin rayas largas). La regla la elige el código a partir de rasgos del banco; nunca se escribe una explicación por ítem si se puede derivar.
2. **Tras un fallo, una espera corta** del equipo que falló (de 1,2 a 2,5 s según el juego): tocar al azar no compensa y da tiempo a leer.
3. **También se aprende de los aciertos trampa**: si el ítem era de los que suelen fallarse (marcado en el banco), el acierto lleva una tarjeta pequeña («Examen no lleva tilde: llana acabada en n»).
4. **«Repaso» al final**, común (`components/juegos/Repaso.tsx`): por equipo, hasta 5 ítems fallados, bien escritos, con su regla. El docente toca uno para ampliarlo y comentarlo con la clase (con voz si la hay).
5. **«Revancha con las difíciles»**, común: la partida siguiente mete en cada equipo, una de cada tres veces, lo que falló (de los dos equipos, para que sea justo). Se guarda solo en la memoria de la sesión, nunca en el perfil: no es un dato del alumnado.

### 2.6. Lectura en voz alta

`lib/juegos/voz.ts` (nuevo): `speechSynthesis` con la voz del idioma del contenido (`es-ES`, `ca-ES` para valenciano, `en-GB`), elegida por el código y comprobada al abrir. Si no hay voz de ese idioma, la casilla no sale y el juego funciona igual: **nada depende de oír**. El altavoz junto a una palabra la repite. La voz del navegador en catalán suele ser de catalán central; en valenciano es solo una ayuda y el docente puede leer.

### 2.7. Contenido

- **Todo escrito a mano o generado por código desde datos escritos a mano**, dentro de la app, sin IA al jugar ni conexión. Bancos en `lib/juegos/bancos/<area>/`, con pruebas de forma (lo que el código puede comprobar) y una columna revisada a mano donde el código no llega.
- **El idioma del contenido** es el del área: castellano, valenciano (AVL) o inglés, aunque la app esté en otra lengua. Las reglas de feedback de Lengua y Valenciano van en la lengua del área (es lo que se enseña); las de Inglés, en el idioma de la interfaz; las de Ciencias, en castellano o en valenciano, a elección del docente con el ajuste «Lengua de las tarjetas» (decisión del dueño del 1-12-2026, apartado 13). En los juegos de Ciencias, durante la partida, también la interfaz va en la lengua de las tarjetas, para que lo que ve el alumnado no mezcle lenguas (revisión del 1-12-2026; los ajustes, en el idioma de la app). La interfaz (botones, ajustes, avisos), siempre en los tres idiomas, en `i18n/tanda/juegos<Area>.ts`.
- **Sin nombres de personas** en ningún banco (regla 7): «mi hermana», «the woman», «el entrenador».
- **Dibujos**: los del catálogo de la app (`public/ilustraciones/`, 319 motivos) a través de un **diccionario de dibujos trilingüe** común (apartado 12): por id, la palabra en castellano (con sílabas), en valenciano (con género e inicio) y en inglés (con marca de ambigua). Lo que no está en el catálogo, en `public/juegos/<id>/` o `public/juegos/ciencias/` como hueco; sin dibujo, la tarjeta se queda en texto.

### 2.8. Aspecto y accesibilidad

- **Primaria**: escenario dibujado, cálido, con el personaje grande. **ESO**: el mismo juego sobrio, fondo de cuadrícula oscuro, líneas finas, acento dorado al revelar, personajes más pequeños con halo (como la recta). Cada juego lleva su propio escenario, igual en claro y en oscuro.
- Letra en `vmin` para leerse desde el fondo del aula; botones de juego de 44 px o más (los de 1.º y 2.º, más grandes, como dice cada juego).
- **Reducir movimiento**: sin arcos, caídas ni deslizamientos; las cosas aparecen en su sitio con un fundido y las cintas pasan a bandejas que cambian a saltos.
- **Lector de pantalla**: una región `aria-live="polite"` por equipo con su nombre («Rojo: acierto, camión, aguda acabada en n, con tilde»); cada cosa tocable es un botón con su texto; el contenido en valenciano con `lang="ca-ES-valencia"`, el inglés con `lang="en-GB"`.
- **Huecos de imagen**: como en la recta (`useHueco`), sin texto ni números dentro de ningún dibujo. Cada juego tiene su tabla; el dueño los genera cuando quiera y el juego funciona sin ellos.
- **Nada sale del dispositivo**: ni la privacidad ni las condiciones cambian.

### 2.9. Modo «Toda la clase»

Lo tienen los juegos en que encaja (todos menos «Encaixa!», cuya gracia es la pieza disputada, y que lo tiene en versión reducida). Siempre igual: un solo panel grande, la clase decide en voz alta, el docente o un portavoz toca, y se juega contra un récord guardado en el dispositivo por juego, tramo y foco (`aulapro_<id>_record`), sin nada del alumnado.

---

## 3. Lengua castellana: «Saltasílabas»

**Nombre:** Saltasílabas (es) · Saltasíl·labes (ca) · Syllable Hop (en). Id `saltasilabas`, área `castellano`, los cinco tramos.

**Mecánica central:** anticipar. El personaje cruza el río solo, a ritmo fijo, y el equipo tiene que marcar la piedra de la sílaba fuerte antes de que llegue a ella.

**Gancho:** el personaje de cada equipo cruza ríos de piedra en piedra, una piedra por sílaba. Si el salto grande cae en la sílaba que suena fuerte, vuela hasta la orilla. Si no, se moja.

**Por qué es divertido:** el personaje no espera (tensión), cada palabra tiene un Turbo que se decide en 1,5 s mirando la palabra (riesgo), la caída al agua es cómica y nunca humillante (sorpresa), la carrera de islotes enseña quién va delante y la última orilla es siempre una «palabra gigante» (remontada).

**Por qué la mecánica es el saber:** encontrar la sílaba tónica es literalmente decidir dónde se salta. El tipo de palabra (aguda, llana, esdrújula) sale como consecuencia del salto y se usa enseguida en la decisión siguiente, la tilde, que depende de él. Así se clasifica para decidir, no para contestar.

### Pantallas propias

Ajustes (`aulapro_saltasilabas`), además de los comunes:

| Tramo | Modos (el primero, de partida) |
|---|---|
| 1.º y 2.º de Primaria | «Contar sílabas» |
| 3.º y 4.º | «Palabras» |
| 5.º y 6.º | «Palabras», «Mezcla con 3.º y 4.º» |
| 1.º y 2.º de ESO | «Mezcla» (palabras y frases), «Palabras», «Frases» |
| 3.º y 4.º de ESO | «Mezcla», «Frases» |

- Orillas para ganar: 6, 10 (de partida) o 14.
- Tiempo máximo: 3, 5 (de partida) u 8 min, o sin límite.
- Turbo: sí (de partida) o no; en 1.º y 2.º no existe. **Turbo fallado resta una orilla solo en ESO**; en Primaria, fallar con Turbo da 0 (se puede cambiar, apartado 13).
- Solo en 1.º y 2.º: «MAYÚSCULAS / minúsculas».

### La pantalla de juego

- Cada equipo, su mitad: su río con el personaje en la orilla de salida y, debajo, sus botones.
- **La carrera**: una franja central fina (en horizontal, arriba en medio; cara a cara, entre las dos mitades y sin girar) con N islotes y las dos miniaturas de los personajes. Cada orilla ganada hace saltar la miniatura al islote siguiente.
- Controles del docente en el centro: pausa, «Saltar palabra» (sin puntos para ese equipo), sonido, vista y salir.

### Cómo se juega cada palabra

**«Contar sílabas» (1.º y 2.º de Primaria)**

1. Sale la imagen grande con la palabra escrita debajo. Con voz, se dice una vez; el altavoz la repite. Sin voz, la dice el docente.
2. El río está bajo la niebla.
3. El equipo pulsa «¡Salta!» una vez por sílaba mientras la dice en voz alta dando palmadas. A cada toque, el personaje salta a la piedra siguiente, que aparece al pisarla con un golpe de tambor (como mucho, 6 piedras).
4. Al terminar, pulsa «¡Orilla!»:
   - **Con las piedras justas**, la orilla se acerca, las sílabas se escriben en las piedras (MA · RI · PO · SA) y el personaje celebra: **+1 orilla**.
   - **Si faltan**, salta antes de tiempo y cae al agua; **si sobran**, la piedra de más se hunde.
   - En los dos fallos, las piedras buenas se encienden una a una con su sílaba y su tambor, a 500 ms por sílaba, para que la clase vuelva a palmear con ellas. El equipo espera 2,5 s y sale la palabra siguiente.
5. Sin límite de tiempo por palabra.

**«Palabras» (de 3.º de Primaria a 2.º de ESO)**

1. **Vista previa (1,5 s)**: la palabra sobre las piedras, una sílaba por piedra y **sin ninguna tilde** (el código las quita). El botón Turbo late; si se pulsa, la palabra vale doble y el personaje corre 1,5 veces más rápido.
2. **Carrera**: el personaje cruza solo, con un tambor en cada pisada (la clase puede decir las sílabas en voz alta con el ritmo):

   | Tramo | Tiempo por piedra | Con Turbo |
   |---|---|---|
   | 3.º y 4.º | 900 ms | 600 ms |
   | 5.º y 6.º | 800 ms | 530 ms |
   | 1.º y 2.º de ESO | 700 ms | 470 ms |

   El equipo **toca la piedra del salto grande**. Puede cambiarla mientras el personaje no haya pisado la anterior; después queda fijada. La marcada lleva un anillo del color y la forma del equipo y una flecha de salto.
3. **El salto**:
   - **Marca buena**: salto grande en arco hasta la orilla; la sílaba se pone en negrita, más grande y subrayada (ca-**MIÓN**) y sobre la orilla sale el tipo: «¡Aguda! Última sílaba».
   - **Sin marca o en otra piedra**: el salto grande sale en la piedra equivocada (o no sale) y el personaje cae al agua; sale sacudiéndose. Feedback, abajo.
4. **La tilde**, solo si el salto fue bueno, con 5 s:
   - Dos botones grandes: «Con tilde» (una plumita) y «Sin tilde».
   - En 5.º y 6.º y en ESO, si se elige «Con tilde» y la sílaba tiene más de una vocal (can-CIÓN, HUÉS-ped, CUÍ-da-te), la sílaba se abre en sus vocales, cada una un botón de 44 px o más, y hay que tocar la que la lleva.
   - Si se agotan los 5 s, es fallo.
5. **Resultado**: acierto completo, la palabra se reescribe en dorado, bien escrita, y se gana la orilla (+1, o +2 con Turbo). Fallo: 0 (con Turbo en ESO, −1, nunca por debajo de 0).
6. **La palabra gigante**: la que daría la última orilla es siempre gigante, con la misma regla para los dos equipos. Si se falla, la siguiente también lo es.

   | Tramo | Palabra gigante |
   |---|---|
   | 1.º y 2.º | 4 sílabas |
   | 3.º y 4.º | esdrújula de 4 sílabas o más |
   | 5.º y 6.º y ESO | sobresdrújula o esdrújula con diptongo |

**«Frases» (ESO)**

1. **Vista previa** (3 s en 1.º y 2.º, 2,5 s en 3.º y 4.º): las piedras son las palabras de una frase de 5 a 10 palabras, sin tildes. Turbo igual que en «Palabras».
2. **Carrera**: 650 ms por palabra (430 con Turbo). El equipo pone o quita una plumita en cada palabra que cree que lleva tilde (de 0 a 3 por frase), y puede cambiarla mientras el personaje no haya pisado la palabra anterior.
3. **Al pasar**: en una marcada que la lleva, salta y la tilde cae dorada en su vocal; en una marcada que no la lleva, resbala y la plumita sale volando; en una sin marcar que la lleva, tropieza.
4. Frase perfecta, +1 (+2 con Turbo). Cualquier error, fallo.

**Al acabar el tiempo** gana quien tenga más orillas. Empate: una palabra gigante a muerte súbita, la misma forma para los dos; si los dos aciertan o fallan, otra, hasta tres; después, empate.

### La respuesta que enseña

Tras cada fallo, 2,5 s: la piedra buena se ilumina en grande, la palabra se escribe bien en dorado y sale la regla. Son unas 30 reglas con id, que elige `lib/juegos/silabas.ts` a partir de los rasgos calculados:

- «Suena fuerte MIÓN, la última: es aguda. Aguda acabada en n: lleva tilde.»
- «EXAMEN: llana acabada en n. Las llanas acabadas en n no llevan tilde.»
- «MA-ÍZ: la i suena fuerte y va separada de la a (hiato). Lleva tilde aunque acabe en z.»
- «CAN-CIÓN: en el diptongo io, la tilde va en la vocal abierta, la o.»
- «Él (pronombre) lleva tilde; el (artículo), no.»
- «"ti" nunca lleva tilde.»

En «Contar sílabas» no hay texto: son las piedras encendidas con su tambor. Tras un acierto trampa, tarjeta pequeña («¡Bien! Examen no lleva tilde: llana acabada en n»). «Repaso» al final con las palabras con la tónica resaltada y su regla.

### Personajes

| Momento | Pose |
|---|---|
| En la orilla | `quieto` |
| De piedra en piedra | `carrera` con un saltito en parábola por código (250 ms) |
| Salto grande | arco alto de 600 ms con estela del color del equipo |
| Al agua | `triste`, hundirse y salpicadura de código; 1 s después sale y se sacude |
| En la orilla de llegada | `celebra` |
| En la franja de la carrera | miniatura `quieto` que salta de islote en islote |

### Controles

- **Táctil**: piedras de 56 px o más; «¡Salta!» y «¡Orilla!» de 88 px en 1.º y 2.º; «Con tilde» y «Sin tilde», 64 px; vocales, 44 px.
- **Teclado** (el mapa común): A/D y ←/→ mueven el cursor por lo que se puede tocar en ese momento (piedras, botones de tilde, vocales); S y ↓ marcan o eligen; W y ↑ son Turbo (o «¡Orilla!» en 1.º y 2.º, donde marcar es «¡Salta!»).

### Que nadie copie

Palabras distintas del mismo molde para cada equipo. Molde de una palabra: número de sílabas, posición de la tónica, si lleva tilde, si tiene diptongo, hiato o es trampa. Molde de una frase: número de palabras ±1, número de tildes y familia de la regla (diacrítica, interrogativo, -mente). Nunca la misma; las 40 últimas no vuelven. Cara a cara no se ve el río del otro; en horizontal, verlo no sirve.

### Toda la clase

Un solo río grande; la clase palmea y dice las sílabas, un portavoz marca. Récord de orillas seguidas.

### Aspecto

Primaria: río con agua animada por CSS, piedras grises redondeadas, nenúfares, orillas con hierba; sílabas grandes y oscuras sobre la piedra clara (contraste de 7:1 o más). ESO: fondo de cuadrícula oscuro, el río como dos líneas azules finas, piedras como rectángulos redondeados con borde, la tónica en dorado.

### Contenido por tramo

Saberes del bloque de reflexión sobre la lengua del RD 157/2022 y del RD 217/2022, y de los Decretos 106 y 107/2022 de la Comunitat Valenciana.

**Cómo se escribe el banco.** Solo palabras y frases **bien escritas**. `lib/juegos/silabas.ts` (pura y probada, reutilizable por las fichas) calcula sílabas, tónica, tipo, tilde y en qué vocal, diptongo o hiato y la regla. Cada entrada lleva además una columna revisada a mano (sílabas y tipo) y una prueba compara las dos. La prueba prohíbe: dobles acentuaciones (período/periodo, vídeo/video), «tl», prefijos que parten la sílaba por morfología (sub-, des- delante de vocal), los monosílabos de 2010 (guion, truhan), «sólo» y los demostrativos con tilde.

- **1.º y 2.º de Primaria: conciencia silábica.** Contar y separar sílabas de 1 a 4; en 2.º, también trabadas (pla, dri). Sin vocales juntas en 1.º; en 2.º, diptongos frecuentes (ue, ie) y nunca hiatos (en lo oral se cuentan distinto: le-ón, rí-o).

  | Palabra | Sílabas | Dibujo |
  |---|---|---|
  | sol | 1 | `nat-sol` |
  | pez | 1 | `ani-pez` |
  | pan | 1 | `com-pan` |
  | ga-to | 2 | `ani-gato` |
  | ve-la | 2 | `obj-vela` |
  | co-ne-jo | 3 | `ani-conejo` |
  | to-ma-te | 3 | `com-tomate` |
  | pá-ja-ro | 3 | `ani-pajaro` |
  | ma-ri-po-sa | 4 | `ani-mariposa` |
  | co-co-dri-lo | 4, trabada (2.º) | `ani-cocodrilo` |
  | plá-ta-no | 3, trabada (2.º) | `com-platano` |
  | hue-vo | 2, diptongo (2.º) | `com-huevo` |

- **3.º y 4.º: sílaba tónica, aguda, llana y esdrújula, reglas generales.** camión (aguda en n, con tilde), reloj (aguda en j, sin), sofá (aguda en vocal, con), papel (aguda en l, sin), mesa (llana en vocal, sin), árbol (llana en l, con), lápiz (llana en z, con), examen (llana en n, sin: trampa), música, pájaro (esdrújulas).
- **5.º y 6.º: diptongos, hiatos, tilde en hiato de vocal cerrada tónica, sobresdrújulas, en qué vocal va.** maíz, búho, baúl (hiatos con tilde), león (hiato de abiertas, regla general), canción (tilde en la ó del io), huésped, murciélago, cuídate (en ui, la tilde va en la segunda), ruido (llana, sin tilde), cómetelo y dígaselo (sobresdrújulas, gigantes). **No usar «dímelo» como sobresdrújula: es esdrújula (dí-me-lo).**
- **1.º y 2.º de ESO: diacríticas en monosílabos e interrogativos directos.** «Él me dio el té a mí.» «Si quieres, dime que sí.» «Tú tienes tu libro.» «No sé si se lo dije.» «Quiero que me dé más tiempo.» «Esto es para ti y para mí.» «Fue él quien lo vio.» «¿Tú sabes qué hora es?» «Mi hermano vio a su amigo.» (ninguna: trampa).
- **3.º y 4.º de ESO: interrogativos y exclamativos indirectos, aun y aún, compuestos y -mente, por qué y porque.** «No sé qué quieres decir.» «Aun así, aún no ha llegado.» (**así lleva tilde**: aguda en vocal) «Lo dijo cortésmente.» «Llegó en el decimoséptimo puesto.» «Pregúntale dónde vive.» «¡Qué bien lo has hecho!» «No entiendo por qué se enfadó.» «Dime cuándo vendrás.» «Rápidamente entendió el ejercicio.» «Lo hizo como pudo, porque quería.» (sin tildes: trampa).

**Tamaño del banco** (mínimo, y objetivo entre paréntesis; con esto, tres partidas seguidas no repiten):

| Tramo | Mínimo (objetivo) | Reparto |
|---|---|---|
| 1.º y 2.º | 80 palabras con dibujo inequívoco (100) | Del diccionario de dibujos: animales, comida, objetos, transportes |
| 3.º y 4.º | 240 palabras (300) | Agudas 80 (40 con tilde, 40 sin), llanas 80 (40 y 40), esdrújulas 60, 20 trampas; 25 gigantes |
| 5.º y 6.º | 240 (300) | 80 con diptongo o hiato, 30 sobresdrújulas, 30 gigantes |
| 1.º y 2.º de ESO | 120 frases (150) | Cada monosílabo diacrítico 8 veces o más, con y sin tilde; 20 sin ninguna |
| 3.º y 4.º de ESO | 120 frases y 60 compuestos y -mente (150 y 80) | |

Unas 1.000 líneas, una por entrada.

### Huecos de imagen (`public/juegos/saltasilabas/`)

| Archivo | Qué es | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Portada | 1600 x 900 | No |
| `fondo-p12-ancho.webp` … `fondo-p56-ancho.webp` | Cielo, río de lado a lado y orillas; el 40 % de abajo despejado | 1600 x 1000 | No |
| `fondo-p12-alto.webp` … `fondo-p56-alto.webp` | Lo mismo para un panel alto | 1000 x 1200 | No |
| `piedra.webp` | Piedra plana de lado | 256 x 128 | Sí |
| `islote.webp` | Islote de la franja de carrera | 128 x 96 | Sí |
| `plumita.webp` | Pluma de la tilde | 128 x 128 | Sí |
| `trofeo.webp` | Trofeo | 512 x 512 | Sí |

### Accesibilidad propia

La tónica se marca con negrita, tamaño y subrayado, nunca solo con color. Reducir movimiento: el personaje aparece en cada piedra sin arco, sin salpicadura ni latido del Turbo. Cada piedra es un botón con su sílaba como nombre.

### Riesgos

1. Las velocidades del personaje hay que probarlas con alumnado real (se cambian en una tabla).
2. En 1.º, el acierto depende de nombrar bien el dibujo: solo dibujos inequívocos y la palabra escrita debajo. El seseo y el yeísmo no afectan a contar sílabas ni a la tónica.
3. Todo el banco lo revisa un maestro de Lengua: hay frases que sin tilde admiten otra lectura correcta, y la prueba solo detecta lo listado.

**Piezas nuevas**: `lib/juegos/silabas.ts`, `lib/juegos/saltasilabas.ts`, `lib/juegos/bancos/castellano/palabras.ts` y `frases.ts`, `components/juegos/Saltasilabas.tsx`.

---

## 4. Lengua castellana: «El tren de las frases»

**Nombre:** El tren de las frases (es) · El tren de les frases (ca) · The Sentence Train (en). Id `tren`, área `castellano`, los cinco tramos. (Inglés ya no tiene tren: ver apartado 8.)

**Mecánica central:** construir eligiendo entre formas casi iguales. La mano trae vagones de verdad y vagones trampa que solo se distinguen por la concordancia; el puente comprueba al final.

**Gancho:** cada equipo engancha vagones con palabras detrás de su locomotora y los lanza por el puente. Los enganches que no concuerdan se sueltan. La frase que llega a la estación se convierte en una escena dibujada, a menudo disparatada («Las vacas bailan en la playa»).

**Por qué es divertido:** la escena final es la recompensa (y el humor la hace memorable), la frase es propia (creatividad dentro de la consigna), el vagón dorado tienta (vale 3, pero es difícil de concordar) y el puente da un momento de tensión compartida, los dos trenes a la vez.

**Por qué la mecánica es el saber:** elegir entre «come» y «comen», «los» y «las», «cocinó» y «cocinará» con «Mañana», **es** la concordancia. El arco rojo une las dos palabras que no casan aunque no estén juntas («Los perros grandes **come**»), que es justo lo que cuesta ver.

### Cambios respecto a la propuesta (se mantienen)

1. Cuando un equipo pulsa «¡Vámonos!», al otro le quedan como mucho 15 s, con un reloj grande en su estación.
2. El puente no tumba una frase correcta sin remedio: el analizador admite complemento circunstancial delante y sujeto pospuesto («En el parque saltan las ranas»). Si no reconoce el orden pero no hay ningún error de concordancia, el tren se para con «¿Pasa?» y el docente decide con ✓ o ✗. El docente tiene siempre «Dar por buena». Los errores de concordancia los detecta siempre el código.
3. La mano siempre se puede resolver: el código fabrica primero una frase válida que cumple la consigna (la semilla), añade 1 o 2 vagones compatibles (sitio para la creatividad) y 2 o 3 trampas, que son las confusiones reales (el determinante de otro género o número, el verbo en el otro número o en otro tiempo, el modo equivocado tras un nexo).
4. Se puntúa la frase: si el tren se parte, solo cuenta lo que cruza si es oración completa.
5. Las escenas son ilustraciones del catálogo más una animación de código por verbo; los rasgos semánticos impiden combinaciones desagradables y no hay verbos violentos.
6. Los colores por categoría son una ayuda opcional, apagada de partida (encendidos regalarían la categoría).

### Pantallas propias

Ajustes (`aulapro_tren`): rondas 3, 5 (de partida) o 7; tiempo para construir 45, 60 (de partida) o 90 s; «Frase más divertida» (el docente da 1 punto; de partida encendido en Primaria y apagado en ESO); «Ayuda: colores por categoría» (apagado).

Final: el tren de cada equipo llega a la estación final con sus mejores frases en los vagones; «Repaso» con «Los enganches que se soltaron» (la forma buena al lado) y la «frase de la partida», la más larga que cruzó entera.

### La pantalla de juego

Cada mitad: **arriba, la consigna de la ronda** (la misma para los dos: «Que viajen muchos», «Ayer…», «Con un lugar», «Sin decir quién», «Con un complemento indirecto», «Dos oraciones unidas por una condición»); **en medio, la vía** con la locomotora y su personaje de maquinista (en dos filas en zigzag si no cabe); **abajo, la mano**; «¡Vámonos!» y el reloj. En el centro, el marcador de billetes, las bolas de ronda y los controles del docente (pausa, «Dar por buena», «Frase más divertida», sonido, salir).

### Cómo se juega una ronda (unos 75 s)

1. **Construir (60 s).** Tocar un vagón de la mano lo pone al final del tren; tocarlo en la vía lo devuelve; arrastrar dentro de la vía reordena. Cada vagón atiende a su propio dedo; un vagón no sale de la mitad de su equipo. Longitud máxima: 5 vagones en 1.º y 2.º, 7 en 3.º y 4.º, 8 en 5.º y 6.º, 5 sintagmas en 1.º y 2.º de ESO, 5 piezas (proposición, nexo, proposición, nexo, proposición) en 3.º y 4.º de ESO.
2. **Salida**: al pulsar «¡Vámonos!» o al acabar el tiempo. Al otro le quedan 15 s como mucho.
3. **El puente**: los dos trenes cruzan a la vez, unos 300 ms por vagón. Si un vagón no concuerda con aquel del que depende, se dibuja un arco rojo entre los dos y el tren se parte por el segundo: lo de delante cruza; lo de detrás cae al agua con un globo de explicación.
4. **La estación (5 s)**: lo que cruza se lee (en voz alta si hay voz) y se compone la escena: la ilustración del sujeto (una vez en singular, dos o tres en plural), con la animación de su verbo, sobre el lugar, con el objeto si tiene imagen. Unas 10 animaciones de verbo en CSS: saltar, correr, volar, nadar, dormir (zzz), comer, bailar, cantar (notas), leer, pintar.

### Puntuación (billetes)

- 1 por vagón que cruza, si lo que cruza es oración completa; +2 si cruza entero y cumple la consigna; +1 «Frase más divertida» (una vez por ronda, a un equipo).
- **Vagón dorado** (uno por mano): una palabra difícil de concordar («gigantescas», «pusieron», un pronombre, un nexo con subjuntivo). Vale 3 si cruza.
- **Remontada**: la última ronda, «Tren expreso», vale el doble; si antes de ella un equipo va 6 o más por detrás, su mano trae dos dorados.
- Empate: una ronda más de 45 s.
- Partida tipo: 5 rondas, de 6 a 7 minutos.

### La respuesta que enseña

El globo lo genera el código desde los rasgos y siempre propone la forma buena (conjugación regular por función probada, irregulares en tabla):
- «"las" es femenino plural y "perro", masculino singular: "el perro" o "las perras".»
- «"los perros" es plural: el verbo va en plural, "comen".»
- «Con "Ayer", el verbo va en pasado: "buscaron".»
- «"para que" pide subjuntivo: "lo entiendas".»
- «Con "felicitó", "a los ganadores" es complemento directo, no indirecto.»

**Al cruzar, el tren se rotula**: en 5.º y 6.º, sujeto y predicado con su nombre; en 1.º y 2.º de ESO, cada sintagma con su función (CD, CI, CC de lugar, Atributo, C. predicativo); en 3.º y 4.º de ESO, la relación entre proposiciones («concesiva»). La frase que se analiza es la que ha construido el alumnado.

### Personajes

`quieto` en la cabina mientras se construye; `carrera` sobre el techo al salir; `triste` mirando atrás si el tren se parte; `celebra` en la estación si cruza entero.

### Controles

- **Táctil**: tocar sin mover (al soltar) engancha o desengancha; arrastrar reordena. Vagones de 48 px de alto o más; «¡Vámonos!» de 64 px.
- **Teclado** (mapa común): A/D y ←/→ mueven el cursor por la mano y la vía; S y ↓ enganchan o sueltan; Q/E y O/P mueven el vagón elegido en la vía; W y ↑, «¡Vámonos!».

### Que nadie copie

Manos distintas con el mismo reparto (categorías, trampas, longitud de la semilla), con `firma`. La consigna es común.

### Toda la clase

Una vía, la clase dicta la frase y vota las dudas; el docente engancha. Récord de billetes en 5 rondas.

### Aspecto

Primaria: campo, vía de madera, puente sobre un río y vagones como plataformas con una tarjeta de palabra; en 1.º y 2.º la tarjeta lleva el dibujo (dos dibujos si es plural); los determinantes son vagones pequeños. ESO: estilo de plano de metro, vagones como rectángulos que al cruzar toman el color de su función con la etiqueta escrita. Para que el puente no recuerde al río de Saltasílabas, el puente cruza **un barranco** (sin agua en ESO): lo de detrás cae al barranco.

### Contenido por tramo

**Formato**: cada palabra o sintagma con sus rasgos escritos a mano (categoría, género, número, persona, tiempo, modo; en ESO, tipo de sintagma y preposición; etiquetas semánticas: animado, comida, objeto, lugar). Cada verbo con lo que admite (sujeto animado o no, CD y de qué tipo, CI, copulativo) y su animación. Comprobación en `lib/juegos/tren.ts`, que solo mira esos rasgos; conjugación regular en `lib/juegos/conjugar.ts`.

- **1.º y 2.º**: concordancia determinante y nombre, sujeto y verbo, orden básico. «La rana salta.» «Los perros comen pan.» «El gato duerme en la cama.» «Las vacas bailan en la playa.» «El pato nada en el río.» «Las abejas vuelan en el parque.» Trampas: «los gato», «el ranas», «los perros come».
- **3.º y 4.º**: adjetivo (variable e invariable), demostrativos y posesivos, tiempo con «Ayer», «Hoy», «Mañana». «Ayer los piratas buscaron un tesoro brillante.» «Mañana mi abuela cocinará una tarta.» «Esas jirafas altas comen hojas.» «El dragón verde vuela sobre el castillo.» «Hoy los delfines saltan en el mar.» Trampas: «brillantes», «cocinó» con «Mañana», «esos jirafas».
- **5.º y 6.º**: sujeto y predicado, pronombres, sujeto omitido, adverbios, preposiciones. «Nosotros cantamos muy bien en el coro.» «Escribes cartas a tu abuelo.» (consigna «Sin decir quién») «El astronauta flota lentamente en la nave.» «Vosotros corréis demasiado.» «Mañana visitaremos el museo con la clase.» Trampas: «tú» por «tu», «nosotros cantan».
- **1.º y 2.º de ESO**: oración simple y complementos. «Mi hermana | regaló | un libro | a su amiga | en la biblioteca.» «Este pastel | parece | delicioso.» «Los alumnos | llegaron | cansados.» (predicativo) «La directora | felicitó | a los ganadores.» (CD de persona: trampa frente al CI).
- **3.º y 4.º de ESO**: compuesta, relación entre proposiciones y modo que pide el nexo, con la puntuación puesta por el código. «Aunque llovía mucho, salimos a jugar.» «Estudió toda la semana, así que aprobó el examen.» «Te lo prestaré si me lo devuelves mañana.» «Te explico el ejercicio para que lo entiendas.» (trampa: «lo entiendes») «¿Vienes al cine o te quedas en casa?»

(Se cambia «Hoy los delfines saltan en el río» por «en el mar»: los delfines de río existen, pero el dibujo y lo que sabe un niño de 8 años van con el mar.)

**Tamaño del banco:**

| Tramo | Contenido |
|---|---|
| 1.º y 2.º | 40 nombres con dibujo en singular y plural (objetivo 50), 4 determinantes, 16 verbos en 3.ª persona con animación (20), 10 lugares con dibujo (12) |
| 3.º y 4.º | 100 nombres, 40 adjetivos, 12 determinantes, 30 verbos (unos 10 irregulares en tabla) |
| 5.º y 6.º | Lo anterior, 11 pronombres, todas las personas de presente, pasado y futuro (por código), 30 adverbios, 15 preposiciones, 60 sintagmas con preposición |
| 1.º y 2.º de ESO | 60 verbos con lo que admiten, 200 sintagmas etiquetados |
| 3.º y 4.º de ESO | 120 pares de proposiciones con sus relaciones válidas, 25 nexos con relación y modo, 40 variantes trampa de modo |

Unas 900 entradas. **Pruebas**: para cada consigna y 5.000 semillas, la semilla pasa y cada trampa sola rompe; una lista de frases correctas en varios órdenes que el puente acepta; otra de incorrectas que rechaza.

### Huecos de imagen (`public/juegos/tren/`)

| Archivo | Qué es | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Portada | 1600 x 900 | No |
| `locomotora.webp` | De lado, mirando a la derecha, hueco para el maquinista arriba | 512 x 320 | Sí |
| `vagon.webp` y `vagon-dorado.webp` | Plataforma con ruedas, neutra y dorada | 384 x 160 | Sí |
| `puente.webp` | Puente sobre un barranco, de lado | 1600 x 400 | Sí |
| `estacion.webp` | Andén y tejado | 1200 x 600 | Sí |
| `fondo-p12-ancho.webp` … `fondo-p56-alto.webp` | Escenario con la vía en el 35 % de abajo despejado | 1600 x 1000 y 1000 x 1200 | No |

### Riesgos

1. Que el puente rechace una frase correcta: lista de frases buenas en las pruebas, «¿Pasa?» y «Dar por buena»; que un maestro de Lengua juegue 20 partidas antes de publicar.
2. Terminología de funciones: la del «Glosario de términos gramaticales» (RAE y ASALE, 2019); solo casos claros (nada de predicativo frente a CC de modo).
3. En el móvil en vertical, dos filas de vía bastan hasta 8 vagones; si no, baja la longitud.
4. El contenido de ESO es el más caro de revisar: Primaria primero.

**Piezas nuevas**: `lib/juegos/tren.ts`, `lib/juegos/conjugar.ts`, `lib/juegos/bancos/castellano/tren-*.ts`, `components/juegos/ElTrenDeLasFrases.tsx`.

---

## 5. Valenciano: «Caça l'error»

**Nombre:** Caza el error (es) · Caça l'error (ca) · Spot the Mistake (en). Id `caca`, área `valenciano`, los cinco tramos. El contenido, en valenciano (AVL) aunque la app esté en castellano.

**Mecánica central:** juzgar y apostar. Cada ronda, el equipo decide si su frase está bien o tiene un error, dónde está y cómo se arregla, y cuántos bloques apuesta a que tiene razón.

**Gancho:** cada equipo tiene una torre de bloques con su personaje encima. Si acierta, la torre crece; si falla, sus bloques ruedan al pozo del centro, y el siguiente que acierte apostando 3 se lo lleva todo. La trampa: **la mitad de las frases están bien**, y las formas valencianas genuinas que «suenan raras» a quien habla castellano (hui, huit, eixir, xiquet, vore, creïlla, tomaca, les dents, el nas) hacen perder bloques a quien corrige de más.

**Por qué es divertido:** la revelación es simultánea (los dos paneles a la vez, «Vegem-ho!»), apostar 3 con una frase dudosa es emocionante, el pozo crece y cambia de manos, y ninguna ronda se puede ganar sin saber (responder siempre «error» sale a cuenta cero o negativa).

**Por qué la mecánica es el saber:** distinguir interferencia del castellano de forma genuina es el saber central del valenciano en contexto bilingüe, y la apuesta hace pensar «¿lo sé de verdad?». Corregir de más (el hipercorreccionismo) se castiga igual que no ver el error.

### Cambios respecto a la propuesta

- Nada de monedas ni subasta: bloques de una torre. Apostar y arreglar en un solo gesto (nunca hay un equipo esperando al otro arreglar). Lotes distintos por equipo y del mismo molde; si está bien o mal se decide por separado para cada uno. El pozo sustituye a «Tot o res».
- **En 1.º y 2.º no hay apuesta ni pozo** (nuevo): cada acierto, +1 bloque; cada fallo, nada. La decisión ya es bastante con 6 años.
- **Ejemplos corregidos** (anexo): «senyal», «despedir-se», «en casa» y «les postres» salen del banco hasta revisarlos.

### Pantallas propias

Ajustes (`aulapro_caca`): rondas 6, 8 (de partida) o 10, más la ronda final «Lot d'or»; tiempo por ronda 15, 20, 25 o 30 s, o sin límite (de partida, 30 s en 1.º y 2.º, 25 en 3.º y 4.º, 22 en 5.º y 6.º y 20 en ESO); casillas de qué entra: Lèxic, Gènere, Ortografia, Gramàtica y Registre (este, solo en ESO).

### La partida, paso a paso

**Disposición**: panel rojo, centro y panel azul (cara a cara en vertical). El centro: número de ronda, el pozo con sus bloques y la barra de tiempo (verde a rojo, «tic» en los 3 últimos segundos). Cada panel: la torre con su personaje encima y el lote.

**Inicio**: 10 bloques cada equipo (6 en 1.º y 2.º).

**Cada ronda:**
1. **Sale el lote** de cada equipo. Desde 3.º, una frase partida en trozos tocables (palabras, o grupos como «Tinc que» o «donar compte»). En 1.º y 2.º, un dibujo grande del catálogo con una palabra en mayúsculas debajo, y el altavoz si hay voz.
2. **Decidir** (tres toques como mucho, con la barra corriendo):
   - a) Se toca el trozo que se cree equivocado o el sello «Tot correcte» al final. En 1.º y 2.º, dos botones grandes: ✔ «Sí, es diu així» y ✗ «No».
   - b) Si se tocó un trozo, salen 3 fichas para sustituirlo (la buena y dos distractores, barajadas). La elegida se escribe dentro de la frase con el color del equipo. Se puede cambiar mientras no se fije.
   - c) Se tocan 1, 2 o 3 bloques. **Ese toque fija la respuesta**: se esconde y sale «Llest!». En 1.º y 2.º, en lugar de la apuesta, un botón «Llest!».
3. **Revelación** cuando los dos han fijado o se acaba el tiempo (quien no fijó no apuesta). Cortinilla de 0,5 s y, a la vez en los dos paneles: la respuesta de cada equipo, la correcta con un sello verde, el trozo malo tachado y la regla.
4. **Bloques** (1 s): suben o ruedan al pozo; el personaje salta al tejado nuevo o se pone triste.
5. La regla se queda 6 s o hasta «Següent» (o Intro).

Ronda de 25 a 35 s; partida de 8 rondas más la final, de 4 a 5 minutos.

### Puntuación (s = bloques apostados; desde 3.º)

| Resultado | Torre | Pozo |
|---|---|---|
| **Perfecte**: juicio bien y, si había error, trozo y ficha bien | +s | Si s = 3, se lleva el pozo entero; si los dos son perfectos con 3, se reparte (el impar se queda) |
| **Gairebé**: había error y lo vio, pero eligió otro trozo u otra ficha | 0 | |
| **Fallo**: «Tot correcte» con error, o corrigió una frase correcta | −s | +s |
| No fijó | 0 | |

- **Torre a cero**: puede seguir apostando 1 «bloc de fusta» prestado, que si lo pierde no cuenta. Nadie se queda fuera.
- **Reparto**: en cada partida, cada equipo recibe 4 lotes con error y 4 sin error, barajados por separado; desde 3.º, al menos 2 de los correctos son «trampas genuinas».
- **«Lot d'or»**: la apuesta cuenta doble en los dos sentidos y el pozo va a quien sea perfecto, apueste lo que apueste.
- Empate: hasta 3 rondas de desempate.

### La respuesta que enseña

- Acierto: sonido que sube, sello verde, bloques que se apilan.
- Fallo: sonido que baja, trozo tachado y la forma buena con su sello. La regla, en valenciano, 14 palabras como mucho («Dent és femení en valencià: les dents.»).
- **Si corrigió una frase correcta**: el sello «Valencià genuí» (dibujo sin texto; el texto lo pone la app) sobre la forma, con su línea («Hui: forma valenciana correcta, igual que avui.»).
- **Formas dobles**: si la buena tiene otra forma aceptada, se dice debajo («També: haig d'acabar»).
- «Repàs» al final, con los lotes fallados de cada equipo, para comentarlos en clase.

### Personajes

De pie en lo alto de su torre (`quieto`); saltitos de código al subir; `carrera` al centro y vuelta al llevarse el pozo, y `celebra`; `triste` al perder bloques.

### Controles

- **Táctil**: trozos y fichas de 48 px o más, bloques de 56 px, botones de 1.º y 2.º de 88 px.
- **Teclado**: rojo, A/D por los trozos (incluido «Tot correcte»), S elige, Q/W/E las fichas, 1/2/3 apuesta y fija; azul, ←/→, ↓, I/O/P las fichas y 8/9/0 apuesta. (Excepción al mapa común: las apuestas van con números.)

### Que nadie copie

Lotes distintos del mismo molde (categoría, dificultad, longitud parecida) y si tiene error o no, por separado para cada equipo: ver al otro tocar «Tot correcte» no dice nada. La respuesta fijada se esconde.

### Toda la clase

Un solo panel; la clase vota a mano alzada y el docente toca. Se juega contra «la torre de l'error», que crece con cada fallo.

### Aspecto

Primaria: patio soleado, torres de bloques de madera de colores, pozo de piedra, lupa en la cabecera. ESO: cuadrícula oscura, torres como columnas de cuadraditos con su número, el pozo como un depósito, dorado al revelar.

### Contenido por tramo

Base: Decretos 106/2022 y 107/2022, Llengua Valenciana i Literatura (reflexión sobre la lengua; las lenguas y sus hablantes: interferencias y variedad valenciana). Notación: ✗ tiene error (→ la buena; entre corchetes, los distractores); ✔ correcta.

**1.º y 2.º de Primaria: vocabulario valenciano básico** (en 2.º, también dígrafos ll, ny, ss, rr y b/v). Dibujo y palabra.
1. [`ani-perro`] ✗ PERRO → GOS [GÒS, GOSS]. («ca» también es correcta en el DNV: nunca sale como mala.)
2. [`ani-zorro`] ✔ RABOSA (trampa: es valenciana).
3. [`ani-caballo`] ✗ CABALL → CAVALL [CAVAL, CABAL].
4. [`com-tomate`] ✔ TOMACA (trampa).
5. [`per-nino`] ✔ XIQUET (trampa).
6. [`ani-pato`] ✗ PATO → ÀNEC [ANEC, PATU].
7. [`ani-gallina`] ✗ GALINA → GALLINA [GALLINNA, GAYINA].
8. [`hog-escoba`] ✔ GRANERA (trampa; també escombra).
9. [`ani-oveja`] ✗ OBELLA → OVELLA [OVEYA, OBEYA].
10. [`com-zanahoria`] ✔ SAFANÒRIA (trampa; també pastanaga).

**3.º y 4.º: género que cambia respecto al castellano, formas genuinas, ela geminada, ss/s, acentos sencillos.**
1. ✗ «Tinc el suor al front.» → la [les, lo]. Regla: «Suor és femení en valencià: la suor.»
2. ✗ «Em fa mal la nas.» → el. Regla: «Nas és masculí: el nas.»
3. ✗ «M'he rentat els dents.» → les. Regla: «Dent és femení: les dents.»
4. ✔ «Hui menjarem creïlles amb tomaca.»
5. ✔ «El xiquet ha fet huit anys.»
6. ✗ «Vaig al colegi amb el meu germà.» → col·legi [col.legi, colleji].
7. ✗ «Ma mare fa una paella bonísima.» → boníssima. Regla: «Essa sorda entre vocals: ss.»
8. ✗ «He perdut el llàpis.» → llapis. Regla: «Plana acabada en vocal més s: sense accent.»
9. ✔ «Eixirem al pati després de dinar.»
10. ✗ «La costum de la família és sopar junts.» → El. Regla: «Costum és masculí: el costum.»

**5.º y 6.º: perífrasis y muletillas castellanas, conectores básicos, plurales, verbos genuinos.**
1. ✗ «Tinc que acabar els deures.» → He d' [Hi ha que, Tinc a]. També: «Haig d'».
2. ✗ «Bueno, anem al parc.» → Bé, [Bono, Pues,].
3. ✗ «Vaig a comprar pa, pues no en queda.» → perquè [doncs, pos]. També: «ja que». Regla: «Doncs no és causal: perquè o ja que.»
4. ✔ «Ahir vaig vore una pel·lícula molt bona.»
5. ✗ «M'he olvidat la motxilla.» → oblidat.
6. ✗ «Hem de recollir les fulles secas.» → seques. Regla: «Plural de -ca: -ques.»
7. ✗ «Vam anar a la playa.» → platja.
8. ✔ «Hem eixit prompte de casa.»
9. ✔ «Tots els dies esmorze a les huit.»

**1.º y 2.º de ESO: conectores y preposiciones calcados, castellanismos léxicos, acentuación que no es la castellana.**
1. ✗ «Abans de que arribe l'autobús, eixirem.» → Abans que [Abans de què, Antes que].
2. ✗ «Ademés, hem guanyat el partit.» → A més [Ademés de, Endemés].
3. ✗ «Ens ho va explicar i, sin embargo, no ho vaig entendre.» → no obstant això [sinó, malgrat]. També: tanmateix.
4. ✗ «Juguem a fútbol cada dimecres.» → futbol. Regla: «Plana acabada en consonant (no -s, -en, -in): sense accent.»
5. ✔ «Hui hem tingut examen de valencià.»
6. ✗ «Me n'he anat sense dir adiós.» → adeu.
7. ✗ «Estic cansat de tanto estudiar.» → tant.
8. ✔ «Demà eixirem d'excursió a la muntanya.»

**3.º y 4.º de ESO: registro formal, locuciones y verbos calcados, frases con una forma genuina que despista.**
1. ✗ «Hi ha que tindre en compte les dades.» → Cal [Tenim que, Té que].
2. ✗ «No em vaig donar compte de l'error.» → «No em vaig adonar de l'error» (trozo de varias palabras) [donar cuenta, dar-me compte].
3. ✗ «L'empresa va llevar a cap el projecte.» → dur a terme [portar al cap, llevar a terme]. També: portar a terme.
4. ✗ «En base a les dades, el resultat és clar.» → A partir de [En base de, Basat a].
5. ✗ «El govern va desarrollar un pla nou.» → desenvolupar.
6. ✗ «Els alumnes que vulguen participar tenen que apuntar-se.» → han d'. («vulguen» es genuino y no es el error.)
7. ✗ «Sobre tot, cal revisar l'ortografia.» → Sobretot.
8. ✔ «Malgrat que estava cansada, va acabar el treball.»

**Fuera del banco hasta que lo revise un docente de valenciano contra el DNV y la GNV**: «el senyal / la senyal», «despedir-se», «en casa / a casa», «les postres», «atés que», «degut a», el género de «calor». Cuando la AVL acepta dos formas (este/aquest, huit/vuit, tomaca/tomàquet, creïlla/patata, he/haig, vore/veure, us/vos), la otra nunca sale como error y se dice en el feedback.

### Banco

- **Mínimo**: 120 lotes por tramo (recomendado 160): la mitad con un solo error y la mitad correctos, y de los correctos, 40 trampas genuinas desde 3.º. Una partida gasta unos 24; los ya vistos se recuerdan en el dispositivo (`aulapro_caca_vistos_<tramo>`) y se ofrecen al final.
- **1.º y 2.º se genera casi solo** desde el diccionario de dibujos (nombre valenciano): unos 60 dibujos dan un lote correcto cada uno y uno con error (el castellano, o una falta de dígrafo o de b/v escrita a mano).
- **Formato** (`lib/juegos/bancos/valenciano/caca.ts`): `{ trossos[], error: índex | null, bona, alternatives[], distractors[2], categoria, genui?: índex, regla, tramo }`.
- **Pruebas**: un error como mucho; la buena no es un distractor; ningún distractor ni la forma mala está en `alternatives` ni en una lista de formas aceptadas por la AVL que se escribe aparte (`formesAcceptades.ts`); reglas de 14 palabras o menos; sin rayas largas; balance de categorías.
- **Partida**: `lib/juegos/caca.ts`.

### Huecos de imagen (`public/juegos/caca/`)

| Archivo | Qué | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Lupa sobre bloques y un pozo | 1600 x 900 | No |
| `fondo-primaria-ancho.webp`, `-alto.webp` | Patio con cielo; abajo despejado para la torre | 1600 x 1000, 1000 x 1200 | No |
| `bloque-rojo.webp`, `bloque-azul.webp`, `bloque-fusta.webp` | Bloque de madera | 128 x 96 | Sí |
| `pozo.webp` | Pozo de piedra | 512 x 384 | Sí |
| `sello-ok.webp`, `sello-genui.webp` | Sello redondo vacío | 256 x 256 | Sí |
| `lupa.webp`, `trofeo.webp` | | 256 x 256, 512 x 512 | Sí |

### Riesgos

1. Corrección normativa: todo el banco lo revisa un docente de valenciano. Es el juego con más texto a mano (unos 640 lotes; de 15 a 20 horas más la revisión).
2. La voz `ca-ES` suele ser de catalán central: opcional, apagada salvo en 1.º y 2.º.
3. Lotes distintos por equipo pierden la frase común en que discutir: lo compensa el «Repàs».

---

## 6. Valenciano: «Encaixa!»

**Nombre:** ¡Encaja! (es) · Encaixa! (ca) · Snap It In! (en). Id `encaixa`, área `valenciano`, los cinco tramos.

**Mecánica central:** competir por piezas escasas. Por el centro pasa **una cinta compartida** con piezas (el, la, l', al, del, de l', pels, -lo, 'l, en, hi, ho, me'l…) y los dos equipos las arrastran a la vez a los huecos de sus encargos.

**Gancho:** si la forma y el sitio son buenos, la pieza hace clic, el encargo se cierra en una caja y el personaje la lleva corriendo a su camión. Si no, rebota y el encargo enseña por qué. Cada pieza que coges es una que el otro no tiene.

**Por qué es divertido:** no hay tiempos muertos (los dos juegan a la vez todo el rato), la pieza dorada es una carrera de dedos y guardarse una pieza en el cajón es una decisión táctica.

**Por qué la mecánica es el saber:** apostrofar, contraer y colocar el pronombre débil es decidir **qué forma encaja en qué sitio**: «L'has de comprar» y «Has de comprar-lo» valen las dos, pero cada colocación con su forma. Es justo la regla que se enseña, y la cinta obliga a reconocer la pieza al vuelo.

### Cambios respecto a la propuesta

- **1.º y 2.º: «Article» y «Dígrafs»** (nuevo, sustituye a «Síl·labes», que repetía Saltasílabas): palabras con un hueco donde va un dígrafo valenciano (ll, ny, ix, tx).
- **«us hi» y «vos hi» valen los dos** (la AVL acepta «vos» como pronombre débil en valenciano): la propuesta ponía «vos hi» de distractor. Corregido.
- Lo demás se mantiene: piezas legibles desde los dos lados cara a cara (el texto dos veces, como un naipe), sitio y forma juntos, pieza dorada como carrera, apoyo tras dos fallos, reglas repasadas al final, piezas generadas por reglas.

### Pantallas propias

Ajustes (`aulapro_encaixa`):

| Tramo | Modos (el primero, de partida) |
|---|---|
| 1.º y 2.º | Article; Dígrafs |
| 3.º y 4.º | Mescla; Articles; Contraccions |
| 5.º y 6.º | Mescla; Contraccions; Pronoms |
| ESO | Mescla; Pronoms |

Meta: 6, 8 (de partida) o 10 cajas, o tiempo (3, 4 o 5 min); en 1.º y 2.º, 6 cajas. Velocidad de la cinta: lenta, normal o rápida, y «cinta parada» (bandeja fija, para 1.º o con dificultades motoras). El cajón: sí o no (no existe en 1.º y 2.º).

### La partida, paso a paso

**Disposición**: en horizontal, taller rojo, cinta vertical en el centro, taller azul (tres columnas); en vertical, cara a cara con la cinta en una franja horizontal en medio. Cada taller: 3 encargos a la vista (2 en un móvil en vertical), su camión, su personaje y el cajón (1 hueco en Primaria, 2 en ESO).

**Un encargo** es un texto con su hueco o sus huecos: con dibujo en 1.º y 2.º («___ NAS»); en pronombres, un hueco delante del verbo y otro detrás (los dos valen solo si la norma lo admite; si no, solo sale el bueno, o salen los dos y uno rechaza toda pieza).

**La cinta**: 6 piezas a la vista (8 desde 3.º). Cualquiera coge cualquiera (`pointerdown` con captura; si dos dedos la tocan a la vez, se la queda el primero). Soltarla fuera de un hueco la devuelve; en el cajón, la guarda.

- **Acierto**: clic y sello; en una contracción, la fusión a + el → al en 0,4 s. El encargo se vuelve caja, el personaje la lleva al camión (1,2 s, sin bloquear el taller) y entra otro.
- **Fallo**: la pieza rebota a la cinta; el encargo enseña la razón 2 s, en valenciano («Història: la i és àtona, no s'apostrofa: la història.» «Darrere de verb acabat en vocal: forma reduïda, menja'l.»); el taller queda bloqueado 1,2 s. **Al segundo fallo en el mismo encargo**, el hueco bueno brilla y la pieza buena se marca en la cinta; la caja vale igual, sin bonificación.
- **Suministro** (lógica pura): la pieza buena de cada encargo visible de los dos equipos pasa al menos una vez por vuelta. Una vuelta dura 14 s en 1.º y 2.º, 12 en 3.º y 4.º, 10 en 5.º y 6.º y 9 en ESO, y acelera un 10 % cada minuto hasta 1,4 veces. Los distractores son casi siempre la pieza buena de un encargo del otro equipo: todo lo que pasa sirve a alguien.
- **Pieza dorada** (cada 40 s, desde 3.º): a la vez, en los dos talleres, un encargo dorado con la misma pieza buena (n', hi, ho, de l', la ante una i átona) y frases distintas. Por la cinta pasa una sola pieza dorada: carrera, y la caja vale 2.
- **El cajón**: guardarse una pieza; vuelve sola a la cinta a los 20 s.
- **Encàrrec exprés**: el equipo que va 3 cajas por detrás recibe un encargo que vale 2, con su pieza garantizada en los 4 s siguientes.

**Final**: gana quien llega a la meta o lleva más cajas al acabar el tiempo (empate: el primero que cierre otra). Los dos camiones arrancan hacia la meta; el que lleva más llega antes.

Partida de 3 a 5 minutos.

### La respuesta que enseña

Acierto: clic con un tono que sube, fusión animada, apóstrofo que «muerde» la vocal. Fallo: rebote, tono que baja, la letra que decide resaltada (la í tónica de «illa», la vocal final del verbo) y la regla. «Repàs» al final.

### Personajes

Junto a su camión (`quieto`); `carrera` de ida y vuelta con cada caja; `triste` 0,6 s en un fallo; `accion` con la caja dorada; montados en el camión en la carrera final.

### Controles

- **Táctil**: piezas de 56 px de alto y 72 de ancho o más; zona de captura generosa en los huecos.
- **Teclado** (excepción al mapa común, porque hay dos ejes y dos destinos): rojo, W/S recorren las piezas de la cinta y del cajón, A/D los huecos, E suelta en el hueco, Q guarda en el cajón; azul, I/K, J/L, O y U.

### Que nadie copie

Los encargos son distintos y del mismo molde. La cinta es común a propósito: la competencia está en la pieza, no en la respuesta.

### Toda la clase (reducido)

Un solo taller con 4 encargos y la cinta lenta; la clase dicta, el docente arrastra; meta de 8 cajas en 4 minutos.

### Aspecto

Primaria: fábrica de juguetes con rodillos, cajas de cartón y camiones; apóstrofo naranja y guion morado, grandes. ESO: banda oscura, piezas como teclas planas, camiones como barras de progreso.

### Contenido por tramo

**1.º y 2.º: artículo, género y número, primeros apóstrofos; dígrafos.**
- «Article»: [`cue-nariz`] ___ NAS → EL [LA] (diverge del castellano); [`cue-dientes`] ___ DENTS → LES [ELS]; [`cue-oreja`] ___ ORELLA → L' [LA]; [`ani-oso`] ___ ÓS → L' [EL]; [`ani-pato`] ___ ÀNEC → L'; [`ani-rana`] ___ GRANOTA → LA; [`esc-tijeras`] ___ TISORES → LES; [`com-huevo`] ___ OU → L'.
- «Dígrafs»: [`ani-caballo`] CAVA__ → LL; [`ani-oveja`] OVE__A → LL; [`cue-ojo`] U__ → LL; [`nat-montana`] MUNTA__A → NY; [`fes-castanas`] CASTA__ES → NY; [`ani-pez`] PE__ → IX; [`tra-coche`] CO__E → TX. Piezas: LL, NY, IX, TX, L, N, X, G.

**3.º y 4.º: apostrofación del artículo (excepciones de i y u átonas) y contracciones.** ___ hora de dinar → l' [la]; ___ història del poble → la [l'] (i àtona); ___ illa → l' [la] (i tònica); ___ universitat → la [l']; ___ home → l' [el]; Anem ___ cinema → al [a el, el]; El gos ___ veí → del [de el]; Les fulles ___ arbre → de l' [del]; Passegem ___ carrers → pels [per els]; Done pa ___ ànecs → als [a els].

**5.º y 6.º: pronombres débiles, forma y sitio, en imperativo y con verbo conjugado.** Agafa la pilota → Agafa-___ → la ['l, -lo]; Hem vist els gats → ___ hem vist → Els [Los, 'ls]; Vols pa? Sí, ___ vull → en [hi, ho]; Compra el pa → Compra-___ → 'l [-lo, -el]; Coneixes el meu germà? Sí, ___ conec → el [l', lo]; Mira les flors → Mira-___ → les ['ls, -los]; Saps la resposta? No, no ___ sé → la [ho, en]; Quantes pomes vols? ___ vull dues → En [Les, N'].

**1.º y 2.º de ESO: formas plena, elidida y reducida; en, hi, ho.** Has comprat el pa? Sí, ___ he comprat → l' [el, lo]; Has de comprar el pa → «L'» delante o «-lo» detrás, valen los dos [-el, 'l]; Vas a València? Sí, ___ vaig → hi [en, ho]; Menja el pa → Menja-___ → 'l [-lo, -el]; Penses en el viatge? Sí, ___ pense → hi [en, el]; Parles de futbol? No, no ___ parle → en [hi, ho]; Saps que ve demà? Sí, ___ sé → ho [el, en]; Compra les pomes → Compra-___ → les ['ls, -los].

**3.º y 4.º de ESO: combinaciones, datiu y ho atributo.** Porta'm el llibre → Porta-___ → me'l [-me-lo, -m'el]; Quants n'hi ha? ___ ha cinc → N'hi [Hi n', En hi]; Posa't la jaqueta → Posa-___ → te-la [-te-li, -la-te]; Has escrit a la iaia? Sí, ___ he escrit → li [la, l']; Envia'ns la carta → Envia-___ → nos-la [-ns-la, -la'ns]; Ens portes al parc? Sí, ___ porte → **us hi o vos hi** [us en, vos en]; Em passes pomes? Sí, ___ passe dues → te'n [te les, t'hi]; És simpàtica? Sí, ___ és → ho [la, l'].

Las combinaciones con variantes (li + el: «li'l» o «l'hi») quedan fuera hasta revisarlas con la GNV.

### Banco

- **Artículos, contracciones y dígrafos**: generados por reglas desde el diccionario de dibujos más una lista de unos 150 nombres valencianos etiquetados (`lib/juegos/bancos/valenciano/noms.ts`: forma y formas aceptadas, género, número, inicio por consonante, vocal o h, si la i o la u inicial es tónica, dibujo, excepciones como los nombres de las letras o «la una»), con unas 60 plantillas de frase. Prueba: toda forma generada cumple la tabla (masculino ante vocal: l'; femenino ante i o u átonas: la; a, de y per + el o els contraen; ante l', nunca).
- **Pronombres**: escritos a mano, 120 encargos por tramo (5.º y 6.º, 1.º y 2.º de ESO, 3.º y 4.º de ESO), cada uno con texto, huecos y su sitio, piezas válidas por hueco, distractores y regla. Prueba: ningún distractor está entre las válidas ni en `formesAcceptades.ts`.
- Una partida gasta de 15 a 20 encargos por equipo.
- Lógica en `lib/juegos/encaixa.ts` (cinta, suministro y partida con `tick`).

### Huecos de imagen (`public/juegos/encaixa/`)

| Archivo | Qué | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Fábrica con cinta y dos camiones | 1600 x 900 | No |
| `fondo-primaria-ancho.webp`, `-alto.webp`, `fondo-eso-*` | Nave; centro despejado para la cinta | 1600 x 1000, 1000 x 1200 | No |
| `cinta.webp` | Tramo de cinta que se repite | 512 x 128 | No |
| `caja.webp`, `caja-dorada.webp` | Caja de cartón | 160 x 160 | Sí |
| `camion.webp` | Camión neutro (la app lo tiñe) | 480 x 260 | Sí |
| `meta.webp` | Arco de meta | 512 x 512 | Sí |

### Riesgos

1. Puede ganar el dedo rápido: lo frenan el bloqueo tras fallo y que la buena vuelva en cada vuelta. Ajustar con un grupo real.
2. Arrastrar en una cinta en movimiento con 6 años: cinta lenta, captura generosa y «cinta parada».
3. Robar piezas puede frustrar: cajón pequeño, devolución a los 20 s y suministro garantizado.
4. Probar dos dedos a la vez en una pantalla digital, un iPad y Safari.

---

## 7. Inglés: «Monstruos glotones» (rehecho)

**Hecho el 30-11-2026**, con los cinco tramos: lo construido y lo que cambió de aquí, en `docs/JUEGOS.md`, «Monstruos glotones».

**Nombre:** Monstruos glotones (es) · Monstres golafres (ca) · Hungry Monsters (en). Id `monstruos`, área `ingles`, los cinco tramos. Contenido en inglés británico (decisión del dueño, apartado 13).

**Mecánica central:** encontrar **todos** los que cumplen una regla, y ninguno más. Ya no es una cinta (eso es «¡Al cajón!»).

**Gancho:** llega un monstruo con un antojo escrito en su cartel («I only eat things that start with **b**», «I only eat **an** things», «I eat words that make their plural with **-es**»). El equipo tiene una despensa llena de cosas y pone en el plato todo lo que le gusta. Al pulsar «¡A comer!», el monstruo se come lo bueno, escupe con cara de asco lo que no era y señala, enfadado, lo que te has dejado en la despensa.

**Por qué es divertido:** la reacción del monstruo es teatral (eructo, asco, barriga llena), la barra de paciencia aprieta, cada plato perfecto da propina y racha, y decidir si se mete una cosa dudosa es un riesgo de verdad (un intruso resta). Cada equipo va a su paso: nunca se espera.

**Por qué la mecánica es el saber:** clasificar en inglés es comprobar **cada** cosa contra una regla (¿«umbrella» empieza por sonido de vocal?), y decidir cuándo se ha encontrado todo. La respuesta enseña las tres cosas a la vez: lo bien puesto, lo mal puesto y lo olvidado. Las cosas que no van son de las otras categorías del mismo menú, así que el contraste es el que se enseña (+s frente a +es frente a irregular).

### Pantallas propias

Ajustes (`aulapro_monstruos`): **menú** (de 3 a 5 por tramo, cada uno con un ejemplo: «a / an: an apple, a horse») o «Menús variados»; **duración** 3, 4 (de partida) o 5 min; **paciencia** tranquila, normal o exigente (multiplica la barra por 1,3, 1 o 0,8). En 1.º y 2.º, tranquila de partida.

### La partida, paso a paso

**Disposición**: cada mitad es una cocina. Arriba, el monstruo de turno con su cartel y su barra de paciencia; en medio, la despensa (una rejilla de dibujos o de palabras); abajo, el plato y «¡A comer!». Detrás del monstruo asoma la cola de los siguientes (siluetas), para dar ritmo.

**Cada monstruo:**
1. **Llega** el monstruo (0,8 s) y se lee su antojo (en voz alta si hay voz). El cartel lleva la regla y un ejemplo de lo que le gusta, que no está en la despensa («like **b**ee»).
2. **La despensa**:

   | Tramo | Cosas en la despensa | De ellas, le gustan |
   |---|---|---|
   | 1.º y 2.º | 6, solo dibujos | 2 o 3 |
   | 3.º y 4.º | 8 | 2 a 4 |
   | 5.º y 6.º | 9 | 3 o 4 |
   | ESO | 9 o 10, palabras | 3 o 4 |

3. **Llenar el plato**: tocar una cosa la pasa al plato (salta con un arco corto); tocarla en el plato la devuelve. Varios dedos del mismo equipo pueden pasar cosas a la vez. Con voz, mantener el dedo sobre una cosa la dice.
4. **«¡A comer!»** o se acaba la paciencia (entonces el monstruo come lo que haya en el plato; con el plato vacío, se va con hambre y no hay puntos).
5. **El banquete** (2,5 s, el taller del equipo queda en espera): el monstruo se come las buenas una a una («ñam»), escupe las intrusas con su porqué y, si faltaba alguna, la cosa salta en la despensa con un anillo y su porqué («¡Me faltaba **box**! box → boxes»). El monstruo crece un poco con cada plato.
6. Entra el siguiente monstruo.

Duración de la paciencia: 30 s en 1.º y 2.º, 25 en 3.º y 4.º, 22 en 5.º y 6.º y 20 en ESO.

### Puntuación

- +1 por cada cosa buena en el plato; −1 por cada intrusa (el plato nunca baja de 0).
- **Plato perfecto** (todas las buenas, ninguna intrusa): +2, y propina de +1 si se sirvió en la primera mitad de la paciencia.
- **Racha**: 3 platos perfectos seguidos traen un **monstruo dorado** (todo vale doble), y el personaje hace su `accion`.
- **Remontada**: al equipo que va 6 puntos o más por detrás le llega antes el monstruo dorado (no se anuncia). **Hora punta**: el último minuto, todo vale doble, con cartel y música más rápida (como mucho, ×4 con el dorado).
- Gana quien tenga más puntos al acabar el tiempo; empate, un monstruo más a muerte súbita (el mismo antojo para los dos).

### La respuesta que enseña

- La explicación se genera: en phonics, «duck → d»; con forma, «mouse → mice»; la regla del antojo y, si la cosa es trampa, su nota («hour: la h no suena, empieza por sonido de vocal → an hour»). En el idioma de la interfaz; la palabra inglesa, en inglés.
- **Lo olvidado se enseña igual que lo mal puesto**: así se aprende que la regla también obliga a ver las que sí cumplen.
- «Repaso» al final: por equipo, las 5 cosas más falladas (puestas de más o dejadas) con su categoría, y «Lo que mejor se os da».

### Personajes

El personaje es el camarero: lleva el plato al monstruo corriendo (`carrera`) al pulsar «¡A comer!», `celebra` con un plato perfecto, `triste` si el monstruo se va con hambre. Nunca contra el otro equipo.

### Controles

- **Táctil**: cosas de 72 px o más (96 en 1.º y 2.º); «¡A comer!» de 72 px.
- **Teclado** (despensa en rejilla, dos ejes): rojo, W/A/S/D mueven el cursor, E mete o saca del plato, Q sirve; azul, flechas, O mete o saca, P sirve.

### Que nadie copie

El monstruo n.º k de cada equipo tiene **el mismo antojo** y la despensa **la misma firma** (cuántas buenas, cuántas trampas, mismo tamaño), con cosas distintas. Mirar el plato del otro no sirve.

### Toda la clase

Un monstruo enorme y una despensa grande; la clase decide cosa a cosa en voz alta y el docente toca. Récord de platos perfectos en 4 minutos.

### Aspecto

Primaria: una cocina de colores; los monstruos son blandos y redondos, con dientes de leche, y exageran las caras (asco, eructo, barriga llena). ESO: «máquina de clasificar» oscura, monstruos geométricos de un ojo, cartel en letra técnica, sin eructos. Cada monstruo se distingue también por la forma (redondo, cuadrado, triangular).

### Contenido por tramo

**Formato**: cada menú (`lib/juegos/bancos/ingles/menus-<tramo>.ts`) tiene de 2 a 4 categorías, cada una con su antojo (el cartel), su regla y sus cosas. Cada cosa: el texto en inglés, el dibujo si lo hay, su categoría y, si es trampa, su nota. Cada monstruo pide una categoría; la despensa mezcla cosas de esa categoría con cosas de las otras del mismo menú.

- **1.º y 2.º de Primaria**: léxico elemental y sonido inicial. Solo dibujos; el cartel es la letra con su dibujo clave («b» con la abeja). **Menús**: sonido inicial (b, c, d, f, h, m, p, s, t; solo consonantes de sonido regular, nada de c ante e o i, g ante e o i, kn, ph, wh), colores (red, yellow, green, con el cartel pintado y, después, solo la palabra) y números (three, five, seven: el código dibuja N copias de un dibujo; el antojo es «I eat SEVEN things» y en la despensa hay grupos de distinto tamaño).
  Ejemplos: bee, bus, banana → b; cat, cow, carrot → c; dog, duck, drum → d; fish, frog, fox → f (trampa: «pez» empieza por p); horse, house → h; strawberry, tomato → red; lemon → yellow; broccoli → green.
- **3.º y 4.º**: a / an por el sonido; plural +s, +es u otra forma; Food, Clothes, School; Days, Months, Seasons. Ejemplos: an apple, an egg, an umbrella, an octopus / a horse, a pear; box, bus, fox → +es; cat → +s; mouse, child, sheep → otra forma; jumper → Clothes; ruler → School; Monday → Days; July → Months; winter → Seasons.
- **5.º y 6.º**: contables e incontables (How many / How much); pasado -ed o irregular; comparativo -er, more o irregular; a / an con trampas. Ejemplos: apples, chairs → many; water, bread, money → much; homework → much (nota: «en inglés no se cuenta»); play, watch, study → -ed (studied); go, buy, eat → irregular (went, bought, ate); tall, big → -er (bigger); beautiful, interesting → more; good → irregular (better); an hour, a uniform, an orange.
- **1.º y 2.º de ESO**: IN / ON / AT de tiempo; adjetivo + preposición (AT / IN / OF); pronunciación de -ed (/t/, /d/, /ɪd/), **solo si hay voz** (decisión del dueño). Ejemplos: in July, in the morning, in 2025 → IN; on Monday, on my birthday → ON; at night, at six o'clock, at the weekend → AT; good at, bad at → AT; interested in → IN; afraid of, proud of, tired of → OF; watched, stopped, laughed → /t/; played, cleaned → /d/; wanted, decided → /ɪd/.
- **3.º y 4.º de ESO**: verbo + -ing o to (y «los dos, cambia el significado»); FOR / SINCE; MAKE / DO / TAKE. Ejemplos: enjoy, avoid, finish, mind → -ing; want, decide, hope, promise → to; stop, remember, forget → los dos (nota: «stop smoking / stop to smoke»); for three years, for ages → FOR; since 2019, since Monday → SINCE; make a mistake, make a decision, make friends → MAKE; do homework, do exercise, do me a favour → DO; take a photo, take a break → TAKE. Fuera, por ambiguo: «do / take an exam».

**Dibujos ambiguos** (en el diccionario de dibujos, marcados): gallina (hen o chicken), tortuga (turtle o tortoise), camión (lorry o truck), reloj (clock o watch), pescado y pez (fish). En 1.º y 2.º solo salen si todos sus nombres van a la misma categoría; desde 3.º la cosa lleva la palabra escrita.

**Banco**: 1.º y 2.º sale del diccionario de dibujos (70 dibujos inequívocos o más, 8 por letra como mínimo); de 3.º a ESO, 4 o 5 menús por tramo con 30 cosas o más (unas 700 en total, 450 escritas a mano). **Pruebas**: cada cosa en una sola categoría de su menú; cada categoría con 10 cosas o más; sin repetidas en un menú; cada dibujo existe; cada regla y cada nota en los tres idiomas de la interfaz; en 1.º y 2.º, ningún dibujo ambiguo con nombres en categorías distintas. Lógica en `lib/juegos/monstruos.ts` (con `tick` para la paciencia).

### Huecos de imagen (`public/juegos/monstruos/`)

Sin dibujo, el código pinta un monstruo de SVG con la boca animada.

| Archivo | Tamaño | Transparente |
|---|---|---|
| `portada.webp` | 1600 x 900 | No |
| `monstruo-{1,2,3}-{normal,boca,mastica,asco,lleno}.webp` (la boca en el mismo sitio en todas) | 512 x 512 | Sí |
| `plato.webp`, `despensa.webp` (estante vacío) | 512 x 256 | Sí |
| `fondo-primaria-{ancho,alto}`, `fondo-eso-{ancho,alto}` | 1600 x 1000, 1000 x 1200 | No |
| `dorado.webp` (brillo del monstruo dorado), `trofeo.webp` | 256 x 256, 512 x 512 | Sí |

### Accesibilidad propia

Cada cosa es un botón conmutador (`aria-pressed`) con su palabra; el antojo y el resultado se anuncian en la región del equipo («Rojo: 3 bien, 1 de más: hour lleva an»). Reducir movimiento: las cosas cambian de sitio sin arco y las caras, sin animar. Nada depende del sonido.

### Riesgos

1. 1.º sin voz: clasificar por el sonido inicial exige conocer la palabra inglesa. Empezar por vocabulario muy trabajado; el docente puede decir las palabras.
2. Meter todo en el plato no compensa (cada intrusa resta y se pierde el plato perfecto), pero hay que comprobarlo en clase y, si hace falta, subir la resta a −2 en ESO.

---

## 8. Inglés: «El avión de las frases» (nuevo, sustituye al tren de inglés)

**Nombre:** El avión de las frases (es) · L'avió de les frases (ca) · The Banner Plane (en). Id `avion`, área `ingles`, los cinco tramos.

**Mecánica central:** pilotar y comprometerse palabra a palabra. Cada globo que coge el avión se cuelga de la pancarta **y ya no se puede quitar**: hay que tener la frase en la cabeza antes de despegar.

**Gancho:** el personaje pilota una avioneta con una pancarta. Por el cielo flotan globos con palabras, y algunas son trampa. Hay que pasar por los globos **en el orden de la frase**. Cada globo bien cogido se cuelga de la pancarta; uno equivocado revienta, el avión se marea y gasta combustible. Con la frase completa, el avión da un rizo y la pancarta se lee entera.

**Por qué es divertido:** volar con el dedo es un placer en sí (y en la pantalla digital, con dos aviones a la vez, es un espectáculo); los globos se mueven con el viento, así que hay que planear la ruta; el combustible da tensión sin cronómetro; el globo dorado tienta a hacer una frase más larga.

**Por qué la mecánica es el saber:** el orden de la frase inglesa (adjetivo delante, auxiliar delante del sujeto en la pregunta, adverbio de frecuencia antes del verbo, pronombre entre el verbo y la partícula) se aprende decidiendo **qué viene después** en cada momento. El globo trampa obliga a elegir la forma por el sentido («is» o «are» según cuántos gatos se ven en el billete).

### Pantallas propias

Ajustes (`aulapro_avion`): **foco** del tramo (lista abajo) o «Mezcla»; **recorrido** de 6, 8 (de partida) o 10 frases, o tiempo (4, 6 u 8 min); **viento** suave, normal o fuerte (cómo se mueven los globos; en 1.º y 2.º, suave); «Colores de función» (sí en Primaria, no en ESO).

### La pantalla de juego

Cada mitad es un cielo: en horizontal, rojo a la izquierda y azul a la derecha; en vertical, cara a cara. En cada cielo:
- **Arriba, el billete**: lo que la frase tiene que decir (un dibujo hecho con el catálogo y el código, una pregunta en inglés o un icono de tiempo: ayer, ahora, mañana). El billete decide las trampas: si se ven dos gatos, «is» es trampa.
- **El cielo**, con 5 a 10 globos (las palabras de la frase más 1 a 3 trampas) que se mecen con el viento. En 1.º y 2.º, cada globo lleva su dibujo o su señal (puntos para el número, mancha para el color, cara para like).
- **El avión**, con la pancarta detrás: las palabras cogidas, la primera con mayúscula.
- **El combustible**: 3 gotas por frase (4 en 1.º y 2.º).
- **Abajo, el mapa del recorrido**: aeródromos como puntos y el avión en el suyo.

### Cómo se juega una frase

1. **Pilotar**: el avión vuela hacia donde está el dedo del equipo (a velocidad fija: no se teletransporta; el último dedo que toca manda). **Tocar un globo directamente** hace que el avión vaya a por él: es lo que hará el alumnado de 6 años.
2. **Coger un globo**: al pasar el avión por él.
   - **Si la palabra puede ir ahí** (la pancarta más esa palabra es el principio de alguna ordenación aceptada), el globo hace «pop» y la palabra se cuelga de la pancarta. Con «Colores de función», del color de su papel.
   - **Si no**, el globo revienta, el avión se marea 1 s (da vueltas, no se puede pilotar) y se gasta una gota. Sale el porqué 2 s en la mitad del equipo. Si era una **trampa**, sale tachada y no vuelve; si era una palabra buena en mal sitio, se va volando y vuelve a entrar por el otro lado.
3. **Cerrar**: con la frase completa, aparece el globo del punto (o de la interrogación). Al cogerlo, el avión da un rizo, la pancarta se lee entera (en voz alta si hay voz) y aterriza en el aeródromo siguiente. La app pone las comas («If it rains, we will stay at home»).
4. **Sin combustible**: el avión planea hasta el suelo, la pancarta se completa en fantasma con la frase buena y se lee; esa frase da 0 y se pasa a la siguiente.
5. **Ayuda**: desde el segundo fallo en la misma frase, el globo que va a continuación brilla un momento tras el porqué.

### Puntuación

- Frase sin fallos: 3 estrellas; con 1 fallo: 2; con 2 o más: 1; sin combustible: 0.
- **Globo dorado** (desde 5.º): una palabra opcional que encaja en la frase («always», «yesterday», «really», «very»). La frase es correcta con ella y sin ella; si se coge **en su sitio**, +1 estrella. Si se coge mal, gasta una gota como cualquier otro.
- **Remontada**: el equipo que va 3 estrellas o más por detrás recibe una frase con globo dorado y con una trampa menos (no se anuncia). **Vuelo final**: la última frase vale doble.
- Gana quien tenga más estrellas al acabar el recorrido (cada equipo a su paso; quien acaba antes ve su pancarta de honor y al otro le quedan 30 s como mucho para la frase en curso) o el tiempo. Empate: menos fallos; si siguen, empate.

### La respuesta que enseña

El porqué lo elige el código: si en ese sitio había una trampa, su regla; si era una palabra buena fuera de sitio, la regla del patrón (adjetivo detrás del nombre, verbo antes del sujeto en una afirmación, pregunta sin auxiliar, adverbio de frecuencia mal colocado, pronombre detrás de la partícula) o, sin patrón, «Esta palabra va más adelante». Unas 50 reglas en una lista cerrada, en el idioma de la interfaz (`i18n/tanda/juegosIngles.ts`): `3sg` «Con he, she o it, el verbo lleva -s: she plays»; `adj-antes` «En inglés el adjetivo va delante: a big elephant»; `pregunta-aux` «Las preguntas en pasado llevan did y el verbo sin -ed». «Repaso» al final: las frases que más costaron, bien escritas, con la regla.

**Colores de función** (Primaria): quién, azul con círculo; hace, rojo con flecha; qué, verde con cuadrado; dónde, naranja con chincheta; cuándo, morado con reloj. La estructura se ve antes de leerse.

### Personajes

El personaje es el piloto (su `quieto` en la cabina, de lado). Al aterrizar baja de un salto y `celebra` con la frase perfecta; sin combustible, aterriza `triste`. En el final, el ganador saluda desde el avión haciendo rizos.

### Controles

- **Táctil**: el dedo en cualquier punto de su cielo guía el avión; tocar un globo lo persigue. Globos de 64 px o más (88 en 1.º y 2.º).
- **Teclado**: no se pilota con teclas, se va en piloto automático: rojo, A/D eligen globo (se recorren de izquierda a derecha) y W vuela a por él; azul, ←/→ y ↑.
- **Ratón**: el avión sigue al puntero mientras el botón está pulsado; clic en un globo lo persigue.

### Que nadie copie

La frase n.º k de cada equipo tiene la misma firma (foco, número de palabras, número de trampas, patrón), y nunca es la misma. Las 20 últimas no vuelven.

### Toda la clase

Un solo cielo grande, sin viento; la clase dice la palabra siguiente, un voluntario por globo. Récord de frases en 5 minutos.

### Aspecto

Primaria: cielo con nubes, colinas abajo y aeródromos de juguete; globos de colores con la palabra grande. ESO: cielo nocturno sobrio, globos como luces con la palabra, el avión como una silueta con estela dorada.

### Contenido por tramo

Base: RD 157/2022 y RD 217/2022, saberes de lengua extranjera (entidad y propiedades, cantidad, espacio, tiempo, afirmación, negación e interrogación, orden de la frase).

**Formato de una frase** (`lib/juegos/bancos/ingles/frases-<tramo>.ts`): `palabras` (cada una con su función), `aceptadas` (todas las ordenaciones válidas: «Yesterday we went to the beach» y «We went to the beach yesterday»), `opcional?` (el globo dorado y sus sitios válidos), `trampas` (cada una con su `regla`), `billete` (dibujos del catálogo y lo que pinta el código, una pregunta o un icono), `foco` y `firma`.

- **1.º y 2.º**: grupos nominales y frases de 2 a 4 palabras. «three apples» (trampa: apple); «a big elephant» (trampa: small; el billete lo enseña grande); «a small snail» (trampa: big); «It's a cat» (trampa: an); «It's an egg» (trampa: a); «I like bananas» con cara sonriente (trampa: don't); «I don't like carrots» con cara triste (trampa: carrot); «The frog is green» (trampa: red); «two dogs» (trampa: dog). Se genera con plantillas desde 25 dibujos o más con nombre inglés inequívoco; 150 frases o más, 4 por firma o más.
- **3.º y 4.º**: have got / has got, can / can't, there is / there are, presente continuo, preposiciones de lugar por el dibujo. «There are two cats in the park» (trampa: is); «She has got a dog» (trampa: have); «Can you swim?» (trampa: swimming); «He is playing football» (trampa: play); «Is there a dog in the house?» (trampa: Are); «The book is under the bed» (trampa: on). 80 frases o más.
- **5.º y 6.º**: presente simple con -s, adverbios de frecuencia, do / does, pasado simple, comparativos y superlativos, there was / were. «He always walks to school» (trampa: walk); «Does your brother play football?» (trampa: plays); «She doesn't like milk» (trampa: likes); «We went to the beach yesterday» y «Yesterday we went to the beach» (trampa: goed); «Did they visit the museum?» (trampa: visited); «An elephant is bigger than a horse» (trampa: more); «There wasn't any milk in the fridge» (trampa: weren't); «I usually have breakfast at eight o'clock» (trampa: has). 90 frases o más.
- **1.º y 2.º de ESO**: pasado en preguntas y negativas, pasado continuo con when, going to, will, should, superlativos, orden de adjetivos, much / many, How often. «Did you watch the match last night?» (trampa: watched); «We are going to visit our grandparents» (trampa: visiting); «She lives in a beautiful old wooden house» (trampa: live; un solo orden de adjetivos); «You should wear a helmet» (trampa: to); «Where did you go on holiday?» (trampa: went); «There weren't many people at the concert» (trampa: much); «He was reading when the phone rang» y «When the phone rang, he was reading» (trampa: rung); «How often do you play tennis?» (trampa: plays). 90 frases o más.
- **3.º y 4.º de ESO**: presente perfecto con for, since, yet; pasiva; primer y segundo condicional; relativos; estilo indirecto; phrasal verbs con pronombre; be used to. «I have lived here for five years» (trampa: since); «The bridge was built in 1890» (trampa: builded); «If it rains, we will stay at home» y en el otro orden (trampa: would); «If I were you, I would apologise» (trampa: will); «Turn it off» con el dibujo de una radio (trampas: el orden «turn off it» y «them»); «The woman who lives next door is a doctor» (trampa: which); «She said that she was tired» (trampa: told; no «is», que también es correcta); «I haven't finished my homework yet» (trampa: finish); «I'm used to getting up early» (trampa: get). 90 frases o más.

Unas 500 frases, 340 escritas a mano. **Pruebas**: toda ordenación aceptada usa exactamente las palabras que no son trampa (más la opcional, si la lleva); ninguna trampa aparece en una aceptada; ninguna trampa puede formar otra frase válida con las demás; cada firma con 4 frases o más; cada regla en los tres idiomas; cada dibujo existe; sin nombres de persona. La gramática la revisa a mano un especialista: es lo que el código no puede comprobar. Lógica en `lib/juegos/avion.ts` (el prefijo válido, el combustible y la partida con `tick`) y vuelo en `components/juegos/ElAvionDeLasFrases.tsx` (un solo bucle `requestAnimationFrame` para los dos aviones y los globos, con `transform`).

### Huecos de imagen (`public/juegos/avion/`)

| Archivo | Tamaño | Transparente |
|---|---|---|
| `portada.webp` | 1600 x 900 | No |
| `avioneta.webp` (de lado, mirando a la derecha, cabina abierta para el piloto; gris, el código la tiñe) | 512 x 256 | Sí |
| `globo.webp` (neutro, el código lo tiñe y escribe encima) | 256 x 320 | Sí |
| `aerodromo.webp` | 384 x 192 | Sí |
| `fondo-primaria-{ancho,alto}`, `fondo-eso-{ancho,alto}` | 1600 x 1000, 1000 x 1200 | No |
| `nube.webp`, `trofeo.webp` | 384 x 192, 512 x 512 | Sí |

### Accesibilidad propia

Cada globo es un botón con su palabra («globo: plays»); la región del equipo dice la pancarta y el resultado («Pancarta: He always…; plays no va aquí: con he, she o it…»). Reducir movimiento: los globos quietos en una rejilla y el avión salta de globo en globo sin volar. El piloto automático del teclado permite jugar sin pilotar.

### Riesgos

1. Las ordenaciones aceptadas: si falta una válida, el juego castiga lo correcto. Revisarlas con un especialista, sobre todo los complementos de tiempo y lugar delante. El docente tiene «Saltar esta frase» (dos toques), y las saltadas salen al final marcadas «revisar el banco».
2. Probar al azar: lo frenan el combustible y las estrellas que bajan con cada fallo.
3. Rendimiento con dos aviones, 20 globos y dos pancartas en una pantalla digital modesta: un solo bucle y `transform`; probarlo.

---

## 9. Ciencias: «¡Al cajón!» (sale de «La cinta clasificadora»)

**Nombre:** ¡Al cajón! (es) · Al calaix! (ca) · Box It! (en). Id `cajon`, área `ciencias`, los cinco tramos. Contenido en castellano y, desde el 1-12-2026, también en valenciano (apartado 13, decisión 4).

**Mecánica central:** clasificar un flujo que acelera, y a media partida, **cambiar de criterio** con las mismas tarjetas.

**Gancho:** caen en paracaídas seres vivos, materiales, ríos, oficios o reacciones, cada vez más deprisa, y hay que mandarlos a su caja antes de que aterricen. En la tercera ronda cambia la regla: la ballena, que iba con los mamíferos, ahora va con los que comen carne. Con buena racha, el equipo puede mandar al rival una tarjeta dorada difícil, apostando a que no la sabe.

**Por qué es divertido:** ritmo creciente, racha, turbo final, el sobresalto del cambio de regla y el Desafío, que da al que va detrás una forma de remontar.

**Por qué la mecánica es el saber:** clasificar es aplicar un criterio a un caso concreto; ver que **la misma tarjeta cambia de caja al cambiar el criterio** es entender qué es clasificar en ciencias (no hay una caja «verdadera», hay criterios). Las doradas son los casos frontera (murciélago, pingüino, ballena), que es donde se aprende el rasgo que decide.

### Cambios respecto a la propuesta

- **Paracaídas en lugar de cinta** (la única cinta de la galería es la compartida de «Encaixa!»): en Primaria, las tarjetas bajan colgadas de un paracaídas; en ESO, caen como muestras por una rejilla de laboratorio. La mecánica no cambia: la tarjeta más baja es «la de delante».
- Lo demás se mantiene: tres rondas, cambio de criterio, racha, turbo, doradas, Desafío, la fallada vuelve, repaso entre rondas y balanza final.

### Pantallas propias

Ajustes (`aulapro_cajon`): **colección** «Al azar» o una de la lista, cada una con sus criterios («Animales: grupo · qué come»); **velocidad** lenta, normal o rápida (multiplica los tiempos por 1,4, 1 o 0,8); **Desafío** sí o no (de partida, sí desde 3.º; no existe en 1.º y 2.º).

### La pantalla de juego

- En horizontal, dos mitades: en cada una, el cielo por donde bajan las tarjetas, abajo una fila de 2 a 5 cajas abiertas y el personaje del equipo junto a ellas, de operario. En vertical, cara a cara.
- Cada caja lleva su etiqueta: en 1.º y 2.º, solo un icono (dibujado por código o del catálogo), sin texto; desde 3.º, icono y palabra.
- La tarjeta más baja va resaltada con el borde del color del equipo.
- **Las cajas están en distinto orden en cada mitad**: copiar dónde toca el otro no sirve.
- El docente, arriba en el centro: pausa, terminar ronda, altavoz y salir.

### Reglas

- **Rondas**: tres de 60 s (75 en 1.º y 2.º). Rondas 1 y 2, criterio A. Ronda 3, «¡Cambio de regla!»: las mismas tarjetas con el criterio B. Durante 4 s antes, las cajas viejas se van, entran las nuevas y se lee la regla («¡Ahora, por lo que comen!»). Si la colección solo tiene un criterio, la ronda 3 es «Ronda dorada», con el doble de doradas.
- **La caída**, que acelera de forma lineal en cada ronda:

  | Tramo | Cajas | Una tarjeta nueva cada (inicio → final) | Caída completa | Máximo en el aire |
  |---|---|---|---|---|
  | 1.º y 2.º | 2 o 3 | 3,5 → 2,8 s | 10 s | 3 |
  | 3.º y 4.º | 3 o 4 | 3,0 → 2,2 s | 8 s | 4 |
  | 5.º y 6.º | 3 a 5 | 2,6 → 1,9 s | 7 s | 4 |
  | 1.º y 2.º de ESO | 2 a 5 | 2,4 → 1,7 s | 7 s | 5 |
  | 3.º y 4.º de ESO | 2 a 4 | 2,2 → 1,6 s | 6,5 s | 5 |

- **Acierto**: 1 punto; con racha de 5 o más, 2. **Turbo**: los últimos 10 s de cada ronda, doble (franja y pitido).
- **Tarjeta dorada** (caso frontera marcado en el banco): 3 puntos, 6 en turbo; sale en la misma franja de tiempo a los dos.
- **Fallo**: la caja escupe la tarjeta, la racha vuelve a 0, **la caída de ese equipo se para 1,2 s** y se ve la tarjeta «por qué» 2 s. La tarjeta fallada vuelve a caer dos tarjetas después, con una lupa; bien colocada entonces, 1 punto sin racha.
- **Aterriza sin clasificar**: sin puntos, la racha vuelve a 0 y la tarjeta va al «cubo de dudas».
- **Desafío** (desde 3.º): una racha de 6 enciende el botón «Desafío» del equipo (solo se guarda uno, caduca al acabar la ronda). Al tocarlo, la siguiente tarjeta del rival es una dorada del criterio actual que no haya salido, con el borde del color de quien la manda. Si el rival acierta, gana 3 el rival; si falla, gana 3 quien la mandó. No frena a nadie: es una tarjeta más que el otro puede ganar.
- **Repaso entre rondas**: hasta 4 tarjetas (las del cubo de dudas y las falladas, primero las que fallaron los dos), colocadas en su caja con su explicación; se pasa con «Seguir» o Intro. Aviso: «Cambia quien toca».
- **Final**: las tarjetas acertadas de cada equipo caen de una en una en una balanza central, con su peso en puntos; no se sabe hacia dónde se inclina hasta el final. Empate: ronda relámpago de 30 s.
- **Duración**: unos 5 minutos.

### La respuesta que enseña

La tarjeta «por qué», siempre con este esquema: lo que es («Murciélago → Mamífero»), el rasgo de la caja que decide, escrito una vez por caja («Tiene pelo y da de mamar a sus crías») y, en las doradas, una nota propia de 15 palabras como mucho («Vuela, pero no tiene plumas»). La caja correcta parpadea. En 1.º y 2.º es solo dibujo (la tarjeta, una flecha a la caja buena y su icono), con el altavoz si hay voz.

### Personajes

Operario junto a las cajas: saltito al acertar, `triste` 0,6 s al fallar, `accion` con racha de 5; `carrera` hasta el cielo del rival y vuelta al mandar un Desafío; al final, encima de la balanza, `celebra` o `triste`.

### Controles

- **Táctil**: tocar una caja manda a ella la tarjeta de delante (en `pointerdown`); arrastrar cualquier tarjeta a una caja elige otra. Cajas de 64 px o más (48 en el móvil), tarjetas de 72 px o más.
- **Teclado** (excepción: cajas con números): rojo, 1 a 5; azul, 6, 7, 8, 9 y 0 (o el teclado numérico). Desafío: Q (rojo) y P (azul).

### Que nadie copie

Las dos mitades reciben el mismo conjunto de tarjetas en distinto orden (barajado por bloques de 4, así que cada tarjeta sale a los dos más o menos a la vez y las doradas en la misma franja), y las cajas, en distinto orden.

### Toda la clase

Una sola caída a toda la pantalla, la velocidad más lenta; la clase dice la caja en voz alta y alguien toca. Récord por colección y tramo.

### Aspecto

Primaria: un almacén cálido con un tragaluz por donde bajan los paracaídas de colores; cajas de madera con la etiqueta pegada; tarjetas blancas con el dibujo grande. ESO: laboratorio sobrio, rejilla oscura, bandejas con la etiqueta en letra clara, tarjetas de texto de 6 palabras como mucho; el turbo, una franja dorada.

### Contenido

**Modelo de datos** (`lib/juegos/bancos/ciencias/ejemplares-<tramo>.ts`): ejemplar `{ id, nombre: { es, va? }, imagen?, rasgos: { [criterio]: valor | null } }` (un `null` dice que no entra en ese criterio, como el pingüino en «¿Dónde vive?»); criterio `{ id, regla, cajas: [{ valor, etiqueta, icono, rasgo }] }`; dorada `{ ejemplar, criterio, nota }`; colección, ejemplares más uno, dos o tres criterios. Con 40 animales y 4 rasgos salen 4 criterios sin escribir 160 frases. **Pruebas**: cada valor existe entre las cajas de su criterio; cada caja con 3 ejemplares o más y su rasgo; cada dorada con su nota; sin nombres repetidos; cada imagen existe o la tarjeta es de texto; notas de 15 palabras o menos y sin rayas largas.

Áreas: Conocimiento del Medio Natural, Social y Cultural (RD 157/2022; en la Comunitat Valenciana, Ciències de la Naturalesa y Ciències Socials, Decreto 106/2022), y Biología y Geología, Física y Química y Geografía e Historia (RD 217/2022). (★ = dorada.)

- **1.º y 2.º de Primaria**: seres vivos y objetos, animales según cómo comen, nacen y viven, el cuerpo y los hábitos, el tiempo atmosférico. Todo con dibujos. «¿Qué come?»: vaca → hierba; león → carne; oso → de todo; ★ rana → carne («Come insectos»). «¿Cómo nace?»: gallina, serpiente → de un huevo; ★ delfín → de la barriga de su madre («Vive en el agua, pero nace de la barriga de su madre, como tú»); el tiburón, fuera (hay especies vivíparas). «¿Vivo o no vivo?»: árbol → vivo; reloj → no vivo; ★ seta → vivo («Nace, crece y se reproduce»); ★ sol → no vivo («Da luz y calor, pero no se alimenta ni se reproduce»). «Partes del cuerpo»: ojo, oreja → cabeza; mano → extremidades; ★ corazón → tronco. «¿Cada día o de vez en cuando?»: manzana, brócoli, agua → cada día; helado, tarta → de vez en cuando. «¿Para qué tiempo?»: paraguas, botas → lluvia; bufanda → frío; gafas de sol → sol.
- **3.º y 4.º**: vertebrados e invertebrados, grupos de vertebrados, plantas, estados de la materia, sectores económicos, paisaje natural y transformado. «Grupo»: perro → mamífero; búho → ave; cocodrilo → reptil; tiburón → pez; rana → anfibio; ★ murciélago → mamífero («Vuela, pero tiene pelo y da de mamar»); ★ pingüino → ave («No vuela, pero tiene plumas y pico y pone huevos»); ★ ballena → mamífero. «¿Tiene esqueleto por dentro?»: caracol, mariposa → invertebrado; ★ pulpo → invertebrado. «Estado»: hielo → sólido; zumo → líquido; aire de un globo → gas; ★ arena → sólido («Se derrama, pero cada grano es un sólido»); ★ miel → líquido. «Sector»: agricultora, pescador → primario; albañil → secundario; médica, cartero, docente → terciario. «¿Natural o hecho por las personas?»: cascada, volcán → natural; puente, puerto → hecho por las personas; ★ embalse → hecho por las personas. «Plantas»: girasol, manzano, ★ cactus → con flor; helecho, musgo → sin flor (el pino, fuera).
- **5.º y 6.º**: invertebrados, aparatos, energía, cambios físicos y químicos, conductores y aislantes, vertientes, poderes del Estado. «Invertebrados»: abeja → insecto; cangrejo → crustáceo; ciempiés → miriápodo; lombriz → anélido; ★ araña → arácnido («Tiene ocho patas: no es un insecto»); ★ cochinilla de la humedad → crustáceo; ★ babosa → molusco. «Energía»: viento, agua de un embalse, ★ biomasa → renovable; carbón, petróleo, ★ uranio → no renovable. «Cambio»: romper un papel, disolver sal → físico; clavo oxidado, pan en el horno, ★ huevo frito → químico. «La corriente»: cobre, aluminio, ★ mina del lápiz → conductor; goma, madera seca, vidrio → aislante. «Aparato»: corazón → circulatorio; tráquea → respiratorio; ★ hígado → digestivo; ★ riñones → excretor. «Vertiente»: Júcar, Segura, ★ Ebro → mediterránea; Tajo, Guadalquivir → atlántica; Nalón, Nervión → cantábrica. «Poderes»: aprobar una ley, ★ el Senado → legislativo; el Gobierno → ejecutivo; juzgar un delito → judicial.
- **1.º y 2.º de ESO**: reinos, rocas y minerales, sustancias y mezclas, climas, estamentos, románico y gótico, energía. «Reino»: seta, moho del pan, ★ levadura → hongos; ameba, ★ alga marina → protoctistas; bacteria del yogur → moneras; helecho → plantas; ★ esponja de mar → animales. «Roca»: granito, basalto → magmática; mármol, pizarra → metamórfica; caliza, arenisca, ★ carbón → sedimentaria. «¿Mineral o roca?»: cuarzo, calcita, halita → mineral; ★ granito → roca. «Materia»: agua destilada, oro → sustancia pura; agua del mar, bronce, ★ aire → mezcla homogénea; granito, agua con aceite → heterogénea. «Estilo»: arco de medio punto, muros gruesos, bóveda de cañón → románico; arco apuntado, bóveda de crucería, arbotantes, vidrieras → gótico. «Estamento»: obispo, conde, abad → privilegiado; siervo, artesano, ★ mercader rico → no privilegiado. «Clima» (con su descripción): ecuatorial, mediterráneo, desértico, polar. «Energía»: agua en lo alto de una presa → potencial; coche en marcha → cinética; pila → química.
- **3.º y 4.º de ESO**: enlace, magnitudes, placas, funciones vitales, ecosistemas, célula, Antiguo Régimen y liberalismo. «Enlace»: NaCl, MgO → iónico; H₂O, CO₂, CH₄, ★ diamante → covalente; Cu, Fe → metálico. «Magnitud»: masa, temperatura, energía → escalar; velocidad, fuerza, ★ peso → vectorial. «Límite de placas»: dorsal mesoatlántica, ★ Islandia → divergente; Andes, Himalaya → convergente; falla de San Andrés → transformante. «Función vital»: digestivo, ★ excretor → nutrición; locomotor, ★ endocrino → relación; reproductor → reproducción. «Ecosistema»: encina, fitoplancton → productor; conejo, águila → consumidor; ★ seta → descomponedor. «Célula»: bacteria → procariota; neurona → eucariota animal; célula de una hoja → eucariota vegetal. «Época»: monarquía absoluta, sociedad estamental, diezmo → Antiguo Régimen; soberanía nacional, separación de poderes, Constitución, ★ sufragio censitario → liberalismo.

**Tamaño**: para publicar, 4 colecciones por tramo (2 o más con dos criterios), 3 doradas por criterio o más; 12 ejemplares por colección en 1.º y 2.º y 20 en los demás (unos 370 en total). Objetivo, 8 colecciones por tramo (unos 900). Lógica en `lib/juegos/cajon.ts` (con `tick`).

### Huecos de imagen

`public/juegos/cajon/`: `portada.webp` (1600 x 900), fondos de almacén y de laboratorio (ancho y alto), `caja.webp`, `paracaidas.webp` (256 x 256, transparente, el código lo tiñe) y `balanza.webp` (512 x 512). **Ejemplares** que no hay en el catálogo, compartidos con el dominó, en `public/juegos/ciencias/<id>.webp` (384 x 384, transparente): murciélago, salamandra, araña, escorpión, cangrejo, gamba, cochinilla, ciempiés, lombriz, babosa, almeja, medusa, coral, esponja de mar, helecho, musgo, girasol, rosa, alga, moho, granito, basalto, mármol, pizarra, caliza, arenisca, carbón, cuarzo, calcita, embalse, puerto, piedra, gorra, crema solar y clavo oxidado. (Puente, pelota y golosinas ya tienen dibujo o no hacen falta: `lug-puente`, `jue-pelota`.) Sin dibujo, tarjeta de texto.

### Accesibilidad y riesgos

Reducir movimiento: una cola de 3 tarjetas que avanzan a saltos con una barra de tiempo por tarjeta. Con el lector de pantalla, los ajustes sugieren la velocidad lenta. Riesgos: las doradas discutibles quedan fuera (tomate, leche, panadero, pino, tiburón en «¿Cómo nace?») y todo el banco lo revisa un docente de Ciencias; hasta 10 tarjetas animadas a la vez con un solo bucle y `transform`; el ritmo de 1.º y 2.º es la cifra que más puede cambiar.

---

## 10. Ciencias: «Efecto dominó» (sale de «Cruza el río»)

**Nombre:** Efecto dominó (es) · Efecte dominó (ca) · Domino Effect (en). Id `domino`, área `ciencias`, los cinco tramos. Contenido en castellano y en valenciano desde el principio, con el ajuste común «Lengua de las tarjetas» (`lib/juegos/lenguaContenido.ts`; decisión del dueño del 1-12-2026, apartado 13).

**Mecánica central:** ordenar una cadena causal y dispararla. Se colocan las fichas, el personaje empuja la primera y cada una tira la siguiente; donde el orden está mal, la ficha no cae y la cadena se para.

**Gancho:** cada paso de un proceso o de una época es una ficha de dominó gigante. El equipo las pone en pie en orden y grita «¡Empuja!». Si el orden es el bueno, cae la cadena entera con una escala de notas y, entre ficha y ficha, aparece la frase que las une («El sol calienta el agua y se evapora»). Si no, la cadena se para justo en el eslabón roto. Mientras tanto, la arena del reloj cae.

**Por qué es divertido:** ver caer una cadena de dominó es satisfactorio por sí mismo; el momento del empujón es tenso (¿llegará hasta el final?), las fichas de detrás del error no se delatan, la ficha dorada es una sorpresa y la «Gran cadena» final cambia el marcador.

**Por qué la mecánica es el saber:** un proceso natural o una época histórica es una cadena de causas y consecuencias, y el dominó **es** eso: una ficha tira la siguiente porque está antes. Cuando el orden falla, la cadena se para en el sitio exacto donde se rompe la causa, y la frase de unión dice por qué una cosa lleva a la otra.

### Cambios respecto a la propuesta

- **Dominó en lugar de río** (el río queda para Saltasílabas) y **reloj de arena en lugar del agua que sube**. El resto de las reglas (estrellas, pista causal, intrusas, ficha dorada, ciclos con la primera fija, procesos de la misma familia para cada equipo) se mantienen.
- **Corregido** el orden de la erupción volcánica (anexo).

### Pantallas propias

Ajustes (`aulapro_domino`): **tema** «Mezcla», «Naturaleza» o «Historia y sociedad»; **cadenas por partida** 3, 4 (de partida) o 6 (la última es siempre la «Gran cadena»); «Mismo proceso para los dos» (apagado de partida).

### La pantalla de juego

- Mitades en horizontal; cara a cara en vertical.
- **Arriba, la pregunta**: «¿Cómo se forma la lluvia?», «¿En qué orden pasó?». En 1.º y 2.º, un icono con el altavoz.
- **En medio, la mesa** con 3 a 7 huecos para fichas en fila (en dos filas en zigzag si la mitad mide menos de 560 px de ancho) y, al final, una campana (Primaria) o una meta (ESO) que suena si la cadena llega.
- **Abajo, la bandeja** con las fichas desordenadas: tantas como huecos, más 1 o 2 intrusas desde 5.º.
- **El reloj de arena**, al lado de la mesa.
- **En los ciclos** (el agua, las estaciones, la Luna, la circulación), la primera ficha ya está puesta y fija («Aquí empieza»): un ciclo tiene así un solo orden correcto.

### Reglas

- **El reloj**: de lleno a vacío en 75 s en 1.º y 2.º y en 3.º y 4.º; 90 s en 5.º y 6.º y en 1.º y 2.º de ESO; 100 s en 3.º y 4.º de ESO. Cada empujón fallido le quita un 8 % de arena. Vacío, la cadena de ese equipo acaba.
- **Colocar**: arrastrar una ficha de la bandeja a un hueco (si está ocupado, se intercambian; arrastrarla fuera la quita) o tocar una ficha y tocar el hueco (para 1.º y 2.º y para quien no arrastra bien). Las fichas fijas no se mueven. «¡Empuja!» se enciende y late cuando todos los huecos libres están llenos.
- **El empujón**: el personaje empuja la primera ficha; cae una cada 450 ms (650 en 1.º y 2.º), cada una con una nota más alta que la anterior, y entre las dos caídas aparece la frase de unión. Las fichas caídas quedan fijas.
  - **Primera ficha mal puesta**: la anterior la golpea, se tambalea y **se queda en pie**; la cadena se para. Las de detrás no se comprueban ni se delatan. El personaje se pone triste 1 s y la ficha mal puesta vuelve a la bandeja.
  - **Intrusa en la mesa**: al golpearla, sale despedida de lado, se tacha y sale de la bandeja con su porqué («La condensación pasa al enfriar, no al calentar»).
  - El siguiente empujón sigue desde la última ficha caída.
- **Estrellas de cada cadena**: completa al primer empujón, 3; al segundo, 2; al tercero o más, 1. Sin completar: 1 si cayó la mitad o más; si no, 0. **«¡Primero!»** +1 al equipo que la completa antes, solo si lo hace en uno o dos empujones (empujar a lo loco no compensa). **Ficha dorada**: una por cadena, escondida en la misma posición para los dos; al caer bien, +1.
- **La Gran cadena** (la última): una ficha más (en 1.º y 2.º, no: allí lleva 4), el reloj un 30 % más rápido y las estrellas dobles.
- **Tiempos muertos**: quien acaba antes ve su cadena caída iluminada con todas las frases (leerlas es repaso); al otro le queda lo que tenga de arena.
- **Repaso de la cadena**, al acabar los dos: las dos cadenas completas, lado a lado, con sus frases, para que el docente las lea. «Seguir» y «Cambia quien toca».
- **Final**: las dos cadenas vuelven a caer a la vez, cada ficha suma su estrella en el marcador con un sonido, así que el resultado se ve llegar; el ganador toca la campana.
- **Desempate**: hasta 2 cadenas, siempre con el mismo proceso para los dos, bandejas barajadas.
- **Duración**: de 5 a 7 minutos con 4 cadenas.

### La respuesta que enseña (sin regalar la solución)

- **Primer fallo en un sitio**: la **pista causal** del paso que falta, escrita a mano en el banco («Después de evaporarse, el vapor sube y se enfría»). Hay que reconocer qué ficha encaja con esa causa.
- **Segundo fallo en el mismo sitio**: la ficha buena se mueve en la bandeja. En Historia, todas las fichas que quedan enseñan su siglo.
- **En 1.º y 2.º**, la pista es visual desde el primer fallo (la ficha buena se mueve) y, con voz, se lee.
- **En Historia**, cada fecha aparece en su ficha al caer: se construye la línea del tiempo.

### Personajes

Espera junto a la primera ficha (`quieto`), la empuja (su saltito de código), corre junto a la cadena mientras cae (`carrera`), `triste` donde se para, `celebra` en la campana.

### Controles

- **Táctil**: fichas de 56 px o más (44 en el móvil).
- **Teclado** (mapa común): rojo, A/D eligen ficha de la bandeja, S coloca en el primer hueco libre, Q quita la última, W empuja; azul, ←/→, ↓, O, ↑.
- El docente: pausa (también para la arena) y terminar cadena.

### Que nadie copie

Cada equipo recibe un proceso distinto de la misma familia, con la misma longitud, las mismas intrusas y la misma dificultad (rojo, la metamorfosis de la rana; azul, la de la mariposa). Con «Mismo proceso para los dos», el mismo con las bandejas barajadas por separado.

### Toda la clase

Una sola mesa grande, el reloj un 50 % más lento; la clase discute el orden y el docente coloca.

### Aspecto

Primaria: el suelo de una sala de juegos con fichas de madera gigantes de colores con el dibujo en la cara, y la campana al final. ESO: una línea del tiempo sobria, fichas como placas grises con texto (7 palabras como mucho), frases de unión en letra clara y fechas en dorado.

### Contenido

**Modelo** (`lib/juegos/bancos/ciencias/cadenas-<tramo>.ts`): `{ id, familia, tema: 'natural' | 'social', dificultad: 1..3, ciclo, pregunta, pasos: [{ texto, imagen?, fecha? }], uniones: string[], pistas: string[], intrusas: [{ texto, porque }] }`, con N − 1 uniones y N − 1 pistas. **Las cadenas tienen que ser lineales**: lo que no lo es se recorta a un tramo lineal y la pregunta lo dice (el ciclo del agua sin la infiltración, la circulación desde el ventrículo izquierdo). **Pruebas**: uniones y pistas N − 1; fechas en orden creciente (antes de Cristo, negativas); cada familia con 2 o más cadenas de la misma longitud, intrusas y dificultad; intrusas que no repiten texto con ningún paso; frases de 15 palabras o menos; desde 5.º, al menos 1 intrusa; en los ciclos, primer paso fijo.

(| = ficha; intrusa entre paréntesis.)

- **1.º y 2.º de Primaria** (3 o 4 fichas, sin intrusas, todo con dibujos): semilla | brote | planta con flor | árbol con fruto (`nat-germinacion`, `nat-flor`, `nat-frutal`); huevo | pollito | gallina (`com-huevo`, `ani-gallina`); huevo | oruga | crisálida | mariposa (`ani-mariposa`); amanecer | mediodía | noche (`tie-amanecer`, `nat-sol`, `tie-noche`); primavera (fija) | verano | otoño | invierno (`est-*`); trigo | harina | pan (`com-pan`); vaca | leche | queso (`ani-vaca`, `com-queso`); bebé | niño | adulto | persona mayor (`per-nino`, `per-abuelo`); pasta en el cepillo | cepillarse | enjuagarse (`cue-dientes`).
- **3.º y 4.º** (4 o 5 fichas, sin intrusas): evaporación (fija) | condensación en nubes | precipitación | el agua vuelve al mar por los ríos; huevos | renacuajo | renacuajo con patas | rana; hierba | conejo | zorro (y de la misma familia: alga | pez pequeño | atún | tiburón); trigo (agricultora, primario) | harina (fábrica, secundario) | pan (obrador) | tienda (terciario); Prehistoria | Edad Antigua | Edad Media | Edad Moderna | Edad Contemporánea (`his-mamut`, `his-romano`, `his-castillo`, `his-carabela`, `his-locomotora`); nacimiento | curso alto | curso medio | curso bajo | desembocadura; semilla | raíz | tallo y hojas | flor | fruto; botella al contenedor amarillo | camión de recogida | planta de reciclaje | plástico nuevo.
- **5.º y 6.º** (5 o 6 fichas, 1 intrusa): boca | esófago | estómago | intestino delgado | intestino grueso (tráquea); nariz | faringe | laringe | tráquea | bronquios | pulmones (esófago); ventrículo izquierdo (fija) | aorta | órganos del cuerpo | venas cavas | aurícula derecha | ventrículo derecho (estómago); luna nueva (fija) | cuarto creciente | luna llena | cuarto menguante, dibujadas por código (eclipse); polinización | fecundación | semilla y fruto | dispersión | germinación (fotosíntesis); captación en el embalse | decantación | filtración | desinfección | distribución al grifo (depuración del agua usada); Hispania romana | reino visigodo | al-Ándalus (711) | Reyes Católicos (1492) | Constitución (1978) (pirámides de Egipto); observación | pregunta | hipótesis | experimento | conclusión (opinión).
- **1.º y 2.º de ESO** (5 a 7 fichas, 1 o 2 intrusas): átomo | molécula | célula | tejido | órgano | aparato | organismo (mineral); meteorización | erosión | transporte | sedimentación | compactación y cementación | roca sedimentaria (fusión del magma); hielo a −10 °C | fusión a 0 °C | agua líquida | ebullición a 100 °C | vapor (condensación); Paleolítico | Neolítico | Edad del Cobre | Edad del Bronce | Edad del Hierro (Imperio romano); fundación de Roma (753 a. C.) | República (509 a. C.) | Imperio (27 a. C.) | caída del Imperio de Occidente (476) (Neolítico); llegada de los musulmanes (711) | califato de Córdoba (929) | Navas de Tolosa (1212) | toma de Granada (1492) (batalla de Trafalgar); individuo | población | comunidad | ecosistema | biosfera (tejido); **el magma se acumula en la cámara magmática | asciende por la chimenea | sale por el cráter | se derrama la lava y caen las cenizas** (placa transformante).
- **3.º y 4.º de ESO** (6 o 7 fichas, 2 intrusas): ADN en el núcleo | transcripción | ARN mensajero al citoplasma | ribosoma | traducción | proteína (replicación, meiosis); profase | metafase | anafase | telofase | citocinesis (sobrecruzamiento, fecundación); receptor | neurona sensitiva | médula espinal | neurona motora | músculo efector (hormona, hipotálamo); combustible que arde | caldera | vapor de agua | turbina | alternador | transformador | red eléctrica (placa solar, batería); Precámbrico | Paleozoico | Mesozoico | Cenozoico (Neolítico, Edad Media); roca desnuda | líquenes | musgos | hierbas | arbustos | bosque (incendio, tala); Guerra de la Independencia (1808) | Constitución de Cádiz (1812) | Primera República (1873) | Segunda República (1931) | Guerra Civil (1936) | Constitución (1978) (Revolución rusa, unificación de Italia); Estados Generales (mayo de 1789) | toma de la Bastilla (julio de 1789) | Declaración de los Derechos del Hombre (agosto de 1789) | República (1792) | el Terror (1793) | golpe de Napoleón (1799) (Congreso de Viena, Restauración).

**Tamaño**: para publicar, 12 cadenas por tramo en 6 parejas de 3 familias o más, mezclando Naturaleza e Historia y sociedad (unas 60 cadenas, 300 fichas y 240 frases de unión y pistas). Objetivo, 30 por tramo. Lógica en `lib/juegos/domino.ts` (con `tick` para la arena).

### Huecos de imagen (`public/juegos/domino/`)

`portada.webp` (1600 x 900); fondos de Primaria (sala de juegos) y de ESO (línea del tiempo), ancho y alto; `ficha.webp` y `ficha-dorada.webp` (de pie, cara al frente, 192 x 320, transparente, el código pone el dibujo o el texto encima); `campana.webp` (256 x 256, transparente). Los pasos que no están en el catálogo van en `public/juegos/ciencias/` (384 x 384, transparente): semilla, brote, pollito, oruga, crisálida, renacuajo, renacuajo con patas, bebé, trigo, harina, leche, nube cargada, curso alto, curso bajo, desembocadura, contenedor amarillo, camión de recogida, roca sedimentaria, cráter, turbina y alternador. Las lunas y los órganos sin dibujo, con código o con `cue-*`.

### Accesibilidad y riesgos

Reducir movimiento: sin caídas; las fichas se iluminan u oscurecen en orden y la arena baja a escalones, con una barra. Las fichas caídas bien llevan además una marca ✓; la que se queda en pie, una onda. La mesa es una lista ordenada («Hueco 3 de 5, vacío»). Riesgos: emparejar por familia no garantiza la misma dificultad (por eso existe «Mismo proceso para los dos»); los libros de texto varían (la Edad de los Metales, las fases del método científico, la potabilización), así que un docente revisa el banco.

---

## 11. Matemáticas: crítica de los dos juegos hechos y mejoras priorizadas

Leídos `docs/PIZARRA.md` («Tirar de la cuerda»), `docs/JUEGOS.md` («La recta numérica»), `lib/juegos/cuerda.ts`, `lib/juegos/recta.ts` y sus pantallas. Los dos están muy bien hechos por dentro (multitoque de verdad, preguntas emparejadas por forma, rangos curriculares cuidados, accesibles). Lo que les falta es lo que pide ahora el dueño: **que sean divertidos de jugar y que el error enseñe**.

### 11.1. «Tirar de la cuerda»: ¿es divertido?

Lo bueno: la cuerda se ve moverse, el ritmo es alto, la música y los robots tienen gracia, y los dos equipos juegan a la vez sin esperar.

Lo que falla:
- **Es una carrera del dedo más rápido.** Un alumno rápido teclea y los demás miran. La partida a 5 puntos de ventaja puede acabar en 40 s, y un equipo flojo no tiene ni un momento de esperanza: no hay remontada.
- **El fallo enseña el resultado, no el cálculo.** «7 + 9 = 16» en rojo dice qué, no cómo. El cálculo mental es estrategias (descomponer, compensar, dobles, tablas vecinas), y el juego no enseña ninguna.
- **No hay decisiones.** Todo es responder; no se elige nada.
- **Al final no queda nada para comentar**: no hay repaso de lo fallado, aunque el reductor ya guarda la pregunta fallada (`ultima.fallada`).

### 11.2. «La recta numérica»: ¿es divertida?

Lo bueno: la revelación simultánea con la estrella que cae y la regla que mide es un gran momento; esconder el marcador al fijarlo es justo; el personaje que corre al marcador da vida.

Lo que falla:
- **En 1.º y 2.º no se estima: se busca la etiqueta.** Con la recta del 0 al 10 o del 0 al 20, todas las marcas llevan su número (`conNumero` las numera todas si hay 21 o menos) y el imán lleva al entero: encontrar el 7 es leer el 7. El saber (estimar, situar entre referencias) no está en la mecánica.
- **La ronda es todo o nada.** Quedar a 0,1 del rival vale lo mismo que quedar a 9: un punto para el más cercano. No premia la precisión propia, y con un rival muy bueno un equipo puede no puntuar nunca.
- **La revelación no explica.** Se ve la distancia, pero no cómo se podía haber estimado («730 está pasada la mitad, más cerca de 750»).
- **En horizontal se ve el arrastre del otro** (lo admite el propio documento): con el mismo número para los dos, se puede copiar mientras el otro arrastra.
- **Sin remontada** y sin repaso al final.

### 11.3. Mejoras que valen la pena, por orden

Las marcadas con ★ son baratas (horas, no días) y se pueden hacer en la tanda 0, junto a las piezas comunes.

| # | Juego | Mejora | Por qué | Coste |
|---|---|---|---|---|
| 1 ★ | Recta | **En 1.º y 2.º, numerar solo las referencias** (0, 5, 10, 15, 20) y dejar las demás marcas sin número; el imán se mantiene. Opción «Todas las marcas con número» en los ajustes, apagada. | Sin esto el juego no trabaja la estimación en el tramo donde más falta hace. | Muy bajo |
| 2 ★ | Las dos | **«Repaso» al final** (la pieza común): en la cuerda, las 5 preguntas falladas de cada equipo con su resultado; en la recta, las 3 rondas en que cada equipo quedó más lejos, con la referencia que ayudaba. | El momento de comentar con la clase lo que costó. La cuerda ya guarda la fallada. | Bajo |
| 3 | Cuerda | **Tras un fallo, la estrategia, no solo el resultado**: el código la deriva de la pregunta y la enseña los mismos 1,2 s (que pasan a 2 s). Suma: «7 + 9 = 7 + 10 − 1 = 16» (compensar), «8 + 7 = 8 + 2 + 5» (completar la decena), «6 + 7 = 6 + 6 + 1» (dobles). Resta: «23 − 8 = 23 − 10 + 2». Tablas: «7 × 8 = 7 × 7 + 7». División: «42 : 6 → 6 × ? = 42». ESO: «−5 + 3 · (−2): primero el producto», «25 % = la cuarta parte», «(−2)⁴ = 16 y −2⁴ = −16». Unas 15 plantillas probadas. | Es la diferencia entre un juego de velocidad y uno de cálculo mental. | Medio |
| 4 | Recta | **Puntos por precisión, además del punto de la ronda**: cada equipo suma por lo cerca que queda en proporción a la recta (Diana, ≤ 1 %: 3; ≤ 5 %: 2; ≤ 10 %: 1) y el más cercano, +1. | Los dos pueden puntuar, la precisión propia importa («¡a un 4 %!») y nadie se queda a cero toda la partida. Cambia las reglas: decisión del dueño. | Bajo |
| 5 | Recta | **Al revelar, la referencia que ayudaba**: la regla dibuja en fantasma la mitad (y los cuartos en las rectas largas) y una frase del código: «La mitad de 0 a 1000 es 500: 730 está pasada la mitad, cerca de 750». | Enseña la estrategia de estimar con referencias, que es el saber. | Medio |
| 6 | Cuerda | **Relevos dentro del equipo**: ajuste «Jugadores por equipo» (1, 2, 3 o 4). Un chip de color sobre el teclado dice a quién le toca («Jugador 2») y cambia con cada respuesta. | Participa toda la fila, no el más rápido. Es lo que más cambia el clima de clase. | Bajo |
| 7 | Cuerda | **«Último tirón»**: la partida puede ser por tiempo (2 o 3 min, además de 3, 5 o 7 puntos) y, en los últimos 20 s, cada acierto tira doble, con cartel y música más rápida. | Hoy no hay remontada posible; así la hay, y las partidas duran lo que una clase necesita. | Medio |
| 8 | Recta | **Números distintos del mismo molde en horizontal** (como la cuerda): en la vista de dos mitades, cada equipo su número; cara a cara, el mismo. | Quita la copia mientras se arrastra. La cercanía ya se mide en proporción, así que sigue siendo justo. | Medio |
| 9 | Recta | **Ronda al revés** cada tres: el código clava una aguja y cada equipo escribe el número con el teclado de la cuerda; gana quien más se acerca. | Leer la recta es la otra mitad del saber y rompe la monotonía. Reutiliza el teclado. | Medio |
| 10 | Las dos | **Ronda dorada**: la última ronda de la recta y el último punto de la cuerda valen doble. | Remontada sencilla, igual que en los demás juegos. | Bajo |
| 11 | Cuerda | **Racha**: 3 aciertos seguidos dan un «¡Tirón!» que mueve la cuerda dos pasos y el robot hace un tirón fuerte. | Más emoción. Va detrás del 7 porque, sin él, la racha ayuda al que ya va ganando. | Bajo |

Lo que **no** conviene tocar: el emparejamiento de preguntas por forma (está muy bien resuelto y es el modelo de los demás), los rangos que fijó el dueño y fijar con «¡Aquí!» en vez de al soltar.

---

## 12. Orden de construcción y piezas comunes que hay que sacar antes

### 12.1. Tanda 0: piezas comunes (antes de ningún juego nuevo)

**Hecha el 30-11-2026**, con las mejoras 1 y 2 de matemáticas: qué hay y cómo se usa, en `docs/JUEGOS.md`, «Piezas comunes de todos los juegos».

Hoy la cuerda y la recta resuelven cada una a su manera las mitades, el final y los ajustes. Con ocho juegos más, eso se multiplicaría por ocho. Hay que sacar primero:

| Pieza | Qué hace | La usan |
|---|---|---|
| `components/juegos/DosEquipos.tsx` | Las dos mitades o las tres columnas, el giro del azul cara a cara, la región `aria-live` de cada equipo, el botón de vista (con `vistaPara` y `vistasPosibles`, que pasan de `cuerda.ts` a `lib/juegos/vista.ts`) y el centro para los controles del docente | Los diez |
| `components/juegos/FinDePartida.tsx` y `Repaso.tsx` | Trofeo, personajes, confeti, resultado, «Repaso» y los tres botones con `ESPERA_FIN` | Los diez |
| `components/juegos/AjustesJuego.tsx` y `lib/juegos/ajustes.ts` | El esqueleto de los ajustes (tramo, foco, duración, opciones propias, dislexia y voz), guardar y leer `aulapro_<id>` y volver a «Mezcla» lo que ya no existe | Los diez (la cuerda y la recta, cuando se toquen) |
| `components/juegos/CuentaAtras.tsx` | 3, 2, 1, ¡ya! | Los diez |
| `lib/juegos/bancos.ts` | El motor de bancos: elegir por tramo y foco, emparejar por `firma` para los dos equipos (generaliza `moldes` y `textos` de la cuerda), no repetir las últimas N, los vistos en el dispositivo y «Revancha con las difíciles» | Los ocho nuevos |
| `lib/juegos/dibujos.ts` | El diccionario de dibujos trilingüe sobre el catálogo: por id, castellano (con sílabas), valenciano AVL (género, inicio, formas aceptadas) e inglés (con marca de ambiguo). Prueba: cada id existe en `public/ilustraciones/` | Saltasílabas, tren, Caça, Encaixa, Monstruos, Avión, Cajón |
| `lib/juegos/voz.ts` | Lectura en voz alta opcional por idioma, con la detección de la voz | Los ocho nuevos |
| `hooks/useBucle.ts` | Un solo `requestAnimationFrame` que manda `{ tipo: 'tick', ahora }` al reductor, se para con la pausa y con la pestaña oculta | Saltasílabas, Encaixa, Monstruos, Avión, Cajón, Dominó |
| `hooks/useArrastre.ts` | Arrastrar con `setPointerCapture` por elemento, limitado a la mitad de su equipo (o a toda la pantalla en una zona compartida), con un movimiento por fotograma (lo de la recta) | Tren, Encaixa, Cajón, Dominó, Avión |
| `efectos.ts`, ampliado | acierto, fallo, tambor, salpicadura, ñam, escupir, pop, campana, silbato, cartel de turbo | Los ocho nuevos |
| `estilos/juegos.css`, ampliado | Colores y formas de equipo, tema ESO sobrio, tamaños mínimos, `reducir movimiento` | Los diez |

En la misma tanda, las mejoras ★ de matemáticas (numerar solo las referencias en la recta de 1.º y 2.º y el «Repaso» de los dos juegos): sirven para probar `Repaso.tsx` y `FinDePartida.tsx` con juegos que ya existen.

### 12.2. Tandas de juegos

Criterio: primero lo que más va a gustar en Primaria y lo que menos contenido escrito a mano necesita (el contenido revisado es el cuello de botella); después lo que pide bancos grandes.

**Tanda 1: tres juegos muy visuales, casi sin texto en 1.º y 2.º**
1. **Monstruos glotones** (inglés). El de más gancho para 6 a 9 años; 1.º y 2.º sale del diccionario de dibujos y 3.º y 4.º son cuatro menús. Estrena `dibujos.ts` (inglés) y `useBucle`.
2. **¡Al cajón!** (ciencias). Mismo público, contenido por rasgos (pocas frases por muchos ejemplares). Estrena `useArrastre`. **Hecho el 30-11-2026**, con los cinco tramos: `docs/JUEGOS.md`, «¡Al cajón!».
3. **Saltasílabas** (castellano), de 1.º a 6.º de Primaria. El código calcula casi todo (`silabas.ts`); el banco son listas de palabras. Las frases de ESO, en la tanda 3. **Hecho el 30-11-2026**, con 1.º a 6.º de Primaria: `docs/JUEGOS.md`, «Saltasílabas».

**Tanda 2: tres juegos de construir o de competir**
4. **Efecto dominó** (ciencias). Reutiliza `useArrastre` y los ejemplares de la tanda 1; el banco de cadenas es pequeño (12 por tramo para publicar). **Hecho el 1-12-2026**, con los cinco tramos, en castellano y en valenciano (83 cadenas tras la revisión del mismo día): `docs/JUEGOS.md`, «Efecto dominó».
5. **Encaixa!** (valenciano), de 1.º a 4.º de Primaria (artículos, contracciones y dígrafs, generados por reglas desde `dibujos.ts` y `noms.ts`). Los pronombres, en la tanda 3 (**hechos el 2-12-2026**, abajo, punto 9). Es el más delicado de multitoque: conviene probarlo en una pantalla digital real antes de seguir. **Hecho el 1-12-2026**, con 1.º a 4.º de Primaria: `docs/JUEGOS.md`, «Encaixa!».
6. **El avión de las frases** (inglés), de 1.º a 6.º de Primaria (1.º y 2.º por plantillas). **Hecho el 1-12-2026**, con 1.º a 6.º de Primaria (416 frases: 215 por plantillas y 201 escritas a mano): `docs/JUEGOS.md`, «El avión de las frases».

**Tanda 3: los dos juegos de bancos grandes y el ESO que falta**
7. **El tren de las frases** (castellano), Primaria primero y ESO después (lo más caro de revisar). **Hecho el 2-12-2026**, con los cinco tramos (en Primaria, frases por reglas desde un banco de palabras con sus rasgos; en ESO, 72 oraciones simples y 78 pares de proposiciones escritos a mano; la compuesta, con 3 piezas en vez de 5): `docs/JUEGOS.md`, «El tren de las frases».
8. **Caça l'error** (valenciano): 640 lotes escritos a mano que tiene que revisar un docente de valenciano antes de publicarse. **Hecho el 1-12-2026**, con los cinco tramos (753 lotes: 249 de 1.º y 2.º sobre el diccionario de dibujos y 504 frases escritas a mano). Cambio tras la revisión del 3-12-2026: el reparto ya no es de 4 lotes con error y 4 sin, sino a cara o cruz lote a lote y por separado para cada equipo, con dos de cada clase como mínimo (con la mitad exacta, el último lote se sabía y se apostaba 3 sin leer): `docs/JUEGOS.md`, «Caça l'error».
9. El ESO de la tanda 1 y 2: frases de Saltasílabas, pronombres de Encaixa, frases de ESO del avión. **Frases de ESO del avión, hechas el 2-12-2026**: 1.º y 2.º de ESO (95 frases en seis focos) y 3.º y 4.º (111 en siete focos), con todas sus ordenaciones, las trampas con su regla en los tres idiomas y el cielo de noche sobrio: `docs/JUEGOS.md`, «El avión de las frases». Cambios: la app pone las comas de la oración con if, when o while delante solo si se va por ese orden; en el estilo indirecto, el billete enseña lo que se dijo; cuatro iconos de tiempo nuevos («Hasta ahora», «Antes sí, ahora no», «Puede pasar», «Imagina»); los focos de 1.º y 2.º añaden must y have to a should, y a few y a little a much y many, y los de 3.º y 4.º separan used to y be used to de los phrasal verbs. **Pronombres de «Encaixa!», hechos el 2-12-2026**: 5.º y 6.º («Mescla», «Contraccions» y «Pronoms», 126 encargos), 1.º y 2.º de ESO («Mescla», «Pronoms» y «En, hi, ho», 141) y 3.º y 4.º de ESO («Mescla», «Combinacions» y «Datiu i atribut», 122; desde el 3-12-2026, «Li, ho, en, hi»), desde 101 plantillas escritas a mano y con la forma, el sitio, las trampas y el porqué calculados por reglas de la GNV con una prueba por regla: `docs/JUEGOS.md`, «Encaixa!». Cambios: ESO tiene dos focos y «Mescla» en vez de uno solo (con uno, «Mescla» no mezclaba nada); en una perífrasis, los dos huecos valen a la vez y la pieza dice el suyo por su forma; la vuelta es de 11 y 10 s y el porqué se ve 2,8 s (dos frases que leer); corregidos «Envia'ns-la», «els he vistos» y «Quants n'hi ha?» (apartado 14) y fuera «Saps la resposta?». **Frases de Saltasílabas, hechas el 2-12-2026**: 1.º y 2.º de ESO (152 frases) y 3.º y 4.º (144 frases, y 54 compuestas y 67 adverbios en -mente sueltos para la «Mezcla»), con «Mezcla», «Palabras» y «Frases» como pide el apartado 3: `docs/JUEGOS.md`, «Saltasílabas». Cambios: la carrera de una frase sigue hasta el final aunque haya un error (se ve qué pasa en cada palabra) y la explicación dura 3,5 s (hay una frase entera que leer); «mas» (pero) no sale; en un -mente, las piedras son las sílabas del adjetivo.

Mientras tanto, las demás mejoras de matemáticas (3 a 11) se pueden ir intercalando: son independientes.

### 12.3. Qué se publica de cada juego

Un juego se publica con los tramos cuyo banco ya está revisado; los demás salen en sus ajustes y en la galería como «Próximamente en este tramo», sin poderse elegir (decisión del dueño, apartado 13). Así la tanda 1 llega a Primaria sin esperar a ESO.

### 12.4. Juegos pedidos por el dueño fuera de las tandas

- **Puzlabras** (castellano y valenciano, apartado 15), pedido el 1-12-2026: «Crea uno que sea tipo un puzzle. Que tengan que unir fichas para crear palabras (tipo sílabas)». Se construye aparte de las tandas, en su propia rama. **Hecho el 1-12-2026**: `docs/JUEGOS.md`, «Puzlabras». Primera versión: Primaria entera en las dos lenguas (en valenciano, 5.º y 6.º solo con sílabas); ESO, «Próximamente en este tramo». Necesita antes el cambio del catálogo para que un juego salga en dos áreas (15.11). Reutiliza `useArrastre`, `dibujos.ts` y `silabas.ts`, y estrena `silabesVa.ts`, que podrá usar después «Encaixa!».
- **El ahorcado** (castellano, valenciano e inglés, apartado 16), pedido el 3-12-2026: «Incluye un juego más que sea el juego del ahorcado para lengua castellana, valenciana e inglés». Primera versión (3-12-2026) sin horca, con dos equipos y el personaje colgado de globos; **rehecho el 4-12-2026** a petición del dueño: un solo jugador (toda la clase), fondo blanco, la horca de líneas, dos modos (escribir la palabra o adivinarla por la definición) y un botón «Pista» (ver la nota del principio del apartado 16). Un solo juego en tres áreas (`otrasAreas`, `tramosEn`), con los cinco tramos en las tres lenguas a medida que cada banco llegue al mínimo. Reutiliza `dibujos.ts`, `silabas.ts`, `silabesVa.ts` y el cambio del catálogo de «Puzlabras».

---

## 13. Lo que tiene que decidir el dueño

Seis cosas, por orden de urgencia (las tres primeras hacen falta antes de la tanda 1):

1. **¿Se publica un juego por tramos?** Propuesta: sí, cada juego sale con los tramos que tengan el banco revisado y los demás como «Próximamente en este tramo». Si no, la tanda 1 tarda lo que tarde el ESO.
2. **¿Quién revisa los bancos?** Hace falta, antes de publicar cada uno: un maestro o una maestra de Lengua (Saltasílabas y tren), un docente de valenciano contra el DNV y la GNV de la AVL (Caça l'error y Encaixa), un docente de inglés (Monstruos y Avión) y uno de Ciencias (Cajón y Dominó). Lo que el código puede comprobar lo comprueban las pruebas; lo normativo, solo una persona.
3. **Inglés británico** (on holiday, at the weekend, apologise, jumper, lorry). Propuesta: sí, es el que siguen la mayoría de libros de texto en España.
4. **Lengua del contenido de Ciencias.** Propuesta: castellano al principio, con el campo `va` preparado para una segunda redacción en valenciano (que es el doble de trabajo y de revisión). **Decidido por el dueño el 1-12-2026: Ciencias va en castellano y en valenciano** («Ciencias que se pueda poner en valencià también»): «¡Al cajón!» tiene el ajuste «Lengua de las tarjetas» (de partida, valenciano con la app en catalán) y su banco entero en valenciano de la AVL, y «Efecto dominó» se hará en las dos lenguas desde el principio, con la misma pieza (`lib/juegos/lenguaContenido.ts`). Tras la revisión del mismo día (norma de la AVL, terminología de los libros y código), de la cuenta atrás al final la pantalla entera va en la lengua de las tarjetas, y no queda ninguna palabra dudosa en el banco. Detalle en `docs/JUEGOS.md`, «¡Al cajón!».
5. **Los riesgos de las apuestas.** Propuesta, de partida: en Saltasílabas, el Turbo fallado resta una orilla solo en ESO; en Caça l'error, sin apuesta en 1.º y 2.º; en «¡Al cajón!», el Desafío encendido desde 3.º y apagable. Las tres se pueden cambiar en los ajustes.
6. **Las dos mejoras de matemáticas que cambian reglas**: puntos por precisión en la recta (mejora 4) y «Último tirón» con partida por tiempo en la cuerda (mejora 7). Las demás no cambian las reglas y se pueden hacer sin preguntar.

Lo que tiene que decidir sobre Puzlabras está en su apartado (15.16).

Y una confirmación: **los menús de pronunciación de -ed en inglés solo salen si el navegador tiene voz inglesa** (sin voz, sería aprender una regla escrita sobre sonidos, que no es lo que se busca).

---

## 14. Anexo: errores de contenido corregidos en las propuestas

| Juego | Lo que decía | Lo corregido |
|---|---|---|
| Saltasílabas | «dímelo», sobresdrújula | Es esdrújula (dí-me-lo). Sobresdrújulas: «cómetelo», «dígaselo». |
| Saltasílabas | «Aun así, aún no ha llegado» sin la tilde de «así» | «así» es aguda acabada en vocal: lleva tilde. |
| Tren | «Hoy los delfines saltan en el río» | «en el mar», para que el dibujo y lo que se sabe a los 8 años coincidan. |
| Caça l'error | «La senyal» → «El senyal» como error seguro | Sale del banco hasta revisarlo con el DNV; en su lugar, «el suor» → «la suor» y «la costum» → «el costum». |
| Caça l'error | «despedir-me» → «acomiadar-me» | Sale (el DNV recoge «despedir»); en su lugar, «adiós» → «adeu». |
| Caça l'error | «en casa» → «a casa» y «les postres» como correcta | Salen hasta revisarlos; en su lugar, «Demà eixirem d'excursió a la muntanya» (correcta). |
| Caça l'error | Distractor «CA·GOS» | «ca» es correcta en el DNV y la notación confundía: distractores «GÒS», «GOSS». |
| Encaixa! | «vos hi» como distractor de «us hi» | La AVL acepta «vos» como pronombre débil en valenciano: valen los dos. |
| Encaixa! | «ho és?» como distractor | Se cambia por «l'». |
| Encaixa! | Modo «Síl·labes» en 1.º y 2.º | Repetía Saltasílabas: pasa a «Dígrafs» (ll, ny, ix, tx). |
| Encaixa! | «Envia'ns la carta → Envia-___ → nos-la» [-ns-la, -la'ns] | La taula 22.11 de la GNV da **'ns-la** detrás de vocal (Envia'ns-la) y -nos-la detrás de consonante (Compreu-nos-la). (2-12-2026) Detrás de vocal la AVL acepta también la forma plena: valen 'ns-la y -nos-la, y -nos-la no es trampa. (3-12-2026) |
| Encaixa! | «Saps la resposta? No, no ___ sé → la [ho, en]» | Sale: con «la resposta», «No ho sé» es lo que dice mucha gente y valdrían dos. Tampoco «Saps fer…?» ni «dir» con un nombre. (2-12-2026) |
| Encaixa! | «Hem vist els gats → ___ hem vist» | Con el participio concordado, como pide la GNV (23.2.2.1): «els he vistos». (2-12-2026) |
| Encaixa! | «Quants n'hi ha? ___ ha cinc» | La pregunta daba la respuesta: «Quants alumnes hi ha a la classe? ___ ha vint.» (2-12-2026) |
| Cruza el río (ahora Dominó) | Erupción: «el magma asciende \| cámara magmática \| chimenea…» | El magma se acumula en la cámara magmática antes de ascender por la chimenea: cámara \| chimenea \| cráter \| lava y cenizas. |

---

## 15. Lengua castellana y Valenciano: «Puzlabras» (pedido por el dueño el 1-12-2026)

**Hecho el 1-12-2026**, con Primaria en castellano y en valenciano (ESO y «Prefixos i sufixos», próximamente): lo construido está en `docs/JUEGOS.md`, «Puzlabras». Lo que cambió de este diseño al construirlo y en la revisión del mismo día (cuatro revisores y 40 partidas simuladas por tramo y lengua, en las que un equipo que adivinaba ganaba siempre a uno que leía): «Bordes que ayudan» va apagado de partida en todos los tramos y, encendido, solo endereza el borde izquierdo de la primera pieza (con los dos bordes, en las palabras de dos y tres piezas el orden salía de la forma); la espera tras un fallo se dobla en el segundo; en el segundo fallo salen las ranuras y la forma buena de esa pieza, sin brillo y nunca la palabra entera; la primera pieza solo brilla tras el modelado, y lo montado tras él no llena hueco con dos equipos (con «Toda la clase», sí, sin ★); «¡Ya está!» pide al menos dos piezas; algunas gemelas salen de las mismas letras sin existir en otra palabra (la trabada y la mixta desordenadas, la sílaba sin su consonante final) y ninguna mesa deja formar una palabra malsonante; en valenciano las piezas se separan con guion, porque el punt volat es de la ela geminada; y «Saltar palabra» va junto a la barra de cada equipo, en la franja del centro. Lo que sigue es el diseño de partida.

Petición del dueño, literal: «Crea uno que sea tipo un puzzle. Que tengan que unir fichas para crear palabras (tipo sílabas)». No estaba en las tandas del apartado 12: es un juego pedido fuera de ellas (12.4). Tres diseñadores lo propusieron desde tres ángulos (aprendizaje, diversión e identidad propia); este apartado toma la tercera como base e injerta lo mejor de las otras dos (15.1).

**Nombre:** Puzlabras (es) · Trencaparaules (ca) · Word Jigsaw (en). Id `puzle`, ajustes en `aulapro_puzle`, récord en `aulapro_puzle_record`, prefijo de clases `pzl-` (`pz-` ya es de la pizarra, `--pz-rgb`). «Trencaparaules» se forma como «trencaclosques» (DNV): lo da por bueno el dueño o, si no, «El trencaclosques de les paraules» (apartado 15.14).

**Áreas:** Lengua castellana (principal) y Valenciano, un solo juego y un solo componente. La lengua de las palabras es el ajuste común «Lengua de las tarjetas» (`lenguaContenido.ts`) y, de la cuenta atrás al final, la pantalla entera va en esa lengua (`idiomaDeLaPartida`, `useI18nDePartida`), como «¡Al cajón!».

**Mecánica central:** componer. Con piezas de puzle sueltas sobre su mesa, cada equipo monta la palabra del dibujo (o de la definición) encajándolas una con otra, eligiendo entre las piezas buenas y unas **gemelas** casi iguales que engañan (PLA y PAL, QUE y CE, CAM y CAN, PE·RRO y PER·RO, COT·XE y CO·TXE, IM y IN, -ERO y -ERÍA).

**Gancho:** las piezas hacen clic al juntarse, cada una con una nota; al acertar, las costuras se borran, la palabra suena entera como un arpegio, el dibujo pasa de gris a color y el personaje lleva la pieza grande corriendo al marco del equipo, que se va llenando hasta completar el puzle grande.

**Por qué es divertido:** el tacto de encajar (clic, nota, chispas), la imagen que se revela, el combo de palabras perfectas, la pieza maestra del centro del marco, la carrera de marcos a la vista y que nadie espera a nadie.

**Por qué la mecánica es el saber:** juntar sílabas para formar la palabra del dibujo **es** la síntesis silábica, que es escribir; el orden de las piezas **es** el orden de los sonidos. Elegir QUE o CE, GUI o GI, CAM o CAN **es** aplicar la regla de ortografía de la sílaba en el momento de decidir. Elegir entre PE·RRO y PER·RO (castellano) o entre TER·RA y TE·RRA (valenciano) **es** saber dónde se corta una palabra al escribir, sin que nadie lo pregunte. En 5.º y 6.º, elegir entre -ERO y -ERÍA por lo que dice la definición **es** entender que las palabras se construyen con piezas que significan. Lo que se aprende de Saltasílabas es lo contrario: allí se parte la palabra (análisis); aquí se construye (síntesis).

### 15.1. Puntuación de las tres propuestas

De 1 a 10 (en coste, más alto es más barato de escribir y revisar).

| Propuesta | Aprendizaje | Diversión | Identidad | Viabilidad | Coste del contenido | Total |
|---|---|---|---|---|---|---|
| «Pieza a pieza» (aprendizaje) | 9 | 6 | 6 | 6 | 4 | 31 |
| «Montapalabras» (diversión) | 7 | 9 | 7 | 6 | 6 | 35 |
| «Puzlabras» (identidad) | 8 | 7 | 9 | 8 | 7 | **39** |

- **«Pieza a pieza»** es la mejor en lo pedagógico: piezas idénticas para que la forma no delate, comprobación solo al pulsar, «Así pone» debajo del molde, trampas de anagrama (LOBO y BOLO), la regla elegida por la etiqueta de la pieza de sobra, las glosas de cada morfema escritas una vez y el cambio compatible de la galería. Pierde por coste (unas 500 definiciones por lengua y morfología en todos los tramos altos), por un nombre poco propio y porque su remontada y su cruce final añaden reglas sin añadir mucha diversión.
- **«Montapalabras»** es la más divertida (arpegio, combo de palabras perfectas, pieza dorada compartida, el mural que se junta al final) y trae dos ideas de contenido excelentes: las **gemelas de corte** (las mismas letras, otro corte: PE·RRO frente a PER·RO) con el contraste castellano y valenciano, y el principio de que una gemela es siempre una sílaba que existe, nunca una falta inventada ni una diferencia solo de tilde. Pierde porque **comprueba cada pieza al soltarla**: así se puede probar hueco por hueco sin leer, y la dorada compartida repite la carrera de dedos de «Encaixa!».
- **«Puzlabras»** tiene la identidad más clara (piezas que encajan entre ellas, imagen que se revela, pieza maestra), la ayuda progresiva mejor pensada (lo bueno se queda, ranuras, modelado y práctica guiada), el alcance de publicación más sensato y el valenciano más prudente (fuera de 1.º y 2.º lo que se dice y se escribe distinto). Se corrige que dejara fijo todo lo bien colocado tras un fallo (delataba posiciones) y que en 1.º no hubiera ranuras.

**Injertos.** De «Pieza a pieza»: piezas del mismo ancho y sin color por tipo hasta acertar, comprobación solo con el botón, «Así pone» con las piezas separadas, anagramas con la pista como juez, regla por la etiqueta de la gemela, glosas, la prueba de combinaciones contra un léxico y el cambio del catálogo. De «Montapalabras»: las gemelas de corte y el contraste entre lenguas, el principio de las gemelas reales, el arpegio y el combo, y el 5.º y 6.º de valenciano con diptongos, hiatos y dièresi, que es «tipo sílabas» y lo puede comprobar el código. **Descartado:** la pieza dorada compartida (esa carrera es de «Encaixa!»), la palabra secreta, el cruce final, la pieza doble para el que va detrás, gemelas que no existen (ÑA en valenciano, KE en castellano) y que una palabra real que no es la de la pista no cuente como fallo (premiaría probar).

### 15.2. Pantallas propias

Ajustes (`aulapro_puzle`), en el orden común:

1. **Tramo**, de la clase activa (`tramoDeClase`).
2. **Lengua de las palabras**: castellano o valenciano (`opcionLengua`). Si se abre desde el filtro «Lengua castellana» de la galería, de partida castellano; desde «Valenciano», valenciano; con «Todas» o desde la pizarra, lo recordado o `lenguaDePartida` (valenciano con la app en catalán). **Un tramo sin banco en esa lengua sale como «Próximamente en este tramo» y no se puede elegir**: no se juega en la otra lengua con un aviso, como en «¡Al cajón!», porque en un juego de lengua eso cambiaría la materia.
3. **Qué se trabaja**: los focos de ese tramo y esa lengua (15.6), cada uno con su ejemplo, y «Mezcla».
4. **Tamaño del marco**: 6, 8 o 10 piezas (6 de partida en 1.º y 2.º; 8 en el resto).
5. **Tiempo**: sin límite (de partida en Primaria), 4, 6 u 8 min.
6. **Quién juega**: dos equipos o «Toda la clase».

Propios:

- **Piezas que engañan**: pocas, normales (de partida) o muchas (15.6 dice cuántas en cada tramo).
- **Pista** (1.º a 4.º): «Dibujo» (de partida), «Dibujo y voz» o «Solo voz» (estas dos, solo con voz del idioma de las palabras). Con «Solo voz» no salen gemelas de ortografía sin regla (b y v, ll e y, s, z y c), por el seseo y el yeísmo.
- **Bordes que ayudan** (encendido de partida en 1.º y 2.º, apagado desde 3.º): ver 15.3.
- **MAYÚSCULAS / minúsculas** (solo 1.º y 2.º; mayúsculas de partida).
- Las casillas comunes: «Letra para dislexia» y «Leer en voz alta».

### 15.3. Las piezas

Las piezas son lo que hace que el juego se juegue leyendo y no mirando formas. Reglas, con su prueba:

1. **Todas iguales.** Las dibuja el código (`PiezaPuzle.tsx`, un solo trazado SVG): muesca a la izquierda, lengüeta a la derecha, el mismo ancho para todas las piezas de una palabra (el texto se ajusta dentro; el ancho de la palabra entera no delata cuántas letras lleva cada pieza). Las gemelas, iguales. Nunca son imágenes.
2. **Sin color por tipo hasta acertar.** Cartón claro con texto oscuro (7:1 o más) en Primaria; teselas planas en ESO. El prefijo no va de otro color. Al acertar, en las palabras de morfemas, cada pieza toma el color de su tipo (prefijo, raíz, sufijo) con su glosa debajo, y eso sí enseña.
3. **Bordes que ayudan** (ajuste): la primera pieza tiene el borde izquierdo recto y la última, el derecho, como en un puzle de verdad; **cada gemela copia el borde de la pieza a la que imita** (PAL, que imita a PLA, también lleva el borde recto). Deja dos candidatas, nunca la respuesta.
4. **Una gemela es siempre algo que existe**: una sílaba o un morfema bien escrito en otra palabra de la misma lengua, o el corte equivocado de las mismas letras (PER·RO, CO·TXE). Nunca una falta inventada (ÑA en valenciano, KE en castellano), **nunca una diferencia solo de tilde** (la tilde es de Saltasílabas) y nunca igual a una pieza buena.
5. **Anagramas**: a veces las piezas buenas forman otra palabra real en otro orden (LO·BO y BO·LO, GA·TO y TO·GA, CA·SA y SA·CA, VA·CA y CA·VA). Solo la pista decide. Esas palabras no llevan gemelas: la trampa es el orden.

### 15.4. La pantalla de juego

Cada equipo, su mitad (`DosEquipos`; en horizontal, dos mitades; en vertical, cara a cara con el azul arriba y girado):

- **El marco** con los huecos de la partida (6, 8 o 10) y la pieza maestra en el centro, con borde dorado. En Primaria es un álbum: cada hueco se llena con el dibujo, ya en color, de la palabra montada (o, sin dibujo, con la palabra escrita en una tesela). En ESO, una rejilla con las palabras y, al acabar, líneas doradas a la pieza maestra. Con los huecos de imagen del dueño, una escena de fondo que se descubre (15.14).
- **La pista**: el dibujo en gris (catálogo de `public/ilustraciones/`, con `dibujosPara(lengua, { soloDibujo: true })`, sin palabras `ambigua` ni las valencianas `dubtosa`) o una definición corta escrita a mano. El altavoz la repite si hay voz.
- **La tira de montaje**: donde se juntan las piezas. En 1.º y 2.º, con ranuras contadas (una por sílaba: contar es lo de Saltasílabas; aquí lo difícil es elegir). Desde 3.º, abierta: puede sobrar o faltar una pieza, y las ranuras salen tras el segundo fallo. Debajo, **«Así pone:»** con lo que hay en la tira tal cual, separado por puntos medios (PAL·TA·NO): el equipo se corrige leyendo antes de pulsar.
- **La mesa**: las piezas buenas y las gemelas sueltas, un poco giradas, en posiciones al azar con semilla. Como mucho 8 (dos filas de 4 en el móvil).
- **«¡Ya está!»**, el botón de comprobar (no se llama «¡Encaja!», para no confundirlo con «Encaixa!»). Se activa con alguna pieza en la tira (en 1.º y 2.º, con las ranuras llenas).
- **El personaje** del equipo, grande junto a la mesa en Primaria; pequeño y con halo en ESO.
- **La carrera**: en la franja central, los dos marcos en miniatura; se ve quién va delante.
- **Controles del docente**, en el centro: pausa, «Saltar palabra» (sin pieza para ese equipo), sonido, vista y salir.

### 15.5. Cómo se juega cada palabra

1. **Sale la palabra**: la pista y la mesa. Con «Dibujo y voz», la palabra se dice una vez. **Las piezas nunca se leen en voz alta antes de acertar**: se emparejaría por sonido sin leer.
2. **Montar**: tocar una pieza de la mesa la engancha al final de la tira; tocar una de la tira la devuelve a la mesa; arrastrar mete una pieza entre otras o cambia el orden. Al juntarse, clic y una nota que sube (el imán de la lengüeta es mecánico: no dice si está bien). Cualquier pieza encaja con cualquier otra: **no hay comprobación pieza a pieza**.
3. **«¡Ya está!»**. Se comprueba **la secuencia de piezas, no la palabra unida**: GUI·TA·RRA y GUI·TAR·RA dan las mismas letras, y solo una es el corte de su lengua.
4. **Acierto**: las costuras se borran, la palabra se lee pieza a pieza (cada una se enciende con su nota y la voz la dice si está activa) y después entera, el dibujo pasa de gris a color, el personaje la lleva al marco y encaja con un clic y chispas. Si salió sin ningún fallo, la pieza lleva una ★. Si la palabra tenía una gemela de las que suelen fallarse, sale la tarjeta pequeña («¡Bien! CAM·PA·NA: delante de p, m.»).
5. **Fallo**: el personaje «lee» la tira de izquierda a derecha y se para en la **primera pieza que no va**, que tiembla. Lo de delante se queda fijo, con la costura verde y un ✓; esa pieza y todo lo de detrás vuelve a la mesa, sin delatar qué más estaba bien. Debajo, «Así pone: PAL·TA·NO» y la regla (15.7), **sin la solución**: la segunda vez la aplica el equipo. La mesa de ese equipo se bloquea 2,5 s en 1.º y 2.º, 2 s de 3.º a 6.º y 1,5 s en ESO.
6. **Ayuda progresiva** (nadie se atasca más de unos segundos):

   | Fallos en la misma palabra | Qué pasa |
   |---|---|
   | 1.º | Lo de delante se queda fijo; la regla sin la solución |
   | 2.º | Salen las ranuras con el número de piezas y la siguiente pieza buena brilla en la mesa, con la regla y la forma buena |
   | 3.º | El código monta la palabra despacio, a la vista (2,5 s), la desmonta y el equipo la vuelve a montar con las ranuras y la buena brillando. La pieza cuenta, sin ★ |

7. **Una palabra real que no es la de la pista** es fallo, como cualquier otro, pero el mensaje lo dice: «BOLO existe, pero el dibujo es un LOBO.» Así se aprende que la combinación existe y no se premia probar.

**Ritmo de la partida**: cada equipo va a su paso; no hay rondas ni nadie espera. Gana quien completa antes su marco; con tiempo, quien lleve más piezas al acabar; si empatan, más ★; si siguen empatados, la **pieza de desempate**: una palabra a la vez para los dos, del mismo molde, y gana el primero que acierte (hasta tres; después, empate).

- **Combo**: tres palabras seguidas con ★ dan «¡Combo!» (chispas, el personaje hace su acción de celebrar, un acorde) y la siguiente vale 2 huecos del marco, con cartel. Un fallo lo corta.
- **Pieza maestra**: la última del marco es siempre la del centro, con la misma regla para los dos equipos: la palabra más larga del molde (en 1.º y 2.º, 4 sílabas; de 3.º a 6.º, 5 o más, o un compuesto) con una gemela más. Si se falla, se repite otra maestra. Al encajarla, el marco cobra vida (animación de código) y suena la campana.
- **Remontada amable**: el equipo que va 3 piezas por detrás recibe su siguiente palabra con «Bordes que ayudan» aunque estén apagados, con un cartel pequeño. Solo ayuda, nunca quita nada al otro (regla 2.3).
- Una partida de 8 piezas dura de 4 a 6 minutos y gasta de 10 a 14 palabras por equipo.

### 15.6. Contenido por tramo

Saberes del bloque de reflexión sobre la lengua del RD 157/2022 y del RD 217/2022, y de los Decretos 106 y 107/2022 (Castellano: Lengua y Literatura; Valenciano: Llengua i Literatura). Entre corchetes, las gemelas. La cita exacta de cada saber se coteja con el texto antes de escribirla en `docs/JUEGOS.md`.

**Alcance de la primera versión: Primaria entera en las dos lenguas, con focos de sílabas en valenciano.** ESO, en las dos lenguas, sale como «Próximamente en este tramo».

| Tramo | Castellano | Valenciano | Pista | Gemelas (pocas · normales · muchas) |
|---|---|---|---|---|
| 1.º y 2.º | **Sí**: «Sílabas directas», «Trabadas e inversas» | **Sí**: «Síl·labes directes», «Trabades i inverses» | Dibujo | 0 · 1 · 2 (en 1.º, como mucho 1) |
| 3.º y 4.º | **Sí**: «Palabras largas», «Ortografía de la sílaba» | **Sí**: «Paraules llargues», «Ortografia de la síl·laba» | Dibujo o definición | 1 · 2 · 3 |
| 5.º y 6.º | **Sí**: «Prefijos y sufijos», «Palabras compuestas», «Diptongos e hiatos» | **Sí, solo sílabas**: «Diftongs, hiats i dièresi», «Paraules llargues». «Prefixos i sufixos», próximamente | Definición, con dibujo si lo hay | 1 · 2 · 3 |
| 1.º y 2.º de ESO | Próximamente | Próximamente | Definición | |
| 3.º y 4.º de ESO | Próximamente | Próximamente | Definición | |

**1.º y 2.º de Primaria: síntesis silábica.** Sílabas directas en 1.º; trabadas, inversas y mixtas en 2.º. Gemelas: la vocal cambiada (GO por GA), la inversa (AL por LA, IS por SI), la trabada desordenada (PAL por PLA, BUR por BRU, BAR por BRA, GOL por GLO) y, solo con minúsculas y en 2.º, b y d.

| Castellano | Valenciano |
|---|---|
| GA·TO [GO] (`ani-gato`) | VA·CA [VO] (`ani-vaca`) |
| LU·NA [LO] (`esp-luna`) | PO·MA [PE] (`com-manzana`) |
| CO·NE·JO [NA] (`ani-conejo`) | GA·LLI·NA [LLA] (`ani-gallina`) |
| MA·RI·PO·SA [PE] (`ani-mariposa`) | PA·PA·LLO·NA [PO] (`ani-mariposa`) |
| TO·MA·TE [TA] (`com-tomate`) | PI·LO·TA [LA] (`jue-pelota`) |
| PLÁ·TA·NO [PAL] (`com-platano`), 2.º | PLÀ·TAN [PAL] (`com-platano`), 2.º |
| CE·BRA [BAR] (`ani-cebra`), 2.º | ZE·BRA [BAR] (`ani-cebra`), 2.º |
| GLO·BO [GOL] (`tra-globo`), 2.º | GLO·BUS [GOL] (`tra-globo`), 2.º |
| LI·BRO [BOR] (`esc-libro`), 2.º | LLI·BRE [BER] (`esc-libro`), 2.º |
| IS·LA [SI] (`nat-isla`), 2.º | GRA·NO·TA [GAR] (`ani-rana`), 2.º |
| LO·BO, anagrama de BO·LO (`cue-lobo`) | CA·SA, anagrama de SA·CA (`lug-casa`; «saca», a comprobar con el DNV) |

**Regla del valenciano en este tramo:** solo palabras en las que la sílaba que se dice y la que se escribe coinciden. Fuera los dígrafos que se separan (rr, ss, l·l, tx, tg, tj, tz, sc, xc: pis·sar·ra, cot·xe, for·mat·ge), la «ix» (brui·xa, ai·xe·ta) y, en 1.º, las vocales juntas (lle·ó, ca·mi·ó); en 2.º, solo los diptongos decrecientes frecuentes (au, eu: flau·ta). Ll y ny sí entran: son un solo sonido y no se parten. Así no hay que decidir con 6 años entre la sílaba oral y la ortográfica, y no se pisa el modo «Dígrafs» de «Encaixa!» (15.15, riesgo 9).

**3.º y 4.º: palabras largas y ortografía dentro de la sílaba.** «Palabras largas»: 3 a 5 sílabas, con diptongos que no se parten. «Ortografía de la sílaba»: la gemela es la misma sílaba con otra grafía o el otro corte. Solo reglas con regla de verdad: fuera s, z y c (seseo), ll e y (yeísmo), b y v, y, en valenciano, s, ss y z sonoras (el apitxat no las distingue), salvo como gemela de corte.

| Regla | Castellano | Valenciano |
|---|---|---|
| c y qu | QUE·SO [CE] (`com-queso`), ES·QUE·LE·TO [CE] (`cue-esqueleto`), PAR·QUE [CE] (`lug-parque`) | QUA·DERN [CUA] (`esc-cuaderno`), ES·QUE·LET [CE] (`cue-esqueleto`) |
| g, gu y gü | GUI·TA·RRA [GI] (`mus-guitarra`), PIN·GÜI·NO [GUI] (`ani-pinguino`) | PIN·GÜÍ [GUÍ] (`ani-pinguino`) |
| m antes de p y b | CAM·PA·NA [CAN] (`obj-campana`), BOM·BE·RO [BON] (`pro-bombero`), TAM·BOR [TAN] (`mus-tambor`), TROM·PE·TA [TRON] (`mus-trompeta`) | CAM·PA·NA [CAN], BOM·BER [BON], TAM·BOR [TAN] |
| r y rr | PE·RRO [RO] (sale PERO, otra palabra) y el corte PER·RO (`ani-perro`), ZO·RRO [RO] (`ani-zorro`), PI·ZA·RRA [RA] y el corte PI·ZAR·RA (`esc-pizarra`): «la rr no se separa» | GUI·TAR·RA y PIS·SAR·RA con el corte GUI·TA·RRA, PI·SSA·RRA (`mus-guitarra`, `esc-pizarra`): «la rr es parteix» |
| h inicial | HUE·VO [UE] (`com-huevo`), HE·LA·DO [E] (`com-helado`), HOR·MI·GA [OR] (`ani-hormiga`) | (no se trabaja: en valenciano la h no tiene regla de sílaba) |
| Dígrafs que es parteixen | | COT·XE [CO·TXE] (`tra-coche`), MOT·XI·LLA (`esc-mochila`), RE·LLOT·GE (`mat-reloj`), MET·GE (`pro-medico`), PLAT·JA [PLA·TJA] (`lug-playa`), FOR·MAT·GE (`com-queso`), CA·RA·BAS·SA [BA·SSA] (`fes-calabaza`) |
| Dígrafs que no es parteixen | | MUN·TA·NYA [TAN·YA] (`nat-montana`), CAS·TA·NYES [TAN·YES] (`fes-castanas`), U·LLE·RES [UL·LE] (`tie-gafas`: partida, la ll se lee como ela geminada, ul·leres, que no existe), CAS·TELL (`his-castillo`) |

El contraste vale oro en el aula bilingüe: en castellano pe·**rro** (la rr no se separa); en valenciano ter·**ra**. Con las dos lenguas en la misma clase, el docente puede jugar la misma regla en las dos y comentarlo.

**5.º y 6.º de castellano: piezas que significan, y diptongos e hiatos.** La pista es una definición de 12 palabras como mucho, con dibujo si lo hay, que nunca contiene la palabra entera.

- «Prefijos y sufijos» (solo derivación transparente, sin interfijos; panadero y cafetera, fuera; la parte de dentro se llama «raíz»): «Que no se puede ver», IN·VISIBLE [IM, DES]; «Que no puede ser», IM·POSIBLE [IN]; «Lo contrario de hacer», DES·HACER [RE]; «Volver a leer», RE·LEER [DES]; «Barco que navega bajo el agua», SUB·MARINO [SUPER] (`tra-submarino`); «Persona que hace o arregla zapatos», ZAPAT·ERO [ERÍA]; «Tienda donde venden zapatos», ZAPAT·ERÍA [ERO]; «Recipiente para poner flores», FLOR·ERO [ISTA]; «Persona que vende flores», FLOR·ISTA [ERO]; «Casa pequeña», CAS·ITA [ONA]; «Tienda donde venden libros», LIBR·ERÍA [ERO].
- «Palabras compuestas» (solo las que se unen sin cambio): GIRA·SOL, SACA·PUNTAS [LAVA], ABRE·LATAS [SACA], LAVA·PLATOS [ABRE], CUMPLE·AÑOS, RASCA·CIELOS, SALVA·VIDAS. PARAGUAS, ARCOÍRIS y PELIRROJO, con cambio en la unión, quedan para ESO.
- «Diptongos e hiatos» (sílabas): A·VIÓN [VI, ÓN] (`tra-avion`), CA·MIÓN [MI, ÓN] (`tra-camion`), LE·ÓN [LEÓN] (`ani-leon`), SAN·DÍ·A [DÍA] (`com-sandia`), ZA·NA·HO·RIA [RI, A] (`com-zanahoria`), DI·NO·SAU·RIO [SA, U] (`his-dinosaurio`), BI·BLIO·TE·CA [BLI, O] (`lug-biblioteca`), AU·RI·CU·LA·RES (`tec-auriculares`, maestra), HE·LI·CÓP·TE·RO (`tra-helicoptero`, maestra). La gemela es el corte equivocado: el diptongo partido o el hiato juntado. Es lo contrario de Saltasílabas: allí se busca la tónica, aquí dónde se corta.

**5.º y 6.º de valenciano: diftongs, hiats i dièresi.** Lo calcula y lo comprueba `silabesVa.ts` (15.10): AI·GUA [A, I] (`com-agua`), PA·RAI·GUA [RA, I] (`tie-paraguas`), CRE·Ï·LLA [ILLA] (`com-patata`), RA·ÏM [IM] (`com-uvas`), BRUI·XA [BRU, I] (`cue-bruja`), MA·DUI·XA [DU, I] (`com-fresa`), AI·XE·TA [A, I] (`hog-grifo`), LLAU·RA·DOR [LLA, U] (`pro-agricultor`), ES·TOIG [TO, IG] (`esc-estuche`), TAU·RÓ [TA, U] (`ani-tiburon`), SÍN·DRI·A [DRIA] (`com-sandia`), SA·FA·NÒ·RI·A [RIA] (`com-zanahoria`), DI·NO·SAU·RE [SA, U] (`his-dinosaurio`), AU·RI·CU·LARS (`tec-auriculares`, maestra). Las palabras sin dibujo llevan su definició (col·legi, COL·LE·GI: al encajar aparece el punt volat entre las dos l). «Prefixos i sufixos» (IM·POSSIBLE, DES·FER, SABAT·ER, CAS·ETA, RENTA·PLATS, GRATA·CEL), próximamente: la segmentación la revisa antes un docente de valenciano.

**ESO (próximamente, en las dos lenguas).** 1.º y 2.º: lexema y morfemas, derivación, composición y parasíntesis (EN·ROJ·ECER [ADO], A·TERR·IZAR [EN], EM·POBR·ECER [EN]; si se intenta con prefijo solo o con sufijo solo: «necesita las dos piezas a la vez»), con un segundo paso tras acertar, «¿Qué palabra es?» (derivada, compuesta o parasintética, tres botones y 6 s), y compuestas con cambio en la unión (PELI·RROJO, VEINTI·DÓS). 3.º y 4.º: formantes cultos (BIO·LOGÍA frente a GEO·LOGÍA, HIDRO·FOBIA [FILIA], TERMO·METRO [SCOPIO], MICRO·SCOPIO [MACRO]); las piezas sin tilde y la palabra fundida con la suya (termómetro, «al unirlas, esdrújula»); la pieza maestra es el formante común del marco. En valenciano, BIO·LOGIA (sin tilde, frente a biología), TERMÒ·METRE, EN·TRIST·IR. Mínimo para publicar, por lengua: 120 palabras en cada tramo de ESO.

**Tamaño del banco para publicar** (mínimo y, entre paréntesis, objetivo; con él, tres partidas seguidas no repiten en un foco):

| Tramo | Castellano | Valenciano |
|---|---|---|
| 1.º y 2.º | 80 con dibujo: directas 50, trabadas e inversas 30, 10 anagramas (110) | 70 con dibujo: directes 45, trabades i inverses 25 (90) |
| 3.º y 4.º | 160: largas 60, ortografía 100 con 10 o más por regla (220) | 140: llargues 50, ortografia 90 amb 10 o més per regla (180) |
| 5.º y 6.º | 150: prefijos y sufijos 70 (10 prefijos y 10 sufijos o más), compuestas 30, diptongos e hiatos 50 (200) | 100: diftongs, hiats i dièresi 60, llargues 40, 20 mestres (140) |

Cada foco con 15 piezas maestras o más. En 1.º y 2.º castellano sale casi entero del diccionario de dibujos (sus sílabas ya están escritas y probadas); en valenciano hay que escribir a mano la columna de síl·labes de los dibujos no dudosos (unos 140 aprovechables) y comprobarla con el código.

### 15.7. La respuesta que enseña

Unas 25 reglas por lengua, con id, en la lengua de las palabras, de 15 palabras como mucho y sin rayas largas. **Las elige el código por la etiqueta de la gemela usada** (o por la falta o sobra de piezas), nunca una explicación por palabra (como `reglaDe` de `silabas.ts`). Cada regla tiene dos textos: el de la primera vez, sin solución, y el de la segunda, con la forma buena.

| Id | Primera vez (sin solución) | Segunda vez (con la forma buena) |
|---|---|---|
| `orden` (anagrama) | «BOLO existe, pero el dibujo es otro. Lee de izquierda a derecha.» | «El dibujo es un LOBO: LO·BO.» |
| `orden-sin-palabra` | «Así pone TO·GA·TO. Lee de izquierda a derecha.» | «El orden es GA·TO.» |
| `vocal` | «Mira bien la vocal de cada pieza.» | «GA·TO: la primera es GA.» |
| `inversa` | «En una sílaba inversa, la vocal va delante.» | «IS·LA, no SI·LA.» |
| `trabada` | «En una trabada, la l o la r va pegada a la consonante, antes de la vocal.» | «PLÁ·TA·NO: la l va pegada a la p.» |
| `qu` | «Para que suene /k/ delante de e o i, se escribe qu.» | «QUE·SO.» |
| `qua-va` | «Quan la u sona i fa diftong amb la a, s'escriu qua.» | «QUA·DERN.» |
| `gu`, `gu-dieresis` | «Delante de e o i, para que suene /g/, va gu.» / «Para que suene la u entre g e i, lleva diéresis.» | «GUI·TA·RRA.» / «PIN·GÜI·NO.» |
| `m-pb` | «Delante de p y de b se escribe m.» | «CAM·PA·NA.» |
| `rr-vocales` | «Entre vocales, el sonido fuerte se escribe rr.» | «PE·RRO. PERO es otra palabra.» |
| `corte-rr-es` | «En castellano, la rr no se separa.» | «PE·RRO.» |
| `h-hue` | «Las palabras que empiezan por hue- llevan h.» | «HUE·VO.» |
| `diptongo`, `hiato` | «Dos vocales en diptongo van en la misma sílaba.» / «Estas dos vocales van en sílabas distintas.» | «A·VIÓN.» / «LE·ÓN.» |
| `prefijo`, `sufijo` (glosa) | La glosa de la gemela frente a la de la buena: «-ero es la persona; mira la definición.» | «ZAPATERÍA: -ería es la tienda.» |
| `im-pb` | «Delante de p y b, el prefijo es im-.» | «IMPOSIBLE.» |
| `compuesta` | «Así pone LAVAPUNTAS. ¿Qué hace este objeto?» | «SACAPUNTAS: saca + puntas.» |
| `falta`, `sobra` | «Falta una pieza.» / «Sobra una pieza.» | «MA·RI·PO·SA tiene cuatro.» |
| `corte-rr-va` | «En valencià, la rr es parteix entre les dues síl·labes.» | «TER·RA, GUI·TAR·RA.» |
| `corte-ss`, `corte-tx`, `corte-tg` | «La ss es parteix.» / «La tx es parteix.» / «La tg i la tj es parteixen.» | «CA·RA·BAS·SA.» / «COT·XE.» / «MET·GE, PLAT·JA.» |
| `ny`, `ll` | «La ny no es parteix: és un sol so.» / «La ll no es parteix: partida, seria una ela geminada.» | «MUN·TA·NYA.» / «U·LLE·RES.» |
| `ll-geminada` | «La ela geminada es parteix: cada l va a una síl·laba.» | «COL·LE·GI: col·legi, amb punt volat.» |
| `diftong`, `hiat`, `dieresi`, `ix` | «Ai, ei, oi, ui, au, eu, iu, ou van en una síl·laba.» / «Aquestes vocals van en síl·labes diferents.» / «La dièresi separa la vocal: va en una altra síl·laba.» / «La i de ix va amb la vocal d'abans.» | «AI·GUA.» / «SÍN·DRI·A.» / «CRE·Ï·LLA.» / «CAI·XA.» |

- **Tarjeta del acierto trampa**: si la palabra lleva una gemela marcada como de las que suelen fallarse, al acertar a la primera: «¡Bien! GUI·TA·RRA: gu delante de i, rr entre vocales.»
- **En 1.º y 2.º** la regla va corta, con la pieza buena y la equivocada una al lado de la otra; con voz, se dice.
- **«Repaso»** al final (`Repaso`): por equipo, hasta 5 palabras falladas, separadas en piezas, la que costó resaltada con la gemela que se puso al lado tachada, y su regla con la forma buena. **«Revancha con las difíciles»**, como en los demás.

### 15.8. Personajes

| Momento | Pose |
|---|---|
| Mientras se monta | `quieto` junto a la mesa |
| Al pulsar «¡Ya está!» | `carrera` en el sitio mientras «lee» la tira |
| Acierto | `carrera` hasta el marco con la pieza grande y vuelta |
| Fallo | `triste` 0,6 s |
| Combo y pieza maestra | `accion` (o `celebra` si no tiene acción) |
| Final | `celebra` el que gana, `triste` y más pequeño el otro |

Nunca actúan contra el otro equipo. En ESO, más pequeños y con halo.

### 15.9. Controles, accesibilidad y pantallas

- **Táctil**: piezas de 72 x 56 px o más (88 x 72 en 1.º y 2.º); «¡Ya está!» de 64 px o más. Tocar para enganchar y arrastrar para elegir el sitio (`useArrastre` con `setPointerCapture` por pieza, limitado a la mitad de su equipo; con `pointercancel` la pieza vuelve a donde estaba). Dos dedos del mismo equipo pueden mover dos piezas a la vez. «¡Ya está!» es tecla de juego (`pointerdown`); lo demás, al soltar (`alSoltar`). Salir en mitad de una partida pide un segundo toque.
- **Teclado**:

  | | Rojo | Azul |
  |---|---|---|
  | Mover el cursor por la mesa y la tira | A y D | ← y → |
  | Enganchar o devolver la elegida | S | ↓ |
  | Mover la elegida dentro de la tira | Q y E | O y P |
  | «¡Ya está!» | W | ↑ |

  Intro pasa de pantalla, Espacio pausa y Escape sale. En la mitad girada, izquierda y derecha siguen a lo que se ve.
- **Lector de pantalla**: cada pieza es un botón («Pieza PLA, en la mesa»); la tira se anuncia («Montaje: PLA, TA»); una zona `aria-live` por equipo («Rojo: encaja, PLÁ·TA·NO, plátano. Llevas 4 de 8.» o «Rojo: no encaja. En una trabada, la l va pegada a la consonante.»). Las palabras en valenciano, con `lang="ca-ES-valencia"`.
- **Reducir movimiento**: sin vuelos, temblores ni modelado animado; las piezas aparecen en su sitio con un fundido, la pieza que falla se marca con borde grueso y el modelado se enseña de una vez.
- **Contraste**: 7:1 en el texto de las piezas, en claro y en oscuro; las costuras buenas, también con ✓, nunca solo con color.
- **Pantallas**: en el móvil de 390 x 844 cara a cara, cada mitad lleva el marco como franja de miniaturas (unos 40 px), la pista de unos 96 px, la tira y la mesa en dos filas de 4; el marco entero se ve al final. En la tableta de 1024 x 768, dos mitades con el marco arriba. En la pantalla digital de 1920 x 1080, el marco grande al lado de fuera de cada mitad.
- **Nada sale del dispositivo**; la privacidad no cambia.

### 15.10. Piezas comunes y piezas nuevas

**Comunes**: `DosEquipos` y `vista.ts`, `CuentaAtras`, `FinDePartida`, `Repaso`, `AjustesJuego` y `ajustes.ts`, `bancos.ts` (`itemsDe`, `nuevoReparto`, `siguienteItem` con `firma`, vistos, difíciles, `firmasSinPareja` e `idsRepetidos` en las pruebas), `dibujos.ts` (sin las `dubtosa`), `silabas.ts` (`silabear`, `quitarTildes`), `voz.ts`, `lenguaContenido.ts` con `idiomaDeLaPartida` y `useI18nDePartida`, `Personaje`, `ElegirPersonajes`, `useEleccionPersonajes`, `useArrastre`, `useBucle` (clave, el número de partida; da los `tick` del tiempo, de los bloqueos y del modelado), `Boton`, `useJuegoAbierto`, `usePantallaCompleta`, `useSegundoToque`, `useConfeti`, `useHueco`, `efectos.ts` (con el clic de encajar y el arpegio, nuevos) y `estilos/juegos.css` (`.jg-eso`).

**Nuevas**:

- `lib/juegos/puzle.ts`: el reductor puro con semilla (`{ tipo: 'tick', ahora }`), con la tira, los fallos y la ayuda progresiva, el combo, la maestra, la remontada y el desempate. Con pruebas.
- `lib/juegos/puzlePiezas.ts`: la mesa de cada palabra (buenas y gemelas), la comprobación por secuencia de piezas, qué queda fijo, la regla que toca y cómo se unen las piezas (`unir`: en valenciano, l + l entre dos piezas da l·l). Con pruebas.
- `lib/juegos/silabesVa.ts`: la partición ortográfica del valenciano, con una prueba por regla: grupos que no se separan (pl, bl, cl, gl, fl, pr, br, tr, dr, cr, gr, fr); dígrafos que no se separan (ll, ny, qu y gu delante de e o i, ig final, ix tras vocal, que va con la vocal: cai·xa); dígrafos que se separan (rr, ss, l·l con el punt volat, sc, xc, tz, tg, tj, tx: ter·ra, cot·xe, col·le·gi); diptongos decrecientes en una sílaba (ai, ei, oi, ui, au, eu, iu, ou); crecientes solo tras q o g (qua, gua, qüe, güe, qüi, güi); i o u entre vocales con la vocal siguiente (jo·ia, no·ia); la dièresi separa (ra·ïm, cre·ï·lla); el resto de vocales juntas, hiato (sín·dri·a, his·tò·ri·a). **El juego nunca silabea solo**: la columna escrita a mano manda y el código la comprueba, como en Saltasílabas.
- Bancos en `lib/juegos/bancos/puzle/` (`es-p12.ts`, `es-p34.ts`, `es-p56.ts`, `va-p12.ts`, `va-p34.ts`, `va-p56.ts`), `reglas.ts` (los textos de 15.7 en las dos lenguas) y `glosas.ts` (cada prefijo y sufijo, una vez), cargados solo con el juego.
- `components/juegos/Puzlabras.tsx`, `PuzlePanel.tsx` (la mitad de un equipo) y `PiezaPuzle.tsx` (el trazado único de la pieza).
- `estilos/puzle.css` (prefijo `pzl-`).
- `i18n/tanda/juegosPuzle.ts`, registrado en `core.ts` y `ca.ts`.
- En `catalogo.ts`, el cambio de 15.11.

### 15.11. La galería: un juego en dos áreas

Hoy cada juego tiene un área y `POR_AREA` es 2. Cambio compatible:

- `Juego.otrasAreas?: readonly AreaJuego[]`: Puzlabras es de `castellano` y sale también en `valenciano`; con «Todas», una sola vez.
- `Juego.tramosEn?: Partial<Record<AreaJuego, readonly Tramo[]>>`: la tarjeta tacha los tramos sin banco en la lengua de ese área (en Valenciano, ESO; en Lengua castellana, ESO).
- «Próximamente» cuenta solo los juegos de área principal contra `PREVISTOS` (castellano, 3: Saltasílabas, Puzlabras y el tren; las demás, 2; `POR_AREA` queda como valor por defecto). Así Puzlabras no tapa el hueco del tren en Lengua castellana ni los de «Caça l'error» y «Encaixa!» en Valenciano.
- `PropsJuego.area?`: `JuegoAbierto` pasa el área desde la que se abrió, para la lengua de partida (15.2).
- `GaleriaJuegos.test` y las pruebas del catálogo, al día.

### 15.12. Modelo del banco y pruebas

```ts
interface PalabraPuzle extends ItemBanco {      // id, tramos, foco y firma, de bancos.ts
  lengua: 'es' | 'va';
  palabra: string;                              // bien escrita, como queda al final
  piezas: readonly string[];                    // las buenas, en orden, como se ven
  clase: 'silabas' | 'morfemas';
  partes?: readonly ('prefijo' | 'raiz' | 'sufijo' | 'palabra')[];  // en morfemas
  dibujo?: string;                              // id del catálogo
  definicion?: string;                          // sin dibujo, y desde 5.º
  gemelas: readonly { texto: string; regla: IdRegla; imita: number }[];
  tambienExiste?: readonly { piezas: readonly string[]; palabra: string }[];
  maestra?: boolean;
  trampa?: boolean;                             // tarjeta al acertar a la primera
  dudosa?: boolean;                             // no sale
}
```

La `firma` la calcula el código: número de piezas buenas, número y familia de las gemelas (orden, sílaba, ortografía con su regla, corte, morfema), si es anagrama, si tiene dibujo y si es maestra. Las gemelas de las reglas de sílaba (inversa, trabada, vocal, corte) las propone una tabla de alternancias por regla en `puzlePiezas.ts`; la persona que escribe el banco elige y las de morfemas las escribe a mano.

**Pruebas del banco** (además de las del reductor y de `silabesVa.ts`):

1. `unir(piezas)` es la palabra, sin distinguir mayúsculas.
2. En castellano, con piezas de sílabas, las piezas son `silabear(palabra)`; en valenciano, `silabesVa(palabra)`. Si no coinciden, la palabra no sale.
3. Ninguna gemela es igual a una pieza buena ni se diferencia de la que imita solo en la tilde (`quitarTildes`).
4. Cada gemela es una sílaba o un morfema que aparece escrito en otra palabra del banco o del diccionario de dibujos de su lengua, o es un corte de las mismas letras (las letras unidas son las mismas). Ni ÑA en valenciano ni KE en castellano.
5. **Combinaciones**: con las piezas de la mesa de cada palabra, todas las secuencias de tantas piezas como las buenas, una más o una menos (como mucho 8 piezas en la mesa), que formen una palabra del léxico (el propio banco, `dibujos.ts` y un `lexico.ts` escrito a mano) están en `tambienExiste` o son la buena. Al construir el banco se pasa además un diccionario ortográfico fuera del repositorio, como en Saltasílabas.
6. Cada regla usada tiene sus dos textos en las dos lenguas; cada morfema, su glosa.
7. `firmasSinPareja` e `idsRepetidos` vacíos; cada foco con sus 15 maestras.
8. Definiciones de 12 palabras como mucho, sin la palabra entera, sin rayas largas; reglas de 15 como mucho.
9. Ninguna palabra valenciana `dudosa` ni `dubtosa` sale; `sinCastellano` en todo el texto valenciano; en 1.º y 2.º de valenciano, ningún dígrafo que se separa, ninguna «ix» y, en 1.º, ninguna vocal junta.
10. Sin nombres de personas y nada con forma de clave (la prueba común del repositorio).

### 15.13. Que nadie copie, toda la clase y aspecto

- **Que nadie copie**: la palabra n.º k de cada equipo tiene la misma `firma` y nunca es la misma; las 40 últimas no vuelven (`bancos.ts`). Cara a cara no se ve la mesa del otro, y en horizontal verla no sirve.
- **Toda la clase**: un solo marco de 10 y una mesa grande; la clase lee y decide en voz alta, y el docente o un portavoz mueve las piezas. Récord en el dispositivo por lengua, tramo y foco (`aulapro_puzle_record`): piezas con ★ y el tiempo en completar el marco. Nada del alumnado.
- **Aspecto**: en Primaria, una mesa de madera cálida con un tapete y las piezas de cartón, el marco colgado detrás. En ESO, el tema sobrio `.jg-eso`: cuadrícula oscura, teselas planas con líneas finas y dorado al fundir la palabra.

### 15.14. Huecos de imagen (`public/juegos/puzle/`)

El juego funciona sin ellos: sin escena, el marco es el álbum de dibujos del catálogo sobre un fondo de código (cielo, colinas, suelo). **Las piezas y las costuras nunca son imagen**: se dibujan por código para que sean idénticas. Ninguna imagen lleva texto ni números.

| Archivo | Qué es | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Portada | 1600 x 900 | No |
| `fondo-mesa-ancho.webp` y `fondo-mesa-alto.webp` | Mesa de Primaria, con el centro despejado | 1600 x 1000 y 1000 x 1200 | No |
| `fondo-eso-ancho.webp` y `fondo-eso-alto.webp` | Fondo sobrio de ESO | 1600 x 1000 y 1000 x 1200 | No |
| `marco.webp` | Marco de madera del puzle grande | 1200 x 900 | Sí |
| `escena-granja.webp`, `-mar`, `-bosque`, `-ciudad`, `-espacio`, `-castillo` | Escena que se descubre detrás del marco, sin objetos sueltos | 1200 x 900 | No |
| `trofeo.webp` | Trofeo | 512 x 512 | Sí |

### 15.15. Riesgos

1. **Probar combinaciones a ciegas.** Lo frenan la comprobación solo con el botón, el bloqueo tras el fallo, que lo de detrás vuelva sin delatarse, la ★ (que desempata y es el récord) y pocas gemelas en 1.º. Hay que ajustar con un grupo real.
2. **Que la forma delate la respuesta.** Piezas idénticas, mismo ancho, sin color por tipo hasta acertar y gemelas que copian bordes. Una prueba de componente comprueba que todas las piezas de una mesa tienen el mismo trazado y el mismo tamaño.
3. **La partición del valenciano.** La escuela parte como se escribe (ter·ra, cot·xe, col·le·gi), y lo que se dice no siempre coincide. Medidas: fuera de 1.º y 2.º, columna escrita a mano comprobada por `silabesVa.ts` con una prueba por regla, lo dudoso fuera y la revisión de un docente de valenciano contra la GNV y el DNV antes de dar el banco por bueno.
4. **Segmentación morfológica discutible** (interfijos, alomorfos, vocal temática): en 5.º y 6.º, solo casos transparentes y una lista de excluidos (panadero, cafetera), con la terminología del «Glosario de términos gramaticales» de la RAE y la ASALE. La revisa un maestro o una maestra de Lengua.
5. **Palabras reales que el alumnado forma y nadie listó**: el léxico y el diccionario externo al construir. Si se cuela una, el mensaje es neutro («Así pone…»), nunca falso.
6. **Seseo, yeísmo, b y v, apitxat**: sin gemelas de esas grafías salvo de corte, y ninguna con «Solo voz».
7. **Motricidad fina a los 6 años**: tocar para enganchar, piezas de 88 px, ranuras contadas y «Bordes que ayudan».
8. **Coste**: las definiciones de 3.º a 6.º (unas 250 por lengua) y la columna de síl·labes del valenciano son trabajo escrito a mano y revisado.
9. **Choques**: con Saltasílabas, comparten dibujos pero la operación es la contraria y aquí la tilde nunca decide; con «Encaixa!», su modo «Dígrafs» de 1.º y 2.º (ll, ny, ix, tx como letras en un hueco) se queda allí, y los dígrafos que se parten viven aquí desde 3.º; con «El tren de las frases», el tren es la concordancia dentro de la frase y aquí todo pasa dentro de la palabra.
10. **La voz catalana del navegador** suele ser de catalán central: en valenciano es solo una ayuda y nada depende de oír.
11. **Dedos reales**: dos equipos arrastrando a la vez en una pantalla digital, un iPad y Safari, sin comprobar.

### 15.16. Lo que tiene que decidir el dueño

1. **El nombre**, sobre todo «Trencaparaules» en valenciano (o «El trencaclosques de les paraules»).
2. **Que salga en Lengua castellana y en Valenciano**, con tres juegos previstos en Lengua castellana (15.11).
3. **El alcance de la primera versión**: Primaria entera en castellano y en valenciano, con el 5.º y 6.º de valenciano solo de sílabas; ESO, próximamente.
4. **Si la pieza regalada tras tres fallos cuenta** (propuesta: sí, sin ★ y cortando el combo; tras la revisión del 1-12-2026, con dos equipos no cuenta, y el dueño decide si le parece bien o prefiere que valga medio hueco).
5. **Si «Bordes que ayudan» sigue encendido de partida en 2.º** (tras la revisión del 1-12-2026, apagado de partida en todos los tramos).
6. **Quién revisa los bancos**: un maestro o una maestra de Lengua y un docente de valenciano.

---

## 16. Lengua castellana, Valenciano e Inglés: «El ahorcado» (pedido por el dueño el 3-12-2026)

Petición del dueño, literal: «Incluye un juego más que sea el juego del ahorcado para lengua castellana, valenciana e inglés». Es otro juego pedido fuera de las tandas (12.4), con el deseo de siempre: divertido, interactivo y con sentido pedagógico. Este apartado es el diseño de partida; lo que cambie al construirlo se contará en `docs/JUEGOS.md`, «El ahorcado».

> **Rehecho el 4-12-2026.** Petición del dueño, tras ver la primera versión: «En el ahorcado quita esos globos. Y haz solo la versión de 1 jugador. No hace falta que incluyas los personajes, sino una línea (la horca) y con dos opciones: que alguien escriba la palabra y el resto la tenga que adivinar o que salga la definición y la tengan que adivinar. Incluye un botón de "pista" para ayudar. Fondo blanco». **Lo que sigue de este apartado es el diseño de partida del 3-12-2026 y ya no describe el juego**: no hay equipos, personajes, globos, paracaídas, cielo, «¡Lo sé!», puntos, tiempos, topes, bloqueos, remontada, desempate, «Individual», cursores de dos equipos, parejas de la misma firma, simulación entre equipos ni récord. Los subapartados que ya no valen llevan «(sustituido el 4-12-2026)» en su título: 16.1 a 16.5, 16.7, 16.8, 16.11 y, de 16.12, las pruebas del reductor y la simulación; de 16.10, la pareja de firma de 1.º y 2.º y las entradas escritas por parejas; de 16.14, los riesgos 1, 5, 6 y 10. Lo que se conserva: el nombre, las tres áreas y la lengua de las palabras (16.9), los teclados por lengua, la tarjeta «La palabra» (16.6, sin puntos), el contenido por tramo y lengua (16.10) y el modelo del banco (16.13; el campo `firma` sigue porque `ItemBanco` lo pide, pero ya no se usa para emparejar). El juego de ahora, en `docs/JUEGOS.md`, «El ahorcado»: un solo panel sobre blanco; la horca de líneas (11 trazos, con 6, 8 o 10 fallos permitidos); los modos «Escribe la palabra» (alguien la escribe, con una pista opcional, en campos de contraseña) y «Adivina por la definición» (el banco); «Pista», que descubre una letra y nunca la última; y «Resolver», que cuesta un trazo si se falla. De 16.15 quedan sin objeto el punto 4 (la puntuación de «¡Lo sé!») y el nombre «sin horca a la vista» del punto 1: ahora la horca se ve, de líneas y sin nada más.

**Nombre:** El ahorcado (es) · El penjat (ca) · Hangman (en). Id `ahorcado`, ajustes en `aulapro_ahorcado`, vistos en `aulapro_ahorcado_vistos`, récord en `aulapro_ahorcado_record`, prefijo de clases `ah-` (libre), estilos en `estilos/ahorcado.css`, textos en `i18n/tanda/juegosAhorcado.ts`.

**Sin horca ni nada violento** (decisión del dueño; el proyecto ya dejó fuera un personaje con pistola): se conserva el nombre por el que todo el mundo conoce el juego, pero lo que se ve es el personaje del equipo **colgado de un racimo de globos** sobre un paisaje. Cada letra que no está revienta un globo y el personaje baja un poco; si se acaban los globos, se abre un paracaídas y **aterriza suave** en un charco o en un montón de hojas (gracioso, nunca daño). Al acertar la palabra, los globos que quedan lo suben hasta salir por arriba y celebra.

**Áreas:** Lengua castellana (principal), Valenciano e Inglés, un solo juego y un solo componente, como «Puzlabras» (15.11): `otrasAreas: ['valenciano', 'ingles']`, `tramosEn` por área y `PREVISTOS.castellano` pasa a 4 (Saltasílabas, Puzlabras, el tren y el ahorcado). En Valenciano e Inglés no cuenta para sus «Próximamente».

**Mecánica central:** descubrir una palabra letra a letra **a partir de su significado**. La pista (un dibujo en 1.º y 2.º; desde 3.º, una definición y la categoría) está a la vista desde el principio, así que el juego no es adivinar letras al azar, sino pensar qué palabra encaja con la pista y con el panel, y escribirla bien.

**Gancho:** los globos que revientan con un «¡pop!» y el personaje que baja, la tensión del último globo, el paracaídas cómico, el «¡Lo sé!» arriesgado que se lleva puntos extra, la carrera de los dos equipos con su palabra de la misma forma y el personaje que sale volando cuando se acierta.

**Por qué la mecánica es el saber:**

- **Vocabulario**: con la definición delante, cada letra descubierta acota las palabras posibles; el equipo relaciona significado y forma, que es lo que se trabaja en el bloque de vocabulario (RD 157/2022 y RD 217/2022; Decretos 106 y 107/2022). En inglés es comprensión lectora de una definición sencilla y vocabulario por temas.
- **Ortografía**: en el foco «Ortografía difícil», decidir si se pulsa la B o la V, la H o no, la G o la J, la Y o la LL, la S o la Z (en valenciano, la ç o la ss; en inglés, la K muda o la doble consonante) **es** aplicar la regla en el momento de decidir, y se paga con un globo si se falla. Al acabar, la regla de una línea.
- **Escritura**: «¡Lo sé!» obliga a escribir la palabra entera bien escrita; en 1.º y 2.º, con el dibujo delante, es escribir la palabra que se ve.
- **Estrategia lingüística**: qué letras son frecuentes en cada lengua (en castellano, las vocales y la S, la R, la N; en inglés, la E, la T, la A) y qué combinaciones existen; el alumnado lo descubre jugando.

### 16.1. Pantallas propias (sustituido el 4-12-2026)

Ajustes (`aulapro_ahorcado`), en el orden común (2.2):

1. **Tramo**, de la clase activa (`tramoDeClase`).
2. **Lengua de las palabras**: castellano, valenciano o inglés (ajuste propio con clave `lengua`, como `opcionLengua` pero con tres opciones: ejemplos «MARIPOSA», «PAPALLONA», «BUTTERFLY»). Abierto desde el filtro «Lengua castellana» de la galería, castellano; desde «Valenciano», valenciano; desde «Inglés», inglés. Con «Todas» o desde la pizarra, lo recordado o, si no hay, la de la app: castellano con la app en castellano, valenciano con la app en catalán, inglés con la app en inglés. **Un tramo sin banco en esa lengua sale como «Próximamente en este tramo»** y no se juega en otra lengua (en un juego de lengua, eso cambiaría la materia), como en «Puzlabras».
3. **Qué se trabaja** (los focos de `FOCOS_AHORCADO`): en 1.º y 2.º, «Palabras cortas» (de 3 a 5 letras, para 1.º) y «Palabras más largas» (de 6 a 8, para 2.º); desde 3.º, «Vocabulario» y «Ortografía difícil» (en ESO, «Vocabulario de las áreas»). «Mezcla» en todos. En castellano y valenciano los nombres son contenido de esa lengua (`langFocos`, sin `t()`); en inglés, se traducen al idioma de la app, con el ejemplo en inglés.
4. **Palabras por partida** (la duración): 5, 7 o 10. De partida, 5 en 1.º y 2.º y 7 en el resto.
5. **Quién juega**, en dos tarjetas grandes con su dibujo, como en Saltasílabas (`OpcionPropia.tarjetas`): **«En parejas»** («Dos equipos, o dos alumnos, uno contra otro, con la pantalla partida.») e **«Individual»** («Un solo panel contra el récord: juega un alumno o toda la clase a la vez, con un portavoz. Se puede escribir con el teclado del ordenador.»). Ids `equipos` y `clase`. Claves propias (`En parejas@@ahorcado`, `Individual@@ahorcado`).
6. **Globos**: 5, 6 u 8. De partida, 8 en 1.º y 2.º y 6 en el resto.
7. **Letra** (solo 1.º y 2.º): MAYÚSCULAS (de partida) o minúsculas.
8. Las casillas comunes: «Letra para dislexia» (Lexend) y «Leer en voz alta», que en este juego **lee la pista** (la categoría y la definición; en 1.º y 2.º, solo la categoría) y, en «La palabra», la palabra entera. **Nunca dice la palabra ni sus letras antes de acabarla**. Solo sale si hay voz de la lengua de las palabras (`voz.ts`: `es-ES`, `ca-ES`, `en-GB`).

Después, `ElegirPersonajes` (en «Individual», con `solo`: un solo personaje y **sin nombre**, como Saltasílabas), la cuenta atrás y la partida.

### 16.2. La pantalla de juego (sustituido el 4-12-2026)

Cada equipo, su mitad (`DosEquipos`; en horizontal, dos mitades; en vertical, cara a cara con el azul arriba y girado). En cada mitad, de arriba abajo (vista desde su lado):

- **El cielo**: una franja con el paisaje (colinas, nubes de código o los huecos del dueño, 16.11) y, al lado de fuera, el personaje colgado de su racimo de globos (G globos de colores, dibujados por código, siempre contables). La altura del personaje es `globos / G` de la franja: cada globo que revienta lo baja un escalón. Abajo de la franja, el charco o el montón de hojas (en ESO, una colchoneta de líneas finas).
- **La pista**: el emoji y el nombre de la categoría en la lengua de las palabras (`CATEGORIAS`), y debajo el dibujo (1.º y 2.º; en inglés de Primaria también desde 3.º si la palabra lo tiene) o la definición en letra grande. Un altavoz pequeño la repite si hay voz.
- **El panel**: una casilla por letra, con una raya debajo; lo que sale solo (espacio, guion, apóstrofo y el punt volat de la l·l) ya está puesto y no lleva raya. Debajo, «7 letras» (en ESO, «7 letras, 2 palabras» si las hay).
- **Las letras probadas que no están**, en una fila pequeña («No están: R S T»), para no tener que buscarlas en el teclado.
- **El teclado** de la lengua (`TECLADO`): castellano con Ñ, valenciano con Ç, inglés de la A a la Z, en orden alfabético y en filas de 9 (de 7 en el móvil cara a cara, `filasDeTeclado(l, 7)`). Una tecla probada queda marcada: verde con ✓ si estaba, gris tachada con ✗ si no; nunca solo con color.
- **«¡Lo sé!»**, un botón grande a la derecha del teclado.
- **El marcador** del equipo (puntos y palabra n.º k de N) y, al acabar su palabra, la tarjeta **«La palabra»** (16.6) en su mitad mientras el otro sigue.

En la franja central (la línea entre las mitades): el número de palabra, el tope cuando corre (16.4), y los **controles del docente**: pausa, «Saltar palabra» de cada equipo (con su ● o su ◆), sonido, vista y salir. Nunca dentro del tablero de un equipo (lección de «El tren de las frases»).

### 16.3. Cómo se juega cada palabra (sustituido el 4-12-2026)

1. **Previa** (1,5 s): cartel «Palabra 3 de 7» y la pista ya a la vista; el teclado aún no responde. Con «Leer en voz alta», se lee la pista.
2. **Letras**: se toca una tecla (en `pointerdown`, tecla de juego). Si la letra está, **se descubren todas sus casillas a la vez** (con un clic y una nota que sube por cada casilla): pulsar la vocal sin tilde descubre también sus formas con tilde o diéresis, que se enseñan con su tilde (la A descubre «á» y «à»; la U, «ü»; la I, «ï»). Si no está: revienta un globo («¡pop!»), el personaje baja un escalón, la tecla queda tachada y **el teclado de ese equipo espera** (16.4). Una tecla ya probada no hace nada.
3. **«¡Lo sé!»**: se abre la escritura sobre el panel. Las letras ya descubiertas están puestas y fijas; el equipo rellena **los huecos que faltan**, en orden, con el mismo teclado (una tecla «⌫» para borrar, «Comprobar» y «Cancelar»; en «Individual», también con el teclado del ordenador). Se compara por teclas (`letraBase`): la tilde no la escribe el equipo, se pone sola. «Comprobar» solo se activa con todos los huecos llenos. Cancelar no cuesta nada.
   - **Bien**: la palabra se completa con un arpegio y puntos extra por lo que faltaba (16.4).
   - **Mal**: revientan **dos globos** a la vez, el panel vuelve a como estaba (sin enseñar lo escrito como pista) y el teclado espera 2,5 s. Con menos de dos globos, aterriza.
4. **Resuelta** (todas las casillas descubiertas, con letras o con «¡Lo sé!»): los globos que quedan suben al personaje hasta salir por arriba, `celebra`, confeti pequeño y sale «La palabra» en su mitad. Si es la primera de la ronda, cartel «¡Primero!» y **empieza el tope del otro equipo**.
5. **Sin globos**: el último globo revienta, se abre el paracaídas y el personaje baja despacio (1,2 s) hasta el charco (o las hojas), salpica, se queda sentado `triste` y luego `quieto`, con gracia. Se enseña «La palabra» con la palabra entera. La ronda no se acaba para el otro equipo, que sigue (con su tope de aterrizaje, 16.4).
6. **Fin de la ronda**: cuando los dos equipos han acabado (resuelta, aterrizada o cortada por el tope) o se acaba el tope. Las dos tarjetas «La palabra» se quedan 7 s (`LA_PALABRA`; con pausa, se quedan) o hasta que el docente pulse «Seguir» (Intro). Después, la palabra siguiente para los dos a la vez.

**Ritmo**: una palabra cada 30 a 60 s; una partida de 7 palabras dura de 5 a 7 minutos.

### 16.4. Puntuación, tiempos y bloqueo (sustituido el 4-12-2026)

**Puntos de una palabra resuelta** (con dos equipos; una no resuelta, 0):

| Concepto | Puntos |
|---|---|
| Resolverla | 3 |
| Cada globo que queda | +1 |
| Resuelta con «¡Lo sé!» | +1 por cada **letra distinta** que faltaba por descubrir en ese momento, como mucho +5 |
| «¡Primero!» (la resolvió antes que el otro equipo) | +1 |
| **Racha**: tercera palabra seguida sin ninguna letra fallada ni «¡Lo sé!» fallado | +2 (y la cuenta vuelve a 0) |

Ejemplo: con 6 globos, «hormiga» resuelta con 4 globos, con «¡Lo sé!» cuando faltaban la H y la G y antes que el otro equipo: 3 + 4 + 2 + 1 = 10.

**Bloqueo tras un fallo** (el teclado de ese equipo, «¡Lo sé!» incluido, espera; las teclas se atenúan con una barra que se vacía):

| | 1.º y 2.º | 3.º a 6.º | ESO |
|---|---|---|---|
| Letra que no está (`BLOQUEO_LETRA`) | 1,5 s | 1,2 s | 1 s |
| Segunda y tercera letra fallada **seguidas** | el doble y el triple (`bloqueoTras`, como mucho ×3) | | |
| «¡Lo sé!» fallado (`BLOQUEO_LO_SE`) | 2,5 s | 2,5 s | 2,5 s |

Una letra que está pone a cero los fallos seguidos. Así, tocar teclas sin pensar cuesta globos **y** tiempo: no sale a cuenta (16.12, simulación).

**Cuando un equipo acaba antes:**

- Si **resuelve** su palabra, al otro le quedan **como mucho 20 s en Primaria y 15 s en ESO** (`TOPE_RESUELVE`), con una cuenta atrás en la franja central. Si se acaba, su palabra queda cortada: 0 puntos, sin perder nada más, y sale «La palabra».
- Si **aterriza** (sin globos) o salta su palabra, al otro le quedan como mucho **30 s en Primaria y 25 s en ESO** (`TOPE_ATERRIZA`). Es más largo a propósito: **quedarse sin globos aposta no puede servir para meter prisa al otro** (lección del tren: el tope solo aprieta de verdad con una palabra buena). Si ya corría un tope, se queda el más corto.
- Mientras espera, el equipo que acabó lee su tarjeta «La palabra»: nunca está más de 30 s sin nada que hacer, y casi siempre menos de 15.

**Ayuda al que va detrás** (remontada amable, regla 2.3): el equipo que va **6 puntos o más por detrás** recibe su siguiente palabra con **un globo más**, con un cartel pequeño («Globo de ayuda»). Nunca quita nada al otro.

**Final**: tras N palabras, gana quien tenga más puntos; si empatan, quien haya resuelto más palabras; si siguen empatados, la **palabra de desempate**: una a la vez para los dos, de la misma firma, sin tope de resolver; gana el primero que la resuelva. Si los dos aterrizan, otra; tras tres, empate.

**«Saltar palabra»** (docente, por equipo): esa palabra queda sin resolver (0 puntos, va al repaso) y cuenta como aterrizada para el tope del otro.

### 16.5. Individual (sustituido el 4-12-2026)

- **Un solo panel grande** en toda la pantalla, con el personaje y su racimo a un lado. Sin nombre (decisión del dueño del 3-12-2026 para Saltasílabas, que se sigue aquí).
- **El teclado del ordenador** solo funciona en «Individual»: las letras son las teclas (`letraBase`: «á» o una tecla muerta con la A dan la A; la Ñ y la Ç de los teclados castellano y catalán, la suya); Intro abre «¡Lo sé!» y, dentro, comprueba; Retroceso borra; Escape cancela «¡Lo sé!» y, fuera de él, sale (con segundo toque, `useSegundoToque`); Espacio pausa. Con dos equipos no: en un solo teclado físico no se sabría de quién es cada letra (16.8).
- Sin tope ni «¡Primero!»: cada palabra tiene el tiempo que haga falta; la clase decide en voz alta y el docente o un portavoz toca.
- **Récord** en el dispositivo (`aulapro_ahorcado_record`), por lengua, tramo, foco, globos y palabras (`${lengua}|${tramo}|${foco}|${globos}|${palabras}`): los puntos y las palabras resueltas. Nada del alumnado. El final enseña «Nuevo récord» o «Récord: 34».

### 16.6. La respuesta que enseña: «La palabra»

Al resolverla, al aterrizar o al cortarse, en la mitad del equipo sale la tarjeta **«La palabra»**:

1. **La palabra entera**, bien escrita, con las letras que el equipo descubrió en su color y las que no, en otro (borde discontinuo), para que se vea qué faltaba.
2. **Separada en sílabas**: en castellano con `silabear` (`silabas.ts`) y en valenciano con `silabesVa` (`silabesVa.ts`), separadas por guiones («hor-mi-ga», «mot-xi-lla», «col-le-gi» con el punt volat al unir). En inglés no se separa (la división silábica inglesa no es la que se enseña en Primaria).
3. **Su pista**: la categoría y la definición (y el dibujo, si lo tiene). En 1.º y 2.º, el dibujo en grande.
4. **Su regla**, si la palabra la tiene (`regla`): una línea de 15 palabras como mucho, sin rayas largas. En castellano, en castellano; en valenciano, en valenciano; **en inglés, en el idioma de la interfaz** (2.7). Ejemplos: «Delante de b y p se escribe m: BOMBERO.» · «Davant de vocal, entre vocals, la essa sorda s'escriu ss: PASSAR.» · «La k delante de n no suena: KNIFE, KNEE.» (y su versión catalana e inglesa).
5. **Con voz**, se dice la palabra.

**Tarjeta del acierto trampa**: si la palabra lleva `ojo` (suele escribirse mal) y se resolvió sin fallar la letra de la regla, al acertar sale una tarjeta pequeña: «¡Bien! HORMIGA lleva h, aunque no suena.»

**«Repaso»** al final (`Repaso`): por equipo, hasta 5 palabras no resueltas (si hay menos, se completan con las resueltas con más letras falladas), separadas en sílabas, con la regla o, si no tiene, la definición, y como detalle «No estaban: R, S, T». **«Revancha con las difíciles»** con las no resueltas, como en los demás.

### 16.7. Personajes y globos (sustituido el 4-12-2026)

| Momento | Personaje | Globos |
|---|---|---|
| Esperando la letra | `quieto`, colgado, con un balanceo suave | Se mecen |
| Letra que está | `quieto`, un saltito | Un globo brilla |
| Letra que no está | `triste` 0,6 s y baja un escalón | Uno revienta con confeti de goma (sin restos) |
| «¡Lo sé!» fallado | `triste` y baja dos escalones | Revientan dos |
| Último globo | Se abre el paracaídas; baja despacio, salpica y se sienta | Ninguno |
| Resuelta | `celebra` (o `accion` si la tiene), sube hasta salir | Los que quedan lo suben |
| Racha y «¡Primero!» | `accion` (o `celebra`) | Un globo dorado se suma al racimo un momento |
| Final | `celebra` el que gana, `triste` y más pequeño el otro (`FinDePartida`) | |

El personaje cuelga de las manos (la cuerda del racimo sale de encima de la cabeza del sprite, con `ancla` del manifiesto). Nunca actúa contra el otro equipo. **Lo violento queda fuera**: ni horca, ni cuerda al cuello, ni caídas bruscas, ni golpes; el aterrizaje es lento y cómico. En ESO, personaje más pequeño con halo, globos de línea fina y una colchoneta sobria.

### 16.8. Controles y accesibilidad (sustituido el 4-12-2026)

- **Táctil**: teclas de 48 px o más (60 px en 1.º y 2.º), «¡Lo sé!» de 64 px o más. Las teclas son de juego (`pointerdown`, varios dedos a la vez cuentan); lo demás, al soltar (`alSoltar`). Cada mitad atiende solo a sus dedos. Salir en mitad de una partida pide un segundo toque.
- **Teclado del ordenador con dos equipos** (2.4): cada equipo mueve un cursor por su teclado en pantalla.

  | | Rojo | Azul |
  |---|---|---|
  | Mover el cursor por las teclas | W, A, S y D | ↑, ←, ↓ y → |
  | Pulsar la tecla del cursor (también en «¡Lo sé!») | Q | O |
  | «¡Lo sé!» (y, dentro, «Comprobar») | E | P |

  Dentro de «¡Lo sé!», las teclas «⌫» y «Cancelar» están en el teclado en pantalla y se alcanzan con el cursor. Intro pasa de pantalla y hace «Seguir» en «La palabra», Espacio pausa y Escape sale. En la mitad girada, izquierda y derecha siguen a lo que se ve.
- **Individual**: el teclado del ordenador escribe directamente (16.5).
- **Lector de pantalla**: el panel es un grupo con etiqueta («Palabra de 7 letras: H, hueco, R, hueco, hueco, G, hueco»); cada tecla es un botón («Letra R», y después «R, no está» o «R, está»); una zona `aria-live` por equipo: «Rojo: la A está, dos veces. Faltan 4 letras.», «Rojo: no hay R. Quedan 5 globos.», «Rojo: ¡resuelta! HORMIGA. 10 puntos.», «Rojo: sin globos. La palabra era HORMIGA.». El contenido en valenciano con `lang="ca-ES-valencia"` y en inglés con `lang="en-GB"`.
- **Reducir movimiento**: sin balanceo, vuelos ni caída; los globos desaparecen con un fundido, el personaje cambia de altura de golpe y el paracaídas aparece ya abierto en el suelo.
- **Contraste**: 7:1 en las letras del panel y del teclado, en claro y en oscuro; probada y fallada se distinguen también por ✓ y ✗.
- **Pantallas**: en el móvil de 390 x 844 cara a cara, cada mitad lleva el cielo como franja de 64 px con el personaje pequeño a un lado, la pista de unos 80 px, el panel y el teclado de 7 en fila (4 filas). En la tableta de 1024 x 768, dos mitades con el cielo arriba. En la pantalla digital de 1920 x 1080, el cielo grande al lado de fuera de cada mitad y el teclado de 9 en fila.
- **Nada sale del dispositivo**; la privacidad no cambia.

### 16.9. La lengua de la pantalla durante la partida

- **Castellano y valenciano**: como «Puzlabras» y «¡Al cajón!», de la cuenta atrás al final la pantalla entera va en la lengua de las palabras (`idiomaDeLaPartida`, `useI18nDePartida`): en valenciano, la traducción catalana de la app con las formas valencianas de los juegos; en castellano, castellano (con la app en inglés, inglés, como en los demás).
- **Inglés: la interfaz sigue en el idioma de la app** y el contenido (la palabra, la definición, la categoría y el teclado) va en inglés con `lang="en-GB"`. Es el precedente de «Monstruos glotones» y «El avión de las frases» (las reglas de Inglés van en el idioma de la interfaz, 2.7), y tiene sentido: el alumnado aprende inglés como lengua extranjera y necesita entender las reglas y los avisos («Quedan 5 globos», «No están») en una lengua que domina; la inmersión está en el contenido. La función es `idiomaPartidaAhorcado(lengua, idiomaApp)`: `en` devuelve el idioma de la app; `es` y `va`, lo de `idiomaDeLaPartida`.
- Los ajustes, antes de empezar, siempre en el idioma de la app.

### 16.10. Contenido por tramo y lengua

Saberes del bloque de vocabulario y de ortografía del RD 157/2022 y del RD 217/2022, y de los Decretos 106 y 107/2022 (Castellano: Lengua y Literatura; Valenciano: Llengua i Literatura; Lengua Extranjera: Inglés). La cita exacta de cada saber se coteja con el texto antes de escribirla en `docs/JUEGOS.md`.

**Alcance de la primera versión: los cinco tramos en las tres lenguas.** Un tramo y una lengua cuyo banco no llegue al mínimo (`MINIMO_BANCO`) sale como «Próximamente en este tramo» (`TRAMOS_AHORCADO`) y la tarjeta de la galería lo tacha en su área (`tramosEn`).

| Tramo | Letras (`LIMITES`) | Pista | Focos | Ejemplos (castellano · valenciano · inglés) |
|---|---|---|---|---|
| 1.º y 2.º | 3 a 8, una sola palabra | Dibujo del catálogo y categoría | «Palabras cortas» (3 a 5) y «Más largas» (6 a 8) | GATO, PLÁTANO · GAT, PLÀTAN · CAT, RABBIT |
| 3.º y 4.º | 4 a 9, una sola palabra | Definición de 12 palabras como mucho y categoría; en inglés, de 8 como mucho, y el dibujo si existe | «Vocabulario» y «Ortografía difícil» | HORMIGA (h), BOMBERO (mb) · MOTXILLA (tx), FORMATGE (tg) · KNIFE (k muda), DUCK (ck) |
| 5.º y 6.º | 5 a 11; espacios, como mucho 1 de cada 10 | Definición de 14 como mucho y categoría; en inglés, el dibujo si existe | Los mismos | BIBLIOTECA (bl), CIGÜEÑA (gü) · COL·LEGI (l·l), PLAÇA (ç) · NIGHT (igh), WRITE (w muda) |
| 1.º y 2.º de ESO | 6 a 13 | Definición de 16 como mucho y categoría | «Vocabulario de las áreas» y «Ortografía difícil» | ECOSISTEMA, EXHIBICIÓN (h intercalada) · PASSATGE (ss), DESPATX (tx) · KNOWLEDGE (k muda), ISLAND |
| 3.º y 4.º de ESO | 7 a 15 | Definición de 16 como mucho y categoría | Los mismos | DEMOCRACIA, AHUYENTAR (h intercalada) · IL·LUSIÓ (l·l), PLATJA (tj) · COLLEAGUE (dobles), CONSCIOUS |

**1.º y 2.º no se escriben a mano**: las palabras salen del diccionario de dibujos (`dibujosPara(lengua, { soloDibujo: true })`, que deja fuera las ambiguas y las valencianas `dubtosa`), con la categoría de su tema, sin definición; se quedan las de 3 a 8 letras (hasta el 4-12-2026, solo las que tenían pareja de firma en su foco; sin dos equipos, ese filtro se quitó), y una lista escrita a mano de excluidas por lengua (las de ortografía demasiado difícil para 6 años o poco frecuentes). Hoy hay unas 150 aprovechables por lengua. Una tabla pequeña escrita a mano puede dar regla a alguna («huevo»: h-hue-hie), que sale en «La palabra».

**Desde 3.º, escrito a mano** (`EntradaEscrita` en `bancos/ahorcado/tipos.ts`), con:

- **Vocabulario** (sin regla): palabras de los temas del curso (animales, cuerpo, casa, escuela, oficios, naturaleza, tiempo, emociones, verbos de acción y adjetivos; en ESO, el vocabulario de las áreas: ciencias, geografía, historia, arte, matemáticas, lengua, sociedad y tecnología). La definición dice el significado en palabras del tramo; en ESO, como una entrada de diccionario escolar.
- **Ortografía difícil** (con regla): palabras con una dificultad de las de `REGLAS_ES`, `REGLAS_VA` o `REGLAS_EN`, la regla de su dificultad principal y `ojo` en las que más se fallan.
  - Castellano: b y v (mb, bl y br, bu-, bur-, bus-, -bir, -aba, -bilidad, nv, adjetivos en -avo, -ivo; y «sin regla, de memoria» para vaca o ballena), h (hue-, hie-, hum-, prefijos hidr-, hiper-, hipo-, intercalada, y de memoria), g y j (-gen, geo-, gue y gui, güe y güi, -aje y -jero), ll e y (-illo, -illa, y final, y de memoria), c, z y qu (ce y ci, za, zo y zu, plural de z en ces), cc, x (ex-, y de memoria), r y rr, m antes de p y b. **Fuera** como única dificultad: s, z y c por el sonido (seseo) y ll e y por el sonido (yeísmo), salvo con su regla escrita.
  - Valenciano: ss y s sonora, z (zero, onze) y tz (dotze, horitzó, analitzar, que es otro sonido), ç, c y qu, gu, dièresi, g y j, tg y tj, tx, ig final, l·l, ll, ny, ix y x inicial, h muda y la h de los prefijos griegos (hidr-, hexa-, hemi-, hipo-, hetero-, homo-), b y v **diferentes del castellano** (cavall, advocat, govern), m davant p i b, la consonante final que se escribe como en la familia (fred por freda, blanc por blanca: en valenciano la t de -nt y la c de -nc suenan, y la d de fred se ensordece) y rr. Solo formas de la AVL (DNV); **nunca una forma que la AVL acepta como si fuera la mala** (la palabra tiene una sola grafía buena en el DNV, o no entra); sin palabras `dubtosa`.
  - Inglés: letras que no suenan (k, w, b, h, gh, l, t), la e muda que alarga la vocal, consonantes dobles, ck, tch, ph, wh, igh, ee y ea, ai y ay, oa y ow, c y g suaves, qu y -le. Inglés británico (colour, centre, lorry), como el resto de los juegos.
- **Reglas de contenido** (las comprueban las pruebas, 16.12): la palabra en minúscula y bien escrita, solo con letras de su teclado y lo que sale solo; entre `min` y `max` letras; sin nombres propios, siglas, cifras, nombres de personas, nada malsonante, violento ni sobre enfermedades; la definición en la lengua de la palabra, de `maxDef` palabras como mucho, acabada en punto, sin rayas largas y **sin la palabra ni una de su familia** (ninguna palabra de la definición comparte las cinco primeras letras, sin tildes, con la palabra); sin dos entradas que solo se diferencien en la tilde; una palabra, un solo tramo por lengua.

**Tamaño del banco** (por lengua y tramo; mínimo para publicar y, entre paréntesis, el objetivo; con el objetivo, tres partidas seguidas de 10 palabras no repiten en un foco):

| Tramo | Por foco | Total por lengua |
|---|---|---|
| 1.º y 2.º (de los dibujos) | 40 (60) | 80 (120) |
| 3.º y 4.º | 60 (80) | 120 (160) |
| 5.º y 6.º | 60 (80) | 120 (160) |
| 1.º y 2.º de ESO | 60 (80) | 120 (160) |
| 3.º y 4.º de ESO | 60 (80) | 120 (160) |

Son 12 bancos escritos a mano (3 lenguas por 4 tramos), unas 1.440 entradas con su definición como mínimo. Cada regla que sale en un tramo, con 3 entradas o más (`MIN_POR_REGLA`), y cada tramo con 6 reglas distintas o más (`MIN_REGLAS_POR_TRAMO`). Hasta el 4-12-2026, **las entradas se escribían por parejas de la misma firma** (las mismas letras por descubrir, las mismas teclas distintas y los mismos trozos) para que los dos equipos recibieran palabras de la misma forma; sustituido: con un solo jugador ya no hace falta.

### 16.11. Huecos de imagen (`public/juegos/ahorcado/`) (sustituido el 4-12-2026: ya no hay ninguno)

El juego funciona sin ellos: sin imagen, el cielo, las colinas, las nubes, el charco y las hojas se pintan con código. **Los globos, el paracaídas, el panel y el teclado nunca son imagen**: los dibuja el código para que se puedan contar y animar. Ninguna imagen lleva texto ni números.

| Archivo | Qué es | Tamaño | Transparente |
|---|---|---|---|
| `portada.webp` | Portada: dos personajes colgados de sus globos sobre un paisaje | 1600 x 900 | No |
| `cielo-ancho.webp` y `cielo-alto.webp` | Paisaje de Primaria (cielo, colinas), con el centro despejado | 1600 x 1000 y 1000 x 1200 | No |
| `cielo-eso-ancho.webp` y `cielo-eso-alto.webp` | Fondo sobrio de ESO | 1600 x 1000 y 1000 x 1200 | No |
| `charco.webp` | Charco donde aterriza, visto de lado | 512 x 256 | Sí |
| `hojas.webp` | Montón de hojas de otoño donde aterriza | 512 x 256 | Sí |
| `nube-1.webp`, `nube-2.webp` | Nubes que pasan despacio | 512 x 256 | Sí |
| `trofeo.webp` | Trofeo | 512 x 512 | Sí |

### 16.12. Piezas, modelo del banco y pruebas

**Comunes**: `DosEquipos` y `vista.ts`, `CuentaAtras`, `FinDePartida`, `Repaso`, `AjustesJuego` y `ajustes.ts` (con `tarjetas` para «Quién juega»), `bancos.ts` (`itemsDe`, `nuevoReparto`, `siguienteItem` con `firma`, vistos, difíciles, `firmasSinPareja` e `idsRepetidos`), `dibujos.ts`, `silabas.ts` (`silabear`), `silabesVa.ts`, `voz.ts`, `lenguaContenido.ts` (`idiomaDeLaPartida`, `langDe`), `Personaje`, `ElegirPersonajes` (con `solo`), `useEleccionPersonajes`, `useBucle` (clave, el número de partida; da los `tick` de los bloqueos, el tope y las tarjetas), `Boton`, `useJuegoAbierto`, `usePantallaCompleta`, `useSegundoToque`, `useConfeti`, `useHueco`, `useI18nDePartida`, `efectos.ts` y `estilos/juegos.css` (`.jg-eso`).

**Nuevas**:

- `lib/juegos/bancos/ahorcado/tipos.ts`: el formato del banco (`EntradaEscrita`, `BancoEscrito`, `EntradaAhorcado`), los teclados, `letraBase`, `letrasDe`, `firmaAhorcado`, `LIMITES`, `FOCOS_AHORCADO`, `CATEGORIAS`, los ids de las reglas por lengua y los mínimos. **Hecho el 3-12-2026.**
- `lib/juegos/bancos/ahorcado/`: `es-p34.ts` a `es-e34.ts`, `va-p34.ts` a `va-e34.ts` y `en-p34.ts` a `en-e34.ts` (cada uno exporta un `BancoEscrito`), `p12.ts` (las de 1.º y 2.º desde los dibujos, con sus excluidas y su tabla de reglas), `reglas-es.ts`, `reglas-va.ts` y `reglas-en.ts` (el texto de cada regla: castellano en castellano, valenciano en valenciano e inglés en los tres idiomas de la interfaz), `reglas.ts` (`textoRegla`, que las junta), `index.ts` (`bancoAhorcado(lengua, tramo)`) y `ahorcado.banco.test.ts`. Se cargan solo con el juego.
- `lib/juegos/ahorcado.ts`: el reductor puro con semilla (`{ tipo: 'tick', ahora }`), con pruebas.
- `lib/juegos/ahorcadoAjustes.ts`: `defAhorcado`, `TRAMOS_AHORCADO`, la lengua de partida, `idiomaPartidaAhorcado` y el récord.
- `components/juegos/ElAhorcado.tsx`, `AhorcadoPanel.tsx` (la mitad de un equipo) y `AhorcadoPiezas.tsx` (globos, personaje colgado, paracaídas, panel y teclado).
- `estilos/ahorcado.css` (prefijo `ah-`), `i18n/tanda/juegosAhorcado.ts` (registrado en `core.ts` y `ca.ts`) y la entrada del catálogo.

**Pruebas del banco** (`ahorcado.banco.test.ts`):

1. Cada `letraBase` de cada palabra está en el `TECLADO` de su lengua; nada fuera de letras y `SALEN_SOLOS`.
2. Letras entre `LIMITES[tramo].min` y `max`; espacios solo donde `espacios`; en 1.º y 2.º, una sola palabra.
3. Definición presente desde 3.º, de `maxDef` palabras como mucho (8 en inglés de 3.º y 4.º), acabada en punto, sin rayas largas ni medias, y sin la palabra ni una de su familia (cinco primeras letras sin tildes).
4. El dibujo, si lo hay, existe en `dibujos.ts`; en valenciano, no es `dubtosa`.
5. La regla es de su lengua (`REGLAS_DE`) y tiene su texto en `reglas.ts` (en inglés, en los tres idiomas); textos de 15 palabras como mucho.
6. `idsRepetidos` vacío; ninguna palabra en dos tramos de la misma lengua; ningún par que solo se diferencie en la tilde.
7. ~~`firmasSinPareja` vacío en cada lengua, tramo y foco.~~ Sustituido el 4-12-2026: sin dos equipos no se exigen parejas.
8. Cada foco con `MINIMO_BANCO[tramo].porFoco` entradas o más, o el tramo fuera de `TRAMOS_AHORCADO`; y el catálogo (`tramosEn`) dice lo mismo que `TRAMOS_AHORCADO`.
9. Cada regla usada, `MIN_POR_REGLA` veces o más en su tramo; cada tramo, `MIN_REGLAS_POR_TRAMO` reglas.
10. En castellano y valenciano, `silabear` y `silabesVa` dan sílabas que unidas son la palabra (para «La palabra»).
11. En valenciano, `sinCastellano` en las definiciones y ninguna palabra que la AVL escriba de otra manera también (`formesAcceptades.ts` y `acceptades` de `dibujos.ts`).
12. Sin nombres de personas (una lista de nombres de pila frecuentes en las tres lenguas) y nada con forma de clave (la prueba común).

**Pruebas del reductor** (`ahorcado.test.ts`; sustituido el 4-12-2026, ver `docs/JUEGOS.md`): una letra descubre todas sus casillas, con tilde y diéresis; una probada no hace nada; la fallada revienta un globo y bloquea con `bloqueoTras`; «¡Lo sé!» bien y mal (dos globos, 2,5 s); los puntos de 16.4 uno a uno; los dos topes y el más corto; la racha; la remontada; el desempate; «Saltar palabra»; Individual sin tope y con récord; la palabra n.º k de los dos, de la misma firma y distinta, y **ninguna palabra que el otro equipo ya tuvo en la partida, tampoco en la revancha ni en el desempate** (4-12-2026, `palabrasDeRonda`: el primer equipo elige entre las libres cuya firma aún tiene otra libre y el segundo, entre las libres de esa firma; con los bancos de verdad, los vistos encadenados y «Revancha con las difíciles»); las sílabas de la h intercalada (`SILABAS_H_INTERCALADA`).

**Simulación azar contra pensar** (sustituido el 4-12-2026: con un solo jugador, sin tiempo ni puntos, ya no hay simulación; era el principio del proyecto: jugar al azar nunca gana a pensar): 40 partidas por lengua y tramo, de 7 palabras y 6 globos, con el reductor y un reloj simulado:

- **«Azar»** toca una tecla no probada al azar en cuanto su teclado lo deja (300 ms de reacción) y, de vez en cuando, «¡Lo sé!» con letras al azar.
- **«Piensa»** tarda 2,5 s en cada decisión y **no conoce la lista del banco** (ningún alumno la conoce; hasta el 4-12-2026 la simulación la consultaba y lo que medía era tener la lista delante, no leer la pista): entiende la pista de cada palabra con probabilidad 0,75 en Primaria y 0,6 en ESO, y entonces sabe la palabra (toca sus letras frecuentes o usa «¡Lo sé!»); si no, toca las letras más frecuentes de su lengua y, con uno o dos huecos, la reconoce en el panel casi lleno la mitad de las veces y la escribe con «¡Lo sé!».
- **«Frecuentes»** toca deprisa las letras más frecuentes de la lengua sin mirar la pista, y **«rápido»** es «piensa» a 300 ms y sin entender nunca la pista.
- Se exige: «piensa» gana las 40 partidas (o empata alguna) a «azar», que no gana ninguna, y su media es más del triple; gana las 40 a «frecuentes» y a quien se deja caer aposta (pulsa letras que sabe que no están) para provocar el tope del otro; y gana 36 de 40 o más a «rápido» (el 4-12-2026, de 36 a 40 según la lengua y el tramo).

### 16.13. Modelo del banco

```ts
// lib/juegos/bancos/ahorcado/tipos.ts (hecho)
type LenguaAhorcado = 'es' | 'va' | 'en';
type FocoAhorcado = 'cortas' | 'largas' | 'vocabulario' | 'ortografia';

interface EntradaEscrita<L extends LenguaAhorcado> {   // lo que se escribe a mano, de 3.º a 4.º de ESO
  palabra: string;               // en minúscula, bien escrita: «cigüeña», «col·legi», «knife»
  cat: CategoriaAhorcado;        // 'animal', 'comida', 'accion', 'cualidad', 'ciencia'…
  def: string;                   // la definición, en la lengua de la palabra
  dibujo?: string;               // id del catálogo, si lo dice
  regla?: IdReglaDe<L>;          // con regla, «Ortografía difícil»; sin ella, «Vocabulario»
  ojo?: boolean;                 // suele fallarse: tarjeta al acertar
}

interface BancoEscrito<L> { lengua: L; tramo: 'p34' | 'p56' | 'e12' | 'e34'; entradas: readonly EntradaEscrita<L>[] }

interface EntradaAhorcado extends ItemBanco {        // id, tramos, foco y firma, de bancos.ts
  lengua; tramo; foco: FocoAhorcado; palabra; categoria; definicion: string | null; dibujo: string | null;
  regla: IdReglaAhorcado | null; ojo: boolean;
}
```

La firma la calcula el código (`firmaAhorcado`): letras por descubrir, teclas distintas y trozos («hormiga»: `7.6.1`; «para-sol»: `7.6.2`). El foco sale de la regla (`focoDeEscrita`) o, en 1.º y 2.º, de la longitud (`focoDeP12`).

### 16.14. Riesgos

Los riesgos 1, 5, 6 y 10 son de la versión del 3-12-2026 (sustituidos el 4-12-2026): ya no hay globos, equipos, «Individual» ni tope, y la horca se ve, de líneas y sin nada más; con un solo jugador, el teclado del ordenador escribe siempre que no haya un campo de texto con el foco.

1. **Tocar sin pensar.** Lo frenan los globos, el bloqueo que crece con los fallos seguidos, los puntos por globo que queda y el tope que solo aprieta de verdad tras una palabra resuelta. La simulación lo vigila; hay que ajustar con un grupo real.
2. **La pista delata demasiado o demasiado poco.** Definiciones escritas a mano, de la longitud del tramo, sin la palabra ni su familia; revisadas por un docente de cada área. En 1.º y 2.º, el dibujo hace del juego una práctica de escritura, que es lo que se busca.
3. **Ortografía que depende de la pronunciación** (seseo, yeísmo, apitxat): fuera como única dificultad, salvo con regla escrita.
4. **Formas valencianas que la AVL también acepta**: una palabra con dos grafías válidas no entra o entra con la que no deja dudas; las `dubtosa`, nunca.
5. **El nombre «El ahorcado».** Es el nombre conocido del juego y la decisión del dueño; lo que se ve no tiene nada violento. Si algún centro lo pide, se puede cambiar solo el nombre (por ejemplo, «Las letras escondidas» o «Globos de letras») sin tocar nada más.
6. **El teclado físico**: las teclas muertas de las tildes y la Ç en un teclado castellano. Por eso, en «Individual», «á» o la tecla muerta más la A dan la A, y la Ñ y la Ç tienen su tecla en pantalla siempre.
7. **Coste**: unas 1.440 definiciones escritas a mano en tres lenguas, más la revisión. Se publica por tramos y lenguas a medida que lleguen al mínimo.
8. **Choques**: con «Puzlabras» comparte dibujos de 1.º y 2.º, pero allí se construye con sílabas y aquí se escribe letra a letra con la pista; con Saltasílabas, la tilde nunca decide aquí (se pone sola); con «Monstruos glotones», comparte vocabulario inglés por temas, con otra operación (allí clasificar, aquí recuperar la palabra del significado).
9. **La voz catalana del navegador** suele ser de catalán central: en valenciano es solo una ayuda y nada depende de oír.
10. **Dedos reales**: dos equipos tocando su teclado a la vez en una pantalla digital, un iPad y Safari, sin comprobar.

### 16.15. Lo que tiene que decidir el dueño

1. **El nombre** en las tres lenguas («El ahorcado», «El penjat», «Hangman»). Desde el 4-12-2026 la horca se ve, de líneas, como pidió el dueño.
2. **La lengua de la interfaz en Inglés**: la de la app (propuesta, como «Monstruos glotones» y «El avión de las frases») o en inglés.
3. **La lengua de partida con la app en inglés** abierto desde «Todas»: inglés (propuesta) o castellano.
4. ~~**La puntuación de «¡Lo sé!»**~~ Sin objeto desde el 4-12-2026: un solo jugador y sin puntos.
5. **El alcance de la primera versión**: los cinco tramos en las tres lenguas, publicando cada uno al llegar al mínimo.
6. **Quién revisa los bancos**: un maestro o una maestra de Lengua, un docente de valenciano y un docente de inglés.
7. **Con la app en catalán**, el profesorado de Cataluña también recibe de partida las palabras en valenciano (lo mismo que está pendiente en «¡Al cajón!»).
