// Site mode: spoken or typed measurements -> room state. No DOM or three.js here, so check-site.mjs can test it.
// All lengths are stored in inches. null always means "not measured".

// w/h/d/lift below are only placeholders so an unmeasured item can still be drawn; the UI marks them as not measured.
export const TYPES = {
  wardrobe:{label:'Wardrobe',need:'whd',w:72,h:84,d:24,sq:1},
  loft:{label:'Loft',need:'whd',order:'hdw',w:72,h:24,d:24,lift:84,sq:1},
  tall:{label:'Tall unit',need:'whd',w:24,h:84,d:24,sq:1},
  base:{label:'Base unit',need:'whd',w:96,h:34,d:24,sq:1},
  top:{label:'Top unit',need:'whd',w:96,h:24,d:12,lift:57,sq:1},
  tvunit:{label:'TV unit',need:'whd',w:72,h:18,d:16,sq:1},
  panel:{label:'Wall panel',need:'wh',w:96,h:96,d:1.5,sq:1},
  crockery:{label:'Crockery unit',need:'whd',w:48,h:84,d:16,sq:1},
  shoe:{label:'Shoe rack',need:'whd',w:36,h:36,d:14,sq:1},
  pooja:{label:'Pooja unit',need:'whd',w:36,h:84,d:18,sq:1},
  study:{label:'Study table',need:'whd',w:48,h:30,d:22,sq:1},
  dresser:{label:'Dressing unit',need:'whd',w:30,h:72,d:16,sq:1},
  shelf:{label:'Open shelves',need:'whd',w:36,h:36,d:10,lift:48,sq:1},
  seat:{label:'Window seat',need:'whd',w:60,h:18,d:20,sq:1},
  bed:{label:'Bed',need:'whd',w:60,h:18,d:78},
  mirror:{label:'Mirror',need:'wh',w:24,h:36,d:1,lift:42},
  window:{label:'Window',need:'wh',w:48,h:48,d:2,lift:36,open:1},
  door:{label:'Door opening',need:'wh',w:36,h:84,d:2,open:1},
  pillar:{label:'Pillar',need:'wd',w:12,h:108,d:12,full:1},
  beam:{label:'Beam',need:'whd',w:120,h:12,d:9,lift:96},
  switch:{label:'Switch board',need:'',w:8,h:4,d:1,lift:48,point:1},
  ac:{label:'AC point',need:'',w:36,h:12,d:9,lift:84,point:1},
  box:{label:'Unit',need:'whd',w:36,h:36,d:18,sq:1},
};
export const WALLS = {back:'Back wall',left:'Left wall',right:'Right wall',front:'Entrance wall'};
const DIM = {w:'width',h:'height',d:'depth'};

