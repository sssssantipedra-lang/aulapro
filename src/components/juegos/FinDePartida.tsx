/**
 * El final de una partida (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.2, paso 6), común a los juegos:
 * el trofeo, los dos personajes (el que gana celebra; el otro, triste y más pequeño), el resultado, el «Repaso» y los
 * botones «Jugar otra vez», «Revancha con las difíciles» (solo si hay algo fallado que repasar) y «Cambiar el nivel».
 *
 * Los botones esperan `ESPERA_FIN` (1,5 s) desde que aparece el final: un toque que seguía de la partida no empieza
 * otra sin querer; pasado ese rato, el foco va a «Jugar otra vez». Cara a cara, el trofeo y quién gana salen también
 * arriba y girados, para el equipo de enfrente. El lector de pantalla anuncia solo quién gana (no el repaso entero).
 * El confeti y la fanfarria los pone cada juego (tiene el lienzo y el sonido).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Flame, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../../i18n';
import type { Vista } from '../../lib/juegos/vista';
import type { IdiomaVoz } from '../../lib/juegos/voz';
import { Boton } from './Boton';
import type { IndiceEquipo } from './DosEquipos';
import { Personaje } from './Personaje';
import { Repaso, type ItemRepaso } from './Repaso';

/** Lo que tardan en poder pulsarse los botones del final. */
export const ESPERA_FIN = 1500;

export interface PropsFinDePartida {
  vista: Vista;
  /** Quién gana: un equipo, o los dos si es empate. */
  ganador: readonly IndiceEquipo[];
  nombres: readonly [string, string];
  /** Los personajes elegidos; sin ellos, `figura` (la cuerda lleva sus robots). */
  personajes?: readonly [string, string];
  figura?: ReactNode;
  /** El trofeo: el dibujo del juego (su hueco de imagen) o, sin él, 🏆. */
  trofeo?: ReactNode;
  /** El resultado, una línea por equipo («Equipo rojo: 3 puntos»). */
  datos: readonly ReactNode[];
  /** Lo fallado de cada equipo; sin él, no hay «Repaso». */
  repaso?: readonly [readonly ItemRepaso[], readonly ItemRepaso[]];
  /** El idioma del contenido del repaso y si se ofrece leerlo. */
  idiomaRepaso?: IdiomaVoz | null;
  /** El de sus reglas, si es otro (`null`: el de la app). */
  idiomaReglaRepaso?: IdiomaVoz | null;
  vozRepaso?: boolean;
  /** Los controles (sonido, pantalla completa, salir). */
  barra?: ReactNode;
  reducir?: boolean;
  onOtraVez: () => void;
  /** «Revancha con las difíciles»: sin él (o sin nada fallado), el botón no sale. */
  onRevancha?: () => void;
  onCambiarNivel: () => void;
  className?: string;
  /** El título del que gana, con `{nombre}` (de partida, «¡Victoria de {nombre}!»; con los nombres de partida queda
   * sin artículo, así que un juego puede pedir «¡Gana {nombre}!»). */
  titulo?: string;
}

export function FinDePartida(p: PropsFinDePartida) {
  const { t } = useI18n();
  const [listo, setListo] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setListo(true), ESPERA_FIN);
    return () => window.clearTimeout(id);
  }, []);
  // Ya se puede pulsar: el foco, a «Jugar otra vez» (antes estaba deshabilitado y no se podía enfocar)
  useEffect(() => { if (listo) caja.current?.querySelector<HTMLElement>('.cu-jugar')?.focus({ preventScroll: true }); }, [listo]);
  const empate = p.ganador.length !== 1;
  const clase = empate ? 'ambos' : p.ganador[0] === 0 ? 'rojo' : 'azul';
  const titulo = empate ? t('¡Empate!') : t(p.titulo ?? '¡Victoria de {nombre}!', { nombre: p.nombres[p.ganador[0]] });
  const trofeo = p.trofeo ?? <span className="cu-trofeo" aria-hidden="true">🏆</span>;
  const hayFallos = !!p.repaso && p.repaso[0].length + p.repaso[1].length > 0;

  return (
    <div className={`cu-fin fp${p.className ? ` ${p.className}` : ''}`}>
      {p.barra && <div className="cu-barra-fija">{p.barra}</div>}
      {p.vista === 'cara' && (
        <div className={`cu-fin-espejo ${clase}`} aria-hidden="true">
          {trofeo}
          <span className="cu-fin-t">{titulo}</span>
        </div>
      )}
      <div ref={caja} className={`cu-fin-caja fp-caja ${clase}${p.repaso ? ' con-repaso' : ''}${listo ? '' : ' espera'}`}>
        <span className="fp-trofeo">{trofeo}</span>
        {p.personajes ? (
          <span className="fp-personajes">
            {/* Quien gana, celebrando; quien pierde, más pequeño y triste */}
            {([0, 1] as const).map(i => {
              const gana = p.ganador.includes(i);
              return (
                <span key={i} className={`fp-pj${gana ? ' gana' : ''}`}>
                  <Personaje id={p.personajes![i]} pose={gana ? 'celebra' : 'triste'} alto={gana ? 'var(--fp-pj)' : 'calc(var(--fp-pj) * .7)'} mirando={i === 1 ? 'izquierda' : 'derecha'} reducir={p.reducir} />
                </span>
              );
            })}
          </span>
        ) : p.figura}
        <h2 className="cu-fin-t" aria-live="polite">{titulo}</h2>
        <p className="cu-fin-datos">{p.datos.map((d, k) => <span key={k}>{d}</span>)}</p>
        <div className="cu-fin-botones">
          <Boton alSoltar disabled={!listo} className="cu-jugar" onPulsar={p.onOtraVez}><RotateCcw size={22} aria-hidden="true" />{t('Jugar otra vez')}</Boton>
          {p.onRevancha && hayFallos && (
            <Boton alSoltar disabled={!listo} className="cu-secundario fp-revancha" onPulsar={p.onRevancha}><Flame size={20} aria-hidden="true" />{t('Revancha con las difíciles')}</Boton>
          )}
          <Boton alSoltar disabled={!listo} className="cu-secundario" onPulsar={p.onCambiarNivel}><SlidersHorizontal size={20} aria-hidden="true" />{t('Cambiar el nivel')}</Boton>
        </div>
        {/* Después de los botones: en un móvil, sin desplazar, se puede volver a jugar; en horizontal, a la derecha */}
        {p.repaso && <Repaso items={p.repaso} nombres={p.nombres} idioma={p.idiomaRepaso ?? null} idiomaRegla={p.idiomaReglaRepaso} conVoz={p.vozRepaso ?? true} />}
      </div>
    </div>
  );
}
