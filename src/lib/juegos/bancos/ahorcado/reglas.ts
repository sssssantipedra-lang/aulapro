/**
 * El texto de las reglas de ortografía de «El ahorcado» (docs/JUEGOS_DISENO.md, apartado 16.6), de las tres lenguas
 * juntas: el castellano, en castellano (`reglas-es.ts`); el valenciano, en valenciano (`reglas-va.ts`); el inglés, en
 * el idioma de la interfaz (`reglas-en.ts`, en castellano, catalán e inglés), como en «Monstruos glotones».
 */
import type { Lang } from '../../../../i18n/core';
import { REGLAS_TEXTO_EN } from './reglas-en';
import { REGLAS_TEXTO_ES } from './reglas-es';
import { REGLAS_TEXTO_VA } from './reglas-va';
import type { IdReglaAhorcado, LenguaAhorcado, ReglaEn, ReglaEs, ReglaVa } from './tipos';

/** El texto de una regla para enseñarlo: en castellano y valenciano, en su lengua; en inglés, en el idioma de la app. */
export function textoRegla(lengua: LenguaAhorcado, regla: IdReglaAhorcado, idioma: Lang): string | null {
  if (lengua === 'es') return REGLAS_TEXTO_ES[regla as ReglaEs] ?? null;
  if (lengua === 'va') return REGLAS_TEXTO_VA[regla as ReglaVa] ?? null;
  const t = REGLAS_TEXTO_EN[regla as ReglaEn];
  return t ? t[idioma === 'ca' ? 'ca' : idioma === 'en' ? 'en' : 'es'] : null;
}
