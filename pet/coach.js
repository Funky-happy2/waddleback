// Getting you started, bringing you back, and closing the day.
const WORKAPP=/^(Finder|Windows Explorer|Pip|Waddleback|Penguino|loginwindow|Dock|SystemUIServer)$/;
const workHours=()=>{const d=new Date,h=d.getHours();return(S.weekends||d.getDay()%6)&&h>=S.dayStart&&h<S.dayEnd};
const findTodo=id=>S.todos.find(t=>t.id==id);
// ---- 1. starting: one tiny step, two minutes, together ----
let stepAsk=null;
N.step=s=>{if(stepAsk)stepAsk.got=clean(s,140)};
const nextUp=()=>findTodo(S.first)&&liveTodo(findTodo(S.first))?findTodo(S.first):todo().filter(t=>t.due).sort((a,b)=>a.due<b.due?-1:1)[0]||todo()[0];
function getGoing(id,text){if(P.stage=='egg')return say('Hatch me first!',{secs:3});let t=id?findTodo(id):null;if(!t&&text){t={id:uid(),t:clean(text,200),done:false};if(!t.t)return;S.todos.push(t);did('todo');save()}t||=nextUp();
  if(!t)return panel('start');hush();run(wayIn(t),3)}
function*wayIn(t,lvl=0){label='finding a way in';const rules=stepsFor(t.t);let step=lvl==0&&t.step||rules[Math.min(lvl,2)];
  if(!lvl&&!t.step&&S.who){stepAsk={};post({t:'step',s:t.t});say('Let me find the smallest way in…',{secs:12});P.set('thinking');for(let w=0;w<9&&stepAsk&&!stepAsk.got;w+=dt){P.step(dt);yield}if(stepAsk?.got)step=stepAsk.got;stepAsk=null}
  let next=null;say(`${t.t}\nForget the whole thing. Just this:\n${step}`,{secs:180,buttons:[['2 minutes, with you',()=>next=()=>tinyStart(t,step)],...(lvl<2?[['Smaller',()=>next=()=>run(wayIn(t,lvl+1),3)]]:[]),...(lvl?[]:[['Another one',()=>next=()=>{const l=todo().filter(x=>x.id!=t.id);l.length?run(wayIn(pick(l)),3):panel('start')}]]),['Not now',()=>next=()=>{}]]});
  chirp([660,880]);yield*play(P,'greet');P.set('idle');while(bub&&!next){P.step(dt);yield}if(next)setTimeout(next)}
function tinyStart(t,step){T.slips=0;okay={};drift='';Object.assign(T,{focus:'focus',tiny:true,flow:false,rest:false,paused:false,mins:2,end:now+12e4,work:t.id,step});working=t.t;did('tiny');setMark(t,step);say(pick(['Go! I’m right here.','Ready? Go. Only this.','Two minutes. Badly is fine.']),{secs:4});chirp([660,880,1100]);status();finish()}
function*tinyDone(){const t=findTodo(T.work);T.tiny=false;T.focus='';logWork(2);bump('starts');bump('focus',2);earn(1);status();label='celebrating';chirp([660,880,1175]);
  let next=null;const on=m=>()=>next=()=>{T.work=t?.id||'';working=t?.t||'';startFocus(m)};say(`You started${you()}! That was the hard part.\nKeep rolling?`,{secs:90,buttons:[['15 more',on(15)],[`${S.focusMin} more`,on(S.focusMin)],...(t?[['Finished it!',()=>next=()=>tick(t.id)]]:[]),['That’s enough',()=>next=()=>{working='';T.work='';status();say('Starting counts. One pebble for us!',{secs:4})}]]});
  yield*play(P,'done',2);P.set('idle');while(bub&&!next){P.step(dt);yield}if(next)setTimeout(next);else{working='';T.work='';status()}}
