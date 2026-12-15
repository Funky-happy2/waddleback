// Postcards the penguin brings back from expeditions. Scenes are drawn in code at 160x100 pixels.
const PLACES=[
 ['The Ice Shelf','ice','Slipped four times. Told everyone I was dancing.'],['Fjord of Echoes','mountain','I shouted your name. The mountain got it right first time.'],
 ['Puffin Point','cliff','Puffins are just penguins with a paint budget.'],['Hot Spring Hollow','spring','Stayed in too long. I am now slightly soup.'],
 ['Lantern Harbour','town','Traded a pebble for a very small sandwich.'],['The Palm Islands','beach','Sand is snow that has given up.'],
 ['Whisper Woods','forest','An owl asked who. I said me. We went on like that for hours.'],['Sleepy Volcano','volcano','It rumbled. I rumbled back. We are friends now.'],
 ['Moon Base Waddle','space','One small waddle for me.'],['Aurora Flats','aurora','The sky was showing off. I clapped politely.'],
 ['Big City','town','Wore a tie. Nobody asked questions.'],['Whale Bay','sea','A whale waved. I think. It might have been swimming.'],
 ['The Long Dune','desert','Slid down on my belly. Will be finding sand until spring.'],['Cloud Pass','mountain','Walked through a cloud. Tastes like nothing. Five stars.'],
 ['Iceberg Hotel','ice','Room service was a fish. No notes.'],['Coral Steps','sea','Everyone down there is so colourful. I felt underdressed.'],
 ['Cherry Grove','blossom','Petals landed on my head. I have decided this is my hat.'],['Lighthouse Rock','cliff','Counted the light 212 times. Very relaxing. Do recommend.'],
 ['Midnight Market','town','Bought you a pebble. Then kept it. Sorry.'],['Comet Ridge','space','Made a wish. It was about you. And snacks.'],
 ['Reindeer Crossing','aurora','They let me ride at the front.'],['Old Lava Road','volcano','Warm feet for the first time ever. Life changing.'],
 ['Mushroom Glade','forest','Sat on a mushroom. It was someone’s house. Apologised.'],['The Quiet Beach','beach','Did nothing all day. Thought of you doing things. Proud of you.']];
