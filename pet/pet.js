const $=i=>document.getElementById(i),post=o=>window.webkit?.messageHandlers.n.postMessage(o);
const SNOWFALL=110,snowRate=()=>SNOWFALL*S.snowAmount,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),DAY=864e5;
const DEF={name:'Pip',you:'',colour:'classic',outfit:{head:'',neck:'',glasses:'',back:''},named:false,size:1,stage:'egg',grow:'auto',hatch:0,hatchedAt:0,
  pebbles:0,hearts:0,nestX:.84,found:0,foundDay:'',gifts:[],friends:[],focusMin:25,breakMin:5,sessions:0,stretchMin:45,waterMin:90,reminders:[],note:'',
  sound:true,soft:'touch',snowAmount:1,silly:true,dings:true,softMute:false,musicMute:false,softVol:.6,quiet:false,quietCalls:true,lively:1,ai:true,display:null,
  cal:false,meetMin:5,mail:'',who:'',aiDay:false,
  todos:[],bottles:[],cards:[],tripAt:0,blocks:0,iglooX:.68,home:true,hotkey:true,toured:false,
  fish:3,fed:0,food:40,foodAt:0,start:{},startHide:false,log:{},briefs:true,helloDay:'',byeDay:'',hungryDay:'',clips:false,
  restMin:90,restLen:5,waterGoal:8,careFrom:7,careTo:23,next:{},gcal:false,gsync:false,follow:true,ideaDay:'',ideas:0,lateDay:'',mile:0,backAt:0,
  rounds:4,longMin:15,autoNext:true,music:{kind:'lofi',vol:.6,rain:0,waves:0,fire:0,wind:0,auto:false},
  flow:false,focusGoal:120,guard:{on:true,web:false,apps:['Discord','Steam','TV','News','Roblox'],sites:['youtube.com','instagram.com','tiktok.com','x.com','reddit.com','netflix.com','facebook.com']},dndOn:'',dndOff:'',shown:false,snow:false,work:false,sched:null,tour:null,party:true,
  xp:0,presents:0,own:null,spent:0,unlockAll:false,goals:{day:'',paid:[]},badges:{},decor:{},tot:{},post:false,
  mark:null,first:'',closed:'',windDay:'',extra:0,dayStart:9,dayEnd:18,weekends:false,loud:true,floe:true,rescue:true,rescueMin:20,rescueOff:'',track:false,use:{},planDay:{day:'',at:{},want:{}},slipped:[],aims:[],aimDay:'',trips:[],tripDay:'',timer:null,stowed:[],rocks:'auto',dreams:{},met:{},wows:{},lastWow:'',nextWow:0,surprises:true,best:{},typing:true,workFirst:true,checkMin:45,doing:null,playUntil:0,half:'',hopOff:'',dueTold:{},moved:false};
const S={...structuredClone(DEF),...(window.SAVED||{})};S.outfit=cleanOutfit(S.outfit);S.music={...DEF.music,...S.music};S.guard={...DEF.guard,...S.guard};S.foodAt||=Date.now();if(!S.moved){S.moved=true;if(S.stretchMin==60)S.stretchMin=45}S.tot={done:0,focus:0,water:0,stretch:0,rest:0,clean:0,full:0,post:0,...S.tot};
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>post({t:'save',s:S}),150)};
const W={w:1440,h:900,top:25,ground:900},M={x:-99,y:-99,v:0},I={idle:0};let wins=[],full=false,mic=false,peekUntil=0;
const FPS={typing:0,study:2.5,listen:6,dance:9,idle:4,blink:13,waddle:11,slide:11,fallAsleep:4,sleep:2.6,wake:6,slideStart:15,fall:12,land:10,pickedUp:8,peek:5,chase:14,petted:8,stretch:2.6,drink:3.2,focus:2.5,reminder:9,thinking:4,done:9,error:6,findPebble:5.5,givePebble:5,receivePebble:5.5,buildNest:4.5,greet:7,huddle:4,hatch:5,growUp:5};
const hushed=()=>S.quiet||full||(mic&&S.quietCalls);
// ---- sound: tiny synthesised chirps ----
let AC;function chirp(notes=[880,1175],vol=.05){if(!S.sound||!S.dings||(hushed()&&!(calling&&!S.quiet))||window.MUTE)return;try{AC??=new AudioContext;AC.resume();let t=AC.currentTime+.02;
  for(const n of notes){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(n,t);o.frequency.exponentialRampToValueAtTime(n*1.25,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.14);t+=.1}
  clearTimeout(chirp.z);chirp.z=setTimeout(()=>AC?.suspend(),1500)}catch{}}
// ---- penguins ----
// While music plays the penguin wears your headphones whatever it is doing, unless it sleeps or wears them already.
const phonesOn=p=>p===P&&typeof Music!='undefined'&&Music.on&&p.stage!='egg'&&!/listen|study|sleep|fallAsleep|wake|slide|hatch|growUp/.test(p.anim);
class Pen{
  constructor(o){Object.assign(this,{x:200,y:0,vx:0,vy:0,dir:1,anim:'idle',f:0,ft:0,big:1,on:null,stage:'adult',colour:'classic',outfit:{},hold:false},o);
    this.cv=document.createElement('canvas');this.cv.width=CW;this.cv.height=CH+PAD;this.g=this.cv.getContext('2d');document.body.insertBefore(this.cv,$('bub'));this.key=''}
  get k(){return S.size/K}                                   // points per sprite pixel
  get half(){return (this.stage=='adult'?62:42)*S.size}
  get tall(){return (this.stage=='adult'?125:84)*S.size*this.big}
  strip(a=this.anim){return this.stage=='egg'||a=='hatch'?'hatch':a=='growUp'?a:this.stage+'_'+a}
  set(a,f=0){if(this.anim!=a||f!=null&&f!==this.f&&!FPSLOOP[a]){this.anim=a;this.f=f||0;this.ft=0}}
  step(dt){if(this.hold||!FPS[this.anim])return false;this.ft+=dt*FPS[this.anim];let end=false;while(this.ft>=1){this.ft--;this.f++;if(this.f>7){this.f=0;end=true}}return end}
  // Signs of life while it stands about: breathing, and now and then a tiny hop, a wiggle, a breath cloud or a turn
  // towards the mouse. Silent and on the spot. In work and quiet mode it only breathes.
  life(){
    const a=this.anim,o={y:0,r:0,s:1};
    if(this.stage=='egg'||this.hold||!/^(idle|sleep|listen|focus|thinking|huddle)$/.test(a)){this.tic=null;return o}
    o.s=1+Math.sin(now/(a=='sleep'?620:390)+(this===P?0:2))*(a=='sleep'?.022:.016);
    if(a!='idle'||S.quiet||S.work&&this===P){this.tic=null;return o}
    const gap=()=>now+rnd(4,8)*1e3/(S.lively||1);this.ticAt||=gap();
    if(now>this.ticAt){this.ticAt=gap();this.tic={k:pick(['hop','wiggle','puff','look'].filter(k=>k!=this.tic?.k)),at:now}
      if(this.tic.k=='look'&&Math.abs(M.x-this.x)>this.half)this.dir=M.x>this.x?1:-1;
      if(this.tic.k=='puff')fx('<svg width="14" height="11"><ellipse cx="7" cy="5.5" rx="5.5" ry="4" fill="#fff" opacity=".85"/></svg>',this.x+this.dir*this.half*.35-7,this.y-this.tall*.62,{dx:this.dir*20,dy:-16,ms:900})}
    const c=this.tic;if(!c)return o;const t=(now-c.at)/(c.k=='wiggle'?620:460);
    if(t>=1)return o;
    if(c.k=='hop'){const h=Math.sin(Math.PI*t);o.y=-9*h*S.size;o.s*=1+.05*h-.06*(t<.15||t>.85)}
    if(c.k=='wiggle')o.r=Math.sin(t*Math.PI*4)*4.5*(1-t);
    return o}
  get moving(){return !!this.tic&&now-this.tic.at<650&&(this.tic.k=='hop'||this.tic.k=='wiggle')}
  draw(){
    let L=null;const n=this.strip();
    if(this.anim=='idle'&&this.stage!='egg'&&!(S.work&&this===P)){const dx=M.x-this.x,dy=M.y-(this.y-this.tall*.6),d=Math.hypot(dx,dy)||1,m=Math.min(1,d/90);L={x:Math.round(dx/d*m*3)/3*this.dir,y:Math.round(dy/d*m*3)/3}}
    const key=[n,this.f,this.dir,this.colour,JSON.stringify(this.outfit),phonesOn(this),L?.x,L?.y].join();
    if(key!=this.key&&drawPenguin(this.g,n,this.f,this.dir,colourOf(this.colour),/_(listen|study|dance)$/.test(n)?{...this.outfit,head:'',glasses:''}:phonesOn(this)?{...this.outfit,head:'headphones'}:this.outfit,L))this.key=key;
    if(this.sink||this._c){this._c=this.sink;this.cv.style.clipPath=this.sink?`inset(0 0 ${((12+this.sink/this.k)/(CH+PAD)*100).toFixed(1)}% 0)`:''}      // standing in deep snow
    const grip=this.anim=='pickedUp',k=this.k,ox=CW/2,oy=grip?32:BASE,l=this.life();
    this.cv.style.transform=`translate(${(this.x-ox).toFixed(1)}px,${(this.y+l.y+(this.sink||0)-BASE-PAD).toFixed(1)}px) rotate(${l.r.toFixed(1)}deg) scale(${k*this.big},${k*this.big*(1-(this.bob||0))*l.s})`+(grip?` translateY(${BASE-32}px)`:'');
  }
  hit(mx,my){                                                // is the cursor over an opaque pixel?
    const k=this.k*this.big,oy=this.anim=='pickedUp'?32:BASE,px=(mx-this.x)/k+CW/2,py=(my-this.y)/k+oy+PAD;
    if(px<4||py<4||px>CW-4||py>CH+PAD-4)return false;
    const a=this.g.getImageData(px-4|0,py-4|0,9,9).data;for(let i=3;i<a.length;i+=4)if(a[i]>90)return true;return false}
}
const FPSLOOP={study:1,listen:1,idle:1,waddle:1,slide:1,sleep:1,fall:1,pickedUp:1,chase:1,petted:1,focus:1,thinking:1,huddle:1};
let P,guest=null;
let bagN=0;const dress=()=>{P.outfit={...S.outfit,back:S.outfit.back||(bagN?'rucksack':'')}};   // carrying something? wear a backpack
// ---- things to stand on: the ground and visible window tops ----
const ground=()=>W.ground;
function topAt(w,x){                                         // is window w's top edge uncovered at x?
  if(x<w[1]+14||x>w[1]+w[3]-14)return false;
  for(const o of wins){if(o===w)return true;if(x>o[1]-6&&x<o[1]+o[3]+6&&w[2]>o[2]-4&&w[2]<o[2]+o[4])return false}return false}
const usable=w=>w[2]>W.top+P.tall/P.big+4&&w[2]<W.ground-50;
function support(p){if(p.on==null)return{y:ground(),a:p.half*.6,b:W.w-p.half*.6};
  const w=wins.find(w=>w[0]==p.on);if(!w||!topAt(w,clamp(p.x,w[1]+15,w[1]+w[3]-15)))return null;return{y:w[2],a:w[1],b:w[1]+w[3],w}}
// ---- behaviour engine: generators that yield once per frame and receive dt ----
let cur=null,prio=-1,label='',dt=0,now=0;
function run(gen,p,l=''){if(p<prio)return false;cur?.return?.();cur=gen;prio=p;label=l;P.hold=false;return true}
function finish(){const c=cur;cur=null;try{c?.return?.()}catch{}prio=-1;label='';P.hold=false;if(P.big!=1&&!drag)P.big=1}
function*play(p,a,times=1){p.set(a);p.f=0;p.ft=0;while(!strip(p.strip(),colourOf(p.colour)))yield;p.ft=0;while(times>0){yield;if(p.step(dt))times--}p.f=7}
function*loop(p,a,secs,until){p.set(a);for(let t=0;t<secs;t+=dt){yield;p.step(dt);if(until?.())break}}
function*wait(s){for(let t=0;t<s;t+=dt)yield}
const face=(p,x)=>{if(Math.abs(x-p.x)>4)p.dir=x>p.x?1:-1};
function*walk(p,x,speed=62,a='waddle'){x=clamp(x,-120,W.w+120);face(p,x);p.set(a);speed*=S.size;
  while(Math.abs(p.x-x)>speed*dt+1){p.x+=p.dir*speed*dt;p.step(dt);yield;if(p===P&&offEdge()){yield*drop(p.dir*speed);return false}}p.x=x;return true}
