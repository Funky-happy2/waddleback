// Snowmail on the screen: a friend's penguin walks in with the note. Notes wait until focus sessions and calls are over.
let postbag=[];
const FROM=v=>v.from?`${v.from}'s ${v.name}`:v.name;
N.post=v=>{if(P.stage=='egg')return;
  if(v.k=='sent'){if(v.what=='fish'&&purse(S)>0){S.spent++;save()}fx(v.what=='fish'?FISH(26):ENVELOPE,P.x,P.y-P.tall*.8,{dx:140,dy:-120,ms:1500});chirp([880,1320],.04);if(v.what!='wave'&&v.to&&prio<2&&!T.focus&&!hushed()&&!guest){hush();run(carry(clean(v.to,20),v.what),2)}return}
  if(v.k=='bad'||v.k=='notmine'||v.k=='mine'||v.k=='already'){hush();say({bad:'I couldn’t read that Snowmail. Ask them to send it again.',notmine:'That Snowmail is for somebody else, so I can’t open it.',mine:'That’s your own invitation. Send it to a friend!',already:`You and ${clean(v.name,20)} are friends already.`}[v.k],{secs:9});return}
  v.name=clean(v.name,20)||'Friend';
  if(v.k=='friends'||v.k=='yes'){bump('friend');queue('pal'+v.name,()=>newPal(v));return}
  v.from=clean(v.from,20);v.colour=cleanColour(v.colour);v.outfit=cleanOutfit(v.outfit);v.m=String(v.m||'').slice(0,500);
  if(v.k=='fish'){S.fish++;save()}if(v.k!='hi')bump('post');if(v.here&&v.k!='snow'){heart();return}
  postbag.push(v)};
// Several notes from one friend arrive in one visit.
function postRound(){if(!postbag.length||T.focus=='focus'&&!T.paused||hushed()||guest||pending.some(p=>p.k=='post')||I.idle>120)return;const id=postbag[0].pal,l=postbag.filter(v=>v.pal==id);postbag=postbag.filter(v=>v.pal!=id);queue('post',()=>snowmail(l))}
setInterval(()=>{try{postRound()}catch{}},1000);
const ENVELOPE=`<svg width="30" height="22" viewBox="0 0 15 11" shape-rendering="crispEdges"><path d="M0 0h15v11h-15z" fill="#1b2233"/><path d="M1 1h13v9h-13z" fill="#fff8ec"/><path d="M1 1h2v1h1v1h1v1h1v1h3v-1h1v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v1h-1v1h-5v-1h-1v-1h-1v-1h-1v-1h-1z" fill="#d9c9a8"/><path d="M7 4h1v1h1v1h-1v1h-1v-1h-1v-1h1z" fill="#d9573f"/></svg>`;
function*newPal(v){label='celebrating';say(`${v.name} is our friend now!`,{secs:10,buttons:[['Send a Snowmail',()=>panel('mail')],['Yay']]});chirp([784,988,1175]);for(let i=0;i<4;i++)heart();yield*play(P,'done',2)}
function*snowmail(l){prio=2;const v=l.at(-1);label=`reading Snowmail from ${v.name}`;if(P.on!=null){P.vy=-240;yield*drop(0);prio=2}
  const side=P.x>W.w/2?-1:1;guest=new Pen({x:side>0?W.w+90:-90,y:ground(),stage:v.stage,colour:v.colour,outfit:v.outfit});const G=guest;
  const tread=function*(to,sp){G.dir=to>G.x?1:-1;G.set('waddle');while(Math.abs(G.x-to)>3){G.x+=Math.sign(to-G.x)*Math.min(sp*S.size*dt,Math.abs(G.x-to));G.step(dt);P.step(dt);G.y=ground();yield}},stay=function*(max){G.set('idle');P.set('idle');for(let t=0;bub&&t<max;t+=dt){P.step(dt);G.step(dt);yield}};
  try{P.set('idle');face(P,G.x);chirp([988,1319,1568],.05);yield*tread(P.x+side*((P.half+G.half)*1.12+26*S.size),150);G.dir=-side;
    if(v.k=='hi'){say(`Hi! I'm ${FROM(v)}. Can we be friends?${v.m?String.fromCharCode(10)+v.m:''}`,{secs:90,who:G,buttons:[['Yes please',()=>post({t:'post',do:'yes',id:v.pal})],['No thanks',()=>post({t:'post',do:'no',id:v.pal})],['Later']]});G.set('greet');yield*play(G,'greet',2);yield*stay(90)}
    else for(const n of l){if(n.k=='msg'){fx(ENVELOPE,G.x-15,G.y-G.tall*1.1,{dy:-34,ms:1300});const last=n===v;say(`${FROM(n)}:\n${n.m}`,{secs:last?90:30,who:G,buttons:last?[['Reply',()=>panel('mail:'+n.pal)],['♥',()=>{post({t:'post',do:'send',id:n.pal,k:'msg',m:'♥'});post({t:'post',do:'seen',id:n.pal});heart(G)}],['Got it',()=>post({t:'post',do:'seen',id:n.pal})]]:[['Next']]});yield*stay(90)}
      else if(n.k=='fish'){say(`${FROM(n)} brought us a fish!`,{secs:6,who:G});yield*play(G,'givePebble');fx(FISH(30),P.x-15,P.y-P.tall*1.05,{dy:-40,ms:1700});heart();yield*play(P,'receivePebble')}
      else if(n.k=='wave'){say(`${FROM(n)} says hi!`,{secs:6,who:G});heart(G);yield*play(G,'greet',3);yield*play(P,'greet',2)}
      else{say('Snowball!',{secs:3,who:G});yield*play(G,'done');Show.burst(P.x,P.y-P.tall*.6);Show.snow(150);chirp([300,200],.07);yield*play(P,'error');say(`${FROM(n)} got us!`,{secs:7,buttons:[['Throw one back',()=>post({t:'post',do:'send',id:n.pal,k:'snow'})],['Ha!']]});yield*stay(8)}}
    if(v.k!='hi')post({t:'post',do:'get'});hush();G.set('greet');yield*play(G,'greet');yield*tread(side>0?W.w+100:-100,120)
  }finally{Show.snow(S.snow?snowRate():0);G.cv.remove();guest=null}}
