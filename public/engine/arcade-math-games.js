/* Keyloria Kingdom: MATH arcade mini-games (stream 'math').
   Brick Tally (Breakout-style), Lily Hop (frog crossing), Gopher Count (whack-a-mole), Beat Count (rhythm lanes).
   Registers into KKS_EXTRA.arcadeGames.math: {id,name,desc,art,artSheet,start(opts)}  opts: {world:1-12, speed:'auto'|'easy'|'medium'|'hard'}
   Every game draws on one 320x200 canvas (hard pixels, whole-number scale). No lives, no game over: mistakes cost time, combo or a hop back.
   Test: KKS_EXTRA.arcadeGames.math.find(g=>g.id==='bricktally').start({world:3})   ids: bricktally, lilyhop, gophercount, beatcount */
(function(){
if(typeof S==='undefined'||typeof show!=='function'||typeof mountGame!=='function'||typeof modal!=='function')return;
const STREAM='math',W=320,H=200;
const X=window.KKS_EXTRA=window.KKS_EXTRA||{};
X.arcadeGames=X.arcadeGames||{math:[],spell:[]};X.arcadeGames.math=X.arcadeGames.math||[];
const DOC=document,$$=id=>DOC.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=Math.random,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rd=Math.round;

/* ================= pixel font: 5x7 digits and math signs, 3x5 letters ================= */
const F5={'0':['01110','10001','10011','10101','11001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],'2':['01110','10001','00001','00110','01000','10000','11111'],
'3':['11110','00001','00001','01110','00001','00001','11110'],'4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','11110','00001','00001','10001','01110'],
'6':['00110','01000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],'8':['01110','10001','10001','01110','10001','10001','01110'],
'9':['01110','10001','10001','01111','00001','00010','01100'],'+':['00000','00100','00100','11111','00100','00100','00000'],'-':['00000','00000','00000','11111','00000','00000','00000'],
'×':['00000','10001','01010','00100','01010','10001','00000'],'÷':['00000','00100','00000','11111','00000','00100','00000'],'=':['00000','00000','11111','00000','11111','00000','00000'],
'?':['01110','10001','00001','00110','00100','00000','00100'],'.':['00000','00000','00000','00000','00000','01100','01100'],',':['00000','00000','00000','00000','01100','00100','01000'],'/':['00001','00001','00010','00100','01000','10000','10000'],
':':['00000','01100','01100','00000','01100','01100','00000'],'(':['00010','00100','01000','01000','01000','00100','00010'],')':['01000','00100','00010','00010','00010','00100','01000'],
'<':['00010','00100','01000','10000','01000','00100','00010'],'>':['01000','00100','00010','00001','00010','00100','01000'],' ':['00000','00000','00000','00000','00000','00000','00000'],
'!':['00100','00100','00100','00100','00100','00000','00100'],'*':['00000','10101','01110','11111','01110','10101','00000']};
F5['★']=['00100','01110','11111','11111','01110','00100','00000'];F5['−']=F5['-'];F5['_']=F5['?'];F5['□']=F5['?'];F5['x']=F5['×'];
const F3={};
(('A 010101111101101,B 110101110101110,C 011100100100011,D 110101101101110,E 111100110100111,F 111100110100100,G 011100101101011,H 101101111101101,I 111010010010111,J 001001001101010,'
+'K 101101110101101,L 100100100100111,M 101111111101101,N 110101101101101,O 010101101101010,P 110101110100100,Q 010101101111011,R 110101110101101,S 011100010001110,T 111010010010010,'
+'U 101101101101111,V 101101101101010,W 101111111111101,X 101101010101101,Y 101101010010010,Z 111001010100111,0 111101101101111,1 010110010010111,2 111001111100111,3 111001111001111,'
+'4 101101111001001,5 111100111001111,6 111100111101111,7 111001010010010,8 111101111101111,9 111101111001111,+ 000010111010000,- 000000111000000,! 010010010000010,? 111001011000010,'
+': 000010000010000,> 100010001010100,< 001010100010001,= 000111000111000,. 000000000000010,x 000101010101000, 000000000000000').split(',')).forEach(s=>{const k=s[0];F3[k]=s.slice(2).match(/.{3}/g)});
F3[' ']=['000','000','000','000','000'];
function tw(s,o){o=o||{};const sc=o.s||1,w=o.f===3?3:5;return String(s).length*(w+1)*sc-sc}
function txt(g,s,x,y,o){o=o||{};const sc=o.s||1,f3=o.f===3,F=f3?F3:F5,w=f3?3:5,h=f3?5:7;s=String(s);if(f3)s=s.toUpperCase();
 const Wd=tw(s,o);x=o.a==='c'?x-Math.floor(Wd/2):o.a==='r'?x-Wd:x;
 const pass=(dx,dy,col)=>{g.fillStyle=col;for(let k=0;k<s.length;k++){const gl=F[s[k]]||F5['?'];if(!F[s[k]]&&f3)continue;const bx=x+k*(w+1)*sc+dx;
  for(let j=0;j<h;j++){const row=gl[j];for(let i=0;i<w;i++)if(row[i]==='1')g.fillRect(bx+i*sc,y+j*sc+dy,sc,sc)}}};
 if(o.sh){const so=Math.max(1,Math.floor(sc/2));pass(so,so,o.sh===true?'#2a1d3e':o.sh)}pass(0,0,o.c||'#fff6e0');return Wd}

/* ================= drawing tools ================= */
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(rd(x),rd(y),w,h)};
const P=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(rd(x),rd(y),1,1)};
function DISC(g,cx,cy,r,c){cx=rd(cx);cy=rd(cy);g.fillStyle=c;for(let y=-r;y<=r;y++){const hw=Math.floor(Math.sqrt(r*r+r*.8-y*y));g.fillRect(cx-hw,cy+y,hw*2+1,1)}}
function ELL(g,cx,cy,rx,ry,c,lower){cx=rd(cx);cy=rd(cy);g.fillStyle=c;for(let y=lower?0:-ry;y<=ry;y++){const hw=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5)))));g.fillRect(cx-hw,cy+y,hw*2+1,1)}}
function sprite(rows,pal){const c=DOC.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));return c}
function blit(g,cv,x,y,flip){if(!cv)return;g.imageSmoothingEnabled=false;if(flip){g.save();g.translate(rd(x)+cv.width,rd(y));g.scale(-1,1);g.drawImage(cv,0,0);g.restore()}else g.drawImage(cv,rd(x),rd(y))}
function trim(cv){try{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let x0=1e9,x1=-1,y0=1e9,y1=-1;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1<0)return cv;const o=DOC.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(cv,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}catch(e){return cv}}
const heroSpr=()=>{try{return trim(heroCanvas(S.equip||{},typeof heroNow==='function'?heroNow():'pop',S.color||null))}catch(e){return null}};
const keySpr=name=>{try{const i=KKDATA.order.indexOf(name);return trim(evolvedV(i<0?0:i,1,null,{}))}catch(e){return null}};
const INK='#2a1d3e',CREAM='#fff6e0',GOLD='#f0c860',RED='#c8502e',GRN='#58a848',BLU='#4a78c8';

/* world themes: [sky top, sky bottom, ground, accent] */
const TH=[null,['#6ab0e8','#a8d8f0','#58a848','#f0c860'],['#2a4a38','#3c6a48','#2e5a34','#9ad870'],['#5a6a90','#8a9ab8','#7a8090','#e8f0ff'],['#3a8ab8','#78c8d8','#e0c890','#ffd8a0'],
 ['#d8a860','#f0d090','#c89850','#fff0c0'],['#8ab0d0','#d0e8f4','#e8f0f8','#7ad0f0'],['#2a1a48','#4a2a78','#3a2a60','#b078e8'],['#4a3a30','#6a5848','#5a4a3a','#e0a848'],
 ['#78b8f0','#c0e0f8','#a8d0e8','#fff6e0'],['#10122e','#1e2260','#2a2a60','#f0c860'],['#1a1030','#3a1a58','#2a1a48','#e87898'],['#101018','#2a2a40','#202030','#e8e8f8']];
const th=w=>TH[clamp(w,1,12)];
function sky(g,w,y0,y1){const t=th(w);const bands=6;for(let b=0;b<bands;b++){const y=y0+Math.floor((y1-y0)*b/bands),y2=y0+Math.floor((y1-y0)*(b+1)/bands);R(g,0,y,W,y2-y,mix(t[0],t[1],b/(bands-1)))}}
function mix(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),f=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return '#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)}

/* ================= sprites ================= */
const FROGP={o:'#1f3a28',G:'#58a848',g:'#3c7c34',L:'#9ad870',W:'#fff6e0',K:'#1a1a2a',R:'#e88a8a'};
const FROG_A=['...oo....oo...','..oWWo..oWWo..','..oWKo..oWKo..','.ooGGoooGGGoo.','oGGGGGGGGGGGGo','oGLGGGGGGGGLGo','oGGGGRRRRGGGGo','.oGGGGGGGGGGo.','oGgoGGGGGGogGo','oGoo.oooooo.oGo','ooo..........ooo'.slice(0,14)];
const FROG_B=['...oo....oo...','..oWWo..oWWo..','..oWKo..oWKo..','.ooGGoooGGGoo.','oGGGGGGGGGGGGo','oGLGGGGGGGGLGo','oGGGGoooGGGGGo','.oGGGGGGGGGGo.','.oGGGGGGGGGGo.','oGoGGooooGGoGo','oo..........oo'];
let SP=null;
function sprites(){if(SP)return SP;SP={frogA:sprite(FROG_A,FROGP),frogB:sprite(FROG_B,FROGP),hero:heroSpr(),k1:keySpr('glowbit'),k2:keySpr('sparkewt')||keySpr('zipp'),k3:keySpr('beetix')};return SP}

/* ---- lily pad ---- */
function pad(g,cx,cy,o){o=o||{};const rx=o.rx||26,ry=o.ry||9;cx=rd(cx);cy=rd(cy);
 const base=o.col||'#58a848',dark=o.dark||'#2e6a34',lite=o.lite||'#88c868';
 ELL(g,cx,cy+2,rx+1,ry,'rgba(10,30,50,.35)');
 for(let y=-ry;y<=ry;y++){const hw=Math.floor(rx*Math.sqrt(1-(y*y)/((ry+.5)*(ry+.5))));if(hw<0)continue;
  g.fillStyle=dark;g.fillRect(cx-hw,cy+y,hw*2+1,1);
  if(Math.abs(y)<ry){const hw2=hw-1;if(hw2>0){g.fillStyle=y<-ry/3?lite:base;g.fillRect(cx-hw2,cy+y,hw2*2+1,1)}}}
 /* notch */
 for(let k=0;k<ry;k++){R(g,cx+3+k,cy-ry+k,2,1,o.water||'#3a78b8')}
 for(let i=-rx+8;i<rx-6;i+=9)P(g,cx+i,cy+ry-3,dark);
 if(o.flower){R(g,cx+rx-12,cy-4,5,3,'#f8a8c0');R(g,cx+rx-11,cy-5,3,1,'#f8a8c0');P(g,cx+rx-10,cy-3,'#f0d850')}}
function ring(g,cx,cy,rx,ry,c){cx=rd(cx);cy=rd(cy);g.fillStyle=c;for(let y=-ry;y<=ry;y++){const hw=Math.floor((rx+1)*Math.sqrt(Math.max(0,1-(y*y)/((ry+1.5)*(ry+1.5)))));
  const hi=Math.floor((rx-1)*Math.sqrt(Math.max(0,1-(y*y)/((ry-.5)*(ry-.5)))));for(let x=-hw;x<=hw;x++)if(Math.abs(y)>=ry-1||Math.abs(x)>hi)g.fillRect(cx+x,cy+y,1,1)}}

