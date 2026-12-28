/**
 * Servicio de IA (Google Gemini).
 *
 * La clave API la introduce el usuario en «Configuración» y se guarda en este
 * equipo: cifrada por el sistema en la aplicación de escritorio, en
 * localStorage en el navegador. Si un modelo no está disponible o se agota su cuota,
 * se prueba automáticamente con el siguiente de la lista.
 */

import { ocupar } from '../lib/ocupado';
import { abrirClaveIA, apuntarVerificacion, claveCambiada } from '../lib/claveIA';
import { codigosDePeticion, currentPseudonymizer, privacyInstruction, type Pseudonymizer } from './privacy';

/** Los correos electrónicos nunca le hacen falta a la IA: se quitan de todo lo que se envía. */
const CORREO = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const sinCorreos = (p: Pseudonymizer): Pseudonymizer => ({ ...p, mask: t => p.mask(t)?.replace(CORREO, '[correo]') });

const KEY_STORAGE = 'aulapro_gemini_key';

/**
 * El modelo bueno: el más capaz de la familia Flash. En el plan gratuito de
 * Google solo da para unas 20 peticiones al día (septiembre de 2026), así que
 * se reserva para lo que de verdad lo nota —situaciones de aprendizaje,
 * fichas, informes, rúbricas—; ver `modelsFor`.
 */
export const MAIN_MODEL = 'gemini-3.8-flash';

/**
 * Los ligeros: unas 500 peticiones al día gratis y bastante buenos para el
 * día a día (chat, transcribir un horario, retocar un ejercicio).
 */
const LITE_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] as const;

/**
 * Las situaciones de aprendizaje: Gemini Helium (28-12-2026, decisión del dueño; antes, Gemini 4 Hydrogen, al que
 * sucede). Comprobado ese día en la documentación de Google: estable, en el plan gratuito y en `generateContent`.
 * Si se queda sin cupo, no responde o corta la respuesta a medias, Hydrogen, después Gemini 3.8 Flash y, en último
 * lugar, Gemini 3.5 Flash-Lite. El resto de la app (rúbricas, fichas, informes…) sigue con `modelsFor`.
 */
export const SDA_MODEL = 'gemini-helium';
export const SDA_MODELS = [SDA_MODEL, 'gemini-4-hydrogen', MAIN_MODEL, 'gemini-3.5-flash-lite'] as const;

/**
 * El orden para una SdA si el docente elige modelo (16-11-2026, petición del dueño): el elegido primero y, si se le
 * acaba el cupo, los demás de `SDA_MODELS` en su orden. Uno que no esté en la lista no cuenta.
 */
export function modelosParaSda(elegido?: string | null): string[] {
  return elegido && (SDA_MODELS as readonly string[]).includes(elegido)
    ? [elegido, ...SDA_MODELS.filter(m => m !== elegido)]
    : [...SDA_MODELS];
}

/** «gemini-3.5-flash-lite» → «Gemini 3.5 Flash-Lite», para enseñarlo al docente. */
export function nombreModelo(id: string): string {
  return id.replace(/^gemini-/, 'Gemini ').replace(/-flash-lite$/, ' Flash-Lite')
    .replace(/[ -]([a-z])/g, (_, c: string) => ` ${c.toUpperCase()}`);
}

/**
 * Qué modelos probar, en orden. Las tareas grandes (razonamiento medio o alto,
 * o respuestas largas) empiezan por el modelo bueno; el resto, por los
 * ligeros, para no gastar su cupo diario en una pregunta del chat. Si el
 * primero no responde o se ha quedado sin cupo, se pasa al siguiente.
 */
export function modelsFor(options: Pick<GeminiOptions, 'thinkingLevel' | 'maxOutputTokens'> = {}): string[] {
  const heavy = options.thinkingLevel === 'high' || options.thinkingLevel === 'medium' || (options.maxOutputTokens ?? 0) >= 8192;
  return heavy
    ? [MAIN_MODEL, ...LITE_MODELS]
    : [...LITE_MODELS, MAIN_MODEL];
}

/* ── Idioma de las respuestas ── */

/**
 * Idioma de la interfaz. Muchas instrucciones a la IA están escritas en
 * castellano o en inglés; en catalán se añade una orden explícita para que
 * todo lo que redacta salga en catalán (ver `callGemini`).
 */
