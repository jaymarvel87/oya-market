/* Play offline. Cached copy first, refresh in the background for next time. */
const V='oya-v1';
const FILES=['./','index.html','style.css','engine.js','art.js','ui.js','manifest.webmanifest','icon-192.png','icon-512.png','fonts/bricolage-grotesque-latin-500-normal.woff2','fonts/bricolage-grotesque-latin-800-normal.woff2','fonts/fraunces-latin-900-normal.woff2','fonts/space-grotesk-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
