/**
 * La cuenta atrás de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md): 3, 2, 1, ¡ya!, a pantalla completa
 * encima de la partida, sin el contenido a la vista (cada juego lo esconde mientras se ve esta capa). Cara a cara,
 * dos veces, una girada para el equipo de arriba. Cada paso dura `paso` ms (800, como siempre) y al acabar llama a
 * `onFin`; `onPaso` suena cada número (el «tic»). Con «reducir movimiento», el número aparece sin saltar (CSS).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import type { Vista } from '../../lib/juegos/vista';

export const PASO_CUENTA = 800;

export function CuentaAtras({ vista, onFin, onPaso, desde = 3, paso = PASO_CUENTA }: {
  vista: Vista;
  onFin: () => void;
  /** Cada número que pasa (para sonar): recibe el que se va a enseñar (0 es «¡Ya!»). */
  onPaso?: (n: number) => void;
  desde?: number;
  paso?: number;
}) {
  const { t } = useI18n();
  const [n, setN] = useState(desde);
  const fin = useRef(onFin);
  const sonar = useRef(onPaso);
  useLayoutEffect(() => { fin.current = onFin; sonar.current = onPaso; }, [onFin, onPaso]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (n > 0) { setN(n - 1); sonar.current?.(n - 1); } else fin.current();
    }, paso);
    return () => window.clearTimeout(id);
  }, [n, paso]);
  const texto = n > 0 ? String(n) : t('¡Ya!');
  return (
    <div className="cu-cuenta" aria-live="assertive">
      {/* Cara a cara, también derecha para el equipo de arriba, que lee desde el otro lado */}
      {vista === 'cara' && <span key={`a${n}`} className="cu-cuenta-n girada" aria-hidden="true">{texto}</span>}
      <span key={n} className="cu-cuenta-n">{texto}</span>
    </div>
  );
}
