// Site mode: spoken or typed measurements -> room state. No DOM or three.js here, so check-site.mjs can test it.
// All lengths are stored in inches. null always means "not measured".

// w/h/d/lift below are only placeholders so an unmeasured item can still be drawn; the UI marks them as not measured.
export const TYPES = {
  wardrobe:{label:'Wardrobe',need:'whd',w:72,h:84,d:24,sq:1},
  loft:{label:'Loft',need:'whd',order:'hdw',w:72,h:24,d:24,lift:84,sq:1},
  tall:{label:'Tall unit',need:'whd',w:24,h:84,d:24,sq:1},
  pantry:{label:'Pantry unit',need:'whd',w:36,h:84,d:24,sq:1}, // shelves inside, doors in front (version 63; before that only shelves)
  boxunit:{label:'Box unit',need:'whd',w:24,h:84,d:24,sq:1}, // stands near the pantry: open box below, closed box on top
  wallbox:{label:'Wall box',need:'whd',w:36,h:24,d:12,lift:57,sq:1}, // closed shutters, or open below and closed above
  base:{label:'Base unit',need:'whd',w:96,h:34,d:24,sq:1},
  top:{label:'Top unit',need:'whd',w:96,h:24,d:12,lift:57,sq:1},
  tvunit:{label:'TV unit',need:'whd',w:72,h:18,d:16,sq:1},
  panel:{label:'Wall panel',need:'wh',w:96,h:96,d:1.5,sq:1},
  floorbox:{label:'Floor box',need:'whd',w:72,h:18,d:16,sq:1}, // low box on the floor in the living hall, shutters or drawers
  ledge:{label:'Ledge',need:'whd',w:72,h:2,d:9,lift:82},
  display:{label:'Display box',need:'whd',w:15,h:66,d:12,lift:16,sq:1},
  entpanel:{label:'Entrance panelling',need:'wh',w:60,h:96,d:1.5,sq:1},
  crockery:{label:'Crockery unit',need:'whd',w:48,h:84,d:16,sq:1},
  shoe:{label:'Shoe rack',need:'whd',w:36,h:36,d:14,sq:1},
  pooja:{label:'Pooja unit',need:'whd',w:36,h:84,d:18,sq:1},
  study:{label:'Study table',need:'whd',w:48,h:30,d:22,sq:1},
  worn:{label:'Once-worn clothes box',need:'whd',w:24,h:84,d:24,sq:1},
  dresser:{label:'Dressing unit',need:'whd',w:30,h:72,d:16,sq:1},
  shelf:{label:'Open shelves',need:'whd',w:36,h:36,d:10,lift:48,sq:1},
  seat:{label:'Window seat',need:'whd',w:60,h:18,d:20,sq:1},
  bed:{label:'Bed',need:'whd',w:60,h:18,d:78},
  mirror:{label:'Mirror',need:'wh',w:24,h:36,d:1,lift:42},
  window:{label:'Window',need:'wh',w:48,h:48,d:2,lift:36,open:1},
  door:{label:'Door opening',need:'wh',w:36,h:84,d:2,open:1},
  pillar:{label:'Pillar',need:'wd',w:12,h:108,d:12,full:1},
  partition:{label:'Partition wall',need:'whd',w:48,h:30,d:4.5},
  arch:{label:'Entrance arch',need:'whd',w:36,h:84,d:9}, // straight wood frame around the entrance, fills a gap
  fridge:{label:'Fridge space',need:'whd',w:36,h:72,d:30},
  beam:{label:'Beam',need:'whd',w:120,h:12,d:9,lift:96},
  switch:{label:'Switch board',need:'',w:8,h:4,d:1,lift:48,point:1},
  ac:{label:'AC point',need:'',w:36,h:12,d:9,lift:84,point:1},
  box:{label:'Unit',need:'whd',w:36,h:36,d:18,sq:1},
};
// Sections inside a kitchen base or top unit, left to right. front: how it is drawn.
export const PARTS = {
  shutters:{label:'Shutters',front:'doors'},cutlery:{label:'Cutlery',front:'drawers',n:3},drawers:{label:'Drawers',front:'drawers',n:3},basket:{label:'Wicker basket',front:'basket',n:2},rice:{label:'Rice basket',front:'drawers',n:1},
  thali:{label:'Thali basket',front:'drawers',n:2},oil:{label:'Oil pull-out',front:'pull'},pullout:{label:'Pull-out',front:'pull'},pan:{label:'Pan pull-out',front:'pull'},sink:{label:'Sink',front:'doors'},hob:{label:'Hob',front:'doors'},
  cylinder:{label:'Gas cylinder',front:'doors'},corner:{label:'Corner unit',front:'doors'},dishwasher:{label:'Dishwasher',front:'machine'},washing:{label:'Washing machine',front:'machine'},oven:{label:'Oven / microwave',front:'machine'},
  open:{label:'Open',front:'open'},none:{label:'Empty place',front:'none'},lowopen:{label:'Open below, closed above',front:'lowopen',top:1},blank:{label:'Closed panel',front:'blank'},tandem:{label:'Cutlery + thali (tandem)',front:'drawers',n:2},scorner:{label:'S corner',front:'scorner'},masala:{label:'Masala boxes',front:'masala',top:1},glass:{label:'Display box (glass)',front:'glass',top:1},plate:{label:'Plate rack',front:'doors',top:1},chimney:{label:'Chimney',front:'machine',top:1},
};
export const DOOR = 18; // inches. Bright: 2 doors = 3 ft, 4 doors = 6 ft. Shutters are kept as near to this as the width allows, pairs preferred.
export const FRONTED = ['wardrobe','loft','tall','base','top','crockery','shoe','pooja','worn'];
export const WALLS = {back:'Back wall',left:'Left wall',right:'Right wall',front:'Entrance wall'};
const DIM = {w:'width',h:'height',d:'depth'};

