'use strict';
// Render build step only for the two shop frontends. Never modify the source checkout outside the published tree.
const fs = require('node:fs');
const path = require('node:path');
const folder = process.argv[2];
if (!['mini-decor','quynh-tho-bio'].includes(folder)) throw Error('Unknown shop');
const hosts = new Map([
  ['quynh-tho-bio.onrender.com','quynh-tho-shop.onrender.com'],
  ['mini-decor-bio.onrender.com','mini-decor-shop.onrender.com'],
  ['mini-decor-analytics.onrender.com','quynh-tho-mini-decor.onrender.com'],
  ['quynh-tho-analytics.onrender.com','quynh-tho-mini-decor.onrender.com/qt']
]);
let changed = 0;
function phonePage(html) {
  const css=`
  body a[href*="zalo.me"],body .nav-zalo,body .qt-z,body .qt-consult,body .qt-number,
  body footer .contact-fallback,body .floating-zalo,body .zalo-help-trigger,body .number,body .zalo-help-dialog,
  body #gift-zalo,body #v18-zalo,body .product-ask[href*="zalo"],body .visual-consult-actions .qt-z{display:none!important}
  body .bio-links{grid-template-columns:repeat(2,minmax(0,1fr))}
  body .bio-w,body .mobile-nav .nav-wa,body footer .whatsapp-link{display:none!important}
  body .mobile-nav.bio-dock{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  body .qt-item .qt-dock{grid-template-columns:1fr 1.2fr}
  body .ribbon{justify-content:center}
  body .bio-number [data-bio-share]{margin-left:0}
  `;
  return html
    .replace(/<a class="nav-zalo"[^>]*>Zalo<\/a>/g,'')
    .replace(/<a href="https:\/\/zalo\.me\/0399865463">Nhắn Zalo<\/a>/g,'')
    .replace(/((?:href|src)="(?:[^"]*\/)?(?:bio-sync|bio|purchase|discover|shop)\.js)(?:\?v=[^"]*)?"/g,'$1?v=easycart1"')
    .replace(/(\/chung\/shop\.(?:js|css))(?:\?v=[^"]*)?"/g,'$1?v=easycart1"')
    .replace('</head>', '<meta name="format-detection" content="telephone=no"><style>'+css+'</style></head>');
}
function rewrite(dir) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir,e.name);
    if(e.isDirectory()) { rewrite(file); continue; }
    if(!e.isFile() || !/\.(?:html?|css|[cm]?js|json|xml|txt|webmanifest|svg)$/i.test(e.name)) continue;
    const before = fs.readFileSync(file, 'utf8');
    let after = /\.html?$/i.test(file) ? phonePage(before) : before;
    for(const [from,to] of hosts) after = after.replaceAll(from,to);
    if (after !== before) { fs.writeFileSync(file,after); changed++; }
  }
}
rewrite(folder);
const required = folder==='mini-decor' ? 'chung/shop.js' : 'bio-sync.js';
if (!fs.readFileSync(path.join(folder,required),'utf8').includes('https://quynh-tho-mini-decor.onrender.com/store/')) throw Error('Wrong shop API');
console.log('Shop build ready:',folder,changed);

require('./build-images.cjs')(folder).catch(e=>{console.error(e.message);process.exitCode=1});
