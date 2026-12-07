import { Plus, Minus, X, Eraser, ChartColumn, ChartBar } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  RECUENTO_INICIAL, esEstadoRecuento, contar, renombrar, anadirCategoria, quitarCategoria, vaciarRecuento,
  totalRecuento, marcasDeRecuento, marcasDelEje, COLORES_RECUENTO, MAX_CATEGORIAS, MIN_CATEGORIAS, MAX_NOMBRE, MAX_CUENTA,
  type EstadoRecuento,
} from '../../../lib/manipulativos/recuento';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

/** Las marcas de recuento: palotes de cinco en cinco, el quinto cruzado. */
function Marcas({ n, color }: { n: number; color: string }) {
  const { grupos, sueltas } = marcasDeRecuento(n);
  const muestra = Math.min(grupos, 8); // a partir de 40, solo se dibujan ocho grupos y se dice el número
  const ancho = (muestra + (sueltas ? 1 : 0)) * 30 || 1;
  return (
    <svg viewBox={`0 0 ${ancho} 28`} className="htb-rec-marcas" aria-hidden preserveAspectRatio="xMinYMid meet">
      {Array.from({ length: muestra }, (_, g) => (
        <g key={g} transform={`translate(${g * 30} 0)`}>
          {[0, 1, 2, 3].map(k => <line key={k} x1={3 + k * 5} y1={4} x2={3 + k * 5} y2={24} stroke={color} strokeWidth={2.5} strokeLinecap="round" />)}
          <line x1={0} y1={20} x2={22} y2={8} className="htb-tinta-trazo" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      ))}
      {sueltas > 0 && (
        <g transform={`translate(${muestra * 30} 0)`}>
          {Array.from({ length: sueltas }, (_, k) => <line key={k} x1={3 + k * 5} y1={4} x2={3 + k * 5} y2={24} stroke={color} strokeWidth={2.5} strokeLinecap="round" />)}
        </g>
      )}
    </svg>
  );
}

