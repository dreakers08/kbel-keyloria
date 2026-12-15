/* Keyloria Kingdom: STREAM WORLDS. Math and Spelling each get their own 12 worlds (names, descriptions, planets, map headers, lesson arena scenery,
   runner scenery). Typing keeps its 12 and is never touched: every swap is undone when the stream view goes back to Typing.
   Hooks: KKS.onOverlay(id) (streams.js) swaps names / colours; sceneSVG() draws the arena; runner.js themeFor() asks KKS_WORLDS.runnerTheme(L).
   HARD PIXELS ONLY: integer coordinates, fillRect / drawImage of pixel sprites, no gradients, no arcs, no smoothing. Design notes: STREAM_WORLDS.md. */
(function(){
if(!window.KKS||typeof REGIONS==='undefined'||typeof WORLDS==='undefined')return;
const K=window.KKS;
/* ---------- pixel helpers ---------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
const rc=(g,col,x,y,w,h)=>{if(col&&w>0&&h>0){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const sh=(c,a)=>{const v=hx(c);return '#'+v.map(n=>{const m=a<0?Math.round(n*(1+a)):Math.round(n+(255-n)*a);return Math.max(0,Math.min(255,m)).toString(16).padStart(2,'0')}).join('')};
const mixc=(a,b,f)=>{const x=hx(a),y=hx(b);return '#'+x.map((n,i)=>Math.round(n+(y[i]-n)*f).toString(16).padStart(2,'0')).join('')};
const hsh=(a,b=0)=>{let n=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const stamp=(g,rows,pal,x0,y0)=>rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=pal[r[x]];if(c)rc(g,c,x0+x,y0+y,1,1)}});
const PXS=(rows,pal)=>{const[c,g]=cv(rows[0].length,rows.length);stamp(g,rows,pal,0,0);return c};
/* hard-pixel ellipse: one fillRect per row */
const blob=(g,col,cx,cy,rx,ry)=>{for(let y=-ry;y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5))))+.5);if(w>0)rc(g,col,cx-w,cy+y,w*2,1)}};
const inBlob=(x,y,cx,cy,rx,ry)=>{const dy=y-cy,w=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy*dy)/((ry+.5)*(ry+.5))))+.5);return Math.abs(x+.5-cx)<=w};
/* ball with outline + 3 tones (light from upper left) */
const ball=(g,cx,cy,rx,ry,pal)=>{blob(g,pal.o,cx,cy,rx+1,ry+1);blob(g,pal.b,cx,cy,rx,ry);blob(g,pal.c,cx-1,cy-1,Math.max(1,rx-2),Math.max(1,ry-2));blob(g,pal.h||pal.c,cx-2,cy-ry+1,Math.max(1,rx-4),1);
 for(let y=cy+Math.floor(ry/2);y<=cy+ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-((y-cy)*(y-cy))/((ry+.5)*(ry+.5))))+.5);rc(g,pal.a,cx+Math.floor(w/2),y,Math.max(1,w-Math.floor(w/2)),1)}};
/* 3x5 pixel font */
const FT={A:'.#.|#.#|###|#.#|#.#',B:'##.|#.#|##.|#.#|##.',C:'.##|#..|#..|#..|.##',D:'##.|#.#|#.#|#.#|##.',E:'###|#..|##.|#..|###',F:'###|#..|##.|#..|#..',G:'.##|#..|#.#|#.#|.##',H:'#.#|#.#|###|#.#|#.#',I:'###|.#.|.#.|.#.|###',J:'..#|..#|..#|#.#|.#.',K:'#.#|#.#|##.|#.#|#.#',L:'#..|#..|#..|#..|###',M:'#.#|###|###|#.#|#.#',N:'##.|#.#|#.#|#.#|#.#',O:'.#.|#.#|#.#|#.#|.#.',P:'##.|#.#|##.|#..|#..',Q:'.#.|#.#|#.#|##.|.##',R:'##.|#.#|##.|#.#|#.#',S:'.##|#..|.#.|..#|##.',T:'###|.#.|.#.|.#.|.#.',U:'#.#|#.#|#.#|#.#|###',V:'#.#|#.#|#.#|#.#|.#.',W:'#.#|#.#|###|###|#.#',X:'#.#|#.#|.#.|#.#|#.#',Y:'#.#|#.#|.#.|.#.|.#.',Z:'###|..#|.#.|#..|###',
 0:'###|#.#|#.#|#.#|###',1:'.#.|##.|.#.|.#.|###',2:'##.|..#|.#.|#..|###',3:'##.|..#|.##|..#|##.',4:'#.#|#.#|###|..#|..#',5:'###|#..|##.|..#|##.',6:'.##|#..|###|#.#|###',7:'###|..#|.#.|.#.|.#.',8:'###|#.#|###|#.#|###',9:'###|#.#|###|..#|##.',
 '+':'...|.#.|###|.#.|...','-':'...|...|###|...|...','x':'...|#.#|.#.|#.#|...','=':'...|###|...|###|...','?':'##.|..#|.#.|...|.#.','%':'#.#|..#|.#.|#..|#.#','.':'...|...|...|...|.#.','/':'..#|..#|.#.|#..|#..','!':'.#.|.#.|.#.|...|.#.','_':'...|...|...|...|###','*':'#.#|.#.|###|.#.|#.#'};
const FTR={};Object.keys(FT).forEach(k=>FTR[k]=FT[k].split('|'));
const gl=(g,ch,x,y,col)=>{const r=FTR[String(ch).toUpperCase()];if(!r)return;r.forEach((row,yy)=>{for(let xx=0;xx<3;xx++)if(row[xx]==='#')rc(g,col,x+xx,y+yy,1,1)})};
const txt=(g,s,x,y,col)=>{[...String(s)].forEach((c,i)=>gl(g,c,x+i*4,y,col))};
/* ---------- shared builders ---------- */
const SPR={};
const trunk=(g,P,x,y,w,h)=>{rc(g,P.o,x-1,y,w+2,h);rc(g,P.t,x,y,w,h);rc(g,sh(P.t,.25),x,y,1,h);rc(g,sh(P.t,-.3),x+w-1,y,1,h)};
const cube=(g,P,x,y,s,col,ch,ink)=>{ // flat-face block with lit top and shaded side
 rc(g,P.o,x,y,s,s);rc(g,col,x+1,y+1,s-2,s-2);rc(g,sh(col,.3),x+1,y+1,s-2,1);rc(g,sh(col,.3),x+1,y+1,1,s-2);rc(g,sh(col,-.3),x+s-2,y+2,1,s-3);rc(g,sh(col,-.3),x+2,y+s-2,s-3,1);
 if(ch!=null&&s>=9)gl(g,ch,x+Math.floor((s-3)/2),y+Math.floor((s-5)/2),ink||P.o)};
const book=(g,P,x,y,w,h,col)=>{rc(g,P.o,x,y,w,h);rc(g,col,x+1,y+1,w-2,h-2);rc(g,sh(col,.3),x+1,y+1,w-2,1);rc(g,sh(col,-.3),x+w-2,y+1,1,h-2);if(h>=6){rc(g,P.w,x+1,y+2,w-2,1);rc(g,P.w,x+1,y+h-3,w-2,1)}};
const bookW=(g,P,x,y,w,h,col)=>{rc(g,P.o,x,y,w,h);rc(g,col,x+1,y+1,w-2,h-2);rc(g,sh(col,.3),x+1,y+1,1,h-2);rc(g,P.w,x+2,y+2,1,2);rc(g,sh(col,-.3),x+w-2,y+1,1,h-2)};
const crystal=(g,P,x,y,w,h,col)=>{const mid=Math.floor(w/2);for(let r=0;r<h;r++){const half=r<Math.floor(h*.3)?Math.max(0,Math.floor(mid*(r+1)/(h*.3))):mid,l=x+mid-half,wd=Math.min(w,half*2+(w%2?1:0));rc(g,P.o,l-1,y+r,wd+2,1);}
 for(let r=0;r<h;r++){const half=r<Math.floor(h*.3)?Math.max(0,Math.floor(mid*(r+1)/(h*.3))):mid,l=x+mid-half,wd=Math.min(w,half*2+(w%2?1:0));rc(g,col,l,y+r,wd,1);rc(g,sh(col,.35),l,y+r,Math.max(1,Math.floor(wd/3)),1);rc(g,sh(col,-.3),l+wd-Math.max(1,Math.floor(wd/4)),y+r,Math.max(1,Math.floor(wd/4)),1)}};
const rockb=(g,P,x,y,w,h,col)=>{blob(g,P.o,x+w/2,y+h/2+1,w/2,h/2);blob(g,col||P.b,x+w/2,y+h/2+1,w/2-1,h/2-1);blob(g,sh(col||P.b,.25),x+w/2-1,y+h/2,Math.max(1,w/2-3),Math.max(1,h/2-2));rc(g,sh(col||P.b,-.3),x+Math.floor(w*.55),y+h-2,Math.floor(w*.35),1)};
const canopy=(g,P,cx,cy,rx,ry,col)=>{blob(g,P.o,cx,cy,rx+1,ry+1);blob(g,col,cx,cy,rx,ry);blob(g,sh(col,.22),cx-Math.floor(rx/4),cy-Math.floor(ry/4),Math.max(1,Math.floor(rx*.62)),Math.max(1,Math.floor(ry*.6)));blob(g,sh(col,.4),cx-Math.floor(rx/3),cy-Math.floor(ry/2),Math.max(1,Math.floor(rx*.3)),Math.max(1,Math.floor(ry*.22)));
 for(let y=cy+Math.floor(ry*.35);y<=cy+ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-((y-cy)*(y-cy))/((ry+.5)*(ry+.5))))+.5);rc(g,sh(col,-.3),cx+Math.floor(w*.2),y,Math.max(1,w-Math.floor(w*.2)),1)}};
const plank=(g,P,x,y,w,h)=>{rc(g,P.o,x,y,w,h);rc(g,P.t,x+1,y+1,w-2,h-2);rc(g,sh(P.t,.25),x+1,y+1,w-2,1);rc(g,sh(P.t,-.25),x+1,y+h-2,w-2,1)};
const bigGl=(g,ch,x,y,s,col)=>{const r=FTR[String(ch).toUpperCase()];if(!r)return;r.forEach((row,yy)=>{for(let xx=0;xx<3;xx++)if(row[xx]==='#')rc(g,col,x+xx*s,y+yy*s,s,s)})};
const tri=(g,col,cx,y,h,base,top)=>{for(let r=0;r<h;r++){const w=Math.max(top||1,Math.round(base*(r+1)/h));rc(g,col,cx-Math.floor(w/2),y+r,w,1)}};
const pip=(g,col,x,y)=>rc(g,col,x,y,1,1);
/* ================= MATH PROPS ================= */
SPR.abtree=P=>{const[c,g]=cv(24,32);trunk(g,P,10,20,4,12);rc(g,P.o,7,30,10,2);rc(g,P.t,8,30,8,1);canopy(g,P,12,11,11,10,P.l);
 const cols=[P.d,P.e,P.f,P.w];for(let r=0;r<4;r++){const y=4+r*5;for(let x=2;x<23;x+=3){if(inBlob(x,y,12,11,10,9)&&inBlob(x+1,y+2,12,11,10,9)){rc(g,P.o,x,y,3,3);rc(g,cols[(x/3+r)%4|0],x,y,2,2);rc(g,P.w,x,y,1,1)}}}
 return c};
SPR.numblocks=P=>{const[c,g]=cv(22,30);cube(g,P,6,18,11,P.d,3);cube(g,P,1,19,10,P.e,2);cube(g,P,10,8,10,P.f,5);cube(g,P,3,9,8,P.b,1);return c};
SPR.dotstone=(P,n)=>{n=n||5;const[c,g]=cv(18,14);rockb(g,P,1,1,16,12,P.b);const at={1:[[8,6]],2:[[5,5],[11,7]],3:[[4,4],[8,6],[12,8]],4:[[5,4],[11,4],[5,8],[11,8]],5:[[5,4],[11,4],[8,6],[5,8],[11,8]],6:[[5,3],[8,3],[11,3],[5,8],[8,8],[11,8]]}[n]||[];at.forEach(([x,y])=>{rc(g,P.o,x,y,2,2);pip(g,sh(P.b,-.5),x,y)});at.forEach(([x,y])=>rc(g,P.o,x,y,2,2));return c};
SPR.dominoes=P=>{const[c,g]=cv(26,28);const dom=(x,y,a,b)=>{rc(g,P.o,x,y,10,20);rc(g,P.w,x+1,y+1,8,18);rc(g,sh(P.w,-.12),x+8,y+1,1,18);rc(g,P.o,x+1,y+10,8,1);const pp=(ox,oy,n)=>{const at={1:[[4,4]],2:[[2,2],[6,6]],3:[[2,2],[4,4],[6,6]],4:[[2,2],[6,2],[2,6],[6,6]],5:[[2,2],[6,2],[4,4],[2,6],[6,6]],6:[[2,2],[6,2],[2,4],[6,4],[2,6],[6,6]]}[n];at.forEach(([px,py])=>rc(g,P.o,x+ox+px-1,y+oy+py-1,2,2))};pp(1,1,a);pp(1,11,b)};
 dom(1,8,3,5);dom(14,8,6,2);rc(g,P.d,0,27,26,1);return c};
SPR.dicestump=P=>{const[c,g]=cv(18,18);cube(g,P,2,3,14,P.w,null);const r=(x,y)=>rc(g,P.o,x,y,2,2);r(5,6);r(11,6);r(8,9);r(5,12);r(11,12);rc(g,sh(P.o,.4),1,17,16,1);return c};
SPR.lilypad=(P,n)=>{const[c,g]=cv(22,10);blob(g,P.o,11,5,10,4);blob(g,P.l,11,5,9,3);blob(g,sh(P.l,.25),9,4,6,2);rc(g,P.o,11,5,10,1);rc(g,P.water||'#2f6a78',12,5,9,1);if(n!=null)txt(g,String(n),9,2,P.o);return c};
SPR.reeds=P=>{const[c,g]=cv(16,28);[[3,8,20,P.l],[7,2,26,sh(P.l,-.2)],[11,6,22,P.l]].forEach(([x,y,h,col])=>{rc(g,P.o,x-1,y,3,h);rc(g,col,x,y,1,h)});[[3,3,5],[7,0,6],[11,1,6]].forEach(([x,y,h])=>{rc(g,P.o,x-1,y,3,h);rc(g,P.t,x,y+1,1,h-2)});return c};
SPR.frog=P=>{const[c,g]=cv(14,10);blob(g,P.o,7,6,6,3);blob(g,P.l,7,6,5,2);blob(g,sh(P.l,.25),6,5,3,1);rc(g,P.o,2,1,3,3);rc(g,P.o,9,1,3,3);rc(g,P.w,3,2,1,1);rc(g,P.w,10,2,1,1);rc(g,P.l,3,3,1,1);rc(g,P.l,10,3,1,1);rc(g,P.d,6,7,3,1);return c};
SPR.pier=P=>{const[c,g]=cv(40,26);for(let i=0;i<4;i++){rc(g,P.o,3+i*11,10,4,16);rc(g,P.t,4+i*11,10,2,16);}plank(g,P,0,8,40,4);for(let i=0;i<5;i++){rc(g,P.o,i*10,5,1,3);rc(g,P.w,i*10,6,1,2);} [0,10,20].forEach((n,i)=>{});txt(g,'0',1,0,P.w);txt(g,'1',11,0,P.w);txt(g,'2',21,0,P.w);txt(g,'3',31,0,P.w);rc(g,P.o,38,0,2,8);rc(g,P.d,34,0,4,3);return c};
SPR.unit=P=>{const[c,g]=cv(8,8);cube(g,P,0,0,8,P.d,null);return c};
SPR.rod=P=>{const[c,g]=cv(8,30);rc(g,P.o,0,0,8,30);rc(g,P.e,1,1,6,28);for(let y=0;y<10;y++){rc(g,sh(P.e,.3),1,1+y*3,6,1);rc(g,sh(P.e,-.3),1,3+y*3,6,1)}rc(g,P.o,1,0,6,1);return c};
SPR.flat=P=>{const[c,g]=cv(26,26);rc(g,P.o,0,0,26,26);rc(g,P.f,1,1,24,24);for(let i=0;i<10;i++){rc(g,sh(P.f,-.3),1+i*2.4|0,1,1,24);rc(g,sh(P.f,-.3),1,1+i*2.4|0,24,1)}rc(g,sh(P.f,.3),1,1,24,1);rc(g,P.o,10,26,6,0);return c};
SPR.bigcube=P=>{const[c,g]=cv(40,40);const S=28,ox=1,oy=10;rc(g,P.o,ox,oy,S+2,S+2);rc(g,P.f,ox+1,oy+1,S,S);for(let i=0;i<=10;i++){const p=Math.round(i*S/10);rc(g,sh(P.f,-.35),ox+1+p,oy+1,1,S);rc(g,sh(P.f,-.35),ox+1,oy+1+p,S,1)}
 for(let r=0;r<9;r++){rc(g,P.o,ox+S+2+Math.min(r,9),oy-r+1,1,S+2);}rc(g,P.o,ox+S+2,oy+S+2,10,1);for(let r=0;r<9;r++){rc(g,sh(P.f,-.45),ox+S+2+r,oy+1-r+1,1,S);}for(let r=0;r<9;r++){rc(g,sh(P.f,.3),ox+r+1,oy-r,S+1,1)}rc(g,P.o,ox+9,oy-9,S+3,1);rc(g,P.o,ox+1,oy,9,0);return c};
