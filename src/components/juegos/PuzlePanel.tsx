/**
 * La mitad de un equipo en «Puzlabras» (components/juegos/Puzlabras.tsx; docs/JUEGOS_DISENO.md, apartados 15.4 y
 * 15.5): arriba, el marco del equipo en miniatura; después, el personaje, la pista (el dibujo en gris o la definición)
 * y «¡Ya está!»; la tira de montaje con «Así pone» debajo, y la mesa con las piezas sueltas.
 *
 * - **Tocar** una pieza de la mesa la engancha al final de la tira; tocar una de la tira la devuelve. **Arrastrar** la
 *   mete entre otras o cambia el orden: cada pieza atiende a su propio dedo (`useArrastre`, con `setPointerCapture`), y
 *   varios dedos del mismo equipo arrastran piezas distintas a la vez (un arrastre por pieza); mientras se arrastra sobre
 *   la tira se abre el hueco donde caerá (el imán); al soltar, encaja con un clic y una nota que sube con su sitio. Lo
 *   soltado fuera de la mitad del equipo vuelve a la mesa. Nada se juzga hasta «¡Ya está!».
 * - Las piezas se mueven de la mesa a la tira con una transición (FLIP) y, al acertar, las costuras se borran, cada
 *   pieza se enciende con su nota y el dibujo pasa de gris a color. Al fallar, el personaje lee la tira hasta la pieza
 *   que no va, que tiembla, y sale la regla (la primera vez, sin la solución).
 * - Con «reducir movimiento», sin vuelos, temblores ni modelado animado: las piezas aparecen en su sitio.
 * Todo se dibuja con código; las piezas nunca son imagen (`PiezaPuzle.tsx`).
 */
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, SkipForward, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  LEER_PIEZA, MODELO_PIEZA, ARPEGIO, bloqueoTras, brillaDe, huecosDe, leidas, ordenTeclado, puedeComprobar, puedeMontar,
  type AccionPuzle, type EquipoPuzle, type IndiceEquipo, type PartidaPuzle,
} from '../../lib/juegos/puzle';
import { rutaDibujo } from '../../lib/juegos/dibujos';
import { langDe } from '../../lib/juegos/lenguaContenido';
import type { Efecto } from '../../lib/juegos/efectos';
import { asiPone, tieneMalsonante, type PiezaMesa } from '../../lib/juegos/puzlePiezas';
import { explicacionDe, glosasDePiezas, tarjetaTrampa } from '../../lib/juegos/puzleTextos';
import { puntoEnZona, useArrastre } from '../../hooks/useArrastre';
import { Boton } from './Boton';
import { MarcaEquipo } from './DosEquipos';
import { Chispas } from './Efectos';
import { Personaje, type PosePersonaje } from './Personaje';
import { FormaPieza } from './PiezaPuzle';

/** Lo que se mueve menos que esto es un toque, no un arrastre (px). */
const UMBRAL = 9;

export interface PropsPanelPuzle {
  equipo: IndiceEquipo;
  partida: PartidaPuzle;
  girada: boolean;
  personaje: string;
  nombre: string;
  reducirMov: boolean;
  /** En pausa o detrás de un cartel: sin toques. */
  quieta: boolean;
  /** La cuenta atrás: el contenido, escondido. */
  oculta: boolean;
  /** Lo que tiene el foco del teclado (índice en `[...mesa, ...tira]`), o nada. */
  cursor: number | null;
  /** «minusculas» o «mayusculas» (1.º y 2.º); en el resto, como se escribe. */
  letra: 'mayusculas' | 'minusculas' | null;
  /** La pista: el dibujo, el dibujo y la voz, o solo la voz. */
  pista: 'dibujo' | 'voz' | 'solo-voz';
  efecto: (e: Efecto, semitonos?: number) => void;
  decir: ((texto: string) => void) | null;
  on: (a: AccionPuzle) => void;
  /** Las teclas del equipo, para la pista de teclado. */
  teclas: { mover: string; elegir: string; orden: string; ya: string };
}

/** El texto de una pieza como se ve: en 1.º y 2.º, en mayúsculas o en minúsculas; desde 3.º, como se escribe. */
const verTexto = (s: string, letra: PropsPanelPuzle['letra'], lengua: string) =>
  (letra === 'mayusculas' ? s.toLocaleUpperCase(lengua === 'va' ? 'ca' : 'es') : s);

