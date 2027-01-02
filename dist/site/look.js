import {czShelves,czLouver,LEDGE,pergola} from './parse.js?v=s136';
// The looks of a room (r.th), taken from a client's pictures: mica colours, shutter design, handles, marble, gold and light. One place for the drawing page and for the walk.
// keys: g wood grain, m marble, b brass, e light, w glow, else a plain colour
import {boxCells,boxSecs} from './parse.js?v=s136';
export const IVO='#e8dcc8',TEAK='g#9a5a34',CREAM='#ebe1cc',GOLD='b#b48a45',GLOSS='#bda08c',LOOKS={
  gloss:{c:(it,part)=>part==='slab'?'#2b2c2d':['partition','pillar','beam'].includes(it.type)?'#f1ede3':it.mc?.c||(['panel','ledge','entpanel','arch','shelf'].includes(it.type)?'g#b4652f':GLOSS),d:()=>'',h:()=>'',o:(it)=>it.type==='wallbox'&&it.mc?.c||'g#b4652f'}, // high gloss beige on every shutter; o: what is not a shutter (open boxes, sides, the inside of the basket unit) is the red-brown oak
  ivory:{c:(it,part)=>it.mc?.c||(it.rp==='ledge'||it.type==='ledge'?'#d8c8ab':part==='slab'?'#2b2c2d':it.type==='loft'?'#efe7d8':IVO),d:it=>it.type==='wardrobe'||it.type==='panel'&&!it.pk?'flute':'',h:it=>it.type==='wardrobe'?'l:#b48a45':'s:#b48a45',gold:1},
  teak:{c:(it,part)=>part==='slab'?'#2b2c2d':it.type==='loft'?CREAM:TEAK,d:it=>it.sd?'s'+(it.lk||'A'):it.type==='panel'?'flute':'',h:it=>it.type==='loft'?'n:#000':'s:#b48a45',gold:1}};

// the marble and louver TV design (pz on every part of our TV unit, the layout stays the same): brown louver behind, a marble panel in front of it with light around, lit shelves, ledge, a glass centre in the base box
const PI='#e6d9c1',PW='g#b4652f',PS='g#b87848',PD='#2c1c10',LT='e#fff0c4',GL='w#ffe3a8'; export const pzC=it=>it.pf?PW:it.cz?(it.cz===2?PS:PI):it.pz?(it.type==='display'||['ledge','band'].includes(it.rp)?PW:['top','panel'].includes(it.rp)?PS:PI):null;
for(const L of Object.values(LOOKS)){ const c=L.c,d=L.d; L.c=(it,p)=>it.pz||it.cz||it.pf?it.mc?.c||pzC(it):c(it,p); L.d=it=>it.pz||it.cz||it.pf?'':d(it); }
// the three fronts of its base box: glass in the centre and a drawer on both sides, or all drawers (pd 1), or all glass (pd 2)
export const pzF=it=>it.pd===1?'ddd':it.pd===2?'ggg':'dgd';
// half-round wood panel, a louver and shelves, without any light: shelves that stand one left, one right (see czShelves). add(…, 1 or 2): the half-round shape, flat side left or right
function czDraw(it,g,add,c){ const {w,h,d}=g,b=it.cb||0,H=h-b,R=it.cs==='r',X=(x,q)=>R?w-x-q:x,L=it.cz===2?w:it.cz===3?czLouver(it):0,sl=it.ld||LEDGE;
  if(L){ add(L,H,.3,X(0,L),b,d,PD); const n=Math.max(3,Math.round(L/2.1)),q=L/n; for(let i=0;i<n;i++) add(q*.7,H,1.1,X(0,L)+i*q+q*.15,b,d+.3,it.cz===2?c:PS); }
  if(it.cz!==2){ const W=w-L,mw=W*.62,mh=H*.78; add(mw,mh,1,X(L+.3,mw),b+(H-mh)/2,d,PW,R?2:1); }
  for(const q of czShelves(it)) add(q.w,2,sl,q.x,q.y-2,it.cz===2?d+.4:d,PW); }
