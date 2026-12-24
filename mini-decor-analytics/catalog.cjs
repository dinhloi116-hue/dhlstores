
'use strict';
// Read-only bridge. The upstream address and operation allowlist are fixed.
const site='https://quan-tri-hai-shop.kh-ng-gian-l-2554.chatgpt.site';
const allowed={md:'https://mini-decor-bio.onrender.com',qt:'https://quynh-tho-bio.onrender.com'};
const cache=new Map(),inflight=new Map();
async function upstream(shop,path,payload){
  const access=process.env.STORE_CATALOG_READER;
  if(!access)throw Error('No catalog access');
  const r=await fetch(site+'/published/'+shop+'/'+path,{
    redirect:'error',signal:AbortSignal.timeout(15000),
    method:payload?'POST':'GET',headers:{'OAI-Sites-Authorization':'Bearer '+access,...(payload?{'Content-Type':'application/json'}:{})},
    body:payload?JSON.stringify(payload):undefined});
  if(!r.ok)throw Error('Catalog unavailable ('+r.status+')');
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
      const value={shop,revision:v.revision,products:v.products,policy:v.policy,hidden:v.hidden||[]};
      cache.set(shop,{time:Date.now(),value});return value;
    }finally{inflight.delete(shop)}
  })();
  inflight.set(shop,promise);return promise;
}
let lastError=0;
async function route(req,res,url){
  if(!url.pathname.startsWith('/store/'))return false;
  const match=/^\/store\/(md|qt)\/(catalog|coupon|media\/[a-f0-9-]{36}\.(?:png|webp|jpg|gif|mp4|webm))$/.exec(url.pathname);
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
    if(path==='catalog'&&req.method==='GET')return json(200,await catalog(k));
    if(path==='coupon'&&req.method==='POST'&&origin===allowed[k]){
      let raw='';for await(const c of req){raw+=c;if(raw.length>512)return json(400,{valid:false})}
      let code;
      try{code=JSON.parse(raw)?.code?.trim()?.toUpperCase()}catch{}
      if(!/^[A-Z0-9_-]{3,32}$/.test(code||''))return json(400,{valid:false});
      const check=await (await upstream(k,'check',{code})).json();
      return json(200,check?.valid&&check.code===code?{valid:true,code,percent:check.percent,expiresAt:check.expiresAt}:{valid:false});
    }
    if(path.startsWith('media/')&&req.method==='GET'){
      const r=await upstream(k,path),mime=r.headers.get('content-type');
      if(!/^(image\/(png|gif|jpeg|webp)|video\/(mp4|webm))$/.test(mime))return json(404,{error:'not found'});
      res.writeHead(200,{'Content-Type':mime,'Cache-Control':'public,max-age=300'});
      require('node:stream').Readable.fromWeb(r.body).on('error',()=>res.destroy()).pipe(res);return true;
    }
    return json(405,{error:'not allowed'});
  }catch(e){
    if(Date.now()-lastError>30000){lastError=Date.now();console.warn('Catalog fetch failed',k,/^Catalog unavailable \(\d+\)$/.test(e.message)?e.message:e.name)}
    return json(503,{error:'Không thể cập nhật dữ liệu lúc này.'});
  }
}
module.exports={route,catalog};

