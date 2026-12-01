/**
 * El monstruo de «Monstruos glotones», dibujado con código (30-11-2026). Tres formas (redondo, cuadrado y triangular:
 * se distinguen también sin color), seis colores y sus caras: esperando con la boca abierta, masticando, asco al
 * escupir, enfadado por lo que faltaba, lleno y feliz con un plato perfecto, y triste si se va con hambre. En Primaria,
 * blando, con dos ojos y dientes de leche; en ESO, geométrico y de un solo ojo, sin babas. El dorado brilla.
 *
 * Si el dueño deja sus dibujos en `public/juegos/monstruos/monstruo-<forma>-<cara>.webp` (docs/JUEGOS.md, huecos), se
 * usan esos (las caras que no tienen dibujo, con el de «normal»). Decorativo: lo que pasa lo dice la zona `aria-live`.
 * La galería lo usa en su portada, así que no carga nada del juego.
 */
import type { CSSProperties } from 'react';
import { useHueco } from './usoJuego';

export type CaraMonstruo = 'normal' | 'boca' | 'mastica' | 'asco' | 'lleno' | 'enfado' | 'triste';

const COLORES_PRIM = ['#a855f7', '#22c55e', '#f97316', '#06b6d4', '#ec4899', '#84cc16'];
const COLORES_ESO = ['#7c3aed', '#0d9488', '#ea580c', '#0284c7', '#db2777', '#65a30d'];

/** Las caras que tienen hueco de imagen; las demás usan el de «normal». */
const CARA_HUECO: Record<CaraMonstruo, string> = {
  normal: 'normal', boca: 'boca', mastica: 'mastica', asco: 'asco', lleno: 'lleno', enfado: 'normal', triste: 'normal',
};

/** El cuerpo de cada forma (en un lienzo de 200 x 200, con los pies en 190). */
const CUERPO = [
  'M100 30 C152 30 184 70 184 120 C184 166 148 188 100 188 C52 188 16 166 16 120 C16 70 48 30 100 30 Z',
  'M48 34 H152 Q182 34 182 64 V160 Q182 188 152 188 H48 Q18 188 18 160 V64 Q18 34 48 34 Z',
  'M100 18 Q110 18 116 30 L186 166 Q194 188 170 188 H30 Q6 188 14 166 L84 30 Q90 18 100 18 Z',
];
/** Dónde va la cara de cada forma (centro de los ojos y alto de la boca). */
const CARA = [{ ojos: 92, boca: 134 }, { ojos: 90, boca: 134 }, { ojos: 108, boca: 148 }];

