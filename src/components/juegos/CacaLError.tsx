/**
 * «Caça l'error» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 5), el segundo juego de Valenciano. Cada ronda, cada
 * equipo tiene su frase (en 1.º y 2.º, un dibujo con una palabra): ¿está bien o tiene un error? El equipo toca el trozo
 * malo y elige cómo se arregla, o «Tot correcte», y apuesta 1, 2 o 3 bloques de su torre. Se revela a la vez: si
 * acierta, la torre crece; si falla, los bloques ruedan al pozo del centro, que se lleva quien acierte apostando 3.
 * La mitad de las frases están bien, y muchas llevan una forma valenciana que suena rara a quien habla castellano
 * (hui, eixir, xiquet, les dents): corregir de más se paga igual que no ver el error. Lo que se aprende es la mecánica:
 * distinguir la interferencia de la forma genuina y pensar «¿lo sé de verdad?» antes de apostar.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/caca.ts`) al que `useBucle` da el tiempo de juego; el banco
 * (`lib/juegos/bancos/valenciano/cacaBanc.ts`) se carga solo con el juego. La pantalla de cada equipo es `CacaPanel`.
 * El contenido es valenciano y, de la cuenta atrás al final, toda la pantalla va en valenciano
 * (`idiomaDeLaPartida('va')`, como «Encaixa!»); los ajustes, en el idioma de la app.
 * Teclado: el rojo, A y D por los trozos (y «Tot correcte»), S elige, Q, W y E las fichas, 1, 2 y 3 apuestan; el azul,
 * ← y →, ↓, I, O y P, y 8, 9 y 0. En 1.º y 2.º: A (sí), D (no) y S (Llest!); ←, → y ↓. Intro, «Següent»; Espacio,
 * pausa. Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Home, Maximize2, Minimize2, Pause, Pencil, Play, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { COLOR_EQUIPO, nombreFinal } from '../../lib/juegos/equipos';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import { BANC_CACA } from '../../lib/juegos/bancos/valenciano/cacaBanc';
import { candidatsDe, textCorrecte } from '../../lib/juegos/bancos/valenciano/caca';
import { DEF_CACA, ID_CACA, apuntarRecordCaca } from '../../lib/juegos/cacaAjustes';
import {
  CORTINA, REVELACIO, REVELACIO_MIN, dificilesDePartida, esP12, nomRonda, nuevaPartidaCaca, potApostar, potDecidir, queda, reducirCaca, tope, vistosDePartida,
  type AccionCaca, type IndiceEquipo, type PartidaCaca,
} from '../../lib/juegos/caca';
import { idiomaDeLaPartida } from '../../lib/juegos/lenguaContenido';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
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
import { CacaPanel } from './CacaPanel';
import { HUECO_CACA, PortadaCaca, Pou, Torre } from './CacaPiezas';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/caca.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';
const LANG = 'ca-ES-valencia';

type Accion = AccionCaca | { tipo: 'nueva'; partida: PartidaCaca };
function reducir(p: PartidaCaca | null, a: Accion): PartidaCaca | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirCaca(p, a) : p;
}

/** Las teclas de cada equipo: anterior, siguiente, elegir, las tres fichas y las tres apuestas. */
const TECLES: readonly [readonly string[], readonly string[]] = [
  ['a', 'd', 's', 'q', 'w', 'e', '1', '2', '3'],
  ['arrowleft', 'arrowright', 'arrowdown', 'i', 'o', 'p', '8', '9', '0'],
];

