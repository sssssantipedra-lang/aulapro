import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Plus, X, Trash2, ScanLine, CalendarClock, CalendarDays, ArrowRight } from 'lucide-react';
import { AyudaVideo } from '../components/AyudaVideo';
import { ScheduleScanner } from '../components/agenda/ScheduleScanner';
import { HorarioSemana } from '../components/agenda/HorarioSemana';
import type { ScheduleBlock, CalEvent, Class, GradeCategory, GradeItem, Section, Student, WorkSession } from '../types';
import type { MarcaPrueba, PruebaFisica, SesionEF } from '../types/ef';
import { BarraDeCapas, ApuntesDelDia } from '../components/agenda/CapasAgenda';
import {
  CAPAS, apuntesDeAgenda, apuntesVisibles, capasApagadas, capasDe, categoriasParaColumna, colorDeCapa, columnaDeEvento, eventosVisibles,
  guardarCapasApagadas, pantallaDe, porFecha,
  type ApunteDeAgenda, type CapaAgenda,
} from '../lib/capasAgenda';
import { useFijarClase } from '../hooks/useClaseActiva';
import { motivoNoLectivo } from '../lib/repartoSesiones';
import { PALETTE } from '../lib/demoData';
import { isoDate, fromIsoDate } from '../lib/utils';
import { grupoDeBloque } from '../lib/apoyo';
import { requestGrupos } from '../lib/apoyoNav';
import { useToast } from '../components/ui/Toast';
import { Modal } from '../components/ui/Modal';
import { useI18n, monthLabel, weekdayLabel, eventTypeLabel, urgencyLabel } from '../i18n';
import type { ProvinciaId } from '../lib/provincias';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import { useCalendarioEscolar } from '../hooks/useCalendarioEscolar';
import { useHoy } from '../hooks/useHoy';
import { diasSiCerca, textoDeFalta } from '../lib/notificaciones';
import { CLASE_CERCA, MarcaCerca } from '../components/MarcaCerca';
import { RecordatoriosAgenda } from '../components/agenda/RecordatoriosAgenda';
import {
  calendarioDe, citarCalendario, cursoDe, diaEscolar, faltaProvincia, marcasDelDia, tieneCalendario, type EtapaCalendario,
} from '../lib/calendarioEscolar';

// --------------- helpers ---------------
function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// La fecha se calcula en lib/utils para que toda la app use el mismo criterio

