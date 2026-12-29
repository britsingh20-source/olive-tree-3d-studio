// What to ask about a drawn shape, and how his answer changes it. Uses the same words and units as site mode.
import {TYPES,PARTS,WALLS,apply,clone,create,findItem,itemName,missing,sections,layout,tokenize,fmt,newState} from '../site/parse.js?v=s11';
import {question,choose,answer} from '../site/advise.js?v=s11';
import {toWall} from './shape.js?v=d1';
const room=s=>s.rooms[s.cur], act=(label,detail,re,fn)=>({label,detail,re,fn});
const done=(s,...c)=>({state:s,changes:c,notes:[],understood:true});
export const group=(r,it)=>it.grp?r.items.filter(x=>x.grp===it.grp):[it];
export function floor(text,name){ // "10 by 8", "kitchen 10 x 8 height 10"
  const t=apply(newState(name),text); const r=t.state.rooms[0]; if(!r||r.l==null||r.w==null) return null; if(/^Room \d/.test(r.name)&&name) r.name=name; t.state.target='room'; t.state.name=r.name; return t.state; }
export function addShapes(state,rects){
  const s=clone(state),r=room(s),g=rects.length>1?s.seq:0,made=[];
  for(const q of rects){ s.wall='back'; const it=create(s,'box'),p=toWall(q,r.l,r.w); Object.assign(it,{wall:p.wall,wallSet:true,x:p.x,w:p.w,d:q.line?null:p.d,off:p.off,grp:g,drawn:{w:1,...(q.line?{}:{d:1})}}); if(q.after!=null) it.after=made[q.after].id; made.push(it); }
  if(made.length){ s.target=made[0].id; s.part=null; } return s; }
// keep corners closed and shared sizes equal after any change
export function relink(s,before){ const r=room(s); if(!r) return s;
  for(const it of r.items){ const o=before?.items.find(x=>x.id===it.id); if(o&&it.grp&&o.type===it.type) for(const x of group(r,it)) for(const k of ['d','h','lift','sk','ct']) if(it[k]!==o[k]&&x!==it) { x[k]=it[k]; if(x.drawn) delete x.drawn[k]; } }
  for(const it of r.items){ const o=before?.items.find(x=>x.id===it.id),len=['back','front'].includes(it.wall)?r.l:r.w; if(o&&o.x!=null&&it.x!=null&&o.w!==it.w&&it.x===o.x&&o.x>1&&Math.abs(o.x+o.w-len)<1) it.x=len-it.w; } // it was touching the right corner: keep it there
  for(const it of r.items) if(it.after!=null){ const a=r.items.find(x=>x.id===it.after); if(!a){ it.after=null; continue; } const d=a.d??24,len=['back','front'].includes(it.wall)?r.l:r.w; const right={back:'right',right:'front',front:'left',left:'back'}[it.wall]; if(a.wall===it.wall) continue; it.x=a.wall===right?len-d-it.w:d; }
  return s; }
const KIND={kitchen:[['Kitchen slab','base',/slab|counter|platform|base|bottom|cook/],['Tall unit','tall',/tall|pantry/],['Fridge','fridge',/fridge|refrig/],['Top unit','top',/top unit|upper|overhead|wall unit/],['Open shelves','shelf',/shel|rack/],['Window','window',/window/],['Door','door',/door/],['Pillar','pillar',/pillar|column/]],
  other:[['Wardrobe','wardrobe',/wardrobe|cupboard/],['TV unit','tvunit',/tv|television/],['Bed','bed',/\bbed\b|cot/],['Dressing unit','dresser',/dress/],['Study table','study',/study|table|desk/],['Bay window seat','seat',/bay|seat|sitting/],['Shoe rack','shoe',/shoe/],['Pooja unit','pooja',/pooja|puja/],['Crockery unit','crockery',/crockery/],['Entrance panelling','entpanel',/panel/],['Window','window',/window/],['Door','door',/door/]]};
