// Snowmail's post office. It passes locked messages between Wadsworth apps and cannot read them.
// One file, nothing to install: needs Node 22.13 or newer.   PORT=8080 DATA=./snowmail.db node relay.js
// It keeps: each address's public keys until 30 days after its last visit, and undelivered messages for up to 30 days. No names, no emails, no logs of who visits.
const http=require('http'),{createHash,createPublicKey,verify,randomUUID}=require('crypto'),{DatabaseSync}=require('node:sqlite');
const PORT=+process.env.PORT||8080,HOST=process.env.HOST||'0.0.0.0',DAY=864e5,KEEP=30*DAY,BOX=300,WAIT=(+process.env.WAIT||50)*1e3,PROXY=process.env.TRUST_PROXY=='1',IPH=(process.env.IP_HEADER||'').toLowerCase();   // IP_HEADER: only for a header the host itself sets, e.g. cf-connecting-ip on Render
const db=new DatabaseSync(process.env.DATA||'./snowmail.db');
db.exec(`PRAGMA journal_mode=WAL;PRAGMA secure_delete=ON;CREATE TABLE IF NOT EXISTS cards(code TEXT PRIMARY KEY,s TEXT,a TEXT,seen INTEGER);CREATE TABLE IF NOT EXISTS mail(id TEXT PRIMARY KEY,box TEXT,at INTEGER,sender TEXT,e TEXT,b TEXT);CREATE INDEX IF NOT EXISTS boxes ON mail(box,at)`);
const q=s=>db.prepare(s),Q={card:q('SELECT s,a FROM cards WHERE code=?'),put:q('INSERT INTO cards VALUES(?,?,?,?) ON CONFLICT(code) DO UPDATE SET seen=excluded.seen'),seen:q('UPDATE cards SET seen=? WHERE code=?'),count:q('SELECT count(*) n FROM mail WHERE box=?'),add:q('INSERT INTO mail VALUES(?,?,?,?,?,?)'),list:q('SELECT id,at,sender AS "from",e,b FROM mail WHERE box=? ORDER BY at LIMIT 50'),ack:q('DELETE FROM mail WHERE id=? AND box=?'),drop:q('DELETE FROM mail WHERE box=?'),gone:q('DELETE FROM cards WHERE code=?'),old:q('DELETE FROM mail WHERE at<?'),away:q('DELETE FROM cards WHERE seen<?')};
const B32='0123456789ABCDEFGHJKMNPQRSTVWXYZ',CODE=/^[0-9A-HJKMNP-TV-Z]{12}$/,KEY=/^[A-Za-z0-9+/]{43}=$/;
function codeOf(s,a){const h=createHash('sha256').update(Buffer.concat([Buffer.from(s,'base64'),Buffer.from(a,'base64')])).digest();let bits=0n;for(let i=0;i<8;i++)bits=bits<<8n|BigInt(h[i]);bits>>=4n;let o='';for(let i=0;i<12;i++){o=B32[Number(bits&31n)]+o;bits>>=5n}return o}
const hits=new Map;function limited(k,max,ms){const t=Date.now();let h=hits.get(k);if(!h||h.until<t)hits.set(k,h={n:0,until:t+ms});return++h.n>max}
const waiting=new Map;                                            // address -> the one request waiting for mail
class No extends Error{constructor(c,m){super(m);this.code=c}}
const read=r=>new Promise((ok,no)=>{let d=[],n=0;r.on('data',c=>{n+=c.length;if(n>8192){no(new No(413,'too big'));r.destroy()}else d.push(c)});r.on('end',()=>ok(Buffer.concat(d)));r.on('error',no)});
function signed(r,path,body,s){const ts=+r.headers['x-pip-time'],sig=String(r.headers['x-pip-sig']||''),code=String(r.headers['x-pip-code']||'');if(!CODE.test(code)||!(Math.abs(Date.now()-ts)<3e5))throw new No(401,'clock');s??=Q.card.get(code)?.s;if(!s)throw new No(401,'unknown');
  const text=['pip1',path,code,ts,createHash('sha256').update(body).digest('hex')].join('\n'),key=createPublicKey({key:{kty:'OKP',crv:'Ed25519',x:Buffer.from(s,'base64').toString('base64url')},format:'jwk'});
  if(!verify(null,Buffer.from(text),key,Buffer.from(sig,'base64')))throw new No(401,'signature');return code}
