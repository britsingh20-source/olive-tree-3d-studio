import * as T from 'three';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {TYPES,WALLS,PARTS,FRONTED,partSum,shutterLines,newState,clone,apply,layout,prompt,summary,fmt,itemName,sqft,missing,findItem} from './parse.js?v=s2';
import {Film,listClips,clipFile,deleteClip,renameClips} from './film.js?v=s2';
import {buildRoom,disposeRoom} from './model.js?v=s2';
const $=id=>document.getElementById(id),KEY='olive-site-v1';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,3500);};
// ---------- sites kept on this phone only ----------
let db={cur:0,lang:'en-IN',sites:[newState('Site 1')]},saveWarned=false;
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d?.sites?.length)db=d;}catch{}
if(!db.sites[db.cur])db.cur=0;
const pack=s=>{const b=new TextEncoder().encode(JSON.stringify({...s,log:[]}));let x='';b.forEach(c=>x+=String.fromCharCode(c));return btoa(x).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const num=v=>typeof v==='number'&&isFinite(v)?v:null;
function safe(o){ // a shared link is untrusted: rebuild it field by field
  const s=newState(String(o.name||'Shared site').slice(0,80));s.unit=['ft','in','mm'].includes(o.unit)?o.unit:'ft';const str=a=>(Array.isArray(a)?a:[]).slice(0,50).map(x=>String(x).slice(0,300));
  s.rooms=(Array.isArray(o.rooms)?o.rooms:[]).slice(0,40).map(r=>({name:String(r.name||'Room').slice(0,60),l:num(r.l),w:num(r.w),h:num(r.h),notes:str(r.notes),items:(Array.isArray(r.items)?r.items:[]).slice(0,100).filter(i=>Object.hasOwn(TYPES,i.type)&&Number.isInteger(i.id)).map(i=>{const c={id:i.id,type:i.type,wall:Object.hasOwn(WALLS,i.wall)?i.wall:'back',wallSet:!!i.wallSet,notes:str(i.notes)};for(const k of['w','h','d','x','fr','lift','on','beside'])c[k]=num(i[k]);for(const k of['doors','drawers','shelves'])c[k]=num(i[k])==null?null:Math.min(40,Math.max(0,Math.round(i[k])));c.cover=!!i.cover;c.sk=num(i.sk);c.ct=num(i.ct);c.parts=(Array.isArray(i.parts)?i.parts:[]).slice(0,40).filter(p=>p&&Object.hasOwn(PARTS,p.t)).map(p=>({t:p.t,w:num(p.w),n:num(p.n)==null?null:Math.min(20,Math.max(1,Math.round(p.n)))}));return c;})}));
  s.seq=1+Math.max(0,...s.rooms.flatMap(r=>r.items.map(i=>i.id)));s.cur=s.rooms.length?Math.min(Math.max(0,num(o.cur)|0),s.rooms.length-1):-1;return s;}
if(location.hash.startsWith('#s=')){try{const b=atob(location.hash.slice(3).replace(/-/g,'+').replace(/_/g,'/'));const s=safe(JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)))));const same=db.sites.findIndex(x=>pack(x)===pack(s));if(same>=0)db.cur=same;else{db.sites.push(s);db.cur=db.sites.length-1;}toast('Opened '+s.name);}catch{toast('This link is incomplete. Ask for it again.');}history.replaceState(null,'',location.pathname);}
let state=db.sites[db.cur],past=[],view=state;
function save(){db.sites[db.cur]=state;try{localStorage.setItem(KEY,JSON.stringify(db));}catch{if(!saveWarned)toast('This phone is not saving. Share the list before you close.');saveWarned=true;}}
function commit(next){past.push(state);if(past.length>80)past.shift();state=next;save();show(state);}
// ---------- 3D ----------
let renderer,scene,camera,controls,model=null,lay=null,sizes=true,lastBox='',tween=null;
const box=new T.Box3();
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch{$('welcome').innerHTML='<h1>3D is not available in this browser</h1><p>Open this page in Chrome. Measurements can still be saved here.</p>';}
if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('stage').prepend(renderer.domElement);scene=new T.Scene();camera=new T.PerspectiveCamera(36,1,4,6000);
  scene.add(new T.HemisphereLight('#ffffff','#b9b09b',2.1));const sun=new T.DirectionalLight('#fff6e6',1.9);sun.position.set(120,260,300);scene.add(sun);const s2=new T.DirectionalLight('#e8f0ff',.7);s2.position.set(-300,120,60);scene.add(s2);
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.maxPolarAngle=Math.PI*.54;controls.minDistance=20;controls.maxDistance=2500;camera.position.set(.45,.42,1);controls.addEventListener('change',draw);controls.addEventListener('start',()=>tween=null);
  new ResizeObserver(size).observe($('stage'));
  let down=null;const el=renderer.domElement;el.addEventListener('pointerdown',e=>down=e.isPrimary?[e.clientX,e.clientY,Date.now()]:null);
  el.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8||Date.now()-down[2]>500||!model)return;const b=el.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);const h=ray.intersectObjects(model.pick,false)[0];const id=h?.object.userData.id??null;if(id===null){if(state.target!==null){state.target=null;save();show(state);}}else if(id===state.target)editItem(id);else{state.target=id;save();show(state);}});}
