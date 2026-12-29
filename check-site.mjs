// Source test for /site/ (spoken measurements -> state -> positions). Not a visual or microphone test.
import assert from 'node:assert/strict';
import {act,clean,RULES} from './dist/site/brain.js';
import {floorHit,Spots,WALL} from './dist/site/ar.js';
import {read,Steady} from './dist/site/hand.js';
import {heading,turn,wallAt} from './dist/site/pan.js';
import {settle,question,choose,answer,doorPlans} from './dist/site/advise.js';
import {length,spread,convex} from './dist/site/measure.js';
import {unnamed,setSize,sizeTargets,sections,shutterLines,apply,newState,layout,summary,fmt,prompt,sqft} from './dist/site/parse.js';
const run=(...u)=>u.reduce((s,t)=>apply(s,t).state,newState('Test'));
const it=(s,type,n=0)=>s.rooms[s.cur].items.filter(i=>i.type===type)[n];
const dims=i=>[i.w,i.h,i.d];
let n=0; let bad=0; const eq=(a,b,m)=>{n++;try{assert.deepEqual(a,b)}catch{bad++;console.log('FAIL',m||new Error().stack.split('\n')[2].trim(),JSON.stringify(a),'expected',JSON.stringify(b))}};
// phrasing variants of the same size
for(const t of ['wardrobe 7 by 8 depth 2 feet','wardrobe 7 feet by 8 feet by 2 feet','wardrobe width 7 feet height 8 feet depth 2 feet','wardrobe 7 feet width 8 feet height 2 feet depth','Wardrobe seven feet by eight feet by two feet.','wardrobe 84 inches by 96 inches by 24 inches','wardrobe 84 by 96 by 24 inches',"wardrobe 7' x 8' x 2'",'wardrobe 7x8x2','7 by 8 wardrobe depth 2 feet','wardrobe agalam 7 adi uyaram 8 adi aazham 2 adi','வார்ட்ரோப் ஏழு அடி அகலம் எட்டு அடி உயரம் இரண்டு அடி ஆழம்','wardrobe 7 into 8 into 2','wardrobe 7 fit by 8 fit death to feet'])
  eq(dims(it(run(t),'wardrobe')),[84,96,24],t);
for(const [t,v] of [['7 feet 6 inches',90],['7 and a half feet',90],['7 1/2 feet',90],['7½ feet',90],['7.5 feet',90],['7 point 5 feet',90],['seven feet six inch',90],["7'6\"",90],['7 feet 6',90],['ezhara adi',90],['7 feet 6 and a half inches',90.5],['7 ft 3/4 inch',84.75],['90 inches',90],['90',90],['2286 mm',90],['eighty four inches',84],['7 foot and 6 inches',90],['7 feet and a half',90]])
  eq(Math.round(it(run('wardrobe width '+t),'wardrobe').w*100)/100,v,t);
