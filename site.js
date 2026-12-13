// The download button reads download.js, which release.sh writes.
const DL=window.DOWNLOAD;
const $=s=>document.querySelector(s),f=$('#pet');let N,Show,m={x:-99,y:-99},clicks=0,keys=0,sy=scrollY,ready=false,was;
if(DL){$('#dl').href=DL.file;$('#dl').textContent='Download free for Mac';$('#dlS').append(` Version ${DL.version}, ${DL.size}.`);$('#extra').hidden=DL.checked}
const heard=t=>$('#heard').textContent=t;
const perches=()=>[...document.querySelectorAll('[data-perch]')].map((e,i)=>({z:+getComputedStyle(e).zIndex||0,r:e.getBoundingClientRect(),i})).filter(p=>p.r.bottom>0&&p.r.top<innerHeight).sort((a,b)=>b.z-a.z).map(p=>[p.i+1,Math.round(p.r.left),Math.round(p.r.top),Math.round(p.r.width),Math.round(p.r.height)]);
const wins=()=>{if(!ready)return;const d=sy-scrollY;sy=scrollY;if(d)Show.shift(d);N.wins(perches(),false)},screen=()=>ready&&N.screen({w:innerWidth,h:innerHeight,top:0,ground:innerHeight-4});
window.fromPet=o=>{
  if(o.t=='ready'){N=f.contentWindow.N;Show=f.contentWindow.Show;ready=true;screen();wins();const w=f.contentWindow;w.addEventListener('mousemove',e=>{m={x:e.clientX,y:e.clientY}});
    const c=getComputedStyle(document.documentElement);setInterval(()=>N.tick(Math.round(m.x),Math.round(m.y),keys,clicks,0,0),33);
    setInterval(()=>{const hero=scrollY<innerHeight*.75;if(hero!=was){was=hero;Show.sky(0,hero?.42:0);Show.snow(hero?50:pressed('snow')?45:0)}},400);setTimeout(()=>Show.parade(6,1),2200)}
  if(o.t=='hit')f.style.pointerEvents=o.v?'auto':'none';
  if(o.t=='panel'||o.t=='settings')$(/^mail/.test(o.mode)?'#snowmail':o.mode=='rewards'?'#rewards':o.mode=='goals'?'#goals':'#does').scrollIntoView();
  if(o.t=='status'){mark('music',o.music);mark('focus',o.focus=='focus')}};
const btn=k=>$(`.keys [data-do=${k}]`),pressed=k=>btn(k)?.getAttribute('aria-pressed')=='true',mark=(k,v)=>btn(k).setAttribute('aria-pressed',!!v);
const HATS=[{head:'beanie',neck:'scarfRed'},{head:'party',glasses:'gRound'},{head:'sailor',neck:'bowtie'},{head:'crown'},{head:'bobble',neck:'scarfStripe',back:'rucksack'},{head:'cap',back:'satchel'},{}];let hat=0,said=0;const NOTES=[['msg','Lunch on Friday? I found a place with great fish.'],['snow',''],['msg','Thinking of you. Drink some water!'],['fish','']];
const toy=k=>()=>N.cmd({c:'toy',k}),DO={start(){heard('Say what you are putting off, or press “2 minutes, with you”.');N.cmd({c:'start',s:'Write the report'})},penalty(){heard('Drag the ball, then let go to shoot.');N.cmd({c:'game',k:'soccer'})},hoops(){heard('Drag the ball and throw it up into the hoop.');N.cmd({c:'game',k:'hoops'})},friends(){N.cmd({c:'friends'})},dream(){heard('Give Pip a moment to nod off.');N.cmd({c:'nap'})},ball:toy('ball'),snowman:toy('snowman'),bubbles:toy('bubbles'),fight(){heard('Click Pip to throw one back.');N.cmd({c:'toy',k:'fight'})},show(){N.cmd({c:'show'});setTimeout(()=>was=null,23e3)},feed(){N.cmd({c:'patch',p:{fish:9,food:40,foodAt:Date.now()}});N.cmd({c:'feed'});heard('In the app, finishing a to-do catches the fish.')},
  music(){N.cmd({c:'music'});heard(pressed('music')?'Pip is making this up as it goes. Nothing is a recording.':'')},focus(){N.cmd({c:'focus'});heard(pressed('focus')?'Pip will study until you press the button again.':'')},
  note(){const[t,v]=NOTES[said++%NOTES.length];N.post({k:t,pal:'demo',name:'Mochi',from:'Sam',colour:'mint',stage:'adult',outfit:{neck:'bowtie'},m:v});heard('Your friend writes it on their Mac. Their penguin walks it over to yours.')},
  gift(){f.contentWindow.eval('S.presents++;dropGift()');heard('Click it when it lands.')},
  breathe(){N.cmd({c:'breathe'})},come(){N.cmd({c:'come'})},hat(){N.cmd({c:'patch',p:{outfit:{head:'',neck:'',glasses:'',back:'',...HATS[hat++%HATS.length]}}})},snow(){const v=!pressed('snow');mark('snow',v);Show.snow(v?45:scrollY<innerHeight*.75?50:0);heard(v?'It settles on your real windows, until you move one.':'')}};
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-do]')?.dataset.do;if(k&&ready)DO[k]()});
for(const[k,v]of Object.entries({classic:'#666882',midnight:'#3d4568',cocoa:'#8a6a58',rose:'#c98399',mint:'#5d9c8f',lavender:'#8c7bbd',sky:'#6da3c9',snow:'#c3cbd8'})){const b=document.createElement('button');b.style.background=v;b.setAttribute('aria-label',k);b.onclick=()=>ready&&N.cmd({c:'patch',p:{colour:k}});$('.sw').append(b)}
addEventListener('pointermove',e=>{m={x:e.clientX,y:e.clientY}});addEventListener('pointerdown',()=>clicks++);addEventListener('keydown',()=>keys++);
addEventListener('scroll',wins,{passive:true});addEventListener('resize',()=>{screen();wins()});addEventListener('load',wins);
// the two example windows can be dragged, and their snow falls off
let top_=3;for(const w of document.querySelectorAll('.win'))w.querySelector('header').addEventListener('pointerdown',e=>{e.preventDefault();const r=w.getBoundingClientRect(),p=w.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,h=e.currentTarget;h.setPointerCapture(e.pointerId);w.style.zIndex=++top_;
  h.onpointermove=q=>{w.style.right='auto';w.style.left=Math.max(20-p.left,Math.min(innerWidth-r.width-20-p.left,q.clientX-dx-p.left))+'px';w.style.top=Math.max(-40,Math.min(p.height-90,q.clientY-dy-p.top))+'px';wins()};h.onpointerup=h.onpointercancel=()=>h.onpointermove=null});
