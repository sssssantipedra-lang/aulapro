/**
 * «El ahorcado» (rehecho el 4-12-2026, petición del dueño: «quita esos globos; haz solo la versión de 1 jugador; una
 * línea, la horca, con dos opciones: que alguien escriba la palabra y el resto la tenga que adivinar, o que salga la
 * definición y la tengan que adivinar; un botón de pista; fondo blanco»). Un solo panel para toda la clase, sobre
 * blanco: la horca de líneas (11 trazos; con 6, 8 o 10 fallos permitidos, los primeros ya están al empezar), la pista,
 * la palabra en casillas y el teclado de la lengua (castellano con Ñ, valenciano con Ç, inglés de la A a la Z).
 *
 * Dos modos (`lib/juegos/ahorcado.ts`): «Escribe la palabra», donde alguien escribe la palabra secreta, oculta, y una
 * pista opcional, y el resto la adivina, palabra a palabra; y «Adivina por la definición», con las palabras del banco
 * (`bancos/ahorcado/`): el dibujo en 1.º y 2.º, la definición y la categoría desde 3.º, y un final con el repaso.
 * «Pista» descubre una letra (en el modo de la escrita, primero la pista de texto) y «Resolver» deja escribir la
 * palabra entera: bien, acertada; mal, un trazo más.
 *
 * La lengua de las palabras es la del área desde la que se abre (si no, la recordada o la de la app); la pantalla de
 * la partida va en castellano o en valenciano con las palabras (`idiomaPartidaAhorcado`) y, en inglés, en el idioma de
 * la app. Teclado del ordenador: las letras prueban (si no hay un campo con el foco), Intro pasa la tarjeta «La
 * palabra» y Escape sale (o cierra «Resolver»). Nada sale del dispositivo.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BookOpen, Home, Maximize2, Minimize2, PenLine, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { I18nContext, useI18n } from '../../i18n';
import { tramoDeClase, type ClaseDelJuego } from '../../lib/juegos/tramos';
import { focoParaTramo, guardarAjustesJuego, leerAjustesJuego, type AjustesJuego as Ajustes, type ValorAjuste } from '../../lib/juegos/ajustes';
import { semillaNueva } from '../../lib/juegos/azar';
import { apuntarDificiles, guardarVistos, itemsDe, leerVistos } from '../../lib/juegos/bancos';
import {
  ID_AHORCADO, avisoDeEvento, dadosDePartida, dificilesDePartida, eventosDesde, letraDeTeclado, nuevaPartidaAhorcado, reducirAhorcado,
  repasoDe, type AccionAhorcado, type PartidaAhorcado, type ResultadoPalabra, type TipoEvento,
} from '../../lib/juegos/ahorcado';
import {
  CLAVE_LENGUA_AHORCADO, CLAVE_MODO_AHORCADO, SOLO_EN_DEFINICION, defAhorcado, idiomaPartidaAhorcado, langAhorcado, lenguaDeAjustesAhorcado,
  lenguaDeArea, lenguaInicialAhorcado, modoDeAjustesAhorcado, opcionesDeAjustes,
} from '../../lib/juegos/ahorcadoAjustes';
import { enLetra, silabasDe, textoDePista } from '../../lib/juegos/ahorcadoVista';
import { bancoAhorcado, textoRegla } from '../../lib/juegos/bancos/ahorcado';
import { CATEGORIAS, type LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import type { AreaJuego } from '../../lib/juegos/catalogo';
import { guardarSilencioJuegos, leerSilencioJuegos, sonarEfecto, type Efecto } from '../../lib/juegos/efectos';
import { useVoz } from '../../lib/juegos/voz';
import { Boton } from './Boton';
import { AjustesJuego } from './AjustesJuego';
import { CasillasMuestra, EscribirPalabra, PanelAhorcado } from './AhorcadoPanel';
import { Horca } from './AhorcadoPiezas';
import { useConfeti, useI18nDePartida, useJuegoAbierto, usePantallaCompleta, useSegundoToque } from './usoJuego';
import '../../estilos/ahorcado.css';

type Fase = 'inicio' | 'ajustes' | 'juego';

type Accion = AccionAhorcado | { tipo: 'nueva'; partida: PartidaAhorcado };
function reducir(p: PartidaAhorcado | null, a: Accion): PartidaAhorcado | null {
  if (a.tipo === 'nueva') return a.partida;
  return p ? reducirAhorcado(p, a) : p;
}

/** El sonido de cada cosa que pasa. */
const SONIDO: Partial<Record<TipoEvento, Efecto>> = {
  nueva: 'fijar', acierto: 'acierto', fallo: 'fallo', resolverMal: 'fallo', pistaLetra: 'encaje', pistaTexto: 'encaje',
  acertada: 'arpegio', perdida: 'nada', fin: 'fin',
};

