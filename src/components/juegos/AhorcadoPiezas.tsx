/**
 * Las piezas de «El ahorcado» (rehecho el 4-12-2026, petición del dueño: «una línea, la horca», sin globos ni
 * personajes, fondo blanco): la horca de líneas, las casillas de la palabra y el teclado de la lengua. Las usan
 * `ElAhorcado.tsx`, `AhorcadoPanel.tsx` y la portada de la galería (`GaleriaJuegos.tsx`), que no carga `ahorcado.css`:
 * por eso la horca lleva su trazo en atributos del SVG y no en la hoja de estilos.
 */
import type { CSSProperties } from 'react';
import { useI18n } from '../../i18n';
import type { Casilla, EstadoTecla } from '../../lib/juegos/ahorcado';
import { LIENZO_HORCA, TRAZOS_HORCA, enLetra, longitudTrazo } from '../../lib/juegos/ahorcadoVista';
import { filasDeTeclado, type LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import { Boton } from './Boton';

/* ── La horca ── */

/**
 * La horca de líneas: los `trazos` primeros de `TRAZOS_HORCA` en trazo oscuro, sin relleno ni cara (una figura de
 * palotes neutra). Los que aún no están no se dibujan, ni en gris (4-12-2026: el contorno de la figura entera desde
 * el principio anticipaba al ahorcado; los fallos que quedan ya se dicen con su número). Cada trazo que aparece se
 * dibuja con una animación corta de línea (`.ah-trazo.nuevo` en `ahorcado.css`), salvo los `inicial` primeros, que ya
 * están al empezar la palabra; con «reducir movimiento», sin animación.
 */
export function Horca({ trazos, inicial = 0, className, grosor = 5 }: {
  trazos: number; inicial?: number; className?: string; grosor?: number;
}) {
  return (
    <svg
      className={`ah-horca${className ? ` ${className}` : ''}`} viewBox={`0 0 ${LIENZO_HORCA.ancho} ${LIENZO_HORCA.alto}`}
      aria-hidden="true" preserveAspectRatio="xMidYMid meet" width="100%" height="100%"
      fill="none" strokeLinecap="round" strokeLinejoin="round" stroke="#1f2937" strokeWidth={grosor}
    >
      {TRAZOS_HORCA.slice(0, Math.max(0, trazos)).map((tr, k) => {
        const comun = {
          className: `ah-trazo${k >= inicial ? ' nuevo' : ''}`,
          style: { '--l': longitudTrazo(tr).toFixed(1) } as CSSProperties,
        };
        return tr.tipo === 'circulo'
          ? <circle key={tr.id} cx={tr.cx} cy={tr.cy} r={tr.r} {...comun} />
          : <line key={tr.id} x1={tr.x1} y1={tr.y1} x2={tr.x2} y2={tr.y2} {...comun} />;
      })}
    </svg>
  );
}

/* ── La palabra en casillas ── */

/** Las casillas de una palabra partidas en sus palabras (por los espacios), para no cortar ninguna a mitad. */
function trozosDeCasillas(casillas: readonly Casilla[]): Casilla[][] {
  const trozos: Casilla[][] = [[]];
  for (const c of casillas) {
    if (c.char === ' ') trozos.push([]);
    else trozos[trozos.length - 1].push(c);
  }
  return trozos.filter(x => x.length > 0);
}

/**
 * Las casillas de la palabra: una por letra con su raya debajo; lo que sale solo (guion, apóstrofo, punt volat) va
 * puesto y sin raya, y el espacio separa palabras, que nunca se parten. Las letras que dio la pista, en otro color
 * (`porPista`). Perdida la palabra (`final`), lo que no se descubrió sale en rojo con el borde discontinuo; acertada
 * con «Resolver», no (`final` falso: no es un error). La medida de cada
 * casilla sale del trozo más largo (`--n`): una palabra larga reduce la letra para caber.
 */
export function Casillas({ casillas, minusculas, final, lang, etiqueta, porPista = [] }: {
  casillas: readonly Casilla[]; minusculas: boolean; final: boolean; lang: string; etiqueta: string; porPista?: readonly string[];
}) {
  const trozos = trozosDeCasillas(casillas);
  const n = Math.max(1, ...trozos.map(x => x.length));
  return (
    <div className="ah-casillas" role="img" aria-label={etiqueta} lang={lang} style={{ '--n': n } as CSSProperties}>
      {trozos.map((tr, i) => (
        <span key={i} className="ah-trozo">
          {tr.map((c, k) => {
            if (c.tecla === null) return <span key={k} className="ah-casilla sola" aria-hidden="true">{c.char}</span>;
            if (!c.visible) return <span key={k} className="ah-casilla hueco" aria-hidden="true" />;
            const clase = final && !c.descubierta ? ' falta' : porPista.includes(c.tecla) ? ' pista' : '';
            return <span key={k} className={`ah-casilla vista${clase}`} aria-hidden="true">{enLetra(c.char, minusculas)}</span>;
          })}
        </span>
      ))}
    </div>
  );
}

/* ── El teclado ── */

/**
 * El teclado en pantalla de la lengua, en orden alfabético: cada tecla dicha sale marcada (✓ en verde si está; tachada
 * y en gris si no; nunca solo por color) y con `aria-pressed`. Lo que no se puede pulsar va con `aria-disabled`, no con
 * `disabled`: un botón que pasa a `disabled` pierde el foco y quien juega con el tabulador tendría que volver a
 * recorrer la página tras cada letra.
 */
export function Teclado({ lengua, porFila, estado, quieto, minusculas, lang, onLetra }: {
  lengua: LenguaAhorcado; porFila: 7 | 9; estado: (tecla: string) => EstadoTecla; quieto: boolean; minusculas: boolean; lang: string;
  onLetra: (tecla: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="ah-teclado" role="group" aria-label={t('Teclado')} lang={lang} style={{ '--cols': porFila } as CSSProperties}>
      {filasDeTeclado(lengua, porFila).map((fila, i) => (
        <div key={i} className="ah-fila">
          {fila.map(x => {
            const e = estado(x);
            const nombre = e === 'esta' ? t('{l}, está', { l: x }) : e === 'noEsta' ? t('{l}, no está', { l: x }) : t('Letra {l}', { l: x });
            const bloqueada = quieto || e !== 'libre';
            return (
              <Boton
                key={x} className={`ah-tecla${e === 'esta' ? ' esta' : e === 'noEsta' ? ' no' : ''}`} aria-label={nombre}
                aria-pressed={e !== 'libre'} aria-disabled={bloqueada || undefined}
                onPulsar={() => { if (!bloqueada) onLetra(x); }}
              >
                <span className="ah-tecla-l">{enLetra(x, minusculas)}</span>
                {e === 'esta' && <span className="ah-tecla-m" aria-hidden="true">✓</span>}
              </Boton>
            );
          })}
        </div>
      ))}
    </div>
  );
}
