/**
 * El taller de un equipo en «Encaixa!» (components/juegos/Encaixa.tsx): sus encargos con su hueco, su camión con las
 * cajas cargadas, su personaje y, desde 3.º, su cajón.
 *
 * - Cada encargo es una tarjeta de cartón con su dibujo, el texto y el hueco (`data-encarrec`: la capa de las piezas
 *   la encuentra al soltar; toda la tarjeta es zona de captura). Al encajar, la pieza hace clic con un sello, en una
 *   contracción se ve la fusión (a + el → al) y la tarjeta se cierra en una caja que vuela al camión mientras el
 *   personaje corre. Al rebotar, la tarjeta enseña el porqué en valenciano, con la letra que decide resaltada, el
 *   taller tiembla un poco y queda bloqueado mientras se ve (con su barra). Tras dos fallos en el mismo encargo, su
 *   hueco brilla.
 * - **El porqué y el bloqueo salen del estado de la partida** (`motius` y `bloquejat`, que calcula la pantalla con el
 *   tiempo de juego): con la pausa se quedan. Lo que solo adorna (la pose, el temblor, la nota de un acierto difícil)
 *   lo lleva el evento del equipo (`evento.n`) con temporizadores locales, que se quitan al salir; así el taller no
 *   se vuelve a pintar en cada fotograma de la cinta.
 */
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Lock, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import { LLIURAMENT, type Encarrec, type EquipEncaixa, type IndiceEquipo, type MetaEncaixa } from '../../lib/juegos/encaixa';
import type { Efecto } from '../../lib/juegos/efectos';
import { llegirPecaPrep } from '../../lib/juegos/encaixaRegles';
import { Boton } from './Boton';
import { Chispas, Sello } from './Efectos';
import { MarcaEquipo } from './DosEquipos';
import { PecaQuieta } from './EncaixaPeces';
import { HUECO_ENCAIXA } from '../../lib/juegos/encaixaPantalla';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';

const LANG = 'ca-ES-valencia';

/** El texto con la parte que decide resaltada. */
function Resaltat({ text, rang }: { text: string; rang?: readonly [number, number] | null }) {
  if (!rang) return <>{text}</>;
  return <>{text.slice(0, rang[0])}<mark className="en-decideix">{text.slice(rang[0], rang[1])}</mark>{text.slice(rang[1])}</>;
}

/** El camión del equipo, de código (o el del dueño teñido), con las cajas cargadas. */
export function Camio({ equip, caixes, meta, className, children }: { equip: IndiceEquipo; caixes: number; meta: number; className?: string; children?: ReactNode }) {
  const img = useHueco(HUECO_ENCAIXA('camion'));
  const mostrar = Math.min(caixes, 12);
  return (
    <span className={`en-camio e${equip}${className ? ` ${className}` : ''}`} aria-hidden="true">
      <span className="en-camio-carrega">
        {Array.from({ length: mostrar }, (_, k) => <span key={k} className="en-caixeta" style={{ '--k': k } as CSSProperties} />)}
      </span>
      {img ? <img className="en-camio-img" src={img} alt="" draggable={false} /> : (
        <span className="en-camio-cos"><span className="en-camio-cabina" /><span className="en-camio-roda r1" /><span className="en-camio-roda r2" /></span>
      )}
      {children}
      {meta > 0 && <span className="en-camio-meta" style={{ '--p': Math.min(1, caixes / meta) } as CSSProperties} />}
    </span>
  );
}

