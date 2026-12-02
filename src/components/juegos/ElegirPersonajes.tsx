/**
 * Elegir personaje (30-11-2026), común a los juegos para la clase: antes de jugar, cada equipo elige el suyo en una
 * rejilla grande, con los personajes corriendo en bucle y su nombre debajo. Los dos equipos eligen a la vez, cada uno
 * en su mitad (en horizontal, rojo a la izquierda y azul a la derecha; en vertical, cara a cara, con el azul arriba y
 * girado), y no pueden llevar el mismo: el del otro sale apagado con su nombre. La elección se recuerda en el
 * dispositivo y vale para todos los juegos (`useEleccionPersonajes`, `lib/juegos/eleccion.ts`).
 *
 * Una tarjeta se elige al levantar el dedo sin haberlo movido: el navegador no da `click` con dos dedos a la vez, y
 * así un dedo que desplaza la rejilla no elige lo que toca. Con el teclado, cada rejilla es un grupo de opciones: se
 * entra con el tabulador en el elegido y las flechas pasan al siguiente o al anterior (saltando el del otro equipo),
 * como en cualquier grupo de opciones; Intro o espacio también eligen. En la mitad girada, las flechas van al revés,
 * para que sigan a lo que se ve.
 *
 * Con `solo` (2-12-2026, «Individual» de «Saltasílabas»), una sola mitad a lo ancho, «Elige tu personaje» y ningún
 * personaje apagado: juega un solo río.
 */
import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { useI18n } from '../../i18n';
import type { EleccionPersonajes } from '../../lib/juegos/eleccion';
import { PERSONAJES, personajePorId, precargarPersonaje, type Personaje as DatosPersonaje } from '../../lib/juegos/personajes';
import type { Vista } from '../../lib/juegos/cuerda';
import { Boton } from './Boton';
import { Personaje } from './Personaje';

const COLOR = ['#dc2626', '#2563eb'] as const;
/** Lo que puede moverse un dedo y seguir contando como un toque. */
const TOLERANCIA = 14;

function Tarjeta({ p, sel, deOtro, color, colorOtro, reducir, desfase, foco, onElegir }: {
  p: DatosPersonaje; sel: boolean; deOtro: string | null; color: string; colorOtro: string; reducir?: boolean; desfase: number;
  /** La tarjeta que recibe el foco al abrirse la pantalla (el elegido del equipo rojo). */
  foco?: boolean;
  onElegir: () => void;
}) {
  const { t } = useI18n();
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  return (
    <button
      type="button" role="radio" aria-checked={sel} aria-disabled={deOtro ? true : undefined} tabIndex={sel ? 0 : -1}
      data-pj={p.id} data-foco={foco || undefined}
      className={`ep-tarjeta${sel ? ' sel' : ''}${deOtro ? ' cogido' : ''}`}
      style={{ '--ep-c': color, '--ep-otro': colorOtro } as CSSProperties}
      aria-label={deOtro ? t('{personaje}, lo lleva {equipo}', { personaje: t(p.nombre), equipo: deOtro }) : t(p.nombre)}
      onPointerDown={e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }}
      onPointerUp={e => {
        const ini = dedos.current.get(e.pointerId);
        dedos.current.delete(e.pointerId);
        if (ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < TOLERANCIA) onElegir();
      }}
      onPointerCancel={e => { dedos.current.delete(e.pointerId); }}
      onClick={e => { if (e.detail === 0) onElegir(); }}
    >
      <span className="ep-pj">
        <Personaje id={p.id} pose="carrera" alto="var(--ep-h)" reducir={reducir} desfase={desfase} />
      </span>
      <span className="ep-nom">{t(p.nombre)}</span>
      {sel && <span className="ep-marca" aria-hidden="true"><Check size={16} strokeWidth={3.5} /></span>}
      {deOtro && <span className="ep-de-otro" aria-hidden="true">{deOtro}</span>}
    </button>
  );
}

