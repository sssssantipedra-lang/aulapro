/**
 * Arrastrar en los juegos de dos equipos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.3), sacado de lo
 * que hace «La recta numérica» con su marcador:
 *
 * - **Cada cosa atiende a su propio dedo**: al tocarla se captura ese `pointerId` (`setPointerCapture`) y solo ese dedo
 *   la mueve; un dedo del otro equipo nunca mueve nada de este. Varios dedos del mismo equipo pueden arrastrar cosas
 *   distintas a la vez, y una cosa que ya se está arrastrando no la coge un segundo dedo (se la queda el primero).
 * - **Limitado a una zona**: la posición se da dentro de la zona del equipo (su mitad) o de una zona compartida, en
 *   píxeles y en fracción (0 a 1), y nunca se sale. En la mitad girada (cara a cara, el azul arriba), las
 *   coordenadas se dan vuelta para que sigan a lo que ve ese equipo.
 * - **Un movimiento por fotograma** como mucho, por dedo: dos manos moviéndose no saturan la pantalla.
 * - **Nada se queda colgado** (revisión del 1-12-2026): si lo que se arrastra desaparece a medio arrastre (se acaba la
 *   ronda), al soltar el dedo se termina como cancelado; y si `activo` pasa a falso (la pausa, el final), todo lo
 *   que se estaba arrastrando se suelta cancelado en ese momento.
 * - **Las asas de cada cosa son siempre las mismas** (revisión del 1-12-2026): `asas(dato, clave)` devuelve el mismo
 *   objeto para la misma clave mientras el juego esté montado (el dato, el último que se le pasó), así que una pieza
 *   con `memo` no se vuelve a pintar en cada fotograma solo porque sus manejadores sean otros.
 * Con el teclado no se arrastra: cada juego tiene sus teclas (apartado 2.4).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as PointerEventReact, type RefObject } from 'react';

/** Un punto dentro de la zona: en píxeles desde su esquina (la que ve el equipo) y en fracción, y si el dedo estaba dentro. */
export interface PuntoArrastre { x: number; y: number; fx: number; fy: number; dentro: boolean }

export interface Caja { left: number; top: number; width: number; height: number }

const entre01 = (v: number) => Math.min(1, Math.max(0, v));

/** El punto de un dedo en una zona; con `girada` (180°), visto desde el otro lado. */
export function puntoEnZona(caja: Caja, clientX: number, clientY: number, girada = false): PuntoArrastre {
  const w = caja.width > 0 ? caja.width : 1, h = caja.height > 0 ? caja.height : 1;
  let fx = (clientX - caja.left) / w, fy = (clientY - caja.top) / h;
  if (girada) { fx = 1 - fx; fy = 1 - fy; }
  const dentro = fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1;
  fx = entre01(fx); fy = entre01(fy);
  return { x: fx * caja.width, y: fy * caja.height, fx, fy, dentro };
}

export interface OpcionesArrastre<T> {
  /** La zona que limita el arrastre: la mitad del equipo o una zona compartida. */
  zona: RefObject<HTMLElement | null>;
  /** La zona está girada 180° (cara a cara, el equipo de arriba). */
  girada?: boolean;
  /** Sin él, no se coge nada (la cuenta atrás, la revelación). */
  activo?: boolean;
  /** Al coger una cosa; devolver `false` la rechaza (no es su turno, ya está colocada). */
  alEmpezar?: (dato: T, p: PuntoArrastre, pointerId: number) => boolean | void;
  /** Cada movimiento (uno por fotograma, como mucho). */
  alMover?: (dato: T, p: PuntoArrastre) => void;
  /** Al soltar; `cancelado` si el navegador quitó el dedo (una llamada, el sistema) en vez de levantarlo. */
  alSoltar?: (dato: T, p: PuntoArrastre, cancelado: boolean) => void;
}

/** Lo que se pone en el elemento que se arrastra: `{...asas(dato)}`. */
export interface AsasArrastre {
  onPointerDown: (e: PointerEventReact<HTMLElement>) => void;
  onPointerMove: (e: PointerEventReact<HTMLElement>) => void;
  onPointerUp: (e: PointerEventReact<HTMLElement>) => void;
  onPointerCancel: (e: PointerEventReact<HTMLElement>) => void;
  onLostPointerCapture: (e: PointerEventReact<HTMLElement>) => void;
}

interface Activo<T> { clave: string; dato: T; x: number; y: number }

/**
 * `asas(dato, clave?)` da los manejadores de una cosa arrastrable (la clave, de partida `String(dato)`, la identifica);
 * `arrastrando(clave)` dice si alguien la tiene cogida, para pintarla «en la mano».
 */
