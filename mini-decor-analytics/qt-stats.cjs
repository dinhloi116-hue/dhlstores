'use strict';
// Same in-memory, Vietnam-day counter as the original Quynh Tho service.
const assert=require('node:assert/strict');
const {shops}=require('./shop-hosts.cjs');
const CHANNELS=['web','shopee','zalo','whatsapp'];
const startedAt=new Date().toISOString();
const dayOf=(now=new Date())=>new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
function counter(){let day='',visitors=new Set(),events=new Set(),clicks={web:0,shopee:0,zalo:0,whatsapp:0};function rotate(now){const next=dayOf(now);if(day!==next){day=next;visitors=new Set();events=new Set();clicks={web:0,shopee:0,zalo:0,whatsapp:0}}}function record(data,now=new Date()){rotate(now);if(!data||data.day!==day||typeof data.visitor!=='string'||!/^[a-f0-9]{32}$/.test(data.visitor)||!['visit','click'].includes(data.kind))return false;if(data.kind==='click'&&(!CHANNELS.includes(data.channel)||typeof data.event!=='string'||!/^[a-f0-9]{32}$/.test(data.event)))return false;if(visitors.size>=100000&&!visitors.has(data.visitor))return false;if(data.kind==='click'&&!events.has(data.event)){if(events.size>=300000)return false;events.add(data.event);clicks[data.channel]++}visitors.add(data.visitor);return true}function stats(now=new Date()){rotate(now);return {day,visitors:visitors.size,clicks:{...clicks},startedAt,persistent:false,metric:'daily_unique_browser_estimate'}}return {record,stats}}
const state=counter();
function test(){const c=counter(),d=new Date('2026-12-06T16:00:00Z'),next=new Date('2026-12-06T17:00:00Z'),a='a'.repeat(32),b='b'.repeat(32),evt='c'.repeat(32);assert.equal(dayOf(d),'2026-12-06');assert.equal(dayOf(next),'2026-12-07');assert.equal(c.record({day:dayOf(d),visitor:a,kind:'visit'},d),true);c.record({day:dayOf(d),visitor:a,kind:'visit'},d);assert.equal(c.stats(d).visitors,1);const click={day:dayOf(d),visitor:b,kind:'click',channel:'zalo',event:evt};assert.equal(c.record(click,d),true);c.record(click,d);assert.equal(c.stats(d).clicks.zalo,1);assert.equal(c.stats(d).visitors,2);assert.equal(c.record({...click,channel:'bad'},d),false);assert.equal(c.record({...click,visitor:'phone'},d),false);assert.equal(c.record({...click,day:'2026-12-05'},d),false);assert.equal(c.stats(next).visitors,0);assert.equal(c.stats(next).clicks.zalo,0);assert.equal(c.stats(next).persistent,false);console.log('13 daily counter assertions passed')}

async function handle(req,res,url){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  const permitted=req.headers.origin===shops.qt;
  if(permitted)res.setHeader('Access-Control-Allow-Origin',shops.qt);
  const json=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))};
  if(req.method==='OPTIONS'){
    res.writeHead(permitted?204:403,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end();
  }
  if(req.method==='GET'&&url.pathname==='/qt/stats')return json(200,state.stats());
  if(!permitted)return json(403,{error:'origin'});
  if(req.method!=='POST'||url.pathname!=='/qt/event')return json(404,{error:'not found'});
  try{
    let body='';req.setEncoding('utf8');
    for await(const chunk of req){body+=chunk;if(body.length>1024)return json(413,{error:'too large'})}
    if(!state.record(JSON.parse(body)))return json(400,{error:'invalid event'});
    return json(200,state.stats());
  }catch{return json(400,{error:'invalid request'})}
}
module.exports={handle,test};
