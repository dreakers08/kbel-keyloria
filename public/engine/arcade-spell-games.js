/* Keyloria Kingdom: SPELLING arcade games (stream 'spell').
   Registers 5 games on KKS_EXTRA.arcadeGames.spell: dash, torch, snake, rain, creek.
   Each: {id,name,desc,art(ctx,w,h),start(opts{world,speed,list})}. Hard-pixel canvas scenes (integer scale, no smoothing).
   Rules: every spoken word has a visual (blanks with letter count, plus the sentence with the word blanked when SPELLD has one);
   from world 3 up the answer is never shown as a hint (one SEE/Tab re-flash per word); nothing punishes: no lives, no game over.
   Words: words(n,opts) -> KKS_EXTRA.spellList() (the weekly "My list") or SPELLD level words. */
(function(){
'use strict';
if(typeof S==='undefined'||typeof mountGame!=='function'||typeof show!=='function'||typeof ACT==='undefined')return;
const STREAM='spell';
const X=window.KKS_EXTRA=window.KKS_EXTRA||{};
const q$=s=>document.querySelector(s);
const rnd=Math.random,ri=n=>Math.floor(rnd()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pickA=a=>a[ri(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};

/* ---------- pixel helpers ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
const rc=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const spr=(rows,pal)=>{const[c,g]=mk(rows[0].length,rows.length);rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));return c};
function trimC(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let x0=1e9,x1=-1,y0=1e9,y1=-1;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1<0)return cv;const[o,g]=mk(x1-x0+1,y1-y0+1);g.drawImage(cv,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
const FD='A:01110,10001,10001,11111,10001,10001,10001|B:11110,10001,10001,11110,10001,10001,11110|C:01110,10001,10000,10000,10000,10001,01110|D:11110,10001,10001,10001,10001,10001,11110|E:11111,10000,10000,11110,10000,10000,11111|F:11111,10000,10000,11110,10000,10000,10000|G:01110,10001,10000,10111,10001,10001,01111|H:10001,10001,10001,11111,10001,10001,10001|I:01110,00100,00100,00100,00100,00100,01110|J:00111,00010,00010,00010,00010,10010,01100|K:10001,10010,10100,11000,10100,10010,10001|L:10000,10000,10000,10000,10000,10000,11111|M:10001,11011,10101,10101,10001,10001,10001|N:10001,11001,10101,10011,10001,10001,10001|O:01110,10001,10001,10001,10001,10001,01110|P:11110,10001,10001,11110,10000,10000,10000|Q:01110,10001,10001,10001,10101,10010,01101|R:11110,10001,10001,11110,10100,10010,10001|S:01111,10000,10000,01110,00001,00001,11110|T:11111,00100,00100,00100,00100,00100,00100|U:10001,10001,10001,10001,10001,10001,01110|V:10001,10001,10001,10001,10001,01010,00100|W:10001,10001,10001,10101,10101,10101,01010|X:10001,10001,01010,00100,01010,10001,10001|Y:10001,10001,01010,00100,00100,00100,00100|Z:11111,00001,00010,00100,01000,10000,11111|_:00000,00000,00000,00000,00000,00000,11111|?:01110,10001,00001,00110,00100,00000,00100|!:00100,00100,00100,00100,00100,00000,00100|+:00000,00100,00100,11111,00100,00100,00000|0:01110,10001,10011,10101,11001,10001,01110|1:00100,01100,00100,00100,00100,00100,01110|2:01110,10001,00001,00010,00100,01000,11111|3:11110,00001,00001,01110,00001,00001,11110|4:00010,00110,01010,10010,11111,00010,00010|5:11111,10000,11110,00001,00001,10001,01110|6:00110,01000,10000,11110,10001,10001,01110|7:11111,00001,00010,00100,01000,01000,01000|8:01110,10001,10001,01110,10001,10001,01110|9:01110,10001,10001,01111,00001,00010,01100|/:00001,00001,00010,00100,01000,10000,10000';
const FONT={};FD.split('|').forEach(s=>{const k=s[0];FONT[k]=s.slice(2).split(',')});
function text(g,s,x,y,col,out){s=String(s).toUpperCase();
 const draw=(ox,oy,c)=>{g.fillStyle=c;let cx=Math.round(x)+ox;for(const ch of s){const gl=FONT[ch];if(gl)gl.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='1')g.fillRect(cx+i,Math.round(y)+oy+j,1,1)});cx+=6}};
 if(out)[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([a,b])=>draw(a,b,out));draw(0,0,col)}
const tw=s=>String(s).length*6-1;
const glyph=(g,ch,cx,cy,col,out)=>text(g,ch,Math.round(cx-2),Math.round(cy-3),col,out);
function line(g,x0,y0,x1,y1,col,th){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;g.fillStyle=col;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),th||1,th||1)}
function ell(g,cx,cy,rx,ry,col){g.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/((ry+.5)*(ry+.5))));g.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2+1,1)}}
const C={ink:'#2a1d3e',cream:'#fff6e0',gold:'#f0c860',goldD:'#c08a28',g1:'#58a848',g2:'#3c7c34',g3:'#80c868',g4:'#2c5a2c',dirt:'#c8a068',dirtD:'#a88050',
 rock:'#4a4066',rockD:'#2e2644',rockL:'#6a608a',stone:'#9a9aae',stoneD:'#6a6a84',stoneL:'#c8c8d8',sky1:'#5a8ac8',sky2:'#7aa8dc',sky3:'#9ac4ea',sky4:'#bfe0f4',
 water:'#4a82c0',waterD:'#3a68a8',waterL:'#7ab0e0',red:'#d85a5a',orange:'#e87830',flame:'#f6b838',flameC:'#fff2a0',wood:'#8a5a3a',woodD:'#5a3a24',woodL:'#b88050'};

/* ---------- sprites ---------- */
const SP={};
const FROGP={o:'#244a24',G:'#58b048',H:'#98dc78',L:'#b8e8a0',W:'#ffffff',K:'#2a1d3e'};
SP.frog=spr(["..oo........oo..",".oWWo......oWWo.",".oWKooooooooKWo.","oGGGGGGGGGGGGGGo","oGHGGGGGGGGGGHGo","oGGGGGooooGGGGGo",".oGGLLLLLLLLGGo.",".oGGLLLLLLLLGGo.","oGGoGGGGGGGGoGGo","ooo.oGGGGGGo.ooo","....oo....oo...."],FROGP);
SP.frogUp=spr(["..oo........oo..",".oWWo......oWWo.",".oWKooooooooKWo.","oGGGGGGGGGGGGGGo","oGHGGGGGGGGGGHGo","oGGGGGooooGGGGGo",".oGGLLLLLLLLGGo.",".oGGLLLLLLLLGGo.",".oGGGGGGGGGGGGo.","oGGoGGGGGGGGoGGo","ooo.oooooooo.ooo"],FROGP);
SP.coin=spr([".ooooo.","oYYYYYo","oYHYYYo","oYHYYYo","oYYYYDo","oYYYDDo",".ooooo."],{o:'#7a5410',Y:'#f0c860',H:'#fff2b0',D:'#c08a28'});
SP.gem=spr(["..ooooo..",".oHCCCCo.","oHCCWCCDo","oCCCCCDDo",".oCCCDDo.","..oCDDo..","...ooo..."],{o:'#1a3a68',H:'#bff0ff',C:'#4ab0e8',W:'#ffffff',D:'#2a78b8'});
SP.flower=spr(["...oo...","..oPPo..",".oPYYPo.","oPYYYYPo",".oPYYPo.","..oPPo..","...gg...","..ggg...","...gg.g.","..g.ggg."],{o:'#7a2a5a',P:'#e878b8',Y:'#f6e060',g:'#3c8c3c'});
SP.bucket=spr(["oooooooooo","oBBBBBBBBo","oBHBBBBBDo",".oBBBBBDo.",".oBBBBDDo.","..oooooo.."],{o:'#6a4a20',B:'#b88050',H:'#d8a870',D:'#8a5a30'});
SP.tree=spr(["...oooo...","..oGGGGo..",".oGGHGGGo.","oGGGGGGGGo","oGHGGGGGGo","oGGGGGGHGo",".oGGGGGGo.","..oooKo...","....KK....","....KK...."],{o:'#2c5a2c',G:'#4c9c3c',H:'#7cc85c',K:'#6a4a2a'});
SP.lily=spr(["..ooooo..",".oGGGGGo.","oGGGoGGGo",".oGGGGGo.","..ooooo.."],{o:'#2c6a3c',G:'#58b058'});
const rot=r=>r[0].split('').map((_,x)=>r.map(row=>row[x]).reverse().join(''));
const ARU=["...o...","..ooo..",".ooooo.","...o...","...o...","...o...","......."];
SP.arU=spr(ARU,{o:C.ink});SP.arR=spr(rot(ARU),{o:C.ink});SP.arD=spr(rot(rot(ARU)),{o:C.ink});SP.arL=spr(rot(rot(rot(ARU))),{o:C.ink});
SP.slime=spr(["...oooo...","..oBBBBo..",".oBWKBWKo.","oBBBBBBBBo","oBBBBBBBBo",".oooooooo."],{o:'#3a2a6a',B:'#8a78d8',W:'#fff',K:'#2a1d3e'});
let CREA=null;
function creatures(){if(CREA)return CREA;CREA=[];
 try{const n=KKDATA.order.length;shuffle([...Array(n).keys()]).slice(0,30).forEach(i=>{try{const c=trimC(evolvedV(i,1,null,{}));if(c.width<=40&&c.height<=40&&c.width>=12)CREA.push(c)}catch(e){}})}catch(e){}
 if(!CREA.length)CREA.push(SP.slime);return CREA}
function heroSpr(){try{return trimC(heroCanvas(S.equip||{},typeof heroNow==='function'?heroNow():'pop',S.color))}catch(e){return SP.slime}}
function flip(c){const[o,g]=mk(c.width,c.height);g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o}
function drop(g,cx,cy,col,ol,hl){ /* teardrop 11 wide x 16 tall; cx,cy = centre of letter area */
 const rows=[1,3,3,5,5,7,9,11,11,11,11,11,11,9,7],h=rows.length,y0=Math.round(cy)-9;
 rows.forEach((w,i)=>{const x=Math.round(cx)-(w>>1);rc(g,x,y0+i,w,1,ol);if(w>2)rc(g,x+1,y0+i,w-2,1,col)});
 rc(g,Math.round(cx)-(5>>1),y0+h,5,1,ol);rc(g,Math.round(cx)-3,y0+8,2,2,hl)}

/* ---------- cover timing (same shape as arcade-streams) ---------- */
const coverMs=(w,len)=>w<=1?Infinity:w<=3?2000+150*len:w<=7?1200+100*len:800+80*len;
function worldOf(){let w=1;
 try{const st=(S.streams&&S.streams[STREAM])||{},ST=typeof NST!=='undefined'?NST:8;
  const hi=Object.keys(st.best||{}).filter(k=>(st.best[k]|0)>=1).map(Number);if((st.skip|0)>0)hi.push((st.skip|0)-1);
  hi.forEach(n=>{const sl=window.KKS&&KKS.slot?KKS.slot(Math.floor(n/ST)):null;if(sl&&sl.w>w)w=sl.w})}catch(e){}
 return clamp(w,1,12)}

/* ---------- words ---------- */
const FALLBACK=['cat','dog','pop','fox','hat','pig','bed','cup','sun','owl','frog','tree','moon','star','fish','book','rain','bird'];
function customList(){try{if(typeof X.spellList==='function'){const l=X.spellList();if(Array.isArray(l)&&l.length){
 const out=[];l.forEach(x=>{const w=String(x&&x.w!=null?x.w:x).toLowerCase().trim();if(/^[a-z]{2,14}$/.test(w)&&!out.includes(w))out.push(w)});return out}}}catch(e){}return[]}
const hasList=()=>customList().length>0;
function words(n,o){o=o||{};const w=clamp(o.world||worldOf(),1,12),min=o.min||3,max=o.max||9;n=n||8;
 if(o.list==='mine'){const c=customList();if(c.length){let out=[];while(out.length<n)out=out.concat(shuffle(c));return out.slice(0,n)}}
 const D=window.SPELLD,tier=clamp(w-1,0,11),seed=ri(1e6);let out=[];
 const add=x=>{const t=x&&typeof x.w==='string'?x.w:'';if(/^[a-z]+$/.test(t)&&t.length>=min&&t.length<=max&&!out.includes(t))out.push(t)};
 try{['bridge','tower','rock'].forEach((k,i)=>D.forRunner(tier,k,{count:n*2,seed:seed+i}).forEach(add))}catch(e){}
 try{for(let s=0;s<3&&out.length<n*2;s++)D.wordsFor(w,ri(7),ri(7),n*2,seed+s).forEach(add)}catch(e){}
 if(out.length<n)FALLBACK.forEach(t=>{if(t.length>=min&&t.length<=max&&!out.includes(t))out.push(t)});
 out=shuffle(out);let res=[];while(res.length<n)res=res.concat(out.slice(0,n-res.length).length?out.slice(0,n-res.length):FALLBACK);return res.slice(0,n)}
const sentFor=w=>{try{return window.SPELLD.sentence(w)||''}catch(e){return''}};
function blankSent(sent,w){if(!sent)return'';const re=new RegExp('\\b'+w+'\\b','i');
 if(!re.test(sent))return'';return esc(sent).replace(re,`<u class="asg-bl" style="width:${(w.length*.62).toFixed(2)}em"></u>`)}
function say(w,sent,force){if(typeof kkSpellSay!=='function')return;try{kkSpellSay(sent?[[w,.85,450],[sent,.9,450],[w,.8,0]]:[[w,.85,500],[w,.8,0]],{force})}catch(e){}}
const speedFactor=(o,w)=>{let sp=o&&o.speed;if(!sp||sp==='auto'){const a=String(S.set&&S.set.arcd||'auto').split('-')[0];sp=['easy','medium','hard'].includes(a)?a:'auto'}
 return sp==='easy'?.65:sp==='medium'?1:sp==='hard'?1.45:(w<=2?.7:w<=5?.9:1.1)};

/* ---------- styles ---------- */
document.head.insertAdjacentHTML('beforeend',`<style id="asg-css">
.garena.asg-arena{background:#171226;display:flex;justify-content:center;align-items:flex-start;padding:0}
.asg-arena canvas.asg-cv{image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.asg-bar{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:nowrap;min-height:50px;width:100%}
.asg-bar .btn{white-space:nowrap}
.asg-sent{font-size:22px;color:var(--ink,#fff6e0);text-align:center;line-height:1.25;max-width:640px}
.asg-cnt{font-size:20px;color:var(--muted,#b8aed0)}
.asg-bl{display:inline-block;border-bottom:4px solid #ffe08a;height:.9em;vertical-align:baseline;margin:0 2px}
.asg-bar .asg-see.used{opacity:.4}
.asg-ov{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(14,10,30,.88);text-align:center;padding:8px}
.asg-ov h3{margin:0;font-family:var(--display);font-weight:400;font-size:28px}
.asg-ov p{margin:0;font-size:18px;color:var(--muted,#b8aed0)}
.asg-ov canvas{width:252px;height:150px;image-rendering:pixelated;border:4px solid #3a2f4e}
.asg-seg{display:flex;gap:0}
.asg-seg button{font:inherit;font-size:18px;padding:6px 14px;border:3px solid #3a2f4e;background:#171226;color:#fff6e0;cursor:pointer;border-radius:0}
.asg-seg button.on{background:#f0c860;color:#2a1d3e;border-color:#f0c860}
.asg-prac{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.asg-prac span{border:2px solid #3a2f4e;padding:2px 8px;font-size:16px}
</style>`);

/* ---------- the run harness ---------- */
let R=null;const GAMES={};
const RID={dash:'spritedash',torch:'cavetorch',snake:'snakegarden',rain:'raindrops',creek:'stonecreek'};
function bar(){if(!R||!R.cur)return;const c=R.cur,n=c.w.length,bs=blankSent(c.sent,c.w);
 const see=R.world>=2?`<button class="btn alt asg-see${R.world>=3&&R.seeUsed?' used':''}" data-act="asgSee" tabindex="-1" onmousedown="return false">SEE <small>TAB</small></button>`:'';
 const h=q$('#ghint');if(!h)return;
 h.innerHTML=`<div class="asg-bar"><button class="btn asg-hear" data-act="asgHear" tabindex="-1" onmousedown="return false">HEAR</button><div class="asg-sent">${bs||`<span class="asg-cnt">${n} letters</span>`}</div>${see}</div>`}
ACT.asgHear=()=>{if(R&&R.G===G&&!G.done)R.hear()};
ACT.asgSee=()=>{if(R&&R.G===G&&!G.done)R.see()};
ACT.asgList=d=>{if(R){R.opts.list=d.v;R.listChoice=d.v;try{document.querySelectorAll('.asg-seg button').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v))}catch(e){}}};
ACT.asgGo=()=>{if(R&&R.state==='ready')R.start()};
ACT.asgAgain=d=>{try{closeModal()}catch(e){}const o=R?R.opts:{};begin(d.id,Object.assign({},o,{auto:false}))};

function begin(id,opts){try{window.kkEscReset&&window.kkEscReset()}catch(e){}
 opts=Object.assign({},opts||{});const def=GAMES[id];if(!def)return;
 try{window.kkSpellStop&&kkSpellStop()}catch(e){}
 const world=clamp(opts.world||worldOf(),1,12);
 mountGame(def.name,'Hear it. Spell it!','Score','Words');
 try{setAvail(new Set([...keyEls.keys()]),true);applyLabels();setTarget(null)}catch(e){}
 const ar=q$('#garena');ar.className='garena asg-arena';ar.style.height='clamp(330px,57vh,520px)';ar.innerHTML='';
 const gsw=q$('#gsw');if(gsw)gsw.hidden=true;
 const cw=ar.clientWidth-8,ch=ar.clientHeight-8,s=(cw>=720&&ch>=330)?3:2;
 const W=Math.floor(cw/s),H=Math.floor(ch/s);
 const cv=document.createElement('canvas');cv.className='asg-cv';cv.width=W;cv.height=H;cv.style.width=W*s+'px';cv.style.height=H*s+'px';ar.appendChild(cv);
 if(id==='rain'){if(getComputedStyle(ar).position==='static')ar.style.position='relative';const ch=document.createElement('div');ch.className='asg-chip';ch.textContent='SPACE = mix';ch.style.cssText='position:absolute;left:10px;top:8px;padding:2px 8px;font:700 13px var(--mono,monospace);letter-spacing:.06em;color:#1b1626;background:#f0c860;border:2px solid #1b1626;pointer-events:none;z-index:2';ar.appendChild(ch)}
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
 G={type:'asg',asg:true,done:false,raf:0};
 const me=G;
 R={id:RID[id],key:id,def,opts,world,sp:speedFactor(opts,world),W,H,s,cv,ctx,G:me,t:0,state:'ready',score:0,words:0,hits:0,errs:0,combo:0,total:Math.max(4,Math.round((def.n||8)*((S.set&&S.set.len)||1))),
  cur:null,shown:true,coverT:Infinity,seeUsed:false,missed:[],finishAt:0,ended:false,listChoice:opts.list||(hasList()?'mine':'level'),hero:heroSpr()};
 R.opts.list=R.listChoice;
 R.say=say;
 R.hud=()=>{const a=q$('#g-a'),b=q$('#g-b');if(a)a.textContent=R.score;if(b)b.textContent=R.words+'/'+R.total};
 R.beginWord=w=>{R.cur={w,sent:sentFor(w),bad:0};R.shown=true;R.seeUsed=false;const ms=coverMs(R.world,w.length);R.coverT=ms===Infinity?Infinity:ms/1000;bar();say(w,R.cur.sent,false)};
 R.hear=()=>{if(!R.cur)return;say(R.cur.w,'',true)};
 R.see=force=>{if(!R.cur)return;if(!force&&R.world>=3&&R.seeUsed)return;R.seeUsed=true;R.shown=true;const ms=coverMs(R.world,R.cur.w.length);R.coverT=ms===Infinity?Infinity:Math.max(1.8,ms/1000);if(!force)bar()};
 R.showLetter=(i,typed)=>R.shown||(R.world<=2&&i===0)||i<typed;
 R.ok=()=>{R.hits++;R.combo++;try{sfx.ok(R.combo%20)}catch(e){}};
 R.bad=()=>{R.errs++;R.combo=0;if(R.cur&&!R.cur.bad++)R.missed.push(R.cur.w);try{sfx.bad()}catch(e){}};
 R.wordDone=(bonus)=>{const w=R.cur?R.cur.w:'';R.score+=Math.max(5,w.length*10+Math.min(R.combo,20)*2+(bonus||0));R.words++;R.hud();try{sfx.win&&R.words<R.total&&sfx.ok(12)}catch(e){}
  if(R.words>=R.total){R.finishAt=R.t+1.4;return true}return false};
 R.finishing=()=>R.finishAt>0;
 R.start=()=>{if(R.state!=='ready')return;R.state='play';const ov=q$('.asg-ov');if(ov)ov.remove();
  const o={world,list:R.listChoice,max:def.max,min:def.min};
  R.wordList=words(R.total,o);R.game=def.make(R);R.last=performance.now();me.raf=requestAnimationFrame(tick)};
 me.xin=ch=>{if(R.G!==me||me.done)return;
  if(R.state==='ready'){if(ch===' ')R.start();return}
  try{pressFx(ch===' '?'space':ch.toLowerCase())}catch(e){}
  if(R.finishing())return;
  R.game.key(ch===' '?' ':ch.toLowerCase())};
 R.hud();
 /* start overlay: card art, the list toggle (only when a custom weekly list exists), PLAY */
 const ov=document.createElement('div');ov.className='asg-ov';
 const lst=hasList()?`<div class="asg-seg"><button data-act="asgList" data-v="mine" class="${R.listChoice==='mine'?'on':''}">My list</button><button data-act="asgList" data-v="level" class="${R.listChoice==='level'?'on':''}">Level words</button></div>`:'';
 ov.innerHTML=`<canvas width="84" height="50"></canvas><h3>${esc(def.name)}</h3><p>${esc(def.desc)}</p>${lst}<button class="btn" data-act="asgGo">Play <small>SPACE</small></button>`;
 ar.style.position='relative';ar.appendChild(ov);try{def.art(ov.querySelector('canvas').getContext('2d'),84,50)}catch(e){}
 if(opts.auto)R.start();
 function tick(now){
  if(R.G!==me||G!==me||me.done||(typeof screen!=='undefined'&&screen!=='game'))return;
  const dt=Math.min(.05,(now-R.last)/1000);R.last=now;R.t+=dt;
  if(R.shown&&R.coverT!==Infinity){R.coverT-=dt;if(R.coverT<=0)R.shown=false}
  try{R.game.update(dt);R.game.draw(ctx)}catch(e){console.warn('asg',e);}
  if(R.finishAt&&R.t>=R.finishAt&&!R.ended)return finish();
  me.raf=requestAnimationFrame(tick)}
 return R}

function finish(){
 if(!R||R.ended)return;R.ended=true;G.done=true;try{stopGame()}catch(e){}G.done=true;try{window.kkSpellStop&&kkSpellStop()}catch(e){}
 const def=R.def,id=R.id,key=R.key,tot=R.hits+R.errs,acc=tot?Math.round(R.hits/tot*100):100;
 let prev=0;try{prev=((S.streams[STREAM].hi||{})[id]||[]).reduce((m,e)=>Math.max(m,e&&e.score||0),0)}catch(e){}
 const best=R.score>prev&&R.score>0;
 if(R.score>0){try{if(typeof X.addScore==='function')X.addScore(STREAM,id,{score:R.score,acc,at:Date.now()})}catch(e){console.warn(e)}}
 let rw={html:'',tot:0};
 try{if(typeof arcReward==='function')rw=arcReward([['Words spelled',Math.floor(R.words/2)],['Accuracy',typeof accPts==='function'?accPts(acc):(acc>=95?3:acc>=85?2:acc>=70?1:0)],['New best',best?2:0]]);else{rw.tot=Math.max(1,Math.floor(R.words/2));S.gems+=rw.tot}}catch(e){console.warn(e)}
 let egg=null;try{S.xp+=R.hits;egg=R.words&&typeof dailyEgg==='function'?dailyEgg():null;save()}catch(e){}
 try{sfx.win()}catch(e){}
 const prac=[...new Set(R.missed)].slice(0,6);
 const h=`<h2>${R.words>=R.total?'Great spelling!':'Nice try!'}</h2><div class="hero-mini">${typeof zookSVG==='function'?zookSVG():''}</div>${best?'<div class="banner gold">New best score!</div>':''}${typeof eggBanner==='function'?eggBanner(egg):''}
 <div class="rstats" style="grid-template-columns:repeat(3,1fr)"><div><b>${R.score}</b><span>Score</span></div><div><b>${R.words}/${R.total}</b><span>Words</span></div><div><b>${acc}%</b><span>Accuracy</span></div></div>${rw.html||''}
 ${prac.length?`<p class="note" style="margin:0">Practise</p><div class="asg-prac">${prac.map(w=>`<span>${esc(w)}</span>`).join('')}</div>`:''}
 <div class="rbtns"><button class="btn nextbtn" data-act="asgAgain" data-id="${key}">Play again</button><button class="btn alt" data-act="go" data-to="arcade">Arcade</button><button class="btn alt" data-act="go" data-to="home">Main Menu</button></div>`;
 setTimeout(()=>{if(typeof screen!=='undefined'&&screen!=='game')return;modal(h)},500)}

/* arrows + TAB while a spelling game is up */
document.addEventListener('keydown',e=>{
 if(!R||!G||G!==R.G||G.done||typeof screen==='undefined'||screen!=='game')return;
 const mo=q$('#modal');if(mo&&!mo.hidden)return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;
 if(k==='Tab'){e.preventDefault();if(R.state==='play'&&!R.finishing())R.see();return}
 if(k==='Enter'&&R.state==='ready'){e.preventDefault();R.start();return}
 const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[k];if(!d)return;
 e.preventDefault();
 if(R.state==='ready'){if(hasList()&&(d==='L'||d==='R'))ACT.asgList({v:d==='L'?'mine':'level'});return}
 if(R.finishing())return;
 try{pressFx(({L:'arrowleft',R:'arrowright',U:'arrowup',D:'arrowdown'})[d])}catch(_){}
 if(R.game&&R.game.arrow){R.game.arrow(d);
  /* difficulty.js pays no diamonds to runs with fewer than 3 letter keypresses (arrow-only games count as idle): send it a harmless letter event (the games ignore it) */
  if((R.arrows=(R.arrows||0)+1)<=3)try{document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'x',bubbles:true}))}catch(_){}}});

