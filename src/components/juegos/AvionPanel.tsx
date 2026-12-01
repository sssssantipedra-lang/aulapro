/**
 * El cielo de un equipo en «El avión de las frases» (1-12-2026): arriba, la cabecera (nombre, estrellas, gotas de
 * combustible y el mapa del recorrido) y el billete; en medio, el cielo con los globos que se mecen con el viento y la
 * avioneta; abajo, la pancarta con lo colgado. La partida es `lib/juegos/avion.ts`: aquí solo se pinta y se recogen
 * los dedos.
 *
 * - **Dedos**: el dedo en cualquier punto del cielo guía el avión (vuela hacia él y coge lo que toca); tocar un globo
 *   hace que vaya a por él (solo coge ese). Cada cielo captura sus propios dedos (`setPointerCapture`) y manda el
 *   último que toca; un dedo del otro equipo nunca mueve este avión. Cara a cara, en el cielo girado las coordenadas
 *   se dan la vuelta.
 * - **Teclado** (en el juego): el globo elegido lleva un anillo; ir a por él es W o ↑.
 * - **Lector de pantalla**: cada globo es un botón («globo: plays») que, pulsado con el teclado, manda el avión a por él.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE } from 'react';
import { SkipForward, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  DESPEGA, PLANEA, RIZO, disposicion, enPancarta, fraseEscrita, ordenacionDesde, posicionGlobo,
  type EquipoAvion, type GloboAvion, type IndiceEquipo, type PartidaAvion,
} from '../../lib/juegos/avion';
import { textoRegla, type Texto3 } from '../../lib/juegos/bancos/ingles/avion-banco';
import type { Efecto } from '../../lib/juegos/efectos';
import { puntoEnZona } from '../../hooks/useArrastre';
import { Boton } from './Boton';
import { MarcaEquipo } from './DosEquipos';
import { Chispas, Sello } from './Efectos';
import { Avioneta, BilleteVista, EN, FondoCielo, Gotas, SenalVista } from './AvionPiezas';
import { COLOR_FUNCION, FORMA_FUNCION } from '../../lib/juegos/avionDibujos';
import type { PosePersonaje } from './Personaje';
import { ESPERA_CONFIRMAR } from './usoJuego';

/** Los colores de los globos (que no delatan si una palabra es trampa: salen al azar por su id). */
const COLORES_GLOBO = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6', '#2dd4bf'];
const colorDe = (id: string) => COLORES_GLOBO[[...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORES_GLOBO.length];
/** Si la frase va de colores (sus globos llevan una mancha de color). */
const hayColores = (e: EquipoAvion): boolean => Object.values(e.frase.senales ?? {}).some(x => x.tipo === 'color');
/** Lo que dura la animación de un globo que deja de estar libre (pop, reventar, irse). */
const ANIM_GLOBO = 650;

export interface PropsPanelAvion {
  i: IndiceEquipo;
  partida: PartidaAvion;
  girado: boolean;
  nombre: string;
  personaje: string;
  forma: 'ancho' | 'alto';
  reducirMov: boolean;
  colores: boolean;
  /** Durante la cuenta atrás: el billete y los globos, tapados. */
  oculto: boolean;
  pausa: boolean;
  solo: boolean;
  /** El idioma de la interfaz, para las reglas. */
  idioma: keyof Texto3;
  onCielo: (i: IndiceEquipo, w: number, h: number) => void;
  onApuntar: (i: IndiceEquipo, x: number, y: number) => void;
  onPerseguir: (i: IndiceEquipo, id: string) => void;
  onSaltar: (i: IndiceEquipo) => void;
  efecto: (e: Efecto) => void;
  /** Leer sola la frase al acabarla (solo con toda la clase: con dos equipos, una voz cortaría a la otra). */
  decir: ((texto: string) => void) | null;
  /** El altavoz de la pancarta (con voz inglesa y la casilla «Leer en voz alta»). */
  oir: ((texto: string) => void) | null;
}


export function PanelAvion(p: PropsPanelAvion) {
  const { t } = useI18n();
  const { partida, i } = p;
  const e = partida.equipos[i];
  const ahora = partida.ahora;
  const eso = partida.tramo.startsWith('e');
  const p12 = partida.tramo === 'p12';
  const cieloRef = useRef<HTMLDivElement>(null);

  /* ── El tamaño del cielo, para el reductor ── */
  const { onCielo } = p;
  useLayoutEffect(() => {
    const el = cieloRef.current;
    if (!el) return;
    const medir = () => onCielo(i, el.clientWidth, el.clientHeight);
    medir();
    if (typeof ResizeObserver !== 'function') return;
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [i, onCielo]);

  /* ── Los dedos: el último que toca manda ── */
  const dedo = useRef<{ id: number; x: number; y: number; libre: boolean } | null>(null);
  const activo = e.fase === 'vuela' && !p.pausa && !p.oculto && partida.estado === 'jugando';
  const local = (cx: number, cy: number) => {
    const el = cieloRef.current!;
    return puntoEnZona(el.getBoundingClientRect(), cx, cy, p.girado);
  };
  const alBajar = (ev: PE<HTMLDivElement>) => {
    if (!activo || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    ev.preventDefault();
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sin captura */ }
    const gid = (ev.target as Element).closest?.('[data-globo]')?.getAttribute('data-globo') ?? null;
    dedo.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, libre: !gid };
    if (gid) p.onPerseguir(i, gid);
    else { const q = local(ev.clientX, ev.clientY); p.onApuntar(i, q.x, q.y); }
  };
  const alMover = (ev: PE<HTMLDivElement>) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId || !activo) return;
    // Un toque en un globo que se arrastra pasa a pilotar
    if (!d.libre && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 22) d.libre = true;
    if (d.libre) { const q = local(ev.clientX, ev.clientY); p.onApuntar(i, q.x, q.y); }
  };
  const alSoltar = (ev: PE<HTMLDivElement>) => { if (dedo.current?.id === ev.pointerId) dedo.current = null; };
  useEffect(() => { if (!activo) dedo.current = null; }, [activo]);

  /* ── Lo que suena y se ve con cada cosa que pasa ── */
  const { efecto } = p;
  const ev = e.evento;
  const [destello, setDestello] = useState<{ n: number; x: number; y: number; tipo: 'pop' | 'revienta' } | null>(null);
  const [tiembla, setTiembla] = useState(0);
  useEffect(() => {
    if (!ev || p.oculto) return;
    const sonido: Partial<Record<typeof ev.tipo, Efecto>> = {
      nueva: 'fijar', pop: 'pop', dorada: 'campana', revienta: 'fallo', completa: 'acierto', rizo: 'punto', sinGasolina: 'nada', saltada: 'nada', listo: 'fin',
    };
    const s = sonido[ev.tipo];
    if (s && !(ev.tipo === 'listo' && !p.solo)) efecto(s);
    if (ev.tipo === 'pop' || ev.tipo === 'dorada' || ev.tipo === 'revienta') {
      const id = window.setTimeout(() => setDestello({ n: ev.n, x: e.avion.x, y: e.avion.y, tipo: ev.tipo === 'revienta' ? 'revienta' : 'pop' }), 0);
      return () => window.clearTimeout(id);
    }
  }, [ev?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ev?.tipo !== 'revienta' || p.reducirMov || eso) return;
    const id1 = window.setTimeout(() => setTiembla(ev.n), 0);
    const id2 = window.setTimeout(() => setTiembla(0), 420);
    return () => { window.clearTimeout(id1); window.clearTimeout(id2); };
  }, [ev?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Con toda la clase y voz, la frase entera se lee al acabarla (con dos equipos se pisarían las voces)
  const { decir } = p;
  useEffect(() => {
    if (!decir || !ev || (ev.tipo !== 'rizo' && ev.tipo !== 'sinGasolina')) return;
    const fichas = ordenacionDesde(e.frase, e.pancarta.map(x => x.palabra));
    decir(fraseEscrita(fichas.map(x => x.palabra), e.frase.billete.marca));
  }, [ev?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Saltar esta frase»: con dos toques ── */
  const [armado, setArmado] = useState(false);
  useEffect(() => {
    if (!armado) return;
    const id = window.setTimeout(() => setArmado(false), ESPERA_CONFIRMAR);
    return () => window.clearTimeout(id);
  }, [armado]);

  /* ── Dónde está cada globo ── */
  const disp = useMemo(() => disposicion(e.globos, partida.tramo, e.cielo, partida.viento), [e.globos, partida.tramo, e.cielo, partida.viento]);
  const tamAvion = Math.max(58, Math.min(160, e.cielo.h * (p12 ? 0.25 : 0.21)));
  const recorrido = partida.recorrido;
  const dtFase = ahora - (e.finFase - (e.fase === 'rizo' ? RIZO : e.fase === 'planea' ? PLANEA : e.fase === 'despega' ? DESPEGA : 0));

  const avion = e.avion;
  const mareado = avion.mareo > ahora;
  // La inclinación: hacia donde va
  let inclina = 0;
  if (avion.ruta && avion.movio && !mareado) {
    let tx = avion.x, ty = avion.y;
    if (avion.ruta.tipo === 'punto') { tx = avion.ruta.x; ty = avion.ruta.y; } else {
      const routeId = avion.ruta.id;
      const g = e.globos.find(x => x.id === routeId);
      if (g && disp.sitios[g.id]) { const c = posicionGlobo(disp.sitios[g.id], e.cielo, ahora, disp.amplitud, partida.quieto); tx = c.x; ty = c.y; }
    }
    inclina = Math.max(-24, Math.min(24, (Math.atan2(ty - avion.y, Math.abs(tx - avion.x) + 1) * 180) / Math.PI));
  }
  const estrellasFrase = e.resultados[e.resultados.length - 1]?.estrellas ?? 0;
  const pose: PosePersonaje = e.fase === 'planea' ? 'triste' : e.fase === 'listo' || (e.fase === 'rizo' && estrellasFrase >= 3) ? 'celebra' : 'quieto';
  const fasePlano = mareado ? 'mareo' : e.fase;

  /* ── La pancarta ── */
  const fantasma = e.fase === 'planea';
  const fichasFin = fantasma || e.fase === 'rizo' ? ordenacionDesde(e.frase, e.pancarta.map(x => x.palabra)) : null;
  const pancarta = fichasFin ?? e.pancarta;
  const marca = e.frase.billete.marca;
  const ultima = e.pancarta[e.pancarta.length - 1]?.palabra ?? null;

  /* ── El porqué ── */
  const acabada = partida.estado === 'fin';
  const pq = e.porque && !p.oculto && !acabada ? e.porque : null;
  const regla = pq ? textoRegla(pq.regla, p.idioma, { w: pq.palabra, bien: pq.bien, ej: pq.ej }) : '';
  // A la altura del avión, sin salirse del cielo (la tarjeta mide como mucho el 86 % o 520 px)
  const anchoPq = Math.min(e.cielo.w * 0.86, 520);
  const pqX = Math.max(anchoPq / 2 + 6, Math.min(e.cielo.w - anchoPq / 2 - 6, avion.x));
  // Y junto al avión (donde reventó el globo): debajo si está arriba y encima si está abajo
  const separa = Math.max(34, e.cielo.h * 0.09);
  const pqV: CSSProperties = avion.y < e.cielo.h * 0.45
    ? { top: Math.min(avion.y + separa, e.cielo.h * 0.6) }
    : { bottom: Math.min(e.cielo.h - avion.y + separa, e.cielo.h * 0.6), top: 'auto' };

  const queda = partida.recorrido > 0 ? partida.recorrido : null;
  const ayudaViva = e.ayuda && ahora >= e.ayuda.desde && ahora <= e.ayuda.hasta ? new Set(e.ayuda.ids) : null;

  return (
    <div className={`av-panel${eso ? ' eso' : ''}${p12 ? ' p12' : ''}${p.colores ? ' con-colores' : ''}`} data-equipo={i} data-frase={e.frase.id} data-fase={e.fase}>
      {/* ── Cabecera ── */}
      <div className="av-cab">
        {!p.solo && <span className="av-nombre"><MarcaEquipo equipo={i} />{p.nombre}</span>}
        <span className="av-estrellas" aria-label={t('{n} estrellas', { n: e.estrellas })}><b aria-hidden="true">★</b>{e.estrellas}</span>
        <Gotas n={Math.max(0, e.gotas)} max={p12 ? 4 : 3} />
        <span className="av-mapa" aria-label={queda ? t('Frase {n} de {m}', { n: Math.min(e.k + 1, queda), m: queda }) : t('Frase {n}', { n: e.k + 1 })}>
          {queda
            ? Array.from({ length: recorrido }, (_, k) => {
              const r = e.resultados.find(x => x.k === k);
              return <i key={k} className={r ? (r.estrellas > 0 ? 'hecha' : 'cero') : k === e.k ? 'ahora' : ''} aria-hidden="true" />;
            })
            : <span className="av-mapa-n" aria-hidden="true">{t('Frase {n}', { n: e.k + 1 })}</span>}
        </span>
        {e.fase === 'vuela' && (
          <Boton
            alSoltar className={`av-saltar${armado ? ' armada' : ''}`} aria-label={t('Saltar esta frase')} title={t('Saltar esta frase (dos toques)')}
            onPulsar={teclado => { if (armado || teclado) { setArmado(false); p.onSaltar(i); } else setArmado(true); }}
          >
            <SkipForward size={18} aria-hidden="true" />{armado && <span>{t('¿Saltar?')}</span>}
          </Boton>
        )}
      </div>

      {/* ── El billete ── */}
      <BilleteVista b={e.frase.billete} oculto={p.oculto} />

      {/* ── El cielo ── */}
      <div
        ref={cieloRef} className={`av-cielo${tiembla ? ' jg-tiembla' : ''}${activo ? '' : ' quieto'}`}
        onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} onLostPointerCapture={alSoltar}
      >
        <FondoCielo forma={p.forma} eso={eso} />
        {!p.oculto && e.globos.map(g => (
          <GloboVista
            key={g.id} g={g} e={e} disp={disp} ahora={ahora} quieto={partida.quieto}
            despega={e.fase === 'despega'} ayuda={!!ayudaViva?.has(g.id)} cursor={e.cursor === g.id && e.fase === 'vuela'}
            activo={activo} onPerseguir={() => p.onPerseguir(i, g.id)}
          />
        ))}
        {destello && !p.reducirMov && (
          <span key={destello.n} className={`av-destello ${destello.tipo}`} style={{ left: destello.x, top: destello.y }} aria-hidden="true">
            {destello.tipo === 'pop' ? <Chispas n={10} alcance={60} /> : <span className="av-estallido" />}
          </span>
        )}

        {/* La avioneta */}
        <span
          className={`av-avion f-${fasePlano}${avion.mira < 0 ? ' izq' : ''}`}
          style={{
            '--av-w': `${tamAvion}px`, transform: `translate(${e.fase === 'listo' ? e.cielo.w * 0.5 : avion.x}px, ${e.fase === 'listo' ? e.cielo.h * 0.88 : avion.y}px)`,
          } as CSSProperties}
        >
          <span className="av-avion-in" style={{ '--av-incl': `${avion.mira < 0 ? -inclina : inclina}deg` } as CSSProperties}>
            <Avioneta equipo={i} personaje={p.personaje} pose={pose} reducir={p.reducirMov} />
            {ultima && e.fase === 'vuela' && (
              <span className="av-cola" lang={EN}>{enPancarta(ultima, e.pancarta.length - 1)}</span>
            )}
          </span>
        </span>

        {/* El porqué, en el sitio (arriba, a la altura del avión) */}
        {pq && (
          <div key={`${pq.desde}`} className={`av-porque ${pq.tipo}`} style={{ left: pqX, maxWidth: anchoPq, ...(pq.tipo === 'fallo' ? pqV : {}) }} role="note">
            {pq.tipo === 'fallo'
              ? <span className="av-pq-w"><s lang={EN}>{pq.palabra}</s>{pq.bien && <> <span aria-hidden="true">→</span> <b lang={EN}>{pq.bien}</b></>}</span>
              : <span className="av-pq-w"><b lang={EN}>{pq.palabra}</b> <span aria-hidden="true">✓</span></span>}
            <span className="av-pq-regla">{regla}</span>
          </div>
        )}

        {/* El vuelo final y la remontada (esta no se anuncia) */}
        {e.doble && e.fase === 'despega' && !p.oculto && !acabada && (
          <div className="av-aviso oro"><span>{t('¡Vuelo final!')}</span><small>{t('Esta frase vale doble')}</small></div>
        )}
        {e.fase === 'listo' && !acabada && (
          <div className="av-aviso honor">
            <span>{t('¡Recorrido terminado!')}</span>
            <small>{t('{n} estrellas', { n: e.estrellas })}</small>
          </div>
        )}
        {e.fase === 'rizo' && !p.reducirMov && dtFase < RIZO * 0.75 && estrellasFrase > 0 && (
          <Sello className="av-sello" color={estrellasFrase >= 3 ? '#15803d' : '#b45309'}>{'★'.repeat(Math.min(estrellasFrase, 8))}</Sello>
        )}
        {e.fase === 'rizo' && p.reducirMov && estrellasFrase > 0 && (
          <span className="av-sello quieto" aria-hidden="true">{'★'.repeat(Math.min(estrellasFrase, 8))}</span>
        )}
      </div>

      {/* ── La pancarta ── */}
      <div className={`av-pancarta${e.fase === 'rizo' ? ' entera' : ''}${fantasma ? ' fantasma' : ''}`} lang={EN}>
        {pancarta.length === 0 && <span className="av-pancarta-vacia">{t('Coged los globos en el orden de la frase')}</span>}
        {pancarta.map((f, k) => {
          const colgada = k < e.pancarta.length;
          const c = p.colores ? COLOR_FUNCION[f.funcion] : null;
          return (
            <span key={k} className={`av-ficha jg-contenido${colgada ? '' : ' falta'}${k === e.pancarta.length - 1 && e.fase === 'vuela' ? ' nueva' : ''}`} style={c ? { '--f-c': c } as CSSProperties : undefined}>
              {c && <i className="av-ficha-forma" aria-hidden="true">{FORMA_FUNCION[f.funcion]}</i>}
              {enPancarta(f.palabra, k)}
            </span>
          );
        })}
        {(e.fase === 'rizo' || fantasma) && marca && <span className="av-ficha punto">{marca}</span>}
        {p.oir && pancarta.length > 0 && (
          <Boton
            alSoltar className="av-oir" aria-label={t('Leer en voz alta')} title={t('Leer en voz alta')}
            onPulsar={() => p.oir?.(fraseEscrita(pancarta.map(x => x.palabra), e.fase === 'rizo' || fantasma ? marca : ''))}
          ><Volume2 size={20} aria-hidden="true" /></Boton>
        )}
      </div>
    </div>
  );
}

/* ── Un globo ── */

function GloboVista({ g, e, disp, ahora, quieto, despega, ayuda, cursor, activo, onPerseguir }: {
  g: GloboAvion; e: EquipoAvion; disp: ReturnType<typeof disposicion>; ahora: number; quieto: boolean;
  despega: boolean; ayuda: boolean; cursor: boolean; activo: boolean; onPerseguir: () => void;
}) {
  const s = disp.sitios[g.id];
  if (!s) return null;
  const libre = g.estado === 'libre';
  const dt = ahora - g.desde;
  // Lo que acaba de dejar de estar libre se ve un momento (pop, reventar, irse); el del punto, solo cuando sale
  if (!libre && g.estado !== 'huye' && dt > ANIM_GLOBO) return null;
  if (g.estado === 'fuera' && g.tipo === 'punto') return null;
  // Donde estaba al cambiar (lo que se va no sigue al viento)
  const c = posicionGlobo(s, e.cielo, libre ? ahora : g.desde, disp.amplitud, quieto);
  const senal = e.frase.senales?.[g.palabra];
  const clase = [
    'av-globo', g.tipo, g.estado, libre && dt < 500 && g.tipo === 'punto' ? 'aparece' : '',
    despega ? 'infla' : '', ayuda ? 'brilla' : '', cursor ? 'cursor' : '', senal ? 'con-senal' : '',
    g.estado === 'libre' && dt < 400 && dt > 0 && !despega && g.tipo !== 'punto' ? 'vuelve' : '',
  ].filter(Boolean).join(' ');
  const estilo = {
    width: s.bw, height: s.bh, fontSize: s.letra, '--g-h': `${s.bh}px`,
    transform: `translate(${c.x - s.bw / 2}px, ${c.y - s.bh / 2}px)`,
    // Con colores en juego («the frog is green»), los globos van en gris claro: el color del globo no debe parecer la respuesta
    '--g-c': g.tipo === 'dorada' ? '#fbbf24' : g.tipo === 'punto' ? '#ffffff' : hayColores(e) ? '#e2e8f0' : colorDe(e.frase.id + g.palabra),
    '--g-dt': `${Math.max(0, dt)}ms`,
  } as CSSProperties;
  return (
    <button
      type="button" className={clase} style={estilo} data-globo={libre ? g.id : undefined}
      tabIndex={libre && activo ? 0 : -1} disabled={!libre}
      aria-label={g.tipo === 'punto' ? (g.palabra === '?' ? 'globo: ?' : 'globo: .') : `globo: ${g.palabra}`} lang={EN}
      onClick={ev => { if (ev.detail === 0 && libre && activo) onPerseguir(); }}
    >
      <span className="av-globo-cuerpo">
        {senal && <SenalVista s={senal} />}
        <span className="av-globo-w jg-contenido">{g.tipo === 'punto' && g.palabra === '.' ? '•' : g.palabra}</span>
        {g.estado === 'tachado' && <span className="av-tacha" aria-hidden="true" />}
      </span>
      <span className="av-globo-hilo" aria-hidden="true" />
    </button>
  );
}
