// Render runs this in a clean checkout, leaving the shared Git files untouched.
// The bio serves quynh-tho-bio directly. The website uses the same files with
// its own absolute share URLs, metadata and QR targets.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../quynh-tho-bio');
const bio = 'https://quynh-tho-bio.onrender.com';
const origin = new URL(process.env.RENDER_EXTERNAL_URL || 'https://quynh-tho-handmade.onrender.com').origin;
assert.equal(origin,'https://quynh-tho-handmade.onrender.com');
const host = new URL(origin).host;
function localize(folder) {
  for (const entry of fs.readdirSync(folder, {withFileTypes:true})) {
    const file = path.join(folder,entry.name);
    if (entry.isDirectory()) { localize(file); continue; }
    if (!entry.isFile() || !/\.html$/.test(entry.name) && entry.name !== 'catalog-feed.json') continue;
    let html = fs.readFileSync(file,'utf8').replaceAll(new URL(bio).host,host);
    if (file === path.join(root,'index.html')) html = html.replace(' | Link Bio · ', ' | ');
    if (file === path.join(root,'admin','index.html')) html = html.replaceAll('Link Bio','website');
    fs.writeFileSync(file,html);
  }
}
localize(root);
const catalog = JSON.parse(fs.readFileSync(path.join(root,'catalog-feed.json'),'utf8'));
assert.equal(catalog.count,catalog.products.length);
const codes = require('./web-qr.json');
fs.mkdirSync(path.join(root,'qr'),{recursive:true});
let generated=0;
for (const {id,url} of [{id:'bio',url:origin+'/'},...catalog.products]) {
  assert.match(id,/^[a-z0-9-]+$/);
  const parsed=new URL(url);
  assert.equal(parsed.origin,origin);
  assert.ok(fs.existsSync(path.join(root,parsed.pathname === '/' ? 'index.html' : parsed.pathname)),url);
  if (!codes[url]) {
    // Rebuild QR data after adding a product. Never send a customer to a stale item.
    console.warn('Missing share QR. Using the shop QR for',id);
  }
  const bytes=Buffer.from(codes[url] || codes[origin+'/'],'base64');
  assert.equal(bytes.toString('ascii',1,4),'PNG');
  fs.writeFileSync(path.join(root,'qr',id+'.png'),bytes);
  generated++;
}
console.log('Quynh Tho:',catalog.count,'products,',generated,'QR codes for',host);
