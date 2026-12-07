self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const title = String(data.title || 'Events and Parties');
  const body = [data.body, data.mensaje].filter(Boolean).map(String).filter((v,i,a)=>a.indexOf(v)===i).join('\n') || 'Tienes un nuevo aviso.';
  const options = {body, icon: '/favicon-original.png', data: {url: '/'}, renotify: false};
  if (typeof data.tag === 'string' && data.tag) options.tag = data.tag;
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = new URL('/', self.location.origin).href;
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const existing = windows.find(c => new URL(c.url).origin === self.location.origin);
    if (existing) return existing.focus();
    return self.clients.openWindow(url);
  })());
});
