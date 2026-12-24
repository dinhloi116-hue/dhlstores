// Runs only for the retired website in its isolated Render build checkout.
// Keep printed links, QR codes, shares and installed shortcuts working.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../quynh-tho-bio');
const bio = 'https://quynh-tho-bio.onrender.com';
const legacy = 'https://quynh-tho-handmade.onrender.com';
assert.equal(new URL(process.env.RENDER_EXTERNAL_URL || legacy).origin,legacy);
const catalog = JSON.parse(fs.readFileSync(path.join(root,'catalog-feed.json'),'utf8'));
assert.ok(catalog.products.length && catalog.products.every(p=>new URL(p.url).origin===bio));
const ids = catalog.products.map(p=>p.id);

// Carry only known product choices, never names, prices, contact or visitor data.
// The fragment is not sent to either server. Bio asks before changing the cart.
function forward(target, allowed) {
  const next = new URL(target);
  next.search = location.search;
  next.hash = location.hash;
  if (next.pathname === '/' || /^\/[a-z0-9-]+\.html$/.test(next.pathname) && next.pathname !== '/qua-tang.html') {
    try {
      const cart=JSON.parse(localStorage.getItem('quynh-tho-cart')||'[]');
      const favorites=JSON.parse(localStorage.getItem('qt-favorites')||'[]');
      const bag=Array.isArray(cart)?cart.filter(l=>l&&allowed.includes(l.id)&&typeof l.color==='string'&&l.color.length<=120&&
        Number.isInteger(l.variant)&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=99)
        .map(l=>[l.id,l.color,l.variant,l.qty,Array.isArray(l.mix)&&l.mix.length<=100&&l.mix.every(Number.isInteger)?l.mix:null]):[];
      const saved=Array.isArray(favorites)?favorites.filter(id=>allowed.includes(id)):[];
      if (bag.length||saved.length) next.hash='qt-restore='+encodeURIComponent(JSON.stringify([bag,saved,next.hash]));
    } catch {}
  }
  location.replace(next.href);
}
let count=0;
function replacePages(folder) {
  for (const file of fs.readdirSync(folder,{withFileTypes:true})) {
    const full=path.join(folder,file.name);
    if(file.isDirectory()){replacePages(full);continue;}
    if(!file.isFile()||!file.name.endsWith('.html'))continue;
    const route='/'+path.relative(root,full).split(path.sep).join('/').replace(/(^|\/)index\.html$/,'$1');
    const target=bio+route;
    assert.match(route,/^\/[a-zA-Z0-9/_.-]*$/);
    fs.writeFileSync(full,`<!doctype html><html lang="vi"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="${target}">
<title>Quỳnh Thỏ Handmade</title><meta property="og:url" content="${target}">
<meta property="og:image" content="${bio}/assets/brand.webp">
<script>(${forward.toString()})(${JSON.stringify(target)},${JSON.stringify(ids)});</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
</head><body><a href="${target}">Mở Quỳnh Thỏ Handmade</a></body></html>`);
    count++;
  }
}
replacePages(root);
assert.ok(count>=catalog.products.filter(p=>new URL(p.url).pathname!=='/').length+1);
console.log('Quynh Tho: forwarding',count,'pages to',bio);