/** Una tarjeta de encargo. */
const TargetaEncarrec = memo(function TargetaEncarrec({ enc, equip, majuscules, sobre, triat, motiu, info, fet, ajuda, onVeu }: {
  enc: Encarrec; equip: IndiceEquipo; majuscules: boolean; sobre: boolean; triat: boolean;
  /** El porqué del último fallo, mientras se ve. */
  motiu: string | null;
  /** El aviso no es de un fallo (la pieza dorada): sin rojo. */
  info?: boolean;
  /** Recién encajado: la pieza en el hueco. */
  fet: string | null;
  ajuda: boolean;
  onVeu: ((text: string) => void) | null;
}) {
  const { t } = useI18n();
  const it = enc.item;
  const caixa = useHueco(HUECO_ENCAIXA(enc.daurat ? 'caja-dorada' : 'caja'));
  const peca = fet ? llegirPecaPrep(fet) : null;
  const fusio = !!peca && peca.junta;
  const etiqueta = t('Encargo: {text}', { text: `${it.abans} ___ ${it.despres}`.trim() });
  return (
    <div
      className={`en-enc${enc.daurat ? ' daurat' : ''}${enc.expres ? ' expres' : ''}${sobre ? ' sobre' : ''}${triat ? ' triat' : ''}${motiu ? ' amb-motiu' : ''}${fet ? ' fet' : ''}${ajuda ? ' ajuda' : ''}${enc.perdut !== undefined ? ' perdut' : ''}${it.dibuix ? '' : ' sense-dibuix'}`}
      data-encarrec={enc.uid} data-equip={equip} role="group" aria-label={etiqueta}
      style={{ '--caixa': caixa ? `url(${caixa})` : undefined } as CSSProperties}
    >
      {(enc.daurat || enc.expres) && <span className="en-cinta-valor">{enc.daurat ? '★ ×2' : t('Exprés ×2')}</span>}
      {it.dibuix && <img className="en-enc-dibuix" src={`ilustraciones/${it.dibuix}.webp`} alt="" draggable={false} />}
      <span className={`en-enc-text jg-contenido${majuscules ? ' majuscules' : ''}`} lang={LANG}>
        {it.abans && <span>{it.abans} </span>}
        <span className={`en-forat${it.tipus === 'digraf' ? ' dins' : ''}`}>
          {fet ? (
            <span className="en-encaixada">
              {fusio && <span className="en-fusio" aria-hidden="true">{peca!.prep} + {peca!.art}</span>}
              <PecaQuieta forma={fet} daurada={enc.daurat} className="clic" />
            </span>
          ) : <span className="en-forat-buit" aria-hidden="true" />}
        </span>
        {it.despres && (
          <span className="en-despres">{it.tipus === 'digraf' ? '' : ' '}<Resaltat text={it.despres} rang={(motiu && !info) || ajuda ? it.resalta : null} /></span>
        )}
      </span>
      {onVeu && !fet && (
        <Boton alSoltar className="en-veu" aria-label={t('Escuchar: {texto}', { texto: it.veu })} onPulsar={() => onVeu(it.veu)}><Volume2 size={18} /></Boton>
      )}
      {motiu && <span className={`en-motiu jg-contenido${info ? ' info' : ''}`} lang={LANG} role="note">{motiu}</span>}
      {enc.perdut !== undefined && <span className="en-perdut">{t('Se la ha llevado el otro equipo')}</span>}
      {fet && <span className="en-enc-chispas"><Chispas n={12} alcance={70} /></span>}
      {fet && <Sello color={enc.daurat ? '#a16207' : '#15803d'}>{enc.valor > 1 ? '+2' : '✓'}</Sello>}
    </div>
  );
});

export interface PropsTaller {
  equip: IndiceEquipo;
  e: EquipEncaixa;
  maxEnc: number;
  meta: MetaEncaixa;
  tramo: string;
  nom: string;
  personatge: string;
  majuscules: boolean;
  cajo: boolean;
  solo: boolean;
  /** Los encargos que enseñan ahora su porqué (sus uid, separados por comas) y si el taller está bloqueado. */
  motius: string;
  bloquejat: boolean;
  /** Los encargos que tienen una pieza encima ahora (al arrastrar) y el cajón. */
  sobre: ReadonlySet<string>;
  /** El encargo elegido con el teclado. */
  triat: number | null;
  reduir: boolean;
  efecte: (e: Efecto) => void;
  veu: ((text: string) => void) | null;
  /** Las teclas, para la ayuda («W/S piezas · A/D encargos · E soltar · Q cajón»). */
  teclesText: string;
  forma: 'ancho' | 'alto';
}

