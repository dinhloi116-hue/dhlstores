import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {loadCoupons} from './coupons.cjs';
const read=name=>readFileSync(new URL('../mini-decor/'+name,import.meta.url),'utf8');
const load=(file,name)=>vm.runInNewContext(read(file)+';'+name);
const moduleFrom=async name=>import('data:text/javascript;base64,'+Buffer.from(read(name)).toString('base64'));
const {selection,quote,limit,validLines,orderData}=await moduleFrom('shop-core.js');
const {renderBill}=await moduleFrom('bill.js');
const vi=load('catalog.js','PRODUCTS'),en=load('en-catalog.js','EN_PRODUCTS');
const core=load('order-core.js','OrderCore');
assert.equal(new Set(vi.map(p=>p.id)).size,57);
assert.equal(en.length,vi.length);
const money=n=>n.toLocaleString('vi-VN')+'đ';
for (const p of vi) {
  const alt=en.find(x=>x.id===p.id);
  assert.equal(p.price,alt.price);
  assert.equal(p.variantSize,alt.variantSize);
  if(p.productGroup)assert.equal(vi.filter(x=>x.productGroup===p.productGroup&&x.shortName.slice(0,4)===p.shortName.slice(0,4)).length,2);
  for(const qty of [1,2,3,5,1000]){
    const rows=selection(vi,{[p.id]:qty},new Set(),x=>x.price);
    const q=quote(rows),o=orderData(rows,'MD-TEST0000001',Date.parse('2026-12-23T18:00:00Z'));
    assert(core.valid(o));assert.equal(o.date,'2026-12-24');
    const admin=core.calc(o.items);
    for(const k of Object.keys(admin))assert.equal(q[k],admin[k]);
    const globalQuote=quote(rows,null,true);
    assert.equal(globalQuote.shipping,null);assert.equal(globalQuote.discount,0);
  }
}
const basket={MD034:1,MD035:1,MD006:2};
const subset=selection(vi,basket,new Set(['MD006']),p=>p.price);
assert.equal(quote(subset).total,148000);
assert.equal(basket.MD006,2);
assert.equal(quote(selection(vi,basket,new Set(),p=>p.price)).total,185400);
assert.equal(quote([]).total,0);
assert.equal(limit({status:'out_of_stock'}),0);
assert.equal(limit({status:'in_stock',availableUpTo5:5}),1000);
assert.equal(limit({status:'in_stock',availableUpTo5:2}),2);
assert(!validLines(subset,id=>id==='MD035'?0:1));
assert(!validLines([],()=>5));
const at=Date.parse('2026-12-24T00:00:00+07:00');
const check=loadCoupons(JSON.stringify([{code:'SAMPLE',percent:15,startAt:'2026-12-24T00:00',endAt:'2026-12-25T00:00'}]));
const c=check('sample',at);
assert(!check('sample',at-1).valid);
assert(!check('other',at).valid);
assert.equal(quote(subset,c,false,at).total,125800);
assert.equal(quote(subset,c,false,c.expiresAt).total,148000);
assert.equal(quote([{qty:3,price:69000}],{...c,percent:5},false,at).rate,10);
assert.equal(quote([{qty:3,price:69000}],c,false,at).rate,15);
// Confirm bill content and extents without uploading contact details or sending an order.
const draws=[];
const canvas={toBlob:fn=>fn({ok:true}),getContext:()=>({
  measureText:v=>({width:v.length*15}),fillRect(){},fillText(value,x,y){draws.push([value,x,y])}
})};
globalThis.document={createElement:()=>canvas};
const q=quote(subset);
await renderBill(subset.map(p=>({...p,image:null})),{id:'MD-TEST0000001',quote:{...q,format:money}});
assert(draws.every(([,x,y])=>x<=canvas.width&&y<=canvas.height));
assert(draws.some(([s])=>s===money(148000)));
assert(!draws.some(([s])=>s.includes('MD006')));
console.log('Checkout passed for '+vi.length+' SKUs, both languages, admin totals, stock, vouchers, partial-cart receipts and Vietnam dates.');

