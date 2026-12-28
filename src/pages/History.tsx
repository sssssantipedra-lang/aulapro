import { Fragment, lazy, Suspense, useState, useMemo } from 'react';
import { Plus, ChevronDown, ChevronUp, Search, ClipboardList, Pencil, Trash2, X } from 'lucide-react';
import type { Evaluation, Class, Student, Rubric, EvalDiana } from '../types';
import { useI18n } from '../i18n';
import { compararNombres } from '../lib/alumnado';
import { esRegistro } from '../lib/registro';
import { CorregirRegistro } from '../components/evaluar/CorregirRegistro';

// Las ventanas de evaluar, para corregir una evaluación: solo se cargan al pulsar «Corregir»
const EvalRubricaModal = lazy(() => import('./Rubrics').then(m => ({ default: m.EvalModal })));
const EvalDianaModal = lazy(() => import('./EvalDianas').then(m => ({ default: m.DianaEvalModal })));

interface Props {
  evaluations: Evaluation[];
  classes: Class[];
  students: Student[];
  rubrics: Rubric[];
  dianas: EvalDiana[];
  onOpenEval: (rubricId: string, studentId: string, classId: string) => void;
  /** Quitar una evaluación equivocada: sale del Historial, de las medias y, si llevó nota, del cuaderno. */
  onDeleteEval?: (id: string) => void;
  /** Corregir una evaluación: se abre la ventana del instrumento con lo marcado y, al guardar, se actualiza esa (20-11-2026). */
  onUpdateEval?: (ev: Evaluation) => void;
  /** Autoevaluaciones guardadas (de las antiguas apps): si hay alguna, un botón lleva a ellas (`lib/actividadesMoviles.ts`). */
  autoevaluaciones?: number;
  onVerAutoevaluaciones?: () => void;
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function evalTotalScore(e: Evaluation): { sum: number; max: number } {
  const values = Object.values(e.scores);
  // El tope lo guarda la propia evaluación: la escala del instrumento pudo
  // cambiar después. Sin `max_level` son las evaluaciones de cuatro niveles.
  return { sum: values.reduce((a, v) => a + v, 0), max: values.length * (e.max_level ?? 4) };
}

function ScoreBar({ score, max }: { score: number; max: number }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  const color = pct >= 75 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--danger)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 48, height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: color, transition: 'width 0.3s' }} />
      </div>
    </div>
  );
}

