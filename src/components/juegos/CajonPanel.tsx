/**
 * La mitad de un equipo en «¡Al cajón!» (components/juegos/AlCajon.tsx): el cielo por donde bajan las tarjetas, la
 * fila de cajas abajo y el personaje del equipo junto a ellas, de operario.
 *
 * - **Tocar una caja** manda a ella la tarjeta de delante (la más baja, resaltada con el color del equipo), en
 *   `pointerdown`; **arrastrar** cualquier tarjeta a una caja elige otra. Cada tarjeta atiende a su propio dedo
 *   (`useArrastre`, con `setPointerCapture`) y un dedo del otro equipo nunca la mueve.
 * - Lo que pasa se ve: la tarjeta vuela a su caja (o la caja la escupe), la caja rebota con chispas o tiembla, la
 *   buena parpadea, el personaje salta, se pone triste o celebra la racha, y tras un fallo sale la tarjeta «por qué»
 *   (la tarjeta, su caja buena y el rasgo que decide; en una dorada, su nota).
 * - Con «reducir movimiento», sin caídas: una cola de tres tarjetas que avanzan a saltos, cada una con su barra.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Volume2, Zap } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  MAX_COGIDA, RACHA_DOBLE, cajasDe, criterioActual, delantera, ejemplarDe, enTurbo, parado, porQue, progresoDe,
  type Evento, type IndiceEquipo, type PartidaCajon, type Tarjeta,
} from '../../lib/juegos/cajon';
import type { CajaBanco } from '../../lib/juegos/bancos/ciencias/tipos';
import { nombreEjemplar } from '../../lib/juegos/bancos/ciencias/lengua';
import { langDe } from '../../lib/juegos/lenguaContenido';
import type { Efecto } from '../../lib/juegos/efectos';
import { useArrastre, type AsasArrastre } from '../../hooks/useArrastre';
import { Boton } from './Boton';
import { IconoCaja, Paracaidas, TarjetaCajon } from './CajonPiezas';
import { COLORES_PARACAIDAS, HUECO_CAJON, TONOS_PARACAIDAS } from '../../lib/juegos/cajonDibujos';
import { Chispas, Sello } from './Efectos';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';

/** Lo que dura la tarjeta «por qué» tras un fallo. */
export const POR_QUE = 2000;
/** Lo que dura el vuelo de una tarjeta a su caja. */
const VUELO = 520;

interface Vuelo { n: number; ej: string; progreso: number; carril: number; destino: number; bien: boolean; aterriza: boolean }

export interface PropsPanelCajon {
  equipo: IndiceEquipo;
  partida: PartidaCajon;
  girada: boolean;
  forma: 'ancho' | 'alto';
  personaje: string;
  nombre: string;
  /** El nombre del otro equipo (para la cinta de una tarjeta de desafío). */
  otro: string;
  reducirMov: boolean;
  /** La partida está en pausa o detrás de un cartel: sin toques ni arrastres. */
  quieta: boolean;
  /** Las teclas de sus cajas, en orden («1» a «5» o «6» a «0»). */
  teclas: readonly string[];
  /** La tecla del Desafío. */
  teclaDesafio: string;
  efecto: (e: Efecto) => void;
  /** Leer en voz alta (si está encendido y hay voz). */
  decir: ((texto: string) => void) | null;
  onClasificar: (i: IndiceEquipo, caja: string, uid?: number) => void;
  onCoger: (i: IndiceEquipo, uid: number, si: boolean) => void;
  onDesafiar: (i: IndiceEquipo) => void;
}

