// Finger stroke on the floor -> clean rectangles. Inches; x along the back wall, z from the back wall towards the entrance. No DOM, tested in check-draw.mjs.
const near=(v,s)=>Math.round(v/s)*s;
export const STEP=3; // drawn sizes settle on 3 inch steps
function rdp(p,e){ if(p.length<3) return p; const [a,b]=[p[0],p.at(-1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,k=0; for(let i=1;i<p.length-1;i++){const d=L?Math.abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]); if(d>m){m=d;k=i;}} return m>e?[...rdp(p.slice(0,k+1),e).slice(0,-1),...rdp(p.slice(k),e)]:[a,b]; }
const snapTo=(v,max,r)=>v<r?0:v>max-r?max:Math.min(max,Math.max(0,near(v,STEP)));
export function recognise(raw,L,W,depth=24){
  const p=raw.map(([x,z])=>[Math.min(L,Math.max(0,x)),Math.min(W,Math.max(0,z))]); if(p.length<2) return [];
  let len=0; for(let i=1;i<p.length;i++) len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]); if(len<12) return [];
  const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),B=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],bw=B[2]-B[0],bh=B[3]-B[1],gap=Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1]);
  const box=b=>({x0:snapTo(b[0],L,8),z0:snapTo(b[1],W,8),x1:snapTo(b[2],L,8),z1:snapTo(b[3],W,8)});
  const closed=gap<Math.max(14,.2*len)&&bw>9&&bh>9, scribble=!closed&&len>2.6*(bw+bh)&&bw>9&&bh>9;
  if(scribble) return [box(B)];
  if(closed){ // outline: fill it on a small grid and take the largest rectangles
    const g=4,nx=Math.ceil(bw/g),nz=Math.ceil(bh/g),on=[]; let total=0; for(let j=0;j<nz;j++){on.push([]);for(let i=0;i<nx;i++){const x=B[0]+(i+.5)*g,z=B[1]+(j+.5)*g;let c=false;for(let a=0,b=p.length-1;a<p.length;b=a++)if((p[a][1]>z)!==(p[b][1]>z)&&x<(p[b][0]-p[a][0])*(z-p[a][1])/(p[b][1]-p[a][1])+p[a][0])c=!c;on[j].push(c);if(c)total++;}}
    if(total*g*g>.74*bw*bh) return [box(B)];
    const out=[];let left=total; while(left>total*.14&&out.length<4){let best=null;const hts=Array(nx).fill(0);for(let j=0;j<nz;j++){for(let i=0;i<nx;i++)hts[i]=on[j][i]?hts[i]+1:0;for(let i=0;i<nx;i++){let h=Infinity;for(let k=i;k<nx&&hts[k];k++){h=Math.min(h,hts[k]);const a=h*(k-i+1);if(!best||a>best.a)best={a,i,k,j1:j+1,j0:j+1-h};}}}
      if(!best||Math.min(best.k-best.i+1,best.j1-best.j0)*g<9) break; for(let j=best.j0;j<best.j1;j++)for(let i=best.i;i<=best.k;i++)if(on[j][i]){on[j][i]=false;left--;} out.push(box([B[0]+best.i*g,B[1]+best.j0*g,B[0]+(best.k+1)*g,B[1]+best.j1*g])); }
    return tidy(out); }
  // open line, L or U: straight runs along the walls
  const v=rdp(p,Math.max(7,.05*len)),runs=[]; for(let i=1;i<v.length;i++){const [a,b]=[v[i-1],v[i]],h=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=runs.at(-1); if(r&&r.h===h){r.pts.push(b);r.l+=l;}else runs.push({h,l,pts:[a,b]});}
  const big=runs.filter(r=>r.l>=14); const use=big.length?big:[runs.sort((a,b)=>b.l-a.l)[0]];
  const segs=use.map(r=>{const c=r.pts.map(q=>q[r.h?1:0]),e=r.pts.map(q=>q[r.h?0:1]);return {h:r.h,c:c.reduce((a,b)=>a+b)/c.length,a:Math.min(...e),b:Math.max(...e)};});
  const max=s=>s.h?W:L,across=s=>s.h?L:W; const out=[];
  for(const s of segs){ let c0=s.c-depth/2,c1=s.c+depth/2; const edge=depth<12?10:34; if(s.c<edge){c0=0;c1=depth;}else if(s.c>max(s)-edge){c0=max(s)-depth;c1=max(s);}else{c0=near(c0,STEP);c1=c0+depth;} const a=snapTo(s.a,across(s),12),b=snapTo(s.b,across(s),12); out.push({...(s.h?{x0:a,x1:b,z0:c0,z1:c1}:{x0:c0,x1:c1,z0:a,z1:b}),line:true}); }
  return tidy(out,Math.min(6,depth-.1));
}
function tidy(rs,min=6){ // no overlaps: a later part starts where the earlier one ends; parts that meet at a corner are closed up
  const out=[]; for(const r of rs){ for(const o of out){ if(r.x0<o.x1&&o.x0<r.x1&&r.z0<o.z1&&o.z0<r.z1){ const cut=[['x0',o.x1,(r.x1-o.x1)],['x1',o.x0,(o.x0-r.x0)],['z0',o.z1,(r.z1-o.z1)],['z1',o.z0,(o.z0-r.z0)]].map(([k,v,l])=>({k,v,area:l*(k[0]==='x'?r.z1-r.z0:r.x1-r.x0)})).sort((a,b)=>b.area-a.area)[0]; r[cut.k]=cut.v; r.after=out.indexOf(o); } } if(r.x1-r.x0>=min&&r.z1-r.z0>=min) out.push(r); } return out; }
