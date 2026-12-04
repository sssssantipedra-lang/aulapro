/**
 * Las piezas de «El ahorcado» (components/juegos/ElAhorcado.tsx y AhorcadoPanel.tsx; docs/JUEGOS_DISENO.md, apartados
 * 16.2, 16.7 y 16.11): el racimo de globos (siempre de código, para que se puedan contar y reventar), el personaje
 * colgado con su paracaídas, el cielo con su suelo (el charco o el montón de hojas; en ESO, una colchoneta), las
 * casillas de la palabra y el teclado de la lengua. **Nada violento**: ni horca ni cuerda al cuello; el personaje
 * cuelga de las manos y, sin globos, baja despacio en paracaídas.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Delete, Check, X, SkipForward } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import type { Casilla } from '../../lib/juegos/ahorcado';
import { HUECO_AHORCADO, enLetra } from '../../lib/juegos/ahorcadoVista';
import type { IndiceEquipo } from '../../lib/juegos/equipos';
import { Boton } from './Boton';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';

/* ── El racimo de globos ── */

/** Dónde va cada globo del racimo (hasta 9: 8 y el de ayuda), en un lienzo de 100 x 100, el centro del globo. */
const SITIOS: readonly [number, number][] = [
  [50, 30], [30, 38], [70, 38], [40, 16], [60, 16], [18, 22], [82, 22], [50, 6], [24, 6],
];
const ORO = '#facc15';
const COLORES = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#eab308'];

/**
 * Los globos de un personaje: `max` en total, de los que quedan `quedan` (los demás, reventados: el que acaba de
 * reventar sale con un «¡pop!» de trocitos de goma, sin restos). `dorado`: el último es de oro (el globo de ayuda de
 * quien va muy por detrás), y es el primero que revienta.
 */
