/**
 * Efectos de Primaria para los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md): chispas que salen de un punto y
 * un sello que cae, con los estilos de `estilos/juegos.css` (`.jg-chispas`, `.jg-sello`). Decorativos: el lector de
 * pantalla no los oye (lo que pasa lo dice la zona `aria-live` del equipo). Con «reducir movimiento», las chispas no
 * salen y el sello aparece quieto. Para que se repitan, se montan con otra `key`.
 */
import type { CSSProperties, ReactNode } from 'react';

/** Un puñado de chispas en `x` e `y` (en % de su contenedor, que tiene que tener `position`). Repartidas en círculo. */
export function Chispas({ x = 50, y = 50, n = 12, colores = ['#fde047', '#f97316', '#22c55e', '#38bdf8'], alcance = 70 }: {
  x?: number; y?: number; n?: number; colores?: readonly string[]; alcance?: number;
}) {
  return (
    <span className="jg-chispas" style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties} aria-hidden="true">
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        const r = alcance * (0.6 + 0.4 * ((k * 7) % 5) / 4);
        return (
          <span
            key={k} className="jg-chispa"
            style={{ '--dx': `${Math.round(Math.cos(a) * r)}px`, '--dy': `${Math.round(Math.sin(a) * r)}px`, '--c': colores[k % colores.length], animationDelay: `${(k % 3) * 30}ms` } as CSSProperties}
          />
        );
      })}
    </span>
  );
}

/** Un sello que cae («¡Bien!», «¡Aguda!»), del color que se le dé. */
export function Sello({ children, color = '#15803d', className }: { children: ReactNode; color?: string; className?: string }) {
  return <span className={`jg-sello${className ? ` ${className}` : ''}`} style={{ color }}>{children}</span>;
}
