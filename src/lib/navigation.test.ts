import { CORRECCION_CON_IA } from './correccionIA';
import { ACTIVIDADES_CON_MOVILES } from './actividadesMoviles';
import { describe, it, expect } from 'vitest';
import { HUBS, hubTarget, reachableSections, hubOf, hubEnMenu, isCurrent, NAV_GROUPS, NAV_APOYO, NAV_EF, navGroupsFor } from './navigation';
import type { Section } from '../types';

const ALL: Section[] = [
  'dashboard', 'classes', 'agenda', 'evaluar', 'evalfoto', 'rubrics', 'dianas', 'registros', 'diana', 'history', 'notebook', 'profile',
  'sec-classroom', 'share', 'classroom-live', 'attendance', 'documentos', 'reports', 'selfassess', 'audit', 'records',
  'learning-situations', 'sesiones', 'resources', 'meetings', 'trainings', 'seating', 'enclase', 'actitud',
];
const APOYO: Section[] = ['apoyo-registro', 'apoyo-alumnado', 'apoyo-agenda-visual'];

describe('menú', () => {
  it('no se pierde ninguna pantalla y ninguna sale dos veces', () => {
    const r = reachableSections();
    expect(new Set(r).size).toBe(r.length);
    expect([...r].sort()).toEqual(ALL.filter(s => (CORRECCION_CON_IA || s !== 'evalfoto') && (ACTIVIDADES_CON_MOVILES || (s !== 'classroom-live' && s !== 'selfassess')) && s !== 'audit').sort());
    // Las de PT y AL, en su menú
    expect(reachableSections('apoyo')).toEqual(expect.arrayContaining(APOYO));
  });

  it('todo está a la vista: 9 entradas con color y Configuración abajo', () => {
    expect(NAV_GROUPS.filter(g => !g.pie).flatMap(g => g.items)).toHaveLength(9);
    expect(NAV_GROUPS.filter(g => g.pie).flatMap(g => g.items).map(e => e.id)).toEqual(['profile']);
  });

  it('el profesorado de PT y AL tiene su propio menú: el apoyo, lo común y la pizarra', () => {
    expect(navGroupsFor('aula')).toBe(NAV_GROUPS);
    expect(navGroupsFor('apoyo')).toBe(NAV_APOYO);
    const r = reachableSections('apoyo');
    expect(new Set(r).size).toBe(r.length);
    // Lo de cada alumno va en su página, no en el menú (6-10-2026)
    expect(NAV_APOYO[0].items.map(e => e.id)).toEqual(['dashboard', 'apoyo-registro', 'apoyo-alumnado', 'agenda']);
    expect(NAV_APOYO[1].items.map(e => e.id)).toEqual(['apoyo-agenda-visual', 'resources', 'sec-classroom']);
    expect(r).not.toContain('apoyo-alumno');
    expect(r).toEqual(expect.arrayContaining(['agenda', 'apoyo-agenda-visual', 'resources', 'sec-classroom', 'meetings', 'trainings', 'profile']));
    // Nada de lo de tutoría
    for (const s of ['classes', 'notebook', 'attendance', 'rubrics', 'reports', 'records', 'seating', 'share'] as Section[]) {
      expect(r).not.toContain(s);
    }
    expect(reachableSections()).not.toContain('apoyo-alumnado');
    // Todo va suelto: sin pestañas de apartados que ese menú no tiene
    expect(NAV_APOYO.flatMap(g => g.items).every(e => e.kind === 'link')).toBe(true);
    expect(hubEnMenu('resources', 'apoyo')).toBeUndefined();
    expect(hubEnMenu('resources', 'aula')?.id).toBe('documents');
    expect(hubOf('apoyo-alumnado')).toBeUndefined();
  });

  it('el de EF es el de aula con su apartado después del Inicio; ser tutor no cambia el menú', () => {
    expect(navGroupsFor('ef')).toBe(NAV_EF);
    expect(NAV_EF[0].items.map(e => e.id).slice(0, 2)).toEqual(['dashboard', 'ef']);
    const r = reachableSections('ef');
    expect(new Set(r).size).toBe(r.length);
    expect(r).toEqual(expect.arrayContaining([...reachableSections('aula'), 'ef-pista', 'ef-exentos']));
    expect(reachableSections('aula')).not.toContain('ef-pista');
    expect(hubEnMenu('ef-pista', 'ef')?.id).toBe('ef');
    expect(hubEnMenu('ef-pista', 'aula')).toBeUndefined();
  });

  it('Educación Física se abre en su portada y reparte sus pantallas en cuatro temas', () => {
    const ef = HUBS.find(h => h.id === 'ef')!;
    expect(ef.portada).toBe(true);
    expect(hubTarget(ef)).toBe('ef-inicio');
    expect(ef.tabs[0]).toEqual({ id: 'ef-inicio', label: 'Resumen' });
    const grupos = Object.keys(ef.grupos!);
    expect(grupos).toHaveLength(4);
    // Todas las demás pantallas pertenecen a un tema que existe, y ningún tema está vacío
    for (const tab of ef.tabs.slice(1)) expect(grupos).toContain(tab.grupo);
    for (const g of grupos) expect(ef.tabs.filter(tab => tab.grupo === g).length).toBeGreaterThanOrEqual(2);
    // No se pierde ninguna pantalla de las que había
    expect(reachableSections('ef')).toEqual(expect.arrayContaining([
      'ef-pista', 'ef-exentos', 'ef-pruebas', 'ef-equipos', 'ef-circuitos', 'ef-pizarra', 'ef-sda', 'ef-sesiones', 'ef-actividades', 'ef-material',
    ]));
  });

  it('cada pantalla agrupada marca su apartado como actual', () => {
    expect(hubOf('records')?.id).toBe('documents');
    expect(hubOf('seating')?.id).toBe('inclass');
    expect(hubOf('notebook')).toBeUndefined();
    const evaluar = NAV_GROUPS.flatMap(g => g.items).find(e => e.id === 'evaluate')!;
    expect(isCurrent(evaluar, 'diana')).toBe(true);
    expect(isCurrent(evaluar, 'reports')).toBe(false);
  });

  it('la página de un alumno de apoyo marca «Mi alumnado»', () => {
    const items = NAV_APOYO.flatMap(g => g.items);
    const alumnado = items.find(e => e.id === 'apoyo-alumnado')!;
    expect(isCurrent(alumnado, 'apoyo-alumno')).toBe(true);
    expect(items.filter(e => isCurrent(e, 'apoyo-alumno'))).toHaveLength(1);
  });
});