export const kinds=r=>/kitchen|utility|pantry/i.test(r.name)?[...KIND.kitchen,...KIND.other.filter(k=>!KIND.kitchen.some(q=>q[1]===k[1]))]:[...KIND.other,...KIND.kitchen.filter(k=>!KIND.other.some(q=>q[1]===k[1]))];
const setKind=(s,id,ty)=>{const n=clone(s),r=room(n),it=r.items.find(i=>i.id===id);for(const x of group(r,it)){x.type=ty;if(TYPES[ty].need&&!TYPES[ty].need.includes('d')&&x.drawn?.d) x.drawn.d=0;}n.target=id;return n;};
const name=(r,it)=>{const n=itemName(r,it).replace('Base unit','Kitchen slab');return it.grp?n.replace(/ \d+$/,''):n;}; // the parts of one L or U slab share a name
export function ask(s){
  const r=room(s),u=s.unit,f=v=>fmt(v,u); if(!r) return null; const it=findItem(s,s.target);
  if(!it) return {id:'draw'+r.items.length,kind:'pen',text:r.items.length?'Draw the next one with the pen.':'Take the pen and draw the slab on the floor.',say:r.items.length?'Draw the next one.':'Now draw the slab on the floor.',opts:[]};
  const G=group(r,it),n=name(r,it);
  if(it.type==='box'&&!it.q?.kind) return {id:it.id+'kind',kind:'choice',text:'What is this for?',say:'What is this for?',opts:[...kinds(r).slice(0,8).map(([l,ty,re])=>act(l,'',re,st=>done(setKind(st,it.id,ty),l)))]};
  const loose=G.filter(x=>x.drawn?.w), keep=(what,label)=>act(label,'as drawn',/^(yes|ok|okay|keep|correct|right|same|as drawn|fine)\b/,st=>{const c=clone(st);for(const x of group(room(c),findItem(c,it.id)))for(const k of what)if(x.drawn)x.drawn[k]=0;return done(c,n+': size kept as drawn');});
  if(loose.length){
    if(G.length===1) return {id:it.id+'size',kind:'sizes',text:n+': length, depth and height? You drew '+f(it.w)+(it.d!=null?' × '+f(it.d):' long')+'.',say:'Length, depth and height?',opts:[keep(['w','d'],'Keep '+f(it.w)+(it.d!=null?' × '+f(it.d):''))]};
    const x=loose[0]; return {id:x.id+'len',kind:'sizes',on:x.id,text:n+' length on the '+WALLS[x.wall].toLowerCase()+'? You drew '+f(x.w)+'.',say:'Length on the '+WALLS[x.wall].toLowerCase()+'?',opts:[act('Keep '+f(x.w),'as drawn',/^(yes|ok|okay|keep|correct|right|same|as drawn|fine)\b(?!.*\ball\b)/,st=>{const c=clone(st);findItem(c,x.id).drawn.w=0;return done(c,n+': '+f(x.w)+' kept');}),act('Keep all','as drawn',/all/,st=>{const c=clone(st);for(const y of group(room(c),findItem(c,it.id)))y.drawn={};return done(c,n+': sizes kept as drawn');})]}; }
  const m=G.find(x=>missing(r,x).length); let q=question({...s,target:(m||it).id,facing:undefined});
  if(q&&!q.id.startsWith('next')){ if(it.type==='base') q={...q,text:q.text.replace(/base unit/i,x=>x[0]==='B'?'Kitchen slab':'kitchen slab').replace('Base unit 1','Kitchen slab')}; if(m&&G.length>1) q.text=q.text.replace(/ \d+(?= (height|depth))/,''); if(q.kind==='part'&&it.grp) q={...q,text:WALLS[it.wall]+': '+q.text.replace(/slab \d+/,'slab')}; return {...q,on:(m||it).id}; }
  const o=G.find(x=>x!==it&&['base','top'].includes(x.type)&&x.parts.length===0&&!x.q?.plain); if(o&&it.parts?.length){ const q2=question({...s,target:o.id,part:null}); if(q2&&!q2.id.startsWith('next')) return {...q2,on:o.id,text:WALLS[o.wall]+': '+q2.text.replace(/base unit( \d+)?/i,'kitchen slab'),opts:[...q2.opts,act('Plain shutters','',/plain|skip/,st=>{const c=clone(st);findItem(c,o.id).q={plain:1};return done(c,'Plain shutters');})]}; }
  const opts=[act('Draw another','',/draw|another|next|more/,st=>{const c=clone(st);c.target=null;return {...done(c),pen:true};})];
  if(it.type==='base'&&!r.items.some(x=>x.type==='top'&&G.some(b=>b.id===x.above))) opts.unshift(act('Top units above','same length',/top|upper|above|overhead|^yes\b/,st=>{const c=clone(st),R=room(c),g=c.seq,made=[];for(const b of G){c.wall=b.wall;const t=create(c,'top');Object.assign(t,{wall:b.wall,wallSet:true,x:b.x,w:b.w,above:b.id,grp:G.length>1?g:0,off:b.off||0});made.push([b,t]);}for(const [b,t] of made)if(b.after!=null)t.after=made.find(q=>q[0].id===b.after)?.[1].id??null;c.target=made[0][1].id;relink(c);return done(c,'Top units above the kitchen slab');}));
  if(['wardrobe','tall','crockery'].includes(it.type)&&!r.items.some(x=>x.on===it.id)) opts.unshift(act('Loft above','',/loft/,st=>{const c=clone(st);c.wall=it.wall;const t=create(c,'loft');t.on=it.id;t.wall=it.wall;return done(c,'Loft above');}));
  return {id:'next'+r.items.length+it.id,kind:'choice',text:n+' is ready. What next?',say:n+' is ready. What next?',opts}; }