// pergola with a shelf box (pf): posts left and right, in the middle a 9 inch deep box with a leaf panel above and below and three shelves, the upper and the lower one with slats and light behind. pfs: which side it opens to
// second design (pf 2): one 9 inch deep frame in line with the entrance arch, broad posts, a shelf on the left, an open box for plants in the middle, two shelves on the right, small spot lights
function pgDraw2(it,g,add,c){ const P=pergola(it); if(!P) return; const {w,h,d}=g,D=9,z0=(d-D)/2,F=it.pfs==='b',b=h+1.5,T=P-3,H=T-b,X=f=>w*f,Y=f=>b+H*f,s=Math.min(1,w/60),bx=(x0,x1,y0,y1,zz=z0,t=D,k=c)=>add(x1-x0,y1-y0,t,x0,y0,zz,k),spot=(x,y)=>add(2.2,.18,2.2,x-1.1,y-.18,d/2-1.1,LT);
  bx(0,w,h,b); bx(0,w,T,P); bx(0,1.7,b,T); bx(w-1.7,w,b,T);
  const A=[1.7,X(.295),Y(.52),Y(.52)+2.6],N=[X(.31),X(.76),Y(.115),Y(.35)],B=[X(.76),w-1.7,Y(.665),Y(.665)+2.9],C=[X(.833),X(.938),Y(.255),Y(.255)+1.5],n=Math.max(4,Math.round(w/7.5)),q=2.8*s;
  for(let i=0;i<n;i++){ const x=X(.133+.772*i/(n-1)),a=x-q/2,z=x+q/2,cut=[A,N,B].filter(o=>o[0]<z-.3&&o[1]>a+.3).map(o=>[o[2],o[3]]); if(C[0]<z-.3&&C[1]>a+.3) cut.push([C[2],B[2]]); cut.sort((m,k)=>m[0]-k[0]); let y=b; for(const [m,k] of [...cut,[T,T]]){ if(m-y>.4) bx(a,z,y,m,d/2-1.6,3.2); y=Math.max(y,k); } }
  for(const o of [A,B,C]) bx(...o); const t=1.3; bx(N[0],N[1],N[2],N[2]+t); bx(N[0],N[1],N[3]-t,N[3]); bx(N[0],N[0]+t,N[2]+t,N[3]-t); bx(N[1]-t,N[1],N[2]+t,N[3]-t); bx(N[0]+t,N[1]-t,N[2]+t,N[3]-t,F?z0+.3:z0+D-.9,.6); bx(N[0]+t,N[1]-t,N[2]+t,N[3]-t,F?z0+.9:z0+D-1.2,.3,'#d9c3a2');
  for(const f of [.15,.515,.885]) spot(X(f),T); spot((A[0]+A[1])/2,A[2]); spot((N[0]+N[1])/2,N[3]-t); for(const f of [.22,.5,.78]) spot(N[0]+(N[1]-N[0])*f,N[2]); spot((C[0]+C[1])/2,B[2]); spot((C[0]+C[1])/2,C[2]); }
function pgDraw(it,g,add,c){ if(it.pf===2) return pgDraw2(it,g,add,c); const P=pergola(it); if(!P) return; const {w,h,d}=g,b=h+1.5,H=P-2.5-b,B=w<40?0:Math.max(14,Math.min(18,w*.27)),x0=(w-B)/2,D=9,z0=(d-D)/2,F=it.pfs==='b',Z=(z,t)=>F?z0+D-z-t:z0+z,bk=(x,W,y,Hh,z,t,k,s)=>add(W,Hh,t,x,y,Z(z,t),k,s);
  add(w,1.5,d,0,h,0,c); add(w,2.5,d,0,P-2.5,0,c); const side=(a,W)=>{ const n=Math.max(1,Math.round((W-1.5)/4.5)),q=(W-1.5)/n; for(let i=0;i<=n;i++) add(1.5,H,d,a+i*q,b,0,c); }; if(!B){ side(0,w); return; } side(0,x0-3); side(x0+B+3,x0-3);
  add(1,H,D,x0,b,z0,c); add(1,H,D,x0+B-1,b,z0,c); for(const x of [x0-.35,x0+B]) add(.35,H,.6,x,b,d/2-.3,LT); const W=B-2,X=x0+1,lf=Math.max(7,H*.17),sh=(H-2*lf)/3,Y=[b,b+lf,b+lf+sh,b+lf+2*sh,b+lf+3*sh,b+H]; bk(x0+1,W,b,H,D-.5,.5,c);
  Y.forEach(y=>bk(X,W,Math.min(y,b+H-.9),.9,0,D-.6,c));
  for(const i of [0,4]){ const y=Y[i]+.9,q=Y[i+1]-y; bk(X,W,y,q,2.2,.5,'e#f6e7c8'); bk(X+W*.06,W*.88,y+.1,q-.4,1.6,.6,c,3); }
  for(const i of [1,3]){ const y=Y[i]+.9,q=Y[i+1]-y; bk(X,W,y,q,D-.7,.2,'e#ffe6b0'); const n=Math.round(W/1.8),p=W/n; for(let k=0;k<n;k++) bk(X+k*p+p*.22,p*.56,y,q,D-1.6,.8,c); }
  { const y=Y[2]+.9,q=Y[3]-y; bk(X,W,y,q,D-.8,.3,PI); bk(X+W/2-1,2,y+q-.25,.25,3,2,LT); } }
