// Games you play together with the mouse. Each one is a generator that cleans up after itself.
Object.assign(TOY,{soccer:{r:17,b:.6,f:.55},hoop:{r:17,b:.72,f:.5},bowl:{r:19,b:.12,f:.12}});Object.assign(SOUND,{soccer:'bounce',hoop:'bounce',bowl:'tap'});
const GAMES={soccer:'Penalty shoot-out',hoops:'Hoops',bowling:'Ice bowling',catch:'Catch the fish',cups:'Find the pebble'};
paintToy=(o=>function(c,k,r){if(!/^(soccer|hoop|bowl)$/.test(k))return o(c,k,r);const n=Math.max(5,Math.round(r*2/TK))|1,m=n+2,g=c.getContext('2d'),q=n/2;c.width=c.height=m;for(let y=0;y<m;y++)for(let x=0;x<m;x++){const X=x+.5-m/2,Y=y+.5-m/2,d=Math.hypot(X,Y);if(d>q+.9)continue;let col='#1b2233';if(d<=q-.1){
  if(k=='soccer'){const a=Math.atan2(Y,X),s=Math.cos(a*5);col=d<q*.36||d>q*.72&&s>.45?'#2b3348':Math.abs(s)>.985&&d>q*.36?'#c9d2dd':X+Y>q*.8?'#dfe7ee':'#fff'}
  else if(k=='hoop')col=Math.abs(X)<.6||Math.abs(Y)<.6||Math.abs(Math.hypot(X-q*1.15,Y)-q*.85)<.55||Math.abs(Math.hypot(X+q*1.15,Y)-q*.85)<.55?'#1b2233':X+Y<-q*.6?'#ffb866':'#ff9f43';
  else col=Math.hypot(X+q*.1,Y+q*.45)<1.1||Math.hypot(X-q*.35,Y+q*.35)<1.1||Math.hypot(X-q*.05,Y)<1.1?'#1b2233':X+Y<-q*.7?'#7fc1de':X+Y>q*.7?'#2f6b95':'#4b93c4'}
  g.fillStyle=col;g.fillRect(x,y,1,1)}return m*TK})(paintToy);
// ---- the score sign: says what is going on, and has the way out ----
const signEl=Object.assign(document.createElement('div'),{id:'sign',hidden:true});document.body.append(signEl);
let game=null;
// Every point should feel good: rising chimes, rings, confetti, combo words and a big cheer every 5.
function cheer(text){const m=text.match(/(\d+)\s*(?:in|fish|down)\b/)||text.match(/(\d+) – \d+/);if(!m)return;const n=+m[1];if(game.seen==null||n<game.seen){game.seen=n;return}if(n==game.seen)return;game.seen=n;const t=Date.now(),s=game.streak=t-(game.at0||0)<5500?(game.streak||0)+1:1;game.at0=t;game.best=Math.max(game.best||0,s);const k=Math.min(s,9),x=P.x,y=P.y-P.tall*.55;
  chirp([620+k*80,900+k*100],.05);Show.ring(x,y,(110+k*22)*S.size,['#ffd35c','#8fd6a8','#7fc1de','#e58fb1'][s%4],.7);Show.confetti(x,y,10+k*7);if(s>=2)bigWord(s<4?'Nice! x'+s:s<7?'Combo x'+s+'!':'ON FIRE x'+s+'!',x,P.y-P.tall*1.4);if(n%5==0){hooray(x,y);for(const v of VIS)v.hop(300);heart()}else if(s>=3)heart()}
