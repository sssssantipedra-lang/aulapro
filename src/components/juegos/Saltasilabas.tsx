/**
 * «Saltasílabas» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 3), el primer juego de Lengua castellana: el personaje
 * de cada equipo cruza un río de piedra en piedra, una piedra por sílaba, y el equipo marca la piedra de la sílaba que
 * suena fuerte antes de que llegue a ella. Si el salto grande cae en la tónica, vuela hasta la orilla; si no, se moja.
 * Después, la tilde. En 1.º y 2.º, se cuentan las sílabas con palmadas: un «¡Salta!» por sílaba y «¡Orilla!».
 *
 * La partida es un reductor puro con semilla (`lib/juegos/saltasilabas.ts`) al que `useBucle` da el tiempo de juego;
 * las sílabas, la tónica, la tilde y la regla de cada palabra las calcula `lib/juegos/silabas.ts`, y el banco
 * (`lib/juegos/bancos/castellano/palabras.ts`) se carga solo con el juego. La pantalla de cada equipo es
 * `SaltasilabasPanel`. Piezas comunes: `DosEquipos`, `CuentaAtras`, `AjustesJuego`, `FinDePartida` con su «Repaso» y
 * la «Revancha con las difíciles». Teclado: el rojo, A y D (moverse), S (marcar o elegir) y W (Turbo, u «¡Orilla!»
 * en 1.º y 2.º, donde S es «¡Salta!»); el azul, las flechas; Espacio pausa. Nada sale del dispositivo.
 * ESO (2-12-2026): «Frases» (`SaltasilabasFrase.tsx`: la plumita en cada palabra que lleva tilde), las compuestas y los
 * adverbios en -mente de la «Mezcla» de 3.º y 4.º, con el aspecto sobrio de ESO (`data-eso`).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { formaDePanel } from '../../lib/juegos/vista';
import { tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes, type ValorAjuste } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import {
  DEF_SALTASILABAS, HUECO_SALTA, ID_SALTASILABAS, MAX_DESEMPATE, posicionDeVocal, tocablesDe, apuntarRecordSalta, dadosDePartida, dificilesDePartida,
  claveRecordSalta, esLectura, esRitmo, falladasDe, nuevaPartidaSalta, palabrasDePartida, reducirSalta, reglaDeItem, reglaFrase, restante, sanearPalabra,
  type AccionSalta, type IndiceEquipo, type PartidaSalta,
} from '../../lib/juegos/saltasilabas';
import { esEso } from '../../lib/juegos/tramos';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { useVoz } from '../../lib/juegos/voz';
import { useBucle } from '../../hooks/useBucle';
import { Boton } from './Boton';
import { AjustesJuego } from './AjustesJuego';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos, MarcaEquipo } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import { Repaso, type ItemRepaso } from './Repaso';
import { ElegirPersonajes } from './ElegirPersonajes';
import { Personaje } from './Personaje';
import { personajePorId } from '../../lib/juegos/personajes';
import { PalabraTonica, PanelSalta } from './SaltasilabasPanel';
import { useConfeti, useEleccionPersonajes, useHueco, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/saltasilabas.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionSalta | { tipo: 'nueva'; partida: PartidaSalta };
function reducir(p: PartidaSalta | null, a: Accion): PartidaSalta | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirSalta(p, a) : p;
}

const reloj = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** Las teclas de cada equipo: mover a la izquierda y a la derecha, marcar o elegir, y la acción (Turbo u «¡Orilla!»). */
const TECLAS = [
  { izq: 'a', der: 'd', elegir: 's', accion: 'w', texto: { mover: 'A D', elegir: 'S', accion: 'W' } },
  { izq: 'ArrowLeft', der: 'ArrowRight', elegir: 'ArrowDown', accion: 'ArrowUp', texto: { mover: '← →', elegir: '↓', accion: '↑' } },
] as const;

