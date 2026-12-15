// Levels, presents, daily goals, the pebble shop and badges. Shared by the pet, the panel and Settings.
// House rules: nothing is ever taken away, nothing is for sale, and missing a day costs nothing.
const ITEM={beanie:'Beanie',bobble:'Bobble hat',party:'Party hat',crown:'Crown',flower:'Flower',scarfRed:'Red scarf',scarfStripe:'Striped scarf',bowtie:'Bow tie',cap:'Cap',bucket:'Bucket hat',sailor:'Sailor hat',glasses:'Classic glasses',gRound:'Thin round glasses',gAmber:'Amber glasses',gForest:'Green glasses',backpack:'Blue backpack',rucksack:'Teal rucksack',satchel:'Satchel',sling:'Sling bag'};
const STARTERS=['beanie','scarfRed','glasses','backpack'],PRIZES=Object.keys(ITEM).filter(i=>!STARTERS.includes(i));
const slotOf=i=>HEADWEAR.includes(i)?'head':NECK.includes(i)?'neck':GLASSES.includes(i)?'glasses':'back',owns=(S,i)=>!!S.unlockAll||STARTERS.includes(i)||(S.own||[]).includes(i);
const xpFor=l=>Math.min(300,40+25*(l-1));                        // points from level l to the next
const levelOf=xp=>{let l=1;while(xp>=xpFor(l)){xp-=xpFor(l);l++}return{l,at:xp,of:xpFor(l)}};
// Pebbles buy everything. `fish` holds pebbles earned by doing things and `pebbles` the bonus pebbles (and the nest's size).
const purse=S=>Math.max(0,(S.fish||0)+(S.pebbles||0)-(S.spent||0)),coins=n=>`${n} pebble${n==1?'':'s'}`;

// ---- three small goals a day, the same three all day ----
const GOALS=[['done',3,'Tick off 3 to-dos'],['focus',25,'Focus for 25 minutes'],['water',4,'Drink 4 glasses of water'],['stretch',2,'Stand up twice'],['rest',1,'Take a proper break'],['fed',1,'Feed me a snack'],['pet',1,'Pet me'],['done',1,'Finish one thing'],['breathe',1,'Breathe with me']];
function goalsFor(day){let h=0;for(const c of day)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const big=[GOALS[0],GOALS[1]],small=[GOALS[2],GOALS[3],GOALS[4]],fun=[GOALS[5],GOALS[6],GOALS[8]];h^=h>>>13;return[big[h%2],small[(h>>>3)%3],fun[(h>>>7)%3]]}
const goalList=(S,day=dayKey())=>goalsFor(day).map(([k,n,t])=>({k,n,t,at:Math.min(n,((S.log||{})[day]||{})[k]||0)}));

// ---- badges: [id, name, how, value, target] ----
const BADGES=[['fish','First snack','Feed me',S=>S.fed,1],['ten','Getting going','Finish 10 to-dos',S=>S.tot.done,10],['hundred','Unstoppable','Finish 100 to-dos',S=>S.tot.done,100],['five','Legend','Finish 500 to-dos',S=>S.tot.done,500],
  ['hour','First hour','Focus for 1 hour',S=>S.tot.focus/60,1],['tenh','Deep diver','Focus for 10 hours',S=>S.tot.focus/60,10],['fifty','Emperor of focus','Focus for 50 hours',S=>S.tot.focus/60,50],['clean','Eyes on the prize','Finish 5 focus sessions without drifting off',S=>S.tot.clean,5],
  ['igloo','Home sweet home','Finish an igloo',S=>S.blocks,12],['water','Well watered','Drink 50 glasses of water',S=>S.tot.water,50],['stand','Happy legs','Stand up 50 times',S=>S.tot.stretch,50],['days','Good days','Finish all three goals on 7 days',S=>S.tot.full,7],
  ['grown','All grown up','Raise me to an adult',S=>S.stage=='adult'?1:0,1],['trips','Explorer','Collect 5 postcards',S=>(S.cards||[]).length,5],['decor','Decorator','Put 4 things in my home',S=>Object.keys(S.decor||{}).length,4],['post','Pen pals','Get a Snowmail from a friend',S=>S.tot.post,1],
  ['aim','Goal getter','Reach a goal you set',S=>S.tot.aim,1],['roll','On a roll','Keep a habit 4 weeks in a row',S=>S.tot.roll,4],['snow','Master builder','Build 3 snowmen',S=>S.tot.snow,3],['pop','Pop star','Pop 100 bubbles',S=>S.tot.pop,100]];