async function route(r,res){
  const ip=(IPH&&String(r.headers[IPH]||'').split(',')[0].trim())||(PROXY&&String(r.headers['x-forwarded-for']||'').split(',').pop().trim())||r.socket.remoteAddress,path=new URL(r.url,'http://x').pathname,m=path.split('/');
  if(path=='/health')return{ok:true};if(limited('ip'+ip,240,6e4))throw new No(429,'slow down');if(m[1]!='v1')throw new No(404,'nothing here');
  if(r.method=='GET'&&m[2]=='card'){if(limited('look'+ip,30,6e4))throw new No(429,'slow down');const c=CODE.test(m[3]||'')&&Q.card.get(m[3]);if(!c)throw new No(404,'no such address');return{s:c.s,a:c.a}}
  if(r.method!='POST')throw new No(405,'method');const raw=await read(r);let o;try{o=JSON.parse(raw)}catch{throw new No(400,'json')}if(!o||typeof o!='object')throw new No(400,'json');
  if(m[2]=='card'){if(!KEY.test(o.s)||!KEY.test(o.a))throw new No(400,'keys');const code=signed(r,path,raw,o.s);if(code!=codeOf(o.s,o.a))throw new No(400,'code');if(!Q.card.get(code)&&limited('new'+ip,10,36e5))throw new No(429,'slow down');Q.put.run(code,o.s,o.a,Date.now());return{code}}
  const me=signed(r,path,raw);
  if(m[2]=='send'){const to=m[3]||'';if(!CODE.test(to)||!Q.card.get(to))throw new No(404,'no such address');if(!KEY.test(o.e)||typeof o.b!='string'||o.b.length>6000||!/^[A-Za-z0-9+/]+=*$/.test(o.b))throw new No(400,'letter');
    if(limited('from'+me,40,6e4)||limited(me+to,20,6e4))throw new No(429,'slow down');if(Q.count.get(to).n>=BOX)throw new No(507,'box full');const id=randomUUID();Q.add.run(id,to,Date.now(),me,o.e,o.b);waiting.get(to)?.();return{id}}
  if(m[2]=='take'){for(const id of(Array.isArray(o.ack)?o.ack:[]).slice(0,60))Q.ack.run(String(id),me);Q.seen.run(Date.now(),me);let l=Q.list.all(me);
    if(!l.length&&o.wait){waiting.get(me)?.();await new Promise(ok=>{const end=()=>{clearTimeout(t);if(waiting.get(me)===end)waiting.delete(me);ok()},t=setTimeout(end,WAIT);waiting.set(me,end);res.on('close',end)});l=Q.list.all(me)}return{mail:l}}
  if(m[2]=='forget'){Q.drop.run(me);Q.gone.run(me);waiting.get(me)?.();return{ok:true}}
  throw new No(404,'nothing here')}
const server=http.createServer(async(r,res)=>{let c=200,o;try{o=await route(r,res)}catch(e){c=e.code>=400&&e.code<600?e.code:500;o={error:c==500?'trouble':e.message};if(c==500)console.error(e.message)}if(!res.destroyed){res.writeHead(c,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(o))}});
server.requestTimeout=3e4;server.headersTimeout=15e3;server.keepAliveTimeout=65e3;server.listen(PORT,HOST,()=>console.log('Snowmail post office open on',PORT));
setInterval(()=>{const t=Date.now();Q.old.run(t-KEEP);Q.away.run(t-KEEP);for(const[k,h]of hits)if(h.until<t)hits.delete(k)},6e4).unref();