export function pzDraw(it,g,add,c){ if(it.pf) return pgDraw(it,g,add,c); if(it.cz) return czDraw(it,g,add,c); if(!it.pz) return; const {w,h,d}=g,fall=(x,y,W,H,z)=>{ for(let i=0;i<8;i++){ const f=(i+1)/8*(.55+.45*(i+1)/8); add(W,H*f,.004,x,y-H*f,z+i*.02,'w#ffe3a9'); } },strip=(x0,W,y,H,z,k=PS)=>{ add(W,H,.3,x0,y,z,PD); const n=Math.max(3,Math.round(W/2.1)),q=W/n; for(let i=0;i<n;i++) add(q*.7,H,1.1,x0+i*q+q*.15,y,z+.3,k); };
  if(it.type==='tvunit'){ add(w+.6,1.4,d+.5,-.3,h-1.3,0,PW); const F=pzF(it),q=w/3; [...F].forEach((f,i)=>{ if(f==='g'){ add(q-3,.3,.6,i*q+1.5,h-2.4,1,LT); fall(i*q+1,h-2.5,q-2,h-4,.45); if(i===1) add(Math.min(15,q-6),2.2,8,w/2-Math.min(15,q-6)/2,.8,3,'#202326'); } }); if(g.y>3){ add(w-6,.3,.6,3,-.3,2,LT); fall(2,-.3,w-4,g.y-.4,.6); } return; }
  if(it.type==='display'){ const k=it.shelves??3,S=h/(k+1); add(w-1.4,h-1.4,.1,.7,.7,.32,c); for(let i=1;i<=k+1;i++){ const y=i>k?h-.75:S*i-.4; add(w-2.4,.3,.6,1.2,y-.3,1.2,LT); fall(.8,y-.1,w-1.6,S*.8,.5); } return; }
  if(it.rp==='ledge') return;
  // from the ledge to the lintel: a plain wood panel that stands forward. The louver above is pasted on the wall, so the LED strip lies on the step and lights it from below
  if(it.rp==='band'){ add(w,h,Math.max(.3,3.2-d),0,0,d,c); add(w-1,.3,.6,.5,h,2,LT); for(let i=0;i<12;i++) add(w,1.2+i*1.5,.004,0,h,1.5+i*.02,'w#ffe3a9'); return; }
  if(it.rp==='top'){ if(it.pk==='lv') strip(0,w,0,h,0,c); return; }
  // the marble over the whole width of the panelling; the louver behind it shows only above and below, with light
  strip(0,w,0,h,d,c); const V=it.pz>30?Math.min(it.pz,h):h,x0=0,mw=w,y0=7,mh=V-y0-4,z=d+1.5; if(mh<12) return;
  for(let i=0;i<8;i++){ const k=z+i*.02-.05,f=(i+1)/8; add(mw,f*5,.004,x0,y0-f*5,k,'w#ffe3a9'); add(mw,f*3.6,.004,x0,y0+mh,k,'w#ffe3a9'); }
  add(mw,mh,1.5,x0,y0,z+.3,'q'); for(const y of [y0-.3,y0+mh]) add(mw,.3,.5,x0,y,z+.3,LT);
  const tw=Math.min(57,mw-10),th=Math.min(tw*.57,mh-6),tx=x0+(mw-tw)/2,ty=y0+(mh-th)/2; add(tw,th,1.4,tx,ty,z+1.9,'#17191a'); add(tw-1,th-1,.1,tx+.5,ty+.5,z+3.3,'#0b0d10'); }
