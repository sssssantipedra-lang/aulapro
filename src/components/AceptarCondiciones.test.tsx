// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n';
import { AceptarCondiciones } from './AceptarCondiciones';
import { avisoBetaVisto } from '../lib/avisoBeta';
import { aceptacionRegistrada, aceptacionSinRegistrar, condicionesAceptadas, VERSION_CONDICIONES } from '../lib/condiciones';

vi.mock('../platform/googleDrive', async orig => ({ ...(await orig<typeof import('../platform/googleDrive')>()), entrarConGoogle: vi.fn(), hayVueltaEntrada: () => false, terminarVueltaEntrada: vi.fn() }));
vi.mock('../platform/microsoft', async orig => ({ ...(await orig<typeof import('../platform/microsoft')>()), entrarConMicrosoft: vi.fn(), hayVueltaEntradaMicrosoft: () => false, terminarVueltaEntradaMicrosoft: vi.fn() }));
vi.mock('../platform/cuentaWeb', async orig => ({ ...(await orig<typeof import('../platform/cuentaWeb')>()), cargarGoogle: () => Promise.resolve() }));

afterEach(() => { cleanup(); localStorage.clear(); });

describe('aceptar las condiciones (3-11-2026)', () => {
  it('en la entrada, sin marcar la casilla no se puede entrar', async () => {
    const { EntrarWeb } = await import('../pages/EntrarWeb');
    render(<I18nProvider><EntrarWeb onEntrar={() => {}} /></I18nProvider>);
    const casilla = screen.getByRole('checkbox', { name: /acepto las condiciones de venta y de uso/i });
    expect((casilla as HTMLInputElement).checked).toBe(false);
    const google = await screen.findByRole('button', { name: /Continuar con Google/ });
    expect((google as HTMLButtonElement).disabled).toBe(true);
    // La misma casilla dice hasta cuándo es gratis; lo que cuesta después está a la vista (28-12-2026)
    expect(casilla.closest('label')!.textContent).toMatch(/gratuito hasta el 1 de septiembre de 2027 y que después es de pago/);
    const texto = document.body.textContent ?? '';
    expect(texto).toMatch(/9,90\s€ el primer año si te suscribes hasta el 31 de octubre de 2027/);
    expect(texto).toMatch(/14,99\s€ al año/);
    expect(avisoBetaVisto()).toBe(false);
    await userEvent.click(casilla);
    expect((google as HTMLButtonElement).disabled).toBe(false);
    // Al entrar queda todo aceptado: no sale después la pantalla del acceso anticipado
    await userEvent.click(google);
    expect(condicionesAceptadas()).toBe(true);
    expect(avisoBetaVisto()).toBe(true);
  });

  it('con las condiciones aceptadas pero sin haber leído la fecha vigente, la casilla no sale marcada', async () => {
    localStorage.setItem('aulapro_condiciones', JSON.stringify({ v: VERSION_CONDICIONES, fecha: 'x', registrada: true }));
    localStorage.setItem('aulapro_aviso_beta', '2026-11-05');
    const { EntrarWeb } = await import('../pages/EntrarWeb');
    render(<I18nProvider><EntrarWeb onEntrar={() => {}} /></I18nProvider>);
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
  });

  it('quien ya había entrado la marca una vez, y se guarda para mandarla al servidor', async () => {
    const onAceptar = vi.fn();
    render(<I18nProvider><AceptarCondiciones onAceptar={onAceptar} /></I18nProvider>);
    const seguir = screen.getByRole('button', { name: 'Continuar' });
    expect((seguir as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(seguir);
    expect(onAceptar).toHaveBeenCalled();
    expect(condicionesAceptadas()).toBe(true);
    expect(aceptacionSinRegistrar()).toBe(VERSION_CONDICIONES);
    aceptacionRegistrada(VERSION_CONDICIONES);
    expect(aceptacionSinRegistrar()).toBeUndefined();
  });

  it('una versión anterior no vale', () => {
    localStorage.setItem('aulapro_condiciones', JSON.stringify({ v: '2026-01-01', fecha: 'x', registrada: true }));
    expect(condicionesAceptadas()).toBe(false);
  });
});
