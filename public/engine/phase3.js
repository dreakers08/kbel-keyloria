/* Collection hooks (world rewards, trophy shelf, friendship) + Grown-up feature switches */
(function(){
/* ---------- grown-up switches ---------- */
const PAR=[['typing','Typing lessons'],['math','Math lessons'],['spell','Spelling lessons'],['arcade','Arcade games'],['arctyping','Typing arcade'],['arcmath','Math arcade'],['arcspell','Spelling arcade'],['closet','Hero Closet and outfits'],['fx','Catch and evolve animations'],['story','Story cutscenes'],['visitor','Daily visitor'],['streak','Streak rewards'],['roam','Keylori walking on the menu'],['rarity','Rare Keylori glow'],['trophies','Trophy shelf'],['friends','Friendship levels'],['challenge','Share and challenge links']];
const SUBK=['typing','math','spell'],SUBN={typing:'Typing',math:'Math',spell:'Spelling'},ARCK={typing:'arctyping',math:'arcmath',spell:'arcspell'};
/* a feature is on unless this player's grown-up OR their class teacher turned it off */
/* a subject is on unless its switch is off (grown-up or class), or Focus mode locked play to a different subject. If everything would be off, Typing stays on. */
const raw=k=>!(S.par&&S.par[k]===0)&&!(window.CLS_LOCK&&window.CLS_LOCK[k]===0);
const onlyK=()=>{const o=S.par&&S.par.only;return SUBK.includes(o)&&raw(o)?o:''};
const subjOn=k=>raw(k)&&(!onlyK()||onlyK()===k);
const par=k=>{if(SUBK.includes(k)){if(subjOn(k))return true;return k==='typing'&&!SUBK.some(subjOn)}return raw(k)};window.parOn=par;window.PAR_LIST=PAR;
const arcadeOk=id=>par('arcade')&&par(ARCK[id]||'arcade');
const ymd=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* time limit: minutes per day across ALL subjects (S.time is one shared counter, S.rep.day buckets it per day) */
const todaySecs=()=>{try{window.kkRepTick&&kkRepTick()}catch(e){}const r=S.rep&&S.rep.day&&S.rep.day[ymd()];return r?SUBK.reduce((a,k)=>a+(r[k]||0),0):0};
const limitMin=()=>{const l=+(S.par&&S.par.limit)||0;if(!l)return 0;const x=S.par.xt&&S.par.xt.d===ymd()?+S.par.xt.m||0:0;return l+x};
const timeLeft=()=>{const l=limitMin();return l?Math.max(0,l*60-todaySecs()):Infinity};
const X=window.KKS_EXTRA=window.KKS_EXTRA||{};
X.subjectAllowed=id=>SUBK.includes(id)&&par(id);X.arcadeAllowed=id=>arcadeOk(id||(S.stream||'typing'));X.timeLeft=timeLeft;X.playAllowed=()=>timeLeft()>0;
/* worlds moved: quietly credit shards already earned */
function creditShards(){try{if(!S.story||typeof shardWon!=='function')return;const st=storyState();for(let w=1;w<=10;w++)if(shardWon(w)&&!st.shard[w]){st.shard[w]=1;st.intro[w]=1;st.taunt[w]=1}}catch(e){}}
function applyPar(){creditShards();document.body.classList.toggle('little',!!(S&&S.little));const b=document.body;PAR.forEach(([k])=>b.classList.toggle('no-'+k,!par(k)));
 try{b.classList.toggle('no-arcade',!arcadeOk(S.stream&&SUBK.includes(S.stream)?S.stream:'typing'))}catch(e){}}
window.applyPar=applyPar;
const _ld=load;load=function(){const r=_ld.apply(this,arguments);applyPar();return r};applyPar();
const _show=show;show=function(id){if(id==='arcade'&&par('arcade')&&!arcadeOk(S.stream&&SUBK.includes(S.stream)?S.stream:'typing')){id='home';try{toast('This arcade is switched off')}catch(e){}}
 if((id==='arcade'&&!par('arcade'))||(id==='shop'&&!par('closet')))id='home';const r=_show.call(this,id);applyPar();return r};
if(typeof catchAnim==='function'){const _ca=catchAnim;catchAnim=function(done){if(!par('fx')){done&&done();return}return _ca.apply(this,arguments)}}
if(typeof evolveAnim==='function'){const _ea=evolveAnim;evolveAnim=function(i,from,to,done){if(!par('fx')){done&&done();return}return _ea.apply(this,arguments)}}
if(typeof levelUpFX==='function'){const _lu=levelUpFX;levelUpFX=function(L,done){if(!par('fx')){done&&done();return}return _lu.apply(this,arguments)}}
if(typeof cutscene==='function'){const _cut=cutscene;cutscene=function(w,lines,kind,done){if(!par('story')){done&&done();return}return _cut.apply(this,arguments)}}

let GATE=null;
ACT.parGate=()=>{const a=6+Math.floor(Math.random()*4),b=3+Math.floor(Math.random()*7);GATE=a*b;
 modal(`<h2>GROWN-UPS ONLY</h2><div class="pgatebox"><p class="pgq">What is ${a} × ${b}?</p><input id="pgate" class="pgin" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Answer"></div>
 <div class="rbtns"><button class="btn" data-act="parCheck">OK</button><button class="btn alt" data-act="settings">BACK</button></div>`);setTimeout(()=>$('#pgate')?.focus(),50)};
ACT.parCheck=()=>{const v=+($('#pgate')?.value||0);if(v!==GATE){sfx.bad&&sfx.bad();toast('Not quite. Ask a grown-up!');return ACT.settings()}parPanel()};
window.parPanel=()=>parPanel();
function parPanel(){S.par=S.par||{};
 const cls=window.CLS_LOCK&&Object.values(window.CLS_LOCK).some(v=>v===0),only=onlyK(),lim=+S.par.limit||0,tm=Math.round(todaySecs()/60);
 const row=(k,t,sub)=>`<div class="setrow"><span>${t}${sub?`<small class="muted" style="display:block;font-size:16px">${sub}</small>`:''}</span><div class="seg"><button class="${par(k)?'on':''}" data-act="parSet" data-k="${k}" data-v="1">ON</button><button class="${par(k)?'':'on'}" data-act="parSet" data-k="${k}" data-v="0">OFF</button></div></div>`;
 const seg=(act,key,cur,opts)=>`<div class="seg">${opts.map(([v,t])=>`<button class="${String(cur)===String(v)?'on':''}" data-act="${act}" data-v="${v}">${t}</button>`).join('')}</div>`;
 const lab=new Map(PAR),sub=['typing','math','spell'],arc=['arcade','arctyping','arcmath','arcspell'],ext=PAR.filter(([k])=>!sub.includes(k)&&!arc.includes(k));
 modal(`<h2>FOCUS MODE</h2><p class="muted" style="margin:0">Settings for ${esc(S.name||'this player')}.</p>${cls?'<p class="muted" style="margin:4px 0">Some features are turned off by your class teacher.</p>':''}
 <h3 class="parh">Subjects</h3>${sub.map(k=>row(k,lab.get(k))).join('')}
 <div class="setrow"><span>Focus on one subject<small class="muted" style="display:block;font-size:16px">Locks play to one subject. The others are greyed out.</small></span>${seg('parOnly','only',only,[['','OFF'],['typing','Typing'],['math','Math'],['spell','Spelling']])}</div>
 <div class="setrow"><span>Daily play time<small class="muted" style="display:block;font-size:16px">One limit for Typing, Math and Spelling together. Played today: ${tm} min</small></span>${seg('parLimit','limit',lim,[[0,'NONE'],[15,'15'],[30,'30'],[45,'45'],[60,'60'],[90,'90']])}</div>
 <h3 class="parh">Arcade</h3>${arc.map(k=>row(k,lab.get(k))).join('')}
 <h3 class="parh">Extras</h3><div class="setrow focusrow"><span>Focus mode<small class="muted" style="display:block;font-size:16px">Turns every extra and arcade switch off (subjects stay as set)</small></span><div class="seg"><button data-act="parFocus" data-v="1">ALL OFF</button><button data-act="parFocus" data-v="0">ALL ON</button></div></div>
 ${ext.map(([k,t])=>row(k,t)).join('')}
 <div class="rbtns"><button class="btn" data-act="parDone">DONE</button>${window.__gu?'<button class="btn alt" data-act="grownups">TEACHERS</button>':''}</div>`)}
ACT.parOnly=d=>{S.par=S.par||{};S.par.only=d.v||'';save();applyPar();try{if(S.par.only&&window.KKS&&KKS.set&&(S.stream||'typing')!==S.par.only)KKS.set(S.par.only)}catch(e){}parPanel();lockTiles()};
ACT.parLimit=d=>{S.par=S.par||{};S.par.limit=+d.v||0;save();parPanel()};
ACT.parLittle=d=>{setLittle(d.v==='1');save();applyPar();parPanel()};
ACT.parFocus=d=>{S.par=S.par||{};PAR.forEach(([k])=>{if(!SUBK.includes(k))S.par[k]=d.v==='1'?0:1});save();applyPar();parPanel()};
ACT.parSet=d=>{S.par=S.par||{};const v=+d.v;
 if(SUBK.includes(d.k)&&v===0&&!SUBK.some(k=>k!==d.k&&subjOn(k))){try{toast('Keep at least one subject on')}catch(e){}return parPanel()}
 S.par[d.k]=v;if(SUBK.includes(d.k)&&v===0&&S.par.only===d.k)S.par.only='';save();applyPar();parPanel();lockTiles()};
ACT.parDone=()=>{closeModal();try{({home:renderHome,binder:renderBinder,map:renderMap}[screen]||(()=>{}))()}catch(e){}};
const _set=ACT.settings;ACT.settings=function(){_set.apply(this,arguments);const box=$('#modal .mbox')||$('#modal');const done=box&&[...box.querySelectorAll('[data-act=close]')].pop();
 if(done&&!box.querySelector('[data-act=parGate]'))done.insertAdjacentHTML('beforebegin','<div class="setrow parrow"><span>Grown-up settings<small class="muted" style="display:block;font-size:16px">Turn features on or off</small></span><button class="btn sm volt" data-act="parGate">OPEN</button></div>')};

/* ---------- subject locks on Home and the map; daily time limit ---------- */
function lockTiles(){try{const K=window.KKS;if(!S||!S.name)return;if(typeof screen!=='undefined'&&screen!=='home'&&screen!=='map')return;
 if(K&&K.set&&!K.__lk){K.__lk=1;const _s=K.set;K.set=function(id){if(SUBK.includes(id)&&!par(id)){const to=SUBK.find(par)||'typing';if(to!==id){try{toast(SUBN[id]+' is locked')}catch(e){}}id=to}return _s.call(this,id)}}
 const cur=S.stream&&SUBK.includes(S.stream)?S.stream:'typing';
 if(K&&K.set&&!par(cur)){K.set(SUBK.find(par)||'typing');return}
 applyPar();
 document.querySelectorAll('[data-act=stream]').forEach(t=>{const id=t.dataset.id,ok=par(id);t.classList.toggle('locked',!ok);t.disabled=!ok;if(!ok&&t.classList.contains('stile')&&!t.querySelector('.stlock'))t.insertAdjacentHTML('beforeend','<span class="stlock">LOCKED</span>')});
 const box=document.querySelector('#s-home .stiles');if(!box)return;
 SUBK.forEach(id=>{if(!par(id)&&!box.querySelector('[data-id="'+id+'"],[data-lk="'+id+'"]'))box.insertAdjacentHTML('beforeend',`<div class="stile ${id} locked" data-lk="${id}" role="img" aria-label="${SUBN[id]}. Locked by a grown-up"><span class="st-name">${SUBN[id].toUpperCase()}</span><span class="stlock">LOCKED</span></div>`)});
 const kids=[...box.children],idx=c=>SUBK.indexOf(c.dataset.id||c.dataset.lk),sorted=kids.slice().sort((a,b)=>idx(a)-idx(b));
 if(kids.some((c,k)=>c!==sorted[k]))sorted.forEach(c=>box.appendChild(c));
 box.classList.toggle('two',box.children.length===2)}catch(e){console.warn('[lockTiles]',e)}}
window.kkLockTiles=lockTiles;
let LT=0;new MutationObserver(()=>{if(LT)return;LT=requestAnimationFrame(()=>{LT=0;lockTiles()})}).observe(document.body,{childList:true,subtree:true});
document.head.insertAdjacentHTML('beforeend','<style>.stile.locked,.strmb.locked{opacity:.5;filter:grayscale(1);cursor:not-allowed;pointer-events:none}.stlock{display:block;font-size:15px;letter-spacing:.08em;color:#f0c860;margin-top:2px}h3.parh{margin:12px 0 2px;font-size:20px;color:#f0c860}</style>');
function limitModal(){const mt=limitMin();modal(`<h2>ALL DONE FOR TODAY!</h2><p style="text-align:center;margin:0 0 8px">You played ${Math.round(todaySecs()/60)} minutes. Great work! See you tomorrow.</p><div class="rbtns"><button class="btn" data-act="close">OK</button><button class="btn alt" data-act="parMore">Grown-up: +15 min</button></div>`)}
ACT.parMore=()=>{const go=()=>{S.par=S.par||{};const x=S.par.xt&&S.par.xt.d===ymd()?S.par.xt.m:0;S.par.xt={d:ymd(),m:x+15};save();closeModal();try{toast('15 more minutes')}catch(e){}};if(typeof kkGate==='function')kkGate(go,'A grown-up can add more play time today.');else go()};
if(typeof startStage==='function'){const _ss=startStage;startStage=function(n,mode){if(timeLeft()<=0){limitModal();return}return _ss.apply(this,arguments)}}
if(typeof ACT.practice==='function'){const _pr=ACT.practice;ACT.practice=function(){if(timeLeft()<=0){limitModal();return}return _pr.apply(this,arguments)}}
{const _s2=show;show=function(id){if(id==='arcade'&&timeLeft()<=0){limitModal();id='home'}return _s2.call(this,id)}}

/* ---------- friendship ---------- */
const LIKE={Leaf:'sunny meadows',Aqua:'splashing in puddles',Spark:'zapping static off socks',Rock:'collecting shiny pebbles',Flame:'toasting marshmallows',Crystal:'counting its own sparkles',Shadow:'playing hide and seek',Sky:'racing the clouds',Frost:'making snow angels',Star:'wishing on shooting stars',Bug:'humming along with bees',Ghost:'saying BOO very quietly',Metal:'polishing its armor',Sand:'building sand castles',Candy:'sharing sweets',Storm:'drumming along with thunder',Ocean:'surfing big waves',Magma:'napping somewhere warm',Aurora:'dancing with the northern lights',Legend:'old tales of heroes'};
const CHEER=['Go, go, go!','You have got this!','Fingers of lightning!','Keep it up, hero!','Type like the wind!'];
const FT=[0,3,8,14,20];
const fpts=i=>lessonPts(i)+2*((S.petc||{})[i]||0);
const flvl=i=>FT.filter(t=>fpts(i)>=t).length;
window.friendLevel=flvl;
function stories(i,lv){const sp=SPECIES[i],n=sp.n[0],out=[];
 if(lv>=3)out.push(`${n} told you a secret: it loves ${LIKE[sp.t]||'adventures with you'}.`);
 if(lv>=5)out.push(`${n} says you are its best friend. Every time you type, it cheers: “${CHEER[i%CHEER.length]}”`);return out}
const hearts=lv=>`<span class="hearts">${[1,2,3,4,5].map(k=>`<i class="${k<=lv?'on':''}">♥</i>`).join('')}</span>`;
const _card=ACT.card;ACT.card=function(d){_card.apply(this,arguments);if(!par('friends'))return;const i=+d.k.split('-')[0],box=$('#mbox');if(!box||box.querySelector('.friendbox'))return;
 const lv=flvl(i),st=stories(i,lv),nx=FT[lv];
 const html=`<div class="friendbox"><div class="fb-top"><b>FRIENDSHIP</b>${hearts(lv)}</div>${st.map(s=>`<p class="fstory">${esc(s)}</p>`).join('')}${nx!=null?`<small class="muted">${nx-fpts(i)} more stars or play times to reach level ${lv+1}${lv+1===3||lv+1===5?' and unlock a story':''}.</small>`:'<small class="muted">Best friends forever!</small>'}</div>`;
 const rb=box.querySelector('.rbtns');rb?rb.insertAdjacentHTML('beforebegin',html):box.insertAdjacentHTML('beforeend',html)};
if(typeof petDone==='function'){const _pd=petDone;petDone=function(){try{if(PET){S.petc=S.petc||{};S.petc[PET.i]=(S.petc[PET.i]||0)+1}}catch(e){}return _pd.apply(this,arguments)}}

/* ---------- world completion ---------- */
const wRange=w=>[WSTART[w-1],(WSTART[w]||LESSONS.length)];
const wList=w=>{if(window.SEQWL)return SEQWL(w);const[a,b]=wRange(w);return Array.from({length:b-a},(_,k)=>a+k)};
const wDone=w=>{for(const i of wList(w))for(let f=0;f<3;f++)if(!S.cards[i+'-'+f])return false;return true};
const wCount=w=>{const L=wList(w);let n=0;for(const i of L)for(let f=0;f<3;f++)if(S.cards[i+'-'+f])n++;return[n,L.length*3]};
function checkWorlds(){S.wrew=S.wrew||{};const got=[];for(let w=1;w<WSTART.length+1;w++)if(!S.wrew[w]&&wDone(w)){S.wrew[w]=1;S.gems+=50;got.push(w)}
 if(got.length){save();setTimeout(()=>toast(`World ${got.join(', ')} binder page complete! +${50*got.length} diamonds`),1200)}}

/* results: friendship-up banner + world check */
const _res=results;results=function(r){const i=typeof P!=='undefined'?P.fi:null;const before=(S.frl||{})[i];kkSafe(_res,this,arguments);
 try{if(!r||!r.pass||P.practice||i==null)return;checkWorlds();S.frl=S.frl||{};const lv=flvl(i);
  if(before!=null&&lv>before&&par('friends')){const b=$('#mbox .bigstars');b&&b.insertAdjacentHTML('afterend',`<div class="banner frban">♥ ${esc(SPECIES[i].n[0])} friendship level ${lv}!${lv===3||lv===5?' New story unlocked!':''}</div>`)}
  S.frl[i]=lv;save()}catch(e){}};

/* binder: world pages + trophy shelf */
const _rb=renderBinder;renderBinder=function(){const r=_rb.apply(this,arguments);try{checkWorlds();const root=$('#s-binder');if(!root)return r;const tb=root.querySelector('.topbar');
 let h='<div class="wpages">'+WORLDS.map((W,k)=>{const[n,t]=wCount(k+1),done=n>=t;return `<div class="wpage ${done?'done':''}" title="${esc(W.name)}"><b>W${k+1}</b><small>${done?'★ DONE':n+'/'+t}</small></div>`}).join('')+'</div>';
 const tro=Object.entries(S.cards).filter(([k,c])=>c.tier==='gold'||c.tier==='diamond').sort((a,b)=>(b[1].tier==='diamond')-(a[1].tier==='diamond'));
 h+=`<div class="trophy"><div class="tr-head"><b>TROPHY SHELF</b><small>${tro.length} gold and diamond Keylori</small></div><div class="shelf">${tro.length?tro.map(([k,c])=>{const[i,f]=k.split('-').map(Number);return `<button class="tro ${c.tier}" data-act="card" data-k="${k}" title="${esc(SPECIES[i].n[f])}">${creatureSVG(i,f,'fit big',c.tier)}</button>`}).join(''):'<span class="muted">Catch a gold or diamond Keylori to put it here!</span>'}</div></div>`;
 tb&&!root.querySelector('.wpages')&&tb.insertAdjacentHTML('afterend',h)}catch(e){}return r};

/* ---------- little learners (under 5) ---------- */
/* little-learner mode only makes sense before all letters are learned: switch it off for anyone past that */
function littleCheck(){try{if(S.little&&(S.age!=='u5'||(typeof EI==='function'?EI(Math.floor(Math.max(0,nextStage())/NST)):Math.floor(Math.max(0,nextStage())/NST))>=15)){S.little=false;if(S.age==='u5')S.age=null;if(S.set.len===.6)S.set.len=1.4;save()}}catch(e){}}
const _ldL=load;load=function(){const r=_ldL.apply(this,arguments);littleCheck();return r};setTimeout(littleCheck,0);
function setLittle(on){S.little=!!on;if(on){S.age='u5';S.set.voice=true;S.set.len=.6;S.placed=true;S.skip=0}else{if(S.set.len===.6)S.set.len=1.4}}
window.setLittle=setLittle;
const _gt=genText;genText=function(i,s,pr){if(!S.little||pr||(typeof P!=='undefined'&&P.mode==='place'))return _gt.apply(this,arguments);
 const L=LESSONS[i]||{},ls=[...learned(i)].filter(c=>/[a-z]/.test(c)),nw=[...(L.k||'')].filter(c=>/[a-z]/.test(c));
 const pool=nw.length?[...nw,...nw,...nw,...ls]:ls.length?ls:['f','j'],n=8+Math.min(s||0,7)*1;
 const out=[];for(let k=0;k<n;k++){let c=rand(pool);if(out.length&&c===out[out.length-1]&&pool.length>1)c=rand(pool);out.push(c)}return out.join(' ')};
let AGE=null;
ACT.agePick=d=>{AGE=d.v;document.querySelectorAll('.agerow button').forEach(b=>b.classList.toggle('on',b.dataset.v===AGE));sfx.click&&sfx.click()};
const _sn=ACT.saveName;ACT.saveName=function(){const first=!S.name;const r=_sn.apply(this,arguments);if(first&&S.name&&AGE){S.age=AGE;if(AGE==='u5')setLittle(true);AGE=null;save();applyPar();try{renderHome()}catch(e){}}return r};
const _rh=renderHome;renderHome=function(){kkSafe(_rh,this,arguments);const nb=$('#s-home .namebox');if(nb&&!S.name&&!$('#s-home .agerow'))nb.insertAdjacentHTML('afterend',`<div class="agerow"><span>How old are you?</span><div class="seg">${[['u5','Under 5'],['5to7','5 to 7'],['8up','8 and up']].map(([v,t])=>`<button class="${AGE===v?'on':''}" data-act="agePick" data-v="${v}">${t}</button>`).join('')}</div></div>`);
 if(S.little){const pl=$('#s-home [data-act=place]');pl&&pl.closest('p')?.remove()}};
try{if(screen==='home')renderHome()}catch(e){}
})();
