// The looks of a room (r.th), taken from a client's pictures: mica colours, shutter design, handles, marble, gold and light. One place for the drawing page and for the walk.
// keys: g wood grain, m marble, b brass, e light, w glow, else a plain colour
import {boxCells,boxSecs} from './parse.js?v=s126';
export const IVO='#e8dcc8',TEAK='g#9a5a34',CREAM='#ebe1cc',GOLD='b#b48a45',LOOKS={
  ivory:{c:(it,part)=>it.mc?.c||(it.rp==='ledge'||it.type==='ledge'?'#d8c8ab':part==='slab'?'#2b2c2d':it.type==='loft'?'#efe7d8':IVO),d:it=>it.type==='wardrobe'||it.type==='panel'&&!it.pk?'flute':'',h:it=>it.type==='wardrobe'?'l:#b48a45':'s:#b48a45',gold:1},
  teak:{c:(it,part)=>part==='slab'?'#2b2c2d':it.type==='loft'?CREAM:TEAK,d:it=>it.sd?'s'+(it.lk||'A'):it.type==='panel'?'flute':'',h:it=>it.type==='loft'?'n:#000':'s:#b48a45',gold:1}};

// the marble and louver TV design (pz on every part of our TV unit, the layout stays the same): brown louver behind, a marble panel in front of it with light around, lit shelves, ledge, a glass centre in the base box
const PI='#e6d9c1',PW='g#b98450',PS='g#a9713f',PD='#2c1c10',LT='e#fff0c4',GL='w#ffe3a8'; export const pzC=it=>it.pz?(it.type==='display'||it.rp==='ledge'?PW:['top','panel','band'].includes(it.rp)?PS:PI):null;
for(const L of Object.values(LOOKS)){ const c=L.c,d=L.d; L.c=(it,p)=>it.pz?it.mc?.c||pzC(it):c(it,p); L.d=it=>it.pz?'':d(it); }
// the three fronts of its base box: glass in the centre and a drawer on both sides, or all drawers (pd 1), or all glass (pd 2)
export const pzF=it=>it.pd===1?'ddd':it.pd===2?'ggg':'dgd';
export function pzDraw(it,g,add,c){ if(!it.pz) return; const {w,h,d}=g,fall=(x,y,W,H,z)=>[1,.62,.3].forEach((f,i)=>add(W,H*f,.04,x,y-H*f,z+i*.03,GL)),strip=(x0,W,y,H,z,k=PS)=>{ add(W,H,.3,x0,y,z,PD); const n=Math.max(3,Math.round(W/2.1)),q=W/n; for(let i=0;i<n;i++) add(q*.7,H,1.1,x0+i*q+q*.15,y,z+.3,k); };
  if(it.type==='tvunit'){ add(w+.6,1.4,d+.5,-.3,h-1.3,0,PW); const F=pzF(it),q=w/3; [...F].forEach((f,i)=>{ if(f==='g'){ add(q-3,.3,.6,i*q+1.5,h-2.4,1,LT); fall(i*q+1,h-2.5,q-2,h-4,.45); if(i===1) add(Math.min(15,q-6),2.2,8,w/2-Math.min(15,q-6)/2,.8,3,'#202326'); } }); if(g.y>3){ add(w-6,.3,.6,3,-.3,2,LT); fall(2,-.3,w-4,g.y-.4,.6); } return; }
  if(it.type==='display'){ const k=it.shelves??3,S=h/(k+1); add(w-1.4,h-1.4,.1,.7,.7,.32,c); for(let i=1;i<=k+1;i++){ const y=i>k?h-.75:S*i-.4; add(w-2.4,.3,.6,1.2,y-.3,1.2,LT); fall(.8,y-.1,w-1.6,S*.8,.5); } return; }
  if(it.rp==='ledge') return;
  if(it.rp==='top'||it.rp==='band'){ if(it.rp==='band'||it.pk==='lv') strip(0,w,0,h,d,c); return; }
  // the louver over the whole width, and the marble in front of it: the louver shows on the side away from the display box, above and below
  strip(0,w,0,h,d,c); const V=it.pz>30?Math.min(it.pz,h):h,L=it.pl==='l',S=Math.max(10,Math.min(20,w*.2)),x0=L?0:S,mw=w-S,y0=7,mh=V-y0-4,z=d+1.5; if(mh<12) return;
  const halo=(f,i)=>{ const q=f*5,k=z+i*.03-.05; add(mw+(L?q:q),q*.8,.02,L?x0:x0-q,y0-q*.8,k,GL); add(mw+q,q*.6,.02,L?x0:x0-q,y0+mh,k,GL); add(q,mh,.02,L?x0+mw:x0-q,y0,k,GL); }; [1,.62,.3].forEach(halo);
  add(mw,mh,1.5,x0,y0,z+.3,'q'); for(const [a,b,x,y] of [[mw,.3,x0,y0-.3],[mw,.3,x0,y0+mh],[.3,mh,L?x0+mw:x0-.3,y0]]) add(a,b,.5,x,y,z+.3,LT);
  { const m=L?w-S/2:S/2,y=V*.58; add(4,4,.8,m-2,y-2,z,'b#a98445'); add(.9,20,.9,m-.45,y-10,z+.8,LT); add(1.3,2.2,1.3,m-.65,y-1.1,z+.7,'b#a98445'); }
  const tw=Math.min(57,mw-10),th=Math.min(tw*.57,mh-6),tx=x0+(mw-tw)/2,ty=y0+(mh-th)/2; add(tw,th,1.4,tx,ty,z+1.9,'#17191a'); add(tw-1,th-1,.1,tx+.5,ty+.5,z+3.3,'#0b0d10'); }
