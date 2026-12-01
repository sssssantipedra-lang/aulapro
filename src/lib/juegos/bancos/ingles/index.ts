/**
 * El banco de «Monstruos glotones» (30-11-2026): los menús de los cinco tramos. Se carga solo con el juego.
 */
import { MENUS_E12 } from './menus-e12';
import { MENUS_E34 } from './menus-e34';
import { MENUS_P12 } from './menus-p12';
import { MENUS_P34 } from './menus-p34';
import { MENUS_P56 } from './menus-p56';
import type { MenuMonstruo } from './tipos';

export type { CategoriaMonstruo, CosaMonstruo, MenuMonstruo, Texto3, TipoMenu } from './tipos';

export const MENUS_MONSTRUOS: readonly MenuMonstruo[] = [...MENUS_P12, ...MENUS_P34, ...MENUS_P56, ...MENUS_E12, ...MENUS_E34];
