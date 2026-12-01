/**
 * «Efecto dominó» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 10), el segundo juego de Ciencias. Cada paso de un
 * proceso natural o de una época es una ficha de dominó gigante: cada equipo las pone en pie en orden y empuja. Si el
 * orden es el bueno, cae la cadena entera con una escala de notas y, entre ficha y ficha, la frase que las une; si no,
 * la cadena se para justo en el eslabón roto, sin delatar las de detrás. Lo que se aprende es la mecánica: una cadena
 * de causas cae porque cada ficha está antes que la siguiente.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/domino.ts`) al que `useBucle` da el tiempo de juego; el
 * banco, en `lib/juegos/bancos/ciencias/cadenas*.ts`, se carga solo con el juego. Las fichas van en castellano o en
 * valenciano (ajuste «Lengua de las tarjetas», `lib/juegos/lenguaContenido.ts`): la partida juega con las cadenas ya en
 * su lengua (`cadenaEn`), el contenido lleva su `lang` y, de la cuenta atrás al final, la pantalla entera va en la
 * lengua de las tarjetas (`idiomaDeLaPartida`, `useI18nDePartida`); los ajustes, en el idioma de la app. La mitad de
 * cada equipo es `DominoPanel`.
 * Piezas comunes: `DosEquipos`, `CuentaAtras`, `AjustesJuego`, `FinDePartida` con su «Repaso» y la «Revancha con las
 * difíciles» (`bancos.ts`, solo en la memoria de la sesión). Teclado (apartado 2.4): el rojo, A y D eligen ficha, S la
 * coloca, Q quita la última y W empuja; el azul, ← y →, ↓, O y ↑. Espacio pausa e Intro sigue. Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FastForward, Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import {
  ID_DOMINO, ajustarDomino, apuntarRecordDomino, claveRecordDomino, defDomino, lenguaDeTramoDomino, poolDePartida,
} from '../../lib/juegos/dominoAjustes';
import { idiomaDeLaPartida, langDe, lenguaDeAjustes, lenguaDePartida, type LenguaContenido } from '../../lib/juegos/lenguaContenido';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import {
  cadenaDe, cadenasDePartida, dificilesDePartida, falladasDe, fechaEnTexto, huecoDe, nuevaPartidaDomino, reducirDomino, rondaActual, textoFicha, textoPista,
  type AccionDomino, type IndiceEquipo, type PartidaDomino, type ResultadoCadena,
} from '../../lib/juegos/domino';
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
import { PanelDomino } from './DominoPanel';
import { PortadaDomino } from './DominoPiezas';
import { HUECO_DOMINO } from '../../lib/juegos/dominoDibujos';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/domino.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionDomino | { tipo: 'nueva'; partida: PartidaDomino };
function reducir(p: PartidaDomino | null, a: Accion): PartidaDomino | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirDomino(p, a) : p;
}

/** Las teclas de cada equipo (apartado 2.4): elegir ficha, colocar, quitar la última y empujar. */
const TECLAS = [
  { izq: 'a', der: 'd', colocar: 's', quitar: 'q', empujar: 'w', ver: 'A D · S · Q · W', empujarVer: 'W' },
  { izq: 'arrowleft', der: 'arrowright', colocar: 'arrowdown', quitar: 'o', empujar: 'arrowup', ver: '← → · ↓ · O · ↑', empujarVer: '↑' },
] as const;

/* ── Los carteles: la cadena nueva, la Gran cadena y el desempate ── */

