/**
 * «La recta numérica» (26-11-2026), el segundo juego de matemáticas. Sale un número; cada equipo tiene su propia
 * recta (su mitad de la pantalla o, en vertical, cara a cara) y lleva su marcador con el dedo hasta donde cree que
 * está; lo fija con «¡Aquí!». Cuando lo han fijado los dos, o se acaba el tiempo (la barra de abajo), el número cae en
 * su sitio, una regla mide lo lejos que ha quedado cada uno y gana el punto quien está más cerca (empate exacto,
 * punto para los dos). Se juega a 5, 7 o 10 rondas, con desempate. La lógica está en `lib/juegos/recta.ts`.
 *
 * - Multitoque: cada recta atiende a su propio dedo (`setPointerCapture` con su `pointerId`), así que los dos equipos
 *   arrastran a la vez; `touch-action: none` en todo el juego. Con el teclado: el rojo, A y D para mover y S para
 *   fijar; el azul, ← y → y ↓ (con Mayúsculas, a saltos grandes).
 * - Que nadie copie: al fijarlo, el marcador se esconde hasta revelar («¡Listo!»).
 * - Antes de jugar, cada equipo elige su personaje (`ElegirPersonajes`, común a los juegos). En la recta, el personaje
 *   corre hasta el marcador mientras se arrastra (mirando hacia donde va) y se para al llegar; al revelar, celebra con
 *   su acción si gana y se pone triste si pierde.
 * - En Primaria, un escenario con cielo y un puente que es la recta; en ESO, el mismo juego más sobrio. Los dibujos
 *   importantes son «huecos de imagen» (`useHueco`): si el dueño deja el suyo en `public/juegos/recta/`, se usa; si
 *   no, el de código (docs/JUEGOS.md, tabla de huecos).
 * - Con «reducir movimiento», sin saltos ni caídas: el número aparece en su sitio.
 * - En 1.º y 2.º, solo las referencias (0, 5, 10…) llevan número, para estimar y no buscar la etiqueta; en los ajustes,
 *   «Todas las marcas con número», apagada (30-11-2026, mejora 1 de docs/JUEGOS_DISENO.md).
 * - Las piezas comunes de los juegos (30-11-2026): las dos mitades (`DosEquipos`), la cuenta atrás (`CuentaAtras`) y el
 *   final con el «Repaso» (`FinDePartida`): las tres rondas en que cada equipo quedó más lejos, con la referencia que
 *   ayudaba («Entre 700 y 800, más cerca de 700»).
 * Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, Home, Maximize2, Minimize2, Pencil, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { formaDePanel } from '../../lib/juegos/vista';
import { TRAMOS, esEso, esTramo, tramoDeClase, type ClaseDelJuego, type Tramo } from '../../lib/juegos/tramos';
import {
  DIANA, MEZCLA, RONDAS, TIEMPOS, VARIANTES, conTodasLasEtiquetas, distanciaEnTexto, escribir, etiquetaDeMarca, fraccionDe,
  longitud, marcasDe, nuevaPartidaRecta, reducirRecta, referenciaDe, rondasDelRepaso, tiempoDeTramo,
  valorEn, valorEnTexto, varianteParaTramo,
  type AccionRecta, type IndiceEquipo, type Muestra, type PartidaRecta, type Recta, type RondaJugada, type RondasRecta, type TiempoRecta,
} from '../../lib/juegos/recta';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { semillaNueva } from '../../lib/juegos/azar';
import { Boton } from './Boton';
import { Casilla } from './AjustesJuego';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { FinDePartida } from './FinDePartida';
import type { ItemRepaso } from './Repaso';
import { ElegirPersonajes } from './ElegirPersonajes';
import { Personaje } from './Personaje';
import { personajePorId, precargarPersonaje } from '../../lib/juegos/personajes';
import { useConfeti, useEleccionPersonajes, useHueco, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';

/** Los huecos de imagen de este juego (docs/JUEGOS.md). */
const HUECO = (n: string) => `juegos/recta/${n}.webp`;
/** Las versiones de código usan los dibujos del catálogo de la app (`public/ilustraciones/`). */
const ILUS = (n: string) => `ilustraciones/${n}.webp`;

const CLAVE_AJUSTES = 'aulapro_recta';
/** Lo que se tarda en poder pasar de ronda tras revelar: se ve caer el número y la regla. */
const ESPERA_REVELAR = 1600;

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';
/** `todas`: «Todas las marcas con número» (solo cuenta en las rectas con marcas sin número, las de 1.º y 2.º). */
interface Ajustes { tramo: Tramo; variante: string; rondas: RondasRecta; tiempo: TiempoRecta; todas: boolean }

function leerAjustes(): Partial<Ajustes> {
  try {
    const a = JSON.parse(localStorage.getItem(CLAVE_AJUSTES) ?? '{}') as Record<string, unknown>;
    const tramo = esTramo(a.tramo) ? a.tramo : undefined;
    return {
      tramo, variante: tramo ? varianteParaTramo(tramo, a.variante) : undefined,
      rondas: RONDAS.find(r => r === a.rondas), tiempo: TIEMPOS.find(x => x === a.tiempo), todas: a.todas === true,
    };
  } catch { return {}; }
}
function guardarAjustes(a: Ajustes) {
  try { localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(a)); } catch { /* sin almacenamiento */ }
}

