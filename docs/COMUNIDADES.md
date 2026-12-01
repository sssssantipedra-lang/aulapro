# Comunidades autónomas: Comunitat Valenciana, Cataluña, Madrid y Andalucía

Decisiones tomadas el 2-10-2026 con el dueño.

Estado (2-10-2026):

- Hecho: registro de comunidades y de sus decretos (`src/lib/curriculum/comunidades.ts`), mecanismo de carga con vuelta al estatal (`cargar.ts`), comunidad en el perfil (guardado en escritorio y navegador, selector obligatorio al crear, edición en Perfil), aviso único a los perfiles antiguos e insignia en la barra lateral. La clase se crea eligiendo etapa y curso y marcando sus asignaturas de la lista oficial del currículo (decisión del dueño, 2-10-2026), con «Editar clase» nuevo. La SdA usa el currículo de la comunidad, pregunta la materia que no está clara, guarda la cita del decreto (`SdaContent.normativa`) y la lleva al PDF y al Word; el aviso de que se usó el estatal sale solo en pantalla.
- Comunitat Valenciana, Primaria: hecha, en castellano y en valenciano. Las 9 áreas del artículo 9 con sus competencias y criterios del 96/2026, los saberes básicos del 106/2022 y Educación en Valores entera del 106/2022, todo extraído de los PDF oficiales y comprobado (ver «Comunitat Valenciana» más abajo). Está en `CARGADORES`: un perfil de la Comunitat Valenciana ya trabaja con su decreto en Primaria, en la lengua de la app (en inglés, el castellano).
- Comunidad de Madrid, Primaria: hecha (3-10-2026). Las 7 áreas del artículo 7, Educación en Valores (solo en quinto) y las dos que puede añadir el centro (Segunda Lengua Extranjera y Tecnología y Robótica), extraídas del anexo II del 61/2022 y comprobadas (ver «Comunidad de Madrid» más abajo). Está en `CARGADORES`.
- Comunidad de Madrid, ESO: hecha (3-10-2026). Las 21 materias del anexo II del 65/2022, curso a curso, con lo que añade el 59/2024 a Geografía e Historia, y Educación en Valores del Real Decreto 217/2022 con lo que le añade Madrid (ver «Comunidad de Madrid» más abajo). Está en `CARGADORES`.
- Comunitat Valenciana, ESO: hecha (4-10-2026), en castellano y en valenciano. Las 29 materias con currículo de los anexos III y IV del 107/2022, con lo que sustituye y añade el 66/2024 (Biología y Geología, Matemáticas, Música y Finanzas y Consumo Responsables), extraídas de los PDF oficiales y comprobadas (ver «ESO (107/2022 y 66/2024)» más abajo). Está en `CARGADORES`.
- Cataluña, Primaria y ESO: hechas (4-10-2026), en catalán (el decreto solo se publica en catalán). Las 10 áreas del annex 2 y las 25 materias del annex 3 del Decret 175/2022, con competencias, criterios y saberes por ciclo o curso, extraídas del PDF y comprobadas (ver «Cataluña» más abajo). Está en `CARGADORES`.
- Cuaderno e informes (7-10-2026): la pestaña «Por competencias» del cuaderno y las competencias específicas en los informes que redacta la IA (ver «Evaluación por competencias específicas» en «Estructura técnica»).
- Calendario escolar (11-10-2026): hecho para el curso 2026-2027 de las tres comunidades, en la Agenda, y la tarea que vigila los boletines y propone el curso siguiente (ver «Calendario escolar»).
- Andalucía, Primaria y ESO: hechas (3-11-2026, rama `curriculo-andalucia`, pendiente de fusionar después de la salida a la venta), en castellano. Las 7 áreas de Primaria con Educación en Valores y Segunda Lengua Extranjera, con los criterios de cada curso, y las 30 materias de la ESO de los anexos II y III de sus órdenes de 30 de mayo de 2023 (ver «Andalucía» más abajo). Está en `CARGADORES`. Calendario escolar de siete de las ocho provincias (falta Jaén), con la provincia en el perfil.
- El resto de comunidades usan el estatal, avisando.

Hoy la app lleva solo las enseñanzas mínimas estatales (RD 157/2022 de Primaria y RD 217/2022 de la ESO), copiadas al pie de la letra en `src/lib/curriculum/data/`. Este documento recoge cómo pasa a llevar el decreto de cada comunidad.

## Cómo se trabaja

- Nada de esto entra en la versión que activa la venta. Esa versión cambia la licencia y tiene que ser lo más estable posible. Esta línea de trabajo va en ramas aparte y sale como actualización después.
- La web (`web/sitio/`) se publica sola cuando llega un cambio a `master`. Mientras esta línea no se haya fusionado, tampoco cambia la web.
- Orden: primero la estructura y la Comunitat Valenciana completa (Primaria y ESO), después Cataluña y Madrid. Con la estructura validada con una comunidad, las otras dos son solo datos.
- Etapas: solo Primaria y ESO. Infantil y Bachillerato quedan fuera, cada uno es un módulo aparte.
- Alcance: situaciones de aprendizaje (SdA), rúbricas, dianas, cuaderno e informes con el currículo de la comunidad, y calendario. Hecho todo menos el calendario: SdA, rúbricas y dianas desde el 3-10-2026; cuaderno e informes, el 7-10-2026 (decisión del dueño: el currículo de cada comunidad, también ahí).

## Decisiones

### Dónde se elige la comunidad

- En el perfil del docente. Una vez fijada, todo parte de esa decisión. No hay selector de comunidad en cada SdA.
- Perfil nuevo: obligatoria. La lista incluye «Fuera de España / no aplica», que usa el currículo estatal.
- Perfiles ya creados, sin comunidad: un aviso al abrir el perfil pide elegirla, una sola vez. Mientras no la elijan, se usa el estatal.
- La lista trae las 19 (17 comunidades y Ceuta y Melilla), en dos grupos (decisión del dueño, 3-10-2026): «Decreto autonómico actualizado», las que tienen su decreto copiado (con la etapa entre paréntesis si es solo una), y «Decreto estatal (RD 157/2022 y RD 217/2022)», las demás y «Fuera de España». De las que siguen el estatal se dice eso, que siguen el currículo estatal, sin «próximamente» ni «aún no».
- Por comprobar en la fuente: si Ceuta y Melilla (gestión del Ministerio) usan el estatal tal cual o una orden propia. Hasta comprobarlo, se tratan como el resto de comunidades sin decreto copiado.

### Qué se adapta a la comunidad

- Sí: el currículo oficial en las SdA, en las rúbricas y dianas, en el cuaderno y en los informes, y el calendario escolar.
- No por ahora: el idioma de la app por defecto, ni el vocabulario de los documentos exportados. Se pueden retomar.

### Idioma del texto oficial

- Se muestra el texto oficial literal, en el idioma en que la comunidad lo publica. Nunca se traduce el texto legal.
- Cataluña: catalán, aunque la app esté en castellano.
- Comunitat Valenciana: si el DOGV publica versión en castellano y en valenciano, se guardan las dos y se usa la del idioma de la app.
- La SdA que redacta la IA sigue el idioma de la app, como hasta ahora.

### Clase

- Al crear o editar una clase se eligen etapa y curso (obligatorios) y se marcan las asignaturas de la lista oficial de ese curso, con el nombre que les da el currículo de la comunidad del perfil (decisión del dueño, 2-10-2026: hay pocos usuarios, así que no hace falta conservar el modo antiguo de escribirlas a mano).
- Las que no están en la lista (Religión, Tutoría…) se añaden aparte y quedan en modo libre (`materiasOficiales[asignatura] = null`).
- Cada asignatura oficial guarda el identificador de su materia (`CurriculumEntry.id`), no solo el nombre: así sigue valiendo si el docente cambia el idioma de la app y el currículo se abre en el otro idioma. En el estatal el identificador es el nombre; en la Comunitat Valenciana tendrá que ser el mismo en los dos archivos de idioma.
- Las clases anteriores, con asignaturas escritas a mano, siguen funcionando: al editarlas se piden etapa y curso, se conserva lo que se sabía de cada asignatura (alias seguro como «Mates») y el resto queda en modo libre. En la SdA, un área sin materia clara pregunta cuál es y se recuerda en la clase.
- Los alias (`mapeoMaterias.ts`) apuntan a identificadores de materia, no a nombres, y cada comunidad tiene los suyos: «Música» es «Educación Artística» en el estatal y «Música y Danza» en la Comunitat Valenciana. Llevan también las formas en valenciano y catalán. Lo que es ambiguo en una comunidad no empareja ahí: «Educación Artística» en la Comunitat Valenciana (son dos áreas) o «Lengua y Literatura» (puede ser cualquiera de las dos lenguas oficiales). Una prueba impide que un alias pueda caer en dos materias del mismo currículo (decisión del dueño, 3-10-2026).
- El nombre de una asignatura es el que tenía al crearse, aunque la app cambie de idioma: de ese nombre cuelgan el cuaderno, las rúbricas, las dianas y las categorías de nota. El formulario de la clase reconoce cada asignatura oficial por su identificador, así que con la app en valenciano una clase creada en castellano tiene marcada «Matemàtiques» y su asignatura sigue llamándose «Matemáticas» (el dueño lo dejó a criterio de Claude, 3-10-2026).
- Nunca se mezclan decretos de distintas comunidades dentro de una SdA.
- Una SdA guardada conserva el decreto con el que se creó (se guarda la cita en la propia SdA). Cambiar de comunidad en el perfil no reescribe las SdA que ya existen.

### Currículo en la app

- Cada decreto va empaquetado dentro de la app, igual que los estatales. No se descarga. Decidido el 3-10-2026 (el dueño lo dejó a criterio de Claude): los decretos cambian cada pocos años y la app ya se actualiza sola; descargarlos añadiría una conexión y un punto de fallo sin ganar nada. Cuando exista el canal de descarga del calendario, si un decreto cambiara entre dos versiones de la app, la corrección podría llegar por ese canal, con comprobación de huella y de totales.
- Solo se carga el de la comunidad del perfil (importación dinámica).
- Cada decreto lleva su test de totales oficiales, como los estatales (`index.test.ts`).
- Añadir una comunidad implica una versión nueva de la app, con las esperas de Microsoft Store y Google Play.

### Qué se ve

- Insignia con la comunidad en la barra lateral, bajo el nombre del docente, que lleva a Perfil.
- En cada SdA, una línea de fuente con el decreto y su boletín, por ejemplo «Currículo: Decreto 106/2022, de 5 de agosto (DOGV)». La misma cita va al PDF y al Word.
- En la SdA, cada área con el texto literal del decreto lleva la marca «Texto oficial» (`SdaArea.oficial`); las que redactó la IA, ninguna. Solo en pantalla: el PDF y el Word llevan la cita, como el aviso del estatal (decisión del dueño, 3-10-2026).
- La ficha de ejercicios muestra su área en «Mis fichas» y la lleva impresa, en el PDF y en el Word, delante de nombre, fecha y clase (decisión del dueño, 3-10-2026).

## Calendario escolar

- Incluye inicio y fin de curso, vacaciones y festivos de la comunidad. Los festivos locales los añade el docente como un evento, porque dependen del municipio.
- En el calendario mensual de la Agenda, el festivo es un día sombreado con su nombre al pulsarlo, y las vacaciones una franja continua. Los eventos del docente siguen con sus puntos de color.
- Los festivos se guardan aparte de los eventos del docente (`calEvents`). Borrar los antiguos nunca toca lo que el docente haya escrito.

### Actualización automática

- Confirmado por el dueño el 3-10-2026: automático.
- Una tarea programada vigila los boletines oficiales de cada comunidad. Cuando aparece el calendario del curso siguiente, extrae las fechas, las valida y abre un cambio con el enlace al boletín.
- El dueño aprueba el cambio con un clic. Al aprobarlo se publica, y las apps lo descargan. No se publica nada sin que alguien lo haya visto.
- Comprobaciones automáticas antes de proponer el cambio: las fechas existen y caen dentro del curso, la cantidad de festivos es razonable y la fuente está enlazada.
- Entrega: un JSON estático que se publica con la web, con el flujo ya existente de `web.yml`. La app lo descarga al abrirse, lo guarda en local y sigue funcionando sin conexión con lo último guardado. Lleva además un calendario de serie por si no hay conexión la primera vez.
- Se conservan el curso actual y el siguiente. Los anteriores se borran.
- Si falta el curso en curso, se avisa «El calendario de este curso aún no está disponible» y la Agenda sigue como hoy.

