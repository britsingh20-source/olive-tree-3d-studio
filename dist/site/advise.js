// The conversation: looks at what is known, asks one thing at a time and offers choices that fit the measured width.
// Bright's rule (2026-12-29): 2 doors = 3 ft, 4 doors = 6 ft, so DOOR = 18 in; offer something useful for the balance.
import {TYPES,PARTS,DOOR,autoCount,apply,clone,create,curRoom,findItem,itemName,missing,sections,layout,tokenize,fmt,prompt} from './parse.js?v=s104';
const words=v=>{const q=Math.round(v*2)/2,f=Math.floor(q/12),i=q-f*12;return [f&&f+(f>1?' feet':' foot'),i&&(i%1?(Math.floor(i)||'')+' and a half':i)+(i>1?' inches':' inch')].filter(Boolean).join(' ')||'0';};
const DIMW={w:'width',h:'height',d:'depth'};
const REST=[['dresser',18,48,/dress|mirror/],['worn',15,36,/cloth|worn|waste|laundry|used|use box/],['shelf',9,36,/shel|display|rack|open/],['study',30,72,/study|table|desk/]];

export function doorPlans(w){
  const out=[],c=autoCount(w),even=Math.floor(w/DOOR+.01)-Math.floor(w/DOOR+.01)%2;
  for(const n of [even,even-2]){const rest=w-n*DOOR;if(n>=2&&rest>=9&&rest<=72)out.push({n,rest});}
  out[w-even*DOOR<9?'unshift':'push']({n:c,rest:0});
  for(const n of [c-1,c+1]) if(n>0&&w/n>=15&&w/n<=22&&!out.some(p=>p.n===n&&!p.rest)&&out.length<4) out.push({n,rest:0});
  return out;
}
const act=(label,detail,re,fn)=>({label,detail,re,fn}), cmd=(label,text,detail='')=>({label,detail,cmd:text});
const edit=(s,id,fn)=>{const n=clone(s),r=curRoom(n),it=r.items.find(i=>i.id===id);const changes=fn(n,r,it);return {state:n,changes:[changes],notes:[],understood:true};};