const PH = {};
const add = (k,v,list) => list.split('|').forEach(p => { PH[p] = {k,v}; });
add('item','wardrobe','wardrobe|wardrobes|ward robe|wardrop|wardrope|wardroom|war drobe|cupboard|cup board|almirah|almira|bero|beero|வார்ட்ரோப்|வாட்ரோப்|அலமாரி|பீரோ|கப்போர்ட்');
add('item','loft','loft|lofts|lost|loft area|lofted|லாஃப்ட்|லாப்ட்|லாஃப்ட்|லோஃப்ட்');
add('item','tall','tall unit|tall|pantry|pantry unit|tall pantry');
add('item','base','base unit|base|bottom unit|base cabinet|base box|bottom box|counter|counter top|countertop|lower unit');
add('item','top','top unit|upper unit|wall unit|wall cabinet|top box|upper box|upper cabinet|overhead|overhead unit|top cabinet');
add('item','tvunit','tv unit|tv cabinet|tv box|tv|t v unit|television unit|டிவி யூனிட்');
add('item','panel','tv panel|panel|paneling|panelling|wall panel|tv paneling|tv panelling|wall paneling|wall panelling|back panel');
add('item','crockery','crockery unit|crockery|display unit');
add('item','shoe','shoe rack|shoe|shoe unit|shoe stand|shoerack');
add('item','pooja','pooja unit|pooja|puja|puja unit|pooja cabinet|mandir|பூஜை');
add('item','study','study table|study unit|study|table|office table|work table');
add('item','dresser','dressing unit|dressing table|dresser|dressing');
add('item','shelf','open shelves|open shelf|open rack|wall shelf|rack');
add('item','seat','window seat|bay window|bay seat|bay window seat|seating|seat');
add('item','bed','bed|cot|கட்டில்');
add('item','mirror','mirror|கண்ணாடி');
add('item','window','window|windows|jannal|ஜன்னல்');
add('item','door','door opening|entrance door|main door|room door|door frame|door');
add('item','pillar','pillar|column|thoon');
add('item','beam','beam|beem');
add('item','switch','switch board|switchboard|switch box|switch|socket|plug point|plug|electrical point');
add('item','ac','ac|ac point|ac unit|a c|air conditioner');
add('item','box','unit|box|cabinet|storage|storage unit');
add('noun','doors','doors|shutter|shutters|door shutter|door shutters|கதவு|கதவுகள்|kadhavu|kathavu');
add('noun','drawers','drawer|drawers|drawer box|draws|draw|டிராயர்');
add('noun','shelves','shelf|shelves|selves|racks|partitions|ஷெல்ஃப்');
add('room','Hall','hall|living|living room|living area|drawing room|ஹால்');
add('room','Kitchen','kitchen|கிச்சன்|சமையலறை');
add('room','Master bedroom','master bedroom|master bed room|md room|மாஸ்டர் பெட்ரூம்');
add('room','Kids bedroom','kids bedroom|kids room|children bedroom|children room|kids bed room');
add('room','Guest bedroom','guest bedroom|guest room|guest bed room');
add('room','Bedroom','bedroom|bed room|பெட்ரூம்');
add('room','Dining','dining|dining room|dining area|dining hall');
add('room','Pooja room','pooja room|puja room|prayer room');
add('room','Study room','study room');
add('room','Foyer','foyer|entrance area|lobby');
add('room','Balcony','balcony|sit out|sitout');
add('room','Utility','utility|utility room|utility area');
add('room','Bathroom','bathroom|toilet|bath room|vanity area');
add('room','Office','office|cabin');
add('roomsize',0,'room|room size|this room|அறை|ரூம்');
add('roomh',0,'ceiling height|roof height|room height|ceiling|floor to ceiling|roof');
add('lab','w','width|wide|widths|agalam|ahalam|akalam|breadth|அகலம்');
add('lab','w','length|long|neelam|nilam|lenth|நீளம்');
add('lab','h','height|high|hight|heights|uyaram|uyram|hite|உயரம்');
add('lab','d','depth|deep|debt|death|depths|aazham|aalam|azham|thickness|ஆழம்');
add('lab','x','from left|from the left|from left wall|from left side|from the left side|from left corner|from the left corner|left gap|left offset|from left end|left side gap');
add('lab','fr','from right|from the right|from right wall|from right side|from the right side|from right corner|from the right corner|right gap|right offset|from right end|right side gap');
add('lab','lift','from floor|from the floor|from ground|from the ground|from floor level|above floor|above the floor|from bottom|sill height|sill|sill level|bottom gap|floor gap|above ground|tharayil irundhu');
add('wall','back','back wall|center wall|centre wall|middle wall|straight wall|opposite wall|main wall|back side|long wall');
add('wall','left','left wall|left side|left side wall|left hand side|left|idadhu pakkam');
add('wall','right','right wall|right side|right side wall|right hand side|right|valadhu pakkam');
add('wall','front','entrance wall|front wall|door wall|door side|entry wall');
add('ref','above','above|on top of|on top|over|top of|mela');
add('ref','beside','next to|beside|besides|near|adjacent to|side of|after|pakkathula|pakkathil');
add('same',0,'same|same as');
add('new',0,'new|another|one more|next|add|add new|second|extra|innoru|innonnu|புது');
add('edit',0,'change|make|set|correct|correction|update|modify|edit|maathu|mathu|மாத்து');
add('undo',0,'undo|go back|cancel|cancel that|wrong|mistake|thappu|தப்பு');
add('del',0,'delete|remove|erase|eduthudu|நீக்கு');
add('by',0,'by|into|x|*|cross|bye|buy|பை');
add('ft',0,'feet|foot|ft|fit|feets|feat|adi|foots|fts|அடி|ஃபீட்|பீட்');
add('in',0,'inch|inches|ins|inchs|inc|anguilam|இன்ச்|அங்குலம்');
add('mm',0,'mm|millimeter|millimeters|millimetre|millimetres|mil');
add('cm',0,'cm|centimeter|centimeters|centimetre|centimetres');
add('m',0,'meter|meters|metre|metres|mtr');
add('half',0,'half|arai|அரை');
add('quarter',0,'quarter|kaal|கால்');
add('and',0,'and|&');
add('point',0,'point');
add('sep',0,',|then|appuram|aprom|அப்புறம்');
const MAXP = 5;