/* ---- gopher ---- */
const DOTP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8],7:[0,2,3,4,5,6,8],8:[0,1,2,3,5,6,7,8],9:[0,1,2,3,4,5,6,7,8]};
function dots(g,n,cx,cy,c){c=c||INK;if(n===10){for(let i=0;i<10;i++)R(g,cx-12+(i%5)*5,cy-4+Math.floor(i/5)*7,3,3,c);return}
 (DOTP[n]||[]).forEach(p=>R(g,cx-6+(p%3)*5,cy-6+Math.floor(p/3)*5,3,3,c))}
function gopher(g,cx,cy,o){ /* cx,cy = hole centre; o:{rise 0..1, num, dots, good, bad, t} */
 cx=rd(cx);cy=rd(cy);const off=rd((1-o.rise)*38),sq=o.squash||0;
 g.save();g.beginPath();g.rect(cx-34,cy-70,68,70+3);g.clip();
 const by=cy+off+sq;
 R(g,cx-10,by-14,20,26,'#3a2418');R(g,cx-9,by-14,18,26,'#9a6a3a');R(g,cx-4,by-8,8,18,'#c89a5a');R(g,cx-9,by-14,2,26,'#7a5028');
 DISC(g,cx-9,by-29,4,'#3a2418');DISC(g,cx+9,by-29,4,'#3a2418');DISC(g,cx-9,by-29,3,'#9a6a3a');DISC(g,cx+9,by-29,3,'#9a6a3a');DISC(g,cx-9,by-29,1,'#e0a0a0');DISC(g,cx+9,by-29,1,'#e0a0a0');
 DISC(g,cx,by-21,11,'#3a2418');DISC(g,cx,by-21,10,'#9a6a3a');ELL(g,cx,by-17,7,5,'#c89a5a');
 if(o.good){[-5,3].forEach(dx=>{R(g,cx+dx,by-24,3,1,INK);R(g,cx+dx+1,by-25,1,3,INK)})}
 else{[-5,3].forEach(dx=>{R(g,cx+dx,by-24,2,3,'#1a1008');P(g,cx+dx,by-24,'#fff6e0')})}
 R(g,cx-2,by-19,4,2,'#e08a8a');
 if(o.good){R(g,cx-3,by-16,6,1,INK);R(g,cx-2,by-15,4,2,'#e08a8a')}else{R(g,cx-2,by-16,2,3,'#fff6e0');R(g,cx,by-16,2,3,'#fff6e0');R(g,cx-2,by-14,4,1,'#3a2418')}
 /* sign */
 const bx=cx-15,byy=by-12;R(g,bx-1,byy-1,32,22,'#3a2418');R(g,bx,byy,30,20,o.bad?'#f0c0b0':'#f0e0b8');R(g,bx,byy,30,2,'#fff6e0');R(g,bx,byy+18,30,2,'#c8b078');
 if(o.dots)dots(g,o.num,cx,byy+10);
 else{const s=String(o.num),sc=s.length>2?1:2,wd=tw(s,{s:sc});txt(g,s,cx-Math.floor(wd/2)+(sc===1?0:0),byy+10-Math.floor(7*sc/2),{s:sc,c:INK})}
 DISC(g,bx-1,byy+12,3,'#3a2418');DISC(g,bx-1,byy+12,2,'#7a5028');DISC(g,bx+31,byy+12,3,'#3a2418');DISC(g,bx+31,byy+12,2,'#7a5028');
 g.restore()}
function hole(g,cx,cy,back){cx=rd(cx);cy=rd(cy);if(back){ELL(g,cx,cy+2,25,8,'#5a3c24');ELL(g,cx,cy+2,22,6,'#1c0e08')}
 else{ /* front lip */ELL(g,cx,cy+3,25,6,'#6a4a2c',true);ELL(g,cx,cy+3,23,5,'#8a6240',true);R(g,cx-22,cy+3,45,1,'#a88458')}}
function mallet(g,cx,top,down){const hx=cx-13;const hy=top-(down?12:30);
 R(g,cx-2,hy-24,5,26,'#3a2418');R(g,cx-1,hy-24,3,26,'#a0703a');
 R(g,hx-1,hy-1,28,14,'#3a2418');R(g,hx,hy,26,12,'#8a8a9a');R(g,hx,hy,26,2,'#c8c8d8');R(g,hx,hy+10,26,2,'#5a5a6a');R(g,hx+3,hy,2,12,'#6a6a7a');R(g,hx+21,hy,2,12,'#6a6a7a');
 if(down){[[-18,6],[20,6],[-12,-4],[14,-4]].forEach(([dx,dy])=>{R(g,cx+dx,hy+dy,4,2,'#fff6a0');R(g,cx+dx+1,hy+dy-1,2,4,'#f0c860')})}}

/* ================= shared run engine ================= */
let A=null,dirty=false,launching=false,CFG=null;
const keyHeld=new Set();
function worldOf(){let w=1;try{const st=(S.streams&&S.streams[STREAM])||{},ST=typeof NST!=='undefined'?NST:8;
 const hi=Object.keys(st.best||{}).filter(k=>(st.best[k]|0)>=1).map(Number);if((st.skip|0)>0)hi.push((st.skip|0)-1);
 hi.forEach(n=>{const sl=window.KKS&&KKS.slot?KKS.slot(Math.floor(n/ST)):null;if(sl&&sl.w>w)w=sl.w})}catch(e){}return clamp(w,1,12)}
function cleanup(){if(A){A.over=true;try{cancelAnimationFrame(A.raf)}catch(e){}}A=null;
 if(dirty){dirty=false;const ar=$$('garena');if(ar){ar.style.cssText='';if(ar.classList.contains('amg-arena'))ar.className='garena';}
  const kb=$$('kbwrap');if(kb)kb.style.display='';const tg=$$('trkG');if(tg)tg.style.display='';const sw=$$('gsw');if(sw)sw.hidden=false}}
{const _s=show;show=function(id){if(id!=='game'&&dirty)cleanup();return _s.apply(this,arguments)}}
{const _m=mountGame;mountGame=function(){if(dirty&&!launching)cleanup();return _m.apply(this,arguments)}}
DOC.head.insertAdjacentHTML('beforeend','<style id="amg-css">.amg-arena{display:flex;align-items:center;justify-content:center;background:#10122e!important;overflow:hidden}.amg-arena canvas{image-rendering:pixelated;image-rendering:crisp-edges;display:block;background:#10122e}</style>');
function fit(){if(!A)return;const ar=$$('garena');if(!ar)return;const sc=Math.max(1,Math.floor(Math.min((ar.clientWidth-4)/W,(ar.clientHeight-4)/H)));A.cv.style.width=W*sc+'px';A.cv.style.height=H*sc+'px';A.sc=sc}
addEventListener('resize',fit);
const hud=(a,b)=>{const x=$$('g-a'),y=$$('g-b');if(x&&x.textContent!==String(a))x.textContent=a;if(y&&b!=null&&y.textContent!==String(b))y.textContent=b};
const SFX=(k,n)=>{try{sfx[k](n)}catch(e){}};

addEventListener('keydown',e=>{
 if(!A||A.over||typeof screen==='undefined'||screen!=='game')return;
 const m=$$('modal');if(m&&!m.hidden)return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Escape')return;
 keyHeld.add(e.key);
 let used=false;try{used=A.g.key&&A.g.key(e)}catch(err){console.warn('amg key',err)}
 if(used||e.key.length===1||/^(Arrow|Backspace|Tab)/.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}
},true);
addEventListener('keyup',e=>{keyHeld.delete(e.key)});addEventListener('blur',()=>keyHeld.clear());

