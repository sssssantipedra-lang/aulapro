/**
 * «Marco de diez» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): uno o dos marcos de 2 × 5 donde
 * tocar una casilla pone o quita una ficha del color elegido (dos colores, para sumar), con el recuento a la vista o
 * escondido («¿Cuántas hay?»). La lógica es de `lib/manipulativos/marco.ts`.
 */
import { useRef, type CSSProperties } from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import { ESTADO_INICIAL_MARCO, conTamano, esEstadoMarco, recuento, tocarCasilla, type EstadoMarco } from '../../../lib/manipulativos/marco';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA, ColoresA } from './partesA';
import { useTamanoA } from './useTamanoA';

/** Rojo y amarillo, los colores de las fichas de dos caras del aula. */
const FICHAS = ['#dc2626', '#facc15'];

export default function MarcoDeDiez({ uid }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoMarco>(claveDatos(uid, 'marco10'), ESTADO_INICIAL_MARCO, esEstadoMarco);
  const caja = useRef<HTMLDivElement>(null);
  const { w, h } = useTamanoA(caja);
  const c = recuento(e.celdas, e.tam);

  // Dos marcos: uno encima de otro o uno al lado de otro, lo que deje las casillas más grandes
  const hueco = 14;
  const apilados = e.tam === 20 ? Math.min((w - 8) / 5, (h - hueco - 8) / 4) : 0;
  const juntos = e.tam === 20 ? Math.min((w - hueco - 8) / 10, (h - 8) / 2) : 0;
  const enColumna = e.tam === 20 && apilados >= juntos;
  const celda = Math.max(28, Math.floor(e.tam === 10 ? Math.min((w - 8) / 5, (h - 8) / 2) : Math.max(apilados, juntos)));
  const colores = [{ hex: FICHAS[0], nombre: t('Fichas rojas') }, { hex: FICHAS[1], nombre: t('Fichas amarillas') }];
  const nombreFicha = (v: number) => (v === 1 ? t('ficha roja') : v === 2 ? t('ficha amarilla') : t('vacía'));

  const marco = (desde: number) => (
    <div className="hta-marco" role="group" aria-label={desde === 0 ? t('Primer marco') : t('Segundo marco')}>
      {e.celdas.slice(desde, desde + 10).map((v, j) => {
        const i = desde + j;
        return (
          <button
            key={i}
            type="button"
            className="hta-celda"
            aria-label={t('Casilla {n}: {estado}', { n: i + 1, estado: nombreFicha(v) })}
            onClick={() => setE(x => ({ ...x, celdas: tocarCasilla(x.celdas, i, x.color) }))}
          >
            {v > 0 && <span className="hta-ficha" style={{ background: FICHAS[v - 1] }} />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="hta-raiz">
      <div className="hta-cifra" aria-live="polite" style={{ fontSize: Math.max(22, Math.min(48, celda * 0.45)), minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {e.verCuenta ? (
          c.uno > 0 && c.dos > 0
            ? <span><span style={{ color: 'var(--pz-ac)' }}>{c.uno}</span> + {c.dos} = {c.total}</span>
            : <span>{c.total}</span>
        ) : (
          <BotonA titulo={t('¿Cuántas hay?')} texto={t('¿Cuántas hay?')} principal onClick={() => setE(x => ({ ...x, verCuenta: true }))} />
        )}
      </div>
      <div ref={caja} className="hta-lienzo">
        <div className="hta-marcos" style={{ ['--hta-celda' as string]: `${celda}px`, flexDirection: enColumna ? 'column' : 'row' } as CSSProperties}>
          {marco(0)}
          {e.tam === 20 && marco(10)}
        </div>
      </div>
      <BarraA etiqueta={t('Controles del marco de diez')}>
        <ColoresA grupo={t('Color de las fichas')} colores={colores} elegido={e.color - 1} onElegir={i => setE(x => ({ ...x, color: i === 0 ? 1 : 2 }))} />
        <BotonA titulo={t('Dos marcos de diez')} texto="20" activo={e.tam === 20} onClick={() => setE(x => conTamano(x, x.tam === 10 ? 20 : 10))} />
        <BotonA titulo={e.verCuenta ? t('Ocultar el recuento') : t('Ver el recuento')} activo={!e.verCuenta} onClick={() => setE(x => ({ ...x, verCuenta: !x.verCuenta }))}>
          {e.verCuenta ? <Eye size={18} /> : <EyeOff size={18} />}
        </BotonA>
        <BotonA titulo={t('Vaciar el marco')} onClick={() => setE(x => ({ ...x, celdas: Array(20).fill(0) }))} disabled={c.total === 0}><Trash2 size={18} /></BotonA>
      </BarraA>
    </div>
  );
}
