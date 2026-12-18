const $=id=>document.getElementById(id), en=localStorage.lang==='en', t=(a,b)=>en?b:a, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),money=x=>en?'$'+(x*2/25000).toFixed(2):x.toLocaleString('vi-VN')+'đ',norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d'),url=p=>'/san-pham/'+p.slug+'/',sizes=['S','M','L','XL','XXL'];
let products=[],basket=JSON.parse(localStorage.cart||'[]');
$('lang').textContent=en?'VI':'EN';$('lang').onclick=()=>{localStorage.lang=en?'vi':'en';location.reload()};$('old').textContent=t('Web cũ & tra cứu đơn','Original shop & past orders');
function save(){localStorage.cart=JSON.stringify(basket);$('bag').textContent=t('Giỏ hàng','Cart')+' ('+basket.reduce((a,b)=>a+b.qty,0)+')'}
function group(p,i){return p.price?p.slug:p.pools?.[i]||p.pool||JSON.stringify([p.unit||'áo',tiers(p,i)])}
function tiers(p,i){return p.price?[[1,p.price]]:p.rates?.[p.rateKeys?.[i]]||p.tiers}
function total(g){return basket.reduce((s,l)=>s+(group(products.find(p=>p.slug===l.slug),l.i)===g?l.qty:0),0)}
function price(p,i,n){return tiers(p,i).filter(x=>x[0]<=n).at(-1)?.[1]||tiers(p,i)[0][1]}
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
 if(models.length<9)return '<img loading="lazy" src="/'+p.cover+'" alt="'+esc(p.title)+'">';
 let indexes=p.slug==='ao-bong-da-retro-dai-tay-in-ten-so'&&models.length===76?[0,15,9,48,34,24,54,56,4]:Array.from({length:9},(_,n)=>Math.round(n*(models.length-1)/8));
 return '<span class="tiles">'+indexes.map(i=>'<img loading="lazy" decoding="async" src="/'+models[i].images[0]+'" alt="">').join('')+'<img class="hover-shot" alt="" hidden></span>'
}
function card(p){let vals=p.models.flatMap((m,i)=>tiers(p,i).map(x=>x[1])),a=Math.min(...vals),b=Math.max(...vals);return '<a class="card" href="'+url(p)+'">'+tile(p)+'<div><b>'+esc(p.title)+'</b><span class="foot"><strong>'+money(a)+(a===b?'':' – '+money(b))+'</strong><span class="more">'+t('Xem chi tiết','Details')+'</span></span></div></a>'}
function home(){
let p=products[0];$('app').innerHTML='<div class="hero"><div><small>ĐHL SPORTS　/　RETRO</small><h1>'+t('Áo retro dài tay','Long sleeve retro shirts')+'</h1><p>76 '+t('mẫu CLB & đội tuyển','club & national designs')+' · S–XXL<br>'+money(p.price)+'</p><a class="btn lime" href="'+url(p)+'">'+t('Chọn mẫu','Browse designs')+' →</a></div><img src="/'+p.cover+'" alt="Retro"></div><input type="search" id="q" placeholder="'+t('Tìm cầu thủ, CLB, giải đấu, mã mẫu…','Search player, club or SKU…')+'"><nav id="tabs"></nav><div id="grid" class="grid"></div>';
let cat=0;const draw=()=>{let q=norm($('q').value.trim());let items=products.filter(p=>(!cat||p.cat===cat)&&norm([p.title,p.slug,p.family,p.competition,...p.models.map(m=>m.id+' '+m.title)].join(' ')).includes(q));$('grid').innerHTML=items.map(card).join('')||t('Không có mẫu phù hợp','No results')};[t('Tất cả','All'),t('Áo retro','Shirts'),'Nameset','Patch & Badge'].forEach((a,i)=>{let b=document.createElement('button');b.textContent=a;b.onclick=()=>{cat=i;for(let x of $('tabs').children)x.className='';b.className='active';draw()};$('tabs').append(b)});$('q').oninput=draw;$('tabs').firstChild.click()}
function detail(p){
let shirt=!!p.price,i=0,size='',q=1;
$('app').innerHTML='<a href="/">← '+t('Tất cả sản phẩm','All products')+'</a><div class="detail"><div class="left"><img class="photo" id="pic"><div class="bar" id="thumb"></div></div><div><h2>'+esc(p.title)+'</h2><div class="muted">'+p.models.length+t(' mẫu · Đặt trước',' designs · Preorder')+'</div><input type="search" id="filter" placeholder="'+t('Tìm trong bộ mẫu…','Search designs…')+'"><div class="options" id="opts"></div><section><b id="chosen"></b><div class="bar" id="sizes"></div><div id="rate"></div><div class="bar"><button id="minus">−</button><input class="qty" id="qty" type="number" min="1" max="999" value="1"><button id="plus">+</button><strong class="price" id="sum"></strong></div><button class="dark" id="add">'+t('Thêm vào giỏ','Add to cart')+'</button> <span id="note"></span></section><p>'+esc(shirt?t('Tên số theo ảnh. Shop sẽ xác nhận mẫu, size và ngày giao trước khi chốt đơn.','Printing as pictured. Confirm design, size and delivery date with us.')+(p.slug.includes('neymar')?t(' Mẫu 20 cần xác nhận thêm mặt trước.',' Confirm front design for #20.'):''):p.description||'')+'</p><div id="chart"></div></div></div>';
if(p.chart)$('chart').innerHTML='<details><summary>'+t('Bảng size tham khảo','Size guide')+'</summary><table><tr><th>Size</th><th>'+t('Ngang × dài','Width × length')+'</th><th>cm</th><th>kg</th></tr>'+p.chart.map(([s,w,h,a,b,c,d])=>'<tr><td>'+s+'</td><td>'+w+' × '+h+' cm</td><td>'+a+'–'+b+'</td><td>'+c+'–'+d+'</td></tr>').join('')+'</table></details>';
function calc(){q=Math.max(1,Math.min(999,parseInt($('qty').value)||1));$('sum').textContent=money(q*price(p,i,total(group(p,i))+q));$('rate').innerHTML='<small>'+tiers(p,i).map(([n,v])=>n+'+ · '+money(v)).join('　')+'</small>'}
function show(){let m=p.models[i];$('chosen').textContent=m.title;$('pic').src='/'+m.images[0];$('pic').alt=m.title;$('thumb').innerHTML='';if(m.images.length>1)for(let src of m.images){let b=document.createElement('button');b.innerHTML='<img class="mini" src="/'+src+'">';b.onclick=()=>$('pic').src='/'+src;$('thumb').append(b)}for(let b of $('opts').children)b.className=Number(b.dataset.i)===i?'active':'';$('note').textContent='';calc()}
$('pic').onclick=()=>{$('view').innerHTML='<img src="'+$('pic').src+'">';$('view').showModal()};
function draw(){let query=norm($('filter').value);$('opts').innerHTML='';p.models.forEach((m,j)=>{if(!norm(m.title+' '+m.id).includes(query))return;let b=document.createElement('button');b.dataset.i=j;b.innerHTML='<img loading="lazy" src="/'+m.images[0]+'" alt="'+esc(m.title)+'">'+(shirt?'#'+m.id.slice(-2):esc(m.title));b.title=m.title;let prior;b.onpointerenter=e=>{if(e.pointerType==="mouse"){prior=$("pic").src;$("pic").src="/"+m.images[0]}};b.onpointerleave=()=>{if(prior){$("pic").src=prior;prior=null}};b.onclick=()=>{prior=null;i=j;show()};$('opts').append(b)});if($('opts').firstChild){i=Number($('opts').firstChild.dataset.i);show();$('add').disabled=false}else{$('opts').textContent=t('Không tìm thấy','No match');$('add').disabled=true}}
if(shirt)for(let s of sizes){let b=document.createElement('button');b.textContent=s;b.onclick=()=>{size=s;for(let x of $('sizes').children)x.className='';b.className='active';$('note').textContent=''};$('sizes').append(b)}
$('filter').oninput=draw;$('qty').oninput=calc;$('qty').onchange=()=>$('qty').value=q;for(let [id,d] of [['minus',-1],['plus',1]])$(id).onclick=()=>{$('qty').value=Math.max(1,Math.min(999,q+d));calc()};
$('add').onclick=()=>{if(shirt&&!size){$('note').textContent=t('Chọn size trước','Choose size');return}let l=basket.find(x=>x.slug===p.slug&&x.i===i&&x.size===size);if(l)l.qty=Math.min(999,l.qty+q);else basket.push({slug:p.slug,i,size,qty:q});save();calc();$('note').textContent=t('Đã thêm ✓','Added ✓')};draw();$('cart').onclose=calc}
function openCart(){
let sum=0,msg=[],body=basket.map((l,k)=>{let p=products.find(x=>x.slug===l.slug),m=p.models[l.i],v=price(p,l.i,total(group(p,l.i)))*l.qty;sum+=v;let title=m.id+' '+m.title+' '+l.size;msg.push(title+' × '+l.qty+' = '+money(v));return '<section><div class="bar"><img class="mini" src="/'+m.images[0]+'"><b>'+esc(m.title)+' '+l.size+'</b></div><div class="bar"><button data-k="'+k+'" data-d="-1">−</button>'+l.qty+'<button data-k="'+k+'" data-d="1">+</button><strong>'+money(v)+'</strong><button data-k="'+k+'" data-d="0">×</button></div></section>'}).join('');
let message=t('Mình muốn đặt hàng','Order enquiry')+' ĐHL SPORTS\n'+msg.join('\n')+'\n'+t('Tạm tính','Subtotal')+': '+money(sum);
$('cart').innerHTML='<button style="float:right" id="close">×</button><h2>'+t('Giỏ hàng','Cart')+'</h2>'+body+'<b>'+t('Tạm tính','Subtotal')+' · '+money(sum)+'</b>'+(sum?'<p>'+t('Chưa bao gồm phí ship. Sao chép đơn gửi qua Zalo hoặc mở WhatsApp để xác nhận.','Shipping not included. Send the order for confirmation.')+'</p><textarea readonly id="msg"></textarea><div class="bar"><button class="dark" id="bill">'+t('Tạo ảnh bill','Create bill image')+'</button><button id="copy">'+t('Sao chép','Copy')+'</button><a class="btn dark" href="https://zalo.me/0963898871">Zalo</a><a class="btn lime" href="https://wa.me/84963898871?text='+encodeURIComponent(message)+'">WhatsApp</a></div>':'');
if(sum){$('bill').onclick=makeBill;$('msg').value=message;$('copy').onclick=async()=>{$('msg').select();try{await navigator.clipboard.writeText(message);$('copy').textContent='✓'}catch{document.execCommand('copy')}}}
$('close').onclick=()=>$('cart').close();for(let b of $('cart').querySelectorAll('[data-k]'))b.onclick=()=>{let k=+b.dataset.k,d=+b.dataset.d;if(!d||basket[k].qty+d<1)basket.splice(k,1);else basket[k].qty=Math.min(999,basket[k].qty+d);save();openCart()};if(!$('cart').open)$('cart').showModal()}
Promise.all(['shirts','legacy'].map(x=>fetch('/'+x+'.json').then(r=>r.json()))).then(([shirts,old])=>{
products=[...shirts.reverse().map(p=>({...p,cat:1,cover:p.models[0].images[0],title:en?(p.slug.includes('neymar')?'PSG Neymar Jr 10 · Retro 2017–2023':'Retro long sleeve shirts · Clubs & nations'):p.title})),...old.map(p=>({...p,slug:p.id,cat:p.id.startsWith('nameset')?2:3,title:p.name,cover:p.gallery[0],models:p.options.map((title,i)=>({title,id:p.variantSkus?.[i]||p.id+'-'+(i+1),images:[p.gallery[i+1],p.gallery[0]]}))}))];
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