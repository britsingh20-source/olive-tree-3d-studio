// Source test for /draw/: stroke -> shape -> questions -> sizes. Not a visual or microphone test.
import {recognise,toWall,toRect,shapeName} from './dist/draw/shape.js';
import {floor,addShapes,ask,reply,pick,relink,tapPlace,fixAt,reopen,sides} from './dist/draw/talk.js';
import {layout,summary,findItem} from './dist/site/parse.js?v=s12';
let n=0,bad=0;const eq=(a,b,m)=>{n++;if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',m||new Error().stack.split('\n')[2].trim(),JSON.stringify(a),'expected',JSON.stringify(b));}};
const wob=(v,i)=>v+Math.sin(i*2.1)*2.2, line=(...c)=>{const o=[];for(let k=1;k<c.length;k++)for(let i=0;i<20;i++){const t=i/20;o.push([wob(c[k-1][0]+(c[k][0]-c[k-1][0])*t,i),wob(c[k-1][1]+(c[k][1]-c[k-1][1])*t,i+3)]);}o.push(c.at(-1));return o;}, r4=r=>[r.x0,r.z0,r.x1,r.z1];
for(const t of ['10 by 8','10x8','10 feet by 8 feet','10*8','ten by eight']){const s=floor(t,'Kitchen');eq([s?.rooms[0].name,s?.rooms[0].l,s?.rooms[0].w],['Kitchen',120,96],t);} eq(floor('16 by 16 kitchen height 10 feet','Kitchen').rooms[0].h,120); eq(floor('hello','Kitchen'),null);
// 10 x 8 ft floor = 120 x 96 in
eq(recognise(line([4,5],[117,4],[116,22],[3,23],[5,6]),120,96).map(r4),[[0,0,120,24]],'outlined slab on the back wall');
eq(recognise(line([6,10],[112,12]),120,96).map(r=>[...r4(r),r.line]),[[0,0,120,24,true]],'one line along the back wall');
eq(recognise(line([8,86],[9,11],[114,12]),120,96).map(r4),[[0,0,24,96],[24,0,120,24]],'L line');
eq(recognise(line([9,88],[10,11],[111,10],[110,87]),120,96).length,3,'U line');
eq(recognise(line([3,3],[117,3],[117,25],[26,25],[26,92],[3,92],[4,4]),120,96).map(r4).length,2,'L outline'); eq(recognise(line([45,45],[80,45],[80,65],[45,65],[45,46]),120,96).map(r=>toWall(r,120,96).off)[0]>40,true,'island'); eq(recognise([[5,5],[6,6]],120,96),[]);
for(const r of [{x0:0,z0:0,x1:60,z1:24},{x0:0,z0:30,x1:24,z1:90},{x0:96,z0:12,x1:120,z1:80},{x0:20,z0:72,x1:90,z1:96},{x0:40,z0:40,x1:80,z1:64}]) eq(r4(toRect(toWall(r,120,96),120,96)),r4(r),'there and back');
// his flow: draw, "what is this for", sizes
const say=(s,...u)=>{const log=[];for(const t of u){const q=ask(s),x=reply(s,q,t);if(!x?.understood)console.log('  not understood:',t);s=x.state;log.push(ask(s).text);}return [s,log];};
let s=addShapes(floor('10 by 8','Kitchen'),recognise(line([4,5],[80,4],[80,22],[3,23],[5,6]),120,96)); eq(ask(s).text,'You drew a straight line. What is this for?');
let [a,l]=say(s,'this is for kitchen slab','length 8 feet depth 2 feet height 34 inches'); let it=a.rooms[0].items[0]; eq([it.type,it.w,it.d,it.h,it.x],['base',96,24,34,0]); eq(l[0].startsWith('Kitchen slab: length, depth and height? You drew'),true); eq(l[1],'Where does the wash basin come? Tap that place on the slab.');
[a]=say(s,'it is the kitchen slab, 8 feet length 2 feet depth and 34 inches height'); it=a.rooms[0].items[0]; eq([it.type,it.w,it.d,it.h,a.rooms[0].items.length],['base',96,24,34,1],'all in one sentence');
[a]=say(s,'slab','8 by 2 by 34 inches'); it=a.rooms[0].items[0]; eq([it.w,it.d,it.h],[96,24,34],'length, depth, height in order');
[a]=say(s,'slab','keep','34 inches'); it=a.rooms[0].items[0]; eq([it.w,it.d,it.h],[81,24,34],'keep as drawn');
[a,l]=say(s,'slab','8 feet','depth 2 feet','34 inches','no basin','no stove','units below','2 feet cutlery','basket','2 feet','only shutters'); it=a.rooms[0].items[0]; eq(it.parts.map(p=>[p.t,p.w]),[['cutlery',24],['basket',24],['shutters',null]]); eq(l.at(-1),'Kitchen slab is ready. What next?');
[a]=say(a,'top units above','2 feet','1 foot'); eq(a.rooms[0].items.map(i=>[i.type,i.x,i.w,i.h,i.d]),[['base',0,96,34,24],['top',0,96,24,12]]); [a,l]=say(a,'only shutters'); eq([a.rooms[0].items[1].d,l[0]],[12,'Top unit is ready. What next?']);
// L slab: shared depth and height, corner stays closed
s=addShapes(floor('10 by 8','Kitchen'),recognise(line([8,86],[9,11],[114,12]),120,96)); [a,l]=say(s,'slab','keep','8 feet','height 34 inches','both sides 26 inches'); eq(a.rooms[0].items.map(i=>[i.type,i.d,i.h]),[['base',26,34],['base',26,34]]); const R=a.rooms[0].items.map(i=>r4(toRect(i,120,96))); eq(R,[[0,0,26,96],[26,0,122,26]]); eq(layout(a.rooms[0]).warn.length>0,true,'8 ft + the corner is 2 in too long');
s=addShapes(floor('12 by 10','Bedroom'),recognise(line([140,5],[141,80]),144,120)); [a,l]=say(s,'wardrobe','7 feet','2 feet','7 feet'); eq([a.rooms[0].items[0].wall,a.rooms[0].items[0].w],['right',84]); eq(/How many doors|height|depth/.test(l.join()),true);
s=addShapes(floor('10 by 8','Kitchen'),recognise(line([8,86],[9,11],[114,12]),120,96)); [a,l]=say(s,'slab','keep all','34 inches','both 2 feet','no basin','no stove','units below the slab'); eq([l[1],l[2].replace('of the slab on the left wall','').replace('Depth ?','Kitchen slab depth?'),l[6],a.rooms[0].items.map(i=>[i.d,i.h])],['Kitchen slab height?','Kitchen slab depth?','Left wall: 8\' 0" kitchen slab. What comes first, from the left?',[[24,34],[24,34]]]); [a,l]=say(a,'only shutters'); eq(l[0],'Back wall: 8\' 0" kitchen slab. What comes first, from the left?');
// kitchen basics: shapes, joining, wash basin and stove
const S=(...c)=>recognise(line(...c),120,96), nm=(...c)=>shapeName(S(...c),120,96);
eq([nm([4,10],[116,11]),nm([8,86],[9,11],[114,12]),nm([9,88],[10,11],[111,10],[110,87]),nm([5,10],[115,10],[62,11],[61,80])],['straight','L','U','T']); eq(S([5,10],[115,10],[62,11],[61,80]).map(r4)[1][1],24,'the stem starts where the slab ends');
s=addShapes(floor('10 by 8','Kitchen'),S([8,86],[9,11],[114,12])); eq(ask(s).text,'You drew an L shape. What is this for?'); [a,l]=say(s,'base unit','keep all','34 inches','both sides 2 feet');
let Q=ask(a); eq([Q.kind,Q.fix],['place','sink']); let P=tapPlace(a,Q,80,12); const fx=x=>x.rooms[0].items.map(i=>(i.fix||[]).map(f=>[f.t,f.at])); eq(fx(P.state),[[],[['sink',56]]],'tapped on the back side'); eq(tapPlace(a,Q,80,70),null,'not on the slab'); eq(ask(P.state).text,'Wash basin placed. Is it right? Drag it with your finger to move it.');
P=tapPlace(P.state,ask(P.state),12,50); eq(fx(P.state),[[['sink',46]],[]],'moved to the left side'); [a,l]=say(P.state,'ok','right end','ok'); eq(fx(a),[[['sink',46],['hob',82]],[]].map((x,i)=>i?[]:x),'stove'); eq(l,['Where does the stove come? Tap that place on the slab.',l[1],'The kitchen basics are ready. What next?']); eq(/close/.test(l[1]),true,'warns when they are too near'); eq(/Wash basin: centre 3' 10" from left/.test(summary(a)),true);
[a]=say(s,'slab','keep all','34 inches','all 2 feet','3 feet from left'); eq(fx(a).flat(),[['sink',36]]);
s=addShapes(floor('10 by 8','Kitchen'),S([4,10],[116,11])); [a]=say(s,'slab','keep','34 inches','2 feet'); let b2=addShapes(a,S([62,20],[61,85])); eq(ask(b2).text,'Is this part of the same slab?'); [a,l]=say(b2,'yes','keep all','2 feet'); eq(a.rooms[0].items.map(i=>[i.type,i.d,i.h]),[['base',24,34],['base',24,34]]); eq(a.rooms[0].items[0].shape,'T');
// each side of an L has its own depth
s=addShapes(floor('10 by 8','Kitchen'),S([8,86],[9,11],[114,12])); const D=x=>x.rooms[0].items.map(i=>i.d);
[a,l]=say(s,'slab','keep all','34 inches'); eq(l[2],'Depth of the slab on the left wall?'); [b2,l]=say(a,'18 inches','2 feet'); eq([D(b2),l[0],b2.rooms[0].items[1].x],[[18,24],'Depth of the slab on the back wall?',18]); eq(b2.rooms[0].items[1].w,102,'still reaches the right wall'); [b2]=say(a,'one side 2 feet and other side 18 inches'); eq(D(b2),[24,18]); [b2]=say(a,'both sides 2 feet'); eq(D(b2),[24,24]);
let c2=pick(a,ask(a),1).state; c2=pick(c2,ask(c2),0).state; eq(D(c2),[18,24]); c2.target=c2.rooms[0].items[0].id; eq(D(reply(c2,ask(c2),'change depth 2 feet').state),[24,24],'one side changed later');
// moving the basin and stove at any time
[a]=say(c2,'middle','ok','left end','ok'); const at=(t,x)=>{for(const i of x.rooms[0].items)for(const f of i.fix||[])if(f.t===t)return [i.wall,f.at];}; const B0=at('sink',a); let z=a.rooms[0].items.find(i=>i.fix?.some(f=>f.t==='sink')),rc=toRect(z,120,96,24),px=z.wall==='back'?[rc.x0+B0[1],10]:[10,rc.z1-B0[1]];
eq(fixAt(a,...px)?.t,'sink'); eq(fixAt(a,60,60),null); let mv=tapPlace(a,{fix:'sink'},80,40,true).state; eq(at('sink',mv)[0],'back','dragged round the corner, finger a little off the slab'); eq(mv.rooms[0].items[0].k.basin,1); eq(sides(mv,'sink').left>=0,true);
eq(ask(reopen(mv,{t:'sink',id:mv.rooms[0].items[1].id})).text.startsWith('Wash basin placed'),true); [b2]=say(mv,'move wash basin 3 feet from left'); eq(at('sink',b2)[1],36); [b2]=say(b2,'stove 2 feet from right'); eq(at('hob',b2)[1],b2.rooms[0].items.find(i=>i.fix?.some(f=>f.t==='hob')).w-24);
if(bad){console.log(bad+' of '+n+' failed');process.exit(1);} console.log(n+' draw checks passed');
