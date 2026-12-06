
'use strict';
(function(){
 const E=id=>document.getElementById(id), K='sps-v191-landed', keys=['basis193','unit191','quantity191','weight191','cnLocal191','vnLocal191','fx191','freight191'];
 const defaultDraft={basis193:'lot',unit191:'',quantity191:'',weight191:'',cnLocal191:'0',vnLocal191:'0',fx191:'4100',freight191:'25000'};
 const read=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{return {}}};
 let state=read(), mode='direct', lastApplied=null, lastDirect=$('cost').value, timer=0, busy=false;
 let drafts={CNY:{...defaultDraft,...state.drafts?.CNY},VND:{...defaultDraft,...state.drafts?.VND}};const legacy=!!state.mode&&!state.drafts?.[state.mode]?.basis193&&state.mode!=='direct';if(legacy){try{if(!localStorage.getItem(K+'-pre193'))localStorage.setItem(K+'-pre193',JSON.stringify(state))}catch{}}
 const val=id=>{let s=E(id).value.trim();return s===''?NaN:Number(s)};
 function rememberDraft(){if(mode!=='direct')drafts[mode]=Object.fromEntries(keys.map(k=>[k,E(k).value]))}
 function persist(){try{localStorage.setItem(K,JSON.stringify({mode,drafts,lastApplied,lastDirect}))}catch{E('landedNote191').textContent='Không lưu được bản nháp vốn trên trình duyệt.'}}
 function visuals(){E('costMode191').value=mode;E('importFields191').hidden=mode==='direct';E('quick15_cost').readOnly=mode!=='direct';E('unitLabel191').firstChild.textContent=(E('basis193').value==='lot'?'Tổng tiền hàng':'Giá mua / cái')+(mode==='VND'?' (đ)':' (tệ)');for(let el of document.querySelectorAll('.cn191'))el.hidden=mode!=='CNY';}
 function direct(external=false){clearTimeout(timer);rememberDraft();let prev=mode;mode='direct';lastApplied=null;visuals();if(!external&&prev!=='direct'&&$('cost').value===''&&lastDirect!==''){$('cost').value=lastDirect;E('quick15_cost').value=lastDirect;writeForm142();}lastDirect=$('cost').value;persist();}
 function refresh(apply=true){if(mode==='direct')return;visuals();rememberDraft();const summary=E('fx191').closest('details').querySelector('summary');summary.textContent='Cài đặt · '+F(val('fx191'))+'/tệ · '+F(val('freight191'))+'/kg';E('shipAuto193').textContent='Ship TQ–VN tự tính: '+(Number.isFinite(val('weight191'))&&Number.isFinite(val('freight191'))?F(val('weight191')*val('freight191')):'—')+' ('+F(val('freight191'))+'/kg)';let r=landed191({currency:mode,basis:E('basis193').value,unitPrice:val('unit191'),quantity:val('quantity191'),fx:val('fx191'),weight:val('weight191'),freightRate:val('freight191'),cnLocal:val('cnLocal191'),vnLocal:val('vnLocal191')});
  E('landedUnit191').textContent=r.error?'—':F(r.rounded);
  E('landedTotal191').textContent=r.error?'':'Tổng vốn cả lô: '+F(r.total)+' · '+r.quantity+' cái';
  E('landedBreakdown191').textContent=r.error?'':'Mỗi cái: hàng '+F(r.goodsUnit)+(mode==='CNY'?' · nội địa TQ '+F(r.cnUnit)+' · TQ–VN '+F(r.freightUnit):'')+' · chi phí VN '+F(r.vnUnit);
  E('landedNote191').textContent=r.error||(apply?'Đã tính vốn/cái. Bấm Tính vốn & giá bán để xem đầy đủ kết quả.':'Bản cũ dùng giá/cái. Kiểm tra đơn vị (tổng lô hoặc mỗi cái), rồi bấm Tính vốn & giá bán.');if(!apply){E('estimate193').textContent='Bản nhập cũ chưa áp dụng vốn mới. Bấm Tính vốn & giá bán.';return;}
  let cost=r.error?'':String(r.rounded);lastApplied=cost;$('cost').value=cost;E('quick15_cost').value=cost;persist();writeForm142();
  // Immediate simple result; defer the larger legacy dashboard refresh until typing settles.
  E('quick15_cost').dispatchEvent(new Event('input',{bubbles:true}));
  clearTimeout(timer);timer=setTimeout(()=>{if(mode==='direct')return;busy=true;try{render()}finally{busy=false}},160);
 }
 function switchMode(next){if(!['direct','CNY','VND'].includes(next))next='direct';if(next===mode)return;if(next==='direct'){direct();render();return}if(mode==='direct')lastDirect=$('cost').value;else rememberDraft();mode=next;for(let id of keys)E(id).value=drafts[mode][id]??defaultDraft[id];visuals();refresh()}
 E('costMode191').addEventListener('change',()=>switchMode(E('costMode191').value));
 for(let id of keys)E(id).addEventListener('input',()=>{if(mode!=='direct')refresh()});E('basis193').addEventListener('change',()=>{if(mode!=='direct')refresh()});
 E('quick15_cost').addEventListener('change',()=>{if(mode==='direct'){lastDirect=E('quick15_cost').value;persist()}});
 // Selecting a different catalog item must never inherit the prior shipment's cost.
 E('hits16').addEventListener('click',e=>{if(mode!=='direct'&&e.target.closest('button'))direct(true)},true);
 let old=render;render=function(){if(!busy&&mode!=='direct'&&$('cost').value!==lastApplied)direct(true);old()};
 if(['CNY','VND'].includes(state.mode)&&typeof state.lastApplied==='string'&&$('cost').value===state.lastApplied){mode=state.mode;lastDirect=typeof state.lastDirect==='string'?state.lastDirect:lastDirect;for(let id of keys)E(id).value=drafts[mode][id]??defaultDraft[id];visuals();refresh(!legacy)}else{visuals();persist()}
function calculate(){clearTimeout(timer);busy=true;try{let oldName=$('name').value,oldRate=$('rate').value,newName=E('quick15_name').value;for(let k of ['name','baseQty','basePrice','roi','floor','step','discount'])$(k).value=E('quick15_'+k).value;if(mode==='direct')$('cost').value=E('quick15_cost').value;else refresh();let typed=E('quick15_rate').value;if(norm(oldName)!==norm(newName)){categoryEdited142=false;categories()}else if(typed!==''&&Number.isFinite(Number(typed))){$('rate').value=typed;if(typed!==oldRate){categoryEdited142=true;$('cat').value=''}}else if($('rate').value===''){categories()}clearTimeout(timer);writeForm142();render();}finally{busy=false}if(matchMedia('(max-width:760px)').matches)E('profitBox19').scrollIntoView({block:'center',behavior:'smooth'});}
 E('calcLanded193').onclick=calculate;E('calcPrice193').onclick=calculate;
})();