let outputLang: 'es' | 'en' | 'ca' = 'es';
export function setAiLanguage(lang: 'es' | 'en' | 'ca') {
  outputLang = lang;
}

const CATALAN_INSTRUCTION =
  '\n\nIDIOMA DE SALIDA: el docente usa la aplicación en CATALÁN. Todo el texto que redactes para ' +
  'personas (títulos, enunciados, explicaciones, informes, respuestas) debe estar en catalán correcto ' +
  '(català), aunque estas instrucciones estén en castellano. No traduzcas los nombres de campo ni los ' +
  'valores fijos de las listas del esquema JSON, ni los códigos de alumno como [ALU-3].';

/**
 * En castellano también hace falta decirlo: sin esta orden, Flash-Lite escribía
 * a menudo sin tildes ni eñes, o con «&aacute;» en lugar de «á», sobre todo con
 * una foto y con `responseSchema` (prueba con la IA real del 6-10-2026, misma
 * petición cinco veces: falló en tres sin esta orden y en ninguna con ella).
 */
const SPANISH_INSTRUCTION =
  '\n\nIDIOMA DE SALIDA: castellano de España. Todo el texto que redactes para personas (títulos, ' +
  'enunciados, explicaciones, informes, respuestas) va en castellano correcto, con todas sus tildes y eñes ' +
  '(por ejemplo, «balón», «pabellón», «niño»), nunca sin acentos ni con códigos como «&aacute;». No traduzcas ' +
  'los nombres de campo ni los valores fijos de las listas del esquema JSON, ni los códigos de alumno como [ALU-3].';

/* ── Cupo agotado: no volver a llamar a un modelo hasta que se renueve ── */

const COOLDOWN_KEY = 'aulapro_model_cooldown';

function readCooldowns(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(COOLDOWN_KEY) ?? '{}') as Record<string, number>; } catch { return {}; }
}

function writeCooldowns(c: Record<string, number>) {
  try { localStorage.setItem(COOLDOWN_KEY, JSON.stringify(c)); } catch { /* sin almacenamiento: solo dura esta sesión */ }
}

/**
 * El cupo diario de Google se renueva a medianoche de la hora del Pacífico:
 * las 9:00 en la España peninsular, en verano y en invierno (los dos cambian
 * de hora, salvo un par de semanas al año en que la diferencia es de una hora).
 */
export function nextDailyReset(now: Date = new Date()): number {
  const pacific = new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
  const offset = now.getTime() - pacific.getTime();
  const midnight = new Date(pacific);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() + offset;
}

/** Un 429 puede ser «demasiadas por minuto» o «se acabó el cupo de hoy». */
function markExhausted(model: string, apiMessage: string, now = Date.now()) {
  const daily = /per ?day|PerDay|daily/i.test(apiMessage);
  const c = readCooldowns();
  c[model] = daily ? nextDailyReset(new Date(now)) : now + 60_000;
  writeCooldowns(c);
}

/**
 * Los modelos que se quedaron callados (ver `ESPERA_RESPUESTA_MS`): durante
 * un rato no se les vuelve a llamar, para no hacer esperar otros 30 segundos
 * en cada petición. Solo en memoria: no es cupo gastado, y Configuración no
 * debe decir que «se han gastado las de hoy».
 */
const SIN_RESPUESTA_PAUSA_MS = 10 * 60_000;
const sinRespuesta = new Map<string, number>();

function isCoolingDown(model: string, now = Date.now()): boolean {
  const until = Math.max(readCooldowns()[model] ?? 0, sinRespuesta.get(model) ?? 0);
  return until > now;
}

/**
 * Si un modelo ya gastó su cupo de hoy, hasta cuándo (16-11-2026, petición del dueño: saber cuánto le queda a cada
 * modelo). Google no dice cuántas peticiones quedan: solo avisa con un 429 cuando se acaban, y el cupo es del
 * proyecto de la clave, no de este equipo. Así que esto es lo único cierto que se sabe aquí: «agotado hasta las 9:00»
 * desde que Google lo dijo en este dispositivo. Una pausa de un minuto (demasiadas por minuto) no cuenta.
 */
export function cupoAgotadoHasta(model: string, now = Date.now()): number | null {
  const until = readCooldowns()[model];
  return until && until > now + 60_000 ? until : null;
}

/** «09:00», en la hora del dispositivo: hasta cuándo está agotado un modelo. */
export const horaCorta = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** Para Configuración: si el modelo bueno ya gastó su cupo de hoy, hasta cuándo. */
export function mainModelPausedUntil(): number | null {
  return cupoAgotadoHasta(MAIN_MODEL);
}

