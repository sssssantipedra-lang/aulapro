/**
 * «Geoplano» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): una rejilla de clavijas de 5 × 5 a
 * 11 × 11. Tocar clavijas seguidas tiende una goma del color elegido; tocar la primera la cierra. Varias gomas,
 * «Deshacer la última goma», «Quitar todas las gomas» y, de la goma elegida, el perímetro y el área en unidades de
 * la rejilla. La lógica es de `lib/manipulativos/geoplano.ts`.
 */
import { useRef } from 'react';
import { Check, Ruler, Trash2, Undo2 } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  ESTADO_INICIAL_GEOPLANO, MAX_LADO, MIN_LADO, area, columna, conLado, deshacerUltima, elegirGoma, esEstadoGeoplano, fila,
  llevaRaices, numeroCorto, perimetro, ponerColor, quitarTodas, terminar, textoPerimetroExacto, tocarClavija,
  type EstadoGeoplano,
} from '../../../lib/manipulativos/geoplano';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA, ColoresA, ElegirA } from './partesA';
import { useTamanoA } from './useTamanoA';

const GOMAS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2'];
const NOMBRES_COLOR = ['Rojo', 'Azul', 'Verde', 'Naranja', 'Morado', 'Turquesa'];

export default function Geoplano({ uid }: PropsHerramienta) {
  const { t, lang } = useI18n();
  const [e, setE] = usePersistido<EstadoGeoplano>(claveDatos(uid, 'geoplano'), ESTADO_INICIAL_GEOPLANO, esEstadoGeoplano);
  const caja = useRef<HTMLDivElement>(null);
  const { w, h } = useTamanoA(caja);
  const lado = Math.max(120, Math.floor(Math.min(w, h)));
  const sep = lado / e.n;
  const pos = (p: number) => ({ x: (columna(p, e.n) + 0.5) * sep, y: (fila(p, e.n) + 0.5) * sep });
  const toque = Math.min(48, Math.max(sep * 0.95, 20));
  const grosor = Math.max(3, sep * 0.09);
  const goma = e.sel >= 0 ? e.gomas[e.sel] : undefined;
  const inicio = e.tendiendo && goma ? goma.puntos[0] : -1;

  let medidas: string | null = null;
  if (e.medidas) {
    if (!goma || goma.puntos.length < 2) medidas = t('Elige una goma para ver sus medidas.');
    else {
      const per = perimetro(goma, e.n);
      const exacto = textoPerimetroExacto(per);
      const valor = llevaRaices(per) ? `${exacto} ≈ ${numeroCorto(per.valor, lang)}` : exacto;
      medidas = goma.cerrada
        ? t('Perímetro: {p} u · Área: {a} u²', { p: valor, a: numeroCorto(area(goma, e.n), lang) })
        : t('Longitud: {p} u', { p: valor });
    }
  }

  return (
    <div className="hta-raiz">
      <div ref={caja} className="hta-lienzo" style={{ display: 'flex' }}>
        <div className="hta-geo" style={{ width: lado, height: lado }} role="group" aria-label={t('Geoplano de {n} por {n} clavijas', { n: e.n })}>
          <svg viewBox={`0 0 ${lado} ${lado}`} aria-hidden="true">
            <rect x={2} y={2} width={lado - 4} height={lado - 4} rx={12} strokeWidth={2} style={{ fill: 'rgba(var(--pz-rgb),0.05)', stroke: 'rgba(var(--pz-rgb),0.3)' }} />
            {e.gomas.map((g, i) => {
              const pts = g.puntos.map(p => { const q = pos(p); return `${q.x},${q.y}`; }).join(' ');
              const color = GOMAS[g.color];
              const elegida = i === e.sel;
              return g.cerrada ? (
                <polygon key={i} points={pts} fill={color} fillOpacity={elegida ? 0.35 : 0.2} stroke={color} strokeWidth={elegida ? grosor * 1.5 : grosor} strokeLinejoin="round" />
              ) : g.puntos.length > 1 ? (
                <polyline key={i} points={pts} fill="none" stroke={color} strokeWidth={elegida ? grosor * 1.5 : grosor} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={e.tendiendo && elegida ? `${grosor * 3} ${grosor * 1.5}` : undefined} />
              ) : null;
            })}
          </svg>
          {Array.from({ length: e.n * e.n }, (_, p) => {
            const q = pos(p);
            return (
              <button
                key={p}
                type="button"
                className={`hta-clavija${p === inicio ? ' hta-clavija-ini' : ''}`}
                style={{ left: q.x, top: q.y, width: toque, height: toque }}
                aria-label={p === inicio
                  ? t('Clavija de la fila {f}, columna {c}: cierra la goma', { f: fila(p, e.n) + 1, c: columna(p, e.n) + 1 })
                  : t('Clavija de la fila {f}, columna {c}', { f: fila(p, e.n) + 1, c: columna(p, e.n) + 1 })}
                onClick={() => setE(x => tocarClavija(x, p))}
              >
                <span />
              </button>
            );
          })}
        </div>
      </div>
      {medidas && <div className="hta-cifra" aria-live="polite" style={{ fontSize: 'clamp(15px, 2.4vmin, 28px)' }}>{medidas}</div>}
      {e.gomas.length > 0 && (
        <div className="hta-gomas" role="group" aria-label={t('Gomas')}>
          {e.gomas.map((g, i) => (
            <BotonA key={i} titulo={t('Elegir la goma {n}', { n: i + 1 })} texto={String(i + 1)} activo={i === e.sel} onClick={() => setE(x => elegirGoma(x, i))}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: GOMAS[g.color], display: 'inline-block' }} />
            </BotonA>
          ))}
        </div>
      )}
      <BarraA etiqueta={t('Controles del geoplano')}>
        <ColoresA
          grupo={t('Color de la goma')}
          colores={GOMAS.map((hex, i) => ({ hex, nombre: t('Goma de color {color}', { color: t(NOMBRES_COLOR[i]).toLowerCase() }) }))}
          elegido={e.color}
          onElegir={i => setE(x => ponerColor(x, i))}
        />
        {e.tendiendo && <BotonA titulo={t('Terminar la goma sin cerrarla')} principal onClick={() => setE(terminar)}><Check size={18} /></BotonA>}
        <BotonA titulo={t('Deshacer la última goma')} onClick={() => setE(deshacerUltima)} disabled={e.gomas.length === 0}><Undo2 size={18} /></BotonA>
        <BotonA titulo={t('Quitar todas las gomas')} onClick={() => setE(quitarTodas)} disabled={e.gomas.length === 0}><Trash2 size={18} /></BotonA>
        <BotonA titulo={t('Ver el perímetro y el área')} activo={e.medidas} onClick={() => setE(x => ({ ...x, medidas: !x.medidas }))}><Ruler size={18} /></BotonA>
        <ElegirA
          titulo={t('Tamaño del geoplano')}
          valor={String(e.n)}
          opciones={Array.from({ length: MAX_LADO - MIN_LADO + 1 }, (_, i) => ({ valor: String(i + MIN_LADO), texto: `${i + MIN_LADO} × ${i + MIN_LADO}` }))}
          onCambiar={v => setE(x => conLado(x, Number(v)))}
        />
      </BarraA>
    </div>
  );
}