export const LOOKNAME={ivory:'Ivory, marble and gold',teak:'Teak and cream',gloss:'Beige gloss and wood'};
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const marbleDraw=(c,w,h,bg='#f7f4ef',vein='120,113,106')=>{ c.fillStyle=bg; c.fillRect(0,0,w,h); const V=(x0,y0,x1,y1,lw,a)=>{ const n=9; let px=x0,py=y0; c.lineCap='round'; for(let i=1;i<=n;i++){ const t=i/n,x=x0+(x1-x0)*t+(rnd()-.5)*w*.07,y=y0+(y1-y0)*t+(rnd()-.5)*h*.05; c.strokeStyle='rgba('+vein+','+(a*(.55+rnd()*.6))+')'; c.lineWidth=lw*(.5+rnd()); c.beginPath(); c.moveTo(px,py); c.quadraticCurveTo((px+x)/2+(rnd()-.5)*50,(py+y)/2+(rnd()-.5)*50,x,y); c.stroke(); px=x; py=y; } }; const L=[[0,.02,1,.42],[0,.3,1,.78],[.1,.62,1,1.02],[0,.72,.6,1.05],[.35,-.05,1,.2]]; c.filter='blur(16px)'; for(const q of L) V(q[0]*w,q[1]*h,q[2]*w,q[3]*h,46,.2); c.filter='blur(2px)'; for(const q of L){ V(q[0]*w,q[1]*h,q[2]*w,q[3]*h,9,.42); V(q[0]*w,(q[1]+.03)*h,q[2]*w,(q[3]+.05)*h,3,.5); } c.filter='none'; for(let i=0;i<14;i++) V(rnd()*w,rnd()*h,rnd()*w,rnd()*h,1.2,.16); };
// red-brown oak (the TV wood): boards of different tone, straight grain or long arches, fine dark pores. One tile is about 34 inches wide and 90 inches high
export const REDOAK='g#b4652f', oakDraw=(c,w,h)=>{ let sd=41; const q=()=>(sd=(sd*16807)%2147483647)/2147483647,T=['#cd8553','#bd7443','#d79260','#c37c4a','#d08a58','#b56d3e','#d99564','#c67f4c']; let x=0,i=0;
  while(x<w){ let bw=w*(.085+q()*.05); if(w-x-bw<w*.06) bw=w-x; c.save(); c.beginPath(); c.rect(x,0,bw,h); c.clip(); c.fillStyle=T[i%T.length]; c.fillRect(x,0,bw,h);
    for(let k=0;k<7;k++){ c.fillStyle=q()>.5?'rgba(226,150,92,.13)':'rgba(96,38,12,.12)'; c.fillRect(x+q()*bw,0,bw*(.08+q()*.25),h); }
    if(i%3===1){ const cx=x+bw*(.4+q()*.2); for(let y=-h*.55;y<h*1.05;y+=h*(.018+q()*.02)){ const H=h*(.3+q()*.12),j=(q()-.5)*bw*.1; for(const s of [-1,1]){ c.strokeStyle='rgba(104,42,14,'+(.34+q()*.3)+')'; c.lineWidth=1.6+q()*3.4; c.beginPath(); c.moveTo(cx+j,y); c.bezierCurveTo(cx+j+s*bw*.16,y+H*.06,cx+s*bw*.34,y+H*.42,cx+s*bw*.62,y+H*1.15); c.stroke(); } } }
    else for(let k=0;k<bw/4.2;k++){ const a=x+q()*bw,d=(q()-.5)*bw*.16; c.strokeStyle='rgba(104,42,14,'+(.14+q()*.34)+')'; c.lineWidth=.8+q()*2.6; c.beginPath(); c.moveTo(a,-5); c.bezierCurveTo(a+d,h*.3,a-d,h*.68,a+d*.5,h+5); c.stroke(); }
    for(let k=0;k<bw*2.2;k++){ c.fillStyle='rgba(70,26,8,'+(.12+q()*.26)+')'; c.fillRect(x+q()*bw,q()*h,1+q(),5+q()*22); }
    c.restore(); c.fillStyle='rgba(70,26,8,.34)'; c.fillRect(x,0,1.3,h); x+=bw; i++; } };