// one size at a time, answering the prompt
let s=run('bedroom 12 by 10','height 10 feet','wardrobe','7 feet','8 feet','2 feet','loft 2 feet','4 shutters');
eq([s.rooms[0].l,s.rooms[0].w,s.rooms[0].h],[144,120,120]); eq(dims(it(s,'wardrobe')),[84,96,24]); eq(it(s,'loft').h,24); eq(it(s,'loft').doors,4);
let g=layout(s.rooms[0]); const L=g.items.find(x=>x.it.type==='loft'); eq([L.a,L.y,L.w,L.d],[0,96,84,24]); eq(g.warn.length,0); eq(sqft(L),14);
eq(prompt(run('bedroom 12 by 10 by 10','wardrobe 7 feet')),'Wardrobe height?');
// several items in one breath
s=run('master bedroom wardrobe 7 by 7 depth 2 feet 4 doors 2 drawers loft 3 feet dressing unit 2 by 7');
eq(s.rooms[0].name,'Master bedroom'); eq(dims(it(s,'wardrobe')),[84,84,24]); eq([it(s,'wardrobe').doors,it(s,'wardrobe').drawers],[4,2]); eq(it(s,'loft').h,36); eq(dims(it(s,'dresser')),[24,84,null]);
eq(layout(s.rooms[0]).items.find(x=>x.it.type==='dresser').a,84,'next item sits beside the last');
s=run('four door wardrobe 6 by 7'); eq(it(s,'wardrobe').doors,4); eq(dims(it(s,'wardrobe')),[72,84,null]);
s=run('wardrobe with 4 doors with 7 feet'); eq([it(s,'wardrobe').doors,it(s,'wardrobe').w],[4,84]);
s=run('wardrobe 7 feet','8 feet loft 2 feet'); eq([it(s,'wardrobe').h,it(s,'loft').h],[96,24]);
// corrections, second item, delete, undo
s=run('wardrobe 7 by 8','wardrobe height 7 and a half feet'); eq(dims(it(s,'wardrobe')),[84,90,null]); eq(s.rooms[0].items.length,1);
s=run('wardrobe 7 by 8','another wardrobe 5 by 8'); eq([it(s,'wardrobe').w,it(s,'wardrobe',1).w],[84,60]);
let r=apply(run('wardrobe 7 by 8'),'wardrobe 5 by 8'); eq(r.maybeNew,true); r=apply(run('wardrobe 7 by 8'),'wardrobe 5 by 8',{forceNew:true}); eq(r.state.rooms[0].items.length,2);
s=run('wardrobe 7 by 8','loft 2 feet','delete loft'); eq(s.rooms[0].items.length,1); eq(apply(s,'undo').undo,true); eq(apply(s,'hello good morning').understood,false);
// walls and positions
s=run('kitchen','back wall 12 feet','left wall 10 feet','base unit 12 feet by 34 inches depth 2 feet','top unit 12 by 2 depth 1 feet','left wall base unit'); eq([s.rooms[0].l,s.rooms[0].w],[144,120]); eq(it(s,'top').wall,'back');
s=run('hall 14 by 12','window 4 by 4 from left 3 feet from floor 3 feet'); eq([it(s,'window').x,it(s,'window').lift],[36,36]);
s=run('hall 14 by 12','window 4 by 4, 3 feet from left, 2 feet from floor'); eq([it(s,'window').x,it(s,'window').lift],[36,24]);
s=run('bedroom 12 by 10','left wall wardrobe 7 by 8 depth 2 feet'); g=layout(s.rooms[0]).items[0]; eq(g.it.wall,'left'); eq(g.a,0);
s=run('bedroom 12 by 10','wardrobe 7 by 8 depth 2 feet','new wardrobe 5 by 8 depth 2 feet left wall'); eq(layout(s.rooms[0]).items.find(x=>x.it.wall==='left').a,24,'clears the corner');
s=run('bedroom 2','wardrobe 7 by 8','bedroom 3','wardrobe 6 by 8','bedroom 2'); eq(s.rooms.length,2); eq(it(s,'wardrobe').w,84);
s=run('wardrobe 7 by 8 depth 2 feet','shoe rack beside wardrobe same depth'); eq(it(s,'shoe').d,24);
s=run('kitchen','base unit 12 feet','left wall base unit 6 feet'); eq([it(s,'base').wall,it(s,'base',1).wall],['back','left']);
s=run('kitchen left wall 9 feet','base unit 6 feet'); eq([s.rooms[0].l,s.rooms[0].w,it(s,'base').wall],[null,108,'back']);
s=run('left wall wardrobe 6 by 7 loft 2 feet right wall window 4 by 4'); eq([it(s,'wardrobe').wall,it(s,'loft').wall,it(s,'window').wall],['left','left','right']);
// checks against the room, and unmeasured sizes stay marked
s=run('bedroom 6 by 10 by 9','wardrobe 7 by 8','loft 2 feet'); eq(layout(s.rooms[0]).warn.length>=2,true); assert.match(summary(s),/NOT MEASURED: depth/);
s=run('wardrobe 7 by 8','note beam above the door'); eq(it(s,'wardrobe').notes,['beam above the door']);
eq([fmt(90),fmt(90.5),fmt(6),fmt(90,'mm'),fmt(90,'in')],[`7' 6"`,`7' 6½"`,`0' 6"`,'2286 mm','90"']);
// kitchen walk-through: sections, balance width, calculated shutters
const parts=(s,k='base',n=0)=>it(s,k,n)?.parts.map(p=>[p.t,p.w]);
const want=[['cutlery',24],['basket',24],['oil',12],['shutters',null]];
for(const u of [['kitchen','base unit 10 feet by 34 inches depth 2 feet','2 feet cutlery 2 feet basket 1 feet oil pull out and here only shutters'],
 ['kitchen','counter 10 feet by 34 inches depth 2 feet','cutlery 2 feet basket 2 feet oil pullout 1 foot here is only the shutters'],
 ['kitchen','base unit 10 feet height 34 inches depth 2 feet','this size is 2 feet it should be the cutlery','2 feet it should be the basket','1 feet it should be the oil pull out','and here is only the shutters'],
 ['kitchen','base unit 10 feet height 34 inches depth 2 feet','cutlery','2 feet','basket','2 feet','oil pull out','1 foot','only shutters'],
 ['kitchen','base unit 10 feet height 34 inches depth 2 feet','2 feet','this should be the cutlery','2 feet','it should be the basket','1 foot','oil pull out','only shutters'],
 ['kitchen base unit 10 feet by 34 inches cutlery 2 feet basket 2 feet oil pull out 1 feet only shutters','depth 2 feet']]){
  s=run(...u); eq(parts(s),want,u.join(' / ')); eq(dims(it(s,'base')),[120,34,24],u.join(' / ')); g=layout(s.rooms[0]).items[0]; const S=sections(g.it,g.w); eq([S.list[3].x,S.list[3].w,S.list[3].n],[60,60,4],u.join(' / ')); }
