// What to ask about a drawn shape, and how his answer changes it. Uses the same words and units as site mode.
import {TYPES,PARTS,WALLS,FIX,partSum,apply,clone,create,findItem,itemName,missing,sections,layout,tokenize,fmt,newState} from '../site/parse.js?v=s13';
import {question,choose,answer} from '../site/advise.js?v=s13';
import {free,run} from './stretch.js?v=d5';
import {toWall,toRect,shapeName,touches,flush} from './shape.js?v=d5';
const room=s=>s.rooms[s.cur], act=(label,detail,re,fn)=>({label,detail,re,fn});
const done=(s,...c)=>({state:s,changes:c,notes:[],understood:true});
export const isKitchen=r=>/kitchen|pantry/i.test(r?.name||'');
const SAY={straight:'a straight line',L:'an L shape',U:'a U shape',T:'a T shape',island:'a piece in the middle',joined:'a joined shape'};
export const group=(r,it)=>it.grp?r.items.filter(x=>x.grp===it.grp):[it];
export function floor(text,name){ // "10 by 8", "kitchen 10 x 8 height 10"
  const t=apply(newState(name),text); const r=t.state.rooms[0]; if(!r||r.l==null||r.w==null) return null; if(/^Room \d/.test(r.name)&&name) r.name=name; t.state.target='room'; t.state.name=r.name; return t.state; }
export function addShapes(state,rects){
  const s=clone(state),r=room(s),g=rects.length>1?s.seq:0,made=[],shape=shapeName(rects,r.l,r.w), joined=isKitchen(r)?r.items.find(b=>b.type==='base'&&rects.some(q=>touches(q,toRect(b,r.l,r.w,24)))):null;
  for(const q of rects){ s.wall='back'; const it=create(s,'box'),p=toWall(q,r.l,r.w); Object.assign(it,{wall:p.wall,wallSet:true,x:p.x,w:p.w,d:q.line?null:p.d,off:p.off,grp:g,drawn:{w:1,...(q.line?{}:{d:1})}}); if(q.after!=null){ it.after=made[q.after].id; const n=['back','front'].includes(it.wall)?r.l:r.w; it.fit=!it.off&&(it.x<1||it.x+it.w>n-1)?1:0; } made.push(it); } // fit: drawn from the corner right up to the far wall
  if(made.length){ made[0].shape=shape; if(joined) made[0].join=joined.id; }
  if(made.length){ s.target=made[0].id; s.part=null; } return s; }
// keep corners closed and shared sizes equal after any change
export function relink(s,before){ const r=room(s); if(!r) return s;
  for(const it of r.items){ const o=before?.items.find(x=>x.id===it.id); if(o&&it.grp&&o.type===it.type) for(const x of group(r,it)) for(const k of ['d','h','lift','sk','ct']) if(it[k]!==o[k]&&x!==it&&!(k==='d'&&it.type==='base')) { x[k]=it[k]; if(x.drawn) x.drawn[k]=0; } }
  for(const it of r.items) if(it.fit){ const o=before?.items.find(x=>x.id===it.id),a=r.items.find(x=>x.id===it.after),oa=before?.items.find(x=>x.id===it.after); if(o&&o.w!==it.w) it.fit=0; else if(a&&oa&&(a.d??24)!==(oa.d??24)) it.w+=(oa.d??24)-(a.d??24); } // the first side got thinner or deeper: still reach the wall
  for(const it of r.items){ const o=before?.items.find(x=>x.id===it.id),len=['back','front'].includes(it.wall)?r.l:r.w; if(o&&o.x!=null&&it.x!=null&&o.w!==it.w&&!it.fit&&it.x===o.x&&o.x>1&&Math.abs(o.x+o.w-len)<1) it.x=len-it.w; } // it was touching the right corner: keep it there
  for(const it of r.items) if(it.parts?.some(p=>p.x!=null)){ it.parts=it.parts.filter(p=>p.x==null||p.x<len(it)-3); it.parts.forEach((p,i)=>{ const nx=it.parts[i+1]?.x??len(it); if(p.x!=null&&p.x+p.w>nx) p.w=nx-p.x; }); it.parts=it.parts.filter(p=>p.x==null||p.w>=3); }
  for(const it of r.items) if(it.fix) for(const y of it.fix){ const w=FIX[y.t].w/2; y.at=Math.max(Math.min(w,len(it)/2),Math.min(len(it)-w,y.at)); }
  for(const it of r.items) if(it.after!=null){ const a=r.items.find(x=>x.id===it.after); if(!a){ it.after=null; continue; } const d=a.d??24,len=['back','front'].includes(it.wall)?r.l:r.w; const right={back:'right',right:'front',front:'left',left:'back'}[it.wall]; if(a.wall===it.wall) continue; it.x=a.wall===right?len-d-it.w:d; }
  return s; }
