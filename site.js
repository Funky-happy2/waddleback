// The download button reads download.js, which release.sh writes.
const DL=window.DOWNLOAD;
const $=s=>document.querySelector(s),f=$('#pet');let N,Show,m={x:-99,y:-99},sy=scrollY,ready=false,was;
// A download is stored as pieces: fetch them in order, join them and save one file.
async function joined(b,parts,name){const was=b.textContent;if(b.dataset.busy)return;b.dataset.busy=1;
  try{const got=[];for(const[i,p]of parts.entries()){b.textContent=`Getting it… ${Math.round(i/parts.length*100)}%`;const r=await fetch(p);if(!r.ok)throw 0;got.push(await r.blob())}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(got,{type:'application/octet-stream'}));a.download=name;document.body.append(a);a.click();a.remove();b.textContent=was}
  catch{b.textContent='That didn’t work. Try again'}
  delete b.dataset.busy}
function button(id,d,label){const b=$(id);b.href='#get';b.textContent=label;b.hidden=false;b.addEventListener('click',e=>{e.preventDefault();joined(b,d.parts,d.name)})}
if(DL){button('#dl',DL,'Download free for Mac');$('#dlS').append(` Version ${DL.version}, ${DL.size}.`);$('#extra').hidden=DL.checked;
  if(DL.win){button('#dlw',DL.win,'Download free for Windows');$('#dlS').append(` Windows: ${DL.win.size}.`)}}
const perches=()=>[...document.querySelectorAll('[data-perch]')].map((e,i)=>({z:+getComputedStyle(e).zIndex||0,r:e.getBoundingClientRect(),i})).filter(p=>p.r.bottom>0&&p.r.top<innerHeight).sort((a,b)=>b.z-a.z).map(p=>[p.i+1,Math.round(p.r.left),Math.round(p.r.top),Math.round(p.r.width),Math.round(p.r.height)]);
const wins=()=>{if(!ready)return;const d=sy-scrollY;sy=scrollY;if(d)Show.shift(d);N.wins(perches(),false)},screen=()=>ready&&N.screen({w:innerWidth,h:innerHeight,top:0,ground:innerHeight-4});
// A teaser, not the app: the penguin lives on the page, but nothing here can be clicked or played.
window.fromPet=o=>{
  if(o.t!='ready')return;
  N=f.contentWindow.N;Show=f.contentWindow.Show;ready=true;screen();wins();setTimeout(()=>Show.parade(6,1),2200);
  setInterval(()=>N.tick(Math.round(m.x),Math.round(m.y),0,0,0,0),100);
  setInterval(()=>{const hero=scrollY<innerHeight*.75;if(hero!=was){was=hero;Show.sky(0,hero?.42:0);Show.snow(hero?50:0)}},400)};
addEventListener('pointermove',e=>{m={x:e.clientX,y:e.clientY}});
addEventListener('scroll',wins,{passive:true});addEventListener('resize',()=>{screen();wins()});addEventListener('load',wins);
