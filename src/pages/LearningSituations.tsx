import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AyudaVideo } from '../components/AyudaVideo';
import {
  BookMarked, Sparkles, Plus, Trash2, Paperclip, X, ClipboardList, Check, ArrowRight, FileText,
  FileDown, FileType2, Target, Layers, ArrowLeft, Pencil, ChevronDown, CalendarRange, Users, Eye,
  RefreshCw, Lightbulb, Search, Frame, Copy, Circle, CheckCircle2,
} from 'lucide-react';
import type { Class, LearningSituation, Rubric, EvalDiana, Ficha, GradeCategory, OfficialCriterionRef, Student, Evaluation } from '../types';
import { DEFAULT_LEVELS } from '../types';
import {
  analyzeDocument, generateSda, generateSdaRubric, generateSdaDiana, extraerSdaDePdf,
  type SdaContent, type SdaRubricRow, type SdaDianaItem,
  refsDeSda, areasSinCriterio, MINUTOS_SESION_EF,
} from '../services/learningSituations';
import { resolverGrupo, separaMatematicasAB, type Etapa } from '../lib/curriculum';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import { estadoDeMateria, materiasDelCurso, type ContextoClase } from '../lib/curriculum/materiasDeClase';
import { useCurriculo, useNivelTexto } from '../hooks/useCurriculo';
import { useMateriasOficiales } from '../hooks/useNotasPorCompetencias';
import { Sugerencia } from '../components/ui/Sugerencia';
import { useSugerencias } from '../hooks/useSugerencias';
import { coberturaDeMateria } from '../lib/curriculum/cobertura';
import {
  EtapaCursoFields, MateriaOficialSelect, OpcionMatematicas, CurriculoNota, AvisoEstatal,
} from '../components/curriculum/CurriculumFields';
import { nombreComunidad } from '../lib/curriculum/comunidades';
import { generateFichaFromSda, type FichaContent, type FichaFormato } from '../services/resources';
import { saveSdaPdf, saveSdaDocx, buildSdaHtml } from '../services/exportSda';
import { PuntuaEnAreas } from '../components/PuntuaEnAreas';
import { destinoDeAreas, asignaturaDeArea, type ModoAreas } from '../lib/areasMaterial';
import { dianaSvg } from '../services/exportInstrumento';
import { anexoMaterialesSda, dianaDeFilas } from '../services/instrumentoEmbebido';
import { buildFichaAnexoHtml } from '../services/exportFicha';
import { buildSdaPosterHtml, saveSdaPosterPdf, type AudienciaCartel } from '../services/exportSdaPoster';
import { useThemeArt } from '../lib/themeArtDoc';
import { FICHA_THEMES, type FichaThemeId } from '../lib/fichaThemes';
import { ThemeArt } from '../components/fichas/ThemeArt';
import { cupoAgotadoHasta, horaCorta, modelosParaSda, nombreModelo, SDA_MODELS, type InlineFile } from '../services/gemini';
import { fileToBase64, isoDate } from '../lib/utils';
import { useToast } from '../components/ui/Toast';
import { useI18n } from '../i18n';
import { Modal } from '../components/ui/Modal';
import { CampoNumero } from '../components/ui/CampoNumero';
import { CopiarAClases } from '../components/CopiarAClases';
import { DocPreview } from '../components/DocPreview';
import { clonarSda } from '../lib/clonar';
import { AiKeyNotice } from '../components/ui/AiKeyNotice';
import { useHayClaveIA } from '../hooks/useClaveIA';
import { isDesktop } from '../services/storage';
import { groupSituations, filterSituations, sdaAreas, type SdaGroupBy } from '../lib/sdaLibrary';
import { alumnosConBarreras, barrerasDeClases, palabrasDeNombres } from '../lib/barreras';
import { CasillaAcs } from '../components/apoyo/CasillaAcs';
import { useAcsParaIA } from '../hooks/useAcsParaIA';
import type { AcsApoyo } from '../types/apoyo';
import { MODELOS_EF, modeloEF } from '../lib/modelosEF';
import { MODALIDADES_EF } from '../lib/ef';
import { MomentosDeSesion } from '../components/MomentosDeSesion';
import { ImagenesDeSesionSda } from '../components/sesiones/ImagenesDeSesionSda';
import { BotonDarLaClase } from '../components/darLaClase/BotonDarLaClase';
import { contenidoSinImagenes, conImagenesDe, mismasImagenes, sesionConImagenes } from '../lib/imagenesSesion';
import type { ImagenSesion } from '../types/ef';
import { sesionesDeSda } from '../lib/sesiones';
import { esAsignaturaEF } from '../services/classMarks';
import { useBorrador } from '../hooks/useBorrador';
import { AvisoBorrador, EstadoBorrador } from '../components/AvisoBorrador';
import type { ModalidadEF, SesionEF } from '../types/ef';

const MAX_FILE_BYTES = 19 * 1024 * 1024; // 19 MB

interface Props {
  classes: Class[];
  /** Para las barreras de aprendizaje del alumnado de la clase, si el docente quiere tenerlas en cuenta. */
  students?: Student[];
  /** Las adaptaciones curriculares significativas del alumnado de «Mis clases» (`ApoyoData.acsAula`). */
  acsAula?: AcsApoyo[];
  gradeCategories: GradeCategory[];
  learningSituations: LearningSituation[];
  /** Comunidad del perfil: de ella sale el currículo oficial. */
  comunidad?: ComunidadId;
  /** Para recordar en la clase la etapa, el curso y las materias que se decidan aquí. */
  onUpdateClass: (c: Class) => void;
  onSave: (s: LearningSituation) => void;
  onDelete: (id: string) => void;
  onAddRubric: (r: Rubric) => void;
  onAddDiana: (d: EvalDiana) => void;
  onAddFicha: (f: Ficha) => void;
  onNav: (s: string) => void;
  /** Para pasar las sesiones de la SdA a Sesiones, en el aula (en EF lo hace `ef.onPasarSesiones`). */
  onPasarSesiones?: (sesiones: SesionEF[]) => void;
  /** «Dar la clase»: abre la pizarra con la sesión número `indice` (desde 0) de la SdA guardada montada en el plan del día. */
  onDarLaClase?: (sdaId: string, indice: number) => void;
  /**
   * Solo para el profesorado de Educación Física: lo que se añade a la SdA de
   * una clase de EF (modelo pedagógico, material, instalaciones y limitaciones
   * sin nombres). Ver `docs/EF.md`.
   */
  ef?: {
    /** El material y las instalaciones, ya en texto para la IA. */
    material: string;
    instalaciones: string;
    /** Lo que no puede hacer ahora quien está exento o lesionado en una clase, sin nombres. */
    limitacionesDe: (claseId: string) => string[];
    /** Crea en Sesiones de EF una sesión por cada sesión de la SdA. */
    onPasarSesiones: (sesiones: SesionEF[]) => void;
  };
  /** Las evaluaciones, para la cobertura del currículo: qué queda por evaluar en la clase (18-11-2026). */
  evaluations?: Evaluation[];
  /** Lo escrito en el buscador general, para llegar con la biblioteca ya filtrada (18-11-2026). Solo se mira al montar. */
  busquedaInicial?: string;
  onBusquedaUsada?: () => void;
}

/** Documento de apoyo ya resumido por la IA. */
interface DocSummary {
  id: string;
  nombre: string;
  resumen: string;
}

