// Measure from one photo: mark the 4 corners of a rectangle of known size on the wall, then any two points on the SAME flat face.
// Pure maths first (tested in check-site.mjs); the screen is below.
export function homography(q,w,h){ // image quad (top-left, top-right, bottom-right, bottom-left) -> inches
  const D=[[0,0],[w,0],[w,h],[0,h]],A=[];q.forEach(([x,y],i)=>{const [u,v]=D[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);});
  for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-12)return null;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<8;r++)if(r!==c){const f=A[r][c]/A[c][c];for(let k=c;k<9;k++)A[r][k]-=f*A[c][k];}}
  return A.map((r,i)=>r[8]/r[i]);}
const at=(H,[x,y])=>{const z=H[6]*x+H[7]*y+1;return [(H[0]*x+H[1]*y+H[2])/z,(H[3]*x+H[4]*y+H[5])/z,z];};
export function length(q,w,h,a,b){const H=homography(q,w,h);if(!H)return null;const A=at(H,a),B=at(H,b),z0=at(H,q[0])[2];if(A[2]*z0<=0||B[2]*z0<=0)return null;const d=Math.hypot(A[0]-B[0],A[1]-B[1]);return isFinite(d)?d:null;}
// Likely error if every mark is off by e image pixels.
export function spread(q,w,h,a,b,e){const L=length(q,w,h,a,b);if(L==null)return null;let s=0;const pts=[...q,a,b];
  for(let i=0;i<6;i++)for(const k of [0,1]){const P=pts.map(p=>[...p]);P[i][k]+=e;const l=length(P.slice(0,4),w,h,P[4],P[5]);if(l==null)return null;s+=(l-L)**2;}return Math.sqrt(s);}
export function convex(q){let s=0;for(let i=0;i<4;i++){const [a,b,c]=[q[i],q[(i+1)%4],q[(i+2)%4]],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1e-6||s*z<0)return false;s=z;}return true;}