const KIND={kitchen:[['Base unit (slab)','base',/slab|counter|platform|base|bottom|cook/],['Tall unit','tall',/tall|pantry/],['Fridge','fridge',/fridge|refrig/],['Top unit','top',/top unit|upper|overhead|wall unit/],['Open shelves','shelf',/shel|rack/],['Window','window',/window/],['Door','door',/door/],['Pillar','pillar',/pillar|column/]],
  other:[['Wardrobe','wardrobe',/wardrobe|cupboard/],['TV unit','tvunit',/tv|television/],['Bed','bed',/\bbed\b|cot/],['Dressing unit','dresser',/dress/],['Study table','study',/study|table|desk/],['Bay window seat','seat',/bay|seat|sitting/],['Shoe rack','shoe',/shoe/],['Pooja unit','pooja',/pooja|puja/],['Crockery unit','crockery',/crockery/],['Entrance panelling','entpanel',/panel/],['Window','window',/window/],['Door','door',/door/]]};
export const kinds=r=>/kitchen|utility|pantry/i.test(r.name)?[...KIND.kitchen,...KIND.other.filter(k=>!KIND.kitchen.some(q=>q[1]===k[1]))]:[...KIND.other,...KIND.kitchen.filter(k=>!KIND.other.some(q=>q[1]===k[1]))];
const setKind=(s,id,ty)=>{const n=clone(s),r=room(n),it=r.items.find(i=>i.id===id);for(const x of group(r,it)){x.type=ty;if(TYPES[ty].need&&!TYPES[ty].need.includes('d')&&x.drawn?.d) x.drawn.d=0;}n.target=id;return n;};
const name=(r,it)=>{const n=itemName(r,it).replace('Base unit','Kitchen slab');return it.grp?n.replace(/ \d+$/,''):n;}; // the parts of one L or U slab share a name
export function ask(s){
  const r=room(s),u=s.unit,f=v=>fmt(v,u); if(!r) return null; const it=findItem(s,s.target);
  if(!it) return {id:'draw'+r.items.length,kind:'pen',text:r.items.length?'Draw the next one with the pen.':'Take the pen and draw the slab on the floor.',say:r.items.length?'Draw the next one.':'Now draw the slab on the floor.',opts:[]};
  const G=group(r,it),n=name(r,it);
  if(it.join&&it.type==='box'){ const b=r.items.find(x=>x.id===it.join); if(b) return {id:it.id+'join',kind:'choice',pop:true,text:'Is this part of the same slab?',say:'Is this part of the same slab?',opts:[
    act('Yes, same slab','',/^(yes|same|ok|okay|part|join)|slab|base/,st=>{const c=clone(st),R=room(c),B=R.items.find(x=>x.id===b.id),g=B.grp||B.id,me=group(R,findItem(c,it.id));B.grp=g;const br=toRect(B,R.l,R.w,24);for(const x of me){const xr=toRect(x,R.l,R.w,24);if(touches(xr,br)){const p=toWall({...flush(xr,br),line:true},R.l,R.w);Object.assign(x,{wall:p.wall,x:p.x,w:p.w,off:p.off});if(x.wall!==B.wall)x.after=B.id;}x.type='base';x.grp=g;x.d=null;x.h=B.h;x.join=null;x.sk=B.sk;x.ct=B.ct;if(x.drawn)x.drawn.d=0;}
      const all=R.items.filter(x=>x.grp===g);all[0].shape=shapeName(all.map(x=>toRect(x,R.l,R.w,24)),R.l,R.w);return done(c,'Joined to the slab');}),
    act('No, something else','',/^no|else|different|other/,st=>{const c=clone(st);findItem(c,it.id).join=null;return done(c);})]}; }
  if(it.type==='box'&&!it.q?.kind) return {id:it.id+'kind',kind:'choice',pop:true,text:'You drew '+(SAY[it.shape]||'this')+'. What is this for?',say:'What is this for?',opts:[...kinds(r).slice(0,8).map(([l,ty,re])=>act(l,'',re,st=>done(setKind(st,it.id,ty),l)))]};
  const loose=G.filter(x=>x.drawn?.w), keep=(what,label)=>act(label,'as drawn',/^(yes|ok|okay|keep|correct|right|same|as drawn|fine)\b/,st=>{const c=clone(st);for(const x of group(room(c),findItem(c,it.id)))for(const k of what)if(x.drawn)x.drawn[k]=0;return done(c,n+': size kept as drawn');});
  if(loose.length){
    if(G.length===1) return {id:it.id+'size',kind:'sizes',text:n+': length, depth and height? You drew '+f(it.w)+(it.d!=null?' × '+f(it.d):' long')+'.',say:'Length, depth and height?',opts:[keep(['w','d'],'Keep '+f(it.w)+(it.d!=null?' × '+f(it.d):''))]};
    const x=loose[0]; return {id:x.id+'len',kind:'sizes',on:x.id,mark:{id:x.id},pop:true,text:'Length of this side? You drew '+f(x.w)+'.',say:'Length of this side?',opts:[act('Keep '+f(x.w),'as drawn',/^(yes|ok|okay|keep|correct|right|same|as drawn|fine)\b(?!.*\ball\b)/,st=>{const c=clone(st);findItem(c,x.id).drawn.w=0;return done(c,n+': '+f(x.w)+' kept');}),act('Keep all','as drawn',/all/,st=>{const c=clone(st);for(const y of group(room(c),findItem(c,it.id)))y.drawn={};return done(c,n+': sizes kept as drawn');})]}; }
  const m=G.find(x=>missing(r,x).length);
  const nd=G.length>1&&it.type==='base'&&G.every(x=>x.h!=null)&&G.find(x=>x.d==null);
  if(nd){ const set=(st,v,all)=>{const c=clone(st);for(const x of group(room(c),findItem(c,nd.id)))if(x.d==null&&(all||x.id===nd.id)){x.d=v;if(x.drawn)x.drawn.d=0;}c.target=nd.id;return done(c,'Depth on the '+(all?'other sides':WALLS[nd.wall].toLowerCase())+' '+f(v));},fresh=G.every(x=>x.d==null);
    return {id:nd.id+'depth',kind:'depth',on:nd.id,mark:{id:nd.id},pop:true,text:'Depth of this side?',say:'Depth of this side?',opts:[act(f(24),'',/^$/,st=>set(st,24)),act(f(18),'',/^$/,st=>set(st,18)),...(fresh?[act('All sides '+f(24),'',/^$/,st=>set(st,24,true))]:[])]}; }
  if(it.type==='base'&&!m){ const lead=G[0],k=lead.k||{},all=r.items.filter(x=>x.type==='base'), has=t=>all.find(x=>x.fix?.some(y=>y.t===t));
    for(const [t,key] of [['sink','basin'],['hob','stove']]){ const F=FIX[t],nm=F.label.toLowerCase(),at=has(t);
      if(k[key]||(at&&!G.includes(at))) continue; const flag=(st,v)=>{const c=clone(st),L=group(room(c),findItem(c,it.id))[0];L.k={...L.k,[key]:v};return c;};
      if(!at) return {id:lead.id+key,kind:'place',fix:t,on:it.id,pop:true,text:'Where does the '+nm+' come? Tap that place on the slab.',say:'Where does the '+nm+' come?',opts:[...[['Middle',/middle|cent(er|re)/,.5],['Left end',/left/,0],['Right end',/right/,1]].map(([l,re,p])=>act(l,'',re,st=>{const x=longest(st,it.id);return place(st,x.id,t,p*len(x));})),act('No '+nm,'',/^no\b|not here|skip/,st=>done(flag(st,1),'No '+nm+' here'))]};
      return {id:lead.id+key+'ok',kind:'place',fix:t,on:at.id,text:F.label+' placed'+gap(all)+'. Is it right? Drag it with your finger to move it.',say:F.label+' placed. Is it right?',opts:[act('OK','',/^(ok|okay|yes|right|correct|fine|good|next)\b/,st=>done(flag(st,1),F.label+' fixed')),act('Remove','',/remove|delete|^no\b/,st=>{const c=flag(st,1);for(const x of room(c).items)if(x.fix)x.fix=x.fix.filter(y=>y.t!==t);return done(c,F.label+' removed');})]}; }
    if(!k.units) return {id:lead.id+'basic',kind:'choice',text:'The kitchen basics are ready. What next?',say:'The kitchen basics are ready. What next?',opts:[act('Units below the slab','cutlery, basket, shutters',/below|under|unit|cutlery|yes/,st=>{const c=clone(st),L=group(room(c),findItem(c,it.id))[0];L.k={...L.k,units:1};c.target=L.id;return done(c);}),...more(r,it,G)]}; }
  if(['base','top'].includes(it.type)&&!m) return stretch(s,r,G,it)||{id:'next'+r.items.length+it.id,kind:'choice',text:(it.type==='top'?'Top units are':'Units below the slab are')+' ready. What next?',say:'Ready. What next?',opts:more(r,it,G)};
  let q=question({...s,target:(m||it).id,facing:undefined});
  if(q?.say) q={...q,say:q.say.replace(/base unit( \d+)?/i,'Slab')};
  if(q&&!q.id.startsWith('next')){ if(it.type==='base') q={...q,text:q.text.replace(/base unit/i,x=>x[0]==='B'?'Kitchen slab':'kitchen slab').replace('Base unit 1','Kitchen slab')}; if(m&&G.length>1) q={...q,text:q.text.replace(/ \d+(?= (height|depth))/,'')}; return {...q,on:(m||it).id}; }
  const opts=more(r,it,G);
  return {id:'next'+r.items.length+it.id,kind:'choice',text:n+' is ready. What next?',say:n+' is ready. What next?',opts}; }