export function MonstruoDibujo({ forma, tono, cara = 'normal', eso = false, dorado = false, className, style }: {
  forma: number;
  tono: number;
  cara?: CaraMonstruo;
  eso?: boolean;
  dorado?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const f = ((forma % 3) + 3) % 3;
  const img = useHueco(`juegos/monstruos/monstruo-${f + 1}-${CARA_HUECO[cara]}.webp`);
  const clase = `mo-monstruo f${f} cara-${cara}${eso ? ' eso' : ''}${dorado ? ' dorado' : ''}${className ? ` ${className}` : ''}`;
  if (img) return <span className={clase} style={style} aria-hidden="true"><img src={img} alt="" draggable={false} /></span>;

  const color = dorado ? '#facc15' : (eso ? COLORES_ESO : COLORES_PRIM)[((tono % 6) + 6) % 6];
  const { ojos, boca } = CARA[f];
  const id = `mo-g-${f}-${tono}-${dorado ? 'd' : 'n'}-${eso ? 'e' : 'p'}`;
  const verde = cara === 'asco';
  return (
    <span className={clase} style={style} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="mo-svg">
        <defs>
          <radialGradient id={id} cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#fff" stopOpacity={eso ? 0.12 : 0.45} />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Los pies y los brazos */}
        <g className="mo-pies" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="3">
          <ellipse cx="66" cy="188" rx="20" ry="10" />
          <ellipse cx="134" cy="188" rx="20" ry="10" />
        </g>
        <g className="mo-brazos" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="3">
          <ellipse className="mo-brazo i" cx={f === 2 ? 40 : 18} cy="140" rx="10" ry="20" transform={`rotate(25 ${f === 2 ? 40 : 18} 140)`} />
          <ellipse className="mo-brazo d" cx={f === 2 ? 160 : 182} cy="140" rx="10" ry="20" transform={`rotate(-25 ${f === 2 ? 160 : 182} 140)`} />
        </g>
        {/* Cuernos (redondo), antenas (cuadrado) o nada (triangular) */}
        {f === 0 && !eso && (
          <g fill="#fef3c7" stroke="rgba(0,0,0,.35)" strokeWidth="3">
            <path d="M58 46 L50 14 L76 38 Z" /><path d="M142 46 L150 14 L124 38 Z" />
          </g>
        )}
        {f === 1 && (
          <g stroke={eso ? '#e2e8f0' : 'rgba(0,0,0,.45)'} strokeWidth="4" strokeLinecap="round">
            <line x1="70" y1="36" x2="58" y2="10" /><line x1="130" y1="36" x2="142" y2="10" />
            <circle cx="58" cy="10" r="7" fill={eso ? '#facc15' : '#fde047'} />
            <circle cx="142" cy="10" r="7" fill={eso ? '#facc15' : '#fde047'} />
          </g>
        )}
        <path className="mo-cuerpo" d={CUERPO[f]} fill={color} stroke={eso ? '#e2e8f0' : 'rgba(0,0,0,.4)'} strokeWidth={eso ? 3 : 4} strokeLinejoin="round" />
        <path d={CUERPO[f]} fill={`url(#${id})`} />
        {/* La barriga, que crece cuando está lleno */}
        {!eso && <ellipse className="mo-barriga" cx="100" cy={f === 2 ? 168 : 160} rx={cara === 'lleno' ? 50 : 40} ry={cara === 'lleno' ? 26 : 20} fill="#fff" opacity=".28" />}
        {verde && <path d={CUERPO[f]} fill="#a3e635" opacity=".22" />}
        {/* Los mofletes */}
        {!eso && (cara === 'lleno' || cara === 'mastica') && (
          <g fill="#fb7185" opacity=".55"><ellipse cx="52" cy={boca - 6} rx="12" ry="8" /><ellipse cx="148" cy={boca - 6} rx="12" ry="8" /></g>
        )}
        <Ojos cara={cara} eso={eso} y={ojos} />
        <Boca cara={cara} eso={eso} y={boca} />
        {cara === 'triste' && !eso && <path d={`M150 ${ojos + 12} q6 12 0 16 q-6 -4 0 -16`} fill="#38bdf8" />}
        {dorado && (
          <g className="mo-brillos" fill="#fff">
            <path d="M34 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" />
            <path d="M168 70 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" />
          </g>
        )}
      </svg>
    </span>
  );
}

function Ojos({ cara, eso, y }: { cara: CaraMonstruo; eso: boolean; y: number }) {
  const borde = '#1e1b4b';
  if (eso) {
    // Un solo ojo, geométrico
    if (cara === 'lleno') return <path d={`M76 ${y} Q100 ${y - 18} 124 ${y}`} stroke="#f8fafc" strokeWidth="6" fill="none" strokeLinecap="round" />;
    if (cara === 'asco') return <path d={`M74 ${y} H126`} stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" />;
    return (
      <g>
        <circle cx="100" cy={y} r="24" fill="#f8fafc" />
        <circle className="mo-pupila" cx="100" cy={y + (cara === 'triste' ? 6 : 0)} r="11" fill="#0f172a" />
        <circle cx="96" cy={y - 4} r="3.5" fill="#f8fafc" />
        {cara === 'enfado' && <path d={`M72 ${y - 30} L128 ${y - 22}`} stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />}
      </g>
    );
  }
  if (cara === 'lleno') {
    return (
      <g stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round">
        <path d={`M56 ${y + 4} Q70 ${y - 12} 84 ${y + 4}`} /><path d={`M116 ${y + 4} Q130 ${y - 12} 144 ${y + 4}`} />
      </g>
    );
  }
  if (cara === 'asco') {
    return (
      <g stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round">
        <path d={`M56 ${y - 6} L82 ${y + 4} L56 ${y + 12}`} /><path d={`M144 ${y - 6} L118 ${y + 4} L144 ${y + 12}`} />
      </g>
    );
  }
  const abajo = cara === 'triste' ? 5 : 0;
  return (
    <g>
      <ellipse cx="70" cy={y} rx="20" ry="23" fill="#fff" stroke={borde} strokeWidth="4" />
      <ellipse cx="130" cy={y} rx="20" ry="23" fill="#fff" stroke={borde} strokeWidth="4" />
      <circle className="mo-pupila" cx="74" cy={y + 4 + abajo} r="9" fill={borde} />
      <circle className="mo-pupila" cx="126" cy={y + 4 + abajo} r="9" fill={borde} />
      <circle cx="77" cy={y} r="3" fill="#fff" /><circle cx="129" cy={y} r="3" fill="#fff" />
      {cara === 'enfado' && (
        <g stroke={borde} strokeWidth="7" strokeLinecap="round"><line x1="48" y1={y - 30} x2="88" y2={y - 18} /><line x1="152" y1={y - 30} x2="112" y2={y - 18} /></g>
      )}
      {cara === 'triste' && (
        <g stroke={borde} strokeWidth="5" strokeLinecap="round"><line x1="50" y1={y - 22} x2="86" y2={y - 32} /><line x1="150" y1={y - 22} x2="114" y2={y - 32} /></g>
      )}
    </g>
  );
}

function Boca({ cara, eso, y }: { cara: CaraMonstruo; eso: boolean; y: number }) {
  const borde = eso ? '#f8fafc' : '#1e1b4b';
  switch (cara) {
    case 'boca':
      // Esperando: la boca muy abierta, la lengua y dos dientes de leche (en ESO, una ranura)
      if (eso) return <rect x="70" y={y - 8} width="60" height="20" rx="4" fill="#0f172a" stroke={borde} strokeWidth="3" />;
      return (
        <g className="mo-boca">
          <path d={`M60 ${y - 10} Q100 ${y - 14} 140 ${y - 10} Q136 ${y + 34} 100 ${y + 36} Q64 ${y + 34} 60 ${y - 10} Z`} fill="#7f1d1d" stroke={borde} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="100" cy={y + 24} rx="22" ry="10" fill="#fb7185" />
          <rect x="80" y={y - 12} width="14" height="13" rx="3" fill="#fff" /><rect x="106" y={y - 12} width="14" height="13" rx="3" fill="#fff" />
        </g>
      );
    case 'mastica':
      return (
        <g className="mo-boca mastica">
          <path d={`M66 ${y} q8 -8 17 0 q8 8 17 0 q8 -8 17 0 q8 8 17 0`} stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'asco':
      return (
        <g className="mo-boca">
          <path d={`M66 ${y + 6} Q100 ${y - 14} 134 ${y + 6}`} stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round" />
          {!eso && <path d={`M94 ${y - 2} q6 26 14 0`} fill="#fb7185" stroke={borde} strokeWidth="3" />}
        </g>
      );
    case 'lleno':
      return <path className="mo-boca" d={`M62 ${y - 6} Q100 ${y + 34} 138 ${y - 6}`} stroke={borde} strokeWidth="6" fill={eso ? 'none' : '#7f1d1d'} strokeLinejoin="round" />;
    case 'enfado':
      return <path className="mo-boca" d={`M68 ${y + 12} Q100 ${y - 10} 132 ${y + 12}`} stroke={borde} strokeWidth="7" fill="none" strokeLinecap="round" />;
    case 'triste':
      return <path className="mo-boca" d={`M72 ${y + 14} Q100 ${y - 4} 128 ${y + 14}`} stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round" />;
    default:
      return (
        <g className="mo-boca">
          <path d={`M64 ${y - 4} Q100 ${y + 26} 136 ${y - 4}`} stroke={borde} strokeWidth="6" fill="none" strokeLinecap="round" />
          {!eso && <><rect x="84" y={y + 3} width="11" height="10" rx="2" fill="#fff" /><rect x="105" y={y + 3} width="11" height="10" rx="2" fill="#fff" /></>}
        </g>
      );
  }
}
