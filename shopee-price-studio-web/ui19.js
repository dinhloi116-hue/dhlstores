
'use strict';
(function(){
const E=id=>document.getElementById(id), M=E('simple19'), main=document.querySelector('main'), nav=E('nav19'), oldNav=document.querySelector('.nav15'), oldFast=E('fast15');
const fmt=F, num=id=>{let v=E(id).value;return v.trim()===''?NaN:Number(v)};
const pairs={cost:'quick15_cost',qty:'quick15_baseQty',price:'quick15_basePrice',rate:'quick15_rate',newQty:'qQty15',roi:'quick15_roi',floor:'quick15_floor',step:'quick15_step'};
let trial='',view='simple';
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
trial=String(read('sps-v19-trial','')??'');E('trial19').value=trial;let marketName202=null;const marketMap202=read('sps-v202-market-by-name',{})||{};function syncMarket202(){let k=norm(E('quick15_name').value);if(k!==marketName202){marketName202=k;E('marketUnit202').value=String(Object.hasOwn(marketMap202,k)?marketMap202[k]:'')}}
function profitPercent196(profit,capital){return Number.isFinite(profit)&&Number.isFinite(capital)&&capital>0?' ('+(profit/capital*100).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})+'% vốn)':''}
function voucher199(price){if(!Number.isSafeInteger(price)||price<=0||price>1e12)return null;const rate=.15,discount=Math.round(price*rate);return{listed:price,discount,paid:price-discount,rate}}
function voucherProfit201(v,z,a,c){if(!v)return null;const p=v.paid,fees=c.piship+c.infra+Math.round((p+c.shipping)*c.transaction)+[a.rate,c.voucher,c.nttd,c.vat,c.pit,c.ads].reduce((s,r)=>s+Math.round(p*r),0),net=p-fees,profit=net-z.v-c.extra;return{price:p,qty:z.qty,profit,goal:z.goal,v:z.v,fees,net,status:profit<0?'loss':profit===0?'zero':'profit'}}
function voucherText199(p){let v=voucher199(p);return v?'Sau mã giảm 15%: '+fmt(v.paid)+' (giảm '+fmt(v.discount)+')':'—'}
function showPromoProfit201(el,v,z,a,c){let x=voucherProfit201(v,z,a,c);el.textContent=x?(x.status==='loss'?'Lỗ ':x.status==='zero'?'Hòa vốn ':'Lãi ')+fmt(x.profit)+profitPercent196(x.profit,x.v)+(x.profit<x.goal?' · Chưa đạt lãi mục tiêu':''):'';el.dataset.status=x?x.status:'empty'}
function priceValue202(current,previous,marketUnit){
 const valid=x=>x&&Number.isFinite(x.price)&&x.price>0&&Number.isSafeInteger(x.qty)&&x.qty>0;
 if(!valid(current))return{tone:'neutral',label:'Chưa đủ giá',reason:''};
 const unit=current.price/current.qty,market=Number.isFinite(marketUnit)&&marketUnit>0,reference=market?marketUnit:valid(previous)?previous.price/previous.qty:null;
 if(reference===null)return{tone:'neutral',label:'Chưa có giá so sánh',reason:''};
 const delta=unit/reference-1,scope=market?'đối thủ':'mốc trước',diff=Math.abs(delta*100).toLocaleString('vi-VN',{maximumFractionDigits:1});
 const tone=delta>.05+1e-10?'high':delta<-.05-1e-10?'ok':'neutral',label=tone==='high'?'Đắt':tone==='ok'?'Rẻ':'Tương đương';
 const reason=Math.abs(delta)<1e-10?'Bằng đơn giá '+scope:(delta>0?'Cao hơn ':'Thấp hơn ')+diff+'% so với '+scope;
 return{tone,label,reason};
}
function priceReview200(current,previous){return priceValue202(current,previous,num('marketUnit202'))}
function voucherReview200(v,z,a,c,previous){return v?priceReview200({price:v.paid,qty:z.qty},previous):{tone:'neutral',label:'Chưa đủ giá',reason:''}}
function showReview200(el,r){el.dataset.tone=r.tone;el.textContent=r.label+(r.reason?' · '+r.reason:'');}
function priorVoucher200(prev){if(!prev)return null;let v=voucher199(prev.price);return v?{price:v.paid,qty:prev.qty}:null}

