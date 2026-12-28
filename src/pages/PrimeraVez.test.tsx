// @vitest-environment jsdom
/** La primera vez, guiada (28-12-2026): una pregunta por pantalla, todo se puede saltar y lo demás se hace solo. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Class, GradeCategory, Student } from '../types';
import { I18nProvider } from '../i18n';
import { ToastProvider } from '../components/ui/Toast';
import { PrimeraVez } from './PrimeraVez';
import { setApiKey } from '../services/gemini';
import { comunidadPorHora, guardarPaso, nombreDeCuenta, pasoGuardado } from '../lib/primeraVez';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); setApiKey(''); });
afterEach(() => { cleanup(); setApiKey(''); vi.unstubAllGlobals(); });

const visto: { clases: Class[]; alumnado: Student[]; categorias: GradeCategory[] } = { clases: [], alumnado: [], categorias: [] };

function Montada({ tipo, onTerminar }: { tipo: 'aula' | 'apoyo' | 'ef'; onTerminar: () => void }) {
  const [clases, setClases] = useState<Class[]>([]);
  const [alumnado, setAlumnado] = useState<Student[]>([]);
  const [categorias, setCategorias] = useState<GradeCategory[]>([]);
  Object.assign(visto, { clases, alumnado, categorias });
  return (
    <PrimeraVez perfil="p1" nombre="Profesor" comunidad="fuera" tipo={tipo} classes={clases} students={alumnado} gradeCategories={categorias} scheduleBlocks={[]}
      onAddClass={c => setClases(l => [...l, c])} onAddStudent={s => setAlumnado(l => [...l, s])} onAddCategory={c => setCategorias(l => [...l, c])}
      onAddBlock={() => {}} onReplaceBlocks={() => {}} onTerminar={onTerminar} />
  );
}

function abrir(tipo: 'aula' | 'apoyo' | 'ef' = 'aula') {
  const onTerminar = vi.fn();
  render(<I18nProvider><ToastProvider><Montada tipo={tipo} onTerminar={onTerminar} /></ToastProvider></I18nProvider>);
  return { user: userEvent.setup(), onTerminar };
}
const toca = (user: ReturnType<typeof userEvent.setup>, nombre: string | RegExp) => user.click(screen.getByRole('button', { name: nombre }));
const titulo = () => screen.getByRole('heading', { level: 1 }).textContent;

describe('la primera vez', () => {
  it('crea la clase con sus asignaturas, pega el alumnado y deja empezado el cuaderno', async () => {
    const { user, onTerminar } = abrir();
    await toca(user, 'Primaria');
    await toca(user, '5.º');
    await user.click(await screen.findByRole('button', { name: 'Matemáticas' }));
    await toca(user, 'Lengua Extranjera');
    await toca(user, 'Crear clase');
    expect(titulo()).toBe('Tu alumnado');
    expect(visto.clases).toHaveLength(1);
    expect(visto.clases[0]).toMatchObject({ name: '5.º A', etapa: 'primaria', curso: 5 });
    expect(visto.clases[0].subjects).toHaveLength(2);
    expect(Object.values(visto.clases[0].materiasOficiales!).every(Boolean)).toBe(true);

    fireEvent.change(screen.getByLabelText('Lista de 5.º A'), { target: { value: 'Alumno 1\nAlumno 2\nAlumno 2' } });
    await toca(user, 'Continuar');
    expect(visto.alumnado.map(a => a.name)).toEqual(['Alumno 1', 'Alumno 2']);
    const de = (s: string) => visto.categorias.filter(c => c.subject === s).map(c => c.weight);
    expect(de('Matemáticas')).toEqual([60, 30, 10]);
    expect(de('Lengua Extranjera')).toEqual([25, 25, 25, 25]);

    expect(titulo()).toBe('La ayuda de la IA');
    expect(pasoGuardado('p1')).toBe('ia');
    await toca(user, 'Ahora no');
    // Sin la IA no hay foto que leer: el horario se salta
    expect(titulo()).toBe('Todo listo');
    await toca(user, 'Entrar en AulaPro');
    expect(onTerminar).toHaveBeenCalled();
    expect(pasoGuardado('p1')).toBeNull();
  });

  it('con la clave puesta pasa solo al horario', async () => {
    const { user } = abrir();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
    await toca(user, 'ESO'); await toca(user, '1.º'); await toca(user, 'B');
    await user.click(await screen.findByRole('button', { name: 'Matemáticas' }));
    await toca(user, '1.º B');                     // esa clase no es suya
    await toca(user, 'Crear clase');
    expect(visto.clases.map(c => c.name)).toEqual(['1.º A']);
    await toca(user, 'Ahora no');
    await user.click(screen.getByRole('checkbox'));
    await toca(user, 'Ya tengo la clave');
    fireEvent.paste(document.body, { clipboardData: { getData: () => ['AIza', 'SyD-clave-de-prueba', '-0123456789abcdefg'].join('') } });
    await waitFor(() => expect(titulo()).toBe('Tu horario, con una foto'));
  });

  it('a quien solo da Educación Física no se le pregunta la asignatura', async () => {
    const { user } = abrir('ef');
    await toca(user, 'ESO'); await toca(user, '1.º'); await toca(user, '2.º');
    expect(screen.queryByText('Qué les das')).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'Crear 2 clases' }));
    expect(visto.clases.map(c => c.subject)).toEqual(['Educación Física', 'Educación Física']);
  });

  it('PT y AL va directo a la IA, y saltar la clase salta su alumnado', async () => {
    abrir('apoyo');
    expect(titulo()).toBe('La ayuda de la IA');
    cleanup();
    const { user } = abrir();
    await toca(user, 'Ahora no');
    expect(titulo()).toBe('La ayuda de la IA');
  });

  it('se retoma donde se dejó (ir a por la clave puede recargar la app) y se puede saltar entera', async () => {
    guardarPaso('p1', 'ia');
    const { user, onTerminar } = abrir();
    expect(titulo()).toBe('La ayuda de la IA');
    await toca(user, 'Saltar la guía');
    expect(onTerminar).toHaveBeenCalled();
    expect(pasoGuardado('p1')).toBeNull();
  });

  it('lo que se sabe sin preguntar', () => {
    expect(nombreDeCuenta('Profesor Ejemplo')).toBe('Profesor Ejemplo');
    expect(nombreDeCuenta('profesor@ejemplo.org')).toBe('');
    expect(comunidadPorHora('Atlantic/Canary')).toBe('canarias');
    expect(comunidadPorHora('Europe/Madrid')).toBe('');
  });
});
