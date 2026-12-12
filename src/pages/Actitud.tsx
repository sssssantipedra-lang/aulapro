/**
 * Anotar actitud: toda la clase en una lista, con un botón por anotación en
 * cada fila (Participa, Buen comportamiento, Sin tarea…). Un toque, una
 * anotación; sin sentar antes a nadie en la Distribución de aula (decisión
 * del dueño, 11-10-2026: anotar desde las mesas quedaba escondido).
 *
 * Las anotaciones son las mismas de siempre y cuentan en el bloque «Trabajo
 * diario y actitud» del cuaderno (ver services/classMarks.ts). Se abre en la
 * clase que toca según el horario, o en la que pida el Cuaderno.
 */
import { useEffect, useMemo, useState } from 'react';
import { RegistroAnotaciones } from '../components/actitud/RegistroAnotaciones';
import { MOTIVO_MAX, limpiarMotivo } from '../lib/registroAnotaciones';
import { AyudaVideo } from '../components/AyudaVideo';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Flag, Flame, NotebookPen, Pencil, Undo2, Users, Volume2, VolumeX, X } from 'lucide-react';
import type { AttendanceMap, Class, ClassMark, ClassMarkType, MarksBlockConfig, ScheduleBlock, Student } from '../types';
import {
  nombreDelBloque, EF_MARK_TYPES, MARK_TYPES, blockConfig, esAsignaturaEF, markTypeInfo, marksFor, studentBlock, targetLabel,
} from '../services/classMarks';
import { useClaseActiva } from '../hooks/useClaseActiva';
import { useActitudPedido } from '../lib/actitudNav';
import { markIcon } from '../lib/markIcons';
import { isoDate, prettyDate, shiftDate } from '../lib/utils';
import { ClassChips } from '../components/ui/ClassChips';
import { useI18n } from '../i18n';
import { compararAlumnos } from '../lib/alumnado';
import { racha } from '../lib/racha';
import { cuentaEn, EN_FRASE, periodoDeHoy } from '../lib/periodos';
import { guardarSonido, sonar, sonidoActivo } from '../lib/sonidos';

interface Props {
  classes: Class[];
  students: Student[];
  classMarks: ClassMark[];
  marksConfigs: Record<string, MarksBlockConfig>;
  /** Para marcar a quien tiene falta ese día. */
  attendance: AttendanceMap;
  /** Ya no se usa (20-11-2026): el horario llega por contexto a la regla común (`useClaseActiva`). */
  scheduleBlocks?: ScheduleBlock[];
  onAdd: (m: ClassMark, label: string) => void;
  onDelete: (id: string, label: string) => void;
  /** Escribe o cambia el motivo de una anotación (registro por alumno, 12-12-2026). */
  onMotivo?: (id: string, motivo: string | undefined, label: string) => void;
  onNav: (s: string) => void;
}

/** Si una anotación suma a la nota (las de EF y las de aula son distintas). */
const suma = (tipo: ClassMarkType) => !!markTypeInfo(tipo)?.positive;

/** En el móvil no cabe «comportamiento» entero bajo el icono. */
const CORTO: Partial<Record<ClassMarkType, string>> = {
  'behavior-good': 'Buen comport.',
  'behavior-bad': 'Mal comport.',
};

