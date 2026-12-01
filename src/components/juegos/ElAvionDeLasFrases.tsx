/**
 * «El avión de las frases» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 8), el segundo juego de inglés. Cada equipo
 * pilota una avioneta con una pancarta por un cielo de globos con palabras y los coge **en el orden de la frase**:
 * cada globo cogido se cuelga de la pancarta y ya no se quita, así que hay que tener la frase en la cabeza antes de
 * despegar. Algunos globos son trampa (formas casi iguales: «is» si en el billete hay dos gatos). Lo que se aprende es
 * la mecánica: decidir **qué viene después** en una frase inglesa.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/avion.ts`) al que `useBucle` da el tiempo de juego; el banco,
 * en `lib/juegos/bancos/ingles/avion-*.ts`, se carga solo con el juego. El cielo de cada equipo es `PanelAvion`.
 * Piezas comunes: `DosEquipos`, `CuentaAtras`, `AjustesJuego`, `FinDePartida` con su «Repaso» y la «Revancha con las
 * difíciles» (`bancos.ts`, solo en la memoria de la sesión), `ElegirPersonajes` (el personaje es el piloto).
 * Teclado: el rojo elige globo con A y D y vuela a por él con W; el azul, con ← y → y ↑ (en la mitad girada, ← y →
 * siguen a lo que se ve). Espacio, pausa. Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SkipForward, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import '../../estilos/avion.css';
import { useI18n } from '../../i18n';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dadosDe, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import {
  dificilesDePartida, fraseBuena, frasesHechas, masCostaron, nuevaPartidaAvion, quedaDe, reducirAvion, reglaDeRepaso, saltadasDePartida, textoPancarta,
  type AccionAvion, type IndiceEquipo, type PartidaAvion, type Viento,
} from '../../lib/juegos/avion';
import { FRASES_AVION, textoRegla } from '../../lib/juegos/bancos/ingles/avion-banco';
import { DEF_AVION, ID_AVION, apuntarRecordAvion, recorridoDe } from '../../lib/juegos/avionAjustes';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { nombreFinal } from '../../lib/juegos/equipos';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { formaDePanel } from '../../lib/juegos/vista';
import { useVoz } from '../../lib/juegos/voz';
import { useBucle } from '../../hooks/useBucle';
import { AjustesJuego } from './AjustesJuego';
import { Avioneta, HUECO_AVION } from './AvionPiezas';
import { PanelAvion } from './AvionPanel';
import { Boton } from './Boton';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos, MarcaEquipo } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { ElegirPersonajes } from './ElegirPersonajes';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import { Personaje } from './Personaje';
import type { ItemRepaso } from './Repaso';
import { ESPERA_CONFIRMAR, useConfeti, useEleccionPersonajes, useHueco, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionAvion | { tipo: 'nueva'; partida: PartidaAvion };
function reducir(p: PartidaAvion | null, a: Accion): PartidaAvion | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirAvion(p, a) : p;
}

const reloj = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const idiomaDe = (lang: string): 'es' | 'ca' | 'en' => (lang === 'ca' || lang === 'en' ? lang : 'es');

/* ── El final de «Toda la clase»: las frases contra el récord ── */