eq(shutterLines(s.rooms[0],g,'ft')[3],'Shutters 5\' 0" (balance width): 4 shutters, each 1\' 3" wide (calculated)');
s=run('kitchen','base unit 10 feet by 34 inches depth 2 feet','cutlery 2 feet','2 shutters 3 feet','skirting 4 inches','granite 1 inch'); eq(parts(s),[['cutlery',24],['shutters',36]]); eq(shutterLines(s.rooms[0],layout(s.rooms[0]).items[0],'ft'),['Cutlery 2\' 0"','Shutters 3\' 0": 2 shutters, each 1\' 6" × 2\' 5"','Not decided: 5\' 0"']);
s=run('kitchen','cutlery 2 feet','basket 2 feet','sink 3 feet'); eq(layout(s.rooms[0]).items[0].w,84,'total comes from the sections'); eq(it(s,'base').w,null); eq(prompt(s),'Base unit height?');
s=run('kitchen','base unit 4 feet','cutlery 2 feet basket 3 feet'); eq(layout(s.rooms[0]).warn[0].over,12);
s=run('kitchen','base unit 10 feet','cutlery 2 feet','basket 2 feet','change cutlery 2 and a half feet','delete basket','cutlery 3 drawers'); eq(it(s,'base').parts[0].w,30); eq(parts(s).some(p=>p[0]==='basket'),false);
s=run('kitchen','base unit 10 feet','cutlery 2 feet','top 10 feet by 2 feet only shutters','loft 2 feet'); eq(parts(s),[['cutlery',24]]); eq(parts(s,'top'),[['shutters',null]]); eq(dims(it(s,'top')),[120,24,null]); eq(it(s,'loft').on,it(s,'top').id);
s=run('kitchen','base unit 10 feet','cutlery 2 feet','left wall base unit 6 feet','sink 3 feet only shutters'); eq(parts(s,'base',1),[['sink',36],['shutters',null]]); eq(parts(s),[['cutlery',24]]);
// bedroom walk-through in his words
s=run('bedroom','here it is a 6.5 into 7 wardrobe then a top with a loft covering then bay window sitting'); eq(dims(it(s,'wardrobe')),[78,84,null]); eq(it(s,'loft').cover,true); eq(it(s,'loft').on,it(s,'wardrobe').id); eq(!!it(s,'seat'),true); eq(s.rooms[0].items.length,3);
g=layout(s.rooms[0]).items; eq(shutterLines(s.rooms[0],g[0],'ft'),['4 shutters, each 1\' 7½" × 7\' 0" (calculated)']);
s=run('wardrobe 7 by 8 only shutters'); eq(s.rooms[0].items.length,1); eq(it(s,'wardrobe').parts,[]);
// photo measuring: a wall seen at an angle through a simple camera; known A4 or door on it, unknown 10 ft counter
{ const cam=(X,Y)=>{const a=.35,x=X-60,y=48-Y,z=120+x*Math.sin(a);return [1200+1500*x*Math.cos(a)/z,900-1500*y/z];}, rect=(x,y,w,h)=>[cam(x,y),cam(x+w,y),cam(x+w,y+h),cam(x,y+h)];
  const near=(a,b)=>Math.abs(a-b)<1e-6; eq(near(length(rect(50,40,8.268,11.693),8.268,11.693,cam(0,70),cam(120,70)),120),true,'exact marks give the exact size');
  const e=q=>spread(rect(...q),q[2],q[3],cam(0,70),cam(120,70),2); eq(e([30,0,36,84])<e([50,40,8.268,11.693])/4,true,'a door is a far better reference than A4'); eq(convex([[0,0],[1,1],[1,0],[0,1]]),false); }
