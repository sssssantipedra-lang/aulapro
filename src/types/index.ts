export interface User {
  id: string;
  email: string;
  full_name: string;
  school: string;
  subject: string;
  initials?: string;
  /** Comunidad autónoma del perfil; ausente si todavía no la ha elegido. */
  community?: import('../lib/curriculum/comunidades').ComunidadId;
  /** Provincia del perfil, donde el calendario escolar es de cada provincia (Andalucía). */
  provincia?: import('../lib/provincias').ProvinciaId;
  /** Especialidades de PT y AL del perfil; vacía si no es especialista. */
  especialidades?: import('./apoyo').Especialidad[];
  /** De aula, de PT y AL o de EF (ver `lib/tipoDocente.ts`). */
  tipo?: import('../lib/tipoDocente').TipoDocente;
  /** EF: si además es tutor o tutora de uno de sus grupos. */
  tutor?: boolean;
}

export interface Class {
  id: string;
  name: string;
  /**
   * Asignatura principal. Se mantiene siempre igual a `subjects[0]` para que
   * todo lo escrito antes de que existieran varias asignaturas siga leyendo
   * algo con sentido.
   */
  subject: string;
  /**
   * Todas las asignaturas que este docente da a este grupo. En primaria lo
   * normal es que sean varias: un mismo 5ºA con Mates, Lengua, Sociales…
   * Nunca está vacío: `normalizeClass()` garantiza al menos una.
   */
  subjects: string[];
  /**
   * Etapa y curso de la clase, para saber qué currículo oficial le toca (ver
   * `lib/curriculum`). Ausentes hasta que el docente los indica: una clase
   * anterior a esto sigue funcionando, y se le piden la primera vez que se
   * genera una situación de aprendizaje.
   */
  etapa?: import('../lib/curriculum').Etapa;
  curso?: number;
  /**
   * Solo en Matemáticas de 4º de ESO: el decreto estatal separa la materia en
   * dos opciones con criterios y saberes propios.
   */
  opcionMatematicas?: 'A' | 'B';
  /**
   * La materia oficial de cada asignatura de la clase, por el nombre que el
   * docente le puso («Mates» → «Matemáticas»). `null` quiere decir que el
   * docente decidió no emparejarla y trabajarla en modo libre; que falte la
   * asignatura quiere decir que aún no se ha decidido. Un valor que ya no
   * existe en el currículo de su comunidad (porque la cambió) se ignora.
   */
  materiasOficiales?: Record<string, string | null>;
  /** Es el grupo del que este docente es tutor. */
  isTutoria?: boolean;
  room: string;
  color: string;
  /**
   * Docente al que pertenece la lista de alumnos (id de su perfil).
   *
   * Al sincronizar con un compañero, su versión de la clase y de los alumnos
   * gana siempre, en cualquier modo de fusión. Sin esto, el último en
   * conectarse machacaba el trabajo del otro. Ausente en las clases creadas
   * antes de que existiera la sincronización por dueño.
   */
  owner?: string;
  /** Nombre del dueño, solo para poder decirlo en la interfaz. */
  owner_name?: string;
}

/**
 * Completa una clase que venga del formato antiguo (una sola asignatura) o de
 * una copia de seguridad vieja. Se aplica al cargar, así que el resto del
 * código puede dar por hecho que `subjects` existe y tiene al menos un valor.
 */
export function normalizeClass(c: Class): Class {
  const list = Array.isArray(c.subjects) && c.subjects.length > 0
    ? c.subjects.filter(s => typeof s === 'string' && s.trim() !== '')
    : [];
  const subjects = list.length > 0 ? list : [c.subject || 'Sin asignatura'];
  return { ...c, subjects, subject: subjects[0] };
}

export interface Alert {
  id: string;
  text: string;
  level: 'info' | 'warn' | 'danger';
}

export interface Student {
  id: string;
  class_id: string;
  name: string;
  email: string;
  photo: string | null;
  alerts: Alert[];
  notes: string;
  /** Docente dueño de la ficha. Ver `Class.owner`. */
  owner?: string;
}

export interface ScheduleBlock {
  id: string;
  day: number;
  time_start: string;
  time_end: string;
  subject: string;
  room: string;
  class_id: string;
  color: string;
}

export interface CalEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  type: 'deadline' | 'meeting' | 'event';
  urgency: 'alta' | 'media' | 'baja';
  color: string;
  desc: string;
  /**
   * La clase a la que afecta (un examen, una entrega, una salida), si es de una sola (20-11-2026). Opcional: un
   * claustro o un festivo no son de ninguna. Si la clase ya no existe, el evento se queda sin ella, sin romperse.
   */
  classId?: string;
}

