// Source-level checks for the Vijaykumar bedroom wardrobe viewer (not visual proof).
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('./dist/vendor/three.module.js',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(s==='three')return{url:${JSON.stringify(vendor)},shortCircuit:true};return next(s,c);}`),import.meta.url);
const T=await import(vendor);T.TextureLoader.prototype.load=function(){return new T.Texture();};
const {buildModel,exactLayout,GOTHIC,BURGEON}=await import('./dist/vijaykumar-bedroom/model.js');
const m=buildModel(),get=id=>m.units.find(u=>u.id===id),I=.0254,box=o=>new T.Box3().setFromObject(o);
const near=(a,b,msg,e=.13)=>assert(Math.abs(a/I-b)<e,`${msg}: ${a/I} != ${b}`);
assert.equal(exactLayout.sourceFaces.length,43);assert.equal(m.sourceMeshes.length,43);
for(const q of m.sourceMeshes){const f=exactLayout.sourceFaces.find(f=>f.id===q.userData.sourceFace),p=q.geometry.attributes.position;for(let i=0;i<p.count;i++)assert(new T.Vector3().fromBufferAttribute(p,i).distanceTo(new T.Vector3(...f.points.flat()[i]))<1e-6);}
m.root.updateMatrixWorld(true);
const src=id=>{const b=new T.Box3();for(const p of exactLayout.sourceFaces.find(f=>f.id===id).points.flat())b.expandByPoint(new T.Vector3(...p));return b;};
const fits=(o,id,msg)=>{const b=box(o),s=src(id);for(const a of ['x','y'])for(const e of ['min','max'])near(b[e][a],s[e][a]/I,`${msg} ${e} ${a}`);near(b.max.z,s.max.z/I,msg+' plane');};
[49456,49458,49457].forEach((id,k)=>fits(get('wardrobe').doors[k],id,'tall door '+k));
[49256,49250,49263,49284,49603,49516].forEach((id,k)=>fits(get('loft').doors[k],id,'loft door '+k));
fits(get('display').group,49459,'display');
{const b=box(get('day-cupboard').door),s=src(49279);near(b.max.x,s.max.x/I,'cupboard door plane');for(const a of ['y','z'])for(const e of ['min','max'])near(b[e][a],s[e][a]/I,'cupboard door '+a);}
{const b=box(get('seat').cushion),s=src(49584);near(b.max.y,18,'cushion top');near(b.min.y,15,'cushion bottom');near(b.min.x,s.min.x/I,'cushion left',.25);near(b.max.x,s.max.x/I,'cushion right',.25);}
// Confirmed design.
const wr=get('wardrobe');assert.equal(wr.actions.filter(a=>a.type==='hinge').length,3);assert.equal(wr.actions.filter(a=>a.type==='slide').length,1);assert.equal(wr.shelves.length,2);assert.equal(wr.singleShelves.length,5);assert(wr.rod);
assert.equal(get('loft').actions.length,6);assert.equal(get('day-cupboard').actions.length,1);assert.equal(get('day-cupboard').hooks.length,3);assert(get('day-cupboard').mirror);assert.equal(get('display').pots.length,8);assert.equal(get('display').lightNodes.length,4);
for(const id of ['display','low-panel','seat','frame','window'])assert.equal(get(id).actions.length,0,id+' stays fixed');
for(const id of ['wardrobe','loft','low-panel','frame'])assert.equal(get(id).defaultFront.color,GOTHIC);for(const id of ['display','day-cupboard'])assert.equal(get(id).defaultFront.color,BURGEON);assert.equal(get('seat').defaultFront.color,GOTHIC);assert.equal(get('seat').defaultSide.color,BURGEON);
// All doors and the drawer open outward together without clashing.
const run=()=>{for(let i=0;i<200;i++)m.update(1/30);m.root.updateMatrixWorld(true);},c0=m.actions.map(a=>box(a.node).getCenter(new T.Vector3()));m.actions.forEach(a=>a.open=true);run();
m.actions.forEach((a,i)=>{const c=box(a.node).getCenter(new T.Vector3());assert(a.unit.id==='day-cupboard'?c.x-c0[i].x>.1:c.z-c0[i].z>.15,a.unit.id+' opens outward');});
for(const a of m.actions)for(const b of m.actions)if(a!==b)assert(!box(a.node).expandByScalar(-.0025).intersectsBox(box(b.node)),`${a.unit.id}/${b.unit.id} clash when open`);
// The mirror faces the room when the cupboard door is open.
{const n=new T.Vector3(-1,0,0).transformDirection(get('day-cupboard').mirror.matrixWorld);assert(n.z>.95,'mirror faces the room');}
// Room is exactly 10 ft wide and the back wall ends with the unit.
{const b=box(m.backWall);near(b.min.x,-60,'back wall left');near(b.max.x,60,'back wall right');}
assert(existsSync(new URL('./dist/vijaykumar-bedroom/textures/wood-vertical.jpg',import.meta.url)));
console.log('vijaykumar-bedroom source checks passed');
