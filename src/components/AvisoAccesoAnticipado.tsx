import { useState } from 'react';
import { useI18n } from '../i18n';
import { avisoBetaVistoAntes, marcarAvisoBetaVisto } from '../lib/avisoBeta';

/**
 * Lo que tiene que saber quien entra en el acceso anticipado gratuito, con una casilla que hay que marcar para seguir
 * (`lib/avisoBeta.ts`). Dice tres cosas: que es gratis durante un periodo, que después pasa a ser de pago y que su trabajo es suyo
 * y se lo puede llevar. Quien ya confirmó una versión anterior (gratis hasta el 1-1-2027) ve arriba la novedad (16-12-2026) y marca
 * otra casilla que dice que la ha leído.
 */
export function AvisoAccesoAnticipado({ onContinuar }: { onContinuar: () => void }) {
  const { t } = useI18n();
  const [entendido, setEntendido] = useState(false);
  const [novedad] = useState(avisoBetaVistoAntes);
  return (
    <div className="lic-shell entrar">
      <div className="entrar-caja">
        <img className="entrar-logo" src="./favicon.svg" alt="AulaPro" width={120} height={120} />
        <h1 className="entrar-titulo">{novedad ? t('Novedad: AulaPro será gratis hasta septiembre de 2027') : t('Estás en el acceso anticipado gratuito')}</h1>
        {novedad
          ? <p className="entrar-sub aviso-beta-novedad" role="note" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)', border: '1px solid var(--accent)', borderRadius: 10, padding: '10px 12px', textAlign: 'left' }}>{t('Hemos ampliado el acceso gratuito: ya no termina el 1 de enero de 2027, sino el 1 de septiembre de 2027. Puedes usar AulaPro gratis todo este curso. Lee de nuevo las tres cosas y confirma que lo has leído.')}</p>
          : <p className="entrar-sub">{t('Antes de empezar, lee esto. Son tres cosas.')}</p>}
        <ol className="aviso-beta-lista" style={{ textAlign: 'left', margin: '14px 0 6px', paddingLeft: 22, display: 'grid', gap: 10, fontSize: 14.5, lineHeight: 1.5 }}>
          <li><strong>{t('Es gratis durante el lanzamiento.')}</strong> {t('AulaPro está abierta a todos los docentes, sin tarjeta y sin pagar. El acceso gratuito dura hasta el 1 de septiembre de 2027.')}</li>
          <li><strong>{t('Después pasará a ser de pago.')}</strong> {t('Cuando se cierre, AulaPro será una suscripción anual (con la oferta de lanzamiento, 9,90 € el primer año si te suscribes hasta el 31 de octubre de 2027; después, 14,99 € al año) y la aplicación se bloqueará hasta que te suscribas. Nada se cobra solo. Te lo diremos en la web y en la propia aplicación.')}</li>
          <li><strong>{t('Tu trabajo es tuyo.')}</strong> {t('Se guarda en tu dispositivo (y en tu Drive u OneDrive, si lo elegiste). Puedes descargar una copia cuando quieras, con o sin suscripción, en Configuración › Datos y copias › Llevar a otro equipo › «Descargar mis datos».')}</li>
        </ol>
        <label className="entrar-acepto">
          <input type="checkbox" checked={entendido} onChange={e => setEntendido(e.target.checked)} />
          <span>{novedad
            ? t('He leído la novedad y he entendido que el acceso gratuito dura hasta el 1 de septiembre de 2027 y que después tendré que suscribirme para seguir usando AulaPro.')
            : t('He entendido que el acceso gratuito es temporal y que después tendré que suscribirme para seguir usando AulaPro.')}</span>
        </label>
        <button type="button" className="btn-primary entrar-seguir" disabled={!entendido} onClick={() => { marcarAvisoBetaVisto(); onContinuar(); }}>
          {t('Entrar en AulaPro')}
        </button>
      </div>
    </div>
  );
}
