/**
 * Las piezas de dibujo de «¡Al cajón!» (components/juegos/AlCajon.tsx): la tarjeta de un ejemplar, el icono de una
 * caja (un emoji, un dibujo del catálogo o el cuerpo dibujado con código), el paracaídas de Primaria y la balanza del
 * final. Los dibujos importantes son huecos de imagen (`useHueco`, docs/JUEGOS.md): si el dueño deja el suyo en
 * `public/juegos/cajon/` o `public/juegos/ciencias/`, se usa; si no, el de código. Ningún dibujo lleva texto.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { CajaBanco, EjemplarBanco } from '../../lib/juegos/bancos/ciencias/tipos';
import { nombreEjemplar } from '../../lib/juegos/bancos/ciencias/lengua';
import { langDe, type LenguaContenido } from '../../lib/juegos/lenguaContenido';
import { HUECO_CAJON, HUECO_CIENCIAS, esCatalogo, tieneDibujo } from '../../lib/juegos/cajonDibujos';
import { useHueco } from './usoJuego';


/** El dibujo de un ejemplar: el hueco del dueño, el del catálogo o el emoji; sin nada, `null` (tarjeta de texto). */
export function DibujoEjemplar({ ejemplar, className }: { ejemplar: EjemplarBanco; className?: string }) {
  const propio = useHueco(HUECO_CIENCIAS(ejemplar.id));
  const cl = `cj-dibujo${className ? ` ${className}` : ''}`;
  if (propio) return <img className={cl} src={propio} alt="" draggable={false} />;
  const im = ejemplar.imagen;
  if (!im) return null;
  if (esCatalogo(im)) return <img className={cl} src={`ilustraciones/${im}.webp`} alt="" draggable={false} />;
  return <span className={`${cl} emoji`} aria-hidden="true">{im}</span>;
}

/**
 * La tarjeta de un ejemplar: el dibujo grande y su nombre (en ESO, solo el nombre) en la lengua de las tarjetas
 * (`lengua`, la de la colección de la partida). `dorada`, `lupa` y `desafio` cambian su borde y le ponen su distintivo.
 */
export function TarjetaCajon({ ejemplar, eso, lengua = 'es', dorada, lupa, desafio, nombreDesafio, className, style, children }: {
  ejemplar: EjemplarBanco; eso: boolean; lengua?: LenguaContenido; dorada?: boolean; lupa?: boolean;
  /** El equipo que la ha mandado como desafío. */
  desafio?: 0 | 1 | null; nombreDesafio?: string;
  className?: string; style?: CSSProperties; children?: ReactNode;
}) {
  const conDibujo = !eso && tieneDibujo(ejemplar);
  return (
    <span
      className={`cj-tarjeta${eso ? ' eso' : ''}${conDibujo ? '' : ' texto'}${dorada ? ' dorada' : ''}${lupa ? ' lupa' : ''}${desafio != null ? ` desafio d${desafio}` : ''}${className ? ` ${className}` : ''}`}
      style={style}
    >
      {conDibujo && <DibujoEjemplar ejemplar={ejemplar} />}
      <span className="cj-nombre jg-contenido" lang={langDe(lengua)}>{nombreEjemplar(ejemplar, lengua)}</span>
      {dorada && <span className="cj-insignia oro" aria-hidden="true">★</span>}
      {lupa && <span className="cj-insignia lupa" aria-hidden="true">🔍</span>}
      {desafio != null && nombreDesafio && <span className="cj-cinta" aria-hidden="true">⚡ {nombreDesafio}</span>}
      {children}
    </span>
  );
}

/** El cuerpo de un niño o una niña con una zona resaltada: la cabeza, el tronco o las extremidades. */
export function CuerpoSvg({ zona }: { zona: 'cabeza' | 'tronco' | 'extremidades' }) {
  const on = '#7c3aed', off = '#f1e7da', borde = '#44403c';
  const c = (z: typeof zona) => (z === zona ? on : off);
  return (
    <svg className="cj-cuerpo" viewBox="0 0 60 80" aria-hidden="true">
      <g stroke={borde} strokeWidth="2" strokeLinejoin="round">
        {/* Brazos y piernas */}
        <rect x="6" y="24" width="9" height="26" rx="4.5" fill={c('extremidades')} />
        <rect x="45" y="24" width="9" height="26" rx="4.5" fill={c('extremidades')} />
        <rect x="18" y="52" width="10" height="25" rx="5" fill={c('extremidades')} />
        <rect x="32" y="52" width="10" height="25" rx="5" fill={c('extremidades')} />
        {/* Tronco */}
        <rect x="16" y="22" width="28" height="33" rx="8" fill={c('tronco')} />
        {/* Cabeza */}
        <circle cx="30" cy="11" r="10" fill={c('cabeza')} />
      </g>
    </svg>
  );
}

/** El icono de una caja: el cuerpo dibujado, un dibujo del catálogo o su emoji. */
export function IconoCaja({ caja, className }: { caja: CajaBanco; className?: string }) {
  const cl = `cj-icono${className ? ` ${className}` : ''}`;
  if (caja.ilus?.startsWith('svg:')) return <span className={cl}><CuerpoSvg zona={caja.ilus.slice(4) as 'cabeza'} /></span>;
  if (caja.ilus) return <span className={cl}><img src={`ilustraciones/${caja.ilus}.webp`} alt="" draggable={false} /></span>;
  return <span className={`${cl} emoji`} aria-hidden="true">{caja.icono}</span>;
}

/** El paracaídas que lleva una tarjeta en Primaria: el dibujo del dueño, teñido, o el de código. */
export function Paracaidas({ color, tono = 0 }: { color: string; tono?: number }) {
  const src = useHueco(HUECO_CAJON('paracaidas'));
  if (src) return <span className="cj-paraca img" style={{ '--pc-h': `${tono}deg` } as CSSProperties}><img src={src} alt="" draggable={false} /></span>;
  return (
    <svg className="cj-paraca" viewBox="0 0 100 70" aria-hidden="true">
      <path d="M4 34 Q50 -16 96 34 Q84 28 74 34 Q62 26 50 34 Q38 26 26 34 Q16 28 4 34 Z" fill={color} stroke="rgba(0,0,0,.25)" strokeWidth="2" />
      <path d="M26 34 Q38 6 50 2 Q62 6 74 34" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="3" />
      <g stroke="rgba(60,40,20,.55)" strokeWidth="1.6">
        <line x1="6" y1="34" x2="30" y2="70" /><line x1="38" y1="33" x2="42" y2="70" />
        <line x1="62" y1="33" x2="58" y2="70" /><line x1="94" y1="34" x2="70" y2="70" />
      </g>
    </svg>
  );
}
