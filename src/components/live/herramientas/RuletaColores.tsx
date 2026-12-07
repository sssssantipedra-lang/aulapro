import { useEffect, useRef, useState } from 'react';
import { Plus, Minus, X, Settings2, Eraser, Disc3, Equal, Palette } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import { semillaNueva } from '../../../lib/juegos/azar';
import {
  RULETA_INICIAL, esEstadoRuleta, girarRuleta, geometriaRuleta, probabilidad, anadirSector, quitarSector, cambiarSector,
  sectoresIguales, vaciarCuentaRuleta, COLORES_RULETA, MAX_SECTORES, MIN_SECTORES, MAX_PESO, MAX_ETIQUETA,
  type EstadoRuleta, type Sector,
} from '../../../lib/manipulativos/azarHerramientas';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonPrincipal, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

const R = 100;
const DURACION = 3200;
const sinMovimiento = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
const punto = (a: number, r: number) => {
  const rad = (a * Math.PI) / 180;
  return { x: r * Math.sin(rad), y: -r * Math.cos(rad) };
};
function sectorPath(desde: number, hasta: number): string {
  if (hasta - desde >= 359.99) return `M0 ${-R} A${R} ${R} 0 1 1 0 ${R} A${R} ${R} 0 1 1 0 ${-R} Z`;
  const a = punto(desde, R), b = punto(hasta, R);
  return `M0 0 L${a.x} ${a.y} A${R} ${R} 0 ${hasta - desde > 180 ? 1 : 0} 1 ${b.x} ${b.y} Z`;
}