/** Los modelos cuyo cupo de hoy se enseña al docente: los de la SdA (`SDA_MODELS`). */
export const MODELOS_CON_CUPO = SDA_MODELS;

/** Dónde ve el docente su uso y sus límites exactos (enlace de la documentación de Google, comprobado el 16-11-2026). */
export const AI_STUDIO_USO_URL = 'https://aistudio.google.com/rate-limit?timeRange=last-28-days';

/**
 * La clave, ya descifrada, en memoria. En la aplicación de escritorio vive
 * cifrada por el sistema operativo (electron/secrets.cjs) y se lee una vez al
 * arrancar con `initApiKey`; así `getApiKey` sigue siendo síncrona para las
 * pantallas. En el navegador no hay cifrado posible y se usa localStorage.
 */
let cachedKey: string | null = null;

const secretsBridge = () => (typeof window !== 'undefined' ? window.electronAPI?.secrets : undefined);

function readLocal(): string {
  try { return (localStorage.getItem(KEY_STORAGE) ?? '').trim(); } catch { return ''; }
}

function writeLocal(k: string) {
  try {
    if (k) localStorage.setItem(KEY_STORAGE, k);
    else localStorage.removeItem(KEY_STORAGE);
  } catch { /* almacenamiento no disponible */ }
}

/**
 * Carga la clave antes de pintar la aplicación. Si venía de una versión
 * anterior (en claro, en localStorage), la pasa al almacén cifrado y borra la
 * copia en claro.
 */
export async function initApiKey(): Promise<void> {
  const bridge = secretsBridge();
  if (!bridge) { cachedKey = readLocal(); return; }
  try {
    const stored = (await bridge.get('gemini')).trim();
    const legacy = readLocal();
    if (stored) {
      cachedKey = stored;
      if (legacy) writeLocal('');
    } else if (legacy) {
      cachedKey = legacy;
      if (await bridge.set('gemini', legacy)) writeLocal('');
    } else {
      cachedKey = '';
    }
  } catch {
    cachedKey = readLocal();
  }
}

export function getApiKey(): string {
  return cachedKey ?? readLocal();
}

export function setApiKey(key: string) {
  const k = key.trim();
  cachedKey = k;
  // Las pantallas abiertas se enteran (`lib/claveIA.ts`): su botón de generar se activa sin perder lo escrito
  claveCambiada();
  const bridge = secretsBridge();
  if (!bridge) { writeLocal(k); return; }
  // Cifrada si el sistema lo permite; si no, como hasta ahora.
  bridge.set('gemini', k)
    .then(ok => writeLocal(ok ? '' : k))
    .catch(() => writeLocal(k));
}

export function hasApiKey(): boolean {
  return getApiKey().length > 0;
}

export interface InlineFile {
  name: string;
  mimeType: string;
  base64: string;
}

/**
 * Un turno de conversación ya cerrado. Se manda entero en cada pregunta
 * nueva: la API de Gemini no guarda nada entre llamadas, así que la «memoria»
 * del chat consiste literalmente en volver a enviarle lo anterior.
 */
export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface GeminiCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  /** Recibe un mensaje de error legible para mostrar al usuario. */
  onError?: (message: string) => void;
  /** El modelo que ha contestado (16-11-2026: el docente ve con cuál se creó una SdA). */
  onModel?: (model: string) => void;
}

/** El estado que devuelve `callModel` cuando el modelo no ha respondido a tiempo (ver `ESPERA_RESPUESTA_MS`). */
const SIN_RESPUESTA = -1;

/**
 * Algunos proyectos gratuitos piden comprobar con el móvil que hay una persona detrás: Google contesta 403 a todos los
 * modelos, con la página donde se hace. Aquí se saca esa página, y solo si es la de AI Studio.
 */
export function paginaDeVerificacion(apiMessage: string): string | null {
  const url = /https:\/\/aistudio\.google\.com\/verify\?project=[\w-]+/.exec(apiMessage)?.[0];
  return url ?? (/must be verified|VERIFICATION_REQUIRED/i.test(apiMessage) ? 'https://aistudio.google.com/projects' : null);
}