s=run('kitchen','base unit 10 feet'); eq(sizeTargets(s)[0].label,'Base unit height'); r=setSize(s,sizeTargets(s)[0].key,34); eq(it(r,'base').h,34); assert.match(summary(r),/from photo, check with tape/); r=run('kitchen','base unit 10 feet'); r=apply(setSize(r,sizeTargets(r)[0].key,34),'height 33 inches').state; eq(it(r,'base').ph,[]);
// the conversation: what he says -> what it asks next
const talk=(...u)=>{let s=newState('T');const asked=[];for(const t of u){const q=question(s),k=answer(q,t),r=(k>=0&&choose(s,q,k))||apply(s,t);s=settle(r.state);asked.push(question(s)?.text);}return {s,asked};};
s=run('16 by 16 bedroom','wardrobe 8.5 feet'); eq([s.rooms.length,s.rooms[0].name,s.rooms[0].l,s.rooms[0].w],[1,'Bedroom',192,192]); s=run('16 by 16 room','bedroom'); eq([s.rooms.length,s.rooms[0].name],[1,'Bedroom']); s=run('bedroom 12 by 10','16 by 12 kitchen'); eq(s.rooms.map(r=>[r.name,r.l]),[['Bedroom',144],['Kitchen',192]]);
eq(doorPlans(102).map(p=>[p.n,p.rest]),[[4,30],[2,66],[6,0],[5,0]]); eq(doorPlans(72)[0],{n:4,rest:0}); eq(doorPlans(36).some(p=>p.n===2&&!p.rest),true);
let k=talk('bedroom 16 by 16','here is the wardrobe','8.5 feet width'); eq(k.asked,['Free on the back wall: 16\' 0". What is next?','Wardrobe width?','Wardrobe is 8\' 6". How many doors?']);
for(const [d,x] of [['four door','dressing unit'],['4 doors','2'.replace('2','one')],['4','dressing unit we can place'],['option 1','option one']]){
  k=talk('bedroom 16 by 16','wardrobe 8.5 feet',d,x,'right side'); eq([it(k.s,'wardrobe').w,it(k.s,'wardrobe').doors,it(k.s,'dresser')?.w],[72,4,30],d+' / '+x); eq(k.asked.at(-1),'Wardrobe height?'); }