let queued=false;function draw(){if(!renderer||queued)return;queued=true;requestAnimationFrame(now=>{queued=false;let more=false;
  if(tween){const k=Math.min(1,(now-tween.t)/350),e=1-(1-k)**3;camera.position.lerpVectors(tween.p0,tween.p1,e);controls.target.lerpVectors(tween.q0,tween.q1,e);camera.lookAt(controls.target);if(k<1)more=true;else tween=null;}
  if(model){const px=2*Math.tan(camera.fov*Math.PI/360)/$('stage').clientHeight;for(const l of model.labels)l.scale.set(l.userData.px[0]*px,l.userData.px[1]*px,1);}
  renderer.render(scene,camera);if(more)draw();});}
function size(){const w=$('stage').clientWidth,h=$('stage').clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
function fit(dir){ // keeps the current viewing angle unless one is given
  if(!lay)return;const {W,items}=lay,r=view.rooms[view.cur],ov=(...w)=>items.filter(g=>w.includes(g.it.wall)).map(g=>g.a+g.w),L=Math.max(lay.L,...ov('back'));const H=r.h??Math.max(40,...items.map(g=>g.y+g.h)),D=Math.max(r.w??30,...ov('left','right'),...r.w!=null?[]:items.map(g=>['left','right'].includes(g.it.wall)?g.a+g.w:g.it.wall==='front'?W:g.d));
  box.set(new T.Vector3(0,0,0),new T.Vector3(L,H,D));const c=box.getCenter(new T.Vector3());dir=(dir||camera.position.clone().sub(controls.target)).normalize();
  const f=dir.clone().negate(),rt=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0)).normalize(),up=new T.Vector3().crossVectors(rt,f),tv=Math.tan(camera.fov*Math.PI/360),th=tv*camera.aspect;let dist=0;
  for(let i=0;i<8;i++){const p=new T.Vector3(i&1?L:0,i&2?H:0,i&4?D:0).sub(c),z=-p.dot(f);dist=Math.max(dist,Math.abs(p.dot(rt))/(th*.86)+z,Math.abs(p.dot(up))/(tv*.84)+z);}
  tween={t:performance.now(),p0:camera.position.clone(),q0:controls.target.clone(),p1:c.clone().addScaledVector(dir,dist),q1:c};draw();}
function show(s){view=s;const r=s.rooms[s.cur];$('title').textContent=s.name;$('welcome').hidden=!!r&&!!renderer;
  $('rooms').innerHTML=s.rooms.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===s.cur}">${esc(x.name)}</button>`).join('');
  $('ask').textContent=prompt(s);$('undo').disabled=!past.length;
  lay=r?layout(r):null;const w=lay?.warn.map(warnText)||[];$('warn').hidden=!w.length;$('warn').textContent=w.slice(0,2).join('. ').replace(/' /g,"'\u00a0")+(w.length>2?` (+${w.length-2} more in the list)`:'');
  if(!renderer)return;if(model){scene.remove(model.root);disposeRoom(model);model=null;}
  if(lay){model=buildRoom(r,lay,{selected:typeof s.target==='number'?s.target:null,unit:s.unit,sizes});scene.add(model.root);
    const key=[s.cur,lay.L,lay.W,r.h,...lay.items.map(g=>[g.a,g.y,g.w,g.h,g.d,g.it.wall])].join();if(key!==lastBox){lastBox=key;fit();}}
  draw();}
