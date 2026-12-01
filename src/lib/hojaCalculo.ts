/**
 * Hojas de cálculo que la app descarga (1-12-2026, petición del dueño: «Ahora sale todo junto. Separa en columnas y
 * filas»). Hasta ese día cada pantalla descargaba un CSV con punto y coma: Excel en Windows en castellano lo abría en
 * columnas, pero Excel para Mac, Google Sheets, Numbers y los móviles lo ponían todo en una sola. Ahora es un Excel de
 * verdad (.xlsx), que se abre igual en todos.
 *
 * Dos partes:
 * - Un modelo puro de libro, hojas, filas y celdas con tipo (`texto`, `numero`, `fecha`), que cada pantalla arma con
 *   una función pura (`lib/exportarCuaderno.ts` y las demás) y que se prueba sin SheetJS.
 * - `descargarLibro`, que lo convierte con SheetJS (cargado con `import()` solo al exportar: nunca al abrir la app) y lo
 *   descarga con `downloadFile` en su carpeta.
 *
 * Lo que no hay que deshacer: los números van como números (se suman, se ordenan y cada programa pone la coma o el
 * punto según su idioma), las fechas como fechas, y todo texto como texto: una celda nunca se escribe como fórmula,
 * aunque empiece por `=`, `+`, `-` o `@` (un nombre de alumno o de actividad no puede ejecutar nada al abrir el archivo).
 */
import { downloadFile } from './download';

/**
 * Cómo se enseña un número. `nota`: una nota calculada (una media, la nota de una evaluación) guardada sin redondear
 * y enseñada con un decimal, como el cuaderno: la hoja redondea una sola vez y dice lo mismo que la pantalla.
 * `nota1`: una nota oficial ya redondeada a un decimal (la que firma el acta y con la que se calcula la final).
 * `porcentaje` y `entero`. Sin formato, el número se ve tal cual (la nota que el docente escribió, 7 o 7,25).
 */
export type FormatoNumero = 'nota' | 'nota1' | 'porcentaje' | 'entero';

export type Celda =
  | { t: 'texto'; v: string }
  | { t: 'numero'; v: number; f?: FormatoNumero }
  /** Un día, `AAAA-MM-DD`, o un día con su hora, `AAAA-MM-DD HH:MM`. */
  | { t: 'fecha'; v: string }
  | null;

export type Fila = Celda[];

export interface Hoja {
  nombre: string;
  filas: Fila[];
  /** Las filas de arriba y las columnas de la izquierda que no se mueven al desplazarse (la cabecera y los nombres). */
  fijar?: { filas: number; columnas: number };
  /** La tabla con filtro: la fila de su cabecera, la última fila de datos y cuántas columnas tiene (desde la A). */
  filtro?: { fila: number; hasta: number; columnas: number };
  /** Las filas con las que se mide el ancho de cada columna (las de la tabla); sin ellas, todas. */
  medir?: { desde: number; hasta: number };
}

export interface Libro { hojas: Hoja[] }

/** El traductor de la app (`t` de `useI18n`): los textos de la hoja van en el idioma de la app. */
export type Traducir = (k: string, vars?: Record<string, string | number>) => string;

/* ── Celdas ── */

/** Lo más largo que admite una celda de Excel. */
const MAX_TEXTO = 32767;

export const vacia: Celda = null;

/**
 * Un texto. Excel lee `_x0041_` dentro de un texto como el carácter 0041 («A»): el guion bajo de delante se escapa
 * (`_x005F_`) para que se vea lo que se escribió.
 */
export function texto(s: string | null | undefined): Celda {
  if (s === null || s === undefined) return null;
  const v = String(s).replace(/_x([0-9A-Fa-f]{4})_/g, '_x005F_x$1_');
  return v === '' ? null : { t: 'texto', v: v.length > MAX_TEXTO ? v.slice(0, MAX_TEXTO) : v };
}

export function numero(n: number | null | undefined, f?: FormatoNumero): Celda {
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  return f ? { t: 'numero', v: n, f } : { t: 'numero', v: n };
}

