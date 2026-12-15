// Work comes first: a calm penguin during work hours, check-ins, short moves together, and a look at your work when you ask.
const PLAYTIME=5*6e4,inPlaytime=()=>S.playUntil>Date.now();
const onDuty=()=>S.workFirst!==false&&workHours()&&!isClosed(S)&&T.focus!='break'&&!inPlaytime();
const calmNow=()=>S.named&&P.stage!='egg'&&!hushed()&&!T.focus&&!bub&&!pending.length&&prio<2&&I.idle<60&&now-lastKey>6e3&&!live()&&!soon(4)&&!guest&&!VIS.length&&!game;
// ---- playing waits for a break. There is always a way to play now, for five minutes ----
const FUN=/^(game|friends|wow|toy|show|nap)$/;
function playLater(go){hush();if(T.focus=='focus')return say('Let’s finish this round first.\nThen we play!',{secs:6});
  run((function*(){label='thinking about work';let f=null;say(`It’s work time${you()}.\nOne round first, then we play?`,{secs:40,buttons:[[`Focus ${S.focusMin} min`,()=>f=()=>startFocus()],['Play for 5 min',()=>f=()=>{S.playUntil=Date.now()+PLAYTIME;save();go()}],['Not now',()=>f=()=>{}]]});chirp([660,880]);P.set('thinking');while(bub&&!f){P.step(dt);yield}if(f)setTimeout(f)})(),2)}
N.cmd=(o=>function(c){
  if(FUN.test(c.c)&&c.k!='tidy'&&P.stage!='egg'&&(T.focus=='focus'||onDuty()))return playLater(()=>o.call(N,c));
  if(c.c=='doing'){const t=findTodo(c.id);setDoing(t?.t||c.s,t?.id);return}
  if(c.c=='doingOff'){S.doing=null;askAt=Date.now()+3e5;save();status();return}
  if(c.c=='doingDone'){doingDone();return}
  if(c.c=='move'){if(P.stage!='egg'){hush();run(moveTogether(),2)}return}
  if(c.c=='look'){if(P.stage!='egg')lookAt(c.how||'window',c.s);return}
  if(c.c=='lookOff'){looked=null;status();return}
  return o.call(N,c)})(N.cmd);
// ---- what you are working on ----
let askAt=0,ignored=0,ignoredDay='';
function setDoing(t,id=''){t=clean(String(t||'').replace(/\s+/g,' '),120);if(!t)return;S.doing={t,id:id||'',day:dayKey(),at:Date.now()};askAt=Date.now()+S.checkMin*6e4;ignored=0;save();status()}
function doingDone(){const d=S.doing;if(!d)return;S.doing=null;askAt=Date.now()+12e4;const t=findTodo(d.id);if(t&&!t.done)tick(t.id);else{bump('done');earn(1);chirp([880,1175,1480]);say('Done! Nice work.',{secs:4})}save();status()}
const doingNow=()=>S.doing?.day==dayKey()?S.doing:null;
function*checkIn(){label='checking in';const d=doingNow();let a=false;const ok=f=>()=>{a=true;ignored=0;f?.()};
  if(d)say(`Still on this?\n${d.t}`,{secs:60,buttons:[['Yes',ok(()=>{askAt=Date.now()+S.checkMin*6e4;heart()})],['Finished it',ok(()=>setTimeout(doingDone))],['I’m stuck',ok(()=>setTimeout(()=>getGoing(d.id,d.t)))],['Something else',ok(()=>{S.doing=null;save();panel('home')})]]});
  else{const l=[nextUp(),...todo()].filter((t,i,x)=>t&&x.indexOf(t)==i).slice(0,2);say(`What are you working on${you()}?`,{secs:60,buttons:[...l.map(t=>[t.t.length>26?t.t.slice(0,25)+'…':t.t,ok(()=>{setDoing(t.t,t.id);say('Got it. I’ll check in later.',{secs:3})})]),[l.length?'Something else':'Tell you',ok(()=>panel('home'))],['Just looking around',ok()]]})}
  chirp([660,880]);yield*play(P,'greet');P.set('idle');while(bub&&!a&&!urgent()){P.step(dt);yield}if(!a){ignored++;if(bub)hush()}}
