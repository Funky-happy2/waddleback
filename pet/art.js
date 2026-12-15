// Sprite loading, recolouring and drawing. Shared by the pet and the settings preview.
const CW=400,CH=312,BASE=300,K=2,PAD=64;   // strip cell size, ground line, pixels per point, spare room for tall hats
let META=null;const IMG={},cache=new Map();
const THEMES={classic:null,midnight:'#3d4568',cocoa:'#8a6a58',rose:'#c98399',mint:'#5d9c8f',lavender:'#8c7bbd',sky:'#6da3c9',snow:'#c3cbd8'};
const HEADWEAR=['beanie','bobble','party','crown','flower','cap','bucket','sailor'],NECK=['scarfRed','scarfStripe','bowtie'];
const GLASSES=['glasses','gRound','gAmber','gForest'],BAGS=['backpack','rucksack','satchel','sling'];
const PROPS=[...GLASSES,...GLASSES.map(g=>g+'_front'),...BAGS,'strapRucksack','strapSatchel','hpBand','hpLeft','hpRight','hpSide','pebble','heart','nestSmall','nestBig','eye_adult','eye_chick',...HEADWEAR,...NECK];
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function initArt(){META=await (await fetch('art/meta.json')).json();for(const st of['adult','chick']){const base=META.anims[st+'_idle'].head.reduce((a,h)=>a+h[2],0)/8,r=st=='chick'?55:81;for(const k in META.anims)if(k.startsWith(st+'_'))for(const h of META.anims[k].head){if(!h)continue;h[2]-=base;if(k=='adult_thinking'){const q=META.anims[k].head.indexOf(h);if(h[3]-h[0]>33){h[0]=h[3]-30;h[1]+=4}}if(/chick_(peek|chase|huddle)/.test(k)){h[0]=h[3]-r*.82;h[1]=h[4]-r*.22;h[2]=8}}}await Promise.all(PROPS.map(async p=>IMG[p]=await load(`art/p_${p}.webp`)))}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const colourOf=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:THEMES[c]||null;
function recolour(cv,colour){
  if(!colour)return;const g=cv.getContext('2d'),d=g.getImageData(0,0,cv.width,cv.height),p=d.data,t=hex(colour);
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;const r=p[i],gg=p[i+1],b=p[i+2],l=(r*3+gg*6+b)/10,c=b-r;
    if(l<58||c<5||c>72)continue;                       // keep outline, cream, orange and bright-blue props
    const k=l/104,w=Math.min(1,(l-58)/18)*Math.min(1,(c-4)/6);
    for(let j=0;j<3;j++)p[i+j]+=(Math.min(255,k<=1?t[j]*k:t[j]+(255-t[j])*(k-1)*.75)-p[i+j])*w;
  }
  g.putImageData(d,0,0);
}
// Returns a ready strip or null while it loads. Keeps only recently used strips in memory.
function strip(name,colour){
  const key=name+'|'+(colour||'');let e=cache.get(key);
  if(e){cache.delete(key);cache.set(key,e);return e.cv||null}
  e={cv:null,p:null};cache.set(key,e);
  e.p=load(`art/${name}.webp`).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);recolour(c,colour);e.cv=c}).catch(()=>cache.delete(key));
  for(const[k,v]of cache){if(cache.size<=14)break;if(v.cv&&k!==key){v.cv.width=0;cache.delete(k)}}
  return null;
}
const ready=async(name,colour)=>{strip(name,colour);await cache.get(name+'|'+(colour||''))?.p};
const NO_FACE=/huddle|study|fallAsleep|sleep|hatch|growUp|slideStart/,LYING=/_(slide|sleep)$/;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
// Tuck the head tuft under hats that cover it. White steam puffs are left alone.
function tuck(g,h,R,dir){const t=h[2]*.7*Math.PI/180,ux=Math.sin(t),uy=-Math.cos(t),x0=Math.max(0,h[0]-R*1.3|0),y0=Math.max(-PAD,h[1]-R*2|0),w=Math.min(CW-x0,R*3.2|0),H=Math.max(1,h[1]-y0-R*.3|0);
  const X=dir<0?CW-x0-w:x0,d=g.getImageData(X,y0+PAD,w,H),p=d.data;
  for(let j=0;j<H;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4;if(!p[q+3]||(p[q]>225&&p[q+1]>225&&p[q+2]>225))continue;const x=(dir<0?w-1-i:i)+x0-h[0],y=j+y0-h[1];if(Math.hypot(x,y)>R*.98&&x*ux+y*uy>R*.5)p[q+3]=0}
  g.putImageData(d,X,y0+PAD)}
