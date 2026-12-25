(function(){
  'use strict';
  // Produce only known, same-store preview URLs. Sharing, QR and zoom keep their originals.
  const excluded=new Set(/*UNSIZED*/[]);
  const api='https://quynh-tho-mini-decor.onrender.com';
  const store=location.hostname==='quynh-tho-shop.onrender.com'?'qt':'md';
  const root='/thumb-v1/';
  function photo(raw,width=384){
    if(!raw || ![160,384,800].includes(width))return raw;
    let u;
    try { u=new URL(raw,location.href); } catch { return raw; }
    const path=u.pathname;
    if(u.origin===api && path.startsWith('/store/'+store+'/media/') &&
       /\/[a-f0-9-]{36}\.(?:jpg|png|webp)$/.test(path)) {
      u.searchParams.set('w',width);return u.href;
    }
    if(u.origin!==location.origin||!/^\/(assets|images)\/[\w.-]+\.(?:webp|jpe?g|png)$/i.test(path)
       || excluded.has(width+path))return raw;
    return root+width+path+'.webp';
  }
  window.shopPhoto=photo;
  function original(img){
    if(!(img instanceof HTMLImageElement))return;
    let u;
    try{u=new URL(img.src)}catch{return}
    const match=u.origin===location.origin&&/^\/thumb-v1\/(?:160|384|800)(\/(?:assets|images)\/[\w.-]+)\.webp$/.exec(u.pathname);
    if(match)return match[1];
    if(u.origin===api&&u.pathname.startsWith('/store/'+store+'/media/')&&u.searchParams.has('w')){
      u.searchParams.delete('w');return u.href;
    }
  }
  document.addEventListener('error',e=>{
    const raw=original(e.target);
    if(raw){ e.stopImmediatePropagation();e.target.src=raw; }
  },true);
})();