k=talk('bedroom 16 by 16 by 10','wardrobe 8.5 feet','4 door','waste one use cloth box','left side','7 feet','2 feet','over both','3 feet');
eq([it(k.s,'worn').w,it(k.s,'loft').w,it(k.s,'loft').h,it(k.s,'loft').cover],[30,102,36,true]); g=layout(k.s.rooms[0]); eq(g.items.map(x=>[x.it.type,x.a,x.w,x.y,x.h,x.d]),[['worn',0,30,0,84,24],['wardrobe',30,72,0,84,24],['loft',0,102,84,36,24]]); eq(k.asked.at(-1),'Free on the back wall: 7\' 6". What is next?'); eq(g.warn.length,0);
k=talk('bedroom','wardrobe 8.5 feet','6 doors'); eq([it(k.s,'wardrobe').w,it(k.s,'wardrobe').doors],[102,6]); k=talk('bedroom','wardrobe 8.5 feet','4 door','wardrobe width 7 feet'); eq([it(k.s,'wardrobe').doors,k.asked.at(-1)],[null,'Wardrobe is 7\' 0". How many doors?']);
k=talk('bedroom','wardrobe 8.5 by 7','4 doors','no','depth 2 feet','no'); eq(k.s.rooms[0].items.length,1); eq(k.asked.slice(-2),['Loft above the wardrobe?','What is next?']);
k=talk('kitchen','base unit 10 feet by 34 inches depth 2 feet','cutlery','2 feet','2 feet basket','only shutters'); eq(k.asked,['Kitchen size? Or say an item','10\' 0" base unit. What comes first, from the left?','Cutlery width?','8\' 0" balance. What comes next?','6\' 0" balance. What comes next?','What is next?']);
{ let s=talk('kitchen','base unit 10 feet by 34 inches depth 2 feet').s; for(const l of ['Wicker basket','2\' 0"','Only shutters']){const q=question(s);s=choose(s,q,q.opts.findIndex(o=>o.label===l)).state;} eq(parts(s),[['basket',24],['shutters',null]]); }
// panning: upright phone, turning right = next wall; units land on the wall being pointed at
eq([0,90,180,270].map(a=>Math.round(heading(a,90,0))%360),[0,270,180,90]); eq(Math.round(heading(40,75,8))>=305&&Math.round(heading(40,75,8))<=325,true); eq(heading(0,2,0),null);
eq([0,50,60,90,179,265,-90,-40].reduce((l,a)=>[...l,wallAt(a,l.at(-1))],[]),['back','back','right','right','front','left','left','left']);
{ let s=newState('T'); for(const [w,t] of [['back','bedroom 16 by 16'],['back','wardrobe 6 by 7 depth 2 feet 4 doors'],['back','loft 2 feet'],['right','tv unit 5 feet by 18 inches depth 16 inches'],['front','entrance paneling 4 by 7'],['left','dressing unit 2.5 by 7 depth 18 inches'],['left','wardrobe 4 by 7 depth 2 feet']]) s=apply(s,t,{facing:w}).state;
  eq(s.rooms[0].items.map(i=>[i.type,i.wall]),[['wardrobe','back'],['loft','back'],['tvunit','right'],['entpanel','front'],['dresser','left'],['wardrobe','left']]); eq(layout(s.rooms[0]).warn.length,0); }