/** El fondo del cielo: el dibujo del dueño (almacén o laboratorio, ancho o alto) o el de código. */
function Fondo({ eso, forma }: { eso: boolean; forma: 'ancho' | 'alto' }) {
  const src = useHueco(HUECO_CAJON(`fondo-${eso ? 'laboratorio' : 'almacen'}-${forma}`));
  if (src) return <img className="cj-fondo-img" src={src} alt="" draggable={false} />;
  if (eso) return <div className="cj-fondo eso" aria-hidden="true"><span className="cj-rejilla" /></div>;
  return (
    <div className="cj-fondo prim" aria-hidden="true">
      <span className="cj-tragaluz" /><span className="cj-haz h1" /><span className="cj-haz h2" />
      <span className="cj-estante e1" /><span className="cj-estante e2" />
    </div>
  );
}

/** Una caja de su fila. */
const Caja = memo(function Caja({ caja, k, n, tecla, eso, p12, lang, estado, onPulsar, contar }: {
  caja: CajaBanco; k: number; n: number; tecla: string; eso: boolean; p12: boolean;
  /** El `lang` del contenido (`es-ES` o `ca-ES-valencia`). */
  lang: string;
  /** Estable (no cambia en cada fotograma): así la caja no se vuelve a pintar mientras caen las tarjetas. */
  estado: 'bien' | 'mal' | 'buena' | null; onPulsar: (valor: string) => void; contar: number;
}) {
  const { t } = useI18n();
  const madera = useHueco(eso ? null : HUECO_CAJON('caja'));
  return (
    <Boton
      className={`cj-caja${eso ? ' eso' : ''}${estado ? ` ${estado}` : ''}`}
      aria-label={t('Caja {nombre}, tecla {tecla}', { nombre: caja.etiqueta, tecla })}
      title={p12 ? caja.etiqueta : undefined}
      style={{ '--k': k, '--n': n, ...(madera ? { '--cj-madera': `url(${madera})` } : {}) } as CSSProperties}
      onPulsar={() => onPulsar(caja.valor)}
    >
      {!eso && <IconoCaja caja={caja} />}
      {!p12 && <span className="cj-etiqueta jg-contenido" lang={lang}>{caja.etiqueta}</span>}
      <span className="cj-tecla" aria-hidden="true">{tecla}</span>
      {/* Un contador que cambia con cada tarjeta que entra: el rebote se repite */}
      {estado === 'bien' && <span key={contar} className="cj-caja-chispas"><Chispas n={10} alcance={46} /></span>}
    </Boton>
  );
});

/** Los efectos de la pantalla de un equipo: lo que se ve tras cada evento hasta que se retira solo. */
interface Efectos {
  /** El último evento visto. */
  n: number;
  vuelos: Vuelo[];
  porQueDe: Evento | null;
  trampa: Evento | null;
  cajaEstado: { valor: string; estado: 'bien' | 'mal'; n: number; buena?: string } | null;
  pose: { pose: PosePersonaje; hasta: number; n: number } | null;
  tiembla: number;
  sello: { n: number; texto: string; color: string } | null;
  desafioVa: number;
  /** Un cartel corto en medio: «¡Racha! Ahora ×2», «¡Desafío listo!»… (clave de `t()` y sus variables). */
  aviso: { n: number; clave: string; oro?: boolean } | null;
}
const SIN_EFECTOS: Efectos = { n: 0, vuelos: [], porQueDe: null, trampa: null, cajaEstado: null, pose: null, tiembla: 0, sello: null, desafioVa: 0, aviso: null };

