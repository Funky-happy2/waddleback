// The thinking behind starting, deadlines, promises and the day report. Pure functions shared by the pet and the panel.
const dayPlus=(n,from)=>{const d=from?new Date(from+'T12:00'):new Date;d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return dayKey(d.getTime())};
const liveTodo=t=>!t.done&&!(t.from&&t.from>dayKey());
const dayName=k=>k==dayKey()?'today':k==dayPlus(1)?'tomorrow':new Date(k+'T12:00').toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'});
const hrs=m=>{m=Math.round(m);return m<60?`${m} min`:`${m/60|0} h${m%60?` ${m%60} min`:''}`};
const isClosed=S=>S.closed==dayKey();

// ---- a first step so small it is hard to say no to: [two minutes, smaller, smallest] ----
const STEPS=[
  [/\b(e-?mails?|reply|respond|text back|write back|message|inbox)\b/i,['Open a reply and type the greeting and one line.','Open the message and read it once.','Just open the message.']],
  [/\b(slides?|presentation|deck|pitch)\b/i,['Make one slide with only a title.','Open the slides and look at the first one.','Just open the file.']],
  [/\b(essay|write|writing|draft|report|blog|paper|story|letter|proposal|thesis|chapter|post|cv|resume)\b/i,['Open the document and type one bad sentence.','Open the document and type a title.','Just open the document.']],
  [/\b(call|phone|ring)\b/i,['Find the number and write down the one thing you need to ask.','Find the number.','Pick up your phone.']],
  [/\b(study|revise|revision|exam|learn|homework|course|lecture|test)\b/i,['Open your notes and read the first half page.','Open your notes at the right page.','Put your notes in front of you.']],
  [/\b(read|book chapter|article)\b/i,['Read the first paragraph.','Open it at the right page.','Put it in front of you.']],
  [/\b(clean|tidy|laundry|dishes|wash|unpack|declutter)\b/i,['Pick up five things and put them away.','Pick up one thing.','Stand up.']],
  [/\b(tax(es)?|invoices?|pay|bills?|expenses?|forms?|apply|application|insurance|renew|bank)\b/i,['Open the page and fill in just your name.','Find the page or the paper you need.','Write down which website it is on.']],
  [/\b(book|appointment|dentist|doctor|reserve)\b/i,['Open the booking page and look at the first free time.','Find the booking page or the number.','Write down which day would suit you.']],
  [/\b(code|coding|bug|debug|deploy|refactor|website|feature|app|fix)\b/i,['Open the project and write one comment saying what has to change.','Open the project at the right file.','Just open the project.']],
  [/\b(design|draw|sketch|logo|edit|video|photo)\b/i,['Make one ugly version, on purpose.','Open the file and put one shape in it.','Just open the file.']],
  [/\b(gym|run|exercise|workout|yoga|walk|stretch)\b/i,['Put your shoes on.','Find your shoes.','Stand up.']],
  [/\b(buy|order|shop|shopping|groceries|gift)\b/i,['Write down the three things you need most.','Write down one thing you need.','Open the shop’s page.']],
  [/\b(plan|organi[sz]e|decide|research|figure out|think|sort)\b/i,['Write three words about it. Any three.','Write down the question you need to answer.','Open an empty note.']]];
const stepsFor=t=>(STEPS.find(s=>s[0].test(t))||[0,['Open the one thing you need for it.','Find where it is.','Write down what “done” looks like, in five words.']])[1];

// ---- break it up: four small steps, in the order you would do them ----
const BREAKS=['Open a reply and write what you want to say in one line|Write the rest, short and plain|Read it once, out loud|Send it',
  'List one title for each slide|Fill in the slides, rough|Add only the pictures you need|Run through it once',
  'Write three bullet points: what it has to say|Write an ugly first draft|Fix the big problems|Read it once more and send or save it',
  'Write down the one thing you need from the call|Find the number|Make the call|Note what was agreed',
  'List the topics|Study the hardest topic first|Test yourself without the notes|Go over what you missed',
  'Skim the headings|Read the first half|Read the rest|Write three lines about it',
  'Pick one spot to start with|Throw away what is rubbish|Put everything else back|Wipe it down',
  'Gather the papers and logins|Fill in the easy parts|Do the hard parts|Check it and send it',
  'Find the booking page or number|Pick two times that suit you|Book it|Put it in your calendar',
  'Write down what should happen when it works|Find where the problem or change is|Make the smallest change|Try it and fix what breaks',
  'Collect two examples you like|Make a rough version|Improve the weakest part|Export it and share it',
  'Put your kit on|Warm up for five minutes|Do the main part|Cool down and have some water',
  'List what you need|Check what you already have|Order or buy it|Put it away',
  'Write down the question|Collect what you already know|List two or three options|Pick one and write the next action'];
