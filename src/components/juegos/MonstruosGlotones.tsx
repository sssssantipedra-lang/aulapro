/**
 * «Monstruos glotones» (30-11-2026, docs/JUEGOS_DISENO.md, apartado 7), el primer juego de inglés. Llega un monstruo
 * con un antojo escrito en su cartel («I only eat things that go with AN!»); cada equipo tiene su cocina con una
 * despensa y pone en el plato **todo lo que le gusta y nada más**. Al pulsar «¡A comer!» (o al acabarse la paciencia)
 * el personaje del equipo, de camarero, le lleva el plato: el monstruo se come lo bueno, escupe con asco lo que no era
 * y señala, enfadado, lo que se ha quedado en la despensa, cada cosa con su porqué. Gana quien tenga más puntos al
 * acabar el tiempo. La lógica es `lib/juegos/monstruos.ts` y el banco, `lib/juegos/bancos/ingles/`.
 *
 * - Multitoque: cada cosa es un botón que actúa al tocarla (`pointerdown`), así que los dos equipos (y varios dedos del
 *   mismo) juegan a la vez. Con voz, mantener el dedo encima la lee y entonces la cosa se mueve al soltar.
 * - Teclado: el rojo mueve el cursor con W, A, S y D, mete o saca con E y sirve con Q; el azul, con las flechas, O y P
 *   (en la mitad girada, las flechas siguen a lo que se ve). Espacio, pausa.
 * - Primaria: una cocina de colores con monstruos blandos que exageran las caras; ESO: una máquina de clasificar oscura
 *   con monstruos geométricos de un ojo. Con «reducir movimiento», sin saltos ni temblores.
 * - «Toda la clase»: un solo panel grande contra el récord de platos perfectos del dispositivo.
 * Nada sale del dispositivo: los ajustes, los vistos y el récord son del navegador, sin nada del alumnado.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, Utensils, Volume2, VolumeX, X } from 'lucide-react';
import '../../estilos/monstruos.css';
import { useI18n } from '../../i18n';
import { leerAjustesJuego, guardarAjustesJuego, type AjustesJuego as Ajustes, type DefinicionAjustes } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, leerVistos } from '../../lib/juegos/bancos';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { COLOR_EQUIPO, nombreFinal, type IndiceEquipo } from '../../lib/juegos/equipos';
import {
  HORA_PUNTA, RACHA_DORADA, categoriaDe, cosaPorId, dadasDePartida, esHoraPunta, esTrampa,
  distribucionDespensa, falladasDePartida, formaBuena, loMejor, masFalladas, menuDeCosa, menuPorId, menusDelTramo, nuevaPartidaMonstruos, pacienciaQueda, porQue,
  quedaDePartida, reducirMonstruos, type AccionMonstruos, type CosaMonstruo, type IdiomaInterfaz, type MenuMonstruo,
  type NivelPaciencia, type PartidaMonstruos,
} from '../../lib/juegos/monstruos';
import { TRAMOS, esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { formaDePanel } from '../../lib/juegos/vista';
import { LANG_CONTENIDO, useVoz } from '../../lib/juegos/voz';
import { useBucle } from '../../hooks/useBucle';
import { AjustesJuego } from './AjustesJuego';
import { Boton } from './Boton';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos, MarcaEquipo } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { Chispas, Sello } from './Efectos';
import { ElegirPersonajes } from './ElegirPersonajes';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import { MonstruoDibujo, type CaraMonstruo } from './MonstruoDibujo';
import { Personaje } from './Personaje';
import type { ItemRepaso } from './Repaso';
import { useConfeti, useEleccionPersonajes, useHueco, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';

const HUECO = (n: string) => `juegos/monstruos/${n}.webp`;
const ILUS = (n: string) => `ilustraciones/${n}.webp`;
const EN = LANG_CONTENIDO.en;
/** El texto de una cosa sin el hueco («… July» → «July»), para decirlo en una frase. */
const sinHueco = (x: string): string => x.replace(/…/g, ' ').replace(/\s+/g, ' ').trim();
/** Lo que se mantiene el dedo para oír una cosa (con voz). */
const PARA_OIR = 450;
/** Los tiempos del banquete (ms desde que se sirve): el camarero corre, se come cada buena, escupe, señala. */
const T_CORRE = 380;
const PASO_COMER = 260;
const PAUSA_ESCUPIR = 750;
const PAUSA_FALTA = 700;

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';
type Accion = AccionMonstruos | { tipo: 'nueva'; partida: PartidaMonstruos };
function reducir(p: PartidaMonstruos | null, a: Accion): PartidaMonstruos | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirMonstruos(p, a) : p;
}

/* ── Los ajustes ── */

const TODOS_TRAMOS = TRAMOS.map(x => x.id);
function definicion(conVoz: boolean): DefinicionAjustes {
  return {
    juego: 'monstruos',
    tramos: TODOS_TRAMOS,
    focos: Object.fromEntries(TODOS_TRAMOS.map(t => [t, menusDelTramo(t, conVoz).map(m => ({ id: m.id, nombre: m.nombre, ejemplo: m.ejemplo }))])),
    duracion: { titulo: 'Duración', opciones: [{ id: 3, nombre: '3 min' }, { id: 4, nombre: '4 min' }, { id: 5, nombre: '5 min' }], deTramo: () => 4 },
    propias: [
      {
        clave: 'paciencia', titulo: 'Paciencia de los monstruos',
        opciones: [{ id: 'tranquila', nombre: 'Tranquila' }, { id: 'normal', nombre: 'Normal' }, { id: 'exigente', nombre: 'Exigente' }],
        deTramo: t => (t === 'p12' ? 'tranquila' : 'normal'),
      },
      { clave: 'modo', titulo: 'Quién juega', opciones: [{ id: 'equipos', nombre: 'Dos equipos' }, { id: 'clase', nombre: 'Toda la clase' }] },
    ],
    idiomaVoz: 'en',
  };
}

/* ── El récord de «Toda la clase» (platos perfectos), en el dispositivo ── */

const CLAVE_RECORD = 'aulapro_monstruos_record';
function leerRecords(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_RECORD) ?? '{}') as unknown;
    return v && typeof v === 'object' ? v as Record<string, number> : {};
  } catch { return {}; }
}
function guardarRecord(clave: string, n: number) {
  try { localStorage.setItem(CLAVE_RECORD, JSON.stringify({ ...leerRecords(), [clave]: n })); } catch { /* sin almacenamiento */ }
}

/* ── Medir la despensa ── */

function useMedida(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [m, setM] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      // El panel del azul va girado: el tamaño de la caja girada es el mismo
      setM(v => (Math.abs(v.w - el.clientWidth) < 1 && Math.abs(v.h - el.clientHeight) < 1 ? v : { w: el.clientWidth || r.width, h: el.clientHeight || r.height }));
    };
    medir();
    if (typeof ResizeObserver !== 'function') return;
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return m;
}

