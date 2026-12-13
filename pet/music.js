// Lofi that is composed on the spot, plus rain, waves, fire and wind. Nothing is downloaded or licensed: every sound is made here.
const Music=(()=>{
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const A=['Snowy','Warm','Sleepy','Quiet','Midnight','Frosted','Slow','Cosy','Drifting','Golden','Paper','Hazy','Little','Velvet','Faraway'],B=['Pebbles','Igloo','Harbour','Tuesday','Lantern','Tea','Windowsill','Iceberg','Scarf','Aurora','Footprints','Library','Tides','Postcard','Blanket'];
const title=s=>{const r=rng(s);return A[r()*A.length|0]+' '+B[r()*B.length|0]};
const hz=m=>440*2**((m-69)/12),pick=(r,a)=>a[r()*a.length|0];
// chords as [bass, notes…] above the key; warm voicings that keep close to each other
const PROG=[[[2,5,9,12,16],[7,5,9,11,16],[0,4,7,11,14],[9,4,7,12,14]],[[5,4,9,12,16],[4,2,7,11,14],[2,0,5,9,16],[0,4,7,11,14]],[[0,4,7,11,14],[9,4,7,12,16],[5,4,9,12,16],[7,5,9,11,14]],[[9,4,7,11,12],[5,4,7,9,12],[0,4,7,11,14],[7,5,9,11,14]],[[5,4,9,12,16],[7,5,9,11,14],[4,2,7,11,14],[9,4,7,11,12]]];
const SCALE=[0,2,4,7,9];
function noise(c,secs,f){const b=c.createBuffer(2,secs*c.sampleRate|0,c.sampleRate);for(let ch=0;ch<2;ch++)f(b.getChannelData(ch),c.sampleRate);return b}
function seam(d,n){const L=d.length-n;for(let i=0;i<n;i++){const k=i/n;d[i]=d[i]*Math.sqrt(k)+d[L+i]*Math.sqrt(1-k)}return L}     // blend the end into the start so loops don't click
const white=()=>Math.random()*2-1;
const MAKE={
  rain(d,sr){let a=0,b=0;for(let i=0;i<d.length;i++){const w=white();a+=.32*(w-a);b+=.02*(w-b);d[i]=(a-b)*.34}
    for(let n=0;n<d.length/sr*70;n++){let p=Math.random()*(d.length-900)|0,g=.04+.16*Math.random()**3,f=1500+Math.random()*3500,z=90+Math.random()*260;for(let i=0;i<800;i++)d[p+i]+=Math.sin(i*f*6.283/sr)*g*Math.exp(-i/z)}},
  waves(d,sr){let a=0,b=0;const T=d.length/sr-1;for(let i=0;i<d.length;i++){const t=i/sr,w=white(),s=.5+.5*Math.sin(6.283*t*2/T-1.2),q=.5+.5*Math.sin(6.283*t*3/T+2);const e=.1+.75*s**2.4+.3*q**3;a+=(.03+.16*e)*(w-a);b+=.004*(a-b);d[i]=(a-b)*e*1.15}},
  fire(d,sr){let a=0,b=0;for(let i=0;i<d.length;i++){a+=.018*(white()-a);b+=.002*(a-b);d[i]=(a-b)*1.5}
    for(let n=0;n<d.length/sr*9;n++){let p=Math.random()*(d.length-2600)|0,g=.08+.42*Math.random()**4,z=25+Math.random()*170,l=0;for(let i=0;i<2400;i++){l+=.5*(white()-l);d[p+i]+=l*g*Math.exp(-i/z)}}},
  wind(d,sr){let x=0,y=0;const T=d.length/sr-1;for(let i=0;i<d.length;i++){const t=i/sr,s=.5+.3*Math.sin(6.283*t*2/T)+.2*Math.sin(6.283*t*5/T+1),f=2*Math.sin(3.1416*(220+620*s)/sr);const h=white()*.2-x-.28*y;y+=f*h;x+=f*y;d[i]=y*(.25+.75*s)*2.4}},
  brown(d){let a=0,h=0;for(let i=0;i<d.length;i++){a+=.02*(white()-a);h+=.0006*(a-h);d[i]=(a-h)*1.35}},
  white(d){let a=0;for(let i=0;i<d.length;i++){a+=.55*(white()-a);d[i]=a*.1}},
  night(d,sr){let a=0;for(let i=0;i<d.length;i++){a+=.01*(white()-a);d[i]=a*.25}
    for(let v=0;v<4;v++){const f=3900+Math.random()*1100,gap=.55+Math.random()*.6,g=.02+Math.random()*.035;for(let t=Math.random();t<d.length/sr-.4;t+=gap*(.94+Math.random()*.12))for(let k=0;k<3;k++){const p=(t+k*.045)*sr|0,n=.032*sr|0;for(let i=0;i<n;i++)d[p+i]+=Math.sin(i*f*6.283/sr)*Math.sin(3.1416*i/n)**2*g}}},
  steps(d,sr){const n=d.length;for(let t=.3;t<n/sr-.5;t+=.62+Math.random()*.07){const p=t*sr|0,v=.5+Math.random()*.4;for(let g=0;g<13;g++){const q=p+(g*.013+Math.random()*.01)*sr|0,z=90+Math.random()*420,h=.1+Math.random()*.3;let l=0;for(let i=0;i<z*5&&q+i<n;i++){const w=white();l+=h*(w-l);d[q+i]+=(w*.35+l)*.5*v*Math.exp(-i/z)}}}},
  drips(d,sr){const n=d.length;for(let t=.2;t<n/sr-.6;t+=.35+Math.random()*1.1){const p=t*sr|0,f=420+Math.random()*420,v=.16+Math.random()*.26;let a=0;for(let i=0;i<sr*.4&&p+i<n;i++){const k=i/sr;a+=f*(1+1.5*Math.min(1,k/.07))*6.283/sr;d[p+i]+=Math.sin(a)*v*Math.min(1,i/200)*Math.exp(-k/.06)+Math.sin(a*1.01)*v*.16*Math.exp(-k/.16)}}},
  pages(d,sr){const n=d.length;let l=0;for(let i=0;i<n;i++){l+=.01*(white()-l);d[i]=l*.03}for(let t=1;t<n/sr-1;t+=2.6+Math.random()*2.6){const p=t*sr|0,L=(.3+Math.random()*.2)*sr|0;let x=0,y=0;for(let i=0;i<L;i++){const k=i/L,w=white();x+=(.65-.45*k)*(w-x);y+=.12*(x-y);d[p+i]+=(x-y)*.62*Math.sin(3.1416*k)**1.5*(.7+.3*Math.sin(k*40+Math.random()))}for(let g=0;g<6;g++){const q=p+Math.random()*L|0;for(let i=0;i<260&&q+i<n;i++)d[q+i]+=white()*.2*Math.exp(-i/50)}}},
  purr(d,sr){let l=0,m=0,ph=0;const T=d.length/sr-1;for(let i=0;i<d.length;i++){const t=i/sr,b=Math.sin(6.283*t*6/T),f=23+3*b;ph+=f/sr;const s=ph%1;l+=.035*(white()-l);m+=.05*((l*3+Math.sin(6.283*52*t)*.4)-m);d[i]=m*Math.exp(-s*3.2)*Math.min(1,s*14)*(.55+.35*b)*.95}},
  vinyl(d,sr){let a=0;for(let i=0;i<d.length;i++){a+=.2*(white()-a);d[i]=a*.012}for(let n=0;n<d.length/sr*7;n++){let p=Math.random()*(d.length-60)|0,g=.03+.12*Math.random()**3;for(let i=0;i<40;i++)d[p+i]+=white()*g*Math.exp(-i/7)}},
};
class Engine{
  constructor(c){this.c=c;const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
    const lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;if(window.MUTE&&c instanceof AudioContext){const z=G(0,c.destination);lim.connect(z)}else lim.connect(c.destination);
    this.out=G(0,lim);this.amb=G(1,this.out);this.mus=G(.9,this.out);
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;lp.Q.value=.4;
    const wow=c.createDelay(.05);wow.delayTime.value=.012;const o=c.createOscillator(),og=c.createGain();o.frequency.value=.45;og.gain.value=.0011;o.connect(og).connect(wow.delayTime);o.start();lp.connect(wow).connect(this.mus);   // gentle tape wobble
    const rv=c.createConvolver();rv.buffer=noise(c,2.2,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){l+=.35*(white()-l);d[i]=l*Math.exp(-i/sr/.5)}});const rg=G(.5,lp);rv.connect(rg);
    this.keys=G(1,lp);this.duck=G(1,this.keys);this.send=G(.28,rv);this.keys.connect(this.send);this.drum=G(.8,this.mus);
    this.hiss=noise(c,.4,d=>{for(let i=0;i<d.length;i++)d[i]=white()});this.loops={};this.vg=G(0,this.mus)}
  loop(k,v,to=this.amb){let l=this.loops[k];if(!l){if(!v)return;const b=noise(this.c,k=='vinyl'?7:17,MAKE[k]);let L;for(let ch=0;ch<2;ch++)L=seam(b.getChannelData(ch),b.sampleRate);const s=this.c.createBufferSource(),g=this.c.createGain();s.buffer=b;s.loop=true;s.loopEnd=L/b.sampleRate;g.gain.value=0;s.connect(g).connect(to);s.start();l=this.loops[k]={s,g}}
    l.g.gain.setTargetAtTime(v,this.c.currentTime,.25);if(!v){const x=l;delete this.loops[k];setTimeout(()=>{try{x.s.stop();x.g.disconnect()}catch{}},1500)}}
  key(m,t,d,v,to=this.duck){const c=this.c,f=hz(m),e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.014);e.gain.setTargetAtTime(v*.42,t+.02,.35);e.gain.setTargetAtTime(0,t+d,.22);e.connect(to);
    for(const[k,g,z]of[[1,1,0],[2,.22,.5],[4.01,.09,.09]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=f*k;o.detune.value=(Math.random()-.5)*7;q.gain.setValueAtTime(g,t);if(z)q.gain.setTargetAtTime(g*.08,t,z);o.connect(q).connect(e);o.start(t);o.stop(t+d+1.5)}}
  bass(m,t,d,v){const c=this.c,o=c.createOscillator(),e=c.createGain();o.type='triangle';o.frequency.value=hz(m);const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=260;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.02);e.gain.setTargetAtTime(v*.6,t+.05,.3);e.gain.setTargetAtTime(0,t+d,.06);o.connect(l).connect(e).connect(this.mus);o.start(t);o.stop(t+d+.5)}
  kick(t,v){const c=this.c,o=c.createOscillator(),e=c.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(e).connect(this.drum);o.start(t);o.stop(t+.32);
    const g=this.duck.gain;g.setTargetAtTime(.68,t,.012);g.setTargetAtTime(1,t+.09,.13)}
  hit(t,v,type,f,q,z){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();s.buffer=this.hiss;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0008,t+z);s.connect(b).connect(e).connect(this.drum);s.start(t,Math.random()*.1);s.stop(t+z+.02)}
  tune(seed,kind){const r=rng(seed);title(seed);r();r();const bpm=kind=='lofi'?68+r()*14:kind=='piano'?56+r()*8:50,key=pick(r,[48,50,53,55,57])-0,prog=pick(r,PROG),motif=()=>Array.from({length:8},()=>r()<.42?pick(r,SCALE)+(r()<.3?12:0):null);
    this.t={seed,kind,bpm,key,prog,a:motif(),b:motif(),r,bar:0,len:60/bpm*4,kicks:pick(r,[[0,2.5],[0,1.75,2.5],[0,2.75]]),bars:kind=='deep'?24:40}}
  bar(at){const u=this.t,{r,key,kind,len}=u,n=u.bar++,q=len/4,ch=u.prog[n%4],[root,...notes]=ch,last=n>=u.bars-2,hum=()=>(r()-.5)*.018;
    if(kind=='deep'){if(n%2==0)for(const x of notes){this.pad(key+x,at,len*2,.05)}if(n%2==0)this.bass(key-12+root%12,at,len*1.9,.16);if(n>3&&r()<.4)this.key(key+24+pick(r,SCALE),at+q*(r()*4|0),q*2,.045);return u.bar>=u.bars}
    const soft=kind=='piano';notes.forEach((x,i)=>this.key(key+x,at+i*(soft?.05:.022)+Math.abs(hum()),q*(soft?3.4:2.3),soft?.12:.105));
    if(!soft&&!last&&r()<.75)notes.slice(1).forEach((x,i)=>this.key(key+x,at+q*2.56+i*.015,q*1.1,.07));
    const b=key-12+(root>7?root-12:root);this.bass(b,at,q*1.6,soft?.17:.3);if(!soft&&n>1)this.bass(r()<.7?b:b+7,at+q*2.5,q*1.2,.24);
    if(n>=4&&!last){const m=n%8<4?u.a:n%16<12?u.b:u.a,off=n%2*4;for(let i=0;i<4;i++){const x=m[i+off];if(x!=null&&r()<.88)this.key(key+12+x,at+q*(i+(r()<.3?.58:0))+hum(),q*1.3,soft?.1:.085)}}
    if(!soft&&n>=2&&!last){for(const k of u.kicks)this.kick(at+q*k+(k%1?.02:0),k?.5:.62);for(const k of[1,3]){this.hit(at+q*k+.012,.3,'bandpass',1700,.7,.17);this.hit(at+q*k+.012,.12,'highpass',4200,.5,.1)}
      for(let i=0;i<8;i++)if(i%2==0||r()<.8)this.hit(at+q*(i>>1)+(i%2?q*.58:0)+hum()*.5,i%2?.045:.075,'highpass',7600,.6,.045);if(n%8==7)this.hit(at+q*3.58,.1,'bandpass',2100,.8,.09)}
    return u.bar>=u.bars}
  pad(m,t,d,v){const c=this.c,e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+d*.35);e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d*1.2);e.connect(this.keys);for(const x of[-6,5]){const o=c.createOscillator();o.type='triangle';o.frequency.value=hz(m);o.detune.value=x;o.connect(e);o.start(t);o.stop(t+d*1.25)}}
}
let c=null,e=null,amb=null,timer=0,next=0,on=false,opt={},seed=0,grid=[];
const fresh=()=>{seed=Math.random()*1e9|0;e.tune(seed,opt.kind);M.onTrack?.()};
function pump(){if(!on||!c||opt.kind=='none')return;if(next<c.currentTime)next=c.currentTime+.12;while(next<c.currentTime+5){if(!e.t||e.t.kind!=opt.kind){fresh()}const l=e.t.len,end=e.bar(next);grid.push([next,l/4]);if(grid.length>6)grid.shift();next+=l;if(end){next+=1.2;fresh()}}}
const M={title,Engine,
  get on(){return on},get only(){return opt.kind=='none'},get track(){return !on?'':opt.kind=='none'?'Background sounds':title(seed)},
  beat(){if(!on||opt.kind=='none'||!c)return null;const t=c.currentTime,g=[...grid].reverse().find(g=>g[0]<=t);return g?(t-g[0])/g[1]:null},      // beats since the bar began
  set(o){opt={...o};if(!on)return;const t=c.currentTime;for(const x of[e,amb])x.out.gain.setTargetAtTime(Math.min(1,o.vol)**1.6*1.5,t,.15);for(const[k]of AMB)amb.loop(k,(o[k]||0)**1.4);e.loop('vinyl',o.kind=='lofi'||o.kind=='piano'?.8:0,e.mus);
    if(e.t&&e.t.kind!=o.kind)M.skip();else pump()},
  play(o){clearTimeout(M.z);if(on)return M.set(o);c??=new AudioContext;e??=new Engine(c);amb??=new Engine(c);c.resume();on=true;e.mus.gain.setTargetAtTime(.9,c.currentTime,.1);M.set(o);clearInterval(timer);timer=setInterval(pump,400);pump()},
  stop(){if(!on)return;on=false;clearInterval(timer);for(const x of[e,amb])x.out.gain.setTargetAtTime(0,c.currentTime,.25);const was=c;M.z=setTimeout(()=>{if(!on){was.close();c=e=amb=null;grid=[];next=0}},1600)},
  skip(){if(!on)return;const t=c.currentTime,g=e.mus.gain;g.setTargetAtTime(0,t,.12);const old=e;setTimeout(()=>{if(!on||e!==old)return;for(const k in old.loops)old.loops[k].s.stop();old.out.disconnect();e=new Engine(c);next=0;grid=[];e.t=null;M.set(opt);pump()},500)},
  async render(kind,seed,secs,amb={}){const o=new OfflineAudioContext(2,44100*secs,44100),x=new Engine(o);x.out.gain.value=.66;if(kind!='none'){x.tune(seed,kind);let t=.1;while(t<secs){x.bar(t);t+=x.t.len}if(kind!='deep')x.loop('vinyl',.8,x.mus)}for(const k in amb)x.loop(k,amb[k]);const b=await o.startRendering();return b}};
return M})();
