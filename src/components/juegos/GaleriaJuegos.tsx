/**
 * La galería de los juegos para la clase (26-11-2026): filtro por área y una tarjeta grande por juego, con su
 * portada, su área y sus tramos. Las áreas y los juegos que aún no existen salen como «Próximamente», sin poderse
 * abrir. Está dentro de Recursos («Juegos para la clase») y en una ventana desde el botón del mando de la pizarra
 * (`VentanaJuegos`). El catálogo es `lib/juegos/catalogo.ts`.
 */
import { useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { BookOpen, Calculator, FlaskConical, Gamepad2, Languages, MessageCircle, MonitorPlay, Sparkles, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { AREAS, tarjetasDeGaleria, tramosDeJuego, type AreaJuego, type Juego } from '../../lib/juegos/catalogo';
import { TRAMOS } from '../../lib/juegos/tramos';
import { eleccionDeTexto, leerEleccionGuardada, suscribirEleccion } from '../../lib/juegos/eleccion';
import { MonstruoDibujo } from './MonstruoDibujo';
import { Avioneta } from './AvionPiezas';
import { Personaje } from './Personaje';
import { FormaPieza } from './PiezaPuzle';
import { Racimo } from './AhorcadoPiezas';
import { useHueco } from './usoJuego';

const ICONO: Record<AreaJuego, typeof Calculator> = {
  matematicas: Calculator, castellano: BookOpen, valenciano: MessageCircle, ingles: Languages, ciencias: FlaskConical,
};
/** Los tramos, cortos, para las fichas de cada tarjeta. */
const CORTO: Record<string, string> = { p12: '1-2', p34: '3-4', p56: '5-6', e12: '1-2', e34: '3-4' };

const CLAVE_FILTRO = 'aulapro_juegos_area';
function leerFiltro(): AreaJuego | 'todas' {
  try {
    const v = localStorage.getItem(CLAVE_FILTRO);
    return AREAS.some(a => a.id === v) ? v as AreaJuego : 'todas';
  } catch { return 'todas'; }
}

/** La portada de cada juego en su tarjeta: el dibujo del dueño (`portada.webp`) o uno de código. */
function PortadaJuego({ juego }: { juego: Juego }) {
  const propia = useHueco(`juegos/${juego.id}/portada.webp`);
  // Los que eligieron los equipos la última vez: la galería sigue montada debajo del juego, así que se actualiza al elegir
  const guardada = useSyncExternalStore(suscribirEleccion, leerEleccionGuardada, () => null);
  const personajes = useMemo(() => eleccionDeTexto(guardada), [guardada]);
  if (propia) return <img className="jg-portada-img" src={propia} alt="" draggable={false} />;
  if (juego.id === 'monstruos') {
    return (
      <span className="jg-monstruos" aria-hidden="true">
        <MonstruoDibujo forma={0} tono={0} cara="boca" className="jg-mo-m" />
        <img className="jg-mo-cosa c1" src="ilustraciones/com-manzana.webp" alt="" draggable={false} />
        <img className="jg-mo-cosa c2" src="ilustraciones/ani-pato.webp" alt="" draggable={false} />
        <MonstruoDibujo forma={2} tono={3} cara="lleno" className="jg-mo-m peq" />
      </span>
    );
  }
  if (juego.id === 'cuerda') return <img className="jg-portada-img cuerda" src="juegos/cuerda/neutral.webp" alt="" draggable={false} />;
  if (juego.id === 'recta') {
    return (
      <span className="jg-recta" aria-hidden="true">
        <img className="jg-recta-sol" src="ilustraciones/nat-sol.webp" alt="" draggable={false} />
        <span className="jg-recta-linea">{[0, 1, 2, 3, 4, 5].map(k => <span key={k}><b>{k}</b></span>)}</span>
        {/* Los personajes que eligieron los equipos la última vez, corriendo el uno hacia el otro */}
        <span className="jg-recta-m m0"><Personaje id={personajes[0]} pose="carrera" alto="100%" /></span>
        <span className="jg-recta-m m1"><Personaje id={personajes[1]} pose="carrera" alto="100%" mirando="izquierda" /></span>
        <img className="jg-recta-e" src="ilustraciones/esp-estrella.webp" alt="" draggable={false} />
      </span>
    );
  }
  if (juego.id === 'cajon') {
    // «¡Al cajón!»: tres tarjetas en paracaídas sobre tres cajas de madera
    return (
      <span className="jg-cajon" aria-hidden="true">
        {['ani-vaca', 'ani-ballena', 'nat-seta'].map((x, k) => (
          <span key={x} className={`jg-cajon-t t${k}`}><span className="jg-cajon-p" /><img src={`ilustraciones/${x}.webp`} alt="" draggable={false} /></span>
        ))}
        <span className="jg-cajon-cajas"><span /><span /><span /></span>
      </span>
    );
  }
  if (juego.id === 'domino') {
    // «Efecto dominó»: una fila de fichas de colores cayendo en cadena hacia la campana
    return (
      <span className="jg-domino" aria-hidden="true">
        {['nat-germinacion', 'nat-flor', 'com-manzana', 'nat-frutal', 'nat-sol'].map((x, k) => (
          <span key={x} className={`jg-domino-f f${k}`} style={{ '--k': k } as CSSProperties}><img src={`ilustraciones/${x}.webp`} alt="" draggable={false} /></span>
        ))}
        <span className="jg-domino-pj"><Personaje id={personajes[0]} pose="carrera" alto="100%" /></span>
      </span>
    );
  }
  if (juego.id === 'encaixa') {
    // «Encaixa!»: la cinta de la fábrica con tres piezas y el personaje del rojo corriendo con una caja
    return (
      <span className="jg-encaixa" aria-hidden="true">
        <span className="jg-encaixa-cinta">{["l'", 'al', 'ny'].map((f, k) => <span key={f} className={`jg-encaixa-p${k === 1 ? ' or' : ''}`}>{f.replace("'", '’')}</span>)}</span>
        <span className="jg-encaixa-m"><Personaje id={personajes[0]} pose="carrera" alto="100%" /></span>
      </span>
    );
  }
  if (juego.id === 'caca') {
    // «Caça l'error»: una frase con el trozo malo bajo la lupa y la torre de bloques del rojo con su personaje
    return (
      <span className="jg-caca" aria-hidden="true">
        <span className="jg-caca-frase" lang="ca-ES-valencia">Tinc <b>que</b> anar</span>
        <span className="jg-caca-lupa">🔍</span>
        <span className="jg-caca-torre">{[0, 1, 2, 3].map(k => <span key={k} className="jg-caca-b" style={{ '--k': k } as CSSProperties} />)}</span>
        <span className="jg-caca-pj"><Personaje id={personajes[0]} pose="quieto" alto="100%" /></span>
      </span>
    );
  }
  if (juego.id === 'tren') {
    // «El tren de las frases»: la locomotora del rojo con su maquinista y tres vagones con palabras
    return (
      <span className="jg-tren" aria-hidden="true">
        <span className="jg-tren-via" />
        <span className="jg-tren-loco"><span className="jg-tren-cuerpo" /><span className="jg-tren-pj"><Personaje id={personajes[0]} pose="quieto" alto="100%" /></span></span>
        {['Las', 'vacas', 'bailan'].map((w, k) => <span key={w} className={`jg-tren-v v${k}`} lang="es-ES">{w}</span>)}
      </span>
    );
  }
  if (juego.id === 'avion') {
    // «El avión de las frases»: tres globos con palabras y la avioneta del rojo, con su piloto y su pancarta
    return (
      <span className="jg-avion" aria-hidden="true">
        {['He', 'always', 'walks'].map((w, k) => <span key={w} className={`jg-avion-g g${k}`} lang="en-GB">{w}</span>)}
        <span className="jg-avion-a"><Avioneta equipo={0} personaje={personajes[0]} pose="quieto" reducir /></span>
      </span>
    );
  }
  if (juego.id === 'puzle') {
    // «Puzlabras»: tres piezas que encajan sobre el tapete, con el personaje del rojo al lado
    return (
      <span className="jg-puzle" aria-hidden="true">
        <span className="jg-puzle-piezas">
          {['PUZ', 'LA', 'BRAS'].map((x, k) => (
            <span key={x} className="jg-puzle-p" style={{ '--k': k } as CSSProperties}>
              <FormaPieza izq={k === 0 ? 'recto' : 'encaje'} der={k === 2 ? 'recto' : 'encaje'} /><b>{x}</b>
            </span>
          ))}
        </span>
        <span className="jg-puzle-m"><Personaje id={personajes[0]} pose="quieto" alto="100%" /></span>
      </span>
    );
  }
  if (juego.id === 'ahorcado') {
    // «El ahorcado»: el personaje del rojo colgado de sus globos (nada de horcas) y una palabra a medias. Con estilos en
    // línea: los de `ahorcado.css` llegan con el juego, no con la galería
    const casilla: CSSProperties = {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '1.4em', height: '1.7em', borderRadius: 4,
      background: '#fff', color: '#0f172a', fontWeight: 900, boxShadow: 'inset 0 -3px 0 #1e293b',
    };
    return (
      <span
        className="jg-ahorcado" aria-hidden="true"
        style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '7%', padding: '4% 8% 0', background: 'linear-gradient(180deg, #7dd3fc, #e0f2fe)' }}
      >
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '96%', aspectRatio: '0.55' }}>
          <span style={{ flex: '0 0 50%', width: '100%', display: 'flex' }}><Racimo max={6} quedan={6} /></span>
          <span style={{ flex: 1, minHeight: 0, display: 'flex', justifyContent: 'center' }}><Personaje id={personajes[0]} pose="quieto" alto="100%" /></span>
        </span>
        <span style={{ display: 'flex', gap: 4, alignSelf: 'center', fontSize: 'clamp(12px, 2.2vw, 22px)' }}>
          {['G', '', 'O', '', 'O'].map((x, k) => <span key={k} style={casilla}>{x}</span>)}
        </span>
      </span>
    );
  }
  if (juego.id === 'saltasilabas') {
    // «Saltasílabas»: un río con una piedra por sílaba y el personaje del rojo en el salto grande
    return (
      <span className="jg-salta" aria-hidden="true">
        <span className="jg-salta-rio" />
        {['SAL', 'TA', 'SÍ', 'LA', 'BAS'].map((s, k) => <span key={s} className={`jg-salta-p${k === 2 ? ' fuerte' : ''}`} style={{ '--k': k } as CSSProperties}>{s}</span>)}
        <span className="jg-salta-m"><Personaje id={personajes[0]} pose="carrera" alto="100%" /></span>
      </span>
    );
  }
  return <Gamepad2 size={56} aria-hidden="true" />;
}