SPR.appletree=P=>{const[c,g]=cv(26,30);trunk(g,P,11,19,4,11);rc(g,P.o,8,28,10,2);rc(g,P.t,9,28,8,1);canopy(g,P,13,10,12,9,P.l);for(let r=0;r<3;r++)for(let q=0;q<4;q++){const x=4+q*5,y=4+r*5;if(inBlob(x,y,13,10,11,8)&&inBlob(x+2,y+2,13,10,11,8)){rc(g,P.o,x,y,3,3);rc(g,P.d,x,y,2,2);rc(g,P.w,x,y,1,1)}}return c};
SPR.crate=(P,n)=>{const[c,g]=cv(18,16);rc(g,P.o,0,0,18,16);rc(g,P.t,1,1,16,14);rc(g,sh(P.t,.25),1,1,16,1);rc(g,sh(P.t,-.3),1,14,16,1);rc(g,sh(P.t,-.2),0,7,0,0);for(let r=0;r<3;r++)for(let q=0;q<3;q++){const x=2+q*5,y=2+r*4;rc(g,P.o,x,y,4,3);rc(g,P.d,x,y,3,2);pip(g,P.w,x,y)}return c};
SPR.scarecrow=P=>{const[c,g]=cv(20,30);rc(g,P.o,9,8,3,22);rc(g,P.t,10,8,1,22);rc(g,P.o,1,12,18,3);rc(g,P.t,2,13,16,1);for(let i=0;i<3;i++){rc(g,P.d,2+i*5,15,3,5);}rc(g,P.o,5,14,10,8);rc(g,P.d,6,15,8,6);rc(g,P.e,6,15,1,6);rc(g,P.e,13,15,1,6);rc(g,P.o,6,2,8,7);rc(g,P.w,7,3,6,5);rc(g,P.o,8,5,1,1);rc(g,P.o,11,5,1,1);rc(g,P.o,4,1,12,2);rc(g,P.f,5,0,10,1);rc(g,P.o,9,7,2,1);bigGl(g,'X',7,16,1,P.w);return c};
SPR.windmill=P=>{const[c,g]=cv(40,44);for(let r=0;r<28;r++){const w=12-Math.floor(r*4/28);rc(g,P.o,20-Math.floor(w/2)-1,16+r,w+2,1)}for(let r=0;r<28;r++){const w=12-Math.floor(r*4/28);rc(g,P.w,20-Math.floor(w/2),16+r,w,1);rc(g,sh(P.w,-.2),20+Math.floor(w/2)-3,16+r,3,1);if(r%4===0)rc(g,sh(P.w,-.35),20-Math.floor(w/2),16+r,w,1)}
 rc(g,P.o,17,34,6,10);rc(g,P.t,18,35,4,9);rc(g,P.o,14,12,12,5);rc(g,P.d,15,13,10,3);rc(g,sh(P.d,.3),15,13,10,1);
 const bl=(dx,dy)=>{for(let k=2;k<=15;k++){const x=20+dx*k,y=15+dy*k;rc(g,P.o,x-2,y-2,5,5)}};const bf=(dx,dy)=>{for(let k=2;k<=15;k++){const x=20+dx*k,y=15+dy*k;rc(g,P.c,x-1,y-1,3,3)}};[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([x,y])=>bl(x,y));[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([x,y])=>bf(x,y));rc(g,P.o,18,13,5,5);rc(g,P.d,19,14,3,3);rc(g,P.w,19,14,1,1);return c};
SPR.prism=P=>{const[c,g]=cv(24,24);for(let r=0;r<22;r++){const w=Math.max(2,Math.round(22*(r+1)/22)),x=12-Math.floor(w/2);rc(g,P.o,x-1,r+1,w+2,1)}for(let r=0;r<22;r++){const w=Math.max(2,Math.round(22*(r+1)/22)),x=12-Math.floor(w/2);rc(g,P.c,x,r+1,w,1);rc(g,sh(P.c,.5),x,r+1,Math.max(1,Math.floor(w/4)),1);rc(g,sh(P.b,-.1),x+w-Math.max(1,Math.floor(w/3)),r+1,Math.max(1,Math.floor(w/3)),1)}rc(g,P.o,2,23,20,1);return c};
SPR.crystals=P=>{const[c,g]=cv(22,26);crystal(g,P,1,10,7,15,P.d);crystal(g,P,13,12,7,13,P.e);crystal(g,P,7,2,8,23,P.c);return c};
SPR.cubepyr=P=>{const[c,g]=cv(26,18);cube(g,P,1,5,12,P.d,null);for(let r=0;r<12;r++){const w=Math.max(2,Math.round(11*(r+1)/12));rc(g,P.o,19-Math.floor(w/2)-1,5+r-1+1,w+2,1)}for(let r=0;r<12;r++){const w=Math.max(2,Math.round(11*(r+1)/12));rc(g,r%2?P.e:sh(P.e,.15),19-Math.floor(w/2),6+r-1+1,w,1)}return c};
SPR.pietree=P=>{const[c,g]=cv(20,20);ball(g,10,10,8,8,{o:P.o,a:sh(P.b,-.3),b:P.b,c:sh(P.b,.2)});const wedge=(a0,a1)=>{for(let y=0;y<20;y++)for(let x=0;x<20;x++){const dx=x-9.5,dy=y-9.5,d=Math.hypot(dx,dy);if(d>7.5)continue;let a=Math.atan2(dy,dx);if(a<0)a+=Math.PI*2;if(a>=a0&&a<a1)rc(g,P.d,x,y,1,1)}};wedge(0,Math.PI/2);rc(g,P.o,10,2,1,16);rc(g,P.o,2,10,16,1);return c};
SPR.fracsign=(P,n,d)=>{const[c,g]=cv(18,26);rc(g,P.o,8,14,3,12);rc(g,P.t,9,14,1,12);rc(g,P.o,1,2,16,13);rc(g,P.w,2,3,14,11);rc(g,sh(P.w,-.15),2,13,14,1);gl(g,n||1,7,4,P.o);rc(g,P.o,5,9,8,1);gl(g,d||2,7,10,P.o);rc(g,P.d,1,2,16,1);return c};
SPR.fraclog=P=>{const[c,g]=cv(30,12);rc(g,P.o,0,0,30,12);for(let i=0;i<4;i++){rc(g,i<3?P.e:P.t,1+i*7,1,7,10);rc(g,sh(i<3?P.e:P.t,.25),1+i*7,1,7,1);rc(g,P.o,i*7,0,1,12)}rc(g,P.o,29,0,1,12);return c};
SPR.fallcliff=P=>{const[c,g]=cv(44,40);rc(g,P.o,0,6,44,34);rc(g,sh(P.a,-.25),1,8,42,32);rc(g,P.a,1,7,42,33);rc(g,P.b,1,7,42,2);rc(g,sh(P.a,-.4),1,20,42,1);rc(g,sh(P.a,-.4),1,29,42,1);for(let i=0;i<3;i++){const x=9+i*13;rc(g,P.o,x-1,9,7,28);rc(g,P.e,x,9,5,28);rc(g,P.w,x+1,9,1,28);rc(g,sh(P.e,-.25),x+4,9,1,28);for(let k=0;k<28;k+=4)rc(g,P.w,x+(k%8?3:2),11+k,1,2);rc(g,P.w,x-3,34,11,6);rc(g,P.e,x-2,36,9,1);rc(g,P.c,x-1,35,7,1)}for(let y=10;y<38;y+=6){rc(g,P.a,2+(y%12),y,5,1);rc(g,P.a,30+(y%9),y+2,6,1)}return c};
SPR.sack=P=>{const[c,g]=cv(14,14);return c};
SPR.balance=P=>{const[c,g]=cv(22,22);rc(g,P.o,10,2,3,19);rc(g,P.b,11,3,1,18);rc(g,P.o,3,3,17,3);rc(g,P.c,4,4,15,1);rc(g,P.o,6,19,11,3);rc(g,P.b,7,20,9,1);[[2,14],[16,12]].forEach(([x,y])=>{rc(g,P.o,x+2,5,1,y-4);rc(g,P.o,x+5,5,1,y-4);rc(g,P.o,x,y,8,3);rc(g,P.e,x+1,y,6,2);rc(g,sh(P.e,.3),x+1,y,6,1)});rc(g,P.d,4,10,3,3);rc(g,P.d,17,8,3,3);return c};
SPR.buoy=P=>{const[c,g]=cv(14,20);rc(g,P.o,6,0,2,5);rc(g,P.d,6,0,2,2);blob(g,P.o,7,12,7,6);blob(g,P.w,7,12,6,5);rc(g,P.d,2,9,10,2);rc(g,P.d,3,13,8,2);blob(g,sh(P.w,.3),5,10,2,1);gl(g,'%',5,8,P.o);return c};
SPR.barrel=P=>{const[c,g]=cv(14,16);rc(g,P.o,1,0,12,16);rc(g,P.o,0,3,14,10);rc(g,P.t,2,1,10,14);rc(g,P.t,1,4,12,8);rc(g,sh(P.t,.25),2,1,2,14);rc(g,sh(P.t,-.3),10,2,2,12);rc(g,P.o,0,4,14,1);rc(g,P.o,0,11,14,1);rc(g,P.c,1,5,12,1);rc(g,P.c,1,12,12,1);return c};
SPR.lighthouse=P=>{const[c,g]=cv(22,50);for(let r=0;r<36;r++){const w=12+Math.floor(r*5/36);rc(g,P.o,11-Math.floor(w/2)-1,12+r,w+2,1)}for(let r=0;r<36;r++){const w=12+Math.floor(r*5/36),x=11-Math.floor(w/2),band=Math.floor(r/9)%2;rc(g,band?P.d:P.w,x,12+r,w,1);rc(g,sh(band?P.d:P.w,-.25),x+w-3,12+r,3,1);rc(g,sh(band?P.d:P.w,.25),x,12+r,2,1)}
 rc(g,P.o,4,10,14,3);rc(g,P.b,5,11,12,1);rc(g,P.o,6,3,10,8);rc(g,P.f,7,4,8,6);rc(g,P.w,8,5,3,3);rc(g,P.o,5,0,12,4);rc(g,P.d,6,1,10,2);rc(g,P.o,9,40,4,8);rc(g,P.a,10,41,2,7);return c};