export interface Task {
  id: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
}

/* ── Cuaderno de calificaciones ── */
export interface GradeCategory {
  id: string;
  class_id: string;
  name: string;
  weight: number; // porcentaje 0-100
  /**
   * Asignatura a la que pertenece dentro de la clase. Ausente en las
   * categorías creadas antes de que una clase pudiera tener varias: se
   * entienden como de la asignatura principal.
   *
   * Los pesos suman 100% *por asignatura*, no por clase.
   */
  subject?: string;
}

export interface GradeItem {
  id: string;
  class_id: string;
  category_id: string;
  name: string;
  date: string;
  /**
   * Lo que cuenta esta nota dentro de su categoría, en % (25-10-2026). Ausente = cuenta igual que las
   * demás de la categoría, como siempre. Ver `lib/ponderacion.ts`.
   */
  weight?: number;
}

/** notas[itemId][studentId] = nota 0-10 (null = sin calificar) */
export type GradeMap = Record<string, Record<string, number | null>>;

export interface RubricDescriptors {
  1: string;
  2: string;
  3: string;
  4: string;
}

/**
 * Un nivel de logro. `value` empieza en 1 y va subiendo; el más alto es el
 * mejor, y es el que sirve de tope para calcular la nota.
 */
export interface AchievementLevel {
  value: number;
  label: string;
}

/** Los cuatro de siempre. Se usan cuando el instrumento no define los suyos. */
export const DEFAULT_LEVELS: AchievementLevel[] = [
  { value: 1, label: 'Insuficiente' },
  { value: 2, label: 'Suficiente' },
  { value: 3, label: 'Bien' },
  { value: 4, label: 'Excelente' },
];

const DEFAULT_LEVELS_CA: AchievementLevel[] = [
  { value: 1, label: 'Insuficient' },
  { value: 2, label: 'Suficient' },
  { value: 3, label: 'Notable' },
  { value: 4, label: 'Excel·lent' },
];

const DEFAULT_LEVELS_EN: AchievementLevel[] = [
  { value: 1, label: 'Below expectations' },
  { value: 2, label: 'Approaching expectations' },
  { value: 3, label: 'Meeting expectations' },
  { value: 4, label: 'Exceeding expectations' },
];

/**
 * Niveles de partida para un instrumento nuevo, en el idioma en que se está
 * trabajando. Las etiquetas son datos del instrumento, no interfaz: se guardan
 * tal cual se crean y luego el docente puede reescribirlas, así que se eligen
 * aquí una sola vez en vez de traducirse al pintarlas.
 */
export function defaultLevels(lang: 'es' | 'en' | 'ca'): AchievementLevel[] {
  return lang === 'en' ? DEFAULT_LEVELS_EN : lang === 'ca' ? DEFAULT_LEVELS_CA : DEFAULT_LEVELS;
}

/**
 * Niveles de un instrumento. Los creados antes de que se pudieran configurar
 * no llevan ninguno, así que se entienden como los cuatro clásicos.
 */
export function levelsOf(inst: { levels?: AchievementLevel[] } | null | undefined): AchievementLevel[] {
  return inst?.levels?.length ? inst.levels : DEFAULT_LEVELS;
}

/**
 * Color de un nivel.
 *
 * Con cuatro niveles devuelve exactamente los colores de siempre, que es lo
 * que los docentes ya reconocen. Con otro número recorre el mismo camino
 * rojo → verde repartiendo el tono, para que «más a la derecha» siga
 * significando «mejor» sea cual sea el número de niveles.
 */
export function levelColor(value: number, total: number): string {
  const CLASSIC = ['#dc2626', '#d97706', '#2563eb', '#16a34a'];
  if (total === 4) return CLASSIC[Math.min(3, Math.max(0, value - 1))];
  if (total <= 1) return CLASSIC[3];
  const t = (Math.min(total, Math.max(1, value)) - 1) / (total - 1);
  const hue = Math.round(0 + t * 140);          // 0 rojo → 140 verde
  const sat = 70 - Math.round(t * 12);
  const light = 42 + Math.round(t * 4);
  return `hsl(${hue}, ${sat}%, ${light}%)`;
}

/**
 * Nota sobre 10 a partir de los niveles marcados.
 *
 * El tope lo pone el nivel más alto del instrumento, no un 4 fijo: con seis
 * niveles, un 6 es la nota máxima. `weights` es opcional (las rúbricas no
 * ponderan sus criterios; las dianas sí).
 */
