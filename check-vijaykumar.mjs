// Source-level checks for the Vijaykumar hall viewer (not visual proof).
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('./dist/vendor/three.module.js',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(s==='three')return{url:${JSON.stringify(vendor)},shortCircuit:true};return next(s,c);}`),import.meta.url);
const T=await import(vendor);T.TextureLoader.prototype.load=function(){return new T.Texture();};
const {buildModel,exactLayout}=await import('./dist/vijaykumar/model.js');
const m=buildModel(),get=id=>m.units.find(u=>u.id===id),I=.0254;
const box=o=>new T.Box3().setFromObject(o),near=(a,b,msg)=>assert(Math.abs(a/I-b)<.02,`${msg}: ${a/I} != ${b}`);
// All source faces kept exactly.
assert.equal(exactLayout.sourceFaces.length,101);assert.equal(m.sourceMeshes.length,101);
for(const mesh of m.sourceMeshes){const f=exactLayout.sourceFaces.find(f=>f.id===mesh.userData.sourceFace),p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++)assert(new T.Vector3().fromBufferAttribute(p,i).distanceTo(new T.Vector3(...f.points.flat()[i]))<1e-6);}
for(const [i,w] of [138,120,226.36].entries())near(exactLayout.size[i],w,'bounds');
m.root.updateMatrixWorld(true);
// Built parts sit on their source faces (face id -> built bounds along each in-plane axis and the front plane).
const src=id=>{const b=new T.Box3();for(const p of exactLayout.sourceFaces.find(f=>f.id===id).points.flat())b.expandByPoint(new T.Vector3(...p));return b;};
{const p=box(get('tv-panel').panel),s=src(49387);for(const a of ['x','y'])for(const e of ['min','max'])near(p[e][a],s[e][a]/I,'marble '+a);near(p.max.z,s.max.z/I,'marble front');}
{const b=box(get('louver-top').group),s=src(49373);near(b.min.y,s.min.y/I,'louver bottom');near(b.max.y,s.max.y/I,'louver top');near(b.min.x,s.min.x/I,'louver left');near(b.max.x,s.max.x/I,'louver right');}
{const b=box(get('ledge').group);near(b.max.z,src(49380).max.z/I,'ledge front');near(b.min.y,72,'ledge underside');near(b.max.y,84,'band top');}
{const lb=get('low-box'),ids=[49502,49484,49490,49496,49360];lb.doors.forEach((d,k)=>{const b=box(d),s=src(ids[k]);near(b.max.z,s.max.z/I,'door plane');assert(Math.abs(b.min.x-s.min.x)<.2*I&&Math.abs(b.max.x-s.max.x)<.2*I,'door '+k+' width');});}
{const b=box(get('glass-box').group);for(const [e,a,v] of [['min','x',40.5],['max','x',49.5],['min','y',36],['max','y',84],['min','z',25.36],['max','z',73.36]])near(b[e][a],v,'glass box '+a);}
{const b=box(get('arch').group);near(b.min.x,40.5,'arch front');near(b.max.x,49.5,'arch back');near(b.min.z,97.36,'arch left post');near(b.max.z,169.36,'arch right post');assert(Math.abs(b.max.y/I-96.64)<.7,'arch top');assert.equal(get('arch').openingInches,66);}
{const b=box(get('grass-wall').group);near(b.min.z,213.21,'grass wall front');near(b.min.y,30,'grass wall bottom');near(b.max.y,120,'grass wall top');near(b.min.x,-88.5,'grass left');near(b.max.x,10.5,'grass right');}
// Confirmed design.
assert.equal(get('low-box').actions.length,5);assert.equal(get('glass-box').actions.length,2);assert.equal(get('glass-box').shelves.length,2);
for(const id of ['tv-panel','tv','ledge','louver-top','arch','grass-wall'])assert.equal(get(id).actions.length,0,id+' stays fixed');
for(const id of ['tv-panel','louver-top','grass-wall','tv'])assert.equal(get(id).finishable,false);
for(const id of ['ledge','low-box','glass-box','arch'])assert(get(id).defaultFront.wood);
assert.equal(get('tv-panel').lightNodes.length,3);assert.equal(get('grass-wall').lightNodes.length,2);
m.setLights(false);assert(m.units.every(u=>u.lightNodes.every(l=>!l.visible)));m.setLights(true);
// Every door opens into the room and clears the ledge, panel and the other doors when all are open.
const run=()=>{for(let i=0;i<150;i++)m.update(1/30);m.root.updateMatrixWorld(true);};
const before=m.actions.map(a=>box(a.node).getCenter(new T.Vector3()));m.actions.forEach(a=>a.open=true);run();
m.actions.forEach((a,i)=>{const c=box(a.node).getCenter(new T.Vector3());assert(a.unit.id==='low-box'?c.z-before[i].z>.1:before[i].x-c.x>.1,a.unit.id+' door opens into the room');});
for(const a of m.actions)for(const b of m.actions)if(a!==b){const p=box(a.node).expandByScalar(-.004);assert(!p.intersectsBox(box(b.node)),'open doors clash');}
assert(!box(get('glass-box').group).intersectsBox(box(get('ledge').group)),'glass door clears the ledge');m.actions.forEach(a=>a.open=false);run();
// Room walls hide only when seen from behind.
const cam=new T.PerspectiveCamera();cam.position.set(-3,2,8);m.cull(cam);assert(!get('grass-wall').group.visible&&get('tv-panel').group.visible&&get('arch').group.visible);cam.position.set(-1,2,-3);m.cull(cam);assert(get('grass-wall').group.visible&&!get('tv-panel').group.visible);
for(const f of readFileSync(new URL('./dist/vijaykumar/model.js',import.meta.url),'utf8').matchAll(/'\.\/(textures\/[^']+)'/g))assert(existsSync(new URL('./dist/vijaykumar/'+f[1],import.meta.url)),f[1]);
console.log('vijaykumar source checks passed');