type Accion = AccionRecta | { tipo: 'nueva'; partida: PartidaRecta };
function reducir(p: PartidaRecta | null, a: Accion): PartidaRecta | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirRecta(p, a) : p;
}

/* ── Dibujos ── */

/**
 * Dónde espera el personaje antes de tocar la recta (y mientras su marcador está escondido): en el 0 si la recta lo
 * tiene dentro (las de ESO con negativos, del -20 al 20) y, si no, en su extremo izquierdo (el 0 de Primaria o el
 * primer número de una recta que empieza más arriba). En fracción de la recta.
 */
const salidaDe = (r: Recta) => (r.min < 0 && r.max > 0 ? fraccionDe(r, 0) : 0);
/** Lo que tarda el personaje en un paso corto y lo que añade por recta entera recorrida. */
const CARRERA_MIN = 260;
const CARRERA_POR_RECTA = 900;
/**
 * Sin el dedo encima, un movimiento más corto que esto no le hace darse la vuelta: al soltar, el marcador salta a la
 * marca más cercana (como mucho media marca, un 5 % en la recta del 0 al 10), y ese saltito hacia atrás no es un
 * cambio de rumbo. Con el dedo encima, mira siempre hacia donde va.
 */
const GIRO_SIN_DEDO = 0.06;

/**
 * El personaje de un equipo en su recta. Va hasta `f` (la fracción de la recta) corriendo: la transición de CSS lo
 * lleva y, mientras dura, corre mirando hacia donde va; al llegar, la pose que toque, y si ha vuelto a la salida, se
 * gira hacia la recta. Al arrastrar, cada movimiento alarga la carrera, así que sigue al dedo un poco por detrás. Se
 * coloca por donde pisa (`ancla` del manifiesto), no por el centro de su dibujo, y nunca se sale de su escena: en los
 * extremos se queda dentro y la aguja marca el sitio exacto. Con «reducir movimiento», salta a su sitio quieto.
 */
function Corredor({ id, f, salida, pose, siguiendo, reducir }: {
  id: string; f: number; salida: number; pose: 'quieto' | 'celebra' | 'triste'; siguiendo: boolean; reducir: boolean;
}) {
  const [antes, setAntes] = useState(f);
  const [carrera, setCarrera] = useState<{ ms: number; n: number } | null>(null);
  const [mira, setMira] = useState<'derecha' | 'izquierda'>('derecha');
  if (f !== antes) {
    setAntes(f);
    const d = f - antes;
    if (!reducir && Math.abs(d) > 0.001) {
      setCarrera(c => ({ ms: Math.round(CARRERA_MIN + CARRERA_POR_RECTA * Math.min(1, Math.abs(d))), n: (c?.n ?? 0) + 1 }));
      if (siguiendo || Math.abs(d) > GIRO_SIN_DEDO) setMira(d > 0 ? 'derecha' : 'izquierda');
    }
  }
  useEffect(() => {
    if (!carrera) return;
    const t = window.setTimeout(() => setCarrera(null), carrera.ms);
    return () => window.clearTimeout(t);
  }, [carrera]);
  // Parado en la salida, mirando a la recta (también con «reducir movimiento», que no corre)
  const hacia = !carrera && Math.abs(f - salida) < 1e-6 ? 'derecha' : mira;
  // La acción para celebrar, ya pedida: al ganar no hay un instante en blanco
  useEffect(() => { precargarPersonaje(id, true); }, [id]);
  const p = personajePorId(id);
  const ancla = p ? (hacia === 'izquierda' ? 1 - p.ancla : p.ancla) : 0.5;
  return (
    <span
      className={`rn-corredor${carrera ? ' corre' : ''}`}
      style={{
        '--f': String(f), '--anc': String(ancla), '--ar': String(p ? p.ancho / p.alto : 1),
        transitionDuration: carrera && !reducir ? `${carrera.ms}ms` : '0ms',
      } as CSSProperties}
    >
      <Personaje id={id} pose={carrera ? 'carrera' : pose} alto="var(--rn-pj)" mirando={hacia} reducir={reducir} />
    </span>
  );
}

/** El fondo de un panel: el dibujo del dueño para su tramo y su forma, o el escenario de código. */
function Fondo({ tramo, forma }: { tramo: Tramo; forma: 'ancho' | 'alto' }) {
  const src = useHueco(HUECO(`fondo-${tramo}-${forma}`));
  if (src) return <img className="rn-fondo-img" src={src} alt="" draggable={false} />;
  if (esEso(tramo)) return <div className="rn-fondo eso" aria-hidden="true" />;
  return (
    <div className="rn-fondo prim" aria-hidden="true">
      <img className="rn-sol" src={ILUS('nat-sol')} alt="" draggable={false} />
      <span className="rn-nube n1" /><span className="rn-nube n2" />
      <span className="rn-colina c1" /><span className="rn-colina c2" />
      <img className="rn-arbol a1" src={ILUS('nat-arbol')} alt="" draggable={false} />
      <img className="rn-arbol a2" src={ILUS('nat-arbol')} alt="" draggable={false} />
      <span className="rn-rio" />
    </div>
  );
}

