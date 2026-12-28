import { useState, useEffect, useMemo, useRef, useCallback, lazy, memo, Suspense } from 'react';
import { CORRECCION_CON_IA } from './lib/correccionIA';
import { actualizarCalendarios, calendarios, faltaProvincia, tieneCalendario } from './lib/calendarioEscolar';
import { ToastProvider, useToast } from './components/ui/Toast';
import { UpdateBanner } from './components/UpdateBanner';
import { AvisoCopiaWeb, AvisoPdfWeb, CarpetaWebAviso } from './components/CarpetaWeb';
import { AvisoPasarAWeb } from './components/AvisoPasarAWeb';
import { DatosIlegiblesPantalla } from './components/DatosIlegibles';
import { AvisoSinGuardar } from './components/AvisoSinGuardar';
import { AvisoDeshacer } from './components/ui/AvisoDeshacer';
import { VentanaClaveIA } from './components/VentanaClaveIA';
import { useHayClaveIA } from './hooks/useClaveIA';
import { CONECTAR_YA, ConectarDriveWeb, EntrarWeb } from './pages/EntrarWeb';
import { AceptarCondiciones } from './components/AceptarCondiciones';
import { condicionesAceptadas } from './lib/condiciones';
import { hayVueltaNube, leerPermisoNube } from './platform/carpetaWeb';
import { cerrarSesion, hayToken, leerCuenta, licenciaDeLaCuenta, licenciaMiradaHace, type Cuenta } from './platform/cuentaWeb';
import { HelpChat } from './components/HelpChat';
import { Sidebar } from './components/layout/Sidebar';
import { Welcome } from './pages/Welcome';
import { guardarPaso, pasoGuardado, pasosDe } from './lib/primeraVez';
import { hasApiKey } from './services/gemini';
import { CommunityPrompt } from './components/CommunityPrompt';
import { comunidadDePerfil } from './lib/curriculum/comunidades';
import { LicenseGate } from './pages/LicenseGate';
import { betaTerminada, licenciaVencida, marcarLicenciaVencida } from './lib/licenciaVencida';
import { avisoBetaVisto, hayQueEnseñarAvisoBeta } from './lib/avisoBeta';
import { AvisoAccesoAnticipado } from './components/AvisoAccesoAnticipado';
import { LICENCIA_PERDIDA, olvidarApp } from './platform/sesionWeb';
import { getLicenseState, licenseBridge } from './services/license';
import type { LicenseState } from './types/electron';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { useAppState } from './hooks/useAppState';
import { olvidarRuta, useRuta } from './hooks/useRuta';
import { useNarrowScreen, usePhoneScreen } from './hooks/useNarrowScreen';
import { applyTheme, type ThemeKey } from './lib/utils';
import { setPrivacyRoster } from './services/privacy';
import { ocupado } from './lib/ocupado';
import { mismaEvaluacionDelDia } from './lib/evaluacionDelDia';
import { applyClassMarks } from './services/classMarks';
import { radar } from './lib/radarClase';
import type { Resultado } from './lib/buscador';
import { semanaDe } from './lib/semana';
import { HubTabs } from './components/layout/HubTabs';
import { EvaluarInicio } from './pages/EvaluarInicio';
import { EnClaseInicio } from './pages/EnClaseInicio';
import { claseAlAbrirAhora, pedirClase, recordarClase } from './lib/claseActiva';
import { claseParaSda, encargarClase, planDeOrigen, type FuenteDeSesiones, type OrigenPlan } from './lib/darLaClase';
import { ClaseActiva } from './components/ClaseActiva';
import { DocumentosInicio } from './pages/DocumentosInicio';
import { enMenu, hubEnMenu, navGroupsFor, rememberTab } from './lib/navigation';
import { vistaDeSeccion } from './lib/vistaRecursos';
import { bloquesDeApoyo } from './lib/apoyo';
import { alumnadoParaIA, exentosDelDia, LIMITACIONES, pruebasDe, recursosParaIA } from './lib/ef';
import type { SesionEF } from './types/ef';
import { isoDate, nombresCortos } from './lib/utils';
import { buildDemoApoyo } from './lib/demoApoyo';
import type { Section, Evaluation } from './types';
import { X, Menu, Search } from 'lucide-react';
import { Campana, PanelAvisos } from './components/Notificaciones';
import { avisosDe, leerOcultos, ocultarAviso, separar, volverAEnsenar, type Aviso } from './lib/notificaciones';
import { CURSO_ENTERO, cuentaEn, guardarPeriodoElegido, periodoDeHoy, periodoElegido, rangosGuardados } from './lib/periodos';
import { useHoy } from './hooks/useHoy';
import { useRecordatorios } from './hooks/useRecordatorios';
import { DEMO_USER, DEMO_COMMUNITY } from './lib/demoData';
import { useI18n, priorityLabel } from './i18n';
import { isAndroidApp, isWebApp } from './lib/platform';
import { compararAlumnos } from './lib/alumnado';
import { AvisoGuardado, type AccionesGuardado } from './components/AvisoGuardado';

/** Lo que espera el radar del número de la campana, fuera del Inicio y de Mis clases, a que el docente deje de tocar datos. */
const ESPERA_RADAR = 1500;
const AcsDeAlumno = lazy(() => import('./components/clases/AcsDeAlumno').then(m => ({ default: m.AcsDeAlumno })));
const PrimeraVez = lazy(() => import('./pages/PrimeraVez').then(m => ({ default: m.PrimeraVez })));
const Buscador = lazy(() => import('./components/Buscador').then(m => ({ default: m.Buscador })));
const ResumenDeAlumno = lazy(() => import('./components/clases/ResumenDeAlumno').then(m => ({ default: m.ResumenDeAlumno })));
const RegistroAnotaciones = lazy(() => import('./components/actitud/RegistroAnotaciones').then(m => ({ default: m.RegistroAnotaciones })));
const ClassesManager = lazy(() => import('./pages/ClassesManager').then(m => ({ default: m.ClassesManager })));
const Agenda         = lazy(() => import('./pages/Agenda').then(m => ({ default: m.Agenda })));
const Rubrics        = lazy(() => import('./pages/Rubrics').then(m => ({ default: m.Rubrics })));
const EscalasRegistro = lazy(() => import('./pages/EscalasRegistro').then(m => ({ default: m.EscalasRegistro })));
const Diana          = lazy(() => import('./pages/Diana').then(m => ({ default: m.Diana })));
const History        = lazy(() => import('./pages/History').then(m => ({ default: m.History })));
const SelfAssessments = lazy(() => import('./pages/SelfAssessments').then(m => ({ default: m.SelfAssessments })));
const AuditLog       = lazy(() => import('./pages/AuditLog').then(m => ({ default: m.AuditLog })));
const Records        = lazy(() => import('./pages/Records').then(m => ({ default: m.Records })));
const Notebook       = lazy(() => import('./pages/Notebook').then(m => ({ default: m.Notebook })));
const ClassRoom      = lazy(() => import('./pages/SecClassroom'));
// Montada y oculta no se repinta con cada cambio del resto de la app
const PizarraViva    = memo(ClassRoom);
/** Cuánto aguanta la pizarra montada sin que se vuelva a ella. */
const PIZARRA_EN_ESPERA = 20 * 60_000;
const Share          = lazy(() => import('./pages/Share').then(m => ({ default: m.Share })));
const ClassroomLive  = lazy(() => import('./pages/ClassroomLive').then(m => ({ default: m.ClassroomLive })));
const Attendance     = lazy(() => import('./pages/Attendance').then(m => ({ default: m.Attendance })));
const Actitud        = lazy(() => import('./pages/Actitud').then(m => ({ default: m.Actitud })));
const SeatingPlan    = lazy(() => import('./pages/SeatingPlan').then(m => ({ default: m.SeatingPlan })));
const Reports        = lazy(() => import('./pages/Reports').then(m => ({ default: m.Reports })));
const LearningSituations = lazy(() => import('./pages/LearningSituations').then(m => ({ default: m.LearningSituations })));
const Resources      = lazy(() => import('./pages/Resources').then(m => ({ default: m.Resources })));
const WorkSessions   = lazy(() => import('./pages/WorkSessions').then(m => ({ default: m.WorkSessions })));
const RegistroApoyo  = lazy(() => import('./pages/apoyo/RegistroApoyo').then(m => ({ default: m.RegistroApoyo })));
const AlumnadoApoyo  = lazy(() => import('./pages/apoyo/AlumnadoApoyo').then(m => ({ default: m.AlumnadoApoyo })));
const AlumnoApoyo    = lazy(() => import('./pages/apoyo/AlumnoApoyo').then(m => ({ default: m.AlumnoApoyo })));
const InicioApoyo    = lazy(() => import('./pages/apoyo/InicioApoyo').then(m => ({ default: m.InicioApoyo })));
const AgendaVisualApoyo = lazy(() => import('./pages/apoyo/AgendaVisualApoyo').then(m => ({ default: m.AgendaVisualApoyo })));
const EfPista        = lazy(() => import('./pages/ef/EfPista').then(m => ({ default: m.EfPista })));
const EfExentos      = lazy(() => import('./pages/ef/EfExentos').then(m => ({ default: m.EfExentos })));
const EfPruebas      = lazy(() => import('./pages/ef/EfPruebas').then(m => ({ default: m.EfPruebas })));
const EfEquipos      = lazy(() => import('./pages/ef/EfEquipos').then(m => ({ default: m.EfEquipos })));
const EvalFoto        = lazy(() => import('./pages/EvalFoto').then(m => ({ default: m.EvalFoto })));
const EfInicio       = lazy(() => import('./pages/ef/EfInicio').then(m => ({ default: m.EfInicio })));
const EfCircuitos    = lazy(() => import('./pages/ef/EfCircuitos').then(m => ({ default: m.EfCircuitos })));
const EfPizarra      = lazy(() => import('./pages/ef/EfPizarra').then(m => ({ default: m.EfPizarra })));
const Sesiones       = lazy(() => import('./pages/Sesiones').then(m => ({ default: m.Sesiones })));
const EfActividades  = lazy(() => import('./pages/ef/EfActividades').then(m => ({ default: m.EfActividades })));
const EfMaterial     = lazy(() => import('./pages/ef/EfMaterial').then(m => ({ default: m.EfMaterial })));

