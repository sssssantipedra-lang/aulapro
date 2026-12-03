/**
 * La mitad de un equipo en «El tren de las frases» (components/juegos/ElTrenDeLasFrases.tsx): la consigna, la vía con
 * la locomotora (y su maquinista, el personaje del equipo) y el tren que se va formando, la franja de los avisos y la
 * mano con los vagones. En el puente, los vagones cruzan uno a uno con su nota; si uno no concuerda, un arco rojo lo une
 * con aquel del que depende, el tren se parte por él y lo de detrás cae al barranco con el globo de la explicación. En
 * la estación, la frase escrita, su escena (Primaria) o su rotulado (5.º y 6.º y ESO) y los billetes.
 *
 * - **Construir**: tocar un vagón de la mano lo engancha al final; tocar uno del tren lo devuelve; arrastrar reordena (o
 *   mete un vagón de la mano en un sitio concreto, o lo devuelve a la mano). Cada vagón atiende a su propio dedo
 *   (`useArrastre`, con `setPointerCapture`) y nunca sale de la mitad de su equipo.
 * - Con «reducir movimiento», nada cae ni se mueve: los vagones que cruzan se marcan con ✓ y lo de detrás se apaga.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Train, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  ANTES_PUENTE, PASO_PUENTE, duracionPuente, enLaMano, notaDeEstacion, puedeConstruir, vagonDe, vagonesDelTren,
  type AccionTren, type IndiceEquipo, type PartidaTren,
} from '../../lib/juegos/tren';
import { analizar, explicar, textoFalta, TEXTO_LOC, CONSIGNAS, type Vagon } from '../../lib/juegos/trenFrase';
import type { Efecto } from '../../lib/juegos/efectos';
import { useArrastre, type PuntoArrastre } from '../../hooks/useArrastre';
import { Boton } from './Boton';
import { Chispas, Sello } from './Efectos';
import { Personaje, type PosePersonaje } from './Personaje';
import { Billetes, EscenaFrase, FondoTren, Locomotora, Rotulado } from './TrenPiezas';

const ILUS = (id: string) => `ilustraciones/${id}.webp`;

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

/** El centro de un elemento dentro de una zona, visto desde el equipo (en la mitad girada, al revés). */
function centroEn(zona: HTMLElement, el: Element, girada: boolean): { x: number; y: number; h: number } {
  const z = zona.getBoundingClientRect(), r = el.getBoundingClientRect();
  let x = r.left + r.width / 2 - z.left, y = r.top + r.height / 2 - z.top;
  if (girada) { x = z.width - x; y = z.height - y; }
  return { x, y, h: r.height };
}

/** Un vagón: la plataforma con su palabra (y, en 1.º y 2.º, su dibujo: dos si está en plural). */
export function VagonVista({ v, p12, colores }: { v: Vagon; p12: boolean; colores: boolean }) {
  const pequeno = v.cat === 'det' || v.cat === 'nexo';
  const dibujo = p12 && v.cat === 'nom' && v.dibujo;
  return (
    <span className={`tr-vagon${pequeno ? ' pequeno' : ''}${v.dorado ? ' dorado' : ''}${colores ? ` cat-${v.cat}` : ''}${dibujo ? ' con-dibujo' : ''}`}>
      {dibujo && (
        <span className={`tr-vagon-dib${v.n === 'p' ? ' dos' : ''}`}>
          <img src={ILUS(v.dibujo!)} alt="" draggable={false} />
          {v.n === 'p' && <img src={ILUS(v.dibujo!)} alt="" draggable={false} />}
        </span>
      )}
      <span className="tr-palabra jg-contenido" lang="es-ES">{v.texto}</span>
      {v.dorado && <span className="tr-estrella" aria-hidden="true">★</span>}
      <span className="tr-ruedas" aria-hidden="true"><i /><i /></span>
    </span>
  );
}

export interface PropsPanelTren {
  equipo: IndiceEquipo;
  partida: PartidaTren;
  girada: boolean;
  personaje: string;
  nombre: string;
  reducirMov: boolean;
  /** En pausa o detrás del cartel: sin toques. */
  quieta: boolean;
  /** La cuenta atrás: sin la mano a la vista. */
  oculta: boolean;
  /** El vagón elegido con el teclado. */
  sel: number | null;
  onAccion: (a: AccionTren) => void;
  efecto: (e: Efecto) => void;
  nota: (k: number) => void;
  decir: ((texto: string) => void) | null;
  colores: boolean;
  /** La tecla de «¡Vámonos!» del equipo, para el lector de pantalla. */
  teclaVamonos: string;
}

