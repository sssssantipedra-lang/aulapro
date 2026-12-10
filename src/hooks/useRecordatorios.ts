/**
 * Mantiene al día los recordatorios de la Agenda (9-12-2026): con cada cambio de los eventos o del día guarda la lista
 * de hoy y de mañana para el service worker y, con la app abierta, avisa al momento, cada cinco minutos y al volver a
 * la pestaña. Se monta una vez, en `App.tsx`.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import { recordatoriosDe } from '../lib/recordatorios';
import { activos, alCambiar, avisarAhora, guardarLista } from '../platform/recordatorios';
import type { CalEvent, Class } from '../types';

const CADA = 5 * 60 * 1000;

export function useRecordatoriosActivos(): boolean {
  return useSyncExternalStore(alCambiar, activos, () => false);
}

export function useRecordatorios(eventos: readonly CalEvent[], clases: readonly Pick<Class, 'id' | 'name'>[], hoy: string): void {
  const { t } = useI18n();
  const encendidos = useRecordatoriosActivos();

  useEffect(() => {
    if (!encendidos) return;
    const nombres = new Map(clases.map(c => [c.id, c.name]));
    const lista = recordatoriosDe(eventos, hoy, t, id => nombres.get(id));
    void guardarLista(lista).then(avisarAhora);
  }, [encendidos, eventos, clases, hoy, t]);

  useEffect(() => {
    if (!encendidos) return;
    const cada = window.setInterval(() => { void avisarAhora(); }, CADA);
    const alVolver = () => { if (document.visibilityState === 'visible') void avisarAhora(); };
    document.addEventListener('visibilitychange', alVolver);
    return () => { clearInterval(cada); document.removeEventListener('visibilitychange', alVolver); };
  }, [encendidos]);
}
