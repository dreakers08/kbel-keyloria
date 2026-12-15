/* Family sync: merge two copies of the same player so progress is never lost,
   whichever device's clock is ahead. The newer copy is the base; earned progress
   (stars, Keylori, XP, outfits, records) is combined from both. Same code runs on the server. */
(function(root){
const TR={gold:1,diamond:2};
const maxNum=(a,b)=>Math.max(+a||0,+b||0);
const maxMap=(a,b)=>{const o={...(a||{})};for(const[k,v]of Object.entries(b||{}))if(typeof v==='number')o[k]=maxNum(o[k],v);else if(!(k in o))o[k]=v;return o};
const union=(a,b)=>[...new Set([...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])];
const hiKey=e=>(e&&e.at||0)+'|'+(e&&e.score||0)+'|'+(e&&e.acc||0);
const mergeHi=(a,b)=>{const o={};for(const g of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){const seen=new Set(),l=[];for(const e of[...((a||{})[g]||[]),...((b||{})[g]||[])]){if(!e||typeof e!=='object')continue;const k=hiKey(e);if(seen.has(k))continue;seen.add(k);l.push(e)}l.sort((x,y)=>(y.score||0)-(x.score||0)||(y.acc||0)-(x.acc||0)||(x.at||0)-(y.at||0));o[g]=l.slice(0,10)}return o};
const mergeStats=(a,b)=>{const o={};for(const w of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){const x=(a||{})[w]||{},y=(b||{})[w]||{};o[w]={ok:maxNum(x.ok,y.ok),miss:maxNum(x.miss,y.miss),last:maxNum(x.last,y.last)}}return o};
const mergeLists=(a,b,ga,gb)=>{const gone=maxMap(ga,gb),by={};for(const l of[...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])]){if(!l||typeof l!=='object'||l.id==null)continue;const p=by[l.id];if(!p){by[l.id]=l;continue}const[n,o]=(l.at||0)>(p.at||0)?[l,p]:[p,l];by[l.id]={...n,stats:mergeStats(n.stats,o.stats)}}
 const out=Object.values(by).filter(l=>!(gone[l.id]>=(l.at||0))).sort((x,y)=>(y.at||0)-(x.at||0)).slice(0,5);const g={};Object.entries(gone).sort((x,y)=>y[1]-x[1]).slice(0,20).forEach(([k,v])=>{g[k]=v});return{lists:out,gone:g}};
const repKey=e=>(e&&e.t||0)+'|'+(e&&e.a||0)+'|'+(e&&e.i!=null?e.i:'')+'|'+(e&&e.s!=null?e.s:'');
const mergeRep=(a,b)=>{a=a&&typeof a==='object'?a:{};b=b&&typeof b==='object'?b:{};const o={...b,...a};
 o.tm=maxMap(a.tm,b.tm);const day={};for(const d of new Set([...Object.keys(a.day||{}),...Object.keys(b.day||{})]))day[d]=maxMap((a.day||{})[d],(b.day||{})[d]);
 const ks=Object.keys(day).sort();while(ks.length>60)delete day[ks.shift()];o.day=day;
 const hist={};for(const id of new Set([...Object.keys(a.hist||{}),...Object.keys(b.hist||{})])){const seen=new Set(),l=[];for(const e of[...((a.hist||{})[id]||[]),...((b.hist||{})[id]||[])]){if(!e||typeof e!=='object')continue;const k=repKey(e);if(seen.has(k))continue;seen.add(k);l.push(e)}l.sort((x,y)=>(x.t||0)-(y.t||0));hist[id]=l.slice(-80)}o.hist=hist;
 if(a.last!=null||b.last!=null)o.last=maxNum(a.last,b.last);return o};
const isObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
const mergeStory=(base,other)=>{base=isObj(base)?base:{};other=isObj(other)?other:{};const o={...other,...base};
 for(const k of new Set([...Object.keys(base),...Object.keys(other)])){const x=base[k],y=other[k];
  if(k==='by')o.by={...(isObj(x)?x:{}),...(isObj(y)?y:{})};   /* credit: the older copy's entry wins a clash */
  else if(isObj(x)||isObj(y)){const r={...(isObj(x)?x:{}),...(isObj(y)?y:{})};for(const n of Object.keys(r))if((isObj(x)&&x[n])||(isObj(y)&&y[n]))r[n]=(isObj(x)&&x[n])||y[n];o[k]=r}
  else if(!x&&y)o[k]=y}
 return o};
