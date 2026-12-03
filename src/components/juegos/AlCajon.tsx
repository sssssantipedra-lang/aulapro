/**
 * «¡Al cajón!» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 9), el primer juego de Ciencias. Caen en paracaídas seres
 * vivos, materiales, ríos, oficios o sustancias, cada vez más deprisa, y cada equipo los manda a su caja antes de que
 * aterricen. En la tercera ronda cambia la regla con las mismas tarjetas («¡Ahora, por cómo nacen!»): la ballena, que
 * iba con los mamíferos, ahora va con los vivíparos. Lo que se aprende es la mecánica: clasificar es aplicar un
 * criterio, y las doradas son los casos frontera (el murciélago, el pingüino) donde se aprende el rasgo que decide.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/cajon.ts`) al que `useBucle` da el tiempo de juego; los
 * bancos, en `lib/juegos/bancos/ciencias/`, se cargan solo con el juego. Las tarjetas van en castellano o en valenciano
 * (ajuste «Lengua de las tarjetas», `lib/juegos/lenguaContenido.ts`, 1-12-2026): la partida juega con la colección ya
 * en su lengua (`coleccionEn`), el contenido lleva su `lang` y, de la cuenta atrás al final, la pantalla entera va en
 * la lengua de las tarjetas (`idiomaDeLaPartida`, `useI18nDePartida`); los ajustes, en el idioma de la app. La
 * pantalla de cada equipo es `CajonPanel`.
 * Piezas comunes: `DosEquipos`, `CuentaAtras`, `AjustesJuego`, `FinDePartida` con su «Repaso» y la «Revancha con las
 * difíciles» (`bancos.ts`, solo en la memoria de la sesión). Teclado: el rojo, 1 a 5 y Q (Desafío); el azul, 6, 7, 8,
 * 9 y 0 (o el teclado numérico) y P; Espacio pausa e Intro sigue. Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FastForward, Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { formaDePanel } from '../../lib/juegos/vista';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { ID_CAJON, apuntarRecordCajon, coleccionDePartida, defCajon, lenguaDeTramo } from '../../lib/juegos/cajonAjustes';
import { coleccionEn, nombreEjemplar } from '../../lib/juegos/bancos/ciencias/lengua';
import { idiomaDeLaPartida, langDe, lenguaDeAjustes, lenguaDePartida, type LenguaContenido } from '../../lib/juegos/lenguaContenido';
import { azarConSemilla, semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe } from '../../lib/juegos/bancos';
import {
  INTRO_CAMBIO, VELOCIDADES, cajasDe, criterioActual, dificilesDePartida, ejemplarDe,
  enTurbo, esRondaDorada, falladasDe, nuevaPartidaCajon, porQue, reducirCajon, restante,
  type AccionCajon, type IndiceEquipo, type PartidaCajon, type Velocidad,
} from '../../lib/juegos/cajon';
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
import { IconoCaja, Paracaidas, TarjetaCajon } from './CajonPiezas';
import { HUECO_CAJON } from '../../lib/juegos/cajonDibujos';
import { PanelCajon } from './CajonPanel';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/cajon.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionCajon | { tipo: 'nueva'; partida: PartidaCajon };
function reducir(p: PartidaCajon | null, a: Accion): PartidaCajon | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirCajon(p, a) : p;
}

const segundos = (ms: number) => Math.ceil(ms / 1000);
const reloj = (ms: number) => { const s = segundos(ms); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
/** Las teclas de las cajas de cada equipo. */
const TECLAS: readonly [readonly string[], readonly string[]] = [['1', '2', '3', '4', '5'], ['6', '7', '8', '9', '0']];
const TECLA_DESAFIO = ['Q', 'P'] as const;

/* ── Los carteles de la partida: la ronda nueva, el cambio de regla, el repaso entre rondas y la balanza ── */

