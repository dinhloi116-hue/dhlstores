const $=id=>document.getElementById(id), en=localStorage.lang==='en', t=(a,b)=>en?b:a, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),money=x=>en?'$'+(x*2/25000).toFixed(2):x.toLocaleString('vi-VN')+'đ',norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d'),url=p=>'/san-pham/'+p.slug+'/',sizes=['S','M','L','XL','XXL'];
let products=[],basket=JSON.parse(localStorage.cart||'[]');
$('lang').textContent=en?'VI':'EN';$('lang').onclick=()=>{localStorage.lang=en?'vi':'en';location.reload()};$('old').textContent=t('Web cũ & tra cứu đơn','Original shop & past orders');
function save(){localStorage.cart=JSON.stringify(basket);$('bag').textContent=t('Giỏ hàng','Cart')+' ('+basket.reduce((a,b)=>a+b.qty,0)+')'}
function tiers(p,i){return p.price?(p.tiers||[[1,p.price]]):p.rates?.[p.rateKeys?.[i]]||p.tiers}
function total(){return basket.reduce((sum,line)=>sum+line.qty,0)}
function price(p,i,n){return tiers(p,i).filter(x=>x[0]<=n).at(-1)?.[1]||tiers(p,i)[0][1]}
function card(p){let vals=p.models.flatMap((m,i)=>tiers(p,i).map(x=>x[1])),a=Math.min(...vals),b=Math.max(...vals);return '<a class="card" href="'+url(p)+'">'+tile(p)+'<div><b>'+esc(p.title)+'</b><span class="foot"><strong>'+money(a)+(a===b?'':' – '+money(b))+'</strong><span class="more">'+t('Xem chi tiết','Details')+'</span></span></div></a>'}
// Round once at the displayed unit price, then extend the line.
function unitAt(p,i,n){
 const v=price(p,i,n);
 return en?Math.round(v/125)*125:v
}
function incentive(p,i,n){
 const next=tiers(p,i).find(([q,v])=>q>Math.max(n,1)&&v<price(p,i,n));
 if(!next)return t('Đã đạt giá tốt nhất','Best price reached');
 const diff=next[0]-n;
 const noun=t(' sản phẩm bất kỳ',' more items');
 return t('Thêm ','Add ')+diff+noun+t(' để đạt mốc ',' to reach ')+next[0]+'+'
}
function savings(v){return t('Tiết kiệm ','You save ')+money(v)+t(' so với giá 1+',' vs. 1+ prices')}
const tileCSS=document.createElement('style');
tileCSS.textContent=`
#offer,#saved,#cartSavings,.deal{font-size:13px;line-height:1.4;color:#116044}
#offer,.deal{padding:7px 10px;background:#edf8ef;border-radius:8px;margin:5px 0}
#saved,#cartSavings{font-weight:700}
#buy #add{margin-top:6px}
#buy #note{font-size:13px}
#cart .lineTop,#cart .lineMoney,#cart .change,#cart .cartHead{display:flex;align-items:center;gap:7px}
#cart .lineTop b{flex:1;overflow-wrap:anywhere}
#cart .lineMoney,#cart .cartHead{justify-content:space-between;flex-wrap:wrap}
#cart .lineMoney{margin-top:9px;font-size:14px}
#cart .lineMoney strong{color:#06593d}
#cart .change{margin-top:8px;gap:4px}
#cart .change input{width:58px;text-align:center;margin:0;padding:6px 2px;font-size:16px;height:38px}
#cart .change button,#cart .lineTop button{padding:5px;width:38px;height:38px}
#cart .lineTop button,#clearCart,#yesClear{color:#a42920}
#cart #clearCart{font-size:13px;padding:8px}
#cart .cartHead h2{margin:0 auto 0 0;font-size:20px}
#cart #confirmClear{background:#fff4eb;padding:10px;margin-top:8px;border-radius:10px}
#cart .summary{font-size:19px;font-weight:750}
@media(max-width:800px){
 body:has(#buy){padding-bottom:calc(185px + env(safe-area-inset-bottom))}
 html:has(#buy){scroll-padding-bottom:185px}
 #buy{position:fixed;inset:auto 0 0;z-index:6;margin:0;border:0;border-top:1px solid #d5e1db;border-radius:0;box-shadow:0 -4px 18px #10282214;padding:8px 12px calc(9px + env(safe-area-inset-bottom));display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 7px;max-height:43dvh;overflow:auto}
 #buy #chosen{display:none}
 #buy #offer,#buy #saved,#buy #note{grid-column:1/-1;margin:0;font-size:12px}
 #buy #note:empty{display:none}
 #buy .bar{margin:0;display:grid;gap:0;font-size:12px}
 #buy #sum{font-size:19px}
 #buy #add{margin:0;padding:10px;font-size:14px}
 #cart{padding:13px}
 #opts.bulk{scroll-padding-bottom:12px}
}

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
const nameA=t('Name loại A','Type A Nameset');
function home(){
let p=products[0];$('app').innerHTML='<div class="hero"><div><small>ĐHL SPORTS　/　RETRO</small><h1>'+t('Áo retro dài tay','Long sleeve retro shirts')+'</h1><p>76 '+t('mẫu CLB & đội tuyển','club & national designs')+' · S–XXL<br>'+money(price(p,0,10))+' – '+money(p.price)+'</p><a class="btn lime" href="'+url(p)+'">'+t('Chọn mẫu','Browse designs')+' →</a></div><img src="/'+p.cover+'" alt="Retro"></div><input type="search" id="q" placeholder="'+t('Tìm cầu thủ, CLB, giải đấu, mã mẫu…','Search player, club or SKU…')+'"><nav id="tabs"></nav><div id="grid" class="grid"></div>';
let cat=0;const draw=()=>{let q=norm($('q').value.trim());let items=products.filter(p=>(!cat||p.cat===cat)&&norm([p.title,p.name,p.slug,p.family,p.competition,...p.models.map(m=>m.id+' '+m.title)].join(' ')).includes(q));$('grid').innerHTML=items.map(card).join('')||t('Không có mẫu phù hợp','No results')};[t('Tất cả','All'),t('Áo retro','Shirts'),nameA,'Patch & Badge'].forEach((a,i)=>{let b=document.createElement('button');b.textContent=a;b.onclick=()=>{cat=i;for(let x of $('tabs').children)x.className='';b.className='active';draw()};$('tabs').append(b)});$('q').oninput=draw;$('tabs').firstChild.click()}
function applyWholesale(items){
 const typeACollections=new Set(["nameset-ac-milan-2006-07-san-nha-vang-vien-den","nameset-bvb-dortmund-2026-2027-san-khach-vang","nameset-psg-2026-2027-c1-san-khach-2-vang-vien-do-xanh"]);
 const typeA={
  'Số lẻ':[[1,25000],[2,17000],[20,13000]],
  'Tên + 1 số':[[1,43000],[2,29000],[20,22000]],
  'Tên + 2 số':[[1,67000],[2,45000],[20,34000]]
 };
 const patchGroups=new Set(["patch-world-cup-2014-2026-golden-awards-legacy","WC26-PATCH-THEO-VONG-12MAU","UEFA-FND-RESPECT-5","PATCH-FIFA-CWC","patch-c1-starball-vien-den-2024-2025-5-mau","PATCH-C1-STARBALL-DOI-CU-KHONG-VIEN-DEN-7-MAU","PATCH-NHUNG-C1-TRON-XANH-2012-2022","PATCH-NHUNG-C1-BADGE-OVAL-XANH","DHL-PATCH-UCL-BOH-OVAL-BAC-DEN"]);
 for(const p of items){
  if(p.cat===2&&typeACollections.has(p.id)){
   p.gradeLabel=nameA;
   p.title=nameA+' '+p.title.replace(/^(?:Nameset|Name loại A|Type A Nameset)\s+/i,'');
   p.description=p.description?.replace(/\bNamesets?\b/gi,nameA);
   p.rates={...p.rates,...typeA};
   p.tiers=p.rates[p.rateKeys[0]];
   continue;
  }
  if(p.cat!==3||!patchGroups.has(p.id))continue;
  p.tiers=[[1,13000],[2,9000],[20,7000]];
 }
}
function wholesaleTable(p){
 const title=t('Bảng giá sỉ','Wholesale prices');
 if(p.price&&!p.tiers)return '<div class="fixed"><b>'+title+'</b><strong>'+money(p.price)+t(' / áo',' / shirt')+'</strong></div>';
 const groups=new Map();
 p.models.forEach((_,i)=>groups.set(p.rateKeys?.[i]||'',i));
 const names={'Tên + 1 số':'Name + 1 digit','Tên + 2 số':'Name + 2 digits','Số lẻ':'Single digit'};
 const columns=[...groups].sort(([a],[b])=>a.localeCompare(b,'vi'));
 const cuts=[...new Set(columns.flatMap(([,i])=>tiers(p,i).map(([n])=>n)))].sort((a,b)=>a-b);
 const caption='<caption>'+title+t(' · Tính theo tổng số lượng toàn giỏ, gồm cả áo, Patch và Name',' · All shirts, patches and namesets count together')+'</caption>';
 if(columns.length===1){
  return '<table>'+caption+'<thead><tr>'+cuts.map(n=>'<th scope="col">'+n+'+</th>').join('')+'</tr></thead><tbody><tr>'+cuts.map(n=>'<td>'+money(price(p,0,n))+'</td>').join('')+'</tr></tbody></table>'
 }
 return '<table>'+caption+'<thead><tr><th scope="col">'+t('SL','Qty')+'</th>'+columns.map(([k])=>'<th scope="col">'+esc(en?names[k]||k:k)+'</th>').join('')+'</tr></thead><tbody>'+cuts.map(n=>'<tr><th scope="row">'+n+'+</th>'+columns.map(([,i])=>'<td>'+money(price(p,i,n))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function detail(p){
let shirt=!!p.price,i=0;
$('app').innerHTML='<a href="/">← '+t('Tất cả sản phẩm','All products')+'</a><div class="detail"><div class="left"><img class="photo" id="pic"><div class="bar" id="thumb"></div></div><div><h2>'+esc(p.title)+'</h2><div class="muted">'+p.models.length+t(' mẫu · Đặt trước',' designs · Preorder')+'</div><div id="rate"></div><input type="search" id="filter" placeholder="'+t('Tìm trong bộ mẫu…','Search designs…')+'"><div class="bulk" id="opts"></div><section id="buy"><b id="chosen"></b><div id="offer"></div><div id="saved"></div><div class="bar"><span id="count"></span><strong class="price" id="sum"></strong></div><button class="dark" id="add">'+t('Thêm vào giỏ','Add to cart')+'</button> <span role="status" id="note"></span></section><p>'+esc(shirt?t('Tên số theo ảnh. Shop sẽ xác nhận mẫu, size và ngày giao trước khi chốt đơn.','Printing as pictured. Confirm design, size and delivery date with us.')+(p.slug.includes('neymar')?t(' Mẫu 20 cần xác nhận thêm mặt trước.',' Confirm front design for #20.'):''):p.description||'')+'</p><div id="chart"></div></div></div>';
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
 const selected=new Map();
 let count=0,sum=0,baseSum=0;
 for(const l of pending.values()){
  if(!selected.has(l.i))selected.set(l.i,[]);
  selected.get(l.i).push(l);count+=l.qty
 }
 for(const r of rows){
  const {j,field,minus,plus,el,label,summary,size}=r;
  const unit=unitAt(p,j,total()+count);
  const items=selected.get(j)||[], qty=pending.get(key(j,size))?.qty||0;
  label.textContent=money(unit);
  for(const l of items){sum+=unit*l.qty;baseSum+=unitAt(p,j,1)*l.qty}
  el.classList.toggle('picked',!!items.length);
  summary.hidden=!shirt||!items.length;
  if(shirt)summary.textContent=items.map(l=>l.size+' × '+l.qty).join(' · ');
  if(document.activeElement!==field)field.value=qty;
  minus.disabled=!qty;plus.disabled=qty+(existing(j,size)?.qty||0)>=999
 }
 const n=total()+count;
 $('offer').textContent=incentive(p,i,n);
 $('saved').textContent=savings(baseSum-sum);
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
 design.onclick=()=>{i=j;show();calc()};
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
 const box=$('cart');
 const lines=basket.map(l=>{const p=products.find(x=>x.slug===l.slug);return {l,p,m:p.models[l.i]}});
 const body=lines.map(({l,m,p},k)=>{
  const name=esc((p.gradeLabel?p.gradeLabel+' · ':'')+m.title+' '+(l.size||''));
  return '<section><div class="lineTop"><img alt="" class="mini" src="/'+esc(m.images[0])+'"><b>'+name+'</b><button data-k="'+k+'" data-d="0" aria-label="'+t('Xóa ','Remove ')+name+'">×</button></div>'+
   '<div class="lineMoney"><span>'+t('Đơn giá','Unit')+' <b id="unit'+k+'"></b></span><span>'+t('Thành tiền','Total')+' <strong id="amount'+k+'"></strong></span></div>'+
   '<div class="change"><button data-k="'+k+'" data-d="-1" aria-label="'+t('Giảm ','Decrease ')+name+'">−</button><input inputmode="numeric" aria-label="'+t('Số lượng ','Quantity ')+name+'" value="'+l.qty+'"><button data-k="'+k+'" data-d="1" aria-label="'+t('Tăng ','Increase ')+name+'">+</button></div></section>'
 }).join('');
 const prev=box.open?box.scrollTop:0;
 box.innerHTML='<div class="cartHead"><h2>'+t('Giỏ hàng','Cart')+'</h2>'+(lines.length?'<button id="clearCart">'+t('Xóa tất cả','Clear cart')+'</button>':'')+'<button id="close" aria-label="'+t('Đóng','Close')+'">×</button></div>'+
 (lines.length?'<div hidden id="confirmClear">'+t('Xóa toàn bộ sản phẩm trong giỏ?','Remove all items from your cart?')+'<div class="bar"><button id="noClear">'+t('Hủy','Cancel')+'</button><button id="yesClear">'+t('Xóa toàn bộ','Remove all')+'</button></div></div>'+body+
 '<div class="summary" id="cartTotal"></div><div id="cartSavings"></div><div id="deals"></div><p>'+t('Chưa bao gồm phí ship. Sao chép đơn gửi qua Zalo hoặc mở WhatsApp để xác nhận.','Shipping not included. Send the order for confirmation.')+'</p><textarea readonly id="msg"></textarea><div class="bar"><button class="dark" id="bill">'+t('Tạo ảnh bill','Create bill image')+'</button><button id="copy">'+t('Sao chép','Copy')+'</button><a class="btn dark" href="https://zalo.me/0963898871">Zalo</a><a class="btn lime" id="wa">WhatsApp</a></div>':'<p>'+t('Giỏ hàng đang trống','Your cart is empty')+'</p>');
 $('close').onclick=()=>box.close();
 if(!box.open)box.showModal();
 if(!lines.length)return;
 function refresh(){
  let sum=0,base=0;const msg=[],deals=new Map();
  $('bills')?.remove();$('confirmClear').hidden=true;
  for(const [k,{l,p,m}] of lines.entries()){
   const n=total(),unit=unitAt(p,l.i,n),amount=unit*l.qty;
   sum+=amount;base+=unitAt(p,l.i,1)*l.qty;
   $('unit'+k).textContent=money(unit);$('amount'+k).textContent=money(amount);
   msg.push([m.id,p.gradeLabel,m.title,l.size].filter(Boolean).join(' ')+' × '+l.qty+' × '+money(unit)+' = '+money(amount));
   const label=p.price?p.title:p.cat===3?'Patch':p.gradeLabel||'Nameset';
   deals.set(label,incentive(p,l.i,n))
  }
  $('cartTotal').textContent=t('Tạm tính','Subtotal')+' · '+total()+t(' sản phẩm',' items')+' · '+money(sum);
  $('cartSavings').textContent=savings(base-sum);
  $('deals').innerHTML=[...deals].map(([label,str])=>'<div class="deal"><b>'+esc(label)+'</b> · '+esc(str)+'</div>').join('');
  const message=[t('Mình muốn đặt hàng','Order enquiry')+' ĐHL SPORTS',...msg,$('cartTotal').textContent,$('cartSavings').textContent].join('\n');
  $('msg').value=message;$('wa').href='https://wa.me/84963898871?text='+encodeURIComponent(message);
  $('copy').textContent=t('Sao chép','Copy')
 }
 $('clearCart').onclick=()=>{$('confirmClear').hidden=false;$('noClear').focus()};
 $('noClear').onclick=()=>{$('confirmClear').hidden=true;$('clearCart').focus()};
 $('yesClear').onclick=()=>{basket=[];save();openCart()};
 $('bill').onclick=makeBill;
 $('copy').onclick=async()=>{$('msg').select();try{await navigator.clipboard.writeText($('msg').value);$('copy').textContent='✓'}catch{document.execCommand('copy')}};
 const fields=[...box.querySelectorAll('.change input')];
 fields.forEach((input,k)=>{
  const l=basket[k];
  input.onfocus=()=>input.select();
  input.oninput=()=>{
   if(input.value==='')return;
   if(!/^\d+$/.test(input.value)){input.value=l.qty;return}
   l.qty=Math.min(999,Math.max(1,Number(input.value)));
   if(String(l.qty)!==input.value)input.value=l.qty;
   save();refresh()
  };
  input.onblur=()=>input.value=l.qty;
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 });
 for(const b of box.querySelectorAll('[data-k]'))b.onclick=()=>{
  const k=+b.dataset.k,d=+b.dataset.d;
  if(!d||basket[k].qty+d<1){basket.splice(k,1);save();openCart();return}
  basket[k].qty=Math.min(999,basket[k].qty+d);fields[k].value=basket[k].qty;save();refresh()
 };
 refresh();box.scrollTop=prev
}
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
 const rows=basket.map(l=>{let p=products.find(x=>x.slug===l.slug),m=p.models[l.i],unit=unitAt(p,l.i,total());return {...l,p,m,unit,amount:unit*l.qty}});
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
 label((l.p.gradeLabel?l.p.gradeLabel+' · ':'')+l.m.title,224,y+40,32,true,'#102822',802);label(l.m.id+(l.size?'   •   Size '+l.size:''),224,y+88,26,false,'#51625c',800);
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
;(()=>{
 const bar=document.createElement('aside');
 bar.id='traffic';
 bar.setAttribute('aria-label',t('Thống kê web sỉ','Wholesale traffic'));
 const css=document.createElement('style');
 css.textContent=`
 #traffic{background:#09211c;color:#eff8f5;display:flex;justify-content:center;align-items:center;gap:clamp(14px,4vw,64px);font:500 13px/1.35 system-ui;padding:7px 6px;border-bottom:1px solid #ffffff21}
 #traffic span{display:flex;align-items:center;gap:6px;text-align:center}
 #traffic b{font-variant-numeric:tabular-nums;color:#bdf75b;font-size:15px}
 #traffic i{width:8px;height:8px;background:#8da39d;border-radius:50%}
 #traffic[data-live] i{background:#73e696;box-shadow:0 0 0 3px #73e69620}
 #traffic svg{width:15px;height:15px;stroke:#bae3d7;fill:none;stroke-width:1.7;stroke-linecap:round}
 @media(max-width:620px){#traffic{gap:0;font-size:11px;display:grid;grid-template-columns:repeat(3,1fr);padding:5px 0}#traffic span{display:grid;grid-template-columns:auto auto;justify-content:center;gap:1px 4px;align-items:center}#traffic b{grid-column:1/-1;font-size:14px}#traffic span+span{border-left:1px solid #ffffff30}#traffic svg{width:12px;height:12px}}
 @media(max-width:370px){#traffic svg,#traffic i{display:none}#traffic span{display:flex;flex-direction:column;font-size:10px}}
 `;
 document.head.append(css);
 const icons=['<i></i>','<svg viewBox="0 0 20 20"><circle cx="7" cy="6" r="3"/><path d="M1 17v-2q0-4 6-4t6 4v2M13 3q5 3 0 6m2 3q4 0 4 5"/></svg>','<svg viewBox="0 0 20 20"><path d="M3 15V9m6 6V3m6 12V6M1 18h18"/></svg>'];
 const labels=[t('Đang truy cập','Online now'),t('Khách hôm nay','Visitors today'),t('Tổng lượt truy cập','Total visits')];
 const notes=[t('Hoạt động trong 2 phút qua','Active in the past 2 minutes'),t('Tính theo trình duyệt từ 0h giờ Việt Nam','Unique browsers since midnight in Vietnam'),t('Phiên mới sau 30 phút không hoạt động','New session after 30 minutes of inactivity')];
 bar.innerHTML=labels.map((label,i)=>'<span title="'+notes[i]+'">'+icons[i]+label+'<b>—</b></span>').join('');
 document.querySelector('header').before(bar);
 let key;
 try{key=localStorage.getItem('siTrafficId');if(!key||!/^[a-f0-9-]{36}$/.test(key)){key=crypto.randomUUID();localStorage.setItem('siTrafficId',key)}}catch{return}
 let busy=false;
 async function ping(){
  if(busy||document.hidden)return;
  busy=true;
  try{
   const response=await fetch('https://dhlstores.com/api/wholesale/traffic',{method:'POST',body:key,credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error();
   const data=await response.json(),values=[data.online,data.today,data.total];
   if(!values.every(v=>Number.isSafeInteger(v)&&v>=0))throw Error();
   bar.querySelectorAll('b').forEach((b,i)=>b.textContent=values[i].toLocaleString(en?'en-US':'vi-VN'));
   bar.dataset.live='yes'
  }catch{delete bar.dataset.live;bar.querySelectorAll('b').forEach(b=>b.textContent='—')}
  finally{busy=false}
 }
 document.addEventListener('visibilitychange',ping);
 setInterval(ping,45000);ping()
})();