// Outfit placement in head sizes, measured from the reference art: width, height, centre x, centre y, level-out angle for front views.
const FIT={beanie:[1.9,1.16,.02,-.84,9],bobble:[1.9,1.25,.02,-.94,9],party:[.9,.9,.22,-1.2,4],crown:[1.12,.6,.22,-1.03,4],flower:[.6,.54,-.4,-.74,0],
  scarfRed:[1.62,.8,0,.77,3],scarfStripe:[1.62,.8,0,.77,3],bowtie:[.83,.5,.2,.66,3],glasses:[1.38,.57,-.16,-.2,0],backpack:[1.21,1.24,-.82,.76,0],
  cap:[1.91,.79,.13,-.75,4],bucket:[1.79,.88,-.04,-.71,4],sailor:[1.62,.91,-.01,-.72,6],gRound:[1.26,.56,-.17,-.21,0],gAmber:[1.26,.47,-.17,-.22,0],gForest:[1.26,.56,-.17,-.21,0],
  rucksack:[1,1.21,-1.03,.93,0],strapRucksack:[.68,.62,-.66,.93,0],satchel:[1.09,.74,-.96,1.13,0],strapSatchel:[1.47,.53,-.18,.76,0],sling:[1.79,.91,-.01,1.01,0]};
// Headphones come in pieces: the arch goes over the head, the far cup behind it and the near cup over the ear. t is how far the head is turned.
function phones(g,h,R,t,st,name,lying){const u=R/81,turn=Math.asin(clampN(Math.abs(t),0,.98)),c=Math.cos(turn),side=t>.62,a=clampN(h[2]*(side||lying?.6:.35),-30,40);
  return over=>{g.save();g.translate(h[0],h[1]);g.rotate(a*Math.PI/180);g.scale(t<0?-u:u,u);const d=(i,x,y,w,H)=>g.drawImage(IMG[i],x-w/2,y,w,H);
    if(side){if(over)d('hpSide',-14,-82,62,124)}
    else if(t<.2){if(over){d('hpBand',0,-85,180,90);d('hpLeft',-85,-28,42,69);d('hpRight',85,-28,42,69)}}
    else if(!over)d('hpRight',85*c-2,-28,38,66);else{d('hpBand',-2,-85,180*c+6,90);d('hpLeft',-85*c,-28,42+22*(1-c)*2,69)}
    g.restore()}}