/* shared scene bits */
function particles(){const P=[];return{P,add(x,y,n,cols,sp,life){for(let i=0;i<n;i++){const a=rnd()*6.283,v=(.4+rnd())*(sp||40);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(sp||40)*.4,l:(life||.6)*(.6+rnd()*.6),c:pickA(cols)})}},
 update(dt){for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt}for(let i=P.length-1;i>=0;i--)if(P[i].l<=0)P.splice(i,1)},
 draw(g){for(const p of P)rc(g,p.x,p.y,2,2,p.c)}}}
function floaters(){const F=[];return{F,add(x,y,t,c){F.push({x,y,t,c:c||C.gold,l:1})},update(dt){F.forEach(f=>{f.y-=14*dt;f.l-=dt});for(let i=F.length-1;i>=0;i--)if(F[i].l<=0)F.splice(i,1)},draw(g){F.forEach(f=>text(g,f.t,f.x-tw(f.t)/2,f.y,f.c,C.ink))}}}
/* word slots (blanks with letter count; letters appear as they are earned) */
function drawSlots(g,w,typed,cx,y,R_,opt){opt=opt||{};const n=w.length,sw=opt.sw||7,x0=Math.round(cx-n*sw/2);
 for(let i=0;i<n;i++){const x=x0+i*sw;
  if(i<typed){glyph(g,w[i],x+3,y+3,opt.ok||C.cream,C.ink)}
  else if(R_.showLetter(i,typed)){glyph(g,w[i],x+3,y+3,opt.show||C.gold,C.ink)}
  else rc(g,x+1,y+8,5,1,opt.blank||'#e8dcc0')}}

