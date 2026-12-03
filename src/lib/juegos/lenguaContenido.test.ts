// @vitest-environment jsdom
/**
 * La lengua de las tarjetas (lib/juegos/lenguaContenido.ts): la de partida sigue a la app, se recuerda con los demás
 * ajustes y vuelve a castellano si el contenido no está en valenciano.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cambiarTramo, guardarAjustesJuego, leerAjustesJuego, propiasDe, sanearAjustes, type DefinicionAjustes } from './ajustes';
import { CLAVE_LENGUA, idiomaDeLaPartida, langDe, lenguaDeAjustes, lenguaDePartida, lenguaPosible, opcionLengua } from './lenguaContenido';
import { coleccionEn, nombreEjemplar, teValencia } from './bancos/ciencias';
import { coleccion, criterio, caja } from './bancos/ciencias/tipos';

const def = (dePartida: 'es' | 'va'): DefinicionAjustes => ({
  juego: 'prueba-lengua',
  tramos: ['p12', 'p34', 'p56'],
  focos: { p12: [{ id: 'a', nombre: 'A' }], p34: [{ id: 'b', nombre: 'B' }], p56: [{ id: 'c', nombre: 'C' }] },
  duracion: { titulo: 'Rondas', opciones: [{ id: 5, nombre: '5' }] },
  propias: [opcionLengua({ dePartida, ejemplos: { es: 'Ballena', va: 'Balena' }, soloEn: ['p12', 'p34'] })],
});

afterEach(() => localStorage.clear());

describe('la lengua de las tarjetas', () => {
  it('la pantalla de la partida va en la lengua de las tarjetas; con la app en inglés y en castellano, en inglés', () => {
    expect(idiomaDeLaPartida('va', 'es')).toBe('ca');
    expect(idiomaDeLaPartida('va', 'ca')).toBe('ca');
    expect(idiomaDeLaPartida('va', 'en')).toBe('ca');
    expect(idiomaDeLaPartida('es', 'es')).toBe('es');
    expect(idiomaDeLaPartida('es', 'ca')).toBe('es');
    expect(idiomaDeLaPartida('es', 'en')).toBe('en');
  });

  it('de partida, valenciano con la app en catalán y castellano con la app en castellano o en inglés', () => {
    expect(lenguaDePartida('ca')).toBe('va');
    expect(lenguaDePartida('es')).toBe('es');
    expect(lenguaDePartida('en')).toBe('es');
    expect(lenguaDePartida(undefined)).toBe('es');
    expect(sanearAjustes(def('va'), null, 'p34').propias[CLAVE_LENGUA]).toBe('va');
    expect(sanearAjustes(def('es'), null, 'p34').propias[CLAVE_LENGUA]).toBe('es');
  });

  it('es un ajuste con su ejemplo, castellano y valenciano, y solo sale en los tramos con valenciano', () => {
    const o = opcionLengua({ dePartida: 'es', ejemplos: { es: 'Ballena', va: 'Balena' } });
    expect(o.titulo).toBe('Lengua de las tarjetas');
    expect(o.opciones.map(x => [x.id, x.nombre, x.ejemplo])).toEqual([['es', 'Castellano', 'Ballena'], ['va', 'Valenciano', 'Balena']]);
    expect(propiasDe(def('es'), 'p34').map(x => x.clave)).toEqual([CLAVE_LENGUA]);
    expect(propiasDe(def('es'), 'p56')).toEqual([]);
  });

  it('se recuerda con los demás ajustes, también al cambiar de tramo y aunque la app cambie de idioma', () => {
    const a = sanearAjustes(def('es'), null, 'p34');
    const va = { ...a, propias: { ...a.propias, [CLAVE_LENGUA]: 'va' } };
    expect(cambiarTramo(def('es'), va, 'p12').propias[CLAVE_LENGUA]).toBe('va');
    guardarAjustesJuego(def('es'), va);
    expect(leerAjustesJuego(def('es'), 'p12').propias[CLAVE_LENGUA]).toBe('va');
    // Lo elegido manda sobre la lengua de la app
    const es = { ...a, propias: { ...a.propias, [CLAVE_LENGUA]: 'es' } };
    guardarAjustesJuego(def('va'), es);
    expect(leerAjustesJuego(def('va'), 'p34').propias[CLAVE_LENGUA]).toBe('es');
  });

  it('lo guardado que no es una lengua vuelve a la de partida', () => {
    localStorage.setItem('aulapro_prueba-lengua', JSON.stringify({ tramo: 'p34', propias: { [CLAVE_LENGUA]: 'fr' } }));
    expect(leerAjustesJuego(def('va'), 'p34').propias[CLAVE_LENGUA]).toBe('va');
    expect(lenguaDeAjustes({ propias: { [CLAVE_LENGUA]: 7 } }, 'es')).toBe('es');
    expect(lenguaDeAjustes({ propias: {} }, 'va')).toBe('va');
  });

  it('el contenido en valenciano lleva su lang; si no está en valenciano, se juega en castellano', () => {
    expect(langDe('va')).toBe('ca-ES-valencia');
    expect(langDe('es')).toBe('es-ES');
    expect(lenguaPosible('va', () => true)).toBe('va');
    expect(lenguaPosible('va', () => false)).toBe('es');
    expect(lenguaPosible('es', () => false)).toBe('es');
  });
});

describe('una colección sin el valenciano entero se juega en castellano', () => {
  const sinVa = coleccion({
    id: 'prueba', tramo: 'p34', nombre: 'Prueba', ejemplo: '🧪',
    criterios: [criterio('c', 'Criterio', '¡Ahora!', [caja('a', 'A', '🅰️', 'Rasgo A'), caja('b', 'B', '🅱️', 'Rasgo B')])],
    ejemplares: [['uno', 'Uno', '', 'a'], ['dos', 'Dos', '', 'b']],
    doradas: [['uno', 'c', 'Nota']],
  });

  it('sin `va`, la copia es la de castellano', () => {
    expect(teValencia(sinVa)).toBe(false);
    expect(coleccionEn(sinVa, 'va')).toBe(sinVa);
    expect(nombreEjemplar(sinVa.ejemplares[0], 'va')).toBe('Uno');
  });

  it('con un solo texto sin traducir (una nota), también', () => {
    const casi = {
      ...sinVa, va: { nombre: 'Prova' },
      criterios: sinVa.criterios.map(cr => ({ ...cr, va: { nombre: 'Criteri', regla: 'Ara!' }, cajas: cr.cajas.map(x => ({ ...x, va: { etiqueta: x.etiqueta, rasgo: 'Tret' } })) })),
      ejemplares: sinVa.ejemplares.map(e => ({ ...e, nombre: { es: e.nombre.es, va: e.nombre.es } })),
    };
    expect(teValencia(casi)).toBe(false);
    expect(coleccionEn(casi, 'va').lengua).toBeUndefined();
    const entera = { ...casi, doradas: casi.doradas.map(d => ({ ...d, va: 'Nota en valencià' })) };
    expect(teValencia(entera)).toBe(true);
    expect(coleccionEn(entera, 'va').doradas[0].nota).toBe('Nota en valencià');
  });
});
