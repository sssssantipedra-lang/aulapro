/**
 * Los ajustes de «¡Al cajón!»: el nombre de cada colección y la colección de una partida nueva (con la revancha).
 */
import { describe, expect, it } from 'vitest';
import { MEZCLA } from './ajustes';
import { DEF_CAJON, coleccionDePartida, defCajon, lenguaDeTramo } from './cajonAjustes';
import { pareceCastellano } from './bancos/ciencias/sinCastellano';
import { dificilesDePartida, nuevaPartidaCajon, reducirCajon, delantera, criterioActual, ejemplarDe } from './cajon';
import { COLECCIONES, coleccionPorId } from './bancos/ciencias';

describe('el nombre de cada colección en los ajustes', () => {
  it('dice los criterios si su nombre no los dice ya, sin dos veces dos puntos', () => {
    const todos = Object.values(DEF_CAJON.focos).flat();
    expect(todos.find(f => f.id === 'p12-animales')?.nombre).toBe('Animales: qué come · cómo nace');
    expect(todos.find(f => f.id === 'p56-materiales')?.nombre).toBe('Materiales: la corriente y el imán');
    for (const f of todos) expect(f.nombre.split(':').length).toBeLessThanOrEqual(2);
  });

  it('con las tarjetas en valenciano, el nombre va en valenciano, también los criterios, sin una palabra en castellano', () => {
    const todos = Object.values(defCajon({ lengua: 'va' }).focos).flat();
    expect(todos.find(f => f.id === 'p12-animales')?.nombre).toBe('Animals: què menja · com naix');
    expect(todos.find(f => f.id === 'p12-seres')?.nombre).toBe('Éssers vius i coses: viu o no viu · natural o fet per persones');
    expect(todos.find(f => f.id === 'p56-materiales')?.nombre).toBe('Materials: el corrent i l’imant');
    for (const f of todos) {
      expect(f.nombre.split(':').length).toBeLessThanOrEqual(2);
      expect(pareceCastellano(f.nombre), f.nombre).toEqual([]);
    }
  });
});

describe('la lengua de las tarjetas en los ajustes', () => {
  it('es un ajuste propio de todos los tramos, con la voz de su lengua; de partida, la que se le pida', () => {
    const d = defCajon({ lengua: 'va', dePartida: 'va' });
    const o = d.propias!.find(x => x.clave === 'lengua')!;
    expect(o.soloEn).toEqual(['p12', 'p34', 'p56', 'e12', 'e34']);
    expect(o.dePartida).toBe('va');
    expect(d.idiomaVoz).toBe('va');
    expect(DEF_CAJON.idiomaVoz).toBe('es');
  });
});

describe('la colección de una partida nueva', () => {
  it('la lengua que vale en cada tramo: la elegida si todas sus colecciones la tienen (hoy, los cinco)', () => {
    for (const t of ['p12', 'p34', 'p56', 'e12', 'e34'] as const) {
      expect(lenguaDeTramo(t, 'va'), t).toBe('va');
      expect(lenguaDeTramo(t, 'es'), t).toBe('es');
    }
    // Los nombres de las colecciones son contenido: llevan su lang y no se traducen
    expect(defCajon({ lengua: 'va' }).langFocos).toBe('ca-ES-valencia');
    expect(defCajon({ lengua: 'es' }).langFocos).toBe('es-ES');
  });

  it('con «Al azar», una del tramo; con una elegida, esa', () => {
    const vistas = new Set<string>();
    for (let k = 0; k < 20; k++) vistas.add(coleccionDePartida({ tramo: 'p34', foco: MEZCLA }, k / 20).id);
    expect([...vistas].sort()).toEqual(COLECCIONES.p34.map(c => c.id).sort());
    expect(coleccionDePartida({ tramo: 'p34', foco: 'p34-materia' }, 0.9).id).toBe('p34-materia');
    // Una elegida de otro tramo (ajustes de antes): la primera del tramo
    expect(coleccionDePartida({ tramo: 'p34', foco: 'e12-rocas' }, 0.9).id).toBe(COLECCIONES.p34[0].id);
  });

  it('la revancha con «Al azar» juega la colección de las difíciles, y trae las falladas', () => {
    const estados = coleccionPorId('p34-materia')!;
    // Una partida en la que el rojo falla todo lo que le cae
    let p = nuevaPartidaCajon({ coleccion: estados, semilla: 7 });
    for (let t = 16; t < 20_000; t += 16) {
      p = reducirCajon(p, { tipo: 'tick', ahora: t });
      const d = delantera(p.equipos[0]);
      if (d) {
        const buena = ejemplarDe(estados, d.ej).rasgos[d.crit];
        const mala = criterioActual(p).cajas.find(c => c.valor !== buena)!.valor;
        p = reducirCajon(p, { tipo: 'clasificar', equipo: 0, caja: mala });
      }
    }
    const dificiles = dificilesDePartida(p);
    expect(dificiles.length).toBeGreaterThan(0);
    // Sea cual sea el sorteo, la revancha es de esa colección y las difíciles entran
    for (let k = 0; k < 10; k++) {
      const c = coleccionDePartida({ tramo: 'p34', foco: MEZCLA }, k / 10, dificiles);
      expect(c.id).toBe(estados.id);
      const q = nuevaPartidaCajon({ coleccion: c, semilla: 100 + k, revancha: dificiles });
      expect(q.revancha.length).toBeGreaterThan(0);
      const ids = new Set(dificiles.map(x => x.split('|')[1]));
      expect(q.equipos[0].cola.some(x => ids.has(x.ej))).toBe(true);
    }
    // Unas difíciles de otro tramo no cambian la colección
    expect(coleccionDePartida({ tramo: 'e12', foco: 'e12-rocas' }, 0, dificiles).id).toBe('e12-rocas');
  });
});