function launch(def,opts){
 opts=opts||{};cleanup();keyHeld.clear();
 const w=clamp(+opts.world||worldOf(),1,12),spd=({easy:.75,medium:1,hard:1.35}[opts.speed])||1;
 launching=true;try{mountGame(def.name,def.sub,'Score',def.statB)}finally{launching=false}
 dirty=true;
 try{G={type:'amg',done:false,raf:0,xin:()=>{}}}catch(e){}
 try{if(DOC.activeElement&&DOC.activeElement.blur)DOC.activeElement.blur()}catch(e){}
 const ar=$$('garena');ar.className='garena amg-arena';ar.style.height='clamp(300px,calc(100vh - 150px),780px)';
 ar.innerHTML='<canvas id="amgc" width="'+W+'" height="'+H+'"></canvas>';
 const kb=$$('kbwrap');if(kb)kb.style.display='none';const tg=$$('trkG');if(tg)tg.style.display='none';const sw=$$('gsw');if(sw)sw.hidden=true;const hint=$$('ghint');if(hint)hint.innerHTML='';
 const cv=$$('amgc'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const run=A={def,opts,w,spd,cv,g,sc:1,score:0,right:0,wrong:0,streak:0,best:0,over:false,t:0,raf:0,keys:keyHeld};
 sprites();run.g2=def.make(run);fit();setTimeout(fit,60);
 run.g=run.g2;run.ctx=g;hud(0,'-');
 let last=performance.now();
 const loop=now=>{if(A!==run||run.over)return;
  if(typeof screen==='undefined'||screen!=='game'){cleanup();return}
  const dt=Math.min(.05,(now-last)/1000);last=now;run.t+=dt;
  try{run.g.update(dt);run.g.draw(run.ctx)}catch(err){console.error('amg',err);run.over=true;return}
  run.raf=requestAnimationFrame(loop)};
 run.raf=requestAnimationFrame(loop);
 return run}
function finish(label){
 const a=A;if(!a||a.over)return;a.over=true;cancelAnimationFrame(a.raf);
 const tot=a.right+a.wrong,acc=tot?Math.round(a.right/tot*100):0,score=a.score|0,id=a.def.id;
 let prev=0;try{prev=(X.scores?X.scores(STREAM,id):[]).reduce((m,e)=>Math.max(m,e&&e.score||0),0)}catch(e){}
 if(score>0){try{if(typeof X.addScore==='function')X.addScore(STREAM,id,{score,acc,at:Date.now()});
  else{S.streams=S.streams||{};const st=S.streams[STREAM]=S.streams[STREAM]||{};st.hi=st.hi||{};const l=st.hi[id]=st.hi[id]||[];l.push({score,acc,at:Date.now()});l.sort((p,q)=>q.score-p.score);l.length=Math.min(l.length,10)}}catch(e){console.warn('amg score',e)}}
 const best=score>0&&score>prev,gems=Math.min(6,1+Math.floor(score/a.def.gdiv));
 try{S.gems+=gems;S.xp+=a.right;save()}catch(e){}SFX('win');
 const opts=a.opts,def=a.def;ACT.amgAgain=()=>{closeModal();launch(def,opts)};
 setTimeout(()=>{if(!A||A!==a)return;
  modal(`<h2>${tot?(def.endTitle||'Great job!'):'Nice try!'}</h2><div class="hero-mini">${typeof zookSVG==='function'?zookSVG():''}</div>${best?'<div class="banner gold">New best score!</div>':''}
 <div class="rstats"><div><b>${score}</b><span>Score</span></div><div><b>${a.right}</b><span>${label||'Right'}</span></div><div><b>${acc}%</b><span>Accuracy</span></div><div><b>+${gems}</b><span>Diamonds</span></div></div>
 <div class="rbtns"><button class="btn nextbtn" data-act="amgAgain">Play again</button><button class="btn alt" data-act="go" data-to="arcade">Arcade</button><button class="btn alt" data-act="go" data-to="home">Main Menu</button></div>`)},650)}

/* ---- math content ---- */
const OKQ=/^[0-9+\-−×÷=?_□().,/:<> ]+$/;
function mathPool(w,n,kinds){const tier=clamp(w-1,0,11),M=window.MATH,out=[],seen=new Set();
 (kinds||['rock','bridge']).forEach((k,i)=>{try{M.forRunner(tier,'0123456789',k,{count:n,seed:(rnd()*1e6|0)+i}).forEach(p=>{
  if(!p||p.aid||!p.q||!/^\d{1,4}$/.test(p.a)||!OKQ.test(String(p.q))||String(p.q).length>13)return;if(seen.has(p.q))return;seen.add(p.q);out.push(readable({q:String(p.q).replace(/[_□]/g,'?'),a:p.a}))})}catch(e){}});
 return shuf(out)}
/* a pattern with no words ("5 8 8 5 ?") gets commas and a small NEXT? label */
function readable(p){const m=/^(\d+(?:,? \d+){2,}),? ?\?$/.exec(p.q);
 if(m)return{q:m[1].split(/,? /).join(', ')+', ?',a:p.a,label:'NEXT?'};
 if(/^[\d, ]*\?[\d, ]*$/.test(p.q)&&/\d, /.test(p.q)&&/, \?|\?,/.test(p.q))p.label='MISSING?';return p}
const SUMTOP=[5,10,12,20,20,50,100,100,200,300,500,500];
function synth(w){const mx=SUMTOP[w-1]||20;let a=ri(1,mx),b=ri(1,mx);if(w>=7&&rnd()<.4){a=ri(2,12);b=ri(2,w>=10?15:12);return{q:a+' × '+b,a:String(a*b)}}
 if(rnd()<.5)return{q:a+' + '+b,a:String(a+b)};if(a<b)[a,b]=[b,a];return{q:a+' − '+b,a:String(a-b)}}
/* typed-number matching shared by Gopher and Beat: returns {hit:index|-1, wait:bool} */
function matchBuf(buf,labels){const L=labels.map(String);const ex=L.indexOf(buf);const longer=L.some(l=>l.length>buf.length&&l.startsWith(buf));
 return{hit:ex,wait:ex>=0&&longer,none:ex<0&&!longer}}
function distract(ans,n,w){const a=+ans,set=new Set([String(ans)]),out=[];const cand=[];
 [1,2,3].forEach(d=>{cand.push(a+d,a-d)});if(w>=4)cand.push(a+10,a-10);if(w>=2)cand.push(+String(ans).split('').reverse().join(''));cand.push(a*2,Math.floor(a/2)+1);
 shuf(cand).forEach(c=>{if(out.length>=n-1)return;const s=String(c);if(c<0||set.has(s)||c>9999)return;
  if([...set].some(x=>x.startsWith(s)||s.startsWith(x)))return;set.add(s);out.push(s)});
 for(let k=0;k<60&&out.length<n-1;k++){const c=String(Math.max(0,a+ri(-9,9)));if(set.has(c)||[...set].some(x=>x.startsWith(c)||c.startsWith(x)))continue;set.add(c);out.push(c)}
 return out}

/* ================= 1. BRICK TALLY ================= */
const BCOL=['#4a78c8','#3a9ab0','#8a6ad0','#d08a3a'];
/* grade-sized: W1 JK/SK to 5, W2-3 Gr1 to 20, W4 Gr2 'take away' bricks (total never below 0), W7 Gr5 small times bricks, W9+ (Gr7) the total may dip below 0 (integers) */
function brickCfg(w){return{vmax:[3,5,6,9,12,15,12,15,20,25,25,25][w-1],tmax:[5,9,12,20,30,45,48,60,80,99,99,99][w-1],terms:[2,2,2,3,3,3,3,3,3,4,4,4][w-1],sub:w>=4,mul:w>=7,mulmax:w>=10?4:3,lo:w>=9?-9:0,rows:w<=3?3:4,padw:w<=3?52:w<=6?44:38}}
function makeBrick(A){
 const cf=brickCfg(A.w),T=th(A.w),PY=186,PH=6,TOP=30;
 const s={round:0,rounds:5,bricks:[],pad:{x:W/2-cf.padw/2,w:cf.padw},ball:{x:0,y:0,vx:0,vy:0,stuck:true,st:0},total:0,target:0,fx:[],hold:0,msg:'',msgT:0,roundT:0,over:false,flash:0,prev:0,shake:0};
 const spd=()=>(92+s.round*6)*A.spd;
 function makeBricks(){s.bricks=[];const cols=8,rows=cf.rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){let kind='add',v=ri(1,cf.vmax);
   if(cf.sub&&rnd()<.2){kind='sub';v=ri(1,Math.max(1,Math.floor(cf.vmax*.6)))}else if(cf.mul&&rnd()<.12){kind='mul';v=ri(2,cf.mulmax)}
   s.bricks.push({x:16+c*36,y:34+r*14,w:34,h:12,kind,v,dead:false,col:BCOL[(r+c)%4],r})}
  genTarget()}
 const apply=(t,b)=>b.kind==='add'?t+b.v:b.kind==='sub'?t-b.v:t*b.v;
 function genTarget(){const alive=s.bricks.filter(b=>!b.dead);
  for(let tr=0;tr<300;tr++){const n=ri(2,cf.terms),picks=shuf(alive).slice(0,n);if(picks[0].kind!=='add')continue;let t=0,ok=true;
   for(const b of picks){if(b.kind==='sub'&&t-b.v<(cf.lo<0?cf.lo:1)){ok=false;break}if(b.kind==='mul'&&t<1){ok=false;break}t=apply(t,b)}
   if(ok&&t>=3&&t<=cf.tmax&&t!==s.prev){s.target=t;s.prev=t;return}}
  s.target=Math.min(cf.tmax,Math.max(3,alive.filter(b=>b.kind==='add').slice(0,2).reduce((a,b)=>a+b.v,0)))}
 function reach(t,alive,depth){if(t===s.target&&depth<3)return true;if(depth===0)return false;
  for(const b of alive){if(b.used)continue;if(b.kind==='sub'&&t-b.v<cf.lo)continue;const nt=apply(t,b);if(nt>s.target&&b.kind!=='sub')continue;b.used=true;const r=nt===s.target||reach(nt,alive,depth-1);b.used=false;if(r)return true}return false}
 function solvable(){const alive=s.bricks.filter(b=>!b.dead);alive.forEach(b=>b.used=false);if(alive.length>22)return true;return reach(s.total,alive,3)}
 function say(m){s.msg=m;s.msgT=1.1}
 function burst(x,y,c,n){for(let i=0;i<(n||8);i++)s.fx.push({x,y,vx:(rnd()-.5)*90,vy:-rnd()*70-10,t:.6,c})}
 function resetTally(why){s.total=0;s.bricks.forEach(b=>b.dead=false);say('0');burst(W/2,14,'#e8e0f8',10);SFX('bad')}
 function stick(){s.ball.stuck=true;s.ball.st=0}
 function launchBall(){if(!s.ball.stuck||s.hold>0)return;const b=s.ball,sp=spd(),a=(rnd()-.5)*.9;b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp;b.stuck=false;SFX('click')}
 function onBrick(b){if(b.kind==='sub'&&s.total-b.v<cf.lo){SFX('click');return}   /* a take-away that would go below the floor just bounces: the brick stays */
  b.dead=true;burst(b.x+17,b.y+6,b.col,8);
  const before=s.total;s.total=apply(s.total,b);
  if(s.total===s.target){A.right++;A.score+=10;s.flash=1;SFX('ok',3);roundClear();return}
  if(s.total>s.target||s.total<cf.lo){A.wrong++;A.streak=0;resetTally();return}
  A.right++;A.streak++;A.score+=5;SFX('ok',A.streak%12);
  if(s.bricks.filter(x=>!x.dead).length<14&&!solvable()){s.total=0;s.bricks.forEach(x=>x.dead=false);say('0')}}
 function roundClear(){const secs=s.roundT;const bonus=Math.max(0,Math.round((70-secs)*2));A.score+=100+bonus;s.hold=1.5;say('★');s.won=true;SFX('lvl');
  for(let i=0;i<24;i++)s.fx.push({x:W/2,y:20,vx:(rnd()-.5)*160,vy:-rnd()*90,t:1,c:pick([GOLD,CREAM,'#f08ac8','#7ad0f0'])});stick()}
 function nextRound(){s.round++;s.won=false;if(s.round>=s.rounds){finish('Bricks');s.over=true;return}s.total=0;s.roundT=0;makeBricks();stick()}
 function hitBrick(b){return s.bricks.find(k=>!k.dead&&b.x+4>k.x&&b.x<k.x+k.w&&b.y+4>k.y&&b.y<k.y+k.h)}
 function move(dt){const b=s.ball,p=s.pad;
  let nx=b.x+b.vx*dt;if(nx<2){nx=2;b.vx=Math.abs(b.vx)}if(nx>W-6){nx=W-6;b.vx=-Math.abs(b.vx)}
  const ox=b.x;b.x=nx;let k=hitBrick(b);if(k){b.x=ox;b.vx=-b.vx;onBrick(k);return}
  let ny=b.y+b.vy*dt;if(ny<TOP){ny=TOP;b.vy=Math.abs(b.vy)}
  const oy=b.y;b.y=ny;k=hitBrick(b);if(k){b.y=oy;b.vy=-b.vy;onBrick(k);return}
  if(b.vy>0&&b.y+4>=PY&&b.y<=PY+PH&&b.x+4>=p.x-1&&b.x<=p.x+p.w+1){b.y=PY-4;const rel=clamp(((b.x+2)-(p.x+p.w/2))/(p.w/2),-1,1),sp=spd();b.vx=rel*sp*.85;b.vy=-Math.max(sp*.55,Math.sqrt(Math.max(0,sp*sp-b.vx*b.vx)));SFX('click')}
  if(b.y>H+2)stick()}
 makeBricks();
 return{s,
  update(dt){if(s.over)return;
   const dir=(keyHeld.has('ArrowRight')?1:0)-(keyHeld.has('ArrowLeft')?1:0);s.pad.x=clamp(s.pad.x+dir*190*dt,0,W-s.pad.w);
   s.msgT=Math.max(0,s.msgT-dt);s.flash=Math.max(0,s.flash-dt*2);
   s.fx.forEach(f=>{f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=180*dt});s.fx=s.fx.filter(f=>f.t>0);
   if(s.hold>0){s.hold-=dt;if(s.hold<=0){s.hold=0;nextRound()}return}   /* hold must be exactly 0 afterwards (a tiny negative value froze the ball in every round after the first) */
   s.roundT+=dt;const b=s.ball;
   if(b.stuck){b.x=s.pad.x+s.pad.w/2-2;b.y=PY-4;b.st+=dt;if(b.st>4)launchBall()}
   else{const sp=Math.hypot(b.vx,b.vy),n=Math.max(1,Math.ceil(sp*dt/2));for(let i=0;i<n&&!s.hold;i++)move(dt/n);
    const k=spd()/(Math.hypot(b.vx,b.vy)||1);b.vx*=k;b.vy*=k;if(Math.abs(b.vy)<spd()*.3)b.vy=(b.vy<0?-1:1)*spd()*.3}
   hud(A.score,s.round+1+'/'+s.rounds)},
  key(e){if(e.key===' '){launchBall();return true}return e.key.startsWith('Arrow')},
  draw(g){const t=A.t;sky(g,A.w,0,H);
   /* stage floor glow */for(let y=170;y<H;y+=4)R(g,0,y,W,2,'rgba(0,0,0,.12)');
   /* HUD band */R(g,0,0,W,28,'#1c1638');R(g,0,28,W,2,'#4a3a74');
   /* goal box */R(g,6,3,74,22,INK);R(g,7,4,72,20,'#3a2c66');txt(g,'GOAL',10,6,{f:3,c:'#b9adeb'});
   txt(g,s.target,76,9,{s:2,a:'r',c:GOLD,sh:true});
   /* sum box */const sx=W-80;R(g,sx,3,74,22,INK);R(g,sx+1,4,72,20,s.flash>0?'#4a7a3a':'#3a2c66');txt(g,'SUM',sx+4,6,{f:3,c:'#b9adeb'});
   txt(g,s.total,sx+68,9,{s:2,a:'r',c:s.total>0?CREAM:'#7a6fb0',sh:true});
   /* progress bar */const pw=118,px=W/2-pw/2;R(g,px-1,8,pw+2,12,INK);R(g,px,9,pw,10,'#2a2450');const fw=clamp(Math.round(pw*s.total/s.target),0,pw);R(g,px,9,fw,10,s.flash>0?'#9ae068':'#f0c860');R(g,px,9,fw,2,'#fff6e0');
   for(let i=1;i<s.target&&s.target<=20;i++)R(g,px+Math.round(pw*i/s.target),9,1,10,'rgba(42,29,62,.7)');
   /* bricks */const need=s.target-s.total;
   s.bricks.forEach(b=>{if(b.dead)return;let col=b.kind==='sub'?'#c8502e':b.kind==='mul'?'#58a848':b.col,dim=false;
    {const nt=b.kind==='add'?s.total+b.v:b.kind==='sub'?s.total-b.v:s.total*b.v;if(nt>s.target||nt<cf.lo)dim=true}
    R(g,b.x,b.y,b.w,b.h,INK);R(g,b.x+1,b.y+1,b.w-2,b.h-2,dim?mix(col,'#2a2450',.55):col);R(g,b.x+1,b.y+1,b.w-2,2,dim?'rgba(255,255,255,.12)':'rgba(255,255,255,.35)');R(g,b.x+1,b.y+b.h-3,b.w-2,2,'rgba(0,0,0,.28)');
    const tc=dim?'#c8c0e0':CREAM;
    if(b.kind==='sub'&&cf.lo>=0){const ns=String(b.v),nw=tw(ns,{}),x0=b.x+Math.round((b.w-(15+3+nw))/2);txt(g,'TAKE',x0,b.y+4,{f:3,c:tc});txt(g,ns,x0+18,b.y+3,{c:tc,sh:'rgba(0,0,0,.45)'})}   /* 'take away' bricks read TAKE 3, not a negative number, before integers (W9) */
    else{const s2=(b.kind==='sub'?'-':b.kind==='mul'?'×':'')+b.v;txt(g,s2,b.x+17,b.y+3,{a:'c',c:tc,sh:'rgba(0,0,0,.45)'})}});
   /* big flash numbers */
   if(s.msgT>0&&s.msg){const m=s.msg;txt(g,m,W/2,98,{s:6,a:'c',c:m==='★'?GOLD:'#e8e0f8',sh:true})}
   /* particles */s.fx.forEach(f=>R(g,f.x,f.y,2,2,f.c));
   /* paddle */const p=s.pad;R(g,p.x,PY,p.w,PH,INK);R(g,p.x+1,PY+1,p.w-2,PH-2,'#8f7fd6');R(g,p.x+1,PY+1,p.w-2,1,'#d8d0f8');R(g,p.x+1,PY+PH-2,p.w-2,1,'#4e3d86');R(g,p.x+1,PY+1,3,PH-2,GOLD);R(g,p.x+p.w-4,PY+1,3,PH-2,GOLD);
   /* ball */const b=s.ball;R(g,b.x-1,b.y-1,6,6,INK);R(g,b.x,b.y,4,4,CREAM);P(g,b.x,b.y,'#ffffff');R(g,b.x+3,b.y+3,1,1,GOLD);
   if(b.stuck&&s.hold<=0){const bl=Math.floor(t*2.5)%2;if(bl){R(g,W/2-30,160,60,12,INK);R(g,W/2-29,161,58,10,'#3a2c66');txt(g,'SPACE',W/2,164,{f:3,s:1,a:'c',c:GOLD});}
    txt(g,'<',s.pad.x-8,PY-1,{c:bl?GOLD:CREAM});txt(g,'>',s.pad.x+s.pad.w+3,PY-1,{c:bl?GOLD:CREAM})}}}}