const PH = {};
const add = (k,v,list) => list.split('|').forEach(p => { PH[p] = {k,v}; });
add('item','wardrobe','wardrobe|wardrobes|ward robe|wardrop|wardrope|wardroom|war drobe|cupboard|cup board|almirah|almira|bero|beero|வார்ட்ரோப்|வாட்ரோப்|அலமாரி|பீரோ|கப்போர்ட்');
add('item','loft','loft unit|loft box|loft|lofts|lost|loft area|lofted|லாஃப்ட்|லாப்ட்|லாஃப்ட்|லோஃப்ட்');
add('item','tall','tall unit|tall');
add('item','pantry','pantry|pantry unit|tall pantry|pantry shelf|pantry shelves|pantry rack');
add('item','floorbox','floor box|floor boxes|floorbox|flour box|floor unit|floor storage|low box|low unit');
add('item','wallbox','wall box|wall boxes|wallbox|wall hung box|wall hanging box|hanging box|side box|wall mounted box');
add('item','boxunit','box unit|open box unit|open closed box|open and closed box|open and close box|side box unit');
add('item','base','base unit|base|bottom unit|base cabinet|base box|bottom box|counter|counter top|countertop|lower unit');
add('item','top','top unit|upper unit|wall unit|wall cabinet|top box|upper box|upper cabinet|overhead|overhead unit|top cabinet');
add('item','tvunit','tv unit|tv cabinet|tv box|tv|t v unit|television unit|டிவி யூனிட்');
add('item','panel','tv panel|panel|paneling|panelling|wall panel|tv paneling|tv panelling|wall paneling|wall panelling|back panel');
add('item','entpanel','entrance panel|entrance paneling|entrance panelling|entrance wall panel|entrance wall paneling|entrance wall panelling|entry panel|entry paneling|entry panelling|foyer panel|foyer paneling|foyer panelling|entrance partition');
add('item','crockery','crockery unit|crockery|display unit');
add('item','shoe','shoe rack|shoe|shoe unit|shoe stand|shoerack');
add('item','pooja','pooja unit|pooja|puja|puja unit|pooja cabinet|mandir|பூஜை');
add('item','study','study table|study unit|study|table|office table|work table');
add('item','worn','once worn|once worn clothes|once worn cloth|once worn clothes box|once worn cloth box|one use cloth box|one use cloth|one time use cloth|one time use cloth box|used cloth box|used clothes box|used clothes|waste cloth box|waste cloth|worn clothes|cloth box|clothes box|laundry box|laundry');
add('item','dresser','dressing unit|dressing table|dresser|dressing');
add('item','shelf','open shelves|open shelf|open rack|wall shelf|rack');
add('item','seat','window seat|bay window|bay seat|bay window seat|bay window seating|bay window sitting|bay window setting|bay window sit out|bay sitting|bay seating|window sitting|window seating|sitting|seating|seat');
add('item','bed','bed|cot|கட்டில்');
add('item','mirror','mirror|கண்ணாடி');
add('item','window','window|windows|jannal|ஜன்னல்');
add('item','door','door opening|entrance door|main door|room door|door frame|door');
add('item','arch','entrance arch panel|entrance arch|arch panel|wooden arch|wood arch|arch way|archway|arch');
add('item','partition','partition wall|partition|partitions|half wall|dwarf wall|brick wall|petition wall');
add('item','pillar','pillar|column|thoon');
add('item','beam','beam|beem');
add('item','switch','switch board|switchboard|switch box|switch|socket|plug point|plug|electrical point');
add('item','ac','ac|ac point|ac unit|a c|air conditioner');
add('item','box','unit|box|cabinet|storage|storage unit');
add('item','fridge','fridge|refrigerator|fridge space');
add('part','cutlery','cutlery|cutleries|cutlery drawer|cutlery drawers|cutlery box|cutlery basket|cutlery unit|cutlery tray|cuttlery|cutlary|கட்லரி');
add('part','basket','basket|baskets|wicker basket|wicker baskets|wire basket|vegetable basket|onion basket|bascket|பாஸ்கெட்');
add('part','rice','rice basket|rice baskets|rice box|rice bin|rice container|rice drum|rice pull out|rice pullout|rice unit|rice wicker basket|rise basket|rice bascket|arisi basket|rice');
add('part','thali','thali|thali basket|plate basket|thali drawer');
add('part','oil','oil pull out|oil pullout|oil float|oil product|oil pull our|oil pull|oil full out|oil bottle pull out|bottle pull out|bottle pullout|oil unit|oil rack|oil');
add('part','pan','pan pull out|pan pullout|pan pull our|pan pull|pan full out|pan unit|pan basket|pan rack|pan product|fan pull out|fan pullout|pan');
add('part','pullout','pull out|pullout|pull out unit|masala pull out|masala pullout');
add('part','drawers','drawer unit|drawers unit|drawer section');
add('part','sink','sink|sink unit|under sink|sync|wash basin');
add('part','hob','hob|hob unit|stove|gas stove|gas|burner');
add('part','cylinder','cylinder|gas cylinder|cylinder unit');
add('part','glass','display box|glass display box|glass display|glass box|glass boxes|glass unit|glass shutter|glass shutters|glass door|glass doors|crockery box|crockery display|crockery glass box|crockery display box|glass crockery box|glass crockery');
add('part','masala','masala box|masala boxes|masala rack|masala unit|masala|spice box|spice boxes|spice rack');
add('part','tandem','tandem|tandems|tandem box|tandem boxes|tandem unit|tandem drawer|tandem drawers|tandem basket');
add('part','scorner','s corner|s corner unit|s carousel|s shape corner|s shaped corner|ess corner|yes corner|es corner|scorner');
add('part','corner','corner unit|corner|magic corner|carousel');
add('part','dishwasher','dishwasher|dish washer');
add('part','washing','washing machine');
add('part','oven','oven|microwave|micro wave|microwave oven');
add('part','open','open unit|open box|open space');
add('part','plate','plate box|plate boxes|plates box|plate unit|plate rack|plate stand|basin plate box|sink plate box|glass rack|dish rack|dish box');
add('part','chimney','chimney|chimni');
add('tb','top','top');add('tb','base','bottom|down');
add('cover','','covering|cover|shutter covering|door covering|only covering');
add('lab','sk','skirting|skirting height|plinth|toe kick');
add('lab','ct','granite|granite thickness|slab|slab thickness|counter thickness|countertop thickness|counter top thickness');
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
add('fill',0,'this one|that one|one side|the one|which one|other one');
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
  +'irukku iruku irukkum vandhu athu adhu idhu ithu la le ku than dhan sir only just should would will be kind like one side comes come coming').split(' '));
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
    if(hit&&PH[hit.p].k==='fill'){ i+=hit.n; continue; }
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
  let i=s.rooms.findIndex(r=>r.name===name); const c=s.rooms[s.cur];
  if(i<0&&c&&/^Room \d+$/.test(c.name)&&!c.items.length){ c.name=name; i=s.cur; } // size said first, name after
  if(i<0){ s.rooms.push({name,l:null,w:null,h:null,items:[],notes:[]}); i=s.rooms.length-1; }
  s.cur=i; s.part=null; if(!s.facing) s.wall='back'; s.target='room'; return s.rooms[i];
}
export function curRoom(s){ return s.rooms[s.cur]||room(s,'Room 1'); }
export const findItem = (s,id) => curRoomRO(s)?.items.find(i=>i.id===id)||null;
const curRoomRO = s => s.rooms[s.cur]||null;
const TVNAME={panel:'TV panelling',band:'TV panelling above the ledge',ledge:'TV ledge',side:'Side display box'};
export function itemName(r,it){ if(it.rp) return it.rp==='top'?(it.pk==='hd'?'Header panel':'PVC louver'):TVNAME[it.rp]; if(it.tv) return it.nb?'TV unit':'TV base box'; if(it.wp){ const k=r.items.filter(x=>x.wp); return 'Wall panelling'+(k.length>1?' '+(k.indexOf(it)+1):''); } const same=r.items.filter(x=>x.type===it.type); if(it.lb){ const k=same.filter(x=>x.lb); return 'Loft box'+(k.length>1?' '+(k.indexOf(it)+1):''); } if(it.type==='floorbox'&&same.some(x=>x.fl)){ const k=same.filter(x=>!!x.fl===!!it.fl); return (it.fl?'Floating box':'Floor box')+(k.length>1?' '+(k.indexOf(it)+1):''); } if(it.type==='wallbox'){ const kd=x=>openBox(x)?x.of==='g'?'Glass shutter box':x.of==='h'?'Shutter box':'Open box':'Wall box',k=same.filter(x=>kd(x)===kd(it)); return kd(it)+(k.length>1?' '+(k.indexOf(it)+1):''); } return TYPES[it.type].label+(same.length>1?' '+(same.indexOf(it)+1):''); }
// a wall box without shutters: p = place not chosen yet, w = on the wall, g = fills the space from the slab to the top boxes
// pergola partition: slats standing on the partition wall, up to this height from the floor (lintel level); nothing above it
export const LINTEL=84,pergola=it=>it.type==='partition'&&it.pg>0&&it.h!=null&&it.pg>it.h+3?it.pg:0;
// The part of a floor box's front that is free. In a corner another unit on the next wall stands in front of the rest: no door and no handle there.
export function freeFront(r,it){ const w=it.w-(it.cd||0),all={a:0,b:w}; if(it.x==null||!(w>0)||r.l==null||r.w==null||it.type==='wallbox') return all; const D=it.d??16,F=v=>v==='back'||v==='front',box=(o,d)=>({back:{x0:o.x,x1:o.x+o.w,z0:o.off||0,z1:(o.off||0)+d},left:{x0:o.off||0,x1:(o.off||0)+d,z0:r.w-o.x-o.w,z1:r.w-o.x},right:{x0:r.l-(o.off||0)-d,x1:r.l-(o.off||0),z0:o.x,z1:o.x+o.w},front:{x0:r.l-o.x-o.w,x1:r.l-o.x,z0:r.w-(o.off||0)-d,z1:r.w-(o.off||0)}})[o.wall],q=box(it,D),used=[];
  for(const o of r.items){ if(o===it||o.nb||o.x==null||!(o.w>0)||F(o.wall)===F(it.wall)||(o.lift??0)>(o.type==='floorbox'?30:12)||!['floorbox','wardrobe','tall','pantry','boxunit','crockery','shoe','pooja','study','tvunit','base','partition','dresser','fridge'].includes(o.type)) continue; const c=box(o,o.d??TYPES[o.type].d),near={back:[c.z0-q.z1,c.z1-q.z1],left:[c.x0-q.x1,c.x1-q.x1],right:[q.x0-c.x1,q.x0-c.x0],front:[q.z0-c.z1,q.z0-c.z0]}[it.wall]; if(near[0]>4||near[1]<3) continue; const e={back:[c.x0-q.x0,c.x1-q.x0],left:[q.z1-c.z1,q.z1-c.z0],right:[c.z0-q.z0,c.z1-q.z0],front:[q.x1-c.x1,q.x1-c.x0]}[it.wall]; if(Math.min(e[1],w)-Math.max(e[0],0)>1) used.push(e); }
  let at=0,best=null; for(const [a,b] of [...used.sort((p,q)=>p[0]-q[0]),[w,w]]){ if(a-at>5&&(!best||a-at>best.b-best.a)) best={a:at,b:Math.min(a,w)}; at=Math.max(at,b); } return best||all; }