/** Lo que cambia en la pantalla con un evento nuevo (sin sonidos: esos van aparte). */
function aplicarEvento(f: Efectos, ev: Evento, cajas: readonly CajaBanco[], reducir: boolean): Efectos {
  const g: Efectos = { ...f, n: ev.n };
  const destino = (valor: string | null | undefined) => Math.max(0, cajas.findIndex(c => c.valor === valor));
  const vuelo = (v: Omit<Vuelo, 'n' | 'ej'>) => (reducir ? f.vuelos : [...f.vuelos.slice(-4), { n: ev.n, ej: ev.ej!, ...v }]);
  if (ev.tipo === 'acierto' || ev.tipo === 'fallo') {
    const bien = ev.tipo === 'acierto';
    g.vuelos = vuelo({ progreso: ev.progreso ?? 0, carril: ev.carril ?? 0, destino: destino(ev.caja), bien, aterriza: false });
    g.cajaEstado = { valor: ev.caja!, estado: bien ? 'bien' : 'mal', n: ev.n, buena: bien ? undefined : ev.correcta };
    if (bien) {
      if ((ev.puntos ?? 1) >= 2 || ev.dorada) g.sello = { n: ev.n, texto: `+${ev.puntos}`, color: ev.dorada ? '#a16207' : '#15803d' };
      const accion = (ev.racha ?? 0) >= RACHA_DOBLE && (ev.racha ?? 0) % RACHA_DOBLE === 0;
      g.pose = { pose: accion ? 'accion' : 'celebra', hasta: accion ? 1400 : 600, n: ev.n };
      if (ev.dorada && !ev.lupa && ev.desafio == null) g.trampa = ev;
      if (ev.desafioListo) g.aviso = { n: ev.n, clave: '¡Desafío listo!', oro: true };
      else if (ev.racha === RACHA_DOBLE) g.aviso = { n: ev.n, clave: '¡Racha! Ahora, ×2' };
      else if (ev.desafio != null) g.aviso = { n: ev.n, clave: '¡Desafío superado!', oro: true };
    } else {
      if (!reducir) g.tiembla = ev.n;
      g.pose = { pose: 'triste', hasta: 600, n: ev.n };
      g.porQueDe = ev;
      g.trampa = null;
    }
  } else if (ev.tipo === 'aterriza') {
    g.vuelos = vuelo({ progreso: 1, carril: ev.carril ?? 0, destino: 0, bien: false, aterriza: true });
    g.pose = { pose: 'triste', hasta: 600, n: ev.n };
    g.porQueDe = ev;
  } else if (ev.tipo === 'desafioEnviado') {
    g.desafioVa = ev.n;
    g.aviso = { n: ev.n, clave: '¡Desafío enviado!', oro: true };
    g.pose = { pose: 'carrera', hasta: 900, n: ev.n };
  } else if (ev.tipo === 'desafioRecibido') {
    g.aviso = { n: ev.n, clave: '¡Os mandan un desafío!', oro: true };
  } else if (ev.tipo === 'desafioCobrado') {
    g.sello = { n: ev.n, texto: `+${ev.puntos}`, color: '#a16207' };
    g.aviso = { n: ev.n, clave: '¡Desafío ganado!', oro: true };
  }
  return g;
}

/** Retira un efecto (`que`) cuando pasa su tiempo; vuelve a contar si el efecto cambia. */
function useQuitar<T>(que: T | null, ms: number, setFx: (f: (x: Efectos) => Efectos) => void, quitar: (f: Efectos) => Efectos) {
  const q = useRef(quitar);
  useLayoutEffect(() => { q.current = quitar; });
  useEffect(() => {
    if (que === null || que === undefined) return;
    const id = window.setTimeout(() => setFx(f => q.current(f)), ms);
    return () => window.clearTimeout(id);
  }, [que, ms, setFx]);
}