export function question(s){
  const u=s.unit,f=v=>fmt(v,u),r=s.rooms[s.cur];
  if(!r) return {id:'room',kind:'cmd',text:'Which room are you in?',say:'Which room?',opts:['Bedroom','Kitchen','Hall','Master bedroom','Kids bedroom','Pooja room'].map(x=>cmd(x,x))};
  const it=findItem(s,s.target), size=(k,name,vals)=>({id:it.id+k,kind:'size',text:name+' '+DIMW[k]+'?',say:name+' '+DIMW[k]+'?',opts:vals.filter(([v])=>v>0).map(([v,d])=>({label:f(v),detail:d,set:[it.id,k,v]}))});
  if(it){
    const n=itemName(r,it),m=missing(r,it),q=it.q||{};
    const p=s.part?.id===it.id?it.parts[s.part.i]:null;
    if(p&&p.w==null&&p.t!=='shutters'){ const left=it.w!=null?sections(it,it.w).list[s.part.i].w:null, nm=PARTS[p.t].label;
      return {id:it.id+'p'+s.part.i,kind:'size',text:nm+' width?',say:nm+' width?',opts:[...[9,12,18,24,30,36].filter(v=>left==null||v<=left).map(v=>({label:f(v),detail:'',part:v})),...(left>0?[{label:'All the balance',detail:f(left),part:left}]:[])]}; }
    if(it.type==='box'&&!q.kind&&it.w!=null&&it.h!=null) return {id:it.id+'kind',kind:'choice',text:f(it.w)+' × '+f(it.h)+' placed. What is this unit?',say:'Placed. What is this unit?',opts:[
      ...[['TV unit','tvunit',/tv|television/],['Wardrobe','wardrobe',/wardrobe|cupboard/],['Open shelves','shelf',/shel|rack/],['Wall panel','panel',/panel/],['Dressing unit','dresser',/dress/],['Top unit','top',/top|loft|wall cabinet/],['Window','window',/window/]].map(([l,ty,re])=>act(l,'',re,st=>edit(st,it.id,(S,R,w)=>{w.type=ty;w.q={...w.q,kind:1};return l+': '+f(w.w)+' × '+f(w.h);}))),
      act('Just a unit','',/^(just|only|nothing|skip|no)\b/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,kind:1};return 'Kept as a unit';}))]};
    if(it.type==='wardrobe'&&it.w!=null&&it.doors==null&&!q.doors){
      const P=doorPlans(it.w);
      return {id:it.id+'doors',kind:'doors',text:n+' is '+f(it.w)+'. How many doors?',
        say:n+', '+words(it.w)+'. '+P.slice(0,3).map(p=>p.n+(p.n>1?' doors':' door')+(p.rest?', with '+words(p.rest)+' balance':', full width')).join('. Or ')+'?',
        opts:P.map(p=>({...act(p.n+(p.n>1?' doors':' door')+(p.rest?' · '+f(p.n*DOOR):' · full width'),p.rest?f(p.rest)+' balance for another unit':'each '+f(it.w/p.n),null,st=>edit(st,it.id,(S,R,w)=>{w.doors=p.n;w.planned=true;w.q={...w.q,doors:1};if(p.rest){w.space=w.w;w.w=p.n*DOOR;w.rest=p.rest;w.restSeq=S.seq;}return n+': '+p.n+' doors, '+f(w.w)+(p.rest?', balance '+f(p.rest):'');})),n:p.n,rest:p.rest}))}; }
    if(it.type==='wardrobe'&&it.rest&&!q.rest&&!r.items.some(x=>x.id>=it.restSeq&&x.wall===it.wall&&x.type!=='loft')){
      const L=REST.filter(([,a,b])=>it.rest>=a-.1&&it.rest<=b+.1), v=it.rest;
      return {id:it.id+'rest',kind:'choice',text:f(v)+' balance. What can we place there?',say:words(v)+' balance. '+L.slice(0,3).map(([t])=>TYPES[t].label).join(', or ')+'?',
        opts:[...L.map(([t,,,re])=>act(TYPES[t].label,f(v)+' wide',re,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,rest:1};S.wall=w.wall;const c=create(S,t);c.w=v;c.same=w.id;c.wall=w.wall;c.q={fromRest:1};if(t==='study'||t==='shelf')c.same=null;w.mate=c.id;S.target=w.id;return itemName(R,c)+': width '+f(v);}))),
          act('Keep it empty','',/empty|nothing|leave|^no\b|free|skip/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,rest:1};return 'Balance '+f(v)+' kept empty';}))]}; }
    const mate=it.mate&&r.items.find(x=>x.id===it.mate);
    if(it.type==='wardrobe'&&mate&&!q.side){ const mn=itemName(r,mate).toLowerCase();
      return {id:it.id+'side',kind:'choice',text:'Which side for the '+mn+'?',say:mn+', right side or left side?',opts:[['Right side',/right/,0],['Left side',/left/,1]].map(([l,re,left])=>act(l,'of the wardrobe',re,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,side:1};const m=R.items.find(x=>x.id===w.mate);
        if(left){R.items=R.items.filter(x=>x!==m);R.items.splice(R.items.indexOf(w),0,m);if(w.x!=null){m.x=w.x;w.x=null;w.beside=m.id;}}else{R.items=R.items.filter(x=>x!==m);R.items.splice(R.items.indexOf(w)+1,0,m);if(w.x!=null||w.beside!=null)m.beside=w.id;if(w.fr!=null){m.fr=w.fr;w.fr+=m.w;m.beside=null;}}
        return itemName(R,m)+' on the '+(left?'left':'right')+' of the wardrobe';})))}; }
    if(m.length){ const k=m[0],on=r.items.find(x=>x.id===it.on),top=on&&on.h!=null&&r.h!=null?r.h-(on.lift||0)-on.h:null;
      const V={wardrobe:{h:[[84,'usual'],[78,''],[96,''],...(r.h!=null?[[r.h,'up to the ceiling']]:[])],d:[[24,'usual'],[22,''],[21,'']]},loft:{h:[...(top>0?[[top,'up to the ceiling']]:[]),[24,''],[30,''],[36,'']],d:[...(on?.d!=null?[[on.d,'same as below']]:[]),[24,'']]},
        base:{h:[[34,''],[33,''],[36,'']],d:[[24,'usual'],[22,'']]},top:{h:[[24,''],[27,''],[30,'']],d:[[12,'usual'],[13,''],[14,'']]},tall:{h:[[84,''],[78,'']],d:[[24,'usual'],[18,'']]},pantry:{h:[[84,''],[78,''],[96,'']],d:[[24,''],[18,''],[12,'']]},boxunit:{h:[[84,''],[78,''],[96,'']],d:[[24,''],[18,''],[12,'']]},crockery:{h:[[84,''],[78,'']],d:[[16,''],[18,''],[24,'']]},fridge:{h:[[72,''],[78,''],[84,'']],d:[[30,''],[27,''],[24,'']]},seat:{h:[[18,'usual'],[16,''],[20,'']],d:[[18,''],[20,''],[24,'']]},dresser:{h:[[84,''],[72,'']],d:[[16,''],[18,''],[24,'']]},worn:{h:[[84,'']],d:[[24,''],[18,'']]},
        study:{h:[[30,'usual']],d:[[22,''],[24,''],[18,'']]},shelf:{h:[[84,''],[48,'']],d:[[10,''],[12,'']]},tvunit:{h:[[18,''],[15,''],[24,'']],d:[[16,''],[15,''],[18,'']]},panel:{h:[...(r.h!=null?[[r.h,'up to the ceiling']]:[]),[84,''],[96,'']]},entpanel:{h:[...(r.h!=null?[[r.h,'up to the ceiling']]:[]),[84,''],[96,'']]},shoe:{h:[[36,''],[42,'']],d:[[14,''],[12,'']]}}[it.type]?.[k]||[];
      const seen=new Set();return size(k,n,V.filter(([v])=>!seen.has(v)&&seen.add(v))); }
    if(it.type==='wardrobe'&&!q.loft&&!r.items.some(x=>x.on===it.id||(mate&&x.on===mate.id))){
      const mk=(both,cover)=>st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,loft:1};const m=both&&R.items.find(x=>x.id===w.mate),first=m&&R.items.indexOf(m)<R.items.indexOf(w)?m:w;const c=create(S,'loft');c.on=first.id;c.wall=w.wall;c.cover=cover;if(m){c.w=w.w+m.w;c.over=[w.id,m.id];}return itemName(R,c)+' above the wardrobe'+(m?' and '+itemName(R,m).toLowerCase():'')+(cover?', shutter covering only':', full box');});
      const both=mate&&['dresser','worn'].includes(mate.type);
      return {id:it.id+'loft',kind:'choice',text:'Loft above the '+n.toLowerCase()+'?',say:'Loft above? '+(both?'Over both, or only the wardrobe?':'Shutter covering, or full box?'),
        opts:[...(both?[act('Over both','shutter covering only',/both(?!.*box)|full width|entire/,mk(1,true)),act('Over both','full loft box',/both.*box/,mk(1,false))]:[]),act('Shutter covering',both?'over wardrobe only':'no box inside',/cover|shutter|^yes\b/,mk(0,true)),act('Full loft box',both?'over wardrobe only':'',/box|full/,mk(0,false)),act('No loft','',/^no\b|without|not need|skip|don't/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,loft:1};return 'No loft above the wardrobe';}))]}; }
    if(it.type==='tvunit'&&!q.panel&&!r.items.some(x=>['panel'].includes(x.type)&&x.wall===it.wall)) return {id:it.id+'tvp',kind:'choice',text:'Panel behind the TV?',say:'Panel behind the T V?',opts:[
      act('Same width as the TV unit',f(it.w),/yes|same|panel|need|want/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,panel:1};S.wall=w.wall;const c=create(S,'panel');c.w=w.w;c.on=w.id;return 'Wall panel behind the TV unit: width '+f(w.w);})),
      act('Wider panel','you say the width',/wide|big|full/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,panel:1};S.wall=w.wall;const c=create(S,'panel');c.on=w.id;return 'Wall panel behind the TV unit';})),
      act('No panel','',/^no\b|without|skip|not need/,st=>edit(st,it.id,(S,R,w)=>{w.q={...w.q,panel:1};return 'No panel behind the TV';}))]};
    if(['base','top'].includes(it.type)&&it.w!=null){ const S=sections(it,it.w),L=S.left; if(L>.13||!it.parts.length&&it.doors==null){
      const have=new Set(it.parts.map(p=>p.t)),list=it.type==='base'?['cutlery','basket','oil','thali','sink','hob','cylinder','corner','drawers']:['chimney','plate','oven','open'];
      return {id:it.id+'left'+it.parts.length,kind:'part',text:f(it.parts.length?L:it.w)+(it.parts.length?' balance. What comes next?':' '+n.toLowerCase()+'. What comes first, from the left?'),say:it.parts.length?words(L)+' balance. What comes next?':'What comes first, from the left?',opts:[...list.filter(t=>!have.has(t)).slice(0,6).map(t=>({label:PARTS[t].label,detail:'',add:t})),{label:'Only shutters',detail:'in the balance',add:'shutters'}]}; } }
  }
  // nothing pending on this item: offer the next one
  if(s.target!=='room'||r.l!=null){
    const lay=layout(r),g=lay.items.filter(x=>x.it.wall===s.wall&&!(x.y>60)),len=['back','front'].includes(s.wall)?r.l:r.w,free=len!=null?len-Math.max(0,...g.map(x=>x.a+x.w)):null,wn={back:'back wall',left:'left wall',right:'right wall',front:'entrance wall'}[s.wall];
    const K=/kitchen|utility/i.test(r.name),H=/hall|living|foyer/i.test(r.name),list=K?['Base unit','Top unit','Tall unit','Fridge','Window']:H?['TV unit','Wall panel','Crockery unit','Shoe rack','Pooja unit','Entrance panelling','Window']:['Wardrobe','TV unit','Dressing unit','Entrance panelling','Bay window seat','Study table','Bed','Window'];
    return {id:'next'+r.items.length+s.wall,kind:'cmd',text:(free>6?'Free on the '+wn+': '+f(free)+'. ':s.facing?wn[0].toUpperCase()+wn.slice(1)+'. ':'')+'What is next?',say:free>6?words(free)+' free. What is next?':'What is next?',opts:list.map(x=>cmd(x,'new '+x.toLowerCase()))};
  }
  return {id:'size'+r.name+(r.l==null?'l':r.w==null?'w':'h'),kind:'text',text:prompt(s),say:'',opts:[]};
}
const open=(r,i)=>{ if(missing(r,i).length) return true; const q=i.q||{}; if(i.type==='wardrobe') return (i.doors==null&&!q.doors)||(i.mate!=null&&!q.side); return ['base','top'].includes(i.type)&&i.w!=null&&i.parts.length>0&&sections(i,i.w).left>.13; };
// When the current item is complete, go back to any item still waiting for an answer.
export function settle(s){ const r=s.rooms[s.cur]; if(!r||s.target==='room'&&r.l==null) return s; const q=question(s); if(!q.id.startsWith('next')) return s; const o=r.items.find(i=>open(r,i)); if(!o) return s; const n=clone(s); n.target=o.id; n.part=null; return n; }

