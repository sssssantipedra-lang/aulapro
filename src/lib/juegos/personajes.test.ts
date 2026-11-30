import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { PERSONAJES, rutaAnimacion, personajesDeTipo, type AnimacionPersonaje } from './personajes';
import { CA, EN } from '../../i18n/tanda/juegos';

const PUBLICO = resolve(__dirname, '../../../public');

/** Ancho y alto de un WebP (VP8X, VP8L o VP8) leídos de su cabecera. */
function tamanoWebp(ruta: string): { w: number; h: number } {
  const b = readFileSync(ruta);
  expect(b.toString('ascii', 0, 4)).toBe('RIFF');
  expect(b.toString('ascii', 8, 12)).toBe('WEBP');
  const tipo = b.toString('ascii', 12, 16);
  if (tipo === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (tipo === 'VP8L') {
    const n = b.readUInt32LE(21);
    return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

describe('personajes de los juegos', () => {
  it('son 17, con ids únicos y sin el pistolero', () => {
    expect(PERSONAJES).toHaveLength(17);
    expect(new Set(PERSONAJES.map(p => p.id)).size).toBe(17);
    expect(PERSONAJES.some(p => /pistol|rifle/i.test(p.id))).toBe(false);
  });

  it('cada tira existe y mide lo que dice el manifiesto', () => {
    for (const p of PERSONAJES) {
      const anims: [AnimacionPersonaje, number][] = [['carrera', p.carrera.fotogramas], ['quieto', p.quieto.fotogramas]];
      if (p.accion) anims.push(['accion', p.accion.fotogramas]);
      for (const [a, n] of anims) {
        const { w, h } = tamanoWebp(resolve(PUBLICO, rutaAnimacion(p.id, a)));
        expect({ id: p.id, a, w, h }).toEqual({ id: p.id, a, w: p.ancho * n, h: p.alto });
      }
      expect(p.pies).toBeGreaterThan(p.alto / 2);
      expect(p.pies).toBeLessThanOrEqual(p.alto);
      expect(p.quieto.fotogramas).toBe(1);
      expect(p.carrera.fotogramas).toBeGreaterThanOrEqual(2);
    }
  });

  it('todas juntas pesan menos de 2 MB', () => {
    let total = 0;
    for (const p of PERSONAJES) {
      for (const a of ['carrera', 'quieto', 'accion'] as const) {
        if (a === 'accion' && !p.accion) continue;
        total += statSync(resolve(PUBLICO, rutaAnimacion(p.id, a))).size;
      }
    }
    expect(total).toBeLessThan(2 * 1024 * 1024);
  });

  it('cada nombre está en catalán y en inglés', () => {
    for (const p of PERSONAJES) {
      expect(CA[p.nombre], p.nombre).toBeTruthy();
      expect(EN[p.nombre], p.nombre).toBeTruthy();
    }
  });

  it('se pueden elegir solo criaturas, solo personas o mezcla', () => {
    const c = personajesDeTipo('criatura').length;
    const pe = personajesDeTipo('persona').length;
    expect(c).toBeGreaterThanOrEqual(4);
    expect(pe).toBeGreaterThanOrEqual(4);
    expect(c + pe).toBe(personajesDeTipo('mezcla').length);
  });
});
