/**
 * Las pruebas de forma del banco de «El avión de las frases» (docs/JUEGOS_DISENO.md, apartado 8, «Pruebas»): lo que
 * el código puede comprobar. La gramática (que no falte ninguna ordenación válida y que ninguna trampa forme otra frase
 * correcta) la revisa a mano un docente de inglés: es lo que el código no ve.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dibujoPorId } from '../../dibujos';
import { idsRepetidos } from '../../bancos';
import { FRASES_AVION } from './avion-banco';
import { DIBUJOS_A, DIBUJOS_AN, DIBUJOS_COLOR, DIBUJOS_GUSTOS, DIBUJOS_NUMEROS, DIBUJOS_TAMANO, FRASES_P12 } from './avion-p12';
import { FRASES_P34 } from './avion-p34';
import { FRASES_P56 } from './avion-p56';
import { REGLAS_AVION, textoRegla } from './avion-reglas';
import { fichasDe, normal, palabrasDe, type FraseAvion } from './avion-tipos';

const ordenes = (f: FraseAvion) => [f.frase, ...(f.otras ?? [])];
const bolsa = (ws: readonly string[]) => ws.map(normal).sort().join(' ');
const dibujosDe = (f: FraseAvion): string[] => [
  ...(f.billete.dibujos ?? []).map(d => d.id),
  ...(f.billete.lugar ? [f.billete.lugar.cosa.id, f.billete.lugar.sitio] : []),
  ...Object.values(f.senales ?? {}).flatMap(s => (s.tipo === 'dibujo' ? [s.id] : [])),
];
/** Las palabras con mayúscula que se admiten en un globo: I, días, idiomas y nombres de lugar. */
const MAYUSCULAS = new Set(['I', 'English', 'French', 'TV', 'Everest', 'Saturday', 'Saturdays', 'Sundays', 'Sunday', 'Mondays', 'Monday']);