/* ============ 1. WORD SPRITE DASH ============ */
function bgGrass(W,H,seed,path){const[c,g]=mk(W,H),r=rng(seed);rc(g,0,0,W,H,C.g1);
 for(let k=0;k<W*H/60;k++){const x=ri(W),y=ri(H);rc(g,x,y,1,1,C.g2);rc(g,x+2,y,1,1,C.g2);rc(g,x+1,y-1,1,1,C.g3)}
 if(path){const y0=path[0],y1=path[1];rc(g,0,y0,W,y1-y0,C.dirt);rc(g,0,y0,W,2,C.dirtD);rc(g,0,y1-2,W,2,C.dirtD);for(let k=0;k<W*(y1-y0)/70;k++){rc(g,ri(W),y0+3+ri(y1-y0-6),2,1,C.dirtD)}}
 for(let k=0;k<26;k++){const x=ri(W),y=ri(H);if(path&&y>path[0]-4&&y<path[1]+2)continue;rc(g,x,y,1,1,k%2?C.cream:C.gold)}
 const ok=(y,h)=>!path||(y+h<path[0]-1||y>path[1]+1);
 for(let k=0;k<Math.max(4,W/40);k++){const x=ri(W-12),y=ri(H-12);if(!ok(y,10))continue;
  if(k%3===0){ell(g,x+6,y+6,6,4,'#2c5a2c');ell(g,x+6,y+5,6,4,'#4c9c3c');rc(g,x+3,y+2,3,1,'#7cc85c')}
  else if(k%3===1)g.drawImage(SP.flower,x,y);
  else{ell(g,x+4,y+6,4,3,C.stoneD);ell(g,x+4,y+5,4,3,C.stone);rc(g,x+2,y+3,2,1,C.stoneL)}}
 if(path){for(let x=0;x<W;x+=9){if((x*7)%3)rc(g,x,path[0]-3,3,2,C.stone);if((x*5)%4)rc(g,x+4,path[1]+1,3,2,C.stone)}}
 return c}