const logWork=m=>{const t=findTodo(T.work);if(t&&m>0){t.spent=(t.spent||0)+m;save()}};
// ---- 3. where was I? ----
let seenApps=[],seenUrl='',wasAway=0,wasCall=false;
function setMark(t,step){S.mark={id:t?.id||'',t:t?.t||working||'',step:step||t?.step||'',at:Date.now(),apps:seenApps.slice(0,3),url:seenUrl,files:t?.files||[]};save()}
function keepMark(){if(T.focus!='focus'||!working&&!seenApps.length)return;const t=findTodo(T.work);S.mark={id:T.work||'',t:working,step:t?.step||(T.tiny?T.step:'')||'',at:Date.now(),apps:seenApps.slice(0,3),url:seenUrl,files:t?.files||[]}}
const markText=()=>{const m=S.mark;return[m.t&&`We were on: ${m.t}`,m.step&&`Next: ${m.step}`,!m.t&&m.apps.length&&`You were in ${m.apps[0].n}.`].filter(Boolean).join('\n')};
const freshMark=()=>{const m=S.mark;return m&&(m.t||m.apps?.length)&&Date.now()-m.at<4*DAY&&!(m.id&&!(findTodo(m.id)&&!findTodo(m.id).done))?m:null};
function takeBack(start=true){const m=S.mark;if(!m)return say('I don’t have a place saved yet. Start a focus session and I’ll keep it.',{secs:6});post({t:'reopen',apps:m.apps.map(a=>a.id),url:m.url,files:m.files});heart();
  if(start&&T.focus!='focus'){const t=findTodo(m.id);if(t)tinyStart(t,m.step||stepsFor(t.t)[0]);else{working=m.t;T.work='';startFocus()}}}
function*whereWasI(lead){label='showing you where you were';let go=false;say(`${lead}\n${markText()}`,{secs:120,buttons:[['Take me back',()=>{go=true;setTimeout(takeBack)}],['I’ve got it',()=>heart()]]});chirp([740,990]);yield*play(P,'reminder');P.set('idle');while(bub&&!go){P.step(dt);yield}}
const saveNote=s=>{const x=clean(s,140);if(!x)return;if(S.mark)S.mark.step=x;const t=findTodo(S.mark?.id);if(t)t.step=x;save();status();say('Got it. I’ll hand it back to you.',{secs:4});heart()};
// ---- 2. drifting, in and out of focus sessions; also keeps the day report when that is on ----
let rescueN=0,rescueAt=-1e9,lastApp='',stretchN=0;
N.front=(app,host='',id='',url='')=>{const name=host&&siteHit(host)||app;
  if(T.focus=='focus'&&!T.paused&&app&&!appHit(app)&&!siteHit(host)&&!WORKAPP.test(app)&&I.idle<120){seenApps=[{n:app,id},...seenApps.filter(a=>a.n!=app)].slice(0,3);if(url)seenUrl=url;keepMark()}
  if(S.track&&I.idle<120&&!/^(loginwindow|ScreenSaverEngine)$/.test(app)){const k=dayKey(),u=S.use[k]??={m:{},sw:0,best:0};if(u.m[name]!=null||Object.keys(u.m).length<40)u.m[name]=Math.round(((u.m[name]||0)+.15)*100)/100;if(lastApp&&lastApp!=name){u.sw++;stretchN=0}stretchN+=.15;u.best=Math.max(u.best,Math.round(stretchN));const ks=Object.keys(S.use).sort();while(ks.length>14)delete S.use[ks.shift()];if(now-(N.front.s||-1e9)>6e4){N.front.s=now;save()}}
  lastApp=name;front(app,host);
  const h=(S.guard.web&&siteHit(host))||appHit(app);
  if(!S.rescue||T.focus||!h||!workHours()||isClosed(S)||S.rescueOff==dayKey()||I.idle>900){if(!h)rescueN=Math.max(0,rescueN-3);return}
  rescueN++;if(rescueN*9<S.rescueMin*60||now-rescueAt<36e5||hushed()||P.stage=='egg')return;const m=Math.round(rescueN*9/60);rescueAt=now;rescueN=0;queue('rescue',()=>rescue(h,m,!!appHit(app)))};
