import { useMemo, useState } from 'react';
import { Printer, FileSpreadsheet, FileDown, ArrowRight, Users, Eye } from 'lucide-react';
import { AyudaVideo } from '../components/AyudaVideo';
import type { Class, Student, GradeCategory, GradeItem, GradeMap, Evaluation, ClassMark, MarksBlockConfig } from '../types';
import { PERIODS, LOMLOE_COMPETENCES, fromIsoDate, isoDate } from '../lib/utils';
import { CURSO_ENTERO } from '../lib/periodos';
import { blockActive, blockConfig, blockKey, isMarksCategory, sumaDePesos } from '../services/classMarks';
import { aUnDecimal, categoriasDe, cuadernoDe, notasDeCurso, porcentajesDeEvaluaciones, reglaFinal } from '../lib/cuadernoEvaluacion';
import { useEvaluacionElegida } from '../hooks/useEvaluacionElegida';
import { SelectorEvaluacion } from '../components/SelectorEvaluacion';
import { useToast } from '../components/ui/Toast';
import { ClassChips } from '../components/ui/ClassChips';
import { useI18n, monthLabel, type Lang } from '../i18n';
import { descargarLibro } from '../lib/hojaCalculo';
import { useExportando } from '../hooks/useExportando';
import { archivoDelActa, libroDelActa, type DatosActa } from '../lib/exportarActa';
import { compararAlumnos } from '../lib/alumnado';
import { CARPETAS } from '../lib/carpetas';
import { DocPreview } from '../components/DocPreview';
import { useMateriasOficiales } from '../hooks/useNotasPorCompetencias';
import { notasDeClaves } from '../lib/competenciasClave';
import { notasDeMateria } from '../lib/curriculum/evaluacionPorCriterios';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import { mediaDeCategoria, mediaPonderada } from '../lib/ponderacion';
import { useClaseActiva } from '../hooks/useClaseActiva';

interface Props {
  classes: Class[];
  students: Student[];
  gradeCategories: GradeCategory[];
  gradeItems: GradeItem[];
  grades: GradeMap;
  /**
   * Las anotaciones de trabajo diario y actitud y la configuración de su bloque. El acta lo calcula con las
   * anotaciones de las fechas de la evaluación, así que el cuaderno llega aquí sin ese bloque ya sumado.
   */
  classMarks?: ClassMark[];
  marksConfigs?: Record<string, MarksBlockConfig>;
  evaluations: Evaluation[];
  comunidad?: ComunidadId;
  teacherName: string;
  course: string;
  onNav: (s: string) => void;
}

/**
 * Escala cualitativa oficial española. Se calcula sobre la nota YA redondeada
 * a un decimal, que es la que se imprime: si no, un 4,96 saldría como «5,0
 * (Insuficiente)» y parecería un error del acta.
 */
/** Escala oficial de calificación. Los códigos de dos letras son los oficiales españoles, en los dos idiomas. */
function gradeLabel(n: number, lang: Lang): { short: string; long: string } {
  if (lang === 'en') {
    if (n < 5) return { short: 'IN', long: 'Fail' };
    if (n < 6) return { short: 'SU', long: 'Pass' };
    if (n < 7) return { short: 'BI', long: 'Good' };
    if (n < 9) return { short: 'NT', long: 'Very good' };
    return { short: 'SB', long: 'Excellent' };
  }
  if (n < 5)  return { short: 'IN', long: 'Insuficiente' };
  if (n < 6)  return { short: 'SU', long: 'Suficiente' };
  if (n < 7)  return { short: 'BI', long: 'Bien' };
  if (n < 9)  return { short: 'NT', long: 'Notable' };
  return { short: 'SB', long: 'Sobresaliente' };
}