/* ================= 2. LILY HOP ================= */
function banner(g,pr){const lab=pr.label;
 if(pr.dots){txt(g,lab,W/2,2,{f:3,a:'c',c:GOLD});const n=pr.dots,x0=Math.round(W/2-(n*9-4)/2);for(let i=0;i<n;i++){R(g,x0+i*9,11,6,6,INK);R(g,x0+i*9+1,12,4,4,CREAM)}txt(g,'= ?',W/2+n*5+16,10,{s:1,c:GOLD,sh:true});return}
 if(pr.parts){const sc=2,gap=10,ws=pr.parts.map(t=>tw(t.t,{s:sc,f:t.f}));const tot=ws.reduce((a,b)=>a+b,0)+gap*(pr.parts.length-1);let x=Math.round(W/2-tot/2);
  if(lab)txt(g,lab,W/2,2,{f:3,a:'c',c:GOLD});pr.parts.forEach((t,i)=>{txt(g,t.t,x,lab?9:6,{s:sc,f:t.f,c:t.f?'#b9adeb':CREAM,sh:true});x+=ws[i]+gap});return}
 const q=pr.q.indexOf('?')<0?pr.q+' = ?':pr.q;let sc=2;if(tw(q,{s:2})>W-90)sc=1;
 if(lab){txt(g,lab,W/2,2,{f:3,a:'c',c:GOLD});txt(g,q,W/2,sc===2?9:12,{s:sc,a:'c',c:CREAM,sh:true})}
 else txt(g,q,W/2,sc===2?6:9,{s:sc,a:'c',c:CREAM,sh:true})}
function lilyCfg(w){return{pads:w<=3?3:4}}
/* clear prompts for W1-3 (JK/SK + Grade 1): dots to count, a + b, next: 5, 6, 7, _ and Bigger. {q,a,label?,dots?,parts?} */
let lilyLast='';
function lilyEasy(w){const kinds=w<=1?['dots','next','big','add']:['add','sub','next','big','add'];let p=null;
 for(let tr=0;tr<12;tr++){const k=pick(kinds);let q=null;
  if(k==='dots'){const n=ri(1,w<=1?5:9);q={q:'dots'+n,a:String(n),label:'HOW MANY?',dots:n}}
  else if(k==='add'){const top=w<=1?5:w===2?10:20,a=ri(1,top-1),b=ri(1,top-a);q={q:a+' + '+b,a:String(a+b)}}
  else if(k==='sub'){const top=w===2?10:20,a=ri(2,top),b=ri(1,a-1);q={q:a+' - '+b,a:String(a-b)}}
  else if(k==='next'){const st=w<=1?1:pick([1,1,2,5,10]),n=3,a0=w<=1?ri(1,6):st===10?ri(0,5)*10:st===5?ri(0,4)*5:ri(0,w===2?10:15);
   q={q:[0,1,2].map(i=>a0+st*i).join(', ')+', ?',a:String(a0+st*3),label:'NEXT?'}}
  else{const hi=w<=1?10:w===2?20:50,x=ri(0,hi);let y=ri(0,hi);while(y===x)y=ri(0,hi);q={q:x+' or '+y,a:String(Math.max(x,y)),label:'BIGGER?',parts:[{t:String(x)},{t:'OR',f:3},{t:String(y)}]}}
  if(q&&q.q!==lilyLast&&q.a!=='0'){p=q;break}}
 if(!p)p={q:'1 + 1',a:'2'};lilyLast=p.q;return p}
/* pad labels: the answer plus plausible distractors, never equal to it, never a prefix of each other, always exactly n labels */
function lilyLabels(ans,n,w){const labs=[String(ans)].concat(distract(ans,n,w)).slice(0,n),a=+ans;
 const clash=c=>labs.some(x=>x===c||x.startsWith(c)||c.startsWith(x));
 for(let k=1;labs.length<n&&k<400;k++)[a+k,a-k].forEach(v=>{if(labs.length<n&&v>=0&&v<=9999&&!clash(String(v)))labs.push(String(v))});
 return labs}
