/**
 * El registro de anotaciones de un alumno (12-12-2026, petición del dueño): todo lo anotado en el aula, día a día,
 * con su hora, si suma o resta, en qué parte del bloque cuenta y el motivo que escribió el docente. Se ve en la
 * ficha del alumno (Mis clases) y al tocar su nombre en «Anotar actitud». Desde aquí se escribe o cambia el motivo
 * y se quita una anotación; y se descarga en Excel. La cuenta está en `lib/registroAnotaciones.ts`.
 */
import { useMemo, useState } from 'react';
import { Check, FileSpreadsheet, Pencil, Trash2, X } from 'lucide-react';
import type { Class, ClassMark, Student } from '../../types';
import { useI18n } from '../../i18n';
import { markIcon } from '../../lib/markIcons';
import { CURSO_ENTERO, EVALUACIONES, periodoDeHoy } from '../../lib/periodos';
import { fromIsoDate, isoDate } from '../../lib/utils';
import {
  MOTIVO_MAX, anotacionesDeAlumno, archivoDeAnotaciones, cuentaDeRegistro, esPositiva, libroDeAnotaciones,
  limpiarMotivo, porDias, textoDeAnotacion, type FiltroSigno,
} from '../../lib/registroAnotaciones';
import { descargarLibro } from '../../lib/hojaCalculo';
import { CARPETAS } from '../../lib/carpetas';
import { useExportando } from '../../hooks/useExportando';
import { useHoy } from '../../hooks/useHoy';

interface Props {
  student: Student;
  cls: Class;
  classMarks: ClassMark[];
  onMotivo: (id: string, motivo: string | undefined, label: string) => void;
  onDelete: (id: string, label: string) => void;
}

/** «1.ª», «2.ª», «3.ª», «Curso»: las fichas del periodo. */
const CORTO: Record<string, string> = {
  [EVALUACIONES[0]]: '1.ª eval.', [EVALUACIONES[1]]: '2.ª eval.', [EVALUACIONES[2]]: '3.ª eval.', [CURSO_ENTERO]: 'Todo el curso',
};

const SIGNOS: { id: FiltroSigno; label: string }[] = [
  { id: 'todas', label: 'Todas@@anotaciones' },
  { id: 'negativas', label: 'Restan' },
  { id: 'positivas', label: 'Suman' },
];