export function gradeFromLevels(
  scores: Record<string, number>,
  ids: string[],
  levels: AchievementLevel[],
  weights?: Record<string, number>,
): number | null {
  const max = Math.max(...levels.map(l => l.value));
  if (!Number.isFinite(max) || max <= 0) return null;

  let sum = 0, weight = 0;
  for (const id of ids) {
    const v = scores[id];
    if (typeof v !== 'number' || v <= 0) continue;
    const w = weights?.[id] && weights[id] > 0 ? weights[id] : 1;
    sum += (v / max) * w;
    weight += w;
  }
  if (weight === 0) return null;
  return Math.round((sum / weight) * 10 * 10) / 10;
}

/**
 * Nota por competencia, a partir de los criterios de una rúbrica o los ítems
 * de una diana: a efectos de esta cuenta son lo mismo, algo con un id, una
 * nota puesta y (a veces) una lista de competencias.
 *
 * Un criterio o ítem puede evaluar varias competencias a la vez (o ninguna,
 * si el instrumento es de los de siempre y no las trae). La nota de cada
 * competencia es la media de los que la mencionan, en la escala 1-4 de
 * siempre: lo único que hoy trae `competencies` es lo generado por IA —una
 * Situación de Aprendizaje, o el generador propio de Rúbricas y Dianas— y
 * eso usa siempre los cuatro niveles clásicos.
 *
 * Devuelve `undefined` —no un objeto vacío— cuando nada tiene competencias,
 * para no ensuciar con un campo inútil las evaluaciones de siempre.
 */
export function competencyScoresFor(
  items: { id: string; competencies?: string[] }[],
  scores: Record<string, number>,
): Record<string, number> | undefined {
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};

  for (const it of items) {
    const v = scores[it.id];
    if (typeof v !== 'number' || v <= 0 || !it.competencies?.length) continue;
    for (const code of it.competencies) {
      sums[code] = (sums[code] ?? 0) + v;
      counts[code] = (counts[code] ?? 0) + 1;
    }
  }

  const codes = Object.keys(counts);
  if (codes.length === 0) return undefined;

  const out: Record<string, number> = {};
  for (const code of codes) out[code] = Math.round((sums[code] / counts[code]) * 10) / 10;
  return out;
}

/**
 * Un criterio de evaluación oficial: la materia (`CurriculumEntry.id` del
 * currículo de la clase) y su código («2.1»). Es lo que une un criterio de
 * rúbrica o un ítem de diana con la evaluación por competencias específicas
 * (ver `lib/curriculum/evaluacionPorCriterios.ts`).
 */
export interface OfficialCriterionRef {
  materia: string;
  codigo: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  /**
   * Descripción de cada nivel, indexada por su `value`. Es un mapa abierto y
   * no una forma fija de cuatro claves, porque el docente puede definir
   * cuantos niveles quiera.
   */
  descriptors: Record<number, string>;
  /**
   * Competencias clave LOMLOE que evalúa este criterio (códigos de
   * `LOMLOE_COMPETENCES`: CCL, CP, STEM…). Las pone la IA (al generar, con
   * «Marcar con IA» o desde una Situación de Aprendizaje) y el docente las
   * cambia en el editor. Ausente en rúbricas antiguas hechas a mano.
   */
  competencies?: string[];
  /**
   * Criterios de evaluación oficiales que evalúa, de una o varias materias.
   * Su nota se apunta en todos ellos al evaluar (`officialCriteriaScoresFor`),
   * además de ir a la asignatura del cuaderno, como siempre.
   */
  officialCriteria?: OfficialCriterionRef[];
}

/**
 * A dónde va la nota que sale de evaluar con una rúbrica o una diana.
 *
 * Los instrumentos siguen siendo globales —se ven todos juntos— pero cada uno
 * declara a qué clase y asignatura pertenece y en qué categoría del cuaderno
 * cae su nota. Sin estos datos el instrumento funciona como siempre: la
 * evaluación se guarda en el Historial y no toca el cuaderno.
 */
export interface GradeTarget {
  class_id?: string;
  subject?: string;
  /** Categoría del cuaderno (Exámenes, Trabajos…) donde vive su columna. */
  category_id?: string;
  /**
   * Otras clases en las que se usa el mismo instrumento (19-10-2026, petición
   * del dueño: «la misma rúbrica sirve para dos o tres clases»), cada una con
   * su asignatura y su categoría del cuaderno y, por tanto, su propia
   * columna. La clase de arriba es la primera; ver `lib/objetivos.ts`.
   */
  otras_clases?: ClassTarget[];
  /**
   * Situaciones interdisciplinares (25-10-2026): las áreas de la clase principal
   * en las que puntúa el instrumento, cada una con su categoría del cuaderno y
   * su materia oficial. Ausente o de una sola área = como siempre. Ver
   * `destinosDe` en `lib/objetivos.ts`.
   */
  areas?: AreaTarget[];
  /** Con varias áreas: la misma nota en cada columna, o la de los criterios de cada área. */
  modo_areas?: 'misma' | 'criterio';
}

