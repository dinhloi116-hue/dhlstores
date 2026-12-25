'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const fs=require('node:fs');
const {makeInterest}=require('./seasonal-interest.cjs');
const code=fs.readFileSync(path.join(__dirname,'../mini-decor/chung/shop.js'),'utf8');
const iso=d=>new Date(d*86400000).toISOString().slice(0,10);
const day=s=>Date.parse(s+'T00:00Z')/86400000;
for(const shop of ['qt','md'])for(const lang of ['vi','en']){
  const node=()=>({addEventListener(){},showModal(){},setAttribute(){},append(){},querySelectorAll:()=>[],querySelector:()=>({open:false})});
  const ctx={assert,URL,window:{},location:new URL('https://example.org/'),
    document:{addEventListener(){},currentScript:{dataset:{shop}},documentElement:{lang},createElement:node,body:node(),getElementById:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){}},fetch:(url,req)=>{ctx.sent.push(JSON.parse(req.body));return Promise.resolve()},sent:[]};
  const inject="window.cal={liveThemes,localDay,yearThemes,seasonPlan,source,list,recordInterest,readInterest,skuPanel};";
  vm.runInNewContext(code.replace('bridge();window.commonStoreMounted=true;',inject),ctx);
  const {liveThemes,localDay,yearThemes,seasonPlan,source,list,recordInterest,readInterest}=ctx.window.cal;
  const season=d=>seasonPlan(day(d));
  const dated=yearThemes(2027);
  assert.equal(dated.length,20);
  assert.equal(iso(dated.find(e=>e.key==='tet').end),'2027-02-06');
  assert.equal(iso(dated.find(e=>e.key==='moon').end),'2027-09-15');
  assert.equal(iso(dated.find(e=>e.key==='vulan').end),'2027-08-16');
  assert.equal(iso(dated.find(e=>e.key==='mother').end),'2027-05-09');
  assert.equal(iso(dated.find(e=>e.key==='father').end),'2027-06-20');
  for(const e of dated){
    const isOn=d=>liveThemes(d).some(x=>x.key===e.key);
    assert(e.end-e.start===45||e.end-e.start===46);
    assert(!isOn(e.start-1)&&isOn(e.start)&&isOn(e.end)&&!isOn(e.end+1),e.key);
    assert(seasonPlan(e.start).candidates.some(x=>x.key===e.key),e.key);
    const midnight=e.start*86400000-7*3600000;
    assert.equal(localDay(midnight-1),e.start-1);assert.equal(localDay(midnight),e.start);
  }
  for(let d=day('2026-12-26');d<day('2028-01-01');d++){
    const {active,candidates,rank}=seasonPlan(d);
    assert(active,iso(d));
    assert.equal(rank(active.picks[0].parent),0);
    for(const theme of candidates){
      assert(theme.picks.length);
      assert.equal(new Set(theme.picks.map(p=>p.id)).size,theme.picks.length);
    }
  }
  const now=season('2026-12-26');
  assert.equal(now.active.key,'tet');
  assert(!now.candidates.some(x=>x.key==='xmas'));
  assert.equal(season('2027-02-07').active.key,'valentine');
  assert.equal(season('2027-12-26').active.year,2028);
  if(shop==='md'){
    assert.match(now.active.picks[0].model,/^TT11/);
    const markup=ctx.window.cal.skuPanel(now.active.picks[0]);
    const choices=Array.from(markup.matchAll(/class="sku-choice" data-item="([^"]+)"/g),m=>m[1]);
    assert.equal(choices.length,24);
    assert.deepEqual(choices.slice(0,2),Array.from(list.filter(x=>x.model.startsWith('TT11 ')),x=>x.id));
    assert.match(seasonPlan(day('2027-09-12'),'moon').active.picks[0].model,/^TT10/);
  }
  const p=now.active.picks[0];
  recordInterest([{id:p.id,xxx:'ignored'},p]);recordInterest([p]);
  assert.deepEqual(ctx.sent,[[p.parent]]);
  source.hidden=[p.parent];
  assert(!season('2026-12-26').active.picks.some(x=>x.parent===p.parent));
  source.hidden=[];
  for(const x of list)if(x.parent===p.parent)x.stock=0;
  assert(!season('2026-12-26').active.picks.some(x=>x.parent===p.parent));
  for(const x of list)if(x.parent===p.parent)x.stock=null;
  const after=season('2026-12-26').active.picks;
  const next=after.find(x=>x.parent!==after[0].parent);
  readInterest({headers:{get(){return next.parent}}});
  assert.equal(season('2026-12-26').active.picks[0].parent,next.parent);
  if(process.env.PRINT_CALENDAR&&lang==='vi'&&shop==='qt')console.log(JSON.stringify(dated.map(e=>[e.name,iso(e.start),iso(e.end)])));
  console.log(shop,lang,'passed: 371 days, all starts/ends, midnight, stock and trends');
}
const tracker=makeInterest();
const data={shop:'md',products:[{id:'a'},{id:'b'},{id:'x',hidden:true}]};
const first=Date.parse('2027-04-05T00:00:00+07:00');
tracker.add(data,['a','a','a','bad','x'],first);
assert.deepEqual(tracker.ranked(data,first),[]);
for(let n=0;n<3;n++){
  tracker.add(data,['a','x','bad'],first);
  tracker.add({...data,shop:'qt'},['b'],first);
}
assert.deepEqual(tracker.ranked(data,first),['a']);
assert.deepEqual(tracker.ranked({...data,shop:'qt'},first),['b']);
for(let n=0;n<3;n++)tracker.add(data,['b'],first+5*86400000);
assert.deepEqual(tracker.ranked(data,first+6*86400000),['b','a']);
assert.deepEqual(tracker.ranked(data,first+7*86400000),['b']);
assert.deepEqual(tracker.ranked(data,first+12*86400000),[]);
console.log('Shop isolation, minimum hits and 7-day expiry passed.');

