/**
 * Pruebas del banco en castellano de «El ahorcado» (docs/JUEGOS_DISENO.md, apartado 16.10): 1.º y 2.º salen de los
 * dibujos (`es-p12.ts`) y de 3.º de Primaria a 4.º de ESO están escritos a mano (`es-p34.ts` a `es-e34.ts`), con las
 * reglas de la Ortografía de la RAE de 2010 en `reglas-es.ts`.
 */
import { describe, expect, it } from 'vitest';
import { firmasSinPareja, idsRepetidos } from '../../bancos';
import { dibujoPorId } from '../../dibujos';
import { quitarTildes, silabear } from '../../silabas';
import type { Tramo } from '../../tramos';
import {
  CATEGORIAS, LIMITES, MIN_POR_REGLA, MIN_REGLAS_POR_TRAMO, MINIMO_BANCO, REGLAS_ES, SALEN_SOLOS, TECLADO,
  firmaAhorcado, leerEscrita, letraBase, letrasDe, maxDefDe, type BancoEscrito, type EntradaAhorcado, type ReglaEs,
} from './tipos';
import { entradasP12Es, EXCLUIDAS_P12_ES, REGLAS_P12_ES } from './es-p12';
import { ES_P34 } from './es-p34';
import { ES_P56 } from './es-p56';
import { ES_E12 } from './es-e12';
import { ES_E34 } from './es-e34';
import { REGLAS_TEXTO_ES } from './reglas-es';

const ESCRITOS: readonly BancoEscrito<'es'>[] = [ES_P34, ES_P56, ES_E12, ES_E34];
const P12 = entradasP12Es();
const LEIDOS: { tramo: Tramo; entradas: EntradaAhorcado[] }[] = [
  { tramo: 'p12', entradas: P12 },
  ...ESCRITOS.map(b => ({ tramo: b.tramo as Tramo, entradas: b.entradas.map(e => leerEscrita('es', b.tramo, e)) })),
];
const TODAS = LEIDOS.flatMap(b => b.entradas);

/** Sin tildes, sin diéresis y en minúscula: «Pingüino» y «pinguino» son la misma palabra. */
const normal = (s: string): string => quitarTildes(s.toLocaleLowerCase('es')).replace(/ü/g, 'u');
const palabrasDe = (s: string): string[] => s.split(/\s+/).map(t => normal(t.replace(/[^\p{L}]/gu, ''))).filter(Boolean);

