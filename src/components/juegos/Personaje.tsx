/**
 * Un personaje de los juegos para la clase (30-11-2026), animado a partir de sus tiras (`lib/juegos/personajes.ts`).
 * La tira va dentro de una ventana del tamaño de un fotograma y se desplaza a saltos con `steps()` de CSS: sin
 * JavaScript por fotograma, así que una rejilla con muchos personajes moviéndose no cuesta.
 *
 * Poses:
 * - `quieto`, `carrera` (en bucle) y `accion` (una vez, y se queda en el último fotograma).
 * - `celebra`: la acción repetida con una pausa o, si no tiene (o es de un solo fotograma), saltitos de alegría (de
 *   código, sobre el quieto). Para repetirla no se vuelve a montar la imagen (dejaba un instante en blanco mientras se
 *   decodificaba): se alterna entre dos animaciones iguales, `pj-tira` y `pj-tira-otra`, y el navegador la reinicia.
 * - `triste`: el fotograma quieto, encogido, inclinado y apagado; hecho por código, sin dibujo nuevo.
 * Con «reducir movimiento», siempre el fotograma quieto (la tristeza, que no se mueve, se conserva).
 *
 * `alto` es el alto del fotograma (número en px o medida de CSS); el ancho sale de la proporción del personaje. El
 * borde de abajo del elemento es la línea de los pies: se coloca sobre el suelo sin calcular nada. Todos miran a la
 * derecha; `mirando="izquierda"` los voltea. `--pj-max-w` (CSS, opcional) limita el ancho: los personajes anchos (el
 * dragón, el grifo) bajan de alto para caber en una tarjeta en vez de salirse por los lados.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { celebraConAccion, personajePorId, precargarPersonaje, rutaAnimacion, type AnimacionPersonaje } from '../../lib/juegos/personajes';
import { ELECCION_DE_PARTIDA } from '../../lib/juegos/eleccion';

export type PosePersonaje = 'quieto' | 'carrera' | 'accion' | 'celebra' | 'triste';

/** La pausa entre una acción y la siguiente al celebrar. */
const PAUSA_CELEBRA = 700;

export function Personaje({ id, pose = 'quieto', alto, mirando = 'derecha', reducir, desfase = 0, className }: {
  id: string;
  pose?: PosePersonaje;
  alto: number | string;
  mirando?: 'derecha' | 'izquierda';
  /** «Reducir movimiento»: por defecto, el del sistema. */
  reducir?: boolean;
  /** Segundos de adelanto de la animación, para que una rejilla de personajes no corra al compás. */
  desfase?: number;
  className?: string;
}) {
  const p = personajePorId(id) ?? personajePorId(ELECCION_DE_PARTIDA[0])!;
  const sistema = useReducedMotion();
  const quieto = reducir ?? !!sistema;
  const conAccion = pose === 'accion' || pose === 'celebra';
  useEffect(() => { precargarPersonaje(p.id, conAccion); }, [p.id, conAccion]);

  let anim: AnimacionPersonaje = 'quieto';
  if (!quieto) {
    if (pose === 'carrera') anim = 'carrera';
    else if (pose === 'accion') anim = p.accion ? 'accion' : 'quieto';
    else if (pose === 'celebra') anim = celebraConAccion(p) ? 'accion' : 'quieto';
  }
  const a = p[anim] ?? p.quieto;
  const n = a.fotogramas;
  const dur = n / a.fps;
  const repite = anim === 'accion' && pose === 'celebra';
  const salta = !quieto && pose === 'celebra' && !celebraConAccion(p);

  // Al celebrar con la acción: la acción, una pausa en su último fotograma y otra vez
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    if (!repite) return;
    const id = window.setInterval(() => setVuelta(v => v + 1), Math.round(dur * 1000) + PAUSA_CELEBRA);
    return () => window.clearInterval(id);
  }, [repite, dur]);

  const estiloTira: CSSProperties & Record<string, string> = { width: `${n * 100}%` } as CSSProperties & Record<string, string>;
  if (n > 1) {
    estiloTira['--pj-fin'] = `${(-(n - 1) / n) * 100}%`;
    estiloTira.animation = anim === 'accion'
      ? `${vuelta % 2 ? 'pj-tira-otra' : 'pj-tira'} ${dur}s steps(${n}, jump-none) both`
      : `pj-tira ${dur}s steps(${n}, jump-none) ${-desfase}s infinite`;
  }

  return (
    <span
      className={`pj${className ? ` ${className}` : ''}`}
      style={{ '--pj-h': typeof alto === 'number' ? `${alto}px` : alto, '--pj-ar': `${p.ancho} / ${p.alto}`, '--pj-hw': String(p.alto / p.ancho), '--pj-pies': String((p.alto - p.pies) / p.alto) } as CSSProperties}
      data-personaje={p.id} data-pose={quieto && pose !== 'triste' ? 'quieto' : pose}
      aria-hidden="true"
    >
      <span className={`pj-giro${mirando === 'izquierda' ? ' izq' : ''}`}>
        <span className={`pj-cuerpo${pose === 'triste' ? ' triste' : ''}${salta ? ' salta' : ''}`}>
          <span className="pj-ventana">
            <img key={anim} className="pj-tira" src={rutaAnimacion(p.id, anim)} alt="" draggable={false} style={estiloTira} />
          </span>
        </span>
      </span>
    </span>
  );
}
