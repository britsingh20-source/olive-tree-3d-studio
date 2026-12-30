// The house plan: finished rooms stand side by side, with doors between them. All lengths in inches, seen from above.
import {layout,TYPES} from '../site/parse.js?v=s47';
import {toRect} from './shape.js?v=d39';
export const WALL=4.5; // only for drawing the wall between two rooms
export const SIDES=['back','right','front','left']; // clockwise from the top
const R=s=>s.rooms[0], uni=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c);
export const fresh=()=>({rooms:{},doors:[]});
export const clean=(plan,rs)=>{ const p=fresh(),ok=new Set(rs.map(s=>s.key)),n=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e5; for(const [k,v] of Object.entries(plan?.rooms||{})) if(ok.has(k)&&v&&n(v.x)&&n(v.z)) p.rooms[k]={x:v.x,z:v.z,r:((v.r|0)%4+4)%4}; for(const d of Array.isArray(plan?.doors)?plan.doors.slice(0,80):[]) if(d&&p.rooms[d.k]&&SIDES.includes(d.side)&&n(d.at)&&n(d.w)&&d.w>0) p.doors.push({k:d.k,side:d.side,at:d.at,w:d.w,t:d.t==='open'?'open':'door'}); return p; };
export const size=(s,r)=>r%2?[R(s).w,R(s).l]:[R(s).l,R(s).w];
export const rect=(s,p)=>{ const [w,h]=size(s,p.r); return {x0:p.x,z0:p.z,x1:p.x+w,z1:p.z+h}; };
export function toWorld(s,p,x,z){ const l=R(s).l,w=R(s).w,q=[[x,z],[w-z,x],[l-x,w-z],[z,l-x]][p.r]; return [p.x+q[0],p.z+q[1]]; }
export const overlap=(a,b,g=1)=>uni(a.x0,a.x1,b.x0,b.x1)>g&&uni(a.z0,a.z1,b.z0,b.z1)>g;
export const placed=(plan,rs)=>rs.filter(s=>plan.rooms[s.key]);
export function clashes(plan,rs){ const P=placed(plan,rs),out=new Set(); P.forEach((a,i)=>P.slice(i+1).forEach(b=>{ if(overlap(rect(a,plan.rooms[a.key]),rect(b,plan.rooms[b.key]))){ out.add(a.key); out.add(b.key); } })); return out; }
// free sides where this room fits: the + buttons
export function spots(plan,rs,s,r=0){ const P=placed(plan,rs).filter(o=>o!==s).map(o=>({o,q:rect(o,plan.rooms[o.key])})),[w,h]=size(s,r),out=[];
  for(const {o,q} of P) for(const side of SIDES){ const flat=side==='back'||side==='front', across=side==='back'?q.z0-WALL-h:side==='front'?q.z1+WALL:side==='right'?q.x1+WALL:q.x0-WALL-w, tries=flat?[q.x0,q.x1-w,(q.x0+q.x1-w)/2]:[q.z0,q.z1-h,(q.z0+q.z1-h)/2];
    for(const t of tries){ const p={x:flat?t:across,z:flat?across:t,r},c={x0:p.x,z0:p.z,x1:p.x+w,z1:p.z+h}; if(P.some(b=>overlap(c,b.q))) continue; const m=34; out.push({near:o.key,side,p,at:flat?[(q.x0+q.x1)/2,side==='back'?q.z0-m:q.z1+m]:[side==='right'?q.x1+m:q.x0-m,(q.z0+q.z1)/2]}); break; } }
  return out.filter((a,i)=>!P.some(b=>a.at[0]>b.q.x0&&a.at[0]<b.q.x1&&a.at[1]>b.q.z0&&a.at[1]<b.q.z1)&&out.findIndex(b=>Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])<30)===i); }
export function snap(plan,rs,s,p,tol=12){ const c=rect(s,p),w=c.x1-c.x0,h=c.z1-c.z0; let bx=tol,bz=tol,x=p.x,z=p.z;
  for(const o of placed(plan,rs)){ if(o===s||o.key===s.key) continue; const q=rect(o,plan.rooms[o.key]); for(const v of [q.x1+WALL,q.x0-WALL-w,q.x0,q.x1-w]) if(Math.abs(v-p.x)<bx){ bx=Math.abs(v-p.x); x=v; } for(const v of [q.z1+WALL,q.z0-WALL-h,q.z0,q.z1-h]) if(Math.abs(v-p.z)<bz){ bz=Math.abs(v-p.z); z=v; } }
  return {...p,x,z}; }
// dropped over another room: move it just outside, the shortest way
export function settle(plan,rs,s,p){ let q={...p}; const O=placed(plan,rs).filter(o=>o.key!==s.key).map(o=>rect(o,plan.rooms[o.key])); for(let i=0;i<6;i++){ const c=rect(s,q),w=c.x1-c.x0,h=c.z1-c.z0,b=O.find(b=>overlap(c,b)); if(!b) return q; const m=[['x',b.x1+WALL],['x',b.x0-WALL-w],['z',b.z1+WALL],['z',b.z0-WALL-h]].map(([k,v])=>({k,v,d:Math.abs(v-q[k])})).sort((a,b)=>a.d-b.d),ok=m.find(t=>{const n=rect(s,{...q,[t.k]:t.v});return !O.some(b=>overlap(n,b));})||m[0]; q={...q,[ok.k]:ok.v}; } return q; }
export function turn(plan,rs,s){ const p=plan.rooms[s.key],a=rect(s,p),r=(p.r+1)%4,[w,h]=size(s,r); return settle(plan,rs,s,snap(plan,rs,s,{x:(a.x0+a.x1-w)/2,z:(a.z0+a.z1-h)/2,r},30)); }
// ---------- walls and doors ----------
export const sideLen=(s,side)=>side==='back'||side==='front'?R(s).l:R(s).w;
export function line(s,p,side,a=0,b=sideLen(s,side)){ // a stretch of one wall in the plan; measured from the back or left end of the room
  const l=R(s).l,w=R(s).w,[A,B]={back:[[a,0],[b,0]],front:[[a,w],[b,w]],left:[[0,a],[0,b]],right:[[l,a],[l,b]]}[side].map(q=>toWorld(s,p,...q)); const flat=Math.abs(A[1]-B[1])<.01; return flat?{flat,c:A[1],a:Math.min(A[0],B[0]),b:Math.max(A[0],B[0]),out:A[1]<=rect(s,p).z0+.01?-1:1}:{flat,c:A[0],a:Math.min(A[1],B[1]),b:Math.max(A[1],B[1]),out:A[0]<=rect(s,p).x0+.01?-1:1}; }
