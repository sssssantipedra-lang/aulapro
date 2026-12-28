/**
 * El manual de AulaPro que lee la IA para responder «¿cómo hago…?», y las
 * instrucciones del asistente. Aparte de `appHelp.ts` para que solo se cargue
 * al abrir la ayuda (ver `HelpChat.tsx`).
 *
 * **Al añadir o cambiar una pantalla hay que actualizar este archivo.** Un
 * manual desfasado es peor que no tener ayuda: manda al docente a un botón que
 * ya no existe y le hace perder la confianza en todo lo demás.
 */

import type { Lang } from '../i18n';

/**
 * El manual. Se escribe en castellano aunque la interfaz esté en inglés: el
 * modelo traduce sin problema al responder, y mantener una sola versión evita
 * que las dos se desincronicen (que es como se cuela la información falsa).
 */
export const MANUAL = `
=== QUÉ ES AULA PRO ===
Aplicación web para el profesorado español (currículo LOMLOE), en aulapro.app/app,
desde el navegador de cualquier ordenador, tableta o móvil. Se entra con la cuenta
de Google o de Microsoft. El trabajo se guarda en el navegador de ese dispositivo y,
si el docente lo elige, también en su Google Drive u OneDrive o en una carpeta de su
ordenador: nunca en un servidor de AulaPro. Hay una copia automática cada 10 minutos
en el dispositivo: se conservan las cinco más recientes y, de los días y las
semanas anteriores, la primera de cada uno (12 como mucho), así que se puede
volver a cómo estaba el trabajo hace días o un par de semanas.

COMUNIDAD AUTÓNOMA: cada perfil tiene la suya (se elige al crearlo y se cambia
en Configuración → Perfil; aparece bajo el nombre del docente en el menú). De
ella sale el currículo oficial de las situaciones de aprendizaje. El selector
tiene dos grupos: «Decreto autonómico actualizado», las comunidades cuyo decreto
lleva AulaPro (con la etapa entre paréntesis si es solo una), y «Decreto
estatal», las que siguen el currículo estatal: Real Decreto 157/2022 en
Primaria y Real Decreto 217/2022 en la ESO. Al elegir una, debajo se ve de qué
decreto sale cada etapa. «Fuera de España / no aplica» también usa el estatal.
Tienen su decreto autonómico la Comunitat Valenciana, en castellano o en
valenciano según el idioma de la aplicación: en Primaria, el Decreto 106/2022,
modificado por el Decreto 96/2026; en la ESO, el Decreto 107/2022, modificado por
el Decreto 66/2024, con sus materias propias (Valenciano: Lengua y Literatura,
Cultura Clásica, Filosofía, Inteligencia Artificial, Programación y Robótica,
Finanzas y Consumo Responsables, los talleres y laboratorios…), sin opciones A y
B en las Matemáticas de cuarto. Cataluña, en catalán, la lengua del texto que
lleva la aplicación: Primaria y ESO con el Decret 175/2022, con sus áreas y
materias propias (Llengua Catalana i Literatura, Aranès i Literatura a l'Aran,
Economia Bàsica, Emprenedoria, Robòtica i Programació…). Y la Comunidad de
Madrid, en castellano: en Primaria, el Decreto 61/2022, con sus áreas propias
(Ciencias de la Naturaleza y Ciencias Sociales por separado, Segunda Lengua
Extranjera y Tecnología y Robótica, y Educación en Valores solo en quinto); en la
ESO, el Decreto 65/2022, curso a curso, con sus materias propias (Ciencias de la
Computación, Cultura Clásica y Filosofía). Las dos, modificadas por el Decreto
59/2024. Y Andalucía, en castellano: el Decreto 101/2023 en Primaria y el
Decreto 102/2023 en la ESO, con el currículo de sus órdenes de 30 de mayo de 2023.
En Primaria, los criterios de evaluación son de cada curso (1.1.a en el primer
curso del ciclo y 1.1.b en el segundo) y los saberes, del ciclo, con su código
(MAT.1.A.1.1.); Educación en Valores solo en sexto y Segunda Lengua Extranjera en
quinto y sexto. En la ESO, curso a curso, con sus materias optativas propias
(Computación y Robótica, Oratoria y Debate, Cultura del Flamenco, Cultura
Clásica, Filosofía y Argumentación…) y una sola Lengua Extranjera para la
primera y la segunda. El resto de comunidades siguen el estatal.

Las funciones de IA usan una clave gratuita de Google Gemini. Se pone sin salir
de la pantalla: cualquier aviso «Configurar la IA» abre una ventana con dos
pasos (abrir Google AI Studio; crear, copiar y pegar la clave); al quedar
comprobada se cierra sola y lo que se estaba escribiendo sigue igual, con el
botón de generar activo. También se pone en Configuración › Clave de la IA. La
primera vez hay que marcar la casilla de aceptación del uso de la IA. Si se
entra en Google con la cuenta del centro y no deja crear la clave, vale una
cuenta personal de Google, que no tiene que ser la de AulaPro. Sin clave, la
aplicación funciona entera menos lo que redacta la IA: hay rúbricas y escalas
modelo, fichas en blanco y al instante e informes de seguimiento sin IA.
PRIVACIDAD: los nombres del alumnado NUNCA se envían a Google. Antes de cada
petición a la IA se cambian por códigos, nuevos y al azar en cada petición (un
mismo alumno no lleva el mismo código dos veces), se quitan los correos y, de lo
que el docente escribe sobre su alumnado, los teléfonos y los documentos de
identidad; al llegar la respuesta, la aplicación
vuelve a poner los nombres reales; el docente ve siempre los nombres. Los
documentos del alumnado (la programación del tutor,
un trabajo adjunto a una rúbrica o al asistente) se leen en el dispositivo y
solo se envía su texto, sin nombres ni otros datos que identifiquen; en las
fotos del trabajo de un alumno se tapa el nombre antes de enviarlas. Los
documentos de normativa, los manuales y las fotos de actividades se envían tal
cual: no deben llevar datos del alumnado. La clave de la IA se guarda en el
navegador de ese dispositivo y solo se envía a Google.

Las notas van sobre 10 y el aprobado está en 5. La aplicación está en español,
inglés y catalán (se cambia en la pantalla de bienvenida y en Configuración →
Idioma). En catalán, también la IA redacta en catalán (fichas, informes, SdA…).

=== LA PRIMERA VEZ ===
Al crear el perfil (el nombre ya sale escrito, el de la cuenta) se abre una guía
de una pregunta por pantalla: 1) a quién das clase (etapa, cursos, grupos y
asignaturas; crea las clases); 2) la lista del alumnado, pegada o desde un
archivo de Excel, CSV o texto; 3) la clave de la IA; 4) el horario, leído de una
foto (solo con la IA activada); 5) el resumen. El cuaderno de cada asignatura
queda empezado con sus categorías de nota, que se cambian en el Cuaderno. Cada
paso tiene «Ahora no» y arriba está «Saltar la guía»; lo que falte sale en el
Inicio, en «Primeros pasos». En PT y AL la guía es solo la de la IA. Si se cierra
a medias, sigue por donde iba.

=== CÓMO SE NAVEGA ===
Al crear el perfil se elige el TIPO DE DOCENTE: «Docente de aula» (tutoría o
materias), «Educación Física» (con la casilla de tutoría si también es tutor) o
«PT y AL» (profesorado especialista de apoyo). Cada tipo tiene su menú y su
Inicio. Lo que sigue es el del docente de aula; el de EF y el de PT y AL están
más abajo. El tipo se cambia en Configuración → Perfil.
Barra lateral a la izquierda, organizada por tareas. Cada entrada lleva su
icono en un cuadradito de color. Todo está a la vista, en dos grupos:
- «Tu día a día»: Inicio, Mis Clases, Agenda, Cuaderno de Notas y Asistencia.
- «Trabajo docente»: cuatro APARTADOS que reúnen pantallas hermanas. Al entrar
  en uno aparecen PESTAÑAS arriba para pasar de una a otra:
    · Evaluar → Resumen, Rúbricas, Dianas, Escalas de registro, Diana
      competencial e Historial. Al entrar desde el menú abre siempre el
      Resumen.
    · Documentos → Resumen, Informes, Actas, Situaciones de aprendizaje y
      Recursos. Al entrar desde el menú abre siempre el Resumen.
    · En clase → Resumen, Anotar actitud, Distribución de aula y Pizarra y
      herramientas (Aula Live). Al entrar desde el menú abre siempre el Resumen.
    · Centro y equipo → Reuniones, Formaciones y Trabajo compartido. Se abre en
      la última que se usó. Al entrar en un apartado, la barra
  de pestañas parpadea dos veces del color de la app para que se vea dónde
  elegir (no lo hace si el sistema tiene activado «reducir movimiento»).
Abajo del todo, sin color: Configuración y Cerrar sesión. El REGISTRO DE CAMBIOS
está dentro de Configuración.
A Configuración también se llega pulsando el nombre del docente, arriba del
todo.
BUSCADOR GENERAL: bajo el nombre del docente está «Buscar» (en el móvil, la
lupa de la barra de arriba; con teclado, Ctrl+K o ⌘K). Abre una caja, «¿Qué
quieres hacer?», para ir a cualquier pantalla, clase, alumno, rúbrica, diana,
escala de registro, situación de aprendizaje o ficha escribiendo unas letras,
sin tildes ni mayúsculas. Flechas para moverse, Intro para ir y Esc para
cerrar. Un alumno abre su ficha; una clase, su alumnado; una rúbrica o una
situación de aprendizaje llevan a su pantalla con el título ya escrito en su
buscador; lo demás, a su pantalla. Sin escribir nada salen las pantallas del
menú. No sale nada del dispositivo.
AVISOS (LA CAMPANA): junto a «Buscar» está la campana (en el móvil, junto a la
lupa de la barra de arriba), con el número de avisos. Al pulsarla se abre el
panel «Avisos», agrupado por tipo y con lo más urgente primero: eventos de la
Agenda a los que les faltan 5 días o menos (con «Hoy», «Mañana» o «Faltan 3
días» y su clase; abren la Agenda en ese día), alumnado que necesita atención
(el mismo radar de «Necesitan atención» del Inicio, con su motivo; abre su
ficha), notas a medio poner (actividades de la evaluación de hoy que la mitad
de la clase o más ya tiene calificadas y a las que les falta la nota de
alguien, sin contar al alumnado exento de Educación Física ese día; abre el
Cuaderno en esa clase y en la asignatura de la actividad) y tareas sin hacer
(se marcan como hechas desde el panel, y justo después se puede deshacer con
«Deshacer»). Cada aviso, menos las tareas, tiene «Ya lo he visto», que lo oculta
en este dispositivo y baja el número; vuelve si cambia el motivo (un evento
cuando pasa a ser mañana u hoy, un alumno si la regla es otra o habla de otra
asignatura, o a las 4 semanas), y «Volver a enseñarlos», abajo, los devuelve. Sin avisos, la campana va sin
número y el panel dice que no hay nada pendiente. Se cierra con Esc, con la X,
tocando fuera o con el botón de atrás. Lo calcula la aplicación con reglas, sin
IA, y nada sale del dispositivo. Los avisos escritos a mano en la ficha de un
alumno no entran: siguen en «Necesitan atención» del Inicio.
EVENTOS CERCANOS: un evento al que le faltan 5 días o menos (de hoy al quinto
día, nunca uno ya pasado) parpadea 5 veces con el color de la app al entrar en
la Agenda o en el Inicio, y después se queda marcado con un anillo del mismo
color. En la Agenda: en el mes, el día lleva el anillo y, debajo del
calendario, «Eventos próximos» dice cuánto falta para cada día («Hoy»,
«Mañana», «Faltan 3 días») y lo elige al pulsarlo; en el día elegido, cada
evento lleva lo que falta al lado; en la semana, el evento lleva el anillo y lo
que falta va bajo la fecha del día (la semana enseña de lunes a viernes: un
evento cercano en fin de semana sale en el mes y en la campana); y la tarjeta
«Agenda mensual» de la portada lo dice de su próximo evento. En el Inicio, en
«Tu semana» y en «Próximos eventos», con lo que falta al lado. Con «reducir
movimiento» activado en el sistema no parpadea: solo queda la marca.
RECORDATORIOS DE LA AGENDA: en la portada de la Agenda (y en Configuración ›
Apariencia), «Activar recordatorios» pide permiso al navegador y, desde
entonces, el dispositivo avisa con una notificación el día antes y el mismo día
de cada evento (nombre, hora y clase); al tocarla se abre la Agenda. «Probar un
aviso» enseña uno de prueba y «Desactivar» los quita. Se activan en cada
dispositivo. Con AulaPro abierta avisan al momento; con la app cerrada solo
llegan si está instalada (en Android con Chrome, cuando el sistema lo permite).
En un iPad o un iPhone hay que instalarla antes (Compartir › Añadir a pantalla
de inicio) y avisan al abrirla. Nada sale del dispositivo.
En las pantallas que trabajan clase a clase (Cuaderno, Asistencia, Informes,
Actas…) la clase se elige arriba: con pocas clases, botones con su color; con
más de seis, un desplegable agrupado en Primaria, ESO y otras clases, con
flechas a los lados para pasar a la anterior o la siguiente.
LA CLASE QUE SE ABRE EN CADA PANTALLA: Cuaderno, Asistencia, Anotar actitud,
Actas, Informes, Distribución de aula, Diana competencial, la pizarra y, en
Educación Física, En la pista, Equipos y Pruebas físicas se abren en la clase
que toca según el horario de la Agenda: la que está en marcha o la que empieza
en los próximos 10 minutos. Si no hay clase en ese momento, se abre la última
con la que se trabajó en cualquier pantalla. En los festivos y las vacaciones
del calendario escolar el horario no cuenta. En el selector, la clase de ahora
lleva un punto y la palabra «Ahora» (o «A las 11:00» si está a punto de
empezar); si se está mirando otra, el botón «Ahora: …» devuelve a ella con un
toque. Las tarjetas de clase del Inicio y los botones de la franja de En clase
abren la clase que nombran, y los enlaces de una pantalla a otra («Ajustar en
el cuaderno», «Ir al Cuaderno») conservan la clase que se estaba viendo. Hace
falta tener el horario en la Agenda. La clase recordada se guarda solo en el
dispositivo.
MOVERSE CON EL NAVEGADOR: cada pantalla tiene su propia dirección, así que el
botón de atrás del navegador, y el gesto de atrás en el móvil y la tableta,
devuelven a la pantalla anterior, y el de adelante, a la siguiente. Al recargar
la página se sigue en la misma pantalla. Cualquier pantalla se puede guardar en
los marcadores o favoritos del navegador (por ejemplo Asistencia o el Cuaderno)
y abrirla directamente; si hace falta, primero pide entrar. Con una ventana
abierta, atrás la cierra y deja en la pantalla en la que se estaba. La
dirección de una pantalla que el perfil no tiene lleva al Inicio, y al cambiar
de perfil se empieza siempre por el Inicio. En la dirección no va nunca nada
del alumnado.
DESHACER UN BORRADO: al eliminar algo (una clase, un alumno, una columna o una
categoría del cuaderno, una rúbrica, una diana, una escala de registro, una
evaluación, un informe, una situación de aprendizaje, una ficha, una sesión,
un evento, el horario, y lo equivalente en PT y AL y en Educación Física) sale
abajo, durante unos diez segundos, un aviso que dice qué se ha eliminado, con
el botón «Deshacer». Al pulsarlo vuelve tal como estaba, con todo lo que se fue
con ello (una clase vuelve con su alumnado y sus notas). También vale Ctrl+Z si
no se está escribiendo en un campo. Solo se puede deshacer el último borrado y
mientras el aviso está a la vista; con el ratón encima, el aviso espera. Si
después de borrar se cambia algo de lo mismo (por ejemplo, una nota tras borrar
una columna), el aviso se retira. No cubre «Vaciar el curso» (que hace su
propia copia), borrar un perfil, ni lo que se quita dentro de un elemento (un
objetivo de un programa, un criterio de una rúbrica). Pasado el aviso, la
vuelta atrás es restaurar una copia en Configuración › Datos y copias.
La versión de la aplicación y los créditos están al pie de Configuración.
Así, por ejemplo, las Actas están en «Documentos → Actas» y la Distribución de
aula en «En clase → Distribución de aula». Cada grupo se pliega y despliega
pulsando su cabecera, y la barra entera se estrecha con la flecha de arriba. En
ventanas estrechas (portátil pequeño, media pantalla) la barra se queda sola en
iconos; la flecha la abre por encima del contenido y se cierra al elegir una
sección, con Escape o pulsando fuera. Las ventanas emergentes se cierran con
Escape.

=== PANTALLAS (dónde está cada una: ver CÓMO SE NAVEGA) ===

[dashboard] INICIO
Dice «qué toca ahora». Arriba, el saludo con un resumen (clases de hoy, tareas
pendientes, alumnos con avisos). Debajo, la tarjeta «TU JORNADA»: las clases
del día en una línea de tiempo (las pasadas, atenuadas; la de ahora, marcada)
con la etiqueta «Ahora» o «Siguiente, a las 11:00». Si hoy ya no quedan
clases, enseña el próximo día lectivo («Mañana · lunes 12» o «Próximo día
lectivo»). «Ver la semana» lleva a la Agenda. En la misma tarjeta, cuatro
ATAJOS: «Pasar lista» (Asistencia), «Añadir nota» (Cuaderno), «Evaluar» (la
portada de Evaluar) y «Nueva tarea»; en Educación Física, también «Observar en
la pista». Más abajo, tres columnas: Tareas (se marcan y se añaden desde
aquí), Próximos eventos y «Necesitan atención»; en EF,
además, Exentos y lesiones, Próximas sesiones y Pruebas físicas.
«NECESITAN ATENCIÓN» es el RADAR del alumnado: quien, en las últimas 4 semanas,
tiene una media por debajo de 5, ha bajado un punto o más, lleva dos faltas sin
justificar o más, cuatro anotaciones negativas, va dos puntos por debajo de su
clase o tiene una competencia en nivel 1, con el motivo escrito y lo más grave
arriba; después, quien tiene un aviso escrito a mano en su ficha. Al pulsar un
alumno se abre su ficha. Debajo, en una línea, quién va especialmente bien
(media de 8, subida de un punto o racha de buena actitud). Lo calcula la
aplicación con reglas, sin IA. El mismo radar sale en Mis clases: cada tarjeta
de clase dice cuántos necesitan atención y cuántos van especialmente bien, y
dentro de una clase, «Radar de la clase» los lista encima del alumnado.
«TU SEMANA» (entre «Tu jornada» y las columnas, si hay algo que enseñar): las
sesiones con fecha de esta semana, las entregas, reuniones y eventos, y las
sesiones de la semana anterior que no se marcaron como completadas. El lunes
y el fin de semana sale abierta (el sábado y el domingo enseña la semana que
viene); el resto de días, en una línea que se abre al pulsarla. Al final,
«Cómo van tus clases»: una minitarjeta por clase con su media, que solo
avisa si hay alumnos por debajo de 5 o si aún no tiene notas.
PRIMEROS PASOS: arriba del Inicio hay una guía con 5 pasos que se marcan solos
al hacerlos: 1) crear la primera clase con su alumnado, 2) añadir el horario
(mejor escaneándolo en la Agenda), 3) decidir cómo se evalúa (categorías del
Cuaderno), 4) pasar lista por primera vez y 5) conectar la IA (opcional). Cada
paso tiene un botón que lleva a la pantalla. La guía sale plegada en una sola
línea (progreso, paso siguiente y su botón) y se despliega pulsándola o con la
flecha de la esquina; desaparece sola al completar los pasos obligatorios. Si el perfil está vacío,
la guía ocupa el Inicio y ofrece además «Cargar datos de ejemplo» (datos
ficticios para trastear sin miedo).

[classes] MIS CLASES
El punto de partida de todo. Con varias clases, se entra por una PORTADA de
tarjetas agrupadas en Primaria, ESO y otras clases: cada tarjeta lleva el
color, la asignatura, cuántos alumnos tiene, cuántos tienen avisos y la media
de la clase. Al pulsar una se ve su alumnado; «Todas las clases» vuelve a la
portada. Con una sola clase se entra directamente en ella. En «Nueva clase» hay también «Crear varios
grupos», para quien da la misma asignatura a muchos grupos: se eligen la etapa, los cursos, las letras
(«A, B, C» o «A-D») y una asignatura, se ve la lista antes de crear y los grupos que ya existen no se
duplican; después se entra en cada clase para pegar su listado. Se crea una clase con nombre, aula y color; se
puede marcar como tutoría. Se eligen ETAPA Y CURSO (Primaria 1º-6º o ESO 1º-4º,
obligatorios) y aparecen las asignaturas de ese curso tal y como las llama el
currículo de la comunidad del perfil: se marcan las que se dan (una o varias).
Las que no están en la lista (Religión, Tutoría…) se añaden aparte con
«Añadir» y se trabajan en modo libre, sin currículo oficial. En 4º de ESO con
Matemáticas se pide la opción A o B. El lápiz junto al nombre de la clase
(«Editar clase») abre el mismo formulario para cambiar cualquier dato.
Dentro de cada clase se
añaden los alumnos uno a uno, o de golpe con el botón «Importar CSV»: se pega la
lista, una fila por alumno. Vale una columna de nombres, las columnas copiadas
de una hoja de cálculo o «Apellidos, Nombre», como en los listados oficiales
(entra como «Nombre Apellidos»); el correo es opcional y la primera fila puede
ser la cabecera. Al eliminar a un alumno se borran también sus notas, sus
evaluaciones, su asistencia y sus informes. De cada alumno se guardan
avisos (por ejemplo «faltas reiteradas») y anotaciones del docente, que luego
aparecen en los informes y en el asistente del cuaderno.
FICHA DEL ALUMNO: al pulsar un alumno se abre su ficha, que empieza por «LO MÁS
RELEVANTE»: a un lado «Lo positivo» y al otro «Necesita atención», con lo más
importante de sus notas del cuaderno (media por asignatura, si sube o baja, si
va por encima o por debajo de la clase, la mejor nota, las notas por debajo de
5 y lo que la clase ya tiene calificado y él no), de su asistencia (faltas sin
justificar, retrasos, asistencia completa), de sus anotaciones de actitud y
trabajo diario (las que suman y las que restan, también las de «En la pista»
de EF, y su racha) y de las competencias clave de sus evaluaciones con rúbricas
y dianas (en cuáles destaca y cuáles tiene que mejorar). Arriba se elige el
periodo: «Últimas 4 semanas» (de entrada), «Este trimestre» o «Todo el curso».
Lo calcula la aplicación con reglas fijas: no usa la IA, no necesita la clave y
nada sale del dispositivo. Como mucho salen cinco cosas a cada lado, las más
importantes primero. Debajo sigue la ficha de siempre para editar.
SIN CLASES NO FUNCIONA CASI NADA: ni notas, ni asistencia, ni actas, ni informes.

[agenda] AGENDA
Dos cosas: el horario semanal (bloques de día, hora de inicio y fin, asignatura,
aula y clase) y el calendario de eventos (entregas, reuniones y eventos, con
urgencia alta/media/baja). Se abre en una PORTADA («Resumen») con dos tarjetas:
«Agenda mensual» (el calendario del mes con los eventos y el calendario escolar;
dice cuál es el próximo evento) y «Horario semanal» (el horario de lunes a
viernes, con cuántas clases hay a la semana); cada una lleva a su vista, y las
pestañas «Resumen», «Mensual» y «Semanal» de arriba permiten volver. La vista
SEMANAL es una cuadrícula con la hora en vertical: va desde las 8:00 hasta la hora
de la última clase (también las de la tarde, o antes de las 8 si hace falta), cada
bloque está a su hora y mide lo que dura (un patio de media hora, la mitad de una
clase de una hora), y los que coinciden en el tiempo salen lado a lado; encima de
cada día van sus eventos. Pulsando un bloque se edita. PARA MOVER UN BLOQUE se
arrastra a otro día o a otra hora (de 5 en 5 minutos, sin cambiar lo que dura; en
la tablet, desde el asa de puntos de su esquina para no impedir desplazar la
pantalla); con el teclado, Alt y las flechas (con Mayús, de 15 en 15 minutos). Los
bloques de apoyo de PT y AL no se mueven aquí: se cambian en su grupo. Arriba,
«+ Nuevo evento» y el menú «Horario», con «Escanear horario», «Nuevo bloque» y
«Borrar horario». En «Escanear horario»: se sube el horario del
centro —una foto, un PDF o una hoja de cálculo (Excel, CSV)— y la IA copia
la tabla celda a celda; la propia aplicación calcula el día y la hora de cada
sesión por su posición, así que las celdas vacías o el recreo no descolocan
nada. Antes de añadir, se muestra la semana tal como quedará: pulsando una
sesión se quita si no es tuya. Si ya había horario, se puede marcar
«Sustituir mi horario actual» para que el escaneado lo reemplace en vez de
sumarse. Consejo: una foto recta y nítida, o mejor el Excel del centro, da el
mejor resultado.
Para empezar de cero, «Borrar horario» (en el menú «Horario») quita todas las sesiones del horario semanal tras pedir
confirmación; los eventos del calendario no se tocan.
CALENDARIO ESCOLAR: con un perfil de la Comunitat Valenciana, Cataluña,
Madrid o Andalucía, la vista mensual sombrea los días no lectivos de la comunidad y pinta
las vacaciones (Navidad, Semana Santa o Pascua) como una franja. La vista semanal
sigue el mismo calendario: en vacaciones, en un día no lectivo o fuera del curso
no salen las clases de ese día, y su cabecera dice por qué; «Ver el horario de
esos días» las enseña atenuadas, para consultar o cambiar el horario. El día
elegido en el mes abre su semana, y al pasar de semana el mes la sigue. Un
festivo local apuntado como evento no quita las clases de ese día. Al pulsar un
día se ve su nombre, y también el primer y el último día de clase de Primaria y
de la ESO. Debajo del mes sale de qué norma sale. Los festivos locales dependen
del municipio: se añaden como un evento. No se guarda entre los eventos del
docente, así que no se puede borrar ni se mezcla con ellos. La app lo descarga
de aulapro.app al abrirse (solo descarga, sin enviar datos) y sin conexión usa
el último guardado. Si aún no está el del curso que se mira, lo dice. En
Andalucía el calendario lo aprueba cada provincia: se elige la provincia en
Configuración › Perfil (o al crear el perfil) y la Agenda pinta el de esa
provincia, con su Día de la Comunidad Educativa, sus días no lectivos
provinciales y, en Málaga, la Semana Blanca; sin provincia, la Agenda la pide.
El de Jaén todavía no está. Para el resto de comunidades todavía no hay
calendario.
TODO LO QUE TIENE FECHA: en «Mensual» y «Semanal», la fila «También se ve:»
enciende o apaga las capas Sesiones, Cuaderno (las columnas con fecha),
Reuniones y formaciones y, en Educación Física, Pruebas físicas. En el mes,
cada día lleva una marca cuadrada por capa (los eventos son redondos) y, al
tocar el día, la lista de sus apuntes con su clase; en la semana salen en la
cabecera de cada día. Son de solo lectura: cada apunte abre su pantalla, ya en
su clase, y lo apagado se recuerda en el dispositivo. El desplegable «Clase»
deja ver solo lo de una clase (lo que no es de ninguna clase, como un
claustro, tampoco se ve entonces; el calendario escolar sí). Al crear o editar
un evento se puede elegir «Clase (opcional)»: el evento toma el color de la
clase. Al crear un evento de tipo «Entrega» con clase se puede marcar «Crear
también la columna en el cuaderno» y elegir la categoría: la columna nace con
el nombre y la fecha del evento. Nada de esto usa IA ni sale del dispositivo.

[notebook] CUADERNO DE NOTAS
Tiene TRES PESTAÑAS arriba:
1. «Calificaciones»: se eligen la clase y la asignatura, se definen las
   categorías con su peso (por ejemplo Exámenes 60%, Tareas 30%, Participación
   10%; deben sumar 100% por asignatura), y dentro de cada categoría se añaden
   pruebas («Examen T1», «Cuaderno»). Se escriben notas de 0 a 10 en la rejilla
   y la media ponderada se calcula sola, con la media del grupo abajo. Se
   exporta a Excel.
   COMO UNA HOJA DE CÁLCULO: Intro y flecha abajo pasan al alumno siguiente,
   flecha arriba al anterior y las flechas a los lados, a la actividad vecina;
   al añadir una actividad el cursor queda en su primera celda. PEGAR NOTAS: en
   Excel, Google Sheets o LibreOffice se copian los nombres con su columna de
   notas (o varias seguidas) y se pegan en la columna de la actividad. Cada nota
   va al alumno que se llama así, aunque la hoja esté en otro orden o escrita de
   otra forma («Apellidos, Nombre», sin tildes, en mayúsculas, sin el segundo
   apellido; también el número de lista, si el alumnado de la app lo lleva
   delante del nombre). Antes de poner nada
   sale una vista previa con lo que es nuevo, lo que cambia una nota que ya
   estaba y lo que no entra. Una fila que no se parece a nadie de la clase, o
   que se parece igual a dos, no se coloca: sale aparte y se elige a quién va;
   un nombre que solo se parece (una errata, el nombre de pila) se marca con ≈
   y hay que confirmarlo. Sin nombres, las notas se colocan en el orden de la
   lista y hay que confirmar que la hoja está en ese orden. Vale la coma o
   el punto decimal; lo que no es una nota de 0 a 10 («NP», «11») no entra, y
   una celda vacía de la hoja no borra la nota que ya estaba. IMPORTAR NOTAS
   DE UN ARCHIVO: el botón «Importar notas» de la barra del cuaderno abre una
   ventana donde se suelta o se elige un Excel (.xlsx, .xls), una hoja de
   LibreOffice (.ods) o un CSV; en el ordenador también se puede arrastrar el
   archivo directamente sobre el cuaderno, sin abrir la ventana. Si el archivo
   tiene varias hojas, se elige cuál; después, a qué actividad va cada columna
   de notas (una que ya existe, que se propone si se llama igual, una actividad
   nueva con el título de la columna o «No importar»). Luego sale la misma
   vista previa que al pegar: cada nota va al alumno que se llama así y no se
   pone nada hasta aceptar. El archivo se lee en el dispositivo y no se envía a
   ningún sitio. Al pulsar el
   NOMBRE DE UNA ACTIVIDAD se abre su menú: «Calificar esta actividad» (la
   lista del alumnado con una casilla grande para cada nota, pensada para
   tableta y móvil, donde se abre sola al añadir una actividad; «Siguiente» en
   el teclado o el botón de flecha pasan al alumno de debajo), «Poner una nota
   a quien no tiene» (no toca las notas que ya están) y «Editar o eliminar
   esta actividad». Tras pegar o rellenar hay diez segundos para «Deshacer»
   (también Ctrl+Z). Al empezar el cuaderno de una asignatura se ofrecen
   categorías según la materia (las cuatro destrezas en una lengua
   extranjera, interpretación, escucha y creación en Música, creaciones,
   proceso y análisis en Plástica, los tres componentes en Educación Física),
   además de la configuración típica y «Crear a mi manera»: son un punto de
   partida y se cambian después.
   POR EVALUACIONES: junto a la clase está el selector «1.ª · 2.ª · 3.ª ·
   Curso», con las fechas al lado. De partida van de septiembre a diciembre,
   de enero a marzo y de abril en adelante; se cambian pulsando las fechas,
   las evaluaciones vecinas se ajustan solas y se recuerdan en el dispositivo.
   Es el mismo selector de Actas: lo elegido en una pantalla vale en la otra,
   y la evaluación de hoy lleva un punto. En una evaluación se ven y cuentan
   solo las actividades de sus fechas, y «Trabajo diario y actitud» se calcula
   con las anotaciones de esas fechas. Cada actividad cuenta en la evaluación
   de su fecha: al añadirla se propone un día de la evaluación que se está
   viendo y bajo la fecha se lee dónde cuenta; cambiar la fecha la cambia de
   evaluación, y sin fecha sale en todas. «Curso» enseña la nota de cada
   evaluación y la final de cada alumno. La final sale con una de dos reglas,
   por clase y asignatura: «Evaluación continua» (todas las notas del curso
   juntas; es lo que sale si no se elige nada) o «Media de las evaluaciones»,
   con el peso de cada una (iguales de partida); «Usar esta regla en todas
   mis clases» la copia a las demás. Una evaluación sin notas todavía no resta
   y la final se marca como provisional. El peso de cada categoría vale para
   todo el curso; lo que cuenta cada nota dentro de su categoría se reparte
   entre las de su evaluación. Una rúbrica, una diana o una escala de registro
   tiene una columna por evaluación: usarla en el segundo trimestre no cambia
   la nota del primero. «Exportar a Excel» descarga un Excel de verdad (.xlsx),
   que se abre igual en Excel (Windows y Mac), Google Sheets, Numbers, LibreOffice
   y el móvil: arriba, la clase, la asignatura, la evaluación con sus fechas y el
   día; una fila por alumno y una columna por actividad, con su categoría, su
   fecha y su peso debajo del nombre; después, las partes del bloque de trabajo
   diario y actitud, la media de cada categoría y del bloque y la nota de la
   evaluación, y la media del grupo al final. Las notas son números (se pueden
   sumar y ordenar): las de las actividades, como se escribieron, y las medias
   y la nota, con un decimal, las mismas que en el cuaderno; las fechas son
   fechas. La cabecera queda fija, el filtro va en la fila de los nombres y
   se imprime apaisado.
   En «Curso» salen varias hojas: «Resumen» (la nota de cada evaluación y la
   final, con la regla elegida), una por evaluación y, con evaluación continua,
   «Todo el curso», de donde sale la final. Las cuentas son las del cuaderno.
2. «Por competencias»: la clase entera con el currículo de la comunidad del
   perfil. Se eligen la clase y la asignatura (solo las que tienen materia
   oficial) y sale una tabla con un alumno por fila, una columna por
   competencia específica (CE1, CE2…; al pasar el ratón por la cabecera se lee
   entera) y la nota del área por competencias. Debajo, cada competencia con
   su texto y el decreto del que sale. Las notas salen de las rúbricas y dianas
   con criterios oficiales marcados, como en la Diana competencial (que tiene
   el detalle de cada alumno criterio a criterio), y no cambian la nota de
   «Calificaciones». Se exporta a Excel (.xlsx). La clase necesita etapa y
   curso. Lleva el mismo selector «1.ª · 2.ª · 3.ª · Curso»: la tabla y el
   Excel son de la evaluación elegida; sin notas en ella lo dice y ofrece «Ver todo el curso».
3. «✨ Consulta IA»: el asistente pedagógico que SÍ VE LOS DATOS del docente
   (clases, medias, asistencia, evaluaciones, agenda). Ahí es donde se pregunta
   «¿cómo va Alumno 1?», «¿quién va justo en 2ºB?» o «proponme refuerzo». Se puede
   acotar a una clase o desactivar el acceso a los datos.
Bloque «Trabajo diario y actitud»: en cuanto se hace alguna anotación del
aula (desde En clase → Anotar actitud, o desde la Distribución de aula), el
cuaderno añade este bloque, que pesa
un PORCENTAJE de la nota final, como las categorías: un 10% si no se cambia.
Lo normal es que las categorías y el bloque sumen 100% (por ejemplo, Pruebas
40%, Tareas 40% y el bloque 20%). Si las categorías ya suman 100% y el bloque
va aparte, la nota final se reparte igual: el bloque se queda con su % y las
categorías, en proporción, con el resto. Tiene tres partes que ponderan
un 33,33% cada una: Tareas, Comportamiento y Participación. Cada parte es una
nota de 0 a 10: se parte de 10 en Tareas y Comportamiento y de 5 en
Participación (que solo suma), y cada anotación suma o resta 0,5. En la
tabla se ven como columnas de solo lectura (con −/+ de cada alumno) y la
«Nota» del bloque. Todo se ajusta pulsando el botón del bloque junto a las
categorías o su cabecera en la tabla: si cuenta o no en la nota, su peso en
la nota final (del 1% al 50%), el peso de cada parte (deben sumar 100%), la nota de
partida de cada parte y lo que suma o resta cada anotación. El aviso de «los pesos
suman…» solo sale si ni las categorías solas ni las categorías con el bloque
suman 100%. Cuenta también en informes, actas (donde cada columna aparece
con lo que pesa de verdad en la nota), el inicio y la IA.

[attendance] ASISTENCIA
SUGERENCIAS EN EL MOMENTO: en algunas pantallas sale, justo después de hacer
algo, un recuadro azul con una bombilla que dice qué pasa y por qué, propone
una sola cosa y se cierra con la X; cerrado o atendido, no vuelve a salir. Hay
tres: aquí, en Asistencia, si un alumno lleva tres faltas seguidas sin
justificar («Añadir aviso a su ficha» deja el aviso en su ficha de Mis clases);
en el Cuaderno, si a una actividad que casi toda la clase tiene calificada le
falta la nota de alguien (dice de quién); y al guardar una situación de
aprendizaje, pasar sus sesiones a Sesiones.
Pasar lista por clase y día. Al entrar se abre la clase que toca según el
horario (la que está en marcha o la que empieza en los próximos 10 minutos;
si no, la última con la que se trabajó); se cambia arriba. Cuatro botones con su nombre escrito: Presente, Falta, Retraso y
Justificada (en el móvil, solo el icono); pulsar el nombre del alumno va
cambiando el estado; volver a pulsar el botón del estado marcado lo quita (el alumno
queda sin marcar). Hay botón de «Todos presentes» para marcar la clase entera de
golpe. El porcentaje de asistencia cuenta el retraso y la falta justificada como
asistencia. En «Resumen», «Exportar a Excel» descarga un .xlsx con dos hojas:
el resumen de cada alumno (días de cada estado y porcentaje) y un día por
columna con la letra de su estado.

[seating] DISTRIBUCIÓN DE AULA
Grupos cooperativos por mesas. Arriba hay UNA SOLA BARRA con: el selector de
clase, la rotación de roles (flechas ↺ y ↻ a los lados de «Roles como se
formaron los grupos» o «Rotada N veces»), un indicador («Todos sentados» o
«N sin mesa»), el botón «Mesas y roles» y el botón «✨ Repartir con IA».
- «Mesas y roles» abre una ventana para decidir cuántas mesas hay y cuántos
  alumnos caben en cada una (por defecto, 5 mesas de 4) y para renombrar los
  roles cooperativos (Portavoz, Secretario/a, Responsable del material,
  Responsable del tiempo) y su responsabilidad.
- «✨ Repartir con IA» abre una ventana donde se escriben, si se quiere,
  aspectos a tener en cuenta («Alumno 1 y Alumno 2 no deben ir juntos») y se pulsa
  «Generar grupos con IA». La IA reparte al alumnado real en mesas EQUILIBRADAS
  y MULTINIVEL usando la media ponderada, la asistencia y los avisos de cada
  alumno, sin inventar ninguno. Sustituye la distribución que hubiera.
- Cada mesa se dibuja con los asientos numerados y, debajo, la lista de
  asientos con el nombre y el rol de cada alumno. La FORMA DE LAS MESAS se
  elige en «Mesas y roles»: «Mesas cooperativas» (piezas curvas alrededor
  de un centro, como un semicírculo) o «Mesas cuadradas» (pupitres juntos en
  dos filas, unos frente a otros). Solo cambia el dibujo, también en el PDF.
- Sentar a mano: si hay alumnos sin mesa aparece abajo la bandeja
  «Sin mesa asignada». Se ARRASTRA un alumno hasta un asiento (en la lista o en el
  dibujo), o se toca el alumno y después «Sentar aquí». También se puede
  arrastrar a un alumno de un asiento a otro (si estaba ocupado, se
  intercambian) o devolverlo a la bandeja. Para quitar a alguien de su asiento
  se usa la × de su fila. Con todo el alumnado sentado la bandeja desaparece.
  La bandeja se puede «Plegar» para que no tape las mesas, y su botón
  «Sentar por orden de lista» sienta a todos los que faltan en los asientos
  libres, mesa a mesa.
- Las flechas de rotación cambian los roles dentro de cada mesa cada semana
  sin cambiar quién se sienta con quién; la otra flecha deshace la rotación.
- ANOTACIONES DEL AULA (lo más rápido es En clase → Anotar actitud, sin
  sentar a nadie): cada alumno sentado tiene a la derecha de su fila un
  banderín. Al tocarlo se abre «Anotar a …» con cinco botones de un toque:
  «Sin tarea», «Sin material», «Mal comportamiento», «Buen comportamiento» y
  «Participa» (si la clase tiene varias asignaturas, se elige antes cuál). En
  la fila se ven las anotaciones de hoy (−2, +1) y desde la ventana se puede
  quitar una hecha por error. Cuentan solas en el CUADERNO DE NOTAS, en el
  bloque «Trabajo diario y actitud» (ver Cuaderno de notas): «Sin tarea» en
  Tareas; «Sin material», «Mal/Buen comportamiento» en Comportamiento;
  «Participa» en Participación.
Se exporta a PDF (el plano visual) y a Word (el listado por mesas), con los
botones de arriba a la derecha.

[enclase] EN CLASE (RESUMEN)
La portada del apartado En clase. Arriba, si el horario lo dice, la clase que
toca ahora (o la siguiente de hoy) con sus botones: «Pasar lista», «Anotar
actitud» y, si esa clase tiene una sesión preparada para hoy, «Dar la clase»
(ver Pizarra y herramientas). Debajo, cuatro tarjetas grandes: Anotar actitud, Distribución de
aula y Pizarra y herramientas (Aula Live).

[actitud] ANOTAR ACTITUD
La forma rápida de anotar el trabajo diario y la actitud: toda la clase en
una lista y, en cada fila, un botón por anotación: «Participa», «Buen
comportamiento», «Mal comportamiento», «Sin tarea» y «Sin material» (en
Educación Física, las de la pista). Un toque, una anotación; no hace falta
sentar antes a nadie. Se abre en la clase que toca según el horario o, sin
clase en ese momento, en la última con la que se trabajó.
- Arriba, el selector de clase y, si la clase tiene varias asignaturas, cuál.
- El número sobre cada botón es lo anotado ese día; la flecha de la fila
  deshace la última anotación de ese alumno ese día. A la derecha, la nota del
  bloque sobre 10. Quien tiene falta ese día sale marcado «Falta».
- Se cambia de día con las flechas de la fecha.
- Al anotar suena un pitido corto (sube si suma, baja si resta), sale un «+1»
  o «−1» sobre el botón y el contador rebota. El altavoz de arriba a la
  derecha silencia el sonido; se queda así en ese dispositivo.
- Junto al nombre sale una llama con un número cuando el alumno lleva dos o más
  días de clase seguidos sumando y sin ninguna anotación que reste. Solo
  cuentan los días en que se anotó a alguien de esa clase.
- Cuenta en el bloque «Trabajo diario y actitud» del CUADERNO DE NOTAS (ver
  Cuaderno de notas), igual que lo anotado desde la Distribución de aula.
  «Ajustar en el cuaderno» lleva a cambiar cuánto pesa y cuánto vale cada
  anotación.
- Se llega también desde el atajo «Anotar actitud» del Inicio y desde el
  botón «Anotar» junto al bloque en el Cuaderno (abre esa misma clase).
- REGISTRO DE ANOTACIONES DE CADA ALUMNO: tras cada anotación sale abajo una
  franja con «Añadir el motivo» para escribir por qué se anota (opcional,
  una frase corta, p. ej. «No ha traído los ejercicios de la página 45»).
  Tocar el nombre de un alumno abre su registro: todo lo anotado, día a día,
  con la hora (las anotadas ese mismo día), si suma o resta, en qué parte
  del bloque cuenta y el motivo. Se filtra por evaluación (o todo el curso) y
  por si suma o resta; desde ahí se añade o se cambia el motivo, se quita una
  anotación (con «Deshacer») y «Descargar en Excel» baja el registro en una
  hoja. El mismo registro está en la ficha del alumno (Mis clases), plegado
  bajo «Registro de anotaciones», e incluye lo anotado desde la Distribución
  de aula y desde la pista de Educación Física. El motivo se queda en el
  dispositivo: no va a la IA ni sale en los informes.

=== EVALUAR Y DOCUMENTOS ===

[documentos] DOCUMENTOS (RESUMEN)
La portada del apartado Documentos: cuatro tarjetas grandes, una por pantalla
(Informes, Actas, Situaciones de aprendizaje y Recursos), con para qué sirve
cada una y cuánto hay hecho (informes redactados, clases con notas,
situaciones y recursos guardados). Al pulsar una, se abre. Arriba a la derecha hay un
En la versión web los PDF se crean con el diálogo de imprimir del navegador («Guardar como PDF»)
y los Word, las hojas de cálculo y las copias se descargan en la carpeta de descargas del navegador.

[evaluar] EVALUAR (RESUMEN)
La portada del apartado Evaluar. Tarjetas grandes: «Evaluar por rúbricas»
(lleva a Rúbricas), «Evaluar por dianas» (lleva a Dianas), «Escalas de registro»
(pulgar arriba o abajo por concepto), «Diana competencial», «Autoevaluaciones» e
«Historial». Debajo, «Cómo va
cada clase»: un gráfico de barras con la nota media de cada rúbrica en una
clase, sobre 10, con una raya en el 5. Pasa solo de una clase a otra cada
pocos segundos, como un carrusel; se para al poner el ratón encima, y se
cambia a mano con las flechas o los puntos. Solo cuenta las evaluaciones con
rúbrica. Si el sistema tiene «reducir movimiento», no pasa solo.
Al final, «COBERTURA DEL CURRÍCULO»: una fila por clase y asignatura con materia
oficial, con una barra y «12 de 20»: cuántos criterios de evaluación oficiales
tienen ya nota de alguna rúbrica o diana que los lleve marcados. Al pulsar la
fila salen los que faltan, con su texto. Solo salen las clases con etapa y
curso. Lleva el selector de evaluación «1.ª · 2.ª · 3.ª · Curso»: con una
evaluación elegida, cada fila dice cuántos criterios se han evaluado en ella y
«+N en otras», y al abrirla salen los evaluados en esta evaluación, los
evaluados solo en otra (con cuál) y los que no se han evaluado en todo el
curso, que son los que quedan por repartir; en «Curso», evaluados y pendientes. Al crear una situación de aprendizaje para una clase que ya tiene
criterios evaluados y otros sin evaluar, sale la casilla «Dar prioridad a lo
que aún no has evaluado en esta clase» (marcada): a la IA le llegan solo los
números de las competencias específicas pendientes, y las elige si encajan con
la idea.

[rubrics] RÚBRICAS
Rúbricas con criterios y niveles de logro (el nivel más alto equivale a un 10 y
el resto reparte proporcionalmente). «Nueva rúbrica» tiene tres pestañas:
«Desde un modelo», «IA» y «Manual». «Desde un modelo» ofrece diez rúbricas ya
escritas, sin IA: exposición oral, expresión escrita, resolución de problemas,
trabajo en equipo, cuaderno del alumno, lectura en voz alta, proyecto,
práctica de laboratorio y, para Educación Física, juego colectivo y expresión
corporal; varias tienen versión de Primaria y de ESO (interruptor arriba).
«Ver los descriptores» las enseña enteras y «Usar y adaptar» abre el editor
relleno para cambiar lo que se quiera, elegir las clases y guardar. Sin clave
de la IA la ventana se abre en «Desde un modelo»; con clave, en «IA».
GUARDAR COMO ARCHIVO Y ABRIR ARCHIVO (rúbricas, dianas y escalas): el icono de
guardar de cada tarjeta descarga el instrumento solo, sin alumnado, clases ni
notas, para pasarlo a otro docente o conservarlo; «Abrir archivo», junto a
«Nueva rúbrica», «Nueva diana» o «Nueva escala», lo abre en el editor para
elegir las clases y guardarlo. No es una copia de los datos ni «Trabajo
compartido», que manda clases enteras con contraseña. Aquí se
evalúa a cada alumno. IMPORTANTE: si la rúbrica declara clase y categoría del
cuaderno, la nota entra sola en el cuaderno en una columna propia; si no las
declara, la evaluación se queda solo en el Historial. Cada criterio de rúbrica
(o ítem de diana) lleva las competencias clave que evalúa (CCL, CP, STEM, CD,
CPSAA, CC, CE, CCEC) y, si la clase tiene currículo oficial, los criterios de
evaluación oficiales, de una o varias asignaturas. Los pone la IA: al generar
la rúbrica o la diana, o con «Marcar con IA» en las hechas a mano, que rellena
solo lo que falte. Se cambian a mano: las competencias clave, pulsando sus
botones; los criterios oficiales, quitándolos o con «Añadir otro criterio» y el
buscador. Arriba se ven las competencias clave y las específicas que trabaja.
Al evaluar, la nota de cada criterio va a sus competencias clave (Diana
competencial) y a sus criterios oficiales. Las rúbricas y dianas que se crean
desde una situación de aprendizaje ya lo traen marcado.
VARIAS CLASES: la misma rúbrica o diana sirve para dos o tres clases sin
duplicarla. En «Clases donde se usa» se marcan de una vez todas las que quieras y
se elige una sola categoría del cuaderno, por su nombre (en cada clase se usa la
que se llama así). Cada clase tiene su propia columna en su cuaderno (la de la
primera conserva la de siempre). Al evaluar solo salen las clases de la rúbrica,
y su tarjeta enseña en cuáles se usa. Quitar una clase no borra la columna que ya
tenía.
EVALUAR A LA CLASE: en la tarjeta de la rúbrica (o de la diana), «Evaluar a la
clase» abre una ventana con la clase que toca ya puesta (se cambia arriba) y el
primer alumno que falta elegido. A la izquierda, la lista de la clase en orden
de lista con quién está evaluado («12 de 25 evaluados»; en el móvil, arriba,
como una tira que se desliza): en verde con su nota quien se evaluó hoy, en
gris con la fecha quien se evaluó otro día y en naranja «sin guardar» quien
tiene niveles marcados y aún no guardados. Se marca el nivel de cada criterio
(pulsar el que ya está marcado lo quita) y «Guardar y siguiente» guarda y pasa
al siguiente sin cerrar la ventana. Si casi toda la clase está en el mismo
nivel, «Poner a todos este nivel» lo deja marcado a quienes faltan, sin guardar
nada; se cambia solo a quien sea una excepción y se pulsa «Guardar todo». Nada
se guarda hasta pulsar Guardar, y lo marcado a un alumno no se pierde al pasar
a otro. Al volver a un alumno evaluado hoy se ve lo que se le marcó y lo que se
cambie corrige esa evaluación; si es otro trabajo distinto, «Es otro trabajo»
guarda una segunda. Si toda la clase ya se evaluó otro día con ese instrumento,
es una vuelta nueva: cuentan las de hoy («0 de 25 evaluados hoy») y lo que se
guarde son evaluaciones nuevas. En las sesiones de Educación Física, «Evaluar»
abre la misma ventana con la clase de la sesión.
DESCARGAR EN PDF: el icono de PDF de cada tarjeta guarda la rúbrica en blanco, en
horizontal, con sus niveles y descriptores y las líneas de alumno, clase, fecha y
nota, para imprimirla y evaluar en papel (abre la ventana de imprimir del navegador).

[dianas] DIANAS
El otro instrumento de evaluación, en su propia pestaña de Evaluar (antes iba
dentro de Rúbricas). Una diana tiene ítems con peso y niveles de logro, y se
evalúa marcando el nivel de cada ítem sobre la diana (sin clave de la IA,
«Nueva diana» se abre en «Manual»), con la misma ventana
«Evaluar a la clase» de las rúbricas (lista de la clase, «Guardar y siguiente»
y «Poner a todos este nivel»). Se crea a mano o con la
IA y, como las rúbricas, lleva competencias clave y criterios oficiales, y su
nota entra en el cuaderno si declara clase y categoría. El icono de PDF de cada
tarjeta guarda la diana en blanco (un sector numerado por ítem, un anillo por
nivel, y la leyenda con los ítems y sus descriptores) para imprimirla.

[registros] ESCALAS DE REGISTRO
Un instrumento rápido, en su pestaña de Evaluar: se elige un concepto concreto (o
varios: «Golpea con la palma», «Entrega a tiempo»…) y, por cada alumno, un PULGAR
ARRIBA (bien hecho) o un PULGAR ABAJO (mejorable); pulsar otra vez el mismo pulgar
lo quita y el pulgar de la cabecera marca «bien hecho» a toda la clase. «Nueva
escala» tiene «Desde un modelo», con seis escalas ya escritas (hábitos de trabajo
en clase, entrega de una tarea, trabajo cooperativo, participación en un debate o
una asamblea, hábitos en la sesión de Educación Física y trabajo con dispositivos):
«Usar y adaptar» rellena el editor. A mano, pide el nombre, los conceptos y las clases donde se usa (una o varias, con
su categoría del cuaderno, como las rúbricas). «Valorar a la clase» enseña a toda la
clase en una tabla, con lo que se valoró la última vez; «Guardar valoración» guarda
una evaluación por alumno. La nota sobre 10 es la proporción de pulgares arriba
entre los conceptos valorados (todo bien hecho, un 10; la mitad, un 5) y, si la
escala declara clase y categoría, entra sola en el cuaderno. Las valoraciones salen
en el Historial. Las escalas se pueden duplicar, editar y eliminar. No sirven para
las autoevaluaciones con el móvil: son del docente. El icono de PDF de cada escala
guarda una hoja por clase, con su alumnado por orden alfabético (o filas en
blanco si no tiene clase) y los dos pulgares por concepto, para valorar en papel. También se pueden crear y
adjuntar desde una sesión de Educación Física.

[evalfoto] EVALUAR POR FOTO
No está disponible por ahora. AulaPro no ofrece ninguna función en la que la IA
proponga la nota de un alumno (ni corregir por foto ni «Evaluar trabajo con IA»
en las rúbricas) mientras se revisa cómo le afecta el Reglamento europeo de
inteligencia artificial. Para evaluar están las rúbricas, las dianas y las
escalas de registro, y la nota la pone siempre el docente.

[diana] DIANA COMPETENCIAL
Perfil visual de competencias clave de un alumno, en forma de diana. La clase
viene puesta (la que toca o la última usada) y se elige al alumno. Lleva el
selector «1.ª · 2.ª · 3.ª · Curso», el mismo del cuaderno y las actas: se abre
en la evaluación de hoy, «Rellenar desde evaluaciones» cuenta las rúbricas,
dianas y escalas de las fechas de esa evaluación y cada evaluación guarda su
propia Diana; «Curso» es la de todo el curso (las guardadas antes del
23-11-2026 están ahí). Si la de una evaluación está sin guardar, la pantalla
dice en cuáles hay una guardada, con un enlace. Las competencias específicas
y su PDF son de la evaluación elegida, y dicen lo mismo que la segunda página
del acta de ese periodo. Debajo, «Competencias específicas»: por asignatura con currículo
oficial, la nota de cada criterio de evaluación (media de las veces que se ha
evaluado), de cada competencia específica (media de sus criterios) y del área
(media de sus competencias). Sale de las evaluaciones con criterios oficiales
marcados y no cambia la nota del cuaderno. La clase necesita etapa y curso.
Es una tabla por asignatura con lo evaluado: el número de cada competencia
(CE1, CE2…) y de cada criterio y un resumen de su texto (al pasar el ratón, o
al tocarlo en el móvil, se lee entero). Debajo, «Faltan por evaluar», solo con
los números. «Exportar PDF» saca en una página las tablas del alumno, solo con
los números y las notas, lo que falta y el decreto del que salen.
Debajo de cada competencia específica pone con qué competencias clave la
conecta el decreto («Competencias clave: STEM, CD, CPSAA»). Por esa conexión,
«Rellenar desde evaluaciones» lleva también su nota a la Diana: cada sector es
la media de las competencias clave marcadas en las rúbricas y dianas (de 1 a 4)
y de las competencias específicas conectadas con él (su nota sobre 10 pasa a la
escala de 1 a 4: un 7,5 es un 3). El descriptor de cada sector dice de dónde
sale («Matemáticas CE2 10/10»). La conexión la dice el decreto: en el estatal,
en Madrid y en Andalucía, con los descriptores del perfil de salida; en la Comunitat
Valenciana, con su tabla de conexiones. Cataluña no la publica, y en Madrid
Primaria solo está en parte de las áreas: esas competencias no llegan a la
Diana por este camino. «Redactar descriptores con IA» escribe el descriptor de
los sectores que ya tienen un nivel calculado de las evaluaciones, citando de
dónde sale; la IA no propone ni cambia ningún nivel, y los sectores sin datos
los marca el docente.

[reports] INFORMES
Informes para las familias, con o sin IA. No hace falta la clave. Al elegir un
alumno sin informe salen «Informe de seguimiento», «Escribir a mano» y, con
clave, «Generar informe».
«INFORME DE SEGUIMIENTO»: crea al instante, con reglas fijas y sin IA, una
hoja con las calificaciones de cada asignatura por categoría, la asistencia,
las competencias clave (su valoración la fija la media de las evaluaciones con
rúbricas y dianas) y hasta cinco frases a cada lado de «Lo positivo» y «A
mejorar», escritas para la familia, sin siglas y sin comparar con el resto de
la clase, más «Observaciones del docente» y un texto de presentación opcional.
Se revisa y se cambia antes de guardar: se editan o quitan frases, se añaden
otras, se escribe un comentario por competencia y se desmarcan las partes que
no se quieran entregar. Debajo de cada frase se ve de qué dato sale; eso no se
entrega nunca. «Informes de seguimiento de la clase» los crea de una vez para
todo el alumnado que aún no tiene informe en esa evaluación, sin pisar los que
ya había, con «Deshacer». También se abre desde la ficha del alumno, debajo de
«Lo más relevante». Nada del informe de seguimiento sale del dispositivo.
«ESCRIBIR A MANO»: para redactar uno sin IA ni reglas.
CON IA (opcional): «Generar informe» redacta el informe competencial a partir
de las evaluaciones, las notas del cuaderno y la asistencia REALES del alumno,
citando las competencias clave LOMLOE; si no tiene datos, la IA se niega a
inventarlo. En un informe de seguimiento, «Redactar el texto con IA» añade
solo el párrafo y los comentarios de las competencias. La IA no valora al
alumno: la valoración de cada competencia la fija su nota, y una competencia
sin nota no sale en la tabla. Si la clase tiene currículo oficial y hay
rúbricas o dianas con criterios oficiales evaluados, a la IA le llegan también
las competencias específicas del alumno, con su texto del decreto y su nota,
y el pie del informe cita ese decreto.
POR EVALUACIÓN: el informe cuenta las notas, la asistencia, las anotaciones y
las evaluaciones de la evaluación elegida con el selector «1.ª · 2.ª · 3.ª ·
Curso», el mismo del cuaderno y del acta; en «Final de curso» lleva la nota de
cada evaluación y la final. Si los datos cambian después de guardar, avisa y
«Actualizar los datos» lo pone al día sin perder lo escrito. Sale en PDF, Word
y texto, de un alumno o de toda la clase.
«DE LA ASIGNATURA» (pestaña de arriba): un párrafo corto para la familia por
asignatura, sin competencias clave, sin códigos y sin nota: lo que ha ido bien
y, solo si hace falta, lo que tiene que mejorar, con una propuesta concreta. Se
elige una asignatura de la clase o «Todas» (un párrafo por cada una). Sale de
las notas del cuaderno de esa asignatura (cada categoría y cada actividad), los
criterios de sus rúbricas, dianas y escalas con su nivel, cuántas anotaciones
de clase tiene de cada tipo (nunca el motivo), la asistencia y, en Educación
Física, si ha mejorado su marca en las pruebas físicas. «Crear por reglas» lo
hace al instante y sin IA; «Redactar con IA» lo redacta con más naturalidad a
partir de los mismos hechos y de lo trabajado en clase (sesiones y situaciones
de aprendizaje), que usa solo para concretar, sin enumerarlo. Qué está bien y
qué hay que reforzar lo deciden las reglas; la IA solo lo escribe. Se revisa
antes de guardar, «De dónde sale» enseña los datos de partida, y «Crear los de
la clase» o «Redactar con IA los que faltan» lo hacen para todo el alumnado.
Va aparte del informe de seguimiento: un alumno puede tener los dos.

[records] ACTAS
El acta oficial de calificaciones de una clase, con una columna por categoría y
la media, lista para imprimir o firmar. Sale en PDF horizontal. Se genera con
las notas que ya están en el cuaderno. Cada evaluación (1ª, 2ª, 3ª) cuenta solo
las notas y las evaluaciones de sus fechas, que se ven junto al selector y se
pueden cambiar si el centro cierra la evaluación otro día (de partida, de
septiembre a diciembre, de enero a marzo y de abril en adelante; al cambiar
las de una, las vecinas se ajustan para no dejar días en medio); «Final de
curso» cuenta todo el curso. El bloque de trabajo diario y actitud también va
por esas fechas. El selector de evaluación es el mismo del Cuaderno: lo
elegido en una pantalla vale en la otra. El acta de «Final de curso» usa la
regla de la nota final elegida en «Curso» del cuaderno (evaluación continua o
media de las evaluaciones) y lo dice en el documento; con la media de las
evaluaciones enseña una columna por evaluación con su peso. Una rúbrica, una
diana o una escala usada en dos trimestres tiene una columna en cada uno.
«Datos en Excel» descarga los números del acta en un .xlsx (una hoja con el
desglose, la nota y la calificación, y otras con las competencias clave y las
específicas si el acta las enseña), con los mismos números que el documento.

[selfassess] AUTOEVALUACIONES
Lo que han respondido los alumnos desde el móvil en Actividades con móviles, en las antiguas apps. En la versión web no
salen en el menú: quien ya tuviera alguna la abre con «Autoevaluaciones», en Evaluar › Historial. El
docente decide si cada sesión pasa al Historial o se descarta: lo que dice un
alumno de sí mismo no es una calificación suya, así que nunca entra en el
cuaderno.

[history] HISTORIAL
Todas las evaluaciones hechas con rúbricas y dianas, con filtros por clase,
alumno e instrumento, y buscador. Al abrir una fila, «Eliminar esta evaluación»
quita una equivocada: deja de contar en las medias y en las competencias, y en
el cuaderno su nota pasa a ser la de la evaluación anterior con ese instrumento
o se queda vacía (el cuaderno solo cambia si la eliminada era la más reciente).
Tras eliminarla, el aviso «Deshacer» la devuelve durante diez segundos.
«Corregir», al lado, abre la ventana del instrumento con lo marcado: al guardar
se actualiza esa misma evaluación (misma fecha, no se crea otra) y, si es la
más reciente del alumno con ese instrumento, cambia también su nota en el
cuaderno. Vale para rúbricas, dianas y escalas de registro; no para las
autoevaluaciones ni si el instrumento se eliminó. Al volver a evaluar el mismo
día a un alumno desde «Evaluar a la clase», lo que se cambie corrige la
evaluación de ese día (o «Es otro trabajo» guarda otra); en otro día es
siempre otra evaluación, salvo con «Corregir la del…». Si al guardar
quedan criterios o ítems sin marcar, la app avisa: no cuentan como 0, la nota
se calcula solo con lo marcado.

=== DOCUMENTOS: SITUACIONES DE APRENDIZAJE Y RECURSOS ===

[learning-situations] SITUACIONES DE APRENDIZAJE
Está en «Documentos → Situaciones de aprendizaje». Tiene tres vistas:
- BIBLIOTECA (al entrar): las SdA guardadas como tarjetas (con el color de la
  clase, título, resumen, áreas, nº de sesiones y fecha), con botones para PDF,
  Word y eliminar. Se abre una pulsando la tarjeta. Botón «Nueva situación de
  aprendizaje». Por defecto van AGRUPADAS POR CLASE (un bloque por clase, en el
  orden de Mis Clases, ordenadas por nº de SdA; las que no tienen clase, al
  final en «Sin clase»). «Agrupar por» permite cambiar a Área (una SdA de
  varias áreas sale en cada una, marcada «Compartida») o a Nada. Debajo hay
  un filtro de ÁREA («Todas» o una concreta) y arriba un BUSCADOR por título o
  idea. Cada bloque se pliega pulsando su cabecera; la app recuerda la
  agrupación y los bloques plegados.
- CREAR: formulario en dos pasos: «La idea» (qué se quiere trabajar) y «Para
  quién» (clases, nivel, etapa y curso del currículo oficial, áreas, nº de
  sesiones y temporalización). Las CLASES se marcan como fichas y se pueden
  marcar varias: la misma situación sirve a todas (el nivel y las áreas salen
  de la primera, y la SdA sale en el bloque de cada clase). Si alguna clase tiene
  alumnado con avisos, sale la casilla «Tener en cuenta las barreras de
  aprendizaje del alumnado»: sin marcar, no se envía nada; marcada, a la IA le
  llegan solo los avisos, sin nombres (se ven en pantalla) y la SdA concreta
  una medida de inclusión para cada barrera. Si la clase ya tiene etapa y curso, no se
  preguntan: sale un resumen con el decreto que se usará y «Cambiar en la
  clase». Si no los tiene, se eligen aquí y se guardan en la clase al generar.
  Un área sin materia oficial clara pregunta cuál es, y la respuesta se
  recuerda en la clase. En «Más opciones» (plegado) están el nº de la
  SdA, los meses, cómo es el grupo, la metodología habitual y los documentos de
  apoyo (normativa o programación que la IA resume y tiene en cuenta). «Generar
  situación de aprendizaje» tarda cerca de un minuto.
- DOCUMENTO: la SdA se lee como un documento, con el título editable arriba y
  un ÍNDICE a la izquierda (Resumen, Currículo, Sesiones, Metodología,
  Inclusión, Evaluación, Materiales) que salta a cada apartado. Cada texto se
  edita pulsando el lápiz que aparece al pasar el ratón. «Currículo» empieza por
  la cita del decreto del que salen competencias y saberes (la misma cita va en
  el PDF y el Word); se guarda con la SdA. Las competencias clave
  salen como etiquetas (CCL, STEM…); cada área, en una tarjeta plegable con sus
  competencias específicas, criterios y saberes; las sesiones, en una línea de
  tiempo por fases (Activación, Desarrollo, Consolidación, Producto final), cada
  una con un círculo para marcarla como COMPLETADA según se va dando (se guarda
  en el acto si la SdA ya está guardada; arriba sale «X de Y completadas» y la
  tarjeta de la biblioteca cuenta las completadas); la inclusión, en tres niveles.
  CADA SESIÓN EN TRES MOMENTOS: un resumen y, debajo, INICIO (activar lo que
  saben y presentar el reto), DESARROLLO (las actividades principales, de menos a
  más) y CONCLUSIÓN (puesta en común, comprobación y cierre), cada uno con sus
  actividades: nombre, minutos, qué hacen el docente y el alumnado, cómo se
  agrupan y con qué recursos. En EF se llaman ACTIVACIÓN, DESARROLLO y VUELTA A
  LA CALMA. Salen también en el PDF y en el Word, y «Pasar a sesiones» pone cada
  momento en su parte de la sesión (inicio, desarrollo y cierre). Las SdA hechas
  antes del 18-11-2026 que no los traen siguen con su descripción.
  IMÁGENES EN LAS SESIONES: cada sesión puede llevar hasta 12 imágenes. Se
  ARRASTRA una imagen (un archivo o una imagen de una web) sobre la sesión; o se
  pulsa «Añadir imagen» en la sesión y se pega con Ctrl+V en la zona que se
  abre (ya enfocada), o se elige de un archivo con «Elegir imagen» (en el móvil,
  esta es la manera). Un Ctrl+V suelto no vale: como una situación tiene muchas
  sesiones, hay que decir a cuál va. Cada imagen admite un pie de foto y se
  quita con la papelera. Salen en el PDF y en el Word, bajo el texto de su
  sesión; «Pasar a sesiones» las lleva a las sesiones que crea; y viajan dentro
  del archivo cifrado de «Trabajo compartido». Se reducen para que los datos no
  pesen y se quedan en el equipo. Hay que GUARDAR la situación para conservarlas:
  el borrador automático no las incluye. En «Materiales» hay pestañas para generar la
  RÚBRICA (tabla de colores por nivel, «Llevar a Rúbricas»), la DIANA («Llevar
  a Dianas») y una FICHA de ejercicios («Llevar a Recursos»). Arriba: «Ajustar»
  (cambiar los datos y volver a generarla), PDF, Word, «Cartel» (una hoja A4
  sin mucha explicación, con qué vamos a trabajar, las sesiones y el producto
  final: una versión para el alumnado y otra para el docente, con el tema
  visual que elijas) y «Guardar»
  (mientras no se guarda aparece «Sin guardar»).
«Copiar a otras clases» (el icono de copiar de cada tarjeta, o el botón del
documento abierto): para quien da la misma materia a varias clases, por
ejemplo EF a los cuartos de Primaria. Se eligen las clases de destino (salen
marcadas las del mismo curso; las que ya la tienen, avisadas) y cada una
recibe su propia copia, que se puede retocar sin cambiar las demás.

[resources] RECURSOS
Al entrar, una portada con dos tarjetas grandes: «Fichas» (crear fichas,
lecturas, escape rooms y tarjetas, y la biblioteca «Mis fichas»; dice cuántas
hay guardadas) y «Juegos para la clase» (la galería de juegos por áreas; dice
cuántos juegos hay). Debajo, «Últimas fichas»: las tres más recientes, que
llevan a «Fichas» con su panel de acciones abierto. Arriba, las pestañas
«Portada», «Fichas» y «Juegos» pasan de una parte a otra sin perder lo
escrito; cada parte tiene su dirección, así que el botón de atrás del navegador
vuelve a la anterior. Si se dejó una ficha a medias, la portada ofrece
«Continuar», que abre el editor dentro de «Fichas». En «Fichas», con fichas
guardadas, «Ir a Mis fichas» baja a la biblioteca, que va al final de la página.
[recursos-fichas] FICHAS: fichas de trabajo con historia, generadas con la IA a partir de un tema, el
área y el nivel, o hechas sin IA (ver SIN LA CLAVE DE LA IA, más abajo). Para el profesorado de PT y AL, en vez de «Clase» sale
«Adaptada a»: al elegir a un alumno de apoyo se rellenan su nivel y, en «Más
opciones», lo que se le cuenta a la IA (sus apoyos, sus barreras, cómo
aprende y sus objetivos de este trimestre, sin su nombre ni su diagnóstico),
que se puede cambiar antes de crearla. Se elige «el mundo de la historia» (Misión espacial, Selva,
Detectives, Submarina, Superhéroes, La gran final, Jurásico, Piratas, Magia,
Cocina), «Que elija la IA» o «Clásica» (sin historia). Con historia, un
personaje presenta la misión, cada bloque es un paso de la aventura («Misión
1», «Pista 1»…) y al final se gana una insignia con autoevaluación.
Tipos de ejercicio: respuesta abierta, completar, opción múltiple, problema,
tabla, relacionar, colorear, sopa de letras, verdadero o falso, ordenar,
crucigrama y cómic (la sopa, el crucigrama y las figuras los dibuja la propia
aplicación).
CREAR, EN DOS PASOS: 1) «¿Qué quieres crear?», cinco tarjetas grandes (con su icono de color, una explicación y la elegida marcada):
«Ficha de ejercicios», «Comprensión lectora», «Escape room», «Tarjetas» y «Al
instante (sin IA)»; 2)
«¿De qué trata?», con la clase, el área y el curso. Debajo, dos casillas:
«Lectura fácil» (para dislexia) y «Con pictogramas». Lo demás está recogido en
«Personalizar»: número de ejercicios, aspecto, dibujos y cómo es el grupo.
SIN LA CLAVE DE LA IA: Recursos se puede usar sin clave y sin cupo, por dos
caminos. 1) «Empezar en blanco», junto a «Crear ficha»: abre el editor con la
estructura vacía de lo elegido (una ficha con sus tres bloques de menos a
más, un escape room con tres salas y su candado, una comprensión lectora con
el texto por escribir o un mazo de tarjetas); lo escrito en «¿De qué trata?»
queda como título. En el editor, cada bloque tiene «Añadir ejercicio»: se
elige el tipo en el desplegable y entra vacío para escribirlo. En un
ejercicio abierto se le cambia el tipo con el desplegable de su cabecera
(conserva el enunciado, la solución y las líneas que encajan, y pregunta
antes si se va a perder algo), se duplica con «Duplicar», y en las tablas y
los cómics se añaden o se quitan filas, columnas y viñetas. Al final está
«Añadir bloque». Un ejercicio recién añadido y sin escribir no se imprime ni
se proyecta. 2) La tarjeta «Al instante (sin IA)»: cuatro hojas que monta la
aplicación en el dispositivo, sin espera: sopa de letras (de 3 a 16 palabras,
una por línea o separadas por comas), crucigrama (de 2 a 14 palabras, cada
una con su pista detrás de dos puntos), hoja de operaciones (sumas, restas,
multiplicaciones y divisiones; entre qué números, de 6 a 60 operaciones, con
o sin llevadas; en las multiplicaciones el segundo número va del 2 al 10 y
las divisiones son siempre exactas) y fracciones con pizzas (leer, colorear y
unir). Si una palabra no cabe o no tiene pista, la aplicación dice cuál se
queda fuera. La hoja se abre en el editor y se retoca, se guarda y se imprime
como cualquier ficha. «Imprimir el solucionario en una página aparte» (en el
editor; en «Al instante» viene marcada) añade al final del PDF y del Word una
página para el docente con la solución de cada ejercicio; sin marcarla, las
soluciones solo se ven en el editor. Siguen necesitando la clave «Crear
ficha», «Añadir ejercicio con IA», «Rehacer», «Adaptar» y «4 tarjetas más con
IA».
Al crearla se abre el EDITOR: a la izquierda los bloques (título, historia,
explicación, instrucciones, cada misión y sus ejercicios, final); a la derecha
la vista previa A4, igual que se imprime. Cada ejercicio sale en una línea
(su número, su tipo y el principio del enunciado): al tocarlo se abre entero
para editarlo, subirlo, bajarlo, borrarlo o «Rehacerlo» con IA («Más fácil»,
«Más difícil», «Otro distinto», cambiar de tipo o una indicación libre). Al
hacer clic en la hoja se selecciona ese bloque. El aspecto está recogido en una
fila («Aspecto», con «Cambiar»): el tema se cambia con un clic sin volver a
generar y ahí está también el hilo de los dibujos; «Adaptar la historia a este
tema» reescribe solo la historia.
QUÉ QUIERES CREAR: «Ficha» (ejercicios por bloques), «Escape room» (cada
bloque es una sala; las respuestas forman el código del candado que abre la
siguiente, y al final se abre el cofre; el código no se imprime, se ve en el
editor) o «Tarjetas recortables» (pregunta delante y respuesta detrás, se
recortan por la línea discontinua y se doblan por la mitad; incluyen cómo
jugar).
COMPRENSIÓN LECTORA: la IA escribe primero un texto original del curso (cuento,
poema, noticia, texto informativo, descripción, entrevista o instrucciones; se
elige el tipo o lo elige ella) y después las actividades sobre ese texto, de
menos a más: «Buscamos en el texto» (rodear, subrayar, verdadero o falso,
ordenar los hechos), «Pensamos» (vocabulario, causas, contestar preguntas) y
«Opinamos y creamos» (opinar, dibujar). La longitud del texto la fija la app
según el curso (de unas 50 palabras en 1.º a 450 en 6.º) y los dibujos son del
catálogo de la app, uno junto a cada párrafo que los pide; cada párrafo lleva su
número («en el párrafo 2»). Arriba va lo que se trabaja y la pista de la
mascota. Tipos propios: «Rodear o subrayar en el texto», «Contestar preguntas»
(cada una con su línea), «Dibujar» (un recuadro vacío) y «Completar» con un
recuadro de palabras. En el editor, el bloque «El texto» cambia el tipo, la
pista, cada párrafo y su dibujo; si cambias el texto, repasa las actividades.
Siempre es «Cuaderno» y sale en PDF, Word y al proyectarla (una pantalla con el
texto antes de los ejercicios, que se proyectan de uno en uno). «Adaptar» ofrece solo «Lectura fácil», que
reescribe el texto y rehace las actividades.
LECTURA FÁCIL (dislexia): casilla del formulario, para cualquier ficha o
comprensión lectora. Frases cortas (de 6 a 11 palabras de media), una idea por
frase, palabras clave en negrita (la IA las marca entre dos asteriscos, **así**,
y la app comprueba que estén bien cerradas) y el verbo de cada consigna en
negrita; el texto se pide otra vez si las frases salen largas. La hoja usa la
letra Lexend, más grande, con más espacio entre letras, palabras y líneas, sin
justificar, sin cursiva ni mayúsculas, y las palabras clave con un subrayado de
rotulador. En Word, Verdana grande con interlineado amplio. Una ficha ya hecha
se convierte con «Adaptar» → «Lectura fácil».
INSTRUCCIONES MUY VISUALES, CON PICTOGRAMAS: casilla del formulario, que se
marca sola al elegir un alumno en «Adaptada a» y se puede desmarcar. La ficha
sale con letra grande, la consigna general en un recuadro amarillo, tarjetas
con dibujo en «Antes de empezar», y en cada bloque qué hay que hacer en orden,
los pasos numerados con su pictograma («Lee», «Rodea», «Escribe»…) y un
recuadro «Recuerda». Cada ejercicio lleva el pictograma de lo que se hace y,
cuando ayuda, los dibujos que hay que contar o reconocer (en una tabla, uno por
fila). La IA elige los pictogramas de la lista de la app y no se inventa
ninguno; en el editor se cambia cada dibujo con un clic, se quitan, se añaden
pasos y se cambia cuántas veces sale un dibujo. Una ficha ya hecha se convierte
con «Adaptar» → «Versión visual». Salen igual en el PDF, en el Word y al
proyectarla, con la atribución de Mulberry Symbols al pie. Los
pictogramas también están en la Agenda visual, en «Consignas de ficha»,
«Matemáticas», «Naturaleza», «El cuerpo» y «Transporte».
AÑADIR: al final de cada bloque, «Añadir ejercicio con IA» (elige el tipo o
deja que lo elija la IA); en las tarjetas, «4 tarjetas más con IA» o «Añadir
tarjeta» a mano. En un escape room, revisa después el código del candado.
DESDE UNA SdA: en Materiales › Ficha se elige también ficha, escape room o
tarjetas, y se lleva a Recursos para editarla.
PROYECTAR: «Proyectar» en el panel de una ficha guardada o en el editor (se
abre encima de Recursos y, al salir con Esc o la X, sigues en Recursos), o
«Proyectar una ficha» del menú de recursos de Pizarra y herramientas para
elegir una ficha guardada
(al salir, sigues en la pizarra). Pensado para un proyector manejado desde
una tableta o un móvil. Una ficha de ejercicios y una comprensión lectora se
proyectan UN EJERCICIO POR PANTALLA: portada sencilla (el título, cuántos
ejercicios y «Empezar»), en la comprensión lectora el texto para leerlo entre
todos, cada ejercicio en grande (la letra crece hasta llenar la pantalla; si
el ejercicio es muy largo, baja hasta un mínimo y se desplaza dentro) con su
bloque, su nivel y «Ejercicio 3 de 8» arriba, y el final con el trofeo.
«Ver solución», debajo, enseña la de ese ejercicio y se oculta al pasar a
otro (tecla S). El lápiz de arriba escribe encima con el dedo o el lápiz de
la tableta, en rojo, azul o verde, con borrador y «Borrar todo lo escrito»;
lo escrito se borra al pasar de ejercicio (y el lápiz se apaga) o al girar
la tableta. Se pasa de
ejercicio deslizando el dedo (con el lápiz apagado), con los botones grandes
de los lados, con los puntos de abajo (uno por ejercicio, agrupados por
bloque) o con las flechas del teclado. En «Rodea en el texto…» el texto sale
en la misma pantalla; en los demás ejercicios de una lectura, «Ver el texto»
lo enseña en lugar del ejercicio y «Volver al ejercicio» lo devuelve, con lo
escrito en cada uno donde estaba. La solución sale en una franja verde abajo,
encima del ejercicio. Un escape room se proyecta por salas, con todos sus ejercicios a la vista:
portada con el personaje y la misión (y un temporizador opcional), un candado
digital en cada sala (se teclea el código y solo se abre si es el bueno), el
mapa de la aventura abajo y el final con la insignia. Teclas: ← → moverse,
S ver soluciones, F pantalla completa, Esc salir. Las tarjetas se proyectan
de una en una y se giran con un clic o la barra espaciadora.
ADAPTAR (botón arriba en el editor): crea otra versión de la misma ficha, con
la misma historia: «Versión de apoyo», «Versión de ampliación» o «Lectura
fácil» (frases cortas, palabras clave en negrita y letra más grande). Se abre como ficha nueva; en la
hoja solo lleva una marca discreta en la esquina (◆ apoyo, ▲ ampliación,
● lectura fácil) y en «Mis fichas» aparece con su etiqueta.
Se exportan a PDF (vertical) y a Word. Las soluciones son solo para el
docente: no salen en la ficha exportada.

[recursos-juegos] JUEGOS PARA LA CLASE: la tarjeta «Juegos para la clase» de la
portada (o la pestaña «Juegos») abre la galería, con un filtro por área (Todas,
Matemáticas, Lengua castellana, Valenciano, Inglés y Ciencias) y una tarjeta
grande por juego con sus cursos (los tramos tachados, próximamente). Los
juegos también se encuentran por su nombre en el buscador (Ctrl+K), que abre
la galería con el juego ya abierto. El nivel propuesto sale de la clase de
ahora (la del horario o la última usada). Hay juegos de todas las áreas;
«Tirar de la cuerda» y «La recta numérica» se explican en Pizarra y
herramientas (JUEGO «TIRAR DE LA CUERDA» y JUEGO «LA RECTA NUMÉRICA»). Cada
juego tiene sus ajustes antes de empezar: nivel, duración y, según el juego,
velocidad o tiempo para pensar. Lo que aún no existe sale como «Próximamente».
Se abren encima de la galería y, al salir, sigues en ella. No se crea ni se
guarda nada: se juega.
JUEGO «SALTASÍLABAS» (Lengua castellana, Primaria): el personaje de cada
equipo cruza un río, una piedra por sílaba, y el equipo marca la piedra de la
sílaba fuerte antes de que llegue; después decide la tilde (y, en 5.º y 6.º,
en qué vocal). En 1.º y 2.º se cuentan las sílabas con «¡Salta!» y «¡Orilla!».
«Quién juega»: «En parejas» (dos equipos o dos alumnos, con la pantalla
partida) o «Individual» (un solo río contra el récord: un alumno o toda la
clase con un portavoz). Para dar más tiempo, en los ajustes, «Ritmo y tiempos
para pensar»: la velocidad (de muy lenta a rápida: lo rápido que corre el
personaje; en 1.º y 2.º no da más tiempo, allí no hay prisa), el tiempo para
decidir la tilde (3, 5 u 8 s o sin prisa) y el tiempo para leer el error
(corto, normal o largo, 6 s). Para comentar un error con calma, la pausa
(Espacio).
JUEGO «EL AHORCADO» (Lengua castellana, Valenciano e Inglés, de 1.º de
Primaria a 4.º de ESO): el mismo juego en las tres áreas, con un solo panel
para toda la clase sobre fondo blanco. La horca se dibuja con líneas, en 11
trazos; con «Fallos permitidos» (6, 8 o 10) los primeros ya están al empezar
y cada letra que no está añade uno; con el último, la palabra se pierde. Dos
modos: «Escribe la palabra» (alguien escribe la palabra secreta, oculta, y si
quiere una pista de una frase, también oculta, y el resto la adivina, letra
a letra) y «Adivina por la definición» (las palabras del banco, con un
dibujo en 1.º y 2.º y la definición después, y al final el marcador y el
repaso de las que costaron). «Pista», junto a la palabra, descubre una letra
(nunca la última que falta; en el modo de la palabra escrita, primero enseña
la pista de quien la escribió) y no cuenta como fallo. «Resolver» deja
escribir la palabra entera: si no es, cuenta como un fallo. Las palabras van
en la lengua del área desde la que se abre (se cambia en «Lengua de las
palabras»); en castellano y en valenciano, la pantalla de la partida también,
y en inglés sigue en el idioma de la app. La tilde y la diéresis se ponen
solas. Las letras también se pueden escribir con el teclado del ordenador. Al
acabar cada palabra se ve entera, con sus sílabas, la pista y su regla.

=== REUNIONES Y FORMACIONES (apartado «Centro y equipo») ===

[meetings] REUNIONES y [trainings] FORMACIONES
Funcionan igual. Se apuntan anotaciones en bruto durante un claustro, una
reunión de departamento o un curso —frases sueltas, nombres, acuerdos— y después
la IA redacta el documento final: el ACTA en el caso de las reuniones (puntos
tratados, acuerdos, tareas con responsable y plazo, cierre) y la MEMORIA en el
de las formaciones (contenidos, ideas clave, aplicación en el aula, valoración).
Se puede retocar a mano y exportar a PDF y Word. La IA no añade nada que no esté
en las anotaciones. No van atadas a ninguna clase, y el vaciado de fin de curso
no las borra.
AUTOGUARDADO DE LO QUE SE GENERA (para todo lo demás): fichas y recursos,
situaciones de aprendizaje, rúbricas, dianas, sesiones de EF y correcciones por
foto guardan solos un borrador en el equipo mientras hay cambios sin guardar
(poco después de cada cambio y al cambiar de pantalla o cerrar la ventana).
Si se cierra a medias, al volver a esa pantalla sale un aviso («Te quedó una
ficha sin guardar…») con «Continuar» (reabre lo que había) y «Descartar». Hay
un solo borrador por tipo y por perfil, se borra al guardar y caduca a los 30
días. En las rúbricas, dianas y sesiones, cerrar la ventana con la X no lo
pierde; «Cancelar» sí lo descarta. Reuniones y Formaciones tienen el suyo, el siguiente.
AUTOGUARDADO DE REUNIONES Y FORMACIONES: mientras el formulario de anotaciones está abierto, se guarda una
copia sola cada minuto (y también al cerrar la ventana); cada copia sustituye a
la anterior y se ve «Autoguardado a las HH:MM» bajo las anotaciones. Si la
ventana o la aplicación se cierran sin guardar, al volver a Reuniones o
Formaciones aparece un aviso con «Recuperar» (reabre lo escrito) o «Descartar».
Al pulsar «Guardar» la copia se borra.

=== EN CLASE Y OTRAS HERRAMIENTAS ===

[sec-classroom] PIZARRA Y HERRAMIENTAS (AULA LIVE)
Antes se llamaba solo «Aula Live». Arriba a la izquierda se elige la CLASE:
la ruleta usa los nombres de esa clase (se abre en la que toca según el
horario).
Herramientas para proyectar en clase: temporizador, sorteo de alumnos (quien sale
no vuelve a salir hasta que se pulsa «Reiniciar lista»; se acuerda de cada
clase aunque se cierre la pizarra, y «Volver a meter en el sorteo» devuelve a
quien acaba de salir) y medidor de ruido con el micrófono, con aviso al pasar
de un nivel. La pizarra sigue viva al pasar a otra pantalla (pasar lista, anotar
actitud): al volver están el temporizador en marcha, los grupos y lo dibujado;
se cierra sola a los veinte minutos de salir de ella, salvo que haya un
temporizador en marcha.
DAR LA CLASE: con la sesión preparada en Sesiones no hace falta volver a
escribir el plan del día. «Dar la clase» está en la franja de la clase de
ahora de En clase, en la sesión de hoy de «Tu jornada» o «Tu semana» del
Inicio, en la fila de la sesión en Sesiones y en cada sesión sin dar de una
situación de aprendizaje guardada. Abre la pizarra con esa clase y la ventana
«Plan del día» con los tres momentos de la sesión y cada actividad como
casilla para ir tachando. Las imágenes de la sesión y, en Educación Física,
su circuito salen como miniaturas: un toque las enseña a toda la pizarra. Lo
que se proyecta lo ve la clase: solo el título de la sesión y el título y la
descripción de cada actividad; el objetivo, el material, las medidas de
inclusión y el plan B no salen. Si se abre «Plan del día» vacío, ofrece
«Traer la sesión de hoy» de la clase elegida (o la siguiente sin dar) y dice
por qué la propone. Al tachar la última actividad sugiere marcar la sesión
como dada: se marca solo si se pulsa, y queda completada en Sesiones. Si la
pizarra ya estaba abierta no se pierde nada: el temporizador sigue, lo
dibujado se queda y lo escrito a mano en el plan se conserva; para que el plan
se lea, alguna ventana puede pasar a su icono y vuelve con un toque. Funciona
sin IA y nada sale del dispositivo. En PT y AL el plan del día se escribe a
mano, como siempre.
Tiene una pizarra para dibujar encima: el botón «Dibujar» la activa y sale la
barra con cuatro herramientas, «Lápiz» (fino, responde a la presión si el
dispositivo la da), «Rotulador», «Subrayador» (translúcido, con sus propios
colores) y «Borrador» (quita solo la parte por donde se pasa, no todo el
dibujo), tres grosores (fino, medio y grueso), los colores, «Deshacer»,
«Rehacer» y «Borrar todo» (que también se puede deshacer). Va fluida con ratón,
dedo o lápiz táctil. La pizarra es BLANCA por
defecto, para que se vea bien en el proyector o el panel; el botón «Fondo
oscuro» / «Fondo blanco» de la barra superior la cambia (se recuerda para la
próxima vez) y lo ya dibujado cambia de color para seguir viéndose.
MENÚ DE RECURSOS (a la derecha): es el único sitio desde el que se añade algo a
la pizarra (no hay barra de herramientas abajo). La pestaña «Recursos» del
borde derecho, o el botón de las figuras de la barra de arriba, abre un menú con todo
lo que se puede poner en la pizarra, por categorías (tiempo, organizar la
clase, participación, utilidades, números, fracciones, geometría, medida,
álgebra y funciones, azar y datos, dinero, proyectar y jugar) y con un
buscador. Se toca una fila para añadirla o se arrastra hasta donde se quiera.
La pestaña «En la pizarra» enseña lo que hay puesto, para mostrarlo o
retirarlo, y «Retirar todo de la pizarra» lo quita todo (pide un segundo
toque; lo dibujado se queda). Ahí están también el temporizador, la ruleta y
las demás herramientas de siempre, «Proyectar una ficha» y «Juegos para la clase».
MANIPULATIVOS DE MATEMÁTICAS: piezas que se mueven con el dedo o el ratón,
como en una mesa: fichas de números y signos, regletas, bloques de base 10
(una decena se rompe en diez unidades y diez unidades se juntan en una
decena), contadores, muros y círculos de fracciones, bloques de patrón,
polígonos, tangram, pentominós, regla, transportador, escuadra, cartabón,
fichas de álgebra, dados, monedas, dominó y monedas y billetes de euro con su
imagen real (la cara común de las monedas y los billetes de muestra del Banco
Central Europeo, con la palabra «specimen»; el menú dice el total). En la
barra de una regleta, «Colores de las regletas» cambia el color de cada
número para todas las regletas (se recuerda en el dispositivo y «Volver a los
colores de siempre» lo deshace). Al tocar una pieza sale su menú (girar, voltear,
duplicar, color, borrar y lo propio de cada una); al
arrastrar se pegan al centro de la pizarra y a las demás piezas con una guía
rosa, el asa de girar queda debajo y con dos dedos (el segundo puede ir fuera
de la pieza) se giran y se ve el ángulo. Para elegir varias, arrastra un
recuadro sobre el fondo o mantén pulsada una pieza y toca las demás. El botón
«Más» de su menú copia, corta y pega, las pone al frente o al fondo, las
bloquea para que no se muevan, las alinea y las reparte con el mismo espacio. El
imán de la barra de arriba hace que encajen al soltarlas, y al lado están
deshacer y rehacer de las piezas. Mientras se dibuja, las piezas no se mueven.
Además hay herramientas en ventana: recta numérica, marco de diez, tabla del
100, ábaco, reloj de agujas, geoplano, balanza de ecuaciones, ejes de
coordenadas (con funciones), máquina de funciones, lanzar monedas, ruleta de
colores y recuento con gráfico. Todo se guarda en el dispositivo, las piezas
viajan con las escenas y nada usa IA.
JUEGOS EN LA PIZARRA: el botón del mando de videojuegos, al final de la barra
de herramientas, abre la galería «Juegos para la clase» (la misma que en
Recursos); al elegir un juego se abre encima de la pizarra, que sigue como
estaba debajo.
JUEGO «LA RECTA NUMÉRICA»: sale un número y cada equipo, rojo y azul, tiene su
propia recta (en horizontal, cada uno su mitad de la pantalla; en vertical,
cara a cara). Se toca la recta y se arrastra el marcador hasta donde se cree
que está el número, y se pulsa «¡Aquí!» para fijarlo (entonces se esconde para
que el otro equipo no copie). Cuando los dos lo han fijado, o se acaba el
tiempo de la barra, el número aparece en su sitio, una regla mide la distancia
de cada uno y gana el punto el que ha quedado más cerca (empate exacto, punto
para los dos; quien no ha puesto el marcador no puntúa). Se juega a 5, 7 o 10
rondas, con desempate. Se elige el nivel (propone el de la clase activa), qué
números salen y el tiempo (10, 15, 20 o 30 segundos, o sin límite). Niveles:
1.º y 2.º de Primaria (del 0 al 10 y del 0 al 20, con el número también en
puntos, y el marcador se queda en el número entero), 3.º y 4.º (del 0 al 100 y
del 0 al 1000), 5.º y 6.º (decimales y fracciones sencillas), 1.º y 2.º de ESO
(enteros con negativos, fracciones y decimales con negativos) y 3.º y 4.º de
ESO (fracciones y decimales de −3 a 3, raíces como √50 y expresiones como
2,5 · 4 o un porcentaje). Los dos equipos pueden arrastrar a la vez con los
dedos; con el teclado, el rojo usa A, D y S y el azul las flechas. En Primaria
hay un paisaje con un zorro y un pingüino; en ESO, un aspecto más sobrio.
JUEGO «TIRAR DE LA CUERDA»: se abre desde la galería «Juegos para la clase» (en
la pizarra, con el botón del mando; en Recursos › Juegos, su tarjeta) a pantalla completa encima;
al salir con la X, Esc o el botón de atrás se vuelve a la pizarra tal como
estaba (o a la galería de Recursos › Juegos). Dos equipos, rojo y azul, cada uno con su teclado:
responden cuentas y cada acierto tira de la cuerda hacia su lado; gana el
primero que la lleva hasta su meta (3, 5 o 7 puntos de ventaja, a elegir). Los
nombres de los equipos se cambian tocándolos (teclado del juego con Ñ y tildes,
o el teclado del ordenador; hasta 12 letras). Niveles: 1.º y 2.º de Primaria
(suma, resta o mezcla, con números del 1 al 10: la multiplicación y la división
son del segundo ciclo), 3.º y 4.º de Primaria (sumas hasta 50, restas hasta 25,
y multiplicaciones y divisiones de una cifra), 5.º y 6.º de Primaria (sumas y
restas de dos cifras; en multiplicación, división o mezcla se elige «Cifras del
segundo número»: una cifra, como 12 × 7 y 84 : 6, o dos, como 23 × 14 y
312 : 24) y 1.º y 2.º y 3.º y 4.º de ESO (suma, resta, multiplicación y división
con números de hasta tres cifras, más difíciles en 3.º y 4.º, números enteros,
potencias y raíces, porcentajes o mezcla; en ESO alguna resta da negativo).
Propone el nivel de la clase activa y se puede cambiar.
Las respuestas son siempre números enteros; las divisiones, exactas; en
Primaria no hay negativos, y en ESO el teclado lleva la tecla del signo menos.
Los dos equipos reciben preguntas distintas de la misma dificultad (la misma
operación y números del mismo tamaño), y nunca la misma a la vez. Durante la cuenta atrás no se ven las
preguntas. Tras un fallo, el equipo ve la respuesta correcta y su teclado
espera un momento. Los dos equipos pueden tocar la pantalla a la vez
(multitoque). Salir o volver al inicio en mitad de una partida pide tocar la X
(o la casa) dos veces, para no cortarla sin querer. En vertical (un móvil o una
tableta en vertical) se juega cara a cara, con el equipo azul arriba y girado;
en horizontal, en tres columnas; en una tableta o una pantalla grande, un botón
cambia la vista (en un móvil solo cabe una). Lleva música
(«Circuitos en Llamas»), que empieza al pulsar «¡A jugar!» y se quita con el
botón del altavoz (se recuerda en el dispositivo). Funciona sin IA y nada sale
del dispositivo.

[classroom-live] ACTIVIDADES CON MÓVILES (SALA DE ALUMNOS)
Antes se llamaba «Sala de alumnos». En la versión web no está: no sale en el menú. Lo que sigue es cómo funcionaba en las antiguas
apps de Windows y Android, que ya no reciben versiones nuevas.
Levanta un servidor en el propio ordenador para que los alumnos entren desde el
móvil escaneando un QR o escribiendo un código, sin instalar nada y sin
necesidad de internet (misma red wifi). Se elige la clase y la actividad en tres
TARJETAS grandes, con su icono, una explicación y un ejemplo: autoevaluación con
una rúbrica o diana, lluvia de ideas y votación (la elegida sale marcada y debajo
se rellena lo que pide). Las respuestas llegan en directo y
se guardan en Autoevaluaciones.

[share] TRABAJO COMPARTIDO
Pasa clases, alumnado, notas, rúbricas, dianas y evaluaciones de un docente a
otro con un ARCHIVO CIFRADO. No hay conexión entre los dos equipos ni QR: desde
la versión 2.20 se quitó el trabajo compartido en directo.
- Quien envía marca las clases y lo que comparte (cuaderno de notas, rúbricas y
  dianas de esas clases, evaluaciones). Con «Elegir con detalle» puede quitar
  alumnos concretos (con sus notas y evaluaciones), columnas del cuaderno,
  rúbricas, dianas o escalas, y las evaluaciones de un instrumento: lo que se deja
  sin marcar no va en el archivo. También puede marcar situaciones de aprendizaje
  y fichas (no vienen marcadas), con o sin clases: se mandan tal cual, así que
  conviene revisar que el contexto de la clase no lleve datos del alumnado.
  Después pulsa «Crear archivo cifrado». La app propone una contraseña aleatoria (por
  ejemplo ABCD-EFGH-JKMN-PQRS) que se puede copiar, cambiar o sustituir por una
  propia de al menos 10 caracteres. El archivo se guarda como una copia de
  seguridad (se descarga en la carpeta de descargas del navegador).
- El archivo se manda por el medio que se quiera (correo, WhatsApp, Drive…) y la
  contraseña, por OTRO medio (una llamada, por ejemplo). Sin ella no se puede
  leer. La app no guarda la contraseña ni la envía a ningún sitio: si se pierde,
  el archivo no se puede recuperar.
- Quien recibe pulsa «Elegir el archivo recibido», escribe la contraseña y ve qué
  trae (de quién, cuándo, cuántas clases, alumnos, notas, rúbricas y
  evaluaciones) ANTES de importar. Elige «Conservar lo mío» (entra lo nuevo y lo
  que ya existe se queda como estaba) o «Actualizar con esto» (lo que ya existe
  se sustituye por lo que llega). Nunca se borra nada de lo que ya se tenía.
- Nunca viaja el perfil ni la clave de la IA. Solo AulaPro sabe abrir el archivo,
  pero la seguridad está en la contraseña, no en el formato.
- Una copia de seguridad normal («Descargar mis datos») no es lo mismo: es toda
  tu información, sin cifrar, y se carga con «Cargar desde archivo».

=== EDUCACIÓN FÍSICA (solo profesorado de EF) ===
Al crear el perfil, «Tipo de docente» → «Educación Física» (o después, en
Configuración → Perfil). Con la casilla «También soy tutor o tutora», el Inicio
es el de tutoría y su grupo es la clase en la que marque «Soy el tutor o la
tutora de este grupo» en Mis Clases (el 2 en 1). El MENÚ es el de un docente de
aula (Mis Clases, Agenda, Cuaderno, Asistencia, Evaluar con rúbricas y dianas,
Documentos, En clase, Más) y, justo después del Inicio, el apartado
«Educación Física», con pestañas arriba.
INICIO DE EF (sin tutoría): el de siempre, con «Observar en la pista» en vez de
«Anotar en el aula» en la clase de ahora, la tarjeta «Exentos y lesiones» con
quién no puede hacer la clase hoy y qué hace mientras tanto, y la tarjeta
«Pruebas físicas» con la última toma de cada clase, y «Próximas sesiones».

[ef-inicio] EDUCACIÓN FÍSICA (PORTADA)
Al entrar en «Educación Física» desde el menú se abre una portada con cuatro
tarjetas grandes, una por tema; dentro de cada una están sus herramientas, con
una línea de lo que hace cada una, y se abren tocándolas:
- CON EL GRUPO (lo que usas con el alumnado delante): En la pista, Equipos y
  Cronómetro de circuitos.
- ALUMNADO: Exentos y lesiones (con los niveles de respuesta II y III) y Pruebas
  físicas.
- PREPARAR LAS CLASES: Actividades (banco, IA, foto, manual en PDF), Sesiones y
  Situaciones de aprendizaje.
- CIRCUITOS Y MATERIAL: Pizarra de circuitos y Material e instalaciones.
Cada tarjeta acaba con un dato (equipos hechos, exentos de hoy, actividades y
sesiones tuyas, pizarras y material). Ya dentro de una herramienta, la barra de
arriba solo enseña «Resumen» (para volver a la portada) y las pestañas de su
mismo tema.

[ef-pista] EN LA PISTA
La observación rápida, pensada para el móvil. Arriba, la clase (sale la que
toca ahora según el horario); debajo, qué se observa: «+ Participa», «+ Se
esfuerza», «− No participa», «+ Juego limpio», «− Mala actitud», «− Sin
equipación», «− Sin aseo». Se elige uno y se toca a cada alumno; otro toque lo
quita. Quien está exento lleva una etiqueta con lo que no puede hacer. Cuenta en
el Cuaderno, en el bloque «Trabajo diario y actitud», que en EF tiene tres
partes: Vestimenta e higiene (sin equipación, sin aseo), Actitud y juego limpio
y Participación y esfuerzo. El % que pesa el bloque y el peso de cada parte se
cambian en el Cuaderno, como el resto del bloque.

[ef-exentos] EXENTOS Y LESIONES
Quién no puede hacer la clase o parte de ella. «Añadir»: alumno, qué no puede
hacer (no puede correr, no puede saltar, sin impactos, sin contacto, no puede
usar un brazo, no puede apoyar una pierna, sin esfuerzo intenso, sin sol, u
otra escrita a mano), desde y hasta cuándo (sin fecha de fin, hasta que se
quite), qué hace mientras tanto, si ha traído justificante y el motivo. El
MOTIVO es un dato de salud: se queda en el equipo y nunca se envía a la IA; a
la IA solo le llega lo que no puede hacer, sin nombre. La lista se divide en
«Ahora», «Más adelante» y los que ya terminaron. Sale en la pista, en el Inicio
y al hacer equipos.
Debajo, «Niveles de respuesta II y III» (Decreto 104/2018 de la Comunitat
Valenciana): el alumnado con medidas de NIVEL II (medidas generales del
grupo-clase) o de NIVEL III (respuesta diferenciada con apoyos ordinarios
adicionales) para todo el curso, y lo que necesita en EF (anticipar la sesión,
instrucciones cortas, apoyos visuales, un compañero de referencia, más tiempo,
material adaptado, pocos estímulos… u otra escrita a mano). Uno por alumno. La
IA lo tiene en cuenta en el DUA-A de actividades (también desde una foto),
sesiones y situaciones de aprendizaje: en el nivel II, medidas para todo el
grupo; en el nivel III, además, una medida concreta para ese alumno dentro de
la misma actividad. A la IA le llegan el nivel y lo que necesita, sin nombre ni
diagnóstico: no escribas el diagnóstico.

[ef-pruebas] PRUEBAS FÍSICAS
Arriba, la clase y la prueba, por capacidades: resistencia (Course Navette,
test de Cooper), velocidad y agilidad (30 m, 4 × 10 m), fuerza (salto
horizontal, balón medicinal, dinamometría) y flexibilidad (flexión de tronco
sentado). Debajo, cómo se hace y una tabla con cada alumno: su primera marca,
la última, la MEJORA respecto a sí mismo (en %, con flecha verde si mejora) y
la casilla «Nueva marca». «Toma del» es la fecha; «Guardar la toma» guarda las
marcas escritas (una por alumno, prueba y día: si se repite, sustituye a la
anterior). «Pruebas» permite ocultar las de partida y crear las propias
(nombre, capacidad, unidad, si es mejor una marca más alta o más baja y cómo
se hace). «Baremos» es OPCIONAL: para cada prueba y curso (y, si se quiere,
solo chicas o solo chicos) se escriben los tramos «con esta marca o mejor,
esta nota», o se pegan de una hoja de cálculo (una línea por tramo: marca y
nota). Con baremo, la tabla muestra la nota de la última marca y aparece
«Pasar las notas al cuaderno», que crea una columna en la categoría que se
elija. La app todavía no trae baremos publicados: se incluirán solo cuando se
haya comprobado que su licencia lo permite. El chico o chica de cada alumno
para el baremo se marca en «Equipos».

[ef-equipos] EQUIPOS
Equipos equilibrados de una clase. Se elige la clase, el número de equipos
(dice cuántos salen por equipo) y qué tener en cuenta: «Igualar el nivel» (el
nivel de 1 a 3 que marca el docente), «Mezclar chicos y chicas» y «Separar las
parejas». Si la asistencia de hoy tiene faltas, «Sin quien falta hoy» las deja
fuera. «Hacer equipos» los reparte (cada vez de una manera distinta; «Hacer
otros» repite). Los equipos llevan el color del peto y se quedan guardados en
esa clase hasta que se hagan otros. Para retocarlos, se toca a un alumno y
después a otro y se cambian de equipo, o «Mover aquí» en otro equipo. Quien
está exento o lesionado juega en su equipo: sale su limitación y qué hace.
«Proyectar» los muestra a pantalla completa SIN niveles ni limitaciones.
Debajo, «Nivel y sexo del alumnado» (1, inicial; 2, medio; 3, avanzado; el
sexo también sirve para el baremo) y «Parejas que separar».

[ef-circuitos] CIRCUITOS (CRONÓMETRO)
El cronómetro de estaciones. «Nuevo circuito»: nombre, estaciones (una por
línea), segundos de trabajo, de descanso entre estaciones, rondas y descanso
entre rondas; abajo dice cuánto dura. «Empezar» lo abre a pantalla completa:
10 segundos para colocarse y después cada estación, con su nombre en grande,
la cuenta atrás y la siguiente. Tres pitidos cortos en los tres últimos
segundos y uno largo al cambiar; el color y el rótulo dicen si es trabajo o
descanso. Botones: fase anterior, pausa o seguir, fase siguiente, sonido y
pantalla completa; con teclado, espacio y flechas. Mientras corre, la
pantalla no se apaga si el dispositivo lo permite.

[ef-sda] SITUACIONES DE APRENDIZAJE (EF)
El mismo creador de situaciones de aprendizaje que «Documentos → Situaciones
de aprendizaje», con todo lo de siempre: competencias específicas, criterios
de evaluación y saberes básicos del decreto de la comunidad, competencias
clave, objetivos de etapa, sesiones por fases, inclusión, evaluación, y
después su rúbrica, su diana y su ficha. Si la clase tiene Educación Física,
el formulario añade el bloque «Educación Física»: el MODELO PEDAGÓGICO
(Aprendizaje cooperativo, Educación Deportiva, Enseñanza comprensiva del
deporte, Responsabilidad personal y social, Educación en el medio natural,
Juegos motores y educación emocional, Hibridación de modelos, o «Que lo elija
la IA»), la MODALIDAD del juego o deporte (o que la decida la IA), «Con mi
material y mis instalaciones» y las medidas para quien tiene
ahora una limitación (a la IA solo le llega lo que no puede hacer, sin
nombres). Si la idea trabaja varios deportes, se trabajan uno detrás de otro, en
bloques de sesiones seguidas y de menos a más, con el producto final al final, y
el orden se ve en Metodología («Orden de los deportes»). Las sesiones son de EF (calentamiento, parte principal y vuelta a
la calma), la inclusión sigue el DUA-A y la evaluación es formativa y
compartida. La SdA lleva el modelo y sus REFERENCIAS: estudios de acceso
abierto que pone la aplicación, nunca la IA. «Pasar a Sesiones de EF» copia
cada sesión a la pestaña Sesiones, sin fecha. Las SdA se guardan con las
demás y salen también en Documentos.
SESIONES: cada sesión se explica en tres momentos, ACTIVACIÓN (objetivo,
organización del espacio, el material y los grupos, normas de seguridad, cómo se
presenta la tarea y el calentamiento general y específico), DESARROLLO (las
tareas principales, de lo fácil a lo difícil, con el feedback del docente y las
adaptaciones para que participe todo el grupo) y VUELTA A LA CALMA (actividad de
baja intensidad o estiramientos, puesta en común con preguntas, autoevaluación o
coevaluación y cierre). Hasta el 17-11-2026 se llamaban preimpacto, impacto y
postimpacto: las SdA de entonces se ven con los nombres nuevos. En cada momento salen actividades reales con nombre: cómo se hace,
cuántos minutos, la organización y el material. En el formulario de EF se
indica «Duración de cada sesión» (50 minutos de partida). Se ven en la SdA, en
el PDF y en el Word, y «Pasar a Sesiones de EF» pone cada momento en su parte.

[ef-sesiones] SESIONES
Es la misma pantalla de Sesiones del docente de aula (Documentos → Sesiones), con
lo propio de EF. Se abre en una TARJETA POR CLASE, agrupadas en Primaria, ESO y
otras: cuántas sesiones tiene, cómo van, la próxima y las que quedaron por
completar; el «+» de la tarjeta añade una sesión a esa clase. Dentro de una
clase, sus sesiones salen AGRUPADAS POR SITUACIÓN DE APRENDIZAJE (las que no
tienen, al final); cada grupo se pliega y «Ver la SdA» lleva a ella.
Sesiones de EF con calentamiento, parte principal, vuelta a la calma,
material, «Para que participe todo el grupo (DUA-A)» y plan B. «Preparar con
IA»: se elige la clase, el día, la instalación, los minutos (salen del
horario si la clase tiene tramo), la modalidad del juego o deporte (el
calentamiento será el de esa modalidad) y qué se quiere trabajar; la IA usa el
currículo de la clase y su comunidad, el material que no está para reponer,
las instalaciones cubiertas para el plan B y, si se marca, el banco de
actividades. Si ese día hay exentos o lesionados en la clase, la sesión lleva
medidas para que participen: a la IA solo le llega LO QUE NO PUEDEN HACER, sin
nombres ni motivos. La IA también propone de 1 a 3 criterios de evaluación
oficiales de la lista de la clase. La sesión se revisa y se guarda; «Nueva
sesión» la escribe a mano. «PDF» la guarda para imprimirla.
IMÁGENES: cada sesión puede llevar hasta 12 imágenes (un esquema de la pista, una
foto de una postura, una captura…). Se pegan con Ctrl+V desde cualquier punto de
la sesión (una imagen copiada de internet, una captura de pantalla o un archivo
copiado), se arrastran sobre la ventana de la sesión, o se eligen de un archivo
con «Elegir imagen» (en el móvil, esta es la manera). Cada una admite un pie de
foto, se mueve con las flechas y se quita con la papelera. Salen en la vista
previa y en el PDF, después del plan B. Hay que GUARDAR la sesión para
conservarlas: el borrador automático no las incluye. Se reducen para que los
datos no pesen y se quedan en el equipo.
SITUACIÓN DE APRENDIZAJE: en la sesión, el desplegable «Situación de
aprendizaje» la asocia a una SdA que ya existe; «Pasar a Sesiones de EF»,
en la SdA, crea las sesiones ya asociadas a ella y en su orden.
ELEGIR VARIAS: dentro de una clase, «Elegir varias» muestra una casilla en cada
sesión (y en cada grupo); la barra de arriba permite «Elegir todas», «Asociar a
una SdA» (a una existente, o quitarla), «Crear una SdA con ellas» (la IA
estructura una situación de aprendizaje con esas sesiones, sus mismos títulos
y en su orden, la guarda en Situaciones de aprendizaje y las deja asociadas),
«Archivar» y «Eliminar» (pide confirmación). Las archivadas salen de la vista
y de los recuentos pero no se borran: se ven en «Ver las archivadas» y se
restauran.
«Cómo se evalúa»: se adjunta un instrumento que ya existe
(rúbrica, diana o escala de registro), se crea una escala de registro ahí mismo
(con la clase de la sesión) o se va a crear una rúbrica o una diana (la sesión se
queda como borrador y se retoma con «Continuar»); «Evaluar» abre la valoración de la
clase con ese instrumento encima de la sesión, sin salir de ella, y debajo de cada
instrumento se ve cuántos alumnos van valorados.
«Circuito»: se adjunta uno ya dibujado o se dibuja uno nuevo con la pizarra de
circuitos en una ventana, sin salir de la sesión; se ve en la sesión y sale en el
PDF, junto con el instrumento. A la izquierda de cada sesión hay un círculo para MARCARLA COMO
COMPLETADA (también está en la ventana de la sesión): la sesión sale tachada y cuenta
en «X de Y sesiones completadas»; si se vuelve a pulsar, vuelve a pendiente. Las
sesiones cuyo día ya pasó y no están completadas llevan la marca «Por completar».
Al copiar una sesión a otra clase, la copia empieza sin completar, sin archivar y
sin situación de aprendizaje.
«Copiar a otras clases» (arriba, o dentro de una sesión): para quien da EF a
varias clases del mismo curso. Se elige la clase de origen, qué sesiones (de
partida, todas) y a qué clases; salen marcadas las del mismo curso y avisadas
las que ya tienen una sesión con ese título. Cada clase recibe sus propias
copias, sin fecha salvo que se marque «Conservar también la fecha», y las
originales no se tocan.

[sesiones] SESIONES (DOCENTE DE AULA)
En Documentos → Sesiones, con el mismo funcionamiento que las de Educación Física:
una tarjeta por clase (Primaria, ESO y otras) y, dentro, las sesiones agrupadas por
situación de aprendizaje, con «Elegir varias» para asociarlas a una SdA, crear una
SdA con ellas, archivarlas o eliminarlas (ver Sesiones de EF). Cada sesión tiene
inicio, desarrollo y cierre, materiales, medidas de inclusión (DUA) y plan B, y se
guarda en PDF. Se crean a mano o con «Pasar a Sesiones», en la situación de
aprendizaje, que crea una sesión por cada sesión de la SdA, sin fecha y ya
asociada a ella. Al contrario que en EF, la IA no las prepara una a una: la IA
trabaja en la situación de aprendizaje.
Las sesiones también pueden llevar imágenes (se pegan con Ctrl+V, se arrastran o se
eligen de un archivo); ver Sesiones de EF.
PONER FECHAS (también en las sesiones de Educación Física): dentro de una clase,
cada situación de aprendizaje y el grupo «Sin situación de aprendizaje» tienen
el botón «Poner fechas». Se elige el primer día y AulaPro reparte las sesiones
pendientes, en su orden, en las horas de esa clase en el horario semanal,
saltando los festivos y las vacaciones del calendario escolar. Antes de cambiar
nada se ve el día de cada sesión y por qué se salta cada día; con la X se quita
un día sin clase que el calendario no conoce (un festivo local, una excursión).
Si la clase tiene varias asignaturas en el horario, se marcan en cuáles se dan
esas sesiones. Sin horario para esa clase, se elige cada cuántos días lectivos
hay sesión. Las sesiones completadas no se mueven. En cada sesión con fecha,
«No se dio: correr esta y las siguientes» la pasa a la clase siguiente y corre
las de detrás solo si se pisan. Tras aplicar hay diez segundos para «Deshacer»
(o Ctrl+Z). Solo se miran las sesiones de ese grupo: si otra situación de
aprendizaje de la misma clase tiene sesión ese día, no se avisa.

[ef-actividades] ACTIVIDADES
Se abre en SEIS TARJETAS, una por tipo (juegos motrices, deportes, para días de
lluvia, en el medio natural, calentamiento y vuelta a la calma), con cuántas
actividades tiene cada una y unos ejemplos. Al tocar una tarjeta salen sus
actividades, también en tarjetas con el título, la modalidad, el origen y un
resumen; al tocar una se lee la ficha entera (en qué consiste, organización,
material, variantes y DUA-A) y desde ahí se copia para adaptarla, se edita o se
borra. «Todas las actividades» vuelve a las seis tarjetas, y el buscador recorre
todas las actividades sin entrar en un tipo. Dentro de un tipo, los chips de
modalidad solo ofrecen las que hay en él.
El banco de actividades: las de partida de AulaPro (juegos motrices, deportes
con juegos modificados, días de lluvia, medio natural, calentamiento y vuelta
a la calma, escritas para la app en castellano, catalán e inglés), las tuyas y
las que guardes de la IA. Se filtran por tipo, por MODALIDAD (invasión, red y
pared, lucha, blanco y diana, cooperación, juegos tradicionales y populares,
medio natural y urbano), por origen y con el buscador. Al elegir una modalidad
sale su lógica y cómo se prepara (calentamiento, progresión y seguridad).
Cada una tiene en qué consiste, organización, material, variantes, cómo
participa todo el grupo (DUA-A) y, si es un juego o deporte, su modalidad. Las del banco no se cambian: «Copiar y
adaptar» crea una tuya a partir de ella. «Proponer con IA» pide tres
actividades de un tipo (y, si se quiere, de una modalidad, con su
preparación), para una clase y un tema, con tu material y, si se
marca, con las limitaciones de hoy de esa clase (sin nombres).
«Desde una foto» (en el móvil, también con la cámara): eliges una foto de un
deporte, un juego, un circuito, un esquema dibujado o la página de un libro,
y la clase. La IA dice lo que ve y redacta la actividad para la edad de esa
clase (de 1º de Primaria, 6 a 7 años, a 4º de ESO, 15 a 16), con reglas,
organización y seguridad, material, variantes y DUA-A; se revisa y se guarda
en tus actividades. La foto va a Google reducida y sin su ubicación, y no se
guarda en AulaPro: no uses fotos en las que se reconozca a tu alumnado.
«Desde un manual (PDF)»: eliges el PDF de un libro, de tu departamento o de un
curso (hasta 19 MB), la clase y, si el manual es largo, las páginas que
interesan. La IA saca las actividades prácticas (hasta 25 cada vez), las
clasifica por tipo y por modalidad, las redacta con sus palabras para la edad
de la clase y añade cómo participa todo el grupo (DUA-A). Salen agrupadas por
tipo, con una casilla en cada una (las que ya tienes con ese título salen sin
marcar); se guardan las que elijas. El PDF va a Google y no se guarda en
AulaPro: no uses documentos con datos de tu alumnado.

[ef-pizarra] PIZARRA DE CIRCUITOS
Una pizarra para dibujar un circuito sobre una pista. A la izquierda, el
BANCO DE MATERIAL, con imágenes: cono, seta, aro, pica, valla, colchoneta,
banco sueco, escalera de agilidad, balón, portería, canasta, cajón, cuerda,
red, diana, espaldera y estación (un círculo con su número). Se toca una pieza
para ponerla o se arrastra hasta donde quieras. Herramientas: «Mover» (arrastra
las piezas; con una elegida, las flechas del teclado la mueven y Suprimir la
quita; debajo salen girarla, hacerla más grande o más pequeña, duplicarla y
quitarla), «Lápiz» y «Flecha» (el recorrido, en cuatro colores), «Dibujar
material» y «Borrar». Con «Dibujar material» trazas a mano una forma y la app
propone qué material es: un triángulo es un cono; un círculo, un aro, un balón
o una seta según su tamaño; un rectángulo muy alargado, un banco; uno ancho,
una colchoneta o una portería; una raya corta, una pica. Una forma puede ser
varias cosas, así que con una sola tú eliges en el desplegable y pulsas
«Poner». DESDE LA SEGUNDA FORMA, la IA las procesa sola (espera un instante a
que dejes de dibujar), manda a Google una imagen del croquis (solo trazos, sin
alumnado) y coloca ella las piezas de las que está segura, que se pueden
deshacer; las dudosas quedan para que las confirmes. «Reconocer con IA» hace
lo mismo cuando tú lo pides, también con una forma.
DUPLICAR, como en Canva: el botón que sale junto a la pieza, Ctrl+D (si
mueves la copia y vuelves a pulsarlo, repite esa misma distancia: así se
hacen filas de conos), Alt y arrastrar (deja la original y mueve una copia),
Ctrl+C y Ctrl+V, y «Copias en fila» (el número que pongas, de una vez). Para
elegir varias piezas: Mayús y clic, un recuadro arrastrando por el fondo o
Ctrl+A; se mueven, giran, duplican y quitan juntas. Abajo a la derecha, el MATERIAL DEL CIRCUITO: cuántas piezas de cada hay
en la pizarra. «Guardar» la guarda con su nombre en este equipo, «Deshacer»
(o Ctrl+Z) vuelve atrás y «Descargar imagen» la baja como PNG.

[ef-material] MATERIAL E INSTALACIONES
El inventario: material, cantidad, estado (bien, regular o para reponer, que
se cambia desde la tabla) y dónde está; arriba sale lo que hay que reponer.
Las instalaciones, con «Es cubierta: sirve los días de lluvia» y notas. La IA
usa el material que no está para reponer y las instalaciones cubiertas para
el plan B.

=== PT Y AL (solo profesorado especialista) ===
Para quien atiende alumnado de muchas clases que no son suyas. Se elige al
crear el perfil («Tipo de docente» → «PT y AL», y se marca «Pedagogía
Terapéutica (PT)», «Audición y Lenguaje (AL)» o las dos; la especialidad se
escribe sola) o después en Configuración → Perfil. Al cambiar de tipo no se
borra nada. Su MENÚ es otro:
- «Tu día a día»: Inicio, Registro diario, Mi alumnado y Agenda.
- «Herramientas»: Agenda visual, Recursos (con «Adaptada a», una ficha para un
  alumno de apoyo) y Pizarra y herramientas (Aula Live; la ruleta y los grupos salen de su alumnado de
  apoyo).
- «Centro y equipo»: Reuniones y Formaciones. Abajo, Configuración (con el Registro de cambios dentro).
No tiene Mis Clases, Cuaderno, Asistencia, Evaluar ni Trabajo compartido.
Todo lo de cada alumno (su programa, sus sesiones, las coordinaciones y sus
documentos: programación, informes y PAP) está en SU PÁGINA, que se abre
pulsándolo en Mi alumnado (ver más abajo). Ya no hay pantallas sueltas de
«Programas», «Coordinaciones» ni «Programación e informes»: son pestañas de
esa página.
En la AGENDA, el horario de sus grupos de apoyo sale solo en la vista semanal
(pulsándolo se abre ese grupo en Mi alumnado, pestaña «Grupos», donde se
cambia).

INICIO DE PT Y AL: el saludo con el trimestre y tres tarjetas:
- SESIONES DE HOY: los grupos que tienen sesión hoy según su horario, por hora,
  con su alumnado. «Registrar» abre el Registro diario en ese grupo; las ya
  anotadas dicen «Registrada».
- AVISOS DE SEGUIMIENTO (cada uno con su botón, que lleva a la pestaña de la
  página del alumno donde se resuelve): al final del trimestre, los informes
  que faltan (cada nombre lleva a sus documentos); las
  sesiones de los últimos 7 días que se quedaron sin registrar (desde la
  primera que se registró de ese grupo), con «Registrar» en ese día; un
  objetivo con 3 veces seguidas «No conseguido» («quizá convenga ajustarlo o
  cambiar el apoyo»); un objetivo del trimestre sin trabajar en ninguna de 3 o
  más sesiones; alumnos sin objetivos este trimestre y alumnos sin grupo.
- EVOLUCIÓN DEL ALUMNADO: una barra por alumno con sus objetivos del trimestre
  según lo último registrado de cada uno (Conseguido, En proceso, No conseguido,
  Sin trabajar) y cuántos lleva conseguidos. Pulsando el alumno se ve cada
  objetivo con un punto por sesión, de color según cómo fue, y «Abrir la
  página de…»; uno sin objetivos este trimestre lleva a su programa.
Sin alumnado todavía, el Inicio muestra tres pasos (alumnado y grupos,
programas, registro) y «Probar con datos de ejemplo».

[apoyo-registro] REGISTRO DIARIO
La entrada de PT y AL para usar en la sesión. Arriba, la fecha (con
flechas para el día anterior y el siguiente, o pulsándola para elegir otra) y
el trimestre, que sale de la fecha (septiembre a diciembre el 1º, enero a marzo
el 2º, abril en adelante el 3º). Debajo, los grupos que tienen sesión ese día
según su horario, por orden de hora, y «Otro grupo…» para registrar uno que no
toca ese día. En el grupo: «Qué trabaja hoy su clase» y, con él escrito, «Cómo
adaptarlo a cada alumno, con IA»: para cada alumno que ha venido, la IA propone
cómo trabajar ese mismo tema con sus objetivos del trimestre (una actividad, el
apoyo o material y cómo saber si lo ha conseguido); sale en su ficha como
«Propuesta para hoy», que se puede retocar. Por cada alumno, «No
ha venido», sus OBJETIVOS DE ESTE TRIMESTRE (los de sus programas de la
especialidad del grupo) con tres botones: ✓ conseguido, – en proceso, ✗ no
conseguido; «CÓMO HA RESPONDIDO»: atención, motivación, conducta y autonomía,
cada una con tres caras (ha ido bien, regular, mal); y una nota. Volver a
pulsar un botón lo desmarca. El micrófono explica cómo dictar con el propio
sistema (Windows + H en Windows, el micrófono del teclado en Android): la app
no graba ni envía audio. En el móvil o la tableta se ve un alumno por pantalla,
con flechas para pasar al siguiente; en el ordenador, todo el grupo a la vista.
Se guarda solo; una sesión sin nada anotado no se guarda.

[apoyo-alumnado] MI ALUMNADO
Dos pestañas. Arriba hay siempre dos botones, «Nuevo alumno» y «Nuevo grupo»,
y cualquiera de los dos crea también lo otro en el mismo paso, sin salir de la
ventana. ALUMNADO: la lista del alumnado que se atiende, de cualquier clase del
centro, con su clase, su curso, su nivel (si está por debajo de su curso se
marca), sus necesidades, sus grupos, cuántos objetivos del trimestre lleva
conseguidos y cuántos avisos tiene. PULSANDO UN ALUMNO SE ABRE SU PÁGINA. «Nuevo
alumno» pide lo mínimo: nombre y apellidos, clase de origen («2º B»), curso en
que está matriculado, nivel de competencia curricular (el curso cuyo currículo
trabaja) y su GRUPO DE APOYO: se marcan los que hay o «Crear un grupo nuevo»
(nombre, dentro o fuera del aula y su horario, y el alumno entra en él al
guardar; si no se escribe nombre, no se crea). Plegado en «Barreras de
aprendizaje, apoyos y notas» (abierto al editar a un alumno que ya existe) están
los apoyos que necesita en el aula (se marcan), sus barreras de aprendizaje (qué
le cuesta, qué le ayuda y sus fortalezas, por ejemplo «le cuesta la
lectoescritura») y las notas: se pueden completar después. AulaPro no guarda el
diagnóstico ni la categoría de necesidades específicas: lo que sirve para adaptar
son las barreras.
GRUPOS («Nuevo grupo»): uno por cada sesión que se da («Lectoescritura, lunes
9:00»; un alumno que se atiende solo es un grupo de uno), con su nombre, si es
dentro o fuera del aula, su horario (una o varias sesiones a la semana, con día,
hora de empezar y de acabar), su alumnado y un color; si el perfil es de PT y de
AL, también de cuál de las dos es. En el alumnado del grupo se marcan los que
hay o se escribe el nombre (y la clase) de uno nuevo y «Añadir»: el alumno se
crea al guardar el grupo, y se completan sus demás datos en su página. El lápiz
de cada grupo lo edita; dentro está «Eliminar» (borra sus registros, pero no al
alumnado). Todo se guarda en el equipo y se vacía con el vaciado de fin de
curso.

[apoyo-alumno] PÁGINA DE CADA ALUMNO
Se abre pulsando un alumno en Mi alumnado (o desde los avisos y la evolución
del Inicio y desde el Registro diario); «← Mi alumnado» vuelve a la lista.
Arriba, su nombre, su clase, su curso, su nivel y sus necesidades, y tres
botones: «Ficha adaptada» (abre Recursos con la ficha ya adaptada a él, ver
RECURSOS: «Adaptada a»), «Agenda visual» (abre la Agenda visual con solo sus
agendas, y las nuevas son para él; «Ver todas» quita el filtro) y «Registrar
sesión» (abre el Registro diario en su grupo de la sesión de ahora o la
siguiente de hoy; si hoy no tiene, en su primer grupo). Debajo, seis pestañas:
- RESUMEN: sus avisos (con el botón que lleva a resolverlos), «Este
  trimestre» (la barra de sus objetivos y cómo va cada uno), sus grupos de
  apoyo con el horario, sus últimas sesiones (cuántas veces ha venido este
  trimestre) y la última coordinación.
- PROGRAMA, COORDINACIONES y DOCUMENTOS: ver los apartados siguientes.
- SESIONES: lo anotado de él en el Registro diario, por trimestre: cada
  sesión con su fecha y su grupo, si no vino, lo que trabajaba su clase, la
  propuesta para ese día, cada objetivo con ✓, – o ✗, cómo respondió (con las
  caras) y la nota. «Abrir en el registro» lleva a esa sesión para cambiarla.
- DATOS: su ficha («Editar» la cambia; dentro está «Eliminar», que borra
  también sus programas y sus registros) y sus grupos, que se marcan o
  desmarcan al momento. En la ficha, «Apoyos que necesita en el aula» (apoyo
  visual, instrucciones cortas, más tiempo, anticipación…) es lo que la IA
  tiene en cuenta para adaptar. INFORME DEL ORIENTADOR: la IA no lo lee. Con
  «Anotar lo que dice el informe» el docente apunta sus fortalezas, las
  orientaciones, los programas que sugiere, los objetivos nuevos, las barreras de
  aprendizaje y los apoyos. Con eso, «Crear sus
  programas con IA» crea los programas con los objetivos del informe y la IA
  propone otros además.

PROGRAMA (pestaña de la página del alumno)
Su plan individual. «Nuevo programa» crea uno por ámbito: en la Comunitat Valenciana, los programas del
apartado D del PAP (comunicación, lenguaje y habla; lectura y escritura;
matemáticas; autonomía personal; conducta; ACIS), con su nombre oficial; en el
resto, ámbitos de partida de PT (lectoescritura, razonamiento
lógico-matemático, atención y funciones ejecutivas…) y de AL (fonética y
fonología, morfosintaxis, pragmática…), o «Otro ámbito…» escrito a mano. Cada
programa tiene la intensidad del apoyo (baja, media, alta) y sus OBJETIVOS:
cada uno con su texto, los trimestres en que se trabaja (botones 1º, 2º, 3º) y,
con el icono del enlace, los criterios de evaluación oficiales del curso de su
NIVEL DE COMPETENCIA (no de su matrícula), que se buscan por código o palabra.
«Proponer objetivos con IA» añade de 4 a 6 objetivos repartidos por trimestres
y enlazados con criterios de su nivel (de Lengua en lectoescritura y lenguaje,
de Matemáticas en matemáticas, de todas en una ACIS, ninguno en atención o
conducta), apoyándose en la normativa de inclusión de la comunidad y en los
autores de referencia; se revisan y se cambian a mano. La IA recibe su nivel,
los apoyos que necesita, sus barreras de aprendizaje y tus notas, con el nombre
cambiado por un código y sin datos de salud. Necesita la clave de la IA.
Debajo de cada objetivo con registros, su GRÁFICA sesión a sesión: un punto por
sesión a tres alturas (✓ conseguido arriba, – en proceso, ✗ no conseguido
abajo), con la fecha al pasar por encima; se ven las 24 últimas. Para una
ficha adaptada a él, el botón «Ficha adaptada» de arriba de su página.

COORDINACIONES (pestaña de la página del alumno)
Lo que el especialista habla con la tutoría, la familia, orientación o el
equipo docente sobre él, y lo que se acuerda, de la más reciente a la más
antigua. «Nueva coordinación»: fecha, con quién (Tutoría, Familia,
Orientación, Equipo docente u Otros), quiénes estuvieron, de qué se habló y
los acuerdos. «Copiar todas para el PAP» copia sus coordinaciones como texto
para pegarlas en el PAP o en un acta. Las
del trimestre llegan a la IA al preparar sus informes, y todas, al preparar su
programación (sin «quiénes estuvieron», que puede llevar nombres de adultos, y
con el nombre del alumno cambiado por un código).

DOCUMENTOS (pestaña de la página del alumno)
Su programación, sus informes y su PAP. En «Nuevo documento» se elige cuál y,
si es trimestral, el trimestre, y «Preparar con IA» lo redacta:
- PROGRAMACIÓN (una por alumno): sus datos y su horario de apoyo,
  justificación y marco normativo, necesidades y punto de partida, objetivos
  por ámbito y trimestre (tal cual de sus programas, con sus criterios
  oficiales), metodología, recursos y materiales, coordinación y evaluación.
- INFORME TRIMESTRAL A LA FAMILIA: lo trabajado y cómo avanza, cómo ha
  respondido, orientaciones para casa y objetivos del próximo trimestre, en
  lenguaje para familias y sin el diagnóstico en la cabecera.
- INFORME TRIMESTRAL AL TUTOR O AL EQUIPO: asistencia a las sesiones (la cuenta
  la app), evolución por programa y objetivo, respuesta en las sesiones y
  propuestas para el aula de referencia.
- SEGUIMIENTO DEL PAP (APARTADO I), solo en la Comunitat Valenciana: la tabla
  «Medidas de respuesta» con una fila por programa y las columnas 1º, 2º y 3º
  trimestre y «Propuesta para el curso siguiente», el progreso global y, en el
  3º, la propuesta de nuevas medidas, con los textos del Documento 7 de la
  Conselleria. Cada vez rellena la columna del trimestre elegido y conserva las
  demás. Lleva el cuadro de firma.
Los datos (objetivos, recuentos del registro diario, medias de cómo ha
respondido, notas, asistencia) los pone la app; la IA solo los redacta, con la
normativa de la comunidad y los autores de referencia, y no inventa logros. Un
informe trimestral nuevo del mismo trimestre sustituye al anterior (lo
pregunta). La lista «Sus documentos» abre cada uno para retocarlo (se guarda
solo), lo exporta a PDF o a Word, o lo elimina.
ADAPTACIÓN CURRICULAR SIGNIFICATIVA, en Andalucía, la Comunitat Valenciana,
Cataluña y Madrid, con el modelo de cada una: la ACS en los cuatro bloques de
Séneca (Andalucía), la ACIS del PAP de ITACA (Comunitat Valenciana), el PI
(Cataluña) y la ACS por área de Raíces (Madrid). Lo que sigue es la de
Andalucía; en las otras cambian los apartados y se añade lo suyo (abajo).
Una por área y para todo el curso. Se elige el área y
«Nueva ACS». 1) Datos generales y dictamen: fecha del informe de evaluación
psicopedagógica, curso de referencia (al que se rebaja el área; la app dice el
desfase con el curso en que está matriculado), justificación del desfase y el
profesorado responsable (tutor o tutora, especialista y profesorado de la
materia; sus nombres nunca van a la IA). 2) Selección curricular: las
competencias específicas, los criterios de evaluación y los bloques de saberes
básicos del currículo andaluz de ese curso, marcados de la lista oficial
(marcar un criterio marca su competencia); «Proponer la selección con IA» los
elige de esa lista con las estrategias y redacta la calificación. 3)
Metodología y calificación: estrategias metodológicas y organizativas para
marcar, otras escritas a mano, los instrumentos de evaluación adaptados con su
peso (deben sumar 100 %) y los criterios de calificación. 4) Seguimiento: por
trimestre, cada criterio y cada bloque elegido con su grado (No iniciado, En
proceso, Conseguido), observaciones y las medidas de ajuste. La app avisa, sin
impedir guardar, si el alumno no tiene marcada ninguna necesidad educativa
especial, si el desfase es de menos de dos cursos, si falta la fecha del
informe o si los pesos no suman 100. Sale en PDF y en Word con las firmas.
En la Comunitat Valenciana, la ACIS lleva además el orientador u orientadora,
la fecha del informe sociopsicopedagógico y de la resolución de la dirección,
las barreras y fortalezas (empiezan con sus necesidades y las fortalezas del
informe del orientador), las horas de PT y AL dentro y fuera del aula, la nota
de cada trimestre con las siglas ACIS y la decisión de promoción en el tercer
trimestre. En Cataluña, el PI lleva el referente del PI, las fechas del
informe de reconocimiento de NESE del EAP, de inicio, de vigencia y de
aprobación en la CAD, los apoyos intensivos (SIEI, educación especial y AL),
si cada criterio se prioriza o se modifica y qué hace el alumno respecto a la
actividad del aula, y los acuerdos y la conformidad de la familia; no avisa
del desfase ni pide necesidades educativas especiales. En Madrid, la ACS lleva
la fecha de la evaluación psicopedagógica y del dictamen de escolarización
(del EOEP o del departamento de orientación), el nivel de competencia
curricular, las horas de apoyo y la nota de cada trimestre con asterisco.

[apoyo-agenda-visual] AGENDA VISUAL
Secuencias con pictogramas o con fotos del propio docente para anticipar una
sesión, el día o una rutina. Desde la página de un alumno («Agenda visual»)
se ven solo las suyas; «Ver todas» enseña el resto. Cada agenda tiene título, para quién (un alumno o
«Plantilla, sin alumno») y sus pasos en orden. «Nueva agenda» o, sin ninguna
todavía, una de las plantillas («Mi sesión de apoyo», «Rutina de entrada», «Ir
al baño»). En el editor, «Añadir paso» abre los PICTOGRAMAS (unos 340, por
categorías: rutinas, en clase, material, acciones, cómo me siento, personas,
comida, lugares, juego, cuándo, y los de iniciar y terminar una actividad, el
material manipulativo como la plastilina, el lenguaje y el habla y la calma,
con buscador) o «MIS
FOTOS» («Añadir una foto»: se guarda reducida en el perfil, en este equipo, y no
se envía a ninguna parte). Se pueden añadir varios seguidos y cerrar con
«Listo». Cada paso tiene su texto, que se cambia, y flechas para moverlo antes o
después. En la lista de agendas: «Mostrar» la enseña a pantalla completa para
el alumno (se toca cada paso al hacerlo y se tacha; el siguiente queda
marcado; «Volver a empezar» y «Cerrar»), y los botones de editar, guardar en
PDF para imprimir (una tarjeta por paso, para recortar, con la atribución de
Mulberry al pie), duplicar y eliminar. Al vaciar el curso, en PT y AL se
conserva el alumnado de apoyo con sus grupos, sus programas, sus adaptaciones y
sus agendas; se borran los registros de las sesiones, las coordinaciones, los
cierres de trimestre y los documentos.

[audit] REGISTRO DE CAMBIOS
Se abre desde Configuración › Registro de cambios.
Quién cambió qué y cuándo: notas, alumnos, asistencia, evaluaciones… Con filtros
y buscador, y se descarga en Excel (.xlsx), con lo que se ve filtrado (arriba dice qué filtro tenía). Útil cuando dos docentes comparten trabajo o
para justificar un cambio de nota.

[profile] CONFIGURACIÓN
Se abre desde abajo del menú o pulsando tu nombre arriba a la
izquierda. Es una cuadrícula de TARJETAS; cada una se abre al pulsarla y se
vuelve con «← Configuración»:
- PERFIL: nombre, apellidos, centro, especialidad, curso escolar, comunidad
  autónoma y el TIPO DE DOCENTE: «Docente de aula», «Educación Física» (con la
  casilla «También soy tutor o tutora») o «PT y AL» (con las casillas
  «Pedagogía Terapéutica (PT)» y «Audición y Lenguaje (AL)»). Al cambiarlo
  cambian el menú y el Inicio; no se borra nada.
- CLAVE DE LA IA: la CLAVE API GRATUITA DE GOOGLE que activa toda la IA, en dos
  pasos. Una clave es un código personal, como una contraseña, que da Google.
  PASO 1: marcar la casilla («Acepto el uso de la IA en AulaPro y las
  responsabilidades que conlleva»; «Leer la información», al lado, abre un panel
  con lo que se envía a Google y lo que no) y pulsar «Abrir AI Studio de Google»
  (encima, tres dibujos enseñan qué habrá que tocar allí); sin
  marcarla no se sigue. Quien ya la tiene pulsa «Ya tengo la clave». PASO 2: en
  la página de Google, entrar con la cuenta, aceptar sus condiciones y pulsar el
  icono de copiar de la clave que ya sale hecha (si no hay ninguna, «Create API
  key»). Al volver a AulaPro la clave se pega sola en Chrome y Edge, si el
  navegador pregunta y se le permite; si no, «Pegar mi clave» (o Ctrl+V). Se
  guarda y se comprueba que funciona. Si sale «Falta un último paso con el
  móvil», Google pide verificar una vez que hay una persona: «Verificar en la
  página de Google», escanear el código con el móvil y volver. La clave no se
  puede conseguir sin entrar en la página de Google: Google no lo permite. «¿Cuánto da de sí el plan gratuito?», plegado, explica
  el plan gratuito: las situaciones de aprendizaje usan Gemini Helium y, si
  se acaba su cupo del día, no responde o se corta, Gemini 4 Hydrogen, Gemini 3.8
  Flash y Gemini 3.5 Flash-Lite, en ese orden y sin hacer nada (al crearla,
  «Modelo de IA» deja empezar por otro de los cuatro; la SdA dice arriba
  «Creada con…» el modelo que la redactó); las
  demás tareas grandes (fichas, informes, rúbricas, dianas) usan Gemini 3.8
  Flash, unas 20 al día; el resto, Gemini 3.5 Flash-Lite, unas 500 al día. Si se
  gastan las 20, sigue sola con Flash-Lite hasta las 9:00. Debajo, «Cupo de hoy
  de cada modelo» dice de Gemini Helium, 4 Hydrogen, 3.8 Flash y 3.5 Flash-Lite si están
  disponibles o «Agotado hasta las 9:00» (lo mismo marca el selector «Modelo de
  IA» de la SdA, que dice con cuál empezará la app). Cuánto queda exactamente no
  lo puede saber la app: Google no lo dice, solo avisa cuando se acaba, y lo
  gastado con la misma clave en otro dispositivo no se ve. La cifra exacta está
  en Google AI Studio, en el enlace «Ver mi uso exacto en Google AI Studio».
  Si el modelo grande no empieza a responder en 30 segundos (a veces Google
  va saturado), la app pasa sola a Flash-Lite y no vuelve a probar el grande
  hasta pasados 10 minutos: nunca se queda en «Creando…» para siempre.
- IDIOMA: castellano, inglés o catalán.
- APARIENCIA: color de la interfaz y modo «Automática» (sigue el sistema),
  «Clara» u «Oscura», y TAMAÑO DE LAS LETRAS: «Estándar» o «Grande» (agranda las
  letras de toda la aplicación y se recuerda en el dispositivo; no cambia con el perfil).
- SEGURIDAD: contraseña opcional para abrir el perfil.
- DATOS Y COPIAS: descargar o cargar un archivo con todo (copia de seguridad o
  para llevar a otro equipo), ver la carpeta donde se guardan los datos y el
  VACIADO DE FIN DE CURSO, que borra clases, alumnos, notas, evaluaciones,
  asistencia, informes y el alumnado de PT y AL y conserva rúbricas, dianas, reuniones y formaciones
  (hace una copia antes).
- LICENCIA: de dónde viene la licencia de AulaPro, cuándo se comprobó y hasta cuándo vale sin
  conexión. «Docente fundador/a» = la usaba antes de que saliera a la venta: con su cuenta es gratis
  para siempre. «Acceso anticipado gratuito» = la versión de lanzamiento: gratis y sin tarjeta hasta
  que se abra la venta, prevista para el 1 de septiembre de 2027; entonces hay que suscribirse (con la oferta de
  lanzamiento, 9,90 € el primer año si se suscribe hasta el 31 de octubre de 2027; después, 14,99 € al
  año). «Licencia activa» = suscripción comprada: con el correo de la cuenta de Google o de Microsoft
  se activa sola en todos sus dispositivos; una clave escrita a mano (otro correo o un pack) vale en
  2 navegadores, y se ve el final de la clave y el botón «Desactivar en este equipo».
- REGISTRO DE CAMBIOS: quién cambió qué y cuándo.
Los avisos de «Configurar la IA» de otras pantallas abren esos dos pasos ahí mismo.

=== PREGUNTAS FRECUENTES ===
- «¿Hay AulaPro para tableta / móvil / Android / iPhone?»: sí. AulaPro es una web y funciona en el
  navegador de cualquier ordenador, tableta o móvil (Windows, Mac, Android, iPhone, iPad, Chromebook);
  se puede añadir a la pantalla de inicio como una app. En el móvil el menú se abre con el botón ☰ de la
  barra de arriba (el avatar lleva a Configuración) y las tablas anchas, como el cuaderno, se desplazan
  de lado con el dedo. Si guarda en Google Drive u OneDrive, tiene su trabajo en todos sus dispositivos;
  si lo guarda solo en el navegador, cada dispositivo tiene el suyo: para pasarlo, «Descargar mis datos»
  en uno y «Cargar desde archivo» en el otro. Las antiguas apps de Windows y Android ya no reciben versiones
  nuevas: quien las usaba descarga sus datos en ellas y los carga en la web.
- «¿Cuánto cuesta?» / «¿Es gratis?»: ahora está en acceso anticipado gratuito, sin tarjeta, hasta que se
  abra la venta, prevista para el 1 de septiembre de 2027. Después es una suscripción anual: con la oferta de
  lanzamiento, 9,90 € el primer año si se suscribe hasta el 31 de octubre de 2027; después, 14,99 € al año.
  Hay packs para 5 y 10 docentes, devolución en 14 días y se cancela cuando quiera. Nada se cobra solo:
  al cerrarse el acceso gratuito, la app se bloquea hasta que se suscriba, y su trabajo no se borra (lo
  puede descargar con «Descargar mis datos»). Precios y condiciones, en aulapro.app.
- «Me pide una clave de licencia» / «He cambiado de dispositivo»: si compró con el correo de su cuenta de
  Google o de Microsoft, la licencia se activa sola al entrar con esa cuenta, en todos sus dispositivos.
  Si compró con otro correo o tiene un pack, escribe la clave que recibió por correo; vale en 2
  navegadores a la vez (para pasarla a otro, en el viejo Configuración → Licencia → «Desactivar en este
  equipo»). Si dice que se ha alcanzado el máximo y el navegador viejo ya no existe, que escriba a
  contacto@aulapro.app. Durante el acceso anticipado gratuito no hace falta clave.
- «¿Dónde se guardan mis datos?»: en el navegador de este dispositivo y, si lo eligió, también en su
  Google Drive u OneDrive o en una carpeta del ordenador (Configuración → Datos y copias). Nunca en un
  servidor de AulaPro.
- «¿Cómo hago copia de seguridad?»: Configuración → Datos y copias → «Descargar mis datos». Da un archivo que se
  guarda donde se quiera y se puede volver a importar.
- «¿Cómo paso al curso siguiente?»: Configuración → Datos y copias → «Final de curso» → «Empezar curso nuevo».
  Guía paso a paso sin rehacerlo todo: primero se descarga la copia del curso que acaba (obligatoria);
  después se dice qué clases suben de curso con su alumnado, cuáles se quedan vacías para un grupo nuevo y
  cuáles se van, y si se conservan el horario y las categorías y los pesos del cuaderno. Se conservan las
  rúbricas, las dianas, las escalas, las situaciones de aprendizaje, las fichas y las sesiones (sin fecha), y
  empiezan limpias las notas, las evaluaciones, la asistencia, las anotaciones, los informes y las mesas;
  antes de aplicar se ve el resumen. Para consultar o recuperar el curso anterior se carga su copia con
  «Cargar desde archivo», que devuelve también el curso escolar al perfil. «Vaciar el curso» sigue en la
  misma tarjeta para empezar de cero.
- «No me funciona la IA»: casi siempre es la clave API. Revisar en Configuración →
  Clave de la IA que esté pegada (con «Pegar mi clave» se comprueba sola), y probar de nuevo con cualquier función de IA:
  el error que salga (clave inválida, sin permiso, límite alcanzado…) dice
  qué pasa. Si dice que se ha alcanzado el límite, es la cuota gratuita de
  Google: si es por minuto, esperar un minuto; si es el cupo del día, se renueva a las 9:00.
- «¿Cómo guardo en PDF?»: el PDF se crea con el diálogo de imprimir del navegador: en «Destino», elegir
  «Guardar como PDF». Word funciona siempre.
- «¿Se actualiza sola?»: sí. Es una web: al abrirla, la versión nueva se pone sola. Las antiguas apps de
  escritorio y de Android ya no reciben versiones nuevas.
- «¿La IA ve los nombres de mis alumnos?»: no. Se cambian por códigos antes de
  enviar nada a Google y se vuelven a poner al recibir la respuesta. Un
  documento del alumnado se lee en el dispositivo y viaja solo su texto, sin
  nombres; en una foto de un trabajo, se tapa antes el nombre.
- «¿Hay modo oscuro?»: sí, en Configuración → Apariencia (Automática, Clara u
  Oscura).
- «Se me cerró la reunión sin guardar»: al volver a Reuniones (o Formaciones)
  sale un aviso para Recuperar lo escrito; se autoguarda cada minuto.
- «Se me cerró la ficha (o la SdA, la rúbrica…) sin guardar»: al volver a esa
  pantalla sale un aviso con «Continuar» y «Descartar».
- «Quiero probar sin meter datos reales»: en la pantalla de bienvenida,
  «Explorar con datos de ejemplo»; o en Inicio, «Cargar datos de ejemplo».
  Los del docente de aula traen diez clases de seis alumnos: de 1º a 4º de
  ESO con Matemáticas y de 1º a 6º de Primaria, cada una con un área. El
  cuaderno de cada una cuenta un 40% las pruebas, un 40% las tareas y un 20%
  el trabajo diario y actitud (40 + 40 + 20, y se cambia pulsando cada uno). Hay rúbricas, una
  diana y evaluaciones con competencias clave y criterios oficiales, y la
  Diana competencial de cada alumno ya está rellena.
- «Empiezo de cero, ¿por dónde?»: Mis Clases (crear la clase y sus alumnos) →
  Cuaderno de Notas (categorías con sus pesos) → ya se pueden poner notas, pasar
  lista y sacar actas e informes.
`;

