// Toys and snow: things the penguin plays with, and things you can throw, pop and squash.
const TK=2.5,TOYS=[],SOUND={ball:'bounce',wool:'wool',snow:'crunch',pebble:'tap'};
const TOY={ball:{r:20,b:.78,f:.5},wool:{r:15,b:.4,f:1.2},snow:{r:11,b:0,f:2.4},pebble:{r:8,b:.35,f:.22}};
function paintToy(c,k,r){const n=Math.max(5,Math.round(r*2/TK))|1,m=n+2,g=c.getContext('2d');c.width=c.height=m;const q=n/2,at=(x,y)=>{const X=x+.5-m/2,Y=y+.5-m/2;return[X,Y,Math.hypot(X,Y)]};
  for(let y=0;y<m;y++)for(let x=0;x<m;x++){const[X,Y,d]=at(x,y);if(d>q+.9)continue;let col='#1b2233';if(d<=q-.1){if(k=='ball'){const a=(Math.atan2(Y,X)+6.283)/1.0472|0;col=d<q*.24?'#fff8ec':['#ff9f43','#fff8ec','#6db3d6','#fff8ec','#e2695a','#fff8ec'][a%6]}
      else if(k=='wool'){const s=((X*.8+Y*.6)+(X*Y>0?1.2:0))%3.2;col=Math.abs(s)<1?'#c9566b':'#e58fa6';if(Math.abs((X-Y)*.7)%4<.9&&d<q*.8)col='#f3b3c3'}
      else if(k=='snow')col=X+Y>q*.75?'#cfe4ef':X+Y>q*.25?'#e6f3fa':'#ffffff';
      else col=X+Y>1?'#6a9fc4':X+Y<-1.5?'#d6f0fa':'#8fc3e0'}
    g.fillStyle=col;g.fillRect(x,y,1,1)}return m*TK}
class Toy{
  constructor(k,x,y,o={}){Object.assign(this,{k,x,y,vx:0,vy:0,a:0,r:TOY[k].r*S.size,still:0,born:now,life:0,grow:0},o);this.cv=document.createElement('canvas');this.cv.className='toy';this.cv.title={ball:'Throw me',soccer:'Drag and throw',hoop:'Drag and throw',bowl:'Drag and throw',wool:'Roll me',snow:'Throw me at the penguin',pebble:'A pebble'}[k];this.size();document.body.insertBefore(this.cv,$('egg'));TOYS.push(this)}
  size(){this.px=paintToy(this.cv,this.k,this.r/S.size)*S.size;this.cv.style.width=this.px+'px';this._r=this.r}
  set(r){this.r=r;if(Math.abs(r-this._r)>1.2*S.size)this.size()}
  gone(){this.dead=true;this.cv.remove();const i=TOYS.indexOf(this);if(i>=0)TOYS.splice(i,1)}
  hit(x,y){return Math.hypot(x-this.x,y-(this.y-this.r))<this.r+5}
  get moving(){return this.held||this.still<.4}
  draw(){const h=this.px/2;this.cv.style.transform=`translate(${(this.x-h).toFixed(1)}px,${(this.y-this.r-h).toFixed(1)}px) rotate(${this.k=='snow'&&!this.roll?0:(Math.round(this.a/.2618)*15)}deg)`}
  step(dt){
    if(this.life&&now-this.born>this.life&&!this.held){this.fade=(this.fade??1)-dt*1.5;this.cv.style.opacity=this.fade;if(this.fade<=0)return this.gone()}
    if(this.held||this.pin)return this.draw();const T=TOY[this.k],y0=this.y;this.vy=Math.min(this.vy+1500*dt,1500);this.y+=this.vy*dt;this.x+=this.vx*dt;this.a+=this.vx*dt/this.r;
    if(this.x<this.r||this.x>W.w-this.r){this.x=clamp(this.x,this.r,W.w-this.r);if(Math.abs(this.vx)>60)this.bump(Math.abs(this.vx)*.6);this.vx*=-.65}
    if(this.y<W.top+this.r*2&&this.vy<0){this.vy*=-.4}
    if(this.thrown&&this.k=='snow'&&P.stage!='egg'&&Math.hypot(this.vx,this.vy)>160&&P.hit(this.x,this.y-this.r)&&label!='being carried'){const d=this.vx;splat(this);return gotHit(d)}
    let floor=ground();if(this.vy>=0)for(const w of wins)if(y0<=w[2]+6&&w[2]<floor&&w[2]>W.top+20&&topAt(w,this.x))floor=w[2];
    if(this.y>=floor&&this.vy>=0){const v=this.vy;this.y=floor;if(this.k=='snow'&&this.thrown&&v>240){splat(this);return}if(v>90)this.bump(v);this.vy=v>90?-v*T.b:0;if(this.vy>-60)this.vy=0;const on=this.vy==0;if(on){const f=T.f*dt;this.vx*=Math.max(0,1-f*1.6);this.vx-=Math.sign(this.vx)*Math.min(Math.abs(this.vx),26*f)}}
    if(this.vy==0&&Math.abs(this.vx)<6&&this.y>=floor-1){this.vx=0;this.still+=dt}else this.still=0;this.draw()}
  bump(v){Soft.play(SOUND[this.k],{v:clamp(v/650,.15,1),x:this.x,gap:55})}}