/** El marco del equipo en miniatura: los huecos, con el de la maestra en el centro. */
export function MarcoMini({ e, partida, grande = false }: { e: EquipoPuzle; partida: PartidaPuzle; grande?: boolean }) {
  const objetivo = partida.objetivo;
  const buscar = (id: string) => partida.items.find(x => x.id === id) ?? partida.maestras.find(x => x.id === id);
  // Los huecos que se llenan antes que la maestra, en orden, y la maestra en el centro
  const centro = Math.floor(objetivo / 2);
  const celdas: { h?: EquipoPuzle['marco'][number]; parte?: number; maestra: boolean }[] = Array.from({ length: objetivo }, (_, k) => ({ maestra: k === centro }));
  let k = 0;
  for (const h of e.marco) {
    if (h.maestra) { celdas[centro] = { h, maestra: true }; continue; }
    for (let parte = 0; parte < (h.doble ? 2 : 1); parte++) {
      if (k === centro) k++;
      if (k < objetivo) celdas[k] = { h, parte, maestra: false };
      k++;
    }
  }
  return (
    <span className={`pzl-marco${grande ? ' grande' : ''}`} style={{ '--n': objetivo } as CSSProperties} aria-hidden="true">
      {celdas.map((c, j) => {
        const item = c.h ? c.h.id : null;
        const palabra = item ? buscar(item) : undefined;
        const dib = palabra?.dibujo ?? null;
        return (
          <span key={j} className={`pzl-hueco${c.maestra ? ' maestra' : ''}${c.h ? ' lleno' : ''}${c.h?.estrella ? ' estrella' : ''}${c.h?.doble ? ' doble' : ''}`}>
            {c.h && (dib
              ? <img src={rutaDibujo(dib)} alt="" draggable={false} />
              : <span className="pzl-hueco-txt" title={palabra?.palabra}>{(palabra?.palabra ?? '').slice(0, 1).toLocaleUpperCase()}</span>)}
            {c.h?.estrella && <span className="pzl-hueco-est">★</span>}
            {c.h?.doble && c.parte === 0 && <span className="pzl-hueco-x2">×2</span>}
          </span>
        );
      })}
    </span>
  );
}

/** Lo que se ve tras cada evento hasta que se retira solo. */
interface Efectos { chispas: number; combo: number; maestra: number; remontada: number; temblor: number; nueva: { id: number; n: number } | null }

interface Arrastre { id: number; x0: number; y0: number; dx: number; dy: number; movido: boolean; hueco: number | null }

/** Lo que la mitad de un equipo necesita de la partida: si nada de eso cambia, no se vuelve a pintar (60 veces por segundo). */
function mismoPanel(a: PropsPanelPuzle, b: PropsPanelPuzle): boolean {
  for (const k of Object.keys(b) as (keyof PropsPanelPuzle)[]) if (k !== 'partida' && a[k] !== b[k]) return false;
  const [p, q] = [a.partida, b.partida];
  const [e, f] = [p.equipos[a.equipo], q.equipos[b.equipo]];
  if (e !== f || p.fase !== q.fase || p.nEvento !== q.nEvento || p.objetivo !== q.objetivo || p.items !== q.items) return false;
  if (p.ahora === q.ahora) return true;
  // El tiempo solo importa mientras algo se mueve: leer, acertar, el bloqueo, el modelado y los carteles de 2,2 s
  return f.fase === 'espera' || (f.fase === 'montar' && q.ahora - f.desde > 2400 && p.ahora - e.desde > 2400);
}

