import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, FileUp, ScanLine } from 'lucide-react';
import type { Class, GradeCategory, ScheduleBlock, Student } from '../types';
import type { Etapa } from '../lib/curriculum';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import { materiasDelCurso } from '../lib/curriculum/materiasDeClase';
import { useCurriculo } from '../hooks/useCurriculo';
import { useHayClaveIA } from '../hooks/useClaveIA';
import { useI18n } from '../i18n';
import { useToast } from '../components/ui/Toast';
import { PasosClaveIA } from '../components/PasosClaveIA';
import { ScheduleScanner } from '../components/agenda/ScheduleScanner';
import { leerListado, mismoNombreEnClase } from '../lib/alumnado';
import { EXTENSIONES_NOTAS, leerArchivoDeNotas, MAX_BYTES_NOTAS } from '../lib/importarNotas';
import { CURSOS_DE_ETAPA, gruposACrear, gruposPrevistos } from '../lib/variosGrupos';
import { categoriasDeGuia, clasesDeGuia } from '../lib/clasesDeGuia';
import { guardarPaso, pasoGuardado, pasosDe, pasoSiguiente, type PasoGuia } from '../lib/primeraVez';
import { esAsignaturaEF } from '../services/classMarks';
import { hasApiKey } from '../services/gemini';
import { LangSwitch } from './Welcome';

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLORES = ['#0284c7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];
const nuevoId = () => crypto.randomUUID();

interface Props {
  perfil: string;
  nombre: string;
  comunidad?: ComunidadId;
  tipo: 'aula' | 'apoyo' | 'ef';
  /** Docente de Educación Física que además es tutor: da más asignaturas. */
  tutor?: boolean;
  classes: Class[];
  students: Student[];
  gradeCategories: GradeCategory[];
  scheduleBlocks: ScheduleBlock[];
  onAddClass: (c: Class) => void;
  onAddStudent: (s: Student) => void;
  onAddCategory: (c: GradeCategory) => void;
  onAddBlock: (b: ScheduleBlock) => void;
  onReplaceBlocks: (b: ScheduleBlock[]) => void;
  /** Hecha o saltada: se entra en la app. */
  onTerminar: () => void;
}

const TITULO: Record<PasoGuia, string> = {
  clase: '¿A quién das clase?',
  alumnado: 'Tu alumnado',
  ia: 'La ayuda de la IA',
  horario: 'Tu horario, con una foto',
  listo: 'Todo listo',
};

/** La primera vez que se usa AulaPro: una pregunta por pantalla. La cuenta y el porqué, en `lib/primeraVez.ts`. */
export function PrimeraVez(p: Props) {
  const { t } = useI18n();
  const hayIA = useHayClaveIA();
  // Se cuentan todos, también el del horario, que sin la IA se salta: el total no cambia a mitad de camino
  const pasos = pasosDe({ apoyo: p.tipo === 'apoyo', hayIA: true });
  const [paso, setPaso] = useState<PasoGuia>(() => {
    const guardado = pasoGuardado(p.perfil);
    return guardado && pasos.includes(guardado) ? guardado : pasos[0];
  });
  const titulo = useRef<HTMLHeadingElement>(null);
  // Cada paso empieza arriba y lo dice al lector de pantalla
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); document.documentElement.scrollTop = 0; }, [paso]);

  const ir = (n: PasoGuia) => { guardarPaso(p.perfil, n); setPaso(n); };
  // La clave se acaba de poner cuando se llama a esto: se mira en el momento, no lo que había al pintar
  const seguir = (hayClases = p.classes.length > 0) => ir(pasoSiguiente(paso, pasosDe({ apoyo: p.tipo === 'apoyo', hayIA: hasApiKey() }), hayClases));
  const terminar = () => { guardarPaso(p.perfil, null); p.onTerminar(); };
  const n = pasos.indexOf(paso) + 1;

  return (
    <div className="wl-shell pv">
      <LangSwitch claro />
      <div className="auth-card wl-card pv-card">
        <div className="pv-hd">
          <span className="pv-n">{t('Paso {n} de {total}', { n, total: pasos.length })}</span>
          {paso !== 'listo' && <button type="button" className="ak-link" onClick={terminar}>{t('Saltar la guía')}</button>}
        </div>
        <div className="fs-bar" aria-hidden="true"><span style={{ width: `${(n / pasos.length) * 100}%` }} /></div>
        <h1 className="pv-ttl" tabIndex={-1} ref={titulo}>{t(TITULO[paso])}</h1>
        {paso === 'clase' && <PasoClase {...p} onSeguir={seguir} />}
        {paso === 'alumnado' && <PasoAlumnado {...p} onSeguir={() => seguir()} />}
        {paso === 'ia' && <PasoIA hayIA={hayIA} onSeguir={() => seguir()} />}
        {paso === 'horario' && <PasoHorario {...p} onSeguir={() => seguir()} />}
        {paso === 'listo' && <PasoListo {...p} hayIA={hayIA} onEntrar={terminar} />}
      </div>
    </div>
  );
}

