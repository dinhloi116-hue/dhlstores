
'use strict';
// Read-only bridge. The upstream address and operation allowlist are fixed.
const previews=require('./previews.cjs');
const interest=require('./seasonal-interest.cjs').makeInterest();
const site='https://quan-tri-hai-shop.kh-ng-gian-l-2554.chatgpt.site';
const {shops:allowed,publicProducts}=require('./shop-hosts.cjs');
const cache=new Map(),inflight=new Map();
async function upstream(shop,path,payload){
  const access=process.env.STORE_CATALOG_READER;
  if(!access)throw Error('No catalog access');
  const r=await fetch(site+'/published/'+shop+'/'+path,{
    redirect:'error',signal:AbortSignal.timeout(15000),
    method:payload?'POST':'GET',headers:{'OAI-Sites-Authorization':'Bearer '+access,...(payload?{'Content-Type':'application/json'}:{})},
    body:payload?JSON.stringify(payload):undefined});
  if(!r.ok){await r.body?.cancel();throw Object.assign(Error('Catalog unavailable ('+r.status+')'),{status:r.status})}
  return r;
}
async function catalog(shop){
  const prior=cache.get(shop);
  if(prior&&Date.now()-prior.time<8000)return prior.value;
  if(inflight.has(shop))return inflight.get(shop);
  const promise=(async()=>{
    try{
      const r=await upstream(shop,'catalog');
      const v=await r.json();
      if(!Array.isArray(v.products)||v.shop!==shop||!v.policy||!Number.isSafeInteger(v.revision))throw Error('Invalid catalog');
      const value={shop,revision:v.revision,products:publicProducts(shop,v.products),policy:v.policy,hidden:v.hidden||[]};
      cache.set(shop,{time:Date.now(),value});return value;
    }finally{inflight.delete(shop)}
  })();
  inflight.set(shop,promise);return promise;
}
// Collapse duplicate photo requests. Keep only small, published images in memory,
// and only as long as the current public catalog snapshot is fresh.
const images=new Map(), requests=new Map(), queue=[];
let used=0, busy=0;
const maxBytes=32*1024*1024;
function remember(key,entry){
  const bytes=entry.bytes.length;
  if(bytes>2*1024*1024)return;
  while(used+bytes>maxBytes||images.size>=250){
    const first=images.keys().next().value;
    used-=images.get(first).bytes.length;images.delete(first);
  }
  images.set(key,entry);used+=bytes;
}
async function readPhoto(k,path){
  const key=k+'/'+path;
  const saved=images.get(key),snapshot=cache.get(k);
  if(saved){
    const live=snapshot&&Date.now()-snapshot.time<8000&&snapshot.value.products.some(p=>
      p.images?.includes(saved.ref)||p.variants?.some(v=>v.photo===saved.ref));
    if(live&&Date.now()-saved.at<60000)return saved;
    images.delete(key);used-=saved.bytes.length;
  }
  if(requests.has(key))return requests.get(key);
  if(queue.length>=100)throw Error('Busy');
  const task=(async()=>{
    if(busy>=4)await new Promise(resolve=>queue.push(resolve));else busy++;
    try{
      for(let attempt=0;attempt<=1;attempt++){
        try{
          const response=await upstream(k,path);
          const mime=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
          if(!/^image\/(jpeg|webp|png|gif)$/.test(mime||'')){
            await response.body?.cancel();throw Error('Bad image response');
          }
          const bytes=Buffer.from(await response.arrayBuffer());
          if(!bytes.length)throw Error('Empty image');
          const entry={mime,bytes,ref:'media/'+k+'/'+path.slice(6),at:Date.now()};
          remember(key,entry);return entry;
        }catch(e){
          if(attempt||(e.status&&e.status<500&&e.status!==429))throw e;
          await new Promise(resolve=>setTimeout(resolve,350));
        }
      }
    }finally{if(queue.length)queue.shift()();else busy--}
  })();
  requests.set(key,task);
  try{return await task}finally{requests.delete(key)}
}
let lastError=0;
async function route(req,res,url){
  if(!url.pathname.startsWith('/store/'))return false;
  const match=/^\/store\/(md|qt)\/(catalog|interest|coupon|media\/[a-f0-9-]{36}\.(?:png|webp|jpg|gif|mp4|webm))$/.exec(url.pathname);
  const json=(code,x)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(x));return true};
  if(!match)return json(404,{error:'not found'});
  const [,k,path]=match,origin=req.headers.origin;
  res.removeHeader('Access-Control-Allow-Origin');
  res.setHeader('Vary','Origin');res.setHeader('X-Content-Type-Options','nosniff');
  if(origin===allowed[k])res.setHeader('Access-Control-Allow-Origin',origin);
  if(req.method==='OPTIONS'&&origin===allowed[k]){
    res.writeHead(204,{'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});res.end();return true;
  }
  try{
    if(path==='catalog'&&req.method==='GET'){
      const data=await catalog(k);
      res.setHeader('Access-Control-Expose-Headers','X-Shop-Picks');
      res.setHeader('X-Shop-Picks',interest.ranked(data).join(','));
      if(data.revision>0&&url.searchParams.get('since')===String(data.revision)){
        res.writeHead(204,{'Cache-Control':'no-store'});res.end();return true;
      }
      return json(200,data);
    }
    if(path==='interest'&&req.method==='POST'&&origin===allowed[k]){
      let raw='';for await(const c of req){raw+=c;if(raw.length>2048)return json(400,{ok:false})}
      let ids;
      try{ids=JSON.parse(raw)}catch{return json(400,{ok:false})}
      if(!interest.add(await catalog(k),ids))return json(400,{ok:false});
      res.writeHead(204,{'Cache-Control':'no-store'});res.end();return true;
    }
    if(path==='coupon'&&req.method==='POST'&&origin===allowed[k]){
      let raw='';for await(const c of req){raw+=c;if(raw.length>512)return json(400,{valid:false})}
      let code;
      try{code=JSON.parse(raw)?.code?.trim()?.toUpperCase()}catch{}
      if(!/^[A-Z0-9_-]{3,32}$/.test(code||''))return json(400,{valid:false});
      const check=await (await upstream(k,'check',{code})).json();
      return json(200,check?.valid&&check.code===code?{valid:true,code,percent:check.percent,expiresAt:check.expiresAt}:{valid:false});
    }
    if(path.startsWith('media/')&&req.method==='GET'){
      if(!/\.(webm|mp4)$/.test(path)){
        const width=url.searchParams.get('w');
        const {mime,bytes}=await previews.load(k,path,width,catalog,readPhoto);
        if(!res.destroyed){
          const tag='"'+require('node:crypto').createHash('sha256').update(bytes).digest('base64url')+'"';
          res.setHeader('Cache-Control','public,max-age=300');
          res.setHeader('ETag',tag);
          if(req.headers['if-none-match']===tag){res.writeHead(304);res.end();return true}
          res.writeHead(200,{'Content-Type':mime,'Content-Length':bytes.length});
          res.end(bytes);
        }
        return true;
      }
      const r=await upstream(k,path),mime=r.headers.get('content-type');
      if(!/^(image\/(png|gif|jpeg|webp)|video\/(mp4|webm))$/.test(mime))return json(404,{error:'not found'});
      res.writeHead(200,{'Content-Type':mime,'Cache-Control':'public,max-age=300'});
      require('node:stream').Readable.fromWeb(r.body).on('error',()=>res.destroy()).pipe(res);return true;
    }
    return json(405,{error:'not allowed'});
  }catch(e){
    if(e.status===404)return json(404,{error:'not found'});
    if(Date.now()-lastError>30000){lastError=Date.now();console.warn('Store fetch failed',k,path.split('/')[0],/^Catalog unavailable \(\d+\)$/.test(e.message)?e.message:e.name)}
    return json(503,{error:'Không thể cập nhật dữ liệu lúc này.'});
  }
}
module.exports={route,catalog,prepare:()=>previews.prepare(catalog,readPhoto)};