/** Un área en la que puntúa un instrumento de una situación interdisciplinar. */
export interface AreaTarget {
  subject: string;
  category_id?: string;
  /** Id de la materia oficial (`OfficialCriterionRef.materia`), para repartir por criterios. */
  materia?: string;
}

/** Una clase de un instrumento: dónde cae su nota en el cuaderno de esa clase. */
export interface ClassTarget {
  class_id: string;
  subject?: string;
  category_id?: string;
}

/**
 * Columna del cuaderno que corresponde a un instrumento.
 *
 * Se deriva del id en vez de guardarse aparte: así no hay dos fuentes de
 * verdad y evaluar a varios alumnos seguidos no puede crear dos columnas
 * para la misma rúbrica. Al ser fija, volver a evaluar a un alumno
 * sobrescribe su nota anterior.
 */
export function gradeItemIdFor(instrumentId: string, classId?: string): string {
  // La primera clase conserva el id de siempre, para no duplicar columnas de lo ya creado
  return classId ? `gi-${instrumentId}-${classId}` : 'gi-' + instrumentId;
}

export interface Rubric extends GradeTarget {
  id: string;
  name: string;
  context?: string;
  criteria: RubricCriterion[];
  /** Niveles de logro propios. Ausente = los cuatro clásicos. */
  levels?: AchievementLevel[];
}

export interface Evaluation {
  id: string;
  rubric_id: string;
  rubric_name: string;
  student_id: string;
  student_name: string;
  class_id: string;
  date: string;
  scores: Record<string, number>;
  notes: string;
  /** Instrumento usado. Ausente = rúbrica (evaluaciones anteriores). */
  instrument?: 'rubric' | 'diana';
  /** Nota sobre 10 calculada a partir de los niveles de logro. */
  grade?: number;
  /**
   * Nivel más alto de la escala con la que se evaluó.
   *
   * Se guarda aquí y no se deduce del instrumento porque su escala puede
   * cambiar después: sin esto, añadir un nivel a una rúbrica alteraría cómo
   * se leen las evaluaciones ya hechas. Ausente = los cuatro de siempre.
   */
  max_level?: number;
  /**
   * Nota por competencia clave LOMLOE, calculada con `competencyScoresFor` en
   * el momento de guardar. Solo la traen las evaluaciones con un instrumento
   * que etiqueta sus criterios o ítems con competencias clave. Se congela aquí, como `rubric_name`: si la rúbrica
   * cambia después, esta evaluación sigue contando lo que contó entonces.
   */
  competencyScores?: Record<string, number>;
  /**
   * Nota sobre 10 por criterio de evaluación oficial («materia|2.1»), calculada
   * con `officialCriteriaScoresFor` al guardar y congelada aquí por la misma
   * razón que `competencyScores`. Solo la traen las evaluaciones con un
   * instrumento cuyos criterios o ítems llevan `officialCriteria`.
   */
  officialCriteriaScores?: Record<string, number>;
}

/* ── Diana de evaluación (instrumento con niveles de logro) ── */
export interface DianaItem {
  id: string;
  name: string;
  /** Peso relativo del ítem en la nota final. 1 = peso normal. */
  weight: number;
  /** Descripción de cada nivel, indexada por su `value`. Ver `RubricCriterion`. */
  descriptors?: Record<number, string>;
  /** Competencias LOMLOE que evalúa. Ver `RubricCriterion.competencies`. */
  competencies?: string[];
  /** Criterios de evaluación oficiales que evalúa. Ver `RubricCriterion.officialCriteria`. */
  officialCriteria?: OfficialCriterionRef[];
}

export interface EvalDiana extends GradeTarget {
  id: string;
  name: string;
  context?: string;
  /**
   * `registro`: una escala de registro (19-10-2026): conceptos que se valoran
   * con un pulgar arriba (bien hecho) o abajo (mejorable). Vive con las dianas
   * (mismo guardado, mismas clases y cuaderno), pero tiene su propia pantalla
   * y su propia cuenta; ver `lib/registro.ts`. Ausente = una diana de siempre.
   */
  tipo?: 'diana' | 'registro';
  items: DianaItem[];
  /** Niveles de logro propios. Ausente = los cuatro clásicos. */
  levels?: AchievementLevel[];
}

export interface DianaScore {
  ds1: number; ds2: number; ds3: number;
  ds4: number; ds5: number; ds6: number;
}

export interface DianaDescriptors {
  [key: string]: string;
}