SPR.mincart=P=>{const[c,g]=cv(22,16);rc(g,P.o,1,3,20,9);rc(g,P.b,2,4,18,7);rc(g,P.c,2,4,18,1);rc(g,P.a,2,10,18,1);rc(g,P.o,0,2,22,2);rc(g,P.c,1,3,20,1);for(let i=0;i<5;i++)blob(g,P.e,4+i*3,2,1,1);rc(g,P.o,3,12,5,4);rc(g,P.o,14,12,5,4);rc(g,P.a,4,13,3,2);rc(g,P.a,15,13,3,2);rc(g,P.w,8,6,6,2);return c};
SPR.thermo=P=>{const[c,g]=cv(10,28);rc(g,P.o,3,0,5,22);rc(g,P.w,4,1,3,20);rc(g,P.d,5,12,1,10);blob(g,P.o,5,23,4,4);blob(g,P.d,5,23,3,3);rc(g,P.w,4,22,1,1);for(let y=2;y<20;y+=3)rc(g,P.o,8,y,2,1);return c};
SPR.stalag=P=>{const[c,g]=cv(16,26);crystal(g,P,2,6,12,19,P.b);rc(g,P.e,6,4,4,8);rc(g,sh(P.e,.4),6,4,1,8);return c};
SPR.minusgate=P=>{const[c,g]=cv(34,36);rc(g,P.o,0,4,6,32);rc(g,P.t,1,4,4,32);rc(g,sh(P.t,.25),1,4,1,32);rc(g,P.o,28,4,6,32);rc(g,P.t,29,4,4,32);rc(g,sh(P.t,-.3),32,4,1,32);rc(g,P.o,0,0,34,6);rc(g,P.t,1,1,32,4);rc(g,sh(P.t,.25),1,1,32,1);rc(g,P.a,6,6,22,30);rc(g,sh(P.a,-.4),8,8,18,28);rc(g,P.o,10,12,14,5);rc(g,P.d,11,13,12,3);rc(g,sh(P.d,.4),11,13,12,1);rc(g,P.e,15,24,4,4);rc(g,sh(P.e,.5),15,24,2,2);return c};
SPR.tablet=P=>{const[c,g]=cv(18,26);rc(g,P.o,1,2,16,24);rc(g,P.b,2,3,14,22);for(let x=2;x<16;x++)rc(g,P.b,x,2-(x%5?0:0),1,1);rc(g,P.c,2,3,14,1);rc(g,P.c,2,3,1,22);rc(g,P.a,15,4,1,21);rc(g,P.o,3,0,12,3);rc(g,P.b,4,1,10,2);gl(g,'X',3,6,P.d);gl(g,'+',7,6,P.d);gl(g,'2',11,6,P.d);gl(g,'=',3,13,P.d);gl(g,'?',7,13,P.e);rc(g,P.l,2,22,14,3);rc(g,P.l,4,19,2,3);return c};
SPR.rubcol=P=>{const[c,g]=cv(14,28);rc(g,P.o,1,0,12,28);rc(g,P.b,2,1,10,26);rc(g,P.c,2,1,2,26);rc(g,P.a,10,1,2,26);rc(g,P.o,2,10,10,1);rc(g,P.o,2,18,10,1);rc(g,P.l,2,4,2,12);rc(g,P.l,4,8,2,10);rc(g,P.l,9,16,3,2);rc(g,P.o,0,0,14,3);rc(g,P.c,1,1,12,1);rc(g,P.o,0,25,14,3);for(let x=1;x<13;x+=2)rc(g,P.o,x,10,1,0);for(let x=0;x<14;x++)if(x%3===0)rc(g,'rgba(0,0,0,0)',x,0,1,1);return c};
SPR.mystery=P=>{const[c,g]=cv(16,16);cube(g,P,0,0,16,P.d,null);rc(g,P.o,1,5,14,1);rc(g,P.f,6,0,0,0);bigGl(g,'?',5,4,2,P.w);rc(g,P.o,5,3,6,0);return c};
SPR.zig=P=>{const[c,g]=cv(46,32);for(let i=0;i<5;i++){const w=44-i*8,y=i*6+2;rc(g,P.o,(46-w)/2-1,y-1,w+2,8);rc(g,i%2?P.b:sh(P.b,.1),(46-w)/2,y,w,6);rc(g,P.c,(46-w)/2,y,w,1);rc(g,P.a,(46+w)/2-4,y,4,6);for(let x=(46-w)/2+3;x<(46+w)/2-4;x+=6)rc(g,P.a,x,y+3,3,1)}rc(g,P.o,19,22,8,10);rc(g,sh(P.a,-.6),20,23,6,9);rc(g,P.d,17,0,12,3);gl(g,'=',20,0,P.o);rc(g,P.o,6,29,2,3);rc(g,P.l,6,28,6,2);rc(g,P.l,36,29,6,2);return c};
SPR.clocktower=P=>{const[c,g]=cv(22,52);rc(g,P.o,3,16,16,36);rc(g,P.b,4,17,14,35);rc(g,P.c,4,17,3,35);rc(g,P.a,15,17,3,35);for(let y=20;y<50;y+=5){rc(g,P.a,5,y,12,1)}rc(g,P.o,8,42,6,10);rc(g,sh(P.a,-.5),9,43,4,9);blob(g,P.o,11,14,10,10);blob(g,P.w,11,14,8,8);rc(g,P.o,11,8,1,7);rc(g,P.o,11,14,5,1);for(const[x,y]of[[11,7],[11,21],[4,14],[18,14]])rc(g,P.o,x,y,1,1);rc(g,P.d,10,13,3,3);tri(g,P.o,11,0,5,10,1);tri(g,P.d,11,1,4,8,1);rc(g,P.o,1,26,3,3);rc(g,P.f,1,27,2,1);return c};
SPR.sundial=P=>{const[c,g]=cv(20,14);rc(g,P.o,4,9,12,5);rc(g,P.b,5,10,10,3);rc(g,P.c,5,10,10,1);rc(g,P.o,1,5,18,5);rc(g,P.c,2,6,16,3);rc(g,P.w,2,6,16,1);for(let i=0;i<5;i++)rc(g,P.o,3+i*3,7,1,2);for(let k=0;k<6;k++)rc(g,P.d,10+k,5-Math.floor(k/1.4),1,Math.floor(k/1.4)+3-Math.floor(k/1.4)+1);rc(g,P.o,10,0,1,5);return c};
SPR.coins=P=>{const[c,g]=cv(18,16);const coin=(x,y)=>{rc(g,P.o,x,y,11,5);rc(g,P.f,x+1,y+1,9,3);rc(g,sh(P.f,.4),x+1,y+1,9,1);rc(g,sh(P.f,-.3),x+1,y+3,9,1)};coin(2,11);coin(5,9);coin(1,7);coin(3,3);coin(6,5);blob(g,P.o,9,8,0,0);return c};
SPR.hourglass=P=>{const[c,g]=cv(26,40);rc(g,P.o,2,0,22,4);rc(g,P.t,3,1,20,2);rc(g,P.o,2,36,22,4);rc(g,P.t,3,37,20,2);rc(g,P.o,3,4,2,32);rc(g,P.o,21,4,2,32);for(let r=0;r<16;r++){const w=Math.max(2,Math.round(18*(1-r/16)));rc(g,P.o,13-Math.floor(w/2)-1,4+r,w+2,1);rc(g,P.o,13-Math.floor(w/2)-1,35-r,w+2,1)}for(let r=0;r<15;r++){const w=Math.max(1,Math.round(18*(1-r/16)));rc(g,'#c8e0e8',13-Math.floor(w/2),5+r,w,1);rc(g,'#c8e0e8',13-Math.floor(w/2),34-r,w,1)}for(let r=0;r<8;r++){const w=Math.max(1,Math.round(16*(r+1)/8));rc(g,P.d,13-Math.floor(w/2),27+r,w,1)}for(let r=0;r<5;r++){const w=Math.max(1,Math.round(14*(1-r/6)));rc(g,P.d,13-Math.floor(w/2),5+r+6,w,1)}rc(g,P.d,13,17,1,10);return c};
SPR.spire=P=>{const[c,g]=cv(14,52);rc(g,P.o,4,6,6,46);rc(g,P.b,5,7,4,45);rc(g,P.c,5,7,1,45);rc(g,P.a,8,7,1,45);for(let y=14;y<48;y+=8){rc(g,P.f,5,y,4,2);rc(g,P.o,3,y-1,8,1)}tri(g,P.o,7,0,8,10,1);tri(g,P.c,7,1,6,6,1);rc(g,P.o,2,48,10,4);rc(g,P.a,3,49,8,3);return c};
SPR.numcrystal=(P,ch)=>{const[c,g]=cv(14,26);crystal(g,P,1,1,12,24,P.d);rc(g,P.o,3,10,8,7);gl(g,ch==null?'7':ch,6,11,P.w);return c};
SPR.pistone=P=>{const[c,g]=cv(22,22);rc(g,P.o,1,1,20,6);rc(g,P.c,2,2,18,4);rc(g,P.o,3,7,4,15);rc(g,P.b,4,7,2,14);rc(g,P.o,14,7,4,15);rc(g,P.b,15,7,2,14);rc(g,P.a,2,5,18,1);rc(g,P.d,5,3,0,0);return c};
SPR.infinity=P=>{const[c,g]=cv(40,22);const lp=(cx,col)=>{for(let y=0;y<22;y++)for(let x=0;x<20;x++){const dx=(x-9.5)/9.5,dy=(y-10.5)/10,d=Math.sqrt(dx*dx+dy*dy);if(d<=1&&d>=.62)rc(g,d>.86||d<.7?P.o:col,cx+x,y,1,1)}};lp(0,P.d);lp(18,P.e);rc(g,P.f,18,9,4,4);rc(g,P.o,18,8,4,1);rc(g,P.o,18,13,4,1);return c};
/* ---------- more landmarks ---------- */
SPR.abacus=P=>{const[c,g]=cv(46,42);rc(g,P.o,0,0,46,5);rc(g,P.t,1,1,44,3);rc(g,sh(P.t,.3),1,1,44,1);rc(g,P.o,0,37,46,5);rc(g,P.t,1,38,44,3);rc(g,sh(P.t,-.3),1,40,44,1);rc(g,P.o,0,0,5,42);rc(g,P.t,1,1,3,40);rc(g,sh(P.t,.3),1,1,1,40);rc(g,P.o,41,0,5,42);rc(g,P.t,42,1,3,40);rc(g,sh(P.t,-.3),44,1,1,40);
 const cols=[P.d,P.e,P.f,P.w,P.b];for(let r=0;r<4;r++){const y=8+r*8;rc(g,P.o,5,y+3,36,1);rc(g,sh(P.a,.2),5,y+3,36,0);let x=6;const n=5+r%2;for(let i=0;i<n;i++){rc(g,P.o,x,y,5,7);rc(g,cols[(i+r)%5],x+1,y+1,3,5);rc(g,sh(cols[(i+r)%5],.4),x+1,y+1,1,5);x+=5}const gap=3+r;x=40-(8-n)*4-0;}
 return c};
SPR.domrun=P=>{const[c,g]=cv(54,40);const hs=[12,16,20,25,30,36];hs.forEach((h,i)=>{const x=1+i*9,y=40-h,w=7;rc(g,P.o,x,y,w+1,h);rc(g,P.w,x+1,y+1,w-1,h-2);rc(g,sh(P.w,-.15),x+w-2,y+1,1,h-2);rc(g,P.o,x+1,y+Math.floor(h/2),w-1,1);const pp=(oy,n)=>{const at=n===1?[[3,0]]:n===2?[[1,0],[5,0]]:[[1,0],[3,0],[5,0]];at.forEach(([px])=>rc(g,i%2?P.d:P.o,x+1+px,oy,2,2))};pp(y+3,1+i%3);pp(y+Math.floor(h/2)+3,3-i%3)});rc(g,P.d,0,39,54,1);return c};
SPR.pieboulder=P=>{const[c,g]=cv(20,18);rockb(g,P,0,2,20,15,P.b);const cx=10,cy=10;for(let y=0;y<18;y++)for(let x=0;x<20;x++){const dx=x+.5-cx,dy=y+.5-cy,d=Math.hypot(dx,dy);if(d>6.5||d<0)continue;let a=Math.atan2(dy,dx);if(a<0)a+=Math.PI*2;rc(g,a<Math.PI/2*1?P.d:a<Math.PI?P.w:a<Math.PI*1.5?P.w:P.w,x,y,1,1)}for(let y=0;y<18;y++)for(let x=0;x<20;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d>6.5&&d<=7.5&&(x+y)%1===0&&false)rc(g,P.o,x,y,1,1)}rc(g,P.o,10,3,1,15);rc(g,P.o,3,10,15,1);return c};
SPR.prismbig=P=>{const[c,g]=cv(56,46);for(let r=0;r<44;r++){const w=Math.max(2,Math.round(34*(r+1)/44)),x=17-Math.floor(w/2);rc(g,P.o,x-1,r+1,w+2,1)}for(let r=0;r<44;r++){const w=Math.max(2,Math.round(34*(r+1)/44)),x=17-Math.floor(w/2);rc(g,P.c,x,r+1,w,1);rc(g,'#ffffff',x,r+1,Math.max(1,Math.floor(w/6)),1);rc(g,P.b,x+w-Math.max(1,Math.floor(w/3)),r+1,Math.max(1,Math.floor(w/3)),1)}rc(g,P.o,0,45,36,1);
 const rb=[P.d,P.f,'#8ac888',P.e,'#8a8ae0'];rb.forEach((col,i)=>{for(let k=0;k<20;k++){rc(g,col,34+k,30+i*2-Math.floor(k/4)*0+Math.floor(k*(i-2)/6),1,2)}});return c};
SPR.infspire=P=>{const[c,g]=cv(46,56);rc(g,P.o,19,22,8,34);rc(g,P.b,20,22,6,34);rc(g,P.c,20,22,1,34);rc(g,P.a,24,22,2,34);for(let y=28;y<54;y+=7){rc(g,P.f,20,y,6,2);rc(g,P.o,18,y-1,10,1)}rc(g,P.o,15,52,16,4);rc(g,P.a,16,53,14,3);
 const lp=(cx,col)=>{for(let y=0;y<20;y++)for(let x=0;x<24;x++){const dx=(x-11.5)/11.5,dy=(y-9.5)/9.5,d=Math.sqrt(dx*dx+dy*dy);if(d<=1&&d>=.66)rc(g,d>.88||d<.72?P.o:col,cx+x,y,1,1)}};lp(0,P.d);lp(22,P.e);rc(g,P.w,22,9,2,2);return c};
SPR.storycastle=P=>{const[c,g]=cv(50,50);const roof=(x,y,w,col)=>{rc(g,P.o,x,y,w,10);rc(g,col,x+1,y+1,w-2,8);rc(g,P.w,x+2,y+2,w-4,1);rc(g,P.w,x+2,y+5,w-4,1);rc(g,P.o,x+Math.floor(w/2),y,1,10);rc(g,sh(col,-.3),x+1,y+8,w-2,1)};
 rc(g,P.o,1,26,16,24);rc(g,P.w,2,27,14,23);rc(g,sh(P.w,-.2),11,27,5,23);roof(0,16,18,P.d);rc(g,P.o,32,22,16,28);rc(g,P.w,33,23,14,27);rc(g,sh(P.w,-.2),42,23,5,27);roof(31,12,18,P.e);
 rc(g,P.o,14,18,22,32);rc(g,P.w,15,19,20,31);rc(g,sh(P.w,-.2),30,19,5,31);roof(13,6,24,P.d);rc(g,P.o,24,0,2,7);rc(g,P.f,26,0,6,4);rc(g,P.o,20,36,10,14);rc(g,P.e,21,37,8,13);rc(g,P.o,24,37,1,13);rc(g,P.o,19,26,5,6);rc(g,P.f,20,27,3,4);rc(g,P.o,27,26,5,6);rc(g,P.f,28,27,3,4);rc(g,P.f,6,34,3,5);rc(g,P.f,38,34,3,5);return c};
/* ================= SPELLING PROPS ================= */
SPR.letterstone=(P,ch)=>{const[c,g]=cv(16,16);rockb(g,P,0,0,16,15,P.b);rc(g,P.a,2,12,12,1);bigGl(g,ch||'A',4,4,2,sh(P.b,-.55));bigGl(g,ch||'A',4,3,2,sh(P.b,.5));return c};
SPR.alphablocks=P=>{const[c,g]=cv(24,30);cube(g,P,7,19,11,P.d,'B',P.w);cube(g,P,1,20,10,P.e,'A',P.w);cube(g,P,11,9,10,P.f,'C',P.w);cube(g,P,2,10,8,P.b,'D',P.w);return c};
SPR.flower=P=>{const[c,g]=cv(12,18);rc(g,P.o,5,8,2,10);rc(g,P.l,5,8,1,10);rc(g,P.l,6,12,3,1);blob(g,P.o,6,5,5,5);blob(g,P.d,6,5,4,4);blob(g,P.w,6,5,2,2);return c};
SPR.vowelgem=(P,ch,col)=>{const[c,g]=cv(14,24);crystal(g,P,1,1,12,22,col||P.d);rc(g,P.o,3,9,8,7);gl(g,ch||'A',6,10,P.w);return c};
SPR.echorock=P=>{const[c,g]=cv(22,18);rockb(g,P,0,3,12,13,P.b);rockb(g,P,10,0,12,16,sh(P.b,.12));for(let i=0;i<2;i++){rc(g,P.w,18+i,4,1,1)}rc(g,P.c,4,1,0,0);return c};
SPR.vowels5=P=>{const[c,g]=cv(46,36);const cols=[P.d,P.e,P.f,P.b,P.c],h=[22,28,34,26,20];'AEIOU'.split('').forEach((ch,i)=>{const x=i*9,H=h[i];crystal(g,P,x,36-H,9,H,cols[i]);rc(g,P.o,x+1,36-H+Math.floor(H/2)-2,7,7);gl(g,ch,x+3,36-H+Math.floor(H/2)-1,P.w)});return c};
SPR.wandtree=P=>{const[c,g]=cv(26,34);trunk(g,P,11,18,4,16);rc(g,P.o,8,32,10,2);rc(g,P.t,9,32,8,1);canopy(g,P,13,10,11,9,P.l);for(let i=0;i<5;i++){const[x,y]=[[4,6],[10,3],[18,7],[7,12],[16,13]][i];rc(g,P.w,x,y,1,1);rc(g,P.f,x+1,y,1,1);rc(g,P.f,x,y+1,1,1)}rc(g,P.o,12,0,3,5);rc(g,P.f,13,0,1,4);gl(g,'E',12,22,P.w);return c};
SPR.spellbook=P=>{const[c,g]=cv(20,14);rc(g,P.o,1,5,18,8);rc(g,P.d,2,6,16,6);rc(g,P.w,3,6,14,1);rc(g,sh(P.d,-.3),2,11,16,1);rc(g,P.o,0,12,20,2);rc(g,P.t,1,12,18,1);rc(g,P.o,2,1,16,6);rc(g,P.w,3,2,6,4);rc(g,P.w,10,2,7,4);rc(g,P.o,9,1,1,6);rc(g,P.f,5,3,2,0);rc(g,P.f,12,3,3,1);rc(g,P.f,12,5,2,0);return c};
SPR.bigetree=P=>{const[c,g]=cv(40,46);trunk(g,P,17,26,6,20);rc(g,P.o,13,44,14,2);rc(g,P.t,14,44,12,1);canopy(g,P,20,14,19,13,P.l);bigGl(g,'E',14,6,4,sh(P.l,.55));bigGl(g,'E',14,7,4,sh(P.l,-.4));for(let i=0;i<8;i++){const[x,y]=[[4,10],[8,22],[30,8],[34,18],[27,24],[12,24],[22,4],[35,12]][i];rc(g,P.w,x,y,1,1);rc(g,P.f,x+1,y,1,1);rc(g,P.f,x,y+1,1,1);rc(g,P.f,x-1,y,1,1);rc(g,P.f,x,y-1,1,1)}return c};
SPR.ghostletter=(P,ch)=>{const[c,g]=cv(14,18);const gc=P.w,r=FTR[String(ch||'K').toUpperCase()];r.forEach((row,yy)=>{for(let xx=0;xx<3;xx++)if(row[xx]==='#'){for(let a=0;a<3;a++)for(let b=0;b<3;b++){if((a+b+xx+yy)%2===0)rc(g,gc,1+xx*3+a,1+yy*3+b,1,1);else if(a===1&&b===1)rc(g,sh(gc,-.3),1+xx*3+a,1+yy*3+b,1,1)}}});for(let x=1;x<12;x++)if(x%2)rc(g,sh(gc,-.15),x,17,1,1);return c};
SPR.swamplog=P=>{const[c,g]=cv(30,10);rc(g,P.o,1,2,28,7);rc(g,P.t,2,3,26,5);rc(g,sh(P.t,.25),2,3,26,1);rc(g,sh(P.t,-.3),2,7,26,1);blob(g,P.o,2,5,2,3);blob(g,sh(P.t,.3),2,5,1,2);rc(g,P.l,8,1,5,2);rc(g,P.l,18,1,7,2);rc(g,P.o,10,0,1,1);return c};
SPR.deadtree=P=>{const[c,g]=cv(36,44);rc(g,P.o,14,18,8,26);rc(g,P.t,15,18,6,26);rc(g,sh(P.t,-.3),19,18,2,26);rc(g,sh(P.t,.25),15,18,1,26);const br=(x,y,w,h)=>{rc(g,P.o,x-1,y-1,w+2,h+2);rc(g,P.t,x,y,w,h)};br(6,14,10,3);br(4,8,3,8);br(20,10,12,3);br(30,4,3,8);br(14,6,3,12);rc(g,P.o,12,42,12,2);
 [[4,17,'K'],[10,17,'B'],[29,13,'G'],[22,13,'W']].forEach(([x,y,ch])=>{for(let k=0;k<5;k++)if(k%2===0)rc(g,sh(P.w,-.2),x+1,y+k,1,1);const r=FTR[ch];r.forEach((row,yy)=>{for(let xx=0;xx<3;xx++)if(row[xx]==='#'&&(xx+yy)%2===0)rc(g,P.w,x-1+xx,y+7+yy,1,1)})});rc(g,P.l,13,16,2,3);rc(g,P.l,20,18,3,2);return c};
