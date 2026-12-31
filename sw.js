const C='sn-v11',F=['./','./index.html','./manifest.json','./astro.js','./guna.js','./extra.js','./astronomy.browser.min.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{if(n.ok&&(r.url.includes('fonts.g')||r.url.startsWith(self.location.origin))){const k=n.clone();caches.open(C).then(c=>c.put(r,k))}return n}).catch(()=>caches.match('./index.html'))))});
