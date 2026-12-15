/* Rare heroes: Drakko (all 10 Keystone shards), Kitsu (Beast mode beaten in every arcade game), Nyx (60-day streak) */
(function(){
if(typeof HEROES==='undefined')return;
Object.assign(HEROES,{"drakko": {"name": "Drakko", "pal": {"w": "#ffffff", "k": "#0a3a7a", "m": "#4a2030", "n": "#3a70a8", "r": "#ffb0d0", "o": "#1a3a6a", "X": "#3a70a8", "D": "#5a98d0", "B": "#8ac8f0", "L": "#b8e8ff", "H": "#ffffff", "u": "#ffffff", "U": "#d8f0ff", "g": "#e0ffff", "G": "#6ad0ff", "S": "#ffe060", "T": "#ff7a20", "R": "#e83a20", "W": "#ffe8a0", "V": "#e0a830", "e": "#4af0ff", "j": "#ff4a8a", "J": "#c01a5a", "*": "#ffffff"}, "rows": [".oo...*....oo....*...oo.", "oggo...*..oSSo..*...oggo", "oggGo....oSTTSo....oGggo", "ogGGo...oSTRRTSo...oGGgo", ".oGGG.ooooTRRToooo.GGGo.", "..ooGLHHHLoRRoLBBBBGoo..", ".oLHHHLLLLLLLLLBBBBBDDo.", ".oLHLLLLLLLooLLBBBBBBDo.", "oLLHLLLLLLojJoBBBBBBBDDo", "oLLLLLLLLLLooBBBBBBBBDDo", "oLLLLLLLLLLBBBBBBBBBBDXo", "oLLLLLkekBBBBBBkekBBBDXo", "oLLLLLwkkBBBBBBwkkBBBDXo", "oLLLLLkkkBBBBBBkkkBBBDXo", "oLLrrLLLuuuuuuuuBBrrBDXo", "oLLLLLLuuunuunuuBBBBBDXo", ".oLLLLLuuuuuuuuuuBBBDXo.", "oWoLLLLLumuuuumuBBBBDoWo", "oWWoLLLLLummmmuBBBDDoWWo", "oVWooooLLLLBBBBBDDoooWVo", "ooVoLoBuuuuuuuuuBDoDoVoo", "oLooLoBuuuuuuuuuDDoDooXo", ".oooooBBuuuuuuuDDDooooo.", "......ooooo..ooooo......"]}, "kitsu": {"name": "Kitsu", "pal": {"o": "#2a4a9a", "X": "#8088aa", "D": "#aab0cc", "B": "#d8dcec", "L": "#f4f4fa", "H": "#ffffff", "u": "#ffffff", "U": "#e6e8f2", "n": "#2a2a44", "m": "#4a2030", "k": "#1a1830", "w": "#ffffff", "r": "#ff8aa8", "f": "#c8ffff", "F": "#5ad0ff", "E": "#2a8af0", "q": "#e8405a"}, "rows": ["..oF................Fo..", ".oFfFo............oFfFo.", ".oFfEo............oEfFo.", "..oLHHLo........oLHHLo..", "...oLHLLooooooooLLHLo...", "...ooLHHHLLFFLLBBBLoo...", ".oLHHHLLLLLFELLBBBBBDDo.", ".oLHLLLLLLLEELLBBBBBBDo.", "oLLHLLLLLLLLELBBBBBBBDDo", "oLLLLLLLLLLLBBBBBBBBBDDo", "oLLLqqqLLLLBBBBBBqqqBDXo", "oLLLqLkkkBBBBBBkkkBqBDXo", "oLLLLLwkkBBBBBBwkkBBBDXo", "oLLLLLkkkBBBBBBkkkBBBDXo", "oLqqrLLLuuuuuuuBBBrrqqXo", "oLLLLLLuuuunnuuuBBBBBDXo", ".oLLLLLuuuuumuuuuBBBDXo.", ".oLLLLLLuuuuuuuuBBBBDoF.", "..ooLLLLLuuuuuuBBBDDoFfo", ".oLLoooLLLLBBBBBDDooFfFo", "oLLLLoBuuuuuuuuuBDooEFfo", "oLLLLoBuuuuuuuuuDDoDoEoo", ".oooooBBuuuuuuuDDDooooo.", "......ooooo..ooooo......"]}, "nyx": {"name": "Nyx", "pal": {"o": "#0a0c22", "X": "#1e2650", "D": "#2c3670", "B": "#3e4a90", "L": "#5a6ab8", "H": "#8a9ae0", "u": "#d8d0f0", "U": "#b0a8d8", "n": "#f0b030", "m": "#c88a20", "k": "#1a1408", "w": "#ffffff", "r": "#a87ad8", "y": "#fff2a0", "Y": "#f0c040", "t": "#ffc838", "s": "#e8f0ff"}, "rows": ["..o..................o..", "..oHo..............oHo..", "..oHLo............oLHo..", "...oHLo..........oLHo...", "....oLLooooooooooLLo....", "...oooLHHLLLLLLBBLooo...", ".oLHHsLLLLLyYLLBBBBBDDo.", ".oLHLLLLLLyLLLLBBBsBBDo.", "oLLsLLLLLLyYLLBBBBBBBDDo", "oLLLLLLLLLLLBBBBBBBBsDDo", "oLLLLotttoLBBBotttoBBDXo", "oLLLLtkkktBBBBtkkktBBDXo", "oLLLLtwkktBBBBtwkktBBDXo", "oLLLLtkkktBBBBtkkktBBDXo", "oLrrrLtuuuunnuuuttrrrrXo", "oLLLLLLuuunnnnuuBBBBBDXo", ".oLLLLLuuuummuuuuBBBDXo.", ".oLLLLLLuuuuuuuuBBBBDXo.", "..ooLLLUuUuUuUuUBBDDoo..", ".oLLoooLsLLBBBBBDDooDDo.", "oLLLLoBuUuUuUuUuBDoDDDXo", "oLLLLoBuuuuuusuuDDoDDXXo", ".oooooBBuuuuuuuDDDooooo.", "......ooooo..ooooo......"]}});
/* anything drawn before these heroes existed fell back to Pop: clear those cached images and redraw */
try{if(typeof KKC!=='undefined')Object.keys(KKC).forEach(k=>{if(/drakko|kitsu|nyx|tally|abbie|quill/.test(k))delete KKC[k]})}catch(e){}
setTimeout(()=>{try{if(typeof screen!=='undefined'&&screen==='home')renderHome()}catch(e){}},0);
if(typeof HERO_COLORS!=='undefined')Object.assign(HERO_COLORS,{drakko:[null,'red','gold','purple'],kitsu:[null,'pink','gold','night'],nyx:[null,'purple','green','night']});
/* Math and Spelling heroes (original, hard-pixel): Tally the calculator owl, Abbie the abacus tortoise, Quill the ink fox */
if(!HEROES.tally)Object.assign(HEROES,{"tally":{"name":"Tally","pal":{"o":"#1c2230","X":"#3a4a66","D":"#566a8c","B":"#7a90b4","L":"#a4b8d8","H":"#d4e2f4","k":"#141a24","g":"#9be8a8","G":"#3a9a5a","w":"#ffffff","y":"#f0a838","Y":"#b86a20","r":"#e04a4a","p":"#f0d040","u":"#5aa8e8"},"rows":["....oro..........oro....","...oLDo..........oLDo...","...oDDo..oooooo..oDDo...","...oDDoooHHHHHHoooDDo...","...oLHHHHHHHHHHHHHHLo...","...oLkkkkkkLLkkkkkkLo...","...oLkwgggkLLkwgggkLo...","...oLkgGwgkLLkgGwgkLo...","..oHLkgGGgkLLkgGGgkLBo..","..oHLkggggkLLkggggkLBo..",".oHHLkkkkkkLLkkkkkkLDDo.","oBDDLLLLLLLyyLLLLLLLXDDo","oBDDLLLLLBByYBBBBDDDXDDo","oBDDLLLLBBByYBBDDDDDXDDo","oBDDLLLkggggggggkDDDXDDo","oBDDLBBkrrppuuppkDDXXDDo","oBDDBBBkkkkkkkkkkXXXXDDo","oBDDBBBkrruuppuukXXXXDDo","oBDDBBBkkkkkkkkkkXXXXDDo",".oooBBBkrrrrppuukXXXooo.","....oBDkkkkkkkkkkXXo....",".....ooDDDDXXXXXXoo.....","......oyyyXXXXyyyo......",".....oYYYYooooYYYYo....."]},"abbie":{"name":"Abbie","pal":{"o":"#1e2a1a","X":"#3a5a30","D":"#5a8a44","B":"#82b45a","L":"#aadc7a","H":"#d4f4a8","k":"#141a10","w":"#ffffff","m":"#8a3a30","r":"#f0909a","R":"#a02a2a","p":"#f0d040","V":"#b89020","u":"#5aa8e8","U":"#2a68a8","F":"#c8944e","f":"#8a5a2c","Q":"#e8b878","G":"#2a5a3a","q":"#d8c090"},"rows":["......ooQQQQQQQQoo......","....ooQQQQQQQQQFFFoo....","...oQQQQGGGGGGGGFFFFo...","..oQQQGGwrGGGGwrGGFFFo..",".oQQQqqqrrqqqqrrqqqFFFo.",".oQQGGGGRRGGGGRRGGGGFFo.","oQQGGGGGGGGGGGGGGGGGGFFo","oQQGGwpGwpGGGGwpGwpGGFFo","oQqqqppqppqqqqppqppqqqfo","QQGGGVVGVVGGGGVVGVVGGGff","oFGGGGGGGGGGGGGGGGGGGGfo","oFFGGwuGwuGGGGwuGwuGGffo","oFFqquuquuqqqquuquuqqffo",".oFFGUUGUUGGGGUUGUUGffo.",".oFFFGGGBBBBBBBBGGGfffo.","..oFFFGLLLBBBBBBBGfffo..","..ooFFFLLLBBBBBBBfffoo..",".oBBDDDLwwwBBwwwBBBDDDo.",".oBBDDDLwwkBBwwkDBBDDDo.",".oBBDDDLwkkBBwkkDBBDDDo.",".oBBDDDLrrBBBBDrrBBDDDo.",".oBBDDDBBBmmmmDDDBBDDDo.",".oXwXwXDDDDDDDDDDXwXwXo.","..oooooooooooooooooooo.."]},"quill":{"name":"Quill","pal":{"o":"#2a1408","X":"#5a2a10","D":"#a8521c","B":"#d8782c","L":"#f09c4c","H":"#ffc47c","k":"#1a1010","w":"#ffffff","u":"#fff0dc","m":"#8a3a30","r":"#f0909a","f":"#fff4d8","F":"#c8b890","q":"#e0a838","s":"#3a58a8","S":"#7a98e0"},"rows":["...................oofFo","...oooooo..oooooo.offFFo","..oXXXXXXooXXXXXXoqfFFFo","..oXXXXXo..oXXXXXffqfFo.","..oXXXXo....oXXXXfqfFo..","..oDDro...o..orDDqfFo...","..oDDoroooHooroDDsoo....","..oDooHHHHHHHHLsDo......","...oHHHHHHHLLLLLLo......","..oHHHHHHLLLLLLLBBo.....",".oHHHwwkLLLLLwwkBBBo....",".oHHHwkkLLLBBwkkBBBoo...",".oHLLwkkLBBBBwkkBDDBBo..",".ouuLLLBBBkkBBBDDuuBBBo.",".ouuuuuBukkkuDuuuuuBBBBo",".ouuuuuBuuuuuDuuuuuBBBBB","..ouuuuBuuuuuDuuuuBBBBBB","...ouuuDumuumDuuuBBBBBBB","....oouDDummDDuBBBBDDDDD","....oSSSSSSSSSSSBBBDDDDo","....osssssssssssoBBDDwww","...oDDBBBDDDBBBDDoBDwwww","...oDDkkkDDDkkkDDooowwww","....ooooooooooooo...oooo"]}});
if(typeof HERO_COLORS!=='undefined')Object.assign(HERO_COLORS,{tally:[null,'purple','green','gold'],abbie:[null,'blue','gold','pink'],quill:[null,'purple','blue','pink']});
const GAMES=['meteor','glitch','race','bubble','dig','keeper','bridge'];
const beastDone=g=>{const h=((S.arc||{}).high||{})[g];return h==='beast'||h==='insanity'||/^beast/.test(h||'')};
const bestStreak=()=>{const d=S.daily||{};return Math.max(d.best||0,d.streak||0)};
const shards=()=>{try{return shardCount()}catch(e){return 0}};
const K=()=>window.KKS||{};
const boss=(id,w)=>{try{return !!(K().bossWon&&K().bossWon(id,w))}catch(e){return false}};
const stars=id=>{try{return K().starsOf?K().starsOf(id):0}catch(e){return 0}};
const allStars=()=>{try{return K().totalStars?K().totalStars():0}catch(e){return 0}};
const NMS={typing:'Type',math:'Math',spell:'Spell'};
/* every locked hero: subj = which subject unlocks it (typing / math / spell / all), short = the rule on the card, need = a full sentence.
   The four starters (Pop, Pip, Rexo, Juno) are always open. rare = shown with the RARE tag. */
const RARE={
 ember:{subj:'typing',short:'World 2 boss',need:'Beat the World 2 Boss Test in Type',prog:()=>boss('typing',2)?'done':'not yet',ok:()=>boss('typing',2)},
 kitsu:{subj:'typing',rare:1,short:'Beast mode',need:'Beat Beast mode in every Type arcade game',prog:()=>`${GAMES.filter(beastDone).length}/${GAMES.length} games`,ok:()=>GAMES.every(beastDone)},
 mochi:{subj:'math',short:'World 1 boss',need:'Beat the World 1 Boss Test in Math',prog:()=>boss('math',1)?'done':'not yet',ok:()=>boss('math',1)},
 tally:{subj:'math',short:'World 4 boss',need:'Beat the World 4 Boss Test in Math',prog:()=>boss('math',4)?'done':'not yet',ok:()=>boss('math',4)},
 abbie:{subj:'math',short:'60 Math stars',need:'Earn 60 stars in Math',prog:()=>`${Math.min(60,stars('math'))}/60 stars`,ok:()=>stars('math')>=60},
 inky:{subj:'spell',short:'World 1 boss',need:'Beat the World 1 Boss Test in Spell',prog:()=>boss('spell',1)?'done':'not yet',ok:()=>boss('spell',1)},
 buzz:{subj:'spell',rare:1,short:'World 2 boss',need:'Beat the World 2 Boss Test in Spell',prog:()=>boss('spell',2)?'done':'not yet',ok:()=>boss('spell',2)},
 quill:{subj:'spell',short:'World 4 boss',need:'Beat the World 4 Boss Test in Spell',prog:()=>boss('spell',4)?'done':'not yet',ok:()=>boss('spell',4)},
 bruno:{subj:'all',short:'75 stars',need:'Earn 75 stars in any subjects',prog:()=>`${Math.min(75,allStars())}/75 stars`,ok:()=>allStars()>=75},
 drakko:{subj:'all',rare:1,short:'10 shards',need:'Restore all 10 Keystone shards (any subject)',prog:()=>`${shards()}/10 shards`,ok:()=>shards()>=10},
 nyx:{subj:'all',rare:1,short:'60-day streak',need:'Keep a 60-day practice streak',prog:()=>`best streak ${bestStreak()} days`,ok:()=>bestStreak()>=60}};
window.RARE_HEROES=RARE;
const unlocked=h=>!RARE[h]||RARE[h].ok()||(S.rareOwn||{})[h];
window.heroUnlocked=unlocked;
/* saves from before the unlocks were spread across subjects keep every hero they could already pick */
function grandfather(){try{if(!S||!S.name||S.heroV)return;S.heroV=1;
 const old=['ember','bruno','mochi','inky'],had=allStars()>0||(S.xp||0)>0||Object.keys(S.cards||{}).length>0;
 S.rareOwn=S.rareOwn||{};S.rareSeen=S.rareSeen||{};
 old.forEach(h=>{if(had||S.hero===h){S.rareOwn[h]=1;S.rareSeen[h]=1}});
 if(S.hero&&RARE[S.hero]&&!RARE[S.hero].ok()){S.rareOwn[S.hero]=1;S.rareSeen[S.hero]=1}
 save()}catch(e){console.warn(e)}}
/* hero picker: a locked hero shows as a silhouette with its rule (subject icon plus a few words) */
const sIc=id=>{try{return id==='all'?'<span class="hstar">★</span>':K().icon(id,1)}catch(e){return ''}};
const _he=ACT.heroes;ACT.heroes=function(){grandfather();const r=_he.apply(this,arguments);try{
 document.querySelectorAll('#mbox .heroes [data-h]').forEach(b=>{const h=b.dataset.h,R=RARE[h];if(!R)return;
  if(unlocked(h)){if(R.rare&&!b.querySelector('.raretag'))b.insertAdjacentHTML('beforeend','<span class="raretag">RARE</span>');b.classList.toggle('rarehero',!!R.rare);return}
  b.classList.add('lockedhero');b.dataset.act='lockedHero';const nm=b.querySelector('b');if(nm)nm.textContent='???';
  if(R.rare&&!b.querySelector('.raretag'))b.insertAdjacentHTML('beforeend','<span class="raretag lock">RARE</span>');
  if(!b.querySelector('.hrule'))b.insertAdjacentHTML('beforeend',`<small class="hrule ${R.subj}">${sIc(R.subj)}<span>${R.short}</span></small>`);b.title=R.need})}catch(e){console.warn(e)}return r};
ACT.lockedHero=d=>{const R=RARE[d.h];if(!R)return;toast(`${R.need} (${R.prog()}).`)};
const _pv=ACT.pvHero;if(_pv)ACT.pvHero=function(d){if(d&&RARE[d.h]&&!unlocked(d.h))return ACT.lockedHero(d);return _pv.apply(this,arguments)};
const _pk=ACT.pickHero;if(_pk)ACT.pickHero=function(d){if(d&&RARE[d.h]&&!unlocked(d.h))return ACT.lockedHero(d);return _pk.apply(this,arguments)};
/* unlock moment: shown once, on the home screen */
function checkUnlocks(){grandfather();if(!S.name||!document.getElementById('modal').hidden)return;S.rareSeen=S.rareSeen||{};
 const h=Object.keys(RARE).find(k=>RARE[k].ok()&&!S.rareSeen[k]);if(!h)return;S.rareSeen[h]=1;S.rareOwn=S.rareOwn||{};S.rareOwn[h]=1;save();
 try{sfx.win()}catch(e){}
 modal(`<div class="rareunlock"><div class="ru-tag">NEW HERO!</div><div class="ru-hero">${zookSVG({},h,null)}</div><h2>${HEROES[h].name} joins you!</h2>
 <p class="muted" style="margin:0 0 10px;display:flex;align-items:center;justify-content:center;gap:8px">${sIc(RARE[h].subj)}<span>${RARE[h].need}.</span></p>
 <div class="rbtns"><button class="btn" data-act="rareUse" data-h="${h}">Play as ${HEROES[h].name}</button><button class="btn alt" data-act="close">Maybe later</button></div></div>`)}
ACT.rareUse=d=>{S.hero=d.h;S.color=null;save();closeModal();try{renderHome()}catch(e){}toast(`${HEROES[d.h].name} is your hero now!`)};
const _rh=renderHome;renderHome=function(){const r=kkSafe(_rh,this,arguments);setTimeout(checkUnlocks,700);return r};
document.head.insertAdjacentHTML('beforeend',`<style>
.heroes .pl{position:relative}
#mbox .heroes{display:flex!important;flex-wrap:wrap;justify-content:center}#mbox .heroes>.pl{flex:0 0 calc(25% - 10px);box-sizing:border-box}@media (max-width:600px){#mbox .heroes>.pl{flex-basis:calc(50% - 10px)}}
.raretag{position:absolute;top:4px;right:4px;font:400 10px/1 var(--title,monospace);background:#f0c860;color:#2a1d3e;padding:3px 4px}
.raretag.lock{background:#3a2f4e;color:#c8bce0}
.lockedhero .hrule img{filter:none!important;opacity:1!important}
.lockedhero svg,.lockedhero img{filter:brightness(0) drop-shadow(0 0 3px #f0c86088);opacity:.75}
.rarehero{box-shadow:0 0 0 3px #f0c860 inset}
.hrule{display:flex;align-items:center;justify-content:center;gap:4px;font:400 14px/1.1 var(--display,monospace);color:#f0c860;margin-top:2px}.hrule .strmi{width:19px!important;height:14px!important}.hrule .hstar{color:#f0c860}.hrule.typing{color:#7fd8d0}.hrule.math{color:#f0c860}.hrule.spell{color:#e89ac0}.heroes .pl.lockedhero small.hrule{display:flex}
.rareunlock{text-align:center}.ru-tag{display:inline-block;font:400 14px var(--title,monospace);background:#f0c860;color:#2a1d3e;padding:6px 10px;margin-bottom:8px;animation:rupulse 1s steps(2) infinite}
.ru-hero{width:180px;height:180px;margin:0 auto;filter:drop-shadow(0 0 14px #f0c860aa)}.ru-hero svg,.ru-hero img{width:100%;height:100%}
@keyframes rupulse{50%{background:#fff6c0}}
</style>`);
})();
