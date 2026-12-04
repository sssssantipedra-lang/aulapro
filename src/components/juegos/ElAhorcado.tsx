/**
 * «El ahorcado» (3-12-2026, docs/JUEGOS_DISENO.md, apartado 16), pedido por el dueño para Lengua castellana,
 * Valenciano e Inglés. **Nada violento**: no hay horca. El personaje de cada equipo cuelga de un racimo de globos; cada
 * letra que no está revienta uno y lo hace bajar, y sin globos aterriza despacio, en paracaídas, en un charco o en un
 * montón de hojas. Al resolver la palabra, los globos lo suben y celebra.
 *
 * Cada equipo tiene su palabra (la misma forma que la del otro y nunca la misma, `firmaAhorcado`) y su propio teclado:
 * castellano con Ñ, valenciano con Ç, inglés de la A a la Z. Las vocales con tilde salen con la vocal sola; el punt
 * volat, los espacios, los guiones y los apóstrofos salen solos. «¡Lo sé!» deja escribir la palabra entera: si está
 * bien, los huecos que faltaban suman; si no, revientan dos globos. Tras cada fallo, el teclado de ese equipo espera.
 *
 * La lengua de las palabras es la del área desde la que se abre (y, desde «Todas», la de la app, con el ajuste «Lengua
 * de las palabras»); de la cuenta atrás al final, la pantalla va en castellano o en valenciano si las palabras lo son
 * (`idiomaPartidaAhorcado`); en inglés, en el idioma de la app. La partida es un reductor puro con semilla
 * (`lib/juegos/ahorcado.ts`) al que `useBucle` da el tiempo; el banco (`bancos/ahorcado/`) se carga con el juego.
 *
 * Teclado del ordenador: en «Individual», las letras prueban (o escriben, tras «¡Lo sé!»), Intro dice «¡Lo sé!» o
 * comprueba, la tecla de borrar borra y Escape deja de escribir. Con dos equipos, las teclas de la pantalla (también
 * con Tab e Intro). Espacio pausa; Intro pasa la tarjeta «La palabra». Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Home, Maximize2, Minimize2, Pause, Pencil, Play, RotateCcw, SkipForward, SlidersHorizontal, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { nombreFinal } from '../../lib/juegos/equipos';
import { esEso, tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { focoParaTramo, guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes, type ValorAjuste } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, dificilesDe, guardarVistos, itemsDe, leerVistos } from '../../lib/juegos/bancos';
import {
  ID_AHORCADO, MAX_DESEMPATE, dadosDePartida, dificilesDePartida, falladasDe, letraDeTeclado, nuevaPartidaAhorcado,
  reducirAhorcado, restantePalabra, restanteTope, terminada, type AccionAhorcado, type IndiceEquipo, type PartidaAhorcado,
} from '../../lib/juegos/ahorcado';
import {
  CLAVE_LENGUA_AHORCADO, apuntarRecordAhorcado, claveRecordAhorcado, defAhorcado, idiomaPartidaAhorcado, langAhorcado, lenguaDeAjustesAhorcado,
  lenguaDeArea, lenguaInicialAhorcado, opcionesDeAjustes, type RecordAhorcado,
} from '../../lib/juegos/ahorcadoAjustes';
import { bancoAhorcado, textoRegla } from '../../lib/juegos/bancos/ahorcado';
import type { LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import type { AreaJuego } from '../../lib/juegos/catalogo';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { personajePorId } from '../../lib/juegos/personajes';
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
import { HUECO_AHORCADO, silabasDe, textoDePista, ultimoEventoDe } from '../../lib/juegos/ahorcadoVista';
import { PanelAhorcado } from './AhorcadoPanel';
import { BotonSaltarPalabra, Colgado } from './AhorcadoPiezas';
import { useConfeti, useEleccionPersonajes, useHueco, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque, useVista } from './usoJuego';
import '../../estilos/ahorcado.css';

type Fase = 'inicio' | 'personajes' | 'ajustes' | 'cuenta' | 'juego';

type Accion = AccionAhorcado | { tipo: 'nueva'; partida: PartidaAhorcado };
function reducir(p: PartidaAhorcado | null, a: Accion): PartidaAhorcado | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirAhorcado(p, a) : p;
}

/** El sonido de cada cosa que pasa (el globo que revienta, el aterrizaje, la palabra resuelta…). */
const SONIDO: Partial<Record<PartidaAhorcado['eventos'][number]['tipo'], Efecto>> = {
  nueva: 'fijar', acierto: 'acierto', fallo: 'pop', loSeMal: 'pop', resuelta: 'arpegio', primero: 'campana', racha: 'turbo',
  aterriza: 'salpicadura', cortada: 'nada', saltada: 'nada', desempate: 'silbato', ayuda: 'encaje',
};