function*rescue(h,m,isApp){label='fishing you out';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}yield*walk(P,clamp(M.x,90,W.w-90),170,'chase');let a=false;const t=nextUp();
  say(`${h} has had you for ${m} minutes${you()}. On purpose?`,{secs:90,buttons:[['Get me out',()=>{a=true;if(isApp)post({t:'hideFront',s:h});setTimeout(()=>getGoing(t?.id))}],['Yes, on purpose',()=>a=true],['Not today',()=>{a=true;S.rescueOff=dayKey();save()}]]});chirp([700,560]);yield*play(P,'reminder',2);P.set('idle');while(bub&&!a){P.step(dt);yield}}
// ---- 4. time you can see: during a session the penguin drifts across the screen on an ice floe ----
const FLOE=`<svg viewBox="0 0 64 11" width="100%" height="100%" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="M6 0h50v1h4v2h3v4h-3v2h-6v2h-42v-2h-7v-2h-4v-4h2v-2h3z" fill="#1b2233"/><path d="M6 1h50v1h4v2h2v1h-60v-1h2v-2h2z" fill="#f4fcff"/><path d="M2 5h60v2h-3v1h-54v-1h-3z" fill="#bfe6f5"/><path d="M6 8h48v1h-5v1h-36v-1h-7z" fill="#7fc1de"/></svg>`;
const floeEl=Object.assign(document.createElement('div'),{id:'ride',hidden:true}),flagEl=drawDecor(document.createElement('canvas'),'flag');floeEl.innerHTML=FLOE;flagEl.id='goal';flagEl.hidden=true;floeEl.style.cssText=flagEl.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform';flagEl.className='decor';
document.body.insertBefore(flagEl,$('nest'));document.body.insertBefore(floeEl,$('bub'));
let aboard=false;
const riding=()=>S.floe&&T.focus=='focus'&&!T.flow&&!S.quiet&&!full&&P.stage!='egg';
const rideX=()=>{const a=Math.max(70,W.w*.06),b=W.w*.92;return a+(b-a)*clamp(spent()/(T.mins*6e4),0,1)};
function*board(){if(!riding()){aboard=false;return}const x=rideX();if(Math.abs(P.x-x)<6&&P.on==null){aboard=true;P.dir=1;return}if(P.on!=null){P.vy=-240;yield*drop(0);prio=0}label='hopping on the floe';yield*walk(P,x,Math.abs(P.x-x)>300?420:140,Math.abs(P.x-x)>300?'chase':'waddle');P.x=rideX();P.dir=1;aboard=true;yield}
function rideFrame(){const on=riding();if(!on){aboard=false;if(!floeEl.hidden){floeEl.hidden=flagEl.hidden=true}return}const x=rideX(),w=(mate?250:118)*S.size*(P.stage=='adult'?1.35:1),h=20*S.size,mid=mate?x-mateGap()/2:x;
  if(aboard){if(/focusing with|listening|typing along/.test(label)&&P.on==null&&!drag?.on){P.x=x;P.dir=1}else if(Math.abs(P.x-x)>30)aboard=false}
  floeEl.hidden=false;floeEl.style.width=w+'px';floeEl.style.height=h+'px';floeEl.style.transform=`translate(${mid-w/2}px,${ground()-h*.62}px)`;
  const fw=38*S.size,fx0=W.w*.92+(P.stage=='adult'?66:46)*S.size;flagEl.hidden=false;flagEl.style.width=fw+'px';flagEl.style.transform=`translate(${Math.min(W.w-fw-4,fx0)}px,${ground()-fw*ITEMS.flag[1]/ITEMS.flag[0]+1}px)`}
