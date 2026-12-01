# Lo que falta revisar (31-10-2026)

Lista de todo lo que está pendiente de decidir, hacer o comprobar, reunida de `CLAUDE.md` y del resto de `docs/` el 31-10-2026, a diez días de la salida a la venta (10-11-2026). Cada punto dice quién lo tiene que hacer y dónde está el detalle. Cuando algo se cierre, se tacha aquí y se anota en su documento.

Estado de la rama `ccr-3f4014f5-llwckk` (2-11-2026): igual que `master`. Todo lo hecho hasta hoy está publicado en aulapro.app (suscripción anual, salida a la venta el 10-11-2026, documentos del alumnado a la IA solo como texto, nombres tapados en las fotos, códigos de alumno al azar, sin dos alumnos con el mismo nombre en una clase, puerta de pago, «Descargar mis datos» y bloqueo de licencias en minutos).

El 2-11-2026 la vigilancia vio que la puerta de pago de aulapro.app dejaba salir el código sin sesión con `…js%3F.css` y `…js%23.png` (la función de borde de Netlify se saltaba toda dirección acabada en `.css` o `.png`). Corregido ese mismo día en `web/netlify-edge/puerta.js` (`docs/APP_WEB.md`, «La puerta»).

## 1. Decisiones del dueño

1. ~~**La clave de la IA.**~~ **Decidido el 31-10-2026: se sigue con la clave de Google de cada docente, también la gratuita.** Se estudió una clave central de AulaPro con créditos y se descartó. La privacidad (en los tres idiomas) y la nota de Configuración › IA ya dicen que, desde el Espacio Económico Europeo, Google trata la clave gratuita con las reglas de uso de datos de la de pago. Queda un riesgo: que Google interprete de otro modo la cláusula «solo servicios de pago al ofrecer clientes de la API a usuarios del EEE». Por eso las condiciones se revisan cada trimestre (`docs/MANTENIMIENTO.md`), y conviene mirar si Google contesta en su foro la pregunta sobre apps con la clave de cada usuario (https://discuss.ai.google.dev/t/eea-paid-services-requirement-android-app-using-each-end-users-own-free-gemini-api-project/195065).
2. ~~Si la clave es central: tope de gasto y qué reciben licencias de por vida, fundadores y packs.~~ Ya no aplica.
3. ~~El párrafo de la privacidad sobre el uso gratuito de Google.~~ Corregido el 31-10-2026.
4. **Los packs.** Con la licencia individual a 9,90 €, los packs (24,99 € para 5 docentes y 44,99 € para 10) salen a 5,00 € y 4,50 € por docente: un 50 % y un 55 % de descuento. Antes eran un 28 % y un 36 %. Si se quiere el mismo descuento, rondarían 34,99 € y 62,99 €.
5. **Qué ve quien no renueva una licencia anual** (las primeras vencen hacia el 16-4-2028). Los datos nunca se bloquean; falta decidir qué deja de funcionar (`docs/MANTENIMIENTO.md`).
6. **Claves compartidas (auditoría del 1-11-2026).** `/api/licencia/validate` sin número de activación devuelve una licencia firmada (lo usa la licencia de la cuenta para renovarse sin token de Google). Con eso, quien tenga una clave ajena y sepa programar puede usarla en más de 2 dispositivos sin activarla. Cerrarlo obliga a cambiar cómo se renueva la licencia de la cuenta (con el token de Google o de Microsoft), y no se ha tocado a días de abrir la venta. Decidir si se cierra después del lanzamiento.

## 1 ter. Registro de usuarios y de uso (publicado el 10-11-2026)

Petición del dueño: saber quién usa AulaPro (con su correo) y cuánto. Publicado a las 00:00 del 10-11-2026 con la salida de la app, por decisión del dueño: `CLAUDE.md` («Registro de usuarios y de uso»). Pendiente:

- [ ] **Que el abogado del dueño revise** (ya publicado sin su revisión; si cambia algo, se sube `VERSION_CONDICIONES`) el párrafo nuevo de la privacidad («Registro de usuarios y de uso», versión web, apartado 5, y los cambios de los apartados 1, 2 y 4) y el de las condiciones (apartado 8, «Tu cuenta y tu uso»), en los tres idiomas. Preguntas para él: si el interés legítimo cubre medir el uso y los avisos del servicio; si hace falta una evaluación de ese interés por escrito; si basta con el enlace a la privacidad de la casilla de entrada o conviene una frase en la propia pantalla; y si el plazo de 12 meses es adecuado.
- [x] ~~Fusionar la rama en `master`~~: 10-11-2026 a las 00:00, con `VERSION_CONDICIONES` y «Última actualización» del 10-11-2026.
- [ ] **Encender el registro** (`REGISTRO_USUARIOS=si`) y crear `USUARIOS_INFORME_SECRETO` en Netlify y Cloudflare (lo hace el dueño; si se ponen después de la publicación, hace falta volver a publicar para que las funciones las lean). Comprobar en aulapro.app/informe (o con `node scripts/usuarios.mjs`) que aparece la cuenta del dueño tras entrar.
- [ ] **Antes de escribir a los docentes** (p. ej., el aviso de que el acceso gratuito termina el 1-1-2027): elegir un servicio de envío con dirección de aulapro.app (Brevo, Resend o similar), configurar SPF y DKIM (`docs/DNS.md`) y añadirlo a la privacidad («Quién más interviene») antes del primer envío. Nunca desde el Gmail del dueño.
- [ ] **Quien no entró después de encender el registro no está en él**: los docentes de la beta que entren antes de esa fecha se apuntan la primera vez que vuelvan a abrir AulaPro.

## 1 bis. Acceso anticipado gratuito (5-11-2026)

Decidido por el dueño: la app sale el 10-11-2026 sin cobrar y la venta se abre más adelante, sin fecha. Detalle en `CLAUDE.md` («Acceso anticipado gratuito y apertura de la venta»). Pendiente:

- [ ] **Lemon Squeezy:** los tres productos (individual y packs de 5 y 10) en borrador desde su panel, hasta el día de abrir la venta. Los enlaces de pago estuvieron publicados. Solo el dueño.
- [ ] **Probar en la rama de Cloudflare** (`prueba.aulapro-app.pages.dev`) con una cuenta de Google y otra de Microsoft reales: que entra sin pagar y que, con `CONFIG_BETA.abierta: false` en esa rama, se bloquea y sale el botón de compra. La simulación automática usa un Google falso.
- [ ] **El aviso a la lista de espera** de que ya hay acceso anticipado: es un envío externo, con aprobación del dueño. Revisar con su abogado que la finalidad del formulario («información sobre ese lanzamiento») lo cubre.
- [ ] **Día de abrir la venta:** `node scripts/abrir-venta.mjs --aplicar`, pasos en `docs/MANTENIMIENTO.md` («Abrir la venta y bloquear a quien entró gratis»).
- [ ] **Fecha anunciada del fin del acceso gratuito: el 1 de enero de 2027** (decisión del dueño, 9-11-2026; antes, «a partir de enero de 2027»). El servidor no la hace cumplir. **Ese día, abrir la venta** (`node scripts/abrir-venta.mjs --aplicar`), **o antes, cambiar la fecha** en la portada y la app en los tres idiomas (`docs/MANTENIMIENTO.md`), o la web diría algo falso.
- [ ] **Poner `CLAVES_INFORME_SECRETO` en Netlify y Cloudflare** (si aún no está) para leer las altas del acceso anticipado con `node scripts/altas-beta.mjs` (9-11-2026).
- [x] ~~**Precio: 9,90 € o 14,99 €.**~~ Decidido por el dueño el 5-11-2026: **se mantiene la oferta de lanzamiento** (9,90 € el primer año hasta el 15-4-2027; después, 14,99 € al año). La tarjeta de la beta, el aviso de la app, las condiciones y la privacidad lo dicen igual desde la auditoría del mismo día.

## 2. Antes del 10-11: lo que solo puede hacer el dueño

De la lista «Antes de abrir ventas» de `docs/MANTENIMIENTO.md`, más lo que ha salido después.

- [ ] Probar la copia de pruebas en sus dispositivos (ordenador, tableta, móvil) y decir «adelante» para publicar la rama.
- [ ] **Lemon Squeezy:**
  - Variante individual como **suscripción anual** con clave de licencia: 9,90 € el primer año y 14,99 € al renovar, con impuestos incluidos.
  - Cambiar en la descripción del producto el precio que aparezca.
  - Dejar el producto cerrado (borrador) hasta el 10-11 y abrirlo ese día.
- [ ] **Packs** anuales de 5 y 10 docentes (39,59 € y 68,99 €, luego 59,99 € y 99,99 €) creados en Lemon Squeezy, con 10 y 20 activaciones. Pasar sus enlaces de compra para `web/sitio/assets/launch.js`.
- [ ] `LEMONSQUEEZY_API_KEY` en **modo real**, en Netlify y en Cloudflare. Anotar su caducidad.
- [ ] `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_SECRET` y `FUNDADORES` en Netlify y en Cloudflare (Production y Preview), con el mismo valor en los dos. Anotar cuándo caduca el secreto de Microsoft.
- [ ] Espacio KV `LIMITE` enlazado en el proyecto de Cloudflare Pages. Sin él, Cloudflare no limita las peticiones; Netlify sí (`docs/APP_WEB.md`).
- [ ] Pantalla de consentimiento de Google en «En producción» y sin verificaciones pendientes.
- [ ] Prueba completa con dinero real: una compra de 9,90 € a un correo propio y su reembolso.
- [ ] Prueba completa con una cuenta personal de Microsoft: entrar, guardar en OneDrive, recargar.
- [ ] La gestora: el límite de ingresos para el alta de autónomo y qué debe poner el aviso legal (con el NIF).
- [ ] DMARC creado en Cloudflare, empezando con `p=none` (`docs/DNS.md`).
- [ ] Verificación en dos pasos en Cloudflare, GitHub, Google, Microsoft, Netlify y Lemon Squeezy.
- [ ] Una incidencia `vigilancia` de prueba llega al correo.
- [ ] Mirar los minutos gastados de GitHub Actions a final de noviembre (Settings › Billing). Desde el 2-11-2026 la vigilancia va cada hora (unos 720 trabajos al mes) y los flujos de las apps nativas no están en `master`.
- [x] ~~Borrar los artefactos antiguos de Actions (unos 14 GB; el plan gratuito incluye 500 MB) y bajar la retención~~ (2-11-2026: retención en 2 días, puesta por el dueño; 155 artefactos, 15,2 GB, borrados con `borrar-artefactos.yml`, de un solo uso y ya retirado; quedan 0). Comprobar en Settings › Billing que el espacio baja en los días siguientes.
- [ ] Las fechas marcadas «(comprobar)» en `docs/MANTENIMIENTO.md`.
- [ ] (Recomendado, auditoría del 1-11-2026) `LICENCIA_SECRETO` y `LICENCIA_SECRETO_ANTERIOR` con los pasos de `docs/MANTENIMIENTO.md`, «La llave de las licencias».
- [ ] **Aviso de Lemon Squeezy** (bloqueo en minutos, 2-11-2026): seguir «El aviso de Lemon Squeezy» de `docs/MANTENIMIENTO.md` y hacer la prueba del paso 5.
- [ ] (Claves compartidas) Poner `CLAVES_INFORME_SECRETO` (una contraseña larga y al azar) en Netlify y Cloudflare, y dársela al agente de la oficina que lea `GET /api/licencia/sospechosas`. Decidir más adelante si se pone `CLAVES_CORTAR_AL_TOPE=si`.
- [ ] Tras publicar en `master` (y tras el arreglo del 2-11-2026): la vigilancia marca «✔ el código de la app no sale sin suscripción» en aulapro.app. Desde la sesión de la auditoría no se pudo abrir aulapro.app para comprobarlo.

## 3. Antes del 10-11: lo que puede hacer Claude cuando se le pida

- [ ] Quitar las menciones a la «lista de espera» de `web/sitio/privacidad.html` (versión web, apartados 2 a 5) y de `aviso-legal.html` (apartado 2).
- [ ] Dejar preparada la apertura:
  - Los dos interruptores: `checkout` en `launch.js` y `VENTA_ABIERTA` en `src/platform/cuentaWeb.ts`.
  - La prueba `src/pages/LicenseGate.test.tsx`.
  - Los enlaces de los packs.
- [x] El recordatorio semanal de la copia ya existía (`AvisoCopiaWeb`); falta solo probarlo en un iPhone y en un Android reales.

## 4. Probar en dispositivos reales

Probado con pruebas automáticas y en Chromium con ratón, pero **nunca con un dedo, un lápiz o un móvil de verdad**:

- **Tapar el nombre en las fotos** con el dedo: «Evaluar por foto», rúbricas y asistente del cuaderno.
- **Pizarra y herramientas**: el trazo con el dedo y con un lápiz táctil.
- **Horario semanal**: mover los bloques arrastrando desde el asa con el dedo.
- **Sesiones**: reordenarlas arrastrando.
- **Autoguardado** en el móvil al cerrar o cambiar de aplicación.
- **Tamaño de las letras** «Grande».
- **Trabajo compartido**:
  - Guardar y abrir el archivo cifrado en Android.
  - El tiempo de cifrado en un móvil lento (600.000 vueltas).
- **Entrar con Microsoft** con una cuenta real y la copia en OneDrive. Con cuentas de centros, Microsoft puede pedir la aprobación del administrador mientras AulaPro no tenga editor verificado.
- **Safari** (iPhone, iPad, Mac): entrar con Google por redirección y volver a la app.
- **Una sola pestaña** (auditoría del 1-11-2026): abrir AulaPro en dos pestañas del ordenador, y la app instalada más una pestaña en Android y en iPhone o iPad. La segunda debe decir «AulaPro ya está abierta en otra pestaña» y, con «Usar AulaPro aquí», la primera dejar de guardar. Volver de la página de Google o de Microsoft no debe dar ese aviso.
- ~~**La app instalada en el iPhone** (2-11-2026): que ocupa toda la pantalla, que el menú llega abajo con la tarjeta del perfil entera y que no se aleja con los dedos.~~ Comprobado por el dueño en su iPhone el 2-11-2026 (`docs/APP_WEB.md`).
- **Avisos y eventos cercanos** (25-11-2026, `CLAUDE.md`, «Avisos y eventos cercanos»): la campana y su panel en un móvil y una tableta reales (tocar fuera, el gesto de atrás, el foco al cerrar), con un lector de pantalla (VoiceOver o TalkBack) y el latido de los eventos en Safari y Firefox. Visto solo en Chromium. Y que el número de la campana tarde en ponerse al día un segundo y medio fuera del Inicio y de Mis clases no confunda: es a propósito, para que «Anotar actitud» siga respondiendo al instante. Pendiente de decisión del dueño: la semana de la Agenda enseña de lunes a viernes, así que un evento cercano en sábado o domingo solo se ve en el mes, el Inicio y la campana.
- **Aviso de guardado fallido** con el almacenamiento del navegador lleno (en Chrome se puede simular desde las herramientas de desarrollo, «Application › Storage»).

Lo que solo importa si algún día se vuelve a las apps nativas: el PDF de Android (`PdfPrint`), «Ver carpeta» y el micrófono. Ver la sección de Android en `CLAUDE.md`.

## 5. Legal y cuentas

### Revisión del abogado (3-11-2026)

El abogado del dueño revisó lo que hace la app con los datos y la venta. Hecho el mismo día (rama `ccr-3f4014f5-llwckk`):

- ~~**Corregir con IA.**~~ Apagado: ni «Evaluar por foto» ni «Evaluar trabajo con IA» (`src/lib/correccionIA.ts`, `docs/EVALUAR_FOTO.md`). Para volver a encenderlo, antes hay que cerrar con el abogado lo de la Ley de IA (abajo).
- ~~**Datos de salud a la IA.**~~ Ya no salen ni la categoría NEAE ni diagnósticos, trastornos, discapacidades o medicación escritos en los textos (`quitarDatosDeSalud`, `CLAUDE.md`, «Lo que va a la IA»). Desde el 4-11-2026, además, **la IA no lee el informe del orientador**: el docente anota lo que dice y marca los «Apoyos que necesita en el aula», que es lo único de sus necesidades que recibe la IA (`docs/PTAL.md`).
- ~~**Ampliar con los dedos.**~~ Se amplía y no se aleja (`docs/APP_WEB.md`). Sin comprobar en un iPhone real.

Pendiente:

- [ ] **Aviso legal** (dueño, con la gestoría): nombre, NIF, domicilio y contacto, antes de vender. Choca con la regla de no publicar el DNI del dueño (el NIF de un autónomo es el DNI): decidir si se publica o se hace de otra forma (sociedad). Preguntar a la gestoría si vale su domicilio o una oficina virtual.
- [ ] **Alta de autónomo** (dueño, con la gestoría) antes del primer cobro; tarifa plana.
- [x] ~~**Condiciones**~~ (hecho el 3-11-2026 en los tres idiomas; falta que el abogado lo lea): que AulaPro no garantiza que la cuota gratuita de Gemini siga existiendo ni en las condiciones de hoy; que el docente hace sus copias, sin excluir la responsabilidad cuando el fallo es de la app; los días de margen cuando falla el cobro de la renovación (mirar cuántos reintenta Lemon Squeezy); que Lemon Squeezy cobre no quita las obligaciones del titular. Cancelar la renovación ya deja usar la app hasta el final del año pagado (texto y servidor coinciden).
- [x] ~~**Casilla de aceptación expresa**~~ (hecho el 3-11-2026): sin marcar, para quien paga y para los fundadores, y que el servidor anote la prueba (huella de la cuenta, versión de las condiciones y fecha). Es un dato nuevo: la privacidad lo tiene que decir.
- [x] ~~**Licencias compartidas**~~ (hecho el 3-11-2026): la privacidad explica el interés legítimo, qué se guarda y cuánto, y que se puede oponer; la lista de bloqueadas se borra a los 400 días también en Netlify (antes, allí, no se borraba).
- [x] ~~**Transferencias a EE. UU.**~~ (hecho el 3-11-2026, privacidad, «La versión web», apartado 6). **Comprobar antes de abrir la venta** en https://www.dataprivacyframework.gov que Google, Microsoft, Netlify y Cloudflare siguen en la lista activa, y en la política de Lemon Squeezy que sigue usando cláusulas contractuales tipo. **Formspree se quita al abrir la venta** (decisión del dueño, 3-11-2026: la lista de espera deja de hacer falta): ese día hay que quitar su formulario de la web y sus menciones en la privacidad (apartado 6 de «Esta web» y el de transferencias), en los tres idiomas. Antes: Google, Microsoft, Cloudflare, Netlify y Lemon Squeezy, una a una: qué datos tratan y con qué garantía (Data Privacy Framework u otra).
- [x] ~~**Pictogramas**~~ (comprobado el 3-11-2026): son Mulberry Symbols (CC BY-SA 4.0), no ARASAAC; la atribución sale al pie de cada agenda visual y ficha con pictogramas que se exporta o se proyecta (`ATRIBUCION_MULBERRY`, `lib/pictos.ts`), y en el aviso legal y las condiciones.
- [ ] **Cobro fallido** (dueño): las condiciones dicen que, mientras Lemon Squeezy reintenta el cobro (unas dos semanas, según su ayuda), la suscripción sigue activa y la app funciona. Su ayuda dice que la clave solo caduca cuando caduca la suscripción, pero no se ha probado: hacerlo en modo de prueba con una tarjeta que falle y mirar que la clave sigue `active`. Revisar también en Recovery el plazo de los avisos.
- [ ] **Casilla de aceptación en el servidor real** (dueño, en la copia de pruebas): entrar con una cuenta nueva y ver que la casilla bloquea los botones; Claude puede mirar después en KV o en Blobs que la aceptación quedó anotada.
- [ ] **Capturas de la web**: la demo interactiva (`web/sitio/assets/demo-pantallas.js` y sus imágenes) aún enseña la tarjeta y la pestaña de «Evaluar por foto» (ya no lleva a ninguna parte). Volver a ejecutar `scripts/web/capturar.mjs` y `capturar-portada.mjs`.
- [x] ~~**La ACS de la rama `curriculo-andalucia`**~~ (hecho el 3-11-2026 en esa rama): su contexto para la IA (`acsParaIA`) y los prompts de `acsIA.ts` pasan sus textos por `textoLibreParaIA` y no envían `categorias` (prueba en `acsProgramar.test.ts`).

- **Abogado de protección de datos** (ya no imprescindible: con la clave del docente, AulaPro no es encargado del tratamiento de lo que va a la IA). Sigue siendo recomendable una consulta corta sobre:
  - «Evaluar por foto» y la Ley de IA de la UE: la IA que evalúa resultados de aprendizaje está en la lista de alto riesgo del ámbito educativo. Comprobar también el calendario de obligaciones vigente.
  - La lectura de la cláusula «solo servicios de pago» de Google para una app en la que cada docente pone su propia clave.
- **Verificación de Google** de la aplicación OAuth (Drive): pendiente (`docs/APP_WEB.md`).
- **Las cláusulas nuevas del 1-11-2026** (condiciones de venta y de uso: datos y alumnado, IA, servicios de terceros y limitación de responsabilidad; privacidad: papel de cada uno ante el RGPD, base legal y plazo de los datos de compra): las redactó Claude a partir del código y no sustituyen a un abogado. Ninguna cláusula puede excluir la responsabilidad que la ley no permite excluir (dolo, culpa grave, derechos de consumidores), y así lo dicen.
- **Ley de IA de la UE y «Evaluar por foto»** (además de lo de arriba): si se considera que no es de alto riesgo porque solo prepara una evaluación que decide el docente (artículo 6.3), la ley pide documentar esa valoración y registrar el sistema en la base de datos de la UE (artículos 6.4 y 49.2). Y el artículo 50 (transparencia de lo que genera una IA) puede aplicarse a las fichas y los documentos generados. Confirmar con el abogado qué obliga y desde cuándo.
- **Editor verificado de Microsoft** (Microsoft Cloud Partner Program): sin él, las cuentas de centros pueden necesitar la aprobación de su administrador para OneDrive.
- **Condiciones de Google para Gemini**: confirmar en la página vigente las dos cláusulas sobre el Espacio Económico Europeo (uso de datos en la cuota gratuita y «solo servicios de pago» para apps), en las que se apoya la decisión de usar la clave gratuita del docente. Desde la sesión de Claude no se pudo abrir la página oficial; el dueño las tiene citadas tal cual (31-10-2026).

## 6. Calidad de la IA sin probar con datos reales

- Comprensión lectora y lectura fácil: sin puntuar con una IA real (`docs/FICHAS.md`, punto 2 quater).
- Informe del orientador: probar con un informe real anonimizado, en PDF y en Word (`docs/PTAL.md`).
- Lectura de PDF en el navegador: probar con informes y programaciones reales. Hay que ver que el texto sale en orden y que los escaneados se detectan.

## 7. Pendientes conocidos que no impiden vender

- La pantalla del portátil del vídeo de la portada enseña la versión 2.8.0 (`web/DISENO.md`, sección 47).
- La web todavía llama «Aula Live» y «Sala de alumnos» a lo que en la app es «Pizarra y herramientas» y «Actividades con móviles».
- «Actividades con móviles» no funciona en la versión web: un navegador no puede abrir un servidor en la wifi del aula.
- `docs/COMPARTIR.md` dice que faltan las capturas nuevas de «Trabajo compartido», pero `CLAUDE.md` dice que se rehicieron el 26-10-2026. Hay que comprobarlo y dejar uno de los dos bien.
- Textos de la pantalla antigua de «Trabajo compartido» que siguen en el diccionario (`src/i18n/core.ts` y `ca.ts`).
- ~~«Asistencia» y «Anotar actitud» buscan la clase que toca sin mirar el calendario escolar; «En clase» ya lo mira.~~ Hecho el 20-11-2026: todas las pantallas usan la regla de la clase activa, con calendario (`src/lib/claseActiva.ts`).
- Decisiones del dueño que dejaron las mejoras del 20-11-2026 (detalle en `CLAUDE.md`, «Mejoras del 20-11-2026»):
  - En un hueco, Asistencia y Anotar actitud abren la última clase usada hasta 10 minutos antes de la siguiente (antes, la siguiente de hoy).
  - Las fechas de las evaluaciones viven en el dispositivo y deciden en qué columna del cuaderno escribe un instrumento: ¿pasarlas al perfil para que valgan en todos los dispositivos?
  - Con evaluación continua, un instrumento usado en dos trimestres cuenta ahora como dos notas.
  - Las medias de Mis clases, el Inicio, el radar, los informes y el asistente son de todo el curso aunque se elija la media de las evaluaciones.
  - «No se dio» y «Poner fechas» solo miran las sesiones de su situación de aprendizaje: ¿avisar o correr también las de otras situaciones de la clase?
  - Al empezar curso nuevo, una rúbrica con criterios oficiales de un curso sigue a su grupo cuando sube al siguiente, sin avisar de los criterios.
  - Que las medias por competencias cuenten solo la última evaluación de cada instrumento, y si en una sesión de EF se puede evaluar a su clase con un instrumento que no es de ella.
  - ~~Con las 24 ventanas de la pizarra ocupadas, «Dar la clase» la abre sin plan y sin avisar: falta decidir qué decir.~~ Hecho el 25-11-2026: si ningún «Plan del día» le sirve, la pizarra dice que no caben más ventanas y pide cerrar una; el plan entra solo en ese hueco, sin cerrar nada del docente.
  - La Diana competencial se abre en la evaluación de hoy: quien ya tenía Dianas guardadas la ve vacía, con un enlace a la de «Curso».
  - Una clave de la IA que Google rechaza se guarda igual, y un modelo de rúbrica en versión de ESO no avisa si después se marca una clase de Primaria.
  - En una pantalla táctil, cada actividad nueva del cuaderno abre sola la lista de casillas grandes; y Ctrl+Z en una celda vacía deshace el último cambio común, sea cual sea.
  - ~~El editor del informe de seguimiento no tiene borrador automático, y una frase quitada vuelve con «Actualizar los datos».~~ Hecho el 25-11-2026: el editor guarda una copia por alumno y evaluación con `useBorrador` (el panel ofrece «Continuar» o «Descartar»; guardar y «Cancelar» la borran), y cada frase lleva su regla y la hoja recuerda las quitadas (`quitadas`), que «Actualizar los datos» ya no vuelve a poner. Tras la revisión del arreglo: una frase dejada vacía cuenta como quitada, una quitada ya no ocupa el hueco del tope (`componerSeguimiento` recibe `quitadas`), las frases de un informe anterior al arreglo toman su regla por su origen al abrirlo con «Editar» (`conSusReglas`), la copia lleva la huella del informe del que salió y no se ofrece si este cambió después (`huellaDeInforme`), e Informes borra al entrar las copias de alumnos eliminados y las que ya no sirven (`copiasSobrantes`, `listarBorradores`).
  - Conviene leer los modelos de rúbricas y escalas (`src/lib/modelosInstrumentos.ts`), sobre todo en catalán.
  - Web (23-11-2026, `web/DISENO.md`, sección 54): en la portada siguen «25 informes competenciales» y la descripción para Google dice que AulaPro «prepara con IA… informes y fichas», las dos ciertas pero ya no toda la verdad; y conviene leer en catalán y en inglés las frases nuevas de la portada y de la demo.
- Vídeos de ayuda (23-11-2026): los 19 se rehicieron con la app al día y la voz que eligió el dueño, gratuita y generada en el equipo (Chatterbox multilingüe; `CLAUDE.md`, «Vídeos de ayuda»). Conviene que el dueño escuche los 19: la comprobación con Whisper quita el «eh» del final y las palabras de propina, pero no oye un sonido raro pegado a una palabra ni sabe si «AulaPro» suena bien (Whisper la entiende como «Aula Pro» o «habla Pro»). Una frase que no guste se rehace sola con `voces.py --frase N <id>` y se vuelve a grabar su vídeo.
  - Detalles vistos al revisarlos, sin arreglar: en «Pizarra y herramientas» la frase dice que se dibuja y se cambia el fondo, pero solo se abre la paleta; en «Recursos» no llega a verse el solucionario; en «Dianas y escalas» la diana de la tarjeta es muy pequeña y al cerrar sin guardar sale la franja «Te quedó una diana sin guardar»; en «Informes» el alumno de ejemplo no tiene asistencia en esa evaluación; durante la grabación de AI Studio («Clave de la IA») no hay subtítulo; y en algunos el subtítulo salta arriba y abajo dentro de la misma escena.
- ~~Textos de la app vistos al poner al día los vídeos: el panel de la IA pone de ejemplo «12 Marta» (un nombre de persona en pantalla, regla 7); el aviso de la clave en «Nueva situación de aprendizaje» dice que se configura en Configuración, cuando «Configurar la IA» ya abre una ventana encima.~~ Hecho el 25-11-2026: el panel recomienda el número de lista con solo el nombre de pila o con las iniciales («12 M. P.»), sin nombre de ejemplo, en los tres idiomas y en el manual del asistente; ningún aviso de la clave manda ya a Configuración (situaciones de aprendizaje, horario, distribución de aula, evaluar por foto y los botones apagados de Sesiones, Actividades y pizarra de circuitos de EF, crear una situación desde sesiones e importar material), y donde solo había un botón apagado hay ahora el aviso con «Configurar la IA», que abre la ventana de la clave; al ponerla, esas pantallas se vuelven a pintar (`useHayClaveIA`). Lo vigila `components/ui/AiKeyNotice.pantallas.test.tsx`. El error de `callGemini` sin clave, que sale como aviso en las pantallas que no apagan su botón de IA sin clave (como «Redactar descriptores con IA» de la Diana), ya no manda a Configuración: abre la ventana de la clave encima de la pantalla (`abrirClaveIA`) y dice que se ponga ahí; la prueba mira también los `.ts`.
- ~~La diana de ejemplo de `demoData.ts` no tiene clase ni categoría del cuaderno, así que sus evaluaciones no llegan al cuaderno; y en «Trabajo compartido» las rúbricas de ejemplo cuentan 0 porque no llevan clase.~~ Hecho el 25-11-2026: las tres rúbricas y la diana de ejemplo llevan sus clases (la principal y `otras_clases`) y la categoría del cuaderno de cada una (`USO` y `destinoDe` en `src/lib/demoData.ts`), y sus evaluaciones tienen columna y nota en el cuaderno de su clase, hechas como las hace `routeToNotebook` (`destinosDe`, `columnaDeEvaluacion`); prueba en `src/lib/demoData.test.ts`. El cuaderno de ejemplo tiene ahora más columnas: las capturas de la web y los vídeos que lo enseñan cambian al rehacerlos.
- ~~Al eliminar una clase no se van sus bloques del horario ni su distribución de aula (visto el 20-11-2026 al repasar «Deshacer»; ya era así).~~ Hecho el 25-11-2026: `deleteClass` (`hooks/useAppState.ts`) quita sus horas del horario semanal (los bloques sin clase se quedan), su distribución de aula y la Diana de su alumnado; «Deshacer» lo repone y la confirmación de Mis clases lo dice, junto con sus informes y sus anotaciones de actitud, que también se van.
- ~~Al pegar o importar notas, una cabecera hecha solo de números («1 2 3», las actividades numeradas) no se reconoce y se pega como la fila de un alumno (`CLAUDE.md`, «El cuaderno como una hoja de cálculo»).~~ Hecho el 25-11-2026: la regla automática no cambia (un título lleva letras o es una fecha); cuando la primera fila numera las actividades (enteros seguidos desde el 1, «1 2 3»), la vista previa de pegar ofrece sin marcar la casilla «La primera fila es la cabecera de mi hoja» y explica que, al marcarla, sus números serán los títulos de las columnas y no se pondrán como notas (`primeraFilaNumera` en `lib/pegarNotas.ts`); con unas notas normales en la primera fila («7 8», una sola columna) no sale, para no invitar a correr una fila a toda la clase. Al importar un archivo la casilla ya estaba en `ImportarNotas` y lleva la misma explicación, en el mismo caso. Pruebas en `pegarNotas.test.ts`, `Notebook.pegar.test.tsx` y `Notebook.importar.test.tsx`.
- PT y AL:
  - Faltan el formato oficial de Cataluña y el de Madrid.
  - Faltan los PDF de la normativa valenciana y catalana.
  - Faltan los modelos de informe trimestral (`docs/PTAL.md`, «Pendiente del dueño»).
- Sincronización con Drive y OneDrive: si dos dispositivos cambiaron lo mismo sin conexión, pregunta con cuál quedarse; todavía no junta elemento a elemento.
- Privacidad: un nombre que no está en la lista del alumnado (un familiar, un compañero) escrito a mano no se puede tapar solo. Se podría avisar en pantalla.
- La licencia anual tiene que estar lista antes del 16-4-2027, y la oferta de lanzamiento termina el 15-4-2027 (`docs/WEB.md`, apartado 5).
- Caché de los instaladores y versión en `/descargar`: solo importa si se vuelve a las apps nativas (`docs/WEB.md`).

- [ ] (4-11-2026) Volver a sacar la captura de la portada `web/sitio/assets/portada/rubrica.webp`: aún enseña el bloque «Evaluar trabajo con IA», apagado desde el 3-11-2026. Se hace con `scripts/web/capturar-portada.mjs`. La captura de la sección de IA (`assets/app/rubrica.webp`) ya se recortó sin ese bloque.


## 8. Juegos para la clase (tanda 1, 1-12-2026)

Seis juegos en Recursos › «Juegos para la clase» y en el botón del mando de Pizarra y herramientas: «Tirar de la cuerda» y «La recta numérica» (matemáticas), «Saltasílabas» (castellano), «Puzlabras» (castellano y valenciano, 1-12-2026, pedido por el dueño), «Monstruos glotones» (inglés) y «¡Al cajón!» (ciencias). Detalle de cada uno en `docs/JUEGOS.md`; el plan de los diez y lo que decide el dueño, en `docs/JUEGOS_DISENO.md`, apartado 13. Las pruebas comprueban la forma de los bancos (separación, tipo y tilde contra las reglas, cada tarjeta en su caja, notas de 15 palabras o menos, dibujos que existen, que los dos equipos reciban lo mismo sin repetir); **lo normativo solo lo puede dar por bueno una persona**, y ningún banco se ha enseñado aún a un docente del área.

**Lo que tiene que revisar un docente de cada área** (apartado 13.2), antes de dar cada juego por bueno:

- **Lengua castellana, un maestro o una maestra (Saltasílabas).** El banco de `src/lib/juegos/bancos/castellano/palabras.ts`: 150 dibujos de 1.º y 2.º (si las «sencillas» lo son de verdad: sin trabadas ni vocales juntas), 303 palabras de 3.º y 4.º (27 trampas, como examen, joven u orden, y 30 gigantes) y 271 de 5.º y 6.º (hiatos, diptongos con tilde, monosílabos y 36 gigantes). Sobre todo, que ninguna palabra escrita sin tilde sea otra palabra correcta (las piedras salen sin tildes): se quitaron 40 con un diccionario ortográfico el 1-12-2026, pero un diccionario no conoce todos los verbos. Y las reglas de una línea que salen tras un fallo. También el ritmo con alumnado real (900 y 800 ms por piedra, 1,5 s de vista previa, 5 s para la tilde).
- **Lengua castellana, un maestro o una maestra (Puzlabras).** El banco de `src/lib/juegos/bancos/puzle/es-p12.ts`, `es-p34.ts` y `es-p56.ts` (108, 163 y 163 palabras): que las gemelas de cada palabra (las propone el código por regla; se ven todas con su palabra en las pruebas o pidiéndolas a Claude) sean trampas razonables y ninguna forme otra respuesta válida para la pista; las 23 reglas de `reglas.ts` (tres textos cada una: sin la solución, con la forma buena de la pieza y con la palabra, para el repaso); las definiciones de 3.º a 6.º; y en 5.º y 6.º, la segmentación de prefijos y sufijos (solo transparente, sin interfijos), las glosas de `glosas.ts` (sobre todo «-ero» de oficio frente a «-ero» de lo que guarda algo: florero) y las compuestas, con la RAE en la mano. La revisión del 1-12-2026 ya corrigió lo que vieron cuatro revisores (malsonantes, hiatos que daban la palabra entera, definiciones, cortaúñas); queda mirar la lista de malsonantes (`MALSONANTES` en `puzlePiezas.ts`) y si las gemelas nuevas de las trabadas (pla y pal, car y cra, bot y bo) son las que se equivocan de verdad en 2.º.
- **Inglés, un docente (Monstruos glotones).** El banco de `src/lib/juegos/bancos/ingles/` (851 cosas en 19 menús, inglés británico): las trampas (fish y sheep como plurales iguales, news y advice incontables, hour, uniform, one-way, X-ray con a / an), el adjetivo con preposición de 1.º y 2.º de ESO (rehecho en nivel A2), los verbos que admiten -ing y to cambiando el significado (stop, remember, forget, try), MAKE, DO o TAKE y SAY o TELL, la pronunciación de -ed (que solo sale con voz inglesa en el navegador) y las reglas y notas en castellano y en catalán. Y si en 1.º y 2.º, sin voz, el sonido inicial se puede jugar sabiendo solo las palabras que se enseñan en clase.
- **Ciencias, un docente (¡Al cajón!).** El banco de `src/lib/juegos/bancos/ciencias/` (384 ejemplares en 20 colecciones, en castellano): la caja de cada tarjeta en cada criterio, las doradas y sus notas (el murciélago, el pingüino, la miel…), lo que se dejó fuera por discutible (el tiburón en «¿Cómo nace?», la salamandra común, el tomate, la leche como mezcla, la boca como aparato, los contrafuertes) y las tarjetas de ESO (seis palabras como mucho). Y el ritmo de 1.º y 2.º (una tarjeta cada 3,5 s, tres en el aire), el que más puede cambiar. Desde el 1-12-2026 el banco va también en valenciano (abajo, «Valenciano»).
- **Matemáticas, un maestro y un profesor (cuerda y recta).** Los rangos de cada tramo de las dos (`docs/PIZARRA.md`, «Tirar de la cuerda», y `docs/JUEGOS.md`, «La recta numérica»).
- **Valenciano, un docente.** Además de Puzlabras (abajo), el diccionario de dibujos (`src/lib/juegos/dibujos.ts`) tiene cinco palabras marcadas como dudosas (mussol, llimó, catxerulo, peluix, corda) que no se usan hasta que alguien las revise contra el DNV. **Y el banco de Ciencias en valenciano** (1-12-2026, petición del dueño; `src/lib/juegos/bancos/ciencias/valencia-*.ts`, 784 textos): los nombres de los 384 ejemplares, las colecciones, los criterios y sus reglas, las cajas y sus rasgos y las notas de las 134 doradas, contra el DNV y la GNV y la terminología de los libros de texto valencianos de Primaria y ESO (formas valencianas preferentes: naix, ix, xicotet, huit, mamífer, ovípar, llangardaix, carrasca, creïlla, safanòria, saltamartí, alacrà). Revisado el 1-12-2026 por dos revisores (norma de la AVL y terminología científica): ~~los dos ejemplares dudosos~~ («Mussol» se da por bueno en Primaria y el peluche es «Ninot de peluix»; en `dibujos.ts` siguen dudosas), y se cambiaron «Llagosta» por «Saltamartí», «Pedra tosca» por «Pumicita (pedra tosca)», «Fardatxo» por «Llangardaix», «Escorpí» por «Alacrà» y «el vessant» por «la vessant»; ~~«Paleta», «Porquet de Sant Antoni», «Cogombre de mar», «Anemone de mar», «Llevat de forner», «Gres», «no-metall» con guion, «el corrent», «el mar Cantàbric» y «la mar Roja», y Miño, Tajo y Duero~~ se dan por buenos. Queda que lo lea un docente de valenciano en el aula. **Pendiente de decisión del dueño:** con la app en catalán, el profesorado de Cataluña recibe de partida las tarjetas en valenciano (no hay «Català» aparte; se podría mirar la comunidad del perfil). La voz catalana del navegador no se ha probado en un dispositivo con voces.
- **Valenciano, un docente (Puzlabras).** El banco de `src/lib/juegos/bancos/puzle/va-p12.ts`, `va-p34.ts` y `va-p56.ts` (101, 151 y 100 palabras): la separación silábica de cada palabra contra la GNV (la comprueba `src/lib/juegos/silabesVa.ts`, con una prueba por regla, pero el banco manda), las gemelas de corte (ta-rra, ba-ssa, co-txe, me-tge, tan-ya, ul-le), las reglas de `reglas.ts` y las definiciones de 3.º a 6.º contra el DNV. Las palabras dudosas no están, y «Prefixos i sufixos» se hará después de esta revisión. El 1-12-2026 un revisor de valenciano ya pidió y se hizo: «Grups consonàntics i síl·labes inverses» en vez de «trabades» (castellanismo), guion en vez del punt volat entre piezas, «Hi posa», los textos de qu, gu y gü, «xocolate», «Nombre» y las definiciones de guineu, quadrat, mitjó, timbre, aula, escola, tornavís y raïm. Queda: el nombre «Trencaparaules» (o «Encaixaparaules») y si «Equip vermell» de la cabecera común debería ser «Equip roig» en todos los juegos.
- **Un hablante de catalán y uno de inglés**: los textos de las pantallas de los seis juegos (`src/i18n/tanda/juegos*.ts`).

**Lo que tiene que decidir o confirmar el dueño:**

1. Las decisiones de partida del apartado 13 de `docs/JUEGOS_DISENO.md`, tomadas así hasta que diga otra cosa: cada juego sale con los tramos que tienen banco (Saltasílabas, sin ESO: en la galería los tramos de ESO salen tachados y en los ajustes, «Próximamente en este tramo»); inglés británico; Ciencias en castellano y, desde el 1-12-2026 (decisión del dueño), también en valenciano; el Turbo fallado de Saltasílabas da 0 en Primaria (restará una orilla en ESO, cuando llegue) y el Desafío de «¡Al cajón!» está encendido desde 3.º y se puede apagar.
2. Saltasílabas cambia una regla de la especificación (apartado 3): la primera piedra queda fijada cuando el personaje salta desde la orilla, no al empezar la carrera, para que una llana de dos sílabas se pueda marcar sin prisas. Si se prefiere la regla de antes, se deshace en `fijada` de `src/lib/juegos/saltasilabas.ts`.
3. «¡Al cajón!»: si la ronda acaba con la tarjeta del Desafío en el aire, solo cuenta para quien la mandó si el rival la había cogido con el dedo; si caía sin tocar, para nadie. Y una tarjeta sujeta con el dedo sigue cayendo a los 2,5 s.
4. «Monstruos glotones»: cuatro menús por tramo de ESO (la especificación decía tres), el antojo no se lee solo con dos equipos (se pisarían las voces) y cada intrusa resta 1 (la especificación propone −2 si en clase compensa meterlo todo). Con un jugador automático el marcador se abre mucho (de 92 a 144 puntos): mirarlo en una clase de verdad antes de tocar los puntos.
5. El pistolero de la tercera hoja de personajes sigue fuera (lleva un arma de fuego): confirmar.
6. Las mejoras de matemáticas 4 a 11 del apartado 11 no se han hecho; la 4 (puntos por precisión en la recta) y la 7 («Último tirón» en la cuerda) cambian reglas y necesitan su visto bueno.
7. Los dibujos: cada juego tiene su tabla de huecos de imagen en `docs/JUEGOS.md` (portada, fondos, trofeo…). Sin ellos se pinta la versión de código.
8. «Puzlabras» (apartado 15.16 de `docs/JUEGOS_DISENO.md`): el nombre en valenciano, «Trencaparaules» (o «El trencaclosques de les paraules»); que salga en Lengua castellana y en Valenciano, con tres juegos previstos en Lengua castellana; el alcance de la primera versión (Primaria entera en las dos lenguas, el 5.º y 6.º de valenciano solo de sílabas, ESO próximamente); ~~que la palabra montada por el código tras tres fallos cuente, sin ★ y cortando el combo; que «Bordes que ayudan» siga encendido de partida en 1.º y 2.º~~ (revisión del 1-12-2026: con dos equipos, lo montado tras el modelado ya no suma, el bloqueo crece con cada fallo, la regla del segundo fallo no dice la palabra entera, el brillo solo sale tras el modelado y para la primera pieza, «Saltar palabra» pasó a la franja del centro y «Bordes que ayudan» va apagado de partida y solo endereza el borde izquierdo de la primera pieza; el dueño decide si le parece bien así o prefiere que la palabra tras el modelado valga medio hueco); el título del final, «¡Gana Equipo rojo!» (sin artículo con los nombres de partida, como «¡Al cajón!»); y quién revisa los bancos. Cambios sobre la especificación, para su visto bueno: «Síl·labes directes» en valenciano tiene 31 palabras y no 45 (no hay más dibujos que cumplan la regla de 1.º), y las otras 70 de 1.º y 2.º son de «Grups consonàntics i síl·labes inverses» (con las mixtas); las palabras con hue- no tienen gemela de h; la voz dice la palabra entera al acertar, no pieza a pieza (una sílaba sola suena mal con la voz del navegador); y en la última sílaba no hay gemelas que cambien a, o y e (darían el femenino de la palabra).

**Lo que el dueño debería probar en una clase o con sus dispositivos** (todo se ha jugado entero con dos dedos a la vez simulados en Chromium, en 1920 x 1080, 1024 x 768 y 390 x 844 cara a cara, pero nunca con dedos reales):

- Una partida de cada juego en la pantalla digital del aula con dos alumnos tocando a la vez, y en una tableta y un móvil cara a cara.
- Safari en el iPad y el iPhone: los juegos usan unidades de contenedor (`cqh`, `cqw`), de Safari 16 en adelante, y el sonido con el interruptor de silencio.
- Una voz inglesa real en el navegador para el menú de -ed de «Monstruos glotones» y la lectura en voz alta de los cinco.
- En el móvil cara a cara: la letra del plato de «Monstruos glotones» en ESO (palabras largas a unos 11 a 13 px) y el personaje de Saltasílabas, que queda pequeño. Con «reducir movimiento», la caída al agua de Saltasílabas apenas se ve.
- En Windows 10, algunos emojis de «¡Al cajón!» (🪲, 🪳) pueden salir en blanco y negro.
