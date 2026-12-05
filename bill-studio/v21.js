/* Bill Studio V2.1: recognition, payment ledger and profit allocation */
(function(root){
'use strict';
const txt=v=>String(v??'').trim(),key=v=>txt(v).toUpperCase(),moneyInt=v=>Number.isSafeInteger(v)&&v>=0&&v<=999999999999;
function imageMatches(img,products){let exact=products.filter(p=>p.image&&p.image===img);return {match:exact.length===1?exact[0]:null,ambiguous:exact.length>1,candidates:exact}}
function parseLedger(raw){if(!raw)return null;let l;try{l=typeof raw==='string'?JSON.parse(raw):raw}catch{throw Error('Lịch sử thanh toán không hợp lệ')}
 if(!l||l.version!==1||!moneyInt(l.opening)||!Array.isArray(l.events)||l.events.length>1000)throw Error('Lịch sử thanh toán không hợp lệ');
 let ids=new Set(),sum=l.opening;for(let e of l.events){if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)||!Number.isSafeInteger(e.delta)||!e.delta||Math.abs(e.delta)>999999999999||!['payment','adjustment'].includes(e.kind)||e.kind==='payment'&&e.delta<0||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||typeof e.note!=='string'||e.note.length>200||typeof e.method!=='string'||e.method.length>50)throw Error('Giao dịch thanh toán không hợp lệ');ids.add(e.id);sum+=e.delta;if(!moneyInt(sum))throw Error('Số dư thanh toán không hợp lệ')}
 return l;
}
function ledgerTotal(l){return l?l.opening+l.events.reduce((n,e)=>n+e.delta,0):0}
function addPayment(raw,paid,total,delta,kind,meta){
 if(!moneyInt(paid)||!moneyInt(total)||paid>total||!Number.isSafeInteger(delta)||delta===0||!['payment','adjustment'].includes(kind))throw Error('Số tiền không hợp lệ');
 let l=parseLedger(raw)||{version:1,opening:paid,events:[]},before=ledgerTotal(l);
 if(kind==='payment'&&(before!==paid||delta<1||delta>total-paid))throw Error('Số thu không khớp hoặc vượt công nợ');
 if(kind==='adjustment'&&(before+delta!==paid||!txt(meta.note)))throw Error('Đối soát phải có lý do và khớp số đã thu');
 if(l.events.some(e=>e.id===meta.id))throw Error('Giao dịch đã tồn tại');
 let next={...l,events:[...l.events,{id:meta.id,at:meta.at,delta,kind,method:txt(meta.method),note:txt(meta.note)}]};parseLedger(next);return {ledger:next,paid:ledgerTotal(next)}
}
function customerKey(d,customers){let f=d.fields||{},ref=txt(f.customerRef),name=txt(f.customer);
 if(ref){let c=customers.find(x=>x.id===ref);return {key:'ID:'+ref,name:c?c.name+(c.phone?' · '+c.phone:''):name||'Khách đã lưu (đã xóa hồ sơ)',linked:true}}
 let matches=customers.filter(c=>key(c.name+(c.phone?' · '+c.phone:''))===key(name)&&name&&c.phone);
 if(matches.length===1)return {key:'ID:'+matches[0].id,name:matches[0].name+' · '+matches[0].phone,linked:true};
 return {key:'BILL:'+d.id,name:(name||'Chưa tên')+' · chưa liên kết',linked:false}
}
function splitAmount(total,weights){if(!Number.isSafeInteger(total)||total<0||weights.some(w=>!Number.isSafeInteger(w)||w<0))throw Error('Giá trị phân bổ không hợp lệ');if(!weights.length)return [];
 let W=weights.map(BigInt),sum=W.reduce((a,b)=>a+b,0n);if(sum===0n){W=W.map(()=>1n);sum=BigInt(W.length)}
 let raw=W.map((w,i)=>{let n=BigInt(total)*w;return {i,whole:Number(n/sum),rem:n%sum}}),left=total-raw.reduce((n,x)=>n+x.whole,0);
 for(let x of [...raw].sort((a,b)=>a.rem===b.rem?a.i-b.i:a.rem>b.rem?-1:1).slice(0,left))x.whole++;
 return raw.map(x=>x.whole)
}
function profitGroups(list,products,customers,book,api){
 let pm=new Map(book.map(p=>[key(p.sku),p])),bySku=new Map(),byGroup=new Map(),byCustomer=new Map();
 function add(map,k,label,part,billId){let x=map.get(k)||{key:k,label,qty:0,revenue:0,cost:0,expenses:0,net:0,complete:0,missing:0,bills:new Set()};x.qty+=part.qty;x.revenue+=part.revenue;x.cost+=part.cost;x.expenses+=part.expenses;if(part.net===null)x.missing++;else{x.net+=part.net;x.complete++}x.bills.add(billId);map.set(k,x)}
 for(let x of list){let d=x.d,m=x.m,f=d.fields||{},rr=d.rows.filter(r=>r.qty>0&&(r.name||r.image||r.price>0));if(!rr.length)continue;
 let weights=rr.map(r=>r.price*r.qty);if(!weights.some(Boolean))weights=rr.map(r=>r.qty);
 let discount=splitAmount(m.discount,weights),ship=splitAmount(m.shipping,weights),fees=splitAmount(m.expenses,weights);
 for(let [i,r] of rr.entries()){let sku=key(r.skuSnapshot)||api.resolveSKU(r,products),p=pm.get(key(sku)),group=p?.source||'Chưa phân nhóm';let hasCost=moneyInt(r.cost),cost=hasCost?r.cost*r.qty:0,revenue=r.price*r.qty-discount[i],net=m.net===null?null:revenue+ship[i]-cost-fees[i],part={qty:r.qty,revenue,cost,expenses:fees[i],net};let id=sku||'ROW:'+d.id+':'+i;add(bySku,id,(sku?sku+' · ':'')+(r.name||'Sản phẩm ảnh'),part,d.id);add(byGroup,group,group,part,d.id)}
 let c=customerKey(d,customers);add(byCustomer,c.key,c.name,{qty:m.qty,revenue:m.revenue,cost:m.cost,expenses:m.expenses,net:m.net},d.id);
 }
 function finish(map){return [...map.values()].map(x=>({...x,bills:x.bills.size})).sort((a,b)=>b.net-a.net||b.revenue-a.revenue)}
 return {sku:finish(bySku),group:finish(byGroup),customer:finish(byCustomer)}
}
function debtReport(list,customers){
 let groups=new Map(),bills=[],events=[];for(let x of list){let d=x.d,m=x.m,c=customerKey(d,customers),g=groups.get(c.key)||{...c,count:0,total:0,paid:0,due:0,unknown:0,review:0};g.count++;g.total+=m.total;g.paid+=m.paid;g.due+=m.due;g.unknown+=m.unknown;
 let l=null,review='';try{l=parseLedger(d.fields?.paymentLedger);if(l&&ledgerTotal(l)!==m.paid)review='Lịch sử không khớp số đã thu';if(!l&&m.paid>0)review='Đã thu trước khi có lịch sử'}catch{review='Lịch sử lỗi'}
 if(review)g.review++;groups.set(c.key,g);bills.push({id:d.id,customer:c.name,customerKey:c.key,code:d.fields.code||'',date:d.fields.date||'',shop:x.shop,total:m.total,paid:m.paid,due:m.due,unknown:m.unknown,review});
 if(l){if(l.opening)events.push({customer:c.name,code:d.fields.code||'',at:'',kind:'Số dư đầu kỳ',delta:l.opening,method:'',note:'Số đã thu trước khi ghi lịch sử'});for(let e of l.events)events.push({customer:c.name,code:d.fields.code||'',at:e.at,kind:e.kind==='payment'?'Thu tiền':'Điều chỉnh',delta:e.delta,method:e.method,note:e.note})}
 }
 return {customers:[...groups.values()].sort((a,b)=>b.due-a.due||b.total-a.total),bills,events:events.sort((a,b)=>b.at.localeCompare(a.at))}
}
const api={imageMatches,parseLedger,ledgerTotal,addPayment,customerKey,splitAmount,profitGroups,debtReport};
if(typeof module==='object'&&module.exports)module.exports=api;else root.BillV21=api;
})(globalThis);
