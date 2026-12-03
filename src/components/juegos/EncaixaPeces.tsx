/**
 * Las piezas de «Encaixa!» (components/juegos/Encaixa.tsx) y la capa por donde se mueven: la cinta compartida, lo que
 * cada dedo lleva en la mano y lo guardado en los cajones.
 *
 * - **Una sola capa** encima de los dos talleres y de la cinta, del tamaño de la partida. Cada pieza es siempre el
 *   mismo elemento, esté en la cinta, en un dedo o en un cajón: así el dedo que la ha cogido no la pierde
 *   (`setPointerCapture`, con `useArrastre`) aunque cruce de la cinta a un taller girado.
 * - **Cualquiera coge cualquiera**: varios dedos a la vez, de los dos equipos, cada uno con su pieza; si dos dedos
 *   tocan la misma, se la queda el primero (`useArrastre` no deja coger lo que ya está cogido, y el reductor tampoco).
 * - **Soltar**: en un encargo (el hueco o toda su tarjeta, con un margen generoso), encaja o rebota; en el cajón del
 *   taller, se guarda; en cualquier otro sitio, vuelve a la cinta con un deslizamiento corto.
 * - **De qué lado es cada dedo** (revisión del 1-12-2026): al coger, se apunta el lado de la cinta donde baja el dedo
 *   (`equipDelDit`; la pieza de un cajón, la de su equipo) y se pasa al soltar, para que una pieza mala soltada en el
 *   taller del otro no le cuente como fallo.
 * - **Lo que se tiene demasiado en la mano** vuelve solo a la cinta (`Peca.solta` cambia): el dedo que la tenía ya no
 *   la mueve ni la suelta en ningún sitio, y otro dedo la puede coger.
 * - **Legible desde los dos lados**: cara a cara, cada pieza lleva el texto dos veces, como un naipe.
 * Con «reducir movimiento», la cinta avanza a saltos de bandeja y nada se desliza.
 */
import { memo, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useI18n } from '../../i18n';
import { useArrastre, type AsasArrastre, type PuntoArrastre } from '../../hooks/useArrastre';
import { posicioCinta, safataVisible, type IndiceEquipo, type PartidaEncaixa, type Peca } from '../../lib/juegos/encaixa';
import { FORMA_EQUIPO } from '../../lib/juegos/equipos';
import { destiEn, equipDelDit, type Desti } from '../../lib/juegos/encaixaPantalla';

