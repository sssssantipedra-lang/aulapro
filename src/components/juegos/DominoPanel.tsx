/**
 * La mitad de un equipo en «Efecto dominó» (components/juegos/EfectoDomino.tsx): la pregunta, el reloj de arena, la
 * mesa con sus huecos (en una fila o, si la mitad es estrecha, en dos en zigzag) y la campana al final, el personaje,
 * la franja de las frases y las pistas, y la bandeja con las fichas tumbadas.
 *
 * - **Colocar**: arrastrar una ficha a un hueco (si está ocupado, se intercambian; arrastrarla a la bandeja la quita) o
 *   tocar una ficha y tocar el hueco (tocarla dos veces la pone en el primer hueco libre, o la devuelve si estaba en la
 *   mesa). Cada ficha atiende a su propio dedo (`useArrastre`, con `setPointerCapture`): un dedo del otro equipo nunca
 *   la mueve, y varios dedos del mismo equipo pueden mover fichas distintas a la vez.
 * - **El empujón** se ve: el personaje salta, las fichas caen una a una con su nota y, entre una y otra, la frase que
 *   las une; la mal puesta se tambalea y se queda en pie (o, si era una intrusa, sale despedida); la dorada brilla.
 * - Con «reducir movimiento», sin caídas: las fichas se oscurecen en orden con una marca ✓ y la mal puesta lleva una
 *   onda.
 * - «¡Empuja!» va abajo, entre la mesa y la bandeja (al alcance de un niño en una pantalla digital), y tocar al
 *   personaje con la mesa llena también empuja. En el desempate, la mesa de quien acaba queda boca abajo hasta que acabe
 *   el otro (los dos tienen la misma cadena).
 */
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Hand, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  caidasAhora, doradaVale, esIntrusa, fechaEnTexto, huecoDe, movible, puedeEmpujar, puedeTocar, rondaActual, siglo, tambaleando, textoFicha, textoPista,
  type AccionDomino, type IndiceEquipo, type MesaDomino, type PartidaDomino,
} from '../../lib/juegos/domino';
import { langDe } from '../../lib/juegos/lenguaContenido';
import type { Efecto } from '../../lib/juegos/efectos';
import { useArrastre, type PuntoArrastre } from '../../hooks/useArrastre';
import { Boton } from './Boton';
import { Campana, DibujoPaso, RelojArena } from './DominoPiezas';
import { Chispas, Sello } from './Efectos';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';
import { HUECO_DOMINO, colocacion } from '../../lib/juegos/dominoDibujos';

/** La bandeja: cuántas filas y fichas por fila para que las fichas tumbadas sean lo más grandes posible. */
function repartoBandeja(t: number, ancho: number, alto: number): { filas: number; porFila: number } {
  let mejor = { filas: 1, porFila: Math.max(1, t), nota: -1 };
  for (const filas of [1, 2, 3]) {
    const porFila = Math.max(1, Math.ceil(t / filas));
    const w = (ancho - (porFila - 1) * 8) / porFila, h = (alto - (filas - 1) * 8) / filas;
    const nota = Math.min(w / 1.8, h);
    if (nota > mejor.nota) mejor = { filas, porFila, nota };
  }
  return mejor;
}

/**
 * La mesa en una fila o en dos (en zigzag): la que deja las fichas más anchas. Con dos, la ficha es más baja (la mitad
 * de la mesa), pero cada columna es casi el doble de ancha: en ESO, la letra de las placas se lee desde el fondo.
 */
function filasDeMesa(n: number, w: number, h: number, eso: boolean): 1 | 2 {
  if (n <= 4 || w <= 0 || h <= 0) return 1;
  const mesaH = Math.max(0, h - 56) * 1.7 / 2.7;
  const una = Math.min(0.88 * w / (n + 1.4), 0.94 * mesaH / 1.7);
  const cols = Math.ceil(n / 2);
  const dos = Math.min(0.88 * w / (cols + 0.7), 0.94 * (mesaH / 2 - 8) / (eso ? 1.15 : 1.35));
  return dos > una * 1.2 ? 2 : 1;
}

