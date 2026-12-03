/**
 * Las piezas de dibujo de «El avión de las frases» (1-12-2026): la avioneta con el piloto (el personaje elegido) en la
 * cabina, el globo con su palabra (y, en 1.º y 2.º, su señal), el billete con lo que la frase tiene que decir, las
 * gotas de combustible y el cielo de fondo. Cada dibujo importante tiene su hueco de imagen en
 * `public/juegos/avion/` (docs/JUEGOS.md, «El avión de las frases»); sin él, se pinta con código.
 * Nada de texto ni números dentro de los dibujos: las palabras van encima, como texto.
 */
import type { CSSProperties, ReactNode } from 'react';
import { useI18n } from '../../i18n';
import type { Billete, Cuando, DibujoBillete, Senal } from '../../lib/juegos/bancos/ingles/avion-tipos';
import { COLOR_EQUIPO, type IndiceEquipo } from '../../lib/juegos/equipos';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';

export const HUECO_AVION = (n: string) => `juegos/avion/${n}.webp`;
const ILUS = (id: string) => `ilustraciones/${id}.webp`;
export const EN = 'en-GB';

/* ── La avioneta ── */

/**
 * La avioneta de lado, mirando a la derecha, del color del equipo, con el piloto asomando por la cabina. En ESO
 * (`eso`), sobria: una silueta oscura con el borde dorado, la franja del color del equipo y una estela dorada detrás
 * (docs/JUEGOS_DISENO.md, apartado 8, «Aspecto»).
 */
export function Avioneta({ equipo, personaje, pose, reducir, eso = false }: { equipo: IndiceEquipo; personaje: string; pose: PosePersonaje; reducir: boolean; eso?: boolean }) {
  const hueco = useHueco(HUECO_AVION('avioneta'));
  const c = COLOR_EQUIPO[equipo];
  // En ESO, la silueta: el cuerpo oscuro y el borde dorado; el color del equipo, en la cola y en una franja
  const cuerpo = eso ? '#0b1220' : c;
  const borde = eso ? '#fbbf24' : 'rgba(0,0,0,.4)';
  return (
    <span className={`av-avioneta${eso ? ' eso' : ''}`} style={{ '--av-c': c } as CSSProperties}>
      {eso && <span className="av-estela" aria-hidden="true" />}
      {/* El piloto, detrás del borde de la cabina: solo asoma la parte de arriba */}
      <span className="av-piloto"><Personaje id={personaje} pose={pose} alto="100%" reducir={reducir} /></span>
      {hueco && !eso ? <img className="av-avioneta-img" src={hueco} alt="" draggable={false} /> : (
        <svg className="av-avioneta-svg" viewBox="0 0 200 100" aria-hidden="true">
          {/* La cola y el timón */}
          <path d="M18 52 L8 22 L30 22 L48 48 Z" fill={c} stroke={eso ? borde : 'rgba(0,0,0,.35)'} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 58 L4 64 L10 72 L40 64 Z" fill={cuerpo} opacity=".85" stroke={eso ? borde : 'rgba(0,0,0,.3)'} strokeWidth="2" />
          {/* El cuerpo */}
          <path d="M16 52 C40 42 70 40 110 40 L150 40 C168 40 178 48 180 58 C178 70 166 76 148 76 L60 76 C40 76 24 66 16 52 Z" fill={cuerpo} stroke={borde} strokeWidth="3" strokeLinejoin="round" />
          <path d="M28 60 C60 66 120 68 176 62" fill="none" stroke={eso ? c : 'rgba(255,255,255,.55)'} strokeWidth="4" strokeLinecap="round" />
          {/* El borde de la cabina, delante del piloto */}
          <path d="M84 41 L96 30 L128 30 L134 41" fill="none" stroke={eso ? borde : 'rgba(0,0,0,.45)'} strokeWidth="3" strokeLinejoin="round" />
          {/* El ala, delante */}
          <path d="M78 60 L128 60 L118 86 L92 86 Z" fill={eso ? '#1e293b' : '#fff'} stroke={borde} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M92 86 L118 86" stroke={c} strokeWidth="5" strokeLinecap="round" />
          {/* El morro y la hélice */}
          <circle cx="180" cy="58" r="7" fill="#fbbf24" stroke={eso ? '#fde68a' : 'rgba(0,0,0,.4)'} strokeWidth="2.5" />
          <g className="av-helice"><ellipse cx="187" cy="58" rx="4" ry="26" fill={eso ? 'rgba(253,230,138,.45)' : 'rgba(30,41,59,.55)'} /></g>
          {/* Las ruedas */}
          <path d="M120 76 L124 88 M140 76 L138 88" stroke={eso ? '#64748b' : '#334155'} strokeWidth="3" />
          <circle cx="124" cy="90" r="5" fill="#1e293b" /><circle cx="138" cy="90" r="5" fill="#1e293b" />
        </svg>
      )}
    </span>
  );
}