// look: {x,y} in -1..1 for eye direction, already mirrored for dir
function drawPenguin(g,name,f,dir,colour,outfit,look){
  const s=strip(name,colour);if(!s)return false;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH+PAD);g.setTransform(dir<0?-1:1,0,0,1,dir<0?CW:0,PAD);g.imageSmoothingQuality='high';
  const h=META.anims[name]?.head[f],st=name.startsWith('chick')?'chick':'adult',R=st=='chick'?55:81,o=outfit||{},egg=name=='hatch'||name=='growUp',lying=LYING.test(name)||/slideStart/.test(name)&&f>3||/fallAsleep/.test(name)&&f>5||/wake$/.test(name)&&f<4;
  const t=h?(h[3]-h[0])/R:0,front=t<.26,side=t>.66,tilt=h?clampN(h[2]*.5,-13,22):0;
  // How far round the head is turned: 0 up to three quarters, 1 fully side-on. Hats were drawn for the first, so they slide back on the second.
  const turn=clampN((t-.56)/.26,0,1),bd=META.anims[name]?.body?.[f]||(h?[h[0]-R*.8,h[0]+R*.8,h[1]+R,BASE]:null),chin=h?h[4]+R*.4:0;
  const put=(id,{img=id,ox=h[0],oy=h[1],dx=0,dy=0,k=1,sx=1,a=tilt,crop=1,at}={})=>{const q=FIT[id],i=IMG[img],w=R*q[0]*k*sx,H=R*q[1]*k;g.save();g.translate(ox,oy);g.rotate((a+(front?q[4]:0))*Math.PI/180);
    g.drawImage(i,0,0,i.width*crop,i.height,R*(at?at[0]:q[2]+dx)-w/2,R*(at?at[1]:q[3]+dy)-H/2,w*crop,H);g.restore()};
  // Bags hang on the measured back of the body, never under the ground. Straps stay below the chin.
  const lift=st=='chick'?/drink/.test(name)?-.5:-.12:0,back=h?clampN((bd[0]-(h[0]-R*(st=='chick'?1.14:1.1)))/R,-.3,.55):0;
  const bag=(id,o={})=>{const q=FIT[id],H=R*q[1];put(id,{ox:h[0]+R*(q[2]+back),oy:Math.min(h[1]+R*(q[3]+lift),bd[3]-H/2+R*.03),a:tilt*.25,at:[0,0],...o})};
  const on=h&&!egg,wide=bd?bd[1]-bd[0]:0;
  if(on&&!lying&&o.back&&o.back!='sling')bag(o.back);
  // Lying on its belly the bag rides on top of the back, tipped the same way as the body.
  const up=META.anims[name]?.top?.[f];
  if(on&&lying&&o.back&&up){const n=(up[2]-90)*Math.PI/180,d=R*FIT[o.back][0]*.26;
    if(o.back!='sling')put(o.back,{ox:up[0]+Math.cos(n)*d,oy:up[1]+Math.sin(n)*d,a:90+clampN(up[2],-40,5),at:[0,0],k:.86})}
  const hp=on&&o.head=='headphones'&&!name.endsWith('_listen')&&phones(g,h,R,t,st,name,lying);if(hp)hp(false);
  g.drawImage(s,f*CW,0,CW,CH,0,0,CW,CH);
  if(name.endsWith('_idle')){const e=IMG['eye_'+st],m=st=='chick'?3:4.5;
    for(const[x,y]of META.anims.__eyes[st][f]||[])g.drawImage(e,x-e.width/2+(look?.x||0)*m,y-e.height/2+(look?.y||0)*m*.8)}
  if(!on)return true;
  if(lying&&o.back=='sling'&&up)put('sling',{ox:up[0]+R*.12,oy:(up[1]+Math.min(bd[3],BASE))/2,a:62+clampN(up[2],-40,5)*.5,at:[0,0],k:clampN((Math.min(bd[3],BASE)-up[1])/R/1.75,.4,.62)});
  if(!lying){
    if(o.back=='rucksack')bag('strapRucksack');
    else if(o.back=='satchel')put('strapSatchel',{ox:bd[0]+wide*.48,oy:Math.min(Math.max(chin+R*.12,h[1]+R*(FIT.strapSatchel[3]+lift)),bd[3]-R*.3),a:tilt*.2,k:clampN(wide/R/1.62,.6,1),at:[0,0]});
    else if(o.back=='sling')bag('sling',{ox:(bd[0]+bd[1])/2,oy:Math.min(Math.max(chin+R*.2,h[1]+R*(FIT.sling[3]+lift)),bd[3]-R*.45),k:clampN(wide/R/1.85,.62,1)})}
  if(NECK.includes(o.neck)&&lying){const flat=/_slide$/.test(name)||/slideStart/.test(name)&&f>4,ch=st=='chick',n=flat?[-.5,ch?.5:.42,52,.62]:[ch?-.5:-.32,.74,14,ch?.6:.7];      // lying: round the neck, behind the cheek
    if(o.neck=='bowtie'){if(!flat)put('bowtie',{ox:h[3]-R*.1,oy:Math.min(h[4]+R*.5,BASE-R*.16),a:0,at:[0,0],k:.7})}
    else put(o.neck,{ox:h[0]+R*n[0],oy:Math.min(h[1]+R*n[1],BASE-R*(flat?.26:ch?.14:.2)),a:n[2]+h[2]*(flat?.3:0),at:[0,0],k:n[3]})}
  if(NECK.includes(o.neck)&&!lying){if(o.neck=='bowtie')put('bowtie',{ox:front?h[0]:Math.min(h[0]+R*.2,bd[1]-R*.44)-R*.1*turn,oy:Math.max(chin+R*.07,h[1]+R*.6),a:tilt*.2,at:[0,0],k:1-.2*turn});
    else put(o.neck,{dx:-.16*turn,dy:Math.max(0,(chin+R*.1-h[1])/R-.77)*.6,k:1-.08*turn,a:tilt*.3})}
  if(o.glasses&&!NO_FACE.test(name)){
    if(side)put(o.glasses,{ox:h[3]-R*(st=='chick'?.3:.36),oy:h[4]-R*.24,at:[.3,0],crop:.6,k:.95,a:tilt*.3});      // side-on: the near lens and the arm
    else put(o.glasses,{img:front?o.glasses+'_front':o.glasses,ox:h[3],oy:h[4],dx:front?.16:0,k:front?1.08:1,a:/thinking/.test(name)?-[2,12,18,21,16,12,7,5][f]:tilt*.5})}
  if(hp)hp(true);
  if(HEADWEAR.includes(o.head)&&!name.endsWith('_listen')){          // that pose already wears headphones
    if(/beanie|bobble|cap|bucket|sailor/.test(o.head))tuck(g,h,R,dir);
    put(o.head,{dx:(front&&/party|crown/.test(o.head)?-.2:0)-turn*(/party|crown/.test(o.head)?.42:o.head=='flower'?.1:.3),dy:turn*.05,a:tilt-turn*5})}
  return true;
}
// ---- penguin codes: a friend's penguin packed into text ----
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
const oneOf=(v,list,old)=>v===true?old:list.includes(v)?v:'';
const cleanOutfit=o=>({head:oneOf(o?.head,HEADWEAR),neck:oneOf(o?.neck,NECK),glasses:oneOf(o?.glasses,GLASSES,'glasses'),back:oneOf(o?.back,BAGS,'backpack')});
const cleanColour=c=>c in THEMES||/^#[0-9a-f]{6}$/i.test(c)?c:'classic';
function makeCode(S,msg){const o={n:S.name,f:S.you,c:S.colour,o:S.outfit,s:S.stage,m:clean(msg,80),i:crypto.randomUUID().slice(0,13)};
  return 'PIP1-'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function readCode(t){try{const m=/PIP1-([\w-]{10,1200})/.exec(t||'');if(!m)return null;
  const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  return{name:clean(o.n,20)||'Friend',from:clean(o.f,20),colour:cleanColour(o.c),outfit:cleanOutfit(o.o),stage:o.s=='chick'?'chick':'adult',msg:clean(o.m,80),id:clean(o.i,13)}}catch{return null}}

// ---- foods: all paid for with the coins you earn ----
const FOODS={fish:{name:'Fish',cost:1,fill:25},shrimp:{name:'Shrimp',cost:1,fill:18},squid:{name:'Squid',cost:2,fill:45},pop:{name:'Ice pop',cost:2,fill:15},cake:{name:'Cake',cost:4,fill:100}};
const FOOD_PIX={
  shrimp:['................','.....oooooo.....','...ooPPPPPPoo...','..oPPwPPPPPPPo..','..oPPPPooooPPo..','.oPPPPo....oPPo.','.oPooo......oko.','.oPPPo......ooo.','.oPPPPo.........','..oPPPPoo.......','..ooPPPPPooooo..','....ooPPPPPPPo..','......oooooPPPo.','...........oPo..','............o...','................'],
  squid:['.......oo.......','......oLLo......','.....oLLLLo.....','....oLLwLLLo....','...oLLwLLLLLo...','..oLLLLLLLLLLo..','..oooLLLLLLooo..','....oLLLLLLo....','....oLkLLkLo....','....oLLLLLLo....','...oLoLoLoLLo...','...oLoLoLoLoLo..','..oLo.oLoLo.oLo.','..oo..oLoLo..oo.','......oo.oo.....','................'],
  pop:['.....oooooo.....','....oBBBBBBo....','...oBwwBBBBBo...','...oBwBBBBBBo...','...oBwBBBBBBo...','...oBBBBBBBBo...','...oBBBBBBBBo...','...oWWWWWWWWo...','...oWWWWWWWWo...','...oWWWWWWWWo...','....oooooooo....','.......obo......','.......obo......','.......obo......','.......ooo......','................'],
  cake:['................','.......oo.......','......oYYo......','......oYko......','...oooooooooo...','..oWWWWWWWWWWo..','..oWWPWWWPWWWo..','..oooooooooooo..','..oBBBBBBBBBBo..','..oBBBBBBBBBBo..','..oWWWWWWWWWWo..','..oBBBBBBBBBBo..','..oBBBBBBBBBBo..','.oooooooooooooo.','.oWWWWWWWWWWWWo.','..oooooooooooo..']};
const FOOD_INK={o:'#1b2233',P:'#ff8f73',w:'#ffffff',k:'#1b2233',L:'#d9a3e0',B:'#7fc9ea',W:'#fdf3e3',b:'#c99a6b',Y:'#ffd35c'};
const COIN=(w=20)=>`<svg width="${w}" height="${w}" viewBox="0 0 12 12" shape-rendering="crispEdges"><path d="M4 0h4v1h2v1h1v2h1v4h-1v2h-1v1h-2v1H4v-1H2v-1H1V8H0V4h1V2h1V1h2z" fill="#1b2233"/><path d="M4 1h4v1h2v2h1v4h-1v2H8v1H4v-1H2V8H1V4h1V2h2z" fill="#ffc83d"/><path d="M4 2h3v1H4v1H3v3H2V4h1V3h1z" fill="#fff0b0"/><path d="M5 4h2v4H5z" fill="#c98a14"/></svg>`;
const foodArt=(k,w=28)=>k=='fish'||!FOOD_PIX[k]?FISH(w):`<svg width="${w}" height="${w}" viewBox="0 0 16 16" shape-rendering="crispEdges">${FOOD_PIX[k].map((row,y)=>[...row].map((c,x)=>FOOD_INK[c]?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${FOOD_INK[c]}"/>`:'').join('')).join('')}</svg>`;

// ---- food: fullness drops slowly over about a day and never below empty ----
const foodNow=S=>Math.max(0,Math.min(100,(S.food??70)-(Date.now()-(S.foodAt||Date.now()))/36e5*3.5)),GROWN=20;
const FISH=(w=28)=>`<svg width="${w}" height="${w*.6}" viewBox="0 0 20 12" shape-rendering="crispEdges"><path d="M6 1h7v1h3v1h2v1h1v3h-1v1h-2v1h-3v1H6V9H4V8H3v1H2v1H0V2h2v1h1v1h1V2h2z" fill="#1b2233"/><path d="M6 2h7v1h3v1h2v3h-2v1h-3v1H6V8H4V7H3v1H2v1H1V3h1v1h1v1h1V4h2z" fill="#6db3d6"/><path d="M6 6h11v1h-1v1h-3v1H6z" fill="#cfeaf6"/><path d="M14 4h2v2h-2z" fill="#1b2233"/><path d="M9 3h1v4H9z" fill="#4a93ba"/></svg>`;
const KINDS=[['lofi','Lofi beats'],['piano','Sleepy piano'],['deep','Deep focus'],['none','Only sounds']],AMB=[['rain','Rain'],['waves','Ocean'],['fire','Fireplace'],['wind','Snowy wind'],['steps','Steps in snow'],['drips','Water drops'],['pages','Turning pages'],['purr','Purring'],['night','Crickets'],['brown','Brown noise'],['white','White noise']];
const dayKey=t=>new Date(t||Date.now()).toLocaleDateString('en-CA');

// ---- repeating things typed in plain words: "water every 30 min", "stand up every hour", "pay Sam every Friday at 3pm" ----
const DAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'],spanText=m=>m%60?`${m} min`:m==60?'hour':`${m/60} hours`;
function repeatOf(s){
  const m=s.match(/\bevery\s+(?:(\d+(?:\.\d+)?|half an?|an?)\s*)?(minutes?|mins?|m|hours?|hrs?|h|day|weekday|morning|evening|sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?)\b/i)||s.match(/\b()(hourly|daily)\b/i);if(!m)return null;
  const u=m[2].toLowerCase(),at=s.match(/\bat\s+(\d{1,2})(?:[:.](\d\d))?\s*([ap])?\.?m?\b/i),sub=/^(m|h)/.test(u)&&!/^mo/.test(u);
  const tidy=t=>{t=t.replace(/\b(please|remind me to|remind me about|remind me|tell me to|set an? (timer|reminder) (to|for))\b/ig,' ').replace(/\s+/g,' ').trim().replace(/[\s,.]+$/,'');return t.charAt(0).toUpperCase()+t.slice(1)};
  if(sub){const q=(m[1]||'1').toLowerCase(),n=q.startsWith('half')?.5:parseFloat(q)||1,every=Math.round(n*(u[0]=='h'?60:1)),t=tidy(s.replace(m[0],' '));if(every<5||every>1440)return null;
    const care=/^(drink |have |some |a |glass of )*water( break)?$|^(drink|hydrate|stay hydrated)$/i.test(t)?'water':/^(stand|stand up|stretch|stand and stretch|stand up and stretch|get up|move)$/i.test(t)?'stretch':/^(take |have )?(a )?(short )?(break|rest|breaks)$/i.test(t)?'rest':'';
    return t?{care:every<=480?care:'',every,text:t,label:'every '+spanText(every)}:null}
  let h=u=='evening'?18:9,mi=0;if(at){h=+at[1];mi=+(at[2]||0);if(at[3])h=h%12+(at[3].toLowerCase()=='p'?12:0);else if(h>0&&h<7)h+=12;if(h>23||mi>59)return null}
  const t=tidy((at?s.replace(at[0],' '):s).replace(m[0],' ')),d=DAYS.indexOf(u.replace(/s$/,''));if(!t)return null;const days=u=='weekday'?[1,2,3,4,5]:d>=0?[d]:null,time=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');
  return{time,text:t,...(days?{days}:{}),label:whenText({time,days}).replace(/^[EW]/,c=>c.toLowerCase())}}
const clock=t=>{const[h,m]=t.split(':');return new Date(2020,0,1,h,m).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const whenText=r=>{const day=t=>dayKey(t)==dayKey()?'':new Date(t).toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'})+', ';
  return r.once?day(r.at)+new Date(r.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):r.every?'Every '+spanText(r.every):(!r.days?'Every day':r.days.length==5?'Weekdays':'Every '+DAYS[r.days[0]][0].toUpperCase()+DAYS[r.days[0]].slice(1))+' at '+clock(r.time)};