// choices once a unit is complete
function more(r,it,G){
  const opts=[act('Draw another','',/draw|another|next|more/,st=>{const c=clone(st);c.target=null;return {...done(c),pen:true};})];
  if(it.type==='base'&&!r.items.some(x=>x.type==='top'&&G.some(b=>b.id===x.above))) opts.unshift(act('Top units above','same length',/top|upper|above|overhead|^yes\b/,st=>{const c=clone(st),R=room(c),g=c.seq,made=[];for(const b of G){c.wall=b.wall;const t=create(c,'top');Object.assign(t,{wall:b.wall,wallSet:true,x:b.x,w:b.w,above:b.id,grp:G.length>1?g:0,off:b.off||0});made.push([b,t]);}for(const [b,t] of made)if(b.after!=null)t.after=made.find(q=>q[0].id===b.after)?.[1].id??null;c.target=made[0][1].id;relink(c);return done(c,'Top units above the kitchen slab');}));
  if(['wardrobe','tall','crockery'].includes(it.type)&&!r.items.some(x=>x.on===it.id)) opts.unshift(act('Loft above','',/loft/,st=>{const c=clone(st);c.wall=it.wall;const t=create(c,'loft');t.on=it.id;t.wall=it.wall;return done(c,'Loft above');}));
  return opts; }
