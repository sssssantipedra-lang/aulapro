/**
 * El menú lateral de «Pizarra y herramientas» (7-12-2026): las cuentas sin pantalla. Los nombres de las categorías,
 * el buscador, la agrupación por categorías y lo que el docente personaliza en su dispositivo (qué va en la barra de
 * abajo y en qué orden, qué categorías tiene plegadas y si el menú está abierto). Nada de esto va al perfil: son
 * preferencias del dispositivo, como la barra plegada del móvil.
 */

import { CATEGORIAS, type Categoria, type ElementoRecurso } from './manipulativos/tipos';

/** El nombre de cada categoría (clave en castellano para `t`). */
export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  tiempo: 'Tiempo',
  clase: 'Organizar la clase',
  participacion: 'Participación',
  utilidades: 'Utilidades',
  numeros: 'Números',
  fracciones: 'Fracciones',
  geometria: 'Geometría',
  medida: 'Medida',
  algebra: 'Álgebra y funciones',
  azar: 'Azar y datos',
  dinero: 'Dinero',
  proyectar: 'Proyectar y jugar',
};

type Traductor = (clave: string, vars?: Record<string, string | number>) => string;

/** Para comparar sin mayúsculas ni tildes (la eñe y la ce trencada se quedan como n y c). */
export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/·/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Los recursos que casan con lo escrito, sin distinguir mayúsculas ni tildes. Se busca en el nombre, la descripción y
 * las palabras de cada uno, en castellano y traducidos. Cada palabra de la búsqueda tiene que salir en alguna parte.
 * Primero, los que empiezan por lo buscado; luego, los que lo llevan en el nombre; al final, el resto (cada grupo
 * en el orden recibido). Una búsqueda vacía no da nada.
 */
export function buscarRecursos(elementos: readonly ElementoRecurso[], texto: string, t: Traductor): ElementoRecurso[] {
  const q = normalizar(texto);
  if (!q) return [];
  const trozos = q.split(' ');
  const puntuados: { el: ElementoRecurso; nota: number; i: number }[] = [];
  elementos.forEach((el, i) => {
    const nombres = [normalizar(t(el.nombre)), normalizar(el.nombre)];
    const resto = [
      normalizar(t(el.descripcion)), normalizar(el.descripcion),
      ...(el.palabras ?? []).flatMap(p => [normalizar(p), normalizar(t(p))]),
    ];
    const todo = [...nombres, ...resto].join(' | ');
    if (!trozos.every(tr => todo.includes(tr))) return;
    const nota = nombres.some(n => n.startsWith(q)) ? 0 : nombres.some(n => n.includes(q)) ? 1 : 2;
    puntuados.push({ el, nota, i });
  });
  return puntuados.sort((a, b) => a.nota - b.nota || a.i - b.i).map(p => p.el);
}

/** Los recursos por categoría, en el orden de `CATEGORIAS`, solo las categorías que tienen alguno. */
export function agruparPorCategoria(elementos: readonly ElementoRecurso[]): { categoria: Categoria; elementos: ElementoRecurso[] }[] {
  return CATEGORIAS
    .map(categoria => ({ categoria, elementos: elementos.filter(e => e.categoria === categoria) }))
    .filter(g => g.elementos.length > 0);
}

/* ── La barra de abajo ── */

/** Cuántos recursos caben como mucho en la barra de abajo. */
export const MAX_FAVORITAS = 24;

/**
 * Lo que lleva la barra de abajo de partida: las quince herramientas de siempre, en el orden de siempre (tiempo,
 * clase, participación y utilidades), para que nada cambie a quien ya usa la pizarra.
 */
export const FAVORITAS_DE_PARTIDA: readonly string[] = [
  'timer', 'stopwatch', 'clock',
  'traffic', 'symbols', 'agenda', 'note',
  'wheel', 'groups', 'dice', 'score',
  'calc', 'noise', 'embed', 'qr',
];

export const CLAVE_FAVORITAS = 'aulapro_pizarra_barra';
export const CLAVE_PLEGADAS = 'aulapro_pizarra_categorias_plegadas';
export const CLAVE_PANEL = 'aulapro_pizarra_panel';

/**
 * Lee una lista de identificadores guardada: solo textos, sin repetir, solo los `conocidos` (si se dan) y como mucho
 * `tope`. Lo que no es una lista da `null`.
 */