function makeLily(A){
 const cf=lilyCfg(A.w),ROWS=4,L=380,PW=27;
 const rowY=r=>r===0?184:r===ROWS+1?42:152-(r-1)*30;
 const s={cross:0,crosses:3,rows:[],probs:[],pool:[],frog:{x:160,y:184,row:0,pad:null,st:'sit',t:0},aim:null,buf:'',bufT:0,wrongHere:0,fx:[],cheer:0,done:false,sparkle:0};
 function nextProb(){if(A.w<=3)return lilyEasy(A.w);if(s.pool.length<4)s.pool=s.pool.concat(mathPool(A.w,40));if(s.pool.length<4)s.pool=s.pool.concat(Array.from({length:12},()=>synth(A.w)));return s.pool.shift()}
 function newCrossing(){s.rows=[];s.probs=[];
  for(let r=1;r<=ROWS;r++){const p=nextProb(),labs=lilyLabels(p.a,cf.pads,A.w);
   const order=shuf(labs),sp=L/cf.pads,dir=r%2?1:-1,v=(15+r*3+ri(0,5))*A.spd*dir;
   /* the answer pad starts well inside the screen, and update() bounces the row before it can leave */
   const ai=order.indexOf(p.a),ax=ri(60,W-60),off=(((ax+PW-ai*sp)%L)+L)%L;
   s.probs.push(p);s.rows.push({v,pads:order.map((lab,i)=>({x:((off+i*sp)%L)-PW,lab,ok:lab===p.a,wob:0,sink:0,flower:rnd()<.35,used:false})),r})}
  const f=s.frog;f.x=160;f.y=rowY(0);f.row=0;f.pad=null;f.st='sit';s.wrongHere=0;s.buf='';pickAim()}
 const vis=p=>p.x>14&&p.x<W-14;
 const rowPads=r=>(s.rows[r-1]?s.rows[r-1].pads:[]);
 function pickAim(){const f=s.frog,nr=f.row+1;if(nr>ROWS){s.aim=null;return}const ps=rowPads(nr).filter(vis);if(!ps.length){s.aim=rowPads(nr)[0];return}
  s.aim=ps.reduce((a,b)=>Math.abs(a.x-f.x)<Math.abs(b.x-f.x)?a:b)}
 function neigh(dir){const f=s.frog,nr=f.row+1;if(nr>ROWS)return;const ps=rowPads(nr).filter(vis).sort((a,b)=>a.x-b.x);if(!ps.length)return;let i=ps.indexOf(s.aim);if(i<0){pickAim();return}
  i=clamp(i+dir,0,ps.length-1);s.aim=ps[i];SFX('click')}
 function say(x,y,t,c){s.fx.push({x,y,t:1,txt:t,c:c||CREAM})}
 function hop(pad){const f=s.frog;if(f.st!=='sit'||s.cheer>0)return;
  const nr=f.row+1;if(nr>ROWS+1)return;
  f.from={x:f.x,y:f.y};f.origin={x:f.x,y:f.y,row:f.row,pad:f.pad};f.to=pad||null;f.toRow=nr;f.st='hop';f.t=0;f.dur=.27;SFX('click');s.buf=''}
 function tgt(){const f=s.frog;if(f.toRow>ROWS)return{x:f.from.x,y:rowY(ROWS+1)};return{x:f.to.x,y:rowY(f.toRow)}}
 function land(){const f=s.frog;
  if(f.toRow>ROWS){f.row=ROWS+1;f.y=rowY(ROWS+1);f.st='sit';f.pad=null;s.cheer=1.7;A.score+=30;SFX('lvl');for(let i=0;i<20;i++)s.fx.push({x:f.x,y:44,vx:(rnd()-.5)*120,vy:-rnd()*70,t:1,spark:1,c:pick([GOLD,CREAM,'#f08ac8','#7ad0f0'])});return}
  const p=f.to;f.x=p.x;f.y=rowY(f.toRow);
  if(p.ok){f.row=f.toRow;f.pad=p;f.st='sit';A.right++;A.streak++;A.score+=10+Math.min(A.streak,5)*2;s.wrongHere=0;SFX('ok',A.streak%12);say(f.x,f.y-22,'+'+(10+Math.min(A.streak,5)*2),GOLD);pickAim()}
  else{f.st='bad';f.t=0;p.wob=.7;p.sink=1;f.badPad=p;A.wrong++;A.streak=0;s.wrongHere++;SFX('bad')}}
 function typed(){const f=s.frog;if(f.st!=='sit'||s.cheer>0||f.row+1>ROWS)return;const ps=rowPads(f.row+1).filter(vis),m=matchBuf(s.buf,ps.map(p=>p.lab));
  if(m.hit>=0&&!m.wait){s.aim=ps[m.hit];hop(ps[m.hit])}else if(m.none){s.buf=''}else{s.bufT=.8}}
 newCrossing();
 return{s,
  update(dt){if(s.done)return;const f=s.frog;
   s.rows.forEach((row,i)=>{const r=i+1;const frozen=(f.row===r&&f.st==='sit'&&f.pad)||(f.st==='bad'&&f.toRow===r);
    row.pads.forEach(p=>{if(!frozen){p.x+=row.v*dt;if(row.v>0&&p.x>W+PW+8)p.x-=L;if(row.v<0&&p.x<-PW-8)p.x+=L}p.wob=Math.max(0,p.wob-dt);p.sink=Math.max(0,p.sink-dt*1.4)});
    const ap=row.pads.find(p=>p.ok);if(ap){if(row.v>0&&ap.x>W-40)row.v=-Math.abs(row.v);else if(row.v<0&&ap.x<40)row.v=Math.abs(row.v)}});   /* the answer pad never leaves the screen */
   if(f.st==='sit'&&f.pad)f.x=f.pad.x;
   if(s.aim&&!vis(s.aim)&&f.st==='sit')pickAim();
   if(s.bufT>0){s.bufT-=dt;if(s.bufT<=0){const f2=s.frog;const ps=rowPads(f2.row+1).filter(vis),m=matchBuf(s.buf,ps.map(p=>p.lab));if(m.hit>=0){s.aim=ps[m.hit];hop(ps[m.hit])}s.buf=''}}
   if(f.st==='hop'){f.t+=dt;const p=Math.min(1,f.t/f.dur),T=tgt();f.x=f.from.x+(T.x-f.from.x)*p;f.y=f.from.y+(T.y-f.from.y)*p;if(p>=1)land()}
   else if(f.st==='bad'){f.t+=dt;f.x=f.to.x;if(f.t>.55){f.st='back';f.t=0;f.from={x:f.x,y:f.y};f.dur=.27}}
   else if(f.st==='back'){f.t+=dt;const p=Math.min(1,f.t/f.dur),o=f.origin;f.x=f.from.x+(o.x-f.from.x)*p;f.y=f.from.y+(o.y-f.from.y)*p;if(p>=1){f.st='sit';f.row=o.row;f.pad=o.pad;f.y=o.y;f.x=o.pad?o.pad.x:o.x;pickAim()}}
   if(s.cheer>0){s.cheer-=dt;if(s.cheer<=0){s.cross++;if(s.cross>=s.crosses){s.done=true;finish('Hops');return}newCrossing()}}
   s.fx.forEach(q=>{q.t-=dt*(q.txt?1:1.4);if(q.vx!=null){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=150*dt}else q.y-=12*dt});s.fx=s.fx.filter(q=>q.t>0);
   hud(A.score,(s.cross+1)+'/'+s.crosses)},
  key(e){const f=s.frog,k=e.key;
   if(/^[0-9]$/.test(k)){if(f.st==='sit'&&s.cheer<=0){s.buf+=k;if(s.buf.length>4)s.buf=k;typed()}return true}
   if(k==='Backspace'){s.buf='';return true}
   if(k==='ArrowLeft'){neigh(-1);return true}if(k==='ArrowRight'){neigh(1);return true}
   if(k==='ArrowUp'||k===' '){if(f.row+1>ROWS)hop(null);else if(s.aim)hop(s.aim);return true}
   return k.startsWith('Arrow')},
  draw(g){const t=A.t,T=th(A.w),f=s.frog,SPR=sprites();
   const wat1=mix('#3a78b8',T[1],.15),wat2=mix('#2e62a0',T[0],.12);
   for(let y=0;y<H;y+=2)R(g,0,y,W,2,y%8<4?wat1:wat2);
   for(let k=0;k<26;k++){const x=(k*47+Math.floor(t*10*(k%3?1:-1)))%(W+20),y=60+(k*29)%100;R(g,((x%W)+W)%W,y,6,1,'rgba(255,255,255,.16)')}
   /* banks */
   const bank=(y0,y1,col,dark)=>{R(g,0,y0,W,y1-y0,col);R(g,0,y1-2,W,2,dark);for(let x=0;x<W;x+=7)P(g,x+((y0*3+x)%5),y0+2+(x%6),dark)};
   bank(166,H,T[2],mix(T[2],'#000000',.3));bank(28,52,T[2],mix(T[2],'#000000',.3));
   for(let x=10;x<W;x+=34){R(g,x,176+(x%9),2,2,'#fff6e0');R(g,x+14,186+(x%5),2,2,'#f0c860');R(g,x+5,34+(x%7),2,2,'#f8a8c0')}
   /* far bank friend and flag */
   if(SPR.k1)blit(g,SPR.k1,W/2-SPR.k1.width/2,50-SPR.k1.height+(s.cheer>0?-rd(Math.abs(Math.sin(t*10))*5):0));
   R(g,W-40,18,2,30,'#5a3a20');R(g,W-38,18,14,9,RED);R(g,W-38,18,14,2,'#e8784a');
   /* pads */
   s.rows.forEach((row,i)=>{const r=i+1,cur=r===f.row+1&&f.row<ROWS;row.pads.forEach(p=>{const y=rowY(r)+(p.sink>0?Math.round(p.sink*2.5):0)+(p.wob>0?Math.round(Math.sin(t*38)*1):0);
    const bad=p.wob>0;pad(g,p.x,y,{rx:PW,ry:9,flower:p.flower,col:bad?'#a05848':null,dark:bad?'#5a2a2a':null,lite:bad?'#c88070':null,water:i%2?wat1:wat2});
    if(cur&&vis(p)){const lw=tw(p.lab,{s:2}),sc=p.lab.length>3?1:2;R(g,p.x-Math.floor(tw(p.lab,{s:sc})/2)-2,y-6-(sc===1?-2:0),tw(p.lab,{s:sc})+4,sc===2?15:11,'rgba(255,246,224,.9)');txt(g,p.lab,p.x,y-4,{s:sc,a:'c',c:bad?RED:INK});
     if(s.wrongHere>=2&&p.ok&&Math.floor(t*4)%2)ring(g,p.x,y,PW+3,12,GOLD)}
    else if(vis(p)&&r>f.row+1)txt(g,'?',p.x,y-3,{a:'c',c:'rgba(30,60,40,.45)'})})});
   /* aim ring + arrow */
   if(s.aim&&f.st==='sit'&&s.cheer<=0){const ay=rowY(f.row+1);ring(g,s.aim.x,ay,PW+2,11,Math.floor(t*3)%2?GOLD:CREAM);const bob=Math.floor(t*4)%2;
    R(g,s.aim.x-3,ay-23-bob,7,2,GOLD);R(g,s.aim.x-2,ay-21-bob,5,2,GOLD);R(g,s.aim.x-1,ay-19-bob,3,2,GOLD)}
   if(f.row+1>ROWS&&f.st==='sit'&&s.cheer<=0){const bob=Math.floor(t*4)%2;R(g,f.x-3,f.y-28-bob,7,2,GOLD);R(g,f.x-2,f.y-26-bob,5,2,GOLD);R(g,f.x-1,f.y-24-bob,3,2,GOLD)}
   /* frog */
   let fy=f.y,spr=SPR.frogA,fl=false;
   if(f.st==='hop'||f.st==='back'){const p=Math.min(1,f.t/f.dur);fy-=rd(Math.sin(p*Math.PI)*16);spr=SPR.frogB}
   if(f.st==='bad')fy+=rd(Math.abs(Math.sin(f.t*20))*2);
   if(f.st==='sit'&&s.cheer>0)fy-=rd(Math.abs(Math.sin(t*12))*5);
   ELL(g,f.x,f.y+2,8,3,'rgba(0,20,30,.35)');blit(g,spr,f.x-7,fy-spr.height+3);
   if(f.st==='bad'){[-8,8].forEach((d,i)=>{R(g,f.x+d,fy-18-Math.floor((f.t*20+i*3)%6),2,2,'#7ad0f0')});txt(g,'X',f.x,fy-26,{a:'c',c:RED,sh:true,s:1})}
   /* effects */
   s.fx.forEach(q=>{if(q.txt)txt(g,q.txt,q.x,q.y,{a:'c',c:q.c,sh:true,f:5});else R(g,q.x,q.y,2,2,q.c)});
   /* problem banner */
   R(g,0,0,W,26,'#1c1638');R(g,0,26,W,2,'#4a3a74');
   const f2=s.frog,pr=s.probs[Math.min(ROWS,f2.row+1)-1];
   if(f2.row>=ROWS&&s.cheer<=0&&pr){txt(g,'>>>',W/2,8,{s:2,a:'c',c:GOLD})}
   else if(pr&&s.cheer<=0){banner(g,pr)}
   else if(s.cheer>0)txt(g,'★ ★ ★',W/2,6,{s:2,a:'c',c:GOLD});
   /* progress frogs: rows done */
   for(let i=0;i<ROWS;i++){const done=i<Math.min(ROWS,f2.row);R(g,8+i*12,8,9,9,INK);R(g,9+i*12,9,7,7,done?GRN:'#3a2c66')}
   if(s.buf){const w=tw(s.buf,{s:2})+10;R(g,W-w-8,5,w,17,INK);R(g,W-w-7,6,w-2,15,'#3a2c66');txt(g,s.buf,W-w-2,10,{s:2,c:GOLD})}}}}

