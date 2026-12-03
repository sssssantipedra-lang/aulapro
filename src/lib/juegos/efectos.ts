/**
 * Los sonidos cortos de los juegos (26-11-2026), hechos con Web Audio, sin archivos: un «tic» en los últimos segundos,
 * fijar el marcador, el número que cae, ganar un punto, el empate y la fanfarria final. Desde el 30-11-2026 (tanda 0 de
 * docs/JUEGOS_DISENO.md), también los de los juegos nuevos: acierto, fallo, tambor (cada pisada o sílaba), salpicadura,
 * ñam, escupir, pop, campana, silbato y el cartel del turbo. Los que llevan ruido (salpicadura, escupir, el golpe del
 * tambor) lo hacen con un ruido blanco filtrado, también sin archivos. Se callan con el altavoz del
 * juego (preferencia del dispositivo, `aulapro_juegos_silencio`). Un solo `AudioContext`, creado al primer sonido
 * (después de un gesto: los navegadores no dejan sonar antes).
 */

const CLAVE = 'aulapro_juegos_silencio';

export function leerSilencioJuegos(): boolean {
  try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; }
}
export function guardarSilencioJuegos(si: boolean): void {
  try { localStorage.setItem(CLAVE, si ? '1' : '0'); } catch { /* sin almacenamiento */ }
}

export type Efecto = 'tic' | 'fijar' | 'caer' | 'punto' | 'empate' | 'nada' | 'fin'
  | 'acierto' | 'fallo' | 'tambor' | 'salpicadura' | 'nam' | 'escupir' | 'pop' | 'campana' | 'silbato' | 'turbo'
  | 'encaje' | 'arpegio';

/** El ruido de un efecto: lo que dura (s), el filtro que le da el color y su volumen. */
interface Ruido { dura: number; filtro: BiquadFilterType; hz: number; vol: number; desliza?: number }

/**
 * Cada efecto: sus notas (Hz), cuándo empieza cada una (s), lo que dura y la forma de la onda; `desliza`, la nota a la
 * que baja o sube; `ruido`, un golpe de ruido filtrado (con `hz` vacío, el efecto es solo ruido).
 */
export const NOTAS: Record<Efecto, { hz: number[]; paso: number; dura: number; onda: OscillatorType; vol: number; desliza?: number; ruido?: Ruido }> = {
  tic: { hz: [1200], paso: 0, dura: 0.05, onda: 'square', vol: 0.05 },
  fijar: { hz: [520, 780], paso: 0.06, dura: 0.12, onda: 'triangle', vol: 0.14 },
  caer: { hz: [1400], paso: 0, dura: 0.45, onda: 'sine', vol: 0.1, desliza: 380 },
  punto: { hz: [523, 659, 784, 1047], paso: 0.08, dura: 0.18, onda: 'triangle', vol: 0.14 },
  empate: { hz: [523, 523], paso: 0.12, dura: 0.16, onda: 'triangle', vol: 0.12 },
  nada: { hz: [330, 262], paso: 0.12, dura: 0.2, onda: 'sine', vol: 0.1 },
  fin: { hz: [523, 659, 784, 659, 784, 1047], paso: 0.11, dura: 0.22, onda: 'triangle', vol: 0.15 },
  // Un acierto: dos notas que suben; un fallo: dos que bajan, graves y suaves (nunca un zumbido que humille)
  acierto: { hz: [660, 990], paso: 0.07, dura: 0.14, onda: 'triangle', vol: 0.14 },
  fallo: { hz: [294, 220], paso: 0.11, dura: 0.2, onda: 'sine', vol: 0.12, desliza: 180 },
  // Un golpe de tambor: una nota grave que cae y un poco de ruido
  tambor: { hz: [150], paso: 0, dura: 0.16, onda: 'sine', vol: 0.22, desliza: 60, ruido: { dura: 0.05, filtro: 'lowpass', hz: 900, vol: 0.08 } },
  salpicadura: { hz: [], paso: 0, dura: 0, onda: 'sine', vol: 0, ruido: { dura: 0.55, filtro: 'bandpass', hz: 1800, vol: 0.22, desliza: 500 } },
  // Ñam: tres mordiscos cortos
  nam: { hz: [330, 392, 330], paso: 0.11, dura: 0.08, onda: 'square', vol: 0.06 },
  escupir: { hz: [520], paso: 0, dura: 0.18, onda: 'sawtooth', vol: 0.05, desliza: 140, ruido: { dura: 0.2, filtro: 'highpass', hz: 2500, vol: 0.12 } },
  pop: { hz: [500], paso: 0, dura: 0.07, onda: 'sine', vol: 0.16, desliza: 1300 },
  campana: { hz: [1319, 1976], paso: 0, dura: 0.9, onda: 'sine', vol: 0.09 },
  silbato: { hz: [2300, 2500, 2300], paso: 0.09, dura: 0.12, onda: 'sine', vol: 0.06 },
  turbo: { hz: [392, 523, 659, 784, 1047], paso: 0.05, dura: 0.12, onda: 'sawtooth', vol: 0.06 },
  // «Puzlabras» (1-12-2026): el clic de dos piezas que encajan (un golpe seco y una nota corta, que sube con la
  // posición: `sonarEfecto(e, silencio, semitonos)`) y el arpegio de la palabra formada
  encaje: { hz: [523], paso: 0, dura: 0.11, onda: 'triangle', vol: 0.13, ruido: { dura: 0.025, filtro: 'highpass', hz: 3200, vol: 0.16 } },
  arpegio: { hz: [523, 659, 784, 1047, 1319], paso: 0.09, dura: 0.32, onda: 'triangle', vol: 0.12 },
};