function listaDeIds(raw: string | null, conocidos: readonly string[] | undefined, tope: number): string[] | null {
  if (raw == null) return null;
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return null; }
  if (!Array.isArray(v)) return null;
  const vistos = new Set<string>();
  const out: string[] = [];
  for (const x of v) {
    if (typeof x !== 'string' || vistos.has(x)) continue;
    if (conocidos && !conocidos.includes(x)) continue;
    vistos.add(x);
    out.push(x);
    if (out.length >= tope) break;
  }
  return out;
}

/** Lo guardado de la barra, ya limpio. Sin nada guardado (o roto), la barra de partida. */
export function favoritasDe(raw: string | null, conocidos?: readonly string[]): string[] {
  return listaDeIds(raw, conocidos, MAX_FAVORITAS)
    ?? FAVORITAS_DE_PARTIDA.filter(id => !conocidos || conocidos.includes(id));
}

/** La barra de abajo guardada en el dispositivo. `conocidos`: los identificadores que existen (los demás se quitan). */
export function leerFavoritas(conocidos?: readonly string[]): string[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(CLAVE_FAVORITAS); } catch { /* sin almacenamiento: la de partida */ }
  return favoritasDe(raw, conocidos);
}

export function guardarFavoritas(ids: readonly string[]): void {
  const limpias = listaDeIds(JSON.stringify(ids), undefined, MAX_FAVORITAS) ?? [];
  try { localStorage.setItem(CLAVE_FAVORITAS, JSON.stringify(limpias)); } catch { /* sin almacenamiento */ }
}

/** Pone o quita un recurso de la barra. Se pone al final; con la barra llena no se pone. */
export function alternarFavorita(favoritas: readonly string[], id: string): string[] {
  if (favoritas.includes(id)) return favoritas.filter(f => f !== id);
  if (favoritas.length >= MAX_FAVORITAS) return [...favoritas];
  return [...favoritas, id];
}

/** Sube (-1) o baja (+1) un recurso en la barra. En los extremos, o si no está, no cambia nada. */
export function moverFavorita(favoritas: readonly string[], id: string, paso: -1 | 1): string[] {
  const i = favoritas.indexOf(id);
  const j = i + paso;
  const out = [...favoritas];
  if (i < 0 || j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/* ── Categorías plegadas ── */

export function plegadasDe(raw: string | null): Categoria[] {
  return (listaDeIds(raw, CATEGORIAS, CATEGORIAS.length) ?? []) as Categoria[];
}

export function leerPlegadas(): Categoria[] {
  try { return plegadasDe(localStorage.getItem(CLAVE_PLEGADAS)); } catch { return []; }
}

export function guardarPlegadas(cats: readonly Categoria[]): void {
  try { localStorage.setItem(CLAVE_PLEGADAS, JSON.stringify(plegadasDe(JSON.stringify(cats)))); } catch { /* sin almacenamiento */ }
}

export function alternarPlegada(plegadas: readonly Categoria[], cat: Categoria): Categoria[] {
  return plegadas.includes(cat) ? plegadas.filter(c => c !== cat) : [...plegadas, cat];
}

/* ── El menú abierto o plegado ── */

/**
 * A partir de este ancho de ventana el menú sale abierto la primera vez: en una pantalla digital o un ordenador hay
 * sitio para él y para las ventanas. Por debajo (móvil y tableta) sale plegado, a una pestaña en el borde derecho,
 * porque taparía media pizarra.
 */
export const ANCHO_PANEL_ABIERTO = 1280;

export function panelAbiertoDe(raw: string | null, anchoVentana: number): boolean {
  if (raw === '1') return true;
  if (raw === '0') return false;
  return anchoVentana >= ANCHO_PANEL_ABIERTO;
}

/** Si el menú está abierto: lo último que eligió el docente en este dispositivo o, la primera vez, según el ancho. */
export function leerPanelAbierto(anchoVentana: number): boolean {
  let raw: string | null = null;
  try { raw = localStorage.getItem(CLAVE_PANEL); } catch { /* sin almacenamiento */ }
  return panelAbiertoDe(raw, anchoVentana);
}

export function guardarPanelAbierto(abierto: boolean): void {
  try { localStorage.setItem(CLAVE_PANEL, abierto ? '1' : '0'); } catch { /* sin almacenamiento */ }
}