// Shutters of a wardrobe or floor box, one by one. L, R: that end is in a corner, beside a unit on the next wall. cl, cr: a 2 inch dummy there. dh: the handle side of each shutter.
export const DUMMY=2,hasDoors=it=>it.type==='wardrobe'?!!(it.wb&&it.wsh&&!it.sd):it.type==='wallbox'?openBox(it)&&!!it.of:it.type==='floorbox'&&!it.fd;
// sliding shutters of a wardrobe (sd): two, or three on a long one
export const slides=(it,w)=>it.dc||(w>84?3:2);
// shelves of each section of an open box, from left to right
// front of a floor box, section by section: s shutter, g glass shutter, d drawers. Null when all are the same
export const boxKinds=(r,it)=>{ if(it.type!=='floorbox'||!it.fk||it.fd) return null; const n=doorsOf(r,it).n; return it.fk.length===n?[...it.fk]:null; };
// the sections of an open box from the left, {a: start, w: width}: equal, or his own sizes (cw). When the box itself changes, the last section takes the difference
// Corner dummy of an open box: a ledge (or a display box) on the next wall comes into it. The dummy is as wide as that is deep, and 2 inches more, so a shutter and its handle open free. du: his own size, 0 for none. dl, dr: the dummy at each end, kept on the box.
export const FREE=2,inBox=it=>Math.max(0,(it.w||0)-(it.dl||0)-(it.dr||0));
export function cornerLedge(r,it){ const out={L:0,R:0}; if(!openBox(it)||it.x==null||!(it.w>0)||!(it.h>0)||r.l==null||r.w==null||it.off>6) return out; const len=w=>['back','front'].includes(w)?r.l:r.w,RT={back:'right',right:'front',front:'left',left:'back'},LT={back:'left',left:'front',front:'right',right:'back'},d=it.d??12,lo=it.lift??57,hi=lo+it.h,X=[];
  for(const o of r.items){ const t=o.rp&&o.on!=null?r.items.find(i=>i.id===o.on):null; if(o.rp==='ledge'||o.rp==='side'){ if(t?.x==null||!(o.w>0)) continue; X.push({wall:t.wall,a:t.x+(o.ox||0),b:t.x+(o.ox||0)+o.w,d:o.d??9,y0:o.lift??0,y1:(o.lift??0)+(o.h||1)}); } else if(o.wp&&o.x!=null&&o.w>0) for(const y of ledges(o)) X.push({wall:o.wall,a:o.x,b:o.x+o.w,d:o.ld||LEDGE,y0:y,y1:y+1}); }
  for(const o of X){ if(o.y1<=lo||o.y0>=hi) continue; if(o.wall===RT[it.wall]&&o.a<d-.5) out.R=Math.max(out.R,o.d+FREE-(len(it.wall)-it.x-it.w)); if(o.wall===LT[it.wall]&&o.b>len(o.wall)-d+.5) out.L=Math.max(out.L,o.d+FREE-it.x); } for(const k of ['L','R']) if(out[k]<=FREE) out[k]=0; return out; }
export function boxDummies(r){ for(const it of r?.items||[]) if(it.type==='wallbox'){ const c=cornerLedge(r,it),v=k=>!c[k]?0:Math.round(Math.min(it.du??c[k],it.w-12)*10)/10; it.dl=Math.max(0,v('L')); it.dr=Math.max(0,v('R')); } return r; }
export const boxSecs=(it,W0=it.w||0)=>{ const m=(it.ov||0)+1,W=Math.max(6,W0-(it.dl||0)-(it.dr||0)); let L=it.cw?.length===m?[...it.cw]:Array(m).fill(W/m); const d=W-L.reduce((a,v)=>a+v,0); if(Math.abs(d)>.01){ const e=it.dl&&!it.dr?0:m-1; if(L[e]+d>=6) L[e]+=d; else { const k=W/(W-d); L=L.map(v=>v*k); } } let a=it.dl||0; return L.map(w=>{ const o={a,w}; a+=w; return o; }); };
// front of each section: o open, g glass, h HDHMR
export const boxFronts=it=>{ const m=(it.ov||0)+1; return it.cf?.length===m?[...it.cf]:Array(m).fill(it.of||'o'); };
export const boxCells=it=>{ const m=(it.ov||0)+1; return it.oc?.length===m?[...it.oc].map(Number):Array(m).fill(it.os||0); };
export function doorsOf(r,it){ const wb=it.type==='wallbox',V=wb?{a:it.dl||0,b:(it.w||0)-(it.dr||0)}:freeFront(r,it),w=it.w||0,D=it.d??TYPES[it.type].d,F=v=>v==='back'||v==='front',at=(o,u,v)=>({back:[u,v],left:[v,r.w-u],right:[r.l-v,u],front:[r.l-u,r.w-v]})[o.wall],meets=u=>it.type!=='wallbox'&&it.x!=null&&r.l!=null&&r.w!=null&&r.items.some(o=>{ if(o===it||o.nb||o.x==null||!(o.w>0)||F(o.wall)===F(it.wall)||(o.lift??0)>(o.type==='floorbox'?30:12)||!['floorbox','wardrobe','tall','pantry','boxunit','crockery','base','tvunit','shoe','pooja','partition'].includes(o.type)) return false; const [x,z]=at(it,it.x+u,(it.off||0)+D/2),p=at(o,o.x,o.off||0),q=at(o,o.x+o.w,(o.off||0)+(o.d??TYPES[o.type].d)); return x>Math.min(p[0],q[0])&&x<Math.max(p[0],q[0])&&z>Math.min(p[1],q[1])&&z<Math.max(p[1],q[1]); });
  const L=!wb&&(V.a>.3||!!meets(-1.5)),R=!wb&&(V.b<w-.3||!!meets(w+1.5)),a=V.a+(L&&it.cl?DUMMY:0),b=V.b-(R&&it.cr?DUMMY:0),n=it.dc||autoCount(b-a),pairs=Array.from({length:n},(_,i)=>n===1?(it.hd==='l'?'l':'r'):i%2===0&&i<n-1||n%2&&i===n-1?'r':'l'); return {V,L,R,a,b,n,q:(b-a)/n,pairs,sides:it.dh?.length===n?[...it.dh]:pairs}; }