SPR.maple=P=>{const[c,g]=cv(30,40);trunk(g,P,13,22,5,18);rc(g,P.o,10,38,11,2);rc(g,P.t,11,38,9,1);canopy(g,P,15,12,14,11,P.d);for(let i=0;i<9;i++){const[x,y]=[[5,6],[12,3],[20,6],[8,13],[17,11],[24,14],[10,19],[19,19],[14,8]][i];rc(g,P.e,x,y,2,2);rc(g,P.f,x,y,1,1)}return c};
SPR.mapleleaf=P=>{const[c,g]=cv(14,14);const rows=['.....oo.....','....oXXo....','.oo.oXXo.oo.','oXXooXXooXXo','.oXXXXXXXXo.','..oXXXXXXo..','.ooXXXXXXoo.','oXXXXXXXXXXo','.ooXXXXXXoo.','...oXXXXo...','....oXXo....','.....oo.....','......T.....','......T.....'];rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='o')rc(g,P.o,x,y,1,1);else if(ch==='X')rc(g,x<5?P.f:P.d,x,y,1,1);else if(ch==='T')rc(g,P.t,x,y,1,1)}));return c};
SPR.mailbox=P=>{const[c,g]=cv(14,22);rc(g,P.o,6,10,3,12);rc(g,P.t,7,10,1,12);rc(g,P.o,1,2,13,9);rc(g,P.d,2,3,11,7);rc(g,sh(P.d,.3),2,3,11,1);rc(g,sh(P.d,-.3),2,9,11,1);rc(g,P.o,2,2,0,0);rc(g,P.w,10,4,2,2);rc(g,P.o,10,0,1,4);rc(g,P.e,10,0,3,1);rc(g,P.e,12,1,0,0);gl(g,'U',4,4,P.w);return c};
SPR.fence=P=>{const[c,g]=cv(30,14);for(let i=0;i<4;i++){const x=i*9;rc(g,P.o,x,2,4,12);rc(g,P.t,x+1,3,2,10);rc(g,sh(P.t,.3),x+1,3,1,10)}rc(g,P.o,0,4,30,2);rc(g,P.t,0,5,30,0);rc(g,P.o,0,9,30,2);rc(g,sh(P.t,.2),1,4,28,1);rc(g,sh(P.t,.2),1,9,28,1);return c};
SPR.coralletter=(P,ch)=>{const[c,g]=cv(20,26);crystal(g,P,0,6,0,0,P.d);const arm=(x,y,w,h,col)=>{rc(g,P.o,x-1,y-1,w+2,h+1);rc(g,col,x,y,w,h-0);rc(g,sh(col,.3),x,y,1,h)};arm(7,10,6,16,P.d);arm(2,5,4,16,P.e);arm(14,3,4,18,P.f);rc(g,P.o,1,24,18,2);rc(g,P.d,2,24,16,1);for(const[x,y]of[[8,8],[3,3],[15,1]])rc(g,P.w,x,y,1,1);bigGl(g,ch||'I',8,13,1,P.w);return c};
SPR.shell=P=>{const[c,g]=cv(18,14);for(let r=0;r<12;r++){const w=2+Math.floor(r*1.4);rc(g,P.o,9-Math.floor(w/2)-1,13-r,w+2,1)}for(let r=0;r<11;r++){const w=2+Math.floor(r*1.4);rc(g,r%2?P.d:P.c,9-Math.floor(w/2),13-r-0,w,1)}for(let x=0;x<18;x+=3)rc(g,P.o,x,13,1,0);for(let i=0;i<4;i++)rc(g,P.a,9-i*2,3+i*2,0,0);rc(g,P.o,1,13,16,1);for(const x of[4,8,12])rc(g,P.a,x,5,1,8);return c};
SPR.bubbles=P=>{const[c,g]=cv(12,18);[[3,12,4],[8,6,3],[4,2,2]].forEach(([x,y,r])=>{blob(g,P.c,x,y,r,r);blob(g,sh(P.sea||'#4a8aa8',.1),x,y,Math.max(0,r-1),Math.max(0,r-1));rc(g,P.w,x-1,y-1,1,1)});return c};
SPR.twintowers=P=>{const[c,g]=cv(44,40);const t=(x)=>{rc(g,P.o,x,10,14,30);rc(g,P.d,x+1,11,12,29);rc(g,sh(P.d,.3),x+1,11,2,29);rc(g,sh(P.d,-.3),x+10,11,3,29);for(let y=14;y<38;y+=6)rc(g,sh(P.d,-.45),x+2,y,10,1);rc(g,P.o,x-2,6,18,5);rc(g,P.e,x-1,7,16,3);rc(g,P.o,x+4,0,6,7);rc(g,P.f,x+5,1,4,5);rc(g,P.o,x+5,16,4,6);rc(g,P.w,x+6,17,2,4)};t(2);t(28);txt(g,'ING',16,15,P.w);txt(g,'ING',16,22,P.c);rc(g,P.o,15,32,14,8);rc(g,P.e,16,33,12,7);return c};
SPR.inkwell=P=>{const[c,g]=cv(24,30);rc(g,P.o,3,12,18,18);rc(g,P.b,4,13,16,16);rc(g,P.c,4,13,3,16);rc(g,P.a,17,13,3,16);rc(g,P.o,7,8,10,5);rc(g,P.t,8,9,8,3);rc(g,P.o,8,10,8,2);rc(g,'#1a1a3a',9,10,6,1);rc(g,P.w,6,18,0,0);rc(g,P.w,6,16,2,4);rc(g,P.o,11,0,2,14);rc(g,P.c,11,0,1,11);for(let r=0;r<10;r++){rc(g,P.o,10-Math.floor(r/3),r,1,1);}rc(g,P.f,9,2,3,5);rc(g,P.e,13,2,2,4);rc(g,P.d,8,5,0,0);rc(g,P.o,3,28,18,2);return c};
SPR.quill=P=>{const[c,g]=cv(14,34);for(let r=0;r<22;r++){const w=r<4?r+1:r>16?Math.max(2,6-(r-16)):5;rc(g,P.o,7-Math.floor(w/2)-2+Math.floor(r/9),r,w+4,1)}for(let r=0;r<22;r++){const w=r<4?r+1:r>16?Math.max(2,6-(r-16)):5;rc(g,r%3?P.w:sh(P.w,-.15),7-Math.floor(w/2)-1+Math.floor(r/9),r,w+2,1)}rc(g,P.o,6,2,2,30);rc(g,P.d,7,6,1,26);rc(g,P.o,6,32,2,2);rc(g,'#1a1a3a',6,31,2,2);return c};
SPR.inkdrop=P=>{const[c,g]=cv(12,16);const rows=['.....oo.....','.....oo.....','....oIIo....','....oIIo....','...oIIIIo...','...oIIIIo...','..oIIIIIIo..','..oIIwIIIo..','..oIwIIIIo..','..oIIIIIIo..','...oIIIIo...','....oooo....'];rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='o')rc(g,P.o,x,y,1,1);else if(ch==='I')rc(g,P.i||'#2a2a58',x,y,1,1);else if(ch==='w')rc(g,P.c,x,y,1,1)}));return c};
SPR.temple=P=>{const[c,g]=cv(54,38);rc(g,P.o,2,34,50,4);rc(g,P.c,3,35,48,2);rc(g,P.o,4,31,46,4);rc(g,P.b,5,32,44,2);for(let i=0;i<6;i++){const x=7+i*8;rc(g,P.o,x-1,10,7,22);rc(g,P.w,x,10,5,22);rc(g,sh(P.w,-.2),x+3,10,2,22);rc(g,P.b,x,10,1,22);for(let y=12;y<30;y+=3)rc(g,sh(P.w,-.1),x+1,y,2,1);rc(g,P.o,x-2,8,9,3);rc(g,P.c,x-1,9,7,1);rc(g,P.o,x-2,31,9,2)}
 rc(g,P.o,3,4,48,5);rc(g,P.c,4,5,46,3);tri(g,P.o,27,0,9,52,2);tri(g,P.c,27,1,7,46,2);rc(g,P.d,25,3,4,3);rc(g,P.e,26,4,2,1);return c};
SPR.brokencol=(P,ch)=>{const[c,g]=cv(14,28);rc(g,P.o,1,26,12,2);rc(g,P.b,2,26,10,1);rc(g,P.o,2,6,10,21);rc(g,P.w,3,7,8,19);rc(g,sh(P.w,-.2),8,7,3,19);rc(g,P.b,3,7,1,19);for(let x=3;x<11;x++)rc(g,x%2?P.o:P.w,x,5+(x%3),1,2);rc(g,P.o,3,4,2,2);rc(g,P.o,8,3,3,3);bigGl(g,ch||'S',3,12,1,sh(P.a,-.2));rc(g,P.l,2,24,3,2);rc(g,P.l,9,22,3,4);return c};
SPR.scroll=P=>{const[c,g]=cv(20,14);rc(g,P.o,3,1,14,12);rc(g,P.w,4,2,12,10);rc(g,sh(P.w,-.15),4,10,12,2);blob(g,P.o,3,7,3,6);blob(g,P.c,3,7,2,5);blob(g,P.o,17,7,3,6);blob(g,P.b,17,7,2,5);for(const y of[4,6,8])rc(g,P.a,6,y,8,1);return c};
SPR.rootstone=P=>{const[c,g]=cv(22,16);rockb(g,P,3,1,16,13,P.b);for(const[x,y,w]of[[0,12,8],[12,12,10],[4,8,3],[16,9,4]]){rc(g,P.o,x,y,w,3);rc(g,P.t,x+1,y+1,w-2,1)}rc(g,P.o,2,14,18,2);rc(g,P.t,3,14,16,1);bigGl(g,'P',9,4,1,sh(P.a,-.2));return c};
SPR.bookstack=(P,n)=>{const[c,g]=cv(22,22);const cols=[P.d,P.e,P.f,P.b,P.c];let y=22;for(let i=0;i<(n||4);i++){const h=4+(i%2),w=16+(i*5%5)-(i>2?2:0),x=2+((i*3)%4);y-=h;book(g,P,x,y,w,h,cols[i%5])}return c};
SPR.booktower=P=>{const[c,g]=cv(24,42);const cols=[P.d,P.e,P.f,P.b,P.c,P.a];let y=42;for(let i=0;i<8;i++){const h=4+(i%3),w=18+((i*7)%5)-3,x=3+((i*5)%4);y-=h;book(g,P,x,y,w,h,cols[i%6])}rc(g,P.w,10,y-2,3,2);rc(g,P.f,11,y-4,1,2);return c};
SPR.bookshelf=P=>{const[c,g]=cv(22,34);rc(g,P.o,0,0,22,34);rc(g,P.t,1,1,20,32);const cols=[P.d,P.e,P.f,P.b,P.c];for(let s=0;s<3;s++){const y=2+s*10;rc(g,sh(P.t,-.5),2,y,18,8);let x=2;let i=0;while(x<19){const w=2+(hsh(s*9+i,4)*2|0),h=5+(hsh(s*7+i,5)*3|0);rc(g,P.o,x,y+8-h,w+1,h);rc(g,cols[(s+i)%5],x,y+8-h+1,w,h-1);x+=w+1;i++}rc(g,P.o,1,y+8,20,1);rc(g,sh(P.t,.25),2,y+9,18,1)}return c};
SPR.ladder=P=>{const[c,g]=cv(12,34);rc(g,P.o,1,0,3,34);rc(g,P.t,2,0,1,34);rc(g,P.o,8,0,3,34);rc(g,P.t,9,0,1,34);for(let y=4;y<32;y+=6){rc(g,P.o,2,y,8,2);rc(g,sh(P.t,.2),3,y,6,1)}return c};
SPR.candle=P=>{const[c,g]=cv(10,24);rc(g,P.o,4,8,5,14);rc(g,P.w,5,9,3,12);rc(g,sh(P.w,-.2),7,9,1,12);rc(g,P.o,1,21,10,3);rc(g,P.t,2,22,8,1);rc(g,P.o,6,5,1,3);rc(g,P.o,5,0,3,6);rc(g,P.f,6,1,1,4);rc(g,P.w,6,3,1,1);return c};
SPR.libarch=P=>{const[c,g]=cv(54,46);const sf=(x)=>{rc(g,P.o,x,6,16,40);rc(g,P.t,x+1,7,14,39);const cols=[P.d,P.e,P.f,P.b,P.c];for(let s=0;s<4;s++){const y=8+s*9;rc(g,sh(P.t,-.5),x+2,y,12,7);let xx=x+2,i=0;while(xx<x+13){const w=2+(hsh(s*9+i,x)*2|0),h=4+(hsh(s*7+i,x)*3|0);rc(g,P.o,xx,y+7-h,w+1,h);rc(g,cols[(s+i)%5],xx,y+7-h+1,w,h-1);xx+=w+1;i++}}};sf(0);sf(38);rc(g,P.o,0,0,54,8);rc(g,P.t,1,1,52,6);rc(g,sh(P.t,.25),1,1,52,1);rc(g,P.d,18,2,18,3);rc(g,P.o,22,8,10,6);rc(g,P.e,23,9,8,4);rc(g,P.w,25,10,4,2);rc(g,P.o,4,40,0,0);return c};
SPR.syllables=P=>{const[c,g]=cv(30,26);const sl=(x,y,w,t,col)=>{rc(g,P.o,x,y,w,8);rc(g,col,x+1,y+1,w-2,6);rc(g,sh(col,.3),x+1,y+1,w-2,1);rc(g,sh(col,-.3),x+1,y+6,w-2,1);txt(g,t,x+2,y+2,P.o)};sl(2,18,26,'BIG',P.d);sl(5,10,22,'WOR',P.e);sl(8,2,14,'DS',P.f);return c};
SPR.cairn=P=>{const[c,g]=cv(18,20);[[2,14,14,6],[4,9,10,5],[6,4,7,5],[7,0,4,4]].forEach(([x,y,w,h],i)=>rockb(g,P,x,y,w,h,i%2?P.b:P.c));return c};
SPR.flagpole=P=>{const[c,g]=cv(16,30);rc(g,P.o,2,0,3,30);rc(g,P.t,3,0,1,30);rc(g,P.o,5,1,10,8);rc(g,P.d,5,2,9,6);rc(g,sh(P.d,.3),5,2,9,1);rc(g,P.w,8,4,3,1);rc(g,P.o,0,28,8,2);return c};
SPR.peakstack=P=>{const[c,g]=cv(40,50);for(let i=0;i<6;i++){const w=36-i*5,y=47-i*8;rc(g,P.o,(40-w)/2-1,y-1,w+2,9);rc(g,i%2?P.b:P.c,(40-w)/2,y,w,7);rc(g,sh(i%2?P.b:P.c,.3),(40-w)/2,y,w,1);rc(g,sh(i%2?P.b:P.c,-.3),(40+w)/2-4,y+1,4,6);if(i%2===0)txt(g,['SYL','LA','BLE'][i/2],(40-w)/2+3,y+1,P.o)}rc(g,P.o,19,6,2,8);rc(g,P.d,20,0,10,5);rc(g,P.w,22,2,3,1);return c};
SPR.house=P=>{const[c,g]=cv(34,34);rc(g,P.o,3,14,28,20);rc(g,P.w,4,15,26,18);rc(g,sh(P.w,-.12),4,29,26,4);rc(g,sh(P.w,-.2),24,15,6,18);rc(g,P.o,13,22,8,12);rc(g,P.d,14,23,6,11);rc(g,P.o,5,19,6,6);rc(g,P.f,6,20,4,4);rc(g,P.o,23,19,5,6);rc(g,P.f,24,20,3,4);rc(g,P.o,8,8,18,6);
 for(let r=0;r<7;r++){const w=26+r*0;}rc(g,P.o,0,12,34,3);rc(g,P.e,1,13,32,1);const b=(x,col)=>{rc(g,P.o,x,3,16,10);rc(g,col,x+1,4,15,8);rc(g,P.w,x+2,5,11,1);rc(g,P.w,x+2,8,11,1);rc(g,sh(col,-.25),x+1,11,15,1)};b(1,P.d);b(17,sh(P.d,.12));rc(g,P.o,16,3,2,10);rc(g,P.o,15,0,4,3);return c};
