// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { I18nProvider } from '../../i18n';
import { RecordatoriosAgenda } from './RecordatoriosAgenda';

let permisoFalso: NotificationPermission = 'default';
const mostradas: string[] = [];
class NotificationFalsa {
  static get permission() { return permisoFalso; }
  static requestPermission = vi.fn(async () => { permisoFalso = 'granted'; return permisoFalso; });
  onclick: (() => void) | null = null;
  constructor(titulo: string) { mostradas.push(titulo); }
  close() {}
}

beforeEach(() => { localStorage.clear(); permisoFalso = 'default'; mostradas.length = 0; vi.stubGlobal('Notification', NotificationFalsa); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const montar = () => render(<I18nProvider><RecordatoriosAgenda /></I18nProvider>);

describe('RecordatoriosAgenda', () => {
  it('pide el permiso al activar, deja probar y desactivar', async () => {
    montar();
    fireEvent.click(screen.getByRole('button', { name: 'Activar recordatorios' }));
    await waitFor(() => expect(screen.getByText('Recordatorios activados en este dispositivo.')).toBeTruthy());
    expect(NotificationFalsa.requestPermission).toHaveBeenCalled();
    expect(localStorage.getItem('aulapro_recordatorios')).toBe('si');
    fireEvent.click(screen.getByRole('button', { name: 'Probar un aviso' }));
    await waitFor(() => expect(mostradas).toEqual(['Prueba de AulaPro']));
    fireEvent.click(screen.getByRole('button', { name: 'Desactivar' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Activar recordatorios' })).toBeTruthy());
  });

  it('con las notificaciones bloqueadas dice cómo permitirlas', () => {
    permisoFalso = 'denied';
    montar();
    expect(screen.getByText(/están bloqueadas en este navegador/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Activar recordatorios' })).toBeNull();
  });

  it('sin notificaciones en un iPad sin instalar, explica cómo instalarla', () => {
    vi.stubGlobal('Notification', undefined);
    delete (window as { Notification?: unknown }).Notification;
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)');
    montar();
    expect(screen.getByText(/primero instala AulaPro/)).toBeTruthy();
  });
});
