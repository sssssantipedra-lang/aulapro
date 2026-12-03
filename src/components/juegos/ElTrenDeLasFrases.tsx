/**
 * «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4), el tercer juego de Lengua castellana. Cada
 * equipo engancha vagones con palabras detrás de su locomotora y los lanza por el puente: la mano trae vagones de verdad
 * y vagones trampa que solo se distinguen por la concordancia («come» o «comen», «los» o «las», «cocinó» o «cocinará»
 * con «Mañana»). Los enganches que no concuerdan se sueltan con un arco rojo que une las dos palabras, y la frase que
 * llega a la estación se convierte en una escena dibujada. Lo que se aprende es la mecánica.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/tren.ts`) al que `useBucle` da el tiempo de juego; la
 * comprobación por rasgos está en `trenFrase.ts` y las manos en `trenManos.ts`, con el banco de
 * `lib/juegos/bancos/castellano/tren-*.ts`, que se carga solo con el juego. La mitad de cada equipo es `TrenPanel`.
 * El contenido va en castellano; de la cuenta atrás al final, la pantalla también (con la app en inglés, en inglés:
 * `idiomaDeLaPartida`). Piezas comunes: `DosEquipos`, `CuentaAtras`, `AjustesJuego`, `FinDePartida` con su «Repaso» y
 * la «Revancha con las difíciles» (`bancos.ts`, solo en la memoria de la sesión). Teclado (apartado 2.4): el rojo, A y
 * D eligen vagón, S lo engancha o lo suelta, Q y E lo mueven en el tren y W sale; el azul, ← y →, ↓, O y P, y ↑.
 * Espacio pausa e Intro sigue en la estación. Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Check, FastForward, Home, Laugh, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, ThumbsUp, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { DEF_TREN, ID_TREN, apuntarRecordTren, claveRecordTren } from '../../lib/juegos/trenAjustes';
import { idiomaDeLaPartida, langDe } from '../../lib/juegos/lenguaContenido';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import {
  dificilesDePartida, enLaMano, falladasDeEquipo, fraseDeLaPartida, nuevaPartidaTren, reducirTren, vistosDePartida,
  type AccionTren, type IndiceEquipo, type PartidaTren,
} from '../../lib/juegos/tren';
import { CONSIGNAS, TEXTO_LOC } from '../../lib/juegos/trenFrase';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, sonarNota, type Efecto } from '../../lib/juegos/efectos';
import { useVoz } from '../../lib/juegos/voz';
import { useBucle } from '../../hooks/useBucle';
import { Boton } from './Boton';
import { AjustesJuego } from './AjustesJuego';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos, MarcaEquipo } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import type { ItemRepaso } from './Repaso';
import { ElegirPersonajes } from './ElegirPersonajes';
import { Personaje } from './Personaje';
import { PanelTren } from './TrenPanel';
import { Billetes, PortadaTren } from './TrenPiezas';
import { HUECO_TREN } from '../../lib/juegos/trenDibujos';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/tren.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionTren | { tipo: 'nueva'; partida: PartidaTren };
function reducir(p: PartidaTren | null, a: Accion): PartidaTren | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirTren(p, a) : p;
}

/** Las teclas de cada equipo (apartado 2.4): elegir vagón, engancharlo o soltarlo, moverlo en el tren y salir. */
const TECLAS = [
  { izq: 'a', der: 'd', toggle: 's', moverIzq: 'q', moverDer: 'e', vamonos: 'w', ver: 'W' },
  { izq: 'arrowleft', der: 'arrowright', toggle: 'arrowdown', moverIzq: 'o', moverDer: 'p', vamonos: 'arrowup', ver: '↑' },
] as const;

/** Lo que espera «Seguir» de la estación tras habilitarse, para que un toque de la partida no lo pulse. */
const ESPERA_SEGUIR = 400;

