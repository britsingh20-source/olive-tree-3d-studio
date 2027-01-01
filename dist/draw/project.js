// A project is one home: Kitchen, Dining, Bedroom... Each room stays one drawing; the project only groups them.
import {summary} from '../site/parse.js?v=s102';
export const roomOf=s=>s.rooms[0];
export const roomsIn=(db,id)=>db.filter(s=>s.proj===id).sort((a,b)=>(a.made??0)-(b.made??0));
export const loose=db=>db.filter(s=>!s.proj);
// "Bedroom", then "Bedroom 2": two rooms of one home never share a name
export function freeName(db,id,name,not){ const used=new Set(roomsIn(db,id).filter(s=>s!==not&&s.key!==not?.key).map(s=>roomOf(s).name.toLowerCase())); if(!used.has(name.toLowerCase())) return name; const base=name.replace(/ \d+$/,''); let n=2; while(used.has((base+' '+n).toLowerCase())) n++; return base+' '+n; }
export const rename=(s,name)=>{ s.name=name; roomOf(s).name=name; return s; };
export const keep=db=>{ let n=0; return db.filter(s=>s.proj||n++<30); }; // project rooms are never pushed out by newer drawings
export const progress=rs=>({all:rs.length,done:rs.filter(s=>s.ok).length});
export function projectText(p,rs){ return ['*'+p.name+'*',...rs.map(s=>summary(s).split('\n').slice(2).join('\n').replace(/Base unit/g,'Kitchen slab'))].join('\n\n'); }
// ---------- one link that carries the whole home ----------
const byIndex=(plan,rs)=>{ if(!plan) return null; const i=Object.fromEntries(rs.map((s,n)=>[s.key,n])); return {rooms:Object.fromEntries(Object.entries(plan.rooms).filter(([k])=>k in i).map(([k,v])=>[i[k],v])),doors:plan.doors.filter(d=>d.k in i).map(d=>({...d,k:i[d.k]})),...(plan.ex?{ex:plan.ex}:{})}; };
// after opening a link the rooms have new keys
export const planBack=(plan,rs)=>plan&&typeof plan.rooms==='object'?{rooms:Object.fromEntries(Object.entries(plan.rooms||{}).filter(([k])=>rs[k]).map(([k,v])=>[rs[k].key,v])),doors:(Array.isArray(plan.doors)?plan.doors:[]).filter(d=>rs[d?.k]).map(d=>({...d,k:rs[d.k].key})),...(plan.ex?{ex:plan.ex}:{})}:null;
// quotation corrections follow their room; the rates are never put in a link
export const reKey=(q,to)=>{ const o={}; for(const [k,v] of Object.entries(q&&typeof q==='object'?q:{}).slice(0,400)){ const i=k.indexOf(':'),n=to[k.slice(0,i)]; if(n==null||!v) continue; const w={}; for(const x of ['area','face']) if(typeof v[x]==='number'&&isFinite(v[x])) w[x]=v[x]; if(v.off) w.off=1; o[n+k.slice(i)]=w; } return o; };
const b64=b=>{let x='';b.forEach(c=>x+=String.fromCharCode(c));return btoa(x).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}, un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
export async function packProject(p,rs){ const b=new TextEncoder().encode(JSON.stringify({name:p.name,plan:byIndex(p.plan,rs),quote:reKey(p.quote,Object.fromEntries(rs.map((s,n)=>[s.key,n]))),rooms:rs.map(s=>({name:s.name,unit:s.unit,ok:s.ok?1:0,rooms:s.rooms}))})); return globalThis.CompressionStream?'z'+b64(await pipe(b,new CompressionStream('deflate-raw'))):'j'+b64(b); }
export async function unpackProject(t,safe){ let b=un64(t.slice(1)); if(t[0]==='z') b=await pipe(b,new DecompressionStream('deflate-raw')); const o=JSON.parse(new TextDecoder().decode(b)),rooms=(Array.isArray(o.rooms)?o.rooms:[]).slice(0,40).map(x=>{const s=safe(x);if(s)s.ok=x.ok?1:0;return s;}); if(rooms.some(r=>!r)) o.plan=null; const good=rooms.filter(Boolean); return good.length?{plan:o.plan||null,quote:good.length===rooms.length?o.quote||null:null,name:String(o.name||'Home').slice(0,60),rooms:good}:null; }

// a short link, #f=<file>.<key>: the project lies locked (AES-GCM) in plans/, and only the key in the link opens it
export async function openLocked(t){ const [id,key]=t.split('.'); if(!/^[a-z0-9]{4,20}$/.test(id||'')||!/^[A-Za-z0-9]{16,40}$/.test(key||'')) throw new Error('link'); const r=await fetch(new URL('plans/'+id+'.bin',import.meta.url),{cache:'no-store'}); if(!r.ok) throw new Error('file'); const b=new Uint8Array(await r.arrayBuffer()),k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)),'AES-GCM',false,['decrypt']); return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))); }
