/**
 * «Reloj de agujas» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): una esfera grande con las dos
 * agujas, que se arrastran (al mover el minutero, la de las horas avanza con él). La hora digital se ve o se oculta,
 * en 12 o en 24 horas; «Hora al azar» propone una (con la precisión elegida) y los números de la esfera se pueden
 * quitar. La lógica es de `lib/manipulativos/reloj.ts`.
 */
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Eye, EyeOff, Hash, Shuffle } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  ESTADO_INICIAL_RELOJ, PRECISIONES, TEXTO_PERIODO, anguloDePunto, anguloHorario, anguloMinutero, esEstadoReloj,
  horaAlAzar, horaEnCifras, moverHorario, moverMinutero, periodo, sumarMinutos, type EstadoReloj, type Precision,
} from '../../../lib/manipulativos/reloj';
import { puntoEnDibujo } from '../../../lib/manipulativos/puntero';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA, ElegirA } from './partesA';

const VB = 200;
const C = VB / 2;
const R = 92;
const HORARIO = '#e11d48';
const MINUTERO = '#2563eb';
const tinta = (a: number) => `rgba(var(--pz-rgb),${a})`;
type Aguja = 'h' | 'm';

const punta = (ang: number, largo: number) => {
  const r = (ang * Math.PI) / 180;
  return { x: C + Math.sin(r) * largo, y: C - Math.cos(r) * largo };
};
const difAngulo = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

