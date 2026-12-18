const $=id=>document.getElementById(id), en=localStorage.lang==='en', t=(a,b)=>en?b:a, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),money=x=>en?'$'+(x*2/25000).toFixed(2):x.toLocaleString('vi-VN')+'đ',norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d'),url=p=>'/san-pham/'+p.slug+'/',sizes=['S','M','L','XL','XXL'];
let products=[],basket=JSON.parse(localStorage.cart||'[]');
$('lang').textContent=en?'VI':'EN';$('lang').onclick=()=>{localStorage.lang=en?'vi':'en';location.reload()};$('old').textContent=t('Web cũ & tra cứu đơn','Original shop & past orders');
function save(){localStorage.cart=JSON.stringify(basket);$('bag').textContent=t('Giỏ hàng','Cart')+' ('+basket.reduce((a,b)=>a+b.qty,0)+')'}
function group(p,i){return p.price?p.slug:p.pools?.[i]||p.pool||JSON.stringify([p.unit||'áo',tiers(p,i)])}
function tiers(p,i){return p.price?[[1,p.price]]:p.rates?.[p.rateKeys?.[i]]||p.tiers}
function total(g){return basket.reduce((s,l)=>s+(group(products.find(p=>p.slug===l.slug),l.i)===g?l.qty:0),0)}
function price(p,i,n){return tiers(p,i).filter(x=>x[0]<=n).at(-1)?.[1]||tiers(p,i)[0][1]}
function card(p){let vals=p.models.flatMap((m,i)=>tiers(p,i).map(x=>x[1])),a=Math.min(...vals),b=Math.max(...vals);return '<a class="card" href="'+url(p)+'">'+tile(p)+'<div><b>'+esc(p.title)+'</b><span class="foot"><strong>'+money(a)+(a===b?'':' – '+money(b))+'</strong><span class="more">'+t('Xem chi tiết','Details')+'</span></span></div></a>'}
const tileCSS=document.createElement('style');
tileCSS.textContent=`
.card .tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));aspect-ratio:1;gap:2px;background:white;overflow:hidden;position:relative}
.card .tiles img{display:block;width:100%;height:100%;object-fit:contain;min-height:0}
.card .tiles .hover-shot{position:absolute;inset:0;background:white;pointer-events:none}
.card .tiles .hover-shot[hidden]{display:none}
.card b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.4}
.card .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;margin-top:auto}
.card .foot strong{color:#0749ce;font-weight:800;margin:0}
.card .more{background:#f3f6f8;padding:6px 9px;border-radius:4px;color:#152037;font-size:12px;font-weight:700}
@media(max-width:600px){.card .more{font-size:11px;padding:4px 6px}.card .foot strong{font-size:13px}}
`;document.head.append(tileCSS);
function tile(p){
 const models=[...new Map(p.models.map(m=>[m.images[0],m])).values()];
 if(p.localCatalog||models.length<9)return '<img loading="lazy" src="/'+p.cover+'" alt="'+esc(p.title)+'">';
 let indexes=p.slug==='ao-bong-da-retro-dai-tay-in-ten-so'&&models.length===76?[0,15,9,48,34,24,54,56,4]:Array.from({length:9},(_,n)=>Math.round(n*(models.length-1)/8));
 return '<span class="tiles">'+indexes.map(i=>'<img loading="lazy" decoding="async" src="/'+models[i].images[0]+'" alt="">').join('')+'<img class="hover-shot" alt="" hidden></span>'
}
function home(){
let p=products[0];$('app').innerHTML='<div class="hero"><div><small>ĐHL SPORTS　/　RETRO</small><h1>'+t('Áo retro dài tay','Long sleeve retro shirts')+'</h1><p>76 '+t('mẫu CLB & đội tuyển','club & national designs')+' · S–XXL<br>'+money(p.price)+'</p><a class="btn lime" href="'+url(p)+'">'+t('Chọn mẫu','Browse designs')+' →</a></div><img src="/'+p.cover+'" alt="Retro"></div><input type="search" id="q" placeholder="'+t('Tìm cầu thủ, CLB, giải đấu, mã mẫu…','Search player, club or SKU…')+'"><nav id="tabs"></nav><div id="grid" class="grid"></div>';
let cat=0;const draw=()=>{let q=norm($('q').value.trim());let items=products.filter(p=>(!cat||p.cat===cat)&&norm([p.title,p.slug,p.family,p.competition,...p.models.map(m=>m.id+' '+m.title)].join(' ')).includes(q));$('grid').innerHTML=items.map(card).join('')||t('Không có mẫu phù hợp','No results')};[t('Tất cả','All'),t('Áo retro','Shirts'),'Nameset','Patch & Badge'].forEach((a,i)=>{let b=document.createElement('button');b.textContent=a;b.onclick=()=>{cat=i;for(let x of $('tabs').children)x.className='';b.className='active';draw()};$('tabs').append(b)});$('q').oninput=draw;$('tabs').firstChild.click()}
function applyWholesale(items){
 const eligible=new Set(["UCL-NH-00","UCL-NH-04","UCL-NH-05","UCL-NH-06","UCL-NH-07-KVD","UCL-NH-13-KVD","UCL-NH-14","Bóng viền đen-Không số","Bóng viền đen-5 lần","Bóng viền đen-6 lần","Bóng viền đen-7 lần","Bóng viền đen-15 lần","UCL-BOH-BD-05","UCL-BOH-BD-06","UCL-BOH-BD-07","UCL-BOH-BD-09","UCL-BOH-BD-10","UCL-BOH-BD-11","UCL-BOH-BD-12","UCL-BOH-BD-13","PATCH-NHUNG-C1-BADGE-OVAL-XANH-04","PATCH-NHUNG-C1-BADGE-OVAL-XANH-05","PATCH-NHUNG-C1-BADGE-OVAL-XANH-06","PATCH-NHUNG-C1-BADGE-OVAL-XANH-07","PATCH-NHUNG-C1-BADGE-OVAL-XANH-08","PATCH-NHUNG-C1-BADGE-OVAL-XANH-09","PATCH-NHUNG-C1-TRON-XANH-2012","PATCH-NHUNG-C1-TRON-XANH-2013","PATCH-NHUNG-C1-TRON-XANH-2014","PATCH-NHUNG-C1-TRON-XANH-2015","PATCH-NHUNG-C1-TRON-XANH-2016","PATCH-NHUNG-C1-TRON-XANH-2017","PATCH-NHUNG-C1-TRON-XANH-2018","PATCH-NHUNG-C1-TRON-XANH-2019","PATCH-NHUNG-C1-TRON-XANH-2020","PATCH-NHUNG-C1-TRON-XANH-2021","PATCH-NHUNG-C1-TRON-XANH-2022","UEFA-FND","PATCH-FIFA-CWC-2008","PATCH-FIFA-CWC-2009","PATCH-FIFA-CWC-2010","PATCH-FIFA-CWC-2011","PATCH-FIFA-CWC-2012","PATCH-FIFA-CWC-2014","PATCH-FIFA-CWC-2015","PATCH-FIFA-CWC-2016","PATCH-FIFA-CWC-2017","PATCH-FIFA-CWC-2018","PATCH-FIFA-CWC-2019","PATCH-FIFA-CWC-2020","PATCH-FIFA-CWC-2021","PATCH-FIFA-CWC-2022","PATCH-FIFA-CWC-2023","PATCH-FIFA-CWC-2024","PATCH-FIFA-CWC-2025","WC26-VB-L1-PEACE-TRANG","WC26-VB-L2-PEACE-XANH","WC26-VB-L3-PEACE-CYAN","WC26-V32-FUTW-XANH","WC26-V16-EDU-TRANG","WC26-TK-EDU-NAVY","WC26-BK-EDU-TIM","WC26-CK-FUTW-TRANG","WC26-PHAI-DEN-TRANG","WC26-PHAI-TRANG-DEN","WC26-PHAI-TRANG-VANG","WC26-PHAI-VANG-TRANG","PATCH-WC-2014-BEST-GOALKEEPER","PATCH-WC-2014-TOP-SCORER","PATCH-WC-2018-BEST-GOALKEEPER","PATCH-WC-2018-BEST-PLAYER","PATCH-WC-2018-TOP-SCORER","PATCH-WC-2022-BEST-GOALKEEPER","PATCH-WC-2022-TOP-SCORER","PATCH-WC-2026-DEBUT","PATCH-WC-2026-LEGACY-MESSI","PATCH-WC-2026-LEGACY-MODRIC","PATCH-WC-2026-LEGACY-NAGATOMO","PATCH-WC-2026-LEGACY-NEUER","PATCH-WC-2026-LEGACY-OCHOA","PATCH-WC-2026-LEGACY-RONALDO"]);
 const updated=[[1,12300],[2,8200],[10,6150]];
 for(const p of items){
  if(p.cat!==3||!p.variantSkus)continue;
  const flags=p.models.map((_,i)=>eligible.has(p.variantSkus[i]));
  if(!flags.some(Boolean))continue;
  p.pool=p.pool||group(p,0);
  if(flags.every(Boolean)){p.tiers=updated;continue}
  const primary=p.id==='UEFA-FND-RESPECT-5'?t('Foundation thường','Standard Foundation'):t('Golden, Debut, Legacy','Golden, Debut, Legacy');
  const other=p.id==='UEFA-FND-RESPECT-5'?t('10 Years và Respect','10 Years & Respect'):t('Best Player, Match 1000','Best Player, Match 1000');
  p.rateKeys=flags.map(ok=>ok?primary:other);
  p.rates={[primary]:updated,[other]:p.tiers};
 }
}
function wholesaleTable(p){
 const title=t('Bảng giá sỉ','Wholesale prices');
 if(p.price)return '<div class="fixed"><b>'+title+'</b><strong>'+money(p.price)+t(' / áo',' / shirt')+'</strong></div>';
 const groups=new Map();
 p.models.forEach((_,i)=>groups.set(p.rateKeys?.[i]||'',i));
 const names={'Tên + 1 số':'Name + 1 digit','Tên + 2 số':'Name + 2 digits','Số lẻ':'Single digit'};
 const columns=[...groups].sort(([a],[b])=>a.localeCompare(b,'vi'));
 const cuts=[...new Set(columns.flatMap(([,i])=>tiers(p,i).map(([n])=>n)))].sort((a,b)=>a-b);
 const caption='<caption>'+title+'</caption>';
 if(columns.length===1){
  return '<table>'+caption+'<thead><tr>'+cuts.map(n=>'<th scope="col">'+n+'+</th>').join('')+'</tr></thead><tbody><tr>'+cuts.map(n=>'<td>'+money(price(p,0,n))+'</td>').join('')+'</tr></tbody></table>'
 }
 return '<table>'+caption+'<thead><tr><th scope="col">'+t('SL','Qty')+'</th>'+columns.map(([k])=>'<th scope="col">'+esc(en?names[k]||k:k)+'</th>').join('')+'</tr></thead><tbody>'+cuts.map(n=>'<tr><th scope="row">'+n+'+</th>'+columns.map(([,i])=>'<td>'+money(price(p,i,n))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function detail(p){
let shirt=!!p.price,i=0;
$('app').innerHTML='<a href="/">← '+t('Tất cả sản phẩm','All products')+'</a><div class="detail"><div class="left"><img class="photo" id="pic"><div class="bar" id="thumb"></div></div><div><h2>'+esc(p.title)+'</h2><div class="muted">'+p.models.length+t(' mẫu · Đặt trước',' designs · Preorder')+'</div><div id="rate"></div><input type="search" id="filter" placeholder="'+t('Tìm trong bộ mẫu…','Search designs…')+'"><div class="bulk" id="opts"></div><section><b id="chosen"></b><div class="bar"><span id="count"></span><strong class="price" id="sum"></strong></div><button class="dark" id="add">'+t('Thêm vào giỏ','Add to cart')+'</button> <span role="status" id="note"></span></section><p>'+esc(shirt?t('Tên số theo ảnh. Shop sẽ xác nhận mẫu, size và ngày giao trước khi chốt đơn.','Printing as pictured. Confirm design, size and delivery date with us.')+(p.slug.includes('neymar')?t(' Mẫu 20 cần xác nhận thêm mặt trước.',' Confirm front design for #20.'):''):p.description||'')+'</p><div id="chart"></div></div></div>';
$('rate').innerHTML=wholesaleTable(p);
if(p.details)$('chart').innerHTML='<details><summary>'+t('Chi tiết và hướng dẫn ép','Details and pressing instructions')+'</summary><div style="white-space:pre-line;line-height:1.55">'+esc(en&&p.detailsEn?p.detailsEn:p.details)+'</div></details>';
if(p.chart)$('chart').innerHTML='<details><summary>'+t('Bảng size tham khảo','Size guide')+'</summary><table><tr><th>Size</th><th>'+t('Ngang × dài','Width × length')+'</th><th>cm</th><th>kg</th></tr>'+p.chart.map(([s,w,h,a,b,c,d])=>'<tr><td>'+s+'</td><td>'+w+' × '+h+' cm</td><td>'+a+'–'+b+'</td><td>'+c+'–'+d+'</td></tr>').join('')+'</table></details>';
const rows=[], pending=new Map(), list=$('opts');
const style=document.createElement('style');
style.textContent=`
.detail>div{min-width:0}
#opts.bulk{max-height:min(54vh,520px);overflow:auto;background:white;border:1px solid #dde4df;border-radius:12px}
.bulk article{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:8px;padding:7px;border-bottom:1px solid #edf0ee;font-size:14px}
.bulk article.current{box-shadow:inset 3px 0 #19674c}
.bulk article.picked{background:#edf8f2}
.bulk button.design{display:flex;gap:8px;align-items:center;text-align:left;overflow-wrap:anywhere;font-size:14px;background:transparent;border:0;padding:3px;min-width:0}
.bulk .design img{width:44px;height:48px;flex:none;object-fit:contain;border-radius:4px}
.bulk .step{display:flex;align-items:center}
.bulk .step button{padding:0;width:34px;height:36px;font-size:19px;background:#f2f5f3;touch-action:manipulation}
.bulk .step input{width:44px;height:36px;margin:0;padding:0;text-align:center;font-size:16px;background:transparent;border:0}
.bulk b{color:#12583f;white-space:nowrap}
.bulk select{font:inherit;padding:7px 2px;border:1px solid #ccd8d1;border-radius:6px;background:white;color:inherit}
.bulk .variant{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.bulk small{grid-column:1/-1;color:#176747}
.bulk [hidden]{display:none}
#rate{margin-top:14px;border:1px solid #d4e2d9;border-radius:12px;overflow:auto;background:white;color:#143d30}
#rate table{font-size:14px;font-variant-numeric:tabular-nums}
#rate caption{text-align:left;font-size:15px;font-weight:700;padding:10px 12px;color:white;background:#14543f}
#rate th,#rate td{padding:8px 4px;border-bottom:1px solid #e5ede8}
#rate th{background:#edf5ef;font-weight:600}
#rate td{white-space:nowrap;font-weight:600}
#rate tbody tr:last-child>*{border-bottom:0}
#rate .fixed{display:flex;justify-content:space-between;align-items:center;padding:12px;background:#edf5ef}
@media(max-width:520px){#rate table{font-size:12px}#rate th,#rate td{padding:8px 2px}}
@media(max-width:1150px){.bulk article{grid-template-columns:minmax(0,1fr) auto;gap:4px}.bulk .design{grid-row:1/3}.bulk .variant{justify-content:end}.bulk .step{justify-self:end}.bulk .design img{width:34px;height:42px}}
`;
$('app').append(style);
const key=(j,s)=>j+':'+s;
function existing(j,s){return basket.find(l=>l.slug===p.slug&&l.i===j&&l.size===s)}
function calc(){
 const quantities=new Map(), selected=new Map();
 let count=0,sum=0;
 for(const l of pending.values()){
  const g=group(p,l.i);
  quantities.set(g,(quantities.get(g)||0)+l.qty);
  if(!selected.has(l.i))selected.set(l.i,[]);
  selected.get(l.i).push(l);count+=l.qty
 }
 for(const r of rows){
  const {j,field,minus,plus,el,label,summary,size}=r;
  const g=group(p,j), unit=price(p,j,total(g)+(quantities.get(g)||0));
  const items=selected.get(j)||[], qty=pending.get(key(j,size))?.qty||0;
  label.textContent=money(unit);
  for(const l of items)sum+=unit*l.qty;
  el.classList.toggle('picked',!!items.length);
  summary.hidden=!shirt||!items.length;
  if(shirt)summary.textContent=items.map(l=>l.size+' × '+l.qty).join(' · ');
  if(document.activeElement!==field)field.value=qty;
  minus.disabled=!qty;plus.disabled=qty+(existing(j,size)?.qty||0)>=999
 }
 $('sum').textContent=money(sum);
 $('count').textContent=count+t(' sản phẩm',' items');
 $('add').disabled=!count
}
function show(){let m=p.models[i];$('chosen').textContent=m.title;$('pic').src='/'+m.images[0];$('pic').alt=m.title;$('thumb').innerHTML='';if(m.images.length>1)for(let src of m.images){let b=document.createElement('button');b.innerHTML='<img class="mini" src="/'+src+'">';b.onclick=()=>$('pic').src='/'+src;$('thumb').append(b)}for(const row of rows)row.el.classList.toggle('current',row.j===i)}
$('pic').onclick=()=>{$('view').innerHTML='<img src="'+$('pic').src+'">';$('view').showModal()};
p.models.forEach((m,j)=>{
 const el=document.createElement('article');
 const name=esc((shirt?'#'+m.id.slice(-2)+' · ':'')+m.title);
 el.innerHTML='<button class="design"><img loading="lazy" src="/'+esc(m.images[0])+'" alt="">'+name+'</button><div class="variant"><b></b>'+(shirt?'<select aria-label="Size '+name+'"><option value="">Size</option>'+sizes.map(s=>'<option>'+s+'</option>').join('')+'</select>':'')+'</div><div class="step"><button aria-label="'+t('Giảm ','Decrease ')+name+'">−</button><input inputmode="numeric" aria-label="'+t('Số lượng ','Quantity ')+name+'" value="0"><button aria-label="'+t('Tăng ','Increase ')+name+'">+</button></div><small hidden></small>';
 const [design,minus,plus]=el.querySelectorAll('button'),field=el.querySelector('input'),select=el.querySelector('select');
 const r={j,el,minus,plus,field,size:'',label:el.querySelector('b'),summary:el.querySelector('small')};
 rows.push(r);list.append(el);
 design.onclick=()=>{i=j;show()};
 if(select)select.onchange=()=>{r.size=select.value;i=j;show();calc();$('note').textContent=''};
 const current=()=>pending.get(key(j,r.size))?.qty||0;
 function set(n){
  $('note').textContent='';
  if(shirt&&!r.size){field.value=0;select.focus();$('note').textContent=t('Chọn size trước','Choose size');return}
  const size=r.size,k=key(j,size),qty=Math.min(999-(existing(j,size)?.qty||0),Math.max(0,n));
  if(qty)pending.set(k,{slug:p.slug,i:j,size,qty});else pending.delete(k);
  if(n!==qty||document.activeElement!==field)field.value=qty;
  if(i!==j){i=j;show()}calc()
 }
 minus.onclick=()=>set(current()-1);plus.onclick=()=>set(current()+1);
 field.onfocus=()=>field.select();
 field.oninput=()=>{if(!/^\d*$/.test(field.value)){field.value=current();return}set(Number(field.value))};
 field.onblur=()=>field.value=current()
});
const empty=document.createElement('p');empty.textContent=t('Không tìm thấy','No match');list.append(empty);
$('filter').oninput=()=>{
 const q=norm($('filter').value.trim());
 for(const {el,j} of rows){const m=p.models[j];el.hidden=!norm(m.title+' '+m.id).includes(q)}
 const first=rows.find(r=>!r.el.hidden);empty.hidden=!!first;
 if(first&&rows[i].el.hidden){i=first.j;show()}list.scrollTop=0
};
$('add').onclick=()=>{
 if(!pending.size)return;
 for(const item of pending.values()){
  const line=existing(item.i,item.size);
  if(line)line.qty+=item.qty;else basket.push(item)
 }
 save();pending.clear();calc();$('note').textContent=t('Đã thêm vào giỏ ✓','Added to cart ✓')
};
$('cart').onclose=()=>{for(const [k,l] of pending){l.qty=Math.min(l.qty,999-(existing(l.i,l.size)?.qty||0));if(!l.qty)pending.delete(k)}calc()};
$('filter').oninput();show();calc()
}
function openCart(){
let sum=0,msg=[],body=basket.map((l,k)=>{let p=products.find(x=>x.slug===l.slug),m=p.models[l.i],v=price(p,l.i,total(group(p,l.i)))*l.qty;sum+=v;let title=m.id+' '+m.title+' '+l.size;msg.push(title+' × '+l.qty+' = '+money(v));return '<section><div class="bar"><img class="mini" src="/'+m.images[0]+'"><b>'+esc(m.title)+' '+l.size+'</b></div><div class="bar"><button data-k="'+k+'" data-d="-1">−</button>'+l.qty+'<button data-k="'+k+'" data-d="1">+</button><strong>'+money(v)+'</strong><button data-k="'+k+'" data-d="0">×</button></div></section>'}).join('');
let message=t('Mình muốn đặt hàng','Order enquiry')+' ĐHL SPORTS\n'+msg.join('\n')+'\n'+t('Tạm tính','Subtotal')+': '+money(sum);
$('cart').innerHTML='<button style="float:right" id="close">×</button><h2>'+t('Giỏ hàng','Cart')+'</h2>'+body+'<b>'+t('Tạm tính','Subtotal')+' · '+money(sum)+'</b>'+(sum?'<p>'+t('Chưa bao gồm phí ship. Sao chép đơn gửi qua Zalo hoặc mở WhatsApp để xác nhận.','Shipping not included. Send the order for confirmation.')+'</p><textarea readonly id="msg"></textarea><div class="bar"><button class="dark" id="bill">'+t('Tạo ảnh bill','Create bill image')+'</button><button id="copy">'+t('Sao chép','Copy')+'</button><a class="btn dark" href="https://zalo.me/0963898871">Zalo</a><a class="btn lime" href="https://wa.me/84963898871?text='+encodeURIComponent(message)+'">WhatsApp</a></div>':'');
if(sum){$('bill').onclick=makeBill;$('msg').value=message;$('copy').onclick=async()=>{$('msg').select();try{await navigator.clipboard.writeText(message);$('copy').textContent='✓'}catch{document.execCommand('copy')}}}
$('close').onclick=()=>$('cart').close();for(let b of $('cart').querySelectorAll('[data-k]'))b.onclick=()=>{let k=+b.dataset.k,d=+b.dataset.d;if(!d||basket[k].qty+d<1)basket.splice(k,1);else basket[k].qty=Math.min(999,basket[k].qty+d);save();openCart()};if(!$('cart').open)$('cart').showModal()}
Promise.all(['shirts','legacy'].map(x=>fetch('/'+x+'.json').then(r=>r.json()))).then(([shirts,old])=>{
products=[...shirts.reverse().map(p=>({...p,cat:1,cover:p.models[0].images[0],title:en?(p.slug.includes('neymar')?'PSG Neymar Jr 10 · Retro 2017–2023':'Retro long sleeve shirts · Clubs & nations'):p.title})),...old.map(p=>({...p,slug:p.id,cat:p.id.startsWith('nameset')?2:3,title:en&&p.nameEn?p.nameEn:p.name,description:en&&p.descriptionEn?p.descriptionEn:p.description,cover:p.gallery[0],models:p.options.map((title,i)=>({title:en&&p.localCatalog?title.replace('Số lớn ','Large digit '):title,id:p.variantSkus?.[i]||p.id+'-'+(i+1),images:[p.gallery[i+1],p.gallery[0]]}))}))];
applyWholesale(products);
basket=basket.filter(l=>products.find(x=>x.slug===l.slug)?.models[l.i]);save();$('bag').onclick=openCart;let p=products.find(p=>location.pathname.split('/')[2]===p.slug);if(p)detail(p);else home()
}).catch(e=>{$('app').innerHTML='<a href="https://si-dhlsports.miudecor0412.chatgpt.site/">Mở kho sỉ ĐHL SPORTS →</a>';console.error(e)})
let cycle;
document.addEventListener('pointerover',e=>{
 const card=e.target.closest('.card');if(!card||e.pointerType!=='mouse'||card.contains(e.relatedTarget))return;
 const p=products.find(x=>url(x)===card.getAttribute('href'));if(!p)return;
 const overlay=card.querySelector('.hover-shot'),img=overlay||card.querySelector('img');let i=0;
 const stop=()=>{clearInterval(cycle);if(overlay)overlay.hidden=true;else img.src='/'+p.cover};
 card.addEventListener('pointerleave',stop,{once:true});clearInterval(cycle);
 cycle=setInterval(()=>{if(!card.isConnected)return stop();i=(i+1)%p.models.length;img.src='/'+p.models[i].images[0];if(overlay)overlay.hidden=false},900)
});
async function makeBill(){
 const btn=$('bill'),box=$('cart'),snapshot=JSON.stringify(basket);
 btn.disabled=true;
 try{
 const rows=basket.map(l=>{let p=products.find(x=>x.slug===l.slug),m=p.models[l.i],unit=price(p,l.i,total(group(p,l.i)));return {...l,m,unit,amount:unit*l.qty}});
 const sum=rows.reduce((s,l)=>s+l.amount,0),stamp=new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),pages=Math.ceil(rows.length/12);
 const wrap=document.createElement('section');wrap.id='bills';$('bills')?.remove();
 wrap.innerHTML='<b>'+t('Lưu ảnh rồi gửi cho shop qua Zalo','Save and send the image to the shop')+'</b>';
 for(let page=0;page<pages;page++){
 const list=rows.slice(page*12,page*12+12),c=document.createElement('canvas');c.width=1080;c.height=400+list.length*188;const ctx=c.getContext('2d');
 function label(s,x,y,sz,bold=false,color='#132f28',max=940){ctx.font=(bold?'bold ':'')+sz+'px Arial';ctx.fillStyle=color;ctx.fillText(String(s),x,y,max)}
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#102822';ctx.fillRect(0,0,1080,168);
 label('ĐHL SPORTS',46,68,48,true,'#c0fc58');label(t('PHIẾU ĐẶT HÀNG','ORDER REQUEST'),580,64,32,true,'white',450);label(stamp,46,125,27,false,'white');label((page+1)+' / '+pages,940,125,26,false,'white');
 let y=184;
 for(let l of list){
 let img=new Image();img.src='/'+l.m.images[0];try{await img.decode();ctx.drawImage(img,42,y+6,158,158)}catch{}
 label(l.m.title,224,y+40,32,true,'#102822',802);label(l.m.id+(l.size?'   •   Size '+l.size:''),224,y+88,26,false,'#51625c',800);
 label(l.qty+' × '+money(l.unit),224,y+140,32);ctx.textAlign='right';label(money(l.amount),1030,y+140,34,true,'#075a3e',410);ctx.textAlign='left';ctx.fillStyle='#dae3dd';ctx.fillRect(40,y+176,1000,2);y+=188}
 label(t('Tạm tính cả đơn','Order subtotal'),44,y+52,36,true);ctx.textAlign='right';label(money(sum),1030,y+52,42,true,'#075a3e',530);ctx.textAlign='left';label(t('Chưa gồm phí ship • Chờ shop xác nhận','Shipping excluded • Pending confirmation'),44,y+110,28);label('Zalo / WhatsApp   +84 963 898 871',44,y+168,29,true);
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error();
 const link=URL.createObjectURL(blob),name='DHL-SPORTS-'+(page+1)+'-of-'+pages+'.png',pic=document.createElement('img');pic.src=link;pic.style='width:100%;margin:12px 0';wrap.append(pic);
 const a=document.createElement('a');a.href=link;a.download=name;a.textContent=t('Tải ảnh ','Download ')+(page+1);a.className='btn dark';wrap.append(a);
 const file=new File([blob],name,{type:'image/png'});if(navigator.canShare?.({files:[file]})){const share=document.createElement('button');share.textContent=t('Chia sẻ ảnh','Share image');share.onclick=()=>navigator.share({files:[file]}).catch(()=>{});wrap.append(share)}
 box.addEventListener('close',()=>{URL.revokeObjectURL(link);wrap.remove()},{once:true})
 }
 if(snapshot!==JSON.stringify(basket)||!box.open)return;
 const a=document.createElement('a');a.className='btn lime';a.href='https://zalo.me/0963898871';a.textContent=t('Mở Zalo','Open Zalo');wrap.append(a);box.append(wrap);wrap.scrollIntoView({block:'start'})
 }catch{btn.textContent=t('Tạo lại ảnh','Try again')}finally{btn.disabled=false}
}