function PanelTrenSinMemo(p: PropsPanelTren) {
  const { t } = useI18n();
  const { partida, equipo: i } = p;
  const e = partida.equipos[i];
  const m = e.mano;
  const tramo = partida.tramo;
  const eso = tramo.startsWith('e');
  const p12 = tramo === 'p12';
  const fase = partida.fase;
  const tocar = puedeConstruir(partida, i) && !p.quieta;
  const tren = vagonesDelTren(e);
  const mano = enLaMano(e);
  const lleno = e.tren.length >= m.max;
  const consigna = CONSIGNAS[tramo].find(c => c.id === m.consigna);
  const loc = m.reglas.loc ? TEXTO_LOC[m.reglas.loc] : null;

  /* ── El puente: lo que ha cruzado, dónde se parte y lo que cae ── */
  const enPuente = fase === 'puente';
  const enEstacion = fase === 'estacion';
  const tPuente = enPuente ? partida.ahora - (partida.finFase - duracionPuente(partida)) : enEstacion ? Infinity : -1;
  const paso = PASO_PUENTE[tramo];
  const r = e.resultado;
  const a = e.analisis;
  const rechazada = r?.estado === 'rechazada';
  const rompe = a?.estado === 'error' && !r?.porBuena ? a.error!.en : null;
  const cruzan = r?.cruzan ?? 0;
  const cruzados = rechazada || tPuente < 0 ? 0 : Math.max(0, Math.min(cruzan, Math.floor((tPuente - ANTES_PUENTE) / paso)));
  const roto = rompe !== null && tPuente >= ANTES_PUENTE + rompe * paso;
  const terminoDeCruzar = tPuente >= ANTES_PUENTE + Math.max(cruzan, rompe ?? 0) * paso;
  const explicacion = useMemo(() => (a?.estado === 'error' ? explicar(tren, a, m.reglas) : null), [a]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Sonidos ── */
  const { efecto, nota } = p;
  const ultimos = useRef(0);
  useEffect(() => {
    if (cruzados > ultimos.current) nota(cruzados - 1);
    ultimos.current = cruzados;
  }, [cruzados, nota]);
  const yaRoto = useRef(false);
  useEffect(() => {
    const empieza = roto && !yaRoto.current;
    yaRoto.current = roto;
    if (!empieza) return;
    efecto('fallo');
    const caer = window.setTimeout(() => efecto('caer'), 250);
    return () => window.clearTimeout(caer);
  }, [roto, efecto]);
  const yaLlego = useRef(false);
  useEffect(() => {
    const llego = enPuente && terminoDeCruzar && !!r?.entero;
    if (llego && !yaLlego.current) efecto('campana');
    yaLlego.current = llego;
  }, [enPuente, terminoDeCruzar, r?.entero, efecto]);
  const ev = e.evento;
  const sonado = useRef(ev?.n ?? 0);
  useEffect(() => {
    if (!ev || ev.n <= sonado.current) return;
    sonado.current = ev.n;
    if (ev.tipo === 'engancha' || ev.tipo === 'mueve') efecto('fijar');
    else if (ev.tipo === 'suelta') efecto('pop');
    else if (ev.tipo === 'lleno') efecto('nada');
    else if (ev.tipo === 'sale') efecto('silbato');
    else if (ev.tipo === 'duda') efecto('tambor');
    else if (ev.tipo === 'tope') efecto('tic');
    else if (ev.tipo === 'buena' || ev.tipo === 'graciosa') efecto('acierto');
  }, [ev, efecto]);

  /* ── La voz: en la estación, la frase que ha llegado ── */
  const decir = p.decir;
  useEffect(() => { if (enEstacion && decir && r?.frase) decir(r.frase); }, [enEstacion]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Tocar y arrastrar ── */
  const { onAccion } = p;
  const raiz = useRef<HTMLDivElement>(null);
  const viaRef = useRef<HTMLOListElement>(null);
  const manoRef = useRef<HTMLDivElement>(null);
  const tap = useCallback((uid: number) => {
    if (!tocar) return;
    onAccion(e.tren.includes(uid) ? { tipo: 'soltar', equipo: i, uid } : { tipo: 'enganchar', equipo: i, uid });
  }, [tocar, onAccion, e.tren, i]);
  const [mano2, setMano2] = useState<Record<number, { x: number; y: number; x0: number; y0: number; movida: boolean }>>({});
  const destino = (pt: PuntoArrastre, uid: number): { donde: 'via'; a: number } | { donde: 'mano' } | null => {
    const z = raiz.current, via = viaRef.current, mn = manoRef.current;
    if (!z || !via) return null;
    const enCaja = (el: Element | null) => {
      if (!el) return false;
      const c = centroEn(z, el, p.girada);
      const rr = el.getBoundingClientRect();
      return Math.abs(pt.x - c.x) <= rr.width / 2 + 10 && Math.abs(pt.y - c.y) <= rr.height / 2 + 10;
    };
    if (enCaja(mn) && !enCaja(via)) return { donde: 'mano' };
    if (!enCaja(via)) return null;
    let k = 0;
    via.querySelectorAll<HTMLElement>('[data-pos]').forEach(el => {
      if (Number(el.dataset.uid) === uid) return;
      const c = centroEn(z, el, p.girada);
      if (c.y < pt.y - c.h / 2 || (Math.abs(c.y - pt.y) <= c.h / 2 && c.x < pt.x)) k++;
    });
    return { donde: 'via', a: k };
  };
  const { asas, arrastrando } = useArrastre<number>({
    zona: raiz, girada: p.girada, activo: tocar,
    alEmpezar: (uid, pt) => { setMano2(v => ({ ...v, [uid]: { x: pt.x, y: pt.y, x0: pt.x, y0: pt.y, movida: false } })); },
    alMover: (uid, pt) => setMano2(v => {
      const x = v[uid];
      if (!x) return v;
      return { ...v, [uid]: { ...x, x: pt.x, y: pt.y, movida: x.movida || Math.hypot(pt.x - x.x0, pt.y - x.y0) > 12 } };
    }),
    alSoltar: (uid, pt, cancelado) => {
      const x = mano2[uid];
      setMano2(v => { const y = { ...v }; delete y[uid]; return y; });
      if (cancelado) return;
      const movida = x?.movida || (x ? Math.hypot(pt.x - x.x0, pt.y - x.y0) > 12 : false);
      if (!movida) { tap(uid); return; }
      const d = destino(pt, uid);
      if (!d) return;
      if (d.donde === 'mano') { if (e.tren.includes(uid)) onAccion({ tipo: 'soltar', equipo: i, uid }); }
      else onAccion({ tipo: 'mover', equipo: i, uid, a: d.a });
    },
  });

  /* ── El arco rojo entre los dos vagones que no casan ── */
  const escena = useRef<HTMLDivElement>(null);
  const tamEscena = useTam(escena);
  const [arco, setArco] = useState<string | null>(null);
  const con = a?.error?.con ?? null;
  useLayoutEffect(() => {
    const z = escena.current, via = viaRef.current;
    if (!roto || rompe === null || !z || !via || con === null) { setArco(null); return; }
    const el1 = via.querySelector(`[data-pos="${rompe}"]`);
    const el2 = con < 0 ? via.querySelector('.tr-loco') : via.querySelector(`[data-pos="${con}"]`);
    if (!el1 || !el2) { setArco(null); return; }
    // El arco, en las coordenadas de la escena sin girar (la mitad girada lo gira entero)
    const zr = z.getBoundingClientRect();
    const c = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - zr.left, y: r.top - zr.top }; };
    let A = c(el1), B = c(el2);
    if (p.girada) {
      const inv = (q: { x: number; y: number }, el: Element) => { const r = el.getBoundingClientRect(); return { x: zr.width - q.x, y: zr.bottom - r.bottom }; };
      A = inv(A, el1); B = inv(B, el2);
    }
    const alto = Math.max(24, Math.abs(A.x - B.x) * 0.35);
    setArco(`M ${A.x} ${A.y} C ${A.x} ${A.y - alto}, ${B.x} ${B.y - alto}, ${B.x} ${B.y}`);
  }, [roto, rompe, con, tamEscena.w, tamEscena.h, p.girada]);

  /* ── El personaje: quieto mientras se construye, corre al cruzar, triste si se parte, celebra en la estación ── */
  const pose: PosePersonaje = enEstacion ? (r?.cuenta ? 'celebra' : 'triste')
    : enPuente ? (roto || rechazada ? 'triste' : terminoDeCruzar && r?.entero ? 'celebra' : tPuente >= ANTES_PUENTE ? 'carrera' : 'quieto')
    : 'quieto';

  /* ── La franja: lo que toca hacer, lo que ha pasado o el globo ── */
  const segundos = Math.max(0, Math.ceil((e.limite - partida.ahora) / 1000));
  let franja: { texto: string; clase: string } | null = null;
  if (fase === 'intro') franja = null;
  else if (fase === 'construir' && e.estado === 'construyendo') {
    if (ev?.tipo === 'lleno' && partida.ahora - ev.en < 1800) franja = { texto: t('El tren está lleno: suelta un vagón.'), clase: 'mal' };
    else if (e.tope) franja = { texto: t('¡El otro tren ya ha salido! Quedan {s} s', { s: segundos }), clase: 'tope' };
    else if (e.tren.length === 0) franja = { texto: t(p12 ? 'Toca los vagones para engancharlos' : 'Engancha los vagones en orden y pulsa «¡Vámonos!»'), clase: 'ayuda' };
  } else if (fase === 'construir' && e.estado === 'duda') franja = { texto: t('¿Pasa? Decide el docente.'), clase: 'duda' };
  else if (fase === 'construir') franja = { texto: t('¡Listos! Esperando al otro tren…'), clase: 'listo' };
  else if (enPuente && roto && explicacion) franja = { texto: explicacion.regla, clase: 'globo' };
  else if (enPuente && rechazada) franja = { texto: t('El docente dice que no pasa.'), clase: 'mal' };
  else if (enPuente && terminoDeCruzar && r?.estado === 'incompleta') franja = { texto: textoFalta(a?.falta ?? null, tren), clase: 'mal' };
  else if (enPuente && terminoDeCruzar && r?.entero) franja = { texto: t('¡Ha cruzado entero!'), clase: 'bien' };
  else if (enPuente) franja = { texto: t('¡Al puente!'), clase: 'ayuda' };
  const franjaEsContenido = franja?.clase === 'globo' || (franja?.clase === 'mal' && enPuente && !rechazada);

  /* ── La estación ── */
  const prefijo = useMemo(() => (r?.cuenta ? tren.slice(0, r.cruzan) : []), [r?.cuenta, r?.cruzan, e.tren]); // eslint-disable-line react-hooks/exhaustive-deps
  const analisisPrefijo = useMemo(() => (prefijo.length > 0 ? analizar(prefijo, m.reglas) : null), [prefijo]); // eslint-disable-line react-hooks/exhaustive-deps
  const notaConsigna = enEstacion ? notaDeEstacion(e) : null;

  const vamonos = () => onAccion({ tipo: 'vamonos', equipo: i });
  const huecos = fase === 'construir' && e.estado === 'construyendo' ? Math.max(0, m.max - e.tren.length) : 0;
  const forma = tamEscena.w >= tamEscena.h ? 'ancho' : 'alto';

  return (
    <div
      ref={raiz}
      className={`tr-panel e${i}${eso ? ' eso' : ''}${p12 ? ' p12' : ''}${p.oculta ? ' oculta' : ''}${enEstacion && r?.cuenta ? ' llego' : ''}${roto ? ' roto' : ''}`}
    >
      <div className="tr-cab">
        <span className="tr-equipo">{p.nombre}</span>
        <span className="tr-total" aria-label={t('{n} billetes', { n: e.total })}><Billetes n={e.total} /></span>
        {fase === 'construir' && e.estado === 'construyendo' && (
          <span className={`tr-reloj${e.tope || segundos <= 10 ? ' prisa' : ''}`} aria-label={t('Quedan {s} segundos', { s: segundos })}>⏱ <b>{segundos}</b></span>
        )}
      </div>

      <p className="tr-consigna">
        {esExpresoDe(partida) && <span className="tr-expreso">{t('Tren expreso ×2')}</span>}
        {partida.desempate && <span className="tr-expreso">{t('Desempate')}</span>}
        <span className="tr-consigna-t">{consigna ? t(consigna.nombre) : ''}</span>
        {e.mano.vagones.filter(v => v.dorado).length > 1 && <span className="tr-remontada">{t('¡Dos vagones dorados!')}</span>}
      </p>

      <div ref={escena} className={`tr-escena${enPuente ? ' puente' : ''}${enEstacion ? ' estacion' : ''}`}>
        <FondoTren eso={eso} puente={enPuente || (enEstacion && !r?.cuenta)} forma={forma} />
        {!enEstacion && (
          <ol ref={viaRef} className={`tr-via${enPuente && !roto && !rechazada && tPuente >= ANTES_PUENTE && !terminoDeCruzar ? ' en-marcha' : ''}`} aria-label={t('El tren')}>
            <li className="tr-loco">
              <Locomotora equipo={i} eso={eso} humo={enPuente && !p.reducirMov} cartel={loc ? `${loc}…` : null} />
              <span className="tr-maquinista"><Personaje id={p.personaje} pose={pose} alto="var(--tr-pj)" reducir={p.reducirMov} /></span>
            </li>
            {tren.map((v, k) => {
              const cruzado = k < cruzados;
              const cae = rompe !== null && k >= rompe && roto;
              const mal = roto && (k === rompe || k === con);
              const etiqueta = t('Vagón {k}: {palabra}', { k: k + 1, palabra: v.texto }) + (tocar ? `. ${t('Tócalo para soltarlo')}` : '');
              return (
                <li key={v.uid} data-pos={k} data-uid={v.uid} className={`tr-hueco${cae ? ' cae' : ''}${cruzado ? ' cruzado' : ''}${mal ? ' mal' : ''}`} style={{ '--k': k } as CSSProperties}>
                  <button
                    type="button" className={`tr-boton${p.sel === v.uid ? ' sel' : ''}${arrastrando(String(v.uid)) ? ' en-mano' : ''}`}
                    aria-label={etiqueta} aria-pressed={p.sel === v.uid} disabled={!tocar}
                    {...(tocar ? asas(v.uid, String(v.uid)) : {})}
                    onClick={ev2 => { if (ev2.detail === 0) tap(v.uid); }}
                  >
                    <VagonVista v={v} p12={p12} colores={p.colores} />
                    {cruzado && p.reducirMov && <span className="tr-marca" aria-hidden="true">✓</span>}
                  </button>
                </li>
              );
            })}
            {Array.from({ length: huecos }, (_, k) => <li key={`h${k}`} className="tr-sitio" aria-hidden="true" />)}
          </ol>
        )}
        {arco && !enEstacion && (
          <svg className="tr-arco" aria-hidden="true" width={tamEscena.w} height={tamEscena.h}><path d={arco} /></svg>
        )}
        {roto && !enEstacion && !p.reducirMov && <span className="tr-chispas"><Chispas n={10} alcance={50} colores={['#ef4444', '#f97316', '#fde047']} /></span>}

        {enEstacion && (
          <div className="tr-estacion">
            {r?.cuenta && analisisPrefijo && !eso && <EscenaFrase vs={prefijo} a={analisisPrefijo} personaje={p.personaje} reducir={p.reducirMov} />}
            <p className={`tr-frase jg-contenido${r?.cuenta ? '' : ' nada'}`} lang="es-ES">
              {r?.cuenta ? r.frase : r?.estado === 'incompleta' ? t('El tren ha llegado, pero a la frase le falta algo.') : t('Nada ha llegado a la estación.')}
              {r?.cuenta && p.decir && <Boton className="cu-ico tr-voz" aria-label={t('Leer en voz alta')} onPulsar={() => p.decir?.(r.frase)}><Volume2 size={18} /></Boton>}
            </p>
            {r?.cuenta && analisisPrefijo && (eso || tramo === 'p56') && <Rotulado vs={prefijo} a={analisisPrefijo} tramo={tramo} />}
            {explicacion && !r?.entero && (
              <p className="tr-globo jg-contenido" lang="es-ES"><b aria-hidden="true">✗ </b>{explicacion.regla}</p>
            )}
            {!explicacion && r && !r.cuenta && r.estado === 'incompleta' && <p className="tr-globo jg-contenido" lang="es-ES">{textoFalta(a?.falta ?? null, tren)}</p>}
            {notaConsigna && <p className="tr-nota jg-contenido" lang="es-ES">{notaConsigna}</p>}
            {r && (
              <span className="tr-cuenta">
                <span className="tr-gana">+<Billetes n={r.billetes} /></span>
                {r.consigna && <span className="tr-chip">{t('+2 consigna')}</span>}
                {r.dorados > 0 && <span className="tr-chip oro">{t('Vagón dorado ×3')}</span>}
                {r.expreso && r.billetes > 0 && <span className="tr-chip expreso">×2</span>}
                {r.graciosa && <span className="tr-chip">{t('+1 divertida')}</span>}
                {r.porBuena && <span className="tr-chip">{t('Dada por buena')}</span>}
              </span>
            )}
            {r?.entero && !p.reducirMov && <span className="tr-chispas llega"><Chispas n={16} alcance={70} /></span>}
            {r?.graciosa && <span className="tr-sello"><Sello color="#7c3aed">{t('+1 divertida')}</Sello></span>}
          </div>
        )}
      </div>

      {/* Lo que dice la franja ya lo anuncian los avisos del juego; los botones del docente están en el centro */}
      <div className={`tr-franja${franja ? ` ${franja.clase}` : ''}`} aria-hidden="true">
        {franja && <span key={franja.texto} className={franjaEsContenido ? 'jg-contenido' : undefined} lang={franjaEsContenido ? 'es-ES' : undefined}>{franja.clase === 'globo' && <b>✗ </b>}{franja.texto}</span>}
      </div>

      <div ref={manoRef} className={`tr-mano${tocar ? '' : ' quieta'}${fase !== 'construir' && fase !== 'intro' ? ' fuera' : ''}`} aria-label={t('La mano')}>
        <ul>
          {mano.map(v => (
            <li key={v.uid} data-uid={v.uid}>
              <button
                type="button" className={`tr-boton${p.sel === v.uid ? ' sel' : ''}${arrastrando(String(v.uid)) ? ' en-mano' : ''}${lleno ? ' lleno' : ''}`}
                aria-label={t('Vagón: {palabra}', { palabra: v.texto }) + (tocar ? `. ${t('Tócalo para engancharlo')}` : '')}
                aria-pressed={p.sel === v.uid} disabled={!tocar}
                {...(tocar ? asas(v.uid, String(v.uid)) : {})}
                onClick={ev2 => { if (ev2.detail === 0) tap(v.uid); }}
              >
                <VagonVista v={v} p12={p12} colores={p.colores} />
              </button>
            </li>
          ))}
        </ul>
        <Boton
          className={`tr-vamonos${tocar && e.tren.length > 0 ? ' listo' : ''}`} disabled={!tocar}
          aria-label={t('¡Vámonos! (tecla {tecla})', { tecla: p.teclaVamonos })} onPulsar={vamonos}
        >
          <Train size={22} aria-hidden="true" />{t('¡Vámonos!')}
        </Boton>
      </div>

      {/* Lo que se arrastra, debajo del dedo */}
      {Object.entries(mano2).filter(([, x]) => x.movida).map(([u, x]) => (
        <span key={u} className="tr-fantasma" style={{ left: x.x, top: x.y } as CSSProperties} aria-hidden="true">
          <VagonVista v={vagonDe(m, Number(u))} p12={p12} colores={p.colores} />
        </span>
      ))}
    </div>
  );
}

