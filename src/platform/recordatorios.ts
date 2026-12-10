/**
 * Los recordatorios de la Agenda en el dispositivo (9-12-2026): el permiso de notificaciones, la preferencia y un
 * almacén pequeño en IndexedDB que comparte con el service worker (`web/app/sw.js`), que no puede leer
 * `localStorage`. Solo guarda los avisos de hoy y de mañana (título y hora ya escritos) y cuáles se han enseñado. Nada
 * sale del dispositivo. La cuenta está en `lib/recordatorios.ts`.
 */
import { momentoLocal, podarAvisados, recordatoriosPendientes, type Recordatorio } from '../lib/recordatorios';

/** Si cambia, cambia también en `web/app/sw.js`. */
export const BD_RECORDATORIOS = 'aulapro-recordatorios';
export const ETIQUETA_SINCRONIZAR = 'aulapro-recordatorios';
const CLAVE_PREFERENCIA = 'aulapro_recordatorios';
const EVENTO_CAMBIO = 'aulapro-recordatorios-cambio';

export type Soporte = 'si' | 'instalar' | 'no';

const hayNotificaciones = () => typeof window !== 'undefined' && 'Notification' in window;

/** En el iPad y el iPhone las notificaciones solo existen con AulaPro instalada en la pantalla de inicio. */
function esIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function soporte(): Soporte {
  if (hayNotificaciones()) return 'si';
  return esIos() ? 'instalar' : 'no';
}

export function permiso(): NotificationPermission | 'no' {
  return hayNotificaciones() ? Notification.permission : 'no';
}

export function preferencia(): boolean {
  try { return localStorage.getItem(CLAVE_PREFERENCIA) === 'si'; } catch { return false; }
}

/** Activados de verdad: el docente lo quiere y el navegador lo deja. */
export function activos(): boolean {
  return preferencia() && permiso() === 'granted';
}

function avisarCambio() {
  window.dispatchEvent(new Event(EVENTO_CAMBIO));
}

export function alCambiar(fn: () => void): () => void {
  window.addEventListener(EVENTO_CAMBIO, fn);
  return () => window.removeEventListener(EVENTO_CAMBIO, fn);
}

/* ── El almacén compartido con el service worker ── */

function abrir(): Promise<IDBDatabase | null> {
  return new Promise(resolve => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const pet = indexedDB.open(BD_RECORDATORIOS, 1);
      pet.onupgradeneeded = () => pet.result.createObjectStore('kv');
      pet.onsuccess = () => resolve(pet.result);
      pet.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function leer<T>(clave: string, porDefecto: T): Promise<T> {
  const bd = await abrir();
  if (!bd) return porDefecto;
  return new Promise(resolve => {
    try {
      const pet = bd.transaction('kv').objectStore('kv').get(clave);
      pet.onsuccess = () => { resolve((pet.result as T | undefined) ?? porDefecto); bd.close(); };
      pet.onerror = () => { resolve(porDefecto); bd.close(); };
    } catch { resolve(porDefecto); bd.close(); }
  });
}

async function escribir(valores: Record<string, unknown>): Promise<void> {
  const bd = await abrir();
  if (!bd) return;
  await new Promise<void>(resolve => {
    try {
      const tx = bd.transaction('kv', 'readwrite');
      for (const [k, v] of Object.entries(valores)) tx.objectStore('kv').put(v, k);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch { resolve(); }
  });
  bd.close();
}

/** Guarda la lista de hoy y de mañana para que el service worker avise con la app cerrada. */
export function guardarLista(lista: readonly Recordatorio[]): Promise<void> {
  return escribir({ lista, activos: activos() });
}

/* ── Enseñar los avisos ── */

async function registro(): Promise<ServiceWorkerRegistration | null> {
  try {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return null;
    return await navigator.serviceWorker.ready;
  } catch { return null; }
}

async function mostrar(r: Pick<Recordatorio, 'titulo' | 'cuerpo' | 'clave'>): Promise<void> {
  const opciones: NotificationOptions = { body: r.cuerpo, tag: r.clave, icon: 'icono-192.png', badge: 'icono-192.png', data: { ruta: '#/agenda' } };
  const reg = await registro();
  if (reg) { await reg.showNotification(r.titulo, opciones); return; }
  // Sin service worker (el ordenador en desarrollo): una notificación de la página, que abre la Agenda al tocarla.
  const n = new Notification(r.titulo, opciones);
  n.onclick = () => { window.focus(); location.hash = '#/agenda'; n.close(); };
}

let avisando: Promise<void> | null = null;

/** Enseña lo que toque ahora (de la lista guardada) y lo apunta para no repetirlo. */
export function avisarAhora(): Promise<void> {
  if (!activos()) return Promise.resolve();
  avisando ??= (async () => {
    const ahora = momentoLocal();
    const [lista, avisados] = await Promise.all([leer<Recordatorio[]>('lista', []), leer<Record<string, string>>('avisados', {})]);
    const toca = recordatoriosPendientes(lista, ahora, avisados);
    if (!toca.length) return;
    const nuevos = podarAvisados(avisados, ahora.slice(0, 10));
    for (const r of toca) nuevos[r.clave] = r.dia;
    await escribir({ avisados: nuevos });
    for (const r of toca) await mostrar(r).catch(() => {});
  })().finally(() => { avisando = null; });
  return avisando;
}

/** Pide al sistema que despierte al service worker de vez en cuando (Chrome en Android con AulaPro instalada). */
async function pedirSincronizacion(): Promise<void> {
  try {
    const reg = await registro();
    const ps = (reg as (ServiceWorkerRegistration & { periodicSync?: { register: (tag: string, o: { minInterval: number }) => Promise<void>; unregister: (tag: string) => Promise<void> } }) | null)?.periodicSync;
    if (!ps) return;
    const estado = await navigator.permissions?.query({ name: 'periodic-background-sync' as PermissionName }).catch(() => null);
    if (estado && estado.state !== 'granted') return;
    await ps.register(ETIQUETA_SINCRONIZAR, { minInterval: 4 * 60 * 60 * 1000 });
  } catch { /* el sistema no lo deja: avisará al abrir la app */ }
}

/** Activa los recordatorios: pide el permiso (tiene que ser tras un toque del docente). */
export async function activar(): Promise<'ok' | 'denegado' | 'no'> {
  if (!hayNotificaciones()) return 'no';
  let p = Notification.permission;
  if (p === 'default') p = await Notification.requestPermission();
  if (p !== 'granted') { avisarCambio(); return 'denegado'; }
  try { localStorage.setItem(CLAVE_PREFERENCIA, 'si'); } catch { /* sin almacenamiento: dura lo que la pestaña */ }
  await escribir({ activos: true });
  await pedirSincronizacion();
  avisarCambio();
  return 'ok';
}

export async function desactivar(): Promise<void> {
  try { localStorage.removeItem(CLAVE_PREFERENCIA); } catch { /* nada */ }
  await escribir({ activos: false });
  try {
    const reg = await registro();
    await (reg as unknown as { periodicSync?: { unregister: (tag: string) => Promise<void> } } | null)?.periodicSync?.unregister(ETIQUETA_SINCRONIZAR);
  } catch { /* nada */ }
  avisarCambio();
}

/** Un aviso de prueba, para ver cómo sale en este dispositivo. */
export function probar(titulo: string, cuerpo: string): Promise<void> {
  return mostrar({ titulo, cuerpo, clave: 'aulapro-prueba' });
}
