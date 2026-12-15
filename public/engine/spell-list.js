/* spell-list.js: "MY SPELLING TEST" for the Spelling stream (Keyloria Kingdom): custom weekly word lists + study modes.
   Lists live per player at S.streams.spell.lists = [{id,name,words,at,stats:{word:{ok,miss,last}},res?:{ok,len,at}}] (max 5, newest kept; merged by savemerge.js).
   S.streams.spell.gone = {id:ts} are delete marks so a deleted list does not come back from another device. S.streams.spell.sel = the selected list id.
   Modes (the kid picks): LEARN (look, say, cover, type, check; misses come back), TEST (word + sentence spoken, blanks, no peeking, results card),
   PLAY (opens the Spelling arcade with this list: other files read KKS_EXTRA.spellList()).
   Teacher lists: KKS_EXTRA.assignedList() -> {name,words,at,done,acc}|null. TEST on it calls KKS_EXTRA.assignedListDone({acc}).
   Exposes: KKS_EXTRA.spellList() (words of the selected list or []), KKS_EXTRA.openAssignedList(list), KKS_EXTRA.myList={open,edit,lists}.
   Words missed in a TEST also go to S.spell.tricky (same shape spell-adv uses: {left:3,miss:n}). Own full-screen layer (#kl), own key handling (Space = continue). */
