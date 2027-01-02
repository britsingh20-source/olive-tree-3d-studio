// the realistic view that belongs to a home: on this phone we keep, by the name of the home, the key of its locked pictures and the rooms in it
const K='olive-real-1',all=()=>{ try{ const o=JSON.parse(localStorage.getItem(K)||'{}'); return o&&typeof o==='object'?o:{}; }catch{ return {}; } },plain=n=>String(n||'').replace(/ \(copy\)$/,'');
export const realOf=name=>{ const o=all()[plain(name)]; return o&&/^[a-z0-9]{4,20}\.[A-Za-z0-9]{16,40}$/.test(o.t||'')?o:null; };
export function realKeep(name,t,rooms){ if(!name) return; try{ const o=all(); o[plain(name)]={t,rooms:(rooms||[]).map(r=>r.name)}; localStorage.setItem(K,JSON.stringify(o)); }catch{} }
export const realLink=(name,room)=>{ const o=realOf(name); return o?'../real/?v=2#v='+o.t+'&b=1'+(room&&o.rooms?.includes(room)?'&r='+encodeURIComponent(room):''):''; };
