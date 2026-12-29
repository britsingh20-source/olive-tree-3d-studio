// Records the site walk with captions burnt in. Pieces go to IndexedDB as they are made, so a closed tab loses only the last seconds.
const DB='olive-site-video';let open_;
const db=()=>open_??=new Promise((ok,no)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{q.result.createObjectStore('clips',{keyPath:'id'});q.result.createObjectStore('bits',{keyPath:['clip','n']});};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
const tx=async(stores,mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction(stores,mode);let out;const q=fn(t);if(q)q.onsuccess=()=>out=q.result;t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error);});};
const range=id=>IDBKeyRange.bound([id,0],[id,Infinity]);
export const listClips=async()=>(await tx(['clips'],'readonly',t=>t.objectStore('clips').getAll())).filter(c=>c.size>0).sort((a,b)=>b.at-a.at);
export async function clipFile(id){const c=await tx(['clips'],'readonly',t=>t.objectStore('clips').get(id)),b=await tx(['bits'],'readonly',t=>t.objectStore('bits').getAll(range(id)));
  const type=c.type.split(';')[0],d=new Date(c.at),p=n=>String(n).padStart(2,'0');return new File(b.map(x=>x.data),`${c.site.replace(/[^\p{L}\p{N}]+/gu,'-')}-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${type.includes('jpeg')?'jpg':type.includes('mp4')?'mp4':'webm'}`,{type});}
export const savePicture=(site,room,blob)=>{const id='p'+Date.now()+Math.random().toString(36).slice(2,6);return tx(['clips','bits'],'readwrite',t=>{t.objectStore('clips').put({id,site,at:Date.now(),type:'image/jpeg',size:blob.size,rooms:[room]});t.objectStore('bits').put({clip:id,n:0,data:blob});});};
export const deleteClip=id=>tx(['clips','bits'],'readwrite',t=>{t.objectStore('clips').delete(id);t.objectStore('bits').delete(range(id));});
export async function renameClips(a,b){if(a===b)return;const all=await tx(['clips'],'readonly',t=>t.objectStore('clips').getAll());await tx(['clips'],'readwrite',t=>{for(const c of all)if(c.site===a)t.objectStore('clips').put({...c,site:b});});}

export class Film{
  constructor(video,o){this.v=video;this.o=o;this.said='';this.got='';this.rooms=new Set();}
  async start(){
    const st=this.stream=await navigator.mediaDevices.getUserMedia({audio:this.o.sound,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24}}});
    const v=this.v;v.srcObject=st;v.muted=true;v.onpause=()=>{if(v.srcObject)v.play().catch(()=>{});};await v.play();
    const k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),c=this.c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k/2)*2;c.height=Math.round(v.videoHeight*k/2)*2;this.x=c.getContext('2d');
    this.t0=Date.now();this.paint();this.timer=setInterval(()=>this.paint(),1000/15);
    if(this.o.quiet)return;
    if(!window.MediaRecorder||!c.captureStream){this.o.fail();return;}
    const type=['video/mp4;codecs=avc1.42E01F'+(this.o.sound?',mp4a.40.2':''),'video/mp4','video/webm;codecs=vp8'+(this.o.sound?',opus':''),'video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'';
    try{
      this.meta={id:'c'+this.t0,site:this.o.site,at:this.t0,type:type||'video/webm',size:0,rooms:[]};let n=0;this.saving=tx(['clips'],'readwrite',t=>t.objectStore('clips').put(this.meta));
      const out=new MediaStream([...c.captureStream(15).getVideoTracks(),...st.getAudioTracks()]),m=this.m=new MediaRecorder(out,{...(type?{mimeType:type}:{}),videoBitsPerSecond:2200000});
      m.ondataavailable=e=>{if(!e.data.size)return;const bit={clip:this.meta.id,n:n++,data:e.data};this.meta.size+=e.data.size;this.meta.rooms=[...this.rooms];if(m.mimeType)this.meta.type=m.mimeType;const meta={...this.meta};
        this.saving=this.saving.then(()=>tx(['clips','bits'],'readwrite',t=>{t.objectStore('bits').put(bit);t.objectStore('clips').put(meta);})).catch(()=>{if(!this.lost){this.lost=true;this.o.fail();}});};
      m.onerror=()=>{this.lost=true;this.o.fail();};m.start(3000);
    }catch{this.m=null;this.o.fail();}
  }
  caption(said,got){this.said=said;if(got!==undefined)this.got=got;}
  paint(){this.o.frame?.(this.v);const {x,c,v}=this,W=c.width,H=c.height,s=Math.min(W,H)/720;x.drawImage(v,0,0,W,H);this.o.over?.(x,W,H);const room=this.o.room();if(room)this.rooms.add(room);
    const sec=Math.floor((Date.now()-this.t0)/1000),time=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(time!==this.time){this.time=time;this.o.tick(time);}
    const line=(t,size,max)=>{x.font=`600 ${size}px system-ui,sans-serif`;const out=[''];for(const w of t.split(' ')){const q=(out[out.length-1]+' '+w).trim();if(x.measureText(q).width>W*.88&&out[out.length-1])out.push(w);else out[out.length-1]=q;}return out.slice(-max);};
    let y=H-26*s;x.textAlign='center';x.textBaseline='bottom';
    for(const [t,size,col,bg] of [[this.got,27*s,'#fff','#173d32e6'],[this.said,33*s,'#fff','#000a']]){if(!t)continue;const L=line(t,size,3),h=L.length*size*1.28+16*s;x.fillStyle=bg;x.fillRect(W*.04,y-h,W*.92,h);x.fillStyle=col;L.forEach((q,i)=>x.fillText(q,W/2,y-h+8*s+(i+1)*size*1.28));y-=h+6*s;}
    x.textAlign='left';x.textBaseline='top';x.font=`600 ${26*s}px system-ui,sans-serif`;const hd=[this.o.site,room].filter(Boolean).join(' · ')+'  '+new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});x.fillStyle='#000a';x.fillRect(14*s,14*s,x.measureText(hd).width+28*s,46*s);x.fillStyle='#fff';x.fillText(hd,28*s,24*s);}
  // iPhone can freeze the camera when the microphone changes over: open it again if the picture stands still
  async revive(){if(this.busy)return;this.busy=true;try{const st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});if(!this.timer){st.getTracks().forEach(t=>t.stop());return;}this.stream.getVideoTracks().forEach(t=>t.stop());this.stream=new MediaStream([...st.getVideoTracks(),...this.stream.getAudioTracks()]);this.v.srcObject=this.stream;await this.v.play();}catch{}finally{this.busy=false;}}
  async stop(){clearInterval(this.timer);this.timer=null;const m=this.m;if(m&&m.state!=='inactive')await new Promise(ok=>{m.onstop=ok;m.stop();});this.stream?.getTracks().forEach(t=>t.stop());this.v.srcObject=null;await this.saving?.catch(()=>{});return !!m&&!this.lost&&this.meta.size>0;}
}