export const PanelPuzle = memo(function PanelPuzle(props: PropsPanelPuzle) {
  const { equipo: i, partida: p, girada, personaje, nombre, reducirMov, quieta, oculta, cursor, letra, pista, efecto, decir, on, teclas } = props;
  const { t } = useI18n();
  const e = p.equipos[i];
  const item = e.item;
  const n = item?.piezas.length ?? 0;
  const lang = item ? langDe(item.lengua) : undefined;
  const jugando = !quieta && !oculta && puedeMontar(p, i);
  const tFase = p.ahora - e.desde;
  const panelRef = useRef<HTMLDivElement>(null);
  const tiraRef = useRef<HTMLDivElement>(null);
  const piezasRef = useRef(new Map<number, HTMLElement>());
  const rects = useRef(new Map<number, DOMRect>());

  /* ── Los eventos de este equipo: sonidos, chispas, combo, maestra ── */
  const [fx, setFx] = useState<Efectos>({ chispas: 0, combo: 0, maestra: 0, remontada: 0, temblor: 0, nueva: null });
  const visto = useRef(0);
  const notas = useRef<number[]>([]);
  const programar = useCallback((f: () => void, ms: number) => {
    const id = window.setTimeout(() => { notas.current = notas.current.filter(x => x !== id); f(); }, ms);
    notas.current.push(id);
  }, []);
  const callar = useCallback(() => { notas.current.forEach(x => window.clearTimeout(x)); notas.current = []; }, []);
  useEffect(() => callar, [callar]);
  // En pausa, los sonidos y la voz que quedaban se callan
  useEffect(() => { if (quieta) callar(); }, [quieta, callar]);
  useLayoutEffect(() => { if (p.nEvento < visto.current) visto.current = 0; }, [p.nEvento]);
  useEffect(() => {
    const nuevos = p.eventos.filter(ev => ev.equipo === i && ev.n > visto.current);
    if (nuevos.length === 0) return;
    visto.current = nuevos[nuevos.length - 1].n;
    const cambio: Partial<Efectos> = {};
    for (const ev of nuevos) {
      switch (ev.tipo) {
        case 'encaja': case 'mueve': efecto('encaje', (ev.pos ?? 0) * 2); break;
        case 'quita': efecto('pop'); break;
        case 'comprobar':
          // El personaje lee: un golpecito por pieza
          for (let k = 0; k < e.leido.length; k++) programar(() => efecto('tic'), k * LEER_PIEZA);
          break;
        case 'bien': case 'repasada':
          // Cada pieza se enciende con su nota, y la palabra entera
          for (let k = 0; k < n; k++) programar(() => efecto('encaje', 4 + k * 3), k * ARPEGIO);
          programar(() => { efecto(ev.tipo === 'bien' ? 'arpegio' : 'pop'); if (decir && item) decir(item.palabra); }, n * ARPEGIO);
          if (ev.tipo === 'bien') cambio.chispas = ev.n;
          break;
        case 'fallo': efecto('fallo'); cambio.temblor = ev.n; break;
        case 'combo': efecto('punto'); cambio.combo = ev.n; break;
        case 'maestra': efecto('campana'); cambio.maestra = ev.n; break;
        case 'remontada': cambio.remontada = ev.n; break;
        case 'completo': efecto('campana'); break;
        case 'salta': efecto('pop'); break;
        default: break;
      }
    }
    setFx(f => ({ ...f, ...cambio }));
  }, [p.nEvento]); // eslint-disable-line react-hooks/exhaustive-deps
  // Con «Dibujo y voz» o «Solo voz», la palabra se dice una vez al salir (las piezas, nunca antes de acertar)
  const idPalabra = item ? `${item.id}|${e.dados.length}` : '';
  // Una palabra nueva: lo que quedaba por sonar de la anterior, fuera
  useEffect(() => { callar(); }, [idPalabra, callar]);
  useEffect(() => {
    if (!item || oculta || pista === 'dibujo' || !decir) return;
    const id = window.setTimeout(() => decir(item.palabra), 350);
    return () => window.clearTimeout(id);
  }, [idPalabra, oculta]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Arrastrar: cada pieza con su dedo, dentro de la mitad del equipo (varios dedos, varias piezas a la vez) ── */
  const [arrs, setArrs] = useState<ReadonlyMap<number, Arrastre>>(() => new Map());
  const arrRef = useRef(new Map<number, Arrastre>());
  const ponerArr = (id: number, a: Arrastre | null) => {
    const m = new Map(arrRef.current);
    if (a) m.set(id, a); else m.delete(id);
    arrRef.current = m;
    setArrs(m);
  };
  const centrosTira = useCallback((sin: number): { id: number; x: number }[] => {
    const z = panelRef.current;
    if (!z) return [];
    const caja = z.getBoundingClientRect();
    return e.tira.filter(id => id !== sin).map(id => {
      const el = piezasRef.current.get(id);
      const r = el?.getBoundingClientRect();
      return { id, x: r ? puntoEnZona(caja, r.left + r.width / 2, r.top + r.height / 2, girada).x : 0 };
    });
  }, [e.tira, girada]);
  const sobreTira = useCallback((y: number, x: number): boolean => {
    const z = panelRef.current, tr = tiraRef.current;
    if (!z || !tr) return false;
    const caja = z.getBoundingClientRect(), r = tr.getBoundingClientRect();
    const a = puntoEnZona(caja, r.left, r.top, girada), b = puntoEnZona(caja, r.right, r.bottom, girada);
    const [y0, y1] = [Math.min(a.y, b.y), Math.max(a.y, b.y)];
    const [x0, x1] = [Math.min(a.x, b.x), Math.max(a.x, b.x)];
    const alto = y1 - y0;
    return y >= y0 - alto * 0.7 && y <= y1 + alto * 0.7 && x >= x0 - 30 && x <= x1 + 30;
  }, [girada]);
  const huecoEn = useCallback((x: number, sin: number): number => {
    const cs = centrosTira(sin);
    let k = 0;
    while (k < cs.length && cs[k].x < x) k++;
    return Math.max(e.fijas, k);
  }, [centrosTira, e.fijas]);

  const { asas } = useArrastre<number>({
    zona: panelRef, girada, activo: jugando,
    alEmpezar: (id, pt) => {
      const ya = e.tira.indexOf(id);
      if (ya >= 0 && ya < e.fijas) return false;
      ponerArr(id, { id, x0: pt.x, y0: pt.y, dx: 0, dy: 0, movido: false, hueco: null });
      return true;
    },
    alMover: (id, pt) => {
      const a = arrRef.current.get(id);
      if (!a) return;
      const dx = pt.x - a.x0, dy = pt.y - a.y0;
      const movido = a.movido || Math.hypot(dx, dy) > UMBRAL;
      const hueco = movido && pt.dentro && sobreTira(pt.y, pt.x) ? huecoEn(pt.x, id) : null;
      ponerArr(id, { ...a, dx, dy, movido, hueco });
    },
    alSoltar: (id, pt, cancelado) => {
      const a = arrRef.current.get(id);
      ponerArr(id, null);
      if (!a || cancelado) return;
      const enTira = e.tira.includes(id);
      // El vuelo de encaje sale de donde la ha dejado el dedo (el imán la lleva a su sitio)
      const el = piezasRef.current.get(id);
      if (el && a.movido) rects.current.set(id, el.getBoundingClientRect());
      if (!a.movido) {
        on(enTira ? { tipo: 'quitar', equipo: i, pieza: id } : { tipo: 'poner', equipo: i, pieza: id });
        return;
      }
      // Soltada fuera de la mitad del equipo (sobre la tira del otro, por ejemplo): a la mesa, nunca a la tira
      if (pt.dentro && sobreTira(pt.y, pt.x)) on({ tipo: 'poner', equipo: i, pieza: id, en: huecoEn(pt.x, id) });
      else if (enTira) on({ tipo: 'quitar', equipo: i, pieza: id });
    },
  });
  // El hueco del imán: el del último dedo que se mueve sobre la tira
  const conHueco = [...arrs.values()].reverse().find(a => a.movido && a.hueco !== null) ?? null;

  /*
   * ── FLIP: cada pieza vuela desde donde estaba hasta su sitio nuevo (cuando cambia la tira). Con una palabra nueva,
   * solo se mide (los ids de las piezas se repiten de una palabra a otra): ninguna vuela desde la anterior.
   */
  const vuelos = useRef(new Map<number, Animation>());
  const palabraFlip = useRef('');
  useLayoutEffect(() => {
    const nueva = palabraFlip.current !== idPalabra;
    palabraFlip.current = idPalabra;
    const antes = rects.current;
    const ahora = new Map<number, DOMRect>();
    for (const [id, el] of piezasRef.current) {
      if (!el.isConnected) continue;
      // Un vuelo a medias se termina antes de medir: si no, se mediría con su desplazamiento
      vuelos.current.get(id)?.cancel();
      vuelos.current.delete(id);
      const r = el.getBoundingClientRect();
      ahora.set(id, r);
      const v = antes.get(id);
      if (nueva || !v || reducirMov || arrRef.current.has(id) || typeof el.animate !== 'function') continue;
      let dx = v.left - r.left, dy = v.top - r.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) continue;
      if (girada) { dx = -dx; dy = -dy; }
      const an = el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { duration: 220, easing: 'cubic-bezier(.2, 1.3, .5, 1)' });
      vuelos.current.set(id, an);
    }
    rects.current = ahora;
  }, [e.tira, e.mesa, girada, reducirMov, idPalabra]);

  /* ── Lo que se ve ── */
  const brilla = brillaDe(e);
  const ordenK = ordenTeclado(e);
  const cursorId = cursor !== null ? ordenK[cursor] ?? null : null;
  const leyendo = e.fase === 'leer' ? leidas(p, e) : 0;
  const v = e.veredicto;
  const bien = e.fase === 'bien';
  const lit = bien ? Math.min(n, 1 + Math.floor(tFase / ARPEGIO)) : 0;
  const fundida = bien && tFase > n * ARPEGIO;
  const modelo = e.fase === 'modelo';
  const enModelo = modelo ? Math.min(n, Math.floor(tFase / MODELO_PIEZA) + 1) : 0;
  const desmontando = modelo && tFase > n * MODELO_PIEZA + 300;
  const nTira = Math.max(n, e.tira.length) + (conHueco && !e.tira.includes(conHueco.id) ? 1 : 0);
  const largo = Math.max(3, ...(e.mesa.map(x => x.texto.length)));
  const glosas = item && item.clase === 'morfemas' ? glosasDePiezas(item) : [];

  const pieza = (m: PiezaMesa, enTira: boolean, k: number): ReactNode => {
    const arr = arrs.get(m.id);
    const arrastrada = !!arr?.movido;
    const leida = e.fase === 'leer' && enTira && k < leyendo;
    const mala = leida && v && !v.bien && k === v.k;
    const buenaLeida = leida && !mala;
    const fija = enTira && k < e.fijas;
    const encendida = bien && enTira && k < lit;
    // Fundida en valenciano, l + l entre dos piezas se lee con el punt volat: PEL·LÍCULA, nunca PELLÍCULA
    const geminada = fundida && enTira && k > 0 && item?.lengua === 'va' && /l$/i.test(e.mesa[e.tira[k - 1]]?.texto ?? '') && /^l/i.test(m.texto);
    const estilo: CSSProperties = arrastrada && arr ? { transform: `translate(${arr.dx}px, ${arr.dy}px) rotate(0deg)`, zIndex: 30 } : enTira ? {} : { '--giro': `${m.giro}deg` } as CSSProperties;
    const etiqueta = enTira
      ? t('Pieza {texto}, en la tira, en el sitio {n}', { texto: m.texto, n: k + 1 })
      : t('Pieza {texto}, en la mesa', { texto: m.texto });
    return (
      <button
        type="button"
        key={m.id}
        ref={(el: HTMLButtonElement | null) => { if (el) piezasRef.current.set(m.id, el); else piezasRef.current.delete(m.id); }}
        className={[
          'pzl-pieza', enTira ? 'en-tira' : 'en-mesa', arrastrada ? 'cogida' : '', mala ? 'mala jg-tiembla' : '', buenaLeida ? 'leida' : '',
          fija ? 'fija' : '', encendida ? 'encendida' : '', fundida && enTira ? 'fundida' : '', brilla === m.id ? 'brilla' : '',
          cursorId === m.id ? 'cursor' : '', item?.clase === 'morfemas' && bien && enTira ? `parte-${item.partes?.[k] ?? 'raiz'}` : '',
        ].filter(Boolean).join(' ')}
        style={estilo}
        aria-label={etiqueta}
        aria-disabled={!jugando || fija || undefined}
        tabIndex={-1}
        {...asas(m.id, String(m.id))}
        // Con el lector de pantalla (Intro sobre el botón): enganchar o devolver
        onClick={ev => { if (ev.detail === 0 && jugando && !fija) on(enTira ? { tipo: 'quitar', equipo: i, pieza: m.id } : { tipo: 'poner', equipo: i, pieza: m.id }); }}
      >
        <FormaPieza izq={m.izq} der={m.der} />
        <span className="pzl-txt jg-contenido" lang={lang}>{geminada ? '·' : ''}{verTexto(m.texto, letra, item?.lengua ?? 'es')}</span>
        {(fija || buenaLeida) && <span className="pzl-ok" aria-hidden="true"><Check size="70%" strokeWidth={4} /></span>}
        {bien && enTira && glosas[k] && fundida && <span className="pzl-glosa">{glosas[k]}</span>}
      </button>
    );
  };

  // La tira: las piezas puestas, con el hueco del imán donde caerá la que se arrastra
  const enTiraNodos: ReactNode[] = [];
  const tiraVista = modelo && !reducirMov
    ? [] // en el modelado, la tira enseña la palabra montándose (abajo)
    : e.tira;
  tiraVista.forEach((id, k) => {
    if (conHueco?.hueco === k && conHueco.id !== id) enTiraNodos.push(<span key="hueco" className="pzl-iman" aria-hidden="true" />);
    const m = e.mesa[id];
    if (m) enTiraNodos.push(pieza(m, true, k));
  });
  if (conHueco && conHueco.hueco !== null && conHueco.hueco >= tiraVista.length) enTiraNodos.push(<span key="hueco" className="pzl-iman" aria-hidden="true" />);

  const mesaNodos = e.mesa.map(m => (e.tira.includes(m.id) && !(modelo && !reducirMov)
    ? <span key={m.id} className="pzl-sitio" aria-hidden="true" />
    : <span key={m.id} className="pzl-sitio con">{pieza(m, false, -1)}</span>));

  // El modelado: las piezas buenas aparecen una a una en las ranuras y después se van
  const modeloNodos = modelo && item
    ? item.piezas.map((tx, k) => {
      const m = e.mesa.find(x => x.buena === k)!;
      const visible = reducirMov ? !desmontando : k < enModelo && !desmontando;
      return (
        <span key={`mod-${k}`} className={`pzl-pieza en-tira modelo${visible ? ' visible' : ''}`} aria-hidden="true">
          <FormaPieza izq={m.izq} der={m.der} />
          <span className="pzl-txt jg-contenido" lang={lang}>{verTexto(tx, letra, item.lengua)}</span>
        </span>
      );
    })
    : null;

  // Lo que dice debajo de la tira: «Así pone», la regla del fallo o la tarjeta del acierto
  const lenguaItem = item?.lengua ?? 'es';
  const montadoAhora = e.fase === 'leer' || e.fase === 'fallo' ? e.montado : e.tira.map(id => e.mesa[id]?.texto ?? '');
  // Lo que formaría una palabra malsonante no se repite en grande
  const asi = tieneMalsonante(montadoAhora, lenguaItem) ? '' : asiPone(montadoAhora.map(x => verTexto(x, letra, lenguaItem)), lenguaItem);
  const mostrarRegla = item && v && !v.bien && (e.fase === 'fallo' || e.fase === 'modelo' || (e.fase === 'montar' && e.fallos > 0));
  const regla = mostrarRegla ? explicacionDe(item, v, e.montado, e.fallos >= 2) : '';
  // La tarjeta del acierto trampa, solo si la gemela trampa estaba en la mesa (con «Pocas» puede no estar)
  const trampaEnMesa = !!item && e.mesa.some(m => m.gemela >= 0 && item.gemelas[m.gemela]?.grupo === 0 && item.gemelas[m.gemela]?.regla !== 'vocal');
  const trampa = bien && item && e.fallos === 0 && item.trampa && trampaEnMesa ? tarjetaTrampa(item) : null;
  const bloqueo = e.fase === 'fallo' ? Math.max(0, 1 - tFase / bloqueoTras(p.tramo, e.fallos)) : 0;

  // El personaje: quieto mientras se monta, corre mientras lee y al acertar, triste un momento al fallar
  const pose: PosePersonaje = e.fase === 'leer' ? 'carrera'
    : bien && e.vale2 ? (tFase < n * ARPEGIO ? 'quieto' : 'celebra')
    : bien ? (tFase < n * ARPEGIO ? 'quieto' : e.sinHueco ? 'quieto' : 'carrera')
    : e.fase === 'fallo' && tFase < 600 && e.veredicto ? 'triste'
    : e.fase === 'espera' && e.exito ? 'celebra' : 'quieto';
  const conDibujo = !!item?.dibujo && pista !== 'solo-voz';
  const enColor = bien || (e.fase === 'espera' && !!e.exito);
  // El dibujo vuela al marco cuando ha terminado el arpegio (y la palabra se ha dicho), nunca por encima de la tira
  const vuela = bien && !!item && !reducirMov && !e.sinHueco && tFase > n * ARPEGIO + 500;
  const tamTira = Math.max(4, nTira, n + 1);

  return (
    <div
      ref={panelRef}
      className={`pzl-panel e${i}${e.maestra ? ' maestra' : ''}${e.vale2 ? ' doble' : ''}${quieta ? ' quieta' : ''}${p.solo ? ' solo' : ''}`}
      data-fase={e.fase} data-girada={girada || undefined}
      style={{ '--pzl-n': tamTira, '--pzl-l': largo, '--pzl-m': Math.min(4, Math.max(3, Math.ceil(e.mesa.length / 2))) } as CSSProperties}
    >
      <div className="pzl-cab">
        <span className="pzl-equipo">{!p.solo && <MarcaEquipo equipo={i} />}<span className="pzl-nombre">{nombre}</span></span>
        <MarcoMini e={e} partida={p} />
        <span className="pzl-cuenta" role="img" aria-label={t('{n} de {m} piezas en el marco, {e} con estrella', { n: huecosDe(e), m: p.objetivo, e: e.estrellas })}>
          <b>{huecosDe(e)}</b><small>/{p.objetivo}</small>{e.estrellas > 0 && <span className="pzl-est">★{e.estrellas}</span>}
        </span>
      </div>

      <div className="pzl-escena">
        <div className="pzl-arriba">
          <span className={`pzl-pj${bien && tFase > n * ARPEGIO ? ' lleva' : ''}`} aria-hidden="true">
            <Personaje id={personaje} pose={pose} alto="100%" reducir={reducirMov} />
          </span>
          <div className={`pzl-pista${enColor ? ' color' : ''}${conDibujo ? ' dibujo' : ' texto'}${vuela ? ' volando' : ''}`}>
            {!oculta && item && (conDibujo
              ? <img src={rutaDibujo(item.dibujo!)} alt={t('El dibujo de la palabra')} draggable={false} />
              : pista === 'solo-voz' || (!item.definicion && !item.dibujo)
                ? <span className="pzl-oreja" aria-hidden="true">👂</span>
                : <span className="pzl-def jg-contenido" lang={lang}>{item.definicion}</span>)}
            {!oculta && item && conDibujo && item.definicion && p.tramo === 'p56' && <span className="pzl-def bajo jg-contenido" lang={lang}>{item.definicion}</span>}
            {!oculta && item && decir && pista !== 'dibujo' && (
              <Boton alSoltar className="pzl-oir" aria-label={t('Oír la palabra')} title={t('Oír la palabra')} onPulsar={() => decir(item.palabra)}><Volume2 size={20} /></Boton>
            )}
            {fx.chispas > 0 && bien && !reducirMov && <Chispas key={fx.chispas} n={14} alcance={90} />}
            {/* La palabra montada vuela al marco del equipo */}
            {vuela && item && (
              <span key={`vuela-${idPalabra}`} className="pzl-vuela" aria-hidden="true">
                {item.dibujo ? <img src={rutaDibujo(item.dibujo)} alt="" draggable={false} /> : <b>{item.palabra}</b>}
              </span>
            )}
          </div>
          <Boton
            data-foco={i === 0 || undefined}
            className={`pzl-ya${puedeComprobar(p, i) && !quieta ? ' listo' : ''}`}
            disabled={quieta || oculta || !puedeComprobar(p, i)}
            aria-label={t('¡Ya está!')}
            onPulsar={() => on({ tipo: 'comprobar', equipo: i })}
          >
            <span className="pzl-ya-ico" aria-hidden="true">🧩</span>{t('¡Ya está!')}
            <small className="pzl-tecla" aria-hidden="true">{teclas.ya}</small>
          </Boton>
        </div>

        <div className="pzl-montaje">
          <div ref={tiraRef} className={`pzl-tira${e.ranuras ? ' con-ranuras' : ''}${fundida ? ' fundida' : ''}`} aria-label={t('Montaje: {piezas}', { piezas: e.tira.map(id => e.mesa[id]?.texto).join(', ') || t('vacío') })} role="group">
            {e.ranuras && item && (
              <span className="pzl-ranuras" aria-hidden="true">
                {item.piezas.map((_, k) => <span key={k} className={`pzl-ranura${k < e.fijas ? ' fija' : ''}`} />)}
              </span>
            )}
            <span className="pzl-tira-in">
              {modeloNodos ?? enTiraNodos}
              {!modelo && e.tira.length === 0 && !conHueco && !oculta && !e.ranuras && <span className="pzl-tira-vacia">{t('Toca las piezas para montar la palabra')}</span>}
            </span>
            {e.fase === 'leer' && !reducirMov && (
              <span className="pzl-lupa" aria-hidden="true" style={{ '--k': Math.max(0, leyendo - 1), '--c': e.tira.length } as CSSProperties}>▲</span>
            )}
          </div>
          <div className="pzl-asi" aria-live="off">
            {!oculta && item && (e.tira.length > 0 || e.fase === 'leer' || e.fase === 'fallo') && !bien && (
              <span className="pzl-asi-pone"><span className="pzl-asi-t">{t('Así pone:')}</span> <b className="jg-contenido" lang={lang}>{asi || '…'}</b></span>
            )}
            {bien && item && (
              <span className="pzl-asi-pone bien"><b className="jg-contenido" lang={lang}>{verTexto(item.palabra, letra, item.lengua)}</b>{e.fallos === 0 && <span className="pzl-estrella-g">★</span>}</span>
            )}
            {bien && e.sinHueco && <span className="pzl-repasada">{t('Para repasar: esta no suma')}</span>}
          </div>
          {regla && (
            <div className={`pzl-regla${e.fallos >= 2 ? ' con-solucion' : ''}`} lang={lang}>
              {e.fase === 'fallo' && <span className="pzl-reloj" aria-hidden="true" style={{ '--f': bloqueo } as CSSProperties} />}
              <span className="jg-contenido">{regla}</span>
            </div>
          )}
          {trampa && <div className="pzl-regla trampa" lang={lang}><span className="jg-contenido">{trampa}</span></div>}
        </div>

        <div className={`pzl-mesa${e.fase === 'fallo' ? ' bloqueada' : ''}`} role="group" aria-label={t('Mesa de piezas')}>
          {!oculta && mesaNodos}
        </div>

        {e.maestra && fx.maestra > 0 && e.fase === 'montar' && tFase < 2200 && <span className="pzl-cartel oro">{t('¡Pieza maestra!')}</span>}
        {e.vale2 && e.fase === 'montar' && tFase < 2200 && <span className="pzl-cartel">{t('¡Combo! Esta vale doble')}</span>}
        {e.remontada && e.fase === 'montar' && tFase < 2200 && <span className="pzl-cartel azul">{t('Bordes que ayudan')}</span>}
        {e.fase === 'espera' && p.fase === 'desempate' && <span className="pzl-cartel">{e.exito ? t('¡Acertada!') : t('Esperando…')}</span>}
      </div>
      {!oculta && jugando && (
        <p className="pzl-teclas" aria-hidden="true">{teclas.mover} · {teclas.elegir} · {teclas.orden} · {teclas.ya}</p>
      )}
      {/* Con el teclado, lo que hay bajo el cursor, para el lector de pantalla */}
      <span className="sr-only" role="status" aria-live="polite">
        {cursorId !== null && e.mesa[cursorId] ? (e.tira.includes(cursorId)
          ? t('Pieza {texto}, en la tira, en el sitio {n}', { texto: e.mesa[cursorId].texto, n: e.tira.indexOf(cursorId) + 1 })
          : t('Pieza {texto}, en la mesa', { texto: e.mesa[cursorId].texto })) : ''}
      </span>
    </div>
  );
}, mismoPanel);

