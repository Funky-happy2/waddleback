// The download button reads download.js, which release.sh writes.
const DL=window.DOWNLOAD;
const $=s=>document.querySelector(s),f=$('#pet');let N,Show,m={x:-99,y:-99},sy=scrollY,ready=false,was;
if(DL){$('#dl').href=DL.file;$('#dl').textContent='Download free for Mac';$('#dlS').append(` Version ${DL.version}, ${DL.size}.`);$('#extra').hidden=DL.checked;if(DL.win){$('#dlw').href=DL.win;$('#dlw').hidden=false;$('#dlS').append(` Windows: ${DL.winSize}.`)}}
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