/** Los niveles y los descriptores de una Diana competencial, y el día en que se guardó. */
export interface DianaGuardada {
  scores: Record<string, number>;
  descriptors: Record<string, string>;
  updated: string;
}

/**
 * Diana competencial guardada de un alumno. Lo de arriba es la de todo el curso (la única que había hasta el
 * 20-11-2026); desde entonces cada evaluación tiene además la suya, por su clave («2026-1», la de `claveDe`
 * en `lib/periodos.ts`). Se leen y se guardan con `lib/dianaGuardada.ts`.
 */
export interface DianaProfile extends DianaGuardada {
  porEvaluacion?: Record<string, DianaGuardada>;
}

/* ── Asistencia ── */
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'justified';

/** asistencia[claseId][fecha ISO][alumnoId] = estado */
export type AttendanceMap = Record<string, Record<string, Record<string, AttendanceStatus>>>;

/* ── Autoevaluaciones de la Sala de alumnos ── */

/**
 * Lo que respondieron los alumnos desde su móvil en una sesión.
 *
 * Se guarda siempre, en cuanto hay respuestas: antes vivía solo en la memoria
 * del servidor de la sala y se perdía al cerrarla. Que pase o no al Historial
 * es una decisión posterior del docente, porque una autoevaluación no es una
 * calificación suya y puede querer descartarla.
 */
export interface SelfAssessmentSession {
  id: string;
  /** Instante en que se guardó. Para el día usar `date`. */
  at: string;
  date: string;
  class_id: string;
  class_name: string;
  /** Rúbrica o diana de la que salió, si aún existe. */
  source_id?: string;
  title: string;
  /** Ítems evaluados, con el nombre congelado por si luego se editan. */
  items: { id: string; name: string }[];
  rows: {
    student_id: string | null;
    student_name: string;
    scores: Record<string, number>;
    grade: number | null;
  }[];
  /** Ya volcada al Historial. Se conserva para no duplicarla. */
  included?: boolean;
}

/* ── Informes competenciales ── */
export interface CompetencyReport {
  id: string;
  student_id: string;
  student_name: string;
  class_id: string;
  /** Periodo evaluado, por ejemplo «1ª evaluación». */
  period: string;
  date: string;
  text: string;
  /** Tabla de competencias clave con su valoración y un comentario; ausente en informes anteriores. `mal` solo lo traen los de la 2.18.17 (se lee como `mejorable`). */
  tabla?: { clave: string; valoracion: 'excelente' | 'bien' | 'mejorable' | 'mal'; comentario: string }[];
  /**
   * Quién redactó el texto (`text`): la IA (también cuando falta, los informes de antes), el docente a mano
   * o nadie todavía (`reglas`: un informe de seguimiento sin párrafo). De ello depende el pie del documento.
   */
  origen?: 'ia' | 'mano' | 'reglas';
  /** El docente lo ha corregido a mano: antes de volver a generarlo o de recalcularlo se le pregunta. */
  editado?: boolean;
  /** La hoja del informe de seguimiento para las familias, hecha con reglas y sin IA (`lib/informeSeguimiento.ts`). */
  seguimiento?: InformeSeguimiento;
  /**
   * `asignatura`: el informe de la asignatura (13-12-2026, `lib/informeAsignatura.ts`), un párrafo para la familia
   * por asignatura, sin competencias ni nota. Ausente: el competencial o el de seguimiento de siempre. Un alumno
   * puede tener los dos en la misma evaluación.
   */
  tipo?: 'asignatura';
  /** Los párrafos del informe de la asignatura, uno por asignatura; `text` va vacío. */
  asignaturas?: ParrafoDeAsignatura[];
}

/** El párrafo de una asignatura en el informe de la asignatura. */
export interface ParrafoDeAsignatura {
  asignatura: string;
  texto: string;
  /** De dónde salió: de las reglas, de la IA o lo escribió el docente. De ello depende el pie del documento. */
  origen: 'reglas' | 'ia' | 'mano';
  /** El docente cambió el texto que salió de las reglas o de la IA. */
  editado?: boolean;
}

/** Una frase del informe de seguimiento, ya escrita para la familia. */
export interface FraseSeguimiento {
  texto: string;
  /** De qué dato sale («Notas: Media de 8,2 en Matemáticas»). Lo ve el docente al editar; nunca sale en el documento. */
  origen?: string;
  /**
   * La regla de la que sale, estable aunque cambien los números («{n} faltas sin justificar», o la regla y su
   * asignatura o competencia): con ella el informe recuerda las frases que el docente quitó (25-11-2026).
   * Las frases escritas a mano y las guardadas antes de ese día no la llevan.
   */
  regla?: string;
}

