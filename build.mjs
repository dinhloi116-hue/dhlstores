import fs from 'node:fs';
const origin='https://si-dhlsports.miudecor0412.chatgpt.site';
const live='https://si-dhlsports.onrender.com';
let products;
try{
 const saved=await (await fetch(live+'/legacy.json',{signal:AbortSignal.timeout(9000)})).json();
 if(Array.isArray(saved)&&saved.length>=11&&saved.every(p=>Array.isArray(p.options)))products=saved;
}catch{}
console.log('Catalog source',products?'Render':'original');
if(!products){
const html=await (await fetch(origin)).text();
const raw=html.split('const products=')[1];
for(let i=raw.indexOf(']');i>=0;i=raw.indexOf(']',i+1)){if(![';',',','\n'].includes(raw[i+1]))continue;try{products=JSON.parse(raw.slice(0,i+1));break}catch{}}
}
if(!products)throw Error('Missing catalog')

if(products.length<11)throw Error('Catalog incomplete');
const dir='public/';
const shirts=JSON.parse(fs.readFileSync(dir+'shirts.json'));
const models=shirts.flatMap(s=>s.models);
if(models.length<99||models.some(m=>m.images.some(i=>!fs.existsSync(dir+i))))throw Error('Shirt image missing');
const local=JSON.parse(fs.readFileSync('namesets.json','utf8'));
products=products.filter(p=>!p.localCatalog&&!local.some(x=>x.id===p.id));
for(const p of local){
 if(p.gallery.length!==p.options.length+1||p.gallery.some(f=>!fs.existsSync(dir+f))||p.options.some((_,i)=>!p.rates[p.rateKeys[i]]||!p.variantSkus[i]||!p.pools[i]))throw Error('Incomplete product '+p.id);
 p.localCatalog=true;
}
const queue=[];
for(const p of products){
 const prefix=p.image.slice(0,p.image.lastIndexOf('/')+1);
 p.gallery=[];
 for(let i=0;i<=p.options.length;i++){
 const file='legacy-'+products.indexOf(p)+'-'+i+'.webp';
 queue.push([prefix+i,file]);p.gallery.push(file)
 }
}
const total=queue.length;
let ok=0;
await Promise.all(Array.from({length:5},async()=>{while(queue.length){
 const [path,file]=queue.shift();
 for(let k=0;k<3;k++)try{
 const r=await fetch(k===0?live+"/"+file:origin+path,{signal:AbortSignal.timeout(16000)});
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error(r.status);
 let bytes=Buffer.from(await r.arrayBuffer());if(bytes.length<100)throw Error('invalid');
 fs.writeFileSync(dir+file,bytes);ok++;break
 }catch(e){if(k===2)console.log('Missing',path,e.message)}
}}))
console.log('Migrated',ok,total,'legacy images',products.length,'products',models.length,'shirt designs');
if(ok!==total)throw Error('Legacy image check failed')
products.unshift(...local);
fs.writeFileSync(dir+'legacy.json',JSON.stringify(products));
const typeAIds=new Set(["nameset-ac-milan-2006-07-san-nha-vang-vien-den","nameset-bvb-dortmund-2026-2027-san-khach-vang","nameset-psg-2026-2027-c1-san-khach-2-vang-vien-do-xanh"]);
const all=[...shirts.map(x=>x.slug),...products.map(x=>x.id)];
const base='https://si.dhlstores.com/';
for(const id of all){
 if(!/^[a-zA-Z0-9-]+$/.test(id))throw Error(id);
 const folder=dir+'san-pham/'+id;fs.mkdirSync(folder,{recursive:true});
 let p=shirts.find(x=>x.slug===id)||products.find(x=>x.id===id);
 let title=(typeAIds.has(id)?'Name loại A '+p.name.replace(/^Nameset\s+/i,''):(p.title||p.name)).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 fs.writeFileSync(folder+'/index.html',fs.readFileSync(dir+'index.html','utf8').replace(/<meta name="description" content="[^"]*">/,tag=>p.localCatalog?'<meta name="description" content="'+p.description.replaceAll('"','&quot;')+'">':tag).replace('<title>ĐHL SPORTS · Kho sỉ bóng đá</title>','<title>'+title+' | ĐHL SPORTS</title><link rel="canonical" href="'+base+'san-pham/'+id+'/"><meta property="og:title" content="'+title+'"><meta property="og:image" content="'+base+(p.gallery?.[0]||p.models[0].images[0])+'">'))
}
fs.writeFileSync(dir+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/">'+['',...all.map(x=>'san-pham/'+x+'/')].map(x=>'<url><loc>'+base+x+'</loc></url>').join('')+'</urlset>');

import assert from 'node:assert/strict';
const client=fs.readFileSync(dir+'app.js','utf8');
const fn=client.slice(client.indexOf('function tiers('),client.indexOf('function card('));
const pricing=Function('products','basket',fn+';return {price,total}')(shirts,[{slug:shirts[0].slug,i:0,qty:2}]);
assert.equal(pricing.total(),2);
const mixedLines=[{slug:shirts[0].slug,qty:1},{slug:shirts[1].slug,qty:1},{slug:'patch',qty:4},{slug:'nameset',qty:4}];
const mixed=Function('products','basket',fn+';return {price,total}')(shirts,mixedLines);
assert.equal(mixed.total(),10);
assert.equal(mixed.price(shirts[0],0,mixed.total()),299000);
assert.equal(mixed.price(shirts[1],0,mixed.total()),319000);
assert.equal(pricing.price(shirts[0],0,2)*2,658000);
for(const shirt of shirts){
 const expected=shirt.slug.includes('neymar')?[369000,329000,299000]:[399000,359000,319000];
 for(const [i] of shirt.models.entries())for(const n of [1,2,9,10,20])
  assert.equal(pricing.price(shirt,i,n),expected[n>=10?2:n>=2?1:0]);
}
assert.equal(pricing.price(shirts[1],0,1),399000);
for(const p of products)for(const [i,opt] of p.options.entries())for(const [min,amount] of (p.rates?.[p.rateKeys?.[i]]||p.tiers))assert.equal(pricing.price(p,i,min),amount)
console.log('PASS cart and all tier boundaries');
try{
for(const path of ['/',...shirts.map(s=>'/san-pham/'+s.slug+'/'),'/shirts.json','/app.js',...shirts.map(s=>'/'+s.models[0].images[0])]){
 const r=await fetch(live+path,{signal:AbortSignal.timeout(8000)});
 console.log('VERIFY',path,r.status,(await r.arrayBuffer()).byteLength);
}
}catch(e){console.log('Probe unavailable',e.message)}