describe('El ahorcado, banco en castellano: forma', () => {
  it('los ids no se repiten', () => {
    expect(idsRepetidos(TODAS)).toEqual([]);
  });

  it('ninguna palabra sale en dos tramos ni dos veces en el mismo, ni dos que solo cambian por la tilde', () => {
    const visto = new Map<string, string>();
    const dobles: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      for (const e of entradas) {
        const k = normal(e.palabra);
        if (visto.has(k)) dobles.push(`${e.palabra} (${visto.get(k)} y ${tramo})`);
        else visto.set(k, tramo);
      }
    }
    expect(dobles).toEqual([]);
  });

  it('cada palabra va en minúscula, con letras del teclado castellano y del largo de su tramo', () => {
    const mal: string[] = [];
    for (const { tramo, entradas } of LEIDOS) {
      const { min, max } = LIMITES[tramo];
      for (const e of entradas) {
        const p = e.palabra;
        if (p !== p.toLocaleLowerCase('es')) mal.push(`${p}: mayúscula`);
        if (/\s|-/.test(p)) mal.push(`${p}: espacio o guion`);
        for (const c of p) {
          if (SALEN_SOLOS.includes(c)) continue;
          if (!/^\p{L}$/u.test(c)) mal.push(`${p}: «${c}» no es una letra`);
          const t = letraBase(c);
          if (!t || !TECLADO.es.includes(t)) mal.push(`${p}: «${c}» sin tecla`);
          if (/[àèìòùçïâêîôû]/.test(c)) mal.push(`${p}: «${c}» no es castellano`);
        }
        const n = letrasDe(p).length;
        if (n < min || n > max) mal.push(`${p}: ${n} letras en ${tramo}`);
        if (e.firma !== firmaAhorcado(p)) mal.push(`${p}: firma`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('la categoría existe y el dibujo, si lo hay, también', () => {
    const mal = TODAS.filter(e => !(e.categoria in CATEGORIAS) || (e.dibujo !== null && !dibujoPorId(e.dibujo))).map(e => e.palabra);
    expect(mal).toEqual([]);
  });

  it('1.º y 2.º no tienen definición (la pista es el dibujo) y cada palabra dice su dibujo', () => {
    for (const e of P12) {
      expect(e.definicion).toBeNull();
      expect(e.dibujo).not.toBeNull();
      expect(normal(dibujoPorId(e.dibujo!)!.es.palabra)).toBe(normal(e.palabra));
    }
    for (const x of EXCLUIDAS_P12_ES) expect(P12.some(e => e.palabra === x)).toBe(false);
    // Una regla de 1.º y 2.º que no llega a salir es una errata en la lista
    for (const p of Object.keys(REGLAS_P12_ES)) expect(P12.some(e => e.palabra === p), p).toBe(true);
  });
});

describe('El ahorcado, banco en castellano: definiciones', () => {
  it('cada definición cabe en su tramo, empieza en mayúscula, acaba en punto y no lleva rayas', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      const max = maxDefDe('es', b.tramo);
      for (const e of b.entradas) {
        const d = e.def.trim();
        const n = d.split(/\s+/).length;
        if (!d) mal.push(`${e.palabra}: sin definición`);
        if (n > max) mal.push(`${e.palabra}: ${n} palabras (${max} como mucho)`);
        if (!d.endsWith('.')) mal.push(`${e.palabra}: sin punto final`);
        if (d[0] !== d[0].toLocaleUpperCase('es')) mal.push(`${e.palabra}: minúscula al principio`);
        if (/[—–]/.test(d)) mal.push(`${e.palabra}: raya larga`);
      }
    }
    expect(mal).toEqual([]);
  });

  it('ninguna definición dice la palabra ni una de su familia (sus cinco primeras letras)', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      for (const e of b.entradas) {
        const raiz = normal(e.palabra).slice(0, 5);
        const delatan = palabrasDe(e.def).filter(t => t.startsWith(raiz) || t === normal(e.palabra));
        if (delatan.length) mal.push(`${e.palabra}: ${delatan.join(', ')}`);
      }
    }
    expect(mal).toEqual([]);
  });

  /**
   * La familia también va dentro o al final de la palabra («hiperenlace» y «enlace», «embarcación» y «barco»,
   * «polinomio» y «monomios»): ninguna palabra de la definición, de 4 letras o más, puede compartir con la respuesta un
   * trozo de 4 letras o más. No cuentan las terminaciones comunes de las dos (`TERMINACION`: -ción, -idad, -illa,
   * -ento, salvo que la palabra de la definición vaya entera dentro: «infracción» y «acción»), ni las coincidencias de
   * `SIN_FAMILIA`, revisadas a mano. No ve las familias de raíz corta o que cambia («humareda» y «humo», «aterrizaje» y
   * «tierra»): esas se revisan a mano.
   */
  const SIN_FAMILIA = new Set([
    'esconder|donde', 'argumento|resumen', 'contraseña|entrar', 'corriente|movimiento', 'trigonometria|triangulos',
    'burocracia|administracion', 'denotacion|diccionario', 'hidrogeno|oxigeno',
  ]);
  const TERMINACION = /^(?:[aiu]?cion|(?:i?l)?idad|illa|i?ento)$/;
  const trozoComun = (a: string, b: string): string => {
    let mejor = '';
    for (let i = 0; i < a.length; i++) {
      for (let j = i + mejor.length + 1; j <= a.length && b.includes(a.slice(i, j)); j++) mejor = a.slice(i, j);
    }
    return mejor;
  };

  it('ninguna definición lleva un trozo de la palabra de 4 letras o más (su familia por dentro), ni al revés', () => {
    const mal: string[] = [];
    for (const b of ESCRITOS) {
      for (const e of b.entradas) {
        const p = normal(e.palabra);
        for (const t of palabrasDe(e.def)) {
          if (t.length < 4 || SIN_FAMILIA.has(`${p}|${t}`)) continue;
          const c = trozoComun(p, t);
          if (c.length < 4) continue;
          const terminacion = TERMINACION.test(c) && p.endsWith(c) && t.replace(/e?s$/, '').endsWith(c) && !p.includes(t);
          if (!terminacion) mal.push(`${e.palabra}: ${t} (${c})`);
        }
      }
    }
    expect(mal).toEqual([]);
  });

  it('nada de nombres de personas ni de muerte, violencia, armas, enfermedades o religión', () => {
    const NOMBRES = ['lucia', 'pablo', 'marta', 'juan', 'maria', 'jose', 'ana', 'carlos', 'laura', 'pedro', 'sofia', 'hugo', 'martin', 'daniel', 'paula', 'alba', 'mario', 'julia', 'pepe', 'manolo'];
    const PROHIBIDAS = ['muerte', 'muerto', 'morir', 'muere', 'matar', 'guerra', 'batalla', 'arma', 'armas', 'pistola', 'fusil', 'sangre', 'enfermedad', 'cancer', 'dios', 'dioses', 'iglesia', 'religion', 'droga', 'carcel', 'cadaver', 'asesino', 'veneno'];
    const mal: string[] = [];
    for (const e of TODAS) {
      for (const t of [normal(e.palabra), ...palabrasDe(e.definicion ?? '')]) {
        if (NOMBRES.includes(t) || PROHIBIDAS.includes(t)) mal.push(`${e.palabra}: ${t}`);
      }
    }
    expect(mal).toEqual([]);
  });
});

