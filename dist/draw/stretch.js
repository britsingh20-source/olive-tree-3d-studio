// Splits a slab into the places Olivetree plans by: shutters below the basin, the S corner with its door, and the rest in modules of about 3 feet.
import {FIX} from '../site/parse.js?v=s117';
import {toRect} from './shape.js?v=d109';
export const SDOOR=18,DUMMY=2,MOD=36; // the S corner comes out through a 1.5 ft door; everything else is planned in 3 ft
const MIN=6; // a sliver smaller than this belongs to its neighbour
const local=(b,c,q)=>({back:[q.x0-c.x0,q.x1-c.x0],left:[c.z1-q.z1,c.z1-q.z0],right:[q.z0-c.z0,q.z1-c.z0],front:[c.x1-q.x1,c.x1-q.x0]}[b.wall]);
// A floor unit on the side wall (pantry, tall unit, fridge) that stands in front of the end of this slab: nothing opens behind it.
export const BLOCK=['pantry','tall','boxunit','fridge','crockery','wardrobe'];
function behind(r,b,c){ const L=b.w,out=[],flat=w=>w==='back'||w==='front'; for(const o of r.items){ if(!BLOCK.includes(o.type)||o.w==null||o.x==null||o.off>6||flat(o.wall)===flat(b.wall)) continue; const q=toRect(o,r.l,r.w,24),gap={back:q.z0-c.z1,left:q.x0-c.x1,right:c.x0-q.x1,front:c.z0-q.z1}[b.wall],far={back:q.z1-c.z1,left:q.x1-c.x1,right:c.x0-q.x0,front:c.z0-q.z0}[b.wall]; if(gap>12||far<3) continue; let [a,e]=local(b,c,q); a=Math.max(0,a); e=Math.min(L,e); if(e-a<MIN||L-e+a<MIN) continue; if(a<=MIN){ a=0; e=Math.min(L,e+DUMMY); } else if(e>=L-MIN){ e=L; a=Math.max(0,a-DUMMY); } else continue; /* and 2 in more, so the handles do not hit */ out.push({a,b:e,zone:'dummy',by:o.id}); } return out; }
export function zones(r,b){ const L=b.w,c=toRect(b,r.l,r.w,b.type==='top'?12:24),out=[];
  for(const o of r.items){ if(o===b||o.type!==b.type||o.w==null) continue; const q=toRect(o,r.l,r.w,b.type==='top'?12:24); // another side standing against this one's front: that is the corner
    const front={back:Math.abs(q.z0-c.z1),left:Math.abs(q.x0-c.x1),right:Math.abs(q.x1-c.x0),front:Math.abs(q.z1-c.z0)}[b.wall]; if(front>1.5) continue; const [a,e]=local(b,c,q),x=Math.max(0,a),y=Math.min(L,e); if(y-x>=MIN) out.push({a:x,b:y,zone:'corner'}); }
  if(b.type!=='top') for(const o of r.items){ if(o===b||o.type!==b.type||o.w==null) continue; const bk=['back','front'].includes(b.wall); if(bk===['back','front'].includes(o.wall)) continue; const q=toRect(o,r.l,r.w,24); if(bk?Math.min(c.z1,q.z1)-Math.max(c.z0,q.z0)<3:Math.min(c.x1,q.x1)-Math.max(c.x0,q.x0)<3) continue; // this slab starts at the front of the other one: a dummy there
    const [a,e]=local(b,c,q); if(Math.abs(e)<1.5) out.push({a:0,b:DUMMY,zone:'dummy'}); else if(Math.abs(a-L)<1.5) out.push({a:L-DUMMY,b:L,zone:'dummy'}); }
  if(b.type!=='top') for(const z of behind(r,b,c)){ const i=out.findIndex(o=>o.a<z.b-.1&&o.b>z.a+.1); if(i<0) out.push(z); else if(out[i].zone==='dummy'&&out[i].b-out[i].a<z.b-z.a) out[i]=z; }
  const src=b.type==='top'?r.items.find(i=>i.id===b.above):b,top=b.type==='top',fx=(src?.fix||[]).find(f=>f.t===(top?'hob':'sink')); let foot=null;
  if(fx){ const w=Math.min(FIX[fx.t].w,L)/2; const at=fx.at+(top?(src.x||0)-(b.x||0):0); let a=Math.max(0,at-w),e=Math.min(L,at+w); for(const z of out) if(a<z.b&&e>z.a){ if((a+e)/2<(z.a+z.b)/2) e=Math.min(e,z.a); else a=Math.max(a,z.b); } if(e-a>=MIN) foot={a,b:e,zone:fx.t}; }
  if(!top) for(const z of out.filter(z=>z.zone==='corner')){ // hidden behind the other slab: closed by itself with the 2 in dummy; what stands beside it is his choice
    if(z.a>DUMMY) z.a-=DUMMY; if(z.b<L-DUMMY) z.b+=DUMMY; z.zone='dummy'; if(foot&&foot.a<z.b&&foot.b>z.a){ if((foot.a+foot.b)/2<(z.a+z.b)/2) foot.b=Math.min(foot.b,z.a); else foot.a=Math.max(foot.a,z.b); if(foot.b-foot.a<MIN) foot=null; } }
  if(foot&&!top) for(const z of out.filter(z=>z.by!=null)) if(foot&&foot.a<z.b&&foot.b>z.a){ if((foot.a+foot.b)/2<(z.a+z.b)/2) foot.b=z.a; else foot.a=z.b; if(foot.b-foot.a<MIN) foot=null; }
  // the shutters below the basin took a share of a place too small for any unit: they stay that wide while the basin is inside
  const own=!top&&foot&&b.parts?.find(p=>p.s===1&&p.g&&p.x<=foot.a+.6&&p.x+p.w>=foot.b-.6&&!out.some(z=>z.a<p.x+p.w-.6&&z.b>p.x+.6)); if(own){ out.push({a:own.x,b:own.x+own.w,zone:'sink'}); foot=null; }
  if(foot){ if(!top){ const lo=Math.max(0,...out.filter(z=>z.b<=foot.a+.1).map(z=>z.b)),hi=Math.min(L,...out.filter(z=>z.a>=foot.b-.1).map(z=>z.a)); if(foot.a-lo<SDOOR) foot.a=lo; if(hi-foot.b<SDOOR) foot.b=hi; } out.push(foot); } // the few inches beside the basin go with its shutters, never a unit alone
  return out.sort((x,y)=>x.a-y.a); }
