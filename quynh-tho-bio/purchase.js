// Shared shopping interface for product pages, quick add and order review.
const purchaseUI = (() => {
  const t = (vi, en) => isEnglish ? en : vi;
  const icons = {
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>', left:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
    share:'<path d="M3 20c1-8 4-12 11-13V3l8 8-8 7v-4c-5 0-8 2-11 6Z"/>',
    cart:'<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/>',
    add:'<path d="M2 4h3l3 12h11l2-8h-3m-9 0H6m7-5v8m-4-4h8"/><circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/>',
    more:'<g stroke="none" fill="currentColor"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></g>',
    close:'<path d="m4 4 16 16M4 20 20 4"/>',
    zoom:'<path d="M14 4h6v6m-6 0 6-6M4 14v6h6m0-6-6 6"/>',
    truck:'<path d="M2 16V5h13v11H8m7-8h4l3 4v4h-1m-6 0h1M2 16h1"/><circle cx="5.5" cy="16.5" r="2.5"/><circle cx="18.5" cy="16.5" r="2.5"/>',
    tag:'<path d="m12 3 10 10-9 9L3 12V3Z"/><circle cx="8" cy="8" r="1.5"/>',
    shop:'<path d="M3 10v11h18V10M5 3h14l3 6a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 9ZM9 21v-6h6v6"/>',
    chat:'<path d="M12 3a10 9 0 0 0-8.7 13.4L2 21l5-1.4A10 9 0 1 0 12 3Z"/><path d="M7.5 11.5H8m4 0h.5m4 0h.5" stroke-width="2.5"/>',
    phone:'<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5-1.4A10 10 0 1 0 12 2Z"/><path fill="currentColor" stroke="none" d="M8 6.7c.6-.4 1.2-.2 1.5.4l1 2.2c.4.9-1.2 1.4-.9 2.1.7 1.5 2 2.6 3.5 3.1.6.2 1.1-1.6 2-1.3l2.1 1c1.2.6.3 2.6-.8 3-3.4 1.3-11.9-6.5-9.1-10Z"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    bill:'<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21V3Z"/><path d="M8 7h8m-8 4h8m-8 4h4"/>',
    list:'<path d="M4 5h16v14H4zM4 10h16m-10 0v9"/>',
    play:'<path fill="currentColor" d="M7 4v16l13-8Z"/>',
    grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'
  };
  const ico = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const button = (name,label,attrs) => `<button type="button" aria-label="${label}" title="${label}" ${attrs}>${ico(name)}</button>`;
  const pretty = value => value ? money(value) : t("Hỏi giá","Ask for price");
  const nameOf = (p,line) => translate(line.color)+(p.prices && formatsFor(p).length>1 ? " · "+translate(formatsFor(p)[line.variant]):"");
  const photo = (p,line) => skuPhoto(p,line.color,line.variant);
  const totalQty = lines => lines.reduce((n,l)=>n+l.qty,0);
  const drafts = new Map();
  let onSelect = null;
  const closeLabel=()=>t("Đóng","Close");
  function orderedColors(p){
    if(p.id!==stemId)return p.colors;
    return [customColor,randomColor,...p.colors.filter(c=>!bundles.has(c)),...singles];
  }
  function shortColor(color){
    if(color===customColor)return t("Mix theo yêu cầu","Custom mix");
    if(color===randomColor)return t("Mix ngẫu nhiên","Random mix");
    if(color.startsWith("Keo nến ("))return t("Keo nến","Glue sticks");
    return translate(color);
  }
  function quickAdd(p){
    return `<button type="button" data-quick-add="${p.id}" aria-label="${t("Thêm vào giỏ","Add to cart")} · ${p.name}">${ico("add")}<span>${t("Thêm","Add")}</span></button>`;
  }
  function priceRange(p){
    const values=skuLines(p).map(l=>l.price).filter(v=>v>0);
    if(!values.length)return p.listedPrice?t("Từ ","From ")+money(p.listedPrice):pretty(null);
    const min=Math.min(...values),max=Math.max(...values);
    return max===min?money(min):money(min)+" – "+money(max);
  }
  function contacts(compact=false){
    const z=`<a class="qt-z" data-talk="z" href="https://zalo.me/0399865463">${ico('chat')}<span>Zalo</span></a>`;
    const w=`<a class="qt-w" data-talk="w" href="https://wa.me/84399865463">${ico('phone')}<span>WhatsApp</span></a>`;
    return `<div class="qt-talk ${compact?'qt-talk-small':''}">${isEnglish?w+z:z+w}</div>`;
  }
  function copyNumber(){
    return `<div class="contact-fallback qt-number"><span>+84 399 865 463</span><button type="button" data-copy-contact>${t("Sao chép số","Copy number")}</button><span class="copy-contact-status" role="status"></span></div>`;
  }
  function bindContacts(scope,compose){
    const wa=scope.querySelectorAll('[data-talk="w"]');
    const update=()=>wa.forEach(a=>a.href=whatsapp(compose()));
    for(const a of scope.querySelectorAll("[data-talk]"))a.bioMessage=compose;
    update();
    scope.querySelectorAll('[data-talk="z"]').forEach(a=>a.addEventListener('click',e=>{
      // Keep the real Zalo link as a user gesture, including in in-app browsers.
      const text=compose();
      const fallback=()=>{
        const field=scope.querySelector('[data-order-text]');
        if(field){field.hidden=false;field.value=text;field.select();}
      };
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).catch(fallback);
      else fallback();
    }));
    return update;
  }
  function promotion(p){
    if(isEnglish)return t("","Choose your destination for a shipping quote");
    if(!offerActive())return "Giao hàng qua SPX";
    return "Miễn phí vận chuyển trên "+money(shippingThreshold());
  }
  // Show the next useful benefit and the real total for one extra unit.
  // No automatic additions and no stacking a weaker offer on a coupon.
  function nextBenefit(lines,count,stemCount,coupon,needsQuote){
    if(isEnglish||needsQuote)return "";
    const goals=[];
    const amount=lines.reduce((sum,l)=>sum+linePrice(l,stemCount)*l.qty,0);
    if(offerActive()&&offerPolicy.shipping&&amount<=shippingThreshold())
      return `<section class="cart-step"><b>Miễn ship khi tiền hàng trên ${money(shippingThreshold())}</b><progress value="${amount}" max="${shippingThreshold()+1}"></progress></section>`;
    if(offerActive()&&offerPolicy.discountPercent>(coupon?.percent||0)&&count<offerPolicy.discountFrom)
      goals.push({left:offerPolicy.discountFrom-count,goal:offerPolicy.discountFrom,text:"giảm "+offerPolicy.discountPercent+"%"});
    if(stemCount>0&&stemCount<(offerPolicy.wholesaleFrom||10))goals.push({left:(offerPolicy.wholesaleFrom||10)-stemCount,goal:offerPolicy.wholesaleFrom||10,wholesale:true,text:"giá sỉ "+money(offerPolicy.wholesale||17000)+"/bó"});
    const goal=goals.sort((a,b)=>a.left-b.left)[0];
    if(!goal)return "";
    const i=lines.findIndex(l=>l.qty+goal.left<=99&&(!goal.wholesale||l.id===stemId&&bundles.has(l.color)));
    let action="";
    if(i>=0&&goal.left===1){
      const more=lines.map((l,j)=>({...l,qty:l.qty+Number(i===j)})),n=bundleCount(more);
      const subtotal=more.reduce((sum,l)=>sum+linePrice(l,n)*l.qty,0);
      const amount=domesticOffer(subtotal,count+1,coupon,n).total;
      const l=lines[i],p=byId[l.id];
      action=`<div><img alt="" src="${photo(p,l)}"><span>${nameOf(p,l)}<strong>Tổng nếu thêm 1 · ${money(amount)}</strong></span><button type="button" data-q="${i}" data-inc="1" aria-label="Thêm một sản phẩm cùng phân loại">Thêm 1</button></div>`;
    }
    return `<section class="cart-step"><b>Thêm ${goal.left} ${goal.wholesale?"bó":"sản phẩm"} để được ${goal.text}</b><progress value="${goal.goal-goal.left}" max="${goal.goal}"></progress>${action}</section>`;
  }
  function summary(p,lines){
    if(!p.prices)return "";
    const groups=formatsFor(p).map((label,i)=>{
      const values=lines.filter(l=>l.variant===i&&l.price).map(l=>l.price);
      if(!values.length)return "";
      const min=Math.min(...values),max=Math.max(...values);
      return `<div><span>${translate(label)}</span><strong>${money(min)}${min!==max?" – "+money(max):""}</strong></div>`;
    });
    if(p.id===stemId){
      const loose=lines.filter(l=>!bundles.has(l.color)).map(l=>l.price);
      groups[0]=`<div><span>${t("Bó kẽm nhung","Stem bundle")}</span><strong>${money(lines.find(l=>bundles.has(l.color)).price)}</strong></div><div><span>${t("Phụ kiện bán riêng","Accessories")}</span><strong>${t("Từ ","From ")}${money(Math.min(...loose))}</strong></div>`;
    }
    return `<details class="qt-brief"><summary>${t("Xem nhanh giá theo phân loại","Compare option prices")}</summary>${groups.join("")}<p>${p.description}</p></details>`;
  }
  function purchasePage(p){
    productPage.hidden=false;
    document.querySelector(".hero").hidden=true;
    get("catalog").hidden=true;
    if(!p){productPage.innerHTML=`<a href="./#catalog">← ${t("Tất cả sản phẩm","All products")}</a>`;return;}
    document.body.classList.add("viewing-product","qt-product");
    const seo=productSeo[p.id], colors=orderedColors(p), lines=skuLines(p);
    const formats=p.prices?formatsFor(p):[];
    const kind=p.id===stemId?t("Màu sắc và phụ kiện","Colors and accessories"):p.id==="lua"?t("Bình hoa","Vase"):p.id==="vong"?t("Mẫu vòng","Design"):t("Màu sắc","Color");
    const formatLabel=p.id==="huong-duong"?t("Lời chúc","Greeting"):t("Hình thức","Format");
    const inlineFormats=formats.length>1?`<div class="qt-inline"><b>${formatLabel}</b><div class="qt-options">${formats.map((label,i)=>`<button class="qt-chip" data-inline-format="${i}" aria-pressed="false">${translate(label)}</button>`).join("")}</div></div>`:"";
    const photos=p.photos?.length?p.photos:[{file:p.id,label:p.name}];
    let choice=null, photoIndex=0;
    const canonical=document.querySelector('link[rel="canonical"]');
    if(canonical)canonical.href=new URL(productLink(p.id),location.origin).href;
    document.title=(!isEnglish&&seo?.title)||p.name+" | Quỳnh Thỏ Handmade";
    const desc=document.querySelector('meta[name="description"]');
    if(desc)desc.content=(!isEnglish&&seo?.description)||p.description;
    const selectedPrice=priceRange(p);
    const ask=lines.length+" "+t("phân loại","options");
    const strip=colors.map((color,i)=>{
      const src=skuPhoto(p,color,0);
      return `<button type="button" data-swatch="${i}" aria-pressed="false" aria-label="${translate(color)}" title="${translate(color)}"><img src="${src}" loading="lazy" alt="">${p.photos?"":`<span>${translate(color)}</span>`}</button>`;
    }).join("");
    const controls=`<div class="qt-controls">
      <a class="qt-back" href="./#catalog" aria-label="${t("Trở về cửa hàng","Back to store")}">${ico("back")}</a>
      <span class="qt-scrolled-name" aria-hidden="true">${p.name}</span>
      ${button("share",t("Chia sẻ ảnh kèm link","Share photo and link"),'data-share-now')}
      <button data-cart aria-label="${t("Giỏ hàng","Cart")}" class="qt-cart-icon">${ico('cart')}<b data-qt-count></b></button>
      ${button("more",t("Thêm tùy chọn","More options"),'data-more-options')}
    </div>`;
    const actions=`<div class="qt-dock">
      ${contacts(true)}
      <button class="qt-add" data-start="cart">${ico('add')}<span>${t("Thêm vào giỏ","Add to cart")}</span></button>
      <button class="qt-buy" data-start="buy"><span>${p.prices?t("Mua ngay","Buy now"):t("Hỏi giá","Ask for price")}</span><strong data-buy-price></strong></button>
    </div>`;
    const productExtras=kitContent(p);
    productPage.innerHTML=`
      <nav class="qt-crumb"><a href="./#catalog">${t("Trang chủ","Home")}</a> / <a href="./?q=${encodeURIComponent(categories[p.group])}#catalog">${translate(categories[p.group])}</a> / <span>${p.name}</span></nav>
      <article class="qt-item">
        <div class="qt-main">
          <div class="qt-hero">
            <button class="qt-view" data-zoom-src="${bioCatalog.pic(p.id)}" aria-label="${p.name}"><img class="product-image" src="${bioCatalog.pic(p.id)}" alt="${p.name}" fetchpriority="high"></button>
            ${controls}
            ${photos.length>1?button("left",t("Ảnh trước","Previous photo"),'data-turn="-1"')+button("next",t("Ảnh tiếp","Next photo"),'data-turn="1"'):""}
            <button class="qt-index" aria-label="${t("Tất cả ảnh","All photos")}" data-album>${ico('grid')}<span>1/${photos.length}</span></button>
            ${p.video?button('play',t('Video sản phẩm','Product video'),'class="qt-play"'):""}
          </div>
          <div class="qt-thumbs">${photos.map((f,i)=>`<button data-pic="${i}" aria-label="${f.label}"><img loading="lazy" src="${bioCatalog.pic(f.file)}" alt=""></button>`).join("")}</div>
        </div>
        <section class="qt-info">
          <div class="qt-summary">
            <button type="button" class="qt-offer-band" data-shipping hidden>
              ${ico("tag")}<b data-offer-title></b><span data-offer-time></span>${ico("next")}
            </button>
            <div class="qt-price-row"><b class="qt-price" aria-live="polite">${selectedPrice}</b>${favoriteButton(p)}</div>
            <div class="qt-savings"></div>
            <h1>${p.name}</h1>${favoriteShareButton(p)}
            <button class="qt-open" data-start="choose"><span>${kind}</span><span data-picked>${ask}</span>${ico("next")}</button>
            <div class="qt-strip">${strip}</div>
            ${inlineFormats}
          </div>
          <div class="qt-services">
            <button data-shipping>${ico('truck')}<span><b data-shipping-note>${promotion(p)}</b><small>${isEnglish?"International delivery":'SPX · '+money(offerPolicy.shipping)+'/đơn'}</small></span>${ico('next')}</button>
            ${p.id===stemId?`<button data-wholesale>${ico("tag")}<span><b>${t("Giá bán sỉ","Wholesale")}</b><small>${t("Từ "+(offerPolicy.wholesaleFrom||10)+" bó · "+money(offerPolicy.wholesale||17000)+"/bó, giảm thêm 10%",""+(offerPolicy.wholesaleFrom||10)+"+ bundles, extra 10% off")}</small></span>${ico("next")}</button>`:""}
          </div>
          <div data-price-brief>${summary(p,lines)}</div>
          ${actions}
          <div class="qt-support">
            <img src="assets/brand.webp" alt="Quỳnh Thỏ Handmade">
            <a href="./#catalog">${ico("shop")} ${t("Xem shop","View shop")}</a>
            <div class="qt-consult"><b>${t("Nhắn shop tư vấn","Ask the shop")}</b>${contacts()}</div>
            ${copyNumber()}${shippingQuote()}
            <textarea hidden readonly data-order-text></textarea>
          </div>
        </section>
      </article>
      ${productExtras}
      ${p.id==="nhuy-hoa"?suppliesPanel():""}
      ${p.id==="lua"?riceDimensions():""}
      <section class="qt-description"><h2>${t("Chi tiết sản phẩm","Product details")}</h2><p>${p.description}</p></section>`;
    const info=productPage.querySelector(".qt-description");
    const details=get("product-seo");
    if(seo){
      const target=details||document.createElement("section");
      if(isEnglish)englishDetails(p,target);
      else target.innerHTML=seo.content;
      target.id="product-seo";target.className="qt-description product-description";
      info.replaceWith(target);
    }
    const related=products.filter(q=>q.group===p.group&&q.id!==p.id).slice(0,6);
    if(related.length){
      const section=document.createElement("section");section.className="qt-related";
      section.innerHTML=`<h2>${t("Có thể bạn cũng thích","You may also like")}</h2><div class="grid">${related.map(q=>`<article class="card"><a href="${productLink(q.id)}"><img src="${bioCatalog.pic(q.id)}" alt="" loading="lazy"><div class="card-body"><span class="price">${q.prices?money(q.prices[0]):pretty(null)}</span><h3>${q.name}</h3></div></a>${quickAdd(q)}</article>`).join("")}</div>`;
      productPage.append(section);
    }
    const find=q=>productPage.querySelector(q);
    const img=find(".product-image"),viewer=find(".qt-view");
    if("IntersectionObserver" in window){
      const controls=find(".qt-controls");
      new IntersectionObserver(([entry])=>{
        controls.classList.toggle("qt-pinned",!entry.isIntersecting&&entry.boundingClientRect.top<0);
      },{rootMargin:"-50px 0px 0px"}).observe(viewer);
    }
    function showPhoto(i){
      photoIndex=(i+photos.length)%photos.length;
      const f=photos[photoIndex];
      viewer.dataset.zoomSrc=img.src=bioCatalog.pic(f.file);
      viewer.setAttribute("aria-label",f.label);img.alt=p.name+" · "+f.label;
      find(".qt-index span").textContent=(photoIndex+1)+"/"+photos.length;
      const strip=find(".qt-thumbs");
      strip.querySelectorAll("button").forEach((btn,j)=>btn.setAttribute("aria-pressed",String(photoIndex===j)));
      const btn=strip.children[photoIndex];
      strip.scrollLeft=btn.offsetLeft-strip.clientWidth/2+btn.offsetWidth/2;
    }
    function showDockPrice(){
      const value=choice?linePrice(choice,0):Math.min(...skuLines(p).map(l=>l.price).filter(Boolean));
      const from=!choice&&skuLines(p).some(l=>l.price>value);
      find("[data-buy-price]").textContent=Number.isFinite(value)&&value>0?(from?t("Từ ","From "):"")+money(value):"";
    }
    showDockPrice();
    function tickOffer(){
      const node=find("[data-offer-time]");
      const now=Date.now(),start=Date.parse((offerPolicy.startAt||"")+"+07:00");
      const upcoming=start>now,target=upcoming?start:Date.parse((offerPolicy.endAt||"")+"+07:00");
      if(isEnglish||!(target>now)){node.replaceChildren();return}
      const seconds=Math.ceil((target-now)/1000);
      const parts=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60];
      node.innerHTML=(upcoming?"Bắt đầu sau ":"Còn ")+parts.map(n=>"<i>"+String(n).padStart(2,"0")+"</i>").join(" : ");
    }
    function showDeals(){
      find("[data-shipping-note]").textContent=promotion(p);
      find("[data-shipping-note]").nextElementSibling.textContent=isEnglish?"International delivery":"SPX · "+money(offerPolicy.shipping)+"/đơn";
      const band=find(".qt-offer-band");
      const soon=Date.parse((offerPolicy.startAt||"")+"+07:00")>Date.now();
      band.hidden=isEnglish||(!offerActive()&&!soon);
      find("[data-offer-title]").textContent=offerPolicy.discountPercent?
        "Giảm "+offerPolicy.discountPercent+"% từ "+offerPolicy.discountFrom+" sản phẩm":
        "Miễn phí ship trên "+money(shippingThreshold());
      find(".qt-savings").innerHTML=isEnglish||!offerActive()?"":`<button data-shipping>${ico("truck")} Miễn ship trên ${money(shippingThreshold())}</button>`;
      tickOffer();
    }
    showDeals();
    window.addEventListener("offer-policy-change",showDeals);
    if(!isEnglish)setInterval(()=>{if(!document.hidden&&(offerPolicy.startAt||offerPolicy.endAt))tickOffer()},1000);
    const inquiry=()=> {
      const picked=drafts.get(p.id)?.lines||[];
      const selected=picked.length?picked:cart.filter(l=>l.id===p.id);
      return [t("Chào shop, mình muốn hỏi về","Hello, I'd like to ask about"),p.name,...selected.map(l=>nameOf(p,l)+recipe(l)+" × "+l.qty),new URL(productLink(p.id),location.origin).href].join("\n");
    };
    const updateLinks=bindContacts(productPage,inquiry);
    document.addEventListener("shop-prices-ready",()=>{
      find("[data-price-brief]").innerHTML=summary(p,skuLines(p));
      const unit=choice?linePrice({...choice,id:p.id},0):null;
      find(".qt-price").textContent=choice?pretty(unit):priceRange(p);
      if(choice)choice.price=unit;
      showDockPrice();
      find("h1").textContent=p.name;
      updateLinks();
    });
    connectShippingQuote(productPage,inquiry);
    onSelect=(id,line)=>{
      if(id!==p.id)return;
      choice=line;
      const src=photo(p,line),i=photos.findIndex(f=>bioCatalog.pic(f.file)===src);
      if(i>=0)showPhoto(i);
      else if(!img.src.endsWith("/"+src)){
        viewer.dataset.zoomSrc=img.src=src;
        img.alt=p.name+" · "+nameOf(p,line);
        viewer.setAttribute("aria-label",img.alt);
        find(".qt-index span").textContent=t("Ảnh mẫu","Option");
        find(".qt-thumbs").querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed","false"));
      }
      find("[data-picked]").textContent=shortColor(line.color);
      find(".qt-price").textContent=pretty(linePrice(line,0));
      showDockPrice();
      productPage.querySelectorAll("[data-inline-format]").forEach((b,j)=>b.setAttribute("aria-pressed",String(line.variant===j)));
      const swatches=find(".qt-strip");
      swatches.querySelectorAll("[data-swatch]").forEach((el,j)=>{
        const matched=colors[j]===line.color;
        const thumb=skuPhoto(p,colors[j],line.variant);
        if(el.firstElementChild.getAttribute("src")!==thumb)el.firstElementChild.src=thumb;
        el.setAttribute("aria-pressed",String(matched));
        if(matched)swatches.scrollLeft=el.offsetLeft-(swatches.clientWidth-el.offsetWidth)/2;
      });
      updateLinks();
    };
    function selectInline(color,variant){
      const list=skuLines(p),active=list.findIndex(l=>l.color===color&&l.variant===variant);
      if(active<0)return;
      const draft=drafts.get(p.id);
      if(p.id===stemId&&color===customColor&&!validMix(draft?.mix)){
        choose(p,"choose",color,variant);return;
      }
      const selected=new Map(draft?.entries);
      const qty=selected.get(active)||(!draft?.multiple&&selected.get(draft?.active))||1;
      if(!draft?.multiple)selected.clear();
      selected.set(active,qty);
      const selectedLines=[...selected].map(([i,qty])=>({id:p.id,color:list[i].color,variant:list[i].variant,qty,
        ...(p.id===stemId&&list[i].color===customColor?{mix:draft?.mix}:{})}));
      drafts.set(p.id,{...draft,active,touched:true,entries:[...selected],lines:selectedLines});
      onSelect(p.id,list[active]);
    }
    const start=Number(page.get("photo"))-1;
    showPhoto(start>=0&&start<photos.length?start:0);
    const requested=/^(\d+)-(\d+)$/.exec(page.get("option")||"");
    if(requested){
      const match=lines.find(l=>l.color===p.colors[Number(requested[1])]&&l.variant===Number(requested[2]));
      if(match)onSelect(p.id,match);
    }
    let touch;
    viewer.addEventListener("touchstart",e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
    viewer.addEventListener("touchend",e=>{
      if(!touch)return;
      const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;
      touch=null;if(Math.abs(x)>38&&Math.abs(x)>1.4*Math.abs(y)){if(e.cancelable)e.preventDefault();showPhoto(photoIndex+(x>0?-1:1))}
    },{passive:false});
    productPage.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;
      const d=b.dataset;
      if("start" in d)choose(p,d.start,drafts.has(p.id)?undefined:choice?.color,choice?.variant);
      if("swatch" in d)selectInline(colors[+d.swatch],choice?.variant??0);
      if("inlineFormat" in d)selectInline(choice?.color??p.colors[0],+d.inlineFormat);
      if("pic" in d)showPhoto(+d.pic);
      if("turn" in d)showPhoto(photoIndex+Number(d.turn));
      if("shareNow" in d){
        const item=shareItem(p,choice);
        if(!choice){item.src=img.src;if(photoIndex){const u=new URL(item.url);u.searchParams.set("photo",photoIndex+1);item.url=u.href;}}
        sendCards([item]);
      }
      if("album" in d){
        showDialog(t("Ảnh sản phẩm","Photos"),`<div class="qt-album">${photos.map((f,i)=>`<button data-jump="${i}" aria-label="${f.label}"><img src="${bioCatalog.pic(f.file)}" loading="lazy" alt="${f.label}"></button>`).join("")}</div>`);
        content.querySelectorAll("[data-jump]").forEach(btn=>btn.onclick=()=>{showPhoto(+btn.dataset.jump);modal.close()});
      }
      if("moreOptions" in d){
        showDialog("Quỳnh Thỏ Handmade",`<div class="qt-menu"><button data-find>${ico("search")} ${t("Tìm sản phẩm","Search")}</button><a href="${get("language-switch").href}">${get("language-switch").textContent}</a><a href="./?favorites=1#catalog">${t("Yêu thích","Favorites")}</a><a href="./#catalog">${t("Tất cả sản phẩm","All products")}</a>${copyNumber()}</div>`);
        content.querySelector("[data-find]").onclick=()=>document.querySelector(".floating-search").click();
      }
      if("shipping" in d||"wholesale" in d){
        showDialog(t("Vận chuyển và ưu đãi","Shipping and offers"),`<div class="qt-terms">${isEnglish?shippingQuote():`<p>Đơn vị vận chuyển SPX · ${money(offerPolicy.shipping)}/đơn</p>${offerActive()?`<p>${promotion(p)}</p><p>Giảm ${offerPolicy.discountPercent}% từ ${offerPolicy.discountFrom} sản phẩm.</p>`:""}`}${p.id===stemId?`<p>${t("Từ "+(offerPolicy.wholesaleFrom||10)+" bó kẽm nhung, shop tính "+money(offerPolicy.wholesale||17000)+"/bó rồi giảm thêm 10% còn 15.300đ/bó. Gộp bó đơn màu và bó mix. Phụ kiện không tính vào mốc "+(offerPolicy.wholesaleFrom||10)+" bó.","Mix and match single-color and mixed bundles for the 10-bundle price. Accessories excluded.")}</p>`:""}</div>`);
        connectShippingQuote(content,inquiry);
      }
      if(b.classList.contains("qt-play")){
        showDialog(t("Video sản phẩm","Product video"),`<video src="assets/${p.video}" controls autoplay playsinline style="width:100%;max-height:70vh"></video>`);
        const video=content.querySelector('video');modal.addEventListener('close',()=>video.pause(),{once:true});
      }
    });
    if(location.hash==="#accessories"&&p.id===stemId)choose(p,"choose",colors[2]);
    cartCount();
  }

  function chooserDialog(){
    const d=document.createElement("dialog");
    d.className="qt-sheet";d.setAttribute("aria-labelledby","qt-sheet-name");
    document.body.append(d);
    document.documentElement.classList.add("qt-lock");
    d.addEventListener("click",e=>{
      const r=d.getBoundingClientRect();
      if(e.target.closest("[data-dismiss]")||e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
    });
    d.addEventListener("close",()=>{d.remove();if(!document.querySelector(".qt-sheet[open]"))document.documentElement.classList.remove("qt-lock")},{once:true});
    return d;
  }
  function qtyField(key,label){
    return `<div class="qt-step" data-step-for="${key}"><button aria-label="− ${label}" data-step="-1">−</button><input aria-label="${label}" type="number" inputmode="numeric" min="0" max="99" value="1"><button aria-label="+ ${label}" data-step="1">+</button></div>`;
  }
  function choose(p,action="cart",preselected,variant){
    loadCart();
    const d=chooserDialog(), isStem=p.id===stemId, colors=orderedColors(p);
    const all=skuLines(p), formats=p.prices?formatsFor(p):[""];
    const draft=drafts.get(p.id);
    const key=l=>p.colors.indexOf(l.color)*formats.length+l.variant;
    let multiple=draft?.multiple||false, active=draft?.active??0;
    if(preselected)active=p.colors.indexOf(preselected)*formats.length+(variant??(active%formats.length));
    const selected=new Map(draft?.entries||[[active,1]]);
    if(preselected){if(!multiple)selected.clear();selected.set(active,selected.get(active)||1)}
    const mix=draft?.mix?.slice()||singles.map(()=>0);
    let touched=!!(preselected||draft?.touched), mixIndex=0;
    const customId=isStem?p.colors.indexOf(customColor):-1;
    const remaining=()=>100-mix.reduce((a,v)=>a+v,0);
    const current=()=>all[active];
    const rows=()=>[...selected].filter(([i,v])=>v>0&&(i!==customId||validMix(mix))).map(([i,qty])=>({
      id:p.id,color:all[i].color,variant:all[i].variant,qty,...(i===customId?{mix:mix.slice()}:{})
    }));
    const title=action==="cart"?t("Thêm vào giỏ hàng","Add to cart"):action==="buy"?(p.prices?t("Mua ngay","Buy now"):t("Hỏi giá","Ask for price")):t("Chọn phân loại","Choose options");
    const buyLabel=p.prices?t("Mua ngay","Buy now"):t("Hỏi giá","Ask for price");
    const multiLabel=t("Chọn nhiều","Select multiple");
    const isKit=p.id==="lua";
    const kind=isStem?t("Màu sắc và phụ kiện","Colors and accessories"):isKit?t("Bình hoa","Vase"):p.id==="vong"?t("Mẫu vòng","Design"):t("Màu sắc","Colors");
    const chip=(color,i)=>`<button class="qt-chip" data-color="${i}" aria-label="${translate(color)}" type="button"><img alt="" src="${skuPhoto(p,color,0)}" loading="lazy"><span>${shortColor(color)}</span><b hidden></b></button>`;
    const multiTitle=t("Số lượng phân loại đang chọn","Quantity of active option");
    d.innerHTML=`<h2 class="sr-only" id="qt-sheet-name">${title} · ${p.name}</h2>
      <div class="qt-preview">
        <button class="qt-preview-image" data-zoom-src=""><img alt=""><span>${ico('zoom')}</span></button>
        <div><small>${isStem?t("Có giá bán sỉ từ "+(offerPolicy.wholesaleFrom||10)+" bó","Wholesale from "+(offerPolicy.wholesaleFrom||10)+" bundles"):t("Quỳnh Thỏ Handmade","Quỳnh Thỏ Handmade")}</small>
          <b class="qt-price" aria-live="polite"></b>
          <div class="qt-selected"></div>
          <span class="qt-tier"></span>
        </div>
        ${button("close",closeLabel(),"data-dismiss")}
      </div>
      <div class="qt-scroll">
        <div class="qt-ship">${ico("truck")}<b>${isEnglish?"Shipping":"SPX"}</b><span>${promotion(p)}</span></div>
        <div class="qt-section qt-choice">
          <div class="qt-row"><b>${kind}</b><div>${isStem?button("grid",t("Bảng màu","Color grid"),"data-layout"):""}${all.length>1?`<button data-multiple aria-pressed="false">${multiLabel}</button>`:""}</div></div>
          <div class="qt-options qt-palette">${colors.map(chip).join("")}</div>
        </div>
        ${formats.length>1?`<div class="qt-section"><b>${p.id==="huong-duong"?t("Lời chúc","Greeting"):t("Hình thức","Format")}</b><div class="qt-options">${formats.map((f,i)=>`<button type="button" class="qt-chip" data-format="${i}">${translate(f)}<b hidden></b></button>`).join("")}</div></div>`:""}
        ${isStem?`<div class="qt-recipe" hidden>
          <div class="qt-row"><button data-return>‹ ${t("Phân loại","Options")}</button><b>${t("Tự phối 100 sợi","Mix 100 stems")}</b><button data-reset>${t("Đặt lại","Reset")}</button></div>
          <div class="qt-meter">
            <div class="qt-row"><strong data-mix-count></strong><button data-remainder></button></div><progress max="100" value="0"></progress>
            <div class="qt-row"><b data-mix-label></b>${qtyField("stems",t("Số sợi","Stem count"))}</div>
          </div>
          <div class="qt-mixgrid">${singles.map((c,i)=>`<button data-mix="${i}"><img loading="lazy" src="${skuPhoto(p,c,0)}" alt=""><span>${translate(c)}</span><b hidden></b></button>`).join("")}</div>
          <p data-mix-details></p>
        </div>`:""}
        <p class="qt-sku-text"></p>
      </div>
      <div class="qt-foot">
        <div class="qt-row"><div class="qt-tally"><b></b><small></small></div>${qtyField("qty",multiTitle)}</div>
        <div class="qt-preprice" aria-live="polite" hidden></div>
        <div class="qt-warning" role="status"></div>
        <div class="qt-buttons qt-pick-actions">
          ${action!=="buy"?`<button data-confirm="cart" class="qt-soft">${t("Thêm vào giỏ","Add to cart")}</button>`:""}
          ${action!=="cart"?`<button data-confirm="buy" class="qt-soft">${p.prices?t("Xem đơn","Review"):buyLabel}</button>`:""}
          ${billButton('data-confirm="bill"')}
        </div>
      </div>`;
    const find=q=>d.querySelector(q),each=(q,fn)=>d.querySelectorAll(q).forEach(fn),scroll=find(".qt-scroll");
    const warn=find(".qt-warning"),recipeBox=find(".qt-recipe"),optionBox=find(".qt-choice");
    function stepState(group,n,min,max){
      const box=find('[data-step-for="'+group+'"]'),input=box.querySelector("input");
      if(document.activeElement!==input)input.value=n;
      input.min=min;input.max=max;
      box.firstElementChild.disabled=n<=min;box.lastElementChild.disabled=n>=max;
    }
    function editMix(open){
      if(!isStem||open===optionBox.hidden)return;
      recipeBox.hidden=!open;optionBox.hidden=open;
      scroll.scrollTop=0;
    }
    function refresh(){
      const line=current(),items=rows(),more=multiple&&all.length>1;
      const n=bundleCount(items)+(action==="cart"?bundleCount(cart):0);
      const unit=linePrice(line,n),src=photo(p,line);
      const incomplete=selected.has(customId)&&!validMix(mix);
      warn.textContent="";
      const preview=find(".qt-preview-image");
      preview.dataset.zoomSrc=src;preview.setAttribute("aria-label",nameOf(p,line));
      const image=preview.querySelector("img");
      if(image.getAttribute("src")!==src)image.src=src;
      image.alt=nameOf(p,line);
      find(".qt-price").textContent=pretty(unit);
      find(".qt-selected").textContent=nameOf(p,line);
      find(".qt-tier").textContent=isStem&&bundles.has(line.color)?n>=(offerPolicy.wholesaleFrom||10)?t("Giá sỉ · Giảm thêm 10%","Wholesale applied"):t(""+(offerPolicy.wholesaleFrom||10)+" bó · "+money(offerPolicy.wholesale||17000)+"/bó",""+(offerPolicy.wholesaleFrom||10)+"+ bundles · wholesale"):t("Đã chọn ","Selected ")+totalQty(items);
      const sku=find(".qt-sku-text");
      sku.textContent=line.sku?"SKU · "+line.sku:"";sku.hidden=!line.sku;
      if(find("[data-multiple]")){
        find("[data-multiple]").setAttribute("aria-pressed",String(more));
        find("[data-multiple]").textContent=more?"✓ "+multiLabel:multiLabel;
      }
      each("[data-color]",(btn,i)=>{
        const color=colors[i];
        const count=[...selected].filter(([k])=>all[k].color===color).reduce((r,[k,v])=>r+v,0);
        btn.setAttribute("aria-pressed",String(color===line.color&&selected.has(active)));
        const badge=btn.querySelector("b");badge.hidden=!more||!count;badge.textContent=count;
        const thumb=skuPhoto(p,color,line.variant);
        if(btn.firstElementChild.getAttribute("src")!==thumb)btn.firstElementChild.src=thumb;
      });
      each("[data-format]",(btn,i)=>{
        btn.setAttribute("aria-pressed",String(i===line.variant&&selected.has(active)));
        const badge=btn.querySelector("b"),v=selected.get(key({color:line.color,variant:i}));
        badge.hidden=!more||!v;badge.textContent=v||"";
      });
      if(isStem){
        const left=remaining();
        find("[data-mix-count]").textContent=(100-left)+"/100 "+t("sợi","stems");
        find("progress").value=100-left;
        find("[data-mix-label]").textContent=translate(singles[mixIndex]);
        find("[data-remainder]").textContent=left?t("Thêm "+left+" sợi còn lại","Fill remaining "+left):t("Đã đủ 100 sợi","Complete");
        find("[data-remainder]").disabled=!left;
        each("[data-mix]",(btn,i)=>{
          btn.setAttribute("aria-pressed",String(i===mixIndex));
          btn.lastElementChild.textContent=mix[i];btn.lastElementChild.hidden=!mix[i];
        });
        find("[data-mix-details]").textContent=mix.map((v,i)=>v?translate(singles[i])+" × "+v:"").filter(Boolean).join(", ");
        stepState("stems",mix[mixIndex],0,mix[mixIndex]+left);
      }
      const label=find(".qt-tally b"),sub=find(".qt-tally small");
      label.textContent=active===customId?t("Số bó theo mẫu này","Identical bundles"):more?t("SL mẫu đang chọn","Active quantity"):t("Số lượng","Quantity");
      const previewOffer=find(".qt-preprice");
      const order=action==="cart"?mergeStems(cart,items):items;
      const hasCart=action==="cart"&&cart.length>0;
      const enough=!!(order&&items.length&&!incomplete);
      sub.textContent=incomplete?t("Còn "+remaining()+" sợi cần phối",remaining()+" more stems needed"):
        more?t(items.length+" mẫu · "+totalQty(items)+" sản phẩm",items.length+" options · "+totalQty(items)+" items"):"";
      previewOffer.hidden=!enough;
      find(".qt-ship span").textContent=promotion(p);
      find('[data-confirm="bill"]').disabled=!enough;
      if(!order)warn.textContent=t("Tối đa 99 sản phẩm mỗi mẫu trong giỏ.","Maximum 99 per option.");
      if(enough){
        const q=priceOrder(order);
        const label=hasCart?t("Cả giỏ sau khi thêm","Cart after adding"):t("Tổng dự kiến","Subtotal");
        const shipping=q.estimate.shipping;
        const discount=q.estimate.discount;
        const note=q.needsQuote?t("Có mẫu cần shop báo giá","Some items need a quote"):isEnglish?"Shipping quoted by the shop":
          [q.subtotal,shipping?"+ Ship "+money(shipping):"Miễn phí ship",discount?"− "+money(discount):""].filter(Boolean).join(" · ");
        previewOffer.innerHTML=`<div><span>${label}</span><strong>${q.final}</strong></div><small>${note}</small>`;
      }
      stepState("qty",selected.get(active)||0,more?0:1,99);
      drafts.set(p.id,{touched,active,multiple:more,entries:[...selected],lines:items,mix:mix.slice()});
    }
    function pick(i){
      touched=true;
      const old=selected.get(i)||(!multiple&&selected.get(active))||1;active=i;
      if(!multiple)selected.clear();
      selected.set(i,old);
      editMix(i===customId);
      refresh();
    }
    function alter(group,value){
      touched=true;
      if(group==="qty"){
        const n=Math.min(99,Math.max(multiple?0:1,Math.floor(value)||0));
        if(n)selected.set(active,n);else selected.delete(active);
      }else{
        mix[mixIndex]=Math.min(remaining()+mix[mixIndex],Math.max(0,Math.floor(value)||0));
        if(!selected.has(customId))selected.set(customId,1);
      }
      refresh();
    }
    function submit(mode){
      const items=rows();
      if(selected.has(customId)&&!validMix(mix)){pick(customId);warn.textContent=t("Chọn đủ 100 sợi để tạo bó mix.","Select exactly 100 stems.");return;}
      if(!items.length){warn.textContent=t("Hãy chọn ít nhất một mẫu.","Select at least one option.");return;}
      loadCart();
      if(mode==="bill"){
        const order=action==="cart"?mergeStems(cart,items):items;
        if(!order){refresh();return}
        showBillImage(priceOrder(order),find('[data-confirm="bill"]'));
        return;
      }
      if(mode==="cart"){
        const merged=mergeStems(cart,items);
        if(!merged){warn.textContent=t("Tối đa 99 sản phẩm mỗi mẫu trong giỏ.","Maximum 99 per option in the cart.");return;}
        cart=merged;saveCart();
      }
      const last=selected.has(active)?current():all[key(items[0])];
      d.dataset.confirmed="true";
      onSelect?.(p.id,last);
      d.close();
      if(mode==="buy")orderReview(items);
      else{
        drafts.delete(p.id);
        notify(t("Đã thêm "+totalQty(items)+" sản phẩm","Added to cart"),true);
      }
    }
    d.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;
      const data=b.dataset;
      if("color" in data)pick(key({color:colors[+data.color],variant:current().variant}));
      else if("format" in data)pick(key({color:current().color,variant:+data.format}));
      else if("multiple" in data){
        multiple=!multiple;
        if(!multiple)pick(active);else {if(!touched)selected.clear();refresh();}
      }else if("layout" in data){
        const grid=find(".qt-palette").classList.toggle("qt-palette-grid");
        b.setAttribute("aria-pressed",String(grid));b.innerHTML=ico(grid?"list":"grid");
      }else if("mix" in data){mixIndex=+data.mix;refresh();}
      else if("reset" in data){mix.fill(0);refresh();}
      else if("return" in data){
        if(!validMix(mix))selected.delete(customId);
        editMix(false);
        if(!selected.has(active)){active=selected.size?[...selected.keys()][0]:0;}
        if(!multiple&&!selected.size)selected.set(active,1);
        refresh();
      }else if("remainder" in data)alter("stems",mix[mixIndex]+remaining());
      else if("step" in data){
        const group=b.parentElement.dataset.stepFor;
        alter(group,(group==="qty"?selected.get(active)||0:mix[mixIndex])+(+data.step));
      }else if("confirm" in data)submit(data.confirm);
    });
    d.addEventListener("input",e=>{
      const input=e.target,group=input.parentElement.dataset.stepFor;
      if(!group||input.value==="")return;
      alter(group,input.valueAsNumber);
      input.value=group==="qty"?selected.get(active)||0:mix[mixIndex];
    });
    d.addEventListener("focusout",e=>{
      const group=e.target.parentElement?.dataset.stepFor;
      if(group&&e.target.tagName==="INPUT")e.target.value=group==="qty"?selected.get(active)||0:mix[mixIndex];
    });
    d.addEventListener("focusin",e=>{if(e.target.tagName==="INPUT")e.target.select()});
    d.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();e.target.blur();}});
    d.addEventListener("close",()=>{if(!d.dataset.confirmed&&touched&&rows().length)onSelect?.(p.id,selected.has(active)&&!(active===customId&&!validMix(mix))?current():all[key(rows()[0])])},{once:true});
    window.addEventListener("offer-policy-change",refresh);
    d.addEventListener("close",()=>window.removeEventListener("offer-policy-change",refresh),{once:true});
    editMix(active===customId);
    refresh();d.showModal();scroll.scrollTop=0;
    if((preselected||draft?.touched)&&active!==customId){
      const selectedChip=find('[data-color][aria-pressed="true"]');
      if(selectedChip&&selectedChip.getBoundingClientRect().bottom>scroll.getBoundingClientRect().bottom)
        scroll.scrollTop+=selectedChip.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight/2;
    }
  }

  function pendingCode(d){
    return !isEnglish&&/^[A-Z0-9_-]{3,32}$/.test(d.dataset.voucher||"")?d.dataset.voucher:"";
  }
  // The picker, cart, text message and PNG use the same quote.
  function priceOrder(lines,requested=""){
    const count=totalQty(lines),stemCount=bundleCount(lines);
    if(appliedCoupon?.expiresAt&&Date.now()>=appliedCoupon.expiresAt)appliedCoupon=null;
    const coupon=isEnglish?null:appliedCoupon;
    const pending=coupon?"":requested;
    let total=0,totalCents=0,needsQuote=false;
    const list=lines.map((line,i)=>{
      const p=byId[line.id],price=linePrice(line,stemCount),src=photo(p,line);
      const spec=nameOf(p,line)+recipe(line),sku=p.variants?.[line.color]?.[line.variant]?.sku;
      if(!price)needsQuote=true;
      else {total+=price*line.qty;totalCents+=priceInCents(price)*line.qty;}

      return {line,p,price,src,spec,sku,i};
    });
    const estimate=domesticOffer(total,count,coupon,stemCount);
    const subtotal=needsQuote&&!total?t("Hỏi giá","Ask shop"):isEnglish?currencyFormatter.format(totalCents/100):money(total);
    const final=needsQuote?t("Chờ báo giá","Ask shop"):isEnglish?subtotal:money(estimate.total);
    const message=[needsQuote?t("Chào Quỳnh Thỏ, mình muốn hỏi giá các mẫu sau","Hi Quỳnh Thỏ, could you quote these items?"):t("Chào Quỳnh Thỏ, mình muốn đặt:","Hi Quỳnh Thỏ, I'd like to order:"),
      ...list.map(({p,line,spec,sku})=>"- "+p.name+" ("+spec+(sku?" · SKU "+sku:"")+") × "+line.qty),
      ...(needsQuote&&!total?[]:isEnglish?["Subtotal: "+subtotal+(needsQuote?" (priced items only)":"")]:domesticSummary(total,count,needsQuote,coupon,stemCount)),
      ...(pending?["Nhờ shop kiểm tra mã "+pending]:[]),
      t("Shop xác nhận đơn giúp mình nhé.","Please confirm availability and shipping.")].join("\n");
    return {lines,total,totalCents,count,stemCount,needsQuote,list,estimate,subtotal,final,message,coupon,pending};
  }
  function billButton(attrs=""){
    return `<button type="button" class="qt-create-bill" ${attrs}>${ico("bill")}${t("Tạo ảnh bill","Create bill image")}</button>`;
  }
  const lineKey=l=>JSON.stringify([l.id,l.color,l.variant,l.mix]);
  let activeReview;
  function orderReview(direct){
    if(!direct)loadCart();
    const d=activeReview?.open?activeReview:chooserDialog();
    const omitted=d.omitted??=new Set();
    const allLines=direct||cart,lines=allLines.filter(l=>!omitted.has(lineKey(l)));
    const stemCount=bundleCount(lines),count=totalQty(lines);
    if(d!==activeReview){
      const sync=()=>{if(d.open)orderReview(direct)};
      window.addEventListener("offer-policy-change",sync);
      window.addEventListener("pageshow",sync);
      d.addEventListener("close",()=>{
        window.removeEventListener("offer-policy-change",sync);
        window.removeEventListener("pageshow",sync);
      },{once:true});
    }
    activeReview=d;
    const caption=direct?t("Xác nhận đơn hàng","Review order"):t("Giỏ hàng","Cart");
    const head=`<div class="qt-review-head"><h2 id="qt-sheet-name">${caption}${allLines.length?' ('+totalQty(allLines)+')':''}</h2>${button("close",closeLabel(),"data-dismiss")}</div>`;
    d.classList.add("qt-review");
    if(!allLines.length){
      d.innerHTML=head+`<div class="qt-empty">${ico("cart")}<b>${t("Giỏ hàng đang trống","Your cart is empty")}</b><a href="./#catalog">${t("Xem sản phẩm","Shop products")}</a></div>`;
      if(!d.open)d.showModal();return;
    }
    const order=priceOrder(lines,pendingCode(d));
    const {total,totalCents,needsQuote,list,estimate,subtotal,final,message,coupon,pending}=order;
    const display=allLines.map((line,i)=>{
      const p=byId[line.id],selected=!omitted.has(lineKey(line));
      return {line,p,selected,i,src:photo(p,line),spec:nameOf(p,line)+recipe(line),price:linePrice(line,selected?stemCount:0)};
    });
    const rows=display.map(({line,p,price,src,spec,i,selected})=>`<article class="qt-order-row ${direct?"":"qt-pick-row"} ${selected?"":"qt-skipped"}">
      ${direct?"":`<input type="checkbox" aria-label="${t("Chọn","Select")} ${p.name} · ${spec}" data-tick="${i}" ${selected?"checked":""}>`}
      <button data-zoom-src="${src}" aria-label="${nameOf(p,line)}"><img src="${src}" alt=""></button>
      <div><a href="${productLink(p.id)}">${p.name}</a><span>${spec}</span>
        <div class="qt-row"><b>${pretty(price)}</b><div class="qt-step"><button data-item="${i}" data-inc="-1" aria-label="${t('Giảm số lượng','Decrease quantity')}" ${direct&&line.qty===1?'disabled':''}>−</button><span>${line.qty}</span><button data-item="${i}" data-inc="1" aria-label="${t('Tăng số lượng','Increase quantity')}" ${line.qty>=99?'disabled':''}>+</button></div></div>
      </div></article>`).join("");
    const currentScroll=d.querySelector(".qt-scroll")?.scrollTop||0;
    d.innerHTML=head+`<div class="qt-scroll">
      ${direct?"":`<label class="qt-tick-all"><input type="checkbox" data-all ${lines.length===allLines.length?"checked":""}>${t("Chọn tất cả","Select all")}<small>${t("Đã chọn ","Selected ")}${count}/${totalQty(allLines)}</small></label>`}
      <div class="qt-order-list">${rows}</div>
      ${lines.length?nextBenefit(lines,count,stemCount,coupon,needsQuote):""}
      ${stemCount?`<div class="qt-rate">${stemCount>=(offerPolicy.wholesaleFrom||10)?t(stemCount+" bó × "+money(offerPolicy.wholesale||17000)+" · Giảm thêm 10% · Miễn ship SPX",stemCount+" wholesale bundles"):t("Thêm "+((offerPolicy.wholesaleFrom||10)-stemCount)+" bó kẽm nhung để có giá sỉ",((offerPolicy.wholesaleFrom||10)-stemCount)+" more bundles for wholesale")}</div>`:""}
      <div class="qt-receipt" ${lines.length?"":"hidden"}>
        <div class="qt-row"><span>${needsQuote&&total?t("Mẫu đã có giá","Priced items"):t("Tiền hàng","Subtotal")}</span><b>${subtotal}</b></div>
        <div class="qt-row"><span>${t("Vận chuyển SPX","Shipping")}</span><b>${isEnglish?"Ask shop":estimate.shipping?money(estimate.shipping):"Miễn phí"}</b></div>
        ${!isEnglish&&estimate.discount?`<div class="qt-row qt-discount"><span>Giảm giá</span><b>−${money(estimate.discount)}</b></div>`:""}
        ${!isEnglish&&!needsQuote&&estimate.savings?`<div class="qt-rate">Bạn tiết kiệm ${money(estimate.savings)} ${!estimate.shipping&&offerPolicy.shipping?"<small>(gồm phí ship)</small>":""}</div>`:""}
        ${isEnglish?shippingQuote():`<details class="qt-code" ${coupon||pending?"open":""}><summary>Mã giảm giá ${coupon?.code||pending}</summary><form id="coupon-form"><input placeholder="Nhập mã" aria-label="Mã giảm giá" maxlength="32" pattern="[A-Za-z0-9_\\-]{3,32}" required><button>Áp dụng</button>${coupon||pending?'<button type="button" data-remove-code>Bỏ mã</button>':""}</form><small role="status">${pending?"Chưa kết nối được với shop. Mã sẽ được gửi kèm đơn để shop xác nhận.":coupon?"Giảm "+coupon.percent+"% · Áp dụng mức giảm cao hơn giữa mã và ưu đãi số lượng.":""}</small></details>`}
        ${!direct&&!isEnglish?`<details class="qt-code"><summary>Gợi ý mua thêm và ưu đãi</summary>${offerProgress(count,total)}</details>`:""}
        <div class="bio-backup">${copyNumber()}</div>
      </div>
    </div><div class="qt-foot qt-checkout">
      <div class="qt-row" aria-live="polite"><b>${!count?t("Chọn sản phẩm để xem giá","Select items to see the price"):t("Tổng dự kiến","Subtotal")}</b><strong class="qt-price">${count?final:""}</strong></div>
      <div ${count?"":"hidden"}>
        ${billButton('id="view-cart-bill"')}
        <textarea readonly hidden data-order-text></textarea>
        <div class="qt-send">${contacts()}<button data-copy-order>${t("Sao chép đơn","Copy order")}</button></div>
        <small role="status">${t("Chạm Zalo để sao chép đơn, rồi dán vào tin nhắn.","Use WhatsApp to confirm shipping with the shop.")}</small>
      </div>
    </div>`;
    const find=q=>d.querySelector(q);
    bindContacts(d,()=>message);
    connectShippingQuote(d,()=>message);
    if(!direct){
      const all=find("[data-all]");
      all.indeterminate=lines.length>0&&lines.length<allLines.length;
      all.onchange=()=>{
        omitted.clear();
        if(!all.checked)allLines.forEach(l=>omitted.add(lineKey(l)));
        orderReview();
      };
      d.querySelectorAll("[data-tick]").forEach(input=>input.onchange=()=>{
        const id=lineKey(allLines[+input.dataset.tick]);
        if(input.checked)omitted.delete(id);else omitted.add(id);
        orderReview();
      });
    }
    d.querySelectorAll("[data-q],[data-item]").forEach(btn=>btn.onclick=()=>{
      const line=btn.hasAttribute("data-item")?allLines[+btn.dataset.item]:lines[+btn.dataset.q];
      const n=line.qty+Number(btn.dataset.inc);
      if(n>99||n<0||direct&&n===0)return;
      omitted.delete(lineKey(line));
      if(n===0)allLines.splice(allLines.indexOf(line),1);else line.qty=n;
      if(!direct)saveCart();
      orderReview(direct);
    });
    find("#coupon-form")?.addEventListener("submit",async e=>{
      e.preventDefault();
      const form=e.target,code=form.querySelector("input").value.trim().toUpperCase(),status=form.nextElementSibling;
      if(!/^[A-Z0-9_-]{3,32}$/.test(code))return;
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
      function invalid(){
        if(pending){
          delete d.dataset.voucher;
          orderReview(direct);
          find(".qt-code").open=true;
          find("#coupon-form input").value=code;
        }
        find("#coupon-form").nextElementSibling.textContent="Mã không hợp lệ hoặc đã hết hạn.";
      }
      const submit=form.querySelector("button");submit.disabled=true;
      status.textContent="Đang kiểm tra mã…";
      try{
        const response=await fetch(bioCatalog.coupons,{method:"POST",headers:{"Content-Type":"text/plain"},
          body:JSON.stringify({code}),credentials:"omit",referrerPolicy:"strict-origin",signal:controller.signal});
        if(!d.open||!form.isConnected)return;
        if(response.status===400){invalid();return}
        if(!response.ok)throw Error("unavailable");
        const result=await response.json();
        if(!d.open||!form.isConnected)return;
        if(result.valid===false){invalid();return}
        if(result.expiresAt!=null&&(!Number.isSafeInteger(result.expiresAt)||result.expiresAt<=Date.now())){invalid();return}
        if(result.valid!==true||result.code!==code||!Number.isInteger(result.percent)||result.percent<1||result.percent>100)throw Error("bad response");
        delete d.dataset.voucher;appliedCoupon={code,percent:result.percent,expiresAt:result.expiresAt??null};orderReview(direct);
      }catch{
        if(!d.open||!form.isConnected)return;
        if(coupon){status.textContent="Chưa kiểm tra được mã mới. Mã đã áp dụng vẫn được giữ.";return}
        d.dataset.voucher=code;orderReview(direct);
      }finally{clearTimeout(timer);submit.disabled=false}
    });
    find("[data-remove-code]")?.addEventListener("click",()=>{delete d.dataset.voucher;appliedCoupon=null;orderReview(direct)});
    find("[data-copy-order]").onclick=async()=>{
      try{await navigator.clipboard.writeText(message);find(".qt-foot small").textContent=t("Đã sao chép đơn. Mở Zalo và dán vào tin nhắn.","Order copied. Paste it in chat.");}
      catch{const field=find("[data-order-text]");field.hidden=false;field.value=message;field.select()}
    };
    find("#view-cart-bill").onclick=e=>{if(count)showBillImage(order,e.currentTarget)};
    if(!d.open)d.showModal();
    find(".qt-scroll").scrollTop=currentScroll;
  }
  return {purchasePage,choose,orderReview,contacts,quickAdd};
})();