function offEdge(){const s=support(P);if(!s)return true;if(P.on==null){P.x=clamp(P.x,s.a,s.b);return false}return P.x<s.a+4||P.x>s.b-4}
function*drop(vx=0){prio=4;label='falling';P.on=null;P.vx=vx;P.vy=Math.min(P.vy,0);P.set('fall');
  for(;;){yield;P.step(dt);const y0=P.y;P.vy=Math.min(P.vy+1900*dt,1500);P.y+=P.vy*dt;P.x+=P.vx*dt;P.vx*=1-.6*dt;
    const lo=P.half*.6,hi=W.w-lo;if(P.x<lo||P.x>hi){P.x=clamp(P.x,lo,hi);P.vx*=-.5;P.dir*=-1}
    if(P.vy>0){const w=wins.find(w=>usable(w)&&y0<=w[2]+3&&P.y>=w[2]&&topAt(w,P.x));
      if(w){P.y=w[2];P.on=w[0];break}if(P.y>=ground()){P.y=ground();P.on=null;break}}}
  const hard=P.vy>520;P.vx=P.vy=0;
  if(hard){puff();chirp([520,390]);yield*play(P,'land')}else{P.set('land');P.f=1;yield*wait(.12)}prio=0}
function*flapTo(w,tx){label='flying';face(P,tx);P.set('slideStart');P.hold=true;P.f=1;yield*wait(.22);P.hold=false;prio=4;P.on=null;P.set('fall');
  const h=P.y-w[2]+46,v=Math.sqrt(2*1500*h),T=v/1500+Math.sqrt(2*46/1500),sx=P.x,sy=P.y;
  for(let t=0;t<T;){yield;t=Math.min(T,t+dt);P.step(dt*1.5);P.x=sx+(tx-sx)*t/T;P.y=sy-v*t+750*t*t}
  const q=wins.find(o=>o[0]==w[0]);if(!q||!topAt(q,P.x)){yield*drop(0);return}P.y=q[2];P.on=q[0];P.set('land');P.f=1;prio=0;yield*wait(.2)}
function*slide(long){label='sliding';const s=support(P);if(!s)return;
  if(Math.abs(P.x-(s.a+s.b)/2)>(s.b-s.a)*.28)P.dir=P.x<(s.a+s.b)/2?1:-1;
  yield*play(P,'slideStart');P.set('slide');chirp([660,880,1100],.035);let v=rnd(long?520:380,long?680:540)*S.size;const r=P.on==null?170:120;
  while(v>25){P.x+=P.dir*v*dt;v-=r*dt*(v>200?1:1.6);P.step(dt*(.5+v/400));yield;
    if(P.on==null){if(P.x<s.a||P.x>s.b){P.x=clamp(P.x,s.a,s.b);P.dir*=-1;v*=.55;puff()}}else if(offEdge()){yield*drop(P.dir*v*.8);return}}
  P.set('slide');P.hold=true;P.f=0;yield*wait(.5);P.hold=false;yield*play(P,'wake')}
