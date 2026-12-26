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
// Product and collection folders contain many generated copies of the old cart and shipping text.
function shippingPage(html) {
  return html
    // All generated product pages must load the same cart and receipt code as the homepage.
    .replace(/((?:src|href)=["']\/(?:chung\/shop|v16-international|v16-core|v17-core|v19|checkout|order-core|shopping|shop-core|bill|v8)\.js)(?:\?v=[^"']*)?(?=["'])/g,'$1?v=ship50')
    .replace(/(\/(?:chung\/shop\.(?:css|js)|v16-international\.js|decor-categories\.js|v20\.js))(?:\?v=[^"']*)?(?=["'])/g,'$1?v=easycart1')
    .replace('</head>',`<meta name="format-detection" content="telephone=no"><style>
      html body #contactPriority,html body .contactbar,body #v6Zalo,body #detailZalo,body #detailWa,
      body a[href*="zalo.me"],body .v14-contact-open,body #contactV10,body main>section.contact,
      body #copyPhone,body #zaloLink,body .contact-priority-zalo{display:none!important}
      body .card:has(#copyPhone){display:none!important}
    </style></head>`)
    .replaceAll('Domestic SPX shipping is 20,000 VND for one item, free from two items, and 10% off the merchandise total plus free shipping from three items.', 'Domestic SPX shipping costs 20,000 VND and is free on merchandise over 50,000 VND before discounts. Buy three or more items for 10% off.')
    .replace(/count===1\?20000:0/g,'count&&subtotal<=50000?20000:0')
    .replaceAll("t.count>=2?'Miễn phí':money(t.shipping)","t.count&&!t.shipping?'Miễn phí':money(t.shipping)")
    .replace(/const target=t\.count===1\?'miễn phí vận chuyển'.*?\+target\)\);/g,"box.append(el('strong','','Gợi ý mua thêm'));")
    .replace(/\$\('promo'\)\.textContent=t.count===0\?[^;]*;/g,"$('promo').textContent=(t.count&&!t.shipping?'Đã miễn ship':'Miễn ship trên 50.000đ')+' · '+(t.discount?'Đã giảm 10%':'Từ 3 món giảm 10%');")
    .replace(/Mua 2 Freeship · Mua 3 giảm thêm 10% \+ Freeship/gi,'Miễn ship trên 50.000đ · Từ 3 món giảm 10%')
    .replace(/(?:từ 2 sản phẩm miễn phí (?:ship|vận chuyển)(?: SPX)?|từ 2 sản phẩm freeship)[;, ·]+từ 3 sản phẩm giảm 10%(?: tiền hàng)?(?: (?:và|\+) (?:freeship|miễn phí (?:ship|vận chuyển)))?/gi,'Miễn ship trên 50.000đ · Từ 3 món giảm 10%')
    .replace(/freeship nội địa từ 2 sản phẩm/gi,'Miễn ship nội địa trên 50.000đ')
    .replace(/Đơn nội địa từ 2 sản phẩm freeship/gi,'Miễn ship nội địa trên 50.000đ')
    .replaceAll('Mua 1 sản phẩm</small><b>Ship 20K','Đến 50.000đ</small><b>Ship 20K')
    .replaceAll('Mua từ 2 sản phẩm</small><b>Freeship','Trên 50.000đ</small><b>Freeship')
    .replaceAll('<small>+ Freeship</small>','<small>Giảm trên tiền hàng</small>')
    .replaceAll('Giao hàng SPX toàn quốc · Đồng giá 20.000đ/đơn','SPX 20.000đ · Miễn ship trên 50.000đ');
}
function rewrite(dir) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir,e.name);
    if(e.isDirectory()) { rewrite(file); continue; }
    if(!e.isFile() || !/\.(?:html?|css|[cm]?js|json|xml|txt|webmanifest|svg)$/i.test(e.name)) continue;
    const before = fs.readFileSync(file, 'utf8');
    let after = /\.html?$/i.test(file) ? shippingPage(before) : before;
    for(const [from,to] of hosts) after = after.replaceAll(from,to);
    if (after !== before) { fs.writeFileSync(file,after); changed++; }
  }
}
rewrite(folder);
const required = folder==='mini-decor' ? 'chung/shop.js' : 'bio-sync.js';
if (!fs.readFileSync(path.join(folder,required),'utf8').includes('https://quynh-tho-mini-decor.onrender.com/store/')) throw Error('Wrong shop API');
console.log('Shop build ready:',folder,changed);

require('./build-images.cjs')(folder).catch(e=>{console.error(e.message);process.exitCode=1});