export function RegistroAnotaciones({ student, cls, classMarks, onMotivo, onDelete }: Props) {
  const { t, locale } = useI18n();
  const hoy = useHoy();
  const [periodo, setPeriodo] = useState(() => periodoDeHoy(isoDate()));
  const [signo, setSigno] = useState<FiltroSigno>('todas');
  const [editando, setEditando] = useState<{ id: string; texto: string } | null>(null);
  const [quitando, setQuitando] = useState<string | null>(null);
  const [exportando, exportar] = useExportando();

  const principal = cls.subjects?.length ? cls.subjects[0] : cls.subject;
  const varias = (cls.subjects?.length ?? 0) > 1;
  const suyas = useMemo(
    () => anotacionesDeAlumno(classMarks.filter(m => m.class_id === cls.id), student.id, { periodo, hoy, signo }),
    [classMarks, cls.id, student.id, periodo, hoy, signo],
  );
  const dias = useMemo(() => porDias(suyas), [suyas]);
  const cuenta = cuentaDeRegistro(suyas);
  const diaLargo = (d: string) => {
    const s = fromIsoDate(d).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
  };

  function guardarMotivo(m: ClassMark) {
    if (!editando) return;
    onMotivo(m.id, limpiarMotivo(editando.texto), textoDeAnotacion(m, t, principal).nombre);
    setEditando(null);
  }

  function descargar() {
    void exportar(async () => {
      const signoTxt = signo === 'todas' ? '' : t(SIGNOS.find(s => s.id === signo)!.label);
      const libro = libroDeAnotaciones({
        clase: cls.name, asignaturaPrincipal: principal, alumnos: [{ nombre: student.name, marks: suyas }],
        periodo: t(CORTO[periodo]), signo: signoTxt, exportado: hoy, conAsignatura: varias,
      }, t);
      await descargarLibro(libro, archivoDeAnotaciones(t, hoy, cls.name, student.name), CARPETAS.cuaderno);
    });
  }

  return (
    <div className="reg-an">
      <div className="reg-an-hd">
        <div className="reg-an-cuenta" aria-live="polite">
          <strong>{t('{n} anotaciones', { n: suyas.length })}</strong>
          {suyas.length > 0 && (
            <span>
              <span className="reg-an-pos">{t('{n} suman', { n: cuenta.positivas })}</span>
              {' · '}
              <span className="reg-an-neg">{t('{n} restan', { n: cuenta.negativas })}</span>
            </span>
          )}
        </div>
        <button type="button" className="btn-ghost reg-an-excel" onClick={descargar} disabled={exportando} aria-busy={exportando}>
          <FileSpreadsheet size={14} />{exportando ? t('Preparando el Excel…') : t('Descargar en Excel')}
        </button>
      </div>

      <div className="reg-an-filtros">
        <div className="chip-row" role="group" aria-label={t('Evaluación')}>
          {[...EVALUACIONES, CURSO_ENTERO].map(p => (
            <button key={p} type="button" className={`chip sm accent${p === periodo ? ' on' : ''}`} aria-pressed={p === periodo} onClick={() => setPeriodo(p)}>
              {t(CORTO[p])}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label={t('Qué anotaciones')}>
          {SIGNOS.map(s => (
            <button key={s.id} type="button" className={`chip sm${s.id === signo ? ' on' : ''}`} aria-pressed={s.id === signo} onClick={() => setSigno(s.id)}>
              {t(s.label)}
            </button>
          ))}
        </div>
      </div>

      {dias.length === 0 ? (
        <p className="reg-an-vacio">{t('No hay anotaciones con este filtro.')}</p>
      ) : (
        <ol className="reg-an-dias">
          {dias.map(d => (
            <li key={d.dia}>
              <h4 className="reg-an-dia">{diaLargo(d.dia)}</h4>
              <ul className="reg-an-lista">
                {d.marks.map(m => {
                  const { nombre, parte } = textoDeAnotacion(m, t, principal);
                  const pos = esPositiva(m.type);
                  const ed = editando?.id === m.id ? editando : null;
                  return (
                    <li key={m.id} className={`reg-an-item ${pos ? 'pos' : 'neg'}`}>
                      <span className="reg-an-ico" aria-hidden="true">{markIcon(m.type, 15)}</span>
                      <div className="reg-an-cuerpo">
                        <div className="reg-an-linea">
                          <strong>{nombre}</strong>
                          <span className="reg-an-meta">
                            {pos ? t('Suma en {parte}', { parte }) : t('Resta en {parte}', { parte })}
                            {m.hora ? ` · ${m.hora}` : ''}
                            {varias && m.subject ? ` · ${m.subject}` : ''}
                          </span>
                        </div>
                        {ed ? (
                          <form className="reg-an-editor" onSubmit={e => { e.preventDefault(); guardarMotivo(m); }}>
                            <label className="sr-only" htmlFor={`motivo-${m.id}`}>{t('Motivo')}</label>
                            <input
                              id={`motivo-${m.id}`} className="finput" autoFocus maxLength={MOTIVO_MAX}
                              value={ed.texto} placeholder={t('Por qué se anota (opcional)')}
                              onChange={e => setEditando({ id: m.id, texto: e.target.value })}
                              onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setEditando(null); } }}
                            />
                            <button type="submit" className="ico-btn" title={t('Guardar')} aria-label={t('Guardar el motivo')}><Check size={15} /></button>
                            <button type="button" className="ico-btn" title={t('Cancelar')} aria-label={t('Cancelar')} onClick={() => setEditando(null)}><X size={15} /></button>
                          </form>
                        ) : m.motivo ? (
                          <p className="reg-an-motivo">{m.motivo}</p>
                        ) : (
                          <button type="button" className="mk-link reg-an-anadir" onClick={() => setEditando({ id: m.id, texto: '' })}>
                            <Pencil size={11} />{t('Añadir el motivo')}
                          </button>
                        )}
                      </div>
                      {!ed && (
                        <div className="reg-an-acciones">
                          {quitando === m.id ? (
                            <>
                              <span className="reg-an-pregunta">{t('¿Quitar?')}</span>
                              <button type="button" className="btn-ghost reg-an-si" onClick={() => { setQuitando(null); onDelete(m.id, nombre); }}>{t('Sí, quitar')}</button>
                              <button type="button" className="btn-ghost" onClick={() => setQuitando(null)}>{t('No')}</button>
                            </>
                          ) : (
                            <>
                              {m.motivo && (
                                <button type="button" className="ico-btn" title={t('Cambiar el motivo')} aria-label={t('Cambiar el motivo')}
                                  onClick={() => setEditando({ id: m.id, texto: m.motivo ?? '' })}>
                                  <Pencil size={14} />
                                </button>
                              )}
                              <button type="button" className="ico-btn" title={t('Quitar esta anotación')} aria-label={t('Quitar esta anotación')}
                                onClick={() => setQuitando(m.id)}>
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}
      <p className="reg-an-pie">{t('El motivo se queda en este dispositivo: no va a la IA ni sale en los informes.')}</p>
    </div>
  );
}
