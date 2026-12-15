// What the penguin does with rewards: presents land on the screen, decorations stand by the nest.
let landed=null;                                                  // a present waiting on the ground: {x,y,vy}
const giftEl=Object.assign(document.createElement('div'),{id:'gift',hidden:true,title:'Open me'});giftEl.innerHTML=PRESENT;document.body.insertBefore(giftEl,$('bub'));
const gain=(n,why)=>{const a=levelOf(S.xp).l;S.xp+=n;const b=levelOf(S.xp).l;if(b>a){S.presents+=b-a;S.pebbles+=5*(b-a);queue('level',()=>levelUp(b))}save()};
function*levelUp(l){label='levelling up';chirp([523,659,784,1047],.06);say(`We reached level ${l}${you()}! Look up…`,{secs:6});yield*play(P,'done',2);dropGift()}
function dropGift(){if(landed||S.work||!S.presents||P.stage=='egg')return;const side=P.x>W.w/2?-1:1;landed={x:clamp(P.x+side*(P.half+46*S.size),40,W.w-40),y:-60,vy:0,n:0}}
// Opened from the screen or from the panel.
function openGift(){if(!S.presents||P.stage=='egg'||label=='opening a present')return;const left=PRIZES.filter(i=>!(S.own||[]).includes(i)),pool=left.filter(i=>i!='crown'||left.length==1||levelOf(S.xp).l>=10);S.presents--;
  const x=landed?.x??P.x,y=landed?.y??ground();landed=null;giftEl.hidden=true;const it=pool.length?pick(pool):null;S.pebbles+=it?2:12;if(it)S.own=[...(S.own||[]),it];else S.fish+=3;save();nest();hover();run(opening(it,x,y),4)}
function*opening(it,x,y){label='opening a present';hush();Show.burst(x,y-20*S.size);const box=picProp('presentOpen',26);box.at(x,y+2);setTimeout(()=>box.e.remove(),2600);chirp([660,880,1100,1320,1760],.06);if(P.on==null)face(P,x);
  const more=()=>S.presents&&[['Open another',openGift]],wear=it&&['Wear it',()=>{S.outfit=cleanOutfit({...S.outfit,[slotOf(it)]:it});dress();save();heart()}];
  if(it){say(`${/s$/.test(ITEM[it])?'':/^[AEIOU]/.test(ITEM[it])?'An ':'A '}${ITEM[it].toLowerCase()}!${/s$/.test(ITEM[it])?' For us!':''}`.replace(/^./,c=>c.toUpperCase()),{secs:40,buttons:[wear,...(more()||[['Later']])]});const b=$('bub'),i=new Image;i.onload=()=>{if(bub){b.prepend(i);bub.w=b.offsetWidth;bub.h=b.offsetHeight}};i.src=`art/p_${it}.webp`;i.style.cssText='display:block;height:62px;margin:2px auto 7px'}
  else say('15 pebbles! We own every outfit there is.',{secs:12,...(more()?{buttons:more()}:{})});
  yield*play(P,'done',3);P.set('idle');while(bub)yield P.step(dt)}
function giftFrame(dt){const g=landed;if(!g){if(!giftEl.hidden)giftEl.hidden=true;return}const y=ground(),w=44*S.size;giftEl.hidden=full||!!S.quiet;if(g.n<3){g.vy+=1500*dt;g.y+=g.vy*dt;if(g.y>=y){g.y=y;g.vy*=-.38;g.n++;chirp([260+g.n*70],.05)}}else g.y=y;
  giftEl.style.width=w+'px';const wob=g.n>2&&now%4e3<420?Math.sin(now/30)*7:0;giftEl.style.transform=`translate(${clamp(g.x,30,W.w-30)-w/2}px,${g.y-w+2}px) rotate(${wob}deg)`}
// ---- counting: called whenever anything is counted for the day ----
function counted(k,n,old){S.tot[k]=(S.tot[k]||0)+n;const day=dayKey();if(S.goals.day!=day)S.goals={day,paid:[]};
  goalsFor(day).forEach(([g,need,t],i)=>{if(g!=k||S.goals.paid.includes(i)||old+n<need)return;S.goals.paid=[...S.goals.paid,i];S.pebbles+=3;nest();
    if(S.goals.paid.length==3){S.tot.full=(S.tot.full||0)+1;S.presents++;queue('goals',()=>allGoals())}else queue('goal'+i,()=>oneGoal(t))});
  clearTimeout(counted.z);counted.z=setTimeout(badges,1500)}
function*oneGoal(t){label='celebrating';say(`Goal done: ${t.charAt(0).toLowerCase()+t.slice(1).replace(/\bme\b/,'me')}. 3 pebbles for us!`,{secs:5});chirp([880,1175]);yield*play(P,'receivePebble')}
function*allGoals(){label='celebrating';say(`That's all three goals today${you()}! We get a present.`,{secs:6});chirp([660,880,1100,1320]);yield*play(P,'done',2);dropGift()}
function badges(quietly){const won=BADGES.filter(([id,,,v,n])=>!S.badges[id]&&(v(S)||0)>=n);if(!won.length)return;const b={...S.badges};for(const w of won){b[w[0]]=Date.now();S.pebbles+=5}S.badges=b;save();nest();if(quietly!==true)for(const w of won)queue('badge'+w[0],()=>gotBadge(w))}
function*gotBadge([id,name]){label='showing you a badge';fx(medal(id,true),P.x+(P.x>W.w/2?-P.half-58:P.half+18),P.y-P.tall*.45,{dy:-34,ms:2600});say(`New badge: ${name}! 5 pebbles for us.`,{secs:8,buttons:[['See them all',()=>panel('rewards')],['Yay',()=>heart()]]});chirp([784,988,1175,1568]);yield*play(P,'done',2)}
// ---- decorations ----
const decorEls={},lift={},falling={};                          // how high a home piece is held, and which ones are on their way down
function homeAt(x,y){const inside=e=>{if(e.hidden)return false;const b=e.getBoundingClientRect();return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom};
  for(const id of Object.keys(decorEls).reverse())if(onDecor(decorEls[id],x,y))return{d:id,key:id,at:decorEls[id]._x};return inside($('nest'))?{k:'nestX',key:'nestX',at:nestHome()}:inside($('igloo'))?{k:'iglooX',key:'iglooX',at:iglooHome()}:null}