/** La estrella que cae en el número y la bandera que se queda: los dibujos del dueño o los de código. */
function Estrella({ className }: { className?: string }) {
  const src = useHueco(HUECO('estrella')) ?? ILUS('esp-estrella');
  return <img className={className} src={src} alt="" draggable={false} />;
}
function Bandera() {
  const src = useHueco(HUECO('bandera'));
  if (src) return <img className="rn-bandera-img" src={src} alt="" draggable={false} />;
  return <span className="rn-bandera" aria-hidden="true"><span className="rn-bandera-tela" /></span>;
}
function Trofeo() {
  const src = useHueco(HUECO('trofeo'));
  return src ? <img className="rn-trofeo-img" src={src} alt="" draggable={false} /> : <span className="rn-trofeo">🏆</span>;
}

/** Una fracción apilada, con el signo delante. */
function Fraccion({ num, den }: { num: number; den: number }) {
  return (
    <span className="rn-fr-g">
      {num < 0 && <span className="rn-signo">−</span>}
      <span className="rn-fr"><span>{Math.abs(num)}</span><span>{den}</span></span>
    </span>
  );
}

/** El número que hay que encontrar, como se enseña. */
function NumeroMuestra({ m, ingles }: { m: Muestra; ingles: boolean }) {
  const { t } = useI18n();
  const n = (x: number) => escribir(x, Number.isInteger(x) ? 0 : String(x).split('.')[1].length, ingles);
  const por = ingles ? '×' : '·', entre = ingles ? '÷' : ':';
  switch (m.tipo) {
    case 'numero': return <span>{escribir(m.n, m.decimales, ingles)}</span>;
    case 'fraccion': return <Fraccion num={m.num} den={m.den} />;
    case 'raiz': return <span className="rn-raiz">√<span className="rn-raiz-in">{m.radicando}</span></span>;
    case 'producto': return <span>{n(m.a)} {por} {m.b}</span>;
    case 'cociente': return <span>{m.a} {entre} {m.b}</span>;
    case 'cuadrado': return <span>{n(m.a)}<sup>2</sup></span>;
    case 'porcentajeDe': return <span>{t('{p} % de {n}', { p: m.p, n: m.n })}</span>;
    case 'fraccionDe': return <span className="rn-fr-g"><Fraccion num={m.num} den={m.den} />&nbsp;{t('de {n}@@recta', { n: m.n })}</span>;
    case 'enPorcentaje': return <NumeroMuestra m={m.muestra} ingles={ingles} />;
  }
}

/** El número con puntos en marcos de diez (1.º y 2.º de Primaria). */
function MarcosDeDiez({ n, equipo }: { n: number; equipo: IndiceEquipo }) {
  const marcos = n > 10 ? 2 : 1;
  return (
    <span className={`rn-marcos e${equipo}`} aria-hidden="true">
      {Array.from({ length: marcos }, (_, k) => (
        <span key={k} className="rn-marco">
          {Array.from({ length: 10 }, (_, c) => <span key={c} className={`rn-celda${k * 10 + c < n ? ' llena' : ''}`} />)}
        </span>
      ))}
    </span>
  );
}

/* ── El panel de cada equipo ── */

interface PropsPanel {
  equipo: IndiceEquipo;
  partida: PartidaRecta;
  personaje: string;
  nombre: string;
  otro: string;
  girada: boolean;
  forma: 'ancho' | 'alto';
  oculta: boolean;
  reducirMov: boolean;
  siguienteListo: boolean;
  segundos: number;
  /** «Todas las marcas con número». */
  todas: boolean;
  onMover: (i: IndiceEquipo, valor: number) => void;
  onSoltar: (i: IndiceEquipo) => void;
  onFijar: (i: IndiceEquipo) => void;
  onSiguiente: () => void;
}

