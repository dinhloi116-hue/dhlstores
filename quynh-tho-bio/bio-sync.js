// Storefront prices, ranking and automatic offers ship in the same Render release.
const bioCatalog=(()=>{
  const source=location.origin;
  const key="qt_render_shop_28",interval=5*60*1000;
  const aliases={"rain-lily-12":"toc","noel-wand":"gay","tree-keychain":"moc"};
  const resolve=id=>Object.prototype.hasOwnProperty.call(aliases,id)?aliases[id]:id;
  const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  for(const [legacy,newName] of [["qt_bio_v22_favorites","qt-favorites"],["qt_bio_v21_recent_products","qt-recent-products"]]){
    const list=read(legacy);
    if(Array.isArray(list)&&!read(newName))write(newName,list.map(x=>resolve(x?.id)).filter(id=>typeof id==="string"));
  }
  const pics=new Map(),pic=f=>pics.get(f)||"assets/"+f+".webp";
  const known=Object.create(null);
  const validPrice=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
  const clean=x=>typeof x==="string"&&x.length>0&&x.length<320&&!/[<>"'&\x00-\x1f]/.test(x);
  function check(data){
    if(data?.schema_version!==1||data.currency!=="VND"||!Array.isArray(data.products)||!data.products.length||data.count!==data.products.length)return null;
    const ids=new Set();
    for(const p of data.products){
      if(!p||!(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(p.id)||p.id.length>90||p.id in Object.prototype||ids.has(p.id)||!clean(p.name))return null;
      if(p.price!=null&&(!validPrice(p.price)||!validPrice(p.price_max)||p.price_max<p.price))return null;
      if(!Array.isArray(p.images)||!p.images.length||!p.images.every(url=>typeof url==="string"&&url.startsWith(source+"/assets/")&&/^[A-Za-z0-9_-]+\.webp$/.test(url.slice(source.length+8))))return null;
      ids.add(p.id);
    }
    return data;
  }
  const cached=read(key);
  let snapshot=cached?.time<=Date.now()&&Date.now()-cached.time<interval?check(cached.data):null;
  function ranking(){
    const ids=snapshot?.popular;
    return new Map(Array.isArray(ids)?ids.filter(id=>snapshot.products.some(row=>row.id===id)).map((id,i)=>[id,i]):[]);
  }
  // Apply a complete public price list atomically. Match the actual colour
  // and format, never an array offset or the lowest advertised price alone.
  function syncPrices(p,row){
    if(!p.prices||!row.price)return;
    const data=row.sale;
    const allowed=v=>validPrice(v)&&v>=row.price&&v<=row.price_max;
    if(!data||!Array.isArray(data.prices)||data.prices.length!==p.prices.length||!data.prices.every(allowed)||
       !Array.isArray(data.options)||!data.options.every(o=>o&&allowed(o.price)))return;
    const labels=p.formats||["Set nguyên liệu DIY","Làm sẵn"];
    if(data.options.length!==p.colors.length*labels.length)return;
    const updates=[];
    for(const color of p.colors){
      for(const [i,label] of labels.entries()){
        const match=data.options.find(o=>o.color===color&&o.format===label);
        if(!match)return;
        const choice=p.variants?.[color]?.[i];
        if(choice)updates.push([choice,match.price]);
        else if(data.prices[i]!==match.price)return;
      }
    }
    const values=data.options.map(o=>o.price);
    if(Math.min(...values)!==row.price||Math.max(...values)!==row.price_max)return;
    for(const [option,price] of updates)option.price=price;
    p.prices=data.prices.slice();
  }
  function refresh(){
    const now=Date.now(),last=read(key+"-attempt",0);
    if(document.hidden||last<=now&&now-last<30000)return;
    if(snapshot&&now-read(key)?.time<interval)return;
    write(key+"-attempt",now);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
    fetch("/catalog-feed.json",{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal})
      .then(res=>res.ok?res.json():null).then(check).then(data=>{
        if(!data)return;
        const changed=JSON.stringify(snapshot)!==JSON.stringify(data);
        snapshot=data;write(key,{data,time:now});
        if(!changed)return;
        document.dispatchEvent(new Event("bio-catalog"));
      }).catch(()=>{}).finally(()=>clearTimeout(timer));
  }
  function apply(list){
    if(!snapshot)return;
    for(const row of snapshot.products){
      const p=list.find(x=>x.id===row.id);
      if(p){
        if(!isEnglish)p.name=row.name;
        syncPrices(p,row);
      }else{
        // A newly listed item without local SKU data remains an inquiry.
        const photos=row.images.map((url,i)=>{
          const file=i?row.id+"-remote-"+i:row.id;
          pics.set(file,url);return {file,label:row.name};
        });
        const desc=row.price?(isEnglish?"From ":"Giá từ ")+new Intl.NumberFormat("vi-VN").format(row.price)+" ₫. ":"";
        list.unshift({id:row.id,name:row.name,group:1,photos,
          description:desc+(isEnglish?"Ask us to confirm the option and price.":"Nhắn shop để xác nhận phân loại và giá."),
          colors:[isEnglish?"Ask the shop":"Liên hệ chọn mẫu"],inquiry:true,listedPrice:row.price});
      }
      known[row.id]=row;
    }
  }
  function policy(p=snapshot?.promotion){
    const current=read('shop-catalog-1-qt')?.policy;
    if(current&&[current.shipping,current.freeAbove??50000,current.discountFrom,current.discountPercent].every(validPrice))return {...current,freeAbove:current.freeAbove??50000,startAt:current.start,endAt:current.end};
    if(!p||!["shipping","discountFrom","discountPercent"].every(k=>validPrice(p[k]))||p.discountPercent>100||p.discountFrom<1)return null;
    return {shipping:p.shipping,freeAbove:p.freeAbove??50000,discountFrom:p.discountFrom,discountPercent:p.discountPercent,startAt:p.startAt,endAt:p.endAt};
  }
  const ready=()=>{
    refresh();
    setInterval(refresh,60000);
    document.addEventListener("visibilitychange",refresh);
    window.addEventListener("online",refresh);
    window.addEventListener("storage",e=>{
      if(e.key!==key)return;
      const data=check(read(key)?.data);
      if(data){snapshot=data;document.dispatchEvent(new Event("bio-catalog"))}
    });
  };
  return {apply,policy,ready,pic,resolve,read,write,known,ranking,coupons:"https://mini-decor-analytics.onrender.com/store/qt/coupon"};
})();

(function(){
  if(window.shopBooted)return;
  window.shopBooted=true;
  const base='https://mini-decor-bio.onrender.com/chung/';
  const shop='qt';
  let queued=null;
  const guard=e=>{
    if(e.metaKey||e.ctrlKey||e.button>0)return;
    const link=e.target.closest('a[href]');
    if(!link||link.origin!==location.origin||link.getAttribute('href').startsWith('#'))return;
    if(!(/^\/(san-pham|en\/products)\//.test(link.pathname)||link.closest('.card,.v17-wrap,.recent-card')||link.searchParams.has('san-pham')))return;
    e.preventDefault();e.stopImmediatePropagation();queued=link;
  };
  document.addEventListener('click',guard,true);
  function load(){
    const css=document.createElement('link');css.rel='stylesheet';css.href=base+'shop.css?v=easycart1';document.head.append(css);
    const script=document.createElement('script');script.src=base+'shop.js?v=easycart1';script.dataset.shop=shop;
    script.onload=script.onerror=()=>{
      document.removeEventListener('click',guard,true);
      if(queued&&window.commonStoreMounted)queued.click();
    };
    document.body.append(script);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load();
})();