/** Una nota calculada: el valor sin redondear, enseñado con un decimal como en el cuaderno. */
export const nota = (n: number | null | undefined): Celda => numero(n, 'nota');

/** Una nota oficial, redondeada a un decimal (la del acta y la de cada evaluación con la que sale la final). */
export const nota1 = (n: number | null | undefined): Celda =>
  (typeof n === 'number' && Number.isFinite(n) ? numero(Math.round(n * 10) / 10, 'nota1') : null);

/** La nota que el docente escribió en una actividad, tal cual (7, 7,5 o 7,25). */
export const notaEscrita = (n: number | null | undefined): Celda => numero(n);

/** Un porcentaje escrito de 0 a 100 (40 = 40 %): se guarda como 0,4 para que la hoja lo trate como porcentaje. */
export const porcentaje = (n: number | null | undefined): Celda =>
  (typeof n === 'number' && Number.isFinite(n) ? numero(Math.round(n * 100) / 10000, 'porcentaje') : null);

export const entero = (n: number | null | undefined): Celda => numero(n, 'entero');

/** El día (y la hora, si la lleva) de un texto `AAAA-MM-DD` o `AAAA-MM-DD HH:MM`, si existe de verdad. */
function partesDeFecha(v: string): { dia: string; hora: string } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?$/.exec(v);
  if (!m) return null;
  const [a, mes, d] = [+m[1], +m[2], +m[3]];
  // «2026-02-31» no es un día: no se convierte en el 3 de marzo
  const u = new Date(Date.UTC(a, mes - 1, d));
  if (u.getUTCFullYear() !== a || u.getUTCMonth() !== mes - 1 || u.getUTCDate() !== d) return null;
  if (m[4] !== undefined && (+m[4] > 23 || +m[5] > 59)) return null;
  return { dia: v.slice(0, 10), hora: m[4] !== undefined ? `${m[4]}:${m[5]}` : '' };
}

export function fecha(iso: string | null | undefined): Celda {
  const dia = (iso ?? '').slice(0, 10);
  return partesDeFecha(dia) ? { t: 'fecha', v: dia } : null;
}

/** Un día con su hora, en la hora del dispositivo (la que enseña la app). */
export function fechaHora(d: Date | string | null | undefined): Celda {
  if (!d) return null;
  const x = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(x.getTime())) return null;
  const dos = (n: number) => String(n).padStart(2, '0');
  return { t: 'fecha', v: `${x.getFullYear()}-${dos(x.getMonth() + 1)}-${dos(x.getDate())} ${dos(x.getHours())}:${dos(x.getMinutes())}` };
}

/** El número de serie de un día en las hojas de cálculo (días desde el 30-12-1899): así se guarda una fecha. */
export function serialDeFecha(v: string): number {
  const dia = Date.UTC(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)) / 86400000 + 25569;
  const p = partesDeFecha(v);
  if (!p?.hora) return dia;
  return dia + (+p.hora.slice(0, 2) * 60 + +p.hora.slice(3, 5)) / 1440;
}

/* ── Nombres ── */

/** Los caracteres de control (saltos de línea, tabuladores…) pasan a ser espacios. */
const sinControl = (s: string) => Array.from(s, c => (c.charCodeAt(0) < 32 ? ' ' : c)).join('');

/**
 * Un nombre de hoja que Excel admite: sin `: \ / ? * [ ]`, de 31 caracteres como mucho y distinto de los que ya hay
 * (sin distinguir mayúsculas, como Excel). El apóstrofo recto pasa a ser tipográfico: en las referencias a la hoja
 * (el filtro, lo que se repite al imprimir) va entre apóstrofos, y uno dentro las rompería.
 */