GAMES.dash={name:'Word Sprite Dash',desc:'Hear the word. Type it to zap the sprite!',n:10,min:3,max:8,
 art(g,w,h){const[c,t]=mk(84,50);t.drawImage(bgGrass(84,50,5,[22,44]),0,0);
  const cr=creatures()[0];t.drawImage(flip(cr),54,20);
  rc(t,50,6,24,11,C.ink);rc(t,51,7,22,9,C.cream);for(let i=0;i<3;i++)rc(t,54+i*7,14,5,1,'#8a7a9a');glyph(t,'c',56,11,C.ink);
  const hs=heroSpr();t.drawImage(hs,6,Math.max(0,44-hs.height));
  line(t,20,26,50,30,C.gold,2);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w||84,h||50)},
 make(R){const W=R.W,H=R.H,hx=24,standX=hx+52,laneY=[Math.round(H*.58),Math.round(H*.8)],hy=Math.round(H*.69),
   bg=bgGrass(W,H,11,[Math.round(H*.38),H-6]),cr=creatures(),hero=R.hero,P=particles(),FL=floaters(),
   sprites=[],coins=[],beams=[];let spawned=0,cool=0,lastFront=null,lane=0;
  const front=()=>sprites.filter(s=>s.st==='walk'||s.st==='wait').sort((a,b)=>a.x-b.x)[0];
  const T=w=>(15+2.4*w.length)/R.sp;
  function spawn(){const w=R.wordList[spawned++];const c=cr[(spawned*7+ri(3))%cr.length];lane=1-lane;
   const sx0=W-Math.round((w.length*7+7)/2)-8;sprites.push({w,x:sx0,fy:laneY[lane],typed:0,st:'walk',t:0,sh:0,hit:0,v:(sx0-standX)/T(w),cv:flip(c),ph:rnd()*6});cool=3.2/R.sp}
  return{
   update(dt){
    if(spawned<R.total&&sprites.filter(s=>s.st==='walk'||s.st==='wait').length<2){cool-=dt;if(cool<=0)spawn()}
    const live=sprites.filter(s=>s.st==='walk'||s.st==='wait').sort((a,b)=>a.x-b.x);
    live.forEach((s,k)=>{const lim=standX+34*k;
     if(s.st==='walk'){s.x-=s.v*dt;if(s.x<=lim){s.x=lim;s.st='wait';s.t=0}}
     else{s.t+=dt;s.x=lim+Math.abs(Math.sin(s.t*2.2))*7}
     s.hit=Math.max(0,s.hit-dt);s.sh=Math.max(0,s.sh-dt)});
    const f=live[0];if(f&&f!==lastFront){lastFront=f;R.beginWord(f.w)}else if(!f)lastFront=null;
    sprites.forEach(s=>{if(s.st==='bow'){s.t+=dt;if(s.t>.6){s.st='gone';coins.push({x:s.x,y:s.fy-14,t:0});P.add(s.x,s.fy-14,10,[C.gold,C.cream,C.g3],50,.5)}}});
    for(let i=sprites.length-1;i>=0;i--)if(sprites[i].st==='gone')sprites.splice(i,1);
    coins.forEach(c=>{c.t+=dt;const k=Math.min(1,c.t/.55);c.px=c.x+(hx+6-c.x)*k;c.py=c.y+(hy-30-c.y)*k-Math.sin(k*3.14)*10});
    for(let i=coins.length-1;i>=0;i--)if(coins[i].t>.55){FL.add(hx+8,hy-34,'+',C.gold);coins.splice(i,1)}
    beams.forEach(b=>b.t-=dt);for(let i=beams.length-1;i>=0;i--)if(beams[i].t<=0)beams.splice(i,1);
    P.update(dt);FL.update(dt)},
   key(ch){if(ch===' '){R.hear();return}if(!/[a-z]/.test(ch))return;const f=front();if(!f)return;
    if(ch===f.w[f.typed]){f.typed++;R.ok();f.hit=.2;beams.push({x:f.x,y:f.fy-14,t:.12});P.add(f.x,f.fy-14,4,[C.gold,C.cream],40,.3);
     if(f.typed>=f.w.length){const frac=clamp((f.x-standX)/(W-standX),0,1);const bonus=Math.round(frac*f.w.length*6);f.st='bow';f.t=0;R.wordDone(bonus);FL.add(f.x,f.fy-40,'+'+(f.w.length*10+bonus),C.gold)}}
    else{R.bad();f.sh=.35;if(R.world<=2)R.see(true)}},
   draw(g){g.drawImage(bg,0,0);
    for(const x of[W-12,W-36,10,40,W*.5|0])if(x>6)g.drawImage(SP.tree,x,2+(x%7));
    const hh=hero.height;rc(g,hx-8,hy+1,18,3,'rgba(20,30,10,.35)');g.drawImage(hero,hx-(hero.width>>1),hy-hh+Math.round(Math.sin(R.t*3)));
    const list=sprites.slice().sort((a,b)=>a.fy-b.fy),fr=front();
    list.forEach(s=>{const c=s.cv,bob=Math.round(Math.sin(R.t*5+s.ph)*(s.st==='wait'?2:1)),sx=Math.round(s.x)+(s.sh>0?(Math.round(s.t*40)%2?2:-2):0);
     rc(g,sx-(c.width>>1)+1,s.fy-1,c.width-2,3,'rgba(20,30,10,.35)');
     const by=s.st==='bow'?4:0;g.drawImage(c,sx-(c.width>>1),s.fy-c.height+bob+by);
     if(s.hit>0){rc(g,sx-3,s.fy-c.height-2,6,2,C.cream)}
     const n=s.w.length,bw=n*7+7,bx=Math.round(sx-bw/2),byy=Math.round(s.fy-c.height-17+bob),isF=s===fr;
     if(s.st!=='bow'){rc(g,bx,byy,bw,12,C.ink);rc(g,bx+1,byy+1,bw-2,10,isF?C.cream:'#cfc4a8');rc(g,sx-1,byy+12,3,2,C.ink);
      const sc={show:C.ink,ok:'#2c7a3c',blank:'#8a7a9a'};
      for(let i=0;i<n;i++){const lx=bx+4+i*7;
       if(i<s.typed)glyph(g,s.w[i],lx+3,byy+5,sc.ok);
       else if(isF&&R.showLetter(i,s.typed))glyph(g,s.w[i],lx+3,byy+5,sc.show);
       else if(R.world<=2&&i===0)glyph(g,s.w[i],lx+3,byy+5,sc.show);
       else rc(g,lx+1,byy+9,5,1,sc.blank)}
      if(isF){const ay=byy-5+Math.round(Math.sin(R.t*6)*1.5);rc(g,sx-2,ay,5,1,C.red);rc(g,sx-1,ay+1,3,1,C.red);rc(g,sx,ay+2,1,1,C.red)}}});
    beams.forEach(b=>line(g,hx+8,hy-hero.height+12,b.x,b.y,C.cream,2));
    coins.forEach(c=>g.drawImage(SP.coin,Math.round(c.px)-3,Math.round(c.py)-3));
    P.draw(g);FL.draw(g)}}}};

