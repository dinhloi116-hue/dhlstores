(function checkout(){
 const $=id=>document.getElementById(id),current=PRODUCTS.find(p=>p.url.replace(/\/$/,'')===location.pathname.replace(/\/$/,''));let snapshot=null,confirmedBill=null;const billItems=()=>snapshot.map(i=>{const p=PRODUCTS.find(p=>p.id===i.sku);return {...p,qty:i.qty,price:i.price}});
 const dlg=document.createElement('dialog');dlg.className='checkout-dialog';dlg.innerHTML='<form id="quickForm"><div class="line"><h2>Đặt hàng nhanh</h2><button type="button" class="pill" id="quickClose">Đóng</button></div><div id="quickItems" style="display:grid;gap:8px;margin:10px 0"></div><p id="quickSummary" class="note"></p><label for="quickName">Họ và tên</label><input id="quickName" required maxlength="100" autocomplete="name"><label for="quickPhone">Số điện thoại</label><input id="quickPhone" required type="tel" maxlength="20" autocomplete="tel" inputmode="tel"><p class="muted">Shop sẽ xác nhận đơn và hỏi địa chỉ giao hàng qua Zalo hoặc WhatsApp.</p><button class="primary" type="submit" style="width:100%">Tạo đơn &amp; sao chép</button><p id="quickStatus" class="muted" role="status"></p><div class="quick-contact-actions"><button type="button" class="pill" id="quickBillDraft">Xem ảnh bill tạm tính</button><button type="button" class="primary" id="quickBill" hidden>Xuất ảnh bill đơn hàng</button><button type="button" class="pill" id="quickShareBill" hidden>Chia sẻ ảnh bill</button></div><p id="quickBillStatus" role="status" class="muted"></p><textarea id="quickMessage" readonly rows="7" hidden aria-label="Nội dung đơn hàng"></textarea><div class="quick-contact-actions"><a id="quickZalo" class="primary zalo" href="https://zalo.me/0963898871" target="_blank" rel="noopener noreferrer" hidden>Mở Zalo · Dán đơn</a><a id="quickWa" class="primary wa" href="https://wa.me/84963898871" target="_blank" rel="noopener noreferrer" hidden>Mở WhatsApp · Gửi đơn</a></div></form>';document.body.append(dlg);
 function projected(){const r=rows().map(p=>({sku:p.id,qty:p.qty,price:p.price}));if(current&&!r.some(x=>x.sku===current.id))r.push({sku:current.id,qty:1,price:current.price});return OrderCore.calc(r)}
 function update(){const t=totals(),p=projected();$('bottomTotal').textContent=money(p.total);$('v6Promo').textContent=p.count>=3?'Giảm 10% + freeship':p.count===2?'Freeship':p.count===1?'Gồm ship SPX 20K':'Chọn sản phẩm';$('v6CartCount').textContent=t.count?'('+t.count+')':''}
 const oldRender=renderCart;renderCart=function(){oldRender();update();decorateCart();};
 function openQuick(addCurrent=false){const unavailable=rows().some(p=>window.miniStockById?.get(p.id)?.status==='out_of_stock');if(unavailable){alert('Giỏ có sản phẩm đã hết hàng. Hãy bỏ mẫu hết hàng trước khi đặt.');openCart();return}if(addCurrent&&current&&!cart[current.id]){change(current.id,1);track('add_cart')}if(!totals().count){document.getElementById('catalog')?.scrollIntoView({behavior:'smooth'});return}closeCart();snapshot=rows().map(p=>({sku:p.id,qty:p.qty,price:p.price}));const t=OrderCore.calc(snapshot);confirmedBill=null;$('quickBill').hidden=true;$('quickShareBill').hidden=true;$('quickBillStatus').textContent='';$('quickItems').replaceChildren();for(const p of billItems()){const line=document.createElement('div');line.style.cssText='display:flex;align-items:center;gap:10px;border-bottom:1px solid #ddd;padding:7px 0';const im=document.createElement('img');im.src=p.image;im.alt=p.name;im.style.cssText='width:64px;height:64px;object-fit:contain;border-radius:8px';const d=document.createElement('div');d.textContent=p.name+' · '+p.qty+' × '+money(p.price)+' = '+money(p.qty*p.price);line.append(im,d);$('quickItems').append(line)}$('quickSummary').textContent=t.count+' SP · Tiền hàng '+money(t.subtotal)+' · Giảm '+money(t.discount)+' · Ship '+money(t.shipping)+' · Tổng '+money(t.total);$('quickStatus').textContent='';$('quickMessage').hidden=true;$('quickZalo').hidden=true;$('quickWa').hidden=true;$('quickWa').href='https://wa.me/84963898871';if(!dlg.open)dlg.showModal()}
 $('quickClose').onclick=()=>dlg.close();$('v6Buy').onclick=()=>openQuick(true);$('v6Cart').onclick=()=>{if(current){change(current.id,1);track('add_cart');if($('addedFeedback'))$('addedFeedback').textContent='Đã thêm vào giỏ.';openCart()}else if(totals().count)openCart();else $('catalog')?.scrollIntoView({behavior:'smooth'})};$('v6Zalo').onclick=()=>{track('zalo');window.open('https://zalo.me/0963898871','_blank','noopener')};$('orderZalo').onclick=$('quickFromCart').onclick=()=>openQuick(false);if($('orderWa'))$('orderWa').onclick=()=>openQuick(false);
 if(current&&$('buyNow'))$('buyNow').onclick=()=>openQuick(true);
 let lastKey='',lastId='';$('quickForm').onsubmit=async e=>{e.preventDefault();const name=$('quickName').value.trim().replace(/\s+/g,' '),phone=$('quickPhone').value.trim().replace(/[\s().-]/g,'');if(!name||!/^(?:\+84|0)[0-9]{9}$/.test(phone)){$('quickStatus').textContent='Kiểm tra họ tên và số điện thoại Việt Nam.';return}const signature=JSON.stringify([snapshot,name,phone]);if(signature!==lastKey){lastKey=signature;lastId='MD-'+Date.now().toString(36).toUpperCase()+'-'+crypto.randomUUID().slice(0,8).toUpperCase()}const o={id:lastId,date:new Date(Date.now()+7*3600000).toISOString().slice(0,10),items:snapshot};if(!OrderCore.valid(o)){$('quickStatus').textContent='Giỏ hàng không hợp lệ.';return}if(snapshot.some(i=>window.miniStockById?.get(i.sku)?.status==='out_of_stock')){$('quickStatus').textContent='Có mẫu hết hàng. Quay lại giỏ để kiểm tra.';return}confirmedBill={id:o.id,name,phone};$('quickBill').hidden=false;$('quickShareBill').hidden=false;const t=OrderCore.calc(snapshot),token=btoa(JSON.stringify(o)),message=['ĐƠN HÀNG MINI DECOR','Mã đơn: '+o.id,'Tên: '+name,'SĐT: '+phone,...snapshot.map(i=>i.sku+' | '+(PRODUCTS.find(p=>p.id===i.sku)?.name||'')+' × '+i.qty+' : '+money(i.price*i.qty)),'Tiền hàng: '+money(t.subtotal),'Giảm giá: '+money(t.discount),'SPX: '+money(t.shipping),'Tổng: '+money(t.total),'MDORDER:'+token].join('\n');$('quickMessage').value=message;$('quickMessage').hidden=false;$('quickZalo').hidden=false;$('quickWa').href='https://wa.me/84963898871?text='+encodeURIComponent(message);$('quickWa').hidden=false;try{await navigator.clipboard.writeText(message);$('quickStatus').textContent='Đã sao chép. Chọn Zalo để dán đơn hoặc WhatsApp để mở đơn đã điền sẵn, sau đó bấm gửi.'}catch{ $('quickMessage').select();$('quickStatus').textContent='Sao chép nội dung đơn để dán vào Zalo, hoặc mở WhatsApp với nội dung đã điền sẵn.'}};
 $('quickShareBill').onclick=()=>confirmedBill&&previewBill(billItems(),confirmedBill);for(const id of ['quickName','quickPhone'])$(id).addEventListener('input',()=>{confirmedBill=null;$('quickBill').hidden=true;$('quickShareBill').hidden=true;$('quickMessage').hidden=true;$('quickZalo').hidden=true;$('quickWa').hidden=true;});const cartExport=document.createElement('button');cartExport.type='button';cartExport.className='pill';cartExport.textContent='Xuất ảnh bill';$('quickFromCart').after(cartExport);const cartStatus=document.createElement('p');cartStatus.className='muted';cartStatus.setAttribute('role','status');cartExport.after(cartStatus);cartExport.onclick=()=>{if(!rows().length){cartStatus.textContent='Giỏ hàng đang trống.';return}previewBill(rows())};

 // Compact visual cart layout. Keep existing IDs and event handlers.
 const css=document.createElement('style');css.textContent=`
 #drawer .panel{width:min(480px,100%);padding:16px 14px 24px;background:#fffdf8;--md-card:#fff;--md-line:#e8e1d4;--md-sub:#716b60;--md-accent:#b65c33;--md-total:#303c2e;--md-total-ink:#fff;overscroll-behavior:contain}
 #drawer .panel .md-cart-head{position:sticky;top:-16px;z-index:3;background:#fffdf8;padding:12px 0;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--md-line)}
 .md-cart-head h2{margin:0;font-size:23px}.md-cart-count{display:block;font-size:12px;font-weight:500;color:var(--md-sub);margin-top:3px}
 #drawer #cartItems{display:grid;gap:8px;margin:12px 0}
 #drawer #cartItems .md-cart-item{display:grid;grid-template-columns:68px minmax(0,1fr) auto;align-items:center;gap:10px;padding:9px;background:var(--md-card);border:1px solid var(--md-line);border-radius:14px;min-width:0}
 .md-cart-img{width:68px;height:68px;aspect-ratio:1;object-fit:cover;border-radius:9px;background:#eee;display:block}
 .md-cart-text{min-width:0;display:grid;gap:3px}.md-cart-text strong{font-size:14px;line-height:1.25;overflow-wrap:anywhere}.md-cart-text small{font-size:11px;color:var(--md-sub)}.md-cart-unit{font-size:13px;color:var(--md-sub);font-weight:600}
 .md-cart-side{display:grid;justify-items:end;gap:7px}.md-cart-amount{font-size:15px;font-weight:850;white-space:nowrap;color:var(--md-accent)}
 #drawer .md-cart-item .qty{gap:4px}.md-cart-item .qty button{height:32px;width:32px;border-radius:9px;font-size:18px}.md-cart-item .qty span{min-width:16px;text-align:center;font-weight:750}
 #drawer #promo{font-size:13px;font-weight:650;margin:8px 0;padding:10px 12px;border-radius:10px;background:#e6f4e4;color:#285d37}
 .md-cart-summary{background:var(--md-card);border:1px solid var(--md-line);border-radius:14px;margin:12px 0 10px;padding:4px 12px 10px}.md-cart-summary .line{padding:9px 0;border:0;font-size:14px}.md-cart-summary .line:not(.total){border-bottom:1px solid var(--md-line)}.md-cart-summary #discount{color:#21834b}.md-cart-summary #shipping{color:#21834b}
 #drawer .md-cart-summary .total{background:var(--md-total);color:var(--md-total-ink);padding:13px 12px;margin:8px -5px 0;border-radius:10px;align-items:center;font-size:14px;font-weight:700}.md-cart-summary #total{font-size:clamp(22px,6vw,30px);font-weight:900;white-space:nowrap}
 .md-cart-actions{display:grid;gap:8px;margin-top:10px}.md-cart-actions button{min-height:46px;margin:0!important;width:100%;font-size:14px}.md-cart-actions #quickFromCart{font-size:16px;min-height:52px}.md-cart-actions .md-cart-hint{font-size:12px;line-height:1.4;color:var(--md-sub);margin:0;text-align:center}
 .md-cart-more{margin:7px 0;font-size:13px;color:var(--md-sub)}.md-cart-more summary{cursor:pointer;padding:9px 0;text-align:center}.md-cart-more .contact-links{margin:8px 0}.md-cart-more .contact-links button{min-height:44px}
 #drawer .md-cart-suggest{margin:8px 0;border:1px solid var(--md-line);border-radius:10px}.md-cart-suggest>summary{font-weight:650;font-size:13px;padding:9px;cursor:pointer}.md-cart-suggest #suggestions{margin:0}
 .md-bill-preview{width:min(510px,96vw);max-height:92dvh;overflow:auto;background:#fffdf8;color:#303c2e;border:0;border-radius:18px;padding:14px;box-sizing:border-box}.md-bill-preview::backdrop{background:#0009}.md-bill-preview header{display:flex;align-items:center;justify-content:space-between;background:transparent;color:inherit;padding:0 0 10px;text-align:left}.md-bill-preview header h2{margin:0;font-size:19px}.md-bill-preview img{width:100%;height:auto;display:block;border:1px solid #ddd;border-radius:9px;background:white}.md-bill-preview .md-bill-controls{position:sticky;bottom:0;background:#fffdf8;padding:10px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:8px}.md-bill-preview .md-bill-controls button{min-height:48px}
 html[data-theme=dark] #drawer .panel{--md-card:#29342b;--md-line:#48584a;--md-sub:#bac7b8;--md-accent:#ffd09b;--md-total:#d7e8cb;--md-total-ink:#17271b}html[data-theme=dark] #drawer .md-cart-head{background:#222b24}html[data-theme=dark] #drawer #promo{background:#344d39!important;color:#e3f5dc!important}html[data-theme=dark] .md-cart-summary #discount,html[data-theme=dark] .md-cart-summary #shipping{color:#a3e6b0}
 @media(max-width:365px){#drawer .panel{padding:12px 9px 20px}#drawer #cartItems .md-cart-item{grid-template-columns:52px minmax(0,1fr) auto;gap:6px;padding:7px}.md-cart-img{width:52px;height:52px}.md-cart-text strong{font-size:12px}.md-cart-amount{font-size:13px}.md-cart-item .qty button{width:28px;height:30px}}
 `;document.head.append(css);
 const panel=$('drawer').querySelector('.panel'),head=panel.firstElementChild;head.classList.add('md-cart-head');const sub=document.createElement('small');sub.className='md-cart-count';head.querySelector('h2').append(sub);
 const summary=document.createElement('section');summary.className='md-cart-summary';$('subtotal').parentElement.before(summary);for(const id of ['subtotal','discount','shipping','total'])summary.append($(id).parentElement);
 const actions=document.createElement('div');actions.className='md-cart-actions';$('quickFromCart').before(actions);actions.append(cartExport,$('quickFromCart'),cartStatus);$('quickFromCart').textContent='Tạo đơn hàng';cartExport.textContent='Xem & xuất ảnh bill';const hint=document.createElement('p');hint.className='md-cart-hint';hint.textContent='Tạo đơn rồi gửi cho shop qua Zalo hoặc WhatsApp.';actions.append(hint);cartStatus.className='md-cart-hint';
 const more=document.createElement('details');more.className='md-cart-more';const ms=document.createElement('summary');ms.textContent='Tuỳ chọn khác';more.append(ms);actions.after(more);more.append($('order'),$('orderZalo').parentElement,$('feedback'));
 const suggestions=$('suggestions'),sd=document.createElement('details');sd.className='md-cart-suggest';const ss=document.createElement('summary');ss.textContent='Gợi ý mua thêm để nhận ưu đãi';sd.append(ss);suggestions.before(sd);sd.append(suggestions);
 function decorateCart(){const r=rows(),t=totals();if(typeof sub!=='undefined')sub.textContent=t.count+' sản phẩm · '+r.length+' mẫu';for(const [i,l] of [...$('cartItems').querySelectorAll('.line')].entries()){const p=r[i];if(!p)continue;const q=l.querySelector('.qty');if(!q)continue;const left=l.firstElementChild;left.className='md-cart-text';const full=p.name;left.querySelector('strong').textContent=full.replace(/^Nam châm tủ lạnh\s*3D\s*[–-]?\s*/i,'');left.querySelector('strong').title=full;const unit=left.querySelector('.muted');unit.className='md-cart-unit';unit.textContent=money(p.price)+' / cái';const sku=document.createElement('small');sku.textContent=p.id;left.prepend(sku);const im=document.createElement('img');im.className='md-cart-img';im.src=p.image;im.alt=full;const side=document.createElement('div');side.className='md-cart-side';const amount=document.createElement('b');amount.className='md-cart-amount';amount.textContent=money(p.price*p.qty);side.append(amount,q);l.className='md-cart-item';l.replaceChildren(im,left,side)}if(typeof sd!=='undefined'){sd.hidden=suggestions.hidden;sd.open=false}if(typeof cartExport!=='undefined'){cartExport.disabled=!t.count;cartStatus.textContent='';$('quickFromCart').disabled=!t.count}}
 async function previewBill(items,opts={}){
  const dialog=document.createElement('dialog');
  dialog.className='md-bill-preview';
  dialog.innerHTML='<header><h2>Xem trước ảnh bill</h2><button class="pill" type="button">Đóng</button></header><p role="status">Đang tạo ảnh…</p><img alt="Ảnh bill đơn hàng" hidden><div class="md-bill-controls"><button class="primary" type="button" disabled>Chia sẻ ảnh</button><button class="pill" type="button" disabled>Tải ảnh PNG</button></div><section hidden aria-label="Gửi ảnh qua tin nhắn"><p>Tải ảnh PNG hoặc nhấn giữ ảnh để lưu. Sau đó mở chat và đính kèm ảnh bill.</p><div class="quick-contact-actions"><a class="primary zalo" href="https://zalo.me/0963898871" target="_blank" rel="noopener noreferrer">Mở Zalo</a><a class="primary wa" href="https://wa.me/84963898871" target="_blank" rel="noopener noreferrer">Mở WhatsApp</a></div></section>';
  document.body.append(dialog);
  const [close,share,download]=dialog.querySelectorAll('button');
  const img=dialog.querySelector('img'),status=dialog.querySelector('[role=status]'),fallback=dialog.querySelector('section');
  let url;
  dialog.addEventListener('close',()=>{if(url)URL.revokeObjectURL(url);dialog.remove()},{once:true});
  close.onclick=()=>dialog.close();
  dialog.showModal();
  try{
   const {renderBill}=await import('/bill.js');
   const blob=await renderBill(items,opts);
   if(!dialog.open)return;
   const filename='Mini-Decor-Bill-'+(opts.id||Date.now())+'.png';
   url=URL.createObjectURL(blob);
   img.src=url;
   img.hidden=false;
   status.textContent='Kiểm tra số lượng và tổng tiền trước khi gửi shop.';
   share.disabled=download.disabled=false;
   const showChatOptions=message=>{
    status.textContent=message;
    fallback.hidden=false;
    fallback.scrollIntoView({block:'nearest'});
   };
   download.onclick=()=>{
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    dialog.append(link);
    link.click();
    link.remove();
    showChatOptions('Đã yêu cầu tải ảnh PNG.');
   };
   share.onclick=async()=>{
    try{
     const file=new File([blob],filename,{type:'image/png'});
     const data={files:[file]};
     if(typeof navigator.share==='function'&&navigator.canShare?.(data)){
      await navigator.share(data);
      return;
     }
    }catch(error){
     if(error.name==='AbortError')return;
    }
    if(dialog.open)showChatOptions('Trình duyệt này không chia sẻ trực tiếp được tệp ảnh.');
   };
  }catch{status.textContent='Không tạo được ảnh. Vui lòng thử lại.'}
 }
 $('quickBillDraft').onclick=()=>previewBill(billItems());$('quickBill').onclick=()=>confirmedBill&&previewBill(billItems(),confirmedBill);decorateCart();
 $('quickZalo').onclick=()=>track('zalo');$('quickWa').onclick=()=>track('whatsapp');update();
})();