/** El final de «Toda la clase»: la torre de la clase contra la torre de l'error, y el récord. */
function FinSolo({ partida, personatge, record, barra, reduir, repas, onOtraVez, onCambiarNivel }: {
  partida: PartidaCaca; personatge: string; record: number | null; barra: ReactNode; reduir: boolean;
  repas: ItemRepaso[]; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [llest, setLlest] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setLlest(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const torre = partida.equips[0].torre;
  const guanya = torre > partida.torreError;
  const nou = record === null || torre > record;
  return (
    <div className="cu-fin fp ce-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${llest ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{guanya ? '🏆' : '🔍'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personatge} pose={guanya ? 'celebra' : 'triste'} alto="var(--fp-pj)" reducir={reduir} /></span></span>
        <h2 className="cu-fin-t">{guanya ? t('¡La clase gana a la torre del error!') : t('Esta vez gana la torre del error')}</h2>
        <p className="cu-fin-datos">
          <span>{t(torre === 1 ? 'La clase: {n} bloque' : 'La clase: {n} bloques', { n: torre })}</span>
          <span>{t(partida.torreError === 1 ? 'La torre del error: {n} bloque' : 'La torre del error: {n} bloques', { n: partida.torreError })}</span>
          {nou && torre > 0 ? <span>{t('¡Nuevo récord!')}</span> : record !== null && <span>{t('Récord de este nivel: {n} bloques', { n: record })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!llest} className="cu-jugar" onPulsar={onOtraVez}>{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!llest} className="cu-secundario" onPulsar={onCambiarNivel}>{t('Cambiar el nivel')}</Boton>
        </div>
        {repas.length > 0 && (
          <section className="rp" aria-label={t('Repaso')}>
            <h3 className="rp-titulo">{t('Repaso')}</h3>
            <ul className="rp-lista">
              {repas.map(r => <li key={r.id} className="rp-item" lang={LANG}><span className="rp-texto">{r.texto}</span><span className="rp-regla">{r.regla}</span></li>)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function CacaLError({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reduirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(DEF_CACA, tramoClase));
  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaDeLaPartida('va', idiomaApp) : null);
  const { t } = i18nJuego;
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nomDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const noms: [string, string] = [nomDe(0), nomDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);
  const [numPartida, setNumPartida] = useState(0);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const voz = useVoz(ajustes.voz ? 'va' : null);
  const decir = voz.disponible ? voz.decir : null;

  const { completa, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const confeti = useConfeti(lienzoRef);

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

  const solo = partida ? partida.solo : ajustes.propias.modo === 'clase';

  function empezar(revancha = false) {
    guardarAjustesJuego(DEF_CACA, ajustes);
    const esSolo = ajustes.propias.modo === 'clase';
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaCaca({
        tramo: ajustes.tramo, foco: ajustes.foco, banc: BANC_CACA, semilla: semillaNueva(), rondes: ajustes.duracion,
        limit: Number(ajustes.propias.temps ?? 25) * 1000, solo: esSolo,
        vistos: leerVistos(ID_CACA), revancha: revancha ? dificilesDe(ID_CACA) : [],
      }),
    });
    setPausa(false);
    setRecord(null);
    setCursor([0, 0]);
    setNumPartida(n => n + 1);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.fase !== 'fi';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Sonidos ── */
  const faseP = partida?.fase;
  const ronda = partida?.ronda;
  useEffect(() => {
    if (!partida || fase !== 'juego') return;
    if (faseP === 'cortina') efecto('tambor');
    if (faseP === 'revelat') {
      const rs = (partida.solo ? [0] : [0, 1]).map(i => partida.equips[i as IndiceEquipo]);
      if (rs.some(e => e.dePou > 0)) efecto('campana');
      else if (rs.some(e => e.resultat === 'perfecte')) efecto('acierto');
      else if (rs.some(e => e.resultat === 'fallo')) efecto('fallo');
      else efecto('nada');
    }
  }, [faseP, ronda]); // eslint-disable-line react-hooks/exhaustive-deps
  const nr = partida ? nomRonda(partida) : null;
  useEffect(() => {
    if (fase === 'juego' && partida?.fase === 'decidir') {
      if (nr?.tipo === 'or') efecto('turbo');
      else if (nr?.tipo === 'desempat') efecto('silbato');
    }
  }, [ronda, fase]); // eslint-disable-line react-hooks/exhaustive-deps
  // Los tres últimos segundos, con «tic»
  const quedaR = partida && partida.fase === 'decidir' ? Math.min(...(partida.solo ? [0] : [0, 1]).map(i => queda(partida, i as IndiceEquipo) ?? Infinity)) : Infinity;
  const segons = Number.isFinite(quedaR) ? Math.ceil(quedaR / 1000) : null;
  useEffect(() => { if (fase === 'juego' && segons !== null && segons > 0 && segons <= 3) efecto('tic'); }, [segons]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── El final ── */
  const terminado = partida?.fase === 'fi';
  const [record, setRecord] = useState<number | null>(null);
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_CACA, dificilesDePartida(partida));
    guardarVistos(ID_CACA, vistosDePartida(partida));
    if (partida.solo) {
      const antes = apuntarRecordCaca(partida.tramo, partida.foco, partida.equips[0].torre);
      const id = window.setTimeout(() => setRecord(antes), 0);
      return () => window.clearTimeout(id);
    }
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Las acciones de los equipos ── */
  const accio = useCallback((a: AccionCaca) => {
    if (a.tipo === 'apostar') efecto('fijar');
    else if (a.tipo === 'triar' || a.tipo === 'fitxa') efecto('pop');
    despachar(a);
  }, [efecto]);

  /* ── Teclado ── */
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);
  // El marco del teclado solo sale en el equipo que juega con teclado (con el dedo, despista)
  const [ambTeclat, setAmbTeclat] = useState<[boolean, boolean]>([false, false]);
  const estat = useRef({ partida, fase, pausa, editando, cursor, vista });
  useLayoutEffect(() => { estat.current = { partida, fase, pausa, editando, cursor, vista }; });
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, cursor: cu, vista: vi } = estat.current;
      if (f !== 'juego' || !p || ed !== null || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const enBoton = ev.target instanceof HTMLButtonElement;
      if (ev.key === ' ' && !enBoton) { if (p.fase !== 'fi') { ev.preventDefault(); setPausa(x => !x); } return; }
      if (ev.key === 'Enter' && !enBoton && p.fase === 'revelat') { ev.preventDefault(); despachar({ tipo: 'seguent' }); return; }
      if (pa || p.fase !== 'decidir') return;
      const k = ev.key.toLowerCase();
      const i = TECLES[0].includes(k) ? 0 : TECLES[1].includes(k) ? 1 : -1;
      if (i < 0 || (i === 1 && p.solo)) return;
      const eq = i as IndiceEquipo;
      if (!potDecidir(p, eq)) return;
      ev.preventDefault();
      setAmbTeclat(v => (v[eq] ? v : (eq === 0 ? [true, v[1]] : [v[0], true])));
      const n = TECLES[eq].indexOf(k);
      const e = p.equips[eq];
      // Cara a cara, el azul ve su panel girado: izquierda y derecha siguen a lo que ve
      const girat = vi === 'cara' && eq === 1;
      if (esP12(p.tramo)) {
        if (n === 0 || n === 1) {
          const si = (n === 0) !== girat;
          accio({ tipo: 'triar', equipo: eq, triat: si ? 'ok' : 'no' });
          setCursor(c => { const x: [number, number] = [...c]; x[eq] = si ? 0 : 1; return x; });
        } else if (n === 2 && potApostar(p, eq)) accio({ tipo: 'apostar', equipo: eq, n: 1 });
        return;
      }
      const opcions: (number | 'ok')[] = [...candidatsDe(e.lot), 'ok'];
      if (n === 0 || n === 1) {
        const pas = (n === 0 ? -1 : 1) * (girat ? -1 : 1);
        setCursor(c => { const x: [number, number] = [...c]; x[eq] = (c[eq] + pas + opcions.length) % opcions.length; return x; });
        efecto('tic');
      } else if (n === 2) accio({ tipo: 'triar', equipo: eq, triat: opcions[cu[eq] % opcions.length] });
      else if (n >= 3 && n <= 5) {
        const fx = typeof e.triat === 'number' ? e.fitxes[e.triat] : null;
        if (fx?.[n - 3]) accio({ tipo: 'fitxa', equipo: eq, fitxa: fx[n - 3] });
      } else if (n >= 6 && potApostar(p, eq)) accio({ tipo: 'apostar', equipo: eq, n: n - 5 });
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [accio, efecto]);
  // Ronda nueva: el cursor vuelve al primer trozo
  useEffect(() => { setCursor([0, 0]); }, [ronda]);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !terminado;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });
  const alternarSilencio = () => { const si = !silencio; setSilencio(si); guardarSilencioJuegos(si); };
  const portada = useHueco(HUECO_CACA('portada'));
  const tramoJoc = partida?.tramo ?? ajustes.tramo;
  const eso = esEso(tramoJoc);

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && partida.fase !== 'fi' && (
        <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
          {pausa ? <Play size={22} /> : <Pause size={22} />}
        </Boton>
      )}
      <Boton alSoltar className="cu-ico" aria-label={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} title={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} aria-pressed={!silencio} onPulsar={alternarSilencio}>
        {silencio ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </Boton>
      {(fase === 'juego' || fase === 'cuenta') && !solo && <BotonVista vista={vista} puedeCambiar={puedeCambiar} onCambiar={cambiarVista} disposicion="columnas" />}
      {puedeCompleta && (
        <Boton alSoltar className="cu-ico completa" aria-label={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} title={t(completa ? 'Salir de la pantalla completa' : 'Pantalla completa')} onPulsar={alternarCompleta}>
          {completa ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
        </Boton>
      )}
      <Boton alSoltar className={`cu-ico salir${aviso === 'salir' ? ' armada' : ''}`} aria-label={t('Salir')} title={t('Salir (Esc)')} onPulsar={k => pedir('salir', k)}><X size={24} /></Boton>
      {aviso && <span className="cu-confirmar" role="status">{t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : 'Toca otra vez para volver al inicio')}</span>}
    </div>
  );

  /* ── El centro: la ronda, el pozo, el tiempo y «Següent» ── */
  const horitzontal = vista === 'cara';
  const limit = partida?.limit ?? 0;
  const fraccio = partida && partida.fase === 'decidir' && Number.isFinite(quedaR)
    ? Math.max(0, Math.min(1, quedaR / (limit > 0 ? limit : tope(partida.tramo)))) : null;
  const potSeguir = !!partida && partida.fase === 'revelat' && partida.ahora >= partida.des + REVELACIO_MIN;
  const restaRev = partida && partida.fase === 'revelat' ? Math.max(0, partida.des + REVELACIO - partida.ahora) : 0;
  const buidat = !!partida && partida.fase === 'revelat' && (partida.equips[0].dePou > 0 || partida.equips[1].dePou > 0);
  const centro = partida && (
    <div className={`ce-centre${horitzontal ? ' h' : ' v'}${eso ? ' jg-eso' : ''}${terminado ? ' fi' : ''}`}>
      {!terminado && barra}
      <div className={`ce-ronda${nr?.tipo === 'or' ? ' or' : nr?.tipo === 'desempat' ? ' desempat' : ''}`} role="status">
        {nr?.tipo === 'normal' && <span>{t('Ronda {n} de {total}', { n: nr.n, total: partida.rondes })}</span>}
        {nr?.tipo === 'or' && <span className="jg-oro">{t('Lote de oro')}</span>}
        {nr?.tipo === 'desempat' && <span>{t('Desempate {n}', { n: nr.n })}</span>}
        {nr?.tipo === 'or' && <small>{esP12(partida.tramo) ? t('Cada acierto vale 2 bloques') : t('La apuesta cuenta doble')}</small>}
      </div>
      {partida.solo ? (
        <div className="ce-error-torre" aria-label={t(partida.torreError === 1 ? 'La torre del error: {n} bloque' : 'La torre del error: {n} bloques', { n: partida.torreError })}>
          <span className="ce-error-t">{t('La torre del error')}</span>
          <Torre equip="error" n={partida.torreError} nous={0} perduts={0} cap="esq" reduir={reduirMov} eso={eso} alt={horitzontal ? 120 : Math.max(160, tam.h * 0.45)} />
        </div>
      ) : !esP12(partida.tramo) && (
        <div className="ce-pou-caixa" aria-label={t(partida.pou === 1 ? 'El pozo: {n} bloque' : 'El pozo: {n} bloques', { n: partida.pou })}>
          <span className="ce-pou-t">{t('El pozo')}</span>
          <Pou n={partida.pou} eso={eso} buidat={buidat} reduir={reduirMov} />
          <small className="ce-pou-ajuda">{t('Se lo lleva quien acierta apostando 3')}</small>
        </div>
      )}
      {partida.fase === 'decidir' && fraccio !== null && (
        <div className={`ce-temps${segons !== null && segons <= 5 ? ' poc' : ''}`} role="timer" aria-label={t('Quedan {s} s', { s: segons ?? 0 })}>
          <span className="ce-temps-barra" style={{ '--f': fraccio } as CSSProperties} />
          <b>{segons}</b>
        </div>
      )}
      {partida.fase === 'revelat' && (
        <Boton alSoltar data-foco className="cu-jugar ce-seguent" disabled={!potSeguir} onPulsar={() => despachar({ tipo: 'seguent' })}>
          {t('Siguiente')}<ArrowRight size={22} aria-hidden="true" />
          <span className="ce-seguent-barra" style={{ '--f': restaRev / REVELACIO } as CSSProperties} aria-hidden="true" />
        </Boton>
      )}
    </div>
  );

  /* ── Para el lector de pantalla ── */
  const avisos = useMemo(() => (partida ? ([0, 1] as const).map(i => {
    const e = partida.equips[i];
    const ev = e.evento;
    if (!ev || partida.fase === 'decidir' && ev.tipo !== 'fixat') return '';
    if (ev.tipo === 'fixat') return t('¡Listo!');
    const frase = textCorrecte(e.lot);
    if (ev.tipo === 'acierto') return t(e.torre === 1 ? 'Perfecto: {frase}. {n} bloque' : 'Perfecto: {frase}. {n} bloques', { frase, n: e.torre });
    if (ev.tipo === 'pou') return t('Perfecto, y os lleváis el pozo: {n} bloques', { n: e.torre });
    if (ev.tipo === 'casi') return t('Casi: {regla}', { regla: e.lot.regla });
    if (ev.tipo === 'fallo') return t('Fallo: {regla}@@caca', { regla: e.lot.regla });
    return t('Sin respuesta');
  }) as [string, string] : ['', ''] as [string, string]), [partida?.equips[0].evento?.n, partida?.equips[1].evento?.n, t]); // eslint-disable-line react-hooks/exhaustive-deps

  const repas = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => partida.equips[i].fallats.slice(-5).map(({ lot, triat, fitxa }) => {
      const bona = textCorrecte(lot);
      const posat = triat === 'ok' ? t('Todo correcto') : triat === 'no' ? t('No@@caca') : typeof triat === 'number' ? `${lot.trossos[triat].text}${fitxa ? ` → ${fitxa}` : ''}` : '';
      return {
        id: lot.id,
        texto: lot.dibuix ? <><img className="ce-rp-dibuix" src={`ilustraciones/${lot.dibuix}.webp`} alt="" />{bona}</> : bona,
        etiqueta: bona, regla: lot.error === null && !lot.dibuix && lot.trossos.some(x => x.genui) ? `${t('Era correcta')}. ${lot.regla}` : lot.regla, detalle: posat ? t('Pusisteis: {forma}', { forma: posat }) : undefined,
      };
    });
    return [de(0), partida.solo ? [] : de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t(partida.equips[i].torre === 1 ? '{nombre}: {n} bloque' : '{nombre}: {n} bloques', { nombre: nomDe(i), n: partida.equips[i].torre })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const altPanel = horitzontal ? tam.h * 0.42 : tam.h * 0.8;
  const panel = (i: IndiceEquipo) => partida && (
    <CacaPanel
      p={partida} i={i} nom={solo ? t('Toda la clase') : nomDe(i)} personatge={personajes[i]} reduir={reduirMov} cursor={fase === 'juego' && ambTeclat[i] ? cursor[i] : null}
      onAccio={accio} decir={decir} estret={(horitzontal ? tam.w : tam.w / 2.6) < 560} alt={altPanel}
    />
  );
  // Al empezar el «Lot d'or» o un desempate, un cartel hasta que empieza la ronda (`CARTELL`; la pausa lo para)
  const cartell = partida && partida.fase === 'decidir' && nr && nr.tipo !== 'normal' && partida.ahora < partida.des
    ? nr.tipo === 'or' ? { text: t('Lote de oro'), sub: esP12(partida.tramo) ? t('Cada acierto vale 2 bloques') : t('La apuesta cuenta doble y el pozo es de quien acierte'), or: true }
      : { text: t('Desempate {n}', { n: nr.n }), sub: t('Gana quien tenga la torre más alta'), or: false }
    : null;
  const capes = partida && (
    <>
      {enCuenta && <CuentaAtras vista={solo ? 'columnas' : vista} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {pausa && fase === 'juego' && partida.fase !== 'fi' && (
        <div className="cj-capa pausa ce-pausa">
          <div className="cj-pausa">
            <span className="cj-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {cartell && fase === 'juego' && (
        <div className={`ce-cartell${cartell.or ? ' or' : ''}`} role="status">
          <b>{cartell.text}</b><span>{cartell.sub}</span>
        </div>
      )}
      {partida.fase === 'cortina' && !reduirMov && <div className="ce-cortina" aria-hidden="true" style={{ '--dura': `${CORTINA}ms` } as CSSProperties} />}
      {terminado && solo && (
        <FinSolo
          partida={partida} personatge={personajes[0]} record={record} barra={barra} reduir={reduirMov}
          repas={repas?.[0] ?? []} onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && !solo && partida.ganador && (
        <FinDePartida
          className="ce-fin" vista={vista} ganador={partida.ganador} nombres={noms} personajes={personajes} titulo="¡Gana {nombre}!"
          datos={datos} repaso={repas} idiomaRepaso="va" vozRepaso={ajustes.voz} barra={barra} reducir={reduirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda caca juego-abierto${reduirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${eso ? ' eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('Caza el error')} lang={enLaPartida && i18nJuego.lang !== 'en' ? LANG : undefined}
      data-vista={vista} data-fase={fase} data-tramo={tramoJoc}
      style={{ '--ce-c0': COLOR_EQUIPO[0], '--ce-c1': COLOR_EQUIPO[1] } as CSSProperties}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio ce-inicio">
          <h1 className="cu-titulo ce-titol" lang={LANG}>Caça l’error</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada ? <img className="ce-portada-img" src={portada} alt="" draggable={false} /> : <PortadaCaca personatges={personajes} reduir={reduirMov} />}
          <div className="ce-equips">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre ce-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nomDe(i) })} onPulsar={() => setEditando(i)}>
                <MarcaEquipo equipo={i} /><span>{nomDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="ce-com">{t('Cada equipo tiene su frase: ¿está bien o tiene un error? Apostad bloques de vuestra torre. Cuidado: muchas están bien, y no se sabe cuántas.')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('personajes')}>{t('¡A jugar!')}</Boton>
          <p className="cu-credito">Santi Pedra - AulaPro</p>
        </div>
      )}

      {fase === 'personajes' && (
        <ElegirPersonajes
          eleccion={personajes} onElegir={elegirPersonaje} nombres={noms} vista={vista} barra={barra}
          reducir={reduirMov} onListo={() => setFase('ajustes')} onVolver={() => setFase('inicio')}
        />
      )}

      {fase === 'ajustes' && (
        <AjustesJuego
          def={DEF_CACA} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={<p className="ce-ajuda-tecles">{t('Con el teclado: el equipo rojo, A y D para moverse por la frase, S para elegir, Q, W y E para las fichas y 1, 2 y 3 para apostar; el azul, las flechas, I, O y P, y 8, 9 y 0. Intro, siguiente; Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`ce-joc${enCuenta ? ' ce-compte' : ''}${eso ? ' jg-eso' : ''}`} vista={vista} disposicion="columnas" nombres={noms} avisos={avisos}
          equipo={i => panel(i)} centro={centro}
        >
          {capes}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de ce-joc ce-solo${enCuenta ? ' ce-compte' : ''}${eso ? ' jg-eso' : ''}`} data-vista={vista} data-disposicion="solo-caca">
          <section className="de-equipo e0" aria-label={t('Toda la clase')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
            {panel(0)}
            <span className="sr-only" role="status" aria-live="polite">{avisos[0]}</span>
          </section>
          <div className="de-centro">{centro}</div>
          {capes}
        </div>
      )}

      {editando !== null && (
        <EditorNombre
          inicial={nombres[editando] ?? ''} color={editando === 0 ? '#dc2626' : '#2563eb'}
          titulo={t(editando === 0 ? 'Nombre del equipo rojo' : 'Nombre del equipo azul')} ancho={tam.w}
          onListo={x => { const i = editando; setNombres(v => (i === 0 ? [nombreFinal(x), v[1]] : [v[0], nombreFinal(x)])); setEditando(null); }}
        />
      )}
      </I18nContext.Provider>
    </div>
  );
}

export default CacaLError;