// ---------- understanding ----------
const warnText=x=>x.what+(x.none?'':fmt(x.over,state.unit));
let lastRun=null;
function said(text,res,live){const n=res.notes.map(x=>`<span class="q">${esc(x)}</span>`);
  $('said').innerHTML=res.understood?'<b>'+group(res.changes)+'</b>'+(n.length?' · '+n.join(' · '):''):live?esc(text):`<span class="q">Not clear: “${esc(text)}”. Say it again, like “height 8 feet”.</span>`;}
function group(c){const m=new Map();for(const x of c){const a=x.match(/^(.*?)(?:: (.*)| (added|started))$/s),k=a?a[1]:x;if(!m.has(k))m.set(k,[]);if(a&&a[2])m.get(k).push(a[2]);}return [...m].map(([k,v])=>esc(k+(v.length?': '+v.join(', '):''))).join(' · ');}
function preview(text){film?.caption(text);$('cap').textContent=text;const res=apply(state,text);if(res.undo)return;said(text,res,true);show(res.understood?res.state:state);}
function run(text,opt){text=text.trim();if(!text)return show(state);const res=apply(state,text,opt);$('asnew').hidden=true;
  if(res.undo){undo();return;}if(res.understood){const g=group(res.changes).replace(/&amp;/g,'&').replace(/&quot;/g,'"');film?.caption(text,g);$('cap').textContent=text;}said(text,res,false);
  if(res.understood){res.state.log=[...(res.state.log||[]),text].slice(-200);lastRun={before:state,text};if(res.maybeNew){const it=findItem(res.state,res.state.target);if(it){$('asnew').hidden=false;$('asnew').textContent='That changed the '+TYPES[it.type].label.toLowerCase()+'. Add as a second one instead';}}commit(res.state);navigator.vibrate?.(30);}
  else show(state);}
function undo(){if(!past.length){show(state);return toast('Nothing to undo');}state=past.pop();save();$('asnew').hidden=true;$('said').textContent='Last change undone';show(state);}
$('asnew').onclick=()=>{state=lastRun.before;past.pop();run(lastRun.text,{forceNew:true});};
$('undo').onclick=undo;
// ---------- voice ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,on=false,fails=0,wake=null,film=null;
function micUi(){$('mic').classList.toggle('on',on);$('mic').setAttribute('aria-pressed',on);$('mic').querySelector('span').textContent=on?(film?'Stop':'Listening'):'Start';}
async function keepAwake(){try{if(on&&!wake)wake=await navigator.wakeLock?.request('screen');else if(!on&&wake){await wake.release();wake=null;}}catch{wake=null;}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on)halt();}else{wake=null;keepAwake();}});
function listen(){if(!on||rec)return;const r=rec=new SR();r.lang=db.lang;r.interimResults=true;r.continuous=false;r.maxAlternatives=1;let text='',t0=Date.now(),err='';
  r.onresult=e=>{let s='';for(const x of e.results)s+=' '+x[0].transcript;text=s.trim();fails=0;preview(text);}; // drawn while still speaking, saved on the pause
  r.onerror=e=>{err=e.error;};
  r.onend=()=>{if(rec!==r)return;rec=null;if(text)run(text);
    if(['not-allowed','service-not-allowed','audio-capture'].includes(err)){stop();$('said').innerHTML='<span class="q">The microphone is blocked. Allow it for this page in Chrome, or tap Type and use the mic on your keyboard.</span>';return;}
    if(err==='network'){stop();$('said').innerHTML='<span class="q">Voice needs internet. Tap Type to continue without signal.</span>';return;}
    if(!text&&Date.now()-t0<900)fails++;if(fails>4){fails=0;stop();$('said').innerHTML='<span class="q">Voice stopped by the browser. Tap Speak again, or tap Type.</span>';return;}
    if(on)setTimeout(listen,120);};
  try{r.start();}catch{rec=null;stop();}}