export function reply(s,q,text){ // spoken or typed
  const r=room(s),before=clone(r); let t=text.toLowerCase().replace(/\b(?:kitchen )?(?:slab|platform|counter ?top|counter)\b(?! thick)/g,'base unit').replace(/\bmodular kitchen\b/g,'base unit');
  const low=t.trim(), tk=tokenize(t), sizes=tk.some(x=>['dim','num'].includes(x.k)); let st=clone(s); st.loose=null; let it=findItem(st,q?.on??st.target);
  if(!sizes&&q){ let i=-1; if(['choice','sizes'].includes(q.kind)){ const m=low.match(/^(?:option |number )?([1-9])$/); i=m?+m[1]-1:q.opts.findIndex(o=>o.re?.test(low)); } else i=answer(q,text); if(i>=0&&q.opts[i]) return pick(s,q,i); }
  if(it){ st.target=it.id;
    if(it.type==='box'&&!it.q?.kind){ const k=kinds(room(st)).find(([, ,re])=>re.test(text.toLowerCase()))?.[1]||tk.find(x=>x.k==='item'&&x.v!=='box')?.v; if(k){ st=setKind(st,it.id,k); it=findItem(st,it.id); if(!sizes) return done(st,TYPES[k].label); } }
    if(sizes){ // plain numbers in his order: length, depth, height
      const lab=tk.some(x=>x.k==='lab'),part=tk.some(x=>x.k==='part'||x.k==='noun'||x.k==='count'),item=tk.find(x=>x.k==='item'&&x.v!==it.type);
      if(!lab&&!part&&!item&&q?.kind==='sizes'){ const c=tk.filter(x=>x.k==='dim'||x.k==='num').map(x=>x.k==='dim'?x.v:x.v>20?x.v:x.v*12),o=['w','d','h']; c.slice(0,3).forEach((v,i)=>it[o[i]]=v); if(c.length){ const ch=c.slice(0,3).map((v,i)=>name(room(st),it)+': '+['length','depth','height'][i]+' '+fmt(v,s.unit)); if(it.drawn) o.slice(0,c.length).forEach(k=>it.drawn[k]=0); return done(relink(st,before),...ch); } }
      t=t.replace(/\bbase unit\b|\bthis is (?:for )?(?:the )?/g,m=>m.startsWith('base')&&it.type==='base'?'':m.startsWith('this')?'':m); } }
  const res=apply(st,(tk.some(x=>x.k==='item'&&x.v===it?.type)&&!/change/.test(t)?'change ':'')+t); if(res.undo||!res.understood) return res;
  const N=findItem(res.state,it?.id); if(N?.drawn){ for(const k of ['w','d','h']) if(N[k]!==it[k]||new RegExp({w:'length|width|long|wide',d:'depth|deep',h:'height'}[k]).test(low)) N.drawn[k]=0; }
  res.state.target=res.state.target==='room'?s.target:res.state.target; relink(res.state,before); res.changes=res.changes.map(c=>c.replace('width','length')); return res; }
export function pick(s,q,i){ const o=q.opts[i]; if(!o) return null; const st=clone(s); if(q.on) st.target=q.on; const before=clone(room(st)),res=o.fn?o.fn(st):choose(st,q,i); if(res?.state) relink(res.state,before); return res; }
