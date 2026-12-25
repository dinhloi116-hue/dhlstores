const MiniV20=(function core(){
const bands=[["all","Tất cả","All",0,Infinity],["low","Dưới 30K","Under 30K",0,30000],["mid","30–49K","30–49K",30000,50000],["high","Từ 50K","50K+",50000,Infinity]];
const match=(p,id)=>{const b=bands.find(x=>x[0]===id)||bands[0];return Number.isFinite(p.price)&&p.price>=b[3]&&p.price<b[4]};
const ordered=list=>[...list].sort((a,b)=>(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0)||b.id.localeCompare(a.id,undefined,{numeric:true}));
const clips=list=>ordered(list).filter(p=>typeof p.video==="string"&&/^\/videos\/[\w.-]+\.mp4$/.test(p.video));
const count=(raw,list)=>list.reduce((n,p)=>n+(Number.isSafeInteger(raw?.[p.id])&&raw[p.id]>0?raw[p.id]:0),0);
const next=(i,d,n)=>Math.max(0,Math.min(n-1,i+d)),swipe=(dx,dy)=>Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)*1.3?(dy<0?1:-1):0;
return{bands,match,ordered,clips,count,next,swipe}})();
(function app(C){
"use strict";
const en=document.documentElement.lang==="en",list=en?(typeof EN_PRODUCTS==="undefined"?[]:EN_PRODUCTS):(typeof PRODUCTS==="undefined"?[]:PRODUCTS);
if(!list.length||!window.MiniDecorV19||typeof MiniV19==="undefined")return;
const $=id=>document.getElementById(id),grid=$(en?"enGrid":"products"),home=!!grid&&/^\/(?:en\/)?$/.test(location.pathname),current=list.find(p=>p.url.replace(/\/$/,"")===location.pathname.replace(/\/$/,""));
if(!home&&!current||document.body.classList.contains("v20-active"))return;
const t=(v,e)=>en?e:v,mk=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n},btn=(txt,cls)=>{const b=mk("button",cls,txt);b.type="button";return b},money=n=>n.toLocaleString(en?"en-US":"vi-VN")+(en?" VND":"đ"),read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},favorites=()=>{const f=read("minidecor-favorites",[]);return Array.isArray(f)?f:[]},cartCount=()=>C.count(read("minidecor-cart",{}),list),videos=C.clips(list),homeUrl=en?"/en/":"/",search=$("search"),catalog=en?grid:$("catalog"),img=p=>{const n=mk("img");n.loading="lazy";n.src=(window.shopPhoto||String)(p.image);n.alt=p.name;n.width=n.height=1000;n.loading="lazy";return n};
document.body.classList.add("v20-active",home?"v20-home":"v20-detail");
let price="all",enFav=false,priceButtons=[],filterStatus;
const paths={home:"M3 10 12 3l9 7v10h-6v-6H9v6H3z",collection:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",video:"M4 4h16v16H4z M10 8l6 4-6 4z",heart:"M20.8 8.5c0 4.4-8.8 9.5-8.8 9.5S3.2 12.9 3.2 8.5a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2z",cart:"M4 7h16l-1 14H5z M8 9V6a4 4 0 0 1 8 0v3"};
function icon(k){const s=document.createElementNS("http://www.w3.org/2000/svg","svg"),p=document.createElementNS("http://www.w3.org/2000/svg","path");for(const [k,v] of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"1.7","stroke-linejoin":"round","stroke-linecap":"round","aria-hidden":"true"}))s.setAttribute(k,v);p.setAttribute("d",paths[k]);s.append(p);return s}
const nav=mk("nav","v20-nav"),navButtons={},labels={home:t("Trang chủ","Home"),collection:t("Bộ sưu tập","Collections"),video:"Video",heart:t("Yêu thích","Saved"),cart:t("Giỏ hàng","Cart")};nav.setAttribute("aria-label",t("Điều hướng mua sắm","Shopping navigation"));
for(const k of Object.keys(labels)){const b=btn("","v20-nav-item"),slot=mk("span","v20-icon");slot.append(icon(k));if(k==="cart"){const badge=mk("span","v20-count","0");badge.id="v20CartCount";slot.append(badge)}b.append(slot,mk("span","v20-nav-label",labels[k]));b.setAttribute("aria-label",labels[k]);navButtons[k]=b;nav.append(b)}document.body.append(nav);
function mark(k){for(const [id,b] of Object.entries(navButtons)){if(id===k)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}}
function sync(){const countNode=$(en?"cartCount":"count"),n=countNode?Number(countNode.textContent)||0:cartCount(),b=$("v20CartCount");b.textContent=n>99?"99+":String(n);b.hidden=n===0;navButtons.cart.setAttribute("aria-label",labels.cart+" ("+n+")")}
const countNode=$(en?"cartCount":"count");if(countNode)new MutationObserver(sync).observe(countNode,{childList:true,characterData:true,subtree:true});window.addEventListener("storage",sync);window.addEventListener("pageshow",sync);sync();mark(home?"home":"collection");
function rerender(){if(en)search?.dispatchEvent(new Event("input",{bubbles:true}));else if(typeof renderProducts==="function")renderProducts()}
function setFav(on){if(en)enFav=on;else if(typeof favOnly!=="undefined"){favOnly=on;if(typeof updateFavFilter==="function")updateFavFilter()}}
function paintPrice(){for(const [b,id] of priceButtons)b.setAttribute("aria-pressed",String(id===price));if(filterStatus)filterStatus.textContent=price==="all"?"":t("Đang lọc: ","Filter: ")+C.bands.find(x=>x[0]===price)[en?2:1]}
function reset(skipBrowse=false,keepSearch=false){if(!skipBrowse)window.decorBrowse?.reset();setFav(false);price="all";paintPrice();if(search&&!keepSearch)search.value="";if(!en&&typeof category!=="undefined")category="Tất cả"}
function scrollCatalog(){catalog?.scrollIntoView({block:"start",behavior:"smooth"})}
function showFav(){if(!home){location.href=homeUrl+"?view=favorites";return}reset(true);setFav(true);window.decorBrowse?.reset(true);rerender();mark("heart");scrollCatalog()}
navButtons.home.onclick=()=>{if(!home){location.href=homeUrl;return}reset();rerender();mark("home");window.scrollTo({top:0,behavior:"smooth"})};
navButtons.collection.onclick=()=>{if(!home){location.href=homeUrl+"#v20Collections";return}reset();rerender();mark("collection");document.querySelector(".md-family")?.scrollIntoView({block:"start",behavior:"smooth"})};
navButtons.heart.onclick=showFav;navButtons.cart.onclick=()=>window.MiniDecorV19.openCart();navButtons.video.onclick=()=>openVideos(current?.id);navButtons.video.disabled=!videos.length;
if(home){
window.miniFilterV20=p=>(!window.decorBrowse||window.decorBrowse.matches(p))&&C.match(p,price)&&(!enFav||favorites().includes(p.id));
const quick=mk("section","v20-pricebar"),row=mk("div","v20-chips");filterStatus=mk("span","v20-filter-status");filterStatus.setAttribute("role","status");for(const band of C.bands){const b=btn(band[en?2:1],"v20-chip");b.onclick=()=>{price=band[0];paintPrice();rerender();mark("collection");scrollCatalog()};priceButtons.push([b,band[0]]);row.append(b)}quick.append(mk("strong","",t("Lọc nhanh theo giá","Quick price filters")),row,filterStatus);(document.querySelector(en?".catalog-head":".catalog-head-v12")||grid).before(quick);paintPrice();
const family=document.querySelector(".md-family");if(family){family.id="v20Collections";const h=family.querySelector("h2");if(h)h.textContent=t("Bộ sưu tập nổi bật","Featured collections");family.addEventListener("click",e=>{const a=e.target.closest("[data-md-filter]");if(!a)return;reset();mark("collection");if(a.tagName==="BUTTON"){rerender()}},true)}
if(!en)$("favFilter")?.addEventListener("click",()=>mark(typeof favOnly!=="undefined"&&favOnly?"heart":"collection"));
function rail(title,action,handler){const sec=mk("section","v20-arrivals"),head=mk("div","v20-section-head"),all=btn(action,"v20-text-btn"),r=mk("div","v20-arrival-rail");all.onclick=handler;head.append(mk("h2","",title),all);sec.append(head,r);return{sec,r}}
const a=rail(t("Hàng mới về","New arrivals"),t("Xem tất cả","View all"),()=>{reset();if(!en&&$("sort"))$("sort").value="new";rerender();mark("collection");scrollCatalog()});
for(const p of C.ordered(list.filter(p=>!p.productGroup||p.groupRepresentative)).slice(0,4)){const x=mk("a","v20-arrival");x.href=p.url;x.append(img(p.groupImage?{...p,image:p.groupImage}:p),mk("b","v19-price",p.productGroup?money(p.price)+" – "+money(p.groupPriceMax):money(p.price)),mk("strong","",p.groupTitle||MiniV19.short(p)));a.r.append(x)}(document.querySelector(en?".sticky":".v13-search-sticky")||quick).before(a.sec);
if(videos.length){const a=rail(t("Video thực tế","Product videos"),t("Xem video","Watch videos"),()=>openVideos());for(const p of videos){const b=btn("","v20-clip-card"),pic=mk("span","v20-clip-poster");pic.append(img(p),mk("span","v20-play","▶"));b.append(pic,mk("b","v19-price",money(p.price)),mk("strong","",MiniV19.short(p)));b.onclick=()=>openVideos(p.id);a.r.append(b)}const anchor=document.querySelector(en?".card":".offers");if(anchor)anchor.before(a.sec);else grid.after(a.sec)}
function simpleHome(){
 const main=document.querySelector("main.wrap"),family=document.querySelector(".md-family"),familyGrid=family?.querySelector(".md-family-grid"),sticky=document.querySelector(en?".sticky":".v13-search-sticky");
 if(!main||!grid)return;
 document.body.classList.add("v21-simple-home");
 // Keep the actual controls and event handlers; only move them into collapsible groups.
 if(family&&sticky)family.before(sticky);
 if(familyGrid){const all=family.querySelector("button[data-md-filter]");if(all)familyGrid.prepend(all);const heading=family.querySelector("h2");if(heading)heading.textContent=t("Chọn bộ sưu tập","Collections")}
 const filters=mk("details","v21-filters"),summary=mk("summary","",t("Bộ lọc & sắp xếp","Filters & sorting")),inside=mk("div","v21-filter-body");filters.append(summary,inside);
 const title=document.querySelector(en?".catalog-head":".catalog-head-v12");
 (title||grid).before(filters);
 const pricebar=document.querySelector(".v20-pricebar");if(pricebar)inside.append(pricebar);
 const sort=$("sort");if(sort){const label=mk("label","v21-sort",t("Sắp xếp","Sort"));label.append(sort);inside.append(label)}
 for(const sel of [".grid-switch-v12",".image-tools","#imageSearchStatus","#toolbarV9","#categories",".v17-bar"]){const n=document.querySelector(sel);if(n)inside.append(n)}
 if(en){const layout=mk("div","v21-layout");for(const id of ["cols2","cols3"]){const n=$(id);if(n)layout.append(n)}if(layout.childElementCount)inside.append(layout)}
 if(title){const h=title.querySelector("h2");if(h){if(en)h.textContent="All products";else{const result=$("resultCount");h.textContent="Tất cả sản phẩm ";if(result)h.append(result)}}}
 const more=mk("details","v21-more"),moreBody=mk("div","v21-more-body");more.append(mk("summary","",t("Khám phá thêm · Combo, video, hàng mới","Explore more · Bundles, videos, new arrivals")),moreBody);
 const target=en?grid:(catalog||grid);target.after(more);
 // V17's selected-items summary remains outside the collapsed panel.
 const selected=main.querySelector(".v17-summary");if(selected)grid.after(selected);
 const moveMore=()=>{for(const n of [...main.querySelectorAll(".v20-arrivals,.v19-section,.combo-panel,.v10-featured,.offers")])if(!moreBody.contains(n))moreBody.append(n)};
 moveMore();
 // A newly viewed item can create a history panel after initial page load.
 const watch=new MutationObserver(moveMore);watch.observe(main,{childList:true});
 const options=mk("details","v21-more v21-options"),ob=mk("div","v21-option-body");options.append(mk("summary","",t("Tiện ích cửa hàng","Shop options")),ob);more.after(options);
 for(const n of [document.querySelector(".nav .v14-theme"),$("theme"),document.querySelector(".nav .lookup-trigger"),$("installApp"),document.querySelector(".v14-contact-open"),document.querySelector(".v16-intl")])if(n)ob.append(n);
 const appHint=document.querySelector(".v10-app-hint");if(appHint)ob.append(appHint);
 if(!ob.childElementCount)options.hidden=true;
 // Keep direct contact links at top; the navigation bar already provides cart and saved items.
 const contact=main.querySelector(en?".contactbar":".contact-priority");if(contact&&sticky)sticky.before(contact);
}
simpleHome();
window.decorBrowse?.mount({clear:keepSearch=>{reset(true,keepSearch);if(!en&&typeof imageScores!=="undefined"&&imageScores)$("clearImage")?.click()},render:()=>{rerender();if(!en)window.MiniV17Selection?.refresh()}});
if(new URLSearchParams(location.search).get("view")==="favorites")showFav();else if(location.hash==="#v20Collections"){mark("collection");family?.scrollIntoView()}else if(location.hash==="#catalog"||location.hash==="#enGrid")mark("collection");
}
function openVideos(id){
if(!videos.length||document.querySelector(".v20-reels[open]"))return;
let index=Math.max(0,videos.findIndex(p=>p.id===id)),muted=true,start=null,wheelAt=0;
const d=mk("dialog","v20-reels"),head=mk("div","v20-reels-head"),close=btn("×","v20-round"),counter=mk("span"),sound=btn(t("Bật tiếng","Sound on"),"v20-round v20-sound"),stage=mk("div","v20-stage"),v=mk("video","v20-vertical"),status=mk("p","v20-video-status"),controls=mk("div","v20-reel-controls"),prev=btn("↑","v20-round"),next=btn("↓","v20-round"),play=btn("Ⅱ","v20-round"),foot=mk("div","v20-reels-foot"),desc=mk("div","v20-reels-desc"),name=mk("strong"),priceEl=mk("b"),detail=mk("a","v20-reel-detail",t("Chi tiết","Details")),add=btn(t("+ Thêm giỏ","+ Add"),"v20-reel-add"),cart=btn("","v20-reel-cart");
d.setAttribute("aria-label",t("Video sản phẩm","Product video feed"));for(const [b,l] of [[close,t("Đóng","Close")],[prev,t("Video trước","Previous video")],[next,t("Video sau","Next video")],[play,t("Phát / tạm dừng","Play / pause")]])b.setAttribute("aria-label",l);counter.setAttribute("aria-live","polite");status.setAttribute("role","status");v.playsInline=true;v.loop=true;v.muted=true;v.preload="metadata";head.append(close,counter,sound);controls.append(prev,play,next);stage.append(v,controls,status);desc.append(name,priceEl,detail);foot.append(desc,add,cart);d.append(head,stage,mk("div","v20-swipe-hint",t("Vuốt lên / xuống để đổi video","Swipe up / down for more")),foot);document.body.append(d);
function cartLabel(){cart.textContent=t("Giỏ hàng","Cart")+" ("+cartCount()+")"}function available(){return window.miniStockById?.get(videos[index].id)?.status!=="out_of_stock"}
function paint(){const p=videos[index];v.pause();v.poster=(window.shopPhoto||String)(p.image,800);v.src=p.video;v.muted=muted;counter.textContent=(index+1)+" / "+videos.length;name.textContent=MiniV19.short(p);priceEl.textContent=money(p.price);detail.href=p.url;status.textContent="";add.disabled=!available();prev.disabled=index===0;next.disabled=index===videos.length-1;cartLabel();write("minidecor-viewed-v9",MiniV19.history(read("minidecor-viewed-v9",[]),p.id,list));v.play().catch(()=>{play.textContent="▶"})}
function step(n){const i=C.next(index,n,videos.length);if(i!==index){index=i;paint()}}
prev.onclick=()=>step(-1);next.onclick=()=>step(1);close.onclick=()=>d.close();sound.onclick=()=>{muted=!muted;v.muted=muted;sound.textContent=muted?t("Bật tiếng","Sound on"):t("Tắt tiếng","Mute");sound.setAttribute("aria-pressed",String(!muted))};play.onclick=()=>{if(v.paused)v.play().catch(()=>{});else v.pause()};v.addEventListener("click",play.onclick);v.addEventListener("play",()=>play.textContent="Ⅱ");v.addEventListener("pause",()=>play.textContent="▶");v.onerror=()=>status.textContent=t("Không tải được video.","Video unavailable.");
stage.addEventListener("touchstart",e=>{if(e.touches.length===1)start=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});stage.addEventListener("touchend",e=>{if(start&&e.changedTouches.length){const n=C.swipe(e.changedTouches[0].clientX-start[0],e.changedTouches[0].clientY-start[1]);if(n)step(n)}start=null},{passive:true});stage.addEventListener("touchcancel",()=>start=null);stage.addEventListener("wheel",e=>{if(Math.abs(e.deltaY)>20){e.preventDefault();const now=Date.now();if(now-wheelAt>450){wheelAt=now;step(e.deltaY>0?1:-1)}}},{passive:false});d.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();step(e.key==="ArrowDown"?1:-1)}});
add.onclick=()=>{if(window.MiniDecorV19.add(videos[index],1,true)){status.textContent=t("✓ Đã thêm vào giỏ","✓ Added to cart");sync();cartLabel()}else status.textContent=t("Không đủ hàng hoặc đã đạt giới hạn giỏ.","Unavailable or cart limit reached.")};cart.onclick=()=>{d.close();for(const q of document.querySelectorAll("dialog.v19-sheet[open]"))q.close();window.MiniDecorV19.openCart()};
const visibility=()=>{if(document.hidden)v.pause()};document.addEventListener("visibilitychange",visibility);d.addEventListener("close",()=>{document.removeEventListener("visibilitychange",visibility);v.pause();v.removeAttribute("src");v.load();d.remove();sync()},{once:true});d.showModal();paint();window.miniStockRequest?.then(()=>{if(d.open)add.disabled=!available()}).catch(()=>{});
}
window.MiniDecorV20={openVideos};
})(MiniV20);
