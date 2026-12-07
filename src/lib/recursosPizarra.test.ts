import { afterEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIAS, type ElementoRecurso } from './manipulativos/tipos';
import {
  NOMBRE_CATEGORIA, buscarRecursos, agruparPorCategoria, normalizar,
  FAVORITAS_DE_PARTIDA, MAX_FAVORITAS, favoritasDe, leerFavoritas, guardarFavoritas, alternarFavorita, moverFavorita,
  plegadasDe, alternarPlegada, leerPlegadas, guardarPlegadas,
  panelAbiertoDe, leerPanelAbierto, guardarPanelAbierto, CLAVE_FAVORITAS,
} from './recursosPizarra';

const el = (id: string, categoria: ElementoRecurso['categoria'], nombre: string, descripcion = '', palabras?: string[]): ElementoRecurso => ({
  id, categoria, nombre, descripcion, palabras, icono: null, acento: '#fff', que: { clase: 'ventana', tipo: id },
});

const LISTA = [
  el('timer', 'tiempo', 'Temporizador', 'Cuenta atrás con aviso'),
  el('p:regletas', 'numeros', 'Regletas', 'Del 1 al 10 por colores', ['sumar']),
  el('p:tangram', 'geometria', 'Tangram', 'Siete piezas'),
  el('p:fracciones', 'fracciones', 'Barras de fracciones', 'Partes de un entero'),
  el('p:monedas', 'dinero', 'Monedas y billetes', 'Contar dinero en euros', ['euro']),
];

const sinTraducir = (k: string) => k.replace(/@@.*$/, '');
const enIngles = (k: string) => ({ Regletas: 'Number rods', sumar: 'add' } as Record<string, string>)[k] ?? k;

describe('categorías', () => {
  it('todas tienen nombre', () => {
    for (const c of CATEGORIAS) expect(NOMBRE_CATEGORIA[c]).toBeTruthy();
  });

  it('agrupa en el orden de CATEGORIAS y solo las que tienen algo', () => {
    const g = agruparPorCategoria([LISTA[2], LISTA[0], LISTA[1]]);
    expect(g.map(x => x.categoria)).toEqual(['tiempo', 'numeros', 'geometria']);
    expect(g[1].elementos.map(e => e.id)).toEqual(['p:regletas']);
  });
});

describe('buscarRecursos', () => {
  it('no distingue mayúsculas ni tildes', () => {
    expect(normalizar('  Geometría  ÁBACO ')).toBe('geometria abaco');
    expect(buscarRecursos(LISTA, 'TEMPORIZADÓR', sinTraducir).map(e => e.id)).toEqual(['timer']);
    expect(buscarRecursos(LISTA, 'cuenta atras', sinTraducir).map(e => e.id)).toEqual(['timer']);
  });

  it('busca en las palabras y en su traducción', () => {
    expect(buscarRecursos(LISTA, 'sumar', sinTraducir).map(e => e.id)).toEqual(['p:regletas']);
    expect(buscarRecursos(LISTA, 'number', enIngles).map(e => e.id)).toEqual(['p:regletas']);
    expect(buscarRecursos(LISTA, 'add', enIngles).map(e => e.id)).toEqual(['p:regletas']);
  });

  it('pone primero lo que empieza por lo buscado', () => {
    const r = buscarRecursos(LISTA, 'euro', sinTraducir);
    expect(r.map(e => e.id)).toEqual(['p:monedas']);
    const r2 = buscarRecursos([el('a', 'numeros', 'Barras de fracciones'), el('b', 'numeros', 'Fracciones')], 'fracc', sinTraducir);
    expect(r2.map(e => e.id)).toEqual(['b', 'a']);
  });

  it('todas las palabras tienen que salir; vacío no da nada', () => {
    expect(buscarRecursos(LISTA, 'monedas tangram', sinTraducir)).toEqual([]);
    expect(buscarRecursos(LISTA, '   ', sinTraducir)).toEqual([]);
  });
});

describe('barra de abajo', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('de partida, las quince de siempre en el orden de siempre', () => {
    expect(FAVORITAS_DE_PARTIDA).toHaveLength(15);
    expect(favoritasDe(null)).toEqual([...FAVORITAS_DE_PARTIDA]);
    expect(favoritasDe('{roto')).toEqual([...FAVORITAS_DE_PARTIDA]);
  });

  it('limpia lo guardado: desconocidos fuera, sin repetir, con tope', () => {
    expect(favoritasDe(JSON.stringify(['timer', 'nada', 'timer', 3, 'calc']), ['timer', 'calc'])).toEqual(['timer', 'calc']);
    const muchas = Array.from({ length: 40 }, (_, i) => `x${i}`);
    expect(favoritasDe(JSON.stringify(muchas))).toHaveLength(MAX_FAVORITAS);
    expect(favoritasDe('[]')).toEqual([]);
  });

  it('alterna y mueve', () => {
    expect(alternarFavorita(['a', 'b'], 'a')).toEqual(['b']);
    expect(alternarFavorita(['a'], 'b')).toEqual(['a', 'b']);
    const llena = Array.from({ length: MAX_FAVORITAS }, (_, i) => `x${i}`);
    expect(alternarFavorita(llena, 'nueva')).toHaveLength(MAX_FAVORITAS);
    expect(moverFavorita(['a', 'b', 'c'], 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moverFavorita(['a', 'b', 'c'], 'b', 1)).toEqual(['a', 'c', 'b']);
    expect(moverFavorita(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
    expect(moverFavorita(['a', 'b'], 'z', 1)).toEqual(['a', 'b']);
  });

  it('se guarda y se lee del dispositivo', () => {
    const datos = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => { datos.set(k, v); } });
    guardarFavoritas(['calc', 'calc', 'timer']);
    expect(datos.get(CLAVE_FAVORITAS)).toBe('["calc","timer"]');
    expect(leerFavoritas(['calc', 'timer'])).toEqual(['calc', 'timer']);
    expect(leerFavoritas(['timer'])).toEqual(['timer']);
    guardarPlegadas(['tiempo', 'nada' as never]);
    expect(leerPlegadas()).toEqual(['tiempo']);
    guardarPanelAbierto(false);
    expect(leerPanelAbierto(1920)).toBe(false);
  });

  it('sin almacenamiento, no se rompe', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } });
    expect(leerFavoritas()).toEqual([...FAVORITAS_DE_PARTIDA]);
    expect(() => guardarFavoritas(['a'])).not.toThrow();
    expect(leerPlegadas()).toEqual([]);
    expect(leerPanelAbierto(500)).toBe(false);
  });
});

describe('categorías plegadas y menú abierto', () => {
  it('plegadas: solo categorías que existen', () => {
    expect(plegadasDe(JSON.stringify(['numeros', 'x', 'numeros']))).toEqual(['numeros']);
    expect(plegadasDe(null)).toEqual([]);
    expect(alternarPlegada(['numeros'], 'numeros')).toEqual([]);
    expect(alternarPlegada([], 'dinero')).toEqual(['dinero']);
  });

  it('de partida, abierto desde 1280 px y plegado por debajo; luego, lo elegido', () => {
    expect(panelAbiertoDe(null, 1280)).toBe(true);
    expect(panelAbiertoDe(null, 1024)).toBe(false);
    expect(panelAbiertoDe(null, 390)).toBe(false);
    expect(panelAbiertoDe('1', 390)).toBe(true);
    expect(panelAbiertoDe('0', 1920)).toBe(false);
  });
});