function sign(text){if(!game)return;cheer(text);if(!signEl._s){signEl._s=document.createElement('span');const x=Object.assign(document.createElement('button'),{textContent:'×',title:'Stop playing'});x.setAttribute('aria-label','Stop playing');x.onmousedown=e=>e.stopPropagation();x.onclick=()=>{if(game)game.quit=true};signEl.append(signEl._s,x)}signEl._s.textContent=(game.tag?game.tag+'   ':'')+text;signEl.hidden=false;signEl.style.transform=`translate(${Math.round(W.w/2-signEl.offsetWidth/2)}px,${ground()-Math.round(290*S.size)}px)`}
const inSign=(x,y)=>{if(signEl.hidden)return false;const b=signEl.getBoundingClientRect();return x>b.left-4&&x<b.right+4&&y>b.top-4&&y<b.bottom+4};
const gameHit=()=>!!game&&(inSign(M.x,M.y)||!!game.at?.(M.x,M.y));
const gameDown=(x,y)=>{if(!game)return false;if(inSign(x,y))return true;const q=game.at?.(x,y);if(q==null||q===false)return false;game.press(q);return true};
const stopGame=()=>!game||game.quit||T.focus=='focus'||hushed()||urgent();
function*playGame(k,duel){yield*floorFirst();prio=3;Show.sky(0);label='playing '+GAMES[k].toLowerCase();hush();for(const t of[...TOYS])if(t.k!='pebble'&&!t.man)t.gone();const G=game={k,quit:false,props:[],score:0,duel,tag:duel?duel.theirs!=null?`${duel.who}: ${duel.theirs}`:`For ${duel.who}`:''};let out=null,bs=0;
  try{if(duel?.theirs!=null)yield*oppIn(duel);out=yield*RULES[k](G);bs=G.best||0;G.over=stopGame()}finally{for(const c of G.props)c.e?.remove();for(const t of[...TOYS])if(t.mine)t.gone();game=null;signEl.hidden=true;P.big=1;if(P.on==null&&!drag)P.y=ground();hover()}
  if(duel){if(!out||G.over){oppGone();return}return yield*duelEnd(k,duel,out)}
  if(!out||G.quit&&!out.n)return;const best=out.n>(S.best[k]||0);if(best)S.best={...S.best,[k]:out.n};const prize=Math.min(5,out.fish||0)+(out.n&&bs>=3?Math.min(3,bs>>1):0);S.tot.games=(S.tot.games||0)+1;if(prize)earn(prize);save();prio=2;
  let again=false;say(`${out.say}\n${bs>=2&&out.n?`Best combo: x${bs}! `:''}${best&&out.n?'A new best! ':''}${prize?`${coins(prize)} for us.`:''}`.trim(),{secs:14,buttons:[['Again',()=>again=true],['Done']]});if(best&&out.n){chirp([660,880,1100,1320]);fx('<img src="art/i_trophy.webp" style="width:52px;filter:none">',P.x-26,P.y-P.tall-30,{ms:2400})}yield*play(P,out.lost?'petted':'done',2);P.set('idle');while(bub&&!again){P.step(dt);yield}if(again)setTimeout(()=>run(playGame(k),3))}