/** Todos los efectos, para quien quiera recorrerlos (las pruebas). */
export const EFECTOS = Object.keys(NOTAS) as Efecto[];

let ctx: AudioContext | null = null;

/** `semitonos`: sube o baja todas las notas (la nota de cada pieza que encaja, según su sitio en la tira). */
export function sonarEfecto(e: Efecto, silencio: boolean, semitonos = 0): void {
  if (silencio || typeof AudioContext === 'undefined') return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const n = NOTAS[e];
    const t0 = ctx.currentTime;
    if (n.ruido) ruido(ctx, n.ruido, t0);
    const f = Math.pow(2, semitonos / 12);
    n.hz.forEach((hz0, i) => {
      const hz = hz0 * f;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = n.onda;
      const t = t0 + i * n.paso;
      osc.frequency.setValueAtTime(hz, t);
      if (n.desliza) osc.frequency.exponentialRampToValueAtTime(n.desliza, t + n.dura);
      osc.connect(gain);
      gain.connect(ctx!.destination);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(n.vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + n.dura);
      osc.start(t);
      osc.stop(t + n.dura + 0.02);
    });
  } catch { /* sin audio */ }
}

/** La escala de las fichas que caen en «Efecto dominó» (1-12-2026): cada una suena una nota más aguda. */
export const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];

/** La nota `k` de la escala, corta, con un golpe de madera; se calla con el altavoz del juego como los efectos. */
export function sonarNota(k: number, silencio: boolean): void {
  if (silencio || typeof AudioContext === 'undefined') return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    const hz = ESCALA[Math.max(0, Math.min(ESCALA.length - 1, k))];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz, t);
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.start(t);
    osc.stop(t + 0.3);
    ruido(ctx, { dura: 0.04, filtro: 'bandpass', hz: 1800, vol: 0.07 }, t);
  } catch { /* sin audio */ }
}

/** Un golpe de ruido blanco filtrado: el agua que salpica, escupir, el parche del tambor. */
function ruido(c: AudioContext, r: Ruido, t: number): void {
  const n = Math.max(1, Math.floor(c.sampleRate * r.dura));
  const buffer = c.createBuffer(1, n, c.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) datos[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  const filtro = c.createBiquadFilter();
  filtro.type = r.filtro;
  filtro.frequency.setValueAtTime(r.hz, t);
  if (r.desliza) filtro.frequency.exponentialRampToValueAtTime(r.desliza, t + r.dura);
  const gain = c.createGain();
  gain.gain.setValueAtTime(r.vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + r.dura);
  fuente.connect(filtro);
  filtro.connect(gain);
  gain.connect(c.destination);
  fuente.start(t);
  fuente.stop(t + r.dura + 0.02);
}
