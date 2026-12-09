/**
 * Lógica de «Pizarra y herramientas» que no depende de la pantalla (petición del dueño, 18-10-2026: que la
 * pizarra del aula se parezca a la de Classroomscreen): fondos, escenas guardadas, símbolos de trabajo, dados,
 * reparto en grupos y formato del cronómetro. La pantalla está en `pages/SecClassroom.tsx` y los widgets nuevos,
 * en `components/live/PizarraWidgets.tsx`. Ver `docs/PIZARRA.md`.
 */

/* ── Fondos ── */

export type FondoId = 'blanco' | 'oscuro' | 'pizarra' | 'cielo' | 'atardecer' | 'bosque' | 'crema' | 'lavanda';

export interface Fondo {
  id: FondoId;
  /** En castellano; la pantalla lo traduce con `t`. */
  label: string;
  /** Claro u oscuro: decide los colores del lápiz y de la barra para que se vean. */
  tono: 'claro' | 'oscuro';
  /** Valor de `background` de CSS. */
  css: string;
  /** Con la cuadrícula fina encima, como el cuaderno. */
  cuadricula: boolean;
}

export const FONDOS: Fondo[] = [
  { id: 'blanco',    label: 'Blanco',        tono: 'claro',  css: '#ffffff', cuadricula: true },
  { id: 'crema',     label: 'Papel',         tono: 'claro',  css: '#fbf5e6', cuadricula: false },
  { id: 'cielo',     label: 'Cielo',         tono: 'claro',  css: 'linear-gradient(160deg,#dbeafe,#fef3c7)', cuadricula: false },
  { id: 'lavanda',   label: 'Lavanda',       tono: 'claro',  css: 'linear-gradient(160deg,#ede9fe,#fce7f3)', cuadricula: false },
  { id: 'oscuro',    label: 'Noche',         tono: 'oscuro', css: '#080f21', cuadricula: true },
  { id: 'pizarra',   label: 'Pizarra verde', tono: 'oscuro', css: '#1f4d3a', cuadricula: false },
  { id: 'bosque',    label: 'Bosque',        tono: 'oscuro', css: 'linear-gradient(160deg,#064e3b,#0f766e)', cuadricula: false },
  { id: 'atardecer', label: 'Atardecer',     tono: 'oscuro', css: 'linear-gradient(160deg,#4c1d95,#be185d 55%,#f59e0b)', cuadricula: false },
];

export function fondoPorId(id: unknown): Fondo {
  return FONDOS.find(f => f.id === id) ?? FONDOS[0];
}

/* ── Posición de las ventanas y escenas ── */

export interface Rect { x: number; y: number; width: number; height: number }

/**
 * Una ventana abierta. Cada una es una instancia de una herramienta (`tipo`) con identificador propio (`id`):
 * se pueden abrir varias de la misma, por ejemplo dos temporizadores.
 */
export interface VentanaGuardada { id: string; tipo: string; rect: Rect; min?: boolean }

/** Lado del icono al que se reduce una ventana minimizada. */
export const LADO_MINIMIZADA = 44;

/** Cuántas ventanas caben a la vez antes de que la pizarra deje de ser legible. */
export const MAX_VENTANAS = 24;

/** Una disposición de la pizarra con nombre: qué ventanas hay abiertas, dónde y con qué fondo. */
export interface Escena {
  id: string;
  nombre: string;
  fondo: FondoId;
  ventanas: VentanaGuardada[];
  /**
   * Las piezas libres (regletas, bloques, tangram…; `lib/manipulativos/`), desde el 7-12-2026. Se guardan tal cual y
   * se validan al cargar la escena con sus definiciones (`leerPiezas`). Sin el campo (escenas de antes), cargar la
   * escena no toca las piezas que haya.
   */
  piezas?: unknown[];
}

export const MAX_ESCENAS = 12;

/** Tope de piezas libres que guarda una escena (el mismo que `MAX_PIEZAS` de `lib/manipulativos/piezas.ts`). */
export const MAX_PIEZAS_ESCENA = 300;

const esNumero = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

function rectValido(r: unknown): r is Rect {
  if (!r || typeof r !== 'object') return false;
  const o = r as Record<string, unknown>;
  return esNumero(o.x) && esNumero(o.y) && esNumero(o.width) && esNumero(o.height) && (o.width as number) > 0 && (o.height as number) > 0;
}

/**
 * Lee las ventanas guardadas en el almacenamiento del dispositivo. Lo que llega puede estar roto o venir de otra
 * versión, así que se descarta lo que no sirve (herramientas que ya no existen, medidas absurdas) en vez de fallar.
 * Las versiones de antes guardaban una sola ventana por herramienta, sin `tipo`: el `id` era el tipo.
 */