/* ================= 3. GOPHER COUNT ================= */
function gopherCfg(w){return{rows:w<=3?2:3,maxUp:[2,2,3,3,3,4,4,4,4,4,4,4][w-1],life:[5,4.4,4,3.6,3.3,3.1,2.9,2.7,2.5,2.4,2.3,2.2][w-1],top:[5,9,10,15,20,30,50,81,100,150,200,200][w-1],time:60}}
function makeGopher(A){
 const cf=gopherCfg(A.w),baseT=({.75:75,1:60,1.35:50}[A.spd])||60;
 const HX=[64,160,256],HY=cf.rows===2?[104,160]:[86,126,166];
 const s={time:baseT,t:0,holes:[],gophers:[],buf:'',bufT:0,prompt:null,cursor:-1,fx:[],spawnT:.5,over:false,punch:0};
 HY.forEach((y,r)=>HX.forEach((x,c)=>s.holes.push({x,y,idx:r*3+c,busy:false})));
 const KINDS={1:['find'],2:['find','find','sum'],3:['find','sum','even'],4:['sum','even','odd','more'],5:['sum','even','odd','more','less'],6:['sum','diff','mult','more','less'],7:['prod','diff','mult','sum','even','odd'],8:['prod','diff','mult','even','odd','more'],9:['prod','diff','mult','q','q'],10:['prod','diff','mult','q','q','q'],11:['prod','diff','mult','q'],12:['prod','diff','mult','q']};
 let lastKind='';
 function range(a,b){const o=[];for(let i=a;i<=b;i++)o.push(i);return o}
 function newPrompt(){const top=cf.top,ks=KINDS[A.w]||['find'];let k=pick(ks),tries=0;while(k===lastKind&&ks.length>1&&tries++<8)k=pick(ks);lastKind=k;
  const all=range(1,top);let p={kind:k,need:1,hits:0};
  if(k==='find'){const n=ri(1,Math.min(top,A.w<=1?5:9));p.cands=[n];p.test=x=>x===n;p.draw=(g,cx)=>{txt(g,'FIND',cx-22,6,{f:3,s:2,a:'c',c:'#b9adeb'});txt(g,n,cx+26,3,{s:4,a:'c',c:GOLD,sh:true})};p.near=[n];}
  else if(k==='sum'){const mx=Math.max(3,Math.min(cf.top,A.w<=3?9:A.w<=5?19:A.w<=6?30:50));const a=ri(1,mx-1),b=ri(1,mx-a);const n=a+b;p.cands=[n];p.test=x=>x===n;p.q=a+' + '+b;p.near=[n]}
  else if(k==='diff'){const mx=Math.max(5,Math.min(cf.top,A.w<=6?20:A.w<=8?50:99)),a=ri(4,mx),b=ri(1,a-1),n=a-b;p.cands=[n];p.test=x=>x===n;p.q=a+' - '+b;p.near=[n]}
  else if(k==='prod'){const m=A.w>=10?12:A.w>=8?10:6,a=ri(2,m),b=ri(2,m),n=a*b;p.cands=[n];p.test=x=>x===n;p.q=a+' × '+b;p.near=[n]}
  else if(k==='q'){const q=(mathPool(A.w,24).filter(x=>x.a.length<=3&&+x.a>0&&+x.a<=999)[0])||synth(A.w);const n=+q.a;p.cands=[n];p.test=x=>x===n;p.q=q.q.indexOf('?')<0?q.q+' = ?':q.q;p.near=[n]}
  else if(k==='even'||k==='odd'){const par=k==='even'?0:1;p.cands=all.filter(x=>x%2===par&&x>=1);p.test=x=>x%2===par;p.need=3;p.draw=(g,cx)=>{txt(g,k.toUpperCase(),cx,4,{f:3,s:4,a:'c',c:GOLD,sh:true});txt(g,k==='even'?'2 4 6':'1 3 5',cx+68,8,{c:'#b9adeb'})}}
  else if(k==='more'||k==='less'){const n=ri(Math.max(2,Math.floor(top*.3)),Math.max(3,Math.floor(top*.7)));const gt=k==='more';p.cands=all.filter(x=>gt?x>n:x<n);p.test=x=>gt?x>n:x<n;p.need=3;p.draw=(g,cx)=>{txt(g,gt?'>':'<',cx-24,5,{s:3,a:'c',c:CREAM});txt(g,n,cx+6,3,{s:4,a:'c',c:GOLD,sh:true});txt(g,gt?'MORE':'LESS',cx+54,8,{f:3,c:'#b9adeb'})}}
  else if(k==='mult'){const m=pick(A.w<=6?[2,3,4,5]:[3,4,6,7,8,9]);p.cands=all.filter(x=>x%m===0&&x>=m);p.test=x=>x%m===0&&x>0;p.need=3;p.draw=(g,cx)=>{txt(g,'×',cx-30,5,{s:3,a:'c',c:CREAM});txt(g,m,cx,3,{s:4,a:'c',c:GOLD,sh:true});txt(g,'? ? ?',cx+52,8,{c:'#b9adeb'})}}
  if(p.q&&!p.draw){const sc=tw(p.q,{s:3})>W-130?2:3;p.draw=(g,cx)=>txt(g,p.q,cx,sc===3?4:7,{s:sc,a:'c',c:GOLD,sh:true})}
  if(!p.cands||!p.cands.length)p.cands=[1];if(!p.test)p.test=x=>x===p.cands[0];
  s.prompt=p}
 const live=()=>s.gophers.filter(g=>g.st==='rise'||g.st==='up');
 function values(){return s.gophers.filter(g=>g.st!=='gone').map(g=>g.num)}
 function spawn(){const free=s.holes.filter(h=>!h.busy);if(!free.length)return;const h=pick(free),p=s.prompt,used=new Set(values());
  const needC=!live().some(g=>p.test(g.num)&&!g.dead);let num=null;
  const pickOk=()=>{const c=shuf(p.cands.filter(x=>!used.has(x)));return c.length?c[0]:null};
  const pickBad=()=>{const near=p.near&&p.near.length&&p.kind!=='find'?distract(p.near[0],8,A.w).map(Number):[];const base=near.length&&rnd()<.7?near:range(1,cf.top).filter(x=>!p.test(x));
   const c=shuf(base.filter(x=>!used.has(x)&&!p.test(x)&&x>=0));return c.length?c[0]:null};
  if(needC||rnd()<.3)num=pickOk();if(num==null)num=pickBad();if(num==null)num=pickOk();if(num==null)return;
  /* typed-number ambiguity is fine (matchBuf waits), but never two gophers with the same number */
  h.busy=true;const useDots=A.w<=3&&num<=10&&rnd()<(A.w<=1?.75:.5);
  s.gophers.push({hole:h,num,dots:useDots,st:'rise',t:0,life:cf.life/A.spd*(.85+rnd()*.3),rise:0,good:false,bad:false})}
 function say(x,y,t,c){s.fx.push({x,y,t:1,txt:t,c})}
 function bonk(g){if(!g||!(g.st==='up'||g.st==='rise'))return;const ok=s.prompt.test(g.num);g.st='bonk';g.t=0;g.good=ok;g.bad=!ok;s.punch=.35;
  const cx=g.hole.x,cy=g.hole.y-30;
  if(ok){A.right++;A.streak++;A.score+=10+Math.min(A.streak,6)*2;SFX('ok',A.streak%12);say(cx,cy-12,'+'+(10+Math.min(A.streak,6)*2),GOLD);s.prompt.hits++;
   if(s.prompt.hits>=s.prompt.need){s.pnext=.55}}
  else{A.wrong++;A.streak=0;s.time=Math.max(0,s.time-2.5);SFX('bad');say(cx,cy-12,'-2',RED)}}
 function whiff(){A.wrong++;A.streak=0;SFX('bad');s.nope=.4}
 function commit(m){const lv=live();const g=lv.find(x=>String(x.num)===s.buf);s.buf='';if(g)bonk(g);else whiff()}
 newPrompt();
 return{s,
  update(dt){if(s.over)return;s.t+=dt;s.time-=dt;s.punch=Math.max(0,s.punch-dt);s.nope=Math.max(0,(s.nope||0)-dt);
   if(s.time<=0){s.over=true;finish('Gophers');return}
   if(s.pnext>0){s.pnext-=dt;if(s.pnext<=0){s.pnext=0;newPrompt()}}
   if(s.bufT>0){s.bufT-=dt;if(s.bufT<=0)commit()}
   if(s.bufClr>0){s.bufClr-=dt;if(s.bufClr<=0)s.buf=''}
   s.spawnT-=dt;if(s.spawnT<=0&&live().length<cf.maxUp){spawn();s.spawnT=(.55+rnd()*.6)/Math.sqrt(A.spd)}
   s.gophers.forEach(g=>{g.t+=dt;
    if(g.st==='rise'){g.rise=Math.min(1,g.t/.22);if(g.t>=.22){g.st='up';g.t=0;g.rise=1}}
    else if(g.st==='up'){if(g.t>g.life){g.st='sink';g.t=0}}
    else if(g.st==='sink'){g.rise=Math.max(0,1-g.t/.22);if(g.t>=.22){g.st='gone';g.hole.busy=false}}
    else if(g.st==='bonk'){if(g.t>.5){g.st='sink';g.t=0;g.rise=1}}});
   s.gophers=s.gophers.filter(g=>g.st!=='gone');
   s.fx.forEach(q=>{q.t-=dt;q.y-=14*dt});s.fx=s.fx.filter(q=>q.t>0);
   hud(A.score,Math.ceil(s.time))},
  key(e){const k=e.key;
   if(/^[0-9]$/.test(k)){s.buf+=k;if(s.buf.length>3)s.buf=k;const lv=live(),m=matchBuf(s.buf,lv.map(g=>g.num));
    if(m.hit>=0&&!m.wait){const g=lv[m.hit];s.buf='';bonk(g)}else if(m.none){s.buf='';whiff()}else if(m.hit>=0&&m.wait)s.bufT=.7;else s.bufClr=1.4;return true}
   if(k==='Backspace'){s.buf='';return true}
   if(k.startsWith('Arrow')){if(s.cursor<0)s.cursor=4%s.holes.length;else{const c=s.cursor%3,r=Math.floor(s.cursor/3),R2=cf.rows;
    if(k==='ArrowLeft')s.cursor=r*3+(c+2)%3;else if(k==='ArrowRight')s.cursor=r*3+(c+1)%3;else if(k==='ArrowUp')s.cursor=((r+R2-1)%R2)*3+c;else s.cursor=((r+1)%R2)*3+c}SFX('click');return true}
   if(k===' '&&s.cursor>=0){const g=live().find(x=>x.hole.idx===s.cursor);if(g)bonk(g);return true}
   return false},
  draw(g){const t=A.t,T=th(A.w);
   /* meadow */sky(g,A.w,0,70);R(g,0,70,W,H-70,T[2]);for(let y=70;y<H;y+=6)R(g,0,y,W,3,mix(T[2],'#000000',.08));
   for(let k=0;k<44;k++){const x=(k*53)%W,y=76+(k*37)%120;P(g,x,y,mix(T[2],'#000000',.25));P(g,x+1,y,mix(T[2],'#ffffff',.25));P(g,x,y-1,mix(T[2],'#000000',.25))}
   for(let k=0;k<9;k++){const x=(k*71+13)%W,y=80+(k*43)%110;R(g,x,y,2,2,k%2?'#fff6e0':'#f8a8c0')}
   /* fence */for(let x=0;x<W;x+=14){R(g,x+2,50,8,24,'#8a6a44');R(g,x+2,50,8,2,'#c8a068');R(g,x+2,72,8,2,'#5a4030')}R(g,0,56,W,3,'#6a4a30');R(g,0,66,W,3,'#6a4a30');
   const gs=s.gophers.slice().sort((a,b)=>a.hole.y-b.hole.y);
   s.holes.forEach(h=>hole(g,h.x,h.y,true));
   s.holes.forEach(h=>{const gp=gs.find(x=>x.hole===h);
    if(gp){let sq=0,cx=h.x;if(gp.st==='bonk'){sq=gp.t<.12?0:8;if(gp.bad)cx+=Math.round(Math.sin(gp.t*50)*2)}
     gopher(g,cx,h.y,{rise:gp.st==='bonk'?1:gp.rise,num:gp.num,dots:gp.dots,good:gp.good&&gp.st==='bonk',bad:gp.bad&&gp.st==='bonk',squash:sq});
     if(gp.st==='bonk'){hole(g,h.x,h.y,false);const down=gp.t>.1;if(gp.t<.42)mallet(g,h.x,h.y-34+sq,down);
      if(gp.good&&gp.t>.12){const sx=h.x,sy=h.y-50;[0,1,2].forEach(i=>{const a=t*8+i*2.1;R(g,sx+Math.round(Math.cos(a)*11),sy+Math.round(Math.sin(a)*3),3,3,GOLD)})}
      if(gp.t>.1&&gp.t<.45){txt(g,'BONK',h.x+(h.x>200?-40:40),h.y-70+Math.round(gp.t*10),{f:3,s:2,a:'c',c:gp.good?GOLD:'#f0a090',sh:true})}}
     else hole(g,h.x,h.y,false)}else hole(g,h.x,h.y,false);
    if(s.cursor===h.idx){const c=Math.floor(t*4)%2?GOLD:CREAM,x=h.x-30,y=h.y-46;[[0,0],[54,0],[0,54],[54,54]].forEach(([dx,dy])=>{R(g,x+dx,y+dy,6,2,c);R(g,x+dx+(dx?0:0),y+dy,2,6,c)});R(g,x,y,6,2,c)}});
   /* prompt band */
   R(g,0,0,W,36,'#1c1638');R(g,0,36,W,2,'#4a3a74');const cx=W/2;
   if(s.prompt&&(s.pnext||0)<=0.001)s.prompt.draw(g,cx);else if(s.prompt)s.prompt.draw(g,cx);
   /* progress pips */const pr=s.prompt;if(pr&&pr.need>1)for(let i=0;i<pr.need;i++){R(g,cx-12+i*10,29,7,5,INK);R(g,cx-11+i*10,30,5,3,i<pr.hits?GRN:'#3a2c66')}
   /* time bar */const tw0=70,tx=W-tw0-8;R(g,tx-1,5,tw0+2,10,INK);R(g,tx,6,tw0,8,'#2a2450');const fw=clamp(Math.round(tw0*s.time/baseT),0,tw0);R(g,tx,6,fw,8,s.time<10?RED:GRN);R(g,tx,6,fw,2,'rgba(255,255,255,.35)');
   txt(g,Math.ceil(s.time),W-8,19,{a:'r',c:CREAM,f:5});
   txt(g,A.score,8,10,{s:2,c:CREAM,sh:true});
   /* typed box */
   const show=s.buf||'';R(g,W/2-26,H-22,52,18,INK);R(g,W/2-25,H-21,50,16,s.nope>0?'#6a2a2a':'#3a2c66');
   if(show)txt(g,show,W/2,H-18,{s:2,a:'c',c:GOLD});else if(Math.floor(t*2)%2)R(g,W/2-1,H-18,2,10,'#7a6fb0');
   s.fx.forEach(q=>txt(g,q.txt,q.x,q.y,{a:'c',c:q.c,sh:true,s:1}))}}}

