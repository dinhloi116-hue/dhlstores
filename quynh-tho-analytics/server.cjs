'use strict';
const http=require('node:http');
const assert=require('node:assert/strict');
const storefronts=new Set(['https://quynh-tho-bio.onrender.com','https://quynh-tho-handmade.onrender.com']);
const CHANNELS=['web','shopee','zalo','whatsapp'];
const startedAt=new Date().toISOString();
const dayOf=(now=new Date())=>new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
function counter(){let day='',visitors=new Set(),events=new Set(),clicks={web:0,shopee:0,zalo:0,whatsapp:0};function rotate(now){const next=dayOf(now);if(day!==next){day=next;visitors=new Set();events=new Set();clicks={web:0,shopee:0,zalo:0,whatsapp:0}}}function record(data,now=new Date()){rotate(now);if(!data||data.day!==day||typeof data.visitor!=='string'||!/^[a-f0-9]{32}$/.test(data.visitor)||!['visit','click'].includes(data.kind))return false;if(data.kind==='click'&&(!CHANNELS.includes(data.channel)||typeof data.event!=='string'||!/^[a-f0-9]{32}$/.test(data.event)))return false;if(visitors.size>=100000&&!visitors.has(data.visitor))return false;if(data.kind==='click'&&!events.has(data.event)){if(events.size>=300000)return false;events.add(data.event);clicks[data.channel]++}visitors.add(data.visitor);return true}function stats(now=new Date()){rotate(now);return {day,visitors:visitors.size,clicks:{...clicks},startedAt,persistent:false,metric:'daily_unique_browser_estimate'}}return {record,stats}}
const state=counter();
function test(){const c=counter(),d=new Date('2026-12-06T16:00:00Z'),next=new Date('2026-12-06T17:00:00Z'),a='a'.repeat(32),b='b'.repeat(32),evt='c'.repeat(32);assert.equal(dayOf(d),'2026-12-06');assert.equal(dayOf(next),'2026-12-07');assert.equal(c.record({day:dayOf(d),visitor:a,kind:'visit'},d),true);c.record({day:dayOf(d),visitor:a,kind:'visit'},d);assert.equal(c.stats(d).visitors,1);const click={day:dayOf(d),visitor:b,kind:'click',channel:'zalo',event:evt};assert.equal(c.record(click,d),true);c.record(click,d);assert.equal(c.stats(d).clicks.zalo,1);assert.equal(c.stats(d).visitors,2);assert.equal(c.record({...click,channel:'bad'},d),false);assert.equal(c.record({...click,visitor:'phone'},d),false);assert.equal(c.record({...click,day:'2026-12-05'},d),false);assert.equal(c.stats(next).visitors,0);assert.equal(c.stats(next).clicks.zalo,0);assert.equal(c.stats(next).persistent,false);console.log('13 daily counter assertions passed')}
if(process.argv.includes('--test')){test();process.exit(0)}
let checkCode;
try {
  checkCode = require('./coupons.cjs').loadCoupons(process.env.QT_COUPONS_JSON);
} catch {
  console.error('Invalid QT_COUPONS_JSON configuration. Voucher checks unavailable.');
}
const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Vary','Origin');
  if (storefronts.has(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  const json = (status, value) => {
    if (res.headersSent) return;
    res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(value));
  };
  let url;
  try { url = new URL(req.url,'http://localhost'); }
  catch { return json(400,{error:'bad request'}); }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type');
    res.writeHead(storefronts.has(origin) ? 204 : 403);
    return res.end();
  }
  if (req.method === 'GET' && url.pathname === '/health') return json(200,{ok:true});
  if (req.method === 'GET' && url.pathname === '/stats') return json(200,state.stats());
  const coupon = url.pathname === '/api/coupons';
  if (req.method !== 'POST' || (!coupon && url.pathname !== '/event')) return json(404,{error:'not found'});
  if (!storefronts.has(origin)) return json(403,{error:'origin'});
  let body = '';
  req.setEncoding('utf8');
  req.on('data', chunk => {
    if (res.headersSent) return;
    if (body.length + chunk.length > 1024) return json(413,{error:'too large'});
    body += chunk;
  });
  req.on('end', () => {
    if (res.headersSent) return;
    let data;
    try { data = JSON.parse(body); }
    catch { return json(400,{error:'invalid json'}); }
    if (coupon) {
      if (!checkCode) return json(503,{error:'unavailable'});
      const result = checkCode(data?.code);
      return result ? json(200,result) : json(400,{error:'invalid input'});
    }
    if (!state.record(data)) return json(400,{error:'invalid event'});
    return json(200,state.stats());
  });
  req.on('error', () => json(400,{error:'invalid request'}));
});
server.requestTimeout = 15000;
server.headersTimeout = 10000;
if (require.main === module) server.listen(Number(process.env.PORT)||10000, '0.0.0.0');
module.exports = server;