const addPic=(G,...a)=>{const c=picProp(...a);G.props.push(c);return c};
// The side with more room for a run-up gets the goal on the far end.
const farSide=()=>P.x<W.w/2?-1:1;
function ballFor(G,k,x){const b=new Toy(k,x,ground()-60,{mine:true});b.spot=x;return b}
const reset=b=>{b.thrown=false;b.vx=b.vy=b.a=0;b.x=b.spot;b.y=ground()-70;b.still=0;Show.puff(b.spot,ground()-30,6,80)};
// Hold the ball behind the line: you have to throw it, not carry it in.
const behind=(b,line,d)=>{if(b.held&&(line-b.x)*d<0){b.x=line;b.draw()}};
const RULES={
  *soccer(G){const d=farSide(),hi=P.tall*1.9,deep=hi*.9,w=Math.round(deep/TK/S.size),h=Math.round(hi/TK/S.size),line=d>0?W.w-deep-6:deep+6,net=addPic(G,'goal',w,h),mid=line+d*deep/2;net.at(mid,ground()+2,d);
    const spot=line-d*Math.min(W.w*.5,560*S.size),b=ballFor(G,'soccer',spot),no=line-d*Math.min(W.w*.28,300*S.size),home=line-d*(P.half+16*S.size);yield*walk(P,home,220,'chase');P.dir=-d;say('Throw the ball past me!\nDrag it, then let go.',{secs:5});P.set('reminder');let shot=0,goals=0,wait=0,list='';
    const show=()=>sign(`${list||'Best of 5'}   ${goals} – ${shot-goals}`);show();
    while(shot<5&&!stopGame()){P.set('waddle');P.x=home+Math.sin(now/520)*16*S.size;P.dir=b.x>P.x?1:-1;P.step(dt);behind(b,no,d);wait+=dt;if(b.held)wait=0;if(wait>45)return goals?{n:goals,say:'Good kick-about!'}:null;
      if(b.thrown&&!b.held&&b.still>.3){reset(b);wait=0}
      if(!(b.thrown&&!b.held&&b.vx*d>170)){yield;continue}
      // a shot: watch it, guess where it will cross, and dive
      b.still=0;let t=0,res='',react=rnd(.16,.36),vy=0,up=false;const aim=()=>{const T2=Math.max(0,(home-b.x)/b.vx);let y=b.y+b.vy*T2+750*T2*T2;return Math.min(ground(),y)},fooled=Math.random()<.4,miss=rnd(-1,1)*P.tall*.3;
      while(t<3.2&&!res&&!stopGame()){t+=dt;const x0=b.prev??b.x;b.prev=b.x;P.step(dt);
        if(!up&&t>react){const T2=(home-b.x)/b.vx,y=aim()+miss;if(T2<.34||T2<0){up=true;const high=ground()-y>P.tall*.8,need=fooled?(high?0:P.tall*rnd(.5,.9)):clamp(ground()-y-P.tall*.45,0,hi);vy=-Math.sqrt(2*1500*need);if(need>8){Soft.play('whoosh',{x:P.x});P.set('fall')}else P.set('greet')}}
        if(up){vy+=1500*dt;P.y=Math.min(ground(),P.y+vy*dt);if(P.y>=ground()){vy=0}}
        if(Math.abs(b.x-P.x)<P.half*.72+b.r*.6&&b.y-b.r>P.y-P.tall*.86&&b.y-b.r<P.y+b.r*.3&&b.vx*d>0){res='save';b.vx*=-.55;b.vy=-rnd(200,380);b.bump(600);P.set('petted')}
        else if((b.x-line)*d>0){res=ground()-b.y+b.r<hi-4?'goal':'over';if(res=='goal'){b.vx*=.18;b.bump(350)}else{b.vx*=-.4}}
        else if(b.still>.25||b.vx*d<20&&t>.4)res='short';yield}
      b.prev=null;if(!res)res='short';if(res=='short'){say(pick(['A bit harder!','It stopped for a rest.']),{secs:1.8});yield*land(.5);reset(b);wait=0;continue}
      shot++;if(res=='goal')goals++;list+=res=='goal'?'● ':'○ ';show();if(res=='goal'){chirp([660,880,1175]);Show.puff(mid,ground()-hi*.4,24,260);say(pick(['GOAL!','Top corner!','I was looking at a cloud.']),{secs:1.8})}else say(res=='save'?pick(['Saved it!','Not today!','With my belly!']):pick(['Over the bar!','Goodbye, ball.']),{secs:1.8});yield*land(1.3);reset(b);wait=0}
    if(stopGame()&&shot<5)return null;return{n:goals,lost:goals>2,fish:goals,say:goals>2?`You win, ${goals} of 5!`:goals==5?'All five!':`${goals} of 5. I’m a wall.`}},
  *hoops(G){const d=farSide(),hi=Math.min(W.h*.42,300*S.size),h=Math.round(hi/TK/S.size),c=addPic(G,'hoop',35,h),k=TK*S.size,cx=d>0?W.w-c.w/2-8:c.w/2+8,u=c.w/ITEMS.hoop[0],tall=Math.round(c.h/u);
    paintItem(c.e,'hoop',(g,i)=>{const w=ITEMS.hoop[0];g.drawImage(i,0,0,w,215,0,0,w,215);g.drawImage(i,0,215,w,75,0,215,w,tall-258);g.drawImage(i,0,290,w,43,0,tall-43,w,43)},[ITEMS.hoop[0],tall]);
    c.at(cx,ground()+2,d);const rim=cx-d*40.5*u,ry=ground()+2-c.h+100*u,half=66*u,board=cx+d*31.5*u;
    const spot=rim-d*Math.min(W.w*.42,430*S.size),b=ballFor(G,'hoop',spot),no=rim-d*Math.min(W.w*.2,210*S.size);yield*walk(P,spot-d*(P.half+60*S.size),220,'chase');P.dir=d;say('45 seconds!\nThrow the ball in the hoop.',{secs:4});P.set('idle');let left=45,n=0,py=b.y,px=b.x,got=false,row=0;
    while(left>0&&!stopGame()){left-=dt;P.dir=b.x>P.x?1:-1;if(P.step(dt)&&P.anim!='idle')P.set('idle');behind(b,no,d);const y=b.y-b.r,y0=py-b.r;sign(`${n} in   ${Math.ceil(left)}s`);
      if(!b.held){if(!got&&b.thrown&&b.vy>0&&y<ry&&ry-y<110*S.size&&Math.abs(b.x-rim)<half*2.1)b.x+=(rim-b.x)*Math.min(1,dt*7);   // a small helping hand from the wind
        if(!got&&b.vy>0&&y0<ry&&y>=ry&&Math.abs(b.x-rim)<half-2){got=true;n++;row++;b.vx*=.15;chirp([880,1175,1480].slice(0,1+Math.min(2,row)));say(row>2?`${row} in a row!`:pick(['Swish!','Yes!','In!']),{secs:1.2});P.set('done')}
        else if((px-board)*d<0&&(b.x-board)*d+b.r>0&&y>ground()+2-c.h&&y<ground()+2-c.h+150*u){b.x=board-d*b.r;b.vx*=-.5;b.bump(420)}
        else if(!got&&Math.abs(y-ry)<b.r*.7&&Math.abs(Math.abs(b.x-rim)-half)<b.r*.5&&Math.hypot(b.vx,b.vy)>60){b.vx=(b.x<rim?-1:1)*Math.abs(b.vx||60)*.6;b.vy*=-.5;b.bump(300)}}
      px=b.x;py=b.y;if(b.thrown&&!b.held&&(b.still>.15||got&&b.y>=ground()-2||(b.out=(b.out||0)+dt)>3.4)){if(!got)row=0;got=false;b.out=0;reset(b);py=b.y}if(b.held)b.out=0;yield}
    if(G.quit&&!n)return null;return{n,fish:Math.ceil(n/2),say:n?`${n} in the hoop!`:'The hoop is shy today.'}},
  *bowling(G){const d=farSide(),k=TK*S.size,x0=d>0?W.w-120*S.size:120*S.size,pins=[...Array(6)].map((_,i)=>{const c=addPic(G,'pin',11);c.e.style.transformOrigin='50% 100%';return c}),stand=()=>pins.forEach((p,i)=>Object.assign(p,{x:x0+d*(i-2.5)*25*S.size,y:ground()+2,vx:0,vy:0,a:0,va:0,down:false})),put=p=>{p.e.style.transform=`translate(${(p.x-p.w/2).toFixed(1)}px,${(p.y-p.h).toFixed(1)}px) rotate(${p.a.toFixed(0)}deg)`};stand();pins.forEach(put);
    const line=x0-d*Math.min(W.w*.45,470*S.size),b=ballFor(G,'bowl',line-d*60*S.size);yield*walk(P,line-d*(P.half+150*S.size),220,'chase');P.dir=d;say('Throw it low and fast.\nThree turns, two balls each.',{secs:5});P.set('idle');let total=0,wait=0;
    const knock=(p,v)=>{if(p.down)return;p.down=true;p.vx=v*rnd(.5,.9);p.vy=-Math.min(420,Math.abs(v)*rnd(.25,.6));p.va=Math.sign(v)*rnd(240,620);Soft.play('tap',{x:p.x,gap:30});chirp([rnd(900,1300)],.02)},move=()=>{for(const p of pins){if(!p.down||p.off)continue;p.vy+=1500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.y>ground()-2*k){p.y=ground()-2*k;p.vy*=-.3;p.vx*=.72;p.va*=.5;const to=Math.sign(p.a||1)*90;if(Math.abs(p.vy)<60){p.a+=(to-p.a)*Math.min(1,dt*10)}}for(const q of pins)if(!q.down&&Math.abs(q.x-p.x)<13*S.size&&Math.abs(p.vx)>70)knock(q,p.vx*.8);put(p)}};
    for(let f=1;f<=3&&!stopGame();f++){stand();pins.forEach(p=>{p.off=false;put(p)});for(let s=0;s<2&&!stopGame();s++){reset(b);const before=pins.filter(p=>p.down).length;sign(`Turn ${f} of 3   ${total} down`);wait=0;
        while(!(b.thrown&&!b.held&&b.vx*d>120)&&!stopGame()){behind(b,line,d);if(P.step(dt)&&P.anim!='idle')P.set('idle');wait+=dt;if(b.held)wait=0;if(wait>45)return total?{n:total,say:'Nice rolling!'}:null;if(b.thrown&&!b.held&&b.still>.4)reset(b);move();yield}
        for(let t=0,quiet=0;t<5&&quiet<.7&&!stopGame();t+=dt){Soft.play('roll',{x:b.x,gap:160,v:.4});for(const p of pins)if(!p.down&&Math.abs(b.x-p.x)<b.r+6*S.size&&b.y-b.r*2<p.y&&b.y>p.y-p.h){knock(p,b.vx);b.vx*=.9}move();P.step(dt);if((b.x-x0)*d>80*S.size||Math.abs(b.vx)<25)quiet+=dt;yield}
        const n=pins.filter(p=>p.down).length;total+=n-before;sign(`Turn ${f} of 3   ${total} down`);if(n==6){say(s?'Spare!':'STRIKE!',{secs:2});P.set('done');chirp([660,880,1100,1320]);Show.puff(x0,ground()-30,26,260);if(!s)total+=2;yield*land(1.5);break}say(n>before?pick([`${n-before}! Nice.`,`${n-before} down.`]):pick(['So close.','The pins are laughing.']),{secs:1.6});for(const p of pins)if(p.down){p.off=true;p.e.style.transform='translate(-999px,0)'}yield*land(.9)}}
    if(stopGame())return total?{n:total,say:`${total} pins!`}:null;return{n:total,fish:Math.ceil(total/5),say:`${total} points!`}},
  *catch(G){say('Move the mouse.\nI’ll run under the fish!',{secs:3.5});P.set('idle');sign('30s');yield*land(1.8);let left=30,n=0,next=0,hurt=0;const F=[];
    while(left>0&&!stopGame()){left-=dt;next-=dt;hurt-=dt;sign(`${n} fish   ${Math.ceil(left)}s`);if(next<0){next=rnd(.45,.85)-(30-left)*.008;const q=Math.random(),c=q<.2?addPic(G,'boot',14):(()=>{const c=fishProp(q>.92?'fishGold':'fish');G.props.push(c);return c})();Object.assign(c,{boot:q<.2,gold:q>.92,x:clamp(P.x+rnd(-.5,.5)*Math.min(W.w,900*S.size),40,W.w-40),y:W.top,v:rnd(60,170)});F.push(c)}
      const to=clamp(M.x<0?P.x:M.x,P.half,W.w-P.half),dx=to-P.x;if(hurt<0&&Math.abs(dx)>6){P.dir=dx>0?1:-1;P.set('chase');P.x+=Math.sign(dx)*Math.min(Math.abs(dx),560*S.size*dt)}else if(hurt<0)P.set('reminder');P.step(dt);
      for(const c of[...F]){c.v+=330*dt;c.y+=c.v*dt;c.at(c.x,c.y,P.x<c.x?-1:1);const hit=Math.abs(c.x-P.x)<P.half*.85&&c.y>P.y-P.tall*.95&&c.y<P.y+4;if(hit||c.y>ground()+6){F.splice(F.indexOf(c),1);c.e.remove();if(hit&&c.boot){hurt=.7;P.set('error');n=Math.max(0,n-1);chirp([300,220]);fx('A boot!',P.x-24,P.y-P.tall)}else if(hit){n+=c.gold?3:1;chirp([700+Math.random()*400],.035);fx(c.gold?'+3':'+1',P.x,P.y-P.tall)}else if(!c.boot)Show.puff(c.x,ground()-4,4,80)}}yield}
    if(G.quit&&!n)return null;return{n,fish:Math.ceil(n/6),say:`${n} fish caught!`}},
  *cups(G){const gap=120*S.size,x0=clamp(P.x,gap*1.6,W.w-gap*1.6),slot=i=>x0+(i-1)*gap,peb=new Toy('pebble',x0,ground(),{mine:true,pin:true}),cups=[0,1,2].map(i=>Object.assign(addPic(G,'cup',24),{i,x:slot(i),up:1}));P.cv.style.zIndex='';const draw=()=>{for(const c of cups)c.at(c.x,ground()+2-c.up*44*S.size-(c.arc||0),1);const c=cups[G.under];if(c){peb.x=c.x;peb.cv.style.opacity=c.up>.04?1:0;peb.draw()}};
    const side=x0>W.w/2?-1:1;yield*walk(P,x0+side*(gap*1.5+P.half),170);P.dir=-side;let n=0;G.under=1;G.at=(x,y)=>G.open&&cups.find(c=>Math.abs(x-c.x)<c.w/2&&y>ground()-c.h&&y<ground()+6);G.press=c=>G.pickd=c;say('Watch the pebble.',{secs:2.2});
    for(let lv=1;!stopGame();lv++){sign(`Level ${lv}`);G.under=Math.random()*3|0;peb.cv.hidden=false;for(let t=0;t<1.2;t+=dt){draw();P.step(dt);yield}for(let t=0;t<.35;t+=dt){cups.forEach(c=>c.up=Math.max(0,1-t/.35));draw();yield}cups.forEach(c=>c.up=0);Soft.play('tap',{x:x0});
      const T2=Math.max(.17,.62-lv*.055);for(let s=0;s<3+lv;s++){const[a,b]=[...cups].sort(()=>Math.random()-.5),ax=a.x,bx=b.x;Soft.play('brush',{x:x0,gap:90});for(let t=0;t<T2;){yield;t=Math.min(T2,t+dt);const q=.5-.5*Math.cos(t/T2*3.1416);a.x=ax+(bx-ax)*q;b.x=bx+(ax-bx)*q;a.arc=Math.sin(q*3.1416)*26*S.size;b.arc=0;P.dir=a.x>P.x?1:-1;P.step(dt);draw();if(stopGame())return n?{n,say:`Level ${n}!`}:null}a.arc=0}
      G.open=true;G.pickd=null;say('Which one?',{secs:40});P.set('reminder');for(let t=0;!G.pickd&&t<40&&!stopGame();t+=dt){P.step(dt);yield}G.open=false;hush();const c=G.pickd;if(!c)break;hover();const ok=c==cups[G.under];for(let t=0;t<.25;t+=dt){c.up=t/.25;draw();yield}if(ok){n=lv;chirp([880,1175,1480]);say(pick(['There it is!','Good eyes!','How do you do that?']),{secs:1.5});P.set('done')}else{yield*land(.5);for(let t=0;t<.25;t+=dt){cups[G.under].up=t/.25;draw();yield}say('It was this one!',{secs:1.8});P.set('petted')}yield*land(1.5);if(!ok)break;for(let t=0;t<.3;t+=dt){cups.forEach(c=>c.up=Math.max(c.up,t/.3));draw();yield}cups.forEach(c=>c.up=1)}
    if(G.quit&&!n)return null;return{n,fish:Math.ceil(n/2),say:n?`You got to level ${n}!`:'Tricky, isn’t it?'}}};