const toy=k=>TOYS.find(t=>t.k==k&&!t.dead);
// ---- snow flying about ----
function flurry(x,y,n=22,v=240){Show.puff(x,y,n,v)}
function splat(t){flurry(t.x,t.y-t.r,Math.round(14+t.r),Math.hypot(t.vx,t.vy)*.35+130);Soft.play('pouf',{v:clamp(t.r/16,.6,1),x:t.x});t.gone()}
// A snowball that hits the screen: it sticks to the glass, slides down and melts.
function onGlass(x,y){const e=document.createElement('canvas');e.className='toy';e.width=26;e.height=26;const g=e.getContext('2d');for(const[c,k]of[['#bcdcf0',0],['#fff',-1]]){g.fillStyle=c;for(let i=0;i<9;i++){const a=i*.7,d=i?5+i%3*2.4:0,r=i?3.4-i%3*.8:6;for(let Y=0;Y<26;Y++)for(let X=0;X<26;X++)if(Math.hypot(X-13-Math.cos(a)*d,Y-13-Math.sin(a)*d+k*-1-1)<r+k*.8)g.fillRect(X,Y,1,1)}}
  const w=66*S.size;e.style.cssText=`width:${w}px;pointer-events:none`;document.body.append(e);Soft.play('pouf',{x});flurry(x,y,16,200);e.animate([{transform:`translate(${x-w/2}px,${y-w/2}px) scale(.3)`,opacity:1},{transform:`translate(${x-w/2}px,${y-w/2}px) scale(1)`,opacity:1,offset:.05},{transform:`translate(${x-w/2}px,${y-w/2+16}px) scale(1,1.08)`,opacity:1,offset:.55},{transform:`translate(${x-w/2}px,${y-w/2+74}px) scale(.8,1.3)`,opacity:0}],{duration:3800,easing:'ease-in'}).onfinish=()=>e.remove()}
let fight=0;
function gotHit(d){if(prio>2||T.focus=='focus'||guest)return;run((function*(){label='in a snowball fight';if(P.on==null)face(P,P.x-d);hush();P.dir=d>0?-1:1;flurry(P.x,P.y-P.tall*.7,10,160);yield*play(P,'error');fight++;say(pick(fight%3==0?['Truce? Truce!','Okay, you win this one.']:['Hey! My turn!','Oh, it’s ON.','Brrr! Right, that’s it.']),{secs:2.5});if(fight%3==0){yield*play(P,'petted',2);return}yield*throwBack()})(),2)}
function*throwBack(){label='in a snowball fight';yield*play(P,'findPebble');face(P,M.x);const t=new Toy('snow',P.x+P.dir*P.half*.6,P.y-P.tall*.6,{pin:true}),sx=t.x,sy=t.y,tx=clamp(M.x,40,W.w-40),ty=clamp(M.y,W.top+40,ground()-40),n=clamp(Math.hypot(tx-sx,ty-sy)/760,.35,.9);P.set('greet');P.f=3;Soft.play('whoosh',{x:t.x});
  try{for(let k=0;k<1;){yield;k=Math.min(1,k+dt/n);P.step(dt);t.x=sx+(tx-sx)*k;t.y=sy+(ty-sy)*k-Math.sin(k*3.1416)*120;t.set((TOY.snow.r+k*9)*S.size)}onGlass(t.x,t.y)}finally{t.gone()}yield*play(P,'done',2)}