(function(){
if(typeof window==='undefined'||!window.KKS||typeof S==='undefined'||typeof ACT==='undefined')return;
const K=window.KKS,X=window.KKS_EXTRA=window.KKS_EXTRA||{},SD=window.SPELLD;
const $q=(s,r)=>(r||document).querySelector(s);
const E=x=>typeof esc==='function'?esc(x):String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const MAXW=40,MAXL=20,MAXLISTS=5,DEFNAME='This week';
const PRON={the:'thuh',a:'uh',was:'wuz',of:'uv',said:'sed',does:'duz',one:'won',two:'too',once:'wunce',live:'liv'};

/* ================= data ================= */
function SP(){S.streams=S.streams&&typeof S.streams==='object'?S.streams:{};const s=S.streams.spell=S.streams.spell&&typeof S.streams.spell==='object'?S.streams.spell:{};if(!Array.isArray(s.lists))s.lists=[];return s}
const lists=()=>SP().lists.slice().sort((a,b)=>(b.at||0)-(a.at||0));
const byId=id=>SP().lists.find(l=>l.id===id)||null;
const known=w=>{try{return !!(SD&&SD.sentence&&SD.sentence(String(w).toLowerCase()))}catch(e){return false}};
const sentOf=w=>{try{return (SD&&SD.sentence&&SD.sentence(String(w).toLowerCase()))||''}catch(e){return''}};
const nLetters=w=>(w.match(/\p{L}/gu)||[]).length;
/* words that are always capitalised in Canadian English: typed with a capital they keep it, and LEARN / TEST check the capital */
const PROPER=new Set('canada canadian ontario quebec manitoba alberta saskatchewan nunavut yukon toronto ottawa montreal vancouver halifax winnipeg calgary edmonton regina victoria monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december england america french english spanish mexico china japan india africa europe asia earth mars jupiter saturn'.split(' '));
const hasCap=w=>w!==String(w).toLowerCase();
const same=(a,b)=>hasCap(b)?a===b:a.toLowerCase()===b.toLowerCase();
const odd=w=>{const l=w.toLowerCase();if(known(l))return false;const L=nLetters(l);return L>=2&&(!/[aeiouyàâäéèêëîïôöùûüç]/.test(l)||/(.)\1\1/.test(l)||/asdf|sdfg|dfgh|qwer|wert|zxcv|xcvb|hjkl|jkl;/.test(l))};

/* "cat, dog\nfish" -> {words, skipped:[{t,why}], over, dup, odd:[...]} */
function parse(text){
 const out={words:[],skipped:[],over:0,dup:0,odd:[]};const seen=new Set();
 String(text||'').replace(/[\u2018\u2019\u02bc`]/g,"'").split(/[\n\r,;\t ]+/).forEach(raw=>{
  let t=raw.replace(/^[.,!?:;"()\[\]{}*_\u201c\u201d]+|[.,!?:;"()\[\]{}*_\u201c\u201d]+$/g,'').replace(/^['-]+|['-]+$/g,'');   // quiet clean-up: quotes, full stops, brackets at the ends
  if(!t)return;
  if(/[^\p{L}'-]/u.test(t)){out.skipped.push({t:raw.slice(0,24),why:'letters only'});return}
  if(nLetters(t)>MAXL){out.skipped.push({t:t.slice(0,12)+'...',why:'too long'});return}
  let w=t.toLowerCase();
  if(/^\p{Lu}\p{Ll}+/u.test(t)&&t.slice(1)===t.slice(1).toLowerCase()&&(!known(w)||PROPER.has(w)))w=t;   // a proper noun keeps its capital
  const k=w.toLowerCase();
  if(seen.has(k)){out.dup++;return}
  seen.add(k);
  if(out.words.length>=MAXW){out.over++;return}
  out.words.push(w);if(odd(w))out.odd.push(w)});
 return out}
X.parseWords=parse;

/* ================= teacher's list ================= */
function assigned(){try{const f=X.assignedList;const a=typeof f==='function'?f():null;if(!a||!Array.isArray(a.words)||!a.words.length)return null;
 const p=parse(a.words.join(' '));if(!p.words.length)return null;return{id:'teacher',teacher:true,name:a.name||'Word list',words:p.words,at:a.at,done:!!a.done,acc:a.acc}}catch(e){return null}}
const astats=()=>{const s=SP();s.alst=s.alst&&typeof s.alst==='object'?s.alst:{};return s.alst};
function getList(id){if(id==='teacher'){const a=assigned();if(a)a.stats=astats();return a}const l=byId(id);return l?Object.assign({teacher:false},l):null}

/* ================= selected list (for the arcade) ================= */
let SEL=null;
function sel(){if(SEL==null){try{SEL=SP().sel||''}catch(e){SEL=''}}return SEL}
function setSel(id){SEL=id||'';try{SP().sel=SEL;save()}catch(e){}}
X.spellList=function(){try{const id=sel();if(!id)return[];const l=getList(id);if(!l){return[]}return l.words.slice()}catch(e){return[]}};

/* ================= stats ================= */
function stat(l,w,ok){const st=l.teacher?astats():(byId(l.id)||{}).stats;if(!st)return;const k=w.toLowerCase(),o=st[k]=st[k]||{ok:0,miss:0,last:0};if(ok)o.ok++;else o.miss++;o.last=Date.now()}
function touch(l){if(!l.teacher){const r=byId(l.id);if(r)r.at=Date.now()}}
function tricky(w,ok){try{const T=(S.spell=S.spell||{}).tricky=(S.spell&&S.spell.tricky)||{},k=w.toLowerCase();
 if(!ok)T[k]={left:3,miss:((T[k]&&T[k].miss)||0)+1};else if(T[k]){T[k].left=(T[k].left==null?3:T[k].left)-1;if(T[k].left<=0)delete T[k]}}catch(e){}}

/* ================= speech ================= */
const hasSpeech=()=>'speechSynthesis' in window&&typeof window.kkSpellSay==='function';
let speaking=false;
function say(w,withSent,force){
 if(!hasSpeech())return false;
 const p=PRON[w.toLowerCase()]||w,sent=withSent?sentOf(w):'';
 const parts=sent?[[p+'.',.8,500],[sent,.85,500],[p+'.',.8,0]]:[[p+'.',.8,500],[p+'.',.8,0]];
 let ok=false;
 try{ok=!!window.kkSpellSay(parts,{force,cb:()=>{speaking=false;pulse(false)}})}catch(e){}
 speaking=ok;pulse(ok);return ok}
function pulse(on){const b=$q('#kl .kl-hear');if(b)b.classList.toggle('pulse',!!on)}
function stopSay(){try{window.kkSpellStop&&window.kkSpellStop()}catch(e){}speaking=false}

/* ================= pixel art ================= */
let SPK=null,STAR=null,STAR0=null;
const spk=()=>SPK||(SPK=PXG(['....oo......','...oGGo...c.','ooooGGo.c..c','oGGGGGo..c.c','oGGGGGo.c..c','oooGGGo..c.c','...oGGo.c..c','....oo...c..'].map(r=>r.padEnd(12,'.')),{o:'#2a1d3e',G:'#f0c860',c:'#fff6e0'}).toDataURL());
const starRows=['....oo....','....oo....','...oYYo...','ooooYYoooo','oYYYYYYYYo','.oYYYYYYo.','..oYYYYo..','..oYYYYo..','.oYYoYYYo.','.ooo..ooo.'];
const star=on=>on?(STAR||(STAR=PXG(starRows,{o:'#5a3a00',Y:'#f0c860'}).toDataURL())):(STAR0||(STAR0=PXG(starRows,{o:'#3a2f4e',Y:'#241d34'}).toDataURL()));

/* ================= styles ================= */
try{document.head.insertAdjacentHTML('beforeend',`<style id="kl-css">
#kl{position:fixed;inset:0;z-index:950;background:#0c0a18;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:16px 0 28px;font-family:var(--display);color:#fff6e0}
#kl[hidden]{display:none}
#kl .kl-wrap{width:min(940px,94vw);display:flex;flex-direction:column;gap:12px}
#kl h2{font-size:clamp(30px,4vw,42px);color:#f0c860;margin:0}
#kl .kl-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
#kl .kl-card{background:#2a2238;border:4px solid #4a3d62;padding:12px 14px;display:grid;gap:8px}
#kl .kl-card.teach{border-color:#f0c860}
#kl .kl-card h3{font-size:28px;margin:0;color:#fff6e0;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
#kl .kl-card h3 small{font-size:20px;color:#c8bedc;font-weight:400}
#kl .kl-prev{font-family:inherit;font-size:20px;color:#c8bedc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kl .kl-ro{display:flex;gap:8px;flex-wrap:wrap}
#kl .kl-ro .btn{flex:1 1 90px;font-size:22px;padding:8px 10px;border-radius:0}
#kl .btn{border-radius:0;font-size:22px;padding:10px 18px}
#kl .btn.sm{font-size:20px;padding:6px 14px}
#kl .btn:focus-visible,#kl .kl-hear:focus-visible,#kl input:focus-visible,#kl textarea:focus-visible{outline:3px solid #8ff0ff;outline-offset:2px}
#kl .kl-tag{background:#f0c860;color:#2a1d00;font-size:18px;padding:0 8px;letter-spacing:.06em}
#kl .kl-note{font-size:20px;color:#c8bedc;margin:0}
#kl label{font-size:22px;color:#f0c860;display:block;margin:0 0 4px}
#kl input[type=text],#kl textarea{width:100%;box-sizing:border-box;background:#171226;color:#fff6e0;border:4px solid #4a3d62;border-radius:0;font-family:inherit;font-size:28px;padding:8px 10px}
#kl textarea{min-height:170px;resize:vertical;line-height:1.15}
#kl .kl-chips{display:flex;flex-wrap:wrap;gap:6px}
#kl .kl-chip{background:#3a2f4e;font-size:22px;padding:2px 10px;border:3px solid #4a3d62}
#kl .kl-chip.odd{border-color:#f0c860;color:#f0c860}#kl .kl-chip.bad{border-color:#ff8aa0;color:#ffd0d8}
#kl .kl-warn{font-size:20px;color:#f0c860;margin:0}
#kl .kl-conf{background:#3a1f2e;border:4px solid #ff8aa0;padding:12px;display:grid;gap:10px}
#kl .kl-stage{background:#171226;border:4px solid #3a2f4e;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:18px 10px;text-align:center}
#kl .kl-ph{font-size:26px;letter-spacing:.14em;color:#8ff0ff}
#kl .kl-row{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;max-width:100%}
#kl .kl-lb{display:grid;place-items:center;width:var(--lw,64px);height:calc(var(--lw,64px)*1.25);border:4px solid #4a3d62;background:#241d34;font-family:var(--display);font-size:calc(var(--lw,64px)*.82);line-height:1;color:#fff6e0;box-sizing:border-box;flex:none}
#kl .kl-lb.cur{border-color:#f0c860;background:#2f2744}
#kl .kl-lb.ok{background:#2f6b45;border-color:#7fd89a}
#kl .kl-lb.bad{background:#7a2a3e;border-color:#ff8aa0}
#kl .kl-lb.ghost{opacity:.55;border-style:dashed}
#kl .kl-lab{font-size:20px;color:#c8bedc;margin-top:4px}
#kl .kl-sent{font-size:clamp(24px,3vw,34px);line-height:1.2;max-width:760px}
#kl .kl-sent u{display:inline-block;border-bottom:4px solid #f0c860;text-decoration:none;vertical-align:baseline;margin:0 4px}
#kl .kl-msg{font-size:34px;color:#f0c860;min-height:1.1em}
#kl .kl-hint{font-size:24px;color:#c8bedc}#kl .kl-hint b{color:#fff6e0;background:#3a2f4e;padding:0 8px;font-weight:400;letter-spacing:.08em}
#kl .kl-bar{height:14px;background:#171226;border:3px solid #3a2f4e;flex:1}#kl .kl-bar i{display:block;height:100%;background:repeating-linear-gradient(90deg,#f0c860 0 10px,#b3850f 10px 12px)}
#kl .kl-prog{display:flex;align-items:center;gap:10px;font-size:24px;flex:1}
#kl .kl-hear{display:flex;align-items:center;gap:12px;padding:7px 14px 9px;min-height:64px;border:0;border-radius:0;cursor:pointer;background:#3a2a6a;color:#fff6e0;font-family:var(--display);font-size:30px;letter-spacing:.1em;line-height:1;box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #f0c860}
#kl .kl-hear:hover{background:#4a3a80}#kl .kl-hear img{width:72px;height:48px;image-rendering:pixelated;display:block}
#kl .kl-hear .lb{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
#kl .kl-hear .tk{display:inline-block;background:#e8ecff;color:#0b1033;border-bottom:3px solid #8f98d0;padding:3px 7px 1px;font-size:16px;letter-spacing:.1em}
#kl .kl-hear.pulse{animation:klpulse .45s steps(2) infinite}
@keyframes klpulse{0%{box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #f0c860}100%{box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #fff6e0,0 0 0 4px #f0c860}}
#kl .kl-shake{animation:klshake .35s steps(4)}@keyframes klshake{0%{transform:translateX(-5px)}25%{transform:translateX(5px)}50%{transform:translateX(-4px)}75%{transform:translateX(4px)}100%{transform:none}}
#kl .kl-res{display:grid;gap:12px;justify-items:center;text-align:center;background:#2a2238;border:4px solid #f0c860;padding:18px 12px}
#kl .kl-stars{display:flex;gap:10px}#kl .kl-stars img{width:80px;height:80px;image-rendering:pixelated}
#kl .kl-big{font-size:clamp(40px,6vw,64px);color:#fff6e0;line-height:1}
#kl .kl-pr{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#kl .kl-pr div{background:#171226;border:3px solid #ff8aa0;padding:4px 12px;font-size:26px}#kl .kl-pr small{display:block;font-size:17px;color:#c8bedc}
#kl .kl-btns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.kl-homebtn{white-space:normal}
@media(max-width:560px){#kl .kl-hear img{width:48px;height:32px}#kl .kl-hear{font-size:24px;min-height:48px}}
</style>`)}catch(e){}

/* ================= layer ================= */
let V={scr:'home'},Q=null,ED=null,layer=null;
function ensure(){if(layer&&document.body.contains(layer))return layer;layer=document.createElement('div');layer.id='kl';layer.hidden=true;layer.setAttribute('role','dialog');layer.setAttribute('aria-label','My spelling test');document.body.appendChild(layer);return layer}
const isOpen=()=>!!(layer&&!layer.hidden);
function openLayer(){ensure();layer.hidden=false;try{closeModal()}catch(e){}}
function closeLayer(){stopSay();clearTimeout(Q&&Q.tm);Q=null;ED=null;if(layer)layer.hidden=true;try{if(typeof screen!=='undefined'&&screen==='home')renderHome()}catch(e){}}
function put(html,focusSel){ensure();layer.innerHTML=`<div class="kl-wrap">${html}</div>`;layer.scrollTop=0;
 if(focusSel)setTimeout(()=>{try{const b=$q(focusSel,layer);b&&b.focus({preventScroll:true})}catch(e){}},30)}

/* ---------------- HOME ---------------- */
function card(l){
 const n=l.words.length,st=l.stats||{},tough=l.words.filter(w=>{const s=st[w.toLowerCase()];return s&&s.miss>(s.ok||0)}).length;
 const r=l.res,sub=l.teacher?(l.done?`Done${l.acc!=null?' · '+l.acc+'%':''}`:'New'):(r&&r.len?`Last test ${r.ok}/${r.len}`:'');
 return `<div class="kl-card${l.teacher?' teach':''}" data-id="${E(l.id)}">
  <h3>${l.teacher?'<span class="kl-tag">FROM YOUR TEACHER</span>':''}${E(l.name)} <small>${n} ${n===1?'word':'words'}${sub?' · '+E(sub):''}${tough?' · '+tough+' tricky':''}</small></h3>
  <div class="kl-prev">${l.words.slice(0,10).map(E).join(' · ')}${n>10?' ...':''}</div>
  <div class="kl-ro"><button class="btn" data-act="klMode" data-id="${E(l.id)}" data-m="learn">LEARN</button><button class="btn" data-act="klMode" data-id="${E(l.id)}" data-m="test">TEST</button><button class="btn volt" data-act="klMode" data-id="${E(l.id)}" data-m="play">PLAY</button>${l.teacher?'':`<button class="btn alt" data-act="klEdit" data-id="${E(l.id)}">Edit</button>`}</div></div>`}
function home(focusId){
 V={scr:'home'};Q=null;ED=null;stopSay();openLayer();
 const a=assigned(),ls=lists();
 put(`<div class="kl-top"><h2>My spelling test</h2><button class="btn alt sm" data-act="klClose">Close</button></div>
  ${a?card(a):''}${ls.map(card).join('')}
  ${ls.length?'':'<p class="kl-note">Type this week\'s words. Then learn them and test yourself.</p>'}
  <div class="kl-btns" style="justify-content:flex-start"><button class="btn big" data-act="klNew">+ New list</button></div>`,
  focusId?`[data-id="${CSS.escape(focusId)}"] [data-m=learn]`:(a?'.teach [data-m=learn]':ls.length?'.kl-card [data-m=learn]':'[data-act=klNew]'))}
ACT.klOpen=()=>{try{if(K.cur!=='spell')K.set('spell')}catch(e){}home()};
ACT.klClose=()=>closeLayer();
ACT.klNew=()=>edit(null);
ACT.klEdit=d=>edit(d.id);
ACT.klMode=d=>{const l=getList(d.id);if(!l){home();return}
 setSel(l.id);
 if(d.m==='learn')return startSession('learn',l,l.words.slice());
 if(d.m==='test')return startSession('test',l,shuf(l.words));
 return play(l)};
function play(l){
 closeLayer();
 try{if(K.cur!=='spell')K.set('spell')}catch(e){}
 const f=X.arcade&&X.arcade.spell;if(typeof f==='function')f('spell');else try{toast('Spelling arcade is not ready')}catch(e){}}

/* ---------------- EDITOR ---------------- */
function edit(id){
 const l=id?byId(id):null;
 ED={id:l?l.id:null,confirm:false};
 openLayer();V={scr:'edit'};stopSay();
 const full=!l&&SP().lists.length>=MAXLISTS,oldest=full?lists()[MAXLISTS-1]:null;
 put(`<div class="kl-top"><h2>${l?'Edit list':'New list'}</h2><button class="btn alt sm" data-act="klBack">Back</button></div>
  <div><label for="kl-name">Name</label><input type="text" id="kl-name" maxlength="24" value="${E(l?l.name:DEFNAME)}" autocomplete="off" spellcheck="false"></div>
  <div><label for="kl-words">Words</label><textarea id="kl-words" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="One word on each line, or use commas">${E(l?l.words.join('\n'):'')}</textarea></div>
  <div id="kl-pv"></div>
  ${full?`<p class="kl-warn">You have ${MAXLISTS} lists. Saving this one replaces the oldest: ${E(oldest.name)}.</p>`:''}
  <div class="kl-btns" style="justify-content:flex-start"><button class="btn big" data-act="klSave" id="kl-save">Save</button><button class="btn alt" data-act="klBack">Cancel</button>${l?'<button class="btn alt" data-act="klDel" style="margin-left:auto">Delete</button>':''}</div>`,
  l?'#kl-save':'#kl-words');
 const ta=$q('#kl-words',layer);ta&&ta.addEventListener('input',preview);preview()}
function preview(){
 const ta=$q('#kl-words',layer),pv=$q('#kl-pv',layer);if(!ta||!pv)return null;
 const p=parse(ta.value);ED&&(ED.p=p);
 const bits=[];
 bits.push(`<p class="kl-note">${p.words.length} ${p.words.length===1?'word':'words'}${p.words.length?' · up to '+MAXW+', '+MAXL+' letters each':''}</p>`);
 if(p.words.length)bits.push(`<div class="kl-chips">${p.words.map(w=>`<span class="kl-chip${p.odd.includes(w)?' odd':''}">${E(w)}</span>`).join('')}</div>`);
 if(p.odd.length)bits.push(`<p class="kl-warn">Is this spelled how you want it? ${p.odd.map(E).join(', ')}</p>`);
 if(p.skipped.length)bits.push(`<p class="kl-warn">Left out (letters, ' and - only): ${p.skipped.slice(0,6).map(s=>E(s.t)).join(', ')}</p>`);
 if(p.over)bits.push(`<p class="kl-warn">${MAXW} words is the most. ${p.over} left out.</p>`);
 if(p.dup)bits.push(`<p class="kl-note">${p.dup} repeated ${p.dup===1?'word':'words'} removed.</p>`);
 pv.innerHTML=bits.join('');return p}
ACT.klBack=()=>home(ED&&ED.id);
ACT.klSave=()=>{
 const nm=$q('#kl-name',layer),p=preview();if(!p)return;
 if(!p.words.length){const b=$q('#kl-words',layer);b&&b.focus();b&&b.classList.add('kl-shake');setTimeout(()=>b&&b.classList.remove('kl-shake'),400);
  const pv=$q('#kl-pv',layer);pv&&pv.insertAdjacentHTML('afterbegin','<p class="kl-warn">Add at least one word.</p>');return}
 const name=(nm.value||'').trim().replace(/\s+/g,' ').slice(0,24)||DEFNAME,s=SP(),now=Date.now();
 let l=ED&&ED.id?byId(ED.id):null;
 if(!l&&s.lists.length>=MAXLISTS&&!ED.rok){const o=s.lists.slice().sort((a,b)=>(a.at||0)-(b.at||0))[0];ED.confirm=true;
  const w=$q('.kl-wrap',layer);if(w&&!$q('.kl-conf',w)){w.insertAdjacentHTML('beforeend',`<div class="kl-conf" role="alertdialog"><b style="font-size:28px">This replaces your oldest list: ${E(o.name)}. OK?</b><div class="kl-btns" style="justify-content:flex-start"><button class="btn" id="kl-keep" data-act="klKeep">Keep</button><button class="btn alt" data-act="klReplace">Replace</button></div></div>`);const k=$q('#kl-keep',layer);k&&(k.focus(),k.scrollIntoView({block:'center'}))}
  return}
 if(l){const old=l.stats||{},st={};p.words.forEach(w=>{const k=w.toLowerCase();if(old[k])st[k]=old[k]});l.name=name;l.words=p.words;l.stats=st;l.at=now}
 else{l={id:'l'+now.toString(36)+rnd(1296).toString(36),name,words:p.words,at:now,stats:{}};s.lists.push(l);
  while(s.lists.length>MAXLISTS){const o=s.lists.slice().sort((a,b)=>(a.at||0)-(b.at||0))[0];s.lists.splice(s.lists.indexOf(o),1);s.gone=s.gone||{};s.gone[o.id]=now}}
 if(s.gone)delete s.gone[l.id];
 setSel(l.id);try{save()}catch(e){}
 try{sfx.win&&sfx.win()}catch(e){}
 home(l.id)};
ACT.klReplace=()=>{if(ED)ED.rok=true;const c=$q('.kl-conf',layer);c&&c.remove();ED&&(ED.confirm=false);ACT.klSave()};
ACT.klDel=()=>{const l=ED&&ED.id?byId(ED.id):null;if(!l)return;ED.confirm=true;
 const w=$q('.kl-wrap',layer);if(!w||$q('.kl-conf',w))return;
 w.insertAdjacentHTML('beforeend',`<div class="kl-conf" role="alertdialog"><b style="font-size:28px">Delete ${E(l.name)}?</b><span class="kl-note">Its ${l.words.length} words and scores will be gone.</span><div class="kl-btns" style="justify-content:flex-start"><button class="btn" id="kl-keep" data-act="klKeep">Keep it</button><button class="btn alt" data-act="klDelYes">Delete</button></div></div>`);
 const k=$q('#kl-keep',layer);k&&(k.focus(),k.scrollIntoView({block:'center'}))};
ACT.klKeep=()=>{const c=$q('.kl-conf',layer);c&&c.remove();ED&&(ED.confirm=false);const b=$q('#kl-save',layer);b&&b.focus()};
ACT.klDelYes=()=>{const s=SP(),id=ED&&ED.id;if(!id)return;s.lists=s.lists.filter(l=>l.id!==id);s.gone=s.gone||{};s.gone[id]=Date.now();
 const g=Object.entries(s.gone).sort((a,b)=>b[1]-a[1]).slice(0,20);s.gone={};g.forEach(([k,v])=>{s.gone[k]=v});
 if(sel()===id)setSel('');try{save()}catch(e){}home()};

/* ---------------- LEARN / TEST sessions ---------------- */
function startSession(mode,l,words){
 if(!words||!words.length){home();return}
 openLayer();stopSay();
 Q={mode,l,q:words.map(w=>({w,retry:false})),k:0,total:words.length,ph:'look',typed:'',attempt:0,first:{},res:[],t0:performance.now(),tm:0,done:0,missed:[]};
 V={scr:'run'};enter()}
function cur(){return Q&&Q.q[Q.k]}
function lw(n){return Math.max(22,Math.min(84,Math.floor((Math.min(900,innerWidth*.92)-8*n)/n)))}
function enter(){
 const it=cur();if(!it){return finish()}
 Q.typed='';Q.attempt=0;Q.ph=Q.mode==='learn'?'look':'type';drawSession();
 if(Q.mode==='learn')setTimeout(()=>say(it.w,false,false),150);else setTimeout(()=>say(it.w,true,false),250)}
function blankSentence(w){
 const s=sentOf(w);if(!s)return'';
 const re=new RegExp('\\b'+w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
 if(!re.test(s))return'';
 return E(s).replace(re,()=>`<u style="width:${Math.max(3,w.length*.62).toFixed(1)}em">&nbsp;</u>`)}
function boxes(){
 const it=cur(),w=it.w,n=w.length,t=Q.typed,L=lw(Math.max(n,t.length)),sty=`--lw:${L}px`;
 if(Q.ph==='look')return `<div class="kl-row" style="${sty}">${[...w].map(c=>`<span class="kl-lb">${E(c)}</span>`).join('')}</div>`;
 if(Q.ph==='check'){
  const cs=hasCap(w),lo=cs?w:w.toLowerCase(),tl=cs?t:t.toLowerCase(),good=lo===tl,m=Math.max(n,t.length);
  const top=[...w].map((c,i)=>`<span class="kl-lb ${tl[i]===lo[i]?'ok':'bad'}">${E(c)}</span>`).join('');
  const bot=good?'':`<div class="kl-lab">You typed</div><div class="kl-row" style="${sty}">${[...Array(m)].map((_,i)=>tl[i]==null?'<span class="kl-lb ghost">&nbsp;</span>':`<span class="kl-lb ${tl[i]===lo[i]?'ok':'bad'}">${E(t[i])}</span>`).join('')}</div>`;
  return `<div class="kl-row" style="${sty}">${top}</div>${bot}`}
 const m=Math.max(n,t.length);
 return `<div class="kl-row" style="${sty}">${[...Array(m)].map((_,i)=>`<span class="kl-lb${i===t.length?' cur':''}">${i<t.length?E(t[i]):'&nbsp;'}</span>`).join('')}</div>`}
function hintHTML(){
 if(Q.ph==='look')return '<b>SPACE</b> cover it';
 if(Q.ph==='check'){const good=same(Q.typed,cur().w);return good?'<b>SPACE</b> next':'<b>SPACE</b> look again'}
 if(Q.mode==='learn')return Q.typed?'<b>SPACE</b> check':'<b>SPACE</b> look again';
 return Q.typed?'<b>SPACE</b> next':'<b>SPACE</b> skip'}
function drawSession(){
 const it=cur();if(!it)return;
 const pct=Math.round(Math.min(Q.done,Q.total)/Q.total*100),learn=Q.mode==='learn';
 const pn=Math.min(Q.done+1,Q.total);
 const ph=learn?(Q.ph==='look'?'LOOK':Q.ph==='type'?'COVER AND TYPE':'CHECK'):'LISTEN AND SPELL';
 const sent=!learn?blankSentence(it.w):'';
 let msg='';if(Q.ph==='check'){const good=same(Q.typed,it.w);msg=good?'Yes!':(Q.attempt>=2?'Nearly! We will try it again later.':'Almost! Look again.')}
 put(`<div class="kl-top"><div class="kl-prog"><span>${pn}/${Q.total}</span><div class="kl-bar"><i style="width:${pct}%"></i></div></div><button class="btn alt sm" data-act="klExit">Exit</button></div>
  <div class="kl-stage">
   <div class="kl-ph">${ph}</div>
   ${sent?`<div class="kl-sent">${sent}</div>`:''}
   <div id="kl-boxes">${boxes()}</div>
   <div class="kl-msg" id="kl-msg">${msg}</div>
  </div>
  <div class="kl-btns"><button class="btn-x kl-hear" data-act="klHear" aria-label="Hear the word" title="Hear it (Tab or Enter)" tabindex="-1"><img src="${spk()}" alt=""><span class="lb">HEAR<span class="tk">TAB</span></span></button></div>
  <div class="kl-hint" id="kl-hint" style="text-align:center">${hintHTML()}</div>`);
 if(speaking)pulse(true)}
function paintTyped(){const b=$q('#kl-boxes',layer);if(b)b.innerHTML=boxes();const h=$q('#kl-hint',layer);if(h)h.innerHTML=hintHTML()}
ACT.klHear=()=>{const it=cur();if(it)say(it.w,Q.mode==='test',true);try{document.activeElement&&document.activeElement.blur()}catch(e){}};
ACT.klExit=()=>{home(Q&&Q.l&&Q.l.id)};

function typeKey(ch){
 const it=cur();if(!it||Q.ph!=='type')return;
 if(Q.typed.length>=it.w.length+(Q.mode==='test'?2:0)){const s=$q('.kl-stage',layer);if(s){s.classList.remove('kl-shake');void s.offsetWidth;s.classList.add('kl-shake')}return}
 Q.typed+=ch;paintTyped();
 try{sfx.click&&sfx.click()}catch(e){}
 if(Q.typed.length>=it.w.length){clearTimeout(Q.tm);Q.tm=setTimeout(()=>{if(Q&&Q.ph==='type'&&cur()===it)submit()},Q.mode==='learn'?200:450)}}
function back(){if(!Q||Q.ph!=='type'||!Q.typed)return;clearTimeout(Q.tm);Q.typed=Q.typed.slice(0,-1);paintTyped()}
function submit(){
 const it=cur();if(!it)return;clearTimeout(Q.tm);
 const ok=same(Q.typed,it.w);
 if(Q.mode==='test'){
  Q.res.push({w:it.w,typed:Q.typed,ok});stat(Q.l,it.w,ok);Q.done++;Q.k++;
  if(Q.k>=Q.q.length)return finish();return enter()}
 /* LEARN: check with letter-by-letter feedback */
 if(!it.retry&&Q.attempt===0){Q.first[it.w]=ok;stat(Q.l,it.w,ok);if(!ok&&!Q.missed.includes(it.w))Q.missed.push(it.w)}
 Q.ph='check';drawSession();
 if(ok){try{sfx.ok&&sfx.ok(1)}catch(e){}}}
function learnNext(){
 const it=cur(),ok=same(Q.typed,it.w);
 if(!ok&&Q.attempt<2){Q.attempt++;Q.typed='';Q.ph='look';drawSession();say(it.w,false,false);return}
 /* right after a miss, or given up after 3 looks: it comes back once more later */
 if(!it.retry&&(Q.attempt>0||!ok)&&!Q.q.some((x,i)=>i>Q.k&&x.w===it.w))Q.q.splice(Math.min(Q.k+4,Q.q.length),0,{w:it.w,retry:true});
 if(!it.retry)Q.done++;
 Q.k++;if(Q.k>=Q.q.length)return finish();enter()}
function finish(){
 if(!Q)return;stopSay();const q=Q;
 if(q.mode==='learn')return learnEnd();
 testEnd()}

/* ---------------- results ---------------- */
function bookkeep(l,ok,len,secs,tests){
 try{S.xp=(+S.xp||0)+ok;S.time=(+S.time||0)+Math.round(secs||0);
  const sp=S.spell=S.spell||{};sp.done=(+sp.done||0)+len;
  if(tests){const r=S.rep=S.rep&&typeof S.rep==='object'?S.rep:{};r.hist=r.hist||{};const h=r.hist.spell=r.hist.spell||[];h.push({t:Date.now(),a:len?Math.round(ok/len*100):0});while(h.length>80)h.shift()}}catch(e){}
 touch(l);try{save()}catch(e){}}
function testEnd(){
 const q=Q,len=q.res.length,ok=q.res.filter(r=>r.ok).length,pct=len?Math.round(ok/len*100):0,miss=q.res.filter(r=>!r.ok);
 q.res.forEach(r=>tricky(r.w,r.ok));
 if(!q.l.teacher){const r=byId(q.l.id);if(r)r.res={ok,len,at:Date.now()}}
 bookkeep(q.l,ok,len,(performance.now()-q.t0)/1000,true);
 if(q.l.teacher){try{X.assignedListDone&&X.assignedListDone({acc:pct})}catch(e){}}
 const stars=pct>=90?3:pct>=70?2:1;
 V={scr:'res'};Q={res:q,l:q.l,mode:'result',miss:miss.map(r=>r.w),ok,len};
 try{sfx.win&&sfx.win()}catch(e){}
 const learnBtn=miss.length?`<button class="btn big nextbtn" data-act="klResLearn" id="kl-prim">Learn these</button>`:'';
 put(`<div class="kl-res"><h2>${q.l.teacher?'Teacher\'s test':'My spelling test'}</h2>
  <div class="kl-stars">${[0,1,2].map(i=>`<img src="${star(i<stars)}" alt="">`).join('')}</div>
  <div class="kl-big">${ok} of ${len}</div>
  ${miss.length?`<p class="kl-note">Words to practise</p><div class="kl-pr">${miss.map(r=>`<div>${E(r.w)}${r.typed?`<small>you typed: ${E(r.typed)}</small>`:'<small>skipped</small>'}</div>`).join('')}</div>
   <p class="kl-note">They are on My tricky words.</p>`:'<p class="kl-msg">Every word right!</p>'}
  <div class="kl-btns">${learnBtn}<button class="btn${miss.length?' alt':' big nextbtn'}" data-act="klResAgain" ${miss.length?'':'id="kl-prim"'}>Test again</button><button class="btn alt" data-act="klResDone">Done</button></div></div>`,'#kl-prim')}
ACT.klResLearn=()=>{const R=Q;if(!R||R.mode!=='result')return;startSession('learn',R.l,R.miss.slice())};
ACT.klResAgain=()=>{const R=Q;if(!R||R.mode!=='result')return;startSession('test',R.l,shuf(R.l.words))};
ACT.klResDone=()=>home(Q&&Q.l&&Q.l.id);
function learnEnd(){
 const q=Q,len=q.total,miss=q.missed.slice(),ok=len-miss.length;
 bookkeep(q.l,ok,len,(performance.now()-q.t0)/1000,false);
 V={scr:'res'};Q={l:q.l,mode:'result',miss,ok,len,learn:true};
 try{sfx.win&&sfx.win()}catch(e){}
 put(`<div class="kl-res"><h2>Nice studying!</h2>
  <div class="kl-big">${ok} of ${len}</div><p class="kl-note">right the first time</p>
  ${miss.length?`<p class="kl-note">Words to practise</p><div class="kl-pr">${miss.map(w=>`<div>${E(w)}</div>`).join('')}</div>`:'<p class="kl-msg">Every word right!</p>'}
  <div class="kl-btns"><button class="btn big nextbtn" data-act="klResAgain" id="kl-prim">Test me</button><button class="btn alt" data-act="klLearnAgain">${miss.length?'Learn tricky ones':'Learn again'}</button><button class="btn alt" data-act="klResDone">Done</button></div></div>`,'#kl-prim')}
ACT.klLearnAgain=()=>{const R=Q;if(!R||R.mode!=='result')return;startSession('learn',R.l,(R.miss.length?R.miss:R.l.words).slice())};

/* ================= keys ================= */
window.__klKey=e=>{
 try{
  if(!isOpen())return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target,field=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA');
  e.stopImmediatePropagation();                                   // the game underneath never sees these keys
  if(V.scr==='run'&&Q&&Q.l){
   const k=e.key;
   if(k==='Escape'){e.preventDefault();return ACT.klExit()}
   if(k==='Tab'||k==='Enter'){e.preventDefault();if(!e.repeat)ACT.klHear();return}
   if(k==='Backspace'){e.preventDefault();return back()}
   if(k===' '){e.preventDefault();if(e.repeat)return;
    if(Q.ph==='look'){Q.ph='type';Q.typed='';drawSession();return}
    if(Q.ph==='check')return learnNext();
    if(Q.typed){return submit()}
    if(Q.mode==='learn'){Q.ph='look';drawSession();return say(cur().w,false,false)}
    /* test: Space on an empty answer skips the word (counts as a miss, kindly) */
    Q.typed='';return submit()}
   if(k.length===1&&/[\p{L}'-]/u.test(k)){e.preventDefault();typeKey(k)}
   else if(k.length===1||/^Arrow/.test(k))e.preventDefault();
   return}
  if(e.key==='Escape'){e.preventDefault();
   if(V.scr==='edit'){if(ED&&ED.confirm)return ACT.klKeep();return ACT.klBack()}
   if(V.scr==='res')return ACT.klResDone();
   return closeLayer()}
  if(V.scr==='res'&&(e.key===' '||e.key==='Enter')&&!(t&&t.tagName==='BUTTON')){const b=$q('#kl-prim',layer);if(b){e.preventDefault();b.click()}return}
  if(V.scr==='edit'&&field&&e.key==='Enter'&&t.id==='kl-name'){e.preventDefault();const ta=$q('#kl-words',layer);ta&&ta.focus()}
 }catch(err){console.warn('[spell-list]',err)}};
/* a stray key-up must not click a focused button underneath either */
addEventListener('keyup',e=>{try{if(isOpen()&&V.scr==='run'&&(e.key===' '||e.key==='Enter'))e.preventDefault()}catch(err){}},true);

/* ================= hooks: home button, practice picker, teacher list ================= */
X.openAssignedList=function(list){try{if(K.cur!=='spell')K.set('spell')}catch(e){}
 const a=assigned();home(a?'teacher':undefined)};
X.splDebug={q:()=>Q,v:()=>V};
X.myList={open:()=>ACT.klOpen(),edit:id=>{ACT.klOpen();edit(id||null)},lists:()=>lists().map(l=>Object.assign({},l)),parse};
try{const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);
 try{if(K.cur==='spell'&&S.name){const hb=$q('#s-home .hbtns');
  if(hb&&!hb.querySelector('[data-act=klOpen]')){const pr=hb.querySelector('[data-act=practice]'),h='<button class="btn lav half kl-homebtn" data-act="klOpen">My spelling test</button>';
   pr?pr.insertAdjacentHTML('afterend',h):hb.insertAdjacentHTML('beforeend',h)}}}catch(e){console.warn('[spell-list]',e)}
 return r}}catch(e){}
})();