const BICON={fish:'#6db3d6',ten:'#ff9f43',hundred:'#ff9f43',five:'#e0b02e',hour:'#8c7bbd',tenh:'#8c7bbd',fifty:'#e0b02e',clean:'#5d9c8f',igloo:'#9fd0e6',water:'#4a93ba',stand:'#5d9c8f',days:'#e58fa6',grown:'#666882',trips:'#c98399',decor:'#8a6a58',post:'#e58fa6',aim:'#ff9f43',roll:'#4a93ba',snow:'#6db3d6',pop:'#c98399'};
// Small medal pictures, drawn on a 16 by 16 grid.
const GLYPH={aim:'M7 4h2v1h2v2h1v2h-1v2h-2v1h-2v-1h-2v-2h-1v-2h1v-2h2zM7 7v2h2v-2z',roll:'M4 9h2v3h-2zM7 7h2v5h-2zM10 4h2v8h-2z',snow:'M6 3h4v3h-4zM5 7h6v5h-6z',pop:'M4 6h4v4h-4zM9 4h2v2h-2zM9 9h3v3h-3z',fish:'M3 7h1v1h1v-1h1v-1h5v1h1v1h1v1h-1v1h-1v1h-5v-1h-1v-1h-1v1h-1z',ten:'M4 8h2v1h1v1h1v-1h1v-1h1v-1h1v-1h1v2h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z',hour:'M5 4h6v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h-6v-1h1v-1h1v-1h1v-2h-1v-1h-1v-1h-1z',clean:'M3 8h1v-1h1v-1h6v1h1v1h1v1h-1v1h-1v1h-6v-1h-1v-1h-1zM7 7v3h2v-3z',igloo:'M3 12v-3h1v-2h2v-1h4v1h2v2h1v3h-3v-2h-1v-1h-2v1h-1v2z',water:'M7 4h2v2h1v1h1v3h-1v1h-1v1h-2v-1h-1v-1h-1v-3h1v-1h1z',stand:'M7 3h2v2h-2zM5 6h6v1h-1v2h-1v4h-1v-3h-1v3h-1v-4h-1v-2h-1z',days:'M4 5h3v1h2v-1h3v1h1v2h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-2h1z',grown:'M4 11v-5h1v1h1v1h1v-3h2v3h1v-1h1v-1h1v5z',trips:'M7 3h2v3h3v1h1v2h-1v1h-3v3h-2v-3h-3v-1h-1v-2h1v-1h3z',decor:'M8 3h1v1h1v1h1v1h-1v1h1v1h1v1h-2v1h2v1h-3v2h-2v-2h-3v-1h2v-1h-2v-1h1v-1h1v-1h-1v-1h1v-1h1v-1z',post:'M3 5h10v6h-10zM4 6v1h1v1h1v1h1v1h2v-1h1v-1h1v-1h1v-1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1z'};
for(const[a,b]of[['hundred','ten'],['five','grown'],['tenh','hour'],['fifty','grown']])GLYPH[a]=GLYPH[b];
const medal=(id,on)=>`<svg viewBox="0 0 16 16" width="40" height="40" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1h-6v-1h-2v-1h-1v-1h-1v-2h-1v-6h1v-2h1v-1h1v-1h2z" fill="${on?'#1b2233':'#8891a366'}"/><path d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1h-6v-1h-2v-1h-1v-2h-1v-6h1v-2h1v-1h2z" fill="${on?BICON[id]:'#8891a333'}"/><path d="${GLYPH[id]}" fill="${on?'#fff8ec':'#8891a388'}"/></svg>`;

// ---- things for the home, bought with coins: [name, price, width, height, painter] ----
// Heights are in units of DK points; widths follow the pictures.
const DK=2.5;
const DECOR={flag:['Flag',8,44],lantern:['Lantern',12,52],pine:['Snowy pine',15,66],snowman:['Snowman',20,56],rack:['Fish rack',25,66],lights:['Party lights',30,56],fire:['Campfire',35,46],scope:['Telescope',40,66],tower:['Ice tower',60,124]};
for(const id in DECOR){const[n,p,h]=DECOR[id];DECOR[id]=[n,p,Math.round(h*ITEMS[id][0]/ITEMS[id][1]),h]}
// f flickers the flames and lit windows.
function drawDecor(c,id,f=0){return paintItem(c,id,(g,i)=>{const{width:w,height:h}=c;g.drawImage(i,0,f&&id=='fire'?-5:0,w,f&&id=='fire'?h+5:h);if(f&&id!='fire'){g.globalCompositeOperation='source-atop';g.fillStyle='#ffd98a26';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}})}
const PRESENT='<img src="art/i_present.webp" style="width:100%" draggable="false" alt="">';
