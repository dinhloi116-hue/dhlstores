// The admin category wins. The ordered lists also place the offline seed and pre-migration cache.
const qtBrowse=(()=>{
  const groups=[{"vi":"Tất cả","en":"All","ids":[],"slug":""},{"vi":"Kẽm & phụ liệu","en":"Craft supplies","slug":"phu-lieu","ids":["kem-nhung","nhuy-hoa","sapo-100991007","sapo-100991023","sapo-100990983","sapo-100990987"]},{"vi":"Chậu & bình","en":"Pots & vases","slug":"chau-binh","ids":["sapo-99302778","sapo-100990982","sapo-100991004","sapo-100990994"]},{"vi":"Bó & giỏ hoa","en":"Bouquets & baskets","slug":"bo-gio-hoa","ids":["sapo-100991019","sapo-100991016","sapo-100991017","sapo-100991018","huong-duong","cam","sapo-100990995","sapo-100991036","sapo-100990991","sapo-100990993"]},{"vi":"Hoa cắm bình","en":"Flower stems","slug":"hoa-cam-binh","ids":["ly","toc","sapo-100991044","sapo-100991035","sapo-100991013","sapo-100991026","sapo-100991028","sapo-100991029"]},{"vi":"Chậu hoa & cây","en":"Potted plants","slug":"chau-hoa-cay","ids":["da-lan-huong","sapo-100991037","sapo-100991038","sapo-100991039","sapo-100991043","sapo-100991014","sapo-100991024","sapo-100991006","huong"]},{"vi":"Đèn trang trí","en":"Decorative lights","slug":"den","ids":["sapo-100991239","sapo-100991020","den-hoa-lan","den-huong-duong","sapo-100990988"]},{"vi":"Giỏ đựng bút","en":"Pen holders","slug":"gio-but","ids":["sapo-99302776","sapo-100991041","sapo-100991025","sapo-100991008"]},{"vi":"Móc khóa","en":"Keychains","slug":"moc-khoa","ids":["sapo-100991042","sapo-100991032","sapo-100990985","sapo-100990989","moc","sapo-100991034"]},{"vi":"Quà & phụ kiện","en":"Gifts & accessories","slug":"qua-phu-kien","ids":["sapo-100991009","sapo-100991010","sapo-100990978","sapo-100991027","sapo-100991030"]},{"vi":"Trang trí Tết","en":"Lunar New Year","slug":"tet","ids":["dao-mai","lua","sapo-100990979","sapo-100991031","sapo-100990997","sapo-100990996","sapo-100990986","sapo-100991021"]},{"vi":"Trang trí Noel","en":"Christmas","slug":"noel","ids":["vong","sapo-100990992","sapo-100991022","gay"]}];
  const positions=new Map(groups.flatMap((g,i)=>g.ids.map((id,rank)=>[id,{i,rank}])));
  const names=groups.map(g=>g.vi), recent=["sapo-100991039","sapo-100991041","sapo-100991042","sapo-100991019","sapo-100991020","sapo-100991021"];
  const finished=new Set(["huong-duong","sapo-100990979"]);
  const label=i=>isEnglish&&groups[i]?groups[i].en:names[i];
  let choice=null,navKey="",lastRow,cache;
  function type(p,l){
    if(!p.fromAdmin&&p.prices&&!p.formats)return l.variant;
    const value=fold(l.color||"");
    if(/\b(diy|kit|tu lam|set nguyen lieu)\b/.test(value))return 0;
    if(/\b(lam san|ready[ -]made|thanh pham)\b/.test(value))return 1;
    if(finished.has(p.id)||/\b(lam san|ready[ -]made|thanh pham)\b/.test(fold(p.name)))return 1;
    return null;
  }
  function extra(p,l){
    const s=fold(l.color||"");
    return /^(tui|bag)\b/.test(s)&&positions.has(p.id)&&positions.get(p.id).i>=3;
  }
  function init(previous){
    const slug=page.get("danh-muc")??previous?.collection;
    active=Math.max(0,groups.findIndex(g=>g.slug===slug));
    choice=previous?.qtType===1||previous?.qtType===0?previous.qtType:null;
    const node=document.createElement("div");
    node.id="qt-type";node.setAttribute("role","group");
    node.setAttribute("aria-label",isEnglish?"Product format":"Hình thức sản phẩm");
    const labels=isEnglish?["All formats","DIY kits","Ready-made"]:["Tất cả loại","Set tự làm","Làm sẵn"];
    labels.forEach((v,i)=>{
      const b=document.createElement("button");b.type="button";b.textContent=v;
      b.onclick=()=>{choice=i===0?null:i-1;render()};
      node.append(b);
    });
    get("categories").after(node);
  }
  function sync(){
    const nav=get("categories"),form=get("qt-type");
    const bins=names.map(()=>[]),types=[0,0];
    for(const p of products){
      const old=positions.get(p.id);
      if(old&&(!p.fromAdmin||["Khác","Hoa kẽm nhung","Set DIY","Phụ liệu"].includes(names[p.group])))p.group=old.i;
      bins[0].push(p);
      if(p.group>0)bins[p.group]?.push(p);
      if(active&&p.group!==active)continue;
      const present=new Set(skuLines(p).filter(l=>!extra(p,l)).map(l=>type(p,l)));
      for(let n=0;n<2;n++)if(present.has(n))types[n]++;
    }
    const rank=p=>positions.get(p.id)?.rank??Infinity;
    const entries=bins.flatMap((rows,i)=>{
      if(!rows.length&&i!==0&&i!==active)return [];
      const cover=i&&rows.length?rows.reduce((a,b)=>rank(a)<=rank(b)?a:b):null;
      return [[i,label(i),rows.length,cover?bioCatalog.pic(cover.id):"assets/brand.webp"]];
    });
    const key=JSON.stringify(entries);
    if(navKey!==key||nav.children.length!==entries.length){
      navKey=key;
      nav.replaceChildren(...entries.map(([i,title,count,src])=>{
        const b=document.createElement("button"),photo=new Image(),name=document.createElement("span"),n=document.createElement("small");
        b.type="button";b.className="chip category-image";b.dataset.category=String(i);
        photo.loading="lazy";photo.alt="";photo.onerror=()=>{photo.onerror=null;photo.src="assets/brand.webp"};photo.decoding="async";photo.src=(window.shopPhoto||String)(src);
        name.textContent=title;n.textContent=count;
        b.setAttribute("aria-label",title+" · "+count+(isEnglish?" products":" sản phẩm"));
        b.append(photo,name,n);return b;
      }));
    }
    for(const b of nav.children)b.setAttribute("aria-pressed",String(+b.dataset.category===active));
    if(choice!==null&&!types[choice]&&bins[active]?.length&&products.some(x=>x.fromAdmin))choice=null;
    form.hidden=!types.some(Boolean);
    Array.from(form.children).forEach((b,i)=>{
      b.disabled=i>0&&!types[i-1];
      b.setAttribute("aria-pressed",String(i===0?choice===null:i-1===choice));
    });
    const u=new URL(location.href),slug=groups[active]?.slug;
    if(slug)u.searchParams.set("danh-muc",slug);else u.searchParams.delete("danh-muc");
    if(u.searchParams.has("q")&&u.searchParams.get("q")!==search.value)u.searchParams.delete("q");
    history.replaceState({...history.state,query:search.value,collection:slug,qtType:choice,sort:get("sort").value},"",u);
    const head=get("catalog").querySelector("h2");
    if(head)head.textContent=active?label(active):isEnglish?"All products":"Tất cả sản phẩm";
    const row=products.find(p=>p.fromAdmin);
    if(lastRow!==row){
      lastRow=row;
      const data=bioCatalog.read("shop-catalog-1-qt");
      cache=new Map((Array.isArray(data?.products)?data.products:[]).map(p=>[p.id,p.variants]));
    }
  }
  // Use the shared shop's stable option id for the selected price, including direct buy.
  function selection(p,line){
    if(!line||!p.fromAdmin)return null;
    const index=p.colors.indexOf(line.color);
    const v=p.liveOptions?.[index]||cache?.get(p.id)?.[index];
    return v&&v.sku===line.sku&&v.price===line.price&&/^[a-z0-9_-]+$/i.test(v.id)?v.id:null;
  }
  function latest(){
    return [...new Set([...products.filter(p=>p.inquiry&&!positions.has(p.id)).map(p=>p.id),...recent,...newProductIds])].filter(id=>products.some(p=>p.id===id)).slice(0,6);
  }
  return {names,label,init,sync,type,extra,selection,latest,reset(){choice=null},get choice(){return choice},
    order:p=>positions.get(p.id)?.rank??Infinity};
})();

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
    let variant=qtBrowse.choice;
    q=q.replace(/\b(lam san|ready[ -]made|set tu lam|tu lam|set diy|diy|kit)\b/g,m=>{variant=/^(lam san|ready)/.test(m)?1:0;return " "});
    q=normal(q).replace(/\b(toi muon|toi can|cho minh|minh muon|minh can|tim kiem|mua|san pham|mau sac|mau|gia|dong|vnd|nhe|giup minh|find me|show me|please)\b/g," ").trim();
    const terms=q.split(/\s+/).filter(Boolean);
    return {terms,min,max,variant};
  }
  function match(p,f){
    const {terms,min,max,variant}=f;

    const title=normal(p.name), group=normal(categories[p.group]+" "+translate(categories[p.group]));
    const base=title+" "+group+" "+normal(p.description);
    let best=null;
    for(const l of skuLines(p)){
      if(variant!=null&&qtBrowse.type(p,l)!==variant)continue;
      if(qtBrowse.extra(p,l)&&!terms.includes("tui")&&!terms.includes("bag"))continue;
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
    const selected=qtBrowse.selection(p,line);
    if(selected)return "/?sp="+encodeURIComponent(selected)+(isEnglish?"&lang=en":"");
    if(line)u.searchParams.set("option",p.colors.indexOf(line.color)+"-"+line.variant);
    if(file){
      const index=p.photos?.findIndex(x=>x.file===file)??-1;
      if(index>=0)u.searchParams.set("photo",index+1);
    }
    return u.pathname+u.search;
  }
  function link({p,price,line},file=p.id){
    return `<a class="find-item" href="${url(p,line,line?null:file)}"><img loading="lazy" src="${(window.shopPhoto||String)(bioCatalog.pic(file),160)}" alt=""><span>${p.name}</span><strong>${price?money(price):t("Hỏi giá","Ask shop")}</strong></a>`;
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
      if(q&&get("grid")&&document.body.classList.contains("ms-search-ready")){hide();return}
      const examples=isEnglish?["DIY under $10","Sunflower","Christmas"]:["Hoa dưới 100k","Đèn làm sẵn","Kẽm nhung hồng"];
      const hits=q?results(q,priceLimit).filter(({p})=>(!favoritesOnly||favorites.has(p.id))&&(!active||p.group===active)).slice(0,4):[];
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
