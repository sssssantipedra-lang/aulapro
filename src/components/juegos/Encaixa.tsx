/**
 * «Encaixa!» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 6), el primer juego de Valenciano. Por el centro pasa una cinta
 * compartida con piezas (el, la, l', al, de l', pels; en 1.º y 2.º, también ll, ny, ix, tx; desde 5.º, los pronombres
 * débiles, -la, 'l, en, hi, ho, me'l, n'hi, con la frase de partida en cada encargo) y los dos equipos las
 * arrastran a la vez a los huecos de sus encargos. Si la forma y el sitio son buenos, la pieza hace clic, el encargo
 * se cierra en una caja y el personaje la lleva al camión; si no, rebota y el encargo enseña por qué. Cada pieza que
 * coge un equipo es una que el otro no tiene. Lo que se aprende es la mecánica: apostrofar y contraer es decidir qué
 * forma encaja en qué sitio.
 *
 * La partida es un reductor puro con semilla (`lib/juegos/encaixa.ts`) al que `useBucle` da el tiempo de juego; el
 * banco, generado por reglas (`lib/juegos/bancos/valenciano/`, `lib/juegos/encaixaRegles.ts`), se carga solo con el
 * juego. La pantalla de cada equipo es `TallerEncaixa`; las piezas y la cinta, `CapaPeces`. El contenido es valenciano
 * y, de la cuenta atrás al final, toda la pantalla va en valenciano (`idiomaDeLaPartida`, como «¡Al cajón!» con las
 * tarjetas en valenciano); los ajustes, en el idioma de la app.
 * Teclado: el rojo, W/S las piezas, A/D los encargos, E soltar y Q el cajón; el azul, I/K, J/L, O y U. Espacio pausa.
 * Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { COLOR_EQUIPO, FORMA_EQUIPO, nombreFinal } from '../../lib/juegos/equipos';
import { formaDePanel } from '../../lib/juegos/vista';
import { tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, itemsDe, leerVistos } from '../../lib/juegos/bancos';
import { BANC_ENCAIXA } from '../../lib/juegos/bancos/valenciano';
import { DEF_ENCAIXA, ID_ENCAIXA, apuntarRecordEncaixa, metaDe } from '../../lib/juegos/encaixaAjustes';
import {
  DURA_DAURADA, dificilesDePartida, falladesDe, motiuVisible, nuevaPartidaEncaixa, obertsDe, pecaDisponible, posicioCinta, reducirEncaixa, restante,
  type AccionEncaixa, type Encarrec, type IndiceEquipo, type PartidaEncaixa, type VelocitatCinta,
} from '../../lib/juegos/encaixa';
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
import { CapaPeces, PecaQuieta } from './EncaixaPeces';
import { HUECO_ENCAIXA, disposicioPer, type Desti } from '../../lib/juegos/encaixaPantalla';
import { Camio, TallerEncaixa } from './EncaixaTaller';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/encaixa.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';
const LANG = 'ca-ES-valencia';

type Accion = AccionEncaixa | { tipo: 'nueva'; partida: PartidaEncaixa };
function reducir(p: PartidaEncaixa | null, a: Accion): PartidaEncaixa | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirEncaixa(p, a) : p;
}

const reloj = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** Las teclas de cada equipo: piezas (anterior, siguiente), encargos (anterior, siguiente), soltar y cajón. */
const TECLES: readonly [readonly string[], readonly string[]] = [['w', 's', 'a', 'd', 'e', 'q'], ['i', 'k', 'j', 'l', 'o', 'u']];

/** Las piezas que un equipo puede elegir con el teclado: las de la cinta, de arriba abajo, y la de su cajón. */
function pecesTeclat(p: PartidaEncaixa, i: IndiceEquipo): number[] {
  const cinta = p.peces.filter(x => x.lloc.tipo === 'cinta' && x.cogida === null && pecaDisponible(p, x.uid))
    .map(x => ({ uid: x.uid, pos: posicioCinta(p, x) ?? 0 })).sort((a, b) => a.pos - b.pos).map(x => x.uid);
  const cajo = p.peces.filter(x => x.lloc.tipo === 'cajo' && x.lloc.equip === i && x.cogida === null).map(x => x.uid);
  return [...cinta, ...cajo];
}