/* ── Lo de dentro de cada cosa ── */

function CosaVista({ c, m, ayuda, conPalabra }: { c: CosaMonstruo; m: MenuMonstruo; ayuda?: boolean; conPalabra?: boolean }) {
  if (m.tipo === 'numeros' && c.dibujo) {
    const n = c.cuenta ?? 1;
    return (
      <span className={`mo-cuenta n${n > 5 ? 2 : 1}`} data-n={n}>
        {Array.from({ length: n }, (_, k) => <img key={k} src={ILUS(c.dibujo!)} alt="" draggable={false} />)}
      </span>
    );
  }
  // Sin voz en inglés, el sonido inicial lleva la palabra escrita con la inicial resaltada: si no, solo podría jugar
  // quien ya sabe el nombre inglés de cada dibujo
  if (m.tipo === 'letras' && conPalabra) {
    return (
      <>
        <img className="mo-dib con-palabra" src={ILUS(c.dibujo!)} alt="" draggable={false} />
        <span className="mo-palabra-letra" lang={EN}><b>{c.texto.charAt(0)}</b>{c.texto.slice(1)}</span>
      </>
    );
  }
  if (m.tipo === 'letras' || m.tipo === 'colores') return <img className="mo-dib" src={ILUS(c.dibujo!)} alt="" draggable={false} />;
  return (
    <>
      {c.dibujo && <img className="mo-dib-p" src={ILUS(c.dibujo)} alt="" draggable={false} />}
      <span className="mo-palabra jg-contenido" lang={EN} style={{ '--mo-len': String(Math.max(4, c.texto.length)) } as CSSProperties}>{c.texto}</span>
      {ayuda && null}
    </>
  );
}