function FinSolo({ partida, personaje, record, barra, reducir, idioma, onOtraVez, onCambiarNivel }: {
  partida: PartidaAvion; personaje: string; record: { antes: number; ahora: number } | null; barra: ReactNode; reducir: boolean;
  idioma: 'es' | 'ca' | 'en'; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const e = partida.equipos[0];
  const hechas = frasesHechas(e);
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  const costaron = masCostaron(e);
  return (
    <div className="cu-fin fp av-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '⭐'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{n} frases en 5 minutos', { n: hechas })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{n} frases · {e} estrellas', { n: hechas, e: e.estrellas })}</span>
          {record && <span>{t('Récord de este nivel: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} data-foco className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        {costaron.length > 0 && (
          <section className="rp" aria-label={t('Repaso')}>
            <h3 className="rp-titulo">{t('Repaso')}</h3>
            <ul className="rp-lista">
              {costaron.map(c => {
                const f = partida.banco.find(x => x.id === c.frase) ?? FRASES_AVION.find(x => x.id === c.frase);
                const r = reglaDeRepaso(f, c);
                return (
                  <li key={c.id} className="rp-item">
                    <span className="rp-texto" lang="en-GB">{f ? fraseBuena(f) : c.palabra}</span>
                    <span className="rp-regla">{textoRegla(r.regla, idioma, r)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/* ── El juego ── */

export function ElAvionDeLasFrases({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { t, lang } = useI18n();
  const idioma = idiomaDe(lang);
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  const forma = formaDePanel(vista, tam.w, tam.h);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(DEF_AVION, tramoClase));
  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);
  const [numPartida, setNumPartida] = useState(0);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const voz = useVoz(ajustes.voz ? 'en' : null);
  const solo = !!partida?.solo;
  // Con dos equipos, las voces se pisarían: solo se lee sola la frase con toda la clase
  const decir = voz.disponible && solo ? voz.decir : null;

  const { completa: enCompleta, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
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
  }, [fase]);

  function empezar(revancha = false) {
    guardarAjustesJuego(DEF_AVION, ajustes);
    const { recorrido, minutos } = recorridoDe(ajustes.duracion);
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaAvion({
        tramo: ajustes.tramo, foco: ajustes.foco, frases: FRASES_AVION, semilla: semillaNueva(), recorrido, minutos,
        viento: (['suave', 'normal', 'fuerte'].includes(String(ajustes.propias.viento)) ? ajustes.propias.viento : 'normal') as Viento,
        quieto: reducirMov, solo: ajustes.propias.modo === 'clase', revancha: revancha ? dificilesDe(ID_AVION) : [], vistos: leerVistos(ID_AVION),
      }),
    });
    setPausa(false);
    setNumPartida(n => n + 1);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), [setFase]);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.estado === 'jugando';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── El final ── */
  const terminado = partida?.estado === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_AVION, dificilesDePartida(partida));
    guardarVistos(ID_AVION, dadosDe(partida.reparto));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Toda la clase»: el récord, al acabar ── */
  const [record, setRecord] = useState<{ antes: number; ahora: number } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const ahora = frasesHechas(partida.equipos[0]);
    const antes = apuntarRecordAvion(partida.tramo, partida.foco, ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Las acciones de los equipos ── */
  const onCielo = useCallback((i: IndiceEquipo, w: number, h: number) => despachar({ tipo: 'cielo', equipo: i, w, h }), []);
  const onApuntar = useCallback((i: IndiceEquipo, x: number, y: number) => despachar({ tipo: 'apuntar', equipo: i, x, y }), []);
  const onPerseguir = useCallback((i: IndiceEquipo, globo: string) => despachar({ tipo: 'perseguir', equipo: i, globo }), []);
  const ahoraRef = useRef(0);
  useLayoutEffect(() => { ahoraRef.current = partida?.ahora ?? 0; });
  const onSaltar = useCallback((i: IndiceEquipo) => despachar({ tipo: 'saltar', equipo: i, ahora: ahoraRef.current }), []);
  /*
   * «Saltar esta frase» es del docente (por si el banco castiga una frase correcta): va en la barra común, no en el
   * cielo de cada equipo, donde el alumnado lo pulsaba para probar. Con dos equipos abre «¿De qué equipo?»; con toda la
   * clase, pide un segundo toque. Una frase saltada no acerca el final del recorrido.
   */
  const [saltar, setSaltar] = useState(false);
  useEffect(() => {
    if (!saltar) return;
    const id = window.setTimeout(() => setSaltar(false), ESPERA_CONFIRMAR * 2);
    return () => window.clearTimeout(id);
  }, [saltar]);

  /* ── Teclado: rojo A, D y W; azul ←, → y ↑ (en la mitad girada, ← y → siguen a lo que se ve); Espacio, pausa ── */
  const estado = useRef({ partida, fase, pausa, editando, vista });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando, vista }; });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, vista: v } = estado.current;
      if (f !== 'juego' || !p || ed !== null || e.ctrlKey || e.metaKey || e.altKey || p.estado !== 'jugando') return;
      const enBoton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !enBoton) { e.preventDefault(); setPausa(x => !x); return; }
      if (pa) return;
      const k = e.key.toLowerCase();
      const azulGirado = v === 'cara' && !p.solo;
      const mapa: Record<string, [IndiceEquipo, 'izq' | 'der' | 'ir']> = {
        a: [0, 'izq'], d: [0, 'der'], w: [0, 'ir'],
        arrowleft: [p.solo ? 0 : 1, 'izq'], arrowright: [p.solo ? 0 : 1, 'der'], arrowup: [p.solo ? 0 : 1, 'ir'],
      };
      const m = mapa[k];
      if (!m) return;
      e.preventDefault();
      const [eq, que] = m;
      if (que === 'ir') { despachar({ tipo: 'ir', equipo: eq }); return; }
      // En la mitad girada, la izquierda que se ve es la derecha del cielo
      const derecha = que === 'der' ? 1 : -1;
      despachar({ tipo: 'cursor', equipo: eq, paso: (eq === 1 && azulGirado ? -derecha : derecha) as 1 | -1 });
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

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

  const eso = esEso(partida && fase !== 'inicio' && fase !== 'ajustes' ? partida.tramo : ajustes.tramo);
  const portada = useHueco(HUECO_AVION('portada'));
  const trofeoImg = useHueco(HUECO_AVION('trofeo'));

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && partida.estado === 'jugando' && (
        <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
          {pausa ? <Play size={22} /> : <Pause size={22} />}
        </Boton>
      )}
      {fase === 'juego' && partida && partida.estado === 'jugando' && !pausa && (
        <span className="av-saltar-caja">
          <Boton
            alSoltar className={`cu-ico${saltar ? ' armada' : ''}`} aria-expanded={solo ? undefined : saltar}
            aria-label={t(solo && saltar ? 'Toca otra vez para saltar la frase' : 'Saltar una frase (docente)')} title={t('Saltar una frase (docente)')}
            onPulsar={teclado => {
              if (solo && (saltar || teclado)) { setSaltar(false); onSaltar(0); } else setSaltar(x => !x);
            }}
          ><SkipForward size={22} /></Boton>
          {saltar && !solo && (
            <span className="av-saltar-menu" role="group" aria-label={t('Saltar una frase (docente)')}>
              <span className="av-saltar-t">{t('¿De qué equipo?')}</span>
              {([0, 1] as const).map(i => {
                const puede = partida.equipos[i].fase === 'vuela' || partida.equipos[i].fase === 'despega';
                return (
                  <Boton key={i} alSoltar className={`av-saltar-eq e${i}`} disabled={!puede} onPulsar={() => { setSaltar(false); onSaltar(i); }}>
                    <MarcaEquipo equipo={i} />{t('Saltar la frase de {nombre}', { nombre: nombreDe(i) })}
                  </Boton>
                );
              })}
            </span>
          )}
          {saltar && solo && <span className="cu-confirmar" role="status">{t('Toca otra vez para saltar la frase')}</span>}
        </span>
      )}
      <Boton alSoltar className="cu-ico" aria-label={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} title={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} aria-pressed={!silencio} onPulsar={alternarSilencio}>
        {silencio ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </Boton>
      {(fase === 'juego' || fase === 'cuenta') && !solo && <BotonVista vista={vista} puedeCambiar={puedeCambiar} onCambiar={cambiarVista} />}
      {puedeCompleta && (
        <Boton alSoltar className="cu-ico completa" aria-label={t(enCompleta ? 'Salir de la pantalla completa' : 'Pantalla completa')} title={t(enCompleta ? 'Salir de la pantalla completa' : 'Pantalla completa')} onPulsar={alternarCompleta}>
          {enCompleta ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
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

  const queda = partida ? quedaDe(partida) : null;
  // Al acabar, el marcador y la barra se van: el final lleva los suyos (dos barras se tapaban)
  const centro = partida && terminado ? <div className="av-centro vacio" /> : partida && (
    <div className="av-centro">
      <span className="av-marcador e0" aria-label={t('{nombre}: {n} estrellas', { nombre: solo ? t('Toda la clase') : nombreDe(0), n: partida.equipos[0].estrellas })}>
        {!solo && <MarcaEquipo equipo={0} />}<b aria-hidden="true">★</b>{partida.equipos[0].estrellas}
      </span>
      {queda !== null && (
        <span className={`av-reloj${partida.limite !== null ? ' limite' : ''}`} aria-label={t('Quedan {s} segundos', { s: Math.ceil(queda / 1000) })}>
          {partida.limite !== null && partida.duracion === 0 ? '⏱ ' : ''}{reloj(queda)}
        </span>
      )}
      {!solo && (
        <span className="av-marcador e1" aria-label={t('{nombre}: {n} estrellas', { nombre: nombreDe(1), n: partida.equipos[1].estrellas })}>
          <MarcaEquipo equipo={1} /><b aria-hidden="true">★</b>{partida.equipos[1].estrellas}
        </span>
      )}
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo
  const ev0 = partida?.equipos[0].evento?.n ?? 0, ev1 = partida?.equipos[1].evento?.n ?? 0;
  const avisos = useMemo(() => ([0, 1] as const).map(i => {
    const e = partida?.equipos[i];
    const ev = e?.evento;
    if (!e || !ev) return '';
    const pancarta = textoPancarta(e.pancarta);
    switch (ev.tipo) {
      case 'nueva': return t('Frase nueva: {n} globos', { n: e.globos.filter(g => g.estado === 'libre').length });
      case 'pop': case 'dorada': return t('Pancarta: {p}', { p: pancarta });
      case 'completa': {
        const m = e.frase.billete.marca;
        return t(m === '?' ? 'Pancarta: {p}. ¡Falta el signo de interrogación!' : m === '' ? 'Pancarta: {p}. ¡Falta la estrella!' : 'Pancarta: {p}. ¡Falta el punto!', { p: pancarta });
      }
      case 'revienta': {
        const pq = e.porque;
        return t('{w} no va aquí: {regla}', { w: ev.palabra ?? '', regla: pq ? textoRegla(pq.regla, idioma, { w: pq.palabra, bien: pq.bien, ej: pq.ej }) : '' });
      }
      case 'rizo': return t('¡Frase completa! {f}', { f: fraseBuena(e.frase) });
      case 'sinGasolina': return t('Sin combustible. La frase era: {f}', { f: fraseBuena(e.frase) });
      case 'saltada': return t('Frase saltada. Era: {f}', { f: fraseBuena(e.frase) });
      case 'listo': return t('¡Recorrido terminado!');
    }
    return '';
  }) as [string, string], [ev0, ev1]); // eslint-disable-line react-hooks/exhaustive-deps

  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => masCostaron(partida.equipos[i]).map(c => {
      const f = partida.banco.find(x => x.id === c.frase);
      const r = reglaDeRepaso(f, c);
      return { id: c.id, texto: f ? fraseBuena(f) : c.palabra, regla: textoRegla(r.regla, idioma, r) };
    });
    return [de(0), de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const saltadas = partida && terminado ? saltadasDePartida(partida) : [];
  const datos = partida ? [
    ...([0, 1] as const).map(i => t('{nombre}: {e} estrellas · {n} frases · {f} fallos', { nombre: nombreDe(i), e: partida.equipos[i].estrellas, n: frasesHechas(partida.equipos[i]), f: partida.equipos[i].fallosTotales })),
    ...(saltadas.length > 0 ? [t('Frases saltadas (revisar el banco): {lista}', { lista: saltadas.map(id => partida.banco.find(f => f.id === id)).filter(Boolean).map(f => fraseBuena(f!)).join(' · ') })] : []),
  ] : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const vistaJuego = solo ? 'columnas' : vista;
  const colores = ajustes.propias.colores !== false && !eso;

  const panel = (i: IndiceEquipo, girado: boolean) => partida && (
    <PanelAvion
      i={i} partida={partida} girado={girado} nombre={solo ? t('Toda la clase') : nombreDe(i)} personaje={personajes[i]}
      forma={solo ? 'ancho' : forma} reducirMov={reducirMov} colores={colores} oculto={enCuenta} pausa={pausa} solo={solo} idioma={idioma}
      onCielo={onCielo} onApuntar={onApuntar} onPerseguir={onPerseguir} efecto={efecto} decir={decir} oir={voz.disponible ? voz.decir : null}
    />
  );

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {pausa && !terminado && (
        <div className="av-capa pausa">
          <div className="av-pausa">
            <span className="av-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {terminado && partida.ganador && solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} record={record} barra={barra} reducir={reducirMov} idioma={idioma}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !solo && (
        <FinDePartida
          className="av-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes}
          trofeo={trofeoImg ? <img className="av-trofeo-img" src={trofeoImg} alt="" draggable={false} /> : undefined}
          datos={datos} repaso={repaso} idiomaRepaso="en" idiomaReglaRepaso={null} vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda avion juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${eso ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('El avión de las frases')}
      data-vista={vista} data-fase={fase}
      onContextMenu={e => e.preventDefault()}
    >
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio av-inicio">
          <h1 className="cu-titulo av-titulo">{t('El avión de las frases')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="av-portada" src={portada} alt="" draggable={false} />
            : <PortadaCodigo personajes={personajes} reducir={reducirMov} />}
          <div className="av-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre av-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="av-como">{t('Pilotad la avioneta y coged los globos en el orden de la frase. Lo que se cuelga de la pancarta ya no se quita: ¡pensad la frase antes de despegar!')}</p>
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
          def={DEF_AVION} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={<p className="av-teclas">{t('Con el teclado: el equipo rojo elige globo con A y D y vuela a por él con W; el azul, con ← y → y ↑. Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`av-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado)} centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de av-juego av-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
          <section className="de-equipo e0" aria-label={t('Toda la clase')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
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
          titulo={t(editando === 0 ? 'Nombre del equipo rojo' : 'Nombre del equipo azul')}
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

/** La portada de código: un cielo con globos de palabras y las dos avionetas con sus pilotos. */
function PortadaCodigo({ personajes, reducir }: { personajes: readonly [string, string]; reducir: boolean }) {
  return (
    <div className="av-portada-codigo" aria-hidden="true">
      <span className="av-fondo"><span className="av-nube n1" /><span className="av-nube n2" /><span className="av-nube n3" /><span className="av-sol" /><span className="av-colinas" /></span>
      {['walks', 'to', 'walk', 'school'].map((w, k) => (
        <span key={w} className={`av-portada-globo g${k}`} style={{ '--g-c': ['#f87171', '#fbbf24', '#4ade80', '#38bdf8', '#a78bfa'][k] } as CSSProperties} lang="en-GB">
          <span className="av-globo-cuerpo"><span className="av-globo-w">{w}</span></span><span className="av-globo-hilo" />
        </span>
      ))}
      <span className="av-portada-avion a0"><Avioneta equipo={0} personaje={personajes[0]} pose="quieto" reducir={reducir} /><span className="av-cola" lang="en-GB">He always</span></span>
      <span className="av-portada-avion a1"><Avioneta equipo={1} personaje={personajes[1]} pose="quieto" reducir={reducir} /></span>
    </div>
  );
}

export default ElAvionDeLasFrases;