/** Lo que adorna tras los eventos de un equipo hasta que su temporizador lo quita. */
interface Efectes {
  n: number;
  pose: { p: PosePersonaje; n: number };
  tremola: number;
  nota: { n: number; text: string; regla: string } | null;
  caixaVola: number;
}
const SENSE_EFECTES: Efectes = { n: 0, pose: { p: 'quieto', n: 0 }, tremola: 0, nota: null, caixaVola: 0 };

function aplicarEvento(f: Efectes, e: EquipEncaixa, reduir: boolean): Efectes {
  const ev = e.evento!;
  const g: Efectes = { ...f, n: ev.n };
  if (ev.tipo === 'acierto') {
    g.pose = { p: ev.puntos && ev.puntos > 1 ? 'accion' : 'carrera', n: ev.n };
    g.caixaVola = ev.n;
    const enc = [...e.encarrecs, e.daurat].find(c => c?.uid === ev.encarrec);
    if (ev.trampa && enc) g.nota = { n: ev.n, text: enc.item.frase, regla: enc.item.regla };
  } else if (ev.tipo === 'fallo') {
    g.pose = { p: 'triste', n: ev.n };
    if (!reduir) g.tremola = ev.n;
  }
  return g;
}

export const TallerEncaixa = memo(function TallerEncaixa(p: PropsTaller) {
  const { t } = useI18n();
  const { e, equip } = p;
  const fons = useHueco(HUECO_ENCAIXA(`fondo-primaria-${p.forma}`));
  // Los efectos de cada evento: se ponen al pintar (con el evento nuevo) y se quitan con un temporizador
  const [fx, setFx] = useState<Efectes>(() => ({ ...SENSE_EFECTES, n: e.evento?.n ?? 0 }));
  if (e.evento && e.evento.n !== fx.n) setFx(aplicarEvento(fx, e, p.reduir));
  // Los temporizadores de los adornos: siguen aunque llegue otro evento (cada uno quita lo suyo) y se quitan al salir
  const timers = useRef<number[]>([]);
  useEffect(() => () => { for (const id of timers.current) window.clearTimeout(id); timers.current = []; }, []);
  useEffect(() => {
    const ev = e.evento;
    if (!ev || ev.n !== fx.n) return;
    const n = ev.n;
    const despres = (ms: number, f: () => void) => {
      const id = window.setTimeout(() => { timers.current = timers.current.filter(x => x !== id); f(); }, ms);
      timers.current.push(id);
    };
    if (ev.tipo === 'acierto') {
      p.efecte('acierto');
      despres(120, () => p.efecte('pop'));
      despres(LLIURAMENT, () => setFx(x => (x.pose.n === n ? { ...x, pose: { p: 'quieto', n } } : x)));
      despres(2200, () => setFx(x => (x.nota?.n === n ? { ...x, nota: null } : x)));
    } else if (ev.tipo === 'fallo') {
      p.efecte('fallo');
      despres(600, () => setFx(x => (x.pose.n === n ? { ...x, pose: { p: 'quieto', n } } : x)));
      despres(450, () => setFx(x => (x.tremola === n ? { ...x, tremola: 0 } : x)));
    } else if (ev.tipo === 'noDaurada' || ev.tipo === 'rebot' || ev.tipo === 'bloqueado' || ev.tipo === 'perdida') p.efecte('nada');
    else if (ev.tipo === 'guardar') p.efecte('fijar');
    else if (ev.tipo === 'expres') p.efecte('turbo');
  }, [fx.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const { tremola, nota, caixaVola } = fx;
  const pose = fx.pose.p;
  // El porqué de cada encargo y el bloqueo, del estado de la partida
  const vius = new Set(p.motius ? p.motius.split(',').map(Number) : []);
  const motiuDe = (c: Encarrec): string | null => {
    if (!vius.has(c.uid) || !c.motiu) return null;
    return c.motiu.info === 'daurada' ? t('Aquí solo encaja la pieza dorada ★') : c.motiu.text;
  };

  const encarrecs = [...e.encarrecs].sort((a, b) => a.pos - b.pos);
  const totes: Encarrec[] = e.daurat ? [e.daurat, ...encarrecs] : encarrecs;
  const metaN = p.meta.tipo === 'caixes' ? p.meta.n : 0;
  return (
    <div className={`en-taller e${equip}${tremola ? ' jg-tiembla' : ''}${p.solo ? ' solo' : ''}`} data-forma={p.forma}>
      {fons ? <img className="en-fons-img" src={fons} alt="" draggable={false} /> : <span className="en-fons" aria-hidden="true"><span className="en-finestra f1" /><span className="en-finestra f2" /><span className="en-prestatge" /></span>}
      <div className="en-cap">
        {!p.solo && <span className="en-nom"><MarcaEquipo equipo={equip} />{p.nom}</span>}
        {/* El candado y lo que queda de bloqueo, en la cabecera: siempre a la vista */}
        {p.bloquejat && (
          <span key={e.bloquejat} className="en-bloqueig-ind" aria-hidden="true">
            <Lock size={22} aria-hidden="true" /><span className="en-bloqueig-barra" style={{ animationDuration: `${Math.max(1, e.bloquejat - e.bloqueigDes)}ms` }} />
          </span>
        )}
        <span className="en-compte" aria-label={t(e.caixes === 1 ? '{n} caja' : '{n} cajas', { n: e.caixes })}>
          <span className="en-compte-n">{e.caixes}</span>{metaN > 0 && <span className="en-compte-de">/{metaN}</span>}
        </span>
      </div>
      <div className="en-encarrecs" style={{ '--n': totes.length } as CSSProperties}>
        {totes.map(c => (
          <TargetaEncarrec
            key={c.uid} enc={c} equip={equip} majuscules={p.majuscules} sobre={p.sobre.has(`e${c.uid}`)} triat={p.triat === c.uid}
            motiu={motiuDe(c)} info={!!c.motiu?.info} fet={c.fet ? c.fet.forma : null} ajuda={!c.fet && c.fallos >= 2} onVeu={p.veu}
          />
        ))}
        {/* La sombra, debajo de la tarjeta que enseña el porqué; sin `role="status"`: el porqué ya lo dice el aviso del
            equipo («Fallo: …») */}
        {p.bloquejat && <span className="en-bloqueig" aria-hidden="true" />}
      </div>
      <div className="en-peu">
        {/* Con cada caja, el personaje la lleva corriendo al camión y vuelve */}
        <span key={pose === 'carrera' || pose === 'accion' ? caixaVola : 0} className={`en-pj${(pose === 'carrera' || pose === 'accion') && !p.reduir ? ' porta' : ''}`}>
          {(pose === 'carrera' || pose === 'accion') && <span className="en-pj-caixa" aria-hidden="true" />}
          <Personaje id={p.personatge} pose={pose} alto="var(--en-pj)" reducir={p.reduir} />
        </span>
        <Camio equip={equip} caixes={e.caixes} meta={metaN} />
        {p.cajo && (
          <span className={`en-cajo${p.sobre.has('cajo') ? ' sobre' : ''}`} data-cajo={equip} aria-label={t('Cajón')}>
            <span className="en-cajo-t">{t('Cajón')}</span>
          </span>
        )}
      </div>
      {nota && (
        <span key={nota.n} className="en-nota">
          <b lang={LANG}>{t('¡Muy bien!')} {nota.text}</b>
          <small lang={LANG}>{nota.regla}</small>
        </span>
      )}
      <span className="en-tecles" aria-hidden="true">{p.teclesText}</span>
    </div>
  );
});