/**
 * «Saltar palabra»: del docente, en la franja del centro, con el dedo y dos toques (para no saltar una palabra difícil
 * sin querer). Solo mientras el equipo monta, y la palabra nueva llega con la mesa bloqueada lo de un fallo.
 */
export function BotonSaltar({ onSaltar, disabled, equipo }: { onSaltar: () => void; disabled: boolean; equipo: IndiceEquipo }) {
  const { t } = useI18n();
  const [armado, setArmado] = useState(false);
  useEffect(() => {
    if (!armado) return;
    const id = window.setTimeout(() => setArmado(false), 3000);
    return () => window.clearTimeout(id);
  }, [armado]);
  return (
    <Boton
      alSoltar className={`pzl-mini e${equipo}${armado ? ' armada' : ''}`} disabled={disabled}
      aria-label={t('Saltar palabra (sin pieza): {nombre}', { nombre: t(equipo === 0 ? 'Equipo rojo' : 'Equipo azul') })}
      title={armado ? t('Toca otra vez para saltar la palabra') : t('Saltar palabra (sin pieza)')}
      onPulsar={porTeclado => {
        if (!porTeclado && !armado) { setArmado(true); return; }
        setArmado(false);
        onSaltar();
      }}
    >
      <SkipForward size={18} />
    </Boton>
  );
}