// ---- jumping between apps, and deadlines ----
let hops=[],hopAt=-1e9;
N.front=(o=>function(app,host='',id='',url=''){const n=host||app;if(app&&!WORKAPP.test(app)&&I.idle<60){if(hops.at(-1)?.n!=n)hops.push({n,at:now});while(hops.length&&now-hops[0].at>6e5)hops.shift()}return o.call(N,app,host,id,url)})(N.front);
function workTick(){const cl=Date.now(),day=dayKey(),h=new Date().getHours();
  if(S.playUntil&&cl>S.playUntil){S.playUntil=0;save();if(onDuty()){if(game)game.quit=true;const t=nextUp();queue('back',()=>ask2('getting back to work','reminder','That was five minutes.\nBack to it?',[t?['Start with me',()=>setTimeout(()=>getGoing(t.id))]:['Back to it',()=>heart()],['5 more',()=>{S.playUntil=Date.now()+PLAYTIME;save()}]],1))}}
  if(T.focus=='focus'&&working&&!T.tiny&&doingNow()?.t!=working)setDoing(working,T.work);
  const d=doingNow();if(d?.id&&findTodo(d.id)?.done){S.doing=null;askAt=cl+12e4;save();status()}
  // A long stretch of focus still needs legs.
  if(T.focus=='focus'&&!T.paused&&S.stretchMin&&!bub&&!hushed()&&I.idle<60){const m=Math.floor(spent()/6e4);if(m>=50&&m%50==0&&workTick.m!=T.end+m){workTick.m=T.end+m;say(`${m} minutes sitting${you()}.\nStand up for ten seconds?`,{secs:30,buttons:[['Did it',()=>careDone('stretch')],['Not now']]});P.set('stretch')}}
  if(!onDuty()||!calmNow()||now-lastSoft<48e4||now-lastCare<24e4||cl-(S.hatchedAt||cl)<6e5)return;
  if(ignoredDay!=day){ignoredDay=day;ignored=0;askAt=Math.max(askAt,cl+6e5)}
  const due=todo().find(t=>t.due==day&&S.dueTold?.[t.id]!=day);if(due&&h>=S.dayEnd-3&&h<S.dayEnd){S.dueTold={[due.id]:day,...Object.fromEntries(Object.entries(S.dueTold||{}).filter(e=>e[1]==day))};save();const left=S.dayEnd-h;
    return soft('duetoday',()=>ask2('watching the clock','reminder',`Due today, and ${left==1?'under an hour is':`about ${left} hours are`} left:\n${due.t}`,[['Start it now',()=>setTimeout(()=>getGoing(due.id))],['It’s done',()=>tick(due.id)],['Move to tomorrow',()=>{due.due=dayPlus(1);save();status()}]],2))}
  const mid=Math.floor((S.dayStart+S.dayEnd)/2),L=S.log[day]||{};if(h>=mid&&h<mid+2&&S.half!=day&&(L.done||L.focus)){S.half=day;save();const n=nextUp();
    return soft('half',()=>ask2('counting up your morning','thinking',`Half the day is done${you()}.\n${[L.done&&`${list(L.done)} finished`,L.focus&&`${mins(L.focus)} focused`].filter(Boolean).join(', ')}.${n?`\nNext up: ${n.t}`:''}`,n?[['Start it',()=>setTimeout(()=>getGoing(n.id))],['Lunch first',startRest],['Okay']]:[['Okay',()=>heart()]],1))}
  if(hops.length>=18&&now-hopAt>72e5&&S.hopOff!=day){hopAt=now;const n=hops.length;hops=[];return soft('hops',()=>ask2('getting dizzy','thinking',`You changed apps ${n} times in ten minutes.\nWant to pick just one thing?`,[['Help me pick',()=>setTimeout(()=>getGoing())],[`Focus ${S.focusMin} min`,()=>startFocus()],['It’s part of the job',()=>{S.hopOff=dayKey();save()}]],1))}
  if(S.checkMin&&ignored<2&&cl>=askAt){askAt=cl+S.checkMin*6e4;soft('checkin',checkIn)}}
