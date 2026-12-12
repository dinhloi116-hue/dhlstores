(()=>{
 const en=document.documentElement.lang==='en',list=en?EN_PRODUCTS:PRODUCTS,group=document.querySelector('.gx-variant-picker')?.dataset.productGroup||'GX-MOUSEPAD-V1',variants=list.filter(p=>p.productGroup===group);
 const picker=document.querySelector('.gx-variant-picker');if(!picker||!variants.length)return;
 const byPath=path=>variants.find(p=>p.url.replace(/\/$/,'')===path.replace(/\/$/,''));
 let selected=byPath(location.pathname);if(!selected)return;
 const tiles=[...picker.querySelectorAll('.gx-model-grid>a')],sizes=[...picker.querySelectorAll('.actions>a')],code=p=>p.shortName.slice(0,4),find=(design,size)=>variants.find(p=>code(p)===design&&p.variantSize===size);
 const money=p=>p.price.toLocaleString(en?'en-US':'vi-VN')+(en?' VND':'đ');
 const price=document.querySelector(en?'.price':'.price-large'),detail=document.querySelector(en?'article .card':'article .detail-card'),description=picker.nextElementSibling;
 function paint(p,historyMode){
  if(!p||p.id===selected.id)return;
  selected=p;window.miniSelectedVariant=p;
  if(historyMode)history.pushState({gx:p.id},'',p.url);
  for(const a of tiles){const next=find(a.querySelector('b').textContent,p.variantSize);if(!next)continue;a.href=next.url;if(next.id===p.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  for(const a of sizes){const size=a.textContent.trim().charAt(0),next=find(code(p),size);if(!next)continue;a.href=next.url;a.classList.toggle('primary',next.id===p.id);a.classList.toggle('pill',next.id!==p.id);if(next.id===p.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  price.textContent=money(p);
  const name=p.shortName.replace(/ · [SL]$/,'').replace(/^GX\d\d /,''),dim=p.variantSize==='S'?(en?'20.5 × 24.5 cm':'20,5 × 24,5 cm'):(en?'25.5 × 30.5 cm':'25,5 × 30,5 cm');
  if(description)description.textContent=en?'Vietnamese nostalgic mousepad featuring '+name+', size '+dim+'. Illustrative mockup; contact us to confirm availability.':p.description;
  const dd=detail?.querySelectorAll('dd');if(dd?.length>=2){dd[0].textContent=code(p)+' – '+name;dd[1].textContent=dim}
  const note=detail?.querySelector('p');if(note)note.textContent=(group==='TT-MOUSEPAD-V1'?'':code(p)==='GX04'?(en?'Portrait layout.':'Bố cục dọc.'):(en?'Landscape layout.':'Bố cục ngang.'))+(en?' Contact us to confirm availability and lead time.':' Liên hệ shop xác nhận thời gian và khả năng cung cấp.');
  const crumb=document.querySelector('.breadcrumb');if(crumb&&crumb.lastChild?.nodeType===3)crumb.lastChild.textContent=' / '+p.id;
  const eyebrow=document.querySelector('.detail-layout .eyebrow');if(eyebrow)eyebrow.textContent=p.id+' · PHỤ KIỆN';
  const badge=document.querySelector('.layout .muted'); // language switch retains corresponding SKU
  const lang=document.querySelector('a[hreflang="'+(en?'vi':'en')+'"]');if(lang){lang.href=en?p.vi:p.en||p.url.replace('/san-pham/lot-chuot-goc-xua-','/en/products/goc-xua-mousepad-')}
  const query=(en?'Hello Mini Decor, I would like to ask about ':'Chào Mini Decor, tôi muốn hỏi về ')+p.name+' ('+p.id+') '+location.origin+p.url;
  for(const a of document.querySelectorAll('#detailWa,#v13Wa,#contactPriority .contact-priority-whatsapp,[data-contact="whatsapp"]:not(#sendWa)'))a.href='https://wa.me/84963898871?text='+encodeURIComponent(query);
  if(!en){
   updateFavButton(document.getElementById('detailFav'),p.id);document.getElementById('detailFav').onclick=()=>toggleFavorite(p.id);
   document.getElementById('addProduct').onclick=()=>{if(window.miniStockById?.get(p.id)?.status==='out_of_stock')return;change(p.id,1);track('add_cart');document.getElementById('addedFeedback').textContent='Đã thêm 1 sản phẩm vào giỏ.'};
  }else{const article=document.querySelector('[data-product]');if(article)article.dataset.product=p.id;const marker=document.querySelector('.layout>div:nth-child(2)>span.muted');if(marker)marker.textContent=p.id+' · Mousepad'}
  window.dispatchEvent(new CustomEvent('mini:variant',{detail:p}));
 }
 picker.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const p=byPath(new URL(a.href).pathname);if(!p)return;e.preventDefault();paint(p,true)});
 window.addEventListener('popstate',()=>paint(byPath(location.pathname),false));
 window.miniSelectedVariant=selected;
 // Existing product tiles also preload the corresponding cover; no request for an entire page is needed.
 for(const tile of tiles){const image=tile.querySelector('img');if(image)image.loading='eager'}
})();