export const goldDraw=(c,w,h)=>marbleDraw(c,w,h,'#eee5d6','176,136,84'); // ivory marble with gold veins
// what belongs to the look besides the colours: marble and gold lines on the TV wall, light in the open boxes, the frame of the loft, the cushions. add(w,h,d,x,y,z,key)
export function lookExtra(th,it,g,add){ if(it.pz||it.cz) return; const ivory=th==='ivory',LED='e#fff0c4';
    if(ivory&&(it.rp==='panel'||it.rp==='top')&&g.w>50){ const w=Math.min(66,g.w*.56),x=(g.w-w)/2,z=it.rp==='top'?1.7:g.d+.1; add(w,g.h-.1,1.1,x,.05,z,'m'); add(.7,g.h,1,x-.8,0,z-.1,LED); add(.7,g.h,1,x+w+.1,0,z-.1,LED); add(3.4,g.h,.05,x-4.2,0,z+.45,'w#ffdf9a'); add(3.4,g.h,.05,x+w+.8,0,z+.45,'w#ffdf9a'); for(const u of [x*.45,g.w-x*.45]) add(.5,g.h,.6,u-.25,0,z+.1,GOLD); }
    if(ivory&&it.wp&&g.w>30) for(const u of g.w>70?[.22,.5,.78]:[.3,.7]) add(.5,g.h,.5,g.w*u-.25,0,g.d+.35,GOLD);
    if(it.type==='wallbox'&&['w','p','g'].includes(it.vt)){ const C=boxCells(it),S=boxSecs(it,g.w); S.forEach((q,i)=>{ for(let k=1;k<=C[i]+1;k++){ const y=k>C[i]?g.h-.9:g.h*k/(C[i]+1)-.65; add(q.w-2.4,.3,.5,q.a+1.2,y,2,LED); add(q.w-1.8,Math.min(9,g.h/(C[i]+1)*.6),.04,q.a+.9,y-Math.min(9,g.h/(C[i]+1)*.6),.75,'w#ffe2a6'); } }); }
    if(it.fl){ add(g.w-3,.3,.6,1.5,-.4,g.d*.55,LED); add(g.w-4,.04,g.d-2,2,-g.y+.15,1,'w#ffdf9a'); }
    if(th==='teak'&&it.type==='loft'){ const z=g.d-.1; add(g.w,1.6,.9,0,0,z,TEAK); add(g.w,1.6,.9,0,g.h-1.6,z,TEAK); add(1.6,g.h,.9,0,0,z,TEAK); add(1.6,g.h,.9,g.w-1.6,0,z,TEAK); }
    if(it.type==='seat'){ add(g.w-.6,3.6,g.d-.4,.3,g.h,.2,'#ded2bd'); for(const u of [1,g.w-6.5]) add(5.5,5.5,g.d-3,u,g.h+3.6,1,'#e6dccb'); add(11,11,4,g.w*.3-5,g.h+3.6,1.2,'#a8503f'); add(11,10,4,g.w*.62-5,g.h+3.6,1.6,'#cdbfa5'); } }
// the front of one shutter, drawer or panel in the drawing page: put(x,y,z,w,h,d,key)
export function lookFace(ds,x,y,z,w,h,k,put,last){ if(!ds||w<4||h<4) return; const rib=(a,b,t)=>{ const c=Math.max(3,Math.round(b/t)),q=b/c; put(a,y,z,b,h,.06,k[0]==='g'?'#3f2114':'#b3a58c'); for(let i=0;i<c;i++) put(a+i*q+q*.14,y,z,q*.72,h,.36,k); }; if(ds==='flute') return rib(x,w,1.6); if(ds!=='sA'&&ds!=='sB') return; const n=Math.min(w*(ds==='sA'?.24:.3),ds==='sA'?7:11); if(ds==='sA'){ put(last?x+w-n:x,y,z,n,h,.2,CREAM); if(last) rib(x,w-n,1.7); } else{ put(last?x:x+n,y,z,w-n,h,.2,CREAM); rib(last?x+w-n:x,n,1.7); } }