export const LOOKNAME={ivory:'Ivory, marble and gold',teak:'Teak and cream'};
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const marbleDraw=(c,w,h,bg='#f7f4ef',vein='120,113,106')=>{ c.fillStyle=bg; c.fillRect(0,0,w,h); const V=(x0,y0,x1,y1,lw,a)=>{ const n=9; let px=x0,py=y0; c.lineCap='round'; for(let i=1;i<=n;i++){ const t=i/n,x=x0+(x1-x0)*t+(rnd()-.5)*w*.07,y=y0+(y1-y0)*t+(rnd()-.5)*h*.05; c.strokeStyle='rgba('+vein+','+(a*(.55+rnd()*.6))+')'; c.lineWidth=lw*(.5+rnd()); c.beginPath(); c.moveTo(px,py); c.quadraticCurveTo((px+x)/2+(rnd()-.5)*50,(py+y)/2+(rnd()-.5)*50,x,y); c.stroke(); px=x; py=y; } }; const L=[[0,.02,1,.42],[0,.3,1,.78],[.1,.62,1,1.02],[0,.72,.6,1.05],[.35,-.05,1,.2]]; c.filter='blur(16px)'; for(const q of L) V(q[0]*w,q[1]*h,q[2]*w,q[3]*h,46,.2); c.filter='blur(2px)'; for(const q of L){ V(q[0]*w,q[1]*h,q[2]*w,q[3]*h,9,.42); V(q[0]*w,(q[1]+.03)*h,q[2]*w,(q[3]+.05)*h,3,.5); } c.filter='none'; for(let i=0;i<14;i++) V(rnd()*w,rnd()*h,rnd()*w,rnd()*h,1.2,.16); };
export const goldDraw=(c,w,h)=>marbleDraw(c,w,h,'#eee5d6','176,136,84'); // ivory marble with gold veins
// what belongs to the look besides the colours: marble and gold lines on the TV wall, light in the open boxes, the frame of the loft, the cushions. add(w,h,d,x,y,z,key)
export function lookExtra(th,it,g,add){ if(it.pz) return; const ivory=th==='ivory',LED='e#fff0c4';
    if(ivory&&(it.rp==='panel'||it.rp==='top')&&g.w>50){ const w=Math.min(66,g.w*.56),x=(g.w-w)/2,z=it.rp==='top'?1.7:g.d+.1; add(w,g.h-.1,1.1,x,.05,z,'m'); add(.7,g.h,1,x-.8,0,z-.1,LED); add(.7,g.h,1,x+w+.1,0,z-.1,LED); add(3.4,g.h,.05,x-4.2,0,z+.45,'w#ffdf9a'); add(3.4,g.h,.05,x+w+.8,0,z+.45,'w#ffdf9a'); for(const u of [x*.45,g.w-x*.45]) add(.5,g.h,.6,u-.25,0,z+.1,GOLD); }
    if(ivory&&it.wp&&g.w>30) for(const u of g.w>70?[.22,.5,.78]:[.3,.7]) add(.5,g.h,.5,g.w*u-.25,0,g.d+.35,GOLD);
    if(it.type==='wallbox'&&['w','p','g'].includes(it.vt)){ const C=boxCells(it),S=boxSecs(it,g.w); S.forEach((q,i)=>{ for(let k=1;k<=C[i]+1;k++){ const y=k>C[i]?g.h-.9:g.h*k/(C[i]+1)-.65; add(q.w-2.4,.3,.5,q.a+1.2,y,2,LED); add(q.w-1.8,Math.min(9,g.h/(C[i]+1)*.6),.04,q.a+.9,y-Math.min(9,g.h/(C[i]+1)*.6),.75,'w#ffe2a6'); } }); }
    if(it.fl){ add(g.w-3,.3,.6,1.5,-.4,g.d*.55,LED); add(g.w-4,.04,g.d-2,2,-g.y+.15,1,'w#ffdf9a'); }
    if(!ivory&&it.type==='loft'){ const z=g.d-.1; add(g.w,1.6,.9,0,0,z,TEAK); add(g.w,1.6,.9,0,g.h-1.6,z,TEAK); add(1.6,g.h,.9,0,0,z,TEAK); add(1.6,g.h,.9,g.w-1.6,0,z,TEAK); }
    if(it.type==='seat'){ add(g.w-.6,3.6,g.d-.4,.3,g.h,.2,'#ded2bd'); for(const u of [1,g.w-6.5]) add(5.5,5.5,g.d-3,u,g.h+3.6,1,'#e6dccb'); add(11,11,4,g.w*.3-5,g.h+3.6,1.2,'#a8503f'); add(11,10,4,g.w*.62-5,g.h+3.6,1.6,'#cdbfa5'); } }
// the front of one shutter, drawer or panel in the drawing page: put(x,y,z,w,h,d,key)
export function lookFace(ds,x,y,z,w,h,k,put,last){ if(!ds||w<4||h<4) return; const rib=(a,b,t)=>{ const c=Math.max(3,Math.round(b/t)),q=b/c; put(a,y,z,b,h,.06,k[0]==='g'?'#3f2114':'#b3a58c'); for(let i=0;i<c;i++) put(a+i*q+q*.14,y,z,q*.72,h,.36,k); }; if(ds==='flute') return rib(x,w,1.6); if(ds!=='sA'&&ds!=='sB') return; const n=Math.min(w*(ds==='sA'?.24:.3),ds==='sA'?7:11); if(ds==='sA'){ put(last?x+w-n:x,y,z,n,h,.2,CREAM); if(last) rib(x,w-n,1.7); } else{ put(last?x:x+n,y,z,w-n,h,.2,CREAM); rib(last?x+w-n:x,n,1.7); } }
