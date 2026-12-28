/**
 * Cómo se organiza el menú.
 *
 * Antes eran 21 entradas sueltas en cinco grupos, todas con el mismo peso:
 * demasiado para quien abre la aplicación por primera vez. Ahora el menú va
 * por tareas del día a día:
 *
 *   - Tu día a día: Inicio, Mis clases, Agenda, Cuaderno, Asistencia.
 *   - Cuatro «apartados» que reúnen pantallas hermanas, con pestañas arriba:
 *       Evaluar     → Portada, Rúbricas, Dianas, Escalas de registro, Diana
 *                     competencial, Historial
 *       Documentos  → Portada, Informes, Actas, Situaciones de aprendizaje,
 *                     Sesiones, Recursos
 *       En clase    → Portada, Anotar actitud, Distribución de aula,
 *                     Pizarra y herramientas
 *       Centro y equipo → Reuniones, Formaciones, Trabajo compartido
 *     y, solo para Educación Física, su propio apartado con cuatro temas
 *   - Abajo, sin color y separada del resto: Configuración, con el Registro de
 *     cambios dentro.
 *
 * Desde el 28-12-2026 el menú de aula tiene 9 entradas en vez de 13 (petición
 * del dueño: «la app tiene muchos apartados»): lo del centro va junto, el
 * registro está en Configuración y no sale lo que en la web no funciona
 * (`actividadesMoviles.ts`). Desde el 11-10-2026 no hay grupos plegables ni
 * «Más». Cada entrada lleva su color (Sidebar.tsx) para reconocerla de un vistazo.
 *
 * El profesorado especialista de PT y AL tiene su propio menú (decisión del
 * dueño, 5-10-2026: quien es de PT o de AL normalmente no es tutor). Lleva su
 * trabajo de apoyo como entradas sueltas, lo común de todo el profesorado y
 * la pizarra y herramientas (Aula Live); nada de clases, cuaderno ni evaluación del grupo. Desde el
 * 6-10-2026, lo de cada alumno (programa, sesiones, coordinaciones y
 * documentos) está en su página, a la que se llega desde «Mi alumnado»: el
 * menú se queda en lo que se usa cada día. Ver `docs/PTAL.md`.
 *
 * El de Educación Física tiene el menú de aula y, después del Inicio, el
 * apartado «Educación Física» con sus herramientas (decisión del dueño,
 * 5-10-2026). Ser también tutor solo cambia su Inicio. Ver `docs/EF.md`.
 *
 * Las pantallas no cambian ni de identificador: todo lo que ya navegaba a
 * «rubrics» o «records» sigue funcionando; el apartado solo agrupa.
 */
import { ACTIVIDADES_CON_MOVILES } from './actividadesMoviles';
import { CORRECCION_CON_IA } from './correccionIA';
import type { Section } from '../types';
import type { TipoDocente } from './tipoDocente';

export type NavIcon =
  | 'home' | 'classes' | 'agenda' | 'notebook' | 'attendance'
  | 'evaluate' | 'documents' | 'inclass' | 'ef'
  | 'session' | 'students' | 'resources' | 'live' | 'pictos'
  | 'meetings' | 'trainings' | 'share' | 'audit' | 'profile';

export interface NavHub {
  id: 'evaluate' | 'documents' | 'inclass' | 'centro' | 'ef';
  label: string;
  /** Para qué sirve, en una frase: se ve bajo las pestañas y en el tooltip del menú. */
  hint: string;
  /**
   * Su primera pestaña es una portada, y entrar desde el menú abre siempre la
   * portada en vez de la última pestaña usada.
   */
  portada?: boolean;
  icon: NavIcon;
  /**
   * `grupo`: en un apartado con muchas pantallas (Educación Física), la
   * portada las reparte en tarjetas, y la barra de pestañas de una pantalla
   * solo enseña la portada y las de su mismo grupo (`HubTabs`).
   */
  tabs: { id: Section; label: string; grupo?: string }[];
  /** El nombre de cada grupo, para la barra de pestañas. */
  grupos?: Record<string, string>;
}

export interface NavLink { id: Section; label: string; icon: NavIcon }

export type NavEntry = ({ kind: 'link' } & NavLink) | ({ kind: 'hub' } & NavHub);

