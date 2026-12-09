/*
 * AulaPro, versión web (aulapro.app/app/): que funcione sin conexión, en el
 * patio o en un aula sin wifi. Guarda la app entera la primera vez y después
 * la sirve desde el dispositivo. Los datos del docente no pasan por aquí: van
 * en IndexedDB (src/platform/web.ts).
 *
 * `__CACHE__`, `__PRECARGA__` y `__EXTRA__` los rellena vite.config.ts al
 * compilar en modo `web`. Una versión nueva se descarga en segundo plano y
 * espera: la app la pone al abrirse la próxima vez (manda «activar»), sin
 * avisos.
 *
 * Se instala solo lo imprescindible para abrir (código, estilos, fuentes: unos
 * 9 MB). Los dibujos y pictogramas (otros 9 MB) se bajan después, cuando la
 * app ya funciona sin conexión: si la instalación pide 18 MB de golpe y el móvil
 * la corta o un archivo falla, no queda nada guardado y sin internet no abre.
 */
const CACHE = '__CACHE__';
const PRECARGA = __PRECARGA__;
/**
 * El código de las pantallas, que solo se entrega con una sesión («sin pagar, no hay app», 1-11-2026:
 * web/funciones/api/_puerta.js). Quien aún no tiene suscripción instala solo lo de entrar y comprar; al
 * entrar con licencia, la app manda «privado» y se guarda el resto.
 */
const PRIVADO = __PRIVADO__;
const EXTRA = __EXTRA__;
/** Se guarda en la caché cuando ya están todos los de EXTRA: la app lo mira para decir «Lista». */
const MARCA = './.todo-guardado';
/** Se guarda cuando ya está todo el código de PRIVADO: esta versión abre entera sin conexión. */
const MARCA_PRIVADO = './.privado-guardado';

/** Guarda un archivo sin la caché HTTP del navegador (que no se mezcle una versión con otra), con un reintento por si la red del móvil falla. */
async function guardar(cache, url) {
  const pedir = () => cache.add(new Request(url, { cache: 'reload' }));
  try { await pedir(); } catch {
    await new Promise(r => setTimeout(r, 600));
    await pedir();
  }
}

/**
 * Guarda el código que pide sesión. Sin sesión la puerta contesta 401 y no se guarda nada (no es un fallo:
 * se guardará al entrar con licencia). Cualquier otro fallo sí lo es, y en la instalación la para, como antes.
 * Devuelve si el código está entero en la caché (y entonces deja la marca `MARCA_PRIVADO`).
 */
async function guardarPrivado(cache) {
  const faltan = [];
  for (const url of PRIVADO) if (!(await cache.match(url))) faltan.push(url);
  if (faltan.length) {
    const primera = await fetch(new Request(faltan[0], { cache: 'reload' }));
    if (primera.status === 401) return false;
    if (!primera.ok) throw new Error(`${faltan[0]}: ${primera.status}`);
    await cache.put(faltan[0], primera);
    for (let i = 1; i < faltan.length; i += 40) {
      await Promise.all(faltan.slice(i, i + 40).map(url => guardar(cache, url)));
    }
  }
  if (PRIVADO.length) await cache.put(MARCA_PRIVADO, new Response('1'));
  return true;
}

/** ¿Alguna versión anterior guardada tenía todo el código de las pantallas? */
async function habiaVersionEntera() {
  for (const nombre of await caches.keys()) {
    if (!nombre.startsWith('aulapro-') || nombre === CACHE) continue;
    if (await (await caches.open(nombre)).match(MARCA_PRIVADO)) return true;
  }
  return false;
}

let bajando = null;
/** Baja lo que falta de EXTRA; se puede repetir: sigue donde se quedó. */
function bajarExtra() {
  if (!bajando) {
    bajando = (async () => {
      const cache = await caches.open(CACHE);
      if (await cache.match(MARCA)) return;
      const faltan = [];
      for (const url of EXTRA) if (!(await cache.match(url))) faltan.push(url);
      let fallos = 0;
      for (let i = 0; i < faltan.length; i += 12) {
        await Promise.all(faltan.slice(i, i + 12).map(url => guardar(cache, url).catch(() => { fallos++; })));
      }
      if (!fallos) await cache.put(MARCA, new Response('1'));
    })().catch(() => {}).finally(() => { bajando = null; });
  }
  return bajando;
}

/**
 * Chrome no deja abrir una página con una respuesta que viene de una
 * redirección (ERR_FAILED), y Cloudflare redirige /app/index.html a /app/:
 * la página se guarda como './' y, por si acaso, cualquier respuesta
 * redirigida se copia limpia antes de servirla.
 */
const limpia = res => (res && res.redirected
  ? res.blob().then(cuerpo => new Response(cuerpo, { status: res.status, statusText: res.statusText, headers: res.headers }))
  : res);

