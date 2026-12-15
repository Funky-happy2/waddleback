// Polar night, aurora, a colony of penguins, and snow that settles on the real windows on screen.
const Show=(()=>{
const U=2,CELL=2,calmer=matchMedia('(prefers-reduced-motion: reduce)');          // one snow pixel is 2 points, to match the pixel art
let sky,sg,snow,g,band,stars=[],night=0,nightTo=0,glow=0,glowTo=0,burst=0,bx=0,by=0,rate=0,flakes=[],piles=new Map,colony=[],clock=0,lastM=[0,0],dirty=false,seen=null;
function make(){if(sky)return;sky=document.createElement('canvas');snow=document.createElement('canvas');sky.id='sky';snow.id='snow';document.body.prepend(sky,snow);sg=sky.getContext('2d');g=snow.getContext('2d');
  band=[['60,255,170','40,200,220'],['90,240,200','120,120,255'],['170,120,255','255,120,200']].map(([a,b])=>{const c=document.createElement('canvas');c.width=1;c.height=100;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,100);q.addColorStop(0,`rgba(${b},0)`);q.addColorStop(.45,`rgba(${b},.35)`);q.addColorStop(.86,`rgba(${a},.85)`);q.addColorStop(1,`rgba(${a},0)`);x.fillStyle=q;x.fillRect(0,0,1,100);return c});size()}
function size(){const w=Math.ceil(W.w/6),h=Math.ceil(W.h/6);if(sky.width!=w||sky.height!=h){sky.width=w;sky.height=h;snow.width=Math.ceil(W.w/U);snow.height=Math.ceil(W.h/U);stars=[...Array(90)].map(()=>[Math.random()*w,Math.random()**1.6*h*.75,Math.random()*6.3,.4+Math.random()*.6]);piles.clear()}}
// ---- where snow can settle: every uncovered stretch of window top, and the ground ----
function surfaces(){if(seen===wins&&piles.has('ground'))return;seen=wins;const live=new Set(['ground']);
  const put=(id,x,y,w,ok)=>{live.add(id);const p=piles.get(id),n=Math.floor(w/U/CELL);if(p&&Math.abs(p.x-x)<3&&Math.abs(p.y-y)<3&&p.h.length==n){p.ok=ok;for(let i=0;i<n;i++)if(!ok[i])p.h[i]=0;return}if(p)shake(p);piles.set(id,{x,y,h:new Float32Array(n),ok})};
  for(const w of wins.slice(0,14)){const n=Math.floor(w[3]/U/CELL);if(w[2]<W.top+12||w[2]>W.ground-30||n<12)continue;put(w[0],w[1],w[2],w[3],Uint8Array.from({length:n},(_,i)=>i>2&&i<n-3&&topAt(w,w[1]+(i+.5)*U*CELL)?1:0))}
  put('ground',0,W.ground,W.w,new Uint8Array(Math.floor(W.w/U/CELL)).fill(1));
  for(const[k,p]of piles)if(!live.has(k)){shake(p);piles.delete(k)}}
function shake(p){let n=0;for(let i=0;i<p.h.length&&n<150;i++)if(p.h[i]>1.5&&Math.random()<.5){n++;flakes.push({x:p.x+i*U*CELL,y:p.y-p.h[i]*Math.random()*U,vx:rnd(-50,50),vy:rnd(-30,60),s:2,free:.5})}}      // the window moved: its snow tumbles off
function dig(x,y,r,push=0){for(const p of piles.values()){const c=Math.round((x-p.x)/U/CELL),q=Math.ceil(r/U/CELL);for(let i=Math.max(0,c-q);i<=Math.min(p.h.length-1,c+q);i++){const h=p.h[i];if(h<.8||y<p.y-h*U-r||y>p.y+8)continue;p.h[i]=h*.35;if(flakes.length<700+rate*8&&Math.random()<.6)flakes.push({x:p.x+i*U*CELL,y:p.y-h*U,vx:push+rnd(-70,70),vy:rnd(-190,-50),s:Math.random()<.4?3:2,free:.35})}}}
// A mound made of the very same snow: it piles up, sprays when somebody lands in it, and can be pushed along.
const gp=()=>{make();surfaces();return piles.get('ground')},cells=(p,x,r,f)=>{const c=Math.round((x-p.x)/U/CELL),q=Math.ceil(r/U/CELL);for(let i=Math.max(0,c-q);i<=Math.min(p.h.length-1,c+q);i++)f(i,(i-c)/q)};
function heap(x,half,high,k){const p=gp();dirty=true;cells(p,x,half,(i,d)=>{p.h[i]=Math.max(p.h[i],high*k*Math.pow(1-d*d,.8)*(.93+.07*Math.sin(i*.9)))})}
function crash(x,half,v){const p=gp(),add=[];dirty=true;cells(p,x,half*1.3,(i,d)=>{d*=1.3;const h=p.h[i],a=Math.abs(d);if(a>1){add.push([i,(1.3-a)*14]);return}if(h<.6)return;
    if(!calmer.matches)for(let n=Math.min(7,Math.ceil(h/3.2));n>0&&flakes.length<1500+rate*8;n--)flakes.push({x:p.x+i*U*CELL+rnd(-3,3),y:p.y-Math.random()*h*U,vx:(d*1.15+rnd(-.28,.28))*v,vy:-(1.25-a*.55)*v*rnd(.45,1.2),s:1+Math.random()*3|0,free:rnd(.7,1.3),back:true});p.h[i]=h*(.14+.55*a*a)});for(const[i,n]of add)if(p.h[i]>1)p.h[i]+=Math.min(n,4)}
function plow(x,dir,got){const p=gp(),c=Math.round((x-p.x)/U/CELL),reach=n=>{for(let j=-6;j<n;j++){const i=c+dir*j;if(i>=0&&i<p.h.length){got+=p.h[i];p.h[i]=0}}};dirty=true;got=0;reach(24);reach(24+Math.sqrt(got)*2.4|0);
    const n=Math.max(8,Math.min(95,Math.sqrt(got)*2.2|0)),hi=Math.min(38,got*1.45/n);for(let j=0;j<n;j++){const i=c+dir*(j+2);if(i>=0&&i<p.h.length)p.h[i]=hi*Math.pow(Math.sin((j+.5)/n*3.1416),.8)*(.94+.06*Math.sin(i*.9))}
    if(Math.random()<.3&&!calmer.matches)flakes.push({x:x+dir*rnd(10,40),y:p.y-hi*U*.8,vx:dir*rnd(20,120),vy:-rnd(60,190),s:2,free:.6,back:true});return got}
function cover(high){const p=gp();dirty=true;for(let i=0;i<p.h.length;i++)if(p.ok[i]!==false)p.h[i]=Math.max(p.h[i],high*(.75+.25*Math.sin(i*.35)))}
// Something huge comes up: the snow flies out to both sides and leaves a hole.
function blast(x,half,v,n=520){make();const p=gp();dirty=true;cells(p,x,half*1.5,(i,d)=>{d*=1.5;const a=Math.abs(d);p.h[i]=a>1?p.h[i]+(1.5-a)*18:p.h[i]*(.04+.3*a*a)});
  if(!calmer.matches)for(let i=0;i<n&&flakes.length<1700+rate*8;i++){const d=rnd(-1,1),a=Math.abs(d);flakes.push({x:x+d*half,y:W.ground-rnd(2,16),vx:(d*1.5+rnd(-.35,.35))*v,vy:-(1.35-a*.7)*v*rnd(.35,1.25),s:Math.random()<.35?4:Math.random()<.6?3:2,free:rnd(.8,1.6),back:true})}}
// The beam: snow lets go of the ground, spins and goes up.
function suck(x,y,half,dt){make();const p=gp();dirty=true;let got=0;cells(p,x,half,(i,d)=>{const k=Math.min(p.h[i],dt*9*(1.1-Math.abs(d)));p.h[i]-=k;got+=k});
  if(!calmer.matches)for(let i=0,n=Math.min(9,got*.7+dt*45);i<Math.floor(n)+(Math.random()<n%1?1:0)&&flakes.length<1500+rate*8;i++)flakes.push({x:x+rnd(-half,half),y:W.ground-rnd(0,8),vx:0,vy:rnd(-60,-10),s:Math.random()<.4?3:2,o:Math.random()*6.3,free:0,up:[x,y]});return got}
// Party pieces: a ring of light, paper confetti, and slow coloured beams. Never flashing.
const PAPER=['#ff9f43','#ffd35c','#7fc1de','#8fd6a8','#e58fb1','#b79be0','#fff'];let rings=[],beam=0,beamTo=0;
function confetti(x,y,n=70,v=420){make();if(!calmer.matches)for(let i=0;i<n&&flakes.length<1700+rate*8;i++){const a=-rnd(.15,.85)*3.1416,s=rnd(.35,1.1)*v;flakes.push({x:x+rnd(-12,12),y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*1.3,s:rnd(2,4)|0,w:1,o:Math.random()*6.3,free:rnd(.5,.9),c:pick(PAPER),paper:true})}}
function drawParty(dt){beam+=(beamTo-beam)*(1-Math.exp(-dt*2));if(beam>.01&&!calmer.matches){const w=sky.width,h=sky.height;sg.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const x=w*(i+.5)/5,a=Math.sin(clock*.9+i*1.9)*.55,c=PAPER[i],X=x+Math.tan(a)*h,q=sg.createLinearGradient(0,0,0,h);q.addColorStop(0,c+'b0');q.addColorStop(1,c+'08');sg.globalAlpha=beam*.6;sg.fillStyle=q;sg.beginPath();sg.moveTo(x-1,0);sg.lineTo(x+1,0);sg.lineTo(X+w*.07,h);sg.lineTo(X-w*.07,h);sg.fill()}sg.globalAlpha=1}
  rings=rings.filter(r=>{r.t+=dt;const k=r.t/r.T;if(k>=1)return false;const R=r.r*(1-(1-k)**3)/U,n=Math.max(12,R*1.6|0),s=k<.5?3:k<.8?2:1;for(let i=0;i<n;i++){const a=i/n*6.2832;g.fillStyle='#1b2233';g.globalAlpha=(1-k)*.35;g.fillRect((r.x/U+Math.cos(a)*R|0),(r.y/U+Math.sin(a)*R*.6|0)+1,s,s);g.fillStyle=r.c;g.globalAlpha=1-k;g.fillRect(r.x/U+Math.cos(a)*R|0,r.y/U+Math.sin(a)*R*.6|0,s,s)}g.globalAlpha=1;return true})}
