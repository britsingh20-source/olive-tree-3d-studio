// Splits a slab into the places a kitchen is planned by: below the basin, below the stove, the corner another side covers, and the spaces between.
import {FIX} from '../site/parse.js?v=s13';
import {toRect} from './shape.js?v=d5';
const MIN=6; // a sliver smaller than this belongs to its neighbour
const local=(b,c,q)=>({back:[q.x0-c.x0,q.x1-c.x0],left:[c.z1-q.z1,c.z1-q.z0],right:[q.z0-c.z0,q.z1-c.z0],front:[c.x1-q.x1,c.x1-q.x0]}[b.wall]);
export function zones(r,b){ const L=b.w,c=toRect(b,r.l,r.w,b.type==='top'?12:24),out=[];
  for(const o of r.items){ if(o===b||o.type!==b.type||o.w==null) continue; const q=toRect(o,r.l,r.w,b.type==='top'?12:24); // another side standing against this one's front: that is the corner
    const front={back:Math.abs(q.z0-c.z1),left:Math.abs(q.x0-c.x1),right:Math.abs(q.x1-c.x0),front:Math.abs(q.z1-c.z0)}[b.wall]; if(front>1.5) continue; const [a,e]=local(b,c,q),x=Math.max(0,a),y=Math.min(L,e); if(y-x>=MIN) out.push({a:x,b:y,zone:'corner'}); }
  const src=b.type==='top'?r.items.find(i=>i.id===b.above):b; if(src) for(const f of src.fix||[]){ if(b.type==='top'&&f.t!=='hob') continue; const w=Math.min(FIX[f.t].w,L)/2; let a=Math.max(0,f.at-w),e=Math.min(L,f.at+w); for(const z of out){ if(a<z.b&&e>z.a){ if((a+e)/2<(z.a+z.b)/2) e=Math.min(e,z.a); else a=Math.max(a,z.b); } } if(e-a>=MIN) out.push({a,b:e,zone:f.t}); }
  return out.sort((x,y)=>x.a-y.a); }
export function gaps(b){ let at=0; const out=[]; for(const p of [...b.parts].filter(p=>p.x!=null).sort((x,y)=>x.x-y.x)){ if(p.x-at>.6) out.push({a:at,b:p.x}); at=Math.max(at,p.x+p.w); } if(b.w-at>.6) out.push({a:at,b:b.w}); return out; }
export function free(r,b){ if(b.w==null) return []; const Z=zones(r,b),out=[];
  for(const g of gaps(b)){ let at=g.a; const cutList=[]; for(const z of Z){ const a=Math.max(z.a,g.a),e=Math.min(z.b,g.b); if(e-a<MIN||a<at-.1) continue; if(a>at) cutList.push({a:at,b:a,zone:'plain'}); cutList.push({a,b:e,zone:z.zone}); at=e; } if(g.b>at) cutList.push({a:at,b:g.b,zone:'plain'});
    for(let i=0;i<cutList.length;i++){ const c=cutList[i]; if(c.zone==='plain'&&c.b-c.a<MIN&&cutList.length>1){ const n=cutList[i-1]&&cutList[i-1].zone!=='corner'?cutList[i-1]:cutList[i+1]&&cutList[i+1].zone!=='corner'?cutList[i+1]:null; if(n){ n.a=Math.min(n.a,c.a); n.b=Math.max(n.b,c.b); cutList.splice(i--,1); } } }
    out.push(...cutList.filter(c=>c.b-c.a>=3)); }
  return out; }
export const run=(r,b,z)=>{ const g=gaps(b).find(g=>g.a<=z.a+.1&&g.b>=z.b-.1)||z; return g; };