export function nombreDeHoja(nombre: string, usados: readonly string[] = []): string {
  const limpio = sinControl(nombre).replace(/[:\\/?*[\]]/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^'+|'+$/g, '').trim().replace(/'/g, '’');
  const base = (Array.from(limpio || 'Hoja').slice(0, 31).join('')).trim();
  const ocupados = new Set(usados.map(u => u.toLowerCase()));
  if (!ocupados.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) {
    const cola = ` (${n})`;
    const otro = Array.from(base).slice(0, 31 - cola.length).join('').trim() + cola;
    if (!ocupados.has(otro.toLowerCase())) return otro;
  }
}

/** El nombre de un archivo .xlsx sin caracteres que algún sistema no admite (pasan a ser espacios). */
export function nombreDeArchivo(base: string): string {
  const limpio = sinControl(base)
    .replace(/\.xlsx$/i, '')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[.\s-]+|[.\s]+$/g, '');
  // Sin partir un carácter (un emoji) por la mitad
  const corto = Array.from(limpio).slice(0, 120).join('').trim();
  return `${corto || 'aulapro'}.xlsx`;
}

/* ── Anchos ── */

/** Cuántos caracteres ocupa una celda al verse. */
function largo(c: Celda): number {
  if (!c) return 0;
  if (c.t === 'fecha') return c.v.length > 10 ? 16 : 10;
  if (c.t === 'numero') return c.f === 'porcentaje' ? 7 : c.f === 'entero' ? String(Math.round(c.v)).length + 1 : c.f ? 5 : String(c.v).length;
  // Un texto de varias líneas mide su línea más larga
  return Math.max(...c.v.split('\n').map(l => Array.from(l).length));
}

/** Lo más ancha que puede ser la primera columna (la de los nombres), para que en un móvil quede sitio a las notas. */
export const ANCHO_NOMBRES = 30;

/** El ancho de cada columna, en caracteres, para que se lea sin cortar los nombres (con un tope). */
export function anchosDe(hoja: Hoja): number[] {
  const columnas = Math.max(0, ...hoja.filas.map(f => f.length));
  const desde = hoja.medir?.desde ?? 0;
  const hasta = hoja.medir?.hasta ?? hoja.filas.length - 1;
  const out: number[] = [];
  for (let c = 0; c < columnas; c++) {
    let max = 0;
    hoja.filas.forEach((fila, r) => {
      const celda = fila[c] ?? null;
      // Fuera de la tabla cuentan las fechas y los números (una fecha que no cabe sale como «###») y los textos que
      // tienen algo a su derecha: un texto solo se desborda sobre celdas vacías. Los demás textos largos de arriba y
      // de abajo (una nota, una leyenda) se desbordan y no ensanchan la columna.
      const cuenta = (r >= desde && r <= hasta) || (celda && (celda.t !== 'texto' || (fila[c + 1] ?? null) !== null));
      if (cuenta) max = Math.max(max, largo(celda));
    });
    // La primera columna (nombres y etiquetas) nunca es estrecha ni pasa de `ANCHO_NOMBRES`; ninguna pasa de 45
    out.push(c === 0 ? Math.min(ANCHO_NOMBRES, Math.max(16, max + 2)) : Math.min(45, Math.max(8, max + 2)));
  }
  return out;
}

/* ── SheetJS ── */

/**
 * Los formatos de número de cada tipo. `m/d/yy` y `m/d/yy h:mm` son la fecha corta (14) y la fecha con hora (22) de
 * serie, que cada programa enseña en su idioma.
 */
const FORMATO: Record<FormatoNumero, string> = {
  nota: '0.0', nota1: '0.0', porcentaje: '0.0%', entero: '0',
};
const FORMATO_FECHA = 'm/d/yy';
const FORMATO_FECHA_HORA = 'm/d/yy h:mm';

/** Lo que necesitamos de SheetJS, para poder pasarle el módulo de verdad en las pruebas. */
interface SheetJS {
  utils: {
    book_new: () => unknown;
    book_append_sheet: (wb: unknown, ws: unknown, nombre: string) => void;
    encode_cell: (c: { r: number; c: number }) => string;
    encode_range: (r: { s: { r: number; c: number }; e: { r: number; c: number } }) => string;
  };
  write: (wb: unknown, opts: Record<string, unknown>) => ArrayBuffer | Uint8Array;
  CFB: {
    read: (d: Uint8Array, o: Record<string, unknown>) => unknown;
    find: (cfb: unknown, ruta: string) => { content: Uint8Array | number[] } | null;
    write: (cfb: unknown, o: Record<string, unknown>) => ArrayBuffer | Uint8Array | number[];
  };
}