// ---- 5. meetings that cannot be missed: polite first, then impossible to ignore ----
const callEl=Object.assign(document.createElement('div'),{id:'call',hidden:true});document.body.append(callEl);
let calling=null,callCv=null,callF=0,callT=0,callAgain={};const loudDone=new Set;
function loud(cl){if(calling){if(mic||cl>calling.start+3e5||S.quiet)endCall();else if(now-calling.rang>2e4&&calling.rings<6){calling.rang=now;calling.rings++;chirp([880,1175,880,1175],.09)}return}
  for(const e of evs){if(e.all||!(e.url||e.people))continue;const k=e.id+e.start;if(mic&&Math.abs(cl-e.start)<3e5)joined.add(k);
    if(!S.loud||S.quiet||joined.has(k)||P.stage=='egg'||isClosed(S)&&!e.url)continue;
    if(cl>=e.start-75e3&&cl<e.start-2e4&&!loudDone.has(k+'1')&&!hushed()){loudDone.add(k+'1');queue('run'+k,()=>oneMinute(e))}
    const at=callAgain[k]??e.start-5e3;if(cl>=at&&cl<e.start+3e5&&!loudDone.has(k)){loudDone.add(k);bigCall(e);return}}}
function*oneMinute(e){label='running to fetch you';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}yield*walk(P,clamp(M.x,90,W.w-90),260,'chase');say(`${e.title}\nOne minute!`,{secs:45,buttons:[...(e.url?[['Join',()=>{joined.add(e.id+e.start);open(e.url)}]]:[]),['On my way',()=>{joined.add(e.id+e.start);heart()}]]});chirp([880,1175,1480]);yield*play(P,'reminder',3)}
function bigCall(e){const k=e.id+e.start;calling={...e,k,rang:now,rings:1};hush();const b=(t,f,c='')=>{const x=Object.assign(document.createElement('button'),{textContent:t,className:c});x.onclick=ev=>{ev.stopPropagation();endCall();f()};return x};
  const box=document.createElement('div'),cv=callCv=Object.assign(document.createElement('canvas'),{width:CW,height:CH+PAD,className:'callpet'}),h=Object.assign(document.createElement('h1'),{textContent:e.title}),s=Object.assign(document.createElement('p'),{textContent:`${hm(e.start)}. It’s starting now${you()}.`}),r=document.createElement('div');r.className='row';
  r.append(...(e.url?[b('Join now',()=>{joined.add(k);open(e.url)},'p')]:[]),b('I’m there',()=>joined.add(k),e.url?'':'p'),b('2 more minutes',()=>{callAgain[k]=Date.now()+12e4;loudDone.delete(k)}));box.append(cv,h,s,r);callEl.replaceChildren(box);callEl.hidden=false;chirp([880,1175,880,1175],.09);hover()}