// ---------- one highlighted place at a time: "For this 3 feet, what should be placed?" ----------
const PICK={plain:['cutlery','basket','oil','thali','drawers','shutters','cylinder','dishwasher'],sink:['shutters','dishwasher','cylinder','open'],hob:['drawers','cutlery','basket','thali','shutters'],corner:['corner','blank','shutters'],up:['shutters','plate','open','oven'],uphob:['chimney','shutters','open']};
const NAME={corner:'Corner unit',blank:'Closed panel'},WHOLE=['shutters','corner','blank','open','chimney'];
function stretch(s,r,G,it){
  const f=v=>fmt(v,s.unit),up=it.type==='top';
  const e=G.find(x=>x.sel!=null&&x.parts[x.sel]); if(e){ const p=e.parts[e.sel],nm=(NAME[p.t]||PARTS[p.t].label),x=p.x??0; return {id:e.id+'sel'+e.sel,kind:'choice',on:e.id,pop:true,mark:{id:e.id,a:x,b:x+p.w},text:'This '+f(p.w)+' is '+nm.toLowerCase()+'. Change it?',say:'Change this?',opts:[act('Change','',/change|yes|remove|delete/,st=>{const c=clone(st),y=findItem(c,e.id);y.parts.splice(y.sel,1);y.sel=null;return done(c,nm+' removed');}),act('Keep','',/keep|no|ok/,st=>{const c=clone(st);findItem(c,e.id).sel=null;return done(c);})]}; }
  const w=G.find(x=>x.pend); if(w){ const p=w.pend,L=p.b-p.a,nm=(NAME[p.t]||PARTS[p.t].label); return {id:w.id+'w'+p.a+p.t,kind:'stretchw',on:w.id,pop:true,mark:{id:w.id,a:p.a,b:p.b},text:nm+': how much of this '+f(L)+'?',say:nm+', how wide?',opts:[act('Whole '+f(L),'',/whole|full|all|entire/,st=>lay(st,w.id,p,[{t:p.t,w:L}])),...[9,12,18,24,30,36].filter(v=>v<L-2).reverse().map(v=>act(f(v),'',/^$/,st=>lay(st,w.id,p,[{t:p.t,w:v}])))]}; }
  for(const x of G){ const z=free(r,x)[0]; if(!z) continue; const L=z.b-z.a,where={sink:up?'':'Below the wash basin, ',hob:up?'Above the stove, ':'Below the stove, ',corner:'In this corner, '}[z.zone]||'';
    const list=PICK[up?(z.zone==='hob'?'uphob':z.zone==='corner'?'corner':'up'):z.zone];
    return {id:x.id+'at'+z.a,kind:'stretch',on:x.id,z,pop:true,mark:{id:x.id,a:z.a,b:z.b},text:where?where+f(L)+': what should be placed?':'For this '+f(L)+', what should be placed?',say:where?where.replace(', ','')+', what should be placed?':'For this space, what should be placed?',
      opts:[...list.map(t=>act(NAME[t]||PARTS[t].label,'',/^$/,st=>WHOLE.includes(t)||L<13||z.zone!=='plain'?lay(st,x.id,z,[{t,w:L}]):(c=>{findItem(c,x.id).pend={t,a:z.a,b:z.b};return done(c);})(clone(st)))),act('All the rest shutters','',/rest|everything|all shutters/,st=>{const c=clone(st);for(const y of group(room(c),findItem(c,x.id)))for(const q of free(room(c),y))y.parts.push({t:q.zone==='corner'?'blank':'shutters',x:q.a,w:q.b-q.a,n:null});for(const y of room(c).items)if(y.parts)y.parts.sort((a,b)=>(a.x??0)-(b.x??0));return done(c,'Shutters in all the remaining places');})]}; }
  return null; }