// One side of a wardrobe as a box. a..b: the free part of its front (the rest is the corner), n: sections in that part, open: the end that opens into the corner of another side.
export function wardBox(r,it){ const V=freeFront(r,it),n=it.ps||Math.max(1,Math.round((V.b-V.a)/36)),D=it.d??24,at=(o,u,v)=>({back:[u,v],left:[v,r.w-u],right:[r.l-v,u],front:[r.l-u,r.w-v]})[o.wall],into=u=>it.grp&&it.x!=null&&r.items.some(o=>{ if(o===it||o.grp!==it.grp||o.x==null||!(o.w>0)) return false; const [x,z]=at(it,it.x+u,(it.off||0)+D/2),d=o.d??24,p=at(o,o.x,o.off||0),q=at(o,o.x+o.w,(o.off||0)+d); return x>Math.min(p[0],q[0])&&x<Math.max(p[0],q[0])&&z>Math.min(p[1],q[1])&&z<Math.max(p[1],q[1]); }); return {...V,n,openL:!!into(-1.5),openR:!!into((it.w||0)+1.5)}; }
// ledges on the wall panelling: lg how many (0 none, missing: not asked), ly the height of each from the floor, ld the depth. As on the TV wall the top one is 10 inches below the top.
export const LEDGE=7;
// the half-round design of a wall panelling (cz): 1 the panel with the half-round wood, 2 the louver on the other side of the corner, 3 both on one panel. cs: the end where the louver stands or the corner is, cb: top of the box below
export function czShelves(p){ const b=p.cb||0,H=p.h-b,y=k=>Math.round(b+H*k),L=p.cz===3?czLouver(p):0,W=p.w-L,m=q=>p.cs==='r'?{...q,x:p.w-q.x-q.w}:q; return (p.cz===2?[{x:5.6,w:Math.min(p.w-6,16),y:y(.48)}]:[{x:L+W*.3,w:W*.7-2,y:y(.74)},{x:L*.4,w:L*.6+W*.58,y:y(.48)},{x:L+W*.3,w:W*.7-2,y:y(.22)}]).map(m); }
export const czLouver=p=>Math.max(8,Math.round(p.w*.26));
export function ledges(p){ if(p.cz&&p.h!=null&&p.w!=null) return czShelves(p).map(q=>q.y); if(!p.wp||!(p.lg>0)||p.h==null) return []; const top=p.h-10,step=Math.min(18,(top-24)/p.lg); return Array.from({length:p.lg},(_,i)=>p.ly?.[i]??Math.round(top-i*step)).filter(y=>y>0&&y<p.h); }
// wall panelling left out behind the floor box (nt): the piece that is cut out, from the left end of the panelling
export function notch(r,p){ if(!p.wp||!p.nt||p.x==null||p.w==null) return null; const b=r.items.find(b=>b.type==='floorbox'&&!b.fl&&b.wall===p.wall&&!(b.off>6)&&b.x!=null&&b.w!=null&&b.h!=null&&Math.min(b.x+b.w,p.x+p.w)-Math.max(b.x,p.x)>1); if(!b) return null; const a=Math.max(b.x,p.x)-p.x,e=Math.min(b.x+b.w,p.x+p.w)-p.x; return {x:a,w:e-a,h:Math.min(b.h,(p.h??999)-6)}; }
export const openBox=it=>it.type==='wallbox'&&['p','w','g'].includes(it.vt);
export function create(s,type){
  const r=curRoom(s), it={id:s.seq++,type,w:null,h:null,d:null,wall:type==='entpanel'&&!s.facing?'front':s.wall,wallSet:false,x:null,fr:null,lift:null,on:null,beside:null,doors:null,drawers:null,shelves:null,cover:false,sk:null,ct:null,parts:[],notes:[]};
  if(type==='loft'){ const c=[...r.items].reverse().filter(x=>['wardrobe','tall','crockery','top'].includes(x.type)&&!r.items.some(y=>y.on===x.id)), p=c.find(x=>x.wall===s.wall)||(s.facing?null:c[0]); if(p){ it.on=p.id; it.wall=p.wall; } }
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

// opt.facing: the wall the phone points at, so "wardrobe 6 feet" goes there without naming the wall.
export function apply(state,text,opt={}){
  const s=clone(state); if(opt.facing){ s.wall=opt.facing; s.facing=1; } else delete s.facing;
  const changes=[], notes=[]; let maybeNew=false, undo=false;
  const done=()=>({state:s,changes,notes,maybeNew,undo,understood:changes.length>0||undo});
  const nm=String(text).match(/^\s*note[s:,\s]+(.+)$/i);
  if(nm){ const r=curRoom(s), it=findItem(s,s.target); (it||r).notes.push(nm[1].trim()); changes.push('Note on '+(it?itemName(r,it):r.name)+': '+nm[1].trim()); return done(); }
  const is=String(text).match(/^\s*unit is (?:a |an |the )?(.+?)\s*$/i); // names a unit that was added by size only
  if(is){ const ty=tokenize(is[1]).find(x=>x.k==='item')?.v, r=curRoomRO(s), u=r&&(findItem(s,s.target)?.type==='box'?findItem(s,s.target):[...r.items].reverse().find(i=>i.type==='box')); if(ty&&u){ u.type=ty; s.target=u.id; changes.push(itemName(r,u)+' named'); } return done(); }
  let t=tokenize(text); if(!t.length) return done();
  if(t.some(x=>x.k==='undo')&&!t.some(x=>['dim','num','item'].includes(x.k))){ undo=true; return done(); }
  { const i=t.findIndex(x=>x.k==='room'||x.k==='roomsize'); if(i>0&&t.slice(0,i).every(x=>['num','dim','by','sep'].includes(x.k))&&!t.slice(i+1).some(x=>x.k==='room')) t.unshift(...t.splice(i,1)); } // "16 by 16 bedroom"
  // "here 1 TV unit": a quantity, not a 1 foot width
  for(let i=t.length-2;i>=0;i--) if(t[i].k==='num'&&[1,2,3].includes(t[i].v)&&t[i+1].k==='item'&&t[i-1]?.k!=='by'&&t[i+1].v!=='door') t.splice(i,1);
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

  // Kitchen sections: join each section with its width ("2 feet cutlery" or "cutlery 2 feet")
  const T0=findItem(s,s.target), loose=s.loose; s.loose=null;
  const rm=[...t].reverse().find(x=>x.k==='room')?.v||curRoomRO(s)?.name||'', inKitchen=/kitchen|utility/i.test(rm);
  t=t.map(x=>x.k==='tb'?(inKitchen?{k:'item',v:x.v}:null):x).filter(Boolean).filter((x,i,a)=>!(x.k==='item'&&a[i-1]?.k==='item'&&a[i-1].v===x.v));
  const items=t.filter(x=>x.k==='item'), kitchenish=t.some(x=>x.k==='part')||(items.length?items.some(x=>['base','top'].includes(x.v)):['base','top'].includes(T0?.type)||(inKitchen&&!T0));
  const hasParts=t.some(x=>x.k==='part')||(!items.length&&T0?.parts?.length>0);
  if(kitchenish) for(let i=0;i<t.length;i++){ const x=t[i], prev=t[i-1];
    if(x.k==='noun'&&x.v!=='shelves') t[i]={k:'part',v:x.v==='doors'?'shutters':'drawers'};
    else if(x.k==='count'&&hasParts){ if(x.f==='drawers'&&(prev?.k==='part'?['cutlery','drawers','thali','basket','tandem'].includes(prev.v):!prev&&s.part&&T0?.parts[s.part.i]&&PARTS[T0.parts[s.part.i].t].front==='drawers')){ if(prev){ prev.n=x.v; t.splice(i--,1); } else x.toPart=true; } else if(x.f!=='shelves') t[i]={k:'part',v:x.f==='doors'?'shutters':'drawers',n:x.v}; }
  }
  if(t.some(x=>x.k==='part')){
    t=t.filter((x,i)=>x.k!=='sep'&&!(x.k==='lab'&&x.v==='w'&&(t[i-1]?.k==='part'||t[i+1]?.k==='part'||t[i-2]?.k==='part')));
    for(let a=0;a<t.length;a++){ if(!['dim','part'].includes(t[a].k)) continue;
      let b=a; while(t[b]&&['dim','part','by'].includes(t[b].k)) b++;
      let run=t.slice(a,b); if(!run.some(x=>x.k==='part')||(t[a-1]?.k==='lab')){ if(t[a-1]?.k==='lab') continue; a=b; continue; }
      const g=[]; for(const x of run){ if(x.k==='by') continue; const l=g[g.length-1]; if(x.k==='dim'&&l?.k==='dim'&&run[run.indexOf(x)-1].k==='by') l.vs.push(x); else g.push(x.k==='dim'?{k:'dim',vs:[x]}:x); }
      const keep=[], host=t[a-1]?.k==='item'&&['base','top'].includes(t[a-1].v);
      if(g[0].k==='dim'&&(g[1]?.k==='dim'||(host&&(g[0].vs.length>1||g.filter(x=>x.k==='dim').length>1||(g[1]&&!g[2]&&g[1].v==='shutters'))))) keep.push(...g.shift().vs);
      const pre=g[0]?.k==='dim';
      if(t[b]?.k==='lab'&&g[g.length-1].k==='dim'&&t[b].v!=='w'){ /* "... 34 inches height": belongs to the label */ var tail=g.pop(); } else var tail=null;
      g.forEach((x,i)=>{ if(x.k!=='part') return; const p=g[i-1], n=g[i+1], use=d=>{ d.used=true; x.w=d.vs[0].v; x.h=d.vs[1]?.v; };
        if(pre&&p?.k==='dim'&&!p.used) use(p); else if(n?.k==='dim'&&(!pre||g[i+2]?.k!=='part')) use(n); });
      const out=[]; keep.forEach((d,i)=>{ if(i) out.push({k:'by'}); out.push(d); }); out.push(...g.filter(x=>x.k==='part')); if(tail) out.push(...tail.vs);
      t.splice(a,b-a,...out); a+=out.length-1; }
  }
  const lone=t.filter(x=>x.k!=='sep').length===1&&t.find(x=>x.k==='dim');

  let target=s.target==='room'?'room':findItem(s,s.target);
  let isNew=!!opt.forceNew, edit=false, seen=false, pend=null, wallNow=null, ref=null, same=null, del=false;
  const label=it=>itemName(curRoom(s),it);
  const setDim=(f,v)=>{
    if(['sk','ct'].includes(f)){ const o=target&&target!=='room'?target:null; if(!o||!(v>=0)) return; o[f]=v; changes.push(label(o)+': '+(f==='sk'?'skirting ':'counter thickness ')+fmt(v,s.unit)); return; }
    if(!(v>0)&&!['x','fr','lift'].includes(f)) return;
    if(target==='room'||!target){
      if(!target){ if(['x','fr','lift'].includes(f)) return; target=s.target='room'; }
      const r=curRoom(s), key={w:'l',d:'w',h:'h'}[f]; if(!key) return;
      r[key]=v; r.ph=(r.ph||[]).filter(k=>k!==key); changes.push(r.name+': '+{l:'back wall',w:'side wall',h:'ceiling height'}[key]+' '+fmt(v,s.unit)); return;
    }
    if(f==='w'){ target.q={...target.q,doors:0,rest:0,side:0}; target.rest=target.space=target.mate=null; if(target.planned){ target.doors=null; target.planned=false; } }
    target[f]=v; target.ph=(target.ph||[]).filter(k=>k!==f); if(f==='x') target.fr=null; if(f==='fr') target.x=null; if(f==='lift') target.on=null;
    changes.push(label(target)+': '+({x:'from left',fr:'from right',lift:'from floor'}[f]||DIM[f])+' '+fmt(v,s.unit));
  };
  const nextField=()=>{ // for a length said without a label
    if(target==='room'||!target){ const r=curRoomRO(s); if(!r) return 'w'; return r.l==null?'w':r.w==null?'d':r.h==null?'h':'w'; }
    const T=TYPES[target.type], o=(T.order||'whd'), sum=partSum(target); if(sum!=null&&target.w==null) return ['h','d'].find(f=>target[f]==null)||'w'; return [...o].find(f=>target[f]==null&&(T.need.includes(f)||!T.need))||[...o].find(f=>target[f]==null)||o[0];
  };
  const pick=type=>{
    const r=curRoom(s), ex=r.items.filter(i=>i.type===type);
    // "left wall base unit" when the only base unit is on another wall means a further one
    const W=(!seen&&wallNow)||(s.facing&&s.wall);
    if(!edit&&!del&&!ref&&W&&ex.length&&ex.every(i=>i.wall!==W&&(i.w!=null||s.facing))) isNew=true;
    if(isNew||!ex.length){ if(del) return null; target=create(s,type); changes.push(label(target)+' added'); isNew=false; }
    else { const near=s.facing?ex.filter(i=>i.wall===s.wall):[]; target=near.find(i=>i.id===s.target)||near[near.length-1]||ex.find(i=>i.id===s.target)||ex[ex.length-1]; s.target=target.id; if(!edit) target._again=true; }
    if(wallNow){ target.wall=wallNow; target.wallSet=true; if(target.on) target.on=null; wallNow=null; }
    return target;
  };
  // "7 feet width 8 feet height" (label after) vs "width 7 feet height 8 feet" (label before): look at how this stretch ends
  const postfix=i=>{ let last=null; for(let j=i;t[j]&&['lab','dim','by'].includes(t[j].k);j++) if(t[j].k!=='by') last=t[j].k; return last==='lab'; };
  const labelledAt=i=>t[i]?.k==='lab'&&!t[i].used?t[i]:null;

  if(lone&&target&&target!=='room'&&s.part?.id===target.id&&target.parts[s.part.i]&&target.parts[s.part.i].w==null&&target.parts[s.part.i].t!=='shutters'){ const p=target.parts[s.part.i]; p.w=lone.v; changes.push(label(target)+': '+PARTS[p.t].label.toLowerCase()+' '+fmt(p.w,s.unit)); return done(); }
  if(lone&&kitchenish){ const f=nextField(), rr=curRoomRO(s), o=target&&target!=='room'?target:null, k=o?f:{w:'l',d:'w',h:'h'}[f]; if(rr) s.loose={id:o?.id??null,f:k,prev:(o||rr)[k],v:lone.v}; }
  for(let i=0;i<t.length;i++){ const x=t[i];
    if(x.k==='cover'){ if(target&&target!=='room'){ target.cover=true; changes.push(label(target)+': shutter covering only'); } continue; }
    if(x.k==='part'){
      const R=curRoom(s), want=PARTS[x.v].top?'top':null, ok=target&&target!=='room'&&(!s.facing||target.wall===s.wall||i>0||!x.w)&&(want?target.type===want:['base','top'].includes(target.type));
      if(!ok){ const ex=[...R.items].reverse().find(i=>i.type===(want||'base')&&(wallNow?i.wall===wallNow:!s.facing||i.wall===s.wall)); if(ex) target=ex; else { if(del||edit) continue; target=create(s,want||'base'); if(wallNow) target.wallSet=true; changes.push(label(target)+' added'); } s.target=target.id; }
      const same_=target.parts.map((p,i)=>[p,i]).filter(([p])=>p.t===x.v), last=same_[same_.length-1], nm=PARTS[x.v].label;
      seen=true;
      if(del){ if(last){ target.parts.splice(last[1],1); changes.push(label(target)+': '+nm.toLowerCase()+' removed'); } s.part=null; del=false; continue; }
      if(x.w==null&&x.v!=='shutters'&&loose&&(loose.f==='w'||loose.id==null)&&i===0&&!last?.[0]?.fresh){ const o=loose.id==null?R:R.items.find(y=>y.id===loose.id); if(o&&o[loose.f]===loose.v){ o[loose.f]=loose.prev; x.w=loose.v; } }
      let p; if(last&&(edit||(last[0].w==null&&(x.w!=null||x.n!=null)))){ p=last[0]; if(x.w!=null)p.w=x.w; if(x.n!=null)p.n=x.n; s.part={id:target.id,i:last[1]}; }
      else { p={t:x.v,w:x.w??null,n:x.n??null}; target.parts.push(p); s.part={id:target.id,i:target.parts.length-1}; }
      if(x.h&&target.h==null) target.h=x.h;
      changes.push(label(target)+': '+nm.toLowerCase()+(p.w!=null?' '+fmt(p.w,s.unit):'')+(p.n?' ('+p.n+')':'')); continue;
    }
    if(x.k==='count'&&x.toPart){ const p=target.parts[s.part.i]; p.n=x.v; changes.push(label(target)+': '+PARTS[p.t].label.toLowerCase()+' ('+x.v+')'); continue; }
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
      // a finished wardrobe is on the list and a full new size is said: that is one more, not a correction
      if(!edit&&!del&&t[i+1]?.k==='dim'&&t[i+2]?.k==='by'){ const R=curRoom(s), ex=R.items.filter(y=>y.type===x.v); if(ex.length&&ex.every(y=>!missing(R,y).length)) isNew=true; }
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
      let ni=i+1; while(!seen&&(t[ni]?.k==='dim'||t[ni]?.k==='lab'||t[ni]?.k==='by')) ni++; const n=t[ni]; // "4 feet, 7 feet height ... wardrobe", "7 by 8 wardrobe" vs "8 feet, loft 2 feet"
      if(!seen&&(n?.k==='item'||n?.k==='new'&&t[ni+1]?.k==='item')&&(!t.slice(ni+1).some(y=>y.k==='dim')||chain.length>1&&!(target==='room'?curRoom(s).l==null:target&&target.w==null&&target.h==null))) (pend??=[]).push(go); else go();
      continue;
    }
  }
  if(del){ const it=findItem(s,s.target); if(it){ const r=curRoom(s), n=label(it); r.items=r.items.filter(y=>y!==it); r.items.forEach(y=>{ if(y.on===it.id)y.on=null; if(y.beside===it.id)y.beside=null; }); s.target=null; changes.push(n+' removed'); } }
  s.rooms.forEach(r=>r.items.forEach(i=>delete i._again));
  if(!changes.length&&target&&target!=='room'&&seen) changes.push(label(target)+' selected');
  return done();
}

