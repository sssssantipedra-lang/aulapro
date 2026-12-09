/**
 * «Recta numérica» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): una recta con marcas y números
 * configurable (enteros, decimales de una cifra o fracciones, con negativos), donde tocar pone un marcador con su
 * valor, que se arrastra, y «Saltos» dibuja un arco entre cada marcador y el siguiente con la diferencia encima.
 * La lógica es de `lib/manipulativos/recta.ts`.
 */
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Eye, EyeOff, Plus, Settings2, Spline, Trash2, X } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { CampoNumero } from '../../ui/CampoNumero';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  ESTADO_INICIAL, LIMITE_RECTA, MAX_MARCADORES, MAX_MARCAS, PASOS_DECIMAL, PASOS_ENTERO, DEN_MIN, DEN_MAX,
  cambiarConfig, escribir, esEstadoRecta, kMasCercano, marcas, moverMarcador, numeroDeMarcas, ponerMarcador, posicion,
  quitarMarcador, rango, textoSalto, textoValor, type EstadoRecta, type ModoRecta, type ValorEscrito,
} from '../../../lib/manipulativos/recta';
import { puntoEnDibujo } from '../../../lib/manipulativos/puntero';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA, ElegirA } from './partesA';
import { useTamanoA } from './useTamanoA';

const COLORES_MARCADOR = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2'];
const tinta = (a: number) => `rgba(var(--pz-rgb),${a})`;

/** Un número escrito en el dibujo; una fracción, con la raya en medio. */
function Numero({ v, x, y, fs, anchor = 'middle', color }: { v: ValorEscrito; x: number; y: number; fs: number; anchor?: 'middle' | 'start'; color?: string }) {
  const relleno = color ? { fill: color } : { fill: tinta(0.92) };
  if (!v.den) {
    return <text x={x} y={y} fontSize={fs} fontWeight={800} textAnchor={anchor} dominantBaseline="middle" style={relleno}>{v.signo}{v.num}</text>;
  }
  const f = fs * 0.8;
  const ancho = Math.max(v.num.length, v.den.length) * f * 0.62 + 4;
  const dx = v.signo ? f * 0.35 : 0;
  return (
    <g style={relleno}>
      {v.signo && <text x={x - ancho / 2 - dx + 2} y={y} fontSize={f} fontWeight={800} textAnchor="middle" dominantBaseline="middle">{v.signo}</text>}
      <text x={x + dx / 2} y={y - f * 0.55} fontSize={f} fontWeight={800} textAnchor="middle" dominantBaseline="middle">{v.num}</text>
      <line x1={x + dx / 2 - ancho / 2} x2={x + dx / 2 + ancho / 2} y1={y} y2={y} strokeWidth={Math.max(1.5, f / 12)} style={{ stroke: color ?? tinta(0.92) }} />
      <text x={x + dx / 2} y={y + f * 0.6} fontSize={f} fontWeight={800} textAnchor="middle" dominantBaseline="middle">{v.den}</text>
    </g>
  );
}