function PanelEquipo(p: PropsPanel) {
  const { t, lang } = useI18n();
  const ingles = lang === 'en';
  const { partida, equipo: i } = p;
  const { objetivo, fase } = partida;
  const r = objetivo.recta;
  const eq = partida.equipos[i];
  const eso = esEso(partida.tramo);
  const revelada = fase !== 'apuntando';
  const ronda = revelada ? partida.historial[partida.historial.length - 1] : null;
  const pista = useRef<HTMLDivElement>(null);
  const activo = useRef<number | null>(null);
  const pendiente = useRef<number | null>(null);
  const cuadro = useRef(0);
  const [arrastrando, setArrastrando] = useState(false);
  const puede = fase === 'apuntando' && !eq.fijado && !p.oculta;

  const valorDe = (x: number) => {
    const b = pista.current?.getBoundingClientRect();
    if (!b || !(b.width > 0)) return null;
    let f = (x - b.left) / b.width;
    // Cara a cara, el panel de arriba va girado: su izquierda está a la derecha de la pantalla
    if (p.girada) f = 1 - f;
    return valorEn(r, f);
  };
  const vaciar = () => {
    if (cuadro.current) { cancelAnimationFrame(cuadro.current); cuadro.current = 0; }
    if (pendiente.current !== null) { p.onMover(i, pendiente.current); pendiente.current = null; }
  };
  /** Un movimiento por fotograma, como mucho: dos dedos moviéndose no saturan la pantalla. */
  const mover = (x: number) => {
    const v = valorDe(x);
    if (v === null) return;
    pendiente.current = v;
    if (!cuadro.current && typeof requestAnimationFrame === 'function') cuadro.current = requestAnimationFrame(() => { cuadro.current = 0; vaciar(); });
    else if (typeof requestAnimationFrame !== 'function') vaciar();
  };
  useEffect(() => () => { if (cuadro.current) cancelAnimationFrame(cuadro.current); }, []);
  const soltar = () => {
    vaciar();
    activo.current = null;
    setArrastrando(false);
    p.onSoltar(i);
  };

  const fMarcador = eq.pos === null ? null : fraccionDe(r, eq.pos);
  const fValor = fraccionDe(r, objetivo.valor);
  const marcas = useMemo(() => marcasDe(p.todas ? conTodasLasEtiquetas(r) : r), [r, p.todas]);
  const gano = ronda?.ganadores.includes(i) ?? false;
  const solo = gano && ronda?.ganadores.length === 1;
  const dist = ronda?.distancias[i] ?? null;
  const diana = dist !== null && dist <= DIANA;
  const verMarcador = eq.pos !== null && (revelada || !eq.fijado);
  // El personaje: en el marcador mientras se ve; si no (sin tocar o escondido al fijarlo), en la salida
  const salida = salidaDe(r);
  const fPersonaje = verMarcador && fMarcador !== null ? fMarcador : salida;
  const pose = !revelada ? 'quieto' : gano ? 'celebra' : 'triste';
  // Marcas con número: todas si caben; si no, una de cada dos
  const anchoMarca = 100 / Math.max(1, marcas.length - 1);
  const conNumero = (k: number, mayor: boolean) => mayor && (marcas.length <= 21 || k % 2 === 0 || r.min < 0);
  const enPct = objetivo.muestra.tipo === 'enPorcentaje';

  let resultado: string;
  if (!ronda) resultado = '';
  else if (ronda.ganadores.length === 0) resultado = t('Nadie ha puesto su marcador');
  else if (ronda.ganadores.length === 2) resultado = t('¡Empate! Punto para los dos');
  else resultado = t('Punto para {nombre}', { nombre: solo ? p.nombre : p.otro });

  return (
    <div className={`rn-panel e${i}${eq.fijado && !revelada ? ' listo' : ''}${revelada ? (gano ? ' gana' : ' pierde') : ''}`}>
      <div className="rn-cab">
        <span className="rn-nombre">{p.nombre}</span>
        <span className="rn-puntos" aria-label={eq.puntos === 1 ? t('1 punto') : t('{n} puntos', { n: eq.puntos })}>
          <Estrella className="rn-puntos-e" />{eq.puntos}
        </span>
      </div>

      <div className={`rn-tarjeta${p.oculta ? ' oculta' : ''}`}>
        <span className="rn-pregunta">{t(enPct ? '¿Dónde está en la recta del 0 al 100 %?' : '¿Dónde está?')}</span>
        <span className="rn-numero" aria-live="polite">{p.oculta ? '?' : <NumeroMuestra m={objetivo.muestra} ingles={ingles} />}</span>
        {objetivo.conPuntos && !p.oculta && objetivo.muestra.tipo === 'numero' && <MarcosDeDiez n={objetivo.muestra.n} equipo={i} />}
      </div>

      <div
        className={`rn-escena${puede ? ' activa' : ''}`}
        onPointerDown={e => {
          if (!puede || (e.pointerType === 'mouse' && e.button !== 0) || activo.current !== null) return;
          e.preventDefault();
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
          activo.current = e.pointerId;
          setArrastrando(true);
          mover(e.clientX);
        }}
        onPointerMove={e => { if (e.pointerId === activo.current) mover(e.clientX); }}
        onPointerUp={e => { if (e.pointerId === activo.current) soltar(); }}
        onPointerCancel={e => { if (e.pointerId === activo.current) soltar(); }}
        onLostPointerCapture={e => { if (e.pointerId === activo.current) soltar(); }}
      >
        <Fondo tramo={partida.tramo} forma={p.forma} />
        <div className="rn-recta-zona">
          <div ref={pista} className="rn-pista" role="img" aria-label={t('Recta del {a} al {b}', { a: etiquetaDeMarca(r, r.min, ingles), b: etiquetaDeMarca(r, r.max, ingles) })}>
            <span className="rn-tablon" />
            {marcas.map((m, k) => (
              <span key={k} className={`rn-marca${m.mayor ? ' mayor' : ''}`} style={{ left: `${k * anchoMarca}%` }}>
                {conNumero(k, m.mayor) && <span className="rn-etiqueta">{etiquetaDeMarca(r, m.x, ingles)}</span>}
              </span>
            ))}

            {verMarcador && fMarcador !== null && (
              <span className={`rn-marcador e${i}${arrastrando ? ' arrastra' : ''}`} style={{ left: `${fMarcador * 100}%` }}>
                <span className="rn-aguja" />
              </span>
            )}
            <Corredor id={p.personaje} f={fPersonaje} salida={salida} pose={pose} siguiendo={arrastrando} reducir={p.reducirMov} />

            {revelada && (
              <>
                {eq.pos !== null && (
                  <span className={`rn-regla${diana ? ' diana' : ''}`} style={{ left: `${Math.min(fMarcador!, fValor) * 100}%`, width: `${Math.abs(fMarcador! - fValor) * 100}%` }}>
                    <span className="rn-regla-t">{distanciaEnTexto(r, eq.pos, objetivo.valor, ingles)}</span>
                  </span>
                )}
                <span className={`rn-punto${p.reducirMov ? ' quieto' : ''}`} style={{ left: `${fValor * 100}%` }}>
                  <span className="rn-punto-valor">
                    {objetivo.muestra.tipo === 'fraccion' ? <Fraccion num={objetivo.muestra.num} den={objetivo.muestra.den} /> : valorEnTexto(objetivo, ingles)}
                  </span>
                  {eso ? <span className="rn-linea-oro" /> : <Bandera />}
                  {!eso && <Estrella className="rn-cae" />}
                </span>
              </>
            )}
          </div>
        </div>
        {eq.fijado && !revelada && <span className="rn-listo" role="status">{t('¡Listo!')}</span>}
        {fase === 'apuntando' && eq.pos === null && !p.oculta && (
          <span className="rn-ayuda" aria-hidden="true">{t('Toca la recta y arrastra')}</span>
        )}
        {revelada && diana && <span className="rn-diana">{t('¡Diana!')}</span>}
      </div>

      <div className="rn-pie">
        {fase === 'apuntando' ? (
          <>
            <span className="rn-tiempo" aria-hidden="true">
              {p.segundos > 0 && !p.oculta && <span key={partida.n} className="rn-tiempo-barra" style={{ '--rn-s': `${p.segundos}s` } as CSSProperties} />}
            </span>
            <Boton className="rn-aqui" disabled={!puede || eq.pos === null} onPulsar={() => p.onFijar(i)}>
              {eq.fijado ? t('¡Listo!') : t('¡Aquí!')}
            </Boton>
          </>
        ) : (
          <>
            <span className={`rn-resultado${gano ? ' bien' : ''}`} role="status">
              {resultado}
              {dist !== null
                ? <small>{t('Distancia: {d}', { d: distanciaEnTexto(r, eq.pos!, objetivo.valor, ingles) })}</small>
                : <small>{t('Sin marcador')}</small>}
            </span>
            {fase === 'revelada' && (
              <Boton alSoltar className="rn-siguiente" disabled={!p.siguienteListo} onPulsar={p.onSiguiente}>
                {t('Siguiente')}
              </Boton>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ── El «Repaso» del final ── */

/** Las rondas en que un equipo quedó más lejos, con la referencia que ayudaba, como ítems del «Repaso». */
function repasoDe(historial: readonly RondaJugada[], i: IndiceEquipo, t: ReturnType<typeof useI18n>['t'], ingles: boolean): ItemRepaso[] {
  return rondasDelRepaso(historial, i).map((h, k) => {
    const { objetivo: o } = h;
    const ref = referenciaDe(o.recta, o.valor);
    const m = (x: number) => etiquetaDeMarca(o.recta, x, ingles);
    const regla = ref.tipo === 'marca'
      ? t('Está justo en la marca del {a}', { a: m(ref.x) })
      : ref.cerca === null
        ? t('Justo en medio entre {a} y {b}', { a: m(ref.a), b: m(ref.b) })
        : t('Entre {a} y {b}, más cerca de {c}', { a: m(ref.a), b: m(ref.b), c: m(ref.cerca) });
    const pos = h.pos[i];
    return {
      id: `${k}-${o.clave}`,
      texto: <span className="rn-rp"><NumeroMuestra m={o.muestra} ingles={ingles} />{o.muestra.tipo !== 'numero' && <span className="rn-rp-v">{valorEnTexto(o, ingles).startsWith('≈') ? '' : '= '}{valorEnTexto(o, ingles)}</span>}</span>,
      etiqueta: valorEnTexto(o, ingles),
      regla,
      detalle: pos === null ? t('Sin marcador') : t('Distancia: {d}', { d: distanciaEnTexto(o.recta, pos, o.valor, ingles) }),
    };
  });
}

/* ── El juego ── */

export function LaRectaNumerica({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { t, lang } = useI18n();
  const ingles = lang === 'en';
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  // La forma de cada panel: de lado a lado (cara a cara) es más ancho que alto; en dos mitades, más alto
  const forma = formaDePanel(vista, tam.w, tam.h);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => {
    const g = leerAjustes();
    const tramo = tramoClase ?? g.tramo ?? 'p34';
    return {
      tramo, variante: g.tramo === tramo && g.variante ? g.variante : MEZCLA,
      rondas: g.rondas ?? 5, tiempo: g.tramo === tramo && g.tiempo !== undefined ? g.tiempo : tiempoDeTramo(tramo), todas: g.todas ?? false,
    };
  });
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = (i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul');
  const puntosDe = (nombre: string, n: number) => (n === 1 ? t('{nombre}: 1 punto', { nombre }) : t('{nombre}: {n} puntos', { nombre, n }));
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);

  /* ── Sonido ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);

  const { completa, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const confeti = useConfeti(lienzoRef);

  /* ── Al cambiar de fase, el botón pulsado desaparece y el foco caía en la página: pasa a lo primero de la nueva ── */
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

  function empezar() {
    guardarAjustes(ajustes);
    despachar({ tipo: 'nueva', partida: nuevaPartidaRecta(ajustes.tramo, ajustes.variante, ajustes.rondas, semillaNueva()) });
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El tiempo de cada ronda: la barra se vacía y, al acabar, se revela ── */
  const n = partida?.n ?? -1;
  const apuntando = fase === 'juego' && partida?.fase === 'apuntando';
  useEffect(() => {
    if (!apuntando || ajustes.tiempo === 0) return;
    const ms = ajustes.tiempo * 1000;
    const ids = [window.setTimeout(() => despachar({ tipo: 'tiempo' }), ms)];
    for (const s of [3, 2, 1]) if (ms > s * 1000) ids.push(window.setTimeout(() => efecto('tic'), ms - s * 1000));
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [apuntando, n, ajustes.tiempo, efecto]);

  /* ── Al revelar: cae el número y suena quién gana; un momento después se puede pasar de ronda ── */
  const reveladas = partida?.historial.length ?? 0;
  const [listoTras, setListoTras] = useState(-1);
  const siguienteListo = listoTras === reveladas;
  useEffect(() => {
    if (reveladas === 0 || !partida) return;
    const ultima = partida.historial[reveladas - 1];
    efecto('caer');
    const sonido = window.setTimeout(() => efecto(ultima.ganadores.length === 2 ? 'empate' : ultima.ganadores.length === 0 ? 'nada' : 'punto'), reducirMov ? 100 : 650);
    const listo = window.setTimeout(() => setListoTras(reveladas), reducirMov ? 600 : ESPERA_REVELAR);
    return () => { window.clearTimeout(sonido); window.clearTimeout(listo); };
    // Solo al revelar una ronda nueva
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveladas]);

  /* ── El final: la fanfarria y el confeti (los botones, el repaso y la espera son de `FinDePartida`) ── */
  const ganador = partida?.fase === 'fin' ? partida.ganador : null;
  const finClave = ganador ? `${partida?.semilla}-${reveladas}` : null;
  useEffect(() => {
    if (!ganador || !finClave) return;
    efecto('fin');
    const colors = ganador.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : ganador[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
    // Solo al acabar una partida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finClave]);
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(
    () => (partida && ganador ? [repasoDe(partida.historial, 0, t, ingles), repasoDe(partida.historial, 1, t, ingles)] : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finClave, ingles]);

  /* ── Las acciones de los equipos ── */
  const faseRef = useRef(fase);
  useLayoutEffect(() => { faseRef.current = fase; }, [fase]);
  const onMover = useCallback((i: IndiceEquipo, valor: number) => {
    if (faseRef.current === 'juego') despachar({ tipo: 'mover', equipo: i, valor });
  }, []);
  const onSoltar = useCallback((i: IndiceEquipo) => despachar({ tipo: 'soltar', equipo: i }), []);
  const onFijar = useCallback((i: IndiceEquipo) => {
    if (faseRef.current !== 'juego') return;
    despachar({ tipo: 'fijar', equipo: i });
    efecto('fijar');
  }, [efecto]);
  const onSiguiente = useCallback(() => despachar({ tipo: 'siguiente' }), []);

  /* ── Con el teclado: rojo, A, D y S; azul, ←, → y ↓ (Intro también fija o pasa de ronda) ── */
  const partidaRef = useRef(partida);
  useLayoutEffect(() => { partidaRef.current = partida; }, [partida]);
  const siguienteRef = useRef(siguienteListo);
  useLayoutEffect(() => { siguienteRef.current = siguienteListo; }, [siguienteListo]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const p = partidaRef.current;
      if (faseRef.current !== 'juego' || !p || editando !== null || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (p.fase === 'revelada') {
        if ((k === 'Enter' || k === ' ') && siguienteRef.current && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); despachar({ tipo: 'siguiente' }); }
        return;
      }
      if (p.fase !== 'apuntando') return;
      const acc: Record<string, [IndiceEquipo, -1 | 1 | 0]> = { a: [0, -1], d: [0, 1], s: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0] };
      const m = acc[k] ?? (k === 'Enter' && !(e.target instanceof HTMLButtonElement) ? [1, 0] as [IndiceEquipo, 0] : null);
      if (!m) return;
      e.preventDefault();
      const [i, dir] = m;
      if (dir === 0) { onFijar(i); return; }
      const r = p.objetivo.recta;
      const paso = e.shiftKey ? longitud(r) / 20 : r.iman ?? longitud(r) / 100;
      const base = p.equipos[i].pos ?? (dir > 0 ? r.min : r.max);
      despachar({ tipo: 'mover', equipo: i, valor: base + dir * paso });
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [editando, onFijar]);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !ganador;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });

  const alternarSilencio = () => {
    const si = !silencio;
    setSilencio(si);
    guardarSilencioJuegos(si);
  };

  const eso = esEso(ajustes.tramo);
  const tramoDeLaClase = tramoClase ? TRAMOS.find(x => x.id === tramoClase) : undefined;
  const portada = useHueco(HUECO('portada'));

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {/* Al elegir personajes ya está «Volver», que lleva al mismo sitio */}
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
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
          {t(aviso === 'salir' ? 'Toca otra vez la X para salir de la partida' : 'Toca otra vez para volver al inicio')}
        </span>
      )}
    </div>
  );

  const marcadorCentral = partida && (
    <div className="rn-centro">
      <span className="rn-marcador-g e0" aria-label={puntosDe(nombreDe(0), partida.equipos[0].puntos)}>
        <Estrella className="rn-puntos-e" />{partida.equipos[0].puntos}
      </span>
      <span className="rn-ronda">
        <span className="rn-ronda-t">{partida.desempate ? t('Desempate') : t('Ronda {n} de {m}', { n: Math.min(partida.n + 1, partida.rondas), m: partida.rondas })}</span>
        <span className="rn-historial" aria-hidden="true">
          {Array.from({ length: partida.rondas }, (_, k) => {
            const h = partida.historial[k];
            const cl = !h ? '' : h.ganadores.length === 2 ? ' ambos' : h.ganadores[0] === 0 ? ' e0' : h.ganadores[0] === 1 ? ' e1' : ' nadie';
            return <span key={k} className={`rn-bola${cl}${k === partida.n && partida.fase === 'apuntando' ? ' ahora' : ''}`} />;
          })}
        </span>
      </span>
      <span className="rn-marcador-g e1" aria-label={puntosDe(nombreDe(1), partida.equipos[1].puntos)}>
        <Estrella className="rn-puntos-e" />{partida.equipos[1].puntos}
      </span>
      {!ganador && barra}
    </div>
  );

  // Para el lector de pantalla: lo que ha pasado a cada equipo al revelar la ronda
  const ultimaRonda = partida && partida.fase !== 'apuntando' ? partida.historial[partida.historial.length - 1] : null;
  const avisos: [string, string] = ([0, 1] as const).map(i => {
    if (!ultimaRonda) return '';
    const d = ultimaRonda.distancias[i];
    const quien = ultimaRonda.ganadores.includes(i) ? t('Punto para {nombre}', { nombre: nombreDe(i) }) : nombreDe(i);
    const pos = ultimaRonda.pos[i];
    return `${quien}. ${d === null || pos === null ? t('Sin marcador') : t('Distancia: {d}', { d: distanciaEnTexto(ultimaRonda.objetivo.recta, pos, ultimaRonda.objetivo.valor, ingles) })}`;
  }) as [string, string];

  return (
    <div
      ref={rootRef}
      className={`cuerda recta juego-abierto${reducirMov ? ' quieta' : ''}`} role="dialog" aria-modal="true" aria-label={t('La recta numérica')}
      data-vista={vista} data-fase={fase} data-eso={eso ? 'si' : undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio rn-inicio">
          <h1 className="cu-titulo rn-titulo">{t('La recta numérica')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="rn-portada" src={portada} alt="" draggable={false} />
            : (
              <div className="rn-portada-codigo" aria-hidden="true">
                <Personaje id={personajes[0]} pose="carrera" alto="var(--rn-portada-pj)" reducir={reducirMov} />
                <span className="rn-mini-recta">{[0, 1, 2, 3, 4, 5].map(k => <span key={k}><b>{k}</b></span>)}</span>
                <Personaje id={personajes[1]} pose="carrera" alto="var(--rn-portada-pj)" mirando="izquierda" reducir={reducirMov} />
              </div>
            )}
          <div className="rn-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre rn-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="rn-como">{t('Sale un número. Cada equipo lleva su marcador hasta donde cree que está y pulsa «¡Aquí!». Gana el punto quien queda más cerca.')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('personajes')}>{t('¡A jugar!')}</Boton>
        </div>
      )}

      {fase === 'personajes' && (
        <ElegirPersonajes
          eleccion={personajes} onElegir={elegirPersonaje} nombres={[nombreDe(0), nombreDe(1)]} vista={vista} barra={barra}
          reducir={reducirMov} onListo={() => setFase('ajustes')} onVolver={() => setFase('inicio')}
        />
      )}

      {fase === 'ajustes' && (
        <div className="cu-ajustes">
          <div className="cu-ajustes-lista">
            <div className="cu-ajustes-in">
              <h2 className="cu-h2">{t('Elige el nivel')}</h2>
              {tramoDeLaClase && clase && (
                <p className="cu-pista">{t('Propuesto por la clase {clase}: {nivel}', { clase: clase.name, nivel: t(tramoDeLaClase.nombre) })}</p>
              )}
              <div className="cu-opciones" role="radiogroup" aria-label={t('Nivel')}>
                {TRAMOS.map(x => (
                  <Boton
                    alSoltar key={x.id} role="radio" aria-checked={ajustes.tramo === x.id} data-foco={ajustes.tramo === x.id || undefined} className={`cu-opcion${ajustes.tramo === x.id ? ' sel' : ''}`}
                    onPulsar={() => setAjustes(a => ({ ...a, tramo: x.id, variante: varianteParaTramo(x.id, a.variante), tiempo: a.tramo === x.id ? a.tiempo : tiempoDeTramo(x.id) }))}
                  >
                    {t(x.nombre)}
                  </Boton>
                ))}
              </div>
              <h2 className="cu-h2">{t('Qué números salen')}</h2>
              <div className="cu-opciones" role="radiogroup" aria-label={t('Qué números salen')}>
                {[...VARIANTES[ajustes.tramo], { id: MEZCLA, nombre: 'Mezcla', ejemplo: '🔀' }].map(v => (
                  <Boton
                    alSoltar key={v.id} role="radio" aria-checked={ajustes.variante === v.id} className={`cu-opcion${ajustes.variante === v.id ? ' sel' : ''}`}
                    onPulsar={() => setAjustes(a => ({ ...a, variante: v.id }))}
                  >
                    <span className="cu-signo rn-ejemplo" aria-hidden="true">{ingles ? v.ejemplo.replace(/,/g, '.').replace('·', '×') : v.ejemplo}</span>{t(v.nombre)}
                  </Boton>
                ))}
              </div>
              <h2 className="cu-h2">{t('Rondas')}</h2>
              <div className="cu-opciones" role="radiogroup" aria-label={t('Rondas')}>
                {RONDAS.map(x => (
                  <Boton alSoltar key={x} role="radio" aria-checked={ajustes.rondas === x} className={`cu-opcion corta${ajustes.rondas === x ? ' sel' : ''}`} onPulsar={() => setAjustes(a => ({ ...a, rondas: x }))}>{x}</Boton>
                ))}
              </div>
              <h2 className="cu-h2">{t('Tiempo para poner el marcador')}</h2>
              <div className="cu-opciones" role="radiogroup" aria-label={t('Tiempo para poner el marcador')}>
                {TIEMPOS.map(x => (
                  <Boton alSoltar key={x} role="radio" aria-checked={ajustes.tiempo === x} className={`cu-opcion corta${ajustes.tiempo === x ? ' sel' : ''}`} onPulsar={() => setAjustes(a => ({ ...a, tiempo: x }))}>
                    {x === 0 ? t('Sin límite') : t('{n} s', { n: x })}
                  </Boton>
                ))}
              </div>
              {ajustes.tramo === 'p12' && (
                <div className="aj-casillas">
                  <Casilla marcada={ajustes.todas} onCambiar={todas => setAjustes(a => ({ ...a, todas }))} explicacion={t('Si no, solo el 0, el 5, el 10… para que se estime')}>
                    {t('Todas las marcas con número')}
                  </Casilla>
                </div>
              )}
              <p className="rn-teclas">{t('Con el teclado: el equipo rojo mueve con A y D y fija con S; el azul, con ← y → y fija con ↓.')}</p>
            </div>
          </div>
          <div className="cu-ajustes-pie">
            <Boton alSoltar className="cu-secundario" onPulsar={() => setFase('personajes')}><ArrowLeft size={20} aria-hidden="true" />{t('Cambiar los personajes')}</Boton>
            <Boton alSoltar className="cu-jugar" onPulsar={empezar}><Play size={22} aria-hidden="true" />{t('Empezar')}</Boton>
          </div>
        </div>
      )}

      {(fase === 'juego' || fase === 'cuenta') && partida && (
        <DosEquipos
          className={`rn-juego${ganador ? ' terminado' : ''}`} vista={vista} nombres={[nombreDe(0), nombreDe(1)]}
          avisos={avisos}
          equipo={(i, girada) => (
            <PanelEquipo
              equipo={i} partida={partida} personaje={personajes[i]} nombre={nombreDe(i)} otro={nombreDe(i === 0 ? 1 : 0)}
              girada={girada} forma={forma} oculta={fase === 'cuenta'} reducirMov={reducirMov}
              siguienteListo={siguienteListo} segundos={ajustes.tiempo} todas={ajustes.todas}
              onMover={onMover} onSoltar={onSoltar} onFijar={onFijar} onSiguiente={onSiguiente}
            />
          )}
          centro={marcadorCentral}
        >
          {fase === 'cuenta' && <CuentaAtras vista={vista} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
          {ganador && (
            <FinDePartida
              className="rn-fin" vista={vista} ganador={ganador} nombres={[nombreDe(0), nombreDe(1)]} personajes={personajes}
              trofeo={<Trofeo />} datos={([0, 1] as const).map(i => puntosDe(nombreDe(i), partida.equipos[i].puntos))}
              repaso={repaso} barra={barra} reducir={reducirMov}
              onOtraVez={empezar} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
            />
          )}
        </DosEquipos>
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

export default LaRectaNumerica;