export function leerVentanas(raw: unknown, tiposValidos: readonly string[]): VentanaGuardada[] {
  if (!Array.isArray(raw)) return [];
  const vistos = new Set<string>();
  const out: VentanaGuardada[] = [];
  for (const v of raw) {
    if (!v || typeof v !== 'object') continue;
    const { id, tipo, rect, min } = v as { id?: unknown; tipo?: unknown; rect?: unknown; min?: unknown };
    if (typeof id !== 'string' || !id || vistos.has(id) || !rectValido(rect)) continue;
    const t = typeof tipo === 'string' ? tipo : id;
    if (!tiposValidos.includes(t)) continue;
    vistos.add(id);
    out.push({ id, tipo: t, rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, ...(min === true ? { min: true } : {}) });
    if (out.length >= MAX_VENTANAS) break;
  }
  return out;
}

/** Identificador libre para una instancia nueva de `tipo`: `timer`, `timer-2`, `timer-3`… */
export function siguienteId(tipo: string, existentes: readonly string[]): string {
  const usados = new Set(existentes);
  if (!usados.has(tipo)) return tipo;
  for (let n = 2; ; n++) if (!usados.has(`${tipo}-${n}`)) return `${tipo}-${n}`;
}

/** Posición de la ventana número `n` del mismo tipo: en cascada, para que una no tape del todo a la anterior. */
export function enCascada(base: Rect, n: number): Rect {
  const paso = 28 * (n % 8);
  return { ...base, x: base.x + paso, y: base.y + paso };
}

export function leerEscenas(raw: string | null, idsValidos: readonly string[]): Escena[] {
  if (!raw) return [];
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(data)) return [];
  const out: Escena[] = [];
  for (const e of data) {
    if (!e || typeof e !== 'object') continue;
    const { id, nombre, fondo, ventanas, piezas } = e as Record<string, unknown>;
    if (typeof id !== 'string' || typeof nombre !== 'string' || !nombre.trim()) continue;
    out.push({
      id, nombre: nombre.trim().slice(0, 40), fondo: fondoPorId(fondo).id, ventanas: leerVentanas(ventanas, idsValidos),
      ...(Array.isArray(piezas) ? { piezas: piezas.slice(0, MAX_PIEZAS_ESCENA) } : {}),
    });
  }
  return out.slice(0, MAX_ESCENAS);
}

/**
 * Mete una ventana en el área visible: una escena guardada en un monitor grande no puede dejar una ventana fuera
 * de la pantalla de un portátil. Si no cabe, la encoge hasta su mínimo.
 */
export function ajustarRect(r: Rect, area: { width: number; height: number }, min: { width: number; height: number }): Rect {
  const width = Math.max(min.width, Math.min(r.width, area.width));
  const height = Math.max(min.height, Math.min(r.height, area.height));
  const x = Math.max(0, Math.min(r.x, Math.max(0, area.width - width)));
  const y = Math.max(0, Math.min(r.y, Math.max(0, area.height - height)));
  return { x, y, width, height };
}

const seCruzan = (a: Rect, b: Rect, aire: number) =>
  a.x < b.x + b.width + aire && b.x < a.x + a.width + aire && a.y < b.y + b.height + aire && b.y < a.y + a.height + aire;

/** Lo que ocupa una ventana ahora mismo: su rectángulo, o solo el icono si está minimizada. */
export function rectVisible(v: { rect: Rect; min?: boolean }): Rect {
  return v.min ? { x: v.rect.x, y: v.rect.y, width: LADO_MINIMIZADA, height: LADO_MINIMIZADA } : v.rect;
}

/**
 * Primer sitio libre para una ventana de ese tamaño, recorriendo la pizarra de arriba abajo y de izquierda a derecha,
 * sin tapar a las que ya hay. Deja libres la franja de la barra superior y la de la inferior. `null` si no cabe en
 * ningún sitio sin tapar nada: entonces conviene ponerla en cascada.
 */
export function huecoLibre(
  tam: { width: number; height: number }, ocupados: readonly Rect[], area: { width: number; height: number },
  margen: { arriba: number; abajo: number; lados: number; derecha?: number } = { arriba: 70, abajo: 84, lados: 16 }, paso = 24, aire = 12,
): Rect | null {
  // `derecha`: lo que tapa por la derecha el menú de recursos abierto (sin él, como el lado izquierdo)
  const maxX = area.width - (margen.derecha ?? margen.lados) - tam.width;
  const maxY = area.height - margen.abajo - tam.height;
  for (let y = margen.arriba; y <= maxY; y += paso) {
    for (let x = margen.lados; x <= maxX; x += paso) {
      const r = { x, y, width: tam.width, height: tam.height };
      if (!ocupados.some(o => seCruzan(r, o, aire))) return r;
    }
  }
  return null;
}