export const HUBS: readonly NavHub[] = [
  {
    id: 'evaluate', label: 'Evaluar', icon: 'evaluate',
    hint: CORRECCION_CON_IA
      ? 'Evalúa con rúbricas, con dianas, con escalas de registro o corrigiendo un examen o un trabajo por foto, recoge autoevaluaciones y consulta todo lo evaluado.'
      : 'Evalúa con rúbricas, con dianas o con escalas de registro y consulta todo lo evaluado.',
    // Al entrar, dos tarjetas grandes (rúbricas o dianas) y cómo va cada clase
    // (decisión del dueño, 11-10-2026). Rúbricas y Dianas eran una sola
    // pantalla con sus propias pestañas, repetidas con las de arriba.
    portada: true,
    tabs: [
      { id: 'evaluar',    label: 'Resumen' },
      { id: 'rubrics',    label: 'Rúbricas' },
      { id: 'dianas',     label: 'Dianas' },
      { id: 'registros',  label: 'Escalas de registro' },
      ...(CORRECCION_CON_IA ? [{ id: 'evalfoto' as const, label: 'Por foto' }] : []),
      { id: 'diana',      label: 'Diana competencial' },
      ...(ACTIVIDADES_CON_MOVILES ? [{ id: 'selfassess' as const, label: 'Autoevaluaciones' }] : []),
      { id: 'history',    label: 'Historial' },
    ],
  },
  {
    id: 'documents', label: 'Documentos', icon: 'documents',
    hint: 'Todo lo que acaba en papel: informes para las familias, actas de calificaciones, situaciones de aprendizaje, sesiones y fichas.',
    // Al entrar, una tarjeta grande por pantalla, como Evaluar (11-10-2026)
    portada: true,
    tabs: [
      { id: 'documentos',          label: 'Resumen' },
      { id: 'reports',             label: 'Informes' },
      { id: 'records',             label: 'Actas' },
      { id: 'learning-situations', label: 'Situaciones de aprendizaje' },
      { id: 'sesiones',            label: 'Sesiones' },
      { id: 'resources',           label: 'Recursos' },
    ],
  },
  {
    id: 'inclass', label: 'En clase', icon: 'inclass',
    hint: 'Lo que usas con el alumnado delante: anotar la actitud, cómo se sientan y la pizarra y herramientas para proyectar.',
    // Al entrar, una portada con la clase que toca y una tarjeta por
    // herramienta (decisión del dueño, 11-10-2026). «Aula Live» y «Sala de
    // alumnos» se llaman ahora por lo que hacen; la web aún usa esos nombres.
    portada: true,
    tabs: [
      { id: 'enclase',        label: 'Resumen' },
      { id: 'actitud',        label: 'Anotar actitud' },
      { id: 'seating',        label: 'Distribución de aula' },
      { id: 'sec-classroom',  label: 'Pizarra y herramientas' },
      ...(ACTIVIDADES_CON_MOVILES ? [{ id: 'classroom-live' as const, label: 'Actividades con móviles' }] : []),
    ],
  },
  {
    id: 'centro', label: 'Centro y equipo', icon: 'meetings',
    hint: 'Las actas de tus reuniones, las memorias de tus formaciones y lo que compartes con otros docentes.',
    tabs: [
      { id: 'meetings',  label: 'Reuniones' },
      { id: 'trainings', label: 'Formaciones' },
      { id: 'share',     label: 'Trabajo compartido' },
    ],
  },
  {
    id: 'ef', label: 'Educación Física', icon: 'ef',
    hint: 'Lo propio de EF: observar en la pista, el alumnado exento o lesionado, las pruebas físicas, los equipos y los circuitos, las actividades y sesiones, y el material.',
    // Diez pantallas en una fila de pestañas eran demasiadas: al entrar, cuatro
    // tarjetas grandes con todo lo que ofrece cada tema (decisión del dueño,
    // 17-10-2026), y en cada pantalla solo las pestañas de su tema.
    portada: true,
    tabs: [
      { id: 'ef-inicio',      label: 'Resumen' },
      { id: 'ef-pista',       label: 'En la pista',               grupo: 'pista' },
      { id: 'ef-equipos',     label: 'Equipos',                   grupo: 'pista' },
      { id: 'ef-circuitos',   label: 'Cronómetro de circuitos',   grupo: 'pista' },
      { id: 'ef-exentos',     label: 'Exentos y lesiones',        grupo: 'alumnado' },
      { id: 'ef-pruebas',     label: 'Pruebas físicas',           grupo: 'alumnado' },
      { id: 'ef-actividades', label: 'Actividades',               grupo: 'preparar' },
      { id: 'ef-sesiones',    label: 'Sesiones',                  grupo: 'preparar' },
      { id: 'ef-sda',         label: 'Situaciones de aprendizaje', grupo: 'preparar' },
      { id: 'ef-pizarra',     label: 'Pizarra de circuitos',      grupo: 'material' },
      { id: 'ef-material',    label: 'Material e instalaciones',  grupo: 'material' },
    ],
    grupos: { pista: 'Con el grupo', alumnado: 'Alumnado', preparar: 'Preparar las clases', material: 'Circuitos y material' },
  },
];

