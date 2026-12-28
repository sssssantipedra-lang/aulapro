// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n';
import { ToastProvider } from './ui/Toast';
import { ApiKeySettings } from './ApiKeySettings';
import { PuntosUsoIA } from './AceptarUsoIA';
import { hasApiKey, setApiKey } from '../services/gemini';
import { usoIaAceptado, fechaUsoIa, VERSION_USO_IA } from '../lib/usoIA';

afterEach(() => { cleanup(); setApiKey(''); localStorage.clear(); sessionStorage.clear(); vi.restoreAllMocks(); });

const pintar = () => render(<I18nProvider><ToastProvider><ApiKeySettings /></ToastProvider></I18nProvider>);
const dialogo = () => screen.getAllByRole('dialog', { hidden: true }).find(d => d.closest('.modal-overlay.open'))!;

const abrirIA = () => screen.queryByRole('link', { name: /^Abrir AI Studio/ });

describe('aceptar el uso de la IA, en el primer paso de la clave (28-12-2026; antes, una ventana aparte)', () => {
  it('sin marcar la casilla no se puede abrir Google ni pasar al paso de pegar; la información se lee en un panel', async () => {
    pintar();
    expect(document.body.textContent).toContain('Paso 1 de 2');
    expect(abrirIA()).toBeNull();
    expect((screen.getByRole('button', { name: /Abrir AI Studio/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Ya tengo la clave' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: /Pegar mi clave/ })).toBeNull();
    expect(document.body.textContent).toMatch(/Acepto el uso de la IA en AulaPro y las responsabilidades que conlleva/);

    await userEvent.click(screen.getByRole('button', { name: 'Leer la información' }));
    const panel = dialogo();
    expect(panel.textContent).toMatch(/AulaPro no guarda ni pide diagnósticos/);
    expect(panel.textContent).toMatch(/Espacio Económico Europeo/);
    expect(panel.textContent).toMatch(/responde de los datos del alumnado/);
    expect(panel.textContent).toMatch(/no se usa para evaluar ni para poner notas: se usa para dar recomendaciones/);
    expect(panel.textContent).toMatch(/decisión final sobre cómo hacerlo es siempre del docente/);
    expect(panel.querySelectorAll('strong').length).toBeGreaterThan(5);
    expect(within(panel).getByRole('link', { name: 'Leer la política de privacidad' }).getAttribute('href')).toBe('../privacidad.html');
    await userEvent.click(within(panel).getAllByRole('button', { name: 'Cerrar' }).at(-1)!);
    // Leerla no es aceptarla
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);

    // Marcarla sola tampoco: se acepta al seguir
    await userEvent.click(screen.getByRole('checkbox'));
    expect(usoIaAceptado()).toBe(false);
    expect(abrirIA()!.getAttribute('href')).toBe('https://aistudio.google.com/apikey');
    await userEvent.click(abrirIA()!);
    expect(usoIaAceptado()).toBe(true);
    expect(fechaUsoIa()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(document.body.textContent).toContain('Paso 2 de 2');
    expect(screen.getByRole('button', { name: /Pegar mi clave/ })).toBeTruthy();
  });

  it('quien ya aceptó no ve la casilla y puede volver a leer la información', async () => {
    localStorage.setItem('aulapro_uso_ia', JSON.stringify({ v: VERSION_USO_IA, fecha: '2026-11-05T10:00:00.000Z' }));
    pintar();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(abrirIA()!.getAttribute('href')).toBe('https://aistudio.google.com/apikey');
    await userEvent.click(screen.getByRole('button', { name: 'Cómo trata AulaPro lo que envías a la IA' }));
    expect(dialogo().textContent).toMatch(/Espacio Económico Europeo/);
  });

  it('quien tenía la clave de antes marca la casilla para cambiarla, pero la puede quitar sin ella', async () => {
    setApiKey('clave-de-antes');
    pintar();
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar o quitar la clave' }));
    const campo = screen.getByLabelText('Clave de Google');
    const guardar = screen.getByRole('button', { name: 'Guardar' }) as HTMLButtonElement;
    await userEvent.type(campo, 'x');
    expect(guardar.disabled).toBe(true);
    await userEvent.clear(campo);
    expect(guardar.disabled).toBe(false);
    await userEvent.click(guardar);
    expect(hasApiKey()).toBe(false);
    expect(document.body.textContent).toContain('Paso 1 de 2');
  });
});

describe('la recomendación sobre los nombres no pone un nombre de persona de ejemplo (regla 7, 25-11-2026)', () => {
  it.each(['es', 'ca', 'en'])('en %s: número de lista con el nombre de pila o con las iniciales, sin «12 Marta»', lang => {
    localStorage.setItem('aulapro_lang', lang);
    const { container } = render(<I18nProvider><PuntosUsoIA /></I18nProvider>);
    const nombres = container.querySelector('li')!.textContent!;
    expect(nombres).not.toMatch(/Marta/);
    expect(nombres).toMatch(/12 M\. P\./);
    expect(nombres).toMatch({ es: /solo el nombre de pila/, ca: /només el nom de pila/, en: /first name only/ }[lang]!);
  });
});