export default function RectaNumerica({ uid }: PropsHerramienta) {
  const { t, lang } = useI18n();
  const [e, setE] = usePersistido<EstadoRecta>(claveDatos(uid, 'recta'), ESTADO_INICIAL, esEstadoRecta);
  const [ajustes, setAjustes] = useState(false);
  const [elegido, setElegido] = useState<number | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const { w, h } = useTamanoA(caja);
  /** Qué marcador lleva cada dedo. */
  const dedos = useRef(new Map<number, number>());

  const { cfg } = e;
  const fs = Math.max(14, Math.min(40, w / 30, h / 6));
  const margen = Math.max(fs * 1.6, 28);
  const yRecta = h * (e.saltos ? 0.62 : 0.5);
  const largo = Math.max(10, w - margen * 2);
  const xDe = (k: number) => margen + posicion(cfg, k) * largo;
  const lista = marcas(cfg);
  const elegidoVale = elegido !== null && e.marcadores.some(m => m.id === elegido) ? elegido : null;

  const kDePuntero = (clientX: number, clientY: number) => {
    const el = svg.current;
    if (!el) return null;
    const p = puntoEnDibujo(el.getBoundingClientRect(), clientX, clientY, w, h);
    return { k: kMasCercano(cfg, (p.x - margen) / largo), fuera: p.y < -h * 0.15 || p.y > h * 1.15 };
  };

  const alBajar = (ev: PointerEvent<SVGSVGElement>) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const p = kDePuntero(ev.clientX, ev.clientY);
    if (!p) return;
    const objetivo = (ev.target as Element).closest('[data-marcador]');
    let id: number;
    if (objetivo) {
      id = Number(objetivo.getAttribute('data-marcador'));
      if ([...dedos.current.values()].includes(id)) return;
    } else {
      if (e.marcadores.length >= MAX_MARCADORES) return;
      id = e.sig;
      setE(x => ponerMarcador(x, p.k));
    }
    setElegido(id);
    dedos.current.set(ev.pointerId, id);
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sin captura, sigue igual */ }
  };
  const alMover = (ev: PointerEvent<SVGSVGElement>) => {
    const id = dedos.current.get(ev.pointerId);
    if (id === undefined) return;
    const p = kDePuntero(ev.clientX, ev.clientY);
    if (p) setE(x => moverMarcador(x, id, p.k));
  };
  const alSoltar = (ev: PointerEvent<SVGSVGElement>, cancelado: boolean) => {
    const id = dedos.current.get(ev.pointerId);
    if (id === undefined) return;
    dedos.current.delete(ev.pointerId);
    const p = cancelado ? null : kDePuntero(ev.clientX, ev.clientY);
    // Llevarlo fuera de la recta, arriba o abajo, lo quita
    if (p?.fuera) { setE(x => quitarMarcador(x, id)); setElegido(null); }
  };

  const teclaMarcador = (ev: KeyboardEvent<SVGGElement>, id: number, k: number) => {
    const { kMin, kMax } = rango(cfg);
    const salto = ev.shiftKey ? cfg.paso * 5 : 1;
    let nuevo: number | null = null;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') nuevo = k + salto;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') nuevo = k - salto;
    else if (ev.key === 'Home') nuevo = kMin;
    else if (ev.key === 'End') nuevo = kMax;
    else if (ev.key === 'Delete' || ev.key === 'Backspace') {
      ev.preventDefault();
      setE(x => quitarMarcador(x, id));
      setElegido(null);
      return;
    }
    if (nuevo === null) return;
    ev.preventDefault();
    setE(x => moverMarcador(x, id, nuevo));
  };

  const anadirEnMedio = () => {
    const { kMin, kMax } = rango(cfg);
    const ultimo = e.marcadores[e.marcadores.length - 1];
    const k = ultimo ? Math.min(kMax, ultimo.k + cfg.paso) : Math.round((kMin + kMax) / 2);
    setElegido(e.sig);
    setE(x => ponerMarcador(x, k));
  };

  const modos: { id: ModoRecta; texto: string }[] = [
    { id: 'entero', texto: t('Enteros') }, { id: 'decimal', texto: t('Decimales') }, { id: 'fraccion', texto: t('Fracciones') },
  ];
  const opcionesPaso = cfg.modo === 'entero'
    ? PASOS_ENTERO.map(p => ({ valor: String(p), texto: String(p) }))
    : PASOS_DECIMAL.map(p => ({ valor: String(p), texto: p === 10 ? '1' : `0${lang === 'en' ? '.' : ','}${p}` }));
  const pasoCabe = (p: number) => numeroDeMarcas({ ...cfg, paso: p }) <= MAX_MARCAS;

  const marcaAlto = fs * 0.55;
  return (
    <div className="hta-raiz">
      <div ref={caja} className="hta-lienzo">
        <svg
          ref={svg}
          className="hta-toca"
          width="100%"
          height="100%"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={t('Recta numérica del {a} al {b}. Toca la recta para poner un marcador.', { a: textoValor(cfg, rango(cfg).kMin, lang), b: textoValor(cfg, rango(cfg).kMax, lang) })}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={ev => alSoltar(ev, false)}
          onPointerCancel={ev => alSoltar(ev, true)}
        >
          {/* Zona transparente para que el toque cuente en toda la franja */}
          <rect x={0} y={0} width={w} height={h} fill="transparent" />
          <line x1={margen - fs * 0.6} x2={margen + largo + fs * 0.6} y1={yRecta} y2={yRecta} strokeWidth={Math.max(2.5, fs / 9)} strokeLinecap="round" style={{ stroke: tinta(0.85) }} />
          {/* Puntas de flecha: la recta sigue */}
          <path d={`M${margen - fs * 0.6 + fs * 0.35},${yRecta - fs * 0.3} L${margen - fs * 0.6},${yRecta} L${margen - fs * 0.6 + fs * 0.35},${yRecta + fs * 0.3}`} fill="none" strokeWidth={Math.max(2.5, fs / 9)} strokeLinecap="round" style={{ stroke: tinta(0.85) }} />
          <path d={`M${margen + largo + fs * 0.25},${yRecta - fs * 0.3} L${margen + largo + fs * 0.6},${yRecta} L${margen + largo + fs * 0.25},${yRecta + fs * 0.3}`} fill="none" strokeWidth={Math.max(2.5, fs / 9)} strokeLinecap="round" style={{ stroke: tinta(0.85) }} />
          {lista.map(m => {
            const x = xDe(m.k);
            const alto = m.mayor ? marcaAlto : marcaAlto * 0.55;
            return (
              <g key={m.k}>
                <line x1={x} x2={x} y1={yRecta - alto} y2={yRecta + alto} strokeWidth={m.mayor ? Math.max(2, fs / 12) : Math.max(1.2, fs / 18)} style={{ stroke: tinta(m.mayor ? 0.85 : 0.6) }} />
                {m.etiqueta && !e.ocultos && (
                  <Numero v={escribir(cfg, m.k, lang)} x={x} y={yRecta + alto + fs * (cfg.modo === 'fraccion' && m.k % cfg.den !== 0 ? 1.2 : 0.85)} fs={m.mayor ? fs : fs * 0.82} />
                )}
              </g>
            );
          })}
          {e.saltos && e.marcadores.slice(1).map((m, i) => {
            const a = e.marcadores[i];
            if (a.k === m.k) return null;
            const x1 = xDe(a.k), x2 = xDe(m.k);
            const alto = Math.min(yRecta - fs * 1.6, Math.max(fs * 1.4, Math.abs(x2 - x1) * 0.4));
            const yTop = yRecta - fs * 0.9 - alto;
            const xm = (x1 + x2) / 2;
            const color = COLORES_MARCADOR[(i + 1) % COLORES_MARCADOR.length];
            const dir = x2 > x1 ? 1 : -1;
            return (
              <g key={`s${a.id}-${m.id}`} pointerEvents="none">
                <path d={`M${x1},${yRecta - fs * 0.9} Q${xm},${yTop - alto * 0.35} ${x2},${yRecta - fs * 0.9}`} fill="none" stroke={color} strokeWidth={Math.max(2.5, fs / 9)} strokeLinecap="round" />
                <path d={`M${x2 - dir * fs * 0.45},${yRecta - fs * 1.35} L${x2},${yRecta - fs * 0.9} L${x2 - dir * fs * 0.05},${yRecta - fs * 1.5}`} fill="none" stroke={color} strokeWidth={Math.max(2.5, fs / 9)} strokeLinecap="round" strokeLinejoin="round" />
                <text x={xm} y={yTop - fs * 0.35} fontSize={fs * 0.9} fontWeight={900} textAnchor="middle" fill={color}>
                  {textoSalto(cfg, a.k, m.k, lang)}
                </text>
              </g>
            );
          })}
          {e.marcadores.map((m, i) => {
            const x = xDe(m.k);
            const color = COLORES_MARCADOR[i % COLORES_MARCADOR.length];
            const r = Math.max(11, fs * 0.5);
            const valor = textoValor(cfg, m.k, lang);
            const sel = elegidoVale === m.id;
            return (
              <g
                key={m.id}
                data-marcador={m.id}
                className="hta-foco"
                tabIndex={0}
                role="slider"
                aria-label={t('Marcador {n}', { n: i + 1 })}
                aria-valuenow={m.k}
                aria-valuetext={e.ocultos ? t('Marcador {n}', { n: i + 1 }) : valor}
                aria-valuemin={rango(cfg).kMin}
                aria-valuemax={rango(cfg).kMax}
                onKeyDown={ev => teclaMarcador(ev, m.id, m.k)}
                onFocus={() => setElegido(m.id)}
                style={{ cursor: 'grab', outline: 'none' }}
              >
                {/* Zona de toque de 44 px o más */}
                <rect x={x - Math.max(22, r * 1.3)} y={yRecta - r * 3.2} width={Math.max(44, r * 2.6)} height={r * 4.4} fill="transparent" />
                <line x1={x} x2={x} y1={yRecta - r * 1.1} y2={yRecta} stroke={color} strokeWidth={3} />
                <circle cx={x} cy={yRecta - r * 2} r={r} fill={color} stroke={sel ? 'rgb(var(--pz-rgb))' : 'rgba(0,0,0,0.35)'} strokeWidth={sel ? 3.5 : 2} />
                <circle cx={x} cy={yRecta} r={Math.max(4, fs * 0.16)} fill={color} />
                {!e.ocultos && !e.saltos && (
                  <Numero v={escribir(cfg, m.k, lang)} x={x} y={yRecta - r * 3.9 - (escribir(cfg, m.k, lang).den ? fs * 0.3 : 0)} fs={fs} color={color} />
                )}
              </g>
            );
          })}
        </svg>
        {ajustes && (
          <div className="hta-panel" role="dialog" aria-label={t('Ajustes de la recta')}>
            <div className="flex items-center justify-between gap-2">
              <h3>{t('Ajustes de la recta')}</h3>
              <BotonA titulo={t('Cerrar los ajustes de la recta')} onClick={() => setAjustes(false)}><X size={18} /></BotonA>
            </div>
            <div className="hta-campo" role="group" aria-label={t('Números de la recta')}>
              {modos.map(m => (
                <BotonA key={m.id} titulo={m.texto} texto={m.texto} activo={cfg.modo === m.id} onClick={() => setE(x => cambiarConfig(x, { modo: m.id }))} />
              ))}
            </div>
            <label className="hta-campo">
              <span>{t('Desde')}</span>
              <CampoNumero className="hta-num" value={cfg.desde} min={-LIMITE_RECTA} max={LIMITE_RECTA - 1} alSalir onChange={n => setE(x => cambiarConfig(x, { desde: n, hasta: Math.max(x.cfg.hasta, n + 1) }))} aria-label={t('Desde')} />
            </label>
            <label className="hta-campo">
              <span>{t('Hasta')}</span>
              <CampoNumero className="hta-num" value={cfg.hasta} min={-LIMITE_RECTA + 1} max={LIMITE_RECTA} alSalir onChange={n => setE(x => cambiarConfig(x, { hasta: n, desde: Math.min(x.cfg.desde, n - 1) }))} aria-label={t('Hasta')} />
            </label>
            {cfg.modo === 'fraccion' ? (
              <div className="hta-campo">
                <span>{t('Partes de cada unidad')}</span>
                <ElegirA
                  titulo={t('Partes de cada unidad')}
                  valor={String(cfg.den)}
                  opciones={Array.from({ length: DEN_MAX - DEN_MIN + 1 }, (_, i) => ({ valor: String(i + DEN_MIN), texto: `1/${i + DEN_MIN}` }))}
                  onCambiar={v => setE(x => cambiarConfig(x, { den: Number(v) }))}
                />
              </div>
            ) : (
              <div className="hta-campo">
                <span>{t('De cuánto en cuánto')}</span>
                <ElegirA
                  titulo={t('De cuánto en cuánto')}
                  valor={String(cfg.paso)}
                  opciones={opcionesPaso.filter(o => pasoCabe(Number(o.valor)) || Number(o.valor) === cfg.paso)}
                  onCambiar={v => setE(x => cambiarConfig(x, { paso: Number(v) }))}
                />
              </div>
            )}
            <p className="hta-nota" style={{ color: 'rgba(255,255,255,0.6)' }}>{t('Al cambiar los números de la recta se quitan los marcadores.')}</p>
          </div>
        )}
      </div>
      <BarraA etiqueta={t('Controles de la recta numérica')}>
        <BotonA titulo={t('Añadir un marcador')} onClick={anadirEnMedio} disabled={e.marcadores.length >= MAX_MARCADORES}><Plus size={18} /></BotonA>
        <BotonA titulo={t('Saltos entre marcadores')} texto={t('Saltos')} activo={e.saltos} onClick={() => setE(x => ({ ...x, saltos: !x.saltos }))}><Spline size={18} /></BotonA>
        <BotonA titulo={t('Ocultar los números')} activo={e.ocultos} onClick={() => setE(x => ({ ...x, ocultos: !x.ocultos }))}>
          {e.ocultos ? <EyeOff size={18} /> : <Eye size={18} />}
        </BotonA>
        {elegidoVale !== null && (
          <BotonA titulo={t('Quitar este marcador')} onClick={() => { setE(x => quitarMarcador(x, elegidoVale)); setElegido(null); }}><X size={18} /></BotonA>
        )}
        <BotonA titulo={t('Quitar los marcadores')} onClick={() => { setE(x => ({ ...x, marcadores: [] })); setElegido(null); }} disabled={e.marcadores.length === 0}><Trash2 size={18} /></BotonA>
        <BotonA titulo={t('Ajustes de la recta')} activo={ajustes} onClick={() => setAjustes(a => !a)}><Settings2 size={18} /></BotonA>
      </BarraA>
    </div>
  );
}