function Mitad({ equipo, eleccion, nombres, girada, reducir, onElegir, solo }: {
  equipo: 0 | 1; eleccion: EleccionPersonajes; nombres: readonly [string, string]; girada: boolean; reducir?: boolean;
  onElegir: (equipo: 0 | 1, id: string) => void;
  /** Sin otro equipo: ninguno sale apagado. */
  solo?: boolean;
}) {
  const { t } = useI18n();
  const otro = equipo === 0 ? 1 : 0;
  const mio = personajePorId(eleccion[equipo]) ?? PERSONAJES[0];
  const rejilla = useRef<HTMLDivElement>(null);
  /** Las flechas: al siguiente o al anterior que no lleve el otro equipo, y el foco va con él. */
  const conTeclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const libres = PERSONAJES.filter(x => solo || x.id !== eleccion[otro]);
    const k = libres.findIndex(x => x.id === eleccion[equipo]);
    const adelante = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const atras = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!adelante && !atras && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const paso = (adelante ? 1 : atras ? -1 : 0) * (girada ? -1 : 1);
    const destino = e.key === 'Home' ? libres[0] : e.key === 'End' ? libres[libres.length - 1] : libres[(k + paso + libres.length) % libres.length];
    onElegir(equipo, destino.id);
    rejilla.current?.querySelector<HTMLElement>(`[data-pj="${destino.id}"]`)?.focus();
  };
  return (
    <section
      className={`ep-mitad e${equipo}${girada ? ' girada' : ''}`} style={{ '--ep-c': COLOR[equipo] } as CSSProperties}
      aria-label={nombres[equipo]}
    >
      <div className="ep-cab">
        <span className="ep-elegido">
          {/* El elegido, en grande y corriendo; en horizontal, los dos se miran */}
          <Personaje key={mio.id} id={mio.id} pose="carrera" alto="var(--ep-grande)" mirando={equipo === 1 && !girada ? 'izquierda' : 'derecha'} reducir={reducir} />
        </span>
        <span className="ep-cab-t">
          {/* Con un solo río sin nombre propio, el nombre es el del personaje: no se repite */}
          {!(solo && nombres[equipo] === t(mio.nombre)) && <span className="ep-equipo">{nombres[equipo]}</span>}
          <span className="ep-pj-nombre" aria-live="polite">{t(mio.nombre)}</span>
          <span className="ep-pista">{t('Toca un personaje para elegirlo')}</span>
        </span>
      </div>
      <div ref={rejilla} className="ep-rejilla" role="radiogroup" aria-label={t('Personaje de {nombre}', { nombre: nombres[equipo] })} onKeyDown={conTeclas}>
        {PERSONAJES.map((p, k) => (
          <Tarjeta
            key={p.id} p={p} sel={eleccion[equipo] === p.id} deOtro={!solo && eleccion[otro] === p.id ? nombres[otro] : null}
            foco={equipo === 0 && eleccion[0] === p.id}
            color={COLOR[equipo]} colorOtro={COLOR[otro]} reducir={reducir} desfase={(k * 0.37) % 1}
            onElegir={() => onElegir(equipo, p.id)}
          />
        ))}
      </div>
    </section>
  );
}

export function ElegirPersonajes({ eleccion, onElegir, nombres, vista, barra, reducir, onListo, onVolver, solo }: {
  eleccion: EleccionPersonajes;
  onElegir: (equipo: 0 | 1, id: string) => void;
  nombres: readonly [string, string];
  vista: Vista;
  /** Los controles del juego (sonido, pantalla completa, salir), en la franja del centro. */
  barra?: ReactNode;
  reducir?: boolean;
  onListo: () => void;
  onVolver: () => void;
  /** Juega un solo río: una sola mitad, la del primer equipo. */
  solo?: boolean;
}) {
  const { t } = useI18n();
  // Las tiras de todos (quieto y carrera; la acción, solo de los elegidos al jugar), para que al elegir uno no tarde
  useEffect(() => { for (const p of PERSONAJES) precargarPersonaje(p.id); }, []);
  return (
    <div className="ep" data-vista={vista} data-solo={solo || undefined}>
      {(solo ? [0] as const : [1, 0] as const).map(i => (
        <Mitad key={i} equipo={i} eleccion={eleccion} nombres={nombres} girada={!solo && vista === 'cara' && i === 1} reducir={reducir} onElegir={onElegir} solo={solo} />
      ))}
      <div className="ep-centro">
        <Boton alSoltar className="cu-secundario ep-volver" aria-label={t('Volver')} onPulsar={onVolver}>
          <ArrowLeft size={20} aria-hidden="true" /><span>{t('Volver')}</span>
        </Boton>
        <h2 className="ep-titulo">{t(solo ? 'Elige tu personaje' : 'Cada equipo elige su personaje')}</h2>
        <Boton alSoltar className="cu-jugar ep-listos" onPulsar={onListo}><Play size={22} aria-hidden="true" />{t('¡Listos!')}</Boton>
        {barra}
      </div>
    </div>
  );
}
