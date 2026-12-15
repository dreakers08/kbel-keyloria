/* spell-adv.js: the SPELLING stream (Keyloria Kingdom), Phase D2.
   Registers 'spell' with KKS and runs its CLASSIC parts on the shared stage (hero, Scrambler holding the caged Keylori, lasers, HP bar,
   letter strip, finger hints). Words come from SPELLD.wordsFor. Classic parts alternate LOOK (word shown, then covered: type it from
   memory) and HEAR (the word is spoken, then its sentence). Boss Test classic part = a mini Bee (hear mode, hardest words); KKS.finishClassic
   then hands over to the hybrid runner boss (bossCfg -> RUNNER_SPELL). Runner parts: runnerCfg -> RUNNER_SPELL (runner-spell.js).
   Does not touch spelling.js (the old Spelling modes) and never writes S.hist or S.ks. */
(function(){
if(typeof window==='undefined'||!window.KKS||typeof P==='undefined'&&typeof S==='undefined')return;
const K=window.KKS,$q=(s,r)=>(r||document).querySelector(s);
const hasSpeech=()=>'speechSynthesis' in window;

/* ---------- natural voices: wait ONCE for voiceschanged before the first spoken line (robot voice on the first line otherwise) ---------- */
let vReady=false,vWait=[],vPrimed=false;
function primeVoices(){if(vPrimed||!hasSpeech())return;vPrimed=true;try{speechSynthesis.getVoices();window.kkPickVoice&&window.kkPickVoice()}catch(e){}}
function voicesReady(cb){
 if(vReady||!hasSpeech()){cb();return}
 vWait.push(cb);if(vWait.length>1)return;
 const go=()=>{if(vReady)return;vReady=true;try{window.kkPickVoice&&window.kkPickVoice()}catch(e){}const w=vWait;vWait=[];w.forEach(f=>{try{f()}catch(e){}})};
 try{if(speechSynthesis.getVoices().length)return go();speechSynthesis.addEventListener('voiceschanged',go,{once:true});setTimeout(go,1500)}catch(e){go()}}
primeVoices();
const PRON={the:'thuh',a:'uh',was:'wuz',of:'uv',said:'sed',does:'duz',one:'won',two:'too',once:'wunce',live:'liv'};
/* Spelling words are core content: they follow the master SOUND setting (S.set.sound), NOT the optional narration switch (S.set.voice).
   Sound off = no auto speech (the visual cue is still there). An explicit HEAR press always speaks (opts.force). */
const soundOn=()=>!!(hasSpeech()&&window.kkSpellSay&&S.set&&S.set.sound!==false);
function sayParts(parts,cb,opts){   // parts: [[text,rate,pauseAfterMs],...]; true when it will really speak
 opts=Object.assign({},opts||{});
 if(!hasSpeech()||!window.kkSpellSay){if(cb)setTimeout(cb,0);return false}
 opts.cb=cb;return window.kkSpellSay(parts,opts)}
function sentOf(it){return it.s||(window.SPELLD&&SPELLD.sentence?SPELLD.sentence(it.w):'')||''}
/* word, pause, example sentence, pause, word again. opts: force (HEAR button), onFirst (first saying of the word ended) */
function sayWord(it,slow,cb,opts){const w=it.w,p=PRON[w]||w,sent=sentOf(it);opts=opts||{};
 const R=P&&P.sp;
 const fin=()=>{if(R)R.speaking=false;try{cueSpeak(false)}catch(e){}if(cb)cb()};
 const will=(opts.force||soundOn());
 if(will){try{cueSpeak(true)}catch(e){}if(R)R.speaking=true}
 const sp=sayParts([[p+'.',slow?.6:.8,500],[sent,slow?.7:.85,500],[p+'.',slow?.6:.8,0]],fin,{force:opts.force,onPart:ix=>{if(ix===0&&opts.onFirst)opts.onFirst()}});
 if(!sp){if(R)R.speaking=false;if(opts.onFirst)opts.onFirst()}
 return sp}
const SND={a:'aah',e:'eh',i:'ih',o:'ah',u:'uh',b:'buh',c:'kuh',d:'duh',f:'fff',g:'guh',h:'huh',j:'juh',k:'kuh',l:'lll',m:'mmm',n:'nnn',p:'puh',q:'kwuh',r:'rrr',s:'sss',t:'tuh',v:'vvv',w:'wuh',x:'ks',y:'yuh',z:'zzz'};

/* ---------- small fallback list (only if SPELLD is missing) ---------- */
const FALL=['cat','sun','hat','pig','dog','map','bus','net','fox','cup'];

/* ---------- CSS ---------- */
try{document.head.insertAdjacentHTML('beforeend',`<style>
.sphearb{position:absolute;left:3%;bottom:7%;z-index:4;display:flex;align-items:center;gap:6px;padding:6px 10px 8px;border:0;border-radius:0;background:var(--panel2,#2a2150);color:var(--ink,#fff6e0);font-family:var(--display);font-size:16px;cursor:pointer;box-shadow:0 4px 0 #0a0f2e,inset 0 0 0 2px #4a3d62}
.sphearb img{width:48px;height:32px;image-rendering:pixelated;display:block}.sphearb:active{transform:translateY(2px)}
.spsplat{position:absolute;z-index:5;width:4px;height:4px;pointer-events:none;image-rendering:pixelated;background:#c0407a;
 box-shadow:-8px -4px 0 #c0407a,8px -8px 0 #e070a0,12px 4px 0 #c0407a,-4px 8px 0 #8a2a5a,4px 12px 0 #e070a0,-12px 8px 0 #8a2a5a,0 0 0 4px #c0407a,4px 0 0 4px #c0407a,-4px 4px 0 4px #8a2a5a,16px -4px 0 #8a2a5a;animation:spsplat .6s steps(5) forwards}
@keyframes spsplat{0%{transform:scale(.5);opacity:1}30%{transform:scale(1.5)}100%{transform:scale(1.5);opacity:0}}
#spcue{position:absolute;left:27%;width:26%;bottom:5%;z-index:4;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:'Jersey 10',monospace;font-size:clamp(20px,2.4vw,28px);letter-spacing:.06em;color:#e8e2f4;text-transform:uppercase;text-align:center;line-height:1.05;text-shadow:0 2px 0 #0a0f2e;pointer-events:none}
#spcue .tx{background:rgba(10,15,46,.78);padding:2px 8px;min-height:1em}#spcue .tx b{color:#f0c860;font-weight:400;letter-spacing:.12em}#spcue .tx:empty{display:none}
#spcue .brow{display:flex;align-items:flex-end;gap:10px;pointer-events:auto}
#spcue .sphearb{position:static;display:flex;align-items:center;gap:12px;padding:7px 14px 9px;min-height:64px;background:#3a2a6a;color:#fff6e0;font-size:30px;letter-spacing:.1em;line-height:1;box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #f0c860}
#spcue .sphearb:hover{background:#4a3a80}#spcue .sphearb:focus-visible{outline:3px solid #8ff0ff}
#spcue .sphearb img{width:72px;height:48px;flex:none}
#spcue .sphearb .lb{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
#spcue .tk{display:inline-block;background:#e8ecff;color:#0b1033;border-bottom:3px solid #8f98d0;padding:3px 7px 1px;font-size:16px;line-height:1;letter-spacing:.1em;text-shadow:none}
#spcue .spseeb{border:0;border-radius:0;cursor:pointer;background:#2a2150;color:#e8e2f4;font-family:inherit;font-size:20px;letter-spacing:.1em;padding:6px 10px 8px;min-height:40px;box-shadow:0 4px 0 #0a0f2e,inset 0 0 0 2px #4a3d62}
#spcue .spseeb[hidden]{display:none}
#spcue.pulse .sphearb{animation:spcuebtn .45s steps(2) infinite}
#spcue.pulse img{animation:spcuep .3s steps(2) infinite}
@media(min-width:1700px){#spcue .sphearb{min-height:88px;font-size:38px}#spcue .sphearb img{width:96px;height:64px}#spcue .tk{font-size:20px}}
@keyframes spcuebtn{0%{box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #f0c860}100%{box-shadow:0 5px 0 #0a0f2e,inset 0 0 0 3px #fff6e0,0 0 0 4px #f0c860}}
@keyframes spcuep{0%{transform:translateY(0)}100%{transform:translateY(-4px)}}
#stripIn span.oops{color:#ff5a5a!important;animation:spoops .4s steps(4)}@keyframes spoops{0%{transform:translateX(-4px)}25%{transform:translateX(4px)}50%{transform:translateX(-3px)}75%{transform:translateX(3px)}100%{transform:none}}
#stripIn span.sph{color:#6f79b8}#stripIn span.spdot{color:var(--good)}
.fhint .splook{font-family:var(--display);font-size:20px;letter-spacing:.06em}
</style>`)}catch(e){}

/* pixel speaker icon (the replay button has no text: Tab does the same) */
let SPK=null;
function speakerURL(){return SPK||(SPK=PXG(['....oo......','...oGGo...c.','ooooGGo.c..c','oGGGGGo..c.c','oGGGGGo.c..c','oooGGGo..c.c','...oGGo.c..c','....oo...c..'].map(r=>r.padEnd(12,'.')),{o:'#2a1d3e',G:'#f0c860',c:'#fff6e0'}).toDataURL())}

/* ---------- topics ---------- */
const topicFor=(w,slot,kind)=>{const L=window.SPELLD&&SPELLD.lesson?SPELLD.lesson(w,slot&&slot.k!=null?slot.k:(kind==='boss'?8:kind==='review'?7:0)):null;return L?L.id:''};
const REGION=['Rhymes, sounds and first words','Short vowels, digraphs and blends','Long vowels and word endings','Sounds, plurals and silent letters','Soft c and g, prefixes, Canadian spelling','Word endings and word roots','Roots, -ible and -able, tricky patterns','Greek and Latin word parts','Prefixes, suffixes and school words','Big words and French words in Canada','Review: Kindergarten to Grade 4','Review: Grades 5 to 8'];

/* ---------- build the round ---------- */
function mode(sl,s){return sl&&sl.kind==='boss'?'bee':((s>>1)&1)?'hear':'look'}
function pickWords(sl,s,seed){
 const w=sl.w,cnt=w===1?5:w<=3?6:8,part=Math.min(7,s+(sl.g?2:0));let list=[];
 try{list=SPELLD.wordsFor(w,sl.k,part,w===1?cnt*3:cnt,seed)||[]}catch(e){console.warn('[spell-adv]',e)}
 if(w===1){const sh=list.filter(x=>x.w.length<=4);list=(sh.length>=cnt?sh:sh.concat(list.filter(x=>x.w.length>4))).slice(0,cnt)}
 else list=list.slice(0,cnt);
 if(!list.length)list=FALL.slice(0,cnt).map(x=>({w:x,s:''}));
 return list.map(x=>({w:String(x.w).toLowerCase(),s:x.s||'',miss:0,retry:false}))}

function classic(n){
 primeVoices();
 const i=P.i,s=P.s,sl=K.slot(i)||{w:1,k:0,kind:'learn',g:0},st=(S.streams&&S.streams.spell)||{};
 const rn=(+st.rn||0);st.rn=rn+1;
 const md=mode(sl,s),boss=sl.kind==='boss',w1=sl.w===1;
 const R={md,boss,w1,sl,nog:sl.w>=3,q:pickWords(sl,s,n+'|'+rn),k:0,pos:0,phase:'off',vis:false,combo:0,typed:0,right:0,res:[],timers:[],noSpeech:!hasSpeech()};
 R.len=R.q.length;R.cleared=0;
 P.sp=R;P.mist=new Set();P.combo=0;P.start=performance.now();P.last=performance.now();P.tier=null;P.maxCombo=0;
 const foeI=P.i+'-'+formNow(P.i),[fi,ff]=foeI.split('-').map(Number);P.fi=fi;P.ff=ff;
 const name=SPECIES[fi].n[ff],vname=villainName(P.i,boss);
  $q('#arena').innerHTML=`${scn()}<div class="bubble" id="bubble"></div><div class="hero" id="hero">${zookSVG()}</div><div class="foe" id="foe"><div class="cage">${creatureSVG(fi,ff,'px',null)}</div></div><div class="villain ${boss?'boss':''}" id="vil">${villainSVG(P.i,boss)}</div>
 <div class="fmeter"><span class="fname">${vname}</span><div class="bar"><i id="fbar" style="width:100%"></i></div><span class="flab">Free ${name}!</span></div>
 <div id="spcue"><span class="tx"></span><div class="brow"><button class="sphearb" id="sphear" data-act="spHear2" aria-label="Hear the word" title="Hear it (Tab or Enter)"><img src="${speakerURL()}" alt=""><span class="lb">HEAR<span class="tk">TAB</span></span></button>${!w1?'<button class="spseeb" id="spsee" data-act="spSee" aria-label="See the word once" title="See it (Shift+Tab)">SEE</button>':''}</div></div>`;
 try{$q('#strip').classList.remove('shake')}catch(e){}
 P.phase='play';P.onKey=(ch,caps)=>onKey(R,ch,caps);
 say(boss?'Spelling Bee!':md==='look'?'Look, cover, type!':md==='hear'?'Listen and spell!':`Save ${name}!`);
 const go=()=>{if(!alive(R))return;if(typeof SPLASH!=='undefined'&&SPLASH){R.timers.push(setTimeout(go,150));return}load(R)};   // the lesson splash must be gone before the first word
 R.timers.push(setTimeout(go,w1?300:700))}

const alive=R=>P&&P.sp===R&&P.stream==='spell'&&screen==='play'&&P.phase==='play';
const cur=R=>R.q[R.k];
function later(R,ms,f){R.timers.push(setTimeout(()=>{if(alive(R))f()},ms))}
function clearT(R){R.timers.forEach(clearTimeout);R.timers=[]}

/* ---------- BRIEF LOOK: how long the word is shown before it is covered (world 1 keeps it visible: copying is the skill there) ---------- */
function flashMs(R,it){const w=R.sl.w,n=it.w.length,t=w<=3?[2000,150]:w<=7?[1200,100]:[800,80];return Math.round(t[0]+t[1]*n)}
function startFlash(R){if(R.phase!=='listen')return;clearT(R);const it=cur(R);R.phase='show';R.vis=true;R.flash=true;draw(R);say('Look!');
 try{setTarget(null);$q('#fhint').innerHTML='<span class="splook">SPACE: cover it</span>'}catch(e){}
 later(R,flashMs(R,it),()=>cover(R))}
function listenThenFlash(R,it,delay,force){   // say the word, then flash it briefly once the speaking has ended
 R.phase='listen';R.flash=true;R.vis=false;draw(R);try{setTarget(null);$q('#fhint').innerHTML=''}catch(e){}
 if(!force&&!soundOn()){later(R,delay,()=>startFlash(R));return}   // sound off: flash the word right away (the visual cue is the sentence + the HEAR button)
 const tok=R.tok=(R.tok||0)+1;
 later(R,delay,()=>sayWord(it,false,()=>{if(alive(R)&&R.tok===tok&&R.phase==='listen')startFlash(R)},{force}));
 later(R,delay+16000,()=>{if(R.tok===tok&&R.phase==='listen')startFlash(R)})}

/* ---------- visual for everything spoken: the example sentence with the word blanked (or blanks + letter count when there is no sentence) ---------- */
function blankSentence(it){
 const w=it.w,sent=sentOf(it),blanks='_'.repeat(w.length);
 if(sent){const esc1=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  let re=new RegExp('\\b'+esc1(w)+'\\b','i');
  if(!re.test(sent)){const st=w.length>4?w.slice(0,w.length-1):w;re=new RegExp('\\b'+esc1(st)+'[a-z]*','i')}   // inflected form in the sentence
  if(re.test(sent))return{html:esc(sent).replace(new RegExp(re.source,'i'),()=>'<b>'+blanks+'</b>')}}
 return{html:'<b>'+[...blanks].join(' ')+'</b>'}}
function cueSet(R){const el=$q('#spcue');if(!el)return;const it=cur(R);if(!it)return;const t=el.querySelector('.tx');if(t)t.innerHTML=blankSentence(it).html}
function cueSpeak(on){const el=$q('#spcue');if(!el)return;clearTimeout(cueSpeak.t);el.classList.toggle('pulse',!!on);if(on)cueSpeak.t=setTimeout(()=>el.classList.remove('pulse'),14000)}
function seeShow(R){const b=$q('#spsee');if(b){const it=cur(R);b.hidden=!!(R.w1||!it||it.peeked)}}

/* ---------- one word ---------- */
function load(R){
 if(R.k>=R.q.length)return end(R);
 const it=cur(R);it.miss=0;R.pos=0;R.rev=false;R.helpPos=-1;clearT(R);cueSet(R);seeShow(R);
 if(it.blind&&!R.w1){R.phase='type';R.vis=false;R.flash=false;draw(R);target(R);say('Once more!');if(!R.noSpeech)later(R,350,()=>sayWord(it,false,null,{onFirst:()=>{R.firstDone=true}}))}   // a tricky word coming back: no flash, listen and spell it
 else if(R.md==='look'&&!R.w1){                                  // show it, then cover it
  R.phase='show';R.vis=true;R.flash=true;draw(R);say(it.retry?'Once more!':'Look!');
  $q('#fhint').innerHTML='<span class="splook">SPACE: cover it</span>';try{setTarget(null)}catch(e){}
  R.firstDone=!soundOn();R.t0=performance.now();
  if(soundOn())later(R,200,()=>sayWord(it,false,null,{onFirst:()=>{R.firstDone=true}}));   // say it WHILE it is showing
  later(R,flashMs(R,it),()=>coverWhenSaid(R,performance.now()))}
 else if(!R.w1){R.vis=false;say(R.boss?'Spell it!':'Listen!');listenThenFlash(R,it,350)}
 else{R.phase='type';R.vis=R.w1||R.noSpeech;draw(R);target(R);
  if(R.md!=='look'&&!R.noSpeech){say(R.boss?'Spell it!':'Listen!');later(R,350,()=>sayWord(it))}
  else if(R.w1){say(it.retry?'Once more!':'Type it!');later(R,250,()=>sayWord(it))}
  else say('Type it!')}}
function coverWhenSaid(R,t0){   // never cover before the first saying of the word has finished (wait capped at ~4 s)
 if(R.phase!=='show')return;
 if(!R.firstDone&&performance.now()-t0<4000){later(R,120,()=>coverWhenSaid(R,t0));return}
 cover(R)}
function cover(R){if(R.phase!=='show')return;clearT(R);R.phase='type';R.vis=false;R.flash=false;draw(R);target(R);say('Now type it!')}
function target(R){const it=cur(R),c=it&&it.w[R.pos];
 if(!R.w1&&R.phase==='type'&&!R.vis&&R.helpPos!==R.pos){try{setTarget(null);$q('#fhint').innerHTML=''}catch(e){}return}   // world 2+: no key/finger hint while the word is covered (that would be copying); it comes back as help after a miss on this letter
 try{if(c!=null){setTarget(c);$q('#fhint').innerHTML=fingerHTML(c)}else{setTarget(null);$q('#fhint').innerHTML=''}}catch(e){}}

/* strip: one letter per box. Hidden letters show as _ (typed ones as a dot in a covered LOOK word, as the letter in HEAR / Bee) */
function draw(R){
 const it=cur(R);if(!it)return;const box=$q('#stripIn');if(!box)return;
 const showAll=R.vis||R.phase==='done';
 box.innerHTML=[...it.w].map((c,k)=>{
  const done=k<R.pos||R.phase==='done';
  let cl='',tx;
  if(showAll)tx=esc(c);
  else if(done&&R.md!=='look')tx=esc(c);
  else if(done){tx='•';cl='spdot'}
  else{tx='_';cl='sph'}
  if(done)cl+=(it.miss?' fix':' ok');
  if(R.phase==='type'&&k===R.pos&&R.pos<it.w.length)cl+=' cur';
  return `<span class="${cl}" style="${R.phase==='type'&&k===R.pos?'--fc:'+fcol(keyInfo(c).f):''}">${tx}</span>`}).join('');
 center(R);hudBits(R)}
function center(R){
 try{if(document.body.classList.contains('lines2'))return;const box=$q('#stripIn'),w=$q('#strip').clientWidth,sp=box.children;if(!sp.length)return;
  const el=box.querySelector('.cur')||sp[Math.min(R.pos,sp.length-1)];
  const mid=R.phase==='type'&&el?el.offsetLeft+el.offsetWidth/2:(sp[0].offsetLeft+sp[sp.length-1].offsetLeft+sp[sp.length-1].offsetWidth)/2;
  box.style.transform=`translateX(${w/2-mid}px)`}catch(e){}}
function hudBits(R){try{const acc=R.typed?Math.round(R.right/R.typed*100):100;$q('#h-acc').textContent=acc+'%';$q('#h-cmb').textContent=R.combo;
 $q('#fbar').style.width=(100-R.cleared/R.len*100)+'%'}catch(e){}}

/* ---------- keys ---------- */
function onKey(R,ch,caps){
 if(!alive(R)||P.sp!==R)return;
 P.last=performance.now();
 if(ch==='Enter'){hearNow();return}   // Enter = HEAR (streams.js routes Enter here; Space stays 'continue')
 if(R.phase==='show'){if(ch===' ')cover(R);return}
 if(R.phase==='listen'){if(ch===' ')startFlash(R);return}
 if(R.phase!=='type')return;
 if(!ch||ch.length!==1)return;
 const it=cur(R),want=it.w[R.pos];if(want==null)return;
 try{pressFx(ch===' '?'space':ch.toLowerCase())}catch(e){}
 if(ch===' ')return;
 R.typed++;
 if(matchKey(ch,want,caps)){
  R.right++;R.pos++;R.combo++;P.maxCombo=Math.max(P.maxCombo||0,R.combo);
  const big=R.pos>=it.w.length;
  try{zap(fcol(keyInfo(want).f),false);sfx.ok(R.combo)}catch(e){}
  if(R.w1&&SND[want]&&S.set&&S.set.voice&&typeof speak==='function'&&!big){try{speak(SND[want])}catch(e){}}
  if(big)return wordDone(R);
  draw(R);target(R)}
 else{
  it.miss++;R.combo=0;if(!R.nog)R.helpPos=R.pos;
  try{sfx.bad();kick($q('#vil'),'laugh');const s=$q('#strip');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake');splat()}catch(e){}
  if(R.nog){   // worlds 3+: nothing is revealed. Red flash, 2 misses = replay the audio, 4 misses = tricky word, move on and come back to it
   say('Try again!',true);draw(R);target(R);oops();
   if(it.miss===2){R.firstDone=false;cueSpeak(true);if(!sayWord(it,false,null,{onFirst:()=>{R.firstDone=true}}))setTimeout(()=>cueSpeak(false),2500)}
   else if(it.miss>=4)stuck(R);
   return}
  if(it.miss>=2&&!R.rev){R.rev=true;R.vis=true;say('Here it is!',true)}
  else say('Try again!',true);
  draw(R);target(R)}}
function oops(){try{const c=$q('#stripIn .cur');if(!c)return;c.classList.add('oops');setTimeout(()=>{try{c.classList.remove('oops')}catch(e){}},450)}catch(e){}}
/* 4 misses on one word (worlds 3+): it counts as missed (accuracy/combo only), goes on My tricky words, and comes back later in the round still covered. The word is never shown. */
function stuck(R){
 const it=cur(R),w=it.w;R.phase='skip';clearT(R);
 try{setTarget(null);$q('#fhint').innerHTML=''}catch(e){}
 try{const T=(S.spell=S.spell||{}).tricky=(S.spell&&S.spell.tricky)||{};T[w]={left:3,miss:((T[w]&&T[w].miss)||0)+1}}catch(e){}
 if(!it.retry){R.res.push(false);R.cleared++;R.q.splice(Math.min(R.k+3,R.q.length),0,{w,s:it.s,miss:0,retry:true,blind:true})}
 say("Tricky one! We'll try it again.");hudBits(R);
 later(R,1800,()=>{R.k++;load(R)})}
function again(R,slow){const it=cur(R);if(it)sayWord(it,slow)}
function splat(){const a=$q('#arena'),v=$q('#vil');if(!a||!v)return;const ar=a.getBoundingClientRect(),r=v.getBoundingClientRect();
 const e=document.createElement('i');e.className='spsplat';e.style.left=Math.round(r.left-ar.left+r.width*.3)+'px';e.style.top=Math.round(r.top-ar.top+r.height*.45)+'px';a.appendChild(e);setTimeout(()=>e.remove(),700)}

function wordDone(R){
 const it=cur(R),perfect=it.miss===0,w=it.w;R.phase='done';R.vis=true;draw(R);
 try{setTarget(null);$q('#fhint').innerHTML='';zap(fcol(keyInfo(w[w.length-1]).f),true);sfx.super()}catch(e){}
 try{kick($q('#vil'),'hit');burst($q('#arena'),$q('#vil'),'#f0c860',perfect?14:8)}catch(e){}
 if(!it.retry){
  R.res.push(perfect);R.cleared++;
  if(!perfect){                                                 // revisit it a few words later; it goes on the Tricky list
   R.q.splice(Math.min(R.k+3,R.q.length),0,{w,s:it.s,miss:0,retry:true});
   try{const T=(S.spell=S.spell||{}).tricky=(S.spell&&S.spell.tricky)||{};T[w]={left:3,miss:((T[w]&&T[w].miss)||0)+1}}catch(e){}}}
 say(perfect?(it.retry?'You got it!':'Zap!'):'Got it!');
 hudBits(R);
 if(R.w1)sayParts([[PRON[w]||w,.8,0]]);
 later(R,perfect?800:1300,()=>{R.k++;load(R)})}

function end(R){
 R.phase='fin';clearT(R);
 const len=R.len,ok=R.res.filter(Boolean).length;
 try{say('Great spelling!')}catch(e){}
 try{if(hasSpeech()&&window.kkSpellStop)kkSpellStop()}catch(e){}
 setTimeout(()=>{if(P&&P.sp===R){P.phase='play';P.onKey=null;K.finishClassic({len,ok,secs:Math.max(1,(performance.now()-P.start)/1000)})}},500)}

/* ---------- HEAR: the big button, Tab or Enter = say it again (free, unlimited, works even with sound off). SEE button / Shift+Tab = show the word once ---------- */
function hearNow(){const R=P&&P.sp;if(!R||P.stream!=='spell'||screen!=='play'||R.phase==='fin'||R.phase==='off')return;
 const it=cur(R);if(!it)return;
 try{
  if(R.phase==='listen'){listenThenFlash(R,it,60,true);return}
  R.firstDone=false;sayWord(it,false,null,{force:true,onFirst:()=>{R.firstDone=true}})}catch(e){}}
/* the first SEE per word re-flashes it: free in worlds 2-3, a small accuracy cost from world 4 */
function seeNow(){const R=P&&P.sp;if(!R||P.stream!=='spell'||screen!=='play'||R.phase!=='type')return;
 const it=cur(R);if(!it||R.w1||it.peeked||R.rev)return;
 it.peeked=true;if(R.sl.w>=4){R.typed++;hudBits(R)}seeShow(R);
 R.phase='listen';startFlash(R)}
ACT.spHear2=()=>{hearNow();try{document.activeElement&&document.activeElement.blur()}catch(e){}};
ACT.spSee=()=>{seeNow();try{document.activeElement&&document.activeElement.blur()}catch(e){}};
addEventListener('keydown',e=>{
 try{if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!P||P.stream!=='spell'||screen!=='play'||!P.sp||!$q('#spcue'))return;
  const m=$q('#modal');if(m&&!m.hidden)return;if(typeof SPLASH!=='undefined'&&SPLASH)return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.key==='Tab'&&e.shiftKey)seeNow();else hearNow()}catch(err){}},true);

/* ---------- register ---------- */
K.register({id:'spell',name:'Spell',kbd:'letters',regionDesc:REGION,topicFor,
 title:(topic,sl)=>{try{const t=SPELLD.topic(topic);return t&&t.title?t.title:'Spell '+(sl.n+1)}catch(e){return 'Spell '+(sl.n+1)}},
 classic,
 runnerCfg:(i,s)=>window.RUNNER_SPELL&&RUNNER_SPELL.cfg?RUNNER_SPELL.cfg(i,s):null,
 bossCfg:i=>window.RUNNER_SPELL&&RUNNER_SPELL.bossCfg?RUNNER_SPELL.bossCfg(i):null});
})();
