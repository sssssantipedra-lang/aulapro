import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { SlidersHorizontal, Spline, Trash2, Undo2, Plus, X } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import { analizarExpresion, type ErrorExpresion } from '../../../lib/manipulativos/expresion';
import {
  EJES_INICIAL, esEstadoEjes, ventanaDeEjes, pasoDeEtiquetas, ajustarARejilla, letraDePunto, idLibre, pantallaASvg,
  trozosDeGrafica, RANGOS, MAX_PUNTOS, MAX_FUNCIONES, MAX_TEXTO_FUNCION, COLORES_FUNCION,
  type EstadoEjes, type PuntoEjes, type Union, type Rango,
} from '../../../lib/manipulativos/funciones';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

const LADO = 600, M = 30;
const VB = { x: -M, y: -M, w: LADO + 2 * M, h: LADO + 2 * M };
const num = (n: number) => String(n).replace('-', '−');

/** El error del analizador, dicho en el idioma de la app. */
function textoDeError(err: ErrorExpresion, t: (c: string, v?: Record<string, string | number>) => string): string {
  switch (err.codigo) {
    case 'vacia': return t('Escribe una función, por ejemplo y = 2x + 1');
    case 'caracter': return t('No se entiende el signo «{que}»', { que: err.que ?? '' });
    case 'palabra': return t('No se entiende «{que}». Puedes usar x, sin, cos, tan, sqrt, abs, log, ln, exp y pi', { que: err.que ?? '' });
    case 'falta_parentesis': return t('Falta cerrar un paréntesis');
    case 'sobra_parentesis': return t('Sobra un paréntesis de cierre');
    case 'falta_barra': return t('Falta cerrar la barra del valor absoluto');
    case 'falta_numero': return t('Falta un número o la x después de un signo');
    case 'numero_mal': return t('El número «{que}» está mal escrito', { que: err.que ?? '' });
    case 'sobra': return t('Sobra algo al final de la función');
  }
}

const SIGUIENTE_UNION: Record<Union, Union> = { no: 'abierta', abierta: 'cerrada', cerrada: 'no' };