function*snowFight(){label='in a snowball fight';yield*floorFirst();fight=0;for(let i=TOYS.filter(t=>t.k=='snow'&&!t.pin).length;i<4;i++){yield*play(P,i%2?'findPebble':'givePebble');const t=new Toy('snow',P.x+P.dir*P.half*1.1,P.y-20,{life:24e4});t.vx=P.dir*rnd(60,220);t.vy=-rnd(120,260);Soft.play('crunch',{x:t.x})}say('Four snowballs. Drag one and throw it at me. I dare you!',{secs:7});yield*play(P,'done',2);P.set('idle');for(let t=0;t<30&&TOYS.some(t=>t.k=='snow'&&!t.pin);t+=dt){face(P,M.x);P.step(dt);yield;if(Math.random()<dt*.12){yield*play(P,pick(['blink','greet']));P.set('idle')}}}
function*floorFirst(){const p=prio;if(P.on!=null){P.vy=-240;yield*drop(0);prio=p}}
// ---- playing ball ----
const canPlay=()=>!hushed()&&T.focus!='focus'&&P.stage!='egg'&&!isClosed(S);
function*playWith(t,secs=22){label=t.k=='wool'?'chasing the wool':'playing ball';yield*floorFirst();let kicks=0,wait0=0;
  for(let e=0;e<secs&&!t.dead&&canPlay();e+=dt){yield;const dx=t.x-P.x,reach=P.half*.75+t.r;
    if(t.held||t.y<ground()-P.tall*1.3){if(P.anim!='idle')P.set('idle');face(P,t.x);P.step(dt);if(t.held&&(wait0+=dt)>2.5&&!bub){wait0=-9;say(pick(['Throw it! Throw it!','Over here!','I’m open!']),{secs:2.5})}continue}
    if(Math.abs(dx)<reach+4&&t.y>ground()-P.tall){                                           // close enough: boot it, or bounce it off the head
      const up=t.y-t.r<P.y-P.tall*.7;P.dir=dx>=0?1:-1;if(up){P.set('done');P.f=2;t.vy=-rnd(420,560);t.vx=rnd(-70,70);t.y=Math.min(t.y,P.y-P.tall+2);fx('<img src="art/p_heart.webp">',P.x-10,P.y-P.tall-10)}
      else{const edge=t.x<150?1:t.x>W.w-150?-1:Math.random()<.25?-P.dir:P.dir;t.vx=edge*rnd(170,t.k=='wool'?330:430);t.vy=t.k=='wool'?-rnd(60,160):-rnd(260,560);P.set('waddle');P.f=4}
      t.still=0;t.bump(420);kicks++;for(let q=0;q<.35;q+=dt){yield;P.step(dt)}if(kicks%4==0)yield*play(P,'done');continue}
    face(P,t.x);if(P.anim!='chase')P.set('chase');P.x=clamp(P.x+Math.sign(dx)*Math.min(Math.abs(dx),(Math.abs(dx)>220?250:150)*S.size*dt),P.half*.6,W.w-P.half*.6);P.step(dt);tread(dt)}
  if(!t.dead&&kicks){yield*play(P,'done',2)}P.set('idle')}
// ---- things to do with snow ----
// One leap through the air. Returns when the feet are down.
function*leap(x,high,T){const sx=P.x,p=prio;face(P,x);P.sink=0;P.set('slideStart');P.f=2;Soft.play('whoosh',{x:P.x});prio=4;for(let t=0;t<T;){yield;t=Math.min(T,t+dt);P.x=sx+(x-sx)*t/T;P.y=ground()-Math.sin(t/T*3.1416)*high;if(t>T*.45&&P.anim!='fall')P.set('fall');P.step(dt)}P.y=ground();prio=p}
function*plunge(x,half,v,high=120*S.size){yield*leap(x,high,.5+high/900);Show.crash(x,half,v);Soft.play('pouf',{v:1,x});P.sink=P.tall*.34;P.set('land');P.f=1;yield*wait(.16);P.set('petted');for(let t=0;t<.75;t+=dt){P.step(dt);yield}}
// The emptiest stretch of ground near the penguin, so nothing it owns stands in the way.
const clearSpot=half=>{const own=[...(S.home&&S.blocks&&!S.stowed.includes('igloo')?[[iglooHome(),105*S.size]]:[]),...decorOut().map(i=>[decorEls[i]._x,DECOR[i][2]*DK*.5*S.size])];let best=P.x,top=-1e9;for(let x=half+30;x<W.w-half-30;x+=30){const d=Math.abs(x-P.x);if(d<half*1.2)continue;const room=Math.min(0,...own.map(([a,r])=>Math.abs(a-x)-r-half)),v=room*4-d*.5;if(v>top){top=v;best=x}}return best};
function*snowPile(){label='jumping in the snow';yield*floorFirst();const big=P.stage=='adult'?1.25:1,half=115*S.size*big,high=34*S.size*big,X=clearSpot(half),d=X>P.x?1:-1;
  try{Show.snow(120);P.set('thinking');for(let k=0;k<1;k+=dt/2){Show.heap(X,half,high,k);face(P,X);P.step(dt);yield}if(Math.abs(P.x-(X-d*half*1.35))>8)yield*walk(P,X-d*half*1.35,130);P.dir=d;say('Geronimo!',{secs:1.4});
    yield*plunge(X,half,430,150*S.size);yield*plunge(X+d*half*.45,half*.7,340,95*S.size);Show.heap(X-d*half*.2,half*.6,high*.5,1);yield*plunge(X-d*half*.2,half*.8,390,125*S.size);
    say(pick(['Again! Again!','Best. Snow. Ever.','I lost a flipper. Oh, there it is.']),{secs:3});P.sink=0;Show.puff(P.x,P.y-P.tall*.4,14,150);yield*play(P,'blink',2);yield*play(P,'done')}
  finally{P.sink=0;Show.snow(S.snow?SNOWFALL:0)}}