/** Una cosa de la despensa: al tocarla va al plato (o vuelve). Con voz, mantener el dedo la lee. */
function TeclaCosa({ c, m, enPlato, activa, cursor, estado, oir, conPalabra, onToggle, onOir, estilo }: {
  c: CosaMonstruo; m: MenuMonstruo; enPlato: boolean; activa: boolean; cursor: boolean; conPalabra: boolean;
  /** Durante el banquete: la que faltaba (con anillo). */
  estado?: 'faltaba' | null;
  oir: boolean; onToggle: () => void; onOir: () => void; estilo?: CSSProperties;
}) {
  const largo = useRef<{ id: number; oida: boolean } | null>(null);
  const limpiar = () => { if (largo.current) window.clearTimeout(largo.current.id); largo.current = null; };
  useEffect(() => limpiar, []);
  return (
    <button
      type="button"
      className={`mo-cosa${enPlato ? ' fuera' : ''}${cursor ? ' cursor' : ''}${estado ? ` ${estado}` : ''}`}
      style={estilo} disabled={!activa || enPlato} aria-pressed={enPlato} aria-label={c.texto} lang={EN}
      onPointerDown={e => {
        if (!activa || enPlato || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        if (!oir) { onToggle(); return; }
        limpiar();
        const id = window.setTimeout(() => { if (largo.current) { largo.current.oida = true; onOir(); } }, PARA_OIR);
        largo.current = { id, oida: false };
      }}
      onPointerUp={() => {
        const l = largo.current;
        limpiar();
        if (oir && l && !l.oida) onToggle();
      }}
      onPointerCancel={limpiar}
      onClick={e => { if (e.detail === 0 && activa) onToggle(); }}
    >
      <CosaVista c={c} m={m} conPalabra={conPalabra} />
    </button>
  );
}

/* ── El cartel con el antojo ── */

function Cartel({ m, cat, ayuda, eso, oculta, onOir, t }: {
  m: MenuMonstruo; cat: string; ayuda: boolean; eso: boolean; oculta: boolean; onOir: (() => void) | null;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  const c = categoriaDe(m, cat)!;
  if (oculta) return <div className="mo-cartel oculto"><span className="mo-cartel-grande">?</span></div>;
  let grande: ReactNode = <span className="mo-cartel-grande jg-contenido" lang={EN}>{c.cartel}</span>;
  let extra: ReactNode = null;
  if (m.tipo === 'letras') {
    grande = <span className="mo-cartel-grande letra" lang={EN}>{c.cartel}</span>;
    extra = c.ejemploDibujo && <span className="mo-cartel-ej"><img src={ILUS(c.ejemploDibujo)} alt="" draggable={false} /><span lang={EN}>{c.ejemplo.replace(/^like /, '')}</span></span>;
  } else if (m.tipo === 'colores') {
    grande = (
      <span className="mo-cartel-grande color jg-contenido" lang={EN}>
        {ayuda && <span className="mo-muestra" style={{ background: c.color }} aria-hidden="true" />}
        {c.cartel.toUpperCase()}
      </span>
    );
  } else if (m.tipo === 'numeros') {
    grande = (
      <span className="mo-cartel-grande numero jg-contenido" lang={EN}>
        {c.cartel.toUpperCase()}{ayuda && <span className="mo-cifra" aria-hidden="true">{c.id}</span>}
      </span>
    );
  }
  return (
    <div className={`mo-cartel${eso ? ' eso' : ''}`}>
      <span className="mo-cartel-fila">
        {grande}
        {m.tipo === 'letras' && extra}
        {onOir && (
          <Boton alSoltar className="mo-oir" aria-label={t('Oír el antojo')} title={t('Oír el antojo')} onPulsar={onOir}><Volume2 size={18} /></Boton>
        )}
      </span>
      {m.tipo !== 'letras' && <span className="mo-antojo jg-contenido" lang={EN}>{c.antojo}</span>}
      {m.tipo !== 'letras' && c.ejemplo && <span className="mo-ejemplo jg-contenido" lang={EN}>{t('Por ejemplo: {x}', { x: c.ejemplo })}</span>}
    </div>
  );
}

/* ── El fondo ── */

function Fondo({ eso, forma }: { eso: boolean; forma: 'ancho' | 'alto' }) {
  const src = useHueco(HUECO(`fondo-${eso ? 'eso' : 'primaria'}-${forma}`));
  if (src) return <img className="mo-fondo-img" src={src} alt="" draggable={false} />;
  return <span className={`mo-fondo ${eso ? 'eso' : 'prim'}`} aria-hidden="true" />;
}

/* ── El plato ── */

/** Lo menos que mide una cosa en el plato: 44 px de alto (y 72 de ancho si es una palabra). */
const PLATO_MIN = 44;
/** El relleno del plato (arriba y abajo, a los lados), y en un panel bajo. */
const PLATO_PAD = [6, 14] as const;
const PLATO_PAD_BAJO = [3, 8] as const;
/**
 * Cómo van las cosas del plato: columnas, tamaño de cada una y, si no caben a 44 px, la altura que necesita la mesa
 * (`minMesa`). La altura que hace falta sale solo del ancho, así que hacer crecer la mesa no cambia la cuenta.
 */
function medidaDelPlato(n: number, w: number, h: number, palabras: boolean, pad: number, hueco = 4): { cols: number; filas: number; tw: number; th: number; minMesa: number } {
  if (n <= 0 || w <= 0) return { cols: 1, filas: 1, tw: PLATO_MIN, th: PLATO_MIN, minMesa: 0 };
  const minAncho = palabras ? 72 : PLATO_MIN;
  const caben = Math.max(1, Math.floor((w + hueco) / (minAncho + hueco)));
  const filasMin = Math.ceil(n / Math.min(n, caben));
  const minMesa = filasMin * PLATO_MIN + (filasMin - 1) * hueco + pad * 2 + 2;
  const d = distribucionDespensa(n, w - 1, Math.max(PLATO_MIN, h - 1), palabras, hueco);
  const cols = Math.min(d.cols, caben);
  const filas = Math.ceil(n / cols);
  const tw = Math.max(minAncho, Math.min(palabras ? d.tw : Math.min(d.tw, d.th), (w - hueco * (cols - 1)) / cols));
  const th = Math.max(PLATO_MIN, Math.min(palabras ? d.th : tw, (h - hueco * (filas - 1)) / filas));
  return { cols, filas, tw: Math.floor(tw), th: Math.floor(th), minMesa };
}

/* ── El panel de cada equipo ── */

interface PropsPanel {
  i: IndiceEquipo;
  partida: PartidaMonstruos;
  reloj: number;
  nombre: string;
  personaje: string;
  forma: 'ancho' | 'alto';
  oculta: boolean;
  reducirMov: boolean;
  lang: IdiomaInterfaz;
  cursor: number | null;
  /** Con voz para este equipo (el menú de su monstruo puede pedirla aunque los ajustes no). */
  hablar: boolean;
  /** Sin voz en inglés en el navegador: el sonido inicial lleva la palabra escrita. */
  sinVoz: boolean;
  /** En pausa no se toca nada: ni con el dedo, ni con el teclado, ni con el lector de pantalla. */
  pausa: boolean;
  solo: boolean;
  onAlternar: (i: IndiceEquipo, id: string) => void;
  onServir: (i: IndiceEquipo) => void;
  onCols: (i: IndiceEquipo, cols: number) => void;
  onOir: (i: IndiceEquipo, texto: string) => void;
  efecto: (e: Efecto) => void;
}

function Panel(p: PropsPanel) {
  const { t } = useI18n();
  const { partida, i, reloj } = p;
  const e = partida.equipos[i];
  const m = e.monstruo;
  const menu = m ? menuPorId(m.menu)! : null;
  const eso = esEso(partida.tramo);
  const r = e.fase === 'banquete' ? e.resultado : null;
  const dt = r ? reloj - r.servido : 0;
  const eligiendo = e.fase === 'eligiendo' && !p.oculta && !p.pausa;
  const queda = m && e.fase === 'eligiendo' ? pacienciaQueda(m, reloj) : 1;
  const punta = esHoraPunta(partida, reloj);

  /* ── El banquete, paso a paso ── */
  const nb = r?.bien.length ?? 0;
  const tEscupir = T_CORRE + nb * PASO_COMER + 120;
  const tFalta = tEscupir + (r?.sobran.length ? PAUSA_ESCUPIR : 0);
  const tFinal = tFalta + (r?.faltan.length ? PAUSA_FALTA : 0);
  const comidas = r ? r.bien.filter((_, j) => dt >= T_CORRE + j * PASO_COMER + PASO_COMER * 0.6) : [];
  const escupe = !!r && r.sobran.length > 0 && dt >= tEscupir;
  const senala = !!r && r.faltan.length > 0 && dt >= tFalta;
  const fin = !!r && dt >= tFinal;
  let cara: CaraMonstruo = 'boca';
  if (e.fase === 'llegando') cara = 'normal';
  else if (e.fase === 'eligiendo') cara = queda < 0.25 ? 'enfado' : 'boca';
  else if (r) {
    if (r.hambre) cara = 'triste';
    else if (dt < T_CORRE) cara = 'boca';
    else if (dt < tEscupir) cara = 'mastica';
    else if (escupe && dt < tFalta) cara = 'asco';
    else if (senala) cara = 'enfado';
    else cara = r.perfecto ? 'lleno' : 'normal';
  }

  /* ── Sonidos del banquete ── */
  const paso = !r ? -1 : r.hambre ? 0 : comidas.length + (escupe ? 100 : 0) + (senala ? 1000 : 0) + (fin ? 10000 : 0);
  const pasoAntes = useRef(-1);
  const { efecto } = p;
  useEffect(() => {
    if (!r) { pasoAntes.current = -1; return; }
    const antes = pasoAntes.current;
    pasoAntes.current = paso;
    if (paso === antes) return;
    if (r.hambre) { if (antes < 0) efecto('nada'); return; }
    if (antes < 0) { efecto('tambor'); return; }
    const comidasAntes = antes % 100;
    if (paso % 100 > comidasAntes) efecto('nam');
    if (escupe && Math.floor((antes % 1000) / 100) === 0) efecto('escupir');
    if (senala && Math.floor((antes % 10000) / 1000) === 0) efecto('fallo');
    if (fin && antes < 10000 && r.perfecto) efecto(r.dorado || r.horaPunta ? 'turbo' : 'punto');
  }, [paso, r, escupe, senala, fin, efecto]);

  /* ── La llegada ── */
  const k = m?.k ?? -1;
  useEffect(() => {
    if (k < 0 || p.oculta) return;
    p.efecto(m?.dorado ? 'campana' : 'pop');
    // Solo al llegar un monstruo nuevo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, p.oculta]);

  /* ── La despensa: tamaño de las cosas ── */
  const despRef = useRef<HTMLDivElement>(null);
  const medida = useMedida(despRef);
  const n = m?.despensa.length ?? 0;
  const palabras = menu?.tipo === 'palabras';
  const hueco = medida.w < 500 ? 6 : 10;
  // Un píxel de margen: con el redondeo, la última de la fila no debe saltar a la siguiente
  const dist = useMemo(() => distribucionDespensa(n, medida.w - 1, medida.h - 1, palabras, hueco), [n, medida.w, medida.h, palabras, hueco]);
  const { onCols } = p;
  useEffect(() => { onCols(i, dist.cols); }, [onCols, i, dist.cols]);

  /* ── El plato: las cosas en filas que quepan, de 44 px como mínimo; si no caben, la mesa crece ── */
  const platoRef = useRef<HTMLDivElement>(null);
  const tamPlato = useMedida(platoRef);
  const np = e.plato.length;
  const panelRef = useRef<HTMLDivElement>(null);
  const tamPanel = useMedida(panelRef);
  const bajo = tamPanel.h > 0 && tamPanel.h < 470;
  const estrecho = tamPanel.w > 0 && tamPanel.w < 520;
  const platoPad = bajo ? PLATO_PAD_BAJO : PLATO_PAD;
  const platoMed = useMemo(() => medidaDelPlato(np, tamPlato.w - platoPad[1] * 2, tamPlato.h - platoPad[0] * 2, palabras, platoPad[0]), [np, tamPlato.w, tamPlato.h, palabras, platoPad]);

  const crece = Math.min(1.22, 1 + e.platos * 0.03);
  const pj: 'quieto' | 'carrera' | 'celebra' | 'triste' = !r ? 'quieto' : r.hambre ? 'triste' : dt < T_CORRE + 250 ? 'carrera' : r.perfecto ? 'celebra' : 'quieto';
  const sirviendo = !!r && !r.hambre && dt < T_CORRE + 250;

  /* ── Lo que se explica ── */
  const primeraSobra = r?.sobran[0] ? cosaPorId(r.sobran[0]) : undefined;
  const primeraFalta = r?.faltan[0] ? cosaPorId(r.faltan[0]) : undefined;
  const trampaBien = r && r.perfecto ? r.bien.map(cosaPorId).find(c => c && menu && esTrampa(c, menu, p.lang)) : undefined;

  const despensaClase = `mo-despensa${palabras ? ' palabras' : ''}${menu?.tipo === 'numeros' ? ' numeros' : ''}`;
  const estiloCosa = { width: `${dist.tw}px`, height: `${dist.th}px`, '--mo-tw': `${dist.tw}px`, '--mo-th': `${dist.th}px` } as CSSProperties;

  return (
    <div ref={panelRef} className={`mo-panel e${i}${eso ? ' jg-eso eso' : ' prim'}${bajo ? ' bajo' : ''}${estrecho ? ' estrecho' : ''} fase-${e.fase}${punta ? ' punta' : ''}${m?.dorado ? ' con-dorado' : ''}${escupe && !p.reducirMov && !eso ? ' jg-tiembla' : ''}`} style={{ '--eq-c': COLOR_EQUIPO[i] } as CSSProperties}>
      <Fondo eso={eso} forma={p.forma} />
      <header className="mo-cab">
        <span className="mo-nombre"><MarcaEquipo equipo={i} />{p.nombre}</span>
        <span className="mo-racha" aria-label={t('Racha: {n} de {m}', { n: e.racha, m: RACHA_DORADA })} title={t('Tres platos perfectos seguidos traen un monstruo dorado')}>
          {Array.from({ length: RACHA_DORADA }, (_, x) => <span key={x} className={x < e.racha ? 'si' : ''} />)}
        </span>
        {m?.dorado && e.fase !== 'listo' && <span className="mo-insignia dorado">{t('Dorado ×2')}</span>}
        <span className="mo-puntos" aria-label={e.puntos === 1 ? t('1 punto') : t('{n} puntos', { n: e.puntos })}>{e.puntos}</span>
      </header>

      <div className="mo-escena">
        <span className="mo-cola" aria-hidden="true"><span /><span /></span>
        {m && e.fase !== 'listo' && (
          <span className={`mo-bicho${e.fase === 'llegando' ? ' llega' : ''}${e.fase === 'eligiendo' && queda < 0.25 ? ' impaciente' : ''}${r?.hambre ? ' se-va' : ''}`} style={{ '--mo-crece': String(crece) } as CSSProperties}>
            <MonstruoDibujo forma={m.forma} tono={m.tono} cara={p.oculta ? 'normal' : cara} eso={eso} dorado={m.dorado} />
            {escupe && !p.reducirMov && <span className="mo-babas" aria-hidden="true"><i /><i /><i /></span>}
          </span>
        )}
        {m && menu && e.fase !== 'listo' && (
          <Cartel
            m={menu} cat={m.cat} ayuda={m.ayuda} eso={eso} oculta={p.oculta} t={t}
            onOir={p.hablar ? () => p.onOir(i, categoriaDe(menu, m.cat)!.antojo) : null}
          />
        )}
        {e.fase === 'listo' && !p.solo && partida.estado !== 'fin' && <p className="mo-espera">{t('¡Listos! Esperando al otro equipo…')}</p>}
        {m && e.fase === 'eligiendo' && (
          <span className={`mo-paciencia${queda < 0.25 ? ' poca' : queda < 0.5 ? ' media' : ''}`} role="progressbar" aria-label={t('Paciencia')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(queda * 100)}>
            <span style={{ width: `${queda * 100}%` }} />
          </span>
        )}
        {/* El banquete: lo que se explica, un momento cada vez (lo de más, lo que faltaba, el plato perfecto) */}
        {r && menu && dt >= T_CORRE - 100 && (
          <div className={`mo-burbuja${eso ? ' eso' : ''}${senala ? ' falta' : escupe ? ' mal' : r.perfecto ? ' bien' : ''}`} role="presentation">
            <div className="mo-b-cuerpo">
              {r.hambre && <p className="mo-b-titulo">{t('¡Se va con hambre!')}</p>}
              {senala && primeraFalta && (
                <>
                  <p className="mo-b-titulo">{t('¡Me faltaba {x}!', { x: sinHueco(primeraFalta.texto) })}</p>
                  <p className="mo-b-forma jg-contenido" lang={EN}>{formaBuena(primeraFalta, menu)}</p>
                  <p className="mo-b-regla">{porQue(primeraFalta, menu, p.lang)}</p>
                </>
              )}
              {!senala && escupe && primeraSobra && (
                <>
                  <p className="mo-b-titulo">{eso ? t('No va') : t('¡Puaj!')}{r.sobran.length > 1 ? ` (${r.sobran.length})` : ''}</p>
                  <p className="mo-b-forma jg-contenido" lang={EN}>{formaBuena(primeraSobra, menu)}</p>
                  <p className="mo-b-regla">{porQue(primeraSobra, menu, p.lang)}</p>
                </>
              )}
              {!senala && !escupe && !r.hambre && r.perfecto && fin && (
                <>
                  <span className="mo-perfecto">
                    <Sello color={eso ? '#facc15' : '#15803d'}>{t('¡Plato perfecto!')}</Sello>
                    {!p.reducirMov && !eso && <Chispas n={14} />}
                  </span>
                  {trampaBien && (
                    <p className="mo-b-trampa"><b className="jg-contenido" lang={EN}>✓ {formaBuena(trampaBien, menu)}</b> {porQue(trampaBien, menu, p.lang)}</p>
                  )}
                </>
              )}
              {!senala && !escupe && !r.hambre && !(r.perfecto && fin) && <p className="mo-b-titulo ñam">{eso ? '…' : t('¡Ñam, ñam!')}</p>}
            </div>
            {!r.hambre && (
              <span className={`mo-mas${r.puntos === 0 ? ' cero' : ''}`}>
                +{r.puntos}{r.factor > 1 && <small> ×{r.factor}</small>}{r.propina && fin && <small className="mo-propina"> {t('¡Con propina!')}</small>}
              </span>
            )}
          </div>
        )}
      </div>

      <div ref={despRef} className={despensaClase} role="group" aria-label={t('Despensa')} style={{ '--mo-cols': String(dist.cols), gap: `${hueco}px` } as CSSProperties}>
        {m && menu && m.despensa.map((id, x) => {
          const c = cosaPorId(id)!;
          if (p.oculta) return <span key={id} className="mo-cosa oculta" style={estiloCosa}>?</span>;
          const enPlato = e.plato.includes(id);
          return (
            <TeclaCosa
              key={id} c={c} m={menu} enPlato={enPlato} activa={eligiendo} cursor={p.cursor === x && eligiendo}
              estado={senala && r?.faltan.includes(id) ? 'faltaba' : null}
              oir={p.hablar} conPalabra={p.sinVoz} onOir={() => p.onOir(i, c.texto)} onToggle={() => p.onAlternar(i, id)} estilo={estiloCosa}
            />
          );
        })}
      </div>

      {/* Con el plato lleno en un panel estrecho, el camarero espera más pequeño: el sitio es para el plato (depende solo
          del ancho del panel y de cuántas cosas hay, no de lo que mide el plato) */}
      <div className="mo-mesa" data-lleno={(tamPanel.w < 720 && np >= (palabras ? 3 : 5)) || undefined} style={platoMed.minMesa ? { '--mo-mesa-min': `${platoMed.minMesa}px` } as CSSProperties : undefined}>
        <span className={`mo-camarero${sirviendo ? ' sirve' : ''}`}>
          <Personaje id={p.personaje} pose={pj} alto="var(--mo-pj)" reducir={p.reducirMov} />
        </span>
        <div
          ref={platoRef} className={`mo-plato${sirviendo ? ' viaja' : ''}${np === 0 ? ' vacio' : ''}`} data-filas={platoMed.filas > 1 || undefined} role="group" aria-label={t('Plato')}
          style={{ padding: `${platoPad[0]}px ${platoPad[1]}px`, ...(np > 0 ? { '--mo-pc': String(platoMed.cols), '--mo-ptw': `${platoMed.tw}px`, '--mo-pth': `${platoMed.th}px` } : {}) } as CSSProperties}
        >
          {e.plato.length === 0 && eligiendo && <span className="mo-plato-pista">{t('Toca lo que le gusta')}</span>}
          {m && menu && e.plato.map(id => {
            const c = cosaPorId(id)!;
            const comida = comidas.includes(id);
            const escupida = escupe && !!r?.sobran.includes(id);
            return (
              <Boton
                key={id} className={`mo-en-plato${comida ? ' comida' : ''}${escupida ? ' escupida' : ''}`} disabled={!eligiendo}
                aria-label={t('Sacar del plato: {x}', { x: c.texto })} onPulsar={() => p.onAlternar(i, id)}
              >
                <CosaVista c={c} m={menu} />
                {escupida && <span className="mo-marca-mal" aria-hidden="true">✗</span>}
              </Boton>
            );
          })}
        </div>
        <Boton className="mo-comer" disabled={!eligiendo || e.plato.length === 0} onPulsar={() => p.onServir(i)} aria-label={t('¡A comer!')}>
          <Utensils size={22} aria-hidden="true" /><span>{t('¡A comer!')}</span>
        </Boton>
      </div>
    </div>
  );
}

/* ── El repaso ── */

type Traducir = (k: string, v?: Record<string, string | number>) => string;

function repasoDe(p: PartidaMonstruos, i: IndiceEquipo, lang: IdiomaInterfaz, t: Traducir): ItemRepaso[] {
  return masFalladas(p.equipos[i]).map(f => {
    const c = cosaPorId(f.id)!;
    const menu = menuDeCosa(f.id)!;
    const forma = formaBuena(c, menu);
    const cat = categoriaDe(menu, c.cat);
    const detalle = [
      f.sobra > 0 ? (f.sobra === 1 ? t('Puesta de más una vez') : t('Puesta de más {n} veces', { n: f.sobra })) : '',
      f.falta > 0 ? (f.falta === 1 ? t('Olvidada en la despensa una vez') : t('Olvidada en la despensa {n} veces', { n: f.falta })) : '',
    ].filter(Boolean).join(' · ');
    return {
      id: f.id,
      texto: (
        <span className="mo-rp">
          {c.dibujo && <img src={ILUS(c.dibujo)} alt="" draggable={false} />}
          <span lang={EN}>{forma}</span>
          {cat && menu.tipo !== 'letras' && menu.tipo !== 'numeros' && <small className="mo-rp-cat" lang={EN}>{cat.cartel}</small>}
        </span>
      ),
      etiqueta: forma,
      regla: porQue(c, menu, lang),
      detalle,
    };
  });
}

/* ── El juego ── */

export function MonstruosGlotones({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { t, lang } = useI18n();
  const idioma = (lang === 'en' || lang === 'ca' ? lang : 'es') as IdiomaInterfaz;
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  const voz = useVoz('en');

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const def = useMemo(() => definicion(voz.disponible), [voz.disponible]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(definicion(false), tramoClase));
  const solo = ajustes.propias.modo === 'clase';
  const { vista: vistaAuto, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const vista = vistaAuto;
  const forma = solo ? (tam.w > tam.h ? 'ancho' : 'alto') : formaDePanel(vista, tam.w, tam.h);

  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = (i: IndiceEquipo) => (solo ? t('Toda la clase') : nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'));
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const pausaRef = useRef(pausa);
  useLayoutEffect(() => { pausaRef.current = pausa; }, [pausa]);
  const [reloj, setReloj] = useState(0);

  /* ── Sonido ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto) => sonarEfecto(e, silencioRef.current), []);
  const { completa, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const confeti = useConfeti(lienzoRef);

  /* ── Al cambiar de fase, el foco a lo primero de la nueva ── */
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

  /* ── La partida ── */
  const [nPartida, setNPartida] = useState(0);
  const menusConVoz = voz.disponible;
  function empezar(revancha: readonly string[] = []) {
    guardarAjustesJuego(def, ajustes);
    despachar({
      tipo: 'nueva', partida: nuevaPartidaMonstruos({
        tramo: ajustes.tramo, foco: ajustes.foco, minutos: ajustes.duracion, paciencia: (ajustes.propias.paciencia as NivelPaciencia) ?? 'normal',
        semilla: semillaNueva(), conVoz: menusConVoz, equipos: solo ? 1 : 2, revancha, vistos: leerVistos('monstruos'),
      }),
    });
    setNPartida(x => x + 1);
    setReloj(0);
    setPausa(false);
    setCursores([0, 0]);
    setTeclado(false);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  const ganador = partida?.estado === 'fin' ? partida.ganador : null;
  const activo = fase === 'juego' && !pausa && !!partida && !ganador;
  const relojRef = useRef(0);
  const ahora = useBucle(useCallback((ms: number) => {
    relojRef.current = ms;
    despachar({ tipo: 'tick', ahora: ms });
    setReloj(v => (Math.floor(v / 100) === Math.floor(ms / 100) ? v : ms));
  }, []), activo, nPartida);

  /* ── Los avisos de tiempo: la hora punta y los últimos diez segundos ── */
  const queda = partida ? quedaDePartida(partida, reloj) : 0;
  const enPunta = !!partida && partida.estado === 'jugando' && queda <= HORA_PUNTA && queda > 0;
  useEffect(() => { if (enPunta && fase === 'juego') efecto('silbato'); }, [enPunta, fase, efecto]);
  const segundos = Math.ceil(queda / 1000);
  useEffect(() => { if (fase === 'juego' && partida?.estado === 'jugando' && segundos <= 10 && segundos > 0) efecto('tic'); }, [segundos, fase, partida?.estado, efecto]);

  /* ── Las acciones ── */
  // En pausa nada cambia (la capa tapa los toques; esto, además, el teclado y el lector de pantalla)
  const onAlternar = useCallback((i: IndiceEquipo, id: string) => {
    if (pausaRef.current) return;
    despachar({ tipo: 'alternar', equipo: i, id, ahora: ahora() });
    efecto('pop');
  }, [ahora, efecto]);
  const onServir = useCallback((i: IndiceEquipo) => { if (!pausaRef.current) despachar({ tipo: 'servir', equipo: i, ahora: ahora() }); }, [ahora]);
  const colsRef = useRef<[number, number]>([3, 3]);
  const onCols = useCallback((i: IndiceEquipo, cols: number) => { colsRef.current[i] = cols; }, []);
  const hablarRef = useRef<[boolean, boolean]>([false, false]);
  const onOir = useCallback((i: IndiceEquipo, texto: string) => { if (hablarRef.current[i]) voz.decir(texto); }, [voz]);

  /* ── La voz, por equipo: el menú del monstruo de cada uno puede pedirla (cómo suena -ed) aunque los ajustes no ── */
  const menuDe = (i: IndiceEquipo) => (partida?.equipos[i]?.monstruo ? menuPorId(partida.equipos[i].monstruo!.menu) : null);
  const menuActual = menuDe(0);
  const hablarDe = (i: IndiceEquipo) => voz.disponible && (ajustes.voz || !!menuDe(i)?.conVoz);
  const hablar0 = hablarDe(0);
  const hablar1 = hablarDe(1);
  const hablar = hablar0;
  useLayoutEffect(() => { hablarRef.current = [hablar0, hablar1]; }, [hablar0, hablar1]);
  const kSolo = solo && fase === 'juego' ? partida?.equipos[0]?.monstruo?.k ?? -1 : -1;
  useEffect(() => {
    if (kSolo < 0 || !hablar || !menuActual || !partida?.equipos[0]?.monstruo) return;
    voz.decir(categoriaDe(menuActual, partida.equipos[0].monstruo.cat)!.antojo);
    // Solo al llegar un monstruo nuevo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kSolo]);

  /* ── El teclado ── */
  const [cursores, setCursores] = useState<[number, number]>([0, 0]);
  const [teclado, setTeclado] = useState(false);
  const partidaRef = useRef(partida);
  useLayoutEffect(() => { partidaRef.current = partida; }, [partida]);
  const cursoresRef = useRef(cursores);
  useLayoutEffect(() => { cursoresRef.current = cursores; }, [cursores]);
  const faseRef = useRef(fase);
  useLayoutEffect(() => { faseRef.current = fase; }, [fase]);
  const vistaRef = useRef(vista);
  useLayoutEffect(() => { vistaRef.current = vista; }, [vista]);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const p = partidaRef.current;
      if (faseRef.current !== 'juego' || !p || editando !== null || ev.ctrlKey || ev.metaKey || ev.altKey || p.estado === 'fin') return;
      if (ev.target instanceof HTMLElement && ev.target.closest('.rp-fondo')) return;
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (k === ' ') { if (!(ev.target instanceof HTMLButtonElement)) { ev.preventDefault(); setPausa(x => !x); } return; }
      const mapa: Record<string, [IndiceEquipo, 'arriba' | 'abajo' | 'izq' | 'der' | 'meter' | 'servir']> = {
        w: [0, 'arriba'], s: [0, 'abajo'], a: [0, 'izq'], d: [0, 'der'], e: [0, 'meter'], q: [0, 'servir'],
        ArrowUp: [1, 'arriba'], ArrowDown: [1, 'abajo'], ArrowLeft: [1, 'izq'], ArrowRight: [1, 'der'], o: [1, 'meter'], p: [1, 'servir'],
      };
      const m = mapa[k];
      if (!m) return;
      ev.preventDefault();
      if (pausaRef.current) return;
      const i: IndiceEquipo = p.equipos.length === 1 ? 0 : m[0];
      const eq = p.equipos[i];
      if (!eq?.monstruo || eq.fase !== 'eligiendo') return;
      setTeclado(true);
      const n = eq.monstruo.despensa.length;
      const cols = colsRef.current[i] || 3;
      const cur = Math.min(cursoresRef.current[i], n - 1);
      // En la mitad girada (el azul cara a cara), las flechas siguen a lo que se ve
      const girado = vistaRef.current === 'cara' && i === 1 && p.equipos.length === 2;
      const s = girado ? -1 : 1;
      let nuevo = cur;
      if (m[1] === 'izq') nuevo = cur - s;
      else if (m[1] === 'der') nuevo = cur + s;
      else if (m[1] === 'arriba') nuevo = cur - s * cols;
      else if (m[1] === 'abajo') nuevo = cur + s * cols;
      else if (m[1] === 'meter') { onAlternar(i, eq.monstruo.despensa[cur]); return; }
      else if (m[1] === 'servir') { onServir(i); return; }
      nuevo = Math.max(0, Math.min(n - 1, nuevo));
      setCursores(c => (i === 0 ? [nuevo, c[1]] : [c[0], nuevo]));
      if (hablarRef.current[i]) voz.decir(cosaPorId(eq.monstruo.despensa[nuevo])?.texto ?? '');
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [editando, onAlternar, onServir, voz]);

  /* ── El final: vistos, difíciles, récord, fanfarria y confeti ── */
  const finClave = ganador ? `${partida?.semilla}-${nPartida}` : null;
  // El récord de antes de esta partida (se lee al acabar, antes de guardar el nuevo)
  const record = useMemo(() => {
    if (!finClave || !partida || !solo) return null;
    return { antes: leerRecords()[`${partida.tramo}:${partida.foco}:${ajustes.duracion}`] ?? 0, ahora: partida.equipos[0].perfectos };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finClave]);
  useEffect(() => {
    if (!ganador || !finClave || !partida) return;
    guardarVistos('monstruos', dadasDePartida(partida));
    apuntarDificiles('monstruos', falladasDePartida(partida));
    efecto('fin');
    if (solo) {
      const clave = `${partida.tramo}:${partida.foco}:${ajustes.duracion}`;
      const antes = leerRecords()[clave] ?? 0;
      const ahoraN = partida.equipos[0].perfectos;
      if (ahoraN > antes) guardarRecord(clave, ahoraN);
    }
    const colors = solo || ganador.length === 2 ? ['#ef4444', '#3b82f6', '#fde047', '#22c55e'] : ganador[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
    // Solo al acabar una partida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finClave]);
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(
    () => (partida && ganador && !solo ? [repasoDe(partida, 0, idioma, t), repasoDe(partida, 1, idioma, t)] : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finClave, idioma]);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !ganador;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });
  const alternarSilencio = () => { const si = !silencio; setSilencio(si); guardarSilencioJuegos(si); };

  const eso = esEso(ajustes.tramo);
  const portada = useHueco(HUECO('portada'));
  const trofeoImg = useHueco(HUECO('trofeo'));

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && !ganador && (
        <Boton alSoltar className="cu-ico" aria-label={t(pausa ? 'Seguir' : 'Pausa')} title={t(pausa ? 'Seguir' : 'Pausa (Espacio)')} aria-pressed={pausa} onPulsar={() => setPausa(x => !x)}>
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

  const mmss = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
  const tiempo = partida && (
    <span className={`mo-reloj${enPunta ? ' punta' : ''}${segundos <= 10 && partida.estado === 'jugando' ? ' final' : ''}`}>
      {partida.estado === 'muerte'
        ? <b>{t('Desempate')}</b>
        : <><b aria-label={t('Quedan {t}', { t: mmss })}>{mmss}</b>{enPunta && <span className="mo-punta">{t('¡Hora punta! Todo vale doble')}</span>}</>}
    </span>
  );
  const centro = partida && (
    <div className="mo-centro">
      {!solo && <span className="mo-marcador e0" aria-label={t('{nombre}: {n} puntos', { nombre: nombreDe(0), n: partida.equipos[0].puntos })}><MarcaEquipo equipo={0} />{partida.equipos[0].puntos}</span>}
      {tiempo}
      {!solo && <span className="mo-marcador e1" aria-label={t('{nombre}: {n} puntos', { nombre: nombreDe(1), n: partida.equipos[1].puntos })}><MarcaEquipo equipo={1} />{partida.equipos[1].puntos}</span>}
      {!ganador && barra}
    </div>
  );

  // Para el lector de pantalla: lo último de cada equipo
  const avisos = ([0, 1] as const).map(i => {
    const e = partida?.equipos[i];
    if (!e?.monstruo) return '';
    const menu = menuPorId(e.monstruo.menu);
    if (e.fase === 'banquete' && e.resultado && menu) {
      const r = e.resultado;
      if (r.hambre) return t('{nombre}: el monstruo se va con hambre', { nombre: nombreDe(i) });
      const fallo = r.sobran[0] ?? r.faltan[0];
      const c = fallo ? cosaPorId(fallo) : undefined;
      return `${t('{nombre}: {bien} bien, {mal} de más y {falta} sin poner; {n} puntos', { nombre: nombreDe(i), bien: r.bien.length, mal: r.sobran.length, falta: r.faltan.length, n: r.puntos })}${c ? `. ${formaBuena(c, menu)}: ${porQue(c, menu, idioma)}` : ''}`;
    }
    if (e.fase === 'eligiendo' && menu) return t('{nombre}: nuevo monstruo. {antojo}', { nombre: nombreDe(i), antojo: categoriaDe(menu, e.monstruo.cat)!.antojo });
    return '';
  }) as [string, string];

  const panel = (i: IndiceEquipo, cursor: number | null) => partida && (
    <Panel
      i={i} partida={partida} reloj={reloj} nombre={nombreDe(i)} personaje={personajes[i]} forma={forma}
      oculta={fase === 'cuenta'} reducirMov={reducirMov} lang={idioma} cursor={teclado ? cursor : null} hablar={i === 0 ? hablar0 : hablar1}
      sinVoz={!voz.disponible} pausa={pausa} solo={solo}
      onAlternar={onAlternar} onServir={onServir} onCols={onCols} onOir={onOir} efecto={efecto}
    />
  );

  const pausaCapa = pausa && fase === 'juego' && !ganador && (
    <div className="mo-pausa" role="dialog" aria-modal="false" aria-label={t('Pausa')}>
      <h2>{t('Pausa')}</h2>
      <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir')}</Boton>
    </div>
  );
  const trofeo = trofeoImg ? <img className="mo-trofeo-img" src={trofeoImg} alt="" draggable={false} /> : undefined;
  const datosDe = (i: IndiceEquipo) => {
    const e = partida!.equipos[i];
    const mejor = loMejor(e);
    const menu = mejor ? menuPorId(mejor.menu) : undefined;
    const cat = menu && mejor ? categoriaDe(menu, mejor.cat) : undefined;
    return (
      <span className="mo-datos">
        {/* Puntos y platos en una línea: con tres por equipo, el final no cabía en 1920 x 1080 sin desplazar */}
        <span><b>{t('{nombre}: {n} puntos', { nombre: nombreDe(i), n: e.puntos })}</b> · {e.perfectos === 1 ? t('1 plato perfecto') : t('{n} platos perfectos', { n: e.perfectos })}</span>
        {cat && menu && <span className="mo-mejor">{t('Lo que mejor se os da:')} <b>{t(menu.nombre)}</b> <b className="jg-contenido" lang={EN}>({cat.cartel})</b></span>}
      </span>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`cuerda monstruos juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}`} role="dialog" aria-modal="true" aria-label={t('Monstruos glotones')}
      data-vista={vista} data-fase={fase} data-eso={eso ? 'si' : undefined} data-solo={solo ? 'si' : undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio mo-inicio">
          <h1 className="cu-titulo mo-titulo">{t('Monstruos glotones')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="mo-portada" src={portada} alt="" draggable={false} />
            : (
              <div className="mo-portada-codigo" aria-hidden="true">
                <Personaje id={personajes[0]} pose="carrera" alto="var(--mo-portada-pj)" reducir={reducirMov} />
                <MonstruoDibujo forma={0} tono={0} cara="boca" className="mo-portada-m" />
                <MonstruoDibujo forma={2} tono={2} cara="lleno" className="mo-portada-m peq" />
                <Personaje id={personajes[1]} pose="carrera" alto="var(--mo-portada-pj)" mirando="izquierda" reducir={reducirMov} />
              </div>
            )}
          <div className="rn-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre rn-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul') })} onPulsar={() => setEditando(i)}>
                <span>{nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul')}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="rn-como">{t('Cada monstruo tiene un antojo. Poned en su plato todo lo que le gusta y nada más, y pulsad «¡A comer!». Lo que no le gusta, lo escupe.')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('personajes')}>{t('¡A jugar!')}</Boton>
          <p className="cu-credito">Santi Pedra - AulaPro</p>
        </div>
      )}

      {fase === 'personajes' && (
        <ElegirPersonajes
          eleccion={personajes} onElegir={elegirPersonaje} nombres={[nombreDe(0), solo ? nombreDe(0) : nombreDe(1)]} vista={vista} barra={barra}
          reducir={reducirMov} onListo={() => setFase('ajustes')} onVolver={() => setFase('inicio')}
        />
      )}

      {fase === 'ajustes' && (
        <AjustesJuego
          def={def} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={(
            <>
              {!voz.disponible && ajustes.tramo === 'p12' && <p className="rn-teclas">{t('Este navegador no tiene voz en inglés: en «Sonido inicial», cada dibujo lleva su palabra escrita.')}</p>}
              <p className="rn-teclas">{t('Con el teclado: el equipo rojo mueve con W, A, S y D, mete o saca con E y sirve con Q; el azul, con las flechas, O y P. Espacio, pausa.')}</p>
            </>
          )}
        />
      )}

      {(fase === 'juego' || fase === 'cuenta') && partida && !solo && (
        <DosEquipos
          className={`mo-juego${ganador ? ' terminado' : ''}`} vista={vista} nombres={[nombreDe(0), nombreDe(1)]} avisos={avisos}
          equipo={i => panel(i, cursores[i])} centro={centro}
        >
          {fase === 'cuenta' && <CuentaAtras vista={vista} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
          {pausaCapa}
          {ganador && (
            <FinDePartida
              className="mo-fin" vista={vista} ganador={ganador} nombres={[nombreDe(0), nombreDe(1)]} personajes={personajes}
              trofeo={trofeo} datos={([0, 1] as const).map(datosDe)} repaso={repaso} idiomaRepaso="en" idiomaReglaRepaso={null} vozRepaso={ajustes.voz}
              barra={barra} reducir={reducirMov}
              onOtraVez={() => empezar()} onRevancha={() => empezar(dificilesDe('monstruos'))}
              onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
            />
          )}
        </DosEquipos>
      )}

      {(fase === 'juego' || fase === 'cuenta') && partida && solo && (
        <div className={`mo-juego mo-solo${ganador ? ' terminado' : ''}`}>
          <div className="mo-solo-centro">{centro}</div>
          <section className="mo-solo-panel" aria-label={nombreDe(0)}>
            {panel(0, cursores[0])}
            <span className="sr-only" role="status" aria-live="polite">{avisos[0]}</span>
          </section>
          {fase === 'cuenta' && <CuentaAtras vista="columnas" onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
          {pausaCapa}
          {ganador && (
            <FinSolo
              partida={partida} personaje={personajes[0]} record={record} lang={idioma} barra={barra} reducir={reducirMov} trofeo={trofeo}
              onOtraVez={() => empezar()} onRevancha={() => empezar(dificilesDe('monstruos'))} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
            />
          )}
        </div>
      )}

      {editando !== null && (
        <EditorNombre
          inicial={nombres[editando] ?? ''} color={COLOR_EQUIPO[editando]}
          titulo={t(editando === 0 ? 'Nombre del equipo rojo' : 'Nombre del equipo azul')} ancho={tam.w}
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

/* ── El final de «Toda la clase»: platos perfectos contra el récord ── */

function FinSolo({ partida, personaje, record, lang, barra, reducir: reducirMov, trofeo, onOtraVez, onRevancha, onCambiarNivel }: {
  partida: PartidaMonstruos; personaje: string; record: { antes: number; ahora: number } | null; lang: IdiomaInterfaz;
  barra: ReactNode; reducir: boolean; trofeo?: ReactNode; onOtraVez: () => void; onRevancha: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  useEffect(() => { if (listo) caja.current?.querySelector<HTMLElement>('.cu-jugar')?.focus({ preventScroll: true }); }, [listo]);
  const e = partida.equipos[0];
  const nuevo = !!record && record.ahora > record.antes && record.ahora > 0;
  const items = repasoDe(partida, 0, lang, t);
  return (
    <div className="cu-fin fp mo-fin-solo">
      <div className="cu-barra-fija">{barra}</div>
      <div ref={caja} className="cu-fin-caja fp-caja ambos">
        <span className="fp-trofeo">{trofeo ?? <span className="cu-trofeo" aria-hidden="true">🏆</span>}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducirMov} /></span></span>
        <h2 className="cu-fin-t" aria-live="polite">{nuevo ? t('¡Nuevo récord!') : t('¡Buen trabajo!')}</h2>
        <p className="cu-fin-datos">
          <span>{e.perfectos === 1 ? t('1 plato perfecto') : t('{n} platos perfectos', { n: e.perfectos })} · {t('{n} puntos', { n: e.puntos })}</span>
          {record && <span>{t('Récord de este nivel: {n}', { n: Math.max(record.antes, record.ahora) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} className="cu-jugar" onPulsar={onOtraVez}><Play size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          {items.length > 0 && <Boton alSoltar disabled={!listo} className="cu-secundario fp-revancha" onPulsar={onRevancha}>{t('Revancha con las difíciles')}</Boton>}
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}>{t('Cambiar el nivel')}</Boton>
        </div>
        <section className="rp" aria-label={t('Repaso')}>
          <h3 className="rp-titulo">{t('Repaso')}</h3>
          {items.length === 0
            ? <p className="rp-vacio">{t('¡Ningún fallo! No hay nada que repasar.')}</p>
            : (
              <ul className="rp-lista">
                {items.map(it => (
                  <li key={it.id} className="rp-item">
                    <span className="rp-texto" lang={EN}>{it.texto}</span>
                    {it.regla && <span className="rp-regla">{it.regla}</span>}
                    {it.detalle && <span className="rp-regla">{it.detalle}</span>}
                  </li>
                ))}
              </ul>
            )}
        </section>
      </div>
    </div>
  );
}

export default MonstruosGlotones;