/* ── La señal de un globo de 1.º y 2.º ── */

export function SenalVista({ s }: { s: Senal }) {
  switch (s.tipo) {
    case 'dibujo':
      return (
        <span className={`av-senal dib n${s.n ?? 1}`} aria-hidden="true">
          {Array.from({ length: s.n ?? 1 }, (_, k) => <img key={k} src={ILUS(s.id)} alt="" draggable={false} />)}
        </span>
      );
    case 'puntos':
      return <span className={`av-senal puntos n${s.n}`} aria-hidden="true">{Array.from({ length: s.n }, (_, k) => <i key={k} />)}</span>;
    case 'color':
      return <span className="av-senal color" aria-hidden="true"><i style={{ background: s.css }} /></span>;
    case 'cara':
      return <span className="av-senal cara" aria-hidden="true"><Cara si={s.si} /></span>;
    case 'tam':
      return <span className={`av-senal tam${s.grande ? ' grande' : ''}`} aria-hidden="true"><i /></span>;
  }
}

/** Una cara sonriente o triste (like y don't like). */
export function Cara({ si }: { si: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={`av-cara${si ? ' si' : ' no'}`} aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill={si ? '#facc15' : '#93c5fd'} stroke="rgba(0,0,0,.45)" strokeWidth="2.5" />
      <circle cx="14" cy="16" r="2.4" fill="#1e293b" /><circle cx="26" cy="16" r="2.4" fill="#1e293b" />
      <path d={si ? 'M12 24 Q20 32 28 24' : 'M12 29 Q20 22 28 29'} fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/* ── El billete ── */

const ICONO_CUANDO: Readonly<Record<Cuando, string>> = {
  ayer: '⏪', ahora: '⏺', manana: '⏩', siempre: '∞', nunca: '∅', normalmente: '↻', 'cada-dia': '📅',
  'hasta-ahora': '⏳', antes: '⌛', puede: '🎲', imagina: '💭',
};
const NOMBRE_CUANDO: Readonly<Record<Cuando, string>> = {
  ayer: 'Ya pasó', ahora: 'Ahora mismo', manana: 'Mañana', siempre: 'Siempre', nunca: 'Nunca', normalmente: 'Normalmente', 'cada-dia': 'Cada día',
  'hasta-ahora': 'Hasta ahora', antes: 'Antes sí, ahora no', puede: 'Puede pasar', imagina: 'Imagina',
};

function DibujoB({ d, grande }: { d: DibujoBillete; grande?: boolean }) {
  const n = d.n ?? 1;
  if (d.tam) {
    return (
      <span className={`av-b-marco ${d.tam}`}><img src={ILUS(d.id)} alt="" draggable={false} /></span>
    );
  }
  return (
    <span className={`av-b-dibujos n${Math.min(n, 6)}${grande ? ' grande' : ''}`}>
      {Array.from({ length: n }, (_, k) => <img key={k} src={ILUS(d.id)} alt="" draggable={false} />)}
    </span>
  );
}

/** La escena del lugar: la cosa (con su anillo, para saber de qué habla la frase) y dónde está. */
function Escena({ l }: { l: NonNullable<Billete['lugar']> }) {
  const n = l.cosa.n ?? 1;
  return (
    <span className={`av-b-escena p-${l.prep.replace(/ /g, '-')}`}>
      <img className="av-b-sitio" src={ILUS(l.sitio)} alt="" draggable={false} />
      <span className="av-b-cosa">
        {Array.from({ length: n }, (_, k) => <img key={k} src={ILUS(l.cosa.id)} alt="" draggable={false} />)}
      </span>
    </span>
  );
}

/** El billete: lo que la frase tiene que decir. Arriba de cada cielo. */
export function BilleteVista({ b, oculto }: { b: Billete; oculto?: boolean }) {
  const { t, lang } = useI18n();
  // Con la interfaz en inglés, «Always», «Never», «Usually» o «Tomorrow» serían el globo que hay que coger: solo el icono
  const soloIcono = lang === 'en' && (b.cuando === 'siempre' || b.cuando === 'nunca' || b.cuando === 'normalmente' || b.cuando === 'manana');
  if (oculto) return <div className="av-billete oculto" aria-hidden="true"><span className="av-b-marca">?</span></div>;
  const partes: ReactNode[] = [];
  if (b.lugar) partes.push(<Escena key="l" l={b.lugar} />);
  if (b.dibujos?.length) {
    partes.push(
      <span key="d" className={`av-b-fila${b.dibujos.length > 1 && b.dibujos.every(d => d.tam) ? ' compara' : ''}`}>
        {b.dibujos.map((d, k) => <DibujoB key={k} d={d} grande={b.dibujos!.length === 1} />)}
      </span>,
    );
  }
  if (b.cara) partes.push(<span key="c" className="av-b-cara"><Cara si={b.cara === 'si'} /></span>);
  // ESO: lo que se dijo («“I am tired.”») o la respuesta a la pregunta («Twice a week.»), en el centro y grande
  const dicho = !!b.pista && /^[“"]/.test(b.pista);
  const vacio = partes.length === 0;
  const pistaCentro = !!b.pista && (dicho || vacio);
  if (pistaCentro) {
    partes.unshift(
      <span key="p" className="av-b-dicho jg-contenido" lang={EN}>
        {dicho && <small className="av-b-dicho-t">{t('Lo que se dijo')}</small>}
        <span className="av-b-dicho-txt">{b.pista}</span>
      </span>,
    );
  }
  return (
    <div className={`av-billete${vacio && !pistaCentro ? ' sin-dibujo' : ''}${pistaCentro ? ' con-dicho' : ''}`}>
      {b.marca && (
        <span className={`av-b-marca${b.marca === '?' ? ' pregunta' : ''}`} title={t(b.marca === '?' ? 'Es una pregunta' : 'Es una frase')}>
          {b.marca === '?' ? <b aria-hidden="true">?</b> : <b className="punto" aria-hidden="true" />}
          <small>{t(b.marca === '?' ? 'Pregunta' : 'Frase@@billete')}</small>
        </span>
      )}
      <span className="av-b-centro">{partes}</span>
      {(b.cuando || (b.pista && !pistaCentro)) && (
        <span className="av-b-lado">
          {b.cuando && <span className="av-b-cuando"><b aria-hidden="true">{ICONO_CUANDO[b.cuando]}</b>{!soloIcono && t(NOMBRE_CUANDO[b.cuando])}</span>}
          {b.pista && !pistaCentro && <span className="av-b-pista jg-contenido" lang={EN}>{b.pista}</span>}
        </span>
      )}
    </div>
  );
}

/* ── Las gotas de combustible ── */

export function Gotas({ n, max }: { n: number; max: number }) {
  const { t } = useI18n();
  return (
    <span className="av-gotas" role="img" aria-label={t('Combustible: {n} de {m}', { n, m: max })}>
      {Array.from({ length: max }, (_, k) => (
        <svg key={k} viewBox="0 0 20 26" className={k < n ? 'llena' : 'vacia'} aria-hidden="true">
          <path d="M10 2 C10 2 2 12 2 17 a8 8 0 0 0 16 0 C18 12 10 2 10 2 Z" />
        </svg>
      ))}
    </span>
  );
}

/* ── El cielo de fondo ── */

export function FondoCielo({ forma, eso }: { forma: 'ancho' | 'alto'; eso: boolean }) {
  const src = useHueco(HUECO_AVION(`fondo-${eso ? 'eso' : 'primaria'}-${forma}`));
  if (src) return <img className="av-fondo-img" src={src} alt="" draggable={false} />;
  return (
    <span className={`av-fondo${eso ? ' eso' : ''}`} aria-hidden="true">
      <span className="av-nube n1" /><span className="av-nube n2" /><span className="av-nube n3" />
      <span className="av-sol" />
      <span className="av-colinas" />
      <span className="av-pista" />
    </span>
  );
}