SPR.weathervane=P=>{const[c,g]=cv(16,32);rc(g,P.o,7,6,2,26);rc(g,P.t,7,6,1,26);rc(g,P.o,2,10,12,2);rc(g,P.f,3,10,10,1);tri(g,P.o,2,6,5,6,1);rc(g,P.d,2,7,4,2);rc(g,P.o,9,4,6,5);rc(g,P.d,10,5,4,3);rc(g,P.o,6,0,4,5);rc(g,P.e,7,1,2,3);txt(g,'N',6,12,P.o);return c};
SPR.lamppost=P=>{const[c,g]=cv(12,32);rc(g,P.o,4,8,3,24);rc(g,P.b,5,8,1,24);rc(g,P.o,2,29,7,3);rc(g,P.o,1,2,9,7);rc(g,P.f,2,3,7,5);rc(g,P.w,4,4,2,2);rc(g,P.o,0,0,11,3);rc(g,P.b,1,1,9,1);return c};
SPR.bookgate=P=>{const[c,g]=cv(30,34);rc(g,P.o,0,0,30,34);rc(g,P.a,1,1,28,33);const cols=[P.d,P.e,P.f,P.b];for(let i=0;i<4;i++)book(g,P,3+i*6,1+i%2,5,8,cols[i]);rc(g,P.o,6,12,18,22);rc(g,sh(P.a,-.5),7,13,16,21);rc(g,P.o,13,13,2,21);for(let i=0;i<6;i++){rc(g,P.c,2+i*5,10,4,1)}rc(g,P.f,10,22,2,2);rc(g,P.f,18,22,2,2);return c};
SPR.letterflame=(P,ch)=>{const[c,g]=cv(12,28);rc(g,P.o,4,10,4,18);rc(g,P.b,5,10,2,18);rc(g,P.o,1,8,10,4);rc(g,P.c,2,9,8,2);const fl=[[5,0,2],[4,1,4],[3,3,6],[3,5,6],[4,7,4]];fl.forEach(([x,y,w])=>{rc(g,P.o,x-1,y,w+2,1)});fl.forEach(([x,y,w],i)=>{rc(g,i<2?P.f:i<4?P.e:P.d,x,y,w,1)});rc(g,P.w,5,4,2,2);return c};
SPR.keep=P=>{const[c,g]=cv(50,52);rc(g,P.o,3,24,44,28);rc(g,P.b,4,25,42,27);const cols=[P.d,P.e,P.f];for(let r=0;r<5;r++){rc(g,P.a,4,28+r*5,42,1)}for(let r=0;r<5;r++)for(let x=(r%2)*5;x<42;x+=10)rc(g,P.a,5+x,25+r*5+1,1,4);rc(g,sh(P.b,.2),4,25,42,1);
 rc(g,P.o,14,8,22,18);rc(g,P.b,15,9,20,17);rc(g,P.c,15,9,3,17);rc(g,P.a,32,9,3,17);for(let x=14;x<36;x+=6){rc(g,P.o,x,4,4,5);rc(g,P.b,x+1,5,2,3)}rc(g,P.o,22,12,6,9);rc(g,P.f,23,13,4,7);rc(g,P.w,24,14,2,2);rc(g,P.o,21,0,2,6);rc(g,P.d,23,0,8,4);rc(g,P.w,25,1,2,1);
 rc(g,P.o,20,36,10,16);rc(g,sh(P.a,-.6),21,37,8,15);rc(g,P.o,0,22,10,30);rc(g,P.b,1,23,8,29);rc(g,P.c,1,23,2,29);for(let x=0;x<10;x+=4)rc(g,P.o,x,19,3,4);rc(g,P.o,40,22,10,30);rc(g,P.b,41,23,8,29);rc(g,P.a,46,23,3,29);for(let x=40;x<50;x+=4)rc(g,P.o,x,19,3,4);rc(g,P.f,3,30,2,3);rc(g,P.f,44,30,2,3);bigGl(g,'A',22,40,0,P.w);return c};
SPR.abcarch=P=>{const[c,g]=cv(40,42);cube(g,P,1,30,12,P.d,'A',P.w);cube(g,P,1,18,12,P.e,'B',P.w);cube(g,P,27,30,12,P.f,'C',P.w);cube(g,P,27,18,12,P.b,'D',P.w);rc(g,P.o,0,4,40,15);rc(g,P.c,1,5,38,13);rc(g,sh(P.c,.4),1,5,38,1);rc(g,sh(P.c,-.3),1,17,38,1);txt(g,'ABC',14,8,P.o);rc(g,P.d,3,1,34,3);rc(g,P.o,2,0,36,1);return c};
/* ================= WORLD DATA ================= */
const SILS={
 hills:(b,a1,p1,a2,p2,q1=0,q2=0)=>x=>b+a1*Math.sin(x/p1+q1)+a2*Math.sin(x/p2+q2),
 peaks:(b,a,per,seed=1)=>x=>{const c=Math.floor(x/per),t=((x%per)+per)%per,k=.55+.45*hsh(c,seed),u=1-Math.abs(2*t/per-1);return b+a*k*u+((x*7)%11===0?1:0)},
 bumps:(b,a,p)=>x=>b+a*Math.abs(Math.sin(x/p)),
 dunes:(b,a,per)=>x=>{const c=Math.floor(x/per),t=((x%per)+per)%per/per,k=.6+.4*hsh(c,5),u=t<.72?t/.72:(1-t)/.28;return b+a*k*(1-(1-u)*(1-u))},
 blocks:(b,a,cell,seed=7)=>x=>{const c=Math.floor(x/cell),t=((x%cell)+cell)%cell,r=hsh(c,seed);let h=b+Math.floor(r*a);if(r>.8&&t>cell/2-2&&t<cell/2+1)h+=9;return h},
 stairs:(b,w,n,hs)=>x=>{const i=Math.floor(x/w),m=((i%(2*n))+2*n)%(2*n),k=m<n?m:2*n-1-m;return b+k*hs},
 mesas:(b,a,cell,seed=3)=>x=>{const c=Math.floor(x/cell),t=((x%cell)+cell)%cell,r=hsh(c,seed);if(r<.25)return b;const l=2+Math.floor(hsh(c,seed+1)*4),rr=cell-2-Math.floor(hsh(c,seed+2)*4);if(t<l||t>=rr)return b+Math.max(0,(t<l?t:cell-t)*2-2);return b+a*(.45+.55*r)},
 shelves:(b,a,seed=5)=>x=>{const c=Math.floor(x/3);return b+Math.floor(hsh(c,seed)*a)+(c%9===0?6:0)},
 castle:(b,a,cell,seed=9)=>x=>{const c=Math.floor(x/cell),t=((x%cell)+cell)%cell,r=hsh(c,seed);let h=b+Math.floor(r*a);if(r>.55&&t>3&&t<cell-3)h+=8+((t>>1)&1?0:2);else if(t%4<2)h+=2;return h},
 waves:(b,a,p,ph=0)=>x=>b+a*(1-Math.abs(Math.sin(x/p+ph))),
 reedy:(b,a,p)=>x=>b+a*Math.abs(Math.sin(x/p))+(((x/2)|0)%5===0?3:0),
 spires:(b,a,cell,slope,seed=3)=>x=>{let h=b;const c0=Math.floor(x/cell);for(let c=c0-1;c<=c0+1;c++){const px=c*cell+hsh(c,seed)*(cell-4),ph=b+4+a*hsh(c,seed+1);h=Math.max(h,ph-Math.abs(x-px)*slope)}return h}
};
function mkSil(spec,k,gy){
 const kind=spec[0],a=spec.slice(1);
 if(kind==='ceiling'){const[depth,len,cell,seed]=a;return x=>{const c=Math.floor(x/cell),t=((x%cell)+cell)%cell,r=hsh(c,seed||4),w=3+Math.floor(r*4),mid=cell/2;let d=depth+Math.floor(hsh(Math.floor(x/5),seed||4)*3);if(t>mid-w&&t<mid+w)d+=Math.round(len*(.4+.6*r)*(1-Math.abs(t-mid)/w));return[gy+8,gy-Math.round(d*(k>.9?1:.5))]}}
 if(kind==='isles'){const[top,th,cell,seed,w0]=a;return x=>{const c=Math.floor(x/cell),cx=c*cell+hsh(c,seed)*(cell*.35)+cell*.3,hw=w0+hsh(c,seed+1)*10,dx=Math.abs(x-cx);if(dx>hw)return null;const t=Math.round((top+hsh(c,seed+2)*12)*k),u=1-dx/hw;return[t+(dx<hw-3?0:-1),t-Math.round((3+th*u*u)*k)]}}
 const f=SILS[kind](...a);return x=>Math.max(0,Math.round(f(x)*k))}
/* a world: name, one line for kids, accent colour, pixel palette, 7 sky bands, ambient, far + near silhouettes, ground, props, landmark, planet */
const WD={math:[],spell:[]};
const DEF={cl:{o:'#7a8ec0',H:'#ffffff',L:'#dfe8f4'}};
function world(st,o){o.st=st;o.w=WD[st].length+1;WD[st].push(o)}
const AM=(k,ac)=>({amb:k,ac});
/* ----------------------------- MATH ----------------------------- */
world('math',{name:'Abacus Meadow',desc:'Count the beads!',col:'#e0b85a',
 pal:{o:'#2a2418',t:'#8a6a44',l:'#5f9448',a:'#7a5a3a',b:'#b48a58',c:'#d8b884',d:'#d07a5a',e:'#e0b85a',f:'#5a9ab0',w:'#f6efd8'},
 sky:['#5d8fc4','#74a4d0','#8bb8d8','#a2c8de','#b8d6e0','#cde2dc','#dce8d0'],cl:{o:'#7a8ec0',H:'#ffffff',L:'#dfe8f4'},amb:'cloud',ac:[],
 far:['stairs',4,9,10,3,'#6e9c80','#4e7c64'],near:['hills',9,4,23,3,9,2,'#5a8a48','#86b060','#42683a'],
 gnd:{t:'#6a9a50',th:'#9cc070',f:'#a88a5c',fh:'#c6a878',sp:'#86683c',path:'#c6a878'},gap:['#1a2810','#3a5a28'],fl:['#f2e8f0','#f0b4c8','#f0d478'],
 props:[['abtree'],['numblocks'],['dotstone',5],['abtree'],['dotstone',3]],lm:'abacus',lmx:4,
 pl:{a:'#5a9a58',b:'#8cc468',s:'blob',mark:'abacus',m1:'#e0b85a',m2:'#8a6a44'}});
world('math',{name:'Domino Woods',desc:'Pairs make sums.',col:'#c46a5a',
 pal:{o:'#141c1c',t:'#7a5a3a',l:'#3e6a3a',a:'#7a8a8a',b:'#c8c4b8',c:'#e8e4d8',d:'#c46a5a',e:'#5a9aa8',f:'#d8b45a',w:'#f4f0e0'},
 sky:['#2a3a48','#324a58','#3c5a62','#4a6c6a','#5e8070','#789478','#92a888'],cl:{o:'#4a6a6a',H:'#c8dcd0',L:'#92b0a4'},amb:'firefly',ac:['#f6f0a0','#d8e870','#fffbd0'],
 far:['peaks',16,22,20,2,'#2e4a46','#1e3432'],near:['bumps',8,9,8,'#3a5a38','#6a8a50','#2a4228'],
 gnd:{t:'#4a6a3a',th:'#7a9a58',f:'#7a5e3c',fh:'#9a7a50',sp:'#5a4228',path:'#9a7a50'},gap:['#0a140c','#1c2c18'],fl:['#f6e08a','#c46a5a','#ffffff'],
 props:[['dominoes'],['dicestump'],['dotstone',6],['dominoes'],['dicestump']],lm:'domrun',lmx:2,
 pl:{a:'#3e6a5a',b:'#6a9a82',s:'dots',mark:'domino',m1:'#f4f0e0',m2:'#1a1a2a'}});
world('math',{name:'Lily Pad Lake',desc:'Hop along the numbers.',col:'#7ac0b0',
 pal:{o:'#12282c',t:'#7a6a4a',l:'#5aa068',a:'#4a7a7a',b:'#7aa8a8',c:'#c0dcd8',d:'#e8908a',e:'#e8c868',f:'#6ab0c8',w:'#fcf8e8',water:'#3a7a90'},
 sky:['#7ab0c8','#8cc0d0','#a0cdd6','#b4d8da','#c8e2dc','#dce8d8','#ecefd8'],cl:{o:'#8aa8b8',H:'#ffffff',L:'#e8f0f4'},amb:'bubble',ac:['#ffffff','#c8f0f8','#58aaae'],
 far:['reedy',8,8,9,'#6a9a9a','#4a7a7e'],near:['bumps',6,6,10,'#4a8a68','#7ab088','#366850'],
 gnd:{t:'#7aa860',th:'#a8c878',f:'#7a6a4a',fh:'#9a8a62',sp:'#5a4a32',path:'#9a8a62'},gap:['#1a4a60','#6ab0c8'],fl:['#ffffff','#f0b4c8','#f0d478'],water:'#4a8aa0',
 props:[['lilypad',3],['reeds'],['frog'],['lilypad',8],['reeds']],lm:'pier',lmx:2,
 pl:{a:'#3a7a98',b:'#78c0b8',s:'blob',mark:'lily',m1:'#5aa068',m2:'#f8f0e0'}});
world('math',{name:'Base-Ten Badlands',desc:'Tens and ones build big.',col:'#d88a58',
 pal:{o:'#2a1810',t:'#8a5a34',l:'#6a8a48',a:'#b86e48',b:'#d89860',c:'#f0c488',d:'#c86a50',e:'#5a9aa8',f:'#e8c060',w:'#f8ecd0'},
 sky:['#b8704e','#c48058','#d09264','#dca674','#e6ba86','#eecc98','#f4dcac'],cl:{o:'#b88a70',H:'#fff4e0',L:'#f0d8bc'},amb:'dust',ac:['#ecd8a8','#fff0c8'],
 far:['mesas',14,22,34,3,'#a8643e','#82462c'],near:['dunes',6,12,46,'#c88850','#e0aa6c','#a46a3a'],
 gnd:{t:'#c4864a',th:'#e2aa64',f:'#a8683a',fh:'#c28650',sp:'#8a5230',path:'#e2aa64'},gap:['#2a1008','#a8643e'],fl:['#f2d890','#e8a060','#fff0c8'],
 props:[['unit'],['rod'],['flat'],['rod'],['unit']],lm:'bigcube',lmx:6,
 pl:{a:'#b8683e',b:'#e0a864',s:'grid',mark:'cubes',m1:'#e8c060',m2:'#5a9aa8'}});