const tall=id=>id=='ground'?13:9;
function settle(f,y0){const X=f.x;for(const[id,p]of piles){const i=Math.floor((X-p.x)/U/CELL);if(i<0||i>=p.h.length||!p.ok[i])continue;const top=p.y-p.h[i]*U;if(y0<=top+3&&f.y>=top){let j=i;for(const k of[i-1,i+1])if(k>=0&&k<p.h.length&&p.ok[k]&&p.h[k]<p.h[j]-.6)j=k;
    const edge=Math.min(1,Math.min(j,p.h.length-1-j)/9);if(p.h[j]<tall(id)*(id=='ground'?1:edge)*(.75+.25*Math.sin(j*.35)))p.h[j]+=f.s*.95;return true}}return false}
// ---- the colony: leaps in from the side, lands on windows, slides off ----
const COLS=['classic','sky','mint','lavender','classic','rose','cocoa','snow','classic','midnight'];
function parade(n=9,dir=1,egg){if(calmer.matches)return;for(let i=0;i<n;i++){const last=i==n-1,p=new Pen({x:dir>0?-90:W.w+90,y:last?W.ground:rnd(W.h*.12,W.h*.55),vy:rnd(-260,-60),dir,stage:last||i%3?'adult':'chick',colour:COLS[i%COLS.length]});p.cv.hidden=true;p.vx=dir*rnd(400,620)*(last?.8:1);p.wait=i*.42+(last?.7:0);p.air=!last;p.egg=last&&egg;colony.push(p)}}
function march(dt){for(const p of[...colony]){if((p.wait-=dt)>0)continue;p.cv.hidden=false;const y0=p.y;p.x+=p.vx*dt;if(p.air||p.y<W.ground){p.vy+=1500*dt;p.y+=p.vy*dt}
    let floor=W.ground;for(const w of wins)if(y0<=w[2]+6&&w[2]<floor&&w[2]>W.top+p.tall*.7&&topAt(w,p.x))floor=w[2];
    if(p.y>=floor){if(p.vy>420&&!p.egg){chirp([rnd(500,760)],.03);dig(p.x,floor,26,p.vx*.3);p.y=floor;p.vy*=-.28}else{p.y=floor;p.vy=0}p.air=false;p.set('slide');if(Math.random()<dt*26)dig(p.x+p.dir*p.half,floor-2,10,p.vx*.35)}
    else if(p.vy>60||p.air)p.set(p.air||floor-p.y>40?'fall':'slide');
    p.step(dt);p.draw();if(p.x<-140||p.x>W.w+140){p.cv.remove();colony.splice(colony.indexOf(p),1)}}}
