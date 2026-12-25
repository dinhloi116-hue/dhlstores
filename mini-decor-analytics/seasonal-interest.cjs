'use strict';
// Aggregate by published parent ID and Vietnam day only. No customer identifiers,
// quantities, order details or persistent data. A restart resets the short window.
const day = ms => Math.floor((ms + 7*3600000)/86400000);
function makeInterest(){
  const shops = {qt:new Map(),md:new Map()};
  function windowFor(shop,now){
    const days=shops[shop],today=day(now);
    for(const d of days.keys())if(d<today-6 || d>today)days.delete(d);
    if(!days.has(today))days.set(today,new Map());
    return {days,today};
  }
  const visible = data => new Set(data.products.filter(p=>!p.hidden && !data.hidden?.includes(p.id) &&
    typeof p.id==='string' && /^[a-zA-Z0-9_-]{1,80}$/.test(p.id)).map(p=>p.id));
  function add(data,ids,now=Date.now()){
    if(!Array.isArray(ids)||!ids.length||ids.length>24)return false;
    const valid=visible(data), {days,today}=windowFor(data.shop,now);
    const bucket=days.get(today);
    for(const id of new Set(ids))if(valid.has(id))bucket.set(id, Math.min(10000,(bucket.get(id)||0)+1));
    return true;
  }
  function ranked(data,now=Date.now()){
    const valid=visible(data), {days,today}=windowFor(data.shop,now);
    const totals=new Map();
    for(const [d,bucket] of days)for(const [id,n] of bucket){
      if(!valid.has(id))continue;
      const item=totals.get(id)||{id,hits:0,score:0};
      item.hits+=n;item.score+=n*(7-(today-d));totals.set(id,item);
    }
    return [...totals.values()].filter(x=>x.hits>=3).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
      .slice(0,12).map(x=>x.id);
  }
  return {add,ranked};
}
module.exports={makeInterest};
