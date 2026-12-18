import * as T from 'three';
import {earcut} from '../venki/triangulate.js';
import {exactLayout} from './exact-layout.js';
export {exactLayout};
// Nandanam, senior citizen homes · wall unit (source: Untitled (8).skp, 312 x 24 x 132 in).
// World axes (metres): X = source x - 305.04 in (unit centred), Y = height, Z = 267.42 in - source y (front plane Z = 0, faces +Z).
// Positions below are world inches (x, height, z) built on the verified source planes.
// Confirmed (Bright, 18 Dec 2026): centre back panel = 8716 OMT Deepstar Brown Agate laminate; the two strips beside it =
// fixed wood-look fluted PVC; side towers = cupboards with shutters. Bright asked for no further detail: the body stays white,
// internals are not modelled and shutters are shown closed.
export const DEFAULT_FINISH='#f2f0eb';
export const project={id:'nandanam-v1',customer:'Nandanam, senior citizen homes',quotation:null};
const I=.0254,loader=new T.TextureLoader();
function tex(path,srgb=true){const t=loader.load(path);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.shared=true;return t;}
// The shared studio code only asks for these when the default finish is a wood mica; here the default is white, so they are plain fallbacks.
function grain(color){if(typeof document==='undefined')return new T.Texture();const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,128,512);for(let i=0;i<140;i++){g.strokeStyle=i%2?'rgba(37,18,8,.11)':'rgba(255,241,205,.09)';g.beginPath();g.moveTo(i*.95,0);g.bezierCurveTo(i*.95+6,160,i*.95-7,310,i*.95,512);g.stroke();}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.userData.shared=true;return t;}
let woodTexture;export function createWoodTexture(){return woodTexture||(woodTexture=grain('#b89568'));}
export function createHorizontalWood(){return createWoodTexture();}
const white={name:'White matte',color:DEFAULT_FINISH};
// Agate sheet photo (cropped from Bright's catalogue photo, turned landscape) stretched once across the 168 x 60 in panel. Pattern scale and sheet joints are approximations.
const AGATE_INCHES=[168,60];
export function buildModel(){
 const root=new T.Group(),architecture=new T.Group(),referenceRoot=new T.Group();root.add(architecture,referenceRoot);referenceRoot.visible=false;
 const units=[],actions=[],sourceMeshes=[];
 function mat(f){const m=new T.MeshPhysicalMaterial({color:f.color,roughness:.84,clearcoat:0,clearcoatRoughness:.08,side:T.DoubleSide});m.userData.compatColor=f.color;return m;}
 const agateTex=tex('./textures/deepstar-brown-agate-sheet.jpg');agateTex.wrapS=agateTex.wrapT=T.RepeatWrapping;agateTex.offset.set(.5,-.8);agateTex.anisotropy=16;
 const agateMat=new T.MeshStandardMaterial({map:agateTex,color:'#d9d2cb',roughness:.55,envMapIntensity:.5,side:T.DoubleSide});agateMat.userData.compatColor='#a89482';
 const grooveMat=new T.MeshStandardMaterial({color:'#2b1f18',roughness:.8});grooveMat.userData.compatColor='#2b1f18';
 const slatTex=tex('./textures/louver-slat.jpg');slatTex.wrapS=slatTex.wrapT=T.MirroredRepeatWrapping;
 const slatMat=new T.MeshStandardMaterial({map:slatTex,roughness:.62,side:T.DoubleSide});slatMat.userData.compatColor='#7a4a2c';
 // Box in world inches; material may be one material or [+x,-x,+y,-y,+z(front),-z]. uvSize maps the front/back faces at true scale.
 function B(p,x0,x1,y0,y1,z0,z1,m,uvSize){const geo=new T.BoxGeometry((x1-x0)*I,(y1-y0)*I,(z1-z0)*I);
  if(uvSize){const pos=geo.attributes.position,uv=geo.attributes.uv,cx=(x0+x1)/2,cy=(y0+y1)/2;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)/I+cx)/uvSize[0],(pos.getY(i)/I+cy)/uvSize[1]);uv.needsUpdate=true;}
  const g=new T.Mesh(geo,m);g.position.set((x0+x1)/2*I,(y0+y1)/2*I,(z0+z1)/2*I);g.castShadow=true;g.receiveShadow=true;p.add(g);return g;}
 function unit(id,name,kind,angle,front=white,side=white){const group=new T.Group();root.add(group);
  const u={id,name,kind,group,angle,front:mat(front),side:mat(side),defaultFront:{...front},defaultSide:{...side},actions:[],interiors:[],lightNodes:[],finishable:true};
  u.sideSkin=u.side;u.members=[u];u.product=u;units.push(u);return u;}
 const t=.75,gap=.22,shutterSplit=108;
 const shadowGap=new T.MeshStandardMaterial({color:'#8e8a83',roughness:1});shadowGap.userData.compatColor='#8e8a83';
 const faces=u=>[u.side,u.side,u.side,u.side,u.front,u.side];

 // 1, 2 · Side towers: cupboards with shutters (confirmed). Internals not specified (Bright: no detail wanted), so shown closed only.
 for(const [id,name,x0,x1,angle] of [['left-tower','Left tower cupboard',-156,-108,.45],['right-tower','Right tower cupboard',108,156,-.45]]){
  const u=unit(id,name,'tower',angle),g=u.group;
  B(g,x0,x1,0,132,-24,-t,[u.side,u.side,u.side,u.side,shadowGap,u.side]); // carcass front only shows through the shutter gaps
  const xm=(x0+x1)/2;
  for(const [a,b] of [[x0,xm],[xm,x1]])for(const [c,d] of [[0,shutterSplit],[shutterSplit,132]])B(g,a+gap/2,b-gap/2,c+gap/2,d-gap/2,-t,0,faces(u));
  u.fixed=true;u.purpose='Cupboard with shutters';u.shutterNote='Shutters shown as two full-width pairs (main + top) split at 108 in to line up with the loft; split, hinges and handles not specified';
  u.renderNote='Closed shutters only. Inside layout, hinge side and handles were not specified, so no opening action is shown.';
 }
 // 3 · Base between the towers (216 x 48 x 24 in). Use not specified: plain white front.
 const base=unit('base','Base cabinet','base',0);B(base.group,-108,108,0,48,-24,0,faces(base));base.fixed=true;
 base.renderNote='Plain block per the source model. Shutters/drawers not specified.';
 // 4 · Top loft between the towers (216 x 24 x 24 in; the source shows its underside 18 in deep in front of the 6 in centre backing).
 const loft=unit('loft','Top loft','loft',0);B(loft.group,-108,108,108,132,-24,0,faces(loft));loft.fixed=true;
 loft.renderNote='Plain block per the source model. Shutters not specified.';
 // 5 · Centre feature panel: 8716 OMT Deepstar Brown Agate on a white 6 in backing (backing x -108..108, 48..108 in high, z -24..-18).
 const ag=unit('agate-panel','Centre panel · Deepstar Brown Agate','agate',0,white,white);ag.finishable=false;ag.fixed=true;ag.front=agateMat;
 B(ag.group,-108,108,48,108,-24,-18.05,ag.side);
 B(ag.group,-84,84,48,108,-18,-17.6,[ag.side,ag.side,ag.side,ag.side,agateMat,ag.side],AGATE_INCHES);
 ag.material='Laminate 8716 OMT Deepstar Brown Agate (Bright’s catalogue photo)';ag.sizeInches=[168,60];
 ag.renderNote='Sheen not specified (shown satin). Pattern scale and sheet joints are approximations.';
 // 6, 7 · Fixed wood-look fluted PVC strips beside the centre panel (24 x 60 in each): dark grooved board + real 3D slats.
 for(const [id,name,x0] of [['left-fluted','Left fluted PVC strip',-108],['right-fluted','Right fluted PVC strip',84]]){
  const u=unit(id,name,'fluted',0);u.finishable=false;u.fixed=true;u.front=slatMat;u.slats=[];
  B(u.group,x0,x0+24,48,108,-18,-17.6,grooveMat);
  const N=12,pitch=24/N,gw=.42;
  for(let k=0;k<N;k++){const a=x0+k*pitch+gw/2,b=x0+(k+1)*pitch-gw/2;u.slats.push(B(u.group,a,b,48.15,107.85,-17.6,-16.9,slatMat,[b-a,36]));}
  u.material='Wood-look fluted PVC (Bright’s pvc_reference.jpg)';u.renderNote='Fixed. Flute pitch (2 in) and depth are approximations.';
 }

 function polygon(f,material){const n=new T.Vector3(...f.normal).normalize(),ax=Math.abs(n.y)<.8?new T.Vector3(0,1,0).cross(n).normalize():new T.Vector3(1,0,0),ay=n.clone().cross(ax).normalize(),loops=f.points.map(l=>l.map(p=>new T.Vector3(...p))),flat=loops.flat(),xy=flat.flatMap(p=>[p.dot(ax),p.dot(ay)]),holes=[];let count=loops[0].length;for(const l of loops.slice(1)){holes.push(count);count+=l.length;}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(flat.flatMap(p=>p.toArray()),3));g.setIndex(earcut(xy,holes));g.computeVertexNormals();return new T.Mesh(g,material);}
 for(const f of exactLayout.sourceFaces){const m=polygon(f,new T.MeshStandardMaterial({color:f.color,side:T.DoubleSide,roughness:1,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));m.userData.sourceFace=f.id;referenceRoot.add(m);sourceMeshes.push(m);}
 const floor=B(architecture,-190,190,-1,-.02,-40,90,new T.MeshStandardMaterial({color:'#ded9cf',roughness:1}));floor.receiveShadow=true;
 const wall=B(architecture,-190,190,0,150,-25,-24.02,new T.MeshStandardMaterial({color:'#e9e5dd',roughness:1}));wall.receiveShadow=true;
 for(const u of units)u.group.traverse(o=>{if(o.isMesh)o.userData.unit=u;});
 return {root,architecture,units,products:units,actions,sourceMeshes,exactLayout,
 setReference(on){referenceRoot.visible=on;for(const u of units)u.group.visible=!on;architecture.visible=!on;},
 setLights(){},
 update(){}
 };
}
