/**
 * El informe de la asignatura para las familias (13-12-2026, petición del dueño: «si estoy en educación física,
 * que no me hable de competencias, sino que, en base a lo que se ha hecho en educación física, me digan lo que
 * ha estado bien y lo que tiene que mejorar, si es que tiene que mejorar en algo»).
 *
 * Un párrafo corto por asignatura, sin nota, sin competencias clave ni códigos del currículo. Sale de lo que la
 * app ya sabe del alumno en esa asignatura y en esa evaluación:
 *   - las notas del cuaderno (cada categoría y cada actividad, con la evaluación de `lib/cuadernoEvaluacion.ts`);
 *   - los criterios de las rúbricas, dianas y escalas de registro de esa asignatura, con su nivel;
 *   - cuántas anotaciones de clase tiene de cada tipo (nunca su motivo: el registro promete que no sale en los informes);
 *   - la asistencia;
 *   - lo trabajado en clase (sesiones y situaciones de aprendizaje) y, en Educación Física, las pruebas físicas.
 *
 * Qué está bien y qué hay que reforzar lo deciden estas reglas (`hechosDeAsignatura`), nunca la IA. El párrafo
 * sale por reglas al instante (`parrafoPorReglas`) y, si el docente quiere, la IA lo redacta con más naturalidad a
 * partir de los mismos hechos ya valorados (`peticionParaIA`): solo escribe, no valora ni pone notas. Lo trabajado
 * en clase no se enumera: a la IA se le da para que el texto sea concreto, y las reglas no lo usan.
 *
 * Nada de esto sale del dispositivo salvo la petición a la IA, que el docente pide con un botón y que pasa por
 * `callGemini` (los nombres van en código) con los textos libres del docente filtrados por `textoLibreParaIA`.
 */
import type {
  AttendanceMap, ClassMark, CompetencyReport, EvalDiana, Evaluation, InformeSeguimiento, LearningSituation, ParrafoDeAsignatura, Rubric,
} from '../types';
import type { EfData, SesionEF } from '../types/ef';
import { EF_MARK_TYPES, MARK_TYPES, esAsignaturaEF, isMarksCategory, markTypeInfo } from '../services/classMarks';
import { categoriasDe } from './cuadernoEvaluacion';
import { textoLibreParaIA } from './documentoParaIA';
import { ANOTACION_PARA_FAMILIA, asistenciaDelPeriodo, notasDelPeriodo, type ClaseDelPeriodo } from './informeSeguimiento';
import { objetivoPara } from './objetivos';
import { CURSO_ENTERO } from './periodos';
import { pruebasDe } from './ef';

type T = (clave: string, vars?: Record<string, string | number>) => string;

/** Cómo le ha ido en conjunto, por la nota del cuaderno de la asignatura en la evaluación. */
export type NivelGeneral = 'excelente' | 'bien' | 'adecuado' | 'bajo';

/** Un punto fuerte o flojo: una categoría del cuaderno, un criterio de un instrumento o una actividad. */
export interface Punto {
  tipo: 'categoria' | 'criterio' | 'actividad';
  nombre: string;
  /** Cuánto pesa, para quedarse con los más claros: la distancia al umbral. */
  peso: number;
}

export interface HechosDeAsignatura {
  asignatura: string;
  /** `null` si en la asignatura no tiene notas en esta evaluación. */
  nivel: NivelGeneral | null;
  fuertes: Punto[];
  flojos: Punto[];
  /** Cuántas anotaciones de cada tipo, por su etiqueta de siempre («Participa», «Sin material»). */
  positivas: { etiqueta: string; n: number }[];
  negativas: { etiqueta: string; n: number }[];
  asistencia: InformeSeguimiento['asistencia'];
  /** Pruebas físicas con marca en la evaluación, y si ha mejorado la anterior. */
  pruebas: { nombre: string; mejora: boolean | null }[];
  /** Los títulos de lo trabajado en clase (situaciones de aprendizaje y sesiones): solo para la IA. */
  contenidos: string[];
  hayDatos: boolean;
}

