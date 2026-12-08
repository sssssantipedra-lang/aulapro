/**
 * «Colores de las regletas» (8-12-2026): se elige un número y después su color. Cambia todas las regletas de ese
 * número, las que ya están en la pizarra y las que se pongan. La lógica y lo guardado, en
 * `lib/manipulativos/coloresRegleta.ts`.
 */

import { useState } from 'react';
import type { Pieza, PropsDibujo } from '../../../lib/manipulativos/tipos';
import { datosRegleta, textoSobre } from '../../../lib/manipulativos/numeros';
import {
  MUESTRAS_REGLETA, ponerColorDe, ponerColoresRegleta, sonLosDeSiempre, useColoresRegleta,
} from '../../../lib/manipulativos/coloresRegleta';
import { COLORES_REGLETA } from '../../../lib/manipulativos/numeros';

export function ColoresRegletas({ t, piezas }: { t: PropsDibujo['t']; piezas: readonly Pieza[] }) {
  const colores = useColoresRegleta();
  const [n, setN] = useState(() => datosRegleta(piezas[0]?.datos).n);
  const actual = colores[n];
  return (
    <div className="mp-reg" role="group" aria-label={t('Colores de las regletas')}>
      <p className="mp-reg-tit">{t('Elige un número y después su color')}</p>
      <div className="mp-reg-nums">
        {Array.from({ length: 10 }, (_, k) => {
          const v = k + 1;
          const etiqueta = t('Regletas de {n}', { n: v });
          return (
            <button
              key={v} type="button" className="mp-reg-num" aria-pressed={v === n} aria-label={etiqueta} title={etiqueta}
              style={{ background: colores[v], color: textoSobre(colores[v]) }} onClick={() => setN(v)}
            >{v}</button>
          );
        })}
      </div>
      <div className="mp-reg-muestras" role="group" aria-label={t('Color de las regletas de {n}', { n })}>
        {MUESTRAS_REGLETA.map(c => {
          const etiqueta = c === COLORES_REGLETA[n] ? t('El de siempre') : c;
          return (
            <button
              key={c} type="button" className="mp-color mp-reg-muestra" aria-pressed={c === actual} aria-label={etiqueta}
              title={etiqueta} style={{ background: c }} onClick={() => ponerColorDe(n, c)}
            />
          );
        })}
        <label className="mp-reg-otro" title={t('Otro color')}>
          <input type="color" value={actual.toLowerCase()} aria-label={t('Otro color')} onChange={e => ponerColorDe(n, e.target.value)} />
        </label>
      </div>
      <button
        type="button" className="mp-reg-siempre" disabled={sonLosDeSiempre(colores)}
        onClick={() => ponerColoresRegleta(COLORES_REGLETA)}
      >{t('Volver a los colores de siempre')}</button>
    </div>
  );
}