const breakDown=t=>{const i=STEPS.findIndex(s=>s[0].test(t));return(i<0?'Write down what done looks like|Do the easiest part|Do the main part|Check it and finish':BREAKS[i]).split('|')};
const nextStep=t=>(t?.sub||[]).find(s=>!s.done);

// ---- the day on a clock: your things in the free time between meetings, with short breaks ----
const LENGTHS=[15,25,45,60,90];
function layDay(list,events,from,end){const ceil=t=>Math.ceil(t/3e5)*3e5,set=list.filter(b=>b.at).map(b=>({...b,from:b.at,to:b.at+b.m*6e4,late:false})),
  busy=[...(events||[]).filter(e=>!e.all),...set.map(b=>({start:b.from,end:b.to}))].filter(e=>e.end>from).sort((a,b)=>a.start-b.start);let t=ceil(from);
  const free=list.filter(b=>!b.at).map(b=>{const len=b.m*6e4;for(const e of busy)if(t<e.end&&t+len>e.start)t=ceil(e.end);const x={...b,from:t,to:t+len,late:t+len>end};t+=len+(b.m>=45?10:5)*6e4;return x});
  return[...set,...free].sort((a,b)=>a.from-b.from)}
const atToday=t=>t.at&&dayKey(t.at)==dayKey()?t.at:0;
function dayList(S,busy){const pl=planOf(S,busy),out=[],live=(S.todos||[]).filter(liveTodo);
  const rank=t=>t.id==S.first?0:pl[t.id]?1:2;
  for(const t of live.filter(atToday))out.push({id:t.id,m:t.est||25,at:t.at});
  for(const t of[...live.filter(t=>!atToday(t))].sort((a,b)=>rank(a)-rank(b)||(a.due||'9').localeCompare(b.due||'9'))){const x=pl[t.id];if(x&&!x.today)continue;
    let left=x?x.today:t.est?Math.min(t.est,60):25;while(left>0&&out.length<10){const m=left>60?50:LENGTHS.find(l=>l>=left)||60;out.push({id:t.id,m});left-=m}}
  const tr=(S.trips||[]).find(t=>t.stops.some(s=>!s.done)),st=tr&&tr.stops.find(s=>!s.done);
  if(st&&out.length<10&&!live.some(t=>t.stop==st.id))out.push({trip:tr.id,stop:st.id,t:st.t,m:25});
  return out}
const blockName=(S,b)=>{if(!b.id)return b.t;const t=(S.todos||[]).find(t=>t.id==b.id);if(!t)return b.t||'';const n=nextStep(t);return n?`${t.t}: ${n.t}`:t.t};
const blockDone=(S,b)=>b.done||(b.id?!(S.todos||[]).some(t=>t.id==b.id&&!t.done):(S.trips||[]).some(t=>t.id==b.trip&&t.stops.some(s=>s.id==b.stop&&s.done)));
const daySched=S=>S.sched?.day==dayKey()?S.sched.blocks:null;

// ---- deadlines: spread what is left over the days that have room, and finish a day early when possible ----
const roomOn=(S,busy,k)=>{const full=Math.max(60,((S.dayEnd||18)-(S.dayStart||9))*60),b=(busy||{})[k]||0;return Math.max(0,Math.min(300,(full-b)*.6))};
const isWeekend=k=>[0,6].includes(new Date(k+'T12:00').getDay());
function planOf(S,busy){const today=dayKey(),used={},out={},pd=S.planDay?.day==today?S.planDay:{at:{},want:{}};
  for(const t of(S.todos||[]).filter(t=>!t.done&&t.due&&t.est).sort((a,b)=>a.due<b.due?-1:1)){
    const spent=t.spent||0,at0=pd.at[t.id]??spent,doneToday=spent-at0,fixed=pd.want[t.id];let left=Math.max(0,t.est-spent);
    const all=[];for(let k=today,i=0;i<400&&(k<t.due||!i);i++,k=dayPlus(i))all.push(k);
    const wk=all.filter(k=>!isWeekend(k)||S.weekends);let days=wk.length?wk:all;const plan={};
    if(fixed!=null){const w=Math.max(0,Math.min(left,fixed-doneToday));plan[today]=w;used[today]=(used[today]||0)+w;left-=w;days=days.filter(k=>k!=today)}
    const room=k=>Math.max(0,roomOn(S,busy,k)-(used[k]||0));
    for(let pass=0;pass<40&&left>0;pass++){const open=days.filter(k=>room(k)-(0)>=5);if(!open.length)break;const share=Math.max(5,Math.ceil(left/open.length/5)*5);let moved=0;
      for(const k of open){const n=Math.min(share,room(k),left);if(n<=0)continue;plan[k]=(plan[k]||0)+n;used[k]=(used[k]||0)+n;left-=n;moved+=n}if(!moved)break}
    out[t.id]={t,plan,today:Math.round(plan[today]||0),doneToday,want:fixed??Math.round(plan[today]||0),left:Math.max(0,t.est-spent),short:Math.round(left),late:t.due<today}}
  return out}

