/**
 * Activar o desactivar los recordatorios de la Agenda en este dispositivo (9-12-2026): un aviso del sistema la víspera
 * y otro el mismo día de cada evento. Va en la portada de la Agenda y en Configuración › Apariencia. Dice siempre lo
 * que hay: si el navegador no los deja, si en el iPad hace falta instalar AulaPro y que con la app cerrada el aviso
 * llega cuando el sistema lo permite.
 */
import { useState, useSyncExternalStore } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { useI18n } from '../../i18n';
import { activar, alCambiar, desactivar, permiso, preferencia, probar, soporte } from '../../platform/recordatorios';
import '../../estilos/recordatorios.css';

type Estado = 'activos' | 'apagados' | 'bloqueados' | 'instalar' | 'no';

function estadoActual(): Estado {
  const s = soporte();
  if (s !== 'si') return s;
  if (permiso() === 'denied') return 'bloqueados';
  return preferencia() && permiso() === 'granted' ? 'activos' : 'apagados';
}

export function RecordatoriosAgenda({ compacta = false }: { compacta?: boolean }) {
  const { t } = useI18n();
  const estado = useSyncExternalStore(alCambiar, estadoActual, () => 'no' as Estado);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const encender = async () => {
    setOcupado(true);
    setMensaje('');
    try {
      const r = await activar();
      if (r === 'ok') setMensaje(t('Recordatorios activados en este dispositivo.'));
    } finally { setOcupado(false); }
  };

  const Icono = estado === 'activos' ? BellRing : estado === 'apagados' ? Bell : BellOff;
  return (
    <section className={`rec-tarjeta${compacta ? ' rec-compacta' : ''}`} aria-labelledby="rec-titulo">
      <span className={`rec-ico rec-${estado}`} aria-hidden="true"><Icono size={22} /></span>
      <div className="rec-cuerpo">
        <h3 id="rec-titulo" className="rec-titulo">{t('Recordatorios de los eventos')}</h3>
        <p className="rec-texto">
          {t('Un aviso el día antes y otro el mismo día de cada evento de la Agenda, en este dispositivo. Se ven también con la pantalla bloqueada.')}
        </p>
        {estado === 'activos' && (
          <p className="rec-nota">{t('Con AulaPro abierta, el aviso sale al momento. Con la app cerrada, llega cuando el sistema lo permite (en Android, con AulaPro instalada); en el iPad, al abrir AulaPro.')}</p>
        )}
        {estado === 'bloqueados' && (
          <p className="rec-nota rec-aviso">{t('Las notificaciones de AulaPro están bloqueadas en este navegador. Permítelas en los ajustes del sitio (el candado junto a la dirección) y vuelve aquí.')}</p>
        )}
        {estado === 'instalar' && (
          <p className="rec-nota rec-aviso">{t('En el iPad y el iPhone, primero instala AulaPro: en Safari, «Compartir» y «Añadir a pantalla de inicio». Después ábrela desde su icono y vuelve aquí.')}</p>
        )}
        {estado === 'no' && (
          <p className="rec-nota rec-aviso">{t('Este navegador no permite notificaciones.')}</p>
        )}
        <div className="rec-botones">
          {estado === 'apagados' && (
            <button type="button" className="btn-accent" disabled={ocupado} onClick={encender}>{t('Activar recordatorios')}</button>
          )}
          {estado === 'activos' && <>
            <button type="button" className="btn-ghost" onClick={() => { void probar(t('Prueba de AulaPro'), t('Así se verán los recordatorios de tus eventos.')); }}>{t('Probar un aviso')}</button>
            <button type="button" className="btn-ghost" onClick={() => { setMensaje(''); void desactivar(); }}>{t('Desactivar')}</button>
          </>}
        </div>
        <p className="rec-estado" role="status">{mensaje}</p>
      </div>
    </section>
  );
}
