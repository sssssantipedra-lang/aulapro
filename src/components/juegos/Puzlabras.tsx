/**
 * «Puzlabras» (1-12-2026, docs/JUEGOS_DISENO.md, apartado 15), el juego que pidió el dueño: «tipo un puzzle, que tengan
 * que unir fichas para crear palabras (tipo sílabas)». Cada equipo monta en su tira la palabra de la pista (un dibujo
 * o una definición) encajando piezas de su mesa, entre las buenas y unas **gemelas** que engañan (pla y pal, que y ce,
 * pe-rro y per-ro, cot-xe y co-txe, in- e im-). Solo al pulsar «¡Ya está!» se comprueba la secuencia de piezas. Lo que
 * se aprende es la mecánica: juntar sílabas es escribir; elegir la gemela buena es aplicar la regla.
 *
 * Un solo juego para Lengua castellana y Valenciano: la lengua de las palabras es el ajuste común «Lengua de las
 * tarjetas» (`lenguaContenido.ts`; abierto desde el filtro de un área, empieza en la suya) y, de la cuenta atrás al
 * final, la pantalla entera va en esa lengua (`idiomaDeLaPartida`, `useI18nDePartida`). La partida es un reductor puro
 * con semilla (`lib/juegos/puzle.ts`) al que `useBucle` da el tiempo; las piezas, `puzlePiezas.ts`; el banco
 * (`bancos/puzle/`) se carga solo con el juego. La mitad de cada equipo es `PuzlePanel`.
 *
 * Teclado: el rojo, A y D (mover el cursor por la mesa y la tira), S (enganchar o devolver), Q y E (mover la pieza
 * dentro de la tira) y W («¡Ya está!»); el azul, ← →, ↓, O y P, ↑. Espacio pausa, Escape sale. Nada sale del
 * dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { CLAVE_LENGUA, idiomaDeLaPartida, langDe, lenguaDeAjustes, lenguaDePartida, type LenguaContenido } from '../../lib/juegos/lenguaContenido';
import { focoParaTramo, guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, itemsDe, leerVistos } from '../../lib/juegos/bancos';
import {
  ID_PUZLE, MAX_DESEMPATE, dadosDePartida, ordenTeclado, dificilesDePartida, enMesa, falladasDe, huecosDe, maestrasDe, nuevaPartidaPuzle,
  reducirPuzle, restante, type AccionPuzle, type IndiceEquipo, type PartidaPuzle,
} from '../../lib/juegos/puzle';
import { apuntarRecordPuzle, defPuzle, gruposDeGemelas, type RecordPuzle } from '../../lib/juegos/puzleAjustes';
import { existe, palabrasPuzle } from '../../lib/juegos/bancos/puzle';
import { explicacionDe, explicacionFinal } from '../../lib/juegos/puzleTextos';
import { asiPone } from '../../lib/juegos/puzlePiezas';
import type { AreaJuego } from '../../lib/juegos/catalogo';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { useVoz } from '../../lib/juegos/voz';
import { useBucle } from '../../hooks/useBucle';
import { Boton } from './Boton';
import { AjustesJuego } from './AjustesJuego';
import { CuentaAtras } from './CuentaAtras';
import { BotonVista, DosEquipos } from './DosEquipos';
import { EditorNombre } from './EditorNombre';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import { Repaso, type ItemRepaso } from './Repaso';
import { ElegirPersonajes } from './ElegirPersonajes';
import { Personaje } from './Personaje';
import { BotonSaltar, MarcoMini, PanelPuzle } from './PuzlePanel';
import { FormaPieza } from './PiezaPuzle';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/puzle.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionPuzle | { tipo: 'nueva'; partida: PartidaPuzle };
function reducir(p: PartidaPuzle | null, a: Accion): PartidaPuzle | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirPuzle(p, a) : p;
}

const reloj = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** Un hueco de imagen del juego (`public/juegos/puzle/`, docs/JUEGOS.md). */
export const HUECO_PUZLE = (nombre: string): string => `juegos/puzle/${nombre}.webp`;

