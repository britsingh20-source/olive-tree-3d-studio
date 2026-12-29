// Stands the units on the real wall in the camera picture. The phone gives only its angle, so:
// distance = holding height / tan(angle down to the floor line). Marking a unit's two ends on that line gives its place and a rough width.
// Works while standing in one spot and turning; after walking, one unit is marked again and all of them follow.
const R=Math.PI/180;
export const HOLD=56, LONG_FOV=66; // inches the phone is held at (changeable under Sites); usual view of the iPhone main camera, long side, degrees
export function look(alpha,beta,gamma){ // where the back camera points: x east, y up, z south (three.js axes)
  const [cX,sX,cY,sY,cZ,sZ]=[Math.cos(beta*R),Math.sin(beta*R),Math.cos(gamma*R),Math.sin(gamma*R),Math.cos(alpha*R),Math.sin(alpha*R)];
  return [-(cY*sZ*sX+cZ*sY),-(cX*cY),sZ*sY-cZ*cY*sX]; }
export function floorHit(d,H){ if(d[1]>-.09) return null; const t=H/-d[1]; return Math.hypot(d[0],d[2])*t>480?null:[d[0]*t,d[2]*t]; }
export function frame(p,q){ // two marked floor points -> left end, direction along the wall, direction out of the wall towards the viewer
  let len=Math.hypot(q[0]-p[0],q[1]-p[1]); if(len<6) return null; let u=[(q[0]-p[0])/len,(q[1]-p[1])/len], n=[-u[1],u[0]], o=p;
  if(n[0]*-p[0]+n[1]*-p[1]<0){ u=[-u[0],-u[1]]; n=[-n[0],-n[1]]; o=q; }
  return {o:[...o],u,n,len}; }
const along=g=>g.it.wall==='left'?-(g.a+g.w):g.a; // left to right as you face the wall
export class Spots{
  constructor(H){this.H=H||HOLD;this.m=new Map();this.est=new Map();this.skip=new Set();this.first=null;this.redo=null;}
  key(room,id){return room+':'+id;}
  need(room,r,it){ // the unit that should be marked now
    if(this.redo) return this.redo; if(!it||it.on!=null||it.same!=null||it.beside!=null) return null; const k=this.key(room,it.id); return this.m.has(k)||this.skip.has(k)?null:{k,id:it.id,room}; }
  mark(need,p){ // returns null until the second end is marked
    if(!this.first||this.first.k!==need.k){this.first={k:need.k,p};return null;}
    const f=frame(this.first.p,p); this.first=null; if(!f) return false;
    const old=this.m.get(need.k); this.m.set(need.k,f);
    if(this.redo){ this.redo=null; if(old){ // move every other unit along with the one marked again
      for(const [k,a] of this.m) if(k!==need.k&&k.split(':')[0]===need.k.split(':')[0]){ const dx=a.o[0]-old.o[0],dz=a.o[1]-old.o[1],x=dx*old.u[0]+dz*old.u[1],y=dx*old.n[0]+dz*old.n[1],rot=v=>{const c=v[0]*old.u[0]+v[1]*old.u[1],s=v[0]*old.n[0]+v[1]*old.n[1];return [c*f.u[0]+s*f.n[0],c*f.u[1]+s*f.n[1]];};
        a.o=[f.o[0]+x*f.u[0]+y*f.n[0],f.o[1]+x*f.u[1]+y*f.n[1]]; a.u=rot(a.u); a.n=rot(a.n); } } }
    else this.est.set(need.k,f.len);
    return f; }
  real(k,w){ // the true width was said: correct the holding height, and with it every distance
    const e=this.est.get(k); if(!e||!w) return; this.est.delete(k); const s=w/e; if(s<.6||s>1.6) return; const c=Math.min(1.25,Math.max(.8,s)); this.H*=c; for(const a of this.m.values()) a.o=a.o.map(v=>v*c); for(const [q,v] of this.est) this.est.set(q,v*c); }
  place(room,r,lay,g){ // where a unit stands, or null if its wall has nothing marked yet
    const by=new Map(lay.items.map(x=>[x.it.id,x])); let ref=g; const seen=new Set();
    while(ref&&!this.m.has(this.key(room,ref.it.id))&&!seen.has(ref)){ seen.add(ref); ref=by.get(ref.it.on??ref.it.same??ref.it.beside); }
    if(!ref||!this.m.has(this.key(room,ref.it.id))) ref=lay.items.find(x=>x.it.wall===g.it.wall&&this.m.has(this.key(room,x.it.id))); if(!ref) return null;
    const A=this.m.get(this.key(room,ref.it.id)); let s0=along(ref); const mate=ref.it.mate!=null&&by.get(ref.it.mate); if(mate&&along(mate)<s0) s0=along(mate); // a unit added on its left takes the marked start
    const s=along(g)-s0; return {o:[A.o[0]+A.u[0]*s,g.y,A.o[1]+A.u[1]*s],u:A.u,n:A.n}; }
}