/** El tamaño de un elemento, al cambiar. */
function useTam(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [tam, setTam] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const obs = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      setTam(v => (Math.abs(v.w - w) < 1 && Math.abs(v.h - h) < 1 ? v : { w, h }));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return tam;
}

/** El punto del dedo en la pantalla, a partir del punto en la zona (que sigue a lo que ve el equipo). */
function aCliente(zona: HTMLElement, p: PuntoArrastre, girada: boolean): { x: number; y: number } {
  const r = zona.getBoundingClientRect();
  const fx = girada ? 1 - p.fx : p.fx, fy = girada ? 1 - p.fy : p.fy;
  return { x: r.left + fx * r.width, y: r.top + fy * r.height };
}

export interface PropsPanelDomino {
  equipo: IndiceEquipo;
  partida: PartidaDomino;
  girada: boolean;
  personaje: string;
  nombre: string;
  reducirMov: boolean;
  /** En pausa o detrás de un cartel: sin toques. */
  quieta: boolean;
  /** La cuenta atrás: sin el contenido a la vista. */
  oculta: boolean;
  /** La ficha elegida (tocar y tocar el hueco; también la del teclado). */
  sel: number | null;
  onSel: (i: IndiceEquipo, f: number | null) => void;
  onAccion: (a: AccionDomino) => void;
  efecto: (e: Efecto) => void;
  /** Una nota de la escala (las fichas que caen). */
  nota: (k: number) => void;
  /** Leer en voz alta (si está encendido y hay voz). */
  decir: ((texto: string) => void) | null;
  /** La tecla de empujar del equipo («W» o «↑»), para el lector de pantalla. */
  teclaEmpujar: string;
}