const esExpresoDe = (p: PartidaTren) => !p.desempate && p.ronda === p.nRondas - 1;

/**
 * Lo que cuenta para pintar la mitad de un equipo. En cada fotograma la partida es otra (el reloj avanza), pero la
 * mitad solo se vuelve a pintar si cambia algo que se ve: su equipo, la fase, los segundos del reloj y, en el puente, el
 * reloj entero (los vagones cruzan uno a uno).
 */
function mismoPanel(a: PropsPanelTren, b: PropsPanelTren): boolean {
  for (const k of Object.keys(a) as (keyof PropsPanelTren)[]) if (k !== 'partida' && a[k] !== b[k]) return false;
  const pa = a.partida, pb = b.partida, i = a.equipo;
  if (pa === pb) return true;
  if (pa.fase !== pb.fase || pa.ronda !== pb.ronda || pa.graciosa !== pb.graciosa || pa.desempate !== pb.desempate) return false;
  if (pa.equipos[i] !== pb.equipos[i]) return false;
  if (pa.fase === 'puente') return pa.ahora === pb.ahora;
  const e = pa.equipos[i];
  if (pa.fase === 'construir') {
    if (Math.ceil((e.limite - pa.ahora) / 1000) !== Math.ceil((e.limite - pb.ahora) / 1000)) return false;
    if (e.evento?.tipo === 'lleno' && (pa.ahora - e.evento.en < 1800) !== (pb.ahora - e.evento.en < 1800)) return false;
  }
  return true;
}

/** Con `memo`: no se vuelve a pintar si en la pantalla cambia otra cosa (un aviso, el nombre que se edita, el reloj). */
export const PanelTren = memo(PanelTrenSinMemo, mismoPanel);