/** El cartel de cada ronda: la consigna, el Tren expreso o el desempate. */
function CartelRonda({ partida, girado }: { partida: PartidaTren; girado?: boolean }) {
  const { t } = useI18n();
  const m = partida.equipos[0].mano;
  const c = CONSIGNAS[partida.tramo].find(x => x.id === m.consigna);
  const expreso = !partida.desempate && partida.ronda === partida.nRondas - 1;
  return (
    <div className={`tr-cartel${expreso ? ' expreso' : ''}${girado ? ' girada' : ''}`} aria-hidden={girado || undefined}>
      <span className="tr-cartel-ronda">
        {partida.desempate ? t('¡Desempate!') : expreso ? t('¡Tren expreso!') : t('Ronda {n} de {m}', { n: partida.ronda + 1, m: partida.nRondas })}
      </span>
      <span className="tr-cartel-t">{c ? t(c.nombre) : ''}</span>
      {m.reglas.loc && <span className="tr-cartel-loc jg-contenido" lang="es-ES">{TEXTO_LOC[m.reglas.loc]}…</span>}
      {expreso && <span className="tr-cartel-sub">{t('Esta ronda vale el doble')}</span>}
      {partida.desempate && <span className="tr-cartel-sub">{t('Una ronda más, con menos tiempo')}</span>}
    </div>
  );
}