function*land(s){for(let t=0;t<s;t+=dt){if(P.y<ground()){P.vy=(P.vy||0)+1500*dt;P.y=Math.min(ground(),P.y+P.vy*dt)}else P.vy=0;P.step(dt);yield}P.vy=0;P.y=ground();P.set('idle')}
// Soccer with the small guests: whoever is nearest runs to the ball and kicks it to somebody.
PLAYS.kick=function*(){const nets=[-1,1].map(d=>{const w=20,h=30,c=prop(w,h,r=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x+y)%5==0||(x-y+200)%5==0)r(x,y,1,1,'#ffffffaa');r(0,0,w,2,'#1b2233');r(0,0,w,1,'#fff');r(0,0,3,h,'#1b2233');r(0,0,2,h,'#fff')});c.at(d>0?W.w-c.w/2:c.w/2,ground()+2,d);return c}),edge=nets[0].w*.7,b=new Toy('soccer',P.x,ground()-260,{mine:true}),all=[P,...VIS],us=p=>p==P||VIS.indexOf(p)%2==1,home=P.x>W.w/2?1:-1;say('First to three!',{secs:2});let cool=0,last=null,score=[0,0],pause=0;
  try{for(let t=0;t<50&&VIS.length&&Math.max(...score)<3;t+=dt){cool-=dt;pause-=dt;const x=clamp(b.x+b.vx*.22,50,W.w-50),near=all.filter(p=>p!=last||cool<-.6).sort((a,c)=>Math.abs(a.x-b.x)-Math.abs(c.x-b.x))[0];
    for(const m of VIS){if(m==near||Math.abs(m.x-b.x)<230&&m!=last){if(m.to==null||Math.abs(m.to-x)>24)m.go(x,265)}else if(m.to==null&&Math.random()<dt*2.2)m.go(clamp(b.x+rnd(-340,340),60,W.w-60),200);if(Math.random()<dt*.35)m.hop(260);if(m.to!=null)trailOf(m,dt*.7)}
    if(near==P||Math.abs(P.x-b.x)<260){const d=x-P.x;if(Math.abs(d)>8){face(P,x);P.set('chase');P.x+=P.dir*Math.min(280*S.size*dt,Math.abs(d));trailOf(P,dt)}}else{face(P,b.x);P.set('idle')}P.step(dt);if(Math.abs(b.vx)>260)Show.trail(b.x,b.y,'#ffd35c');
    if(pause<0&&!b.held&&(b.x<edge||b.x>W.w-edge)&&b.y>ground()-nets[0].h){const side=b.x<W.w/2?-1:1,we=side==-home;score[we?0:1]++;pause=2.2;bigWord('Goal!',clamp(b.x-side*130,120,W.w-120),ground()-190*S.size);hooray(b.x-side*40,ground()-50,we?'#ffd35c':'#7fc1de');Show.beams(.5);setTimeout(()=>Show.beams(0),1600);all.forEach(p=>p!=P&&p.hop(rnd(280,440)));say(`${score[0]} – ${score[1]}`,{secs:1.8});yield*play(P,we?'done':'greet');b.x=W.w/2;b.y=ground()-330;b.vx=rnd(-40,40);b.vy=0;last=null}
    if(cool<0&&pause<1.4&&!b.held&&near&&Math.abs(near.x-b.x)<near.half*near.big+b.r*.6&&b.y>ground()-near.tall){const dir=us(near)?-home:home,shot=Math.random()<.45;b.vx=dir*(shot?rnd(620,900):rnd(280,520));b.vy=-(shot?rnd(180,420):rnd(320,620));b.bump(520);Show.ring(b.x,b.y-b.r,60*S.size,'#fff',.35);Show.puff(b.x,ground()-4,10,200);last=near;cool=.28;if(near!=P)near.hop(240)}yield}
    const won=score[0]>=score[1];say(score[0]==score[1]?'A draw! Good game.':won?'We won!':'They won! Rematch?',{secs:3});hooray(P.x,P.y-P.tall*.5);VIS.forEach(m=>m.hop(420));yield*tickP(1.2)}finally{Show.beams(0);b.gone();nets.forEach(c=>c.e.remove())}P.set('idle')};