/** La palabra de la portada en cada lengua (la misma que el ejemplo de «Lengua de las palabras»). */
const PALABRA_PORTADA: Record<LenguaAhorcado, string> = { es: 'MARIPOSA', va: 'PAPALLONA', en: 'BUTTERFLY' };

/** El dibujo de cada tarjeta de «Cómo se juega»: un lápiz o un libro, y unas casillas. */
function DibujoModo({ modo }: { modo: ValorAjuste }) {
  const Ico = modo === 'escrita' ? PenLine : BookOpen;
  return (
    <span className="ah-modo-dibujo">
      <Ico size={40} aria-hidden="true" />
      <CasillasMuestra palabra={modo === 'escrita' ? 'SOL' : 'LUNA'} />
    </span>
  );
}

/* ── El final del modo de la definición: el marcador y el repaso ── */
function Final({ p, idiomaRegla, minusculas, onOtraVez, onAjustes }: {
  p: PartidaAhorcado; idiomaRegla: 'es' | 'ca' | 'en'; minusculas: boolean; onOtraVez: () => void; onAjustes: () => void;
}) {
  const { t } = useI18n();
  const repaso = repasoDe(p);
  const todas = p.acertadas === p.jugadas && p.jugadas > 0;
  const lang = langAhorcado(p.lengua);
  const linea = (r: ResultadoPalabra) => {
    const it = r.palabra.entrada;
    const silabas = silabasDe(r.palabra.palabra, p.lengua);
    const regla = it?.regla ? textoRegla(it.lengua, it.regla, idiomaRegla) : null;
    const datos = [
      r.acertada ? t('Acertada') : t('Perdida'),
      r.noEstan.length > 0 ? t('No estaban: {l}', { l: r.noEstan.join(', ') }) : null,
      r.pistas === 0 ? null : r.pistas === 1 ? t('con 1 pista') : t('con {n} pistas', { n: r.pistas }),
    ].filter(Boolean).join(' · ');
    return (
      <li key={r.palabra.id} className={`ah-rp${r.acertada ? ' bien' : ' mal'}`}>
        <span className="ah-rp-palabra jg-contenido" lang={lang}>{enLetra(r.palabra.palabra, minusculas)}</span>
        {silabas && <span className="ah-rp-silabas jg-contenido" lang={lang}>{enLetra(silabas, minusculas)}</span>}
        {it && <span className="ah-rp-def jg-contenido" lang={lang}>{it.definicion ?? `${CATEGORIAS[it.categoria].emoji} ${CATEGORIAS[it.categoria][it.lengua]}`}</span>}
        {regla && <span className="ah-rp-regla jg-contenido" lang={p.lengua === 'en' ? undefined : lang}>{regla}</span>}
        <span className="ah-rp-datos">{datos}</span>
      </li>
    );
  };
  return (
    <div className="ah-final" role="group" aria-label={t('Fin de la partida')}>
      <div className="ah-final-caja">
        <h2 className="ah-final-t">{todas ? t('¡Todas acertadas!') : t('Fin de la partida')}</h2>
        <p className="ah-final-datos">{t('Acertadas: {a} de {n}', { a: p.acertadas, n: p.jugadas })}</p>
        <div className="ah-final-botones">
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          <Boton alSoltar className="cu-secundario" onPulsar={onAjustes}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar los ajustes')}</Boton>
        </div>
        <section className="ah-repaso" aria-label={t('Repaso')}>
          <h3 className="ah-repaso-t">{t('Repaso')}</h3>
          {repaso.length === 0
            ? <p className="ah-repaso-vacio">{t('¡Ningún fallo! No hay nada que repasar.')}</p>
            : <ul className="ah-repaso-lista">{repaso.map(linea)}</ul>}
        </section>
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
  const vertical = tam.h > tam.w;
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
  const modo = modoDeAjustesAhorcado(ajustes);
  const vozLengua = useVoz(lengua);
  const def = useMemo(() => defAhorcado({ lengua, dePartida, hayVoz: vozLengua.disponible }), [lengua, dePartida, vozLengua.disponible]);

  const [fase, setFase] = useState<Fase>('inicio');
  const [partida, despachar] = useReducer(reducir, null);
  const lenguaPartida: LenguaAhorcado = partida?.lengua ?? lengua;
  const minusculas = opcionesDeAjustes(ajustes, dePartida).minusculas;

  // En la partida, la pantalla va en la lengua de las palabras (en inglés, en la de la app)
  const enLaPartida = fase === 'juego' && !!partida;
  const i18nJuego = useI18nDePartida(enLaPartida ? idiomaPartidaAhorcado(lenguaPartida, idiomaApp) : null);
  const { t } = i18nJuego;
  const langRaiz = enLaPartida && lenguaPartida !== 'en' && i18nJuego.lang !== 'en' ? langAhorcado(lenguaPartida) : undefined;
  // La regla de «La palabra»: en castellano y valenciano, de su lengua; en inglés, en el idioma de la pantalla
  const idiomaRegla = i18nJuego.lang;

  /* ── Sonido y voz ── */
  const [silencio, setSilencio] = useState(leerSilencioJuegos);
  const silencioRef = useRef(silencio);
  useLayoutEffect(() => { silencioRef.current = silencio; }, [silencio]);
  const efecto = useCallback((e: Efecto, semitonos = 0) => sonarEfecto(e, silencioRef.current, semitonos), []);
  const voz = useVoz(ajustes.voz ? lenguaPartida : null);
  const decir = voz.disponible ? voz.decir : null;

  const { completa, puede: puedeCompleta, alternar: alternarCompleta } = usePantallaCompleta(rootRef);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const confeti = useConfeti(lienzoRef);

  /* ── Al cambiar de pantalla, el foco pasa a lo primero de la nueva ── */
  useEffect(() => {
    const raiz = rootRef.current;
    if (!raiz || typeof requestAnimationFrame !== 'function') return;
    const id = requestAnimationFrame(() => {
      const a = document.activeElement;
      if (a && a !== document.body && raiz.contains(a)) return;
      (raiz.querySelector<HTMLElement>('[data-foco]') ?? raiz.querySelector<HTMLElement>('.cu-ajustes button'))?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [fase, partida?.fase, partida?.estado, partida?.numero]);

  /* ── Empezar ── */
  /** El último evento que ya ha sonado y se ha dicho. */
  const visto = useRef(0);
  function empezar() {
    const o = opcionesDeAjustes(ajustes, dePartida);
    const foco = focoParaTramo(def, ajustes.tramo, ajustes.foco);
    const items = o.modo === 'definicion' ? itemsDe(bancoAhorcado(o.lengua, ajustes.tramo), ajustes.tramo, foco) : [];
    // Sin palabras (un tramo sin banco en esa lengua), no se empieza
    if (o.modo === 'definicion' && items.length < 2) { setFase('ajustes'); return; }
    guardarAjustesJuego(def, { ...ajustes, foco });
    visto.current = 0;
    despachar({
      tipo: 'nueva',
      partida: nuevaPartidaAhorcado({
        modo: o.modo, lengua: o.lengua, tramo: ajustes.tramo, foco, items, palabras: o.palabras, fallosPermitidos: o.fallosPermitidos,
        semilla: semillaNueva(), vistos: o.modo === 'definicion' ? leerVistos(ID_AHORCADO) : [],
      }),
    });
    setFase('juego');
  }

  /* ── Lo que suena, lo que lee la voz y lo que dice el lector de pantalla (nunca la palabra antes de acabar) ── */
  const avisoRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!partida || fase !== 'juego') {
      // Fuera de la partida, la zona viva se vacía (sigue montada: así el primer aviso de la partida se dice)
      if (avisoRef.current) avisoRef.current.textContent = '';
      return;
    }
    const nuevos = eventosDesde(partida, visto.current);
    visto.current = partida.nEvento;
    if (nuevos.length === 0) return;
    const pistaTexto = partida.actual?.pistaTexto ?? null;
    const textos: string[] = [];
    for (const ev of nuevos) {
      const s = SONIDO[ev.tipo];
      if (s) efecto(s, ev.tipo === 'acierto' ? Math.min(6, (ev.cuantas ?? 1) - 1) * 2 : 0);
      const a = avisoDeEvento(ev, pistaTexto);
      let x = a.texto ? t(a.texto, a.vars) : '';
      const it = partida.actual?.entrada;
      if (ev.tipo === 'nueva' && it) {
        x += ` ${textoDePista(it)}`;
        if (decir) decir(textoDePista(it));
      }
      // La pista de quien escribió la palabra, al pedirla con «Pista», también se lee (nunca la palabra)
      if (ev.tipo === 'pistaTexto' && pistaTexto && decir) decir(pistaTexto);
      if ((ev.tipo === 'acertada' || ev.tipo === 'perdida') && partida.actual) x += ` ${t('La palabra era {p}.', { p: partida.actual.palabra })}`;
      if (ev.tipo === 'acertada') confeti.current?.({ particleCount: 90, spread: 80, origin: { y: 0.6 }, zIndex: 100000, disableForReducedMotion: true });
      if (x) textos.push(x);
    }
    if (avisoRef.current) avisoRef.current.textContent = textos.join(' ');
  }, [partida, fase]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Al acabar la partida (modo de la definición): lo visto no se repite pronto ── */
  const terminado = partida?.fase === 'fin';
  useEffect(() => {
    if (!terminado || !partida) return;
    guardarVistos(ID_AHORCADO, dadosDePartida(partida));
    apuntarDificiles(ID_AHORCADO, dificilesDePartida(partida));
  }, [terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  const on = useCallback((a: AccionAhorcado) => despachar(a), []);

  /* ── Teclado del ordenador ── */
  const estado = useRef({ partida, fase });
  useLayoutEffect(() => { estado.current = { partida, fase }; });
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const { partida: p, fase: f } = estado.current;
      if (f !== 'juego' || !p || p.fase !== 'juego' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.defaultPrevented) return;
      const objetivo = ev.target instanceof Element ? ev.target : null;
      // Con un campo de texto con el foco (Resolver, Escribe la palabra), las teclas son suyas
      if (objetivo?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (rootRef.current?.querySelector('[data-resolviendo]')) return;
      if (p.estado !== 'jugando') {
        if (ev.key === 'Enter' && !(objetivo instanceof HTMLButtonElement)) { ev.preventDefault(); despachar({ tipo: 'siguiente' }); }
        return;
      }
      const letra = letraDeTeclado(p.lengua, ev.key);
      if (letra) { ev.preventDefault(); despachar({ tipo: 'letra', tecla: letra }); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  /* ── Salir o volver al inicio en mitad de una partida: con un segundo toque ── */
  const enPartida = fase === 'juego' && !!partida && !terminado && (partida.jugadas > 0 || partida.fase === 'juego');
  const { aviso, setAviso, pedir } = useSegundoToque<'salir' | 'inicio'>(enPartida, que => {
    if (que === 'salir') onCloseRef.current();
    else setFase('inicio');
  });

  const alternarSilencio = () => {
    const si = !silencio;
    setSilencio(si);
    guardarSilencioJuegos(si);
  };

  const barra = (
    <div className="cu-barra" role="toolbar" aria-label={t('Controles del juego')}>
      {fase !== 'inicio' && (
        <Boton alSoltar className={`cu-ico${aviso === 'inicio' ? ' armada' : ''}`} aria-label={t('Volver al inicio del juego')} title={t('Volver al inicio del juego')} onPulsar={k => pedir('inicio', k)}><Home size={22} /></Boton>
      )}
      <Boton alSoltar className="cu-ico" aria-label={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} title={t(silencio ? 'Poner el sonido' : 'Quitar el sonido')} aria-pressed={!silencio} onPulsar={alternarSilencio}>
        {silencio ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </Boton>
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

  const marcador = partida && (
    <p className="ah-marcador">
      {partida.objetivo !== null
        ? <>
          <span className="ah-marca">{t('Palabra {n} de {m}', { n: Math.max(1, partida.numero), m: partida.objetivo })}</span>
          <span className="ah-marca">{t('Acertadas: {a}', { a: partida.acertadas })}</span>
        </>
        : partida.jugadas > 0 && <span className="ah-marca">{t('Acertadas: {a} de {n}', { a: partida.acertadas, n: partida.jugadas })}</span>}
    </p>
  );

  return (
    <div
      ref={rootRef}
      className={`cuerda ahorcado juego-abierto${reducirMov ? ' quieta' : ''}${ajustes.dislexia ? ' dislexia' : ''}`}
      role="dialog" aria-modal="true" aria-label={t('El ahorcado')} lang={langRaiz}
      data-fase={fase} data-orient={vertical ? 'v' : 'h'}
      onContextMenu={e => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }}
    >
      <I18nContext.Provider value={i18nJuego}>
      <canvas ref={lienzoRef} className="cu-confeti" aria-hidden="true" />
      {/* La zona viva del lector de pantalla, montada desde la portada: una que entra en la página ya con su texto no
          se anuncia, y la definición de la primera palabra no se decía */}
      <span ref={avisoRef} className="sr-only ah-aviso" role="status" aria-live="polite" />
      {fase !== 'juego' && <div className="cu-barra-fija">{barra}</div>}

      {fase === 'inicio' && (
        <div className="cu-inicio ah-inicio">
          <h1 className="cu-titulo ah-titulo">{t('El ahorcado')}</h1>
          <div className="ah-portada" aria-hidden="true">
            <span className="ah-portada-horca"><Horca trazos={7} inicial={7} /></span>
            <CasillasMuestra palabra={PALABRA_PORTADA[lengua]} />
          </div>
          <p className="ah-como">{t('Adivina la palabra letra a letra. Cada letra que no está añade un trazo a la horca; si se completa, la palabra se pierde. Si te atascas, pulsa «Pista».')}</p>
          <Boton alSoltar data-foco className="cu-jugar" onPulsar={() => setFase('ajustes')}>{t('¡A jugar!')}</Boton>
          <p className="cu-credito">Santi Pedra - AulaPro</p>
        </div>
      )}

      {fase === 'ajustes' && (
        <AjustesJuego
          def={def} ajustes={ajustes} onCambiar={setAjustes} clase={clase} tramoClase={tramoClase}
          primero={[CLAVE_MODO_AHORCADO, CLAVE_LENGUA_AHORCADO]} ocultar={modo === 'escrita' ? SOLO_EN_DEFINICION : undefined}
          onVolver={() => setFase('inicio')} textoVolver={t('Volver')} onEmpezar={empezar}
          dibujo={(clave, id) => clave === CLAVE_MODO_AHORCADO && <DibujoModo modo={id} />}
          extra={<p className="ah-teclas-aj">{t('Con el teclado del ordenador también se pueden escribir las letras. Intro, siguiente palabra; Escape, salir.')}</p>}
        />
      )}

      {fase === 'juego' && partida && (
        <div className="ah-juego" data-modo={partida.modo}>
          <header className="ah-cab">
            {marcador}
            {barra}
          </header>
          {partida.fase === 'escribir' && <EscribirPalabra lengua={partida.lengua} p={partida} on={on} />}
          {partida.fase === 'juego' && partida.actual && (
            <PanelAhorcado p={partida} vertical={vertical} minusculas={minusculas} idiomaRegla={idiomaRegla} decir={decir} on={on} />
          )}
          {partida.fase === 'fin' && (
            <Final
              p={partida} idiomaRegla={idiomaRegla} minusculas={minusculas}
              onOtraVez={() => { visto.current = 0; despachar({ tipo: 'reiniciar', semilla: semillaNueva() }); }}
              onAjustes={() => { setAviso(null); setFase('ajustes'); }}
            />
          )}
        </div>
      )}
      </I18nContext.Provider>
    </div>
  );
}

export default ElAhorcado;