function frame(dt){const want=night>.01||nightTo||glow>.01||glowTo||burst>.01||rate||flakes.length||colony.length||dirty||rings.length||beam>.01||beamTo;if(!want){if(sky&&!sky.hidden){sky.hidden=snow.hidden=true;piles.clear()}return}
  make();sky.hidden=snow.hidden=false;size();surfaces();clock+=dt;const e=k=>1-Math.exp(-dt*k);night+=(nightTo-night)*e(1.5);glow+=(glowTo-glow)*e(1.1);burst*=Math.exp(-dt*1.6);
  // sky
  const w=sky.width,h=sky.height;sg.globalCompositeOperation='source-over';sg.clearRect(0,0,w,h);if(night>.01){const q=sg.createLinearGradient(0,0,0,h);q.addColorStop(0,`rgba(7,10,38,${.86*night})`);q.addColorStop(1,`rgba(16,28,66,${.5*night})`);sg.fillStyle=q;sg.fillRect(0,0,w,h);
    sg.fillStyle='#fff';for(const[x,y,t,b]of stars){sg.globalAlpha=night*b*(.55+.45*Math.sin(clock*2+t));sg.fillRect(x|0,y|0,1,1)}sg.globalAlpha=1}
  if(glow>.01){sg.globalCompositeOperation='lighter';for(let b=0;b<3;b++)for(let x=0;x<w;x++){const u=x/w*6.3,t=clock*.35+b*1.9,y=h*(.3+b*.1)+Math.sin(u*1.1+t)*h*.07+Math.sin(u*2.7-t*1.4)*h*.035,len=h*(.24+.09*Math.sin(u*1.7+t*1.3)),a=.5+.5*Math.sin(u*(2+b)+t*2.1+Math.sin(u*5+t));sg.globalAlpha=glow*(.16+.6*a*a)*Math.min(1,clock*3-x/w*2+1>0?1:0);sg.drawImage(band[b],x,y-len,1,len)}sg.globalAlpha=1}
  if(burst>.01){sg.globalCompositeOperation='lighter';const r=h*(.35+.6*(1-burst)),q=sg.createRadialGradient(bx/6,by/6,0,bx/6,by/6,r);q.addColorStop(0,`rgba(255,236,190,${burst})`);q.addColorStop(.35,`rgba(255,190,110,${.45*burst})`);q.addColorStop(1,'rgba(255,170,90,0)');sg.fillStyle=q;sg.fillRect(0,0,w,h)}
  // snow
  const N=rate*dt*W.w/1440;for(let i=0;i<Math.floor(N)+(Math.random()<N%1?1:0)&&flakes.length<2600;i++)flakes.push({x:rnd(-60,W.w+60),y:W.top-4,vx:0,vy:rnd(70,170),s:Math.random()<.25?3:Math.random()<.6?2:1,o:Math.random()*6.3,free:0});
  const mv=Math.hypot(M.x-lastM[0],M.y-lastM[1]);if(mv>3&&mv<400)dig(M.x,M.y,13,(M.x-lastM[0])*5);lastM=[M.x,M.y];
  g.clearRect(0,0,snow.width,snow.height);march(dt);
  flakes=flakes.filter(f=>{const y0=f.y;if(f.up){f.vy=Math.max(-620,f.vy-520*dt);f.vx=(f.up[0]-f.x)*3.2+Math.cos(clock*11+f.o)*130*Math.min(1,(f.y-f.up[1])/120);if(f.y<=f.up[1]+14)return false}else if(f.free>0){f.free-=dt;f.vy+=700*dt}else{f.vx+=(Math.sin(clock*1.3+(f.o||0))*26-f.vx)*dt*2;if(f.vy>180)f.vy*=.98;const dx=f.x-M.x,dy=f.y-M.y,d=dx*dx+dy*dy;if(d<4900){f.vx+=dx*dt*14;f.vy+=dy*dt*6}}
    f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y>W.h||f.free>0&&f.vy>0&&!f.back&&f.y>W.ground+2||(!f.up&&(!(f.free>0)||f.back&&f.vy>0)&&(f.paper?f.y>W.ground-2:settle(f,y0))))return false;if(f.paper&&Math.sin(clock*9+f.o)<-.2){g.fillStyle=f.c;g.fillRect(f.x/U|0,f.y/U|0,f.s,1);return true}const X=f.x/U|0,Y=f.y/U|0;if(!f.c){g.fillStyle=f.s>1?'#8fbcd6':'#a9cfe4';g.fillRect(X,Y,f.s+(f.s>1?1:0),f.s+(f.s>1?1:0))}if(f.c||f.s>1){g.fillStyle=f.c||'#fff';g.fillRect(X,Y,f.s,f.s)}return true});
  drawParty(dt);dirty=false;for(const[id,p]of piles){const n=p.h.length;for(let i=0;i<n;i++){let v=p.h[i];if(v<.05)continue;if(i&&i<n-1&&p.ok[i-1]&&p.ok[i+1])v=p.h[i]+=((p.h[i-1]+p.h[i+1])/2-v)*Math.min(1,dt*.5);if(!rate)v=p.h[i]=Math.max(0,v-dt*.55);dirty=true;const H=Math.round(v),X=Math.round(p.x/U)+i*CELL,Y=Math.round(p.y/U);if(H){if(H>1){g.fillStyle='#8fbcd6';g.fillRect(X,Y-H-1,CELL,1)}g.fillStyle='#bcdcf0';g.fillRect(X,Y-H,CELL,H+(id=='ground'?0:1));g.fillStyle='#fff';g.fillRect(X,Y-H,CELL,Math.max(1,H-1))}}}}