N.cmd=(o=>function(c){if(c.c=='game'){if(P.stage=='egg'||!RULES[c.k])return;hush();return run(playGame(c.k),3)}if(c.c=='play'){if(P.stage=='egg')return;hush();return panel('play')}return o.call(N,c)})(N.cmd);

// ---- Playing a friend ----
// Each of you plays your own round. Only the game and the score travel, as a locked Snowmail of kind "play" (see post.swift).
// The first player plays, then sends the score. The other one can play whenever they next open the app and sends theirs back.
// {s:'ask',g,c,n} an invitation with the first score   {s:'no',c} no thanks   {s:'done',c,n} the second score
const DUEL_DAYS=7,UNIT={soccer:n=>`${n} of 5`,hoops:n=>`${n} in`,bowling:n=>`${n} points`,catch:n=>`${n} fish`,cups:n=>`level ${n}`};
S.duels||={};S.vs||={};
let opp=null,offered=new Set;
const oppGone=()=>{if(opp){opp.cv.remove();opp=null}};
playFrame=(o=>function(dt){o(dt);if(opp){if(!opp.busy)opp.step(dt);opp.y=ground();opp.draw()}})(playFrame);
const duelMail=(pal,o)=>post({t:'post',do:'send',id:pal,k:'play',m:JSON.stringify(o)});
const duelId=()=>Math.random().toString(36).slice(2,10);
const duelWho=v=>({pal:String(v.pal||'').slice(0,40),name:clean(v.name,20)||'Friend',from:clean(v.from,20),colour:cleanColour(v.colour),outfit:cleanOutfit(v.outfit),stage:v.stage=='adult'?'adult':'chick'});
const duelName=d=>FROM(d);
function duelTidy(){const t=Date.now();for(const[c,d]of Object.entries(S.duels))if(!d||t-d.at>DUEL_DAYS*864e5)delete S.duels[c]}
// Their penguin walks in and stands at the edge, away from the goal, while you play.
function*oppIn(d){const side=farSide();oppGone();opp=new Pen({x:side>0?-90:W.w+90,y:ground(),stage:d.stage,colour:d.colour,outfit:d.outfit});if(d.pico)opp.draw=picoDraw;opp.busy=true;const o=opp,x=side>0?70*S.size+o.half:W.w-70*S.size-o.half;
  yield*walk(o,x,170);o.dir=side>0?1:-1;if(opp===o){o.busy=false;o.set('idle')}}