export function useArrastre<T>(op: OpcionesArrastre<T>): { asas: (dato: T, clave?: string) => AsasArrastre; arrastrando: (clave: string) => boolean } {
  const opRef = useRef(op);
  useLayoutEffect(() => { opRef.current = op; });
  const activos = useRef(new Map<number, Activo<T>>());
  const pendientes = useRef(new Set<number>());
  const cuadro = useRef(0);
  const [cogidas, setCogidas] = useState<ReadonlySet<string>>(() => new Set());

  const punto = useCallback((x: number, y: number): PuntoArrastre | null => {
    const z = opRef.current.zona.current;
    if (!z) return null;
    return puntoEnZona(z.getBoundingClientRect(), x, y, opRef.current.girada);
  }, []);

  const vaciar = useCallback(() => {
    if (cuadro.current) { cancelAnimationFrame(cuadro.current); cuadro.current = 0; }
    for (const id of pendientes.current) {
      const a = activos.current.get(id);
      const p = a && punto(a.x, a.y);
      if (a && p) opRef.current.alMover?.(a.dato, p);
    }
    pendientes.current.clear();
  }, [punto]);

  useEffect(() => () => { if (cuadro.current) cancelAnimationFrame(cuadro.current); }, []);

  const terminar = useCallback((id: number, cancelado: boolean) => {
    const a = activos.current.get(id);
    if (!a) return;
    if (pendientes.current.has(id)) vaciar();
    activos.current.delete(id);
    setCogidas(s => { const n = new Set(s); n.delete(a.clave); return n; });
    const p = punto(a.x, a.y);
    if (p) opRef.current.alSoltar?.(a.dato, p, cancelado);
  }, [punto, vaciar]);

  // Lo que se estaba arrastrando cuando el juego deja de estar activo (la pausa, el final): se suelta cancelado
  const activo = op.activo !== false;
  useEffect(() => {
    if (activo) return;
    for (const id of [...activos.current.keys()]) terminar(id, true);
  }, [activo, terminar]);

  // Si lo que se arrastra se desmonta, ya no le llegan sus eventos: se atienden en la ventana (y al desmontar el
  // juego, se olvida todo sin avisar)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const huerfano = (e: PointerEvent) => { if (activos.current.has(e.pointerId)) terminar(e.pointerId, true); };
    window.addEventListener('pointerup', huerfano);
    window.addEventListener('pointercancel', huerfano);
    document.addEventListener('lostpointercapture', huerfano);
    const mapa = activos.current;
    return () => {
      window.removeEventListener('pointerup', huerfano);
      window.removeEventListener('pointercancel', huerfano);
      document.removeEventListener('lostpointercapture', huerfano);
      mapa.clear();
    };
  }, [terminar]);

  /** Los manejadores de una clave; el dato se lee al ocurrir el evento (el último que se pasó a `asas`). */
  const datos = useRef(new Map<string, T>());
  const crear = useCallback((clave: string): AsasArrastre => ({
    onPointerDown: e => {
      if (!datos.current.has(clave)) return;
      const dato = datos.current.get(clave) as T;
      if (opRef.current.activo === false || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if ([...activos.current.values()].some(a => a.clave === clave)) return;
      const p = punto(e.clientX, e.clientY);
      if (!p || opRef.current.alEmpezar?.(dato, p, e.pointerId) === false) return;
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
      activos.current.set(e.pointerId, { clave, dato, x: e.clientX, y: e.clientY });
      setCogidas(s => new Set(s).add(clave));
    },
    onPointerMove: e => {
      const a = activos.current.get(e.pointerId);
      if (!a || a.clave !== clave) return;
      a.x = e.clientX; a.y = e.clientY;
      pendientes.current.add(e.pointerId);
      if (typeof requestAnimationFrame !== 'function') { vaciar(); return; }
      if (!cuadro.current) cuadro.current = requestAnimationFrame(() => { cuadro.current = 0; vaciar(); });
    },
    onPointerUp: e => {
      const a = activos.current.get(e.pointerId);
      if (!a || a.clave !== clave) return;
      a.x = e.clientX; a.y = e.clientY;
      pendientes.current.add(e.pointerId);
      terminar(e.pointerId, false);
    },
    onPointerCancel: e => { if (activos.current.get(e.pointerId)?.clave === clave) terminar(e.pointerId, true); },
    onLostPointerCapture: e => { if (activos.current.get(e.pointerId)?.clave === clave) terminar(e.pointerId, false); },
  }), [punto, terminar, vaciar]);

  const cache = useRef<{ de: typeof crear | null; asas: Map<string, AsasArrastre> }>({ de: null, asas: new Map() });
  const asas = useCallback((dato: T, clave: string = String(dato)): AsasArrastre => {
    datos.current.set(clave, dato);
    const c = cache.current;
    if (c.de !== crear) { c.de = crear; c.asas = new Map(); }
    let h = c.asas.get(clave);
    if (!h) { h = crear(clave); c.asas.set(clave, h); }
    return h;
  }, [crear]);

  const arrastrando = useCallback((clave: string) => cogidas.has(clave), [cogidas]);
  return { asas, arrastrando };
}