/** Una celda del modelo como celda de SheetJS. Un texto es siempre texto (`s`), nunca una fórmula. */
export function celdaSheetJS(c: Celda): Record<string, unknown> | null {
  if (!c) return null;
  if (c.t === 'texto') return { t: 's', v: c.v };
  if (c.t === 'fecha') return { t: 'n', v: serialDeFecha(c.v), z: c.v.length > 10 ? FORMATO_FECHA_HORA : FORMATO_FECHA };
  return c.f ? { t: 'n', v: c.v, z: FORMATO[c.f] } : { t: 'n', v: c.v };
}

/** Una hoja del modelo como hoja de SheetJS: celdas, rango y anchos (el filtro se escribe después, en el XML). */
export function hojaSheetJS(X: Pick<SheetJS, 'utils'>, hoja: Hoja): Record<string, unknown> {
  const ws: Record<string, unknown> = {};
  let maxR = 0, maxC = 0;
  hoja.filas.forEach((fila, r) => fila.forEach((c, k) => {
    const celda = celdaSheetJS(c);
    if (!celda) return;
    ws[X.utils.encode_cell({ r, c: k })] = celda;
    maxR = Math.max(maxR, r);
    maxC = Math.max(maxC, k);
  }));
  ws['!ref'] = X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: maxR, c: maxC } });
  ws['!cols'] = anchosDe(hoja).map(wch => ({ wch }));
  const f = filtroDe(hoja);
  if (f) ws['!autofilter'] = { ref: X.utils.encode_range({ s: { r: f.fila, c: 0 }, e: { r: f.hasta, c: f.columnas - 1 } }) };
  return ws;
}

const filtroDe = (hoja: Hoja) => (hoja.filtro && hoja.filtro.hasta > hoja.filtro.fila && hoja.filtro.columnas > 0 ? hoja.filtro : null);