/** Las notas de una asignatura en el periodo del informe. */
export interface NotasSeguimiento {
  asignatura: string;
  /** La nota del periodo; en «Final de curso», la nota final con la regla que el docente eligió en el cuaderno. */
  media: number | null;
  /** Cada categoría del cuaderno con su peso (%) y la media del alumno; `bloque` es «Trabajo diario y actitud». */
  categorias: { nombre: string; peso: number; media: number | null; bloque?: boolean }[];
  /** Solo en «Final de curso»: la nota de la 1.ª, la 2.ª y la 3.ª evaluación. */
  evaluaciones?: (number | null)[];
}

export type SeccionSeguimiento = 'notas' | 'asistencia' | 'competencias';

/**
 * La hoja del informe de seguimiento (20-11-2026): lo que el código saca del cuaderno, la asistencia, las
 * anotaciones y las evaluaciones del periodo, fijado al guardar (el informe no cambia solo si después
 * cambian las notas: se recalcula a propósito) y con las frases ya corregidas por el docente.
 */
export interface InformeSeguimiento {
  /** Las fechas que cuenta, si el periodo es una evaluación; sin ellas, todo el curso. */
  desde?: string;
  hasta?: string;
  notas: NotasSeguimiento[];
  /** Los días con asistencia anotada en el periodo; `null` si no hay ninguno. */
  asistencia: { dias: number; faltas: number; justificadas: number; retrasos: number } | null;
  positivos: FraseSeguimiento[];
  mejorar: FraseSeguimiento[];
  /** El hueco del docente: lo que quiera decir a la familia con sus palabras. */
  observacion: string;
  /** Las partes que el docente ha decidido no entregar. */
  ocultar?: SeccionSeguimiento[];
  /**
   * Las reglas (`FraseSeguimiento.regla`) de las frases que el docente quitó: «Actualizar los datos» no las
   * vuelve a poner. Ausente en los informes guardados antes del 25-11-2026: ninguna quitada.
   */
  quitadas?: string[];
}

/* ── Situaciones de aprendizaje ── */

/**
 * Una situación de aprendizaje guardada.
 *
 * `content` llega tal cual de la IA (ver `services/learningSituations.ts`) y el
 * docente puede editarlo a mano después: lo que se guarda es siempre lo que él
 * dio por bueno, no lo que propuso la máquina.
 */
export interface LearningSituation {
  id: string;
  /** Instante en que se guardó por última vez. */
  at: string;
  date: string;
  /** Clase para la que se diseñó, si se eligió una. */
  class_id?: string;
  /** Otras clases para las que sirve la misma situación (20-10-2026); `class_id` es la principal. */
  otras_clases?: string[];
  /** El nombre de la clase, o los de todas separados por comas. */
  class_name?: string;
  title: string;
  /** Lo que pidió el docente, para poder volver a generarla o ajustarla. */
  request: {
    idea: string;
    numero: string;
    temporalizacion: string;
    meses: string;
    areas: string[];
    numSesiones: number;
    nivel: string;
    /**
     * Etapa, curso y —si hacía falta— la opción de Matemáticas con los que se
     * generó, para poder reabrirla con el mismo currículo real que se usó
     * entonces (ver `lib/curriculum`). Ausentes en las SdA guardadas antes de
     * que existiera esto: siguen abriendo en modo libre, como siempre.
     */
    etapa?: import('../lib/curriculum').Etapa;
    curso?: number;
    opcionMatematicas?: 'A' | 'B';
    /** La comunidad con cuyo currículo se generó. Ausente en las anteriores. */
    comunidad?: import('../lib/curriculum/comunidades').ComunidadId;
    /** La materia oficial elegida para cada área (ver `Class.materiasOficiales`). */
    materiasOficiales?: Record<string, string | null>;
    contextoClase: string;
    metodologia: string;
    /** Solo en las de Educación Física: el modelo pedagógico que eligió el docente ('' si lo eligió la IA). */
    efModelo?: string;
    /** Solo en las de Educación Física: la modalidad que eligió el docente ('' si la decidió la IA). */
    efModalidad?: import('./ef').ModalidadEF | '';
    /** Solo en las de Educación Física: lo que dura cada sesión, en minutos. */
    efMinutos?: number;
    /** Se generó teniendo en cuenta las barreras de aprendizaje del alumnado de la clase. */
    conBarreras?: boolean;
  };
  content: import('../services/learningSituations').SdaContent;
}

/**
 * Una ficha de trabajo guardada — el primer tipo de recurso del motor de
 * materiales pedagógicos. `sda_id`/`sda_title` solo están cuando la ficha se
 * generó anclada a una Situación de Aprendizaje (ver `generateFichaFromSda`
 * en `services/resources.ts`); las sueltas los dejan sin definir.
 */