describe('menos apartados (28-12-2026)', () => {
  it('lo del centro va junto y se abre en la última usada', () => {
    const centro = HUBS.find(h => h.id === 'centro')!;
    expect(centro.tabs.map(x => x.id)).toEqual(['meetings', 'trainings', 'share']);
    expect(hubTarget(centro)).toBe('meetings');
    expect(hubEnMenu('share', 'aula')?.id).toBe('centro');
    expect(hubEnMenu('meetings', 'apoyo')).toBeUndefined();
  });

  it('lo que sale del menú se sigue abriendo: el registro, desde Configuración, y las autoevaluaciones, desde el Historial', async () => {
    const { enMenu, madreDe, nombreDePantalla } = await import('./navigation');
    for (const tipo of ['aula', 'ef', 'apoyo'] as const) {
      expect(enMenu('audit', tipo)).toBe(true);
      expect(nombreDePantalla('audit', tipo)).toBe('Registro de cambios');
    }
    expect(madreDe('audit')).toBe('profile');
    expect(enMenu('selfassess', 'aula')).toBe(true);
    expect(enMenu('selfassess', 'apoyo')).toBe(false);
    expect(enMenu('classroom-live', 'aula')).toBe(ACTIVIDADES_CON_MOVILES);
  });
});

describe('lo que necesita la dirección de cada pantalla (lib/ruta.ts)', () => {
  it('cada perfil tiene las pantallas de su menú y las que cuelgan de ellas', async () => {
    const { enMenu, madreDe } = await import('./navigation');
    expect(enMenu('notebook', 'aula')).toBe(true);
    expect(enMenu('notebook', 'apoyo')).toBe(false);
    expect(enMenu('ef-pista', 'ef')).toBe(true);
    expect(enMenu('ef-pista', 'aula')).toBe(false);
    expect(enMenu('apoyo-alumno', 'apoyo')).toBe(true);
    expect(enMenu('apoyo-alumno', 'aula')).toBe(false);
    expect(enMenu('evalfoto', 'aula')).toBe(CORRECCION_CON_IA);
    for (const tipo of ['aula', 'ef', 'apoyo'] as const) expect(enMenu('dashboard', tipo)).toBe(true);
    expect(madreDe('apoyo-alumno')).toBe('apoyo-alumnado');
    expect(madreDe('notebook')).toBeUndefined();
  });

  it('el nombre de una pantalla es el de su menú; el de una portada, el del apartado', async () => {
    const { nombreDePantalla } = await import('./navigation');
    expect(nombreDePantalla('notebook', 'aula')).toBe('Cuaderno de Notas');
    expect(nombreDePantalla('evaluar', 'aula')).toBe('Evaluar');
    expect(nombreDePantalla('rubrics', 'aula')).toBe('Rúbricas');
    expect(nombreDePantalla('ef-inicio', 'ef')).toBe('Educación Física');
    expect(nombreDePantalla('sec-classroom', 'apoyo')).toBe('Pizarra y herramientas');
    expect(nombreDePantalla('apoyo-alumno', 'apoyo')).toBe('Mi alumnado');
    expect(nombreDePantalla('notebook', 'apoyo')).toBeUndefined();
  });
});

