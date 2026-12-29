// Draws one room from layout(). Exact outer sizes as measured; shutter splits, colours and thicknesses are only for looks.
import * as T from 'three';
import {TYPES,fmt,itemName} from './parse.js';
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
const wood=canvasTex(256,512,(c,w,h)=>{c.fillStyle='#a77d56';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const v=Math.sin(i*47.2)*.5+.5;c.strokeStyle=i%2?'rgba(60,32,14,.13)':'rgba(255,236,205,.12)';c.lineWidth=.5+v*2.4;c.beginPath();c.moveTo(i*1.55,0);c.bezierCurveTo(i*1.55+9,h*.3,i*1.55-9,h*.6,i*1.55+3,h);c.stroke();}});
const COL={loft:'#e6dfd0',top:'#e6dfd0',base:'#8fa491',tall:'#8fa491',tvunit:'#6f7c74',panel:'#cbbd9f',crockery:'#b9a98d',shoe:'#c3b190',pooja:'#d9b877',study:'#c3b190',dresser:'#c9b7a4',shelf:'#c9b18c',seat:'#c9b18c',bed:'#b89a78',pillar:'#d5d2c8',beam:'#d5d2c8',box:'#c3b190'};
const cache=new Map();
function mat(key,ghost){const k=key+(ghost?'*':'');if(cache.has(k))return cache.get(k);
  const m=new T.MeshStandardMaterial({roughness:.78,...(key==='wood'?{map:wood}:{color:key}),...(ghost?{transparent:true,opacity:.42,depthWrite:false}:{})});m.userData.keep=true;cache.set(k,m);return m;}
const edgeM=new T.LineBasicMaterial({color:'#3b4a42',transparent:true,opacity:.55}),dashM=new T.LineDashedMaterial({color:'#b5802a',dashSize:3,gapSize:2}),selM=new T.LineBasicMaterial({color:'#0f6b4f'}),dimM=new T.LineBasicMaterial({color:'#0f4637',depthTest:false,transparent:true}),dimGhost=new T.LineBasicMaterial({color:'#a86f14',depthTest:false,transparent:true});
const unit=new T.BoxGeometry(1,1,1);
function label(text,{ghost,small}={}){
  const fs=44,c=document.createElement('canvas'),x=c.getContext('2d'),f='600 '+fs+'px system-ui,-apple-system,Roboto,sans-serif';x.font=f;const w=Math.ceil(x.measureText(text).width)+36;c.width=w;c.height=68;x.font=f;
  x.fillStyle=ghost?'#fff4dc':'#173d32';x.beginPath();x.roundRect(2,2,w-4,64,20);x.fill();if(ghost){x.strokeStyle='#b5802a';x.lineWidth=3;x.stroke();}
  x.fillStyle=ghost?'#7d5010':'#fff';x.textBaseline='middle';x.fillText(text,18,36);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:false,transparent:true}));s.userData.px=[w/68*(small?17:21),small?17:21];s.renderOrder=20;return s;}

