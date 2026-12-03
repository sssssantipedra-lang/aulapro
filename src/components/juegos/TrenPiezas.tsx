/**
 * Los dibujos de código de «El tren de las frases» (components/juegos/ElTrenDeLasFrases.tsx): la locomotora con el
 * color de su equipo, el escenario (campo y vía en Primaria; plano de metro en ESO), la escena de la estación (los
 * dibujos del catálogo colocados por el código: el sujeto, una vez en singular y dos o tres en plural, con la animación
 * de su verbo, sobre el lugar y con el objeto si tiene dibujo), el rotulado de ESO y la portada.
 *
 * Huecos de imagen (`public/juegos/tren/`, tabla en docs/JUEGOS.md): si están, se usan; si no, se pinta lo de aquí.
 */
import type { CSSProperties, ReactNode } from 'react';
import { useI18n } from '../../i18n';
import type { Analisis, Vagon } from '../../lib/juegos/trenFrase';
import { HUECO_TREN, SIGNO, actoresDe } from '../../lib/juegos/trenDibujos';
import { NOMBRE_FUNCION, NOMBRE_RELACION } from '../../lib/juegos/trenFrase';
import type { IndiceEquipo } from '../../lib/juegos/equipos';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';

const ILUS = (id: string) => `ilustraciones/${id}.webp`;

/** La locomotora, de lado y mirando a la derecha, con el color de su equipo y el humo cuando arranca. */
export function Locomotora({ equipo, eso, humo, cartel }: { equipo: IndiceEquipo; eso: boolean; humo?: boolean; cartel?: string | null }) {
  const img = useHueco(eso ? null : HUECO_TREN('locomotora'));
  return (
    <span className={`tr-loco-dib e${equipo}${eso ? ' eso' : ''}${humo ? ' humo' : ''}`} aria-hidden="true">
      {img ? <img src={img} alt="" draggable={false} /> : eso ? (
        <svg viewBox="0 0 120 64">
          <rect x="4" y="10" width="108" height="40" rx="14" className="tr-loco-cuerpo" />
          <rect x="74" y="18" width="26" height="16" rx="4" className="tr-loco-ventana" />
          <rect x="16" y="18" width="20" height="16" rx="3" className="tr-loco-ventana" />
          <rect x="40" y="18" width="20" height="16" rx="3" className="tr-loco-ventana" />
          <circle cx="28" cy="54" r="7" className="tr-rueda" /><circle cx="90" cy="54" r="7" className="tr-rueda" />
        </svg>
      ) : (
        <svg viewBox="0 0 120 80">
          <rect x="6" y="22" width="34" height="38" rx="4" className="tr-loco-cabina" />
          <rect x="11" y="28" width="24" height="14" rx="3" className="tr-loco-ventana" />
          <rect x="2" y="18" width="42" height="7" rx="3" className="tr-loco-techo" />
          <rect x="38" y="34" width="66" height="26" rx="12" className="tr-loco-cuerpo" />
          <rect x="74" y="16" width="12" height="20" rx="3" className="tr-loco-chimenea" />
          <rect x="70" y="12" width="20" height="7" rx="3" className="tr-loco-techo" />
          <path d="M104 48 L116 60 L100 60 Z" className="tr-loco-quitapiedras" />
          <circle cx="100" cy="42" r="5" className="tr-loco-faro" />
          <circle cx="22" cy="66" r="11" className="tr-rueda" /><circle cx="56" cy="68" r="9" className="tr-rueda" /><circle cx="84" cy="68" r="9" className="tr-rueda" />
          <rect x="18" y="64" width="72" height="4" rx="2" className="tr-biela" />
        </svg>
      )}
      {humo && !eso && <span className="tr-humo"><i /><i /><i /></span>}
      {cartel && <span className="tr-loco-cartel jg-contenido" lang="es-ES">{cartel}</span>}
    </span>
  );
}

/** El escenario de una mitad: el campo con la vía (Primaria) o el plano de metro (ESO); en el puente, el barranco. */
export function FondoTren({ eso, puente, forma }: { eso: boolean; puente: boolean; forma: 'ancho' | 'alto' }) {
  const img = useHueco(HUECO_TREN(`fondo-${eso ? 'eso' : 'campo'}-${forma}`));
  return (
    <span className={`tr-fondo${eso ? ' eso' : ''}${puente ? ' puente' : ''}`} aria-hidden="true">
      {img && <img className="tr-fondo-img" src={img} alt="" draggable={false} />}
      {!img && !eso && <><span className="tr-sol" /><span className="tr-colina c1" /><span className="tr-colina c2" /></>}
      {puente && <span className="tr-barranco"><span className="tr-tablas" /></span>}
    </span>
  );
}

/* ── La escena de la estación ── */