// put sections side by side into a place; a bigger size may grow into free space beside it
function lay(s,id,z,list,right){ const c=clone(s),x=findItem(c,id),r=room(c),f=v=>fmt(v,s.unit); x.pend=null; const sum=list.reduce((a,p)=>a+(p.w??0),0),R=run(r,x,z); if(sum>R.b-R.a+.6) return {state:s,changes:[],notes:['Only '+f(R.b-R.a)+' is free here'],understood:false,why:'Only '+f(R.b-R.a)+' is free here. Say a smaller size.'};
  let a=sum>z.b-z.a?Math.max(R.a,Math.min(R.b-sum,z.zone==='plain'?z.a:(z.a+z.b-sum)/2)):right?z.b-sum:z.a; const named=[]; for(const p of list){ const g=p.w??Math.max(0,z.b-a); if(g<3) continue; x.parts.push({t:p.t,x:a,w:g,n:p.n??null}); a+=g; named.push((NAME[p.t]||PARTS[p.t].label)+' '+f(g)); }
  for(const q of free(r,x)) if(q.b-q.a<6&&q.a>=R.a-.1&&q.b<=R.b+.1){ x.parts.push({t:'blank',x:q.a,w:q.b-q.a,n:null}); named.push('filler '+f(q.b-q.a)); } // a gap too small for any unit
  x.parts.sort((p,q)=>(p.x??0)-(q.x??0)); c.target=id; c.part=null; return done(c,...named); }
