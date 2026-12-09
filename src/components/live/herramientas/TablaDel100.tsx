/**
 * «Tabla del 100» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): del 1 al 100 o del 0 al 99, con
 * casillas que se colorean (cuatro colores y la goma), los múltiplos de un número resaltados y los números ocultos
 * que se destapan de uno en uno. La lógica es de `lib/manipulativos/tabla100.ts`.
 */
import { useRef, type CSSProperties } from 'react';
import { Eraser, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  CASILLAS, ESTADO_INICIAL_TABLA, esEstadoTabla100, esMultiplo, numeroDeCasilla, tocarCasilla, type EstadoTabla100,
} from '../../../lib/manipulativos/tabla100';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA, ColoresA, ElegirA } from './partesA';
import { useTamanoA } from './useTamanoA';

/** Colores claros: el número va en azul muy oscuro encima (contraste de más de 7:1 en los cuatro). */
const PINTURAS = ['#fca5a5', '#93c5fd', '#86efac', '#fde047'];

export default function TablaDel100({ uid }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoTabla100>(claveDatos(uid, 'tabla100'), ESTADO_INICIAL_TABLA, esEstadoTabla100);
  /** El color con el que se pinta: 1 a 4, o 0 para borrar. Solo de esta pantalla. */
  const [pincel, setPincel] = usePersistido<number>(claveDatos(uid, 'pincel'), 1, (x): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 4);
  const caja = useRef<HTMLDivElement>(null);
  const { w, h } = useTamanoA(caja);
  const celda = Math.max(24, Math.floor(Math.min((w - 6) / 10, (h - 6) / 10)));
  const nombres = [t('Rojo'), t('Azul'), t('Verde'), t('Amarillo')];
  const colores = PINTURAS.map((hex, i) => ({ hex, nombre: t('Pintar de {color}', { color: nombres[i].toLowerCase() }) }));

  return (
    <div className="hta-raiz">
      <div ref={caja} className="hta-lienzo" style={{ display: 'flex' }}>
        <div className="hta-tabla" role="group" aria-label={t('Tabla del 100')} style={{ ['--hta-celda' as string]: `${celda}px` } as CSSProperties}>
          {Array.from({ length: CASILLAS }, (_, i) => {
            const n = numeroDeCasilla(i, e.inicio);
            const tapada = e.ocultos && !e.destapadas.includes(i);
            const color = e.colores[i];
            const multiplo = e.multiplos !== null && esMultiplo(n, e.multiplos);
            const estilo: CSSProperties = color > 0 ? { background: PINTURAS[color - 1], color: '#0b1220' } : {};
            return (
              <button
                key={i}
                type="button"
                className={`hta-celda${multiplo ? ' hta-multiplo' : ''}${tapada ? ' hta-tapada' : ''}`}
                style={estilo}
                aria-label={tapada ? t('Casilla oculta {n}', { n: i + 1 }) : String(n)}
                onClick={() => setE(x => tocarCasilla(x, i, pincel))}
              >
                {!tapada && n}
              </button>
            );
          })}
        </div>
      </div>
      <BarraA etiqueta={t('Controles de la tabla del 100')}>
        <ColoresA
          grupo={t('Color para pintar')}
          colores={colores}
          elegido={pincel - 1}
          onElegir={i => setPincel(i + 1)}
          extra={(
            <button type="button" className={`hta-muestra${pincel === 0 ? ' hta-muestra-on' : ''}`} title={t('Borrar el color')} aria-label={t('Borrar el color')} aria-pressed={pincel === 0} onClick={() => setPincel(0)}>
              <Eraser size={20} />
            </button>
          )}
        />
        <ElegirA
          titulo={t('Múltiplos de…')}
          valor={e.multiplos === null ? '' : String(e.multiplos)}
          opciones={[{ valor: '', texto: t('Sin múltiplos') }, ...Array.from({ length: 9 }, (_, i) => ({ valor: String(i + 2), texto: t('Múltiplos de {n}', { n: i + 2 }) }))]}
          onCambiar={v => setE(x => ({ ...x, multiplos: v === '' ? null : Number(v) }))}
        />
        <BotonA titulo={t('Ocultar los números')} activo={e.ocultos} onClick={() => setE(x => ({ ...x, ocultos: !x.ocultos, destapadas: [] }))}>
          {e.ocultos ? <EyeOff size={18} /> : <Eye size={18} />}
        </BotonA>
        <BotonA
          titulo={e.inicio === 1 ? t('Empezar en el 0') : t('Empezar en el 1')}
          texto={e.inicio === 1 ? t('Del {a} al {b}', { a: 1, b: 100 }) : t('Del {a} al {b}', { a: 0, b: 99 })}
          onClick={() => setE(x => ({ ...x, inicio: x.inicio === 1 ? 0 : 1 }))}
        />
        <BotonA titulo={t('Vaciar la tabla')} onClick={() => setE(x => ({ ...x, colores: Array(CASILLAS).fill(0), destapadas: [] }))}><Trash2 size={18} /></BotonA>
      </BarraA>
    </div>
  );
}