function chain195(a,c,rows){
 let prev={qty:a.newQty,price:a.trial},blocked=false;
 return rows.map(row=>{
 let q=row.qty===''?prev.qty*2:Number(row.qty),factor=row.factor===''?NaN:Number(row.factor),from={...prev};
 if(blocked)return{qty:q,from,error:'Kiểm tra mốc ngay phía trên trước.'};
 let z=reference194({...a,newQty:prev.qty,trial:prev.price},c,q,factor);
 if(z.error){blocked=true;return{qty:q,from,error:z.error}}
 prev={qty:z.qty,price:z.price};return{...z,from};
 })
}

const refPrefs=read('sps-v194-reference',{})||{},chainPrefs=read('sps-v195-chain',null);
let chainRows=Array.isArray(chainPrefs)?chainPrefs.slice(0,50).filter(x=>x&&typeof x==='object').map(x=>({qty:String(x.qty??''),factor:String(x.factor??'1.8')})):[{qty:refPrefs.manual===true?String(refPrefs.qty??''):'',factor:Number(refPrefs.factor)>0?String(refPrefs.factor):'1.8'}];
const refPanel=E('reference194');refPanel.replaceChildren();
const refTitle=document.createElement('h3');refTitle.textContent='Các mốc giá tiếp theo';const refHelp=document.createElement('small');refHelp.textContent='Giá mỗi dòng = giá đã làm tròn của mốc ngay trên × hệ số, sau đó làm tròn về đuôi 9.000đ gần nhất. Để trống SL để tự gấp đôi.';
const refList=document.createElement('div'),refAdd=document.createElement('button');refAdd.type='button';refAdd.textContent='+ Thêm mốc';refAdd.style.cssText='margin-top:12px;font-weight:700;min-width:140px';refPanel.append(refTitle,refHelp,refList,refAdd);
let refViews=[];
function saveRef194(){try{localStorage.setItem('sps-v195-chain',JSON.stringify(chainRows))}catch{}}
function buildRef195(){refList.replaceChildren();refViews=[];for(let [i,row] of chainRows.entries()){
 const block=document.createElement('div');block.style.cssText='border-top:1px solid var(--line16);padding:12px 0 5px;margin-top:10px';
 const grid=document.createElement('div');grid.className='refFields194';const qtyLabel=document.createElement('label'),factorLabel=document.createElement('label'),qty=document.createElement('input'),factor=document.createElement('input');
 qtyLabel.textContent='SL mốc '+(i+2);qty.type='number';qty.min='1';qty.step='1';qty.value=row.qty;qty.placeholder='Tự gấp đôi';qtyLabel.append(qty);
 factorLabel.textContent='Giá mốc trước × hệ số';factor.type='number';factor.min='0.01';factor.step='any';factor.value=row.factor;factorLabel.append(factor);
 const priceBox=document.createElement('div');priceBox.className='refPrice194';const title=document.createElement('small'),price=document.createElement('strong'),formula=document.createElement('small');title.textContent='Giá bán đuôi 9';const prices=document.createElement('div');prices.className='pricePair199';const normal=document.createElement('div'),promo=document.createElement('div'),promoLabel=document.createElement('small'),promoPrice=document.createElement('strong'),promoPaid=document.createElement('small');const review=document.createElement('small'),promoReview=document.createElement('small');review.className=promoReview.className='priceReview200';normal.append(title,price,formula,review);promoLabel.textContent='Sau mã giảm 15%';promo.className='promoPrice199';const promoProfit=document.createElement('small');promoProfit.className='promoProfit201';promo.append(promoLabel,promoPrice,promoPaid,promoProfit,promoReview);prices.append(normal,promo);priceBox.append(prices);
 grid.append(qtyLabel,factorLabel,priceBox);const result=document.createElement('div');result.className='refResult194';const profit=document.createElement('strong'),detail=document.createElement('span');result.append(profit,detail);const warn=document.createElement('small');warn.style.color='var(--amber19)';
 const del=document.createElement('button');del.type='button';del.textContent='− Xóa mốc';del.style.cssText='margin-left:10px;font-size:12px';del.onclick=()=>{chainRows.splice(i,1);saveRef194();buildRef195();draw()};block.append(grid,result,warn,del);refList.append(block);
 qty.oninput=()=>{row.qty=qty.value;saveRef194();draw()};factor.oninput=()=>{row.factor=factor.value;saveRef194();draw()};refViews.push({qty,price,formula,result,profit,detail,warn,promoPrice,promoPaid,review,promoReview,promoProfit});
 }refAdd.disabled=chainRows.length>=50;}