// Width of a unit when every section in it was measured but the total was not said.
export function partSum(it){ return it.parts?.length&&it.parts.every(p=>p.w!=null)?it.parts.reduce((a,p)=>a+p.w,0):null; }
// Things standing on a slab: centre measured from its left end as you face the wall.
export const FIX={sink:{label:'Wash basin',w:24,d:18},hob:{label:'Stove',w:28,d:20}};
// concealed LED strip under the top boxes: everywhere except a chimney and a box that stands on the slab
export const ledRun=(it,w)=>w-(it.parts||[]).filter(p=>p.t==='chimney'||p.t==='none'||p.gp!=null&&p.gp<1).reduce((a,p)=>a+(p.w||0),0);
export function autoCount(w){ if(w<=21) return 1; let best=1,b=1e9; for(let n=1;n<60;n++){ const c=Math.abs(w/n-DOOR)+(n%2?2:0); if(c<b-1e-9){b=c;best=n;} } return best; }
// Doors of one standing or hanging unit: the number he chose for this width, else one door up to 2 feet.
export const LEAF=['wallbox','boxunit','tall','crockery','pantry'];
// Every kind of unit has its own colour in the 3D, so each one is known at once when the walkthrough is made. These are not the finishes.
export const UNITCOL={base:['green','#8fa491'],top:['cream','#e6dfd0'],pantry:['mustard yellow','#d8a23e'],tall:['blue','#4d7fb8'],boxunit:['brick red','#b8736a'],wallbox:['violet','#a981c4'],crockery:['teal','#2f9c86']};
export const PLATE=['pink','#e58bb0']; // plate rack in the top row
export const colourKey=r=>Object.keys(UNITCOL).filter(t=>r.items.some(i=>i.type===t&&!openBox(i))).map(t=>({base:'Units below the slab',top:'Top boxes'}[t]||TYPES[t].label)+' = '+UNITCOL[t][0]).concat(r.items.some(i=>i.parts?.some(p=>p.t==='plate'))?['Plate rack = '+PLATE[0]]:[]).join(', ');
export const unitDoors=(it,w)=>it.doors&&!(it.dfor!=null&&Math.abs(it.dfor-w)>.6)?it.doors:LEAF.includes(it.type)&&w<=24.5?1:autoCount(w);
// Sections with positions. Sections without a width share what is left; "left" is width nobody has assigned yet.
export function sections(it,total){
  const fixed=it.parts.reduce((a,p)=>a+(p.w||0),0), open=it.parts.filter(p=>p.w==null).length, rest=total-fixed; let x=0;
  const list=it.parts.map(p=>{ const w=p.w??Math.max(0,rest/open), P=PARTS[p.t], q={p,x:p.x??x,w,auto:p.w==null,n:p.n??(['doors','masala','glass','lowopen'].includes(P.front)?autoCount(w):P.n??1),counted:p.n==null}; x+=w; return q; });
  return {list,left:open?0:Math.max(0,rest),over:rest<-.13?-rest:(open&&rest<=.13?Math.max(.01,-rest):0)};
}
// Shutters of a unit without sections: the number said, else the same as the unit below a loft, else calculated.
export function shutterCount(r,g){ const it=g.it; if(it.type==='pantry') return unitDoors(it,g.w); if(!FRONTED.includes(it.type)||it.parts?.length) return 0; if(it.doors&&it.dfor==null) return it.doors; if(it.drawers||it.shelves) return 0; if(LEAF.includes(it.type)) return unitDoors(it,g.w);
  const p=it.type==='loft'&&g.P?.it; if(p?.doors&&Math.abs(g.w-g.P.w)<.1) return p.doors; return autoCount(g.w); }