describe('El ahorcado, banco en castellano: los dos equipos', () => {
  it('cada tramo llega al mínimo en cada foco', () => {
    for (const { tramo, entradas } of LEIDOS) {
      const focos = tramo === 'p12' ? ['cortas', 'largas'] : ['vocabulario', 'ortografia'];
      for (const f of focos) {
        const n = entradas.filter(e => e.foco === f).length;
        expect(n, `${tramo} ${f}`).toBeGreaterThanOrEqual(MINIMO_BANCO[tramo].porFoco);
      }
    }
  });

  it('cada palabra tiene pareja de firma en su tramo y su foco', () => {
    for (const { tramo, entradas } of LEIDOS) {
      for (const f of new Set(entradas.map(e => e.foco))) {
        expect(firmasSinPareja(entradas.filter(e => e.foco === f)), `${tramo} ${f}`).toEqual([]);
      }
    }
  });
});

describe('El ahorcado, banco en castellano: ortografía', () => {
  it('cada regla tiene su texto, de una línea, y no hay textos de reglas que no existen', () => {
    expect(Object.keys(REGLAS_TEXTO_ES).sort()).toEqual([...REGLAS_ES].sort());
    for (const r of REGLAS_ES) {
      const t = REGLAS_TEXTO_ES[r];
      expect(t.split(/\s+/).length, r).toBeLessThanOrEqual(15);
      expect(t.endsWith('.'), r).toBe(true);
      expect(/[—–\n]/.test(t), r).toBe(false);
    }
  });

  it('en los tramos escritos, cada regla sale 3 veces o más y cada tramo tiene 6 reglas o más', () => {
    for (const { tramo, entradas } of LEIDOS.filter(b => b.tramo !== 'p12')) {
      const cuenta = new Map<string, number>();
      for (const e of entradas) if (e.regla) cuenta.set(e.regla, (cuenta.get(e.regla) ?? 0) + 1);
      expect(cuenta.size, tramo).toBeGreaterThanOrEqual(MIN_REGLAS_POR_TRAMO);
      for (const [r, n] of cuenta) expect(n, `${tramo} ${r}`).toBeGreaterThanOrEqual(MIN_POR_REGLA);
    }
  });

  /** Lo que tiene que tener la palabra para que su regla venga a cuento. */
  const PATRON: Record<ReglaEs, RegExp> = {
    'b-mb': /mb/, 'b-bl-br': /b[lr]/, 'b-bu-bur-bus': /^(bu|bur|bus)/, 'b-bir': /bir$/, 'b-aba': /aba/, 'b-bilidad': /bilidad$/, 'b-uso': /b/,
    'v-nv': /nv/, 'v-adjetivo': /(avo|ava|ave|evo|eva|eve|ivo|iva)s?$/, 'v-uso': /v/,
    'h-hue-hie': /h(ue|ie)/, 'h-hum': /^hum[aeiou]/, 'h-prefijo': /^(hidr|hiper|hipo|hexa|hepta|hect|hemi|homo|hetero)/,
    'h-intercalada': /[^c]h|^.+h/, 'h-uso': /h/,
    'g-gen-geo': /ge[no]/, 'g-gue-gui': /gu[ei]/, 'g-dieresis': /gu[ei]/, 'j-aje-jero': /(aje|jero|jera)s?$/, 'j-uso': /j/,
    'll-illo': /ill[oa]s?$/, 'y-final': /y$/, 'y-uso': /y/, 'll-uso': /ll/,
    'c-ce-ci': /c[eéií]/, 'z-za-zo-zu': /z(?![eéií])/, 'z-plural': /ces$/, qu: /qu/, cc: /cc/, 'x-ex': /^ex/, 'x-uso': /x/,
    rr: /rr/, 'r-tras-nls': /[nls]r/, 'm-pb': /m[pb]/,
  };

  it('la palabra tiene lo que dice su regla', () => {
    const mal = TODAS.filter(e => e.regla && !PATRON[e.regla as ReglaEs].test(normal(e.palabra))).map(e => `${e.palabra} (${e.regla})`);
    expect(mal).toEqual([]);
  });

  it('la diéresis se ve en la palabra', () => {
    const mal = TODAS.filter(e => e.regla === 'g-dieresis' && !/gü[eéií]/.test(e.palabra)).map(e => e.palabra);
    expect(mal).toEqual([]);
  });

  it('la h intercalada va dentro de la palabra y no es la de «ch»', () => {
    const mal = TODAS.filter(e => e.regla === 'h-intercalada' && ![...e.palabra].some((c, i) => c === 'h' && i > 0 && e.palabra[i - 1] !== 'c')).map(e => e.palabra);
    expect(mal).toEqual([]);
  });
});