// A small picture that follows the penguin about: a sled or a shovel.
function prop(w,h,paint){const e=document.createElement('canvas');e.className='toy';e.width=w;e.height=h;const g=e.getContext('2d');paint((x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)});const k=TK*S.size;e.style.cssText=`width:${w*k}px;pointer-events:none`;document.body.insertBefore(e,$('bub'));return{e,w:w*k,h:h*k,at(x,y,d=1){e.style.transform=`translate(${(x-w*k/2).toFixed(1)}px,${(y-h*k).toFixed(1)}px) scaleX(${d})`}}}
function*sledge(){label='sledging';yield*floorFirst();const far=P.x>W.w/2?-1:1,s=prop(P.stage=='adult'?44:34,11,r=>{const w=P.stage=='adult'?44:34;r(0,1,w-4,4,'#1b2233');r(1,2,w-6,2,'#d9573f');r(w-5,0,4,3,'#1b2233');for(const x of[6,w-13]){r(x,5,3,4,'#1b2233')}r(1,8,w-3,3,'#1b2233');r(2,9,w-5,1,'#d3a878');r(w-3,5,3,4,'#1b2233')}),top=()=>ground()-s.h*.55;
  try{Show.snow(90);s.at(P.x+far*P.half*1.5,ground()+2,far);yield*play(P,'greet');say('Hold my fish!',{secs:1.6});yield*leap(P.x+far*P.half*1.5,60*S.size,.4);prio=4;P.dir=far;P.set('slide');let v=760*S.size,bump=0;
    while(v>30){const lo=s.w*.6;P.x+=P.dir*v*dt;v-=(v>250?130:210)*dt;if(P.x<lo||P.x>W.w-lo){P.x=clamp(P.x,lo,W.w-lo);P.dir*=-1;v*=.6;Show.crash(P.x,50*S.size,320);Show.puff(P.x,ground()-20,26,260);Soft.play('pouf',{x:P.x})}bump=Math.max(0,bump-dt*3);if(v>200&&Math.random()<dt*1.6)bump=1;P.y=top()-Math.sin(bump*3.1416)*16;s.at(P.x,P.y+s.h*.55+2,P.dir);Show.dig(P.x+P.dir*s.w*.5,ground()-3,12,P.dir*v*.5);if(Math.random()<dt*v*.07)Show.puff(P.x-P.dir*s.w*.5,ground()-5,3,90+v*.22);if(v>90)Soft.play('roll',{x:P.x,gap:160,v:.5});P.step(dt*(.4+v/500));yield}
    P.y=ground();prio=1;say(pick(['Who needs a car?','I was in complete control.','Wheee! Once more?']),{secs:3});yield*play(P,'done',2)}
  finally{s.e.remove();Show.snow(S.snow?SNOWFALL:0)}}
