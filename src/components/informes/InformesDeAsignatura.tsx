/**
 * El informe de la asignatura en la pantalla de Informes (13-12-2026): un párrafo corto para la familia por
 * asignatura, sin competencias ni nota. Sale por reglas al instante (`lib/informeAsignatura.ts`) y, si el docente
 * quiere, lo redacta la IA con los mismos hechos ya valorados. Se elige una asignatura de la clase o «Todas», y se
 * hace alumno a alumno o para toda la clase de una vez. Cada párrafo se revisa antes de guardarlo.
 */
import { useMemo, useState } from 'react';
import { Check, Eye, FileDown, FileText, Download, ListChecks, Pencil, PenLine, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import type { AttendanceMap, Class, CompetencyReport, EvalDiana, Evaluation, LearningSituation, ParrafoDeAsignatura, Rubric, Student } from '../../types';
import type { EfData, SesionEF } from '../../types/ef';
import { useI18n } from '../../i18n';
import { useToast } from '../ui/Toast';
import { callGemini } from '../../services/gemini';
import { isoDate, nombreDePila } from '../../lib/utils';
import { compararNombres } from '../../lib/alumnado';
import type { ClaseDelPeriodo } from '../../lib/informeSeguimiento';
import {
  conParrafo, DURANTE, esDeAsignatura, hayQueMejorar, hechosDeAsignatura, limpiarRespuesta, parrafoPorReglas, peticionParaIA,
  soloAsignaturas, type HechosDeAsignatura,
} from '../../lib/informeAsignatura';
import { ANOTACION_PARA_FAMILIA } from '../../lib/informeSeguimiento';
import { useBorrador } from '../../hooks/useBorrador';
import { leerBorrador } from '../../services/borradores';
import { AvisoBorrador, EstadoBorrador } from '../AvisoBorrador';

interface Props {
  cls: Class;
  roster: Student[];
  period: string;
  /** El cuaderno de la clase en la evaluación (`claseDelPeriodo`). */
  clase: ClaseDelPeriodo | null;
  reports: CompetencyReport[];
  attendance: AttendanceMap;
  evaluations: Evaluation[];
  rubrics: Rubric[];
  dianas: EvalDiana[];
  sesiones?: SesionEF[];
  sdas?: LearningSituation[];
  ef?: Pick<EfData, 'pruebas' | 'marcas'>;
  conIA: boolean;
  /** Qué se está generando fuera (PDF o Word): mientras, los botones de salida esperan. */
  working: 'one' | 'all' | 'word' | null;
  onAddReport: (r: CompetencyReport) => void;
  onAddReports?: (rs: CompetencyReport[]) => void;
  onUpdateReport: (r: CompetencyReport) => void;
  onDeleteReport: (id: string) => void;
  onPreview: (list: CompetencyReport[], titulo: string) => void;
  onPdf: (list: CompetencyReport[], nombre: string, modo: 'one' | 'all') => void;
  onWord: (list: CompetencyReport[], nombre: string) => void;
  onTexto: (list: CompetencyReport[], nombre: string) => void;
}

interface Edicion { alumno: string; asignatura: string; texto: string; origen: ParrafoDeAsignatura['origen']; inicial: string }

const asignaturasDe = (c: Class) => (c.subjects?.length ? c.subjects : [c.subject]).filter(Boolean);
const tipoBorrador = (alumno: string, periodo: string, asignatura: string) => `informe-asignatura:${alumno}:${periodo}:${asignatura}` as const;
const slug = (s: string) => s.replace(/\s+/g, '-');
let creados = 0;
const nuevoId = () => 'rpa' + Date.now() + (creados++).toString(36) + Math.random().toString(36).slice(2, 6);
/** Un informe de la asignatura vacío para un alumno, al que se le van poniendo párrafos. */
const vacio = (s: Student, cls: Class, period: string): CompetencyReport => ({
  id: nuevoId(), student_id: s.id, student_name: s.name, class_id: cls.id, period, date: isoDate(), text: '', tipo: 'asignatura',
});

export function InformesDeAsignatura(props: Props) {
  const {
    cls, roster, period, clase, reports, attendance, evaluations, rubrics, dianas, sesiones, sdas, ef, conIA, working,
    onAddReport, onAddReports, onUpdateReport, onDeleteReport, onPreview, onPdf, onWord, onTexto,
  } = props;
  const { t, lang, locale } = useI18n();
  const { toast } = useToast();
  const asignaturas = useMemo(() => asignaturasDe(cls), [cls]);
  /** La asignatura elegida, o `''` para todas. Con una sola, es esa. */
  const [elegida, setElegida] = useState(() => (asignaturas.length === 1 ? asignaturas[0] : ''));
  const elegidas = elegida ? [elegida] : asignaturas;
  const [selected, setSelected] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [generando, setGenerando] = useState<string | null>(null);
  const [lote, setLote] = useState<{ done: number; total: number } | null>(null);

  const reportOf = (alumno: string) => reports.find(r => esDeAsignatura(r) && r.student_id === alumno && r.period === period);
  const parrafoDe = (alumno: string, asignatura: string) => reportOf(alumno)?.asignaturas?.find(p => p.asignatura === asignatura);
  const conAlguno = (alumno: string) => elegidas.some(a => parrafoDe(alumno, a));
  const hechos = (alumno: string, asignatura: string): HechosDeAsignatura | null =>
    (clase ? hechosDeAsignatura({ clase, alumno, asignatura, attendance, evaluations, rubrics, dianas, sesiones, sdas, ef }) : null);
  const durante = t(DURANTE[period] ?? 'durante el curso');
  const porReglas = (s: Student, asignatura: string) => {
    const h = hechos(s.id, asignatura);
    return h ? parrafoPorReglas(h, nombreDePila(s.name), period, t, locale) : '';
  };

  /** Guarda un párrafo en el informe del alumno; si el informe se queda sin ninguno, se elimina. */
  function guardar(s: Student, p: ParrafoDeAsignatura) {
    const previo = reportOf(s.id);
    const base = previo ?? vacio(s, cls, period);
    const r = { ...conParrafo(base, p, asignaturas), date: isoDate() };
    if (!r.asignaturas?.length) { if (previo) onDeleteReport(previo.id); return; }
    if (previo) onUpdateReport(r); else onAddReport(r);
  }

  /** La IA redacta un párrafo con los hechos ya valorados; devuelve el texto o `null`. */
  async function conIAde(s: Student, asignatura: string): Promise<string | null> {
    const h = hechos(s.id, asignatura);
    if (!h?.hayDatos) { toast(t('{name} no tiene datos de {asignatura} en esta evaluación', { name: nombreDePila(s.name), asignatura })); return null; }
    const { system, user } = peticionParaIA(h, nombreDePila(s.name), durante, lang === 'en');
    const raw = await callGemini(system, user, [], {
      onStart: () => setGenerando(`${s.id}|${asignatura}`),
      onEnd: () => setGenerando(null),
      onError: msg => toast(msg),
    }, { thinkingLevel: 'low' });
    const texto = raw ? limpiarRespuesta(raw) : '';
    return texto || null;
  }

  async function redactar(s: Student, asignatura: string) {
    const p = parrafoDe(s.id, asignatura);
    if (p && (p.origen === 'mano' || p.editado) && !window.confirm(t('Has escrito o corregido este párrafo. Si la IA lo redacta, se pierde lo que escribiste. ¿Continuar?'))) return;
    const texto = await conIAde(s, asignatura);
    if (texto) setEdicion({ alumno: s.id, asignatura, texto, origen: 'ia', inicial: texto });
  }

  function crearPorReglas(s: Student, asignatura: string) {
    const p = parrafoDe(s.id, asignatura);
    if (p && (p.origen !== 'reglas' || p.editado) && !window.confirm(t('Si lo vuelves a hacer por reglas, se pierde el texto de ahora. ¿Continuar?'))) return;
    const texto = porReglas(s, asignatura);
    if (!texto) { toast(t('{name} no tiene datos de {asignatura} en esta evaluación', { name: nombreDePila(s.name), asignatura })); return; }
    setEdicion({ alumno: s.id, asignatura, texto, origen: 'reglas', inicial: texto });
  }

  /** Los informes de toda la clase de una vez, para quien aún no tiene el párrafo de cada asignatura elegida. */
  function crearClase() {
    const nuevos: CompetencyReport[] = [];
    let parrafos = 0, sinDatos = 0;
    for (const s of roster) {
      let r = reportOf(s.id) ?? vacio(s, cls, period);
      let cambia = false;
      for (const a of elegidas) {
        if (parrafoDe(s.id, a)) continue;
        const texto = porReglas(s, a);
        if (!texto) { sinDatos++; continue; }
        r = conParrafo(r, { asignatura: a, texto, origen: 'reglas' }, asignaturas);
        cambia = true; parrafos++;
      }
      if (cambia) nuevos.push({ ...r, date: isoDate() });
    }
    if (nuevos.length === 0) {
      toast(t(sinDatos ? 'No hay datos de esta evaluación para los que faltan: no se ha creado ningún informe' : 'Todo el alumnado tiene ya su informe de esta evaluación'));
      return;
    }
    if (onAddReports) onAddReports(nuevos); else nuevos.forEach(onAddReport);
    toast(`✅ ${t(parrafos === 1 ? '{n} párrafo creado. Revísalo antes de entregarlo.' : '{n} párrafos creados. Revísalos antes de entregarlos.', { n: parrafos })}`);
  }

  /** La IA redacta los que faltan de la clase, uno por petición, y se guardan sin abrir el editor. */
  async function redactarClase() {
    const pendientes = roster.flatMap(s => elegidas.filter(a => !parrafoDe(s.id, a) && hechos(s.id, a)?.hayDatos).map(a => ({ s, a })));
    if (pendientes.length === 0) { toast(t('Todo el alumnado tiene ya su informe de esta evaluación')); return; }
    setLote({ done: 0, total: pendientes.length });
    // Se guardan a medida que llegan; el informe de cada alumno se lee de lo ya guardado en esta tanda
    const guardados: Record<string, CompetencyReport> = {};
    let ok = 0;
    for (let i = 0; i < pendientes.length; i++) {
      const { s, a } = pendientes[i];
      const texto = await conIAde(s, a);
      if (texto) {
        const previo = guardados[s.id] ?? reportOf(s.id);
        const r = { ...conParrafo(previo ?? vacio(s, cls, period), { asignatura: a, texto, origen: 'ia' }, asignaturas), date: isoDate() };
        if (previo) onUpdateReport(r); else onAddReport(r);
        guardados[s.id] = r;
        ok++;
      }
      setLote({ done: i + 1, total: pendientes.length });
    }
    setLote(null);
    toast(ok > 0 ? `✅ ${t(ok === 1 ? '{n} párrafo creado. Revísalo antes de entregarlo.' : '{n} párrafos creados. Revísalos antes de entregarlos.', { n: ok })}` : t('No se pudo generar ningún informe'));
  }

  const nombreDe = (s: string) => `informe-${slug(elegida || t('asignaturas'))}-${slug(s)}-${slug(period)}`;
  const deLaClase = reports
    .filter(r => esDeAsignatura(r) && r.class_id === cls.id && r.period === period)
    .map(r => soloAsignaturas(r, elegidas))
    .filter(r => r.asignaturas?.length)
    .sort((a, b) => compararNombres(a.student_name, b.student_name));
  const current = selected ? roster.find(s => s.id === selected) ?? null : null;
  const suyo = current ? reportOf(current.id) : undefined;
  const suyoFiltrado = suyo ? soloAsignaturas(suyo, elegidas) : null;
  const conInforme = roster.filter(s => conAlguno(s.id)).length;

  return (
    <>
      <div className="inf-asig-barra">
        {asignaturas.length > 1 && (
          <label className="inf-asig-elegir">
            <span className="toolbar-label">{t('Asignatura')}</span>
            <select className="finput" value={elegida} onChange={e => { setElegida(e.target.value); setEdicion(null); }}>
              {asignaturas.map(a => <option key={a} value={a}>{a}</option>)}
              <option value="">{t('Todas@@asignaturas')}</option>
            </select>
          </label>
        )}
        <span className="toolbar-spacer" />
        {roster.length > 0 && (
          conInforme === roster.length
            ? <span className="seat-pill ok"><Check size={13} aria-hidden="true" />{t('Todos con informe')}</span>
            : <span className="seat-pill warn">{t('{n}/{total} con informe', { n: conInforme, total: roster.length })}</span>
        )}
        <button className="btn-accent" onClick={crearClase} disabled={roster.length === 0}
          title={t('Crea al instante, con reglas y sin IA, el párrafo de quienes aún no lo tienen en esta evaluación')}>
          <ListChecks size={14} />{t('Crear los de la clase')}
        </button>
        {conIA && (
          <button className="btn-ia" onClick={redactarClase} disabled={lote !== null || roster.length === 0}
            title={t('La IA redacta el párrafo de quienes aún no lo tienen: una petición por alumno y asignatura')}>
            {lote ? <><span className="spin" />{lote.done}/{lote.total}</> : <><Sparkles size={14} />{t('Redactar con IA los que faltan')}</>}
          </button>
        )}
      </div>

      {deLaClase.length > 0 && (
        <div className="inf-salida" role="group" aria-label={t('Los informes de la clase en esta evaluación')}>
          <span className="toolbar-label">{t('Los {n} de la clase:', { n: deLaClase.length })}</span>
          <button className="btn-ghost sm" onClick={() => onPreview(deLaClase, `${cls.name} · ${elegida || t('Todas@@asignaturas')} · ${t(period)}`)}><Eye size={13} />{t('Vista previa')}</button>
          <button className="btn-ghost sm" onClick={() => onPdf(deLaClase, nombreDe(cls.name), 'all')} disabled={working !== null}>
            {working === 'all' ? <><span className="spin" />{t('Generando…')}</> : <><FileDown size={13} />{t('Todos en PDF')}</>}
          </button>
          <button className="btn-ghost sm" onClick={() => onWord(deLaClase, nombreDe(cls.name))} disabled={working !== null}>
            {working === 'word' ? <><span className="spin" />{t('Generando…')}</> : <><FileText size={13} />{t('Todos en Word')}</>}
          </button>
          <button className="btn-ghost sm" onClick={() => onTexto(deLaClase, nombreDe(cls.name))} title={t('Copia en texto plano, para pegar en otro sitio')}>
            <Download size={13} />{t('Texto')}
          </button>
        </div>
      )}

      <div className="split-list">
        <div className="card inf-asig-lista" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="inf-asig-lista-hd">{t('Alumnos')}</div>
          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {roster.map((s, i) => {
              const on = selected === s.id, hecho = conAlguno(s.id);
              return (
                <button key={s.id} className={`inf-asig-alumno${on ? ' on' : ''}`} aria-pressed={on}
                  onClick={() => { setSelected(s.id); setEdicion(null); }}>
                  <span className={`inf-asig-marca${hecho ? ' ok' : ''}`}>{hecho ? <Check size={12} aria-label={t('Con informe')} /> : i + 1}</span>
                  <span className="inf-asig-nombre">{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!current ? (
          <div className="card" style={{ textAlign: 'center', padding: '56px 30px' }}>
            <FileText size={36} color="var(--text-3)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>{t('Elige un alumno')}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, maxWidth: 480, margin: '0 auto' }}>
              {t('El informe de la asignatura es un párrafo corto para la familia: lo que ha ido bien y, solo si hace falta, lo que tiene que mejorar, sin competencias ni nota. Sale al instante de las notas, las rúbricas, las anotaciones y la asistencia de la asignatura, y la IA puede redactarlo con más naturalidad.')}
            </p>
          </div>
        ) : (
          <div className="card inf-panel">
            <div className="card-hd">
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--text)' }}>{current.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{cls.name} · {t(period)}</div>
              </div>
            </div>

            {elegidas.map(a => {
              const p = parrafoDe(current.id, a);
              const h = hechos(current.id, a);
              const editando = edicion && edicion.alumno === current.id && edicion.asignatura === a ? edicion : null;
              const ocupado = generando === `${current.id}|${a}`;
              return (
                <section key={a} className="inf-asig-bloque" aria-label={a}>
                  <h3 className="inf-asig-titulo">{a}</h3>
                  {ocupado ? (
                    <div className="inf-asig-espera"><span className="spin" />{t('Redactando el informe…')}</div>
                  ) : editando ? (
                    <EditorParrafo
                      key={`${current.id}|${period}|${a}`}
                      tipo={tipoBorrador(current.id, period, a)}
                      titulo={`${nombreDePila(current.name)} · ${a}`}
                      edicion={editando}
                      onCambio={texto => setEdicion({ ...editando, texto })}
                      onGuardar={texto => {
                        if (!texto.trim() && !p) { setEdicion(null); return; }
                        const cambiado = texto.trim() !== editando.inicial.trim();
                        guardar(current, { asignatura: a, texto, origen: editando.origen, ...(cambiado && editando.origen !== 'mano' ? { editado: true } : {}) });
                        setEdicion(null);
                        toast(t(texto.trim() ? '✅ Informe guardado' : 'Párrafo quitado'));
                      }}
                      onCancelar={() => setEdicion(null)}
                    />
                  ) : p ? (
                    <>
                      <div className="inf-hoja"><div className="cuerpo">{p.texto}</div></div>
                      <div className="inf-botones">
                        <button className="btn-ghost" onClick={() => setEdicion({ alumno: current.id, asignatura: a, texto: p.texto, origen: p.origen, inicial: p.texto })}>
                          <Pencil size={13} />{t('Editar')}
                        </button>
                        <button className="btn-ghost" onClick={() => crearPorReglas(current, a)} title={t('Vuelve a hacer el párrafo con las reglas y los datos de ahora. Lo revisas antes de guardar.')}>
                          <RefreshCw size={13} />{t('Rehacer por reglas')}
                        </button>
                        {conIA && (
                          <button className="btn-ia" onClick={() => void redactar(current, a)}>
                            <Sparkles size={13} />{t('Redactar con IA')}
                          </button>
                        )}
                        <button className="ico-btn" title={t('Quitar este párrafo')} aria-label={t('Quitar este párrafo')}
                          onClick={() => { guardar(current, { ...p, texto: '' }); toast(t('Párrafo quitado')); }}>
                          <Trash2 size={15} color="var(--danger)" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="inf-asig-vacio">
                      <p>{h?.hayDatos
                        ? t('Todavía no tiene el párrafo de {asignatura} de esta evaluación.', { asignatura: a })
                        : t('{name} no tiene notas, rúbricas ni anotaciones de {asignatura} en esta evaluación. Puedes escribir tú el párrafo.', { name: nombreDePila(current.name), asignatura: a })}</p>
                      <div className="inf-vacio-btns">
                        {h?.hayDatos && <button className="btn-accent" onClick={() => crearPorReglas(current, a)}><ListChecks size={14} />{t('Crear por reglas')}</button>}
                        {h?.hayDatos && conIA && <button className="btn-ia" onClick={() => void redactar(current, a)}><Sparkles size={14} />{t('Redactar con IA')}</button>}
                        <button className="btn-ghost" onClick={() => setEdicion({ alumno: current.id, asignatura: a, texto: '', origen: 'mano', inicial: '' })}>
                          <PenLine size={14} />{t('Escribir a mano')}
                        </button>
                      </div>
                    </div>
                  )}
                  {h?.hayDatos && !ocupado && <DeDondeSale h={h} />}
                </section>
              );
            })}

            {suyoFiltrado?.asignaturas?.length ? (
              <div className="inf-botones">
                <button className="btn-ghost" onClick={() => onPreview([suyoFiltrado], `${current.name} · ${t(period)}`)} disabled={working !== null}>
                  <Eye size={13} />{t('Vista previa')}
                </button>
                <button className="btn-ghost" onClick={() => onPdf([suyoFiltrado], nombreDe(current.name), 'one')} disabled={working !== null}>
                  {working === 'one' ? <><span className="spin" />{t('Generando…')}</> : <><FileDown size={13} />{t('Guardar en PDF')}</>}
                </button>
                <button className="btn-ghost" onClick={() => onWord([suyoFiltrado], nombreDe(current.name))} disabled={working !== null}>
                  <FileText size={13} />{t('Guardar en Word')}
                </button>
              </div>
            ) : null}
            <p className="inf-nota">
              {t(suyo?.asignaturas?.some(p => p.origen === 'ia')
                ? 'Revísalo siempre antes de entregarlo. La IA se equivoca.'
                : 'Revísalo siempre antes de entregarlo: las reglas solo ven lo que has anotado en AulaPro.')}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

/** El párrafo mientras se escribe, con su copia sin guardar en el dispositivo. */
function EditorParrafo({ tipo, titulo, edicion, onCambio, onGuardar, onCancelar }: {
  tipo: ReturnType<typeof tipoBorrador>;
  titulo: string;
  edicion: Edicion;
  onCambio: (texto: string) => void;
  onGuardar: (texto: string) => void;
  onCancelar: () => void;
}) {
  const { t } = useI18n();
  const cambiado = edicion.texto !== edicion.inicial;
  const { guardadoEn } = useBorrador<{ texto: string }>(tipo, cambiado ? { texto: edicion.texto } : null, titulo);
  // Lo que quedó sin guardar la última vez, si no es lo mismo que se abre ahora
  const [copia, setCopia] = useState(() => {
    const b = leerBorrador<{ texto: string }>(tipo);
    return b && b.datos.texto !== edicion.texto ? b : null;
  });
  return (
    <div className="inf-asig-editor">
      {copia && (
        <AvisoBorrador borrador={copia} queEra={t('un párrafo del informe')}
          onContinuar={() => { onCambio(copia.datos.texto); setCopia(null); }}
          onDescartar={() => setCopia(null)} />
      )}
      <label className="flabel" htmlFor={`par-${tipo}`}>{t('Párrafo para la familia')}</label>
      <textarea id={`par-${tipo}`} className="finput" rows={6} value={edicion.texto} onChange={e => onCambio(e.target.value)}
        placeholder={t('Lo que ha ido bien y, si hace falta, lo que tiene que mejorar.')} />
      <div className="inf-asig-editor-pie">
        <button className="btn-accent" onClick={() => onGuardar(edicion.texto)}>{t('Guardar')}</button>
        <button className="btn-ghost" onClick={onCancelar}>{t('Cancelar')}</button>
        {guardadoEn && <EstadoBorrador guardadoEn={guardadoEn} />}
      </div>
    </div>
  );
}

/** De dónde sale el párrafo, para el docente: lo que han valorado las reglas. Nunca va al documento. */
function DeDondeSale({ h }: { h: HechosDeAsignatura }) {
  const { t, locale } = useI18n();
  const l = (xs: string[]) => xs.join(', ');
  const nivel: Record<string, string> = { excelente: 'Excelente@@valoracion', bien: 'Buena@@valoracion', adecuado: 'Adecuada@@valoracion', bajo: 'Todavía no alcanza lo esperado' };
  const veces = (xs: { etiqueta: string; n: number }[]) => l(xs.map(x => `${t(ANOTACION_PARA_FAMILIA[x.etiqueta] ?? x.etiqueta)} (${x.n.toLocaleString(locale)})`));
  return (
    <details className="inf-asig-datos">
      <summary>{t('De dónde sale')}</summary>
      <ul>
        <li><b>{t('Valoración general')}:</b> {h.nivel ? t(nivel[h.nivel]) : t('Sin notas en esta evaluación')}</li>
        {h.fuertes.length > 0 && <li><b>{t('Puntos fuertes')}:</b> {l(h.fuertes.map(p => p.nombre))}</li>}
        <li><b>{t('Qué reforzar')}:</b> {hayQueMejorar(h) ? (l(h.flojos.map(p => p.nombre)) || t('Lo que dicen las anotaciones y la asistencia')) : t('Nada')}</li>
        {h.positivas.length > 0 && <li><b>{t('Anotaciones que suman')}:</b> {veces(h.positivas)}</li>}
        {h.negativas.length > 0 && <li><b>{t('Anotaciones que restan')}:</b> {veces(h.negativas)}</li>}
        {h.pruebas.length > 0 && <li><b>{t('Pruebas físicas')}:</b> {l(h.pruebas.map(p => `${t(p.nombre)}${p.mejora ? ` (${t('ha mejorado')})` : ''}`))}</li>}
        {h.contenidos.length > 0 && <li><b>{t('Lo trabajado (solo para la IA)')}:</b> {l(h.contenidos)}</li>}
      </ul>
      <p>{t('Las reglas deciden qué está bien y qué hay que reforzar; la IA solo lo redacta. El motivo de las anotaciones nunca se usa.')}</p>
    </details>
  );
}