refAdd.onclick=()=>{if(chainRows.length>=50)return;chainRows.push({qty:'',factor:'1.8'});saveRef194();buildRef195();draw();refViews.at(-1)?.qty.focus()};
function clearRef194(){for(let v of refViews){v.price.textContent='—';v.formula.textContent='';v.promoPrice.textContent='—';v.promoPaid.textContent='';v.promoProfit.textContent='';v.review.textContent='';v.promoReview.textContent='';v.profit.textContent='—';v.detail.textContent='';v.result.dataset.status='empty';v.warn.textContent='';}}
function drawRef194(a,c,estimated){clearRef194();let results=chain195(a,c,chainRows);for(let [i,z] of results.entries()){let v=refViews[i];if(chainRows[i].qty==='')v.qty.placeholder=Number.isSafeInteger(z.qty)&&z.qty>0&&z.qty<=1000000?String(z.qty)+' (tự động)':'Tự gấp đôi';if(z.error){v.warn.textContent=z.error;continue}v.price.textContent=fmt(z.price);let promo=voucher199(z.price);v.promoPrice.textContent=promo?fmt(promo.paid):'—';v.promoPaid.textContent=promo?'Giảm '+fmt(promo.discount):'';showPromoProfit201(v.promoProfit,promo,z,a,c);showReview200(v.review,priceReview200(z,z.from),estimated);showReview200(v.promoReview,voucherReview200(promo,z,a,c,priorVoucher200(z.from)),estimated);v.formula.textContent=z.from.qty+' cái: '+fmt(z.from.price)+' × '+Number(chainRows[i].factor).toLocaleString('vi-VN')+' = '+fmt(z.rawPrice)+' → '+fmt(z.price);v.profit.textContent=(z.status==='loss'?'Lỗ ':z.status==='zero'?'Hòa vốn ':'Lãi ')+fmt(z.profit)+profitPercent196(z.profit,z.v);v.result.dataset.status=z.status;v.detail.textContent='Vốn '+fmt(z.v)+' · '+fmt(z.unit)+'/cái · '+(z.saving>0?'Giảm ':z.saving<0?'Tăng ':'Không đổi ')+(Math.abs(z.saving)*100).toFixed(1)+'% so với mốc trước · Phí '+fmt(z.fees)+' · Thực thu '+fmt(z.net);v.warn.textContent=[estimated?'Tạm tính phí ngành':null,z.warning,z.profit<z.goal&&z.warning!=='Chưa đạt lãi mục tiêu'?'Chưa đạt lãi mục tiêu':null].filter(Boolean).join(' · ');}}
buildRef195();
function saveTrial(){try{localStorage.setItem('sps-v19-trial',JSON.stringify(E('trial19').value))}catch{}}
function move(id,target){let el=E(id),l=el.closest('label');E(target).append(l)}
// Move existing controls rather than replace them: their storage, event handlers, and IDs remain intact.
E('search19').append(oldFast.querySelector('.search16'));move('quick15_name','name19');
for(let id of ['quick15_cost','quick15_baseQty','quick15_basePrice','quick15_rate'])move(id,'basic19');
move('qQty15','new19');
for(let id of ['quick15_roi','quick15_floor','quick15_step','quick15_discount'])move(id,'settings19');
for(let [id,label] of [['quick15_cost','Vốn / cái (đ)'],['quick15_baseQty','SL đang bán'],['quick15_basePrice','Giá bán hiện tại (đ)'],['quick15_rate','Phí ngành (%)'],['qQty15','SL muốn bán'],['quick15_roi','Lãi tối thiểu / vốn (%)'],['quick15_floor','Lãi tối thiểu / đơn (đ)'],['quick15_step','Làm tròn giá']]){let l=E(id).closest('label');if(l.firstChild?.nodeType===3)l.firstChild.textContent=label}
E('name19').querySelector('label').firstChild.textContent='Tên sản phẩm (không bắt buộc)';
let search=E('search19').querySelector('.search16');search.querySelector('h3').textContent='Tìm sản phẩm có sẵn';search.querySelector('h3').hidden=true;
E('settings19').append(E('quickCat15'));E('quickCat15').style.margin='5px 0';
let sections=[...main.children].filter(x=>x!==M&&x!==nav);
const tools=new Map;
function add(key,label,el){if(el){tools.set(key,{label,el});el.classList.add('view19');}}
function parent(id){return E(id)?.closest('.panel')}
add('batch','Bảng giá hàng loạt',E('batch17'));add('health','Sức khỏe giá',E('health18'));add('rival','Đối thủ hàng loạt',E('rivals18'));add('multi','Giá 4 kênh',E('multichannel18'));add('compare','So sánh 6 combo',E('compare17'));add('optimizer','Combo tối ưu',E('optimizer16'));add('ads','Ads & affiliate',E('ads15'));add('plans','Bảng giá đã lưu',E('plans15'));add('legacy','Bảng giá chi tiết / ngành & phí',main.querySelector('.layout'));add('oldquick','4 phương án chi tiết',oldFast);
add('channels','Ba kênh giá',parent('channelRows'));add('mass','Nhập nhanh CSV',parent('massText'));add('source','1688 · Vốn nhập tối đa',parent('source13'));add('wholesale','Giá sỉ & báo giá',parent('tiersRows13'));add('fx','1688 · Tỷ giá',parent('fxRefresh14'));add('promo','Flash Sale / Voucher',parent('promoMetrics14'));add('library','Thư viện yêu thích',parent('favRows14'));add('sync','Đồng bộ & sao lưu',parent('bridgeState142'));add('history','Lịch sử',parent('historyRows142'));
const sel=E('tool19');for(let [k,t] of tools)if(k!=='batch'&&k!=='sync')sel.add(new Option(t.label,k));
const all=new Set([...sections,...[...tools.values()].map(x=>x.el)]);
function setView(k,scroll=true){if(k!=='simple'&&!tools.has(k))k='simple';view=k;M.hidden=k!=='simple';for(let el of all){if(el===M||el===nav)continue;el.classList.toggle('hide19',k==='simple'||el!==tools.get(k)?.el)}let target=tools.get(k)?.el;if(target?.tagName==='DETAILS')target.open=true;sel.value=tools.has(k)&&k!=='batch'&&k!=='sync'?k:'';for(let b of nav.querySelectorAll('button[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===k));E('tool19').setAttribute('aria-label','Công cụ nâng cao');if(scroll)window.scrollTo(0,0);if(k==='simple')draw();else{try{render()}catch(e){E('simpleNote19').textContent=e.message}}}
for(let b of nav.querySelectorAll('button[data-view]'))b.onclick=()=>setView(b.dataset.view);
sel.onchange=()=>{if(sel.value)setView(sel.value)};
function viewFor(el){for(let [k,t] of tools)if(t.el===el||t.el.contains(el))return k;return null}
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(a&&!oldNav.contains(a)){let el=E(a.hash.slice(1));if(el){let k=viewFor(el);if(k){e.preventDefault();setView(k);el.scrollIntoView({block:'start'})}}}let b=e.target.closest('button');if(b){let t=b.textContent.trim();if(t==='4 kênh'&&E('priorityRows18').contains(b))setView('multi');if(t==='6 combo'&&E('batchRows17').contains(b))setView('compare');if(t==='Mở'&&E('planRows15').contains(b))setView('simple')}},false);
function clear(){clearRef194();E('trialVoucher199').textContent='—';E('trialVoucherPaid199').textContent='';E('trialReview200').textContent='';E('trialPromoReview200').textContent='';E('trialPromoProfit201').textContent='';for(let id of ['profit19','fee19','net19','capital19','roi19','break19','floor19','extra19'])E(id).textContent='—';E('profitBox19').dataset.status='empty';E('profitLabel19').textContent='Lãi / lỗ';E('target19').textContent='';E('estimate193').textContent='';E('apply19').disabled=true;E('newRows19').replaceChildren();E('trialResult19').textContent='';E('trialResult19').dataset.status='empty'}
function draw(){if(view!=='simple')return;syncMarket202();let a={},c={};for(let [k,id] of Object.entries(pairs))a[k]=num(id);a.rate/=100;a.roi/=100;a.trial=roundPrice198(num('trial19'));a.step=9000;for(let k in defaults)c[k]=N(k)/(perc.includes(k)?100:1);
 let estimated=false,estimatedRate=null;if(!Number.isFinite(a.rate)){let validRates=(data.cats||[]).map(x=>x.rate).filter(x=>Number.isFinite(x)&&x>=0&&x+['voucher','nttd','vat','pit','ads','transaction'].reduce((s,k)=>s+c[k],0)<1);let match=typeof category192==='function'?category192(E('quick15_name').value,data,typeof cat141==='undefined'?[]:cat141):[];a.rate=match.length?match[0].rate:validRates.length?Math.max(...validRates):.17;estimated=true;estimatedRate=a.rate;}else if($('cat').value&&!categoryEdited142){estimated=true;estimatedRate=a.rate;}let r=simple19(a,c);clear();E('simpleNote19').textContent=r.error||'';if(r.error)return;if(estimated){E('estimate193').textContent='TẠM TÍNH phí ngành '+(estimatedRate*100).toLocaleString('vi-VN')+'% — chưa xác nhận';E('simpleNote19').textContent='Kết quả tạm tính. Chọn ngành hoặc nhập phí thực tế để chốt giá.';}let x=r.base;E('profitBox19').dataset.status=x.status;E('profitLabel19').textContent=(x.status==='loss'?'ĐANG LỖ':x.status==='zero'?'HÒA VỐN':'LÃI DỰ KIẾN')+(estimated?' (TẠM TÍNH)':'');E('profit19').textContent=fmt(x.profit)+profitPercent196(x.profit,x.v);E('fee19').textContent=fmt(x.fees);E('net19').textContent=fmt(x.net);E('capital19').textContent=fmt(x.v);E('extra19').textContent=fmt(x.extra);E('roi19').textContent=(x.roi*100).toFixed(1)+'%';E('break19').textContent=fmt(r.breakEven);E('floor19').textContent=fmt(r.minPrice);E('target19').textContent=x.profit>=x.goal?'Đạt lãi mục tiêu':x.profit<0?'Cần tăng giá hoặc giảm vốn':'Có lãi, nhưng chưa đạt mục tiêu';E('target19').dataset.status=x.profit>=x.goal?'profit':x.profit<0?'loss':'warn';
 drawRef194(a,c,estimated);if(r.newError){E('newRows19').textContent=r.newError;return}
 for(let z of r.options){let el=document.createElement('div');el.className='option19';let label=document.createElement('span'),price=document.createElement('strong'),p=document.createElement('small'),b=document.createElement('button');label.textContent=z.label;price.textContent=fmt(z.price);p.textContent=z.price===null?'Không khả thi với quy tắc giảm đơn giá':(z.status==='loss'?'Lỗ ':z.status==='zero'?'Hòa vốn ':'Lãi ')+fmt(z.profit)+profitPercent196(z.profit,z.v)+' · Vốn '+fmt(z.v);p.dataset.status=z.price===null?'empty':z.status;b.textContent='Thử giá này';b.disabled=z.price===null;b.onclick=()=>{E('trial19').value=z.price;saveTrial();draw()};const promo=document.createElement('small');promo.className='promoPrice199';promo.textContent=z.price===null?'':voucherText199(z.price);const review=document.createElement('small'),pr=document.createElement('small');review.className=pr.className='priceReview200';if(z.price!==null){showReview200(review,priceReview200(z,r.base),estimated);showReview200(pr,voucherReview200(voucher199(z.price),z,a,c,priorVoucher200(r.base)),estimated)}const pp=document.createElement('small');pp.className='promoProfit201';if(z.price!==null)showPromoProfit201(pp,voucher199(z.price),z,a,c);el.append(label,price,review,p,promo,pp,pr,b);E('newRows19').append(el)}
 if(r.trial){E('apply19').disabled=estimated;let t=r.trial,v=voucher199(t.price);E('trialVoucher199').textContent=v?fmt(v.paid):'—';E('trialVoucherPaid199').textContent=v?'Giảm '+fmt(v.discount):'';showPromoProfit201(E('trialPromoProfit201'),v,t,a,c);showReview200(E('trialReview200'),priceReview200(t,r.base),estimated);showReview200(E('trialPromoReview200'),voucherReview200(v,t,a,c,priorVoucher200(r.base)),estimated);E('trialResult19').dataset.status=t.status;E('trialResult19').textContent=(t.status==='loss'?'Lỗ ':t.status==='zero'?'Hòa vốn ':'Lãi ')+fmt(t.profit)+profitPercent196(t.profit,t.v)+' · Giá đuôi 9 '+fmt(t.price)+' · Vốn '+fmt(t.v)+' · Phí '+fmt(t.fees)+' · Thực thu '+fmt(t.net)+(t.profit<t.goal?' · Chưa đạt mục tiêu':'')}
}
for(let id of Object.values(pairs)){let el=E(id);el.addEventListener('input',draw);el.addEventListener('change',draw)}
function normalizeTrial198(){let p=roundPrice198(num('trial19'));if(Number.isFinite(p))E('trial19').value=String(p);saveTrial();draw()}
E('marketUnit202').addEventListener('input',()=>{try{Object.defineProperty(marketMap202,norm(E('quick15_name').value),{value:E('marketUnit202').value,writable:true,enumerable:true,configurable:true});localStorage.setItem('sps-v202-market-by-name',JSON.stringify(marketMap202))}catch{}draw()});
E('quick15_name').addEventListener('input',draw);
E('trial19').addEventListener('input',()=>{saveTrial();draw()});E('trial19').addEventListener('change',normalizeTrial198);
E('apply19').onclick=()=>{if(!Number.isSafeInteger(num('trial19'))||num('trial19')<=0||!Number.isSafeInteger(num('qQty15'))||num('qQty15')<1)return;$('baseQty').value=E('qQty15').value;$('basePrice').value=String(roundPrice198(num('trial19')));E('quick15_baseQty').value=$('baseQty').value;E('quick15_basePrice').value=$('basePrice').value;writeForm142();render();draw()};
E('feeDetails19').onclick=()=>setView('legacy');
let orig=render;render=function(){orig();draw()};let origShow=showChannels;showChannels=function(){origShow();draw()};
document.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['k','p','q'].includes(e.key.toLowerCase()))setView('simple',false)},true);
E('quick15_step').closest('label').hidden=true;
if(Number.isFinite(roundPrice198(num('trial19'))))E('trial19').value=String(roundPrice198(num('trial19')));
setView('simple',false);
})();