describe('Recursos con portada y dos partes (2-12-2026)', () => {
  it('las partes cuelgan de Recursos: marcan su entrada del menú y su pestaña, y tienen su nombre', async () => {
    const { enMenu, madreDe, nombreDePantalla, pestanaDe, PARTES } = await import('./navigation');
    for (const parte of ['recursos-fichas', 'recursos-juegos'] as const) {
      expect(madreDe(parte)).toBe('resources');
      expect(pestanaDe(parte)).toBe('resources');
      expect(hubOf(parte)?.id).toBe('documents');
      expect(hubEnMenu(parte, 'aula')?.id).toBe('documents');
      // En PT y AL, Recursos va suelto en el menú, sin las pestañas de Documentos
      expect(hubEnMenu(parte, 'apoyo')).toBeUndefined();
      for (const tipo of ['aula', 'ef', 'apoyo'] as const) expect(enMenu(parte, tipo)).toBe(true);
      const documentos = NAV_GROUPS.flatMap(g => g.items).find(e => e.id === 'documents')!;
      expect(isCurrent(documentos, parte)).toBe(true);
      const recursosApoyo = NAV_APOYO.flatMap(g => g.items).find(e => e.id === 'resources')!;
      expect(isCurrent(recursosApoyo, parte)).toBe(true);
    }
    expect(nombreDePantalla('resources', 'aula')).toBe('Recursos');
    expect(nombreDePantalla('recursos-fichas', 'aula')).toBe('Fichas');
    expect(nombreDePantalla('recursos-juegos', 'apoyo')).toBe('Juegos para la clase');
    expect(PARTES.resources?.map(p => p.id)).toEqual(['recursos-fichas', 'recursos-juegos']);
    expect(pestanaDe('records')).toBe('records');
  });
});

describe('las partes de Recursos y sus pantallas (lib/vistaRecursos.ts)', () => {
  it('cada parte es una pantalla, y solo esas tres son de Recursos', async () => {
    const { vistaDeSeccion, SECCION_DE_VISTA } = await import('./vistaRecursos');
    expect(vistaDeSeccion('resources')).toBe('portada');
    expect(vistaDeSeccion('recursos-fichas')).toBe('fichas');
    expect(vistaDeSeccion('recursos-juegos')).toBe('juegos');
    expect(vistaDeSeccion('documentos')).toBeNull();
    for (const [v, s] of Object.entries(SECCION_DE_VISTA)) expect(vistaDeSeccion(s)).toBe(v);
  });
});
