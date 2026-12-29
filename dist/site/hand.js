// Finds the hand in the camera picture, on the phone itself (MediaPipe). Nothing is sent anywhere.
const V='../vendor/mediapipe/';
export function read(L){ // 21 points, 0..1 across the picture -> pointing tip and pinch
  const d=(a,b)=>Math.hypot(L[a].x-L[b].x,(L[a].y-L[b].y)*L.k), palm=d(0,9)||1e-6, pinch=d(4,8)/palm<.3;
  const reach=i=>d(0,i)/palm; return {x:pinch?(L[4].x+L[8].x)/2:L[8].x,y:pinch?(L[4].y+L[8].y)/2:L[8].y,pinch,point:reach(8)>1.45||pinch}; }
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