/* ── Los carteles ── */

function Cartell({ text, sub, girat, daurat }: { text: string; sub?: string; girat?: boolean; daurat?: boolean }) {
  return (
    <div className={`en-cartell${girat ? ' girat' : ''}${daurat ? ' daurat' : ''}`} aria-hidden={girat || undefined} role={girat ? undefined : 'status'}>
      <span className="en-cartell-t">{text}</span>
      {sub && <span className="en-cartell-sub">{sub}</span>}
    </div>
  );
}

/** El final: los dos camiones corren hacia la meta; el que lleva más cajas llega antes. */
function CarreraCamions({ partida, personatges, noms, reduir }: { partida: PartidaEncaixa; personatges: readonly [string, string]; noms: readonly [string, string]; reduir: boolean }) {
  const meta = useHueco(HUECO_ENCAIXA('meta'));
  const max = Math.max(1, partida.equips[0].caixes, partida.equips[1].caixes);
  const equips = (partida.solo ? [0] : [0, 1]) as IndiceEquipo[];
  return (
    <div className={`en-carrera${reduir ? ' quieta' : ''}`} aria-hidden="true">
      <span className="en-meta">{meta ? <img src={meta} alt="" draggable={false} /> : <span className="en-meta-bandera" />}</span>
      {equips.map(i => (
        <span key={i} className={`en-carril e${i}`}>
          <span className="en-carril-nom"><span className={`eq-forma e${i}`}>{FORMA_EQUIPO[i]}</span>{partida.solo ? '' : noms[i]}</span>
          <span className="en-carril-camio" style={{ '--fins': partida.ganador?.includes(i) ? 1 : (partida.equips[i].caixes / max) * 0.86, '--dura': `${partida.ganador?.includes(i) ? 1.9 : 2.3}s` } as CSSProperties}>
            <span className="en-carril-pj"><Personaje id={personatges[i]} pose="quieto" alto="var(--en-carril-pj)" reducir={reduir} /></span>
            <Camio equip={i} caixes={partida.equips[i].caixes} meta={0} />
          </span>
        </span>
      ))}
    </div>
  );
}

