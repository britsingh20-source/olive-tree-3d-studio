// Finds the hand in the camera picture, on the phone itself (MediaPipe). Nothing is sent anywhere.
const V='../vendor/mediapipe/';
export function read(L){ // 21 points, 0..1 across the picture -> pointing tip and pinch
  const d=(a,b)=>Math.hypot(L[a].x-L[b].x,(L[a].y-L[b].y)*L.k), palm=d(0,9)||1e-6, pinch=d(4,8)/palm<.3;
  const reach=i=>d(0,i)/palm; return {x:pinch?(L[4].x+L[8].x)/2:L[8].x,y:pinch?(L[4].y+L[8].y)/2:L[8].y,pinch,point:reach(8)>1.45||pinch}; }
// The place he means is where the finger rested while he spoke, not where it is when the sentence ends.
export class Steady{
  constructor(){this.cur=this.best=null;}
  add(h,t,shot){ let c=this.cur; if(!h.point){this.cur=null;return;}
    if(c&&t-c.t<1200&&Math.hypot(h.x-c.x,h.y-c.y)<.06){ c.n++; c.x+=(h.x-c.x)/c.n; c.y+=(h.y-c.y)/c.n; c.t=t; } else c=this.cur={x:h.x,y:h.y,n:1,t0:t,t,shot:null};
    if(!c.shot||t-c.shot.t>300) c.shot={x:h.x,y:h.y,t,...shot()}; // the picture, the phone's angle and the fingertip of the same moment
    if(c.t-c.t0>=150&&(!this.best||this.best===c||c.t-c.t0>=this.best.t-this.best.t0)) this.best=c; }
  begin(t){ if(this.best&&this.best.t<t-1500) this.best=null; }
  get at(){ return this.best?.shot||null; }
  reset(){ this.best=null; if(this.cur) this.cur.t0=this.cur.t; }
}
export class Hand{
  constructor(){this.at=null;this.ready=false;this.last=0;this.ms=0;}
  async load(){ const M=await import(new URL(V+'vision_bundle.mjs',import.meta.url)), base=new URL(V,import.meta.url).href, files={wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'};
    const make=delegate=>M.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:base+'hand_landmarker.task',delegate},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.5,minTrackingConfidence:.5});
    try{this.t=await make('GPU');}catch{this.t=await make('CPU');} this.ready=true; }
  look(v){ const n=performance.now(); if(!this.ready||!v.videoWidth||n-this.last<Math.max(80,this.ms*2)) return false; this.last=n; let r; try{r=this.t.detectForVideo(v,n);}catch{return false;} this.ms=performance.now()-n;
    const L=r.landmarks?.[0]; if(!L){ if(this.at&&n-this.at.t>400) this.at=null; return true; } L.k=v.videoHeight/v.videoWidth; const h=read(L), o=this.at, s=o?.45:1;
    this.at={x:o?o.x+(h.x-o.x)*(1-s*.6):h.x,y:o?o.y+(h.y-o.y)*(1-s*.6):h.y,pinch:h.pinch,point:h.point,t:n}; if(h.point) this.pointed=this.at; return true; }
  close(){ try{this.t?.close();}catch{} this.t=null;this.ready=false;this.at=null; }
}
