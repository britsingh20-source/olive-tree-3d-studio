// Draws one room from layout(). Exact outer sizes as measured; shutter splits, colours and thicknesses are only for looks.
import * as T from 'three';
import {freeFront,ledges,LEDGE,notch,pergola,PLATE,UNITCOL,unitDoors,autoCount,dressing,TYPES,PARTS,FIX,fmt,sections,shutterCount} from './parse.js?v=s89';
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
const wood=canvasTex(256,512,(c,w,h)=>{c.fillStyle='#a77d56';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const v=Math.sin(i*47.2)*.5+.5;c.strokeStyle=i%2?'rgba(60,32,14,.13)':'rgba(255,236,205,.12)';c.lineWidth=.5+v*2.4;c.beginPath();c.moveTo(i*1.55,0);c.bezierCurveTo(i*1.55+9,h*.3,i*1.55-9,h*.6,i*1.55+3,h);c.stroke();}});
const grain=canvasTex(256,512,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let i=0;i<190;i++){const v=Math.sin(i*31.7)*.5+.5;c.strokeStyle='rgba(40,22,10,'+(.05+v*.14)+')';c.lineWidth=.5+v*2.2;c.beginPath();c.moveTo(i*1.4,0);c.bezierCurveTo(i*1.4+8,h*.3,i*1.4-8,h*.6,i*1.4+3,h);c.stroke();}}); // grain runs from bottom to top
const COL={ledge:'#8a6a4a',display:'#d8c7a8',loft:'#e6dfd0',top:'#e6dfd0',base:'#8fa491',tvunit:'#6f7c74',panel:'#cbbd9f',entpanel:'#b98f62',shoe:'#c3b190',pooja:'#d9b877',study:'#c3b190',dresser:'#c9b7a4',worn:'#a3ac96',shelf:'#c9b18c',seat:'#c9b18c',bed:'#b89a78',pillar:'#d5d2c8',partition:'#cfc7b6',arch:'#8a5a34',floorbox:'#7d6a58',beam:'#d5d2c8',box:'#c3b190',...Object.fromEntries(Object.entries(UNITCOL).map(([t,c])=>[t,c[1]]))};
const cache=new Map();
function mat(key,ghost){const k=key+(ghost?'*':'');if(cache.has(k))return cache.get(k);
  const m=new T.MeshStandardMaterial({roughness:.78,...(key==='wood'?{map:wood}:key[0]==='g'?{map:grain,color:key.slice(1)}:{color:key}),...(ghost?{transparent:true,opacity:.42,depthWrite:false}:{})});m.userData.keep=true;cache.set(k,m);return m;}
const edgeM=new T.LineBasicMaterial({color:'#3b4a42',transparent:true,opacity:.55}),dashM=new T.LineDashedMaterial({color:'#b5802a',dashSize:3,gapSize:2}),selM=new T.LineBasicMaterial({color:'#0f6b4f'}),dimM=new T.LineBasicMaterial({color:'#0f4637',depthTest:false,transparent:true}),dimGhost=new T.LineBasicMaterial({color:'#a86f14',depthTest:false,transparent:true});
const faint=new T.MeshBasicMaterial({color:'#e9c98a',transparent:true,opacity:.13,depthWrite:false});faint.userData.keep=true;
const unit=new T.BoxGeometry(1,1,1);
// glass shutters and concealed light
const glassM=new T.MeshStandardMaterial({color:'#cfe3e6',roughness:.12,transparent:true,opacity:.2,depthWrite:false}),ledM=new T.MeshBasicMaterial({color:'#fff3cf'}),glowM=new T.MeshBasicMaterial({map:canvasTex(8,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,214,130,.85)');g.addColorStop(.35,'rgba(255,214,130,.3)');g.addColorStop(1,'rgba(255,214,130,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}),transparent:true,depthWrite:false});const hidM=new T.MeshBasicMaterial({visible:false});for(const m of [glassM,ledM,glowM,hidM])m.userData.keep=true;
export function label(text,{ghost,small,hot}={}){
  const fs=44,c=document.createElement('canvas'),x=c.getContext('2d'),f='600 '+fs+'px system-ui,-apple-system,Roboto,sans-serif';x.font=f;const w=Math.ceil(x.measureText(text).width)+36;c.width=w;c.height=68;x.font=f;
  x.fillStyle=hot?'#e85d00':ghost?'#fff4dc':'#173d32';x.beginPath();x.roundRect(2,2,w-4,64,20);x.fill();if(ghost){x.strokeStyle='#b5802a';x.lineWidth=3;x.stroke();}
  x.fillStyle=ghost?'#7d5010':'#fff';x.textBaseline='middle';x.fillText(text,18,36);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:false,transparent:true}));s.userData.px=[w/68*(small?17:21),small?17:21];s.renderOrder=20;return s;}