/** «Ahora no» a la izquierda y el botón de seguir a la derecha, siempre en el mismo sitio. */
function Pie({ onDespues, children }: { onDespues?: () => void; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="pv-pie">
      {onDespues ? <button type="button" className="btn-ghost" onClick={onDespues}>{t('Ahora no')}</button> : <span />}
      {children}
    </div>
  );
}

function Fichas<T extends string | number>({ titulo, opciones, marcadas, texto, onTocar, ayuda }: {
  titulo: string; opciones: readonly T[]; marcadas: readonly T[]; texto?: (o: T) => string; onTocar: (o: T) => void; ayuda?: string;
}) {
  return (
    <div className="fgroup" role="group" aria-label={titulo}>
      <span className="flabel">{titulo}</span>
      <div className="chip-row">
        {opciones.map(o => {
          const on = marcadas.includes(o);
          return (
            <button key={o} type="button" className={`chip accent${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onTocar(o)}>
              {on && <Check size={13} />}{texto ? texto(o) : o}
            </button>
          );
        })}
      </div>
      {ayuda && <p className="vg-ayuda">{ayuda}</p>}
    </div>
  );
}

const alternar = <T,>(lista: T[], x: T) => (lista.includes(x) ? lista.filter(y => y !== x) : [...lista, x]);

function PasoClase({ classes, comunidad, tipo, tutor, onAddClass, onSeguir }: Props & { onSeguir: (hayClases?: boolean) => void }) {
  const { t } = useI18n();
  const [etapa, setEtapa] = useState<Etapa | ''>('');
  const [cursos, setCursos] = useState<number[]>([]);
  const [letras, setLetras] = useState<string[]>(['A']);
  const [asignaturas, setAsignaturas] = useState<string[]>([]);
  const [quitados, setQuitados] = useState<string[]>([]);
  const curriculo = useCurriculo(comunidad, etapa);

  const materias = useMemo(() => (etapa && curriculo && cursos.length
    ? curriculo.materias.filter(m => cursos.some(c => materiasDelCurso({ etapa, curso: c }, curriculo.materias).includes(m.nombre))).map(m => m.nombre)
    : []), [etapa, curriculo, cursos]);
  // Quien solo da Educación Física ya ha dicho qué da: no se le pregunta
  const deEF = tipo === 'ef' ? materias.find(esAsignaturaEF) ?? (materias.length ? t('Educación Física') : undefined) : undefined;
  const soloEF = !!deEF && !tutor;
  const elegidas = soloEF ? [deEF] : materias.filter(m => asignaturas.includes(m) || m === deEF);
  const previstos = etapa ? gruposPrevistos(etapa, cursos, LETRAS.filter(l => letras.includes(l)), classes) : [];
  const nuevos = gruposACrear(previstos.filter(g => !quitados.includes(g.nombre)));

  function crear() {
    if (!etapa || !curriculo) return;
    clasesDeGuia(nuevos, etapa, elegidas, curriculo.materias, nuevoId, COLORES).forEach(onAddClass);
    onSeguir(true);
  }

  return (
    <>
      <p className="pv-txt">{t('Toca lo que corresponda. Después podrás añadir y cambiar lo que quieras en Mis clases.')}</p>
      <Fichas<Etapa> titulo={t('Etapa')} opciones={['primaria', 'eso']} marcadas={etapa ? [etapa] : []} texto={e => t(e === 'primaria' ? 'Primaria' : 'ESO')}
        onTocar={e => { if (e !== etapa) { setEtapa(e); setCursos([]); setAsignaturas([]); setQuitados([]); } }} />
      {etapa && (
        <Fichas titulo={t('Cursos')} opciones={Array.from({ length: CURSOS_DE_ETAPA[etapa] }, (_, i) => i + 1)} marcadas={cursos} texto={c => `${c}.º`}
          onTocar={c => setCursos(l => alternar(l, c))} />
      )}
      {cursos.length > 0 && (
        <>
          <Fichas titulo={t('Grupos')} opciones={LETRAS} marcadas={letras} onTocar={l => setLetras(x => alternar(x, l))}
            ayuda={t('Si solo hay un grupo por curso, quita la letra.')} />
          {!curriculo && <p className="vg-ayuda">{t('Cargando…')}</p>}
          {curriculo && !soloEF && (
            <Fichas titulo={t('Qué les das')} opciones={materias} marcadas={elegidas} onTocar={m => setAsignaturas(l => alternar(l, m))} />
          )}
          {previstos.length > 1 && (
            <Fichas titulo={t('Tus clases')} opciones={previstos.map(g => g.nombre)} marcadas={nuevos.map(g => g.nombre)}
              onTocar={g => setQuitados(l => alternar(l, g))} ayuda={t('Toca una para quitarla.')} />
          )}
        </>
      )}
      <Pie onDespues={() => onSeguir(classes.length > 0)}>
        <button type="button" className="btn-accent pv-seguir" disabled={!curriculo || !nuevos.length || !elegidas.length} onClick={crear}>
          {nuevos.length > 1 ? t('Crear {n} clases', { n: nuevos.length }) : t('Crear clase')} <ArrowRight size={15} />
        </button>
      </Pie>
    </>
  );
}

function PasoAlumnado({ classes, students, gradeCategories, onAddStudent, onAddCategory, onSeguir }: Props & { onSeguir: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const [clase, setClase] = useState(classes[0]?.id ?? '');
  const [listas, setListas] = useState<Record<string, string>>({});
  const archivo = useRef<HTMLInputElement>(null);
  const leidos = useMemo(() => Object.fromEntries(classes.map(c => [c.id, leerListado(listas[c.id] ?? '')])), [classes, listas]);
  const total = Object.values(leidos).reduce((s, l) => s + l.length, 0);
  const actual = classes.find(c => c.id === clase);

  async function leer(f: File | undefined) {
    if (!f) return;
    try {
      if (f.size > MAX_BYTES_NOTAS) throw new Error('grande');
      const [hoja] = await leerArchivoDeNotas(f);
      setListas(l => ({ ...l, [clase]: hoja.filas.map(fila => fila.join('\t')).join('\n') }));
    } catch { toast(t('No se ha podido leer ese archivo. Copia la lista y pégala aquí.')); }
  }

  function seguir(conListas: boolean) {
    // El cuaderno de cada clase queda empezado, con las categorías de su materia
    categoriasDeGuia(classes, gradeCategories, lang, nuevoId).forEach(onAddCategory);
    if (conListas) {
      const puestos: Student[] = [];
      const repetidos: string[] = [];
      for (const c of classes) for (const { name, email } of leidos[c.id]) {
        if (mismoNombreEnClase(name, c.id, [...students, ...puestos])) { repetidos.push(name); continue; }
        puestos.push({ id: nuevoId(), class_id: c.id, name, email, photo: null, alerts: [], notes: '' });
      }
      puestos.forEach(onAddStudent);
      if (repetidos.length) toast(t('No se han añadido porque ya hay alguien con ese nombre en la clase: {names}. Añade el segundo apellido o una inicial y vuelve a importarlos.', { names: repetidos.join(', ') }));
    }
    onSeguir();
  }

  return (
    <>
      <p className="pv-txt">{t('Copia la lista de tu clase de donde la tengas y pégala aquí. AulaPro reconoce los nombres sola, vengan como vengan. No hacen falta los apellidos: valen el nombre o las iniciales.')}</p>
      {classes.length > 1 && (
        <Fichas titulo={t('Clase')} opciones={classes.map(c => c.id)} marcadas={[clase]} onTocar={setClase}
          texto={id => { const c = classes.find(x => x.id === id)!; const n = leidos[id].length; return n ? `${c.name} · ${n}` : c.name; }} />
      )}
      <textarea className="finput pv-lista" rows={7} aria-label={t('Lista de {clase}', { clase: actual?.name ?? '' })} value={listas[clase] ?? ''}
        placeholder={t('Alumno 1\nAlumno 2\nAlumno 3')} onChange={e => setListas(l => ({ ...l, [clase]: e.target.value }))} />
      <div className="pv-fila">
        <button type="button" className="btn-ghost" onClick={() => archivo.current?.click()}><FileUp size={15} />{t('Elegir un archivo')}</button>
        <input ref={archivo} type="file" hidden accept={EXTENSIONES_NOTAS} onChange={e => { void leer(e.target.files?.[0]); e.target.value = ''; }} />
        <span className="pv-cuenta" role="status">
          {leidos[clase]?.length ? <><Check size={14} />{t(leidos[clase].length === 1 ? '{n} nombre leído' : '{n} nombres leídos', { n: leidos[clase].length })}: {leidos[clase].slice(0, 3).map(a => a.name).join(', ')}{leidos[clase].length > 3 ? '…' : ''}</> : null}
        </span>
      </div>
      <Pie onDespues={() => seguir(false)}>
        <button type="button" className="btn-accent pv-seguir" disabled={!total} onClick={() => seguir(true)}>{t('Continuar')} <ArrowRight size={15} /></button>
      </Pie>
    </>
  );
}

function PasoIA({ hayIA, onSeguir }: { hayIA: boolean; onSeguir: () => void }) {
  const { t } = useI18n();
  return (
    <>
      <p className="pv-txt">{t('Redacta contigo situaciones de aprendizaje, fichas, rúbricas e informes, y lee tu horario de una foto. Se activa una vez y ya está.')}</p>
      <PasosClaveIA onLista={onSeguir} sinNumero />
      <Pie onDespues={hayIA ? undefined : onSeguir}>
        {hayIA && <button type="button" className="btn-accent pv-seguir" onClick={onSeguir}>{t('Continuar')} <ArrowRight size={15} /></button>}
      </Pie>
    </>
  );
}

function PasoHorario({ classes, scheduleBlocks, onAddBlock, onReplaceBlocks, onSeguir }: Props & { onSeguir: () => void }) {
  const { t } = useI18n();
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <p className="pv-txt">{t('Haz una foto a tu horario o elige el archivo. AulaPro lo coloca en la Agenda y, a partir de ahí, cada pantalla se abre en la clase que toca.')}</p>
      <Pie onDespues={onSeguir}>
        <button type="button" className="btn-accent pv-seguir" onClick={() => setAbierto(true)}><ScanLine size={15} />{t('Leer mi horario')}</button>
      </Pie>
      <ScheduleScanner open={abierto} classes={classes} existingCount={scheduleBlocks.length} onClose={() => setAbierto(false)} onNav={() => {}}
        onImport={(bloques, cambiar) => { if (cambiar) onReplaceBlocks(bloques); else bloques.forEach(onAddBlock); setAbierto(false); onSeguir(); }} />
    </>
  );
}

function PasoListo({ nombre, tipo, classes, students, gradeCategories, scheduleBlocks, hayIA, onEntrar }: Props & { hayIA: boolean; onEntrar: () => void }) {
  const { t } = useI18n();
  const hecho: [boolean, string][] = [
    ...(tipo === 'apoyo' ? [] : [
      [classes.length > 0, classes.length ? t(classes.length === 1 ? '{n} clase creada' : '{n} clases creadas', { n: classes.length }) : t('Tus clases')],
      [students.length > 0, students.length ? t(students.length === 1 ? '{n} alumno en tus listas' : '{n} alumnos en tus listas', { n: students.length }) : t('Tu alumnado')],
      [gradeCategories.length > 0, t('El cuaderno, con sus categorías de nota (las cambias cuando quieras)')],
      [scheduleBlocks.length > 0, t('Tu horario')],
    ] as [boolean, string][]),
    [hayIA, t('La IA')],
  ];
  return (
    <>
      <p className="pv-txt">{t('{nombre}, ya puedes empezar. Tu trabajo se guarda solo.', { nombre: nombre.split(' ')[0] })}</p>
      <ul className="pv-hecho">
        {hecho.map(([ok, texto]) => (
          <li key={texto} className={ok ? 'ok' : ''}><span aria-hidden="true">{ok ? <Check size={14} strokeWidth={3} /> : null}</span><div>{texto}{!ok && <em> · {t('para después')}</em>}</div></li>
        ))}
      </ul>
      {hecho.some(([ok]) => !ok) && <p className="vg-ayuda">{t('Lo que falta lo tienes en el Inicio, en «Primeros pasos».')}</p>}
      <Pie><button type="button" className="btn-accent pv-seguir" onClick={onEntrar}>{t('Entrar en AulaPro')} <ArrowRight size={15} /></button></Pie>
    </>
  );
}