/** Cuántos puntos fuertes y flojos entran como mucho: es un párrafo, no una lista. */
export const MAX_PUNTOS = 3;
/** Las notas desde las que una categoría o una actividad es un punto fuerte, y por debajo de la que es floja. */
export const NOTA_FUERTE = 7;
export const NOTA_ACTIVIDAD_FUERTE = 8;
export const NOTA_FLOJA = 5;
/** Lo que cuenta un criterio, como proporción de su escala: desde el 75 % es fuerte y hasta la mitad, flojo. */
export const CRITERIO_FUERTE = 0.75;
export const CRITERIO_FLOJO = 0.5;
/** Desde cuántas anotaciones de un signo se dicen, y desde cuántas faltas sin justificar. */
export const MIN_ANOTACIONES = 2;
export const MIN_FALTAS = 3;
/** Desde cuántos días anotados vale decir que ha venido siempre. */
export const MIN_DIAS_ASISTENCIA = 5;

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Si un área de una situación de aprendizaje es la asignatura («Educación Física» y «educacion fisica», o «EF»). */
export function mismaAsignatura(a: string, b: string): boolean {
  const x = sinTildes(a), y = sinTildes(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  return esAsignaturaEF(a) && esAsignaturaEF(b);
}

const asignaturasDe = (c: ClaseDelPeriodo['cls']) => (c.subjects?.length ? c.subjects : [c.subject]).filter(Boolean);

export interface DatosDeAsignatura {
  clase: ClaseDelPeriodo;
  alumno: string;
  asignatura: string;
  attendance: AttendanceMap;
  /** Todas: aquí se filtran por alumno, clase, asignatura y fechas. */
  evaluations: readonly Evaluation[];
  rubrics: readonly Rubric[];
  dianas: readonly EvalDiana[];
  sesiones?: readonly SesionEF[];
  sdas?: readonly LearningSituation[];
  /** Las pruebas físicas y sus marcas (Educación Física). */
  ef?: Pick<EfData, 'pruebas' | 'marcas'>;
}

/** Las asignaturas de un instrumento en una clase: la suya, o las áreas en las que puntúa; sin ninguna, la principal. */
function asignaturasDelInstrumento(inst: Rubric | EvalDiana | undefined, c: ClaseDelPeriodo): string[] {
  const principal = asignaturasDe(c.cls)[0] ?? '';
  if (!inst) return [principal];
  if (inst.areas?.length && inst.class_id === c.cls.id) return inst.areas.map(a => a.subject);
  return [objetivoPara(inst, c.cls.id)?.subject || principal];
}

/** Lo que se queda de una lista de puntos: los que más pesan, sin repetir nombre. */
function mejores(xs: Punto[]): Punto[] {
  const vistos = new Set<string>();
  return [...xs].sort((a, b) => b.peso - a.peso).filter(p => {
    const k = sinTildes(p.nombre);
    if (!k || vistos.has(k)) return false;
    vistos.add(k);
    return true;
  }).slice(0, MAX_PUNTOS);
}

export function nivelDeNota(media: number | null): NivelGeneral | null {
  if (media === null) return null;
  if (media >= 8.5) return 'excelente';
  if (media >= NOTA_FUERTE) return 'bien';
  if (media >= NOTA_FLOJA) return 'adecuado';
  return 'bajo';
}

/** Lo que dicen los datos del alumno en una asignatura y una evaluación, ya valorado por las reglas. */
export function hechosDeAsignatura(d: DatosDeAsignatura): HechosDeAsignatura {
  const { clase: c, alumno, asignatura } = d;
  const { cls, vista, cuentas } = c;
  const fuertes: Punto[] = [], flojos: Punto[] = [];

  // Notas del cuaderno: categorías y actividades de la asignatura, sin el bloque de anotaciones (eso son las anotaciones)
  const notas = notasDelPeriodo(c, alumno).find(n => n.asignatura === asignatura) ?? null;
  for (const cat of notas?.categorias ?? []) {
    if (cat.bloque || cat.media === null) continue;
    if (cat.media >= NOTA_FUERTE) fuertes.push({ tipo: 'categoria', nombre: cat.nombre, peso: cat.media - NOTA_FUERTE + 1 });
    else if (cat.media < NOTA_FLOJA) flojos.push({ tipo: 'categoria', nombre: cat.nombre, peso: NOTA_FLOJA - cat.media + 1 });
  }
  const cats = new Set(categoriasDe(vista, cls, asignatura).filter(x => !isMarksCategory(x.id)).map(x => x.id));
  for (const item of vista.gradeItems) {
    if (!cats.has(item.category_id)) continue;
    const n = vista.grades[item.id]?.[alumno];
    if (typeof n !== 'number') continue;
    if (n >= NOTA_ACTIVIDAD_FUERTE) fuertes.push({ tipo: 'actividad', nombre: item.name, peso: n - NOTA_ACTIVIDAD_FUERTE + 0.5 });
    else if (n < NOTA_FLOJA) flojos.push({ tipo: 'actividad', nombre: item.name, peso: NOTA_FLOJA - n + 0.5 });
  }

  // Criterios de las rúbricas, dianas y escalas de la asignatura: la media de su nivel en la evaluación
  const porCriterio = new Map<string, { suma: number; n: number }>();
  for (const e of d.evaluations) {
    if (e.student_id !== alumno || e.class_id !== cls.id || e.rubric_id === 'autoeval' || !cuentas.actual(e.date)) continue;
    const rubrica = d.rubrics.find(r => r.id === e.rubric_id);
    const diana = rubrica ? undefined : d.dianas.find(x => x.id === e.rubric_id);
    if (!asignaturasDelInstrumento(rubrica ?? diana, c).some(a => a === asignatura)) continue;
    const registro = diana?.tipo === 'registro';
    const tope = e.max_level ?? 4;
    for (const [id, nivel] of Object.entries(e.scores)) {
      if (typeof nivel !== 'number' || nivel <= 0) continue;
      const nombre = rubrica?.criteria.find(x => x.id === id)?.name ?? diana?.items.find(x => x.id === id)?.name;
      if (!nombre?.trim()) continue;
      const parte = registro ? (nivel >= 2 ? 1 : 0) : Math.min(1, nivel / tope);
      const a = porCriterio.get(nombre.trim()) ?? { suma: 0, n: 0 };
      porCriterio.set(nombre.trim(), { suma: a.suma + parte, n: a.n + 1 });
    }
  }
  for (const [nombre, { suma, n }] of porCriterio) {
    const p = suma / n;
    if (p >= CRITERIO_FUERTE) fuertes.push({ tipo: 'criterio', nombre, peso: 1 + (p - CRITERIO_FUERTE) * 4 });
    else if (p <= CRITERIO_FLOJO) flojos.push({ tipo: 'criterio', nombre, peso: 1.5 + (CRITERIO_FLOJO - p) * 4 });
  }

  // Anotaciones de clase de la asignatura: solo cuántas de cada tipo
  const principal = asignaturasDe(cls)[0] ?? '';
  const etiqueta = (m: ClassMark) =>
    ((esAsignaturaEF(m.subject ?? principal) ? EF_MARK_TYPES : MARK_TYPES).find(x => x.id === m.type) ?? markTypeInfo(m.type))?.label ?? m.type;
  const suyas = c.entrada.classMarks.filter(m => m.student_id === alumno && (m.subject ?? principal) === asignatura && cuentas.actual(m.date));
  const contar = (ms: ClassMark[]) => {
    const n = new Map<string, number>();
    for (const m of ms) n.set(etiqueta(m), (n.get(etiqueta(m)) ?? 0) + 1);
    return [...n].map(([e, k]) => ({ etiqueta: e, n: k })).sort((a, b) => b.n - a.n || a.etiqueta.localeCompare(b.etiqueta));
  };
  const positivas = contar(suyas.filter(m => markTypeInfo(m.type)?.positive));
  const negativas = contar(suyas.filter(m => !markTypeInfo(m.type)?.positive));

  const asistencia = asistenciaDelPeriodo(d.attendance, cls.id, alumno, cuentas.actual);

  // Pruebas físicas, solo en Educación Física: la marca de la evaluación contra la anterior
  const pruebas: HechosDeAsignatura['pruebas'] = [];
  if (d.ef && esAsignaturaEF(asignatura)) {
    for (const p of pruebasDe(d.ef as EfData)) {
      const marcas = d.ef.marcas.filter(m => m.pruebaId === p.id && m.alumnoId === alumno).sort((a, b) => a.fecha.localeCompare(b.fecha));
      const enPeriodo = marcas.filter(m => cuentas.actual(m.fecha));
      if (!enPeriodo.length) continue;
      const ultima = enPeriodo[enPeriodo.length - 1];
      // La de antes de la evaluación o, si no la hay, la primera de la evaluación
      const antes = marcas.filter(m => m.fecha < enPeriodo[0].fecha);
      const previa = antes.length ? antes[antes.length - 1] : enPeriodo.length > 1 ? enPeriodo[0] : null;
      const mejora = previa ? (p.mejor === 'mas' ? ultima.valor > previa.valor : ultima.valor < previa.valor) : null;
      pruebas.push({ nombre: p.nombre, mejora });
    }
  }

  // Lo trabajado en clase: situaciones de aprendizaje y sesiones de la clase y de la asignatura en esas fechas
  const unaSola = asignaturasDe(cls).length <= 1;
  const deLaClase = (s: LearningSituation) => s.class_id === cls.id || (s.otras_clases ?? []).includes(cls.id);
  const deLaAsignatura = (s: LearningSituation) => unaSola || (s.request?.areas ?? []).some(a => mismaAsignatura(a, asignatura));
  const sesiones = (d.sesiones ?? []).filter(s => s.claseId === cls.id && !s.archivada && !!s.fecha && cuentas.actual(s.fecha));
  const sdas = (d.sdas ?? []).filter(s => deLaClase(s) && deLaAsignatura(s)
    && (sesiones.some(x => x.sdaId === s.id) || (c.periodo !== CURSO_ENTERO && !!s.date && cuentas.actual(s.date.slice(0, 10)))));
  // Las sesiones de una situación ya van por su título; las sueltas, solo si la clase tiene una sola asignatura
  const sueltas = sesiones.filter(s => !s.sdaId && unaSola);
  const contenidos = [...sdas.map(s => s.title), ...sueltas.map(s => s.titulo)].map(x => x.trim()).filter((x, i, xs) => x && xs.indexOf(x) === i).slice(0, 8);

  const nivel = nivelDeNota(notas?.media ?? null);
  const hayDatos = nivel !== null || fuertes.length > 0 || flojos.length > 0 || positivas.length > 0 || negativas.length > 0 || pruebas.length > 0;
  return {
    asignatura, nivel, fuertes: mejores(fuertes), flojos: mejores(flojos),
    positivas, negativas, asistencia, pruebas, contenidos, hayDatos,
  };
}

/* ── El párrafo por reglas ── */

/** «durante la 1.ª evaluación», «durante el curso». */
export const DURANTE: Record<string, string> = {
  '1ª evaluación': 'durante la 1.ª evaluación',
  '2ª evaluación': 'durante la 2.ª evaluación',
  '3ª evaluación': 'durante la 3.ª evaluación',
  'Final de curso': 'durante el curso',
};

const APERTURA: Record<NivelGeneral | 'sinNota', string> = {
  excelente: '{nombre} ha hecho un trabajo excelente en {asignatura} {durante}.',
  bien: '{nombre} ha tenido una buena evolución en {asignatura} {durante}.',
  adecuado: '{nombre} ha seguido el trabajo de {asignatura} {durante} de forma adecuada.',
  bajo: '{nombre} todavía no ha alcanzado lo que se esperaba en {asignatura} {durante}.',
  sinNota: 'Este es el resumen del trabajo de {nombre} en {asignatura} {durante}.',
};

/** Lo que se pide traer o hacer en casa, por la etiqueta de la anotación. */
const EN_CASA: Record<string, string> = {
  'Sin material': 'el material',
  'Sin equipación': 'la equipación',
  'Sin aseo': 'la bolsa de aseo',
};
const DE_ACTITUD = new Set(['Mal comportamiento', 'Mala actitud', 'No participa']);

/** Los textos de este archivo que la pantalla traduce (una prueba exige que estén en inglés y en catalán). */
export function textosParaTraducir(): string[] {
  return [
    ...Object.values(DURANTE), ...Object.values(APERTURA), ...Object.values(EN_CASA), ...Object.values(PROPUESTA), ...Object.values(FRASES),
  ];
}

const FRASES = {
  destaca: 'Sus puntos fuertes han sido: {lista}.',
  pruebas: 'Ha mejorado su marca en {lista}.',
  valorado: 'En clase se ha valorado especialmente su {lista}.',
  asistencia: 'Ha asistido a clase con regularidad y puntualidad.',
  reforzar: 'Necesita reforzar estos aspectos: {lista}.',
  seguir: 'Le animamos a seguir así.',
} as const;

const PROPUESTA = {
  casa: 'Sería de ayuda revisar en casa que traiga {lista} los días de clase.',
  tareas: 'También conviene que dedique cada día un rato fijo a las tareas.',
  actitud: 'Le animamos a participar de forma activa y a cuidar su actitud en clase.',
  faltas: 'Es importante que asista a clase con regularidad.',
  repasar: 'Le ayudará repasar estos aspectos con regularidad y preguntar sus dudas en clase.',
  repasarTodo: 'Le ayudará repasar lo trabajado con regularidad y preguntar sus dudas en clase.',
} as const;

/** Una lista dicha en el idioma: «a, b y c». */
export function lista(xs: readonly string[], locale: string): string {
  try {
    return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(xs);
  } catch {
    return xs.join(', ');
  }
}

/** Un nombre dentro de una frase: las actividades entre comillas y el resto con minúscula (salvo siglas). */
function enFrase(p: Punto): string {
  const n = p.nombre.trim();
  if (p.tipo === 'actividad') return `«${n}»`;
  return /^\p{Lu}\p{Lu}/u.test(n) ? n : n.charAt(0).toLocaleLowerCase() + n.slice(1);
}

/** Lo que hay que reforzar, si hay algo: los puntos flojos y lo que dicen las anotaciones y las faltas. */
export function hayQueMejorar(h: HechosDeAsignatura): boolean {
  const malas = h.negativas.reduce((a, x) => a + x.n, 0);
  return h.flojos.length > 0 || h.nivel === 'bajo' || malas >= MIN_ANOTACIONES || (h.asistencia?.faltas ?? 0) >= MIN_FALTAS;
}

/** El párrafo por reglas, en el idioma de la app; `''` si no hay nada que decir. */
export function parrafoPorReglas(h: HechosDeAsignatura, nombre: string, periodo: string, t: T, locale: string): string {
  if (!h.hayDatos) return '';
  const durante = t(DURANTE[periodo] ?? 'durante el curso');
  const out: string[] = [t(APERTURA[h.nivel ?? 'sinNota'], { nombre, asignatura: h.asignatura, durante })];

  if (h.fuertes.length) out.push(t(FRASES.destaca, { lista: lista(h.fuertes.map(enFrase), locale) }));
  const mejoradas = h.pruebas.filter(p => p.mejora).map(p => enFrase({ tipo: 'criterio', nombre: t(p.nombre), peso: 0 }));
  if (mejoradas.length) out.push(t(FRASES.pruebas, { lista: lista(mejoradas.slice(0, MAX_PUNTOS), locale) }));
  const buenas = h.positivas.reduce((a, x) => a + x.n, 0), malas = h.negativas.reduce((a, x) => a + x.n, 0);
  if (buenas >= MIN_ANOTACIONES && buenas > malas) {
    const cosas = h.positivas.slice(0, MAX_PUNTOS).map(x => t(ANOTACION_PARA_FAMILIA[x.etiqueta] ?? x.etiqueta));
    out.push(t(FRASES.valorado, { lista: lista(cosas, locale) }));
  }
  const a = h.asistencia;
  if (a && a.dias >= MIN_DIAS_ASISTENCIA && a.faltas === 0 && a.retrasos === 0) out.push(t(FRASES.asistencia));

  if (!hayQueMejorar(h)) {
    out.push(t(FRASES.seguir));
    return out.join(' ');
  }
  if (h.flojos.length) out.push(t(FRASES.reforzar, { lista: lista(h.flojos.map(enFrase), locale) }));
  // Una o dos propuestas concretas, por lo que más pesa
  const propuestas: string[] = [];
  const negativas = malas >= MIN_ANOTACIONES ? h.negativas : [];
  const enCasa = negativas.filter(x => EN_CASA[x.etiqueta]).map(x => t(EN_CASA[x.etiqueta]));
  if (enCasa.length) propuestas.push(t(PROPUESTA.casa, { lista: lista(enCasa, locale) }));
  if (negativas.some(x => x.etiqueta === 'Sin tarea')) propuestas.push(t(PROPUESTA.tareas));
  if (negativas.some(x => DE_ACTITUD.has(x.etiqueta))) propuestas.push(t(PROPUESTA.actitud));
  if ((a?.faltas ?? 0) >= MIN_FALTAS) propuestas.push(t(PROPUESTA.faltas));
  if (h.flojos.length) propuestas.unshift(t(PROPUESTA.repasar));
  else if (h.nivel === 'bajo') propuestas.unshift(t(PROPUESTA.repasarTodo));
  out.push(...propuestas.slice(0, 2));
  return out.join(' ');
}

/* ── La petición a la IA ── */

const VALORACION: Record<NivelGeneral, { es: string; en: string }> = {
  excelente: { es: 'excelente', en: 'excellent' },
  bien: { es: 'buena', en: 'good' },
  adecuado: { es: 'adecuada', en: 'satisfactory' },
  bajo: { es: 'todavía no alcanza lo esperado', en: 'not yet at the expected level' },
};

/**
 * Lo que se le manda a la IA para que redacte el párrafo: solo los hechos ya valorados, sin notas ni números de
 * nota. Los textos que escribió el docente (nombres de actividades, criterios, categorías y lo trabajado) pasan
 * por `textoLibreParaIA`; el nombre del alumno lo cambia por un código `callGemini`.
 */
export function peticionParaIA(h: HechosDeAsignatura, nombre: string, periodo: string, en: boolean): { system: string; user: string } {
  const libre = (s: string) => textoLibreParaIA(s).replace(/\s+/g, ' ').trim();
  const puntos = (xs: Punto[]) => xs.map(p => libre(p.nombre)).filter(Boolean).join('; ');
  const veces = (xs: { etiqueta: string; n: number }[]) => xs.map(x => `${ANOTACION_PARA_FAMILIA[x.etiqueta] ?? x.etiqueta} (${x.n})`).join(', ');
  const mejorar = hayQueMejorar(h);
  const a = h.asistencia;
  const L: string[] = [];
  if (en) {
    L.push(`- Overall: ${h.nivel ? VALORACION[h.nivel].en : 'no marks yet'}`);
    if (h.fuertes.length) L.push(`- Strengths: ${puntos(h.fuertes)}`);
    L.push(`- To work on: ${mejorar ? (puntos(h.flojos) || 'see the notes below') : 'nothing'}`);
    if (h.positivas.length) L.push(`- Positive notes in class (times): ${veces(h.positivas)}`);
    if (h.negativas.length) L.push(`- Notes in class about things to improve (times): ${veces(h.negativas)}`);
    if (a) L.push(`- Attendance: ${a.dias} days recorded, ${a.faltas} unexcused absences, ${a.justificadas} excused, ${a.retrasos} late arrivals`);
    if (h.pruebas.length) L.push(`- Fitness tests: ${h.pruebas.map(p => `${libre(p.nombre)}${p.mejora === true ? ' (improved)' : p.mejora === false ? ' (did not improve)' : ''}`).join('; ')}`);
    if (h.contenidos.length) L.push(`- What was worked on in class (do NOT list it; use it only to make the text concrete): ${h.contenidos.map(libre).join('; ')}`);
    return {
      system: 'You are a teacher writing a short report about one school subject for a student\'s family. You write in the third person, in a warm, respectful and concrete tone. You never invent facts: you stick to the information given.',
      user: `Write one short paragraph (4 to 6 lines, 60 to 100 words) for the family of ${nombre} about ${libre(h.asignatura)} in ${periodo}.\n\n`
        + `FACTS (already assessed by the teacher; do not change the assessment):\n${L.join('\n')}\n\n`
        + 'INSTRUCTIONS:\n'
        + '- Start with what went well, making it concrete with what was worked on in class when it helps.\n'
        + (mejorar
          ? '- Then say what needs to improve and give one concrete, practical suggestion.\n'
          : '- There is nothing to improve: do not invent anything to improve.\n')
        + '- Do not mention key competencies, assessment criteria or curriculum codes.\n'
        + '- Do not give marks, numbers or ratings of your own, and do not compare with the rest of the class.\n'
        + '- No headings, no bullet points. Return only the paragraph.',
    };
  }
  L.push(`- Valoración general: ${h.nivel ? VALORACION[h.nivel].es : 'sin notas todavía'}`);
  if (h.fuertes.length) L.push(`- Puntos fuertes: ${puntos(h.fuertes)}`);
  L.push(`- Qué reforzar: ${mejorar ? (puntos(h.flojos) || 'lo que dicen las anotaciones y la asistencia') : 'nada'}`);
  if (h.positivas.length) L.push(`- Anotaciones positivas en clase (veces): ${veces(h.positivas)}`);
  if (h.negativas.length) L.push(`- Anotaciones en clase sobre lo que debe mejorar (veces): ${veces(h.negativas)}`);
  if (a) L.push(`- Asistencia: ${a.dias} días registrados, ${a.faltas} faltas sin justificar, ${a.justificadas} justificadas, ${a.retrasos} retrasos`);
  if (h.pruebas.length) L.push(`- Pruebas físicas: ${h.pruebas.map(p => `${libre(p.nombre)}${p.mejora === true ? ' (ha mejorado)' : p.mejora === false ? ' (no ha mejorado)' : ''}`).join('; ')}`);
  if (h.contenidos.length) L.push(`- Lo trabajado en clase (NO lo enumeres; úsalo solo para concretar): ${h.contenidos.map(libre).join('; ')}`);
  return {
    system: 'Eres un docente que escribe a una familia un informe breve de una asignatura. Escribes en tercera persona, con un tono cercano, respetuoso y concreto. No inventas datos: te ciñes a la información que se te da.',
    user: `Redacta un párrafo corto (de 4 a 6 líneas, entre 60 y 100 palabras) para la familia de ${nombre} sobre ${libre(h.asignatura)} ${periodo}.\n\n`
      + `HECHOS (ya valorados por el docente; no cambies la valoración):\n${L.join('\n')}\n\n`
      + 'INSTRUCCIONES:\n'
      + '- Empieza por lo que ha ido bien y, cuando ayude, concrétalo con lo trabajado en clase.\n'
      + (mejorar
        ? '- Después di qué debe mejorar y da una propuesta concreta y práctica.\n'
        : '- No hay nada que reforzar: no inventes nada que mejorar.\n')
      + '- No hables de competencias clave, ni de criterios de evaluación, ni de códigos del currículo.\n'
      + '- No pongas notas, números ni valoraciones propias, y no compares con el resto de la clase.\n'
      + '- Sin encabezados ni viñetas. Devuelve solo el párrafo.',
  };
}

/** El texto que devuelve la IA, limpio: sin comillas alrededor, sin markdown y en un párrafo. */
export function limpiarRespuesta(raw: string): string {
  return raw.replace(/\*\*|__|^#+\s*/gm, '').replace(/\s*\n+\s*/g, ' ').trim().replace(/^[«"“](.*)[»"”]$/s, '$1').trim();
}

/* ── Guardar ── */

/** El informe de la asignatura de un alumno en una evaluación, si lo tiene. */
export const esDeAsignatura = (r: Pick<CompetencyReport, 'tipo'>) => r.tipo === 'asignatura';

/**
 * El informe con un párrafo puesto (o cambiado): uno por asignatura, en el orden de las asignaturas de la clase.
 * Sin párrafo con texto, la asignatura sale del informe.
 */
export function conParrafo(
  r: CompetencyReport, p: ParrafoDeAsignatura, orden: readonly string[],
): CompetencyReport {
  const otros = (r.asignaturas ?? []).filter(x => x.asignatura !== p.asignatura);
  const todos = p.texto.trim() ? [...otros, { ...p, texto: p.texto.trim() }] : otros;
  const pos = (a: string) => { const i = orden.indexOf(a); return i < 0 ? orden.length : i; };
  return { ...r, asignaturas: todos.sort((a, b) => pos(a.asignatura) - pos(b.asignatura) || a.asignatura.localeCompare(b.asignatura)) };
}

/** El informe con solo las asignaturas elegidas, para la vista previa, el PDF, el Word y el texto. */
export function soloAsignaturas(r: CompetencyReport, elegidas: readonly string[] | null): CompetencyReport {
  if (!elegidas) return r;
  return { ...r, asignaturas: (r.asignaturas ?? []).filter(p => elegidas.includes(p.asignatura)) };
}

/** El texto de un informe para quien lo lea entero (el asistente): el de siempre o, en uno de asignatura, sus párrafos. */
export function textoDeInforme(r: Pick<CompetencyReport, 'text' | 'asignaturas'>): string {
  return r.asignaturas?.length ? r.asignaturas.map(p => `${p.asignatura}: ${p.texto}`).join(' ') : r.text;
}