/** Las teclas de cada equipo: mover el cursor, enganchar o devolver, mover en la tira y «¡Ya está!». */
const TECLAS = [
  { izq: 'a', der: 'd', elegir: 's', antes: 'q', despues: 'e', ya: 'w', texto: { mover: 'A D', elegir: 'S', orden: 'Q E', ya: 'W' } },
  { izq: 'ArrowLeft', der: 'ArrowRight', elegir: 'ArrowDown', antes: 'o', despues: 'p', ya: 'ArrowUp', texto: { mover: '← →', elegir: '↓', orden: 'O P', ya: '↑' } },
] as const;

/** El cursor del teclado de cada equipo: a qué palabra pertenece y en qué pieza está. */
interface Cursor { clave: string; k: number }
const claveCursor = (p: PartidaPuzle | null, i: IndiceEquipo) => {
  const e = p?.equipos[i];
  return e?.item ? `${e.item.id}|${e.dados.length}` : '';
};

/*
 * ── La franja de la carrera: cuántos huecos lleva cada equipo y, al lado, «Saltar palabra», que es del docente: en el
 * centro y no en la mitad de cada equipo, para que nadie se salte las difíciles (revisión del 1-12-2026) ──
 */
function Carrera({ partida, solo, quieta, onSaltar }: { partida: PartidaPuzle; solo: boolean; quieta: boolean; onSaltar: (i: IndiceEquipo) => void }) {
  const equipos = solo ? [0] as const : [0, 1] as const;
  return (
    <span className="pzl-carrera">
      {equipos.map(i => {
        const e = partida.equipos[i];
        return (
          <span key={i} className={`pzl-carril e${i}`}>
            <span className={`eq-forma e${i}`} aria-hidden="true">{i === 0 ? '●' : '◆'}</span>
            <span className="pzl-barra" aria-hidden="true" style={{ '--f': huecosDe(e) / partida.objetivo } as CSSProperties} />
            <b aria-hidden="true">{huecosDe(e)}</b>
            {partida.fase === 'juego' && (
              <BotonSaltar equipo={i} onSaltar={() => onSaltar(i)} disabled={quieta || e.fase !== 'montar' || !e.item} />
            )}
          </span>
        );
      })}
    </span>
  );
}

