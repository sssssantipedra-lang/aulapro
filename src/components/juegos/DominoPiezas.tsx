/**
 * Las piezas de dibujo de «Efecto dominó» (components/juegos/EfectoDomino.tsx): el dibujo de un paso (el hueco del
 * dueño, el del catálogo, un emoji o un dibujo de código), los dibujos de código (la semilla, la crisálida, las fases
 * de la Luna…), el reloj de arena, la campana del final y la portada de código. Los dibujos importantes son huecos de
 * imagen (`useHueco`, docs/JUEGOS.md): si el dueño deja el suyo en `public/juegos/domino/` o `public/juegos/ciencias/`,
 * se usa; si no, el de código. Ningún dibujo lleva texto.
 */
import type { CSSProperties } from 'react';
import type { PasoJuego } from '../../lib/juegos/bancos/ciencias/cadenasTipos';
import { HUECO_CIENCIAS_DOMINO, HUECO_DOMINO, esCatalogoDomino, huecoDePaso, type DibujoSvg } from '../../lib/juegos/dominoDibujos';
import { Personaje } from './Personaje';
import { useHueco } from './usoJuego';

/** Los dibujos de código, en un cuadro de 100 x 100. */
export function DibujoCodigo({ nombre }: { nombre: DibujoSvg }) {
  const luna = (lado: 'nada' | 'der' | 'izq' | 'todo') => (
    <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
      {lado === 'todo' && <circle cx="50" cy="50" r="40" fill="#fde68a" />}
      {lado === 'der' && <path d="M50 10 A40 40 0 0 1 50 90 Z" fill="#fde68a" />}
      {lado === 'izq' && <path d="M50 10 A40 40 0 0 0 50 90 Z" fill="#fde68a" />}
      {lado !== 'nada' && <g fill="#fbbf24" opacity=".5"><circle cx={lado === 'izq' ? 34 : 64} cy="38" r="5" /><circle cx={lado === 'izq' ? 40 : 60} cy="64" r="4" /></g>}
    </svg>
  );
  switch (nombre) {
    case 'luna-nueva': return luna('nada');
    case 'luna-creciente': return luna('der');
    case 'luna-llena': return luna('todo');
    case 'luna-menguante': return luna('izq');
    case 'semilla':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <ellipse cx="50" cy="84" rx="40" ry="9" fill="#7c4a1e" />
          {[[34, 62, -20], [56, 56, 15], [70, 70, -5]].map(([x, y, g], k) => (
            <g key={k} transform={`rotate(${g} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx="12" ry="17" fill="#a16207" stroke="#713f12" strokeWidth="2" />
              <ellipse cx={x - 3} cy={y - 5} rx="3" ry="6" fill="#fde68a" opacity=".6" />
            </g>
          ))}
        </svg>
      );
    case 'crisalida':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <path d="M14 14 L86 10" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <path d="M50 14 C30 30 30 64 50 90 C70 64 70 30 50 14 Z" fill="#65a30d" stroke="#365314" strokeWidth="2.5" />
          <path d="M42 34 Q50 40 58 34 M40 50 Q50 57 60 50 M42 66 Q50 72 58 66" stroke="#365314" strokeWidth="2" fill="none" />
          <circle cx="56" cy="26" r="2.5" fill="#fde047" />
        </svg>
      );
    case 'capullo':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <ellipse cx="50" cy="52" rx="24" ry="36" fill="#fafaf9" stroke="#a8a29e" strokeWidth="2.5" />
          <path d="M30 36 Q50 30 70 38 M27 52 Q50 46 73 54 M30 68 Q50 62 70 70" stroke="#d6d3d1" strokeWidth="2.5" fill="none" />
          <path d="M22 20 Q34 22 40 18 M62 86 Q72 92 82 88" stroke="#e7e5e4" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'huevos-hoja':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <path d="M12 76 C20 30 60 12 90 18 C86 52 58 84 12 76 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
          <path d="M14 74 C40 56 62 40 88 20" stroke="#15803d" strokeWidth="2" fill="none" />
          {[[44, 44], [52, 50], [58, 40], [48, 56], [62, 48]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="4.2" fill="#fefce8" stroke="#a3a3a3" strokeWidth="1" />)}
        </svg>
      );
    case 'huevos-agua':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <rect x="4" y="30" width="92" height="66" rx="14" fill="#7dd3fc" />
          <path d="M4 40 Q28 32 50 40 T96 40" stroke="#e0f2fe" strokeWidth="3" fill="none" />
          {[[30, 58], [42, 54], [54, 60], [40, 68], [52, 72], [64, 66], [34, 76], [62, 54]].map(([x, y], k) => (
            <g key={k}><circle cx={x} cy={y} r="7" fill="#e0f2fe" opacity=".85" stroke="#bae6fd" /><circle cx={x} cy={y} r="2.6" fill="#1e293b" /></g>
          ))}
        </svg>
      );
    case 'renacuajo':
    case 'renacuajo-patas':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <rect x="4" y="22" width="92" height="74" rx="14" fill="#bae6fd" />
          <path d="M60 58 C76 44 90 66 96 50 C92 70 78 74 60 64 Z" fill="#334155" />
          {nombre === 'renacuajo-patas' && <path d="M50 70 L46 84 L40 86 M58 70 L62 84 L68 86" stroke="#334155" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <ellipse cx="44" cy="60" rx="20" ry="15" fill="#334155" />
          <circle cx="34" cy="55" r="4" fill="#f8fafc" /><circle cx="33" cy="55" r="2" fill="#0f172a" />
        </svg>
      );
    case 'saco':
      return (
        <svg viewBox="0 0 100 100" className="do-svg" aria-hidden="true">
          <path d="M26 30 C20 50 18 76 26 90 L74 90 C82 76 80 50 74 30 Z" fill="#e7d3b0" stroke="#92400e" strokeWidth="2.5" />
          <ellipse cx="50" cy="30" rx="24" ry="8" fill="#fafaf9" stroke="#92400e" strokeWidth="2" />
          <path d="M34 22 Q50 8 66 22" fill="#fafaf9" />
          <path d="M40 54 L60 54 M38 66 L62 66" stroke="#c4a57a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="78" cy="88" r="5" fill="#fafaf9" /><circle cx="86" cy="90" r="3" fill="#fafaf9" />
        </svg>
      );
    default:
      return null;
  }
}

/** El dibujo de un paso: el hueco del dueño, el del catálogo, el dibujo de código o el emoji; sin nada, `null`. */
export function DibujoPaso({ paso, className }: { paso: PasoJuego; className?: string }) {
  const h = huecoDePaso(paso);
  const propio = useHueco(h ? HUECO_CIENCIAS_DOMINO(h) : null);
  const cl = `do-dibujo${className ? ` ${className}` : ''}`;
  if (propio) return <img className={cl} src={propio} alt="" draggable={false} />;
  const im = paso.imagen;
  if (!im) return null;
  if (im.startsWith('svg:')) return <span className={cl}><DibujoCodigo nombre={im.slice(4) as DibujoSvg} /></span>;
  if (esCatalogoDomino(im)) return <img className={cl} src={`ilustraciones/${im}.webp`} alt="" draggable={false} />;
  return <span className={`${cl} emoji`} aria-hidden="true">{im}</span>;
}

/** El reloj de arena: arriba lo que queda, abajo lo que ha caído; con poca arena, en rojo. */
export function RelojArena({ frac, bajo, quieto }: { frac: number; bajo: boolean; quieto?: boolean }) {
  const f = Math.max(0, Math.min(1, frac));
  const arriba = 40 * f, abajo = 40 * (1 - f);
  return (
    <svg viewBox="0 0 60 100" className={`do-arena${bajo ? ' bajo' : ''}${quieto ? ' quieto' : ''}`} aria-hidden="true">
      <rect x="6" y="2" width="48" height="7" rx="3" fill="#92400e" />
      <rect x="6" y="91" width="48" height="7" rx="3" fill="#92400e" />
      <path d="M12 9 L48 9 L48 14 Q48 34 32 48 L32 52 Q48 66 48 86 L48 91 L12 91 L12 86 Q12 66 28 52 L28 48 Q12 34 12 14 Z" fill="rgba(186,230,253,.45)" stroke="#0c4a6e" strokeWidth="2" />
      <clipPath id="do-arriba"><path d="M13 10 L47 10 L47 14 Q47 33 31 47 L29 47 Q13 33 13 14 Z" /></clipPath>
      <clipPath id="do-abajo"><path d="M29 53 L31 53 Q47 67 47 86 L47 90 L13 90 L13 86 Q13 67 29 53 Z" /></clipPath>
      <rect x="10" y={50 - arriba} width="40" height={arriba} clipPath="url(#do-arriba)" className="do-arena-a" />
      <rect x="10" y={90 - abajo} width="40" height={abajo} clipPath="url(#do-abajo)" className="do-arena-a" />
      {!quieto && f > 0 && f < 1 && <line x1="30" y1="48" x2="30" y2={90 - abajo} className="do-arena-hilo" />}
    </svg>
  );
}

/** La campana del final (Primaria) o la meta (ESO): el hueco del dueño o la de código. */
export function Campana({ eso, suena }: { eso: boolean; suena: boolean }) {
  const src = useHueco(eso ? null : HUECO_DOMINO('campana'));
  if (eso) {
    return (
      <svg viewBox="0 0 60 100" className={`do-campana meta${suena ? ' suena' : ''}`} aria-hidden="true">
        <line x1="14" y1="10" x2="14" y2="96" stroke="#facc15" strokeWidth="4" />
        <path d="M14 12 L52 20 L14 30 Z" fill="#facc15" />
      </svg>
    );
  }
  if (src) return <img className={`do-campana img${suena ? ' suena' : ''}`} src={src} alt="" draggable={false} />;
  return (
    <svg viewBox="0 0 100 100" className={`do-campana${suena ? ' suena' : ''}`} aria-hidden="true">
      <path d="M50 8 L50 16" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 16 C28 16 24 40 22 60 C20 72 12 76 12 80 L88 80 C88 76 80 72 78 60 C76 40 72 16 50 16 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
      <path d="M34 30 C30 40 30 54 28 64" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="86" r="8" fill="#b45309" />
    </svg>
  );
}

/** La portada de código: una fila de fichas cayendo en cadena hacia la campana y los dos personajes elegidos. */
export function PortadaDomino({ personajes, reducir }: { personajes: readonly [string, string]; reducir: boolean }) {
  const colores = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
  const dibujos = ['svg:semilla', 'nat-germinacion', 'nat-flor', 'com-manzana', 'nat-frutal', 'nat-sol'];
  return (
    <div className="do-portada-codigo" aria-hidden="true">
      <span className="do-portada-suelo" />
      {dibujos.map((d, k) => (
        <span key={d} className={`do-portada-ficha f${k}`} style={{ '--c': colores[k], '--k': k } as CSSProperties}>
          <DibujoPaso paso={{ texto: '', imagen: d }} />
        </span>
      ))}
      <span className="do-portada-campana"><Campana eso={false} suena={false} /></span>
      <span className="do-portada-pj p0"><Personaje id={personajes[0]} pose="quieto" alto="var(--do-portada-pj)" reducir={reducir} /></span>
      <span className="do-portada-pj p1"><Personaje id={personajes[1]} pose="quieto" alto="var(--do-portada-pj)" mirando="izquierda" reducir={reducir} /></span>
    </div>
  );
}