/* ================= 4. BEAT COUNT ================= */
const LCOL=[RED,GOLD,GRN,BLU],LKEY=['d','f','j','k'],LX=[72,116,160,204],LW=44,HITY=152;
function beatCfg(w){const S1={1:[1,2],2:[2,5,10],3:[2,3,4,5,10],4:[3,4,6,2,5],5:[4,6,7,8,9],6:[3,4,6,7,8,9],7:[6,7,8,9,11,12],8:[7,8,9,11,12],9:[7,8,9,11,12,15],10:[9,11,12,15,25],11:[11,12,15,25],12:[12,15,25]};
 return{steps:S1[w]||[2],back:w>=5,guided:w<=3}}
function makeBeat(A){
 const cf=beatCfg(A.w),guided=cf.guided||A.opts.speed==='easy',beat=1.15/A.spd,fall=1.9/Math.sqrt(A.spd),WIN=.32,BARS=6;
 const s={t:0,bar:-1,seqs:[],labels:[],lane:[],notes:[],spawned:0,nextSpawn:0,resolved:0,combo:0,maxCombo:0,fx:[],pulse:[0,0,0,0],flip:0,buf:'',bufT:0,over:false,hits:0,nbar:0,wait:true,shake:[0,0,0,0]};
 function mkSeq(){const step=pick(cf.steps),back=cf.back&&rnd()<.35,terms=[];
  if(back){const top=step*ri(12,14);for(let i=0;i<=12;i++)terms.push(top-step*i)}
  else{const st=A.w<=3?0:step*ri(0,2);for(let i=0;i<=12;i++)terms.push(st+step*i)}
  return{step,back,terms}}
 s.seqs=[mkSeq(),mkSeq()];
 function newBar(){s.bar++;if(s.bar>=BARS){s.over=true;finish('Notes');return}
  const sq=s.seqs[Math.floor(s.bar/3)],bi=s.bar%3,terms=sq.terms.slice(bi*4+1,bi*4+5);s.cur={sq,bi,terms,k:0,ans:[]};
  let perm=[0,1,2,3];if(A.w>1){do perm=shuf(perm);while(perm.every((v,i)=>v===i))}
  s.labels=[];perm.forEach((p,lane)=>s.labels[lane]=terms[p]);s.flip=.6;s.nextSpawn=s.t+.5;s.spawnedBar=0;s.resolvedBar=0;SFX('lvl')}
 function laneOfTerm(v){return s.labels.indexOf(v)}
 function spawn(){const c=s.cur,v=c.terms[c.k];const lane=guided?laneOfTerm(v):pick([0,1,2,3].filter(l=>l!==laneOfTerm(v)||rnd()<.25));
  s.notes.push({lane,ans:v,arrive:s.t+fall,st:0,y:-10,k:c.k,bar:s.bar,miss:0});c.k++;s.spawnedBar++;s.nextSpawn=s.t+beat}
 const expect=()=>s.notes.find(n=>n.st===0);
 function judge(lane){const n=expect();if(!n)return;const dt=s.t-n.arrive;
  if(dt<-WIN)return;                       /* too early: ignore */
  s.pulse[lane]=.25;
  if(s.labels[lane]===n.ans){const gr=Math.abs(dt)<.12?2:1;n.st=1;s.combo++;s.maxCombo=Math.max(s.maxCombo,s.combo);A.right++;A.streak=s.combo;
   const mult=1+Math.floor(s.combo/5);A.score+=gr*10*mult;SFX('ok',s.combo%12);s.fx.push({x:LX[lane]+LW/2,y:HITY-14,t:.8,txt:gr===2?'PERFECT':'GOOD',c:gr===2?GOLD:CREAM});
   for(let i=0;i<8;i++)s.fx.push({x:LX[lane]+LW/2,y:HITY,vx:(rnd()-.5)*90,vy:-rnd()*70,t:.5,c:LCOL[lane],spark:1});
   done(n,true)}
  else{s.combo=0;A.wrong++;A.streak=0;s.shake[lane]=.3;SFX('bad')}}
 function done(n,ok){s.resolved++;s.cur.ans.push(n.ans);s.resolvedBar++;
  if(s.resolvedBar>=4){s.endBar=.35}}
 newBar();
 return{s,
  update(dt){if(s.over)return;s.t+=dt;s.flip=Math.max(0,s.flip-dt);
   s.pulse=s.pulse.map(v=>Math.max(0,v-dt));s.shake=s.shake.map(v=>Math.max(0,v-dt));
   if(s.endBar>0){s.endBar-=dt;if(s.endBar<=0){s.endBar=0;newBar();if(s.over)return}}
   else if(s.spawnedBar<4&&s.t>=s.nextSpawn)spawn();
   s.notes.forEach(n=>{n.y=-10+(HITY+10)*(1-(n.arrive-s.t)/fall);if(n.st===0&&s.t-n.arrive>WIN){n.st=2;s.combo=0;A.wrong++;A.streak=0;done(n,false)}if(n.st===2)n.miss+=dt});
   s.notes=s.notes.filter(n=>n.y<H+10&&!(n.st===1&&s.t-n.arrive>.2));
   if(s.bufClr>0){s.bufClr-=dt;if(s.bufClr<=0)s.buf=''}
   if(s.bufT>0){s.bufT-=dt;if(s.bufT<=0){const m=matchBuf(s.buf,s.labels);if(m.hit>=0)judge(m.hit);s.buf=''}}
   s.fx.forEach(q=>{q.t-=dt;if(q.vx!=null){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=160*dt}else q.y-=16*dt});s.fx=s.fx.filter(q=>q.t>0);
   hud(A.score,s.combo?'x'+s.combo:'-')},
  key(e){const k=e.key,li=LKEY.indexOf(k.toLowerCase());
   if(li>=0){judge(li);return true}
   if(/^[0-9]$/.test(k)){s.buf+=k;if(s.buf.length>3)s.buf=k;const m=matchBuf(s.buf,s.labels);
    if(m.hit>=0&&!m.wait){const l=m.hit;s.buf='';judge(l)}else if(m.none){s.buf=''}else if(m.hit>=0)s.bufT=.6;else s.bufClr=1.4;return true}
   if(k==='Backspace'){s.buf='';return true}return false},
  draw(g){const t=A.t,T=th(A.w),SPR=sprites();
   /* night stage */R(g,0,0,W,H,'#12102c');for(let y=0;y<H;y+=4)R(g,0,y,W,2,y<90?'#171538':'#1b1842');
   for(let k=0;k<30;k++){const x=(k*67)%W,y=(k*41)%100;P(g,x,y,k%3?'#8a90c8':CREAM)}
   const bpulse=Math.floor(t/ (beat/2))%2;
   /* lane tracks */LX.forEach((x,i)=>{R(g,x,0,LW,H,'#1f1b4a');R(g,x,0,1,H,'#3a3470');R(g,x+LW-1,0,1,H,'#3a3470');if(s.pulse[i]>0)R(g,x+1,0,LW-2,HITY+10,mix('#1f1b4a',LCOL[i],.45*s.pulse[i]/.25))});
   for(let y=(t*40)%16;y<H;y+=16)LX.forEach(x=>{R(g,x+2,y,LW-4,1,'rgba(255,255,255,.04)')});
   /* hit line */R(g,LX[0],HITY,LX[3]+LW-LX[0],3,'#fff6e0');R(g,LX[0],HITY+3,LX[3]+LW-LX[0],1,GOLD);
   /* notes */
   s.notes.forEach(n=>{const x=LX[n.lane]+3,y=Math.round(n.y)-6;if(n.st===1)return;
    const col=n.st===2?'#5a5870':LCOL[n.lane],edge=n.st===2?'#2a2840':INK;
    R(g,x,y,LW-6,13,edge);R(g,x+1,y+1,LW-8,11,col);R(g,x+1,y+1,LW-8,3,n.st===2?'#7a7890':'rgba(255,255,255,.4)');R(g,x+1,y+9,LW-8,3,'rgba(0,0,0,.25)');
    txt(g,'?',x+(LW-6)/2,y+3,{a:'c',c:n.st===2?'#9a98b0':INK})});
   /* pads */
   const nx=expect();
   LX.forEach((x,i)=>{const shake=s.shake[i]>0?Math.round(Math.sin(t*60)*2):0,lit=s.pulse[i]>0;const px=x+shake,py=HITY+8;
    R(g,px,py,LW,38,INK);R(g,px+1,py+1,LW-2,36,lit?mix(LCOL[i],'#ffffff',.35):LCOL[i]);R(g,px+1,py+1,LW-2,3,'rgba(255,255,255,.4)');R(g,px+1,py+33,LW-2,3,'rgba(0,0,0,.28)');
    /* key cap */R(g,px+LW/2-6,py+4,12,10,INK);R(g,px+LW/2-5,py+5,10,8,CREAM);txt(g,LKEY[i],px+LW/2,py+6,{f:3,a:'c',c:INK});
    /* number */const lab=String(s.labels[i]),sc=lab.length>2?1:2;const flipY=s.flip>0?Math.round(Math.abs(Math.sin(s.flip/.6*Math.PI))*6):0;
    txt(g,lab,px+LW/2,py+19-flipY+(sc===1?3:0),{s:sc,a:'c',c:CREAM,sh:true});
    if(s.shake[i]>0)txt(g,'X',px+LW/2,py+26,{a:'c',c:INK,s:1});
    if(guided&&nx&&nx.ans===s.labels[i]&&Math.floor(t*4)%2){R(g,px-1,py-1,LW+2,2,'#fff6e0');R(g,px-1,py+37,LW+2,2,'#fff6e0');R(g,px-1,py-1,2,40,'#fff6e0');R(g,px+LW-1,py-1,2,40,'#fff6e0')}});
   /* sequence strip */
   R(g,0,0,W,30,'#1c1638');R(g,0,30,W,2,'#4a3a74');
   const c=s.cur,sq=c.sq,k=sq.terms.indexOf(c.terms[0])-1+c.ans.length,vals=[];
   for(let i=Math.max(0,k-2);i<=k;i++)vals.push(sq.terms[i]);
   const tiles=vals.concat(['?']),tw0=36,tx0=W/2-(tiles.length*(tw0+4)-4)/2;
   tiles.forEach((v,i)=>{const q=v==='?',x=tx0+i*(tw0+4);R(g,x,5,tw0,20,INK);R(g,x+1,6,tw0-2,18,q?'#6a5420':'#3a2c66');if(q)R(g,x+1,6,tw0-2,18,Math.floor(t*3)%2?'#8a6c28':'#6a5420');
    txt(g,v,x+tw0/2,q?10:10,{s:q?1:(String(v).length>2?1:2),a:'c',c:q?GOLD:CREAM,sh:true})});
   const chip=(sq.back?'-':'+')+sq.step;R(g,6,6,42,18,INK);R(g,7,7,40,16,'#4e3d86');txt(g,chip,27,10,{s:1,a:'c',c:GOLD,f:5});
   /* combo meter */
   R(g,10,60,16,80,INK);R(g,11,61,14,78,'#2a2450');const lv=clamp(s.combo,0,10);for(let i=0;i<lv;i++)R(g,12,136-i*7,12,6,i<5?GRN:i<9?GOLD:'#f08ac8');
   if(s.combo>=2)txt(g,s.combo,18,46,{a:'c',s:s.combo>99?1:2,c:GOLD,sh:true});if(s.combo>=5)txt(g,'×'+(1+Math.floor(s.combo/5)),18,146,{a:'c',c:GOLD,sh:true});
   /* mascots */
   const hop=Math.floor(t/(beat/2))%2?0:2,hop2=Math.floor(t/(beat/2))%2?2:0;
   if(SPR.hero){const hh=SPR.hero;ELL(g,282,172,12,3,'rgba(0,0,0,.35)');blit(g,hh,282-hh.width/2,170-hh.height-(s.combo>=3?hop:0))}
   if(SPR.k1){const kk=SPR.k1;ELL(g,282,116,10,3,'rgba(0,0,0,.35)');blit(g,kk,282-kk.width/2,114-kk.height-(s.combo>=3?hop2:0))}
   /* typed + fx */
   if(s.buf){R(g,W-58,56,50,17,INK);R(g,W-57,57,48,15,'#3a2c66');txt(g,s.buf,W-33,60,{s:2,a:'c',c:GOLD})}
   s.fx.forEach(q=>{if(q.txt)txt(g,q.txt,q.x,q.y,{f:3,s:2,a:'c',c:q.c,sh:true});else R(g,q.x,q.y,2,2,q.c)});
   /* new bar flash */if(s.flip>0){txt(g,'+'.repeat(0),W/2,100,{})}}}}