world('math',{name:'Array Orchard',desc:'Rows and columns, in groups.',col:'#e8a870',
 pal:{o:'#2a1a14',t:'#7a5230',l:'#6a8a3a',a:'#a85a3a',b:'#d07a4a',c:'#e8a870',d:'#c8503e',e:'#e8b84a',f:'#e8d078',w:'#f8f0dc'},
 sky:['#7a6a98','#94789c','#ae88a0','#c898a0','#dcaa9c','#ecc09c','#f4d4a4'],cl:{o:'#a87a90',H:'#fff0e0',L:'#f0cfc0'},amb:'dust',ac:['#f4d8a0','#fff0c8'],
 far:['hills',24,8,31,5,13,1,'#7a6288','#5a4668'],near:['bumps',9,5,7,'#6a8a3a','#94aa4a','#4a6a28'],
 gnd:{t:'#7a8a3a',th:'#a8b050',f:'#6a4a30',fh:'#8a6642',sp:'#4a3220',path:'#c8a060'},gap:['#1a0e08','#6a4a30'],fl:['#e8503e','#f4d070','#fff0c8'],
 props:[['appletree'],['crate'],['scarecrow'],['appletree'],['crate']],lm:'windmill',lmx:2,
 pl:{a:'#8a6a3a',b:'#d8a050',s:'dots',mark:'array',m1:'#c8503e',m2:'#6a8a3a'}});
world('math',{name:'Prism Peaks',desc:'Light splits into colours.',col:'#9a9ad0',
 pal:{o:'#14142a',t:'#6a5a7a',l:'#5a7a8a',a:'#6a6aa8',b:'#9a9ad0',c:'#d0d0f0',d:'#e08a9a',e:'#7ac8c8',f:'#f0d070',w:'#ffffff'},
 sky:['#2c3466','#3a4478','#4a5688','#5e6a98','#7a82a8','#9a9ab8','#b8b0c4'],cl:{o:'#5a5a98',H:'#e8e4f8',L:'#b0acd0'},amb:'star',ac:['#ffffff','#c8d8ff','#f0d0ff'],
 far:['peaks',18,26,24,6,'#5a5a9a','#7a7ab8'],near:['peaks',8,12,14,9,'#6a6aa0','#a0a0d8','#46467a'],
 gnd:{t:'#5a5a88',th:'#9a9ac8',f:'#3e3e64',fh:'#5a5a88',sp:'#7a7ab0',path:'#7a7ab0'},gap:['#0a0a1e','#3e3e78'],fl:['#e08a9a','#7ac8c8','#f0d070'],
 props:[['crystals'],['prism'],['cubepyr'],['crystals'],['prism']],lm:'prismbig',lmx:2,
 pl:{a:'#4a4a98',b:'#a8a8e0',s:'stripes',mark:'prism',m1:'#f0d070',m2:'#e08a9a'}});
world('math',{name:'Fraction Falls',desc:'Cut it into equal parts.',col:'#7ac0d8',
 pal:{o:'#14282c',t:'#6a5a3e',l:'#4a8a5a',a:'#6a7a7a',b:'#8aa0a0',c:'#c8dada',d:'#d87a6a',e:'#7ac0d8',f:'#f0d070',w:'#f6fbfb'},
 sky:['#5aa0b0','#6eb0bc','#84c0c6','#9ccccc','#b4d8d2','#cce2d6','#e0eadc'],cl:{o:'#7aa0a8',H:'#ffffff',L:'#dcecee'},amb:'bubble',ac:['#ffffff','#c8f0f8','#7ac0d8'],
 far:['blocks',14,18,16,6,'#5a8a8a','#3e6a6e'],near:['bumps',7,7,9,'#4a8a68','#78b088','#366a50'],
 gnd:{t:'#5a9a6a',th:'#8ac488',f:'#7a7060',fh:'#9a9078',sp:'#5a5244',path:'#b8b098'},gap:['#0e2a3a','#5aa8c8'],fl:['#ffffff','#d87a6a','#f0d478'],
 props:[['pieboulder'],['fracsign',1,2],['fraclog'],['pieboulder'],['fracsign',3,4]],lm:'fallcliff',lmx:2,
 pl:{a:'#3a7a98',b:'#78c8d8',s:'blob',mark:'pie',m1:'#d87a6a',m2:'#f6fbfb'}});
world('math',{name:'Decimal Docks',desc:'Prices, parts and balance.',col:'#e8b050',
 pal:{o:'#161a2c',t:'#8a6a44',l:'#5a8a68',a:'#4a5a78',b:'#7a8aa8',c:'#b8c4d8',d:'#d0604e',e:'#e8b050',f:'#5a9ab8',w:'#f6f0e0'},
 sky:['#3a4a7a','#52578a','#6c6490','#8a7094','#a87e92','#c89092','#e0a890'],cl:{o:'#7a6a98',H:'#f8d8c0',L:'#d8a8b0'},amb:'cloud',ac:[],sun:'sun',
 far:['waves',10,6,18,0,'#5a6a98','#3e4e7a'],near:['waves',4,5,10,2,'#4a5a80','#6a7aa8','#323e60'],
 gnd:{t:'#8a6a44',th:'#c0a070',f:'#5a4630',fh:'#7a6040',sp:'#3e2e20',path:'#a08258'},gap:['#0a1226','#3a5a98'],fl:['#e8b050','#d0604e','#f6f0e0'],
 props:[['crate'],['balance'],['buoy'],['barrel'],['crate']],lm:'lighthouse',lmx:8,
 pl:{a:'#3a4a78',b:'#7a8cc0',s:'stripes',mark:'scale',m1:'#e8b050',m2:'#f6f0e0'}});
world('math',{name:'Minus Mines',desc:'Dig below zero.',col:'#c8794a',
 pal:{o:'#0c0a1a',t:'#8a5a34',l:'#4a6a5a',a:'#3e3a5a',b:'#6a6290',c:'#a89cd0',d:'#c8794a',e:'#5ac8c8',f:'#f0c860',w:'#f4f0ff'},
 sky:['#14122a','#1a1834','#221e40','#2c264c','#363058','#423a64','#504672'],cl:{o:'#2a2450',H:'#6a5a98',L:'#4a3e78'},amb:'spore',ac:['#7fe8ff','#c8a8ff','#ffffff'],
 far:['ceiling',30,16,22,5,'#2a2450','#4a3e78'],near:['peaks',6,10,13,4,'#3a3260','#6a5a98','#262046'],
 gnd:{t:'#4a4068',th:'#7a6aa0',f:'#2e2848',fh:'#3e3660',sp:'#5a4a80',path:'#5a4a80'},gap:['#06040e','#3a3260'],fl:['#5ac8c8','#c8794a','#f0c860'],
 props:[['mincart'],['thermo'],['stalag'],['mincart'],['thermo']],lm:'minusgate',lmx:6,
 pl:{a:'#3a3260',b:'#8a7ac0',s:'dots',mark:'minus',m1:'#5ac8c8',m2:'#f4f0ff'}});
world('math',{name:'Riddle Ruins',desc:'Find the missing number.',col:'#e8b84a',
 pal:{o:'#14221a',t:'#7a5a38',l:'#4a7a3a',a:'#6a7a5a',b:'#9aa888',c:'#cdd6b4',d:'#e8b84a',e:'#c8604e',f:'#5ab0a0',w:'#f2f0d8'},
 sky:['#4a7a58','#5c8c62','#729c6a','#8aac72','#a4bc7c','#bfcc8a','#d6d89a'],cl:{o:'#6a8a68',H:'#e8f0d0',L:'#b8cc9c'},amb:'firefly',ac:['#f6f0a0','#d8e870','#fffbd0'],
 far:['castle',14,16,18,6,'#3a6048','#284636'],near:['bumps',8,8,8,'#3e6e3a','#6a9a48','#2c5028'],
 gnd:{t:'#5a7a40',th:'#8aaa58',f:'#7a6a48',fh:'#9a8a5e',sp:'#52462e',path:'#b0a070'},gap:['#08140c','#2a4a2a'],fl:['#e8b84a','#c8604e','#f2f0d8'],
 props:[['tablet'],['rubcol'],['mystery'],['tablet'],['rubcol']],lm:'zig',lmx:2,
 pl:{a:'#3e6a3a',b:'#8ab070',s:'checker',mark:'question',m1:'#e8b84a',m2:'#14221a'}});
world('math',{name:'Clockwork Canyon',desc:'Time, money and shapes.',col:'#d8a020',
 pal:{o:'#2a1810',t:'#7a5a3a',l:'#5a8a58',a:'#8a4e34',b:'#c07a52',c:'#e8b080',d:'#d8a020',e:'#4a8aa8',f:'#e8c860',w:'#f8f0dc'},
 sky:['#4a8aa8','#5c9ab2','#72aaba','#8abac0','#a4c8c4','#c0d4c4','#d8dcc0'],cl:{o:'#7aa0a8',H:'#ffffff',L:'#d8e6e4'},amb:'dust',ac:['#e8c898','#fff0c8'],
 far:['mesas',16,26,28,7,'#a05a3e','#7a3e2c'],near:['dunes',8,10,38,'#b8704a','#d89462','#8a4e34'],
 gnd:{t:'#b8704a',th:'#dca06a',f:'#8a4e34',fh:'#a8603e',sp:'#6a3a26',path:'#dca06a'},gap:['#1a0a06','#8a4e34'],fl:['#d8a020','#4a8aa8','#f8f0dc'],
 props:[['clocktower'],['sundial'],['coins'],['clocktower'],['coins']],lm:'hourglass',lmx:6,
 pl:{a:'#8a4a30',b:'#d89868',s:'stripes',mark:'clock',m1:'#f8f0dc',m2:'#2a1810'}});
world('math',{name:'Infinity Spire',desc:'Big numbers never end.',col:'#a89ae8',
 pal:{o:'#08061a',t:'#6a5a3a',l:'#4a6a7a',a:'#3a3270',b:'#6a5ab0',c:'#a89ae8',d:'#f0c860',e:'#7ae0e0',f:'#e8889a',w:'#ffffff'},
 sky:['#0c0a22','#120e2c','#1a1438','#241c46','#322856','#443668','#5a4a7c'],cl:{o:'#2e2a68',H:'#8a82d0',L:'#5a52a0'},amb:'star',ac:['#ffffff','#f6e08a','#c8b8ff'],sun:'moon',
 far:['spires',14,20,26,.7,'#2a2458','#4a4290'],near:['peaks',6,10,15,11,'#342c68','#6a5ab0','#221c4a'],
 gnd:{t:'#3a3068',th:'#7a68b8',f:'#221c4a',fh:'#322a60',sp:'#5a4a98',path:'#5a4a98'},gap:['#04020c','#32286a'],fl:['#f0c860','#7ae0e0','#e8889a'],
 props:[['numcrystal','7'],['pistone'],['spire'],['numcrystal','3'],['pistone']],lm:'infspire',lmx:4,
 pl:{a:'#2a2468',b:'#8a7ad8',s:'rings',mark:'inf',m1:'#f0c860',m2:'#08061a'}});
/* ----------------------------- SPELLING ----------------------------- */
world('spell',{name:'Alphabet Acres',desc:'Letters grow here.',col:'#e8c050',
 pal:{o:'#2a2418',t:'#8a6a44',l:'#5f9448',a:'#7a8a98',b:'#a8b4c0',c:'#d4dce4',d:'#d8705a',e:'#e8c050',f:'#5a9ad0',w:'#f8f2dc'},
 sky:['#6aa8d8','#82b8e0','#9ac6e4','#b0d4e6','#c6e0e4','#dcead8','#eef0cc'],cl:{o:'#7a98c8',H:'#ffffff',L:'#e0eaf6'},amb:'cloud',ac:[],
 far:['blocks',10,10,12,2,'#8ab070','#6a9058'],near:['hills',8,4,21,3,8,1,'#6a9a48','#9cc468','#4e7a38'],
 gnd:{t:'#78a850',th:'#a8d078',f:'#b49060',fh:'#d0ae7c',sp:'#8a6a40',path:'#d0ae7c'},gap:['#1a2810','#3a5a28'],fl:['#d8705a','#e8c050','#f8f2dc'],
 props:[['letterstone','A'],['alphablocks'],['flower'],['letterstone','B'],['flower']],lm:'abcarch',lmx:4,
 pl:{a:'#5a9a58',b:'#a8d068',s:'blob',mark:'abc',m1:'#f8f2dc',m2:'#d8705a'}});
world('spell',{name:'Vowel Valley',desc:'A, E, I, O, U glow.',col:'#e8708a',
 pal:{o:'#1e1430',t:'#7a5a4a',l:'#5a8a78',a:'#6a5a9a',b:'#9a8ac8',c:'#d4c8f0',d:'#e8708a',e:'#5ac8d0',f:'#f0d070',w:'#fffaf0'},
 sky:['#5a4c8c','#6e5c9c','#846cac','#9c7eb8','#b490c0','#cca4c8','#e4b8d0'],cl:{o:'#8a78b8',H:'#fff0f8',L:'#e0c8e0'},amb:'spore',ac:['#fff0a0','#a8f0f0','#ffc8e0'],
 far:['peaks',16,24,26,3,'#6a5a9a','#4a3c7a'],near:['hills',8,4,19,3,7,0,'#5a7a8a','#88a8b0','#42606e'],
 gnd:{t:'#5a8a78',th:'#88b8a0',f:'#6a5a7a',fh:'#8a7a9a',sp:'#4a3c5a',path:'#a89ac0'},gap:['#10081e','#3a2e5a'],fl:['#e8708a','#5ac8d0','#f0d070'],
 props:[['vowelgem','A','#e8708a'],['echorock'],['vowelgem','O','#5ac8d0'],['vowelgem','E','#f0d070'],['echorock']],lm:'vowels5',lmx:2,
 pl:{a:'#5a4a98',b:'#b098e0',s:'stripes',mark:'aei',m1:'#fffaf0',m2:'#e8708a'}});
world('spell',{name:'Magic-E Grove',desc:'Silent e does magic.',col:'#8a6ac8',
 pal:{o:'#0c1a1a',t:'#6a5038',l:'#3a8a5a',a:'#4a6a7a',b:'#7a8aa0',c:'#c8d8e8',d:'#8a6ac8',e:'#e8c858',f:'#78e0d0',w:'#fffbe8'},
 sky:['#1a2848','#223458','#2c4468','#3a5878','#4c6e86','#648498','#82a0a8'],cl:{o:'#3e5a7a',H:'#a8c8d8',L:'#6a8ca8'},amb:'firefly',ac:['#f6f0a0','#78e0d0','#fffbd0'],
 far:['peaks',14,22,18,5,'#1e3a46','#142a34'],near:['bumps',8,9,7,'#2e5a44','#5a9a6a','#1e4034'],
 gnd:{t:'#2e5a40',th:'#58986a',f:'#5a4a34',fh:'#7a6444',sp:'#3a2e20',path:'#7a6444'},gap:['#060e10','#1c3a3a'],fl:['#e8c858','#78e0d0','#fffbe8'],
 props:[['wandtree'],['spellbook'],['letterstone','E'],['wandtree'],['spellbook']],lm:'bigetree',lmx:4,
 pl:{a:'#2e5a6a',b:'#7a5ac0',s:'dots',mark:'sparkle',m1:'#e8c858',m2:'#fffbe8'}});