/** El cartel de una ronda: «¡Ronda 2!», «¡Cambio de regla!», «¡Ronda dorada!» o «¡Ronda relámpago!». */
function CartelRonda({ partida, girado }: { partida: PartidaCajon; girado?: boolean }) {
  const { t } = useI18n();
  const c = partida.coleccion;
  const crit = criterioActual(partida);
  const cambio = partida.ronda === 3 && c.criterios.length > 1;
  const dorada = esRondaDorada(c, partida.ronda);
  const relampago = partida.ronda === 4;
  const lang = langDe(c.lengua ?? 'es');
  return (
    <div className={`cj-cartel${cambio ? ' cambio' : ''}${dorada ? ' dorada' : ''}${girado ? ' girada' : ''}`} aria-hidden={girado || undefined}>
      <span className="cj-cartel-t">
        {relampago ? t('¡Ronda relámpago!') : cambio ? t('¡Cambio de regla!') : dorada ? t('¡Ronda dorada!') : t('¡Ronda {n}!', { n: partida.ronda })}
      </span>
      {cambio && <span className="cj-cartel-regla jg-contenido" lang={lang}>{crit.regla}</span>}
      {dorada && <span className="cj-cartel-sub">{t('Salen el doble de doradas: valen 3 puntos')}</span>}
      {relampago && <span className="cj-cartel-sub">{t('Empate: 30 segundos para desempatar')}</span>}
      {(cambio || dorada || relampago || partida.ronda > 1) && !girado && (
        <span className="cj-cartel-cajas" aria-hidden="true">
          {crit.cajas.map(x => <span key={x.valor} className="cj-cartel-caja"><IconoCaja caja={x} /><b className="jg-contenido" lang={lang}>{x.etiqueta}</b></span>)}
        </span>
      )}
    </div>
  );
}