export interface Ficha {
  id: string;
  at: string;
  date: string;
  class_id?: string;
  class_name?: string;
  sda_id?: string;
  sda_title?: string;
  title: string;
  request: {
    tema: string;
    area: string;
    nivel: string;
    numEjercicios: number;
    /** Si se pidieron variantes de apoyo/ampliación por ejercicio. */
    niveles: boolean;
    contextoClase: string;
  };
  content: import('../services/resources').FichaContent;
}

/* ── Reuniones y formaciones ── */

/**
 * Los dos módulos comparten estructura porque el trabajo es el mismo: se toman
 * anotaciones sueltas durante el acto y luego la IA las convierte en un
 * documento presentable. Lo que cambia es el papel que juega cada campo
 * (`organizer` es el órgano convocante en una reunión y la entidad formadora
 * en un curso) y qué apartados tiene el documento final.
 */
export type WorkSessionKind = 'meeting' | 'training';

/** El documento redactado por la IA a partir de las anotaciones. */
export interface WorkSessionDoc {
  /** Instante en que se redactó. */
  at: string;
  titulo: string;
  /** Dos o tres frases con lo esencial. */
  resumen: string;
  /** Puntos del orden del día, o bloques de contenido de la formación. */
  apartados: { titulo: string; contenido: string }[];
  /** Reuniones: acuerdos adoptados. Formaciones: ideas clave. */
  acuerdos: string[];
  /** Lo que queda por hacer, con responsable y plazo si se dijeron. */
  tareas: { tarea: string; responsable: string; plazo: string }[];
  /** Solo formaciones: cómo llevarlo al aula. */
  aplicacionAula: string[];
  /** Cierre: próxima convocatoria, o valoración del curso. */
  cierre: string;
}

/**
 * Una reunión o una formación, con las anotaciones del docente y —si ya se ha
 * generado— su documento final.
 *
 * No van atadas a una clase: un claustro o un curso del CEFIRE no pertenecen a
 * ningún grupo concreto.
 */
export interface WorkSession {
  id: string;
  kind: WorkSessionKind;
  /** Instante del último guardado. Para el día, `date`. */
  at: string;
  /** Día del acto, AAAA-MM-DD. */
  date: string;
  timeStart?: string;
  timeEnd?: string;
  title: string;
  /** Reuniones: órgano o quien convoca. Formaciones: entidad y ponente. */
  organizer?: string;
  place?: string;
  /** Reuniones: quiénes asistieron, en texto libre. */
  attendees?: string;
  /** Formaciones: horas certificadas. */
  hours?: number;
  /** Las anotaciones en bruto: el material de partida del documento. */
  notes: string;
  /** Lo que redactó la IA, editable después a mano. */
  document?: WorkSessionDoc;
}

/* ── Distribución de aula: grupos cooperativos ── */

/**
 * Un rol dentro del grupo (portavoz, secretario/a...). Hay tantos como
 * `SeatingPlan.groupSize` — uno por asiento —, y son los mismos cuatro para
 * todos los grupos de la clase: lo que cambia semana a semana es quién ocupa
 * cada asiento, no la lista de roles en sí.
 */
export interface CooperativeRole {
  id: string;
  name: string;
  description: string;
}

/**
 * Un grupo (una mesa). `studentIds[i]` es quien ocupa el asiento i; una
 * cadena vacía (o una posición que ni siquiera existe en el array, si el
 * hueco está al final) es un asiento libre. Se usa `seatStudentId()` para
 * leerlo, en vez de indexar el array a mano, para que un asiento vacío en
 * mitad de la mesa no se confunda nunca con «no hay más gente».
 */
export interface SeatGroup {
  id: string;
  label: string;
  studentIds: string[];
  /** Por qué la IA formó este grupo así, si se generó con ella. Editable a mano, no se borra. */
  justificacion?: string;
}

/** Quién ocupa el asiento `i` de este grupo, o `null` si está libre. */
export function seatStudentId(g: SeatGroup, i: number): string | null {
  return g.studentIds[i] || null;
}

/**
 * La distribución de aula de una clase: una por clase, no una lista — es la
 * disposición física de ahora mismo (qué mesas hay, quién se sienta en cada
 * asiento), no un histórico de versiones pasadas.
 *
 * Los roles rotan sin reescribir nada: el rol de quien esté en el asiento i
 * de cualquier mesa es siempre `roles[(i + weekOffset) % groupSize]`. Avanzar
 * o retroceder una semana es solo sumar o restar 1 a `weekOffset` (módulo
 * `groupSize`), así que nunca hay nada que deshacer ni que se pueda perder.
 */