/** Instrucciones del asistente de ayuda. */
export function helpSystemPrompt(lang: Lang, section: string): string {
  const idioma = lang === 'en'
    ? 'Answer in clear, friendly English.'
    : lang === 'ca'
      ? 'Respon SEMPRE en català, amb un to proper i directe, de tu. El manual és en castellà: tradueix al català els noms de pantalles i botons tal com els veu el docent (per exemple «Configuració», «Les meves classes», «Quadern de notes»).'
      : 'Responde en español de España, con tono cercano y directo, de tú.';

  return [
    lang === 'en'
      ? 'You are the built-in help assistant for AulaPro, a web app for teachers. You explain how to USE THE APP.'
      : 'Eres el asistente de ayuda de AulaPro, una aplicación web para docentes. Explicas CÓMO SE USA LA APLICACIÓN.',
    idioma,
    lang === 'en' ? 'RULES:' : 'REGLAS:',
    [
      lang === 'en'
        ? '1. Answer ONLY from the manual below. If something is not in it, say plainly that you are not sure instead of guessing — an invented button sends the teacher on a wild goose chase.'
        : '1. Responde SOLO con lo que dice el manual de abajo. Si algo no está, di con naturalidad que no lo sabes seguro en vez de suponerlo: un botón inventado manda al docente a dar vueltas para nada.',
      lang === 'en'
        ? '2. Be brief and practical: the exact route (“Sidebar → My Classes → New class”) and the steps in order. Two or three short paragraphs at most, or a short list.'
        : '2. Sé breve y práctico: la ruta exacta («barra lateral → Mis Clases → Nueva clase», o «Documentos → Actas» para las pantallas agrupadas) y los pasos en orden. Dos o tres párrafos cortos como mucho, o una lista breve.',
      lang === 'en'
        ? '3. You do NOT see the teacher\'s classes, students or marks. If they ask about their own data (“how is Student 1 doing?”), point them to the Gradebook’s “Consulta IA” tab, which does.'
        : '3. TÚ NO VES las clases, los alumnos ni las notas de este docente. Si te preguntan por sus datos («¿cómo va Alumno 1?»), mándalos a la pestaña «Consulta IA» del Cuaderno de Notas, que es la que sí los ve.',
      lang === 'en'
        ? '4. When your answer points to one screen, end the message with its marker on its own line: [IR:id] (for example [IR:classes]). Only one, only from the manual’s ids, and never mention the marker in the text.'
        : '4. Cuando tu respuesta lleve a una pantalla concreta, termina el mensaje con su marca en una línea aparte: [IR:id] (por ejemplo [IR:classes]). Solo una, solo de los identificadores del manual, y no menciones nunca la marca en el texto.',
      lang === 'en'
        ? '5. If the question has nothing to do with the app, say so kindly and offer to help with the app instead.'
        : '5. Si la pregunta no tiene nada que ver con la aplicación, dilo con amabilidad y ofrécete a ayudar con la aplicación.',
    ].join('\n'),
    lang === 'en'
      ? `The teacher is currently on the “${section}” screen; take it into account when it helps.`
      : `Ahora mismo el docente está en la pantalla «${section}»; tenlo en cuenta si viene al caso.`,
    lang === 'en' ? '=== MANUAL ===' : '=== MANUAL ===',
    MANUAL,
  ].join('\n\n');
}
