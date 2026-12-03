// @vitest-environment jsdom
/**
 * Recursos con portada (2-12-2026, petición del dueño): al entrar, dos tarjetas grandes, «Fichas» y «Juegos para la
 * clase»; cada una lleva a su parte, con su dirección (`recursos-fichas`, `recursos-juegos`), y las pestañas
 * Portada · Fichas · Juegos pasan de una a otra sin perder lo escrito.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { act, render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Resources } from './Resources';
import type { VistaRecursos } from '../lib/vistaRecursos';
import { I18nProvider } from '../i18n';
import { ToastProvider } from '../components/ui/Toast';
import { JUEGOS } from '../lib/juegos/catalogo';
import type { Ficha } from '../types';

afterEach(() => { cleanup(); localStorage.clear(); });
beforeAll(() => {
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

const ficha = (id: string, title: string): Ficha => ({
  id, at: '2026-11-29T10:00:00Z', date: '2026-11-29', title,
  request: { tema: 'fracciones', area: 'Matemáticas', nivel: '5º', numEjercicios: 1, niveles: false, contextoClase: '' },
  content: {
    estilo: 'cuaderno', titulo: title, explicacion: '', instrucciones: '',
    actividades: [{ titulo: 'Para empezar', ejercicios: [{ tipo: 'abierta', enunciado: 'Explica qué es una fracción.', solucion: '—' }] }],
  },
});

function montar(vista: VistaRecursos, fichas: Ficha[] = [], extra: Partial<Parameters<typeof Resources>[0]> = {}) {
  const onNav = vi.fn();
  const el = (v: VistaRecursos, e = extra) => (
    <I18nProvider><ToastProvider>
      <Resources vista={v} classes={[]} fichas={fichas} onSave={() => {}} onDelete={() => {}} onNav={onNav} {...e} />
    </ToastProvider></I18nProvider>
  );
  const r = render(el(vista));
  return { onNav, cambiar: (v: VistaRecursos, e?: typeof extra) => r.rerender(el(v, e)) };
}

describe('Recursos · portada', () => {
  it('dos tarjetas grandes con su dato, y nada de crear ni de la galería', async () => {
    const { onNav } = montar('portada', [ficha('f1', 'Fracciones'), ficha('f2', 'Decimales')]);
    const fichas = screen.getByRole('button', { name: /^Fichas.*2 fichas guardadas/ });
    const juegos = screen.getByRole('button', { name: new RegExp(`^Juegos para la clase.*${JUEGOS.length} juegos`) });
    expect(screen.queryByText('¿Qué quieres crear?')).toBeNull();
    expect(screen.queryByText('Mis fichas')).toBeNull();
    expect(document.querySelector('.jg-card')).toBeNull();
    const user = userEvent.setup();
    await user.click(fichas);
    expect(onNav).toHaveBeenLastCalledWith('recursos-fichas');
    await user.click(juegos);
    expect(onNav).toHaveBeenLastCalledWith('recursos-juegos');
  });

  it('sin fichas guardadas, lo dice; con una, en singular', () => {
    const { cambiar } = montar('portada');
    expect(screen.getByText('Todavía ninguna guardada')).toBeTruthy();
    cambiar('portada', { fichas: [ficha('f1', 'Fracciones')] });
    expect(screen.getByText('1 ficha guardada')).toBeTruthy();
  });

  it('las últimas fichas, para volver a una: lleva a «Fichas» con su panel abierto', async () => {
    const vieja = { ...ficha('f1', 'Fracciones'), at: '2026-10-01T10:00:00Z' };
    const fichas = [vieja, ficha('f2', 'Decimales'), { ...ficha('f3', 'Volcanes'), at: '2026-11-30T10:00:00Z' }, { ...ficha('f4', 'Ríos'), at: '2026-11-01T10:00:00Z' }];
    const { onNav, cambiar } = montar('portada', fichas);
    const lista = screen.getByRole('heading', { name: 'Últimas fichas' }).parentElement!;
    // Las tres más recientes, la última primero
    expect(within(lista).getAllByRole('button').map(b => b.querySelector('.rec-ultima-ttl')!.textContent)).toEqual(['Volcanes', 'Decimales', 'Ríos']);
    const user = userEvent.setup();
    await user.click(within(lista).getByRole('button', { name: /Decimales/ }));
    expect(onNav).toHaveBeenLastCalledWith('recursos-fichas');
    cambiar('fichas', { fichas } as never);
    expect(screen.getByRole('menu', { name: 'Decimales' })).toBeTruthy();
  });

  it('las pestañas Portada · Fichas · Juegos marcan la parte que se ve y llevan a las otras', async () => {
    const { onNav } = montar('juegos');
    const pestanas = within(screen.getByRole('tablist', { name: 'Recursos' })).getAllByRole('tab');
    // «Portada», no «Resumen»: encima está la barra de Documentos con su propio «Resumen»
    expect(pestanas.map(p => p.textContent)).toEqual(['Portada', 'Fichas', 'Juegos']);
    expect(pestanas.map(p => p.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
    const user = userEvent.setup();
    await user.click(pestanas[0]);
    expect(onNav).toHaveBeenLastCalledWith('resources');
    await user.click(pestanas[2]);
    // La que ya se ve no vuelve a navegar
    expect(onNav).toHaveBeenCalledTimes(1);
  });
});

describe('Recursos · sus dos partes', () => {
  it('«Fichas» tiene crear y «Mis fichas», sin la galería; «Juegos», la galería sola', () => {
    const { cambiar } = montar('fichas', [ficha('f1', 'Fracciones')]);
    expect(screen.getByText('¿Qué quieres crear?')).toBeTruthy();
    expect(screen.getByText('Mis fichas')).toBeTruthy();
    expect(document.querySelector('.jg-card')).toBeNull();
    // Un subtítulo por parte: los juegos no se imprimen
    expect(document.querySelector('.pg-sub')!.textContent).toMatch(/imprimir o proyectar/);
    // Con fichas guardadas, un atajo a «Mis fichas», que va al final
    expect(screen.getByRole('button', { name: 'Ir a Mis fichas (1)' })).toBeTruthy();
    cambiar('juegos');
    expect(document.querySelector('.pg-sub')!.textContent).not.toMatch(/imprimir/);
    expect(screen.getByRole('heading', { name: 'Juegos para la clase' })).toBeTruthy();
    expect(document.querySelectorAll('.jg-card').length).toBeGreaterThan(0);
    expect(screen.queryByText('¿Qué quieres crear?')).toBeNull();
    expect(screen.queryByText('Mis fichas')).toBeNull();
  });

  it('lo escrito en «Fichas» sigue ahí al ir a los juegos y volver', async () => {
    const { cambiar } = montar('fichas');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('¿De qué va la ficha?'), 'los volcanes');
    cambiar('juegos');
    cambiar('fichas');
    expect(screen.getByDisplayValue('los volcanes')).toBeTruthy();
  });

  it('una ficha a medias se continúa desde la portada: lleva a «Fichas» y abre el editor', async () => {
    // Primero se deja una a medias
    const antes = montar('fichas');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('¿De qué va la ficha?'), 'Mi ficha en blanco');
    await user.click(screen.getByRole('button', { name: /Empezar en blanco/ }));
    await user.type(screen.getAllByRole('textbox')[0], ' nueva');
    antes.cambiar('portada');
    expect(screen.getByText('Tienes una ficha abierta')).toBeTruthy();
    cleanup();

    const { onNav, cambiar } = montar('portada');
    await user.click(await screen.findByRole('button', { name: 'Continuar' }));
    expect(onNav).toHaveBeenLastCalledWith('recursos-fichas');
    cambiar('fichas');
    expect(screen.getByText('Sin guardar')).toBeTruthy();
  });

  it('desde el buscador, la ficha elegida llega con su panel de acciones abierto', () => {
    const atendida = vi.fn();
    montar('fichas', [ficha('f1', 'Fracciones'), ficha('f2', 'Decimales')], { fichaBuscada: { id: 'f2', n: 1 }, onFichaBuscadaAtendida: atendida });
    const panel = screen.getByRole('menu', { name: 'Decimales' });
    expect(within(panel).getByRole('button', { name: /Proyectar/ })).toBeTruthy();
    expect(within(panel).getByRole('button', { name: /Editar/ })).toBeTruthy();
    expect(atendida).toHaveBeenCalled();
  });

  it('desde el buscador con una ficha abierta en el editor: no la cierra y dice cómo ver la buscada', async () => {
    const fichas = [ficha('f1', 'Fracciones'), ficha('f2', 'Decimales')];
    const { cambiar } = montar('fichas', fichas);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('¿De qué va la ficha?'), 'Otra');
    await user.click(screen.getByRole('button', { name: /Empezar en blanco/ }));
    cambiar('fichas', { fichas, fichaBuscada: { id: 'f2', n: 1 } } as never);
    expect(screen.getByText('Tienes una ficha abierta. Vuelve a «Mis fichas» para ver «Decimales».')).toBeTruthy();
    expect(screen.queryByRole('menu', { name: 'Decimales' })).toBeNull();
  });

  it('desde el buscador, un juego se abre al llegar a «Juegos»', async () => {
    montar('juegos', [], { juegoBuscado: { id: 'saltasilabas', n: 1 } });
    expect(await screen.findByRole('dialog', { name: 'Saltasílabas' }, { timeout: 4000 })).toBeTruthy();
    await act(async () => {});
  });
});

describe('Recursos en App.tsx', () => {
  it('las tres partes son un solo <Resources>, sin `key`: pasar de una a otra no lo vuelve a montar', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../App.tsx'), 'utf8');
    const usos = app.match(/<Resources\b[\s\S]*?\/>/g) ?? [];
    expect(usos).toHaveLength(1);
    expect(usos[0]).not.toMatch(/\bkey=/);
    expect(usos[0]).toMatch(/vista=\{vistaDeSeccion\(section\)!\}/);
  });
});
