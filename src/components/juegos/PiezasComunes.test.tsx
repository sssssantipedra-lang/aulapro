// @vitest-environment jsdom
/**
 * Las piezas comunes de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md): las dos mitades con el azul girado
 * cara a cara y su zona para el lector de pantalla, la cuenta atrás, el final con su espera y el «Repaso» que se
 * amplía y se cierra con Escape sin cerrar el juego, y los ajustes con los tramos «Próximamente».
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import { I18nProvider } from '../../i18n';
import { DosEquipos, MarcaEquipo } from './DosEquipos';
import { CuentaAtras } from './CuentaAtras';
import { ESPERA_FIN, FinDePartida } from './FinDePartida';
import { AjustesJuego, Casilla } from './AjustesJuego';
import { sanearAjustes, type DefinicionAjustes } from '../../lib/juegos/ajustes';
import { Chispas, Sello } from './Efectos';

const pulsar = (el: Element) => { fireEvent.pointerDown(el, { pointerId: 1, button: 0 }); fireEvent.click(el, { detail: 1 }); };
const con = (n: React.ReactNode) => render(<I18nProvider>{n}</I18nProvider>);

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('DosEquipos', () => {
  it('dos regiones con su nombre y su zona para el lector; cara a cara, el azul primero y girado', () => {
    const pinta = vi.fn((i: 0 | 1, girado: boolean) => <span>{`panel ${i} ${girado ? 'girado' : 'derecho'}`}</span>);
    const { container, rerender } = con(
      <DosEquipos vista="columnas" nombres={['Rojos', 'Azules']} equipo={pinta} centro={<b>centro</b>} avisos={['Rojos: acierto', '']} />,
    );
    expect(within(screen.getByRole('region', { name: 'Rojos' })).getByText('panel 0 derecho')).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Azules' })).getByText('panel 1 derecho')).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Rojos' })).getByRole('status').textContent).toBe('Rojos: acierto');
    expect(container.querySelector('.de-centro')?.textContent).toBe('centro');
    rerender(<I18nProvider><DosEquipos vista="cara" disposicion="columnas" nombres={['Rojos', 'Azules']} equipo={pinta} /></I18nProvider>);
    const regiones = screen.getAllByRole('region');
    expect(regiones.map(r => r.getAttribute('aria-label'))).toEqual(['Azules', 'Rojos']);
    expect(regiones[0].classList.contains('girada')).toBe(true);
    expect(screen.getByText('panel 1 girado')).toBeTruthy();
    expect(container.querySelector('.de')?.getAttribute('data-disposicion')).toBe('columnas');
  });

  it('cada equipo, también con su forma: ● el rojo y ◆ el azul', () => {
    const { container } = con(<><MarcaEquipo equipo={0} /><MarcaEquipo equipo={1} /></>);
    expect([...container.querySelectorAll('.eq-forma')].map(x => x.textContent)).toEqual(['●', '◆']);
  });
});

describe('CuentaAtras', () => {
  it('3, 2, 1, ¡ya! a 800 ms cada paso; cara a cara, también girada', () => {
    vi.useFakeTimers();
    const fin = vi.fn(), paso = vi.fn();
    const { container } = con(<CuentaAtras vista="cara" onFin={fin} onPaso={paso} />);
    const numeros = () => [...container.querySelectorAll('.cu-cuenta-n')].map(x => x.textContent);
    expect(numeros()).toEqual(['3', '3']);
    act(() => { vi.advanceTimersByTime(810); });
    expect(numeros()).toEqual(['2', '2']);
    act(() => { vi.advanceTimersByTime(810); });
    act(() => { vi.advanceTimersByTime(810); });
    expect(numeros()).toEqual(['¡Ya!', '¡Ya!']);
    expect(paso.mock.calls.map(c => c[0])).toEqual([2, 1, 0]);
    expect(fin).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(810); });
    expect(fin).toHaveBeenCalledTimes(1);
  });
});

describe('FinDePartida y Repaso', () => {
  const repaso = [
    [{ id: 'a', texto: '7 + 9 = 16', regla: 'Siete más diez, menos uno' }, { id: 'b', texto: '8 + 5 = 13' }],
    [],
  ] as const;

  it('quién gana, el resultado, el repaso de cada equipo y los botones que esperan ESPERA_FIN', () => {
    vi.useFakeTimers();
    const otra = vi.fn(), revancha = vi.fn(), nivel = vi.fn();
    con(
      <FinDePartida
        vista="columnas" ganador={[1]} nombres={['Rojos', 'Azules']} personajes={['zorro', 'criatura']}
        datos={['Rojos: 2 puntos', 'Azules: 4 puntos']} repaso={repaso}
        onOtraVez={otra} onRevancha={revancha} onCambiarNivel={nivel}
      />,
    );
    expect(screen.getByText('¡Victoria de Azules!')).toBeTruthy();
    expect(screen.getByText('Azules: 4 puntos')).toBeTruthy();
    // El que gana celebra y el otro se pone triste
    const poses = [...document.querySelectorAll('.fp-pj .pj')].map(x => (x as HTMLElement).dataset.pose);
    expect(poses).toEqual(['triste', 'celebra']);
    expect(screen.getByRole('button', { name: 'Ampliar: 7 + 9 = 16' })).toBeTruthy();
    expect(screen.getByText('Sin fallos')).toBeTruthy();
    const botones = ['Jugar otra vez', 'Revancha con las difíciles', 'Cambiar el nivel'].map(n => screen.getByRole('button', { name: n }) as HTMLButtonElement);
    expect(botones.every(b => b.disabled)).toBe(true);
    act(() => { vi.advanceTimersByTime(ESPERA_FIN + 10); });
    expect(botones.every(b => !b.disabled)).toBe(true);
    // Pasada la espera, el foco va a «Jugar otra vez»
    expect(document.activeElement).toBe(botones[0]);
    pulsar(botones[1]);
    expect(revancha).toHaveBeenCalledTimes(1);
  });

  it('sin nada fallado no hay revancha y el repaso lo dice; el empate es de los dos', () => {
    con(<FinDePartida vista="cara" ganador={[0, 1]} nombres={['Rojos', 'Azules']} datos={[]} repaso={[[], []]} onOtraVez={vi.fn()} onRevancha={vi.fn()} onCambiarNivel={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Revancha con las difíciles' })).toBeNull();
    expect(screen.getByText('¡Ningún fallo! No hay nada que repasar.')).toBeTruthy();
    // Cara a cara, también arriba y girado
    expect(document.querySelector('.cu-fin-espejo.ambos')).toBeTruthy();
  });

  it('con la regla en otro idioma que el contenido, cada uno lleva su `lang`', () => {
    const items = [[{ id: 'a', texto: 'boxes', regla: 'Acaban en x: +es.' }], []] as const;
    con(<FinDePartida vista="columnas" ganador={[0]} nombres={['Rojos', 'Azules']} datos={[]} repaso={items} idiomaRepaso="en" idiomaReglaRepaso={null} onOtraVez={vi.fn()} onCambiarNivel={vi.fn()} />);
    expect(screen.getByText('boxes').getAttribute('lang')).toMatch(/^en/);
    expect(screen.getByText('Acaban en x: +es.').getAttribute('lang')).toBeNull();
  });

  it('tocar un ítem lo amplía; Escape lo cierra a él y no llega al juego', () => {
    const juego = vi.fn();
    window.addEventListener('keydown', juego);
    con(<FinDePartida vista="columnas" ganador={[0]} nombres={['Rojos', 'Azules']} datos={[]} repaso={repaso} onOtraVez={vi.fn()} onCambiarNivel={vi.fn()} />);
    pulsar(screen.getByRole('button', { name: 'Ampliar: 7 + 9 = 16' }));
    const amp = screen.getByRole('dialog', { name: 'Repaso de Rojos' });
    expect(within(amp).getByText('Siete más diez, menos uno')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Repaso de Rojos' })).toBeNull();
    expect(juego).not.toHaveBeenCalled();
    window.removeEventListener('keydown', juego);
  });
});

describe('AjustesJuego', () => {
  const DEF: DefinicionAjustes = {
    juego: 'prueba', tramos: ['p12', 'p34'],
    focos: { p12: [{ id: 'contar', nombre: 'Contar sílabas', ejemplo: 'MA · RI' }], p34: [{ id: 'palabras', nombre: 'Palabras' }, { id: 'frases', nombre: 'Frases' }] },
    duracion: { titulo: 'Rondas', opciones: [{ id: 5, nombre: '5' }, { id: 7, nombre: '7' }] },
    propias: [{ clave: 'turbo', titulo: 'Turbo', opciones: [{ id: true, nombre: 'Sí' }, { id: false, nombre: 'No' }], soloEn: ['p34'] }],
  };
  it('los tramos sin banco salen «Próximamente en este tramo» y no se eligen; la clase sin ese tramo lo dice', async () => {
    const { useState } = await import('react');
    const empezar = vi.fn();
    function Con() {
      const [a, setA] = useState(() => sanearAjustes(DEF, null, 'e12'));
      return <AjustesJuego def={DEF} ajustes={a} onCambiar={setA} onVolver={vi.fn()} onEmpezar={empezar} clase={{ name: '1.º ESO A' }} tramoClase="e12" />;
    }
    con(<Con />);
    expect(screen.getByText('La clase 1.º ESO A es de 1.º y 2.º de ESO: este juego aún no tiene ese nivel.')).toBeTruthy();
    const eso = screen.getByRole('radio', { name: /1\.º y 2\.º de ESO/ }) as HTMLButtonElement;
    expect(eso.disabled).toBe(true);
    expect(within(eso).getByText('Próximamente en este tramo')).toBeTruthy();
    // De partida, 3.º y 4.º, con sus focos, «Mezcla» y su Turbo
    expect(screen.getByRole('radio', { name: '3.º y 4.º de Primaria' }).getAttribute('aria-checked')).toBe('true');
    expect(within(screen.getByRole('radiogroup', { name: 'Qué se trabaja' })).getAllByRole('radio').map(r => r.textContent)).toEqual(['Palabras', 'Frases', '🔀Mezcla']);
    expect(screen.getByRole('radiogroup', { name: 'Turbo' })).toBeTruthy();
    // 1.º y 2.º: un solo foco (sin elegir) y sin Turbo
    pulsar(screen.getByRole('radio', { name: '1.º y 2.º de Primaria' }));
    expect(screen.queryByRole('radiogroup', { name: 'Qué se trabaja' })).toBeNull();
    expect(screen.getByText('Contar sílabas')).toBeTruthy();
    expect(screen.queryByRole('radiogroup', { name: 'Turbo' })).toBeNull();
    // La casilla de la dislexia; la de la voz no sale sin voz en el navegador
    const dislexia = screen.getByRole('checkbox', { name: /Letra para dislexia/ });
    pulsar(dislexia);
    expect(dislexia.getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('checkbox', { name: /Leer en voz alta/ })).toBeNull();
    pulsar(screen.getByRole('button', { name: 'Empezar' }));
    expect(empezar).toHaveBeenCalledTimes(1);
  });

  it('Casilla, Chispas y Sello se pintan', () => {
    const cambia = vi.fn();
    const { container } = con(<><Casilla marcada={false} onCambiar={cambia}>Todas</Casilla><Chispas n={6} /><Sello>¡Bien!</Sello></>);
    pulsar(screen.getByRole('checkbox', { name: 'Todas' }));
    expect(cambia).toHaveBeenCalledWith(true);
    expect(container.querySelectorAll('.jg-chispa')).toHaveLength(6);
    expect(screen.getByText('¡Bien!').className).toContain('jg-sello');
  });
});