function endCall(){calling=null;callEl.hidden=true;callEl.textContent='';callCv=null;hover()}
function callFrame(dt){if(!callCv)return;callT+=dt*9;if(callT<1)return;callT=0;callF=(callF+1)%8;drawPenguin(callCv.getContext('2d',{willReadFrequently:true}),P.stage+'_reminder',callF,1,colourOf(P.colour),P.outfit,null)}
// ---- 6. focusing together, over Snowmail ----
let mate=null,asked=null;const mateGap=()=>(P.half+(mate?.half||P.half))*1.02;
const mailTo=(id,k,m='')=>post({t:'post',do:'send',id,k,m:String(m)});
function askMate(id,name,m){asked={id,name,m,at:now};mailTo(id,'with',m);say(`I asked ${name} to focus with us for ${m} minutes. We start when they say yes.`,{secs:8,buttons:[['Start without them',()=>{asked=null;startFocus(m)}],['Okay']]})}
function startWith(v,m){asked=null;startFocus(m);if(mate)mate.cv.remove();mate=new Pen({x:-90,y:ground(),stage:v.stage,colour:v.colour,outfit:v.outfit});mate.pal=v.pal;mate.name=v.name;mate.who=v.from||v.name;say(`${mate.who} is here too. ${m} minutes, side by side!`,{secs:6});chirp([784,988,1175])}
function mateFrame(dt){if(!mate)return;const to=mate.leaving?-120:P.x-mateGap(),d=to-mate.x;mate.y=ground();if(Math.abs(d)>5&&(mate.leaving||!mate.sat||Math.abs(d)>40)){mate.sat=false;mate.dir=d>0?1:-1;mate.set('waddle');mate.x+=Math.sign(d)*Math.min(Math.abs(d),(mate.leaving?150:Math.max(170,Math.abs(d)))*S.size*dt);mate.step(dt)}else if(mate.leaving){mate.cv.remove();mate=null;return}else{mate.sat=true;mate.x=to;mate.dir=1;mate.set('focus');mate.step(dt)}mate.cv.hidden=full||!!S.quiet;mate.draw()}
const mateOff=()=>{if(mate)mate.leaving=true};
function mateMail(v){const who=v.from||v.name,old=Date.now()-(v.at||Date.now())>6e5,m=clamp(parseInt(v.m)||25,1,180);
  if(v.k=='with'){if(old)return queue('with',()=>ask2('telling you who called','reminder',`${who} wanted to focus with you earlier.`,[['Ask them now',()=>askMate(v.pal,who,S.focusMin)],['Okay']],1));
    if(T.focus=='focus'||S.quiet||mic)return mailTo(v.pal,'withno','busy');
    return queue('with',()=>ask2('bringing an invitation','reminder',`${who} wants to focus with you for ${m} minutes.`,[['Let’s go',()=>{mailTo(v.pal,'withyes',m);setTimeout(()=>startWith(v,m))}],['Not now',()=>mailTo(v.pal,'withno')]]))}
  if(v.k=='withyes'){if(asked?.id==v.pal&&!old)setTimeout(()=>startWith(v,asked.m));return}
  if(v.k=='withno'){if(asked?.id==v.pal){const n=asked.m;asked=null;say(`${who} ${v.m=='busy'?'is busy right now':'can’t right now'}. Shall we start anyway?`,{secs:40,buttons:[['Start',()=>startFocus(n)],['Not now']]})}return}
  if(v.k=='withleft'){if(mate?.pal==v.pal){mateOff();say(`${who} had to go. We keep going!`,{secs:5})}return}
  if(v.k=='withdone'&&!old)queue('withdone',()=>ask2('passing on news','greet',`${who} says: ${{done:'I finished it!',some:'I got somewhere.',stuck:'I got stuck.'}[v.m]||'Good session!'}`,[['Cheer',()=>mailTo(v.pal,'wave')],['Okay']],1))}
function*howDidItGo(pal,who){yield*ask2('asking how it went','greet',`We did it together! How did it go? I’ll tell ${who}.`,[['Finished it',()=>mailTo(pal,'withdone','done')],['Got somewhere',()=>mailTo(pal,'withdone','some')],['Got stuck',()=>mailTo(pal,'withdone','stuck')]],1)}
// ---- 7. deadlines: today's share is fixed in the morning, the rest is planned again every day ----
let busy={};N.busy=o=>{busy=o;status()};
function planTick(){const k=dayKey(),p=S.planDay;if(p.day!=k){const behind=p.day?S.todos.filter(t=>!t.done&&p.want[t.id]>=10&&(t.spent||0)-(p.at[t.id]||0)<p.want[t.id]*.6):[];S.planDay={day:k,at:{},want:{}};S.slipped=behind.map(t=>t.id);save()}
  const q=S.planDay,miss=S.todos.filter(t=>!t.done&&t.due&&t.est&&q.want[t.id]==null);if(!miss.length)return;for(const t of miss)q.at[t.id]??=t.spent||0;const all=planOf(S,busy);for(const t of miss)q.want[t.id]=Math.min(Math.max(0,t.est-(t.spent||0)),Math.ceil((all[t.id]?.today||0)/5)*5);save();status()}
