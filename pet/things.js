// The drawn pictures (web/art/i_*.png): toys, the igloo, decorations, visitors and game pieces.
const IPIC={},itemImg=n=>IPIC[n]||(IPIC[n]=Object.assign(new Image,{src:`art/i_${n}.webp`}));
Object.keys(ITEMS).forEach(itemImg);
// Draws picture n into a canvas, now or as soon as it has loaded.
function paintItem(c,n,draw,size){const[w,h]=size||ITEMS[n],i=itemImg(n);c.width=w;c.height=h;c._n=n;c.style.imageRendering='auto';
  const go=()=>{if(c._n!=n)return;const g=c.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,c.width,c.height);draw?draw(g,i):g.drawImage(i,0,0)};
  i.complete&&i.naturalWidth?go():i.addEventListener('load',go,{once:true});return c}
// A picture that can be moved about. w and h are in the same units as prop(); give h only to stretch it.
function picProp(n,w,h){const[iw,ih]=ITEMS[n],p=prop(w,h||w*ih/iw,()=>{});paintItem(p.e,n);if(h)p.e.style.height=p.h+'px';return p}