describe('El ahorcado, banco en castellano: sílabas', () => {
  it('cada palabra se parte en sílabas que vuelven a formarla, todas con vocal', () => {
    const mal: string[] = [];
    for (const e of TODAS) {
      const s = silabear(e.palabra);
      if (s.join('') !== e.palabra) mal.push(`${e.palabra}: ${s.join('-')}`);
      if (s.some(x => !/[aeiouáéíóúü]|y$/.test(x))) mal.push(`${e.palabra}: ${s.join('-')}`);
    }
    expect(mal).toEqual([]);
  });

  it('las palabras con hiato, h, prefijo o diéresis se parten bien', () => {
    const CASOS: [string, string][] = [
      ['koala', 'ko-a-la'], ['búho', 'bú-ho'], ['cohete', 'co-he-te'], ['pingüino', 'pin-güi-no'],
      ['zanahoria', 'za-na-ho-ria'], ['submarino', 'sub-ma-ri-no'], ['sonreír', 'son-re-ír'], ['ungüento', 'un-güen-to'],
    ];
    const enBanco = new Set(TODAS.map(e => e.palabra));
    for (const [p, s] of CASOS) {
      if (!enBanco.has(p)) continue;
      expect(silabear(p).join('-'), p).toBe(s);
    }
    expect(CASOS.filter(([p]) => enBanco.has(p)).length).toBeGreaterThanOrEqual(4);
  });
});