/* ── La franja del centro: los puntos, la palabra en juego, el tiempo que queda y lo del docente ── */
function Marcador({ partida, nombres, solo }: { partida: PartidaAhorcado; nombres: readonly [string, string]; solo: boolean }) {
  const { t } = useI18n();
  const equipos = solo ? [0] as const : [0, 1] as const;
  return (
    <span className="ah-marcador">
      {equipos.map(i => (
        <span key={i} className={`ah-marca e${i}`} aria-label={t('{nombre}: {p} puntos', { nombre: solo ? t('Puntos') : nombres[i], p: partida.equipos[i].puntos })}>
          {!solo && <span className={`eq-forma e${i}`} aria-hidden="true">{i === 0 ? '●' : '◆'}</span>}
          <b aria-hidden="true">{partida.equipos[i].puntos}</b>
        </span>
      ))}
    </span>
  );
}

/* ── El final de «Individual»: los puntos y las palabras contra el récord ── */
function FinSolo({ partida, personaje, record, barra, reducir, repaso, idioma, idiomaRegla, conVoz, onOtraVez, onCambiarNivel }: {
  partida: PartidaAhorcado; personaje: string; record: { antes: RecordAhorcado | null; ahora: RecordAhorcado } | null; barra: ReactNode;
  reducir: boolean; repaso: readonly ItemRepaso[]; idioma: LenguaAhorcado; idiomaRegla: LenguaAhorcado | null | undefined; conVoz: boolean;
  onOtraVez: () => void; onCambiarNivel: () => void;
}) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setListo(true), ESPERA_FIN); return () => window.clearTimeout(id); }, []);
  const e = partida.equipos[0];
  const nuevo = !!record && e.resueltas > 0 && (!record.antes || record.ahora.puntos > record.antes.puntos
    || (record.ahora.puntos === record.antes.puntos && record.ahora.resueltas > record.antes.resueltas));
  return (
    <div className="cu-fin fp ah-fin ah-fin-solo" role="status">
      <div className="cu-barra-fija">{barra}</div>
      <div className={`cu-fin-caja fp-caja ambos con-repaso${listo ? '' : ' espera'}`}>
        <span className="cu-trofeo" aria-hidden="true">{nuevo ? '🏆' : '🎈'}</span>
        <span className="fp-personajes"><span className="fp-pj gana"><Personaje id={personaje} pose="celebra" alto="var(--fp-pj)" reducir={reducir} /></span></span>
        <h2 className="cu-fin-t">{nuevo ? t('¡Nuevo récord!') : t('{p} puntos', { p: e.puntos })}</h2>
        <p className="cu-fin-datos">
          <span>{t('{p} puntos · {r} de {n} palabras', { p: e.puntos, r: e.resueltas, n: partida.objetivo })}</span>
          {record?.antes && <span>{t('Récord: {p} puntos y {r} palabras', { p: record.antes.puntos, r: record.antes.resueltas })}</span>}
        </p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        <Repaso items={[repaso, []]} nombres={['', '']} idioma={idioma} idiomaRegla={idiomaRegla} conVoz={conVoz} />
      </div>
    </div>
  );
}

/* ── El juego ── */