export function Actitud({ classes, students, classMarks, marksConfigs, attendance, onAdd, onDelete, onMotivo, onNav }: Props) {
  const { t, locale } = useI18n();
  const pedido = useActitudPedido();
  // Desde el cuaderno llega pedida la clase que se estaba viendo; si no, la regla común
  const [classId, setClassId, llevarClase] = useClaseActiva(classes, pedido?.classId);
  const [subjectPick, setSubject] = useState(pedido?.subject ?? '');
  const [date, setDate] = useState(isoDate());
  const [sonido, setSonido] = useState(sonidoActivo);
  /** La última anotación: de ella salen el «+1» flotante y el rebote del contador (`k` lo repite en cada toque). */
  const [fx, setFx] = useState<{ sid: string; type: ClassMarkType; k: number } | null>(null);
  /** La última anotación de esta visita, para escribirle el motivo sin buscarla (franja de abajo). */
  const [ultimaHecha, setUltimaHecha] = useState<{ id: string; sid: string; label: string } | null>(null);
  /** El motivo que se escribe en la franja; `null` = la franja enseña solo el botón. */
  const [motivo, setMotivo] = useState<string | null>(null);
  /** El alumno cuyo registro está abierto. */
  const [registro, setRegistro] = useState<Student | null>(null);
  // Escape cierra el registro (el editor del motivo, abierto dentro, se cierra antes y no deja pasar la tecla)
  useEffect(() => {
    if (!registro) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setRegistro(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [registro]);

  const cls = classes.find(c => c.id === classId) ?? classes[0];
  const clsId = cls?.id ?? '';
  const subjects = cls ? (cls.subjects?.length ? cls.subjects : [cls.subject]) : [];
  const subject = subjects.includes(subjectPick) ? subjectPick : (subjects[0] ?? '');
  // Primero lo que suma, como se anota más a menudo
  const tipos = [...(esAsignaturaEF(subject) ? EF_MARK_TYPES : MARK_TYPES)].sort((a, b) => Number(b.positive) - Number(a.positive));
  const cfg = blockConfig(marksConfigs, clsId, subject);
  const pct = (Math.round(cfg.points * 100) / 10).toLocaleString(locale);

  const roster = useMemo(
    () => students.filter(s => s.class_id === clsId).sort(compararAlumnos),
    [students, clsId],
  );
  const mine = useMemo(() => (cls ? marksFor(classMarks, cls, subject) : []), [classMarks, cls, subject]);
  /**
   * La nota de cada fila es la del bloque en la evaluación del día que se anota, la misma que cuenta el
   * cuaderno en esa evaluación (20-11-2026, `lib/periodos.ts`): con todas las del curso, en febrero no
   * coincidía con la del cuaderno de la 2.ª. La racha sigue contando todos los días.
   */
  const evaluacion = periodoDeHoy(date);
  const deLaEvaluacion = useMemo(() => mine.filter(m => cuentaEn(m.date, evaluacion, date)), [mine, evaluacion, date]);
  const faltas = attendance[clsId]?.[date] ?? {};

  // La franja del motivo, mientras la última anotación exista (la flecha de deshacer la quita) y sea de esta clase
  const franja = useMemo(() => {
    if (!ultimaHecha) return null;
    const mark = classMarks.find(m => m.id === ultimaHecha.id);
    const alumno = roster.find(x => x.id === ultimaHecha.sid);
    return mark && alumno ? { mark, alumno: alumno.name } : null;
  }, [ultimaHecha, classMarks, roster]);

  function pickClass(id: string) {
    setClassId(id);
    setSubject('');
  }

  function add(student: Student, type: ClassMarkType) {
    const info = markTypeInfo(type);
    if (!info || !cls) return;
    const id = 'mk' + crypto.randomUUID();
    onAdd({
      id,
      class_id: cls.id,
      student_id: student.id,
      type,
      date,
      // Como en la Distribución de aula: solo se guarda si hay donde elegir
      subject: subjects.length > 1 ? subject : undefined,
    }, t(info.label));
    sonar(info.positive ? 'suma' : 'resta');
    setUltimaHecha({ id, sid: student.id, label: t(info.label) });
    setMotivo(null);
    setFx(prev => ({ sid: student.id, type, k: (prev?.k ?? 0) + 1 }));
  }

  function cambiarSonido() {
    const nuevo = !sonido;
    setSonido(nuevo);
    guardarSonido(nuevo);
  }

  if (!cls) {
    return (
      <section className="sec active">
        <div className="pg-hd"><div><h1 className="pg-title">{t('Anotar actitud')}<AyudaVideo id="asistencia-actitud" /></h1></div></div>
        <div className="card" style={{ maxWidth: 540, margin: '40px auto', textAlign: 'center', padding: '40px 34px' }}>
          <Users size={36} color="var(--text-3)" style={{ margin: '0 auto 14px' }} />
          <p style={{ fontSize: 13.5, color: 'var(--text-2)', marginBottom: 18 }}>{t('Para anotar, primero crea una clase con sus alumnos.')}</p>
          <button className="btn-accent" onClick={() => onNav('classes')}>{t('Ir a Mis Clases')} <ArrowRight size={14} /></button>
        </div>
      </section>
    );
  }

  return (
    <section className="sec active">
      <div className="pg-hd">
        <div>
          <h1 className="pg-title">{t('Anotar actitud')}<AyudaVideo id="asistencia-actitud" /></h1>
          <p className="pg-sub">{t('Un toque por anotación. Cuenta en «{name}» del cuaderno.', { name: nombreDelBloque(cfg, t, subject) })}</p>
        </div>
      </div>

      <div className="toolbar">
        <ClassChips classes={classes} value={clsId} onChange={pickClass} />
        {subjects.length > 1 && (
          <div className="chip-row" role="group" aria-label={t('Asignatura')}>
            {subjects.map(s => (
              <button key={s} type="button" className={`chip sm accent${s === subject ? ' on' : ''}`} aria-pressed={s === subject} onClick={() => setSubject(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        <button
          type="button" className="ico-btn" style={{ marginLeft: 'auto' }}
          onClick={cambiarSonido} aria-pressed={sonido}
          title={sonido ? t('Silenciar el sonido al anotar') : t('Activar el sonido al anotar')}
          aria-label={sonido ? t('Silenciar el sonido al anotar') : t('Activar el sonido al anotar')}
        >
          {sonido ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>

      <p className={`act-info${cfg.enabled === false ? ' off' : ''}`}>
        <Flag size={14} aria-hidden="true" />
        <span>
          {cfg.enabled === false
            ? t('En esta asignatura el bloque «{name}» está desactivado: las anotaciones se guardan, pero no cuentan en la nota.', { name: nombreDelBloque(cfg, t, subject) })
            : t('Pesa un {n}% de la nota final. Cada anotación suma o resta {step} en su parte.', { n: pct, step: cfg.step.toLocaleString(locale) })}
        </span>
        <button type="button" className="mk-link" onClick={() => { llevarClase(); onNav('notebook'); }}>
          {t('Ajustar en el cuaderno')} <ArrowRight size={12} />
        </button>
      </p>

      {roster.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <p style={{ fontSize: 13.5, color: 'var(--text-2)', marginBottom: 16 }}>
            {t('La clase')} <strong>{cls.name}</strong> {t('todavía no tiene alumnos.')}
          </p>
          <button className="btn-accent" onClick={() => onNav('classes')}>{t('Añadir alumnos')} <ArrowRight size={14} /></button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="card-bar">
            <button className="ico-btn" onClick={() => setDate(d => shiftDate(d, -1))} title={t('Día anterior')} aria-label={t('Día anterior')}>
              <ChevronLeft size={17} />
            </button>
            <div style={{ flex: 1, minWidth: 140 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--text)' }}>{prettyDate(date, locale)}</div>
              {date === isoDate() && <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{t('Hoy')}</div>}
            </div>
            <button className="ico-btn" onClick={() => setDate(d => shiftDate(d, 1))} title={t('Día siguiente')} aria-label={t('Día siguiente')}>
              <ChevronRight size={17} />
            </button>
            {date !== isoDate() && (
              <button className="btn-ghost" style={{ fontSize: 12.5 }} onClick={() => setDate(isoDate())}>
                <CalendarDays size={13} />{t('Hoy')}
              </button>
            )}
            <span className="act-nota-hd">{t('Nota')}</span>
          </div>

          {roster.map((s, i) => {
            const suyas = mine.filter(m => m.student_id === s.id);
            const deHoy = suyas.filter(m => m.date === date);
            const nota = studentBlock(deLaEvaluacion.filter(m => m.student_id === s.id), cfg).total;
            const falta = faltas[s.id] === 'absent';
            const ultima = deHoy[deHoy.length - 1];
            const dias = racha(mine, s.id, date, suma);
            return (
              <div key={s.id} className={`act-row${falta ? ' falta' : ''}`}>
                <span className="act-num">{i + 1}</span>
                <span className="act-name">
                  <button type="button" className="act-name-btn" onClick={() => setRegistro(s)}
                    title={t('Ver el registro de anotaciones de {name}', { name: s.name })}>
                    {s.name}
                  </button>
                  {falta && <span className="act-falta">{t('Falta')}</span>}
                  {dias >= 2 && (
                    <span className="act-racha" title={t('Racha de {n} días de clase seguidos sumando', { n: dias })}>
                      <Flame size={12} aria-hidden="true" />{dias}
                    </span>
                  )}
                </span>
                <div className="act-opts" role="group" aria-label={s.name}>
                  {tipos.map(tp => {
                    const n = deHoy.filter(m => m.type === tp.id).length;
                    const label = t(tp.label);
                    return (
                      <button
                        key={tp.id} type="button"
                        className={`act-opt ${tp.positive ? 'pos' : 'neg'}${n > 0 ? ' on' : ''}`}
                        onClick={() => add(s, tp.id)}
                        title={`${label} (${tp.positive ? '+' : '−'} ${t(targetLabel(tp.target, subject))})`}
                        aria-label={n > 0 ? t('{what}, {n} hoy', { what: label, n }) : label}
                      >
                        {markIcon(tp.id, 15)}
                        <span className="act-opt-lbl">{label}</span>
                        <span className="act-opt-corto" aria-hidden="true">{CORTO[tp.id] ? t(CORTO[tp.id]!) : label}</span>
                        {n > 0 && <b key={`n${n}`} className="act-count" aria-hidden="true">{n}</b>}
                        {fx?.sid === s.id && fx.type === tp.id && (
                          <span key={`fx${fx.k}`} className="act-fx" aria-hidden="true">{tp.positive ? '+1' : '−1'}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button" className="act-undo"
                  disabled={!ultima}
                  onClick={() => {
                    if (!ultima) return;
                    const info = markTypeInfo(ultima.type);
                    onDelete(ultima.id, info ? t(info.label) : ultima.type);
                  }}
                  title={t('Deshacer la última anotación de este día')}
                  aria-label={t('Deshacer la última anotación de {name}', { name: s.name })}
                >
                  <Undo2 size={14} />
                </button>
                <span key={fx?.sid === s.id ? fx.k : 0} className={`act-nota${nota >= 5 ? '' : ' baja'}${fx?.sid === s.id ? ' bump' : ''}`} title={t('Nota del bloque en {evaluacion}, sobre 10', { evaluacion: t(EN_FRASE[evaluacion]) })}>
                  {nota.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {franja && onMotivo && (
        <div className="act-ultima" role="region" aria-label={t('Motivo de la última anotación')}>
          {motivo === null ? (
            <>
              <span className="act-ultima-txt">
                {t('{what} a {name}', { what: ultimaHecha!.label, name: franja.alumno })}
                {franja.mark.motivo && <em> · {franja.mark.motivo}</em>}
              </span>
              <button type="button" className="btn-ghost act-ultima-btn" onClick={() => setMotivo(franja.mark.motivo ?? '')}>
                <Pencil size={13} />{franja.mark.motivo ? t('Cambiar el motivo') : t('Añadir el motivo')}
              </button>
              <button type="button" className="ico-btn" onClick={() => setUltimaHecha(null)} title={t('Cerrar')} aria-label={t('Cerrar')}><X size={15} /></button>
            </>
          ) : (
            <form className="act-ultima-form" onSubmit={e => {
              e.preventDefault();
              onMotivo(franja.mark.id, limpiarMotivo(motivo), ultimaHecha!.label);
              setMotivo(null);
              setUltimaHecha(null);
            }}>
              <label className="act-ultima-lbl" htmlFor="act-motivo">{t('Motivo: {what} a {name}', { what: ultimaHecha!.label, name: franja.alumno })}</label>
              <input id="act-motivo" className="finput" autoFocus maxLength={MOTIVO_MAX} value={motivo}
                placeholder={t('Por qué se anota (opcional)')}
                onChange={e => setMotivo(e.target.value)}
                onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setMotivo(null); } }} />
              <button type="submit" className="btn-accent"><Check size={14} />{t('Guardar')}</button>
            </form>
          )}
        </div>
      )}

      <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 12, lineHeight: 1.5 }}>
        {t('Se guarda solo. El número de cada botón es lo anotado ese día; la flecha deshace la última anotación.')}
        {' '}{t('Toca el nombre de un alumno para ver todo lo anotado, con su motivo.')}
      </p>

      <div className={`modal-overlay${registro ? ' open' : ''}`} onClick={e => { if (e.target === e.currentTarget) setRegistro(null); }}>
        {registro && cls && (
          <div className="modal wide" role="dialog" aria-modal="true" aria-labelledby="act-reg-titulo"
            onKeyDown={e => { if (e.key === 'Escape') setRegistro(null); }}>
            <div className="modal-hd">
              <div>
                <div className="modal-title" id="act-reg-titulo"><NotebookPen size={17} style={{ verticalAlign: -3, marginRight: 6 }} />{t('Registro de anotaciones')}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>{registro.name} · {cls.name}</div>
              </div>
              <button className="ico-btn" onClick={() => setRegistro(null)} aria-label={t('Cerrar')} title={t('Cerrar')}><X size={18} /></button>
            </div>
            <RegistroAnotaciones student={registro} cls={cls} classMarks={classMarks}
              onMotivo={(id, m, label) => onMotivo?.(id, m, label)} onDelete={onDelete} />
          </div>
        )}
      </div>
    </section>
  );
}