export function buildRoom(r,lay,{selected=null,unit:u='ft',sizes=true}={}){
  const root=new T.Group(),pick=[],labels=[];const {L,W,H}=lay;
  const line=(pts,m,g)=>{const l=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p))),m);if(m===dashM)l.computeLineDistances();l.renderOrder=m.depthTest?1:15;g.add(l);return l;};
  const put=(g,s,p)=>{s.position.set(...p);g.add(s);labels.push(s);};
  // floor always; walls only for sizes that were measured, and one-sided so they never block the view
  const plane=(w,h,col,p,ry,rx=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:col,roughness:1}));m.position.set(...p);m.rotation.set(rx,ry,0);root.add(m);};
  plane(L,W,'#dcd6c8',[L/2,-.15,W/2],0,-Math.PI/2);
  const grid=[];for(let x=0;x<=L+.01;x+=12)grid.push([x,-.05,0],[x,-.05,W]);for(let z=0;z<=W+.01;z+=12)grid.push([0,-.05,z],[L,-.05,z]);line(grid,new T.LineBasicMaterial({color:'#c4bca9'}),root);
  if(r.l!=null)plane(L,H,'#f1eee5',[L/2,H/2,-.15],0);
  if(r.w!=null){plane(W,H,'#e9e6dc',[-.15,H/2,W/2],Math.PI/2);plane(W,H,'#e9e6dc',[L+.15,H/2,W/2],-Math.PI/2);}
  if(sizes&&selected==null){if(r.l!=null)put(root,label(fmt(L,u),{small:true}),[L/2,0,W+4]);if(r.w!=null)put(root,label(fmt(W,u),{small:true}),[L+4,0,W/2]);if(r.h!=null)put(root,label(fmt(H,u),{small:true}),[L,H/2,W*.02]);}

  for(const g of lay.items){const it=g.it,X=TYPES[it.type],{w,h,d}=g,ghost=g.miss.length>0,G=new T.Group(),sel=it.id===selected;G.userData.id=it.id;
    const wall=it.wall;
    if(wall==='left'){G.rotation.y=Math.PI/2;G.position.set(0,g.y,g.a+w);}else if(wall==='right'){G.rotation.y=-Math.PI/2;G.position.set(L,g.y,g.a);}else if(wall==='front'){G.rotation.y=Math.PI;G.position.set(L-g.a,g.y,W);}else G.position.set(g.a,g.y,0);
    const box=(bw,bh,bd,x,y,z,key)=>{const m=new T.Mesh(unit,mat(key,ghost));m.scale.set(Math.max(bw,.05),Math.max(bh,.05),Math.max(bd,.05));m.position.set(x+bw/2,y+bh/2,z+bd/2);m.userData.id=it.id;G.add(m);pick.push(m);return m;};
    const key=it.type==='wardrobe'?'wood':COL[it.type]||'#c3b190',inner='#efe6d4';
    // carcass depth stays exact: front thickness .7 in is taken from inside d
    const front=(x0,y0,fw,fh,z)=>{ // shutters above, drawers below, in the measured face
      const gap=.18,nd=it.doors||0,dr=it.drawers||0,low=dr?Math.min(fh*(nd||it.shelves?.35:1),dr*9):0;
      for(let i=0;i<dr;i++){const q=low/dr;box(fw-2*gap,q-2*gap,.7,x0+gap,y0+i*q+gap,z,key);box(Math.min(5,fw*.3),.35,.4,x0+fw/2-Math.min(5,fw*.3)/2,y0+i*q+q*.72,z+.7,'#3f423f');}
      if(low>=fh-.1)return;const n=nd||(it.shelves?0:1);
      for(let i=0;i<n;i++){const q=fw/n;box(q-2*gap,fh-low-2*gap,.7,x0+i*q+gap,y0+low+gap,z,key);
        if(nd){const hx=x0+(n===1?fw-1.6:i%2?i*q+1.1:(i+1)*q-1.6),hh=Math.min(6,(fh-low)*.4),hy=g.y>50?y0+low+1.5:y0+low+Math.min((fh-low)*.5,42);box(.4,hh,.5,hx,hy,z+.7,'#3f423f');}}
      if(!n)shelves(x0,y0+low,fw,fh-low,z);};
    const shelves=(x0,y0,fw,fh,dd)=>{const k=it.shelves??2;for(let i=1;i<=k;i++)box(fw-1.4,.7,dd-.6,x0+.7,y0+fh*i/(k+1)-.35,.4,key);};
    const carcass=(x0,y0,bw,bh,bd)=>{const t=Math.min(.7,bw/4,bh/4);box(t,bh,bd,x0,y0,0,key);box(t,bh,bd,x0+bw-t,y0,0,key);box(bw-2*t,t,bd,x0+t,y0,0,key);box(bw-2*t,t,bd,x0+t,y0+bh-t,0,key);box(bw-2*t,bh-2*t,.3,x0+t,y0+t,0,inner);};
    if(it.type==='panel'){const n=it.doors||Math.max(1,Math.round(w/24));for(let i=0;i<n;i++)box(w/n-.2,h,d,i*w/n+.1,0,0,key);}
    else if(it.type==='mirror'){box(w,h,d*.6,0,0,0,'#8a6f4a');box(w-2,h-2,d*.4,1,1,d*.6,'#bcd3d6');}
    else if(it.type==='window'){box(w,h,.6,0,0,0,'#cfe3e8');for(const x of[0,w/2-.75,w-1.5])box(1.5,h,d-.6,x,0,.6,'#6b5a45');for(const y of[0,h-1.5])box(w,1.5,d-.7,0,y,.6,'#6b5a45');}
    else if(it.type==='door'){box(w-5,h-2.5,.8,2.5,0,0,'#d8c3a2');box(2.5,h,d,0,0,0,'#6b5a45');box(2.5,h,d,w-2.5,0,0,'#6b5a45');box(w-5,2.5,d,2.5,h-2.5,0,'#6b5a45');}
    else if(it.type==='switch'){box(w,h,d,0,0,0,'#ffffff');for(let i=0;i<3;i++)box(w*.2,h*.55,.3,w*(.12+i*.28),h*.22,d,'#c9ccc8');}
    else if(it.type==='ac'){box(w,h,d,0,0,0,'#fafafa');box(w*.9,.8,.3,w*.05,1.5,d,'#8d9693');}
    else if(it.type==='bed'){box(w,h*.55,d,0,0,0,key);box(w-2,h*.45,d-2,1,h*.55,1,'#f4efe4');const p=Math.min(24,w/2-3);for(const x of(w>50?[2,w-p-2]:[(w-p)/2]))box(p,2.5,13,x,h,3,'#ffffff');}
    else if(it.type==='study'){const t=1;box(w,t,d,0,h-t,0,key);box(t,h-t,d-1,0,0,0,key);if(it.drawers){const q=Math.min(16,w*.4);carcass(w-q,0,q,h-t,d-1);for(let i=0;i<it.drawers;i++)box(q-.4,(h-t)/it.drawers-.4,.7,w-q+.2,i*(h-t)/it.drawers+.2,d-1,key);}else box(t,h-t,d-1,w-t,0,0,key);}
    else if(it.type==='shelf'){carcass(0,0,w,h,d);shelves(0,0,w,h,d);}
    else if(it.type==='pillar'||it.type==='beam')box(w,h,d,0,0,0,key);
    else if(it.type==='base'){const c=Math.min(1.2,h*.1),p=Math.min(4,h*.12),bd=Math.max(d-1.7,d*.5);box(w,c,d,0,h-c,0,'#3b3d3c');box(w,p,bd-2>0?bd-2:bd,0,0,0,'#4c504d');carcass(0,p,w,h-c-p,bd);front(0,p,w,h-c-p,bd);}
    else{const fd=Math.max(d-.7,d*.5);carcass(0,0,w,h,fd);front(0,0,w,h,fd);if(it.type==='seat')box(w-1,2,d-1,.5,h,.5,'#d9d3c4');}
    // outline of the exact measured envelope
    const e=.06,c=[[-e,-e,0],[w+e,-e,0],[w+e,h+e,0],[-e,h+e,0],[-e,-e,d+e],[w+e,-e,d+e],[w+e,h+e,d+e],[-e,h+e,d+e]],P=[];for(const[a,b]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])P.push(c[a],c[b]);
    line(P,sel?selM:ghost?dashM:edgeM,G);
    if(sel){const o=3,z=d+.5,dl=(f,a,b,p)=>{const known=it[f]!=null||(f==='w'&&!g.miss.includes('w')&&it.type==='loft');line([a,b],known?dimM:dimGhost,G);put(G,label(known?fmt(g[f],u):({w:'width',h:'height',d:'depth'}[f]+'?'),{ghost:!known}),p);};
      dl('w',[0,h+o,z],[w,h+o,z],[w/2,h+o,z]);dl('h',[w+o,0,z],[w+o,h,z],[w+o,h/2,z]);if(X.need.includes('d')||it.d!=null)dl('d',[-o,0,0],[-o,0,d],[-o,0,d/2]);}
    else if(sizes&&!X.point){const t=[it.w!=null||(it.type==='loft'&&!g.miss.includes('w'))?fmt(w,u):'?',it.h!=null?fmt(h,u):'?'];put(G,label(t.join(' × '),{small:true,ghost}),[w/2,h/2,d+1]);}
    root.add(G);}
  return {root,pick,labels};
}
export function disposeRoom(m){m.root.traverse(o=>{if(o.isMesh||o.isLineSegments){if(o.geometry!==unit)o.geometry.dispose();if(o.isMesh&&!o.material.userData.keep)o.material.dispose();}if(o.isSprite){o.material.map.dispose();o.material.dispose();}});}