export function ElAhorcado({ onClose, clase, area }: { onClose: () => void; clase?: ClaseDelJuego | null; area?: AreaJuego | null }) {
  const { lang: idiomaApp } = useI18n();
  const reducirMov = !!useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tam = useJuegoAbierto(rootRef, onClose);
  const { vista, puedeCambiar, cambiar: cambiarVista } = useVista(tam.w, tam.h);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  /* ── Ajustes: la lengua, la del área desde la que se abre; si no, la recordada o la de la app ── */
  const tramoClase = useMemo(() => tramoDeClase(clase), [clase]);
  const dePartida = lenguaInicialAhorcado({ idiomaApp });
  const conFocoDeSuLengua = useCallback((a: Ajustes): Ajustes => {
    const d = defAhorcado({ lengua: lenguaDeAjustesAhorcado(a, dePartida), dePartida });
    const foco = focoParaTramo(d, a.tramo, a.foco);
    return foco === a.foco ? a : { ...a, foco };
  }, [dePartida]);
  const [ajustes, setAjustesCrudos] = useState<Ajustes>(() => {
    const a = leerAjustesJuego(defAhorcado({ dePartida }), tramoClase);
    const deArea = lenguaDeArea(area);
    return conFocoDeSuLengua(deArea ? { ...a, propias: { ...a.propias, [CLAVE_LENGUA_AHORCADO]: deArea } } : a);
  });
  const setAjustes = useCallback((a: Ajustes) => setAjustesCrudos(conFocoDeSuLengua(a)), [conFocoDeSuLengua]);
  const lengua = lenguaDeAjustesAhorcado(ajustes, dePartida);
  const vozLengua = useVoz(lengua);
  const def = useMemo(() => defAhorcado({ lengua, dePartida, hayVoz: vozLengua.disponible }), [lengua, dePartida, vozLengua.disponible]);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const [pausa, setPausa] = useState(false);
  const [numPartida, setNumPartida] = useState(0);
  const [lenguaPartida, setLenguaPartida] = useState<LenguaAhorcado>(lengua);

  // De la cuenta atrás al final, la pantalla va en la lengua de las palabras (en inglés, en la de la app)
  const enLaPartida = (fase === 'cuenta' || fase === 'juego') && !!partida;
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaPartidaAhorcado(lenguaPartida, idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && lenguaPartida !== 'en' && i18nJuego.lang !== 'en' ? langAhorcado(lenguaPartida) : undefined;
  // La regla de «La palabra»: en castellano y valenciano, de su lengua; en inglés, en el idioma de la pantalla
  const idiomaRegla = i18nJuego.lang;

  const solo = ajustes.propias.modo === 'clase';
  const [nombres, setNombres] = useState<[string | null, string | null]>([null, null]);
  const [personajes, elegirPersonaje] = useEleccionPersonajes();
  const nombreDe = useCallback((i: IndiceEquipo) => nombres[i] ?? t(i === 0 ? 'Equipo rojo' : 'Equipo azul'), [nombres, t]);
  const nombresAmbos: [string, string] = [nombreDe(0), nombreDe(1)];
  // En «Individual» no hay nombre (como en «Saltasílabas»): para elegir el personaje, el nombre del personaje
  const nombreSolo = t(personajePorId(personajes[0])?.nombre ?? 'Individual@@ahorcado');
  const [editando, setEditando] = useState<IndiceEquipo | null>(null);

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto, semitonos = 0) => sonarEfecto(e, silencioRef.current, semitonos), []);
  const voz = useVoz(ajustes.voz ? (enLaPartida ? lenguaPartida : lengua) : null);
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

  const opciones = opcionesDeAjustes(ajustes, dePartida);
  /** «Individual»: el récord de la partida que acaba (se pone al final; ver más abajo). */
  const [record, setRecord] = useState<{ antes: RecordAhorcado | null; ahora: RecordAhorcado } | null>(null);
  const visto = useRef(0);
  function empezar(revancha = false) {
    const foco = focoParaTramo(def, ajustes.tramo, ajustes.foco);
    const items = itemsDe(bancoAhorcado(lengua, ajustes.tramo), ajustes.tramo, foco);
    // Sin palabras (un tramo sin banco en esa lengua), no se empieza: se quedaría colgada
    if (items.length < 2) { setFase('ajustes'); return; }
    guardarAjustesJuego(def, { ...ajustes, foco });
    visto.current = 0;
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaAhorcado({
        lengua, tramo: ajustes.tramo, items, semilla: semillaNueva(), palabras: opciones.palabras, globos: opciones.globos,
        solo: opciones.solo, vistos: leerVistos(ID_AHORCADO), revancha: revancha ? dificilesDe(ID_AHORCADO) : [],
      }),
    });
    setLenguaPartida(lengua);
    setPausa(false);
    // El récord de la partida anterior no se ve ni un instante en el final de esta
    setRecord(null);
    setNumPartida(n => n + 1);
    setFase('cuenta');
  }
  const alAcabarLaCuenta = useCallback(() => setFase('juego'), []);
  const alPasarLaCuenta = useCallback(() => efecto('tic'), [efecto]);

  /* ── El bucle: el tiempo de juego, que no corre en pausa ni con la pestaña oculta ── */
  const corre = fase === 'juego' && !pausa && !!partida && partida.fase !== 'fin';
  useBucle(useCallback((ahora: number) => despachar({ tipo: 'tick', ahora }), []), corre, numPartida);

  /* ── Lo que suena y, en «Individual», la pista que se lee al salir la palabra ── */
  const nEvento = partida?.nEvento ?? 0;
  useEffect(() => {
    if (!partida || fase !== 'juego') return;
    const nuevos = partida.eventos.filter(ev => ev.n > visto.current);
    visto.current = partida.nEvento;
    for (const ev of nuevos) {
      const s = SONIDO[ev.tipo];
      if (s) efecto(s, ev.tipo === 'acierto' ? Math.min(6, (ev.cuantas ?? 1) - 1) * 2 : 0);
      if ((ev.tipo === 'nueva' || ev.tipo === 'desempate') && partida.solo && decir && partida.equipos[0].item) decir(textoDePista(partida.equipos[0].item));
    }
  }, [nEvento, fase]); // eslint-disable-line react-hooks/exhaustive-deps

  const tope = partida ? restanteTope(partida) : null;
  const segTope = tope === null ? null : Math.ceil(tope / 1000);
  useEffect(() => { if (segTope !== null && segTope > 0 && segTope <= 5) efecto('tic'); }, [segTope]); // eslint-disable-line react-hooks/exhaustive-deps
  const quedaPalabra = partida ? restantePalabra(partida) : null;

  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    efecto('fin');
    apuntarDificiles(ID_AHORCADO, dificilesDePartida(partida));
    guardarVistos(ID_AHORCADO, dadosDePartida(partida));
    const g = partida.ganador ?? [0, 1];
    const colors = g.length === 2 || partida.solo ? ['#ef4444', '#3b82f6', '#fde047'] : g[0] === 0 ? ['#ef4444', '#f87171', '#fde047', '#ffffff'] : ['#3b82f6', '#60a5fa', '#fde047', '#ffffff'];
    confeti.current?.({ particleCount: 200, spread: 110, origin: { y: 0.55 }, zIndex: 100000, disableForReducedMotion: true, colors });
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Individual»: el récord (puntos y palabras), por lengua, tramo, foco, globos y palabras ── */
  useEffect(() => {
    if (!terminado || !partida?.solo) return;
    const e = partida.equipos[0];
    const ahora = { puntos: e.puntos, resueltas: e.resueltas };
    const antes = apuntarRecordAhorcado(claveRecordAhorcado(partida.lengua, partida.tramo, ajustes.foco, partida.globos, partida.objetivo), ahora);
    const id = window.setTimeout(() => setRecord({ antes, ahora }), 0);
    return () => window.clearTimeout(id);
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const on = useCallback((a: AccionAhorcado) => despachar(a), []);

  /* ── Teclado del ordenador ── */
  const estado = useRef({ partida, fase, pausa, editando });
  useLayoutEffect(() => { estado.current = { partida, fase, pausa, editando }; });
  useEffect(() => {
    // Escape, mientras se escribe tras «¡Lo sé!» en «Individual»: deja de escribir (antes de que cierre el juego)
    const escape = (ev: KeyboardEvent) => {
      const { partida: p, fase: f, editando: ed } = estado.current;
      if (ev.key !== 'Escape' || f !== 'juego' || !p || !p.solo || ed !== null) return;
      if (p.equipos[0].estado !== 'escribiendo') return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      despachar({ tipo: 'cancelar', equipo: 0 });
    };
    const tecla = (ev: KeyboardEvent) => {
      const { partida: p, fase: f, pausa: pa, editando: ed } = estado.current;
      if (f !== 'juego' || !p || ed !== null || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      // Un botón con el foco se queda con Intro y Espacio, salvo, en «Individual» con la partida en juego, los de la
      // barra, «Saltar palabra» y las acciones («¡Lo sé!», «Comprobar», «Cancelar»): un clic de ratón les deja el foco
      // y, si no, Intro pausaría la partida, quitaría el sonido, saltaría la palabra o cancelaría en vez de «¡Lo sé!» y
      // comprobar (el teclado del ordenador es la entrada principal: Escape cancela o sale y Retroceso borra)
      const enControl = p.solo && p.fase !== 'cierre' && p.fase !== 'fin' && ev.target instanceof Element && !!ev.target.closest('.cu-barra, .ah-saltos, .ah-acciones');
      const enBoton = ev.target instanceof HTMLButtonElement && !enControl;
      if (ev.key === ' ') {
        if (!enBoton && (p.fase === 'juego' || p.fase === 'desempate' || p.fase === 'previa')) { ev.preventDefault(); setPausa(x => !x); }
        return;
      }
      if (pa) return;
      if (ev.key === 'Enter' && p.fase === 'palabra' && !enBoton) { ev.preventDefault(); despachar({ tipo: 'seguir' }); return; }
      if (!p.solo) return;
      const e = p.equipos[0];
      if (ev.key === 'Enter' && !enBoton) {
        ev.preventDefault();
        if (e.estado === 'escribiendo') despachar({ tipo: 'comprobar', equipo: 0 });
        else despachar({ tipo: 'loSe', equipo: 0 });
        return;
      }
      if (ev.key === 'Backspace') { ev.preventDefault(); despachar({ tipo: 'borrar', equipo: 0 }); return; }
      const letra = letraDeTeclado(p.lengua, ev.key);
      if (letra) { ev.preventDefault(); despachar({ tipo: 'letra', equipo: 0, tecla: letra }); }
    };
    window.addEventListener('keydown', escape, true);
    window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('keydown', escape, true); window.removeEventListener('keydown', tecla); };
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

  const portada = useHueco(HUECO_AHORCADO('portada'));
  const trofeo = useHueco(HUECO_AHORCADO('trofeo'));
  const quieta = pausa || !partida || (partida.fase !== 'juego' && partida.fase !== 'desempate');

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && fase !== 'personajes' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      {fase === 'juego' && partida && partida.fase !== 'cierre' && partida.fase !== 'fin' && (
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

  const enJuegoActivo = !!partida && (partida.fase === 'juego' || partida.fase === 'desempate');
  const centro = partida && (
    <div className={`ah-centro${partida.fase === 'desempate' ? ' desempate' : ''}`}>
      <Marcador partida={partida} nombres={nombresAmbos} solo={partida.solo} />
      <span className="ah-ronda">
        {partida.desempate > 0
          ? t('¡Palabra de desempate! {n} de {m}', { n: partida.desempate, m: MAX_DESEMPATE })
          : t('Palabra {n} de {m}', { n: partida.ronda, m: partida.objetivo })}
      </span>
      {tope !== null && <span role="timer" className={`ah-tope${(segTope ?? 0) <= 5 ? ' ultimo' : ''}`} aria-label={t('Quedan {s} segundos', { s: segTope ?? 0 })}>⏱ {segTope}</span>}
      {enJuegoActivo && (
        <span className="ah-saltos">
          {(partida.solo ? [0] as const : [0, 1] as const).map(i => (
            <BotonSaltarPalabra
              key={i} equipo={i} nombre={partida.solo ? '' : nombreDe(i)}
              disabled={quieta || !partida.equipos[i].item || terminada(partida.equipos[i].estado)}
              onSaltar={() => despachar({ tipo: 'saltar', equipo: i })}
            />
          ))}
        </span>
      )}
      {partida.fase === 'palabra' && (
        <Boton alSoltar data-foco className="ah-seguir" disabled={pausa} onPulsar={() => despachar({ tipo: 'seguir' })}>
          <SkipForward size={20} aria-hidden="true" /><span className="ah-seguir-t">{t('Seguir')}</span>
          {quedaPalabra !== null && <span className="ah-seguir-s" aria-hidden="true">{Math.ceil(quedaPalabra / 1000)}</span>}
        </Boton>
      )}
      {barra}
    </div>
  );

  // Para el lector de pantalla: lo último que ha pasado a cada equipo
  const avisos = ([0, 1] as const).map(i => {
    if (!partida) return '';
    const e = partida.equipos[i];
    const it = e.item;
    const ultimo = ultimoEventoDe(partida, i);
    if (!ultimo || !it) return '';
    const quien = partida.solo ? '' : `${nombreDe(i)}: `;
    switch (ultimo.tipo) {
      case 'nueva': case 'desempate': return quien + t('palabra nueva de {n} letras.', { n: it.palabra.replace(/[\s'’·-]/g, '').length }) + (it.definicion ? ` ${it.definicion}` : '');
      case 'acierto': return quien + ((ultimo.cuantas ?? 1) === 1
        ? t('la {l} está, una vez.', { l: ultimo.tecla ?? '' })
        : t('la {l} está, {c} veces.', { l: ultimo.tecla ?? '', c: ultimo.cuantas ?? 1 }));
      case 'fallo': return quien + (e.globos === 1
        ? t('la {l} no está. Queda 1 globo.', { l: ultimo.tecla ?? '' })
        : t('la {l} no está. Quedan {g} globos.', { l: ultimo.tecla ?? '', g: e.globos }));
      case 'loSeMal': return quien + (e.globos === 1
        ? t('no era esa palabra. Queda 1 globo.')
        : t('no era esa palabra. Quedan {g} globos.', { g: e.globos }));
      case 'resuelta': case 'primero': case 'racha': case 'loSe': return quien + t('¡resuelta! Era {p}.', { p: it.palabra });
      case 'aterriza': return quien + t('sin globos. Era {p}.', { p: it.palabra });
      case 'cortada': return quien + t('se acabó el tiempo. Era {p}.', { p: it.palabra });
      case 'saltada': return quien + t('palabra saltada. Era {p}.', { p: it.palabra });
      default: return '';
    }
  }) as [string, string];

  const itemRepaso = useCallback((p: PartidaAhorcado, i: IndiceEquipo): ItemRepaso[] => falladasDe(p, i).map(f => {
    const it = f.item;
    const silabas = silabasDe(it.palabra, it.lengua);
    const regla = (it.regla ? textoRegla(it.lengua, it.regla, idiomaRegla) : null) ?? (it.lengua === 'en' ? null : it.definicion);
    const detalle = [silabas, f.noEstaban.length > 0 ? t('No estaban: {l}', { l: f.noEstaban.join(', ') }) : null].filter(Boolean).join(' · ');
    return {
      id: it.id,
      texto: <span className="ah-rp jg-contenido" lang={langAhorcado(it.lengua)}>{it.palabra.toLocaleUpperCase('es')}</span>,
      etiqueta: it.palabra,
      ...(regla ? { regla } : {}),
      ...(detalle ? { detalle } : {}),
    };
  }), [idiomaRegla, t]);
  const repaso = useMemo<[ItemRepaso[], ItemRepaso[]] | undefined>(() => {
    if (!partida || !terminado) return undefined;
    return [itemRepaso(partida, 0), itemRepaso(partida, 1)];
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps
  // En inglés, la regla va en el idioma de la pantalla (no en inglés): la voz solo lee la palabra
  const idiomaReglaRepaso = lenguaPartida === 'en' ? null : undefined;

  const datos = partida
    ? ([0, 1] as const).map(i => t('{nombre}: {p} puntos · {r} palabras', { nombre: nombreDe(i), p: partida.equipos[i].puntos, r: partida.equipos[i].resueltas }))
    : [];
  const enCuenta = fase === 'cuenta';
  const enJuego = (fase === 'juego' || enCuenta) && partida;
  const vistaJuego = solo ? 'columnas' : vista;
  const minusculas = opciones.minusculas;

  const capas = partida && (
    <>
      {enCuenta && <CuentaAtras vista={vistaJuego} onFin={alAcabarLaCuenta} onPaso={alPasarLaCuenta} />}
      {pausa && !terminado && (
        <div className="ah-capa pausa">
          <div className="ah-pausa">
            <span className="ah-pausa-t">{t('Pausa')}</span>
            <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setPausa(false)}><Play size={22} aria-hidden="true" />{t('Seguir jugando')}</Boton>
          </div>
        </div>
      )}
      {terminado && partida.ganador && partida.solo && (
        <FinSolo
          partida={partida} personaje={personajes[0]} record={record} barra={barra} reducir={reducirMov} repaso={repaso?.[0] ?? []}
          idioma={lenguaPartida} idiomaRegla={idiomaReglaRepaso} conVoz={ajustes.voz}
          onOtraVez={() => empezar()} onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
      {terminado && partida.ganador && !partida.solo && (
        <FinDePartida
          className="ah-fin" vista={vistaJuego} ganador={partida.ganador} nombres={nombresAmbos} personajes={personajes} titulo="¡Gana {nombre}!"
          trofeo={trofeo ? <img className="ah-trofeo" src={trofeo} alt="" draggable={false} /> : undefined}
          datos={datos} repaso={repaso} idiomaRepaso={lenguaPartida} idiomaReglaRepaso={idiomaReglaRepaso} vozRepaso={ajustes.voz} barra={barra} reducir={reducirMov}
          onOtraVez={() => empezar()} onRevancha={() => empezar(true)}
          onCambiarNivel={() => { setAviso(null); setFase('ajustes'); }}
        />
      )}
    </>
  );

  const anchoMitad = solo || vista === 'cara' ? tam.w : tam.w / 2;
  const altoMitad = solo ? tam.h : vista === 'cara' ? tam.h / 2 : tam.h;
  const panel = (i: IndiceEquipo, girado: boolean) => partida && (
    <PanelAhorcado
      equipo={i} partida={partida} girada={girado} personaje={personajes[i]} nombre={solo ? '' : nombreDe(i)}
      reducirMov={reducirMov} quieta={quieta} oculta={enCuenta} minusculas={minusculas} ancho={anchoMitad > altoMitad}
      idiomaRegla={idiomaRegla} decir={decir} on={on}
    />
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda ahorcado juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}${partida?.solo && enJuego ? ' ah-solo' : ''}${(partida && fase !== 'ajustes' ? esEso(partida.tramo) : esEso(ajustes.tramo)) ? ' jg-eso' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('El ahorcado')} lang={langRaiz}
      data-vista={vista} data-fase={fase} data-eso={esEso(partida && fase !== 'ajustes' ? partida.tramo : ajustes.tramo) || undefined}
      onContextMenu={e => e.preventDefault()}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {fase !== 'juego' && fase !== 'cuenta' && fase !== 'personajes' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio ah-inicio">
          <h1 className="cu-titulo ah-titulo">{t('El ahorcado')}</h1>
          {!solo && <p className="cu-sub">{t('Toca el nombre de un equipo para cambiarlo')}</p>}
          {portada
            ? <img className="ah-portada" src={portada} alt="" draggable={false} />
            : <PortadaCodigo personajes={personajes} reducir={reducirMov} lengua={lengua} />}
          {!solo && (
            <div className="ah-equipos">
              {([0, 1] as const).map(i => (
                <Boton key={i} alSoltar className={`cu-equipo-nombre ah-eq e${i}`} aria-label={t('Cambiar el nombre: {nombre}', { nombre: nombreDe(i) })} onPulsar={() => setEditando(i)}>
                  <span>{nombreDe(i)}</span><Pencil size={16} aria-hidden="true" />
                </Boton>
              ))}
            </div>
          )}
          <p className="ah-como">{t('Adivinad la palabra de la pista letra a letra. Cada letra que no está revienta un globo y vuestro personaje baja. Si ya la sabéis, «¡Lo sé!»: pero si no es, revientan dos.')}</p>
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
          def={def} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          onVolver={() => setFase('personajes')} onEmpezar={() => empezar()}
          dibujo={(clave, id, elegida) => clave === 'modo' && <DibujoQuienJuega modo={id} personajes={personajes} elegida={elegida} reducir={reducirMov} />}
          extra={<p className="ah-teclas-aj">{solo
            ? t('Con el teclado del ordenador: escribid las letras; Intro, «¡Lo sé!» y comprobar; Escape, dejar de escribir. Espacio, pausa.')
            : t('Cada equipo usa las teclas de su mitad de la pantalla. Espacio, pausa; Intro, pasar la palabra.')}</p>}
        />
      )}

      {enJuego && !solo && (
        <DosEquipos
          className={`ah-juego${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} vista={vista} nombres={nombresAmbos} avisos={avisos}
          equipo={(i, girado) => panel(i, girado)}
          centro={centro}
        >
          {capas}
        </DosEquipos>
      )}
      {enJuego && solo && (
        <div className={`de ah-juego ah-solo${terminado ? ' terminado' : ''}${pausa ? ' en-pausa' : ''}`} data-vista="columnas" data-disposicion="solo">
          <section className="de-equipo e0" aria-label={t('Individual@@ahorcado')} style={{ '--eq-c': '#7c3aed' } as CSSProperties}>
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

/** La palabra de la portada en cada lengua (la misma que el ejemplo de «Lengua de las palabras»). */
const PALABRA_PORTADA: Record<LenguaAhorcado, string> = { es: 'GLOBO', va: 'GLOBUS', en: 'BALLOON' };

/** La portada de código: los dos personajes colgados de sus globos y, entre ellos, una palabra a medias. */
function PortadaCodigo({ personajes, reducir, lengua }: { personajes: readonly [string, string]; reducir: boolean; lengua: LenguaAhorcado }) {
  const palabra = [...PALABRA_PORTADA[lengua]];
  return (
    <div className="ah-portada-codigo" aria-hidden="true">
      <span className="ah-nube n1" /><span className="ah-nube n2" />
      <Colgado personaje={personajes[0]} globos={6} reducir={reducir} className="p0" />
      <span className="ah-portada-palabra">
        {palabra.map((x, k) => <span key={k} className={`ah-casilla ${k % 2 === 0 ? 'vista' : 'hueco'}`}>{k % 2 === 0 ? x : ''}</span>)}
      </span>
      <Colgado personaje={personajes[1]} globos={4} reducir={reducir} mirando="izquierda" className="p1" />
    </div>
  );
}

/**
 * El dibujo de las tarjetas de «Quién juega»: «En parejas», los dos personajes colgados de sus globos y la raya de la
 * pantalla partida; «Individual», uno solo con la copa del récord. La elegida flota; la otra, quieta.
 */
function DibujoQuienJuega({ modo, personajes, elegida, reducir }: { modo: ValorAjuste; personajes: readonly [string, string]; elegida: boolean; reducir: boolean }) {
  const quieto = reducir || !elegida;
  return modo === 'clase'
    ? (
      <span className="ah-qj uno">
        <Colgado personaje={personajes[0]} globos={5} reducir={quieto} className={elegida ? 'flota' : ''} />
        <span className="ah-qj-record"><Trophy aria-hidden="true" /></span>
      </span>
    )
    : (
      <span className="ah-qj dos">
        <Colgado personaje={personajes[0]} globos={5} reducir={quieto} className={elegida ? 'flota' : ''} />
        <span className="ah-qj-corte" />
        <Colgado personaje={personajes[1]} globos={5} reducir={quieto} mirando="izquierda" className={elegida ? 'flota' : ''} />
      </span>
    );
}

export default ElAhorcado;