function friendlyError(status: number, apiMessage: string): string {
  if (status === 403 && paginaDeVerificacion(apiMessage)) return 'Google pide verificar tu cuenta una vez, con el móvil, antes de usar la IA gratuita. Sigue los pasos de la ventana que se ha abierto.';
  if (status === 401 || (status === 400 && /api key/i.test(apiMessage))) return 'La clave API no es válida. Revísala en Configuración.';
  if (status === 403) return 'La clave API no tiene permiso para usar Gemini. Genera una nueva en Google AI Studio.';
  if (status === 429) {
    return /per ?day|PerDay|daily/i.test(apiMessage)
      ? 'Se ha agotado el cupo gratuito de hoy de la IA de Google. Se renueva cada día a las 9:00.'
      : 'Se ha alcanzado el límite gratuito de peticiones. Espera un minuto y vuelve a intentarlo.';
  }
  if (status >= 500 || status === SIN_RESPUESTA) return 'El servicio de Google no responde ahora mismo. Inténtalo en unos minutos.';
  return apiMessage || `Error ${status} al llamar a la IA.`;
}

/**
 * Cuánto razona el modelo antes de responder. Lo entienden todos desde Gemini 3;
 * a un modelo 1.x o 2.x no se le manda (ver `callModel`).
 */
export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

/**
 * Nivel por defecto. Se pone explícitamente en vez de dejar el de fábrica
 * porque el de `gemini-3.5-flash-lite` es `minimal`, que se queda corto en
 * cuanto hay que razonar un poco; `low` cuesta apenas nada más.
 */
const DEFAULT_THINKING: ThinkingLevel = 'low';
const DE_FABRICA_ALTO: ReadonlySet<string> = new Set([SDA_MODEL, 'gemini-4-hydrogen']);

/**
 * `thinking_level` es de Gemini 3 en adelante (Helium no lleva número en el nombre); los 1.x y 2.x usan otro
 * mecanismo. Sin él, Helium y Hydrogen razonarían en `high`, su nivel por defecto: más lento y con más gasto de cupo
 * que el `medium` que pide la SdA.
 */
export function supportsThinkingLevel(model: string): boolean {
  return /^gemini-(?![12]\.)/.test(model);
}

/** Ajustes opcionales de una llamada. Sin ellos, todo sigue como siempre. */
export interface GeminiOptions {
  /** Modelos a probar en orden. Por defecto, los que elige `modelsFor`. */
  models?: readonly string[];
  /**
   * Tope de la respuesta. El de por defecto vale para lo que escribe la IA en
   * casi toda la aplicación, pero una situación de aprendizaje entera no cabe:
   * se cortaría a media frase y el JSON llegaría roto.
   */
  maxOutputTokens?: number;
  /**
   * Forma exacta del JSON que debe devolver. Es mucho más fiable que pedirlo
   * por escrito en el prompt y confiar en que lo respete.
   */
  responseSchema?: object;
  /**
   * 0-2, cuánto varía la respuesta entre llamadas idénticas. Sin especificar,
   * la API usa su propio valor por defecto (en torno a 1). Subirlo un poco
   * ayuda cuando la salida tiende a repetirse (p. ej. las mismas medidas de
   * siempre en las figuras geométricas de las fichas): con `responseSchema`
   * puesto, el modelo ya tiende a converger en respuestas "típicas" incluso
   * a temperatura normal.
   */
  temperature?: number;
  /**
   * Turnos anteriores de la conversación, del más antiguo al más reciente.
   * Sin esto cada pregunta llega como si fuera la primera y no se puede
   * repreguntar («¿y para 2ºB?»), que es justo lo que se espera de un chat.
   */
  history?: readonly ChatTurn[];
  /**
   * Cuánto debe razonar antes de responder. Por defecto `low`, que vale para
   * generar una ficha o transcribir un horario. Las tareas que cruzan datos de
   * verdad —informes, rúbricas, dianas, el asistente del cuaderno— piden
   * `high`: tardan más, pero es donde se nota el razonamiento pedagógico.
   */
  thinkingLevel?: ThinkingLevel;
}

const DEFAULT_MAX_TOKENS = 4096;

/**
 * Lo que se espera a que un modelo empiece a responder, o a que siga
 * cuando ya ha empezado. Pasados 30 segundos sin recibir nada se pasa al
 * siguiente de la lista (decisión del dueño, 7-10-2026): ese día Gemini 3.8
 * Flash no contestaba ni a «di hola» y las fichas se quedaban en «Creando…»
 * para siempre, mientras Flash-Lite respondía en un segundo.
 *
 * Por eso la respuesta se pide por partes (`streamGenerateContent`): una
 * ficha larga puede tardar más de 30 segundos en total con el modelo bien, y
 * lo que se vigila es que vaya llegando, no cuánto tarda entera.
 */