// ---- what did I agree to? Works on this Mac; nothing is sent anywhere. ----
function promisesIn(text){const out=[];for(let s of String(text).replace(/\r/g,'').split(/(?<=[.!?;])\s+|\n+|,?\s+(?:and|then|but)\s+(?:then\s+)?(?=(?:i(?:['’]ll| will| can|['’]m going to| need to| have to)|(?:can|could|would|will) you)\s)/i)){s=s.replace(/^\s*(?:[-*•>]+\s*)?(?:[A-Z][\w.' -]{0,24}:\s+)?/,'').trim();if(s.length<6||s.length>300)continue;
  const no=/\b(i (?:won'?t|will not|can'?t|cannot)|i'?ll (?:be|see you|think|let you know if|never|miss|probably)|thank you|thanks for|would you like|could you believe|please (?:see|find|note|feel free|let me know|don'?t hesitate)|let me know)\b/i;
  const me=s.match(/\b(?:i'?ll|i will|i'?m going to|i am going to|i can|i promise(?: to|d to)?|i need to|i have to|i should|i owe you|let me|i'?d be happy to|happy to)\s+(?:(?:also|just|then|definitely|quickly|try to|make sure (?:to|i))\s+)*(.+)/i),
    you=s.match(/\b(?:can|could|would|will) you\s+(?:(?:please|also|just|kindly|maybe)\s+)*(.+)/i)||s.match(/\b(?:we need you to|need you to|don'?t forget to|remember to|make sure (?:to|you))\s+(.+)/i)||s.match(/\bplease\s+(.+)/i);
  const m=no.test(s)?null:me||you;if(!m)continue;let t=m[1].replace(/[\s.!?,;:]+$/,'').replace(/\s+(?:if|when) (?:that'?s|it'?s|you have|possible).*$/i,'').replace(/,?\s+(?:please|thanks|thank you|ok|okay)$/i,'').trim();
  if(t.split(/\s+/).length<2||/^(?:be|see|know|say|understand|agree|imagine)\b/i.test(t))continue;t=me?t.replace(/\byours?\b/gi,'their').replace(/\byou\b/gi,'them'):t.replace(/\bmy\b/gi,'their').replace(/\b(me|us)\b/gi,'them').replace(/\bour\b/gi,'their');t=t[0].toUpperCase()+t.slice(1);if(!out.includes(t))out.push(t)}return out.slice(0,12)}
const looksPasted=s=>s.length>90&&promisesIn(s).length>0;

// ---- where the day went ----
const distracting=(S,n)=>{const l=String(n).toLowerCase(),g=S.guard||{};return(g.apps||[]).some(a=>a.toLowerCase()==l)||(g.sites||[]).some(s=>l==s||l.endsWith('.'+s))};
function dayReport(S,k=dayKey()){const u=(S.use||{})[k]||{m:{},sw:0,best:0},d=(S.log||{})[k]||{},rows=Object.entries(u.m).sort((a,b)=>b[1]-a[1]),total=rows.reduce((a,r)=>a+r[1],0),away=rows.filter(r=>distracting(S,r[0])).reduce((a,r)=>a+r[1],0);
  return{rows,total,away,sw:u.sw||0,best:u.best||0,perHour:total>=30?Math.round((u.sw||0)/(total/60)):0,d}}
// One suggestion, never a list. The first that fits wins. [text, button, command]
function advice(S,k=dayKey()){const r=dayReport(S,k),g=S.guard||{},big=r.rows.find(x=>distracting(S,x[0]));
  if(r.total<30&&!r.d.focus&&!r.d.done)return null;
  if(big&&big[1]>=45)return[`${big[0]} took ${hrs(big[1])}. Tomorrow I can step in after 10 minutes of it.`,'Do that',{c:'patch',p:{rescue:true,rescueMin:10}}];
  if(r.perHour>=40)return[`You switched apps about ${r.perHour} times an hour. Try one focus session before you open your messages.`,'Remind me at '+(S.dayStart||9)+':00',{c:'early'}];
  if(!(r.d.focus>=25))return['No long focus session today. One before lunch changes the whole day.','Remind me at '+(S.dayStart||9)+':00',{c:'early'}];
  if(!r.d.rest&&!r.d.stretch)return['You never took a break. Short breaks keep the afternoon usable.','Remind me every hour',{c:'patch',p:{stretchMin:60}}];
  return['That was a solid day. Do the same thing tomorrow.','',null]}