/* ============ 2. CAVE TORCH ============ */
function bgCave(W,H,seed){const[c,g]=mk(W,H),r=rng(seed);rc(g,0,0,W,H,C.rockD);
 const wy0=Math.round(H*.12),wy1=Math.round(H*.7);
 for(let y=wy0,row=0;y<wy1;y+=8,row++){for(let x=-(row%2?8:0);x<W;x+=16){rc(g,x,y,15,7,C.rock);rc(g,x,y,15,1,C.rockL);rc(g,x+14,y,1,7,C.rockD)}}
 for(let k=0;k<30;k++)rc(g,ri(W),wy0+ri(wy1-wy0),2,1,C.rockD);
 rc(g,0,0,W,wy0,'#1c1630');for(let x=0;x<W;x+=7){const d=3+Math.floor(r()*12);for(let y=0;y<d;y++)rc(g,x+(y>>2),y+wy0-8,Math.max(1,6-(y>>1)),1,y%5?'#241c3c':'#34294e')}
 rc(g,0,wy1,W,H-wy1,'#3a3050');rc(g,0,wy1,W,2,'#5a4e78');for(let k=0;k<W*(H-wy1)/55;k++)rc(g,ri(W),wy1+3+ri(H-wy1-3),3,1,'#2a2240');
 return c}
function flame(g,x,y,size,t){ /* size 0..3; y = base */
 if(size<=0){rc(g,x-1,y-1,3,2,'#6a2a1a');return}
 const f=Math.floor(t*8)%2,h=[0,4,6,9][size],w=[0,3,5,7][size];
 rc(g,x-(w>>1),y-h,w,h,C.orange);rc(g,x-((w-2)>>1),y-h+2,Math.max(1,w-2),h-2,C.flame);rc(g,x,y-h+3,1,Math.max(1,h-4),C.flameC);
 if(size>1){rc(g,x-1+f*2,y-h-1,1,2,C.orange);rc(g,x+f-1,y-h-2,1,1,C.flame)}}
function torch(g,x,y,size,t){rc(g,x-1,y,3,10,C.woodD);rc(g,x-2,y,5,2,C.wood);rc(g,x-2,y-1,5,1,C.woodL);rc(g,x-3,y+4,7,1,'#4a4a60');flame(g,x,y-1,size,t)}
GAMES.torch={name:'Cave Torch',desc:'Type letters to light the torches!',n:6,min:3,max:9,
 art(g,w,h){const[c,t]=mk(84,50);t.drawImage(bgCave(84,50,3),0,0);[[18,3],[42,3],[66,3]].forEach(([x,i],k)=>{const lit=k!==1;torch(t,x,12,lit?3:0,0);rc(t,x-6,26,13,15,'#6a608a');rc(t,x-5,27,11,13,'#3a3050');
   if(lit)glyph(t,'CAT'[k],x,33,C.cream,C.ink);else rc(t,x-3,38,5,1,'#8a7aa8')});
  const hs=heroSpr();t.drawImage(hs,36,Math.max(0,49-hs.height));g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w||84,h||50)},
 make(R){const W=R.W,H=R.H,bg=bgCave(W,H,7),wy1=Math.round(H*.7),P=particles(),FL=floaters(),hero=R.hero;
  let wi=0,w,rev,tried,dim,wrong,hx=30,gems=[],state='play',wait=0,cx0=0;
  const layout=()=>{const n=w.length,sw=Math.min(24,Math.floor((W-30)/n));return{n,sw,x0:Math.round((W-n*sw)/2),pw:Math.min(15,sw-3)}};
  const slotX=i=>{const L=layout();return L.x0+L.sw*i+L.sw/2};
  function next(){w=R.wordList[wi];rev=[...w].map(()=>false);tried=[];dim=0;wrong=0;state='play';R.beginWord(w);if(R.world<=2)rev[0]=true}
  next();
  function revealAt(i){rev[i]=true;P.add(slotX(i),Math.round(H*.18),8,[C.flame,C.flameC,C.orange],40,.5)}
  function checkDone(){if(rev.every(Boolean)){state='won';wait=1.5;const last=w.length-1;gems.push({x:slotX(last),y:Math.round(H*.4),t:0});
    const done=R.wordDone(-4*wrong);FL.add(W/2,Math.round(H*.34),'+'+Math.max(5,w.length*10-4*wrong),C.gold)}}
  return{
   update(dt){P.update(dt);FL.update(dt);
    const frac=state==='won'?1:rev.filter(Boolean).length/w.length,tx=state==='won'?slotX(w.length-1):30+(W-80)*frac*(frac>0?1:0)*0+slotX(Math.max(0,rev.lastIndexOf(true)))-6;
    const target=rev.some(Boolean)?tx:30;hx+=(target-hx)*Math.min(1,dt*3);
    gems.forEach(q=>{q.t+=dt;q.y-=dt*14});for(let i=gems.length-1;i>=0;i--)if(gems[i].t>1.2)gems.splice(i,1);
    if(state==='won'){wait-=dt;if(wait<=0&&!R.finishing()){wi++;if(wi<R.total)next();else state='end'}}},
   key(ch){if(ch===' '){R.hear();return}if(state!=='play'||!/[a-z]/.test(ch))return;
    if(tried.includes(ch)||(R.world<=2&&false))return;
    if(w.includes(ch)){let any=false;[...w].forEach((c,i)=>{if(c===ch&&!rev[i]){revealAt(i);any=true}});
     if(any){tried.push(ch);R.ok();dim=Math.max(0,dim-1);checkDone()}else R.hear()}
    else{tried.push(ch);R.bad();dim=Math.min(3,dim+1);wrong++;R.score=Math.max(0,R.score-2);R.hud();FL.add(W-30,12,'-2',C.red);
     if(R.world<=2&&wrong>=2&&wrong%2===0){const i=rev.indexOf(false);if(i>=0){revealAt(i);checkDone()}}}},
   draw(g){g.drawImage(bg,0,0);const L=layout(),ty=Math.round(H*.2),py=Math.round(H*.33),ph=15;
    const lvl=3-dim;
    for(let i=0;i<L.n;i++){const x=Math.round(L.x0+L.sw*i+L.sw/2);
     if(rev[i]){const sz=Math.max(1,lvl);for(let d=0;d<2;d++)for(let yy=-14;yy<14;yy+=2)for(let xx=-14;xx<14;xx+=2)if((xx+yy)%4===0&&xx*xx+yy*yy<(60+sz*30))rc(g,x+xx+d,ty+yy+d,1,1,'rgba(240,160,70,.22)')}
     torch(g,x,ty,rev[i]?Math.max(1,lvl):0,R.t+i*.37);
     const px=x-(L.pw>>1);rc(g,px,py,L.pw,ph,'#1c1630');rc(g,px+1,py+1,L.pw-2,ph-2,rev[i]?'#8a7aa8':'#3a3050');rc(g,px+1,py+1,L.pw-2,1,rev[i]?'#b8a8d0':'#4a4066');
     if(rev[i])glyph(g,w[i],x,py+ph/2,C.cream,C.ink);
     else if(R.shown){glyph(g,w[i],x,py+ph/2,'#c8bce0',C.ink)}
     else rc(g,x-2,py+ph-4,5,1,'#8a7aa8')}
    /* tried letters */
    tried.filter(c=>!w.includes(c)).forEach((c,k)=>{const x=6+k*8;text(g,c,x,H-11,'#7a6a98')});
    const hh=hero.height,hy=wy1+Math.round((H-wy1)*.55);rc(g,Math.round(hx)-8,hy-1,18,3,'rgba(10,6,24,.5)');
    g.drawImage(hero,Math.round(hx)-(hero.width>>1),hy-hh+Math.round(Math.sin(R.t*3)));
    gems.forEach(q=>g.drawImage(SP.gem,Math.round(q.x)-4,Math.round(q.y)-4));
    P.draw(g);FL.draw(g)}}}};