/** La letra de una columna (0 = A, 26 = AA). */
function letra(c: number): string {
  let s = '';
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

/**
 * La vista de una hoja con sus filas y columnas fijas. SheetJS de la comunidad no las escribe, así que se añade al
 * XML de la hoja el panel congelado que Excel, LibreOffice y Google Sheets entienden.
 */
export function conPanelFijo(xml: string, fijar: { filas: number; columnas: number }): string {
  const { filas, columnas } = fijar;
  if (filas <= 0 && columnas <= 0) return xml;
  const activo = filas > 0 && columnas > 0 ? 'bottomRight' : filas > 0 ? 'bottomLeft' : 'topRight';
  const arriba = `${letra(columnas)}${filas + 1}`;
  const panel = `<pane${columnas > 0 ? ` xSplit="${columnas}"` : ''}${filas > 0 ? ` ySplit="${filas}"` : ''}`
    + ` topLeftCell="${arriba}" activePane="${activo}" state="frozen"/><selection pane="${activo}" activeCell="${arriba}" sqref="${arriba}"/>`;
  return xml.replace(/<sheetView([^>]*?)\/>/, `<sheetView$1>${panel}</sheetView>`);
}

/**
 * Cómo se imprime: apaisado y con todas las columnas en el ancho de la hoja (las páginas que hagan falta hacia
 * abajo). SheetJS no lo escribe: se añade al XML en el sitio que pide el formato (antes de `ignoredErrors`).
 */
export function conImpresion(xml: string): string {
  let out = xml;
  if (/<sheetPr\b[^>]*\/>/.test(out)) out = out.replace(/<sheetPr\b([^>]*)\/>/, '<sheetPr$1><pageSetUpPr fitToPage="1"/></sheetPr>');
  else if (/<sheetPr\b/.test(out)) out = out.replace('</sheetPr>', '<pageSetUpPr fitToPage="1"/></sheetPr>');
  else out = out.replace(/(<worksheet\b[^>]*>)/, '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
  if (/<pageSetup\b/.test(out)) return out;
  const pagina = (/<pageMargins\b/.test(out) ? '' : '<pageMargins left="0.4" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>')
    + '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>';
  const despues = /<(headerFooter|rowBreaks|colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b|<\/worksheet>/.exec(out);
  if (!despues) return out;
  if (/<pageMargins\b[^>]*\/>/.test(out)) return out.replace(/(<pageMargins\b[^>]*\/>)/, `$1${pagina}`);
  return out.slice(0, despues.index) + pagina + out.slice(despues.index);
}

const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Los nombres definidos del libro: el filtro de cada hoja (`_xlnm._FilterDatabase`, con referencia absoluta y oculto,
 * como lo escribe Excel: con la relativa que escribe SheetJS, LibreOffice no enseña los botones del filtro) y lo que
 * se repite en cada página al imprimir (la cabecera y la columna de los nombres).
 */
export function nombresDefinidos(hojas: readonly { nombre: string; hoja: Hoja }[]): string {
  const ref = (nombre: string) => `'${nombre.replace(/'/g, "''")}'`;
  const nombres: string[] = [];
  hojas.forEach(({ nombre, hoja }, k) => {
    const f = filtroDe(hoja);
    if (f) {
      nombres.push(`<definedName name="_xlnm._FilterDatabase" localSheetId="${k}" hidden="1">`
        + `${xmlEsc(ref(nombre))}!$A$${f.fila + 1}:$${letra(f.columnas - 1)}$${f.hasta + 1}</definedName>`);
    }
    const fijar = hoja.fijar;
    if (fijar && (fijar.filas > 0 || fijar.columnas > 0)) {
      const partes = [
        ...(fijar.columnas > 0 ? [`${ref(nombre)}!$A:$${letra(fijar.columnas - 1)}`] : []),
        ...(fijar.filas > 0 ? [`${ref(nombre)}!$1:$${fijar.filas}`] : []),
      ];
      nombres.push(`<definedName name="_xlnm.Print_Titles" localSheetId="${k}">${xmlEsc(partes.join(','))}</definedName>`);
    }
  });
  return nombres.length ? `<definedNames>${nombres.join('')}</definedNames>` : '';
}

/** El libro con sus nombres definidos en lugar de los que escribe SheetJS. */
export function conNombresDefinidos(xml: string, definidos: string): string {
  const sin = xml.replace(/<definedNames>[\s\S]*?<\/definedNames>/, '').replace(/<definedNames\/>/, '');
  return definidos ? sin.replace('</sheets>', `</sheets>${definidos}`) : sin;
}

/**
 * Los formatos de número propios con número 164 o más, como los escribe Excel. SheetJS copia además un formato
 * chino que no usa ninguna celda (el 56) y numera los propios desde el 60, en la franja que Excel reserva a formatos
 * de Asia oriental: con Excel en esos idiomas se verían de otra manera.
 */
export function conFormatosPropios(xml: string): string {
  const sin56 = xml.replace(/<numFmt numFmtId="56" [^>]*\/>/, '');
  const propios = [...sin56.matchAll(/<numFmt numFmtId="(\d+)"/g)].map(m => +m[1]).filter(id => id < 164);
  const nuevo = new Map(propios.map((id, k) => [id, 164 + k]));
  const out = sin56.replace(/numFmtId="(\d+)"/g, (m, id: string) => (nuevo.has(+id) ? `numFmtId="${nuevo.get(+id)}"` : m));
  const cuantos = [...out.matchAll(/<numFmt /g)].length;
  if (cuantos === 0) return out.replace(/<numFmts count="\d+">\s*<\/numFmts>/, '');
  return out.replace(/<numFmts count="\d+">/, `<numFmts count="${cuantos}">`);
}

/** El libro en bytes .xlsx, con el módulo de SheetJS que se le pase. */
export function libroXlsx(X: SheetJS, libro: Libro): Uint8Array {
  const wb = X.utils.book_new();
  const usados: string[] = [];
  const hojas: { nombre: string; hoja: Hoja }[] = [];
  for (const hoja of libro.hojas) {
    const nombre = nombreDeHoja(hoja.nombre, usados);
    usados.push(nombre);
    hojas.push({ nombre, hoja });
    X.utils.book_append_sheet(wb, hojaSheetJS(X, hoja), nombre);
  }
  // Textos compartidos: cada texto es una cadena (`t="s"`), nunca una fórmula
  const bytes = new Uint8Array(X.write(wb, { type: 'array', bookType: 'xlsx', bookSST: true, compression: true }) as ArrayBuffer);
  // Lo que SheetJS de la comunidad no escribe (o escribe de una forma que no todos leen) se arregla en el XML
  const zip = X.CFB.read(bytes, { type: 'array' });
  const cambiar = (ruta: string, fn: (xml: string) => string) => {
    const parte = X.CFB.find(zip, ruta);
    if (!parte) return;
    parte.content = new TextEncoder().encode(fn(new TextDecoder().decode(new Uint8Array(parte.content))));
  };
  cambiar('/xl/workbook.xml', xml => conNombresDefinidos(xml, nombresDefinidos(hojas)));
  cambiar('/xl/styles.xml', conFormatosPropios);
  hojas.forEach(({ hoja }, k) => cambiar(`/xl/worksheets/sheet${k + 1}.xml`, xml => conImpresion(hoja.fijar ? conPanelFijo(xml, hoja.fijar) : xml)));
  return new Uint8Array(X.CFB.write(zip, { fileType: 'zip', type: 'array', compression: true }) as ArrayBuffer);
}

export const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Descarga el libro como .xlsx en su carpeta (Documentos › AulaPro › … en Android). SheetJS se carga aquí, no antes. */
export async function descargarLibro(libro: Libro, archivo: string, carpeta?: string): Promise<void> {
  const X = await import('xlsx');
  const bytes = libroXlsx(X as unknown as SheetJS, libro);
  await downloadFile(new Blob([bytes as BlobPart], { type: TIPO_XLSX }), nombreDeArchivo(archivo), carpeta);
}

/* ── Piezas comunes de las hojas de la app ── */

/** Una fila de datos de arriba: pares de etiqueta y valor (o valores), uno detrás de otro. */
export function filaDeDato(etiqueta: string, ...valores: Celda[]): Fila {
  return [texto(etiqueta), ...valores];
}

const esNumero = (x: Celda | undefined): x is { t: 'numero'; v: number; f?: FormatoNumero } => !!x && x.t === 'numero';

/** La media de los números de una columna (`null` si no hay ninguno): la «Media del grupo» de las tablas. */
export function mediaDeColumna(filas: readonly Fila[], columna: number): number | null {
  const v = filas.map(f => f[columna]).filter(esNumero).map(c => c.v);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/**
 * La fila «Media del grupo» de una tabla de notas: la media de cada columna con números, hecha con los valores que
 * guarda la hoja (las notas calculadas, sin redondear, como la hace el cuaderno; las oficiales, ya a un decimal,
 * como la hace el acta) y enseñada con un decimal. Las columnas antes de `desde`, y las que no están en `solo` si se
 * pasa, van vacías. Los porcentajes, como porcentaje.
 */
export function filaDeMedias(etiqueta: string, datos: readonly Fila[], columnas: number, desde: number, solo?: readonly number[]): Fila {
  const fila: Fila = [texto(etiqueta)];
  for (let c = 1; c < columnas; c++) {
    if (c < desde || (solo && !solo.includes(c))) { fila.push(null); continue; }
    const formato = datos.map(f => f[c]).find(esNumero)?.f;
    const m = mediaDeColumna(datos, c);
    fila.push(formato === 'porcentaje' ? numero(m === null ? null : Math.round(m * 10000) / 10000, 'porcentaje')
      : formato === 'nota1' ? nota1(m) : nota(m));
  }
  return fila;
}