export function gaps(b){ let at=0; const out=[]; for(const p of [...b.parts].filter(p=>p.x!=null).sort((x,y)=>x.x-y.x)){ if(p.x-at>.6) out.push({a:at,b:p.x}); at=Math.max(at,p.x+p.w); } if(b.w-at>.6) out.push({a:at,b:b.w}); return out; }
// Two slabs never lie over each other: one ends at the front of the other. The higher one gives way, else the later one.
export function noOverlap(r){ const B=r.items.filter(i=>i.type==='base'&&i.w!=null&&i.x!=null&&i.wall),fl=w=>w==='back'||w==='front',uni=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c);
  const cut=(t,o)=>{ const q=toRect(t,r.l,r.w,24),c=toRect(o,r.l,r.w,24),[a,e]=local(t,q,c),L=t.w,start=a<=1&&e<L-6,end=e>=L-1&&a>6; if(start===end) return false; const n=start?e:L-a,len=fl(t.wall)?r.l:r.w,atWall=start?t.x<1:t.x+t.w>len-1; if(start){ t.x+=n; for(const p of t.parts||[]) if(p.x!=null) p.x-=n; for(const f of t.fix||[]) f.at=Math.max(0,f.at-n); } t.w=L-n; if(start) t.parts=(t.parts||[]).filter(p=>{ if(p.x==null||p.x>=-.05) return true; p.w+=p.x; p.x=0; return p.w>=3; }); t.parts=(t.parts||[]).filter(p=>p.x==null||p.x<t.w-.5); for(const p of t.parts) if(p.x!=null&&p.x+p.w>t.w) p.w=t.w-p.x; if(atWall&&!(o.off>6)&&!(t.off>6)){ t.after=o.id; if(o.after===t.id) o.after=null; } return true; };
  let any=false; for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i],b=B[j]; if(fl(a.wall)===fl(b.wall)) continue; const p=toRect(a,r.l,r.w,24),q=toRect(b,r.l,r.w,24); if(uni(p.x0,p.x1,q.x0,q.x1)<=1||uni(p.z0,p.z1,q.z0,q.z1)<=1) continue; const first=a.h!=null&&b.h!=null&&a.h>b.h+1?a:b; any=cut(first,first===a?b:a)||cut(first===a?b:a,first)||any; } return any; }
