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
import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalSpaceAround,
  AlignStartHorizontal, AlignStartVertical, AlignVerticalSpaceAround, BringToFront, ClipboardPaste, Copy, CopyPlus,
  Ellipsis, FlipHorizontal2, ListChecks, Lock, LockOpen, Palette, RotateCcw, RotateCw, Scissors, SendToBack,
  SquareMousePointer, Trash2,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../i18n';
import type { AccionPieza, DefinicionPieza, Pieza, PropsDibujo } from '../../lib/manipulativos/tipos';
import { generadorIds, type AccionPiezas, type Area, type EstadoPiezas } from '../../lib/manipulativos/piezas';
import { cajaDeGrupo, centroDeGrupo, difAngulo, limitarDesplazamiento, type Caja } from '../../lib/manipulativos/geometria';
import { aplicarAjuste, encajar } from '../../lib/manipulativos/encaje';
import { ajustarAGuias, coincidencias, guiasDe, type Coincidencias, type Guias } from '../../lib/manipulativos/guias';
import { alinearPiezas, piezasEnRecuadro, repartirPiezas, type EjeRepartir, type ModoAlinear } from '../../lib/manipulativos/organizar';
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
/** Lo que tarda en contar como «mantener pulsado» (elegir varias, como en Canva para tableta). */
const PULSACION_LARGA = 500;
/** Lo que ocupa abierto el menú «Más», para colocar la barra. */
const ALTO_MAS = 300;

/**
 * Lo copiado con «Copiar» o Ctrl+C: piezas tal como estaban (no ids vivos). Es de la pestaña, no se guarda: como el
 * portapapeles de Canva, sirve para pegar en otro momento o después de borrar. `pegadas` aleja cada pegada un poco más.
 */
const portapapeles: { piezas: Pieza[]; pegadas: number } = { piezas: [], pegadas: 0 };

type Gesto =
  | { modo: 'pieza'; ids: string[]; id: string; x0: number; y0: number; x: number; y: number; caja: Caja | null; iniciado: boolean; aplicado: { x: number; y: number }; inicio: Pieza[]; tactil: boolean; guias: Guias; largo: number; quitar: boolean }
  | { modo: 'marco'; x0: number; y0: number; x: number; y: number; iniciado: boolean; base: string[] }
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