/* ── El final de «Toda la clase»: las piezas con ★ y el tiempo, contra el récord ── */
function FinSolo({ partida, personaje, record, barra, reducir, repaso, idioma, onOtraVez, onCambiarNivel }: {
  partida: PartidaPuzle; personaje: string; record: { antes: RecordPuzle | null; ahora: RecordPuzle } | null; barra: ReactNode; reducir: boolean;
  repaso: readonly ItemRepaso[]; idioma: LenguaContenido; onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const e = partida.equipos[0];
  const nuevo = !!record && (!record.antes || record.ahora.estrellas > record.antes.estrellas || (record.ahora.estrellas === record.antes.estrellas && record.ahora.ms < record.antes.ms));
  const completo = e.completo !== null;
  return (
    <div className="cu-fin fp pzl-fin pzl-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos con-repaso${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo && completo ? '🏆' : '🧩'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <MarcoMini e={e} partida={partida} grande />
        <h2 className="cu-fin-t">{nuevo && completo ? t('¡Nuevo récord!') : t('{n} piezas en el marco', { n: huecosDe(e) })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{e} con estrella', { e: e.estrellas })}{completo ? ` · ${reloj(e.completo!)}` : ''}</span>
          {record?.antes && <span>{t('Récord: {e} con estrella en {t}', { e: record.antes.estrellas, t: reloj(record.antes.ms) })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        <Repaso items={[repaso, []]} nombres={[t('Toda la clase'), '']} idioma={idioma} />
      </div>
    </div>
  );
}

/** Lo que sale en el repaso de una palabra fallada: sus piezas, la que costó resaltada y la gemela tachada al lado. */
function PiezasRepaso({ piezas, k, gemela, lang }: { piezas: readonly string[]; k: number; gemela: string | null; lang: string }) {
  return (
    <span className="pzl-rp jg-contenido" lang={lang}>
      {piezas.map((x, j) => <span key={j} className={`pzl-rp-p${j === k ? ' costo' : ''}`}>{x.toLocaleUpperCase()}</span>)}
      {gemela && <s className="pzl-rp-mal">{gemela.toLocaleUpperCase()}</s>}
    </span>
  );
}

/* ── El juego ── */

export function Puzlabras({ onClose, clase, area }: { onClose: () => void; clase?: ClaseDelJuego | null; area?: AreaJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  /* ── Ajustes ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  // La lengua de las palabras: la del área desde la que se abrió; si no, la recordada o la de la app
  const lenguaInicial = lenguaDePartida(idiomaApp);
  // El foco tiene que existir en la lengua elegida: en 5.º y 6.º, «Prefijos y sufijos» solo está en castellano
  const conFocoDeSuLengua = useCallback((a: Ajustes): Ajustes => {
    const d = defPuzle({ lengua: lenguaDeAjustes(a, lenguaInicial), dePartida: lenguaInicial });
    const foco = focoParaTramo(d, a.tramo, a.foco);
    return foco === a.foco ? a : { ...a, foco };
  }, [lenguaInicial]);
  const [ajustes, setAjustesCrudos] = useState<Ajustes>(() => {
    const a = leerAjustesJuego(defPuzle({ dePartida: lenguaInicial }), tramoClase);
    const deArea: LenguaContenido | null = area === 'castellano' ? 'es' : area === 'valenciano' ? 'va' : null;
    return conFocoDeSuLengua(deArea ? { ...a, propias: { ...a.propias, [CLAVE_LENGUA]: deArea } } : a);
  });
  const setAjustes = useCallback((a: Ajustes) => setAjustesCrudos(conFocoDeSuLengua(a)), [conFocoDeSuLengua]);
  const lengua = lenguaDeAjustes(ajustes, lenguaInicial);
  const vozLengua = useVoz(lengua);
  const def = useMemo(() => defPuzle({ lengua, dePartida: lenguaInicial, hayVoz: vozLengua.disponible }), [lengua, lenguaInicial, vozLengua.disponible]);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const [numPartida, setNumPartida] = useState(0);
  const [cursores, setCursores] = useState<[Cursor, Cursor]>([{ clave: '', k: -1 }, { clave: '', k: -1 }]);
  const [lenguaPartida, setLenguaPartida] = useState<LenguaContenido>(lengua);

  // De la cuenta atrás al final, la pantalla va en la lengua de las palabras
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaDeLaPartida(lenguaPartida, idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && i18nJuego.lang !== 'en' ? langDe(lenguaPartida) : undefined;

  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto, semitonos = 0) => sonarEfecto(e, silencioRef.current, semitonos), []);
  const pista = (def.propias?.some(o => o.clave === 'pista') && ajustes.propias.pista ? ajustes.propias.pista : 'dibujo') as 'dibujo' | 'voz' | 'solo-voz';
  const lenguaVoz: LenguaContenido = enLaPartida ? lenguaPartida : lengua;
  const voz = useVoz(ajustes.voz || pista !== 'dibujo' ? lenguaVoz : null);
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
    const foco = focoParaTramo(def, ajustes.tramo, ajustes.foco);
    const todas = palabrasPuzle(lengua, ajustes.tramo);
    const items = itemsDe(todas, ajustes.tramo, foco);
    // Sin palabras (un foco que no está en esta lengua), no se empieza: se quedaría colgada
    if (items.length < 2) { setFase('ajustes'); return; }
    guardarAjustesJuego(def, { ...ajustes, foco });
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaPuzle({
        tramo: ajustes.tramo, items, maestras: maestrasDe(items), semilla: semillaNueva(), objetivo: ajustes.duracion,
        minutos: Number(ajustes.propias.tiempo ?? 0), gemelas: gruposDeGemelas(ajustes.tramo, foco, ajustes.propias.gemelas),
        bordes: ajustes.propias.bordes === true, solo, vistos: leerVistos(ID_PUZLE), revancha: revancha ? dificilesDe(ID_PUZLE) : [],
        existe: w => existe(lengua, w),
      }),
    });
    setLenguaPartida(lengua);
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

  const queda = partida ? restante(partida) : null;
  const segundos = queda === null ? null : Math.ceil(queda / 1000);
  useEffect(() => { if (fase === 'juego' && partida?.fase === 'juego' && segundos !== null && segundos > 0 && segundos <= 5) efecto('tic'); }, [segundos]); // eslint-disable-line react-hooks/exhaustive-deps
  const desempate = partida?.desempate ?? 0;
  useEffect(() => { if (desempate > 0) efecto('silbato'); }, [desempate]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_PUZLE, dificilesDePartida(partida));
    guardarVistos(ID_PUZLE, dadosDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 || partida.solo ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Toda la clase»: el récord (★ y tiempo), por lengua, tramo y foco ── */
  const [record, setRecord] = useState<{ antes: RecordPuzle | null; ahora: RecordPuzle } | null>(null);
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const e = partida.equipos[0];
    const ahora = { estrellas: e.estrellas, ms: e.completo ?? partida.ahora };
    const antes = e.completo !== null ? apuntarRecordPuzle(`${lenguaPartida}|${ajustes.tramo}|${ajustes.foco}|${partida.objetivo}`, ahora) : null;
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const on = useCallback((a: AccionPuzle) => despachar(a), []);

  /* ── Teclado: el rojo, A D S Q E W; el azul, las flechas, O y P; Espacio pausa ── */
  const estado = useRef({ partida, fase, pausa, editando, cursores, vista });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando, cursores, vista }; });
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed, cursores: cs, vista: vi } = estado.current;
      if (f !== 'juego' || !p || ed !== null || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const enBoton = ev.target instanceof HTMLButtonElement && !ev.target.classList.contains('pzl-pieza');
      if (ev.key === ' ' && !enBoton) {
        if (p.fase === 'juego' || p.fase === 'desempate') { ev.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (pa || (p.fase !== 'juego' && p.fase !== 'desempate')) return;
      const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      const i = TECLAS.findIndex(x => [x.izq, x.der, x.elegir, x.antes, x.despues, x.ya].includes(k as never)) as IndiceEquipo | -1;
      if (i === -1 || (p.solo && i === 1)) return;
      ev.preventDefault();
      const T = TECLAS[i];
      const e = p.equipos[i];
      if (k === T.ya) { despachar({ tipo: 'comprobar', equipo: i }); return; }
      const lista = ordenTeclado(e);
      if (lista.length === 0) return;
      const clave = claveCursor(p, i);
      const actual = cs[i].clave === clave ? Math.min(cs[i].k, lista.length - 1) : -1;
      // Cara a cara, el azul ve su mitad girada: izquierda y derecha siguen a lo que se ve
      const giro = vi === 'cara' && i === 1 ? -1 : 1;
      const fija = (k2: number) => setCursores(c => (i === 0 ? [{ clave, k: k2 }, c[1]] : [c[0], { clave, k: k2 }]));
      if (k === T.izq || k === T.der) {
        const dir = (k === T.izq ? -1 : 1) * giro;
        fija(actual === -1 ? (dir === 1 ? 0 : lista.length - 1) : Math.max(0, Math.min(lista.length - 1, actual + dir)));
        return;
      }
      if (actual < 0) { fija(0); return; }
      const id = lista[actual];
      const enTira = e.tira.indexOf(id);
      if (k === T.elegir) {
        if (enTira >= 0) despachar({ tipo: 'quitar', equipo: i, pieza: id });
        else despachar({ tipo: 'poner', equipo: i, pieza: id });
        // Al enganchar, el cursor se queda en la mesa (para coger la siguiente); al devolver, sigue a la pieza
        window.requestAnimationFrame?.(() => {
          const q = estado.current.partida?.equipos[i];
          if (!q) return;
          const enLaMesa = enMesa(q).length;
          const nueva = enTira >= 0 ? ordenTeclado(q).indexOf(id) : enLaMesa > 0 ? Math.min(actual, enLaMesa - 1) : ordenTeclado(q).indexOf(id);
          if (nueva >= 0) fija(nueva);
        });
        return;
      }
      if ((k === T.antes || k === T.despues) && enTira >= 0) {
        const dir = (k === T.antes ? -1 : 1) * giro;
        const en = enTira + dir;
        if (en < e.fijas || en >= e.tira.length) return;
        despachar({ tipo: 'poner', equipo: i, pieza: id, en });
        fija(enMesa(e).length + en);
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

  const portada = useHueco(HUECO_PUZLE('portada'));
  const trofeo = useHueco(HUECO_PUZLE('trofeo'));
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
    <div className={`pzl-centro${partida.fase === 'desempate' ? ' desempate' : ''}`}>
      <Carrera partida={partida} solo={partida.solo} quieta={quieta} onSaltar={i => despachar({ tipo: 'saltar', equipo: i })} />
      <span className="pzl-reloj-partida">
        {partida.fase === 'desempate'
          ? <span className="pzl-muerte">{t('¡Pieza de desempate! {n} de {m}', { n: partida.desempate, m: MAX_DESEMPATE })}</span>
          : queda !== null && <span role="timer" className={`pzl-tiempo${segundos !== null && segundos <= 10 ? ' ultimo' : ''}`} aria-label={t('Quedan {s} segundos', { s: segundos ?? 0 })}>{reloj(queda)}</span>}
      </span>
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo
  const avisos = ([0, 1] as const).map(i => {
    if (!partida) return '';
    const e = partida.equipos[i];
    const ultimo = [...partida.eventos].reverse().find(ev => ev.equipo === i && ['bien', 'repasada', 'fallo', 'nueva', 'maestra'].includes(ev.tipo));
    if (!ultimo || !e.item) return '';
    const it = e.item;
    const nombre = nombreDe(i);
    if (ultimo.tipo === 'nueva' || ultimo.tipo === 'maestra') {
      return t('{nombre}: palabra nueva de {n} piezas.', { nombre, n: it.piezas.length }) + (it.definicion ? ` ${it.definicion}` : '');
    }
    if (ultimo.tipo === 'bien') return t('{nombre}: encaja, {p}. Lleváis {h} de {m}.', { nombre, p: asiPone(it.piezas, it.lengua), h: huecosDe(e), m: partida.objetivo });
    if (ultimo.tipo === 'repasada') return t('{nombre}: encaja, {p}. Para repasar: esta no suma.', { nombre, p: asiPone(it.piezas, it.lengua) });
    return t('{nombre}: no encaja. {regla}', { nombre, regla: e.veredicto ? explicacionDe(it, e.veredicto, e.montado, e.fallos >= 2) : '' });
  }) as [string, string];

  const itemRepaso = useCallback((p: PartidaPuzle, i: IndiceEquipo): ItemRepaso[] => falladasDe(p, i).map(f => {
    const it = f.item;
    const v = { bien: false, k: f.k, regla: f.regla, otra: null, gemela: it.gemelas.find(g => g.texto === f.gemela) ?? null, cuantas: f.cuantas };
    return {
      id: it.id,
      texto: <PiezasRepaso piezas={it.piezas} k={Math.min(f.k, it.piezas.length - 1)} gemela={f.gemela} lang={langDe(it.lengua)} />,
      etiqueta: it.palabra,
      regla: explicacionFinal(it, v),
    };
  }), []);
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    return [itemRepaso(partida, 0), itemRepaso(partida, 1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const datos = partida ? ([0, 1] as const).map(i => t(huecosDe(partida.equipos[i]) === 1 ? '{nombre}: {n} pieza · {e} con estrella' : '{nombre}: {n} piezas · {e} con estrella', { nombre: nombreDe(i), n: huecosDe(partida.equipos[i]), e: partida.equipos[i].estrellas })) : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const vistaJuego = solo ? 'columnas' : vista;
  const letra = ajustes.tramo === 'p12' ? (ajustes.propias.letra === 'minusculas' ? 'minusculas' : 'mayusculas') : null;

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {pausa && !terminado && (
        <div className="pzl-capa pausa">
          <div className="pzl-pausa">
            <span className="pzl-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {terminado && partida.ganador && partida.solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} record={record} barra={barra} reducir={reducirMov} repaso={repaso?.[0] ?? []} idioma={lenguaPartida}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !partida.solo && (
        <FinDePartida
          className="pzl-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes} titulo="¡Gana {nombre}!"
          trofeo={trofeo ? <img className="pzl-trofeo" src={trofeo} alt="" draggable={false} /> : undefined}
          datos={datos} repaso={repaso} idiomaRepaso={lenguaPartida} vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  const panel = (i: IndiceEquipo, girado: boolean) => partida && (
    <PanelPuzle
      equipo={i} partida={partida} girada={girado} personaje={personajes[i]} nombre={solo ? t('Toda la clase') : nombreDe(i)}
      reducirMov={reducirMov} quieta={quieta} oculta={enCuenta} cursor={cursorDe(i)} letra={letra} pista={pista}
      efecto={efecto} decir={decir} on={on} teclas={TECLAS[i].texto}
    />
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda puzle juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${partida?.solo ? ' pzl-solo' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('Puzlabras')} lang={langRaiz}
      data-vista={vista} data-fase={fase}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio pzl-inicio">
          <h1 className="cu-titulo pzl-titulo">{t('Puzlabras')}</h1>
          <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>
          {portada
            ? <img className="pzl-portada" src={portada} alt="" draggable={false} />
            : <PortadaCodigo personajes={personajes} reducir={reducirMov} lengua={lengua} />}
          <div className="pzl-equipos">
            {([0, 1] as const).map(i => (
              <Boton key={i} alSoltar className={`cu-equipo-nombre pzl-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
              </Boton>
            ))}
          </div>
          <p className="pzl-como">{t('Montad la palabra de la pista encajando las piezas de vuestra mesa. Cuidado: hay gemelas que se parecen mucho. Cuando la tengáis, «¡Ya está!».')}</p>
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
          extra={<p className="pzl-teclas-aj">{t('Con el teclado: el equipo rojo, A y D para moverse, S para coger o devolver una pieza, Q y E para cambiarla de sitio y W para «¡Ya está!»; el azul, las flechas, O y P. Espacio, pausa.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`pzl-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado)}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de pzl-juego pzl-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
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
      </I18nContext.Provider>
    </div>
  );
}

/** La portada de código: tres piezas que encajan (PUZ·LA·BRAS o TREN·CA·PA·RAU·LES) y los dos personajes. */
function PortadaCodigo({ personajes, reducir, lengua }: { personajes: readonly [string, string]; reducir: boolean; lengua: LenguaContenido }) {
  const piezas = lengua === 'va' ? ['TREN', 'CA', 'PA', 'RAU', 'LES'] : ['PUZ', 'LA', 'BRAS'];
  return (
    <div className="pzl-portada-codigo" aria-hidden="true">
      <span className="pzl-portada-pj p0"><Personaje id={personajes[0]} pose="quieto" alto="100%" reducir={reducir} /></span>
      <span className="pzl-portada-piezas" style={{ '--pzl-n': piezas.length, '--pzl-l': 4 } as CSSProperties}>
        {piezas.map((x, k) => (
          <span key={x} className="pzl-pieza en-tira portada" style={{ '--k': k } as CSSProperties}>
            <FormaPieza izq={k === 0 ? 'recto' : 'encaje'} der={k === piezas.length - 1 ? 'recto' : 'encaje'} />
            <span className="pzl-txt">{x}</span>
          </span>
        ))}
      </span>
      <span className="pzl-portada-pj p1"><Personaje id={personajes[1]} pose="quieto" alto="100%" mirando="izquierda" reducir={reducir} /></span>
    </div>
  );
}

export default Puzlabras;
