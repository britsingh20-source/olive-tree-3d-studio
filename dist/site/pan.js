// Which wall the phone is pointing at, and a picture strip of the room painted while panning. It gives direction, never size.
const rad=Math.PI/180;
export function heading(alpha,beta,gamma){ // compass-like angle of the back camera, clockwise; works with the phone held upright
  const [cX,sX,cY,sY,cZ,sZ]=[Math.cos(beta*rad),Math.sin(beta*rad),Math.cos(gamma*rad),Math.sin(gamma*rad),Math.cos(alpha*rad),Math.sin(alpha*rad)];
  const x=-(cY*sZ*sX+cZ*sY),y=-(sZ*sY-cZ*cY*sX); return Math.hypot(x,y)<.35?null:(Math.atan2(x,y)/rad+360)%360; } // null: pointing at floor or ceiling
export const turn=(a,b)=>((a-b+540)%360)-180;
export const ORDER=['back','right','front','left'];
export function wallAt(rel,now){ const a=(rel+360)%360,k=Math.round(a/90)%4,w=ORDER[k]; if(!now||w===now) return w; return Math.abs(turn(a,k*90))<35?w:now; } // stays on a wall until clearly past the corner
const PX=8,SW=360*PX,SH=520;
export class Pan{
  constructor(o){this.o=o;this.rooms=new Map();this.h=null;this.on=e=>{if(e.alpha==null)return;this.raw=[e.alpha,e.beta,e.gamma];this.o.move?.();const h=heading(e.alpha,e.beta,e.gamma);if(h==null)return;this.h=h;this.update();};}
  static ask(){try{const D=window.DeviceOrientationEvent;if(!D)return Promise.resolve(false);return D.requestPermission?D.requestPermission().then(x=>x==='granted',()=>false):Promise.resolve(true);}catch{return Promise.resolve(false);}}
  start(){addEventListener('deviceorientation',this.on);} stop(){removeEventListener('deviceorientation',this.on);}
  room(){ const k=this.o.room(); if(!this.rooms.has(k)){ if(k>=0&&this.rooms.has(-1)){this.rooms.set(k,this.rooms.get(-1));this.rooms.delete(-1);} else this.rooms.set(k,{zero:this.h,wall:'back',bins:new Set(),last:null,cv:null}); } const r=this.rooms.get(k); r.zero??=this.h; return r; }
  update(){ const r=this.room(),w=wallAt(turn(this.h,r.zero),r.wall); if(w!==r.wall){ r.want===w||(r.want=w,r.since=Date.now()); if(Date.now()-r.since>300){r.wall=w;r.want=null;this.o.wall(w);} } else r.want=null; }
  set(w){ if(this.h==null)return; const r=this.room(); r.zero=(this.h-ORDER.indexOf(w)*90+360)%360; r.wall=w; r.bins.clear(); r.cv=null; r.last=null; }
  get wall(){return this.h==null?null:this.room().wall;}
  get done(){return this.h==null?0:Math.min(100,Math.round(this.room().bins.size/36*100));}
  paint(v){ if(this.h==null||!v.videoWidth)return; const r=this.room(),a=(turn(this.h,r.zero)+360+45)%360; if(!r.cv){r.cv=document.createElement('canvas');r.cv.width=SW;r.cv.height=SH;const c=r.cv.getContext('2d');c.fillStyle='#22332d';c.fillRect(0,0,SW,SH);}
    let d=r.last==null?2:turn(a,r.last); if(r.last!=null&&Math.abs(d)<.4)return; if(Math.abs(d)>20)d=Math.sign(d)*2; r.last=a; const tall=v.videoHeight>v.videoWidth,k=v.videoWidth/(tall?38:64),deg=Math.abs(d)+.5,mid=a-d/2,c=r.cv.getContext('2d');
    for(const o of [-SW,0,SW]){const x=(mid-deg/2)*PX+o;if(x<SW&&x+deg*PX>0)c.drawImage(v,v.videoWidth/2-d/2*k-deg*k/2,0,deg*k,v.videoHeight,x,0,deg*PX,SH);}
    for(let b=mid-deg/2;b<=mid+deg/2;b+=1)r.bins.add(Math.floor(((b+360)%360)/10)); }
  strip(cv){ const r=this.h!=null&&this.room(),c=cv.getContext('2d'); if(!r?.cv)return; c.drawImage(r.cv,0,0,cv.width,cv.height); c.font='600 15px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    ORDER.forEach((w,i)=>{const x=(i+.5)/4*cv.width;c.fillStyle=w===r.wall?'#ffd27a':'#fff';c.strokeStyle='#000';c.lineWidth=3;const t={back:'Back',right:'Right',front:'Entrance',left:'Left'}[w];c.strokeText(t,x,cv.height/2);c.fillText(t,x,cv.height/2);if(i){c.fillStyle='#fff8';c.fillRect(i/4*cv.width-1,0,2,cv.height);}});
    c.fillStyle='#ff5340';c.fillRect((r.last??0)/360*cv.width-2,0,4,cv.height); }
  async pictures(){ const out=[]; for(const [k,r] of this.rooms) if(r.cv&&r.bins.size>=5) out.push({room:k,blob:await new Promise(ok=>r.cv.toBlob(ok,'image/jpeg',.85))}); return out; }
}
