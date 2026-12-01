/**
 * El cuaderno, pestaña «Por competencias»: la clase entera, un alumno por
 * fila y una columna por competencia específica de la asignatura, con el
 * currículo de la comunidad del perfil (decisión del dueño, 7-10-2026: el
 * currículo de cada comunidad también en el cuaderno). Las notas salen de las
 * rúbricas y dianas que marcan qué criterios oficiales evalúan, igual que en
 * la Diana competencial, que tiene el detalle de cada alumno criterio a
 * criterio. No cambia la nota del cuaderno. Ver `docs/COMUNIDADES.md`.
 *
 * Va por evaluación, como el cuaderno (20-11-2026): cuentan las evaluaciones
 * con rúbricas y dianas de las fechas de la evaluación elegida, la misma que
 * se ve en «Notas» y en las actas (`useEvaluacionElegida`); en «Curso», todas.
 */
import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useI18n } from '../../i18n';
import { ClassChips } from '../ui/ClassChips';
import { useMateriasOficiales } from '../../hooks/useNotasPorCompetencias';
import { notasDeMateria, resumir, type NotaMateria } from '../../lib/curriculum/evaluacionPorCriterios';
import { citarNormas, type ComunidadId } from '../../lib/curriculum/comunidades';
import { descargarLibro } from '../../lib/hojaCalculo';
import { useExportando } from '../../hooks/useExportando';
import { compararAlumnos } from '../../lib/alumnado';
import { archivoDeCompetencias, libroDeCompetencias } from '../../lib/exportarCompetencias';
import { isoDate } from '../../lib/utils';
import { useToast } from '../ui/Toast';
import type { Class, Evaluation, Student } from '../../types';
import { CARPETAS } from '../../lib/carpetas';
import { useClaseActiva } from '../../hooks/useClaseActiva';
import { useEvaluacionElegida } from '../../hooks/useEvaluacionElegida';
import { SelectorEvaluacion } from '../SelectorEvaluacion';
import { CURSO_ENTERO, EN_FRASE } from '../../lib/periodos';