// Start = camera + recording + listening together. Without a camera it still listens.
async function begin(){on=true;fails=0;micUi();
  if(db.camera!==false){try{const f=new Film($('vid'),{site:state.name,sound:!!db.sound,tick:t=>$('time').textContent=t,room:()=>state.rooms[state.cur]?.name||'',fail:()=>toast('The video stopped recording. Measurements are still saved.')});await f.start();if(!on){f.stop();return;}film=f;$('cam').hidden=false;$('cap').textContent='';document.body.classList.add('filming');}
    catch(e){film=null;toast(e?.name==='NotAllowedError'?'Camera is blocked, so there is no video. Allow the camera for this page in Chrome.':'The camera did not open. Still listening.');}}
  if(!on)return;micUi();keepAwake();if(SR)listen();else{typing(true);toast('This browser has no voice input. Open the page in Chrome, or use the mic on your keyboard.');}}
async function halt(){stop();const f=film;film=null;$('cam').hidden=true;document.body.classList.remove('filming');micUi();if(!f)return;const ok=await f.stop();if(ok){$('said').innerHTML='<b>Video saved on this phone.</b> Open List &amp; share to send it.';}}
function stop(){on=false;micUi();keepAwake();const r=rec;if(r)try{r.stop();}catch{}}
$('mic').onclick=()=>on||film?halt():begin();
function typing(v){$('type').hidden=!v;$('kb').setAttribute('aria-pressed',v);if(v)$('text').focus();}
$('kb').onclick=()=>typing($('type').hidden);$('text').oninput=e=>e.target.value.trim()?preview(e.target.value):show(state);$('type').onsubmit=e=>{e.preventDefault();const v=$('text').value;$('text').value='';run(v);};
// ---------- buttons and sheets ----------
$('fit').onclick=()=>fit(new T.Vector3(.45,.42,1));$('front').onclick=()=>fit(new T.Vector3(0,.04,1));$('sizes').onclick=()=>{sizes=!sizes;$('sizes').setAttribute('aria-pressed',sizes);show(view);};
$('rooms').onclick=e=>{const b=e.target.closest('button');if(!b)return;state.cur=+b.dataset.i;state.target='room';state.wall='back';save();show(state);};
const dlg=$('dlg');dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close();});
function sheet(html){$('sheet').innerHTML=html;if(!dlg.open){if(on||film)halt();dlg.showModal();}dlg.scrollTop=0;}
const top=(t)=>`<div class="top"><h2>${esc(t)}</h2><button data-close>Done</button></div>`;
const field=(k,lab,v,miss)=>{const u=state.unit,q=n=>String(Math.round(n*1000)/1000);return `<label class="f ${miss?'miss':''}"><span>${lab}${miss?' – not measured':''}</span><span class="pair">${u==='ft'?`<input inputmode="decimal" data-k="${k}" data-p="ft" aria-label="${lab} feet" placeholder="ft" value="${v==null?'':Math.floor(v/12+1e-6)}"><input inputmode="decimal" data-k="${k}" data-p="in" aria-label="${lab} inches" placeholder="in" value="${v==null?'':q(v-12*Math.floor(v/12+1e-6))}">`:`<input inputmode="decimal" data-k="${k}" data-p="${u}" placeholder="${u}" aria-label="${lab} ${u}" value="${v==null?'':q(u==='mm'?v*25.4:v)}">`}</span></label>`;};
function readFields(o){const g={};$('sheet').querySelectorAll('[data-k]').forEach(i=>{const e=g[i.dataset.k]??={v:0,any:false};const t=i.value.trim();if(t!==''&&isFinite(+t)&&+t>=0){e.any=true;e.v+=+t*({ft:12,in:1,mm:1/25.4}[i.dataset.p]);}});for(const k in g){const z=['x','fr','lift','sk','ct'].includes(k);o[k]=g[k].any&&(z||g[k].v>0)?g[k].v:null;}}
function editItem(id){const r=state.rooms[state.cur],it=r?.items.find(i=>i.id===id);if(!it)return;const m=missing(r,it),T0=TYPES[it.type];
  sheet(top(itemName(r,it))+`<div class="grid">${field('w','Width',it.w,m.includes('w'))}${field('h','Height',it.h,m.includes('h'))}${field('d','Depth',it.d,m.includes('d'))}${field('x','From left (facing the wall)',it.x)}${field('fr','From right',it.fr)}${field('lift','From floor',it.lift)}
  <label class="f"><span>Wall</span><select id="eWall">${Object.entries(WALLS).map(([k,v])=>`<option value="${k}" ${k===it.wall?'selected':''}>${v}</option>`).join('')}</select></label><label class="f"><span>Item</span><select id="eType">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===it.type?'selected':''}>${v.label}</option>`).join('')}</select></label>
  ${T0.sq?['doors','drawers','shelves'].map(k=>`<label class="f"><span>${{doors:'Shutters',drawers:'Drawers',shelves:'Shelves'}[k]}</span><input inputmode="numeric" data-n="${k}" value="${it[k]??''}"></label>`).join(''):''}</div>
  ${['base','top'].includes(it.type)?`<h3 style="margin:18px 0 0;font:19px Georgia,serif">Sections, left to right</h3><div id="eParts"></div><button id="ePart" style="margin-top:8px">Add a section</button>`:''}${it.type==='base'?`<div class="grid" style="margin-top:12px">${field('sk','Skirting height',it.sk)}${field('ct','Granite thickness',it.ct)}</div>`:''}
  <label class="f" style="display:block;margin-top:12px"><span>Note</span><input id="eNote" value="${esc(it.notes.join('; '))}"></label><div class="row"><button class="primary" id="eSave">Save</button><button class="danger" id="eDel">Delete ${esc(itemName(r,it).toLowerCase())}</button></div>`);
  let rows=clone(it.parts||[]);const two=state.unit==='ft',box=$('eParts'),num1=v=>String(Math.round(v*1000)/1000);
  const draw=()=>{if(!box)return;box.innerHTML=rows.map((p,i)=>`<div class="part"><select data-pt="${i}" aria-label="Section">${Object.entries(PARTS).map(([k,v])=>`<option value="${k}" ${k===p.t?'selected':''}>${v.label}</option>`).join('')}</select>${two?`<input data-pf="${i}" inputmode="decimal" placeholder="ft" aria-label="feet" value="${p.w==null?'':Math.floor(p.w/12+1e-6)}"><input data-pi="${i}" inputmode="decimal" placeholder="in" aria-label="inches" value="${p.w==null?'':num1(p.w-12*Math.floor(p.w/12+1e-6))}">`:`<input data-pi="${i}" style="grid-column:span 2" inputmode="decimal" placeholder="${state.unit}" aria-label="width" value="${p.w==null?'':num1(state.unit==='mm'?p.w*25.4:p.w)}">`}<input data-pn="${i}" inputmode="numeric" placeholder="nos" aria-label="Number of shutters or drawers" value="${p.n??''}"><button data-px="${i}" aria-label="Remove ${PARTS[p.t].label}">✕</button></div>`).join('')+(rows.length?'<p class="f" style="margin:6px 0 0">Leave a width empty to take the balance.</p>':'');box.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{grab();rows.splice(+b.dataset.px,1);draw();});};
  const grab=()=>rows.forEach((p,i)=>{const q=a=>box.querySelector(`[data-${a}="${i}"]`)?.value.trim()??'';p.t=q('pt')||p.t;const f=q('pf'),n=q('pi'),v=(+f||0)*12+(+n||0)/(state.unit==='mm'?25.4:1);p.w=v>0?v:null;const c=parseInt(q('pn'),10);p.n=c>0?Math.min(c,20):null;});
  draw();if($('ePart'))$('ePart').onclick=()=>{grab();rows.push({t:'shutters',w:null,n:null});draw();};
  $('eSave').onclick=()=>{const s=clone(state),n=s.rooms[s.cur].items.find(i=>i.id===id);readFields(n);if(box){grab();n.parts=rows;s.part=null;}if(n.x!=null&&n.fr!=null&&it.x!=null)n.x=null;else if(n.x!=null)n.fr=null;if(n.lift!=null&&it.lift==null)n.on=null;const wv=$('eWall').value;if(wv!==n.wall){n.wall=wv;n.wallSet=true;n.on=n.beside=null;}n.type=$('eType').value;$('sheet').querySelectorAll('[data-n]').forEach(i=>{const v=parseInt(i.value,10);n[i.dataset.n]=v>0?Math.min(v,40):null;});const t=$('eNote').value.trim();n.notes=t?[t]:[];s.target=id;commit(s);dlg.close();};
  $('eDel').onclick=()=>{const s=clone(state),R=s.rooms[s.cur];R.items=R.items.filter(i=>i.id!==id);R.items.forEach(i=>{if(i.on===id)i.on=null;if(i.beside===id)i.beside=null;});s.target=null;commit(s);dlg.close();toast('Deleted. Tap Undo to bring it back.');};}
function editRoom(i){const r=state.rooms[i];sheet(top(r.name)+`<label class="f" style="display:block;margin-bottom:12px"><span>Room name</span><input id="rName" maxlength="60" value="${esc(r.name)}"></label><div class="grid">${field('l','Back wall',r.l)}${field('w','Side wall',r.w)}${field('h','Ceiling height',r.h)}</div><div class="row"><button class="primary" id="rSave">Save</button><button class="danger" id="rDel">Delete room</button></div>`);
  $('rSave').onclick=()=>{const s=clone(state),R=s.rooms[i];readFields(R);const n=$('rName').value.trim();if(n&&!s.rooms.some((x,j)=>j!==i&&x.name===n))R.name=n;commit(s);dlg.close();};
  $('rDel').onclick=()=>{const s=clone(state);s.rooms.splice(i,1);s.cur=s.rooms.length?0:-1;s.target=null;commit(s);dlg.close();toast('Room deleted. Tap Undo to bring it back.');};}
function openList(){const s=state,h=s.rooms.map((r,i)=>{const L=layout(r);return `<section class="room"><h3>${esc(r.name)}</h3><p>${[['Back wall',r.l],['side wall',r.w],['ceiling',r.h]].map(([n,v])=>n+' '+(v==null?'not measured':fmt(v,s.unit))).join(' · ')}</p><button data-room="${i}">Edit room</button>${r.items.map(it=>{const g=L.items.find(x=>x.it===it),a=sqft(g),need=TYPES[it.type].need;return `<button class="it" data-item="${it.id}" data-r="${i}"><b>${esc(itemName(r,it))}</b><br><small>${['w','h','d'].filter(k=>it[k]!=null||(k==='w'&&need.includes('w')&&!g.miss.includes('w'))).map(k=>k.toUpperCase()+' '+fmt(g[k],s.unit)).join(' · ')||(need?'No sizes yet':'Point only')}${a?' · '+a.toFixed(2)+' sq.ft':''}</small>${g.miss.length?`<br><em>Not measured: ${g.miss.map(k=>({w:'width',h:'height',d:'depth'}[k])).join(', ')}</em>`:''}${FRONTED.includes(it.type)?`<ul class="calc">${shutterLines(r,g,s.unit).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</button>`;}).join('')}${L.warn.map(w=>`<p style="color:#7b2413;margin-top:8px">${esc(warnText(w))}</p>`).join('')}</section>`;}).join('');
  sheet(top(s.name)+`<div class="row" style="margin-top:0"><button class="primary" id="wa">Share measurements</button><button id="copy">Copy list</button><button id="link">Share 3D link</button></div><div id="clips"></div>${h||'<p>No measurements yet.</p>'}${s.log?.length?`<details><summary>What was heard (${s.log.length})</summary><ol>${s.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`:''}`);
  showClips();
  const share=async d=>{try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text||d.url);toast('Copied');}}catch(e){if(e.name!=='AbortError')toast('Could not share. Use Copy list.');}};
  $('wa').onclick=()=>share({text:summary(state)});$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary(state));toast('Copied');}catch{toast('Copying is blocked in this browser');}};
  $('link').onclick=()=>share({title:state.name,url:location.origin+location.pathname+'#s='+pack(state)});
  $('sheet').querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>editRoom(+b.dataset.room));$('sheet').querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{state.cur=+b.dataset.r;state.target=+b.dataset.item;show(state);editItem(+b.dataset.item);});}
