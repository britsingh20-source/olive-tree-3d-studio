// Keeps site mode usable with weak signal: network first, last good copy when offline.
const C='olive-site-v105',FILES=['./','app.js?v=s105','model.js?v=s105','parse.js?v=s105','film.js?v=s105','measure.js?v=s105','advise.js?v=s105','pan.js?v=s105','ar.js?v=s105','brain.js?v=s105','hand.js?v=s105','../vendor/three.module.js','../vendor/three.core.js','../vendor/OrbitControls.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('olive-site-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,n)=>setTimeout(n,6000))]).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));});