// ---- little effects ----
function fx(html,x,y,{dx=0,dy=-46,ms=1100}={}){if(document.querySelectorAll('.fx').length>14)return;const e=document.createElement('div');e.className='fx';e.innerHTML=html;document.body.append(e);
  e.animate([{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${x+dx}px,${y+dy}px) scale(1.1)`,opacity:0}],{duration:ms,easing:'ease-out'}).onfinish=()=>e.remove()}
const heart=(p=P)=>fx('<img src="art/p_heart.webp">',p.x+rnd(-32,18),p.y-p.tall*.9,{dx:rnd(-14,14)});
const puff=()=>{for(const s of[-1,1])fx('<svg width="16" height="12"><ellipse cx="8" cy="6" rx="6" ry="4" fill="#fff" stroke="#1b2233" stroke-width="2"/></svg>',P.x-8+s*18,P.y-14,{dx:s*26,dy:-8,ms:420})};
// ---- speech ----
// The first line is the point, anything after it is smaller. A question that waits a long time shrinks to a dot; point at it to open it again.
let bub=null;const sized=()=>{const b=$('bub');b.classList.toggle('small',!!bub.small);bub.w=b.offsetWidth;bub.h=b.offsetHeight};
function say(text,{secs=5,buttons=null,who=null,keep=false}={}){
  const b=$('bub'),[top,...rest]=String(text).split('\n');b.textContent='';b.className='bub';b.append(Object.assign(document.createElement('div'),{className:rest.length?'st':'',textContent:top}),...(rest.length?[Object.assign(document.createElement('div'),{className:'sd',textContent:rest.join('\n')})]:[]));bub={until:now+secs*1e3,who:who||P,mini:buttons&&secs>20&&!keep?now+14e3:Infinity};
  if(buttons){const r=document.createElement('div');r.className='b';for(const[t,fn]of buttons){const e=document.createElement('button');e.textContent=t;e.onclick=ev=>{ev.stopPropagation();hush();fn?.()};r.append(e)}b.append(r)}
  b.hidden=false;sized()}
const hush=()=>{$('bub').hidden=true;bub=null};
// Control-Option-S: wherever it is, the penguin comes to the mouse.
function showMe(){peekUntil=now+6e4;toDesk=true;if(full){full=false;nest()}chirp([784,1175],.05);if(!bub)say(pick(['Here I am!','Hello! Over here.','You called?']),{secs:2});if(label=='being carried'||game)return;
  const x=clamp(M.x<0?W.w/2:M.x,60,W.w-60);
  run((function*(){label='coming over';if(P.x<0||P.x>W.w){P.x=x<W.w/2?-P.half*.2:W.w+P.half*.2;P.y=ground()}if(P.on!=null){P.vy=-240;yield*drop(0);prio=4}P.cv.style.visibility='';P.big=1;
    Show.ring(x,ground()-6,P.tall*1.4,'#ffd35c',1);yield*walk(P,x,Math.max(260,Math.abs(x-P.x)*1.6),'chase');Show.ring(P.x,ground()-6,P.tall,'#ffd35c',.8);chirp([660,990,1320],.05);
    say(P.stage=='egg'?'I am right here!':pick(['Here I am!','You called?','Right here!']),{secs:2.5});yield*play(P,'greet',2)})(),4)}
const you=()=>S.you?', '+S.you:'';
// ---- timers ----
const T={focus:'',end:0,left:0,rest:false,mins:25,pom:0,long:false,paused:false,flow:false,brk:5,slips:0,work:''};let ai='',aiAt=0,ai2=false,pending=[];
const queue=(k,g,tell)=>{if(!pending.some(p=>p.k==k))pending.push({k,g,tell})};
function nudge(){if(bub||!hushed())return;const i=pending.findIndex(p=>p.tell);if(i<0)return;const t=pending.splice(i,1)[0].tell;
  if(mic&&S.quietCalls&&!S.quiet)say('Psst. I have a reminder for you.',{secs:120,buttons:[['Show',t]]});else t()}
// Looking after you. Due times are saved, so restarting the app doesn't restart the clock.
const CARE={stretch:'stretchMin',water:'waterMin',rest:'restMin'},every=k=>S[CARE[k]]*6e4,missed={};let lastCare=-1e9,away=0;
const due=(k,ms)=>{S.next={...S.next,[k]:Date.now()+(ms??every(k))};save()},urgent=()=>pending.some(p=>p.tell);
const live=()=>evs.find(e=>!e.all&&(e.url||e.people)&&e.start<=Date.now()&&e.end>Date.now()),soon=m=>evs.some(e=>!e.all&&e.start>Date.now()&&e.start-Date.now()<m*6e4);
function careDone(k){const t=S.log[dayKey()]||{},pay=(t.care||0)<8&&!(k=='water'&&(t.water||0)>=S.waterGoal);missed[k]=0;bump(k);due(k);if(pay){bump('care');earn(1)}else heart();did(k);
  if(k=='water'&&(t.water||0)+1==S.waterGoal&&prio<2)run((function*(){label='celebrating';say(`${S.waterGoal} glasses${you()}! That's your goal for today.`,{secs:6});chirp([880,1175,1480]);yield*play(P,'done',2)})(),2);save();status()}
const miss=k=>{missed[k]=(missed[k]||0)+1;due(k,missed[k]==1?9e5:undefined)};                       // ignored once: try again in 15 minutes, then leave it
function*nudgeYou(k,a,text,buttons){let ans=false;const b=buttons.map(([t,f])=>[t,()=>{ans=true;f()}]);lastCare=now;say(text,{secs:60,buttons:b});chirp(k=='water'?[880,740]:[660,880]);
  try{P.set(a);while(bub&&!ans&&!urgent()){P.step(dt);yield}}finally{if(!ans){miss(k);if(bub)hush()}lastCare=now}}
function*stretch(){label='getting you to stand';const w=every('water')&&S.next.water<Date.now()+6e5,both=w=>()=>{careDone('stretch');if(w)careDone('water')},not=()=>{due('stretch',6e5);if(w)due('water',6e5)};
  yield*nudgeYou('stretch','stretch',w?`Up we get${you()}!\nStand, stretch, get some water.`:pick([`Time to stand up${you()}!\nStretch with me.`,'Legs!\nLet’s use them.',`Reach for the sky${you()}!`]),[w?['Did both',both(true)]:['I stood up',both(false)],...(w?[['Just stood',both(false)]]:[]),['In 10 min',not]]);if(prio<3)yield*play(P,'greet')}
function*water(){label='drinking water';const n=(S.log[dayKey()]||{}).water||0;
  yield*nudgeYou('water','drink',`${pick(['Water time','Glug glug','Drink with me'])}${you()}!\n${n<S.waterGoal?`Glass ${n+1} of ${S.waterGoal}.`:'You already reached your goal.'}`,[['Drank it',()=>careDone('water')],['In 10 min',()=>due('water',6e5)]]);if(prio<3)yield*play(P,'greet')}
function*rest(){label='suggesting a break';yield*nudgeYou('rest','reminder',`Time for a break${you()}?\n${S.restLen} minutes away from the screen.`,[['Start break',startRest],['In 10 min',()=>due('rest',6e5)],['Skip',()=>due('rest')]])}
function startRest(){working='';T.paused=false;T.focus='break';T.rest=true;T.end=now+S.restLen*6e4;missed.rest=0;due('rest');due('stretch');status();queue('resting',resting)}
function*resting(){label='taking a break';say('Break time!\n'+pick(['Find the furthest thing you can see.','Shake out your arms.','Go for a wander. I’ll call you.']),{secs:25,buttons:[['Had water',()=>careDone('water')],['Thanks']]});yield*loop(P,'stretch',9)}
function care(){const cl=Date.now();
  for(const k in CARE)if(!S.next[k]||S.next[k]>cl+every(k)+1e3)due(k);
  if(I.idle>=300){away=Math.max(away,I.idle);return}
  if(away){if(I.idle>=5)return;const s=away;away=0;if(every('rest'))due('rest');due('stretch');if(S.next.water<cl+12e4)due('water',12e4);if(s>=1800)welcome(s);return}   // you were away: that was a break
  const h=new Date().getHours();if(S.careFrom<S.careTo&&(h<S.careFrom||h>=S.careTo))return;
  if(I.idle>60||hushed()||!S.named||live()||soon(S.meetMin+1)||T.focus=='focus'||T.rest||bub||pending.length||prio>1||now-lastCare<3e5)return;
  const is=k=>every(k)&&S.next[k]<=cl;if(T.focus!='break'&&is('rest'))queue('rest',rest);else if(T.focus!='break'&&is('stretch'))queue('stretch',stretch);else if(is('water'))queue('water',water)}
const tellRemind=m=>{bump('rem');save();say(m,{secs:600,keep:true,buttons:[['Got it',()=>earn(1)],['In 10 min',()=>{S.reminders.push({at:Date.now()+6e5,text:m,once:true});save()}]]});chirp([880,1175,880])};
function*remind(m){label='reminding you';tellRemind(m);yield*play(P,'reminder',3)}
const unpause=()=>{if(T.paused){T.paused=false;T.end=now+T.left}};
function pauseTimer(){if(T.focus!='focus'&&T.focus!='break')return;if(T.paused)unpause();else{T.left=Math.max(0,T.end-now);T.paused=true}status()}
const spent=()=>T.mins*6e4-(T.paused?T.left:T.end-now);       // time focused so far in this session
function startFocus(want){T.tiny=false;if(S.closed)S.closed='';did('focus');T.slips=0;okay={};drift='';T.flow=S.flow&&!want;{const w=todo().find(t=>t.t==working)||todo().find(t=>t.id==T.work);T.work=w?w.id:'';if(w)working=w.t}T.rest=T.paused=false;if(S.music.auto&&!Music.on)music(true);T.focus='focus';const e=later().find(e=>e.start>Date.now()),g=e?Math.floor((e.start-Date.now())/6e4)-S.meetMin:999,cut=!want&&g>=5&&g<S.focusMin;T.mins=T.flow?360:want||(cut?g:S.focusMin);T.end=now+T.mins*6e4;say(T.flow?'Take your time.\nTell me when you want a break.':cut?`${g} minutes!\n${e.title} is at ${hm(e.start)}.`:`${T.mins} minutes!\nI’ll stay right here with you.`,{secs:5});setMark(findTodo(T.work));status();if(prio<2)finish()}
function stopFocus(){const b=T.focus!='focus',m=b?0:Math.floor(spent()/6e4);if(!b){keepMark();if(mate){mailTo(mate.pal,'withleft');mateOff()}if(T.tiny){T.tiny=false;T.focus='';T.work='';working='';say('Okay. Trying counts too.',{secs:4});status();if(/focusing with|listening/.test(label))finish();return}}if(m>=5){if(T.flow)return flowDone();logWork(m);bump('focus',m);save()}const note=!b&&m>=3&&S.mark?.t;T.work='';working='';T.focus='';T.rest=T.paused=false;T.pom=0;if(note)say('Okay. Where should you pick it up next time?',{secs:40,buttons:[['Leave a note',()=>panel('note')],['No need']]});else say(b?'Back to it, then!':'Okay, the egg can wait.',{secs:3});status();if(label=='focusing with you')finish()}
const nestHome=()=>clamp(S.nestX*W.w,180*S.size,W.w-70*S.size);
// The rocks only lie about while they are needed: when a pebble is added, or while you move them.
let rocksUntil=0;const rocksOut=s=>{rocksUntil=now+s*1e3;nest()},rocksOn=()=>S.rocks=='always'||S.rocks!='never'&&(now<rocksUntil||nd?.key=='nestX');
function*getPebble(why){if(S.rocks!='never')rocksOut(40);prio=2;label='collecting a pebble';if(why)say(why,{secs:5});yield*play(P,'findPebble');chirp([990,1320]);
  if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}
  const off=(P.stage=='adult'?50:68)*S.size;label='building the nest';yield*walk(P,nestHome()-off,105);P.dir=1;yield;nestHide=true;yield*play(P,'buildNest');nestHide=false;S.pebbles++;save();if(S.rocks!='never')rocksOut(6);fx('+1',nestHome()-8,ground()-44);yield*wait(.4)}
let nestHide=false;function nest(){decor();const n=$('nest'),big=S.pebbles>=8;const ig=$('igloo'),k=S.blocks?(S.blocks-1)%12+1:0,iw=170*S.size;ig.hidden=!S.home||!k||S.stowed.includes('igloo')||!$('floes').hidden||full||P.stage=='egg';if(ig._k!=k){ig._k=k;drawIgloo(ig,k)}ig.style.width=iw+'px';ig.style.transform=`translate(${iglooHome()-iw/2}px,${ground()-iw*ITEMS.igloo12[1]/ITEMS.igloo12[0]+3-(lift.iglooX||0)}px)`;
  n.hidden=!S.home||!rocksOn()||nestHide||!$('floes').hidden||!S.pebbles||P.stage=='egg'||full;n.src=`art/p_${big?'nestBig':'nestSmall'}.webp`;const w=(big?92:62)*S.size;n.style.width=w+'px';n.style.transform=`translate(${nestHome()-w/2}px,${ground()-w*.46-(lift.nestX||0)}px)`;n._w=w}
function flowDone(){const m=Math.floor(spent()/6e4);T.paused=false;T.mins=Math.max(1,m);T.focus='done';keepMark();status();queue('focus',focusDone)}
function*focusDone(){const had=(S.log[dayKey()]||{}).focus||0,w=T.work,pal=mate&&!mate.leaving&&{id:mate.pal,who:mate.who};logWork(T.mins);if(pal){mateOff();queue('with',()=>howDidItGo(pal.id,pal.who))}if(!T.flow)T.pom++;T.long=!T.flow&&T.pom%S.rounds==0;T.brk=T.flow?clamp(Math.round(T.mins/5),3,20):T.long?S.longMin:S.breakMin;T.focus='break';T.end=now+T.brk*6e4;S.sessions++;bump('focus',T.mins);gain(T.mins);if(S.guard.on&&!T.slips&&T.mins>=15)bump('clean');bump('rest');due('rest');earn(3);status();chirp([660,880,1100,1320]);yield*play(P,'done',2);working='';say(`You did it${you()}!\n${T.long?`${S.rounds} rounds done. Rest for ${S.longMin} min.`:T.flow?`${mins(T.mins)} of focus. Rest for ${T.brk} min.`:`Round ${T.pom%S.rounds} of ${S.rounds}. Rest for ${S.breakMin} min.`}${S.guard.on&&!T.slips&&T.mins>=15?' No distractions!':''}`,{secs:6});yield*layBlock();
  if(S.focusGoal&&had<S.focusGoal&&had+T.mins>=S.focusGoal){const m=`${mins(S.focusGoal)} of focus today. That's your goal${you()}!`;if(S.party&&!hushed()){yield*grand(m);return}say(m,{secs:7});chirp([660,880,1100,1320,1760]);for(let i=0;i<6;i++)heart();yield*play(P,'done',2)}
  const t=!pal&&todo().find(t=>t.id==w);if(t)say(`Did you finish this?\n${t.t}`,{secs:60,buttons:[['Yes!',()=>{T.work='';tick(t.id)}],['Not yet',()=>{if(S.mark)say('Want to leave yourself a note for next time?',{secs:30,buttons:[['Leave a note',()=>panel('note')],['No need']]})}]]})}
function*layBlock(){if(S.stowed.includes('igloo')&&S.blocks%12!=11){S.blocks++;save();return}prio=2;label='building the igloo';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}yield*walk(P,iglooHome()-118*S.size,105);P.dir=1;yield;yield*play(P,'buildNest');S.blocks++;save();nest();dropBrick();puff();chirp([520,780]);fx('+1',iglooHome()-8,ground()-70);if(S.blocks%12==0){if(S.party&&!hushed()){yield*grand('Our igloo is finished! Come in, come in.');return}say('Our igloo is finished! Come in, come in.',{secs:8});chirp([660,880,1100,1320]);for(let i=0;i<5;i++)heart();yield*play(P,'done',3)}yield*wait(.4)}
const iglooHome=()=>clamp(S.iglooX*W.w,110*S.size,W.w-110*S.size);
function*breakDone(){const r=T.rest;T.rest=false;T.focus='';status();if(r){label='welcoming you back';careDone('rest');say(`Break's over${you()}!\nFeeling fresh?`,{secs:60,buttons:[['Much better',()=>heart()],[`${S.restLen} more`,startRest]]});chirp([660,880,1100]);yield*play(P,'greet',2);return}label='reminding you';if(S.autoNext&&!T.long&&!T.flow&&I.idle<60&&!live()){startFocus();say(`Round ${T.pom%S.rounds+1} of ${S.rounds}. Here we go!`,{secs:6,buttons:[['Wait',pauseTimer]]});chirp([660,880]);yield*play(P,'done');return}
  const keep=T.pom;if(T.long)T.pom=0;say(T.long?'Long break over\nReady for a new set?':'Break is over\nAnother round?',{secs:60,buttons:[['Start',startFocus],['Not now',()=>{if(T.pom==keep)T.pom=0}]]});chirp();yield*play(P,'reminder',2)}
// ---- staying on track: only during a focus session, only for the apps and sites on the user's list ----
let drift='',driftN=0,okay={},guardAt=-1e9;
const siteHit=h=>h&&S.guard.sites.find(s=>h==s||h.endsWith('.'+s)),appHit=a=>a&&S.guard.apps.find(x=>x.toLowerCase()==a.toLowerCase());
function front(app,host){if(T.focus!='focus'||T.paused||!S.guard.on){drift='';return}
  const h=(S.guard.web&&siteHit(host))||appHit(app);if(!h||okay[h]>now){drift='';return}
  if(drift!=h){drift=h;driftN=0}if(++driftN<3||now-guardAt<45e3||hushed())return;                     // a quick look is fine; about 9 seconds is drifting
  guardAt=now;T.slips++;const isApp=!!appHit(app);run(guardRun(h,isApp),2)}
function*guardRun(h,isApp){label='keeping you on track';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}yield*walk(P,clamp(M.x,90,W.w-90),150);chirp([700,560]);
  say(`${pick(['Psst','Hey','Um'])}${you()}, ${h}?${working?`\nWe were on: ${working}`:'\nReady to go back?'}${findTodo(T.work)?.step?`\nNext: ${findTodo(T.work).step}`:''}`,{secs:40,buttons:[['Back to work',()=>{if(isApp)post({t:'hideFront',s:h});if(seenApps.length)post({t:'reopen',apps:[seenApps[0].id]});heart()}],['5 minutes',()=>okay[h]=now+3e5],["It's for work",()=>okay[h]=Infinity]]});
  yield*play(P,'reminder',2);P.set('idle');while(bub&&T.focus=='focus')yield P.step(dt)}
// Slow breathing to settle in: 4 seconds in, 6 seconds out.
function*breathe(){label='breathing with you';if(P.on!=null){P.vy=-240;yield*drop(0);prio=3}P.set('idle');
  try{for(let i=0;i<5;i++)for(const[t,s,a,b]of[['Breathe in…',4,0,-.1],['…and out',6,-.1,0]]){say(t,{secs:s});for(let k=0;k<s;k+=dt){const q=k/s;P.bob=a+(b-a)*(.5-.5*Math.cos(q*3.1416));P.step(dt*.5);yield}}}finally{P.bob=0}
  bump('breathe');heart();if(T.focus=='focus')return;say(`Nice and calm${you()}. Ready?`,{secs:40,buttons:[['Start focusing',startFocus],['Not now']]});while(bub)yield P.step(dt)}
let quietMac=false;function macFocus(){const on=T.focus=='focus'&&!T.paused;if(on==quietMac)return;quietMac=on;const s=on?S.dndOn:S.dndOff;if(s)post({t:'shortcut',s})}
// ---- music: steps aside while the microphone is in use ----
let wantMusic=false;Music.onTrack=()=>status();
const hushSounds=()=>{if(!S.sound||S.softMute)Soft.stopPurr();syncMusic()};
const syncMusic=()=>{const go=wantMusic&&S.sound&&!S.musicMute&&!(mic&&S.quietCalls)&&P.stage!='egg';if(go)Music.play(S.music);else Music.stop();dress();status()};
function music(v){wantMusic=v;if(v&&(S.musicMute||!S.sound)){S.musicMute=false;S.sound=true;save()}syncMusic();if(v&&prio<2&&!hushed()){hush();run(vibe(5),1)}}
const NOTE=()=>`<span style="color:${pick(['#6db3d6','#ff9f43','#e58fa6','#8fc7a0'])}">${pick(['♪','♫'])}</span>`;
function*vibe(secs){label='listening to music';const a=has('listen')?'listen':'idle';P.set(a);let last=-1;try{for(let t=0;t<secs&&Music.on&&!typingNow()&&!(riding()&&!aboard&&prio<1);t+=dt){const b=Music.beat();if(b==null){P.step(dt*.4);yield;continue}
    const k=b%1;if(a=='listen'){P.f=Math.floor(b%2*4);}else{P.step(dt);P.bob=Math.max(0,.055*Math.cos(k*6.283))}
    const n=Math.floor(b);if(n!=last){last=n;if(n%2==0&&Math.random()<.6)fx(NOTE(),P.x+rnd(-.7,.5)*P.half,P.y-P.tall*.95,{dx:rnd(-18,18),dy:-38,ms:1700})}yield}}finally{P.bob=0}}