// Build a calendar grid for a given month (always 6 rows × 7 cols, Mon first)
function buildCalGrid(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  // getDay(): 0=Sun..6=Sat → we want Mon=0
  const startOffset = (firstDay.getDay() + 6) % 7;
  const grid: Date[] = [];
  const start = new Date(year, month, 1 - startOffset);
  for (let i = 0; i < 42; i++) {
    grid.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return grid;
}

// Get Mon–Fri dates for the week that contains `date`
function weekDates(date: Date): Date[] {
  const dayOfWeek = (date.getDay() + 6) % 7; // Mon=0
  const monday = new Date(date);
  monday.setDate(date.getDate() - dayOfWeek);
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

// --------------- blank form states ---------------
function blankBlock(classes: Class[]): ScheduleBlock {
  return {
    id: '',
    day: 1,
    time_start: '08:00',
    time_end: '09:00',
    subject: '',
    room: '',
    class_id: classes[0]?.id ?? '',
    color: classes[0]?.color ?? PALETTE[0],
  };
}

function blankEvent(): CalEvent {
  return {
    id: '',
    name: '',
    date: isoDate(new Date()),
    time: '09:00',
    type: 'event',
    urgency: 'media',
    color: PALETTE[0],
    desc: '',
  };
}

// --------------- Props ---------------
interface Props {
  classes: Class[];
  scheduleBlocks: ScheduleBlock[];
  /**
   * PT y AL: el horario de sus grupos de apoyo, que se pinta en la semana sin
   * apuntarlo dos veces. Se cambia en «Mi alumnado», pestaña «Grupos», no aquí.
   */
  apoyoBlocks?: ScheduleBlock[];
  calEvents: CalEvent[];
  onAddBlock: (b: ScheduleBlock) => void;
  onUpdateBlock: (b: ScheduleBlock) => void;
  onDeleteBlock: (id: string) => void;
  /** Sustituye el horario entero (vacío = borrarlo). */
  onReplaceBlocks: (blocks: ScheduleBlock[]) => void;
  onAddCalEvent: (ev: CalEvent) => void;
  onUpdateCalEvent: (ev: CalEvent) => void;
  onDeleteCalEvent: (id: string) => void;
  onNav: (s: string) => void;
  /** Del perfil: de ella sale el calendario escolar (vacaciones y días no lectivos). */
  comunidad?: ComunidadId;
  /** Donde el calendario escolar es de cada provincia (Andalucía), la del perfil. */
  provincia?: ProvinciaId;
  /**
   * Lo que ya tiene fecha en otras pantallas: la Agenda lo enseña en capas de solo lectura (`lib/capasAgenda.ts`)
   * y cada apunte abre su pantalla. No se guarda nada aquí.
   */
  sesiones?: SesionEF[];
  gradeItems?: GradeItem[];
  gradeCategories?: GradeCategory[];
  workSessions?: WorkSession[];
  /** Educación Física: las marcas de las pruebas físicas, con sus pruebas y el alumnado (para saber de qué clase son). */
  marcas?: MarcaPrueba[];
  pruebas?: PruebaFisica[];
  students?: Student[];
  esEF?: boolean;
  /** Si el perfil tiene esa pantalla en su menú: una capa cuya pantalla no tiene no se ofrece. */
  tienePantalla?: (s: Section) => boolean;
  /** Al crear una entrega con clase se ofrece crear también su columna en el cuaderno. Sin esto, no se ofrece. */
  onAddGradeItem?: (i: GradeItem) => void;
  /** Se abre en el mes con ese día elegido (desde un aviso de la campana), en vez de en la portada. */
  diaInicial?: string | null;
}

const SIEMPRE = () => true;

// ==================== Agenda ====================
export function Agenda({
  classes,
  scheduleBlocks,
  apoyoBlocks = [],
  calEvents,
  onAddBlock,
  onUpdateBlock,
  onDeleteBlock,
  onReplaceBlocks,
  onAddCalEvent,
  onUpdateCalEvent,
  onDeleteCalEvent,
  onNav,
  comunidad,
  provincia,
  sesiones, gradeItems, gradeCategories, workSessions, marcas, pruebas, students, esEF = false, tienePantalla = SIEMPRE, onAddGradeItem, diaInicial,
}: Props) {
  const { toast } = useToast();
  const { t, locale, lang } = useI18n();
  /**
   * Hoy, para los eventos cercanos (a 5 días o menos), que parpadean al entrar y después se quedan marcados, y para
   * el día de hoy del calendario y el próximo evento: cambia a medianoche con la Agenda abierta.
   */
  const hoyIso = useHoy();
  const today = useMemo(() => fromIsoDate(hoyIso), [hoyIso]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const shortDayLabels = useMemo(() => Array.from({ length: 7 }, (_, i) => weekdayLabel(i, locale, 'short')), [locale]);
  const weekDayLabels = useMemo(() => Array.from({ length: 5 }, (_, i) => weekdayLabel(i, locale)), [locale]);

  // ---- view state ----
  // Se abre en una portada con dos tarjetas, una por espacio: la agenda del mes y el horario de la semana
  // (decisión del dueño, 18-10-2026; antes se abría directamente en la semana)
  // Desde un aviso de la campana se abre directamente en el mes, con su día elegido
  const diaPedido = diaInicial && /^\d{4}-\d{2}-\d{2}$/.test(diaInicial) ? fromIsoDate(diaInicial) : null;
  const [view, setView] = useState<'inicio' | 'mensual' | 'semanal'>(diaPedido ? 'mensual' : 'inicio');
  const [menuHorario, setMenuHorario] = useState(false);

  // ---- monthly state ----
  const [calYear, setCalYear] = useState((diaPedido ?? today).getFullYear());
  const [calMonth, setCalMonth] = useState((diaPedido ?? today).getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(isoDate(diaPedido ?? today));

  // ---- weekly state ----
  const [weekAnchor, setWeekAnchor] = useState<Date>(diaPedido ?? today);
  /** En una semana con días sin clase, enseñar también los bloques de esos días (para ver o cambiar el horario). */
  const [verSinClase, setVerSinClase] = useState(false);

  // ---- block modal ----
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockForm, setBlockForm] = useState<ScheduleBlock>(() => blankBlock(classes));
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);

  // ---- event modal ----
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState<CalEvent>(blankEvent);
  /** Al crear una entrega con clase: si se crea también su columna en el cuaderno y en qué categoría. */
  const [columna, setColumna] = useState({ crear: false, categoria: '' });
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // ---- calendar grid ----
  const calGrid = useMemo(() => buildCalGrid(calYear, calMonth), [calYear, calMonth]);

  // ---- calendario escolar de la comunidad (el curso del mes que se ve) ----
  const archivoCal = useCalendarioEscolar();
  const conCalendario = tieneCalendario(archivoCal, comunidad, provincia);
  const sinProvincia = faltaProvincia(archivoCal, comunidad, provincia);
  const cursoVisto = cursoDe(new Date(calYear, calMonth, 15));
  const calEscolar = calendarioDe(archivoCal, comunidad, cursoVisto, provincia);
  /** Las etapas de las clases del docente, para marcar su primer y su último día; sin clases con etapa, las dos. */
  const etapasDocente = useMemo<EtapaCalendario[]>(() => {
    const e = new Set(classes.map(c => c.etapa).filter((x): x is EtapaCalendario => x === 'primaria' || x === 'eso'));
    return e.size ? [...e] : ['primaria', 'eso'];
  }, [classes]);
  // La semana sigue el mismo calendario que el mes: en vacaciones, días no lectivos y fuera del curso no salen clases
  const sinClase = useMemo(() => motivoNoLectivo(archivoCal, comunidad, provincia, etapasDocente), [archivoCal, comunidad, provincia, etapasDocente]);
  const etapaLabel = (e: EtapaCalendario) => (e === 'primaria' ? t('Primaria') : t('ESO'));

  // ---- capas de solo lectura y filtro por clase ----
  const fijarClase = useFijarClase();
  const [apagadas, setApagadas] = useState<Set<CapaAgenda>>(capasApagadas);
  const [filtroClase, setFiltroClase] = useState('');
  // Una clase borrada con el filtro puesto deja de filtrar
  const claseFiltrada = classes.some(c => c.id === filtroClase) ? filtroClase : '';
  const capas = useMemo(() => capasDe(esEF, tienePantalla), [esEF, tienePantalla]);
  const apuntesPorFecha = useMemo(() => {
    const todos = apuntesDeAgenda({ classes, sesiones, gradeItems, gradeCategories, workSessions, marcas, pruebas, students });
    return porFecha(apuntesVisibles(todos.filter(a => capas.includes(a.capa)), apagadas, claseFiltrada || undefined));
  }, [classes, sesiones, gradeItems, gradeCategories, workSessions, marcas, pruebas, students, capas, apagadas, claseFiltrada]);
  function alternarCapa(capa: CapaAgenda) {
    setApagadas(prev => {
      const n = new Set(prev);
      if (n.has(capa)) n.delete(capa); else n.add(capa);
      guardarCapasApagadas(n);
      return n;
    });
  }
  /** Cada apunte abre su pantalla, en su clase. */
  function abrirApunte(a: ApunteDeAgenda) {
    fijarClase(a.claseId);
    onNav(pantallaDe(a, esEF));
  }
  const eventosALaVista = useMemo(() => eventosVisibles(calEvents, claseFiltrada || undefined), [calEvents, claseFiltrada]);
  const nombreDeClase = (id?: string) => classes.find(c => c.id === id)?.name;

  // ---- events by date (for dots) ----
  const eventsByDate = useMemo(() => {
    const map: Record<string, CalEvent[]> = {};
    for (const ev of eventosALaVista) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [eventosALaVista]);

  // ---- selected day events ----
  const selectedDayEvents = useMemo(
    () => (eventsByDate[selectedDate] ?? []).sort((a, b) => a.time.localeCompare(b.time)),
    [eventsByDate, selectedDate],
  );

  // ---- el próximo evento, para la tarjeta de la portada ----
  const proximoEvento = useMemo(() => {
    const hoy = isoDate(today);
    return [...calEvents].filter(e => e.date >= hoy).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
  }, [calEvents, today]);

  // ---- los días con eventos a 5 días o menos, escritos debajo del mes ----
  const diasCercanos = useMemo(() => Object.keys(eventsByDate)
    .map(ds => ({ ds, dias: diasSiCerca(ds, hoyIso), evs: eventsByDate[ds] }))
    .filter((x): x is { ds: string; dias: number; evs: CalEvent[] } => x.dias !== null)
    .sort((a, b) => a.ds.localeCompare(b.ds)), [eventsByDate, hoyIso]);

  // ---- week dates ----
  const currentWeekDates = useMemo(() => weekDates(weekAnchor), [weekAnchor]);
  /** Los bloques que esta semana no se dan, por el calendario escolar. */
  const bloquesSinClase = useMemo(() => {
    const dias = new Set(currentWeekDates.flatMap((d, i) => (sinClase(isoDate(d)) ? [i + 1] : [])));
    return [...scheduleBlocks, ...apoyoBlocks].filter(b => dias.has(b.day)).length;
  }, [currentWeekDates, sinClase, scheduleBlocks, apoyoBlocks]);
  /** Un bloque creado, cambiado o movido a un día sin clase no puede desaparecer de la vista. */
  function noPerderDeVista(dias: number[]) {
    if (dias.some(n => currentWeekDates[n - 1] && sinClase(isoDate(currentWeekDates[n - 1])))) setVerSinClase(true);
  }

  // El mes y la semana van a la par: el día elegido en el mes lleva a su semana, y la semana, a su mes
  function elegirDia(ds: string) {
    setSelectedDate(ds);
    setWeekAnchor(fromIsoDate(ds));
    setVerSinClase(false);
  }
  function irASemana(d: Date) {
    const dias = weekDates(d).map(isoDate);
    const dia = fromIsoDate(dias.includes(hoyIso) ? hoyIso : dias[0]);
    setWeekAnchor(dia);
    setVerSinClase(false);
    setSelectedDate(isoDate(dia));
    setCalYear(dia.getFullYear());
    setCalMonth(dia.getMonth());
  }

  // ==== month navigation ====
  function prevMonth() {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  }
  function nextMonth() {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  }

  // ==== week navigation ====
  function prevWeek() {
    const n = new Date(weekAnchor); n.setDate(n.getDate() - 7); irASemana(n);
  }
  function nextWeek() {
    const n = new Date(weekAnchor); n.setDate(n.getDate() + 7); irASemana(n);
  }

  // ==== block form handlers ====
  function openNewBlock() {
    setEditingBlockId(null);
    setBlockForm(blankBlock(classes));
    setBlockModalOpen(true);
  }
  function openEditBlock(b: ScheduleBlock) {
    setEditingBlockId(b.id);
    setBlockForm({ ...b });
    setBlockModalOpen(true);
  }
  function closeBlockModal() { setBlockModalOpen(false); }

  function handleBlockClassChange(classId: string) {
    const cls = classes.find(c => c.id === classId);
    setBlockForm(f => ({ ...f, class_id: classId, color: cls?.color ?? f.color }));
  }

  function submitBlock() {
    if (!blockForm.subject.trim()) { toast(t('Escribe el nombre de la asignatura')); return; }
    if (blockForm.time_end <= blockForm.time_start) { toast(t('La hora de fin debe ser posterior a la de inicio')); return; }
    if (editingBlockId) {
      onUpdateBlock({ ...blockForm, id: editingBlockId });
    } else {
      onAddBlock({ ...blockForm, id: uid() });
    }
    noPerderDeVista([blockForm.day]);
    setBlockModalOpen(false);
  }

  function deleteBlock() {
    if (editingBlockId) onDeleteBlock(editingBlockId);
    setBlockModalOpen(false);
  }

  // ==== event form handlers ====
  function openNewEvent(date?: string) {
    setEditingEventId(null);
    // Con el filtro por clase puesto, el evento nuevo nace en esa clase
    const cls = classes.find(c => c.id === claseFiltrada);
    setEventForm({ ...blankEvent(), date: date ?? isoDate(today), ...(cls ? { classId: cls.id, color: cls.color ?? PALETTE[0] } : {}) });
    setColumna({ crear: false, categoria: '' });
    setEventModalOpen(true);
  }
  function openEditEvent(ev: CalEvent) {
    setEditingEventId(ev.id);
    setEventForm({ ...ev });
    setEventModalOpen(true);
  }
  function closeEventModal() { setEventModalOpen(false); }

  /** La clase del evento (opcional): al elegirla, el evento toma su color, como los bloques del horario. */
  function handleEventClassChange(classId: string) {
    const cls = classes.find(c => c.id === classId);
    setEventForm(f => {
      const { classId: _c, ...resto } = f;
      void _c;
      return cls ? { ...resto, classId, color: cls.color ?? f.color } : resto;
    });
  }

  // Una entrega (un examen, un trabajo) nueva y con clase: se ofrece crear también su columna en el cuaderno, para
  // no apuntarla dos veces. Solo se ofrece; la casilla sale sin marcar.
  const claseDelEvento = classes.find(c => c.id === eventForm.classId);
  const categoriasDeColumna = categoriasParaColumna(gradeCategories ?? [], claseDelEvento);
  const ofrecerColumna = !editingEventId && eventForm.type === 'deadline' && !!onAddGradeItem && tienePantalla('notebook') && categoriasDeColumna.length > 0;
  const categoriaDeColumna = categoriasDeColumna.some(c => c.id === columna.categoria) ? columna.categoria : (categoriasDeColumna[0]?.id ?? '');

  function submitEvent() {
    if (!eventForm.name.trim()) { toast(t('Escribe un nombre para el evento')); return; }
    if (editingEventId) {
      onUpdateCalEvent({ ...eventForm, id: editingEventId });
    } else {
      onAddCalEvent({ ...eventForm, id: uid() });
      const col = ofrecerColumna && columna.crear ? columnaDeEvento(eventForm, categoriaDeColumna, 'gi' + uid()) : null;
      if (col && onAddGradeItem) {
        onAddGradeItem(col);
        toast(t('También se ha creado la columna «{nombre}» en el cuaderno de {clase}.', { nombre: col.name, clase: claseDelEvento?.name ?? '' }));
      }
    }
    setEventModalOpen(false);
  }

  function deleteEvent() {
    if (editingEventId) onDeleteCalEvent(editingEventId);
    setEventModalOpen(false);
  }

  // ==================== RENDER ====================
  return (
    <section className="sec active">
      {/* Page header */}
      <div className="pg-hd">
        <div>
          <h1 className="pg-title">{t('Agenda')}<AyudaVideo id="agenda" /></h1>
          <p className="pg-sub">{t('Horario semanal y calendario de eventos')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {/* Lo del horario, junto en un menú: «Borrar horario» en rojo a la
              vista era fácil de pulsar sin querer (11-10-2026) */}
          <div className="menu-wrap" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenuHorario(false); }}>
            <button
              type="button" className="btn-ghost" aria-haspopup="menu" aria-expanded={menuHorario}
              onClick={() => setMenuHorario(v => !v)}
              onKeyDown={e => { if (e.key === 'Escape') setMenuHorario(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <CalendarClock size={15} /> {t('Horario')} <ChevronDown size={14} />
            </button>
            {menuHorario && (
              <div className="menu-pop" role="menu" onKeyDown={e => { if (e.key === 'Escape') setMenuHorario(false); }}>
                <button type="button" role="menuitem" className="menu-item" onClick={() => { setMenuHorario(false); setScannerOpen(true); }}>
                  <ScanLine size={15} /> {t('Escanear horario')}
                </button>
                <button type="button" role="menuitem" className="menu-item" onClick={() => { setMenuHorario(false); openNewBlock(); }}>
                  <Plus size={15} /> {t('Nuevo bloque')}
                </button>
                {scheduleBlocks.length > 0 && (
                  <button type="button" role="menuitem" className="menu-item danger" onClick={() => { setMenuHorario(false); setConfirmClear(true); }}>
                    <Trash2 size={15} /> {t('Borrar horario')}
                  </button>
                )}
              </div>
            )}
          </div>
          <button className="btn-accent" onClick={() => openNewEvent()} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> {t('Nuevo evento')}
          </button>
        </div>
      </div>

      {/* Vista: interruptor segmentado, como las pestañas del resto de la app */}
      <div className="tab-bar" role="tablist" aria-label={t('Vista')} style={{ width: 'fit-content', marginBottom: 16 }}>
        <button role="tab" aria-selected={view === 'inicio'} className={`tab-btn${view === 'inicio' ? ' active' : ''}`} style={{ padding: '7px 18px' }} onClick={() => setView('inicio')}>
          {t('Resumen')}
        </button>
        <button role="tab" aria-selected={view === 'mensual'} className={`tab-btn${view === 'mensual' ? ' active' : ''}`} style={{ padding: '7px 18px' }} onClick={() => setView('mensual')}>
          {t('Mensual')}
        </button>
        <button role="tab" aria-selected={view === 'semanal'} className={`tab-btn${view === 'semanal' ? ' active' : ''}`} style={{ padding: '7px 18px' }} onClick={() => setView('semanal')}>
          {t('Semanal')}
        </button>
      </div>

      {view !== 'inicio' && (
        <BarraDeCapas capas={capas} apagadas={apagadas} onAlternar={alternarCapa} classes={classes} claseId={claseFiltrada} onClase={setFiltroClase} />
      )}

      {/* ===== PORTADA: dos tarjetas ===== */}
      {view === 'inicio' && (
        <div className="ev-cards">
          <button type="button" className="ev-card" style={{ '--ev-c': '#8b5cf6' } as React.CSSProperties} onClick={() => setView('mensual')}>
            <span className="ev-card-ico"><CalendarDays size={26} /></span>
            <span className="ev-card-ttl">{t('Agenda mensual')}</span>
            <span className="ev-card-txt">{t('El calendario del mes con tus eventos, exámenes y entregas, y las vacaciones y los días no lectivos de tu comunidad.')}</span>
            <span className="ev-card-ft">
              <span className="ev-card-dato">{proximoEvento
                ? t('Próximo: {nombre}, {dia}', { nombre: proximoEvento.name, dia: fromIsoDate(proximoEvento.date).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) })
                : t('Sin eventos próximos')}
                {proximoEvento && diasSiCerca(proximoEvento.date, hoyIso) !== null && <> <MarcaCerca dias={diasSiCerca(proximoEvento.date, hoyIso)!} /></>}</span>
              <span className="ev-card-go">{t('Abrir')}<ArrowRight size={15} /></span>
            </span>
          </button>
          <button type="button" className="ev-card" style={{ '--ev-c': '#0ea5e9' } as React.CSSProperties} onClick={() => setView('semanal')}>
            <span className="ev-card-ico"><CalendarClock size={26} /></span>
            <span className="ev-card-ttl">{t('Horario semanal')}</span>
            <span className="ev-card-txt">{t('Tus clases de cada día, con su hora y su aula. Puedes escanearlo desde una foto de tu horario.')}</span>
            <span className="ev-card-ft">
              <span className="ev-card-dato">{scheduleBlocks.length + apoyoBlocks.length > 0
                ? t(scheduleBlocks.length + apoyoBlocks.length === 1 ? '{n} clase a la semana' : '{n} clases a la semana', { n: scheduleBlocks.length + apoyoBlocks.length })
                : t('Todavía sin horario')}</span>
              <span className="ev-card-go">{t('Abrir')}<ArrowRight size={15} /></span>
            </span>
          </button>
        </div>
      )}
      {view === 'inicio' && <RecordatoriosAgenda />}

      {/* ===== MONTHLY VIEW ===== */}
      {view === 'mensual' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-hd" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button className="ico-btn" onClick={prevMonth} aria-label={t('Anterior')} title={t('Anterior')}><ChevronLeft size={18} /></button>
              <span className="card-ttl" style={{ margin: 0 }}>
                {monthLabel(calMonth, locale)} {calYear}
              </span>
              <button className="ico-btn" onClick={nextMonth} aria-label={t('Siguiente')} title={t('Siguiente')}><ChevronRight size={18} /></button>
            </div>

            {/* Day names header */}
            <div className="cal-grid" style={{ marginBottom: 4 }}>
              {shortDayLabels.map(d => (
                <div
                  key={d}
                  style={{
                    textAlign: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--text-2, #6b7280)',
                    padding: '4px 0',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="cal-grid">
              {calGrid.map((d, i) => {
                const ds = isoDate(d);
                const isOtherMonth = d.getMonth() !== calMonth;
                const isToday = ds === isoDate(today);
                const isSelected = ds === selectedDate;
                const dots = eventsByDate[ds] ?? [];
                // Una marca cuadrada por capa con algo ese día (los eventos, redondos): el mes no se llena
                const capasDelDia = [...new Set((apuntesPorFecha[ds] ?? []).map(a => a.capa))];
                const escolar = diaEscolar(calEscolar, ds);
                const finde = d.getDay() === 0 || d.getDay() === 6;
                // Un día con eventos a 5 días o menos: el anillo parpadea al entrar y se queda; el título dice cuánto falta
                const cerca = dots.length > 0 ? diasSiCerca(ds, hoyIso) : null;
                const tituloEscolar = escolar && !(escolar.tipo === 'no-lectivo' && finde) ? t(escolar.nombre) : '';
                const tituloCerca = cerca !== null ? `${textoDeFalta(cerca, t)}: ${dots.map(ev => ev.name).join(', ')}` : '';

                let cls = 'cal-day';
                if (escolar?.tipo === 'no-lectivo' && !finde) cls += ' no-lectivo';
                if (escolar?.tipo === 'vacaciones') {
                  // Una franja continua: redondeada solo donde empieza y donde acaba
                  cls += ' vacaciones';
                  const antes = new Date(d); antes.setDate(d.getDate() - 1);
                  const despues = new Date(d); despues.setDate(d.getDate() + 1);
                  if (diaEscolar(calEscolar, isoDate(antes))?.tipo !== 'vacaciones' || d.getDay() === 1) cls += ' vac-ini';
                  if (diaEscolar(calEscolar, isoDate(despues))?.tipo !== 'vacaciones' || d.getDay() === 0) cls += ' vac-fin';
                }
                if (isToday) cls += ' today';
                if (isSelected) cls += ' selected';
                if (isOtherMonth) cls += ' other-month';
                if (cerca !== null) cls += ` cal-cerca ${CLASE_CERCA}`;

                return (
                  <div
                    key={i}
                    className={cls}
                    onClick={() => elegirDia(ds)}
                    style={{ cursor: 'pointer' }}
                    title={[tituloEscolar, tituloCerca].filter(Boolean).join(' · ') || undefined}
                  >
                    <span>{d.getDate()}</span>
                    {(dots.length > 0 || capasDelDia.length > 0) && (
                      <div style={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', marginTop: 2 }}>
                        {dots.slice(0, 3).map((ev, j) => (
                          <span
                            key={j}
                            className="cal-dot"
                            style={{ background: ev.color }}
                          />
                        ))}
                        {capasDelDia.map(c => <span key={c} className="cal-dot cal-capa" style={{ background: colorDeCapa(c) }} />)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* El anillo del día no lo dice con palabras (ni se alcanza con el teclado): aquí, escrito y pulsable */}
            {diasCercanos.length > 0 && (
              <section className="cal-cerca-lista" aria-labelledby="cal-cerca-ttl">
                <h3 id="cal-cerca-ttl">{t('Eventos próximos')}</h3>
                {diasCercanos.map(x => (
                  <button
                    key={x.ds} type="button" className="cal-cerca-dia" aria-pressed={x.ds === selectedDate}
                    onClick={() => {
                      const f = fromIsoDate(x.ds);
                      setCalYear(f.getFullYear()); setCalMonth(f.getMonth()); elegirDia(x.ds);
                    }}
                  >
                    <MarcaCerca dias={x.dias} latido={false} />
                    <span>
                      {[...x.evs].sort((a, b) => a.time.localeCompare(b.time)).map(ev => ev.name).join(', ')}
                      {' '}<small>{fromIsoDate(x.ds).toLocaleDateString(locale, { weekday: 'long', day: 'numeric' })}</small>
                    </span>
                  </button>
                ))}
              </section>
            )}
            {conCalendario && (
              <p className="cal-escolar-fuente">
                {calEscolar ? (
                  <>
                    <span className="cal-leyenda vacaciones" aria-hidden="true" />{t('Vacaciones')}
                    <span className="cal-leyenda no-lectivo" aria-hidden="true" />{t('Día no lectivo')}
                    <br />
                    {t('Calendario escolar {curso}: {norma}. Los festivos locales dependen del municipio: añádelos como evento.', { curso: cursoVisto, norma: citarCalendario(calEscolar, lang) })}
                  </>
                ) : t('El calendario de este curso aún no está disponible.')}
              </p>
            )}
            {sinProvincia && (
              <p className="cal-escolar-fuente">
                {t('En Andalucía el calendario escolar es de cada provincia. Elige la tuya en Configuración › Perfil y la Agenda marcará tus vacaciones y días no lectivos.')}
              </p>
            )}
          </div>

          {/* Selected day events panel */}
          <div className="card">
            <div className="card-hd" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="card-ttl" style={{ margin: 0 }}>
                {selectedDate
                  ? fromIsoDate(selectedDate).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
                  : t('Selecciona un día')}
              </span>
              <button
                className="btn-ghost"
                onClick={() => openNewEvent(selectedDate)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}
              >
                <Plus size={14} /> {t('Evento')}
              </button>
            </div>

            {(() => {
              const cal = calendarioDe(archivoCal, comunidad, cursoDe(fromIsoDate(selectedDate)), provincia);
              const escolar = diaEscolar(cal, selectedDate);
              const marcas = marcasDelDia(cal, selectedDate, etapasDocente);
              if (!escolar && marcas.length === 0) return null;
              return (
                <ul className="cal-escolar-dia">
                  {escolar && <li className={escolar.tipo}>{t(escolar.nombre)}</li>}
                  {marcas.map(m => (
                    <li key={m.tipo + m.etapa}>
                      {t(m.tipo === 'inicio' ? 'Primer día de clase ({etapa})' : 'Último día de clase ({etapa})', { etapa: etapaLabel(m.etapa) })}
                    </li>
                  ))}
                </ul>
              );
            })()}
            {selectedDayEvents.length === 0 ? (
              (apuntesPorFecha[selectedDate] ?? []).length === 0 && (
                <p style={{ color: 'var(--text-2, #9ca3af)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
                  {t(claseFiltrada ? 'Nada de esta clase para este día' : 'Sin eventos para este día')}
                </p>
              )
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedDayEvents.map(ev => (
                  <div
                    key={ev.id}
                    onClick={() => openEditEvent(ev)}
                    className={diasSiCerca(ev.date, hoyIso) !== null ? `ag-ev-cerca ${CLASE_CERCA}` : undefined}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      cursor: 'pointer',
                      borderLeft: `4px solid ${ev.color}`,
                    }}
                  >
                    <div style={{ minWidth: 48, fontSize: 12, color: 'var(--text-2, #6b7280)', paddingTop: 2 }}>
                      {ev.time}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {ev.name}
                        {diasSiCerca(ev.date, hoyIso) !== null && <> <MarcaCerca dias={diasSiCerca(ev.date, hoyIso)!} className="ag-ev-pill" latido={false} /></>}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-2, #6b7280)', marginTop: 2 }}>
                        {eventTypeLabel(ev.type, lang)} · {t('Urgencia')} {urgencyLabel(ev.urgency, lang)}
                        {nombreDeClase(ev.classId) && <> · {nombreDeClase(ev.classId)}</>}
                      </div>
                      {ev.desc && (
                        <div style={{ fontSize: 12, color: 'var(--text-2, #6b7280)', marginTop: 3 }}>{ev.desc}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ApuntesDelDia apuntes={apuntesPorFecha[selectedDate] ?? []} classes={classes} onAbrir={abrirApunte} />
          </div>
        </div>
      )}

      {/* ===== WEEKLY VIEW ===== */}
      {view === 'semanal' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          {/* Week navigation: en el móvil la semana se desplaza a los lados y las flechas se quedan a la vista */}
          <div className="card-hd wk-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <button className="ico-btn" onClick={prevWeek} aria-label={t('Anterior')} title={t('Anterior')}><ChevronLeft size={18} /></button>
            <span className="card-ttl" style={{ margin: 0 }}>
              {currentWeekDates[0].toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
              {' – '}
              {currentWeekDates[4].toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button className="ico-btn" onClick={nextWeek} aria-label={t('Siguiente')} title={t('Siguiente')}><ChevronRight size={18} /></button>
          </div>

          {bloquesSinClase > 0 && (
            <div className="wk-aviso">
              <span>{t('Según el calendario escolar, esta semana hay días sin clase.')}</span>
              <button type="button" className="btn-ghost" aria-pressed={verSinClase} onClick={() => setVerSinClase(v => !v)}>
                {t(verSinClase ? 'Ocultar las clases de esos días' : 'Ver el horario de esos días')}
              </button>
            </div>
          )}
          <HorarioSemana
            sinClase={sinClase} verSinClase={verSinClase}
            dias={currentWeekDates} etiquetas={weekDayLabels} hoy={hoyIso} isoDe={isoDate}
            bloques={scheduleBlocks} apoyo={apoyoBlocks} eventosPorFecha={eventsByDate}
            onEditar={openEditBlock} onMover={b => { onUpdateBlock(b); noPerderDeVista([b.day]); }} onEditarEvento={openEditEvent}
            apuntesPorFecha={apuntesPorFecha} onAbrirApunte={abrirApunte} claseResaltada={claseFiltrada || undefined}
            detalleDeApunte={a => [t(CAPAS.find(c => c.id === a.capa)!.label), nombreDeClase(a.claseId), a.tipo === 'prueba' ? t(a.titulo) : a.titulo].filter(Boolean).join(' · ')}
            onAbrirApoyo={b => { requestGrupos(grupoDeBloque(b.id)); onNav('apoyo-alumnado'); }}
          />
        </div>
      )}

      {/* ===== ESCÁNER DE HORARIO ===== */}
      <ScheduleScanner
        open={scannerOpen}
        classes={classes}
        onClose={() => setScannerOpen(false)}
        existingCount={scheduleBlocks.length}
        onImport={(blocks, replace) => {
          if (replace) onReplaceBlocks(blocks); else blocks.forEach(onAddBlock);
          toast(t(blocks.length === 1 ? '✅ {n} sesión añadida al horario' : '✅ {n} sesiones añadidas al horario', { n: blocks.length }));
          noPerderDeVista(blocks.map(b => b.day));
          setView('semanal');
        }}
        onNav={onNav}
      />

      {/* ===== BLOCK MODAL ===== */}
      <div className={`modal-overlay${blockModalOpen ? ' open' : ''}`} onClick={closeBlockModal}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-hd">
            <span className="modal-title">{t(editingBlockId ? 'Editar bloque' : 'Nuevo bloque')}</span>
            <button className="ico-btn" onClick={closeBlockModal} aria-label={t('Cerrar')} title={t('Cerrar')}><X size={18} /></button>
          </div>

          <div className="fgroup">
            <label className="flabel" htmlFor="agenda-f1">{t('Día')}</label>
            <select
              id="agenda-f1"
              className="finput"
              value={blockForm.day}
              onChange={e => setBlockForm(f => ({ ...f, day: Number(e.target.value) }))}
            >
              {weekDayLabels.map((name, i) => (
                <option key={i + 1} value={i + 1}>{name}</option>
              ))}
            </select>
          </div>

          <div className="frow">
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f2">{t('Hora inicio')}</label>
              <input
                id="agenda-f2"
                type="time"
                className="finput"
                value={blockForm.time_start}
                onChange={e => setBlockForm(f => ({ ...f, time_start: e.target.value }))}
              />
            </div>
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f3">{t('Hora fin')}</label>
              <input
                id="agenda-f3"
                type="time"
                className="finput"
                value={blockForm.time_end}
                onChange={e => setBlockForm(f => ({ ...f, time_end: e.target.value }))}
              />
            </div>
          </div>

          <div className="fgroup">
            <label className="flabel" htmlFor="agenda-f4">{t('Asignatura')}</label>
            <input
              id="agenda-f4"
              type="text"
              className="finput"
              placeholder={t('Nombre de la asignatura')}
              value={blockForm.subject}
              onChange={e => setBlockForm(f => ({ ...f, subject: e.target.value }))}
            />
          </div>

          <div className="fgroup">
            <label className="flabel" htmlFor="agenda-f5">{t('Aula')}</label>
            <input
              id="agenda-f5"
              type="text"
              className="finput"
              placeholder={t('Ej: Aula 301')}
              value={blockForm.room}
              onChange={e => setBlockForm(f => ({ ...f, room: e.target.value }))}
            />
          </div>

          {classes.length > 0 && (
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f6">{t('Clase')}</label>
              <select
                id="agenda-f6"
                className="finput"
                value={blockForm.class_id}
                onChange={e => handleBlockClassChange(e.target.value)}
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="fgroup">
            <label className="flabel">{t('Color')}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PALETTE.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  aria-label={t('Color {n}', { n: i + 1 })}
                  aria-pressed={blockForm.color === color}
                  onClick={() => setBlockForm(f => ({ ...f, color }))}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: color,
                    border: blockForm.color === color ? '3px solid var(--text)' : '3px solid transparent',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            {editingBlockId && (
              <button className="btn-ghost" onClick={deleteBlock} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ef4444' }}>
                <Trash2 size={15} /> {t('Eliminar')}
              </button>
            )}
            <button className="btn-accent" onClick={submitBlock} style={{ marginLeft: 'auto' }}>
              {t(editingBlockId ? 'Guardar' : 'Añadir')}
            </button>
          </div>
        </div>
      </div>

      {/* ===== EVENT MODAL ===== */}
      <div className={`modal-overlay${eventModalOpen ? ' open' : ''}`} onClick={closeEventModal}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-hd">
            <span className="modal-title">{t(editingEventId ? 'Editar evento' : 'Nuevo evento')}</span>
            <button className="ico-btn" onClick={closeEventModal} aria-label={t('Cerrar')} title={t('Cerrar')}><X size={18} /></button>
          </div>

          <div className="fgroup">
            <label className="flabel" htmlFor="agenda-f7">{t('Nombre')}</label>
            <input
              id="agenda-f7"
              type="text"
              className="finput"
              placeholder={t('Nombre del evento')}
              value={eventForm.name}
              onChange={e => setEventForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>

          <div className="frow">
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f8">{t('Fecha')}</label>
              <input
                id="agenda-f8"
                type="date"
                className="finput"
                value={eventForm.date}
                onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))}
              />
            </div>
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f9">{t('Hora')}</label>
              <input
                id="agenda-f9"
                type="time"
                className="finput"
                value={eventForm.time}
                onChange={e => setEventForm(f => ({ ...f, time: e.target.value }))}
              />
            </div>
          </div>

          <div className="frow">
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f10">{t('Tipo')}</label>
              <select
                id="agenda-f10"
                className="finput"
                value={eventForm.type}
                onChange={e => setEventForm(f => ({ ...f, type: e.target.value as CalEvent['type'] }))}
              >
                <option value="event">{eventTypeLabel('event', lang)}</option>
                <option value="deadline">{eventTypeLabel('deadline', lang)}</option>
                <option value="meeting">{eventTypeLabel('meeting', lang)}</option>
              </select>
            </div>
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f11">{t('Urgencia')}</label>
              <select
                id="agenda-f11"
                className="finput"
                value={eventForm.urgency}
                onChange={e => setEventForm(f => ({ ...f, urgency: e.target.value as CalEvent['urgency'] }))}
              >
                <option value="alta">{urgencyLabel('alta', lang)}</option>
                <option value="media">{urgencyLabel('media', lang)}</option>
                <option value="baja">{urgencyLabel('baja', lang)}</option>
              </select>
            </div>
          </div>

          {classes.length > 0 && (
            <div className="fgroup">
              <label className="flabel" htmlFor="agenda-f13">{t('Clase (opcional)')}</label>
              <select id="agenda-f13" className="finput" value={classes.some(c => c.id === eventForm.classId) ? eventForm.classId : ''}
                onChange={e => handleEventClassChange(e.target.value)}>
                <option value="">{t('Ninguna: es para todas o no es de una clase')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          {ofrecerColumna && (
            <div className="ag-columna">
              <label className="ag-columna-casilla">
                <input type="checkbox" checked={columna.crear} onChange={e => setColumna(c => ({ ...c, crear: e.target.checked }))} />
                <span>
                  <strong>{t('Crear también la columna en el cuaderno')}</strong>
                  <span>{t('Saldrá en el cuaderno de {clase} con este nombre y esta fecha, lista para poner las notas: así no la apuntas dos veces.', { clase: claseDelEvento?.name ?? '' })}</span>
                </span>
              </label>
              {columna.crear && (
                <div className="ag-columna-cat">
                  <label htmlFor="agenda-f14">{t('Categoría del cuaderno')}</label>
                  <select id="agenda-f14" className="finput" value={categoriaDeColumna} onChange={e => setColumna(c => ({ ...c, categoria: e.target.value }))}>
                    {categoriasDeColumna.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="fgroup">
            <label className="flabel">{t('Color')}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PALETTE.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  aria-label={t('Color {n}', { n: i + 1 })}
                  aria-pressed={eventForm.color === color}
                  onClick={() => setEventForm(f => ({ ...f, color }))}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: color,
                    border: eventForm.color === color ? '3px solid var(--text)' : '3px solid transparent',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="fgroup">
            <label className="flabel" htmlFor="agenda-f12">{t('Descripción')}</label>
            <textarea
              id="agenda-f12"
              className="finput"
              placeholder={t('Descripción opcional…')}
              rows={3}
              value={eventForm.desc}
              onChange={e => setEventForm(f => ({ ...f, desc: e.target.value }))}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            {editingEventId && (
              <button className="btn-ghost" onClick={deleteEvent} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ef4444' }}>
                <Trash2 size={15} /> {t('Eliminar')}
              </button>
            )}
            <button className="btn-accent" onClick={submitEvent} style={{ marginLeft: 'auto' }}>
              {t(editingEventId ? 'Guardar' : 'Añadir')}
            </button>
          </div>
        </div>
      </div>
      {/* Borrar el horario entero */}
      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title={t('¿Borrar tu horario?')}>
        <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 18 }}>
          {t(scheduleBlocks.length === 1
            ? 'Se quitará la {n} sesión de tu horario semanal. Los eventos del calendario no se tocan.'
            : 'Se quitarán las {n} sesiones de tu horario semanal. Los eventos del calendario no se tocan.', { n: scheduleBlocks.length })}
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn-ghost" onClick={() => setConfirmClear(false)}>{t('Cancelar')}</button>
          <button
            className="btn-ghost"
            style={{ color: 'white', background: 'var(--danger)', border: 'none' }}
            onClick={() => { onReplaceBlocks([]); setConfirmClear(false); toast(t('Horario borrado')); }}
          >
            <Trash2 size={14} /> {t('Borrar horario')}
          </button>
        </div>
      </Modal>
    </section>
  );
}