function CartelCadena({ partida, girado }: { partida: PartidaDomino; girado?: boolean }) {
  const { t } = useI18n();
  const r = rondaActual(partida);
  const p12 = partida.tramo === 'p12';
  const n = cadenaDe(partida, r.cadenas[0]).pasos.length;
  return (
    <div className={`do-cartel${r.gran ? ' gran' : ''}${r.desempate ? ' desempate' : ''}${girado ? ' girada' : ''}`} aria-hidden={girado || undefined}>
      <span className="do-cartel-t">
        {r.desempate ? t('¡Desempate!') : r.gran ? t('¡Gran cadena!') : t('Cadena {n} de {m}', { n: partida.ronda + 1, m: partida.nCadenas })}
      </span>
      {r.gran && <span className="do-cartel-sub">{p12 ? t('La arena corre más y las estrellas valen el doble') : t('Una ficha más, la arena corre más y las estrellas valen el doble')}</span>}
      {r.desempate && <span className="do-cartel-sub">{t('El mismo proceso para los dos equipos')}</span>}
      {!r.gran && !r.desempate && <span className="do-cartel-sub">{t('{n} fichas', { n })}</span>}
      <span className="do-cartel-fichas" aria-hidden="true">{Array.from({ length: n }, (_, k) => <span key={k} style={{ '--k': k } as CSSProperties} />)}</span>
    </div>
  );
}

/** Las estrellas de una cadena, con su desglose: «★★★ +1 dorada +1 ¡Primero! ×2». */
function Estrellas({ r }: { r: ResultadoCadena }) {
  const { t } = useI18n();
  return (
    <span className="do-estrellas">
      <span className="do-estrellas-base" aria-label={t('{n} estrellas', { n: r.base })}>{'★'.repeat(r.base)}{'☆'.repeat(3 - r.base)}</span>
      {r.dorada && <span className="do-chip oro">{t('+1 dorada')}</span>}
      {r.primero && <span className="do-chip">{t('+1 ¡Primero!')}</span>}
      {r.gran && <span className="do-chip gran">×2</span>}
      <b className="do-suma">= {r.estrellas}</b>
    </span>
  );
}