function num(n: number | null, locale = 'es-ES', decimals = 1): string {
  if (typeof n !== 'number') return '—';
  return n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Apellidos primero, como se ordenan las actas en España (el orden de lista de toda la app). */
const byName = compararAlumnos;

const SIN_ANOTACIONES: ClassMark[] = [];
const SIN_BLOQUES: Record<string, MarksBlockConfig> = {};

export function Records({
  classes, students, gradeCategories: categoriasDelCuaderno, gradeItems: actividadesDelCuaderno, grades: notasDelCuaderno,
  classMarks = SIN_ANOTACIONES, marksConfigs = SIN_BLOQUES, evaluations, comunidad,
  teacherName, course, onNav,
}: Props) {
  const { toast } = useToast();
  const { t, lang, locale } = useI18n();
  const [classId, setClassId] = useClaseActiva(classes);
  // La evaluación es la misma que se ve en el cuaderno (`useEvaluacionElegida`): cada una cuenta lo de sus
  // fechas y «Final de curso», todo el curso con la regla de la nota final de esa clase y asignatura
  const ev = useEvaluacionElegida();
  const { periodo: period, rango, hoy, rangos } = ev;
  const diaCorto = (f: string) => fromIsoDate(f).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const textoPeriodo = rango ? t('{periodo} (del {desde} al {hasta})', { periodo: t(period), desde: diaCorto(rango.desde), hasta: diaCorto(rango.hasta) }) : t(period);
  const [showCategories, setShowCategories] = useState(true);
  const [showLabel, setShowLabel]           = useState(true);
  const [showSignature, setShowSignature]   = useState(true);
  const [showCompetencias, setShowCompetencias] = useState(true);
  /** Escala de las competencias clave en el acta: niveles (1-4) o nota sobre 10. */
  const [escalaClave, setEscalaClave] = useState<'nivel' | 'nota'>('nivel');

  const cls = classes.find(c => c.id === classId) ?? classes[0];
  const clsId = cls?.id ?? '';

  const roster = useMemo(
    () => students.filter(s => s.class_id === clsId).sort(byName),
    [students, clsId],
  );

  /** Un acta es siempre de UNA asignatura: es como se entregan. */
  const subjects = useMemo(
    () => (cls?.subjects?.length ? cls.subjects : cls ? [cls.subject] : []),
    [cls],
  );
  const [subject, setSubject] = useState('');
  const activeSubject = subjects.includes(subject) ? subject : (subjects[0] ?? '');

  /* ── Evaluación por competencias (segunda página del acta) ── */
  const { materias: materiasOficiales } = useMateriasOficiales(cls ?? null, comunidad);
  const materiaDeLaClase = useMemo(
    () => materiasOficiales.find(m => m.asignatura === activeSubject) ?? null,
    [materiasOficiales, activeSubject],
  );
  const evsDeClase = useMemo(
    () => evaluations.filter(e => e.class_id === clsId && ev.cuenta(e.date)),
    [evaluations, clsId, ev],
  );
  /**
   * El cuaderno de la evaluación elegida, solo de esta clase: las actividades de sus fechas y el bloque de
   * trabajo diario y actitud con las anotaciones de esas fechas (`lib/cuadernoEvaluacion.ts`, la misma
   * cuenta que el cuaderno).
   */
  const entrada = useMemo(() => ({
    classes: cls ? [cls] : [], students: roster,
    gradeCategories: categoriasDelCuaderno.filter(c => c.class_id === clsId),
    gradeItems: actividadesDelCuaderno.filter(i => i.class_id === clsId),
    grades: notasDelCuaderno, classMarks: classMarks.filter(m => m.class_id === clsId), marksConfigs,
  }), [cls, clsId, roster, categoriasDelCuaderno, actividadesDelCuaderno, notasDelCuaderno, classMarks, marksConfigs]);
  const { gradeCategories, gradeItems: itemsDelPeriodo, grades } = useMemo(
    () => cuadernoDe(entrada, period, hoy, rangos), [entrada, period, hoy, rangos]);
  /** La regla de la nota final de curso de esta clase y asignatura: evaluación continua si no se ha elegido otra. */
  const regla = useMemo(() => reglaFinal(marksConfigs[blockKey(clsId, activeSubject)]), [marksConfigs, clsId, activeSubject]);
  /** «Final de curso» con la media de las evaluaciones: el acta enseña la nota de cada una en vez de las categorías. */
  const porMedia = period === CURSO_ENTERO && regla.modo === 'media';
  const deCurso = useMemo(
    () => (porMedia && cls ? notasDeCurso(entrada, cls, activeSubject, regla, hoy, rangos).notas : null),
    [porMedia, entrada, cls, activeSubject, regla, hoy, rangos],
  );
  const columnasEspecificas = useMemo(
    () => (materiaDeLaClase ? notasDeMateria(materiaDeLaClase.entry, materiaDeLaClase.grupo, []).competencias : []),
    [materiaDeLaClase],
  );
  const hayClave = evsDeClase.some(e => e.competencyScores && Object.keys(e.competencyScores).length > 0);
  /** Los niveles de la escala del acta: siempre 4 (1-4, como la Diana), aunque una rúbrica se haya evaluado con otros. */
  const maxNivel = 4;
  const hayEspecificas = !!materiaDeLaClase && columnasEspecificas.length > 0
    && evsDeClase.some(e => e.officialCriteriaScores && Object.keys(e.officialCriteriaScores).length > 0);

  const cats = useMemo(
    () => (cls ? categoriasDe({ gradeCategories }, cls, activeSubject) : []),
    [gradeCategories, cls, activeSubject],
  );

  /** Las columnas del desglose: las categorías del cuaderno o, con la media de las evaluaciones, las tres evaluaciones. */
  const columnas = useMemo(() => {
    if (porMedia) {
      const pct = porcentajesDeEvaluaciones(regla);
      return PERIODS.slice(0, 3).map((p, k) => ({ id: p, nombre: t(p), pct: pct[k], peso: `${(Math.round(pct[k] * 10) / 10).toLocaleString(locale)}%` }));
    }
    const total = cats.reduce((a, c) => a + c.weight, 0);
    // El bloque de anotaciones del aula se da en % de la nota final, como las categorías: con él, cada
    // columna muestra lo que pesa de verdad en la nota
    const hayBloque = cats.some(c => isMarksCategory(c.id));
    return cats.map(c => {
      const pct = hayBloque ? (c.weight / (total || 1)) * 100 : c.weight;
      return { id: c.id, nombre: c.name, pct, peso: hayBloque ? `${(Math.round(pct * 10) / 10).toLocaleString(locale)}%` : `${c.weight}%` };
    });
  }, [porMedia, regla, cats, t, locale]);

  /** Lo que va en cada columna del desglose para un alumno. */
  function celdasDe(studentId: string): (number | null)[] {
    if (deCurso) return (deCurso.get(studentId)?.evaluaciones ?? [null, null, null]).map(aUnDecimal);
    return cats.map(c => mediaDeCategoria(itemsDelPeriodo.filter(i => i.category_id === c.id), grades, studentId));
  }

  /** Nota final: la de la evaluación (media de las categorías por su peso) o la del curso con la regla elegida. */
  function finalGrade(studentId: string): number | null {
    if (deCurso) return deCurso.get(studentId)?.final ?? null;
    return mediaPonderada(cats, itemsDelPeriodo, grades, studentId);
  }

  /**
   * Nota de cada competencia clave LOMLOE: media de sus evaluaciones con
   * instrumento. En la escala que elija el docente: los niveles de logro
   * (1 a 4, como la Diana) o pasada a 0-10, las dos con el nivel máximo de
   * cada evaluación, como las competencias específicas: una rúbrica de tres
   * niveles también sale sobre 4.
   */
  function claveDe(studentId: string): Record<string, number> {
    return notasDeClaves(evsDeClase.filter(ev => ev.student_id === studentId), escalaClave === 'nota' ? 10 : maxNivel);
  }

  /** Nota de cada competencia específica de la materia, por su número. */
  function especificasDe(studentId: string): Record<number, number | null> {
    if (!materiaDeLaClase) return {};
    const notas = notasDeMateria(
      materiaDeLaClase.entry, materiaDeLaClase.grupo,
      evsDeClase.filter(e => e.student_id === studentId),
    );
    return Object.fromEntries(notas.competencias.map(c => [c.n, c.nota]));
  }

  const rows = useMemo(() => roster.map((s, i) => {
    const raw = finalGrade(s.id);
    const rounded = raw === null ? null : Math.round(raw * 10) / 10;
    return {
      n: i + 1,
      student: s,
      cells: celdasDe(s.id),
      final: rounded,
      label: rounded === null ? null : gradeLabel(rounded, lang),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [roster, cats, itemsDelPeriodo, grades, lang, deCurso]);

  const stats = useMemo(() => {
    const graded = rows.filter(r => r.final !== null).map(r => r.final as number);
    const passed = graded.filter(v => v >= 5).length;
    return {
      total: rows.length,
      graded: graded.length,
      passed,
      failed: graded.length - passed,
      average: graded.length ? graded.reduce((a, b) => a + b, 0) / graded.length : null,
    };
  }, [rows]);

  const totalWeight = cats.reduce((a, c) => a + c.weight, 0);
  const ownWeight = cats.filter(c => !isMarksCategory(c.id)).reduce((a, c) => a + c.weight, 0);
  const bloque = cats.find(c => isMarksCategory(c.id));
  // La misma comprobación que el cuaderno, con el bloque en % de la nota final. En una evaluación que aún no
  // tiene nada el bloque no sale en el acta (`cuadernoDe`), pero sigue siendo parte de los pesos del cuaderno:
  // sin contarlo, el acta de una evaluación vacía avisaba de que «los pesos suman 80%»
  const cfgBloque = blockConfig(marksConfigs, clsId, activeSubject);
  const pctBloque = bloque && totalWeight ? (bloque.weight / totalWeight) * 100
    : !bloque && blockActive(cfgBloque, 0) ? Math.round(cfgBloque.points * 100) / 10 : 0;
  const pesos = sumaDePesos(ownWeight, pctBloque);
  /** Cómo sale la nota de «Final de curso», para decirlo en el documento. */
  const textoRegla = period !== CURSO_ENTERO ? '' : porMedia
    ? t('Nota final: media de las evaluaciones ({pesos}).', { pesos: columnas.map(c => `${c.nombre} ${c.peso}`).join(' · ') })
    : t('Nota final: evaluación continua, con todas las notas del curso.');

  const docs = window.electronAPI?.docs;
  const [working, setWorking] = useState<'pdf' | 'print' | null>(null);
  const [preview, setPreview] = useState<{ html: string; title: string } | null>(null);

  const fileBase = () => {
    const slug = (s: string) => s.replace(/\s+/g, '-');
    return `acta-${slug(cls?.name ?? 'clase')}-${slug(activeSubject || 'materia')}-${slug(period)}`;
  };

  /**
   * El acta como documento independiente.
   *
   * Se serializa el nodo ya pintado en vez de reconstruirlo, para que el PDF
   * sea exactamente lo que se está viendo. Las hojas de estilo de la
   * aplicación no viajan, así que se acompañan las reglas del documento.
   */
  function buildActaHtml(): string | null {
    const node = document.getElementById('acta');
    if (!node) return null;
    const title = `${cls?.name ?? ''} · ${activeSubject} · ${period}`.trim();
    const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">` +
      `<title>${esc(title)}</title>` +
      `<style>${DOC_STANDALONE}${DOC_STYLE}</style>` +
      `</head><body>${node.outerHTML}</body></html>`;
  }

  function abrirPreview() {
    const html = buildActaHtml();
    if (!html) { toast(t('Esta clase no tiene alumnos')); return; }
    setPreview({ html, title: `${cls?.name ?? ''} · ${activeSubject} · ${period}`.trim() });
  }

  async function savePdf() {
    const html = buildActaHtml();
    if (!html || !docs) return;
    setWorking('pdf');
    const res = await docs.savePdf(html, fileBase() + '.pdf', { carpeta: CARPETAS.actas });
    setWorking(null);
    if (res.canceled) return;
    if (res.error) { toast(t('No se pudo generar el PDF: {error}', { error: res.error })); return; }
    toast(t('✅ Acta guardada en PDF'));
    if (res.path) docs.reveal(res.path);
  }

  async function printActa() {
    const html = buildActaHtml();
    if (!html || !docs) return;
    setWorking('print');
    const res = await docs.print(html);
    setWorking(null);
    if (res.error) toast(t('No se pudo imprimir: {error}', { error: res.error }));
  }

  /**
   * «Datos en Excel» (1-12-2026; antes, un CSV): el acta en una hoja con los mismos números que el documento y, si
   * hay notas por competencias, sus dos tablas en otras dos (`lib/exportarActa.ts`).
   */
  const [exportando, conExportando] = useExportando();
  async function descargarExcel() {
    if (rows.length === 0 || !cls) { toast(t('Esta clase no tiene alumnos')); return; }
    const escala = escalaClave === 'nota' ? 10 : maxNivel;
    const d: DatosActa = {
      cls, subject: activeSubject, periodo: period, rango, docente: teacherName, curso: course, exportado: isoDate(), t,
      columnas: columnas.map(c => ({ nombre: c.nombre, pct: c.pct })),
      filas: rows.map(r => ({
        n: r.n, nombre: r.student.name, celdas: r.cells, final: r.final,
        calificacion: r.label ? `${r.label.long} (${r.label.short})` : null,
      })),
      textoRegla,
      // Las tablas de competencias, solo si el acta las enseña (como el documento)
      claves: showCompetencias && hayClave ? {
        titulo: t('Competencias clave'), detalle: t('sobre {n}', { n: escala }),
        columnas: LOMLOE_COMPETENCES.map(c => ({ clave: c.key, texto: t(c.label) })),
        filas: rows.map(r => { const cl = claveDe(r.student.id); return { n: r.n, nombre: r.student.name, valores: LOMLOE_COMPETENCES.map(c => cl[c.key] ?? null) }; }),
      } : null,
      especificas: showCompetencias && hayEspecificas && materiaDeLaClase ? {
        titulo: t('Competencias específicas'), detalle: materiaDeLaClase.entry.nombre,
        columnas: columnasEspecificas.map(c => ({ clave: `CE${c.n}`, texto: c.texto })),
        filas: rows.map(r => { const esp = especificasDe(r.student.id); return { n: r.n, nombre: r.student.name, valores: columnasEspecificas.map(c => esp[c.n] ?? null) }; }),
      } : null,
    };
    await conExportando(async () => {
      try {
        await descargarLibro(libroDelActa(d), archivoDelActa(d), CARPETAS.actas);
        toast(t('✅ Datos descargados'));
      } catch {
        toast(t('No se ha podido crear el Excel.'));
      }
    });
  }

  if (classes.length === 0) {
    return (
      <section className="sec active">
        <div className="pg-hd">
          <div>
            <h1 className="pg-title">{t('Actas de calificaciones')}<AyudaVideo id="actas" /></h1>
            <p className="pg-sub">{t('Documento oficial listo para imprimir o firmar')}</p>
          </div>
        </div>
        <div className="card" style={{ maxWidth: 540, margin: '40px auto', textAlign: 'center', padding: '40px 34px' }}>
          <Users size={36} color="var(--text-3)" style={{ margin: '0 auto 14px' }} />
          <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>{t('Aún no tienes clases')}</h3>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 20 }}>
            {t('El acta se genera con las notas del cuaderno de una clase.')}
          </p>
          <button className="btn-accent" onClick={() => onNav('classes')}>
            {t('Ir a Mis Clases')} <ArrowRight size={14} />
          </button>
        </div>
      </section>
    );
  }

  const today = new Date();

  return (
    <section className="sec active">
      <style>{DOC_STYLE + SCREEN_STYLE + PRINT_FALLBACK_STYLE}</style>

      <div className="pg-hd no-print">
        <div>
          <h1 className="pg-title">{t('Actas de calificaciones')}<AyudaVideo id="actas" /></h1>
          <p className="pg-sub">
            {rows.length > 0
              ? `${cls?.name}${activeSubject ? ` · ${activeSubject}` : ''} · ${t(period)} · ${t('{n}/{total} calificados', { n: stats.graded, total: stats.total })}`
              : t('Documento oficial listo para imprimir o firmar')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" onClick={() => void descargarExcel()} disabled={rows.length === 0 || exportando} aria-busy={exportando}>
            <FileSpreadsheet size={14} />{exportando ? t('Preparando el Excel…') : t('Datos en Excel')}
          </button>

          <button className="btn-ghost" onClick={abrirPreview} disabled={rows.length === 0}>
            <Eye size={14} />{t('Vista previa')}
          </button>

          {docs ? (
            <>
              <button className="btn-ghost" onClick={printActa} disabled={rows.length === 0 || working !== null}>
                {working === 'print'
                  ? <><span className="spin" />{t('Preparando…')}</>
                  : <><Printer size={15} />{t('Imprimir')}</>}
              </button>
              <button className="btn-accent" onClick={savePdf} disabled={rows.length === 0 || working !== null}>
                {working === 'pdf'
                  ? <><span className="spin" />{t('Generando…')}</>
                  : <><FileDown size={15} />{t('Guardar en PDF')}</>}
              </button>
            </>
          ) : (
            // En el navegador no hay proceso que genere el PDF: solo queda el
            // diálogo del sistema, que ya permite «Guardar como PDF».
            <button className="btn-accent" onClick={() => window.print()} disabled={rows.length === 0}>
              <Printer size={15} />{t('Imprimir o guardar en PDF')}
            </button>
          )}
        </div>
      </div>

      {/* ── Controles: una barra (clase, materia, periodo) y las opciones del documento ── */}
      <div className="toolbar stack no-print">
        <div className="toolbar-row">
          <ClassChips classes={classes} value={clsId} onChange={setClassId} />
          {subjects.length > 1 && (
            <>
              <span className="toolbar-sep" aria-hidden="true" />
              <span className="toolbar-label" id="rec-subject-label">{t('Acta de')}</span>
              <div className="chip-row" role="group" aria-labelledby="rec-subject-label">
                {subjects.map(s => {
                  const on = s === activeSubject;
                  return (
                    <button key={s} type="button" className={`chip sm accent${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setSubject(s)}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <span className="toolbar-spacer" />
          <SelectorEvaluacion ev={ev} queCuenta={t('El acta cuenta las notas y las evaluaciones de estas fechas.')} />
          {rango && roster.length > 0 && stats.graded === 0 && (
            <span className="acta-fechas" role="status">{t('No hay notas entre estas fechas. Cambia las fechas o elige «Final de curso».')}</span>
          )}
          {textoRegla && (
            <span className="acta-fechas">
              {textoRegla}{' '}
              <button type="button" className="ev-enlace" onClick={() => onNav('notebook')}>{t('Cambiar la regla en el Cuaderno')}</button>
            </span>
          )}
        </div>

        <div className="toolbar-row" style={{ gap: 18 }}>
          <Toggle label={t('Desglose por categorías')} on={showCategories} onChange={setShowCategories} />
          <Toggle label={t('Calificación en palabras')} on={showLabel} onChange={setShowLabel} />
          <Toggle label={t('Pie de firma')} on={showSignature} onChange={setShowSignature} />
          <Toggle label={t('Evaluación por competencias')} on={showCompetencias} onChange={setShowCompetencias} />
          {showCompetencias && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-2)' }}>
              {t('Escala de las competencias clave')}
              <select className="tb-select" value={escalaClave} onChange={e => setEscalaClave(e.target.value as 'nivel' | 'nota')}>
                <option value="nivel">{`1-${maxNivel}`}</option>
                <option value="nota">1-10</option>
              </select>
            </label>
          )}
        </div>

        {!pesos.ok && cats.length > 0 && (
          <p style={{ fontSize: 12.5, color: 'var(--warn)', marginTop: 12, lineHeight: 1.5 }}>
            <strong>{t('Atención:')}</strong> {t('los pesos de las categorías suman {n}%, no 100%. La nota final se calcula igualmente en proporción, pero revisa el cuaderno antes de firmar el acta.', { n: pesos.total.toLocaleString(locale) })}
          </p>
        )}
      </div>

      {/* ── El documento ── */}
      {rows.length === 0 ? (
        <div className="card no-print" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <p style={{ fontSize: 13.5, color: 'var(--text-2)', marginBottom: 16 }}>
            {t('La clase')} <strong>{cls?.name}</strong> {t('todavía no tiene alumnos.')}
          </p>
          <button className="btn-accent" onClick={() => onNav('classes')}>
            {t('Añadir alumnos')} <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div className="acta-wrap">
          <div id="acta" className="acta">
            <header className="acta-hd">
              <h1 className="acta-title">{t('Acta de calificaciones')}</h1>
              <div className="acta-course">{course ? `${t('Curso')} ${course}` : ''}</div>
            </header>

            <dl className="acta-meta">
              <div><dt>{t('Grupo')}</dt><dd>{cls?.name}</dd></div>
              <div><dt>{t('Materia')}</dt><dd>{activeSubject || '—'}</dd></div>
              <div><dt>{t('Periodo')}</dt><dd>{textoPeriodo}</dd></div>
              <div><dt>{t('Docente')}</dt><dd>{teacherName || '—'}</dd></div>
            </dl>

            <div className="acta-scroll">
              <table className="acta-table">
                <thead>
                  <tr>
                    <th className="c-n">{t('Nº')}</th>
                    <th className="c-name">{t('Alumno/a')}</th>
                    {showCategories && columnas.map(c => (
                      <th key={c.id} className="c-num">
                        {c.nombre}
                        <span className="c-weight">{c.peso}</span>
                      </th>
                    ))}
                    <th className="c-num c-final">{t('Nota')}</th>
                    {showLabel && <th className="c-label">{t('Calificación')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.student.id}>
                      <td className="c-n">{r.n}</td>
                      <td className="c-name">{r.student.name}</td>
                      {showCategories && r.cells.map((v, i) => (
                        <td key={columnas[i].id} className="c-num">{num(v, locale)}</td>
                      ))}
                      <td className={`c-num c-final${r.final !== null && r.final < 5 ? ' c-fail' : ''}`}>
                        {num(r.final, locale)}
                      </td>
                      {showLabel && (
                        <td className="c-label">
                          {r.label ? <>{r.label.long} <span className="c-short">({r.label.short})</span></> : '—'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="acta-sum">
              <span><b>{stats.total}</b> {t('alumnos')}</span>
              <span><b>{stats.passed}</b> {t('con calificación positiva')}</span>
              <span><b>{stats.failed}</b> {t('negativa')}</span>
              {stats.graded < stats.total && (
                <span className="acta-sum-warn"><b>{stats.total - stats.graded}</b> {t('sin calificar')}</span>
              )}
              <span>{t('Media del grupo')} <b>{num(stats.average, locale)}</b></span>
            </div>
            {textoRegla && <p className="acta-regla">{textoRegla}</p>}

            {showSignature && (
              <footer className="acta-foot">
                <p className="acta-place">
                  {t('A día {day} de {month} del año {year}', {
                    day: today.getDate(),
                    month: lang !== 'en' ? monthLabel(today.getMonth(), locale).toLowerCase() : monthLabel(today.getMonth(), locale),
                    year: today.getFullYear(),
                  })}
                </p>
                <div className="acta-sign">
                  <div className="acta-sign-line" />
                  <div className="acta-sign-name">{t('Fdo.: {name}', { name: teacherName || '________________' })}</div>
                </div>
              </footer>
            )}

            {showCompetencias && (hayClave || hayEspecificas) && (
              <div className="acta-comp">
                <h2 className="acta-comp-title">{t('Evaluación por competencias')}</h2>
                <div className="acta-comp-meta">{cls?.name} · {activeSubject} · {textoPeriodo}</div>

                {hayClave && (
                  <>
                    <h3 className="acta-comp-sub">{t('Competencias clave')} · {t('sobre {n}', { n: escalaClave === 'nota' ? 10 : maxNivel })}</h3>
                    <div className="acta-scroll">
                      <table className="acta-table comp-table">
                        <thead>
                          <tr>
                            <th className="c-n">{t('Nº')}</th>
                            <th className="c-name">{t('Alumno/a')}</th>
                            {LOMLOE_COMPETENCES.map(c => <th key={c.key} className="c-num" title={t(c.label)}>{c.key}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map(r => {
                            const cl = claveDe(r.student.id);
                            return (
                              <tr key={r.student.id}>
                                <td className="c-n">{r.n}</td>
                                <td className="c-name">{r.student.name}</td>
                                {LOMLOE_COMPETENCES.map(c => <td key={c.key} className="c-num">{num(cl[c.key] ?? null, locale)}</td>)}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {hayEspecificas && (
                  <>
                    <h3 className="acta-comp-sub">{t('Competencias específicas')} · {materiaDeLaClase!.entry.nombre}</h3>
                    <div className="acta-scroll">
                      <table className="acta-table comp-table">
                        <thead>
                          <tr>
                            <th className="c-n">{t('Nº')}</th>
                            <th className="c-name">{t('Alumno/a')}</th>
                            {columnasEspecificas.map(c => <th key={c.n} className="c-num" title={c.texto}>{`CE${c.n}`}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map(r => {
                            const esp = especificasDe(r.student.id);
                            return (
                              <tr key={r.student.id}>
                                <td className="c-n">{r.n}</td>
                                <td className="c-name">{r.student.name}</td>
                                {columnasEspecificas.map(c => <td key={c.n} className="c-num">{num(esp[c.n] ?? null, locale)}</td>)}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <DocPreview open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''} html={preview?.html ?? ''} />
    </section>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--text-2)' }}>
      <input type="checkbox" checked={on} onChange={e => onChange(e.target.checked)} style={{ width: 15, height: 15, cursor: 'pointer' }} />
      {label}
    </label>
  );
}

/**
 * Aspecto del documento. Se usa igual en pantalla y en el archivo que se
 * exporta, para que lo que ves sea exactamente lo que sale impreso.
 */
const DOC_STYLE = `
.acta {
  width: 100%; background: #fff; color: #111827;
  font-family: Georgia, 'Times New Roman', serif;
}
.acta-hd { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 12px; margin-bottom: 4px; }
.acta-title { font-size: 25px; font-weight: 700; margin: 0 0 4px; letter-spacing: -0.01em; }
.acta-course { font-size: 12.5px; color: #6b7280; font-family: var(--font); }

.acta-meta {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 0;
  border-bottom: 1px solid #d1d5db; margin: 0 0 16px;
}
.acta-meta > div { padding: 11px 12px 11px 0; }
.acta-meta dt { font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; color: #6b7280; font-family: var(--font); font-weight: 700; margin-bottom: 3px; }
.acta-meta dd { font-size: 13.5px; font-weight: 700; margin: 0; }

.acta-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.acta-table thead th {
  font-family: var(--font); font-size: 9.5px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 0.05em; color: #374151; text-align: center;
  padding: 7px 5px; border-bottom: 1.5px solid #111827; vertical-align: bottom;
}
.acta-table th.c-name { text-align: left; }
.acta-table .c-weight { display: block; font-weight: 600; color: #9ca3af; letter-spacing: 0; margin-top: 2px; }
.acta-table tbody td { padding: 6px 5px; border-bottom: 0.5px solid #e5e7eb; text-align: center; }
.acta-table td.c-name { text-align: left; font-weight: 600; }
.acta-table .c-n { width: 30px; color: #9ca3af; font-size: 11px; }
.acta-table .c-num { width: 62px; font-variant-numeric: tabular-nums; }
.acta-table .c-final { font-weight: 700; font-size: 13px; }
.acta-table .c-fail { color: #b91c1c; }
.acta-table .c-label { width: 118px; text-align: left; font-size: 11.5px; padding-left: 10px; }
.acta-table .c-short { color: #9ca3af; }
.acta-table tbody tr:nth-child(even) { background: #fafafa; }

.acta-sum {
  display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 13px; padding-top: 11px;
  border-top: 1.5px solid #111827; font-family: var(--font); font-size: 11.5px; color: #4b5563;
}
.acta-sum b { color: #111827; }
.acta-sum-warn b { color: #b45309; }

.acta-regla { font-family: var(--font); font-size: 11px; color: #6b7280; margin: 8px 0 0; }

.acta-foot { margin-top: 30px; }
.acta-place { font-size: 12.5px; margin-bottom: 34px; }
.acta-sign { width: 205px; }
.acta-sign-line { border-bottom: 1px solid #111827; margin-bottom: 6px; }
.acta-sign-name { font-size: 12px; }

/* Reparto entre páginas: vale tanto en el PDF como en la impresora. */
.acta-table thead { display: table-header-group; }
.acta-table tr { break-inside: avoid; page-break-inside: avoid; }
.acta-foot { break-inside: avoid; page-break-inside: avoid; }
.acta-table tbody tr:nth-child(even) {
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}

/* Segunda página: evaluación por competencias */
.acta-comp { page-break-before: always; break-before: page; margin-top: 18px; }
.acta-comp-title { font-size: 16px; font-weight: 700; margin: 0 0 2px; }
.acta-comp-meta { font-size: 11.5px; color: #6b7280; font-family: var(--font); margin: 0 0 12px; }
.acta-comp-sub { font-size: 12.5px; font-weight: 700; margin: 16px 0 6px; color: #1f2937; text-transform: uppercase; letter-spacing: 0.03em; }
.comp-table { font-size: 10.5px; }
.comp-table thead th { font-size: 9px; }
.comp-table .c-num { width: 40px; }
.comp-table .c-name { width: 140px; }
`;

/**
 * Solo en pantalla: la hoja se presenta como una tarjeta centrada, con el
 * ancho de un A4 apaisado para que la previsualización sea fiel al PDF.
 */
const SCREEN_STYLE = `
.acta-wrap { display: flex; justify-content: center; }
.acta {
  max-width: 297mm; padding: 13mm 14mm; border-radius: 4px;
  border: 0.5px solid var(--border); box-shadow: 0 6px 26px rgba(0,0,0,0.09);
}

/* En el móvil la hoja no cabe: menos margen, datos en dos columnas y la tabla se desplaza hacia los lados dentro de la tarjeta */
@media (max-width: 760px) {
  .acta-wrap { display: block; min-width: 0; }
  .acta { padding: 18px 14px; }
  .acta-title { font-size: 21px; }
  .acta-meta { grid-template-columns: repeat(2, 1fr); }
  .acta-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .acta-scroll .acta-table { min-width: 480px; }
  .acta-scroll .comp-table { min-width: 540px; }
  /* El nombre del alumno se queda fijo a la izquierda mientras se desliza la tabla */
  .acta-scroll .c-name { position: sticky; left: 0; z-index: 1; background: #fff; padding-left: 8px; box-shadow: 6px 0 6px -6px rgba(0,0,0,0.18); }
  .acta-scroll tbody tr:nth-child(even) .c-name { background: #fafafa; }
}
`;

/**
 * Respaldo para el navegador, donde no existe el proceso de Electron que abre
 * el documento aparte: hay que ocultar la aplicación con `visibility`. Es el
 * truco que dejaba la previsualización en blanco, así que en el escritorio ya
 * no se usa.
 */
const PRINT_FALLBACK_STYLE = `
@media print {
  body * { visibility: hidden; }
  #acta, #acta * { visibility: visible; }
  #acta {
    position: absolute; left: 0; top: 0; width: 100%;
    padding: 0; border: none; box-shadow: none; border-radius: 0;
  }
  .no-print { display: none !important; }
  @page { size: A4 landscape; margin: 13mm 14mm; }
}
`;

/**
 * Lo que necesita el documento cuando viaja solo, fuera de la aplicación:
 * las variables de color que usa y el tamaño de página. Los márgenes los pone
 * la propia impresión, por eso aquí el cuerpo va sin relleno.
 */
const DOC_STANDALONE = `
:root {
  --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --border: #e2e8f0;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
@page { size: A4 landscape; margin: 13mm 14mm; }
`;