function Loading() {
  const { t } = useI18n();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: 'var(--text-3)', fontSize: 14 }}>
      <span className="spin" style={{ marginRight: 10 }} />{t('Cargando…')}
    </div>
  );
}

function AppInner() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const st = useAppState();

  // La pantalla abierta va unida a la dirección («#/cuaderno») y al historial del navegador: atrás y adelante cambian
  // de pantalla, recargar deja en la misma y `setSection` añade una entrada (hooks/useRuta.ts, lib/ruta.ts)
  const { section, setSection, llegada } = useRuta({
    profileId: st.profileId,
    tipo: st.ready && st.currentUser ? st.currentUser.tipo ?? 'aula' : null,
  });
  /** El alumno cuya ficha hay que abrir al llegar a Mis clases (desde el radar del Inicio o el buscador). */
  const [fichaPedida, setFichaPedida] = useState<{ id: string | null; clase: string | null; n: number }>({ id: null, clase: null, n: 0 });
  /** La ficha de Recursos que se ha elegido en el buscador. */
  const [fichaBuscada, setFichaBuscada] = useState<{ id: string; n: number } | null>(null);
  const olvidarFichaBuscada = useCallback(() => setFichaBuscada(null), []);
  /** El juego elegido en el buscador: se abre al llegar a Recursos › Juegos. */
  const [juegoBuscado, setJuegoBuscado] = useState<{ id: string; n: number } | null>(null);
  const olvidarJuegoBuscado = useCallback(() => setJuegoBuscado(null), []);
  /** Cuántas fichas se han elegido en el buscador: cada búsqueda es nueva aunque se elija la misma. */
  const busquedasDeFicha = useRef(0);
  const abrirAlumno = (id: string) => { setFichaPedida(p => ({ id, clase: null, n: p.n + 1 })); setSection('classes'); };
  /** El alumno cuyo informe de seguimiento hay que abrir al llegar a Informes (desde su ficha). Va en el estado, no en la dirección. */
  const [informePedido, setInformePedido] = useState<{ id: string | null; n: number }>({ id: null, n: 0 });
  const abrirInforme = (id: string) => { setInformePedido(p => ({ id, n: p.n + 1 })); setSection('reports'); };
  /**
   * El buscador general (18-11-2026): se abre con el botón «Buscar» o con Ctrl+K (⌘K). Un alumno abre su ficha, una
   * clase su alumnado, y una rúbrica o una situación de aprendizaje llevan a su pantalla con lo buscado ya escrito.
   */
  const [buscando, setBuscando] = useState(false);
  /** El panel de los avisos (la campana, 25-11-2026): abrir el buscador lo cierra, y al revés. */
  const [avisosAbiertos, setAvisosAbiertos] = useState(false);
  const [busquedaPedida, setBusquedaPedida] = useState<{ section: Section | null; texto: string; n: number }>({ section: null, texto: '', n: 0 });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); setAvisosAbiertos(false); setBuscando(v => !v); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  const irAResultado = (r: Resultado) => {
    setBuscando(false);
    setMenuOpen(false);
    if (r.tipo === 'alumno') { abrirAlumno(r.id); return; }
    if (r.tipo === 'clase') { setFichaPedida(p => ({ id: null, clase: r.id, n: p.n + 1 })); setSection('classes'); return; }
    // Las pantallas con buscador propio empiezan con el título del resultado ya escrito
    if (r.tipo === 'rubrica' || r.tipo === 'sda') setBusquedaPedida(p => ({ section: r.section, texto: r.titulo, n: p.n + 1 }));
    // Una ficha: «Mis fichas» con su panel de acciones abierto («Proyectar», «Editar»)
    if (r.tipo === 'ficha') setFichaBuscada({ id: r.id, n: ++busquedasDeFicha.current });
    // Un juego: su galería, con el juego ya abierto
    if (r.tipo === 'juego') setJuegoBuscado({ id: r.id, n: ++busquedasDeFicha.current });
    setSection(r.section);
  };
  // Volver a un apartado del menú abre la pestaña en la que se estaba
  useEffect(() => { rememberTab(section); }, [section]);
  // El calendario escolar publicado, al abrir un perfil de una comunidad que lo tiene (solo descarga)
  const comunidadPerfil = st.currentUser?.community;
  const provinciaPerfil = st.currentUser?.provincia;
  useEffect(() => {
    if (comunidadPerfil && (tieneCalendario(calendarios(), comunidadPerfil, provinciaPerfil)
      || faltaProvincia(calendarios(), comunidadPerfil, provinciaPerfil))) void actualizarCalendarios();
  }, [comunidadPerfil, provinciaPerfil]);
  const [sidebarMini, setSidebarMini] = useState(false);
  // En pantallas estrechas el menú va plegado a iconos y se abre por encima
  const narrow = useNarrowScreen();
  // En el móvil ni siquiera cabe el menú plegado: se abre desde la barra de arriba
  const phone = usePhoneScreen();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOverlay = narrow && menuOpen;
  const menuMini = narrow ? !menuOpen : sidebarMini;
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskText, setTaskText]       = useState('');
  /** Solo para volver a pintar al acabar la guía de la primera vez (lo que manda es `pasoGuardado`). */
  const [, setGuiaHecha]              = useState(0);
  const [taskPri, setTaskPri]         = useState<'high'|'medium'|'low'>('medium');

  // Al poner la clave de la IA en su ventana, la pantalla de debajo se vuelve a pintar y activa su botón de generar
  useHayClaveIA();

  // Al profesorado de PT y AL, su menú y su Inicio (ver lib/navigation.ts).
  const tipo = st.currentUser?.tipo ?? 'aula';
  const especialista = tipo === 'apoyo';
  /** Para la Agenda: una capa cuya pantalla este perfil no tiene en su menú no se ofrece. */
  const pantallaDelPerfil = useCallback((s: Section) => enMenu(s, tipo), [tipo]);
  /** Las pruebas físicas con nombre (las de partida y las del docente), para la capa de la Agenda. */
  const pruebasEF = useMemo(() => (tipo === 'ef' ? pruebasDe(st.ef) : []), [tipo, st.ef]);
  // Se memoriza para no crear una lista nueva en cada render: Aula Live la usa
  // como origen de la ruleta y reiniciaría el giro cada vez que cambie. Para
  // el de PT y AL, la ruleta es de su alumnado de apoyo, no de clases que no tiene.
  const studentFirstNames = useMemo(
    () => nombresCortos(especialista ? st.apoyo.alumnos.map(a => a.nombre) : st.students.map(s => s.name)),
    [especialista, st.students, st.apoyo.alumnos],
  );
  // La ruleta de la pizarra va clase a clase (11-10-2026): antes salían todos
  // los alumnos de todas las clases juntos.
  const ruletaClases = useMemo(
    () => (especialista ? [] : st.classes.map(c => ({
      id: c.id,
      name: c.name,
      // La etapa y el curso, para el nivel que propone «Tirar de la cuerda» (25-11-2026)
      etapa: c.etapa,
      curso: c.curso,
      nombres: nombresCortos(st.students
        .filter(s => s.class_id === c.id)
        .sort(compararAlumnos)
        .map(s => s.name)),
    }))),
    [especialista, st.classes, st.students],
  );
  const apoyoBlocks = useMemo(() => (especialista ? bloquesDeApoyo(st.apoyo.grupos) : []), [especialista, st.apoyo.grupos]);

  // EF sin tutoría: su Inicio lleva lo de EF; con tutoría, el de tutoría tal cual
  const efInicio = useMemo(() => {
    if (tipo !== 'ef' || st.currentUser?.tutor) return undefined;
    const hoy = isoDate();
    return {
      exentosHoy: exentosDelDia(st.ef, hoy).flatMap(e => {
        const s = st.students.find(x => x.id === e.alumnoId);
        if (!s) return [];
        const detalle = e.limitaciones.map(l => t(LIMITACIONES.find(x => x.id === l)!.label)).concat(e.otra.trim() ? [e.otra.trim()] : []).join(', ');
        return [{ id: e.id, nombre: s.name, clase: st.classes.find(c => c.id === s.class_id)?.name ?? '', detalle, tarea: e.tarea.trim() }];
      }),
      // La última toma de pruebas físicas de cada clase
      pruebas: st.classes.map(c => {
        const ids = new Set(st.students.filter(s => s.class_id === c.id).map(s => s.id));
        const ultima = st.ef.marcas.filter(m => ids.has(m.alumnoId)).reduce<{ fecha: string; pruebaId: string } | null>(
          (a, m) => (!a || m.fecha > a.fecha ? { fecha: m.fecha, pruebaId: m.pruebaId } : a), null);
        const prueba = ultima ? pruebasDe(st.ef).find(p => p.id === ultima.pruebaId) : undefined;
        return { id: c.id, clase: c.name, color: c.color, fecha: ultima?.fecha, prueba: prueba ? t(prueba.nombre) : undefined };
      }),
      sesiones: st.ef.sesiones.filter(s => s.fecha && s.fecha >= hoy)
        .sort((a, b) => a.fecha!.localeCompare(b.fecha!))
        .map(s => {
          const c = st.classes.find(x => x.id === s.claseId);
          return { id: s.id, titulo: s.titulo, clase: c?.name ?? '', color: c?.color ?? 'var(--text-3)', fecha: s.fecha! };
        }),
    };
  }, [tipo, st.currentUser?.tutor, st.ef, st.students, st.classes, t]);

  // La SdA de una clase de EF: el material, las instalaciones y las limitaciones sin nombres
  const setEf = st.setEf;
  const efSda = useMemo(() => {
    if (tipo !== 'ef') return undefined;
    const { material, instalaciones } = recursosParaIA(st.ef);
    return {
      material, instalaciones,
      limitacionesDe: (claseId: string) =>
        alumnadoParaIA(st.ef, st.students.filter(s => s.class_id === claseId).map(s => s.id), isoDate()),
      onPasarSesiones: (sesiones: SesionEF[]) => setEf(d => ({ ...d, sesiones: [...d.sesiones, ...sesiones] })),
    };
  }, [tipo, st.ef, st.students, setEf]);

  /**
   * El cuaderno tal como cuenta para las medias: lo guardado más el bloque
   * «Trabajo diario y actitud» que sale de las anotaciones del aula (ver
   * services/classMarks.ts). Todas las pantallas que calculan medias leen de
   * aquí; lo que se guarda en disco sigue siendo solo lo de `st`.
   */
  const gradeView = useMemo(() => applyClassMarks({
    classes: st.classes, students: st.students, gradeCategories: st.gradeCategories,
    gradeItems: st.gradeItems, grades: st.grades, classMarks: st.classMarks, marksConfigs: st.marksConfigs,
  }), [st.classes, st.students, st.gradeCategories, st.gradeItems, st.grades, st.classMarks, st.marksConfigs]);

  /** «Tu semana», para el Inicio: sesiones, eventos y lo pendiente de la anterior. */
  const semana = useMemo(
    () => (section === 'dashboard' ? semanaDe({ sesiones: st.ef.sesiones, calEvents: st.calEvents, classes: st.classes, hoy: isoDate() }) : undefined),
    [section, st.ef.sesiones, st.calEvents, st.classes],
  );

  /** Las sesiones con fecha de hoy que aún no se han dado, para «Tu jornada» del Inicio: cada una, con «Dar la clase». */
  const sesionesDeHoyInicio = useMemo(() => {
    if (section !== 'dashboard') return undefined;
    const hoy = isoDate();
    return st.ef.sesiones.filter(s => s.fecha === hoy && !s.completada && !s.archivada).map(s => {
      const c = st.classes.find(x => x.id === s.claseId);
      return { id: s.id, titulo: s.titulo, clase: c?.name ?? '', color: c?.color ?? 'var(--text-3)' };
    });
  }, [section, st.ef.sesiones, st.classes]);

  /**
   * El radar del alumnado, para el Inicio, Mis clases y los avisos de la campana. En esas dos pantallas y con el
   * panel de avisos abierto se calcula al momento; en las demás, solo para el número de la campana, cuando el
   * docente deja de tocar datos (`ESPERA_RADAR`): su coste crece con el alumnado y las anotaciones (unos 25 ms con
   * 300 alumnos y un curso de anotaciones en un ordenador), y no debe pagarse en cada toque de «Anotar actitud»,
   * de Asistencia o del Cuaderno, que responden al instante. Con el día de `useHoy`.
   */
  const hoy = useHoy();
  // Recordatorios de la Agenda: la víspera y el mismo día de cada evento, en este dispositivo (`hooks/useRecordatorios.ts`)
  useRecordatorios(st.calEvents, st.classes, hoy);
  const datosRadar = useMemo(() => ({
    classes: st.classes, students: st.students, gradeCategories: gradeView.gradeCategories, gradeItems: gradeView.gradeItems,
    grades: gradeView.grades, attendance: st.attendance, classMarks: st.classMarks, evaluations: st.evaluations, hoy,
  }), [st.classes, st.students, gradeView, st.attendance, st.classMarks, st.evaluations, hoy]);
  const radarAlMomento = section === 'dashboard' || section === 'classes' || avisosAbiertos;
  const radarAhora = useMemo(() => (radarAlMomento ? radar(datosRadar) : undefined), [radarAlMomento, datosRadar]);
  // El último calculado, por cualquiera de los dos caminos: mientras llega el nuevo, la campana cuenta con él (al salir
  // del Inicio el número no baja de golpe para volver a subir)
  const [radarEnEspera, setRadarEnEspera] = useState<ReturnType<typeof radar> | null>(null);
  useEffect(() => {
    const ya = radarAhora;
    const id = ya
      ? window.setTimeout(() => setRadarEnEspera(ya), 0)
      : window.setTimeout(() => setRadarEnEspera(radar(datosRadar)), ESPERA_RADAR);
    return () => window.clearTimeout(id);
  }, [radarAhora, datosRadar]);
  const radarAlumnado = radarAhora ?? radarEnEspera ?? undefined;

  /**
   * Los avisos de la campana (25-11-2026, `lib/notificaciones.ts`): eventos a 5 días o menos, alumnado que necesita
   * atención, notas a medio poner y tareas sin hacer. Lo que el docente oculta con «Ya lo he visto» se guarda en el
   * dispositivo, por perfil; `versionOcultos` hace volver a leerlo tras ocultar o volver a enseñar.
   */
  const [versionOcultos, setVersionOcultos] = useState(0);
  const perfilDeAvisos = st.profileId ?? '';
  const ocultosGuardados = useMemo(
    () => (versionOcultos >= 0 && perfilDeAvisos ? leerOcultos(perfilDeAvisos) : {}),
    [perfilDeAvisos, versionOcultos],
  );
  // Las fechas de las evaluaciones viven en el dispositivo, no en el estado: se leen en cada pintado (es poco) para que
  // un cambio hecho en el Cuaderno o en Actas cuente al cambiar de pantalla o al abrir el panel
  const rangosDeHoy = JSON.stringify(rangosGuardados(hoy));
  const todosLosAvisos = useMemo(() => {
    const rangos = JSON.parse(rangosDeHoy) as ReturnType<typeof rangosGuardados>;
    const periodo = periodoDeHoy(hoy, rangos);
    return avisosDe({
      hoy, calEvents: st.calEvents, classes: st.classes, students: st.students, radar: radarAlumnado,
      gradeItems: st.gradeItems, gradeCategories: st.gradeCategories, grades: st.grades, tasks: st.tasks,
      enEvaluacion: f => cuentaEn(f, periodo, hoy, rangos),
      conCuaderno: enMenu('notebook', tipo), conAlumnado: enMenu('classes', tipo),
      // En Educación Física, quien estaba exento el día de la prueba no tendrá marca: no deja la actividad a medias
      exentoEn: st.ef.exentos.length ? (id, f) => st.ef.exentos.some(e => e.alumnoId === id && e.desde <= f && (!e.hasta || e.hasta >= f)) : undefined,
    });
  }, [hoy, st.calEvents, st.classes, st.students, radarAlumnado, st.gradeItems, st.gradeCategories, st.grades, st.tasks, st.ef.exentos, tipo, rangosDeHoy]);
  const avisos = useMemo(() => separar(todosLosAvisos, ocultosGuardados, hoy), [todosLosAvisos, ocultosGuardados, hoy]);
  /** El día de la Agenda que se abre desde un aviso de evento; `n` la monta de nuevo si ya estaba abierta. */
  const [agendaPedida, setAgendaPedida] = useState<{ fecha: string | null; n: number }>({ fecha: null, n: 0 });
  /** Para abrir el Cuaderno en otra clase (y en la asignatura de la actividad) aunque ya estuviera abierto. */
  const [cuadernoPedido, setCuadernoPedido] = useState<{ asignatura: string | null; n: number }>({ asignatura: null, n: 0 });
  // El día pedido vale para esa visita a la Agenda: la siguiente se abre en su portada, como siempre
  if (section !== 'agenda' && agendaPedida.fecha) setAgendaPedida(p => ({ ...p, fecha: null }));
  const cerrarAvisos = useCallback(() => setAvisosAbiertos(false), []);
  const abrirAvisos = () => { setMenuOpen(false); setBuscando(false); setAvisosAbiertos(true); };
  /** Cada aviso abre donde vive: el día en la Agenda, la ficha del alumno, el cuaderno en su clase o el Inicio. */
  const abrirAviso = (a: Aviso) => {
    setAvisosAbiertos(false);
    setMenuOpen(false);
    if (a.tipo === 'evento') { setAgendaPedida(p => ({ fecha: a.evento.date, n: p.n + 1 })); setSection('agenda'); }
    else if (a.tipo === 'alumno') abrirAlumno(a.student.id);
    else if (a.tipo === 'notas') {
      pedirClase(a.cls.id);
      if (st.profileId) recordarClase(st.profileId, a.cls.id);
      // La actividad es de la evaluación de hoy: si el cuaderno se dejó en otra, se abre en la de hoy
      const rangos = rangosGuardados(hoy);
      const elegida = periodoElegido(hoy, rangos);
      if (elegida !== CURSO_ENTERO && !cuentaEn(a.item.date, elegida, hoy, rangos)) guardarPeriodoElegido(periodoDeHoy(hoy, rangos), hoy, rangos);
      setCuadernoPedido(p => ({ asignatura: a.asignatura, n: p.n + 1 }));
      setSection('notebook');
    } else setSection('dashboard');
  };
  const ocultar = (a: Aviso) => {
    if (!perfilDeAvisos) return;
    ocultarAviso(perfilDeAvisos, a.clave, hoy);
    setVersionOcultos(v => v + 1);
  };
  const ensenarOcultos = () => {
    if (!perfilDeAvisos) return;
    volverAEnsenar(perfilDeAvisos, avisos.ocultos.map(a => a.clave));
    setVersionOcultos(v => v + 1);
  };

  /**
   * Lo que el asistente del cuaderno puede consultar. Se arma aquí, donde
   * está todo el estado junto, y no dentro de la página: el chat necesita ver
   * clases, notas, asistencia y agenda a la vez, y el Cuaderno solo recibía
   * calificaciones.
   */
  const aiData = useMemo(() => ({
    profile: st.profile
      ? { name: st.profile.name, school: st.profile.school, subject: st.profile.subject, course: st.profile.course }
      : null,
    classes: st.classes,
    students: st.students,
    gradeCategories: gradeView.gradeCategories,
    gradeItems: gradeView.gradeItems,
    grades: gradeView.grades,
    evaluations: st.evaluations,
    attendance: st.attendance,
    reports: st.reports,
    calEvents: st.calEvents,
    scheduleBlocks: st.scheduleBlocks,
    tasks: st.tasks,
    learningSituations: st.learningSituations,
    seatingPlans: st.seatingPlans,
  }), [st.profile, st.classes, st.students, gradeView,
      st.evaluations, st.attendance, st.reports, st.calEvents, st.scheduleBlocks,
      st.tasks, st.learningSituations, st.seatingPlans]);

  useEffect(() => {
    applyTheme((localStorage.getItem('aulapro_theme') as ThemeKey) ?? 'sky');
  }, []);

  // Al cambiar de perfil se vuelve al inicio, no a la sección del docente
  // anterior (lo hace `useRuta`, que lleva la pantalla), y se suelta la pizarra.
  // Se ajusta durante el render (patrón recomendado por React para
  // «reiniciar estado cuando cambia un valor»), no en un efecto: así no se
  // pinta ni un instante la sección del perfil anterior.
  const [sectionOwner, setSectionOwner] = useState(st.profileId);
  /**
   * La pizarra sigue viva al cambiar de pantalla (19-11-2026): pasar lista o anotar actitud a mitad de
   * clase le costaba el temporizador en marcha, los grupos formados y lo dibujado, porque se desmontaba.
   * Ahora, una vez abierta, se queda montada y oculta, y se suelta sola si pasan veinte minutos sin volver
   * a ella (para no dejar abiertos el micrófono del medidor de ruido ni un vídeo) o al cambiar de perfil.
   */
  const [pizarraViva, setPizarraViva] = useState(false);
  if (section === 'sec-classroom' && !pizarraViva) setPizarraViva(true);
  if (sectionOwner !== st.profileId) {
    setSectionOwner(st.profileId);
    setPizarraViva(false);
  }
  const enPizarra = section === 'sec-classroom';
  useEffect(() => {
    if (enPizarra || !pizarraViva) return;
    // El plazo cuenta desde que se salió de la pizarra, no desde el último cambio de pantalla. Con un
    // temporizador en marcha no se suelta: el docente se fía de su aviso; se vuelve a mirar cada minuto.
    const salida = Date.now();
    const id = window.setInterval(() => {
      if (Date.now() - salida >= PIZARRA_EN_ESPERA && !ocupado('temporizador')) setPizarraViva(false);
    }, 60_000);
    return () => window.clearInterval(id);
  }, [enPizarra, pizarraViva]);
  // La clase activa (la de ahora o la última con la que se trabajó, `lib/claseActiva.ts`) se mira cada vez
  // que se entra en la pizarra, no al cargar el perfil
  const clasePizarra = useMemo(() => claseAlAbrirAhora({
    perfil: st.profileId ?? '', classes: st.classes, blocks: st.scheduleBlocks,
    comunidad: st.currentUser?.community, provincia: st.currentUser?.provincia,
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `enPizarra` está para volver a mirar la hora al entrar
  }).id, [st.profileId, st.classes, st.scheduleBlocks, st.currentUser?.community, st.currentUser?.provincia, enPizarra]);
  /**
   * Guardar una evaluación desde las pantallas de evaluar. Si ese alumno ya tiene hoy una con el mismo
   * instrumento, puede ser una corrección o un trabajo distinto: se pregunta, salvo en las escalas de
   * registro, que se abren con lo ya valorado y siempre corrigen.
   */
  const { evaluations: evaluacionesHechas, dianas: dianasHechas, addEvaluation } = st;
  const guardarEvaluacion = useCallback((ev: Evaluation, opciones: { otroTrabajo?: boolean } = {}) => {
    // Con «Evaluar a la clase» (20-11-2026) la ventana ya carga la evaluación de hoy y la corrige con
    // `updateEvaluation`; si llega aquí una nueva con `otroTrabajo`, el docente ya ha dicho que no es una corrección
    const repetida = !opciones.otroTrabajo && evaluacionesHechas.some(e => mismaEvaluacionDelDia(ev, e));
    const esEscala = dianasHechas.some(d => d.id === ev.rubric_id && d.tipo === 'registro');
    const sustituir = repetida && (esEscala || window.confirm(t('Hoy ya has evaluado a {name} con «{instrumento}». Si estás corrigiendo esa evaluación, pulsa Aceptar y esta la sustituirá. Si es otro trabajo, pulsa Cancelar y se guardarán las dos.', { name: ev.student_name, instrumento: ev.rubric_name })));
    addEvaluation(ev, { sustituir });
  }, [evaluacionesHechas, dianasHechas, addEvaluation, t]);

  /**
   * «Dar la clase» (20-11-2026, `lib/darLaClase.ts`): abre la pizarra con esa clase y la sesión montada en
   * «Plan del día». La pizarra puede estar ya montada (sigue viva entre pantallas), así que la sesión viaja
   * como un encargo que ella recoge al enseñarse, sin borrar lo que tuviera. Sin sesión, solo la clase y el plan.
   */
  const { sesiones: sesionesPreparadas, pizarras: circuitosDibujados } = st.ef;
  const { learningSituations: situaciones, saveLearningSituation: guardarSituacion, classes: clasesDelPerfil, profileId: perfilAbierto } = st;
  const fuenteDeSesiones = useMemo<FuenteDeSesiones | undefined>(() => (especialista ? undefined : {
    sesiones: sesionesPreparadas, sdas: situaciones, pizarras: circuitosDibujados, ef: tipo === 'ef',
  }), [especialista, sesionesPreparadas, situaciones, circuitosDibujados, tipo]);
  const darLaClase = useCallback((origen: OrigenPlan | null, claseId?: string) => {
    const plan = origen && fuenteDeSesiones ? planDeOrigen(fuenteDeSesiones, origen) : null;
    const clase = [claseId, plan?.sesion.claseId].find(id => !!id && clasesDelPerfil.some(c => c.id === id));
    // La pizarra abre la clase de ahora o la última usada: la de la sesión manda, como en el resto de enlaces
    if (clase) { pedirClase(clase); if (perfilAbierto) recordarClase(perfilAbierto, clase); }
    encargarClase({ ...(clase ? { claseId: clase } : {}), plan });
    setSection('sec-classroom');
  }, [fuenteDeSesiones, clasesDelPerfil, perfilAbierto, setSection]);
  /** Lo mismo con una sesión de una situación de aprendizaje que aún no se ha pasado a Sesiones. */
  const { scheduleBlocks: bloquesDelHorario, currentUser: docente } = st;
  const darLaClaseDeSda = useCallback((sdaId: string, indice: number) => {
    const sda = situaciones.find(x => x.id === sdaId);
    if (!sda) return;
    // Una situación puede ser de varias clases: si la de ahora es una de ellas, esa; si no, la principal
    const deAhora = claseAlAbrirAhora({
      perfil: perfilAbierto ?? '', classes: clasesDelPerfil, blocks: bloquesDelHorario, comunidad: docente?.community, provincia: docente?.provincia,
    }).id;
    darLaClase({ tipo: 'sda', id: sdaId, indice }, claseParaSda(sda, deAhora));
  }, [situaciones, perfilAbierto, clasesDelPerfil, bloquesDelHorario, docente, darLaClase]);
  /** La sesión montada en la pizarra, marcada como dada desde ella (lo propone al marcar su última actividad). */
  const marcarSesionDada = useCallback((o: OrigenPlan) => {
    if (o.tipo === 'sesion') {
      setEf(d => ({ ...d, sesiones: d.sesiones.map(x => (x.id === o.id ? { ...x, completada: true } : x)) }));
    } else {
      const sda = situaciones.find(x => x.id === o.id);
      if (!sda?.content.sesiones[o.indice]) return;
      guardarSituacion({ ...sda, content: { ...sda.content, sesiones: sda.content.sesiones.map((x, k) => (k === o.indice ? { ...x, completada: true } : x)) } });
    }
    toast(t('Sesión completada'));
  }, [setEf, situaciones, guardarSituacion, toast, t]);

  // Los nombres del alumnado nunca viajan a la IA: ver services/privacy.ts.
  // Tampoco los del alumnado de apoyo de PT y AL, que no está en las clases.
  useEffect(() => {
    setPrivacyRoster([...st.students, ...st.apoyo.alumnos.map(a => ({ id: a.id, name: a.nombre }))], lang);
  }, [st.students, st.apoyo.alumnos, lang]);

  // Android: el botón «atrás» cierra lo que esté abierto o vuelve al Inicio
  // antes de salir, en vez de cerrar la aplicación de golpe.
  const backState = useRef({ section, open: menuOpen || showAddTask });
  useEffect(() => { backState.current = { section, open: menuOpen || showAddTask }; }, [section, menuOpen, showAddTask]);
  useEffect(() => {
    if (!isAndroidApp()) return;
    let remove: (() => void) | undefined;
    let cancelled = false;
    import('@capacitor/app').then(({ App: CapApp }) => CapApp.addListener('backButton', () => {
      const { section: current, open } = backState.current;
      // Las ventanas se cierran tocando fuera (todas lo admiten); Escape, para el resto
      const overlays = document.querySelectorAll<HTMLElement>('.modal-overlay.open');
      if (overlays.length) {
        overlays[overlays.length - 1].click();
      } else if (open || document.querySelector('.cp, .cp-picker')) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      } else if (current === 'apoyo-alumno') {
        // De la página de un alumno se vuelve a la lista, como con «← Mi alumnado»
        setSection('apoyo-alumnado');
      } else if (current !== 'dashboard') {
        setSection('dashboard');
      } else {
        CapApp.minimizeApp();
      }
    })).then(handle => {
      if (cancelled) handle.remove();
      else remove = () => { handle.remove(); };
    });
    return () => { cancelled = true; remove?.(); };
  }, [setSection]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setShowAddTask(false); setMenuOpen(false); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // Los datos están pero no se han podido leer: no se abre vacía (el guardado automático los pisaría)
  if (st.loadError) return <DatosIlegiblesPantalla profileId={st.profileId} causa={st.loadError} />;

  if (!st.ready) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--sb-bg)', color: 'rgba(255,255,255,0.6)', fontSize: 14, gap: 10 }}>
        <span className="spin" />{t('Abriendo tu cuaderno…')}
      </div>
    );
  }

  if (!st.currentUser) {
    return (
      <Welcome
        onOpenProfile={st.openProfile}
        onCreateProfile={async (input, options) => {
          const creado = await st.createAndOpenProfile(input, options);
          // La primera vez, guiada; quien trae su trabajo de una versión anterior ya lo tiene montado
          if (!options?.importLegacy) guardarPaso(creado.id, pasosDe({ apoyo: !!input.especialidades?.length, hayIA: hasApiKey() })[0]);
          // Un perfil recién creado empieza por el Inicio, aunque se llegara con la dirección de otra pantalla
          setSection('dashboard', { sustituir: true });
          if (options?.importLegacy) toast(t('✅ ¡Bienvenido/a, {name}!', { name: input.name.split(' ')[0] }));
          else setGuiaHecha(n => n + 1);
        }}
        onExploreDemo={async input => {
          // El ejemplo de PT y AL lleva el nombre que le pone la bienvenida
          await st.createAndOpenProfile(input.especialidades?.length || input.tipoDocente === 'ef' ? input : {
            name: t(DEMO_USER.full_name), school: t(DEMO_USER.school),
            subject: t(DEMO_USER.subject), course: input.course || '', community: DEMO_COMMUNITY,   // el curso de hoy, el que calcula la bienvenida
          }, { demo: true, lang });
          setSection('dashboard', { sustituir: true });
          toast(t('✅ Datos de ejemplo cargados'));
        }}
      />
    );
  }

  if (pasoGuardado(st.currentUser.id)) {
    return (
      <>
        <AvisoSinGuardar motivo={st.errorGuardado} exportar={st.exportData} />
        <Suspense fallback={null}>
          <PrimeraVez
            perfil={st.currentUser.id} nombre={st.currentUser.full_name} comunidad={st.currentUser.community}
            tipo={st.currentUser.tipo} tutor={st.currentUser.tutor}
            classes={st.classes} students={st.students} gradeCategories={st.gradeCategories} scheduleBlocks={st.scheduleBlocks}
            onAddClass={st.addClass} onAddStudent={st.addStudent} onAddCategory={st.addGradeCategory}
            onAddBlock={st.addBlock} onReplaceBlocks={st.replaceBlocks}
            onTerminar={() => setGuiaHecha(n => n + 1)}
          />
        </Suspense>
      </>
    );
  }

  function submitTask() {
    if (!taskText.trim()) { toast(t('Escribe una descripción')); return; }
    st.addTask(taskText.trim(), taskPri);
    setTaskText('');
    setShowAddTask(false);
    toast(t('✅ Tarea añadida'));
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <AvisoSinGuardar motivo={st.errorGuardado} exportar={st.exportData} />
      <AvisoDeshacer pendiente={st.borradoPendiente} onDeshacer={st.deshacerBorrado} onOlvidar={st.olvidarBorrado} />
      <VentanaClaveIA />
      {isWebApp() && <AvisoCopiaWeb exportar={st.exportData} oculto={section === 'profile' || !!st.errorGuardado} onIrADatos={() => { setSection('profile'); setMenuOpen(false); }} />}
      {(!phone || menuOpen) && <Sidebar
        mini={menuMini}
        overlay={menuOverlay}
        onToggle={() => (narrow ? setMenuOpen(v => !v) : setSidebarMini(v => !v))}
        current={section}
        onNav={s => { setSection(s); setMenuOpen(false); }}
        user={st.currentUser}
        saving={st.saving}
        onLogout={async () => {
          await st.logout();
          // En la web, salir es salir de la cuenta: vuelve a la pantalla de entrada
          // (y quien entre después empieza por el Inicio, no por la pantalla en la que se salió)
          if (isWebApp()) { await cerrarSesion(); olvidarRuta(); window.location.reload(); return; }
          toast(t('Sesión cerrada'));
        }}
        onBuscar={() => setBuscando(true)}
        avisos={avisos.visibles.length}
        avisosAbiertos={avisosAbiertos}
        onAvisos={abrirAvisos}
      />}

      {menuOverlay && (
        <>
          {/* Ocupa el hueco del menú plegado para que el contenido no salte */}
          {!phone && <div style={{ width: 'var(--sb-w-min)', flexShrink: 0 }} />}
          <div className="sb-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
        </>
      )}

      {buscando && (
        <Suspense fallback={null}>
          <Buscador
            datos={{
              menu: navGroupsFor(tipo), classes: st.classes, students: st.students, rubrics: st.rubrics, dianas: st.dianas,
              learningSituations: st.learningSituations, fichas: st.fichas, conAula: tipo !== 'apoyo', ef: tipo === 'ef',
            }}
            onElegir={irAResultado} onCerrar={() => setBuscando(false)}
          />
        </Suspense>
      )}

      {avisosAbiertos && (
        <PanelAvisos
          avisos={avisos.visibles} ocultos={avisos.ocultos} variasClases={st.classes.length > 1}
          onAbrir={abrirAviso} onOcultar={ocultar} onVolverAEnsenar={ensenarOcultos} onTareaHecha={st.toggleTask}
          abrirTareas={!especialista} onCerrar={cerrarAvisos}
        />
      )}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {phone && (
          <header className="m-top">
            <button type="button" className="m-top-btn" onClick={() => setMenuOpen(true)} aria-label={t('Abrir el menú')} aria-expanded={menuOpen}>
              <Menu size={22} />
            </button>
            <button type="button" className="m-top-brand" onClick={() => setSection('dashboard')}>
              <img src={`${import.meta.env.BASE_URL}favicon-mini.svg`} width={28} height={28} alt="" />
              AULAPRO
            </button>
            <button type="button" className="m-top-btn" onClick={() => setBuscando(true)} aria-label={t('Buscar en AulaPro')}>
              <Search size={20} />
            </button>
            <Campana n={avisos.visibles.length} abierto={avisosAbiertos} onClick={abrirAvisos} className="m-top-btn m-top-campana" />
            <button type="button" className="m-top-avatar" onClick={() => setSection('profile')} aria-label={t('Configuración')}>
              {st.currentUser.full_name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()}
            </button>
          </header>
        )}
        {/* La página se desplaza con la ventana, no dentro de <main>. `clip`
            recorta lo que se salga a lo ancho sin convertir <main> en zona de
            desplazamiento propia: si lo fuera, nada de dentro podría quedarse
            fijo (position: sticky), ni la barra de pestañas ni los índices. */}
        <main style={{ flex: 1, overflowX: 'clip' }} className={hubEnMenu(section, tipo) ? 'with-hub' : undefined}>
          {/* La clave cambia al entrar en otro apartado: la barra se monta de
              nuevo y su animación de aviso (parpadeo) vuelve a sonar. Al
              cambiar de pestaña dentro del mismo apartado no parpadea. */}
          <HubTabs key={hubEnMenu(section, tipo)?.id ?? 'none'} section={section} tipo={tipo} onNav={setSection} />
          <ClaseActiva perfil={st.profileId ?? ''} classes={st.classes} blocks={st.scheduleBlocks} comunidad={st.currentUser.community} provincia={st.currentUser.provincia}>
          <Suspense fallback={<Loading />}>
            {section === 'dashboard' && especialista && (
              <InicioApoyo
                nombre={st.currentUser.full_name}
                data={st.apoyo}
                onNav={setSection}
                onLoadDemo={() => { st.setApoyo(() => buildDemoApoyo(new Date(), lang)); toast(t('✅ Datos de ejemplo cargados')); }}
              />
            )}
            {section === 'dashboard' && !especialista && (
              <Dashboard
                user={st.currentUser}
                tasks={st.tasks}
                scheduleBlocks={st.scheduleBlocks}
                calEvents={st.calEvents}
                students={st.students}
                classes={st.classes}
                evaluations={st.evaluations}
                attendance={st.attendance}
                gradeCategories={gradeView.gradeCategories}
                gradeItems={gradeView.gradeItems}
                grades={gradeView.grades}
                onNav={s => setSection(s as Section)}
                onAddTask={() => setShowAddTask(true)}
                onToggleTask={st.toggleTask}
                onLoadDemo={() => { st.loadDemoData(lang); toast(t('✅ Datos de ejemplo cargados')); }}
                radar={radarAlumnado}
                onOpenStudent={abrirAlumno}
                semana={semana}
                onVerSesiones={() => setSection(tipo === 'ef' ? 'ef-sesiones' : 'sesiones')}
                sesionesHoy={sesionesDeHoyInicio}
                onDarLaClase={id => darLaClase({ tipo: 'sesion', id })}
                ef={efInicio}
              />
            )}
            {section === 'classes' && (
              <ClassesManager
                classes={st.classes}
                students={st.students}
                evaluations={st.evaluations}
                rubrics={st.rubrics}
                onAddClass={st.addClass}
                onUpdateClass={st.updateClass}
                onDeleteClass={st.deleteClass}
                onAddStudent={st.addStudent}
                onUpdateStudent={st.updateStudent}
                onDeleteStudent={st.deleteStudent}
                onAddStudents={ss => ss.forEach(st.addStudent)}
                onOpenEval={() => setSection('rubrics')}
                profileId={st.profileId}
                comunidad={st.currentUser?.community}
                gradeCategories={gradeView.gradeCategories}
                gradeItems={gradeView.gradeItems}
                grades={gradeView.grades}
                radar={radarAlumnado}
                key={fichaPedida.n}
                alumnoInicial={fichaPedida.id}
                claseInicial={fichaPedida.clase}
                onAlumnoAbierto={() => setFichaPedida(p => ({ ...p, id: null, clase: null }))}
                resumenDeAlumno={s => {
                  const cls = st.classes.find(c => c.id === s.class_id);
                  return cls && (
                    <Suspense fallback={null}>
                      <ResumenDeAlumno student={s} cls={cls} companeros={st.students.filter(x => x.class_id === s.class_id).map(x => x.id)}
                        gradeCategories={gradeView.gradeCategories} gradeItems={gradeView.gradeItems} grades={gradeView.grades}
                        attendance={st.attendance} classMarks={st.classMarks} evaluations={st.evaluations}
                        onInforme={pantallaDelPerfil('reports') ? () => abrirInforme(s.id) : undefined} />
                    </Suspense>
                  );
                }}
                registroDeAlumno={s => {
                  const cls = st.classes.find(c => c.id === s.class_id);
                  return cls && (
                    <Suspense fallback={null}>
                      <RegistroAnotaciones student={s} cls={cls} classMarks={st.classMarks}
                        onMotivo={st.setMotivoDeAnotacion} onDelete={st.deleteClassMark} />
                    </Suspense>
                  );
                }}
                acsDeAlumno={s => (
                  <Suspense fallback={null}>
                    <AcsDeAlumno student={s} cls={st.classes.find(c => c.id === s.class_id)} apoyo={st.apoyo} onApoyo={st.setApoyo}
                      comunidad={st.currentUser?.community}
                      docente={{ nombre: st.profile?.name ?? '', centro: st.profile?.school ?? '', curso: st.profile?.course ?? '' }} />
                  </Suspense>
                )}
              />
            )}
            {section === 'agenda' && (
              <Agenda
                key={agendaPedida.n}
                diaInicial={agendaPedida.fecha}
                classes={st.classes}
                scheduleBlocks={st.scheduleBlocks}
                apoyoBlocks={apoyoBlocks}
                calEvents={st.calEvents}
                onAddBlock={b => { st.addBlock(b); toast(t('✅ Bloque añadido')); }}
                onUpdateBlock={b => { st.updateBlock(b); toast(t('✅ Actualizado')); }}
                onDeleteBlock={(id: string) => { st.deleteBlock(id); toast(t('Bloque eliminado')); }}
                onReplaceBlocks={st.replaceBlocks}
                onAddCalEvent={ev => { st.addCalEvent(ev); toast(t('✅ Evento añadido')); }}
                onUpdateCalEvent={ev => { st.updateCalEvent(ev); toast(t('✅ Actualizado')); }}
                onDeleteCalEvent={(id: string) => { st.deleteCalEvent(id); toast(t('Evento eliminado')); }}
                onNav={s => setSection(s as Section)}
                comunidad={st.currentUser.community}
                provincia={st.currentUser.provincia}
                sesiones={st.ef.sesiones} gradeItems={st.gradeItems} gradeCategories={st.gradeCategories} workSessions={st.workSessions}
                marcas={st.ef.marcas} pruebas={pruebasEF} students={st.students}
                esEF={tipo === 'ef'} tienePantalla={pantallaDelPerfil} onAddGradeItem={st.addGradeItem}
              />
            )}
            {section === 'evaluar' && (
              <EvaluarInicio
                classes={st.classes}
                rubrics={st.rubrics}
                dianas={st.dianas}
                evaluations={st.evaluations}
                comunidad={st.currentUser?.community}
                onNav={setSection}
              />
            )}
            {CORRECCION_CON_IA && section === 'evalfoto' && (
              <EvalFoto
                classes={st.classes} students={st.students} gradeCategories={st.gradeCategories} gradeItems={st.gradeItems}
                onAddGradeItem={st.addGradeItem} onSetGrade={st.setGrade} onNav={setSection}
              />
            )}
            {(section === 'rubrics' || section === 'dianas') && (
              <Rubrics
                key={busquedaPedida.n}
                busquedaInicial={busquedaPedida.section === section ? busquedaPedida.texto : ''}
                onBusquedaUsada={() => setBusquedaPedida(p => ({ ...p, section: null, texto: '' }))}
                vista={section}
                rubrics={st.rubrics}
                dianas={st.dianas}
                evaluations={st.evaluations}
                classes={st.classes}
                students={st.students}
                lawDocument={st.lawDocument}
                onAddRubric={r => { st.addRubric(r); toast(t('✅ Rúbrica creada')); }}
                onUpdateRubric={r => { st.updateRubric(r); toast(t('✅ Actualizada')); }}
                onDeleteRubric={(id: string) => { st.deleteRubric(id); toast(t('Rúbrica eliminada')); }}
                onAddDiana={st.addDiana}
                onUpdateDiana={st.updateDiana}
                onDeleteDiana={st.deleteDiana}
                onAddEvaluation={guardarEvaluacion}
                onUpdateEvaluation={st.updateEvaluation}
                scheduleBlocks={st.scheduleBlocks}
                gradeCategories={st.gradeCategories}
                comunidad={st.currentUser?.community}
                ef={tipo === 'ef'}
              />
            )}
            {section === 'registros' && (
              <EscalasRegistro
                dianas={st.dianas} evaluations={st.evaluations} classes={st.classes} students={st.students}
                gradeCategories={st.gradeCategories}
                onAddDiana={st.addDiana} onUpdateDiana={st.updateDiana} onDeleteDiana={st.deleteDiana}
                onAddEvaluation={guardarEvaluacion}
                ef={tipo === 'ef'}
              />
            )}
            {section === 'diana' && (
              <Diana
                classes={st.classes}
                students={st.students}
                evaluations={st.evaluations}
                rubrics={st.rubrics}
                dianas={st.dianas}
                lawDocument={st.lawDocument}
                dianaProfiles={st.dianaProfiles}
                onSaveDiana={st.saveDianaProfile}
                comunidad={st.currentUser?.community}
              />
            )}
            {section === 'selfassess' && (
              <SelfAssessments
                sessions={st.selfAssessments}
                onInclude={st.includeSelfAssessment}
                onDelete={st.deleteSelfAssessment}
                onNav={s => setSection(s as Section)}
              />
            )}
            {section === 'audit' && (
              <AuditLog onVolver={() => setSection('profile')} auditLog={st.auditLog} onClear={st.clearAuditLog} />
            )}
            {section === 'records' && (
              <Records
                classes={st.classes}
                students={st.students}
                gradeCategories={st.gradeCategories}
                gradeItems={st.gradeItems}
                grades={st.grades}
                classMarks={st.classMarks}
                marksConfigs={st.marksConfigs}
                evaluations={st.evaluations}
                comunidad={st.currentUser?.community}
                teacherName={st.profile?.name ?? ''}
                course={st.profile?.course ?? ''}
                onNav={s => setSection(s as Section)}
              />
            )}
            {section === 'history' && (
              <History
                autoevaluaciones={st.selfAssessments.length}
                onVerAutoevaluaciones={() => setSection('selfassess')}
                evaluations={st.evaluations}
                classes={st.classes}
                students={st.students}
                rubrics={st.rubrics}
                dianas={st.dianas}
                onOpenEval={() => setSection('rubrics')}
                onDeleteEval={st.deleteEvaluation}
                onUpdateEval={st.updateEvaluation}
              />
            )}
            {section === 'notebook' && (
              <Notebook
                key={cuadernoPedido.n}
                asignaturaInicial={cuadernoPedido.asignatura}
                classes={st.classes}
                students={st.students}
                acsAula={st.apoyo.acsAula}
                gradeCategories={gradeView.gradeCategories}
                gradeItems={gradeView.gradeItems}
                grades={gradeView.grades}
                classMarks={st.classMarks}
                marksConfigs={st.marksConfigs}
                onSaveMarksConfig={st.setMarksConfig}
                onAddCategory={st.addGradeCategory}
                onUpdateCategory={st.updateGradeCategory}
                onDeleteCategory={st.deleteGradeCategory}
                onAddItem={st.addGradeItem}
                onUpdateItem={st.updateGradeItem}
                onDeleteItem={st.deleteGradeItem}
                onSetGrade={st.setGrade}
                onSetGrades={st.setManyGrades}
                lawDocument={st.lawDocument}
                onLawDocumentChange={st.setLawDocument}
                onNav={s => setSection(s as Section)}
                evaluations={st.evaluations}
                comunidad={st.currentUser.community}
                aiData={aiData}
                chat={st.chat}
                onChatChange={st.setChat}
              />
            )}
            {section === 'classroom-live' && (
              <ClassroomLive
                classes={st.classes}
                students={st.students}
                rubrics={st.rubrics}
                dianas={st.dianas}
                onNav={s => setSection(s as Section)}
                // Solo guarda la sesión. Pasarla al Historial es una decisión
                // posterior, desde la pantalla de Autoevaluaciones.
                onSaveSelfAssessment={st.saveSelfAssessment}
              />
            )}
            {section === 'share' && (
              <Share
                classes={st.classes}
                source={st.syncSource}
                userName={st.currentUser?.full_name ?? 'Docente'}
                onImport={st.importarPaquete}
              />
            )}
            {section === 'attendance' && (
              <Attendance
                classes={st.classes}
                students={st.students}
                attendance={st.attendance}
                onSet={st.setAttendanceFor}
                onSetDay={st.setAttendanceDay}
                onNav={s => setSection(s as Section)}
                scheduleBlocks={st.scheduleBlocks}
                onUpdateStudent={st.updateStudent}
              />
            )}
            {section === 'enclase' && (
              <EnClaseInicio
                classes={st.classes}
                scheduleBlocks={st.scheduleBlocks}
                classMarks={st.classMarks}
                seatingPlans={st.seatingPlans}
                comunidad={st.currentUser?.community}
                provincia={st.currentUser?.provincia}
                onNav={setSection}
                sesiones={fuenteDeSesiones}
                onDarLaClase={darLaClase}
              />
            )}
            {section === 'actitud' && (
              <Actitud
                classes={st.classes}
                students={st.students}
                classMarks={st.classMarks}
                marksConfigs={st.marksConfigs}
                attendance={st.attendance}
                scheduleBlocks={st.scheduleBlocks}
                onAdd={st.addClassMark}
                onDelete={st.deleteClassMark}
                onMotivo={st.setMotivoDeAnotacion}
                onNav={s => setSection(s as Section)}
              />
            )}
            {section === 'seating' && (
              <SeatingPlan
                classes={st.classes}
                students={st.students}
                gradeCategories={gradeView.gradeCategories}
                gradeItems={gradeView.gradeItems}
                grades={gradeView.grades}
                attendance={st.attendance}
                seatingPlans={st.seatingPlans}
                onSave={st.setSeatingPlan}
                classMarks={st.classMarks}
                marksConfigs={st.marksConfigs}
                onAddMark={st.addClassMark}
                onDeleteMark={st.deleteClassMark}
                onNav={s => setSection(s as Section)}
              />
            )}
            {section === 'documentos' && (
              <DocumentosInicio
                classes={st.classes}
                reports={st.reports}
                gradeItems={st.gradeItems}
                learningSituations={st.learningSituations}
                fichas={st.fichas}
                sesiones={st.ef.sesiones.filter(x => !x.archivada).length}
                onNav={setSection}
              />
            )}
            {section === 'reports' && (
              <Reports
                key={informePedido.n}
                alumnoInicial={informePedido.id}
                onAlumnoAbierto={() => setInformePedido(p => ({ ...p, id: null }))}
                classes={st.classes}
                students={st.students}
                evaluations={st.evaluations}
                rubrics={st.rubrics}
                dianas={st.dianas}
                gradeCategories={st.gradeCategories}
                gradeItems={st.gradeItems}
                grades={st.grades}
                classMarks={st.classMarks}
                marksConfigs={st.marksConfigs}
                attendance={st.attendance}
                reports={st.reports}
                comunidad={st.currentUser.community}
                onAddReport={st.addReport}
                onAddReports={st.addReports}
                onUpdateReport={st.updateReport}
                onDeleteReport={st.deleteReport}
                onNav={s => setSection(s as Section)}
                sesiones={st.ef.sesiones}
                learningSituations={st.learningSituations}
                ef={st.ef}
              />
            )}
            {(section === 'learning-situations' || section === 'ef-sda') && (
              <LearningSituations
                key={`${section}-${busquedaPedida.n}`}
                busquedaInicial={busquedaPedida.section === section ? busquedaPedida.texto : ''}
                onBusquedaUsada={() => setBusquedaPedida(p => ({ ...p, section: null, texto: '' }))}
                ef={efSda}
                onPasarSesiones={sesiones => st.setEf(d => ({ ...d, sesiones: [...d.sesiones, ...sesiones] }))}
                classes={st.classes}
                students={st.students}
                evaluations={st.evaluations}
                acsAula={st.apoyo.acsAula}
                gradeCategories={st.gradeCategories}
                learningSituations={st.learningSituations}
                comunidad={st.currentUser?.community}
                onUpdateClass={st.updateClass}
                onSave={s => { st.saveLearningSituation(s); }}
                onDelete={id => { st.deleteLearningSituation(id); toast(t('Situación de aprendizaje eliminada')); }}
                onAddRubric={r => { st.addRubric(r); }}
                onAddDiana={d => { st.addDiana(d); }}
                onAddFicha={f => { st.saveFicha(f); }}
                onNav={s => setSection(s as Section)}
                onDarLaClase={especialista ? undefined : darLaClaseDeSda}
              />
            )}
            {vistaDeSeccion(section) && (
              // Las tres partes de Recursos son el mismo componente en el mismo sitio: pasar de una a otra no pierde lo escrito.
              // Sin `key` y sin partir esta condición en tres: con una `key` por pantalla, o un <Resources> por parte, React
              // montaría otro y se perdería la ficha a medio hacer (Resources.portada.test.tsx lo vigila en este archivo)
              <Resources
                vista={vistaDeSeccion(section)!}
                fichaBuscada={fichaBuscada} onFichaBuscadaAtendida={olvidarFichaBuscada}
                juegoBuscado={juegoBuscado} onJuegoBuscadoAtendido={olvidarJuegoBuscado}
                classes={st.classes}
                fichas={st.fichas}
                onSave={f => { st.saveFicha(f); }}
                onDelete={id => { st.deleteFicha(id); toast(t('Ficha eliminada')); }}
                onNav={s => setSection(s as Section)}
                apoyo={especialista ? st.apoyo : undefined}
                students={st.students} acsAula={st.apoyo.acsAula} comunidad={st.currentUser?.community}
              />
            )}
            {(section === 'meetings' || section === 'trainings') && (
              <WorkSessions
                // La clave fuerza a React a montar la pantalla de nuevo al
                // pasar de Reuniones a Formaciones: es el mismo componente y,
                // sin esto, se quedaría abierto el detalle de la otra lista.
                key={section}
                kind={section === 'meetings' ? 'meeting' : 'training'}
                sessions={st.workSessions}
                onSave={st.saveWorkSession}
                onDelete={id => { st.deleteWorkSession(id); toast(t('Eliminado')); }}
                onNav={s => setSection(s as Section)}
              />
            )}
            {section === 'apoyo-registro' && (
              <RegistroApoyo data={st.apoyo} onChange={st.setApoyo} comunidad={st.currentUser.community} onNav={s => setSection(s as Section)} />
            )}
            {section === 'apoyo-alumnado' && (
              <AlumnadoApoyo
                data={st.apoyo}
                onChange={st.setApoyo}
                especialidades={st.currentUser.especialidades ?? []}
                comunidad={st.currentUser.community}
                onNav={setSection}
              />
            )}
            {section === 'apoyo-alumno' && (
              <AlumnoApoyo
                // Atrás o adelante entre las páginas de dos alumnos: se monta de nuevo con el de esa entrada
                key={llegada}
                data={st.apoyo}
                onChange={st.setApoyo}
                especialidades={st.currentUser.especialidades ?? []}
                comunidad={st.currentUser.community}
                docente={{ nombre: st.profile?.name ?? '', centro: st.profile?.school ?? '', curso: st.profile?.course ?? '' }}
                onNav={setSection}
              />
            )}
            {section === 'apoyo-agenda-visual' && (
              <AgendaVisualApoyo data={st.apoyo} onChange={st.setApoyo} />
            )}
            {section === 'ef-pista' && (
              <EfPista
                classes={st.classes} students={st.students} scheduleBlocks={st.scheduleBlocks}
                classMarks={st.classMarks} ef={st.ef}
                onAddMark={st.addClassMark} onDeleteMark={st.deleteClassMark} onNav={setSection}
              />
            )}
            {section === 'ef-exentos' && (
              <EfExentos classes={st.classes} students={st.students} ef={st.ef} onChangeEf={st.setEf} onNav={setSection} />
            )}
            {section === 'ef-pruebas' && (
              <EfPruebas
                classes={st.classes} students={st.students} ef={st.ef} onChangeEf={st.setEf}
                gradeCategories={st.gradeCategories} onAddGradeItem={st.addGradeItem} onSetGrade={st.setGrade} onNav={setSection}
              />
            )}
            {section === 'ef-equipos' && (
              <EfEquipos classes={st.classes} students={st.students} attendance={st.attendance} ef={st.ef} onChangeEf={st.setEf} onNav={setSection} />
            )}
            {section === 'ef-inicio' && <EfInicio ef={st.ef} onNav={setSection} />}
            {section === 'ef-circuitos' && <EfCircuitos ef={st.ef} onChangeEf={st.setEf} />}
            {section === 'ef-pizarra' && <EfPizarra ef={st.ef} onChangeEf={st.setEf} comunidad={st.currentUser?.community} />}
            {(section === 'sesiones' || section === 'ef-sesiones') && (
              <Sesiones
                perfil={tipo === 'ef' ? 'ef' : 'aula'}
                classes={st.classes} students={st.students} acsAula={st.apoyo.acsAula} scheduleBlocks={st.scheduleBlocks} ef={st.ef} onChangeEf={st.setEf}
                comunidad={st.currentUser?.community} rubrics={st.rubrics} dianas={st.dianas} onAddDiana={st.addDiana}
                onNav={s => setSection(s)} evaluations={st.evaluations} lawDocument={st.lawDocument} onAddEvaluation={guardarEvaluacion} onUpdateEvaluation={st.updateEvaluation}
                learningSituations={st.learningSituations} onSaveSda={st.saveLearningSituation}
                onAbrirSda={() => setSection(tipo === 'ef' ? 'ef-sda' : 'learning-situations')}
                calEvents={st.calEvents} onApuntarCambio={n => st.apuntarCambio({ tipo: 'fechas', cuantos: n })}
                onDarLaClase={s => darLaClase({ tipo: 'sesion', id: s.id }, s.claseId)}
              />
            )}
            {section === 'ef-actividades' && (
              <EfActividades classes={st.classes} students={st.students} ef={st.ef} onChangeEf={st.setEf} comunidad={st.currentUser?.community} />
            )}
            {section === 'ef-material' && <EfMaterial ef={st.ef} onChangeEf={st.setEf} />}
            {section === 'profile' && (
              <Profile
                onVerRegistro={() => setSection('audit')}
                user={st.currentUser}
                profile={st.profile}
                profileId={st.profileId}
                course={st.profile?.course ?? ''}
                onUpdateUser={u => {
                  st.updateUser({
                    name: u.full_name, school: u.school,
                    subject: u.subject, course: u.course,
                    ...(u.community ? { community: u.community } : {}),
                    ...(u.provincia !== undefined ? { provincia: u.provincia ?? undefined } : {}),
                    ...(u.especialidades ? { especialidades: u.especialidades } : {}),
                    ...(u.tipoDocente ? { tipoDocente: u.tipoDocente } : {}),
                    ...(u.tutor !== undefined ? { tutor: u.tutor } : {}),
                  });
                }}
                onUpdateSecurity={st.updateUser}
                onExportData={st.exportData}
                onImportData={st.importData}
                onClearSchoolYear={st.clearSchoolYear}
                datosDelCurso={st.datosDelCurso}
                onStartSchoolYear={st.startNewSchoolYear}
              />
            )}
          </Suspense>
          {/* La pizarra, viva entre pantallas, va fuera de la espera de las demás páginas (20-11-2026): la primera
              vez que se abre otra pantalla, esa espera oculta todo lo que tiene dentro y, al volver a enseñarlo,
              React monta de nuevo sus efectos; la pizarra estaba oculta y sin medidas, y sus ventanas quedaban
              desplazadas al doble de su sitio (algunas, fuera de la pantalla). */}
          <Suspense fallback={<Loading />}>
            {(section === 'sec-classroom' || pizarraViva) && (
              <div style={{ display: section === 'sec-classroom' ? 'contents' : 'none' }}>
                <PizarraViva
                  studentNames={studentFirstNames}
                  clases={ruletaClases}
                  claseInicial={clasePizarra}
                  fichas={st.fichas}
                  sesiones={fuenteDeSesiones}
                  onSesionDada={marcarSesionDada}
                />
              </div>
            )}
          </Suspense>
          </ClaseActiva>
        </main>
      </div>

      {/* Ayuda sobre la aplicación: botón flotante en todas las pantallas.
          Va aquí dentro y no junto a UpdateBanner porque necesita saber en qué
          sección está el docente y poder llevarle a otra. */}
      <HelpChat section={section} onNav={s => setSection(s as Section)} puedeIr={s => enMenu(s as Section, tipo)} />

      {/* A los perfiles anteriores a la comunidad se les pregunta una sola vez,
          la elijan o la dejen para después (ver `communityPromptAt`). */}
      {st.profile && !comunidadDePerfil(st.profile.community) && !st.profile.communityPromptAt && (
        <CommunityPrompt
          onChoose={community => { void st.updateUser({ community, communityPromptAt: new Date().toISOString() }); }}
          onLater={() => { void st.updateUser({ communityPromptAt: new Date().toISOString() }); }}
        />
      )}

      {/* Modal nueva tarea */}
      <div className={`modal-overlay${showAddTask ? ' open' : ''}`} onClick={e => e.target === e.currentTarget && setShowAddTask(false)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-hd">
            <div className="modal-title">{t('Nueva tarea')}</div>
            <button className="ico-btn" onClick={() => setShowAddTask(false)} aria-label={t('Cerrar')} title={t('Cerrar')}><X size={17} /></button>
          </div>
          <div className="fgroup">
            <label className="flabel" htmlFor="app-f1">{t('Descripción')}</label>
            <input id="app-f1" className="finput" value={taskText} onChange={e => setTaskText(e.target.value)} placeholder={t('Ej: Corregir exámenes 3º ESO A')}
              onKeyDown={e => { if (e.key === 'Enter') submitTask(); }}
            />
          </div>
          <div className="fgroup">
            <label className="flabel" htmlFor="app-f2">{t('Prioridad')}</label>
            <select id="app-f2" className="finput" value={taskPri} onChange={e => setTaskPri(e.target.value as 'high' | 'medium' | 'low')} style={{ cursor: 'pointer' }}>
              <option value="high">{priorityLabel('high', lang)}</option>
              <option value="medium">{priorityLabel('medium', lang)}</option>
              <option value="low">{priorityLabel('low', lang)}</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn-accent" style={{ flex: 1, justifyContent: 'center' }} onClick={submitTask}>{t('Añadir tarea')}</button>
            <button className="btn-ghost" onClick={() => setShowAddTask(false)}>{t('Cancelar')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * En escritorio, antes de nada, la licencia (ver `electron/license.cjs`).
 * Quien ya usaba AulaPro antes de la venta es fundador y pasa directo; en el
 * navegador no hay licencia.
 */
function LicenseCheck({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [state, setState] = useState<LicenseState | null | undefined>(licenseBridge() ? undefined : null);
  // Acceso anticipado gratuito (beta): antes de usar la app hay que leer y confirmar el aviso (lib/avisoBeta.ts)
  const [avisoVisto, setAvisoVisto] = useState(avisoBetaVisto);
  useEffect(() => {
    if (state !== undefined) return;
    getLicenseState().then(async s => {
      // Versión web: si la cuenta con la que acaba de entrar compró AulaPro, se activa sola
      // Sin límite de dispositivos: la licencia es de la cuenta (decisión del dueño, 29-10-2026)
      const bridge = licenseBridge();
      // Sin token de esta sesión, la compra también se mira cuando la firma está a punto de caducar (un fundador no
      // tiene clave que renovar cada día: su firma se renueva con su cuenta)
      const casiCaducada = !!s?.firmaHasta && s.firmaHasta - Date.now() < 2 * 24 * 60 * 60 * 1000;
      if (isWebApp() && bridge?.porCuenta && !s?.required && (hayToken() || casiCaducada)) {
        // Ya hay licencia guardada y con firma válida: la app abre sin esperar a la red (eran de 1 a 4 s en cada recarga)
        // y la compra se vuelve a mirar en segundo plano. Si se devolvió o terminó, se bloquea en cuanto contesta la función (unos segundos después de abrir).
        setState(s);
        if (!licenciaMiradaHace(10 * 60_000)) {
          void licenciaDeLaCuenta().then(async b => {
            if (b.key) await bridge.porCuenta?.(b.key, b.firma);
            else if (!('error' in b && b.error)) {
              // La suscripción terminó: se bloquea ya, al abrir, y no en la próxima apertura (el trabajo queda en el navegador)
              const n = await bridge.porCuenta?.(null);
              if (n?.required) setState(n);
            }
          }).catch(() => {});
        }
        return;
      }
      if (isWebApp() && bridge?.porCuenta && (s?.required || hayToken())) {
        const b = await licenciaDeLaCuenta();
        if (b.key) { setState(await bridge.porCuenta(b.key, b.firma)); return; }
        // Comprobada sin compra (devuelta o anulada): se quita la de la cuenta
        if (!('error' in b && b.error)) { s = await bridge.porCuenta(null); }
      }
      // Una clave escrita a mano en otro dispositivo de esta cuenta, guardada en su Drive
      if (isWebApp() && bridge && s?.required) {
        const { claveDeNube } = await import('./platform/carpetaWeb');
        const k = await claveDeNube();
        if (k) {
          const r = await bridge.activate(k);
          if (r.ok) { setState(r.state); return; }
          // La clave de la nube ha caducado: la pantalla dice que la suscripción terminó, no que no hay licencia
          if (r.error === 'desactivada') marcarLicenciaVencida();
        }
      }
      setState(s);
    });
  }, [state]);

  // La licencia se ha perdido con la app abierta (la comprobación de la clave contestó tarde): a la pantalla de licencia ya
  useEffect(() => {
    const perdida = () => { void getLicenseState().then(n => { if (n?.required) setState(n); }); };
    window.addEventListener(LICENCIA_PERDIDA, perdida);
    return () => window.removeEventListener(LICENCIA_PERDIDA, perdida);
  }, []);

  // Con la pestaña abierta, cada 15 minutos y al volver a ella: se mira si la licencia está bloqueada en el servidor
  // (Lemon Squeezy avisó de que terminó) y, si hace más de una hora de la última, se comprueba con la tienda
  // (`revisar`, platform/androidLicense.ts). Si la licencia se pierde, avisa `LICENCIA_PERDIDA`.
  useEffect(() => {
    if (!isWebApp()) return;
    // Con lo que devuelve: si la licencia se perdió antes de que esta pantalla escuchara `LICENCIA_PERDIDA` (la comprobación
    // en segundo plano al abrir puede contestar muy deprisa), aquí se bloquea igual
    const revisar = () => {
      if (document.visibilityState !== 'visible') return;
      void licenseBridge()?.revisar?.().then(n => { if (n?.required) setState(n); }).catch(() => {});
    };
    const id = setInterval(revisar, 15 * 60 * 1000);
    const primera = setTimeout(revisar, 15_000);
    document.addEventListener('visibilitychange', revisar);
    return () => { clearInterval(id); clearTimeout(primera); document.removeEventListener('visibilitychange', revisar); };
  }, []);

  // La suscripción terminó (lo ha confirmado el servidor): fuera la sesión y el código de la app guardado en el
  // dispositivo; el trabajo se queda. Al renovar se vuelve a descargar.
  // También al terminar el acceso anticipado gratuito (beta): ya no se puede usar sin suscribirse
  const bloqueada = !!state?.required && isWebApp() && (licenciaVencida() || betaTerminada());
  useEffect(() => { if (bloqueada) void olvidarApp(); }, [bloqueada]);

  if (state === undefined) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--sb-bg)', color: 'rgba(255,255,255,0.6)', fontSize: 14, gap: 10 }}>
        <span className="spin" />{t('Abriendo tu cuaderno…')}
      </div>
    );
  }
  if (state?.required) return <LicenseGate state={state} onChange={setState} />;
  if (isWebApp() && hayQueEnseñarAvisoBeta(state?.status, avisoVisto)) return <AvisoAccesoAnticipado onContinuar={() => setAvisoVisto(true)} />;
  return <>{children}</>;
}

/** Versión web: antes de la licencia, entrar con la cuenta (ver `platform/cuentaWeb.ts`). */
function CuentaCheck({ children }: { children: React.ReactNode }) {
  const [cuenta, setCuenta] = useState<Cuenta | null | undefined>(isWebApp() ? undefined : null);
  const [aceptadas, setAceptadas] = useState(condicionesAceptadas);
  useEffect(() => {
    if (cuenta !== undefined) return;
    leerCuenta().then(c => setCuenta(c ?? null));
  }, [cuenta]);
  const entrar = useCallback((c: Cuenta) => setCuenta(c), []);
  // Después de entrar: el paso de Drive, salvo que ya esté o se haya dicho «Ahora no» en esta sesión
  const [pasoDrive, setPasoDrive] = useState<boolean | undefined>(isWebApp() ? undefined : false);
  useEffect(() => {
    if (!cuenta || pasoDrive !== undefined) return;
    let saltado = false;
    try { saltado = sessionStorage.getItem('aulapro_drive_ahora_no') === '1'; } catch { /* sin almacenamiento */ }
    let ya = false;
    try { ya = sessionStorage.getItem(CONECTAR_YA) === '1'; } catch { /* sin almacenamiento */ }
    const directo = ya || hayVueltaNube();
    leerPermisoNube().then(p => setPasoDrive(directo || (!p && !saltado)));
  }, [cuenta, pasoDrive]);
  const listoDrive = useCallback(() => {
    try { sessionStorage.setItem('aulapro_drive_ahora_no', '1'); } catch { /* sin almacenamiento */ }
    setPasoDrive(false);
  }, []);
  if (!isWebApp()) return <>{children}</>;
  if (cuenta === undefined) return null;
  if (!cuenta) return <EntrarWeb onEntrar={entrar} />;
  // Quien ya había entrado antes de la casilla de las condiciones, o cuando cambia su versión, la marca una vez (lib/condiciones.ts)
  if (!aceptadas) return <AceptarCondiciones onAceptar={() => setAceptadas(true)} />;
  if (pasoDrive === undefined) return null;
  if (pasoDrive) return <ConectarDriveWeb onListo={listoDrive} />;
  return <>{children}</>;
}

/** En Android, el aviso de «Guardado» con sus botones (el puente nativo se carga solo ahí). */
function AvisoGuardadoAndroid() {
  const [acciones, setAcciones] = useState<AccionesGuardado | null>(null);
  useEffect(() => {
    let vivo = true;
    import('./platform/android').then(m => { if (vivo) setAcciones(m.guardadoAndroid); });
    return () => { vivo = false; };
  }, []);
  return acciones ? <AvisoGuardado acciones={acciones} /> : null;
}

export default function App() {
  return (
    <ToastProvider>
      <CuentaCheck><LicenseCheck><AppInner /></LicenseCheck></CuentaCheck>
      <UpdateBanner />
      {isWebApp() && <><CarpetaWebAviso /><AvisoPdfWeb /></>}
      {isAndroidApp() && <AvisoGuardadoAndroid />}
      {licenseBridge() && !isWebApp() && <AvisoPasarAWeb />}
    </ToastProvider>
  );
}