// a thin wall drawn close to a unit stands against it
export function lean(q,edges,tol=9){ const r={...q}; for(const [a,b,lo,hi] of [['x0','x1','x0','x1'],['z0','z1','z0','z1']]){ const n=r[b]-r[a],thin=n<12; let best=tol,to=null; for(const e of edges) for(const v of [e[lo],e[hi]]) for(const k of [a,b]){ const d=Math.abs(r[k]-v); if(d<best){ best=d; to=[k,v]; } } if(!to) continue; if(thin){ r[a]=to[0]===a?to[1]:to[1]-n; r[b]=r[a]+n; } else r[to[0]]=to[1]; } return r; }
// Rectangle -> which wall it stands on, distance from the left as you face that wall, width and depth.
export function toWall(r,L,W){
  const w=r.x1-r.x0,h=r.z1-r.z0,t=1,on=[r.z0<t&&['back',w,h],r.x0<t&&['left',h,w],r.x1>L-t&&['right',h,w],r.z1>W-t&&['front',w,h]].filter(Boolean).sort((a,b)=>b[1]-b[2]-(a[1]-a[2]));
  const k=r.line&&on[0]&&on[0][1]<on[0][2]?null:on[0]?.[0]; // a line that only ends at a wall keeps its own length
   if(k==='back') return {wall:k,x:r.x0,w,d:h,off:0}; if(k==='left') return {wall:k,x:W-r.z1,w:h,d:w,off:0}; if(k==='right') return {wall:k,x:r.z0,w:h,d:w,off:0}; if(k==='front') return {wall:k,x:L-r.x1,w,d:h,off:0};
  return w>=h?{wall:'back',x:r.x0,w,d:h,off:r.z0}:{wall:'left',x:W-r.z1,w:h,d:w,off:r.x0}; }
export function toRect(it,L,W,d){ const o=it.off||0,D=it.d??d; return it.wall==='back'?{x0:it.x,x1:it.x+it.w,z0:o,z1:o+D}:it.wall==='left'?{x0:o,x1:o+D,z0:W-it.x-it.w,z1:W-it.x}:it.wall==='right'?{x0:L-o-D,x1:L-o,z0:it.x,z1:it.x+it.w}:{x0:L-it.x-it.w,x1:L-it.x,z0:W-o-D,z1:W-o}; }
// Which walls to show. Open rooms are usual, so a wall comes only behind something that hangs on it, unless he asks for all or none.
export const wallsShown=(r,items)=>r.wl==='all'?['back','left','right','front']:r.wl==='none'?[]:['back','left','right','front'].filter(w=>items.some(g=>g.it.wall===w&&!(g.it.off>6)&&(g.y>50||g.it.type==='top'||g.it.tv||g.it.rp)));
// What the drawn parts look like together.
export function shapeName(rs,L,W){ if(rs.length<2) return rs.length&&toWall(rs[0],L,W).off>6?'island':'straight'; if(rs.length>3) return 'joined'; const w=rs.map(r=>toWall(r,L,W)),free=w.some(x=>x.off>6),tee=rs.some((a,i)=>rs.some((b,j)=>i!==j&&(Math.abs(b.z0-a.z1)<2||Math.abs(b.z1-a.z0)<2)&&b.x0>a.x0+6&&b.x1<a.x1-6||i!==j&&(Math.abs(b.x0-a.x1)<2||Math.abs(b.x1-a.x0)<2)&&b.z0>a.z0+6&&b.z1<a.z1-6)); if(tee) return 'T'; return rs.length===3?'U':'L'; }
// Does a new part touch one that is already there? Then it belongs to that slab.
export const touches=(a,b,g=9)=>a.x0<=b.x1+g&&b.x0<=a.x1+g&&a.z0<=b.z1+g&&b.z0<=a.z1+g;
// Move the near edge of a new part so that it sits flush against the slab it joins.
export function flush(n,b){ const r={...n},o=[['x0',b.x1,Math.abs(n.x0-b.x1)],['x1',b.x0,Math.abs(n.x1-b.x0)],['z0',b.z1,Math.abs(n.z0-b.z1)],['z1',b.z0,Math.abs(n.z1-b.z0)]].sort((p,q)=>p[2]-q[2])[0]; if(o[2]<=26) r[o[0]]=o[1]; return r.x1-r.x0>=6&&r.z1-r.z0>=6?r:n; }