// Shutter sizes in words. A height is given only when everything it depends on was measured.
export function shutterLines(r,g,u){ const it=g.it, f=v=>fmt(v,u), W=!g.miss.includes('w'), out=[];
  const base=it.type==='base', H=g.miss.includes('h')?null:g.h; let hh=H==null||it.drawers&&!it.parts?.length?null:base?(it.sl?it.h:it.sk!=null&&it.ct!=null?H-it.sk-it.ct:null):H-(it.sk||0); const h0=hh, size=w=>f(w)+(hh?' × '+f(hh):' wide');
  if(!W) return out;
  if(it.parts?.length){ const S=sections(it,g.w); for(const q of S.list){ const P=PARTS[q.p.t], gl=['masala','glass'].includes(P.front), lo=P.front==='lowopen', n=P.front==='doors'||gl?q.n:0, dn=it.type==='top'&&q.p.dn||0; if(h0) hh=h0+dn; if(lo){ const o=Math.min(q.p.od||12,(hh||36)-8); out.push(P.label+' '+f(q.w)+(hh?': open '+f(o)+', closed '+f(hh-o)+' above':'')+', '+q.n+(q.n>1?' shutters':' shutter')); continue; } if(dn&&hh) out.push('Next box: height '+f(hh)+(q.p.gp<.1?', stands on the slab':', '+f(q.p.gp)+' above the slab'));
      if(q.w<=0) out.push(P.label+': no width left'); else if(q.p.t==='scorner') out.push('S corner '+f(q.w)+': door '+size(q.p.dw||q.w)+(q.p.dm?', dummy '+f(q.p.dm):'')+', S trays inside the corner come out from this door'); else if(q.p.s===2) out.push('Dummy '+f(q.w)+' at the corner'); else if(q.p.t==='tandem') out.push('Tandem '+f(q.w)+': '+q.n+' boxes (cutlery, thali'+(q.n>2?', +'+(q.n-2):'')+')'); else if(q.p.t==='basket'&&q.p.n) out.push('Open wicker basket '+f(q.w)+': '+q.n+' baskets'); else if(q.p.s) out.push('Below wash basin '+f(q.w)+': '+q.n+(q.n>1?' shutters, each ':' shutter, ')+size(q.w/q.n)+(q.counted?' (calculated)':'')); else out.push(P.label+(q.p.cm?' '+q.p.cm+' cm, place':'')+' '+f(q.w)+(q.auto?' (balance width)':'')+(n?': '+n+(gl?' glass':'')+(n>1?' shutters, each ':' shutter, ')+size(q.w/n)+(q.counted?' (calculated)':'')+(gl?', concealed light inside':''):q.p.n?': '+q.p.n:'')); }
    for(const q of S.list) if(q.p.hd&&q.n===1) out.push('Single shutter '+f(q.w)+': handle on the '+(q.p.hd==='l'?'left, opens to the right':'right, opens to the left'));
    hh=h0; if(it.type==='top'){ const L=ledRun(it,g.w); if(L>1) out.push('Concealed LED strip below the boxes: '+f(L)); } if(S.left>.13) out.push('Not decided: '+f(S.left)); }
  else { const n=shutterCount(r,g); if(n) out.push(n+(n>1?' shutters, each ':' shutter, ')+size(g.w/n)+(it.doors?'':' (calculated)')); }
  if(base&&it.h!=null&&hh==null&&out.length) out.push('Say skirting and granite thickness to get the shutter height');
  return out; }