/** El repaso de una cadena: sus pasos en orden con las frases que los unen (y las fechas). */
function CadenaLeida({ partida, id }: { partida: PartidaDomino; id: string }) {
  const c = cadenaDe(partida, id);
  return (
    <div className="do-leida jg-contenido" lang={langDe(c.lengua)}>
      <p className="do-leida-p">{c.pregunta}</p>
      <ol>
        {c.pasos.map((x, k) => (
          <li key={k}>
            <b>{x.texto}{x.fecha !== undefined ? <em> {fechaEnTexto(x.fecha, c.lengua)}</em> : null}</b>
            {k < c.pasos.length - 1 && <span>{c.uniones[k]}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Lo que espera el botón «Seguir» del repaso entre cadenas: que un toque de la partida no lo pulse (ni Intro). */
const ESPERA_REPASO = 900;

/** El resultado de un equipo en el repaso entre cadenas: sus estrellas y su cadena completa con sus frases. */
function ResultadoEquipo({ partida, nombres, i, mismas }: { partida: PartidaDomino; nombres: readonly [string, string]; i: IndiceEquipo; mismas: boolean }) {
  const { t } = useI18n();
  const r = rondaActual(partida);
  const res = partida.equipos[i].resultados[partida.equipos[i].resultados.length - 1];
  return (
    <section className={`do-entre-eq e${i}`}>
      <h3>{!partida.solo && <MarcaEquipo equipo={i} />}{nombres[i]}: <b>{partida.equipos[i].total} ★</b></h3>
      {res && <Estrellas r={res} />}
      {res && !res.completa && <p className="do-entre-nota">{t('Así cae la cadena completa:')}</p>}
      {(!mismas || i === 0) && <CadenaLeida partida={partida} id={r.cadenas[i]} />}
    </section>
  );
}

/**
 * Al acabar las dos cadenas: las dos completas, lado a lado, con sus frases, y «Cambia quien toca». Cara a cara, cada
 * equipo tiene su tarjeta girada hacia él, con su cadena, y «Seguir» va en medio.
 */
function EntreCadenas({ partida, nombres, onSeguir, cara }: { partida: PartidaDomino; nombres: readonly [string, string]; onSeguir: () => void; cara?: boolean }) {
  const { t } = useI18n();
  const r = rondaActual(partida);
  const ultimo = partida.ronda === partida.plan.length - 1;
  const empatados = partida.equipos[0].total === partida.equipos[1].total;
  const hayMas = !ultimo || (empatados && !partida.solo && partida.plan.filter(x => x.desempate).length < 2);
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_REPASO); return () => window.clearTimeout(id); }, []);
  const equipos: IndiceEquipo[] = partida.solo ? [0] : [0, 1];
  const titulo = r.desempate ? t('Fin del desempate') : t('Fin de la cadena {n}', { n: partida.ronda + 1 });
  const boton = (
    <Boton alSoltar data-foco className="cu-jugar" disabled={!listo} onPulsar={onSeguir}>
      <Play size={22} aria-hidden="true" />{hayMas ? t('Seguir') : partida.solo ? t('Ver el resultado') : t('Al recuento')}
    </Boton>
  );
  if (cara && !partida.solo) {
    return (
      <div className="do-entre-cara" role="dialog" aria-modal="false" aria-label={titulo}>
        {([1, 0] as const).map(i => (
          <div key={i} className={`do-entre do-entre-mitad e${i}${i === 1 ? ' girada' : ''}`}>
            <h2 className="do-entre-t">{titulo}</h2>
            <ResultadoEquipo partida={partida} nombres={nombres} i={i} mismas={false} />
          </div>
        ))}
        <div className="do-entre-medio">
          {hayMas && <p className="do-entre-cambia">{t('¡Cambia quien toca!')}</p>}
          {boton}
        </div>
      </div>
    );
  }
  const mismas = r.cadenas[0] === r.cadenas[1];
  return (
    <div className="do-entre" role="dialog" aria-modal="false" aria-label={titulo}>
      <h2 className="do-entre-t">{titulo}</h2>
      <div className={`do-entre-cols${equipos.length === 1 || mismas ? ' una' : ''}`}>
        {equipos.map(i => <ResultadoEquipo key={i} partida={partida} nombres={nombres} i={i} mismas={mismas} />)}
      </div>
      {hayMas && !partida.solo && <p className="do-entre-cambia">{t('¡Cambia quien toca!')}</p>}
      {boton}
    </div>
  );
}

/** Lo que tarda cada cadena del recuento en sumar sus estrellas. */
const PASO_RECUENTO = 700;

/**
 * El final: las cadenas de los dos equipos vuelven a caer a la vez, cada una suma sus estrellas en el marcador con un
 * golpe, así que el resultado se ve llegar; el que gana toca la campana. Con «reducir movimiento», ya sumado.
 */
function Recuento({ partida, nombres, reducirMov, efecto, onFin }: {
  partida: PartidaDomino; nombres: readonly [string, string]; reducirMov: boolean; efecto: (e: Efecto) => void; onFin: () => void;
}) {
  const { t } = useI18n();
  const filas = partida.equipos[0].resultados.length;
  const [paso, setPaso] = useState(reducirMov ? filas : 0);
  const fin = paso >= filas;
  useEffect(() => {
    if (fin) return;
    const id = window.setTimeout(() => { setPaso(n => n + 1); efecto('tambor'); }, PASO_RECUENTO);
    return () => window.clearTimeout(id);
  }, [paso, fin, efecto]);
  const onFinRef = useRef(onFin);
  useLayoutEffect(() => { onFinRef.current = onFin; }, [onFin]);
  useEffect(() => {
    if (!fin) return;
    efecto('campana');
    const id = window.setTimeout(() => onFinRef.current(), reducirMov ? 1000 : 1800);
    return () => window.clearTimeout(id);
  }, [fin, efecto, reducirMov]);
  const suma = (i: IndiceEquipo) => partida.equipos[i].resultados.slice(0, paso).reduce((n, r) => n + r.estrellas, 0);
  const [a, b] = [suma(0), suma(1)];
  return (
    <div className="do-recuento" role="status" aria-label={t('El recuento')}>
      <span className="do-rec-t">{fin ? (a === b ? t('¡Empate!') : t('¡Gana {nombre}!', { nombre: nombres[a > b ? 0 : 1] })) : t('¿Quién suma más estrellas?')}</span>
      <div className="do-rec-tabla">
        <span className="do-rec-cab e0"><MarcaEquipo equipo={0} />{nombres[0]}</span>
        <span />
        <span className="do-rec-cab e1"><MarcaEquipo equipo={1} />{nombres[1]}</span>
        {Array.from({ length: filas }, (_, k) => {
          const vista = k < paso;
          const r0 = partida.equipos[0].resultados[k], r1 = partida.equipos[1].resultados[k];
          const ronda = partida.plan[k];
          return (
            <div key={k} className={`do-rec-fila${vista ? ' vista' : ''}`}>
              <span className="do-rec-est e0">{vista ? `+${r0.estrellas} ★` : ''}</span>
              <span className="do-rec-nombre">{ronda.desempate ? t('Desempate') : ronda.gran ? t('Gran cadena') : t('Cadena {n}', { n: k + 1 })}</span>
              <span className="do-rec-est e1">{vista ? `+${r1.estrellas} ★` : ''}</span>
            </div>
          );
        })}
        <span className="do-rec-total e0">{a} ★</span>
        <span />
        <span className="do-rec-total e1">{b} ★</span>
      </div>
    </div>
  );
}

/** El final de «Toda la clase»: las estrellas contra el récord y lo que más ha costado. */
function FinSolo({ partida, personaje, record, barra, reducir, repaso, onOtraVez, onCambiarNivel }: {
  partida: PartidaDomino; personaje: string; record: { antes: number; ahora: number } | null; barra: ReactNode; reducir: boolean;
  repaso: readonly ItemRepaso[]; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const total = partida.equipos[0].total;
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  return (
    <div className="cu-fin fp do-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '⭐'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{n} estrellas', { n: total })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{n} estrellas en {m} cadenas', { n: total, m: partida.equipos[0].resultados.length })}</span>
          {record && <span>{t('Récord de este nivel: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} data-foco className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        {repaso.length > 0 && (
          <section className="rp" aria-label={t('Repaso')}>
            <h3 className="rp-titulo">{t('Repaso')}</h3>
            <ul className="rp-lista">
              {repaso.map(it => (
                <li key={it.id} className="rp-item" lang={langDe(partida.pool[0]?.lengua ?? 'es')}>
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

export function EfectoDomino({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const lenguaInicial = lenguaDePartida(idiomaApp);
  const [ajustes, setAjustesSinMirar] = useState<Ajustes>(() => ajustarDomino(leerAjustesJuego(defDomino({ dePartida: lenguaInicial }), tramoClase)));
  // Nada que no se pueda jugar: un tema que el tramo no llena o más cadenas de las que caben sin repetir
  const setAjustes = useCallback((a: Ajustes) => setAjustesSinMirar(ajustarDomino(a)), []);
  const lenguaElegida = lenguaDeAjustes(ajustes, lenguaInicial);
  const lengua = lenguaDeTramoDomino(ajustes.tramo, lenguaElegida);
  const def = useMemo(() => defDomino({ lengua, dePartida: lenguaInicial }), [lengua, lenguaInicial]);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  // De la cuenta atrás al final, la pantalla va en la lengua de las tarjetas
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const lenguaDeLaPartida: LenguaContenido = partida?.pool[0]?.lengua ?? 'es';
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaDeLaPartida(lenguaDeLaPartida, idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && i18nJuego.lang !== 'en' ? langDe(lenguaDeLaPartida) : undefined;
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);
  const [numPartida, setNumPartida] = useState(0);
  /** La ficha elegida de cada equipo (tocar y tocar el hueco, y el teclado). */
  const [sel, setSel] = useState<[number | null, number | null]>([null, null]);
  const onSel = useCallback((i: IndiceEquipo, f: number | null) => setSel(v => (i === 0 ? [f, v[1]] : [v[0], f])), []);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const nota = useCallback((k: number) => sonarNota(k, silencioRef.current), []);
  const lenguaJuego: LenguaContenido = partida && fase !== 'inicio' && fase !== 'ajustes' ? lenguaDeLaPartida : lengua;
  const voz = useVoz(ajustes.voz ? lenguaJuego : null);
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
    guardarAjustesJuego(def, ajustes);
    const semilla = semillaNueva();
    const solo = ajustes.propias.modo === 'clase';
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaDomino({
        pool: poolDePartida(ajustes, lengua), tramo: ajustes.tramo, cadenas: ajustes.duracion, semilla, solo,
        mismo: ajustes.propias.mismo === true, vistos: leerVistos(ID_DOMINO), revancha: revancha ? dificilesDe(ID_DOMINO) : [],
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

  /* ── El bucle: el tiempo de juego, que no corre en pausa, en el repaso ni en el recuento ── */
  const corre = fase === 'juego' && !pausa && !!partida && (partida.fase === 'jugando' || partida.fase === 'intro' || partida.fase === 'cierre');
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Sonidos de la partida: el cartel de la Gran cadena, el repaso y el final ── */
  const faseP = partida?.fase;
  /** Cuándo empezó el repaso entre cadenas: Intro no lo salta hasta que «Seguir» se enciende. */
  const repasoDesde = useRef(0);
  useEffect(() => {
    if (fase !== 'juego' || !partida) return;
    if (faseP === 'intro') efecto(rondaActual(partida).gran ? 'turbo' : 'pop');
    if (faseP === 'repaso') { efecto('silbato'); repasoDesde.current = performance.now(); }
  }, [faseP]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_DOMINO, dificilesDePartida(partida));
    guardarVistos(ID_DOMINO, cadenasDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Toda la clase»: el récord, apuntado al acabar ── */
  const [record, setRecord] = useState<{ antes: number; ahora: number } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const ahora = partida.equipos[0].total;
    const antes = apuntarRecordDomino(claveRecordDomino(ajustes), ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const onAccion = useCallback((a: AccionDomino) => despachar(a), []);
  // La selección no pasa de una cadena a otra
  const seguir = useCallback(() => { setSel([null, null]); despachar({ tipo: 'seguir' }); }, []);

  /* ── Teclado: el rojo, A D S Q W; el azul, ← → ↓ O ↑ (en la mitad girada, izquierda y derecha siguen a lo que se ve) ── */
  const estado = useRef({ partida, fase, pausa, editando, sel, vista });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando, sel, vista }; });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, sel: s, vista: v } = estado.current;
      if (f !== 'juego' || !p || ed !== null || e.ctrlKey || e.metaKey || e.altKey) return;
      const enBoton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !enBoton) {
        if (p.fase === 'jugando' || p.fase === 'intro') { e.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (e.key === 'Enter' && !enBoton && p.fase === 'repaso') {
        e.preventDefault();
        if (performance.now() - repasoDesde.current < ESPERA_REPASO) return;
        setSel([null, null]);
        despachar({ tipo: 'seguir' });
        return;
      }
      if (pa || p.fase !== 'jugando') return;
      const k = e.key.toLowerCase();
      for (const i of (p.solo ? [0] : [0, 1]) as IndiceEquipo[]) {
        const tk = TECLAS[i];
        const mesa = p.equipos[i].mesa;
        // El azul, cara a cara, ve su mitad girada: izquierda y derecha, como las ve
        const girada = v === 'cara' && i === 1;
        if (k === tk.izq || k === tk.der) {
          e.preventDefault();
          const lista = mesa.bandeja;
          if (lista.length === 0) return;
          const paso = (k === tk.der) !== girada ? 1 : -1;
          const actual = s[i] !== null ? lista.indexOf(s[i]!) : -1;
          const sig = actual < 0 ? (paso > 0 ? 0 : lista.length - 1) : (actual + paso + lista.length) % lista.length;
          setSel(x => (i === 0 ? [lista[sig], x[1]] : [x[0], lista[sig]]));
          return;
        }
        if (k === tk.colocar) {
          e.preventDefault();
          const f = s[i] !== null && huecoDe(mesa, s[i]!) === -1 ? s[i]! : mesa.bandeja[0];
          if (f !== undefined) despachar({ tipo: 'colocarPrimero', equipo: i, ficha: f });
          setSel(x => (i === 0 ? [null, x[1]] : [x[0], null]));
          return;
        }
        if (k === tk.quitar) { e.preventDefault(); despachar({ tipo: 'quitarUltima', equipo: i }); return; }
        if (k === tk.empujar) { e.preventDefault(); despachar({ tipo: 'empujar', equipo: i }); return; }
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !terminado;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio' | 'terminar'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else if (que === 'terminar') despachar({ tipo: 'terminarCadena' });
    else setFase('inicio');
  });

  const alternarSilencio = () => {
    const si = !silencio;
    setSilencio(si);
    guardarSilencioJuegos(si);
  };

  const eso = esEso(partida && fase !== 'inicio' && fase !== 'ajustes' ? partida.tramo : ajustes.tramo);
  const portada = useHueco(HUECO_DOMINO('portada'));
  const quieta = pausa || partida?.fase !== 'jugando';

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && (partida.fase === 'jugando' || partida.fase === 'intro') && (
        <>
          <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
            {pausa ? <Play size={22} /> : <Pause size={22} />}
          </Boton>
          {partida.fase === 'jugando' && (
            <Boton alSoltar className={`cu-ico do-terminar${aviso === 'terminar' ? ' armada' : ''}`} aria-label={t('Terminar la cadena')} title={t('Terminar la cadena')} onPulsar={k => pedir('terminar', k)}><FastForward size={22} /></Boton>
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
          {t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : aviso === 'terminar' ? 'Toca otra vez para terminar la cadena' : 'Toca otra vez para volver al inicio')}
        </span>
      )}
    </div>
  );

  const ronda = partida ? rondaActual(partida) : null;
  const centro = partida && ronda && (
    <div className={`do-centro${ronda.gran ? ' gran' : ''}`}>
      <span className="do-marcador e0" aria-label={t('{nombre}: {n} estrellas', { nombre: nombreDe(0), n: partida.equipos[0].total })}><MarcaEquipo equipo={0} />{partida.equipos[0].total}<small>★</small></span>
      <span className="do-ronda">
        {ronda.desempate ? t('Desempate') : ronda.gran ? t('¡Gran cadena!') : t('Cadena {n} de {m}', { n: partida.ronda + 1, m: partida.nCadenas })}
      </span>
      {!partida.solo && <span className="do-marcador e1" aria-label={t('{nombre}: {n} estrellas', { nombre: nombreDe(1), n: partida.equipos[1].total })}><MarcaEquipo equipo={1} />{partida.equipos[1].total}<small>★</small></span>}
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo (solo cambia con un evento)
  const ev0 = partida?.equipos[0].evento ?? null, ev1 = partida?.equipos[1].evento ?? null;
  const avisos = useMemo(() => ([0, 1] as const).map(i => {
    const ev = i === 0 ? ev0 : ev1;
    if (!ev || !partida) return '';
    const m = partida.equipos[i].mesa;
    const c = m.cadena;
    // La pista genérica del primer hueco, la misma que enseña la mitad del equipo (DominoPanel)
    const generica = t(c.pasos.some(x => x.fecha !== undefined) ? 'Busca lo más antiguo de todo' : 'Busca el principio: lo que pasa antes que todo lo demás');
    if (ev.tipo === 'coloca' && ev.uid !== undefined && ev.hueco !== undefined && ev.hueco >= 0) return t('{ficha}, en el hueco {k}', { ficha: textoFicha(c, ev.uid), k: ev.hueco + 1 });
    if (ev.tipo === 'quita' && ev.uid !== undefined) return t('{ficha}, a la bandeja', { ficha: textoFicha(c, ev.uid) });
    if (ev.tipo === 'empuja') return t('¡Empuja!');
    if (ev.tipo === 'final') return t('Se acabó la arena: ¡empujón final!');
    if (ev.tipo === 'roto' && ev.hueco !== undefined) return t('La cadena se para en el hueco {k}. Pista: {pista}', { k: ev.hueco + 1, pista: textoPista(c, ev.hueco, null, generica) });
    if (ev.tipo === 'intrusa' && ev.uid !== undefined && m.pista) return t('{ficha} no es de esta cadena. {porque}', { ficha: textoFicha(c, ev.uid), porque: c.intrusas[m.pista.intrusa ?? 0]?.porque ?? '' });
    if (ev.tipo === 'completa') return ev.primero ? t('¡Cadena completa! ¡Primero!') : t('¡Cadena completa!');
    if (ev.tipo === 'agotada') return t('¡Se acabó la arena!');
    if (ev.tipo === 'tope') return t('El otro equipo ha terminado: quedan {s} s', { s: Math.ceil(m.arena / 1000) });
    return '';
  }) as [string, string], [ev0, ev1]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── El «Repaso» del final: dónde se paró cada cadena, bien escrito, con la frase que une los dos pasos ── */
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => falladasDe(partida, i).map(f => {
      const c = cadenaDe(partida, f.cadena);
      const id = `${f.cadena}|${f.hueco}|${f.intrusa ?? ''}`;
      if (f.intrusa !== null) {
        const x = c.intrusas[f.intrusa];
        return { id, texto: `✗ ${x.texto}`, regla: x.porque };
      }
      // En el primer hueco, el primer eslabón: lo que pasa primero y lo que lo sigue
      if (f.hueco === 0) return { id, texto: `${c.pasos[0].texto} → ${c.pasos[1].texto}`, regla: c.uniones[0] };
      return { id, texto: `${c.pasos[f.hueco - 1].texto} → ${c.pasos[f.hueco].texto}`, regla: c.uniones[f.hueco - 1] };
    });
    return [de(0), de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t('{nombre}: {n} estrellas', { nombre: nombreDe(i), n: partida.equipos[i].total })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const solo = !!partida?.solo;
  const vistaJuego = solo ? 'columnas' : vista;

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {fase === 'juego' && partida.fase === 'intro' && (
        <div className="do-capa intro">
          {vistaJuego === 'cara' && <CartelCadena partida={partida} girado />}
          <CartelCadena partida={partida} />
        </div>
      )}
      {fase === 'juego' && partida.fase === 'repaso' && (
        <div className={`do-capa entre${vistaJuego === 'cara' ? ' cara' : ''}`}>
          <EntreCadenas key={partida.ronda} partida={partida} nombres={nombresAmbos} onSeguir={seguir} cara={vistaJuego === 'cara'} />
        </div>
      )}
      {pausa && partida.fase !== 'repaso' && (
        <div className="do-capa pausa">
          <div className="do-pausa">
            <span className="do-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {fase === 'juego' && partida.fase === 'recuento' && (
        <div className="do-capa">
          <Recuento partida={partida} nombres={nombresAmbos} reducirMov={reducirMov} efecto={efecto} onFin={() => despachar({ tipo: 'fin' })} />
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
          className="do-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes}
          trofeo={<span className="cu-trofeo do-trofeo" aria-hidden="true">🔔</span>}
          datos={datos} repaso={repaso} idiomaRepaso={lenguaJuego} vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  const panel = (i: IndiceEquipo, girado: boolean, nombre: string) => partida && (
    <PanelDomino
      equipo={i} partida={partida} girada={girado} personaje={personajes[i]} nombre={nombre}
      reducirMov={reducirMov} quieta={quieta || enCuenta} oculta={enCuenta} sel={sel[i]} onSel={onSel} onAccion={onAccion}
      efecto={efecto} nota={nota} decir={decir} teclaEmpujar={TECLAS[i].empujarVer}
    />
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda domino juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${eso ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('Efecto dominó')} lang={langRaiz}
      data-vista={vista} data-fase={fase} data-eso={eso ? 'si' : undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio do-inicio">
          <h1 className="cu-titulo do-titulo">{t('Efecto dominó')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="do-portada" src={portada} alt="" draggable={false} />
            : <PortadaDomino personajes={personajes} reducir={reducirMov} />}
          <div className="do-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre do-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="do-como">{t('Cada paso de un proceso es una ficha: ponedlas en orden y empujad. Si una está fuera de su sitio, la cadena se para ahí.')}</p>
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
          def={def} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={(
            <>
              {lenguaElegida !== lengua && <p className="do-teclas">{t('Este nivel aún no tiene las tarjetas en valenciano: se juega en castellano.')}</p>}
              <p className="do-teclas">{t('Con el teclado: el equipo rojo, A y D eligen ficha, S la coloca, Q quita la última y W empuja; el azul, ← y →, ↓, O y ↑. Espacio, pausa.')}</p>
            </>
          )}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`do-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado, nombreDe(i))}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de do-juego do-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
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

export default EfectoDomino;