export function buildRoom(r,lay,{selected=null,unit:u='ft',sizes=true,only=null,ar=null}={}){
  const root=new T.Group(),pick=[],labels=[];const {L,W,H}=lay;
  const line=(pts,m,g)=>{const l=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p))),m);if(m===dashM)l.computeLineDistances();l.renderOrder=m.depthTest?1:15;g.add(l);return l;};
  const put=(g,s,p)=>{s.position.set(...p);g.add(s);labels.push(s);};
  // floor always; walls only for sizes that were measured, and one-sided so they never block the view
  const plane=(w,h,col,p,ry,rx=0,wall)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:col,roughness:1}));m.position.set(...p);m.rotation.set(rx,ry,0);if(wall)m.userData.wall=wall;root.add(m);};
  if(!ar){plane(L,W,'#dcd6c8',[L/2,-.15,W/2],0,-Math.PI/2);
  const grid=[];for(let x=0;x<=L+.01;x+=12)grid.push([x,-.05,0],[x,-.05,W]);for(let z=0;z<=W+.01;z+=12)grid.push([0,-.05,z],[L,-.05,z]);line(grid,new T.LineBasicMaterial({color:'#c4bca9'}),root);
  if(r.l!=null){plane(L,H,'#f1eee5',[L/2,H/2,-.15],0,0,'back');plane(L,H,'#f1eee5',[L/2,H/2,W+.15],Math.PI,0,'front');}
  if(r.w!=null){plane(W,H,'#e9e6dc',[-.15,H/2,W/2],Math.PI/2,0,'left');plane(W,H,'#e9e6dc',[L+.15,H/2,W/2],-Math.PI/2,0,'right');}
  if(sizes&&selected==null){if(r.l!=null)put(root,label(fmt(L,u),{small:true}),[L/2,0,W+4]);if(r.w!=null)put(root,label(fmt(W,u),{small:true}),[L+4,0,W/2]);if(r.h!=null)put(root,label(fmt(H,u),{small:true}),[L,H/2,W*.02]);}}

  for(const g of lay.items){const it=g.it,X=TYPES[it.type],{w,h,d}=g,ghost=g.miss.length>0,G=new T.Group(),sel=it.id===selected;G.userData.id=it.id;
    const wall=it.wall;
    if(ar){const t=ar(g);if(!t)continue;G.matrixAutoUpdate=false;G.matrix.makeBasis(new T.Vector3(t.u[0],0,t.u[1]),new T.Vector3(0,1,0),new T.Vector3(t.n[0],0,t.n[1])).setPosition(...t.o);}
    else if(wall==='left'){G.rotation.y=Math.PI/2;G.position.set(0,g.y,g.a+w);}else if(wall==='right'){G.rotation.y=-Math.PI/2;G.position.set(L,g.y,g.a);}else if(wall==='front'){G.rotation.y=Math.PI;G.position.set(L-g.a,g.y,W);}else G.position.set(g.a,g.y,0);if(g.off&&!ar)G.translateZ(g.off);
    const box=(bw,bh,bd,x,y,z,key)=>{const m=new T.Mesh(unit,mat(key,ghost));m.scale.set(Math.max(bw,.05),Math.max(bh,.05),Math.max(bd,.05));m.position.set(x+bw/2,y+bh/2,z+bd/2);m.userData.id=it.id;G.add(m);pick.push(m);return m;};
    const key=it.mc?.c||(it.pk==='lv'?'#e4dccb':it.type==='wardrobe'?'wood':COL[it.type]||'#c3b190'),bare=it.type==='wallbox'&&['p','w','g'].includes(it.vt),inner=bare&&it.mc?.c?it.mc.c:'#efe6d4';
    // carcass depth stays exact: front thickness .7 in is taken from inside d
    const front=(x0,y0,fw,fh,z)=>{ // shutters above, drawers below, in the measured face
      const gap=.18,nd=shutterCount(r,g),dr=it.drawers||0,low=dr?Math.min(fh*(nd||it.shelves?.35:1),dr*9):0;
      for(let i=0;i<dr;i++){const q=low/dr;box(fw-2*gap,q-2*gap,.7,x0+gap,y0+i*q+gap,z,key);box(Math.min(5,fw*.3),.35,.4,x0+fw/2-Math.min(5,fw*.3)/2,y0+i*q+q*.72,z+.7,'#3f423f');}
      if(low>=fh-.1)return;const n=nd||(it.shelves?0:1);
      for(let i=0;i<n;i++){const q=fw/n;box(q-2*gap,fh-low-2*gap,.7,x0+i*q+gap,y0+low+gap,z,key);
        if(nd){const hx=x0+(n===1?(it.hd==='l'?1.2:fw-1.6):i%2?i*q+1.1:(i+1)*q-1.6),hh=Math.min(6,(fh-low)*.4),hy=g.y>50?y0+low+1.5:y0+low+Math.min((fh-low)*.5,42);box(.4,hh,.5,hx,hy,z+.7,'#3f423f');}}
      if(!n)shelves(x0,y0+low,fw,fh-low,z);};
    const shelves=(x0,y0,fw,fh,dd)=>{const k=it.shelves??2;for(let i=1;i<=k;i++)box(fw-1.4,.7,dd-.6,x0+.7,y0+fh*i/(k+1)-.35,.4,key);};
    const carcass=(x0,y0,bw,bh,bd,open)=>{const t=Math.min(.7,bw/4,bh/4);box(t,bh,bd,x0,y0,0,key);box(t,bh,bd,x0+bw-t,y0,0,key);if(!open)box(bw-2*t,t,bd,x0+t,y0,0,key);box(bw-2*t,t,bd,x0+t,y0+bh-t,0,key);box(bw-2*t,bh-2*t,.3,x0+t,y0+t,0,inner);};
    const doorsOn=(x0,y0,fw,fh,z,k,up)=>{const n=k||autoCount(fw),q=fw/n;for(let i=0;i<n;i++){box(q-.3,fh-.3,.7,x0+i*q+.15,y0+.15,z,key);box(.5,Math.min(5.5,fh*.4),.5,x0+(n===1&&it.hd==='l'?1.2:n===1||i%2===0&&i<n-1||n%2&&i===n-1?(i+1)*q-1.7:i*q+1.2),up===2?y0+fh*.5-2.75:up?y0+fh-1.8-Math.min(5.5,fh*.4):y0+1.5,z+.7,'#3f423f');}}; // up: a low box on the floor has its handles at the top of the doors, a box on the wall at the bottom
    const tags=[],lit=(m,bw,bh,bd,x,y,z)=>{const o=box(bw,bh,bd,x,y,z,'#fff3cf');if(!ghost)o.material=m;return o;},glow=(bw,bh,x,yTop,z)=>{if(ghost)return;const o=new T.Mesh(new T.PlaneGeometry(bw,bh),glowM);o.position.set(x+bw/2,yTop-bh/2,z);o.renderOrder=2;G.add(o);},
      glassDoors=(x0,y0,fw,fh,z,n,hd)=>{const q=fw/n,t=1.1,k='#3a3f3d';for(let i=0;i<n;i++){const a=x0+i*q+.15,b=q-.3;for(const[u,v,s,r]of[[a,y0+.15,b,t],[a,y0+fh-t-.15,b,t],[a,y0+t,t,fh-2*t],[a+b-t,y0+t,t,fh-2*t]])box(s,r,.7,u,v,z,k);const o=lit(glassM,b-2*t,fh-2*t,.3,a+t,y0+t,z+.2);o.renderOrder=3;box(.4,5,.5,x0+(n===1?(hd==='l'?1.5:fw-1.9):i%2?i*q+1.2:(i+1)*q-1.6),y0+1.5,z+.7,'#c9ced0');}};
    const fronts=(Y0,FH,z)=>{ // kitchen sections, left to right
      const S=sections(it,w),dark='#3f423f',gp=.18,key0=key;
      for(const q of S.list){const P=PARTS[q.p.t],x0=q.x,fw=q.w,dn=it.type==='top'&&q.p.dn||0,y0=Y0-dn,fh=FH+dn;if(fw<.5)continue;if(q.p.t==='none'){box(fw,fh,z,x0,y0,0,'#ffffff').material=hidM;continue;}const face=(yy,hh,k=key)=>box(fw-2*gp,hh-2*gp,.7,x0+gp,yy+gp,z,k),bar=(yy)=>box(Math.min(6,fw*.4),.35,.45,x0+fw/2-Math.min(6,fw*.4)/2,yy,z+.7,dark);
        box(.35,fh,z-.4,x0-.17,y0,.4,key);
        if(it.sl&&['doors','drawers','blank'].includes(P.front))box(fw,fh,.2,x0,y0,z-.25,'#414a42'); // the gaps between doors read as thin dark lines
        if(P.front==='doors'){const dw=fw/q.n,key=q.p.t==='plate'?PLATE[1]:key0;for(let i=0;i<q.n;i++){box(dw-2*gp,fh-2*gp,.7,x0+i*dw+gp,y0+gp,z,key);const hx=x0+(q.n===1?(q.p.hd==='l'?1.2:fw-1.6):i%2?i*dw+1.1:(i+1)*dw-1.6);box(.4,5,.5,hx,it.type==='top'?y0+1.5:y0+fh-7,z+.7,dark);}
          if(q.p.t==='sink'&&it.type==='base'){const sw=Math.min(24,fw-3);box(sw,.12,d*.6,x0+(fw-sw)/2,h+.02,d*.2,'#c9ced0');box(sw-2,.1,d*.6-2,x0+(fw-sw)/2+1,h+.16,d*.2+1,'#8f979a');box(.7,8,.7,x0+fw/2,h,d*.12,'#c9ced0');}
          if(q.p.t==='hob'&&it.type==='base'){const sw=Math.min(28,fw-2);box(sw,.3,d*.65,x0+(fw-sw)/2,h+.02,d*.2,'#15181a');for(const k of[.27,.73])box(6,.5,6,x0+(fw-sw)/2+sw*k-3,h+.3,d*.52-3,'#777d80');}}
        else if(P.front==='drawers'){ // first drawer shallower, as drawn only
          const n=q.n,first=n>1?fh/(n+.6)*.8:fh,rest=n>1?(fh-first)/(n-1):0;let yy=y0+fh;for(let i=0;i<n;i++){const hh=i?rest:first;yy-=hh;face(yy,hh);bar(yy+hh*.72);}}
        else if(P.front==='basket'){const n=q.n;box(fw-.8,.6,z-.6,x0+.4,y0,.4,'#efe6d4');for(let i=0;i<n;i++){const hh=fh/n;box(fw-2.4,hh*.62,z-2,x0+1.2,y0+i*hh+hh*.12,1.2,'#a9773f');for(let k=1;k<4;k++)box(fw-2.2,.25,.2,x0+1.1,y0+i*hh+hh*(.12+.62*k/4),z-.8,'#6f4a22');}}
        else if(P.front==='blank')face(y0,fh);
        else if(P.front==='lowopen'){const o=Math.min(q.p.od||12,fh-8);box(fw-.8,o,.4,x0+.4,y0,.3,inner);box(fw-.6,.7,z,x0+.3,y0+o-.35,0,key);lit(ledM,fw-2,.3,.5,x0+1,y0+o-.8,z-1.4);doorsOn(x0,y0+o,fw,fh-o,z,q.n);}
        else if(P.front==='masala'){box(fw-.8,fh,.4,x0+.4,y0,.3,inner);const n=Math.max(2,Math.round(fh/8)),sh=fh/n,c=Math.max(1,Math.floor((fw-1.6)/4)),cw=(fw-1.6)/c,jar=['#b5402c','#d9a02a','#7a5230','#c9702a','#8c8a3a'];for(let i=0;i<n;i++){box(fw-1,.6,z-.8,x0+.5,y0+i*sh,.6,key);for(let k=0;k<c;k++){box(cw-1,sh*.5,3,x0+.8+k*cw+.5,y0+i*sh+.6,z-4.2,jar[(i*2+k)%5]);box(cw-.8,.6,3.2,x0+.8+k*cw+.4,y0+i*sh+.6+sh*.5,z-4.3,'#e8e4da');}lit(ledM,fw-2,.3,.5,x0+1,y0+(i+1)*sh-.5,z-1.4);glow(fw-1.4,sh*.8,x0+.7,y0+(i+1)*sh-.3,.8);}glassDoors(x0,y0,fw,fh,z,q.n,q.p.hd);}
        else if(P.front==='glass'){const n=Math.max(2,Math.round(fh/12)),sh=fh/n,c=Math.max(1,Math.floor((fw-3)/6)),cw=(fw-3)/c;box(fw-.8,fh,.4,x0+.4,y0,.3,inner);for(let i=0;i<n;i++){if(i)box(fw-1,.5,z-1,x0+.5,y0+i*sh-.25,.6,'#dfe9ea');lit(ledM,fw-2,.3,.5,x0+1,y0+(i+1)*sh-(i<n-1?.6:1),z-1.4);glow(fw-1.4,sh*.85,x0+.7,y0+(i+1)*sh-.4,.8);
          for(let j=0;j<c;j++){const cx=x0+1.5+(j+.5)*cw,yy=y0+i*sh+(i?.3:.8);if((i+j)%2){box(1.1,sh*.18,1.1,cx-.55,yy,z*.45,'#f4f1ea');box(3,sh*.28,3,cx-1.5,yy+sh*.18,z*.45-1,'#f4f1ea');}else{for(let u=0;u<3;u++)box(4.2-u*.3,.45,4.2-u*.3,cx-2.1+u*.15,yy+u*.6,z*.45-1.4,['#f7f5ef','#7f9a9f','#f7f5ef'][u]);}}}glassDoors(x0,y0,fw,fh,z,q.n,q.p.hd);}
        else if(P.front==='scorner'){ // a door beside the corner stands open and the S trays swing out of the corner through it
          const dw=Math.min(q.p.dw||fw,fw),A=q.p.side!=='b',dx=A?x0:x0+fw-dw,bx=A?x0+dw:x0,bl=fw-dw,sg=A?1:-1;const dm=q.p.dm||0;if(dm)box(dm-gp,fh-2*gp,.9,A?bx+gp/2:bx+bl-dm+gp/2,y0+gp,z,key);if(bl-dm>1)box(bl-dm-2*gp,fh-2*gp,.7,(A?bx+dm:bx)+gp,y0+gp,z,key);
          const hx=A?dx+gp:dx+dw-gp,door=box(dw-2*gp,fh-2*gp,.7,0,y0+gp,0,key),an=1.75;if(!ghost){door.material=mat(key,ghost).clone();Object.assign(door.material,{transparent:true,opacity:.32,depthWrite:false});door.material.userData={};}door.rotation.y=-sg*an;door.position.set(hx+sg*Math.cos(an)*dw/2,y0+fh/2,z+Math.sin(an)*dw/2);
          const mx=dx+dw/2,r=Math.max(3,Math.min(6.5,dw/2-1.8)),C=new T.CatmullRomCurve3([[bl>8?bx+(A?bl*.55:bl*.45):mx,z*.42],[mx+sg*dw*.3,z*.45],[mx-sg*1,z*.8],[mx+sg*.8,z+7]].map(([a,b])=>new T.Vector3(a,0,b))),L=[],Rr=[];for(let i=0;i<=16;i++){const t=i/16,p=C.getPoint(t),v=C.getTangent(t),e=r*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(2*t-1),5)));L.push([p.x+v.z*e,p.z-v.x*e]);Rr.unshift([p.x-v.z*e,p.z+v.x*e]);}
          for(const k of[.2,.6]){const S=new T.Shape([...L,...Rr].map(([a,b])=>new T.Vector2(a,-b))),m=new T.Mesh(new T.ExtrudeGeometry(S,{depth:2.4,bevelEnabled:false}),mat('#d9dcdc',ghost));m.rotation.x=-Math.PI/2;m.position.y=y0+fh*k;m.userData.id=it.id;G.add(m);pick.push(m);}
          box(.8,fh*.9,.8,mx+sg*dw*.3-.4,y0+fh*.05,z*.45-.4,'#8d9693');}
        else if(P.front==='pull'){face(y0,fh);box(.45,Math.min(12,fh*.5),.55,x0+fw/2-.22,y0+fh*.45,z+.7,dark);}
        else if(q.p.t==='chimney'){const cw=Math.min(fw-.4,(q.p.cm||fw*2.54)/2.54),cx=x0+(fw-cw)/2,s='#b4babb';box(cw,2.6,z+6,cx,y0,.2,s);box(cw-3,.25,z+2,cx+1.5,y0-.2,1.5,'#23282a');for(let i=1;i<=5;i++){const k=i/6;box(cw*(1-k*.62),1.05,(z+6)*(1-k*.42),cx+cw*k*.31,y0+2.6+(i-1)*1.05,.2,s);}box(cw*.36,fh-7.8,z*.8,cx+cw*.32,y0+7.8,.2,'#c3c8c9');box(5,.5,.3,cx+cw/2-2.5,y0+1,z+6.2,'#23282a');}
        else if(P.front==='machine'){face(y0,fh,q.p.t==='chimney'?'#aeb4b5':'#c2c7c8');box(fw-3,fh*.55,.15,x0+1.5,y0+fh*.16,z+.7,'#23282a');box(fw-3,.5,.5,x0+1.5,y0+fh*.85,z+.7,dark);}
        else shelves(x0,y0,fw,fh,z);
        if(it.type==='top'&&q.p.t!=='chimney'&&!(q.p.gp<1)){lit(ledM,fw-.8,.3,.6,x0+.4,y0-.35,z-2.2);glow(fw,13,x0,y0-.3,.12);}if(q.p.s!==2)tags.push([(q.p.x!=null?'':PARTS[q.p.t].label+' ')+fmt(fw,u)+(dn?' × '+fmt(fh,u):''),[x0+fw/2,y0+fh*(q.x===0?.5:.5),z+2],fw]);}
      if(S.left>.13&&!it.parts.some(p=>p.x!=null))tags.push([fmt(S.left,u)+' left?',[w-S.left/2,Y0+FH/2,z+2],S.left,true]);};
    if(g.miss.includes('w')){const m=box(w,h,d,0,0,0,'#e9d7ae');m.material=faint;} // no width yet: only an empty outline, not a ready-made unit
    else if(it.pk==='lv'){box(w,h,.5,0,0,0,'#6d6250');const k=Math.max(3,Math.round(w/2.6)),p=w/k;for(let i=0;i<k;i++)box(p*.62,h,1.1,i*p+p*.19,0,.5,key);}
    else if(it.pk==='hd'){box(w,h,2.2,0,0,0,key);for(const y of[h*.33,h*.66])box(w,.35,.2,0,y,2.2,'#3a2c20');}
    else if(it.type==='ledge'){box(w,h,d,0,0,0,key);box(w-2,.4,1.2,1,-.4,d-2.4,'#ffe3a6');}
    else if(it.type==='display'){const sh=it.df==='g'||it.df==='h',D=sh?d-.8:d,n=w>21?2:1;carcass(0,0,w,h,D);if(it.df==='g')glassDoors(0,0,w,h,D,n,it.hd);if(it.df==='h')doorsOn(0,0,w,h,D,n,2);const k=it.shelves??3;for(let i=1;i<=k;i++)box(w-1.4,.7,D-.6,.7,h*i/(k+1)-.35,.3,key);}
    else if(it.type==='panel'||it.type==='entpanel'){const n=it.doors||Math.max(1,Math.round(w/24));const N=notch(r,it);if(N){const X=[...new Set([...Array(n+1).keys()].map(i=>i*w/n).concat(N.x,N.x+N.w))].sort((a,b)=>a-b);for(let i=1;i<X.length;i++){const a=X[i-1],q=X[i]-a;if(q<.3)continue;const y=a+q/2>N.x&&a+q/2<N.x+N.w?N.h:0;box(q-.2,h-y,d,a+.1,y,0,key);}}else for(let i=0;i<n;i++)box(w/n-.2,h,d,i*w/n+.1,0,0,key);for(const y of ledges(it)){const q=it.ld||LEDGE;box(w,1,q,0,y,d,'#8a6a4a');box(w-2,.4,1.2,1,y-.4,d+q-2.4,'#ffe3a6');}const D=dressing(it,w,h);for(const v of D.lv){box(v.w-.2,v.h-.2,.4,v.x+.1,.1,d,'#5a3b24');const k=Math.max(2,Math.round(v.w/1.8)),p=v.w/k;for(let i=0;i<k;i++)box(p*.55,v.h-.2,1,v.x+i*p+p*.22,.1,d+.4,'#9a6a41');}if(D.hd){box(w,D.hd.h,3,0,h-D.hd.h,d,'#7a5233');box(w-1,.5,1,.5,h-D.hd.h-.5,d+1.6,'#ffe3a6');}}
    else if(it.type==='dresser'){const lo=Math.min(30,h*.4),fd=Math.max(d-.7,d*.5);carcass(0,0,w,lo,fd);const n=it.drawers||3;for(let i=0;i<n;i++){box(w-.36,lo/n-.36,.7,.18,i*lo/n+.18,fd,key);box(5,.35,.4,w/2-2.5,i*lo/n+lo/n*.7,fd+.7,'#3f423f');}box(w,h-lo,1,0,lo,0,key);box(w-5,h-lo-6,.4,2.5,lo+3,1,'#bcd3d6');box(1,h-lo,d*.4,0,lo,0,key);box(1,h-lo,d*.4,w-1,lo,0,key);}
    else if(it.type==='mirror'){box(w,h,d*.6,0,0,0,'#8a6f4a');box(w-2,h-2,d*.4,1,1,d*.6,'#bcd3d6');}
    else if(it.type==='window'){box(w,h,.6,0,0,0,'#cfe3e8');for(const x of[0,w/2-.75,w-1.5])box(1.5,h,d-.6,x,0,.6,'#6b5a45');for(const y of[0,h-1.5])box(w,1.5,d-.7,0,y,.6,'#6b5a45');}
    else if(it.type==='door'){box(w-5,h-2.5,.8,2.5,0,0,'#d8c3a2');box(2.5,h,d,0,0,0,'#6b5a45');box(2.5,h,d,w-2.5,0,0,'#6b5a45');box(w-5,2.5,d,2.5,h-2.5,0,'#6b5a45');}
    else if(it.type==='switch'){box(w,h,d,0,0,0,'#ffffff');for(let i=0;i<3;i++)box(w*.2,h*.55,.3,w*(.12+i*.28),h*.22,d,'#c9ccc8');}
    else if(it.type==='ac'){box(w,h,d,0,0,0,'#fafafa');box(w*.9,.8,.3,w*.05,1.5,d,'#8d9693');}
    else if(it.type==='bed'){box(w,h*.55,d,0,0,0,key);box(w-2,h*.45,d-2,1,h*.55,1,'#f4efe4');const p=Math.min(24,w/2-3);for(const x of(w>50?[2,w-p-2]:[(w-p)/2]))box(p,2.5,13,x,h,3,'#ffffff');}
    else if(it.type==='study'){const t=1;box(w,t,d,0,h-t,0,key);box(t,h-t,d-1,0,0,0,key);if(it.drawers){const q=Math.min(16,w*.4);carcass(w-q,0,q,h-t,d-1);for(let i=0;i<it.drawers;i++)box(q-.4,(h-t)/it.drawers-.4,.7,w-q+.2,i*(h-t)/it.drawers+.2,d-1,key);}else box(t,h-t,d-1,w-t,0,0,key);}
    else if(it.type==='pantry'){const p=Math.min(4,h*.1),n=it.shelves||Math.max(2,Math.round((h-p)/15)-1);box(w,p,d-2,0,0,0,'#4c504d');const fd=Math.max(d-.7,d*.5);carcass(0,p,w,h-p,fd);for(let i=1;i<=n;i++)box(w-1.4,.75,Math.min(20,fd-1),.7,p+(h-p)*i/(n+1)-.38,.4,'#efe6d4');const at=G.children.length,_=front(0,p,w,h-p,fd);if(sel&&!ghost)for(const m of G.children.slice(at)){if(m.scale.y<20)continue;m.material=m.material.clone();m.material.userData={};Object.assign(m.material,{transparent:true,opacity:.38,depthWrite:false});}} // tapped: the doors turn clear and the shelves are seen
    else if(it.type==='boxunit'){const p=Math.min(4,h*.1),o=Math.max(p+6,Math.min(h-8,it.oh??h*.4)),fd=Math.max(d-.7,d*.5);box(w,p,d-2,0,0,0,'#4c504d');carcass(0,p,w,o-p,fd);carcass(0,o,w,h-o,fd);doorsOn(0,o,w,h-o,fd,unitDoors(it,w));}
    else if(it.type==='wallbox'&&it.vt==='g'){carcass(0,0,w,h,d);if(!ghost&&h>16&&d>8){const z=d*.5,put=(r0,r1,hh,x,y,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r0,hh,20),mat(c));m.position.set(x,y+hh/2,z);m.userData.id=it.id;G.add(m);};
      if(w>=11){const x=w>=22?w*.3:w/2;box(7.5,5,7,x-3.75,.8,z-3.5,'#e9e6df');put(1,1,.8,x,2.4,'#3a3f3d');put(2.2,3,7,x,5.8,'#c3cbcd');put(3.1,2.6,1.2,x,12.8,'#2f3432');box(.8,5,1.2,x+3,6.6,z-.6,'#2f3432');}
      if(w>=22){const x=w*.7;put(3.4,3.4,.8,x,.8,'#2f3432');put(3.3,2.5,7.5,x,1.6,'#b9c0c2');put(2.5,1.2,1,x,9.1,'#2f3432');box(.9,6,1.2,x+3.4,2.6,z-.6,'#2f3432');}}}
    else if(bare)carcass(0,0,w,h,d);
    else if(it.type==='wallbox'){const fd=Math.max(d-.7,d*.5),o=it.vt==='o'?Math.min(it.oh||12,h-8):0;if(o)carcass(0,0,w,o,fd);carcass(0,o,w,h-o,fd);doorsOn(0,o,w,h-o,fd,unitDoors(it,w));lit(ledM,w-.8,.3,.6,.4,-.35,fd-2.2);glow(w,13,0,-.3,.12);}
    else if(it.type==='shelf'){carcass(0,0,w,h,d);shelves(0,0,w,h,d);}
    else if(it.type==='floorbox'){const fd=Math.max(d-.7,d*.5),V=freeFront(r,{...it,w}),fw=V.b-V.a,n=autoCount(fw),q=fw/n;carcass(0,0,w,h,fd);if(V.a>.3)box(V.a,h-.3,.7,0,.15,fd,key);if(w-V.b>.3)box(w-V.b,h-.3,.7,V.b,.15,fd,key);if(it.fd)for(let i=0;i<n;i++){box(q-.3,h-.3,.7,V.a+i*q+.15,.15,fd,key);box(Math.min(6,q*.4),.4,.5,V.a+(i+.5)*q-Math.min(6,q*.4)/2,h*.68,fd+.7,'#3f423f');}else doorsOn(V.a,0,fw,h,fd,0,1);}
    else if(it.type==='arch'){const j=Math.min(3,w*.12),l=Math.min(.75,d*.2),k='#8a5a34',b='#6b4326'; // straight wood panel: 3 inch bend on both faces, 9 inch through the opening
      for(const z of[0,d-l]){box(j,h,l,0,0,z,k);box(j,h,l,w-j,0,z,k);box(w-2*j,j,l,j,h-j,z,k);}box(j-.4,h-.4,d-2*l,.2,0,l,b);box(j-.4,h-.4,d-2*l,w-j+.2,0,l,b);box(w-2*j,j-.4,d-2*l,j,h-j+.2,l,b);}
    else if(it.type==='pillar'||it.type==='beam'||it.type==='partition'){box(w,h,d,0,0,0,key);const P=pergola(it);if(P){const k='#8a5a34',H=P-h,n=Math.max(2,Math.round((w-1.5)/4.5)),q=(w-1.5)/n;box(w,1.5,d,0,h,0,k);box(w,2.5,d,0,P-2.5,0,k);for(let i=0;i<=n;i++)box(1.5,H-4,d,i*q,h+1.5,0,k);}} // the slats are drawn 1.5 inch wide, about 3 inches apart
    else if(it.type==='base'){const c=it.sl||it.ct||Math.min(1.2,h*.1),p=it.sk??Math.min(4,h*.12),bd=it.sl?d-.7:Math.max(d-1.7,d*.5); // drawn kitchens: doors in line with the slab, so a joint shows only its 2 in dummy
      box(w,c,d,0,h-c,0,'#3b3d3c');box(w,p,bd-2>0?bd-2:bd,0,0,0,'#4c504d');if(it.parts?.some(q=>q.t==='none'&&q.x!=null)){let at=0;for(const q of it.parts.filter(q=>q.t==='none'&&q.x!=null)){if(q.x-at>.6)carcass(at,p,q.x-at,h-c-p,bd);at=q.x+q.w;}if(w-at>.6)carcass(at,p,w-at,h-c-p,bd);}else carcass(0,p,w,h-c-p,bd);if(it.parts?.length)fronts(p,h-c-p,bd);else front(0,p,w,h-c-p,bd);
      for(const x of it.fix||[]){const F=FIX[x.t],fw=Math.min(F.w,w-2),fd=Math.min(F.d,d-4),x0=x.at-fw/2,z0=(d-fd)/2+.8;
        if(x.t==='sink'){box(fw,.25,fd,x0,h+.05,z0,'#dfe3e4');box(fw-3,.12,fd-4,x0+1.5,h+.3,z0+2.4,'#7f898d');box(2,.14,2,x.at-1,h+.42,z0+fd/2,'#3c4245');box(1,9,1,x.at-.5,h,z0-.6,'#c4cacc');box(1,1,6,x.at-.5,h+8.5,z0-.6,'#c4cacc');}
        else{box(fw,.4,fd,x0,h+.05,z0,'#15181a');for(const k of[.27,.73]){box(8,.5,8,x0+fw*k-4,h+.4,z0+fd/2-5,'#6e7477');box(3,.7,3,x0+fw*k-1.5,h+.5,z0+fd/2-2.5,'#b98a3a');box(1.6,.8,1.6,x0+fw*k-.8,h+.4,z0+fd-2.4,'#cfd3d4');}}}}
    else{const fd=Math.max(d-.7,d*.5);if(it.rc)box(w,4,d,0,-4,0,'#b7b4ab');const low=it.type==='top'&&it.parts?.some(p=>p.x!=null);if(low){let at=0;for(const p of it.parts){if(p.x>at+.6)carcass(at,0,p.x-at,h,fd);if(p.t!=='chimney'&&p.t!=='none'){const lo=-(p.dn||0),X0=p.x+.05,X1=p.x+p.w-.05,z=fd+.75;carcass(p.x,lo,p.w,h-lo,fd,p.t==='plate');if(!ghost&&p.x>.6)line([[X0,lo,z],[X0,h,z]],edgeM,G);if(!ghost&&X1<w-.6)line([[X1,lo,z],[X1,h,z]],edgeM,G);}at=p.x+p.w;}if(w-at>.6)carcass(at,0,w-at,h,fd);}else if(!it.cover)carcass(0,0,w,h,fd);if(it.parts?.length)fronts(0,h,fd);else front(0,0,w,h,fd);if(it.type==='seat')box(w-1,2,d-1,.5,h,.5,'#d9d3c4');}
    // outline of the exact measured envelope
    const e=.06,c=[[-e,-e,0],[w+e,-e,0],[w+e,h+e,0],[-e,h+e,0],[-e,-e,d+e],[w+e,-e,d+e],[w+e,h+e,d+e],[-e,h+e,d+e]],P=[];for(const[a,b]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])P.push(c[a],c[b]);
    if(!(it.sl||it.parts?.some(p=>p.dn||p.t==='chimney'||p.t==='none'))||ghost)line(P,sel?selM:ghost?dashM:edgeM,G);
    const szs=sizes&&(!only||only.has(it.id));if(szs)tags.forEach(([t,p,fw,gh],i)=>{const q=[...p];q[1]+=(it.parts.some(p=>p.x!=null)?(i%2?-.16:.16):((i%3)-1)*.27)*h;put(G,label(t,{small:true,ghost:gh}),q);});
    if(sel){const o=3,z=d+.5,dl=(f,a,b,p)=>{const known=it[f]!=null||(X.need.includes(f)&&!g.miss.includes(f));line([a,b],known?dimM:dimGhost,G);put(G,label(known?fmt(g[f],u):({w:'width',h:'height',d:'depth'}[f]+'?'),{ghost:!known}),p);};
      dl('w',[0,h+o,z],[w,h+o,z],[w/2,h+o,z]);dl('h',[w+o,0,z],[w+o,h,z],[w+o,h/2,z]);{const P=pergola(it);if(P){line([[w+o,h,z],[w+o,P,z]],dimM,G);put(G,label(fmt(P-h,u)),[w+o,(h+P)/2,z]);line([[-8,P,z],[w+8,P,z]],dimM,G);put(G,label('Up to '+fmt(P,u),{small:true}),[w/2,P+5,z]);}}if(!it.cover&&(X.need.includes('d')||it.d!=null))dl('d',[-o,0,0],[-o,0,d],[-o,0,d/2]);}
    else if(szs&&!X.point&&!tags.length){const t=[!g.miss.includes('w')?fmt(w,u):'?',!g.miss.includes('h')?fmt(h,u):'?'];put(G,label(t.join(' × '),{small:true,ghost}),[w/2,h/2,d+1]);}
    root.add(G);}
  return {root,pick,labels};
}
export function disposeRoom(m){m.root.traverse(o=>{if(o.isMesh||o.isLine){if(o.geometry!==unit)o.geometry.dispose();if(o.isMesh&&!o.material.userData.keep)o.material.dispose();}if(o.isSprite){o.material.map.dispose();o.material.dispose();}});}