export const ESPERA_RESPUESTA_MS = 30_000;

/**
 * El texto de una respuesta por partes (`alt=sse`): cada evento es una línea
 * «data: {…}» con un trozo. Se juntan los trozos de texto, sin los
 * razonamientos (`thought`), que no son la respuesta.
 */
export function textoDeSse(raw: string): { text: string; fin?: string } | { status: number; message: string } {
  let text = '';
  let fin: string | undefined;
  for (const linea of raw.split(/\r?\n/)) {
    if (!linea.startsWith('data:')) continue;
    let evento: { candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[]; error?: { code?: number; message?: string } };
    try { evento = JSON.parse(linea.slice(5)); } catch { continue; }
    if (evento.error) return { status: evento.error.code ?? 500, message: evento.error.message ?? '' };
    for (const p of evento.candidates?.[0]?.content?.parts ?? []) if (!p.thought) text += p.text ?? '';
    fin = evento.candidates?.[0]?.finishReason ?? fin;
  }
  return { text, ...(fin ? { fin } : {}) };
}

/** Lee el cuerpo entero; `vivo` se llama cada vez que llega algo. */
async function leerCuerpo(res: Response, vivo: () => void): Promise<string> {
  if (!res.body) return res.text();
  const lector = res.body.getReader();
  const decoder = new TextDecoder();
  let raw = '';
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    vivo();
    raw += decoder.decode(value, { stream: true });
  }
  return raw + decoder.decode();
}