/** El final de «Toda la clase»: el tiempo contra el récord, y lo que ha costado. */
function FinSolo({ partida, personatge, record, barra, reduir, repas, onOtraVez, onCambiarNivel }: {
  partida: PartidaEncaixa; personatge: string; record: { antes: number | null; ahora: number | null } | null; barra: ReactNode; reduir: boolean;
  repas: ItemRepaso[]; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [llest, setLlest] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setLlest(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const caixes = partida.equips[0].caixes;
  const arribat = partida.temps !== null && caixes >= 8;
  const nou = arribat && record && record.ahora !== null && (record.antes === null || record.ahora < record.antes);
  return (
    <div className="cu-fin fp en-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos${llest ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nou ? '🏆' : arribat ? '⭐' : '📦'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personatge} pose={arribat ? 'celebra' : 'quieto'} alto="var(--fp-pj)" reducir={reduir} /></span></span>
        <h2 className="cu-fin-t">{nou ? t('¡Nuevo récord!') : arribat ? t('¡Conseguido en {t}!', { t: reloj(partida.temps!) }) : t('{n} de 8 cajas', { n: caixes })}</h2>
        <p className="cu-fin-datos">
          {nou && <span>{t('¡Conseguido en {t}!', { t: reloj(partida.temps!) })}</span>}
          {record?.antes != null && <span>{t('Récord de este nivel: {t}', { t: reloj(Math.min(record.antes, record.ahora ?? Infinity)) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!llest} className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!llest} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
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

/** La portada de código: la fábrica, la cinta con tres piezas y los dos camiones con sus personajes. */
function PortadaCodi({ personatges, reduir }: { personatges: readonly [string, string]; reduir: boolean }) {
  return (
    <div className="en-portada" aria-hidden="true">
      <span className="en-portada-cinta">
        {["l'", 'al', 'ny'].map((f, k) => <span key={f} className={`en-portada-peca k${k}`}><PecaQuieta forma={f} daurada={k === 1} /></span>)}
      </span>
      <span className="en-portada-camio c0"><Camio equip={0} caixes={3} meta={0} /></span>
      <span className="en-portada-camio c1"><Camio equip={1} caixes={2} meta={0} /></span>
      <span className="en-portada-pj p0"><Personaje id={personatges[0]} pose="quieto" alto="var(--en-portada-pj)" reducir={reduir} /></span>
      <span className="en-portada-pj p1"><Personaje id={personatges[1]} pose="quieto" alto="var(--en-portada-pj)" mirando="izquierda" reducir={reduir} /></span>
    </div>
  );
}

/* ── El juego ── */

export function Encaixa({ onClose, clase }: { onClose: () => void; clase?: ClaseDelJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reduirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerAjustesJuego(DEF_ENCAIXA, tramoClase));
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

  /* ── La disposición: las bandejas que caben y los encargos de cada taller ── */
  const solo = partida ? partida.solo : ajustes.propias.modo === 'clase';
  const horitzontal = vista === 'cara';
  const tramoJoc = partida?.tramo ?? ajustes.tramo;
  const disp = disposicioPer(tam.w, tam.h, horitzontal, tramoJoc, solo);
  useEffect(() => {
    if (partida && (partida.safates !== disp.safates || partida.maxEnc !== disp.maxEnc)) despachar({ tipo: 'disposicio', ...disp });
  }, [disp.safates, disp.maxEnc, partida?.safates, partida?.maxEnc]); // eslint-disable-line react-hooks/exhaustive-deps

  function empezar(revancha = false) {
    guardarAjustesJuego(DEF_ENCAIXA, ajustes);
    const semilla = semillaNueva();
    const esSolo = ajustes.propias.modo === 'clase';
    const d = disposicioPer(tam.w, tam.h, horitzontal, ajustes.tramo, esSolo);
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaEncaixa({
        tramo: ajustes.tramo, foco: ajustes.foco, items: itemsDe(BANC_ENCAIXA, ajustes.tramo, ajustes.foco), semilla,
        meta: metaDe(ajustes.duracion), velocitat: esSolo ? 'lenta' : (ajustes.propias.velocitat as VelocitatCinta) ?? 'normal',
        safates: d.safates, maxEnc: d.maxEnc, cajo: ajustes.propias.cajo !== false, solo: esSolo,
        vistos: leerVistos(ID_ENCAIXA), revancha: revancha ? dificilesDe(ID_ENCAIXA) : [],
      }),
    });
    setPausa(false);
    setRecord(null);
    setNumPartida(n => n + 1);
    setFase('cuenta');
    efecto('fijar');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.fase !== 'fi';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Sonidos y carteles de la partida ── */
  // Los carteles salen del estado de la partida (y se paran con ella): la pieza dorada al salir y la muerte súbita
  const ev0 = partida?.equips[0].evento ?? null;
  const cartell = !partida || fase !== 'juego' ? null
    : partida.dauradaFins !== null && partida.ahora < partida.dauradaFins - DURA_DAURADA + 2200
      ? { text: t('¡Pieza dorada!'), sub: t('Solo pasa una: quien la encaje se lleva 2 cajas'), daurat: true }
      : partida.fase === 'mortSubita' && partida.mortDes !== null && partida.ahora < partida.mortDes + 2600
        ? { text: t('¡Muerte súbita!'), sub: t('Gana quien cierre la próxima caja'), daurat: false }
        : null;
  useEffect(() => { if (fase === 'juego' && ev0?.tipo === 'daurada') efecto('campana'); }, [ev0?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const faseP = partida?.fase;
  useEffect(() => { if (faseP === 'mortSubita') efecto('silbato'); }, [faseP]); // eslint-disable-line react-hooks/exhaustive-deps
  const queda = partida ? restante(partida) : null;
  const segons = queda === null ? null : Math.ceil(queda / 1000);
  useEffect(() => { if (fase === 'juego' && segons !== null && segons > 0 && segons <= 5) efecto('tic'); }, [segons]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── El final: la carrera de los camiones, la fanfarria, el confeti, lo visto y las difíciles ── */
  const enFinal = partida?.fase === 'final';
  useEffect(() => { if (enFinal) efecto('turbo'); }, [enFinal]); // eslint-disable-line react-hooks/exhaustive-deps
  const terminado = partida?.fase === 'fi';
  const [record, setRecord] = useState<{ antes: number | null; ahora: number | null } | null>(null);
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_ENCAIXA, dificilesDePartida(partida));
    guardarVistos(ID_ENCAIXA, [...partida.reparto.dados[0], ...partida.reparto.dados[1]]);
    if (partida.solo) {
      const ahora = partida.temps !== null && partida.equips[0].caixes >= 8 ? partida.temps : null;
      const antes = ahora !== null ? apuntarRecordEncaixa(partida.tramo, partida.foco, ahora) : null;
      const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
      return () => window.clearTimeout(id);
    }
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Las piezas: coger, soltar y lo que hay debajo de cada dedo ── */
  const partidaRef = useRef(partida);
  useLayoutEffect(() => { partidaRef.current = partida; });
  const onCoger = useCallback((uid: number) => {
    const p = partidaRef.current;
    if (!p || !pecaDisponible(p, uid)) return false;
    despachar({ tipo: 'coger', uid });
    efecto('tic');
    return true;
  }, [efecto]);
  // `des`: el lado de la cinta donde bajó el dedo. Una pieza mala en el taller del otro rebota sin castigo, y al cajón
  // del otro no va (revisión del 1-12-2026: nadie frena al otro)
  const onDeixar = useCallback((uid: number, desti: Desti, cancelat: boolean, des: IndiceEquipo) => {
    if (cancelat || !desti) { despachar({ tipo: 'soltar', uid }); return; }
    if (desti.tipo === 'cajo') despachar({ tipo: 'guardar', uid, equipo: desti.equip, des });
    else despachar({ tipo: 'colocar', uid, equipo: desti.equip, encarrec: desti.uid, des });
  }, []);
  const [sobre, setSobre] = useState<readonly Desti[]>([]);
  const sobreDe = useMemo(() => ([0, 1] as const).map(i => new Set(sobre.filter(d => d && d.equip === i).map(d => (d!.tipo === 'cajo' ? 'cajo' : `e${d!.uid}`)))) as [Set<string>, Set<string>], [sobre]);

  /* ── Teclado ── */
  const [teclat, setTeclat] = useState<[{ peca: number | null; enc: number }, { peca: number | null; enc: number }]>([{ peca: null, enc: 0 }, { peca: null, enc: 0 }]);
  const estat = useRef({ partida, fase, pausa, editando, teclat, vista });
  useLayoutEffect(() => { estat.current = { partida, fase, pausa, editando, teclat, vista }; });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, teclat: tk, vista: vi } = estat.current;
      if (f !== 'juego' || !p || ed !== null || e.ctrlKey || e.metaKey || e.altKey) return;
      const enBoton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !enBoton) { if (p.fase === 'jugant' || p.fase === 'mortSubita') { e.preventDefault(); setPausa(x => !x); } return; }
      if (pa || (p.fase !== 'jugant' && p.fase !== 'mortSubita')) return;
      const k = e.key.toLowerCase();
      const i = TECLES[0].includes(k) ? 0 : TECLES[1].includes(k) ? 1 : -1;
      if (i < 0 || (i === 1 && p.solo)) return;
      const eq = i as IndiceEquipo;
      e.preventDefault();
      const accio = TECLES[eq].indexOf(k);
      const peces = pecesTeclat(p, eq);
      const encs = [...(p.equips[eq].daurat && !p.equips[eq].daurat.fet && p.equips[eq].daurat.perdut === undefined ? [p.equips[eq].daurat] : []), ...p.equips[eq].encarrecs.filter(c => !c.fet)];
      const actual = tk[eq];
      const idx = Math.max(0, actual.peca === null ? -1 : peces.indexOf(actual.peca));
      // Cara a cara, el azul ve los encargos al revés: izquierda y derecha siguen a lo que ve
      const girat = vi === 'cara' && eq === 1;
      const nou = { ...actual };
      if (accio === 0 || accio === 1) {
        if (peces.length === 0) return;
        const base = actual.peca === null || !peces.includes(actual.peca) ? (accio === 0 ? peces.length : -1) : idx;
        nou.peca = peces[(base + (accio === 0 ? -1 : 1) + peces.length) % peces.length];
        efecto('tic');
      } else if (accio === 2 || accio === 3) {
        if (encs.length === 0) return;
        const pas = (accio === 2 ? -1 : 1) * (girat ? -1 : 1);
        nou.enc = (Math.min(actual.enc, encs.length - 1) + pas + encs.length) % encs.length;
        efecto('tic');
      } else {
        const peca = actual.peca !== null && peces.includes(actual.peca) ? actual.peca : peces[0];
        if (peca === undefined) return;
        if (accio === 4) {
          const enc = encs[Math.min(actual.enc, encs.length - 1)];
          if (enc) despachar({ tipo: 'colocar', uid: peca, equipo: eq, encarrec: enc.uid, des: eq });
        } else despachar({ tipo: 'guardar', uid: peca, equipo: eq, des: eq });
        nou.peca = null;
      }
      setTeclat(v => (eq === 0 ? [nou, v[1]] : [v[0], nou]));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [efecto]);
  const triatEnc = (i: IndiceEquipo): number | null => {
    if (!partida || teclat[i].peca === null) return null;
    const e = partida.equips[i];
    const encs = [...(e.daurat && !e.daurat.fet && e.daurat.perdut === undefined ? [e.daurat] : []), ...e.encarrecs.filter(c => !c.fet)];
    return encs[Math.min(teclat[i].enc, encs.length - 1)]?.uid ?? null;
  };

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = (fase === 'juego' || fase === 'cuenta') && !terminado;
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });
  const alternarSilencio = () => { const si = !silencio; setSilencio(si); guardarSilencioJuegos(si); };

  const portada = useHueco(HUECO_ENCAIXA('portada'));
  const majuscules = (partida?.tramo ?? ajustes.tramo) === 'p12' && ajustes.propias.letra !== 'min';
  // ESO, sobrio (los pronombres de la tanda 3): de la cuenta atrás al final
  const eso = enLaPartida && (partida!.tramo === 'e12' || partida!.tramo === 'e34');

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && (partida.fase === 'jugant' || partida.fase === 'mortSubita') && (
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

  /* ── La cinta, en el centro, con los marcadores ── */
  const cintaRef = useRef<HTMLDivElement>(null);
  const metaN = partida && partida.meta.tipo === 'caixes' ? partida.meta.n : 0;
  const centro = partida && (
    <div className={`en-centre${horitzontal ? ' h' : ' v'}`}>
      <div className="en-marcador">
        <span className="en-marc e0" aria-label={t(partida.equips[0].caixes === 1 ? '{nombre}: {n} caja' : '{nombre}: {n} cajas', { nombre: solo ? t('Toda la clase') : nomDe(0), n: partida.equips[0].caixes })}>
          {!solo && <MarcaEquipo equipo={0} />}{partida.equips[0].caixes}
        </span>
        <span className="en-meta-t">
          {queda !== null ? <span className={`en-temps${segons !== null && segons <= 10 ? ' poc' : ''}`}>{reloj(queda)}</span> : <span>{t('Meta: {n}', { n: metaN })}</span>}
          {partida.fase === 'mortSubita' && <b className="en-mort">{t('Muerte súbita')}</b>}
        </span>
        {!solo && (
          <span className="en-marc e1" aria-label={t(partida.equips[1].caixes === 1 ? '{nombre}: {n} caja' : '{nombre}: {n} cajas', { nombre: nomDe(1), n: partida.equips[1].caixes })}>
            <MarcaEquipo equipo={1} />{partida.equips[1].caixes}
          </span>
        )}
      </div>
      {!terminado && barra}
      <div
        ref={cintaRef} className={`en-cinta${partida.velocitat === 'parada' ? ' parada' : ''}`}
        style={{ '--frac': reduirMov || partida.velocitat === 'parada' ? 0 : partida.avance % 1, '--n': partida.safates } as CSSProperties}
        role="list" aria-label={t('La cinta')}
      >
        <span className="en-cinta-banda" />
        <span className="en-cinta-rodets" />
      </div>
    </div>
  );

  // Las ayudas tras dos fallos: las formas buenas de esos encargos, por equipo
  const ajudes = useMemo(() => ([0, 1] as const).map(i => new Set(partida ? obertsDe(partida.equips[i]).filter(c => c.fallos >= 2).flatMap(c => c.item.bones) : [])) as [Set<string>, Set<string>],
    [partida?.equips[0].encarrecs, partida?.equips[1].encarrecs]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Para el lector de pantalla: lo último de cada equipo ── */
  const ev1 = partida?.equips[1].evento ?? null;
  const avisos = useMemo(() => [ev0, ev1].map((ev, k) => {
    if (!ev || !partida) return '';
    const e = partida.equips[k];
    const enc = [...e.encarrecs, e.daurat].find(c => c?.uid === ev.encarrec);
    if (ev.tipo === 'acierto' && enc) return t(e.caixes === 1 ? 'Acierto: {frase}. {n} caja' : 'Acierto: {frase}. {n} cajas', { frase: enc.item.frase, n: e.caixes });
    if (ev.tipo === 'fallo' || ev.tipo === 'rebot') return t('Fallo: {porque}', { porque: ev.texto ?? '' });
    if (ev.tipo === 'incompleta') return t('Casi: {porque}', { porque: ev.texto ?? '' });
    if (ev.tipo === 'bloqueado') return t('Esperad un momento');
    if (ev.tipo === 'noDaurada') return t('Aquí va la pieza dorada, y solo aquí');
    if (ev.tipo === 'perdida') return t('El otro equipo se ha llevado la pieza dorada');
    if (ev.tipo === 'expres') return t('Encargo exprés: vale 2 cajas');
    if (ev.tipo === 'guardar') return t('Guardada en el cajón: {forma}', { forma: ev.forma ?? '' });
    return '';
  }) as [string, string], [ev0, ev1, t]); // eslint-disable-line react-hooks/exhaustive-deps

  const repas = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    const de = (i: IndiceEquipo): ItemRepaso[] => falladesDe(partida, i).map(({ item, forma }) => {
      const r = item.decideix;
      const frase = r ? <>{item.frase.slice(0, r[0])}<mark className="en-decideix">{item.frase.slice(r[0], r[1])}</mark>{item.frase.slice(r[1])}</> : item.frase;
      return {
        id: item.id,
        // Los pronombres, con la frase de partida encima (lo que se sustituye, marcado)
        texto: item.context ? <><small className="en-rp-context">{item.context}</small>{frase}</> : frase,
        etiqueta: item.context ? `${item.context} ${item.frase}` : item.frase, regla: item.regla, detalle: t('Pusisteis: {forma}', { forma }),
      };
    });
    return [de(0), de(1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t(partida.equips[i].caixes === 1 ? '{nombre}: {n} caja' : '{nombre}: {n} cajas', { nombre: nomDe(i), n: partida.equips[i].caixes })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const forma = formaDePanel(vista, tam.w, tam.h);
  const tecles = (i: IndiceEquipo) => (i === 0 ? 'W S · A D · E' : 'I K · J L · O') + (partida?.cajo ? (i === 0 ? ' · Q' : ' · U') : '');
  const taller = (i: IndiceEquipo, girat: boolean) => partida && (
    <TallerEncaixa
      equip={i} e={partida.equips[i]} maxEnc={partida.maxEnc} meta={partida.meta} tramo={partida.tramo} nom={nomDe(i)}
      personatge={personajes[i]} majuscules={majuscules} cajo={partida.cajo} solo={partida.solo} sobre={sobreDe[i]} triat={triatEnc(i)}
      motius={[...partida.equips[i].encarrecs, partida.equips[i].daurat].filter((c): c is Encarrec => !!c && motiuVisible(c, partida.ahora)).map(c => c.uid).join(',')}
      bloquejat={partida.ahora < partida.equips[i].bloquejat}
      reduir={reduirMov} efecte={efecto} veu={decir && partida.tramo === 'p12' ? decir : null} teclesText={tecles(i)}
      forma={partida.solo ? 'ancho' : girat || horitzontal ? 'ancho' : forma}
    />
  );
  const actiu = fase === 'juego' && !pausa && !!partida && (partida.fase === 'jugant' || partida.fase === 'mortSubita');
  const capa = partida && fase === 'juego' && partida.fase !== 'fi' && (
    <CapaPeces
      partida={partida} cintaRef={cintaRef} horitzontal={horitzontal} doble={horitzontal && !partida.solo} saltar={reduirMov}
      activa={actiu} clau={`${vista}|${partida.maxEnc}|${partida.safates}|${tam.w}x${tam.h}`} ajudes={ajudes} seleccio={[teclat[0].peca, teclat[1].peca]} onCoger={onCoger} onDeixar={onDeixar} onSobre={setSobre}
    />
  );
  const capes = partida && (
    <>
      {capa}
      {enCuenta && <CuentaAtras vista={solo ? 'columnas' : vista} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {cartell && fase === 'juego' && (
        <div className="en-capa-cartell">
          {vista === 'cara' && !solo && <Cartell text={cartell.text} sub={cartell.sub} daurat={cartell.daurat} girat />}
          <Cartell text={cartell.text} sub={cartell.sub} daurat={cartell.daurat} />
        </div>
      )}
      {pausa && fase === 'juego' && partida.fase !== 'fi' && (
        <div className="cj-capa pausa en-pausa">
          <div className="cj-pausa">
            <span className="cj-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {enFinal && <CarreraCamions partida={partida} personatges={personajes} noms={noms} reduir={reduirMov} />}
      {terminado && solo && (
        <FinSolo
          partida={partida} personatge={personajes[0]} record={record} barra={barra} reduir={reduirMov}
          repas={repas?.[0] ?? []} onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && !solo && partida.ganador && (
        <FinDePartida
          className="en-fin" vista={vista} ganador={partida.ganador} nombres={noms} personajes={personajes}
          datos={datos} repaso={repas} idiomaRepaso="va" vozRepaso={ajustes.voz} barra={barra} reducir={reduirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda encaixa juego-abierto${reduirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${majuscules ? ' maj' : ''}${eso ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('Encaixa!')} lang={enLaPartida && i18nJuego.lang !== 'en' ? LANG : undefined}
      data-vista={vista} data-fase={fase} data-tramo={partida?.tramo ?? ajustes.tramo}
      style={{ '--en-c0': COLOR_EQUIPO[0], '--en-c1': COLOR_EQUIPO[1] } as CSSProperties}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio en-inicio">
          <h1 className="cu-titulo en-titol" lang={LANG}>Encaixa!</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada ? <img className="en-portada-img" src={portada} alt="" draggable={false} /> : <PortadaCodi personatges={personajes} reduir={reduirMov} />}
          <div className="en-equips">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre en-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nomDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nomDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="en-com">{t('Por el centro pasa una cinta con piezas. Arrastrad cada una al hueco donde encaja antes de que se la lleve el otro equipo.')}</p>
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
          def={DEF_ENCAIXA} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          extra={<p className="en-ajuda-tecles">{t('Con el teclado: el equipo rojo, W y S para elegir pieza, A y D para elegir encargo, E para soltarla y Q para el cajón; el azul, I y K, J y L, O y U. Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`en-juego${enCuenta ? ' en-compte-enrere' : ''}${pausa ? ' en-pausa-joc' : ''}`} vista={vista} disposicion="columnas" nombres={noms} avisos={avisos}
          equipo={(i, girado) => taller(i, girado)} centro={centro}
        >
          {capes}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de en-juego en-solo${enCuenta ? ' en-compte-enrere' : ''}${pausa ? ' en-pausa-joc' : ''}`} data-vista={vista} data-disposicion="solo-encaixa">
          <section className="de-equipo e0" aria-label={t('Toda la clase')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
            {taller(0, false)}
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

export default Encaixa;
