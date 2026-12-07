import { describe, expect, it } from 'vitest';
import { DEFINICIONES_PIEZAS, HERRAMIENTAS_NUEVAS, RECURSOS_PIZARRA } from './registroManipulativos';
import { CATEGORIAS } from '../../lib/manipulativos/tipos';
import { FAVORITAS_DE_PARTIDA } from '../../lib/recursosPizarra';

const BASE = ['timer', 'wheel', 'calc', 'noise', 'embed', 'clock', 'stopwatch', 'traffic', 'dice', 'symbols', 'note', 'score', 'groups', 'qr', 'agenda'];

describe('lo que el menú lateral de la pizarra puede añadir', () => {
  it('cada recurso tiene un identificador único y una categoría que existe', () => {
    const ids = RECURSOS_PIZARRA.map(r => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of RECURSOS_PIZARRA) expect(CATEGORIAS).toContain(r.categoria);
  });

  it('las herramientas nuevas no repiten el tipo de una de siempre ni entre ellas', () => {
    const ids = HERRAMIENTAS_NUEVAS.map(h => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(BASE).not.toContain(id);
  });

  it('lo que abre una ventana abre una herramienta que existe', () => {
    const tipos = new Set([...BASE, ...HERRAMIENTAS_NUEVAS.map(h => h.id)]);
    for (const r of RECURSOS_PIZARRA) if (r.que.clase === 'ventana') expect(tipos.has(r.que.tipo), r.id).toBe(true);
    // Y cada herramienta nueva tiene su entrada en el menú
    for (const h of HERRAMIENTAS_NUEVAS) expect(RECURSOS_PIZARRA.some(r => r.que.clase === 'ventana' && r.que.tipo === h.id), h.id).toBe(true);
  });

  it('lo que pone piezas pone piezas que tienen definición y datos válidos', () => {
    for (const r of RECURSOS_PIZARRA) {
      if (r.que.clase !== 'piezas') continue;
      expect(r.que.piezas.length, r.id).toBeGreaterThan(0);
      for (const p of r.que.piezas) {
        const def = DEFINICIONES_PIEZAS[p.tipo];
        expect(def, `${r.id}: ${p.tipo}`).toBeDefined();
        if (def.datosValidos && p.datos) expect(def.datosValidos(p.datos), `${r.id}: ${p.tipo}`).toBeDefined();
      }
    }
  });

  it('la barra de abajo de partida son las quince de siempre, todas en el menú', () => {
    const ids = new Set(RECURSOS_PIZARRA.map(r => r.id));
    for (const id of FAVORITAS_DE_PARTIDA) expect(ids.has(id), id).toBe(true);
    expect([...FAVORITAS_DE_PARTIDA].sort()).toEqual([...BASE].sort());
  });
});