// Free places in the order he plans: outward from the wash basin, else outward from the corner. rev: that starting point is on the right.
function cuts(r,b){ if(b.w==null) return []; const Z=zones(r,b),out=[],sink=Z.find(z=>z.zone==='sink'),dum=Z.find(z=>z.zone==='dummy'&&z.by==null),by=Z.find(z=>z.by!=null),end=dum?dum.a>1:!!by&&by.a<1; // away from a pantry: what is left comes beside it
  const back=c=>sink?c.b<=sink.a+.1:end;
  for(const g of gaps(b)){ let at=g.a; const cutList=[]; for(const z of Z){ const a=Math.max(z.a,g.a),e=Math.min(z.b,g.b); if(e-a<(z.zone==='dummy'?1:MIN)||a<at-.1) continue; if(a>at) cutList.push({a:at,b:a,zone:'plain'}); cutList.push({...z,a,b:e}); at=e; } if(g.b>at) cutList.push({a:at,b:g.b,zone:'plain'});
    for(let i=0;i<cutList.length;i++){ const c=cutList[i]; if(c.zone==='plain'&&c.b-c.a<MIN&&cutList.length>1){ const ok=n=>n&&!['corner','dummy'].includes(n.zone)?n:null,n=ok(cutList[i-1])||ok(cutList[i+1]); if(n){ n.a=Math.min(n.a,c.a); n.b=Math.max(n.b,c.b); cutList.splice(i--,1); } } }
    out.push(...cutList.filter(c=>c.zone!=='dummy'&&c.b-c.a>=3).map(c=>({...c,rev:back(c)}))); }
  if(sink){ const L=out.filter(c=>c.rev).reverse(),Q=out.filter(c=>!c.rev),n=x=>x.reduce((a,c)=>a+c.b-c.a,0); return n(L)>n(Q)?[...L,...Q]:[...Q,...L]; }
  return end?out.reverse():out; }
export const runs=cuts;
export function free(r,b){ const out=[]; for(const c of cuts(r,b)){ while(c.zone==='plain'&&c.b-c.a>MOD+11.9){ if(c.rev){ out.push({...c,a:c.b-MOD}); c.b-=MOD; } else { out.push({...c,b:c.a+MOD}); c.a+=MOD; } } out.push(c); } return out; }
export const basinFirst=(r,G)=>[...G].sort((a,b)=>(b.fix?.some(f=>f.t==='sink')?1:0)-(a.fix?.some(f=>f.t==='sink')?1:0));
export const run=(r,b,z)=>{ if(z.zone&&z.zone!=='plain') return z; let {a,b:e}=z; const P=free(r,b).filter(p=>p.zone==='plain'); for(let i=0;i<P.length;i++) for(const p of P){ if(Math.abs(p.a-e)<.1) e=p.b; if(Math.abs(p.b-a)<.1) a=p.a; if(p.a<=a+.1&&p.b>=e-.1){ a=p.a; e=p.b; } } return {a,b:e}; };
// the corner dummy this free place starts from, if any; hid: the part behind the other slab is on this side
export function besideCorner(r,b,z){ if(b.type==='top') return null; const d=zones(r,b).find(o=>o.zone==='dummy'&&(Math.abs(o.b-z.a)<.6||Math.abs(o.a-z.b)<.6)); return d?{...d,hid:d.b-d.a>DUMMY+.6}:null; }
