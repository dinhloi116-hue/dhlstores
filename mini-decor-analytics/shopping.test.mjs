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
// Preserve existing historical receipts, but price newly exported orders by merchandise amount.
assert.equal(core.calc([{sku:'MD001',qty:1,price:69000}]).shipping,20000);
for(const [price,qty,fee] of [[49999,1,20000],[50000,1,20000],[50001,1,0],[9000,2,20000],[9000,6,0],[25000,2,20000]]){
  const item={id:'MD001',price,qty};
  assert.equal(quote([item]).shipping,fee);
  assert.equal(core.calc(orderData([item],'MD-TEST12345678',Date.now()).items).shipping,fee);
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


// Exercise the live shared checkout for both brands, including an upgrade from cached catalog data.
{
let s=read('chung/shop.js');
const take=(start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)));
for (let qt of [true,false]){
const source={policy:{shipping:qt?25000:20000,freeFrom:2,discountFrom:3,discountPercent:10,wholesale:17000,wholesaleFrom:10}};
let ctx={source,qt,en:false,sum:rows=>ctx.quote(rows),mode:"buy",focusItem:{id:"one"},max:()=>100,money:x=>x,btn:()=>"BUTTON"};
vm.runInNewContext(take('const policy=()=>','function validLines(')+take('function incentives(rows','function mountTet('),ctx);
for(const [price,qty,show] of [[49999,1,false],[50000,1,false],[50001,1,false],[25000,2,true],[9000,1,false],[9000,2,false],[9000,3,false],[9000,5,true],[9000,6,false],[69000,1,false]]){
 let rows=[{id:'one',price,qty}],box={hidden:true};
 const q=ctx.quote(rows);ctx.incentives(rows,q,box);
 const sub=price*qty,fee=sub>50000?0:source.policy.shipping;
 assert.equal(q.shipping,fee);assert.equal(q.total,sub-(qty>=3?Math.round(sub*.1):0)+fee);assert.equal(box.hidden,!show);assert.equal(rows[0].qty,qty);
 assert.equal(ctx.quote(rows,{valid:true,percent:25}).shipping,fee);
 assert.equal(ctx.quote(rows,null,true).shipping,null);
}
source.policy.freeAbove=70000;
assert.equal(ctx.quote([{qty:1,price:69000}]).shipping,source.policy.shipping);
console.log(qt?'QT':'MD','50k subtotal boundary, receipt, discounts, international, offers OK');
}
}

// Check the exact subtotal on each brand's receipt, including a discount that brings it below the cutoff.
{
  const shop=read('chung/shop.js');
  const block=(start,end)=>shop.slice(shop.indexOf(start),shop.indexOf(end,shop.indexOf(start)));
  for(const qt of [true,false]){
    const fee=qt?25000:20000;
    const ctx={source:{policy:{shipping:fee,freeAbove:50000,discountFrom:3,discountPercent:10,wholesale:17000,wholesaleFrom:10}},
      qt,brand:qt?'Quỳnh Thỏ Handmade':'Mini Decor',intl:'',en:false,document:globalThis.document,previewURL:s=>s,unit:p=>p.price};
    vm.runInNewContext(block('const policy=()=>','function validLines(')+block('function totals(items','const btn=(act'),ctx);
    for(const [qty,price,shipping] of [[1,49999,fee],[1,50000,fee],[1,50001,0],[1,49000,fee],[2,25000,fee],[6,9000,0],[1,55000,0],[1,59000,0]]){
      const items=[{name:'Mẫu thử',qty,price,id:'MD001'}],q=ctx.quote(items);
      draws.length=0;
      await ctx.renderBill(items,{quote:{...q,format:money}});
      assert.equal(q.shipping,shipping);
      assert(draws.some(([s])=>s===(shipping?money(shipping):'Miễn phí')));
      assert(draws.some(([s])=>s===money(q.total)));
      assert(draws.every(([,x,y])=>x<=canvas.width&&y<=canvas.height));
    }
    assert.equal(ctx.quote([{price:35000,qty:10,stem:true}]).total,qt?153000:315000);
  }
  console.log('Both storefront receipts and pre-discount shipping rates passed.');
}