/** El texto de una pieza: el apóstrofo, naranja y grande («muerde» la vocal), y el guion de los pronombres, morado. */
export function TextPeca({ forma }: { forma: string }) {
  const parts = forma.split(/(['-])/);
  return (
    <span className="en-peca-t" lang="ca-ES-valencia">
      {parts.map((x, k) => (x === "'" ? <span key={k} className="en-apos">&rsquo;</span> : x === '-' ? <span key={k} className="en-guio">-</span> : x ? <span key={k}>{x}</span> : null))}
    </span>
  );
}

/** Una pieza, para verla quieta (la portada, el hueco lleno, el repaso). */
export function PecaQuieta({ forma, daurada, className }: { forma: string; daurada?: boolean; className?: string }) {
  return (
    <span className={`en-peca quieta${daurada ? ' daurada' : ''}${className ? ` ${className}` : ''}`} aria-hidden="true">
      {daurada && <span className="en-estrella">★</span>}
      <TextPeca forma={forma} />
    </span>
  );
}

interface Rect { x: number; y: number; w: number; h: number }

/** Una pieza de la capa: en la cinta, en un dedo o en un cajón. */
const PecaMobil = memo(function PecaMobil({ peca, x, y, doble, enMa, tornant, marques, seleccio, entrada, asas, etiqueta, llarga }: {
  peca: Peca; x: number; y: number; doble: boolean; enMa: boolean; tornant: boolean;
  /** Los pronombres (5.º, 6.º y ESO): las piezas largas (-nos-les) encogen la letra para caber en su bandeja. */
  llarga?: boolean;
  /** Los equipos que la necesitan tras dos fallos (la marca de ayuda). */
  marques: readonly IndiceEquipo[];
  /** Los equipos que la tienen elegida con el teclado. */
  seleccio: readonly IndiceEquipo[];
  /** De 0 a 1: aparece por un lado de la cinta y se va por el otro. */
  entrada: number;
  asas: AsasArrastre;
  etiqueta: string;
}) {
  return (
    <div
      {...asas}
      role="button" aria-label={etiqueta} tabIndex={-1}
      className={`en-peca${peca.daurada ? ' daurada' : ''}${enMa ? ' en-ma' : ''}${tornant ? ' tornant' : ''}${marques.length ? ' marcada' : ''}${seleccio.length ? ' triada' : ''}`}
      style={{ '--x': `${x}px`, '--y': `${y}px`, opacity: entrada, pointerEvents: entrada < 0.5 ? 'none' : undefined, ...(llarga ? { '--ll': peca.forma.length } : {}) } as CSSProperties}
      data-peca={peca.uid}
    >
      {peca.daurada && <span className="en-estrella" aria-hidden="true">★</span>}
      {doble && <span className="en-peca-girada" aria-hidden="true"><TextPeca forma={peca.forma} /></span>}
      <TextPeca forma={peca.forma} />
      {marques.map(i => <span key={`m${i}`} className={`en-marca e${i}`} aria-hidden="true">{FORMA_EQUIPO[i]}</span>)}
      {seleccio.map(i => <span key={`s${i}`} className={`en-sel e${i}`} aria-hidden="true">{FORMA_EQUIPO[i]}</span>)}
    </div>
  );
});

export interface PropsCapaPeces {
  partida: PartidaEncaixa;
  /** La cinta (su caja en la pantalla): las piezas se colocan encima. */
  cintaRef: RefObject<HTMLElement | null>;
  horitzontal: boolean;
  /** Cara a cara: cada pieza con el texto dos veces. */
  doble: boolean;
  saltar: boolean;
  activa: boolean;
  /** Las formas que cada equipo tiene marcadas como ayuda (tras dos fallos en un encargo). */
  ajudes: readonly [ReadonlySet<string>, ReadonlySet<string>];
  seleccio: readonly [number | null, number | null];
  onCoger: (uid: number) => boolean;
  /** `des`: el equipo del lado de la cinta donde bajó el dedo (o el del cajón de donde salió la pieza). */
  onDeixar: (uid: number, desti: Desti, cancelat: boolean, des: IndiceEquipo) => void;
  /** Mientras se arrastra: lo que hay debajo de cada dedo (para iluminarlo). */
  onSobre: (sobre: readonly Desti[]) => void;
  /** Cambia cuando cambia la disposición (para volver a medir la cinta y los cajones). */
  clau: string;
  children?: ReactNode;
}

/**
 * La capa de las piezas. Se coloca encima de la partida (`position:absolute; inset:0`) y deja pasar los toques
 * salvo en las piezas.
 */
export function CapaPeces(p: PropsCapaPeces) {
  const { t } = useI18n();
  const capaRef = useRef<HTMLDivElement>(null);
  const [mans, setMans] = useState<ReadonlyMap<number, { x: number; y: number; desti: Desti; solta: number }>>(() => new Map());
  // El lado de cada dedo, por pieza y vez que se ha soltado sola (`uid.solta`)
  const dits = useRef(new Map<string, IndiceEquipo>());
  const soltaDe = (uid: number) => props.current.partida.peces.find(x => x.uid === uid)?.solta ?? 0;
  const [tornant, setTornant] = useState<ReadonlySet<number>>(() => new Set());
  const props = useRef(p);
  useLayoutEffect(() => { props.current = p; });

  const client = useCallback((pt: PuntoArrastre) => {
    const r = capaRef.current?.getBoundingClientRect();
    return { cx: (r?.left ?? 0) + pt.x, cy: (r?.top ?? 0) + pt.y };
  }, []);
  // Lo que hay debajo de cada dedo, aparte (no dentro de una actualización de estado: avisa al juego)
  const sobreRef = useRef(new Map<number, Desti>());
  const avisarSobre = useCallback((uid: number, desti: Desti | undefined) => {
    const ant = sobreRef.current.get(uid);
    const clau = (d: Desti | undefined) => (d ? `${d.tipo}${d.equip}${d.tipo === 'encarrec' ? d.uid : ''}` : '');
    if (desti === undefined) sobreRef.current.delete(uid); else sobreRef.current.set(uid, desti);
    if (clau(ant) !== clau(desti)) props.current.onSobre([...sobreRef.current.values()].filter(Boolean));
  }, []);

  const geoRef = useRef<{ cinta: Rect | null }>({ cinta: null });
  const { asas } = useArrastre<{ uid: number; solta: number }>({
    zona: capaRef,
    activo: p.activa,
    alEmpezar: ({ uid, solta }, pt) => {
      if (solta !== soltaDe(uid) || !props.current.onCoger(uid)) return false;
      const peca = props.current.partida.peces.find(x => x.uid === uid);
      const cinta = geoRef.current.cinta;
      const des: IndiceEquipo = props.current.partida.solo ? 0 : peca?.lloc.tipo === 'cajo' ? peca.lloc.equip
        : cinta ? equipDelDit(pt.x, pt.y, cinta, props.current.horitzontal) : 0;
      dits.current.set(`${uid}.${solta}`, des);
      setMans(m => new Map(m).set(uid, { x: pt.x, y: pt.y, desti: null, solta }));
      return true;
    },
    alMover: ({ uid, solta }, pt) => {
      // El dedo de una pieza que se ha soltado sola ya no la mueve
      if (solta !== soltaDe(uid)) return;
      const { cx, cy } = client(pt);
      const desti = destiEn(cx, cy, capaRef.current?.parentElement ?? null);
      setMans(m => new Map(m).set(uid, { x: pt.x, y: pt.y, desti, solta }));
      avisarSobre(uid, desti);
    },
    alSoltar: ({ uid, solta }, pt, cancelat) => {
      const des = dits.current.get(`${uid}.${solta}`) ?? 0;
      dits.current.delete(`${uid}.${solta}`);
      setMans(m => { if (m.get(uid)?.solta !== solta) return m; const n = new Map(m); n.delete(uid); return n; });
      if (solta !== soltaDe(uid)) return;
      const { cx, cy } = client(pt);
      const desti = cancelat ? null : destiEn(cx, cy, capaRef.current?.parentElement ?? null);
      avisarSobre(uid, undefined);
      setTornant(s => new Set(s).add(uid));
      window.setTimeout(() => setTornant(s => { const n = new Set(s); n.delete(uid); return n; }), 320);
      props.current.onDeixar(uid, desti, cancelat, des);
    },
  });

  // Dónde están la cinta y los cajones, respecto a la capa: se mide al cambiar de tamaño cualquiera de ellos (y con
  // `clau`, cuando cambia la disposición: girar la pantalla, otro número de encargos)
  const [geo, setGeo] = useState<{ cinta: Rect | null; cajons: (Rect | null)[] }>({ cinta: null, cajons: [null, null] });
  useLayoutEffect(() => {
    const capaEl = capaRef.current;
    const cintaEl = p.cintaRef.current;
    if (!capaEl) return;
    const cajoEls = [0, 1].map(i => capaEl.parentElement?.querySelector(`[data-cajo="${i}"]`) ?? null);
    const mesura = () => {
      const capa = capaEl.getBoundingClientRect();
      const rel = (el: Element | null): Rect | null => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left - capa.left, y: r.top - capa.top, w: r.width, h: r.height };
      };
      setGeo({ cinta: rel(cintaEl), cajons: cajoEls.map(rel) });
    };
    // Sin ResizeObserver (navegadores viejos, las pruebas), se mide una vez en el siguiente fotograma
    if (typeof ResizeObserver !== 'function') {
      const id = requestAnimationFrame(mesura);
      return () => cancelAnimationFrame(id);
    }
    const obs = new ResizeObserver(mesura);
    for (const el of [capaEl, cintaEl, ...cajoEls]) if (el) obs.observe(el);
    return () => obs.disconnect();
  }, [p.cintaRef, p.clau]);
  const { cinta, cajons } = geo;
  useLayoutEffect(() => { geoRef.current = { cinta }; });
  const { partida } = p;
  const V = partida.safates;

  const peces: ReactNode[] = [];
  for (const x of partida.peces) {
    const ma0 = mans.get(x.uid);
    // Lo que se ha soltado solo, aunque el dedo siga encima, vuelve a su sitio
    const ma = ma0 && ma0.solta === (x.solta ?? 0) && x.cogida !== null ? ma0 : undefined;
    let pos: { x: number; y: number } | null = null;
    let entrada = 1;
    if (ma) pos = ma;
    else if (x.lloc.tipo === 'cinta' && cinta && safataVisible(partida, x.lloc.safata)) {
      const f = posicioCinta(partida, x, p.saltar)!;
      const u = f * V;
      // Aparece al entrar en la cinta y se apaga al salir (sin pisar los controles que hay encima o debajo)
      entrada = p.saltar ? 1 : Math.max(0, Math.min(1, (u - 0.1) / 0.45, (V - u - 0.1) / 0.45));
      const pas = (p.horitzontal ? cinta.w : cinta.h) / V;
      pos = p.horitzontal
        ? { x: cinta.x + u * pas, y: cinta.y + cinta.h / 2 }
        : { x: cinta.x + cinta.w / 2, y: cinta.y + u * pas };
    } else if (x.lloc.tipo === 'cajo') {
      const c = cajons[x.lloc.equip];
      if (c) pos = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
    }
    if (!pos) continue;
    const marques = ([0, 1] as const).filter(i => p.ajudes[i].has(x.forma) && !x.daurada);
    const seleccio = ([0, 1] as const).filter(i => p.seleccio[i] === x.uid);
    peces.push(
      <PecaMobil
        key={x.uid} peca={x} x={pos.x} y={pos.y} doble={p.doble} enMa={!!ma} tornant={tornant.has(x.uid)} entrada={entrada}
        marques={marques} seleccio={seleccio} asas={asas({ uid: x.uid, solta: x.solta ?? 0 }, `${x.uid}.${x.solta ?? 0}`)}
        etiqueta={x.daurada ? t('Pieza dorada: {forma}', { forma: x.forma }) : t('Pieza: {forma}', { forma: x.forma })}
        llarga={p.partida.tramo !== 'p12' && p.partida.tramo !== 'p34'}
      />,
    );
  }
  return (
    <div ref={capaRef} className="en-capa">
      {p.children}
      {peces}
    </div>
  );
}