function scene(g,i){const[,k]=PLACES[i]||PLACES[0];let s=i*7919+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,Math.ceil(w),Math.ceil(h))};
  const sky={ice:['#a9dcf2','#c9ebf7','#e7f7fb'],mountain:['#8fc3e8','#b5daf0','#e3f1f5'],cliff:['#f6b98c','#f9d3a6','#fdeac8'],spring:['#9ccfc6','#bfe2d6','#e2f3e6'],town:['#2c2f5b','#4a4580','#8a6299'],beach:['#6fc8e6','#a3e0ef','#e0f6f2'],forest:['#8fcbb0','#b7dfc0','#e0f0d2'],volcano:['#5b3a5e','#a5505a','#f09a5d'],space:['#0f1230','#1a1e48','#2a2c62'],aurora:['#101c3d','#173056','#1f4a6b'],sea:['#79bfe6','#a6d8f0','#d6eff5'],desert:['#f2a65e','#f7c37f','#fce3b0'],blossom:['#bfe0f3','#dcebf6','#fbe9ef']}[k];
  sky.forEach((c,j)=>R(c,0,j*24,160,30));const dark=/town|space|aurora/.test(k);
  if(dark)for(let j=0;j<40;j++)R(rnd()>.7?'#fff6c9':'#c9d3f5',rnd()*160,rnd()*58,1,1);else if(!/volcano/.test(k)){R('#fff3bf',116,10,14,18);R('#fff3bf',114,12,18,14)}
  const hill=(c,y,a,f,st=2)=>{const o=rnd()*9;for(let x=0;x<160;x+=st){const h=y-Math.abs(Math.sin(x*f+o))*a;R(c,x,h,st,100-h)}},peak=(x,y,w,c,cap)=>{for(let r=0;r<w;r++)R(r<w*.28?cap:c,x-r,y+r*.9,r*2+2,2)};
  if(k=='ice'){peak(38,26,34,'#8fc9e2','#f4fcff');peak(104,34,28,'#a3d6ea','#f4fcff');hill('#dff4fb',74,5,.05)}
  if(k=='mountain'){peak(40,18,60,'#6f86a8','#fff');peak(116,28,54,'#5d7496','#fff');hill('#7fae8b',73,5,.04)}
  if(k=='cliff'){R('#4d9cc0',0,60,160,40);R('#6b5a55',88,38,72,62);R('#8fae6c',86,36,74,5);R('#fff8ec',122,14,9,23);R('#d8504d',122,19,9,5);R('#ffd35c',122,10,9,5);hill('#a8cf8b',86,4,.05)}
  if(k=='spring'){peak(126,26,44,'#7fa392','#eef7ee');hill('#84b78c',70,6,.05);R('#5fb6c4',14,76,132,16);for(let j=0;j<7;j++)R('#ffffffaa',24+j*18,52-rnd()*18,5,16)}
  if(k=='town'){for(let x=4;x<156;x+=15){const h=18+rnd()*34;R('#1a1c3b',x,76-h,13,h);for(let y=78-h;y<72;y+=6)for(const q of[2,8])if(rnd()>.35)R('#ffd35c',x+q,y,3,3)}R('#34406e',0,76,160,24)}
  if(k=='beach'){R('#3fa9c9',0,56,160,18);R('#f5dfa8',0,72,160,28);for(const x of[26,134]){for(let j=0;j<30;j++)R('#8a5f3c',x+j*.22,72-j,3,2);for(let a=0;a<6;a++)for(let j=0;j<13;j++)R('#3f8f5b',x+7+Math.cos(a*1.05)*j,42+Math.sin(a*1.05)*j*.5+j*j*.05,3,2)}}
  if(k=='forest'){for(let j=0;j<11;j++){const x=j*16+rnd()*6,h=34+rnd()*20;for(let r=0;r<h;r+=2)R(j%2?'#2f6b52':'#3d8063',x-r*.22,80-h+r,r*.44+2,2)}hill('#86b86d',82,4,.06);R('#fff8ec',124,82,5,8);R('#d8504d',119,76,15,7)}
  if(k=='volcano'){peak(84,22,66,'#4a3540','#ffb347');for(let j=0;j<24;j++)R('#ff7a3d',83+Math.sin(j)*3,26+j*2.2,3,3);for(let j=0;j<6;j++)R('#cbb6b6',76+j*5,8+rnd()*8,9,5);hill('#34262e',84,5,.05)}
  if(k=='space'){R('#e7b35c',114,14,22,22);R('#f3cf8c',106,24,38,3);hill('#8d90ad',76,5,.05);for(let j=0;j<6;j++)R('#73769a',rnd()*150,82+rnd()*12,10,3);if(i>15){R('#fff6c9',36,18,4,4);for(let j=0;j<20;j++)R('#b9c6ff',34-j*1.6,17-j*.6,3,2)}}
  if(k=='aurora'){for(let x=0;x<160;x+=2){const y=16+Math.sin(x*.05+i)*9;R('#5ff0b8aa',x,y,2,16);R('#7fa8ff66',x,y+14,2,12)}peak(130,44,34,'#2b4468','#dcecf7');hill('#e6f2fa',78,4,.05)}
  if(k=='sea'){R('#3d93c4',0,54,160,46);R('#7cc4e4',0,54,160,2);for(let j=0;j<16;j++)R('#a9dcf2',rnd()*156,60+rnd()*36,9,1);R('#34506f',96,48,38,12);R('#34506f',100,44,28,6);R('#34506f',132,38,4,12);R('#34506f',128,36,12,4);R('#dff4fb',110,32,2,11);R('#dff4fb',106,31,10,2);R('#f5dfa8',0,84,160,16)}
  if(k=='desert'){hill('#e08f4b',66,14,.025);hill('#eeb069',80,10,.035);R('#4e8a5a',132,50,6,28);R('#4e8a5a',125,58,4,10);R('#4e8a5a',125,65,10,4);R('#4e8a5a',142,54,4,10);R('#4e8a5a',136,61,9,4)}
  if(k=='blossom'){hill('#a9cf8f',80,6,.04);for(const[x,h]of[[28,38],[132,44]]){R('#7a5744',x,82-h,4,h);for(let j=0;j<22;j++)R(j%3?'#f6a9c0':'#fbd0dc',x-15+rnd()*28,74-h+rnd()*20,9,7)}for(let j=0;j<18;j++)R('#f6a9c0',rnd()*158,30+rnd()*66,2,2)}
}
// The igloo: 12 blocks, one for each finished focus session.
// One picture for each block laid, bottom bricks first. The door lights when it is finished.
function drawIgloo(c,n){if(n)paintItem(c,'igloo'+Math.min(n,12))}
// The new brick falls into its place.
function dropBrick(){const ig=$('igloo'),k=(S.blocks-1)%12+1;if(ig.hidden)return;const b=document.createElement('canvas');b.className='toy';b.style.cssText=`width:${ig.style.width};pointer-events:none;transform:${ig.style.transform};transform-origin:0 0;height:auto`;
  paintItem(b,'igloo'+k,(g,i)=>{g.drawImage(i,0,0);if(k>1){g.globalCompositeOperation='destination-out';g.drawImage(itemImg('igloo'+(k-1)),0,0);g.globalCompositeOperation='source-over'}});
  if(k>1)paintItem(ig,'igloo'+(k-1));else ig.getContext('2d').clearRect(0,0,ig.width,ig.height);document.body.insertBefore(b,$('nest'));
  const done=()=>{if(!b.isConnected)return;b.remove();ig._k=0;nest();Soft.play('tap',{x:iglooHome()});Show.puff(iglooHome(),ground()-8,8,90)};
  b.animate([{translate:'0 -110px',opacity:0},{opacity:1,offset:.2},{translate:'0 0',opacity:1}],{duration:750,easing:'ease-in'}).onfinish=done;setTimeout(done,1500)}