export interface SeatingPlan {
  class_id: string;
  numGroups: number;
  groupSize: number;
  roles: CooperativeRole[];
  groups: SeatGroup[];
  weekOffset: number;
  /** Última vez que se generaron o editaron los grupos. */
  updatedAt: string;
  /** Notas del docente que se usaron la última vez que la IA generó los grupos. */
  lastNotes?: string;
  /**
   * Cómo son las mesas: las cooperativas en abanico (sin dato, las de
   * siempre) o pupitres cuadrados juntos. Solo cambia el dibujo.
   */
  forma?: 'cooperativa' | 'cuadrada';
}

/**
 * Anotación rápida del día a día («no ha traído la tarea», «buen
 * comportamiento»…), hecha desde la Distribución de aula. No es una nota:
 * el cuaderno las convierte en el bloque «Trabajo diario y actitud»
 * (Tareas, Comportamiento y Participación), que vale un punto de la nota
 * final. Ver `services/classMarks.ts`.
 */
export type ClassMarkType = 'homework' | 'material' | 'behavior-bad' | 'behavior-good' | 'participation'
  // Educación Física: la observación rápida en la pista (ver `services/classMarks.ts`)
  | 'ef-ropa' | 'ef-aseo' | 'ef-esfuerzo' | 'ef-no-participa';

/** Las tres partes del bloque de anotaciones. */
export type MarkTarget = 'homework' | 'behavior' | 'participation';

/**
 * Cómo cuenta el bloque de anotaciones del aula en la nota de una clase y
 * asignatura. Se guarda por `classId|asignatura`; lo que falte toma el valor
 * por defecto de `services/classMarks.ts`.
 */
export interface MarksBlockConfig {
  /** Cómo se llama el bloque en el cuaderno (el docente lo renombra); ausente o vacío = «Trabajo diario y actitud». */
  name?: string;
  /** true/false = el docente lo ha decidido; ausente = cuenta si hay anotaciones. */
  enabled?: boolean;
  /** Puntos que vale el bloque sobre 10 en la nota final. */
  points: number;
  /** Peso de cada parte dentro del bloque, en %. */
  weights: Record<MarkTarget, number>;
  /** Nota de partida de cada parte. */
  bases: Record<MarkTarget, number>;
  /** Lo que suma o resta cada anotación. */
  step: number;
  /**
   * Cómo sale la nota final de curso de esta clase y asignatura (20-11-2026). Va aquí porque esta es la
   * configuración del cuaderno que ya se guarda por clase y asignatura, y así viaja con el perfil y sus
   * copias. Ausente = evaluación continua (todas las notas del curso juntas, lo de siempre). `media` = la
   * media de las tres evaluaciones con esos pesos (1.ª, 2.ª y 3.ª). Ver `lib/cuadernoEvaluacion.ts`.
   */
  final?: { modo: 'media'; pesos: number[] };
}

export interface ClassMark {
  id: string;
  class_id: string;
  student_id: string;
  type: ClassMarkType;
  /** Día, YYYY-MM-DD. */
  date: string;
  /** Asignatura, si la clase tiene varias. Ausente = la principal. */
  subject?: string;
  /**
   * Por qué se anotó, en palabras del docente (12-12-2026, registro por alumno: `lib/registroAnotaciones.ts`).
   * Opcional y corto (`MOTIVO_MAX`). Se queda en el dispositivo: no va a la IA ni sale en los informes.
   */
  motivo?: string;
  /** La hora en que se anotó (HH:MM), solo si se anotó ese mismo día. Las anotaciones de antes no la tienen. */
  hora?: string;
}

export type Section =
  | 'dashboard' | 'classes' | 'agenda'
  | 'evaluar' | 'evalfoto' | 'rubrics' | 'dianas' | 'registros' | 'diana' | 'history' | 'notebook' | 'profile'
  | 'sec-classroom' | 'share' | 'classroom-live'
  | 'attendance' | 'documentos' | 'reports' | 'selfassess' | 'audit' | 'records'
  | 'learning-situations' | 'sesiones' | 'resources' | 'recursos-fichas' | 'recursos-juegos'
  | 'meetings' | 'trainings' | 'seating' | 'enclase' | 'actitud'
  | 'apoyo-registro' | 'apoyo-alumnado' | 'apoyo-alumno' | 'apoyo-agenda-visual'
  | 'ef-inicio' | 'ef-pista' | 'ef-exentos' | 'ef-pruebas' | 'ef-equipos' | 'ef-circuitos' | 'ef-pizarra'
  | 'ef-actividades' | 'ef-sesiones' | 'ef-material' | 'ef-sda';