/** La escena dibujada de una frase de Primaria que ha llegado a la estación. */
export function EscenaFrase({ vs, a, personaje, reducir, pose = 'celebra' }: {
  vs: readonly Vagon[]; a: Analisis; personaje: string; reducir: boolean; pose?: PosePersonaje;
}) {
  const { sujeto, objeto, lugar } = actoresDe(vs, a);
  const anim = vs.find(v => v.cat === 'ver')?.anim ?? 'saltar';
  const signo = SIGNO[anim];
  return (
    <span className={`tr-dib fondo-${lugar?.fondo ?? 'campo'} an-${anim}${reducir ? ' quieta' : ''}`} aria-hidden="true">
      {lugar?.dibujo && <img className="tr-dib-lugar" src={ILUS(lugar.dibujo)} alt="" draggable={false} />}
      <span className="tr-dib-actores">
        {sujeto.map((x, k) => (
          <span key={k} className="tr-dib-actor" style={{ '--k': k } as CSSProperties}>
            {x.personaje ? <Personaje id={personaje} pose={pose} alto="100%" reducir={reducir} desfase={k * 0.13} /> : x.src ? <img src={ILUS(x.src)} alt="" draggable={false} /> : null}
            {/* El signo de la acción, sobre quien la hace (suelto en una esquina no se sabía de quién era) */}
            {k === 0 && signo && <span className="tr-dib-signo">{signo}</span>}
          </span>
        ))}
        {objeto && <span className="tr-dib-objeto"><img src={ILUS(objeto)} alt="" draggable={false} /></span>}
      </span>
    </span>
  );
}

/** El rotulado: en 5.º y 6.º, sujeto y predicado; en 1.º y 2.º de ESO, la función de cada sintagma; en la compuesta, la relación. */
export function Rotulado({ vs, a, tramo }: { vs: readonly Vagon[]; a: Analisis; tramo: string }) {
  const { t } = useI18n();
  if (tramo === 'e34') {
    return (
      <span className="tr-rotulo compuesta">
        {vs.map((v, k) => (
          <span key={k} className={`tr-rot-pieza ${v.cat === 'nexo' ? 'nexo' : a.funciones[k]}`}>
            <span className="jg-contenido" lang="es-ES">{v.texto}</span>
            <small>{v.cat === 'nexo' ? t('Nexo') : t(a.funciones[k] === 'subordinada' ? 'Subordinada' : a.funciones[k] === 'coordinada' ? 'Coordinada' : a.funciones[k] === 'proposicion' ? 'Proposición' : 'Principal')}</small>
          </span>
        ))}
        {a.relacion && <b className="tr-rot-rel">{t('Relación: {r}', { r: t(NOMBRE_RELACION[a.relacion]) })}</b>}
      </span>
    );
  }
  if (tramo === 'e12') {
    return (
      <span className="tr-rotulo">
        {vs.map((v, k) => (
          <span key={k} className={`tr-rot-pieza f-${a.funciones[k]}`}>
            <span className="jg-contenido" lang="es-ES">{v.texto}</span>
            <small>{t(NOMBRE_FUNCION[a.funciones[k]] ?? 'Verbo')}</small>
          </span>
        ))}
      </span>
    );
  }
  // 5.º y 6.º: sujeto y predicado, por tramos seguidos
  const trozos: { f: 'suj' | 'pred'; texto: string[] }[] = [];
  vs.forEach((v, k) => {
    const f = a.funciones[k] === 'suj' ? 'suj' : 'pred';
    const ult = trozos[trozos.length - 1];
    if (ult && ult.f === f) ult.texto.push(v.texto); else trozos.push({ f, texto: [v.texto] });
  });
  return (
    <span className="tr-rotulo">
      {trozos.map((x, k) => (
        <span key={k} className={`tr-rot-pieza f-${x.f}`}>
          <span className="jg-contenido" lang="es-ES">{x.texto.join(' ')}</span>
          <small>{t(x.f === 'suj' ? 'Sujeto' : 'Predicado')}</small>
        </span>
      ))}
      {a.omitido && <span className="tr-rot-pieza f-suj omitido"><span>…</span><small>{t('Sujeto omitido: {p}', { p: OMITIDO[a.omitido] })}</small></span>}
    </span>
  );
}

const OMITIDO: Readonly<Record<string, string>> = { '1s': 'yo', '2s': 'tú', '3s': 'él / ella', '1p': 'nosotros', '2p': 'vosotros', '3p': 'ellos / ellas' };

/** La portada de código: una locomotora con dos vagones con palabras y los personajes de los dos equipos. */
export function PortadaTren({ personajes, reducir }: { personajes: readonly [string, string]; reducir: boolean }) {
  return (
    <span className={`tr-portada-codigo${reducir ? ' quieta' : ''}`} aria-hidden="true">
      <span className="tr-portada-cielo"><span className="tr-sol" /><span className="tr-colina c1" /><span className="tr-colina c2" /></span>
      <span className="tr-portada-via" />
      <span className="tr-portada-tren">
        <span className="tr-portada-loco"><Locomotora equipo={0} eso={false} humo={!reducir} /><span className="tr-portada-pj"><Personaje id={personajes[0]} pose="quieto" alto="100%" reducir={reducir} /></span></span>
        {['Las', 'vacas', 'bailan'].map((w, k) => <span key={w} className={`tr-portada-vagon v${k}`}><b lang="es-ES">{w}</b></span>)}
      </span>
      <span className="tr-portada-pj2"><Personaje id={personajes[1]} pose="celebra" alto="100%" reducir={reducir} /></span>
    </span>
  );
}

/** Un billete (la moneda del juego), con su número. */
export function Billetes({ n, children }: { n: number; children?: ReactNode }) {
  return <span className="tr-billetes"><span aria-hidden="true">🎫</span>{n}{children}</span>;
}
