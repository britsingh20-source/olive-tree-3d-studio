import * as T from 'three';
import {earcut} from '../venki/triangulate.js';
import {exactLayout} from './exact-layout.js';
import {RectAreaLightUniformsLib} from '../vendor/RectAreaLightUniformsLib.js';
export {exactLayout};
// Mr. Vijaykumar · bedroom wardrobe (source: vib.skp).
// Positions below are source inches: x from the left end (0-120), y = height, z = 0 at the front, -20 at the back.
export const BURGEON='#b8afa4',GOTHIC='#616973',WOOD='#8f5a32',DEFAULT_FINISH=GOTHIC;
// On-screen tint: Bright found Burgeon dull (22 Dec 12:23), so it is drawn a little lighter and warmer than the sample photo.
const SCREEN={[BURGEON]:'#cdc0ae'};export const screenColor=c=>SCREEN[c]||c;
export const project={id:'vijaykumar-bedroom-v2',customer:'Mr. Vijaykumar',quotation:null};
const I=.0254,CX=60,loader=new T.TextureLoader();
let woodTex;
export function createWoodTexture(){if(!woodTex){woodTex=loader.load('./textures/wood-vertical.jpg');woodTex.colorSpace=T.SRGBColorSpace;woodTex.anisotropy=16;woodTex.userData.shared=true;woodTex.wrapS=T.MirroredRepeatWrapping;woodTex.wrapT=T.RepeatWrapping;woodTex.repeat.set(24/20.35,24/40.97);}return woodTex;}
export const createHorizontalWood=createWoodTexture;
const burgeon={name:'9021 Burgeon',code:'9021',color:BURGEON},gothic={name:'8008 Gothic Grey',code:'8008',color:GOTHIC};
export function buildModel(){
 RectAreaLightUniformsLib.init();
 const root=new T.Group(),architecture=new T.Group(),referenceRoot=new T.Group();root.add(architecture,referenceRoot);referenceRoot.visible=false;
 const units=[],actions=[],sourceMeshes=[],lightMaterial=new T.MeshBasicMaterial({color:'#ffe2a6'});
 const std=(o,c)=>{const m=new T.MeshStandardMaterial(o);m.userData.compatColor=c||o.color;return m;},phys=(o,c)=>{const m=new T.MeshPhysicalMaterial(o);m.userData.compatColor=c||o.color;return m;};
 const mat=f=>phys({color:screenColor(f.color),roughness:.83,side:T.DoubleSide},f.color);
 const inner=std({color:'#ece6dc',roughness:.9}),shelfMat=std({color:'#ddd4c6',roughness:.8}),plaster=std({color:'#ebe7df',roughness:1,side:T.DoubleSide});
 const steel=std({color:'#c9ccd0',metalness:.9,roughness:.28}),mirror=phys({color:'#dfe7ea',metalness:.75,roughness:.05,envMapIntensity:2.2,emissive:new T.Color('#aebcc3'),emissiveIntensity:.42},'#cfd8dc'),seam=std({color:'#2e3339',roughness:1});
 const fabric=std({color:'#8b8e92',roughness:1}),frameMat=std({color:'#f4f3ef',roughness:.5}),blindMat=std({color:'#e3ddd1',roughness:1,side:T.DoubleSide});
 const glass=phys({color:'#eaf4f8',roughness:.03,transparent:true,opacity:.14,clearcoat:1,depthWrite:false},'#dfeef5');
 const potMat=std({color:'#f2efe8',roughness:.55}),soil=std({color:'#4a3526',roughness:1}),leaf=std({color:'#4f7f43',roughness:.8,side:T.DoubleSide});
 const petals=['#e58aa0','#f4c95d','#ffffff','#b58ad6'].map(c=>std({color:c,roughness:.8}));
 function B(p,x0,x1,y0,y1,z0,z1,m){const o=p.userData.o||new T.Vector3(),g=new T.BoxGeometry((x1-x0)*I,(y1-y0)*I,(z1-z0)*I),pos=g.attributes.position,uv=g.attributes.uv,c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
  for(let i=0;i<pos.count;i++){const f=Math.floor(i/4),x=pos.getX(i)/I+c[0],y=pos.getY(i)/I+c[1],z=pos.getZ(i)/I+c[2];uv.setXY(i,(f<2?z:x)/24,(f<2||f>3?y:z)/24);}
  const q=new T.Mesh(g,m);q.position.set((c[0]-CX)*I-o.x,c[1]*I-o.y,c[2]*I-o.z);q.castShadow=!m.transparent;q.receiveShadow=true;p.add(q);return q;}
 function pivotAt(p,x,y,z){const q=new T.Group();q.userData.o=new T.Vector3((x-CX)*I,y*I,z*I);q.position.copy(q.userData.o);p.add(q);return q;}
 function unit(id,name,kind,angle,front=gothic,side=front){const group=new T.Group();root.add(group);const u={id,name,kind,group,angle,front:mat(front),side:mat(side),defaultFront:{...front},defaultSide:{...side},actions:[],lightNodes:[],finishable:true};u.sideSkin=u.side;u.members=[u];u.product=u;units.push(u);return u;}
 function act(u,node,type,travel,extra={}){const a={unit:u,node,type,travel,initial:node.position.clone(),open:false,value:0,...extra};actions.push(a);u.actions.push(a);node.traverse(o=>{if(o.isMesh)o.userData.action=a;});return a;}
 function strip(u,x,y,z,len,wid,L,F,k){const l=new T.RectAreaLight('#ffd6a0',k,len*I,wid*I);l.position.set((x-CX)*I,y*I,z*I);const xa=new T.Vector3(...L).normalize(),za=new T.Vector3(...F).normalize().negate(),ya=za.clone().cross(xa).normalize();xa.copy(ya.clone().cross(za)).normalize();l.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa,ya,za));u.group.add(l);u.lightNodes.push(l);return l;}
 const t=.75,g=.09,Q=Math.PI/2;
 // Handleless side-hinged door on the front plane.
 function door(u,x0,x1,y0,y1,left,extra){const p=pivotAt(u.group,left?x0:x1,(y0+y1)/2,0);B(p,x0+g,x1-g,y0+g,y1-g,-t,0,u.front);{const e=left?x1:x0;if(![2,117].includes(e)&&e!==38)B(p,left?e-g-.05:e+g,left?e-g:e+g+.05,y0+g,y1-g,-t,-.12,seam);}if(left)B(p,x1-.5,x1+g+.02,y0+.8,y1-.8,-t-.14,-t-.02,seam);act(u,p,'hinge',left?-Q:Q,{hinge:left?'left':'right',...extra});return p;}

 // 1 · Wardrobe: two-door section (rod, shelf with drawer, bottom shelf) and single-door section (5 shelves).
 const wr=unit('wardrobe','Wardrobe','wardrobe',0),w=wr.group;
 B(w,2,56,0,t,-19.6,-t-.05,wr.side);B(w,2,56,84-t,84-.02,-19.6,-t-.05,wr.side);B(w,2,56,t,84-t,-19.95,-19.6,inner);
 for(const [a,b] of [[2,2+t],[37.63,38.38],[56-t,56-.02]])B(w,a,b,t,84-t,-19.6,-t-.05,wr.side);
 for(const [a,b] of [[2+t,2+t+.06],[37.57,37.63],[38.38,38.44],[56-t-.06,56-t]])B(w,a,b,t,84-t,-19.6,-1.2,inner);
 const L0=2.81,L1=37.57;
 {const rod=new T.Mesh(new T.CylinderGeometry(.55*I,.55*I,(L1-L0)*I,20),steel);rod.rotation.z=Q;rod.position.set(((L0+L1)/2-CX)*I,78*I,-10*I);rod.castShadow=true;w.add(rod);wr.rod=rod;}
 wr.shelves=[B(w,L0,L1,35.25,36,-19.6,-1.3,shelfMat),B(w,L0,L1,14.25,15,-19.6,-1.3,shelfMat)];B(w,L0,L1,26,26.75,-19.6,-1.3,shelfMat);
 {const p=pivotAt(w,20,31,-1.4),x0=3.2,x1=36.8;B(p,x0,x1,26.95,35.05,-2.1,-1.4,shelfMat);B(p,x0+.6,x1-.6,27.2,27.6,-17.5,-2.1,inner);for(const x of [x0+.6,x1-1.1])B(p,x,x+.5,27.6,33.5,-17.5,-2.1,inner);B(p,x0+.6,x1-.6,27.6,33.5,-18,-17.5,inner);act(wr,p,'slide',13*I);wr.drawer=p;}
 {const h=(84-2*t-5*t)/6;wr.singleShelves=[];for(let k=1;k<=5;k++){const y=t+k*h+(k-1)*t;wr.singleShelves.push(B(w,38.44,55.19,y,y+t,-19.6,-1.3,shelfMat));}}
 wr.doors=[door(wr,2,20,0,84,true),door(wr,20,38,0,84,false),door(wr,38,56,0,84,false)];

 // 2 · Loft: six side-opening doors, empty inside.
 const lf=unit('loft','Loft','loft',0),l=lf.group;
 B(l,2,117,84.02,84+t,-19.95,-t-.05,lf.side);B(l,2,117,120-t,120,-19.95,-t-.05,lf.side);B(l,2,117,84+t,120-t,-19.95,-19.6,inner);
 for(const x of [38,74]){B(l,x-t/2,x+t/2,84+t,120-t,-19.6,-t-.15,inner);B(l,x-t/2,x+t/2,84+t,120-t,-t-.15,-t-.05,seam);}for(const [a,b] of [[2,2+t],[117-t,117]])B(l,a,b,84+t,120-t,-19.6,-t-.05,inner);
 lf.doors=[[2,20,1],[20,38,0],[38,56,1],[56,74,0],[74,95.5,1],[95.5,117,0]].map(([a,b,s])=>door(lf,a,b,84,120,!!s));

 // 3 · Open display shelves: Burgeon, closed side, concealed lights, small flower pots.
 const ds=unit('display','Display shelves','display',.25,burgeon),d=ds.group;ds.fixed=true;
 B(d,56,72,36,37,-6.4,0,ds.front);B(d,56,72,83,84-.02,-6.4,0,ds.front);B(d,56,57,37,83,-6.4,0,ds.front);B(d,71,72,37,83,-6.4,0,ds.side);B(d,57,71,37,83,-6.4,-6,ds.front);
 const lev=[37,48.5,60,71.5];ds.shelves=lev.slice(1).map(y=>B(d,57,71,y-t,y,-6,-.3,ds.front));
 [48.5-t,60-t,71.5-t,83].forEach(y=>{B(d,57.4,70.6,y-.22,y-.02,-5.7,-5.25,lightMaterial);strip(ds,64,y-.3,-5.4,13,.5,[1,0,0],[0,-1,.35],26);});
 ds.pots=[];
 function pot(x,y,z,k,s){const p=new T.Group();p.position.set((x-CX)*I,y*I,z*I);p.scale.setScalar(s);
  const body=new T.Mesh(new T.CylinderGeometry(1.35*I,1*I,2.3*I,24),potMat);body.position.y=1.15*I;const so=new T.Mesh(new T.CylinderGeometry(1.2*I,1.2*I,.1*I,20),soil);so.position.y=2.3*I;p.add(body,so);
  for(let i=0;i<11;i++){const a=i*2.4,q=new T.Mesh(new T.SphereGeometry(.62*I,10,8),leaf);q.scale.set(.55,1.5,.22);q.position.set(Math.cos(a)*(.35+.08*i)*I,(2.9+.16*i)*I,Math.sin(a)*(.35+.08*i)*I);q.rotation.set(Math.sin(a)*.7,a,-Math.cos(a)*.7);p.add(q);}
  for(let i=0;i<6;i++){const a=i*1.9+k,q=new T.Mesh(new T.SphereGeometry(.42*I,10,8),petals[k%4]);q.scale.y=.7;q.position.set(Math.cos(a)*.95*I,(4.2+.35*(i%3))*I,Math.sin(a)*.75*I);p.add(q);}
  p.traverse(o=>{if(o.isMesh)o.castShadow=true;});d.add(p);ds.pots.push(p);}
 lev.forEach((y,k)=>{pot(60.6+(k%2)*.6,y+.01,-3,k,1.05);pot(67.3-(k%2)*.7,y+.01,-3.1,k+2,.88);});

 // 4 · Once-worn clothes cupboard behind the display: Burgeon door into the bay, mirror inside the door, hooks inside.
 const dc=unit('day-cupboard','Once-worn clothes cupboard','daycupboard',Math.PI*.36,burgeon),c=dc.group;
 B(c,56.05,71.3,36,37,-20,-6.45,dc.side);B(c,56.05,71.3,83,84-.02,-20,-6.45,dc.side);B(c,56.05,71.3,37,83,-20,-19.2,inner);B(c,56.05,56.6,37,83,-19.2,-6.45,inner);B(c,56.6,71,37,83,-6.95,-6.45,inner);
 B(c,71.3,72,36,37,-20,-6.4,dc.side);B(c,71.3,72,83,84-.02,-20,-6.4,dc.side);B(c,71.3,72,37,83,-7,-6.4,dc.side);B(c,71.3,72,37,83,-20,-19,dc.side);
 {const p=pivotAt(c,72,60,-19);B(p,71.3,72,37+g,83-g,-19+g,-7-g,dc.front);dc.mirror=B(p,71.16,71.29,39,81,-17.8,-8.2,mirror);act(dc,p,'hinge',Q*.97);dc.door=p;}
 B(c,56.6,57.1,72.4,74.6,-18.4,-7.8,dc.side);dc.hooks=[-16.6,-13.1,-9.6].map(z=>{const q=new T.Group();q.position.set((57.1-CX)*I,73.5*I,z*I);
  const add=(geo,x,y,rz=0)=>{const m=new T.Mesh(geo,steel);m.position.set(x*I,y*I,0);m.rotation.z=rz;m.castShadow=true;q.add(m);};add(new T.CylinderGeometry(.6*I,.6*I,.2*I,18),.1,0,Q);add(new T.CylinderGeometry(.2*I,.2*I,2*I,12),1.1,0,Q);add(new T.TorusGeometry(.8*I,.2*I,10,20,Math.PI),1.3,-.8,-Q);add(new T.SphereGeometry(.34*I,14,10),1.3,-1.65);add(new T.SphereGeometry(.34*I,14,10),2.2,.05);c.add(q);return q;});

 // 5 · Fixed panel under the display.
 const lp=unit('low-panel','Fixed panel under the display','fixedpanel',0);lp.fixed=true;B(lp.group,56,72-.02,0,36-.02,-t,0,lp.front);B(lp.group,71.2,71.95,0,17.95,-20,-t,lp.side);

 // 6 · Window seat: fixed Gothic Grey panel, grey cushion, Burgeon bay sides.
 const se=unit('seat','Window seat','seat',.2,gothic,burgeon),s=se.group;se.fixed=true;
 B(s,72,116,0,14.9,-t,0,se.front);B(s,72,116,14.2,14.95,-20,-t,se.front);
 {const q=B(s,72.15,115.85,15,18,-19.9,-.05,fabric),e=q.geometry,W=43.7*I,D=19.85*I,h=3*I,r=.7*I;q.geometry=new T.BoxGeometry(W,h,D,40,6,20);const p=q.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),k=new T.Vector3(T.MathUtils.clamp(v.x,-W/2+r,W/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-D/2+r,D/2-r)),n=v.clone().sub(k);if(n.length()>1e-6)v.copy(k).addScaledVector(n.normalize(),r);p.setXYZ(i,v.x,v.y,v.z);}q.geometry.computeVertexNormals();e.dispose();se.cushion=q;
  const pipe=std({color:'#6d7074',roughness:1});for(const y of [15.75,17.25])B(s,72.9,115.1,y-.06,y+.06,-.09,.02,pipe);}
 B(s,71.3,72,18,36,-20,-t-.02,se.side);B(s,116,117,17.9,84-.02,-20,0,se.side);

 // 7 · End strips and outer sides.
 const fr=unit('frame','End strips','frame',0);fr.fixed=true;const f=fr.group;
 B(f,0,2-.02,0,120,-t,0,fr.front);B(f,0,t,0,120,-20,-t,fr.side);B(f,117.02,120,18,120,-t,0,fr.front);B(f,116.02,120,0,17.8,-t,0,fr.front);B(f,120-t,120,0,120,-20,-t,fr.side);

 // 8 · Window with blinds behind the seat (not in the SKP; the model is open here).
 const wn=unit('window','Window with blinds','window',0);wn.finishable=false;wn.fixed=true;const v=wn.group;
 for(const [a,b,y0,y1] of [[72,74,18,84],[114,116,18,84],[74,114,18,20],[74,114,82,84],[93.2,94.8,20,82]])B(v,a,b,y0,y1,-23.5,-21.5,frameMat);B(v,74,114,20,82,-22.7,-22.5,glass);
 {const n=40,W=42.5,geo=new T.PlaneGeometry(W*I,29*I,1,n*2),p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=(p.getY(i)/I+14.5)/29;const k=y*5%1;p.setZ(i,(.25+1.15*Math.sin(Math.PI*k)**.7*(y<.9?1:.3))*I);}geo.computeVertexNormals();const q=new T.Mesh(geo,blindMat);q.position.set((94-CX)*I,(83-14.5)*I,-20.9*I);q.castShadow=q.receiveShadow=true;v.add(q);B(v,72.75,115.25,53.4,54.3,-20.9,-20.2,blindMat);B(v,72.5,115.5,82.2,83.8,-21.2,-19.9,frameMat);wn.blind=q;}
 {const cv=typeof document==='undefined'?null:document.createElement('canvas');let sky=new T.MeshBasicMaterial({color:'#cfe4f1'});if(cv){cv.width=64;cv.height=256;const k=cv.getContext('2d'),q=k.createLinearGradient(0,0,0,256);q.addColorStop(0,'#bcdcf2');q.addColorStop(.62,'#eef6f8');q.addColorStop(.7,'#b9cfae');q.addColorStop(1,'#8fae83');k.fillStyle=q;k.fillRect(0,0,64,256);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;sky=new T.MeshBasicMaterial({map:tx});}
  const q=new T.Mesh(new T.PlaneGeometry(52*I,74*I),sky);q.position.set((94-CX)*I,51*I,-24.2*I);v.add(q);}

 // Plain room context. The room is exactly 10 ft wide, wall to wall (Bright, 22 Dec 12:27): nothing extends past the wardrobe.
 const back=new T.Group();architecture.add(back);
 {const q=new T.Shape();q.moveTo(0,0);q.lineTo(120,0);q.lineTo(120,120);q.lineTo(0,120);const h=new T.Path();h.moveTo(72,18);h.lineTo(72,84);h.lineTo(116,84);h.lineTo(116,18);q.holes.push(h);const e=new T.ExtrudeGeometry(q,{depth:4,bevelEnabled:false});e.translate(-CX,0,-24.05);e.scale(I,I,I);const m=new T.Mesh(e,plaster);m.receiveShadow=true;back.add(m);}
 const leftWall=B(architecture,-4,-.06,-1,120,-24.05,78,plaster),rightWall=B(architecture,120.06,124,-1,120,-24.05,78,plaster);for(const x of [leftWall,rightWall])x.castShadow=false;
 B(architecture,0,120,-1,-.03,-24,78,std({color:'#cdb394',roughness:.7})).castShadow=false;

 function polygon(o,material){const n=new T.Vector3(...o.normal).normalize(),ax=Math.abs(n.y)<.8?new T.Vector3(0,1,0).cross(n).normalize():new T.Vector3(1,0,0),ay=n.clone().cross(ax).normalize(),loops=o.points.map(a=>a.map(p=>new T.Vector3(...p))),flat=loops.flat(),xy=flat.flatMap(p=>[p.dot(ax),p.dot(ay)]),holes=[];let k=loops[0].length;for(const a of loops.slice(1)){holes.push(k);k+=a.length;}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(flat.flatMap(p=>p.toArray()),3));q.setIndex(earcut(xy,holes));q.computeVertexNormals();return new T.Mesh(q,material);}
 for(const o of exactLayout.sourceFaces){const m=polygon(o,new T.MeshStandardMaterial({color:o.color,side:T.DoubleSide,roughness:1}));m.userData.sourceFace=o.id;referenceRoot.add(m);sourceMeshes.push(m);}
 for(const u of units)u.group.traverse(o=>{if(o.isMesh)o.userData.unit=u;});
 let reference=false;
 return {root,architecture,sideWalls:[leftWall,rightWall],units,products:units,actions,sourceMeshes,exactLayout,
 setReference(on){reference=on;referenceRoot.visible=on;for(const u of units)u.group.visible=!on;architecture.visible=!on;},
 cull(camera){if(!reference)back.visible=wn.group.visible=camera.position.z/I>-20;if(!reference){leftWall.visible=camera.position.x/I>-60;rightWall.visible=camera.position.x/I<60;}},
 setLights(on){for(const u of units)for(const x of u.lightNodes)x.visible=on;lightMaterial.color.set(on?'#ffe2a6':'#a4a39c');},
 update(dt){for(const a of actions){a.value=T.MathUtils.damp(a.value,a.open?1:0,10,dt);if(a.type==='hinge')a.node.rotation.y=a.travel*a.value;else a.node.position.z=a.initial.z+a.travel*a.value;}}
 };
}
