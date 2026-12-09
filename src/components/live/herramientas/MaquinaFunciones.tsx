import { useEffect, useRef, useState } from 'react';
import { Plus, X, Eye, EyeOff, ArrowRight, Eraser, Settings2 } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import { CampoNumero } from '../../ui/CampoNumero';
import {
  aplicarPasos, leerNumero, escribirNumero, reglaEnFormula, reglaEnPasos, esPaso, escribirDecimal,
  OPERACIONES, SIGNO, MAX_PASOS, MAX_N, type Paso, type Frac, type OperacionPaso, type Resultado,
} from '../../../lib/manipulativos/funciones';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonPrincipal, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

interface EstadoMaquina { pasos: Paso[]; oculta: boolean; entradas: Frac[] }
const MAX_FILAS = 12;
const INICIAL: EstadoMaquina = { pasos: [{ op: 'mul', n: 2 }, { op: 'sum', n: 1 }], oculta: false, entradas: [] };

const esFrac = (x: unknown): x is Frac => !!x && typeof x === 'object' && Number.isSafeInteger((x as Frac).n)
  && Number.isSafeInteger((x as Frac).d) && (x as Frac).d > 0;
function esEstadoMaquina(x: unknown): x is EstadoMaquina {
  if (!x || typeof x !== 'object') return false;
  const e = x as EstadoMaquina;
  return Array.isArray(e.pasos) && e.pasos.length <= MAX_PASOS && e.pasos.every(esPaso) && typeof e.oculta === 'boolean'
    && Array.isArray(e.entradas) && e.entradas.length <= MAX_FILAS && e.entradas.every(esFrac);
}

const NOMBRE_OP: Record<OperacionPaso, string> = {
  mul: 'Multiplicar por', div: 'Dividir entre', sum: 'Sumar', res: 'Restar', cuad: 'Elevar al cuadrado',
};

const sinMovimiento = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

