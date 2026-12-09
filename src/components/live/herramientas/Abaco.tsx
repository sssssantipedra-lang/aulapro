/**
 * «Ábaco» de «Pizarra y herramientas» (7-12-2026, manipulativos, grupo A): un ábaco vertical de posición de 3 a 6
 * varillas. Tocar la varilla (o «+») añade una cuenta y «−» la quita; con diez cuentas en una varilla sale «Llevar»,
 * que las cambia por una de la siguiente, y «Cambiar 1 por 10» hace lo contrario. El número que forma se ve o se
 * oculta. La lógica es de `lib/manipulativos/abaco.ts`.
 */
import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Minus, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  ESTADO_INICIAL_ABACO, INICIALES, LIMITE_CUENTAS, MAX_CUENTAS, MAX_VARILLAS, MIN_VARILLAS, NOMBRES,
  anadirCuenta, conVarillas, desagrupar, esEstadoAbaco, llevar, puedeDesagrupar, puedeLlevar, quitarCuenta, valor,
  type EstadoAbaco,
} from '../../../lib/manipulativos/abaco';
import type { PropsHerramienta } from './tipos';
import { BarraA, BotonA } from './partesA';
import '../../../estilos/herramientasA.css';

/** Un color por posición, de las unidades a las centenas de millar. */
const COLORES = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];

export default function Abaco({ uid }: PropsHerramienta) {
  const { t, lang } = useI18n();
  const [e, setE] = usePersistido<EstadoAbaco>(claveDatos(uid, 'abaco'), ESTADO_INICIAL_ABACO, esEstadoAbaco);
  const n = e.cuentas.length;
  const cambiar = (f: (c: readonly number[]) => number[]) => setE(x => ({ ...x, cuentas: f(x.cuentas) }));
  const numero = valor(e.cuentas).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'ca' ? 'ca-ES' : 'es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
  // De izquierda a derecha, de la posición de más valor a las unidades
  const orden = Array.from({ length: n }, (_, j) => n - 1 - j);

  return (
    <div className="hta-raiz">
      <div className="hta-cifra" aria-live="polite" style={{ minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', containerType: 'inline-size' } as CSSProperties}>
        {e.verNumero ? (
          <span style={{ fontSize: 'clamp(26px, 9cqw, 64px)' }}>{numero}</span>
        ) : (
          <BotonA titulo={t('¿Qué número es?')} texto={t('¿Qué número es?')} principal onClick={() => setE(x => ({ ...x, verNumero: true }))} />
        )}
      </div>
      <div className="hta-lienzo">
        <div className="hta-abaco">
          {orden.map(i => {
            const k = e.cuentas[i];
            const nombre = t(NOMBRES[i]);
            return (
              <div key={i} className="hta-varilla">
                <div className="hta-varilla-tit" style={{ color: COLORES[i] }} title={nombre}>{t(INICIALES[i])}</div>
                <button
                  type="button"
                  className="hta-varilla-palo"
                  aria-label={t('Añadir una cuenta a las {posicion} (hay {n})', { posicion: nombre.toLowerCase(), n: k })}
                  title={nombre}
                  disabled={k >= MAX_CUENTAS}
                  onClick={() => cambiar(c => anadirCuenta(c, i))}
                >
                  {Array.from({ length: k }, (_, j) => (
                    <span key={j} className={`hta-cuenta${j >= LIMITE_CUENTAS ? ' hta-cuenta-sobra' : ''}`} style={{ background: COLORES[i] }} />
                  ))}
                </button>
                <div className="hta-base" style={{ width: '100%' }} />
                <div className="hta-varilla-mas">
                  <BotonA titulo={t('Quitar una cuenta de las {posicion}', { posicion: nombre.toLowerCase() })} onClick={() => cambiar(c => quitarCuenta(c, i))} disabled={k === 0}><Minus size={16} /></BotonA>
                  <BotonA titulo={t('Añadir una cuenta a las {posicion}', { posicion: nombre.toLowerCase() })} onClick={() => cambiar(c => anadirCuenta(c, i))} disabled={k >= MAX_CUENTAS}><Plus size={16} /></BotonA>
                </div>
                {puedeLlevar(e.cuentas, i) && (
                  <BotonA titulo={t('Llevar: cambiar diez cuentas de las {posicion} por una de las {siguiente}', { posicion: nombre.toLowerCase(), siguiente: t(NOMBRES[i + 1]).toLowerCase() })} texto={t('Llevar')} principal onClick={() => cambiar(c => llevar(c, i))}>
                    <ArrowLeft size={16} />
                  </BotonA>
                )}
                {puedeDesagrupar(e.cuentas, i) && (
                  <BotonA titulo={t('Cambiar una cuenta de las {posicion} por diez de las {anterior}', { posicion: nombre.toLowerCase(), anterior: t(NOMBRES[i - 1]).toLowerCase() })} texto={t('1 por 10')} onClick={() => cambiar(c => desagrupar(c, i))}>
                    <ArrowRight size={16} />
                  </BotonA>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <BarraA etiqueta={t('Controles del ábaco')}>
        <BotonA titulo={t('Una varilla menos')} onClick={() => cambiar(c => conVarillas(c, c.length - 1))} disabled={n <= MIN_VARILLAS}><Minus size={18} /></BotonA>
        <span className="hta-nota" aria-live="polite">{t('{n} varillas', { n })}</span>
        <BotonA titulo={t('Una varilla más')} onClick={() => cambiar(c => conVarillas(c, c.length + 1))} disabled={n >= MAX_VARILLAS}><Plus size={18} /></BotonA>
        <BotonA titulo={e.verNumero ? t('Ocultar el número') : t('Ver el número')} activo={!e.verNumero} onClick={() => setE(x => ({ ...x, verNumero: !x.verNumero }))}>
          {e.verNumero ? <Eye size={18} /> : <EyeOff size={18} />}
        </BotonA>
        <BotonA titulo={t('Vaciar el ábaco')} onClick={() => cambiar(c => c.map(() => 0))} disabled={e.cuentas.every(x => x === 0)}><Trash2 size={18} /></BotonA>
      </BarraA>
    </div>
  );
}