const hostOf=s=>String(s).trim().toLowerCase().replace(/^[a-z]+:\/\//,'').replace(/^www\./,'').split(/[\/?#:]/)[0];
const has=a=>!!META.anims[`${P.stage}_${a}`];
// ---- friends ----
function*visit(v){prio=2;label=`playing with ${v.name}`;
  if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}
  const side=P.x>W.w/2?-1:1;guest=new Pen({x:side>0?W.w+90:-90,y:ground(),stage:v.stage,colour:v.colour,outfit:v.outfit});const G=guest;
  try{
    P.set('idle');chirp([740,990]);const gap=(P.half+G.half)*1.12,spot=P.x+side*(gap+26*S.size);face(P,G.x);
    G.dir=-side;G.set('waddle');while(Math.abs(G.x-spot)>3){G.x+=-side*Math.min(95*S.size*dt,Math.abs(G.x-spot));G.step(dt);P.step(dt);G.y=ground();yield}
    const both=function*(a,b,n=1){const x=play(P,a,n),y=play(G,b,n);for(let p=0,q=0;!p||!q;){if(!p)p=x.next().done;if(!q)q=y.next().done;if(!p||!q)yield}};
    say(`Hi! I'm ${v.name}${v.from?`, ${v.from}'s penguin`:''}.`,{secs:4,who:G});yield*both('greet','greet');yield*both('idle','idle');
    if(v.msg){say(`“${v.msg}”`,{secs:7,who:G});yield*both('idle','reminder',2)}
    const fresh=v.id&&!S.gifts.includes(v.id);
    if(fresh){yield*both('idle','givePebble');chirp([990,1320]);G.set('idle');S.gifts=[...S.gifts,v.id].slice(-400);S.pebbles++;S.hearts++;const i=S.friends.findIndex(f=>f.name==v.name&&f.from==v.from);if(i>=0)S.friends.splice(i,1);S.friends.unshift({name:v.name,from:v.from,colour:v.colour,outfit:v.outfit,stage:v.stage});S.friends.length=Math.min(S.friends.length,30);save();nest();yield*both('receivePebble','idle')}
    P.dir=side;G.dir=-side;for(let t=0;t<.5;t+=dt){G.x-=side*26*S.size*dt*2;yield}
    P.set('huddle');G.set('huddle');for(let t=0,h=0;t<14;t+=dt){P.step(dt);G.step(dt);if((h+=dt)>.9){h=0;heart(pick([P,G]))}yield}
    say(`Bye! See you soon.`,{secs:3,who:G});yield*both('greet','greet');
    G.dir=side;G.set('waddle');while(G.x>-100&&G.x<W.w+100){G.x+=side*90*S.size*dt;G.step(dt);P.set('idle');P.step(dt);yield}
  }finally{G.cv.remove();guest=null}}
// ---- your day: calendar, bookings and mail arrive from the native side as plain data ----
let mailBase=null,evs=[],told=new Set,mailN=null,mailAt=-1e9,floesUntil=0;
const hm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),open=u=>post({t:'url',s:u});
const later=()=>evs.filter(e=>!e.all&&e.end>Date.now()&&(dayKey(e.start)<=dayKey()||e.start-Date.now()<36e5)),tomorrow=()=>evs.find(e=>!e.all&&dayKey(e.start)==dayKey(Date.now()+DAY));
const joined=new Set;
function meetings(cl){for(const e of evs){const k=e.id+e.start;if(!e.all&&e.url&&told.has(k)&&!joined.has(k)&&!told.has(k+'!')&&cl>=e.start&&cl<e.start+12e4&&cl-told[k]>9e4){told.add(k+'!');queue('m'+k,()=>meeting(e),()=>tellMeeting(e))}
  if(e.all||told.has(k)||cl<e.start-S.meetMin*6e4||cl>e.start+3e5)continue;told.add(k);told[k]=cl;queue('m'+k,()=>meeting(e),()=>tellMeeting(e))}}
function tellMeeting(e){const m=Math.round((e.start-Date.now())/6e4);if(m<-5)return false;
  say(`${e.title}\n${m>0?`starts in ${m} min`:'is starting now'}`,{secs:150,keep:true,buttons:[...(e.url?[['Join',()=>{joined.add(e.id+e.start);open(e.url);heart()}]]:[]),['Got it',()=>heart()]]});chirp([880,1175,880]);return true}
function*meeting(e){label='calling you to a meeting';if(tellMeeting(e))yield*play(P,'reminder',3)}
// ---- to-dos, bottles, expeditions ----
const todo=()=>S.todos.filter(liveTodo);let working='';
function*pickOne(not){label='fishing out a to-do';let l=todo();if(!l.length){say('Nothing on your list. Lucky you!',{secs:5});return}if(l.length>1)l=l.filter(t=>t.id!=not);const t=pick(l);
  yield*play(P,'findPebble');say(`How about this one?\n${t.t}`,{secs:60,buttons:[['Focus on it',()=>{working=t.t;startFocus()}],['Done',()=>tick(t.id)],...(todo().length>1?[['Another',()=>run(pickOne(t.id),2)]]:[])]});P.set('idle');while(bub)yield P.step(dt)}
function tick(id){const t=S.todos.find(t=>t.id==id);if(!t)return;t.done=!t.done;if(t.done&&t.trip)setTimeout(()=>tripStop(t.trip,t.stop));if(t.done){t.at=Date.now();if(!t.paid){t.paid=true;S.pebbles++;bump('done');earn(1);did('tick')}nest();chirp([880,1175,1480]);const n=todo().length;if(!n&&((S.log[dayKey()]||{}).done||0)>=3&&party('All done! The whole list!')){}else if(prio<2)run((function*(){label='celebrating';if(t.aim){const a=S.aims.find(a=>a.id==t.aim);if(a?.kind=='habit')setTimeout(()=>aimLog(a.id,1));else if(a)setTimeout(()=>panel('goals'),2500)}say(n?`Done! ${n} to go.`:'All done! The whole list!',{secs:4});yield*play(P,'done',n?1:3)})(),2)}save();status()}
const BOTTLE='<svg width="46" height="24" shape-rendering="crispEdges"><path d="M2 6h26v2h6v2h6V8h4v8h-4v-2h-6v2h-6v2H2z" fill="#a8dcc8" stroke="#1b2233" stroke-width="2"/><path d="M8 9h14v6H8z" fill="#fff8ec"/><path d="M40 8h4v8h-4z" fill="#b9814f" stroke="#1b2233" stroke-width="2"/></svg>';
function*washedUp(b){if(b.seen)return;label='rolling in a bottle';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}const r=P.x>W.w/2,home=clamp(P.x,170,W.w-170),e=document.createElement('div');e.className='fx';e.innerHTML=BOTTLE;document.body.append(e);
  try{yield*march(r?W.w+90:-90,190);yield*wait(.5);P.dir=r?-1:1;const go=march(home,90);let d=false;while(!d){d=go.next().done;e.style.transform=`translate(${P.x+P.dir*P.half*1.1-23}px,${ground()-25}px) rotate(${Math.sin(P.x/14)*9}deg)`;if(!d)yield}
    let read=false;say(`A bottle washed up${you()}!\nIt's from you, ${new Date(b.made).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}.`,{secs:3600,buttons:[['Read it',()=>{read=true;b.seen=true;b.open=Date.now();save();setTimeout(()=>panel('read'),250)}]]});chirp([660,880,990]);P.set('reminder');yield*play(P,'reminder');P.set('idle');while(bub&&!read){P.step(dt);yield}}
  finally{e.remove()}}
function*expedition(gone){label='out exploring';if(!gone){if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}hush();P.outfit={...P.outfit,back:'rucksack'};yield*march(P.x>W.w/2?W.w+110:-110,90)}else P.x=P.x>W.w/2?W.w+110:-110;
  try{P.outfit={...P.outfit,back:'rucksack'};P.on=null;while(I.idle>=5&&!gone)yield;yield*wait(1.2);label='coming home';const left=PLACES.map((_,i)=>i).filter(i=>!S.cards.some(c=>c.p==i)),p=pick(left.length?left:PLACES.map((_,i)=>i));
    S.cards.unshift({p,at:Date.now()});S.cards.length=Math.min(S.cards.length,200);S.tripAt=Date.now();save();yield*march(P.x<0?W.w*.3:W.w*.7,130);let seen=false;
    say(`I'm back${you()}!\nI brought you a postcard from ${PLACES[p][0]}.`,{secs:90,buttons:[['See it',()=>{seen=true;panel('postcard')}],['Later']]});chirp([740,990,1320]);yield*play(P,'greet',2);P.set('idle');for(let t=0;t<8&&bub;t+=dt){P.step(dt);yield}}finally{dress();if(P.x<0||P.x>W.w)P.x=clamp(P.x,60,W.w-60)}}
const canTrip=()=>P.stage!='egg'&&!hushed()&&!T.focus&&!fd&&prio<2&&Date.now()-S.tripAt>3*36e5;
// walks along the ground and may leave the screen
function*march(x,v){v*=S.size;P.set('waddle');while(Math.abs(P.x-x)>v*dt+1){face(P,x);P.x+=P.dir*v*dt;P.y=ground();P.step(dt);yield}P.x=x}
function*mailRun(n,link){label='fetching your mail';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}
  const was=P.outfit,home=P.x,r=P.x>W.w/2;yield*march(r?W.w+90:-90,190);P.outfit={...was,back:'satchel'};
  try{yield*wait(.6);yield*march(r?Math.min(home,W.w-150):Math.max(home,150),120);say(`${n} new email${n==1?'':'s'}${you()}!`,{secs:40,buttons:[['Open mail',()=>open(link)],['Later']]});chirp([740,990,1320]);
    P.set('idle');fx(ENV,P.x-14,P.y-P.tall*.8,{dy:-34,ms:1800});yield*play(P,'greet');yield*wait(3)}finally{dress()}}
const ENV='<svg width="28" height="20" shape-rendering="crispEdges"><path d="M1 1h26v18H1z" fill="#fff8ec" stroke="#1b2233" stroke-width="2"/><path d="M2 3l12 8 12-8" fill="none" stroke="#1b2233" stroke-width="2"/><path d="M12 9h4v4h-4z" fill="#ff9f43"/></svg>';
function floes(list){const box=$('floes');box.textContent='';box.hidden=!list.length;nest();const w=Math.min(210,(W.w-60)/Math.max(1,list.length)-14),gap=w+14,x0=(W.w-gap*list.length+14)/2;
  list.forEach((e,i)=>{const d=document.createElement('button');d.className='floe'+(e.start<=Date.now()?' on':'');d.style.cssText=`width:${w}px;left:${x0+i*gap}px;top:${ground()-64}px;animation-delay:${i*90}ms`;
    d.append(Object.assign(document.createElement('b'),{textContent:e.start<=Date.now()?'Now':hm(e.start)}),Object.assign(document.createElement('span'),{textContent:e.title}));
    if(e.url)d.append(Object.assign(document.createElement('i'),{textContent:'Join'}));d.onclick=()=>{if(e.url)open(e.url)};box.append(d)});return x0+w/2}
function*myDay(){label='showing your day';if(!S.cal&&!S.gcal&&!S.gsync&&!evs.length){say('Connect a calendar and I can show your day.',{secs:20,buttons:[['Connect',()=>post({t:'settings',at:'conn'})],['Later']]});yield*play(P,'thinking');return}
  const l=later().slice(0,6);if(!l.length){say('Nothing left today. Nap time?',{secs:6});yield*play(P,'done');return}
  if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}
  const x=floes(l);try{const n=l.find(e=>e.start>Date.now())||l[0];say(`${l.length} thing${l.length==1?'':'s'} left today\n${n.start>Date.now()?`Next: ${n.title} at ${hm(n.start)}.`:`${n.title} is on now.`}`,{secs:14,buttons:[['Thanks',()=>floesUntil=0]]});
    face(P,x);P.set('slide');chirp([660,880,1100],.035);prio=4;const top=ground()-58;for(let t=0;t<.25;t+=dt){P.y+=(top-P.y)*Math.min(1,dt*18);P.step(dt);yield}P.y=top;while(Math.abs(P.x-x)>6){P.x+=P.dir*Math.min(420*S.size*dt,Math.abs(P.x-x));P.step(dt);yield}yield*play(P,'wake');
    floesUntil=now+14e3;P.set('idle');while(now<floesUntil&&bub){P.step(dt);yield}floes([]);yield*drop(0)}finally{floes([])}}
