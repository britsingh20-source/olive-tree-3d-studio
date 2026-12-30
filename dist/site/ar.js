// Stands the units on the real wall in the camera picture, where the hand points. The phone gives only its angle,
// so the wall is taken WALL inches away until he slides a unit nearer or farther; the unit's own size is what he said.
const R=Math.PI/180;
const FLOOR=new Set(['base','bed','seat','study','fridge','shoe','door','pillar','tall','pantry','boxunit','wardrobe','crockery','dresser','entpanel']);
export const HOLD=56, WALL=108, LONG_FOV=66; // phone height; first guess of the distance to a wall; usual view of the iPhone main camera (long side, degrees)
export function floorHit(d,H){ if(d[1]>-.02) return null; const t=H/-d[1]; return Math.hypot(d[0],d[2])*t>600?null:[d[0]*t,d[2]*t]; }
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k], right=n=>[n[1],-n[0]];
const along=g=>g.it.wall==='left'?-(g.a+g.w):g.a; // left to right as you face the wall
const TYPE_LIFT=g=>FLOOR.has(g.it.type)||g.h>=60?0:g.y;
export class Spots{
  constructor(H){this.H=H||HOLD;this.m=new Map();this.walls=new Map();}
  key(room,id){return room+':'+id;}
  main(it){return it.on==null&&it.same==null&&it.beside==null;}
  wall(room,name,ahead){ // the flat face of a wall: n points at the viewer, d is its distance
    const k=room+':'+name; if(this.walls.has(k)) return this.walls.get(k);
    const L=Math.hypot(...ahead)||1; let n=[-ahead[0]/L,-ahead[1]/L]; const first=[...this.walls].find(([q])=>q.split(':')[0]===String(room))?.[1];
    if(first){ const r=right(first.n), c=[first.n,[-first.n[0],-first.n[1]],r,[-r[0],-r[1]]]; n=c.reduce((a,b)=>dot(b,n)>dot(a,n)?b:a); } // rooms have square corners
    const w={n,d:WALL}; this.walls.set(k,w); return w; }
  put(room,it,name,ahead,ray,w,others=[]){ // centre the unit where the ray (hand, or middle of the picture) meets the wall
    const W=this.wall(room,name,ahead), u=right(W.n), f=-(ray[0]*W.n[0]+ray[2]*W.n[1]); let s=f>.15?(ray[0]*u[0]+ray[2]*u[1])/f*W.d:0; s=Math.max(-240,Math.min(240,s));
    for(const o of [...others].sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))) if(Math.abs(o.s-s)<(o.w+w)/2-.5) s=o.s+(s>=o.s?1:-1)*(o.w+w)/2; // side by side, never inside another
    this.m.set(this.key(room,it.id),{wall:room+':'+name,s,cy:f>.15?this.H+ray[1]/f*W.d:null}); }
  floor(g){return FLOOR.has(g.it.type)||g.h>=60;}
  bottom(g,A){ if(g.it.lift!=null) return g.y; if(this.floor(g)||A.cy==null) return TYPE_LIFT(g); const b=A.cy-g.h/2; return b<5?0:b; }
  size(ref,by){ const m=ref.it.mate!=null&&by.get(ref.it.mate); return {w:ref.w+(m?m.w:0),from:m?Math.min(along(ref),along(m)):along(ref)}; }
  spans(room,lay,name,not){ const by=new Map(lay.items.map(x=>[x.it.id,x])); return lay.items.filter(g=>g.it.id!==not&&this.m.get(this.key(room,g.it.id))?.wall===room+':'+name).map(g=>({s:this.m.get(this.key(room,g.it.id)).s,w:this.size(g,by).w})); }
  place(room,lay,g){ const by=new Map(lay.items.map(x=>[x.it.id,x])), seen=new Set(); let ref=g;
    while(ref&&!this.m.has(this.key(room,ref.it.id))&&!seen.has(ref)){ seen.add(ref); ref=by.get(ref.it.on??ref.it.same??ref.it.beside); }
    const A=ref&&this.m.get(this.key(room,ref.it.id)); if(!A) return null; const W=this.walls.get(A.wall), u=right(W.n), z=this.size(ref,by), x=A.s-z.w/2+along(g)-z.from;
    return {o:[-W.n[0]*W.d+u[0]*x,g.y-ref.y+this.bottom(ref,A),-W.n[1]*W.d+u[1]*x],u,n:W.n}; }
  slide(room,g,dx,dy){ const A=this.m.get(this.key(room,g.it.id)); if(!A) return; A.s+=dx; if(!this.floor(g)&&g.it.lift==null){ if(A.cy!=null) A.cy=Math.max(g.h/2,A.cy+dy); } else { const W=this.walls.get(A.wall); this.scale(A.wall,W.d/(W.d+dy*W.d/this.H)); } }
  scale(wall,k){ const W=this.walls.get(wall); if(!W) return; const d=Math.max(30,Math.min(420,W.d/k)), q=d/W.d; W.d=d; for(const A of this.m.values()) if(A.wall===wall){ A.s*=q; if(A.cy!=null) A.cy=this.H+(A.cy-this.H)*q; } } // units look bigger or smaller, sizes stay as said
  again(room){ for(const k of [...this.walls.keys()]) if(k.startsWith(room+':')) this.walls.delete(k); } // he walked: the next look at each wall sets it again
}