function PanelDominoSinMemo(p: PropsPanelDomino) {
  const { t } = useI18n();
  const { partida, equipo: i } = p;
  const e = partida.equipos[i];
  const m = e.mesa;
  const c = m.cadena;
  const n = c.pasos.length;
  const eso = partida.tramo.startsWith('e');
  const p12 = partida.tramo === 'p12';
  const lang = langDe(c.lengua);
  const ronda = rondaActual(partida);
  const ahora = partida.ahora;
  const cayendo = m.estado === 'cayendo' && !!m.cascada;
  const caidas = caidasAhora(m, ahora);
  const tambalea = tambaleando(m, ahora);
  const cas = m.cascada;
  const tocar = puedeTocar(partida, i) && !p.quieta;
  const listo = puedeEmpujar(partida, i) && !p.quieta;
  const hecha = m.estado === 'hecha';
  const agotada = m.estado === 'agotada';
  const otro = partida.equipos[i === 0 ? 1 : 0].mesa;
  const otroAcabo = !partida.solo && (otro.estado === 'hecha' || otro.estado === 'agotada');

  /* ── Medidas: la mesa en una fila o en dos; la bandeja, en las filas que dejen las fichas más grandes ── */
  const escena = useRef<HTMLDivElement>(null);
  const bandejaRef = useRef<HTMLDivElement>(null);
  const tamEscena = useTam(escena);
  const tamBandeja = useTam(bandejaRef);
  const filas = filasDeMesa(n, tamEscena.w, tamEscena.h, eso);
  const col = colocacion(n, filas);
  // La columna del personaje y la de la campana, más estrechas que las de las fichas
  const plantilla = filas === 1
    ? `minmax(0, .7fr) repeat(${n}, minmax(0, 1fr)) minmax(0, .7fr)`
    : `minmax(0, .7fr) repeat(${col.columnas - 1}, minmax(0, 1fr))`;
  const enBandeja = m.bandeja.length;
  const reparto = repartoBandeja(Math.max(1, enBandeja), tamBandeja.w || 300, tamBandeja.h || 100);
  // El personaje, más o menos de la altura de una ficha de pie
  const altoPj = Math.round(Math.max(36, Math.min(170, (tamEscena.h * 0.6 / filas) * 0.62)));

  /* ── Sonidos: cada ficha que cae, su nota; la que se tambalea, el golpe; la cadena completa, la campana ── */
  const ultimaCaida = useRef(caidas);
  const efecto = p.efecto, nota = p.nota;
  useEffect(() => {
    if (caidas > ultimaCaida.current && cas) {
      nota(caidas - 1);
      if (caidas - 1 === ronda.dorada && !esIntrusa(m, m.huecos[ronda.dorada] ?? 0) && doradaVale(m, caidas, ronda.dorada)) window.setTimeout(() => efecto('punto'), 120);
      if (caidas === n) window.setTimeout(() => efecto('campana'), 200);
    }
    ultimaCaida.current = caidas;
  }, [caidas]); // eslint-disable-line react-hooks/exhaustive-deps
  const yaTambalea = useRef(false);
  useEffect(() => {
    if (tambalea && !yaTambalea.current) { efecto(cas?.intrusa ? 'escupir' : 'fallo'); }
    yaTambalea.current = tambalea;
  }, [tambalea]); // eslint-disable-line react-hooks/exhaustive-deps
  const ev = e.evento;
  const sonado = useRef(ev?.n ?? 0);
  // El saltito del empujón: mientras cae la cadena que acaba de empujar
  const salto = ev?.tipo === 'empuja' || ev?.tipo === 'final' ? ev.n : 0;
  useEffect(() => {
    if (!ev || ev.n <= sonado.current) return;
    sonado.current = ev.n;
    if (ev.tipo === 'coloca') efecto('fijar');
    else if (ev.tipo === 'quita') efecto('pop');
    else if (ev.tipo === 'empuja' || ev.tipo === 'final') efecto('tambor');
    else if (ev.tipo === 'agotada') efecto('nada');
    else if (ev.tipo === 'tope') efecto('silbato');
  }, [ev, efecto]);

  /* ── La voz: la pista nueva y, en 1.º y 2.º, la pregunta con su altavoz ── */
  const generica = t(c.pasos.some(x => x.fecha !== undefined) ? 'Busca lo más antiguo de todo' : 'Busca el principio: lo que pasa antes que todo lo demás');
  const pista = m.pista;
  const textoDeLaPista = pista ? textoPista(c, pista.hueco, pista.intrusa, generica) : '';
  const decir = p.decir;
  useEffect(() => { if (pista && decir) decir(textoDeLaPista); }, [pista?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Tocar y arrastrar ── */
  const { sel, onSel, onAccion } = p;
  const tap = useCallback((f: number) => {
    if (!tocar) return;
    const donde = huecoDe(m, f);
    if (donde === null) return;
    if (donde === -1) {
      if (sel === f) { onAccion({ tipo: 'colocarPrimero', equipo: i, ficha: f }); onSel(i, null); } else onSel(i, f);
      return;
    }
    if (!movible(m, donde)) return;
    if (sel !== null && sel !== f) { onAccion({ tipo: 'colocar', equipo: i, ficha: sel, hueco: donde }); onSel(i, null); }
    else if (sel === f) { onAccion({ tipo: 'quitar', equipo: i, ficha: f }); onSel(i, null); }
    else onSel(i, f);
  }, [tocar, m, sel, onAccion, onSel, i]);
  const tapHueco = (k: number) => {
    if (!tocar || sel === null) return;
    onAccion({ tipo: 'colocar', equipo: i, ficha: sel, hueco: k });
    onSel(i, null);
  };
  const tapBandeja = () => {
    if (!tocar || sel === null) return;
    if ((huecoDe(m, sel) ?? -1) >= 0) onAccion({ tipo: 'quitar', equipo: i, ficha: sel });
    onSel(i, null);
  };

  const [mano, setMano] = useState<Record<number, { x: number; y: number; movida: boolean; x0: number; y0: number }>>({});
  const destino = (pt: PuntoArrastre): number | 'bandeja' | null => {
    const z = escena.current;
    if (!z) return null;
    const { x, y } = aCliente(z, pt, p.girada);
    const b = bandejaRef.current?.getBoundingClientRect();
    if (b && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return 'bandeja';
    let mejor: number | null = null, dist = Infinity;
    z.querySelectorAll<HTMLElement>('[data-hueco]').forEach(el => {
      const k = Number(el.dataset.hueco);
      if (!movible(m, k)) return;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d < dist && d < Math.max(r.width, r.height) * 0.9) { dist = d; mejor = k; }
    });
    return mejor;
  };
  const { asas, arrastrando } = useArrastre<number>({
    zona: escena, girada: p.girada, activo: tocar,
    alEmpezar: (f, pt) => {
      const donde = huecoDe(m, f);
      if (donde === null || (donde >= 0 && !movible(m, donde))) return false;
      setMano(v => ({ ...v, [f]: { x: pt.x, y: pt.y, x0: pt.x, y0: pt.y, movida: false } }));
    },
    alMover: (f, pt) => setMano(v => {
      const a = v[f];
      if (!a) return v;
      return { ...v, [f]: { ...a, x: pt.x, y: pt.y, movida: a.movida || Math.hypot(pt.x - a.x0, pt.y - a.y0) > 10 } };
    }),
    alSoltar: (f, pt, cancelado) => {
      const a = mano[f];
      setMano(v => { const x = { ...v }; delete x[f]; return x; });
      if (cancelado) return;
      const movida = a?.movida || (a ? Math.hypot(pt.x - a.x0, pt.y - a.y0) > 10 : false);
      if (!movida) { tap(f); return; }
      const d = destino(pt);
      if (d === 'bandeja') { if ((huecoDe(m, f) ?? -1) >= 0) onAccion({ tipo: 'quitar', equipo: i, ficha: f }); }
      else if (d !== null) onAccion({ tipo: 'colocar', equipo: i, ficha: f, hueco: d });
      if (sel === f) onSel(i, null);
    },
  });

  /* ── El personaje: junto a la última ficha caída, corre con la cadena, triste donde se para, celebra en la campana ── */
  // Triste 1 s donde se para (en el tiempo de juego: con la pausa, también se para)
  const triste = !!ev && (ev.tipo === 'roto' || ev.tipo === 'intrusa' || ev.tipo === 'agotada') && ahora - ev.en < 1000;
  const pose: PosePersonaje = hecha ? 'celebra' : tambalea || triste || agotada ? 'triste' : cayendo ? 'carrera' : 'quieto';
  const posPj = hecha ? n : Math.min(n - 1, cayendo ? Math.max(0, caidas - 1) : m.caidas);
  const lugarPj = posPj >= n ? col.meta : m.caidas === 0 && !cayendo ? { fila: 1, col: 1 } : col.hueco(posPj);
  const vueltaPj = posPj < n && posPj >= 0 && col.hueco(posPj).vuelta;

  /* ── La franja: la frase que une las dos últimas fichas caídas, la pista tras un fallo o el aviso ── */
  let franja: { texto: string; clase: string; contenido: boolean } | null = null;
  if (cayendo && cas?.final && caidas < 2 && !tambalea) franja = { texto: t('Se acabó la arena: ¡empujón final!'), clase: 'mal', contenido: false };
  else if (cayendo && caidas >= 2 && !tambalea) franja = { texto: c.uniones[caidas - 2], clase: 'union', contenido: true };
  else if (tambalea && cas?.para !== null && cas) {
    franja = cas.intrusa
      ? { texto: t('¡No es de esta cadena!'), clase: 'mal', contenido: false }
      : { texto: t('¡La cadena se para aquí!'), clase: 'mal', contenido: false };
  } else if (hecha) franja = { texto: t('¡Cadena completa!'), clase: 'bien', contenido: false };
  else if (agotada) franja = { texto: t('¡Se acabó la arena!'), clase: 'mal', contenido: false };
  else if (pista && textoDeLaPista) franja = { texto: textoDeLaPista, clase: pista.intrusa !== null ? 'intrusa' : 'pista', contenido: true };
  else if (m.empujones === 0 && !llenaMesa(m)) franja = { texto: t(p12 ? 'Toca una ficha y después su hueco' : 'Ordena las fichas y empuja'), clase: 'ayuda', contenido: false };

  const arenaS = Math.ceil(m.arena / 1000);
  const frac = m.arena / m.arenaTotal;
  const doradaCaida = doradaVale(m, caidas, ronda.dorada) && m.huecos[ronda.dorada] === ronda.dorada;
  const fallaPara = tambalea && cas ? cas.para : null;
  // En el desempate los dos tienen la misma cadena: la de quien acaba se tapa hasta que acabe el otro
  const tapada = ronda.desempate && hecha && !partida.solo && !otroAcabo;
  const empuja = () => { onAccion({ tipo: 'empujar', equipo: i }); onSel(i, null); };
  const botonEmpuja = (
    <Boton
      className={`do-empuja${listo ? ' listo jg-latido' : ''}`} disabled={!listo}
      aria-label={t('Empujar la cadena (tecla {tecla})', { tecla: p.teclaEmpujar })}
      onPulsar={empuja}
    >
      <Hand size={22} aria-hidden="true" />{t('¡Empuja!')}
    </Boton>
  );

  return (
    <div
      className={`do-panel e${i}${eso ? ' eso' : ''}${p12 ? ' p12' : ''}${hecha ? ' hecha' : ''}${agotada ? ' agotada' : ''}${p.oculta ? ' oculta' : ''}${tapada ? ' tapada' : ''}`}
      style={{ '--cols': col.columnas, '--filas': filas, '--pf': reparto.porFila, '--fb': reparto.filas, '--do-pj': `${altoPj}px` } as CSSProperties}
    >
      <div className="do-cab">
        <span className="do-equipo">{p.nombre}</span>
        <span className="do-total" aria-label={t('{n} estrellas', { n: e.total })}><span aria-hidden="true">★</span>{e.total}</span>
        <span className={`do-reloj${m.tope && !hecha && !agotada ? ' tope' : ''}`} aria-label={t('Quedan {s} segundos', { s: arenaS })}>
          <RelojArena frac={frac} bajo={frac < 0.2 || (m.tope && !hecha)} quieto={p.reducirMov || cayendo || p.quieta} />
          {p.reducirMov && <span className="do-barra-arena" aria-hidden="true"><span style={{ width: `${frac * 100}%` }} /></span>}
          <b>{arenaS}</b>
        </span>
      </div>

      <p className="do-pregunta jg-contenido" lang={lang}>
        {ronda.gran && <span className="do-gran-insignia">{t('Gran cadena ×2')}</span>}
        {m.tope && otroAcabo && !hecha && !agotada && <span className="do-tope" role="note">{t('El otro equipo ha terminado: quedan {s} s', { s: arenaS })}</span>}
        <span className="do-pregunta-t">{c.pregunta}</span>
        {p.decir && (
          <Boton className="cu-ico do-voz" aria-label={t('Leer en voz alta')} onPulsar={() => p.decir?.(c.pregunta)}><Volume2 size={18} /></Boton>
        )}
      </p>

      <div ref={escena} className={`do-escena${filas === 1 ? ' una-fila' : ''}${fallaPara !== null && !p.reducirMov ? ' jg-tiembla' : ''}`}>
        <Fondo eso={eso} forma={tamEscena.w >= tamEscena.h ? 'ancho' : 'alto'} />
        <ol className="do-mesa" data-filas={filas} aria-label={t('La mesa')} style={{ '--filas': filas, '--do-k': filas === 1 ? 1.7 : eso ? 1.15 : 1.35, '--plantilla': plantilla } as CSSProperties}>
          {m.huecos.map((f, k) => {
            const lugar = col.hueco(k);
            const fija = k < m.fijas;
            const caida = k < caidas;
            const cae = !!cas && k >= cas.desde && k < caidas;
            const esLaQueFalla = fallaPara === k;
            const dorada = k === ronda.dorada && caida && doradaCaida;
            const paso = f !== null && f < n ? c.pasos[f] : null;
            const texto = f !== null ? (tapada ? '' : textoFicha(c, f)) : '';
            const etiqueta = f === null
              ? t('Hueco {k} de {n}, vacío', { k: k + 1, n })
              : t('Hueco {k} de {n}: {ficha}', { k: k + 1, n, ficha: texto }) + (caida ? `, ${t('caída')}` : '') + (fija ? `, ${t('aquí empieza')}` : '');
            const busca = !!pista && pista.nivel === 2 && f === pista.hueco && !caida;
            return (
              <li
                key={k} data-hueco={k} className={`do-hueco${lugar.vuelta ? ' vuelta' : ''}${f === null ? ' vacio' : ''}${k === n - 1 ? ' ultimo' : ''}`}
                style={{ gridRow: lugar.fila, gridColumn: lugar.col } as CSSProperties}
              >
                {f === null ? (
                  <Boton className={`do-vacio${sel !== null && tocar ? ' espera' : ''}`} aria-label={etiqueta} disabled={!tocar || sel === null} onPulsar={() => tapHueco(k)}>
                    <span aria-hidden="true">{k + 1}</span>
                  </Boton>
                ) : (
                  <button
                    type="button" aria-label={etiqueta} aria-pressed={sel === f}
                    className={[
                      'do-ficha', eso ? 'eso' : '', paso?.imagen && !eso && !tapada ? 'con-dibujo' : 'texto', fija ? 'fija' : '', tapada ? 'boca-abajo' : '',
                      caida ? 'caida' : '', cae ? 'cae' : '', esLaQueFalla ? (cas?.intrusa ? 'despedida' : 'tambalea') : '',
                      dorada ? 'oro' : '', sel === f ? 'sel' : '', busca ? 'busca' : '', arrastrando(String(f)) ? 'en-mano' : '',
                      esIntrusa(m, f) ? 'intrusa' : '',
                    ].filter(Boolean).join(' ')}
                    style={{ '--h': (f * 47 + k * 13) % 360 } as CSSProperties}
                    {...(movible(m, k) && tocar ? asas(f, String(f)) : {})}
                    onClick={ev2 => { if (ev2.detail === 0) tap(f); }}
                  >
                    {paso && !eso && !tapada && <DibujoPaso paso={paso} />}
                    <span className="do-texto jg-contenido" lang={lang}>{texto}</span>
                    {!fija && !tapada && <span className="do-num" aria-hidden="true">{k + 1}</span>}
                    {fija && <span className="do-fija">{t('Aquí empieza')}</span>}
                    {paso?.fecha !== undefined && caida && !tapada && <span className="do-fecha">{fechaEnTexto(paso.fecha, c.lengua)}</span>}
                    {paso?.fecha !== undefined && !caida && m.siglos && <span className="do-siglo jg-contenido" lang={lang}>{sigloEnTexto(paso.fecha, c.lengua)}</span>}
                    {caida && p.reducirMov && <span className="do-marca" aria-hidden="true">✓</span>}
                    {esLaQueFalla && p.reducirMov && <span className="do-onda" aria-hidden="true">〰</span>}
                    {dorada && <span className="do-insignia" aria-hidden="true">★</span>}
                  </button>
                )}
              </li>
            );
          })}
          <li className="do-meta" style={{ gridRow: col.meta.fila, gridColumn: col.meta.col } as CSSProperties} aria-hidden="true">
            <Campana eso={eso} suena={hecha || caidas === n} />
            {hecha && !p.reducirMov && <span key="chispas" className="do-meta-chispas"><Chispas n={14} alcance={60} /></span>}
          </li>
          {filas === 2 && (
            <li className="do-giro" style={{ gridRow: '1 / 3', gridColumn: col.columnas } as CSSProperties} aria-hidden="true">
              <svg viewBox="0 0 40 100" preserveAspectRatio="none"><path d="M6 22 C 38 22, 38 78, 6 78" /><path className="do-giro-punta" d="M14 70 L 5 78 L 14 86" /></svg>
            </li>
          )}
          <li
            className={`do-pj${vueltaPj ? ' vuelta' : ''}${lugarPj === col.meta ? ' en-meta' : ''}${salto && cayendo ? ' empuja' : ''}${listo ? ' puede' : ''}`}
            style={{ gridRow: lugarPj.fila, gridColumn: lugarPj.col } as CSSProperties} aria-hidden="true"
            key={salto && cayendo ? `pj${salto}` : 'pj'}
            // Con la mesa llena, tocar al personaje también empuja (el botón sigue siendo lo que lee el lector de pantalla)
            onPointerDown={listo ? ev2 => { ev2.preventDefault(); empuja(); } : undefined}
          >
            <Personaje id={p.personaje} pose={pose} alto="var(--do-pj)" mirando={vueltaPj ? 'izquierda' : 'derecha'} reducir={p.reducirMov} />
          </li>
        </ol>

        {doradaCaida && cayendo && <span key={`oro${ronda.dorada}`} className="do-sello-pos"><Sello color="#a16207">{t('+1 dorada')}</Sello></span>}
        {hecha && m.primero && <span className="do-sello-pos primero"><Sello color="#15803d">{t('¡Primero! +1')}</Sello></span>}

        <div className="do-medio">
        {botonEmpuja}
        <div className={`do-franja${franja ? ` ${franja.clase}` : ''}`} aria-hidden="true">
          {franja && (
            <span key={`${franja.clase}${franja.texto}`} className={franja.contenido ? 'jg-contenido' : undefined} lang={franja.contenido ? lang : undefined}>
              {franja.clase === 'pista' && <b aria-hidden="true">💡 </b>}
              {franja.clase === 'intrusa' && <b aria-hidden="true">✗ </b>}
              {franja.texto}
            </span>
          )}
          {franja && franja.contenido && p.decir && !cayendo && (
            <Boton className="cu-ico do-voz" aria-label={t('Leer en voz alta')} onPulsar={() => p.decir?.(franja!.texto)}><Volume2 size={18} /></Boton>
          )}
        </div>
        </div>

        <div
          ref={bandejaRef} data-bandeja className={`do-bandeja${hecha ? ' lectura' : ''}${tapada ? ' tapada' : ''}`}
          onPointerDown={ev2 => { if (ev2.target === ev2.currentTarget) tapBandeja(); }}
        >
          {tapada ? (
            <p className="do-espera-otro">{t('¡Cadena completa! Esperad a que acabe el otro equipo.')}</p>
          ) : hecha ? (
            /* Tiempo muerto: la cadena caída con todas sus frases (leerlas es repaso) */
            <ol className="do-lectura jg-contenido" lang={lang} aria-label={t('La cadena completa')}>
              {c.pasos.map((x, k) => (
                <li key={k}>
                  <b>{x.texto}{x.fecha !== undefined ? ` (${fechaEnTexto(x.fecha, c.lengua)})` : ''}</b>
                  {k < n - 1 && <span>{c.uniones[k]}</span>}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="do-tumbadas" aria-label={t('La bandeja')}>
              {m.bandeja.map(f => {
                const paso = f < n ? c.pasos[f] : null;
                const texto = textoFicha(c, f);
                const busca = !!pista && pista.nivel === 2 && f === pista.hueco;
                return (
                  <li key={f}>
                    <button
                      type="button" aria-pressed={sel === f} aria-label={t('Ficha: {ficha}', { ficha: texto })}
                      className={`do-tumbada${eso ? ' eso' : ''}${paso?.imagen && !eso ? ' con-dibujo' : ''}${sel === f ? ' sel' : ''}${busca ? ' busca' : ''}${arrastrando(String(f)) ? ' en-mano' : ''}`}
                      style={{ '--h': (f * 47) % 360 } as CSSProperties}
                      {...(tocar ? asas(f, String(f)) : {})}
                      onClick={ev2 => { if (ev2.detail === 0) tap(f); }}
                    >
                      {paso && !eso && <DibujoPaso paso={paso} />}
                      <span className="do-texto jg-contenido" lang={lang}>{texto}</span>
                      {paso?.fecha !== undefined && m.siglos && <span className="do-siglo jg-contenido" lang={lang}>{sigloEnTexto(paso.fecha, c.lengua)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {m.fuera.length > 0 && !hecha && (
            <span className="do-fuera" aria-label={t('Fuera de la cadena')}>
              {m.fuera.map(f => <s key={f} className="jg-contenido" lang={lang}>{textoFicha(c, f)}</s>)}
            </span>
          )}
        </div>

        {/* Lo que se arrastra, debajo del dedo */}
        {Object.entries(mano).filter(([, a]) => a.movida).map(([f, a]) => {
          const ficha = Number(f);
          const paso = ficha < n ? c.pasos[ficha] : null;
          return (
            <span key={f} className={`do-fantasma do-ficha${eso ? ' eso' : ''}${paso?.imagen && !eso ? ' con-dibujo' : ' texto'}`} style={{ left: a.x, top: a.y, '--h': (ficha * 47) % 360 } as CSSProperties} aria-hidden="true">
              {paso && !eso && <DibujoPaso paso={paso} />}
              <span className="do-texto jg-contenido" lang={lang}>{textoFicha(c, ficha)}</span>
            </span>
          );
        })}
        {(hecha || agotada) && <span className="sr-only">{hecha ? t('¡Cadena completa!') : t('¡Se acabó la arena!')}</span>}
      </div>
    </div>
  );
}

const llenaMesa = (m: MesaDomino) => m.huecos.every(x => x !== null);

/**
 * El siglo de una ficha de Historia, en la lengua de la ficha («s. XV», «s. III a. C.»; en valenciano, «s. III aC»): es
 * contenido, no interfaz, así que no se traduce.
 */
const sigloEnTexto = (fecha: number, lengua: 'es' | 'va'): string => `s. ${siglo(fecha, lengua)}`;

/** El suelo: el dibujo del dueño (sala de juegos o línea del tiempo, ancho o alto) o el de código. */
function Fondo({ eso, forma }: { eso: boolean; forma: 'ancho' | 'alto' }) {
  const src = useHueco(HUECO_DOMINO(`fondo-${eso ? 'linea' : 'sala'}-${forma}`));
  if (src) return <img className="do-fondo-img" src={src} alt="" draggable={false} />;
  return eso
    ? <div className="do-fondo eso" aria-hidden="true"><span className="do-linea" /></div>
    : <div className="do-fondo prim" aria-hidden="true"><span className="do-alfombra" /></div>;
}

/**
 * Lo que cuenta para pintar la mitad de un equipo. En cada fotograma la partida es otra (el reloj avanza y la arena de
 * la mesa baja), pero la mitad solo se vuelve a pintar si cambia algo que se ve: la mesa (salvo la arena, que se mira
 * por segundos y por medio por ciento), el estado de la partida o, mientras cae la cadena o el personaje está triste,
 * el reloj.
 */
function mismoPanel(a: PropsPanelDomino, b: PropsPanelDomino): boolean {
  for (const k of Object.keys(a) as (keyof PropsPanelDomino)[]) if (k !== 'partida' && a[k] !== b[k]) return false;
  const pa = a.partida, pb = b.partida, i = a.equipo;
  if (pa === pb) return true;
  if (pa.fase !== pb.fase || pa.ronda !== pb.ronda || pa.plan !== pb.plan || pa.solo !== pb.solo || pa.tramo !== pb.tramo) return false;
  const ea = pa.equipos[i], eb = pb.equipos[i];
  if (ea.total !== eb.total || ea.evento !== eb.evento) return false;
  const ma = ea.mesa, mb = eb.mesa;
  const campos: (keyof MesaDomino)[] = ['cadena', 'huecos', 'bandeja', 'fuera', 'caidas', 'empujones', 'estado', 'cascada', 'pista', 'siglos', 'primero', 'tope', 'fallosEn', 'arenaTotal'];
  if (campos.some(k => ma[k] !== mb[k])) return false;
  if (Math.ceil(ma.arena / 1000) !== Math.ceil(mb.arena / 1000) || Math.round(ma.arena / ma.arenaTotal * 200) !== Math.round(mb.arena / mb.arenaTotal * 200)) return false;
  if ((pa.ahora >= ma.bloqueadoHasta) !== (pb.ahora >= mb.bloqueadoHasta)) return false;
  const otro = i === 0 ? 1 : 0;
  if (pa.equipos[otro].mesa.estado !== pb.equipos[otro].mesa.estado) return false;
  // El reloj solo cuenta mientras cae la cadena o el personaje está triste (un segundo tras un fallo)
  const vivo = (q: PartidaDomino) => q.equipos[i].mesa.estado === 'cayendo' || (!!q.equipos[i].evento && q.ahora - q.equipos[i].evento!.en < 1100);
  return !(vivo(pa) || vivo(pb)) || pa.ahora === pb.ahora;
}

/** Con `memo`: no se vuelve a pintar si en la pantalla cambia otra cosa (un aviso, el nombre que se edita, la arena). */
export const PanelDomino = memo(PanelDominoSinMemo, mismoPanel);