const NUM = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,
 onnu:1,rendu:2,randu:2,moonu:3,munu:3,naalu:4,nalu:4,anju:5,aaru:6,aru:6,ezhu:7,yelu:7,ezlu:7,ettu:8,ombadhu:9,onbadhu:9,pathu:10,patthu:10,
 onnara:1.5,rendara:2.5,moonara:3.5,naalara:4.5,anjara:5.5,aarara:6.5,ezhara:7.5,yelara:7.5,ettara:8.5,
 'ஒன்று':1,'ஒன்னு':1,'ஒரு':1,'இரண்டு':2,'ரெண்டு':2,'மூன்று':3,'மூணு':3,'நான்கு':4,'நாலு':4,'ஐந்து':5,'அஞ்சு':5,'ஆறு':6,'ஏழு':7,'எட்டு':8,'ஒன்பது':9,'பத்து':10,'பதினொன்று':11,'பன்னிரண்டு':12,
 'ஒன்றரை':1.5,'இரண்டரை':2.5,'ரெண்டரை':2.5,'மூன்றரை':3.5,'நாலரை':4.5,'ஐந்தரை':5.5,'ஆறரை':6.5,'ஏழரை':7.5,'எட்டரை':8.5};
const TENS = {twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const HOMO = {to:2,too:2,for:4,won:1,tree:3,free:3,ate:8,sex:6,sicks:6,tin:10,ton:10,sven:7};
const FILL = new Set(('is of the a an was are be please ok okay size sizes measurement measurements measure total it this that so um uh ah which has have having equal equals to at on in for my our wall side its here there now put keep give going '
  +'irukku iruku irukkum vandhu athu adhu idhu ithu la le ku than dhan sir').split(' '));
const UNIT = {ft:12,in:1,mm:1/25.4,cm:1/2.54,m:39.3700787};

function clean(text){
  return (' '+String(text).toLowerCase().normalize('NFC')+' ')
    .replace(/[’‘′`]/g,"'").replace(/[”“″]/g,'"').replace(/''/g,'"')
    .replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ')
    .replace(/(\d),(\d{3})(?!\d)/g,'$1$2')
    .replace(/(\d)\s*'/g,'$1 ft ').replace(/(\d)\s*"/g,'$1 inch ').replace(/(\d)\s+in(?=[\s,.]|$)/g,'$1 inch').replace(/(\d)\s*m(?=[\s,.]|$)/g,'$1 meter')
    .replace(/[×✕]/g,' x ').replace(/(\d)\s*[x*]\s*(?=\d)/g,'$1 x ').replace(/t\.\s*v\.?/g,'tv').replace(/a\.c\.?/g,'ac');
}
// text -> [{k:'dim',v,u}|{k:'num',v}|{k:<phrase kind>,v}|{k:'?',v}]
export function tokenize(text){
  const raw = clean(text).match(/\d+\/\d+|\d*\.\d+|\d+|[a-z&]+|[\u0b80-\u0bff]+|[,;*]|\.(?=\s)/g) || [];
  const a = [];
  for(let i=0;i<raw.length;){
    const t = raw[i];
    if(/^[,;.]$/.test(t)){ a.push({k:'sep'}); i++; continue; }
    if(/^\d+\/\d+$/.test(t)){ const [n,d]=t.split('/').map(Number); a.push({k:'frac',v:d?n/d:0}); i++; continue; }
    if(/^[\d.]+$/.test(t)){ a.push({k:'num',v:Number(t)}); i++; continue; }
    if(t in TENS){ let v=TENS[t]; i++; if(NUM[raw[i]]>0&&NUM[raw[i]]<10&&Number.isInteger(NUM[raw[i]])){ v+=NUM[raw[i]]; i++; } a.push({k:'num',v}); continue; }
    let hit=null;
    for(let n=Math.min(MAXP,raw.length-i);n>0&&!hit;n--){ const p=raw.slice(i,i+n).join(' '); if(Object.hasOwn(PH,p)) hit={n,p}; }
    if(hit && !(hit.n===1 && Object.hasOwn(NUM,t))){ a.push({...PH[hit.p],s:hit.p}); i+=hit.n; continue; }
    if(Object.hasOwn(NUM,t)){ a.push({k:'num',v:NUM[t]}); i++; if(raw[i]==='hundred'){ a[a.length-1].v*=100; i++; } continue; }
    if(Object.hasOwn(HOMO,t)){ const nx=PH[raw[i+1]]; if(nx&&(['ft','in','noun','half'].includes(nx.k)||raw[i+1]==='door')){ a.push({k:'num',v:HOMO[t]}); i++; continue; } }
    if(t==='with'){ a.push({k:'with'}); i++; continue; }
    if(!FILL.has(t)) a.push({k:'?',v:t});
    i++;
  }
  // numbers + fractions + units
  const out=[]; let i=0; const kind=j=>a[j]?.k;
  const number=()=>{ // at i; returns value or null
    let v;
    if(kind(i)==='num'){ v=a[i++].v;
      if(kind(i)==='point'&&kind(i+1)==='num'){ v=Number(v+'.'+a[i+1].v); i+=2; }
      const j=kind(i)==='and'?i+1:i;
      if(kind(j)==='half'){ v+=.5; i=j+1; } else if(kind(j)==='quarter'&&!(j===i&&v===3)){ v+=.25; i=j+1; }
      else if(kind(i)==='quarter'&&v===3){ v=.75; i++; }
      else if(kind(j)==='frac'){ v+=a[j].v; i=j+1; }
      return v; }
    if(kind(i)==='frac'){ return a[i++].v; }
    if(kind(i)==='half'){ i++; return .5; }
    if(kind(i)==='quarter'){ i++; return .25; }
    return null;
  };
  while(i<a.length){
    if(!['num','frac','half','quarter'].includes(kind(i))){ if(!['and','point'].includes(kind(i))) out.push(a[i]); i++; continue; }
    const v=number(), u=kind(i);
    if(!(u in UNIT)){ out.push({k:'num',v}); continue; }
    i++; let inches=v*UNIT[u];
    if(u==='ft'){
      const save=i; if(kind(i)==='and') i++;
      if(kind(i)==='half'){ i++; inches+=6; }
      else if(['num','frac'].includes(kind(i))){
        const f=number();
        if(kind(i)==='in'&&f<12){ i++; inches+=f; }
        else if(!(kind(i) in UNIT)&&f<12&&kind(save)!=='and'&&!(['noun','by'].includes(kind(i))||(kind(i)==='item'&&a[i].v==='door'))) inches+=f; // "7 feet 6"
        else i=save;
      } else i=save;
    }
    out.push({k:'dim',v:inches,u});
  }
  return out;
}

export function newState(name=''){ return {v:1,name,unit:'ft',seq:1,rooms:[],cur:-1,target:null,wall:'back',log:[]}; }
export const clone = s => JSON.parse(JSON.stringify(s));
function room(s,name){
  let i=s.rooms.findIndex(r=>r.name===name);
  if(i<0){ s.rooms.push({name,l:null,w:null,h:null,items:[],notes:[]}); i=s.rooms.length-1; }
  s.cur=i; s.wall='back'; s.target='room'; return s.rooms[i];
}
export function curRoom(s){ return s.rooms[s.cur]||room(s,'Room 1'); }
export const findItem = (s,id) => curRoomRO(s)?.items.find(i=>i.id===id)||null;
const curRoomRO = s => s.rooms[s.cur]||null;
export function itemName(r,it){ const same=r.items.filter(x=>x.type===it.type); return TYPES[it.type].label+(same.length>1?' '+(same.indexOf(it)+1):''); }
function create(s,type){
  const r=curRoom(s), it={id:s.seq++,type,w:null,h:null,d:null,wall:s.wall,wallSet:false,x:null,fr:null,lift:null,on:null,beside:null,doors:null,drawers:null,shelves:null,notes:[]};
  if(type==='loft'){ const p=[...r.items].reverse().find(x=>['wardrobe','tall','crockery','top'].includes(x.type)&&!r.items.some(y=>y.on===x.id)); if(p){ it.on=p.id; it.wall=p.wall; } }
  r.items.push(it); s.target=it.id; return it;
}
export function fmt(v,unit='ft'){
  if(v==null) return '—';
  if(unit==='mm') return Math.round(v*25.4)+' mm';
  const q=Math.round(v*4)/4, fr={0:'',.25:'¼',.5:'½',.75:'¾'};
  const whole=n=>{ const w=Math.floor(n), f=fr[n-w]; return (w||!f?w:'')+f; };
  if(unit==='in') return whole(q)+'"';
  const f=Math.floor(q/12), n=q-f*12; return f+"' "+whole(n)+'"';
}

export function apply(state,text,opt={}){
  const s=clone(state), changes=[], notes=[]; let maybeNew=false, undo=false;
  const done=()=>({state:s,changes,notes,maybeNew,undo,understood:changes.length>0||undo});
  const nm=String(text).match(/^\s*note[s:,\s]+(.+)$/i);
  if(nm){ const r=curRoom(s), it=findItem(s,s.target); (it||r).notes.push(nm[1].trim()); changes.push('Note on '+(it?itemName(r,it):r.name)+': '+nm[1].trim()); return done(); }
  const t=tokenize(text); if(!t.length) return done();
  if(t.some(x=>x.k==='undo')&&!t.some(x=>['dim','num','item'].includes(x.k))){ undo=true; return done(); }
  const bare=v=>{ if(s.unit==='mm') return v/25.4; if(s.unit==='in') return v; if(v>20){ notes.push(v+' taken as inches'); return v; } return v*12; };
  // resolve plain numbers: counts, room numbers, or lengths
  for(let i=0;i<t.length;i++){ if(t[i].k!=='num') continue;
    const n=t[i+1], p=t[i-1];
    if(n&&(n.k==='noun'||(n.k==='item'&&n.v==='door'&&Number.isInteger(t[i].v)&&t[i].v<13))&&Number.isInteger(t[i].v)){ t.splice(i,2,{k:'count',f:n.k==='noun'?n.v:'doors',v:t[i].v}); continue; }
    if(p?.k==='room'&&p.v==='Bedroom'&&n?.k!=='by'&&Number.isInteger(t[i].v)&&t[i].v<7){ p.v='Bedroom '+t[i].v; t.splice(i--,1); continue; }
    let u=null; for(let j=i+1;t[j]&&['by','num'].includes(t[j].k)||t[j]?.k==='dim';j++) if(t[j].k==='dim'){ if(t[j-1].k==='by') u=t[j].u; break; }
    t[i]={k:'dim',v:u?t[i].v*UNIT[u]:bare(t[i].v),u:u||s.unit};
  }
  for(let i=0;i<t.length;i++) if(t[i].k==='with') t[i]=(t[i+1]?.k==='dim'&&t[i+2]?.k!=='lab'&&t[i+2]?.k!=='by')?{k:'lab',v:'w'}:{k:'skip'};
  for(let i=t.length-1;i>=0;i--) if(t[i].k==='skip') t.splice(i,1);

  let target=s.target==='room'?'room':findItem(s,s.target);
  let isNew=!!opt.forceNew, edit=false, seen=false, pend=null, wallNow=null, ref=null, same=null, del=false;
  const label=it=>itemName(curRoom(s),it);
  const setDim=(f,v)=>{
    if(!(v>0)&&!['x','fr','lift'].includes(f)) return;
    if(target==='room'||!target){
      if(!target){ if(['x','fr','lift'].includes(f)) return; target=s.target='room'; }
      const r=curRoom(s), key={w:'l',d:'w',h:'h'}[f]; if(!key) return;
      r[key]=v; changes.push(r.name+': '+{l:'back wall',w:'side wall',h:'ceiling height'}[key]+' '+fmt(v,s.unit)); return;
    }
    target[f]=v; if(f==='x') target.fr=null; if(f==='fr') target.x=null; if(f==='lift') target.on=null;
    changes.push(label(target)+': '+({x:'from left',fr:'from right',lift:'from floor'}[f]||DIM[f])+' '+fmt(v,s.unit));
  };
  const nextField=()=>{ // for a length said without a label
    if(target==='room'||!target){ const r=curRoomRO(s); if(!r) return 'w'; return r.l==null?'w':r.w==null?'d':r.h==null?'h':'w'; }
    const T=TYPES[target.type], o=(T.order||'whd'); return [...o].find(f=>target[f]==null&&(T.need.includes(f)||!T.need))||[...o].find(f=>target[f]==null)||o[0];
  };
  const pick=type=>{
    const r=curRoom(s), ex=r.items.filter(i=>i.type===type);
    // "left wall base unit" when the only base unit is on another wall means a further one
    if(!edit&&!del&&!ref&&wallNow&&!seen&&ex.length&&ex.every(i=>i.wall!==wallNow&&i.w!=null)) isNew=true;
    if(isNew||!ex.length){ if(del) return null; target=create(s,type); changes.push(label(target)+' added'); isNew=false; }
    else { target=ex.find(i=>i.id===s.target)||ex[ex.length-1]; s.target=target.id; if(!edit) target._again=true; }
    if(wallNow){ target.wall=wallNow; target.wallSet=true; if(target.on) target.on=null; wallNow=null; }
    return target;
  };
  // "7 feet width 8 feet height" (label after) vs "width 7 feet height 8 feet" (label before): look at how this stretch ends
  const postfix=i=>{ let last=null; for(let j=i;t[j]&&['lab','dim','by'].includes(t[j].k);j++) if(t[j].k!=='by') last=t[j].k; return last==='lab'; };
  const labelledAt=i=>t[i]?.k==='lab'&&!t[i].used?t[i]:null;

  for(let i=0;i<t.length;i++){ const x=t[i];
    if(x.k==='new'){ isNew=true; continue; }
    if(x.k==='edit'){ edit=true; continue; }
    if(x.k==='del'){ del=true; continue; }
    if(x.k==='room'){ const had=s.rooms.some(r=>r.name===x.v); const r=room(s,x.v); target='room'; seen=true; isNew=false; changes.push(had?'Now in '+r.name:r.name+' started'); continue; }
    if(x.k==='roomsize'){ curRoom(s); target=s.target='room'; seen=true; isNew=false; continue; }
    if(x.k==='roomh'){ const n=t[i+1]?.k==='lab'?t[i+2]:t[i+1]; const j=n===t[i+1]?i+1:i+2; if(n?.k==='dim'){ const keep=target; target='room'; curRoom(s); setDim('h',n.v); target=keep||'room'; i=j; } continue; }
    if(x.k==='same'){ same=[]; continue; }
    if(x.k==='ref'){ ref=x.v; continue; }
    if(x.k==='wall'){
      const n=t[i+1]?.k==='lab'&&['w'].includes(t[i+1].v)?t[i+2]:t[i+1], j=n===t[i+1]?i+1:i+2;
      const after=t[j+1];
      if((!seen||target==='room')&&n?.k==='dim'&&t[j+1]?.k!=='by'&&!(t[i+1]===n&&after?.k==='lab'&&after.v!=='w')&&after?.k!=='item'){ // "left wall 10 feet" = wall length
        curRoom(s); const keep=target; target='room'; setDim(['back','front'].includes(x.v)?'w':'d',n.v); s.target='room'; target='room'; i=j; if(t[i+1]?.k==='lab'&&t[i+1].v==='w') i++; continue; }
      wallNow=x.v; s.wall=x.v;
      if(seen&&t[i+1]?.k==='item'&&t[i+1].v!=='loft'&&t[i-1]?.k!=='item') continue; // "... loft 2 feet, right wall window ..."
      const more=t.slice(i+1).some(y=>y.k==='item');
      if(target&&target!=='room'&&(seen||(!more&&!target.wallSet))){ target.wall=x.v; target.wallSet=true; target.on=null; target.beside=null; target.x=target.fr=null; changes.push(label(target)+': on '+WALLS[x.v].toLowerCase()); if(seen) wallNow=null; }
      else if(!more&&target==='room'||!target&&!more) changes.push('Next items go on the '+WALLS[x.v].toLowerCase());
      continue;
    }
    if(x.k==='item'){
      if(ref||same){ const r=curRoom(s), p=[...r.items].reverse().find(y=>y.type===x.v&&y!==target);
        if(p&&target&&target!=='room'){
          if(ref==='above'){ target.on=p.id; target.wall=p.wall; target.lift=null; target.x=target.fr=null; changes.push(label(target)+': above '+label(p).toLowerCase()); }
          else if(ref==='beside'){ target.beside=p.id; target.on=null; target.wall=p.wall; target.x=target.fr=null; changes.push(label(target)+': beside '+label(p).toLowerCase()); }
          if(same) for(const f of (same.length?same:['w','h','d'])) if(p[f]!=null) setDim(f,p[f]);
        }
        ref=null; same=null; if(p) continue; }
      if(!pick(x.v)){ notes.push('No '+TYPES[x.v].label.toLowerCase()+' in this room'); continue; }
      if(del){ const r=curRoom(s), n=label(target); r.items=r.items.filter(y=>y!==target); r.items.forEach(y=>{ if(y.on===target.id)y.on=null; if(y.beside===target.id)y.beside=null; }); changes.push(n+' removed'); target=null; s.target=null; del=false; seen=true; continue; }
      seen=true;
      if(pend){ for(const p of pend) p(); pend=null; }
      continue;
    }
    if(x.k==='count'){
      const go=()=>{ if(target&&target!=='room'){ target[x.f]=x.v; changes.push(label(target)+': '+x.v+' '+(x.v===1?x.f.replace('shelves','shelf').replace(/s$/,''):x.f).replace('door','shutter')); } };
      if(!seen&&t[i+1]?.k==='item') (pend??=[]).push(go); else go(); continue;
    }
    if(x.k==='lab'&&same&&'whd'.includes(x.v)){ same.push(x.v); x.used=true;
      if(!t.slice(i+1).some(y=>y.k==='item'||y.k==='lab')&&target&&target!=='room'){ const r=curRoom(s), k=r.items.indexOf(target), p=r.items.find(y=>y.id===target.on)||r.items[k-1]; if(p) for(const f of same) if(p[f]!=null) setDim(f,p[f]); same=null; }
      continue; }
    if(x.k==='dim'){
      // collect "A by B by C", each part optionally labelled
      const chain=[]; let j=i, before=labelledAt(i-1);
      for(;;){ const d=t[j], e={v:d.v,lab:null}; if(j===i&&before){ e.lab=before.v; before.used=true; }
        let k=j+1; if(!e.lab&&labelledAt(k)){ const steals=t[k+1]?.k==='dim'&&!postfix(k); if(!steals){ e.lab=t[k].v; t[k].used=true; k++; } }
        chain.push(e);
        if(t[k]?.k==='by'&&t[k+1]?.k==='dim'){ j=k+1; continue; }
        if(t[k]?.k==='by'&&t[k+1]?.k==='lab'&&t[k+2]?.k==='dim'){ t[k+1].used=true; chain.push({v:t[k+2].v,lab:t[k+1].v}); j=k+3; if(t[j]?.k==='by'&&t[j+1]?.k==='dim'){ j=j+1; continue; } k=j; }
        i=k-1; break; }
      const go=()=>{
        if(target&&target!=='room'&&target._again&&chain.length>1&&target.w!=null&&target.h!=null&&!edit) maybeNew=true;
        if(chain.length>1){ const used=chain.map(e=>e.lab), order=(target==='room'||!target?['w','d','h']:TYPES[target.type].need==='wd'?['w','d','h']:['w','h','d']).filter(f=>!used.includes(f)); for(const e of chain) setDim(e.lab||order.shift()||'d',e.v); }
        else setDim(chain[0].lab||nextField(),chain[0].v);
      };
      const n=t[i+1]; // "7 by 8 wardrobe" vs "8 feet, loft 2 feet"
      if(!seen&&(n?.k==='item'||n?.k==='new'&&t[i+2]?.k==='item')&&(!t.slice(i+2).some(y=>y.k==='dim')||chain.length>1&&!(target==='room'?curRoom(s).l==null:target&&target.w==null&&target.h==null))) (pend??=[]).push(go); else go();
      continue;
    }
  }
  if(del){ const it=findItem(s,s.target); if(it){ const r=curRoom(s), n=label(it); r.items=r.items.filter(y=>y!==it); r.items.forEach(y=>{ if(y.on===it.id)y.on=null; if(y.beside===it.id)y.beside=null; }); s.target=null; changes.push(n+' removed'); } }
  s.rooms.forEach(r=>r.items.forEach(i=>delete i._again));
  if(!changes.length&&target&&target!=='room'&&seen) changes.push(label(target)+' selected');
  return done();
}

// What to ask for next, in the order things are measured.
export function missing(r,it){ const T=TYPES[it.type], p=it.on&&r.items.find(x=>x.id===it.on);
  return [...(T.order||'whd')].filter(f=>T.need.includes(f)&&it[f]==null&&!(it.type==='loft'&&f==='w'&&p?.w!=null)); }
export function prompt(s){
  const r=curRoomRO(s); if(!r) return 'Say the room first, like “Bedroom 12 by 10”';
  const it=findItem(s,s.target);
  if(it){ const m=missing(r,it); if(m.length) return itemName(r,it)+' '+DIM[m[0]]+'?'; }
  if(s.target==='room'){ if(r.l==null) return r.name+' size? Or say an item'; if(r.w==null) return 'Side wall length?'; if(r.h==null) return 'Ceiling height?'; }
  const o=r.items.find(i=>missing(r,i).length); if(o) return 'Still needed: '+itemName(r,o)+' '+missing(r,o).map(f=>DIM[f]).join(', ');
  return r.items.length?'Say the next item':'Say an item, like “wardrobe 7 by 8”';
}

// Positions. Side walls run from the back corner (c) towards the entrance. "From left" = as you face that wall.
export function layout(r){
  const out=new Map(), warn=[];
  const size=it=>{ const T=TYPES[it.type], p=it.on!=null?r.items.find(x=>x.id===it.on):null, P=p&&out.get(p.id), g={it,miss:missing(r,it)};
    const stack=P&&!['top','shelf','window','mirror','ac','switch','panel'].includes(it.type);
    g.w=it.w??(P&&stack?P.w:T.w); g.d=it.d??(P&&stack?P.d:T.d); g.h=it.h??(T.full&&r.h?r.h:T.h);
    g.y=it.lift??(stack?P.y+P.h:(T.lift??0)); if(it.type==='beam'&&it.lift==null&&r.h) g.y=r.h-g.h; g.P=P||null; return g; };
  const place=(wall,start,len)=>{ // along-wall coordinate; back/right/front measured from the viewer's left, left wall from the back corner
    for(const it of r.items.filter(i=>i.wall===wall)){ const g=size(it); const rev=wall==='left';
      const L=len; let a=null;
      if(it.x!=null) a=rev?(L!=null?L-it.x-g.w:null):it.x; else if(it.fr!=null) a=rev?it.fr:(L!=null?L-it.fr-g.w:null);
      const B=it.beside!=null?out.get(it.beside):null;
      if(a==null&&g.P&&g.P.it.wall===wall) a=g.P.a; if(a==null&&B&&B.it.wall===wall) a=B.a+B.w;
      if(a==null){ a=start(g); for(const o of out.values()) if(o.it.wall===wall&&o.y<g.y+g.h-.01&&g.y<o.y+o.h-.01&&!TYPES[o.it.type].point) a=Math.max(a,o.a+o.w); if(TYPES[it.type].point) a=Math.min(a,12); }
      g.a=a; out.set(it.id,g); } };
  place('back',()=>0,r.l);
  const on=w=>[...out.values()].filter(g=>g.it.wall===w), ext=w=>Math.max(0,...on(w).map(g=>g.a+g.w));
  const corner=side=>g=>Math.max(0,...on('back').filter(o=>(side==='left'?o.a<1:o.a+o.w>L-1)&&o.y<g.y+g.h-.01&&g.y<o.y+o.h-.01).map(o=>o.d));
  let L=r.l??Math.max(ext('back'),r.items.length?72:120);
  place('left',corner('left'),r.w); place('right',corner('right'),r.w);
  place('front',()=>0,r.l); if(r.l==null) L=Math.max(L,ext('front'));
  const W=r.w??Math.max(ext('left'),ext('right'),60,...[...out.values()].map(g=>g.d)), H=r.h??Math.max(108,...[...out.values()].map(g=>g.y+g.h));
  for(const g of out.values()){ const n=itemName(r,g.it), wl=['back','front'].includes(g.it.wall)?r.l:r.w;
    if(g.it.x==null&&g.it.fr==null&&[...out.values()].some(o=>o!==g&&o.it.wall===g.it.wall&&o.a<g.a&&o.miss.includes('w'))) continue; // position rests on an unmeasured width
    if(wl!=null&&g.a+g.w>wl+.13&&g.it.w!=null) warn.push({id:g.it.id,over:g.a+g.w-wl,what:n+' goes past the '+WALLS[g.it.wall].toLowerCase()+' by '});
    else if(g.a<-.13) warn.push({id:g.it.id,over:-g.a,what:n+' goes past the '+WALLS[g.it.wall].toLowerCase()+' by '});
    if(r.h!=null&&g.y+g.h>r.h+.13&&g.it.h!=null) warn.push({id:g.it.id,over:g.y+g.h-r.h,what:n+' is above the ceiling by '}); }
  return {L,W,H,items:[...out.values()],warn};
}
export const sqft = g => TYPES[g.it.type].sq&&g.it.h!=null&&(g.it.w!=null||g.P?.it.w!=null) ? g.w*g.h/144 : null;

export function summary(s){
  const lines=['*'+(s.name||'Site')+' – measurements*'];
  for(const r of s.rooms){ lines.push('','*'+r.name+'*'); const f=v=>fmt(v,s.unit);
    if(r.l!=null||r.w!=null||r.h!=null) lines.push('Room: '+[r.l!=null&&'back wall '+f(r.l),r.w!=null&&'side wall '+f(r.w),r.h!=null&&'ceiling '+f(r.h)].filter(Boolean).join(', '));
    layout(r).items.sort((a,b)=>r.items.indexOf(a.it)-r.items.indexOf(b.it)).forEach((g,i)=>{ const it=g.it, T=TYPES[it.type];
      const dims=['w','h','d'].filter(k=>it[k]!=null).map(k=>k.toUpperCase()+' '+f(it[k]));
      if(it.type==='loft'&&it.w==null&&g.P?.it.w!=null) dims.unshift('W '+f(g.w)+' (same as '+itemName(r,g.P.it).toLowerCase()+')');
      const a=sqft(g), x=[...dims,...['doors','drawers','shelves'].filter(k=>it[k]).map(k=>it[k]+' '+k.replace('doors','shutters'))];
      if(a) x.push(a.toFixed(2)+' sq.ft'); x.push(WALLS[it.wall].toLowerCase());
      if(it.x!=null) x.push(f(it.x)+' from left'); if(it.fr!=null) x.push(f(it.fr)+' from right'); if(it.lift!=null) x.push(f(it.lift)+' from floor');
      lines.push((i+1)+'. '+itemName(r,it)+': '+x.join(', ')+(g.miss.length?' — NOT MEASURED: '+g.miss.map(k=>DIM[k]).join(', '):'')); it.notes.forEach(n=>lines.push('   Note: '+n)); });
    r.notes.forEach(n=>lines.push('Note: '+n)); }
  return lines.join('\n');
}