$('list').onclick=openList;
async function showClips(){const box=$('clips');let c=[];try{c=(await listClips()).filter(x=>x.site===state.name);}catch{}if(!c.length||!box)return;
  box.innerHTML='<h3 style="font:20px Georgia,serif;margin:20px 0 2px">Site videos</h3>'+c.map(x=>`<div class="it" style="border:1px solid var(--line);background:#fff;border-radius:12px;padding:10px 14px"><b>${new Date(x.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</b><br><small>${esc(x.rooms.join(', ')||'Video')} · ${(x.size/1048576).toFixed(1)} MB</small><div class="row" style="margin-top:8px"><button data-save="${x.id}">Save video</button><button data-send="${x.id}">Share</button><button class="danger" data-rm="${x.id}">Delete</button></div></div>`).join('');
  const down=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);};
  box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.rm){if(b.dataset.sure){await deleteClip(d.rm);box.innerHTML='';showClips();}else{b.dataset.sure=1;b.textContent='Tap again to delete';}return;}
    try{const f=await clipFile(d.save||d.send);if(d.send&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:state.name});else down(f);}catch(x){if(x.name!=='AbortError')toast('Could not open the video. Try Save video.');}};}
function openSites(){sheet(top('Sites')+`<label class="f" style="display:block"><span>Name of this site</span><input id="sName" maxlength="80" value="${esc(state.name)}"></label><div class="grid" style="margin-top:12px"><label class="f"><span>A number without a unit means</span><select id="sUnit"><option value="ft">Feet</option><option value="in">Inches</option><option value="mm">Millimetres</option></select></label><label class="f"><span>I speak in</span><select id="sLang"><option value="en-IN">English / Tanglish</option><option value="ta-IN">Tamil</option></select></label><label class="f"><span>Camera</span><select id="sCam"><option value="1">Record video</option><option value="0">Off, voice only</option></select></label><label class="f"><span>My voice in the video</span><select id="sSnd"><option value="0">Captions only</option><option value="1">Record sound also</option></select></label></div><p class="f">On many phones only one thing can use the mic. If you record sound and the 3D stops hearing you, go back to Captions only.</p><div class="row"><button class="primary" id="sNew">Start a new site</button></div>${db.sites.map((s,i)=>i===db.cur?'':`<button class="it" data-s="${i}"><b>${esc(s.name)}</b><br><small>${s.rooms.map(r=>esc(r.name)).join(', ')||'Empty'}</small></button>`).join('')}<p class="f" style="margin-top:16px">Sites are saved only on this phone, in this browser. Share the 3D link to keep a copy.</p>`);
  $('sUnit').value=state.unit;$('sLang').value=db.lang;$('sCam').value=db.camera===false?'0':'1';$('sSnd').value=db.sound?'1':'0';$('sCam').onchange=e=>{db.camera=e.target.value==='1';save();};$('sSnd').onchange=e=>{db.sound=e.target.value==='1';save();};$('sName').onchange=e=>{renameClips(state.name,e.target.value.trim()||state.name).catch(()=>{});state.name=e.target.value.trim()||state.name;save();show(state);};$('sUnit').onchange=e=>{state.unit=e.target.value;save();show(state);};$('sLang').onchange=e=>{db.lang=e.target.value;save();};
  const go=i=>{save();db.cur=i;state=db.sites[i];past=[];lastBox='';$('said').textContent='';$('asnew').hidden=true;save();show(state);};
  $('sNew').onclick=()=>{db.sites.push(newState('Site '+(db.sites.length+1)));go(db.sites.length-1);openSites();$('sName').select();};$('sheet').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{go(+b.dataset.s);dlg.close();});}
$('sites').onclick=openSites;
show(state);save();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