// A new challenge to a friend: you play first.
function duelStart(k,v){if(P.stage=='egg'||!RULES[k]||!DUEL_GAMES.includes(k))return;const w=duelWho(v);if(!w.pal)return;hush();run(playGame(k,{c:duelId(),...w,who:duelName(w),g:k,st:'new',mine:null,theirs:null,at:Date.now()}),3)}
const DUEL_GAMES=Object.keys(UNIT);
function*duelEnd(k,d,out){const n=out.n|0;prio=2;
  if(d.theirs==null){          // I played first: send the score
    S.duels[d.c]={...d,st:'sent',mine:n,at:Date.now()};S.tot.games=(S.tot.games||0)+1;save();duelMail(d.pal,{s:'ask',g:k,c:d.c,n});
    say(`You got ${UNIT[k](n)}. I’m telling ${d.who}.\nThey can play when they next open Penguino.`,{secs:9,buttons:[['Okay']]});yield*play(P,'done',2);P.set('idle');while(bub){P.step(dt);yield}return}
  // I played second: send my score and show the result
  delete S.duels[d.c];if(!d.pico)duelMail(d.pal,{s:'done',c:d.c,n});S.tot.games=(S.tot.games||0)+1;yield*duelResult(d,n,d.theirs,true)}
function*duelResult(d,mine,theirs,here){const r=S.vs[d.pal]||={w:0,l:0,d:0};r[mine>theirs?'w':mine<theirs?'l':'d']++;save();
  const win=mine>theirs,tie=mine==theirs,extra=d.pico?picoPrize(win):'',tot=r.w+r.l+r.d,rematch=()=>setTimeout(()=>run(playGame(d.g,{c:duelId(),pal:d.pal,name:d.name,from:d.from,colour:d.colour,outfit:d.outfit,stage:d.stage,who:d.who,g:d.g,st:'new',mine:null,theirs:null,at:Date.now()}),3));
  const text=`${tie?`A draw! ${UNIT[d.g](mine)} each.`:win?`You beat ${d.who}! ${UNIT[d.g](mine)} to ${UNIT[d.g](theirs)}.`:`${d.who} wins. ${UNIT[d.g](theirs)} to ${UNIT[d.g](mine)}.`}${tot>1?`\nSo far: you ${r.w}, ${clean(d.name,20)} ${r.l}${r.d?`, draws ${r.d}`:''}.`:''}${extra}`;
  label='playing with '+d.name;try{if(win)chirp([660,880,1100,1320]);if(opp)yield*play(opp,win?'greet':'done',2);
    if(here){say(text,{secs:14,buttons:[['Play again',d.pico?()=>setTimeout(()=>picoStart(d.g)):rematch],['Done']]});yield*play(P,win?'done':tie?'greet':'petted',2);P.set('idle');while(bub){P.step(dt);opp&&!opp.busy&&opp.step(dt);yield}
      if(opp){const o=opp,side=farSide();o.busy=true;yield*walk(o,side>0?-100:W.w+100,170)}}
    else yield*ask2('bringing news',win?'done':'greet',text,[['Play again',d.pico?()=>setTimeout(()=>picoStart(d.g)):rematch],['Okay']],1)}finally{oppGone()}}
