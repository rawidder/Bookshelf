// Macht die App offline nutzbar. Die eigenen Dateien kommen immer zuerst aus dem Netz, damit Updates sofort ankommen.
const C='bookshelf-v1',OWN=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const LIB=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bookshelf-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const keep=r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r};
  if(u.origin===location.origin)e.respondWith(fetch(e.request).then(keep).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('./'):Response.error())));
  else if(LIB.includes(u.hostname))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(keep)));
});
