(()=>{
 const lang=shopLanguage,t=(vi,en)=>isEnglish?en:vi;
 if(isEnglish)document.querySelectorAll("[data-english]").forEach(el=>el.textContent=el.dataset.english);
 if(productKey==="mochi-flower")location.replace("/qua-tang.html?product=mochi-flower#featured-title");
 const icons={
  zalo:'<path d="M3 11a9 8 0 1 1 5 7.2L3 20l1.3-4.8A8 8 0 0 1 3 11Z"/><path d="M9 8h6l-6 6h6"/>',
  whatsapp:'<path d="M3 21l1.1-4.7a9.3 9.3 0 1 1 3 3.5Z"/><path d="M8 6.5q1-.5 2 2l-1 1.8 3.9 4.1 2.2-1q3 1.4 2.5 2.3c-1.6 5-13-4.3-9.6-9.2Z"/>',
  shopee:'<path d="M4 7h16l1 14H3Z"/><path d="M8.5 7a3.5 3.5 0 1 1 7 0m-.8 4c-4-2-7 1.5-2.4 2.6 5 1 1.9 5-2.8 2.6"/>',
  gift:'<path d="M3 9h18v4H3zm2 4v8h14v-8M12 9v12M12 9c-7 0-8-6-4-6 2 0 3 3 4 6 1-3 2-6 4-6 4 0 3 6-4 6Z"/>',
  home:'<path d="M2 11 12 3l10 8m-17-2v12h5v-7h4v7h5V9"/>',
  grid:'<path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z"/>',
  cart:'<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/>',
  share:'<path d="M3 20c1-8 4-12 11-13V3l8 8-8 7v-4c-5 0-8 2-11 6Z"/>'
 };
 const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
 document.querySelectorAll(".bio-links a").forEach((a,i)=>a.insertAdjacentHTML("afterbegin",icon(["zalo","whatsapp","shopee","gift"][i])));
 document.querySelectorAll(".bio-dock>*").forEach((a,i)=>a.insertAdjacentHTML("afterbegin",icon(["home","grid","cart","zalo","whatsapp"][i])));
 document.querySelector(".bio-dock [data-cart]")?.insertAdjacentHTML("beforeend",'<b data-qt-count hidden></b>');
 document.querySelector(".cart-trigger")?.insertAdjacentHTML("afterbegin",icon("cart"));
 document.querySelector("[data-bio-share]")?.insertAdjacentHTML("afterbegin",icon("share"));
 cartCount();
 if(isEnglish){
   const offers=document.querySelector(".delivery-offer");
   if(offers)offers.innerHTML="<span>International shipping</span><span>Choose a country for a quote on WhatsApp</span><span hidden></span>";
   for(const a of document.querySelectorAll('.bio-g,.bio-extra a,.logo,.bio-dock a:not(.nav-zalo):not(.nav-wa)')){
     const u=new URL(a.href); u.searchParams.set('lang','en');a.href=u.href;
   }
   for(const selectors of [[".bio-z",".bio-w"],[".nav-zalo",".nav-wa"]]){
     const a=document.querySelector(selectors[0]),b=document.querySelector(selectors[1]);
     if(a&&b)a.before(b);
   }
   const ribbon=document.querySelector(".ribbon span");if(ribbon)ribbon.textContent="CHENILLE FLOWERS · HANDMADE GIFTS";
   const nav=document.querySelector(".ribbon a");if(nav){nav.textContent="WhatsApp";nav.href=internationalChat}
 }
 const simpleCopy=async(value,field,status)=>{
   try{await navigator.clipboard.writeText(value);status.textContent=t("Đã sao chép","Copied")}
   catch{
     field.hidden=false;field.focus();field.select();
     let ok=false;try{ok=document.execCommand("copy")}catch{}
     status.textContent=ok?t("Đã sao chép","Copied"):t("Nhấn giữ để sao chép.","Touch and hold to copy.");
   }
 };
 document.querySelector("[data-bio-share]")?.addEventListener("click",()=>{
   const url=location.origin+"/";
   showDialog(t("Chia sẻ cửa hàng","Share store"),'<div class="bio-share"><img alt="QR Quỳnh Thỏ" src="qr/bio.png"><input readonly><button class="primary">'+t("Sao chép link","Copy link")+'</button><a download="quynh-tho-qr.png" href="/qr/bio.png">'+t("Lưu mã QR","Save QR")+'</a><small role="status"></small></div>');
   const field=content.querySelector(".bio-share input");field.value=url;
   content.querySelector(".bio-share button").onclick=()=>simpleCopy(url,field,content.querySelector(".bio-share small"));
 });
 function help(a){
   const name=a?.hostname==="wa.me"?"WhatsApp":"Zalo";
   const d=document.createElement("dialog");d.className="bio-help";
   const msg=a?.bioMessage?.()||"";
   d.innerHTML='<header><strong>'+t("Liên hệ qua ","Contact via ")+name+'</strong><button aria-label="'+t("Đóng","Close")+'">×</button></header><p>'+t("Nếu ứng dụng không mở, sao chép số rồi tìm Quỳnh Thỏ trong ","If the app doesn’t open, copy the number and find us on ")+name+'.</p><div><input aria-label="'+t("Số điện thoại","Phone")+'" readonly value="+84399865463"><button data-number>'+t("Sao chép số","Copy number")+'</button></div>'+(msg?'<textarea readonly rows="4"></textarea><button data-text>'+t("Sao chép nội dung","Copy message")+'</button>':'')+'<small role="status"></small><a>'+t("Mở ","Open ")+name+'</a>';
   const status=d.querySelector("small");
   const phone=d.querySelector("input");
   d.querySelector("[data-number]").onclick=()=>simpleCopy(phone.value,phone,status);
   if(msg){const field=d.querySelector("textarea");field.value=msg;d.querySelector("[data-text]").onclick=()=>simpleCopy(msg,field,status)}
   d.querySelector("a").href=a?.href||"https://zalo.me/0399865463";
   d.querySelector("header button").onclick=()=>d.close();
   d.addEventListener("close",()=>d.remove(),{once:true});
   document.body.append(d);d.showModal();
 }
 let timer;
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clearTimeout(timer)});
 document.addEventListener("click",event=>{
   const a=event.target.closest("a[href]");if(!a)return;
   const chan={"zalo.me":"zalo","wa.me":"whatsapp","s.shopee.vn":"shopee"}[a.hostname]||
     (a.origin===location.origin&&(a.closest(".grid,.recent-grid,.qt-order-row")||a.hash==="#catalog")?"web":null);
   if(!chan)return;
   if(bioCatalog.main&&(chan==="web"||chan==="shopee"))trackEvent(chan,"home");
   window.bioV20Record?.("bio_channel_click",{channel:chan});
   window.bioDailyRecord?.("bio_channel_click",{channel:chan});
   if(!["zalo","whatsapp"].includes(chan)||a.closest(".bio-help"))return;
   clearTimeout(timer);
   timer=setTimeout(()=>{if(!document.hidden&&a.isConnected&&!document.querySelector(".bio-help[open]"))help(a)},1700);
 },true);
 if(page.get("contact")==="zalo")help();
 document.addEventListener("error",event=>{
   const img=event.target;if(img.tagName!=="IMG"||!img.src.startsWith("https://quynh-tho-handmade."))return;
   img.src="/assets/brand.webp";
 },true);
 if(bioCatalog.main)return;
 // Existing anonymous visitor counter, with a daily rotating ID.