async function callModel(
  model: string,
  key: string,
  systemPrompt: string,
  userParts: object[],
  options: GeminiOptions = {},
  /**
   * Reintento sin tocar el razonamiento. No basta con quitar `thinkingLevel`
   * de las opciones: entonces se aplicaría el valor por defecto y el campo
   * seguiría viajando, que es justo lo que el reintento quiere evitar.
   */
  omitirRazonamiento = false,
): Promise<{ text: string; cortada?: boolean } | { status: number; message: string }> {
  const contents = [
    ...(options.history ?? []).map(turn => ({ role: turn.role, parts: [{ text: turn.text }] })),
    { role: 'user', parts: userParts },
  ];

  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: options.maxOutputTokens ?? DEFAULT_MAX_TOKENS,
  };
  if (options.temperature !== undefined) generationConfig.temperature = options.temperature;
  // Dentro de `thinkingConfig`: suelto en `generationConfig`, la API responde
  // 400 «Unknown name thinkingLevel» (comprobado el 6-10-2026 con 3.8 Flash y
  // 3.5 Flash-Lite) y cada llamada acababa en el reintento sin razonamiento.
  // `minimal` solo lo aceptan los Flash-Lite; a los demás se les pide `low`.
  if (!omitirRazonamiento && supportsThinkingLevel(model)) {
    // Helium y Hydrogen, en `medium` si no se pide otro (decisión del dueño, 16-11-2026): su nivel de fábrica es `high`
    const nivel = options.thinkingLevel ?? (DE_FABRICA_ALTO.has(model) ? 'medium' : DEFAULT_THINKING);
    generationConfig.thinkingConfig = { thinkingLevel: nivel === 'minimal' && !/lite/.test(model) ? 'low' : nivel };
  }
  if (options.responseSchema) {
    generationConfig.responseMimeType = 'application/json';
    generationConfig.responseSchema = options.responseSchema;
  }

  // Si en `ESPERA_RESPUESTA_MS` no llega nada, se corta y se prueba otro modelo
  const control = new AbortController();
  let reloj = setTimeout(() => control.abort(), ESPERA_RESPUESTA_MS);
  const vivo = () => {
    clearTimeout(reloj);
    reloj = setTimeout(() => control.abort(), ESPERA_RESPUESTA_MS);
  };
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig,
        }),
        signal: control.signal,
      },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
      return { status: res.status, message: err?.error?.message ?? '' };
    }

    // Todos los trozos y todas sus partes: una respuesta larga llega
    // repartida y se quedaría a medias si se leyera solo una.
    const r = textoDeSse(await leerCuerpo(res, vivo));
    if ('status' in r) return r;
    const text = r.text.trim();
    if (!text) return { status: 0, message: 'La IA devolvió una respuesta vacía.' };
    const limpio = fixStrayEscapes(text);
    // Cortada a medias (sin sitio, o la conexión se fue): un JSON que no se cierra no le sirve a nadie
    const cortada = !!options.responseSchema && r.fin !== 'STOP' && /^[[{]/.test(limpio) && parseGeminiJson(limpio) === null;
    return cortada ? { text: limpio, cortada } : { text: limpio };
  } catch (e) {
    if (control.signal.aborted) return { status: SIN_RESPUESTA, message: '' };
    throw e;
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Un texto en castellano o en catalán de unas 500 letras tiene casi siempre
 * alguna tilde, eñe o ce trencada; si no tiene ninguna, es que la IA las ha
 * quitado. Los textos cortos no cuentan: «Mates, 3º A» no tiene por qué.
 */
export function pareceSinTildes(text: string): boolean {
  const letras = text.match(/\p{L}/gu)?.length ?? 0;
  return letras >= 500 && !/[áéíóúñàèòçüïÁÉÍÓÚÑÀÈÒÇÜÏ]/.test(text);
}

/** Las letras que la IA a veces escribe como entidad HTML («&aacute;»): castellano, catalán y signos de apertura. */
const ENTIDADES: Record<string, string> = {
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
  agrave: 'à', egrave: 'è', ograve: 'ò', Agrave: 'À', Egrave: 'È', Ograve: 'Ò', ntilde: 'ñ', Ntilde: 'Ñ', ccedil: 'ç', Ccedil: 'Ç',
  uuml: 'ü', Uuml: 'Ü', iuml: 'ï', Iuml: 'Ï', middot: '·', iexcl: '¡', iquest: '¿', ordf: 'ª', ordm: 'º',
};

/**
 * A veces el modelo devuelve alguna letra acentuada como «%u00e1» en vez de
 * «á»: una secuencia de escape que nadie pidió, que no es válida en ningún
 * sitio del JSON (así que `JSON.parse` la deja pasar tal cual, como texto
 * suelto) y que se nota sobre todo con `responseSchema` en peticiones largas.
 * Se repara aquí, en el único punto por el que pasa todo el texto que
 * devuelve la IA, en vez de en cada pantalla que luego lo muestra. Lo mismo
 * con las letras escritas como entidad HTML («&aacute;», «&#225;»): solo las
 * letras y signos de arriba, nunca «&lt;» ni «&amp;», que en una ficha en HTML
 * pueden ser lo que se quiere.
 */
export function fixStrayEscapes(text: string): string {
  return text
    .replace(/%u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&([A-Za-z]+);/g, (m, nombre: string) => ENTIDADES[nombre] ?? m)
    .replace(/&#(x[0-9a-fA-F]+|\d+);/g, (m, n: string) => {
      const c = n[0] === 'x' ? parseInt(n.slice(1), 16) : Number(n);
      return Object.values(ENTIDADES).includes(String.fromCharCode(c)) ? String.fromCharCode(c) : m;
    });
}

/**
 * Llama a Gemini probando los modelos en orden hasta que uno responda.
 * Devuelve el texto de la respuesta, o null si falló (el mensaje de error
 * legible llega por callbacks.onError).
 */
export async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  files: InlineFile[] = [],
  callbacks: GeminiCallbacks = {},
  options: GeminiOptions = {},
): Promise<string | null> {
  callbacks.onStart?.();
  // Mientras hay una petición viva no se recarga la app para poner una versión nueva (lib/ocupado.ts)
  const soltar = ocupar('ia');
  try {
    const key = getApiKey();
    if (!key) {
      // Sin clave no se manda al docente a Configuración (saldría de lo que tiene a medias): se abre la ventana
      // de la clave encima de la pantalla en curso, también desde las que no apagan su botón de IA sin clave.
      abrirClaveIA();
      callbacks.onError?.('Para usar la IA hace falta la clave gratuita de Google. Ponla en la ventana que se ha abierto, sin salir de esta pantalla.');
      return null;
    }

    // Ningún nombre del alumnado sale del equipo, y cada petición lleva códigos nuevos al azar
    // (no se puede juntar lo de un mismo alumno de una petición a otra): ver services/privacy.ts.
    const privacy = sinCorreos(codigosDePeticion(currentPseudonymizer()));
    const maskedUser = privacy.mask(userPrompt);
    const maskedHistory = options.history?.map(turn => ({ ...turn, text: privacy.mask(turn.text) }));
    let maskedSystem = privacy.mask(systemPrompt);
    if ([maskedSystem, maskedUser, ...(maskedHistory ?? []).map(h => h.text)].some(t => privacy.hasCodes(t))) {
      maskedSystem += privacyInstruction();
    }
    if (outputLang === 'ca') maskedSystem += CATALAN_INSTRUCTION;
    else if (outputLang === 'es') maskedSystem += SPANISH_INSTRUCTION;
    const callOptions: GeminiOptions = maskedHistory ? { ...options, history: maskedHistory } : options;

    const userParts: object[] = [{ text: maskedUser }];
    files.forEach(f => {
      if (f?.base64 && f?.mimeType) {
        userParts.push({ inline_data: { mime_type: f.mimeType, data: f.base64 } });
      }
    });

    let lastError = '';
    /** La primera respuesta cortada: si nadie la termina, es lo que hay. */
    let aMedias: { text: string; model: string } | null = null;
    const order = options.models ?? modelsFor(options);
    // Los que se quedaron sin cupo se saltan; si todos lo están, se prueban igualmente
    const ready = order.filter(m => !isCoolingDown(m));
    for (const model of ready.length ? ready : order) {
      try {
        let result = await callModel(model, key, maskedSystem, userParts, callOptions);

        /**
         * Si el modelo rechaza el nivel de razonamiento —porque no acepta ese
         * valor concreto, o porque Google renombra el campo algún día— se
         * reintenta sin él antes que dejar al docente sin IA. Un 400 corta la
         * cascada entera (ver abajo), así que sin este reintento un detalle de
         * la API tumbaría todas las funciones de golpe.
         */
        if ('status' in result && result.status === 400 && /thinking/i.test(result.message)) {
          result = await callModel(model, key, maskedSystem, userParts, callOptions, true);
        }

        // Una respuesta larga en castellano o en catalán sin una sola tilde viene
        // estropeada (Flash-Lite, a veces, aun con la orden de idioma): se pide
        // otra vez, una sola, y se queda la que las tenga.
        if ('text' in result && outputLang !== 'en' && pareceSinTildes(result.text)) {
          const otra = await callModel(model, key, maskedSystem, userParts, callOptions);
          if ('text' in otra && !pareceSinTildes(otra.text)) result = otra;
        }

        if ('text' in result) {
          // Cortada a medias: el siguiente de la lista la hace entera
          if (result.cortada) { aMedias ??= { text: result.text, model }; continue; }
          apuntarVerificacion(null);
          callbacks.onModel?.(model);
          return privacy.unmask(result.text);
        }

        lastError = friendlyError(result.status, result.message);
        if (result.status === 429) markExhausted(model, result.message);
        // Callado: el siguiente de la lista, y un rato sin volver a este
        if (result.status === SIN_RESPUESTA) sinRespuesta.set(model, Date.now() + SIN_RESPUESTA_PAUSA_MS);
        // Sin verificar, el proyecto no puede usar ningún modelo: no hay siguiente que valga
        const verificar = result.status === 403 ? paginaDeVerificacion(result.message) : null;
        if (verificar) { apuntarVerificacion(verificar); abrirClaveIA(); break; }
        // Solo un 400 o un 401 (clave no válida) detiene toda la cadena: eso
        // fallaría igual en cualquier modelo. Un 403 aquí no tiene por qué
        // significar que la clave esté mal en general, solo que le falta
        // acceso a ese modelo concreto — se prueba con el siguiente.
        if (result.status === 400 || result.status === 401) break;
        // 403 (sin acceso a ESTE modelo), 404 (no disponible) o 429 (cuota):
        // probar el siguiente.
      } catch {
        lastError = 'No hay conexión a internet o el servicio no responde.';
      }
    }

    if (aMedias) { callbacks.onModel?.(aMedias.model); return privacy.unmask(aMedias.text); }
    callbacks.onError?.(lastError || 'No se pudo obtener respuesta de la IA.');
    return null;
  } finally {
    soltar();
    callbacks.onEnd?.();
  }
}

/** Extrae JSON de una respuesta de Gemini (elimina las vallas markdown). */
export function parseGeminiJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw.replace(/```json?|```/g, '').trim()) as T;
  } catch {
    return null;
  }
}