export default function RuletaColores({ uid, tono }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido<EstadoRuleta>(claveDatos(uid, 'ruletaColores'), RULETA_INICIAL, esEstadoRuleta);
  const [girando, setGirando] = useState(false);
  /** Lo que se enseña mientras gira: la cuenta de antes, para no adelantar el resultado. */
  const [antes, setAntes] = useState<EstadoRuleta | null>(null);
  const [editar, setEditar] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (reloj.current) clearTimeout(reloj.current); }, []);

  const nombreDe = (s: Sector) => s.etiqueta.trim() || t(COLORES_RULETA[s.color].nombre);

  const girar = () => {
    if (girando) return;
    const semilla = semillaNueva();
    setEditar(false);
    if (sinMovimiento()) { setE(x => girarRuleta(x, semilla)); return; }
    setAntes(e);
    setGirando(true);
    setE(x => girarRuleta(x, semilla));
    reloj.current = setTimeout(() => { setGirando(false); setAntes(null); }, DURACION + 100);
  };

  const vista = girando && antes ? antes : e;
  const geo = geometriaRuleta(e.sectores);
  const ultimo = vista.ultimo ? e.sectores.find(s => s.id === vista.ultimo) : null;
  const total = Object.values(vista.cuenta).reduce((a, b) => a + b, 0);

  return (
    <div className="htb htb-ruleta" data-tono={tono}>
      <div className="htb-rul-cuerpo">
        <div className="htb-rul-rueda">
          <svg viewBox="-112 -122 224 236" preserveAspectRatio="xMidYMid meet" role="img"
            aria-label={girando ? t('La ruleta está girando') : ultimo ? t('Ha salido {nombre}', { nombre: nombreDe(ultimo) }) : t('Ruleta de colores')}>
            <g className={girando ? 'htb-rul-gira' : undefined} style={{ transform: `rotate(${e.giro}deg)`, transformOrigin: '0px 0px', transitionDuration: `${DURACION}ms` }}>
              {e.sectores.map((s, i) => {
                const g = geo[i];
                const c = COLORES_RULETA[s.color];
                const medio = punto((g.desde + g.hasta) / 2, R * 0.62);
                return (
                  <g key={s.id}>
                    <path d={sectorPath(g.desde, g.hasta)} fill={c.hex} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
                    {s.etiqueta.trim() && (
                      <text x={medio.x} y={medio.y + 4} textAnchor="middle" fontSize={e.sectores.length > 8 ? 9 : 12} fontWeight={800} fill={c.texto}
                        transform={`rotate(${(g.desde + g.hasta) / 2} ${medio.x} ${medio.y})`}>{s.etiqueta.trim()}</text>
                    )}
                  </g>
                );
              })}
            </g>
            <circle cx={0} cy={0} r={R} fill="none" className="htb-tinta-trazo" strokeWidth={3} strokeOpacity={0.7} />
            <circle cx={0} cy={0} r={9} className="htb-tinta-relleno" />
            <path d={`M-11 ${-R - 16} L11 ${-R - 16} L0 ${-R + 8} Z`} fill="var(--pz-accent, #f472b6)" className="htb-tinta-borde" strokeWidth={2} strokeLinejoin="round" />
          </svg>
        </div>

        <div className="htb-rul-cuenta" aria-live="polite">
          <div className="htb-rul-resultado">
            {girando ? '…' : ultimo
              ? <><span className="htb-muestra" style={{ background: COLORES_RULETA[ultimo.color].hex }} aria-hidden />{t('Ha salido {nombre}', { nombre: nombreDe(ultimo) })}</>
              : t('Toca «Girar la ruleta»')}
          </div>
          <ul className="htb-rul-lista">
            {e.sectores.map(s => {
              const p = probabilidad(e.sectores, s.id);
              const n = vista.cuenta[s.id] ?? 0;
              return (
                <li key={s.id}>
                  <span className="htb-muestra" style={{ background: COLORES_RULETA[s.color].hex }} aria-hidden />
                  <span className="htb-rul-nombre">{nombreDe(s)}</span>
                  <span className="htb-rul-p" title={t('Probabilidad')}>{p.n}/{p.d}</span>
                  <span className="htb-rul-n">{n}</span>
                </li>
              );
            })}
          </ul>
          <div className="htb-nota">{t('Giros: {n}', { n: total })}</div>
        </div>
      </div>

      {editar && (
        <div className="htb-panel" role="region" aria-label={t('Sectores de la ruleta')}>
          <div className="htb-panel-titulo">{t('Sectores de la ruleta')}</div>
          {e.sectores.map((s, i) => (
            <div key={s.id} className="htb-fila htb-rul-editar">
              <button type="button" className="htb-rul-color" style={{ background: COLORES_RULETA[s.color].hex, color: COLORES_RULETA[s.color].texto }}
                onClick={() => setE(x => cambiarSector(x, s.id, { color: (s.color + 1) % COLORES_RULETA.length }))}
                aria-label={t('Cambiar el color del sector {n} ({color})', { n: i + 1, color: t(COLORES_RULETA[s.color].nombre) })}
                title={t('Cambiar el color del sector {n} ({color})', { n: i + 1, color: t(COLORES_RULETA[s.color].nombre) })}>
                <Palette size={16} />
              </button>
              <input value={s.etiqueta} maxLength={MAX_ETIQUETA} onChange={ev => setE(x => cambiarSector(x, s.id, { etiqueta: ev.target.value }))}
                placeholder={t(COLORES_RULETA[s.color].nombre)} aria-label={t('Etiqueta del sector {n}', { n: i + 1 })} className="htb-campo" />
              <BotonIcono pequeno nombre={t('Menos sitio para el sector {n}', { n: i + 1 })} onClick={() => setE(x => cambiarSector(x, s.id, { peso: s.peso - 1 }))} disabled={s.peso <= 1}><Minus size={15} /></BotonIcono>
              <span className="htb-rul-peso" aria-label={t('Tamaño del sector {n}: {p}', { n: i + 1, p: s.peso })}>{s.peso}</span>
              <BotonIcono pequeno nombre={t('Más sitio para el sector {n}', { n: i + 1 })} onClick={() => setE(x => cambiarSector(x, s.id, { peso: s.peso + 1 }))} disabled={s.peso >= MAX_PESO}><Plus size={15} /></BotonIcono>
              <BotonIcono pequeno nombre={t('Quitar el sector {n}', { n: i + 1 })} onClick={() => setE(x => quitarSector(x, s.id))} disabled={e.sectores.length <= MIN_SECTORES}><X size={15} /></BotonIcono>
            </div>
          ))}
          <div className="htb-fila">
            <BotonSuave onClick={() => setE(anadirSector)} disabled={e.sectores.length >= MAX_SECTORES}><Plus size={15} />{t('Añadir un sector')}</BotonSuave>
            <BotonSuave onClick={() => setE(sectoresIguales)}><Equal size={15} />{t('Todos del mismo tamaño')}</BotonSuave>
          </div>
        </div>
      )}

      <div className="htb-fila htb-barra">
        <BotonIcono nombre={editar ? t('Dejar de cambiar los sectores') : t('Cambiar los sectores')} pulsado={editar} onClick={() => setEditar(x => !x)} disabled={girando}><Settings2 size={18} /></BotonIcono>
        <BotonPrincipal onClick={girar} disabled={girando}><Disc3 size={16} />{t('Girar la ruleta')}</BotonPrincipal>
        <BotonIcono nombre={t('Vaciar la cuenta de resultados')} onClick={() => setE(vaciarCuentaRuleta)} disabled={girando || total === 0}><Eraser size={18} /></BotonIcono>
      </div>
    </div>
  );
}