export function choose(s,q,i){
  const o=q.opts[i]; if(!o) return null;
  if(o.fn) return o.fn(s);
  if(o.cmd) return apply(s,o.cmd);
  if(o.set){ const [id,k,v]=o.set; return edit(s,id,(S,R,it)=>{it[k]=v;S.target=id;return itemName(R,it)+': '+DIMW[k]+' '+fmt(v,s.unit);}); }
  if(o.part!=null) return edit(s,s.target,(S,R,it)=>{const p=it.parts[S.part.i];p.w=o.part;return itemName(R,it)+': '+PARTS[p.t].label.toLowerCase()+' '+fmt(p.w,s.unit);});
  if(o.add){ const id=+q.id.match(/^\d+/)[0]; return edit(s,id,(S,R,it)=>{it.parts.push({t:o.add,w:null,n:null});S.target=id;S.part={id,i:it.parts.length-1};return itemName(R,it)+': '+PARTS[o.add].label.toLowerCase();}); }
  return null;
}
// Spoken answer -> option number, or -1 to treat the words as a normal measurement.
const N={one:1,first:1,two:2,second:2,three:3,third:3,four:4,fourth:4,five:5,fifth:5,six:6,sixth:6,to:2,for:4};
export function answer(q,text){
  if(!q?.opts.length) return -1; const t=' '+text.toLowerCase().replace(/[^\p{L}\p{N}\p{M} .]/gu,' ').replace(/\s+/g,' ').trim(), x=t.trim();
  const om=x.match(/^(?:the )?(?:option|number|choice) (\w+)$|^(?:the )?(first|second|third|fourth|fifth) (?:one|option)$/); if(om){const w=om[1]||om[2],n=N[w]||+w;return n>=1&&n<=q.opts.length?n-1:-1;}
  const tk=tokenize(text);
  if(q.kind==='doors'){ if(/loft|height|depth|delete|undo|change/.test(x)) return -1; const bare=x.match(/^(\w+)(?: only| please)?$/), k=tk.findIndex((a,i)=>a.k==='num'&&(tk[i+1]?.k==='noun'&&tk[i+1].v==='doors'||tk[i+1]?.k==='item'&&tk[i+1].v==='door')), n=k>=0?tk[k].v:bare?(N[bare[1]]||+bare[1]):0;
    if(!n) return /full/.test(x)?q.opts.findIndex(o=>!o.rest):-1; const full=/full|entire|whole/.test(x); let i=q.opts.findIndex(o=>o.n===n&&(full?!o.rest:o.rest)); if(i<0) i=q.opts.findIndex(o=>o.n===n); return i; }
  if(q.kind==='choice'){ if(tk.some(a=>['dim','num'].includes(a.k))&&!/^(one|two|three|four|five|[1-5])$/.test(x)&&!/one (time |)use|waste|cloth/.test(x)) return -1; const n=N[x]||(/^[1-9]$/.test(x)?+x:0); if(n&&n<=q.opts.length) return n-1; return q.opts.findIndex(o=>o.re?.test(x)); }
  return -1;
}
