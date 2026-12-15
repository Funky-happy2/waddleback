// Soft sounds: snow under feet, taps on ice, drips, pops and purring. Every one is made here, none is a recording.
const Soft=(()=>{
let c=null,out=null,hiss=null,purr=null,last={},count=0;
const allowed=own=>S.soft!='off'&&!(own&&S.soft!='all')&&S.sound&&!S.softMute&&!window.MUTE&&!hushed()&&!S.quiet;
function ready(){c??=new AudioContext;if(c.state!='running')c.resume();if(!out){out=build(c,c.destination)}return c.currentTime+.005}
function build(c,to){const o=c.createGain(),l=c.createDynamicsCompressor();l.threshold.value=-16;l.ratio.value=8;o.connect(l).connect(to);hiss=c.createBuffer(1,c.sampleRate*1.5|0,c.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return o}
// a puff of filtered noise, and a ringing tone: everything below is made of these two
function air(t,v,f,q,z,{type='bandpass',to=f,a=.004,pan=0}={}){const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=hiss;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+z);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+z);p.pan.value=pan;s.connect(b).connect(g).connect(p).connect(out);s.start(t,Math.random());s.stop(t+a+z+.03)}
function ring(t,v,f,z,{to=f,by=z,a=.002,type='sine',pan=0}={}){const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.type=type;o.frequency.setValueAtTime(f,t);if(to!=f)o.frequency.exponentialRampToValueAtTime(to,t+by);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+a+z);p.pan.value=pan;o.connect(g).connect(p).connect(out);o.start(t);o.stop(t+a+z+.03)}
const R=(a,b)=>a+Math.random()*(b-a);
const MAKE={
  crunch(t,v,p){for(let i=0;i<9;i++)air(t+i*R(.008,.015),v*R(.22,.6),R(900,3400),1.6,R(.012,.035),{a:.001,pan:p});air(t,v*.5,420,.8,.1,{to:200,pan:p})},      // a foot in fresh snow
  tap(t,v,p){const f=R(1500,2300);ring(t,v*.2,f,.11,{pan:p});ring(t,v*.1,f*2.63,.05,{pan:p});ring(t,v*.05,f*4.1,.025,{pan:p});air(t,v*.12,5200,1,.012,{a:.001,pan:p})},      // a fingernail on ice
  pebble(t,v,p){const f=R(820,1250);ring(t,v*.26,f,.05,{pan:p});ring(t,v*.14,f*1.71,.035,{pan:p});air(t,v*.2,2600,1.4,.016,{a:.001,pan:p})},
  drip(t,v,p){const f=R(420,640);ring(t,v*.26,f,.13,{to:f*2.5,by:.07,a:.006,pan:p});ring(t+.07,v*.07,f*2.7,.16,{to:f*3.2,pan:p})},
  pop(t,v,p){const f=R(480,760);ring(t,v*.3,f,.055,{to:f*2.2,by:.04,a:.001,pan:p});air(t,v*.16,3800,.8,.018,{a:.001,pan:p})},
  page(t,v,p){air(t,v*.2,5200,.7,.2,{to:1500,a:.05,pan:p});for(let i=0;i<5;i++)air(t+R(.03,.2),v*R(.04,.12),R(2500,6000),2,.02,{a:.001,pan:p})},
  brush(t,v,p){air(t,v*.15,R(1700,2500),.6,.26,{to:R(3000,4200),a:.11,pan:p})},                                // fingers through feathers
  bounce(t,v,p){ring(t,v*.42,R(190,220),.13,{to:88,by:.09,a:.003,pan:p});air(t,v*.12,700,.7,.04,{pan:p})},
  wool(t,v,p){ring(t,v*.3,120,.08,{to:70,pan:p});air(t,v*.14,500,.6,.08,{to:260,a:.01,pan:p})},
  pouf(t,v,p){air(t,v*.5,1500,.4,.26,{to:260,a:.006,pan:p});ring(t,v*.24,120,.14,{to:60,pan:p});for(let i=0;i<8;i++)air(t+R(.05,.35),v*R(.04,.12),R(1500,4500),2,.02,{a:.001,pan:p})},
  whoosh(t,v,p){air(t,v*.15,500,.8,.26,{to:1500,a:.09,pan:p})},
  roll(t,v,p){for(let i=0;i<5;i++)air(t+i*R(.018,.04),v*R(.14,.4),R(600,2000),1.2,R(.02,.05),{a:.004,pan:p})},
  twinkle(t,v,p){[1568,2093,2637].forEach((f,i)=>ring(t+i*.07,v*.08,f,.5,{pan:p}))}};
function play(k,{v=1,x=P?.x??W.w/2,own=false,gap=40}={}){if(!allowed(own)||now-(last[k]||-1e9)<gap)return;last[k]=now;try{const t=ready();count++;out.gain.value=.15+.85*S.softVol;MAKE[k](t,v*S.softVol*1.5,clamp(x/W.w*2-1,-1,1)*.55)}catch{}}
// Purring while you stroke it: breathes in and out until you stop.
function startPurr(){if(purr||!allowed())return;try{const t=ready(),o=c.createOscillator(),n=c.createBufferSource(),f=c.createBiquadFilter(),am=c.createGain(),lf=c.createOscillator(),lg=c.createGain(),br=c.createOscillator(),bg=c.createGain(),g=c.createGain();out.gain.value=.15+.85*S.softVol;
  o.type='triangle';o.frequency.value=52;n.buffer=hiss;n.loop=true;f.type='lowpass';f.frequency.value=230;am.gain.value=.5;lf.type='sawtooth';lf.frequency.value=23;lg.gain.value=.5;lf.connect(lg).connect(am.gain);br.frequency.value=.42;bg.gain.value=4;br.connect(bg).connect(lf.frequency);
  const ng=c.createGain();ng.gain.value=.55;n.connect(ng).connect(f);o.connect(f);f.connect(am).connect(g).connect(out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34*S.softVol,t+.5);for(const x of[o,n,lf,br])x.start(t);purr={g,all:[o,n,lf,br]}}catch{}}
function stopPurr(){const q=purr;if(!q)return;purr=null;try{q.g.gain.cancelScheduledValues(c.currentTime);q.g.gain.setTargetAtTime(0,c.currentTime,.18);for(const x of q.all)x.stop(c.currentTime+1.2)}catch{}}
// Let the sound hardware sleep when nothing has played for a while.
setInterval(()=>{if(c&&!purr&&c.state=='running'&&now-Math.max(0,...Object.values(last))>9e3)c.suspend()},5e3);
return{play,startPurr,stopPurr,allowed,get count(){return count},get purring(){return !!purr},names:Object.keys(MAKE),
  async render(k,secs=1){const C=c,O=out,H=hiss;try{c=new OfflineAudioContext(2,44100*secs,44100);out=build(c,c.destination);MAKE[k](.02,.9,0);const b=c.startRendering();return await b}finally{c=C;out=O;hiss=H}}}})();