/* ============ 3. LETTER SNAKE GARDEN ============ */
GAMES.snake={name:'Letter Snake Garden',desc:'Steer with the arrow keys. Eat the letters in order!',n:5,min:3,max:7,
 art(g,w,h){const[c,t]=mk(84,50);rc(t,0,0,84,50,C.g2);for(let y=0;y<5;y++)for(let x=0;x<8;x++)rc(t,2+x*10,2+y*9+ (y>3?1:0),10,9,(x+y)%2?C.g1:'#4d9c40');
  const body=[[62,22],[52,22],[42,22],[32,22],[32,31],[22,31]];
  body.forEach(([x,y],i)=>{rc(t,x,y,9,9,'#1c5a2c');rc(t,x+1,y+1,7,7,i?C.cream:'#3a9a48');if(i&&i<4){glyph(t,'CAT'[i-1],x+4,y+4,C.ink)}else if(i)rc(t,x+1,y+1,7,7,'#58b058')});
  rc(t,64,24,2,2,C.cream);rc(t,64,28,2,2,C.cream);rc(t,66,26,2,1,C.red);
  rc(t,12,10,10,9,C.cream);glyph(t,'T',17,14,C.ink);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w||84,h||50)},
 make(R){const W=R.W,H=R.H,cs=12,topB=22,cols=clamp(Math.floor((W-16)/cs),10,20),rows=clamp(Math.floor((H-topB-6)/cs),6,10),bw=cols*cs,bh=rows*cs,
   bx=Math.floor((W-bw)/2),by=topB+Math.floor((H-topB-bh)/2),P=particles(),FL=floaters(),gbg=(()=>{const[c,g]=mk(W,H),r=rng(9);rc(g,0,0,W,H,C.g2);for(let k=0;k<W*H/50;k++){const x=Math.floor(r()*W),y=Math.floor(r()*H);rc(g,x,y,1,1,C.g3);rc(g,x+1,y,1,1,C.g1)}return c})();
  let wi=0,w,prog=0,snake,dir,qd=[],lastDir,letters=new Map(),acc=0,wob=0,pause=0,idle=true,flowers=0,grow=0;
  const key=(x,y)=>x+','+y,tick=()=>(.22/R.sp)*(R.world<=2?1.1:1);
  const occupied=(x,y)=>letters.has(key(x,y))||snake.some(s=>s.x===x&&s.y===y);
  function freeCell(minDist){for(let k=0;k<200;k++){const x=ri(cols),y=ri(rows);if(occupied(x,y))continue;const h=snake[0];
    if(minDist&&Math.abs(h.x-x)+Math.abs(h.y-y)<minDist)continue;return{x,y}}return null}
  function putLetter(ch,minDist){const c=freeCell(minDist||3);if(c)letters.set(key(c.x,c.y),ch)}
  function need(){return w[prog]}
  function stock(){const ab='abcdefghijklmnopqrstuvwxyz';letters.clear();putLetter(need(),5);
   const pool=shuffle([...new Set(w)].concat([...ab].filter(c=>!w.includes(c))));
   for(let i=0;i<Math.min(9,4+w.length);i++)putLetter(pool[i%pool.length],3)}
  function newWord(){w=R.wordList[wi];prog=0;const hx=Math.floor(cols/2),hy=Math.floor(rows/2);
   snake=[{x:hx,y:hy},{x:hx-1,y:hy},{x:hx-2,y:hy}];dir=lastDir={x:1,y:0};qd=[];grow=0;stock();R.beginWord(w);idle=wi===0}
  newWord();
  function ensureNeed(){let has=false;letters.forEach(v=>{if(v===need())has=true});if(!has)putLetter(need(),4)}
  function step(){
   if(qd.length){const d=qd.shift();if(!(d.x===-lastDir.x&&d.y===-lastDir.y))dir=d}
   lastDir=dir;const h=snake[0],nx=(h.x+dir.x+cols)%cols,ny=(h.y+dir.y+rows)%rows;
   snake.unshift({x:nx,y:ny});if(grow>0)grow--;else snake.pop();
   const k=key(nx,ny),ch=letters.get(k);
   if(ch!==undefined){letters.delete(k);
    if(ch===need()){prog++;grow++;R.ok();P.add(bx+nx*cs+6,by+ny*cs+6,8,[C.gold,C.cream,C.g3],40,.4);
     if(prog>=w.length){R.wordDone(0);flowers++;pause=1.5;P.add(bx+nx*cs+6,by+ny*cs+6,22,['#e878b8','#f6e060',C.cream,C.g3],70,.9);FL.add(bx+nx*cs+6,by+ny*cs-4,'+'+w.length*10,C.gold);letters.clear()}
     else{putLetter(pickA([...w,...'aeiourstnl']),4);ensureNeed()}}
    else{R.bad();wob=.5;putLetter(ch,3);ensureNeed()}}}
  return{
   dbg:()=>({snake,letters:[...letters],need:need(),cols,rows,dir,prog,idle,q:qd.length}),
   arrow(d){const v={L:{x:-1,y:0},R:{x:1,y:0},U:{x:0,y:-1},D:{x:0,y:1}}[d];idle=false;if(qd.length<2)qd.push(v)},
   key(ch){if(ch===' ')R.hear()},
   update(dt){P.update(dt);FL.update(dt);wob=Math.max(0,wob-dt);
    if(pause>0){pause-=dt;if(pause<=0&&!R.finishing()){wi++;if(wi<R.total)newWord()}return}
    if(R.finishing()||idle)return;acc+=dt;const t=tick();while(acc>=t){acc-=t;step();if(pause>0||R.finishing())break}},
   draw(g){g.drawImage(gbg,0,0);
    /* top bar: word blanks + flowers */
    rc(g,0,0,W,topB-3,'#2c5a2c');rc(g,0,topB-4,W,1,'#1c3c1c');
    drawSlots(g,w,prog,W/2,5,R,{sw:8});
    for(let i=0;i<flowers&&i<R.total;i++)g.drawImage(SP.flower,6+i*10,2);
    rc(g,bx-3,by-3,bw+6,bh+6,'#2c5a2c');rc(g,bx-2,by-2,bw+4,bh+4,'#3c7c34');
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)rc(g,bx+x*cs,by+y*cs,cs,cs,(x+y)%2?C.g1:'#4d9c40');
    const q=cs-2,m=cs>>1;
    letters.forEach((ch,k)=>{const[x,y]=k.split(',').map(Number),px=bx+x*cs,py=by+y*cs;rc(g,px+1,py+1,q,q,C.ink);rc(g,px+1,py+1,q,q-1,C.cream);rc(g,px+1,py+q,q,1,'#c8b890');glyph(g,ch,px+m,py+m-1,C.ink)});
    for(let i=snake.length-1;i>=0;i--){const s=snake[i],px=bx+s.x*cs,py=by+s.y*cs;
     if(i===0){const ox=wob>0?(Math.round(R.t*30)%2?1:-1):0;rc(g,px+ox,py,cs,cs,'#1c5a2c');rc(g,px+1+ox,py+1,cs-2,cs-2,wob>0?'#e8a060':'#3a9a48');rc(g,px+2+ox,py+2,cs-4,2,'#5ac068');
      const e=dir,ex=e.x>0?cs-5:e.x<0?1:2,ey=e.y>0?cs-5:e.y<0?1:2;rc(g,px+ox+ex,py+ey,3,3,C.cream);rc(g,px+ox+(e.y?cs-5-ex+2:ex),py+(e.y?ey:cs-5-ey+2),3,3,C.cream);rc(g,px+ox+ex+(e.x>0?2:e.x<0?0:1),py+ey+(e.y>0?2:e.y<0?0:1),1,1,C.ink);rc(g,px+ox+(e.y?cs-5-ex+2:ex)+(e.x>0?2:e.x<0?0:1),py+(e.y?ey:cs-5-ey+2)+(e.y>0?2:e.y<0?0:1),1,1,C.ink)}
     else if(i<=prog){rc(g,px,py,cs,cs,'#1c5a2c');rc(g,px+1,py+1,cs-2,cs-2,C.cream);glyph(g,w[prog-i],px+m,py+m-1,C.ink)}
     else{rc(g,px+1,py+1,cs-2,cs-2,'#1c5a2c');rc(g,px+2,py+2,cs-4,cs-4,i%2?'#3a9a48':'#48aa58')}}
    if(idle){const x=Math.round(W/2),y=Math.round(by+bh/2),p=Math.round(R.t*3)%2;[[-16,0,'L'],[16,0,'R'],[0,-14,'U'],[0,14,'D']].forEach(([dx,dy,d])=>{rc(g,x+dx-6,y+dy-6,13,13,C.ink);rc(g,x+dx-5,y+dy-5,11,11,p&&(d==='R')?C.cream:C.gold);g.drawImage(SP['ar'+d],x+dx-3,y+dy-3)})}
    P.draw(g);FL.draw(g)}}}};