/** `onJugar` recibe también el área del filtro (o `null` con «Todas»): un juego de dos áreas empieza en su lengua. */
export function GaleriaJuegos({ onJugar }: { onJugar: (juego: Juego, area: AreaJuego | null) => void }) {
  const { t } = useI18n();
  const [filtro, setFiltro] = useState<AreaJuego | 'todas'>(leerFiltro);
  const elegir = (f: AreaJuego | 'todas') => {
    setFiltro(f);
    try { localStorage.setItem(CLAVE_FILTRO, f); } catch { /* sin almacenamiento */ }
  };
  const tarjetas = tarjetasDeGaleria(filtro);
  const area = (id: AreaJuego) => AREAS.find(a => a.id === id)!;

  return (
    <div className="jg-galeria">
      <div className="jg-filtro" role="radiogroup" aria-label={t('Área')}>
        <button type="button" role="radio" aria-checked={filtro === 'todas'} className={`jg-chip${filtro === 'todas' ? ' sel' : ''}`} onClick={() => elegir('todas')}>
          <Sparkles size={15} aria-hidden="true" />{t('Todas')}
        </button>
        {AREAS.map(a => {
          const Ico = ICONO[a.id];
          return (
            <button
              key={a.id} type="button" role="radio" aria-checked={filtro === a.id} className={`jg-chip${filtro === a.id ? ' sel' : ''}`}
              style={{ '--jg-c': a.color } as CSSProperties} onClick={() => elegir(a.id)}
            >
              <Ico size={15} aria-hidden="true" />{t(a.nombre)}
            </button>
          );
        })}
      </div>
      <div className="jg-tarjetas">
        {tarjetas.map(tj => {
          if (tj.tipo === 'pronto') {
            const a = area(tj.area);
            const Ico = ICONO[a.id];
            return (
              <div key={a.id} className="jg-card pronto" style={{ '--jg-c': a.color } as CSSProperties} aria-disabled="true">
                <span className="jg-portada"><Ico size={40} aria-hidden="true" /></span>
                <span className="jg-cuerpo">
                  <span className="jg-area">{t(a.nombre)}</span>
                  <span className="jg-ttl">{t('Próximamente')}</span>
                  <span className="jg-txt">{tj.faltan === 1 ? t('Un juego nuevo de esta área, para todos los cursos.') : t('{n} juegos nuevos de esta área, para todos los cursos.', { n: tj.faltan })}</span>
                </span>
              </div>
            );
          }
          const j = tj.juego;
          const a = area(tj.area);
          // Los tramos que aún no tiene en este área (sin banco revisado): «Próximamente en este tramo»
          const tramos = tramosDeJuego(j, filtro);
          const pronto = TRAMOS.filter(x => !tramos.includes(x.id));
          return (
            <button key={j.id} type="button" className="jg-card" style={{ '--jg-c': j.color } as CSSProperties} onClick={() => onJugar(j, filtro === 'todas' ? null : filtro)}>
              <span className="jg-portada"><PortadaJuego juego={j} /></span>
              <span className="jg-cuerpo">
                <span className="jg-area">{t(a.nombre)}</span>
                <span className="jg-ttl">{t(j.nombre)}</span>
                <span className="jg-txt">{t(j.descripcion)}</span>
                <span className="jg-tramos" aria-label={[
                  t('Para: {tramos}', { tramos: tramos.map(x => t(TRAMOS.find(y => y.id === x)!.nombre)).join(', ') }),
                  ...(pronto.length > 0 ? [t('Próximamente en este tramo: {tramos}', { tramos: pronto.map(x => t(x.nombre)).join(', ') })] : []),
                ].join('. ')}>
                  {TRAMOS.map(x => (
                    <span key={x.id} className={`jg-tramo ${x.etapa}${tramos.includes(x.id) ? '' : ' no'}`} aria-hidden="true" title={tramos.includes(x.id) ? undefined : t('Próximamente en este tramo')}>
                      <b>{x.etapa === 'eso' ? t('ESO@@corto') : t('Prim.')}</b>{CORTO[x.id]}
                    </span>
                  ))}
                </span>
                {pronto.length > 0 && <span className="jg-pronto-tramo" aria-hidden="true">{t('Los tramos tachados, próximamente')}</span>}
                <span className="jg-ft"><span className="jg-go"><MonitorPlay size={16} aria-hidden="true" />{t('Jugar')}</span></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** La galería en una ventana (desde la pizarra). Escape, la X, tocar fuera o el botón de atrás la cierran. */
export function VentanaJuegos({ onJugar, onCerrar }: { onJugar: (juego: Juego, area: AreaJuego | null) => void; onCerrar: () => void }) {
  const { t } = useI18n();
  return (
    <div
      className="jg-ventana-fondo" onClick={e => { if (e.target === e.currentTarget) onCerrar(); }}
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onCerrar(); } }}
    >
      <div className="jg-ventana" role="dialog" aria-modal="true" aria-label={t('Juegos para la clase')}>
        <div className="jg-ventana-hd">
          <span className="jg-ventana-ttl"><Gamepad2 size={20} aria-hidden="true" />{t('Juegos para la clase')}</span>
          <button type="button" className="jg-cerrar" aria-label={t('Cerrar')} title={t('Cerrar')} autoFocus onClick={onCerrar}><X size={20} /></button>
        </div>
        <GaleriaJuegos onJugar={onJugar} />
      </div>
    </div>
  );
}