/** El final de «Toda la clase»: los billetes contra el récord y lo que más ha costado. */
function FinSolo({ partida, personaje, record, barra, reducir, repaso, onOtraVez, onCambiarNivel }: {
  partida: PartidaTren; personaje: string; record: { antes: number; ahora: number } | null; barra: ReactNode; reducir: boolean;
  repaso: readonly ItemRepaso[]; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const total = partida.equipos[0].total;
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  const frase = fraseDeLaPartida(partida);
  return (
    <div className="cu-fin fp tr-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '🎫'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{n} billetes', { n: total })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{n} billetes en {m} rondas', { n: total, m: partida.equipos[0].resultados.length })}</span>
          {record && <span>{t('Récord de este nivel: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
          {frase && <span className="jg-contenido" lang="es-ES">{t('La frase de la partida:')} «{frase.frase}»</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} data-foco className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        {repaso.length > 0 && (
          <section className="rp" aria-label={t('Repaso')}>
            <h3 className="rp-titulo">{t('Los enganches que se soltaron')}</h3>
            <ul className="rp-lista">
              {repaso.map(it => (
                <li key={it.id} className="rp-item" lang="es-ES">
                  <span className="rp-texto">{it.texto}</span>
                  {it.regla && <span className="rp-regla">{it.regla}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/* ── El juego ── */

export function ElTrenDeLasFrases({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(DEF_TREN, tramoClase));

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  // De la cuenta atrás al final, la pantalla va en castellano (el contenido); con la app en inglés, en inglés
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaDeLaPartida('es', idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && i18nJuego.lang !== 'en' ? langDe('es') : undefined;
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);
  const [numPartida, setNumPartida] = useState(0);
  /** El vagón elegido con el teclado, por equipo. */
  const [sel, setSel] = useState<[number | null, number | null]>([null, null]);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const nota = useCallback((k: number) => sonarNota(k, silencioRef.current), []);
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

  function empezar(revancha = false) {
    guardarAjustesJuego(DEF_TREN, ajustes);
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaTren({
        tramo: ajustes.tramo, foco: ajustes.foco, rondas: ajustes.duracion, tiempo: Number(ajustes.propias.tiempo) || 60_000,
        semilla: semillaNueva(), solo: ajustes.propias.modo === 'clase', graciosa: ajustes.propias.graciosa === true,
        vistos: leerVistos(ID_TREN), revancha: revancha ? dificilesDe(ID_TREN) : [],
      }),
    });
    setSel([null, null]);
    setPausa(false);
    setNumPartida(n => n + 1);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle: el tiempo de juego, que no corre en pausa ni en el final ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.fase !== 'fin';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Sonidos de la partida: el cartel, la estación y el final ── */
  const faseP = partida?.fase;
  const estacionDesde = useRef(0);
  useEffect(() => {
    if (fase !== 'juego' || !partida) return;
    if (faseP === 'intro') efecto(!partida.desempate && partida.ronda === partida.nRondas - 1 ? 'turbo' : 'pop');
    if (faseP === 'estacion') { estacionDesde.current = performance.now(); if (partida.equipos.some(e => (e.resultado?.billetes ?? 0) > 0)) efecto('punto'); }
  }, [faseP]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_TREN, dificilesDePartida(partida));
    guardarVistos(ID_TREN, vistosDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Toda la clase»: el récord, apuntado al acabar ── */
  const [record, setRecord] = useState<{ antes: number; ahora: number } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const ahora = partida.equipos[0].total;
    const antes = apuntarRecordTren(claveRecordTren(ajustes), ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const onAccion = useCallback((a: AccionTren) => despachar(a), []);
  const puedeSeguir = !!partida && partida.fase === 'estacion' && partida.ahora >= partida.finFase;
  const seguir = useCallback(() => {
    if (performance.now() - estacionDesde.current < ESPERA_SEGUIR) return;
    despachar({ tipo: 'seguir' });
  }, []);

  /* ── Teclado: el rojo, A D S Q E W; el azul, ← → ↓ O P ↑ (en la mitad girada, izquierda y derecha siguen a lo que se ve) ── */
  const estado = useRef({ partida, fase, pausa, editando, sel, vista });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando, sel, vista }; });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, sel: s, vista: v } = estado.current;
      if (f !== 'juego' || !p || ed !== null || e.ctrlKey || e.metaKey || e.altKey) return;
      const enBoton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !enBoton) {
        if (p.fase === 'construir' || p.fase === 'intro') { e.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (e.key === 'Enter' && !enBoton && p.fase === 'estacion') {
        e.preventDefault();
        if (p.ahora >= p.finFase && performance.now() - estacionDesde.current >= ESPERA_SEGUIR) despachar({ tipo: 'seguir' });
        return;
      }
      if (pa || p.fase !== 'construir') return;
      const k = e.key.toLowerCase();
      // El docente decide un «¿Pasa?» con V (vale) o N (no vale): el primer equipo que espera
      if (k === 'v' || k === 'n') {
        const espera = ((p.solo ? [0] : [0, 1]) as IndiceEquipo[]).find(i => p.equipos[i].estado === 'duda');
        if (espera !== undefined) { e.preventDefault(); despachar({ tipo: 'decidir', equipo: espera, vale: k === 'v' }); }
        return;
      }
      for (const i of (p.solo ? [0] : [0, 1]) as IndiceEquipo[]) {
        const tk = TECLAS[i];
        const eq = p.equipos[i];
        const girada = v === 'cara' && i === 1;
        const lista = [...enLaMano(eq).map(x => x.uid), ...eq.tren];
        const fijar = (u: number | null) => setSel(x => (i === 0 ? [u, x[1]] : [x[0], u]));
        if (k === tk.izq || k === tk.der) {
          e.preventDefault();
          if (lista.length === 0) return;
          const pasoK = (k === tk.der) !== girada ? 1 : -1;
          const actual = s[i] !== null ? lista.indexOf(s[i]!) : -1;
          fijar(lista[actual < 0 ? (pasoK > 0 ? 0 : lista.length - 1) : (actual + pasoK + lista.length) % lista.length]);
          return;
        }
        if (k === tk.toggle) {
          e.preventDefault();
          const u = s[i] ?? enLaMano(eq)[0]?.uid;
          if (u === undefined) return;
          despachar(eq.tren.includes(u) ? { tipo: 'soltar', equipo: i, uid: u } : { tipo: 'enganchar', equipo: i, uid: u });
          return;
        }
        if (k === tk.moverIzq || k === tk.moverDer) {
          e.preventDefault();
          const u = s[i];
          if (u === null || !eq.tren.includes(u)) return;
          const pos = eq.tren.indexOf(u) + (k === tk.moverDer ? 1 : -1);
          if (pos >= 0 && pos < eq.tren.length) despachar({ tipo: 'mover', equipo: i, uid: u, a: pos });
          return;
        }
        if (k === tk.vamonos) { e.preventDefault(); despachar({ tipo: 'vamonos', equipo: i }); return; }
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !terminado;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio' | 'terminar'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else if (que === 'terminar') despachar({ tipo: 'terminarRonda' });
    else setFase('inicio');
  });

  const alternarSilencio = () => {
    const si = !silencio;
    setSilencio(si);
    guardarSilencioJuegos(si);
  };

  const eso = esEso(partida && fase !== 'inicio' && fase !== 'ajustes' ? partida.tramo : ajustes.tramo);
  const portada = useHueco(HUECO_TREN('portada'));
  const quieta = pausa || partida?.fase !== 'construir';

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && (partida.fase === 'construir' || partida.fase === 'intro') && (
        <>
          <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
            {pausa ? <Play size={22} /> : <Pause size={22} />}
          </Boton>
          {partida.fase === 'construir' && (
            <Boton alSoltar className={`cu-ico${aviso === 'terminar' ? ' armada' : ''}`} aria-label={t('Salir ya: todos los trenes al puente')} title={t('Salir ya: todos los trenes al puente')} onPulsar={k => pedir('terminar', k)}><FastForward size={22} /></Boton>
          )}
        </>
      )}
      <Boton alSoltar className="cu-ico" aria-label={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} title={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} aria-pressed={!silencio} onPulsar={alternarSilencio}>
        {silencio ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </Boton>
      {(fase === 'juego' || fase === 'cuenta') && <BotonVista vista={vista} puedeCambiar={puedeCambiar} onCambiar={cambiarVista} />}
      {puedeCompleta && (
        <Boton alSoltar className="cu-ico completa" aria-label={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} title={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} onPulsar={alternarCompleta}>
          {completa ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
        </Boton>
      )}
      <Boton alSoltar className={`cu-ico salir${aviso === 'salir' ? ' armada' : ''}`} aria-label={t('Salir')} title={t('Salir (Esc)')} onPulsar={k => pedir('salir', k)}><X size={24} /></Boton>
      {aviso && (
        <span className="cu-confirmar" role="status">
          {t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : aviso === 'terminar' ? 'Toca otra vez para mandar los trenes al puente' : 'Toca otra vez para volver al inicio')}
        </span>
      )}
    </div>
  );

  const expreso = !!partida && !partida.desempate && partida.ronda === partida.nRondas - 1;
  // Lo que decide el docente, en el centro y con el nombre del equipo: dentro del tablero de cada equipo, el propio
  // equipo podía darse su frase por buena
  const docente = partida ? ((partida.solo ? [0] : [0, 1]) as IndiceEquipo[]).map(i => {
    const e = partida.equipos[i];
    const r = e.resultado;
    const nombre = nombreDe(i);
    if (partida.fase === 'construir' && e.estado === 'duda') {
      return (
        <span key={i} className={`tr-doc-eq e${i}`} role="group" aria-label={t('¿Pasa la frase de {nombre}? Decide el docente.', { nombre })}>
          <MarcaEquipo equipo={i} /><span className="tr-doc-q">{t('¿Pasa?')}</span>
          <Boton alSoltar className="tr-doc si" aria-label={t('Vale la frase de {nombre}', { nombre })} title={t('Vale (tecla V)')} onPulsar={() => despachar({ tipo: 'decidir', equipo: i, vale: true })}><Check size={18} aria-hidden="true" /></Boton>
          <Boton alSoltar className="tr-doc no" aria-label={t('No vale la frase de {nombre}', { nombre })} title={t('No vale (tecla N)')} onPulsar={() => despachar({ tipo: 'decidir', equipo: i, vale: false })}><X size={18} aria-hidden="true" /></Boton>
        </span>
      );
    }
    if (partida.fase !== 'estacion' || !r) return null;
    const puedeBuena = !r.entero && e.tren.length > 0;
    const puedeGraciosa = partida.conGraciosa && !partida.solo && partida.graciosa === null && r.cuenta;
    if (!puedeBuena && !puedeGraciosa) return null;
    return (
      <span key={i} className={`tr-doc-eq e${i}`} role="group" aria-label={nombre}>
        <MarcaEquipo equipo={i} />
        {puedeBuena && <Boton alSoltar className="tr-doc" aria-label={t('Dar por buena la frase de {nombre}', { nombre })} onPulsar={() => despachar({ tipo: 'darPorBuena', equipo: i })}><ThumbsUp size={16} aria-hidden="true" />{t('Dar por buena')}</Boton>}
        {puedeGraciosa && <Boton alSoltar className="tr-doc" aria-label={t('La frase más divertida es la de {nombre}', { nombre })} onPulsar={() => despachar({ tipo: 'graciosa', equipo: i })}><Laugh size={16} aria-hidden="true" />{t('Frase más divertida')}</Boton>}
      </span>
    );
  }).filter(x => x !== null) : [];
  const centro = partida && (
    <div className={`tr-centro${expreso ? ' expreso' : ''}${docente.length > 0 ? ' con-doc' : ''}`}>
      <span className="tr-marcador e0" aria-label={t('{nombre}: {n} billetes', { nombre: nombreDe(0), n: partida.equipos[0].total })}><MarcaEquipo equipo={0} /><Billetes n={partida.equipos[0].total} /></span>
      <span className="tr-ronda">
        {partida.desempate ? t('Desempate') : expreso ? t('¡Tren expreso!') : t('Ronda {n} de {m}', { n: partida.ronda + 1, m: partida.nRondas })}
      </span>
      {!partida.solo && <span className="tr-marcador e1" aria-label={t('{nombre}: {n} billetes', { nombre: nombreDe(1), n: partida.equipos[1].total })}><MarcaEquipo equipo={1} /><Billetes n={partida.equipos[1].total} /></span>}
      {partida.fase === 'estacion' && (
        <Boton alSoltar data-foco className="tr-seguir" disabled={!puedeSeguir} onPulsar={seguir}>
          <Play size={20} aria-hidden="true" />{t('Seguir')}
        </Boton>
      )}
      {docente.length > 0 && <span className="tr-doc-centro">{docente}</span>}
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo (solo cambia con un evento o una fase)
  const ev0 = partida?.equipos[0].evento ?? null, ev1 = partida?.equipos[1].evento ?? null;
  const avisos = useMemo(() => ([0, 1] as const).map(i => {
    if (!partida) return '';
    const e = partida.equipos[i];
    if (partida.fase === 'estacion' && e.resultado) {
      const r = e.resultado;
      return r.cuenta ? t('Llega a la estación: «{frase}». {n} billetes', { frase: r.frase, n: r.billetes })
        : r.estado === 'incompleta' ? t('El tren ha llegado, pero a la frase le falta algo.') : t('Nada ha llegado a la estación.');
    }
    const ev = i === 0 ? ev0 : ev1;
    if (!ev) return '';
    const v = ev.uid !== undefined ? e.mano.vagones.find(x => x.uid === ev.uid) : null;
    if (ev.tipo === 'engancha' && v) return t('{palabra}, enganchado: el tren lleva {n}', { palabra: v.texto, n: e.tren.length });
    if (ev.tipo === 'suelta' && v) return t('{palabra}, a la mano', { palabra: v.texto });
    if (ev.tipo === 'mueve' && v) return t('{palabra}, en el sitio {k}', { palabra: v.texto, k: e.tren.indexOf(v.uid) + 1 });
    if (ev.tipo === 'lleno') return t('El tren está lleno: suelta un vagón.');
    if (ev.tipo === 'sale') return t('¡Vámonos!');
    if (ev.tipo === 'duda') return t('¿Pasa? Decide el docente.');
    if (ev.tipo === 'tope') return t('¡El otro tren ya ha salido! Quedan {s} s', { s: Math.max(0, Math.ceil((e.limite - partida.ahora) / 1000)) });
    return '';
  }) as [string, string], [ev0, ev1, partida?.fase]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── El «Repaso» del final: los enganches que se soltaron, con la forma buena ── */
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => falladasDeEquipo(partida, i).map(f => ({
      id: f.id, etiqueta: f.buena ? `${f.buena}` : f.mala,
      texto: f.buena ? <><s>{f.mala}</s> → <b>{f.buena}</b></> : f.mala,
      regla: f.regla,
    }));
    return [de(0), de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const frase = partida && terminado ? fraseDeLaPartida(partida) : null;
  const datos = partida ? [
    ...([0, 1] as const).map(i => t('{nombre}: {n} billetes', { nombre: nombreDe(i), n: partida.equipos[i].total })),
    ...(frase ? [<span key="frase" className="jg-contenido" lang="es-ES">{t('La frase de la partida:')} «{frase.frase}»</span>] : []),
  ] : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const solo = !!partida?.solo;
  const vistaJuego = solo ? 'columnas' : vista;

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {fase === 'juego' && partida.fase === 'intro' && (
        <div className="tr-capa intro">
          {vistaJuego === 'cara' && <CartelRonda partida={partida} girado />}
          <CartelRonda partida={partida} />
        </div>
      )}
      {pausa && partida.fase !== 'fin' && (
        <div className="tr-capa pausa">
          <div className="tr-pausa">
            <span className="tr-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {terminado && solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} record={record} barra={barra} reducir={reducirMov} repaso={repaso?.[0] ?? []}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !solo && (
        <FinDePartida
          className="tr-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes}
          trofeo={<span className="cu-trofeo tr-trofeo" aria-hidden="true">🚂</span>} titulo="¡Gana {nombre}!"
          datos={datos} repaso={repaso} idiomaRepaso="es" vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  const panel = (i: IndiceEquipo, girado: boolean, nombre: string) => partida && (
    <PanelTren
      equipo={i} partida={partida} girada={girado} personaje={personajes[i]} nombre={nombre}
      reducirMov={reducirMov} quieta={quieta || enCuenta} oculta={enCuenta || partida.fase === 'intro'} sel={sel[i]} onAccion={onAccion}
      efecto={efecto} nota={nota} decir={decir} colores={ajustes.propias.colores === true} teclaVamonos={TECLAS[i].ver}
    />
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda tren juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${eso ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('El tren de las frases')} lang={langRaiz}
      data-vista={vista} data-fase={fase} data-eso={eso ? 'si' : undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio tr-inicio">
          <h1 className="cu-titulo tr-titulo">{t('El tren de las frases')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="tr-portada" src={portada} alt="" draggable={false} />
            : <PortadaTren personajes={personajes} reducir={reducirMov} />}
          <div className="tr-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre tr-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="tr-como">{t('Enganchad los vagones con la palabra buena y llevad la frase al otro lado del puente. Si dos palabras no casan, el tren se parte ahí.')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('personajes')}>{t('¡A jugar!')}</Boton>
          <p className="cu-credito">Santi Pedra - AulaPro</p>
        </div>
      )}

      {fase === 'personajes' && (
        <ElegirPersonajes
          eleccion={personajes} onElegir={elegirPersonaje} nombres={nombresAmbos} vista={vista} barra={barra}
          reducir={reducirMov} onListo={() => setFase('ajustes')} onVolver={() => setFase('inicio')}
        />
      )}

      {fase === 'ajustes' && (
        <AjustesJuego
          def={DEF_TREN} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={<p className="tr-teclas">{t('Con el teclado: el equipo rojo, A y D eligen vagón, S lo engancha o lo suelta, Q y E lo mueven y W sale; el azul, ← y →, ↓, O y P, y ↑. Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`tr-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado, nombreDe(i))}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de tr-juego tr-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
          <section className="de-equipo e0" aria-label={t('Toda la clase')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
            {panel(0, false, t('Toda la clase'))}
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
          titulo={t(editando === 0 ? 'Nombre del equipo rojo' : 'Nombre del equipo azul')}
          ancho={tam.w}
          onListo={x => {
            const i = editando;
            setNombres(v => (i === 0 ? [nombreFinal(x), v[1]] : [v[0], nombreFinal(x)]));
            setEditando(null);
          }}
        />
      )}
      </I18nContext.Provider>
    </div>
  );
}

export default ElTrenDeLasFrases;