function*planNews(id){const x=planOf(S,busy)[id];if(!x)return;yield*ask2('moving your plan around','thinking',x.short?`${x.t.t} doesn’t fit any more. It needs ${hrs(x.short)} more than you have before ${dayName(x.t.due)}.`:`${x.t.t} slipped a little, so I spread the rest out again. Today is ${hrs(x.want)}.`,x.short?[['Change the plan',()=>panel('home')],['Okay']]:[['Start it',()=>getGoing(id)],['Okay']])}
// ---- 8. closing the day ----
let after=0;
function closeDay(first){S.first=first||'';S.closed=dayKey();S.byeDay=dayKey();if(T.focus){T.tiny=false;T.focus='';T.work='';working='';mateOff()}after=0;if(wantMusic)music(false);save();status();hush();const t=findTodo(S.first);say(`Day closed${you()}. ${t?`Tomorrow starts with “${t.t}”. `:''}Nothing else needs you tonight.`,{secs:8});chirp([880,740,587]);run((function*(){label='saying good night';yield*play(P,'greet',2);while(bub){P.set('idle');P.step(dt);yield}})(),2)}
function dayTick(){const d=new Date,t=dayKey(),left=S.dayEnd*60-(d.getHours()*60+d.getMinutes()),L=S.log[t]||{},worked=L.done||L.focus||Object.values(S.use[t]?.m||{}).reduce((a,b)=>a+b,0)>60;
  if(isClosed(S)){if(I.idle<20)after++;if((after==900||after==3600)&&!hushed()&&T.focus!='focus')queue('late',()=>ask2('rubbing its eyes','fallAsleep',`We closed the day${you()}, and you’re still here. Is this worth tonight?`,[['No. Good night',()=>heart()],['Open the day again',()=>{S.closed='';save();status()}]],1));return}
  if(!S.briefs||!S.named||!worked||!(S.weekends||d.getDay()%6)||hushed()||T.focus||bub||pending.length||prio>1||I.idle>60)return;
  if(left<=15&&left>3&&S.windDay!=t){S.windDay=t;save();return queue('wind',()=>ask2('pointing at the clock','reminder',`${left} minutes left today. Find a good place to stop, and I’ll remember it.`,[['Leave a note',()=>{if(!S.mark)setMark(null);panel('note')}],['Okay']],1))}
  if(left<=0&&left>-300&&S.byeDay!=t&&!S.extra){S.byeDay=t;save();queue('bye',goodbye)}
  if(S.extra&&Date.now()>S.extra){S.extra=0;S.byeDay='';save()}}
goodbye=function*(){label='wrapping up the day';const d=S.log[dayKey()]||{};yield*ask2('wrapping up the day','done',`That’s the day${you()}!${[d.done&&` ${d.done} done`,d.focus&&` ${mins(d.focus)} focused`].filter(Boolean).join(',').replace(/(.)$/,'$1.')}\nShall we close it?`,[['Close the day',()=>panel('review')],['30 more minutes',()=>{S.extra=Date.now()+18e5;save()}],['Not today']],1)};
// ---- goals you set yourself ----
const findAim=id=>S.aims.find(a=>a.id==id);
function aimLog(id,n){const a=findAim(id),k=dayKey();if(!a||a.kind=='focus'||!Number.isFinite(+n)||!+n)return;a.at={...a.at,[k]:Math.max(0,Math.round(((a.at?.[k]||0)+ +n)*100)/100)};if(!a.at[k])delete a.at[k];save();status();if(n>0){heart();chirp([880,1175]);aimCheck()}}
// Cheer once when a goal is reached: once for a number, once a week for a habit.
function aimCheck(){for(const a of S.aims){const s=aimState(a,S),tag=a.kind=='total'?'all':weekOf();if(!s.done||a.paid==tag)continue;const half=a.paid;a.paid=tag;S.pebbles+=a.kind=='total'?10:3;gain(a.kind=='total'?60:20);S.tot.aim=(S.tot.aim||0)+1;if(s.streak)S.tot.roll=Math.max(S.tot.roll||0,s.streak);save();nest();queue('aim'+a.id,()=>aimDone(a,s))}}
function*aimDone(a,s){const big=a.kind=='total';label='celebrating';const m=big?`You did it${you()}! ${a.t}: ${s.line}. 10 pebbles for us.`:`${a.t}: done for this week${you()}!${s.streak>1?` That’s ${s.streak} weeks in a row.`:''} 3 pebbles for us.`;setTimeout(badges,6e3);if(big&&S.party&&!hushed()&&T.focus!='focus'){yield*grand(m);return}say(m,{secs:8,buttons:[['See my goals',()=>panel('goals')],['Yay',()=>heart()]]});chirp([660,880,1175,1480]);for(let i=0;i<3;i++)heart();yield*play(P,'done',3)}
function aimGo(id){const a=findAim(id);if(!a)return;if(a.kind=='focus'){hush();return T.focus=='focus'?null:startFocus()}let t=S.todos.find(t=>t.aim==id&&!t.done);if(!t){t={id:uid(),t:a.t,done:false,aim:id};S.todos.push(t);save()}getGoing(t.id)}
// Once a day, in the afternoon, and only about a goal that is slipping.
function aimNudge(){const h=new Date().getHours(),k=dayKey();if(S.aimDay==k||h<14||h>=21||!S.briefs||!S.named||!S.aims.length||hushed()||T.focus||bub||pending.length||prio>1||I.idle>20||isClosed(S))return;const a=S.aims.find(a=>aimState(a,S).behind&&!(a.at||{})[k]);if(!a)return;S.aimDay=k;save();
  queue('aimn',()=>{const s=aimState(a,S);return ask2('thinking about your goal','reminder',`${a.t}: ${s.line}. ${a.kind=='total'?'A little today keeps it alive.':s.left==1?'Today is the last day.':`${s.left} days left.`}`,[['Start now',()=>setTimeout(()=>aimGo(a.id))],a.kind=='habit'?['Already did',()=>aimLog(a.id,1)]:a.kind=='total'?['Add some',()=>panel('goals')]:['See it',()=>panel('goals')],['Not today']],1)})}
