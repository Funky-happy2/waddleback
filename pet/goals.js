// Goals you set yourself: a habit each week, a number to reach by a date, or hours of focus each week. Shared by the pet and the panel.
const weekOf=(t=Date.now())=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return dayKey(d.getTime())};      // weeks start on Monday
const dayFrom=(n,t)=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return dayKey(d.getTime())};
const atNoon=k=>new Date(k+'T12:00').getTime(),num=n=>(Math.round(n*10)/10).toLocaleString();
const cleanAim=a=>{const n=Math.min(1e7,Math.max(.1,+a.n||0)),t=String(a.t||'').replace(/\s+/g,' ').trim().slice(0,80);return t&&+a.n>0&&['habit','total','focus'].includes(a.kind)?{t,kind:a.kind,n:a.kind=='habit'?Math.min(50,Math.round(n)||1):a.kind=='focus'?Math.min(100,n):n,unit:a.kind=='total'?String(a.unit||'').trim().slice(0,20):'',due:a.kind=='total'&&/^\d{4}-\d\d-\d\d$/.test(a.due||'')?a.due:''}:null};
const aimOn=(a,S,k)=>a.kind=='focus'?((S.log||{})[k]||{}).focus/60||0:(a.at||{})[k]||0;
const weekSum=(a,S,w)=>{let n=0;for(let i=0;i<7;i++)n+=aimOn(a,S,dayFrom(i,atNoon(w)));return n};
const plural=(n,w)=>`${num(n)} ${w}${n==1?'':'s'}`;
function aimState(a,S,now=Date.now()){const today=dayKey(now);
  if(a.kind!='total'){const w=weekOf(now),at=weekSum(a,S,w),left=7-Math.round((atNoon(today)-atNoon(w))/864e5),need=Math.max(0,a.n-at),done=at>=a.n-.01;let streak=done?1:0;for(let i=1;i<60;i++){if(weekSum(a,S,dayFrom(-7*i,atNoon(w)))>=a.n-.01)streak++;else break}
    const fresh=weekOf(a.made||0)==w,behind=!done&&!fresh&&(a.kind=='habit'?need>=left:at<a.n*(7-left)/7*.6&&left<5);return{at,n:a.n,left,need,done,streak,behind,pct:Math.min(1,at/a.n),line:a.kind=='habit'?`${num(at)} of ${num(a.n)} this week`:`${num(at)} of ${plural(a.n,'hour')} this week`,
      note:done?(streak>1?`Done for this week. ${streak} weeks in a row!`:'Done for this week.'):`${left==1?'Last day':`${left} days left`}${streak?`, ${streak} week${streak==1?'':'s'} in a row so far`:''}`}}
  const at=Object.values(a.at||{}).reduce((x,y)=>x+y,0),done=at>=a.n-.001,need=Math.max(0,a.n-at),u=a.unit?' '+a.unit:'';let left=null,behind=false,note=done?'You reached it!':`${num(need)}${u} to go`;
  if(a.due&&!done){left=Math.round((atNoon(a.due)-atNoon(today))/864e5);const all=Math.max(1,(atNoon(a.due)-atNoon(dayKey(a.made)))/864e5),gone=Math.max(0,all-left),pace=a.n*gone/all;behind=left<0||gone>=2&&at<pace*.8;note+=left<0?', and the date has passed':left==0?', due today':`, ${left} day${left==1?'':'s'} left. About ${num((x=>x<5?x:Math.ceil(x))(need/Math.max(1,left)))}${u} a day`}
  return{at,n:a.n,left,need,done,behind,pct:Math.min(1,at/a.n),line:`${num(at)} of ${num(a.n)}${u}`,note}}
// ---- numbers for the charts ----
const METRICS={focus:['Time focused','min',S=>S.focusGoal],done:['To-dos done','to-do',()=>0],water:['Water','glass',S=>S.waterGoal],stretch:['Times stood up','time',()=>0]};
function series(S,k,range,now=Date.now()){const L=S.log||{},v=d=>((L[d]||{})[k]||0);if(range!=84)return[...Array(range)].map((_,i)=>{const d=dayFrom(i-range+1,now);return{k:d,v:v(d)}});
  const w=weekOf(now);return[...Array(12)].map((_,i)=>{const d=dayFrom((i-11)*7,atNoon(w));let n=0;for(let j=0;j<7;j++)n+=v(dayFrom(j,atNoon(d)));return{k:d,v:n}})}