export default function RelojAgujas({ uid }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoReloj>(claveDatos(uid, 'reloj'), ESTADO_INICIAL_RELOJ, esEstadoReloj);
  const svg = useRef<SVGSVGElement>(null);
  /** Qué aguja lleva cada dedo. */
  const dedos = useRef(new Map<number, Aguja>());

  const angM = anguloMinutero(e.total), angH = anguloHorario(e.total);
  const cifras = horaEnCifras(e.total, e.formato24);
  const hora = e.formato24 ? cifras : `${cifras} ${t(TEXTO_PERIODO[periodo(e.total)])}`;

  const anguloDe = (clientX: number, clientY: number) => {
    const el = svg.current;
    if (!el) return null;
    const p = puntoEnDibujo(el.getBoundingClientRect(), clientX, clientY, VB, VB);
    return { ang: anguloDePunto(p.x - C, p.y - C), dist: Math.hypot(p.x - C, p.y - C) };
  };
  const mover = (aguja: Aguja, ang: number) => setE(x => ({ ...x, total: aguja === 'm' ? moverMinutero(x.total, ang) : moverHorario(x.total, ang) }));

  const alBajar = (ev: PointerEvent<SVGSVGElement>) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const p = anguloDe(ev.clientX, ev.clientY);
    if (!p || p.dist > R + 8) return;
    // La aguja tocada; si no se toca ninguna, la más cercana en ángulo (el minutero si empatan)
    const tocada = (ev.target as Element).closest('[data-aguja]')?.getAttribute('data-aguja');
    const aguja: Aguja = tocada === 'h' || tocada === 'm' ? tocada : difAngulo(p.ang, angH) < difAngulo(p.ang, angM) ? 'h' : 'm';
    if ([...dedos.current.values()].includes(aguja)) return;
    dedos.current.set(ev.pointerId, aguja);
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sin captura, sigue igual */ }
    mover(aguja, p.ang);
  };
  const alMover = (ev: PointerEvent<SVGSVGElement>) => {
    const aguja = dedos.current.get(ev.pointerId);
    if (!aguja) return;
    const p = anguloDe(ev.clientX, ev.clientY);
    if (p && p.dist > 4) mover(aguja, p.ang);
  };
  const alSoltar = (ev: PointerEvent<SVGSVGElement>) => { dedos.current.delete(ev.pointerId); };

  const tecla = (ev: KeyboardEvent<SVGGElement>, aguja: Aguja) => {
    const paso = aguja === 'm' ? (ev.shiftKey ? 5 : 1) : 60;
    let d = 0;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') d = paso;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') d = -paso;
    if (!d) return;
    ev.preventDefault();
    setE(x => ({ ...x, total: sumarMinutos(x.total, d) }));
  };

  const pH = punta(angH, R * 0.5), pM = punta(angM, R * 0.78);
  const agujaProps = (aguja: Aguja, nombre: string) => ({
    'data-aguja': aguja,
    className: 'hta-aguja hta-foco',
    tabIndex: 0,
    role: 'slider',
    'aria-label': nombre,
    'aria-valuetext': hora,
    'aria-valuenow': e.total,
    'aria-valuemin': 0,
    'aria-valuemax': 1439,
    onKeyDown: (ev: KeyboardEvent<SVGGElement>) => tecla(ev, aguja),
    style: { outline: 'none' },
  });

  return (
    <div className="hta-raiz hta-reloj">
      <div className="hta-lienzo">
        <svg
          ref={svg}
          className="hta-toca"
          viewBox={`0 0 ${VB} ${VB}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={t('Reloj de agujas. Arrastra las agujas para cambiar la hora.')}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alSoltar}
        >
          <circle cx={C} cy={C} r={R} strokeWidth={3.5} style={{ stroke: tinta(0.85), fill: tinta(0.05) }} />
          {Array.from({ length: 60 }, (_, i) => {
            const hora5 = i % 5 === 0;
            const a = punta(i * 6, R - 3), b = punta(i * 6, R - (hora5 ? 11 : 6));
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={hora5 ? 2.6 : 1.2} strokeLinecap="round" style={{ stroke: tinta(hora5 ? 0.85 : 0.5) }} />;
          })}
          {e.verNumeros && Array.from({ length: 12 }, (_, i) => {
            const n = i + 1;
            const p = punta(n * 30, R - 24);
            const q = punta(n * 30, R - 43);
            return (
              <g key={n} pointerEvents="none">
                <text x={p.x} y={p.y} fontSize={19} fontWeight={800} textAnchor="middle" dominantBaseline="central" style={{ fill: tinta(0.92) }}>{n}</text>
                {e.formato24 && <text x={q.x} y={q.y} fontSize={10} fontWeight={700} textAnchor="middle" dominantBaseline="central" style={{ fill: tinta(0.6) }}>{n === 12 ? 0 : n + 12}</text>}
              </g>
            );
          })}
          <g {...agujaProps('h', t('Aguja de las horas'))}>
            <line x1={C} y1={C} x2={pH.x} y2={pH.y} stroke="transparent" strokeWidth={26} strokeLinecap="round" />
            <line x1={C} y1={C} x2={pH.x} y2={pH.y} stroke={HORARIO} strokeWidth={8} strokeLinecap="round" />
          </g>
          <g {...agujaProps('m', t('Aguja de los minutos'))}>
            <line x1={C} y1={C} x2={pM.x} y2={pM.y} stroke="transparent" strokeWidth={24} strokeLinecap="round" />
            <line x1={C} y1={C} x2={pM.x} y2={pM.y} stroke={MINUTERO} strokeWidth={5} strokeLinecap="round" />
          </g>
          <circle cx={C} cy={C} r={6} pointerEvents="none" style={{ fill: tinta(0.9) }} />
        </svg>
      </div>
      <div className="hta-cifra hta-digital" aria-live="polite" style={{ minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {e.verDigital ? <span>{hora}</span> : <BotonA titulo={t('¿Qué hora es?')} texto={t('¿Qué hora es?')} principal onClick={() => setE(x => ({ ...x, verDigital: true }))} />}
      </div>
      <BarraA etiqueta={t('Controles del reloj')}>
        <BotonA titulo={t('Hora al azar')} onClick={() => setE(x => ({ ...x, ...horaAlAzar(x.total, x.semilla, x.precision), verDigital: false }))}><Shuffle size={18} /></BotonA>
        <ElegirA
          titulo={t('Horas al azar')}
          valor={String(e.precision)}
          opciones={PRECISIONES.map(p => ({
            valor: String(p),
            texto: p === 60 ? t('En punto') : p === 30 ? t('Y media') : p === 15 ? t('Cuartos') : p === 5 ? t('De 5 en 5 minutos') : t('Cualquier minuto'),
          }))}
          onCambiar={v => setE(x => ({ ...x, precision: Number(v) as Precision }))}
        />
        <BotonA titulo={t('Formato de 24 horas')} texto="24 h" activo={e.formato24} onClick={() => setE(x => ({ ...x, formato24: !x.formato24 }))} />
        <BotonA titulo={e.verDigital ? t('Ocultar la hora en digital') : t('Ver la hora en digital')} activo={!e.verDigital} onClick={() => setE(x => ({ ...x, verDigital: !x.verDigital }))}>
          {e.verDigital ? <Eye size={18} /> : <EyeOff size={18} />}
        </BotonA>
        <BotonA titulo={t('Quitar los números de la esfera')} activo={!e.verNumeros} onClick={() => setE(x => ({ ...x, verNumeros: !x.verNumeros }))}><Hash size={18} /></BotonA>
      </BarraA>
    </div>
  );
}