/** Un botón con su nombre escrito, en el menú «Más». */
function MasBoton({ etiqueta, Icono, alPulsar, pulsado, desactivado, cerrar }: {
  etiqueta: string; Icono: ComponentType<{ size?: number }>; alPulsar: () => void; pulsado?: boolean; desactivado?: boolean; cerrar: () => void;
}) {
  return (
    <button type="button" className="mp-mas-boton" aria-pressed={pulsado} disabled={desactivado} onClick={() => { alPulsar(); cerrar(); }}>
      <Icono size={18} /><span>{etiqueta}</span>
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
  /** «Seleccionar varias» (como en Canva para tableta): cada toque añade o quita una pieza de la selección. */
  const [variasModo, setVariasModo] = useState(false);
  const variasRef = useRef(false);
  /** El menú «Más» de la barra (copiar, pegar, ordenar, alinear, bloquear). */
  const [mas, setMas] = useState(false);
  /** El recuadro de elegir, en píxeles de la capa. */
  const [marco, setMarco] = useState<Caja | null>(null);
  const [hayCopia, setHayCopia] = useState(portapapeles.piezas.length > 0);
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
    setMas(false);
    if (!ids.length) { variasRef.current = false; setVariasModo(false); }
    ultimo.current.onSeleccion?.(ids);
  }, []);

  const ponerVarias = useCallback((v: boolean) => { variasRef.current = v; setVariasModo(v); }, []);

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
      if (!capa) return;
      if (e.target instanceof Node && (capa.contains(e.target) || encimaRef.current?.contains(e.target))) return;
      // Un segundo dedo mientras otro arrastra una pieza no la suelta: la gira (más abajo, `aDosDedos`).
      if (e.pointerType === 'touch' && unDedoArrastrando()) return;
      // Sobre el fondo de la pizarra (lo que contiene la capa, dentro de ella): un recuadro para elegir, como en Canva.
      const r = capa.getBoundingClientRect();
      const fondo = e.target instanceof Element && e.target !== document.body && e.target !== document.documentElement
        && e.target.contains(capa) && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      const { activa: act, estado: est } = ultimo.current;
      const sumar = e.shiftKey || e.ctrlKey || e.metaKey || variasRef.current;
      if (fondo && act && est.piezas.length && !gestos.current.size && (e.pointerType !== 'mouse' || e.button === 0)) {
        gestos.current.set(e.pointerId, { modo: 'marco', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, iniciado: false, base: sumar ? selRef.current : [] });
        if (!sumar && selRef.current.length) elegir([]);
        return;
      }
      if (selRef.current.length) elegir([]);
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
      } else if (g.modo === 'marco') {
        continue;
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
    if (g.modo === 'marco') {
      setMarco(null);
      const capa = capaRef.current;
      if (cancelado || !capa) return;
      if (!g.iniciado) {
        // Un toque en el vacío: suelta todo (también «Seleccionar varias»).
        if (selRef.current.length || variasRef.current) elegir([]);
        return;
      }
      const r = capa.getBoundingClientRect(), e = ultimo.current.escala;
      const caja = {
        minX: (Math.min(g.x0, g.x) - r.left) / e, maxX: (Math.max(g.x0, g.x) - r.left) / e,
        minY: (Math.min(g.y0, g.y) - r.top) / e, maxY: (Math.max(g.y0, g.y) - r.top) / e,
      };
      const dentro = piezasEnRecuadro(ultimo.current.estado.piezas, caja, ultimo.current.definiciones);
      const ids = [...g.base, ...dentro.filter(id => !g.base.includes(id))];
      elegir(ids);
      if (ids.length) decir(ultimo.current.t(ids.length > 1 ? '{n} piezas elegidas' : 'Pieza elegida', { n: ids.length }));
      return;
    }
    if (g.modo === 'pieza' && g.largo) { clearTimeout(g.largo); g.largo = 0; }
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
  }, [aplicarGestos, decir, elegir, nombreDe]);

  /* Mover y soltar: en la ventana, porque el dedo capturado puede salir de la pieza. */
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      const g = gestos.current.get(e.pointerId);
      if (!g) return;
      if (g.modo === 'marco') {
        g.x = e.clientX; g.y = e.clientY;
        if (!g.iniciado && Math.hypot(g.x - g.x0, g.y - g.y0) < UMBRAL_ARRASTRE) return;
        g.iniciado = true;
        const r = capaRef.current?.getBoundingClientRect();
        if (r) setMarco({ minX: Math.min(g.x0, g.x) - r.left, maxX: Math.max(g.x0, g.x) - r.left, minY: Math.min(g.y0, g.y) - r.top, maxY: Math.max(g.y0, g.y) - r.top });
        return;
      }
      if (g.modo === 'pieza') {
        g.x = e.clientX; g.y = e.clientY;
        if (!g.iniciado) {
          if (Math.hypot(g.x - g.x0, g.y - g.y0) < UMBRAL_ARRASTRE) return;
          if (g.largo) { clearTimeout(g.largo); g.largo = 0; }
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
      if (g.modo === 'pieza' && !g.iniciado && !cancelado && g.largo !== -1) {
        const s = selRef.current;
        if (g.quitar) {
          // «Seleccionar varias»: tocar una ya elegida la quita.
          elegir(s.filter(x => x !== g.id));
        } else if (!variasRef.current && !e.shiftKey && !e.ctrlKey && !e.metaKey && s.length > 1 && s.includes(g.id)) {
          // Un toque: sobre una pieza de un grupo ya elegido, sin teclas, se queda elegida solo esa.
          elegir([g.id]);
        }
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

  /** Un gesto de arrastrar las piezas `ids` desde el punto (x, y) de la pantalla, con sus guías. */
  const nuevoGestoPieza = useCallback((ids: string[], id: string, x: number, y: number, tactil: boolean, quitar: boolean): Extract<Gesto, { modo: 'pieza' }> => {
    const { estado: est, definiciones: defs, area: a } = ultimo.current;
    const set = new Set(ids);
    // Lo bloqueado no se arrastra: si todo lo elegido lo está, el gesto no mueve nada (como en Canva).
    const moviles = est.piezas.filter(p => set.has(p.id) && !p.bloqueada);
    const otras = est.piezas.filter(p => !set.has(p.id)).map(p => cajaDeGrupo([p], defs)).filter((c): c is Caja => !!c);
    return {
      modo: 'pieza', ids: moviles.map(p => p.id), id, x0: x, y0: y, x, y, iniciado: false, aplicado: { x: 0, y: 0 },
      caja: cajaDeGrupo(moviles, defs), inicio: moviles, tactil, guias: guiasDe(otras, a), largo: 0, quitar,
    };
  }, []);

  /* ── Tocar una pieza ── */

  const alTocar = useCallback((e: PointerEventReact<HTMLDivElement>) => {
    if (!ultimo.current.activa) return;
    const el = (e.target as Element).closest?.('[data-mp-id]') as HTMLElement | null;
    const id = el?.dataset.mpId;
    if (!id) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    capturar(e);

    // Un segundo dedo sobre lo que ya arrastra otro: girar (y mover) con dos dedos.
    for (const [pid, g] of gestos.current) {
      if (g.modo === 'pieza' && g.ids.includes(id)) {
        aDosDedos(pid, g, e.pointerId, e.clientX, e.clientY);
        return;
      }
    }
    // Una pieza que ya mueve otro dedo (de otro modo) no la coge un segundo.
    for (const g of gestos.current.values()) if ('ids' in g && g.ids.includes(id)) return;

    const multi = e.shiftKey || e.ctrlKey || e.metaKey;
    const actual = vigente();
    let ids: string[];
    let quitar = false;
    if (multi) {
      ids = actual.includes(id) ? actual.filter(x => x !== id) : [...actual, id];
      elegir(ids);
      if (!ids.includes(id)) return;
    } else if (variasRef.current) {
      // «Seleccionar varias»: tocar añade; tocar una ya elegida la quita al soltar (arrastrarla mueve el grupo).
      if (actual.includes(id)) { ids = actual; quitar = true; } else { ids = [...actual, id]; elegir(ids); }
    } else if (actual.includes(id)) {
      ids = actual;
    } else {
      ids = [id];
      elegir(ids);
    }
    const gesto = nuevoGestoPieza(ids, id, e.clientX, e.clientY, e.pointerType === 'touch', quitar);
    gestos.current.set(e.pointerId, gesto);
    // Mantener pulsado (sin moverse): como en Canva para tableta, se pasa a «Seleccionar varias» y la pieza se suma a lo elegido.
    if (!multi && !variasRef.current) {
      const previa = actual.filter(x => x !== id);
      gesto.largo = window.setTimeout(() => {
        if (gestos.current.get(e.pointerId) !== gesto || gesto.iniciado) return;
        gesto.largo = -1;
        const todos = [...previa, id];
        ponerVarias(true);
        elegir(todos);
        ponerVarias(true);
        Object.assign(gesto, nuevoGestoPieza(todos, id, gesto.x0, gesto.y0, gesto.tactil, false), { largo: -1 });
        try { navigator.vibrate?.(15); } catch { /* sin vibración */ }
        decir(ultimo.current.t('Seleccionar varias: toca otras piezas para añadirlas'));
      }, PULSACION_LARGA);
    }
  }, [aDosDedos, decir, elegir, nuevoGestoPieza, ponerVarias, vigente]);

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

  const alFondo = useCallback((ids: string[]) => {
    if (!ids.length) return;
    ultimo.current.despachar({ tipo: 'alFondo', ids });
    decir(ultimo.current.t('Al fondo, detrás de las demás'));
  }, [decir]);

  const bloquear = useCallback((ids: string[], bloqueada: boolean) => {
    if (!ids.length) return;
    ultimo.current.despachar({ tipo: 'bloquear', ids, bloqueada });
    setMas(false);
    decir(ultimo.current.t(bloqueada ? (ids.length > 1 ? 'Piezas bloqueadas' : 'Pieza bloqueada') : (ids.length > 1 ? 'Piezas desbloqueadas' : 'Pieza desbloqueada')));
  }, [decir]);

  const copiar = useCallback((ids: string[], cortar = false) => {
    const set = new Set(ids);
    const piezas = ultimo.current.estado.piezas.filter(p => set.has(p.id));
    if (!piezas.length) return;
    portapapeles.piezas = piezas.map(p => ({ ...p, ...(p.datos ? { datos: { ...p.datos } } : {}) }));
    portapapeles.pegadas = 0;
    setHayCopia(true);
    if (cortar) {
      const libres = piezas.filter(p => !p.bloqueada).map(p => p.id);
      ultimo.current.despachar({ tipo: 'borrar', ids: libres });
      elegir([]);
      decir(ultimo.current.t(piezas.length > 1 ? 'Piezas cortadas' : 'Pieza cortada'));
    } else {
      setMas(false);
      decir(ultimo.current.t(piezas.length > 1 ? 'Piezas copiadas' : 'Pieza copiada'));
    }
  }, [decir, elegir]);

  const pegar = useCallback(() => {
    const { estado: est, despachar: d, area: a, definiciones: defs, t: tr } = ultimo.current;
    if (!portapapeles.piezas.length) return;
    portapapeles.pegadas += 1;
    let dx = 24 * portapapeles.pegadas, dy = 24 * portapapeles.pegadas;
    const caja = cajaDeGrupo(portapapeles.piezas, defs);
    if (caja) ({ x: dx, y: dy } = limitarDesplazamiento(caja, dx, dy, a));
    const gen = generadorIds(est.piezas);
    const nuevos = portapapeles.piezas.map(() => gen());
    d({ tipo: 'pegar', piezas: portapapeles.piezas, nuevosIds: nuevos, dx, dy });
    elegir(nuevos);
    decir(tr(nuevos.length > 1 ? '{n} piezas pegadas' : 'Pieza pegada', { n: nuevos.length }));
  }, [decir, elegir]);

  const alinear = useCallback((ids: string[], modo: ModoAlinear) => {
    const { estado: est, despachar: d, definiciones: defs, area: a, t: tr } = ultimo.current;
    const piezas = alinearPiezas(est.piezas, ids, modo, defs, a);
    if (piezas === est.piezas) return;
    d({ tipo: 'reemplazar', piezas });
    decir(tr('Piezas alineadas'));
  }, [decir]);

  const repartir = useCallback((ids: string[], eje: EjeRepartir) => {
    const { estado: est, despachar: d, definiciones: defs, t: tr } = ultimo.current;
    const piezas = repartirPiezas(est.piezas, ids, eje, defs);
    if (piezas === est.piezas) return;
    d({ tipo: 'reemplazar', piezas });
    decir(tr('Piezas repartidas con el mismo espacio'));
  }, [decir]);

  const todas = useCallback(() => {
    const ids = ultimo.current.estado.piezas.map(p => p.id);
    if (!ids.length) return;
    elegir(ids);
    decir(ultimo.current.t('{n} piezas elegidas', { n: ids.length }));
  }, [decir, elegir]);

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
      if (vigente().length || paleta || variasRef.current) { e.preventDefault(); e.stopPropagation(); elegir([]); }
      return;
    }
    // Como en Canva: Ctrl+A elige todas, Ctrl+C copia, Ctrl+X corta y Ctrl+V pega.
    if (ctrl && !e.altKey && (k === 'a' || k === 'A')) { e.preventDefault(); e.stopPropagation(); todas(); return; }
    if (ctrl && !e.altKey && (k === 'v' || k === 'V') && portapapeles.piezas.length) { e.preventDefault(); e.stopPropagation(); pegar(); return; }
    if (ctrl && !e.altKey && (k === 'c' || k === 'C' || k === 'x' || k === 'X') && vigente().length) {
      e.preventDefault(); e.stopPropagation(); copiar(vigente(), k === 'x' || k === 'X'); return;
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
  }, [borrar, copiar, decir, duplicar, elegir, girar, moverTeclado, paleta, pasoDe, pegar, todas, vigente, voltear]);

  /* ── La barra flotante y el asa ── */

  const cajaSel = useMemo(() => (piezasSel.length ? cajaDeGrupo(piezasSel, definiciones) : null), [piezasSel, definiciones]);
  const defsSel = piezasSel.map(p => definiciones[p.tipo]).filter(Boolean);
  const varias = piezasSel.length > 1;
  const volteable = defsSel.length > 0 && defsSel.every(d => d.volteable);
  const coloresSel = defsSel.length > 0 && defsSel.every(d => d === defsSel[0]) ? defsSel[0].colores ?? [] : [];
  const personalizar = defsSel.length > 0 && defsSel.every(d => d === defsSel[0]) ? defsSel[0].personalizar : undefined;
  const unica = piezasSel.length === 1 ? piezasSel[0] : null;
  const accionesPropias = unica ? (definiciones[unica.tipo]?.acciones ?? []).filter(a => !a.visible || a.visible(unica, estado.piezas)) : [];

  const bloqueadas = piezasSel.filter(p => p.bloqueada).length;
  const todasBloqueadas = piezasSel.length > 0 && bloqueadas === piezasSel.length;

  let barra: { left: number; top: number; ancho: number; asa: { x: number; y: number } } | null = null;
  if (cajaSel && seleccion.length) {
    const aw = area.width * escala, ah = area.height * escala;
    const n = todasBloqueadas ? 3 : 5 + (volteable ? 1 : 0) + (coloresSel.length ? 1 : 0) + (personalizar ? 1 : 0) + accionesPropias.length;
    const ancho = Math.min(Math.max(n * LADO_BOTON + (n - 1) * 4 + 12, mas ? 300 : 0), aw - 8);
    const filas = Math.ceil((n * (LADO_BOTON + 4)) / Math.max(LADO_BOTON, ancho - 12)) + (paleta ? Math.ceil((coloresSel.length * (LADO_BOTON + 4)) / Math.max(LADO_BOTON, ancho - 12)) : 0);
    const alto = filas * (LADO_BOTON + 4) + 8 + (ajuste && personalizar ? ALTO_AJUSTE : 0) + (mas ? ALTO_MAS : 0);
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
  const ALINEAR: [ModoAlinear, string, ComponentType<{ size?: number }>][] = [
    ['izquierda', 'Alinear a la izquierda', AlignStartVertical], ['centroH', 'Centrar en horizontal', AlignCenterVertical],
    ['derecha', 'Alinear a la derecha', AlignEndVertical], ['arriba', 'Alinear arriba', AlignStartHorizontal],
    ['centroV', 'Centrar en vertical', AlignCenterHorizontal], ['abajo', 'Alinear abajo', AlignEndHorizontal],
  ];
  const cerrarMas = () => setMas(false);
  const menuMas = mas && (
    <div className="mp-mas" role="group" aria-label={t('Más acciones')}>
      <div className="mp-mas-filas">
        <MasBoton cerrar={cerrarMas} etiqueta={t('Copiar')} Icono={Copy} alPulsar={() => copiar(seleccion)} />
        <MasBoton cerrar={cerrarMas} etiqueta={t('Cortar')} Icono={Scissors} alPulsar={() => copiar(seleccion, true)} desactivado={todasBloqueadas} />
        <MasBoton cerrar={cerrarMas} etiqueta={t('Pegar')} Icono={ClipboardPaste} alPulsar={pegar} desactivado={!hayCopia} />
        <MasBoton cerrar={cerrarMas} etiqueta={t('Al frente')} Icono={BringToFront} alPulsar={() => alFrente(seleccion)} />
        <MasBoton cerrar={cerrarMas} etiqueta={t('Al fondo')} Icono={SendToBack} alPulsar={() => alFondo(seleccion)} />
        {bloqueadas > 0
          ? <MasBoton cerrar={cerrarMas} etiqueta={t('Desbloquear')} Icono={LockOpen} alPulsar={() => bloquear(seleccion, false)} />
          : <MasBoton cerrar={cerrarMas} etiqueta={t('Bloquear')} Icono={Lock} alPulsar={() => bloquear(seleccion, true)} />}
        <MasBoton cerrar={cerrarMas} etiqueta={t('Seleccionar varias')} Icono={ListChecks} alPulsar={() => { ponerVarias(!variasRef.current); setMas(false); }} pulsado={variasModo} />
        <MasBoton cerrar={cerrarMas} etiqueta={t('Seleccionar todas')} Icono={SquareMousePointer} alPulsar={todas} />
      </div>
      <p className="mp-mas-titulo">{t(varias ? 'Alinear entre ellas' : 'Alinear con la pizarra')}</p>
      <div className="mp-mas-iconos">
        {ALINEAR.map(([modo, nombre, Icono]) => (
          <BotonBarra key={modo} etiqueta={t(nombre)} Icono={Icono} alPulsar={() => alinear(seleccion, modo)} />
        ))}
        {piezasSel.length >= 3 && <>
          <BotonBarra etiqueta={t('Repartir en horizontal con el mismo espacio')} Icono={AlignHorizontalSpaceAround} alPulsar={() => repartir(seleccion, 'horizontal')} />
          <BotonBarra etiqueta={t('Repartir en vertical con el mismo espacio')} Icono={AlignVerticalSpaceAround} alPulsar={() => repartir(seleccion, 'vertical')} />
        </>}
      </div>
    </div>
  );
  const controles = barra && (
    <>
      {girando && grados !== null && (
        <div className="mp-grados" aria-hidden="true" style={{ transform: `translate(${barra.asa.x + 30}px, ${barra.asa.y - 14}px)` }}>{grados}°</div>
      )}
      {cajaSel && varias && !moviendo && (
        <div className="mp-grupo" aria-hidden="true" style={{
          transform: `translate(${cajaSel.minX * escala - 6}px, ${cajaSel.minY * escala - 6}px)`,
          width: (cajaSel.maxX - cajaSel.minX) * escala + 12, height: (cajaSel.maxY - cajaSel.minY) * escala + 12,
        }} />
      )}
      {cajaSel && bloqueadas > 0 && !moviendo && (
        <div className="mp-candado" aria-hidden="true" style={{ transform: `translate(${cajaSel.maxX * escala - 4}px, ${cajaSel.minY * escala - 22}px)` }}><Lock size={14} /></div>
      )}
      {!moviendo && !todasBloqueadas && <button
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
        style={{ transform: `translate(${barra.left}px, ${barra.top}px)`, maxWidth: barra.ancho, ...(mas ? { width: barra.ancho } : {}) }}
        onPointerDown={e => e.stopPropagation()}
      >
        {todasBloqueadas ? <>
          <BotonBarra etiqueta={t(varias ? 'Desbloquear las piezas' : 'Desbloquear la pieza')} Icono={LockOpen} alPulsar={() => bloquear(seleccion, false)} />
          <BotonBarra etiqueta={t(varias ? 'Duplicar las piezas' : 'Duplicar la pieza')} Icono={CopyPlus} alPulsar={() => duplicar(seleccion)} />
        </> : <>
          <BotonBarra etiqueta={t(varias ? 'Girar las piezas a la izquierda' : 'Girar la pieza a la izquierda')} Icono={RotateCcw} alPulsar={() => girar(seleccion, -pasoDe(seleccion))} />
          <BotonBarra etiqueta={t(varias ? 'Girar las piezas a la derecha' : 'Girar la pieza a la derecha')} Icono={RotateCw} alPulsar={() => girar(seleccion, pasoDe(seleccion))} />
          {volteable && <BotonBarra etiqueta={t(varias ? 'Voltear las piezas' : 'Voltear la pieza')} Icono={FlipHorizontal2} alPulsar={() => voltear(seleccion)} />}
          <BotonBarra etiqueta={t(varias ? 'Duplicar las piezas' : 'Duplicar la pieza')} Icono={CopyPlus} alPulsar={() => duplicar(seleccion)} />
          {coloresSel.length > 0 && <BotonBarra etiqueta={t(varias ? 'Cambiar el color de las piezas' : 'Cambiar el color de la pieza')} Icono={Palette} alPulsar={() => { setPaleta(v => !v); setAjuste(false); setMas(false); }} pulsado={paleta} />}
          {personalizar && <BotonBarra etiqueta={t(personalizar.nombre)} Icono={Palette} alPulsar={() => { setAjuste(v => !v); setPaleta(false); setMas(false); }} pulsado={ajuste} />}
          {unica && accionesPropias.map(a => <BotonBarra key={a.id} etiqueta={t(a.nombre)} Icono={a.icono} alPulsar={() => accionPropia(unica.id, a)} />)}
          <BotonBarra etiqueta={t(varias ? 'Borrar las piezas' : 'Borrar la pieza')} Icono={Trash2} alPulsar={() => borrar(seleccion)} peligro />
        </>}
        <BotonBarra etiqueta={t('Más acciones')} Icono={Ellipsis} alPulsar={() => { setMas(v => !v); setPaleta(false); setAjuste(false); }} pulsado={mas} />
        {menuMas}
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
  const recuadro = marco && (
    <div className="mp-marco" aria-hidden="true" style={{ transform: `translate(${marco.minX}px, ${marco.minY}px)`, width: marco.maxX - marco.minX, height: marco.maxY - marco.minY }} />
  );
  const aviso_varias = variasModo && activa && (
    <div className="mp-varias" onPointerDown={e => e.stopPropagation()}>
      <span>{t('Toca piezas para añadirlas o quitarlas')}</span>
      <button type="button" onClick={() => ponerVarias(false)}>{t('Hecho')}</button>
    </div>
  );
  const sobrePiezas = (barra || guias || recuadro || aviso_varias) && <div ref={encimaRef} className="mp-encima">{guias}{recuadro}{aviso_varias}{controles}</div>;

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