const V20_TEST_KEY='qt_bio_v20_diagnostic_enabled',V20_LOG_KEY='qt_bio_v20_diagnostic_counts';
function v20MetricKey(name,params){if(name==='bio_channel_click'&&['web','shopee','zalo','whatsapp'].includes(params.channel))return 'click.'+params.channel;if(['bio_zalo_handoff_attempt','bio_zalo_page_hidden','bio_zalo_still_visible'].includes(name)&&['app','chrome','https','web'].includes(params.method)){const group=name==='bio_zalo_handoff_attempt'?'attempt':name==='bio_zalo_page_hidden'?'hidden':'visible';const platform=['android','ios','other'].includes(params.platform)?params.platform:'other';return group+'.'+params.method+'.'+platform}if(name==='bio_zalo_copy'&&['phone','url'].includes(params.kind))return 'copy.'+params.kind;return null}
function updateV20Counts(raw,key,day){const result=raw&&raw.version===1&&raw.days&&typeof raw.days==='object'?raw:{version:1,days:{}};if(!key||!/^\d{4}-\d{2}-\d{2}$/.test(day))return result;const days={...result.days};const today={...(days[day]||{})};const n=Number(today[key]);today[key]=Math.min(1000000000,Number.isFinite(n)&&n>=0?Math.floor(n)+1:1);days[day]=today;const keep=Object.keys(days).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-31);return {version:1,days:Object.fromEntries(keep.map(d=>[d,days[d]]))}}
window.bioV20Record=function(name,params){const key=v20MetricKey(name,params);if(!key)return;try{if(localStorage.getItem(V20_TEST_KEY)!=='yes')return;const day=new Date(Date.now()+25200000).toISOString().slice(0,10);const next=updateV20Counts(JSON.parse(localStorage.getItem(V20_LOG_KEY)||'null'),key,day);localStorage.setItem(V20_LOG_KEY,JSON.stringify(next))}catch{}};
const DAILY_URL='https://quynh-tho-analytics.onrender.com',DAILY_KEY='qt_daily_visitor_v1';
let dailyIdentity=null,dailyLast=null,dailySequence=0,dailyApplied=0;
function dailyVN(){return new Date(Date.now()+25200000).toISOString().slice(0,10)}
function randomDailyID(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}
function dailyVisitor(){const day=dailyVN();if(dailyIdentity?.day===day)return dailyIdentity;let old=null;try{old=JSON.parse(localStorage.getItem(DAILY_KEY)||'null')}catch{}if(old?.day===day&&/^[a-f0-9]{32}$/.test(old.visitor)){dailyIdentity=old;return old}dailyIdentity={day,visitor:randomDailyID()};try{localStorage.setItem(DAILY_KEY,JSON.stringify(dailyIdentity))}catch{}return dailyIdentity}
function validDaily(s){return s?.day===dailyVN()&&Number.isSafeInteger(s.visitors)&&s.visitors>=0&&['web','shopee','zalo','whatsapp'].every(k=>Number.isSafeInteger(s.clicks?.[k])&&s.clicks[k]>=0)}
function showDaily(s,seq){if(seq<dailyApplied||!validDaily(s))return;dailyApplied=seq;dailyLast=s;const fmt=new Intl.NumberFormat(lang==='en'?'en-US':'vi-VN');document.getElementById('daily-visitors').textContent=fmt.format(s.visitors);for(const k of ['web','shopee','zalo','whatsapp'])document.getElementById('daily-'+k).textContent=fmt.format(s.clicks[k]);document.getElementById('daily-traffic-status').textContent=lang==='en'?'Estimated unique browsers · channel clicks · temporary server counters':'Ước tính trình duyệt riêng · lượt bấm từng kênh · bộ đếm tạm thời'}
function dailyUnavailable(){if(dailyLast&&dailyLast.day===dailyVN())return;document.getElementById('daily-traffic-status').textContent=lang==='en'?'Statistics unavailable; retrying later.':'Chưa kết nối được thống kê.';for(const k of ['visitors','web','shopee','zalo','whatsapp'])document.getElementById('daily-'+k).textContent='—'}
async function sendDaily(kind,channel){const seq=++dailySequence;try{const data={...dailyVisitor(),kind};if(kind==='click'){data.channel=channel;data.event=randomDailyID()}const r=await fetch(DAILY_URL+'/event',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(data),keepalive:true,credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('counter');showDaily(await r.json(),seq)}catch{dailyUnavailable()}}
window.bioDailyRecord=(name,params)=>{if(name==='bio_channel_click'&&['web','shopee','zalo','whatsapp'].includes(params.channel))sendDaily('click',params.channel)};
async function refreshDaily(){const seq=++dailySequence;try{const r=await fetch(DAILY_URL+'/stats',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('counter');showDaily(await r.json(),seq)}catch{dailyUnavailable()}}
sendDaily('visit');setInterval(()=>{if(!document.hidden){if(dailyIdentity?.day!==dailyVN())sendDaily('visit');else refreshDaily()}},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(dailyIdentity?.day!==dailyVN())sendDaily('visit');else refreshDaily()}});
})();