export function beside(plan,rs,s,side){ const A=line(s,plan.rooms[s.key],side); let best=null; for(const o of placed(plan,rs)) if(o.key!==s.key) for(const t of SIDES){ const B=line(o,plan.rooms[o.key],t); if(B.flat!==A.flat||B.out===A.out||Math.abs(B.c-A.c)>14) continue; const a=Math.max(A.a,B.a),b=Math.min(A.b,B.b); if(b-a>12&&(!best||b-a>best.b-best.a)) best={o,a,b}; } return best; }
const along=(s,p,side,v)=>{ const n=sideLen(s,side),o=line(s,p,side,0,1).a,e=line(s,p,side,n-1,n).a; return e>o?v-o:o+1-v; };
export function doorAt(plan,rs,x,z,tol=22){ let best=null; for(const s of placed(plan,rs)) for(const side of SIDES){ const L=line(s,plan.rooms[s.key],side),u=L.flat?x:z,v=L.flat?z:x,d=Math.abs(v-L.c-L.out*WALL/2); if(d<tol&&u>L.a-6&&u<L.b+6&&(!best||d<best.d-.5)) best={d,s,side,u}; } if(!best) return null; const {s,side,u}=best,n=sideLen(s,side),w=Math.min(36,n-2); return {k:s.key,side,at:Math.max(w/2,Math.min(n-w/2,along(s,plan.rooms[s.key],side,u))),w,t:'door'}; }
export function setDoor(plan,rs,d,w){ const s=rs.find(x=>x.key===d.k),n=sideLen(s,d.side); w=Math.min(w,n); return {...d,w,t:'door',at:Math.max(w/2,Math.min(n-w/2,d.at))}; }
export function openUp(plan,rs,d){ const s=rs.find(x=>x.key===d.k),b=beside(plan,rs,s,d.side); if(!b) return null; const p=plan.rooms[d.k],a=along(s,p,d.side,b.a),e=along(s,p,d.side,b.b); return {...d,t:'open',at:(a+e)/2,w:Math.abs(e-a)}; }
export function noWall(rs,d){ const n=sideLen(rs.find(x=>x.key===d.k),d.side); return {...d,t:'open',at:n/2,w:n}; } // an open side, like an open kitchen
export const doorLine=(plan,rs,d)=>{ const s=rs.find(x=>x.key===d.k); return line(s,plan.rooms[d.k],d.side,d.at-d.w/2,d.at+d.w/2); };
export const doorName=(plan,rs,d)=>{ const s=rs.find(x=>x.key===d.k),L=doorLine(plan,rs,d),n=placed(plan,rs).find(o=>o.key!==d.k&&SIDES.some(t=>{const B=line(o,plan.rooms[o.key],t);return B.flat===L.flat&&B.out!==L.out&&Math.abs(B.c-L.c)<=14&&uni(B.a,B.b,L.a,L.b)>6;})); return n?R(s).name+' – '+R(n).name:'Outside door of '+R(s).name; };
// every wall of the house as pieces, with the doors left open
export function walls(plan,rs){ const D=plan.doors.map(d=>doorLine(plan,rs,d)),out=[]; for(const s of placed(plan,rs)) for(const side of SIDES){ const L=line(s,plan.rooms[s.key],side); let at=L.a-WALL; const cuts=D.filter(d=>d.flat===L.flat&&(d.out===L.out?Math.abs(d.c-L.c)<1:Math.abs(d.c-L.c)<=14)&&uni(d.a,d.b,L.a,L.b)>1).sort((a,b)=>a.a-b.a); for(const c of cuts){ if(c.a>at+.5) out.push({...L,a:at,b:c.a,k:s.key}); at=Math.max(at,c.b); } if(L.b+WALL>at+.5) out.push({...L,a:at,b:L.b+WALL,k:s.key}); } return out; }
export const pieces=s=>{ const r=R(s); return layout(r).items.filter(g=>g.y<36&&!TYPES[g.it.type].point).map(g=>({t:g.it.type,q:toRect({...g.it,w:g.w,x:g.it.x??(g.it.wall==='left'?r.w-g.a-g.w:g.a),off:g.off},r.l,r.w,g.it.d??(g.it.type==='base'?24:g.d))})); };
export const box=(plan,rs)=>{ const q=placed(plan,rs).map(s=>rect(s,plan.rooms[s.key])); return q.length?{x0:Math.min(...q.map(a=>a.x0)),z0:Math.min(...q.map(a=>a.z0)),x1:Math.max(...q.map(a=>a.x1)),z1:Math.max(...q.map(a=>a.z1))}:{x0:0,z0:0,x1:180,z1:180}; };