function*booked(b){label='celebrating';say(`New booking: ${b.title}\n${new Date(b.start).toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'})}, ${hm(b.start)}`,{secs:30,buttons:[['Nice',()=>heart()]]});chirp([880,1175,1480]);yield*play(P,'done',2)}
// ---- feeding: finishing things earns pebbles, food bought with them makes it grow ----
const bump=(k,n=1)=>{const d=S.log[dayKey()]??={};const old=d[k]||0;d[k]=old+n;counted(k,n,old);const ks=Object.keys(S.log).sort();while(ks.length>90)delete S.log[ks.shift()]};
const earn=n=>{S.fish+=n;bump('fish',n);gain(n*10);fx(COIN(24),P.x-12,P.y-P.tall*1.05,{dy:-40,ms:1700});save()};
const did=k=>{if(!S.start[k]){S.start={...S.start,[k]:true};setTimeout(()=>earn(2),900);save()}};
function feed(k){if(P.stage=='egg')return;const food=FOODS[k]||FOODS.fish,id=FOODS[k]?k:'fish',f=foodNow(S),have=purse(S);
  if(have<food.cost)return say(have?`${food.name} costs ${coins(food.cost)}.\nWe have ${have}.`:todo().length?'No pebbles yet.\nTick off a to-do and we’ll earn some.':'No pebbles yet.\nFinish one small thing and we’ll earn some.',{secs:6});
  S.spent+=food.cost;S.fed+=food.cost;S.food=Math.min(100,f+food.fill);S.foodAt=Date.now();did('feed');bump('fed');save();if(prio<3)run(eat(id),2)}
function*eat(id='fish'){label='eating';if(bub)hush();const e=document.createElement('div');e.className='fx';e.innerHTML=foodArt(id,id=='fish'?34:30);document.body.append(e);P.set('greet');
  try{const s=P.dir,x1=P.x+s*P.half*.15,y1=P.y-P.tall*.62;for(let t=0;t<.7;t+=dt){const k=t/.7;e.style.transform=`translate(${P.x+s*110*(1-k)+(x1-P.x)*k-17}px,${y1-110*Math.sin(Math.PI*(1-k)*.5)*(1-k*.3)*(1-k)-70*k*(1-k)-10}px) rotate(${s*k*70}deg) scale(${1-k*.35})`;P.step(dt);yield}}finally{e.remove()}
  chirp([520,620,520]);yield*TASTE[id]();const left=GROWN-S.fed;
  say(P.stage=='chick'&&S.grow=='auto'&&left>0&&left<=5?`Yum! ${left} more pebbles' worth of food and I'll be all grown up.`:pick(LINES[id]),{secs:4})}
// Every food has its own way of being enjoyed.
const LINES={fish:['Yum!','Best fish ever.','More tomorrow?','You caught that for me?'],shrimp:['Crunchy!','Tiny and perfect.','Again! Again!'],squid:['So chewy.','That filled me right up.','I wrestled it. I won.'],pop:['Brrr! Brain freeze!','Cold. My favourite.','My beak is numb.'],cake:['A whole cake? For me?','Best day ever.','I’m saving the candle.']};
function*munch(s,anim,every,f){P.set(anim);for(let t=0,h=every;t<s;t+=dt){P.step(dt);if((h+=dt)>every){h=0;f()}yield}}
const TASTE={
  *fish(){yield*munch(1.5,'petted',.4,()=>heart())},
  *shrimp(){try{yield*munch(1.6,'done',.5,()=>{chirp([900,1200],.03);Show.puff(P.x,ground()-4,6,90);heart()})}finally{P.y=ground()}},
  *squid(){Soft.play('brush',{x:P.x});yield*munch(2,'petted',.3,()=>Show.ring(P.x,P.y-P.tall*.45,70*S.size,'#d9a3e0',.5))},
  *pop(){yield*munch(.8,'petted',.4,()=>heart());chirp([1500,1300,1100,900],.03);yield*munch(1.5,'error',.12,()=>Show.puff(P.x+rnd(-30,30),P.y-P.tall*.9,3,70))},
  *cake(){Show.confetti(P.x,P.y-P.tall*.7,70);Show.ring(P.x,P.y-P.tall*.4,200*S.size,'#ffd35c');chirp([784,988,1175,1568],.06);yield*munch(2.4,'done',.25,()=>heart())}};
// ---- the day plan: made on request, then the penguin calls each block when its time comes ----
function scheduleDay(o){
  const clock=v=>{const[h,m]=String(v||'').split(':').map(Number);return v&&h>=0&&m>=0?new Date().setHours(h,m,0,0):0};
  if(o.do=='add'){const t=clean(o.s,200),m=clamp(+o.m||25,5,180);if(!t)return;const n={id:uid(),t,done:false,est:m},at=clock(o.at);if(at)n.at=at;S.todos.push(n);did('todo');heart();if(!daySched(S)&&!at){save();status();return}o={do:'push',id:n.id,m,at}}
  let l=daySched(S)||[];const cl=Date.now(),end=Math.max(new Date().setHours(S.dayEnd||18,0,0,0),cl+36e5);
  if(o.do=='clear'){S.sched=null;save();return}
  if(o.do=='make')l=dayList(S,busy);
  else if(o.do=='push')l=[...l,{id:o.id,m:o.m,...(o.at?{at:o.at}:{})}];
  else{const i=l.findIndex(b=>b.k==o.k);if(i<0)return;
    if(o.do=='drop')l.splice(i,1);
    if(o.do=='len')l[i]={...l[i],m:clamp(+o.m||25,5,180)};
    const todo=S.todos.find(t=>t.id==l[i].id),pin=at=>{l[i]={...l[i],at};if(!at)delete l[i].at;if(todo){todo.at=at;if(!at)delete todo.at}};
    if(o.do=='len'&&l[i].at&&todo)todo.est=l[i].m;
    if(o.do=='at')pin(clock(o.at));
    if(o.do=='up'||o.do=='down'){const d=o.do=='up'?-1:1;
      if(l[i].at)pin(l[i].at+d*9e5);else{let j=i+d;while(l[j]?.at)j+=d;if(l[j])[l[i],l[j]]=[l[j],l[i]]}}}
  const over=l.filter(b=>blockDone(S,b)&&b.from<cl),open=l.filter(b=>!over.includes(b));
  S.sched={day:dayKey(),blocks:[...over,...layDay(open,evs,cl,end).map(b=>({...b,t:b.id?S.todos.find(t=>t.id==b.id)?.t:b.t,k:b.k||uid(),told:false}))]};save()}
function schedTick(cl){const b=(daySched(S)||[]).find(b=>!b.told&&!blockDone(S,b)&&cl>=b.from&&cl<b.from+6e5);if(!b||T.focus||hushed()||P.stage=='egg')return;b.told=true;save();
  queue('run-sched'+b.k,function*(){label='reminding you';const name=blockName(S,b);let ans=false;const on=f=>()=>{ans=true;f()};
    say(`Time for this${you()}:\n${name}\n${b.m} minutes, until ${hm(b.to)}.`,{secs:120,buttons:[['Start',on(()=>{working=b.id?S.todos.find(t=>t.id==b.id)?.t||'':b.t;T.work=b.id||'';startFocus(b.m)})],['In 10 min',on(()=>{b.from+=6e5;b.to+=6e5;b.told=false;save()})],['Skip',on(()=>{b.done=true;save()})]]});
    chirp([660,880]);P.set('reminder');while(bub&&!ans&&!urgent()){P.step(dt);yield}})}
// ---- daily check-ins ----
const list=n=>`${n} to-do${n==1?'':'s'}`,mins=m=>m<60?`${m} min`:`${m/60|0} h${m%60?` ${m%60} min`:''}`;
function*hello(){label='saying good morning';const n=todo().length,e=later().find(e=>e.start>Date.now()),h=new Date().getHours();
  say(`${h<12?'Good morning':h<18?'Good afternoon':'Good evening'}${you()}!\n${[nextUp()&&S.first==nextUp().id?`You wanted to start with “${nextUp().t}”.`:n?`${list(n)} on your list.`:'Your list is clear.',e?`Next: ${e.title} at ${hm(e.start)}.`:''].filter(Boolean).join(' ')}`,{secs:90,buttons:nextUp()?[['Start with me',()=>getGoing()],['See my day',()=>panel('home')],['Later']]:[['See my day',()=>panel('home')],['Thanks']]});chirp([660,880,1100]);yield*play(P,'greet',2)}
let goodbye=function*(){label='wrapping up the day';const d=S.log[dayKey()]||{},n=todo().length;say(`Nice work today${you()}!\n${[d.done&&`${d.done} done`,d.focus&&`${mins(d.focus)} focused`,d.fish&&`${coins(d.fish)} earned`].filter(Boolean).join(', ')}.${n?` ${list(n)} can wait until tomorrow.`:''}${(e=>e?`\nTomorrow starts with ${e.title} at ${hm(e.start)}.`:'')(tomorrow())}`,{secs:90,buttons:[['See progress',()=>panel('progress')],['Good night']]});chirp([880,740,660]);yield*play(P,'done',2)};
function*hungry(){label='hoping for a snack';say(purse(S)?`Snack time${you()}?\nMy tummy is rumbling.`:"I'm hungry!\nFinish one small thing and we'll earn a pebble.",{secs:60,buttons:[purse(S)?['Feed me',()=>feed()]:todo().length?['Pick a to-do',()=>run(pickOne(),2)]:['Add a to-do',()=>panel('home')],['Later']]});yield*play(P,'reminder',2)}
let lastSoft=-6e5;const soft=(k,g)=>{lastSoft=now;queue(k,g)};
function*ask2(l,a,text,buttons,times=2){label=l;say(text,{secs:75,buttons});chirp([660,880]);yield*play(P,a,times);P.set('idle');while(bub&&!urgent()){P.step(dt);yield}}
function welcome(s){if(!S.follow||S.stage=='egg'||prio>1||hushed()||Date.now()-S.backAt<72e5||S.helloDay!=dayKey())return;S.backAt=Date.now();save();const e=later().find(e=>e.start>Date.now()&&e.start-Date.now()<36e5);
  soft('back',function*(){label='running to you';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}yield*walk(P,clamp(M.x,90,W.w-90),190,'chase');for(let i=0;i<3;i++)heart();yield*ask2('happy to see you','petted',`${pick(["You're back! I missed you","There you are! I kept your seat warm","Welcome back"])}${you()}!${e?`\n${e.title} is in ${Math.max(1,Math.round((e.start-Date.now())/6e4))} min.`:freshMark()?`\n${markText()}`:''}`,!e&&freshMark()?[['Take me back',()=>setTimeout(takeBack)],['Not now']]:[['Missed you too',()=>heart()]])})}
