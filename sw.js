/* App shell is cached for offline use; live readings are cached by the app itself. Bump VERSION after editing files. */
const VERSION='amp-v1';
const SHELL=['./','index.html','css/styles.css','js/data.js','js/i18n.js','js/core.js','js/app.js','vendor/leaflet.js','vendor/leaflet.css','vendor/chart.js','vendor/vazirmatn.woff2','manifest.webmanifest','data/announcements.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const put=r=>{if(r.ok){const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request,copy))}return r};
  if(u.pathname.endsWith('announcements.json'))e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request)));
  else e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(put)));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./#alerts')))});