/** El cursor del teclado de cada equipo: a qué palabra y fase pertenece y en qué está. */
interface Cursor { clave: string; k: number }
const claveCursor = (p: PartidaSalta | null, i: IndiceEquipo) => {
  const e = p?.equipos[i];
  const fase = e?.fase === 'carrera' ? 'previa' : e?.fase;
  return e?.item ? `${e.item.id}|${e.dados.length}|${fase}` : '';
};

/* ── La franja de la carrera: una fila de islotes por equipo, con su personaje en miniatura ── */
function Carrera({ partida, personajes, solo, reducirMov }: { partida: PartidaSalta; personajes: readonly [string, string]; solo: boolean; reducirMov: boolean }) {
  const islote = useHueco(HUECO_SALTA('islote'));
  const equipos = solo ? [0] as const : [0, 1] as const;
  return (
    <span className="ss-carrera" aria-hidden="true">
      {equipos.map(i => {
        const o = Math.min(partida.objetivo, partida.equipos[i].orillas);
        return (
          <span key={i} className={`ss-carril e${i}`} style={{ '--n': partida.objetivo } as CSSProperties}>
            <MarcaEquipo equipo={i} className="ss-carril-marca" />
            <span className="ss-islotes">
              {Array.from({ length: partida.objetivo }, (_, k) => (
                <span key={k} className={`ss-islote${k < o ? ' ganado' : ''}${k === partida.objetivo - 1 ? ' meta' : ''}`}>
                  {islote && <img src={islote} alt="" draggable={false} />}
                </span>
              ))}
              <span className="ss-mini-pj" style={{ '--o': o } as CSSProperties}>
                <Personaje id={personajes[i]} pose="quieto" alto="var(--ss-mini)" mirando={'derecha'} reducir={reducirMov} />
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

/* ── El final de «Individual»: la racha de orillas seguidas contra el récord ── */
function FinSolo({ partida, personaje, nombre, record, barra, reducir, repaso, onOtraVez, onCambiarNivel }: {
  partida: PartidaSalta; personaje: string; nombre: string; record: { antes: number; ahora: number } | null; barra: ReactNode; reducir: boolean;
  repaso: readonly ItemRepaso[]; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const e = partida.equipos[0];
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  return (
    <div className="cu-fin fp ss-fin ss-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos con-repaso${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '⭐'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{n} orillas', { n: e.orillas })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{n} orillas · mejor racha {r}', { n: e.orillas, r: e.mejorRacha })}</span>
          {record && <span>{t('Récord de orillas seguidas: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        <Repaso items={[repaso, []]} nombres={[nombre, '']} idioma="es" />
      </div>
    </div>
  );
}

/* ── El juego ── */

export function Saltasilabas({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { t } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  const forma = formaDePanel(vista, tam.w, tam.h);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => {
    const a = leerAjustesJuego(DEF_SALTASILABAS, tramoClase);
    // Una clase de 2.º ya cuenta trabadas y diptongos
    if (a.tramo === 'p12' && tramoClase === 'p12' && clase?.curso === 2) return { ...a, propias: { ...a.propias, palabras: 'todas' } };
    return a;
  });
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  /**
   * En «Individual», un solo nombre en el panel, el repaso, el final y para el lector de pantalla (revisión del
   * 2-12-2026): el que se le haya puesto o, de partida, el del personaje elegido, que vale igual para un alumno que para
   * toda la clase («Toda la clase» no encajaba con un alumno solo).
   */
  const nombreSolo = nombres[0] ?? t(personajePorId(personajes[0])?.nombre ?? 'Toda la clase');
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const [numPartida, setNumPartida] = useState(0);
  const [cursores, setCursores] = useState<[Cursor, Cursor]>([{ clave: '', k: -1 }, { clave: '', k: -1 }]);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const voz = useVoz(ajustes.voz ? 'es' : null);
  const decir = voz.disponible ? voz.decir : null;

  const { completa, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const confeti = useConfeti(lienzoRef);

  /* ── Al cambiar de fase, el foco pasa a lo primero de la nueva ── */
  useEffect(() => {
    const raiz = rootRef.current;
    if (!raiz || typeof requestAnimationFrame !== 'function') return;
    const id = requestAnimationFrame(() => {
      const a = document.activeElement;
      if (a && a !== document.body && raiz.contains(a)) return;
      raiz.querySelector<HTMLElement>('[data-foco]')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [fase, partida?.fase]);

  const solo = ajustes.propias.modo === 'clase';
  function empezar(revancha = false) {
    guardarAjustesJuego(DEF_SALTASILABAS, ajustes);
    const { items, gigantes } = palabrasDePartida(ajustes.tramo, ajustes.foco, ajustes.propias.palabras === 'sencillas');
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaSalta({
        tramo: ajustes.tramo, items, gigantes, semilla: semillaNueva(), objetivo: ajustes.duracion,
        minutos: Number(ajustes.propias.tiempo ?? 5), turbo: ajustes.propias.turbo !== false,
        ritmo: esRitmo(ajustes.propias.ritmo) ? ajustes.propias.ritmo : 'normal',
        segundosTilde: Number(ajustes.propias.piensa ?? 5), lectura: esLectura(ajustes.propias.lectura) ? ajustes.propias.lectura : 'normal',
        solo, vistos: leerVistos(ID_SALTASILABAS), revancha: revancha ? dificilesDe(ID_SALTASILABAS) : [],
      }),
    });
    setPausa(false);
    setNumPartida(n => n + 1);
    setCursores([{ clave: '', k: -1 }, { clave: '', k: -1 }]);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle: el tiempo de juego, que no corre en pausa ni con la pestaña oculta ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.fase !== 'fin';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Los últimos segundos, el desempate y el final ── */
  const queda = partida ? restante(partida) : null;
  const segundos = queda === null ? null : Math.ceil(queda / 1000);
  useEffect(() => { if (fase === 'juego' && partida?.fase === 'juego' && segundos !== null && segundos > 0 && segundos <= 5) efecto('tic'); }, [segundos]); // eslint-disable-line react-hooks/exhaustive-deps
  const desempate = partida?.desempate ?? 0;
  useEffect(() => { if (desempate > 0) efecto('silbato'); }, [desempate]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_SALTASILABAS, dificilesDePartida(partida));
    guardarVistos(ID_SALTASILABAS, dadosDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 || partida.solo ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Individual»: el récord de orillas seguidas, por tramo y foco (y aparte con «Sin prisa») ── */
  const [record, setRecord] = useState<{ antes: number; ahora: number } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const ahora = partida.equipos[0].mejorRacha;
    const antes = apuntarRecordSalta(claveRecordSalta(ajustes.tramo, ajustes.foco, partida.piensa), ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Las acciones de los equipos ── */
  const on = useCallback((a: AccionSalta) => despachar(a), []);

  /* ── Teclado: el rojo, A D S W; el azul, las flechas; Espacio pausa ── */
  const estado = useRef({ partida, fase, pausa, editando, cursores, vista });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando, cursores, vista }; });
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, cursores: cs, vista: vi } = estado.current;
      if (f !== 'juego' || !p || ed !== null || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const enBoton = ev.target instanceof HTMLButtonElement;
      if (ev.key === ' ' && !enBoton) {
        if (p.fase === 'juego' || p.fase === 'desempate') { ev.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (pa || (p.fase !== 'juego' && p.fase !== 'desempate')) return;
      let k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      let i = TECLAS.findIndex(x => [x.izq, x.der, x.elegir, x.accion].includes(k as never)) as IndiceEquipo | -1;
      if (i === -1) return;
      // En «Individual» las flechas también mueven el único río: se traducen a las teclas del rojo
      if (p.solo && i === 1) {
        const papel = (['izq', 'der', 'elegir', 'accion'] as const).find(x => TECLAS[1][x] === k)!;
        k = TECLAS[0][papel];
        i = 0;
      }
      ev.preventDefault();
      const e = p.equipos[i];
      const T = TECLAS[i];
      if (p.modo === 'contar') {
        if (k === T.elegir) despachar({ tipo: 'saltar', equipo: i });
        if (k === T.accion) despachar({ tipo: 'orilla', equipo: i });
        return;
      }
      if (k === T.accion) { despachar({ tipo: 'turbo', equipo: i }); return; }
      const total = tocablesDe(p, e);
      if (total === 0) return;
      const clave = claveCursor(p, i);
      const actual = cs[i].clave === clave ? cs[i].k : -1;
      if (k === T.izq || k === T.der) {
        // Cara a cara, el azul ve su mitad girada: izquierda y derecha siguen a lo que se ve
        let dir = k === T.izq ? -1 : 1;
        if (vi === 'cara' && i === 1) dir = -dir;
        const sig = actual === -1 ? (dir === 1 ? 0 : total - 1) : Math.max(0, Math.min(total - 1, actual + dir));
        setCursores(c => (i === 0 ? [{ clave, k: sig }, c[1]] : [c[0], { clave, k: sig }]));
        return;
      }
      if (k === T.elegir && actual >= 0) {
        if (e.fase === 'previa' || e.fase === 'carrera') despachar({ tipo: 'marcar', equipo: i, piedra: actual });
        else if (e.fase === 'tilde') despachar({ tipo: 'tilde', equipo: i, con: actual === 0 });
        else if (e.fase === 'vocal') despachar({ tipo: 'vocal', equipo: i, indice: posicionDeVocal(e, actual) });
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  const cursorDe = (i: IndiceEquipo): number | null => {
    const c = cursores[i];
    return c.k >= 0 && c.clave === claveCursor(partida, i) ? c.k : null;
  };

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !terminado;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });

  const alternarSilencio = () => {
    const si = !silencio;
    setSilencio(si);
    guardarSilencioJuegos(si);
  };

  const portada = useHueco(HUECO_SALTA('portada'));
  const trofeo = useHueco(HUECO_SALTA('trofeo'));
  const quieta = pausa || !partida || (partida.fase !== 'juego' && partida.fase !== 'desempate');

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && (partida.fase === 'juego' || partida.fase === 'desempate') && (
        <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
          {pausa ? <Play size={22} /> : <Pause size={22} />}
        </Boton>
      )}
      <Boton alSoltar className="cu-ico" aria-label={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} title={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} aria-pressed={!silencio} onPulsar={alternarSilencio}>
        {silencio ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </Boton>
      {(fase === 'juego' || fase === 'cuenta') && !solo && <BotonVista vista={vista} puedeCambiar={puedeCambiar} onCambiar={cambiarVista} />}
      {puedeCompleta && (
        <Boton alSoltar className="cu-ico completa" aria-label={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} title={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} onPulsar={alternarCompleta}>
          {completa ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
        </Boton>
      )}
      <Boton alSoltar className={`cu-ico salir${aviso === 'salir' ? ' armada' : ''}`} aria-label={t('Salir')} title={t('Salir (Esc)')} onPulsar={k => pedir('salir', k)}><X size={24} /></Boton>
      {aviso && (
        <span className="cu-confirmar" role="status">
          {t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : 'Toca otra vez para volver al inicio')}
        </span>
      )}
    </div>
  );

  const centro = partida && (
    <div className={`ss-centro${partida.fase === 'desempate' ? ' desempate' : ''}`}>
      <Carrera partida={partida} personajes={personajes} solo={partida.solo} reducirMov={reducirMov} />
      <span className="ss-reloj-partida">
        {partida.fase === 'desempate'
          ? <span className="ss-muerte">{t('¡Muerte súbita! {n} de {m}', { n: partida.desempate, m: MAX_DESEMPATE })}</span>
          : queda !== null && <span className={`ss-tiempo${segundos !== null && segundos <= 10 ? ' ultimo' : ''}`} aria-label={t('Quedan {s} segundos', { s: segundos ?? 0 })}>{reloj(queda)}</span>}
      </span>
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo
  const avisos = ([0, 1] as const).map(i => {
    if (!partida) return '';
    const e = partida.equipos[i];
    const ultimo = [...partida.eventos].reverse().find(ev => ev.equipo === i && (ev.tipo === 'bien' || ev.tipo === 'fallo' || ev.tipo === 'nueva'));
    if (!ultimo || !e.item) return '';
    const it = e.item;
    if (ultimo.tipo === 'nueva') {
      if (it.frase) return t('Frase nueva, {n} palabras', { n: it.silabas.length });
      return partida.modo === 'contar' ? t('Palabra nueva: {p}', { p: it.palabra }) : t('Palabra nueva, {n} sílabas', { n: it.silabas.length });
    }
    const regla = it.frase ? reglaFrase(it, ultimo.tipo === 'fallo' ? e.errores[it.id] : undefined)?.texto ?? '' : reglaDeItem(it).texto;
    if (ultimo.tipo === 'bien') return t('Acierto: {p}. {regla}', { p: it.palabra, regla: partida.modo === 'contar' ? it.silabas.join('-') : regla });
    return t('Fallo: {p}. {regla}', { p: it.palabra, regla: partida.modo === 'contar' ? it.silabas.join('-') : regla });
  }) as [string, string];

  const itemRepaso = useCallback((p: PartidaSalta, it: ReturnType<typeof falladasDe>[number], errores: Readonly<Record<string, number>>): ItemRepaso => {
    if (p.modo === 'contar') {
      return {
        id: it.id, texto: it.silabas.map(s => sanearPalabra(s, ajustes.propias.letra)).join(' · '), etiqueta: it.palabra,
        regla: `${it.silabas.length} ${it.silabas.length === 1 ? 'sílaba' : 'sílabas'}: ${it.silabas.join('-')}.`,
      };
    }
    if (it.frase) return { id: it.id, texto: <PalabraTonica item={it} />, etiqueta: it.palabra, regla: reglaFrase(it, errores[it.id])?.texto ?? '' };
    return { id: it.id, texto: <PalabraTonica item={it} />, etiqueta: it.palabra, regla: reglaDeItem(it).texto };
  }, [ajustes.propias.letra]);
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    return [0, 1].map(i => falladasDe(partida, i as IndiceEquipo).map(x => itemRepaso(partida, x, partida.equipos[i].errores))) as [ItemRepaso[], ItemRepaso[]];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t('{nombre}: {n} orillas · mejor racha {r}', { nombre: nombreDe(i), n: partida.equipos[i].orillas, r: partida.equipos[i].mejorRacha })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const vistaJuego = solo ? 'columnas' : vista;
  const letra = ajustes.propias.letra;

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {pausa && !terminado && (
        <div className="ss-capa pausa">
          <div className="ss-pausa">
            <span className="ss-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {terminado && partida.ganador && partida.solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} nombre={nombreSolo} record={record} barra={barra} reducir={reducirMov} repaso={repaso?.[0] ?? []}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !partida.solo && (
        <FinDePartida
          className="ss-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes} titulo="¡Gana {nombre}!"
          trofeo={trofeo ? <img className="ss-trofeo" src={trofeo} alt="" draggable={false} /> : undefined}
          datos={datos} repaso={repaso} idiomaRepaso="es" vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  const panel = (i: IndiceEquipo, girado: boolean) => partida && (
    <PanelSalta
      equipo={i} partida={partida} girada={girado} forma={solo ? 'ancho' : forma} personaje={personajes[i]} nombre={solo ? nombreSolo : nombreDe(i)}
      reducirMov={reducirMov} quieta={quieta} oculta={enCuenta} cursor={cursorDe(i)} letra={letra}
      efecto={efecto} decir={decir} on={on} teclas={TECLAS[i].texto}
    />
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda saltasilabas juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${partida?.solo ? ' ss-solo' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('Saltasílabas')}
      data-vista={vista} data-fase={fase} data-eso={esEso(partida && fase !== 'ajustes' ? partida.tramo : ajustes.tramo) || undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio ss-inicio">
          <h1 className="cu-titulo ss-titulo">{t('Saltasílabas')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="ss-portada" src={portada} alt="" draggable={false} />
            : <PortadaCodigo personajes={personajes} reducir={reducirMov} />}
          <div className="ss-equipos">
            {(solo ? [0] as const : [0, 1] as const).map(i => {
              const nombre = solo ? nombreSolo : nombreDe(i);
              return (
                <Boton key={i} alSoltar className={`cu-equipo-nombre ss-eq e${i}${solo ? ' solo' : ''}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre })} onPulsar={() => setEditando(i)}>
                  <span>{nombre}</span><Pencil size={16} aria-hidden="true" />
                </Boton>
              );
            })}
          </div>
          <p className="ss-como">{t('Cada piedra es una sílaba. Marcad la que suena fuerte antes de que llegue vuestro personaje: ¡allí da el salto grande!')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('personajes')}>{t('¡A jugar!')}</Boton>
          <p className="cu-credito">Santi Pedra - AulaPro</p>
        </div>
      )}

      {fase === 'personajes' && (
        <ElegirPersonajes
          eleccion={personajes} onElegir={elegirPersonaje} nombres={solo ? [nombreSolo, nombresAmbos[1]] : nombresAmbos} vista={vista} barra={barra} solo={solo}
          reducir={reducirMov} onListo={() => setFase('ajustes')} onVolver={() => setFase('inicio')}
        />
      )}

      {fase === 'ajustes' && (
        <AjustesJuego
          def={DEF_SALTASILABAS} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          dibujo={(clave, id, elegida) => clave === 'modo' && <DibujoQuienJuega modo={id} personajes={personajes} elegida={elegida} reducir={reducirMov} lado={vista === 'columnas'} />}
          extra={<p className="ss-teclas">{solo
            ? (ajustes.tramo === 'p12'
              ? t('Con el teclado: S (o ↓) salta y W (o ↑) llega a la orilla. Espacio, pausa.')
              : esEso(ajustes.tramo)
                ? t('Con el teclado: A y D (o las flechas) para moverse, S (o ↓) para marcar la piedra o poner y quitar la plumita, y W (o ↑) para el Turbo. Espacio, pausa.')
                : t('Con el teclado: A y D (o las flechas) para moverse, S (o ↓) para marcar y W (o ↑) para el Turbo. Espacio, pausa.'))
            : ajustes.tramo === 'p12'
              ? t('Con el teclado: el equipo rojo, S salta y W llega a la orilla; el azul, ↓ y ↑. Espacio, pausa.')
              : esEso(ajustes.tramo)
                ? t('Con el teclado: el equipo rojo, A y D para moverse, S para marcar la piedra o poner y quitar la plumita, y W para el Turbo; el azul, las flechas. Espacio, pausa.')
                : t('Con el teclado: el equipo rojo, A y D para moverse, S para marcar y W para el Turbo; el azul, las flechas. Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`ss-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado)}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de ss-juego ss-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
          <section className="de-equipo e0" aria-label={nombreSolo} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
            {panel(0, false)}
            <span className="sr-only" role="status" aria-live="polite">{avisos[0]}</span>
          </section>
          <div className="de-centro">{centro}</div>
          {capas}
        </div>
      )}

      {editando !== null && (
        <EditorNombre
          inicial={nombres[editando] ?? ''}
          color={editando === 0 ? '#dc2626' : '#2563eb'}
          titulo={t(solo ? 'Nombre de quien juega' : editando === 0 ? 'Nombre del equipo rojo' : 'Nombre del equipo azul')}
          ancho={tam.w}
          onListo={x => {
            const i = editando;
            setNombres(v => (i === 0 ? [nombreFinal(x), v[1]] : [v[0], nombreFinal(x)]));
            setEditando(null);
          }}
        />
      )}
    </div>
  );
}

/** La portada de código: un río con cinco piedras (SAL · TA · SÍ · LA · BAS) y los dos personajes, uno en el aire. */
function PortadaCodigo({ personajes, reducir }: { personajes: readonly [string, string]; reducir: boolean }) {
  const silabas = ['SAL', 'TA', 'SÍ', 'LA', 'BAS'];
  return (
    <div className="ss-portada-codigo" aria-hidden="true">
      <span className="ss-sol" />
      <span className="ss-nube n1" /><span className="ss-nube n2" />
      <span className="ss-colina c1" /><span className="ss-colina c2" />
      <span className="ss-orilla salida" />
      <span className="ss-orilla llegada" style={{ '--x': '93%' } as CSSProperties} />
      <span className="ss-rio"><span className="ss-olas" /></span>
      {silabas.map((s, k) => (
        <span key={s} className={`ss-piedra${k === 2 ? ' tonica' : ''}`} style={{ '--x': `${7 + (86 * (k + 1)) / 6}%`, '--wn': 12 } as CSSProperties}>
          <span className="ss-silaba">{s}</span>
        </span>
      ))}
      <span className="ss-agua-frente" />
      <span className="ss-portada-pj p0"><Personaje id={personajes[0]} pose="carrera" alto="var(--ss-portada-pj)" reducir={reducir} /></span>
      <span className="ss-portada-pj p1"><Personaje id={personajes[1]} pose="quieto" alto="var(--ss-portada-pj)" mirando="izquierda" reducir={reducir} /></span>
    </div>
  );
}

/**
 * El dibujo de las tarjetas de «Quién juega» (2-12-2026): «En parejas», dos ríos con el personaje de cada equipo y la
 * raya de la pantalla partida, como se jugará en esa pantalla (`lado`: uno al lado del otro, en el portátil y la
 * pantalla digital; si no, uno encima del otro y en sentidos contrarios, cara a cara); «Individual», un solo río con su
 * personaje y la copa del récord en la otra orilla. La elegida corre; la otra, quieta.
 */
function DibujoQuienJuega({ modo, personajes, elegida, reducir, lado }: {
  modo: ValorAjuste; personajes: readonly [string, string]; elegida: boolean; reducir: boolean; lado: boolean;
}) {
  const rio = (i: IndiceEquipo, espejo: boolean, record = false) => (
    <span className={`ss-qj-rio e${i}${espejo ? ' espejo' : ''}${record ? ' solo' : ''}`}>
      <span className="ss-orilla salida" />
      <span className="ss-orilla llegada" />
      <span className="ss-rio"><span className="ss-olas" /></span>
      {[0, 1, 2].map(j => <span key={j} className={`ss-qj-piedra${j === 1 ? ' fuerte' : ''}`} style={{ '--x': `${32 + j * 18}%` } as CSSProperties} />)}
      <span className="ss-qj-pj">
        <Personaje id={personajes[i]} pose={elegida ? 'carrera' : 'quieto'} alto="var(--ss-qj-pj)" reducir={reducir} />
      </span>
      {record && <span className="ss-qj-record"><Trophy aria-hidden="true" /><span className="ss-qj-estrella">★</span></span>}
    </span>
  );
  return modo === 'clase'
    ? <span className="ss-qj uno">{rio(0, false, true)}</span>
    : lado
      ? <span className="ss-qj dos lado">{rio(0, false)}<span className="ss-qj-corte" />{rio(1, false)}</span>
      : <span className="ss-qj dos">{rio(1, true)}<span className="ss-qj-corte" />{rio(0, false)}</span>;
}

export default Saltasilabas;