// after a meeting: anything to remember? in a free gap: shall we do something?
function follow(cl){if(!S.follow||!S.named||hushed()||T.focus||bub||pending.length||prio>1||I.idle>30)return;
  for(const e of evs){const k=e.id+e.start+'end';if(!e.all&&(e.url||e.people)&&!told.has(k)&&e.end<=cl&&cl-e.end<24e4&&e.end-e.start>=6e5&&e.end-e.start<144e5){told.add(k);if(soon(5))continue;
    return soft('after',()=>ask2('asking about your meeting','thinking',`${e.title} is done. Anything to remember from it?`,[['Write it down',()=>panel('home')],['All good',()=>heart()]]))}}
  if(now-lastSoft<6e5)return;const h=new Date().getHours(),t=dayKey();
  for(const d of[7,30,100,200,365,730])if(S.hatchedAt&&S.mile<d&&cl-S.hatchedAt>=d*DAY&&cl-S.hatchedAt<(d+7)*DAY){S.mile=d;save();return soft('mile',function*(){label='celebrating';earn(5);say(`${d} days together${you()}!\nI saved us 5 pebbles to celebrate.`,{secs:60,buttons:[['Best penguin ever',()=>{for(let i=0;i<5;i++)heart()}]]});chirp([660,880,1100,1320]);yield*play(P,'done',3)})}
  const night=dayKey(cl-5*36e5);if((h>=23||h<4)&&S.lateDay!=night){S.lateDay=night;save();return soft('late',()=>ask2('getting sleepy','fallAsleep',`It's getting late${you()}. Shall we call it a day?`,[['Good night',()=>run((function*(){label='asleep';for(let t=0;t<600&&!pending.length;t+=dt){P.set('sleep');P.step(dt);yield}})(),2)],['A bit longer']],1))}
  if(S.ideaDay!=t){S.ideaDay=t;S.ideas=0}const n=later().find(e=>e.start>cl),g=n?(n.start-cl)/6e4:0,l=todo();
  if(S.ideas<2&&l.length&&g>=S.focusMin+S.meetMin+5&&g<240&&!later().some(e=>e.start<=cl)&&!told.has('gap'+n.start)){told.add('gap'+n.start);S.ideas++;save();const x=l[0];
    return soft('idea',()=>ask2('spotting some free time','findPebble',`You're free until ${hm(n.start)}. Shall we do this?\n${x.t}`,[["Let's go",()=>{working=x.t;startFocus()}],...(l.length>1?[['Another one',()=>run(pickOne(x.id),2)]]:[]),['Not now']]))}}
function checkIns(){if(!S.named||hushed()||T.focus||bub||pending.length||prio>1||I.idle>20)return;const t=dayKey(),h=new Date().getHours();
  if(S.briefs&&S.helloDay!=t&&h>=5){const first=dayKey(S.hatchedAt)==t;S.helloDay=t;save();if(!first)return queue('hello',hello)}
  if(foodNow(S)<18&&S.hungryDay!=t&&h>=9){S.hungryDay=t;save();queue('hungry',hungry)}}
// ---- what to do when nothing else is going on ----
const aiBusy=()=>ai2||S.ai&&ai=='thinking'&&now-aiAt<9e5;
// Work mode: it sits in the corner and stays still. Only reminders, timers and meetings get its attention.
let toDesk=true;const essential=k=>/^(focus|timer|rest|resting|stretch|water|decide|with|late|wind)/.test(k)||/^(m(?!ail)|r(?!escue)|run)/.test(k);
function*atDesk(){label='sitting quietly';if(P.on!=null){P.vy=0;yield*drop(0);prio=0;label='sitting quietly'}
  if(toDesk){const x=W.w-P.half*1.15;yield*walk(P,x,200);P.dir=-1;toDesk=false}
  while(S.work&&!S.quiet){if(I.idle>=150&&!bub){yield*snooze(()=>I.idle<5||pending.some(p=>essential(p.k))||!S.work);continue}
    if(typingNow()){yield*typeAlong();continue}
    P.set(Music.on?'listen':'idle');for(let t=0,e=rnd(4,8);t<e&&S.work&&!typingNow();t+=dt){P.step(dt);yield}if(!Music.on&&!typingNow()){yield*play(P,'blink');P.set('idle')}}}
function workMode(){S.work=!S.work;save();status();hush();if(S.work){for(const t of[...TOYS])if(!t.man)t.gone();toDesk=true}finish();Show.snow(S.snow&&!S.work?snowRate():0);
  if(P.stage!='egg')say(S.work?'Work mode.\nI’ll sit quietly over here.':'Work mode off. Let’s play!',{secs:3})}
function*ambient(){
  for(;;){label='';
    if(P.on==null&&P.x>W.w-P.half*.6)P.x=W.w-P.half*.6;
    if(isClosed(S)&&!T.focus&&!bub){label='asleep';yield*snooze(()=>!isClosed(S)||T.focus||Music.on||pending.length);continue}
    if(riding()&&!aboard)yield*board();
    if(typingNow()){yield*typeAlong();continue}
    if(Music.on){yield*vibe(rnd(26,44));if(Music.on&&!Music.only&&!riding()||Music.on&&T.focus=='focus'&&Math.random()<.5)yield*grooves();continue}      // music: the headphones pose, with a little something now and then
    if(T.focus=='focus'){label='focusing with you';yield*company(()=>T.focus!='focus'||Music.on||riding()&&!aboard||typingNow());continue}
    if(aiBusy()){label='thinking';yield*loop(P,'thinking',2,()=>!aiBusy());continue}
    if(I.idle>=150&&!bub){label='asleep';yield*snooze(()=>I.idle<5||pending.length||aiBusy());continue}
    if(onDuty()&&!bub&&P.on==null&&Math.random()<.75){label='working beside you';yield*company(()=>!onDuty()||Music.on||T.focus||pending.length||bub||typingNow());if(!bub)continue}
    P.set('idle');const t=rnd(2.5,7)/S.lively;for(let a=0,b=rnd(1.5,3.5);a<t&&!typingNow();a+=dt){if(a>b){b+=rnd(1.5,4);yield*play(P,'blink');P.set('idle')}P.step(dt);yield}
    if(now-lastKey<6e3||I.idle>60||Math.random()>.75*S.lively)continue;    // stay put while you're busy
    const s=support(P);if(!s)return;const r=onDuty()?pick([.3,.4,.95]):Math.random();      // work hours: a little walk or a look around, nothing more
    if(S.silly!==false&&P.on==null&&!hushed()&&!bub&&!pending.length&&now>gagAt){const first=!gagAt;gagAt=now+(onDuty()?rnd(14,22):rnd(4,8))*6e4;if(!first){yield*gag();continue}gagAt=now+9e4}
    if(r<.1&&P.on==null&&!hushed()){if(S.surprises!==false&&Math.random()<.14)yield*nap();else yield*pastime();continue}
    if(r<.2&&P.on==null&&decorOut().length){yield*enjoy(pick(decorOut()));continue}
    if(r<.46){label='waddling';yield*walk(P,clamp(P.x+rnd(-320,320),s.a+24,s.b-24))}
    else if(r<.62)yield*slide();
    else if(r<.84&&P.on==null){const c=wins.map(w=>{for(let i=0;i<8;i++){const x=rnd(w[1]+40,w[1]+w[3]-40);if(x>50&&x<W.w-50&&usable(w)&&topAt(w,x))return[w,x]}}).filter(Boolean);
      if(c.length){const[w,x]=pick(c);label='going up';yield*walk(P,clamp(x+rnd(-90,90),60,W.w-60),80);yield*flapTo(w,x)}}
    else if(r<.84){P.vy=-260;yield*drop(P.dir*90)}
    else if(r<.9&&S.foundDay!=new Date().toDateString()){S.foundDay=new Date().toDateString();save();yield*getPebble('Ooh, shiny!');prio=0}
    else{label='looking around';yield*play(P,'peek')}
  }}
// Quiet company while you work: mostly just sitting with you, now and then something small. A book only comes out once in a while.
let didLast='';
function*company(stop){const focus=T.focus=='focus',can=[['sit',5],['huddle',focus&&has('huddle')?1:0],['thinking',2],['peek',1],['drink',1],['stretch',1],['read',1]].filter(([k,n])=>n&&k!=didLast);
  let r=Math.random()*can.reduce((a,c)=>a+c[1],0);const k=didLast=(can.find(c=>(r-=c[1])<0)||can[0])[0];
  if(k=='read')return yield*loop(P,'focus',rnd(12,20),stop);
  if(k=='huddle')return yield*loop(P,'huddle',rnd(12,24),stop);
  if(k=='thinking')return yield*loop(P,'thinking',rnd(4,7),stop);
  if(k!='sit')return yield*loop(P,k,8/(FPS[k]||6),stop);
  P.set('idle');for(let t=0,b=rnd(2,5),n=rnd(14,26);t<n&&!stop();t+=dt){if(t>b){b+=rnd(2.5,6);yield*play(P,'blink');P.set('idle')}P.step(dt);yield}}
function*edgePeek(){label='keeping out of the way';const r=P.x>=W.w/2;P.on=null;P.vy=0;
  if(P.stage!='egg'){P.set('waddle');const x=r?W.w+P.half*.2:-P.half*.2;if(!full&&P.y<ground()-2)yield*drop(0),prio=1;P.y=ground();if(!full)while(Math.abs(P.x-x)>3){face(P,x);P.x+=P.dir*130*S.size*dt;P.step(dt);yield;P.y=ground()}P.x=x;P.dir=r?-1:1}
  while(hushed()&&!S.quiet){P.y=ground();P.set('peek');P.hold=true;P.f=2;yield*wait(rnd(5,10));P.hold=false;P.f=2;P.ft=0;while(P.f<6){P.step(dt);yield}}
  P.hold=false;if(P.stage!='egg')yield*walk(P,r?W.w-P.half*1.4:P.half*1.4)}
// ---- egg ----
const NEED=60;let wob=0;
function crack(n){if(P.stage!='egg'||cur)return;S.hatch+=n;wob=.5;save();if(S.hatch>=NEED)run(hatching(),5,'hatching')}
function*hatching(){hush();Show.sky(1);P.anim='hatch';for(let f=4;f<8;f++){P.f=f;chirp(f==5?[520,1040]:[700+f*60],.06);if(f==5)puff();for(let t=0,e=f==7?1.3:.65;t<e;t+=dt){P.big=Math.min(2.1,P.big+dt*.55);yield}}
  S.stage=P.stage='chick';S.hatchedAt=Date.now();save();status();Show.sky(1);Show.snow(150);Show.burst(P.x,P.y-P.tall*.5);chirp([523,784,1047,1568],.07);for(let i=0;i<6;i++)heart();try{P.set('done');for(let t=0;t<3.4;t+=dt){if(t>1.8)P.big=Math.max(1,P.big-dt*.8);P.step(dt);yield}}finally{setTimeout(()=>{Show.sky(0);Show.snow(S.snow?snowRate():0)},4500)}askName();yield*play(P,'greet',2)}
const askName=()=>say(`Hi${you()}! What will you call me?`,{secs:90,buttons:[['Name me',()=>panel('name')],['Later']]});
const panel=mode=>post({t:'panel',mode,x:P.x,y:P.y-P.tall-14});
function*grow(to){prio=3;label='growing up';P.set('growUp');P.f=0;while(!strip('growUp',colourOf(P.colour)))yield;chirp([660,880,1100,1320]);yield*play(P,'growUp');P.stage=S.stage=to;save();P.set('idle');for(let i=0;i<5;i++)heart();say(`Look${you()}, I'm all grown up!`,{secs:6});yield*play(P,'done',2)}
function checkStage(){if(P.stage=='egg'||label=='growing up')return;const want=S.grow=='auto'?(Date.now()-S.hatchedAt>=14*DAY||S.fed>=GROWN?'adult':'chick'):S.grow;
  if(want!=P.stage){if(want=='adult')run(grow('adult'),3);else{P.stage=S.stage=want;P.key='';save();finish()}}}