function Nota({ valor }: { valor: number | null }) {
  const { t, locale } = useI18n();
  if (valor === null) return <span className="ce-sin" aria-label={t('Sin evaluar')}>—</span>;
  const tono = valor < 5 ? 'baja' : valor < 7 ? 'media' : 'alta';
  return (
    <span className={`ce-nota ${tono}`}>
      {valor.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
    </span>
  );
}

export function CompetenciasDeLaClase({ classes, students, evaluations, comunidad, onNav, clase, onClase }: {
  classes: Class[];
  students: Student[];
  evaluations: Evaluation[];
  comunidad: ComunidadId | undefined;
  onNav: (s: string) => void;
  /** La clase que lleva quien la muestra (el cuaderno, que la comparte entre sus pestañas) y cómo cambiarla. */
  clase?: string;
  onClase?: (id: string) => void;
}) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  // Suelta, elige su clase con la regla común; dentro del cuaderno, sigue la del cuaderno
  const [propia, setPropia] = useClaseActiva(classes, clase);
  const classId = clase ?? propia;
  const setClassId = onClase ?? setPropia;
  const cls = classes.find(c => c.id === classId) ?? classes[0] ?? null;
  const { estado, materias, curriculo } = useMateriasOficiales(cls, comunidad);
  const [elegida, setElegida] = useState('');
  const materia = materias.find(m => m.asignatura === elegida) ?? materias[0];
  // La evaluación es la del cuaderno y las actas: lo que se elige aquí vale en «Notas», y al revés
  const ev = useEvaluacionElegida();
  const esCurso = ev.periodo === CURSO_ENTERO;
  const enFrase = t(EN_FRASE[ev.periodo] ?? ev.periodo);

  const alumnos = useMemo(
    // En el orden de la lista, como el cuaderno y el acta
    () => students.filter(s => s.class_id === cls?.id).sort(compararAlumnos),
    [students, cls?.id],
  );
  /** La nota de cada alumno en la materia elegida, competencia a competencia. */
  const deLaEvaluacion = useMemo(() => evaluations.filter(e => ev.cuenta(e.date)), [evaluations, ev]);
  const filas = useMemo(() => (materia
    ? alumnos.map(a => ({ alumno: a, notas: notasDeMateria(materia.entry, materia.grupo, deLaEvaluacion.filter(e => e.student_id === a.id)) }))
    : []), [materia, alumnos, deLaEvaluacion]);
  const competencias: NotaMateria['competencias'] = filas[0]?.notas.competencias ?? [];
  const hayNotas = filas.some(f => f.notas.nota !== null);
  /** Si la materia tiene alguna nota en el resto del curso: sin notas en esta evaluación, no es que falte marcar criterios. */
  const hayEnElCurso = useMemo(() => {
    if (!materia || esCurso) return false;
    const suyos = new Set(alumnos.map(a => a.id));
    const prefijo = `${materia.entry.id}|`;
    return evaluations.some(e => suyos.has(e.student_id) && Object.keys(e.officialCriteriaScores ?? {}).some(k => k.startsWith(prefijo)));
  }, [materia, esCurso, alumnos, evaluations]);
  const cita = curriculo ? citarNormas(curriculo.normas, lang) : '';

  /** Excel de verdad (1-12-2026): una columna por competencia y los números como números (`lib/exportarCompetencias.ts`). */
  const [exportando, conExportando] = useExportando();
  async function exportar() {
    if (!materia || !cls) return;
    const d = {
      cls, asignatura: materia.asignatura, materia: materia.entry.nombre, periodo: ev.periodo, rango: ev.rango,
      exportado: isoDate(), norma: cita, t,
      competencias: competencias.map(c => ({ n: c.n, texto: c.texto })),
      filas: filas.map(f => ({ nombre: f.alumno.name, notas: f.notas.competencias.map(c => c.nota), area: f.notas.nota })),
    };
    await conExportando(async () => {
      try {
        await descargarLibro(libroDeCompetencias(d), archivoDeCompetencias(d), CARPETAS.informes);
      } catch {
        toast(t('No se ha podido crear el Excel.'));
      }
    });
  }

  if (!cls) {
    return <div className="card"><p className="ce-aviso">{t('Para usar el cuaderno de notas, primero crea una clase con sus alumnos.')}</p></div>;
  }

  return (
    <>
      <div className="toolbar">
        <ClassChips classes={classes} value={cls.id} onChange={setClassId} />
        {materias.length > 1 && (
          <>
            <span className="toolbar-sep" aria-hidden="true" />
            <div className="chip-row" role="group" aria-label={t('Asignatura')}>
              {materias.map(m => {
                const on = m.asignatura === materia?.asignatura;
                return (
                  <button key={m.asignatura} type="button" className={`chip sm accent${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setElegida(m.asignatura)}>
                    {m.asignatura}
                  </button>
                );
              })}
            </div>
          </>
        )}
        <span className="toolbar-sep ev-sel-sep" aria-hidden="true" />
        <SelectorEvaluacion ev={ev} queCuenta={t('Aquí cuentan las evaluaciones con rúbricas y dianas hechas en estas fechas.')} />
        <span className="toolbar-spacer" />
        <button className="tb-btn" onClick={() => void exportar()} disabled={!hayNotas || exportando} aria-busy={exportando}>
          <Download size={14} />{exportando ? t('Preparando el Excel…') : t('Exportar a Excel')}
        </button>
      </div>

      <div className="card">
        <p className="ce-intro">
          {t('La nota de cada competencia específica del currículo oficial, a partir de las rúbricas y dianas que marcan qué criterios evalúan. No cambia la nota del cuaderno. El detalle de cada alumno, criterio a criterio, está en la Diana competencial.')}
        </p>
        {estado === 'sin-nivel' && (
          <>
            <p className="ce-aviso">{t('Indica la etapa y el curso de la clase en Mis Clases para ver sus competencias específicas.')}</p>
            <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => onNav('classes')}>{t('Ir a Mis Clases')}</button>
          </>
        )}
        {estado === 'cargando' && <p className="ce-aviso">{t('Cargando…')}</p>}
        {estado === 'listo' && materias.length === 0 && (
          <p className="ce-aviso">{t('Ninguna asignatura de esta clase tiene materia oficial.')}</p>
        )}
        {materia && !hayNotas && hayEnElCurso && (
          <>
            <p className="ce-aviso" role="status">
              {t('No hay evaluaciones con criterios oficiales en {evaluacion}. Las que hiciste en otras fechas siguen en su evaluación y en «Curso».', { evaluacion: enFrase })}
            </p>
            <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => ev.elegir(CURSO_ENTERO)}>{t('Ver todo el curso')}</button>
          </>
        )}
        {materia && !hayNotas && !hayEnElCurso && (
          <>
            <p className="ce-aviso">
              {t('Aún no hay notas: en Rúbricas y Dianas, marca qué criterios oficiales evalúa cada criterio o ítem, y evalúa con ellos.')}
            </p>
            <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => onNav('rubrics')}>{t('Ir a Rúbricas')}</button>
          </>
        )}
        {materia && hayNotas && (
          <>
            {!esCurso && (
              <p className="pc-periodo">{t('Notas de {evaluacion}: solo cuentan las evaluaciones hechas en sus fechas.', { evaluacion: enFrase })}</p>
            )}
            <div className="ce-tabla-envoltorio ce-clase-envoltorio">
              <table className="ce-tabla ce-clase">
                <thead>
                  <tr>
                    <th scope="col">{t('Alumno')}</th>
                    {competencias.map(c => (
                      <th key={c.n} scope="col" title={c.texto}>{t('CE{n}', { n: c.n })}</th>
                    ))}
                    <th scope="col">{t('Área')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.map(({ alumno, notas }) => (
                    <tr key={alumno.id}>
                      <th scope="row">{alumno.name}</th>
                      {notas.competencias.map(c => <td key={c.n}><Nota valor={c.nota} /></td>)}
                      <td><Nota valor={notas.nota} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ol className="ce-leyenda">
              {competencias.map(c => (
                <li key={c.n}><strong>{t('CE{n}', { n: c.n })}</strong> <span title={c.texto}>{resumir(c.texto, 120)}</span></li>
              ))}
            </ol>
          </>
        )}
        {materia && cita && (
          <p className="ce-cita">{t('{materia}, según {norma}.', { materia: materia.entry.nombre, norma: cita })}</p>
        )}
      </div>
    </>
  );
}
