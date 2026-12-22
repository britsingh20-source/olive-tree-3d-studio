import * as T from 'three';
import {earcut} from '../venki/triangulate.js';
import {exactLayout} from './exact-layout.js';
import {RectAreaLightUniformsLib} from '../vendor/RectAreaLightUniformsLib.js';
export {exactLayout};
// Mr. Vijaykumar · hall (source: vijaykumar hall.skp).
// World inches: x = source y - 88.5 (TV wall centred), y = height, z = source x (0 = back of the TV wall).
// TV wall faces +Z, glass wall box and arch face -X, grass wall faces -Z.
export const DEFAULT_FINISH='#8f5a32';
export const project={id:'vijaykumar-v1',customer:'Mr. Vijaykumar',quotation:null};
const I=.0254,loader=new T.TextureLoader();
// Bright's wood-mica photo treated as 48 in long (ends blended so it repeats without a mirror line) (scale is an approximation). UVs are in units of 24 in.
const SAMPLE=[40.97,20.35];
function tex(path){const t=loader.load(path);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;t.userData.shared=true;return t;}
let vertical,horizontal;
export function createWoodTexture(){if(!vertical){vertical=tex('./textures/wood-vertical.jpg');vertical.wrapS=T.MirroredRepeatWrapping;vertical.wrapT=T.RepeatWrapping;vertical.repeat.set(24/SAMPLE[1],24/SAMPLE[0]);}return vertical;}
export function createHorizontalWood(){if(!horizontal){horizontal=tex('./textures/wood-horizontal.jpg');horizontal.wrapS=T.RepeatWrapping;horizontal.wrapT=T.MirroredRepeatWrapping;horizontal.repeat.set(24/SAMPLE[0],24/SAMPLE[1]);horizontal.offset.set(.38,.12);}return horizontal;}
const wood={name:'Brown wood mica',color:DEFAULT_FINISH,wood:true},woodH={...wood,horizontal:true};
export function buildModel(){
 RectAreaLightUniformsLib.init();
 const root=new T.Group(),architecture=new T.Group(),referenceRoot=new T.Group();root.add(architecture,referenceRoot);referenceRoot.visible=false;
 const units=[],actions=[],sourceMeshes=[],glow=[],lightMaterial=new T.MeshBasicMaterial({color:'#ffe2a6'});
 const std=(o,compat)=>{const m=new T.MeshStandardMaterial(o);m.userData.compatColor=compat||o.color;return m;};
 const phys=(o,compat)=>{const m=new T.MeshPhysicalMaterial(o);m.userData.compatColor=compat||o.color;return m;};
 const mat=f=>phys({color:'#ffffff',map:f.horizontal?createHorizontalWood():createWoodTexture(),roughness:.83,side:T.DoubleSide},f.color);
 const inner=std({color:'#efe9df',roughness:.9}),plaster=std({color:'#ece7dd',roughness:1,side:T.DoubleSide});
 const marble=tex('./textures/marble-panel.jpg');
 const marbleMat=phys({map:marble,roughness:.2,clearcoat:.7,clearcoatRoughness:.08,envMapIntensity:.8},'#d6c9b6'),marbleEdge=phys({color:'#d3c6b2',roughness:.35},'#d3c6b2');
 const greyGlass=phys({color:'#33383d',roughness:.06,transparent:true,opacity:.62,clearcoat:1,depthWrite:false},'#5b6168');
 const clearGlass=phys({color:'#eef6f5',roughness:.03,transparent:true,opacity:.13,clearcoat:1,depthWrite:false},'#dfeeee');
 const shelfGlass=phys({color:'#bfe0d8',roughness:.05,transparent:true,opacity:.42,clearcoat:1},'#c5e2db');
 const tvBody=std({color:'#121314',roughness:.45,metalness:.3}),tvScreen=phys({color:'#050607',roughness:.1,clearcoat:1,envMapIntensity:.6},'#08090a');
 const slatTex=tex('./textures/louver-slats.jpg');slatTex.wrapT=T.MirroredRepeatWrapping;
 const slatMat=std({map:slatTex,roughness:.62},'#7a4f34'),grooveMat=std({color:'#0d0b0a',roughness:.9}),edgeMat=std({color:'#3a2212',roughness:.8});
 const grassTex=tex('./textures/grass-mat.jpg');grassTex.wrapS=grassTex.wrapT=T.RepeatWrapping;
 const grassMat=std({color:'#a9bd98',map:grassTex,roughness:1},'#4c8a34');

 // Box in world inches. UVs are world-scale: u along the horizontal edge, v along height (or depth on tops).
 function B(p,x0,x1,y0,y1,z0,z1,m){const o=p.userData.o||new T.Vector3(),geo=new T.BoxGeometry((x1-x0)*I,(y1-y0)*I,(z1-z0)*I),pos=geo.attributes.position,uv=geo.attributes.uv,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
  for(let i=0;i<pos.count;i++){const f=Math.floor(i/4),x=pos.getX(i)/I+cx,y=pos.getY(i)/I+cy,z=pos.getZ(i)/I+cz;uv.setXY(i,(f<2?z:x)/24,(f<2||f>3?y:z)/24);}
  const g=new T.Mesh(geo,m);g.position.set(cx*I-o.x,cy*I-o.y,cz*I-o.z);g.castShadow=!(m.transparent);g.receiveShadow=true;p.add(g);return g;}
 function pivotAt(p,x,y,z){const q=new T.Group(),o=p.userData.o||new T.Vector3();q.position.set(x*I-o.x,y*I-o.y,z*I-o.z);q.userData.o=new T.Vector3(x*I,y*I,z*I);p.add(q);return q;}
 function unit(id,name,kind,angle,front=wood,side=front){const group=new T.Group();root.add(group);
  const u={id,name,kind,group,angle,front:mat(front),side:mat(side),defaultFront:{...front},defaultSide:{...side},actions:[],lightNodes:[],finishable:true};
  u.sideSkin=u.side;u.members=[u];u.product=u;units.push(u);return u;}
 function plain(id,name,kind,angle,m){const u=unit(id,name,kind,angle);u.finishable=false;u.fixed=true;u.front=u.side=u.sideSkin=m;return u;}
 function act(u,node,travel){const a={unit:u,node,type:'hinge',travel,initial:node.position.clone(),open:false,value:0};actions.push(a);u.actions.push(a);node.traverse(o=>{if(o.isMesh)o.userData.action=a;});return a;}
 // Linear LED: rect-area light centred at (x,y,z) inches, long edge along L, shining toward F.
 function strip(u,x,y,z,len,wid,L,F,intensity){const l=new T.RectAreaLight('#ffd6a0',intensity,len*I,wid*I);l.position.set(x*I,y*I,z*I);
  const xa=new T.Vector3(...L).normalize(),za=new T.Vector3(...F).normalize().negate(),ya=za.clone().cross(xa).normalize();xa.copy(ya.clone().cross(za)).normalize();
  l.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa,ya,za));u.group.add(l);u.lightNodes.push(l);return l;}
 // Vertical louvers between x0..x1 with black gaps; dir +1 faces +Z, -1 faces -Z. Slat/gap ratio from Bright's photo.
 function louvers(u,x0,x1,y0,y1,face,dir){const N=Math.round((x1-x0)/2),pitch=(x1-x0)/N,slat=pitch*138/184,back=face-dir*.85;
  B(u.group,x0,x1,y0,y1,Math.min(back,face-dir),Math.max(back,face-dir),grooveMat);
  for(let k=0;k<N;k++){const a=x0+k*pitch+(pitch-slat)/2,m=B(u.group,a,a+slat,y0,y1,Math.min(back,face),Math.max(back,face),slatMat),uv=m.geometry.attributes.uv,pos=m.geometry.attributes.position,c=(k*7+k%3)%4;
   for(let i=0;i<uv.count;i++){const fx=pos.getX(i)>0?1:0,edge=Math.floor(i/4)<2;uv.setXY(i,(c+(edge?.5:.03+.94*fx))/4,(pos.getY(i)/I+(y1-y0)/2)/14+k*.37);}}
  u.louverCount=(u.louverCount||0)+N;}
 const t=.75,gap=.16,H=-Math.PI*.47;

 // 1 · Marble-look TV back panel with the LED strips.
 const tvw=plain('tv-panel','Marble TV panel','marble',0,marbleMat),tg=tvw.group;
 {const p=new T.Mesh(new T.BoxGeometry(81*I,48*I,1.5*I),[marbleEdge,marbleEdge,marbleEdge,marbleEdge,marbleMat,marbleEdge]);p.position.set(0,48*I,3.61*I);p.castShadow=p.receiveShadow=true;tg.add(p);tvw.panel=p;}
 B(tg,-39.4,40.5,12.1,72,1.4,2.86,inner);
 B(tg,-39.5,-39.4,12,72,1.5,2.75,lightMaterial);B(tg,-39.4,40.4,12,12.1,1.5,2.75,lightMaterial);
 B(tg,-40.4,40.4,71.88,71.98,11.36,12.36,lightMaterial);
 strip(tvw,0,71.8,11.86,80,1,[1,0,0],[0,-1,-.55],34);
 strip(tvw,-39.7,42,2.1,59,1.2,[0,1,0],[-1,0,-.35],20);
 strip(tvw,0,11.8,2.1,79,1.2,[1,0,0],[0,-1,.15],20);
 tvw.lighting='Warm LED under the ledge, behind the left edge and under the low box';

 // 2 · TV (not in the SKP; shown because Bright's reference photo has it).
 const tv=plain('tv','TV (55-inch shown)','tv',0,tvBody);tv.sizeInches=[48.5,27.8];B(tv.group,-24.25,24.25,32,59.8,4.45,6,[tvBody,tvBody,tvBody,tvBody,tvScreen,tvBody]);

 // 3 · Ledge above the TV with the 10 in band behind it.
 const le=unit('ledge','Ledge above the TV','ledge',0,woodH);le.fixed=true;
 B(le.group,-40.5,40.5,72,74,1.4,15.36,le.front);B(le.group,-40.5,40.5,74,84,1.4,2.36,le.side);

 // 4 · Wood louvers above the ledge.
 const lv=plain('louver-top','Louvers above the TV','louver',0,slatMat);louvers(lv,-39.5,40.5,84,120,2.36,1);

 // 5 · Low box: five doors, tinted grey glass in the middle one.
 const lb=unit('low-box','Low box under the TV','lowbox',0,woodH),g=lb.group,cuts=[-40.5,-24.75,-9,9,24.75,40.5];
 B(g,-40.5,40.5,12,12+t,2.86,18.6,lb.side);B(g,-40.5,40.5,24-t,24,2.86,18.6,lb.side);B(g,-40.5,40.5,12+t,24-t,2.86,3.2,inner);
 for(const x of [-40.5,40.5-t])B(g,x,x+t,12+t,24-t,3.2,18.6,lb.side);for(const x of cuts.slice(1,-1))B(g,x-t/2,x+t/2,12+t,24-t,3.2,18.5,inner);
 for(const x of cuts.slice(1,-1))B(g,x-t/2,x+t/2,12+t,24-t,18.5,18.6,edgeMat);
 lb.doors=[];
 for(let k=0;k<5;k++){const x0=cuts[k]+gap/2,x1=cuts[k+1]-gap/2,left=[1,0,1,1,0][k],p=pivotAt(g,left?cuts[k]:cuts[k+1],18,19.36),y0=12+gap,y1=24-gap,z0=18.62,z1=19.36;
  if(k===2){B(p,x0,-7,y0,y1,z0,z1,lb.front);B(p,7,x1,y0,y1,z0,z1,lb.front);B(p,-7,7,y0,14,z0,z1,lb.front);B(p,-7,7,22,y1,z0,z1,lb.front);B(p,-7,7,14,22,18.9,19.1,greyGlass);}
  else B(p,x0,x1,y0,y1,z0,z1,lb.front);
  act(lb,p,left?H:-H);lb.doors.push(p);}

 // 6 · Glass wall box: brown wood mica frames, clear glass, two glass shelves.
 const gb=unit('glass-box','Glass wall box','glassbox',-Math.PI/2,wood),b=gb.group,fx=40.5,bx=49.5,za=25.36,zb=73.36,zm=49.36;
 B(b,fx+t,bx,36,36+t,za,zb,gb.side);B(b,fx+t,bx,84-t,84,za,zb,gb.side);B(b,fx+t,bx,36+t,84-t,za,za+t,gb.side);B(b,fx+t,bx,36+t,84-t,zb-t,zb,gb.side);B(b,bx-.35,bx,36+t,84-t,za+t,zb-t,inner);
 gb.shelves=[52,68].map(y=>B(b,fx+1.1,bx-.4,y,y+.35,za+t,zb-t,shelfGlass));gb.doors=[];
 for(const [hz,z0,z1,travel] of [[za,za+gap/2,zm-gap/2,H],[zb,zm+gap/2,zb-gap/2,-H]]){const p=pivotAt(b,fx,60,hz),y0=36+gap,y1=84-gap,q=fx+t-.02;
  B(p,fx,q,y0,39,z0,z1,gb.front);B(p,fx,q,81,y1,z0,z1,gb.front);B(p,fx,q,39,81,z0,z0+3,gb.front);B(p,fx,q,39,81,z1-3,z1,gb.front);B(p,fx+.28,fx+.44,39,81,z0+3,z1-3,clearGlass);
  act(gb,p,travel);gb.doors.push(p);}

 // 7 · Arch: posts on the source planes, curve drawn smooth (the SKP curve is made of flat segments).
 const ar=unit('arch','Arch','arch',-Math.PI/2,wood);ar.fixed=true;
 {const c=133.36,R=36,r=33,s=new T.Shape();s.moveTo(c-R,0);s.lineTo(c-R,60);s.absarc(c,60,R,Math.PI,0,true);s.lineTo(c+R,0);s.lineTo(c+r,0);s.lineTo(c+r,60);s.absarc(c,60,r,0,Math.PI,false);s.lineTo(c-r,0);
  const e=new T.ExtrudeGeometry(s,{depth:9,bevelEnabled:false,curveSegments:64}),pos=e.attributes.position,nor=e.attributes.normal,uv=e.attributes.uv;
  for(let i=0;i<pos.count;i++){const a=pos.getX(i)-c,y=pos.getY(i),d=pos.getZ(i),rad=y>60?Math.hypot(a,y-60):Math.abs(a),along=y>60?60+34.5*(Math.PI-Math.atan2(y-60,a)):a<0?y:60+34.5*Math.PI+60-y;uv.setXY(i,(Math.abs(nor.getZ(i))>.5?rad:d)/24,along/24);}
  // shape x -> world z, extrusion -> world x
  const P=pos.array,Q=nor.array;for(let i=0;i<P.length;i+=3){const [a,d]=[P[i],P[i+2]];P[i]=(40.5+d)*I;P[i+1]*=I;P[i+2]=a*I;const n=Q[i];Q[i]=Q[i+2];Q[i+2]=n;}
  ar.front.side=T.DoubleSide;const index=[];for(let i=0;i<pos.count;i+=3)index.push(i,i+2,i+1);e.setIndex(index);const m=new T.Mesh(e,ar.front);m.castShadow=m.receiveShadow=true;ar.group.add(m);}
 ar.openingInches=66;

 // 8 · Grass wall opposite the TV: grass mat centre, wood louver sides, LED on both inner edges.
 const gr=plain('grass-wall','Grass wall','grass',Math.PI,grassMat),gg=gr.group;
 {const m=B(gg,-70.5,-7.5,30,120,217.36,218.1,grassMat),uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.4,uv.getY(i)*1.4);}
 B(gg,-88.5,10.5,30,120,218.1,226.36,plaster);B(gg,-7.5,10.5,30,120,214.22,218.1,plaster);B(gg,-88.5,-70.5,30,120,215.52,218.1,plaster);
 louvers(gr,-7.5,10.5,30,120,213.21,-1);louvers(gr,-88.5,-70.5,30,120,214.51,-1);
 B(gg,-7.62,-7.5,30.2,119.8,215.3,217,lightMaterial);B(gg,-70.5,-70.38,30.2,119.8,215.8,217,lightMaterial);
 strip(gr,-7.8,75,215.9,88,1.4,[0,1,0],[-1,0,.22],24);strip(gr,-70.2,75,215.9,88,1.4,[0,1,0],[1,0,.22],24);
 gr.lighting='Warm LED on both inner edges, washing across the grass';

 // Room shell: only the slab behind the TV unit is in the SKP. Walls and floor are plain context.
 const shell={back:new T.Group(),right:new T.Group(),opposite:new T.Group()};architecture.add(...Object.values(shell));
 B(shell.back,-39.5,40.5,0,120,0,1.36,plaster);B(shell.back,-88.5,49.5,0,120,-4,-.02,plaster);
 {const s=new T.Shape();s.moveTo(-4,0);s.lineTo(-4,120);s.lineTo(230.4,120);s.lineTo(230.4,0);s.lineTo(168.4,0);s.lineTo(168.4,60);s.absarc(133.36,60,35.04,0,Math.PI,false);s.lineTo(98.32,0);
  const e=new T.ExtrudeGeometry(s,{depth:4,bevelEnabled:false,curveSegments:48});e.rotateY(-Math.PI/2);e.scale(I,I,I);const m=new T.Mesh(e,plaster);m.position.x=53.52*I;m.receiveShadow=true;shell.right.add(m);}
 B(shell.opposite,-88.5,49.5,0,120,226.4,230.4,plaster);
 const floor=B(architecture,-110,75,-1,-.02,-10,250,std({color:'#d9d2c5',roughness:.75}));floor.castShadow=false;
 for(const s of Object.values(shell))s.traverse(o=>{o.castShadow=false;});

 function polygon(f,material){const n=new T.Vector3(...f.normal).normalize(),ax=Math.abs(n.y)<.8?new T.Vector3(0,1,0).cross(n).normalize():new T.Vector3(1,0,0),ay=n.clone().cross(ax).normalize(),loops=f.points.map(l=>l.map(p=>new T.Vector3(...p))),flat=loops.flat(),xy=flat.flatMap(p=>[p.dot(ax),p.dot(ay)]),holes=[];let count=loops[0].length;for(const l of loops.slice(1)){holes.push(count);count+=l.length;}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(flat.flatMap(p=>p.toArray()),3));q.setIndex(earcut(xy,holes));q.computeVertexNormals();return new T.Mesh(q,material);}
 for(const f of exactLayout.sourceFaces){const m=polygon(f,new T.MeshStandardMaterial({color:f.color,side:T.DoubleSide,roughness:1}));m.userData.sourceFace=f.id;m.userData.opposite=f.points.flat().every(p=>p[2]>200*I);referenceRoot.add(m);sourceMeshes.push(m);}
 for(const u of units)u.group.traverse(o=>{if(o.isMesh)o.userData.unit=u;});
 const backUnits=[tvw,tv,le,lv,lb],rightUnits=[gb,ar];let reference=false;
 return {root,architecture,shell,units,products:units,actions,sourceMeshes,exactLayout,
 setReference(on){reference=on;referenceRoot.visible=on;for(const u of units)u.group.visible=!on;architecture.visible=!on;},
 // Full-room view only: a wall seen from behind is hidden so it never blocks the room.
 cull(camera){const x=camera.position.x/I,z=camera.position.z/I;if(reference){for(const m of sourceMeshes)if(m.userData.opposite)m.visible=z<222;return;}const b=z>-1,r=x<51,o=z<222;shell.back.visible=b;shell.right.visible=r;shell.opposite.visible=o;for(const u of backUnits)u.group.visible=b;for(const u of rightUnits)u.group.visible=r;gr.group.visible=o;},
 setLights(on){for(const u of units)for(const l of u.lightNodes)l.visible=on;lightMaterial.color.set(on?'#ffe2a6':'#a4a39c');},
 update(dt){for(const a of actions){a.value=T.MathUtils.damp(a.value,a.open?1:0,10,dt);a.node.rotation.y=a.travel*a.value;}}
 };
}
