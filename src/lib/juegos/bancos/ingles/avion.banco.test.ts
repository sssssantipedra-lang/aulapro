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
import { FRASES_E12 } from './avion-e12';
import { FRASES_E34 } from './avion-e34';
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
const MAYUSCULAS = new Set([
  'I', 'English', 'French', 'TV', 'Everest', 'Saturday', 'Saturdays', 'Sundays', 'Sunday', 'Mondays', 'Monday',
  // ESO: lugares, idiomas y orígenes
  'London', 'Spain', 'Paris', 'Italian', 'Japanese',
]);

/**
 * Frases inglesas correctas que la revisión del 2-12-2026 encontró formables con una trampa (la trampa, cogida detrás
 * de un principio aceptado, daba otra frase buena: «We are visiting our grandparents», «She finished her homework»).
 * Ninguna debe poder formarse: el juego castigaría a quien sabe inglés. Si se añade una frase con el mismo riesgo, va aquí.
 */
const CORRECTAS: readonly (readonly [id: string, frase: string])[] = [
  ['e12-grandparents', 'We are visiting our grandparents tomorrow'], ['e12-medicine', 'She studies medicine'],
  ['e12-tennis', 'Are you playing tennis tomorrow'], ['e12-new-house', "They aren't buying a new house"], ['e12-rain', 'It is raining'],
  ['e12-summer', 'What are you doing this summer'], ['e12-sister-come', 'Is your sister coming'], ['e12-late', 'We are late for school'],
  ['e12-dog-barking', 'The dog barked all night'], ['e12-walking-snow', 'While we walked home, it started to snow'],
  ['e12-homework', 'She finished her homework'], ['e12-school-yesterday', 'We went to school yesterday'],
  ['e12-station', 'Who met you at the station'], ['e12-phone-me', 'My brother phoned me'], ['e12-friends-weekend', 'I saw my friends'],
  ['e12-friends-weekend', "I don't see my friends at the weekend"], ['e12-museum-open', 'Is the museum open on Sunday'],
  ['e12-bed', 'She goes to bed early'], ['e12-project', 'He finishes his project today'], ['e12-sunny', 'It is sunny at the weekend'],
  ['e12-pilot', 'He is being a pilot'], ['e12-phoned', 'I slept when you phoned'],
  ['e34-five-years', 'I live here'], ['e34-already-film', 'We saw this film'], ['e34-sushi', 'I ate sushi'],
  ['e34-childhood', 'They knew each other'], ['e34-ill', 'She was ill'], ['e34-homework-yet', 'I finish my homework'],
  ['e34-japanese', 'If I have more time, I will learn Japanese'], ['e34-calls', 'If he called, I would tell him'],
  ['e34-asked', 'Will you help me if I ask'], ['e34-hello', 'If I saw her, I would say hello'],
  ['e34-looking-after', 'She looks after her little brother'], ['e34-camping', 'We went camping every summer'],
  ['e34-dark', 'I was afraid of the dark'], ['e34-paris', 'She lived in Paris'], ['e34-getting-up', 'She gets up early'],
  ['e34-getting-up', 'She got up early'], ['e34-city', 'He lives in a big city'], ['e34-city', 'He lived in a big city'],
  ['e34-left', 'She drives on the left'], ['e34-cinema', 'There is a cinema here'],
];

/** ¿Se puede formar `frase` con los globos de `f`, cogiendo una trampa detrás de un principio que el juego acepta? */
function formableConTrampa(f: FraseAvion, frase: string): boolean {
  const ws = frase.replace(/[.,?!]/g, '').split(/\s+/).filter(Boolean).map(normal);
  const quedan = [...palabrasDe(f.frase), ...f.trampas.map(t => t.palabra), ...(f.dorada ? [f.dorada.palabra] : [])].map(normal);
  for (const w of ws) {
    const k = quedan.indexOf(w);
    if (k < 0) return false;
    quedan.splice(k, 1);
  }
  const trampas = new Set(f.trampas.map(t => normal(t.palabra)));
  const ords = [...ordenes(f), ...(f.dorada?.en ?? [])].map(o => palabrasDe(o).map(normal));
  return ws.some((w, i) => trampas.has(w) && ords.some(o => ws.slice(0, i).every((x, k) => o[k] === x)));
}

describe('banco de «El avión de las frases»', () => {
  it('cada tramo tiene las frases que pide la especificación', () => {
    expect(FRASES_P12.length).toBeGreaterThanOrEqual(150);
    expect(FRASES_P34.length).toBeGreaterThanOrEqual(80);
    expect(FRASES_P56.length).toBeGreaterThanOrEqual(90);
    expect(FRASES_E12.length).toBeGreaterThanOrEqual(90);
    expect(FRASES_E34.length).toBeGreaterThanOrEqual(90);
    expect(FRASES_AVION.every(f => f.tramos.length === 1)).toBe(true);
    for (const [lista, tramo] of [[FRASES_P12, 'p12'], [FRASES_P34, 'p34'], [FRASES_P56, 'p56'], [FRASES_E12, 'e12'], [FRASES_E34, 'e34']] as const) {
      expect(lista.every(f => f.tramos[0] === tramo && f.id.startsWith(`${tramo}-`) && f.foco.startsWith(`${tramo}-`)), tramo).toBe(true);
    }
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
      expect(['p56', 'e12', 'e34'], f.id).toContain(f.tramos[0]);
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

  it('ninguna trampa forma con la pancarta una frase inglesa correcta de las ya encontradas', () => {
    const porId = new Map(FRASES_AVION.map(f => [f.id, f]));
    for (const [id, frase] of CORRECTAS) {
      const f = porId.get(id);
      expect(f, id).toBeTruthy();
      expect(formableConTrampa(f!, frase), `${id}: «${frase}»`).toBe(false);
    }
    // La comprobación sirve: con la trampa de antes, «We are visiting…» sí se formaba
    const antes: FraseAvion = { ...porId.get('e12-grandparents')!, trampas: [{ palabra: 'visiting', regla: 'going-base' }] };
    expect(formableConTrampa(antes, 'We are visiting our grandparents tomorrow')).toBe(true);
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

  it('las comas: solo detrás de una palabra que no es la última, y dos ordenaciones que empiezan igual las ponen igual', () => {
    for (const f of FRASES_AVION) {
      const os = [...ordenes(f), ...(f.dorada?.en ?? [])].map(fichasDe);
      for (const o of os) {
        expect(o[o.length - 1].coma, f.id).toBeUndefined();
        expect(o.every(x => !x.palabra.includes(',')), f.id).toBe(true);
      }
      // Lo colgado de la pancarta guarda la coma de la ordenación por la que va: no puede cambiar con otra
      for (const a of os) for (const b of os) {
        let k = 0;
        while (k < a.length && k < b.length && normal(a[k].palabra) === normal(b[k].palabra)) {
          if (k + 1 < a.length && k + 1 < b.length && normal(a[k + 1].palabra) === normal(b[k + 1].palabra)) expect(!!a[k].coma, `${f.id}: ${a[k].palabra}`).toBe(!!b[k].coma);
          k++;
        }
      }
    }
    // Las oraciones con if, when o while delante llevan su coma
    const conComa = FRASES_AVION.filter(f => [f.frase, ...(f.otras ?? [])].some(o => /,/.test(o)));
    expect(conComa.length).toBeGreaterThanOrEqual(30);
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