function PanelCajonSinMemo(p: PropsPanelCajon) {
  const { t } = useI18n();
  const { partida, equipo: i } = p;
  const e = partida.equipos[i];
  const eso = partida.tramo.startsWith('e');
  const p12 = partida.tramo === 'p12';
  const crit = criterioActual(partida);
  const ordenes = e.ordenes;
  const cajas = useMemo(() => cajasDe(partida, i, crit), [ordenes, crit, i]); // eslint-disable-line react-hooks/exhaustive-deps
  const delante = delantera(e);
  const turbo = enTurbo(partida);
  const estaParado = parado(partida, i);
  const cayendo = partida.fase === 'cayendo';
  const ev = e.evento;
  // La lengua de las tarjetas: la de la colección de la partida (ya con sus textos en esa lengua)
  const lengua = partida.coleccion.lengua ?? 'es';
  const lang = langDe(lengua);

  /*
   * ── Lo que hace la pantalla con cada evento: vuelos, sellos, «por qué» y el personaje ──
   * Se deriva al pintar (un evento nuevo cambia el estado de los efectos) y cada efecto se retira solo con su tiempo.
   */
  const [fx, setFx] = useState<Efectos>(() => ({ ...SIN_EFECTOS, n: ev?.n ?? 0 }));
  if (ev && ev.n !== fx.n) setFx(aplicarEvento(fx, ev, cajas, p.reducirMov));
  const { vuelos, porQueDe, trampa, cajaEstado, pose, tiembla, sello, desafioVa, aviso } = fx;
  useQuitar(vuelos.length > 0 ? vuelos : null, VUELO + 400, setFx, f => ({ ...f, vuelos: f.vuelos.filter(v => v.n > (vuelos[vuelos.length - 1]?.n ?? 0)) }));
  useQuitar(porQueDe, POR_QUE, setFx, f => (f.porQueDe === porQueDe ? { ...f, porQueDe: null } : f));
  useQuitar(trampa, 1800, setFx, f => (f.trampa === trampa ? { ...f, trampa: null } : f));
  useQuitar(cajaEstado, cajaEstado?.estado === 'bien' ? 600 : POR_QUE, setFx, f => (f.cajaEstado === cajaEstado ? { ...f, cajaEstado: null } : f));
  useQuitar(pose, pose?.hasta ?? 0, setFx, f => (f.pose === pose ? { ...f, pose: null } : f));
  useQuitar(tiembla || null, 420, setFx, f => (f.tiembla === tiembla ? { ...f, tiembla: 0 } : f));
  useQuitar(sello, 900, setFx, f => (f.sello === sello ? { ...f, sello: null } : f));
  useQuitar(aviso, 1500, setFx, f => (f.aviso === aviso ? { ...f, aviso: null } : f));

  /* ── Los sonidos de cada evento (solo los nuevos: al volver a montar el panel, no suenan otra vez) ── */
  const sonado = useRef(ev?.n ?? 0);
  const efecto = p.efecto;
  useEffect(() => {
    if (!ev || ev.n <= sonado.current) return;
    sonado.current = ev.n;
    const ids: number[] = [];
    if (ev.tipo === 'acierto') {
      efecto(ev.dorada || ev.desafio != null ? 'campana' : 'acierto');
      if (ev.desafioListo) ids.push(window.setTimeout(() => efecto('turbo'), 250));
    } else if (ev.tipo === 'fallo') {
      efecto('escupir');
      ids.push(window.setTimeout(() => efecto('fallo'), 160));
    } else if (ev.tipo === 'aterriza') efecto('nada');
    else if (ev.tipo === 'desafioEnviado') efecto('silbato');
    else if (ev.tipo === 'desafioRecibido') efecto('pop');
    else if (ev.tipo === 'desafioCobrado') efecto('punto');
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [ev, efecto]);

  /* ── Arrastrar una tarjeta a una caja ── */
  const escena = useRef<HTMLDivElement>(null);
  const filaCajas = useRef<HTMLDivElement>(null);
  const [mano, setMano] = useState<Record<number, { fx: number; fy: number }>>({});
  const onCoger = p.onCoger, onClasificar = p.onClasificar;
  const cajaEn = (fx: number, y: number): string | null => {
    const z = escena.current, f = filaCajas.current;
    if (!z || !f) return null;
    // Encima de la fila de cajas (o casi): la caja que hay debajo del dedo
    if (y < z.clientHeight - f.offsetHeight - 28) return null;
    const k = Math.min(cajas.length - 1, Math.max(0, Math.floor(fx * cajas.length)));
    return cajas[k]?.valor ?? null;
  };
  const { asas, arrastrando } = useArrastre<number>({
    zona: escena, girada: p.girada, activo: cayendo && !p.quieta,
    alEmpezar: (uid, pt) => { onCoger(i, uid, true); setMano(m => ({ ...m, [uid]: { fx: pt.fx, fy: pt.fy } })); },
    alMover: (uid, pt) => setMano(m => ({ ...m, [uid]: { fx: pt.fx, fy: pt.fy } })),
    alSoltar: (uid, pt, cancelado) => {
      setMano(m => { const n = { ...m }; delete n[uid]; return n; });
      const valor = cancelado ? null : cajaEn(pt.fx, pt.y);
      if (valor) onClasificar(i, valor, uid);
      else onCoger(i, uid, false);
    },
  });

  /* ── Tocar una caja: una función estable, para que las cajas no se vuelvan a pintar en cada fotograma ── */
  const puedeTocar = cayendo && !p.quieta;
  const pulsarCaja = useCallback((valor: string) => { if (puedeTocar) onClasificar(i, valor); }, [puedeTocar, onClasificar, i]);

  /* ── La tarjeta «por qué» (y la nota de una dorada acertada): se calculan con el evento, no en cada fotograma ── */
  const coleccion = partida.coleccion;
  const { explica, ejPQ, textoPorQue } = useMemo(() => {
    const ex = porQueDe?.ej && porQueDe.crit ? porQue(coleccion, porQueDe.ej, porQueDe.crit) : null;
    const ej = porQueDe?.ej ? ejemplarDe(coleccion, porQueDe.ej) : null;
    return { explica: ex, ejPQ: ej, textoPorQue: ex && ej ? `${nombreEjemplar(ej, coleccion.lengua)}: ${ex.caja.etiqueta}. ${ex.nota ?? ex.rasgo}` : '' };
  }, [porQueDe, coleccion]);
  const { ejTrampa, notaTrampa } = useMemo(() => ({
    ejTrampa: trampa?.ej ? ejemplarDe(coleccion, trampa.ej) : null,
    notaTrampa: trampa?.ej && trampa.crit ? porQue(coleccion, trampa.ej, trampa.crit).nota : null,
  }), [trampa, coleccion]);

  const poseActual: PosePersonaje = pose?.pose ?? (turbo && cayendo ? 'carrera' : 'quieto');
  const aire = e.aire;
  // Con «reducir movimiento»: una cola de tres, de la más baja a la más alta
  const enCola = p.reducirMov ? [...aire].sort((a, b) => a.nace - b.nace || a.uid - b.uid).slice(0, 3) : aire;

  return (
    <div
      className={`cj-panel e${i}${turbo && cayendo ? ' turbo' : ''}${estaParado ? ' parado' : ''}${eso ? ' eso' : ''}`}
      style={{ '--n-cajas': cajas.length } as CSSProperties}
    >
      <div className="cj-cab">
        <span className="cj-equipo">{p.nombre}</span>
        <span className="cj-criterio jg-contenido" lang={lang} title={crit.nombre}>{crit.nombre}</span>
        {e.racha >= 2 && <span className={`cj-racha${e.racha >= RACHA_DOBLE ? ' doble' : ''}`} aria-label={t('Racha de {n}', { n: e.racha })}>🔥{e.racha}</span>}
        {partida.desafio && (
          <Boton
            className={`cj-desafio${e.desafioListo ? ' listo jg-latido' : ''}`} disabled={!e.desafioListo || !cayendo || p.quieta}
            aria-label={t('Mandar un desafío al otro equipo (tecla {tecla})', { tecla: p.teclaDesafio })}
            title={t('Desafío: mandar una dorada al otro equipo')}
            onPulsar={() => p.onDesafiar(i)}
          >
            <Zap size={18} aria-hidden="true" />{t('Desafío')}
          </Boton>
        )}
        <span className="cj-puntos" aria-label={e.puntos === 1 ? t('1 punto') : t('{n} puntos', { n: e.puntos })}>{e.puntos}</span>
      </div>

      <div ref={escena} className={`cj-escena${tiembla ? ' jg-tiembla' : ''}`}>
        <Fondo eso={eso} forma={p.forma} />
        <span className="sr-only">{delante ? t('Delante: {nombre}', { nombre: nombreEjemplar(ejemplarDe(partida.coleccion, delante.ej), lengua) }) : ''}</span>

        {/* Las tarjetas que caen (o, sin movimiento, la cola) */}
        <div className={`cj-aire${p.reducirMov ? ' cola' : ''}`}>
          {enCola.map((tj, k) => {
            const cogida = mano[tj.uid];
            const pr = progresoDe(e, tj);
            return (
              <TarjetaQueCae
                key={tj.uid} tarjeta={tj} k={k} progreso={pr} delante={delante?.uid === tj.uid} partida={partida} eso={eso}
                carriles={partida.carriles} mano={cogida} cogida={arrastrando(String(tj.uid))} reducir={p.reducirMov}
                nombreDesafio={tj.desafio != null ? (tj.desafio === i ? p.nombre : p.otro) : undefined}
                asas={asas(tj.uid, String(tj.uid))}
              />
            );
          })}
        </div>

        {/* Los vuelos a las cajas */}
        {vuelos.map(v => (
          <span
            key={v.n}
            className={`cj-vuelo${v.bien ? ' bien' : v.aterriza ? ' cae' : ' mal'}`}
            style={{ '--p': v.progreso, '--c': v.carril, '--nc': partida.carriles, '--d': v.destino } as CSSProperties}
            aria-hidden="true"
          >
            <TarjetaCajon ejemplar={ejemplarDe(partida.coleccion, v.ej)} eso={eso} lengua={lengua} />
          </span>
        ))}

        {/* El operario junto a las cajas */}
        <span className={`cj-operario${pose?.pose === 'celebra' ? ' salta' : ''}`} key={pose?.pose === 'celebra' ? `op${pose.n}` : 'op'}>
          <Personaje id={p.personaje} pose={poseActual === 'celebra' ? 'quieto' : poseActual} alto="var(--cj-pj)" mirando="izquierda" reducir={p.reducirMov} />
          {desafioVa > 0 && !p.reducirMov && <span key={`d${desafioVa}`} className="cj-avion" aria-hidden="true">⚡</span>}
        </span>

        {turbo && cayendo && <span className="cj-turbo-cartel" aria-hidden="true">{t('¡TURBO! ×2')}</span>}
        {sello && <span key={`s${sello.n}`} className="cj-sello-pos"><Sello color={sello.color}>{sello.texto}</Sello></span>}
        {aviso && !porQueDe && <span key={`a${aviso.n}`} className={`cj-aviso${aviso.oro ? ' oro' : ''}`} aria-hidden="true">{t(aviso.clave)}</span>}

        {cayendo && explica && ejPQ && porQueDe && (
          <div key={`p${porQueDe.n}`} className={`cj-porque${porQueDe.tipo === 'aterriza' ? ' duda' : ''}`} role="note">
            <span className="cj-pq-fila">
              <TarjetaCajon ejemplar={ejPQ} eso={eso} lengua={lengua} className="mini" />
              <span className="cj-pq-flecha" aria-hidden="true">→</span>
              <span className="cj-pq-caja">
                {!eso && <IconoCaja caja={explica.caja} />}
                {!p12 && <b className="jg-contenido" lang={lang}>{explica.caja.etiqueta}</b>}
              </span>
              {p.decir && (
                <Boton className="cu-ico cj-pq-voz" aria-label={t('Leer en voz alta')} onPulsar={() => p.decir?.(textoPorQue)}><Volume2 size={20} /></Boton>
              )}
            </span>
            {!p12 && <span className="cj-pq-rasgo jg-contenido" lang={lang}>{explica.nota ?? explica.rasgo}</span>}
            {porQueDe.tipo === 'aterriza' && <span className="cj-pq-duda">{t('¡Al cubo de dudas!')}</span>}
          </div>
        )}
        {cayendo && !porQueDe && trampa && ejTrampa && notaTrampa && !p12 && (
          <div key={`t${trampa.n}`} className="cj-trampa" role="note">
            <b className="jg-contenido" lang={lang}>★ {nombreEjemplar(ejTrampa, lengua)}</b>
            <span className="jg-contenido" lang={lang}>{notaTrampa}</span>
          </div>
        )}
        {estaParado && <span className="cj-parado" aria-hidden="true" />}
        <div ref={filaCajas} className={`cj-cajas${p12 ? ' solo-icono' : ''}`} key={crit.id} role="group" aria-label={t('Cajas: {criterio}', { criterio: crit.nombre })}>
          {cajas.map((c, k) => (
            <Caja
              key={c.valor} caja={c} k={k} n={cajas.length} tecla={p.teclas[k] ?? ''} eso={eso} p12={p12} lang={lang}
              estado={cajaEstado?.valor === c.valor ? cajaEstado.estado : cajaEstado?.buena === c.valor ? 'buena' : null}
              contar={cajaEstado?.n ?? 0}
              onPulsar={pulsarCaja}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Con `memo`: no se vuelve a pintar si en la pantalla cambia otra cosa (la pausa, un aviso, el nombre que se edita). */
export const PanelCajon = memo(PanelCajonSinMemo);

/** Una tarjeta en el aire: colgada de su paracaídas (Primaria) o como muestra (ESO), en su carril y a su altura. */
function TarjetaQueCae({ tarjeta, k, progreso, delante, partida, eso, carriles, mano, cogida, reducir, nombreDesafio, asas }: {
  tarjeta: Tarjeta; k: number; progreso: number; delante: boolean; partida: PartidaCajon; eso: boolean; carriles: number;
  mano?: { fx: number; fy: number }; cogida: boolean; reducir: boolean; nombreDesafio?: string;
  asas: AsasArrastre;
}) {
  const ej = ejemplarDe(partida.coleccion, tarjeta.ej);
  const estilo: Record<string, string | number> = { '--p': progreso, '--c': tarjeta.carril, '--nc': carriles, '--k': k };
  if (mano) { estilo['--mx'] = mano.fx; estilo['--my'] = mano.fy; }
  const tinte = tarjeta.uid % COLORES_PARACAIDAS.length;
  return (
    <span
      className={`cj-cae${delante ? ' delante' : ''}${mano ? ' en-mano' : ''}${cogida ? ' cogida' : ''}${reducir ? ' quieta' : ''}`}
      style={estilo as CSSProperties} {...asas}
    >
      <span className="cj-balanceo">
        {!eso && !reducir && <Paracaidas color={tarjeta.dorada ? '#facc15' : COLORES_PARACAIDAS[tinte]} tono={tarjeta.dorada ? 50 : TONOS_PARACAIDAS[tinte]} />}
        {eso && !reducir && <span className="cj-hilo" aria-hidden="true" />}
        <TarjetaCajon ejemplar={ej} eso={eso} lengua={partida.coleccion.lengua} dorada={tarjeta.dorada} lupa={tarjeta.lupa} desafio={tarjeta.desafio} nombreDesafio={nombreDesafio} />
        {/* Sin movimiento, la barra del tiempo que le queda; en la mano, la del rato que aún aguanta parada */}
        {(reducir || mano) && (
          <span className={`cj-barra-t${!reducir && tarjeta.retenida >= MAX_COGIDA ? ' cae' : ''}`} aria-hidden="true">
            <span style={{ width: `${(reducir || tarjeta.retenida >= MAX_COGIDA ? 1 - progreso : 1 - tarjeta.retenida / MAX_COGIDA) * 100}%` }} />
          </span>
        )}
      </span>
    </span>
  );
}
