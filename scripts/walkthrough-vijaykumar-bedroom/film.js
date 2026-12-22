import * as T from 'three';
import {RoomEnvironment} from '../vendor/RoomEnvironment.js';
import {buildModel} from './model.js';
const I=.0254,W=innerWidth,H=innerHeight;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H);document.body.append(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.86;
const s=new T.Scene();s.background=new T.Color('#e8e7df');const cam=new T.PerspectiveCamera(62,W/H,.05,40);
const pm=new T.PMREMGenerator(r),env=new RoomEnvironment();s.environment=pm.fromScene(env,.012).texture;s.environmentIntensity=.35;
s.add(new T.HemisphereLight('#ffffff','#a6a18f',.55));
const sun=new T.DirectionalLight('#fff5dc',.7);sun.position.set(-1,5.5,7);sun.target.position.set(0,1,0);s.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5});sun.shadow.normalBias=.025;sun.shadow.radius=6;
const f1=new T.DirectionalLight('#eef1ff',.8);f1.position.set(-5,3,1);const f2=new T.DirectionalLight('#fff3e2',.75);f2.position.set(6,2.5,3);s.add(f1,f2);
const m=buildModel();s.add(m.root);
// Film-only: plain ceiling and a longer floor, both exactly as wide as the 10 ft room. No side walls.
for(const [y0,y1,mt] of [[120.05,124,new T.MeshStandardMaterial({color:'#f6f3ec',roughness:1,emissive:'#f6f1e6',emissiveIntensity:.42})],[-1,-.035,new T.MeshStandardMaterial({color:'#cdb394',roughness:.7})]]){const z0=y0>0?-24:78,z1=330,g=new T.Mesh(new T.BoxGeometry(120*I,(y1-y0)*I,(z1-z0)*I),mt);g.position.set(0,(y0+y1)/2*I,(z0+z1)/2*I);g.receiveShadow=true;s.add(g);}
// Camera keys: t, eye(x,y,z), look(x,y,z) in inches.
const K=[[0,34,62,262,2,60,0],[4.6,2,62,196,0,60,0],[7,-36,62,122,-39,62,0],[8.6,-39,66,104,-40,66,-8],[10.4,-39,64,92,-40,52,-8],[13,-38,62,90,-40,34,-4],[15,-28,60,104,-32,46,0],[17,-10,60,96,-13,60,-8],[18.6,-11,64,86,-13,68,-10],[20.6,-11,56,88,-13,34,-8],[22.8,0,66,176,0,88,0],[26.8,0,70,182,0,93,0],[29.4,6,63,92,4,62,-3],[31,7,68,62,4,70,-4],[33.4,7,54,60,4,48,-4],[35.6,47,62,62,12,61,-8],[37.6,52,66,9,-2,68,-15],[39,51,66,8,-2,67,-15],[41.2,30,62,58,18,60,-18],[43.6,36,58,96,34,46,-10],[45.6,34,52,92,34,30,-8],[48.6,4,62,200,0,60,0],[54,-2,62,206,0,60,0]];
const N=K.length;function samp(t){t=Math.min(Math.max(t,0),K[N-1][0]);let i=0;while(i<N-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,o=[];
 const slope=(j,a)=>{if(j===0||j===N-1)return 0;const d0=(K[j][a]-K[j-1][a])/(K[j][0]-K[j-1][0]),d1=(K[j+1][a]-K[j][a])/(K[j+1][0]-K[j][0]);if(d0*d1<=0)return 0;return 2*d0*d1/(d0+d1);};
 for(let a=1;a<7;a++){const p=K[i][a],q=K[i+1][a],v=slope(i,a)*h,w=slope(i+1,a)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*p+(u3-2*u2+u)*v+(-2*u3+3*u2)*q+(u3-u2)*w);}return o;}
// smooth look direction by averaging over a short window
function pose(t){const o=[0,0,0,0,0,0];let n=0;for(let d=-.6;d<=.601;d+=.15){const w=Math.cos(d*Math.PI/1.4),q=samp(t+d),L=Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2]);for(let a=0;a<3;a++){o[a]+=q[a]*w;o[a+3]+=(q[a+3]-q[a])/L*w;}n+=w;}return o.map(v=>v/n);}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
let lastKey='';
window.DUR=K[N-1][0];
window.shot=(t,q=.93)=>{const p=pose(t);cam.position.set(p[0]*I,p[1]*I,p[2]*I);cam.lookAt((p[0]+p[3])*I,(p[1]+p[4])*I,(p[2]+p[5])*I);
 const io=(a,b,d=1.3)=>ease((t-a)/d)*(1-ease((t-b)/d));
 const wr=m.actions.filter(a=>a.unit.id==='wardrobe'),lf=m.actions.filter(a=>a.unit.id==='loft'),dc=m.actions.find(a=>a.unit.id==='day-cupboard'),drawer=wr.find(a=>a.type==='slide'),dr=wr.filter(a=>a.type==='hinge');
 const F=k=>ease((t-48.2-k*.18)/1.4),V=new Map();
 V.set(dr[0],Math.max(io(6.4,13.9),F(0)));V.set(dr[1],Math.max(io(6.7,14.1),F(1)));V.set(dr[2],Math.max(io(15.2,20.4),F(2)));V.set(drawer,Math.max(io(10.6,12.7,1.1),F(7.5)));
 lf.forEach((a,k)=>V.set(a,Math.max(io(22.2+k*.28,26.2),F(3+k*.5))));V.set(dc,Math.max(io(34.9,42.4,1.5),F(6)));
 let key='';for(const [a,v] of V){if(a.type==='hinge')a.node.rotation.y=a.travel*v;else a.node.position.z=a.initial.z+a.travel*v;key+=v.toFixed(4)+',';}
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=key!==lastKey;lastKey=key;
 r.render(s,cam);return r.domElement.toDataURL('image/jpeg',q);};
for(let i=0;i<2;i++)window.shot(0);window.READY=true;