export function tapSection(s,id,along){ const c=clone(s),x=findItem(c,id); if(!x?.parts?.length) return null; const i=x.parts.findIndex(p=>p.x!=null&&along>=p.x&&along<=p.x+p.w); if(i<0) return null; for(const y of room(c).items) y.sel=null; x.sel=i; x.pend=null; c.target=id; return c; }
export function alongAt(s,id,x,z){ const r=room(s),b=findItem(s,id),c=toRect(b,r.l,r.w,24); return {back:x-c.x0,left:c.z1-z,right:z-c.z0,front:c.x1-x}[b.wall]; }
const len=x=>x.w??partSum(x)??0, longest=(s,id)=>group(room(s),findItem(s,id)).reduce((a,b)=>len(b)>len(a)?b:a);
function gap(all){ for(const x of all){ const a=x.fix?.find(y=>y.t==='sink'),b=x.fix?.find(y=>y.t==='hob'); if(a&&b&&Math.abs(a.at-b.at)-(FIX.sink.w+FIX.hob.w)/2<18) return ', but it is close to the '+'other one: about 2 feet between them is better'; } return ''; }
export function place(s,id,t,at){ // stand a basin or stove on the slab; there is one of each
  const c=clone(s),x=findItem(c,id),F=FIX[t]; if(!x||x.type!=='base') return null; for(const y of room(c).items) if(y.fix) y.fix=y.fix.filter(z=>z.t!==t); const w=Math.min(F.w,len(x)); x.fix=[...(x.fix||[]),{t,at:Math.max(w/2,Math.min(len(x)-w/2,Math.round(at)))}]; c.target=id; return done(c,F.label+': centre '+fmt(x.fix.at(-1).at,s.unit)+' from left'); }
export function tapPlace(s,q,x,z,drag){ // a tap on the floor plan or the slab top, in room inches
  const r=room(s); let best=null; for(const b of r.items.filter(i=>i.type==='base')){ const c=toRect(b,r.l,r.w,24),dx=Math.max(c.x0-x,0,x-c.x1),dz=Math.max(c.z0-z,0,z-c.z1),d=Math.hypot(dx,dz); if(d<(drag?60:10)&&(!best||d<best.d)) best={d,b,c}; } if(!best) return null; const {b,c}=best;
  return place(s,b.id,q.fix,{back:x-c.x0,left:c.z1-z,right:z-c.z0,front:c.x1-x}[b.wall]); }