// Somebody invited me: their penguin tells me the score to beat.
function*duelOffer(c){const d=S.duels[c];if(!d||d.st!='invite')return;label=`${d.name} wants to play`;
  yield*ask2('bringing a challenge','reminder',`${d.who} played ${GAMES[d.g].toLowerCase()} and got ${UNIT[d.g](d.theirs)}.\nWant to try?`,[['Play',()=>setTimeout(()=>{hush();run(playGame(d.g,d),3)})],['No thanks',()=>{delete S.duels[c];save();duelMail(d.pal,{s:'no',c})}],['Later']],1)}
N.post=(o=>v=>{if(v?.k=='sent'&&v.what=='play')return;if(v?.k!='play')return o(v);if(P.stage=='egg')return;let m;try{m=JSON.parse(String(v.m||''))}catch{return}if(!m||typeof m!='object')return;
  const c=String(m.c||'').replace(/[^a-z0-9]/gi,'').slice(0,12),w=duelWho(v),n=Math.max(0,Math.min(999,Math.floor(+m.n)||0));if(!c||!w.pal)return;duelTidy();const d=S.duels[c];
  if(m.s=='ask'){if(d||!DUEL_GAMES.includes(m.g))return;const mine=Object.values(S.duels).filter(x=>x.pal==w.pal&&x.st=='invite').length;if(mine>=3||Object.keys(S.duels).length>=12)return;
    S.duels[c]={c,...w,who:duelName(w),g:m.g,st:'invite',mine:null,theirs:n,at:Date.now()};save();offered.add(c);queue('duel'+c,()=>duelOffer(c));return}
  if(!d||d.pal!=w.pal||d.st!='sent')return;
  if(m.s=='no'){delete S.duels[c];save();queue('duel'+c,()=>ask2('bringing news','greet',`${d.who} can’t play right now.`,[['Okay']],1));return}
  if(m.s=='done'){delete S.duels[c];save();queue('duel'+c,()=>duelResult(d,d.mine,n,false))}})(N.post);
N.cmd=(o=>function(c){if(c.c=='duel')return duelStart(c.k,c);if(c.c=='duelplay'||c.c=='duelno'){const d=S.duels[c.d];if(!d||d.st!='invite'||P.stage=='egg')return;if(c.c=='duelno'){delete S.duels[d.c];save();duelMail(d.pal,{s:'no',c:d.c});return}hush();return run(playGame(d.g,d),3)}return o.call(N,c)})(N.cmd);
// After a restart, invitations that are still waiting come back once.
setTimeout(()=>{duelTidy();for(const d of Object.values(S.duels))if(d.st=='invite'&&!offered.has(d.c)){offered.add(d.c);queue('duel'+d.c,()=>duelOffer(d.c))}},25e3);