function Grafico({ e, nombres }: { e: EstadoRecuento; nombres: string[] }) {
  const { t } = useI18n();
  const max = Math.max(0, ...e.categorias.map(c => c.n));
  const eje = marcasDelEje(max);
  const vertical = e.orientacion === 'vertical';
  const N = e.categorias.length;
  const W = 320, H = 220, IZQ = vertical ? 34 : 86, ABAJO = vertical ? 36 : 22, ARRIBA = 10, DCHA = 12;
  const anchoUtil = W - IZQ - DCHA, altoUtil = H - ARRIBA - ABAJO;
  const hueco = (vertical ? anchoUtil : altoUtil) / N;
  const grosor = Math.min(56, hueco * 0.7);
  const corto = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  const descripcion = e.categorias.map((c, i) => `${nombres[i]}: ${c.n}`).join(', ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="htb-rec-grafico" role="img"
      aria-label={t('Gráfico de barras: {datos}', { datos: descripcion })}>
      {eje.marcas.map(m => {
        const f = m / eje.tope;
        return vertical ? (
          <g key={m}>
            <line x1={IZQ} x2={W - DCHA} y1={ARRIBA + altoUtil * (1 - f)} y2={ARRIBA + altoUtil * (1 - f)} className="htb-tinta-trazo" strokeOpacity={m === 0 ? 0.6 : 0.15} strokeWidth={m === 0 ? 2 : 1} />
            <text x={IZQ - 6} y={ARRIBA + altoUtil * (1 - f) + 4} textAnchor="end" fontSize={12} fontWeight={700} className="htb-tinta-texto" fillOpacity={0.7}>{m}</text>
          </g>
        ) : (
          <g key={m}>
            <line y1={ARRIBA} y2={H - ABAJO} x1={IZQ + anchoUtil * f} x2={IZQ + anchoUtil * f} className="htb-tinta-trazo" strokeOpacity={m === 0 ? 0.6 : 0.15} strokeWidth={m === 0 ? 2 : 1} />
            <text y={H - ABAJO + 15} x={IZQ + anchoUtil * f} textAnchor="middle" fontSize={12} fontWeight={700} className="htb-tinta-texto" fillOpacity={0.7}>{m}</text>
          </g>
        );
      })}
      {e.categorias.map((c, i) => {
        const color = COLORES_RECUENTO[i % COLORES_RECUENTO.length];
        const f = c.n / eje.tope;
        const centro = (vertical ? IZQ : ARRIBA) + hueco * (i + 0.5);
        if (vertical) {
          const alto = altoUtil * f;
          return (
            <g key={c.id}>
              <rect className="htb-rec-barra" x={centro - grosor / 2} y={ARRIBA + altoUtil - alto} width={grosor} height={alto} rx={3} fill={color} />
              {c.n > 0 && <text x={centro} y={ARRIBA + altoUtil - alto - 4} textAnchor="middle" fontSize={13} fontWeight={800} className="htb-tinta-texto">{c.n}</text>}
              <text x={centro} y={H - ABAJO + 16} textAnchor="middle" fontSize={11.5} fontWeight={700} className="htb-tinta-texto">{corto(nombres[i], Math.max(4, Math.floor(hueco / 7)))}</text>
            </g>
          );
        }
        const largo = anchoUtil * f;
        return (
          <g key={c.id}>
            <rect className="htb-rec-barra" x={IZQ} y={centro - grosor / 2} width={largo} height={grosor} rx={3} fill={color} />
            {c.n > 0 && <text x={IZQ + largo + 4} y={centro + 4} fontSize={13} fontWeight={800} className="htb-tinta-texto">{c.n}</text>}
            <text x={IZQ - 6} y={centro + 4} textAnchor="end" fontSize={11.5} fontWeight={700} className="htb-tinta-texto">{corto(nombres[i], 12)}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Recuento({ uid, tono }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoRecuento>(claveDatos(uid, 'recuento'), RECUENTO_INICIAL, esEstadoRecuento);
  const nombres = e.categorias.map((c, i) => c.nombre.trim() || t('Grupo {n}', { n: i + 1 }));

  return (
    <div className="htb htb-recuento" data-tono={tono}>
      <div className="htb-rec-cuerpo">
        <ul className="htb-rec-lista">
          {e.categorias.map((c, i) => {
            const color = COLORES_RECUENTO[i % COLORES_RECUENTO.length];
            return (
              <li key={c.id} className="htb-rec-fila" style={{ borderLeftColor: color }}>
                <div className="htb-rec-cabeza">
                  <input value={c.nombre} maxLength={MAX_NOMBRE} onChange={ev => setE(x => renombrar(x, c.id, ev.target.value))}
                    placeholder={t('Grupo {n}', { n: i + 1 })} aria-label={t('Nombre del grupo {n}', { n: i + 1 })} className="htb-campo htb-rec-nombre" />
                  <BotonIcono pequeno nombre={t('Restar uno a {nombre}', { nombre: nombres[i] })} onClick={() => setE(x => contar(x, c.id, -1))} disabled={c.n <= 0}><Minus size={16} /></BotonIcono>
                  <span className="htb-rec-n" aria-live="polite" aria-label={t('{nombre}: {n}', { nombre: nombres[i], n: c.n })}>{c.n}</span>
                  <BotonIcono pequeno nombre={t('Sumar uno a {nombre}', { nombre: nombres[i] })} onClick={() => setE(x => contar(x, c.id, 1))} disabled={c.n >= MAX_CUENTA}><Plus size={16} /></BotonIcono>
                  {e.categorias.length > MIN_CATEGORIAS && (
                    <button type="button" className="htb-quitar" onClick={() => setE(x => quitarCategoria(x, c.id))}
                      aria-label={t('Quitar el grupo {nombre}', { nombre: nombres[i] })} title={t('Quitar el grupo {nombre}', { nombre: nombres[i] })}><X size={15} /></button>
                  )}
                </div>
                {c.n > 0 && <Marcas n={c.n} color={color} />}
              </li>
            );
          })}
        </ul>
        <div className="htb-rec-grafico-caja">
          <Grafico e={e} nombres={nombres} />
        </div>
      </div>

      <div className="htb-fila htb-barra">
        <BotonSuave onClick={() => setE(anadirCategoria)} disabled={e.categorias.length >= MAX_CATEGORIAS}><Plus size={15} />{t('Añadir un grupo')}</BotonSuave>
        <BotonIcono nombre={t('Barras verticales')} pulsado={e.orientacion === 'vertical'} onClick={() => setE(x => ({ ...x, orientacion: 'vertical' }))}><ChartColumn size={18} /></BotonIcono>
        <BotonIcono nombre={t('Barras horizontales')} pulsado={e.orientacion === 'horizontal'} onClick={() => setE(x => ({ ...x, orientacion: 'horizontal' }))}><ChartBar size={18} /></BotonIcono>
        <span className="htb-nota">{t('Total: {n}', { n: totalRecuento(e) })}</span>
        <BotonSuave onClick={() => setE(vaciarRecuento)} disabled={totalRecuento(e) === 0} nombre={t('Poner todas las cuentas a cero')}><Eraser size={15} />{t('Vaciar')}</BotonSuave>
      </div>
    </div>
  );
}
