
'use strict';
(function(){
 const E=id=>document.getElementById(id), picker=E('category192'), note=E('categoryNote192'), sync=E('categorySync192'), quick=E('quick15_name');
 let lastName=norm($('name').value), candidates=[], sourceRef=null, catalogRef=null, timer=0, serial=0, picking=false, drawing=false;
 const valid=r=>Number.isFinite(r)&&r>=0&&r<100;
 function choices(name){return category192(name,data,cat141)}
 function fill(name){
  candidates=choices(name);let sel=$('cat'),old=sel.value;
  const all=new Map;for(let c of [...candidates,...data.cats])if(c&&typeof c.name==='string'&&Number.isFinite(c.rate)&&c.rate>=0&&c.rate<1&&!all.has(c.name))all.set(c.name,c);
  const fragment=document.createDocumentFragment(),pfrag=document.createDocumentFragment();
  fragment.append(new Option('Chọn ngành',''));pfrag.append(new Option('Chọn ngành hàng',''));
  let group=document.createElement('optgroup');group.label='Ngành gợi ý';for(let c of candidates.slice(0,8)){let o=new Option(c.name+' · '+(c.rate*100).toFixed(2)+'%',c.name);o.dataset.rate=String(c.rate);group.append(o)}
  if(group.children.length)pfrag.append(group);
  let other=document.createElement('optgroup');other.label='Tất cả ngành đã đồng bộ';
  const top=new Set(candidates.slice(0,8).map(c=>c.name));
  for(let c of all.values()){let o=new Option(c.name+' · '+(c.rate*100).toFixed(2)+'%',c.name);o.dataset.rate=String(c.rate);fragment.append(o);if(!top.has(c.name))other.append(o.cloneNode(true))}
  if(other.children.length)pfrag.append(other);
  sel.replaceChildren(fragment);picker.replaceChildren(pfrag);if([...sel.options].some(o=>o.value===old))sel.value=old;
  sourceRef=data;catalogRef=cat141;
 }
 function status(){
  let name=$('name').value,rate=N('rate'),cat=$('cat').value;
  if(sourceRef!==data||catalogRef!==cat141||norm(name)!==lastName){fill(name);lastName=norm(name)}
  if(cat&&[...picker.options].some(o=>o.value===cat))picker.value=cat;else picker.value='';
  const has=data.cats.length>0||data.kw.length>0||data.items.length>0;
  sync.hidden=data.full===true&&data.cats.length>0;
  note.dataset.state=valid(rate)?'ok':'missing';
  if(valid(rate)&&cat){let match=candidates.find(x=>x.name===cat);note.textContent=(match&&!categoryEdited142?match.reason+' · kiểm tra ngành thực tế. ':'')+'Phí ngành '+rate.toLocaleString('vi-VN')+'%. '+(categoryEdited142?'Đã chọn/xác nhận.':'Tự gợi ý.')}
  else if(valid(rate))note.textContent='Đang dùng phí ngành nhập tay: '+rate.toLocaleString('vi-VN')+'%.';
  else if(!has)note.textContent='Chưa nhận bảng ngành hàng từ Sheet. Bấm đồng bộ hoặc mở web bằng Extension; có thể nhập phí thủ công.';
  else if(!name.trim())note.textContent='Nhập tên sản phẩm hoặc chọn SKU để tự dò ngành.';
  else if(candidates.length)note.textContent='Có '+candidates.length+' ngành gần đúng; chọn ngành phù hợp ngay trong danh sách.';
  else note.textContent='Chưa khớp ngành từ tên này. Chọn ngành trong danh sách hoặc nhập phí thực tế.';
 }
 function resolve(force=false,run=true){
  let name=$('name').value,key=norm(name),oldCat=$('cat').value,oldRate=N('rate'),same=key===lastName;
  let locked=!force&&same&&categoryEdited142&&valid(oldRate);
  fill(name);lastName=key;
  if(locked){if(oldCat&&[...$('cat').options].some(o=>o.value===oldCat))$('cat').value=oldCat;else $('cat').value='';$('rate').value=String(oldRate)}
  else{categoryEdited142=false;let top=candidates[0],second=candidates[1];if(top&&top.score>=88&&(!second||top.score-second.score>=4||top.rate===second.rate&&top.score>second.score)){ $('cat').value=top.name;$('rate').value=String(Math.round(top.rate*1e6)/1e4);$('hint').textContent=top.reason+' — kiểm tra ngành thực tế.'}
   else{$('cat').value='';$('rate').value='';$('hint').textContent=candidates.length?'Chọn ngành phù hợp.':'Chưa có ngành khớp.'}}
  if(run){writeForm142();render()}status();
 }
 // Install the live name handler only after all legacy scripts are initialized.
 categories=function(){resolve(false,true)};
 $('name').oninput=()=>{categoryEdited142=false;resolve(true,true)};
 quick.addEventListener('input',()=>{
   clearTimeout(timer);let value=quick.value,changed=norm(value)!==norm($('name').value);
   $('name').value=value;if(changed){categoryEdited142=false;$('cat').value='';$('rate').value='';E('quick15_rate').value='';note.textContent='Đang dò ngành hàng…';note.dataset.state='missing';picker.value='';writeForm142()}
   let token=++serial;timer=setTimeout(()=>{if(token===serial)resolve(changed,true)},150);
 });
 quick.addEventListener('change',()=>{clearTimeout(timer);++serial;resolve(false,true)});
 picker.addEventListener('change',()=>{let selected=picker.value,o=picker.selectedOptions[0];if(!selected){categoryEdited142=false;resolve(true,true);return}picking=true;try{$('cat').value=selected;$('rate').value=String(Math.round(Number(o.dataset.rate)*1e6)/1e4);categoryEdited142=true;writeForm142();render();status()}finally{picking=false}});
 E('quick15_rate').addEventListener('change',()=>{let r=N('rate');if(valid(r)){let cat=$('cat').selectedOptions[0],old=cat?.dataset.rate;if(old===undefined||Math.abs(r-Number(old)*100)>1e-6)$('cat').value='';categoryEdited142=true;writeForm142();status()}});
 sync.onclick=()=>{if(!$('sync142').disabled){$('sync142').click();note.textContent='Đang đồng bộ bảng ngành hàng từ Sheet…'}else{note.textContent='Chưa kết nối Extension. Mở web bằng biểu tượng tiện ích Chrome, sau đó bấm đồng bộ.'}};
 const previousRender=render;render=function(){previousRender();if(!drawing){drawing=true;try{status()}finally{drawing=false}}};
 const previousLoad=load141;load141=function(o){previousLoad(o);if(!categoryEdited142&&$('name').value.trim())resolve(false,true);else status()};
 const previousFee=load;load=function(d){previousFee(d);status()};
 // Preserve an already selected fee and manual overrides when entering the new version.
 let old=N('rate');fill($('name').value);if(valid(old)){lastName=norm($('name').value);status()}else resolve(false,true);
})();
