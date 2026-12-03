/**
 * «Frases», el ESO de «Saltasílabas» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 3): la escena de un equipo cuando le
 * toca una frase. Las piedras son las palabras, **sin tildes**, en filas como se lee un texto, cada fila sobre dos
 * líneas finas de río (ESO, sobrio); el personaje cruza solo, de palabra en palabra, y el equipo pone o quita la
 * **plumita** en las que cree que llevan tilde (`pointerdown`: cada palabra es un botón con su texto) mientras el
 * personaje no haya pisado la de antes. Al pisar cada palabra: con plumita y con tilde, la tilde cae dorada en su vocal;
 * con plumita y sin tilde, la plumita sale volando; sin plumita y con tilde, tropieza y la tilde sale en rojo. Frase
 * perfecta, a la orilla; si no, al agua desde la última palabra y la explicación: la frase bien escrita en dorado y la
 * regla de la primera palabra mal.
 *
 * Dónde está cada palabra lo mide la propia escena (las filas salen del ancho del panel), y el personaje se coloca
 * entre esas medidas con `figuraDe` (en «piedras», como en las palabras). Con «reducir movimiento», sin arcos ni plumas
 * que vuelan: el personaje aparece en cada palabra.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Feather } from 'lucide-react';
import { useI18n } from '../../i18n';
import { fijada, type AccionSalta, type EquipoSalta, type Figura, type IndiceEquipo, type ItemSalta } from '../../lib/juegos/saltasilabas';
import type { PalabraFrase } from '../../lib/juegos/tildeFrase';
import { Boton } from './Boton';
import { MarcaEquipo } from './DosEquipos';
import { Personaje } from './Personaje';

/** La palabra con su tilde en la vocal, destacada (dorada o, si faltaba, en rojo). */
export function PalabraConTilde({ w, clase = 'ss-t-oro' }: { w: PalabraFrase; clase?: string }) {
  if (!w.tilde) return <>{w.texto}</>;
  return <>{w.texto.slice(0, w.vocal)}<b className={clase}>{w.texto[w.vocal]}</b>{w.texto.slice(w.vocal + 1)}</>;
}

/** La frase bien escrita, con las palabras que llevan tilde en negrita y subrayadas (nunca solo el color). */
export function FraseOro({ item, mal = [] }: { item: ItemSalta; mal?: readonly number[] }) {
  return (
    <span className="ss-frase-oro jg-contenido" lang="es">
      {item.frase!.palabras.map((w, k) => (
        <span key={k} className={`${w.tilde ? 'con' : ''}${mal.includes(k) ? ' mal' : ''}`}>
          {k > 0 && ' '}{w.tilde ? <b><PalabraConTilde w={w} clase="" /></b> : w.texto}
        </span>
      ))}
    </span>
  );
}

interface Ancla { x: number; y: number }