function*shovel(){label='shovelling the snow';yield*floorFirst();const d=P.x>W.w/2?-1:1,t=prop(30,32,r=>{for(let i=0;i<22;i++)r(1+i*.7|0,i,4,3,'#1b2233');for(let i=1;i<22;i++)r(2+i*.7|0,i,2,2,'#d3a878');r(14,19,13,12,'#1b2233');r(15,20,11,10,'#8fa9bf');r(15,20,3,10,'#c5d7e4');r(26,28,3,3,'#1b2233')});let got=0,on=false;
  try{say('First, we need snow.',{secs:2.5});Show.snow(200);P.set('thinking');for(let k=0;k<4;k+=dt){Show.cover(8*k/4);P.step(dt);yield}Show.snow(16);t.e.hidden=false;const a=P.x,to=clamp(a+d*Math.max(330,W.w*.34),140,W.w-140);face(P,to);P.set('waddle');
    while(Math.abs(P.x-to)>4){const v=105*S.size;P.x+=d*Math.min(v*dt,Math.abs(P.x-to));const hx=P.x+d*(P.half*.95+8*S.size);got=Show.plow(hx,d,got);t.at(hx,ground()+2-Math.abs(Math.sin(now/170))*4,d);Soft.play('crunch',{x:hx,gap:260,v:.7});P.step(dt);yield}
    t.e.hidden=true;on=true;const X=P.x+d*(P.half+85*S.size);yield*play(P,'done');say('All clear! And now…',{secs:1.8});yield*wait(.9);yield*plunge(X,100*S.size,430,120*S.size);P.sink=0;yield*play(P,'blink');say('I regret nothing.',{secs:2.5});yield*play(P,'done')}
  finally{P.sink=0;t.e.remove();Show.snow(S.snow?SNOWFALL:0)}}
function*buildSnowman(){label='building a snowman';yield*floorFirst();const old=document.querySelector('.snowy');if(old)old._t.forEach(t=>splat(t));const dir=P.x>W.w*.55?-1:1,big=P.stage=='adult'?1.3:1,X=clamp(P.x+dir*(330*S.size+P.half),120,W.w-120),parts=[];let done=false;
  const roll=function*(from,to,r0,r1){const t=new Toy('snow',from,ground(),{pin:true,roll:true,r:r0*S.size});parts.push(t);t.size();const d=Math.sign(to-from)||1;yield*walk(P,from-d*(P.half*.8+t.r),190);P.dir=d;P.set('chase');const L=Math.abs(to-from);for(let g=0;g<L;){yield;const s=78*S.size*dt;g+=s;t.x+=d*s;t.a+=d*s/t.r;t.set((r0+(r1-r0)*Math.min(1,g/L))*S.size);P.x=t.x-d*(P.half*.72+t.r);P.step(dt*.6);t.draw();Soft.play('roll',{x:t.x,gap:210,v:.8})}t.x=to;t.draw();return t};
  try{const a=yield*roll(P.x+dir*(P.half+16),X,9*big,32*big);yield*play(P,'done');const b=yield*roll(X-dir*260*S.size,X-dir*(60*big)*S.size,8*big,22*big);
    Soft.play('whoosh');P.set('reminder');const sx=b.x,top=ground()-a.r*1.72;for(let k=0;k<1;){yield;k=Math.min(1,k+dt/.55);b.x=sx+(X-sx)*k;b.y=ground()+(top-ground())*k-Math.sin(k*3.1416)*34*S.size;P.step(dt);b.draw()}Soft.play('crunch');flurry(X,top,10,120);
    const f=document.createElement('canvas');f.className='toy snowy';f.width=34;f.height=40;const g=f.getContext('2d'),q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};q(11,14,2,3,'#1b2233');q(20,14,2,3,'#1b2233');q(16,18,8,2,'#ff9f43');q(5,25,24,5,'#1b2233');q(6,26,22,3,'#d9573f');q(6,26,22,1,'#ef7a5e');q(20,29,6,9,'#1b2233');q(21,28,4,9,'#d9573f');q(21,35,4,1,'#b9432f');const s=big*S.size*TK*.82;f.style.cssText=`width:${34*s}px;pointer-events:none;transform:translate(${X-17*s}px,${top-b.r*2-3*s}px)`;f._t=parts;document.body.insertBefore(f,$('bub'));Soft.play('pebble');
    done=true;S.tot.snow=(S.tot.snow||0)+1;save();setTimeout(badges,6e3);for(const t of parts){t.man=f;t.roll=false;t.draw();t.pin=true;t.life=6e5;t.born=now}heart();say(pick(['He looks a bit like you!','Nobody touch his nose.','Click him if you dare.']),{secs:5});yield*play(P,'done',2)}
  finally{if(!done)for(const t of parts)if(!t.dead)splat(t)}}