/** Las versiones del 29-10-2026 por la mañana guardaban la página redirigida y ya no abrían: hay que sustituirlas sin esperar. */
async function hayVersionRota() {
  for (const nombre of await caches.keys()) {
    if (!nombre.startsWith('aulapro-') || nombre === CACHE) continue;
    const c = await caches.open(nombre);
    if ((await c.keys()).some(r => r.url.endsWith('/index.html'))) return true;
  }
  return false;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Por tandas
    for (let i = 0; i < PRECARGA.length; i += 40) {
      await Promise.all(PRECARGA.slice(i, i + 40).map(url => guardar(cache, url)));
    }
    // Sin sesión (quien paga y lleva días sin abrir la app: la cookie caducó) el código de las pantallas no se puede
    // guardar. Si la versión de antes lo tenía entero, esta no se instala a medias (auditoría del 1-11-2026): puesta
    // sin conexión, en el aula, las pantallas no abrirían. El navegador lo vuelve a intentar en la siguiente
    // comprobación (al abrir, y cada hora con la app abierta), cuando la app ya ha renovado la sesión.
    if (!(await guardarPrivado(cache)) && (await habiaVersionEntera())) throw new Error('sin sesión: se espera a tenerla');
    if (await hayVersionRota()) await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const nombre of await caches.keys()) {
      if (nombre.startsWith('aulapro-') && nombre !== CACHE) await caches.delete(nombre);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activar') self.skipWaiting();
  // La app lo manda al abrirse: así lo que quedó a medias se retoma
  if (event.data === 'resto') event.waitUntil(bajarExtra());
  // Con licencia y sesión: el código de las pantallas, si aún no estaba (se instaló antes de tener suscripción)
  if (event.data === 'privado') event.waitUntil(caches.open(CACHE).then(guardarPrivado).catch(() => {}));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Solo lo de la app; la licencia (/api/) y lo de fuera (Gemini, el calendario) van a la red
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  // La música de los juegos va siempre a la red: no se precarga (vite.config.ts) y el navegador la pide a trozos (Range),
  // que una respuesta guardada entera no atiende bien en Safari. Sin conexión, el juego sigue sin música.
  if (/\.mp3$/.test(url.pathname)) return;

  if (req.mode === 'navigate') {
    // La app es una sola página: si está guardada, esa; si no, o si algo falla, la de la red
    event.respondWith((async () => {
      try {
        const pagina = await (await caches.open(CACHE)).match('./');
        if (pagina) return await limpia(pagina);
      } catch { /* a la red */ }
      return fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardada = await cache.match(req, { ignoreSearch: true });
    if (guardada) return limpia(guardada);
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
    return res;
  })());
});

/*
 * Recordatorios de la Agenda (9-12-2026): la víspera y el mismo día de cada evento. La app guarda en IndexedDB
 * (`src/platform/recordatorios.ts`, misma base) los avisos de hoy y de mañana con su texto ya escrito; aquí solo se
 * enseñan los que tocan cuando el sistema despierta al service worker con la app cerrada (Chrome en Android con
 * AulaPro instalada, `periodicsync`, cuando el sistema quiere). Nada sale del dispositivo.
 */
const BD_RECORDATORIOS = 'aulapro-recordatorios';

function abrirRecordatorios() {
  return new Promise(resolve => {
    try {
      const pet = indexedDB.open(BD_RECORDATORIOS, 1);
      pet.onupgradeneeded = () => pet.result.createObjectStore('kv');
      pet.onsuccess = () => resolve(pet.result);
      pet.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

function leerKv(bd, clave) {
  return new Promise(resolve => {
    try {
      const pet = bd.transaction('kv').objectStore('kv').get(clave);
      pet.onsuccess = () => resolve(pet.result);
      pet.onerror = () => resolve(undefined);
    } catch { resolve(undefined); }
  });
}

function escribirKv(bd, clave, valor) {
  return new Promise(resolve => {
    try {
      const tx = bd.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(valor, clave);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch { resolve(); }
  });
}

/** El momento local como AAAA-MM-DDTHH:MM (lo mismo que `momentoLocal` de `lib/recordatorios.ts`). */
function momentoLocal(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function avisarRecordatorios() {
  const bd = await abrirRecordatorios();
  if (!bd) return;
  try {
    if (!(await leerKv(bd, 'activos'))) return;
    const lista = (await leerKv(bd, 'lista')) || [];
    const avisados = (await leerKv(bd, 'avisados')) || {};
    const ahora = momentoLocal();
    const hoy = ahora.slice(0, 10);
    const toca = lista.filter(r => r && r.dia === hoy && !avisados[r.clave] && (!r.hasta || ahora < r.hasta));
    if (!toca.length) return;
    for (const r of toca) avisados[r.clave] = r.dia;
    await escribirKv(bd, 'avisados', avisados);
    for (const r of toca) {
      await self.registration.showNotification(r.titulo, { body: r.cuerpo, tag: r.clave, icon: 'icono-192.png', badge: 'icono-192.png', data: { ruta: '#/agenda' } });
    }
  } finally { bd.close(); }
}

self.addEventListener('periodicsync', event => {
  if (event.tag === 'aulapro-recordatorios') event.waitUntil(avisarRecordatorios());
});

/** Tocar un recordatorio abre la Agenda: en la pestaña de AulaPro que ya esté abierta o en una nueva. */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const ruta = (event.notification.data && event.notification.data.ruta) || '#/agenda';
  event.waitUntil((async () => {
    const base = new URL('./', self.location).href;
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = abiertas.find(c => c.url.startsWith(base));
    if (app) {
      await app.focus();
      try { await app.navigate(base + ruta); } catch { /* la pestaña ya está en la app */ }
      return;
    }
    await self.clients.openWindow(base + ruta);
  })());
});