function newId() {
  return 'sda' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function sesionId() {
  return 'ses' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function fichaId() {
  return 'fic' + Date.now().toString(36);
}

/** Campo de texto largo, editable, con su etiqueta. */
function Field({
  label, value, onChange, rows = 3,
}: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <div className="fgroup">
      <label className="flabel" htmlFor="learningsituations-f1">{label}</label>
      <textarea
        id="learningsituations-f1"
        className="finput" rows={rows} value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        style={{ resize: 'vertical' }}
      />
    </div>
  );
}

const LIB_GROUP_KEY = 'aulapro_sda_group';
const LIB_FOLD_KEY = 'aulapro_sda_folded';

/** Competencias clave de la LOMLOE, para mostrarlas como etiquetas. */
const KEY_COMPETENCES = ['CCL', 'CP', 'STEM', 'CD', 'CPSAA', 'CC', 'CE', 'CCEC'];

function competenceCodes(text: string): string[] {
  return KEY_COMPETENCES.filter(c => new RegExp(`(^|[^A-Z])${c}([^A-Z]|$)`).test(text ?? ''));
}

/** Color de cada fase de la SdA en la línea de tiempo de sesiones. */
function phaseTone(fase: string): string {
  const f = (fase ?? '').toLowerCase();
  if (/activ|inicio|motiva/.test(f)) return 'var(--info)';
  if (/consolid|refuerzo|aplica/.test(f)) return 'var(--warn)';
  if (/producto|final|cierre|evalua/.test(f)) return 'var(--ok)';
  return 'var(--accent-d)';
}

/**
 * Un apartado de la SdA como texto de documento. Se lee como un párrafo; el
 * lápiz lo convierte en un cuadro de texto solo mientras se edita. Así la SdA
 * se lee como lo que es —un documento— y no como veinte cuadros abiertos.
 */
function DocText({
  label, value, onChange, rows = 4, hint,
}: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const empty = !(value ?? '').trim();
  return (
    <div className={`sda-text${editing ? ' editing' : ''}`}>
      <div className="sda-text-hd">
        <h4>{label}</h4>
        {!editing && (
          <button type="button" className="sda-edit" onClick={() => setEditing(true)} aria-label={t('Editar «{name}»', { name: label })} title={t('Editar')}>
            <Pencil size={13} />
          </button>
        )}
      </div>
      {hint && !editing && <p className="sda-hint">{hint}</p>}
      {editing ? (
        <>
          <textarea
            className="finput" rows={rows} value={value ?? ''} autoFocus
            onChange={e => onChange(e.target.value)} style={{ resize: 'vertical' }} aria-label={label}
          />
          <button type="button" className="btn-ghost sda-done" onClick={() => setEditing(false)}>
            <Check size={13} />{t('Hecho')}
          </button>
        </>
      ) : empty ? (
        <button type="button" className="sda-empty" onClick={() => setEditing(true)}>{t('Sin rellenar · Añadir')}</button>
      ) : (
        <p className="sda-p">{value}</p>
      )}
    </div>
  );
}


/** Los criterios oficiales que marcó la IA en una fila, comprobados con la SdA; nada si no hay. */
function conCriteriosOficiales(sda: SdaContent, marcados: string[] | undefined): { officialCriteria?: OfficialCriterionRef[] } {
  const refs = refsDeSda(sda, marcados);
  return refs.length ? { officialCriteria: refs } : {};
}

/** Lo que se autoguarda de una SdA a medias: ella, lo que se pidió para hacerla y lo que se sacó de ella. */
interface BorradorSda {
  content: SdaContent;
  editingId: string | null;
  classId: string; otrasClases?: string[]; conBarreras?: boolean; idea: string; numero: string; temporalizacion: string; meses: string; areas: string[];
  numSesiones: number; nivel: string; etapa: Etapa | ''; curso: number | '';
  opcionMatematicas: 'A' | 'B'; materias: Record<string, string | null>;
  contextoClase: string; metodologia: string; efModelo: string; efModalidad: ModalidadEF | ''; efMinutos: string;
  sesionesBase: { titulo: string; resumen: string }[] | null;
  rubricRows: SdaRubricRow[] | null; dianaRows: SdaDianaItem[] | null; fichaContent: FichaContent | null;
}

export function LearningSituations({
  classes, students = [], gradeCategories, learningSituations, comunidad, onUpdateClass,
  onSave, onDelete, onAddRubric, onAddDiana, onAddFicha, onNav, ef, onPasarSesiones, onDarLaClase, acsAula, evaluations = [], busquedaInicial = '', onBusquedaUsada,
}: Props) {
  const { toast } = useToast();
  const { t, lang, locale } = useI18n();
  // Se vuelve a pintar al poner la clave en la ventana de «Configurar la IA», con lo escrito intacto
  const hayClaveIA = useHayClaveIA();

  /* ── Formulario ── */
  const [classId, setClassId] = useState('');
  /** Otras clases para las que sirve la misma SdA: `classId` es la principal y de ella salen el nivel y las áreas. */
  const [otrasClases, setOtrasClases] = useState<string[]>([]);
  /** Tener en cuenta las barreras de aprendizaje del alumnado de las clases elegidas. */
  const [conBarreras, setConBarreras] = useState(false);
  /** Dar prioridad en la SdA a lo que la clase aún no tiene evaluado (cobertura del currículo, 18-11-2026). */
  const [conPendientes, setConPendientes] = useState(true);
  const [idea, setIdea] = useState('');
  const [numero, setNumero] = useState('1');
  const [temporalizacion, setTemporalizacion] = useState('');
  const [meses, setMeses] = useState('');
  const [nivel, setNivel] = useState('');
  // Si el docente escribe el nivel a mano, deja de autorrellenarse al tocar
  // etapa o curso: no tiene sentido pisar algo que ya ha escrito él mismo.
  const [nivelAuto, setNivelAuto] = useState(true);
  const [etapa, setEtapa] = useState<Etapa | ''>('');
  const [curso, setCurso] = useState<number | ''>('');
  /** Solo se usa si `etapa==='eso' && curso===4` y hay un área de Matemáticas. */
  const [opcionMatematicas, setOpcionMatematicas] = useState<'A' | 'B'>('A');
  /** Materia oficial de cada área (ver `Class.materiasOficiales`); sale de la clase. */
  const [materias, setMaterias] = useState<Record<string, string | null>>({});
  /** Áreas por las que se ha preguntado aquí: su desplegable sigue a la vista tras elegir. */
  const [preguntadas, setPreguntadas] = useState<string[]>([]);
  const [contextoClase, setContextoClase] = useState('');
  const [metodologia, setMetodologia] = useState('');
  const [numSesiones, setNumSesiones] = useState(6);
  const [areas, setAreas] = useState<string[]>([]);
  /* ── Educación Física ── */
  const [efModelo, setEfModelo] = useState('');
  const [efModalidad, setEfModalidad] = useState<ModalidadEF | ''>('');
  const [efInventario, setEfInventario] = useState(true);
  const [efLimitaciones, setEfLimitaciones] = useState(true);
  /** Lo que dura cada sesión de EF, en minutos (texto, para poder escribirlo). */
  const [efMinutos, setEfMinutos] = useState(String(MINUTOS_SESION_EF));

  /* ── Documentos de apoyo ── */
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Sesiones extraídas de un PDF, en su orden: base para reconstruir la SdA. */
  const [sesionesBase, setSesionesBase] = useState<{ titulo: string; resumen: string }[] | null>(null);
  const [importando, setImportando] = useState(false);
  const pdfRef = useRef<HTMLInputElement>(null);

  /* ── Vista ── */
  /** Formulario de creación abierto (o de ajustes, si ya hay una SdA abierta). */
  const [formOpen, setFormOpen] = useState(false);
  const [moreOpts, setMoreOpts] = useState(false);
  const [matTab, setMatTab] = useState<'rubrica' | 'diana' | 'ficha'>('rubrica');
  const [activeSec, setActiveSec] = useState('resumen');

  /* ── Biblioteca: agrupación, filtro y búsqueda (se recuerdan) ── */
  const [groupBy, setGroupByState] = useState<SdaGroupBy>(() => {
    try { const v = localStorage.getItem(LIB_GROUP_KEY); return v === 'area' || v === 'none' ? v : 'class'; } catch { return 'class'; }
  });
  const [areaFilter, setAreaFilter] = useState('');
  const [query, setQuery] = useState(busquedaInicial);
  useEffect(() => {
    if (busquedaInicial) onBusquedaUsada?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- una vez, al entrar
  }, []);
  const [folded, setFolded] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(LIB_FOLD_KEY) ?? '[]') as string[]); } catch { return new Set(); }
  });
  function setGroupBy(v: SdaGroupBy) {
    setGroupByState(v);
    try { localStorage.setItem(LIB_GROUP_KEY, v); } catch { /* solo esta sesión */ }
  }
  function toggleFold(key: string) {
    setFolded(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      try { localStorage.setItem(LIB_FOLD_KEY, JSON.stringify([...next])); } catch { /* solo esta sesión */ }
      return next;
    });
  }

  /* ── Resultado ── */
  const [generating, setGenerating] = useState(false);
  // El modelo de la IA para empezar (16-11-2026, petición del dueño); se recuerda en el dispositivo
  const [modeloSda, setModeloSda] = useState<string>(() => {
    // Clave nueva el 28-12-2026: quien tenía Hydrogen, el recomendado de antes, pasa a Helium
    try { const m = localStorage.getItem('aulapro_modelo_sda_2'); return m && (SDA_MODELS as readonly string[]).includes(m) ? m : SDA_MODELS[0]; } catch { return SDA_MODELS[0]; }
  });
  const elegirModeloSda = (m: string) => { setModeloSda(m); try { localStorage.setItem('aulapro_modelo_sda_2', m); } catch { /* sin almacenamiento */ } };
  const [content, setContent] = useState<SdaContent | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  /** La situación que se está copiando a otras clases, si se está. */
  const [copiando, setCopiando] = useState<LearningSituation | null>(null);

  /* ── Rúbrica ── */
  const [rubricRows, setRubricRows] = useState<SdaRubricRow[] | null>(null);
  const [rubricDetails, setRubricDetails] = useState('');
  const [rubricBusy, setRubricBusy] = useState(false);
  const [rubricModal, setRubricModal] = useState(false);
  const [rubricClassId, setRubricClassId] = useState('');
  const [rubricSubject, setRubricSubject] = useState('');
  const [rubricCategory, setRubricCategory] = useState('');

  /* ── Diana ── */
  const [dianaRows, setDianaRows] = useState<SdaDianaItem[] | null>(null);
  const [dianaDetails, setDianaDetails] = useState('');
  const [dianaBusy, setDianaBusy] = useState(false);
  const [dianaModal, setDianaModal] = useState(false);
  /* Situación interdisciplinar: en qué áreas puntúa el material y cómo se refleja en el cuaderno */
  const [areasSel, setAreasSel] = useState<string[]>([]);
  const [modoAreas, setModoAreas] = useState<ModoAreas>('misma');
  const [catAreas, setCatAreas] = useState('');
  const [dianaClassId, setDianaClassId] = useState('');
  const [dianaSubject, setDianaSubject] = useState('');
  const [dianaCategory, setDianaCategory] = useState('');

  /* ── Ficha ── */
  const [fichaContent, setFichaContent] = useState<FichaContent | null>(null);
  const [fichaArea, setFichaArea] = useState('');
  const [fichaNumEjercicios, setFichaNumEjercicios] = useState(6);
  const [fichaNiveles, setFichaNiveles] = useState(false);
  const [fichaDetails, setFichaDetails] = useState('');
  const [fichaBusy, setFichaBusy] = useState(false);
  const [fichaFormato, setFichaFormato] = useState<FichaFormato>('ficha');

  const activeClass = classes.find(c => c.id === classId) ?? null;
  const classSubjects = activeClass ? (activeClass.subjects ?? [activeClass.subject]).filter(Boolean) : [];
  /** Una SdA de EF: el perfil es de EF y una de las áreas es Educación Física. */
  const esEF = !!ef && areas.some(esAsignaturaEF);
  const clasesElegidas = useMemo(() => (classId ? [classId, ...otrasClases] : []), [classId, otrasClases]);
  const nombresClases = clasesElegidas.map(id => classes.find(c => c.id === id)?.name).filter(Boolean).join(', ');
  const limitacionesClase = ef ? clasesElegidas.flatMap(id => ef.limitacionesDe(id)) : [];
  const barrerasClases = useMemo(() => barrerasDeClases(students, clasesElegidas), [students, clasesElegidas]);
  const nBarreras = alumnosConBarreras(students, clasesElegidas);
  // Las adaptaciones del alumnado de las clases elegidas, sin nombres: «Alumno con ACS 1», «Alumno con ACS 2»…
  const acsClases = useMemo(() => {
    const ids = new Set(students.filter(s => clasesElegidas.includes(s.class_id)).map(s => s.id));
    return (acsAula ?? []).filter(a => ids.has(a.alumnoId));
  }, [acsAula, students, clasesElegidas]);
  const nombresAlumnado = useMemo(() => palabrasDeNombres(students.filter(s => clasesElegidas.includes(s.class_id)).map(s => s.name)), [students, clasesElegidas]);
  const etiquetaAcs = useCallback((a: AcsApoyo) => {
    const orden = [...new Set(acsClases.map(x => x.alumnoId))];
    return t('Alumno con adaptación {n}', { n: orden.indexOf(a.alumnoId) + 1 });
  }, [acsClases, t]);
  const textoAcs = useAcsParaIA(acsClases, comunidad, nombresAlumnado, etiquetaAcs);
  const [conAcs, setConAcs] = useState(false);

  /* ── Autoguardado: una SdA generada o editada y sin guardar queda como borrador ── */
  const guardada = editingId ? learningSituations.find(x => x.id === editingId) : undefined;
  // Las imágenes de las sesiones se comparan por referencia: pasar megas por JSON en cada edición se notaría
  const sinGuardar = useMemo(
    () => !!content && (!guardada || !mismasImagenes(guardada.content, content)
      || JSON.stringify(contenidoSinImagenes(guardada.content)) !== JSON.stringify(contenidoSinImagenes(content))),
    [content, guardada],
  );
  // El borrador va sin las imágenes: pesan, y el almacenamiento donde se guarda es pequeño
  const pendiente = useMemo<BorradorSda | null>(() => (content && sinGuardar ? {
    content: contenidoSinImagenes(content), editingId, classId, otrasClases, conBarreras, idea, numero, temporalizacion, meses, areas, numSesiones, nivel, etapa, curso,
    opcionMatematicas, materias, contextoClase, metodologia, efModelo, efModalidad, efMinutos, rubricRows, dianaRows, fichaContent, sesionesBase,
  } : null), [content, sinGuardar, editingId, classId, otrasClases, conBarreras, idea, numero, temporalizacion, meses, areas, numSesiones, nivel, etapa, curso,
    opcionMatematicas, materias, contextoClase, metodologia, efModelo, efModalidad, efMinutos, rubricRows, dianaRows, fichaContent, sesionesBase]);
  const borrador = useBorrador<BorradorSda>('sda', pendiente, content?.titulo || idea);

  function continuarBorrador() {
    const b = borrador.continuar();
    if (!b) return;
    // Si la SdA ya estaba guardada, las imágenes de sus sesiones se quedan: el borrador no las lleva
    setContent(conImagenesDe(b.content, b.editingId ? learningSituations.find(x => x.id === b.editingId)?.content : undefined));
    setEditingId(b.editingId);
    setClassId(b.classId); setOtrasClases(b.otrasClases ?? []); setConBarreras(b.conBarreras ?? false); setIdea(b.idea); setNumero(b.numero); setTemporalizacion(b.temporalizacion); setMeses(b.meses);
    setAreas(b.areas); setNumSesiones(b.numSesiones); setNivel(b.nivel); setNivelAuto(false);
    setEtapa(b.etapa); setCurso(b.curso); setOpcionMatematicas(b.opcionMatematicas); setMaterias(b.materias); setPreguntadas([]);
    setContextoClase(b.contextoClase); setMetodologia(b.metodologia);
    setSesionesBase(b.sesionesBase ?? null);
    setEfModelo(b.efModelo); setEfModalidad(b.efModalidad); setEfMinutos(b.efMinutos);
    setRubricRows(b.rubricRows); setDianaRows(b.dianaRows); setFichaContent(b.fichaContent);
    setFichaArea(b.content.areas[0]?.area ?? '');
    setFormOpen(false);
    scrollTop();
  }

  /**
   * Al elegir clase se proponen sus asignaturas como áreas de la SdA, y se
   * toman de ella la etapa, el curso y las materias oficiales que ya tenga.
   */
  function pickClass(id: string) {
    setClassId(id);
    const cls = classes.find(c => c.id === id);
    setAreas(cls ? (cls.subjects ?? [cls.subject]).filter(Boolean) : []);
    setMaterias(cls?.materiasOficiales ?? {});
    setPreguntadas([]);
    if (cls?.etapa && cls.curso) {
      setEtapa(cls.etapa);
      setCurso(cls.curso);
      setOpcionMatematicas(cls.opcionMatematicas ?? 'A');
      if (nivelAuto) setNivel(nivelTexto(cls.etapa, cls.curso));
    } else if (cls) {
      // Una clase sin nivel no hereda el de la clase elegida antes: al generar
      // se guardaría en ella un curso que no es el suyo.
      setEtapa('');
      setCurso('');
      if (nivelAuto) setNivel('');
    }
  }

  /**
   * Marca o desmarca una clase. La primera es la principal (de ella salen el
   * nivel y las áreas); si se quita, pasa a serlo la siguiente.
   */
  function toggleClase(id: string) {
    if (id === classId) {
      const [sig, ...resto] = otrasClases;
      if (sig) { pickClass(sig); setOtrasClases(resto); } else pickClass('');
    } else if (otrasClases.includes(id)) {
      setOtrasClases(prev => prev.filter(x => x !== id));
    } else if (!classId) {
      pickClass(id);
    } else {
      setOtrasClases(prev => [...prev, id]);
    }
  }

  function toggleArea(a: string) {
    setAreas(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  }

  /** «5º de Primaria», «3º de ESO»… El docente puede seguir escribiéndolo a mano. */
  const nivelTexto = useNivelTexto();

  function onEtapaCursoChange(e: Etapa | '', c: number | '') {
    setEtapa(e);
    setCurso(c);
    if (nivelAuto) setNivel(e && c !== '' ? nivelTexto(e, c) : '');
  }

  /* ── Currículo oficial ── */
  const curriculo = useCurriculo(comunidad, etapa);
  /**
   * Cobertura del currículo (18-11-2026): de las áreas elegidas, las competencias específicas con criterios que la
   * clase principal aún no tiene evaluados. Solo cuando ya hay algo evaluado: si falta todo, no hay nada que priorizar.
   */
  const { materias: materiasDeLaClase } = useMateriasOficiales(activeClass, comunidad);
  const pendientesSda = useMemo(() => {
    if (!activeClass) return [];
    const deLaClase = evaluations.filter(e => e.class_id === activeClass.id);
    return materiasDeLaClase
      .filter(m => areas.includes(m.asignatura))
      .map(m => ({ area: m.asignatura, c: coberturaDeMateria(m.entry, m.grupo, deLaClase) }))
      .filter(x => x.c.evaluados > 0 && x.c.pendientes.length > 0)
      .map(x => ({ area: x.area, competencias: x.c.competenciasPendientes, criterios: x.c.pendientes.length }));
  }, [activeClass, evaluations, materiasDeLaClase, areas]);

  /** La clase ya sabe su etapa y su curso: no se vuelven a preguntar aquí. */
  const claseConNivel = !!(activeClass?.etapa && activeClass.curso);
  const ctxCurriculo: ContextoClase | null = etapa && curso !== ''
    ? { etapa, curso, opcionMatematicas, materiasOficiales: materias }
    : null;
  const estadoDeArea = (area: string) =>
    (ctxCurriculo && curriculo ? estadoDeMateria(area, ctxCurriculo, curriculo.materias) : null);

  /** Lo que se decide aquí se recuerda en la clase, si hay una elegida. */
  function elegirMateria(area: string, materia: string | null) {
    const siguiente = { ...materias, [area]: materia };
    setMaterias(siguiente);
    setPreguntadas(p => (p.includes(area) ? p : [...p, area]));
    if (activeClass) onUpdateClass({ ...activeClass, materiasOficiales: { ...activeClass.materiasOficiales, [area]: materia } });
  }

  /** Áreas elegidas que necesitan que el docente diga qué materia oficial son. */
  const areasPorDecidir = ctxCurriculo && curriculo
    ? areas.filter(a => preguntadas.includes(a) || estadoDeArea(a)?.tipo === 'sin-decidir')
    : [];

  /**
   * Si alguna de las áreas elegidas empareja con Matemáticas y estamos en 4º
   * de la ESO, hace falta que el docente diga cuál de las dos opciones: el
   * RD 217/2022 les da criterios y saberes propios a partir de ahí.
   */
  const necesitaOpcionMatematicas = etapa === 'eso' && curso === 4 && areas.some(a => {
    const e = estadoDeArea(a);
    return e?.tipo === 'oficial' && !!curriculo && separaMatematicasAB(e.materia, curriculo.materias);
  });

  /**
   * De cada área elegida, si empareja con el currículo real (para mostrar el
   * aviso junto a su chip, no para decidir nada: la decisión de verdad la
   * toma `generateSda` con la misma función).
   */
  function tieneCurriculoReal(area: string): boolean {
    const e = estadoDeArea(area);
    if (e?.tipo !== 'oficial' || !etapa || curso === '' || !curriculo) return false;
    return !!resolverGrupo(etapa, e.materia, curso, opcionMatematicas, curriculo.materias);
  }

  /* ── Documentos ── */
  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) { toast(t('El archivo supera el límite de 19 MB.')); return; }

    const inline: InlineFile = await fileToBase64(file);
    const resumen = await analyzeDocument(inline, lang, {
      onStart: () => setAnalyzing(true),
      onEnd: () => setAnalyzing(false),
      onError: m => toast(m),
    });
    if (!resumen) return;
    setDocs(prev => [...prev, { id: newId(), nombre: file.name, resumen }]);
    toast(t('Documento analizado'));
  }

  /** Importa una SdA desde un PDF: extrae su estructura y rellena el formulario. */
  async function handleImportPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast(t('El archivo debe ser un PDF.'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) { toast(t('El archivo supera el límite de 19 MB.')); return; }

    const inline = await fileToBase64(file);
    const extraido = await extraerSdaDePdf(inline, lang, {
      onStart: () => setImportando(true),
      onEnd: () => setImportando(false),
      onError: m => toast(m),
    });
    if (!extraido) return;

    if (extraido.idea || extraido.titulo) setIdea(extraido.idea || extraido.titulo);
    if (extraido.temporalizacion) setTemporalizacion(extraido.temporalizacion);
    if (extraido.meses) setMeses(extraido.meses);
    if (extraido.metodologia) setMetodologia(extraido.metodologia);
    if (extraido.nivel) { setNivel(extraido.nivel); setNivelAuto(false); }
    if (extraido.sesiones.length) setNumSesiones(Math.max(1, Math.min(40, extraido.sesiones.length)));
    setSesionesBase(extraido.sesiones.length ? extraido.sesiones : null);
    // Las áreas se cruzan con las asignaturas de la clase elegida para que
    // sigan usando el currículo real; lo que no coincida lo elige el docente.
    if (extraido.areas.length && classSubjects.length) {
      const escogidas = classSubjects.filter(s => extraido.areas.some(a => s.toLowerCase() === a.toLowerCase()));
      if (escogidas.length) setAreas(escogidas);
    }
    toast(t('PDF importado: revisa la idea y las áreas antes de generar.'));
  }

  /* ── Generar ── */
  async function handleGenerate() {
    if (!idea.trim()) { toast(t('Escribe la idea de la situación de aprendizaje')); return; }
    if (areas.length === 0) { toast(t('Elige al menos un área')); return; }

    // Una clase sin etapa ni curso se queda con los que se han elegido aquí:
    // la próxima SdA de esta clase ya no los preguntará.
    if (activeClass && !claseConNivel && etapa && curso !== '') {
      onUpdateClass({
        ...activeClass, etapa, curso, materiasOficiales: { ...activeClass.materiasOficiales, ...materias },
        opcionMatematicas: necesitaOpcionMatematicas ? opcionMatematicas : activeClass.opcionMatematicas,
      });
    }

    const result = await generateSda({
      idea: idea.trim(), numero, temporalizacion, meses,
      areas, numSesiones, nivel,
      etapa: etapa || undefined,
      curso: curso === '' ? undefined : curso,
      opcionMatematicas: necesitaOpcionMatematicas ? opcionMatematicas : undefined,
      comunidad,
      materiasOficiales: materias,
      contextoClase, metodologia,
      modelo: modeloSda,
      barreras: conBarreras && barrerasClases.length ? barrerasClases : undefined,
      competenciasPendientes: conPendientes && pendientesSda.length
        ? Object.fromEntries(pendientesSda.map(x => [x.area, x.competencias]))
        : undefined,
      acs: conAcs && textoAcs ? textoAcs : undefined,
      documentos: docs.map(d => ({ nombre: d.nombre, resumen: d.resumen })),
      sesionesBase: sesionesBase ?? undefined,
      ef: esEF && ef ? {
        modelo: efModelo,
        modalidad: efModalidad,
        material: efInventario ? ef.material : '',
        instalaciones: efInventario ? ef.instalaciones : '',
        limitaciones: efLimitaciones ? limitacionesClase : [],
        minutos: Number(efMinutos) || MINUTOS_SESION_EF,
      } : undefined,
    }, lang, {
      onStart: () => setGenerating(true),
      onEnd: () => setGenerating(false),
      onError: m => toast(m),
    });

    if (!result) { toast(t('La IA no devolvió una situación de aprendizaje válida. Vuelve a intentarlo.')); return; }
    setContent(result);
    setFormOpen(false);
    scrollTop();
    setEditingId(null);
    setRubricRows(null);
    setDianaRows(null);
    setFichaContent(null);
    setFichaArea(result.areas[0]?.area ?? '');
  }

  function patch(k: keyof SdaContent, v: string) {
    setContent(c => (c ? { ...c, [k]: v } : c));
  }

  /** Cambia las imágenes de una sesión (pegadas, arrastradas o elegidas de un archivo). Se guardan con «Guardar», como el resto de lo editado. */
  function cambiarImagenesSesion(i: number, f: (anteriores: ImagenSesion[]) => ImagenSesion[]) {
    setContent(c => (c ? { ...c, sesiones: c.sesiones.map((x, k) => (k === i ? sesionConImagenes(x, f(x.imagenes ?? [])) : x)) } : c));
  }

  /**
   * Marca o desmarca una sesión como dada. Si la SdA ya está guardada, se
   * guarda en el acto solo esa marca (sin tocar lo que haya sin guardar en
   * la pantalla): es seguimiento del curso, no una edición del documento.
   */
  function alternarSesion(i: number) {
    if (!content) return;
    const hecha = !content.sesiones[i]?.completada;
    const marcar = (c: SdaContent): SdaContent => ({ ...c, sesiones: c.sesiones.map((x, k) => (k === i ? { ...x, completada: hecha } : x)) });
    setContent(c => (c ? marcar(c) : c));
    const guardada = editingId ? learningSituations.find(x => x.id === editingId) : undefined;
    if (guardada && guardada.content.sesiones[i]) onSave({ ...guardada, content: marcar(guardada.content) });
  }

  /**
   * El objeto tal y como se guardaría ahora mismo.
   *
   * Se usa tanto al guardar como al exportar: exportar no exige haber
   * guardado antes, así que necesita esta misma forma sin pasar por
   * `onSave`.
   */
  function currentSda(): LearningSituation | null {
    if (!content) return null;
    return {
      id: editingId ?? newId(),
      at: new Date().toISOString(),
      date: isoDate(),
      class_id: classId || undefined,
      ...(classId && otrasClases.length ? { otras_clases: otrasClases } : {}),
      class_name: nombresClases || activeClass?.name,
      title: content.titulo || t('Situación de aprendizaje'),
      request: {
        idea, numero, temporalizacion, meses, areas,
        numSesiones, nivel, contextoClase, metodologia,
        etapa: etapa || undefined,
        curso: curso === '' ? undefined : curso,
        opcionMatematicas: necesitaOpcionMatematicas ? opcionMatematicas : undefined,
        comunidad,
        materiasOficiales: Object.keys(materias).length ? materias : undefined,
        ...(esEF ? { efModelo, efModalidad, efMinutos: Number(efMinutos) || MINUTOS_SESION_EF } : {}),
        ...(conBarreras ? { conBarreras: true } : {}),
      },
      content,
    };
  }

  /* ── Guardar ── */
  function handleSave() {
    const sda = currentSda();
    if (!sda) return;
    onSave(sda);
    setEditingId(sda.id);
    toast(t('Situación de aprendizaje guardada'));
    // Sugerencia en el momento: recién guardada, lo siguiente suele ser pasarla a sesiones
    setRecienGuardada(sda.id);
  }

  /**
   * Sugerencia en el momento (18-11-2026): al guardar una SdA con sesiones, pasarlas a Sesiones para repartirlas en
   * el calendario. Solo justo después de guardar, y una vez por situación: pasarlas o cerrarla la quita.
   */
  const sugerencias = useSugerencias();
  const [recienGuardada, setRecienGuardada] = useState<string | null>(null);
  const claveSesiones = recienGuardada ? `sesiones:${recienGuardada}` : '';
  const puedePasar = (ef ? !!content?.ef : !!onPasarSesiones) && (content?.sesiones.length ?? 0) > 0;
  const sugerirSesiones = !!recienGuardada && recienGuardada === editingId && puedePasar && !sugerencias.vista(claveSesiones);

  /** Copia la situación de aprendizaje a las clases elegidas: cada una la tiene suya, y editar una no cambia las otras. */
  function copiarA(ids: string[]) {
    if (!copiando) return;
    const destinos = classes.filter(c => ids.includes(c.id));
    for (const c of destinos) onSave(clonarSda(copiando, c, newId()));
    setCopiando(null);
    toast(t('Situación de aprendizaje copiada a {clases}.', { clases: destinos.map(c => c.name).join(', ') }));
  }

  /* ── Exportar ── */
  // `key` identifica QUIÉN pidió la exportación (el formulario abierto, o una
  // fila concreta de la lista guardada), no el id de la SdA en sí: mientras no
  // se guarda, cada llamada a currentSda() saca un id nuevo, así que no sirve
  // para saber si el botón que se pulsó sigue siendo el que está cargando.
  const CURRENT_KEY = '__current__';
  const [exporting, setExporting] = useState<{ key: string; kind: 'pdf' | 'docx' } | null>(null);

  /* ── Cartel para el aula ── */
  const [posterOpen, setPosterOpen] = useState(false);
  const [posterTheme, setPosterTheme] = useState<FichaThemeId>('espacio');
  const posterArt = useThemeArt(posterTheme);
  const [posterAudiencia, setPosterAudiencia] = useState<AudienciaCartel>('alumnado');
  const [posterBusy, setPosterBusy] = useState(false);
  const [preview, setPreview] = useState<{ html: string; title: string } | null>(null);

  async function handlePosterPdf() {
    const sda = currentSda();
    if (!sda) return;
    setPosterBusy(true);
    const res = await saveSdaPosterPdf(sda, posterTheme, lang, posterAudiencia);
    setPosterBusy(false);
    if (res.error === 'not-desktop') { toast(t('Guardar en PDF solo está disponible en la aplicación de escritorio.')); return; }
    if (res.canceled) return;
    if (res.error) { toast(t('No se pudo generar el PDF: {error}', { error: res.error })); return; }
    toast(t('✅ PDF guardado'));
  }

  async function handleExportPdf(sda: LearningSituation | null, key: string) {
    if (!sda) return;
    setExporting({ key, kind: 'pdf' });
    const anexo = key === CURRENT_KEY ? anexoCompleto() : '';
    const res = await saveSdaPdf(sda, lang, anexo);
    setExporting(null);
    if (res.error === 'not-desktop') { toast(t('Guardar en PDF solo está disponible en la aplicación de escritorio.')); return; }
    if (res.canceled) return;
    if (res.error) { toast(t('No se pudo generar el PDF: {error}', { error: res.error })); return; }
    toast(t('✅ PDF guardado'));
  }

  async function handleExportDocx(sda: LearningSituation | null, key: string) {
    if (!sda) return;
    setExporting({ key, kind: 'docx' });
    try {
      await saveSdaDocx(sda, lang, key === CURRENT_KEY ? { rubricRows, dianaRows } : undefined);
      toast(t('✅ Word descargado'));
    } catch {
      toast(t('No se pudo generar el documento Word.'));
    } finally {
      setExporting(null);
    }
  }

  function openSaved(s: LearningSituation) {
    setEditingId(s.id);
    setContent(s.content);
    setClassId(s.class_id ?? '');
    setOtrasClases((s.otras_clases ?? []).filter(id => id !== s.class_id));
    setConBarreras(!!s.request.conBarreras);
    setIdea(s.request.idea);
    setNumero(s.request.numero);
    setTemporalizacion(s.request.temporalizacion);
    setMeses(s.request.meses);
    setAreas(s.request.areas);
    setNumSesiones(s.request.numSesiones);
    setNivel(s.request.nivel);
    setNivelAuto(false); // ya trae un nivel propio; no hay que autorrellenarlo
    setEtapa(s.request.etapa ?? '');
    setCurso(s.request.curso ?? '');
    setOpcionMatematicas(s.request.opcionMatematicas ?? 'A');
    setMaterias(s.request.materiasOficiales ?? {});
    setPreguntadas([]);
    setContextoClase(s.request.contextoClase);
    setMetodologia(s.request.metodologia);
    setEfModelo(s.request.efModelo ?? '');
    setEfModalidad(s.request.efModalidad ?? '');
    setEfMinutos(String(s.request.efMinutos ?? MINUTOS_SESION_EF));
    setRubricRows(null);
    setDianaRows(null);
    setFichaContent(null);
    setFichaArea(s.content.areas[0]?.area ?? '');
    setFormOpen(false);
    scrollTop();
  }

  /** Vuelve a la biblioteca, sin nada abierto. */
  function resetAll() {
    setContent(null); setEditingId(null); setRubricRows(null); setDianaRows(null);
    setFichaContent(null);
    setIdea(''); setDocs([]);
    setFormOpen(false);
    scrollTop();
  }

  /** Empieza una SdA nueva desde cero. */
  function startNew() {
    resetAll();
    setClassId(''); setOtrasClases([]); setConBarreras(false); setAreas([]); setNivel(''); setNivelAuto(true); setEtapa(''); setCurso('');
    setOpcionMatematicas('A'); setMaterias({}); setPreguntadas([]);
    setNumero('1'); setTemporalizacion(''); setMeses(''); setContextoClase(''); setMetodologia('');
    setNumSesiones(6); setMoreOpts(false); setEfModelo(''); setEfModalidad(''); setSesionesBase(null);
    setFormOpen(true);
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Las sesiones de la SdA, a Sesiones (en EF, Educación Física → Sesiones), sin
   * fecha para repartirlas en el calendario y ya unidas a su SdA. La SdA se
   * guarda antes: sin ella guardada, la unión no tendría a qué apuntar.
   */
  function pasarSesiones() {
    const pasar = ef?.onPasarSesiones ?? onPasarSesiones;
    if (!pasar || !content) return;
    const sda = currentSda();
    if (!sda) return;
    onSave(sda);
    setEditingId(sda.id);
    const lista = sesionesDeSda({ id: sda.id, content }, { claseId: classId || undefined, nuevoId: sesionId, t });
    pasar(lista);
    sugerencias.marcar(`sesiones:${sda.id}`);
    toast(ef
      ? t('Las {n} sesiones están ahora en Educación Física → Sesiones, sin fecha.', { n: lista.length })
      : t('Las {n} sesiones están ahora en Documentos → Sesiones, sin fecha.', { n: lista.length }));
  }

  /* ── Rúbrica ── */
  async function handleRubric() {
    if (!content) return;
    const rows = await generateSdaRubric(
      content, rubricDetails, DEFAULT_LEVELS.map(l => t(l.label)), lang,
      { onStart: () => setRubricBusy(true), onEnd: () => setRubricBusy(false), onError: m => toast(m) },
    );
    if (!rows?.length) { toast(t('La IA no devolvió una rúbrica válida. Vuelve a intentarlo.')); return; }
    setRubricRows(rows);
  }

  /** Las áreas de la SdA, con su materia oficial; con dos o más, el material puede puntuar en varias. */
  const areasSda = (content?.areas ?? []).map(a => ({ area: a.area, materia: a.materia }));
  const variasAreas = areasSda.length >= 2;
  /** Marca por defecto todas las áreas de la SdA que son asignaturas de esa clase. */
  const marcarAreas = (claseId: string) => {
    const c = classes.find(x => x.id === claseId);
    setAreasSel(areasSda.filter(a => asignaturaDeArea(c, a.area)).map(a => a.area));
    setModoAreas('misma'); setCatAreas('');
  };
  /** Dónde cae la nota: lo de siempre, o las áreas elegidas si la SdA es interdisciplinar. */
  const destinoDelMaterial = (claseId: string, subject: string, categoryId: string) => {
    const c = classes.find(x => x.id === claseId);
    if (variasAreas && c) {
      const d = destinoDeAreas(c, areasSda, areasSel, modoAreas, catAreas, gradeCategories);
      if (d.subject) return d;
    }
    return { subject: subject || undefined, category_id: categoryId || undefined };
  };

  /**
   * Lleva la rúbrica generada a la sección de Rúbricas.
   *
   * Los cuatro niveles que devuelve la IA encajan con los de siempre, así que
   * la rúbrica nace ya evaluable: al usarla, la nota entra sola en el cuaderno
   * si se le indica clase y categoría.
   */
  function createRubric() {
    if (!rubricRows || !content) return;
    const rubric: Rubric = {
      id: 'r' + Date.now().toString(36),
      name: content.titulo || t('Situación de aprendizaje'),
      context: content.justificacion,
      criteria: rubricRows.map((r, i) => ({
        id: `c${Date.now().toString(36)}${i}`,
        name: r.criterio,
        descriptors: { 1: r.nivel1, 2: r.nivel2, 3: r.nivel3, 4: r.nivel4 },
        competencies: r.competencias,
        ...conCriteriosOficiales(content, r.criteriosOficiales),
      })),
      class_id: rubricClassId || undefined,
      ...destinoDelMaterial(rubricClassId, rubricSubject, rubricCategory),
    };
    onAddRubric(rubric);
    setRubricModal(false);
    toast(t('Rúbrica creada en Rúbricas'));
  }

  const rubricClass = classes.find(c => c.id === rubricClassId) ?? null;
  const rubricSubjects = rubricClass ? (rubricClass.subjects ?? [rubricClass.subject]).filter(Boolean) : [];
  const rubricCategories = gradeCategories.filter(
    c => c.class_id === rubricClassId && (!rubricSubject || (c.subject ?? rubricSubjects[0]) === rubricSubject),
  );

  /* ── Diana ── */
  async function handleDiana() {
    if (!content) return;
    const rows = await generateSdaDiana(
      content, dianaDetails, DEFAULT_LEVELS.map(l => t(l.label)), lang,
      { onStart: () => setDianaBusy(true), onEnd: () => setDianaBusy(false), onError: m => toast(m) },
    );
    if (!rows?.length) { toast(t('La IA no devolvió una diana válida. Vuelve a intentarlo.')); return; }
    setDianaRows(rows);
  }

  /** Igual que `createRubric`, pero para Dianas. */
  function createDiana() {
    if (!dianaRows || !content) return;
    const diana: EvalDiana = {
      id: 'dia' + Date.now().toString(36),
      name: content.titulo || t('Situación de aprendizaje'),
      context: content.justificacion,
      items: dianaRows.map((r, i) => ({
        id: `it${Date.now().toString(36)}${i}`,
        name: r.item,
        weight: r.peso > 0 ? r.peso : 1,
        descriptors: { 1: r.nivel1, 2: r.nivel2, 3: r.nivel3, 4: r.nivel4 },
        competencies: r.competencias,
        ...conCriteriosOficiales(content, r.criteriosOficiales),
      })),
      class_id: dianaClassId || undefined,
      ...destinoDelMaterial(dianaClassId, dianaSubject, dianaCategory),
    };
    onAddDiana(diana);
    setDianaModal(false);
    toast(t('Diana creada en Dianas'));
  }

  const dianaClass = classes.find(c => c.id === dianaClassId) ?? null;
  const dianaSubjects = dianaClass ? (dianaClass.subjects ?? [dianaClass.subject]).filter(Boolean) : [];
  const dianaCategories = gradeCategories.filter(
    c => c.class_id === dianaClassId && (!dianaSubject || (c.subject ?? dianaSubjects[0]) === dianaSubject),
  );

  /* ── Ficha ── */
  async function handleFicha() {
    if (!content) return;
    const result = await generateFichaFromSda(
      content, fichaArea || content.areas[0]?.area || '',
      { numEjercicios: fichaNumEjercicios, niveles: fichaNiveles, detalles: fichaDetails, formato: fichaFormato, nivel },
      lang,
      { onStart: () => setFichaBusy(true), onEnd: () => setFichaBusy(false), onError: m => toast(m) },
    );
    const ok = result && (result.formato === 'tarjetas' ? !!result.tarjetas?.length : result.actividades.some(a => a.ejercicios.length));
    if (!ok) { toast(t('La IA no devolvió una ficha válida. Vuelve a intentarlo.')); return; }
    setFichaContent(result);
  }

  /**
   * Lleva la ficha generada a Recursos. A diferencia de la rúbrica y la
   * diana, una ficha no reparte nota: no hace falta preguntar dónde se
   * guarda, se crea directamente con la clase de la SdA (si tenía) y queda
   * en el historial de Recursos.
   */
  /** La ficha que hay generada, con la forma que se guarda en Recursos. */
  function fichaDeContenido(): Ficha | null {
    if (!fichaContent || !content) return null;
    return {
      id: 'ficha-anexo',
      at: new Date().toISOString(),
      date: isoDate(),
      class_id: classId || undefined,
      class_name: activeClass?.name,
      sda_id: editingId ?? undefined,
      sda_title: content.titulo,
      title: fichaContent.titulo || content.titulo || t('Ficha de trabajo'),
      request: {
        tema: content.titulo, area: fichaArea || content.areas[0]?.area || '',
        nivel, numEjercicios: fichaNumEjercicios, niveles: fichaNiveles, contextoClase,
      },
      content: fichaContent,
    };
  }

  function createFicha() {
    const ficha = fichaDeContenido();
    if (!ficha) return;
    onAddFicha({ ...ficha, id: fichaId() });
    setFichaContent(null);
    toast(t('Ficha creada en Recursos'));
  }

  /** Rúbrica, diana y ficha generadas, para el anexo del documento. */
  function anexoCompleto(): string {
    let anexo = anexoMaterialesSda(rubricRows, dianaRows, lang);
    const ficha = fichaDeContenido();
    if (ficha) anexo += buildFichaAnexoHtml(ficha, lang);
    return anexo;
  }

  const sinClave = !hayClaveIA;

  /* ── Índice del documento: qué apartado se está leyendo ── */
  const SECTIONS = [
    { id: 'resumen', label: t('Resumen') },
    { id: 'curriculo', label: t('Currículo') },
    { id: 'sesiones', label: t('Sesiones') },
    { id: 'desarrollo', label: t('Metodología') },
    { id: 'inclusion', label: t('Inclusión') },
    { id: 'evaluacion', label: t('Evaluación') },
    { id: 'materiales', label: t('Materiales') },
  ];
  const showDoc = !!content && !formOpen;
  useEffect(() => {
    if (!showDoc) return;
    const els = SECTIONS.map(x => document.getElementById(`sda-${x.id}`)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActiveSec(visible[0].target.id.replace('sda-', ''));
    }, { rootMargin: '-15% 0px -70% 0px' });
    els.forEach(e => io.observe(e));
    // El último apartado nunca llega arriba del todo: al tocar el final de la
    // página se marca él, que es el que se está leyendo.
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActiveSec(SECTIONS[SECTIONS.length - 1].id);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
    // Las secciones son fijas: solo hace falta volver a observar al abrir otra SdA
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDoc, editingId]);

  function goTo(id: string) {
    setActiveSec(id);
    document.getElementById(`sda-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const classColor = (id?: string) => classes.find(c => c.id === id)?.color ?? 'var(--accent)';

  /* ════════════════ Formulario (crear o ajustar) ════════════════ */
  const form = (
    <>
      <div className="pg-hd">
        <div>
          <button type="button" className="sda-back" onClick={() => (content ? setFormOpen(false) : resetAll())}>
            <ArrowLeft size={14} />{content ? t('Volver a la situación de aprendizaje') : t('Mis situaciones de aprendizaje')}
          </button>
          <h1 className="pg-title">{content ? t('Ajustar y volver a generar') : t('Nueva situación de aprendizaje')}</h1>
          <p className="pg-sub">{t('Cuéntale a la IA qué quieres trabajar; ella redacta la SdA completa con el currículo oficial.')}</p>
        </div>
      </div>

      {sinClave && (
        <AiKeyNotice message={t('Para redactar situaciones de aprendizaje hace falta la clave gratuita de Google. Puedes ponerla sin salir de esta pantalla y sin perder lo que lleves escrito.')} action={t('Configurar la IA')} />
      )}

      <div className="card sda-form">
        <div className="sda-step"><span>1</span>{t('La idea')}</div>
        <div className="fgroup">
          <label className="flabel" htmlFor="learningsituations-f2">{t('Idea de la situación de aprendizaje')} *</label>
          <textarea
            id="learningsituations-f2"
            className="finput" rows={3} value={idea}
            onChange={e => setIdea(e.target.value)}
            placeholder={t('Ej: un mercado sostenible en el patio para trabajar los residuos del centro')}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="sda-import-pdf" style={{ marginBottom: 4 }}>
          <button type="button" className="btn-ghost" disabled={importando || sinClave} onClick={() => pdfRef.current?.click()}>
            {importando ? <><span className="spin" />{t('Importando…')}</> : <><FileText size={14} />{t('Importar desde PDF')}</>}
          </button>
          <span className="sda-note">{t('¿Ya tienes una situación redactada en PDF? AulaPro extrae su estructura y sus sesiones en orden.')}</span>
          {sesionesBase && (
            <p className="sda-note" style={{ margin: '6px 0 0' }}>
              <Check size={11} style={{ display: 'inline', verticalAlign: -1, marginRight: 4, color: 'var(--ok)' }} />
              {t('Se conservarán las sesiones del PDF en su orden al generar.')}
            </p>
          )}
          <input ref={pdfRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleImportPdf} />
        </div>

        <div className="sda-step"><span>2</span>{t('Para quién')}</div>        <div className="frow">
          <div className="fgroup">
            <span className="flabel" id="learningsituations-f3">{t('Clases')}</span>
            <div className="chip-row" role="group" aria-labelledby="learningsituations-f3">
              {classes.map(c => {
                const on = clasesElegidas.includes(c.id);
                return (
                  <button key={c.id} type="button" className={`chip accent sm${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleClase(c.id)}>
                    {on && <Check size={12} />}{c.name}
                  </button>
                );
              })}
            </div>
            <p className="sda-note" style={{ margin: '6px 0 0' }}>
              {clasesElegidas.length === 0
                ? t('Sin clase concreta. Marca una o varias.')
                : clasesElegidas.length === 1
                  ? t('Puedes marcar más clases: la misma situación de aprendizaje les sirve a todas.')
                  : t('El nivel y las áreas salen de la primera, {clase}.', { clase: classes.find(c => c.id === classId)?.name ?? '' })}
            </p>
          </div>
          <div className="fgroup">
            <label className="flabel" htmlFor="learningsituations-f4">{t('Nivel o curso')}</label>
            <input
              id="learningsituations-f4"
              className="finput" value={nivel}
              onChange={e => { setNivel(e.target.value); setNivelAuto(false); }}
              placeholder={t('Ej: 5º de Primaria')}
            />
          </div>
        </div>

        {pendientesSda.length > 0 && (
          <div className="fgroup sda-barreras">
            <label className="td-chk">
              <input type="checkbox" checked={conPendientes} onChange={e => setConPendientes(e.target.checked)} />
              {t('Dar prioridad a lo que aún no has evaluado en esta clase')}
            </label>
            {conPendientes && (
              <>
                <p className="sda-note" style={{ margin: '4px 0 6px' }}>
                  {t('La IA las tendrá en cuenta al elegir las competencias, solo si encajan con tu idea. Sale de tus evaluaciones con rúbricas y dianas.')}
                </p>
                <ul className="sda-barreras-lista">
                  {pendientesSda.map(x => (
                    <li key={x.area}>
                      {t(x.criterios === 1 ? '{area}: competencias específicas {lista} (1 criterio sin evaluar)' : '{area}: competencias específicas {lista} ({n} criterios sin evaluar)',
                        { area: x.area, lista: x.competencias.join(', '), n: x.criterios })}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {nBarreras > 0 && (
          <div className="fgroup sda-barreras">
            <label className="td-chk">
              <input type="checkbox" checked={conBarreras} onChange={e => setConBarreras(e.target.checked)} />
              {t(nBarreras === 1
                ? 'Tener en cuenta las barreras de aprendizaje del alumnado ({n} alumno con avisos)'
                : 'Tener en cuenta las barreras de aprendizaje del alumnado ({n} alumnos con avisos)', { n: nBarreras })}
            </label>
            {conBarreras && (
              <>
                <p className="sda-note" style={{ margin: '4px 0 6px' }}>
                  {t('Esto es lo único que le llega a la IA, sin nombres. Salen de los avisos de cada alumno en Mis clases.')}
                </p>
                <ul className="sda-barreras-lista">
                  {barrerasClases.map(b => <li key={b}>{b}</li>)}
                </ul>
              </>
            )}
          </div>
        )}

        <CasillaAcs texto={textoAcs} checked={conAcs} onChange={setConAcs}
          etiqueta={t('Tener en cuenta las adaptaciones curriculares significativas del alumnado ({n})', { n: new Set(acsClases.map(a => a.alumnoId)).size })} />

        {/*
          Etapa y curso: además de alimentar el texto libre de arriba, es lo
          que permite saber qué currículo oficial mirar (el de la comunidad
          del perfil, ver `lib/curriculum`). Si la clase ya los tiene, no se
          preguntan: se resumen con el decreto y se cambian en la clase. Sin
          ellos, las áreas siguen en modo libre como hasta ahora.
        */}
        {claseConNivel && etapa && curso !== '' ? (
          <div className="fgroup sda-curriculo-resumen">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
              <Check size={13} style={{ color: 'var(--ok)' }} />{nivelTexto(etapa, curso)}
              <button type="button" className="btn-ghost" style={{ marginLeft: 'auto', padding: '4px 10px', fontSize: 12 }} onClick={() => onNav('classes')}>
                {t('Cambiar en la clase')}
              </button>
            </div>
            {curriculo && <CurriculoNota curriculo={curriculo} />}
          </div>
        ) : (
          <>
            <EtapaCursoFields idPrefix="learningsituations-cur" etapa={etapa} curso={curso} onChange={onEtapaCursoChange} />
            {activeClass && etapa && curso !== '' && (
              <p className="sda-note" style={{ marginTop: -6, marginBottom: 10 }}>
                {t('Se guardarán en la clase «{clase}» para las próximas situaciones de aprendizaje.', { clase: activeClass.name })}
              </p>
            )}
            {curriculo && curso !== '' && <div style={{ marginBottom: 10 }}><CurriculoNota curriculo={curriculo} /></div>}
          </>
        )}

        {necesitaOpcionMatematicas && !(claseConNivel && activeClass?.opcionMatematicas) && (
          <OpcionMatematicas value={opcionMatematicas} onChange={setOpcionMatematicas} />
        )}

        {etapa && curso !== '' && (
          <p className="sda-note" style={{ marginTop: -6, marginBottom: 14 }}>
            <Check size={11} style={{ display: 'inline', verticalAlign: -1, marginRight: 4, color: 'var(--ok)' }} />
            {t('Las áreas marcadas con currículo real usan las competencias específicas y los saberes básicos oficiales de {curso}; el resto sigue en modo libre.', { curso: nivelTexto(etapa, curso) })}
          </p>
        )}

        {classSubjects.length > 0 && (
          <div className="fgroup">
            <label className="flabel">{t('Áreas implicadas')}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {classSubjects.map(sub => {
                const on = areas.includes(sub);
                const real = tieneCurriculoReal(sub);
                return (
                  <button
                    key={sub} type="button" onClick={() => toggleArea(sub)} aria-pressed={on}
                    title={real ? t('Usa el currículo oficial real de esta materia') : undefined}
                    className={`chip${on ? ' on' : ''}`}
                  >
                    {on && <Check size={12} style={{ flexShrink: 0 }} />}
                    {sub}
                    {real && <BookMarked size={11} style={{ flexShrink: 0, color: 'var(--ok)' }} />}
                  </button>
                );
              })}
            </div>
            <p className="sda-note">
              {t('Se trabajarán de 2 a 4 competencias y saberes por área, para que dé tiempo a desarrollarlos.')}
            </p>
            {ctxCurriculo && curriculo && areasPorDecidir.map((a, i) => {
              const estado = estadoDeArea(a);
              return estado && (
                <MateriaOficialSelect
                  key={a} id={`learningsituations-materia-${i}`}
                  label={t('«{asignatura}»: ¿qué materia oficial es?', { asignatura: a })}
                  estado={estado} opciones={materiasDelCurso(ctxCurriculo, curriculo.materias)}
                  onChange={m => elegirMateria(a, m)}
                />
              );
            })}
          </div>
        )}

        {esEF && ef && (
          <fieldset className="fgroup ap-fs sda-ef">
            <legend className="flabel">{t('Educación Física')}</legend>
            <label className="sda-ef-lbl" htmlFor="learningsituations-ef-modelo">{t('Modelo pedagógico')}</label>
            <select id="learningsituations-ef-modelo" className="finput" value={efModelo} onChange={e => setEfModelo(e.target.value)}>
              <option value="">{t('Que lo elija la IA según la idea')}</option>
              {MODELOS_EF.map(m => <option key={m.id} value={m.id}>{t(m.nombre)}</option>)}
            </select>
            <label className="sda-ef-lbl" htmlFor="learningsituations-ef-modalidad">{t('Modalidad del juego o deporte')}</label>
            <select id="learningsituations-ef-modalidad" className="finput" value={efModalidad} onChange={e => setEfModalidad(e.target.value as ModalidadEF | '')}>
              <option value="">{t('Que la decida la IA según la idea')}</option>
              {MODALIDADES_EF.map(m => <option key={m.id} value={m.id}>{t(m.label)}</option>)}
            </select>
            <label className="sda-ef-lbl" htmlFor="learningsituations-ef-minutos">{t('Duración de cada sesión (minutos)')}</label>
            <CampoNumero id="learningsituations-ef-minutos" className="finput" min={20} max={120} value={Number(efMinutos) || MINUTOS_SESION_EF} onChange={n => setEfMinutos(String(n))} />
            {(ef.material || ef.instalaciones) && (
              <label className="td-chk">
                <input type="checkbox" checked={efInventario} onChange={e => setEfInventario(e.target.checked)} />
                {t('Con mi material y mis instalaciones')}
              </label>
            )}
            {limitacionesClase.length > 0 && (
              <label className="td-chk">
                <input type="checkbox" checked={efLimitaciones} onChange={e => setEfLimitaciones(e.target.checked)} />
                {t('Con medidas para quienes tienen ahora una limitación o medidas de nivel II o III en esta clase ({n})', { n: limitacionesClase.length })}
              </label>
            )}
            <p className="sda-note">
              {t('Se apoya en estudios de acceso abierto sobre modelos pedagógicos de Educación Física; sus referencias se añaden a la SdA. A la IA solo le llega lo que no puede hacer cada alumno y su nivel de apoyo con lo que necesita, sin nombres, motivos ni diagnósticos.')}
            </p>
          </fieldset>
        )}

        <div className="frow">
          <div className="fgroup">
            <label className="flabel" htmlFor="learningsituations-f8">{t('Nº de sesiones')}</label>
            <CampoNumero
              id="learningsituations-f8"
              className="finput" min={1} max={40} value={numSesiones}
              onChange={setNumSesiones}
            />
          </div>
          <div className="fgroup">
            <label className="flabel" htmlFor="learningsituations-f9">{t('Temporalización')}</label>
            <input
              id="learningsituations-f9"
              className="finput" value={temporalizacion} onChange={e => setTemporalizacion(e.target.value)}
              placeholder={t('Ej: 1ª evaluación')}
            />
          </div>
        </div>

        {/* Lo que casi nadie cambia, plegado para que el formulario no asuste */}
        <button type="button" className="sda-more" onClick={() => setMoreOpts(v => !v)} aria-expanded={moreOpts}>
          <ChevronDown size={14} style={{ transform: moreOpts ? 'rotate(180deg)' : 'none' }} />
          {t('Más opciones')}
          <span>{t('nº de la SdA, meses, cómo es el grupo, metodología y documentos de apoyo')}</span>
        </button>

        {moreOpts && (
          <div className="sda-more-body">
            <div className="frow">
              <div className="fgroup">
                <label className="flabel" htmlFor="learningsituations-f7">{t('Nº de la SdA')}</label>
                <input id="learningsituations-f7" className="finput" value={numero} onChange={e => setNumero(e.target.value)} />
              </div>
              <div className="fgroup">
                <label className="flabel" htmlFor="learningsituations-f10">{t('Meses')}</label>
                <input
                  id="learningsituations-f10"
                  className="finput" value={meses} onChange={e => setMeses(e.target.value)}
                  placeholder={t('Ej: octubre y noviembre')}
                />
              </div>
            </div>

            <Field label={t('Cómo es el grupo')} value={contextoClase} onChange={setContextoClase} rows={2} />
            <Field label={t('Metodología habitual')} value={metodologia} onChange={setMetodologia} rows={2} />

            <div className="fgroup">
              <label className="flabel">{t('Documentos de apoyo (opcional)')}</label>
              <p className="sda-note" style={{ marginTop: 0, marginBottom: 10 }}>
                {t('Normativa, programación o cualquier documento en el que quieras que se apoye. La IA lo resume y lo tiene en cuenta.')}
              </p>
              {docs.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                  {docs.map(d => (
                    <div key={d.id} className="sda-doc">
                      <FileText size={14} color="var(--accent-d)" style={{ flexShrink: 0 }} />
                      <span>{d.nombre}</span>
                      <button className="ico-btn" title={t('Quitar')} aria-label={t('Quitar')} onClick={() => setDocs(prev => prev.filter(x => x.id !== d.id))}>
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button className="btn-ghost" disabled={analyzing || sinClave} onClick={() => fileRef.current?.click()}>
                {analyzing ? <><span className="spin" />{t('Analizando…')}</> : <><Paperclip size={14} />{t('Añadir documento')}</>}
              </button>
              <input ref={fileRef} type="file" accept=".pdf,.txt,.md,image/*" style={{ display: 'none' }} onChange={handleFile} />
            </div>
          </div>
        )}

        <div className="sda-form-ft">
          <label className="sda-modelo">
            <span>{t('Modelo de IA')}</span>
            <select id="learningsituations-modelo" className="finput" value={modeloSda} onChange={e => elegirModeloSda(e.target.value)} disabled={generating}>
              {SDA_MODELS.map(m => (
                <option key={m} value={m}>
                  {nombreModelo(m)}{m === SDA_MODELS[0] ? ` (${t('recomendado')})` : ''}{cupoAgotadoHasta(m) ? ` · ${t('cupo de hoy agotado')}` : ''}
                </option>
              ))}
            </select>
          </label>
          <AvisoCupoSda modelo={modeloSda} />
          <button className="btn-accent" disabled={generating || sinClave} onClick={handleGenerate}>
            {generating
              ? <><span className="spin" />{t('Redactando la situación de aprendizaje…')}</>
              : <><Sparkles size={14} />{t(content ? 'Volver a generar' : 'Generar situación de aprendizaje')}</>}
          </button>
          {generating && <p className="sda-note">{t('Es la petición más larga de la aplicación: puede tardar cerca de un minuto.')}</p>}
        </div>
      </div>
    </>
  );

  /* ════════════════ Biblioteca ════════════════ */
  const libAreas = sdaAreas(learningSituations);
  const libGroups = groupSituations(
    filterSituations(learningSituations, areaFilter, query), classes, groupBy,
    { noClass: t('Sin clase'), noArea: t('Sin área') },
  );

  function renderCard(sda: LearningSituation, sharedWith: string[], key: string) {
    return (
    <article key={key} className="card sda-card" style={{ ['--sda-c' as string]: classColor(sda.class_id) }}>
              <button type="button" className="sda-card-main" onClick={() => openSaved(sda)}>
                <span className="sda-card-kicker">
                  {sda.request.numero ? t('SdA {n}', { n: sda.request.numero }) : t('Situación de aprendizaje')}
                  {sda.class_name ? ` · ${sda.class_name}` : ''}
                </span>
                <h3 className="sda-card-ttl">{sda.title}</h3>
                <p className="sda-card-desc">{sda.content.justificacion}</p>
                <span className="sda-card-chips">
                  {sda.request.areas.slice(0, 3).map(a => <span key={a} className="sda-chip">{a}</span>)}
                  {sharedWith.length > 0 && (
                    <span className="sda-chip shared" title={t('También está en: {areas}', { areas: sharedWith.join(', ') })}>
                      {t('Compartida')}
                    </span>
                  )}
                </span>
              </button>
              <footer className="sda-card-ft">
                <span className="sda-card-meta">
                  <CalendarRange size={13} />
                  {t('{n} sesiones', { n: sda.content.sesiones.length })}
                  {sda.content.sesiones.some(x => x.completada) ? ` (${t('{hechas} completadas', { hechas: sda.content.sesiones.filter(x => x.completada).length })})` : ''}
                  {sda.request.temporalizacion ? ` · ${sda.request.temporalizacion}` : ''}
                  {` · ${new Date(sda.at).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`}
                </span>
                <span className="sda-card-actions">
                  <button className="ico-btn" title={t('Copiar a otras clases')} aria-label={t('Copiar a otras clases')} onClick={() => setCopiando(sda)}>
                    <Copy size={15} />
                  </button>
                  <button className="ico-btn" title={t('Vista previa')} aria-label={t('Vista previa')} onClick={() => setPreview({ html: buildSdaHtml(sda, lang), title: sda.title })}>
                    <Eye size={15} />
                  </button>
                  {isDesktop() && (
                    <button className="ico-btn" title={t('Guardar en PDF')} aria-label={t('Guardar en PDF')} disabled={exporting !== null} onClick={() => handleExportPdf(sda, sda.id)}>
                      {exporting?.key === sda.id && exporting.kind === 'pdf' ? <span className="spin" /> : <FileDown size={15} />}
                    </button>
                  )}
                  <button className="ico-btn" title={t('Descargar en Word')} aria-label={t('Descargar en Word')} disabled={exporting !== null} onClick={() => handleExportDocx(sda, sda.id)}>
                    {exporting?.key === sda.id && exporting.kind === 'docx' ? <span className="spin" /> : <FileType2 size={15} />}
                  </button>
                  <button
                    className="ico-btn" title={t('Eliminar')} aria-label={t('Eliminar')}
                    onClick={() => {
                      if (!window.confirm(t('¿Eliminar «{name}»?', { name: sda.title }))) return;
                      onDelete(sda.id);
                      if (editingId === sda.id) resetAll();
                    }}
                  >
                    <Trash2 size={14} color="var(--danger)" />
                  </button>
                </span>
              </footer>
            </article>
    );
  }

  const library = (
    <>
      <div className="pg-hd">
        <div>
          <h1 className="pg-title">{t('Situaciones de aprendizaje')}<AyudaVideo id="situaciones-aprendizaje" /></h1>
          <p className="pg-sub">{t('Diseña una SdA competencial con ayuda de la IA')}</p>
        </div>
        <button className="btn-accent" onClick={startNew}><Plus size={15} />{t('Nueva situación de aprendizaje')}</button>
      </div>

      {sinClave && (
        <AiKeyNotice message={t('Para redactar situaciones de aprendizaje hace falta la clave gratuita de Google. Puedes ponerla sin salir de esta pantalla y sin perder lo que lleves escrito.')} action={t('Configurar la IA')} />
      )}

      {borrador.encontrado && (
        <AvisoBorrador borrador={borrador.encontrado} queEra={t('una situación de aprendizaje')} onContinuar={continuarBorrador} onDescartar={borrador.descartar} />
      )}

      {learningSituations.length === 0 ? (
        <div className="card sda-empty-lib">
          <span className="sda-empty-ico"><Lightbulb size={24} /></span>
          <h2>{t('Todavía no tienes ninguna situación de aprendizaje')}</h2>
          <p>{t('Escribe una idea —«un mercado sostenible en el patio»— y la IA redacta la SdA entera: currículo, sesiones, inclusión y evaluación. Después puedes sacar su rúbrica, su diana y una ficha de ejercicios.')}</p>
          <button className="btn-accent" onClick={startNew}><Sparkles size={14} />{t('Crear la primera')}</button>
        </div>
      ) : (
        <>
          <div className="toolbar stack sda-lib-bar">
            <div className="toolbar-row">
              <label className="tb-search sda-search">
                <Search size={14} />
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('Buscar por título o idea')} aria-label={t('Buscar')} />
              </label>
              <span className="toolbar-spacer" />
              <span className="toolbar-label" id="sda-group-label">{t('Agrupar por')}</span>
              <div className="chip-row" role="group" aria-labelledby="sda-group-label">
                {([['class', t('Clase')], ['area', t('Área')], ['none', t('Nada')]] as const).map(([id, label]) => (
                  <button key={id} type="button" className={`chip sm${groupBy === id ? ' on' : ''}`} aria-pressed={groupBy === id} onClick={() => setGroupBy(id)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {libAreas.length > 1 && (
              <div className="toolbar-row">
                <span className="toolbar-label" id="sda-area-label">{t('Área')}</span>
                <div className="chip-row" role="group" aria-labelledby="sda-area-label">
                  <button type="button" className={`chip sm${areaFilter === '' ? ' on' : ''}`} aria-pressed={areaFilter === ''} onClick={() => setAreaFilter('')}>
                    {t('Todas')}
                  </button>
                  {libAreas.map(a => (
                    <button key={a} type="button" className={`chip sm${areaFilter === a ? ' on' : ''}`} aria-pressed={areaFilter === a} onClick={() => setAreaFilter(v => (v === a ? '' : a))}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {libGroups.every(g => g.items.length === 0) ? (
            <p className="sda-no-match">{t('Ninguna situación de aprendizaje coincide con la búsqueda.')}</p>
          ) : libGroups.map(g => {
            const foldKey = `${groupBy}:${g.key}`;
            const isFolded = groupBy !== 'none' && folded.has(foldKey);
            return (
              <section key={g.key} className="sda-group">
                {groupBy !== 'none' && (
                  <button type="button" className="sda-group-hd" onClick={() => toggleFold(foldKey)} aria-expanded={!isFolded}>
                    <ChevronDown size={16} style={{ transform: isFolded ? 'rotate(-90deg)' : 'none' }} />
                    {g.color && <span className="sda-group-dot" style={{ background: g.color }} />}
                    <span className="sda-group-name">{g.label}</span>
                    <span className="sda-count">{g.items.length}</span>
                  </button>
                )}
                {!isFolded && (
                  <div className="sda-grid">
                    {g.items.map(({ sda, sharedWith }) => renderCard(sda, sharedWith, `${g.key}-${sda.id}`))}
                    {groupBy === 'none' && (
                      <button type="button" className="sda-card-new" onClick={startNew}>
                        <Plus size={22} />{t('Nueva situación de aprendizaje')}
                      </button>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );

  /* ════════════════ Documento ════════════════ */
  const levelsTable = (rows: { name: string; extra?: React.ReactNode; codes: string[]; n: string[] }[], first: string) => (
    <div style={{ overflowX: 'auto' }}>
      <table className="sda-levels">
        <thead>
          <tr>
            <th>{first}</th>
            {DEFAULT_LEVELS.map((l, i) => <th key={l.value} className={`lv${i + 1}`}>{t(l.label)}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="sda-lv-name">
                {r.name}{r.extra}
                {r.codes.length > 0 && (
                  <span className="sda-card-chips" style={{ marginTop: 5 }}>
                    {r.codes.map(code => <span key={code} className="sda-chip accent">{code}</span>)}
                  </span>
                )}
              </td>
              {r.n.map((d, k) => <td key={k} className={`lv${k + 1}`}>{d}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Las sesiones, agrupadas en fases consecutivas (Activación → Desarrollo → …)
  const phases: { fase: string; items: { n: number; s: SdaContent['sesiones'][number] }[] }[] = [];
  content?.sesiones.forEach((ses, i) => {
    const last = phases[phases.length - 1];
    if (last && last.fase === ses.fase) last.items.push({ n: i + 1, s: ses });
    else phases.push({ fase: ses.fase, items: [{ n: i + 1, s: ses }] });
  });
  const codes = content ? competenceCodes(content.competenciasClave) : [];

  const doc = content && (
    <>
      <div className="sda-doc-hd">
        <button type="button" className="sda-back" onClick={resetAll}>
          <ArrowLeft size={14} />{t('Mis situaciones de aprendizaje')}
        </button>
        {sugerirSesiones && (
          <Sugerencia
            titulo={t('¿Pasas sus {n} sesiones a Sesiones?', { n: content.sesiones.length })}
            porque={t('La situación ya está guardada. En Sesiones puedes ponerle fecha a cada una, verlas en el calendario e ir marcando las que das.')}
            accion={t(ef ? 'Pasar a Sesiones de EF' : 'Pasar a Sesiones')}
            onAccion={pasarSesiones}
            onCerrar={() => sugerencias.marcar(claveSesiones)}
          />
        )}
        <div className="sda-doc-top">
          <div className="sda-doc-hero">
            <span className="sda-card-kicker">
              {t('SdA {n}', { n: numero || '1' })}{activeClass ? ` · ${activeClass.name}` : ''}{nivel ? ` · ${nivel}` : ''}
              {!editingId && <span className="sda-unsaved">{t('Sin guardar')}</span>}
              {sinGuardar && <EstadoBorrador guardadoEn={borrador.guardadoEn} />}
            </span>
            {/* Un cuadro de una línea que crece: los títulos de la IA suelen ser largos y una caja de una sola línea los cortaba */}
            <textarea
              className="sda-title-input" rows={1} value={content.titulo ?? ''}
              onChange={e => patch('titulo', e.target.value.replace(/\n/g, ' '))} aria-label={t('Título')}
              onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
            />
            <div className="sda-facts">
              <span><CalendarRange size={13} />{t('{n} sesiones', { n: content.sesiones.length })}{temporalizacion ? ` · ${temporalizacion}` : ''}{meses ? ` (${meses})` : ''}</span>
              {areas.length > 0 && <span><BookMarked size={13} />{areas.join(' · ')}</span>}
              {activeClass && <span><Users size={13} />{activeClass.name}</span>}
              {content.modeloIA && <span title={t('El modelo de Gemini que la redactó')}><Sparkles size={13} />{t('Creada con {modelo}', { modelo: nombreModelo(content.modeloIA) })}</span>}
            </div>
          </div>
          <div className="sda-doc-actions">
            <button className="btn-ghost" onClick={() => setFormOpen(true)} title={t('Cambiar la idea o los datos y volver a generarla')}>
              <RefreshCw size={14} />{t('Ajustar')}
            </button>
            <button className="btn-ghost" onClick={() => { const s = currentSda(); if (s) setPreview({ html: buildSdaHtml(s, lang, anexoCompleto()), title: s.title }); }} title={t('Vista previa')}>
              <Eye size={14} />{t('Vista previa')}
            </button>
            {isDesktop() && (
              <button className="btn-ghost" disabled={exporting !== null} onClick={() => handleExportPdf(currentSda(), CURRENT_KEY)} title={t('Guardar en PDF')}>
                {exporting?.key === CURRENT_KEY && exporting.kind === 'pdf' ? <span className="spin" /> : <FileDown size={14} />}{t('PDF')}
              </button>
            )}
            <button className="btn-ghost" disabled={exporting !== null} onClick={() => handleExportDocx(currentSda(), CURRENT_KEY)} title={t('Descargar en Word')}>
              {exporting?.key === CURRENT_KEY && exporting.kind === 'docx' ? <span className="spin" /> : <FileType2 size={14} />}{t('Word')}
            </button>
            <button className="btn-ghost" onClick={() => setCopiando(currentSda())} title={t('Copiar esta situación de aprendizaje a otras clases')}>
              <Copy size={14} />{t('Copiar a otras clases')}
            </button>
            <button className="btn-ghost" onClick={() => setPosterOpen(true)} title={t('Un cartel con el reto y el camino, para colgar en el aula')}>
              <Frame size={14} />{t('Cartel')}
            </button>
            <button className="btn-accent" onClick={handleSave}><Check size={14} />{t('Guardar')}</button>
          </div>
        </div>
      </div>

      <div className="sda-layout">
        <nav className="sda-toc" aria-label={t('Apartados')}>
          {SECTIONS.map(x => (
            <button key={x.id} type="button" className={activeSec === x.id ? 'on' : ''} aria-current={activeSec === x.id ? 'true' : undefined} onClick={() => goTo(x.id)}>
              {x.label}
            </button>
          ))}
        </nav>

        <div className="sda-body">
          <section id="sda-resumen" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Resumen')}</h3>
            <DocText label={t('Justificación')} value={content.justificacion} onChange={v => patch('justificacion', v)} />
            <DocText label={t('Producto final')} value={content.productoFinal} onChange={v => patch('productoFinal', v)} rows={2} />
            <div className="sda-callout">
              <DocText
                label={t('Explicación curricular (para ti)')}
                hint={t('Por qué se han elegido estas competencias y saberes, explicado para ti.')}
                value={content.explicacionCurricular} onChange={v => patch('explicacionCurricular', v)} rows={5}
              />
            </div>
          </section>

          <section id="sda-curriculo" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Currículo')}</h3>
            {/* De qué decreto salen las competencias y saberes. Se guardó con la
                SdA: cambiar de comunidad no la reescribe. El aviso del estatal
                es solo para la pantalla; el PDF y el Word llevan solo la cita. */}
            {content.normativa && (
              <div style={{ marginBottom: 12 }}>
                <p className="sda-note" style={{ marginTop: 0 }}>{t('Currículo: {cita}', { cita: content.normativa.cita })}</p>
                {content.normativa.origen === 'estatal' && content.normativa.comunidad !== 'fuera' && (
                  <AvisoEstatal comunidad={nombreComunidad(content.normativa.comunidad, lang)} />
                )}
              </div>
            )}
            {codes.length > 0 && (
              <div className="sda-card-chips" style={{ marginBottom: 10 }}>
                {codes.map(code => <span key={code} className="sda-chip accent big">{code}</span>)}
              </div>
            )}
            <div className="sda-two">
              <DocText label={t('Competencias clave')} value={content.competenciasClave} onChange={v => patch('competenciasClave', v)} />
              <DocText label={t('Objetivos de etapa')} value={content.objetivosEtapa} onChange={v => patch('objetivosEtapa', v)} />
            </div>
            {content.areas.map((a, i) => (
              <details key={i} className="sda-area" open={i === 0}>
                <summary>
                  <span className="sda-area-ttl">
                    {a.area}
                    {a.oficial && (
                      <span className="sda-chip accent" title={t('Competencias, criterios y saberes copiados tal cual del decreto.')}>
                        {t('Texto oficial')}
                      </span>
                    )}
                  </span>
                  <ChevronDown size={15} />
                </summary>
                <div className="sda-area-cols">
                  <div><h5>{t('Competencias específicas')}</h5><p className="sda-p">{a.competenciasEspecificas}</p></div>
                  <div><h5>{t('Criterios de evaluación')}</h5><p className="sda-p">{a.criteriosEvaluacion}</p></div>
                  <div><h5>{t('Saberes básicos')}</h5><p className="sda-p">{a.saberesBasicos}</p></div>
                </div>
              </details>
            ))}
          </section>

          <section id="sda-sesiones" className="card sda-sec">
            <div className="sda-sec-hd">
              <h3 className="sda-sec-ttl">{t('Sesiones')} <span className="sda-count">{content.sesiones.length}</span></h3>
              {content.sesiones.length > 0 && (
                <span className="sda-progreso" role="status">
                  <span className="sda-progreso-barra" aria-hidden="true"><span style={{ width: `${Math.round((content.sesiones.filter(x => x.completada).length / content.sesiones.length) * 100)}%` }} /></span>
                  {t('{hechas} de {total} completadas', { hechas: content.sesiones.filter(x => x.completada).length, total: content.sesiones.length })}
                </span>
              )}
              {(ef ? !!content.ef : !!onPasarSesiones) && content.sesiones.length > 0 && (
                <button type="button" className="btn-ghost" onClick={pasarSesiones}><ArrowRight size={14} />{t(ef ? 'Pasar a Sesiones de EF' : 'Pasar a Sesiones')}</button>
              )}
            </div>
            <div className="sda-timeline">
              {phases.map((ph, pi) => (
                <div key={pi} className="sda-phase" style={{ ['--ph' as string]: phaseTone(ph.fase) }}>
                  <div className="sda-phase-ttl">{ph.fase}</div>
                  {ph.items.map(({ n, s: ses }) => (
                    <div key={n} className={`sda-session${ses.completada ? ' completada' : ''}`}>
                      <span className="sda-session-n">{n}</span>
                      <ImagenesDeSesionSda imagenes={ses.imagenes} numero={n} onChange={f => cambiarImagenesSesion(n - 1, f)}>
                        <div className="sda-session-ttl">{ses.titulo}</div>
                        <p className="sda-p">{ses.descripcion}</p>
                        {ses.momentos && <MomentosDeSesion momentos={ses.momentos} ef={!!content.ef} />}
                        {/* La pizarra lee la situación guardada: con cambios sin guardar, primero se guarda */}
                        {onDarLaClase && guardada && !sinGuardar && !ses.completada && (
                          <div className="dlc-sda-fila"><BotonDarLaClase compacto titulo={ses.titulo} onClick={() => onDarLaClase(guardada.id, n - 1)} /></div>
                        )}
                      </ImagenesDeSesionSda>
                      <button
                        type="button" className="sda-session-check" aria-pressed={!!ses.completada} onClick={() => alternarSesion(n - 1)}
                        aria-label={ses.completada ? t('Marcar la sesión {n} como pendiente', { n }) : t('Marcar la sesión {n} como completada', { n })}
                        title={ses.completada ? t('Completada: pulsa para volver a ponerla pendiente') : t('Marcar como completada')}
                      >
                        {ses.completada ? <CheckCircle2 size={20} aria-hidden="true" /> : <Circle size={20} aria-hidden="true" />}
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section id="sda-desarrollo" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Metodología')}</h3>
            {content.ef && content.ef.modelos.length > 0 && (
              <div className="sda-text">
                <div className="sda-text-hd"><h4>{t('Modelo pedagógico')}</h4></div>
                <p className="sda-p">{content.ef.modelos.map(id => t(modeloEF(id)?.nombre ?? id)).join(' + ')}</p>
              </div>
            )}
            {content.ef?.secuencia && content.ef.secuencia.length > 1 && (
              <div className="sda-text">
                <div className="sda-text-hd"><h4>{t('Orden de los deportes')}</h4></div>
                <p className="sda-p">{content.ef.secuencia.join(' → ')}</p>
              </div>
            )}
            {content.ef?.modalidad && (
              <div className="sda-text">
                <div className="sda-text-hd"><h4>{t('Modalidad del juego o deporte')}</h4></div>
                <p className="sda-p">{t(MODALIDADES_EF.find(m => m.id === content.ef!.modalidad)?.label ?? '')}</p>
              </div>
            )}
            <div className="sda-two">
              <DocText label={t('Metodología')} value={content.metodologia} onChange={v => patch('metodologia', v)} />
              <DocText label={t('Agrupamiento')} value={content.agrupamiento} onChange={v => patch('agrupamiento', v)} />
            </div>
            <DocText label={t('Recursos')} value={content.recursos} onChange={v => patch('recursos', v)} />
            {content.ef && content.ef.referencias.length > 0 && (
              <div className="sda-text sda-refs">
                <div className="sda-text-hd"><h4>{t('Referencias (acceso abierto)')}</h4></div>
                <ul>{content.ef.referencias.map(r => <li key={r}>{r}</li>)}</ul>
              </div>
            )}
          </section>

          <section id="sda-inclusion" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Medidas de inclusión')}</h3>
            <div className="sda-steps3">
              <div className="sda-lvl l1"><DocText label={t('Para todo el grupo')} value={content.inclusionUniversal} onChange={v => patch('inclusionUniversal', v)} /></div>
              <div className="sda-lvl l2"><DocText label={t('Apoyo puntual')} value={content.inclusionAdicional} onChange={v => patch('inclusionAdicional', v)} /></div>
              <div className="sda-lvl l3"><DocText label={t('Necesidades específicas')} value={content.inclusionIndividualizada} onChange={v => patch('inclusionIndividualizada', v)} /></div>
            </div>
          </section>

          <section id="sda-evaluacion" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Evaluación')}</h3>
            <div className="sda-two">
              <DocText label={t('Técnicas de evaluación')} value={content.evaluacionTecnicas} onChange={v => patch('evaluacionTecnicas', v)} />
              <DocText label={t('Instrumentos de evaluación')} value={content.evaluacionInstrumentos} onChange={v => patch('evaluacionInstrumentos', v)} />
            </div>
            <DocText label={t('ODS relacionados')} value={content.ods} onChange={v => patch('ods', v)} rows={2} />
          </section>

          <section id="sda-materiales" className="card sda-sec">
            <h3 className="sda-sec-ttl">{t('Materiales de esta SdA')}</h3>
            <div className="tab-bar sda-mat-tabs" role="tablist">
              {([
                ['rubrica', t('Rúbrica'), <ClipboardList key="r" size={14} />],
                ['diana', t('Diana'), <Target key="d" size={14} />],
                ['ficha', t('Ficha de ejercicios'), <Layers key="f" size={14} />],
              ] as const).map(([id, label, icon]) => (
                <button key={id} role="tab" aria-selected={matTab === id} className={`tab-btn${matTab === id ? ' active' : ''}`} onClick={() => setMatTab(id)}>
                  {icon}{label}
                </button>
              ))}
            </div>

            {matTab === 'rubrica' && (
              <div>
                <p className="sda-mat-help">{t('Genera una rúbrica a partir de sus competencias y su producto final. Podrás llevarla a Rúbricas y evaluar con ella: la nota entrará sola en el cuaderno.')}</p>
                <div className="sda-mat-row">
                  <input className="finput" value={rubricDetails} onChange={e => setRubricDetails(e.target.value)} placeholder={t('Algo más que quieras que valore (opcional)')} />
                  <button className="btn-ghost" disabled={rubricBusy || sinClave} onClick={handleRubric}>
                    {rubricBusy ? <><span className="spin" />{t('Generando…')}</> : <><Sparkles size={14} />{t(rubricRows ? 'Volver a generar' : 'Generar rúbrica')}</>}
                  </button>
                </div>
                {rubricRows && (
                  <>
                    {content && areasSinCriterio(content, rubricRows).length > 0 && (
                      <p className="sda-note" role="alert">{t('Ningún criterio apunta a: {areas}. Lo evaluado no puntuará en esa área; vuelve a generar o añade criterios oficiales.', { areas: areasSinCriterio(content, rubricRows).join(', ') })}</p>
                    )}
                    {levelsTable(rubricRows.map(r => ({ name: r.criterio, codes: r.competencias ?? [], n: [r.nivel1, r.nivel2, r.nivel3, r.nivel4] })), t('Criterio'))}
                    <button className="btn-accent" style={{ marginTop: 14 }} onClick={() => { setRubricClassId(classId); setRubricSubject(areas[0] ?? ''); marcarAreas(classId); setRubricModal(true); }}>
                      <ArrowRight size={14} />{t('Llevar a Rúbricas')}
                    </button>
                  </>
                )}
              </div>
            )}

            {matTab === 'diana' && (
              <div>
                <p className="sda-mat-help">{t('Genera una diana en vez de una rúbrica: mejor para lo que se observa en el momento —una exposición, un trabajo en grupo— que para corregir en casa. También podrás llevarla a Dianas y evaluar con ella.')}</p>
                <div className="sda-mat-row">
                  <input className="finput" value={dianaDetails} onChange={e => setDianaDetails(e.target.value)} placeholder={t('Algo más que quieras que valore (opcional)')} />
                  <button className="btn-ghost" disabled={dianaBusy || sinClave} onClick={handleDiana}>
                    {dianaBusy ? <><span className="spin" />{t('Generando…')}</> : <><Sparkles size={14} />{t(dianaRows ? 'Volver a generar' : 'Generar diana')}</>}
                  </button>
                </div>
                {dianaRows && (
                  <>
                    {content && areasSinCriterio(content, dianaRows).length > 0 && (
                      <p className="sda-note" role="alert">{t('Ningún criterio apunta a: {areas}. Lo evaluado no puntuará en esa área; vuelve a generar o añade criterios oficiales.', { areas: areasSinCriterio(content, dianaRows).join(', ') })}</p>
                    )}
                    <div className="sda-diana-prev" dangerouslySetInnerHTML={{ __html: dianaSvg(dianaDeFilas(dianaRows)) }} />
                    {levelsTable(dianaRows.map(r => ({
                      name: r.item, codes: r.competencias ?? [], n: [r.nivel1, r.nivel2, r.nivel3, r.nivel4],
                      extra: r.peso > 1 ? <span className="sda-weight">{t('Peso ×{n}', { n: r.peso })}</span> : undefined,
                    })), t('Ítem'))}
                    <button className="btn-accent" style={{ marginTop: 14 }} onClick={() => { setDianaClassId(classId); setDianaSubject(areas[0] ?? ''); marcarAreas(classId); setDianaModal(true); }}>
                      <ArrowRight size={14} />{t('Llevar a Dianas')}
                    </button>
                  </>
                )}
              </div>
            )}

            {matTab === 'ficha' && (
              <div>
                <p className="sda-mat-help">{t('Genera una ficha de ejercicios a partir de los saberes básicos de un área. Se guarda en Recursos, lista para imprimir.')}</p>
                <div className="chip-row" role="radiogroup" aria-label={t('Qué quieres crear')} style={{ marginBottom: 12 }}>
                  {([['ficha', '📝', 'Ficha'], ['escape', '🔐', 'Escape room'], ['tarjetas', '🃏', 'Tarjetas recortables']] as const).map(([id, emoji, label]) => (
                    <button
                      key={id} type="button" role="radio" aria-checked={fichaFormato === id}
                      className={`chip sm${fichaFormato === id ? ' on' : ''}`}
                      onClick={() => { setFichaFormato(id); setFichaContent(null); if (id === 'tarjetas' && fichaNumEjercicios < 8) setFichaNumEjercicios(12); }}
                    >
                      {emoji} {t(label)}
                    </button>
                  ))}
                </div>
                <div className="frow">
                  {content.areas.length > 1 && (
                    <div className="fgroup">
                      <label className="flabel" htmlFor="learningsituations-f12">{t('Área')}</label>
                      <select id="learningsituations-f12" className="finput" value={fichaArea} onChange={e => setFichaArea(e.target.value)}>
                        {content.areas.map(a => <option key={a.area} value={a.area}>{a.area}</option>)}
                      </select>
                    </div>
                  )}
                  <div className="fgroup">
                    <label className="flabel" htmlFor="learningsituations-f13">{t(fichaFormato === 'tarjetas' ? 'Nº de tarjetas' : 'Nº de ejercicios')}</label>
                    <CampoNumero
                      id="learningsituations-f13"
                      className="finput" min={1} max={fichaFormato === 'tarjetas' ? 32 : 20} value={fichaNumEjercicios}
                      onChange={setFichaNumEjercicios}
                    />
                  </div>
                </div>
                <div className="fgroup">
                  <label className="flabel" htmlFor="learningsituations-f14">{t('Algo más que quieras que valore (opcional)')}</label>
                  <input id="learningsituations-f14" className="finput" value={fichaDetails} onChange={e => setFichaDetails(e.target.value)} />
                </div>
                {fichaFormato !== 'tarjetas' && (
                  <label className="sda-check">
                    <input type="checkbox" checked={fichaNiveles} onChange={e => setFichaNiveles(e.target.checked)} />
                    {t('Incluir variantes de apoyo y ampliación por ejercicio')}
                  </label>
                )}
                <button className="btn-ghost" disabled={fichaBusy || sinClave} onClick={handleFicha}>
                  {fichaBusy ? <><span className="spin" />{t('Generando…')}</> : <><Sparkles size={14} />{t(fichaFormato === 'escape' ? 'Crear escape room' : fichaFormato === 'tarjetas' ? 'Crear tarjetas' : 'Generar ficha')}</>}
                </button>
                {fichaContent && (
                  <>
                    <div className="sda-ficha">
                      {fichaContent.formato === 'tarjetas' ? (
                        <ol>{(fichaContent.tarjetas ?? []).map((tj, i) => <li key={i}>{tj.pregunta} <em>→ {tj.respuesta}</em></li>)}</ol>
                      ) : fichaContent.actividades.map((act, ai) => (
                        <div key={ai}>
                          {act.titulo && <div className="sda-ficha-act">{t(fichaContent.formato === 'escape' ? 'Sala' : 'Actividad')} {ai + 1}: {act.titulo}{act.candado ? ` · 🔒 ${act.candado.codigo}` : ''}</div>}
                          <ol>
                            {act.ejercicios.map((ex, i) => <li key={i}>{ex.enunciado}</li>)}
                          </ol>
                        </div>
                      ))}
                    </div>
                    <button className="btn-accent" style={{ marginTop: 14 }} onClick={createFicha}>
                      <ArrowRight size={14} />{t('Llevar a Recursos')}
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );

  return (
    <section className="sec active sda-page">
      {showDoc ? doc : (formOpen || content) ? form : library}

      {/* ══ Cartel para el aula ══ */}
      <Modal open={posterOpen} onClose={() => setPosterOpen(false)} title={t('Cartel para el aula')} wide>
        <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 12 }}>
          {t('Qué vamos a trabajar, las sesiones y el producto final, en una hoja A4. Elige para quién es y el aspecto:')}
        </p>
        <div className="chip-row" role="radiogroup" aria-label={t('Para quién es el cartel')} style={{ marginBottom: 10 }}>
          {([['alumnado', 'Para el alumnado'], ['docente', 'Para el docente']] as const).map(([id, nombre]) => (
            <button
              key={id} type="button" role="radio" aria-checked={posterAudiencia === id}
              className={`chip sm${posterAudiencia === id ? ' on' : ''}`} onClick={() => setPosterAudiencia(id)}
            >{t(nombre)}</button>
          ))}
        </div>
        <div className="chip-row" role="radiogroup" aria-label={t('Tema del cartel')} style={{ marginBottom: 12 }}>
          {FICHA_THEMES.filter(th => th.historia).map(th => (
            <button
              key={th.id} type="button" role="radio" aria-checked={posterTheme === th.id}
              className={`chip sm${posterTheme === th.id ? ' on' : ''}`} onClick={() => setPosterTheme(th.id)}
            >
              <ThemeArt id={th.id} className="chip-art" />{t(th.nombre)}
            </button>
          ))}
        </div>
        {posterOpen && content && (
          <div className="sda-poster-preview">
            <iframe
              title={t('Vista previa del cartel')}
              srcDoc={buildSdaPosterHtml(currentSda()!, posterTheme, lang, { preview: true, art: posterArt, audiencia: posterAudiencia })}
            />
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14, flexWrap: 'wrap' }}>
          {!isDesktop() && <span style={{ fontSize: 12, color: 'var(--text-3)', alignSelf: 'center' }}>{t('Guardar en PDF solo está disponible en la aplicación de escritorio.')}</span>}
          <button className="btn-ghost" onClick={() => setPosterOpen(false)}>{t('Cerrar')}</button>
          <button className="btn-accent" disabled={posterBusy || !isDesktop()} onClick={handlePosterPdf}>
            {posterBusy ? <span className="spin" /> : <FileDown size={14} />}{t('Guardar en PDF')}
          </button>
        </div>
      </Modal>

      {/* ══ Dónde se guarda la nota de la rúbrica ══ */}
      <CopiarAClases
        open={!!copiando} onClose={() => setCopiando(null)} titulo={t('Copiar a otras clases')}
        texto={t('Cada clase tendrá su propia copia de «{titulo}»: la puedes retocar sin cambiar las demás.', { titulo: copiando?.title ?? '' })}
        classes={classes} origen={classes.find(c => c.id === copiando?.class_id)}
        yaLoTienen={new Set(learningSituations.filter(x => x.title === copiando?.title && x.class_id).map(x => x.class_id!))}
        boton={n => t(n === 1 ? 'Copiar a 1 clase' : 'Copiar a {n} clases', { n })} onConfirm={copiarA}
      />

      <Modal open={rubricModal} onClose={() => setRubricModal(false)} title={t('Dónde se guarda la nota')}>
        <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 14 }}>
          {t('Si indicas clase, asignatura y categoría, cada alumno que evalúes con esta rúbrica aparecerá al instante en el cuaderno, en una columna propia.')}
        </p>
        <div className="fgroup">
          <label className="flabel" htmlFor="learningsituations-f15">{t('Clase')}</label>
          <select id="learningsituations-f15" className="finput" value={rubricClassId} onChange={e => { setRubricClassId(e.target.value); setRubricSubject(''); setRubricCategory(''); marcarAreas(e.target.value); }}>
            <option value="">{t('Sin clase (solo historial)')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {variasAreas && rubricClass && (
          <PuntuaEnAreas areas={areasSda} clase={rubricClass} gradeCategories={gradeCategories} elegidas={areasSel} onElegidas={setAreasSel}
            modo={modoAreas} onModo={setModoAreas} categoria={catAreas} onCategoria={setCatAreas} />
        )}
        {!(variasAreas && rubricClass) && (
          <>
          {rubricSubjects.length > 0 && (
            <div className="fgroup">
              <label className="flabel" htmlFor="learningsituations-f16">{t('Asignatura')}</label>
              <select id="learningsituations-f16" className="finput" value={rubricSubject} onChange={e => { setRubricSubject(e.target.value); setRubricCategory(''); }}>
                {rubricSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}
          {rubricClassId && (
            <div className="fgroup">
              <label className="flabel" htmlFor="learningsituations-f17">{t('Categoría del cuaderno')}</label>
              <select id="learningsituations-f17" className="finput" value={rubricCategory} onChange={e => setRubricCategory(e.target.value)}>
                <option value="">{t('Solo el historial, no el cuaderno')}</option>
                {rubricCategories.map(c => <option key={c.id} value={c.id}>{c.name} ({c.weight}%)</option>)}
              </select>
            </div>
          )}
          </>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn-ghost" onClick={() => setRubricModal(false)}>{t('Cancelar')}</button>
          <button className="btn-accent" onClick={createRubric}>{t('Crear rúbrica')}</button>
        </div>
      </Modal>

      {/* ══ Dónde se guarda la nota de la diana ══ */}
      <Modal open={dianaModal} onClose={() => setDianaModal(false)} title={t('Dónde se guarda la nota')}>
        <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 14 }}>
          {t('Si indicas clase, asignatura y categoría, cada alumno que evalúes con esta diana aparecerá al instante en el cuaderno, en una columna propia.')}
        </p>
        <div className="fgroup">
          <label className="flabel" htmlFor="learningsituations-f18">{t('Clase')}</label>
          <select id="learningsituations-f18" className="finput" value={dianaClassId} onChange={e => { setDianaClassId(e.target.value); setDianaSubject(''); setDianaCategory(''); marcarAreas(e.target.value); }}>
            <option value="">{t('Sin clase (solo historial)')}</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {variasAreas && dianaClass && (
          <PuntuaEnAreas areas={areasSda} clase={dianaClass} gradeCategories={gradeCategories} elegidas={areasSel} onElegidas={setAreasSel}
            modo={modoAreas} onModo={setModoAreas} categoria={catAreas} onCategoria={setCatAreas} />
        )}
        {!(variasAreas && dianaClass) && (
          <>
          {dianaSubjects.length > 0 && (
            <div className="fgroup">
              <label className="flabel" htmlFor="learningsituations-f19">{t('Asignatura')}</label>
              <select id="learningsituations-f19" className="finput" value={dianaSubject} onChange={e => { setDianaSubject(e.target.value); setDianaCategory(''); }}>
                {dianaSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}
          {dianaClassId && (
            <div className="fgroup">
              <label className="flabel" htmlFor="learningsituations-f20">{t('Categoría del cuaderno')}</label>
              <select id="learningsituations-f20" className="finput" value={dianaCategory} onChange={e => setDianaCategory(e.target.value)}>
                <option value="">{t('Solo el historial, no el cuaderno')}</option>
                {dianaCategories.map(c => <option key={c.id} value={c.id}>{c.name} ({c.weight}%)</option>)}
              </select>
            </div>
          )}
          </>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn-ghost" onClick={() => setDianaModal(false)}>{t('Cancelar')}</button>
          <button className="btn-accent" onClick={createDiana}>{t('Crear diana')}</button>
        </div>
      </Modal>

      <DocPreview open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''} html={preview?.html ?? ''} />
    </section>
  );
}

/**
 * Debajo del selector de modelo de la SdA: lo que es cierto del cupo de hoy (16-11-2026). Google no dice cuánto
 * queda, solo cuándo se acaba (`cupoAgotadoHasta`): si el elegido ya lo gastó, con qué modelo empezará la app.
 */
function AvisoCupoSda({ modelo }: { modelo: string }) {
  const { t } = useI18n();
  const hasta = cupoAgotadoHasta(modelo);
  if (!hasta) return <p className="sda-note">{t('Si se acaba su cupo gratuito del día, la app sigue sola con el siguiente.')}</p>;
  const siguiente = modelosParaSda(modelo).find(m => !cupoAgotadoHasta(m));
  return (
    <p className="sda-note sda-cupo-agotado" role="status">
      {siguiente
        ? t('Hoy ya se ha gastado el cupo de {modelo}: hasta las {h}, la app empezará por {siguiente}.', { modelo: nombreModelo(modelo), h: horaCorta(hasta), siguiente: nombreModelo(siguiente) })
        : t('Hoy se ha gastado el cupo de los tres modelos. Se renueva a las {h}.', { h: horaCorta(hasta) })}
    </p>
  );
}