world('spell',{name:'Silent Swamp',desc:'Some letters stay quiet.',col:'#a8c8a0',
 pal:{o:'#101810',t:'#5a4a34',l:'#5a7a3a',a:'#6a7a70',b:'#9aaa9c',c:'#ccd8cc',d:'#a8c8a0',e:'#c8d890',f:'#e8e8a8',w:'#e8f0e8'},
 sky:['#3a4a48','#465a54','#566a60','#6a7e6c','#82927a','#9ca688','#b6bc96'],cl:{o:'#5a6a60',H:'#c8d4c4',L:'#98a89a'},amb:'spore',ac:['#e8f0a0','#c8e0a0','#ffffff'],
 far:['peaks',12,20,14,6,'#2e3e36','#1e2a24'],near:['bumps',7,8,9,'#3a4a30','#6a7a48','#2a3624'],
 gnd:{t:'#4a5a3a',th:'#7a8a54',f:'#4a4030',fh:'#665a42',sp:'#32291c',path:'#665a42'},gap:['#060a06','#2a3a26'],fl:['#c8e0a0','#e8e8a8','#ffffff'],
 props:[['ghostletter','K'],['swamplog'],['ghostletter','B'],['swamplog'],['ghostletter','W']],lm:'deadtree',lmx:6,
 pl:{a:'#3a4a36',b:'#8aa070',s:'blob',mark:'ghostk',m1:'#e8f0e8',m2:'#2a3a2a'}});
world('spell',{name:'Maple Lane',desc:'Canadian words, eh!',col:'#d83e32',
 pal:{o:'#2a160e',t:'#6a4a2c',l:'#7a8a38',a:'#a8482e',b:'#c8683a',c:'#e8a050',d:'#c83e32',e:'#e88a2e',f:'#f0c850',w:'#f8f0e0'},
 sky:['#5a8ab8','#78a0c4','#94b4cc','#b0c6d0','#cad4cc','#e0dcc4','#f0e2bc'],cl:{o:'#8aa0c0',H:'#ffffff',L:'#e8ecf0'},amb:'dust',ac:['#e88a2e','#d83e32','#f0c850'],
 far:['hills',22,9,29,5,11,2,'#b0603a','#8a4228'],near:['bumps',9,6,8,'#c8802a','#e8aa48','#9a5e22'],
 gnd:{t:'#9a7a3a',th:'#d0a850',f:'#7a5a38',fh:'#9a7648',sp:'#5a4028',path:'#d8b068'},gap:['#1a0a06','#6a3a20'],fl:['#d83e32','#e88a2e','#f0c850'],
 props:[['mapleleaf'],['mailbox'],['fence'],['mapleleaf'],['mailbox']],lm:'maple',lmx:4,
 pl:{a:'#b0482e',b:'#e8a050',s:'blob',mark:'leaf',m1:'#d83e32',m2:'#f8f0e0'}});
world('spell',{name:'Rhyme Reef',desc:'Words that sound the same.',col:'#e07a8a',
 pal:{o:'#14283a',t:'#8a6a48',l:'#4a9a7a',a:'#8a4a6a',b:'#c8708a',c:'#f0a8b0',d:'#e07a8a',e:'#e8b858',f:'#6ac0d0',w:'#fcf4ec',sea:'#4a8aa8'},
 sky:['#4a98c0','#5eaac8','#74bad0','#8ccad6','#a6d8da','#c0e4de','#d8f0e4'],cl:{o:'#7aa8c8',H:'#ffffff',L:'#e0f0f4'},amb:'bubble',ac:['#ffffff','#c8f0f8','#58aaae'],
 far:['waves',12,8,22,0,'#4a8aa8','#356c88'],near:['bumps',6,7,8,'#d87a8a','#f0a8a4','#a85a70'],
 gnd:{t:'#e0c890',th:'#f4e4b0',f:'#c8a870',fh:'#dcc088',sp:'#a88850',path:'#f4e4b0'},gap:['#0c2a40','#4a9ac0'],fl:['#e07a8a','#6ac0d0','#fcf4ec'],
 props:[['coralletter','I'],['shell'],['bubbles'],['coralletter','N'],['shell']],lm:'twintowers',lmx:2,
 pl:{a:'#3a7aa8',b:'#78c8d0',s:'stripes',mark:'shell',m1:'#f0a8b0',m2:'#fcf4ec'}});
world('spell',{name:'Ink Isles',desc:'Quills write on the waves.',col:'#a8d0e0',
 pal:{o:'#08081a',t:'#6a5a48',l:'#3a6a6a',a:'#282c58',b:'#4a5290',c:'#8a92d0',d:'#e8d8a8',e:'#c0a860',f:'#a8d0e0',w:'#f4ecd0',i:'#1c1c48'},
 sky:['#161a3a','#1e2248','#282c58','#343868','#444878','#585a88','#706c98'],cl:{o:'#2e3268',H:'#8a90d0',L:'#5a60a0'},amb:'star',ac:['#ffffff','#f6e08a','#a8d0e0'],sun:'moon',
 far:['isles',44,10,48,5,18,'#262a54','#3a3e70'],near:['waves',5,5,11,1,'#1e2a4a','#4a5a8a','#141c34'],
 gnd:{t:'#2e3a58',th:'#5a6a98',f:'#1e2640',fh:'#2e3858',sp:'#46528a',path:'#46528a'},gap:['#04040e','#1c2450'],fl:['#a8d0e0','#e8d8a8','#ffffff'],
 props:[['quill'],['inkdrop'],['scroll'],['quill'],['inkdrop']],lm:'inkwell',lmx:6,
 pl:{a:'#1c2250',b:'#5a64b8',s:'blob',mark:'ink',m1:'#e8d8a8',m2:'#a8d0e0'}});
world('spell',{name:'Rootstone Temple',desc:'Old word parts, new words.',col:'#4a7ab0',
 pal:{o:'#2a2418',t:'#6a5238',l:'#6a8a48',a:'#a89c84',b:'#d0c4a8',c:'#f0e8d4',d:'#4a7ab0',e:'#c89a3a',f:'#d8a058',w:'#faf6ec'},
 sky:['#5a9ac8','#74aed0','#8cc0d6','#a4d0da','#bcdcdc','#d4e6dc','#ece8d4'],cl:{o:'#8ab0c8',H:'#ffffff',L:'#e4eef4'},amb:'cloud',ac:[],sun:'sun',
 far:['hills',22,7,27,4,17,3,'#c8bca0','#a89c80'],near:['bumps',8,5,9,'#8a9a58','#b4c078','#68783e'],
 gnd:{t:'#c8b888',th:'#ecdcae',f:'#a89868',fh:'#c4b480',sp:'#8a7a4c',path:'#ecdcae'},gap:['#1a1408','#6a5a38'],fl:['#4a7ab0','#c89a3a','#faf6ec'],
 props:[['brokencol','S'],['scroll'],['rootstone'],['brokencol','P'],['scroll']],lm:'temple',lmx:2,
 pl:{a:'#a89868',b:'#e8dcb0',s:'stripes',mark:'column',m1:'#faf6ec',m2:'#4a7ab0'}});
world('spell',{name:'Library Labyrinth',desc:'Books make the maze.',col:'#e8c058',
 pal:{o:'#140c08',t:'#7a5a3a',l:'#4a6a4a',a:'#5a3a28',b:'#8a6038',c:'#c89a58',d:'#a8483e',e:'#3e7a8a',f:'#e8c058',w:'#f6ecd4'},
 sky:['#2a1c18','#34241c','#402c20','#4e3626','#5e4230','#715238','#86643e'],cl:{o:'#4a3224',H:'#a88a62',L:'#7a5e40'},amb:'firefly',ac:['#f6d890','#e8b858','#fff0c0'],
 far:['shelves',18,12,5,'#3a2618','#5a3e28'],near:['shelves',8,9,8,'#4a3220','#7a5a38','#32201a'],
 gnd:{t:'#5a2a3a',th:'#8a4a5a',f:'#3e1e2a',fh:'#52283a',sp:'#a07a3a',path:'#a07a3a'},gap:['#08040a','#3a1e2a'],fl:['#a07a3a','#c89a58','#f6ecd4'],
 props:[['bookstack',4],['candle'],['ladder'],['bookstack',5],['candle']],lm:'libarch',lmx:2,
 pl:{a:'#6a3a28',b:'#c8985a',s:'checker',mark:'book',m1:'#a8483e',m2:'#f6ecd4'}});
world('spell',{name:'Syllable Summit',desc:'Big words in small steps.',col:'#d86a7a',
 pal:{o:'#1e1230',t:'#6a4a3a',l:'#6a8a6a',a:'#6a5a82',b:'#9a8ab8',c:'#d4c8e4',d:'#d86a7a',e:'#e8a058',f:'#f0d070',w:'#fffaf4'},
 sky:['#5a4a88','#7a5a98','#9a6aa0','#b87ca4','#d490a4','#eca8a4','#f8c8a8'],cl:{o:'#9a7aa8',H:'#fff0e8',L:'#f0c8c8'},amb:'snow',ac:['#ffffff','#f0e0f0'],
 far:['peaks',18,28,28,8,'#7a5a90','#5a4072'],near:['peaks',8,13,16,3,'#8a6a9a','#e8e0f0','#5a4676'],
 gnd:{t:'#8a7a8a',th:'#c8b8c8',f:'#5a4a66',fh:'#76607e',sp:'#a090aa',path:'#c8b8c8'},gap:['#0c0618','#4a3a68'],fl:['#d86a7a','#f0d070','#fffaf4'],
 props:[['syllables'],['cairn'],['flagpole'],['syllables'],['cairn']],lm:'peakstack',lmx:4,
 pl:{a:'#6a4a88',b:'#d8a0c0',s:'stripes',mark:'peak',m1:'#fffaf4',m2:'#6a4a88'}});
world('spell',{name:'Storybook Village',desc:'Every house has a story.',col:'#c85a4a',
 pal:{o:'#2a1e18',t:'#7a5a3a',l:'#5a9a50',a:'#a85a4a',b:'#d07a5a',c:'#f0a888',d:'#c85a4a',e:'#4a8ab0',f:'#e8c458',w:'#fbf4e4'},
 sky:['#78b0d4','#8cc0dc','#a2cee0','#b8dae0','#cee4e0','#e4ecdc','#f4f0d8'],cl:{o:'#8aa8c8',H:'#ffffff',L:'#e8f0f4'},amb:'cloud',ac:[],
 far:['hills',20,7,26,4,5,2,'#9ab88a','#7a9a70'],near:['bumps',8,6,9,'#78a860','#a8cc80','#5a8448'],
 gnd:{t:'#7aa860',th:'#a8d080',f:'#b89868',fh:'#d4b484',sp:'#8a6c44',path:'#d4b484'},gap:['#1a2810','#4a6a38'],fl:['#c85a4a','#e8c458','#4a8ab0'],
 props:[['house'],['weathervane'],['lamppost'],['house'],['lamppost']],lm:'storycastle',lmx:2,
 pl:{a:'#5a9a50',b:'#a8d080',s:'checker',mark:'house',m1:'#c85a4a',m2:'#fbf4e4'}});
world('spell',{name:'Dictionary Keep',desc:'Every word lives here.',col:'#d8a040',
 pal:{o:'#08040e',t:'#6a4a3a',l:'#4a6a6a',a:'#3a2a62',b:'#6a52a8',c:'#a890e0',d:'#d8a040',e:'#c8506a',f:'#f0d070',w:'#fffaf0'},
 sky:['#120a24','#1a1030','#24163e','#301e4c','#40285c','#54346c','#6c4580'],cl:{o:'#3a2a62',H:'#8a6ab8',L:'#5a4488'},amb:'ember',ac:['#ffe08a','#ff9a3a','#d0501e'],sun:'moon',
 far:['castle',16,20,20,6,'#2a1a48','#4a3478'],near:['bumps',8,8,8,'#32245a','#6a52a8','#201640'],
 gnd:{t:'#3a2a62',th:'#7a62b0',f:'#221848',fh:'#32265c',sp:'#5a4698',path:'#5a4698'},gap:['#04020a','#32265c'],fl:['#d8a040','#c8506a','#a890e0'],
 props:[['letterflame','A'],['booktower'],['letterflame','Z'],['booktower'],['letterflame','Q']],lm:'keep',lmx:2,
 pl:{a:'#3a2a62',b:'#8a6ad0',s:'rings',mark:'aa',m1:'#f0d070',m2:'#08040e'}});
/* ================= ENGINE ================= */
const ORIGN=WORLDS.map(w=>w.name);
const gp=d=>d.pal;
const SC={};
function spr(d,name,args){const key=d.st+d.w+name+(args||[]).join(','),P=gp(d);if(!SC[key]){const f=SPR[name];if(!f){console.warn('[stream-worlds] no sprite',name);const[c]=cv(2,2);return c}SC[key]=f(P,...(args||[]))}return SC[key]}
const propsOf=d=>d.props.map(p=>spr(d,p[0],p.slice(1)));
const lmOf=d=>spr(d,d.lm);
function silDraw(g,f,c,e,hi,sh2,base,W,off){
 for(let x=0;x<W;x++){const v=f(x+off);if(v==null)continue;
  if(Array.isArray(v)){const t=v[0],b=v[1];rc(g,c,x,base-t,1,t-b);rc(g,e||c,x,base-b-1,1,1);continue}
  rc(g,c,x,base-v,1,v+4);if(hi){const pv=f(x+off-1);rc(g,(pv!=null&&!Array.isArray(pv)&&pv<v)?sh2:hi,x,base-v,1,1)}else rc(g,e,x,base-v,1,1)}}
const FARC=d=>d.far.slice(-2),NEARC=d=>d.near.slice(-3),FARS=d=>d.far.slice(0,-2),NEARS=d=>d.near.slice(0,-3);
const cloudSpr=d=>{const k='cl'+d.st+d.w;return SC[k]||(SC[k]=PXS(["....oooo.....","..ooHHHHoo...",".oHHHHLLLLoo.","oHHLLLLLLLLLo",".ooooooooooo."],d.cl))};
function ambStatic(g,d,W,HZ){const a=d.amb,ac=d.ac||[];
 if(a==='cloud'){const cl=cloudSpr(d);[[20,6],[110,14],[190,4],[236,20]].forEach(([x,y])=>g.drawImage(cl,x,y));return}
 if(a==='star'){for(let i=0;i<46;i++){const x=Math.floor(hsh(i,1)*W),y=Math.floor(hsh(i,2)*(HZ-6));rc(g,ac[i%3]||'#fff',x,y,1,1);if(i%7===0){rc(g,ac[0]||'#fff',x-1,y,3,1);rc(g,ac[0]||'#fff',x,y-1,1,3)}}return}
 for(let i=0;i<26;i++){const x=Math.floor(hsh(i,4)*W),y=a==='snow'||a==='bubble'?Math.floor(hsh(i,5)*(HZ+12)):Math.floor(8+hsh(i,5)*(HZ+8));rc(g,ac[i%ac.length]||'#fff',x,y,1,1);if(i%6===0&&a!=='dust')rc(g,ac[(i+1)%ac.length]||'#fff',x+1,y,1,1)}}
function sunDraw(g,d,cx,cy){const k=d.sun;if(!k)return;const disc=(r,c)=>{for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r+.5-y*y));rc(g,c,cx-w,cy+y,w*2+1,1)}};
 if(k==='sun'){disc(9,'#f0dca8');disc(7,'#fbeec8');disc(5,'#fff8e0')}else{disc(9,'#e8e4c8');disc(8,'#f6f2d8');g.fillStyle=d.sky[0];for(let y=-8;y<=8;y++){const w=Math.floor(Math.sqrt(64.5-y*y));rc(g,d.sky[1],cx+4-w+3,cy+y,w*2+1,1)}}}
