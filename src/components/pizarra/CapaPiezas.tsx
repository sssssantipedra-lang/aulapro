/**
 * La capa de las piezas libres de «Pizarra y herramientas» (7-12-2026, `lib/manipulativos/tipos.ts`): regletas,
 * bloques, fracciones, polígonos… sueltos sobre la pizarra, que se tocan, se arrastran (varias a la vez, con varios
 * dedos), giran con un asa o con dos dedos, encajan al soltarlas (con el imán) y se manejan con una barra flotante o
 * con el teclado. Es controlada: el estado (`EstadoPiezas`) y su reductor (`reducirPiezas`) los tiene quien la monta.
 *
 * Cómo se usa (para quien la integra):
 *  - Va encima del dibujo y debajo de las ventanas, con el tamaño de la pizarra en pantalla. Ella misma no captura
 *    nada (`pointer-events: none`); solo cada pieza, y solo con `activa` (con el lápiz puesto, `activa` es falsa).
 *  - La selección es suya. Se quita con Escape y al tocar cualquier cosa fuera de la capa (el fondo, una ventana, una
 *    barra): un `pointerdown` en el documento que no cae en una pieza ni en su barra. `onSeleccion` avisa de cada cambio.
 *  - Lo que se hace con el dedo se apunta en el historial una sola vez, al soltar (`empezar` … `confirmar`).
 *  - Ctrl+Z y Ctrl+Y deshacen y rehacen las piezas solo con el foco dentro de la capa; fuera, no los toca.
 */
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent as KeyboardEventReact, type PointerEvent as PointerEventReact } from 'react';
import { BringToFront, Copy, FlipHorizontal2, Palette, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../i18n';
import type { AccionPieza, DefinicionPieza, Pieza, PropsDibujo } from '../../lib/manipulativos/tipos';
import { generadorIds, type AccionPiezas, type Area, type EstadoPiezas } from '../../lib/manipulativos/piezas';
import { cajaDeGrupo, centroDeGrupo, difAngulo, limitarDesplazamiento, type Caja } from '../../lib/manipulativos/geometria';
import { aplicarAjuste, encajar } from '../../lib/manipulativos/encaje';
import { ajustarAGuias, coincidencias, guiasDe, type Coincidencias, type Guias } from '../../lib/manipulativos/guias';
import '../../estilos/manipulativos.css';

export interface PropsCapaPiezas {
  estado: EstadoPiezas;
  despachar: (a: AccionPiezas) => void;
  definiciones: Readonly<Record<string, DefinicionPieza>>;
  /** 1 en el ordenador; 0,7 en el móvil (`ESCALA_MOVIL`). */
  escala: number;
  /** Falsa mientras se dibuja: la capa no captura nada y no enseña la selección. */
  activa: boolean;
  /** Si las piezas encajan al soltarlas. */
  iman: boolean;
  /** El área de la pizarra en las medidas del ordenador: ninguna pieza sale de ella. */
  area: Area;
  /** Avisa de cada cambio de selección (ids). */
  onSeleccion?: (ids: string[]) => void;
  /**
   * Dónde poner la barra de la pieza elegida y su asa (8-12-2026): una capa del mismo tamaño por encima de las
   * ventanas, para que una ventana no la tape. Sin ella, dentro de la propia capa.
   */
  encima?: HTMLElement | null;
}

/** Cuánto hay que mover el dedo (en píxeles de pantalla) para que deje de ser un toque y sea un arrastre. */
const UMBRAL_ARRASTRE = 6;
const LADO_BOTON = 44;
/** Lo que ocupa abierto el ajuste propio de una pieza (los colores de las regletas), para colocar la barra. */
const ALTO_AJUSTE = 250;
/** A cuántos píxeles de pantalla se pega lo que se arrastra a una guía de alineación (como en Canva). */
const UMBRAL_GUIA = 8;
const SIN_LINEAS: Coincidencias = { v: [], h: [] };

type Gesto =
  | { modo: 'pieza'; ids: string[]; id: string; x0: number; y0: number; x: number; y: number; caja: Caja | null; iniciado: boolean; aplicado: { x: number; y: number }; inicio: Pieza[]; tactil: boolean; guias: Guias }
  | { modo: 'dos'; ids: string[]; punteros: Map<number, { x: number; y: number }>; ang0: number; mid0: { x: number; y: number }; caja: Caja | null; giro: number; mov: { x: number; y: number }; inicio: Pieza[] }
  | { modo: 'asa'; ids: string[]; centro: { x: number; y: number }; centroPantalla: { x: number; y: number }; angPrev: number; total: number; aplicado: number; libre: boolean };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const anguloDe = (ax: number, ay: number, bx: number, by: number) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;

/* ── Una pieza ── */

interface PropsVista {
  pieza: Pieza;
  def: DefinicionPieza;
  seleccionada: boolean;
  escala: number;
  activa: boolean;
  t: PropsDibujo['t'];
  lang: PropsDibujo['lang'];
  ayudaId: string;
}

const PiezaVista = memo(function PiezaVista({ pieza, def, seleccionada, escala, activa, t, lang, ayudaId }: PropsVista) {
  const { ancho, alto } = def.tam(pieza);
  const contorno = def.contorno(pieza);
  const puntos = contorno.map(p => `${p.x},${p.y}`).join(' ');
  const Dibujo = def.Dibujo;
  const estilo: CSSProperties = {
    width: ancho, height: alto,
    transform: `translate(${pieza.x * escala - ancho / 2}px, ${pieza.y * escala - alto / 2}px) scale(${escala}) rotate(${pieza.rot}deg)${pieza.volteada ? ' scale(-1, 1)' : ''}`,
  };
  return (
    <div
      className={`mp-pieza${seleccionada ? ' mp-sel' : ''}`}
      data-mp-id={pieza.id}
      style={estilo}
      role="button"
      tabIndex={activa ? 0 : -1}
      aria-pressed={seleccionada}
      aria-label={def.etiqueta(pieza, t)}
      aria-describedby={ayudaId}
    >
      <svg width={ancho} height={alto} viewBox={`${-ancho / 2} ${-alto / 2} ${ancho} ${alto}`} overflow="visible" aria-hidden="true" focusable="false">
        <g className="mp-dibujo"><Dibujo pieza={pieza} t={t} lang={lang} seleccionada={seleccionada} /></g>
        {seleccionada && <>
          <polygon className="mp-sel-fuera" points={puntos} />
          <polygon className="mp-sel-dentro" points={puntos} />
        </>}
        <polygon className="mp-foco" points={puntos} />
        <polygon className="mp-golpe" points={puntos} />
      </svg>
    </div>
  );
});

/* ── Un botón de la barra ── */

function BotonBarra({ etiqueta, Icono, alPulsar, pulsado, peligro }: {
  etiqueta: string; Icono: ComponentType<{ size?: number }>; alPulsar: () => void; pulsado?: boolean; peligro?: boolean;
}) {
  return (
    <button type="button" className={`mp-boton${peligro ? ' mp-peligro' : ''}`} aria-label={etiqueta} title={etiqueta}
      aria-pressed={pulsado} onClick={alPulsar}>
      <Icono size={22} />
    </button>
  );
}

/* ── La capa ── */

export function CapaPiezas({ estado, despachar, definiciones, escala, activa, iman, area, onSeleccion, encima }: PropsCapaPiezas) {
  const { t, lang } = useI18n();
  const [sel, setSel] = useState<string[]>([]);
  const [paleta, setPaleta] = useState(false);
  const [ajuste, setAjuste] = useState(false);
  const [aviso, setAviso] = useState('');
  /** Mientras se arrastra o se gira con dos dedos, la barra y el asa se apartan (como en Canva). */
  const [moviendo, setMoviendo] = useState(false);
  /** Mientras se gira (con el asa o con dos dedos), se enseña el ángulo. */
  const [girando, setGirando] = useState(false);
  /** Las guías de alineación que se ven ahora. */
  const [lineas, setLineas] = useState<Coincidencias>(SIN_LINEAS);
  const lineasClave = useRef('');
  const capaRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<string[]>([]);
  const gestos = useRef(new Map<number, Gesto>());
  const cuadro = useRef(0);
  const ultimo = useRef({ estado, despachar, definiciones, escala, activa, iman, area, onSeleccion, t });
  useLayoutEffect(() => { ultimo.current = { estado, despachar, definiciones, escala, activa, iman, area, onSeleccion, t }; });
  const ayudaId = `mp-ayuda${useId().replace(/:/g, '')}`;

  const existentes = useMemo(() => new Set(estado.piezas.map(p => p.id)), [estado.piezas]);
  const seleccion = useMemo(() => (activa ? sel.filter(id => existentes.has(id)) : []), [activa, sel, existentes]);
  const piezasSel = useMemo(() => {
    const s = new Set(seleccion);
    return estado.piezas.filter(p => s.has(p.id));
  }, [estado.piezas, seleccion]);

  const elegir = useCallback((ids: string[]) => {
    selRef.current = ids;
    setSel(ids);
    setPaleta(false);
    setAjuste(false);
    ultimo.current.onSeleccion?.(ids);
  }, []);

  /** La selección que vale ahora mismo (sin las piezas que ya no existen). */
  const vigente = useCallback(() => {
    const hay = new Set(ultimo.current.estado.piezas.map(p => p.id));
    return selRef.current.filter(id => hay.has(id));
  }, []);

  const decir = useCallback((texto: string) => {
    // Vaciar antes, para que un lector de pantalla repita el mismo aviso si se hace lo mismo dos veces.
    setAviso('');
    requestAnimationFrame(() => setAviso(texto));
  }, []);

  const nombreDe = useCallback((p: Pieza) => {
    const def = ultimo.current.definiciones[p.tipo];
    return def ? def.etiqueta(p, ultimo.current.t) : p.tipo;
  }, []);

  const encimaRef = useRef<HTMLDivElement>(null);

  /** El único gesto de un dedo que arrastra piezas ahora, si lo hay. */
  const unDedoArrastrando = useCallback((): [number, Extract<Gesto, { modo: 'pieza' }>] | null => {
    const todos = [...gestos.current.entries()];
    if (todos.length !== 1) return null;
    const [pid, g] = todos[0];
    return g.modo === 'pieza' && g.tactil ? [pid, g] : null;
  }, []);

  /* Tocar fuera de la capa (el fondo de la pizarra, una ventana, una barra) suelta la selección. */
  useEffect(() => {
    const fuera = (e: PointerEvent) => {
      const capa = capaRef.current;
      if (!capa || !selRef.current.length) return;
      if (e.target instanceof Node && (capa.contains(e.target) || encimaRef.current?.contains(e.target))) return;
      // Un segundo dedo mientras otro arrastra una pieza no la suelta: la gira (más abajo, `aDosDedos`).
      if (e.pointerType === 'touch' && unDedoArrastrando()) return;
      elegir([]);
    };
    document.addEventListener('pointerdown', fuera, true);
    return () => document.removeEventListener('pointerdown', fuera, true);
  }, [elegir, unDedoArrastrando]);

  /* ── Lo que se hace en vivo, como mucho una vez por fotograma ── */

  const aplicarGestos = useCallback(() => {
    cuadro.current = 0;
    const { despachar: d, escala: e, area: a } = ultimo.current;
    const hechos = new Set<Gesto>();
    const vistas: Coincidencias = { v: [], h: [] };
    for (const g of gestos.current.values()) {
      if (hechos.has(g)) continue;
      hechos.add(g);
      if (g.modo === 'pieza') {
        if (!g.iniciado) continue;
        let mx = (g.x - g.x0) / e, my = (g.y - g.y0) / e;
        // Como en Canva: los bordes y el centro se pegan a las guías que pasan cerca.
        if (g.caja) ({ dx: mx, dy: my } = ajustarAGuias(g.caja, mx, my, g.guias, UMBRAL_GUIA / e));
        const total = g.caja ? limitarDesplazamiento(g.caja, mx, my, a) : { x: mx, y: my };
        if (g.caja) {
          const c = coincidencias({ minX: g.caja.minX + total.x, maxX: g.caja.maxX + total.x, minY: g.caja.minY + total.y, maxY: g.caja.maxY + total.y }, g.guias);
          vistas.v.push(...c.v); vistas.h.push(...c.h);
        }
        const dx = total.x - g.aplicado.x, dy = total.y - g.aplicado.y;
        if (!dx && !dy) continue;
        g.aplicado = total;
        d({ tipo: 'mover', ids: g.ids, dx, dy });
      } else if (g.modo === 'dos') {
        const [p1, p2] = [...g.punteros.values()];
        if (!p1 || !p2) continue;
        const ang = anguloDe(p1.x, p1.y, p2.x, p2.y);
        const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        const giro = difAngulo(ang, g.ang0);
        const mov = g.caja ? limitarDesplazamiento(g.caja, (mid.x - g.mid0.x) / e, (mid.y - g.mid0.y) / e, a) : { x: 0, y: 0 };
        const dg = difAngulo(giro, g.giro), dx = mov.x - g.mov.x, dy = mov.y - g.mov.y;
        if (!dg && !dx && !dy) continue;
        g.giro = giro; g.mov = mov;
        d({ tipo: 'transformar', ids: g.ids, dx, dy, grados: dg });
      } else {
        const objetivo = g.libre ? g.total : Math.round(g.total / 15) * 15;
        const dg = objetivo - g.aplicado;
        if (!dg) continue;
        g.aplicado = objetivo;
        d({ tipo: 'transformar', ids: g.ids, dx: 0, dy: 0, grados: dg, centro: g.centro });
      }
    }
    const clave = `${vistas.v.join(',')}|${vistas.h.join(',')}`;
    if (clave !== lineasClave.current) {
      lineasClave.current = clave;
      setLineas(vistas.v.length || vistas.h.length ? vistas : SIN_LINEAS);
    }
  }, []);

  const pedirCuadro = useCallback(() => {
    if (!cuadro.current) cuadro.current = requestAnimationFrame(aplicarGestos);
  }, [aplicarGestos]);

  useEffect(() => () => { if (cuadro.current) cancelAnimationFrame(cuadro.current); }, []);

  /** Al acabar un gesto: lo pendiente, el imán y, si ya no queda ninguno, el historial. */
  const acabar = useCallback((g: Gesto, cancelado: boolean) => {
    if (cuadro.current) { cancelAnimationFrame(cuadro.current); cuadro.current = 0; }
    aplicarGestos();
    const { despachar: d, definiciones: defs, iman: im } = ultimo.current;
    const piezas = ultimo.current.estado.piezas;
    if (g.modo === 'pieza' && !g.iniciado) {
      // Un toque sin arrastre: sobre una pieza de un grupo, sin teclas, se queda solo esa.
      return;
    }
    if (im && !cancelado && g.modo !== 'asa') {
      // Dónde han quedado: lo de antes del gesto más lo aplicado (el estado aún no se ha vuelto a pintar).
      const set = new Set(g.ids);
      const movidas = g.modo === 'pieza'
        ? g.inicio.map(p => ({ ...p, x: p.x + g.aplicado.x, y: p.y + g.aplicado.y }))
        : aplicarAjuste(g.inicio, { dx: g.mov.x, dy: g.mov.y, giro: g.giro });
      const ajuste = encajar(movidas, piezas.filter(p => !set.has(p.id)), defs);
      if (ajuste) {
        d({ tipo: 'transformar', ids: g.ids, dx: ajuste.dx, dy: ajuste.dy, grados: ajuste.giro, centro: ajuste.centro });
        decir(ultimo.current.t('Pieza encajada'));
      }
    }
    if (g.modo === 'asa' && g.ids.length === 1) {
      const p = piezas.find(x => x.id === g.ids[0]);
      if (p) decir(ultimo.current.t('{nombre}: giro de {grados}°', { nombre: nombreDe(p), grados: Math.round(p.rot) }));
    }
    const quedan = new Set(gestos.current.values());
    quedan.delete(g);
    if (!quedan.size) {
      d({ tipo: 'confirmar' });
      setMoviendo(false);
      setGirando(false);
      lineasClave.current = '';
      setLineas(SIN_LINEAS);
    }
  }, [aplicarGestos, decir, nombreDe]);

  /* Mover y soltar: en la ventana, porque el dedo capturado puede salir de la pieza. */
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      const g = gestos.current.get(e.pointerId);
      if (!g) return;
      if (g.modo === 'pieza') {
        g.x = e.clientX; g.y = e.clientY;
        if (!g.iniciado) {
          if (Math.hypot(g.x - g.x0, g.y - g.y0) < UMBRAL_ARRASTRE) return;
          g.iniciado = true;
          ultimo.current.despachar({ tipo: 'empezar' });
          setMoviendo(true);
        }
      } else if (g.modo === 'dos') {
        g.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      } else {
        const ang = anguloDe(g.centroPantalla.x, g.centroPantalla.y, e.clientX, e.clientY);
        g.total += difAngulo(ang, g.angPrev);
        g.angPrev = ang;
        g.libre = e.shiftKey;
      }
      pedirCuadro();
    };
    const soltar = (e: PointerEvent) => {
      const g = gestos.current.get(e.pointerId);
      if (!g) return;
      const cancelado = e.type === 'pointercancel';
      if (g.modo === 'pieza' && !g.iniciado && !cancelado) {
        // Un toque: sobre una pieza de un grupo ya elegido, sin teclas, se queda elegida solo esa.
        const s = selRef.current;
        if (!e.shiftKey && !e.ctrlKey && !e.metaKey && s.length > 1 && s.includes(g.id)) elegir([g.id]);
      }
      acabar(g, cancelado);
      if (g.modo === 'dos') for (const id of g.punteros.keys()) gestos.current.delete(id);
      else gestos.current.delete(e.pointerId);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    return () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
    };
  }, [acabar, elegir, pedirCuadro]);

  const capturar = (e: PointerEventReact<Element>) => {
    try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch { /* el navegador no lo deja: siguen valiendo los de la ventana */ }
  };

  /**
   * Un segundo dedo mientras otro arrastra: girar (y mover) con los dos, como en Canva. El segundo dedo puede caer
   * sobre la pieza o en cualquier otro sitio de la pizarra (en una tableta, las piezas pequeñas no caben dos dedos).
   */
  const aDosDedos = useCallback((pid: number, g: Extract<Gesto, { modo: 'pieza' }>, pointerId: number, x: number, y: number) => {
    if (!g.iniciado) ultimo.current.despachar({ tipo: 'empezar' });
    aplicarGestos();
    const p1 = { x: g.x, y: g.y }, p2 = { x, y };
    const dos: Gesto = {
      modo: 'dos', ids: g.ids, punteros: new Map([[pid, p1], [pointerId, p2]]),
      ang0: anguloDe(p1.x, p1.y, p2.x, p2.y), mid0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
      caja: g.caja && { minX: g.caja.minX + g.aplicado.x, maxX: g.caja.maxX + g.aplicado.x, minY: g.caja.minY + g.aplicado.y, maxY: g.caja.maxY + g.aplicado.y }, giro: 0, mov: { x: 0, y: 0 },
      inicio: g.inicio.map(p => ({ ...p, x: p.x + g.aplicado.x, y: p.y + g.aplicado.y })),
    };
    gestos.current.set(pid, dos);
    gestos.current.set(pointerId, dos);
    lineasClave.current = '';
    setLineas(SIN_LINEAS);
    setMoviendo(true);
    setGirando(true);
  }, [aplicarGestos]);

  /* El segundo dedo fuera de la pieza (sobre el fondo, el dibujo o una ventana): se queda para girar y no llega debajo. */
  useEffect(() => {
    const segundo = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !ultimo.current.activa) return;
      if (e.target instanceof Element && e.target.closest('[data-mp-id]') && capaRef.current?.contains(e.target)) return;
      if (e.target instanceof Node && encimaRef.current?.contains(e.target)) return;
      const uno = unDedoArrastrando();
      if (!uno) return;
      e.stopPropagation();
      e.preventDefault();
      aDosDedos(uno[0], uno[1], e.pointerId, e.clientX, e.clientY);
    };
    document.addEventListener('pointerdown', segundo, true);
    return () => document.removeEventListener('pointerdown', segundo, true);
  }, [aDosDedos, unDedoArrastrando]);

  /* ── Tocar una pieza ── */

  const alTocar = useCallback((e: PointerEventReact<HTMLDivElement>) => {
    if (!ultimo.current.activa) return;
    const el = (e.target as Element).closest?.('[data-mp-id]') as HTMLElement | null;
    const id = el?.dataset.mpId;
    if (!id) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    capturar(e);
    const { estado: est, definiciones: defs } = ultimo.current;

    // Un segundo dedo sobre lo que ya arrastra otro: girar (y mover) con dos dedos.
    for (const [pid, g] of gestos.current) {
      if (g.modo === 'pieza' && g.ids.includes(id)) {
        aDosDedos(pid, g, e.pointerId, e.clientX, e.clientY);
        return;
      }
    }
    // Una pieza que ya mueve otro dedo (de otro modo) no la coge un segundo.
    for (const g of gestos.current.values()) if (g.ids.includes(id)) return;

    const multi = e.shiftKey || e.ctrlKey || e.metaKey;
    const actual = vigente();
    let ids: string[];
    if (multi) {
      ids = actual.includes(id) ? actual.filter(x => x !== id) : [...actual, id];
      elegir(ids);
      if (!ids.includes(id)) return;
    } else if (actual.includes(id)) {
      ids = actual;
    } else {
      ids = [id];
      elegir(ids);
    }
    const set = new Set(ids);
    const otras = est.piezas.filter(p => !set.has(p.id)).map(p => cajaDeGrupo([p], defs)).filter((c): c is Caja => !!c);
    gestos.current.set(e.pointerId, {
      modo: 'pieza', ids, id, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, iniciado: false, aplicado: { x: 0, y: 0 },
      caja: cajaDeGrupo(est.piezas.filter(p => set.has(p.id)), defs), inicio: est.piezas.filter(p => set.has(p.id)),
      tactil: e.pointerType === 'touch', guias: guiasDe(otras, ultimo.current.area),
    });
  }, [aDosDedos, elegir, vigente]);

  /* ── El asa de girar ── */

  const alAsa = useCallback((e: PointerEventReact<HTMLButtonElement>) => {
    const ids = vigente();
    if (!ids.length || !ultimo.current.activa) return;
    e.stopPropagation();
    e.preventDefault();
    capturar(e);
    const set = new Set(ids);
    const centro = centroDeGrupo(ultimo.current.estado.piezas.filter(p => set.has(p.id)));
    const caja = capaRef.current?.getBoundingClientRect();
    const esc = ultimo.current.escala;
    const centroPantalla = { x: (caja?.left ?? 0) + centro.x * esc, y: (caja?.top ?? 0) + centro.y * esc };
    ultimo.current.despachar({ tipo: 'empezar' });
    setGirando(true);
    gestos.current.set(e.pointerId, {
      modo: 'asa', ids, centro, centroPantalla, angPrev: anguloDe(centroPantalla.x, centroPantalla.y, e.clientX, e.clientY),
      total: 0, aplicado: 0, libre: e.shiftKey,
    });
  }, [vigente]);

  /* ── Las acciones de la barra y del teclado ── */

  const pasoDe = useCallback((ids: readonly string[]) => {
    const { estado: est, definiciones: defs } = ultimo.current;
    const p = est.piezas.find(x => x.id === ids[0]);
    return (p && defs[p.tipo]?.pasoGiro) || 15;
  }, []);

  const girar = useCallback((ids: string[], grados: number) => {
    if (!ids.length) return;
    const { estado: est, despachar: d, t: tr } = ultimo.current;
    d({ tipo: 'girar', ids, grados });
    if (ids.length === 1) {
      const p = est.piezas.find(x => x.id === ids[0]);
      if (p) decir(tr('{nombre}: giro de {grados}°', { nombre: nombreDe(p), grados: ((Math.round(p.rot + grados) % 360) + 360) % 360 }));
    } else decir(tr('{n} piezas giradas', { n: ids.length }));
  }, [decir, nombreDe]);

  const voltear = useCallback((ids: string[]) => {
    const { estado: est, definiciones: defs, despachar: d, t: tr } = ultimo.current;
    const set = new Set(ids);
    if (!ids.length || !est.piezas.filter(p => set.has(p.id)).every(p => defs[p.tipo]?.volteable)) return;
    d({ tipo: 'voltear', ids });
    decir(ids.length > 1 ? tr('{n} piezas volteadas', { n: ids.length }) : tr('Pieza volteada'));
  }, [decir]);

  const duplicar = useCallback((ids: string[]) => {
    if (!ids.length) return;
    const { estado: est, despachar: d, area: a, t: tr } = ultimo.current;
    const gen = generadorIds(est.piezas);
    const nuevos = ids.map(() => gen());
    d({ tipo: 'duplicar', ids, nuevosIds: nuevos });
    // Que la copia no salga de la pizarra.
    const set = new Set(ids);
    const caja = cajaDeGrupo(est.piezas.filter(p => set.has(p.id)), ultimo.current.definiciones);
    if (caja) {
      const lim = limitarDesplazamiento(caja, 24, 24, a);
      if (lim.x !== 24 || lim.y !== 24) d({ tipo: 'transformar', ids: nuevos, dx: lim.x - 24, dy: lim.y - 24 });
    }
    elegir(nuevos);
    decir(ids.length > 1 ? tr('{n} piezas duplicadas', { n: ids.length }) : tr('Pieza duplicada'));
  }, [decir, elegir]);

  const borrar = useCallback((ids: string[]) => {
    if (!ids.length) return;
    ultimo.current.despachar({ tipo: 'borrar', ids });
    elegir([]);
    decir(ids.length > 1 ? ultimo.current.t('{n} piezas borradas', { n: ids.length }) : ultimo.current.t('Pieza borrada'));
  }, [decir, elegir]);

  const alFrente = useCallback((ids: string[]) => {
    if (!ids.length) return;
    ultimo.current.despachar({ tipo: 'alFrente', ids });
    decir(ultimo.current.t('Al frente de las demás'));
  }, [decir]);

  const ponerColor = useCallback((ids: string[], color: number) => {
    ultimo.current.despachar({ tipo: 'color', ids, color });
    setPaleta(false);
    decir(ultimo.current.t('Color cambiado'));
  }, [decir]);

  const accionPropia = useCallback((id: string, a: AccionPieza) => {
    const { estado: est, despachar: d, t: tr } = ultimo.current;
    const p = est.piezas.find(x => x.id === id);
    if (!p) return;
    d({ tipo: 'reemplazar', piezas: a.aplicar(p, est.piezas, { nuevoId: generadorIds(est.piezas) }) });
    decir(tr(a.nombre));
  }, [decir]);

  const moverTeclado = useCallback((ids: string[], dx: number, dy: number) => {
    const { estado: est, definiciones: defs, area: a, despachar: d } = ultimo.current;
    const set = new Set(ids);
    const caja = cajaDeGrupo(est.piezas.filter(p => set.has(p.id)), defs);
    const lim = caja ? limitarDesplazamiento(caja, dx, dy, a) : { x: dx, y: dy };
    if (lim.x || lim.y) d({ tipo: 'mover', ids, dx: lim.x, dy: lim.y, historial: true });
  }, []);

  const alTeclear = useCallback((e: KeyboardEventReact<HTMLDivElement>) => {
    if (!ultimo.current.activa) return;
    const k = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    const d = ultimo.current.despachar;
    if (ctrl && !e.altKey && (k === 'z' || k === 'Z' || k === 'y' || k === 'Y')) {
      const rehacer = k === 'y' || k === 'Y' || e.shiftKey;
      e.preventDefault(); e.stopPropagation();
      d({ tipo: rehacer ? 'rehacer' : 'deshacer' });
      decir(ultimo.current.t(rehacer ? 'Cambio rehecho' : 'Cambio deshecho'));
      return;
    }
    if (k === 'Escape') {
      if (vigente().length || paleta) { e.preventDefault(); e.stopPropagation(); elegir([]); }
      return;
    }
    // El resto, solo con una pieza enfocada.
    const el = e.target as HTMLElement;
    const id = el.dataset?.mpId;
    if (!id) return;
    let ids = vigente();
    if (!ids.includes(id)) { ids = [id]; elegir(ids); }
    const paso = e.shiftKey ? 20 : 4;
    const flechas: Record<string, [number, number]> = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] };
    let hecho = true;
    if (flechas[k] && !ctrl) moverTeclado(ids, ...flechas[k]);
    else if ((k === 'r' || k === 'R') && !ctrl) girar(ids, e.shiftKey ? -pasoDe(ids) : pasoDe(ids));
    else if ((k === 'f' || k === 'F') && !ctrl) voltear(ids);
    else if (k === 'Delete' || k === 'Backspace') borrar(ids);
    else if (ctrl && (k === 'd' || k === 'D')) duplicar(ids);
    else hecho = false;
    if (hecho) { e.preventDefault(); e.stopPropagation(); }
  }, [borrar, decir, duplicar, elegir, girar, moverTeclado, paleta, pasoDe, vigente, voltear]);

  /* ── La barra flotante y el asa ── */

  const cajaSel = useMemo(() => (piezasSel.length ? cajaDeGrupo(piezasSel, definiciones) : null), [piezasSel, definiciones]);
  const defsSel = piezasSel.map(p => definiciones[p.tipo]).filter(Boolean);
  const varias = piezasSel.length > 1;
  const volteable = defsSel.length > 0 && defsSel.every(d => d.volteable);
  const coloresSel = defsSel.length > 0 && defsSel.every(d => d === defsSel[0]) ? defsSel[0].colores ?? [] : [];
  const personalizar = defsSel.length > 0 && defsSel.every(d => d === defsSel[0]) ? defsSel[0].personalizar : undefined;
  const unica = piezasSel.length === 1 ? piezasSel[0] : null;
  const accionesPropias = unica ? (definiciones[unica.tipo]?.acciones ?? []).filter(a => !a.visible || a.visible(unica, estado.piezas)) : [];

  let barra: { left: number; top: number; ancho: number; asa: { x: number; y: number } } | null = null;
  if (cajaSel && seleccion.length) {
    const aw = area.width * escala, ah = area.height * escala;
    const n = 5 + (volteable ? 1 : 0) + (coloresSel.length ? 1 : 0) + (personalizar ? 1 : 0) + accionesPropias.length;
    const ancho = Math.min(n * LADO_BOTON + (n - 1) * 4 + 12, aw - 8);
    const filas = Math.ceil((n * (LADO_BOTON + 4)) / Math.max(LADO_BOTON, ancho - 12)) + (paleta ? Math.ceil((coloresSel.length * (LADO_BOTON + 4)) / Math.max(LADO_BOTON, ancho - 12)) : 0);
    const alto = filas * (LADO_BOTON + 4) + 8 + (ajuste && personalizar ? ALTO_AJUSTE : 0);
    const minX = cajaSel.minX * escala, maxX = cajaSel.maxX * escala, minY = cajaSel.minY * escala, maxY = cajaSel.maxY * escala;
    const cx = clamp((minX + maxX) / 2, 26, aw - 26);
    // Como en Canva para tableta: el asa de girar debajo de la pieza y la barra encima; si no caben, al revés.
    const asaAbajo = maxY + 34 <= ah - 24 || minY - 34 < 24;
    const asa = { x: cx, y: asaAbajo ? Math.min(maxY + 34, ah - 24) : minY - 34 };
    const sobre = (asaAbajo ? minY : asa.y - 24) - 10 - alto;
    const bajo = (asaAbajo ? asa.y + 24 : maxY) + 10;
    const top = sobre >= 4 ? sobre : bajo + alto <= ah - 4 ? bajo : clamp(ah - alto - 4, 4, ah);
    const left = clamp(cx - ancho / 2, 4, Math.max(4, aw - ancho - 4));
    barra = { left, top, ancho, asa };
  }

  const piezasVistas = estado.piezas.map(p => {
    const def = definiciones[p.tipo];
    if (!def) return null;
    return <PiezaVista key={p.id} pieza={p} def={def} seleccionada={seleccion.includes(p.id)} escala={escala} activa={activa} t={t} lang={lang} ayudaId={ayudaId} />;
  });

  const grados = unica ? ((Math.round(unica.rot) % 360) + 360) % 360 : null;
  const controles = barra && (
    <>
      {girando && grados !== null && (
        <div className="mp-grados" aria-hidden="true" style={{ transform: `translate(${barra.asa.x + 30}px, ${barra.asa.y - 14}px)` }}>{grados}°</div>
      )}
      {!moviendo && <button
        type="button"
        className="mp-asa"
        style={{ transform: `translate(${barra.asa.x - 22}px, ${barra.asa.y - 22}px)` }}
        aria-label={t(varias ? 'Asa para girar las piezas' : 'Asa para girar la pieza')}
        title={t(varias ? 'Asa para girar las piezas' : 'Asa para girar la pieza')}
        onPointerDown={alAsa}
        onClick={e => { if (e.detail === 0) girar(vigente(), pasoDe(vigente())); }}
      >
        <RotateCw size={18} />
      </button>}
      {!moviendo && !girando && <div
        className="mp-barra"
        role="toolbar"
        aria-label={t(varias ? 'Acciones de las piezas' : 'Acciones de la pieza')}
        style={{ transform: `translate(${barra.left}px, ${barra.top}px)`, maxWidth: barra.ancho }}
        onPointerDown={e => e.stopPropagation()}
      >
        <BotonBarra etiqueta={t(varias ? 'Girar las piezas a la izquierda' : 'Girar la pieza a la izquierda')} Icono={RotateCcw} alPulsar={() => girar(seleccion, -pasoDe(seleccion))} />
        <BotonBarra etiqueta={t(varias ? 'Girar las piezas a la derecha' : 'Girar la pieza a la derecha')} Icono={RotateCw} alPulsar={() => girar(seleccion, pasoDe(seleccion))} />
        {volteable && <BotonBarra etiqueta={t(varias ? 'Voltear las piezas' : 'Voltear la pieza')} Icono={FlipHorizontal2} alPulsar={() => voltear(seleccion)} />}
        <BotonBarra etiqueta={t(varias ? 'Duplicar las piezas' : 'Duplicar la pieza')} Icono={Copy} alPulsar={() => duplicar(seleccion)} />
        {coloresSel.length > 0 && <BotonBarra etiqueta={t(varias ? 'Cambiar el color de las piezas' : 'Cambiar el color de la pieza')} Icono={Palette} alPulsar={() => { setPaleta(v => !v); setAjuste(false); }} pulsado={paleta} />}
        {personalizar && <BotonBarra etiqueta={t(personalizar.nombre)} Icono={Palette} alPulsar={() => { setAjuste(v => !v); setPaleta(false); }} pulsado={ajuste} />}
        {unica && accionesPropias.map(a => <BotonBarra key={a.id} etiqueta={t(a.nombre)} Icono={a.icono} alPulsar={() => accionPropia(unica.id, a)} />)}
        <BotonBarra etiqueta={t(varias ? 'Poner las piezas al frente' : 'Poner la pieza al frente')} Icono={BringToFront} alPulsar={() => alFrente(seleccion)} />
        <BotonBarra etiqueta={t(varias ? 'Borrar las piezas' : 'Borrar la pieza')} Icono={Trash2} alPulsar={() => borrar(seleccion)} peligro />
        {ajuste && personalizar && <personalizar.Panel t={t} piezas={piezasSel} />}
        {paleta && coloresSel.length > 0 && (
          <div className="mp-paleta" role="group" aria-label={t('Colores de la pieza')}>
            {coloresSel.map((c, i) => {
              const etiqueta = t('Color {n} de {total}', { n: i + 1, total: coloresSel.length });
              const puesto = piezasSel.every(p => (p.color ?? 0) === i);
              return (
                <button key={c} type="button" className="mp-color" aria-label={etiqueta} title={etiqueta} aria-pressed={puesto}
                  style={{ background: c }} onClick={() => ponerColor(seleccion, i)} />
              );
            })}
          </div>
        )}
      </div>}
    </>
  );

  const guias = (lineas.v.length > 0 || lineas.h.length > 0) && (
    <>
      {lineas.v.map(x => <div key={`v${x}`} className="mp-guia mp-guia-v" style={{ transform: `translateX(${x * escala}px)` }} />)}
      {lineas.h.map(y => <div key={`h${y}`} className="mp-guia mp-guia-h" style={{ transform: `translateY(${y * escala}px)` }} />)}
    </>
  );
  const sobrePiezas = (barra || guias) && <div ref={encimaRef} className="mp-encima">{guias}{controles}</div>;

  return (
    <div
      ref={capaRef}
      className="mp-capa"
      data-activa={activa ? 'true' : 'false'}
      onPointerDown={alTocar}
      onKeyDown={alTeclear}
    >
      {piezasVistas}
      {sobrePiezas && (encima ? createPortal(sobrePiezas, encima) : sobrePiezas)}
      <p id={ayudaId} className="mp-oculto">{t('Flechas para moverla, R para girarla, F para voltearla, Suprimir para borrarla, Ctrl+D para duplicarla y Escape para soltarla.')}</p>
      <div className="mp-oculto" role="status" aria-live="polite">{aviso}</div>
    </div>
  );
}