return{frame,blast,suck,confetti,ring(x,y,r=220,c='#ffd35c',T=.8){make();if(!calmer.matches&&rings.length<12)rings.push({x,y,r,c,T,t:0})},beams(n){make();beamTo=n},trail(x,y,c='#fff',v=0){make();if(c=='#fff'&&!rate)return;if(!calmer.matches&&flakes.length<1300+rate*8)flakes.push({x:x+rnd(-6,6),y:y-rnd(0,26),vx:v+rnd(-30,30),vy:rnd(-120,-20),s:rnd(1,4)|0,free:rnd(.25,.55),c})},parade,cover,heap,crash,plow,dig,puff(x,y,n=20,v=220){make();for(let i=0;i<n&&flakes.length<900+rate*8&&!calmer.matches;i++){const a=-Math.random()*3.1416,s=rnd(.3,1)*v;flakes.push({x:x+rnd(-10,10),y:y+rnd(-8,8),vx:Math.cos(a)*s*1.2,vy:Math.sin(a)*s,s:rnd(1,4)|0,free:rnd(.5,1)})}},shift(d){for(const[k,p]of piles)if(k!='ground')p.y+=d},                                       // the website scrolls; on the desktop nothing calls this
get loose(){return flakes.some(f=>f.free>0||f.up)||rings.length>0||beam>.02},get big(){return colony.length>0||night>.02||glow>.02||burst>.02||rate>Math.max(140,SNOWFALL*S.snowAmount)},get colony(){return colony},get snowing(){return rate>0},get landed(){let n=0;for(const p of piles.values())for(const v of p.h)n+=v;return n},calmer,
  sky(n,a=n){make();nightTo=n;glowTo=a},snow(r){rate=r},get snowing(){return rate>0},gust(n=320){make();if(!calmer.matches)for(let i=0;i<n;i++)flakes.push({x:rnd(0,W.w),y:rnd(W.top,W.h*.55),vx:rnd(-60,60),vy:rnd(70,170),s:Math.random()<.35?3:2,o:Math.random()*6.3,free:0})},
  burst(x,y){make();burst=1;bx=x;by=y;for(let i=0;i<70&&!calmer.matches;i++){const a=Math.random()*6.3,v=rnd(120,520);flakes.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,s:rnd(1,4)|0,free:rnd(.4,1),c:pick(['#fff','#ffe1a6','#ff9f43','#bfe6f5','#ffc9d6'])})}},
  stop(){nightTo=glowTo=rate=beamTo=0}};
})();
window.Show=Show;
// ---- the moments that use it ----
const still=secs=>function*(){for(let t=0;t<secs;t+=dt){P.step(dt);yield}}();
function*arrival(){                                              // the very first launch: the colony passes and leaves an egg
  label='arriving';hush();S.shown=true;save();P.cv.style.visibility='hidden';
  try{Show.sky(1);chirp([262,392,523,784],.05);yield*still(1.6);Show.snow(150);yield*still(1.8);Show.parade(10,1,true);
    let l;for(let t=0;t<12;t+=dt){l=Show.colony.find(p=>p.egg);if(!l||l.x>W.w*.5)break;yield}
    P.x=W.w*.5;P.y=ground()-30;P.anim='hatch';P.f=0;P.cv.style.visibility='';chirp([880,660],.06);P.big=1.7;let v=-420;for(let b=0;b<3;){v+=1500*dt;P.y+=v*dt;if(P.y>=ground()){P.y=ground();v*=-.45;b++;P.f=b%2?1:2;chirp([300+b*60],.05)}yield}P.f=0;
    yield*still(1.5);for(;P.big>1.35;){P.big-=dt*.4;yield}say('They left someone behind!\nType or click to help it hatch.',{secs:40});yield*still(2);Show.sky(.45,.8);Show.snow(60)}
  finally{P.cv.style.visibility='';setTimeout(()=>{if(P.stage=='egg'&&label!='hatching'){Show.sky(0);Show.snow(0)}},45e3)}}