function*catchFlake(){label='catching snowflakes';if(P.on!=null)return;const x=clamp(P.x+rnd(-150,150),60,W.w-60),f=document.createElement('div');f.className='toy';f.style.pointerEvents='none';f.innerHTML='<svg width="20" height="20" viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M5 0h1v11h-1zM0 5h11v1h-11zM2 2h1v1h1v1h-1v-1h-1zM8 2h1v1h-1v1h-1v-1h1zM2 8h1v-1h1v1h-1v1h-1zM7 7h1v1h1v1h-1v-1h-1z" fill="#fff" stroke="#8cc4dd" stroke-width=".5"/></svg>';document.body.append(f);
  try{let y=P.y-P.tall-210*S.size;P.set('thinking');P.hold=true;P.f=3;let go=false;const end=()=>P.y-P.tall*.82;for(let t=0;y<end();t+=dt){const X=x+Math.sin(t*2.2)*34;y+=56*S.size*dt;f.style.transform=`translate(${X-10}px,${y-10}px)`;const gap=Math.abs(X-P.x);if(go?gap<5:gap>26){go=!go;P.hold=!go;P.set(go?'waddle':'thinking',go?0:3)}      // it waddles to get under the flake, then stands still and looks up
    if(go){face(P,X);P.x+=Math.sign(X-P.x)*Math.min(gap,70*S.size*dt);P.step(dt)}yield}P.hold=false;f.remove();Soft.play('twinkle',{own:true});if(Math.random()<.75){heart();say(pick(['Got one!','Tastes like winter.','Mmm. Crunchy water.']),{secs:2.5});yield*play(P,'petted')}else{say('It landed in my eye.',{secs:2.5});yield*play(P,'error')}}finally{P.hold=false;f.remove()}}
function*skim(){label='skimming a pebble';if(P.on!=null)return;yield*play(P,'findPebble');const d=P.x>W.w/2?-1:1;P.dir=d;const t=new Toy('pebble',P.x+d*P.half,P.y-18,{life:9e3});t.vx=d*rnd(380,620);t.vy=-130;P.set('greet');P.f=3;for(let i=0;i<1.4;i+=dt){P.step(dt*.6);yield;if(t.dead)break}yield*play(P,'done')}
// ---- bubbles: pop them by touching them ----
const BUBS=[];function blow(n=1){for(let i=0;i<n&&BUBS.length<26;i++){const r=rnd(9,23)*S.size,e=document.createElement('canvas'),m=Math.round(r*2/TK)|1,g=e.getContext('2d');e.className='toy';e.width=e.height=m;for(let y=0;y<m;y++)for(let x=0;x<m;x++){const X=x+.5-m/2,Y=y+.5-m/2,d=Math.hypot(X,Y);if(d>m/2)continue;const rim=d>m/2-1.15,sh=X<-m*.12&&Y<-m*.12&&Math.abs(d-m*.31)<.8;g.fillStyle=rim?(X+Y>0?'#e9a8d8ee':'#7cc9eeee'):sh?'#ffffff':'#d9f1fb38';g.fillRect(x,y,1,1)}e.style.width=r*2+'px';e.style.pointerEvents='none';document.body.append(e);BUBS.push({e,r,x:P.x+P.dir*P.half*.8,y:P.y-P.tall*.62,vx:P.dir*rnd(20,90),vy:-rnd(18,52),o:rnd(0,6),t:rnd(9,20)})}}
function popBub(b,quiet){const i=BUBS.indexOf(b);if(i<0)return;BUBS.splice(i,1);b.e.remove();if(!quiet){S.tot.pop=(S.tot.pop||0)+1;clearTimeout(popBub.z);popBub.z=setTimeout(()=>{save();badges()},2500);Soft.play('pop',{x:b.x,v:clamp(b.r/18,.5,1),gap:18});fx('<svg width="30" height="30" viewBox="0 0 15 15" shape-rendering="crispEdges"><path d="M7 0h1v3h-1zM7 12h1v3h-1zM0 7h3v1h-3zM12 7h3v1h-3zM2 2h2v2h-2zM11 2h2v2h-2zM2 11h2v2h-2zM11 11h2v2h-2z" fill="#bfe6f5"/></svg>',b.x-15,b.y-15,{dy:0,ms:260})}}
function*bubbles(){label='blowing bubbles';yield*floorFirst();say('Pop them!',{secs:2.5});for(let i=0;i<5;i++){P.set('drink');P.f=4;for(let t=0;t<.95;t+=dt){if(t<.7&&Math.random()<dt*6)blow();yield}P.set('idle');yield*wait(.35)}yield*play(P,'greet')}
// ---- every frame ----
let td=null,stepT=0;
function tread(dt){if((stepT-=dt)<0){stepT=P.anim=='chase'?.17:.27;Soft.play('crunch',{own:true,v:.28})}}
function playFrame(dt){
  for(const t of[...TOYS])t.step(dt);
  for(let i=0;i<TOYS.length;i++)for(let j=i+1;j<TOYS.length;j++){const a=TOYS[i],b=TOYS[j];if(a.pin||b.pin||a.held||b.held)continue;const d=b.x-a.x,s=a.r+b.r;if(Math.abs(d)<s&&Math.abs(a.y-b.y)<s*.7){const p=(s-Math.abs(d))/2*(d<0?-1:1);a.x-=p;b.x+=p;const v=a.vx;a.vx=b.vx*.8;b.vx=v*.8;if(Math.abs(v)>80)b.bump(260)}}
  for(const b of[...BUBS]){b.t-=dt;b.vy+=(-26-b.vy)*dt*.6;b.vx*=1-.5*dt;b.x+=(b.vx+Math.sin(now/600+b.o)*16)*dt;b.y+=b.vy*dt;b.e.style.transform=`translate(${(b.x-b.r).toFixed(1)}px,${(b.y-b.r).toFixed(1)}px)`;if(b.y<W.top-40||full)popBub(b,true);else if(b.t<0||Math.hypot(M.x-b.x,M.y-b.y)<b.r+5)popBub(b,b.t<0&&Math.random()<.6)}
  if(/waddl|going up|coming over/.test(label)&&P.anim=='waddle')tread(dt);
  const pet=label=='enjoying that';if(pet){Soft.startPurr();Soft.play('brush',{gap:330,v:.8})}else if(Soft.purring)Soft.stopPurr();
  if(full&&TOYS.length)for(const t of TOYS)t.cv.hidden=true;else for(const t of TOYS)if(t.cv.hidden)t.cv.hidden=false}
