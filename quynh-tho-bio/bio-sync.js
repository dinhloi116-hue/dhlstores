// The shipped catalog, photos and options are local. Refresh public fields in
// the background at most once per day. External browsing is never required.
const bioCatalog=(()=>{
  const source="https://quynh-tho-handmade.miudecor0412.chatgpt.site";
  const key="qt_bio_shop_25",day=86400000;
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
  let snapshot=check(read(key)?.data);
  function refresh(){
    const now=Date.now(),last=read(key+"-attempt",0);
    if(last<=now&&now-last<day)return;
    write(key+"-attempt",now);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
    fetch(source+"/api/products.json",{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal})
      .then(res=>res.ok?res.json():null).then(check).then(data=>{
        if(!data)return;
        snapshot=data;write(key,{data,time:now});
        document.dispatchEvent(new Event("bio-catalog"));
      }).catch(()=>{}).finally(()=>clearTimeout(timer));
  }
  function apply(list){
    if(!snapshot)return;
    for(const row of snapshot.products){
      const p=list.find(x=>x.id===row.id);
      if(p){
        if(!isEnglish)p.name=row.name;
        // A range is not a SKU price. Only replace a fixed price when every
        // option used to have one identical amount.
        const choices=Object.values(p.variants||{}).flat(),all=[...p.prices||[],...choices.map(c=>c.price)];
        if(row.price&&row.price===row.price_max&&all.length&&new Set(all).size===1){
          p.prices=p.prices.map(()=>row.price);
          choices.forEach(c=>c.price=row.price);
        }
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
  function policy(){
    const p=snapshot?.promotion;
    if(!p||!["shipping","freeFrom","discountFrom","discountPercent"].every(k=>validPrice(p[k]))||p.discountPercent>100||p.freeFrom<1||p.discountFrom<p.freeFrom)return null;
    return {shipping:p.shipping,freeFrom:p.freeFrom,discountFrom:p.discountFrom,discountPercent:p.discountPercent,startAt:p.startAt,endAt:p.endAt};
  }
  const ready=()=>{refresh();setInterval(refresh,3600000)};
  return {apply,policy,ready,pic,resolve,read,write,known};
})();
