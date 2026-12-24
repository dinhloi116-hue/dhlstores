// Search actual purchasable options, so a DIY price can't qualify a ready-made item.
const discover = (() => {
  const t=(vi,en)=>isEnglish?en:vi;
  const normal=s=>fold(s).replace(/[^a-z0-9]+/g," ").trim();
  function parse(input,limit=0){
    let max=limit||Infinity, min=0;
    let q=fold(input.replace(/(^|\s)tìm(?=\s|$)/gi," ")).trim().replace(/(duoi|toi da|khong qua|den gia|tren|tu|under|up to|below|over|<=|>=|<|>)\s*\$?([\d.,]+)\s*(nghin|ngan|k|000 dong|dong|vnd|d|usd)?\b/g,
      (all,op,n,suffix)=>{
        const usd=isEnglish&&!suffix||suffix==="usd";
        let v=Number(usd?n.replace(",","."):n.replace(/[.,]/g,""));
        if(!Number.isFinite(v))return all;
        if(/^(nghin|ngan|k|000 dong)$/.test(suffix))v*=1000;
        if(usd)v=Math.round(v*vndPerUsd/2);
        if(/^(tu|tren|over|>)/.test(op))min=Math.max(min,v+Number(/^(tren|over|>)$/.test(op)));
        else max=Math.min(max,v-Number(/^(duoi|under|below|<)$/.test(op)));
        return " ";
      });
    let variant;
    q=q.replace(/\b(lam san|ready[ -]made|tu lam|set diy|diy|kit)\b/g,m=>{variant=/^(lam san|ready)/.test(m)?1:0;return " "});
    q=normal(q).replace(/\b(toi muon|toi can|cho minh|minh muon|minh can|tim kiem|mua|san pham|mau sac|mau|gia|dong|vnd|nhe|giup minh|find me|show me|please)\b/g," ").trim();
    const terms=q.split(/\s+/).filter(Boolean);
    return {terms,min,max,variant};
  }
  function match(p,f){
    const {terms,min,max,variant}=f;
    const dual=!!p.prices&&!p.formats;
    if(variant!=null&&!dual&&!(variant===1&&p.id==="huong-duong"))return null;
    const title=normal(p.name), group=normal(categories[p.group]+" "+translate(categories[p.group]));
    const base=title+" "+group+" "+normal(p.description);
    let best=null;
    for(const l of skuLines(p)){
      if(dual&&variant!=null&&l.variant!==variant)continue;
      const price=l.price??p.listedPrice;
      if((!price&&(min||max!==Infinity))||price<min||price>max)continue;
      const label=normal([l.color,translate(l.color),l.sku,formatsFor(p)[l.variant]&&p.prices?formatsFor(p)[l.variant]:""].join(" "));
      let score=terms.length&&title.startsWith(terms[0])?4:0;
      for(const w of terms){
        const rank=title.split(" ").includes(w)?6:label.split(" ").includes(w)?5:group.split(" ").includes(w)?3:base.split(" ").includes(w)?2:(w.length>=3&& (base.includes(w)||label.includes(w))&&!["hong","den","cam","tim","vang","xanh"].includes(w))?1:0;
        if(!rank){score=-1;break}
        score+=rank;
      }
      if(score<0)continue;
      if(!best||score>best.score||(score===best.score&&price<best.price))best={p,score,price,line:l};
    }
    return best;
  }
  function results(q,limit){
    const f=parse(q,limit);
    return products.map(p=>match(p,f)).filter(Boolean).sort((a,b)=>b.score-a.score);
  }
  function url(p,line,file){
    const u=new URL(productLink(p.id),location.origin);
    if(line)u.searchParams.set("option",p.colors.indexOf(line.color)+"-"+line.variant);
    if(file){
      const index=p.photos?.findIndex(x=>x.file===file)??-1;
      if(index>=0)u.searchParams.set("photo",index+1);
    }
    return u.pathname+u.search;
  }
  function link({p,price,line},file=p.id){
    return `<a class="find-item" href="${url(p,line,line?null:file)}"><img src="${bioCatalog.pic(file)}" alt=""><span>${p.name}</span><strong>${price?money(price):t("Hỏi giá","Ask shop")}</strong></a>`;
  }
  // A compact 6 x 6 colour signature is computed locally. The photo never leaves this device.
  function signature(image){
    const c=document.createElement("canvas");c.width=c.height=96;
    const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,96,96);
    ctx.imageSmoothingQuality="high";ctx.drawImage(image,0,0,96,96);
    const data=ctx.getImageData(0,0,96,96).data,out=new Float32Array(108);
    for(let y=0;y<96;y++)for(let x=0;x<96;x++){
      const o=((y>>4)*6+(x>>4))*3,i=(y*96+x)*4;
      for(let k=0;k<3;k++)out[o+k]+=data[i+k]/256;
    }
    return out;
  }
  function nearest(sig,index){
    return products.filter(p=>index[p.id]).map(p=>{
      let distance=Infinity,file=p.id;
      for(const [name,encoded] of Object.entries(index[p.id])){
        const pixels=atob(encoded);
        let d=0;
        for(let i=0;i<108;i+=3){
          const r=sig[i]-pixels.charCodeAt(i),g=sig[i+1]-pixels.charCodeAt(i+1),b=sig[i+2]-pixels.charCodeAt(i+2);
          d+=r*r+g*g+b*b+(r-g)**2+(b-g)**2;
        }
        if(d<distance){distance=d;file=name}
      }
      return {p,file,distance,price:p.prices&&Math.min(...p.prices)};
    }).sort((a,b)=>a.distance-b.distance).slice(0,5);
  }
  function photoSearch(){
    showDialog(t("Tìm bằng hình ảnh","Search by photo"),`<div class="photo-finder"><label><input type="file" accept="image/jpeg,image/png,image/webp"><img hidden alt=""><b>${t("Chọn ảnh sản phẩm","Choose a product photo")}</b></label><p>${t("So màu sắc và bố cục với ảnh của shop ngay trên thiết bị. Ảnh của bạn không được tải lên.","Compare colours and layout on your device. Your photo is never uploaded.")}</p><div role="status"></div><section></section></div>`);
    const root=content.querySelector(".photo-finder"),input=root.querySelector("input"),status=root.querySelector("[role=status]"),list=root.querySelector("section"),img=root.querySelector("img");
    let url;
    const release=()=>{if(url)URL.revokeObjectURL(url)};
    modal.addEventListener("close",release,{once:true});
    input.onchange=async()=>{
      const file=input.files[0];if(!file)return;
      list.replaceChildren();release();img.hidden=true;
      if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp)$/.test(file.type)){
        status.textContent=t("Chọn ảnh JPG, PNG hoặc WebP tối đa 15 MB.","Choose a JPG, PNG or WebP up to 15 MB.");return;
      }
      input.disabled=true;status.textContent=t("Đang so ảnh…","Comparing photos…");
      try{
        img.src=url=URL.createObjectURL(file);await img.decode();img.hidden=false;
        const r=await fetch("/photo-index.json?v=27");if(!r.ok)throw Error();
        const matches=nearest(signature(img),await r.json());
        status.textContent=t("Gần nhất về màu sắc và bố cục","Closest colour and layout matches");
        list.innerHTML=matches.map(m=>link(m,m.file)).join("");
      }catch{status.textContent=t("Chưa so được ảnh. Thử lại hoặc tìm theo tên, màu.","Please try again or search by name or colour.")}
      finally{input.disabled=false}
    };
  }
  function init(){
    if(productId!==null)return;
    const form=get("search-form"),submit=form.querySelector("button");
    const pop=document.createElement("div");pop.id="find-pop";pop.hidden=true;
    form.append(pop);search.autocomplete="off";search.setAttribute("aria-controls",pop.id);
    search.placeholder=t("Tìm tên, màu, SKU","Name, colour, SKU");
    const hide=()=>{pop.hidden=true;search.setAttribute("aria-expanded","false")};
    const show=()=>{
      const q=search.value.trim();
      const examples=isEnglish?["DIY under $10","Sunflower","Christmas"]:["Hoa dưới 100k","Đèn làm sẵn","Kẽm nhung hồng"];
      const hits=q?results(q,priceLimit).filter(({p})=>(!favoritesOnly||favorites.has(p.id))&&(!active||p.group===active||active===4&&p.prices&&!p.formats||active===3&&p.id==="moc")).slice(0,4):[];
      pop.innerHTML=q&&hits.length?hits.map(x=>link(x)).join(""):`<div class="find-hints"><b>${q?t("Thử từ khóa khác","Try another search"):t("Gợi ý tìm kiếm","Try searching for")}</b>${examples.map(v=>`<button type="button">${v}</button>`).join("")}</div>`;
      pop.hidden=false;search.setAttribute("aria-expanded","true");
    };
    const apply=q=>{search.value=q;search.dispatchEvent(new Event("input"));hide();get("catalog").scrollIntoView()};
    pop.onclick=e=>{const b=e.target.closest("button");if(b)apply(b.textContent)};
    search.addEventListener("focus",show);search.addEventListener("click",show);search.addEventListener("input",show);
    form.addEventListener("submit",hide);
    form.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});
    document.addEventListener("pointerdown",e=>{if(!form.contains(e.target))hide()});
    form.addEventListener("focusout",e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))hide()});
    function control(label,svg,action){
      const b=document.createElement("button");b.type="button";b.className="find-tool";b.title=label;b.setAttribute("aria-label",label);
      b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+svg+'</svg>';
      b.onclick=()=>{hide();action()};submit.before(b);return b;
    }
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(Speech){
      let current;
      const mic=control(t("Tìm bằng giọng nói","Voice search"),'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-3 0h6"/>',()=>{
        if(current){current.stop();return}
        try{
          const rec=current=new Speech();rec.lang=isEnglish?"en-US":"vi-VN";
          rec.onresult=e=>apply(e.results[0][0].transcript);
          rec.onend=()=>{mic.setAttribute("aria-pressed","false");current=null};
          rec.onerror=()=>notify(t("Chưa nhận được giọng nói. Bạn có thể gõ từ khóa.","Voice unavailable. Type your search instead."));
          rec.start();mic.setAttribute("aria-pressed","true");notify(t("Đang nghe… Chạm mic để dừng.","Listening… Tap the mic to stop."));
        }catch{current=null;notify(t("Hãy nhập từ khóa trên trình duyệt này.","Type your search in this browser."))}
      });
    }
    control(t("Tìm bằng hình ảnh","Search by photo"),'<path d="M3 6h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>',photoSearch);
  }
  return {results,init,nearest,url};
})();