// ---- every second ----
let wasMic=false;
function coachTick(cl){if(P.stage=='egg')return;planTick();loud(cl);dayTick();aimCheck();aimNudge();tripNudge();
  if(asked&&now-asked.at>3e5){const a=asked;asked=null;say(`No answer from ${a.name} yet. Shall we start?`,{secs:30,buttons:[['Start',()=>startFocus(a.m)],['Not now']]})}
  if(T.focus=='focus'&&!T.paused){if(I.idle>=480)wasAway=Math.max(wasAway,I.idle);else if(wasAway&&I.idle<5){wasAway=0;keepMark();if(freshMark())queue('back',()=>whereWasI(`Welcome back${you()}!`))}
    if(mic!=wasMic){if(mic){keepMark();wasCall=now}else if(wasCall&&now-wasCall>6e4&&freshMark())queue('back',()=>whereWasI('Call’s over.'));if(!mic)wasCall=0}}else wasAway=0;
  wasMic=mic;
  if(S.slipped?.length&&!hushed()&&!bub&&!T.focus&&prio<2&&!pending.length&&I.idle<30&&S.helloDay==dayKey()&&!isClosed(S)){const id=S.slipped.shift();save();queue('plan',()=>planNews(id))}}
const coachFrame=dt=>{rideFrame();mateFrame(dt);callFrame(dt)};
// ---- things dropped on the penguin ----
N.caught=(o=>function(n,text,files){const t=clean(String(text||'').replace(/\s+/g,' '),2000);if(!n||n<0||P.stage=='egg')return o.call(N,n);
  if(files?.length&&T.focus=='focus'&&findTodo(T.work)){fd=false;bump('bag',n);const w=findTodo(T.work);return run((function*(){label='packing the bag';let a=false;say('Got it! Shall I keep it with this task?',{secs:30,buttons:[['Yes, keep it',()=>{a=true;w.files=[...new Set([...(w.files||[]),...files])].slice(-5);keepMark();save();heart()}],['Just the bag',()=>a=true]]});yield*play(P,'receivePebble');P.set('idle');while(bub&&!a){P.step(dt);yield}})(),2)}
  if(!t||/^https?:\S+$/.test(t))return o.call(N,n);fd=false;bump('bag',n);did('bag');const long=looksPasted(t);
  run((function*(){label='reading what you gave me';let a=false;say(long?'Let me read that. Want to see what you agreed to?':`“${t.slice(0,90)}${t.length>90?'…':''}”\nIs this something you’re putting off?`,{secs:60,buttons:[...(long?[['Find my promises',()=>{a=true;post({t:'hand',s:t});panel('promises')}]]:[['Help me start it',()=>{a=true;setTimeout(()=>getGoing('',t))}]]),['Add to-do',()=>{a=true;N.cmd({c:'todo',s:t})}],['Just the bag',()=>a=true]]});chirp([740,990]);yield*play(P,'receivePebble');P.set('idle');while(bub&&!a){P.step(dt);yield}})(),2);hover()})(N.caught);