export function reply(s,q,text){ // spoken or typed
  if(q?.on&&/^(delete|remove)\b/i.test(text)&&findItem(s,q.on)?.pend){ const c=clone(s); findItem(c,q.on).pend=null; return done(c); }
  const r=room(s),before=clone(r); let t=text.toLowerCase().replace(/\b(?:kitchen )?(?:slab|platform|counter ?top|counter)\b(?! thick)/g,'base unit').replace(/\bmodular kitchen\b/g,'base unit');
  const low=t.trim(), tk=tokenize(t), sizes=tk.some(x=>['dim','num'].includes(x.k)); let st=clone(s); st.loose=null; let it=findItem(st,q?.on??st.target);
  if(!sizes&&q){ let i=-1; if(['choice','sizes','place'].includes(q.kind)){ const m=low.match(/^(?:option |number )?([1-9])$/); i=m?+m[1]-1:q.opts.findIndex(o=>o.re?.test(low)); } else i=answer(q,text); if(i>=0&&q.opts[i]) return pick(s,q,i); }
  if(['stretch','stretchw'].includes(q?.kind)&&!/basin.*(from|move)|stove.*(from|move)|undo|delete|remove|height|depth|\bdraw\b/.test(low)){
    const X=findItem(s,q.on),z=q.z||X.pend; if(/\b(rest|everything|remaining)\b.*shutter|all shutter/.test(low)&&!tk.some(x=>x.k==='part'&&x.v!=='shutters')&&q.kind==='stretch') return q.opts.at(-1).fn(s);
    const tmp=newState('t'); let u=apply(tmp,'kitchen').state; u=apply(u,'new '+(X.type==='top'?'top unit':'base unit')).state; Object.assign(u.rooms[0].items[0],{w:z.b-z.a,h:X.h||30,d:X.d||24}); u=apply(u,text.toLowerCase().replace(/corner unit|carousel/g,'corner').replace(/closed( panel)?|dead|blank/g,'open box')).state; let ps=u.rooms[0].items[0].parts.map(p=>({...p})); if(/closed|dead|blank/.test(low)) ps=ps.map(p=>p.t==='open'?{...p,t:'blank'}:p);
    const nums=tk.filter(x=>x.k==='dim'||x.k==='num').map(x=>x.k==='dim'?x.v:x.v>8?x.v:x.v*12); if(q.kind==='stretchw'&&!ps.length&&nums.length) return lay(s,q.on,z,[{t:z.t,w:nums[0]}],/right/.test(low)); if(q.kind==='stretchw'&&/whole|full|all|entire/.test(low)) return q.opts[0].fn(s);
    if(ps.length){ if(ps.length===1&&ps[0].w==null){ const i=q.opts.findIndex(o=>o.label===(NAME[ps[0].t]||PARTS[ps[0].t].label)); if(i>=0) return q.opts[i].fn(s); if(WHOLE.includes(ps[0].t)||z.zone!=='plain') return lay(s,q.on,z,[{...ps[0],w:z.b-z.a}]); const c=clone(s); findItem(c,q.on).pend={t:ps[0].t,a:z.a,b:z.b}; return done(c); }
      const last=ps.at(-1); if(ps.some(p=>p.w==null&&p!==last)) ps=ps.filter(p=>p.w!=null||p===last); return lay(s,q.on,z,ps,/right (side|end)/.test(low)); } }
  if(q?.kind==='depth'&&sizes&&!/height|length|basin|stove/.test(low)){ const c=tk.filter(x=>x.k==='dim'||x.k==='num').map(x=>x.k==='dim'?x.v:x.v>8?x.v:x.v*12),open=group(room(st),findItem(st,q.on)).filter(x=>x.d==null),all=c.length===1&&/both|all|same|every/.test(low); // "one side 2 feet, other side 18 inches"
    open.slice(0,all?9:c.length).forEach((x,i)=>{x.d=all?c[0]:c[i];if(x.drawn)x.drawn.d=0;}); st.target=q.on; return done(relink(st,before),...open.filter(x=>x.d!=null).map(x=>WALLS[x.wall]+' slab: depth '+fmt(x.d,s.unit))); }
  { const w=low.match(/\b(wash ?basin|basin)\b|\b(stove|hob|burner)\b/),v=tk.find(x=>x.k==='dim'||x.k==='num'),b=w&&room(st).items.find(x=>x.fix?.some(y=>y.t===(w[1]?'sink':'hob'))); if(b&&v&&/from|move|left|right/.test(low)){ const n=v.k==='dim'?v.v:v.v>20?v.v:v.v*12; return place(st,b.id,w[1]?'sink':'hob',/right/.test(low)?len(b)-n:n); } }
  if(q?.kind==='place'&&sizes&&!/depth|deep|height|length|change/.test(low)){ const v=tk.find(x=>x.k==='dim'||x.k==='num'),b=longest(st,q.on),n=v.k==='dim'?v.v:v.v>20?v.v:v.v*12; return place(st,b.id,q.fix,/right/.test(low)?len(b)-n:n); } // "5 feet from left"
  { const w=low.match(/\b(wash ?basin|basin|sink)\b|\b(stove|hob|burner)\b/); if(w&&it?.type==='base'&&!it.k?.units&&!['choice'].includes(q?.kind)&&!sizes&&/middle|left|right|cent/.test(low)){ const b=longest(st,it.id); return place(st,b.id,w[1]?'sink':'hob',/middle|cent/.test(low)?len(b)/2:/left/.test(low)?0:len(b)); } }
  if(it){ st.target=it.id;
    if(it.type==='box'&&!it.q?.kind){ const k=kinds(room(st)).find(([, ,re])=>re.test(text.toLowerCase()))?.[1]||tk.find(x=>x.k==='item'&&x.v!=='box')?.v; if(k){ st=setKind(st,it.id,k); it=findItem(st,it.id); if(!sizes) return done(st,TYPES[k].label); } }
    if(sizes){ // plain numbers in his order: length, depth, height
      const lab=tk.some(x=>x.k==='lab'),part=tk.some(x=>x.k==='part'||x.k==='noun'||x.k==='count'),item=tk.find(x=>x.k==='item'&&x.v!==it.type);
      if(!lab&&!part&&!item&&q?.kind==='sizes'){ const c=tk.filter(x=>x.k==='dim'||x.k==='num').map(x=>x.k==='dim'?x.v:x.v>20?x.v:x.v*12),o=['w','d','h']; c.slice(0,3).forEach((v,i)=>it[o[i]]=v); if(c.length){ it.fit=0; const ch=c.slice(0,3).map((v,i)=>name(room(st),it)+': '+['length','depth','height'][i]+' '+fmt(v,s.unit)); if(it.drawn) o.slice(0,c.length).forEach(k=>it.drawn[k]=0); return done(relink(st,before),...ch); } }
      t=t.replace(/\bbase unit\b|\bthis is (?:for )?(?:the )?/g,m=>m.startsWith('base')&&it.type==='base'?'':m.startsWith('this')?'':m); } }
  const res=apply(st,(tk.some(x=>x.k==='item'&&x.v===it?.type)&&!/change/.test(t)?'change ':'')+t); if(res.undo||!res.understood) return res;
  const N=findItem(res.state,it?.id); if(N&&/length|width|long|wide/.test(low)) N.fit=0; // a length he said is never stretched
  if(N?.drawn){ for(const k of ['w','d','h']) if(N[k]!==it[k]||new RegExp({w:'length|width|long|wide',d:'depth|deep',h:'height'}[k]).test(low)) N.drawn[k]=0; }
  res.state.target=res.state.target==='room'?s.target:res.state.target; relink(res.state,before); res.changes=res.changes.map(c=>c.replace('width','length')); return res; }
