/**
 * Dos equipos en la misma pantalla (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.3): lo común a todos los
 * juegos de la galería.
 *
 * - **Vistas** (`lib/juegos/vista.ts`): en horizontal, dos mitades (rojo a la izquierda, azul a la derecha, con el
 *   centro arriba) o, con `disposicion="columnas"`, tres columnas con lo compartido en medio (la cuerda, Encaixa); en
 *   vertical, cara a cara, con el azul arriba y **girado 180°**. Quien pinta cada equipo recibe si está girado, para
 *   dar la vuelta a lo que dependa de la orientación (las coordenadas de un arrastre, `useArrastre` con `girada`).
 * - **Cada equipo es una región** con su nombre y su zona `aria-live` («Rojo: acierto, camión, con tilde»).
 * - **Color y forma**: rojo con círculo (●) y azul con rombo (◆) (`FORMA_EQUIPO`, `MarcaEquipo`): nunca solo por color.
 * - **El botón de la vista** (`BotonVista`, con `useVista` de `usoJuego.ts`) solo sale si la otra vista cabe, y lo elegido a mano vale
 *   mientras no se gire la pantalla.
 * Encima (`children`) van la cuenta atrás (`CuentaAtras`) y el final (`FinDePartida`).
 */
import type { CSSProperties, ReactNode } from 'react';
import { Columns2, Columns3, Smartphone } from 'lucide-react';
import { useI18n } from '../../i18n';
import type { Vista } from '../../lib/juegos/vista';
import { Boton } from './Boton';

import { COLOR_EQUIPO, FORMA_EQUIPO, type IndiceEquipo } from '../../lib/juegos/equipos';

export type { IndiceEquipo } from '../../lib/juegos/equipos';

/** La forma del equipo (● o ◆) en su color: en marcadores, anillos y avisos. Decorativa: el texto dice el equipo. */
export function MarcaEquipo({ equipo, className }: { equipo: IndiceEquipo; className?: string }) {
  return <span className={`eq-forma e${equipo}${className ? ` ${className}` : ''}`} aria-hidden="true">{FORMA_EQUIPO[equipo]}</span>;
}

/** El botón de cambiar la vista, para la barra de controles. No sale si la otra vista no cabe. */
export function BotonVista({ vista, puedeCambiar, onCambiar, disposicion = 'mitades' }: {
  vista: Vista; puedeCambiar: boolean; onCambiar: () => void; disposicion?: 'mitades' | 'columnas';
}) {
  const { t } = useI18n();
  if (!puedeCambiar) return null;
  const texto = vista === 'cara' ? t(disposicion === 'columnas' ? 'Ver en tres columnas' : 'Ver en dos mitades') : t('Ver cara a cara');
  const Icono = vista === 'cara' ? (disposicion === 'columnas' ? Columns3 : Columns2) : Smartphone;
  return <Boton alSoltar className="cu-ico" aria-label={texto} title={texto} onPulsar={onCambiar}><Icono size={22} /></Boton>;
}

export interface PropsDosEquipos {
  vista: Vista;
  /** Dos mitades (de partida) o tres columnas con lo compartido en `centro`. */
  disposicion?: 'mitades' | 'columnas';
  /** El nombre de cada equipo: el de su región. */
  nombres: readonly [string, string];
  /** Lo de cada equipo. `girado`: se ve desde el otro lado (cara a cara, el azul). */
  equipo: (i: IndiceEquipo, girado: boolean) => ReactNode;
  /** En dos mitades, la franja de arriba (o del medio, cara a cara); en columnas, la columna del centro. */
  centro?: ReactNode;
  /** Lo último que ha pasado a cada equipo, para el lector de pantalla. */
  avisos?: readonly [string, string];
  className?: string;
  /** Encima de todo: la cuenta atrás, el final. */
  children?: ReactNode;
}

export function DosEquipos({ vista, disposicion = 'mitades', nombres, equipo, centro, avisos, className, children }: PropsDosEquipos) {
  // El orden del documento sigue a lo que se ve: cara a cara, el azul (arriba) primero
  const orden: IndiceEquipo[] = vista === 'cara' ? [1, 0] : [0, 1];
  return (
    <div className={`de${className ? ` ${className}` : ''}`} data-vista={vista} data-disposicion={disposicion}>
      {orden.map(i => {
        const girado = vista === 'cara' && i === 1;
        return (
          <section
            key={i} className={`de-equipo e${i}${girado ? ' girada' : ''}`} aria-label={nombres[i]}
            style={{ '--eq-c': COLOR_EQUIPO[i] } as CSSProperties}
          >
            {equipo(i, girado)}
            <span className="sr-only" role="status" aria-live="polite">{avisos?.[i] ?? ''}</span>
          </section>
        );
      })}
      {centro !== undefined && <div className="de-centro">{centro}</div>}
      {children}
    </div>
  );
}