export function Racimo({ max, quedan, dorado = false, className }: { max: number; quedan: number; dorado?: boolean; className?: string }) {
  const n = Math.min(SITIOS.length, Math.max(0, max));
  return (
    <svg className={`ah-racimo${className ? ` ${className}` : ''}`} viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="xMidYMax meet" width="100%" height="100%" overflow="visible">
      {Array.from({ length: n }, (_, k) => {
        const [x, y] = SITIOS[k];
        const fuera = k >= quedan;
        const color = dorado && k === n - 1 ? ORO : COLORES[k % COLORES.length];
        return (
          <g key={k} className={`ah-globo${fuera ? ' fuera' : ''}${dorado && k === n - 1 ? ' oro' : ''}`} style={{ '--k': k } as CSSProperties}>
            <path className="ah-hilo" d={`M${x} ${y + 13} Q ${(x + 50) / 2 + (x < 50 ? 3 : -3)} ${(y + 100) / 2} 50 100`} fill="none" stroke="#475569" strokeWidth={0.8} />
            <g className="ah-globo-g">
              <ellipse cx={x} cy={y} rx={10.5} ry={12.5} style={{ fill: color }} />
              <path className="ah-nudo" d={`M${x - 2} ${y + 13.5} L${x + 2} ${y + 13.5} L${x} ${y + 11.5} Z`} style={{ fill: color }} />
              <ellipse className="ah-brillo" cx={x - 3.5} cy={y - 4.5} rx={2.2} ry={3.6} fill="rgba(255,255,255,.6)" />
            </g>
            {/* El «¡pop!»: unos trocitos que salen y se van (solo al reventar) */}
            {fuera && (
              <g className="ah-pop">
                {[0, 1, 2, 3, 4, 5].map(j => <circle key={j} cx={x} cy={y} r={1.6} style={{ '--j': j, fill: color } as CSSProperties} />)}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** El paracaídas, abierto, que sustituye a los globos al quedarse sin ninguno. */
export function Paracaidas() {
  return (
    <svg className="ah-paracaidas" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <path className="ah-tela" d="M8 44 Q 50 -14 92 44 Q 81 36 71 44 Q 60 36 50 44 Q 40 36 29 44 Q 19 36 8 44 Z" />
      <path className="ah-gajos" d="M29 44 Q 36 10 50 6 M71 44 Q 64 10 50 6" />
      <path className="ah-cordel" d="M8 44 L50 100 M29 44 L50 100 M50 44 L50 100 M71 44 L50 100 M92 44 L50 100" />
    </svg>
  );
}

/** El suelo de código (el charco con sus ondas, o un montón de hojas de otoño); en ESO, la colchoneta. */
function Suelo({ tipo, salpica, eso }: { tipo: 'charco' | 'hojas'; salpica: boolean; eso: boolean }) {
  const img = useHueco(eso ? null : HUECO_AHORCADO(tipo));
  if (eso) return <span className="ah-suelo colchoneta" aria-hidden="true" />;
  if (img) return <img className={`ah-suelo img ${tipo}${salpica ? ' salpica' : ''}`} src={img} alt="" draggable={false} />;
  return (
    <span className={`ah-suelo ${tipo}${salpica ? ' salpica' : ''}`} aria-hidden="true">
      {tipo === 'hojas' ? [0, 1, 2, 3, 4, 5, 6].map(j => <span key={j} className="ah-hoja" style={{ '--j': j } as CSSProperties} />) : <span className="ah-onda" />}
    </span>
  );
}

/**
 * El cielo de un equipo: el paisaje (el dibujo del dueño, si está, o colinas y nubes de código), el personaje colgado
 * de su racimo a la altura que le dejan los globos (`altura`, de 0 a 1), y el suelo. `estado`: `cae` (se acabaron los
 * globos y baja en paracaídas), `abajo` (ya en el suelo), `sube` (resuelta: los globos lo suben y celebra).
 */
export function Cielo({ personaje, globosMax, globos, altura, estado, pose, suelo, eso, dorado, reducir, ancho, mirando }: {
  personaje: string; globosMax: number; globos: number; altura: number; estado: 'cuelga' | 'cae' | 'abajo' | 'sube';
  pose: PosePersonaje; suelo: 'charco' | 'hojas'; eso: boolean; dorado: boolean; reducir: boolean; ancho: boolean;
  mirando?: 'derecha' | 'izquierda';
}) {
  const fondo = useHueco(HUECO_AHORCADO(`cielo-${eso ? 'eso-' : ''}${ancho ? 'ancho' : 'alto'}`));
  return (
    <div className={`ah-cielo${fondo ? ' con-fondo' : ''}`} style={fondo ? { backgroundImage: `url(${fondo})` } : undefined} aria-hidden="true">
      {!fondo && !eso && (
        <>
          <span className="ah-nube n1" /><span className="ah-nube n2" />
          <span className="ah-colina c1" /><span className="ah-colina c2" />
        </>
      )}
      <Suelo tipo={suelo} salpica={estado === 'abajo' && !reducir} eso={eso} />
      <span className={`ah-colgado ${estado}`} style={{ '--alt': String(altura) } as CSSProperties}>
        <span className="ah-arriba">
          {estado === 'cae' || estado === 'abajo'
            ? <Paracaidas />
            : <Racimo max={globosMax} quedan={globos} dorado={dorado} />}
        </span>
        <span className="ah-pj">
          <Personaje id={personaje} pose={pose} alto="100%" reducir={reducir} mirando={mirando} />
        </span>
      </span>
    </div>
  );
}

/* ── La palabra en casillas ── */

/**
 * Las casillas de la palabra: una por letra con su raya debajo; lo que sale solo (espacio, guion, apóstrofo, punt
 * volat) va puesto y sin raya. Escribiendo «¡Lo sé!», lo escrito ocupa los huecos (en otro color). Acabada sin
 * resolver, las que faltaban salen con el borde discontinuo (`final`).
 */
export function Casillas({ casillas, escrito, minusculas, final, lang, etiqueta, grande = false }: {
  casillas: readonly Casilla[]; escrito: readonly string[] | null; minusculas: boolean; final: boolean; lang: string; etiqueta: string; grande?: boolean;
}) {
  let h = 0;
  return (
    <div className={`ah-casillas${grande ? ' grande' : ''}`} role="group" aria-label={etiqueta} lang={lang} style={{ '--n': casillas.length } as CSSProperties}>
      {casillas.map((c, k) => {
        if (c.tecla === null) {
          return <span key={k} className={`ah-casilla sola${c.char === ' ' ? ' espacio' : ''}`} aria-hidden="true">{c.char === ' ' ? '' : c.char}</span>;
        }
        if (c.visible) return <span key={k} className="ah-casilla vista" aria-hidden="true">{enLetra(c.char, minusculas)}</span>;
        const esc = escrito ? escrito[h] : undefined;
        h++;
        if (final) return <span key={k} className="ah-casilla falta" aria-hidden="true">{enLetra(c.char, minusculas)}</span>;
        return <span key={k} className={`ah-casilla hueco${esc ? ' escrita' : ''}${escrito && esc === undefined && h - 1 === escrito.length ? ' cursor' : ''}`} aria-hidden="true">{esc ? enLetra(esc, minusculas) : ''}</span>;
      })}
    </div>
  );
}

/* ── El teclado ── */

/**
 * El teclado en pantalla de un equipo: las letras de su lengua en orden (en filas de 7, 9 o 14, según el sitio), cada una marcada al
 * probarla (✓ si estaba, ✗ tachada si no; nunca solo por color), y a un lado «¡Lo sé!» o, escribiendo, «⌫»,
 * «Comprobar» y «Cancelar». Las letras son teclas de juego (`pointerdown`: varios dedos a la vez cuentan). Mientras el
 * teclado espera tras un fallo, las teclas se atenúan con una barra que se vacía (`espera`, de 1 a 0).
 *
 * Lo que no se puede pulsar va con `aria-disabled`, no con `disabled`: un botón que pasa a `disabled` pierde el foco
 * (se va a `body`) y quien juega con el tabulador tenía que volver a recorrer la página tras cada letra. Y al pasar de
 * «¡Lo sé!» a escribir con el teclado (Intro o espacio en el botón), el foco va a «Cancelar», y al volver, a «¡Lo sé!».
 */
export function Teclado({ teclas, estaban, noEstaban, escribiendo, espera, quieta, puedeComprobar, puedeBorrar, minusculas, lang, onLetra, onLoSe, onBorrar, onComprobar, onCancelar }: {
  teclas: readonly string[]; estaban: ReadonlySet<string>; noEstaban: ReadonlySet<string>; escribiendo: boolean;
  espera: number; quieta: boolean; puedeComprobar: boolean; puedeBorrar: boolean; minusculas: boolean; lang: string;
  onLetra: (t: string) => void; onLoSe: () => void; onBorrar: () => void; onComprobar: () => void; onCancelar: () => void;
}) {
  const { t } = useI18n();
  const esperando = espera > 0;
  const accionesRef = useRef<HTMLDivElement>(null);
  /** Si la última acción se hizo con el teclado sobre su botón: entonces el foco sigue al botón nuevo. */
  const conTeclado = useRef(false);
  useLayoutEffect(() => {
    if (!conTeclado.current) return;
    conTeclado.current = false;
    accionesRef.current?.querySelector<HTMLElement>(escribiendo ? '.ah-accion.cancelar' : '.ah-accion.lo-se')?.focus({ preventScroll: true });
  }, [escribiendo]);
  /** Apunta si la acción que cambia de modo se hizo con el teclado (se llama solo desde el manejador del botón). */
  const apuntarTeclado = useCallback((porTeclado: boolean) => { conTeclado.current = porTeclado; }, []);
  /** Un botón que no se puede pulsar: lo dice al lector de pantalla y no hace nada, pero no pierde el foco. */
  const accion = (bloqueada: boolean, hacer: () => void, cambiaModo = false) => ({
    'aria-disabled': bloqueada || undefined,
    onPulsar: (porTeclado: boolean) => {
      if (bloqueada) return;
      if (cambiaModo) apuntarTeclado(porTeclado);
      hacer();
    },
  });
  return (
    <div className={`ah-teclado${escribiendo ? ' escribiendo' : ''}${esperando ? ' espera' : ''}`} style={{ '--espera': String(espera) } as CSSProperties}>
      <div className="ah-letras" role="group" aria-label={t('Teclado')} lang={lang}>
        {teclas.map(x => {
          const esta = estaban.has(x), no = noEstaban.has(x);
          const probada = esta || no;
          const nombre = esta ? t('{l}, está', { l: x }) : no ? t('{l}, no está', { l: x }) : t('Letra {l}', { l: x });
          return (
            <Boton key={x} className={`ah-tecla${esta ? ' esta' : ''}${no ? ' no' : ''}`} aria-label={nombre} {...accion(quieta || (probada && !escribiendo), () => onLetra(x))}>
              <span className="ah-tecla-l">{enLetra(x, minusculas)}</span>
              {esta && <span className="ah-tecla-m" aria-hidden="true">✓</span>}
              {no && <span className="ah-tecla-m" aria-hidden="true">✗</span>}
            </Boton>
          );
        })}
      </div>
      <div className="ah-acciones" ref={accionesRef}>
        {escribiendo ? (
          <>
            <Boton className="ah-accion borrar" aria-label={t('Borrar la última letra')} title={t('Borrar la última letra')} {...accion(quieta || !puedeBorrar, onBorrar)}><Delete size={22} aria-hidden="true" /></Boton>
            <Boton className="ah-accion comprobar" {...accion(quieta || !puedeComprobar, onComprobar, true)}><Check size={22} aria-hidden="true" /><span>{t('Comprobar')}</span></Boton>
            <Boton className="ah-accion cancelar" {...accion(quieta, onCancelar, true)}><X size={20} aria-hidden="true" /><span>{t('Cancelar')}</span></Boton>
          </>
        ) : (
          <Boton className="ah-accion lo-se" {...accion(quieta, onLoSe, true)}>{t('¡Lo sé!')}</Boton>
        )}
      </div>
    </div>
  );
}

/* ── «Saltar palabra», del docente (en la franja del centro, nunca en la mitad de un equipo) ── */
export function BotonSaltarPalabra({ equipo, nombre, disabled, onSaltar }: { equipo: IndiceEquipo; nombre: string; disabled: boolean; onSaltar: () => void }) {
  const { t } = useI18n();
  const [armado, setArmado] = useState(false);
  useEffect(() => {
    if (!armado) return;
    const id = window.setTimeout(() => setArmado(false), 3000);
    return () => window.clearTimeout(id);
  }, [armado]);
  return (
    <Boton
      alSoltar className={`ah-saltar e${equipo}${armado ? ' armada' : ''}`} disabled={disabled}
      aria-label={t('Saltar palabra: {nombre}', { nombre })}
      title={armado ? t('Toca otra vez para saltar la palabra') : t('Saltar palabra: {nombre}', { nombre })}
      onPulsar={porTeclado => {
        if (!porTeclado && !armado) { setArmado(true); return; }
        setArmado(false);
        onSaltar();
      }}
    >
      <span className={`eq-forma e${equipo}`} aria-hidden="true">{equipo === 0 ? '●' : '◆'}</span>
      <SkipForward size={16} aria-hidden="true" />
    </Boton>
  );
}

/* ── Las portadas de código ── */

/** Un personaje colgado de su racimo, quieto, para las portadas y los dibujos de los ajustes. */
export function Colgado({ personaje, globos = 5, reducir, mirando, className, children }: {
  personaje: string; globos?: number; reducir?: boolean; mirando?: 'derecha' | 'izquierda'; className?: string; children?: ReactNode;
}) {
  return (
    <span className={`ah-colgado-mini${className ? ` ${className}` : ''}`} aria-hidden="true">
      <span className="ah-arriba"><Racimo max={globos} quedan={globos} /></span>
      <span className="ah-pj"><Personaje id={personaje} pose="quieto" alto="100%" reducir={reducir} mirando={mirando} /></span>
      {children}
    </span>
  );
}