/** `pie`: el grupo va abajo del todo, sin título ni color (lo de la cuenta). */
type NavGroups = readonly { sect: string; items: NavEntry[]; pie?: boolean }[];

const link = (id: Section, label: string, icon: NavIcon): NavEntry => ({ kind: 'link', id, label, icon });
const hub = (id: NavHub['id']): NavEntry => ({ kind: 'hub', ...HUBS.find(h => h.id === id)! });

export const NAV_GROUPS: NavGroups = [
  {
    sect: 'Tu día a día',
    items: [
      link('dashboard',  'Inicio',            'home'),
      link('classes',    'Mis Clases',        'classes'),
      link('agenda',     'Agenda',            'agenda'),
      link('notebook',   'Cuaderno de Notas', 'notebook'),
      link('attendance', 'Asistencia',        'attendance'),
    ],
  },
  {
    sect: 'Trabajo docente',
    items: [hub('evaluate'), hub('documents'), hub('inclass'), hub('centro')],
  },
  {
    sect: 'Cuenta',
    pie: true,
    items: [
      link('profile',   'Configuración',       'profile'),
    ],
  },
];

/**
 * El menú del profesorado especialista de PT y AL. Su día a día es el apoyo;
 * de las herramientas, las que sirven sin clases propias.
 */
export const NAV_APOYO: NavGroups = [
  {
    sect: 'Tu día a día',
    items: [
      link('dashboard',      'Inicio',          'home'),
      link('apoyo-registro', 'Registro diario', 'session'),
      link('apoyo-alumnado', 'Mi alumnado',     'students'),
      link('agenda',         'Agenda',          'agenda'),
    ],
  },
  {
    sect: 'Herramientas',
    items: [
      link('apoyo-agenda-visual', 'Agenda visual', 'pictos'),
      link('resources',     'Recursos',  'resources'),
      link('sec-classroom', 'Pizarra y herramientas', 'live'),
    ],
  },
  {
    sect: 'Centro y equipo',
    items: [
      link('meetings',  'Reuniones',           'meetings'),
      link('trainings', 'Formaciones',         'trainings'),
    ],
  },
  {
    sect: 'Cuenta',
    pie: true,
    items: [
      link('profile',   'Configuración',       'profile'),
    ],
  },
];

/** El de EF: el de aula con su apartado después del Inicio. */
export const NAV_EF: NavGroups = NAV_GROUPS.map((g, i) => (i === 0
  ? { ...g, items: [g.items[0], hub('ef'), ...g.items.slice(1)] }
  : g));

/** El menú de cada tipo de docente. */
export function navGroupsFor(tipo: TipoDocente): NavGroups {
  return tipo === 'apoyo' ? NAV_APOYO : tipo === 'ef' ? NAV_EF : NAV_GROUPS;
}

/** El apartado al que pertenece una pantalla, si pertenece a alguno. */
export function hubOf(section: Section): NavHub | undefined {
  const s = DENTRO_DE[section] ?? section;
  return HUBS.find(h => h.tabs.some(t => t.id === s));
}

/** La pestaña del apartado que va encendida: la de la pantalla o, si cuelga de otra, la de esa. */
export function pestanaDe(section: Section): Section {
  return DENTRO_DE[section] ?? section;
}

/**
 * El apartado de la pantalla, solo si ese menú lo tiene: en el de PT y AL,
 * Recursos y Aula Live van sueltos y no llevan las pestañas de sus hermanas,
 * que ese menú no tiene.
 */
export function hubEnMenu(section: Section, tipo: TipoDocente): NavHub | undefined {
  const h = hubOf(section);
  return h && navGroupsFor(tipo).some(g => g.items.some(e => e.kind === 'hub' && e.id === h.id)) ? h : undefined;
}

/**
 * Pantallas que no están en el menú y se abren desde otra que sí lo está: en
 * el menú se marca la de la que cuelgan.
 */