export function openMeasure(root,source,{fmt,targets,use,close}){
  // targets(): [{key,label}] with the size being asked for first; use(key,inches)
  const maxS=2400,k=Math.min(1,maxS/Math.max(source.width,source.height)),img=document.createElement('canvas');img.width=Math.round(source.width*k);img.height=Math.round(source.height*k);img.getContext('2d').drawImage(source,0,0,img.width,img.height);
  let step=1,ref=null,quad=null,line=null,active=0,drag=null,known='a4';
  root.innerHTML=`<div class="mbar"><b id="mT"></b><button id="mX">Close</button></div><div id="mV"><canvas id="mC"></canvas></div><div id="mP"></div>`;root.hidden=false;
  const $=i=>root.querySelector('#'+i),cv=$('mC'),x=cv.getContext('2d');let S=1,ox=0,oy=0,W=0,Ht=0,dpr=1;
  const pts=()=>step===2?quad:step===3?line:[];const scr=p=>[p[0]*S+ox,p[1]*S+oy];
  const lay=()=>{dpr=Math.min(devicePixelRatio||1,2);W=$('mV').clientWidth;Ht=$('mV').clientHeight;cv.width=W*dpr;cv.height=Ht*dpr;S=Math.min(W/img.width,Ht/img.height);ox=(W-img.width*S)/2;oy=(Ht-img.height*S)/2;paint();};
  const inches=()=>line&&length(quad,...ref,...line),err=()=>spread(quad,...ref,...line,.35/S);
  function paint(){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#0d1513';x.fillRect(0,0,W,Ht);x.drawImage(img,ox,oy,img.width*S,img.height*S);
    const path=(P,c,shut)=>{x.beginPath();P.forEach((p,i)=>{const s=scr(p);i?x.lineTo(...s):x.moveTo(...s);});if(shut)x.closePath();x.lineWidth=4;x.strokeStyle='#0009';x.stroke();x.lineWidth=2;x.strokeStyle=c;x.stroke();};
    if(quad)path(quad,step===2?(convex(quad)?'#ffc34d':'#ff5a45'):'#ffc34d88',true);if(step===3&&line)path(line,'#4dffb8');
    pts().forEach((p,i)=>{const s=scr(p);x.beginPath();x.arc(...s,i===active?15:12,0,7);x.lineWidth=5;x.strokeStyle='#0008';x.stroke();x.lineWidth=2.5;x.strokeStyle=i===active?'#fff':step===2?'#ffc34d':'#4dffb8';x.stroke();x.fillStyle='#fff';x.fillRect(s[0]-1,s[1]-1,2,2);});
    if(drag){const p=pts()[active],r=62,cx=scr(p)[0]<W/2?W-r-10:r+10,cy=r+10,z=Math.max(S*4,1);x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='#000';x.fill();x.clip();x.drawImage(img,cx-p[0]*z,cy-p[1]*z,img.width*z,img.height*z);x.strokeStyle='#ff3d2e';x.lineWidth=1.5;x.beginPath();x.moveTo(cx-r,cy);x.lineTo(cx+r,cy);x.moveTo(cx,cy-r);x.lineTo(cx,cy+r);x.stroke();x.restore();x.beginPath();x.arc(cx,cy,r,0,7);x.lineWidth=3;x.strokeStyle='#fff';x.stroke();}
    if(step===3){const v=inches(),e=v!=null?err():null;$('mL').textContent=v==null?'Move the ends':fmt(Math.round(v*2)/2)+(e!=null?'  ± '+fmt(Math.max(.5,Math.ceil(e*2*2)/2),'in'):'');$('mU').disabled=v==null||v<1;$('mW').hidden=!(v&&e&&e*2>v*.04);}
    if(step===2)$('mN').disabled=!convex(quad);}
  function go(n){step=n;active=0;const P=$('mP');$('mT').textContent=['','Mark something of known size','Put the 4 rings on its corners','Mark what to measure'][n];
    if(n===1){P.innerHTML=`<p>It must be flat on the <b>same face</b> you are measuring. A bigger one gives a better result.</p><div class="row" style="margin:0"><button data-r="a4" aria-pressed="${known==='a4'}">A4 sheet</button><button data-r="own" aria-pressed="${known==='own'}">Door, window or tile I measured</button></div><div id="mO" class="grid" style="margin-top:10px" ${known==='own'?'':'hidden'}><label class="f"><span>Width (inches)</span><input id="mw" inputmode="decimal"></label><label class="f"><span>Height (inches)</span><input id="mh" inputmode="decimal"></label></div><div class="row"><button class="primary" id="mN">Next</button></div>`;
      P.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{known=b.dataset.r;go(1);lay();});
      $('mN').onclick=()=>{if(known==='own'){const w=+$('mw').value,h=+$('mh').value;if(!(w>0&&h>0)){$('mw').focus();return;}ref=[w,h];}else ref=[8.268,11.693];const a=img.width,b=img.height,q=Math.min(a,b)*.12*(known==='own'?2:1),r=known==='own'?Math.min(1.8,Math.max(.55,ref[1]/ref[0])):1.41;quad??=[[a/2-q,b/2-q*r],[a/2+q,b/2-q*r],[a/2+q,b/2+q*r],[a/2-q,b/2+q*r]];go(2);lay();};}
    if(n===2){P.innerHTML='<p>Drag each ring to a corner. Use the magnifier to be exact.</p><div class="row" style="margin:0"><button id="mB">Back</button><button class="primary" id="mN">Next</button></div>';$('mB').onclick=()=>{go(1);lay();};
      $('mN').onclick=()=>{if(known==='a4'){const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),w=d(quad[0],quad[1])+d(quad[3],quad[2]),h=d(quad[0],quad[3])+d(quad[1],quad[2]);ref=w>h?[11.693,8.268]:[8.268,11.693];}
        line??=[[img.width*.2,img.height*.5],[img.width*.8,img.height*.5]];go(3);lay();};}
    if(n===3){P.innerHTML=`<p id="mL" class="big"></p><p id="mW" class="q" hidden>This is a rough size. Use a bigger known size, or stand more straight to the wall.</p><label class="f"><span>This is the</span><select id="mK"></select></label><div class="row"><button id="mB">Back</button><button class="primary" id="mU">Use this size</button></div>`;fill();$('mB').onclick=()=>{go(2);lay();};$('mU').onclick=()=>{use($('mK').value,Math.round(inches()*2)/2);fill();};}}
  const fill=()=>{$('mK').innerHTML=targets().map(t=>`<option value="${t.key}">${t.label.replace(/[&<>"]/g,'')}</option>`).join('');};
  cv.onpointerdown=e=>{const P=pts();if(!P.length)return;const b=cv.getBoundingClientRect(),q=[e.clientX-b.left,e.clientY-b.top];let m=1e9;P.forEach((p,i)=>{const s=scr(p),d=Math.hypot(s[0]-q[0],s[1]-q[1]);if(d<m){m=d;active=i;}});drag={x:e.clientX,y:e.clientY,t:e.timeStamp};cv.setPointerCapture(e.pointerId);paint();};
  cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,v=Math.hypot(dx,dy)/Math.max(1,e.timeStamp-drag.t),g=v>.35?1:.35,p=pts()[active]; // slow finger = fine movement
    p[0]=Math.min(img.width,Math.max(0,p[0]+dx*g/S));p[1]=Math.min(img.height,Math.max(0,p[1]+dy*g/S));drag={x:e.clientX,y:e.clientY,t:e.timeStamp};paint();};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null;paint();};
  const ro=new ResizeObserver(lay);ro.observe($('mV'));$('mX').onclick=()=>{ro.disconnect();root.hidden=true;root.innerHTML='';close?.();};
  go(1);lay();
}
