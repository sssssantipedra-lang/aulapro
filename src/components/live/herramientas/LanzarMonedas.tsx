import { useEffect, useRef, useState } from 'react';
import { Plus, Minus, RotateCcw, Coins } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import { semillaNueva } from '../../../lib/juegos/azar';
import { escribirDecimal } from '../../../lib/manipulativos/funciones';
import {
  MONEDAS_INICIAL, esEstadoMonedas, lanzarMonedas, cambiarCantidadMonedas, reiniciarMonedas, frecuencias, MAX_MONEDAS,
  type Cara,
} from '../../../lib/manipulativos/azarHerramientas';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonPrincipal, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

const sinMovimiento = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

/** Una moneda sin país: la cara con una cara sonriente y la cruz con una cruz. */
function Moneda({ cara, girando }: { cara: Cara | null; girando: boolean }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 100 100" className={`htb-moneda${girando ? ' htb-girando' : ''}`} role="img"
      aria-label={girando || !cara ? t('Moneda en el aire') : cara === 'cara' ? t('Cara') : t('Cruz')}>
      <circle cx={50} cy={50} r={46} fill="#e2b53f" stroke="#8a6410" strokeWidth={4} />
      <circle cx={50} cy={50} r={36} fill="none" stroke="#a87b16" strokeWidth={2.5} strokeDasharray="4 4" />
      {!girando && cara === 'cara' && (
        <g fill="none" stroke="#4a3405" strokeWidth={5} strokeLinecap="round">
          <circle cx={38} cy={42} r={2.5} fill="#4a3405" />
          <circle cx={62} cy={42} r={2.5} fill="#4a3405" />
          <path d="M34 58 Q50 72 66 58" />
        </g>
      )}
      {!girando && cara === 'cruz' && (
        <g stroke="#4a3405" strokeWidth={9} strokeLinecap="round">
          <line x1={50} y1={30} x2={50} y2={70} />
          <line x1={30} y1={50} x2={70} y2={50} />
        </g>
      )}
    </svg>
  );
}

export default function LanzarMonedas({ uid, tono }: PropsHerramienta) {
  const { t, lang } = useI18n();
  const [e, setE] = usePersistido(claveDatos(uid, 'monedas'), MONEDAS_INICIAL, esEstadoMonedas);
  const [girando, setGirando] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (reloj.current) clearTimeout(reloj.current); }, []);

  const lanzar = () => {
    if (girando) return;
    const semilla = semillaNueva();
    if (sinMovimiento()) { setE(x => lanzarMonedas(x, semilla)); return; }
    setGirando(true);
    reloj.current = setTimeout(() => {
      setE(x => lanzarMonedas(x, semilla));
      setGirando(false);
    }, 650);
  };

  const fr = frecuencias(e);
  const total = e.caras + e.cruces;
  const pct = (f: number) => `${escribirDecimal(Math.round(f * 1000) / 10, lang)} %`;
  const lado = e.cantidad <= 1 ? 'htb-mon-1' : e.cantidad <= 4 ? 'htb-mon-4' : 'htb-mon-10';
  const ultima: (Cara | null)[] = e.ultima.length === e.cantidad ? e.ultima : Array(e.cantidad).fill(null);
  const carasUltima = e.ultima.filter(c => c === 'cara').length;

  return (
    <div className="htb htb-monedas" data-tono={tono}>
      <div className={`htb-mon-mesa ${lado}`}>
        {ultima.map((c, i) => <Moneda key={i} cara={c} girando={girando} />)}
      </div>
      <div className="htb-mon-ultima" aria-live="polite">
        {!girando && e.ultima.length > 0 && e.cantidad > 1 && t('{c} caras y {x} cruces', { c: carasUltima, x: e.ultima.length - carasUltima })}
        {!girando && e.ultima.length === 1 && (e.ultima[0] === 'cara' ? t('Ha salido cara') : t('Ha salido cruz'))}
      </div>

      <div className="htb-mon-datos">
        {(['cara', 'cruz'] as const).map(c => {
          const n = c === 'cara' ? e.caras : e.cruces;
          const f = fr ? fr[c] : 0;
          return (
            <div key={c} className="htb-mon-fila">
              <span className="htb-mon-nombre">{c === 'cara' ? t('Caras') : t('Cruces')}</span>
              <div className="htb-mon-barra" aria-hidden><div style={{ width: `${f * 100}%`, background: c === 'cara' ? '#e2b53f' : '#8fa3c7' }} /></div>
              <span className="htb-mon-n">{n}</span>
              <span className="htb-mon-f">{fr ? `${escribirDecimal(Math.round(f * 100) / 100, lang)} · ${pct(f)}` : '·'}</span>
            </div>
          );
        })}
        <div className="htb-nota">{t('{t} lanzamientos, {m} monedas en total', { t: e.tiradas, m: total })}</div>
      </div>

      <div className="htb-fila htb-barra">
        <BotonIcono nombre={t('Una moneda menos')} onClick={() => setE(x => cambiarCantidadMonedas(x, x.cantidad - 1))} disabled={e.cantidad <= 1 || girando}><Minus size={18} /></BotonIcono>
        <span className="htb-mon-cuantas" aria-live="polite">{t('Monedas: {n}', { n: e.cantidad })}</span>
        <BotonIcono nombre={t('Una moneda más')} onClick={() => setE(x => cambiarCantidadMonedas(x, x.cantidad + 1))} disabled={e.cantidad >= MAX_MONEDAS || girando}><Plus size={18} /></BotonIcono>
        <BotonPrincipal onClick={lanzar} disabled={girando}><Coins size={16} />{t('Lanzar')}</BotonPrincipal>
        <BotonSuave onClick={() => setE(reiniciarMonedas)} disabled={girando || e.tiradas === 0}><RotateCcw size={15} />{t('Empezar de nuevo')}</BotonSuave>
      </div>
    </div>
  );
}