/* ================= card art (84x50 per frame, 2 frames) ================= */
const AW=84,AH=50;
function artFrame(id,g,f,ox){const W0=AW,T=th(1);
 const px=(x,y,c)=>P(g,ox+x,y,c),rc=(x,y,w,h,c)=>R(g,ox+x,y,w,h,c);
 const dg=(n,x,y,c,sc)=>{const s=String(n);g.save();txt(g,s,ox+x,y,{s:sc||1,c,a:'c'});g.restore()};
 if(id==='bricktally'){rc(0,0,W0,AH,'#161236');for(let y=0;y<AH;y+=3)rc(0,y,W0,1,'#1c1840');
  [[8,6],[40,4],[70,9],[22,14],[58,18]].forEach(([x,y],i)=>px(x,y,i%2?'#8a90c8':CREAM));
  const vals=[[3,5,2],[4,1,6]];for(let r=0;r<2;r++)for(let c=0;c<3;c++){if(f&&r===1&&c===1)continue;const x=7+c*26,y=7+r*10,col=BCOL[(r+c)%4];rc(x,y,24,8,INK);rc(x+1,y+1,22,6,col);rc(x+1,y+1,22,1,'rgba(255,255,255,.35)');dg(vals[r][c],x+12,y+1,CREAM)}
  const bx=f?46:24,by=f?24:30;rc(bx-1,by-1,6,6,INK);rc(bx,by,4,4,CREAM);if(f)for(let i=1;i<5;i++)px(bx-i*2,by+i*2+1,'rgba(255,246,224,'+(.6-i*.1)+')');
  const pxx=f?36:16;rc(pxx,43,28,5,INK);rc(pxx+1,44,26,3,'#8f7fd6');rc(pxx+1,44,26,1,'#d8d0f8');rc(pxx+1,44,3,3,GOLD);rc(pxx+24,44,3,3,GOLD);
  if(f){for(let i=0;i<4;i++)px(26+i*3+(i%2),20-i,GOLD);dg(8,70,27,GOLD,2)}else dg(5,70,27,'#7a6fb0',2)}
 else if(id==='lilyhop'){for(let y=0;y<AH;y+=2)rc(0,y,W0,2,y%8<4?'#3a78b8':'#2e62a0');for(let x=0;x<W0;x+=9)rc(x+(f?4:0),12+(x%5)*7,5,1,'rgba(255,255,255,.2)');
  rc(0,0,W0,8,'#58a848');rc(0,8,W0,1,'#2e6a34');rc(0,41,W0,9,'#58a848');rc(0,41,W0,1,'#2e6a34');
  const ppx=(x,y)=>pad(g,ox+x,y,{rx:12,ry:5,flower:false,water:'#3a78b8'});
  ppx(22,19);ppx(62,19);ppx(14,34);ppx(42,34);ppx(70,34);
  dg(6,22,16,INK,1);dg(9,62,16,INK,1);dg(2,14,31,INK,1);dg(7,42,31,INK,1);dg(5,70,31,INK,1);
  const SPR=sprites(),fr=f?SPR.frogB:SPR.frogA;
  if(f)blit(g,SPR.frogA,ox+62-7,19-SPR.frogA.height+3);else blit(g,SPR.frogA,ox+42-7,34-SPR.frogA.height+3);
  if(f){px(52,12,GOLD);px(54,10,CREAM);px(72,12,GOLD);px(70,9,CREAM);px(62,6,GOLD)}
  else{px(48,20,'#fff6e0');px(50,18,GOLD)}
  rc(26,1,30,8,INK);rc(27,2,28,6,'#3a2c66');txt(g,'4+5',ox+41,2,{f:5,s:1,a:'c',c:CREAM})}
 else if(id==='gophercount'){rc(0,0,W0,AH,'#6ab0e8');rc(0,0,W0,16,'#8ac4ee');rc(0,22,W0,AH-22,'#58a848');for(let k=0;k<16;k++){px((k*13)%W0,26+(k*7)%22,'#3c7c34');px((k*13+1)%W0,26+(k*7)%22,'#80c868')}
  for(let x=0;x<W0;x+=9){rc(x,12,5,12,'#8a6a44');rc(x,12,5,1,'#c8a068')}rc(0,16,W0,2,'#6a4a30');
  const hs=[[14,42],[42,42],[70,42]];
  const mini=(x,y,rise,num,dots,good)=>{const o=Math.round((1-rise)*18);g.save();g.beginPath();g.rect(ox+x-14,y-30,28,31);g.clip();
   const by=y+o;rc(x-6,by-8,12,14,'#3a2418');rc(x-5,by-8,10,14,'#9a6a3a');
   DISC(g,ox+x-5,by-16,2,'#3a2418');DISC(g,ox+x+5,by-16,2,'#3a2418');DISC(g,ox+x-5,by-16,1,'#e0a0a0');DISC(g,ox+x+5,by-16,1,'#e0a0a0');
   DISC(g,ox+x,by-12,6,'#3a2418');DISC(g,ox+x,by-12,5,'#9a6a3a');ELL(g,ox+x,by-10,4,3,'#c89a5a');
   if(good){rc(x-3,by-14,2,1,INK);rc(x+1,by-14,2,1,INK)}else{rc(x-3,by-14,1,2,'#1a1008');rc(x+2,by-14,1,2,'#1a1008')}
   rc(x-1,by-11,2,1,'#e08a8a');rc(x-1,by-9,1,2,'#fff6e0');rc(x,by-9,1,2,'#fff6e0');
   rc(x-8,by-7,16,11,INK);rc(x-7,by-6,14,9,'#f0e0b8');rc(x-7,by-6,14,1,'#fff6e0');
   if(dots){for(let i=0;i<num;i++)rc(x-5+(i%3)*3,by-5+Math.floor(i/3)*3,2,2,INK)}else{txt(g,String(num),ox+x,by-4,{f:5,s:1,a:'c',c:INK})}
   g.restore()};
  hs.forEach(([x,y],i)=>{ELL(g,ox+x,y+1,11,4,'#5a3c24');ELL(g,ox+x,y+1,9,3,'#1c0e08');
   if(i===0)mini(x,y,1,3,true,false);else if(i===1){if(f)mini(x,y,1,7,false,true);else mini(x,y,.25,7,false,false)}else mini(x,y,1,5,false,false);
   ELL(g,ox+x,y+1,11,3,'#8a6240',true)});
  if(f){const mx=42;rc(mx-1,2,3,13,'#3a2418');rc(mx-1,2,1,13,'#a0703a');rc(mx-7,14,15,7,INK);rc(mx-6,15,13,5,'#8a8a9a');rc(mx-6,15,13,1,'#c8c8d8');rc(mx-6,19,13,1,'#5a5a6a');[[-10,21],[10,21],[-6,23],[6,23]].forEach(([dx,dy])=>{px(mx+dx,dy,GOLD);px(mx+dx+1,dy-1,CREAM)})}}
 else if(id==='beatcount'){rc(0,0,W0,AH,'#12102c');for(let k=0;k<12;k++)px((k*29)%W0,(k*13)%24,k%3?'#8a90c8':CREAM);
  [0,1,2,3].forEach(i=>{const x=4+i*17;rc(x,0,16,AH,'#1f1b4a');rc(x,0,1,AH,'#3a3470');rc(x+15,0,1,AH,'#3a3470')});
  rc(4,30,67,2,CREAM);
  const ny=f?[18,6,24,12]:[8,0,16,4];[[0,ny[0]],[2,ny[1]],[1,ny[2]],[3,ny[3]]].forEach(([l,y])=>{const x=4+l*17+1;rc(x,y,14,6,INK);rc(x+1,y+1,12,4,LCOL[l]);rc(x+1,y+1,12,1,'rgba(255,255,255,.4)')});
  [0,1,2,3].forEach(i=>{const x=4+i*17,lit=f&&i===2;rc(x,34,16,15,INK);rc(x+1,35,14,13,lit?mix(LCOL[i],'#ffffff',.35):LCOL[i]);rc(x+1,35,14,1,'rgba(255,255,255,.4)');dg([6,9,12,15][i],x+8,38,CREAM,1)});
  const SPR=sprites();if(SPR.k1)blit(g,SPR.k1,ox+68+(f?-1:0),AH-SPR.k1.height-2-(f?3:0));
  if(f){for(let i=0;i<5;i++)px(40+i*2,28-i%2,GOLD)}}}
function artSheet(id){const c=DOC.createElement('canvas');c.width=AW*2;c.height=AH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;try{for(let f=0;f<2;f++){g.save();g.beginPath();g.rect(f*AW,0,AW,AH);g.clip();artFrame(id,g,f,f*AW);g.restore()}}catch(e){console.warn('amg art',id,e)}return c}
const artFn=id=>function(a,b,c){if(a&&a.getContext){const g=a.getContext('2d');g.imageSmoothingEnabled=false;artFrame(id,g,0,0);return a}
 if(typeof a==='function')return null;if(a&&a.drawImage){a.imageSmoothingEnabled=false;a.save();a.beginPath();a.rect(0,0,AW,AH);a.clip();artFrame(id,a,0,0);a.restore();return}
 return artSheet(id)};

/* ================= register ================= */
const DEFS=[
 {id:'bricktally',name:'Brick Tally',desc:'Bounce the ball. Hit bricks to make the goal!',sub:'Make the goal!',statB:'Round',gdiv:150,endTitle:'Goal reached!',make:makeBrick},
 {id:'lilyhop',name:'Lily Hop',desc:'Hop to the lily pad with the answer!',sub:'Hop on the answer!',statB:'Pond',gdiv:100,endTitle:'You crossed!',make:makeLily},
 {id:'gophercount',name:'Gopher Count',desc:'Type the number to bonk the right gopher!',sub:'Bonk the right gopher!',statB:'Time',gdiv:80,endTitle:'Nice bonking!',make:makeGopher},
 {id:'beatcount',name:'Beat Count',desc:'Hit the next number on the beat!',sub:'Next number, on the beat!',statB:'Combo',gdiv:120,endTitle:'Great beat!',make:makeBeat}];
DEFS.forEach(def=>{const entry={id:def.id,name:def.name,desc:def.desc,art:artFn(def.id),artSheet:()=>artSheet(def.id),start:o=>launch(def,o)};
 const l=X.arcadeGames.math,i=l.findIndex(x=>x.id===def.id);if(i>=0)l[i]=entry;else l.push(entry)});
X.amg={launch,cleanup,artSheet,run:()=>A,finishNow:l=>finish(l)};
})();