export default function EjesCoordenadas({ uid, tono }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoEjes>(claveDatos(uid, 'ejes'), EJES_INICIAL, esEstadoEjes);
  const [ajustes, setAjustes] = useState(false);
  const [elegido, setElegido] = useState<string | null>(null);
  const [nuevoX, setNuevoX] = useState('');
  const [nuevoY, setNuevoY] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const toque = useRef<{ id: number; x: number; y: number; punto: string | null; movido: boolean } | null>(null);

  const v = ventanaDeEjes(e.rango, e.primerCuadrante);
  const U = LADO / (v.xmax - v.xmin);
  const sx = (x: number) => (x - v.xmin) * U;
  const sy = (y: number) => (v.ymax - y) * U;
  const paso = pasoDeEtiquetas(e.rango, e.primerCuadrante);

  const graficas = useMemo(() => {
    const w = ventanaDeEjes(e.rango, e.primerCuadrante);
    return e.funciones.map((f, i) => {
      const r = analizarExpresion(f.texto);
      const color = COLORES_FUNCION[i % COLORES_FUNCION.length];
      if (!r.ok) return { id: f.id, color, error: r.error, trozos: [] };
      return { id: f.id, color, error: null, trozos: trozosDeGrafica(r.f, w) };
    });
  }, [e.funciones, e.rango, e.primerCuadrante]);

  const alPlano = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const p = pantallaASvg(svg.getBoundingClientRect(), VB, clientX, clientY);
    return ajustarARejilla(v.xmin + p.x / U, v.ymax - p.y / U, v);
  };

  const ponerPunto = (x: number, y: number) => {
    if (e.puntos.length >= MAX_PUNTOS) return;
    setE(s => ({ ...s, puntos: [...s.puntos, { id: idLibre('p', s.puntos), x, y }] }));
  };
  const moverPunto = (id: string, x: number, y: number) =>
    setE(s => ({ ...s, puntos: s.puntos.map(p => p.id === id ? { ...p, ...ajustarARejilla(x, y, ventanaDeEjes(s.rango, s.primerCuadrante)) } : p) }));
  const quitarPunto = (id: string) => {
    setE(s => ({ ...s, puntos: s.puntos.filter(p => p.id !== id) }));
    setElegido(null);
  };

  const alBajar = (ev: PointerEvent<SVGSVGElement>) => {
    if (toque.current) return;
    const destino = (ev.target as Element).closest?.('[data-punto]');
    const punto = destino?.getAttribute('data-punto') ?? null;
    toque.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, punto, movido: false };
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sin captura, sigue igual */ }
  };
  const alMover = (ev: PointerEvent<SVGSVGElement>) => {
    const tq = toque.current;
    if (!tq || tq.id !== ev.pointerId || !tq.punto) return;
    if (!tq.movido && Math.hypot(ev.clientX - tq.x, ev.clientY - tq.y) < 6) return;
    tq.movido = true;
    const p = alPlano(ev.clientX, ev.clientY);
    if (p) moverPunto(tq.punto, p.x, p.y);
  };
  const alSoltar = (ev: PointerEvent<SVGSVGElement>) => {
    const tq = toque.current;
    if (!tq || tq.id !== ev.pointerId) return;
    toque.current = null;
    if (tq.movido) return;
    if (tq.punto) { setElegido(x => x === tq.punto ? null : tq.punto); return; }
    const p = alPlano(ev.clientX, ev.clientY);
    if (p) ponerPunto(p.x, p.y);
  };
  const alCancelar = (ev: PointerEvent<SVGSVGElement>) => {
    if (toque.current?.id === ev.pointerId) toque.current = null;
  };

  const teclaPunto = (ev: KeyboardEvent, p: PuntoEjes) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (d[ev.key]) { ev.preventDefault(); moverPunto(p.id, p.x + d[ev.key][0], p.y + d[ev.key][1]); }
    else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); quitarPunto(p.id); }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setElegido(x => x === p.id ? null : p.id); }
  };

  const anadirConTeclado = () => {
    const x = Number(nuevoX.replace('−', '-').replace(',', '.')), y = Number(nuevoY.replace('−', '-').replace(',', '.'));
    if (!nuevoX.trim() || !nuevoY.trim() || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const a = ajustarARejilla(x, y, v);
    ponerPunto(a.x, a.y);
    setNuevoX(''); setNuevoY('');
  };

  /* Rejilla y ejes */
  const lineas: React.ReactNode[] = [];
  for (let k = v.xmin; k <= v.xmax; k++) {
    const eje = k === 0;
    lineas.push(<line key={`v${k}`} x1={sx(k)} y1={0} x2={sx(k)} y2={LADO} className="htb-tinta-trazo" strokeWidth={eje ? 2.5 : 1} strokeOpacity={eje ? 0.75 : k % paso === 0 ? 0.2 : 0.09} />);
  }
  for (let k = v.ymin; k <= v.ymax; k++) {
    const eje = k === 0;
    lineas.push(<line key={`h${k}`} x1={0} y1={sy(k)} x2={LADO} y2={sy(k)} className="htb-tinta-trazo" strokeWidth={eje ? 2.5 : 1} strokeOpacity={eje ? 0.75 : k % paso === 0 ? 0.2 : 0.09} />);
  }
  const etiquetas: React.ReactNode[] = [];
  const ejeX = sy(Math.max(v.ymin, Math.min(v.ymax, 0)));
  const ejeY = sx(Math.max(v.xmin, Math.min(v.xmax, 0)));
  for (let k = v.xmin; k <= v.xmax; k++) {
    if (k === 0 || k % paso !== 0) continue;
    etiquetas.push(<text key={`ex${k}`} x={sx(k)} y={Math.min(LADO + 22, ejeX + 22)} textAnchor="middle" fontSize={17} fontWeight={700} className="htb-tinta-texto" fillOpacity={0.75}>{num(k)}</text>);
  }
  for (let k = v.ymin; k <= v.ymax; k++) {
    if (k === 0 || k % paso !== 0) continue;
    etiquetas.push(<text key={`ey${k}`} x={Math.max(-6, ejeY - 8)} y={sy(k) + 6} textAnchor="end" fontSize={17} fontWeight={700} className="htb-tinta-texto" fillOpacity={0.75}>{num(k)}</text>);
  }

  const union = e.union !== 'no' && e.puntos.length >= 2
    ? e.puntos.map(p => `${sx(p.x)},${sy(p.y)}`).join(' ')
    : null;
  const elegidoP = e.puntos.find(p => p.id === elegido) ?? null;

  return (
    <div className="htb htb-ejes" data-tono={tono}>
      <div className="htb-ejes-plano">
        <svg
          ref={svgRef}
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          preserveAspectRatio="xMidYMid meet"
          className="htb-arrastre"
          role="group"
          aria-label={t('Ejes de coordenadas. Toca para poner un punto')}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alCancelar}
        >
          <defs>
            <clipPath id={`htb-clip-${uid}`}><rect x={0} y={0} width={LADO} height={LADO} /></clipPath>
          </defs>
          <rect x={0} y={0} width={LADO} height={LADO} fill="transparent" />
          {lineas}
          {etiquetas}
          <text x={LADO + 4} y={ejeX - 8} fontSize={20} fontWeight={800} fontStyle="italic" textAnchor="end" className="htb-tinta-texto">x</text>
          <text x={ejeY + 10} y={14} fontSize={20} fontWeight={800} fontStyle="italic" className="htb-tinta-texto">y</text>
          <g clipPath={`url(#htb-clip-${uid})`}>
            {graficas.map(g => g.trozos.map((tr, i) => (
              <polyline key={`${g.id}-${i}`} points={tr.map(p => `${sx(p.x)},${sy(p.y)}`).join(' ')} fill="none" stroke={g.color} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
            )))}
            {union && (e.union === 'cerrada' && e.puntos.length >= 3
              ? <polygon points={union} fill="var(--pz-accent, #60a5fa)" fillOpacity={0.15} stroke="var(--pz-accent, #60a5fa)" strokeWidth={3.5} strokeLinejoin="round" />
              : <polyline points={union} fill="none" stroke="var(--pz-accent, #60a5fa)" strokeWidth={3.5} strokeLinejoin="round" />)}
          </g>
          {e.puntos.map((p, i) => {
            const letra = letraDePunto(i);
            const nombre = t('Punto {letra} ({x}, {y})', { letra, x: num(p.x), y: num(p.y) });
            const derecha = sx(p.x) < LADO - 120;
            return (
              <g key={p.id} data-punto={p.id} role="button" tabIndex={0} aria-label={nombre} aria-pressed={elegido === p.id}
                onKeyDown={ev => teclaPunto(ev, p)} className="htb-ejes-punto">
                <circle cx={sx(p.x)} cy={sy(p.y)} r={22} fill="transparent" />
                {elegido === p.id && <circle cx={sx(p.x)} cy={sy(p.y)} r={15} fill="none" stroke="var(--pz-accent, #60a5fa)" strokeWidth={3} />}
                <circle cx={sx(p.x)} cy={sy(p.y)} r={8} fill="var(--pz-accent, #60a5fa)" className="htb-tinta-borde" strokeWidth={2} />
                <text x={sx(p.x) + (derecha ? 14 : -14)} y={sy(p.y) - 12} textAnchor={derecha ? 'start' : 'end'} fontSize={21} fontWeight={800} className="htb-tinta-texto htb-halo">
                  {letra} ({num(p.x)}, {num(p.y)})
                </text>
              </g>
            );
          })}
        </svg>

        {ajustes && (
          <div className="htb-panel" role="region" aria-label={t('Ajustes de los ejes y funciones')}>
            <div className="htb-panel-titulo">{t('Rango de los ejes')}</div>
            <div className="htb-fila">
              {RANGOS.map(r => (
                <BotonSuave key={r} pulsado={e.rango === r} onClick={() => setE(s => ({ ...s, rango: r as Rango, puntos: s.puntos.filter(p => Math.abs(p.x) <= r && Math.abs(p.y) <= r) }))}
                  nombre={e.primerCuadrante ? t('De 0 a {n}', { n: r }) : t('De −{n} a {n}', { n: r })}>
                  {e.primerCuadrante ? `0 … ${r}` : `−${r} … ${r}`}
                </BotonSuave>
              ))}
              <BotonSuave pulsado={e.primerCuadrante}
                onClick={() => setE(s => ({ ...s, primerCuadrante: !s.primerCuadrante, puntos: s.primerCuadrante ? s.puntos : s.puntos.filter(p => p.x >= 0 && p.y >= 0) }))}>
                {t('Solo el primer cuadrante')}
              </BotonSuave>
            </div>

            <div className="htb-panel-titulo">{t('Funciones')}</div>
            {e.funciones.map((f, i) => {
              const g = graficas[i];
              const idErr = `htb-err-${uid}-${f.id}`;
              return (
                <div key={f.id} className="htb-ejes-funcion">
                  <span className="htb-muestra" style={{ background: COLORES_FUNCION[i % COLORES_FUNCION.length] }} aria-hidden />
                  <span className="htb-ejes-y">y =</span>
                  <input
                    value={f.texto}
                    onChange={ev => { const texto = ev.target.value.slice(0, MAX_TEXTO_FUNCION); setE(s => ({ ...s, funciones: s.funciones.map(x => x.id === f.id ? { ...x, texto } : x) })); }}
                    placeholder="2x + 1"
                    aria-label={t('Función {n}', { n: i + 1 })}
                    aria-invalid={!!g?.error && f.texto.trim() !== ''}
                    aria-describedby={g?.error && f.texto.trim() ? idErr : undefined}
                    className="htb-campo"
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                  />
                  <BotonIcono pequeno nombre={t('Quitar la función {n}', { n: i + 1 })} onClick={() => setE(s => ({ ...s, funciones: s.funciones.filter(x => x.id !== f.id) }))}><X size={16} /></BotonIcono>
                  {g?.error && f.texto.trim() !== '' && <div id={idErr} className="htb-error" role="status">{textoDeError(g.error, t)}</div>}
                </div>
              );
            })}
            <div className="htb-fila">
              <BotonSuave onClick={() => setE(s => ({ ...s, funciones: [...s.funciones, { id: idLibre('f', s.funciones), texto: '' }] }))}
                disabled={e.funciones.length >= MAX_FUNCIONES}><Plus size={15} />{t('Añadir una función')}</BotonSuave>
            </div>
            <div className="htb-nota">{t('Por ejemplo: 2x + 1, x^2 − 3, sin(x), sqrt(x), abs(x), 1/x')}</div>

            <div className="htb-panel-titulo">{t('Poner un punto con el teclado')}</div>
            <div className="htb-fila">
              <label className="htb-etiqueta">x <input className="htb-campo htb-campo-corto" inputMode="decimal" value={nuevoX} onChange={ev => setNuevoX(ev.target.value)} aria-label={t('Coordenada x del punto nuevo')} /></label>
              <label className="htb-etiqueta">y <input className="htb-campo htb-campo-corto" inputMode="decimal" value={nuevoY} onChange={ev => setNuevoY(ev.target.value)} aria-label={t('Coordenada y del punto nuevo')}
                onKeyDown={ev => { if (ev.key === 'Enter') anadirConTeclado(); }} /></label>
              <BotonSuave onClick={anadirConTeclado} disabled={e.puntos.length >= MAX_PUNTOS}><Plus size={15} />{t('Poner el punto')}</BotonSuave>
            </div>
            <div className="htb-nota">{t('Con un punto elegido, las flechas lo mueven y Suprimir lo quita')}</div>
          </div>
        )}
      </div>

      <div className="htb-fila htb-barra">
        <BotonIcono nombre={ajustes ? t('Ocultar los ajustes de los ejes') : t('Ajustes de los ejes y funciones')} pulsado={ajustes} onClick={() => setAjustes(a => !a)}><SlidersHorizontal size={18} /></BotonIcono>
        <BotonSuave onClick={() => setE(s => ({ ...s, union: SIGUIENTE_UNION[s.union] }))} pulsado={e.union !== 'no'}
          nombre={e.union === 'no' ? t('Unir los puntos') : e.union === 'abierta' ? t('Cerrar la figura') : t('No unir los puntos')}>
          <Spline size={15} />{e.union === 'no' ? t('Unir los puntos') : e.union === 'abierta' ? t('Cerrar la figura') : t('No unir los puntos')}
        </BotonSuave>
        <BotonIcono
          nombre={elegidoP ? t('Quitar el punto elegido') : t('Quitar el último punto')}
          onClick={() => { const p = elegidoP ?? e.puntos[e.puntos.length - 1]; if (p) quitarPunto(p.id); }}
          disabled={e.puntos.length === 0}
        ><Undo2 size={18} /></BotonIcono>
        <BotonIcono nombre={t('Borrar todos los puntos')} onClick={() => { setE(s => ({ ...s, puntos: [] })); setElegido(null); }} disabled={e.puntos.length === 0}><Trash2 size={18} /></BotonIcono>
      </div>
    </div>
  );
}