/** El repaso entre rondas: hasta 4 tarjetas en su caja, con su explicación, y «Cambia quien toca». */
function EntreRondas({ partida, nombres, onSeguir, girado }: { partida: PartidaCajon; nombres: readonly [string, string]; onSeguir: () => void; girado?: boolean }) {
  const { t } = useI18n();
  const eso = esEso(partida.tramo);
  const p12 = partida.tramo === 'p12';
  const lengua = partida.coleccion.lengua ?? 'es';
  const lang = langDe(lengua);
  const empatados = partida.equipos[0].puntos === partida.equipos[1].puntos;
  const hayMas = partida.ronda < 3 || (partida.ronda === 3 && empatados && !partida.solo);
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), 900); return () => window.clearTimeout(id); }, []);
  if (girado) {
    return (
      <div className="cj-entre-espejo" aria-hidden="true">
        <span className="cj-entre-t">{t('Fin de la ronda {n}', { n: partida.ronda })}</span>
        {hayMas && <span className="cj-entre-cambia">{t('¡Cambia quien toca!')}</span>}
      </div>
    );
  }
  return (
    <div className="cj-entre" role="dialog" aria-modal="false" aria-label={t('Fin de la ronda {n}', { n: partida.ronda })}>
      <h2 className="cj-entre-t">{partida.ronda === 4 ? t('Fin de la ronda relámpago') : t('Fin de la ronda {n}', { n: partida.ronda })}</h2>
      <p className="cj-entre-marcador">
        {(partida.solo ? [0] as const : [0, 1] as const).map(i => (
          <span key={i} className={`cj-entre-eq e${i}`}>{!partida.solo && <MarcaEquipo equipo={i} />}{nombres[i]}: <b>{partida.equipos[i].puntos}</b></span>
        ))}
      </p>
      {partida.entre.length === 0
        ? <p className="cj-entre-nada">{t('¡Sin dudas en esta ronda!')}</p>
        : (
          <>
            <h3 className="cj-entre-sub">{t('Repaso: cada una en su caja')}</h3>
            <ul className="cj-entre-lista">
              {partida.entre.map(x => {
                const pq = porQue(partida.coleccion, x.ej, x.crit);
                return (
                  <li key={`${x.ej}|${x.crit}`} className="cj-entre-item">
                    <TarjetaCajon ejemplar={ejemplarDe(partida.coleccion, x.ej)} eso={eso} lengua={lengua} className="mini" />
                    <span className="cj-pq-flecha" aria-hidden="true">→</span>
                    <span className="cj-entre-caja">
                      {!eso && <IconoCaja caja={pq.caja} />}
                      <b className="jg-contenido" lang={lang}>{pq.caja.etiqueta}</b>
                      {!p12 && <small className="jg-contenido" lang={lang}>{pq.nota ?? pq.rasgo}</small>}
                      {p12 && pq.nota && <small className="jg-contenido" lang={lang}>{pq.nota}</small>}
                    </span>
                    {x.veces === 2 && <span className="cj-entre-dos" title={t('Les ha costado a los dos equipos')}>×2</span>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      {hayMas && <p className="cj-entre-cambia">{t('¡Cambia quien toca!')}</p>}
      <Boton alSoltar data-foco className="cu-jugar" disabled={!listo} onPulsar={onSeguir}>
        <Play size={22} aria-hidden="true" />{hayMas ? t('Seguir') : t('A la balanza')}
      </Boton>
    </div>
  );
}

/** Cuánto dura la balanza: las tarjetas acertadas caen de una en una y, al final, se inclina. */
const CAIDA_BALANZA = 260;
const MAX_BALANZA = 14;

/**
 * La balanza del final: las tarjetas acertadas de cada equipo caen de una en una en su platillo, con su peso en
 * puntos; no se sabe hacia dónde se inclina hasta el final. Con «reducir movimiento», ya inclinada.
 */
function Balanza({ partida, nombres, reducirMov, efecto, onFin }: {
  partida: PartidaCajon; nombres: readonly [string, string]; reducirMov: boolean; efecto: (e: Efecto) => void; onFin: () => void;
}) {
  const { t } = useI18n();
  const eso = esEso(partida.tramo);
  const pies = useHueco(HUECO_CAJON('balanza'));
  const listas = ([0, 1] as const).map(i => partida.equipos[i].aciertos.slice(-MAX_BALANZA));
  const pasos = Math.max(listas[0].length, listas[1].length);
  const [paso, setPaso] = useState(reducirMov ? pasos : 0);
  const fin = paso >= pasos;
  useEffect(() => {
    if (fin) return;
    const id = window.setTimeout(() => { setPaso(n => n + 1); efecto('tambor'); }, CAIDA_BALANZA);
    return () => window.clearTimeout(id);
  }, [paso, fin, efecto]);
  const onFinRef = useRef(onFin);
  useLayoutEffect(() => { onFinRef.current = onFin; }, [onFin]);
  useEffect(() => {
    if (!fin) return;
    efecto('campana');
    const id = window.setTimeout(() => onFinRef.current(), reducirMov ? 900 : 1600);
    return () => window.clearTimeout(id);
  }, [fin, efecto, reducirMov]);
  const [a, b] = [partida.equipos[0].puntos, partida.equipos[1].puntos];
  const inclina = fin ? Math.max(-12, Math.min(12, (b - a) * 1.5)) : 0;
  return (
    <div className={`cj-balanza${eso ? ' eso' : ''}${fin ? ' fin' : ''}`} role="status" aria-label={t('La balanza')}>
      <span className="cj-bal-t">{fin ? (a === b ? t('¡Empate!') : t('¡Gana {nombre}!', { nombre: nombres[a > b ? 0 : 1] })) : t('¿Hacia dónde se inclina?')}</span>
      <div className="cj-bal-escena" style={{ '--inc': `${inclina}deg` } as CSSProperties}>
        {pies ? <img className="cj-bal-pie img" src={pies} alt="" draggable={false} /> : <span className="cj-bal-pie" aria-hidden="true" />}
        <span className="cj-bal-brazo">
          {([0, 1] as const).map(i => (
            <span key={i} className={`cj-bal-plato e${i}`}>
              <span className="cj-bal-pila">
                {listas[i].slice(0, paso).map((x, k) => (
                  <span key={k} className={`cj-bal-ficha${x.dorada ? ' dorada' : ''}`} style={{ '--col': k % 4, '--fila': Math.floor(k / 4) } as CSSProperties}>{x.puntos}</span>
                ))}
              </span>
              <span className="cj-bal-cuenco" />
              <span className="cj-bal-nombre"><MarcaEquipo equipo={i} />{nombres[i]}{fin && <b> {partida.equipos[i].puntos}</b>}</span>
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/** El final de «Toda la clase»: los puntos contra el récord de la colección y lo que más ha costado. */
function FinSolo({ partida, personaje, record, barra, reducir, onOtraVez, onCambiarNivel }: {
  partida: PartidaCajon; personaje: string; record: { antes: number; ahora: number } | null; barra: ReactNode; reducir: boolean;
  onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const puntos = partida.equipos[0].puntos;
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  const falladas = falladasDe(partida, 0);
  return (
    <div className="cu-fin fp cj-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '⭐'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{n} puntos', { n: puntos })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{n} puntos · mejor racha {r}', { n: puntos, r: partida.equipos[0].mejorRacha })}</span>
          {record && <span>{t('Récord de esta colección: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} data-foco className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        {falladas.length > 0 && (
          <section className="rp" aria-label={t('Repaso')}>
            <h3 className="rp-titulo">{t('Repaso')}</h3>
            <ul className="rp-lista cj-solo-repaso">
              {falladas.map(f => {
                const pq = porQue(partida.coleccion, f.ej, f.crit);
                return (
                  <li key={`${f.ej}|${f.crit}`} className="rp-item" lang={langDe(partida.coleccion.lengua ?? 'es')}>
                    <span className="rp-texto">{nombreEjemplar(ejemplarDe(partida.coleccion, f.ej), partida.coleccion.lengua)} → {pq.caja.etiqueta}</span>
                    <span className="rp-regla">{pq.nota ?? pq.rasgo}</span>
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

export function AlCajon({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  const forma = formaDePanel(vista, tam.w, tam.h);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  // La lengua de las tarjetas: de partida, valenciano con la app en catalán (lib/juegos/lenguaContenido.ts)
  const lenguaInicial = lenguaDePartida(idiomaApp);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(defCajon({ dePartida: lenguaInicial }), tramoClase));
  const lenguaElegida = lenguaDeAjustes(ajustes, lenguaInicial);
  // La que vale en el tramo elegido: si el tramo no la tiene entera, castellano (lenguaPosible)
  const lengua = lenguaDeTramo(ajustes.tramo, lenguaElegida);
  // Los nombres de las colecciones y la voz de los ajustes, en la lengua de las tarjetas
  const def = useMemo(() => defCajon({ lengua, dePartida: lenguaInicial }), [lengua, lenguaInicial]);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  // De la cuenta atrás al final, la pantalla va en la lengua de las tarjetas: lo que ve el alumnado no mezcla lenguas
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const lenguaDeLaPartida: LenguaContenido = partida?.coleccion.lengua ?? 'es';
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaDeLaPartida(lenguaDeLaPartida, idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && i18nJuego.lang !== 'en' ? langDe(lenguaDeLaPartida) : undefined;
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  // En «Toda la clase» el panel se llama así (el nombre de los equipos no cuenta)
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);
  /** Cuenta las partidas: el reloj del bucle vuelve a 0 con cada una. */
  const [numPartida, setNumPartida] = useState(0);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  // En la partida manda su colección (sin el valenciano entero, se juega en castellano); antes, la de los ajustes
  const lenguaJuego: LenguaContenido = partida && fase !== 'inicio' && fase !== 'ajustes' ? partida.coleccion.lengua ?? 'es' : lengua;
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
    const dificiles = revancha ? dificilesDe(ID_CAJON) : [];
    // En la revancha, la colección de las difíciles (con «Al azar» saldría otra, sin ninguna de ellas)
    // Con los textos en la lengua de las tarjetas (si la colección no la tiene entera, en castellano)
    const elegida = coleccionEn(coleccionDePartida(ajustes, azarConSemilla(semilla).azar(), dificiles), lengua);
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaCajon({
        coleccion: elegida, semilla, duracion: ajustes.duracion,
        // Con toda la clase, la velocidad más lenta: la clase lo dice en voz alta y alguien toca
        velocidad: ajustes.propias.modo === 'clase' ? 'lenta' : (ajustes.propias.velocidad as Velocidad) in VELOCIDADES ? ajustes.propias.velocidad as Velocidad : 'normal',
        desafio: ajustes.propias.desafio !== false, revancha: dificiles, solo: ajustes.propias.modo === 'clase',
      }),
    });
    setPausa(false);
    setNumPartida(n => n + 1);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /*
   * ── El bucle: el tiempo de juego, que no corre en pausa ni con la pestaña oculta ──
   * Tampoco en el repaso entre rondas, donde no cae nada: el reloj se queda donde acabó la ronda y sigue con el cartel
   * de la siguiente (así no se pinta la pantalla entera 60 veces por segundo sin que se mueva nada).
   */
  const corre = fase === 'juego' && !pausa && !!partida && (partida.fase === 'cayendo' || partida.fase === 'intro');
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Sonidos de la ronda: el «tic» de los últimos segundos, el turbo, el final de ronda y el cambio de regla ── */
  const quedan = partida ? segundos(restante(partida)) : 0;
  const turbo = !!partida && enTurbo(partida);
  useEffect(() => { if (fase === 'juego' && partida?.fase === 'cayendo' && quedan > 0 && quedan <= 3) efecto('tic'); }, [quedan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (turbo && fase === 'juego') efecto('turbo'); }, [turbo]); // eslint-disable-line react-hooks/exhaustive-deps
  const faseP = partida?.fase;
  useEffect(() => {
    if (fase !== 'juego' || !partida) return;
    if (faseP === 'entre') efecto('silbato');
    if (faseP === 'intro') efecto(partida.finFase - partida.ahora >= INTRO_CAMBIO - 50 ? 'campana' : 'pop');
  }, [faseP]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── El final: la fanfarria, el confeti y las difíciles para la revancha ── */
  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_CAJON, dificilesDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Toda la clase»: el récord de la colección, apuntado al acabar ── */
  const [record, setRecord] = useState<{ antes: number; ahora: number } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const ahora = partida.equipos[0].puntos;
    const antes = apuntarRecordCajon(partida.coleccion.id, ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Las acciones de los equipos ── */
  const onClasificar = useCallback((i: IndiceEquipo, caja: string, uid?: number) => despachar({ tipo: 'clasificar', equipo: i, caja, uid }), []);
  const onCoger = useCallback((i: IndiceEquipo, uid: number, si: boolean) => despachar({ tipo: si ? 'coger' : 'soltar', equipo: i, uid }), []);
  const onDesafiar = useCallback((i: IndiceEquipo) => despachar({ tipo: 'desafiar', equipo: i }), []);
  const seguir = useCallback(() => despachar({ tipo: 'seguir' }), []);

  /* ── Teclado: el rojo, 1 a 5 y Q; el azul, 6 a 0 (o el teclado numérico) y P; Espacio pausa e Intro sigue ── */
  const estado = useRef({ partida, fase, pausa, editando });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando }; });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed } = estado.current;
      if (f !== 'juego' || !p || ed !== null || e.ctrlKey || e.metaKey || e.altKey) return;
      const enBoton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !enBoton) {
        if (p.fase === 'cayendo' || p.fase === 'intro') { e.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (e.key === 'Enter' && !enBoton && p.fase === 'entre') { e.preventDefault(); despachar({ tipo: 'seguir' }); return; }
      if (pa || p.fase !== 'cayendo') return;
      const k = e.key.toLowerCase();
      if (k === 'q' || k === 'p') { e.preventDefault(); despachar({ tipo: 'desafiar', equipo: k === 'q' ? 0 : 1 }); return; }
      let equipo: IndiceEquipo | null = null, n = -1;
      const num = /^Numpad([0-9])$/.exec(e.code);
      if (num) { equipo = 1; n = Number(num[1]) - 1; }
      else if (/^[0-9]$/.test(e.key)) {
        const d = Number(e.key);
        if (d >= 1 && d <= 5) { equipo = 0; n = d - 1; } else { equipo = 1; n = d === 0 ? 4 : d - 6; }
      }
      if (equipo === null || n < 0) return;
      const cajas = cajasDe(p, equipo);
      if (n >= cajas.length) return;
      e.preventDefault();
      despachar({ tipo: 'clasificar', equipo, caja: cajas[n].valor });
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
  const portada = useHueco(HUECO_CAJON('portada'));
  const quieta = pausa || partida?.fase !== 'cayendo';

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && (partida.fase === 'cayendo' || partida.fase === 'intro') && (
        <>
          <Boton alSoltar className={`cu-ico${pausa ? ' armada' : ''}`} aria-pressed={pausa} aria-label={t(pausa ? 'Seguir jugando' : 'Pausa')} title={t(pausa ? 'Seguir jugando' : 'Pausa (Espacio)')} onPulsar={() => setPausa(x => !x)}>
            {pausa ? <Play size={22} /> : <Pause size={22} />}
          </Boton>
          {partida.fase === 'cayendo' && (
            <Boton alSoltar className={`cu-ico cj-terminar${aviso === 'terminar' ? ' armada' : ''}`} aria-label={t('Terminar la ronda')} title={t('Terminar la ronda')} onPulsar={k => pedir('terminar', k)}><FastForward size={22} /></Boton>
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
          {t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : aviso === 'terminar' ? 'Toca otra vez para terminar la ronda' : 'Toca otra vez para volver al inicio')}
        </span>
      )}
    </div>
  );

  const centro = partida && (
    <div className={`cj-centro${turbo ? ' turbo' : ''}`}>
      <span className="cj-marcador e0" aria-label={t('{nombre}: {n} puntos', { nombre: nombreDe(0), n: partida.equipos[0].puntos })}><MarcaEquipo equipo={0} />{partida.equipos[0].puntos}</span>
      <span className="cj-ronda">
        <span className="cj-ronda-t">
          {partida.ronda === 4 ? t('Relámpago') : t('Ronda {n} de {m}', { n: partida.ronda, m: 3 })}
        </span>
        <span className={`cj-tiempo${turbo ? ' jg-oro' : ''}`} aria-label={t('Quedan {s} segundos', { s: quedan })}>
          {turbo ? `⚡ ${reloj(restante(partida))}` : reloj(partida.fase === 'cayendo' || partida.fase === 'entre' ? restante(partida) : partida.ronda === 4 ? 30_000 : partida.duracion)}
        </span>
      </span>
      {!partida.solo && <span className="cj-marcador e1" aria-label={t('{nombre}: {n} puntos', { nombre: nombreDe(1), n: partida.equipos[1].puntos })}><MarcaEquipo equipo={1} />{partida.equipos[1].puntos}</span>}
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo (solo cambia con un evento, no en cada fotograma)
  const coleccion = partida?.coleccion;
  const ev0 = partida?.equipos[0].evento ?? null, ev1 = partida?.equipos[1].evento ?? null;
  const avisos = useMemo(() => [ev0, ev1].map(ev => {
    if (!ev || !coleccion || !ev.ej || !ev.crit) return ev?.tipo === 'desafioCobrado' ? t('Desafío ganado: {n} puntos', { n: ev.puntos ?? 0 }) : '';
    const nombre = nombreEjemplar(ejemplarDe(coleccion, ev.ej), coleccion.lengua);
    const pq = porQue(coleccion, ev.ej, ev.crit);
    if (ev.tipo === 'acierto') return t('Acierto: {nombre}, {caja}, {n} puntos', { nombre, caja: pq.caja.etiqueta, n: ev.puntos ?? 0 });
    if (ev.tipo === 'fallo') return t('Fallo: {nombre} va en {caja}. {porque}', { nombre, caja: pq.caja.etiqueta, porque: pq.nota ?? pq.rasgo });
    if (ev.tipo === 'aterriza') return t('Al cubo de dudas: {nombre} va en {caja}', { nombre, caja: pq.caja.etiqueta });
    return '';
  }) as [string, string], [ev0, ev1, coleccion, t]);

  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => falladasDe(partida, i).map(f => {
      const ej = ejemplarDe(partida.coleccion, f.ej);
      const pq = porQue(partida.coleccion, f.ej, f.crit);
      return { id: `${f.ej}|${f.crit}`, texto: `${nombreEjemplar(ej, partida.coleccion.lengua)} → ${pq.caja.etiqueta}`, regla: pq.nota ?? pq.rasgo };
    });
    return [de(0), de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t('{nombre}: {n} puntos · mejor racha {r}', { nombre: nombreDe(i), n: partida.equipos[i].puntos, r: partida.equipos[i].mejorRacha })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;

  const solo = !!partida?.solo;
  const vistaJuego = solo ? 'columnas' : vista;
  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {fase === 'juego' && partida.fase === 'intro' && (
        <div className="cj-capa intro">
          {vistaJuego === 'cara' && <CartelRonda partida={partida} girado />}
          <CartelRonda partida={partida} />
        </div>
      )}
      {fase === 'juego' && partida.fase === 'entre' && (
        <div className="cj-capa entre">
          {vistaJuego === 'cara' && <EntreRondas partida={partida} nombres={nombresAmbos} onSeguir={seguir} girado />}
          <EntreRondas key={partida.ronda} partida={partida} nombres={nombresAmbos} onSeguir={seguir} />
        </div>
      )}
      {pausa && partida.fase !== 'entre' && (
        <div className="cj-capa pausa">
          <div className="cj-pausa">
            <span className="cj-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {fase === 'juego' && partida.fase === 'balanza' && (
        <div className="cj-capa">
          <Balanza partida={partida} nombres={nombresAmbos} reducirMov={reducirMov} efecto={efecto} onFin={() => despachar({ tipo: 'fin' })} />
        </div>
      )}
      {terminado && partida.ganador && solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} record={record} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !solo && (
        <FinDePartida
          className="cj-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes}
          datos={datos} repaso={repaso} idiomaRepaso={lenguaJuego} vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda cajon juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${eso ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('¡Al cajón!')} lang={langRaiz}
      data-vista={vista} data-fase={fase} data-eso={eso ? 'si' : undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio cj-inicio">
          <h1 className="cu-titulo cj-titulo">{t('¡Al cajón!')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="cj-portada" src={portada} alt="" draggable={false} />
            : <PortadaCodigo personajes={personajes} reducir={reducirMov} lengua={lengua} />}
          <div className="cj-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre cj-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="cj-como">{t('Caen tarjetas en paracaídas: tocad la caja donde va cada una antes de que aterrice. ¡En la tercera ronda cambia la regla!')}</p>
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
              {lenguaElegida !== lengua && <p className="cj-teclas">{t('Este nivel aún no tiene las tarjetas en valenciano: se juega en castellano.')}</p>}
              <p className="cj-teclas">{t('Con el teclado: el equipo rojo, las teclas 1 a 5 (Q, desafío); el azul, 6, 7, 8, 9 y 0 o el teclado numérico (P, desafío). Espacio, pausa.')}</p>
            </>
          )}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`cj-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => (
            <PanelCajon
              equipo={i} partida={partida} girada={girado} forma={forma} personaje={personajes[i]} nombre={nombreDe(i)} otro={nombreDe(i === 0 ? 1 : 0)}
              reducirMov={reducirMov} quieta={quieta || enCuenta} teclas={TECLAS[i]} teclaDesafio={TECLA_DESAFIO[i]} efecto={efecto} decir={decir}
              onClasificar={onClasificar} onCoger={onCoger} onDesafiar={onDesafiar}
            />
          )}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de cj-juego cj-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
          <section className="de-equipo e0" aria-label={t('Toda la clase')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
            <PanelCajon
              equipo={0} partida={partida} girada={false} forma="ancho" personaje={personajes[0]} nombre={t('Toda la clase')} otro=""
              reducirMov={reducirMov} quieta={quieta || enCuenta} teclas={TECLAS[0]} teclaDesafio={TECLA_DESAFIO[0]} efecto={efecto} decir={decir}
              onClasificar={onClasificar} onCoger={onCoger} onDesafiar={onDesafiar}
            />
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

/** La portada de código: un almacén con tarjetas en paracaídas, tres cajas y los dos personajes elegidos. */
function PortadaCodigo({ personajes, reducir, lengua }: { personajes: readonly [string, string]; reducir: boolean; lengua: LenguaContenido }) {
  const vaca = { id: 'vaca', nombre: { es: 'Vaca', va: 'Vaca' }, imagen: 'ani-vaca', rasgos: {} };
  const ballena = { id: 'ballena', nombre: { es: 'Ballena', va: 'Balena' }, imagen: 'ani-ballena', rasgos: {} };
  const seta = { id: 'seta', nombre: { es: 'Seta', va: 'Bolet' }, imagen: 'nat-seta', rasgos: {} };
  return (
    <div className="cj-portada-codigo" aria-hidden="true">
      <span className="cj-tragaluz" />
      {[vaca, ballena, seta].map((e, k) => (
        <span key={e.id} className={`cj-portada-cae c${k}`}>
          <Paracaidas color={['#ef4444', '#06b6d4', '#22c55e'][k]} />
          <TarjetaCajon ejemplar={e} eso={false} lengua={lengua} dorada={k === 1} />
        </span>
      ))}
      <span className="cj-portada-cajas">
        {['🌿', '🍖', '🥚'].map(x => <span key={x} className="cj-portada-caja"><span className="cj-icono emoji">{x}</span></span>)}
      </span>
      <span className="cj-portada-pj p0"><Personaje id={personajes[0]} pose="quieto" alto="var(--cj-portada-pj)" reducir={reducir} /></span>
      <span className="cj-portada-pj p1"><Personaje id={personajes[1]} pose="quieto" alto="var(--cj-portada-pj)" mirando="izquierda" reducir={reducir} /></span>
    </div>
  );
}

export default AlCajon;