setInterval(()=>{try{workTick()}catch(e){console.error(e)}},1000);
// ---- moving: three short moves, done together ----
const MOVES=[['Stand up. Reach for the ceiling.','stretch',18],['Roll your shoulders back, slowly.','stretch',14],['March on the spot. Knees up!','waddle',18],['Shake out your hands and wrists.','greet',12],['Up on your toes, ten times.','done',18],['Look at the furthest thing you can see.','thinking',20],['Tip your head to one side, then the other.','peek',16],['Lean over and reach for your toes.','stretch',14],['Squeeze your shoulders up, then let go.','petted',12]];
function*moveTogether(n=3){label='moving with you';if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}const l=[MOVES[0],...MOVES.slice(1).sort(()=>Math.random()-.5)].slice(0,n);let stop=false;
  for(let i=0;i<l.length&&!stop;i++){const[t,a,s]=l[i];let skip=false;say(`${i+1} of ${l.length}\n${t}`,{secs:s,buttons:[[i<l.length-1?'Next':'Done',()=>skip=true],['Stop',()=>stop=skip=true]]});chirp([660+i*110,880+i*110]);P.set(a);for(let t=0;t<s&&!skip;t+=dt){P.step(dt);yield}hush()}
  if(stop)return;careDone('stretch');Show.ring(P.x,P.y-P.tall*.5,150*S.size,'#8fd6a8');say(pick(['There. Blood is moving again!','Good. Back to it, taller.','Nice moves!']),{secs:4});yield*play(P,'done',2)}
stretch=function*(){label='getting you to stand';const w=every('water')&&S.next.water<Date.now()+6e5;let go=false;
  yield*nudgeYou('stretch','stretch',w?`Up we get${you()}!\nStand, move a little, get some water.`:pick([`Time to move${you()}!\nOne minute, with me.`,'Legs!\nLet’s use them.',`You’ve been sitting a while${you()}.`]),[['Move with me',()=>go=true],[w?'Did both':'I stood up',()=>{careDone('stretch');if(w)careDone('water')}],['In 10 min',()=>{due('stretch',6e5);if(w)due('water',6e5)}]]);if(go)yield*moveTogether();else if(prio<3)yield*play(P,'greet')};
// ---- looking at your work, only when you ask ----
let looked=null,looking=null;
function lookAt(how,s){hush();looked=null;looking={at:now};post({t:'look',how,s,doing:doingNow()?.t||''});
  run((function*(){label='looking at your work';const G=looking;if(how=='window')say('Click the window I should read.',{secs:120,buttons:[['Never mind',()=>{if(looking==G)looking=null;post({t:'lookOff'})}]]});P.set('peek');while(looking==G&&!G.got&&now-G.at<18e4){if(G.reading&&P.anim!='thinking'){say('Reading…',{secs:60});P.set('thinking')}P.step(dt);yield}hush();const r=G.got;if(looking==G)looking=null;if(!r)return;
    if(!r.ok){say(r.say||'I couldn’t read that one.',{secs:8});yield*play(P,'error');return}say(r.next?`Next: ${r.next}`:r.fixes.length?`I found ${r.fixes.length==1?'one thing':r.fixes.length+' things'}.`:'Looks tidy to me!',{secs:40,buttons:[['Show me',()=>panel('home')],['Thanks',()=>heart()]]});chirp([880,1175]);yield*play(P,'greet')})(),3)}
N.look=r=>{if(!looking)return;if(r.reading){looking.reading=true;return}if(r.stop){looking=null;hush();return}const L=s=>clean(String(s||''),220);looking.got={ok:!!r.ok,say:L(r.say),title:L(r.title),doing:L(r.doing),next:L(r.next),fixes:(r.fixes||[]).slice(0,6).map(L).filter(Boolean),facts:L(r.facts),by:r.by||'',at:Date.now()};if(r.ok){looked=looking.got;status()}};

// ---- typing along: the Mac only tells us how many keys were pressed, never which. Your penguin taps once per key, six a second at most, so it stays light ----
let keyRun=0,taps=0;
const typingNow=()=>S.typing!==false&&keyRun>=5&&now-lastKey<1500&&P.stage!='egg';
function*typeAlong(){label='typing along with you';taps=0;P.set('typing');let side=0,down=0,rest=0;
  // It is silent, so it carries on in quiet and work mode too. Only full screen or a call sends it away.
  while(now-lastKey<4e3&&!pending.some(p=>!S.work&&!S.quiet||essential(p.k))&&!(hushed()&&!S.quiet)&&!(riding()&&!aboard)){
    if(down>0){if((down-=dt)<=0){P.f=side?0:2;rest=.07}}
    else if(rest>0)rest-=dt;
    else if(taps>0){taps--;side=1-side;P.f=side?1:3;down=.09}
    yield}
  keyRun=0;P.set('idle')}