const playing=()=>BUBS.length>0||TOYS.some(t=>t.moving&&!t.pin||t.fade!=null)||!!td;
const overToy=(x,y)=>!full&&TOYS.find(t=>t.hit(x,y));
function tidyToys(){for(const t of[...TOYS]){t.man?.remove();t.gone()}for(const b of[...BUBS])popBub(b,true);document.querySelectorAll('.snowy').forEach(e=>e.remove());if(/ball|wool|snow|bubble|sledg/.test(label))finish()}
function grabToy(t,e){if(t.man){const f=t.man;f.remove();for(const q of f._t)if(!q.dead)splat(q);if(prio<2)run((function*(){label='missing the snowman';yield*play(P,'error');say(pick(['He had a name, you know.','Squish! Okay, that was fun.']),{secs:4})})(),1);return}
  if(t.pin&&t.k=='snow')return;td={t,x:e.clientX,y:e.clientY,on:false,tr:[]};t.held=true;t.pin=false;t.vx=t.vy=0}
addEventListener('mousemove',e=>{if(!td)return;M.x=e.clientX;M.y=e.clientY;const t=td.t;if(!td.on&&Math.hypot(e.clientX-td.x,e.clientY-td.y)>4){td.on=true;if(t.k=='snow')Soft.play('crunch',{x:t.x})}if(td.on){td.tr.push([performance.now(),e.clientX,e.clientY]);while(td.tr.length>2&&td.tr[0][0]<performance.now()-90)td.tr.shift();t.x=clamp(e.clientX,t.r,W.w-t.r);t.y=clamp(e.clientY+t.r,W.top+t.r*2,ground());t.a+=e.movementX/t.r*.3}});
addEventListener('mouseup',e=>{if(!td)return;const d=td,t=d.t;td=null;t.held=false;t.still=0;if(d.on){const a=d.tr[0],b=d.tr.at(-1),s=Math.max(.02,(b[0]-a[0])/1e3),ok=performance.now()-b[0]<90;t.vx=ok?clamp((b[1]-a[1])/s,-1500,1500):0;t.vy=ok?clamp((b[2]-a[2])/s,-1500,1200):0;t.thrown=true;if(Math.hypot(t.vx,t.vy)>300)Soft.play('whoosh',{x:t.x})}else{t.vy=-rnd(330,460);t.vx=rnd(-120,120);t.bump(500)}
  if(t.k!='snow'&&prio<1&&canPlay())run(playWith(t),1);hover()});
