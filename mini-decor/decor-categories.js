// The two mousepad collections share the same sizes. Keep the exact SKU on each card.
window.decorBrowse=(()=>{
  "use strict";
  const en=document.documentElement.lang==="en";
  const t=(vi,eg)=>en?eg:vi;
  const viById=new Map(PRODUCTS.map(p=>[p.id,p]));
  const byGroup=new Map([["TT-MOUSEPAD-V1","tuoi-tho"],["GX-MOUSEPAD-V1","goc-xua"]]);
  const series=new Map([
    ["One Piece","one-piece"],["Doraemon","doraemon"],["Pokémon","pokemon"],["Conan","conan"],
    ["Tom & Jerry","tom-jerry"],["Dragon Ball","dragon-ball"],["Demon Slayer","demon-slayer"]
  ]);
  const list=en?EN_PRODUCTS:PRODUCTS;
  const isPad=p=>byGroup.has(p.productGroup);
  const params=new URL(location.href).searchParams;
  let key="",sub="",size="S",ready=false,saved=false,handlers,host,engMode="";
  const fold=s=>String(s||"").toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
  const slug=s=>fold(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const categoryOf=p=>{
    const name=fold(p.category||viById.get(p.id)?.category);
    // A longer name is its own category, not a substring match on a legacy label.
    const key=slug(name);
    if(isPad(p)||byGroup.has(p.parent)||/^(?:lot-chuot|mouse-?pads?)$/.test(key))return "lot-chuot";
    if(/^(?:nam-cham(?:-tu-lanh)?|(?:fridge-)?magnets?)$/.test(key))return "nam-cham";
    if(/^(?:phu-kien(?:-treo)?|accessories|charms?)$/.test(key))return "phu-kien";
    return key||"khac";
  };
  // Fix the legacy display category without altering the SKU or any checkout data.
  for(const p of PRODUCTS)if(isPad(p))p.category="Lót chuột";
  const labels={
    "":t("Tất cả","All"),"nam-cham":t("Nam châm tủ lạnh","Fridge magnets"),
    "lot-chuot":t("Lót chuột","Mousepads"),"phu-kien":t("Phụ kiện treo","Charms")
  };
  const make=(tag,cls,value)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(value!=null)el.textContent=value;return el;
  };
  let publicFeed;
  function acceptCatalog(data){if(data?.shop==="md"&&Array.isArray(data.products))publicFeed=data}
  function activeGroups(){
    let rows=PRODUCTS.filter(p=>!p.productGroup||p.groupRepresentative);
    // Mirror new categories and hidden products when the shared store receives an admin update.
    try{
      const data=publicFeed||JSON.parse(localStorage.getItem("shop-catalog-1-md"));
      if(data?.shop==="md"&&data.revision>0&&Array.isArray(data.products)){
        const hidden=new Set(data.hidden||[]);
        rows=data.products.filter(p=>!hidden.has(p.id)&&p.variants?.length).map(p=>{
          const orig=viById.get(p.variants[0]?.id);
          let src=p.images?.[0]||orig?.image;
          if(src?.startsWith("media/md/"))src="https://mini-decor-analytics.onrender.com/store/md/media/"+src.split("/").pop();
          return {...orig,id:p.id,image:src,category:p.category,productGroup:byGroup.has(p.id)?p.id:orig?.productGroup};
        });
      }
    }catch{}
    const groups=new Map([["",rows],["nam-cham",[]],["lot-chuot",[]],["phu-kien",[]]]);
    for(const p of rows){
      const id=categoryOf(p);
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(p);
    }
    return [...groups].filter(([id,ps])=>!id||ps.length);
  }
  const padMode=()=>ready&&key==="lot-chuot";
  let model="",typed="";
  const exact=p=>isPad(p)&&(padMode()||saved||!!model);
  function include(p,fav=false){
    if(!ready)return !p.productGroup||p.groupRepresentative;
    if(isPad(p)&&(saved||fav||model))return true;
    if(padMode()&&isPad(p))return p.variantSize===size&&(!sub||byGroup.get(p.productGroup)===sub);
    return !p.productGroup||p.groupRepresentative;
  }
  function matches(p){
    if(!ready||!key)return true;
    if(categoryOf(p)!==key)return false;
    if(!sub)return true;
    if(key==="nam-cham")return series.get(p.collection||viById.get(p.id)?.collection)===sub;
    if(key==="lot-chuot")return (byGroup.get(p.productGroup)||byGroup.get(p.parent))===sub;
    return true;
  }
  function score(p,q,other){
    const query=fold(q).replace(/[^a-z0-9]+/g," ").trim();
    const group=/\b(?:nam cham|magnets?)\b/.test(query)?"nam-cham":
      /\b(?:lot chuot|mouse ?pads?)\b/.test(query)?"lot-chuot":
      /\b(?:phu kien treo|charms?)\b/.test(query)?"phu-kien":"";
    if(group){
      if(categoryOf(p)!==group)return 0;
      q=query.replace(/\b(?:nam cham(?: tu lanh)?|(?:fridge )?magnets?|lot chuot|mouse ?pads?|phu kien treo|charms?)\b/g," ").trim();
    }
    if(model){
      if(!isPad(p)||!fold(p.shortName).startsWith(model))return 0;
      q=fold(q).replace(/\b(?:tt|gx)[ -]?\d{2}\b/," ");
      const wanted=q.match(/\b(?:size +)?([sl])\b/);
      if(wanted&&p.variantSize!==wanted[1].toUpperCase())return 0;
      q=q.replace(/\b(?:size +)?[sl]\b/," ").trim();
    }
    if(!exact(p))return MiniV17.score(p,q,other);
    const code=fold(q).match(/\b(?:tt|gx)\d{2}\b/);
    if(code&&!fold(p.shortName).startsWith(code[0]))return 0;
    const single={...p,searchKeywords:[p.sku,p.shortName,p.variantSize,p.groupTitle,other?.shortName].join(" ")};
    return MiniV17.score(single,q,other);
  }
  function card(p,node){
    if(!isPad(p))return;
    const chosen=exact(p),pic=node.querySelector("img"),title=node.querySelector("strong a")||node.querySelector("strong");
    const src=(window.shopPhoto||String)(chosen?p.image:p.groupImage||p.image),caption=chosen?p.shortName:p.groupTitle;
    if(pic&&pic.getAttribute("src")!==src&&!node.querySelector(".ch-slide"))pic.src=src;
    if(pic)pic.alt=caption;
    if(title){title.textContent=caption;title.title=p.name}
    const price=node.querySelector(".v19-price");
    if(chosen&&price)price.textContent=en?"$"+(Math.round(p.price*200/26000)/100).toFixed(2):p.price.toLocaleString("vi-VN")+"đ";
  }
  function prepareEnglish(grid){
    if(!ready)return;
    const mode=model?"model":(saved?"saved":key+":"+sub+":"+size);
    if(mode===engMode)return;
    engMode=mode;
    const cards=list.filter(p=>include(p)).map(p=>{
      const a=make("a","product"),im=make("img"),caption=(exact(p)?p.shortName:p.groupTitle)||p.name;
      a.setAttribute("href",p.url);a.dataset.name=p.name;im.loading="lazy";im.src=(window.shopPhoto||String)(exact(p)?p.image:p.groupImage||p.image);
      im.loading="lazy";im.alt=caption;a.append(im,make("strong","",caption));return a;
    });
    grid.replaceChildren(...cards);
  }
  function url(){
    const u=new URL(location.href);
    for(const [name,value] of [["danh-muc",key],["bo",sub],["size",padMode()?size:""]]){
      if(value)u.searchParams.set(name,value);else u.searchParams.delete(name);
    }
    if(!saved&&u.searchParams.get("view")==="favorites")u.searchParams.delete("view");
    history.replaceState(history.state,"",u);
  }
  function draw(focus){
    if(!ready)return;
    const groups=activeGroups();
    if(!groups.some(([k])=>k===key))key=sub="";
    const title=make("h2","mdc-heading",t("Danh mục sản phẩm","Product categories"));
    const menu=make("nav","mdc-menu");menu.setAttribute("aria-label",title.textContent);
    const button=(group,val,txt,selected)=>{
      const b=make("button","mdc-option",txt);b.type="button";b.dataset.kind=group;b.dataset.value=val;
      b.setAttribute("aria-pressed",String(val===selected));return b;
    };
    for(const [id,ps] of groups){
      const b=button("category",id,null,key),img=make("img");
      const label=labels[id]||ps[0]?.category||t("Khác","Other");
      const p=ps.find(x=>x.id==="MD003")||ps[0];
      img.loading="lazy";img.src=(window.shopPhoto||String)(id?p?.image||"/icons/mini-decor.svg":"/icons/mini-decor.svg");
      img.alt="";img.width=52;img.height=52;
      img.onerror=()=>{img.onerror=null;img.src="/icons/mini-decor.svg"};
      const detail=id==="lot-chuot"&&ps.length===2&&ps.every(p=>isPad(p))?
        t("2 bộ · 24 mẫu","2 sets · 24 designs"):ps.length+t(" sản phẩm",ps.length===1?" product":" products");
      b.append(img,make("strong","",label),make("small","",detail));menu.append(b);
    }
    const controls=[title,menu];
    const options=(kind,name,values,active)=>{
      const group=make("div","mdc-choices mdc-"+kind);
      group.setAttribute("role","group");group.setAttribute("aria-label",name);
      for(const [v,txt] of values)group.append(button(kind,v,txt,active));
      controls.push(group);
    };
    if(key==="nam-cham"){
      const present=new Set(groups.find(([k])=>k===key)[1].map(p=>p.collection));
      const values=[["",t("Tất cả mẫu","All designs")],...[...series].filter(([n])=>present.has(n)).map(([n,v])=>[v,n==="Demon Slayer"?t("Thanh Gươm Diệt Quỷ",n):n])];
      if(!values.some(([v])=>v===sub))sub="";
      if(values.length>1)options("series",t("Theo nhân vật","By character"),values,sub);
    }
    if(key==="lot-chuot"){
      const existing=groups.find(([k])=>k===key)[1];
      const values=[["",t("Cả hai bộ","All designs")]];
      if(existing.some(p=>p.productGroup==="TT-MOUSEPAD-V1"))values.push(["tuoi-tho",t("Tuổi thơ 8X–9X","Childhood 8X–9X")]);
      if(existing.some(p=>p.productGroup==="GX-MOUSEPAD-V1"))values.push(["goc-xua",t("Góc Xưa","Goc Xua")]);
      if(!values.some(([v])=>v===sub))sub="";
      if(values.length>2)options("series",t("Bộ sưu tập","Collection"),values,sub);
      if(values.length>1)options("size",t("Kích cỡ lót chuột","Mousepad size"),[
        ["S",t("S · 20,5 × 24,5 cm","S · 20.5 × 24.5 cm")],["L",t("L · 25,5 × 30,5 cm","L · 25.5 × 30.5 cm")]],size);
    }
    host.replaceChildren(...controls);
    const head=document.querySelector(en?".catalog-head h2":".catalog-head-v12 h2");
    if(head){
      const count=document.getElementById("resultCount");
      const txt=saved?t("Yêu thích","Saved"):key?menu.querySelector('[aria-pressed="true"] strong')?.textContent:t("Tất cả sản phẩm","All products");
      head.textContent=txt+" ";if(count)head.append(count);
    }
    if(focus)for(const b of host.querySelectorAll("button"))if(b.dataset.kind===focus.kind&&b.dataset.value===focus.value)b.focus({preventScroll:true});
  }
  function refresh(){if(ready)handlers.render()}
  function reset(favorites=false){
    if(!ready)return;
    model=typed="";saved=favorites;key=sub="";size="S";draw();url();
  }
  function mount(args){
    if(ready)return;
    host=document.querySelector(".md-family");if(!host)return;
    handlers=args;ready=true;host.classList.add("mdc");
    document.getElementById("categories")?.setAttribute("hidden","");
    if(!en&&typeof category!=="undefined")category="Tất cả";
    key=params.get("danh-muc")||"";sub=params.get("bo")||"";
    if(key!=="lot-chuot"&&key!=="nam-cham")sub="";
    size=params.get("size")==="L"?"L":"S";
    if(!en&&typeof favOnly!=="undefined"){saved=favOnly&&!key;if(key)handlers.clear()}
    const field=document.getElementById("search");
    function searchAll(){
      const q=fold(field.value).trim();
      if(typed===q)return;
      const start=!typed;
      typed=q;
      model=(q.match(/\b(?:tt|gx)[ -]?\d{2}\b/)?.[0]||"").replace(/[ -]/,"");
      if(q&&(start||key||saved)){
        // Clear the previous browse context before the page's input handler filters the cards.
        handlers.clear(true);
        if(key||saved||sub){key=sub="";saved=false;size="S";draw();url()}
      }
    }
    field?.addEventListener("input",searchAll,true);
    if(field?.value)searchAll();
    host.addEventListener("click",e=>{
      const b=e.target.closest("button[data-kind]");if(!b)return;
      const {kind,value}=b.dataset;
      if(kind==="category"){
        model=typed="";handlers.clear();saved=false;key=value;sub="";size="S";
      }else if(kind==="series")sub=value;
      else if(kind==="size")size=value;
      draw({kind,value});url();handlers.render();
    });
    draw();handlers.render();
    document.addEventListener("shop:catalog",()=>{draw();handlers.render()});
  }
  function groupName(product,line){
    const item={...line,category:product?.category};
    return labels[categoryOf(item)]||item.category||t('Khác','Other');
  }
  const canGroup=()=>ready&&!key&&!saved&&!model;
  return {include,matches,exact,score,card,prepareEnglish,refresh,reset,mount,acceptCatalog,groupName,canGroup};
})();
