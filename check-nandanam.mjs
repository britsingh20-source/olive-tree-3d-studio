// Source-level checks for the nandanam wall unit viewer (not visual proof).
import assert from 'node:assert/strict';
import {register} from 'node:module';
const vendor=new URL('./dist/vendor/three.module.js',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(s==='three')return{url:${JSON.stringify(vendor)},shortCircuit:true};return next(s,c);}`),import.meta.url);
const T=await import(vendor);
T.TextureLoader.prototype.load=function(){return new T.Texture();}; // no DOM image loading in Node
const {buildModel,exactLayout}=await import('./dist/nandanam/model.js');
const m=buildModel(),get=id=>m.units.find(u=>u.id===id);
// Every extracted source face retained, exactly.
assert.equal(exactLayout.sourceFaces.length,21);assert.equal(m.sourceMeshes.length,21);
for(const mesh of m.sourceMeshes){const f=exactLayout.sourceFaces.find(f=>f.id===mesh.userData.sourceFace),p=mesh.geometry.attributes.position;assert.equal(p.count,f.points.flat().length);for(let i=0;i<p.count;i++)assert(new T.Vector3().fromBufferAttribute(p,i).distanceTo(new T.Vector3(...f.points.flat()[i]))<1e-6);}
m.setReference(true);const ref=new T.Box3();for(const s of m.sourceMeshes)ref.expandByObject(s);const size=ref.getSize(new T.Vector3());m.setReference(false);
for(const [i,w] of [312,132,24].entries())assert(Math.abs(size.getComponent(i)-w*.0254)<.002,'source bounds '+i);
// Confirmed design (18 Dec 2026).
assert.equal(m.actions.length,0,'no opening actions: internals not specified');
for(const id of ['left-tower','right-tower']){const u=get(id),b=new T.Box3().setFromObject(u.group);assert.equal(u.purpose,'Cupboard with shutters');assert(Math.abs((b.max.x-b.min.x)/.0254-48)<.01&&Math.abs(b.max.y/.0254-132)<.01,id+' size');}
{const b=new T.Box3().setFromObject(get('left-tower').group);assert(Math.abs(b.min.x/.0254+156)<.01);}
const ag=get('agate-panel');assert.deepEqual(ag.sizeInches,[168,60]);assert.notEqual(ag.finishable,false,'centre mica is changeable');assert(ag.defaultFront.agate,'agate is the default');assert(ag.front.map,'agate texture');
{const {createAgateTexture}=await import('./dist/nandanam/model.js');const tx=createAgateTexture();assert(Math.abs(tx.repeat.x-24/168)<1e-9&&Math.abs(tx.repeat.y-.4)<1e-9);
 const mesh=ag.group.children.find(o=>o.material?.[4]===ag.front),uv=mesh.geometry.attributes.uv,pos=mesh.geometry.attributes.position;for(let i=16;i<20;i++){const x=(pos.getX(i)+mesh.position.x)/.0254,y=(pos.getY(i)+mesh.position.y)/.0254,u=uv.getX(i)*tx.repeat.x+tx.offset.x,v=uv.getY(i)*tx.repeat.y+tx.offset.y;assert(Math.abs(u-(x+84)/168)<1e-6&&Math.abs(v-(y-48)/60)<1e-6,'agate photo spans the panel exactly');}}
{const b=new T.Box3().setFromObject(ag.group);assert(Math.abs(b.min.y/.0254-48)<.01&&Math.abs(b.max.y/.0254-108)<.01);}
for(const id of ['left-fluted','right-fluted']){const u=get(id),b=new T.Box3().setFromObject(u.group);assert.equal(u.finishable,false);assert.equal(u.slats.length,12);assert(Math.abs((b.max.x-b.min.x)/.0254-24)<.01,id+' width');}
{const l=new T.Box3().setFromObject(get('left-fluted').group),r=new T.Box3().setFromObject(get('right-fluted').group);assert(Math.abs(l.min.x/.0254+108)<.01&&Math.abs(r.max.x/.0254-108)<.01);}
// Body is Bright's wood mica (18 Dec 16:06): grain vertical on towers, horizontal on base/loft/backing.
for(const u of m.units.filter(u=>u.finishable!==false&&u.id!=='agate-panel'))assert(u.defaultFront.wood&&u.defaultSide.wood,u.id+' wood mica');
for(const id of ['base','loft'])assert(get(id).defaultFront.horizontal);assert(!get('left-tower').defaultFront.horizontal);assert(get('agate-panel').defaultSide.wood);
{const {CENTRE_OPTIONS,AGATE,createCentreTexture}=await import('./dist/nandanam/model.js');const fs=await import('node:fs');assert.equal(CENTRE_OPTIONS[0],AGATE);assert.equal(CENTRE_OPTIONS.length,24);
 for(const o of CENTRE_OPTIONS.slice(1)){assert(fs.existsSync(new URL('./dist/nandanam/'+o.centreTexture.slice(2),import.meta.url)),o.code);assert(/^SDL-\d{4} (STN|SFT|SHG|GMR)$/.test(o.code));assert.equal(!!o.gloss,o.code.endsWith('SHG'));const t=createCentreTexture(o);assert(Math.abs(t.repeat.y-24/o.sheetInches[1])<1e-9);assert(Math.abs(78/24*t.repeat.y+t.offset.y-.5)<1e-9,'sample centred on the panel');}}
// Source colours sit where the confirmed finishes are built.
for(const f of exactLayout.sourceFaces.filter(f=>f.color!=='#ffffff')){const xs=f.points[0].map(p=>p[0]/.0254);const lo=Math.min(...xs),hi=Math.max(...xs);
 if(f.color==='#4d6fb2')assert(Math.abs(lo+84)<.01&&Math.abs(hi-84)<.01,'agate on blue face');else assert(Math.abs(hi-lo-24)<.01&&Math.abs(Math.abs(lo+hi)/2-96)<.01,'fluted on brown face');}
// No two cabinet surfaces may share a plane and overlap while facing the same way (z-fighting flicker).
{const tris=[];m.root.updateMatrixWorld(true);const arch=new Set();m.architecture.traverse(o=>arch.add(o));const ref=new Set(m.sourceMeshes);
 m.root.traverse(o=>{if(!o.isMesh||ref.has(o)||arch.has(o))return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,pos=g.attributes.position;
  for(let i=0;i<pos.count;i+=3){const a=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld),b=new T.Vector3().fromBufferAttribute(pos,i+1).applyMatrix4(o.matrixWorld),c=new T.Vector3().fromBufferAttribute(pos,i+2).applyMatrix4(o.matrixWorld);
   const n=b.clone().sub(a).cross(c.clone().sub(a));if(n.length()<2e-7)continue;n.normalize();tris.push({a,b,c,n,d:n.dot(a),o});}});
 const inside=(p,t)=>{const v0=t.c.clone().sub(t.a),v1=t.b.clone().sub(t.a),v2=p.clone().sub(t.a),d00=v0.dot(v0),d01=v0.dot(v1),d02=v0.dot(v2),d11=v1.dot(v1),d12=v1.dot(v2),inv=1/(d00*d11-d01*d01),u=(d11*d02-d01*d12)*inv,v=(d00*d12-d01*d02)*inv;return u>1e-3&&v>1e-3&&u+v<1-1e-3;};
 const buckets=new Map();for(const t of tris){const k=[t.n.x,t.n.y,t.n.z].map(v=>v.toFixed(2)).join()+','+(t.d/.0254).toFixed(1);(buckets.get(k)||buckets.set(k,[]).get(k)).push(t);}
 let bad=[];for(const list of buckets.values())for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const s=list[i],t=list[j];if(s.o===t.o||Math.abs(s.d-t.d)>4e-4)continue;
  const ctr=x=>x.a.clone().add(x.b).add(x.c).multiplyScalar(1/3);if(inside(ctr(s),t)||inside(ctr(t),s))bad.push((s.o.userData.unit?.id)+'/'+(t.o.userData.unit?.id)+' @'+(s.d/.0254).toFixed(2));}
 assert.equal(bad.length,0,'coplanar same-facing overlaps: '+[...new Set(bad)].slice(0,8).join('; '));}
m.setReference(true);assert(m.units.every(u=>!u.group.visible));m.setReference(false);
console.log('nandanam checks passed:',m.units.length,'units,',m.actions.length,'actions');