// ---- asked for from the panel or the menu ----
function toyCmd(k){if(P.stage=='egg')return;hush();const bring=q=>{let t=toy(q);if(!t){t=new Toy(q,clamp(P.x+(P.x>W.w/2?-1:1)*170*S.size,60,W.w-60),W.top+40)}return t};
  if(k=='tidy')return tidyToys();if(T.focus=='focus')return say('After this session, I promise!',{secs:4});
  const g={ball:()=>playWith(bring('ball'),30),wool:()=>playWith(bring('wool'),30),bubbles,fight:snowFight,snowman:buildSnowman,pile:snowPile,sled:sledge,shovel}[k];if(g&&!run(g(),1))queue('toy',g)}
// Now and then it plays by itself. Gentle when you are busy, wilder when you picked "Very lively".
function*pastime(){const t=TOYS.find(t=>!t.pin&&t.k!='snow');if(t&&Math.random()<.6){yield*playWith(t,rnd(8,16));return}
  const r=Math.random();if(r<.4)yield*catchFlake();else if(r<.72)yield*skim();else if(r<.86&&S.lively>=1){yield*playWith(new Toy('ball',clamp(P.x+P.dir*140,60,W.w-60),W.top+30,{life:6e4}),16)}else{label='hopping about';for(let i=0;i<3&&P.on==null;i++){P.vy=-250;P.dir=i%2?-P.dir:P.dir;yield*drop(P.dir*70);prio=0;Soft.play('crunch',{own:true,v:.4})}}}
// While music plays it mostly sits with its headphones on, and sometimes gets up and does something with them still on.
function*grooves(){const r=Math.random();if(T.focus=='focus'){label='keeping the egg warm';yield*loop(P,'focus',rnd(14,24),()=>T.focus!='focus'||!Music.on||riding()&&!aboard);return}
  if(r<.4&&P.on==null){label='waddling to the music';const s=support(P),d=P.x>W.w/2?-1:1;for(const k of[1,-1]){if(!Music.on||!s)break;yield*walk(P,clamp(P.x+d*k*rnd(90,190),s.a+24,s.b-24),58)}}
  else if(r<.6){label='dancing';yield*play(P,'done',3)}else if(r<.78){label='stretching to the music';yield*loop(P,'stretch',4,()=>!Music.on)}else{label='sipping something warm';Soft.play('drip');yield*play(P,'drink')}P.set('idle')}

// ---- small helpers: a timer, and a pebble that decides for you ----
function setTimer(m,keep){if(!m){S.timer=null;save();return}m=clamp(+m||5,.1,600);S.timer={at:Date.now()+m*6e4,m};save();if(!keep)say(`${m==1?'1 minute':`${m} minutes`}. I’m counting.`,{secs:3});chirp([660,880])}
const rang=m=>{say(`Time’s up${you()}!\n${m==1?'Your minute is':`Your ${m} minutes are`} over.`,{secs:600,keep:true,buttons:[['Thanks',()=>heart()],['5 more',()=>setTimer(5)]]});chirp([880,1175,880,1175],.07)};
function timerTick(cl){const t=S.timer;if(!t||t.at>cl)return;S.timer=null;save();if(cl-t.at>9e5)return;queue('timer',function*(){label='ringing';rang(t.m);yield*play(P,'reminder',4)},()=>rang(t.m))}
function*decide(l){label='letting the pebble decide';hush();const coin=!l.length,x=coin?pick(['Heads','Tails']):pick(l);yield*play(P,'findPebble');P.set('reminder');Soft.play('whoosh',{own:true});fx('<img src="art/p_pebble.webp" style="filter:none">',P.x,P.y-P.tall,{dy:-90,ms:900});for(let t=0;t<1.1;t+=dt){P.step(dt);yield}Soft.play('tap',{own:true});chirp([880,1175]);
  let again=false;say(`${x}!\n${coin?'Best of three?':pick(['The pebble has spoken.','No arguing with a pebble.','It felt very sure.'])}`,{secs:12,buttons:[['Good',()=>heart()],[coin?'Flip again':'Pick again',()=>again=true]]});yield*play(P,'done');P.set('idle');while(bub&&!again){P.step(dt);yield}if(again)setTimeout(()=>run(decide(l),2))}