const DENTRO_DE: Partial<Record<Section, Section>> = {
  'apoyo-alumno': 'apoyo-alumnado',
  // Recursos (2-12-2026, petición del dueño): una portada con dos tarjetas, «Fichas» y «Juegos», y cada una su pantalla
  'recursos-fichas': 'resources',
  'recursos-juegos': 'resources',
  audit: 'profile',
  // Las que recogían las apps de escritorio: se abren desde el Historial, si hay alguna
  ...(ACTIVIDADES_CON_MOVILES ? {} : { selfassess: 'history' as const }),
};

/**
 * Las partes de una pantalla del menú que tienen su propia dirección (y su nombre en la pestaña del navegador y en el
 * buscador): las de Recursos. La página de un alumno de apoyo no está, porque sin el alumno no es nada.
 */
export const PARTES: Partial<Record<Section, readonly { id: Section; label: string }[]>> = {
  resources: [
    { id: 'recursos-fichas', label: 'Fichas' },
    { id: 'recursos-juegos', label: 'Juegos para la clase' },
  ],
  profile: [{ id: 'audit', label: 'Registro de cambios' }],
};

/** La pantalla del menú de la que cuelga una que no está en él (la página de un alumno de apoyo, de «Mi alumnado»). */
export function madreDe(section: Section): Section | undefined {
  return DENTRO_DE[section];
}

/**
 * Si ese perfil tiene la pantalla: está en su menú o cuelga de una que lo está. Lo usa la dirección de cada
 * pantalla (`lib/ruta.ts`): un marcador del Cuaderno abierto con un perfil de PT y AL lleva al Inicio.
 */
export function enMenu(section: Section, tipo: TipoDocente): boolean {
  return reachableSections(tipo).includes(DENTRO_DE[section] ?? section);
}

/**
 * El nombre de una pantalla tal como lo ve ese perfil (en castellano: quien lo enseña lo traduce). El de la
 * portada de un apartado es el del apartado; el de una parte con nombre propio (`PARTES`), el suyo; el de otra
 * pantalla que cuelga de otra, el de esa.
 */
export function nombreDePantalla(section: Section, tipo: TipoDocente): string | undefined {
  const s = DENTRO_DE[section] ?? section;
  const parte = PARTES[s]?.find(p => p.id === section);
  if (parte) return enMenu(section, tipo) ? parte.label : undefined;
  for (const g of navGroupsFor(tipo)) {
    for (const e of g.items) {
      if (e.kind === 'link') { if (e.id === s) return e.label; continue; }
      const i = e.tabs.findIndex(x => x.id === s);
      if (i >= 0) return i === 0 && e.portada ? e.label : e.tabs[i].label;
    }
  }
  return undefined;
}

/** Si la entrada del menú corresponde a la pantalla abierta. */
export function isCurrent(entry: NavEntry, section: Section): boolean {
  const s = DENTRO_DE[section] ?? section;
  return entry.kind === 'link' ? entry.id === s : entry.tabs.some(t => t.id === s);
}

/* ── Última pestaña de cada apartado ──────────────────────────────────────
 * Volver a «Documentos» abre la pestaña en la que se estaba, no siempre la
 * primera: quien está con las actas quiere seguir con las actas.
 */
const LAST_KEY = 'aulapro_hub_last';

function readLast(): Partial<Record<NavHub['id'], Section>> {
  try { return JSON.parse(localStorage.getItem(LAST_KEY) ?? '{}'); } catch { return {}; }
}

export function rememberTab(section: Section): void {
  const h = hubOf(section);
  if (!h) return;
  try { localStorage.setItem(LAST_KEY, JSON.stringify({ ...readLast(), [h.id]: section })); } catch { /* sin almacenamiento */ }
}

/** La pantalla que abre un apartado: su portada, o la última usada, o la primera. */
export function hubTarget(h: NavHub): Section {
  if (h.portada) return h.tabs[0].id;
  const last = readLast()[h.id];
  return last && h.tabs.some(t => t.id === last) ? last : h.tabs[0].id;
}

/** Todas las pantallas a las que se llega desde el menú (para comprobar que no se pierde ninguna). */
export function reachableSections(tipo: TipoDocente = 'aula'): Section[] {
  return navGroupsFor(tipo).flatMap(g => g.items.flatMap(e => (e.kind === 'link' ? [e.id] : e.tabs.map(t => t.id))));
}