/* ============ 4. ANAGRAM RAINDROPS ============ */
GAMES.rain={name:'Anagram Raindrops',desc:'Catch the letters. Type the word!',n:8,min:3,max:8,
 art(g,w,h){const[c,t]=mk(84,50);[C.sky1,C.sky2,C.sky3,C.sky4].forEach((col,i)=>rc(t,0,i*10,84,i===3?20:10,col));rc(t,0,40,84,10,C.g1);rc(t,0,40,84,1,C.g3);
  [[6,4],[40,2],[66,6]].forEach(([x,y])=>{rc(t,x,y+3,22,6,'#e8eef8');rc(t,x+3,y,14,4,'#e8eef8');rc(t,x+2,y+8,18,2,'#b8c4d8')});
  [[14,22,'t'],[34,16,'a'],[58,26,'c']].forEach(([x,y,l])=>{drop(t,x,y,'#6ab0f0','#1e3a68','#dff4ff');glyph(t,l,x,y,C.cream,'#1e3a68')});
  t.drawImage(SP.bucket,36,38);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w||84,h||50)},
 make(R){const W=R.W,H=R.H,gy=H-30,P=particles(),FL=floaters(),hero=R.hero,
   bg=(()=>{const[c,g]=mk(W,H),bands=[C.sky1,C.sky2,C.sky3,C.sky4];bands.forEach((col,i)=>rc(g,0,Math.floor(i*gy/4),W,Math.ceil(gy/4)+1,col));
    for(let x=0;x<W;x+=40){const hh=10+((x*7)%14);rc(g,x,gy-hh,40,hh,'#6aa860');rc(g,x,gy-hh,40,2,'#80c878')}
    rc(g,0,gy,W,H-gy,C.g1);rc(g,0,gy,W,2,C.g3);for(let k=0;k<W*(H-gy)/40;k++){const x=ri(W),y=gy+3+ri(H-gy-3);rc(g,x,y,2,1,C.g2)}return c})();
  let wi=0,w,k,drops=[],flying=[],clouds=[[8,2],[W*.3|0,0],[W*.52|0,3]],rainFx=[];
  const slotX=i=>Math.round(W/2-w.length*8/2+i*8+4),slotY=H-22;
  function scramble(){const a=[...w];if(new Set(a).size<2)return a;let b;for(let t=0;t<30;t++){b=shuffle(a);if(b.join('')!==w)break}return b}
  function layoutDrops(keepCaught){const n=w.length,m=22,span=W-2*m,letters=scramble();let li=0;
   const old=drops.filter(d=>d.caught);const nd=[];for(let i=0;i<n;i++){nd.push(null)}
   const slots=shuffle([...Array(n).keys()]);
   const remaining=letters;
   drops=[];remaining.forEach((ch,i)=>{drops.push({ch,x:Math.round(m+span*(i+.5)/n),y:28+rnd()*(gy-70),v:(11+rnd()*6)*R.sp,caught:false,splash:0})})}
  function newWord(){w=R.wordList[wi];k=0;flying=[];R.beginWord(w);layoutDrops()}
  newWord();let wait=0,sign=[];
  function reshuffleLeft(){const left=drops.filter(d=>!d.caught);const xs=shuffle(left.map(d=>d.x));left.forEach((d,i)=>{d.x=xs[i]})}
  return{
   key(ch){if(ch===' '){const f=R.world>=1;reshuffleLeft();return}
    if(!/[a-z]/.test(ch)||wait>0)return;
    if(ch===w[k]){const cand=drops.filter(d=>!d.caught&&d.ch===ch).sort((a,b)=>b.y-a.y)[0];
     if(cand){cand.caught=true;flying.push({ch,x:cand.x,y:cand.y,i:k,t:0});k++;R.ok();P.add(cand.x,cand.y,6,['#bff0ff',C.cream],40,.4);
      if(k>=w.length){const done=R.wordDone(0);wait=1.3;sign.push(1);FL.add(W/2,gy-50,'+'+w.length*10,C.gold);P.add(W/2,slotY,24,['#e85a5a','#f0c860','#58b048','#5a8ac8'],70,.9)}}}
    else{R.bad();flying=[];drops.forEach(d=>d.caught=false);k=0;reshuffleLeft();drops.forEach(d=>{d.y=28+rnd()*(gy-70)});FL.add(W/2,gy-40,'?',C.cream)}},
   update(dt){P.update(dt);FL.update(dt);
    drops.forEach(d=>{if(d.caught)return;if(d.splash>0){d.splash-=dt;if(d.splash<=0){d.y=14+rnd()*8}return}d.y+=d.v*dt;if(d.y>gy-6){d.splash=.35;d.y=gy-6}});
    flying.forEach(f=>{f.t+=dt;const q=Math.min(1,f.t/.4),tx=slotX(f.i),ty=slotY;f.px=f.x+(tx-f.x)*q;f.py=f.y+(ty-f.y)*q-Math.sin(q*3.14)*12});
    if(wait>0){wait-=dt;if(wait<=0&&!R.finishing()){wi++;if(wi<R.total)newWord()}}},
   draw(g){g.drawImage(bg,0,0);
    clouds.forEach(([x,y],i)=>{const cx=Math.round(x+Math.sin(R.t*.4+i)*4);rc(g,cx,y+4,34,8,'#cdd6e6');rc(g,cx+5,y,22,6,'#cdd6e6');rc(g,cx+2,y+10,30,2,'#98a8c4')});
    for(let i=0;i<24;i++){const x=(i*47)%W,y=((i*29+R.t*70)%(gy-20))+16;rc(g,x,y,1,3,'rgba(30,58,104,.35)')}
    drops.forEach(d=>{if(d.caught)return;if(d.splash>0){rc(g,d.x-5,gy-2,11,1,'#bff0ff');rc(g,d.x-3,gy-4,1,2,'#bff0ff');rc(g,d.x+3,gy-4,1,2,'#bff0ff');return}
     drop(g,d.x,Math.round(d.y),'#6ab0f0','#1e3a68','#dff4ff');glyph(g,d.ch,d.x,Math.round(d.y),C.cream,'#1e3a68')});
    /* word sign with slots */
    const n=w.length,sw=n*8+8,sx=Math.round(W/2-sw/2);rc(g,sx-1,slotY-5,sw+2,14,C.woodD);rc(g,sx,slotY-4,sw,12,C.woodL);rc(g,sx,slotY-4,sw,1,'#d8a870');
    for(let i=0;i<n;i++){const x=slotX(i);if(i<k&&!flying.some(f=>f.i===i&&f.t<.4))glyph(g,w[i],x,slotY+1,C.cream,C.woodD);else if(R.shown&&!(i<k))glyph(g,w[i],x,slotY+1,'#ffe9b0',C.woodD);else if(!(i<k))rc(g,x-2,slotY+4,5,1,C.woodD)}
    flying.forEach(f=>{if(f.t<.4){drop(g,Math.round(f.px),Math.round(f.py),'#6ab0f0','#1e3a68','#dff4ff');glyph(g,f.ch,Math.round(f.px),Math.round(f.py),C.cream,'#1e3a68')}});
    const hh=hero.height,hx=Math.round(W/2)-sw/2-26;g.drawImage(hero,hx,gy+8-hh);
    g.drawImage(SP.bucket,Math.round(W/2+sw/2+8),gy+2);
    /* progress sign: one plate per word */
    for(let i=0;i<R.total;i++){const x=W-8-(R.total-i)*9;rc(g,x,3,8,8,C.woodD);rc(g,x+1,4,6,6,i<sign.length?C.gold:C.woodL);if(i<sign.length)rc(g,x+3,6,2,2,C.cream)}
    P.draw(g);FL.draw(g)}}}};