export function EscenaFrase({ equipo: i, e, item, figura, personaje, reducirMov, jugando, oculta, cursor, on }: {
  equipo: IndiceEquipo; e: EquipoSalta; item: ItemSalta; figura: Figura; personaje: string; reducirMov: boolean;
  jugando: boolean; oculta: boolean; cursor: number | null; on: (a: AccionSalta) => void;
}) {
  const { t } = useI18n();
  const palabras = item.frase!.palabras;
  const n = palabras.length;
  const escena = useRef<HTMLDivElement>(null);
  const [anclas, setAnclas] = useState<{ id: string; salida: Ancla; piedras: Ancla[]; llegada: Ancla; fila: number } | null>(null);

  // Dónde ha quedado cada palabra (y las orillas), medido en la escena; otra vez si el panel cambia de tamaño
  useLayoutEffect(() => {
    const el = escena.current;
    if (!el) return;
    const medir = () => {
      const caja = el.getBoundingClientRect();
      const dentro = (r: DOMRect): Ancla => ({ x: r.left - caja.left + r.width / 2, y: r.top - caja.top });
      const piedras = [...el.querySelectorAll<HTMLElement>('[data-palabra]')].map(p => dentro(p.getBoundingClientRect()));
      const meta = el.querySelector<HTMLElement>('.ss-frase-meta');
      if (piedras.length === 0 || !meta) return;
      const r0 = el.querySelector<HTMLElement>('[data-palabra]')!.getBoundingClientRect();
      const fila = r0.height;
      setAnclas({
        id: item.id, piedras,
        salida: { x: Math.max(fila * 0.4, r0.left - caja.left - fila * 0.55), y: piedras[0].y },
        llegada: dentro(meta.getBoundingClientRect()), fila,
      });
    };
    medir();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [item.id]);

  // El personaje: entre la palabra de antes y la siguiente, con su arco (en alturas de fila)
  let pj: CSSProperties | null = null;
  if (anclas && anclas.id === item.id) {
    const ancla = (k: number): Ancla => (k <= -1 ? anclas.salida : k >= n ? anclas.llegada : anclas.piedras[k]);
    const a = Math.floor(figura.x), f = figura.x - a;
    const A = ancla(a), B = ancla(a + 1);
    const x = A.x + (B.x - A.x) * f;
    const y = A.y + (B.y - A.y) * f - figura.alto * anclas.fila * 0.9 + (figura.agua ? anclas.fila * 0.55 : 0);
    pj = { left: `${x}px`, top: `${y}px`, '--giro': `${figura.giro}deg` } as CSSProperties;
  }

  const enCarrera = e.fase === 'previa' || e.fase === 'carrera';
  const final = e.fase === 'bien' || e.fase === 'explica' || e.fase === 'cae' || e.fase === 'vuelo' || e.fase === 'espera';
  const malas = final ? palabras.flatMap((w, k) => (w.tilde !== e.plumas.includes(k) ? [k] : [])) : [];

  return (
    <div ref={escena} className="ss-frase-escena" data-n={n}>
      <div className="ss-frase-filas">
        {palabras.map((w, j) => {
          const puesta = e.plumas.includes(j);
          // Al pisarla (o al acabar) se sabe cómo era: con la tilde en dorado, la plumita que vuela o la que faltaba
          const pisada = e.fase === 'carrera' ? j < e.pisadas : final;
          const oro = pisada && w.tilde && puesta;
          const resbala = pisada && !w.tilde && puesta;
          const tropieza = pisada && w.tilde && !puesta;
          const bloqueada = e.fase === 'carrera' && fijada(e, j);
          const conCursor = cursor === j && enCarrera;
          return (
            <Boton
              key={`${item.id}-${j}`} data-palabra={j}
              className={`ss-palabra${puesta ? ' pluma' : ''}${oro ? ' oro' : ''}${resbala ? ' resbala' : ''}${tropieza ? ' tropieza' : ''}${bloqueada ? ' fijada' : ''}${pisada ? ' pisada' : ''}${conCursor ? ' cursor' : ''}`}
              aria-label={t('Palabra {n}: {p}', { n: j + 1, p: oculta ? '…' : w.sinTilde })} aria-pressed={puesta}
              disabled={!jugando || !enCarrera || bloqueada}
              onPulsar={() => on({ tipo: 'marcar', equipo: i, piedra: j })}
            >
              {puesta && !resbala && (
                <span className="ss-pluma" aria-hidden="true"><Feather size={16} /><MarcaEquipo equipo={i} /></span>
              )}
              {resbala && !reducirMov && <span className="ss-pluma vuela" aria-hidden="true"><Feather size={16} /></span>}
              <span className="ss-palabra-t jg-contenido" lang="es">
                {oculta ? '' : oro ? <PalabraConTilde w={w} /> : tropieza ? <PalabraConTilde w={w} clase="ss-t-falta" /> : w.sinTilde}
              </span>
              {(resbala || tropieza) && <span className="ss-x" aria-hidden="true">✕</span>}
            </Boton>
          );
        })}
        <span className={`ss-frase-meta${e.fase === 'bien' || (e.fase === 'espera' && e.exito) ? ' llega' : ''}`} aria-hidden="true">🏁</span>
      </div>
      {pj && (
        <span className={`ss-pj ss-pj-frase${figura.agua ? ' agua' : ''}`} style={pj} aria-hidden="true">
          <span className="ss-pj-giro"><Personaje id={personaje} pose={figura.pose} alto="var(--ss-pj-frase)" reducir={reducirMov} /></span>
          {figura.agua && !reducirMov && <span className="ss-frase-ola" />}
        </span>
      )}
      {/* Para el lector de pantalla, las palabras mal, al final */}
      {malas.length > 0 && e.fase === 'explica' && <span className="sr-only">{malas.map(k => palabras[k].texto).join(', ')}</span>}
    </div>
  );
}
