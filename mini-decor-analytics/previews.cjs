'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {resize,getSharp,qualities}=require('../shop-images.cjs');
const directory=path.join(__dirname,'.card-previews');
const prebuilt=(shop,file)=>path.join(directory,shop+'-'+file.slice(6)+'.webp');
const validFile=/^media\/[a-f0-9-]{36}\.(?:jpg|webp|png)$/;
const memory=new Map(), pending=new Map();
let sharp, used=0;
const maxBytes=20*1024*1024;
function engine(){return sharp||(sharp=getSharp(false))}
function remember(key,data){
  if(data.length>600000)return;
  while(used+data.length>maxBytes||memory.size>=640){
    const first=memory.keys().next().value;
    used-=memory.get(first).length;memory.delete(first);
  }
  memory.set(key,data);used+=data.length;
}
async function load(k,file,width,catalog,readPhoto){
  if(!Object.hasOwn(qualities,width)||!validFile.test(file))return readPhoto(k,file);
  const key=k+'/'+file+'/'+width;
  if(pending.has(key))return pending.get(key);
  if(pending.size>=100)throw Error('Busy');
  const task=(async()=>{
    const ref='media/'+k+'/'+file.slice(6);
    // A generated file is never served solely on the basis of its name.
    // Check the same live catalog snapshot for prebuilt and in-memory images.
    const snapshot=await catalog(k);
    if(!snapshot.products.some(p=>p.images?.includes(ref)||p.variants?.some(v=>v.photo===ref)))
      throw Object.assign(Error('Unpublished'),{status:404});
    const webp=bytes=>({mime:'image/webp',bytes});
    if(memory.has(key))return webp(memory.get(key));
    if(width==='384'){
      try{
        const bytes=await fs.promises.readFile(prebuilt(k,file));
        remember(key,bytes);return webp(bytes);
      }catch{/* New uploads are rendered on demand. */}
    }
    const original=await readPhoto(k,file);
    try{
      const bytes=await resize(engine(),original.bytes,+width);
      if(bytes){remember(key,bytes);return webp(bytes)}
    }catch{/* Fallback for unusual or unsupported input. */}
    return original;
  })();
  pending.set(key,task);
  try{return await task}finally{pending.delete(key)}
}
// Build only a bounded set of published card covers. No drafts, identifiers
// from customer traffic or source images are written to the build output.
async function prepare(catalog,readPhoto){
  sharp=getSharp(true);
  if(!process.env.STORE_CATALOG_READER||process.env.SHOP_STACK!=='shops-v2')return;
  fs.mkdirSync(directory,{recursive:true});
  const until=Date.now()+65000;
  for(const k of ['md','qt']){
    let rows;
    try{rows=(await catalog(k)).products}catch{console.log('On-demand previews for',k);continue}
    const work=[...new Set(rows.map(p=>p.images?.[0]).filter(s=>s?.startsWith('media/'+k+'/'))
      .map(p=>'media/'+p.slice(9)).filter(f=>validFile.test(f)))].slice(0,90);
    const counts={requested:work.length,processed:0,original:0,preview:0};
    async function worker(){
      while(work.length&&Date.now()<until){
        const file=work.shift();
        try{
          const source=await readPhoto(k,file);
          const out=await resize(sharp,source.bytes,384);
          if(out)await fs.promises.writeFile(prebuilt(k,file),out);
          counts.processed++;counts.original+=source.bytes.length;counts.preview+=(out||source.bytes).length;
        }catch{/* A delayed source must not block deployment. */}
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    console.log('cover-image-bytes',k,JSON.stringify(counts));
  }
}
module.exports={prepare,load};
