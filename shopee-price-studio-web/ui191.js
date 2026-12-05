
'use strict';
(function(){
 const E=id=>document.getElementById(id), K='sps-v191-landed', keys=['unit191','quantity191','weight191','cnLocal191','vnLocal191','fx191','freight191'];
 const defaultDraft={unit191:'',quantity191:'',weight191:'',cnLocal191:'0',vnLocal191:'0',fx191:'4100',freight191:'25000'};
 const read=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{return {}}};
 let state=read(), mode='direct', lastApplied=null, lastDirect=$('cost').value, timer=0, busy=false;
 let drafts={CNY:{...defaultDraft,...state.drafts?.CNY},VND:{...defaultDraft,...state.drafts?.VND}};
 const val=id=>{let s=E(id).value.trim();return s===''?NaN:Number(s)};
 function rememberDraft(){if(mode!=='direct')drafts[mode]=Object.fromEntries(keys.map(k=>[k,E(k).value]))}
 function persist(){try{localStorage.setItem(K,JSON.stringify({mode,drafts,lastApplied,lastDirect}))}catch{E('landedNote191').textContent='Không lưu được bản nháp vốn trên trình duyệt.'}}
 function visuals(){E('costMode191').value=mode;E('importFields191').hidden=mode==='direct';E('quick15_cost').readOnly=mode!=='direct';E('unitLabel191').firstChild.textContent=mode==='VND'?'Giá mua / cái (đ)':'Giá mua / cái (tệ)';for(let el of document.querySelectorAll('.cn191'))el.hidden=mode!=='CNY';}
 function direct(external=false){clearTimeout(timer);rememberDraft();let prev=mode;mode='direct';lastApplied=null;visuals();if(!external&&prev!=='direct'&&$('cost').value===''&&lastDirect!==''){$('cost').value=lastDirect;E('quick15_cost').value=lastDirect;writeForm142();}lastDirect=$('cost').value;persist();}
 function refresh(){if(mode==='direct')return;rememberDraft();const summary=E('fx191').closest('details').querySelector('summary');summary.textContent='Tỷ giá '+F(val('fx191'))+' / tệ · Ship '+F(val('freight191'))+'/kg';let r=landed191({currency:mode,unitPrice:val('unit191'),quantity:val('quantity191'),fx:val('fx191'),weight:val('weight191'),freightRate:val('freight191'),cnLocal:val('cnLocal191'),vnLocal:val('vnLocal191')});
  E('landedUnit191').textContent=r.error?'—':F(r.rounded);
  E('landedTotal191').textContent=r.error?'':'Tổng vốn cả lô: '+F(r.total)+' · '+r.quantity+' cái';
  E('landedBreakdown191').textContent=r.error?'':'Mỗi cái: hàng '+F(r.goodsUnit)+(mode==='CNY'?' · nội địa TQ '+F(r.cnUnit)+' · TQ–VN '+F(r.freightUnit):'')+' · chi phí VN '+F(r.vnUnit);
  E('landedNote191').textContent=r.error||'Tự điền vốn bên dưới. Làm tròn lên 1đ/cái để không thiếu vốn.';
  let cost=r.error?'':String(r.rounded);lastApplied=cost;$('cost').value=cost;E('quick15_cost').value=cost;persist();writeForm142();
  // Immediate simple result; defer the larger legacy dashboard refresh until typing settles.
  E('quick15_cost').dispatchEvent(new Event('input',{bubbles:true}));
  clearTimeout(timer);timer=setTimeout(()=>{if(mode==='direct')return;busy=true;try{render()}finally{busy=false}},160);
 }
 function switchMode(next){if(!['direct','CNY','VND'].includes(next))next='direct';if(next===mode)return;if(next==='direct'){direct();render();return}if(mode==='direct')lastDirect=$('cost').value;else rememberDraft();mode=next;for(let id of keys)E(id).value=drafts[mode][id]??defaultDraft[id];visuals();refresh()}
 E('costMode191').addEventListener('change',()=>switchMode(E('costMode191').value));
 for(let id of keys)E(id).addEventListener('input',()=>{if(mode!=='direct')refresh()});
 E('quick15_cost').addEventListener('change',()=>{if(mode==='direct'){lastDirect=E('quick15_cost').value;persist()}});
 // Selecting a different catalog item must never inherit the prior shipment's cost.
 E('hits16').addEventListener('click',e=>{if(mode!=='direct'&&e.target.closest('button'))direct(true)},true);
 let old=render;render=function(){if(!busy&&mode!=='direct'&&$('cost').value!==lastApplied)direct(true);old()};
 if(['CNY','VND'].includes(state.mode)&&typeof state.lastApplied==='string'&&$('cost').value===state.lastApplied){mode=state.mode;lastDirect=typeof state.lastDirect==='string'?state.lastDirect:lastDirect;for(let id of keys)E(id).value=drafts[mode][id]??defaultDraft[id];visuals();refresh()}else{visuals();persist()}
})();