function homeFrame(dt){let any=false;for(const k in falling){any=true;const f=falling[k];f.v+=1900*dt;lift[k]=Math.max(0,(lift[k]||0)-f.v*dt);if(!lift[k]){if(f.v>260&&!f.b){f.b=1;f.v*=-.28;Show.puff(f.x(),ground()-6,10,120)}else if(f.v>0||f.b)delete falling[k];Soft.play('crunch',{x:f.x(),gap:90})}}if(any)nest()}
function decor(){for(const id in DECOR){let e=decorEls[id];const x=S.decor[id];if(x==null){if(e)e.hidden=true;continue}
  if(!e){e=decorEls[id]=document.createElement('canvas');e.className='decor';e.dataset.id=id;e.title=DECOR[id][0];drawDecor(e,id);document.body.insertBefore(e,$('nest'))}
  const w=DECOR[id][2]*DK*S.size;e.hidden=!S.home||(S.stowed||[]).includes(id)||!$('floes').hidden||full||P.stage=='egg';e.style.width=w+'px';e._x=clamp(x*W.w,w/2,W.w-w/2);e.style.transform=`translate(${e._x-w/2}px,${ground()-DECOR[id][3]*DK*S.size+2-(lift[id]||0)}px)`}}
let flick=0;function decorFrame(){if(now<flick)return;flick=now+260;for(const id of['fire','lantern','tower']){const e=decorEls[id];if(e&&!e.hidden&&(id=='fire'||Math.random()<.2)){e._f=!e._f;drawDecor(e,id,e._f?1:0)}}}
function buy(id){const d=DECOR[id];if(!d||S.decor[id]!=null||purse(S)<d[1])return;S.spent+=d[1];const used=[S.nestX,S.iglooX,...Object.values(S.decor)],free=[.9,.78,.6,.52,.44,.36,.28,.2,.12,.95].sort((a,b)=>Math.min(...used.map(u=>Math.abs(u-b)))-Math.min(...used.map(u=>Math.abs(u-a))));
  S.decor={...S.decor,[id]:free[0]};S.home=true;save();nest();status();fx(COIN(24),P.x-12,P.y-P.tall*1.05,{dy:-40,ms:1500});chirp([660,880,1320],.05);if(prio<3&&!full&&!T.focus){hush();run(admire(id),2)}else queue('buy',()=>admire(id));setTimeout(badges,4e3)}
function*admire(id){prio=2;label='decorating';yield*walk(P,nextTo(id),120);face(P,decorEls[id]._x);puff();heart();say(pick(['Perfect. Right there.','It suits us!','Now it feels like home.','Oh, I love it!'])+' Drag it wherever you like.',{secs:7});yield*play(P,'done',3);heart();P.set('idle')}
const nextTo=id=>{const e=decorEls[id],w=DECOR[id][2]*DK*.5*S.size+P.half*.9;return clamp(e._x+(e._x>W.w/2?-w:w),40,W.w-40)};
// Now and then the penguin goes and enjoys something you bought.
function*enjoy(id){label={fire:'warming up by the fire',snowman:'chatting to the snowman',scope:'looking at the stars',rack:'guarding the fish'}[id]||'admiring the view';yield*walk(P,nextTo(id));face(P,decorEls[id]._x);
  if(id=='snowman'){yield*play(P,'greet',2);say('He never says much.',{secs:4})}else if(id=='scope'){yield*play(P,'thinking',2);say(pick(['I can see the Milky Way!','That one looks like a fish.','Home is that way.']),{secs:4})}else if(id=='rack'){yield*play(P,'peek');say('Just checking they are all there.',{secs:4})}else if(id=='fire'){heart();yield*play(P,'huddle',5);heart()}else yield*play(P,'thinking',2);P.set('idle')}
// Big things must not block the windows behind them: you can grab one wherever something is drawn, or very near it.
const onDecor=(e,x,y)=>{if(e.hidden)return false;const b=e.getBoundingClientRect(),m=9;if(x<b.left-m||x>b.right+m||y<b.top-m||y>b.bottom+m)return false;const k=e.width/b.width,r=Math.ceil(m*k),X=Math.round((x-b.left)*k)-r,Y=Math.round((y-b.top)*k)-r,a=e.getContext('2d').getImageData(X,Y,r*2+1,r*2+1).data;for(let i=3;i<a.length;i+=4)if(a[i])return true;return false};
const decorOut=()=>Object.keys(S.decor).filter(id=>decorEls[id]&&!decorEls[id].hidden);
// People who were here before rewards existed get credit for everything they already did.
function creditPast(){S.own=[...new Set(Object.values(S.outfit).filter(i=>i&&!STARTERS.includes(i)))];for(const d of Object.values(S.log))for(const k in d)S.tot[k]=(S.tot[k]||0)+d[k];S.xp=(S.tot.fish||0)*10+(S.tot.focus||0);const l=levelOf(S.xp).l;S.presents=Math.min(3,l-1);S.pebbles+=5*(l-1);badges(true);save()}