function ExpandedRow({ evaluation, rubric, diana, onDelete, onCorregir }: {
  evaluation: Evaluation; rubric: Rubric | undefined; diana: EvalDiana | undefined; onDelete?: () => void; onCorregir?: () => void;
}) {
  const { t } = useI18n();
  // Los ítems de una diana cumplen aquí el papel de los criterios: los dos
  // tienen id, nombre y descriptores por nivel.
  const criteria: { id: string; name: string; descriptors?: Record<number, string> }[] =
    rubric?.criteria ?? diana?.items.map(i => ({ id: i.id, name: i.name, descriptors: i.descriptors })) ?? [];

  return (
    <tr>
      <td colSpan={7} style={{ padding: '0 0 2px 0', background: 'var(--accent-l)' }}>
        <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
            {Object.entries(evaluation.scores).map(([key, val]) => {
              const criterion = criteria.find(c => c.id === key);
              const name = criterion?.name ?? key;
              const descriptor = criterion?.descriptors?.[val] ?? '';
              const pct = (val / (evaluation.max_level ?? 4)) * 100;
              const scoreColor = pct >= 75 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--danger)';
              return (
                <div
                  key={key}
                  style={{
                    padding: '10px 12px', borderRadius: 10,
                    background: 'var(--card)', border: '0.5px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 700, color: 'var(--text)',
                      flex: 1, minWidth: 0, overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 8,
                    }}>
                      {name}
                    </span>
                    <span style={{
                      fontSize: 11, fontWeight: 900, flexShrink: 0,
                      padding: '2px 8px', borderRadius: 99,
                      background: `${scoreColor}18`, color: scoreColor,
                      border: `1px solid ${scoreColor}44`,
                    }}>
                      {val}/4
                    </span>
                  </div>
                  {descriptor && (
                    <p style={{ fontSize: 11, color: 'var(--text-3)', margin: 0, lineHeight: 1.45 }}>{descriptor}</p>
                  )}
                  <div style={{ marginTop: 6, height: 3, borderRadius: 2, background: 'var(--border)', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: scoreColor }} />
                  </div>
                </div>
              );
            })}
          </div>
          {evaluation.notes && (
            <div style={{
              padding: '10px 14px', borderRadius: 8,
              background: 'var(--warn-bg)', border: '1px solid rgba(245,158,11,0.35)',
              fontSize: 12.5, color: 'var(--warn-fg)', lineHeight: 1.5,
            }}>
              <strong style={{ fontWeight: 700 }}>{t('Notas:')} </strong>{evaluation.notes}
            </div>
          )}
          {(onDelete || onCorregir) && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              {onCorregir && (
                <button type="button" className="btn-ghost" onClick={onCorregir}>
                  <Pencil size={14} />{t('Corregir')}
                </button>
              )}
              {onDelete && <button type="button" className="btn-ghost" style={{ color: 'var(--danger)' }}
                onClick={() => {
                  if (window.confirm(t('¿Eliminar esta evaluación de {name}? Deja de contar en las medias y en las competencias. En el cuaderno, su nota pasa a ser la de la evaluación anterior con este instrumento o, si no hay otra, la casilla se queda vacía.', { name: evaluation.student_name }))) onDelete();
                }}>
                <Trash2 size={14} />{t('Eliminar esta evaluación')}
              </button>}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export function History({ evaluations, classes, students, rubrics, dianas, onOpenEval, onDeleteEval, onUpdateEval, autoevaluaciones = 0, onVerAutoevaluaciones }: Props) {
  const { t, locale } = useI18n();
  const [filterClassId, setFilterClassId] = useState('');
  const [filterStudentId, setFilterStudentId] = useState('');
  const [filterRubricId, setFilterRubricId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  /** La evaluación que se está corrigiendo, con su instrumento (si se borró el instrumento, no se puede corregir). */
  const [corrigiendoId, setCorrigiendoId] = useState<string | null>(null);
  const corrigiendo = corrigiendoId ? evaluations.find(e => e.id === corrigiendoId) : undefined;
  const rubricaCorregida = corrigiendo && (corrigiendo.instrument ?? 'rubric') === 'rubric' ? rubrics.find(r => r.id === corrigiendo.rubric_id) : undefined;
  const dianaCorregida = corrigiendo && corrigiendo.instrument === 'diana' ? dianas.find(d => d.id === corrigiendo.rubric_id) : undefined;
  const sePuedeCorregir = (ev: Evaluation) => !!onUpdateEval && !!ev.student_id && ev.rubric_id !== 'autoeval'
    && ((ev.instrument ?? 'rubric') === 'rubric' ? rubrics.some(r => r.id === ev.rubric_id) : dianas.some(d => d.id === ev.rubric_id));
  const [sortField, setSortField] = useState<'date' | 'student' | 'rubric' | 'score'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const classStudents = useMemo(
    () => students.filter(s => !filterClassId || s.class_id === filterClassId),
    [students, filterClassId]
  );

  const filtered = useMemo(() => {
    let list = [...evaluations];

    if (filterClassId) list = list.filter(e => e.class_id === filterClassId);
    if (filterStudentId) list = list.filter(e => e.student_id === filterStudentId);
    if (filterRubricId) list = list.filter(e => e.rubric_id === filterRubricId);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(e =>
        e.student_name.toLowerCase().includes(q) ||
        e.rubric_name.toLowerCase().includes(q) ||
        (e.notes ?? '').toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'date') {
        cmp = a.date.localeCompare(b.date);
      } else if (sortField === 'student') {
        cmp = compararNombres(a.student_name, b.student_name);
      } else if (sortField === 'rubric') {
        cmp = a.rubric_name.localeCompare(b.rubric_name);
      } else if (sortField === 'score') {
        const sa = evalTotalScore(a);
        const sb = evalTotalScore(b);
        const pa = sa.max > 0 ? sa.sum / sa.max : 0;
        const pb = sb.max > 0 ? sb.sum / sb.max : 0;
        cmp = pa - pb;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [evaluations, filterClassId, filterStudentId, filterRubricId, searchQuery, sortField, sortDir]);

  function handleSort(field: typeof sortField) {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  function sortIcon(field: typeof sortField) {
    if (sortField !== field) return <ChevronDown size={11} style={{ opacity: 0.3 }} />;
    return sortDir === 'asc'
      ? <ChevronUp size={11} style={{ color: 'var(--accent-d)' }} />
      : <ChevronDown size={11} style={{ color: 'var(--accent-d)' }} />;
  }

  const handleClassFilter = (id: string) => {
    setFilterClassId(id);
    setFilterStudentId('');
    setExpandedId(null);
  };

  return (
    <section className="sec active">
      <div className="pg-hd">
        <div>
          <h1 className="pg-title">{t('Historial')}</h1>
          <p className="pg-sub">
            {t(filtered.length === 1 ? '{n} evaluación' : '{n} evaluaciones', { n: filtered.length })}
            {evaluations.length !== filtered.length ? ` ${t('de {n} totales', { n: evaluations.length })}` : ` ${t('en total')}`}
          </p>
        </div>
        {autoevaluaciones > 0 && onVerAutoevaluaciones && (
          <button type="button" className="btn-ghost" onClick={onVerAutoevaluaciones}>{t('Autoevaluaciones')} ({autoevaluaciones})</button>
        )}
        <button
          className="btn-accent"
          onClick={() => onOpenEval('', '', filterClassId)}
          style={{ gap: 6 }}
        >
          <Plus size={14} />
          {t('Nueva evaluación')}
        </button>
      </div>

      {/* Filtros: una sola barra compacta */}
      <div className="toolbar">
        <div className="tb-search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            placeholder={t('Alumno, rúbrica, notas...')}
            aria-label={t('Buscar')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <select className="tb-select" value={filterClassId} aria-label={t('Clase')} onChange={e => handleClassFilter(e.target.value)}>
          <option value="">{t('Todas las clases')}</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.name} · {c.subject}</option>
          ))}
        </select>
        <select
          className="tb-select" value={filterStudentId} aria-label={t('Alumno')}
          onChange={e => { setFilterStudentId(e.target.value); setExpandedId(null); }}
        >
          <option value="">{t('Todos los alumnos')}</option>
          {classStudents.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          className="tb-select" value={filterRubricId} aria-label={t('Instrumento')}
          onChange={e => { setFilterRubricId(e.target.value); setExpandedId(null); }}
        >
          <option value="">{t('Todos los instrumentos')}</option>
          {rubrics.length > 0 && (
            <optgroup label={t('Rúbricas')}>
              {rubrics.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </optgroup>
          )}
          {dianas.length > 0 && (
            <optgroup label={t('Dianas')}>
              {dianas.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </optgroup>
          )}
          {/* Las autoevaluaciones no salen de ningún instrumento guardado */}
          {evaluations.some(e => e.rubric_id === 'autoeval') && (
            <option value="autoeval">{t('Autoevaluaciones de la Sala')}</option>
          )}
        </select>
        {(filterClassId || filterStudentId || filterRubricId || searchQuery) && (
          <button
            className="tb-btn" type="button"
            onClick={() => { handleClassFilter(''); setFilterRubricId(''); setSearchQuery(''); }}
          >
            <X size={14} />{t('Quitar filtros')}
          </button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-3)' }}>
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
            <ClipboardList size={40} color="var(--border)" />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-2)', marginBottom: 6 }}>
            {t('Sin evaluaciones')}
          </div>
          <div style={{ fontSize: 13, marginBottom: 16 }}>
            {t(evaluations.length === 0
              ? 'Todavía no hay evaluaciones registradas'
              : 'No hay resultados con los filtros actuales')}
          </div>
          <button
            className="btn-accent"
            onClick={() => onOpenEval('', '', filterClassId)}
            style={{ margin: '0 auto', gap: 6 }}
          >
            <Plus size={14} />{t('Nueva evaluación')}
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="rtable">
              <thead>
                <tr>
                  <th
                    style={{ cursor: 'pointer', textAlign: 'left', paddingLeft: 16 }}
                    onClick={() => handleSort('date')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {t('Fecha')} {sortIcon('date')}
                    </span>
                  </th>
                  <th
                    style={{ cursor: 'pointer', textAlign: 'left' }}
                    onClick={() => handleSort('student')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {t('Alumno')} {sortIcon('student')}
                    </span>
                  </th>
                  <th
                    style={{ cursor: 'pointer', textAlign: 'left' }}
                    onClick={() => handleSort('rubric')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {t('Rúbrica')} {sortIcon('rubric')}
                    </span>
                  </th>
                  <th style={{ textAlign: 'left' }}>{t('Clase')}</th>
                  <th
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleSort('score')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {t('Puntuación')} {sortIcon('score')}
                    </span>
                  </th>
                  <th style={{ textAlign: 'left' }}>{t('Notas')}</th>
                  <th style={{ width: 40 }} />
                </tr>
              </thead>
              <tbody>
                {filtered.map(ev => {
                  const { sum, max } = evalTotalScore(ev);
                  const cls = classes.find(c => c.id === ev.class_id);
                  const rubric = rubrics.find(r => r.id === ev.rubric_id);
                  const diana = dianas.find(d => d.id === ev.rubric_id);
                  const isExpanded = expandedId === ev.id;
                  const pct = max > 0 ? (sum / max) * 100 : 0;
                  const scoreColor = pct >= 75 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--danger)';

                  return (
                    <Fragment key={ev.id}>
                      <tr
                        key={ev.id}
                        style={{
                          cursor: 'pointer',
                          background: isExpanded ? 'var(--accent-l)' : undefined,
                          transition: 'background 0.15s',
                        }}
                        onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                      >
                        <td style={{ paddingLeft: 16, fontWeight: 600, color: 'var(--text-2)', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                          {formatDate(ev.date)}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>
                            {ev.student_name}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600 }}>
                            {ev.rubric_name}
                            {ev.instrument === 'diana' && (
                              <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 800, padding: '1px 7px', borderRadius: 99, background: 'var(--accent-l)', color: 'var(--accent-d)' }}>
                                {t(dianas.find(d => d.id === ev.rubric_id)?.tipo === 'registro' ? 'ESCALA' : 'DIANA')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          {cls ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ width: 8, height: 8, borderRadius: '50%', background: cls.color, flexShrink: 0 }} />
                              <span style={{ fontSize: 12.5, color: 'var(--text-2)' }}>{cls.name}</span>
                            </div>
                          ) : (
                            <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>—</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {max > 0 ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                              <span
                                className="score-pill"
                                style={{ background: `${scoreColor}18`, color: scoreColor }}
                              >
                                {ev.instrument === 'diana' && typeof ev.grade === 'number'
                                  ? `${ev.grade.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/10`
                                  : `${sum}/${max}`}
                              </span>
                              <ScoreBar score={sum} max={max} />
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>—</span>
                          )}
                        </td>
                        <td style={{ maxWidth: 200 }}>
                          {ev.notes ? (
                            <span style={{
                              fontSize: 12, color: 'var(--text-3)',
                              display: 'inline-block', maxWidth: 180,
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {ev.notes}
                            </span>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--border)' }}>—</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center', paddingRight: 12 }}>
                          <div style={{ color: 'var(--text-3)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {isExpanded
                              ? <ChevronUp size={15} color="var(--accent-d)" />
                              : <ChevronDown size={15} />
                            }
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <ExpandedRow key={`exp-${ev.id}`} evaluation={ev} rubric={rubric} diana={diana}
                          onDelete={onDeleteEval ? () => { setExpandedId(null); onDeleteEval(ev.id); } : undefined}
                          onCorregir={sePuedeCorregir(ev) ? () => setCorrigiendoId(ev.id) : undefined} />
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div style={{
            padding: '10px 16px', borderTop: '0.5px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: 'var(--surface)',
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
              {t(filtered.length === 1 ? '{n} resultado' : '{n} resultados', { n: filtered.length })}
            </span>
            <button
              className="btn-accent"
              onClick={() => onOpenEval('', '', filterClassId)}
              style={{ gap: 6, padding: '7px 14px', fontSize: 12.5 }}
            >
              <Plus size={13} />
              {t('Nueva evaluación')}
            </button>
          </div>
        </div>
      )}

      {corrigiendo && onUpdateEval && (
        <Suspense fallback={null}>
          {rubricaCorregida && (
            <EvalRubricaModal open rubric={rubricaCorregida} classes={classes} students={students} lawDocument={null}
              evaluations={evaluations} corrigiendo={corrigiendo}
              onClose={() => setCorrigiendoId(null)} onSave={onUpdateEval} onUpdate={onUpdateEval} />
          )}
          {dianaCorregida && !esRegistro(dianaCorregida) && (
            <EvalDianaModal open diana={dianaCorregida} classes={classes} students={students}
              evaluations={evaluations} corrigiendo={corrigiendo}
              onClose={() => setCorrigiendoId(null)} onSave={onUpdateEval} onUpdate={onUpdateEval} />
          )}
          {dianaCorregida && esRegistro(dianaCorregida) && (
            <CorregirRegistro escala={dianaCorregida} evaluacion={corrigiendo}
              onClose={() => setCorrigiendoId(null)} onGuardar={onUpdateEval} />
          )}
        </Suspense>
      )}
    </section>
  );
}