// ---- reactions to you ----
let lastKey=-1e9,rub=0,rubAt=0,ci=null;
let fd=false;const near=()=>Math.hypot(M.x-P.x,M.y-(P.y-P.tall*.5))<P.tall*.85+20;
function*holdStill(){label='ready to catch';P.set('idle');const a=P.on;while(fd){face(P,M.x);if(near()&&!bub)say('Drop it in!',{secs:60});else if(!near()&&bub)hush();P.step(dt);yield}hush()}
function*caught(n){label='packing the bag';bump('bag',n);did('bag');chirp([740,990]);say(n>1?`Got all ${n}! Safe with me.`:'Got it! Safe with me.',{secs:5,buttons:[['Open bag',()=>panel('bag')]]});yield*play(P,'receivePebble')}
function*petted(){label='enjoying that';if(!((S.log[dayKey()]||{}).pet))bump('pet');P.set('petted');let h=0;chirp([620,700],.03);while(now-rubAt<700){P.step(dt);if((h+=dt)>.45){h=0;heart()}yield}}
const uid=()=>crypto.randomUUID().slice(0,8);
const N={
  screen(o){const moved=W.w!=o.w||W.ground!=o.ground;Object.assign(W,o);if(P&&moved){P.x=clamp(P.x,40,W.w-40);if(P.on==null&&!drag&&label!='falling')P.y=ground();nest()}},
  wins(a,f){const old=wins.find(w=>w[0]==P.on);wins=a;const was=full;full=f&&now>peekUntil;if(was!=full)nest();
    if(old&&P.on!=null&&prio<4&&!drag){const w=wins.find(w=>w[0]==P.on);if(w){P.x+=w[1]-old[1];P.y=w[2];if(!usable(w)||!topAt(w,clamp(P.x,w[1]+15,w[1]+w[3]-15)))run(fallNow(),4)}else run(fallNow(),4)}},
  mic(v){const c=mic!=v;mic=v;if(c&&wantMusic)syncMusic()},
  bag(n){bagN=n;if(P&&label!='fetching your mail')dress()},
  dragging(v){fd=v;if(v&&P.stage!='egg'&&!hushed()&&prio<2)run(holdStill(),2)},
  caught(n){fd=false;if(n<0)return hover();if(n&&P.stage!='egg')run(caught(n),2);else{hush();say("I couldn't carry that one.",{secs:4})}hover()},
  events(a){evs=a;status()},
  booking(b){queue('b'+b.id,()=>booked(b))},
  front:(...a)=>front(...a),
  mail(n,link){if(mailBase==null||n<mailBase)mailBase=n;mailN=n;status();if(n>mailBase&&P.stage!='egg'&&T.focus!='focus'&&now-mailAt>3e5){const k=n-mailBase;mailAt=now;mailBase=n;queue('mail',()=>mailRun(k,link))}},
  mailOff(){mailN=mailBase=null;status()},
  tick(x,y,k,c,s,idle){const d=Math.hypot(x-M.x,y-M.y);M.x=x;M.y=y;I.idle=idle;
    if(ci){const dk=clamp(k-ci[0],0,20);if(dk){keyRun=now-lastKey>1500?dk:keyRun+dk;taps=Math.min(taps+dk,2);lastKey=now;crack(dk)}
      const hx=Math.abs(x-P.x)<P.half,hy=y<P.y-P.tall*.3&&y>P.y-P.tall*1.05;
      if(hx&&hy&&!drag&&P.stage!='egg'&&d>1&&d<90){rub=Math.min(200,rub+d);if(rub>110){rubAt=now;if(!S.work&&label!='enjoying that'&&prio<2)run(petted(),1)}}else if(!hx||!hy)rub=0;else rub*=.97}
    ci=[k];hover()},
  ai(w){if(!S.ai||P.stage=='egg')return;ai=w;aiAt=now;if(w=='done')queue('ai',()=>(function*(){label='celebrating';if(!hushed()){say('Your AI is done!',{secs:5});chirp([880,1175,1480])}yield*play(P,'done',2)})());
    if(w=='error')queue('ai',()=>(function*(){label='confused';say('Hmm, something went wrong.',{secs:6});chirp([400,320]);yield*play(P,'error',2)})());
    if(w=='attention')queue('ai',()=>(function*(){label='reminding you';say('Your AI needs you!',{secs:12});chirp();yield*play(P,'reminder',2)})());
    if(w=='thinking'&&prio<1)finish()},
  cmd(o){const c=o.c;
    if(c=='show')return P.stage=='egg'?0:run(grand(),5);
    if(c=='snowAmount'){S.snowAmount=clamp(+o.v||1,.2,2.5);S.snow=true;Show.snow(snowRate());Show.gust(320*S.snowAmount);save();return}
    if(c=='snow'){S.snow=!S.snow;Show.snow(S.snow?snowRate():0);if(S.snow)Show.gust(320*S.snowAmount);if(prio<2&&!hushed()&&P.stage!='egg')say(S.snow?'Snow!':'Okay, no more snow.',{secs:2.5});save();return}
    if(c=='showme')return showMe();
    if(c=='openGift')return openGift();
    if(c=='rewards'||c=='mail'){if(P.stage=='egg')return;hush();return panel(c)}
    if(c=='buy')return buy(o.id);
    if(c=='pause')return pauseTimer();
    if(c=='breathe')return run(breathe(),3);
    if(c=='guard'){const g={...S.guard},L=v=>[...new Set(v.map(x=>clean(x,60)).filter(Boolean))].slice(0,40);for(const k of['on','web'])if(k in o.p)g[k]=!!o.p[k];if(o.p.apps)g.apps=L(o.p.apps);if(o.p.sites)g.sites=L(o.p.sites.map(hostOf));S.guard=g;save();status();return}
    if(c=='mute'){if(o.k=='all')S.sound=!S.sound;else{const k={dings:'dings',soft:'softMute',music:'musicMute'}[o.k];if(!k)return;S[k]=!S[k]}hushSounds();save();return}
    if(c=='music')return music(o.v??!wantMusic);
    if(c=='track')return Music.skip();
    if(c=='mix'){const m={...S.music};for(const k of['vol',...AMB.map(a=>a[0])])if(k in o.p)m[k]=clamp(+o.p[k]||0,0,1);if(KINDS.some(k=>k[0]==o.p.kind))m.kind=o.p.kind;if('auto'in o.p)m.auto=!!o.p.auto;S.music=m;if(Music.on){Music.set(m);dress()}save();status();return}
    if(c=='skipBreak'){if(T.focus=='break'){T.paused=false;if(T.rest)stopFocus();else{T.focus='';startFocus()}}return}
    if(c=='focusOn'){const t=S.todos.find(t=>t.id==o.id);working=t?t.t:'';return startFocus(o.m)}
    if(c=='patch'){for(const k of Object.keys(o.p))if(k in DEF)S[k]=o.p[k];S.name=clean(S.name,20)||'Pip';S.you=clean(S.you,20);S.note=clean(S.note,80);S.colour=cleanColour(S.colour);S.outfit=cleanOutfit(S.outfit);S.size=clamp(+S.size||1,.6,1.8);S.snowAmount=clamp(+S.snowAmount||1,.2,2.5);if(['sound','musicMute','softMute','soft'].some(k=>k in o.p))hushSounds();if('snowAmount' in o.p||'snow' in o.p)Show.snow(S.snow?snowRate():0);
      for(const[k,a,b,z]of[['meetMin',1,60,5],['focusMin',1,180,25],['breakMin',1,60,5],['rounds',2,10,4],['dayStart',0,22,9],['dayEnd',1,24,18],['rescueMin',5,120,20],['focusGoal',0,720,120],['longMin',1,90,15],['stretchMin',0,480,45],['checkMin',0,480,45],['waterMin',0,480,90],['restMin',0,480,90],['restLen',1,60,5],['waterGoal',1,20,8],['careFrom',0,23,7],['careTo',1,24,23]])S[k]=clamp(Math.round(+S[k]),a,b),isNaN(S[k])&&(S[k]=z);
      P.colour=S.colour;dress();for(const k in CARE)if(CARE[k]in o.p)due(k);if('grow'in o.p)checkStage();nest();save();status();return}
    if(c=='named'){S.name=clean(o.name,20)||S.name;S.named=true;save();status();hush();say(`${S.name}! I love it.`,{secs:5});if(!S.toured){S.toured=true;save();setTimeout(()=>{hush();panel('home')},3200)}chirp([880,1175,1480]);if(prio<2)run((function*(){for(let i=0;i<4;i++)heart();yield*play(P,'done',2)})(),2);return}
    if(c=='ask'||c=='name'){if(P.stage=='egg')return say('Hatch me first!',{secs:3});hush();return panel(c=='ask'?'home':c)}
    if(c=='thinking'){ai2=o.v;if(o.v&&prio<1)finish();return}
    if(c=='todo'){const t=clean(o.s,200);if(t){S.todos.push({id:uid(),t,done:false});did('todo');save();status();heart()}return}
    if(c=='tick')return tick(o.id);
    if(c=='untodo'){S.todos=S.todos.filter(t=>t.id!=o.id);save();status();return}
    if(c=='at'){const t=clean(o.s,200);if(t&&o.at>0){S.reminders.push({at:o.at,text:t,once:true});did('todo');save();heart()}return}
    if(c=='unat'){S.reminders=S.reminders.filter(r=>!(r.text==o.s&&(r.at||0)==(o.at||0)&&(r.time||'')==(o.time||'')));save();return}
    if(c=='repeat'){const r=o.r,t=clean(r.text,200);if(t){S.reminders=[...S.reminders,r.every?{every:clamp(+r.every||60,5,1440),at:Date.now()+clamp(+r.every||60,5,1440)*6e4,text:t}:{time:String(r.time).slice(0,5),text:t,...(Array.isArray(r.days)?{days:r.days}:{}),...(new Date().toTimeString().slice(0,5)>=r.time?{day:new Date().toDateString()}:{})}];did('todo');save();heart()}return}
    if(c=='care'&&P.stage!='egg'){if(o.k=='rest')return startRest();if(o.k in CARE){if(/stand|drinking/.test(label))hush();careDone(o.k)}return}
    if(c=='bottle'&&o.s){const t=String(o.s).slice(0,2000).trim();if(t&&o.at>0){S.bottles.push({id:uid(),s:t,made:Date.now(),at:o.at});save();say('Off it goes! I will watch the shore for it.',{secs:6});fx(BOTTLE,P.x+20,P.y-40,{dx:160,dy:26,ms:2400})}return}
    if(c=='bottle'||c=='cards'){if(P.stage=='egg')return;hush();return panel(c=='cards'?'postcard':c)}
    if(c=='bag'){hush();return panel('bag')}
    if(c=='feed')return feed(o.k);
    if(c=='break'){const t=S.todos.find(t=>t.id==o.id);if(t){t.sub=breakDown(t.t).map(s=>({t:s,done:false}));save();status();heart()}return}
    if(c=='subTick'){const t=S.todos.find(t=>t.id==o.id),s=t?.sub?.[o.i];if(!s)return;s.done=!s.done;if(s.done){heart();chirp([880,1175],.03)}save();status();if(s.done&&!t.done&&!nextStep(t))tick(t.id);return}
    if(c=='subEdit'){const t=S.todos.find(t=>t.id==o.id);if(!t)return;const v=clean(o.s,120);t.sub||=[];if(o.i==null){if(v&&t.sub.length<12)t.sub.push({t:v,done:false})}else if(v)t.sub[o.i].t=v;else t.sub.splice(o.i,1);save();status();return}
    if(c=='sched'){scheduleDay(o);return}
    if(c=='tour'){if(P.stage=='egg')return;if(o.v===undefined){S.tour={i:0};save();status();say('Let’s go! Do each step and I’ll cheer you on.',{secs:5});heart();if(!o.card)panel('today');return}
      S.tour=o.v;save();status();if(o.cheer){heart();chirp([660,880,1320],.05);Show.confetti(P.x,P.y-P.tall*.6,24)}if(o.line)say(o.line,{secs:6});return}
    if(c=='seen'){if(!S.start.seen){S.start={...S.start,seen:true};save()}return}
    if(c=='pick')return run(pickOne(),2);
    if(c=='day')return run(myDay(),2);
    if(c=='work')return workMode();
    if(c=='quiet'){S.quiet=!S.quiet;save();status();return}
    if(c=='friend'||c=='open'){const v=c=='open'?readCode(o.code):o.v;if(P.stage=='egg')return say('Hatch me first!',{secs:3});if(!v)return say("I couldn't find a gift there. Copy your friend's whole message first.",{secs:6});if(!guest)queue('visit',()=>visit(v));return}
    if(c=='gift'){post({t:'copy',s:`${S.name} has a pebble for you! Copy this whole message, then choose "Open a gift" in your penguin app:\n${makeCode(S,o.m)}`});return say('Gift copied! Paste it to a friend.',{secs:5})}
    if(P.stage=='egg')return;
    if(c=='focus')T.focus?stopFocus():startFocus();
    if(c=='toy')return toyCmd(o.k);if(c=='timer')return setTimer(o.m);if(c=='decide'){const g=()=>decide((o.l||[]).map(x=>clean(x,60)).filter(Boolean).slice(0,20));if(!run(g(),2))queue('decide',g);return}
    if(c=='stow'){S.stowed=(S.stowed||[]).includes(o.id)?S.stowed.filter(x=>x!=o.id):[...(S.stowed||[]),o.id];S.home=true;save();nest();return}
    if(c=='slide')run((function*(){prio=2;yield*slide(true)})(),2);
    if(c=='come')run((function*(){label='coming over';if(P.on!=null){P.vy=-240;yield*drop(0);prio=1}yield*walk(P,clamp(M.x,60,W.w-60),190,'chase');yield*play(P,'greet')})(),2);
    if(c=='rest')startRest();if(c=='stretch')run(stretch(),2);if(c=='water')run(water(),2)}
};
function*fallNow(){yield*drop(0)}
// ---- mouse: pick up, throw, click, menu ----
let drag=null,hitNow=false,nd=null;
const toyAt=()=>typeof overToy=='function'&&(!!td||overToy(M.x,M.y));
function hover(){if(!P)return;const b=bub&&$('bub').getBoundingClientRect(),inR=q=>q&&M.x>=q.left-3&&M.x<=q.right+3&&M.y>=q.top-3&&M.y<=q.bottom+3;
  const h=!!(calling||drag||nd||fd&&near()||inR(b)||!$('floes').hidden&&[...$('floes').children].some(e=>inR(e.getBoundingClientRect()))||!giftEl.hidden&&inR(giftEl.getBoundingClientRect())||toyAt()||gameHit()||P.hit(M.x,M.y)||kidAt(M.x,M.y)||homeAt(M.x,M.y));if(inR(b)&&bub.mini<1/0){bub.mini=now+6e3;if(bub.small){bub.small=false;sized()}}if(h!=hitNow){hitNow=h;post({t:'hit',v:h})}}