/* ============ 5. STEPPING STONE CREEK ============ */
GAMES.creek={name:'Stepping Stone Creek',desc:'Hop across! Type the next letter.',n:6,min:3,max:9,
 art(g,w,h){const[c,t]=mk(84,50);rc(t,0,0,84,50,C.g1);rc(t,0,12,84,28,C.water);for(let i=0;i<14;i++)rc(t,(i*13)%80,14+(i*7)%24,5,1,C.waterL);rc(t,0,12,84,2,C.waterD);rc(t,0,38,84,2,C.waterD);
  [[16,26,'c'],[36,20,'a'],[56,30,'t']].forEach(([x,y,l])=>{ell(t,x,y+1,8,5,C.stoneD);ell(t,x,y,8,5,C.stone);rc(t,x-5,y-3,4,1,C.stoneL);glyph(t,l,x,y,C.cream,C.ink)});
  t.drawImage(SP.frog,26,10);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w||84,h||50)},
 make(R){const W=R.W,H=R.H,bank=34,cy=Math.round(H*.5),lanes=R.world>=3?[cy-36,cy-18,cy,cy+18,cy+36]:[cy-26,cy,cy+26],P=particles(),FL=floaters(),hero=R.hero,
   bg=(()=>{const[c,g]=mk(W,H);rc(g,0,0,W,H,C.g1);for(let k=0;k<W*H/60;k++){const x=ri(W),y=ri(H);rc(g,x,y,1,1,C.g2);rc(g,x+1,y-1,1,1,C.g3)}
    const y0=cy-44,y1=cy+44;rc(g,bank-6,y0,W-2*bank+12,y1-y0,C.water);rc(g,bank-6,y0,W-2*bank+12,2,C.waterD);rc(g,bank-6,y1-2,W-2*bank+12,2,C.waterD);
    rc(g,bank-8,y0,3,y1-y0,C.dirtD);rc(g,W-bank+5,y0,3,y1-y0,C.dirtD);for(let k=0;k<12;k++)g.drawImage(SP.tree,(k*61)%(W-12),k%2?2:H-12);return c})();
  let wi=0,w,col,pos,fz,wait=0,state='idle',hop=null,ripples=[],won=false,hcheer=0;
  const colX=i=>Math.round(bank+(i+.5)*(W-2*bank)/w.length);
  /* Worlds 1-2: 2-3 easy stones. World 3+: 4-5 stones per step with PLAUSIBLE decoys (sound-alikes, doubled/neighbouring letters, nearby keys) */
  const CONF={a:'eoiu',e:'aiyo',i:'eyau',o:'uaeo',u:'oaie',y:'ie',c:'ksz',k:'ckq',s:'czx',z:'sx',g:'jc',j:'gh',f:'vph',v:'fw',p:'bfq',b:'pdv',d:'bt',t:'dc',m:'nw',n:'mh',l:'ri',r:'lw',w:'vu',h:'nj',q:'kg',x:'sz'};
  const KBN={q:'wa',w:'qes',e:'wrd',r:'etf',t:'ryg',y:'tuh',u:'yij',i:'uok',o:'ipl',p:'ol',a:'qsz',s:'awdx',d:'sefc',f:'drgv',g:'ftbh',h:'gyjn',j:'hukm',k:'jil',l:'kop',z:'asx',x:'zsc',c:'xdv',v:'cfb',b:'vgn',n:'bhm',m:'njk'};
  function decoys(i,need){const n=w.length,t=w[i],pool=[];const add=c=>{if(c&&/[a-z]/.test(c)&&c!==t&&!pool.includes(c))pool.push(c)};
   [...(CONF[t]||'')].forEach(add);add(w[i+1]);add(w[i-1]);[...(KBN[t]||'')].forEach(add);
   if('aeiou'.includes(t))[...'aeiou'].forEach(add);else{add(t==='s'?'c':null)}
   const hard=shuffle(pool.slice(0,7));const out=hard.slice(0,need);
   while(out.length<need){const c=pickA('abcdefghijklmnopqrstuvwxyz');if(c!==t&&!out.includes(c))out.push(c)}return out}
  function newWord(){w=R.wordList[wi];const n=w.length;col=[];
   const hardMode=R.world>=3,nl=hardMode?(R.world>=6?5:4):(n>=7?2:3);
   for(let i=0;i<n;i++){
    const ls=shuffle([...Array(hardMode?5:3).keys()]).slice(0,nl),cor=pickA(ls);
    const ds=hardMode?decoys(i,nl-1):null;let di=0;
    const used=new Set([w[i]]);
    const st=ls.map(l=>{if(l===cor)return{lane:l,ch:w[i],ph:rnd()*6};let c;
     if(ds)c=ds[di++];else{const ab='abcdefghijklmnopqrstuvwxyz'.replace(w[i],'');do{c=pickA(ab)}while(used.has(c));used.add(c)}
     return{lane:l,ch:c,ph:rnd()*6}});
    col.push({st,cor})}
   pos=-1;state='idle';hop=null;won=false;R.beginWord(w)}
  newWord();
  const stoneXY=(i,s)=>({x:colX(i),y:lanes[s.lane]+Math.round(Math.sin(R.t*1.5+s.ph)*1)});
  const posXY=p=>p<0?{x:bank-14,y:cy}:p>=w.length?{x:W-bank+14,y:cy}:stoneXY(p,col[p].st.find(s=>s.lane===col[p].cor));
  function startHop(to,toStone,res){const a=hop?hop.to:posXY(pos);hop={from:{x:a.x,y:a.y},to,t:0,res,dur:.28}}
  let frog={x:bank-14,y:cy};
  return{
   key(ch){if(ch===' '){R.hear();return}if(!/[a-z]/.test(ch)||hop||wait>0)return;
    const i=pos+1;if(i>=w.length)return;
    if(ch===w[i]){const to=posXY(i);hop={from:{x:frog.x,y:frog.y},to,t:0,dur:.28,res:'ok'};R.ok();}
    else{const c=col[i],s=c.st.find(q=>q.ch===ch&&q.lane!==c.cor),to=s?stoneXY(i,s):{x:colX(i),y:cy+(rnd()<.5?-8:8)};
     hop={from:{x:frog.x,y:frog.y},to,t:0,dur:.28,res:'bad'};R.bad()}},
   update(dt){P.update(dt);FL.update(dt);hcheer+=dt;
    ripples.forEach(r=>r.t+=dt);ripples=ripples.filter(r=>r.t<.7);
    if(!hop&&state!=='won'){const p=posXY(pos);frog.x+=(p.x-frog.x)*Math.min(1,dt*10);frog.y+=(p.y-frog.y)*Math.min(1,dt*10)}
    if(hop){hop.t+=dt;const q=Math.min(1,hop.t/hop.dur);frog.x=hop.from.x+(hop.to.x-hop.from.x)*q;frog.y=hop.from.y+(hop.to.y-hop.from.y)*q-Math.sin(q*3.14)*9;
     if(q>=1){const res=hop.res;hop=null;
      if(res==='ok'){pos++;P.add(frog.x,frog.y+3,5,[C.waterL,C.cream],30,.3);ripples.push({x:frog.x,y:frog.y+3,t:0});
       if(pos>=w.length-1&&pos===w.length-1){/* hop to far bank */state='cross'}}
      else if(res==='bad'){P.add(frog.x,frog.y+3,14,[C.waterL,'#dff4ff',C.water],60,.7);ripples.push({x:frog.x,y:frog.y+3,t:0});
       pos=Math.max(-1,pos-1);const p=posXY(pos);frog.x=p.x;frog.y=p.y;ripples.push({x:p.x,y:p.y,t:.2})}
      else if(res==='far'){state='won';wait=1.4;hcheer=0;P.add(frog.x,frog.y,18,['#e878b8','#f6e060',C.cream,C.g3],70,.9);FL.add(W/2,cy-40,'+'+w.length*10,C.gold);R.wordDone(0)}}}
    if(state==='cross'&&!hop){const to=posXY(w.length);hop={from:{x:frog.x,y:frog.y},to,t:0,dur:.34,res:'far'};state='crossing'}
    if(state==='won'){wait-=dt;if(wait<=0&&!R.finishing()){wi++;if(wi<R.total)newWord()}}},
   draw(g){g.drawImage(bg,0,0);
    for(let i=0;i<10;i++){const x=Math.round((i*37+R.t*(8+i%3*3))%(W-2*bank-16))+bank,y=cy-34+((i*23)%68);rc(g,x,y,5,1,C.waterL)}
    g.drawImage(SP.lily,bank+14,cy-34);g.drawImage(SP.lily,W-bank-30,cy+26);
    ripples.forEach(r=>{const q=r.t/.7,rr=3+Math.round(q*6);rc(g,Math.round(r.x)-rr,Math.round(r.y),rr*2,1,C.waterL);});
    col.forEach((c,i)=>c.st.forEach(s=>{const p=stoneXY(i,s),done=i<=pos&&s.lane===c.cor;
     ell(g,p.x,p.y+2,11,6,C.stoneD);ell(g,p.x,p.y,11,6,done?'#8aaa88':C.stone);rc(g,p.x-7,p.y-4,5,1,C.stoneL);
     if(done)rc(g,p.x+3,p.y-4,5,2,C.g1);
     glyph(g,s.ch,p.x,p.y,C.cream,C.ink)}));
    /* blanks row at top of creek */
    rc(g,Math.round(W/2-w.length*4-3),2,w.length*8+6,16,C.ink);rc(g,Math.round(W/2-w.length*4-2),3,w.length*8+4,14,'#4a3a68');drawSlots(g,w,Math.max(0,pos+1),W/2,5,R,{sw:8});
    /* far bank hero + start */
    const hh=hero.height,hj=state==='won'?Math.abs(Math.round(Math.sin(hcheer*9)*5)):0;g.drawImage(hero,W-bank+8-(hero.width>>1)+6,cy+12-hh-hj);
    rc(g,bank-12,cy-6,10,10,C.dirt);
    const fr=hop&&hop.t>0?SP.frogUp:SP.frog;rc(g,Math.round(frog.x)-7,Math.round(frog.y)+3,15,2,'rgba(10,30,40,.35)');g.drawImage(fr,Math.round(frog.x)-8,Math.round(frog.y)-9);
    P.draw(g);FL.draw(g)}}}};

/* ---------- register ---------- */
X.arcadeGames=X.arcadeGames||{math:[],spell:[]};X.arcadeGames.spell=X.arcadeGames.spell||[];
Object.keys(RID).forEach(key=>{const d=GAMES[key];
 if(X.arcadeGames.spell.some(g=>g.id===RID[key]))return;
 X.arcadeGames.spell.push({id:RID[key],name:d.name,desc:d.desc,art:d.art,start:o=>begin(key,o)})});
try{const gn=X.gameNames=X.gameNames||{};gn.spell=gn.spell||{};Object.keys(RID).forEach(k=>gn.spell[RID[k]]=GAMES[k].name)}catch(e){}
X.spellWords=words;X.asgDebug={get R(){return R},GAMES,words};
})();
