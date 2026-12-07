self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
const routes = new Set(['solicitud','aceptado','rechazado','presupuestos','eventos','calendario','organizaciones','perfiles','inicio']);
function destination(data) {
  const body = String(data.body || '').toLowerCase();
  const section = String(data.apartado || '').toLowerCase();
  if(section === 'presupuestos') {
    if(body.includes('solicitud')) return 'solicitud';
    if(body.includes('aceptado')) return 'aceptado';
    if(body.includes('rechazado')) return 'rechazado';
  }
  if(section === 'eventos' && body.includes('evento modificado')) return 'calendario';
  return routes.has(section) ? section : 'inicio';
}
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() || {} : {}; } catch (_) {}
  const title = String(data.title || 'Events and Parties');
  const body = [data.body, data.mensaje].filter(Boolean).map(String).filter((v,i,a)=>a.indexOf(v)===i).join('\n') || 'Tienes un nuevo aviso.';
  const options = {body, icon:'/favicon-original.png', data:{dest:destination(data)}, renotify:false};
  if(typeof data.tag === 'string' && data.tag) options.tag=data.tag;
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async()=>{
    const dest=event.notification.data?.dest;
    const url=new URL('/',self.location.origin);
    url.searchParams.set('ep_aviso',routes.has(dest)?dest:'inicio');
    url.hash='acceso';
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const existing=windows.find(c=>new URL(c.url).origin===self.location.origin);
    if(existing){try{const navigated=await existing.navigate(url.href);if(navigated){await navigated.focus();return;}}catch(_) {}}
    await self.clients.openWindow(url.href);
  })());
});
