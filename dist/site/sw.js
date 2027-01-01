// Keeps site mode usable with weak signal: network first, last good copy when offline.
const C='olive-site-v131',FILES=['./','app.js?v=s131','model.js?v=s131','look.js?v=s131','parse.js?v=s131','film.js?v=s131','measure.js?v=s131','advise.js?v=s131','pan.js?v=s131','ar.js?v=s131','brain.js?v=s131','hand.js?v=s131','../vendor/three.module.js','../vendor/three.core.js','../vendor/OrbitControls.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('olive-site-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,n)=>setTimeout(n,6000))]).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));});