addEventListener('contextmenu',e=>{e.preventDefault();post({t:'menu'})});
addEventListener('mousedown',e=>{if(e.button||e.target.closest?.('#bub,#floes,#call'))return;{const t=overToy(e.clientX,e.clientY);if(t)return grabToy(t,e)}if(e.target.closest?.('#gift'))return openGift();if(gameDown(e.clientX,e.clientY))return;if(kidDown(e.clientX,e.clientY))return;{const h=!P.hit(e.clientX,e.clientY)&&homeAt(e.clientX,e.clientY);if(h){delete falling[h.key];nd={...h,x:e.clientX-h.at,y:e.clientY+(lift[h.key]||0)};return}}
  drag={x:e.clientX,y:e.clientY,on:false,tr:[]}});
addEventListener('mousemove',e=>{if(nd){const v=(e.clientX-nd.x)/W.w;lift[nd.key]=clamp(nd.y-e.clientY,0,W.h*.7);if(!lift[nd.key])Soft.play('crunch',{x:e.clientX,gap:170,v:.5});if(nd.d)S.decor[nd.d]=clamp(v,0,1);else S[nd.k]=v;nest();return}if(!drag)return;M.x=e.clientX;M.y=e.clientY;
  if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5&&prio<5&&!guest){drag.on=true;if(P.stage!='egg'){hush();run((function*(){label='being carried';for(;;){P.step(dt);yield}})(),5);P.on=null;P.set('pickedUp');P.big=1;chirp([700,930],.04)}}
  if(drag.on){drag.tr.push([performance.now(),e.clientX,e.clientY]);while(drag.tr.length>2&&drag.tr[0][0]<performance.now()-110)drag.tr.shift();P.x=clamp(e.clientX,20,W.w-20);P.y=P.stage=='egg'?clamp(e.clientY+30,60,ground()):clamp(e.clientY,W.top,ground()-40)}});
addEventListener('mouseup',e=>{if(nd){if(lift[nd.key])falling[nd.key]={v:0,x:()=>e.clientX};nd=null;save();hover();return}if(!drag)return;const d=drag;drag=null;
  if(d.on){const a=d.tr[0],b=d.tr.at(-1),t=Math.max(.03,(b[0]-a[0])/1e3),fresh=performance.now()-b[0]<90;
    if(P.stage=='egg'){P.y=ground();return}
    P.y=Math.min(ground(),P.y+(P.stage=='adult'?137:107)*S.size);prio=-1;P.vy=fresh?clamp((b[2]-a[2])/t,-1300,900):0;const vx=fresh?clamp((b[1]-a[1])/t,-1200,1200):0;if(vx)P.dir=vx>0?1:-1;const vy=P.vy;run((function*(){P.vy=vy;yield*drop(vx)})(),4)}
  else if(P.stage=='egg')crack(6);else if(prio<3&&!hushed()){chirp();hush();panel('home');if(prio<2)run((function*(){label='saying hi';yield*play(P,pick(['greet','done']))})(),1)}
  hover()});
// ---- frame loop ----
function status(){macFocus();const age=S.hatchedAt?Math.floor((Date.now()-S.hatchedAt)/DAY)+1:0;post({t:'status',x:P.x,egg:S.stage=='egg',focus:T.focus,end:T.focus=='focus'||T.focus=='break'?Date.now()+T.end-now:0,paused:T.paused,left:T.left,pom:T.pom,long:T.long,flow:T.flow,total:T.focus=='focus'?T.mins:T.rest?S.restLen:T.brk,music:wantMusic,held:wantMusic&&!Music.on,track:Music.track,evs:later().slice(0,5),tom:later().length?null:tomorrow()||null,rest:T.rest,working,tiny:!!T.tiny,step:T.step,mate:mate?.who||'',asked:asked?.name||'',doing:doingNow(),duty:onDuty(),look:looked,busyDays:busy,line:[`day ${age}`,`level ${levelOf(S.xp).l}`,coins(purse(S)),mailN!=null&&`${mailN} unread`].filter(Boolean).join(', '),next:(n=>n?`Next: ${n.title}, ${hm(n.start)}`:'')(later().find(e=>e.start>Date.now()))})}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1e3));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
let slow=0,last=performance.now(),off=Date.now()-performance.now();
function secondly(){
  const cl=Date.now();
  const jump=cl-performance.now()-off;if(Math.abs(jump)>3e4){off=cl-performance.now();if(!S.work&&jump>12e5&&canTrip())run(expedition(true),2);if(jump>3e5)away=Math.max(away,jump/1e3)}   // woke from sleep
  if(P.stage=='egg')return;checkStage();
  if(T.focus&&!T.paused&&now>T.end){if(T.focus=='focus'){const tiny=T.tiny;T.focus=tiny?'':'done';queue('focus',tiny?tinyDone:focusDone)}else if(T.focus=='break'){T.focus='over';queue('focus',breakDone)}}
  const d=new Date,hm=d.toTimeString().slice(0,5),day=d.toDateString();
  meetings(cl);timerTick(cl);wowTick(cl);if(rocksUntil&&now>rocksUntil){rocksUntil=0;nest()}nudge();coachTick(cl);if(!isClosed(S)){if(!S.work){checkIns();follow(cl)}care();schedTick(cl)}
  if(!S.work&&I.idle>=1200&&canTrip())run(expedition(false),2);
  for(const b of S.bottles)if(!b.seen&&b.at<=cl&&I.idle<60&&label!='rolling in a bottle')queue('b'+b.id,()=>washedUp(b));
  if(S.todos.some(t=>t.done&&cl-t.at>DAY)){S.todos=S.todos.filter(t=>!t.done||cl-t.at<DAY);save()}
  for(const r of[...S.reminders]){if(r.once||r.every?r.at<=cl:r.time==hm&&r.day!=day&&(!r.days||r.days.includes(d.getDay()))){if(r.once)S.reminders=S.reminders.filter(q=>q!==r);else if(r.every)r.at=cl+r.every*6e4;else r.day=day;save();if(r.every&&I.idle>300)continue;queue('r'+r.text,()=>remind(r.text),()=>tellRemind(r.text))}}
}
function layout(){
  const t=$('tag'),txt=P.stage=='egg'||full?'':[(T.focus=='focus'||T.focus=='break')&&(T.paused?'Paused ':T.focus=='break'?'Break ':'')+mmss(T.flow&&T.focus=='focus'?spent():T.paused?T.left:T.end-now),T.focus=='focus'&&(T.tiny?T.step:working),S.timer&&'Timer '+mmss(S.timer.at-Date.now()),S.note].filter(Boolean).join(' · ');
  if(t._t!=txt){t._t=txt;t.textContent=txt;t.hidden=!txt;t._w=t.offsetWidth;t._h=t.offsetHeight}
  const hat=P.outfit.head&&P.stage!='egg'?30*S.size:0,grip=P.anim=='pickedUp',head=p=>grip&&p==P?p.y-6:p.y-p.tall-8-(p==P?hat:0);let y=head(P);
  if(txt){y=Math.max(W.top+2,y-t._h);t.style.transform=`translate(${clamp(P.x-t._w/2,4,W.w-t._w-4)}px,${y}px)`;y-=6}
  if(bub){if(now>bub.until)return hush();if(now>bub.mini&&I.idle<20&&!bub.small){bub.small=true;sized()}const p=bub.who==P||bub.who.talks||guest==bub.who||VIS.includes(bub.who)?bub.who:P,b=$('bub'),x=clamp(p.x-bub.w/2,6,W.w-bub.w-6),yy=Math.max(W.top+4,(p==P?y:head(p))-bub.h-8);b.style.transform=`translate(${x}px,${yy}px)`;b.style.setProperty('--tip',clamp(p.x-x,bub.small?bub.w/2:16,bub.w-(bub.small?bub.w/2:16))+'px')}}
let errs=0;
function frame(t){
  dt=Math.min(.05,(t-last)/1e3);last=t;now=t;
  try{
    if(t>slow){slow=t+1e3;secondly()}
    if(P.stage=='egg'&&!cur){P.y=drag?.on?P.y:ground();P.anim='hatch';wob=Math.max(0,wob-dt);const p=S.hatch/NEED;P.f=wob>0?(wob*12|0)%2?1:2:p>.75?4:p>.35?3:0;if(t%9e3<250&&!wob)wob=.3}
    else{
      if(prio<3&&hushed()&&!S.quiet&&label!='keeping out of the way'&&!drag?.on)run(edgePeek(),prio<0?1:prio,'keeping out of the way');
      if(pending.length&&prio<2&&!drag?.on&&!hushed()){const i=pending.findIndex(q=>!S.work||essential(q.k));if(i>=0)run(pending.splice(i,1)[0].g(),2)}
      if(!cur)run(S.quiet?calm():S.work?atDesk():ambient(),0);
      if(cur&&cur.next().done)finish();
      if(P.on==null&&prio<4&&!game&&!drag?.on&&P.y!=ground()&&label!='flying')P.y=ground();
    }
    Show.frame(dt);coachFrame(dt);giftFrame(dt);decorFrame();homeFrame(dt);playFrame(dt);momentFrame(dt);P.draw();guest?.draw();layout();if(hitNow||game||TOYS.length||Math.abs(M.x-P.x)<240)hover();
  }catch(e){post({t:'log',s:String(e)+' '+e.stack});finish();if(++errs>50)return}
  // run at full speed only while something is moving
  const busy=Show.big||momentBusy()||game||nd||Object.keys(falling).length||playing()||Show.loose||calling||mate&&!mate.sat||landed&&landed.n<3||drag||guest||bub||P.moving||/fall|slide|waddle|chase|petted/.test(P.anim)||P.big!=1;
  busy?requestAnimationFrame(frame):setTimeout(()=>requestAnimationFrame(frame),label=='asleep'?110:40);
}
function*calm(){label='resting quietly';P.set('idle');while(S.quiet){if(typingNow()){yield*typeAlong();continue}if(Music.on){yield*vibe(5);P.set('idle');continue}for(let t=0,e=rnd(3,6);t<e&&S.quiet&&!typingNow();t+=dt){P.step(dt);yield}if(!typingNow()){yield*play(P,'blink');P.set('idle')}}}
window.N=N;
initArt().then(()=>{P=new Pen({x:W.w*.6,y:ground(),stage:S.stage,colour:S.colour,outfit:S.outfit});now=last=performance.now();for(const k in CARE)if(!(S.next[k]>Date.now()))due(k,Math.min(every(k),9e5));
  post({t:'ready'});setTimeout(()=>{P.x=S.stage=='egg'?W.w*.5:W.w*.6;P.y=ground();if(S.own==null)creditPast();nest();status();if(S.presents)setTimeout(dropGift,S.shown?6e3:28e3);if(S.snow)Show.snow(snowRate());if(!S.shown&&!hushed())setTimeout(()=>run(S.stage=='egg'&&!S.hatch?arrival():grand(S.named?'Ta-da! I can do that any time. It’s in my menu.':''),5),900);else if(S.stage=='egg')say('Something is inside… type or click to help it hatch!',{secs:15});else if(!S.named)askName();requestAnimationFrame(frame)},120);setInterval(status,6e4)});
