import * as T from 'three';
import {RoomEnvironment} from '../vendor/RoomEnvironment.js';
import {buildModel} from './model.js';
const I=.0254,W=innerWidth,H=innerHeight;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H);document.body.append(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.86;
const s=new T.Scene();s.background=new T.Color('#e8e7df');const cam=new T.PerspectiveCamera(62,W/H,.05,40);
const pm=new T.PMREMGenerator(r),env=new RoomEnvironment();s.environment=pm.fromScene(env,.012).texture;s.environmentIntensity=.35;
s.add(new T.HemisphereLight('#ffffff','#a6a18f',.55));
const sun=new T.DirectionalLight('#fff5dc',.7);sun.position.set(-1.5,8,4);sun.target.position.set(0,0,2.6);s.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5});sun.shadow.normalBias=.025;sun.shadow.radius=6;
const f1=new T.DirectionalLight('#eef1ff',.8);f1.position.set(-5,3,1);const f2=new T.DirectionalLight('#fff3e2',1);f2.position.set(-2,3,-6);s.add(f1,f2);
const m=buildModel();s.add(m.root);
// Film-only plain context: ceiling, entrance wall and floor tile joints.
const pl=new T.MeshStandardMaterial({color:'#f1ede5',roughness:1});
const B=(x0,x1,y0,y1,z0,z1,mt=pl)=>{const g=new T.Mesh(new T.BoxGeometry((x1-x0)*I,(y1-y0)*I,(z1-z0)*I),mt);g.position.set((x0+x1)/2*I,(y0+y1)/2*I,(z0+z1)/2*I);g.receiveShadow=true;s.add(g);return g;};
B(-240,200,120,124,-4,300,new T.MeshStandardMaterial({color:'#f6f3ec',roughness:1,emissive:'#f6f1e6',emissiveIntensity:.48}));B(-92.5,-88.5,0,120,-4,138);B(-92.5,-88.5,0,120,186,231);B(-92.5,-88.5,86,120,138,186);
B(150,154,0,120,-4,300);B(49.5,154,0,120,-8,-4);B(49.5,154,0,120,230,234);
const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');k.fillStyle='#e6dfd2';k.fillRect(0,0,512,512);for(let i=0;i<60;i++){k.fillStyle=`rgba(${i%2?'255,250,240':'170,155,135'},.05)`;k.beginPath();k.ellipse(Math.sin(i*77)*256+256,Math.sin(i*31)*256+256,90,24,i,0,7);k.fill();}k.strokeStyle='#bdb4a4';k.lineWidth=3;k.strokeRect(0,0,512,512);
const ft=new T.CanvasTexture(c);ft.colorSpace=T.SRGBColorSpace;ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(394/32,300/32);ft.anisotropy=8;
const fl=B(-240,154,-1,.02,-4,300,new T.MeshStandardMaterial({map:ft,roughness:.38}));
// Camera keys: t, eye(x,y,z), look(x,y,z) in inches.
const K=[[0,-138,62,166,45,60,112],[2.6,-92,62,160,40,60,84],[5,-46,62,150,4,60,0],[7,-4,62,146,0,60,0],[8,0,63,142,0,63,0],[10.4,0,76,122,0,93,0],[12.4,0,72,118,0,80,0],[14.8,0,60,114,0,54,0],[17.4,2,48,108,0,28,6],[19.6,-14,52,112,16,38,36],[22.4,-80,60,133,45,54,130],[25.4,-62,61,135,45,60,132],[27.6,-52,62,112,45,64,100],[29.8,-50,61,60,45,60,52],[33,-38,61,49.4,45,60,49.4],[34.8,-42,62,54,42,60,68],[37.8,-42,64,52,-36,70,217],[40.4,-39,66,64,-39,74,217],[44,-39,70,70,-39,75,217]];
const N=K.length;function samp(t){t=Math.min(Math.max(t,0),K[N-1][0]);let i=0;while(i<N-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,o=[];
 const slope=(j,a)=>{if(j===0||j===N-1)return 0;const d0=(K[j][a]-K[j-1][a])/(K[j][0]-K[j-1][0]),d1=(K[j+1][a]-K[j][a])/(K[j+1][0]-K[j][0]);if(d0*d1<=0)return 0;return 2*d0*d1/(d0+d1);};
 for(let a=1;a<7;a++){const p=K[i][a],q=K[i+1][a],v=slope(i,a)*h,w=slope(i+1,a)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*p+(u3-2*u2+u)*v+(-2*u3+3*u2)*q+(u3-u2)*w);}return o;}
// smooth look direction by averaging over a short window
function pose(t){const o=[0,0,0,0,0,0];let n=0;for(let d=-.6;d<=.601;d+=.15){const w=Math.cos(d*Math.PI/1.4),q=samp(t+d),L=Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2]);for(let a=0;a<3;a++){o[a]+=q[a]*w;o[a+3]+=(q[a+3]-q[a])/L*w;}n+=w;}return o.map(v=>v/n);}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
let lastKey='';
window.DUR=K[N-1][0];
window.shot=(t,q=.93)=>{const p=pose(t);cam.position.set(p[0]*I,p[1]*I,p[2]*I);cam.lookAt((p[0]+p[3])*I,(p[1]+p[4])*I,(p[2]+p[5])*I);
 const lo=ease((t-15.6)/1.2)*(1-ease((t-18)/1.2)),gb=ease((t-29.6)/1.5)*(1-ease((t-33)/1.3));
 for(const a of m.actions)a.node.rotation.y=a.travel*(a.unit.id==='low-box'?lo:gb);
 const key=lo.toFixed(4)+gb.toFixed(4);r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=key!==lastKey;lastKey=key;
 r.render(s,cam);return r.domElement.toDataURL('image/jpeg',q);};
T.DefaultLoadingManager.onLoad=()=>{for(let i=0;i<2;i++)window.shot(0);window.READY=true;};