export default function MaquinaFunciones({ uid, tono }: PropsHerramienta) {
  const { t, lang } = useI18n();
  const [e, setE] = usePersistido<EstadoMaquina>(claveDatos(uid, 'maquina'), INICIAL, esEstadoMaquina);
  const [texto, setTexto] = useState('');
  const [editar, setEditar] = useState(false);
  const [aviso, setAviso] = useState('');
  /** La animación: qué número va por la máquina y por qué paso (−1 entrando, `pasos.length` saliendo). */
  const [viaje, setViaje] = useState<{ entrada: Frac; paso: number; intermedios: Resultado[] } | null>(null);
  const relojes = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => relojes.current.forEach(clearTimeout), []);

  const escribir = (r: Resultado) => {
    if (!r.ok) return r.motivo === 'dividir_cero' ? t('No se puede dividir entre 0') : t('Sale un número demasiado grande');
    const { texto: tx, aproximado } = escribirNumero(r.valor, lang);
    return aproximado ? `≈ ${tx}` : tx;
  };

  const meter = () => {
    const x = leerNumero(texto);
    if (!x) { setAviso(t('Escribe un número, por ejemplo 4 o 2,5')); return; }
    setAviso('');
    relojes.current.forEach(clearTimeout);
    relojes.current = [];
    const { intermedios } = aplicarPasos(x, e.pasos);
    const guardar = () => {
      setE(s => ({ ...s, entradas: [x, ...s.entradas].slice(0, MAX_FILAS) }));
      setViaje(null);
    };
    setTexto('');
    if (sinMovimiento() || e.pasos.length === 0) { guardar(); return; }
    setViaje({ entrada: x, paso: -1, intermedios });
    const tramo = 520;
    for (let i = 0; i <= e.pasos.length; i++) {
      relojes.current.push(setTimeout(() => setViaje(v => v && { ...v, paso: i }), tramo * (i + 1)));
    }
    relojes.current.push(setTimeout(guardar, tramo * (e.pasos.length + 2)));
  };

  const cambiarPaso = (i: number, p: Partial<Paso>) =>
    setE(s => ({ ...s, pasos: s.pasos.map((x, j) => j === i ? { ...x, ...p } : x) }));

  const formula = reglaEnFormula(e.pasos, lang);
  const ultimo = e.entradas[0];
  const salidaUltima = ultimo && !viaje ? aplicarPasos(ultimo, e.pasos).final : null;

  return (
    <div className="htb htb-maquina" data-tono={tono}>
      <div className="htb-maq-cinta" aria-live="polite">
        <div className={`htb-maq-caja htb-maq-entra${viaje && viaje.paso === -1 ? ' htb-activo' : ''}`}>
          <span className="htb-maq-rot">{t('Entra')}</span>
          <span className="htb-maq-num">{viaje ? escribirNumero(viaje.entrada, lang).texto : ultimo ? escribirNumero(ultimo, lang).texto : '?'}</span>
        </div>
        {e.pasos.map((p, i) => (
          <div key={i} className="htb-maq-tramo">
            <ArrowRight size={18} aria-hidden className="htb-maq-flecha" />
            <div className={`htb-maq-paso${viaje && viaje.paso === i ? ' htb-activo' : ''}`}>
              <span className="htb-maq-op">{e.oculta ? '?' : p.op === 'cuad' ? 'x²' : `${SIGNO[p.op]} ${escribirDecimal(p.n, lang)}`}</span>
              {viaje && viaje.paso >= i && !e.oculta && <span className="htb-maq-medio">{escribir(viaje.intermedios[i])}</span>}
            </div>
          </div>
        ))}
        <ArrowRight size={18} aria-hidden className="htb-maq-flecha" />
        <div className={`htb-maq-caja htb-maq-sale${viaje && viaje.paso === e.pasos.length ? ' htb-activo' : ''}`}>
          <span className="htb-maq-rot">{t('Sale')}</span>
          <span className="htb-maq-num">
            {viaje
              ? (viaje.paso >= e.pasos.length ? escribir(viaje.intermedios[viaje.intermedios.length - 1] ?? { ok: true, valor: viaje.entrada, numero: 0 }) : '…')
              : salidaUltima ? escribir(salidaUltima) : '?'}
          </span>
        </div>
      </div>

      <div className="htb-maq-regla">
        {e.oculta
          ? <span>{t('Regla oculta: ¿la adivinas?')}</span>
          : <span>{t('Regla: {pasos}', { pasos: e.pasos.length ? reglaEnPasos(e.pasos, lang) : t('sin pasos') })}{formula && <> · <b>y = {formula}</b></>}</span>}
      </div>

      <div className="htb-fila htb-maq-meter">
        <input
          value={texto}
          onChange={ev => setTexto(ev.target.value.slice(0, 16))}
          onKeyDown={ev => { if (ev.key === 'Enter') meter(); }}
          inputMode="decimal"
          placeholder="4"
          aria-label={t('Número que entra en la máquina')}
          className="htb-campo htb-campo-num"
        />
        <BotonPrincipal onClick={meter} disabled={!!viaje}><ArrowRight size={16} />{t('Meter el número')}</BotonPrincipal>
        {aviso && <span className="htb-error" role="status">{aviso}</span>}
      </div>

      <div className="htb-maq-tabla-caja">
        {e.entradas.length > 0 ? (
          <table className="htb-tabla">
            <thead><tr><th scope="col">{t('Entra')}</th><th scope="col">{t('Sale')}</th></tr></thead>
            <tbody>
              {e.entradas.map((x, i) => (
                <tr key={i}><td>{escribirNumero(x, lang).texto}</td><td>{escribir(aplicarPasos(x, e.pasos).final)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : <div className="htb-nota">{t('Mete números y la tabla irá apuntando lo que entra y lo que sale')}</div>}
      </div>

      {editar && (
        <div className="htb-panel htb-maq-editor" role="region" aria-label={t('Pasos de la regla')}>
          <div className="htb-panel-titulo">{t('Pasos de la regla')}</div>
          {e.pasos.map((p, i) => (
            <div key={i} className="htb-fila">
              <span className="htb-etiqueta">{t('Paso {n}', { n: i + 1 })}</span>
              <select value={p.op} onChange={ev => cambiarPaso(i, { op: ev.target.value as OperacionPaso, n: ev.target.value === 'div' || ev.target.value === 'mul' ? Math.max(1, p.n) : p.n })}
                aria-label={t('Operación del paso {n}', { n: i + 1 })} className="htb-campo">
                {OPERACIONES.map(o => <option key={o} value={o}>{t(NOMBRE_OP[o])}</option>)}
              </select>
              {p.op !== 'cuad' && (
                <CampoNumero value={p.n} onChange={n => cambiarPaso(i, { n })} min={p.op === 'mul' || p.op === 'div' ? 1 : 0} max={MAX_N}
                  aria-label={t('Número del paso {n}', { n: i + 1 })} className="htb-campo htb-campo-corto" />
              )}
              <BotonIcono pequeno nombre={t('Quitar el paso {n}', { n: i + 1 })} onClick={() => setE(s => ({ ...s, pasos: s.pasos.filter((_, j) => j !== i) }))}><X size={16} /></BotonIcono>
            </div>
          ))}
          <div className="htb-fila">
            <BotonSuave onClick={() => setE(s => ({ ...s, pasos: [...s.pasos, { op: 'sum', n: 1 }] }))} disabled={e.pasos.length >= MAX_PASOS}><Plus size={15} />{t('Añadir un paso')}</BotonSuave>
          </div>
        </div>
      )}

      <div className="htb-fila htb-barra">
        <BotonIcono nombre={editar ? t('Dejar de cambiar la regla') : t('Cambiar la regla')} pulsado={editar} onClick={() => setEditar(x => !x)}><Settings2 size={18} /></BotonIcono>
        <BotonSuave onClick={() => setE(s => ({ ...s, oculta: !s.oculta }))} pulsado={e.oculta}>
          {e.oculta ? <Eye size={15} /> : <EyeOff size={15} />}{e.oculta ? t('Mostrar la regla') : t('Ocultar la regla')}
        </BotonSuave>
        <BotonIcono nombre={t('Borrar la tabla de entradas y salidas')} onClick={() => setE(s => ({ ...s, entradas: [] }))} disabled={e.entradas.length === 0}><Eraser size={18} /></BotonIcono>
      </div>
    </div>
  );
}
