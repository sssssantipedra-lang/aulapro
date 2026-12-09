/**
 * Recordatorios de la Agenda (9-12-2026, petición del dueño: «que salten las notificaciones de los eventos del
 * calendario en la tablet, un día antes y el mismo día»). Un aviso del sistema la víspera y otro el mismo día de cada
 * evento, hechos en el dispositivo: nada sale de él. Aquí, la cuenta pura; quien avisa es `hooks/useRecordatorios.ts`
 * (con la app abierta) y el service worker (`web/app/sw.js`, con la app cerrada, cuando el sistema lo deja).
 */
import type { CalEvent } from '../types';
import { diasHasta } from './notificaciones';

/** Un aviso listo para enseñar: el service worker no traduce, así que lleva su texto ya escrito. */
export interface Recordatorio {
  /** Única por evento, día, hora y momento: si el evento cambia de día o de hora, vuelve a avisar. */
  clave: string;
  eventoId: string;
  /** El día (AAAA-MM-DD) en que salta. */
  dia: string;
  /** Pasado este momento (AAAA-MM-DDTHH:MM, hora local), ya no avisa: el evento ha empezado. */
  hasta?: string;
  titulo: string;
  cuerpo: string;
}

type T = (clave: string, vars?: Record<string, string | number>) => string;

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** El día anterior a `fecha` (AAAA-MM-DD), con el calendario local. */
export function diaAnterior(fecha: string): string {
  const [a, m, d] = fecha.split('-').map(Number);
  const f = new Date(a, m - 1, d - 1);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

/**
 * Los recordatorios de hoy y de mañana: el de la víspera de los eventos de mañana y pasado, y el del mismo día de
 * los de hoy y mañana. Así el service worker tiene lo de mañana aunque la app no se vuelva a abrir hasta entonces.
 */
export function recordatoriosDe(eventos: readonly CalEvent[], hoy: string, t: T, nombreClase?: (id: string) => string | undefined): Recordatorio[] {
  const out: Recordatorio[] = [];
  for (const e of eventos) {
    if (!e || !FECHA.test(e.date) || !e.name?.trim()) continue;
    const faltan = diasHasta(e.date, hoy);
    if (faltan === null || faltan < 0 || faltan > 2) continue;
    const hora = HORA.test(e.time ?? '') ? e.time : '';
    const clase = e.classId ? nombreClase?.(e.classId) : undefined;
    const detalle = [hora ? t('A las {hora}', { hora }) : t('Todo el día'), clase].filter(Boolean).join(' · ');
    const nombre = e.name.trim().slice(0, 80);
    const base = `${e.id}|${e.date}|${hora}`;
    if (faltan >= 1) {
      out.push({ clave: `${base}|v`, eventoId: e.id, dia: diaAnterior(e.date), titulo: t('Mañana: {nombre}', { nombre }), cuerpo: detalle });
    }
    if (faltan <= 1) {
      out.push({ clave: `${base}|d`, eventoId: e.id, dia: e.date, ...(hora ? { hasta: `${e.date}T${hora}` } : {}), titulo: t('Hoy: {nombre}', { nombre }), cuerpo: detalle });
    }
  }
  return out;
}

/** El momento local en el formato de `hasta` (AAAA-MM-DDTHH:MM). */
export function momentoLocal(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Los que tocan ahora: de hoy, sin avisar aún y sin que haya empezado el evento. */
export function recordatoriosPendientes(lista: readonly Recordatorio[], ahora: string, avisados: Readonly<Record<string, string>>): Recordatorio[] {
  const hoy = ahora.slice(0, 10);
  return lista.filter(r => r.dia === hoy && !avisados[r.clave] && (!r.hasta || ahora < r.hasta));
}

/** Los avisados de hace más de una semana sobran. */
export function podarAvisados(avisados: Readonly<Record<string, string>>, hoy: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, dia] of Object.entries(avisados)) {
    const d = diasHasta(dia, hoy);
    if (d !== null && d >= -7) out[k] = dia;
  }
  return out;
}