export function pick(s,q,i){ const o=q.opts[i]; if(!o) return null; const st=clone(s); if(q.on) st.target=q.on; const before=clone(room(st)),res=o.fn?o.fn(st):choose(st,q,i); if(res?.state) relink(res.state,before); return res; }

// The basin or stove under a finger, and the question to show when it is only tapped.
export function fixAt(s,x,z,slack=5){ const r=room(s); for(const b of r.items) for(const y of b.fix||[]){ const c=toRect(b,r.l,r.w,24),a={back:x-c.x0,left:c.z1-z,right:z-c.z0,front:c.x1-x}[b.wall]; if(Math.abs(a-y.at)<=FIX[y.t].w/2+slack&&x>c.x0-slack&&x<c.x1+slack&&z>c.z0-slack&&z<c.z1+slack) return {t:y.t,id:b.id,grab:{x,z}}; } return null; }
export function reopen(s,h){ const c=clone(s),b=findItem(c,h.id),L=group(room(c),b)[0]; L.k={...L.k,[h.t==='sink'?'basin':'stove']:0}; c.target=b.id; return c; }
export function sides(s,t){ const b=room(s).items.find(x=>x.fix?.some(y=>y.t===t)),y=b?.fix.find(q=>q.t===t),w=y&&FIX[t].w/2; return b?{left:Math.max(0,y.at-w),right:Math.max(0,len(b)-y.at-w)}:null; }