// ---- what the panel and the menu ask for ----
N.cmd=(o=>function(c){switch(c.c){
  case'start':return getGoing(c.id,c.s);
  case'where':{if(P.stage=='egg')return;hush();return freshMark()?run(whereWasI('Here’s where you stopped.'),3):say('No place saved yet. Start something and I’ll keep it for you.',{secs:6})}
  case'takeBack':return takeBack();
  case'markOff':S.mark=null;return save();
  case'jot':return saveNote(c.s);
  case'due':{const t=findTodo(c.id);if(!t)return;if(c.due&&/^\d{4}-\d\d-\d\d$/.test(c.due)){t.due=c.due;t.est=clamp(Math.round(+c.est)||60,5,60000);t.spent||=0}else{delete t.due;delete t.est}delete S.planDay.want[t.id];delete S.planDay.at[t.id];did('due');planTick();save();status();heart();return}
  case'later':{const t=findTodo(c.id);if(t){t.from=dayPlus(1);if(working==t.t&&T.focus!='focus')working='';save();status()}return}
  case'sooner':{const t=findTodo(c.id);if(t){delete t.from;save();status()}return}
  case'promises':{for(const p of(c.l||[]).slice(0,12)){const t=clean(p.t,200);if(!t)continue;S.todos.push({id:uid(),t,done:false,promise:true});if(p.at>Date.now()){const early=p.all?p.at:p.at-36e5;S.reminders.push({at:Math.max(Date.now()+6e4,early),text:`You promised: ${t}`,once:true})}}did('todo');bump('promise',(c.l||[]).length);save();status();heart();return}
  case'mate':return askMate(c.id,clean(c.name,20),clamp(+c.m||S.focusMin,1,180));
  case'closeDay':return closeDay(c.first);
  case'reopenDay':S.closed='';save();status();return;
  case'early':{const d=new Date(dayPlus(1)+'T00:00');d.setHours(S.dayStart);while(!S.weekends&&!(d.getDay()%6))d.setDate(d.getDate()+1);S.reminders.push({at:d.getTime(),text:'One focus session before anything else?',once:true});save();heart();return}
  case'track':S.track=!!c.v;if(!c.v)S.use={};save();status();return;
  case'aim':{const q=cleanAim(c.a||{});if(!q)return;const a=findAim(c.id);if(a){Object.assign(a,q);delete a.paid}else if(S.aims.length<8)S.aims.push({id:uid(),made:Date.now(),at:{},...q});save();status();heart();return}
  case'aimLog':return aimLog(c.id,c.n);
  case'aimDel':S.aims=S.aims.filter(a=>a.id!=c.id);save();status();return;
  case'aimGo':return aimGo(c.id);
  case'goals':case'review':case'note':case'startCard':if(P.stage=='egg')return;hush();return panel(c.c=='startCard'?'start':c.c)}
  return o.call(N,c)})(N.cmd);
N.post=(o=>v=>{if(!/^with/.test(v?.k||''))return o(v);if(P.stage=='egg')return;v.name=clean(v.name,20)||'Friend';v.from=clean(v.from,20);v.colour=cleanColour(v.colour);v.outfit=cleanOutfit(v.outfit);v.stage=v.stage=='adult'?'adult':'chick';if(v.k=='withfail'){if(asked){const a=asked;asked=null;say(`I couldn’t reach ${a.name}. Start without them?`,{secs:30,buttons:[['Start',()=>startFocus(a.m)],['Not now']]})}return}mateMail(v)})(N.post);
