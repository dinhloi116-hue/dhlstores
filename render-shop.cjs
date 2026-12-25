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
function rewrite(dir) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir,e.name);
    if(e.isDirectory()) { rewrite(file); continue; }
    if(!e.isFile() || !/\.(?:html?|css|[cm]?js|json|xml|txt|webmanifest|svg)$/i.test(e.name)) continue;
    const before = fs.readFileSync(file, 'utf8');
    let after = before;
    for(const [from,to] of hosts) after = after.replaceAll(from,to);
    if (after !== before) { fs.writeFileSync(file,after); changed++; }
  }
}
rewrite(folder);
const required = folder==='mini-decor' ? 'chung/shop.js' : 'bio-sync.js';
if (!fs.readFileSync(path.join(folder,required),'utf8').includes('https://quynh-tho-mini-decor.onrender.com/store/')) throw Error('Wrong shop API');
console.log('Shop build ready:',folder,changed);

require('./build-images.cjs')(folder).catch(e=>{console.error(e.message);process.exitCode=1});