### Consecuencias para la privacidad (regla 1 de `CLAUDE.md`)

- Es una conexión nueva de la app. No envía datos del docente, solo descarga.
- En el mismo cambio hay que actualizar `web/sitio/privacidad.html` en los tres idiomas, y revisar cualquier frase de la web que diga que la app solo se conecta para la licencia y la IA.

### Cómo quedó (11-10-2026)

- Datos: `web/sitio/calendario-escolar.json`, uno por comunidad y curso: la norma que lo fija (en el idioma en que se publicó), el enlace, `verificado`, el primer y el último día de clase de Primaria y de la ESO, las vacaciones y los días no lectivos con su nombre en castellano (la app los traduce con `t()`). La app lo importa tal cual como calendario de serie, así que hay un solo archivo.
- `src/lib/calendarioEscolar.ts`: `validarArchivo` (fechas que existen y caen dentro del curso, de septiembre a agosto; como mucho 6 periodos de vacaciones y 30 días no lectivos; la fuente enlazada con `https://`; solo las comunidades con calendario y, en Andalucía, con su provincia; un calendario malo invalida el archivo entero), `diaEscolar`, `marcasDelDia` y `actualizarCalendarios`, que descarga el publicado una vez por sesión (10 segundos como mucho, sin credenciales) y se queda con él si es válido y su `actualizado` es más nuevo que el de serie o el guardado (`localStorage`, `aulapro_calendario_escolar`). Al guardar borra los cursos pasados. `App.tsx` lo llama al abrir un perfil de una comunidad con calendario.
- `web/sitio/_headers`: CORS abierto y una hora de caché para el JSON, porque la app de escritorio y la de Android no tienen el origen aulapro.app.
- Agenda, vista mensual: los días no lectivos sombreados (en rojo suave, salvo los que caen en fin de semana), las vacaciones en una franja del color de la app, y la leyenda con la norma debajo del mes. Al pulsar un día, su nombre y el primer o el último día de clase de las etapas de las clases del docente (las dos si ninguna tiene etapa). Si la comunidad tiene calendario pero no el del curso que se mira: «El calendario de este curso aún no está disponible.» Para las demás comunidades no se dice nada.
- Fuentes del curso 2026-2027:
  - Madrid: Orden 2034/2026, de 25 de mayo (BOCM núm. 131, de 4 de junio de 2026), leída en el BOCM: `verificado: true`. Los festivos de 2027 de la Comunidad de Madrid y los nacionales no se conocían al publicar la orden; dentro del periodo lectivo de 2027 no cae ninguno conocido (Jueves y Viernes Santo y el 6 de enero, en vacaciones; el 1 de mayo es sábado). Si Madrid traslada el 2 de mayo (domingo) al lunes 3, se añade.
  - Comunitat Valenciana: Resolución de 15 de junio de 2026, de la Dirección General de Centros Docentes (DOGV núm. 10387, de 18 de junio de 2026). Comprobada el 11-10-2026 con el texto del DOGV en valenciano que subió el dueño (`docs/Normativa Comunitat Valenciana/Calendari escolar 2026-2027 (DOGV 10387).pdf`, CVE DOGV-V-2026-20810): inicio y fin, vacaciones (apartado cuarto) y los cuatro festivos (apartado quinto) coinciden. `verificado: true`. El título en castellano sigue el de la versión en valenciano; los ayuntamientos pueden fijar hasta tres días no lectivos locales, que añade el docente.
  - Cataluña: Ordre EDF/66/2026, de 22 d'abril (DOGC núm. 9653, de 27 d'abril de 2026), que fija los cursos 2026-2027, 2027-2028 y 2028-2029. Fechas comprobadas el 11-10-2026 con el calendario oficial de la Generalitat que subió el dueño (`docs/Normativa Cataluña/Calendari escolar 2026-2027 (Generalitat).pdf`, una infografía: los festivos solo salen pintados, y son el 11 de septiembre, el 12 de octubre y el 8 de diciembre): `verificado: true`. El número y la fecha de la orden salen de fuentes que coinciden, no del DOGC, que está bloqueado desde el entorno de Claude. Los cuatro días de libre elección los elige cada centro, así que no van. Con el texto de la orden se pueden añadir también los dos cursos siguientes.
  - Cataluña, texto oficial (18-10-2026): el dueño subió el texto de la orden tal como lo publica el portal jurídico de la Generalitat (`docs/Normativa Cataluña/Calendari escolar 2026-2029 (Ordre EDF-66-2026, DOGC).xml`, ELI `https://portaljuridic.gencat.cat/eli/es-ct/o/2026/04/22/edf66`). Confirma el curso 2026-2027 tal como estaba (artículos 3 y 4: Primaria y ESO del 8-9-2026 al 21-6-2027; Navidad del 22-12 al 7-1; Semana Santa del 20 al 29-3) y fija los dos siguientes, que se añadieron: 2027-2028 (del 8-9-2027 al 22-6-2028; Navidad del 22-12 al 9-1; Semana Santa del 8 al 17-4) y 2028-2029 (del 8-9-2028 al 22-6-2029; Navidad del 22-12 al 7-1; Semana Santa del 24-3 al 2-4). **Los festivos de esos dos cursos no salen en la orden** (los fija cada año el Departament d'Empresa i Treball): se pusieron solo los de fecha fija que caen en día lectivo (12 de octubre, 1 de noviembre, 6 y 8 de diciembre, 1 de mayo y, en 2028, la Diada del 11 de septiembre, que en 2027 es sábado). Falta lo que añada Treball (por ejemplo, el lunes de Pascua granada) cuando lo publique; los cuatro días de libre elección y los dos festivos locales los pone cada centro.
- Cataluña: la fecha de la Ordre EDF/66/2026 (22 de abril) y la de su publicación (27 de abril de 2026) están comprobadas con los metadatos ELI del Portal Jurídic de Catalunya (https://portaljuridic.gencat.cat/eli/es-ct/o/2026/04/22/edf66, que es también el enlace del JSON); el número del DOGC (9653) sigue saliendo de fuentes que coinciden.
- Los PDF oficiales están en `docs/Normativa…`: la resolución valenciana en las dos lenguas y la orden de Madrid.
- **Andalucía, por provincias** (3-11-2026, rama `curriculo-andalucia`, a petición del dueño). El calendario lo aprueba cada delegación territorial (Decreto 301/2009), así que cada calendario lleva `provincia` (obligatoria en Andalucía y prohibida en las demás, lo comprueba `validarArchivo`) y el perfil guarda la del docente (`TeacherProfile.provincia`, `src/lib/provincias.ts`, `ProvinciaSelect` al crear el perfil y en Configuración › Perfil, solo si la comunidad es Andalucía; es opcional). `calendarioDe`, `tieneCalendario` y `esLectivo` reciben la provincia; sin ella no hay calendario y la Agenda la pide (`faltaProvincia`). La provincia no sale del dispositivo: el JSON se descarga entero (la privacidad lo dice).
  - Fuentes del curso 2026-2027: las resoluciones de siete delegaciones, leídas en sus PDF (`docs/Normativa Andalucía/Calendario escolar 2026-2027/`, con el enlace a la web de la Consejería en el JSON): Almería (firmada el 28-5-2026), Cádiz (29-5), Córdoba (21-5), Granada (27-5), Huelva (29-5), Málaga (20-5) y Sevilla (28-5). `verificado: true`. Primaria empieza el 10 de septiembre y la ESO el 15 en todas; el fin y las vacaciones cambian de una provincia a otra (Málaga, además, tiene Semana Blanca del 22 al 26 de febrero). Días no lectivos provinciales: el Día de la Comunidad Educativa (26 de febrero, o el 30 de abril en Cádiz; en Málaga cae dentro de la Semana Blanca y no se repite) y los propios de cada provincia (Almería: 9 y 30 de octubre, 23 de diciembre, 29 de marzo y 30 de abril; Córdoba: 7 de enero; Granada: 28 de mayo; Sevilla: 8 de enero).
  - Los festivos nacionales y autonómicos los fijan los decretos de fiestas laborales de la Junta, que las resoluciones citan sin copiar todos (la de Cádiz no nombra el 2 de noviembre): Decreto 101/2025, de 14 de mayo (BOJA núm. 93, de 19-5-2025), para 2026, y Decreto 84/2026, de 29 de abril (BOJA núm. 84, de 5-5-2026), para 2027, también en esa carpeta. En días lectivos: 12 de octubre, 2 de noviembre (por caer en domingo el 1), 7 de diciembre (por el 6), 8 de diciembre y 1 de marzo (Día de Andalucía, por el 28 de febrero). Los demás caen en vacaciones o en fin de semana. Los dos festivos locales y los días de libre disposición (hasta tres o cinco según la provincia) los pone el docente como evento.
  - **Jaén, pendiente**: su resolución no está en la web de la delegación ni se encontró en otra fuente oficial (la consulta de calendario de la Secretaría Virtual da error). Con un perfil de Jaén la Agenda no pinta calendario ni avisa. Cuando el dueño la tenga, se añade igual que las otras.
  - `calendario.yml` no vigila Andalucía: las delegaciones publican en su web, no en el BOJA. El del curso 2027-2028 se añade a mano (hacia junio de 2027).

### La tarea que vigila los boletines (11-10-2026)

- `.github/workflows/calendario.yml`, los lunes y los jueves de marzo a septiembre (y a mano desde Actions). Sin IA ni secretos: con reglas comprobadas con los textos oficiales de varios cursos. Decisión de Claude, a la que el dueño dejó elegir (11-10-2026).
- `scripts/calendario/vigilar.mjs` busca el calendario del curso siguiente de cada comunidad que aún no lo tiene en el JSON:
  - Comunitat Valenciana: la API del buscador del DOGV (`https://dogv.gva.es/dogv-portal/dogv/search`, con `fechaInicioPublicacion` en «dd-mm-aaaa»), que da título, número, fecha y PDF en castellano y, con `lang=es_ca`, el título en valenciano.
  - Comunidad de Madrid: el sumario XML de cada boletín del BOCM de las últimas tres semanas (`/boletin/CM_Boletin_BOCM/AAAA/MM/DD/BOCM-AAAAMMDD.xml`; el BOCM responde por la fecha y da 404 los domingos), buscando una ORDEN «calendario escolar para el curso AAAA/AAAA».
  - Cataluña: su orden fija tres cursos y el texto solo se abre en el navegador, así que abre un aviso para añadirlo a mano (el 2027-2028 y el 2028-2029 ya están en la Ordre EDF/66/2026).
- `scripts/calendario/extraer.mjs` lee el texto del PDF (`pdftotext`): en Valencia, «Primero» (inicio y fin), «Cuarto» (vacaciones, «desde el… al…» o «del… al…») y «Quinto» (festivos con su nombre); en Madrid, los apartados segundo y tercero (inicio y fin), quinto (vacaciones, festividades solo con la fecha, a las que pone nombre por la fecha, y otros días no lectivos). Quita los que caen en fin de semana. Si le falta algo, no propone nada y abre un aviso con lo que falta. Probado con los textos de 2025-2026 y 2026-2027 (`scripts/calendario/fixtures/`): saca exactamente lo comprobado a mano, citas incluidas.
- Con un calendario leído, lo añade al JSON (quita los cursos pasados y sube `actualizado`), pasa las pruebas del calendario y abre un pull request con las fechas en una tabla y el enlace al texto oficial. El dueño lo revisa y lo fusiona: la web lo publica y las apps lo descargan. Si la norma sale pero no se puede leer, o en julio o agosto aún no ha salido, abre un aviso (uno por título). Desde septiembre el curso siguiente ya es el otro, que sale en primavera, así que de septiembre a junio no avisa de que falta (solo el aviso de Cataluña, cuya orden ya está publicada).
- Para que la tarea pueda abrir pull requests hay que activar en GitHub, Settings → Actions → General, «Allow GitHub Actions to create and approve pull requests». Sin eso abre un aviso con el enlace para abrirlo con un clic. Los pull requests que abre la tarea no lanzan las comprobaciones de `ci.yml` (GitHub no lo hace con su token), por eso las pasa la propia tarea.
- Probado de punta a punta el 11-10-2026, en el entorno de Claude, simulando el 20 de junio de 2026 con el JSON vacío: encontró y leyó en el DOGV y en el BOCM los calendarios 2026-2027, idénticos a los comprobados a mano, y dejó el aviso de Cataluña.
- Hasta el 11-10-2026 (versiones 2.7.0 y 2.8.0) GitHub daba `calendario.yml` por inválido: ponía `SALIDA: ${{ runner.temp }}/calendario` en el `env` del job, donde no existe el contexto `runner` (solo en los pasos). Cada push dejaba una ejecución fallida instantánea con el nombre del archivo y la tarea programada nunca llegó a ejecutarse. Ahora `SALIDA` la define el primer paso en `$GITHUB_ENV`. Antes de subir un workflow, comprobarlo con `actionlint`, que detecta este error. En el mismo cambio: la tarea habría avisado también de septiembre a diciembre de que «ya es julio» y faltaba el calendario del curso siguiente (contaba cualquier mes desde julio); ahora solo julio y agosto.

## Estructura técnica

Hecho:

- `TeacherProfile.community` y `communityPromptAt` en `src/services/storage.ts`. El escritorio (`electron/storage.cjs`) guarda `community` al crear el perfil. Se lee siempre con `comunidadDePerfil`, que descarta cualquier valor que no sea de la lista.
- `src/lib/curriculum/comunidades.ts`: las 20 opciones (17 comunidades, Ceuta, Melilla y «Fuera de España»), sus decretos por etapa con matriz y modificaciones, y las funciones para citarlos en el idioma de la app sin traducir.
- `src/lib/curriculum/cargar.ts`: `CARGADORES` (Primaria y ESO de la Comunitat Valenciana, Cataluña, Madrid y Andalucía), `cargarCurriculo`, que nunca falla y vuelve al estatal avisando con `origen`, y `usaEstatalPorFaltaDeDecreto`. Cada cargador devuelve también el idioma que ha servido de verdad (`idioma`), por si falta el archivo del idioma pedido. `conLosMismosSaberesEnCadaCiclo` abre los datos de un decreto que trae una sola lista de saberes por materia (con `saberesPorGrupo`, los grupos que traen los suyos: la adenda de cuarto de la ESO valenciana).
- `src/components/CommunitySelect.tsx` (selector en dos grupos y una nota con el decreto de cada etapa), `CommunityPrompt.tsx` (el aviso único) e insignia en `Sidebar.tsx`.
- `Class.etapa`, `curso`, `opcionMatematicas` y `materiasOficiales` (asignatura → materia oficial, `null` para modo libre). `src/lib/curriculum/materiasDeClase.ts` decide si una asignatura ya tiene materia (elegida o por alias seguro), está en modo libre o hay que preguntar, y con qué opciones. Una elección que ya no existe en el currículo (por cambiar de comunidad) se ignora y se vuelve a preguntar.
- `src/hooks/useCurriculo.ts` y `src/components/curriculum/CurriculumFields.tsx`: lo que comparten el formulario de la clase y el de la SdA.
- `generateSda` abre el currículo con `cargarCurriculo` y devuelve `normativa` (comunidad, origen y cita) solo si alguna área acabó con texto oficial.
- Evaluación por competencias específicas: `OfficialCriterionRef` (materia y código) en `RubricCriterion.officialCriteria` y `DianaItem.officialCriteria`; al guardar una evaluación, `officialCriteriaScoresFor` congela en `Evaluation.officialCriteriaScores` la nota sobre 10 de cada criterio oficial, como se hace con las competencias clave. `src/lib/curriculum/evaluacionPorCriterios.ts` (`notasDeMateria`) saca la nota de cada criterio, competencia y área. En pantalla: `CriteriosOficialesPicker` en el editor de rúbricas y dianas (los criterios de las asignaturas de la clase del instrumento, de su curso), y `CompetenciasEspecificas` en la Diana competencial: una tabla por asignatura con lo evaluado: el número de cada competencia y criterio, un resumen (`resumir`, el texto entero en `title` y al tocarlo, para el móvil) y la nota; debajo, «Faltan por evaluar» solo con los números (`sinEvaluar`). «Exportar PDF» (`src/services/exportCompetencias.ts`) saca lo mismo solo con números y notas, con la cita del decreto, como las actas (Electron imprime el HTML; en el navegador, la ventana de imprimir). Competencias clave (decisión del dueño, 3-10-2026): cada criterio de rúbrica e ítem de diana lleva las suyas (`competencies`, códigos de `LOMLOE_COMPETENCES`), que van a la Diana competencial por `competencyScoresFor` como siempre. Las pone la IA al generar el instrumento y con «Marcar con IA» (`src/services/competenciasIA.ts`, `marcarCompetenciasConIA`: competencias clave siempre y criterios oficiales si la clase tiene currículo, de listas cerradas, rellenando solo lo que falte); el docente las cambia con `CompetenciasClavePicker`. `CompetenciasDelInstrumento` resume arriba las clave y las específicas que trabaja. La SdA guarda en cada área oficial su materia (`SdaArea.materia`); al generar su rúbrica o su diana, la IA marca criterios de una lista cerrada (`criteriosOficiales`, «Área|código») y `refsDeSda` descarta lo que no sea de la SdA. Las autoevaluaciones del alumnado no cuentan.
- Cuaderno (7-10-2026): la pestaña «Por competencias» (`src/components/curriculum/CompetenciasDeLaClase.tsx`), entre «Calificaciones» y «Consulta IA». Por clase y asignatura con materia oficial (`useMateriasOficiales`), una tabla con un alumno por fila, una columna por competencia específica (el texto entero en `title`) y el área por competencias, la leyenda con cada competencia resumida y la cita del decreto. Sale de `notasDeMateria`, como la Diana competencial, y no cambia la nota del cuaderno. «Exportar a Excel» saca lo mismo en un .xlsx (desde el 1-12-2026; antes, un CSV), con la evaluación y sus fechas arriba, las notas como números y, debajo, cada competencia con su texto entero y la norma (`lib/exportarCompetencias.ts`). Se carga con `lazy` al abrir la pestaña: abrir el cuaderno no abre el currículo (ver «Memoria» en `CLAUDE.md`).
- Informes (7-10-2026): `lineasDeCompetencias` da una línea por competencia evaluada del alumno, con su materia, su texto oficial y su nota. Van a la IA bajo «COMPETENCIAS ESPECÍFICAS DEL CURRÍCULO OFICIAL (decreto)», con una instrucción más: apoyarse en ellas para decir qué competencias clave tiene consolidadas y cuáles en proceso, con palabras sencillas y sin códigos ni texto legal. Al alumno que las tiene, el pie del informe le añade «Competencias específicas según (decreto).». Sin criterios oficiales evaluados, el informe es como antes. A la IA ya le llegaban las evaluaciones del alumno: no cambia qué datos salen de la app (regla 1 de `CLAUDE.md`).
- Competencias específicas y competencias clave (11-10-2026, decisión del dueño: unirlas a la Diana competencial por sus descriptores del perfil de salida). Cada competencia de los datos lleva `descriptores`, que escribe `scripts/curriculo/descriptores.py` (con el informe `scripts/curriculo/descriptores.json`: de dónde sale cada materia). Hay que volver a ejecutarlo si se regenera algún currículo, porque los otros scripts no lo conservan. Lo que dice cada decreto:
  - Reales Decretos 157/2022 y 217/2022: «Esta competencia específica se conecta con los siguientes descriptores del Perfil de salida: …», leído del BOE. Todas (46 y 106). El 217/2022 trae dos erratas: «CCE3» en Música CE3, que no es ningún descriptor (¿CE3?, ¿CCEC3?) y se queda fuera sin adivinar, y «CL3» en una materia que la app no lleva.
  - Madrid, ESO (65/2022): los descriptores de cada competencia, ya leídos por `madrid_eso.py`; Educación en Valores, del 217/2022. Todas (126). Copia la errata «CCE3» de Música, también fuera.
  - Madrid, Primaria (61/2022): solo Segunda Lengua Extranjera y Tecnología y Robótica dicen sus descriptores (en Tecnología y Robótica, `pdftotext` pone la línea de la CE1 detrás del enunciado de la CE2; se lee con pdfplumber). Del resto de áreas, Madrid reescribió las competencias y no da la conexión: solo las que tienen el mismo texto que la estatal (97 % de parecido o más, una coma o una palabra) toman los descriptores del 157/2022. 27 de 60.
  - Comunitat Valenciana (106/2022, 107/2022 y 66/2024): no da descriptores sino, por área o materia, la tabla «3.3. Relaciones o conexiones con las competencias clave», con una X por competencia clave (la columna «CMCT» o «CTEM» es la STEM). Se lee por posición, con las líneas de la tabla como límites de filas y columnas, porque cada tabla alinea a su manera (X centradas, a la izquierda o pegadas a la derecha; etiquetas arriba o abajo de la celda; tablas que siguen en la página siguiente sin cabecera). Primaria: las 8 tablas del 106/2022 (el 96/2026 solo cambió los criterios), iguales en las dos lenguas; Música y Danza tenía 5 competencias y la app lleva las 4 del 96/2026, sus CE1 a CE4. 64 de 64. ESO: 178 de 187, y cada archivo lleva la tabla de su lengua:
    - Las dos lenguas dicen lo mismo en 24 materias.
    - Biología y Geología (66/2024): difieren en la CE11 (la valenciana añade CPSAA); cada lengua, la suya.
    - Filosofía: en valenciano las X de CC se salen de su celda y la página las recorta; vale la tabla castellana, que su texto confirma («todas las competencias de la materia están directamente vinculadas con la CC»). En castellano, la cuarta fila pone «C·4» (errata del DOGV).
    - Digitalización, Economía y Emprendimiento y Educación en Valores tienen tabla en una sola lengua (en la otra, párrafos): vale para las dos. En Economía, los párrafos valencianos dicen lo mismo que la tabla castellana.
    - Expresión Artística y Laboratorio de Creación Audiovisual no tienen tabla en ninguna lengua: lo cuentan para la materia entera o por competencia clave, sin decir competencia por competencia, y no se interpreta.
  - Cataluña (175/2022): no conecta sus competencias específicas con las competencias clave. Ninguna.
  - Todas las tablas que no coinciden en las dos lenguas, y una de cada formato, se han comprobado contra la imagen de la página.
  - En la app: `competenciasClaveDe` (de «CCL1» sale «CCL»; se lee de `entry.competencias` por número, también en Madrid Primaria, que repite el texto por ciclo) y `NotaCompetencia.clave`. `src/lib/dianaSectores.ts` reparte entre los seis sectores las competencias clave de las rúbricas y dianas (1 a 4) y las competencias específicas evaluadas, por sus competencias clave y `LOMLOE_TO_DIANA` (la nota sobre 10 por 0,4: un 7,5 es un 3; una vez por sector). Lo usan «Rellenar desde evaluaciones» y «Sugerir perfil con IA», que recibe esas notas como valor real. La tabla de competencias específicas de la Diana pone debajo de cada una «Competencias clave: …».
- Dos campos opcionales de `CurriculumEntry` que trajo Madrid: `competenciasPorGrupo` (el decreto repite las competencias en cada ciclo y a veces cambia una palabra o una coma; se leen siempre con `competenciasDe(entry, grupo)`) y `cursos` (una materia que no se da en todos los cursos de su grupo: Educación en Valores, solo en quinto; `resolverGrupo` lo respeta).

Pendiente:

- Evaluación por competencias específicas: hecha (3-10-2026), ver «Evaluación por competencias específicas» en «Estructura técnica». La decisión del dueño: la nota de una rúbrica sigue yendo a una asignatura y categoría del cuaderno (por ejemplo, Matemáticas), y a la vez a un apartado de competencias en Evaluar, junto a la Diana competencial, donde va todo lo de competencias. Cada criterio de una rúbrica o ítem de una diana puede llevar los criterios de evaluación oficiales que evalúa, de una o varias áreas (los de una SdA, ya puestos; en las hechas a mano, los marca el docente de la lista oficial de la clase). Al evaluar, la nota de ese criterio se apunta en todos sus criterios oficiales. En el apartado, por alumno y área: nota de cada criterio de evaluación (media de las veces que se evaluó), de cada competencia específica (media de sus criterios) y del área por competencias. Medias simples; la nota del área por competencias se muestra, no sustituye la del cuaderno. El cuaderno y los informes, hechos el 7-10-2026; la unión con la Diana competencial, el 11-10-2026.
- Datos del resto: `src/lib/curriculum/data/<comunidad>/primaria.<idioma>.json` y `eso.<idioma>.json`, y su entrada en `CARGADORES`. Cada uno sale en su propio archivo al compilar y solo se descarga al pedirlo (el de Primaria valenciana pesa unos 48 KB comprimido; el de ESO valenciana, 116 KB; los de Cataluña, 69 KB Primaria y 106 KB ESO; el de Primaria de Madrid, 67 KB, porque sus contenidos cambian de un ciclo a otro; el de ESO de Madrid, 134 KB, porque van curso a curso).
- La forma de los datos actuales es la del RD estatal. Los decretos autonómicos pueden agrupar los cursos de otra manera o traer campos propios. Se decide con el texto real delante. Hacia fuera, la interfaz de `index.ts` debe seguir siendo la misma.

## Bloqueos y pendientes

- Acceso de red del entorno de Claude: `dogv.gva.es`, `portaljuridic.gencat.cat`, `www.bocm.es` y `www.boe.es`. Más adelante, para el calendario: `ceice.gva.es`, `educacio.gencat.cat` y `www.comunidad.madrid`. Sin esto no se puede transcribir ningún decreto.
- Decretos, tal y como los dio el dueño (2-10-2026). En el registro llevan `verificada: false` hasta comprobar título, número y boletín contra la publicación oficial, y una prueba impide que una comunidad con currículo propio cite una norma sin verificar:
  - Comunitat Valenciana, Primaria: Decret 106/2022, de 5 d'agost (DOGV núm. 9402, de 10 d'agost de 2022), modificado por el Decret 96/2026, de 19 de juny (DOGV núm. 10391, de 25 de juny de 2026). Los dos verificados, en las dos lenguas.
  - Comunitat Valenciana, ESO: Decret 107/2022, de 5 d'agost (DOGV núm. 9403, d'11 d'agost de 2022), modificado por el Decret 66/2024, de 21 de juny (DOGV núm. 9878, de 26 de juny de 2024; el registro decía 9879 y el PDF lo desmiente). Los dos verificados con sus PDF, en las dos lenguas; el título del 107/2022 es «pel qual s'estableix l'ordenació i el currículum d'Educació Secundària Obligatòria», sin «de l'etapa».
  - Cataluña, Primaria y ESO en uno: Decret 175/2022, de 27 de setembre, d'ordenació dels ensenyaments de l'educació bàsica (DOGC núm. 8762, de 29 de setembre de 2022). Verificado con su PDF.
  - Madrid, Primaria: Decreto 61/2022, de 13 de julio (BOCM núm. 169, de 18 de julio de 2022), modificado por el Decreto 59/2024, de 12 de junio (BOCM núm. 140, de 13 de junio de 2024). Verificados con sus PDF.
  - Madrid, ESO: Decreto 65/2022, de 20 de julio (BOCM núm. 176, de 26 de julio de 2022; el dueño lo había dado como núm. 175, de 25 de julio, y el PDF lo desmiente), modificado por el mismo Decreto 59/2024. Verificados con sus PDF.
  - Andalucía, Primaria y ESO: Decretos 101/2023 y 102/2023, de 9 de mayo (BOJA núm. 90, de 15 de mayo de 2023), desarrollados por sus órdenes de 30 de mayo de 2023 (BOJA núm. 104, de 2 de junio de 2023). Verificados con sus PDF (3-11-2026).
- En la Comunitat Valenciana el DOGV publica la modificación sin el texto consolidado. El currículo vigente hay que construirlo aplicando la modificación a la matriz, dejar anotado qué se cambió y comprobarlo contra los dos documentos. La cita de la SdA nombra los dos decretos («modificado por»).
- Los títulos del 66/2024 y del 96/2026 están completos en las dos lenguas, comprobados con sus PDF.

## Comunitat Valenciana

### Fuentes

En `docs/Normativa Comunitat Valenciana/` (nombre que eligió el dueño), para poder repetir la extracción en cualquier sesión (desde aquí no se llega al DOGV). Los sube el dueño; los nombres siguen su criterio: «ANEXO», «DECRETO» en castellano y «ANNEX», «DECRET» en valenciano.

- `ANEXO 1-3 106-2022.pdf`: anexos I a III del Decreto 106/2022 en castellano, extraídos del PDF del DOGV núm. 9402, de 10-8-2022 (páginas 41407 y siguientes). 220 páginas. SHA-256 `9950b157a706d3c538881fc7b715dc19fbeb1d474031043b22dacaa140a7b802`.
- `ANNEX 1-3 106-2022.pdf`: los mismos anexos en valenciano (páginas 41194 y siguientes del mismo DOGV). 211 páginas. SHA-256 `d59ca5745fead760d69e1e7238221d45292e4c5e638f438ece66b27198ec512b`.
- `DECRETO 96-2026.pdf`: DOGV núm. 10391, de 25-6-2026, en castellano. 94 páginas. SHA-256 `05e5cdcdf45c521a4ee6eb3ded5ea402dd16be1c62b3f3d243990413be5d5c18`.
- `DECRET 96-2026.pdf`: el mismo DOGV, en valenciano. 99 páginas (la 29 está en blanco en el original). SHA-256 `8fca068aaadd6341fb325196926ee6c9c5889e5b7626d4b226335f5eb0975bdd`.
- La corrección de errores del 106/2022 publicada el 3-11-2022 no se usa: decisión del dueño (3-10-2026), basta con el decreto original y la modificación del 96/2026.
- `DECRETO 107-2022.pdf`: el DOGV núm. 9403, de 11-8-2022, entero, con el texto en valenciano y en castellano en dos columnas (páginas 41752 y siguientes). 1298 páginas. SHA-256 `4c02ac5137f3708eda4f99f901720c4601913133de35a86fba19fbb2b96d0c8d`.
- `DECRETO 66-2024.pdf`: el DOGV núm. 9878, de 26-6-2024 (no el 9879 que figuraba en el registro), igual, en dos columnas (páginas 31506 y siguientes). 392 páginas. SHA-256 `1485ba332b520f3779b91aaffc78fbebcb43ccce57033b4041f146f0a161c3f8`. Modifica también la Orden 19/2023 y el Decreto 74/2013.

### Qué dice cada decreto (Primaria)

- 106/2022: los metadatos del DOGV (XML que dio el dueño) solo traen el articulado, no los anexos. El currículo de las áreas está en el anexo III, que solo está en el PDF.
- 96/2026, artículo 9 nuevo: las áreas son Conocimiento del Medio Natural, Social y Cultural; Educación Plástica y Visual; Música y Danza; Educación Física; Valenciano: Lengua y Literatura; Lengua Castellana y Literatura; Lengua Extranjera; Matemáticas; Religión; y Educación en Valores Cívicos y Éticos, solo en el tercer ciclo. Desaparecen los Proyectos Interdisciplinarios.
- 96/2026, anexo único, puntos 22 a 28: sustituye el apartado 6 (criterios de evaluación) de cada área del anexo III, ahora con criterios para los tres ciclos (el 106/2022 no los tenía para el primero). Las dos lenguas oficiales comparten tabla. Educación en Valores no cambia: sus competencias y criterios siguen siendo los del 106/2022. Los saberes básicos (apartado 4) no los toca.
- Cada tabla de criterios del 96/2026 va precedida del enunciado de su competencia específica, y esos enunciados no coinciden del todo con el apartado 2 del 106/2022:
  - Música y Danza pasa de 5 competencias a 4. La 5 del 106/2022 («Utilizar recursos digitales y audiovisuales aplicados a la búsqueda, la escucha, la edición, la interpretación y la creación de producciones musicales…») no tiene tabla ni criterios en el 96/2026.
  - Cambios de redacción: «Comunidad Valenciana» pasa a «Comunitat Valenciana» (Conocimiento del Medio 7 y 8); «de acuerdo a» pasa a «de acuerdo con» (Plástica 5); «cercano al alumno» pasa a «cercano al alumnado» (lenguas, 9); en Lengua Extranjera 7, «Mediar entre interlocutores» pasa a «Mediar entre el grupo de interlocutores o interlocutoras». En Lengua Extranjera el título de cada competencia («Comprensión oral») va seguido de punto.
- Decisión del dueño (2-10-2026): ante cualquier diferencia entre el 106/2022 y el 96/2026, manda el 96/2026. Las competencias se copian de los enunciados del 96/2026 (Música y Danza con 4) y del 106/2022 solo lo que el 96/2026 no trae: los saberes básicos de todas las áreas y todo Educación en Valores.

### Cómo se extrajeron los criterios del 96/2026

- Script: `scripts/curriculo/criterios_dogv_tablas.py`, sobre las páginas 18 a 59 en castellano y 18 a 64 en valenciano. Resultado: `scripts/curriculo/comunitat-valenciana/criterios-96-2026.es.json` y `.va.json`.
- En valenciano las páginas son verticales con la tabla dibujada de lado (en castellano van marcadas como giradas); el mismo giro las endereza. En las páginas 32 a 35 (Plástica, competencias 3 a 6) la tabla está desplazada a la izquierda: el script mide las columnas en cada página, entre las cuatro líneas verticales de la tabla, en vez de darlas por fijas.
- Valenciano, comprobado: 507 criterios con los mismos códigos que en castellano, competencia a competencia y ciclo a ciclo (solo cambia, en 11 criterios, si el código lleva punto detrás, que es tipografía); los 507 textos aparecen letra a letra en el texto simple del PDF; los guiones que quedan son de pronombres enclíticos («iniciar-se») y compuestos («col·laboració-oposició»): este texto no parte palabras al final de línea.
- El castellano se vuelve a extraer igual que antes con los cambios del script (se comparó byte a byte).
- Las tablas están impresas de lado y la extracción de texto normal las desordena. El script endereza las páginas, toma las palabras con sus coordenadas de `pdftotext -bbox-layout` y asigna cada una a su ciclo por la columna en que cae. Algunos separadores de fila están dibujados como curvas: sin tenerlas en cuenta se perdían filas enteras (pasó con los 1.3 al principio).
- Comprobaciones hechas, todas superadas:
  - Los códigos de cada competencia son correlativos en los tres ciclos (1.1, 1.2…) y empiezan por el número de la competencia. 7 áreas, 507 criterios.
  - Cada competencia tiene el mismo número de criterios en los tres ciclos.
  - Los 507 textos se cruzaron con la extracción de texto normal del PDF sin girar, que es un camino independiente: 500 coinciden letra a letra. Los 7 restantes también son correctos: en 6, el texto normal pierde el guion de una palabra compuesta partida al final de línea («colaboración-oposición», «icónico-manipulativas», «afectivo-sexual», «artístico-expresivas», que aparecen con guion en otras líneas del mismo decreto), y en 1 el justificado deja suelta la palabra «resolver».
  - La página 51 (Lengua Extranjera, competencia 7) se comparó a ojo con la imagen: cada criterio en su ciclo y palabra por palabra.
- Literalidad: se conserva lo que pone el decreto aunque parezca una errata. Algunos códigos van sin punto («7.1 Mostrar…», `puntoTrasCodigo: false`) hay frases como «del aula en mediante el uso» en Matemáticas 4.3 de 1er ciclo, y el 6.3 de las lenguas de 3er ciclo acaba sin punto («…a través de la reflexión conjunta»), comprobado en la página 42.

### Cómo se extrajeron los saberes del 106/2022 (Primaria)

- Scripts: `scripts/curriculo/saberes_dogv_tablas.py` lee las tablas de una página y `scripts/curriculo/primaria_cv.py` monta el currículo entero y escribe `src/lib/curriculum/data/comunitat-valenciana/primaria.es.json`. Para revisar, deja lo intermedio (con los grupos G1, G2…, en las dos lenguas) en `scripts/curriculo/comunitat-valenciana/saberes-106-2022.es.json` y `.va.json`. Se ejecuta con `python3 scripts/curriculo/primaria_cv.py` (`--revisar` imprime la estructura y cada decisión sobre guiones).
- Decisión del dueño (2-10-2026): no se recoge para qué ciclo es cada saber. Las X del decreto son «a modo orientativo»; en la app cada bloque lleva todos sus saberes en los tres ciclos.
- Cada área maqueta sus tablas a su manera. Lo que hubo que resolver:
  - En valenciano, detrás de cada línea de texto hay un rectángulo blanco relleno: solo cuentan como bordes las líneas que se ven.
  - Algunas cabeceras ocupan varias filas (en las lenguas, el título va en la del medio) o llevan recuadros dentro que se detectan como tablas aparte.
  - Una tabla que sigue en la página siguiente repite la cabecera, o no: se sigue el mismo subbloque. Una fila partida entre dos páginas no tiene borde inferior; la tabla llega hasta donde llegan sus líneas verticales (así apareció un saber de Lengua Extranjera en valenciano que se perdía).
  - En el bloque 6 de Matemáticas en valenciano, el propio DOGV pone «1.er ciclo» también encima de la columna de texto.
  - Los guiones de final de línea: hay 31 uniones (1 en castellano, 30 en valenciano). Se decide con las palabras del propio anexo, sacadas del PDF con pdfplumber y no con `pdftotext`, que quita ese guion por su cuenta (deja «figurafondo» donde el decreto dice «figura-fondo», como confirma «figura-fons» en valenciano). Resultado: «figura-fondo» y «mesurar-lo» conservan el guion; las otras 29 son palabras partidas («instru-mentals»).
- Comprobaciones, todas superadas (el programa se para si alguna falla):
  - Castellano y valenciano tienen los mismos bloques, subbloques, grupos y número de saberes en cada grupo, en las 7 áreas con tablas y en Educación en Valores.
  - Cada texto que pasa a la app se busca en el texto simple de su PDF (`pdftotext`, camino independiente): saberes, títulos de grupo, Educación en Valores entera y las competencias y criterios del 96/2026. En castellano, 1342 coinciden letra a letra; 19 coinciden con las palabras desordenadas (en las líneas muy justificadas `pdftotext` cambia el orden de algunas palabras o mete la cabecera de la página en medio); 9 se compararon con la imagen de la página porque el texto simple pierde alguna palabra o separa el «G1» de su título, y están bien. En valenciano, 1349, 18 y 3. Los vistos en imagen están en `VISTOS_EN_IMAGEN`.
  - Los criterios del 96/2026 tienen los mismos códigos en las dos lenguas, y el programa se para si no.
  - Las pruebas de `src/lib/curriculum/comunitatValenciana.test.ts` fijan los totales: 9 áreas; competencias 8, 6, 4, 6, 9, 9, 7, 8 y 7; los 507 criterios del 96/2026 más los 18 de Educación en Valores; 722 saberes (contando una vez los de las lenguas oficiales).
- Literalidad: como en los criterios, se conserva el texto aunque parezca una errata. Por ejemplo, «Identificación de los estados del agua .» (el PDF tiene ese hueco antes del punto, página 38), o en valenciano «Formes simples. .», «jocs instrumentals .» y «el desplaçament..» (Música, páginas 56 a 58), comprobados en la imagen.

### Cómo queda en la app (Primaria)

- Áreas, en el orden y con el nombre del artículo 9 (96/2026): Conocimiento del Medio Natural, Social y Cultural; Educación Plástica y Visual; Música y Danza; Educación Física; Valenciano: Lengua y Literatura; Lengua Castellana y Literatura; Lengua Extranjera; Matemáticas; Educación en Valores Cívicos y Éticos (solo tercer ciclo: sus criterios solo existen ahí). Religión no tiene currículo en el decreto: se añade como «otra asignatura». Las dos lenguas oficiales comparten currículo y criterios, así que son dos áreas con el mismo contenido.
- Competencias: los enunciados que encabezan las tablas del 96/2026 (Música y Danza con 4). Educación en Valores, del 106/2022.
- Saberes: bloque (número y título) y epígrafes con sus saberes. Qué es epígrafe depende del área: el subbloque en Conocimiento del Medio, Música, Plástica y las lenguas oficiales; el grupo en Educación Física (un solo subbloque por bloque, que da el título del bloque) y en Lengua Extranjera; cada tabla en Matemáticas. Los títulos van sin código («1.1», «SB2.1 -», «G3.»), sin las competencias vinculadas («CE1, CE2») y sin punto final. Los títulos de grupo de las áreas en que el epígrafe es el subbloque no pasan a la app (están en lo intermedio).
- Matemáticas no titula sus bloques («4.2. Bloque 1.»): el título sale de la enumeración de sentidos de su apartado 4.1 («numérico y de las operaciones, de la medida, espacial y geométrico, de incertidumbre y probabilidad, de análisis de datos y estadística, y de pensamiento computacional»), como «Sentido numérico y de las operaciones». Los títulos de sus tablas van en mayúsculas en el decreto («NÚMEROS NATURALES») y en la app en minúscula de frase («Números naturales»).
- Cita: «Decreto 106/2022, de 5 de agosto (DOGV núm. 9402, de 10 de agosto de 2022), modificado por Decreto 96/2026, de 19 de junio (DOGV núm. 10391, de 25 de junio de 2026)», y en valenciano «Decret 106/2022, de 5 d'agost (…), modificat per Decret 96/2026, de 19 de juny (…)». Los títulos de los dos decretos están comprobados con sus PDF en las dos lenguas.
- Dos archivos, `primaria.es.json` y `primaria.ca.json` (en la app, el valenciano es «ca»), con los mismos `id` de área: una clase guarda el `id`, así que no pierde sus materias al cambiar el idioma de la app. Los nombres de las áreas en valenciano son los del artículo 9 del 96/2026 en valenciano («Coneixement del Medi Natural, Social i Cultural»…). En inglés se sirve el castellano.

### ESO (107/2022 y 66/2024)

#### Qué dice cada decreto

- 107/2022: el currículo de cada materia está en el anexo III (materias comunes y de opción) y el anexo IV (optativas), primero todo en valenciano (páginas 42 a 620 del PDF) y después todo en castellano (621 a 1215). Cada materia trae presentación, competencias específicas (apartado 2), conexiones, saberes básicos (apartado 4), situaciones de aprendizaje y criterios de evaluación (apartado 5 o 6).
- 66/2024, anexo I, puntos 14 a 17: sustituye entero el currículo de Biología y Geología, Matemáticas y Música, y añade el de Finanzas y Consumo Responsables (optativa de primero). Lo demás del anexo no toca el currículo de las materias.
- Religión no tiene currículo en el decreto. Las dos lenguas oficiales comparten un mismo currículo («Valencià: Llengua i Literatura / Llengua Castellana i Literatura»).

#### Cómo se extrajo

- Script: `scripts/curriculo/eso_cv.py`. `MATERIAS` dice de cada materia de qué decreto sale, sus páginas en cada lengua y cómo maqueta sus criterios: tablas con una columna por curso o por ciclo, con código o sin él, o listas (con código, numeradas o con viñetas). Se ejecuta con `python3 scripts/curriculo/eso_cv.py` y escribe `src/lib/curriculum/data/comunitat-valenciana/eso.es.json` y `eso.ca.json`, y para revisar, las decisiones sobre los guiones de final de línea en `scripts/curriculo/comunitat-valenciana/eso-guiones.json`. Lo que lee de cada página lo guarda en `scripts/curriculo/.cache-eso-cv/` (fuera del repositorio; la primera vez tarda unos minutos). `--criterios`, `--competencias` y `--saberes`, con `--solo id`, imprimen cada parte para revisarla.
- Criterios: en las tablas, el texto de cada celda se toma por el centro de cada letra (si no, se cuelan letras de la línea de al lado cuando un borde corta el texto), y una celda que abarca dos columnas, porque los bordes no cuadran, se parte por la frontera entre cursos. Los recuadros dentro de recuadros a veces repiten el texto y a veces son lo único que hay: se descarta solo el que está dentro de otro con texto.
- Competencias: el enunciado de cada una, del apartado 2, hasta su punto final. Cada materia lo pone en un sitio: en el título, debajo, en un recuadro (Latín en castellano) o tras «Descripción de la competencia» (Plástica en valenciano).
- Saberes: bloques, epígrafes y saberes, con tablas de una fila por línea, de una celda por saber o de viñetas, títulos centrados o en la fila con la X del curso (Física y Química), sub-bloques dentro de sub-bloques (Geografía e Historia: el epígrafe es el de dentro, «Grecia», «Roma»), cabeceras repetidas al cambiar de página y guiones de segundo nivel que el PDF saca fuera de su línea (Física y Química en castellano).
- Guiones de final de línea: se decide con las palabras de los anexos de la misma lengua. Una palabra partida se une («instru-mentals»); se conserva el guion de los compuestos que el decreto escribe así en otra parte («cinético-corpuscular»), de los pronombres enclíticos en valenciano («analitzar-ne») y entre dos palabras que el decreto usa sueltas («temperatura-escales», «ácido-base»).

#### Comprobaciones

- Las dos lenguas tienen las mismas materias, competencias, criterios por competencia y curso y la misma forma de saberes (bloques, epígrafes y número de saberes), salvo las diferencias del propio decreto (abajo).
- Cada texto que pasa a la app (enunciados, criterios, títulos y saberes, 6676 en las dos lenguas, contando una vez las lenguas oficiales) se busca en el PDF: 6163 aparecen tal cual en su texto simple (`pdftotext`, camino independiente), 499 en el texto de su tabla leído celda a celda y columna a columna (en el texto simple, las columnas de cursos se entremezclan), y los 14 restantes siguen en la página siguiente o en la otra columna: su principio coincide hasta el salto y el resto se comparó con el PDF.
- Las pruebas de `src/lib/curriculum/comunitatValencianaEso.test.ts` fijan los totales de cada materia, los códigos y lo que se conserva del decreto.

#### Diferencias y erratas del decreto que se conservan

- Expresión Artística: en castellano el criterio 5.3 se corta en el PDF y no está; en valenciano sí.
- Física y Química, criterios sin código en el decreto: en tercero, el valenciano trae uno más en la competencia 11 («Reconéixer les diferents forces…»); en cuarto, el valenciano no trae «Investigar experimentalmente el comportamiento de sustancias orgánicas» (1.2) ni «Identificar la potencia…» (8.2), y junta en uno el 3.2 y el 3.3. Para que un código sea el mismo criterio en las dos lenguas, cada criterio valenciano lleva el número del castellano que le corresponde (`ALINEAR`): el que solo está en valenciano es el 11.5, y el que junta dos, el 3.2.
- Geografía e Historia, tercero y cuarto: los criterios de la competencia 1 van numerados 3.1 a 3.3 en las dos lenguas. En la app son 1.1 a 1.3, con `codigoLiteral: false`.
- Literalidad: el ES de Cultura Clásica lleva en valenciano el epígrafe «Ciència» y algunos saberes; el VA de Física y Química titula «La materia y su medida» en castellano; Geografía e Historia en valenciano acaba un saber en «democràtica.++»; el bloque 1 de Educación Física en castellano se titula «VIida activa y saludable» (página del bloque 1 de EF, comprobado el 6-10-2026). Así están en el PDF.
- Lo que no es del currículo y no se copia: la nota de edición «(llevem negreta)» tras los enunciados de las competencias 2 y 3 de Plástica en valenciano, y las X de curso que en Lengua Extranjera en castellano se meten en medio de algunos saberes.
- Bloques sin título en el decreto: Filosofía, «Bloque 1:», y Economía y Emprendimiento en valenciano, que no trae los títulos de los bloques 2 y 3 (se sabe que son esos bloques por sus grupos, «2.1», «3.1»). Quedan sin título; en la SdA se nombran por su primer saber.

#### Cómo queda en la app (ESO)

- Materias, en el orden de los anexos: las del anexo III (Biología y Geología, Digitalización, Economía y Emprendimiento, Educación en Valores Cívicos y Éticos, Educación Física, Educación Plástica, Visual y Audiovisual, Expresión Artística, Física y Química, Formación y Orientación Personal y Profesional, Geografía e Historia, Latín, Matemáticas, Música, Lengua Extranjera, Tecnología, Tecnología y Digitalización, y las dos lenguas oficiales, con el mismo contenido), las del anexo IV (Artes Escénicas, Creatividad Musical, Cultura Clásica, Emprendimiento Social y Sostenible, Filosofía, Inteligencia Artificial, Programación y Robótica, Laboratorio de Artes Escénicas, Laboratorio de Creación Audiovisual, Segunda Lengua Extranjera, Taller de Economía y Taller de Relaciones Digitales Responsables) y Finanzas y Consumo Responsables. Los nombres, los del decreto en cada lengua.
- Grupos de cursos: el curso de la columna («2º ESO»…); los que dan criterios al final de cada ciclo, «Primero y segundo» y «Tercero y cuarto» (Educación Física, Geografía e Historia, Lengua Extranjera, las lenguas oficiales); Matemáticas, «Primero y segundo», «3º ESO» y «4º ESO», sin opciones A y B (`separaMatematicasAB` decide si se pregunta la opción); Música, «Primero y segundo» y «3º ESO». Las materias de un solo curso, ese curso.
- Segunda Lengua Extranjera trae dos perfiles de salida, no cursos: «Perfil 1 (dos cursos)», de quien la cursa dos cursos, los que sean, y «Perfil 2 (de primero a cuarto)». Una clase de cualquier curso usa el perfil 2; el 1 está en los datos, sin curso propio.
- Códigos: el del decreto si lo escribe y es coherente (empieza por su competencia y no se repite en el curso). Si no lo escribe (Biología de cuarto, Física y Química, Latín, Cultura Clásica), el orden dentro de su competencia, con `codigoLiteral: false`. Economía y Emprendimiento y Laboratorio de Artes Escénicas numeran «1.», «2.» en castellano y «1.1», «1.2» en valenciano: los dos llevan los del valenciano, literales solo en valenciano.
- Saberes: los de cada materia valen para todos sus cursos (las X de curso son orientativas, como en Primaria), salvo Biología y Geología y Física y Química, cuya adenda de cuarto trae los suyos (`saberesPorGrupo`). Los títulos van sin las competencias («(CE 1, CE 2)», «C3, C6 y C7») y los que el decreto pone en mayúsculas, en minúscula de frase, con los nombres propios en mayúscula («Marco geográfico de Grecia y Roma»).
- Alias: los de la ESO estatal, más sus formas en valenciano («Matemàtiques», «Anglès», «Valencià»…) y las materias propias («Robótica», «Finanzas», «Taller de Economía»…). «Lengua y Literatura» y «Francés» quedan sin emparejar: pueden ser dos materias.
- Cita: «Decreto 107/2022, de 5 de agosto (DOGV núm. 9403, de 11 de agosto de 2022), modificado por Decreto 66/2024, de 21 de junio (DOGV núm. 9878, de 26 de junio de 2024)», y en valenciano «Decret 107/2022, de 5 d'agost (…), modificat per Decret 66/2024, de 21 de juny (…)».

## Comunidad de Madrid

### Fuentes

En `docs/Normativa Comunidad de Madrid/`, descargados del BOCM (desde el entorno de Claude sí se llega):

- `DECRETO 61-2022.pdf`: Primaria. BOCM núm. 169, de 18-7-2022 (BOCM-20220718-1). 112 páginas. SHA-256 `7087c7d8cdd5a172ecb620a8742acb43864b17563984c407b5f4d498e6399343`.
- `DECRETO 65-2022.pdf`: ESO. BOCM núm. 176, de 26-7-2022 (BOCM-20220726-2). 321 páginas. SHA-256 `fba12d2dd0a19cb11cd670a922213aac5acdfb82db774dea187ed481430ffb53`.
- `DECRETO 59-2024.pdf`: modifica los dos (y el 64/2022 de Bachillerato). BOCM núm. 140, de 13-6-2024 (BOCM-20240613-2). SHA-256 `b77c3e24041b2e310c6079d895911c1f9e590c9cf42ede621203568ef43d734a`.
- `CORRECCION ERRORES DECRETO 59-2024.pdf`: BOCM núm. 145, de 19-6-2024 (BOCM-20240619-1). SHA-256 `c51bc48073a3ef6bda28ec94015840aad06d283da7a6f17bd5cac305763197d1`.

### Qué dice cada decreto

- 61/2022, artículo 7: áreas de Primaria en todos los cursos: Ciencias de la Naturaleza, Ciencias Sociales, Educación Artística, Educación Física, Lengua Castellana y Literatura, Lengua Extranjera: Inglés y Matemáticas. En quinto curso, además, Educación en Valores Cívicos y Éticos (solo en quinto, no en todo el tercer ciclo). Los centros pueden añadir Segunda Lengua Extranjera y Tecnología y Robótica. Religión, según el artículo 8.
- 61/2022, anexo II: por área y por ciclo, una tabla de competencias específicas con sus criterios de evaluación y otra de contenidos (bloque, apartado y conocimientos, destrezas y actitudes). A diferencia de la Comunitat Valenciana, los contenidos cambian de un ciclo a otro.
- 65/2022, anexo II: por materia, las competencias específicas en texto corrido y, por curso («1º ESO.»), los criterios de evaluación agrupados por competencia y los contenidos en bloques con letra.
- 59/2024: en Primaria solo cambia el artículo 9.1 (áreas en lengua extranjera). En la ESO cambia articulado y añade un último guion a los contenidos de Geografía e Historia (1º, 2º y 3º, letra B; 4º, letra D). Su corrección de errores solo toca la disposición adicional segunda de la ESO.
- El Decreto 94/2025 (jornada escolar) cita el artículo 28.1 del 61/2022 pero no lo modifica.

### Cómo se extrajo la Primaria (61/2022)

- Script: `scripts/curriculo/madrid_primaria.py`, sobre el anexo II (páginas 18 a 111). Escribe `src/lib/curriculum/data/madrid/primaria.es.json` y, para revisar, lo intermedio con el nivel de cada viñeta en `scripts/curriculo/comunidad-de-madrid/primaria-61-2022.json`. Con `--revisar` imprime la estructura de cada área y los guiones de final de línea.
- Cada área empieza con su título en cursiva, centrado. Por ciclo, una tabla de competencias específicas (izquierda) con sus criterios (derecha) y otra de contenidos: bloque con letra, apartado y conocimientos, destrezas y actitudes, con viñetas de tres niveles. Competencias y criterios se reparten por su número; los contenidos, por las filas de la tabla.
- Lo que hubo que resolver:
  - Educación Artística reparte sus contenidos en «BLOQUE I. Música y danza» y «BLOQUE II. Educación plástica y visual», cada uno con sus bloques A, B y C, y repite esa cabecera arriba de cada página.
  - Lengua Castellana tiene bloques sin apartados (A y C) en una celda que ocupa las dos primeras columnas: se mira si hay línea vertical a la altura de cada fila.
  - El nombre de un apartado puede quedar partido entre dos páginas («Localización y sistemas de» y «representación», Matemáticas, tercer ciclo): se une.
  - Educación en Valores, Segunda Lengua Extranjera y Tecnología y Robótica tienen una sola tabla, sin ciclos. La de Segunda Lengua trae en el bloque D la gramática de cada lengua (francés, alemán, italiano y portugués) como apartados.
  - Un subrayado amarillo en la página 93 y unas rayitas sueltas dibujadas como rectángulos parecían líneas de tabla: no cuentan.
  - Con la fuente como dato de cada palabra, pdfplumber parte las palabras donde cambia la letra («( p hrases» en el francés): las palabras se toman sin ella.
  - Las tablas de este decreto no parten palabras al final de la línea (el texto va justificado con espacios): el guion que queda ahí es siempre de una palabra compuesta («físico-deportivas», «sintáctico-discursivos», «aditivo-multiplicativa», «co-presentaciones», vistos en la imagen). El programa se para si alguna de esas palabras aparece entera en otra parte del decreto.
- Comprobaciones, todas superadas (el programa se para si alguna falla):
  - En cada área y ciclo, competencias numeradas desde 1, cada una con algún criterio; códigos de criterio sin repetir y en orden; bloques con letras seguidas (A, B, C…); cada parte de contenidos empieza por una viñeta de primer nivel.
  - Cada texto que pasa a la app se busca en el texto simple del PDF (`pdftotext`, sin las cabeceras y pies de página): 1627 coinciden letra a letra, 5 con las palabras desordenadas y 3 en dos o tres trozos. Esos 8 son textos que siguen en la página siguiente, o viñetas de segundo nivel, que `pdftotext` saca con otra cosa en medio; se compararon con la imagen de la página y están bien.
  - Al revés: todas las palabras de las tablas están en lo extraído, salvo las cabeceras («COMPETENCIAS ESPECÍFICAS», «PRIMER CICLO»…), las viñetas y la cabecera repetida del bloque I o II.
  - Los criterios de cada área se contaron también en el texto de `pdftotext -layout` por otro camino: 423 en total, los mismos.
  - Las pruebas de `src/lib/curriculum/madrid.test.ts` fijan los totales de cada área y ciclo.
- Literalidad: se conserva lo que pone el decreto aunque parezca una errata: «Creencias, actitudes valoración personal» (Matemáticas, primer ciclo), «actitudes de, respeto» (Educación Física, competencia 3, tercer ciclo), «cest» sin apóstrofo en el francés, «Wh- questions» y «verb- ing» en Inglés, criterios sin punto tras el código en Educación en Valores y Segunda Lengua («3.1 Evaluar…»).

### Cómo queda en la app (Primaria)

- Áreas, en el orden del anexo II y con su nombre: Ciencias de la Naturaleza; Ciencias Sociales; Educación Artística; Educación Física; Lengua Castellana y Literatura; Lengua Extranjera: Inglés; Matemáticas; Educación en Valores Cívicos y Éticos (solo quinto, `cursos: [5]`); Segunda Lengua Extranjera y Tecnología y Robótica (las dos, en los tres ciclos con la misma tabla). Religión, como «otra asignatura».
- Competencias: las de cada ciclo. El decreto las repite en cada tabla y en 6 áreas cambia algo de un ciclo a otro (una coma, «de forma guiada», «de la diversidad de las lenguas»…): esas llevan `competenciasPorGrupo`, y la SdA de quinto cita el texto del tercer ciclo.
- Contenidos: a diferencia de la Comunitat Valenciana, cada ciclo tiene los suyos. Bloque (letra y título) y, como epígrafes, sus apartados sin número (el decreto no los numera); sin apartados, un epígrafe sin título. En Educación Artística, el bloque es el I o el II y sus epígrafes son los bloques con letra («A. Recepción y análisis»), con la letra tal cual. Las viñetas de segundo y tercer nivel van en la lista de su apartado, detrás de la de primer nivel que las introduce («El reino de los animales. Características y clasificación:»), como en el estatal; el nivel de cada una queda en lo intermedio.
- Alias de Madrid: «Naturales» y «Sociales» van a Ciencias de la Naturaleza y Ciencias Sociales (en el estatal y en la Comunitat Valenciana, a Conocimiento del Medio); «Conocimiento del Medio» y «Cono» no emparejan, porque aquí son dos áreas; «Música» y «Plástica» van a Educación Artística; «Francés», a Segunda Lengua Extranjera (en Madrid la primera es el inglés; en la Comunitat Valenciana ya no se adivina y se pregunta); «Robótica» y «Tecnología», a Tecnología y Robótica.
- Cita: «Decreto 61/2022, de 13 de julio (BOCM núm. 169, de 18 de julio de 2022), modificado por Decreto 59/2024, de 12 de junio (BOCM núm. 140, de 13 de junio de 2024)». El 59/2024 no toca el anexo II de Primaria, pero sí el decreto: se cita.

### Cómo se extrajo la ESO (65/2022 y 59/2024)

- Script: `scripts/curriculo/madrid_eso.py`, sobre el anexo II (páginas 26 a 285; el anexo III es de otra cosa). Escribe `src/lib/curriculum/data/madrid/eso.es.json` y, para revisar, lo intermedio en `scripts/curriculo/comunidad-de-madrid/eso-65-2022.json`, con el nivel de cada viñeta, lo añadido por el 59/2024 marcado y los descriptores del perfil de salida de cada competencia (no van a la app todavía; servirán para unir las competencias específicas con la Diana competencial).
- El anexo es texto corrido, no tablas. Por materia (título en mayúsculas y negrita, centrado): «Competencias específicas.», con el enunciado de cada una en negrita y su explicación debajo (a la app va el enunciado); y por curso («1º ESO.»; en Matemáticas de cuarto, «MATEMÁTICAS A.» y «MATEMÁTICAS B.»), «Criterios de evaluación.», agrupados por «Competencia específica N.», y «Contenidos.», en bloques con letra en negrita, con apartados numerados en algunas materias («1. Conteo.», «3.1. Hablar y escuchar.») y viñetas de dos niveles. Se reconoce cada cosa por la negrita, la sangría y la viñeta.
- Lo que hubo que resolver:
  - Cinco viñetas distintas para el primer nivel («–», «−», «‒», «-» y alguna en negrita en una línea propia, un poco más alta que su texto: se une a la línea siguiente) y una para el segundo.
  - En Lengua Extranjera, parte del bloque C va por idioma («ALEMÁN.», «FRANCÉS.»…): cada idioma es un epígrafe.
  - Títulos de bloque y de apartado en dos líneas; párrafos sin viñeta al margen («Implicación en la lectura libre…»), que son un conocimiento más.
  - Etiquetas y códigos con otra forma: «Competencia específica 4 .», «Competencia 5.» (Cultura Clásica, cuarto), «9.1.Interpretar» sin espacio (Geografía e Historia).
  - Digitalización no pone «4º ESO.»: solo se da en cuarto (artículo 8).
  - Las palabras partidas al final de la línea: este anexo no parte palabras; los cinco guiones que quedan son de compuestas («gráfico-plásticas», «lógico-matemático», «s-Laute»…), y el programa lo decide con el vocabulario del propio decreto.
- Educación en Valores Cívicos y Éticos (segundo, artículo 6): el anexo no la desarrolla, remite al Real Decreto 217/2022 y le añade un contenido al bloque B («La Constitución española de 1978 y sus valores…»). En la app va la del Real Decreto (los datos estatales) con ese contenido al final del bloque B.
- Decreto 59/2024: añade a Geografía e Historia «— La violencia contra los demás y contra uno mismo:» con sus viñetas, al final del bloque B de primero, segundo y tercero y del D de cuarto (los dos, «Retos del mundo actual»). Se toma del PDF del 59/2024; ahí el texto sí parte palabras («inter-» «nacionales») y se unen.
- Comprobaciones, todas superadas (el programa se para si alguna falla):
  - Cada materia trae los cursos que le da el decreto (artículos 6, 8 y 9), competencias numeradas desde 1, códigos de criterio sin repetir y en orden, cada uno de una competencia de la materia, y bloques con letras seguidas.
  - Cada texto que pasa a la app se busca en el texto simple del PDF (`pdftotext`, sin cabeceras ni pies): 4230 coinciden letra a letra, 30 con las palabras desordenadas y 40 en trozos (textos que siguen en la página siguiente o que `pdftotext` saca con una etiqueta en medio). Se miraron cuatro de esos en la imagen. Lo añadido por el 59/2024 se busca en su PDF.
  - Al revés: todas las palabras de los enunciados, criterios y contenidos del PDF están en lo extraído.
  - Los criterios se contaron también con `pdftotext -layout`: 902 líneas con código, que son los 894 criterios del anexo y los 8 apartados «3.1» y «3.2» de Lengua.
  - Las pruebas de `src/lib/curriculum/madrid.test.ts` fijan los totales de cada materia y curso: 907 criterios con los 13 de Educación en Valores.
- Erratas del decreto que se conservan: en Educación Plástica, Visual y Audiovisual de primero, los cinco criterios bajo «Competencia específica 2.» van numerados 1.1 a 1.5. En la app son 2.1 a 2.5, con `codigoLiteral: false`, y el código del decreto queda en lo intermedio (`codigoEnElDecreto`). Matemáticas de primero no trae criterios de las competencias 4 y 6, y Segunda Lengua Extranjera de cuarto salta del 5.1 al 5.3: así está en el decreto.

### Cómo queda en la app (ESO)

- Materias, en el orden del anexo II: Biología y Geología; Ciencias de la Computación (primero y segundo, optativa); Cultura Clásica (tercero y cuarto, optativa); Digitalización; Economía y Emprendimiento; Educación Física; Educación Plástica, Visual y Audiovisual; Educación en Valores Cívicos y Éticos; Expresión Artística; Filosofía (cuarto, optativa); Física y Química; Formación y Orientación Personal y Profesional; Geografía e Historia; Latín; Lengua Castellana y Literatura; Lengua Extranjera; Matemáticas; Música; Segunda Lengua Extranjera; Tecnología y Digitalización; Tecnología. Los nombres son los del estatal, para que las clases ya creadas los reconozcan.
- Grupos de cursos: uno por curso, como el decreto («1º ESO»…), y en Matemáticas de cuarto «Matemáticas A» y «Matemáticas B», que se eligen en la clase como en el estatal.
- Contenidos: bloque con letra y título; los apartados numerados son los epígrafes («1. Conteo» lleva `n: 1`), los de dos niveles van con su número en el título («3.1. Hablar y escuchar»), y en Lengua Extranjera cada idioma es un epígrafe.
- Alias: los de la ESO estatal sirven también en Madrid, más «Informática» (Ciencias de la Computación), «Cultura Clásica» y «Filosofía». «Tecnología» escrito así es la materia de cuarto; en segundo y tercero se pregunta. «Francés» sigue sin emparejar: puede ser la primera lengua extranjera o la segunda.
- Cita: «Decreto 65/2022, de 20 de julio (BOCM núm. 176, de 26 de julio de 2022), modificado por Decreto 59/2024, de 12 de junio (BOCM núm. 140, de 13 de junio de 2024)».

## Cataluña

### Fuentes

En `docs/Normativa Cataluña/`, subido por el dueño:

- `DECRET 175-2022.pdf`: Decret 175/2022, de 27 de setembre, d'ordenació dels ensenyaments de l'educació bàsica. DOGC núm. 8762, de 29-9-2022 (CVE-DOGC-A-22270097-2022). Solo en catalán, Primaria y ESO en un mismo decreto. 491 páginas. SHA-256 `ce0c1e9c719d8071029b03c539d742fe0fd24c2a23ea1485db1b57c736939843`.

### Qué dice el decreto

- Annex 2 (páginas 45 a 193): las áreas de Primaria. Annex 3 (194 a 452): las materias de la ESO. Cada una con presentación, competencias específicas («Competència específica N», enunciado en negrita), sus criterios de evaluación con la explicación de la competencia debajo, y los saberes («Sabers»).
- Las tres lenguas (Aranès i Literatura a l'Aran, Llengua Castellana i Literatura y Llengua Catalana i Literatura) comparten un mismo currículo.
- Criterios: una columna por ciclo en Primaria («1r i 2n», «3r i 4t», «5è i 6è») y, en la ESO, por grupo de cursos («1r i 2n» y «3r i 4t»; «1r, 2n i 3r» y «4t»; «Cursos de 1r a 3r» y «Optativa de 4t»), o una sola columna en las materias de un solo curso. Educació en Valors: «5è o 6è» en Primaria y «1r o 2n o 3r o 4t» en la ESO (el centro elige el curso). Educació Plàstica, Visual i Audiovisual (de primero a tercero) y Expressió Artística (cuarto) comparten apartado y competencias, con una columna de criterios cada una. Emprenedoria tiene dos apartados, de primero a tercero (5 competencias) y de cuarto (10).
- Saberes: por ciclo o curso («Primer cicle», «Primer i segon curs», «Quart curs»…), en bloques con título en negrita (algunos con letra, «A. Reptes del món actual»), epígrafes («● Comptatge») y saberes («- …»). Cambian de un ciclo o curso a otro.
- Artículos 9 y 10: Segona Llengua Estrangera, optativa en Primaria y en todos los cursos de la ESO; Cultura Clàssica, Emprenedoria y Robòtica i Programació, optativas de primero a tercero (Cultura Clàssica y Emprenedoria, también de cuarto); Arts Escèniques i Dansa, Digitalització, Economia Bàsica, Filosofia, Formació i Orientació, Llatí y Tecnologia, optativas de cuarto. Cultura Científica figura entre las optativas de cuarto pero no tiene currículo en el annex 3.

### Cómo se extrajo

- Script: `scripts/curriculo/catalunya.py`. Escribe `src/lib/curriculum/data/cataluna/primaria.ca.json` y `eso.ca.json`; `--ver id` imprime una materia para revisarla. Lee cada página con pdfplumber (palabras con su posición, si van en negrita y su tamaño) y lo guarda en `scripts/curriculo/.cache-catalunya/` (fuera del repositorio).
- La negrita del PDF no trae la correspondencia de algunas letras con su carácter: `pdftotext` las pierde («di ersitat», «Competència específica» sin número) y pdfplumber las da como «(cid:89)». Son los números de glifo de la Arial (`GLIFOS`: «v», «j», «é», «ò», las cifras, «À», «È»…), comprobados con las palabras en que salen. La viñeta de Matemàtiques de la ESO es un carácter de la fuente Symbol.
- Criterios en columnas: la cabecera dice el ciclo o curso de cada columna, y cada palabra va a la columna en que cae. Acaban donde empieza el párrafo de la explicación: una fila que pasa por encima de la frontera entre columnas o, con una sola columna, un salto mayor que el de una línea sin código delante.
- El PDF parte algunas palabras con un espacio («escola rs»): se juntan cuando juntas son una palabra del decreto y uno de los trozos no lo es (20 casos; «innovador a partir» se queda como está). Un guion al final de línea nunca parte una palabra en este decreto: es de un pronombre o de una compuesta y se conserva.

### Comprobaciones

- Cada materia tiene las competencias que dice su presentación («es treballen un total de N competències específiques»); los criterios de cada competencia van seguidos (1.1, 1.2…) en cada ciclo o curso.
- Cada texto que pasa a la app (3457, contando una vez las tres lenguas) se busca en el PDF: 3108 tal cual en el texto simple (`pdftotext`, camino independiente), 233 en el texto de pdfplumber con los glifos puestos (los enunciados en negrita), 65 en el de las celdas de su tabla, y 51 siguen en la página siguiente (criterios en columnas y saberes largos): su principio coincide hasta el salto y se comprobaron por muestreo con el PDF.
- Las pruebas de `src/lib/curriculum/cataluna.test.ts` fijan los totales de cada materia y grupo.

### Literalidad

- Se conserva el texto del decreto, también sus variantes: Educació Artística titula «Competència 1» sin «específica», Física i Química pone «Criteris avaluació» en la competencia 6, y Matemàtiques de cuarto marca con «(*)» los saberes más académicos.

### Cómo queda en la app

- Solo en catalán: con la app en castellano o en inglés también se sirve el catalán.
- Primaria, en el orden del annex 2: las tres lenguas, Llengua Estrangera, Segona Llengua Estrangera (sus criterios, sin ciclo en el decreto, valen para los tres), Coneixement del Medi Natural, Social i Cultural, Educació Artística, Educació en Valors Cívics i Ètics (tercer ciclo), Educació Física y Matemàtiques. Grupos «1», «2» y «3», los ciclos.
- ESO, en el orden del annex 3, con los grupos que entiende `cursosDelGrupoEso`: «Primero y segundo», «Tercero y cuarto», «Cursos de primero a tercero», «Cuarto curso» y, para las que el centro pone en el curso que quiere (Segona Llengua Estrangera, Cultura Clàssica, Educació en Valors), «Curso no especificado». Matemàtiques de cuarto no tiene opciones A y B (el decreto lo dice). Emprenedoria es una sola materia con las competencias de cada apartado (`competenciasPorGrupo`).
- Identificadores: los mismos que en las otras comunidades cuando es la misma materia (`lengua-castellana`, `matematicas`…), más `catalan`, `aranes`, `economia-basica`, `emprendimiento` y `robotica-y-programacion`.
- Alias: «Català», «Aranès», «Economia Bàsica», «Emprenedoria», «Robòtica i Programació» y las formas en catalán de las demás.
- Cita: «Decret 175/2022, de 27 de setembre (DOGC núm. 8762, de 29 de setembre de 2022)».

## Andalucía

Hecho el 3-11-2026 en la rama `curriculo-andalucia`, a petición del dueño, para publicarlo como actualización después de la salida a la venta (regla de «Cómo se trabaja»). El dueño eligió que se procesaran los PDF enteros y no un resumen hecho por otra IA: la app copia el texto oficial al pie de la letra.

### Fuentes

En `docs/Normativa Andalucía/`, descargados del BOJA el 3-11-2026 y comprobados (título, número y boletín) con los propios PDF:

- Decreto 101/2023, de 9 de mayo, por el que se establece la ordenación y el currículo de la etapa de Educación Primaria en la Comunidad Autónoma de Andalucía (BOJA núm. 90, de 15 de mayo de 2023).
- Decreto 102/2023, de 9 de mayo, por el que se establece la ordenación y el currículo de la etapa de Educación Secundaria Obligatoria en la Comunidad Autónoma de Andalucía (BOJA núm. 90, de 15 de mayo de 2023).
- Las dos órdenes de 30 de mayo de 2023 que desarrollan el currículo de cada etapa (BOJA núm. 104, de 2 de junio de 2023). La de Primaria, un PDF de 208 páginas; la de la ESO, publicada en dos PDF (289 y 246 páginas, «Hoja N de 540»). **El currículo (competencias, criterios y saberes) está en los anexos de las órdenes, no en los decretos**: el registro lleva el decreto como matriz y la orden como norma de tipo `desarrollo`, y la cita dice «Decreto 101/2023, de 9 de mayo (BOJA núm. 90, …), desarrollado por la Orden de 30 de mayo de 2023 (BOJA núm. 104, …)».
- Correcciones y modificaciones: no se encontró ninguna de las dos órdenes (búsqueda del 3-11-2026). **Pendiente** de confirmar en el buscador del BOJA antes de fusionar.

### Qué dice cada orden

- **Primaria** (artículo 6 y anexo II, «Desarrollos curriculares de las diferentes áreas»): Conocimiento del Medio Natural, Social y Cultural, Educación Artística, Educación Física, Lengua Castellana y Literatura, Primera Lengua Extranjera, Matemáticas, Segunda Lengua Extranjera en el tercer ciclo y Educación en Valores Cívicos y Éticos en sexto. Cada área trae sus competencias específicas (enunciado en negrita, explicación y «Esta competencia específica se conecta con los siguientes descriptores del Perfil de salida: …»), los saberes básicos de los tres ciclos en tres columnas, con código («MAT.1.A.1.1.»: área, ciclo, bloque, epígrafe, saber) y una tabla por ciclo con las competencias y **los criterios de cada curso del ciclo**: «1.1.a» en el primero, «1.1.b» en el segundo (Educación en Valores, de un solo curso, «1.1»). Cada fila de la tabla dice además con qué saberes se relaciona (no se copia todavía). Segunda Lengua Extranjera no tiene tabla: «partirá de los mismos elementos curriculares que se desarrollan en el Primer ciclo del área de Primera Lengua Extranjera» (los centros plurilingües, de cada ciclo). El Área Lingüística de carácter transversal y los proyectos interdisciplinares no tienen currículo en el anexo.
- **ESO** (anexo II, materias comunes obligatorias y optativas; anexo III, optativas propias de la Comunidad Andaluza): lo mismo, curso a curso. Cada materia trae sus competencias, «Saberes básicos de primer y tercer curso» (una columna por curso, o «Saberes básicos.» si es de un curso) y una tabla con, por cada curso, los criterios («1.1.») y los saberes de cada fila; una materia puede traer dos tandas (Educación Física: primero y segundo; tercero y cuarto). Matemáticas A y Matemáticas B van como materias aparte, sin apartado de competencias propio. Hay una sola Lengua Extranjera, sin distinguir primera y segunda. Anexo III: Ampliación de Cultura Clásica, Aprendizaje Social y Emocional, Artes Escénicas y Danza, Computación y Robótica, Cultura Científica, Cultura Clásica, Cultura del Flamenco, Dibujo Técnico, Filosofía, Filosofía y Argumentación, Iniciación a la Actividad Emprendedora y Empresarial, Oratoria y Debate y Proyecto de Educación Plástica y Audiovisual. Los ámbitos de los Programas de Diversificación Curricular (anexo IV) y de los Ciclos Formativos de Grado Básico (anexo V) **no se copian todavía**.

### Cómo se extrajo

`scripts/curriculo/andalucia_primaria.py` y `andalucia_eso.py` (este usa las piezas del primero):

- Palabras con su posición (pdfplumber), sin la cabecera ni el pie del BOJA (por altura y, como una página los trae más abajo, también por su texto).
- Columnas: cada palabra va a la columna en que cae su centro, entre las líneas verticales de la tabla **que cubren ese trozo de página** (en una misma página pueden acabar los saberes, a dos columnas, y empezar la tabla de criterios, a cinco). Los primeros intentos, por el borde izquierdo de cada columna, fallaban: las palabras cortas que cierran una línea justificada («la», «el») se alinean a la derecha y forman un borde falso, y se perdían palabras (21 criterios de sexto de Lengua Castellana). Una línea doble cuenta como una.
- Palabras partidas a final de línea: con guion, se juntan salvo que la compuesta aparezca entera en el anexo («físico-deportivas»); sin guion (las columnas de siete de Matemáticas de la ESO: «comprendien» + «do»), se juntan si la palabra entera aparece en el anexo y el trozo no es una palabra corta del castellano. Todas quedan anotadas en `scripts/curriculo/andalucia/*.json`.
- Competencias: del apartado «Competencias Específicas.», por la negrita (sin contar los signos sueltos en otra fuente, que cortaban un enunciado de Economía y Emprendimiento). Criterios y saberes: por sus códigos.
- Saberes: bloque («A. Sentido numérico»), epígrafe con su número y su título sin el código («Conteo») y saberes con su código delante, como en el BOJA (es como los ven los docentes andaluces en Séneca y como los cita la tabla de criterios). Un epígrafe sin saberes debajo, junto a otros que sí los tienen, es un saber suelto y va entero.

### Comprobaciones

- `scripts/curriculo/comprobar_celdas.py`, por otro camino: cada criterio y cada saber tiene que estar letra a letra en la columna de su tabla leída celda a celda (`extract_tables`, que usa las líneas de la tabla) o, lo que no va en tabla, en el texto seguido del PDF (`pdftotext -raw`), y **detrás tiene que venir el código del siguiente**, para que tampoco pueda faltar el final. Primaria: 1.302 textos, 1.299 así y los otros 3, últimos de su tabla. ESO: 2.800 textos, 2.777 así, 19 últimos de su tabla y 4 revisados a mano (los corta una cabecera de página distinta o un bloque sin punto).
- Además, en los scripts: numeración seguida de competencias y criterios, cada criterio con su competencia, cada competencia con criterios en cada curso, ningún saber con el código de otro dentro, competencias que terminan en punto y con descriptores, y las competencias de cada tabla contra las del apartado.
- Vistos contra la imagen de la página: los criterios que no cuadraban en las primeras pasadas, la tabla de siete columnas de Matemáticas de primero y saberes de Conocimiento del Medio.
- Lo que encontraron y se corrigió: las palabras perdidas en el borde de las columnas, la cabecera de página dentro de un saber de Iniciación a la Actividad Emprendedora, el título del anexo III pegado al último criterio de Tecnología y Digitalización, un saber sin el punto final («DIG.4.A.4 Dispositivos…») pegado al anterior y el enunciado cortado de Economía y Emprendimiento.
- Pruebas: `src/lib/curriculum/andalucia.test.ts` (totales de cada área y materia, criterios por curso, grupos, cita, alias y las erratas que se conservan).

### Literalidad y erratas del BOJA que se conservan

- Las competencias de las tablas no siempre dicen lo mismo que el apartado de competencias (una coma, «de»/«para», «de las hablas andaluzas»/«como el andaluz» en Lengua Castellana de la ESO, un inciso que las tablas de Educación Artística omiten): la app usa el apartado, que es donde la orden las define. Están todas en `scripts/curriculo/andalucia/*.json` (`competencias_distintas_en_las_tablas`).
- Primaria: Matemáticas no tiene criterio 2.3.a en tercero (cuarto sí tiene el 2.3.b); palabras repetidas («tanto para las las personas», «Expresar de manera manera», «cultura andaluza andaluza»); códigos sin el punto tras la letra («CMN.1.C4.», «CMN.2.A3.»).
- ESO: en tercero de Geografía e Historia dos saberes llevan el código de cuarto (GEH.4.B.2 y B.3); «CL.4.B.1.» por «LCL.4.B.1.» en Lengua Castellana de cuarto; el bloque E de primero de Computación y Robótica, con los códigos de tercero (CYR.3.E.1 a E.4); un criterio «1..1.» en Lengua Castellana de primero (se lee como 1.1); bloques sin punto tras la letra («B Geometría plana», Dibujo Técnico); el epígrafe «MAA.4.E.2. Inferencia» de Matemáticas A, con sus saberes E.3.1 a E.3.3 (van con él, con el número 3). Se conserva todo como está.
- Una errata se corrige porque no es texto que se enseñe, sino la conexión con las competencias clave: «CPSSAA» en los descriptores de Filosofía y de Filosofía y Argumentación, que no existe, por CPSAA.
- En la tabla de segundo de Computación y Robótica, la columna de competencias trae texto superpuesto en el PDF; no se usa (las competencias salen del apartado) y sus criterios están bien.

### Cómo queda en la app

- Solo en castellano: con la app en catalán o en inglés también se sirve el castellano.
- Primaria (`porCursoDePrimaria` en `src/lib/curriculum/propios.ts`): los criterios van por curso («1º Primaria»… «6º Primaria») y `resolverGrupo` usa el del curso de la clase cuando el decreto lo trae; los saberes se guardan por ciclo («1», «2», «3») y cada curso toma los de su ciclo. Educación en Valores, solo en sexto; Segunda Lengua Extranjera, en quinto y sexto, con los criterios «a» y «b» del primer ciclo de Primera Lengua Extranjera y sus saberes.
- ESO: curso a curso («1º ESO»…, como Madrid), con «Matemáticas A» y «Matemáticas B» en cuarto. 30 materias.
- Identificadores: los de Madrid cuando es la misma materia; los de las optativas propias, nuevos (`computacion-y-robotica`, `oratoria-y-debate`, `cultura-del-flamenco`…). Alias nuevos para ellas. «Segunda Lengua Extranjera» no se empareja sola (en Madrid son dos materias): la app pregunta.
- Descriptores: los escribe el propio script (todas las competencias los traen); `descriptores.py` no toca Andalucía.
- Tamaño: 61 KB comprimido la Primaria y 129 KB la ESO, que solo se descargan con un perfil de Andalucía.

### Pendiente

- El calendario escolar de Jaén (las otras siete provincias ya están: ver «Calendario escolar»).
- Los ámbitos de los Programas de Diversificación Curricular (anexo IV de la orden de la ESO).
- La relación de cada criterio con sus saberes (la última columna de las tablas), por si se quiere usar al preparar una SdA.
- PT y AL: confirmar las Instrucciones de 8 de marzo de 2017 y cotejar la ACS de la app con el formulario de Séneca. La normativa de inclusión y la ACS en cuatro bloques ya están (3-11-2026, `docs/PTAL.md`).
- Confirmar en el buscador del BOJA que las órdenes no tienen correcciones. Modificaciones: la Orden de 31 de agosto de 2026 cambia su articulado (evaluación, promoción, programas de refuerzo y medidas específicas), no los anexos del currículo; está en `docs/Normativa Andalucía/Inclusión/`.

## Pendiente de decidir

- Nada por ahora. La entrega del currículo quedó decidida el 3-10-2026 (ver «Currículo en la app»).