function*grand(why){                                             // any time after that, and for the big wins
  if(S.shown&&typeof onDuty=='function'&&onDuty()){label='celebrating';hush();if(why)say(why,{secs:8});Show.ring(P.x,P.y-P.tall*.5,220*S.size);Show.confetti(P.x,P.y-P.tall*.6,60);chirp([660,880,1100,1320]);for(let i=0;i<4;i++)heart();yield*play(P,'done',3);return}      // work hours: a small cheer, not the whole sky
  label='putting on a show';S.shown=true;save();hush();if(P.on!=null){P.vy=-240;yield*drop(0);prio=5}
  try{Show.sky(1);chirp([262,392,523,784],.05);P.set('idle');yield*still(1.4);Show.snow(150);P.set('thinking');yield*still(2.2);Show.parade(9,P.x>W.w/2?1:-1);yield*play(P,'greet',2);yield*play(P,'done',3);
    while(Show.colony.length){P.step(dt);yield}if(why)say(why,{secs:8});chirp([660,880,1100,1320]);for(let i=0;i<5;i++)heart();yield*play(P,'done',2);P.set('idle');yield*still(2)}
  finally{Show.sky(0);Show.snow(S.snow?snowRate():0)}}
const party=why=>S.party&&!hushed()&&prio<5&&run(grand(why),5);   // call this from outside an action; inside one, yield* grand()