/* ── Símbolos de trabajo ── */

export interface SimboloTrabajo {
  id: string;
  /** En castellano; la pantalla lo traduce con `t`. */
  label: string;
  emoji: string;
  color: string;
}

/** Las consignas de siempre en el aula: cuánto ruido se admite y cómo se trabaja. */
export const SIMBOLOS_TRABAJO: SimboloTrabajo[] = [
  { id: 'silencio',   label: 'Silencio',           emoji: '🤫', color: '#ef4444' },
  { id: 'susurro',    label: 'Susurro',            emoji: '🗣️', color: '#f59e0b' },
  { id: 'voz',        label: 'Voz normal',         emoji: '💬', color: '#22c55e' },
  { id: 'individual', label: 'Trabajo individual', emoji: '✏️', color: '#3b82f6' },
  { id: 'parejas',    label: 'En parejas',         emoji: '👥', color: '#8b5cf6' },
  { id: 'grupos',     label: 'En grupos',          emoji: '🧩', color: '#ec4899' },
  { id: 'mano',       label: 'Levanta la mano',    emoji: '✋', color: '#14b8a6' },
  { id: 'escucha',    label: 'Escuchamos',         emoji: '👂', color: '#64748b' },
];

/* ── Dados ── */

export const MAX_DADOS = 6;

export function tirarDados(cantidad: number, caras = 6, rng: () => number = Math.random): number[] {
  const n = Math.max(1, Math.min(MAX_DADOS, Math.floor(cantidad) || 1));
  const c = Math.max(2, Math.floor(caras) || 6);
  return Array.from({ length: n }, () => Math.min(c, Math.floor(rng() * c) + 1));
}

/* ── Grupos ── */

export interface ReparticionGrupos {
  /** `tamano`: grupos de n personas; `numero`: n grupos. */
  por: 'tamano' | 'numero';
  n: number;
}

/**
 * Reparte los nombres al azar en grupos del mismo tamaño o con un nombre de diferencia como mucho. Con `tamano`
 * se calcula antes cuántos grupos salen, así nunca queda una persona sola cuando se pedían grupos de cuatro.
 */
export function repartirGrupos(nombres: string[], reparto: ReparticionGrupos, rng: () => number = Math.random): string[][] {
  const lista = nombres.map(n => n.trim()).filter(Boolean);
  if (lista.length === 0) return [];
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  const n = Math.max(1, Math.floor(reparto.n) || 1);
  const cuantos = reparto.por === 'numero' ? n : Math.ceil(lista.length / n);
  const k = Math.max(1, Math.min(cuantos, lista.length));
  const grupos: string[][] = Array.from({ length: k }, () => []);
  lista.forEach((nombre, i) => grupos[i % k].push(nombre));
  return grupos;
}

/* ── Cronómetro ── */

/** `MM:SS.cc` por debajo de la hora y `H:MM:SS` a partir de ella. */
export function formatoCrono(ms: number): string {
  const total = Number.isFinite(ms) ? Math.max(0, Math.floor(ms)) : 0;
  const h = Math.floor(total / 3_600_000);
  const m = Math.floor((total % 3_600_000) / 60_000);
  const s = Math.floor((total % 60_000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  const dos = (x: number) => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}.${dos(cs)}`;
}

/* ── Código QR ── */

/** Añade `https://` si el docente escribe solo `aulapro.app`; un texto libre o un esquema ya puesto se queda como está. */
export function direccionParaQr(raw: string): string {
  const t = raw.trim();
  if (/^(https?|mailto|tel|wifi):/i.test(t)) return t;
  return /^[^\s/]+\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(t) ? `https://${t}` : t;
}

/* ── Lo que se escribe dentro de una ventana ── */

/** Lo que escribe el docente en una ventana es de esa ventana: dos notas no comparten texto. */
const PREFIJO_DATOS = 'aulapro_pizarra_d:';
export const claveDatos = (id: string, campo: string) => `${PREFIJO_DATOS}${id}:${campo}`;

/** Borra lo recordado de una ventana que se cierra, para no acumular restos en el dispositivo. */
export function borrarDatosDeVentana(id: string) {
  try {
    const prefijo = `${PREFIJO_DATOS}${id}:`;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefijo)) localStorage.removeItem(k);
    }
  } catch { /* sin almacenamiento */ }
}
