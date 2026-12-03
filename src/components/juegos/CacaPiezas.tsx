/**
 * Las piezas dibujadas de «Caça l'error» (components/juegos/CacaLError.tsx): la torre de bloques con el personaje
 * encima, el pozo de piedra del centro y la portada de código. En Primaria, bloques de madera de colores y un pozo de
 * piedra; en ESO (`.jg-eso`), columnas de cuadraditos con su número y un depósito. Cada dibujo tiene su hueco de
 * imagen (`public/juegos/caca/`, docs/JUEGOS.md): sin él, el de código. Todo es decorativo para el lector de
 * pantalla: lo que pasa lo dicen el marcador y la zona `aria-live` del equipo.
 */
import type { CSSProperties } from 'react';
import { Personaje, type PosePersonaje } from './Personaje';
import { useHueco } from './usoJuego';
import type { IndiceEquipo } from '../../lib/juegos/equipos';

export const HUECO_CACA = (nombre: string): string => `juegos/caca/${nombre}.webp`;

/** Los tonos de los bloques de cada equipo (madera teñida), para que la torre no sea una pared lisa. */
const TONS: readonly [readonly string[], readonly string[]] = [
  ['#ef4444', '#f97316', '#dc2626', '#fb923c', '#b91c1c'],
  ['#3b82f6', '#06b6d4', '#2563eb', '#38bdf8', '#1d4ed8'],
];

/** Un bloque: el dibujo del hueco o, sin él, de código. `fusta`: el prestado. */
export function Bloc({ equip, k, fusta, img }: { equip: IndiceEquipo | 'error'; k: number; fusta?: boolean; img?: string | null }) {
  const color = fusta ? '#b45309' : equip === 'error' ? '#64748b' : TONS[equip][k % 5];
  return (
    <span className={`ce-bloc${fusta ? ' fusta' : ''}`} style={{ '--c': color } as CSSProperties}>
      {img && <img src={img} alt="" draggable={false} />}
    </span>
  );
}

/**
 * La torre: los bloques apilados desde abajo y el personaje en lo alto. Los que se acaban de ganar entran desde arriba
 * (`nous`); los que se acaban de perder ruedan hacia el pozo (`perduts`, hacia `cap`: izquierda o derecha).
 */
export function Torre({ equip, n, nous, perduts, cap, personatge, pose, reduir, eso, alt, fusta }: {
  equip: IndiceEquipo | 'error'; n: number; nous: number; perduts: number; cap: 'esq' | 'dre'; personatge?: string; pose?: PosePersonaje;
  reduir: boolean; eso: boolean; alt: number; fusta?: boolean;
}) {
  const img = useHueco(equip === 'error' ? null : HUECO_CACA(`bloque-${equip === 0 ? 'rojo' : 'azul'}`));
  const fustaImg = useHueco(HUECO_CACA('bloque-fusta'));
  // El alto de cada bloque, para que la torre quepa (con 24 bloques o más, los bloques se hacen más bajos)
  const visibles = Math.max(n + perduts, 8);
  const h = Math.max(6, Math.min(30, (alt * 0.66) / visibles));
  return (
    <div className={`ce-torre e${equip === 'error' ? 'x' : equip}${eso ? ' eso' : ''}`} style={{ '--bh': `${h}px`, '--n': n } as CSSProperties} aria-hidden="true">
      {eso && <span className="ce-torre-num">{n}</span>}
      <div className="ce-pila">
        {Array.from({ length: n }, (_, k) => (
          <span key={k} className={`ce-pis${k >= n - nous && !reduir ? ' nou' : ''}`} style={{ '--d': `${(k - (n - nous)) * 70}ms` } as CSSProperties}>
            <Bloc equip={equip} k={k} img={img} />
          </span>
        ))}
        {fusta && n === 0 && <span className="ce-pis fusta"><Bloc equip={equip} k={0} fusta img={fustaImg} /></span>}
        {personatge && (
          <span className={`ce-pj${pose === 'celebra' ? ' salta' : ''}`}>
            <Personaje id={personatge} pose={pose ?? 'quieto'} alto="var(--ce-pj)" mirando={cap === 'dre' ? 'derecha' : 'izquierda'} reducir={reduir} />
          </span>
        )}
      </div>
      {perduts > 0 && !reduir && (
        <span className={`ce-cauen ${cap}`}>
          {Array.from({ length: Math.min(perduts, 8) }, (_, k) => (
            <span key={k} className="ce-cau" style={{ '--d': `${k * 90}ms` } as CSSProperties}><Bloc equip={equip} k={k} img={img} /></span>
          ))}
        </span>
      )}
    </div>
  );
}

/** El pozo del centro con sus bloques. `nou`: los que acaban de caer; `buidat`: se lo acaban de llevar. */
export function Pou({ n, eso, buidat, reduir }: { n: number; eso: boolean; buidat: boolean; reduir: boolean }) {
  const img = useHueco(HUECO_CACA('pozo'));
  const vis = Math.min(n, 12);
  return (
    <span className={`ce-pou${eso ? ' eso' : ''}${buidat && !reduir ? ' buidat' : ''}`} aria-hidden="true">
      <span className="ce-pou-blocs">
        {Array.from({ length: vis }, (_, k) => <span key={k} className="ce-pou-bloc" style={{ '--k': k } as CSSProperties} />)}
      </span>
      {img ? <img className="ce-pou-img" src={img} alt="" draggable={false} /> : <span className="ce-pou-pedra" />}
      <b className="ce-pou-n">{n}</b>
    </span>
  );
}

/** La portada de código: la lupa sobre dos torres y el pozo, con los dos personajes. */
export function PortadaCaca({ personatges, reduir }: { personatges: readonly [string, string]; reduir: boolean }) {
  return (
    <div className="ce-portada" aria-hidden="true">
      <span className="ce-portada-t t0"><Torre equip={0} n={6} nous={0} perduts={0} cap="dre" personatge={personatges[0]} reduir={reduir} eso={false} alt={220} /></span>
      <span className="ce-portada-pou"><Pou n={5} eso={false} buidat={false} reduir={reduir} /></span>
      <span className="ce-portada-t t1"><Torre equip={1} n={4} nous={0} perduts={0} cap="esq" personatge={personatges[1]} reduir={reduir} eso={false} alt={220} /></span>
      <span className="ce-portada-lupa">🔍</span>
    </div>
  );
}
