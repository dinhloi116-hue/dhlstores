const http=require('node:http');const cloud=require('./cloud.cjs');
const allowed='https://mini-decor-bio.onrender.com';
const events=new Set(['visit','zalo','whatsapp','copy_order','add_cart']);
const sources=new Set(['tiktok','direct','other']);
const counters={};const started=new Date().toISOString();const daily=Object.create(null);const vnDay=(date=new Date())=>new Date(date.getTime()+7*3600000).toISOString().slice(0,10);function traffic(){return {views:[...sources].reduce((n,s)=>n+(counters['visit:'+s]||0),0),today:daily[vnDay()]||0,since:started,sourceCounts:Object.fromEntries([...sources].map(s=>[s,counters['visit:'+s]||0]))};}
function record(event,source){const key=event+':'+source;counters[key]=(counters[key]||0)+1;if(event==='visit'){const day=vnDay();daily[day]=(daily[day]||0)+1;for(const k of Object.keys(daily))if(k!==day)delete daily[k];}console.log(JSON.stringify({site:'mini-decor',event,source,at:new Date().toISOString()}));}
const server=http.createServer(async(req,res)=>{
const url=new URL(req.url,'http://localhost');const origin=req.headers.origin;
if(origin===allowed){res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Vary','Origin');}
res.setHeader('Cache-Control','no-store');
if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.writeHead(origin===allowed?204:403);return res.end();}
if(await cloud.handle(req,res,url))return;
if(url.pathname==='/traffic'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});return res.end(JSON.stringify(traffic()));}
if(url.pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:true}));}
if(url.pathname==='/event'&&req.method==='POST'){
if(origin!==allowed){res.writeHead(403);return res.end();}
let body='';req.on('data',chunk=>{body+=chunk;if(body.length>1024)req.destroy()});req.on('end',()=>{try{const {event,source}=JSON.parse(body);if(!events.has(event)||!sources.has(source)){res.writeHead(400);return res.end();}record(event,source);res.writeHead(204);res.end()}catch{res.writeHead(400);res.end()}});return;}
res.writeHead(404);res.end();});
if(process.argv.includes('--test')){const assert=require('node:assert/strict');record('visit','tiktok');record('visit','tiktok');record('zalo','direct');assert.equal(counters['visit:tiktok'],2);assert.equal(counters['zalo:direct'],1);assert.equal(traffic().views,2);assert.equal(traffic().today,2);assert.equal(traffic().sourceCounts.tiktok,2);assert.equal(vnDay(new Date('2026-12-05T17:00:00Z')),'2026-12-06');console.log('Analytics counter tests passed');cloud.test();}else server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