function skyBands(g,d,W,H,bh){const S=d.sky;S.forEach((c,i)=>{rc(g,c,0,i*bh,W,bh);if(i){for(let x=i%2;x<W;x+=2)rc(g,S[i-1],x,i*bh,1,1)}});rc(g,S[S.length-1],0,S.length*bh,W,H)}
/* ---------- the lesson arena (256x72, like the Typing worlds' scenes) ---------- */
function sceneCanvas(d){if(d._scene)return d._scene;const[c,g]=cv(256,72),HZ=52,k=.8,G=d.gnd;
 skyBands(g,d,256,72,8);sunDraw(g,d,196,18);ambStatic(g,d,256,HZ);
 if(d.water){rc(g,d.water,0,HZ-8,256,14);for(let x=0;x<256;x+=6)rc(g,sh(d.water,.25),x+(x*7%5),HZ-5+(x%3)*3,3,1)}
 const[fc,fe]=FARC(d);silDraw(g,mkSil(FARS(d),k,HZ),fc,fe,null,null,HZ,256,40+d.w*37);
 const lm=lmOf(d);g.drawImage(lm,d.lmx||2,HZ+1-lm.height);
 const[nc,nh,ns]=NEARC(d);silDraw(g,mkSil(NEARS(d),k,HZ),nc,nc,nh,ns,HZ+4,256,d.w*53);
 rc(g,G.t,0,HZ+4,256,3);rc(g,G.th,0,HZ+4,256,1);rc(g,G.f,0,HZ+7,256,72-HZ-7);rc(g,G.fh,0,HZ+7,256,1);
 for(let x=0;x<256;x+=2){const h=(x*7919+d.w*31)%53;if(h<18)rc(g,G.sp,x,HZ+10+(h%12),2,1);if(h>44)rc(g,G.sp,x+1,HZ+14+(h%6),1,1)}
 for(let x=0;x<256;x++){const y=HZ+13+Math.round(2.4*Math.sin(x/21+d.w)+1.4*Math.sin(x/7));rc(g,sh(G.path,-.28),x,y+4,1,1);rc(g,G.path,x,y,1,4);rc(g,sh(G.path,.22),x,y,1,1)}
 const P=propsOf(d),xs=[8,54,96,134,172,214,240];xs.forEach((x,i)=>{const s=P[i%P.length],y=HZ+8+((i*5)%9)+(s.height>24?-2:0);g.drawImage(s,x-(s.width>>1),62+((i*5)%7)-s.height)});
 return d._scene=c}
const sceneURL=d=>d._sceneURL||(d._sceneURL=sceneCanvas(d).toDataURL());
/* ---------- map planets (28x28) and the world header silhouette (180x44) ---------- */
function marks(g,m,a,b){const cx=14,cy=14,R=(x,y,w,h,c)=>rc(g,c,cx+x,cy+y,w,h);
 const T={abacus:()=>{[-4,0,4].forEach((y,i)=>{R(-6,y,12,1,b);[-5,-2,2,4].forEach((x,j)=>{if((i+j)%2)R(x,y-1,2,3,a)})})},
 domino:()=>{R(-4,-6,8,12,a);R(-4,0,8,1,b);[[-2,-4],[1,-4],[-2,3],[1,3],[-0,-2+6]].forEach(([x,y])=>R(x,y,2,2,b))},
 lily:()=>{blob(g,b,cx,cy+1,6,3);blob(g,a,cx,cy+1,5,2);R(0,1,6,1,b);R(-1,-5,1,3,a);R(-3,-4,5,1,a)},
 cubes:()=>{R(-6,0,6,6,a);R(0,0,6,6,b);R(-3,-6,6,6,a);R(-3,-6,6,1,b)},
 array:()=>{for(let y=0;y<3;y++)for(let x=0;x<3;x++)R(-5+x*4,-5+y*4,3,3,(x+y)%2?a:b)},
 prism:()=>{tri(g,a,cx,cy-6,12,12,1);tri(g,b,cx,cy-3,8,6,1)},
 pie:()=>{blob(g,b,cx,cy,6,6);for(let y=-6;y<=0;y++)for(let x=0;x<=6;x++)if(x*x+y*y<=36)R(x,y,1,1,a)},
 scale:()=>{R(-1,-6,2,12,b);R(-6,-5,12,2,b);R(-7,-1,5,3,a);R(2,1,5,3,a);R(-4,5,8,1,b)},
 minus:()=>{R(-7,-1,14,3,a);R(-7,-1,14,1,b)},
 question:()=>{txt(g,'?',cx-6,cy-5,a);R(-5,-4,1,1,a);[...'?'].length;rc(g,a,cx-3,cy-3,0,0);bigGl(g,'?',cx-3,cy-5,2,a)},
 clock:()=>{blob(g,b,cx,cy,6,6);blob(g,a,cx,cy,5,5);R(0,-4,1,5,b);R(0,0,4,1,b)},
 inf:()=>{for(const ox of[-4,3]){blob(g,a,cx+ox,cy,3,3);blob(g,m1c(a,b),cx+ox,cy,1,1)}},
 abc:()=>txt(g,'ABC',cx-6,cy-3,a),aei:()=>{txt(g,'AEI',cx-6,cy-3,a)},
 sparkle:()=>{R(-1,-6,2,12,a);R(-6,-1,12,2,a);R(-3,-3,6,6,b);R(-1,-1,2,2,a)},
 ghostk:()=>{for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(FTR.K[y][x]==='#')for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j+x+y)%2===0)R(-5+x*3+i,-7+y*3+j,1,1,a)},
 leaf:()=>{R(-1,-6,2,4,a);R(-5,-3,10,3,a);R(-4,0,8,3,a);R(-2,3,4,2,a);R(0,5,1,3,b);R(-6,-1,2,2,a);R(4,-1,2,2,a)},
 shell:()=>{tri(g,a,cx,cy-5,11,12,1);for(const x of[-3,0,3])R(x,0,1,5,b)},
 ink:()=>{tri(g,a,cx,cy-7,7,7,1);blob(g,a,cx,cy+2,4,4);R(-2,0,1,2,b)},
 column:()=>{R(-6,-7,12,2,a);R(-4,-5,3,10,a);R(1,-5,3,10,a);R(-6,5,12,2,a)},
 book:()=>{R(-7,-4,6,9,a);R(1,-4,6,9,a);R(0,-4,1,9,b);R(-5,-2,3,1,b);R(2,-2,3,1,b);R(-5,1,3,1,b);R(2,1,3,1,b)},
 peak:()=>{tri(g,a,cx,cy-6,12,14,1);R(-1,-6,2,3,b);R(0,-8,5,2,b)},
 house:()=>{R(-5,-1,10,7,a);tri(g,b,cx,cy-7,6,13,1);R(-1,2,3,4,b)},
 aa:()=>{bigGl(g,'A',cx-5,cy-5,2,a);}};
 const m1c=(x,y)=>y;(T[m]||(()=>{}))()}
function globeCanvas(d){const p=d.pl,N=28,Rr=11.5,cx=13.5,cy=13.5,[c,g]=cv(N,N);
 const land=(x,y,i)=>{let v=0;for(let k=0;k<6;k++){const bx=cx+(hsh(d.w*9+k,1)-.5)*16,by=cy+(hsh(d.w*9+k,2)-.5)*16,br=3.5+hsh(d.w*9+k,3)*3.5,dd=Math.hypot(x-bx,y-by);if(dd<br)v+=1-dd/br}return v};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x+.5-cx,dy=y+.5-cy,r=Math.hypot(dx,dy);if(r>Rr)continue;if(r>Rr-1.1){rc(g,'#1b1626',x,y,1,1);continue}
  const ld=Math.hypot(x+.5-9,y+.5-8)/(2*Rr),shd=ld<.22?.24:ld<.5?0:ld<.7?-.2:-.4;let col=p.a;
  if(p.s==='blob')col=land(x,y)>.3?p.b:p.a;else if(p.s==='stripes')col=(Math.floor((y+Math.round(Math.sin(x/4+d.w)*1.5))/3))%2?p.b:p.a;
  else if(p.s==='grid')col=(x%5===0||y%5===0)?p.b:p.a;else if(p.s==='dots')col=((x*7+y*3)%9===0||(x*3+y*5)%11===0)?p.b:p.a;
  else if(p.s==='checker')col=(((x>>2)+(y>>2))%2)?p.b:p.a;else if(p.s==='rings')col=Math.floor(r/2.6)%2?p.b:p.a;
  rc(g,sh(col,shd),x,y,1,1)}
 marks(g,p.mark,p.m1,p.m2);rc(g,'#fff6e0',8,7,2,1);rc(g,'#fff6e0',8,8,1,1);return c}
function terrainCanvas(d){if(d._terr)return d._terr;const W=180,H=44,[c,g]=cv(W,H),rnd=hsh;
 const f1=mkSil(FARS(d),.8,H),f2=mkSil(NEARS(d),.8,H);
 const ramp=x=>Math.min(1,Math.max(0,(x/W-.02)/.55)),[fc,fe]=FARC(d),[nc,nh,ns]=NEARC(d);
 const top=(f,x,l)=>{let v=f(x*2+d.w*40);if(Array.isArray(v))v=v[0]>60?(v[1]>0?14:10):v[0];if(v==null)v=0;return Math.round(H-ramp(x)*(Math.min(v,30)*.6+(l?8:2)+(l?6:2)))};
 for(let x=0;x<W;x++){const t=top(f1,x,1);rc(g,fc,x,t,1,H-t)}
 const tops=[];for(let x=0;x<W;x++){const t=top(f2,x,0);tops.push(t);rc(g,nc,x,t,1,H-t);rc(g,nh,x,t,1,1);if(t<H-6)rc(g,ns,x,H-4,1,4)}
 const P=propsOf(d).filter(s=>s.height<=34);let n=0;for(let x=70;x<W-6&&P.length;x+=18+Math.floor(hsh(x,d.w)*14)){const s=P[n++%P.length];if(ramp(x)<.5)continue;g.drawImage(s,x-(s.width>>1),tops[x]-s.height+3)}
 return d._terr=c}
const globeURL=d=>d._globeURL||(d._globeURL=globeCanvas(d).toDataURL()),terrURL=d=>d._terrURL||(d._terrURL=terrainCanvas(d).toDataURL());
/* ---------- the runner theme (runner.js asks KKS_WORLDS.runnerTheme(L)) ---------- */
function runnerThemeOf(d){if(d._rt)return d._rt;const P=gp(d),[fc,fe]=FARC(d),[nc,nh,ns]=NEARC(d);
 const rk=(o,H,L,M,D)=>({o,H,L,M,D,G:P.l,g:sh(P.l,-.25)});
 const sk=(o,R,r,B,b,D,G)=>({o,R,r,B,b,D,G}),tk=(o,Pp,G,g2)=>({o,P:Pp,G,g:g2});
 const front=['firefly','spore','dust','ember','snow','bubble'].includes(d.amb)?1:0;
 const PR=propsOf(d).filter(s=>s.height<=36),LM=lmOf(d),step=92;
 const t={name:d.name,id:(d.st==='math'?100:200)+d.w,sky:d.sky,cl:d.cl,amb:d.amb,ambFront:front,ac:d.ac,sun:d.sun,
  A:{f:mkSil(FARS(d),1,100),c:fc,e:fe},B:{f:mkSil(NEARS(d),1,100),c:nc,hi:nh,sh:ns},
  gnd:{t:d.gnd.t,th:d.gnd.th,f:d.gnd.f,fh:d.gnd.fh,sp:d.gnd.sp},gap:d.gap,fl:d.fl,
  stone:{o:P.o,H:P.c,L:P.b,M:P.a,D:sh(P.a,-.3),G:P.l,g:sh(P.l,-.25),Y:P.f},vine:{o:P.o,d:sh(P.l,-.3),l:P.l,t:P.f},
  spr:{base:[rk(P.o,P.c,P.b,P.a,sh(P.a,-.3)),sk(P.o,sh(P.t,.45),sh(P.t,.2),P.t,sh(P.t,-.2),sh(P.t,-.4),P.l),tk(P.o,P.f,P.l,sh(P.l,-.3))]},
  decoFar(g,cam){const Wd=(window.RUNNER&&RUNNER.C&&RUNNER.C.W)||320,par=.3,sp=420,k0=Math.floor((cam*par-LM.width)/sp);for(let k=k0;k<=k0+Math.ceil(Wd/sp)+2;k++){const x=Math.round(k*sp+hsh(k,d.w)*90+30-cam*par);if(x>Wd||x<-LM.width)continue;g.drawImage(LM,x,102-LM.height)}},
  deco(g,cam){const Wd=(window.RUNNER&&RUNNER.C&&RUNNER.C.W)||320,par=.62,k0=Math.floor((cam*par-60)/step);for(let k=k0;k<=k0+Math.ceil(Wd/step)+2;k++){const r=hsh(k,d.w*7);if(r<.22)continue;const s=PR[Math.floor(hsh(k,d.w*13)*PR.length)],x=Math.round(k*step+r*34-cam*par);if(x>Wd||x<-s.width)continue;g.drawImage(s,x,100-s.height)}}};
 return d._rt=t}
/* ---------- swap names / colours in the shared world tables ---------- */
let OW=null;
function applyNames(id){
 try{if(!OW)OW={wn:WORLDS.map(w=>w.name),rc:REGIONS.map(r=>r.color)};
  const L=WD[id];
  WORLDS.forEach((W,k)=>{W.name=L?(L[k]?L[k].name:W.name):OW.wn[k]});
  REGIONS.forEach((R,r)=>{if(r===1)return;try{if(!L){R.color=OW.rc[r];return}const w=worldOfRegion(r),d=L[w-1];if(!d)return;R.name=d.name;R.desc=d.desc;R.color=d.col}catch(e){}})
  /* Review / Boss Test lesson titles use the stream's own world name (Typing keeps its originals) */
  LESSONS.forEach(l=>{if(!l||(l.sp!=='x9r'&&l.sp!=='x9b'))return;if(l._t0===undefined)l._t0=l.t;
   if(!L){l.t=l._t0;return}
   const d=L[worldOfRegion(l.r)-1];if(!d)return;
   l.t=d.name+(l.r===1?' Part 2':'')+(l.sp==='x9r'?' Review':' Boss Test')})}catch(e){console.warn('[stream-worlds names]',e)}}
K.onOverlay=id=>applyNames(WD[id]?id:null);
/* ---------- arena: the lesson scene follows the stream's world ---------- */
const _scene=sceneSVG;
sceneSVG=function(c){try{if(WD[K.cur]&&typeof P!=='undefined'&&P&&LESSONS[P.i]){const d=WD[K.cur][worldOf(P.i)-1];if(d)return `<svg class="scene" viewBox="0 0 256 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${sceneURL(d)}" width="256" height="72"/></svg>`}}catch(e){console.warn('[stream-worlds scene]',e)}return _scene.apply(this,arguments)};
/* ---------- map + home ---------- */
const _rm=renderMap;
renderMap=function(){const r=_rm.apply(this,arguments);
 try{const L=WD[K.cur];if(L){const root=document.querySelector('#s-map');if(root){
  root.querySelectorAll('.worldhead').forEach(h=>{const w=+String(h.id).replace('world-','');const d=L[w-1];if(!d)return;const gi=h.querySelector('img.globe'),ti=h.querySelector('img.wh-land');if(gi)gi.src=globeURL(d);if(ti)ti.src=terrURL(d)});
  root.querySelectorAll('.wpick .wp').forEach((b,k)=>{const d=L[k],gi=b.querySelector('img.globe');if(d&&gi)gi.src=globeURL(d)})}}}catch(e){console.warn('[stream-worlds map]',e)}
 return r};
/* home tiles: K.worldArt(id,w) gives the tile's mini world strip (streams.js draws it) */
K.worldArt=(id,w)=>{const L=WD[id],d=L&&L[w-1];return d?{scene:sceneURL(d),globe:globeURL(d),name:d.name,col:d.col}:null};
/* ---------- exports ---------- */
window.STREAM_WORLDS={};Object.keys(WD).forEach(id=>{window.STREAM_WORLDS[id]=WD[id].map(d=>({w:d.w,name:d.name,desc:d.desc,color:d.col}))});
K.worldName=(id,w)=>{const L=WD[id];if(L&&L[w-1])return L[w-1].name;return ORIGN[w-1]||''};
window.KKS_WORLDS={runnerTheme:L=>{if(!L||!WD[L.stream])return null;const d=WD[L.stream][Math.max(0,Math.min(11,(+L.tier||0)))];return d?runnerThemeOf(d):null},
 defs:WD,parts:(st,w)=>{const d=WD[st][w-1];return{scene:sceneCanvas(d),props:propsOf(d),lm:lmOf(d),globe:globeCanvas(d),terr:terrainCanvas(d)}}};
try{if(K.cur!=='typing'&&WD[K.cur]){applyNames(K.cur);if(typeof redraw==='function')redraw()}}catch(e){}
})();