// What to ask for next, in the order things are measured.
export function missing(r,it){ const T=TYPES[it.type], p=it.on&&r.items.find(x=>x.id===it.on);
  return [...(T.order||'whd')].filter(f=>T.need.includes(f)&&it[f]==null&&!(it.cover&&f==='d')&&!(it.same!=null&&r.items.find(x=>x.id===it.same)?.[f]!=null)&&!(f==='w'&&partSum(it)!=null)&&!(it.type==='loft'&&f==='w'&&p&&(p.w??partSum(p))!=null)); }
export function prompt(s){
  const r=curRoomRO(s); if(!r) return 'Say the room first, like “Kitchen”';
  const it=findItem(s,s.target);
  if(it){ const m=missing(r,it), q=s.part?.id===it.id?it.parts[s.part.i]:null; if(q&&q.w==null&&q.t!=='shutters') return PARTS[q.t].label+' width?'; if(m.length) return itemName(r,it)+' '+DIM[m[0]]+'?'; if(it.parts?.length&&it.w!=null){ const l=sections(it,it.w).left; if(l>.13) return fmt(l,s.unit)+' left. What comes there?'; } }
  if(s.target==='room'){ if(r.l==null) return r.name+' size? Or say an item'; if(r.w==null) return 'Side wall length?'; if(r.h==null) return 'Ceiling height?'; }
  const o=r.items.find(i=>missing(r,i).length); if(o) return 'Still needed: '+itemName(r,o)+' '+missing(r,o).map(f=>DIM[f]).join(', ');
  return r.items.length?'Say the next item':'Say an item, like “wardrobe 7 by 8”';
}

// Positions. Side walls run from the back corner (c) towards the entrance. "From left" = as you face that wall.
export function layout(r){
  const out=new Map(), warn=[];
  const size=it=>{ const T=TYPES[it.type], p=it.on!=null?r.items.find(x=>x.id===it.on):null, P=p&&out.get(p.id), g={it,miss:missing(r,it)};
    const stack=P&&!['top','shelf','window','mirror','ac','switch','panel','entpanel'].includes(it.type);
    const M=it.same!=null?r.items.find(x=>x.id===it.same):null;
    g.off=it.off||0; // standing away from its wall, such as an island
    g.w=it.w??partSum(it)??(P&&stack?P.w:T.w); g.d=it.d??M?.d??(P&&stack?P.d:T.d); g.h=it.h!=null?it.h+(it.sl||0):M?.h??(T.full&&r.h?r.h:T.h); // sl: slab thickness on top of a base whose height is measured below the slab
    g.y=it.lift??(it.rc?84:stack?P.y+P.h:(T.lift??0)); if(it.type==='beam'&&it.lift==null&&r.h) g.y=r.h-g.h; g.P=P||null; return g; };
  const place=(wall,start,len)=>{ // along-wall coordinate; back/right/front measured from the viewer's left, left wall from the back corner
    for(const it of r.items.filter(i=>i.wall===wall)){ const g=size(it); const rev=wall==='left';
      const L=len; let a=null;
      if(it.x!=null) a=rev?(L!=null?L-it.x-g.w:null):it.x; else if(it.fr!=null) a=rev?it.fr:(L!=null?L-it.fr-g.w:null);
      const B=it.beside!=null?out.get(it.beside):null;
      if(a==null&&g.P&&g.P.it.wall===wall) a=g.P.a+(it.ox==null?0:rev?g.P.w-it.ox-g.w:it.ox); if(a==null&&B&&B.it.wall===wall) a=B.a+B.w;
      if(a==null){ a=start(g); for(const o of out.values()) if(o.it.wall===wall&&!o.off&&o.y<g.y+g.h-.01&&g.y<o.y+o.h-.01&&!TYPES[o.it.type].point) a=Math.max(a,o.a+o.w); if(TYPES[it.type].point) a=Math.min(a,12); }
      g.a=a; out.set(it.id,g); } };
  place('back',()=>0,r.l);
  const on=w=>[...out.values()].filter(g=>g.it.wall===w), ext=w=>Math.max(0,...on(w).map(g=>g.a+g.w));
  const corner=side=>g=>Math.max(0,...on('back').filter(o=>(side==='left'?o.a<1:o.a+o.w>L-1)&&o.y<g.y+g.h-.01&&g.y<o.y+o.h-.01).map(o=>o.d));
  let L=r.l??Math.max(ext('back'),r.items.length?72:120);
  place('left',corner('left'),r.w); place('right',corner('right'),r.w);
  place('front',()=>0,r.l); if(r.l==null) L=Math.max(L,ext('front'));
  const W=r.w??Math.max(ext('left'),ext('right'),60,...[...out.values()].map(g=>g.d)), H=r.h??Math.max(108,...[...out.values()].map(g=>g.y+g.h));
  for(const g of out.values()) if(g.it.parts?.length&&!g.miss.includes('w')){ const S=sections(g.it,g.w); if(S.over>.13) warn.push({id:g.it.id,over:S.over,what:itemName(r,g.it)+': the sections are more than its width by '}); else if(S.over) warn.push({id:g.it.id,over:0,none:1,what:itemName(r,g.it)+': no width left for the last section'}); }
  for(const g of out.values()){ const n=itemName(r,g.it), wl=['back','front'].includes(g.it.wall)?r.l:r.w;
    if(g.it.x==null&&g.it.fr==null&&[...out.values()].some(o=>o!==g&&o.it.wall===g.it.wall&&o.a<g.a&&o.miss.includes('w'))) continue; // position rests on an unmeasured width
    if(wl!=null&&g.a+g.w>wl+.13&&g.it.w!=null) warn.push({id:g.it.id,over:g.a+g.w-wl,what:n+' goes past the '+WALLS[g.it.wall].toLowerCase()+' by '});
    else if(g.a<-.13) warn.push({id:g.it.id,over:-g.a,what:n+' goes past the '+WALLS[g.it.wall].toLowerCase()+' by '});
    if(r.h!=null&&g.y+g.h>r.h+.13&&g.it.h!=null) warn.push({id:g.it.id,over:g.y+g.h-r.h,what:n+' is above the ceiling by '}); }
  return {L,W,H,items:[...out.values()].filter(g=>!g.it.nb),warn};
}
// Louver strips and header on a TV panel, in panel inches from the left and from the bottom
export function dressing(it,w,h){ const t=it.tp,hd=t?.hd?.h?{x:0,w,h:Math.min(t.hd.h,h)}:null,lh=h-(hd?.h||0),v=t?.lv?.w?Math.min(t.lv.w,w):0,at=t?.lv?.at; return {hd,lv:v&&at?({l:[0],r:[w-v],m:[(w-v)/2],b:[0,w-v],f:[0]}[at]||[]).map(x=>({x,w:v,h:lh})):[]}; }
export const sqft = g => TYPES[g.it.type].sq&&!g.miss.includes('h')&&!g.miss.includes('w') ? g.w*(g.h-(g.it.sl||0))/144 : null;

