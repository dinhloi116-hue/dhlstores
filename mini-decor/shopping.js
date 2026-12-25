import {quote, limit, selection, validLines, orderData} from '/shop-core.js?v=ship50';
import {renderBill} from '/bill.js?v=ship50';

const en=document.documentElement.lang==='en';
const list=en?(typeof EN_PRODUCTS!=='undefined'?EN_PRODUCTS:[]):(typeof PRODUCTS!=='undefined'?PRODUCTS:[]);
const byId=id=>list.find(p=>p.id===id);
const cleanPath=s=>s.replace(/\/(index\.html)?$/,'');
const page=list.find(p=>cleanPath(p.url)===cleanPath(location.pathname));
const current=()=>window.miniSelectedVariant||page;
const t=(vi,eng)=>en?eng:vi, $id=id=>document.getElementById(id);
const cfg=typeof MINI_INTL==='object'?MINI_INTL:null, usd=en&&!!cfg;
const unit=p=>usd?Math.round(p.price*cfg.multiplier/cfg.vndPerUsd*100):p.price;
const money=n=>usd?'$'+(n/100).toFixed(2):n.toLocaleString('vi-VN')+'đ';
const esc=s=>String(s??'').replace(/[&"<>'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const api='https://mini-decor-analytics.onrender.com';
const phone='0963898871', zalo='https://zalo.me/'+phone, wa='https://wa.me/84963898871';
const max=id=>limit(window.miniStockById?.get(id));
const short=p=>p.shortName||p.name;
const design=p=>p.productGroup?short(p).slice(0,4):p.id;
const dim=p=>p.variantSize==='S'?t('20,5 × 24,5 cm','20.5 × 24.5 cm'):t('25,5 × 30,5 cm','25.5 × 30.5 cm');
const magnet=p=>/^MD00[1-8]$/.test(p.id);
const family=p=>p.productGroup?list.filter(x=>x.productGroup===p.productGroup):magnet(p)?list.filter(magnet):[p];
const btn=(act,label,cls='',extra='')=>`<button type="button" data-action="${act}" class="${cls}" ${extra}>${label}</button>`;
const icons={
  bill:'M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2z M9 9h6 M9 13h4',
  bag:'M4 7h16l1 14H3z M8 9V6a4 4 0 0 1 8 0v3 M9 14h6 M12 11v6',
  chat:'M21 11A9 8 0 0 1 9 19l-6 2 2-5a9 8 0 1 1 16-5 M8 11h.1 M12 11h.1 M16 11h.1',
  zoom:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M6 10h8 M10 6v8',
  share:'M12 15V2m-5 5 5-5 5 5 M5 10H3v11h18V10h-2',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M8 22h8',
  del:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  close:'M6 6l12 12M18 6 6 18'
};
const icon=k=>`<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const named=label=>`aria-label="${esc(label)}" title="${esc(label)}"`;
const picture=(p,cls='')=>`<img class="${cls}" src="${esc(p.image)}" alt="${esc(short(p))}" loading="lazy">`;
const eventTrack=k=>{if(en)window.MiniDecorCart?.track(k);else if(typeof track==='function')track(k)};
const readCart=()=>en?window.MiniDecorCart.read():{...cart};
function writeCart(next){
  if(en)window.MiniDecorCart.replace(next);
  else{
    cart={...next};
    try{localStorage.setItem('minidecor-cart',JSON.stringify(cart))}catch{}
    renderCart();
  }
  updateDock();
}
function makeDialog(cls){
  const d=document.createElement('dialog');d.className='ms '+cls;document.body.append(d);
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  return d;
}
const sheet=makeDialog('ms-sheet'), preview=makeDialog('ms-preview'), zoom=makeDialog('ms-zoom');
const body=document.body;
const toast=document.createElement('div');toast.className='ms-toast';toast.setAttribute('role','status');
let toastTimer;
function notify(s){
  const root=[zoom,preview,sheet].find(d=>d.open)||body;
  root.append(toast);toast.textContent=s;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.remove(),3200);
}
const closeBtn=()=>btn('close',icon('close'),'ms-icon',named(t('Đóng','Close')));
const head=(title,extra='')=>`<div class="ms-head"><h2>${title}</h2>${extra}${closeBtn()}</div>`;
function enlarge(p){
  const photos=[...new Set([p.image,...(p.images||[])])].filter(Boolean);
  zoom.innerHTML=`<div class="ms-panel">${head(esc(short(p)))}<div class="ms-film">${photos.map(x=>`<img src="${esc(x)}" alt="${esc(short(p))}">`).join('')}</div><div class="ms-nav">${btn('prev','‹','',named(t('Ảnh trước','Previous photo')))}<span>1 / ${photos.length}</span>${btn('next','›','',named(t('Ảnh sau','Next photo')))}</div></div>`;
  const rail=zoom.querySelector('.ms-film'), counter=zoom.querySelector('.ms-nav span');
  rail.onscroll=()=>counter.textContent=(Math.round(rail.scrollLeft/rail.clientWidth)+1)+' / '+photos.length;
  zoom.onclick=e=>{
    const a=e.target.closest('button')?.dataset.action;
    if(a==='close')zoom.close();
    if(a==='prev'||a==='next')rail.scrollBy({left:(a==='next'?1:-1)*rail.clientWidth,behavior:'smooth'});
  };
  zoom.showModal();
}
let mode='cart', focusItem, values={}, multi=false, coupon=null, timer, checking=false;
const ignored=new Set(), none=new Set();
const active=()=>mode==='cart'?ignored:none;
const items=()=>selection(list,values,active(),unit);
const sum=rows=>quote(rows,coupon,en);
const totalName=t('Tổng thanh toán',usd?'Est. subtotal (USD)':'Subtotal');
const rateName=q=>q.code?`Voucher ${esc(q.code)} (−${q.rate}%)`:t('Giảm giá','Discount')+(q.rate?' '+q.rate+'%':'');
const title=()=>mode==='cart'?t('Giỏ hàng','Your cart'):mode==='add'?t('Thêm vào giỏ','Add to cart'):t('Mua ngay','Buy now');
function stock(p){
  const s=window.miniStockById?.get(p.id);
  return !max(p.id)?t('Hết hàng','Sold out'):s?.status==='preorder'?t('Đặt trước','Preorder'):
    s?.status==='in_stock'?(max(p.id)<5?t('Còn ','Only ')+max(p.id)+t(' sản phẩm',' left'):t('Còn hàng','In stock')):t('Shop xác nhận tồn kho','Stock to be confirmed');
}
function step(p){
  const k=p.id, v=values[k]||0;
  return `<div class="ms-step" data-step="${k}">${btn('minus','−','',named(t('Giảm ','Decrease ')+short(p)))}<input type="text" inputmode="numeric" maxlength="4" value="${v}" ${named(t('Số lượng ','Quantity ')+short(p))}>${btn('plus','+','',named(t('Tăng ','Increase ')+short(p)))}</div>`;
}
function row(p,selectable){
  const k=p.id;
  return `<div class="ms-row" data-item="${k}">${selectable?`<input type="checkbox" data-check="${k}" ${named(t('Chọn ','Select ')+short(p))} ${ignored.has(k)?'':'checked'}>`:''}
    ${btn('zoom',picture(p),'ms-thumb',named(t('Phóng to ','Zoom ')+short(p)))}
    <div class="ms-line"><strong>${esc(short(p))}</strong><small>${k} · ${money(unit(p))} · ${stock(p)}</small><div class="ms-between">${step(p)}<b data-line="${k}"></b></div></div>
    ${btn('remove',icon('del'),'ms-icon',named(t('Xóa ','Remove ')+short(p)))}</div>`;
}
function choices(){
  const p=focusItem, group=family(p), models=group.filter(x=>p.variantSize===x.variantSize);
  const variants=p.productGroup?group.filter(x=>design(x)===design(p)):[];
  return `<div class="ms-selected" data-item="${p.id}">${btn('zoom',picture(p)+icon('zoom'),'ms-thumb',named(t('Phóng to ảnh','Zoom photo')))}
    <div><strong>${esc(short(p))}</strong><b>${money(unit(p))}</b><small>${p.id} · ${stock(p)}</small><a href="${esc(p.url)}">${t('Xem chi tiết','Details')} ↗</a></div></div>
    ${models.length>1?`<div class="ms-between ms-label"><strong>${t('Chọn mẫu','Design')} · ${models.length}</strong>
      <label><input type="checkbox" data-multi ${multi?'checked':''}> ${t('Chọn nhiều','Select multiple')}</label></div>
      <div class="ms-models">${models.map(x=>`<button type="button" data-action="pick" data-item="${x.id}" aria-pressed="${x.id===p.id}" ${named(short(x))}>${picture(x)}<span>${design(x)}</span><i></i></button>`).join('')}</div>`:''}
    ${variants.length?`<div class="ms-sizes">${variants.map(x=>btn('pick',`<strong>${x.variantSize} · ${money(unit(x))}</strong><small>${dim(x)}</small>`,'',`data-item="${x.id}" aria-pressed="${x.id===p.id}"`)).join('')}</div>`:''}
    <div class="ms-between ms-qty"><strong>${t('Số lượng','Quantity')} ${multi?`· ${design(p)} ${p.variantSize||''}`:''}</strong>${step(p)}</div>
    ${multi?`<div class="ms-mix"><small>${t('Chọn mẫu và size tiếp theo để thêm vào đơn.','Tap another design or size to add it.')}</small>${group.filter(x=>values[x.id]&&x!==p).map(x=>row(x,false)).join('')}</div>`:''}`;
}


function cartRows(){
  const rows=list.filter(p=>values[p.id]);
  if(!rows.length)return `<div class="ms-empty">${icon('bag')}<strong>${t('Giỏ hàng đang trống','Your cart is empty')}</strong><a href="${en?'/en/':'/'}">${t('Xem sản phẩm','Shop all')} →</a></div>`;
  return `<div class="ms-between ms-all"><label><input type="checkbox" data-all> ${t('Chọn tất cả','Select all')} (${rows.length})</label>${btn('close',t('Mua thêm','Shop more'),'ms-text')}</div>${rows.map(p=>row(p,true)).join('')}`;
}
function incentives(rows,q){
  if(!q.count)return '';
  if(en)return `<div class="ms-benefit">International shipping is quoted separately. Send your destination to get the final price.</div>`;
  const last=(mode!=='cart'&&rows.find(x=>x.id===focusItem.id))||rows[0];
  const next=rows.find(x=>x.id===last.id&&x.qty<max(x.id))||rows.find(x=>x.qty<max(x.id));
  const canAdd=next&&(q.shipping>0||q.count<3);
  const after=canAdd?sum(rows.map(x=>x===next?{...x,qty:x.qty+1}:x)):null;
  const saving=q.discount+(q.count&&!q.shipping?20000:0);
  const offer=q.shipping?'Miễn ship khi tiền hàng trên 50.000đ':q.rate?`Miễn ship và giảm ${q.rate}%`:'Đã miễn ship · Từ 3 món giảm 10%';
  return `<div class="ms-benefit"><div class="ms-between"><strong>${offer}</strong>${saving?`<small>Tiết kiệm ${money(saving)}</small>`:''}</div>
  <div class="ms-progress" aria-hidden="true"><i style="width:${q.shipping?Math.min(q.subtotal/50001,1)*100:Math.min(q.count,3)*100/3}%"></i></div>
  ${canAdd?`<div class="ms-between"><span>Thêm 1 ${next.id} · tổng <b>${money(after.total)}</b></span>${btn('another','+ Thêm 1','',`data-item="${next.id}"`)}</div>`:''}</div>`;
}
function mount(){
  sheet.innerHTML=`<div class="ms-panel">${head(title(),mode!=='cart'?btn('cart',t('Giỏ hàng','Cart'),'ms-text'):'')}
   <div class="ms-scroll">
    <div class="ms-contents"></div>
    <div class="ms-checkout">
     <div class="ms-deals"></div>
     ${en?'':`<form class="ms-code"><input type="text" aria-label="Mã giảm giá" placeholder="Nhập mã giảm giá" maxlength="32" autocapitalize="characters" autocomplete="off"><button type="submit">Áp dụng</button></form><div role="status" class="ms-response"></div>`}
     <div class="ms-breakdown"></div>
     ${en?'<div class="ms-destination"><label>Shipping destination</label></div>':''}
     <details class="ms-details"><summary>${t('Thông tin nhận hàng','Delivery details')} <small>(${t('không bắt buộc','optional')})</small></summary>
       <input name="name" maxlength="80" autocomplete="name" placeholder="${t('Họ và tên','Your name')}">
       <input name="phone" maxlength="22" type="tel" autocomplete="tel" placeholder="${t('Số điện thoại','Phone number')}">
       <input name="address" maxlength="180" autocomplete="street-address" placeholder="${t('Địa chỉ giao hàng','Address and country')}">
       <small>${t('Thông tin chỉ hiển thị trên bill và nội dung bạn chia sẻ.','Details only appear on the bill and in the message you share.')}</small>
     </details>
     <div class="ms-between ms-support">
       <a data-chat="zalo" href="${zalo}" target="_blank" rel="noopener">Zalo ↗</a>
       <a data-chat="whatsapp" href="${wa}" target="_blank" rel="noopener">WhatsApp ↗</a>
       ${btn('copy',t('Sao chép đơn','Copy order'),'ms-text')}</div>
     <small>${t('Chạm Zalo để sao chép đơn, sau đó dán vào chat và nhấn Gửi.','Tap WhatsApp to prepare your shipping request.')}</small>
    </div>
   </div>
   <div class="ms-foot">
    <div class="ms-sum" aria-live="polite"></div><div class="ms-warn" role="alert"></div>
    <div class="ms-actions">${mode==='cart'?'':btn('save',icon('bag')+t('Thêm vào giỏ','Add to cart'),'ms-alt')}
      ${btn('bill',icon('bill')+t('Tạo ảnh bill','Create bill'),'ms-main')}</div>
   </div></div>`;
  if(en){
    const original=$id('intlCountry');
    const field=original?original.cloneNode(true):document.createElement('input');
    field.id='msCountry';field.setAttribute('aria-label','Shipping destination');
    if(original)field.value=original.value;
    find('.ms-destination label').append(field);
    const extra=document.createElement('input');
    extra.maxLength=80;extra.placeholder='Enter country or territory';
    extra.hidden=field.value!=='OTHER';field.onchange=()=>{extra.hidden=field.value!=='OTHER'};
    find('.ms-destination').append(extra);
  }
  if(!en){
    const form=find('.ms-code');form.onsubmit=applyCoupon;
    form.querySelector('input').oninput=()=>{find('.ms-response').textContent='';refresh()};
    if(coupon)form.querySelector('input').value=coupon.code;
  }
  repaint();
  if(!sheet.open)sheet.showModal();
  find('.ms-scroll').scrollTop=0;
}
const find=sel=>sheet.querySelector(sel);
function repaint(){
  find('.ms-contents').innerHTML=mode==='cart'?cartRows():choices();
  refresh();
}
function refresh(){
  if(!find('.ms-contents'))return;
  if(coupon?.expiresAt&&coupon.expiresAt<=Date.now())coupon=null;
  const rows=items(),q=sum(rows), empty=mode==='cart'&&!Object.keys(values).length;
  const valid=validLines(rows,max);
  for(const link of sheet.querySelectorAll('[data-chat]'))link.setAttribute('aria-disabled',String(!valid||checking));
  find('.ms-foot').hidden=find('.ms-checkout').hidden=empty;
  const check=find('[data-all]');
  if(check){
    check.checked=rows.length===Object.keys(values).length;
    check.indeterminate=!!rows.length&&!check.checked;
  }
  for(const box of sheet.querySelectorAll('[data-step]')){
    const id=box.dataset.step, n=values[id]||0, field=box.querySelector('input');
    if(field!==document.activeElement)field.value=n;
    box.firstElementChild.disabled=n<=(multi&&focusItem?.id===id?0:1);
    box.lastElementChild.disabled=n>=max(id);
    box.closest('.ms-row')?.classList.toggle('ms-off',active().has(id));
  }
  for(const b of sheet.querySelectorAll('[data-line]'))b.textContent=money((values[b.dataset.line]||0)*unit(byId(b.dataset.line)));
  for(const b of sheet.querySelectorAll('.ms-models button')){
    const p=byId(b.dataset.item);
    const n=list.reduce((a,x)=>a+(design(x)===design(p)?values[x.id]||0:0),0);
    b.querySelector('i').textContent=n||'';
  }
  const warning=!rows.length?t('Chọn sản phẩm để tạo bill.','Select items to create a bill.'):!valid?t('Không đủ hàng. Kiểm tra lại số lượng.','Check quantities. Some items are unavailable.'):'';
  find('.ms-warn').textContent=warning;
  find('.ms-sum').innerHTML=`<div>${totalName} <span>(${q.count} ${t('món',q.count===1?'item':'items')})</span><small>${en?'Shipping excluded':q.count&&!q.shipping?'Đã miễn ship SPX':q.count?'Đã gồm 20.000đ phí ship SPX':''}</small></div><strong>${money(q.total)}</strong>`;
  const line=(k,v)=>`<div class="ms-between"><span>${k}</span><b>${v}</b></div>`;
  find('.ms-deals').innerHTML=incentives(rows,q);
  find('.ms-breakdown').innerHTML=line(t('Tiền hàng','Merchandise'),money(q.subtotal))+
    (en||!q.discount?'':line(rateName(q),'−'+money(q.discount)))+
    line(t('Phí ship SPX','Shipping'),en?'To be quoted':q.shipping?money(q.shipping):q.count?'Miễn phí':'—');
  if(!en){
    const value=find('.ms-code input').value.trim().toUpperCase();
    const reset=coupon&&coupon.code===value;
    const button=find('.ms-code button');
    button.textContent=checking?'Đang kiểm tra…':reset?'Bỏ mã':'Áp dụng';
    button.disabled=checking;
    if(reset)find('.ms-response').textContent=q.code?`Đã áp dụng mã giảm ${q.rate}%.`:`Đã giữ ưu đãi ${q.rate}% tốt hơn hoặc bằng mã. Không cộng dồn.`;
  }
  for(const b of sheet.querySelectorAll('[data-action="save"],[data-action="bill"],[data-action="copy"]'))b.disabled=!valid||checking;
}
function start(p,action){
  mode=action;multi=false;focusItem=p;
  if(mode==='cart'){
    values=readCart();
    for(const key of ignored)if(!values[key])ignored.delete(key);
    for(const key of Object.keys(values))if(!max(key))ignored.add(key);
  }else values=max(p.id)?{[p.id]:1}:{};
  mount();
}
function setQty(id,n,redraw=false){
  const minimum=multi&&focusItem?.id===id?0:1;
  if(n>max(id))notify(t('Đã đạt giới hạn số lượng khả dụng.','Maximum available quantity reached.'));
  const next=Math.min(max(id),Math.max(minimum,Math.floor(n)));
  if(next)values[id]=next;
  else if(mode!=='cart')delete values[id];
  if(mode==='cart')writeCart(values);
  if(redraw)repaint();else refresh();
}
function pick(p){
  const old=values[focusItem.id]||1;
  focusItem=p;
  if(!multi)values={};
  if(!values[p.id]&&max(p.id))values[p.id]=multi?1:Math.min(old,max(p.id));
  repaint();
}
function save(){
  const fields=[...sheet.querySelectorAll('.ms-details input')].map(x=>x.value);
  const expanded=find('.ms-details').open;
  const rows=items(), next=readCart();
  if(!validLines(rows,max))return refresh();
  for(const p of rows){
    next[p.id]=(next[p.id]||0)+p.qty;
    if(next[p.id]>max(p.id))return notify(short(p)+' · '+t('Vượt tồn kho khi cộng với giỏ.','Exceeds stock with cart.'));
  }
  for(const p of rows)ignored.delete(p.id);
  writeCart(next);eventTrack('add_cart');
  start(null,'cart');
  for(const [i,x] of [...sheet.querySelectorAll('.ms-details input')].entries())x.value=fields[i];
  find('.ms-details').open=expanded;
  notify(t('Đã thêm vào giỏ','Added to cart'));
}
async function applyCoupon(e){
  e.preventDefault();
  if(checking)return;
  const input=find('.ms-code input'), code=input.value.trim().toUpperCase(), reply=find('.ms-response');
  if(code===coupon?.code){coupon=null;input.value='';reply.textContent='';clearTimeout(timer);return refresh()}
  if(!/^[A-Z0-9_-]{3,32}$/.test(code)){reply.textContent='Nhập mã từ 3 đến 32 ký tự.';return input.focus()}
  checking=true;refresh();
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const r=await fetch(api+'/api/coupons',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code}),signal:controller.signal});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(!input.isConnected||input.value.trim().toUpperCase()!==code)return;
    if(!data.valid||data.code!==code||!Number.isInteger(data.percent)||data.percent<1||data.percent>100){
      reply.textContent='Mã không hợp lệ hoặc đã hết hạn.';return;
    }
    coupon=data;input.value=code;clearTimeout(timer);
    if(coupon.expiresAt)timer=setTimeout(expire,Math.min(2e9,Math.max(1,coupon.expiresAt-Date.now())));
  }catch{reply.textContent='Chưa kiểm tra được mã. Vui lòng thử lại.'}
  finally{clearTimeout(timeout);checking=false;refresh()}
}
function expire(){
  if(!coupon?.expiresAt)return;
  if(coupon.expiresAt>Date.now()){timer=setTimeout(expire,Math.min(2e9,coupon.expiresAt-Date.now()));return}
  coupon=null;refresh();if(sheet.open)notify('Mã đã hết hạn. Đã cập nhật tổng tiền.');
}


let lastSignature, lastId, billUrl, busy=false;
function order(){
  const rows=items(),q=sum(rows);
  if(!validLines(rows,max)||checking){refresh();return null}
  const input=find('[name="phone"]'), name=find('[name="name"]').value.trim(), address=find('[name="address"]').value.trim();
  const field=find('#msCountry');
  const destination=field?.value==='OTHER'?find('.ms-destination>input').value.trim():field?.value?(field.selectedOptions?.[0].textContent||field.value.trim()):'';
  const tel=input.value.replace(/[\s().-]/g,'');
  if(tel&&!(en?/^\+?\d{6,15}$/:/^(?:\+84|0)\d{9}$/).test(tel)){
    find('details').open=true;input.focus();notify(t('Kiểm tra lại số điện thoại.','Check the phone number.'));return null;
  }
  const now=Date.now(), signature=JSON.stringify([rows.map(p=>[p.id,p.qty]),q.total,q.code,name,tel,address,destination,Math.floor((now+25200000)/86400000)]);
  if(signature!==lastSignature){
    lastSignature=signature;
    const tag=Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>n.toString(16).padStart(2,'0')).join('');
    lastId=('MD-'+now.toString(36)+'-'+tag).toUpperCase();
  }
  const id=lastId;
  const data=orderData(rows,id,now);
  if(!en&&typeof OrderCore!=='undefined'&&!OrderCore.valid(data))return null;
  const message=[t('ĐƠN HÀNG MINI DECOR','MINI DECOR · ORDER REQUEST'),id,name,tel,address,
    ...rows.map(p=>`${p.id} · ${short(p)} × ${p.qty} = ${money(p.price*p.qty)}`),
    t('Tiền hàng ','Merchandise ')+money(q.subtotal),
    q.discount&&`${rateName(q)} −${money(q.discount)}`,
    en?(destination?'Please quote shipping to '+destination+'.':'Please quote international shipping.'):'SPX '+(q.shipping?money(q.shipping):'miễn phí'),
    totalName+' '+money(q.total),
    !en&&!q.code?'MDORDER:'+btoa(JSON.stringify(data)):''
  ].filter(Boolean).join('\n');
  return {rows,q,id,name,phone:tel,address:[address,destination].filter(Boolean).join(', '),message};
}
async function copyText(s,success,isOrder=false){
  try{
    await navigator.clipboard.writeText(s);
    if(isOrder)eventTrack('copy_order');
    notify(success);
  }catch{
    const host=preview.open?preview:sheet.open?sheet:null;
    if(!host)return window.prompt(t('Sao chép nội dung','Copy this text'),s);
    let area=host.querySelector('textarea');
    if(!area){area=document.createElement('textarea');area.readOnly=true;host.querySelector('.ms-scroll').prepend(area)}
    area.value=s;area.focus();area.select();
    notify(t('Nhấn giữ để sao chép.','Select and copy the text.'));
  }
}
const copyMessage=o=>o&&copyText(o.message,t('Đã sao chép đơn. Dán vào chat với shop nhé!','Order copied. Paste it into chat.'),true);
function copyImage(blob){
  return navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
    .then(()=>notify(t('Đã sao chép ảnh. Mở Zalo và dán vào chat.','Image copied. Paste it into chat.')))
    .catch(()=>notify(t('Trình duyệt không cho sao chép ảnh. Bạn có thể tải ảnh.','Copy unavailable. Download the image instead.')));
}
async function createBill(){
  if(busy)return;
  const o=order();if(!o)return;
  const {q,id,rows}=o, b=find('[data-action="bill"]'), original=b.innerHTML;
  busy=true;b.disabled=true;b.textContent=t('Đang tạo…','Creating…');
  try{
    const blob=await renderBill(rows,{...o,en,quote:{...q,label:rateName(q),format:money}});
    if(!sheet.open||!b.isConnected||order()?.id!==id)return;
    const filename='Mini-Decor-'+id+'.png', file=typeof File==='function'?new File([blob],filename,{type:'image/png'}):null;
    let canShare=false;
    try{canShare=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}))}catch{}
    const canCopy=typeof ClipboardItem!=='undefined'&&navigator.clipboard?.write&&(!ClipboardItem.supports||ClipboardItem.supports('image/png'));
    billUrl=URL.createObjectURL(blob);
    const primary=canShare?'share':canCopy?'image':'text';
    const button=(key,label)=>btn(key,(key==='share'?icon('share'):'')+label,key===primary?'ms-main':'');
    const tip=canShare?t('Chọn Zalo rồi chọn Mini Decor và nhấn Gửi.','Choose WhatsApp, then select Mini Decor and send.'):
      canCopy?t('Sao chép ảnh, mở Zalo rồi dán vào chat với shop.','Copy the image and paste it into WhatsApp.'):
      t('Sao chép đơn để dán vào Zalo hoặc tải ảnh bill.','Copy your order into WhatsApp or download the bill.');
    preview.innerHTML=`<div class="ms-panel">${head(t('Ảnh bill','Order image'))}
      <div class="ms-scroll"><img class="ms-bill-img" src="${billUrl}" alt="${esc(id)} · ${money(q.total)}"></div>
      <div class="ms-foot">
       <div class="ms-between"><b>${totalName}</b><strong>${money(q.total)}</strong></div>
       <small>${tip}</small>
       <div class="ms-share">
        ${canShare?button('share',t('Chia sẻ ảnh bill','Share bill')):''}
        ${canCopy?button('image',t('Sao chép ảnh','Copy image')):''}
        ${button('text',t('Sao chép đơn','Copy order'))}
        <a href="${billUrl}" download="${filename}">${t('Tải ảnh bill','Download bill')}</a>
        <a class="ms-chat" href="${en?wa:zalo}" data-via="${en?'whatsapp':'zalo'}" target="_blank" rel="noopener">${t('Mở Zalo','WhatsApp')} ↗</a>
        <a href="${en?zalo:wa}" data-via="${en?'zalo':'whatsapp'}" target="_blank" rel="noopener">${t('WhatsApp','Zalo')} ↗</a>
        ${btn('number',en?'+84 963 898 871':'0963 898 871','',named(t('Sao chép số shop','Copy shop number')))}
       </div>
      </div></div>`;
    preview.onclick=async e=>{
      const link=e.target.closest('a[data-via]');
      if(link){
        eventTrack(link.dataset.via);
        if(link.dataset.via==='whatsapp')link.href=wa+'?text='+encodeURIComponent(o.message);
        return;
      }
      switch(e.target.closest('button')?.dataset.action){
        case 'close':preview.close();break;
        case 'image':await copyImage(blob);break;
        case 'number':await copyText(en?'+84963898871':phone,t('Đã sao chép số shop','Shop number copied'));break;
        case 'text':await copyMessage(o);break;
        case 'share':
          try{await navigator.share({files:[file],title:'Mini Decor'})}
          catch(err){if(err.name!=='AbortError')notify(t('Chưa chia sẻ được. Hãy sao chép hoặc tải ảnh.','Unable to share. Copy or download the image.'))}
          break;
      }
    };
    preview.showModal();
  }catch{notify(t('Chưa tạo được ảnh. Vui lòng sao chép đơn hoặc thử lại.','Image unavailable. Copy your order or try again.'))}
  finally{busy=false;b.innerHTML=original;refresh()}
}
preview.addEventListener('close',()=>{
  const url=billUrl;
  preview.replaceChildren();preview.onclick=null;setTimeout(()=>URL.revokeObjectURL(url),60000);
});
sheet.oninput=e=>{
  const step=e.target.closest('[data-step]');
  if(!step)return;
  const field=e.target;
  field.value=field.value.replace(/\D/g,'').slice(0,4);
  if(field.value){
    setQty(step.dataset.step,Number(field.value));
    field.value=values[step.dataset.step]||0;
  }
};
sheet.addEventListener('focusout',e=>{
  const box=e.target.closest('[data-step]');
  if(box&&e.target.matches('input'))e.target.value=values[box.dataset.step]||0;
});
sheet.onchange=e=>{
  const f=e.target;
  if(f.hasAttribute('data-multi')){
    if(!f.checked&&items().length>1){
      f.checked=true;notify(t('Xóa các mẫu khác trước khi tắt chọn nhiều.','Remove other designs before switching to single mode.'));return;
    }
    multi=f.checked;
    if(!multi)focusItem=byId(items()[0]?.id)||focusItem;
    repaint();
  }else if(f.dataset.check){
    if(f.checked)ignored.delete(f.dataset.check);else ignored.add(f.dataset.check);refresh();
  }else if(f.hasAttribute('data-all')){
    ignored.clear();
    for(const id of Object.keys(values))if(!f.checked||!max(id))ignored.add(id);
    repaint();
  }
};
sheet.onclick=e=>{
  const b=e.target.closest('button');
  const channel=e.target.closest('[data-chat]');
  if(channel){
    const o=order();
    if(!o){e.preventDefault();return}
    eventTrack(channel.dataset.chat);
    if(channel.dataset.chat==='zalo')copyMessage(o);
    else channel.href=wa+'?text='+encodeURIComponent(o.message);
    return;
  }
  if(!b||b.disabled)return;
  const id=b.closest('[data-step]')?.dataset.step||b.closest('[data-item]')?.dataset.item;
  const p=byId(id);
  switch(b.dataset.action){
    case 'close':sheet.close();break;
    case 'zoom':enlarge(p);break;
    case 'pick':pick(p);break;
    case 'plus':case 'another':setQty(id,(values[id]||0)+1);break;
    case 'minus':setQty(id,values[id]-1);break;
    case 'remove':
      delete values[id];
      if(mode==='cart'){ignored.delete(id);writeCart(values)}
      repaint();break;
    case 'cart':start(null,'cart');break;
    case 'save':save();break;
    case 'bill':createBill();break;
    case 'copy':copyMessage(order());break;
  }
};


const buy=p=>start(p,'buy');
function add(p){
  if(family(p).length>1)return start(p,'add');
  const next=readCart();
  if((next[p.id]||0)>=max(p.id))return notify(t('Không thể thêm quá số lượng còn hàng.','Insufficient stock.'));
  next[p.id]=(next[p.id]||0)+1;ignored.delete(p.id);writeCart(next);eventTrack('add_cart');
  notify(t('Đã thêm vào giỏ','Added to cart'));
}
const showCart=()=>start(null,'cart');
function cardPrice(p){
  const prices=(p.productGroup?family(p):[p]).map(unit);
  const a=Math.min(...prices),b=Math.max(...prices);
  return (a===b?'':t('Từ ','From '))+money(a);
}
function decorate(actions,p){
  const price=actions.parentElement.querySelector('.v19-product .v19-price');
  if(price)price.textContent=cardPrice(p);
  const q=actions.querySelector('.v19-quick'),a=actions.querySelector('.v19-add');
  q.textContent=t('Mua ngay','Buy now');q.disabled=family(p).every(x=>!max(x.id));
  a.innerHTML=icon('bag');
  a.title=t('Thêm vào giỏ','Add to cart');a.setAttribute('aria-label',a.title+' · '+short(p));
  a.disabled=family(p).every(x=>!max(x.id));
  q.onclick=()=>buy(p);a.onclick=()=>add(p);
}
let dock,offer;
function updateDock(){
  if(!dock)return;
  const p=current();
  dock.querySelector('b').textContent=money(unit(p));
  dock.querySelector('i').textContent=Object.values(readCart()).reduce((a,b)=>a+b,0)||'';
  dock.querySelector('[data-action="buy"]').disabled=family(p).every(x=>!max(x.id));
  dock.querySelector('[data-action="add"]').disabled=dock.querySelector('[data-action="buy"]').disabled;
  const q=quote([{qty:1,price:unit(p)}],null,en);
  if(en){
    const price=document.querySelector('.layout .price');
    if(price)price.textContent=money(unit(p))+' estimated';
  }
  offer.querySelector('span').textContent=en?'Shipping quoted separately':`1 món · ${q.shipping?'Gồm phí ship':'Miễn ship'} · ${money(q.total)}`;
}
function productTools(){
  body.classList.add('ms-product');
  dock=document.createElement('div');dock.className='ms ms-dock';
  dock.innerHTML=`<div>
    <a href="${en?wa:zalo}" target="_blank" rel="noopener">${icon('chat')}${t('Zalo','Chat')}</a>
    ${btn('cart',icon('bag')+`<i></i>`+t('Giỏ','Cart'))}
    ${btn('add',icon('bag')+t('Thêm vào giỏ','Add to cart'),'ms-alt')}
    ${btn('buy',t('Mua ngay','Buy now')+'<b></b>','ms-main')}
  </div>`;
  body.append(dock);
  offer=document.createElement('div');offer.className='ms ms-inline';
  offer.innerHTML=`<div><strong>${t('Miễn ship trên 50.000đ · Từ 3 món giảm 10%','International delivery')}</strong><span></span></div>${btn('share',icon('share'),'ms-icon',named(t('Chia sẻ sản phẩm','Share product')))}`;
  document.querySelector(en?'.layout .price':'.detail-layout .price-large')?.after(offer);
  offer.querySelector('button').onclick=async()=>{
    const p=current(),url=new URL(p.url,location.origin).href;
    if(navigator.share)try{await navigator.share({title:p.name,url});return}catch(err){if(err.name==='AbortError')return}
    await copyText(url,t('Đã sao chép liên kết sản phẩm','Product link copied'));
  };
  dock.onclick=e=>{
    if(e.target.closest('a'))eventTrack(en?'whatsapp':'zalo');
    const a=e.target.closest('button')?.dataset.action;
    if(a==='cart')showCart();
    if(a==='add')start(current(),'add');
    if(a==='buy')buy(current());
  };
  window.addEventListener('mini:variant',updateDock);
  const count=$id(en?'cartCount':'count');
  if(count)new MutationObserver(updateDock).observe(count,{childList:true,subtree:true,characterData:true});
  updateDock();
}
function searchTools(){
  const field=$id('search');if(!field)return;
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(Speech){
    const mic=document.createElement('button');mic.type='button';mic.className='ms-mic';mic.innerHTML=icon('mic');
    mic.title=t('Tìm bằng giọng nói','Voice search');mic.setAttribute('aria-label',mic.title);
    field.after(mic);
    mic.onclick=()=>{
      const r=new Speech();r.lang=en?'en-US':'vi-VN';
      r.onresult=e=>{field.value=e.results[0][0].transcript.trim().replace(/[.!?]$/,'');field.dispatchEvent(new Event('input',{bubbles:true}))};
      r.onend=()=>{mic.disabled=false};
      r.onerror=()=>notify(t('Không nghe được. Hãy nhập từ khóa.','Microphone unavailable. Try typing.'));
      try{r.start();mic.disabled=true;notify(t('Đang nghe…','Listening…'))}catch{mic.disabled=false}
    };
  }
  const hits=document.createElement('div');hits.className='ms ms-hits';hits.hidden=true;
  const anchor=field.closest('.v13-search-sticky,.sticky')||field.parentNode;
  anchor.after(hits);
  const norm=s=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  function match(){
    const key=norm(field.value), matches=key.length<2?[]:list.filter(p=>{
      const hay=norm(p.id+' '+short(p)+' '+p.name);
      return p.productGroup&&key.split(' ').every(x=>hay.includes(x));
    });
    hits.hidden=!matches.length||matches.length>12;
    hits.innerHTML=hits.hidden?'':matches.map(p=>btn('pick',picture(p)+`<span>${esc(short(p))}<b>${money(unit(p))}</b></span>`,'',`data-item="${p.id}"`)).join('');
  }
  field.addEventListener('input',match);
  hits.onclick=e=>{const p=byId(e.target.closest('button')?.dataset.item);if(p)buy(p)};
}
function syncLocal(){
  try{
    const saved=JSON.parse(localStorage.getItem('minidecor-cart')||'{}');
    const next={};
    for(const p of list)if(Number.isInteger(saved[p.id])&&saved[p.id]>0&&saved[p.id]<=1000)next[p.id]=saved[p.id];
    const old=readCart();
    if(!list.some(p=>old[p.id]!==next[p.id]))return;
    writeCart(next);
    if(sheet.open&&mode==='cart'){values=next;repaint()}
  }catch{}
}
function connect(){
  body.classList.add('ms-store');
  window.MiniShop={buy,add,cart:showCart,decorate};
  for(const a of document.querySelectorAll('.v19-card-actions[data-sku]'))decorate(a,byId(a.dataset.sku));
  if(!en&&typeof openCart==='function')window.openCart=showCart;
  document.addEventListener('click',e=>{
    const b=e.target.closest('#cartTop,#cartBottom,#add,#addProduct,#buyNow,#v6Cart,#v6Buy,#quickFromCart,button[onclick="openCart()"]');
    if(!b||b.disabled)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(current()&&['buyNow','v6Buy'].includes(b.id))return buy(current());
    if(current()&&['addProduct','add','v6Cart'].includes(b.id))return start(current(),'add');
    showCart();
  },true);
  if(page)productTools();else searchTools();
  installPhotoSharing();
  window.addEventListener('storage',e=>{if(e.key==='minidecor-cart')syncLocal()});
  window.addEventListener('pageshow',e=>{if(e.persisted)syncLocal()});
  const data=window.miniStockRequest||fetch(api+'/v7/stock',{cache:'no-store'}).then(r=>r.json());
  data.then(d=>{
    if(!Array.isArray(d.products))return;
    window.miniStockById=new Map(d.products.map(p=>[p.id,p]));
    if(sheet.open){
      if(mode==='cart')for(const k of Object.keys(values))if(!max(k))ignored.add(k);
      repaint();
    }
    updateDock();
    for(const a of document.querySelectorAll('.v19-card-actions[data-sku]'))decorate(a,byId(a.dataset.sku));
  }).catch(()=>{});
}
if(list.length&&(en?window.MiniDecorCart:typeof cart==='object'&&typeof renderCart==='function'))connect();


// Share catalog photos only. No customer or order details are added to these cards.
function installPhotoSharing(){
  const saved=()=>{
    try{
      const v=JSON.parse(localStorage.getItem('minidecor-favorites')||'[]');
      return Array.isArray(v)?v.map(byId).filter(Boolean):[];
    }catch{return []}
  };
  const picker=makeDialog('ms-photos'), gallery=makeDialog('ms-photos');
  let cards=[],pictures=[];
  const cleanup=()=>{for(const x of pictures)URL.revokeObjectURL(x.src);pictures=[];gallery.replaceChildren()};
  gallery.addEventListener('close',cleanup);
  function choosePhotos(first){
    const selected=saved();
    if(first&&!selected.includes(first))selected.unshift(first);
    cards=[...selected,...list.filter(p=>!selected.includes(p))];
    picker.innerHTML=`<div class="ms-panel">${head(t('Chia sẻ ảnh sản phẩm','Share product photos'))}
      <div class="ms-scroll">${cards.map(p=>`<label><input type="checkbox" value="${p.id}" ${first?p===first?'checked':'':selected.includes(p)?'checked':''}>${picture(p)}<span>${esc(short(p))}<small>${p.id} · ${money(unit(p))}</small></span></label>`).join('')}</div>
      <div class="ms-foot">${btn('preview','','ms-main')}</div></div>`;
    const create=picker.querySelector('[data-action="preview"]');
    const selection=()=>Array.from(picker.querySelectorAll('input:checked'),x=>byId(x.value));
    const update=()=>{const n=selection().length;create.disabled=!n;create.textContent=t('Xem trước','Preview')+' ('+n+')'};
    picker.onchange=update;update();
    picker.onclick=async e=>{
      const action=e.target.closest('button')?.dataset.action;
      if(action==='close')picker.close();
      if(action!=='preview'||create.disabled)return;
      const chosen=selection();
      create.disabled=true;
      try{
        cleanup();
        for(const p of chosen){
          create.textContent=t('Đang tạo ảnh ','Preparing ')+(pictures.length+1)+' / '+chosen.length;
          const blob=await photoCard(p);
          if(!picker.open||!create.isConnected){cleanup();return}
          pictures.push({p,blob,src:URL.createObjectURL(blob)});
        }
        showPhotos();
      }catch{
        cleanup();create.textContent=t('Thử tải ảnh lại','Try again');
      }finally{if(create.textContent.includes('/'))update();else create.disabled=false}
    };
    picker.showModal();
  }
  function showPhotos(){
    const files=typeof File==='function'?pictures.map(({p,blob})=>new File([blob],'Mini-Decor-'+p.id+'.jpg',{type:'image/jpeg'})):[];
    let native=false;
    try{native=files.length>0&&navigator.share&&navigator.canShare?.({files})}catch{}
    gallery.innerHTML=`<div class="ms-panel">${head(t('Ảnh sản phẩm','Product photos'))}
      <div class="ms-scroll">${pictures.map(({p,src})=>`<img src="${src}" alt="${esc(short(p))}"><a class="ms-save" href="${src}" download="Mini-Decor-${p.id}.jpg">${t('Tải ảnh','Download')} ${p.id} ↓</a>`).join('')}</div>
      <div class="ms-foot">${btn('forward',icon('share')+(native?t('Chia sẻ ảnh','Share photos'):t('Sao chép liên kết sản phẩm','Copy product links')),'ms-main')}</div></div>`;
    gallery.onclick=async e=>{
      const b=e.target.closest('button');
      if(b?.dataset.action==='close')gallery.close();
      if(b?.dataset.action!=='forward')return;
      if(native)try{await navigator.share({files,title:'Mini Decor'});return}catch(err){if(err.name==='AbortError')return}
      const links=pictures.map(({p})=>new URL(p.url,location.origin).href).join('\n');
      try{await navigator.clipboard.writeText(links);b.textContent=t('Đã sao chép liên kết','Links copied')}catch{
        const field=document.createElement('textarea');field.readOnly=true;field.value=links;
        gallery.querySelector('.ms-foot').prepend(field);field.select();
      }
    };
    gallery.showModal();
  }
  if(page){
    const share=document.createElement('button');share.type='button';share.className='ms-photo-trigger';
    share.textContent=t('Chia sẻ ảnh mẫu','Share product photos');share.onclick=()=>choosePhotos(current());
    offer.after(share);
    return;
  }
  const grid=$id(en?'enGrid':'products');
  if(!grid)return;
  const bar=document.createElement('div');bar.className='ms ms-saved';bar.hidden=true;grid.before(bar);
  const refreshSaved=()=>{
    const favs=saved(), tab=document.querySelector('.v20-nav [aria-current="page"]');
    const view=tab?.textContent.trim()===t('Yêu thích','Saved');
    bar.hidden=!view||!favs.length;if(bar.hidden)return;
    bar.innerHTML=`${btn('photo',icon('share')+t('Gửi ảnh yêu thích','Share saved photos'),'ms-alt')}<div class="ms-hits">${
      favs.map(p=>btn('buy',picture(p)+`<span>${esc(short(p))}<b>${money(unit(p))}</b></span>`,'',`data-item="${p.id}"`)).join('')}</div>`;
  };
  bar.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.action==='photo')choosePhotos();
    else if(b?.dataset.item)buy(byId(b.dataset.item));
  };
  const observer=new MutationObserver(refreshSaved);
  observer.observe(grid,{childList:true});
  observer.observe(body,{attributes:true,subtree:true,attributeFilter:['aria-current']});
  document.addEventListener('click',e=>{if(e.target.closest('.v19-fav'))refreshSaved()});
  refreshSaved();
}
async function photoCard(p){
  const c=document.createElement('canvas');c.width=960;c.height=1160;
  const ctx=c.getContext('2d'), im=new Image();im.src=p.image;await im.decode();
  ctx.fillStyle='#fffaf2';ctx.fillRect(0,0,c.width,c.height);
  const scale=Math.min(960/im.width,960/im.height);
  ctx.drawImage(im,(960-im.width*scale)/2,(960-im.height*scale)/2,im.width*scale,im.height*scale);
  ctx.fillStyle='#304a35';ctx.fillRect(0,960,960,200);
  ctx.fillStyle='white';ctx.font='bold 35px system-ui';ctx.fillText(short(p),32,1016,695);
  ctx.fillStyle='#ffcfab';ctx.font='bold 36px system-ui';ctx.fillText(p.id+'   ·   '+money(unit(p)),32,1073);
  ctx.fillStyle='white';ctx.font='27px system-ui';ctx.fillText('Mini Decor   ·   +84 963 898 871',32,1128);
  if(typeof qrMatrix==='function'){
    try{
      const matrix=qrMatrix(new URL(p.url,location.origin).href);
      const k=Math.floor(182/(matrix.length+8)),n=(matrix.length+8)*k;
      const left=938-n,y=960+Math.floor((200-n)/2);
      ctx.fillRect(left,y,n,n);ctx.fillStyle='#101d15';
      matrix.forEach((row,i)=>row.forEach((cell,j)=>{if(cell)ctx.fillRect(left+(4+j)*k,y+(4+i)*k,k,k)}));
    }catch{}
  }
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('No image')),'image/jpeg',.93));
}