s=run('bedroom','entrance panelling 4 by 7'); eq(it(s,'entpanel').wall,'front'); k=talk('bedroom','tv unit 5 feet by 18 inches depth 16 inches','yes','7 feet'); eq([it(k.s,'panel').w,it(k.s,'panel').h],[60,84]); eq(layout(k.s.rooms[0]).items.find(x=>x.it.type==='panel').a,0);
s=run('bedroom','wardrobe 7 by 8 depth 2 feet','wardrobe 5 by 8'); eq(s.rooms[0].items.length,2); s=run('bedroom','wardrobe 7 by 8 depth 2 feet','change wardrobe 5 by 8'); eq(s.rooms[0].items.length,1);
// "here 1 TV unit" is a count; real widths still read
for(const t of ['here 1 TV unit','here one tv unit means','here is one TV unit']) eq(dims(it(run(t),'tvunit')),[null,null,null],t); eq(it(run('1 tv unit 6 feet'),'tvunit').w,72); eq(it(run('7 by 8 wardrobe'),'wardrobe').w,84); eq(it(run('6 feet tv unit'),'tvunit').w,72);
// his own words, size before or after the unit
for(const t of ['wardrobe 4 feet with 7 feet height','4 feet with 7 feet height this will be the wardrobe','the size 4 feet by 7 feet height here is the wardrobe','this will be the wardrobe 4 feet 7 feet height']) eq([run(t).rooms[0].l,...dims(it(run(t),'wardrobe'))],[null,48,84,null],t);
// units stand where the hand points
{ const r2=a=>a.map(v=>Math.round(v*10)/10+0), S=new Spots(), ahead=[0,-1], ray=deg=>[Math.sin(deg*Math.PI/180),0,-Math.cos(deg*Math.PI/180)];
  let s=run('bedroom','wardrobe 4 feet by 7 feet'); const L=()=>layout(s.rooms[0]), G=t=>L().items.find(g=>g.it.type===t), add=(t,deg,w='back',a=ahead)=>S.put(0,G(t).it,w,a,ray(deg),G(t).w,S.spans(0,L(),w,G(t).it.id)), at=t=>S.place(0,L(),G(t));
  add('wardrobe',10); const c=WALL*Math.tan(10*Math.PI/180); eq(r2(at('wardrobe').o),r2([c-24,0,-WALL]),'centred on the fingertip'); eq(r2(at('wardrobe').u),[1,0]); eq(r2(at('wardrobe').n),[0,1]);
  s=apply(s,'loft 2 feet').state; eq(r2(at('loft').o),r2([c-24,84,-WALL]),'the loft follows'); s=apply(s,'change wardrobe width 6 feet').state; eq(r2(at('wardrobe').o),r2([c-36,0,-WALL]),'stays centred when the width changes');
  s=apply(s,'new tv unit 4 feet').state; add('tvunit',12); eq(Math.round(at('tvunit').o[0]-at('wardrobe').o[0]),72,'beside, not inside'); S.slide(0,G('tvunit'),10,0); eq(Math.round(at('tvunit').o[0]-at('wardrobe').o[0]),82);
  s=apply(s,'right wall dressing unit 3 feet').state; add('dresser',95,'right',[1,.1]); eq(r2(at('dresser').n),[-1,0],'next wall squared to the first'); eq(r2(at('dresser').o)[0],WALL); }
{ const L=Array.from({length:21},()=>({x:.5,y:.5})); L.k=1; L[0]={x:.5,y:.9}; L[9]={x:.5,y:.6}; L[8]={x:.5,y:.35}; L[4]={x:.35,y:.65}; const a=read(L); eq([a.point,a.pinch,a.y],[true,false,.35]); L[4]={x:.52,y:.36}; eq(read(L).pinch,true); }
// pointing at the middle of a blank wall and saying only a size: the drawn unit is centred on the fingertip, not on the floor
{ const e=newState(), said='it is 3 feet width and 2 feet height'; eq(unnamed(e,said),true); for(const t of ['bedroom 12 by 10','wardrobe 3 by 7','height 7 feet','left wall 10 feet','3 feet']) eq(unnamed(e,t),false,t); eq(unnamed(run('wardrobe'),'3 feet by 7 feet'),false);
  let s=apply(e,'new unit '+said).state; const u=()=>s.rooms[0].items[0], g=()=>layout(s.rooms[0]).items[0]; eq([u().type,u().w,u().h,s.rooms[0].l],['box',36,24,null]);
  const S=new Spots(), deg=Math.PI/180, ray=[Math.sin(8*deg)*Math.cos(5*deg),Math.sin(5*deg),-Math.cos(8*deg)*Math.cos(5*deg)]; S.put(0,u(),'back',[0,-1],ray,g().w); const mid=()=>{const p=S.place(0,layout(s.rooms[0]),g());return [p.o[0]+g().w/2,p.o[1]+g().h/2-S.H,p.o[2]];}, hit=()=>{const m=mid(),k=-m[2]/-ray[2];return Math.hypot(m[0]-ray[0]*k,m[1]-ray[1]*k)<.01;};
  eq(hit(),true,'on the fingertip'); S.scale('0:back',1.3); eq(hit(),true,'still on it after Bigger'); let q=question(s); eq(q.text,'3\' 0" × 2\' 0" placed. What is this unit?'); s=choose(s,q,answer(q,'it is a TV unit')).state; eq([u().type,hit()],['tvunit',true]); s=apply(s,'height 1 foot').state; eq(hit(),true,'stays centred when the height changes');
  s=apply(run('bedroom'),'new unit 3 feet by 7 feet').state; eq(apply(s,'unit is wardrobe').state.rooms[0].items[0].type,'wardrobe'); }
{ const st=new Steady(); let n=0; const shot=()=>({id:++n}); for(let t=0;t<900;t+=90) st.add({x:.6,y:.4,point:true},t,shot); for(let t=900;t<1300;t+=90) st.add({x:.6,y:.4+(t-900)/1000,point:true},t,shot); eq([Math.round(st.at.x*10),Math.round(st.at.y*10)],[6,4],'the resting place wins over the hand going down'); st.begin(4000); eq(st.at,null); }
// Claude's commands: every form promised in the rules must run
{ const cmds=['bedroom','room 16 feet by 14 feet','ceiling height 10 feet','new tv unit','change tv unit width 6 feet','change tv unit height 18 inches depth 16 inches','new wardrobe 8.5 feet by 7 feet depth 2 feet','change wardrobe width 6 feet','wardrobe 4 doors','new dressing unit 2.5 feet','dressing unit beside wardrobe','loft covering 2 feet','loft above wardrobe','new window 4 feet by 4 feet','window from left 3 feet from floor 3 feet','left wall study table 4 feet','note beam above the window','delete dressing unit','kitchen','new base unit 10 feet by 34 inches depth 2 feet','cutlery 2 feet','basket 2 feet','oil pull out 1 foot','thali basket 1 foot','cylinder 1.5 feet','only shutters','new once worn clothes box 2 feet','new entrance panelling 5 feet by 8 feet','new switch board','hall','new tv unit 6 feet','new wall panel 8 feet by 7 feet','wall panel above tv unit','new pillar 1 foot','new unit 3 feet by 2 feet','unit is tv unit'];
  const r=act(newState('T'),cmds,{facing:'back'}); eq(r.failed,[]); const b=r.state.rooms[0]; eq([b.l,b.w,b.h],[192,168,120]); const f=t=>b.items.find(i=>i.type===t); eq(dims(f('tvunit')),[72,18,16]); eq([f('wardrobe').w,f('wardrobe').doors,f('dresser')],[72,4,undefined]); eq([f('window').x,f('study').wall,b.items.length],[36,'left',5]); eq(parts({rooms:r.state.rooms,cur:1}).length,6);
  { const h=r.state.rooms[2], L=layout(h).items; eq(L.map(x=>[x.it.type,x.a,x.y]).slice(0,2),[['tvunit',0,0],['panel',0,0]]); }
  eq(clean({say:5,do:'x',options:[1,'ok']}),{say:'I did not get that. Please say it again.',do:[],options:['ok']}); }
if(bad){console.log(bad+' of '+n+' failed');process.exit(1);} console.log(n+' site-mode checks passed'); if(process.argv[2]) console.log(summary(run(...process.argv.slice(2))));