export function summary(s){
  const lines=['*'+(s.name||'Site')+' – measurements*'];
  for(const r of s.rooms){ lines.push('','*'+r.name+'*'); const f=v=>fmt(v,s.unit);
    if(r.l!=null||r.w!=null||r.h!=null) lines.push('Room: '+[['l','back wall '],['w','side wall '],['h','ceiling ']].filter(([k])=>r[k]!=null).map(([k,n])=>n+f(r[k])+(r.ph?.includes(k)?' (from photo, check with tape)':'')).join(', '));
    layout(r).items.sort((a,b)=>r.items.indexOf(a.it)-r.items.indexOf(b.it)).forEach((g,i)=>{ const it=g.it, T=TYPES[it.type];
      const dims=['w','h','d'].filter(k=>it[k]!=null||(T.need.includes(k)&&!g.miss.includes(k)&&!(it.cover&&k==='d'))).map(k=>k.toUpperCase()+' '+(k==='h'&&it.sl?f(it.h)+' below the slab':f(g[k]))+(it.ph?.includes(k)?' (from photo, check with tape)':''));
      const a=sqft(g), x=[...dims,...(it.rc?['shutters on the concrete loft']:it.cover?['shutter covering only']:[]),...['doors','drawers','shelves'].filter(k=>it[k]).map(k=>it[k]+' '+k.replace('doors','shutters'))];
      if(a) x.push(a.toFixed(2)+' sq.ft'); x.push(WALLS[it.wall].toLowerCase());
      if(it.x!=null) x.push(f(it.x)+' from left'); if(it.fr!=null) x.push(f(it.fr)+' from right'); if(it.lift!=null) x.push(f(it.lift)+' from floor');
      lines.push((i+1)+'. '+itemName(r,it)+': '+x.join(', ')+(g.miss.length?' — NOT MEASURED: '+g.miss.map(k=>DIM[k]).join(', '):'')); for(const x of it.fix||[]) lines.push('   • '+FIX[x.t].label+': centre '+f(x.at)+' from left'); const mica=it.mc&&(it.mc.name||it.mc.n)?[...new Set([it.mc.name,it.mc.n].filter(Boolean))].join(', '):''; if(pergola(it)) lines.push('   • Pergola partition on top: '+f(it.pg-it.h)+' high, up to '+f(it.pg)+' from the floor. Open above it.'); if(mica) lines.push('   • '+(openBox(it)?'Colour: ':'Mica: ')+mica); if(it.tp&&!g.miss.length){ const D=dressing(it,g.w,g.h); D.lv.forEach(v=>lines.push('   • Louver panel '+f(v.w)+' × '+f(v.h))); if(D.hd) lines.push('   • Header panel '+f(D.hd.w)+' × '+f(D.hd.h)); } if(it.wp) ledges(it).forEach((y,i)=>lines.push('   • Ledge '+(i+1)+': '+f(g.w)+' long, '+f(it.ld||LEDGE)+' deep, '+f(y)+' from the floor')); if(openBox(it)){ if(!g.miss.length) { const c=boxCells(it),v=c.length-1; lines.push('   • '+(it.of==='g'?'Box with glass shutters':it.of==='h'?'Box with HDHMR shutters':it.cf?'Open box with single shutter':'Open box, no shutters')+': '+f(g.h)+' high'); if(v) lines.push('   • '+v+(v>1?' vertical partitions':' vertical partition')+(it.cw?', sections from the left: '+boxSecs(it,g.w).map(q=>f(q.w)).join(', '):'')); if(it.dl||it.dr) lines.push('   • Closed dummy in the '+(it.dl?it.dr?'two corners':'left corner':'right corner')+': '+f(Math.max(it.dl||0,it.dr||0))+' wide, for the ledge'); if(c.some(n=>n)) lines.push('   • Shelves: '+(new Set(c).size>1?c.join(', ')+' in the sections from the left':c[0]+(v?' in each section':''))); if(it.cf) boxFronts(it).forEach((v,i)=>{ if(v!=='o') lines.push('   • Single '+(v==='g'?'glass':'HDHMR')+' shutter'+(c.length>1?' on section '+(i+1)+' from the left':'')+', '+f(boxSecs(it,g.w)[i].w)+' wide, handle '+(it.ch?.[i]==='l'?'left':'right')); }); if(it.of) lines.push('   • '+doorsOf(r,{...it,w:g.w}).n+' shutters'); } } else if(it.type==='wallbox'&&it.vt&&!g.miss.length){ const n=unitDoors(it,g.w),o=it.vt==='o'?it.oh||12:0; if(o) lines.push('   • Open box below: '+f(o)+' high'); lines.push('   • Closed box'+(o?' above':'')+': '+f(g.h-o)+' high, '+n+(n>1?' shutters, each ':' shutter, ')+f(g.w/n)+' × '+f(g.h-o),'   • Concealed LED strip below: '+f(g.w)); } if(it.type==='boxunit'&&it.oh!=null&&!g.miss.length){ const n=unitDoors(it,g.w); lines.push('   • Open box below: '+f(it.oh)+' high','   • Closed box on top: '+f(g.h-it.oh)+' high, '+n+(n>1?' shutters, each ':' shutter, ')+f(g.w/n)+' × '+f(g.h-it.oh)); } if(FRONTED.includes(it.type)) shutterLines(r,g,s.unit).forEach(n=>lines.push('   • '+n)); it.notes.forEach(n=>lines.push('   Note: '+n)); });
    { const K=!r.th&&colourKey(r); if(K&&r.items.some(i=>i.sl!=null||['pantry','tall','boxunit','wallbox','crockery'].includes(i.type))) lines.push('Colours in the 3D (only to know the units, not the finish): '+K); }
    r.notes.forEach(n=>lines.push('Note: '+n)); }
  return lines.join('\n');
}

// Sizes that can take a photo measurement, the one being asked for first.
export function sizeTargets(s){ const r=curRoomRO(s), out=[], R=r?.name||'Room';
  const it=findItem(s,s.target), its=r?[...(it?[it]:[]),...r.items.filter(i=>i!==it).reverse()]:[], room=[['l','back wall'],['w','side wall'],['h','ceiling height']].map(([k,n])=>({key:'r:'+k,label:R+' '+n,done:r?.[k]!=null}));
  const list=its.flatMap(i=>['w','h','d'].filter(k=>!TYPES[i.type].point).map(k=>({key:i.id+':'+k,label:itemName(r,i)+' '+DIM[k],done:i[k]!=null||!missing(r,i).includes(k)})));
  const all=it?[...list,...room]:[...room,...list]; return [...all.filter(x=>!x.done),...all.filter(x=>x.done)]; }
export function setSize(state,key,v){ const s=clone(state), [a,k]=key.split(':'), o=a==='r'?curRoom(s):findItem(s,+a); if(!o) return state; o[k]=v; o.ph=[...new Set([...(o.ph||[]),k])]; s.target=a==='r'?'room':o.id; s.part=null; s.loose=null; return s; }

// "it is 3 feet width and 2 feet height" while pointing: a unit he has not named yet, not the room and not the last unit.
export function unnamed(state,text){
  const t=tokenize(text), n=t.filter(x=>x.k==='dim'||x.k==='num').length; if(n<2||n>3||t.some(x=>['item','part','room','roomsize','roomh','wall','edit','del','undo','same','ref','noun'].includes(x.k)||(x.k==='lab'&&!'whd'.includes(x.v)))) return false;
  const r=curRoomRO(state), it=findItem(state,state.target); return !(it&&missing(r,it).filter(f=>f!=='d').length); }
// hl: a handleless room. The doors open by a 45 degree cut; only the crockery (glass display), the tall unit and the pantry keep a handle.
export const gripless=(r,it,part='')=>!!r?.hl&&!['tall','pantry','crockery','fridge'].includes(it.type)&&part!=='glass';
