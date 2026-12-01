// @vitest-environment jsdom
/**
 * Los ajustes comunes de los juegos (30-11-2026): el tramo de la clase, lo que se trabaja con «Mezcla», la duración
 * por tramo, lo propio, las casillas, lo guardado que ya no existe y los tramos sin banco.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  MEZCLA, cambiarTramo, claveAjustes, focoParaTramo, focosDe, guardarAjustesJuego, leerAjustesJuego, propiasDe, sanearAjustes,
  tramosPronto, type DefinicionAjustes,
} from './ajustes';

const DEF: DefinicionAjustes = {
  juego: 'prueba',
  tramos: ['p12', 'p34', 'p56'],
  focos: {
    p12: [{ id: 'contar', nombre: 'Contar sílabas', ejemplo: 'MA · RI · PO · SA' }],
    p34: [{ id: 'palabras', nombre: 'Palabras' }, { id: 'tilde', nombre: 'Tilde' }],
    p56: [{ id: 'palabras', nombre: 'Palabras' }, { id: 'hiatos', nombre: 'Hiatos' }],
  },
  duracion: { titulo: 'Orillas para ganar', opciones: [{ id: 6, nombre: '6' }, { id: 10, nombre: '10' }, { id: 14, nombre: '14' }], deTramo: t => (t === 'p12' ? 6 : 10) },
  propias: [
    { clave: 'turbo', titulo: 'Turbo', opciones: [{ id: true, nombre: 'Sí' }, { id: false, nombre: 'No' }], soloEn: ['p34', 'p56'] },
    { clave: 'letra', titulo: 'Letra', opciones: [{ id: 'mayus', nombre: 'MAYÚSCULAS' }, { id: 'minus', nombre: 'minúsculas' }] },
  ],
  idiomaVoz: 'es',
};

beforeEach(() => localStorage.clear());

describe('los ajustes comunes', () => {
  it('«Mezcla» solo en los tramos con más de un foco; un foco que no existe vuelve a la mezcla', () => {
    expect(focosDe(DEF, 'p12').map(f => f.id)).toEqual(['contar']);
    expect(focosDe(DEF, 'p34').map(f => f.id)).toEqual(['palabras', 'tilde', MEZCLA]);
    expect(focoParaTramo(DEF, 'p34', 'hiatos')).toBe(MEZCLA);
    expect(focoParaTramo(DEF, 'p56', 'hiatos')).toBe('hiatos');
    expect(focoParaTramo(DEF, 'p12', MEZCLA)).toBe('contar');
    expect(focosDe({ ...DEF, mezcla: false }, 'p34').map(f => f.id)).toEqual(['palabras', 'tilde']);
  });

  it('de partida: el tramo de la clase si el juego lo tiene; si no, el guardado o 3.º y 4.º', () => {
    expect(sanearAjustes(DEF, null, 'p56')).toMatchObject({ tramo: 'p56', foco: MEZCLA, duracion: 10, dislexia: false, voz: false, propias: { turbo: true, letra: 'mayus' } });
    expect(sanearAjustes(DEF, { tramo: 'p12' }, 'e34').tramo).toBe('p12');
    expect(sanearAjustes(DEF, null, 'e34').tramo).toBe('p34');
    expect(sanearAjustes(DEF, 'roto', null).tramo).toBe('p34');
    expect(sanearAjustes({ ...DEF, tramos: ['e12'] }, null, null).tramo).toBe('e12');
  });

  it('lo guardado del mismo tramo se conserva; de otro tramo, lo que depende del tramo vuelve al de partida', () => {
    const g = { tramo: 'p34', foco: 'tilde', duracion: 14, dislexia: true, voz: true, propias: { turbo: false, letra: 'minus' } };
    expect(sanearAjustes(DEF, g, null)).toEqual({ tramo: 'p34', foco: 'tilde', duracion: 14, dislexia: true, voz: true, propias: { turbo: false, letra: 'minus' } });
    const otro = sanearAjustes(DEF, g, 'p56');
    expect(otro).toMatchObject({ tramo: 'p56', foco: MEZCLA, duracion: 10, dislexia: true, propias: { letra: 'minus' } });
    // Valores que ya no existen
    expect(sanearAjustes(DEF, { ...g, foco: 'nada', duracion: 99, propias: { letra: 'gotica' } }, null)).toMatchObject({ foco: MEZCLA, duracion: 10, propias: { letra: 'mayus' } });
  });

  it('cambiar de tramo: el foco a la mezcla si no lo tiene y la duración a la de su tramo; un tramo sin banco no se elige', () => {
    const a = sanearAjustes(DEF, { tramo: 'p56', foco: 'hiatos', duracion: 14 }, null);
    const b = cambiarTramo(DEF, a, 'p12');
    expect(b).toMatchObject({ tramo: 'p12', foco: 'contar', duracion: 6 });
    expect(cambiarTramo(DEF, b, 'e12')).toBe(b);
    expect(cambiarTramo(DEF, b, 'p56').foco).toBe(MEZCLA);
  });

  it('lo propio que solo existe en unos tramos, y los tramos «Próximamente»', () => {
    expect(propiasDe(DEF, 'p12').map(o => o.clave)).toEqual(['letra']);
    expect(propiasDe(DEF, 'p34').map(o => o.clave)).toEqual(['turbo', 'letra']);
    expect(tramosPronto(DEF)).toEqual(['e12', 'e34']);
  });

  it('se guarda en aulapro_<juego> y se lee igual; un almacenamiento roto da los de partida', () => {
    const a = { ...sanearAjustes(DEF, null, 'p34'), foco: 'tilde', dislexia: true };
    guardarAjustesJuego(DEF, a);
    expect(claveAjustes('prueba')).toBe('aulapro_prueba');
    expect(JSON.parse(localStorage.getItem('aulapro_prueba')!)).toMatchObject({ tramo: 'p34', foco: 'tilde' });
    expect(leerAjustesJuego(DEF, null)).toEqual(a);
    localStorage.setItem('aulapro_prueba', '{roto');
    expect(leerAjustesJuego(DEF, null).foco).toBe(MEZCLA);
  });
});
