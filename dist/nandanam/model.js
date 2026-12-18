import * as T from 'three';
import {earcut} from '../venki/triangulate.js';
import {exactLayout} from './exact-layout.js';
import {CENTRE_MICA} from './centre-mica.js?v=nd9';
export {exactLayout};
// Nandanam, senior citizen homes · wall unit (source: Untitled (8).skp, 312 x 24 x 132 in).
// World axes (metres): X = source x - 305.04 in (unit centred), Y = height, Z = 267.42 in - source y (front plane Z = 0, faces +Z).
// Positions below are world inches (x, height, z) built on the verified source planes.
// Confirmed (Bright, 18 Dec 2026): centre back panel = 8716 OMT Deepstar Brown Agate laminate; the two strips beside it =
// fixed wood-look fluted PVC; side towers = cupboards with shutters. Bright asked for no further detail: the body was first shown white,
// internals are not modelled and shutters are shown closed.
// 16:06: all the former white body is Bright's wood mica; the centre mica is tried from a strip under the full view.
export const DEFAULT_FINISH='#a8662f';
export const project={id:'nandanam-v1',customer:'Nandanam, senior citizen homes',quotation:null};
const I=.0254,loader=new T.TextureLoader();
function tex(path,srgb=true){const t=loader.load(path);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.shared=true;return t;}
// Body mica (Bright, 18 Dec 2026 16:06): his wood-grain sample (same image as gsquare's wood mica), treated as a 24 x 24 in sheet.
// Grain vertical on the towers, horizontal on the base and loft (orientation is an approximation).
function woodTex(path){const t=tex(path);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=16;return t;}
let woodTexture,horizontalWood;
export function createWoodTexture(){return woodTexture||(woodTexture=woodTex('./textures/wood-tile-vertical.jpg'));}
export function createHorizontalWood(){return horizontalWood||(horizontalWood=woodTex('./textures/wood-mica-ref.jpg'));}
const wood={name:'Wood mica (your sample)',color:DEFAULT_FINISH,wood:true},woodH={...wood,horizontal:true};
// Confirmed centre-panel laminate; a palette entry ({agate:true}) so it can be swapped for any mica and restored.
export const AGATE={name:'8716 OMT Deepstar Brown Agate',code:'8716 OMT',color:'#a89482',agate:true};
// Centre-panel options shown under the full view (no single-product view in this project): the agate, then Bright's 23 Skydecor samples.
export const CENTRE_OPTIONS=[AGATE,...CENTRE_MICA];
const centreTextures=new Map();
// Panel UVs are x/24, y/24 in; one sample image = sheetInches, centred on the panel (x 0, y 78 in), repeated sheet by sheet beyond (visible joints, like real sheets).
export function createCentreTexture(o){let t=centreTextures.get(o.centreTexture);if(!t){t=tex(o.centreTexture);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;const [w,h]=o.sheetInches;t.repeat.set(24/w,24/h);t.offset.set(.5,.5-78/h);centreTextures.set(o.centreTexture,t);}return t;}
export const AGATE_TINT='#d9d2cb';
let agateTexture;
// The panel's UVs are in 24 in units (x/24, y/24); repeat/offset stretch the one photo exactly over x -84..84, y 48..108 in.
export function createAgateTexture(){if(!agateTexture){agateTexture=tex('./textures/deepstar-brown-agate-sheet.jpg');agateTexture.wrapS=agateTexture.wrapT=T.RepeatWrapping;agateTexture.repeat.set(24/168,24/60);agateTexture.offset.set(.5,-.8);agateTexture.anisotropy=16;}return agateTexture;}
export function buildModel(){
 const root=new T.Group(),architecture=new T.Group(),referenceRoot=new T.Group();root.add(architecture,referenceRoot);referenceRoot.visible=false;
 const units=[],actions=[],sourceMeshes=[];
 function mat(f){const m=new T.MeshPhysicalMaterial({color:f.agate?AGATE_TINT:f.wood?'#ffffff':f.color,map:f.agate?createAgateTexture():f.wood?(f.horizontal?createHorizontalWood():createWoodTexture()):null,roughness:f.agate?.55:.84,clearcoat:0,clearcoatRoughness:.08,envMapIntensity:f.agate?.5:.7,side:T.DoubleSide});m.userData.compatColor=f.color;return m;}
 const grooveMat=new T.MeshStandardMaterial({color:'#2b1f18',roughness:.8});grooveMat.userData.compatColor='#2b1f18';
 const slatTex=tex('./textures/louver-slat.jpg');slatTex.wrapS=slatTex.wrapT=T.MirroredRepeatWrapping;
 const slatMat=new T.MeshStandardMaterial({map:slatTex,roughness:.62,side:T.DoubleSide});slatMat.userData.compatColor='#7a4a2c';
 // Box in world inches; material may be one material or [+x,-x,+y,-y,+z(front),-z].
 // UVs are world-scale (default 24 x 24 in mica sheet), so catalogue mica tiles at a consistent size on every face.
 function B(p,x0,x1,y0,y1,z0,z1,m,uvSize=[24,24]){const geo=new T.BoxGeometry((x1-x0)*I,(y1-y0)*I,(z1-z0)*I);
  const pos=geo.attributes.position,uv=geo.attributes.uv,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
  for(let i=0;i<pos.count;i++){const f=Math.floor(i/4),x=pos.getX(i)/I+cx,y=pos.getY(i)/I+cy,z=pos.getZ(i)/I+cz;const [u,v]=f<2?[z,y]:f<4?[x,z]:[x,y];uv.setXY(i,u/uvSize[0],v/uvSize[1]);}uv.needsUpdate=true;
  const g=new T.Mesh(geo,m);g.position.set((x0+x1)/2*I,(y0+y1)/2*I,(z0+z1)/2*I);g.castShadow=true;g.receiveShadow=true;p.add(g);return g;}
 function unit(id,name,kind,angle,front=wood,side=wood){const group=new T.Group();root.add(group);
  const u={id,name,kind,group,angle,front:mat(front),side:mat(side),defaultFront:{...front},defaultSide:{...side},actions:[],interiors:[],lightNodes:[],finishable:true};
  u.sideSkin=u.side;u.members=[u];u.product=u;units.push(u);return u;}
 const t=.75,gap=.22,shutterSplit=108;
 const shadowGap=new T.MeshStandardMaterial({color:'#2e2118',roughness:1});shadowGap.userData.compatColor='#2e2118';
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
 // 3 · Base between the towers (216 x 48 x 24 in). Use not specified: plain front.
 const base=unit('base','Base cabinet','base',0,woodH,woodH);B(base.group,-108,108,0,48,-24,0,faces(base));base.fixed=true;
 base.renderNote='Plain block per the source model in wood mica. Shutters/drawers not specified.';
 // 4 · Top loft between the towers (216 x 24 x 24 in; the source shows its underside 18 in deep in front of the 6 in centre backing).
 const loft=unit('loft','Top loft','loft',0,woodH,woodH);B(loft.group,-108,108,108,132,-24,0,faces(loft));loft.fixed=true;
 loft.renderNote='Plain block per the source model in wood mica. Shutters not specified.';
 // 5 · Centre feature panel: 8716 OMT Deepstar Brown Agate on a 6 in backing (backing x -108..108, 48..108 in high, z -24..-18).
 // Mica can be changed (Bright, 18 Dec 2026: "Give mica changing options to centre"); default stays the agate.
 const ag=unit('agate-panel','Centre panel','agate',0,AGATE,woodH);ag.fixed=true;
 B(ag.group,-108,108,48,108,-24,-18.05,ag.side);
 B(ag.group,-84,84,48,108,-18,-17.6,[ag.side,ag.side,ag.side,ag.side,ag.front,ag.side]);
 ag.material='Default: laminate 8716 OMT Deepstar Brown Agate (Bright’s catalogue photo); any mica can be previewed';ag.sizeInches=[168,60];
 ag.renderNote='Sheen not specified (shown satin). Agate pattern scale and sheet joints are approximations; catalogue mica previews tile at 24 in.';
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
