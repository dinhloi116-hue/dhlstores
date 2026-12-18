import fs from 'node:fs';
const origin='https://si-dhlsports.miudecor0412.chatgpt.site';
const html=await (await fetch(origin)).text();
const raw=html.split('const products=')[1];
let products;
for(let i=raw.indexOf(']');i>=0;i=raw.indexOf(']',i+1)){if(![';',',','\n'].includes(raw[i+1]))continue;try{products=JSON.parse(raw.slice(0,i+1));break}catch{}}
if(!products)throw Error('Missing catalog')

if(products.length<11)throw Error('Catalog incomplete');
console.log('RULE',html.slice(html.indexOf('const pricingGroup='),html.indexOf('const pricingGroup=')+1150).replace(/\s+/g,' '));const dir='public/';
const shirts=JSON.parse(fs.readFileSync(dir+'shirts.json'));
const models=shirts.flatMap(s=>s.models);
if(models.length<99||models.some(m=>m.images.some(i=>!fs.existsSync(dir+i))))throw Error('Shirt image missing');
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
 const r=await fetch(origin+path,{signal:AbortSignal.timeout(16000)});
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error(r.status);
 let bytes=Buffer.from(await r.arrayBuffer());if(bytes.length<100)throw Error('invalid');
 fs.writeFileSync(dir+file,bytes);ok++;break
 }catch(e){if(k===2)console.log('Missing',path,e.message)}
}}))
console.log('Migrated',ok,total,'legacy images',products.length,'products',models.length,'shirt designs');
if(ok!==total)throw Error('Legacy image check failed')
fs.writeFileSync(dir+'legacy.json',JSON.stringify(products));
if(!fs.existsSync(dir+'index.html'))throw Error('UI pending');const all=[...shirts.map(x=>x.slug),...products.map(x=>x.id)];
const base='https://si-dhlsports.onrender.com/';
for(const id of all){
 if(!/^[a-zA-Z0-9-]+$/.test(id))throw Error(id);
 const folder=dir+'san-pham/'+id;fs.mkdirSync(folder,{recursive:true});
 let p=shirts.find(x=>x.slug===id)||products.find(x=>x.id===id);
 let title=(p.title||p.name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 fs.writeFileSync(folder+'/index.html',fs.readFileSync(dir+'index.html','utf8').replace('<title>ĐHL SPORTS · Kho sỉ bóng đá</title>','<title>'+title+' | ĐHL SPORTS</title><meta property="og:title" content="'+title+'"><meta property="og:image" content="'+base+(p.gallery?.[0]||p.models[0].images[0])+'">'))
}
fs.writeFileSync(dir+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/">'+['',...all.map(x=>'san-pham/'+x+'/')].map(x=>'<url><loc>'+base+x+'</loc></url>').join('')+'</urlset>');