describe('banco de «El avión de las frases»', () => {
  it('cada tramo tiene las frases que pide la especificación', () => {
    expect(FRASES_P12.length).toBeGreaterThanOrEqual(150);
    expect(FRASES_P34.length).toBeGreaterThanOrEqual(80);
    expect(FRASES_P56.length).toBeGreaterThanOrEqual(90);
    expect(FRASES_AVION.every(f => f.tramos.every(t => t === 'p12' || t === 'p34' || t === 'p56'))).toBe(true);
  });

  it('los ids son únicos', () => {
    expect(idsRepetidos(FRASES_AVION)).toEqual([]);
  });

  it('cada firma tiene 4 frases o más (para emparejar a los dos equipos sin repetir)', () => {
    const n = new Map<string, number>();
    for (const f of FRASES_AVION) n.set(f.firma, (n.get(f.firma) ?? 0) + 1);
    const pocas = [...n].filter(([, k]) => k < 4);
    expect(pocas).toEqual([]);
  });

  it('toda ordenación aceptada usa exactamente las mismas palabras que la principal', () => {
    for (const f of FRASES_AVION) {
      const b = bolsa(palabrasDe(f.frase));
      for (const o of ordenes(f)) expect(bolsa(palabrasDe(o)), `${f.id}: ${o}`).toBe(b);
      // Sin repetir una ordenación
      const vistas = ordenes(f).map(o => palabrasDe(o).map(normal).join(' '));
      expect(new Set(vistas).size, f.id).toBe(vistas.length);
    }
  });

  it('la palabra dorada: solo desde 5.º, no es de la frase y sus ordenaciones son la frase más ella', () => {
    for (const f of FRASES_AVION) {
      if (!f.dorada) continue;
      expect(f.tramos, f.id).toEqual(['p56']);
      const base = palabrasDe(f.frase);
      expect(base.map(normal), f.id).not.toContain(normal(f.dorada.palabra));
      expect(f.dorada.en.length, f.id).toBeGreaterThan(0);
      for (const o of f.dorada.en) expect(bolsa(palabrasDe(o)), `${f.id}: ${o}`).toBe(bolsa([...base, f.dorada.palabra]));
    }
  });

  it('ninguna trampa aparece en una ordenación aceptada, ni es la dorada, y la palabra buena a la que imita sí está', () => {
    for (const f of FRASES_AVION) {
      const todas = new Set([...ordenes(f), ...(f.dorada?.en ?? [])].flatMap(o => palabrasDe(o).map(normal)));
      const vistas = new Set<string>();
      for (const t of f.trampas) {
        expect(t.palabra, f.id).not.toMatch(/\s/);
        expect(todas.has(normal(t.palabra)), `${f.id}: trampa ${t.palabra}`).toBe(false);
        expect(vistas.has(normal(t.palabra)), `${f.id}: trampa repetida ${t.palabra}`).toBe(false);
        vistas.add(normal(t.palabra));
        if (t.bien) expect(todas.has(normal(t.bien)), `${f.id}: ${t.bien}`).toBe(true);
      }
      expect(f.trampas.length, f.id).toBeGreaterThanOrEqual(1);
      expect(f.trampas.length, f.id).toBeLessThanOrEqual(3);
    }
  });

  it('cada frase tiene de 2 a 9 palabras y entre 3 y 12 globos', () => {
    for (const f of FRASES_AVION) {
      const n = palabrasDe(f.frase).length;
      expect(n, f.id).toBeGreaterThanOrEqual(2);
      expect(n, f.id).toBeLessThanOrEqual(9);
      const globos = n + f.trampas.length + (f.dorada ? 1 : 0) + 1;
      expect(globos, f.id).toBeLessThanOrEqual(12);
      if (f.tramos.includes('p12')) expect(n, f.id).toBeLessThanOrEqual(4);
    }
  });

  it('cada regla usada existe, en los tres idiomas, de una línea y sin rayas largas', () => {
    const usadas = new Set(FRASES_AVION.flatMap(f => [...f.trampas.map(t => t.regla), ...(f.patron ? [f.patron.regla] : [])]));
    for (const r of usadas) expect(REGLAS_AVION[r], r).toBeTruthy();
    for (const [id, r] of Object.entries(REGLAS_AVION)) {
      for (const idioma of ['es', 'ca', 'en'] as const) {
        expect(r[idioma].trim(), `${id} ${idioma}`).not.toBe('');
        expect(r[idioma], `${id} ${idioma}`).not.toMatch(/[—–]/);
        // 15 palabras como mucho (el ejemplo cuenta como dos)
        const n = r[idioma].replace(/\{ej\}/g, 'x x').split(/\s+/).filter(Boolean).length;
        expect(n, `${id} ${idioma}: ${r[idioma]}`).toBeLessThanOrEqual(15);
      }
    }
  });

  it('las reglas se rellenan sin dejar huecos y caben en una línea', () => {
    for (const f of FRASES_AVION) {
      if (f.patron) {
        for (const idioma of ['es', 'ca', 'en'] as const) {
          const txt = textoRegla(f.patron.regla, idioma, { ej: f.patron.ej });
          expect(txt, f.id).not.toMatch(/[{}]/);
          expect(txt.split(/\s+/).filter(Boolean).length, `${f.id} ${idioma}: ${txt}`).toBeLessThanOrEqual(15);
        }
      }
      for (const t of f.trampas) {
        for (const idioma of ['es', 'ca', 'en'] as const) {
          const txt = textoRegla(t.regla, idioma, { w: t.palabra, bien: t.bien, ej: t.ej });
          expect(txt, `${f.id} ${t.regla}`).not.toMatch(/[{}]/);
          expect(txt, `${f.id} ${t.regla}`).not.toMatch(/:\s*\.$/);
          // Una línea: 15 palabras como mucho, ya con su ejemplo
          expect(txt.split(/\s+/).filter(Boolean).length, `${f.id} ${idioma}: ${txt}`).toBeLessThanOrEqual(15);
        }
      }
    }
  });

  it('cada dibujo existe en el catálogo', () => {
    for (const f of FRASES_AVION) {
      for (const id of dibujosDe(f)) {
        expect(existsSync(resolve(__dirname, `../../../../../public/ilustraciones/${id}.webp`)), `${f.id}: ${id}`).toBe(true);
      }
    }
  });

  it('en 1.º y 2.º, los dibujos de las plantillas tienen un nombre inglés que nadie duda, de una palabra', () => {
    const todos = [...DIBUJOS_NUMEROS, ...DIBUJOS_TAMANO, ...DIBUJOS_COLOR.map(x => x[0]), ...DIBUJOS_A, ...DIBUJOS_AN, ...DIBUJOS_GUSTOS];
    for (const id of todos) {
      const d = dibujoPorId(id);
      expect(d, id).toBeTruthy();
      expect(d!.en.ambigua, id).toBe(false);
      expect(d!.en.incontable ?? false, id).toBe(false);
      expect(d!.en.palabra, id).not.toMatch(/\s/);
    }
    for (const id of DIBUJOS_A) expect(dibujoPorId(id)!.en.sonidoVocal, id).toBe(false);
    for (const id of DIBUJOS_AN) expect(dibujoPorId(id)!.en.sonidoVocal, id).toBe(true);
    // Cada globo de 1.º y 2.º que tiene señal es una palabra de la frase o una trampa
    for (const f of FRASES_P12) {
      const palabras = new Set([...palabrasDe(f.frase), ...f.trampas.map(t => t.palabra)].map(normal));
      for (const w of Object.keys(f.senales ?? {})) expect(palabras.has(normal(w)), `${f.id}: ${w}`).toBe(true);
    }
  });

  it('sin nombres de personas: las mayúsculas son solo I, días, idiomas y lugares', () => {
    for (const f of FRASES_AVION) {
      const ws = [...ordenes(f), ...(f.dorada?.en ?? [])].flatMap(palabrasDe).concat(f.trampas.map(t => t.palabra));
      for (const w of ws) if (/^[A-Z]/.test(w)) expect(MAYUSCULAS.has(w), `${f.id}: ${w}`).toBe(true);
    }
  });

  it('las funciones se leen bien y ningún trozo se queda sin palabras', () => {
    for (const f of FRASES_AVION) for (const o of [...ordenes(f), ...(f.dorada?.en ?? [])]) expect(fichasDe(o).length, `${f.id}: ${o}`).toBeGreaterThan(0);
  });

  it('el patrón nombra palabras de la frase', () => {
    for (const f of FRASES_AVION) {
      if (!f.patron) continue;
      const ws = new Set(palabrasDe(f.frase).map(normal));
      for (const c of f.patron.claves) expect(ws.has(normal(c)), `${f.id}: ${c}`).toBe(true);
    }
  });
});