function mergeSave(x,y){
 if(!x||typeof x!=='object')return y;if(!y||typeof y!=='object')return x;
 const [base,other]=(y.upd||0)>=(x.upd||0)?[y,x]:[x,y];
 const m=JSON.parse(JSON.stringify(base));
 m.best=maxMap(base.best,other.best);
 const cards={...(base.cards||{})};for(const[k,c]of Object.entries(other.cards||{})){const b=cards[k];if(!b){cards[k]=c;continue}const t=(TR[c&&c.tier]||0)>(TR[b.tier]||0)?c.tier:b.tier;cards[k]={...b,holo:!!(b.holo||(c&&c.holo)),...(t?{tier:t}:{})}}m.cards=cards;
 for(const k of['xp','time','rounds','netw','netb','heroV'])if(k in base||k in other)m[k]=maxNum(base[k],other[k]);
 for(const k of['owned','badges'])if(base[k]||other[k])m[k]=union(base[k],other[k]);
 for(const k of['rareOwn','rareSeen','codeBest'])if(base[k]||other[k])m[k]=k==='codeBest'?maxMap(base[k],other[k]):{...(other[k]||{}),...(base[k]||{})};
 if(base.arc||other.arc){m.arc={...maxMap(base.arc,other.arc)};if(base.arc&&base.arc.high||other.arc&&other.arc.high)m.arc.high={...((other.arc||{}).high||{}),...((base.arc||{}).high||{})}}
 if(base.daily||other.daily){const bd=base.daily||{},od=other.daily||{};m.daily={...bd};m.daily.best=maxNum(bd.best,od.best);if(('secs' in bd||'secs' in od)&&(bd.day===od.day||!bd.day||!od.day))m.daily.secs=maxNum(bd.secs,od.secs);if('streak' in bd||'streak' in od)m.daily.streak=maxNum(bd.streak,od.streak)}
 if(base.codeOn||other.codeOn)m.codeOn=true;
if(base.streams||other.streams){const A=base.streams||{},B=other.streams||{};m.streams={};for(const id of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[id]||{},b=B[id]||{},o={...a};
 o.best=maxMap(a.best,b.best);o.btp=maxMap(a.btp,b.btp);o.mast=maxMap(a.mast,b.mast);for(const k of['skip','rn','done'])o[k]=maxNum(a[k],b[k]);o.runf={...(b.runf||{}),...(a.runf||{})};if(a.hi||b.hi)o.hi=mergeHi(a.hi,b.hi);if(a.lists||b.lists||a.gone||b.gone){const r=mergeLists(a.lists,b.lists,a.gone,b.gone);o.lists=r.lists;if(Object.keys(r.gone).length)o.gone=r.gone;else delete o.gone}m.streams[id]=o}}
if(base.spell||other.spell){const a=base.spell||{},b=other.spell||{};m.spell={...b,...a,best2:maxMap(a.best2,b.best2),beeFl:{...(b.beeFl||{}),...(a.beeFl||{})},tricky:{...(b.tricky||{}),...(a.tricky||{})},lists:{...(b.lists||{}),...(a.lists||{})},done:maxNum(a.done,b.done)};if(a.beeFlawless||b.beeFlawless)m.spell.beeFlawless=1}
 if(base.story||other.story)m.story=mergeStory(base.story,other.story);
 if(base.rep||other.rep)m.rep=mergeRep(base.rep,other.rep);
 m.upd=maxNum(base.upd,other.upd);return m}
root.mergeSave=mergeSave;
if(typeof mergeBundle==='function'&&typeof localBundle==='function'){const _mb=mergeBundle;mergeBundle=function(r){
 try{if(r&&r.saves){const loc=localBundle();for(const[id,rd]of Object.entries(r.saves)){const d=loc.saves[id];if(!d||!rd||(rd.name&&d.name&&rd.name!==d.name))continue;
  const m=mergeSave(d,rd);if(JSON.stringify(m)!==JSON.stringify(d)){m.upd=Math.max(d.upd||0,rd.upd||0)+1;r.saves[id]=m}}}}catch(e){console.warn(e)}
 return _mb.apply(this,arguments)};window.mergeBundle=mergeBundle}
})(typeof window!=='undefined'?window:globalThis);
