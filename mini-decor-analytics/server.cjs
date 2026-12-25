const storeCatalog=require('./catalog.cjs');
const http=require('node:http');const cloud=require('./cloud.cjs');const trafficStore=require('./traffic-v12.cjs');
const {shops,active}=require('./shop-hosts.cjs');
const qtStats=require('./qt-stats.cjs');
const allowed=shops.md;
const events=new Set(['visit','zalo','whatsapp','copy_order','add_cart']);
const sources=new Set(['tiktok','direct','other']);
const counters={};
function record(event,source){const key=event+':'+source;counters[key]=(counters[key]||0)+1;console.log(JSON.stringify({site:'mini-decor',event,source,at:new Date().toISOString()}));}
let checkCoupon;
try { checkCoupon=require('./coupons.cjs').loadCoupons(process.env.MD_COUPONS_JSON); }
catch { console.warn('Voucher configuration unavailable'); }
const server=http.createServer(async(req,res)=>{
const url=new URL(req.url,'http://localhost');const origin=req.headers.origin;
if(active && url.pathname.startsWith('/qt/'))return qtStats.handle(req,res,url);
if(await storeCatalog.route(req,res,url))return;
if(origin===allowed){res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Vary','Origin');}
res.setHeader('Cache-Control','no-store');
if(url.pathname==='/api/coupons' && req.method==='POST'){
  const json=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
  if(origin!==allowed)return json(403,{error:'forbidden'});
  if(!checkCoupon)return json(503,{error:'unavailable'});
  if(!req.headers['content-type']?.startsWith('application/json'))return json(415,{error:'invalid input'});
  let input='';
  try {
    for await(const chunk of req){input+=chunk;if(input.length>512)return json(413,{error:'invalid input'})}
    const result=checkCoupon(JSON.parse(input)?.code);
    return result?json(200,result):json(400,{error:'invalid input'});
  }catch{return json(400,{error:'invalid request'})}
}
if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.writeHead(origin===allowed?204:403);return res.end();}
if(await cloud.handle(req,res,url))return;
if(url.pathname==='/traffic'&&req.method==='GET'){try{const stats=await trafficStore.stats();res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});return res.end(JSON.stringify(stats))}catch{res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Traffic database unavailable'}))}}
if(url.pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:true}));}
if(url.pathname==='/event'&&req.method==='POST'){
if(origin!==allowed){res.writeHead(403);return res.end();}
let body='';req.on('data',chunk=>{body+=chunk;if(body.length>1024)req.destroy()});req.on('end',async()=>{let data;try{data=JSON.parse(body)}catch{res.writeHead(400);return res.end()}const {event,source}=data||{};if(!events.has(event)||!sources.has(source)){res.writeHead(400);return res.end()}try{if(event==='visit')await trafficStore.visit(source);record(event,source);res.writeHead(204);res.end()}catch{res.writeHead(503);res.end()}});return;}
res.writeHead(404);res.end();});
if(process.argv.includes('--test')){const assert=require('node:assert/strict');record('visit','tiktok');record('visit','tiktok');record('zalo','direct');assert.equal(counters['visit:tiktok'],2);assert.equal(counters['zalo:direct'],1);trafficStore.test();qtStats.test();const gridModule={exports:{}};require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../mini-decor/grid-v12.js'),'utf8'),{module:gridModule,require,console});gridModule.exports.test();const uxModule={exports:{}};require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../mini-decor/v13.js'),'utf8'),{module:uxModule,require,console});uxModule.exports.test();const v14Module={exports:{}};require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../mini-decor/v14.js'),'utf8'),{module:v14Module,require,console});v14Module.exports.test();const v16Module={exports:{}};require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../mini-decor/v16-core.js'),'utf8'),{module:v16Module,require,console});v16Module.exports.test();const v17Module={exports:{}};require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../mini-decor/v17-core.js'),'utf8'),{module:v17Module,require,console});v17Module.exports.test();console.log('Analytics counter tests passed');cloud.test();
  storeCatalog.prepare().catch(e=>{console.error('Image build failed',e.name);process.exitCode=1});
}else server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
