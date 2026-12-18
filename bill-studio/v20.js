/* Bill Studio V2.0 pure pricing and financial calculations */
(function(root){
'use strict';
const key=v=>String(v??'').trim().toUpperCase();
const amount=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=999999999999?v:null;
function entered(v){let s=String(v??'').trim();if(!s)return null;if(!/^\d+(?:[., ]\d{3})*$/.test(s))return null;return amount(Number(s.replace(/[., ]/g,'')))}
function priceBook(sets){
 let result=Object.create(null),conflicts=new Set(),warnings=[];
 const defs=[
 {name:'Patch & Badge',kind:'tier',heads:{1:'MÃ SKU',4:'GIÁ VỐN',6:'SỈ 2–9',9:'SỈ 10–24',10:'SỈ 25–49',11:'SỈ TỪ 50'},retail:5,cost:4,columns:[6,9,10,11]},
 {name:'Nameset cầu thủ',kind:'tier',heads:{1:'MÃ SKU',6:'GIÁ VỐN / BỘ',8:'GIÁ 2–9',9:'SỈ TỪ 10',10:'SỈ TỪ 25',11:'SỈ TỪ 50'},retail:7,cost:6,columns:[8,9,10,11]},
 {name:'Áo bóng đá',kind:'shirt',heads:{1:'MÃ SKU',4:'GIÁ LẺ',6:'GIÁ SỈ',9:'GIÁ VỐN'},retail:4,cost:9,columns:[6]}
 ];
 for(let i=0;i<defs.length;i++){let d=defs[i],r=sets[i]||[],head=r[0]||[];
 // In both Sheet layouts the retail and cost columns are stable.
 if(d.kind==='tier' && key(head[d.columns[0]]).startsWith('SỈ 1 ×3')){
   d.heads={1:'MÃ SKU',[d.cost]:'GIÁ VỐN',[d.retail]:i===0?'LẺ':'GIÁ LẺ'};
   d.columns=[];
 }
 if(Object.entries(d.heads).some(([c,t])=>!key(head[c]).startsWith(t))){warnings.push('Không đọc giá sỉ: tiêu đề '+d.name+' đã đổi');continue}
 for(let row of r.slice(1)){let sku=key(row[1]);if(!sku)continue;let p={sku,kind:d.kind,source:d.name,retail:amount(row[d.retail]),cost:amount(row[d.cost]),tiers:d.columns.map(c=>amount(row[c]))};
 if(result[sku]&&JSON.stringify(result[sku])!==JSON.stringify(p)){conflicts.add(sku);continue}result[sku]=p}}
 for(let sku of conflicts)delete result[sku];return {items:Object.values(result),warnings:[...warnings,...[...conflicts].map(k=>'Giá sỉ mâu thuẫn: '+k)]};
}
function priceAt(p,qty,mode='tier'){
 if(!p||!Number.isSafeInteger(qty)||qty<1)return {price:null,reason:'Thiếu SKU hoặc số lượng'};
 if(['retail','wholesale','withShirts'].includes(mode)){
   if(!amount(p.cost))return {price:null,reason:'Thiếu vốn'};
   const wholesale=mode!=='retail' && p.kind==='tier';
   const shirt=mode==='withShirts' && p.kind==='shirt';
   const factor=qty>=20?1.5:qty>=2?2:3;
   const price=amount(wholesale?Math.ceil(p.cost*factor/1000)*1000:shirt?p.tiers?.[0]:p.retail);
   const label=wholesale?'Sỉ · '+qty+' SP × '+String(factor).replace('.',','):shirt?'Sỉ áo':'Lẻ';
   return !price||price<p.cost?{price:null,reason:'Thiếu giá hoặc dưới vốn · '+label}:{price,label};
 }
 let index=qty>=50?3:qty>=25?2:qty>=10?1:qty>=2?0:-1;
 if(p.kind==='shirt'){if(mode!=='shirt')return {price:null,reason:'Áo: chọn chế độ giá sỉ áo'};index=0}
 let price=index<0?p.retail:p.tiers[index],label=p.kind==='shirt'?'Sỉ áo':index<0?'Lẻ':['2–9','10–24','25–49','50+'][index];
 if(price===null||price===undefined||p.cost===null)return {price:null,reason:'Thiếu giá/vốn '+label};
 if(label==='Lẻ')price=Math.floor(price/1000)*1000;
 if(price<p.cost)return {price:null,reason:'Giá '+label+' thấp hơn vốn sau làm tròn'};
 return {price,label};
}
function resolveSKU(r,products){let p=r.productId&&products.find(x=>x.id===r.productId);if(p&&(key(p.name)===key(r.name)||r.image&&r.image===p.image))return key(p.sku);
 let matches=products.filter(x=>key(x.sku)===key(r.name)&&key(x.sku));if(matches.length===1)return key(matches[0].sku);
 matches=products.filter(x=>key(x.name)===key(r.name)&&key(x.sku)&&(!r.image||r.image===x.image));return matches.length===1?key(matches[0].sku):''}
function planPrices(rr,products,book,mode){let map=new Map(book.map(x=>[x.sku,x])),count=new Map(),skus=rr.map(r=>resolveSKU(r,products));
 rr.forEach((r,i)=>{if(skus[i]&&Number.isSafeInteger(r.qty)&&r.qty>0)count.set(skus[i],(count.get(skus[i])||0)+r.qty)});
 const explicit=['retail','wholesale','withShirts'].includes(mode);
 let total=0;
 if(explicit)for(const [sku,n] of count)if(map.get(sku)?.kind==='tier')total+=n;
 return rr.map((r,i)=>{let sku=skus[i];
 if(explicit){
   const product=map.get(sku);
   const skip=reason=>({id:r.id,price:null,reason,eligibleQty:total});
   if(!product||!Number.isSafeInteger(r.qty)||r.qty<1)return skip('Kiểm tra SKU / SL');
   if(r.comboId||r.priceFactor)return skip('Giữ giá combo hoặc công thức riêng');
   if(amount(r.cost)!==product.cost)return skip('Vốn khác danh mục');
   const result=priceAt(product,product.kind==='tier'?total:r.qty,mode);
   return {id:r.id,sku,eligibleQty:total,...result};
 }
 if(!sku||!r.qty)return {id:r.id,price:null,reason:'Chưa liên kết SKU'};let result=priceAt(map.get(sku),count.get(sku),mode);if(result.price!==null&&amount(r.cost)!==null&&result.price<r.cost)return {id:r.id,price:null,reason:'Giá thấp hơn vốn đã nhập'};return {id:r.id,sku,...result}})
}
function roundAdjustment(total,mode){return mode==='down1000'&&Number.isSafeInteger(total)&&total>=0?total%1000:0}
function finances(d){let f=d.fields||{},rr=(d.rows||[]).filter(r=>r.qty>0&&(r.name||r.image||r.price>0)),sub=rr.reduce((n,r)=>n+r.price*r.qty,0),shipping=entered(f.shipping)??0,discount=f.discountMode==='percent'?Math.round(sub*Math.max(0,Math.min(100,Number(String(f.discount||'').replace(',','.'))||0))/100):(entered(f.discount)??0);discount=Math.min(sub,discount);let rounding=roundAdjustment(sub+shipping-discount,f.totalRound);discount+=rounding;
 let total=sub+shipping-discount,cost=0,missing=0;for(let r of rr){let c=amount(r.cost);if(c===null)missing++;else cost+=c*r.qty}
 let shipCost=entered(f.actualShipping),other=entered(f.otherFees),expenseKnown=shipCost!==null&&other!==null,expenses=(shipCost??0)+(other??0),gross=missing?null:sub-discount-cost,net=missing||!expenseKnown?null:total-cost-expenses,estimated=missing?null:total-cost-expenses;
 let known=['waiting','deposit','paid','sent'].includes(f.orderStatus),paid=known?(f.orderStatus==='paid'?total:Math.min(total,entered(f.paidAmount)??0)):0;
 return {count:rr.length,qty:rr.reduce((n,r)=>n+r.qty,0),sub,discount,rounding,total,revenue:sub-discount,shipping,cost,missing,shipCost,other,expenses,expenseKnown,gross,net,estimated,paid,due:known?Math.max(0,total-paid):0,unknown:known?0:total};
}
function periodBounds(period,date){if(period==='all')return ['0000-01-01','9999-12-31'];if(!/^\d{4}-\d{2}(?:-\d{2})?$/.test(date||''))return null;
 if(period==='month'){let m=date.slice(0,7);let [y,n]=m.split('-').map(Number);if(n<1||n>12)return null;return [m+'-01',m+'-'+String(new Date(Date.UTC(y,n,0)).getUTCDate()).padStart(2,'0')]}
 if(date.length!==10)return null;let d=new Date(date+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)return null;if(period==='day')return [date,date];
 if(period!=='week')return null;d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));let a=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+6);return [a,d.toISOString().slice(0,10)]
}
function dashboard(bills,products,period,date,shop,includeDraft=false){let range=periodBounds(period,date);if(!range)throw Error('Chọn kỳ báo cáo hợp lệ');let groups=new Map(),drafts=0,duplicates=0,list=[],top=new Map(),daily=new Map();
 for(let d of bills){let f=d.fields||{},name=String(f.shop||'').trim()||'(Chưa đặt shop)';if(shop&&name!==shop||!f.date||f.date<range[0]||f.date>range[1])continue;let m=finances(d);if(!m.count)continue;if(!f.stockCommit){drafts++;if(!includeDraft)continue}let k=f.code?key(name)+'|'+key(f.code):'ID:'+d.id;let g=groups.get(k)||[];g.push({d,m,shop:name});groups.set(k,g)}
 let t={count:0,qty:0,revenue:0,total:0,paid:0,due:0,unknown:0,cost:0,expenses:0,net:0,complete:0,incomplete:0,drafts,duplicates:0};
 for(let g of groups.values()){if(g.length>1){duplicates+=g.length;continue}let x=g[0],m=x.m,f=x.d.fields;t.count++;for(let k of ['qty','revenue','total','paid','due','unknown','cost','expenses'])t[k]+=m[k];if(m.net===null)t.incomplete++;else{t.net+=m.net;t.complete++}
 list.push(x);let day=daily.get(f.date)||{date:f.date,revenue:0,net:0,complete:0};day.revenue+=m.revenue;if(m.net!==null){day.net+=m.net;day.complete++}daily.set(f.date,day);
 for(let r of x.d.rows){if(!r.qty||!r.name&&!r.image&&!r.price)continue;let sku=resolveSKU(r,products),k=sku||'NAME:'+key(r.name||r.productId||'(ảnh)'),p=top.get(k)||{sku,name:r.name||'(Sản phẩm ảnh)',qty:0,sales:0};p.qty+=r.qty;p.sales+=r.qty*r.price;top.set(k,p)}}
 t.duplicates=duplicates;return {totals:t,range,list:list.sort((a,b)=>b.d.fields.date.localeCompare(a.d.fields.date)),top:[...top.values()].sort((a,b)=>b.qty-a.qty||b.sales-a.sales),daily:[...daily.values()].sort((a,b)=>a.date.localeCompare(b.date))}}
const api={priceBook,priceAt,resolveSKU,planPrices,finances,periodBounds,dashboard,entered,roundAdjustment};
if(typeof module==='object'&&module.exports)module.exports=api;else root.BillV20=api;
})(globalThis);
